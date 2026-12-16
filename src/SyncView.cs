using System;
using System.Collections.Generic;
using System.IO;
using System.Linq;
using System.Windows;
using System.Windows.Controls;
using System.Windows.Controls.Primitives;
using System.Threading.Tasks;
using System.Windows.Media;
using Forms=System.Windows.Forms;

namespace LinkDesk {
    public partial class Desk {
        private Direction route;
        private Materials chosen;
        private int fromId,toId;
        private string project,custom;
        private Batch previous;
        private bool syncing;
        private readonly string history=Path.Combine(Client.Root,"sync-history");

        void Hub(StackPanel panel){
            var h=Heading(panel,"资料同步中心");
            var tools=Right(h,Stack(true));
            if((chosen&Materials.Memory)!=0 && route!=Direction.Merge)
                Put(tools,Pill(custom==null?"自选摘要":"已选自定义",CustomNote,custom!=null,102)).Margin=M(0,0,10);
            if(previous!=null && previous.Done)Put(tools,Pill("撤销上次",Revert,false,86)).Margin=M(0,0,8);
            Put(tools,Text("仅本机  /  按需同步",12,accent));
            if(cfg.Items.Count<2){
                Put(panel,Text("至少创建两个档案，才能在它们之间同步资料。",14,dim)).Margin=M(0,28);
                Put(panel,Pill("＋ 添加账号",()=>Edit(0),true,130)).Margin=M(0,24);return;
            }
            if(!cfg.Items.Any(p=>p.Id==fromId)){fromId=cfg.Items[0].Id;custom=null;project=null;}
            if(!cfg.Items.Any(p=>p.Id==toId)||fromId==toId)toId=cfg.Items.First(p=>p.Id!=fromId).Id;
            var modes=Put(panel,new UniformGrid{Columns=3,Margin=M(-4,0,-4,11)});
            var labels=new[]{"手动同步","主账号分发","双向合并"};
            for(int i=0;i<3;i++){
                Direction option=(Direction)i;
                bool selected=option==route;
                var b=Put(modes,Btn(Text(labels[i],13,selected?"#101A34":ink,true),()=>{route=option;custom=null;Draw();},
                    labels[i],selected?Blend(light,end):B(tile),37));b.Margin=M(4,0,4);
            }
            var row=Put(panel,new Grid{Height=36});
            var src=Put(row,Stack(true));src.HorizontalAlignment=HorizontalAlignment.Left;
            Put(src,Text(route==Direction.Primary?"主账号":"来源",13,dim,true)).Width=59;
            Put(src,Picker(fromId,true));
            var tip=Put(row,Text(route==Direction.Merge?"⇄":"→",22,accent,true));tip.HorizontalAlignment=HorizontalAlignment.Center;
            var dest=Right(row,Stack(true));
            Put(dest,Text("目标",13,dim,true)).Width=54;
            if(route==Direction.Primary)Put(dest,Text("其余全部  ·  "+(cfg.Items.Count-1)+" 个档案",14,ink,true)).Width=250;
            else Put(dest,Picker(toId,false));
            var grid=Put(panel,new UniformGrid{Columns=2,Margin=M(-4,11,-4,6)});
            Category(grid,Materials.Memory,"记忆摘要","仅摘要副本 · 保留原生记忆库");
            Category(grid,Materials.Skills,"技能","纯文档 · 人工复核与 Defender 扫描");
            Category(grid,Materials.Workspace,"工作区","共用目录路径 · 不复制项目文件");
            Category(grid,Materials.Preferences,"Codex 设置","模型、推理、摘要、详略与交互风格");
            var selection=Put(panel,new Grid{Height=36});
            if((chosen&Materials.Workspace)!=0){
                var chooser=Put(selection,Pill("选择目录",ChooseFolder,false,95));chooser.HorizontalAlignment=HorizontalAlignment.Left;
                string path=project??(demo?"演示项目":Stored(fromId));
                var txt=Put(selection,Text(path??"未绑定，请选择本机项目文件夹",12,dim));
                txt.Margin=M(109,0,123);txt.ToolTip=path;
            }else{
                var label=Put(selection,Text(route==Direction.Merge?"补齐缺项，冲突保留双方；记忆按来源更新。":"单向更新前先预览，已有偏好会显示新旧值。",12,dim));
                label.Margin=M(0,0,126);
            }
            Right(selection,Pill("预览同步",PreviewSync,true,113));
            Tell(demo?"预览模式 · 仅展示模拟操作，不写入文件。":"已排除登录信息、密钥、聊天记录与数据库。同步前请关闭相关客户端。");
        }
        Button Picker(int id,bool source){
            var selected=cfg.Items.First(p=>p.Id==id);
            var face=new Grid{Width=216};
            var label=Put(face,Text(id+" 号     "+selected.Label,13,ink,true));label.Margin=M(0,0,20);
            Right(face,Text("⌄",16,accent,true));
            Button b=null;
            b=Btn(face,()=>{
                var menu=new ContextMenu{MinWidth=240};
                foreach(var p in cfg.Items.Where(x=>source||x.Id!=fromId)){
                    var item=new MenuItem{Header=p.Id+" 号     "+p.Label,IsChecked=p.Id==id};
                    item.Click+=(s,e)=>{
                        if(source && fromId!=p.Id){fromId=p.Id;project=null;custom=null;}
                        if(!source)toId=p.Id;
                        Draw();
                    };
                    menu.Items.Add(item);
                }
                menu.PlacementTarget=b;menu.Placement=PlacementMode.Bottom;menu.IsOpen=true;
            },source?"来源账号":"目标账号",B(wash),34);
            b.Width=250;return b;
        }
        void CustomNote(){
            var win=new Window{Title="本次分享的记忆",Owner=this,Background=B(bg),Width=560,Height=320,
                WindowStartupLocation=WindowStartupLocation.CenterOwner,FontFamily=FontFamily};
            var dock=new DockPanel{Margin=new Thickness(16)};win.Content=dock;
            var hint=Text("只填可分享的偏好，勿粘贴聊天、隐私或密钥。留空恢复默认摘要。",12,dim);
            hint.Margin=M(0,0,0,12);DockPanel.SetDock(hint,Dock.Top);dock.Children.Add(hint);
            var input=new TextBox{Text=custom??"",AcceptsReturn=true,MaxLength=6000,TextWrapping=TextWrapping.Wrap,
                VerticalScrollBarVisibility=ScrollBarVisibility.Auto,FontSize=14,Foreground=B(ink),Background=B(tile),CaretBrush=B(ink),Padding=new Thickness(10)};
            var apply=Pill("用于预览",()=>{
                if(SafeFile.Suspicious(input.Text)){hint.Text="含敏感标记，请删去私密信息。";return;}
                custom=String.IsNullOrWhiteSpace(input.Text)?null:input.Text.Trim();win.DialogResult=true;
            },true,126);
            apply.HorizontalAlignment=HorizontalAlignment.Right;
            apply.Margin=M(0,12);DockPanel.SetDock(apply,Dock.Bottom);dock.Children.Add(apply);dock.Children.Add(input);
            win.Loaded+=(s,e)=>input.Focus();if(win.ShowDialog()==true)Draw();
        }
        void Category(UniformGrid panel,Materials flag,string label,string description){
            bool on=(chosen&flag)!=0;
            var line=Stack(true);
            var check=Put(line,Box(Text(on?"✓":"",13,"#101A34",true),B(on?light:wash),7));
            check.Width=23;check.Height=23;check.Padding=M(5,1,0,0);
            var text=Put(line,Stack());text.Width=260;text.Margin=M(13);
            Put(text,Text(label,14,on?accent:ink,true));
            Put(text,Text(description,11.5,dim)).Margin=M(0,3);
            var b=Put(panel,Btn(line,()=>{chosen^=flag;if(flag==Materials.Memory)custom=null;Draw();},label,B(on?wash:tile),64));
            b.Margin=new Thickness(4);
        }
        string Stored(int id){
            try{return SafeFile.Workspace(SafeFile.Read(Path.Combine(Client.Home(id),"linkdesk","workspace.txt")));}
            catch{return null;}
        }
        void ChooseFolder(){
            if(demo){Tell("演示不会读取本机路径。");return;}
            using(var dialog=new Forms.FolderBrowserDialog{Description="选择共享的本机项目目录。只共享路径，不复制内容。",ShowNewFolderButton=false}){
                if(dialog.ShowDialog()==Forms.DialogResult.OK){
                    try{project=SafeFile.Workspace(dialog.SelectedPath);Draw();}
                    catch{Tell("请选择普通本机项目目录，不能使用配置目录或链接。");}
                }
            }
        }
        bool Review(Batch batch){
            var win=new Window{Title="复核本次同步",Owner=this,Background=B(bg),Width=Math.Min(740,Width),Height=Math.Min(570,Height),
                WindowStartupLocation=WindowStartupLocation.CenterOwner,FontFamily=FontFamily};
            var panel=new DockPanel{Margin=new Thickness(20)};win.Content=panel;
            var bottom=Stack();DockPanel.SetDock(bottom,Dock.Bottom);panel.Children.Add(bottom);
            var controls=Stack(true);controls.HorizontalAlignment=HorizontalAlignment.Right;
            var accept=Pill("确认同步",()=>{win.DialogResult=true;},true,117);
            var ok=Put(bottom,new CheckBox{Content="已关闭相关客户端，核对来源与所有内容，确认无隐私、密钥或危险指令。",Foreground=B(ink),Margin=M(0,12,0,12)});
            ok.Click+=(s,e)=>{accept.IsEnabled=ok.IsChecked==true && batch.Changes.Count>0;accept.Opacity=accept.IsEnabled?1:.45;};
            accept.IsEnabled=false;accept.Opacity=.45;
            Put(controls,Pill("返回",()=>win.DialogResult=false,false,90)).Margin=M(0,0,10);
            Put(controls,accept);Put(bottom,controls);
            panel.Children.Add(new TextBox{Text=batch.Describe(),IsReadOnly=true,Background=B(tile),Foreground=B(ink),BorderBrush=B(edge),
                FontSize=13,Padding=new Thickness(12),VerticalScrollBarVisibility=ScrollBarVisibility.Auto,TextWrapping=TextWrapping.Wrap});
            return win.ShowDialog()==true;
        }
        async void PreviewSync(){
            if(demo){Tell("演示模式 · 不访问任何本机档案。");return;}
            if(syncing||busy||chosen==0){Tell("请先选择同步项目，并等待当前操作完成。");return;}
            int[] ids=route==Direction.Primary?cfg.Items.Where(x=>x.Id!=fromId).Select(x=>x.Id).ToArray():new[]{toId};
            if(ids.Concat(new[]{fromId}).Any(x=>Client.Existing(x)!=null)){Tell("请先退出涉及的客户端，然后重新预览。");return;}
            int origin=fromId;var mode=route;var flags=chosen;var path=project;
            syncing=true;IsEnabled=false;Tell("正在检查本机资料…");
            try{
                var plan=await Task.Run(()=>new SyncPlan(Client.Home).Build(origin,ids,mode,flags,path,custom));
                IsEnabled=true;
                if(!Review(plan)){Tell("已返回，没有写入。");return;}
                IsEnabled=false;Tell("正在验证并同步，请勿关闭工作台…");
                await Task.Run(()=>plan.Apply(history));
                previous=plan;custom=null;
                project=null;Draw();Tell("同步完成 · "+plan.Changes.Count+" 个文件，"+plan.Notes.Count+" 条提示。重新打开客户端后核对。");
            }catch(InvalidDataException ex){Tell(ex.Message);}
            catch(Exception){Tell("同步未完成。请检查文件占用、路径、扫描结果和变更记录。");}
            finally{IsEnabled=true;syncing=false;}
        }
        void Revert(){
            if(previous==null||!previous.Done || demo)return;
            if(cfg.Items.Any(x=>Client.Existing(x.Id)!=null)){Tell("请先退出客户端。");return;}
            if(MessageBox.Show(this,"恢复本次更新前的内容，移除本批次新建且未改变的文件。继续吗？","撤销上次同步",MessageBoxButton.YesNo)!=MessageBoxResult.Yes)return;
            try{previous.Undo();previous=null;Draw();Tell("已撤销上次同步。");}
            catch{Tell("撤销未完成。文件可能已被其他程序修改，请检查资料。");}
        }
    }
}
