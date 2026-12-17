using System;
using System.Text;
using System.IO;
using System.IO.MemoryMappedFiles;
using System.Management;
using System.Diagnostics;
using System.Reflection;
using System.Threading;
using System.Runtime.InteropServices;

internal static class SilkData {
 internal static string Client {
  get {
   var p=Environment.GetEnvironmentVariable("SILK_PACKAGE_EXE");
   if(!String.IsNullOrEmpty(p)&&p.StartsWith(Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.ProgramFiles),@"WindowsApps\OpenAI.Codex_"),StringComparison.OrdinalIgnoreCase)&&p.EndsWith(@"__2p2nqsd0c76g0\app\ChatGPT.exe",StringComparison.OrdinalIgnoreCase)&&p==Path.GetFullPath(p))return p;
   throw new InvalidOperationException("Missing package path");
  }
 }
 internal const string Family="OpenAI.Codex_2p2nqsd0c76g0";
 internal const string Prefix=@"Local\GPTLinkDesk-public-v5-";
 internal static string Home(int id){return LinkDesk.Client.Home(id);}
 internal static string Data(int id){return LinkDesk.Client.Data(id);}
 internal static string Location{get{return Assembly.GetExecutingAssembly().Location;}}
 internal static string Resource(string key){using(var r=new StreamReader(Assembly.GetExecutingAssembly().GetManifestResourceStream(key),Encoding.UTF8))return r.ReadToEnd();}

 internal static readonly string[] Colors={
 "82ebfa 7088ff bb92ff","91fff5 218cce 34deb0","ffd1bc bb66a3 c697ff",
 "ebf0f8 76869b abbacf","ffdaaf b74964 fa8c73","ffe1a7 e06a41 ff9f6c",
 "e3f6b1 318c78 6dc8ac","a8caff 4553b9 906ff4","ffd6e2 cd5086 eb98ba"};
 internal static readonly string[] Labels={"冰川","极光","幻境","黑曜石","绒夜","落日","森林","深空","玫瑰"};

 internal static string Theme(int flags){
   if((flags&128)!=0)return "";
   var c=Colors[Math.Min(8,flags&15)].Split(' ');
   string css=Resource("Glacier")+"\n:root{--sl-a:#"+c[0]+";--sl-b:#"+c[1]+";--sl-c:#"+c[2]+";--sl-play:"+((flags&32)!=0?"paused":"running")+"}";
   if((flags&64)!=0)css+="\n:root{--sl-grain:none}";

   return css;
 }
 internal static bool Match(string cmd,int id){
   if(string.IsNullOrWhiteSpace(cmd)||cmd.IndexOf("--type=",StringComparison.OrdinalIgnoreCase)>=0)return false;
   var x=cmd.Replace("\"","").Replace('/','\\').TrimEnd('\\')+" ";
   return x.IndexOf("--user-data-dir="+Data(id)+" ",StringComparison.OrdinalIgnoreCase)>=0;
 }
 internal static int Pid(int id){
   using(var query=new ManagementObjectSearcher("SELECT ProcessId,CommandLine,ExecutablePath FROM Win32_Process WHERE Name='ChatGPT.exe'"))
   using(var list=query.Get())foreach(ManagementObject p in list)using(p){
     string exe=p["ExecutablePath"] as string;
     if(exe==null||!exe.StartsWith(Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.ProgramFiles),@"WindowsApps\OpenAI.Codex_"),StringComparison.OrdinalIgnoreCase)||!exe.EndsWith(@"__2p2nqsd0c76g0\app\ChatGPT.exe",StringComparison.OrdinalIgnoreCase))continue;
     if(Match(p["CommandLine"] as string,id))return Convert.ToInt32(p["ProcessId"]);
   }
   return 0;
 }
 [DllImport("kernel32.dll",CharSet=CharSet.Unicode)]
 static extern int GetCurrentPackageFamilyName(ref uint length,StringBuilder name);
 internal static bool Packaged(){
    var b=new StringBuilder(256);uint n=256;
    return GetCurrentPackageFamilyName(ref n,b)==0&&Family.Equals(b.ToString(),StringComparison.OrdinalIgnoreCase);
 }
}
internal sealed class ControlBus : IDisposable {
 MemoryMappedFile map;MemoryMappedViewAccessor view;
 internal ControlBus(string tag){
   map=MemoryMappedFile.CreateOrOpen(SilkData.Prefix+tag+"-prefs",64,MemoryMappedFileAccess.ReadWrite);
   view=map.CreateViewAccessor(0,64);
 }
 internal int Read(int i){return view.ReadInt32(i*4);}
 internal void Write(int i,int n){view.Write(i*4,n);}
 public void Dispose(){view.Dispose();map.Dispose();}
}
