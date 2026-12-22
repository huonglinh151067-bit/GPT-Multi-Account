using System;
using System.Diagnostics;
using System.IO;
using System.Linq;
using System.Threading;
using System.Collections.Generic;
using System.Web.Script.Serialization;

// All media is local. The appearance layer can request an index, never a path.
internal sealed class AmbientFeed : IDisposable {
 readonly JavaScriptSerializer json=new JavaScriptSerializer();
 readonly ControlBus shared;
 readonly Stopwatch watch=Stopwatch.StartNew();
 readonly string folder;
 internal int Preference=72,Glass=39490;
 internal bool Enabled=true,Motion=true;
 internal AmbientFeed(string channel,string directory){
  shared=new ControlBus(channel);folder=directory;
 }
 sealed class View {
  internal bool active,failed,attached,stream;
  internal Wall pending;
  internal string key="",list="";
  internal int offset;
 }
 readonly Dictionary<string,View> views=new Dictionary<string,View>();
 sealed class Shelf {
  internal Wall[] items;
  internal string revision;
  internal object[] cards;
 }
 volatile Shelf shelf;
 volatile Wall desktop;
 volatile bool missed;
 volatile bool disposed;
 long nextScan,nextDesktop;
 int scanning,query;
 internal void Focus(string session,bool focus){View v;if(views.TryGetValue(session,out v))v.active=focus;}
 internal void Forget(string session){views.Remove(session);}
 internal string PendingLocal(string session){
  View v;
  if(!Enabled||!Motion||Preference>=101||!views.TryGetValue(session,out v)||!v.active||
     v.pending==null||v.attached||v.stream||v.failed)return null;
  if(!v.pending.Intact()){v.failed=true;nextScan=0;return null;}
  v.attached=true;return v.pending.file;
 }
 internal void Retry(string session){
  View v;if(!views.TryGetValue(session,out v)||v.pending==null)return;
  // Keep the old chunk transport bounded on clients without direct playback.
  if(v.pending.bytes>64*1048576)v.failed=true;
  else v.stream=true;
 }
 internal void StopVideo(string session){View v;if(views.TryGetValue(session,out v))v.failed=true;}
 internal void Pick(string session,int pick){
  View v;var lib=shelf;
  if(!views.TryGetValue(session,out v)||lib==null||pick< -1||pick>lib.items.Length)return;
  shared.Write(1,Environment.TickCount);shared.Write(0,pick);nextDesktop=0;
 }
 string fingerprint;
 void Scan(){
  try{
   var files=Wall.Files(folder);
   string sig=String.Join("|",files.Select(p=>p+"-"+File.GetLastWriteTimeUtc(p).Ticks));
   if(shelf!=null&&sig==fingerprint)return;
   var items=Wall.Local(folder);fingerprint=sig;
   string rev=String.Join("|",items.Select(x=>x.key));
   if(!disposed&&(shelf==null||shelf.revision!=rev)){
    var local=new Shelf{items=items,revision=rev,cards=items.Select((x,i)=>(object)new{key=x.key,title=x.name,thumb=x.thumb,kind=x.kind}).ToArray()};
    shelf=local;
   }
  }catch{}finally{Interlocked.Exchange(ref scanning,0);}
 }
 void ReadDesktop(){
  try{
   string file=EngineReader.Current();
   var image=Wall.Workshop(file);
   if(!disposed){
    missed=image==null;
    desktop=image;
   }
  }catch{missed=true;}finally{Interlocked.Exchange(ref query,0);}
 }
 internal static int Index(int pick,int length,int start,int now,bool pause){
  if(pick>0&&pick<=length)return pick-1;
  if(pick<0||pause||length<=1)return 0;
  return (int)(unchecked((uint)(now-start))/60000u) % length;
 }
 internal string Wrap(string board,string session,bool fresh){
  if(disposed||!board.StartsWith("{")||!board.EndsWith("}"))return board;
  try{
   View v;
   if(fresh||!views.TryGetValue(session,out v))views[session]=v=new View();
   int pick=shared.Read(0),now=Environment.TickCount;
   if(shared.Read(1)==0)shared.Write(1,now==0?1:now);
   long ms=watch.ElapsedMilliseconds;
   bool show=Enabled;
   if(show&&(v.active||shelf==null)&&ms>=nextScan&&Interlocked.CompareExchange(ref scanning,1,0)==0){
    nextScan=ms+12000;
    ThreadPool.QueueUserWorkItem(delegate{Scan();});
   }
   var lib=shelf;
   if(lib==null)return board;
   if(pick< -1||pick>lib.items.Length)pick=0;
   if(pick!=-1){missed=false;desktop=null;}
   if(pick==-1&&v.active&&show&&ms>=nextDesktop&&Interlocked.CompareExchange(ref query,1,0)==0){
    nextDesktop=ms+6500;
    ThreadPool.QueueUserWorkItem(delegate{ReadDesktop();});
   }
   bool motion=show&&Motion&&Preference<101;
   if(!motion&&pick==0&&v.active)shared.Write(1,now);
   int selected=Index(pick,lib.items.Length,shared.Read(1),now,!motion);
   Wall image=show?(pick==-1&&desktop!=null?desktop:lib.items[selected]):null;
   string key=image==null?"":image.key;
   bool changed=key!=v.key,list=v.list!=lib.revision;
   if(changed){v.key=key;v.offset=0;v.failed=v.stream=v.attached=false;}
   v.list=lib.revision;
   int total=motion&&image!=null?image.bytes:0;
   string part=null;int pos=-1;
   v.pending=total>0&&image.IsMovie()?image:null;
   if(v.active&&!v.failed&&!changed&&!list&&v.offset<total&&(v.pending==null||v.stream)){
    try{
     if(!Wall.Safe(image.file)||File.GetLastWriteTimeUtc(image.file).Ticks!=image.stamp)throw new IOException();
     using(var f=File.OpenRead(image.file)){
      if(f.Length!=total)throw new IOException();
      pos=v.offset;f.Position=pos;
      var b=new BinaryReader(f).ReadBytes(Math.Min(196608,total-pos));
      if(b.Length==0)throw new IOException();
      part=Convert.ToBase64String(b);v.offset+=b.Length;
     }
    }catch{v.failed=true;nextScan=0;}
   }
   var data=new {key,kind=image==null?"":image.kind,title=image==null?"已关闭":image.name,
      pref=Preference,glass=Glass,pick=Math.Max(0,pick),autoMode=pick==0,rotated=selected!=0,
      desktop=pick==-1,missed=pick==-1&&missed,failed=v.failed,total,offset=pos,part,
      cover=changed&&image!=null?image.poster:null,cards=list?lib.cards:null};
   return "{\"ambient\":"+json.Serialize(data)+(board.Length>2?",":"")+board.Substring(1);
  }catch{return board;}
 }
 public void Dispose(){disposed=true;shared.Dispose();}
}
