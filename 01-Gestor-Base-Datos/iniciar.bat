@echo off
echo ========================================
echo    GESTOR DE BASE DE DATOS JSON
echo ========================================
echo.

echo Instalando dependencias...
call npm install

echo.
echo Ejecutando tests...
node tests.js

echo.
echo Iniciando servidor...
echo Abrir navegador en: http://localhost:3000
echo Presiona Ctrl+C para detener el servidor
echo.

node servidor.js

pause