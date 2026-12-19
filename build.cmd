@echo off
setlocal
cd /d "%~dp0" || exit /b 1
set "FX=%SystemRoot%\Microsoft.NET\Framework64\v4.0.30319"
if not exist "%FX%\csc.exe" (
  echo Missing x64 .NET Framework compiler.
  exit /b 1
)
if not exist "build" mkdir "build"
set "output=build\GPTLinkDesk.exe"
set "additional="
set "adapter=build\WallpaperConsole.exe"
set "flags=/target:winexe /main:LinkDesk.Desk /win32icon:src\logo.ico"
if /i "%~1"=="test" (
  set "output=build\Checks.exe"
  set "adapter=build\ChecksHelper.exe"
    set "additional=tests\Checks.cs tests\SyncChecks.cs tests\GlassChecks.cs"
  set "flags=/target:exe /main:Checks"
)
if exist "%output%" (
  echo Output already exists. Move the old build aside before rebuilding.
  exit /b 1
)
if exist "%adapter%" (
  echo Existing helper found. Use a clean build directory.
  exit /b 1
) else (
  "%FX%\csc.exe" /nologo /codepage:65001 /target:exe /optimize+ /out:"%adapter%" src\WallpaperConsole.cs
  if errorlevel 1 exit /b 1
)
"%FX%\csc.exe" /nologo /resource:"%adapter%",EngineHelper /codepage:65001 /optimize+ /debug- /r:System.Web.Extensions.dll /r:System.Xaml.dll /r:System.Windows.Forms.dll /r:"%FX%\WPF\WindowsBase.dll" /r:"%FX%\WPF\PresentationCore.dll" /r:"%FX%\WPF\PresentationFramework.dll" %flags% /out:"%output%" src\Profiles.cs src\Usage.cs src\Desk.cs src\Sync.cs src\SyncView.cs %additional% /r:System.Management.dll /r:System.Drawing.dll /r:"%FX%\WPF\UIAutomationClient.dll" /r:"%FX%\WPF\UIAutomationTypes.dll" /r:"%WINDIR%\Microsoft.NET\assembly\GAC_MSIL\System.Management.Automation\v4.0_3.0.0.0__31bf3856ad364e35\System.Management.Automation.dll" /resource:src\Glass\Silk.js,Picker /resource:src\Glass\Silk.css,Glacier src\Glass\*.cs
if errorlevel 1 exit /b 1
if /i "%~1"=="test" if not "%~2"=="compile" (
  "build\Checks.exe"
  if errorlevel 1 exit /b 1
)
echo Built %output%
exit /b 0
