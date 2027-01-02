@echo off
rem Cria o ambiente virtual do Maple Seed, instala as dependencias e roda os testes.
rem Pode rodar quantas vezes quiser: se o ambiente ja existir, ele so atualiza e testa.
cd /d "%~dp0"

where py >nul 2>nul
if %errorlevel%==0 (set PY=py -3) else (set PY=python)

%PY% --version >nul 2>nul
if not %errorlevel%==0 (
  echo.
  echo Nao encontrei o Python. Instale o "Python install manager" pela Microsoft Store
  echo ou em https://www.python.org/downloads/ . Depois abra um terminal, digite python
  echo e responda Y as perguntas, inclusive a de adicionar ao PATH.
  pause
  exit /b 1
)

if not exist ".venv\Scripts\python.exe" (
  echo Criando o ambiente virtual em .venv ...
  %PY% -m venv .venv
)

echo Instalando as dependencias ...
".venv\Scripts\python.exe" -m pip install --upgrade pip --quiet
".venv\Scripts\python.exe" -m pip install -r backend\requirements.txt --quiet

echo.
echo Rodando os testes do back end ...
cd backend
"..\.venv\Scripts\python.exe" -m pytest

echo.
where npm >nul 2>nul
if not %errorlevel%==0 (
  echo Nao encontrei o Node.js. Instale a versao LTS em https://nodejs.org/en/download ,
  echo feche o VS Code por completo e rode este arquivo de novo.
  pause
  exit /b 1
)

echo Instalando as bibliotecas do front end ...
cd /d "%~dp0frontend"
call npm install --no-fund --no-audit

echo.
echo Rodando os testes do front end ...
call npm test

echo.
echo Pronto. Se os dois conjuntos de testes (o do Python e o do front end) mostraram
echo "passed" e nenhum "failed", o ambiente esta funcionando.
pause
