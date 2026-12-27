using System;
using System.IO;
using System.Linq;
using System.Windows;
using System.Windows.Controls;
using System.Windows.Media;
using System.Windows.Media.Imaging;
using LinkDesk;

internal static partial class Checks {
    static void Check(bool condition,string label){
        if(!condition)throw new Exception(label);
        Console.WriteLine("PASS "+label);
    }
    static void Icon(string path){
        var visual=new DrawingVisual();
        using(var dc=visual.RenderOpen()){
            dc.DrawRoundedRectangle(new SolidColorBrush(Color.FromRgb(18,27,51)),null,new Rect(3,3,250,250),58,58);
            var brush=new LinearGradientBrush(Color.FromRgb(130,235,250),Color.FromRgb(187,146,255),0);
            var pen=new Pen(brush,10){StartLineCap=PenLineCap.Round,EndLineCap=PenLineCap.Round};
            for(int y=-2;y<=2;y++){
                var fig=new PathFigure{StartPoint=new Point(30,128+y*7)};
                fig.Segments.Add(new BezierSegment(new Point(77,10+y*22),new Point(145,245+y*22),new Point(224,128+y*7),true));
                dc.DrawGeometry(null,pen,new PathGeometry(new[]{fig}));
            }
        }
        var bmp=new RenderTargetBitmap(256,256,96,96,PixelFormats.Pbgra32);bmp.Render(visual);
        var png=new PngBitmapEncoder();png.Frames.Add(BitmapFrame.Create(bmp));
        using(var bytes=new MemoryStream()){
            png.Save(bytes);
            using(var w=new BinaryWriter(new FileStream(path,FileMode.CreateNew))){
                w.Write(new byte[]{0,0,1,0,1,0,0,0,0,0,1,0,32,0});
                w.Write((int)bytes.Length);w.Write(22);w.Write(bytes.ToArray());
            }
        }
    }
    static System.Collections.Generic.IEnumerable<T> Nodes<T>(DependencyObject root) where T:DependencyObject {
        if(root is T)yield return (T)root;
        for(int i=0;i<VisualTreeHelper.GetChildrenCount(root);i++)
            foreach(var node in Nodes<T>(VisualTreeHelper.GetChild(root,i)))yield return node;
    }
    static T Find<T>(Desk window,Func<T,bool> match) where T:DependencyObject {
        var root=(FrameworkElement)window.Content;
        root.Measure(new Size(window.Width,window.Height));
        root.Arrange(new Rect(0,0,window.Width,window.Height));
        root.UpdateLayout();
        return Nodes<T>(root).First(match);
    }
    static void Click(Desk window,string name){
        var button=Find<Button>(window,x=>x.ToolTip as string==name);
        button.RaiseEvent(new RoutedEventArgs(Button.ClickEvent));
    }
    static void Interact(Desk window){
        Click(window,"资料同步");
        Click(window,"双向合并");Click(window,"技能");Click(window,"工作区");
        Click(window,"主账号分发");
        Check(Find<TextBlock>(window,x=>x.Text.Contains("其余全部"))!=null,"master recipients");
        Click(window,"预览同步");
        Check(Find<TextBlock>(window,x=>x.Text.Contains("不访问任何本机档案"))!=null,"demo cannot write");
        Click(window,"返回账号");
        Click(window,"设计协作");
        Check(Find<TextBlock>(window,x=>x.Text.Contains("预览切换完成"))!=null,"preview switch");
        Click(window,"＋ 添加账号");
        Find<TextBox>(window,x=>true).Text="Example";
        Click(window,"创建档案");
        Check(Find<Button>(window,x=>x.ToolTip as string=="Example")!=null,"create via form");
        Click(window,"外观与设置");
        Click(window,"内置流光");Click(window,"极光");
        Check(Find<TextBlock>(window,x=>x.Text.Contains("极光"))!=null,"palette selector");
        Click(window,"收起为悬浮栏");
        Check(window.Height<=68,"compact mode");
        Click(window,"展开");
        Check(window.Height>68,"expand mode");
    }

    [STAThread] static int Main(string[] args){
        try {
            var dir=Path.Combine(Path.GetTempPath(),"GPTLinkDesk-test-"+Guid.NewGuid().ToString("N"));
            Directory.CreateDirectory(dir);
            string file=Path.Combine(dir,"test.json");
            var s=Settings.Load(file);
            Check(s.Items.Count==0 && !s.ReadUsage,"empty offline default");
            var p=s.Add("A");s.Add("B");s.Save(file);
            s.Items.Remove(p);var next=s.Add("C");s.Theme=8;s.Save(file);
            var restored=Settings.Load(file);
            Check(next.Id==3 && restored.Items.Count==2 && restored.Theme==8,"persistent settings and non-reused IDs");
            var a=Client.LaunchInfo(@"C:\Example\ChatGPT.exe",1);
            var b=Client.LaunchInfo(@"C:\Example\ChatGPT.exe",2);
            Check(a.EnvironmentVariables["CODEX_HOME"]!=b.EnvironmentVariables["CODEX_HOME"] &&
                a.EnvironmentVariables["CODEX_ELECTRON_USER_DATA_PATH"]!=b.EnvironmentVariables["CODEX_ELECTRON_USER_DATA_PATH"] &&
                a.Arguments!=b.Arguments,"separate launch paths");
            string json=@"{""type"":""event_msg"",""timestamp"":""2026-01-01T00:00:00Z"",""payload"":{""type"":""token_count"",""rate_limits"":{""primary"":{""window_minutes"":300,""used_percent"":73,""resets_at"":2010100000},""secondary"":{""window_minutes"":10080,""used_percent"":100,""resets_at"":2010200000}}}}";
            Check(Usage.Parse("not json")==null && Usage.Parse(json.Replace("event_msg","message"))==null,"ignore invalid and non-event data");
            Directory.CreateDirectory(Path.Combine(dir,"sessions"));
            File.WriteAllText(Path.Combine(dir,"sessions","rollout-synthetic.jsonl"),json);
            var u=Usage.Read(dir);
            Check(u.Short.Left==27 && u.Week.Left==0 && Usage.Lowest(u,2010000000)==0,"both windows and zero remaining");
            Check(Usage.Lowest(u,2010200000)==null && Usage.Lowest(null,0)==null,"expired and missing values");
            var store=Path.Combine(dir,"fresh-public.json");
            Check(Integrated.Prepare(store,i=>i==1,false)==2,"new install skips occupied directory");
            var initial=Settings.Load(store);
            Check(initial.Glass&&!initial.ReadUsage&&initial.Items.Count==1&&initial.Selected==2,"opens integrated with usage off");
            Check(Integrated.Prepare(store,i=>false,false)==2,"reopen selected without creating extra profile");
            Check(Integrated.Prepare(store,i=>false,true)==3,"in-client add");
            initial=Settings.Load(store);initial.Glass=false;initial.Selected=2;initial.Save(store);
            Check(Integrated.Prepare(store,i=>false,false)==2&&Settings.Load(store).Glass&&Settings.Load(store).Items.Count==2,"legacy direct upgrade");
            var tutorial=Path.Combine(dir,"welcome-test.txt");
            Check(Integrated.Pending(tutorial)=="first","fresh install opens tour");
            Integrated.SaveTour(tutorial,false);
            Check(Integrated.Pending(tutorial)=="","tour skipped or finished stays closed");
            Integrated.SaveTour(tutorial,true);
            Check(Integrated.Pending(tutorial).Length==32,"explicit install reopens guide");
            Check(QuitMenu.IsQuit("退出 Codex","Ctrl+Q")&&!QuitMenu.IsQuit("关闭窗口","Ctrl+W"),"app quit differs from close");
            Scenario(dir);GlassChecks.Run(dir);
            var app=new Application();
            Interact(new Desk(true));var desk=new Desk(true);
            var destination=args.Length>0?args[0]:dir;
            desk.Snapshot(Path.Combine(destination,"dashboard.png"),0);
            desk.Snapshot(Path.Combine(destination,"appearance.png"),1);
            desk.Snapshot(Path.Combine(destination,"sync.png"),3);
            if(args.Length>1)Icon(args[1]);
            Check(File.Exists(Path.Combine(destination,"dashboard.png")),"offline WPF render");
            Console.WriteLine("Synthetic fixtures: "+dir);
            return 0;
        }catch(Exception ex){Console.Error.WriteLine(ex);return 1;}
    }
}
