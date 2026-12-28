@echo off
rem Importa o arquivo do Business Benefits Finder (pasta data\raw) e gera data\processed\programs.json.
rem Rode o setup.bat antes, pelo menos uma vez.
cd /d "%~dp0"

if not exist ".venv\Scripts\python.exe" (
  echo Ainda nao existe o ambiente virtual. Rode o setup.bat primeiro.
  pause
  exit /b 1
)

echo Conferindo as dependencias ...
".venv\Scripts\python.exe" -m pip install -r backend\requirements.txt --quiet

echo.
echo Importando os programas ...
cd backend
"..\.venv\Scripts\python.exe" -m data_import
echo.
pause
