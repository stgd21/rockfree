@echo off
cd /d "%~dp0"
start "Fretlab" http://127.0.0.1:4173
node serve.mjs
pause
