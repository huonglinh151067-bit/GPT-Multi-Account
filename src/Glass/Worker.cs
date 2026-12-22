using System;
using System.Text;
using System.IO;
using System.IO.Pipes;
using System.Web.Script.Serialization;
using System.Threading;
using System.Diagnostics;
using System.Collections.Generic;
using System.Collections.Concurrent;
using Json=System.Collections.Generic.Dictionary<string,object>;

// A private UI styling channel to this launcher's own child. No TCP endpoint.
internal sealed class StyleHost : IDisposable {
 readonly AnonymousPipeServerStream output=new AnonymousPipeServerStream(PipeDirection.Out,HandleInheritability.Inheritable);
 readonly AnonymousPipeServerStream input=new AnonymousPipeServerStream(PipeDirection.In,HandleInheritability.Inheritable);
 readonly JavaScriptSerializer serializer=new JavaScriptSerializer();
 readonly BlockingCollection<Json> answers=new BlockingCollection<Json>();
 readonly ConcurrentQueue<string> refresh=new ConcurrentQueue<string>();
 readonly Dictionary<string,string> sessions=new Dictionary<string,string>();
 readonly Dictionary<string,string> sheets=new Dictionary<string,string>();
 readonly Dictionary<string,int> applied=new Dictionary<string,int>();
 int seq;internal Process App;
 readonly bool blank;
 internal StyleHost(string data,string home,bool test){
  blank=test;Light=blank?null:new AmbientFeed("wallpaper-public-61",Wall.Folder);
  var args=(data==null?"":"--user-data-dir=\""+data+"\" ")+"--remote-debugging-pipe --remote-debugging-io-pipes="+output.GetClientHandleAsString()+","+input.GetClientHandleAsString()+(blank?" --no-first-run --start-minimized":"");
  var folder=blank?null:LinkDesk.Client.Workspace(home);
  if(folder!=null)args+=" \""+folder+"\"";
  var psi=new ProcessStartInfo(SilkData.Client,args){WorkingDirectory=Path.GetDirectoryName(SilkData.Client),UseShellExecute=false,RedirectStandardInput=true};
  psi.EnvironmentVariables.Remove("SILK_PACKAGE_EXE");
  psi.EnvironmentVariables["CODEX_HOME"]=home;
  if(data==null)psi.EnvironmentVariables.Remove("CODEX_ELECTRON_USER_DATA_PATH");
  else psi.EnvironmentVariables["CODEX_ELECTRON_USER_DATA_PATH"]=data;
  App=Process.Start(psi);
  output.DisposeLocalCopyOfClientHandle();input.DisposeLocalCopyOfClientHandle();
  new Thread(Receive){IsBackground=true}.Start();
 }
 internal static bool MainNavigation(Json p){
  object frame;
  return p!=null&&p.TryGetValue("frame",out frame)&&frame is Json&&!((Json)frame).ContainsKey("parentId");
 }
 void Receive(){
  var json=new JavaScriptSerializer{MaxJsonLength=8000000};
  var buffer=new byte[32768];
  using(var line=new MemoryStream()){
   try{
    while(true){
     int n=input.Read(buffer,0,buffer.Length);if(n<=0)break;
     int a=0;
     for(int j=0;j<n;j++)if(buffer[j]==0){
      line.Write(buffer,a,j-a);a=j+1;
      if(line.Length!=0){
       try{
        var msg=json.Deserialize<Json>(Encoding.UTF8.GetString(line.GetBuffer(),0,(int)line.Length));
        if(msg.ContainsKey("id"))answers.Add(msg);
        else if(msg.ContainsKey("sessionId")&&msg.ContainsKey("method")&&(string)msg["method"]=="Page.frameNavigated")
        {
          object raw;
          if(msg.TryGetValue("params",out raw)&&MainNavigation(raw as Json))
            refresh.Enqueue((string)msg["sessionId"]);
        }
       }catch(ArgumentException){}catch(InvalidOperationException){}
      }
      line.SetLength(0);
     }
     line.Write(buffer,a,n-a);
    }
   }catch(IOException){}catch(ObjectDisposedException){}finally{answers.CompleteAdding();}
  }
 }
 Json Call(string method,object param=null,string session=null){
   int id=++seq;
   var m=new Json{{"id",id},{"method",method},{"params",param??new {}}};
   if(session!=null)m["sessionId"]=session;
   byte[] bytes=Encoding.UTF8.GetBytes(serializer.Serialize(m)+"\0");output.Write(bytes,0,bytes.Length);output.Flush();
   Json response;
   while(answers.TryTake(out response,5500)){
    if(Convert.ToInt32(response["id"])!=id)continue;
    if(response.ContainsKey("error"))throw new InvalidOperationException(method);
    return (Json)response["result"];
   }
   throw new IOException("No response");
 }
 // The detached renderer waits for getRequest() before marking the document
 // and populating #root. A reused, hidden or minimized real tab must still count.
 internal static bool Detached(string url){
  return url!=null && url.Split('?','#')[0]=="app://-/detached-window.html";
 }
 internal static bool Graphics(string url){return url=="app://-/graphics-prewarmer.html";}
 internal const string EmptySlot=@"(()=>{
  const root=document.getElementById('root');
  return location.protocol==='app:' && location.host==='-' && location.pathname==='/detached-window.html'
    && document.readyState==='complete' && !document.hasFocus()
    && !document.documentElement.hasAttribute('data-codex-window-type')
    && !!root && root.parentElement===document.body && !root.className && !root.hasChildNodes()
    && !document.querySelector('iframe,webview,textarea,input,[contenteditable],[data-codex-composer-root],[data-app-shell-frame]')
    && Array.from(document.body.children).every(e=>e===root||e.tagName==='SCRIPT'||e.tagName==='LINK');
 })()";
 bool EmptyDetached(string session){
  try{
   var answer=Call("Runtime.evaluate",new {expression=EmptySlot,returnByValue=true,silent=true},session);
   if(answer==null||answer.ContainsKey("exceptionDetails"))return false;
   var result=(Json)answer["result"];
   return result.ContainsKey("value") && true.Equals(result["value"]);
  }catch(Exception){return false;}
 }
 internal static int CountGuard(int count,int guard){return count==1?guard:4;}

 static bool Internal(string url){
  return url!=null&&!Graphics(url)&&url.StartsWith("app://-/",StringComparison.Ordinal)&&!url.StartsWith("app://-/application-network")
   &&!url.StartsWith("app://-/sandbox")&&!url.StartsWith("app://-/notification")&&!url.StartsWith("app://-/browser")&&!url.StartsWith("app://-/overlay");
 }
 readonly Dictionary<string,int> worlds=new Dictionary<string,int>();
 readonly string picker=SilkData.Resource("Picker");
 readonly Dictionary<string,string> sentDisplay=new Dictionary<string,string>();
 internal readonly AmbientFeed Light;
 internal int Choice=-1, Weather=19, WeatherChoice=-1, Material=11, MaterialChoice=-1, AmbientChoice=-1, OpticChoice=-1;
 internal PanelLink Link;
 internal string Display="{}";
 internal int ReleaseRequest, ReleaseTick; internal bool Viewing;internal int Guard=0; internal bool Ready; internal int UiStatus=-5; internal int Signal=0; internal bool Foreground;
 // Assign one read-only video to a detached input owned by the private UI world.
 // No application form, network listener, or filename from renderer messages.
 bool AttachMovie(string session,int world,string file){
  string slot=null;
  try{
   var r=Call("Runtime.evaluate",new {expression="Object.assign(document.createElement('input'),{type:'file',accept:'video/mp4,video/webm'})",contextId=world,returnByValue=false,silent=true},session);
   if(r.ContainsKey("exceptionDetails"))return false;
   slot=(string)((Json)r["result"])["objectId"];
   Call("DOM.setFileInputFiles",new {objectId=slot,files=new[]{file}},session);
   var ok=Call("Runtime.callFunctionOn",new {objectId=slot,functionDeclaration="function(){return !this.isConnected&&globalThis.__silkLocalMovie(this.files[0])}",returnByValue=true,silent=true},session);
   return !ok.ContainsKey("exceptionDetails")&&true.Equals(((Json)ok["result"])["value"]);
  }catch(InvalidOperationException){return false;}
  finally{if(slot!=null)try{Call("Runtime.releaseObject",new {objectId=slot},session);}catch(InvalidOperationException){}}
 }
 void UpdatePicker(string session,int flags){
   int world;
   try{
    bool fresh=!worlds.TryGetValue(session,out world);
    if(fresh){
     var frame=(Json)((Json)Call("Page.getFrameTree",null,session)["frameTree"])["frame"];
     if(!Internal((string)frame["url"]))return;
     world=Convert.ToInt32(Call("Page.createIsolatedWorld",new {frameId=frame["id"],worldName="SilkAppearance"},session)["executionContextId"]);
    }
    string fn=fresh?picker:"globalThis.__silkUi";
    string display=blank?Display:Light.Wrap(Display,session,fresh);
    string oldDisplay;
    bool changed=fresh||!sentDisplay.TryGetValue(session,out oldDisplay)||oldDisplay!=display;
    string payload=changed?"JSON.parse("+serializer.Serialize(display)+")":"null";
    var reply=Call("Runtime.evaluate",new {expression=fn+"("+flags+","+payload+")",contextId=world,returnByValue=true,silent=true},session);
    if(reply.ContainsKey("exceptionDetails")){worlds.Remove(session);UiStatus=-6;return;}
    Json result=(Json)reply["result"];if((string)result["type"]!="number")return;
    if(changed)sentDisplay[session]=display;
    int value=Convert.ToInt32(result["value"]);
    if(value<=-1040&&value>=-1357){Viewing=true;value+=1000;}
    if(value<=-140&&value>=-357){int kind=(-value)/100;value+=kind*100;Guard=kind;}
    if(value<=-40&&value>=-57){Ready=true;value+=30;}
    if(value<=-10 && value>=-27){
      bool active=value>=-17;
      if(active||!Foreground)Signal=(-value)%10;
      if(!blank)Light.Focus(session,active);Foreground|=active; value=active?-1:-7;
    }
    if(value>=925&&value<=945){if(!blank)Light.Pick(session,value==945?-1:value-925);value=-1;}
    if(value==760){if(!blank)Light.StopVideo(session);value=-1;}
    if(!blank){
     string file=Light.PendingLocal(session);
     if(file!=null&&!AttachMovie(session,world,file))Light.Retry(session);
    }
    if(value>=770&&value<925){OpticChoice=value;value=-1;}
    if(value>=500&&value<702){AmbientChoice=value-500;value=-1;}
    if(value>=420&&value<445){MaterialChoice=value-420;value=-1;}
    if(value>=300 && value<408){WeatherChoice=value-300;value=-1;}
    if(value>4001000&&value<5001000){ReleaseRequest=value-1000;ReleaseTick=Environment.TickCount;value=-1;}
    if(value>=1000 && Link!=null){Link.Send(value-1000);value=-1;}
    if(value>=-2||value==-7)worlds[session]=world;
    if(value>=0&&value<=255&&(value&15)<9)Choice=value;
    UiStatus=value;
   }catch(InvalidOperationException){worlds.Remove(session);}
 }
 internal int Paint(int style){
   string reset;
   while(refresh.TryDequeue(out reset)){sentDisplay.Remove(reset);if(!blank)Light.Forget(reset);worlds.Remove(reset);applied.Remove(reset);sheets.Remove(reset);}
   Viewing=false;Guard=0;Ready=false; Foreground=false; Signal=0; int ok=0;
   var list=(System.Collections.IEnumerable)Call("Target.getTargets",new {filter=new[]{new{type="page"}}})["targetInfos"];
   var alive=new HashSet<string>();int counted=0;
   foreach(Json item in list){
    if((string)item["type"]!="page"||!Internal((string)item["url"]))continue;
    string target=(string)item["targetId"],s=null;alive.Add(target);counted++;
    try{
     if(!sessions.TryGetValue(target,out s)){
      s=(string)Call("Target.attachToTarget",new {targetId=target,flatten=true})["sessionId"];
      Call("Page.enable",null,s);Call("DOM.enable",null,s);Call("CSS.enable",null,s);
      sessions[target]=s;
     }
     if(Detached((string)item["url"])){if(EmptyDetached(s))counted--;continue;}
     int previous;
     if(applied.TryGetValue(s,out previous)&&previous==style){ok++;UpdatePicker(s,style+256*(Weather+1)+65536*(Material+1));continue;}
     var frame=(Json)((Json)Call("Page.getFrameTree",null,s)["frameTree"])["frame"];
     if(!Internal((string)frame["url"]))continue;
     string sheet;
     if(!sheets.TryGetValue(s,out sheet)){
       sheet=(string)Call("CSS.createStyleSheet",new {frameId=frame["id"]},s)["styleSheetId"];sheets[s]=sheet;
     }
     string css=SilkData.Theme(style);
     Call("CSS.setStyleSheetText",new {styleSheetId=sheet,text=css},s);
     if((string)Call("CSS.getStyleSheetText",new{styleSheetId=sheet},s)["text"]==css){
       applied[s]=style;ok++;UpdatePicker(s,style+256*(Weather+1)+65536*(Material+1));
     }
    }catch(InvalidOperationException){if(s!=null){sheets.Remove(s);applied.Remove(s);}}
   }
   foreach(var k in new List<string>(sessions.Keys))if(!alive.Contains(k)){var val=sessions[k];sessions.Remove(k);sentDisplay.Remove(val);if(!blank)Light.Forget(val);worlds.Remove(val);sheets.Remove(val);applied.Remove(val);}
   Guard=CountGuard(counted,Guard);
   return ok;
 }
 public void Dispose(){
  if(blank&&!App.HasExited)try{Call("Browser.close");}catch(Exception){}
  if(Light!=null)Light.Dispose();output.Dispose();input.Dispose();
  App.Dispose();
 }
}
public static class SilkWorker {
 public static int Run(int account,string trial){
   if(account<1||!SilkData.Packaged())return 6;
   bool blank=!String.IsNullOrEmpty(trial);
   var key="live";
   string home=SilkData.Home(account),data=SilkData.Data(account);
   if(blank){
    Guid g;if(!Guid.TryParseExact(trial,"N",out g))return 7;
    key=trial;
    string root=Path.GetFullPath(Path.Combine(Path.GetTempPath(),"GPTLinkDesk-check-"+trial,"p"+account));
    home=Path.Combine(root,"home");data=Path.Combine(root,"data");
    Directory.CreateDirectory(home);Directory.CreateDirectory(data);
   }else{
    if(!Catalog.Has(account)||!Directory.Exists(home)||!Directory.Exists(data))return 8;
    if(SilkData.Pid(account)!=0)return 12;
   }
   bool own;
   using(var mutex=new Mutex(true,SilkData.Prefix+key+"-worker-"+account,out own))
   using(var bus=new ControlBus(key))
   using(var status=new ControlBus(key+"-status-"+account)){
    if(!own)return 13;
    if(!blank)Appearance.Initialize(bus,"prefs");
    status.Write(7,0);status.Write(1,-1);
    try{
     using(var channel=new PanelLink(key+"-"+account))
     using(var host=new StyleHost(data,home,blank)){
      host.Link=channel;channel.Signal=0;channel.Alive(host.App.Id);
      int prev=-1;var clock=Stopwatch.StartNew();long poll=0;
      while(!host.App.HasExited){
       int flags=bus.Read(0)&255;
       if(blank&&(bus.Read(14)==1||clock.ElapsedMilliseconds>86000))break;
       if(flags!=prev||clock.ElapsedMilliseconds>=poll){
        try{
          host.Weather=blank?19:Appearance.Weather(bus);
          if(!blank){host.Material=Appearance.Material(bus);host.Light.Preference=Appearance.Ambient(bus);host.Light.Glass=Appearance.Glass(bus);host.Light.Enabled=(flags&128)==0;host.Light.Motion=host.Weather/36!=1;}
          host.Display=channel.Read();
          if(host.Paint(flags)>0){
           if(blank)status.Write(4,host.Display.Length);
           status.Write(7,0);status.Write(6,host.Guard);
           status.Write(5,host.Ready?Environment.TickCount:0);channel.Signal=host.Signal;prev=flags;status.Write(1,host.App.Id);status.Write(2,256+flags);status.Write(3,host.UiStatus);status.Write(7,Environment.TickCount);status.Write(8,host.Viewing&&host.Foreground?Environment.TickCount:0);
           if(host.ReleaseRequest!=0){
            if(unchecked((uint)(Environment.TickCount-host.ReleaseTick))>=1300||host.Guard>=2)host.ReleaseRequest=0;
            else if(host.Ready&&host.Foreground&&host.Guard==1&&(host.Signal==1||host.Signal==5)){
             if(!blank&&host.ReleaseRequest==4000000+account)channel.Send(host.ReleaseRequest);
             host.ReleaseRequest=0;
            }
           }
           if(host.OpticChoice>=0){if(!blank)Appearance.Optics(bus,host.OpticChoice);host.OpticChoice=-1;}
           if(host.AmbientChoice>=0){if(!blank)Appearance.SetAmbient(bus,host.AmbientChoice);host.AmbientChoice=-1;}
           if(host.MaterialChoice>=0){if(!blank)Appearance.SetMaterial(bus,host.MaterialChoice);host.MaterialChoice=-1;}
           if(host.WeatherChoice>=0){if(!blank)Appearance.SetWeather(bus,host.WeatherChoice);host.WeatherChoice=-1;}
           if(host.Choice>=0){if(!blank)Appearance.Set(bus,host.Choice,"prefs");host.Choice=-1;}
          }
        }catch(IOException){if(host.App.HasExited)break;}
        poll=clock.ElapsedMilliseconds+(host.Foreground?150:host.UiStatus==-7?2200:300);
       }
       if(host.UiStatus==-7&&DockNative.GetForegroundWindow()==host.App.MainWindowHandle&&host.App.MainWindowHandle!=IntPtr.Zero)poll=0;
       Thread.Sleep(host.Foreground?75:host.UiStatus==-7?200:100);
      }
      return prev>=0?0:9;
     }
    }finally{status.Write(8,0);status.Write(7,0);status.Write(5,0);status.Write(1,0);status.Write(2,0);mutex.ReleaseMutex();}
   }
 }
}
