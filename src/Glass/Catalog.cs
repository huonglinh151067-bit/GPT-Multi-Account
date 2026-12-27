using System;
using System.Collections.Generic;
using System.IO;
using System.Linq;
using System.Threading;
using System.Web.Script.Serialization;
using LinkDesk;

internal static class Catalog {
 internal static Settings Load(){return Settings.Load(Path.Combine(Client.Root,"settings.json"));}
 internal static List<Profile> List(){var s=Load();return s.Glass?s.Items:new List<Profile>();}
 internal static bool Has(int id){return id>0&&id<1000000&&List().Any(p=>p.Id==id);}
 internal static int Attached(int id){
  using(var m=new ControlBus("live-status-"+id)){
   int pid=m.Read(1);return pid>0&&SilkData.Pid(id)==pid?pid:0;
  }
 }
}

internal sealed class QuotaModel {
 readonly object gate=new object();
 Dictionary<int,Usage> cache=new Dictionary<int,Usage>();
 bool busy;
 DateTime due;
 internal void Tick(int[] ids,bool manual){
  var prefs=Catalog.Load();
  lock(gate){
   if(!prefs.ReadUsage){cache.Clear();due=DateTime.MinValue;return;}
   if(busy||!manual&&due>DateTime.Now)return;
   busy=true;due=DateTime.Now.AddMinutes(5);
  }
  ThreadPool.QueueUserWorkItem(delegate{
   try{
    var next=new Dictionary<int,Usage>();
    foreach(int id in ids){
     if(!Catalog.Load().ReadUsage)break;
     next[id]=Usage.Read(Client.Home(id));
    }
    lock(gate)cache=next;
   }catch(Exception){lock(gate)cache.Clear();}
   finally{lock(gate)busy=false;}
  });
 }
 internal string Json(int n,string message,int[] signals,int switching,object resources,string guide=""){
   var prefs=Catalog.Load();
   var accounts=new List<object>();
   long now=Usage.Now;
   foreach(var a in prefs.Items.Where(item=>prefs.Glass)){
     Usage u=null;
     lock(gate){if(prefs.ReadUsage)cache.TryGetValue(a.Id,out u);}
     var lines=new List<string>();var resets=new List<long>();string period="";int? remaining=null;
     if(u!=null)foreach(var item in new[]{u.Short,u.Week}){
       if(item==null||!item.Valid(now))continue;
       var name=item==u.Short?"5h":"周";lines.Add(name+" "+item.Left+"%");resets.Add(item.Reset);
       if(remaining==null||remaining>item.Left){remaining=item.Left;period=name;}
     }
     accounts.Add(new{id=a.Id,title=a.Label,lines,resets,remaining,period,stale=false,
        status=!prefs.ReadUsage?"本地额度未开启":remaining==null?"无有效快照":"本机快照",
        detail=u==null?"":u.Time.LocalDateTime.ToString("MM/dd HH:mm")});
   }
   return new JavaScriptSerializer().Serialize(new{current=n,accounts,signals,switching,message,resources,guide,readUsage=prefs.ReadUsage});
 }
}
