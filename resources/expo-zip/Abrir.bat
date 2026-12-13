@echo off
rem Abre tu app de React Native para verla en tu celular con Expo Go (Windows). Doble clic.
rem La primera vez instala lo que hace falta (npm install, con internet); despues abre Expo (npm run abrir).
setlocal
cd /d "%~dp0"

where node >nul 2>nul || goto sin_node
for /f "tokens=1 delims=v." %%V in ('node -v') do set "MAYOR=%%V"
if %MAYOR% LSS 22 (
    echo Tu Node.js es muy viejo ^(version %MAYOR%^): hace falta la 22 o una mas nueva.
    echo Baja la version LTS de https://nodejs.org e instalala encima.
    goto error
)

if not exist node_modules (
    echo Instalando Expo, React Native y lo demas ^(la primera vez tarda unos minutos y necesita internet^)...
    call npm install
    if errorlevel 1 (
        echo.
        echo No se pudo instalar: revisa la conexion a internet y volve a abrir Abrir.bat.
        goto error
    )
)

echo.
echo Abriendo... ^(para cerrarlo, Ctrl+C en esta ventana o cerrala^)
call npm run abrir
exit /b 0

:sin_node
echo Falta Node.js.
echo 1. Bajalo de https://nodejs.org ^(la version LTS, el instalador .msi^).
echo 2. Instalalo con todo lo que viene marcado ^(Siguiente, Siguiente^).
echo 3. Cerra esta ventana y volve a hacer doble clic en Abrir.bat.

:error
echo.
pause
exit /b 1
