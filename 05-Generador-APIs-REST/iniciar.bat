@echo off
echo ========================================
echo      GENERADOR DE APIs REST
echo ========================================
echo.

echo Instalando dependencias...
call npm install

echo.
echo Ejecutando tests...
node tests.js

echo.
echo Iniciando servidor...
echo Abrir navegador en: http://localhost:3005
echo Documentacion Swagger: http://localhost:3005/docs
echo Presiona Ctrl+C para detener el servidor
echo.

node servidor.js

pause