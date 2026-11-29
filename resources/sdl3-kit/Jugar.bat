@echo off
rem Compila el juego con el SDL3 que viene en la carpeta sdl3\ y lo abre (Windows). Doble clic.
setlocal EnableDelayedExpansion
cd /d "%~dp0"

rem El compilador de C: el que esté en el PATH o el de MSYS2, Code::Blocks o ZinjaI.
where gcc >nul 2>nul && goto compilar
for %%D in ("C:\msys64\ucrt64\bin" "C:\msys64\mingw64\bin" "%ProgramFiles%\CodeBlocks\MinGW\bin" "%ProgramFiles(x86)%\CodeBlocks\MinGW\bin" "%ProgramFiles%\ZinjaI\mingw64\bin" "%ProgramFiles(x86)%\ZinjaI\mingw64\bin" "%ProgramFiles%\ZinjaI\MinGW\bin" "%ProgramFiles(x86)%\ZinjaI\MinGW\bin" "C:\ZinjaI\MinGW\bin") do (
    if exist "%%~D\gcc.exe" (
        set "PATH=%%~D;!PATH!"
        goto compilar
    )
)
echo No encontre el compilador de C (gcc).
echo Instala uno como en la Clase 0 del curso de C: MSYS2 (UCRT64), Code::Blocks (mingw-setup) o ZinjaI.
echo Con MSYS2, en la terminal MSYS2 UCRT64: pacman -S mingw-w64-ucrt-x86_64-gcc
goto error

:compilar
for /f "delims=" %%M in ('gcc -dumpmachine') do set "MAQUINA=%%M"
echo !MAQUINA! | find "x86_64" >nul || (
    echo Tu gcc es de 32 bits ^(!MAQUINA!^) y el SDL3 de esta carpeta es de 64 bits.
    echo Instala MSYS2 ^(UCRT64^) o Code::Blocks con mingw de 64 bits.
    goto error
)

set "FUENTES="
for %%F in (*.c) do set FUENTES=!FUENTES! "%%F"
echo Compilando...
gcc -std=c11 -Wall -Wextra !FUENTES! -o juego.exe -Isdl3\include -Lsdl3\lib -lSDL3_image -lSDL3_ttf -lSDL3_mixer -lSDL3_net -lSDL3
if errorlevel 1 (
    echo.
    echo No compilo: arriba dice en que linea esta el error.
    goto error
)

rem Las .dll de SDL3 tienen que estar al lado del juego.
copy /y sdl3\bin\*.dll . >nul
echo Abriendo el juego...
juego.exe %*
if errorlevel 1 (
    echo.
    echo El juego termino con un error.
    goto error
)
exit /b 0

:error
echo.
pause
exit /b 1
