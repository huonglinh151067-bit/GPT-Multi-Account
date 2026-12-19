using System;
using System.Collections.Generic;
using System.Diagnostics;
using System.IO;
using System.Linq;
using System.Runtime.InteropServices;
using System.Text;
using System.Web.Script.Serialization;

namespace LinkDesk {
    public class Profile {
        public int Id {get;set;}
        public string Label {get;set;}
        public Profile() {}
        public Profile(int id, string name) {Id=id; Label=name;}
    }
    public class Settings {
        public List<Profile> Items=new List<Profile>();
        public int Next=1, Theme=0, Selected=0;
        public bool Glass=false;
        public bool Dark=true, Soft=false, Cycle=false, Pause=false, Pin=false, ReadUsage=false;
        public Profile Add(string label) {
            if(Items.Count>=24 || Next<=0 || Next>999999) throw new InvalidOperationException();
            var item=new Profile(Next++,label.Trim());
            Items.Add(item);
            return item;
        }
        public static Settings Load(string file) {
            if(!File.Exists(file)) return new Settings();
            var s=new JavaScriptSerializer().Deserialize<Settings>(File.ReadAllText(file));
            if(s==null || s.Items==null || s.Theme<0 || s.Theme>=9 || s.Next<1 || s.Items.Count>24 ||
                s.Items.Any(x=>x==null || x.Id<=0 || x.Id>=s.Next || string.IsNullOrWhiteSpace(x.Label) || x.Label.Length>18) ||
                s.Items.Select(x=>x.Id).Distinct().Count()!=s.Items.Count) throw new InvalidDataException();
            s.Cycle=false;s.Soft=false;return s;
        }
        public void Save(string file) {
            Directory.CreateDirectory(Path.GetDirectoryName(file));
            string tmp=file+"."+Guid.NewGuid().ToString("N")+".tmp";
            File.WriteAllText(tmp,new JavaScriptSerializer().Serialize(this),new UTF8Encoding(false));
            if(File.Exists(file)) File.Replace(tmp,file,null); else File.Move(tmp,file);
        }
    }
    internal static class Client {
        internal static readonly string Root=Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData),"GPTLinkDesk");
        internal static string Home(int id) {return Path.Combine(Root,"profiles",id.ToString(),"codex-home");}
        internal static string Data(int id) {return Path.Combine(Root,"profiles",id.ToString(),"user-data");}
        internal static string Find() {
            // Query only the installed desktop package. No path from a project or from settings is executed.
            var info=new ProcessStartInfo(Path.Combine(Environment.SystemDirectory,@"WindowsPowerShell\v1.0\powershell.exe"),
                "-NoProfile -NonInteractive -Command \"(Get-AppxPackage -Name OpenAI.Codex | Select-Object -First 1).InstallLocation\""){
                CreateNoWindow=true,UseShellExecute=false,RedirectStandardOutput=true};
            using(var p=Process.Start(info)){
                if(!p.WaitForExit(8000) || p.ExitCode!=0) return null;
                string dir=p.StandardOutput.ReadToEnd().Trim();
                var prefix=Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.ProgramFiles),"WindowsApps","OpenAI.Codex_");
                if(!dir.StartsWith(prefix,StringComparison.OrdinalIgnoreCase) || !dir.EndsWith("__2p2nqsd0c76g0",StringComparison.OrdinalIgnoreCase)) return null;
                var file=Path.Combine(dir,"app","ChatGPT.exe");
                return File.Exists(file)?file:null;
            }
        }
        internal static ProcessStartInfo LaunchInfo(string file,int id,string workspace=null) {
            var psi=new ProcessStartInfo(file,"--user-data-dir=\""+Data(id)+"\""){
                UseShellExecute=false,WorkingDirectory=Path.GetDirectoryName(file)};

            if(workspace!=null)psi.Arguments+=" \""+SafeFile.Workspace(workspace)+"\"";
            psi.EnvironmentVariables["CODEX_HOME"]=Home(id);
            psi.EnvironmentVariables["CODEX_ELECTRON_USER_DATA_PATH"]=Data(id);
            return psi;
        }
        [DllImport("user32.dll")] static extern bool SetForegroundWindow(IntPtr h);
        [DllImport("user32.dll")] static extern bool ShowWindowAsync(IntPtr h,int cmd);
        [DllImport("user32.dll")] static extern bool IsIconic(IntPtr h);
        static readonly Dictionary<int,Process> running=new Dictionary<int,Process>();
        internal static string Workspace(string home){
            try{return SafeFile.Workspace(SafeFile.Read(Path.Combine(home,"linkdesk","workspace.txt")));}
            catch(InvalidDataException){return null;}
        }
        internal static Process Existing(int id) {
            Process p;
            if(!running.TryGetValue(id,out p)){
                int pid=Catalog.Attached(id);
                if(pid<=0)return null;
                try{p=Process.GetProcessById(pid);if(p.ProcessName!="ChatGPT"){p.Dispose();return null;}running[id]=p;}catch{return null;}
            }
            try {p.Refresh(); if(!p.HasExited) return p;} catch(InvalidOperationException){}
            running.Remove(id); p.Dispose(); return null;
        }
        internal static string Open(string exe,int id) {
            var p=Existing(id);
            if(p!=null) {
                IntPtr h=p.MainWindowHandle;
                if(h==IntPtr.Zero) return "客户端仍在启动或后台运行，请检查任务栏。";
                if(IsIconic(h)) ShowWindowAsync(h,9);
                return SetForegroundWindow(h)?"已请求切换窗口":"请在任务栏选择已打开的窗口";
            }
            if(string.IsNullOrEmpty(exe)) return "未找到受支持的 Codex 桌面版，请检查安装后重试。";
            Directory.CreateDirectory(Home(id)); Directory.CreateDirectory(Data(id));
            string project=null;
            try{project=SafeFile.Workspace(SafeFile.Read(Path.Combine(Home(id),"linkdesk","workspace.txt")));}
            catch(InvalidDataException){ /* An unavailable folder must not block the client. */ }
            running[id]=Process.Start(LaunchInfo(exe,id,project));
            return "已请求启动，请在客户端核对账号并自行登录。";
        }
    }
}
