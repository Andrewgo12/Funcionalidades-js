@echo off
echo ========================================
echo   PROCESADOR DE ARCHIVOS MASIVOS
echo ========================================
echo.

echo Instalando dependencias...
call npm install

echo.
echo Ejecutando tests...
node tests.js

echo.
echo Iniciando servidor...
echo Abrir navegador en: http://localhost:3004
echo Presiona Ctrl+C para detener el servidor
echo.

node servidor.js

pause