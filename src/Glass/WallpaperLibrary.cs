using System;
using System.Collections.Generic;
using System.IO;
using System.Linq;
using System.Drawing;
using System.Drawing.Drawing2D;
using System.Drawing.Imaging;
using System.Runtime.InteropServices;
using System.Text.RegularExpressions;

internal sealed class Wall {
 internal string file,key,name,kind,thumb,poster;
 internal int bytes;
 internal bool small;
 internal long stamp;
 internal static readonly string Folder=Path.Combine(LinkDesk.Client.Root,"Wallpapers");
 internal static bool Safe(string path){
  if(String.IsNullOrEmpty(path)||!Regex.IsMatch(path,@"^[A-Za-z]:[\\/][^:]+$"))return false;
  for(string p=Path.GetFullPath(path);!String.IsNullOrEmpty(p);p=Path.GetDirectoryName(p))
   if((File.GetAttributes(p)&FileAttributes.ReparsePoint)!=0)return false;
  return true;
 }
 static string Photo(Image img,int size){
  double k=Math.Min(1,(double)size/Math.Max(img.Width,img.Height));
  using(var frame=new Bitmap(Math.Max(1,(int)(img.Width*k)),Math.Max(1,(int)(img.Height*k))))
  using(var bytes=new MemoryStream()){
   using(var g=Graphics.FromImage(frame)){
    g.Clear(Color.FromArgb(14,23,40));g.InterpolationMode=InterpolationMode.HighQualityBicubic;
    g.DrawImage(img,0,0,frame.Width,frame.Height);
   }
   frame.Save(bytes,ImageFormat.Jpeg);
   return "data:image/jpeg;base64,"+Convert.ToBase64String(bytes.ToArray());
  }
 }
 // Procedural landscape; no Workshop assets are bundled.
 static Wall Scene(int n){
  int w=1440,h=810;
  string[] names={"潮汐蓝","暮云紫","松石绿"};
  int[,] t={{74,159,226},{206,119,187},{76,193,163}};
  using(var img=new Bitmap(w,h,PixelFormat.Format24bppRgb)){
   var data=img.LockBits(new Rectangle(0,0,w,h),ImageLockMode.WriteOnly,PixelFormat.Format24bppRgb);
   try{
    var buf=new byte[data.Stride*h];var rnd=new Random(133+n);
    for(int x=0;x<w;x++){
     double u=(double)x/w;
     double[] ridges=new double[5];
     for(int j=0;j<5;j++)ridges[j]=.49+j*.083+.108*Math.Sin(u*5.8+j*.72+n)+.033*Math.Sin(u*12.1+j*1.5)+.008*Math.Sin(u*40+j);
     for(int y=0;y<h;y++){
      double v=(double)y/h;
      double dx=(u-.72+n*.13),dy=v-.45;
      double sun=Math.Exp(-6*dx*dx-12*dy*dy);
      double bloom=Math.Exp(-35*dx*dx-75*dy*dy);
      double veil=Math.Exp(-65*Math.Pow(v-.23-.12*Math.Sin(u*4.6+n),2));
      double light=.10+.23*v+.57*sun+.17*veil,white=bloom*81;
      for(int j=0;j<5;j++)if(v>ridges[j]){
        light=(.36-.057*j)*(.5+sun)+.09*Math.Exp(-25*(v-ridges[j]));
        white=bloom*(32-j*6);
      }
      double dust=rnd.NextDouble()*2.7;
      if(v<.36&&rnd.NextDouble()<.00095)dust+=rnd.Next(28,130);
      int pos=y*data.Stride+x*3;
      for(int i=0;i<3;i++)buf[pos+2-i]=(byte)Math.Min(255,6+i*6+t[n,i]*light+white+dust);
     }
    }
    Marshal.Copy(buf,0,data.Scan0,buf.Length);
   }finally{img.UnlockBits(data);}
   return new Wall{key="scene"+n,kind="jpg",name=names[n],poster=Photo(img,w),thumb=Photo(img,160)};
  }
 }
 static readonly Lazy<Wall[]> scenes=new Lazy<Wall[]>(()=>new[]{Scene(0),Scene(1),Scene(2)});
 internal static Wall[] Builtins { get{return scenes.Value;} }
 internal static string[] Files(string dir){
  if(!Directory.Exists(dir)||!Safe(dir))return new string[0];
  return Directory.EnumerateFiles(dir).Where(p=>Regex.IsMatch(p,@"\.(png|jpe?g|mp4|gif|webm)$",RegexOptions.IgnoreCase)).Take(512).OrderBy(p=>p,StringComparer.OrdinalIgnoreCase).ToArray();
 }
 internal static Wall Load(string path,int id,Wall art=null){
  try{
   if(!Safe(path))return null;
   string ext=Path.GetExtension(path).TrimStart('.').ToLowerInvariant();
   if(!new[]{"jpg","jpeg","png","gif","webm","mp4"}.Contains(ext))return null;
   var f=new FileInfo(path);bool video=ext=="mp4"||ext=="webm",motion=video||ext=="gif";
   if(f.Length<16||f.Length>(video?1024L:12L)*1048576)return null;
   var item=new Wall{file=path,key="local"+id+"-"+f.LastWriteTimeUtc.Ticks+"-"+f.Length,
    name=id==0?"Wallpaper Engine":"本地 "+id.ToString("00"),kind=video?"video":ext,bytes=motion?(int)f.Length:0,stamp=f.LastWriteTimeUtc.Ticks};
   using(var input=File.OpenRead(path)){
    var head=new BinaryReader(input).ReadBytes(16);input.Position=0;
    if(video){
     if(ext=="mp4"&&System.Text.Encoding.ASCII.GetString(head,4,4)!="ftyp")return null;
     if(ext=="webm"&&(head[0]!=26||head[1]!=69||head[2]!=223||head[3]!=163))return null;
     var fallback=art==null||art.small?Builtins[id%3]:art;
     item.poster=fallback.poster;item.thumb=fallback.thumb;
     item.kind=ext;
    }else using(var img=Image.FromStream(input,false,false)){
     if((long)img.Width*img.Height>25000000||img.Width>10000||img.Height>10000)return null;
     if(img.RawFormat.Guid!=ImageFormat.Jpeg.Guid&&img.RawFormat.Guid!=ImageFormat.Gif.Guid&&img.RawFormat.Guid!=ImageFormat.Png.Guid)return null;
     item.small=Math.Max(img.Width,img.Height)<960;
     item.poster=Photo(img,2560);item.thumb=Photo(img,160);
     if(item.poster.Length>950000)item.poster=Photo(img,1920);
     if(item.poster.Length>1200000)item.poster=Photo(img,1440);
     if(item.thumb.Length>16000)item.thumb=Photo(img,96);
    }
   }
   return item;
  }catch{return null;}
 }
 // Copy only explicitly selected media. Never replace an existing file.
 internal static int Import(string[] files,string folder){
  Directory.CreateDirectory(folder);
  if(!Safe(folder))return 0;
  int count=0,room=Math.Max(0,16-Files(folder).Length);
  foreach(var source in files){
   if(count==room)break;
   try{
    if(!Regex.IsMatch(source,@"^[A-Za-z]:[\\/]")||new DriveInfo(Path.GetPathRoot(source)).DriveType!=DriveType.Fixed)continue;
    string name=Path.GetFileName(source),dest=Path.Combine(folder,name);
    if(File.Exists(dest)||!Safe(source))continue;
    using(var input=new FileStream(source,FileMode.Open,FileAccess.Read,FileShare.Read)){
     if(Load(source,1)==null)continue;
     if(!Safe(folder))break;
     string temp=Path.Combine(folder,Guid.NewGuid().ToString("N")+".part");
     bool created=false;try{
      using(var output=new FileStream(temp,FileMode.CreateNew,FileAccess.Write,FileShare.None)){created=true;input.CopyTo(output);}
      File.Move(temp,dest);count++;
     }finally{if(created&&File.Exists(temp))File.Delete(temp);}
    }
   }catch(IOException){}catch(UnauthorizedAccessException){}catch(ArgumentException){}
  }
  return count;
 }
 internal static Wall[] Local(string dir){
  var result=new List<Wall>();
  foreach(var path in Files(dir)){
   var item=Load(path,result.Count+1);
   if(item!=null)result.Add(item);
   if(result.Count==16)break;
  }
  result.AddRange(Builtins);
  return result.ToArray();
 }
 // A user may supply a silent render of a scene. Never run project scripts.
 internal static Wall SceneCache(string folder,string id){
  if(!Regex.IsMatch(id??"", @"\A[0-9]{6,12}\z"))return null;
  foreach(var ext in new[]{".mp4",".webm"}){
   var local=Load(Path.Combine(folder,"Scenes",id+ext),0);
   if(local!=null){local.key="render-"+id+"-"+local.key;local.name="本地场景";return local;}
  }
  return null;
 }
 internal bool IsMovie(){return kind=="mp4"||kind=="webm";}
 internal bool Intact(){
  try{
   if(!Safe(file))return false;
   var f=new FileInfo(file);
   return f.Length==bytes&&f.LastWriteTimeUtc.Ticks==stamp;
  }catch{return false;}
 }
 internal static Wall Workshop(string path){
  if(String.IsNullOrEmpty(path)||path.Length>520||path.Contains(".."))return null;
  path=path.Replace('/','\\');
  if(!Regex.IsMatch(path,@"^[A-Za-z]:\\(?:[^:\\]+\\)*steamapps\\workshop\\content\\431960\\[0-9]{6,12}\\[^:\\]+$",RegexOptions.IgnoreCase))return null;
  string dir=Path.GetDirectoryName(path);
  string id=Path.GetFileName(dir);
  string ext=Path.GetExtension(path).ToLowerInvariant();
  bool scene=ext==".pkg"||ext==".json"||ext==".html"||ext==".htm";
  if(scene){
   var local=SceneCache(Folder,id);
   if(local!=null)return local;
  }
  Wall cover=null;
  foreach(string suffix in new[]{".jpg",".jpeg",".png",".gif"}){
   cover=Load(Path.Combine(dir,"preview"+suffix),0);
   if(cover!=null)break;
  }
  var loaded=String.Equals(Path.GetFileNameWithoutExtension(path),"preview",StringComparison.OrdinalIgnoreCase)?null:Load(path,0,cover);
  if(loaded!=null){loaded.key="workshop-"+id+"-"+loaded.key;return loaded;}
  if(cover!=null){
   cover.name="工坊预览";cover.key="preview-"+id+"-"+cover.key;
   if(cover.small)return null;
  }
  return cover;
 }
}
