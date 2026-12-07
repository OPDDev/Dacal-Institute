@echo off
setlocal EnableDelayedExpansion
cd /d "%~dp0"
set PY=

rem 1) Python launcher (installed by the python.org installer)
where py >nul 2>nul
if not errorlevel 1 (
  py -3 --version >nul 2>nul
  if not errorlevel 1 set PY=py -3
)

rem 2) python.exe found in PATH (ignores the Microsoft Store shortcut)
if not defined PY (
  for /f "delims=" %%P in ('where python 2^>nul') do (
    echo "%%P" | find /i "WindowsApps" >nul
    if errorlevel 1 if not defined PY set PY="%%P"
  )
)

rem 3) Default install folders of the current Windows user, newest version last
if not defined PY (
  for %%R in ("%LOCALAPPDATA%\Programs\Python" "%ProgramFiles%") do (
    if exist "%%~R\" (
      for /f "delims=" %%D in ('dir /b /ad /o:d "%%~R\Python*" 2^>nul') do (
        if exist "%%~R\%%D\python.exe" set PY="%%~R\%%D\python.exe"
      )
    )
  )
)

if not defined PY (
  echo Python nao encontrado. Instale em https://www.python.org/downloads/
  echo e marque a opcao "Add python.exe to PATH".
  pause
  exit /b 1
)

echo Usando Python: %PY%
%PY% Run_Localhost.py

pause
