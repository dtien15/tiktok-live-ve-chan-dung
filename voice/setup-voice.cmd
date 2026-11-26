@echo off
rem Cai giong noi VieNeu-TTS cho co hoa si vao voice\.venv (chi chay lan dau).
rem Can Python 3.10+. Khong co Python thi game van chay, chi khong co giong noi.
setlocal EnableExtensions
set "HERE=%~dp0"
set "VENV=%HERE%.venv"
set "PY="

py -3 -c "import sys;sys.exit(0 if sys.version_info>=(3,10) else 1)" >nul 2>&1
if not errorlevel 1 set "PY=py -3"
if not defined PY (
  python -c "import sys;sys.exit(0 if sys.version_info>=(3,10) else 1)" >nul 2>&1
  if not errorlevel 1 set "PY=python"
)
if not defined PY (
  echo [Giong noi] Chua co Python 3.10+ nen co hoa si chua noi duoc. Game van chay binh thuong.
  echo Muon co giong: cai Python tai https://www.python.org ^(tick "Add python.exe to PATH"^) roi chay lai start-game.cmd.
  timeout /t 5 >nul
  exit /b 0
)

echo Dang cai giong noi lan dau ^(tai khoang 1,5 GB, mat 5-15 phut tuy mang^)...
if exist "%VENV%" rmdir /s /q "%VENV%"
%PY% -m venv "%VENV%"
if errorlevel 1 goto :fail
"%VENV%\Scripts\python.exe" -m pip install --quiet --disable-pip-version-check vieneu
if errorlevel 1 goto :fail

echo Dang tai giong Truc Ly...
set "PYTHONUTF8=1"
set "PYTHONIOENCODING=utf-8"
set "HF_HUB_DISABLE_SYMLINKS_WARNING=1"
"%VENV%\Scripts\python.exe" -c "from vieneu import Vieneu; Vieneu().infer(text='Xin chào', voice='Trúc Ly')" >nul 2>&1
if errorlevel 1 goto :fail

echo ok> "%VENV%\ready.txt"
echo Da cai xong giong noi.
exit /b 0

:fail
echo [Giong noi] Cai that bai ^(thuong do mang^). Game van chay, chi khong co giong noi.
echo Chay lai start-game.cmd de thu cai lai.
if exist "%VENV%" rmdir /s /q "%VENV%"
timeout /t 8 >nul
exit /b 0
