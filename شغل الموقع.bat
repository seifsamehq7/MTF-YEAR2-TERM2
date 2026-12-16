@echo off
chcp 65001 >nul
title Seven Days Study
cd /d "%~dp0"
where node >nul 2>nul || (echo Node.js is not installed. & pause & exit /b 1)
echo Keep this window open while you study.
node scripts\serve.mjs --open
if errorlevel 1 pause
