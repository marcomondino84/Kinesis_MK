@echo off
chcp 65001 >nul
title Kinesis MK - Servidor Local
cd /d "%~dp0"

echo ==================================================
echo   Iniciando Kinesis MK...
echo ==================================================
echo.
echo   - Se abrirá automáticamente en tu navegador.
echo   - También vas a ver una dirección "Network" para
echo     abrirla desde tu celular (conectado al mismo Wi-Fi).
echo   - Mantené esta ventana abierta mientras uses la app.
echo.

call npm.cmd run dev -- --host --port 5173 --open
pause
