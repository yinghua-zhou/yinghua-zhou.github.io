@echo off
setlocal
cd /d "%~dp0"
"%SystemRoot%\System32\WindowsPowerShell\v1.0\powershell.exe" -NoLogo -NoProfile -ExecutionPolicy Bypass -File "%~dp0publish.ps1"
set "publish_exit=%errorlevel%"
echo.
pause
exit /b %publish_exit%
