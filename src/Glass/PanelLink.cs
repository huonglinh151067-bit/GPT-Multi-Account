using System;
using System.IO;
using System.IO.MemoryMappedFiles;
using System.Text;
using System.Threading;
using System.Web.Script.Serialization;

// Per-window, local-only display data. No URLs, shell commands or credentials.
internal sealed class PanelLink:IDisposable {
 const int Capacity=65536;
 readonly MemoryMappedFile map;
 readonly MemoryMappedViewAccessor view;
 readonly Mutex gate;
 internal PanelLink(string tag){
  string name=SilkData.Prefix+"board20-"+tag;
  map=MemoryMappedFile.CreateOrOpen(name,Capacity,MemoryMappedFileAccess.ReadWrite);
  view=map.CreateViewAccessor(0,Capacity);gate=new Mutex(false,name+"-guard");
 }
 bool Enter(){try{return gate.WaitOne(120);}catch(AbandonedMutexException){return true;}}
 internal void Publish(string json){
  byte[] b=Encoding.UTF8.GetBytes(json);if(b.Length>Capacity-16||!Enter())return;
  try{view.WriteArray(16,b,0,b.Length);view.Write(0,b.Length);}finally{gate.ReleaseMutex();}
 }
 internal string Read(){
  if(!Enter())return "{}";
  try{int len=view.ReadInt32(0);if(len<=0||len>Capacity-16)return "{}";
   var b=new byte[len];view.ReadArray(16,b,0,len);return Encoding.UTF8.GetString(b);
  }finally{gate.ReleaseMutex();}
 }
 internal void Send(int v){if(v==0||!Enter())return;try{if(view.ReadInt32(4)==0)view.Write(4,v);}finally{gate.ReleaseMutex();}}
 internal int Take(){if(!Enter())return 0;try{int v=view.ReadInt32(4);view.Write(4,0);return v;}finally{gate.ReleaseMutex();}}
 internal int Signal{get{return view.ReadInt32(12);}set{view.Write(12,value>=0&&value<=7?value:0);}}
 internal void Alive(int pid){view.Write(8,pid);}
 internal int Pid{get{return view.ReadInt32(8);}}
 public void Dispose(){view.Dispose();map.Dispose();gate.Dispose();}
}
