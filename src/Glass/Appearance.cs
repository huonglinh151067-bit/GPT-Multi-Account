using System;
using System.IO;
using System.Linq;
using System.Drawing;
using System.Collections.Generic;
using System.Text;
using System.Diagnostics;
using System.Threading;
using System.Runtime.InteropServices;
using System.Windows.Forms;

internal static class Appearance{
 internal const int QDefault=11; // icon R02 * 5 + button R01
 internal static int Material(ControlBus bus){
  int code=bus.Read(11);
  return code>=1&&code<=25?code-1:QDefault;
 }
 static void LoadMaterial(ControlBus bus,string name){
  int code=QDefault;
  try{
    var f=Path.Combine(Root(name),"material.txt");
    if(File.Exists(f)&&new FileInfo(f).Length<=8&&(File.GetAttributes(f)&FileAttributes.ReparsePoint)==0){
      int n;if(int.TryParse(File.ReadAllText(f),out n)&&n>=0&&n<25)code=n;
    }
  }catch(IOException){}catch(UnauthorizedAccessException){}
  bus.Write(11,code+1);
 }
 internal static void SetMaterial(ControlBus bus,int code){
  if(code<0||code>=25)return;
  Locked("prefs",delegate{
   if(Material(bus)==code)return;
   try{
    var dir=Directory.CreateDirectory(Root("prefs"));
    if((dir.Attributes&FileAttributes.ReparsePoint)!=0)return;
    string f=Path.Combine(dir.FullName,"material.txt");
    if(File.Exists(f)&&(File.GetAttributes(f)&FileAttributes.ReparsePoint)!=0)return;
    string tmp=Path.Combine(dir.FullName,Guid.NewGuid().ToString("N")+".tmp");
    using(var stream=new FileStream(tmp,FileMode.CreateNew,FileAccess.Write))
    using(var writer=new StreamWriter(stream,Encoding.ASCII))writer.WriteLine(code);
    if(File.Exists(f))File.Replace(tmp,f,null);else File.Move(tmp,f);
    bus.Write(11,code+1);
   }catch(IOException){}catch(UnauthorizedAccessException){}
  });
 }

 internal const int LightDefault=72;
 internal static int Ambient(ControlBus bus){
  int code=bus.Read(10);
  return code>=1&&code<=202?code-1:LightDefault;
 }
 static void LoadAmbient(ControlBus bus,string name){
  int code=LightDefault;
  try{
    var f=Path.Combine(Root(name),"ambient.txt");
    if(File.Exists(f)&&new FileInfo(f).Length<=8&&(File.GetAttributes(f)&FileAttributes.ReparsePoint)==0){
      int n;if(int.TryParse(File.ReadAllText(f),out n)&&n>=0&&n<202)code=n;
    }
  }catch(IOException){}catch(UnauthorizedAccessException){}
  bus.Write(10,code+1);
 }
 internal static void SetAmbient(ControlBus bus,int code){
  if(code<0||code>=202)return;
  Locked("prefs",delegate{
   if(Ambient(bus)==code)return;
   try{
    var dir=Directory.CreateDirectory(Root("prefs"));
    if((dir.Attributes&FileAttributes.ReparsePoint)!=0)return;
    string f=Path.Combine(dir.FullName,"ambient.txt");
    if(File.Exists(f)&&(File.GetAttributes(f)&FileAttributes.ReparsePoint)!=0)return;
    string tmp=Path.Combine(dir.FullName,Guid.NewGuid().ToString("N")+".tmp");
    using(var stream=new FileStream(tmp,FileMode.CreateNew,FileAccess.Write))
    using(var writer=new StreamWriter(stream,Encoding.ASCII))writer.WriteLine(code);
    if(File.Exists(f))File.Replace(tmp,f,null);else File.Move(tmp,f);
    bus.Write(10,code+1);
   }catch(IOException){}catch(UnauthorizedAccessException){}
  });
 }

 internal const int GlassDefault=39490;
 internal static int Glass(ControlBus bus){
  int code=bus.Read(8);
  return code>=1&&code<=126984?code-1:GlassDefault;
 }
 static void LoadGlass(ControlBus bus,string name){
  int code=GlassDefault;
  try{
    var f=Path.Combine(Root(name),"glass.txt");
    if(File.Exists(f)&&new FileInfo(f).Length<=8&&(File.GetAttributes(f)&FileAttributes.ReparsePoint)==0){
      int n;if(int.TryParse(File.ReadAllText(f),out n)&&n>=0&&n<126984)code=n;
    }
  }catch(IOException){}catch(UnauthorizedAccessException){}
  bus.Write(8,code+1);
 }
 internal static void SetGlass(ControlBus bus,int code){
  if(code<0||code>=126984)return;
  Locked("prefs",delegate{
   if(Glass(bus)==code)return;
   try{
    var dir=Directory.CreateDirectory(Root("prefs"));
    if((dir.Attributes&FileAttributes.ReparsePoint)!=0)return;
    string f=Path.Combine(dir.FullName,"glass.txt");
    if(File.Exists(f)&&(File.GetAttributes(f)&FileAttributes.ReparsePoint)!=0)return;
    string tmp=Path.Combine(dir.FullName,Guid.NewGuid().ToString("N")+".tmp");
    using(var stream=new FileStream(tmp,FileMode.CreateNew,FileAccess.Write))
    using(var writer=new StreamWriter(stream,Encoding.ASCII))writer.WriteLine(code);
    if(File.Exists(f))File.Replace(tmp,f,null);else File.Move(tmp,f);
    bus.Write(8,code+1);
   }catch(IOException){}catch(UnauthorizedAccessException){}
  });
 }


 internal static void Optics(ControlBus bus,int value){
  if(value<770||value>=925)return;
  Locked("prefs",delegate{
   int old=Glass(bus),n=old;
   if(value<822)n=old-old%52+value-770;
   else if(value<859)n=old-old/52%37*52+(value-822)*52;
   else n=old%1924+(value-859)*1924;
   SetGlass(bus,n);
  });
 }
 static void Locked(string name,Action a){
  using(var gate=new Mutex(false,SilkData.Prefix+"style"+name)){
   try{if(!gate.WaitOne(5000))return;}catch(AbandonedMutexException){}
   try{a();}finally{gate.ReleaseMutex();}
  }
 }
 static string Root(string name){return Path.Combine(LinkDesk.Client.Root,name);}
 internal static void Initialize(ControlBus bus,string name){
   Locked(name,delegate{
    if(bus.Read(8)==0)LoadGlass(bus,name);
    if(bus.Read(10)==0)LoadAmbient(bus,name);
    if(bus.Read(11)==0)LoadMaterial(bus,name);
    if(bus.Read(12)==0)LoadWeather(bus,name);
    if(bus.Read(13)==7)return;
    int initial=0;
    try{
     string root=Root(name);

     if(Directory.Exists(root)){
      var fs=Directory.GetFiles(root,"color-*.txt"); Array.Sort(fs,StringComparer.Ordinal);
      for(int i=fs.Length-1;i>=0;i--){
       int v;
       if(new FileInfo(fs[i]).Length<10&&Int32.TryParse(File.ReadAllText(fs[i]),out v)&&v>=0&&v<=255&&(v&15)<9){initial=v&143;break;}
      }
     }
    }catch(IOException){}catch(UnauthorizedAccessException){}
    bus.Write(0,initial);bus.Write(13,7);
   });
 }
 // Slot 12 is reserved for weather only. Zero means not initialized.
 internal static int Weather(ControlBus bus){
  int v=bus.Read(12);
  return v>=1&&v<=108?v-1:19;
 }
 static void LoadWeather(ControlBus bus,string name){
  int preset=19;
  try{
   string root=Root(name);
   if(Directory.Exists(root)){
    var f=Path.Combine(root,"weather.txt");
    if(File.Exists(f)){
     int n;
     if(new FileInfo(f).Length<10&&int.TryParse(File.ReadAllText(f),out n)&&n>=0&&n<108){preset=n;}
    }
   }
  }catch(IOException){}catch(UnauthorizedAccessException){}
  bus.Write(12,preset+1);
 }
 internal static void SetWeather(ControlBus bus,int value){
  if(value<0||value>=108)return;
  Locked("prefs",delegate{
   if(Weather(bus)==value)return;
   bus.Write(12,value+1);
   try{
    var dir=Directory.CreateDirectory(Root("prefs"));
    if((dir.Attributes&FileAttributes.ReparsePoint)!=0)return;
    var file=Path.Combine(dir.FullName,"weather.txt");
    var tmp=Path.Combine(dir.FullName,Guid.NewGuid().ToString("N")+".tmp");
    using(var stream=new FileStream(tmp,FileMode.CreateNew,FileAccess.Write))
    using(var writer=new StreamWriter(stream,Encoding.ASCII))writer.WriteLine(value);
    if(File.Exists(file))File.Replace(tmp,file,null);
    else File.Move(tmp,file);
   }catch(IOException){}catch(UnauthorizedAccessException){}
  });
 }
 internal static void Set(ControlBus bus,int value,string name){
  if(value<0||value>255||(value&15)>8)return;value&=143;
  Locked(name,delegate{
    if(bus.Read(0)==value)return;bus.Write(0,value);
    try{
     string root=Root(name);Directory.CreateDirectory(root);
     if((File.GetAttributes(root)&FileAttributes.ReparsePoint)!=0)return;
     string file=Path.Combine(root,"color-"+DateTime.UtcNow.Ticks+"-"+Guid.NewGuid().ToString("N")+".txt");
     using(var fs=new FileStream(file,FileMode.CreateNew,FileAccess.Write))
     using(var w=new StreamWriter(fs,Encoding.ASCII))w.WriteLine(value);
    }catch(IOException){}catch(UnauthorizedAccessException){}
  });
 }
}

public static class AppWake {
 public static int Show(int id){
   if(id<1||!Catalog.Has(id)||!SilkData.Packaged()||SilkData.Pid(id)==0)return 1;
   var data=SilkData.Data(id);
   var psi=new ProcessStartInfo(SilkData.Client,data==null?"":"--user-data-dir=\""+data+"\""){UseShellExecute=false,WorkingDirectory=Path.GetDirectoryName(SilkData.Client)};
   psi.EnvironmentVariables.Remove("SILK_PACKAGE_EXE");psi.EnvironmentVariables["CODEX_HOME"]=SilkData.Home(id);
   if(data==null)psi.EnvironmentVariables.Remove("CODEX_ELECTRON_USER_DATA_PATH");else psi.EnvironmentVariables["CODEX_ELECTRON_USER_DATA_PATH"]=data;
   using(var p=Process.Start(psi))return 0;
 }
}
