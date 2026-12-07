@echo off
title English Arcade - server (tutup jendela ini untuk berhenti)
cd /d "%~dp0"
echo.
echo   ENGLISH ARCADE: Home + 10 game
echo   Buka di browser:  http://localhost:8700
echo   (Jangan buka alamat http://[::]:8700 - itu tidak bisa dibuka di Windows.)
echo   Tutup jendela ini untuk menghentikan server.
echo.
start "" http://localhost:8700
where python >nul 2>nul
if %errorlevel%==0 (
  python -m http.server 8700 --bind 127.0.0.1
) else (
  py -m http.server 8700 --bind 127.0.0.1
)
pause
