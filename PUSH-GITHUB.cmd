@echo off
setlocal
cd /d "%~dp0"
where git >nul 2>&1
if errorlevel 1 (
  echo Git not found. Install Git for Windows first.
  pause
  exit /b 1
)
powershell.exe -NoLogo -NoProfile -ExecutionPolicy Bypass -File "%~dp0PUSH-GITHUB.ps1"
if errorlevel 1 echo Upload stopped. Send the error screenshot, without passwords or tokens.
pause
