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
  Console.WriteLine("PASS "+tests+" glass assertions including upgrade and local channel");
 }
}