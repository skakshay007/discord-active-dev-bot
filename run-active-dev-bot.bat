@echo off
title Discord Official Active Developer Badge Bot
set "PATH=C:\Node\node-v24.19.0-win-x64;%PATH%"
node --dns-result-order=ipv4first --no-network-family-autoselection "%~dp0bot.mjs"
echo.
pause
