using System;
using System.IO;
using System.Linq;
using System.Runtime.InteropServices;
using LinkDesk;

internal static partial class Checks {
    [DllImport("kernel32.dll",CharSet=CharSet.Unicode)]
    static extern bool CreateHardLink(string path,string existing,IntPtr reserved);

    static void Scenario(string dir){
        Func<int,string> home=id=>Path.Combine(dir,"profiles",id.ToString(),"codex-home");
        Func<int,string,string> file=(id,rel)=>Path.Combine(home(id),rel);
        Action<int,string,string> put=(id,name,body)=>{
            var path=file(id,name);
            Directory.CreateDirectory(Path.GetDirectoryName(path));File.WriteAllText(path,body);
        };
        string history=Path.Combine(dir,"history");
        string project=Path.Combine(Environment.CurrentDirectory,"build","project-"+Guid.NewGuid().ToString("N"));
        Directory.CreateDirectory(project);
        const string note="memories_v2/memory_summary.md",cfg="config.toml",skill="skills/example/SKILL.md";
        const string one="model = \"gpt-5.1\"\nmodel_reasoning_effort = \"high\"\n[services]\nprivate_field = \"SOURCE_CANARY\"\n";
        const string two="model = 'gpt-5'  # keep comment\n[services]\nprivate_field = \"LOCAL_CANARY\"\n";
        put(1,cfg,one);put(2,cfg,two);
        put(1,note,"Use short titles.");put(2,note,"Prefer small illustrations.");
        put(1,"auth.json","SOURCE_CANARY");put(2,"auth.json","LOCAL_CANARY");
        put(1,"sessions/rollout-private.jsonl","SOURCE_CANARY");
        put(1,"memories_v2/rollout_summaries/private.md","SOURCE_CANARY");
        put(1,"state_5.sqlite","SOURCE_CANARY");
        put(1,".env","SOURCE_CANARY");
        put(2,"AGENTS.md","Keep my own rules.");
        put(1,skill,"---\nname: example\ndescription: Checks spelling\n---\nUse short words.");
        put(1,"skills/example/references/a.md","Sample text.");
        put(1,"skills/unsafe/SKILL.md","Not for sharing");put(1,"skills/unsafe/script.py","SOURCE_CANARY");
        put(1,"skills/.system/demo/SKILL.md","SOURCE_CANARY");
        Func<Materials,Batch> manual=flags=>new SyncPlan(home).Build(1,new[]{2},Direction.Manual,flags,null);
        var prefs=manual(Materials.Preferences);
        Check(prefs.Changes.Count==1 && File.ReadAllText(file(2,cfg))==two,"preview is read only and selective");
        Check(!prefs.Describe().Contains("CANARY"),"no provider details in preview");
        prefs.Apply(history);
        string updated=File.ReadAllText(file(2,cfg));
        Check(updated.Contains("gpt-5.1") && updated.Contains("high") && updated.Contains("LOCAL_CANARY") && updated.Contains("# keep comment"),"allowed root preferences only");
        Check(manual(Materials.Preferences).Changes.Count==0,"repeat sync is idempotent");
        prefs.Undo();Check(File.ReadAllText(file(2,cfg))==two,"restore prior settings");
        var full=new SyncPlan(home).Build(1,new[]{2,3},Direction.Primary,(Materials)15,project);
        Check(full.Inspect.Count==2 && full.Changes.All(x=>!x.After.Contains("SOURCE_CANARY")),"master plan excludes private files and scripts");
        full.Apply(history);
        Check(File.ReadAllText(file(2,"auth.json"))=="LOCAL_CANARY" && !File.Exists(file(3,"auth.json")) &&
            !Directory.Exists(file(2,"sessions")) && !File.Exists(file(2,"state_5.sqlite")),"no logins, chats or databases transferred");
        Check(File.Exists(file(3,"skills/example/references/a.md")) && !Directory.Exists(file(3,"skills/unsafe")) &&
            !Directory.Exists(file(2,"skills/.system")),"Defender-scanned Markdown skill and references");
        Check(File.ReadAllText(file(2,"linkdesk/memory/profile-1.md"))=="Use short titles." &&
            File.ReadAllText(file(2,note))=="Prefer small illustrations." && File.ReadAllText(file(2,"AGENTS.md")).StartsWith("Keep my own rules."),"memory copy and local instructions coexist");
        Check(Enumerable.Range(1,3).All(i=>File.ReadAllText(file(i,"linkdesk/workspace.txt"))==project) &&
            !Directory.EnumerateFileSystemEntries(project).Any(),"only project path shared");
        var start=Client.LaunchInfo(@"C:\Example\ChatGPT.exe",2,project);
        Check(start.Arguments.EndsWith("\""+project+"\""),"launch quotes shared project path");
        Check(Directory.GetFiles(history,"*",SearchOption.AllDirectories).All(x=>!File.ReadAllText(x).Contains("CANARY")),"no raw config in history");
        full.Undo();
        Check(!File.Exists(file(3,skill)) && File.ReadAllText(file(2,"AGENTS.md"))=="Keep my own rules.","undo entire batch");
        var merge=new SyncPlan(home).Build(1,new[]{2},Direction.Merge,Materials.Memory|Materials.Preferences,null);
        merge.Apply(history);
        Check(File.ReadAllText(file(1,"linkdesk/memory/profile-2.md"))=="Prefer small illustrations." &&
            File.ReadAllText(file(2,cfg)).Contains("model = 'gpt-5'") && File.ReadAllText(file(2,cfg)).Contains("high"),"two-way summaries, fill gaps without replacing conflicts");
        put(2,cfg,two);bool blocked=false;
        try{merge.Undo();}catch(IOException){blocked=true;}
        Check(blocked,"undo refuses externally edited targets");
        put(1,note,"password: SYNTHETIC_TEST_VALUE");
        Check(manual(Materials.Memory).Changes.Count==0,"reject suspicious summary");
        var curated=new SyncPlan(home).Build(1,new[]{2},Direction.Manual,Materials.Memory,null,"Work in short iterations.");
        Check(curated.Changes.Count==1 && !curated.Describe().Contains("SYNTHETIC_TEST_VALUE"),"curated note bypasses reading source summary");
        Check(new SyncPlan(home).Build(1,new[]{2},Direction.Manual,Materials.Memory,null,"令牌: SYNTHETIC_TEST_VALUE").Changes.Count==0,"curated note uses same privacy checks");
        put(1,cfg,"model = \"gpt-5\"\nmultiline = [\n]\n");
        Check(manual(Materials.Preferences).Changes.Count==0,"skip ambiguous TOML");
        put(1,cfg,one);var stale=manual(Materials.Preferences);put(1,cfg,two);blocked=false;
        try{stale.Apply(history);}catch(IOException){blocked=true;}
        Check(blocked && File.ReadAllText(file(2,cfg))==two,"reject change after preview");
        put(1,"skills/example/references/a.md","API_KEY: SYNTHETIC_TEST_VALUE");
        Check(manual(Materials.Skills).Changes.Count==0,"reject sensitive reference");
        put(1,"link-target.txt","Synthetic");
        if(!CreateHardLink(file(1,"linked.txt"),file(1,"link-target.txt"),IntPtr.Zero))throw new IOException("NTFS test required");
        blocked=false;
        try{SafeFile.Read(file(1,"linked.txt"));}catch(InvalidDataException){blocked=true;}
        Check(blocked,"hard links rejected");
        put(1,skill,"---\nname: example\ndescription: One\n---\nFirst");
        put(1,"skills/example/references/a.md","Note");
        put(2,skill,"---\nname: example\ndescription: Two\n---\nSecond");
        var conflict=new SyncPlan(home).Build(1,new[]{2},Direction.Merge,Materials.Skills,null);
        Check(conflict.Changes.Count==0 && conflict.Notes.Count>0,"skill version collision keeps both originals");
        var alternate=Directory.CreateDirectory(Path.Combine(project,"other")).FullName;
        put(1,"linkdesk/workspace.txt",project);put(2,"linkdesk/workspace.txt",alternate);
        var dirs=new SyncPlan(home).Build(1,new[]{2},Direction.Merge,Materials.Workspace,null);
        Check(dirs.Changes.Count==0 && dirs.Notes.Count==1,"workspace conflict is non-destructive");
        Check(SafeFile.Suspicious("header\u202etest"),"reject hidden direction controls");
        var rollback=new Batch();
        string first=Path.Combine(dir,"rollback.txt");
        rollback.Add(first,"ok","test",null,null);
        rollback.Add(Path.Combine(dir,"large.txt"),new string('x',524289),"test",null,null);
        blocked=false;
        try{rollback.Apply(history);}catch(InvalidDataException){blocked=true;}
        Check(blocked && !File.Exists(first),"automatic rollback after interrupted batch");
    }
}
