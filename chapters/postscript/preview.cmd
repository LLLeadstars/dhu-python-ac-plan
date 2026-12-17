@echo off
setlocal
cd /d "%~dp0"
set "PYTHONUTF8=1"
set "PATH=%PATH%;C:\msys64\mingw64\bin;%USERPROFILE%\.cache\codex-runtimes\codex-primary-runtime\dependencies\python"
python "..\..\template\build.py" --source "PAP-Postscript.md" --watch
if errorlevel 1 pause
