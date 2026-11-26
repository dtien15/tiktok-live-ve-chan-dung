@echo off
setlocal EnableExtensions
chcp 65001 >nul
title Ve Chan Dung Online
cd /d "%~dp0"

where node >nul 2>&1
if errorlevel 1 (
  echo [LOI] Chua cai Node.js 20 tro len.
  echo Tai tai https://nodejs.org ^(ban LTS^), cai xong roi chay lai start-game.cmd.
  pause
  exit /b 1
)

if not exist "node_modules\express\package.json" (
  echo Dang cai thu vien lan dau, cho chut nhe...
  call npm ci --no-audit --no-fund --loglevel=error
  if errorlevel 1 (
    echo [LOI] Cai thu vien that bai. Kiem tra mang roi chay lai start-game.cmd.
    pause
    exit /b 1
  )
)

if not exist "voice\.venv\ready.txt" call "voice\setup-voice.cmd"

cls
node server.js --open
pause
