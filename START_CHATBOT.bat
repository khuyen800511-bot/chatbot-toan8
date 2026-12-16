@echo off
title Chatbot Gia Su Toan 8 - Ket Noi Tri Thuc
set PATH=%LOCALAPPDATA%\Programs\nodejs;%PATH%
cd /d "%~dp0"
echo Dang khoi dong Chatbot Toan 8 KNTT tai http://localhost:3000 ...
start "" "http://localhost:3000"
node server.js
pause
