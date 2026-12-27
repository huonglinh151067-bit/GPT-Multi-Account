using System.Diagnostics;
using System;
using System.Collections.Generic;
using System.IO;
using System.Linq;
using System.Threading;
using System.Threading.Tasks;
using System.Windows;
using System.Windows.Controls;
using System.Windows.Controls.Primitives;
using System.Windows.Input;
using System.Windows.Media;
using System.Windows.Media.Animation;
using System.Windows.Media.Imaging;
using System.Windows.Shapes;
using System.Windows.Threading;
using Path=System.IO.Path;
using Shape=System.Windows.Shapes.Path;
using System.Reflection;
[assembly:AssemblyTitle("GPT多账号联动")]
[assembly:AssemblyVersion("6.8.8.0")]

namespace LinkDesk {
    public partial class Desk : Window {
        const string Brand="GPT多账号联动";
        readonly string[][] colors={
            new[]{"冰川","#82EBFA","#7088FF","#BB92FF"},
            new[]{"极光","#91FFF5","#218CCE","#34DEB0"},
            new[]{"幻境","#FFD1BC","#BB66A3","#C697FF"},
            new[]{"黑曜石","#EBF0F8","#76869B","#ABBACF"},
            new[]{"绒夜","#FFDAAF","#B74964","#FA8C73"},
            new[]{"落日","#FFE1A7","#E06A41","#FF9F6C"},
            new[]{"森林","#E3F6B1","#318C78","#6DC8AC"},
            new[]{"深空","#A8CAFF","#4553B9","#906FF4"},
            new[]{"玫瑰","#FFD6E2","#CD5086","#EB98BA"}
        };
        static readonly string file=Path.Combine(Client.Root,"settings.json");
        Settings cfg;
        readonly bool demo;
        bool small, busy, reading;
        int page, editing, palette;
        TextBlock notice;
        readonly Dictionary<int,Usage> usage=new Dictionary<int,Usage>();
        readonly DispatcherTimer refresh=new DispatcherTimer(), cycle=new DispatcherTimer();
        string bg,ink,dim,tile,edge,wash,accent,warn,baseColor,light,mid,end;
        static Color C(string c){return (Color)ColorConverter.ConvertFromString(c);}
        static Brush B(string c){return new SolidColorBrush(C(c));}
        static LinearGradientBrush Blend(string a,string b,double angle=10){return new LinearGradientBrush(C(a),C(b),angle);}
        static Thickness M(double l=0,double t=0,double r=0,double b=0){return new Thickness(l,t,r,b);}
        static StackPanel Stack(bool row=false){return new StackPanel{Orientation=row?Orientation.Horizontal:Orientation.Vertical};}
        static T Put<T>(Panel parent,T node) where T:UIElement {parent.Children.Add(node);return node;}
        static T Right<T>(Panel parent,T node) where T:FrameworkElement {node.HorizontalAlignment=HorizontalAlignment.Right;return Put(parent,node);}
        static TextBlock Text(string v,double sz,string color,bool bold=false) {
            return new TextBlock{Text=v,Foreground=B(color),FontSize=sz,VerticalAlignment=VerticalAlignment.Center,
                FontWeight=bold?FontWeights.SemiBold:FontWeights.Normal,TextTrimming=TextTrimming.CharacterEllipsis};
        }
        static Border Box(UIElement child,Brush fill,double radius,double pad=0,string stroke=null) {
            return new Border{Child=child,Background=fill,CornerRadius=new CornerRadius(radius),Padding=new Thickness(pad),
                BorderBrush=stroke==null?null:B(stroke),BorderThickness=new Thickness(stroke==null?0:1)};
        }
        Button Btn(object content,Action fn,string tip=null,Brush fill=null,double height=32) {
            var border=new FrameworkElementFactory(typeof(Border));
            border.SetValue(Border.CornerRadiusProperty,new CornerRadius(Math.Min(16,height/2)));
            border.SetBinding(Border.BackgroundProperty,new System.Windows.Data.Binding("Background"){RelativeSource=System.Windows.Data.RelativeSource.TemplatedParent});
            var cp=new FrameworkElementFactory(typeof(ContentPresenter));
            cp.SetValue(HorizontalAlignmentProperty,HorizontalAlignment.Center);cp.SetValue(VerticalAlignmentProperty,VerticalAlignment.Center);
            border.AppendChild(cp);
            var b=new Button{Content=content,Height=height,MinWidth=height,Background=fill??B(wash),Foreground=B(ink),ToolTip=tip,
                Cursor=Cursors.Hand,Template=new ControlTemplate(typeof(Button)){VisualTree=border},VerticalAlignment=VerticalAlignment.Center};
            b.Click+=(s,e)=>{try{fn();}catch(Exception){Tell("操作失败，请检查本机目录权限和客户端安装。");}};
            b.MouseEnter+=(s,e)=>{b.Opacity=.78;};b.MouseLeave+=(s,e)=>{b.Opacity=1;};
            return b;
        }
        Button Pill(string label,Action click,bool key=false,double width=95) {
            var b=Btn(Text(label,13,key?"#101A34":ink,true),click,label,key?Blend(light,end):B(wash),34);
            b.Width=width;return b;
        }
        void Paint() {
            var c=colors[palette];light=c[1];mid=c[2];end=c[3];
            bg=cfg.Dark?"#0D1322":"#F3F6FC";ink=cfg.Dark?"#EFF5FF":"#18253D";
            dim=cfg.Dark?"#A5B6D2":"#536583";tile=cfg.Dark?"#171F33":"#FFFFFF";
            edge=cfg.Dark?"#2A3650":"#DCE4F2";wash=cfg.Dark?"#27334E":"#E7EEFB";
            accent=cfg.Dark?light:"#304E9C";warn=cfg.Dark?"#FFC48E":"#A34A16";
            baseColor=cfg.Dark?"#111A2C":"#EAF0FB";
        }
        FrameworkElement Wave(double width,double height,bool moving) {
            var lines=new Canvas{Width=240,Height=72,ClipToBounds=true};
            for(int i=0;i<19;i++){
                double y=i*2.6;
                var f=new PathFigure{StartPoint=new Point(0,37+y*.12)};
                f.Segments.Add(new BezierSegment(new Point(56,95-y*2),new Point(77,-40+y*3),new Point(125,38),true));
                f.Segments.Add(new BezierSegment(new Point(166,106-y*3),new Point(190,-10+y*2),new Point(240,36-y*.09),true));
                var stroke=Blend(light,end);
                stroke.GradientStops.Add(new GradientStop(C(mid),.54));
                Put(lines,new Shape{Data=new PathGeometry(new[]{f}),Stroke=stroke,StrokeThickness=i%6==0?2:1.1,Opacity=.34+i*.025});
            }
            var v=new Viewbox{Child=lines,Width=width,Height=height,Stretch=Stretch.Fill,Opacity=cfg.Soft?.58:1};
            if(moving && !cfg.Pause && SystemParameters.ClientAreaAnimation) {
                var scale=new ScaleTransform(1,1);v.RenderTransform=scale;v.RenderTransformOrigin=new Point(.5,.5);
                scale.BeginAnimation(ScaleTransform.ScaleYProperty,new DoubleAnimation(.65,1,new Duration(TimeSpan.FromSeconds(2.4))){
                    AutoReverse=true,RepeatBehavior=RepeatBehavior.Forever});
            }
            return v;
        }
        void Save(){if(!demo)cfg.Save(file);}
        void Tell(string msg){if(notice!=null){notice.Text=msg;notice.ToolTip=msg;}}
        void SetPage(int n){if(n!=3){custom=null;project=null;}page=n;small=false;Draw();}
        void Drag(object sender,MouseButtonEventArgs e){
            if(e.LeftButton==MouseButtonState.Pressed && !e.Handled) DragMove();
        }
        void SizeDesk(){
            var work=SystemParameters.WorkArea;
            Width=Math.Min(812,work.Width);Height=small?68:Math.Min(610,work.Height);
            if(!double.IsNaN(Left)) Left=Math.Max(work.Left,Math.Min(work.Right-Width,Left));
            if(!double.IsNaN(Top)) Top=Math.Max(work.Top,Math.Min(work.Bottom-Height,Top));
        }
        void Draw(){
            Paint();SizeDesk();Topmost=cfg.Pin;
            var frame=new Grid();
            Content=Box(frame,B(bg),small?28:22,0,edge);
            frame.MouseLeftButtonDown+=Drag;
            var body=Put(frame,new DockPanel{Margin=small?M(12,8,12,8):M(26,18,26,16)});
            if(small){body.Children.Add(Rail());return;}
            var header=new Grid{Height=66,Margin=M(0,0,0,14)};
            DockPanel.SetDock(header,Dock.Top);body.Children.Add(header);
            var brand=Put(header,Stack());brand.HorizontalAlignment=HorizontalAlignment.Left;brand.VerticalAlignment=VerticalAlignment.Center;
            Put(brand,Text(Brand,23,ink,true));
            Put(brand,Text(demo?"预览模式   /   全部为模拟数据":"CODEX    /    流光    6.8.8",12,dim)).Margin=M(1,5);
            var wave=Put(header,Wave(258,64,true));wave.Margin=M(0,0,36);
            var actions=Right(header,Stack(true));
            Put(actions,Btn(cfg.Pin?"已置顶":"置顶",()=>{cfg.Pin=!cfg.Pin;Save();Draw();},"保持窗口在前",B(cfg.Pin?wash:baseColor))).Width=60;
            Put(actions,Btn("—",()=>{WindowState=WindowState.Minimized;},"最小化",B(bg))).Margin=M(8);
            Put(actions,Btn("×",Close,"关闭工作台，保留客户端",B(bg))).FontSize=21;
            var rail=Rail();DockPanel.SetDock(rail,Dock.Top);body.Children.Add(rail);
            var foot=new Grid{Height=36,Margin=M(0,12)};
            DockPanel.SetDock(foot,Dock.Bottom);body.Children.Add(foot);
            notice=Put(foot,Text(demo?"演示数据仅供预览，不会启动客户端。":cfg.ReadUsage?"本机用量快照 · 每 5 分钟刷新，实际额度以客户端为准。":"本地额度读取已关闭，可在「外观与设置」开启。",12,dim));
            notice.Margin=M(0,0,135);
            Right(foot,Pill(page==0?"＋ 添加账号":"返回账号",()=>{if(page==0)Edit(0);else SetPage(0);},true,124));
            var scroll=new ScrollViewer{VerticalScrollBarVisibility=ScrollBarVisibility.Auto,HorizontalScrollBarVisibility=ScrollBarVisibility.Disabled};
            body.Children.Add(scroll);
            var panel=Stack();scroll.Content=panel;
            if(page==0) Board(panel);else if(page==1) Appearance(panel);else if(page==3)Hub(panel);else Form(panel);
        }
        Border Rail(){
            var dock=new DockPanel();
            var box=Box(dock,B(baseColor),24,5,edge);box.Height=48;
            var ctl=Stack(true);DockPanel.SetDock(ctl,Dock.Right);dock.Children.Add(ctl);
            if(!small)Put(ctl,Pill("资料同步",()=>SetPage(3),page==3,88));
            Put(ctl,Pill(small?"展开":"额度",()=>SetPage(0),false,62)).Margin=M(4,0,5);
            var visual=Stack(true);
            Put(visual,Wave(42,23,true));Put(visual,Text("外观",12,"#EBF2FF",true)).Margin=M(6);
            Put(ctl,Btn(visual,()=>SetPage(1),"外观与设置",B("#233050"),34)).Width=102;
            Put(ctl,Btn(small?"×":"▴",()=>{if(small)Close();else{small=true;Draw();}},small?"关闭":"收起为悬浮栏",B(baseColor))).FontSize=17;
            var sc=new ScrollViewer{VerticalScrollBarVisibility=ScrollBarVisibility.Disabled,HorizontalScrollBarVisibility=ScrollBarVisibility.Hidden};
            sc.PreviewMouseWheel+=(s,e)=>{sc.ScrollToHorizontalOffset(sc.HorizontalOffset-e.Delta);e.Handled=true;};
            dock.Children.Add(sc);var tabs=Stack(true);sc.Content=tabs;
            if(cfg.Items.Count==0)Put(tabs,Text("   暂无账号",13,dim));
            foreach(var item in cfg.Items){
                bool sel=cfg.Selected==item.Id;
                int? left=Usage.Lowest(Get(item.Id),Usage.Now);
                var t=Stack(true);
                Put(t,Text(item.Id+" 号",13,sel?"#101A34":ink,true));
                Put(t,Text(left.HasValue?left+"%":"—",12,sel?"#213356":left<=20?warn:dim)).Margin=M(9);
                var tab=Put(tabs,Btn(t,()=>Open(item),item.Label,sel?Blend(light,end):B(baseColor),34));tab.Width=89;
                if(sel)tab.Loaded+=(s,e)=>tab.BringIntoView();
            }
            return box;
        }
        Usage Get(int id){Usage u;return usage.TryGetValue(id,out u)?u:null;}
        Grid Heading(StackPanel panel,string label){
            var h=Put(panel,new Grid{Margin=M(0,16,0,12),Height=34});
            Put(h,Text(label,17,ink,true));return h;
        }
        void Board(StackPanel panel){
            var h=Heading(panel,"账号与额度  ·  "+cfg.Items.Count);
            var tools=Right(h,Stack(true));
            Put(tools,Pill("刷新额度",()=>RefreshData(true),false,90));
            if(cfg.Items.Count==0){
                var empty=Put(panel,Stack());empty.HorizontalAlignment=HorizontalAlignment.Center;empty.Margin=M(0,30);
                Put(empty,Wave(244,82,true));
                Put(empty,Text("建立第一个独立档案",21,ink,true)).HorizontalAlignment=HorizontalAlignment.Center;
                var desc=Put(empty,Text("只需一个本地别名。请在 Codex 客户端内完成登录。",13,dim));
                desc.Margin=M(0,12,0,24);
                Put(empty,Pill("＋ 添加账号",()=>Edit(0),true,154));
                return;
            }
            var grid=Put(panel,new UniformGrid{Columns=2,Margin=M(-5,0,-5,0)});
            foreach(var item in cfg.Items){
                bool chosen=cfg.Selected==item.Id;
                var stack=Stack();var card=Put(grid,Box(stack,B(tile),17,15,chosen?mid:edge));card.Margin=new Thickness(5);
                var row=Put(stack,new Grid{Height=31});
                var title=Put(row,Stack(true));title.HorizontalAlignment=HorizontalAlignment.Left;
                var badge=Put(title,Box(Text(item.Id.ToString("00"),12,accent,true),B(wash),10));
                badge.Padding=M(8,4,8,4);
                var label=Put(title,Text(item.Label,15,ink,true));label.MaxWidth=134;label.Margin=M(9);label.ToolTip=item.Label;
                var a=Right(row,Stack(true));
                Put(a,Btn("•••",()=>Edit(item.Id),"编辑档案",B(tile),28)).Foreground=B(dim);
                var op=Put(a,Pill(chosen?"已选中":demo||Client.Existing(item.Id)!=null?"切换":"打开",()=>Open(item),chosen,72));
                op.Margin=M(4);op.Height=30;
                var u=Get(item.Id);
                var metrics=Put(stack,new UniformGrid{Columns=2,Margin=M(0,16,0,13)});
                Metric(metrics,"5 小时",u==null?null:u.Short,light);
                Metric(metrics,"7 天",u==null?null:u.Week,end);
                var status=Put(stack,new Grid());
                string stamp=u==null?(cfg.ReadUsage?"暂无本机快照":"额度未开启"):"快照  "+u.Time.LocalDateTime.ToString("MM/dd  HH:mm");
                Put(status,Text(stamp,11,dim));
                string workspace=demo?null:Stored(item.Id);
                if(workspace!=null){
                    var shortcut=Put(status,Btn(Text("复制路径",11,accent),()=>{Clipboard.SetText(workspace);Tell("已复制工作区路径，可在客户端打开同一目录。");},workspace,B(tile),16));
                    shortcut.Width=62;shortcut.Margin=M(52);
                }
                bool active=demo?chosen:Client.Existing(item.Id)!=null;
                Right(status,Text(active?"●  运行中":"○  未跟踪",11,active?(cfg.Dark?"#77EDCF":"#167562"):dim));
            }
        }
        void Metric(UniformGrid parent,string name,Meter m,string tone){
            var row=Put(parent,Stack(true));
            bool ok=m!=null && m.Valid(Usage.Now);
            var ring=Put(row,new Grid{Width=44,Height=44});
            Put(ring,new Ellipse{Stroke=B(wash),StrokeThickness=4});
            if(ok && m.Left>0){
                double theta=2*Math.PI*Math.Min(.99999,m.Left/100.0);
                var f=new PathFigure{StartPoint=new Point(22,2)};
                f.Segments.Add(new ArcSegment(new Point(22+20*Math.Sin(theta),22-20*Math.Cos(theta)),new Size(20,20),0,theta>Math.PI,SweepDirection.Clockwise,true));
                Put(ring,new Shape{Data=new PathGeometry(new[]{f}),Stroke=B(m.Left<=20?warn:cfg.Dark?tone:mid),StrokeThickness=4,StrokeStartLineCap=PenLineCap.Round,StrokeEndLineCap=PenLineCap.Round});
            }
            var txt=Put(row,Stack());txt.Margin=M(9);
            var line=Put(txt,Stack(true));Put(line,Text(name,12,dim));Put(line,Text(ok?m.Left+"%":"—",16,ok&&m.Left<=20?warn:ink,true)).Margin=M(7);
            Put(txt,Text(m==null?"暂无数据":m.When(Usage.Now),10.5,dim)).Margin=M(0,3);
        }
        void Appearance(StackPanel panel){
            var h=Heading(panel,"外观与设置");
            Right(h,Text("主题   /   "+colors[palette][0],13,accent,true));
            var grid=Put(panel,new UniformGrid{Columns=3,Margin=M(-4)});
            for(int i=0;i<colors.Length;i++){
                int ix=i;var p=colors[ix];
                var r=Stack(true);
                Put(r,Box(null,Blend(p[1],p[3]),9)).Width=36;
                ((Border)r.Children[0]).Height=18;
                Put(r,Text(p[0]+(ix==palette?"   ✓":""),13,ink,true)).Margin=M(10);
                var b=Put(grid,Btn(r,()=>{cfg.Cycle=false;cfg.Theme=palette=ix;Save();Draw();},p[0],B(ix==palette?wash:tile),42));
                b.Margin=new Thickness(4);
            }
            var options=Put(panel,new UniformGrid{Columns=3,Margin=M(-4,8,-4,8)});
            Option(options,"深色外观",cfg.Dark,()=>cfg.Dark=!cfg.Dark);
            Option(options,"暂停动效",cfg.Pause,()=>cfg.Pause=!cfg.Pause);
            Option(options,"窗口置顶",cfg.Pin,()=>cfg.Pin=!cfg.Pin);
            Option(options,"本地额度",cfg.ReadUsage,()=>{cfg.ReadUsage=!cfg.ReadUsage;if(!cfg.ReadUsage)usage.Clear();});
            Option(options,"内置流光",cfg.Glass,()=>cfg.Glass=!cfg.Glass);
            Put(options,Pill("打开壁纸文件夹",()=>{
                if(demo){Tell("演示模式不会打开本机文件夹。");return;}
                try{Directory.CreateDirectory(Wall.Folder);if(!Wall.Safe(Wall.Folder))throw new IOException();
                 Process.Start(new ProcessStartInfo(Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.Windows),"explorer.exe"),"\""+Wall.Folder+"\""){UseShellExecute=false});
                }catch{Tell("请手动打开 %LOCALAPPDATA%\\GPTLinkDesk\\Wallpapers");}
            },false,155));
            var files=Put(panel,Stack(true));
            Put(files,Pill("导入本地壁纸",ImportWallpaper,true,145));
            Put(files,Pill("壁纸来源",ShowSources,false,120)).Margin=new Thickness(10,0,0,0);
            var note=Put(panel,Text("从主入口启动时会自动启用内置星流。壁纸可用本地图片、视频或 Wallpaper Engine。开启本地额度会读取档案内的近期会话日志。",12,dim));
            note.TextWrapping=TextWrapping.Wrap;note.Margin=M(2,5);
        }
        void ShowSources(){
            if(demo){Tell("演示模式不会打开外部文件。");return;}
            string doc=Path.Combine(AppDomain.CurrentDomain.BaseDirectory,"docs","wallpapers.html");
            if(!File.Exists(doc)||!Wall.Safe(doc)){Tell("请查看发布包内的 docs/wallpapers.html。");return;}
            Process.Start(new ProcessStartInfo(doc){UseShellExecute=true});
        }
        bool importing=false;
        async void ImportWallpaper(){
            if(demo){Tell("演示模式不会导入壁纸。");return;}
            if(importing){Tell("正在复制上一批壁纸。");return;}
            var select=new Microsoft.Win32.OpenFileDialog{Title="选择你有权使用的壁纸",Multiselect=true,CheckFileExists=true,
                Filter="本地壁纸|*.png;*.jpg;*.jpeg;*.gif;*.mp4;*.webm"};
            if(select.ShowDialog(this)!=true)return;
            var batch=select.FileNames;
            importing=true;Tell("正在导入壁纸…");
            try{
                int count=await Task.Run(()=>Wall.Import(batch,Wall.Folder));
                Tell("已导入 "+count+" 项，跳过 "+(batch.Length-count)+" 项。最多 16 项，约 12 秒后查看壁纸库。");
            }catch{Tell("导入失败，请检查文件和磁盘空间。");}
            finally{importing=false;}
        }
        void Option(UniformGrid g,string label,bool on,Action toggle){
            var row=Stack(true);
            Put(row,Text(label,13,ink));
            var dot=new Ellipse{Fill=B(on?"#162038":"#8998B1"),Width=12,Height=12,HorizontalAlignment=on?HorizontalAlignment.Right:HorizontalAlignment.Left};
            var track=Put(row,Box(dot,B(on?light:edge),12,3));track.Width=32;track.Margin=M(18);
            var b=Put(g,Btn(row,()=>{toggle();Save();Draw();if(cfg.ReadUsage && label=="本地额度")RefreshData(false);},label,B(tile),42));
            b.Margin=new Thickness(4);
        }
        void Edit(int id){editing=id;SetPage(2);}
        void Form(StackPanel panel){
            var item=cfg.Items.FirstOrDefault(x=>x.Id==editing);
            Heading(panel,item==null?"添加账号":"编辑档案  /  "+editing+" 号");
            var form=Stack();Put(panel,Box(form,B(tile),18,22,edge));
            Put(form,Text("本地别名",14,ink,true));
            var input=Put(form,new TextBox{MaxLength=18,Text=item==null?"":item.Label,Height=42,FontSize=15,Foreground=B(ink),Background=B(bg),
                CaretBrush=B(ink),BorderBrush=B(edge),Padding=new Thickness(10,7,10,4),Margin=M(0,10,0,12)});
            input.Loaded+=(s,e)=>{input.Focus();input.SelectAll();};
            Put(form,Text("请勿填写邮箱、密码或密钥。新档案需要在官方客户端单独登录。",12,dim));
            var row=Put(form,new Grid{Margin=M(0,22)});
            Action commit=()=>{
                string label=input.Text.Trim();
                if(label.Length==0 || label.Contains("@") || label.Any(char.IsControl)){Tell("请使用不含邮箱的简短别名。");return;}
                if(cfg.Items.Any(x=>x!=item && string.Equals(x.Label,label,StringComparison.OrdinalIgnoreCase))){Tell("别名已存在，请换一个。");return;}
                if(item==null){
                    if(cfg.Items.Count>=24){Tell("最多同时显示 24 个档案。");return;}
                    if(!demo) while(cfg.Next<=999999 && Directory.Exists(Path.GetDirectoryName(Client.Home(cfg.Next)))) cfg.Next++;
                    cfg.Add(label);
                } else item.Label=label;
                Save();SetPage(0);Tell("已保存。点击账号打开独立客户端。");
            };
            var save=Right(row,Pill(item==null?"创建档案":"保存别名",commit,true,120));save.IsDefault=true;
            if(item!=null){
                var remove=Put(row,Pill("从列表移除",()=>{
                    if(MessageBox.Show(this,"仅移除本地入口，原档案目录和登录资料将保留。重新添加会创建新目录。","移除入口",MessageBoxButton.OKCancel,MessageBoxImage.Question)!=MessageBoxResult.OK)return;
                    cfg.Items.Remove(item);if(cfg.Selected==item.Id)cfg.Selected=0;
                    usage.Remove(item.Id);Save();SetPage(0);
                },false,118));remove.HorizontalAlignment=HorizontalAlignment.Left;
            }
        }
        async void Open(Profile item){
            if(demo){cfg.Selected=item.Id;Draw();Tell("预览切换完成，不会启动真实客户端。");return;}
            if(busy||syncing){Tell("请等待当前操作完成。");return;}
            busy=true;Tell("正在查找 Codex 桌面版…");
            try{
                string exe=Client.Existing(item.Id)==null?await Task.Run<string>(()=>Client.Find()):null;
                if(!cfg.Items.Contains(item))return;
                if(cfg.Glass){
                    if(syncing){Tell("同步完成后再启动。");return;}
                    if(exe==null&&Client.Existing(item.Id)==null){Tell("未找到桌面客户端。");return;}
                    Save();
                    using(var helper=Process.Start(new ProcessStartInfo(SilkData.Location,"--board "+item.Id){UseShellExecute=false,WorkingDirectory=Path.GetDirectoryName(SilkData.Location)})){}
                    cfg.Selected=item.Id;Save();Draw();Tell("已请求流光启动。已打开的原版窗口需要正常退出后重开。");
                    return;
                }
                string msg=Client.Open(exe,item.Id);
                if(Client.Existing(item.Id)!=null){cfg.Selected=item.Id;Save();}
                Draw();Tell(msg);
            }catch(Exception){Tell("未能启动客户端，请检查安装和本机权限。");}
            finally{busy=false;}
        }
        async void RefreshData(bool manual){
            if(demo){Tell("模拟快照已刷新。");return;}
            if(!cfg.ReadUsage){if(manual){SetPage(1);Tell("请先开启「本地额度」。");}return;}
            if(reading)return;
            reading=true;
            try{
                var ids=cfg.Items.Select(x=>x.Id).ToList();
                if(manual)Tell("正在读取本机快照…");
                var data=await Task.Run(()=>ids.ToDictionary(x=>x,x=>Usage.Read(Client.Home(x))));
                if(cfg.ReadUsage){
                    foreach(var pair in data)usage[pair.Key]=pair.Value;
                    if(page==0 || small)Draw();
                    if(manual)Tell("已刷新本机快照 · "+DateTime.Now.ToString("HH:mm"));
                }
            }catch(Exception){Tell("无法读取本机用量。");}
            finally{reading=false;}
        }
        void Mock(){
            cfg=new Settings{ReadUsage=true,Selected=1};
            var labels=new[]{"主工作区","设计协作","代码审阅","文档整理"};
            int[] values={82,64,38,91,14,56,96,73};
            for(int i=0;i<4;i++){
                var item=cfg.Add(labels[i]);
                usage[item.Id]=new Usage{Time=new DateTimeOffset(new DateTime(2026,1,1,10,30,0,DateTimeKind.Local)).AddMinutes(-i),
                    Short=new Meter(values[i*2],Usage.Now+4800+i*1800),Week=new Meter(values[i*2+1],Usage.Now+214200+i*86400)};
            }
        }
        public Desk(bool preview){
            demo=preview;if(demo){Mock();chosen=Materials.Memory|Materials.Preferences;}else cfg=Settings.Load(file);
            palette=cfg.Theme;
            WindowStyle=WindowStyle.None;ResizeMode=ResizeMode.NoResize;AllowsTransparency=true;
            Background=Brushes.Transparent;WindowStartupLocation=WindowStartupLocation.CenterScreen;
            Title=Brand;FontFamily=new FontFamily("Microsoft YaHei UI");FontSize=13;UseLayoutRounding=true;
            TextOptions.SetTextFormattingMode(this,TextFormattingMode.Display);
            Closing+=(s,e)=>{if(syncing){e.Cancel=true;Tell("请等待同步完成。");}};
            KeyDown+=(s,e)=>{if(e.Key==Key.Escape)SetPage(0);};
            Loaded+=(s,e)=>{if(!demo)RefreshData(false);};
            refresh.Interval=TimeSpan.FromMinutes(5);refresh.Tick+=(s,e)=>RefreshData(false);refresh.Start();
            cycle.Interval=TimeSpan.FromSeconds(12);cycle.Tick+=(s,e)=>{
                if(cfg.Cycle && !cfg.Pause && page!=2 && page!=3 && WindowState!=WindowState.Minimized){palette=(palette+1)%colors.Length;Draw();}
            };cycle.Start();
            var clock=new DispatcherTimer{Interval=TimeSpan.FromMinutes(1)};
            clock.Tick+=(s,e)=>{if(page==0 && !demo && !busy && WindowState!=WindowState.Minimized)Draw();};clock.Start();
            Draw();
        }
        internal void Snapshot(string path,int view){
            if(!demo)throw new InvalidOperationException();
            page=view;cfg.Pause=true;
            cfg.Dark=view!=1;
            if(view==3){chosen=Materials.Memory|Materials.Preferences;route=Direction.Manual;fromId=1;toId=2;}
            Draw();
            var ui=(FrameworkElement)Content;
            ui.Measure(new Size(Width,Height));ui.Arrange(new Rect(0,0,Width,Height));ui.UpdateLayout();
            var image=new RenderTargetBitmap((int)Width*2,(int)Height*2,192,192,PixelFormats.Pbgra32);
            image.Render(ui);
            var png=new PngBitmapEncoder();png.Frames.Add(BitmapFrame.Create(image));
            using(var f=new FileStream(path,FileMode.CreateNew))png.Save(f);
        }
        [STAThread] public static void Main(string[] args){
            if(args.Length>0&&args[0]=="--worker"){Environment.ExitCode=Launcher.Worker(args);return;}
            if(args.Length==2&&args[0]=="--board"){
                int id;if(Int32.TryParse(args[1],out id))Environment.ExitCode=global::Board.StartBoard(id);return;
            }
            if(args.Length==0||(args.Length==1&&args[0]=="--install")){
                Environment.ExitCode=global::Integrated.Start(args.Length!=0);return;
            }
            if(args.Length==1&&args[0]=="--guide"){Environment.ExitCode=global::Integrated.Help()?0:1;return;}
            bool preview=args.Length==1 && args[0]=="--demo";
            if(!preview && (args.Length!=1||args[0]!="--manage")){Environment.ExitCode=2;return;}
            bool first;
            using(var mutex=new Mutex(true,preview?@"Local\GPTLinkDesk1Demo":global::Integrated.ManagerKey,out first)){
                if(!first){MessageBox.Show("工作台已运行，请在任务栏打开。",Brand);return;}
                try{
                    var app=new Application();app.Run(new Desk(preview));
                }catch(Exception){MessageBox.Show("启动失败，请检查本机设置文件及 .NET Framework。原文件已保留。",Brand);}
            }
        }
    }
}
