using System;
using System.IO;
using System.Linq;
using System.Threading;
using System.Diagnostics;
using LinkDesk;

// Only the no-argument shortcut enters this path. Reuse the public profile
// store, never the system default session or any other application's profile.
internal static class Integrated {
 internal const string ManagerKey=@"Local\GPTLinkDesk1Main";
 internal static readonly string FileName=Path.Combine(Client.Root,"settings.json");
 internal static int Prepare(string file,Func<int,bool> occupied,bool add) {
  var s=Settings.Load(file);
  var p=s.Items.FirstOrDefault(x=>x.Id==s.Selected)??s.Items.FirstOrDefault();
  bool creating=add||p==null;
  if(creating){
   if(s.Items.Count>=24)throw new InvalidOperationException("最多可使用 24 个档案。");
   while(s.Next<=999999&&occupied(s.Next))s.Next++;
   if(s.Next>999999)throw new InvalidOperationException("没有可用的档案编号。");
   string label=s.Items.Count==0?"主账号":"账号 "+s.Next;
   while(s.Items.Any(x=>x.Label==label))label+="号";
   if(label.Length>18)label="新账号 "+s.Next;
   p=s.Add(label);
  }
  if(creating||s.Selected!=p.Id||!s.Glass){
   s.Selected=p.Id;s.Glass=true;s.Save(file);
  }
  return p.Id;
 }
 internal static int Select(bool add){
  bool owned;
  using(var gate=new Mutex(true,ManagerKey,out owned)){
   if(!owned)throw new InvalidOperationException("请先关闭正在使用的档案管理页再试。");
   return Prepare(FileName,id=>Directory.Exists(Path.GetDirectoryName(Client.Home(id))),add);
  }
 }
 internal static bool Usage(bool enable){
  bool owned;
  using(var gate=new Mutex(true,ManagerKey,out owned)){
   if(!owned)return false;
   var config=Settings.Load(FileName);
   config.ReadUsage=enable;config.Save(FileName);return true;
  }
 }
 internal static void Remember(int id){
  try{
   bool owned;
   using(var gate=new Mutex(true,ManagerKey,out owned)){
    if(!owned)return;
    var s=Settings.Load(FileName);
    if(s.Glass&&s.Selected!=id&&s.Items.Any(x=>x.Id==id)){s.Selected=id;s.Save(FileName);}
   }
  }catch(IOException){}catch(UnauthorizedAccessException){}
 }
 internal static readonly string TourFile=Path.Combine(Client.Root,"welcome-v1.txt");
 internal static string Pending(string file){
  try{
   if(!File.Exists(file))return "first";
   if(!Wall.Safe(file)||new FileInfo(file).Length>80)return "";
   string code=File.ReadAllText(file);Guid id;
   return Guid.TryParseExact(code,"N",out id)?code:"";
  }catch{return "";}
 }
 internal static void SaveTour(string file,bool restart){
  Directory.CreateDirectory(Path.GetDirectoryName(file));
  if(!Wall.Safe(Path.GetDirectoryName(file))||(File.Exists(file)&&!Wall.Safe(file)))throw new IOException();
  var tmp=file+"."+Guid.NewGuid().ToString("N")+".tmp";
  using(var stream=new FileStream(tmp,FileMode.CreateNew,FileAccess.Write,FileShare.None))
  using(var writer=new StreamWriter(stream)){writer.Write(restart?Guid.NewGuid().ToString("N"):"done");}
  if(File.Exists(file))File.Replace(tmp,file,null);else File.Move(tmp,file);
 }
 internal static bool Help(){
  try{
   string doc=Path.Combine(AppDomain.CurrentDomain.BaseDirectory,"开始使用.html");
   if(!File.Exists(doc)||!Wall.Safe(doc))return false;
   using(var p=Process.Start(new ProcessStartInfo(doc){UseShellExecute=true})){}
   return true;
  }catch{return false;}
 }
 internal static int Start(bool install){
  try{
   if(install)SaveTour(TourFile,true);
   if(Client.Find()==null){
    System.Windows.Forms.MessageBox.Show("没有找到兼容的 Windows 版 Codex。请按包内的「开始使用.html」安装官方桌面客户端，再双击 GPTLinkDesk.exe。","星流");return 1;
   }
   return Board.StartBoard(Select(false));
  }catch(InvalidOperationException e){System.Windows.Forms.MessageBox.Show(e.Message,"星流");return 2;}
  catch{System.Windows.Forms.MessageBox.Show("档案无法读取。请保留原目录，检查磁盘空间与权限。","星流");return 2;}
 }
}
