@echo off
title Cape Town Live-Where
cd /d "%~dp0"

rem Make sure Node.js is on PATH even if this window inherited a stale one.
where npm >nul 2>nul
if errorlevel 1 set "PATH=C:\Program Files\nodejs;%USERPROFILE%\.local\node-v22.14.0-win-x64;%PATH%"

rem If the app is already running, just open the browser.
rem (/c: keeps the trailing space literal so :51730 etc. don't match)
netstat -ano | findstr /c:":5173 " | findstr LISTENING >nul
if %errorlevel%==0 (
  echo Already running - opening your browser.
  start "" http://localhost:5173
  exit /b 0
)

echo Starting Cape Town Live-Where...
echo.
echo   Keep this window open while you use the app.
echo   Close this window to stop the app.
echo.

rem Open the browser once the dev server has had a moment to start.
start "" powershell -NoProfile -Command "Start-Sleep 3; Start-Process 'http://localhost:5173'"

npm run dev
pause
