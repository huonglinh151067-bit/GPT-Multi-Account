using System;
using System.Diagnostics;
using System.IO;
using System.Security.Cryptography;

// Console shim for the read-only Wallpaper Engine command. Never execute a
// path supplied by the wallpaper, the web view, a config file, or the PATH.
internal static class WallpaperConsole {
    // Wallpaper Engine 2.9.0.23 x64, Skutta Software GmbH, Authenticode verified.
    const string Digest = "540AB921620622631BCA3A12159321609AD48B2FC3D198E95E1FCFDC61324952";
    static int Main(string[] args){
        if(args.Length!=0)return 1;
        using(var self=Process.GetCurrentProcess())
        foreach(var app in Process.GetProcessesByName("wallpaper64"))using(app){
            try{
                if(app.SessionId!=self.SessionId||app.HasExited)continue;
                string exe=app.MainModule.FileName;
                if(!Path.GetFileName(exe).Equals("wallpaper64.exe",StringComparison.OrdinalIgnoreCase)||exe.StartsWith(@"\\"))continue;
                using(var file=File.Open(exe,FileMode.Open,FileAccess.Read,FileShare.Read))
                using(var hash=SHA256.Create()){
                    if(BitConverter.ToString(hash.ComputeHash(file)).Replace("-","")!=Digest||app.HasExited)continue;
                    var start=new ProcessStartInfo(exe,"-control getWallpaper -monitor 0"){
                        UseShellExecute=false,WorkingDirectory=Path.GetDirectoryName(exe)
                    };
                    using(var p=Process.Start(start))return p.WaitForExit(2800)?p.ExitCode:3;
                }
            }catch{}
        }
        return 2;
    }
}
