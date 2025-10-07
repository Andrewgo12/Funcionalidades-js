@echo off
echo ========================================
echo      SERVIDOR NODE.JS EXPRESS
echo ========================================
echo.

echo Instalando dependencias...
call npm install

echo.
echo Ejecutando tests...
node tests.js

echo.
echo Iniciando servidor...
echo Abrir navegador en: http://localhost:3002
echo Presiona Ctrl+C para detener el servidor
echo.

node servidor.js

pause