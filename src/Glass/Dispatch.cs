using System;
using System.IO;
using System.Text;
using System.Management.Automation;
using System.Runtime.InteropServices;
using System.Threading;

internal static class Launcher {
 [DllImport("kernel32.dll",CharSet=CharSet.Unicode)]
 static extern int GetCurrentPackagePath(ref uint size,StringBuilder path);
 internal static bool Wake(int id){return Start(id,"wake");}
 // Use Windows' package activation cmdlet from the GUI process. No shell executable or console.
 internal static bool Start(int n,string run){
  Guid test;
  if(n<1||n>=1000000||run!="live"&&run!="wake"&&!Guid.TryParseExact(run,"N",out test))return false;
  using(var ps=PowerShell.Create()){
   ps.AddCommand("Invoke-CommandInDesktopPackage").AddParameter("PackageFamilyName",SilkData.Family)
     .AddParameter("AppId","App").AddParameter("Command",SilkData.Location)
     .AddParameter("Args","--worker "+n+" "+run).AddParameter("PreventBreakaway");
   ps.Invoke();
   if(ps.HadErrors){Console.Error.WriteLine("Package activation failed: "+ps.Streams.Error[0].FullyQualifiedErrorId);return false;}
   return true;
  }
 }
 internal static int Worker(string[] a){
  int id;Guid g;
  if(a.Length!=3||a[0]!="--worker"||!Int32.TryParse(a[1],out id)||id<1||id>=1000000||!SilkData.Packaged())return 9;
  string op=a[2];
  if(op!="live"&&op!="wake"&&!Guid.TryParseExact(op,"N",out g))return 10;
  uint length=2048;var path=new StringBuilder(2048);
  if(GetCurrentPackagePath(ref length,path)!=0)return 11;
  var client=Path.Combine(path.ToString(),@"app\ChatGPT.exe");
  Environment.SetEnvironmentVariable("SILK_PACKAGE_EXE",client);
  if(!File.Exists(client)||SilkData.Client!=client)return 12;
  if(op=="live"&&!Catalog.Has(id))return 14;
  if(op=="wake")return AppWake.Show(id);

  return SilkWorker.Run(id,op=="live"?"":op);
 }
}
