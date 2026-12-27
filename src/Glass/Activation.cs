using System;
using System.IO;
using System.Diagnostics;
using System.Drawing;
using System.Threading;
using System.Windows.Forms;

// Keep the cross-version exclusion name. Never write to the pre-6.0 request map.
internal sealed class Activation : IDisposable {
 internal enum Route { Wait, Start, Delivered }
 readonly string space;
 readonly string path;
 readonly int[] accounts;
 Mutex lease;
 internal ControlBus Requests;
 internal Activation(string prefix,int[] ids){
  space=prefix;accounts=ids;path=Path.GetFullPath(SilkData.Location);
 }
 internal string Inbox { get {return space+"board-requests-"+typeof(Activation).Assembly.GetName().Version.ToString();} }
 internal string Key { get {return SilkData.Prefix+space+"board";} }
 static bool Open(string name){
  Mutex m;if(!Mutex.TryOpenExisting(name,out m))return false;
  m.Dispose();return true;
 }
 static int Stamp(Process p){return unchecked((int)(p.StartTime.ToUniversalTime().Ticks/10000L));}
 bool Compatible(ControlBus channel){
  int id=channel.Read(1);if(id<1)return false;
  try{
   using(var owner=Process.GetProcessById(id)){
    return Stamp(owner)==channel.Read(2)&&String.Equals(Path.GetFullPath(owner.MainModule.FileName),path,StringComparison.OrdinalIgnoreCase)&&!owner.HasExited&&channel.Read(1)==id;
   }
  }catch{return false;}
 }
 internal Route Attempt(int id){
  if(lease!=null||id<=0||Array.IndexOf(accounts,id)<0)throw new InvalidOperationException();
  bool fresh;
  Mutex gate=new Mutex(false,Key,out fresh);
  try{
   if(!fresh){
    using(var current=new ControlBus(Inbox)){
     if(!Compatible(current))return Route.Wait;
     current.Write(0,id);return Route.Delivered;
    }
   }
   // Orphaned workers can still manage open clients after a board exits.
   foreach(int n in accounts)if(Open(SilkData.Prefix+space+"live-worker-"+n))return Route.Wait;

   Requests=new ControlBus(Inbox);
   Requests.Write(0,0);Requests.Write(1,0);
   lease=gate;gate=null;
   return Route.Start;
  }finally{if(gate!=null)gate.Dispose();}
 }
 internal void Ready(){
  if(lease==null)throw new InvalidOperationException();
  using(var me=Process.GetCurrentProcess()){Requests.Write(2,Stamp(me));Requests.Write(1,me.Id);}
 }
 internal bool StartWhenFree(int id){
  var route=Attempt(id);
  if(route!=Route.Wait)return route==Route.Start;
  bool unique;
  using(var waiting=new Mutex(false,Key+"-waiting-61",out unique)){
   if(!unique)return false;
   using(var win=new Form{Text="流光 6.8.8  ·  等待切换",ClientSize=new Size(462,208),Font=new Font("Microsoft YaHei UI",10),AutoScaleMode=AutoScaleMode.Dpi,StartPosition=FormStartPosition.CenterScreen,MaximizeBox=false,FormBorderStyle=FormBorderStyle.FixedDialog})
   using(var poll=new System.Windows.Forms.Timer{Interval=750}){
    win.Controls.Add(new Label{Left=21,Top=18,Width=425,Height=32,Text="检测到另一个工作台仍在运行",Font=new Font("Microsoft YaHei UI",12,FontStyle.Bold)});
    win.Controls.Add(new Label{Left=22,Top=57,Width=418,Height=92,Text="请保存工作，逐个打开星流账号窗口，确认任务结束并保存草稿，按 Ctrl+Q 正常退出。后台退出后，6.8.8 会自动启动。\r\n\r\n等待期间不会关闭任何窗口。10 分钟后停止等待。"});
    var cancel=new Button{Left=327,Top=161,Width=112,Height=33,Text="取消等待",DialogResult=DialogResult.Cancel};
    win.CancelButton=cancel;win.Controls.Add(cancel);
    var watch=Stopwatch.StartNew();Exception fault=null;
    poll.Tick+=delegate{
     try{
      if(watch.Elapsed.TotalMinutes>=10){poll.Stop();win.Close();return;}
      route=Attempt(id);
      if(route!=Route.Wait){poll.Stop();win.DialogResult=DialogResult.OK;}
     }catch(Exception ex){fault=ex;poll.Stop();win.Close();}
    };
    poll.Start();var result=win.ShowDialog();poll.Stop();
    if(fault!=null)throw fault;
    return result==DialogResult.OK&&route==Route.Start;
   }
  }
 }
 public void Dispose(){
  if(Requests!=null){Requests.Write(1,0);Requests.Dispose();Requests=null;}
  if(lease!=null){lease.Dispose();lease=null;}
 }
}
