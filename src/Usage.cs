using System;
using System.IO;
using System.Linq;
using System.Collections.Generic;
using System.Web.Script.Serialization;
using Map=System.Collections.Generic.Dictionary<string,object>;

namespace LinkDesk {
    internal sealed class Meter {
        public int Left;
        public long Reset;
        public Meter(int left,long reset){Left=left;Reset=reset;}
        public bool Valid(long now){return Reset>now;}
        public string When(long now){
            if(!Valid(now)) return "等待更新";
            int m=(int)Math.Ceiling((Reset-now)/60.0);
            if(m>=1440) return m/1440+" 天 "+m%1440/60+" 时后重置";
            return m<60?m+" 分钟后重置":m/60+" 时 "+m%60+" 分后重置";
        }
    }
    internal sealed class Usage {
        public Meter Short,Week;
        public DateTimeOffset Time;
        public static long Now {get {return (long)(DateTime.UtcNow-new DateTime(1970,1,1)).TotalSeconds;}}
        public static int? Lowest(Usage u,long now){
            if(u==null) return null;
            return new[]{u.Short,u.Week}.Where(m=>m!=null && m.Valid(now)).Select(m=>(int?)m.Left).Min();
        }
        static object Get(Map m,string k) {object v;return m!=null && m.TryGetValue(k,out v)?v:null;}
        internal static Usage Parse(string line) {
            if(line.Length>131072 || !line.Contains("\"token_count\"") || !line.Contains("\"rate_limits\"")) return null;
            try {
                var e=new JavaScriptSerializer().DeserializeObject(line) as Map;
                var p=Get(e,"payload") as Map;
                if(Get(e,"type") as string!="event_msg" || Get(p,"type") as string!="token_count") return null;
                var limits=Get(p,"rate_limits") as Map;
                string scope=Get(limits,"limit_id") as string;
                if(scope!=null && scope!="codex") return null;
                var u=new Usage();
                if(!DateTimeOffset.TryParse(Get(e,"timestamp") as string,out u.Time)) return null;
                foreach(string k in new[]{"primary","secondary"}){
                    var b=Get(limits,k) as Map;
                    if(b==null || Get(b,"used_percent")==null || Get(b,"resets_at")==null) continue;
                    double used=Convert.ToDouble(b["used_percent"]);
                    long reset=Convert.ToInt64(b["resets_at"]);
                    int mins=Convert.ToInt32(Get(b,"window_minutes"));
                    if(used<0 || used>100 || double.IsNaN(used) || reset<1 || reset>4102444800L) continue;
                    var m=new Meter((int)Math.Round(100-used),reset);
                    if(mins==300) u.Short=m;
                    else if(mins==10080) u.Week=m;
                }
                return u.Short==null && u.Week==null?null:u;
            }catch(Exception){return null;}
        }
        // Only local files in this launcher's new profile tree, never the user's default profile.
        static IEnumerable<FileInfo> Files(DirectoryInfo d,int depth){
            if(!d.Exists || (d.Attributes&FileAttributes.ReparsePoint)!=0) yield break;
            foreach(var f in d.EnumerateFiles("rollout-*.jsonl"))
                if((f.Attributes&FileAttributes.ReparsePoint)==0) yield return f;
            if(depth>0) foreach(var sub in d.EnumerateDirectories())
                foreach(var f in Files(sub,depth-1)) yield return f;
        }
        internal static Usage Read(string home) {
            Usage best=null;
            try {
                var files=Files(new DirectoryInfo(Path.Combine(home,"sessions")),3).OrderByDescending(f=>f.LastWriteTimeUtc).Take(4);
                foreach(var f in files) {
                    using(var stream=new FileStream(f.FullName,FileMode.Open,FileAccess.Read,FileShare.ReadWrite|FileShare.Delete)) {
                        long pos=Math.Max(0,stream.Length-1024*1024);
                        stream.Position=pos;
                        using(var reader=new StreamReader(stream)){
                            if(pos>0)reader.ReadLine();
                            string line;
                            while((line=reader.ReadLine())!=null){
                                var u=Parse(line);
                                if(u!=null && (best==null || u.Time>best.Time)) best=u;
                            }
                        }
                    }
                }
            }catch(IOException){}catch(UnauthorizedAccessException){}
            return best;
        }
    }
}
