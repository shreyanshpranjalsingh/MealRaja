@echo off
cd /d "%~dp0"
curl.exe -fsS http://127.0.0.1:8080/api/health >nul 2>nul
if errorlevel 1 (
  start "MealRaja server" /min npm.cmd start
  for /L %%i in (1,1,15) do (
    timeout /t 1 /nobreak >nul
    curl.exe -fsS http://127.0.0.1:8080/api/health >nul 2>nul && goto ready
  )
  echo MealRaja did not start. Check the server window for errors.
  pause
  exit /b 1
)
:ready
setlocal
set "url=http://127.0.0.1:8080/"
for %%B in ("%ProgramFiles%\Google\Chrome\Application\chrome.exe" "%LocalAppData%\Google\Chrome\Application\chrome.exe" "%ProgramFiles(x86)%\Microsoft\Edge\Application\msedge.exe") do (
  if exist "%%~B" (
    start "" /max "%%~B" --new-window --start-maximized "%url%"
    exit /b
  )
)
start "" /max "%url%"
