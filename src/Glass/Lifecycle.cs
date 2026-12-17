using System;
using System.Diagnostics;
using System.Linq;
using System.Windows.Forms;
using System.Threading;

internal static class SwitchPolicy {
 internal static bool Fresh(int owner,int expected,int stamp,int now){
  return expected>0&&owner==expected&&stamp!=0&&unchecked((uint)(now-stamp))<4500;
 }
 internal static bool Ready(int n,int pid){
  using(var live=new ControlBus("live-status-"+n))
   return Fresh(live.Read(1),pid,live.Read(5),Environment.TickCount);
 }
 internal static bool CanClose(int from,int to,int sourcePid,int targetPid,bool ready,bool consent){
  return from>0&&to>0&&from!=to&&sourcePid>0&&targetPid>0&&sourcePid!=targetPid&&ready&&consent;
 }
}
internal sealed partial class Board {
 sealed class Owner:IWin32Window{public IntPtr Handle{get;set;}}
 int closing,sourcePid,attempt;
 readonly CloseLease lease=new CloseLease();
 int activeClose;
 void ExpireClose(){
  if(closing==0||lease.Current(activeClose))return;
  closing=0;scan=DateTime.MinValue;Say("旧号已保留，仍可继续切换");
 }
 static bool AskToQuit(int from,int to){
  using(var form=new Form{Text="流光 · 旧账号",AutoScaleMode=AutoScaleMode.Dpi,ClientSize=new System.Drawing.Size(440,154),FormBorderStyle=FormBorderStyle.FixedDialog,StartPosition=FormStartPosition.CenterScreen,MaximizeBox=false,MinimizeBox=false,TopMost=true})
  using(var tm=new System.Windows.Forms.Timer{Interval=1000}){
   var label=new Label{Left=18,Top=15,Width=404,Height=76,Text=to+" 号已就绪。要正常退出 "+from+" 号的所有窗口吗？\n无法核实所有任务和草稿，未保存时请保留旧号。\n超时会保留旧号，仍可继续切换。"};
   var yes=new Button{Text="退出 "+from+" 号",Left=174,Top=102,Width=110,Height=33,DialogResult=DialogResult.Yes};
   var no=new Button{Text="保留 (15)",Left=294,Top=102,Width=125,Height=33,DialogResult=DialogResult.No};
   form.Controls.AddRange(new Control[]{label,no,yes});form.AcceptButton=no;form.CancelButton=no;
   int seconds=15;tm.Tick+=delegate{no.Text="保留 ("+(--seconds)+")";if(seconds<=0)form.DialogResult=DialogResult.No;};
   tm.Start();return form.ShowDialog()==DialogResult.Yes;
  }
 }
 IntPtr sourceWindow;
 DateTime nextPublish;
 int BusyTarget{get{return closing!=0?closing:checkId!=0?checkId:waiting;}}
 bool IsOwner(IntPtr h,int pid){
  int actual;return h!=IntPtr.Zero&&pid>0&&DockNative.IsWindow(h)&&GetWindowThreadProcessId(h,out actual)!=0&&actual==pid;
 }
 void Complete(int from,int to,IntPtr old,IntPtr dest){
  if(from==0||from==to){notice="";return;}
  int before=sourcePid,after=ports[to].Pid;
  int risk=ReadGuard(from,before);
  if(pinned.Contains(from)||risk>=2||new[]{2,3,4,7}.Contains(ports[from].Signal)){
   Say("旧号已保留");return;
  }
  if(!IsOwner(old,before)||!IsOwner(dest,after)||old!=sourceWindow||!Attached(from)||!Attached(to)){
   Say("旧号已保留");return;
  }
  closing=to;int token=activeClose=lease.Begin();Say("正在等待旧号退出");
  var quitThread=new Thread(delegate(){
   string outcome="旧号已保留，仍可继续切换";
   try{
    using(var p=Process.GetProcessById(before)){
     Func<bool> valid=delegate{
      return lease.Current(token)&&ReadGuard(from,before,1600)==1&&!p.HasExited&&IsOwner(old,before)&&IsOwner(dest,after)&&!DockNative.IsIconic(dest)
        &&SwitchPolicy.Ready(to,after)&&IsOwner(DockNative.GetForegroundWindow(),before);
     };
     if(!SwitchPolicy.Ready(to,after)||DockNative.GetForegroundWindow()!=dest)return;
     bool consent=AskToQuit(from,to);
     if(!lease.Current(token)||!SwitchPolicy.CanClose(from,to,before,after,SwitchPolicy.Ready(to,after),consent)||!IsOwner(old,before)||!IsOwner(dest,after))return;
     if(SilkData.Pid(from)!=before||SilkData.Pid(to)!=after)return;
     if(!lease.Current(token)||!IsOwner(old,before)||!IsOwner(dest,after))return;
     if(DockNative.IsIconic(old))DockNative.ShowWindowAsync(old,9);
     DockNative.SetForegroundWindow(old);
     for(int i=0;i<10&&DockNative.GetForegroundWindow()!=old;i++)Thread.Sleep(80);
     for(int wait=0;wait<14&&lease.Current(token)&&!valid();wait++)Thread.Sleep(70);
     string result=valid()?QuitMenu.Request(p,old,valid):"cancel";
     if(p.HasExited||(result=="quit invoked"&&p.WaitForExit(10000))){
      outcome="旧号已退出";

     }else{
      outcome="旧号未退出，可继续切换或从文件菜单退出";
     }
    }
   }catch(Exception){outcome="旧号已保留，仍可继续切换";}
   finally{finished.Enqueue(delegate{
    if(closing==0||activeClose!=token)return;
    closing=0;scan=DateTime.MinValue;Say(outcome);
    if(outcome=="旧号已退出"&&IsOwner(dest,after)&&DockNative.GetForegroundWindow()==IntPtr.Zero)DockNative.SetForegroundWindow(dest);
   });}
  });
  quitThread.IsBackground=true;quitThread.SetApartmentState(ApartmentState.STA);quitThread.Start();
 }
}
internal sealed class CloseLease {
 readonly Func<int> now;
 int serial,started;
 internal CloseLease(Func<int> clock=null){now=clock??(()=>Environment.TickCount);}
 internal int Begin(){int key=Interlocked.Increment(ref serial);started=now();return key;}
 internal bool Current(int key){return key==Volatile.Read(ref serial)&&unchecked((uint)(now()-started))<30000;}
}
