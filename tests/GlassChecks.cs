using System;using System.Threading;class GlassChecks {
 static int tests;
 static void Require(bool ok){tests++;if(!ok)throw new Exception("Failed case "+tests);}
 internal static void Run(string dir){
  for(int r=0;r<=4;r++)for(int s=0;s<8;s++)for(int k=0;k<16;k++){
   Require(ReleasePolicy.Safe(6,s,r,(k&1)!=0,(k&2)!=0,(k&4)!=0,(k&8)!=0)==(k==6&&r==1&&(s==1||s==5)));
  }
  Require(ReleasePolicy.Safe(3,1,1,false,true,true,false));
  Require(!ReleasePolicy.Remind(2,14,false,false,1));
  Require(ReleasePolicy.Remind(2,15,false,false,1));
  Require(!ReleasePolicy.Remind(2,30,false,true,1));
  Require(!ReleasePolicy.Remind(2,30,false,false,4));
  for(int k=0;k<16;k++)foreach(int ms in new[]{0,59999,60000,66000})
   Require(ReleasePolicy.Consent((k&1)!=0,(k&2)!=0,(k&4)!=0,(k&8)!=0,ms)==(k==15&&ms<60000));
  Require(ReleasePolicy.AfterConfirmation(100,400,300,-1,1,true,true));
  Require(!ReleasePolicy.AfterConfirmation(100,400,100,-1,1,true,true));
  Require(!ReleasePolicy.AfterConfirmation(100,400,300,-1,1,true,false));
  Require(!ReleasePolicy.AfterConfirmation(100,400,300,-1,1,false,true));
  Require(!ReleasePolicy.AfterConfirmation(100,400,300,-1,2,true,true));
  Require(!ReleasePolicy.AfterConfirmation(100,400,300,-1,3,true,true));
  Require(!ReleasePolicy.AfterConfirmation(100,400,300,-7,1,true,true));
  Require(!ReleasePolicy.AfterConfirmation(100,4400,4300,-1,1,true,true));
  Require(!ReleasePolicy.AfterConfirmation(100,1400,300,-1,1,true,true));
  var fake=new FlowSample();
  fake.map[11]=new FlowSample.Entry{id=11,parent=10,birth=10,name="GPTLinkDesk.exe",bytes=4};
  fake.map[12]=new FlowSample.Entry{id=12,parent=11,birth=12,name="ChatGPT.exe",bytes=10};
  fake.map[13]=new FlowSample.Entry{id=13,parent=12,birth=13,bytes=20};
  fake.map[14]=new FlowSample.Entry{id=14,parent=12,birth=7,bytes=5000};
  var sum=fake.Count(12,null);Require(sum.count==3&&sum.bytes==34);Require(System.Linq.Enumerable.Sum(sum.groups)==3);
  Require(fake.Count(13,null)==null);
  Console.WriteLine("PASS "+tests+" policy and tree assertions");
  var file=System.IO.Path.Combine(dir,"v2.json");
  System.IO.File.WriteAllText(file,@"{""Items"":[{""Id"":3,""Label"":""Example""}],""Next"":4,""Theme"":4,""Selected"":3}");
  var config=LinkDesk.Settings.Load(file);
  Require(!config.Glass && !config.ReadUsage && config.Items[0].Id==3 && config.Theme==4);
  config.Glass=true;config.Save(file);
  Require(LinkDesk.Settings.Load(file).Glass && LinkDesk.Settings.Load(file).Selected==3);
  Require(SilkData.Home(3)==LinkDesk.Client.Home(3) && SilkData.Data(3)==LinkDesk.Client.Data(3));
  Require(SilkData.Match("--user-data-dir=\""+SilkData.Data(3)+"\"",3));
  Require(!SilkData.Match("--user-data-dir=\""+SilkData.Data(30)+"\"",3));
  Require(SilkData.Theme(16).Length>10000 && SilkData.Resource("Picker").Contains("均衡"));
  Require(!SwitchPolicy.CanClose(3,4,10,11,true,false) && SwitchPolicy.CanClose(3,4,10,11,true,true));
  Require(!SwitchPolicy.CanClose(3,4,10,10,true,true) && !SwitchPolicy.CanClose(3,4,10,11,false,true));
  using(var channel=new PanelLink(Guid.NewGuid().ToString("N"))){
    channel.Publish("test");Require(channel.Read()=="test");
    channel.Send(103);channel.Send(107);Require(channel.Take()==103&&channel.Take()==0);
  }
  string media=System.IO.Path.Combine(dir,"wall-test");
  System.IO.Directory.CreateDirectory(media);
  Require(Wall.Local(media).Length==3);
  Require(StyleHost.Detached("app://-/detached-window.html?slot=1"));
  Require(!StyleHost.Detached("app://-/detached-window.html.more"));
  Require(StyleHost.CountGuard(1,1)==1 && StyleHost.CountGuard(2,1)==4 && StyleHost.CountGuard(0,1)==4);
  Require(!StyleHost.MainNavigation(null));
  var nav=new System.Collections.Generic.Dictionary<string,object>();
  nav["frame"]=new System.Collections.Generic.Dictionary<string,object>{{"parentId","pane"}};
  Require(!StyleHost.MainNavigation(nav));
  nav["frame"]=new System.Collections.Generic.Dictionary<string,object>();
  Require(StyleHost.MainNavigation(nav));
  var sandbox=System.IO.Path.Combine(dir,"movie-test");
  var scenes=System.IO.Directory.CreateDirectory(System.IO.Path.Combine(sandbox,"Scenes")).FullName;
  Require(Wall.SceneCache(sandbox,@"..\outside")==null);
  Require(Wall.SceneCache(sandbox,"1234567\n")==null);
  var movie=System.IO.Path.Combine(sandbox,"local.mp4");
  var header=new byte[]{0,0,0,16,102,116,121,112,105,115,111,109,0,0,0,0};
  System.IO.File.WriteAllBytes(movie,header);
  using(var mediaOut=System.IO.File.OpenWrite(movie))mediaOut.SetLength(65L*1048576);
  var candidate=Wall.Load(movie,1);
  Require(candidate!=null && candidate.IsMovie() && candidate.Intact());
  System.IO.File.WriteAllBytes(System.IO.Path.Combine(scenes,"1234567.mp4"),header);
  Require(Wall.SceneCache(sandbox,"1234567").key.StartsWith("render-1234567-"));
  Require(Wall.Local(sandbox).Length==4);
  using(var feed=new AmbientFeed("large-"+Guid.NewGuid().ToString("N"),sandbox)){
   string data=feed.Wrap("{}","movie",true);
   for(int i=0;i<80&&!data.Contains("\"ambient\"");i++){Thread.Sleep(50);data=feed.Wrap("{}","movie",false);}
   Require(data.Contains("\"kind\":\"mp4\"")&&!data.Contains(movie)&&!data.Contains("local.mp4"));
   Require(feed.PendingLocal("movie")==null);
   feed.Focus("movie",true);
   Require(feed.PendingLocal("movie")==movie);
   Require(feed.PendingLocal("movie")==null&&feed.Wrap("{}","movie",false).Contains("\"part\":null"));
   feed.Retry("movie");
   Require(feed.Wrap("{}","movie",false).Contains("\"failed\":true"));
  }
  System.IO.File.WriteAllBytes(movie,header);
  Require(!candidate.Intact());
  using(var feed=new AmbientFeed("small-"+Guid.NewGuid().ToString("N"),sandbox)){
   string data=feed.Wrap("{}","movie",true);
   for(int i=0;i<80&&!data.Contains("\"ambient\"");i++){Thread.Sleep(50);data=feed.Wrap("{}","movie",false);}
   feed.Focus("movie",true);
   Require(feed.PendingLocal("movie")==movie);
   feed.Retry("movie");
   Require(feed.Wrap("{}","movie",false).Contains("\"offset\":0"));
  }
  Require(Wall.Workshop(null)==null && Wall.Workshop(@"C:\Example\demo.jpg")==null);
  Require(Wall.Workshop(@"C:\steamapps\workshop\content\431960\1234567\..\data.jpg")==null);
  using(var img=new System.Drawing.Bitmap(120,80)){
    img.Save(System.IO.Path.Combine(media,"001.png"),System.Drawing.Imaging.ImageFormat.Png);
    img.Save(System.IO.Path.Combine(media,"002.gif"),System.Drawing.Imaging.ImageFormat.Gif);
  }
  System.IO.File.WriteAllText(System.IO.Path.Combine(media,"invalid.mp4"),"unsupported data file");
  System.IO.File.WriteAllText(System.IO.Path.Combine(media,"ignored.svg"),"<svg/>");
  var cards=Wall.Local(media);
  Require(cards.Length==5&&cards[0].name=="本地 01"&&cards[1].kind=="gif");
  Require(cards[0].poster.StartsWith("data:image/jpeg;base64,")&&cards[2].thumb.Length<20000);
  Require(AmbientFeed.Index(0,3,100,60099,false)==0);
  Require(AmbientFeed.Index(0,3,100,60100,false)==1);
  Require(AmbientFeed.Index(0,3,100,180100,false)==0);
  Require(AmbientFeed.Index(2,3,100,120100,false)==1);
  Require(AmbientFeed.Index(0,3,100,120100,true)==0);
  using(var a=new Activation(Guid.NewGuid().ToString("N"),new[]{3,11})){
   using(var earlier=new Mutex(false,a.Key)){
    Require(a.Attempt(3)==Activation.Route.Wait);
   }
   Require(a.Attempt(11)==Activation.Route.Start);
  }
  using(var feed=new AmbientFeed("fixtures-"+Guid.NewGuid().ToString("N"),media)){
    string card=feed.Wrap("{}","qa",true);feed.Focus("qa",true);
    for(int i=0;i<60&&!card.Contains("\"ambient\"");i++){
     Thread.Sleep(60);card=feed.Wrap("{}","qa",false);
    }
    Require(card.Contains("\"cards\"")&&card.Contains("本地 01")&&!card.Contains("001.png"));
    feed.Pick("qa",2);
    Require(feed.Wrap("{}","qa",false).Contains("\"pick\":2"));
    feed.Pick("qa",0);
    Require(feed.Wrap("{}","qa",false).Contains("\"autoMode\":true"));
  }


  var imported=System.IO.Path.Combine(dir,"imported");
  var png=System.IO.Path.Combine(media,"001.png");
  var gif=System.IO.Path.Combine(media,"002.gif");
  Require(Wall.Import(new[]{png,gif,movie,System.IO.Path.Combine(media,"invalid.mp4"),System.IO.Path.Combine(media,"ignored.svg")},imported)==3);
  Require(Wall.Import(new[]{png,gif,movie},imported)==0);
  Require(Wall.Local(imported).Length==6);
  for(int k=0;k<13;k++)System.IO.File.Copy(png,System.IO.Path.Combine(imported,"copy"+k+".png"));
  System.IO.File.Copy(png,System.IO.Path.Combine(media,"extra.png"));
  Require(Wall.Import(new[]{System.IO.Path.Combine(media,"extra.png")},imported)==0);
  Require(System.IO.Directory.GetFiles(imported).Length==16);
  Console.WriteLine("PASS local wallpaper import, duplicates, invalid files, capacity");
  Console.WriteLine("PASS "+tests+" glass assertions including upgrade and local channel");
 }
}
