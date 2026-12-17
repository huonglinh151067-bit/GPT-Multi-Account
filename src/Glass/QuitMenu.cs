using System;
using System.Diagnostics;
using System.IO;
using System.Windows.Automation;
using System.Linq;
using System.Threading;
using System.Text.RegularExpressions;

internal static class QuitMenu {

 internal static bool IsQuit(string name,string shortcut){
  string label=Regex.Replace(name??"",@"\s+","").Replace("&","");
  string key=Regex.Replace(shortcut??"",@"\s+","");
  if(!label.EndsWith("Ctrl+Q",StringComparison.OrdinalIgnoreCase)&&key.Equals("Ctrl+Q",StringComparison.OrdinalIgnoreCase))label+=key;
  return Regex.IsMatch(label,@"^(?:退出|結束|離開|Quit|Exit)(?:ChatGPT|Codex)Ctrl\+Q$",RegexOptions.IgnoreCase);
 }
 static readonly PropertyCondition menu=new PropertyCondition(AutomationElement.ControlTypeProperty,ControlType.MenuItem);
 static AutomationElement[] Items(AutomationElement window) {
  return window.FindAll(TreeScope.Descendants,menu).Cast<AutomationElement>().ToArray();
 }
 // Invoke only the app-level Quit entry, never Log out, Close tab or arbitrary keyboard input.
 internal static string Request(Process own,IntPtr hwnd,Func<bool> valid){
  if(own.HasExited)return "already exited";
  own.Refresh();
  if(hwnd==IntPtr.Zero||own.MainWindowHandle!=hwnd||!own.MainModule.FileName.StartsWith(Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.ProgramFiles),@"WindowsApps\OpenAI.Codex_"),StringComparison.OrdinalIgnoreCase)||!own.MainModule.FileName.EndsWith(@"__2p2nqsd0c76g0\app\ChatGPT.exe",StringComparison.OrdinalIgnoreCase))return "wrong window";
  var w=AutomationElement.FromHandle(hwnd);
  if(w.Current.ProcessId!=own.Id)return "wrong owner";
  if(!valid())return "cancel";var doc=w.FindFirst(TreeScope.Descendants,new PropertyCondition(AutomationElement.ControlTypeProperty,ControlType.Document));
  if(doc!=null&&doc.Current.IsKeyboardFocusable)try{doc.SetFocus();}catch(InvalidOperationException){}
  AutomationElement file=null;
  for(int k=0;k<10&&file==null;k++){
   if(!valid())return "cancel";if(k>0)Thread.Sleep(85);
   file=Items(w).FirstOrDefault(e=>Regex.IsMatch(e.Current.Name,@"^(File|文件|檔案)$")&&e.Current.ProcessId==own.Id);
  }
  if(file==null)return "file menu absent";
  object pattern;
  if(!file.TryGetCurrentPattern(ExpandCollapsePattern.Pattern,out pattern))return "menu unavailable";
  var exp=(ExpandCollapsePattern)pattern;
  bool sent=false;
  try{
   if(!valid())return "cancel";
   file.SetFocus();exp.Expand();
   for(int k=0;k<10;k++){
    Thread.Sleep(95);
    if(!valid())return "cancel";
    if(k==3&&exp.Current.ExpandCollapseState==ExpandCollapseState.Collapsed&&file.TryGetCurrentPattern(InvokePattern.Pattern,out pattern))
      ((InvokePattern)pattern).Invoke();
    var windows=AutomationElement.RootElement.FindAll(TreeScope.Children,new PropertyCondition(AutomationElement.ProcessIdProperty,own.Id));
    foreach(AutomationElement win in windows){
     var exit=Items(win).FirstOrDefault(e=>IsQuit(e.Current.Name,e.Current.AcceleratorKey));
     if(exit==null||!exit.Current.IsEnabled||exit.Current.ProcessId!=own.Id)continue;
     if(own.HasExited)return "already exited";
     if(!valid())return "cancel";
     ((InvokePattern)exit.GetCurrentPattern(InvokePattern.Pattern)).Invoke();sent=true;
     return "quit invoked";
    }
   }
   return "quit menu absent";
  }finally{if(!sent)try{exp.Collapse();}catch(Exception){}}
 }
}
