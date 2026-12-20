@echo off
setlocal
if "%~1"=="" (
    python "%~dp0showcase.py"
) else (
    python "%~dp0showcase.py" "%~f1"
    if not errorlevel 1 echo Saved locally. Review and deploy the site to publish.
    pause
    exit /b
)
if errorlevel 1 pause
