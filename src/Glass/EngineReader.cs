using System;
using System.IO;
using System.Text;
using System.Text.RegularExpressions;
using System.Diagnostics;
using System.Runtime.InteropServices;
using System.Security.Cryptography;
using System.Threading;

internal static class EngineReader {

    const string K = "kernel32.dll";
    [StructLayout(LayoutKind.Sequential)]
    struct Startup {
        public int cb;
        public IntPtr reserved,desktop,title;
        public int x,y,w,h,cx,cy,fill,flags;
        public short show,count;
        public IntPtr reserved2,input,output,error,attributes;
    }
    [StructLayout(LayoutKind.Sequential)]
    struct Child { public IntPtr process,thread; public int pid,tid; }
    [DllImport(K)] static extern bool CreatePipe(out IntPtr r,out IntPtr w,IntPtr attr,int size);
    [DllImport(K)] static extern int CreatePseudoConsole(int size,IntPtr input,IntPtr output,int flags,out IntPtr pc);
    [DllImport(K)] static extern void ClosePseudoConsole(IntPtr pc);
    [DllImport(K)] static extern bool InitializeProcThreadAttributeList(IntPtr list,int n,int flags,ref IntPtr size);
    [DllImport(K)] static extern bool UpdateProcThreadAttribute(IntPtr list,int flags,IntPtr key,IntPtr value,IntPtr size,IntPtr prev,IntPtr ret);
    [DllImport(K)] static extern void DeleteProcThreadAttributeList(IntPtr list);
    [DllImport(K,CharSet=CharSet.Unicode,ExactSpelling=true)]
    static extern bool CreateProcessW(string app,StringBuilder cmd,IntPtr pa,IntPtr ta,bool inherit,int flags,IntPtr env,string cwd,ref Startup si,out Child child);
    [DllImport(K)] static extern uint WaitForSingleObject(IntPtr h,int ms);
    [DllImport(K)] static extern bool CloseHandle(IntPtr h);
    [DllImport(K)] static extern bool ReadFile(IntPtr h,byte[] data,int len,out int n,IntPtr ov);
    static readonly IntPtr Z=IntPtr.Zero;


    static void Release(ref IntPtr h) { if(h!=Z) { CloseHandle(h); h=Z; } }
    internal static string Current(){
     try{
      string helper=Path.Combine(AppDomain.CurrentDomain.BaseDirectory,"WallpaperConsole.exe");
      if(!Wall.Safe(helper))return null;
      using(var stream=File.OpenRead(helper))
      using(var expected=typeof(EngineReader).Assembly.GetManifestResourceStream("EngineHelper"))
      using(var hash=SHA256.Create()){
       if(expected==null||stream.Length!=expected.Length||!System.Linq.Enumerable.SequenceEqual(hash.ComputeHash(stream),hash.ComputeHash(expected)))return null;
       return Query();
      }
     }catch{return null;}
    }

    static string Query() {
        IntPtr ir=Z,iw=Z,or=Z,ow=Z,pc=Z,size=Z;
        Startup si=new Startup();
        Child child=new Child();
        bool initialized=false;
        MemoryStream bytes=new MemoryStream();
        Thread reader=null;
        try {
            if(!CreatePipe(out ir,out iw,Z,0) || !CreatePipe(out or,out ow,Z,0)) return null;
            // Private, invisible pseudoconsole. No inheritance of the caller's terminal.
            if(CreatePseudoConsole((16<<16)|1024,ir,ow,0,out pc)!=0) return null;
            Release(ref ir); Release(ref ow);
            reader=new Thread(delegate() {
                byte[] block=new byte[4096]; int n;
                while(ReadFile(or,block,block.Length,out n,Z) && n>0)
                    if(bytes.Length<65536) bytes.Write(block,0,n);
            });
            reader.IsBackground=true;
            reader.Start();
            InitializeProcThreadAttributeList(Z,1,0,ref size);
            if(size==Z) return null;
            si.cb=Marshal.SizeOf(typeof(Startup));
            si.attributes=Marshal.AllocHGlobal(size);
            initialized=InitializeProcThreadAttributeList(si.attributes,1,0,ref size);
            if(!initialized || !UpdateProcThreadAttribute(si.attributes,0,new IntPtr(0x20016),pc,new IntPtr(IntPtr.Size),Z,Z)) return null;
            string helper=Path.Combine(AppDomain.CurrentDomain.BaseDirectory,"WallpaperConsole.exe"); var cmd=new StringBuilder("\""+helper+"\"");

            if(!CreateProcessW(helper,cmd,Z,Z,false,0x80000,Z,Path.GetDirectoryName(helper),ref si,out child)) return null;
            if(WaitForSingleObject(child.process,3500)!=0) return null;
        } finally {
            Release(ref child.thread); Release(ref child.process);
            if(initialized) DeleteProcThreadAttributeList(si.attributes);
            if(si.attributes!=Z) Marshal.FreeHGlobal(si.attributes);
            Release(ref ir); Release(ref ow); Release(ref iw);
            if(pc!=Z) ClosePseudoConsole(pc);
            if(reader!=null) reader.Join(1000);
            Release(ref or);
        }
        if(reader.IsAlive || bytes.Length>=65536) return null;
        string s=new UTF8Encoding(false,true).GetString(bytes.ToArray());
        s=Regex.Replace(s,@"\x1b\][^\x07\x1b]*(?:\x07|\x1b\\)|\x1b\[[0-?]*[ -/]*[@-~]","");
        foreach(string line in s.Split('\r','\n')) {
            string path=line.Trim().Trim('"');
            if(Regex.IsMatch(path,@"^[A-Za-z]:[\\/][^:\x00-\x1f""<>|?*]+$")) return path;
        }
        return null;
    }
}
