using System;
using System.IO;
using System.Drawing;
using System.Collections.Generic;
using System.Diagnostics;
using System.Threading;
using System.Windows.Forms;
using System.Linq;
using System.Runtime.InteropServices;

internal sealed partial class Board:ApplicationContext {
 readonly Dictionary<int,PanelLink> ports=new Dictionary<int,PanelLink>();
 readonly System.Windows.Forms.Timer timer=new System.Windows.Forms.Timer{Interval=110};
 readonly QuotaModel model;readonly Dictionary<int,string> published=new Dictionary<int,string>();
 readonly ControlBus requests;
 int[] ids;
 int waiting,source;
 DateTime scan,deadline,noticeUntil,emptySince=DateTime.Now,refreshAfter;
 string notice="";
 bool inTick,scanning;
 void ScanAsync(DateTime now){
  if(scanning||now<scan)return;
  scanning=true;var snapshot=ids;
  ThreadPool.QueueUserWorkItem(delegate{
   Dictionary<int,IntPtr> next=null;
   try{next=DockNative.Scan(snapshot);}catch(Exception){}
   finished.Enqueue(delegate{
    scanning=false;
    if(next!=null)handles=next;
    scan=DateTime.Now.AddMilliseconds(waiting!=0?560:12000);
   });
  });
 }
 void LocateWaiting(){
  if(waiting<=0||Attached(waiting)||!ports.ContainsKey(waiting))return;
  int pid=ports[waiting].Pid;if(pid<=0||!Alive(pid))return;
  try{using(var p=Process.GetProcessById(pid)){
   IntPtr h=p.MainWindowHandle;
   if(IsOwner(h,pid)&&p.ProcessName.Equals("ChatGPT",StringComparison.OrdinalIgnoreCase))handles[waiting]=h;
  }}catch(ArgumentException){}catch(InvalidOperationException){}
 }
 DateTime updateIds,updateMeter;
 Dictionary<int,IntPtr> handles=new Dictionary<int,IntPtr>();
 [DllImport("user32.dll")] static extern uint GetWindowThreadProcessId(IntPtr handle,out int pid);
 static int[] ListIds(){return Catalog.List().Select(x=>x.Id).ToArray();}
 internal Board(int id,ControlBus bus){
  requests=bus;ids=ListIds();LoadPins();model=new QuotaModel();
  if(id>0)requests.Write(0,id);timer.Tick+=Run;timer.Start();
 }
 static void Explain(string text){MessageBox.Show(text,"流光 · 内置工作台 6.8.8",MessageBoxButtons.OK,MessageBoxIcon.Information);}
 void Say(string text){nextPublish=DateTime.MinValue;notice=text;noticeUntil=DateTime.Now.AddSeconds(5);}
 bool Attached(int n){IntPtr h;int pid;return handles.TryGetValue(n,out h)&&DockNative.IsWindow(h)&&GetWindowThreadProcessId(h,out pid)!=0&&ports.ContainsKey(n)&&ports[n].Pid==pid;}
 [StructLayout(LayoutKind.Sequential)] struct Bounds {public int l,t,r,b;}
 [StructLayout(LayoutKind.Sequential)] struct Place {public int length,flags,show;public Point min,max;public Bounds normal;}
 [DllImport("user32.dll")] static extern bool GetWindowPlacement(IntPtr h,ref Place p);
 [DllImport("user32.dll")] static extern bool SetWindowPlacement(IntPtr h,ref Place p);
 static bool MatchWindow(IntPtr source,IntPtr dest){
  var p=new Place{length=Marshal.SizeOf(typeof(Place))};
  if(!GetWindowPlacement(source,ref p)||p.normal.r-p.normal.l<420||p.normal.b-p.normal.t<310)return false;
  if(p.show!=1&&p.show!=3)return false;
  p.flags=4; // WPF_ASYNCWINDOWPLACEMENT
  return SetWindowPlacement(dest,ref p);
 }
 readonly System.Collections.Concurrent.ConcurrentQueue<Action> finished=new System.Collections.Concurrent.ConcurrentQueue<Action>();
 // Retry only while the requested account or source is still in the foreground.
 int checkId,oldId;
 IntPtr target,oldHandle;
 DateTime until,nextRaise;
 void ObserveFocus(){
  if(checkId==0)return;
  IntPtr fg=DockNative.GetForegroundWindow();
  if(fg==target&&!DockNative.IsIconic(target)){
   int dest=checkId;checkId=0;
   if(!Attached(dest)){Say("请正常退出目标账号的旧窗口，再从星流打开");return;}
   Complete(oldId,dest,oldHandle,target);Integrated.Remember(dest);return;
  }
  if(DateTime.UtcNow>until||!DockNative.IsWindow(target)){
   checkId=0;Say("目标窗口已打开，请从任务栏切换");return;
  }
  if(fg==oldHandle&&DateTime.UtcNow>=nextRaise){
   nextRaise=DateTime.UtcNow.AddMilliseconds(320);
   if(DockNative.IsIconic(target))DockNative.ShowWindowAsync(target,9);
   DockNative.SetForegroundWindow(target);
  }
 }
 void Activate(int n,int from){
  IntPtr h=handles[n];if(!DockNative.IsWindow(h)){Say("启动失败");return;}
  bool aligned=from!=0&&from!=n&&Attached(from)&&Attached(n)&&MatchWindow(handles[from],h);
  if(!aligned&&DockNative.IsIconic(h))DockNative.ShowWindowAsync(h,9);
  checkId=n;oldId=from;target=h;oldHandle=handles.ContainsKey(from)?handles[from]:IntPtr.Zero;
  until=DateTime.UtcNow.AddSeconds(2);nextRaise=DateTime.UtcNow.AddMilliseconds(220);
  DockNative.SetForegroundWindow(h);ObserveFocus();
 }
 void Open(int n,int from,bool review=false){
  if(manualId!=0)Interlocked.Increment(ref releaseVersion);
  if(!ids.Contains(n))return;
  if(BusyTarget!=0){Say("上一个账号正在启动，请稍后再试");return;}

  if(from==0&&!review){
   var others=ids.Where(i=>i!=n&&Attached(i)).ToArray();
   if(others.Length==1)from=others[0];
   else if(others.Length>1)from=others.FirstOrDefault(i=>handles[i]==DockNative.GetForegroundWindow());
  }
  if(from==n&&Attached(n)){Activate(n,0);return;}
  if(from!=0&&!Attached(from)){Say("请先用新版重开旧号");return;}
  if(handles.ContainsKey(n)&&!DockNative.IsWindow(handles[n]))handles.Remove(n);
  bool exists=handles.ContainsKey(n)&&(!review||Attached(n));
  checkId=0;source=from;waiting=n;deadline=DateTime.Now.AddSeconds(35);Say("正在切换账号");scan=DateTime.MinValue;
  int ticket=++attempt;
  if(exists){
   if(DockNative.IsIconic(handles[n]))DockNative.ShowWindowAsync(handles[n],9);else if(Attached(n)){waiting=0;notice="";Activate(n,from);}
   return;
  }
  ThreadPool.QueueUserWorkItem(delegate {
   bool ok=false;
   try{if(!Catalog.Has(n))throw new InvalidOperationException();Directory.CreateDirectory(SilkData.Home(n));Directory.CreateDirectory(SilkData.Data(n));ok=SilkData.Pid(n)>0?Launcher.Wake(n):!review&&Launcher.Start(n,"live");}catch(Exception){}
   if(!ok)finished.Enqueue(delegate {if(ticket==attempt&&waiting==n){waiting=0;Say("启动失败");if(from==0)Explain("无法启动内置界面。请确认已正常退出旧版并安装 Windows 版 Codex。");}});
  });
 }

 bool importing;
 string guide=Integrated.Pending(Integrated.TourFile);
 void ImportWall(){
  if(importing){Say("上一批壁纸仍在导入");return;}
  using(var file=new OpenFileDialog{Title="选择你有权使用的本地壁纸",Multiselect=true,CheckFileExists=true,Filter="本地壁纸|*.png;*.jpg;*.jpeg;*.gif;*.mp4;*.webm"}){
   if(file.ShowDialog()!=DialogResult.OK)return;
   var batch=file.FileNames;
   importing=true;Say("正在导入壁纸…");
   ThreadPool.QueueUserWorkItem(delegate{
    string message;
    try{int count=Wall.Import(batch,Wall.Folder);message="已导入 "+count+" 项，跳过 "+(batch.Length-count)+" 项，约 12 秒后可选";}
    catch{message="导入失败，请检查文件和可用空间";}
    finished.Enqueue(delegate{importing=false;Say(message);});
   });
  }
 }
 void AddProfile(int sender){
  if(BusyTarget!=0){Say("请等当前账号打开后再添加");return;}
  try{
   int id=Integrated.Select(true);
   ids=ListIds();if(!ports.ContainsKey(id))ports[id]=new PanelLink("live-"+id);
   nextPublish=DateTime.MinValue;scan=DateTime.MinValue;Open(id,sender);
  }catch(InvalidOperationException e){Say(e.Message);}catch{Say("未能添加，请检查档案目录");}
 }
 void Run(object sender,EventArgs ev){
  if(inTick)return;inTick=true;
  try{
   var now=DateTime.Now;Action callback;while(finished.TryDequeue(out callback))callback();ObserveFocus();
   int req=requests.Read(0);if(req>0)requests.Write(0,0);
   if(req>0||now>=updateIds){ids=ListIds();updateIds=now.AddSeconds(12);}
   foreach(var n in ids)if(!ports.ContainsKey(n))ports[n]=new PanelLink("live-"+n);
   if(req>0){scan=DateTime.MinValue;guide=Integrated.Pending(Integrated.TourFile);}
   ScanAsync(now);
   LocateWaiting();
   try{ResourceTick();}catch(Exception){nextStatus=uptime.ElapsedMilliseconds+3000;}
   if(waiting>0&&now>deadline){waiting=0;Say("窗口未接入。请打开目标号，保存工作后按 Ctrl+Q，再从星流重开。");}
   if(waiting>0&&handles.ContainsKey(waiting)&&DockNative.IsWindow(handles[waiting])&&
      Attached(waiting)){
     int nextId=waiting;waiting=0;notice="";nextPublish=DateTime.MinValue;Activate(nextId,source);
   }
   if(BusyTarget==0&&now>=updateMeter&&ids.Any(i=>Attached(i)&&!DockNative.IsIconic(handles[i]))){
    updateMeter=now.AddSeconds(12);model.Tick(ids,false);
   }
   if(req>0)Open(req,0);
   bool publish=now>=nextPublish;if(publish)nextPublish=now.AddMilliseconds(850);
   int[] signals=ids.Select(i=>Attached(i)?ports[i].Signal:0).ToArray();
   bool any=false;
   foreach(int n in ids){
    if(!ports.ContainsKey(n))continue;
    var port=ports[n];int cmd=Attached(n)?port.Take():0;
    if(!Attached(n)){published.Remove(n);continue;}any=true;
    if(cmd!=0&&DockNative.GetForegroundWindow()!=handles[n])Say("请在当前窗口重试");
    if(cmd!=0&&DockNative.GetForegroundWindow()==handles[n]){
     if(cmd>2000000&&cmd<5000000)ResourceCommand(n,cmd);
     if(cmd==1&&now<refreshAfter)Say("刷新过于频繁，请稍后重试");
     if(cmd==1&&now>=refreshAfter){refreshAfter=now.AddSeconds(10);model.Tick(ids,true);Say("正在刷新额度");}

     if(cmd==3)AddProfile(n);
     if(cmd==9&&guide!=""){
      if(guide==Integrated.Pending(Integrated.TourFile))Integrated.SaveTour(Integrated.TourFile,false);
      guide=Integrated.Pending(Integrated.TourFile);nextPublish=DateTime.MinValue;
     }
     if(cmd==10&&!Integrated.Help())Say("请打开解压目录里的「开始使用.html」。");
     if(cmd==7||cmd==8){
      bool allow=cmd==7;
      if(!allow||MessageBox.Show("允许星流读取这些独立档案的近期本地日志以显示额度快照吗？不上传日志，可随时在设置中关闭。","本地额度",MessageBoxButtons.YesNo,MessageBoxIcon.Question,MessageBoxDefaultButton.Button2)==DialogResult.Yes){
       if(Integrated.Usage(allow)){
        model.Tick(ids,true);Say(allow?"本地额度已开启":"本地额度已关闭");
       }else Say("请先关闭档案管理页");
      }
     }
     if(cmd==5)ImportWall();
     if(cmd==6){
      string doc=Path.Combine(Path.GetDirectoryName(SilkData.Location),"docs","wallpapers.html");
      if(File.Exists(doc)&&Wall.Safe(doc))Process.Start(new ProcessStartInfo(doc){UseShellExecute=true});
      else Say("未找到 docs/wallpapers.html，请完整解压");
     }
     if(cmd>100&&cmd<1000100&&ids.Contains(cmd-100))Open(cmd-100,n);
    }
    if(!publish&&cmd==0&&published.ContainsKey(n))continue;
    object extra=null;try{extra=Resources(n);}catch(Exception){}
    string next=model.Json(n,DateTime.Now<noticeUntil?notice:"",signals,BusyTarget,extra,guide);string prev;
    if(!published.TryGetValue(n,out prev)||prev!=next){port.Publish(next);published[n]=next;}
   }
   if(importing||any||BusyTarget!=0||ports.Values.Any(p=>Alive(p.Pid)))emptySince=now;
   else if((now-emptySince).TotalSeconds>12)ExitThread();
  }catch(Exception){Say("入口不可用");if((DateTime.Now-emptySince).TotalSeconds>45){Explain("窗口识别失败，请从原账号入口继续使用。");ExitThread();}}
  finally{inTick=false;}
 }
 static bool Alive(int pid){if(pid<=0)return false;try{using(var p=Process.GetProcessById(pid))return p.ProcessName.Equals("ChatGPT",StringComparison.OrdinalIgnoreCase);}catch{return false;}}
 protected override void ExitThreadCore(){Interlocked.Increment(ref releaseVersion);timer.Stop();timer.Dispose();foreach(var port in ports.Values)port.Dispose();base.ExitThreadCore();}
 internal static int StartBoard(int n){
  DockNative.SetProcessDpiAwarenessContext(new IntPtr(-4));Application.EnableVisualStyles();
  try{
   if(!Catalog.Has(n))return 1;
   using(var gate=new Activation("",ListIds())){
    if(!gate.StartWhenFree(n))return 0;
    if(SilkData.Pid(n)>0){
     Explain("这个档案已有未接入星流的窗口。请保存工作，正常退出该档案的旧窗口，再从新版入口打开。");return 3;
    }
    using(var board=new Board(n,gate.Requests)){gate.Ready();Application.Run(board);}
   }
   return 0;
  }catch{Explain("无法启动内置工作台，请先确认客户端安装状态。");return 2;}
 }
}
