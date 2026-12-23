@echo off
setlocal
cd /d "%~dp0"
where py >nul 2>nul
if %errorlevel%==0 (
  py -3 "%~dp0mascot.py" --stop
  exit /b %errorlevel%
)
python "%~dp0mascot.py" --stop
