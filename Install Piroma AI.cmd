@echo off
setlocal
title Install Piroma AI
set "HERE=%~dp0"
set "DAT=%~dp0piroma.dat"
set "TARGET=%LOCALAPPDATA%\Programs\Piroma AI"
if not "%~1"=="" set "TARGET=%~1"
set "QUIET=%~1"
set "PS=%SystemRoot%\System32\WindowsPowerShell\v1.0\powershell.exe"
set "TAR=%SystemRoot%\System32\tar.exe"
set "MSG=Extract the whole zip first: right-click it, choose Extract All, then run this again from the new folder."
if not exist "%DAT%" goto fail
set "MSG=The download is damaged or unfinished. Please download the zip again."
"%PS%" -NoProfile -Command "if ((Get-Item -LiteralPath $env:DAT).Length -ne 984386645) { exit 1 }"
if errorlevel 1 goto fail
set "MSG=This needs Windows 10 version 1803 or newer."
if not exist "%TAR%" goto fail
:running
"%PS%" -NoProfile -Command "if (Get-Process 'Piroma AI' -ErrorAction SilentlyContinue | Where-Object { $_.Path -like ($env:TARGET + '\*') }) { exit 1 }"
if not errorlevel 1 goto space
set "MSG=Piroma AI is still open. Close it (and any Piroma error message), then run this again."
if not "%QUIET%"=="" goto fail
echo Piroma AI is still open. Close it, and any Piroma error message, then
pause
goto running
:space
set "MSG=There is not enough free space. Piroma AI needs 1.4 GB."
"%PS%" -NoProfile -Command "$d = New-Object IO.DriveInfo ([IO.Path]::GetPathRoot($env:TARGET)); $old = 0; if (Test-Path -LiteralPath $env:TARGET) { $old = (Get-ChildItem -LiteralPath $env:TARGET -Recurse -File -Force | Measure-Object Length -Sum).Sum }; if ($d.AvailableFreeSpace + $old -lt 1393MB) { exit 1 }"
if errorlevel 1 goto fail
echo Installing Piroma AI. This takes about a minute, please wait...
if not exist "%TARGET%" mkdir "%TARGET%"
set "MSG=The files could not be unpacked. Restart your PC and try again."
"%TAR%" -xf "%DAT%" -C "%TARGET%"
if errorlevel 1 goto fail
echo Checking every file...
set "MSG=Some files did not install. Your antivirus may have blocked them. Try again, or ask for help on Discord: .c6s."
"%PS%" -NoProfile -Command "$bad = 0; foreach ($l in [IO.File]::ReadAllLines($env:TARGET + '\files.txt')) { $s, $f = $l -split '\|', 2; $i = New-Object IO.FileInfo ($env:TARGET + '\' + $f); if (-not $i.Exists -or $i.Length -ne [long]$s) { $bad++; Write-Host ('Missing: ' + $f) } }; if ($bad) { exit 1 }"
if errorlevel 1 goto fail
echo All 207 files are in place.
if not "%QUIET%"=="" exit /b 0
"%PS%" -NoProfile -Command "$w = New-Object -ComObject WScript.Shell; foreach ($d in [Environment]::GetFolderPath('Desktop'), [Environment]::GetFolderPath('Programs')) { $s = $w.CreateShortcut((Join-Path $d 'Piroma AI.lnk')); $s.TargetPath = Join-Path $env:TARGET 'Piroma AI.exe'; $s.WorkingDirectory = $env:TARGET; $s.Save() }"
echo Done. Starting Piroma AI.
start "" "%TARGET%\Piroma AI.exe"
exit /b 0
:fail
echo.
echo Piroma AI was not installed.
echo %MSG%
echo.
if "%QUIET%"=="" pause
exit /b 1
