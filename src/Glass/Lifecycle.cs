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
 int attempt;
 DateTime nextPublish;
 int BusyTarget{get{return checkId!=0?checkId:waiting;}}
 bool IsOwner(IntPtr h,int pid){
  int actual;return h!=IntPtr.Zero&&pid>0&&DockNative.IsWindow(h)&&GetWindowThreadProcessId(h,out actual)!=0&&actual==pid;
 }
 // Switching only focuses another verified profile. The user exits separately.
 void Complete(int from,int to,IntPtr old,IntPtr dest){
  if(from!=0&&from!=to)Say("已切换到 "+to+" 号，原窗口已保留");
  else notice="";
 }
}
