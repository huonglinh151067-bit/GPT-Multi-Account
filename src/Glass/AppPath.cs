using System;
using System.Collections.Generic;
using System.Diagnostics;
using System.IO;
using System.Linq;
using System.Management;
using System.Runtime.InteropServices;
using System.Drawing;
using System.Windows.Forms;
using System.Threading;

internal static class DockNative {
 [DllImport("user32.dll")]internal static extern bool SetProcessDpiAwarenessContext(IntPtr h);
 [DllImport("user32.dll")]internal static extern IntPtr GetForegroundWindow();
 [DllImport("user32.dll")]internal static extern bool SetForegroundWindow(IntPtr h);
 [DllImport("user32.dll")]internal static extern bool ShowWindowAsync(IntPtr h,int cmd);
 [DllImport("user32.dll")]internal static extern bool IsIconic(IntPtr h);
 [DllImport("user32.dll")]internal static extern bool IsZoomed(IntPtr h);
 [DllImport("user32.dll")]internal static extern bool IsWindow(IntPtr h);
 [DllImport("user32.dll")]internal static extern bool SetWindowPos(IntPtr hwnd,IntPtr after,int x,int y,int w,int h,uint flags);
 [DllImport("user32.dll")]internal static extern bool GetWindowRect(IntPtr h,out Rectangle r);
 [DllImport("user32.dll")]static extern bool GetWindowPlacement(IntPtr h,ref Placement p);
 [DllImport("user32.dll")]static extern bool SetWindowPlacement(IntPtr h,ref Placement p);
 [DllImport("user32.dll")]static extern uint GetWindowThreadProcessId(IntPtr h,out int pid);
 [StructLayout(LayoutKind.Sequential)]struct Placement{public int length,flags,show;public Point min,max;public Rectangle normal;}
 internal static Dictionary<int,IntPtr> Scan(int[] ids){
   var windows=new Dictionary<int,IntPtr>();
   using(var query=new ManagementObjectSearcher("SELECT ProcessId,CommandLine,ExecutablePath FROM Win32_Process WHERE Name='ChatGPT.exe'"))
   using(var list=query.Get())foreach(ManagementObject p in list)using(p){
    string exe=p["ExecutablePath"] as string;
    if(exe==null||!exe.StartsWith(Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.ProgramFiles),@"WindowsApps\OpenAI.Codex_"),StringComparison.OrdinalIgnoreCase)||!exe.EndsWith(@"__2p2nqsd0c76g0\app\ChatGPT.exe",StringComparison.OrdinalIgnoreCase))continue;
    foreach(int n in ids)if(SilkData.Match(p["CommandLine"] as string,n)){
     try{using(var process=Process.GetProcessById(Convert.ToInt32(p["ProcessId"]))){
      var h=process.MainWindowHandle;
      if(h!=IntPtr.Zero){Rectangle r;if(GetWindowRect(h,out r)&&(IsIconic(h)||r.Width-r.X>=420&&r.Height-r.Y>=330))windows[n]=h;}
     }}catch(ArgumentException){}
    }
   }
   return windows;
 }
}
