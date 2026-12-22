using System;
using System.Collections.Generic;
using System.Diagnostics;
using System.IO;
using System.Linq;
using System.Management;
using System.Threading;
using System.Windows.Forms;

// Account totals include the worker and the app's descendants, never the shared board.
internal sealed class FlowSample {
 internal sealed class Entry {
  internal int id, parent;
  internal long birth, bytes, ticks,resident=-1;
  internal string name;
 }
 internal sealed class Totals {
  internal int pid,count; internal int[] groups=new int[5];
  internal long bytes,resident; internal HashSet<int> members;
  internal double? cpu;
 }
 internal Dictionary<int,Entry> map = new Dictionary<int,Entry>();
 internal long stamp=Stopwatch.GetTimestamp();
 internal static FlowSample Capture(bool includeResident=true){
  var sample=new FlowSample();
  using(var query=new ManagementObjectSearcher("SELECT ProcessId,ParentProcessId,Name,CreationDate,PrivatePageCount,KernelModeTime,UserModeTime FROM Win32_Process"))
  using(var results=query.Get()){
   foreach(ManagementObject row in results)using(row){
    try{
     int id=Convert.ToInt32(row["ProcessId"]);
     if(id<=0||row["CreationDate"]==null)continue;
     sample.map[id]=new Entry{id=id,parent=Convert.ToInt32(row["ParentProcessId"]),name=(string)row["Name"],
      birth=ManagementDateTimeConverter.ToDateTime((string)row["CreationDate"]).ToUniversalTime().Ticks,
      bytes=Convert.ToInt64(row["PrivatePageCount"]),ticks=Convert.ToInt64(row["KernelModeTime"])+Convert.ToInt64(row["UserModeTime"])};
    }catch(Exception){continue;}
   }
  }
  if(includeResident)try{
   using(var q=new ManagementObjectSearcher("SELECT IDProcess,WorkingSetPrivate FROM Win32_PerfFormattedData_PerfProc_Process"))
   using(var rows=q.Get())foreach(ManagementObject row in rows)using(row){
     Entry entry;
     if(row["IDProcess"]!=null&&row["WorkingSetPrivate"]!=null&&sample.map.TryGetValue(Convert.ToInt32(row["IDProcess"]),out entry))
       entry.resident=Convert.ToInt64(row["WorkingSetPrivate"]);
   }
  }catch{}
  return sample;
 }
 internal Totals Count(int pid,FlowSample previous){
  Entry root,worker;
  if(!map.TryGetValue(pid,out root)||!String.Equals(root.name,"ChatGPT.exe",StringComparison.OrdinalIgnoreCase))return null;
  var group=new HashSet<int>{pid};
  if(map.TryGetValue(root.parent,out worker)&&worker.birth<=root.birth&&worker.name=="GPTLinkDesk.exe")group.Add(worker.id);
  var children=map.Values.ToLookup(e=>e.parent);
  var queue=new Queue<int>(group);
  while(queue.Count>0){
   var parent=map[queue.Dequeue()];
   foreach(var child in children[parent.id])
    if(child.birth>=parent.birth&&group.Add(child.id))queue.Enqueue(child.id);
  }
  var sum=new Totals{pid=pid,count=group.Count,members=group};
  long delta=0;Entry before;
  foreach(int id in group){
   var item=map[id];sum.bytes+=item.bytes;sum.resident=item.resident<0||sum.resident<0?-1:sum.resident+item.resident;
   var name=(item.name??"").ToLowerInvariant();
   int type=name=="chatgpt.exe"?0:name.StartsWith("codex")?1:name=="conhost.exe"?2:name=="node.exe"||name=="node_repl.exe"?3:4;
   sum.groups[type]++;
   if(previous!=null&&previous.map.TryGetValue(id,out before)&&item.birth==before.birth)delta+=Math.Max(0,item.ticks-before.ticks);
  }
  if(previous!=null&&previous.map.TryGetValue(pid,out before)&&before.birth==root.birth&&stamp>previous.stamp)
   sum.cpu=Math.Round(Math.Min(100,100.0*delta/TimeSpan.TicksPerSecond*Stopwatch.Frequency/(stamp-previous.stamp)/Environment.ProcessorCount),1);
  return sum;
 }
}
internal static class ReleasePolicy {
 internal static bool Consent(bool confirmed,bool tasks,bool drafts,bool same,long elapsed){
  return confirmed&&tasks&&drafts&&same&&elapsed>=0&&elapsed<60000;
 }
 internal static bool AfterConfirmation(int start,int now,int stamp,int uiStatus,int risk,bool ready,bool same){
  return same&&ready&&uiStatus==-1&&risk==1&&unchecked((uint)(now-start))<=4200&&
    unchecked((int)(stamp-start))>0&&unchecked((uint)(now-stamp))<850;
 }
 internal static bool Safe(int n,int signal,int risk,bool pinned,bool current,bool fresh,bool switching){
  return n>0&&current&&fresh&&!switching&&!pinned&&risk==1&&(signal==1||signal==5);
 }
 internal static bool Remind(int n,int minutes,bool front,bool pinned,int signal){
  return minutes>=15&&!front&&!pinned&&(signal==1||signal==5);
 }
}
internal sealed partial class Board {
 readonly Stopwatch uptime=Stopwatch.StartNew();
 readonly Dictionary<int,long> lastFront=new Dictionary<int,long>();
 readonly Dictionary<int,int> ownerPid=new Dictionary<int,int>();
 readonly HashSet<int> pinned=new HashSet<int>();
 Dictionary<int,FlowSample.Totals> figures=new Dictionary<int,FlowSample.Totals>();
 FlowSample previousSample;
 bool sampling;
 long nextSample,lastSample=-30000,nextStatus;
 string resourceNotice="";
 long noticeEnd;
 int manualId,manualToken;
 int releaseVersion;
 readonly Dictionary<int,int> risks=new Dictionary<int,int>();
 string PinFile {get{return Path.Combine(LinkDesk.Client.Root,"prefs","resident.txt");}}
 void LoadPins(){
  try{if(File.Exists(PinFile)&&new FileInfo(PinFile).Length<4096)
   foreach(string line in File.ReadAllLines(PinFile)){int i;if(int.TryParse(line,out i)&&i>0&&i<1000000)pinned.Add(i);}
  }catch(Exception){ResourceNote("常驻设置读取失败，本次请重新核对");}
 }
 void ResourceNote(string text){resourceNotice=text;noticeEnd=uptime.ElapsedMilliseconds+7000;nextPublish=DateTime.MinValue;}
 void Pin(int n){
  if(!pinned.Add(n))pinned.Remove(n);
  try{
   string path=PinFile;
   var dir=Directory.CreateDirectory(Path.GetDirectoryName(path));
   if((dir.Attributes&FileAttributes.ReparsePoint)!=0)throw new IOException();
   string temp=Path.Combine(dir.FullName,"pins-"+Guid.NewGuid().ToString("N")+".tmp");
   File.WriteAllLines(temp,pinned.Select(i=>i.ToString()).ToArray());
   if(File.Exists(path))File.Replace(temp,path,null);else File.Move(temp,path);
   ResourceNote(n+" 号"+(pinned.Contains(n)?"已常驻":"已取消常驻"));
  }catch(Exception){ResourceNote("设置仅在本次运行生效");}
 }
 static int ReadGuard(int n,int pid,int age=3500){
  try{using(var bus=new ControlBus("live-status-"+n)){
   int stamp=bus.Read(7),risk=bus.Read(6);
   if(stamp==0||bus.Read(1)!=pid||stamp!=bus.Read(7)||unchecked((uint)(Environment.TickCount-stamp))>=age)return 0;
   return risk;
  }}catch(Exception){return 0;}
 }
 readonly Queue<Tuple<long,int>> samples=new Queue<Tuple<long,int>>();
 int watching;
 static bool Viewing(int i,int pid){
  using(var bus=new ControlBus("live-status-"+i)){
   int stamp=bus.Read(8);
   return stamp!=0&&bus.Read(1)==pid&&unchecked((uint)(Environment.TickCount-stamp))<1600;
  }
 }
 void ResourceTick(){
  long now=uptime.ElapsedMilliseconds;
  if(now<nextStatus)return;
  nextStatus=now+550;
  int fg;GetWindowThreadProcessId(DockNative.GetForegroundWindow(),out fg);
  var running=new Dictionary<int,int>();bool viewing=false;watching=0;
  foreach(int i in ids){
   if(!ports.ContainsKey(i))continue;
   int pid=ports[i].Pid,old;
   if(pid<1||!Alive(pid)){ownerPid.Remove(i);risks.Remove(i);continue;}
   if(!ownerPid.TryGetValue(i,out old)||pid!=old||fg==pid)lastFront[i]=now;
   if(fg==pid&&Viewing(i,pid)){viewing=true;watching=i;}risks[i]=ReadGuard(i,pid);running[i]=ownerPid[i]=pid;
  }
  if(!sampling&&viewing&&nextSample>lastSample+8000)nextSample=lastSample+8000;
  if(now<nextSample||sampling||running.Count==0)return;
  nextSample=now+(viewing?8000:30000);sampling=true;
  var prior=previousSample;
  ThreadPool.QueueUserWorkItem(delegate{
   FlowSample snapshot=null;var result=new Dictionary<int,FlowSample.Totals>();
   try{snapshot=FlowSample.Capture();foreach(var pair in running){
    var totals=snapshot.Count(pair.Value,prior);if(totals!=null)result[pair.Key]=totals;
   }}catch(Exception){snapshot=null;}
   finished.Enqueue(delegate{
    sampling=false;
    if(snapshot==null){lastSample=now;figures.Clear();return;}
    if(result.Count==running.Count){
     samples.Enqueue(Tuple.Create(now,(int)(result.Values.Sum(v=>v.bytes)/1048576)));
     while(samples.Count>0&&(samples.Count>115||now-samples.Peek().Item1>900000))samples.Dequeue();
    }
    previousSample=snapshot;figures=result;lastSample=now;nextPublish=DateTime.MinValue;
   });
  });
 }
 object Resources(int current){
  long now=uptime.ElapsedMilliseconds;
  var items=new List<object>();
  foreach(int i in ids){

   int pid,risk;long last;FlowSample.Totals metric;
   bool running=ownerPid.TryGetValue(i,out pid)&&pid>0&&ports[i].Pid==pid;
   risks.TryGetValue(i,out risk);
   int minutes=running&&lastFront.TryGetValue(i,out last)?(int)((now-last)/60000):0;
   int signal=running?ports[i].Signal:0;
   bool pin=pinned.Contains(i),seen=running&&Attached(i);
   if(!figures.TryGetValue(i,out metric)||metric.pid!=pid||!running||now-lastSample>42000)metric=null;
   items.Add(new{id=i,running,minutes,signal,risk,pin,seen,
    remind=running&&ReleasePolicy.Remind(i,minutes,i==current,pin,signal)&&risk!=2&&risk!=3,
    resident=metric==null||metric.resident<0?(int?)null:(int)Math.Round(metric.resident/1048576.0),
    groups=metric==null?null:metric.groups,count=metric==null?0:metric.count,mb=metric==null?0:(int)Math.Round(metric.bytes/1048576.0),cpu=metric==null?null:metric.cpu});
  }
  return new{items,history=watching!=current?null:samples.Select(p=>new{sec=p.Item1/1000,mb=p.Item2}).ToArray(),note=now<noticeEnd?resourceNotice:"",pending=manualId};
 }

 // Review is navigation only. It does not ask to close the source or start a stopped account.
 void ResourceCommand(int n,int cmd){
  if(BusyTarget!=0||manualId!=0){ResourceNote("请先完成当前操作");return;}
  int id=cmd%1000000;
  if(!ids.Contains(id))return;
  if(cmd==2000000+id){Pin(id);return;}
  if(cmd==3000000+id&&id!=n){
   int targetPid;
   if(!ownerPid.TryGetValue(id,out targetPid)||targetPid!=ports[id].Pid||!Alive(targetPid)){ResourceNote("账号已退出，请重新查看");return;}
   Open(id,0,true);return;
  }
  if(cmd!=4000000+n||id!=n||!Attached(n))return;
  int pid=ports[n].Pid;IntPtr window=handles[n];
  if(!ReleasePolicy.Safe(n,ports[n].Signal,ReadGuard(n,pid,1400),pinned.Contains(n),
   DockNative.GetForegroundWindow()==window,SwitchPolicy.Ready(n,pid),BusyTarget!=0)){
   ResourceNote("保护中，未退出。请检查任务、草稿或常驻状态");return;
  }
  manualId=n;
  int version=Interlocked.Increment(ref releaseVersion);
  manualToken=version;
  var thread=new Thread(delegate(){
   string outcome="已保留 "+n+" 号";
   try{
    using(var proc=Process.GetProcessById(pid)){
     if(proc.HasExited||!IsOwner(window,pid)||DockNative.GetForegroundWindow()!=window)return;
     if(!ConfirmManual(n,window,()=>version==Volatile.Read(ref releaseVersion)&&!proc.HasExited&&IsOwner(window,pid)))return;
     int start=Environment.TickCount;
     Func<bool> valid=delegate{
      if(version!=Volatile.Read(ref releaseVersion)||proc.HasExited||unchecked((uint)(Environment.TickCount-start))>4200||
       !IsOwner(window,pid)||DockNative.GetForegroundWindow()!=window||DockNative.IsIconic(window))return false;
      using(var status=new ControlBus("live-status-"+n)){
       int t=status.Read(7);
       if(!ReleasePolicy.AfterConfirmation(start,Environment.TickCount,t,status.Read(3),ReadGuard(n,pid,850),SwitchPolicy.Ready(n,pid),version==Volatile.Read(ref releaseVersion)))return false;
      }
      return true;
     };
     // Require a new foreground report after the confirmation, even when the dialog was brief.
     for(int k=0;k<24&&!valid();k++){if(version!=Volatile.Read(ref releaseVersion)||proc.HasExited)return;Thread.Sleep(75);}
     if(!valid()||SilkData.Pid(n)!=pid){outcome="未通过前台复核，已保留 "+n+" 号";return;}
     string result=QuitMenu.Request(proc,window,valid);
     if(result=="quit invoked"&&proc.WaitForExit(7500))outcome=n+" 号已正常退出";
     else outcome="未确认退出，请检查原窗口。没有强制结束进程";
    }
   }catch(Exception){outcome="无法核实状态，未强制退出";}
   finally{finished.Enqueue(delegate{
    if(manualToken!=version)return;
    manualId=0;ResourceNote(outcome);nextSample=0;nextStatus=0;scan=DateTime.MinValue;
   });}
  });
  thread.IsBackground=true;thread.SetApartmentState(ApartmentState.STA);thread.Start();
 }
 static bool ConfirmManual(int id,IntPtr hwnd,Func<bool> valid){
  using(var form=new Form{Text="流光 6.2.3 · 手动释放",AutoScaleMode=AutoScaleMode.Dpi,ClientSize=new System.Drawing.Size(485,224),FormBorderStyle=FormBorderStyle.FixedDialog,StartPosition=FormStartPosition.CenterParent,MaximizeBox=false,MinimizeBox=false})
  using(var timer=new System.Windows.Forms.Timer{Interval=500}){
   var text=new Label{Left=22,Top=18,Width=445,Height=70,Text="正常退出 "+id+" 号的所有 Codex 窗口？\n流光无法核实所有后台对话、终端和草稿。退出可能中断任务。\n其他账号保持运行。"};
   var tasks=new CheckBox{Left=22,Top=92,Width=430,Height=25,Text="我已核对该账号的所有任务，确认可以退出"};
   var drafts=new CheckBox{Left=22,Top=120,Width=430,Height=25,Text="我已保存所有草稿和工作"};
   var cancel=new Button{Left=197,Top=168,Width=122,Height=36,Text="保留",DialogResult=DialogResult.Cancel};
   var ok=new Button{Left=330,Top=168,Width=130,Height=36,Text="退出 "+id+" 号",Enabled=false,DialogResult=DialogResult.OK};
   EventHandler change=delegate{ok.Enabled=tasks.Checked&&drafts.Checked;};
   tasks.CheckedChanged+=change;drafts.CheckedChanged+=change;
   form.Controls.AddRange(new Control[]{cancel,text,tasks,drafts,ok});form.AcceptButton=cancel;form.CancelButton=cancel;
   var clock=Stopwatch.StartNew();
   timer.Tick+=delegate{
    try{if(clock.ElapsedMilliseconds>=60000||!valid()){form.DialogResult=DialogResult.Cancel;return;}}
    catch{form.DialogResult=DialogResult.Cancel;return;}
    cancel.Text="保留 ("+(60-clock.ElapsedMilliseconds/1000)+")";
   };
   timer.Start();
   return ReleasePolicy.Consent(form.ShowDialog(new Owner{Handle=hwnd})==DialogResult.OK,tasks.Checked,drafts.Checked,valid(),clock.ElapsedMilliseconds);
  }
 }
}
