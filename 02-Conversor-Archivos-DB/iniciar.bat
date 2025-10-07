@echo off
echo ========================================
echo      CONVERSOR DE ARCHIVOS
echo ========================================
echo.

echo Instalando dependencias...
call npm install

echo.
echo Ejecutando tests...
node tests.js

echo.
echo Ejecutando ejemplos...
node ejemplos.js

echo.
echo Iniciando servidor...
echo Abrir navegador en: http://localhost:3001
echo Presiona Ctrl+C para detener el servidor
echo.

node servidor.js

pause