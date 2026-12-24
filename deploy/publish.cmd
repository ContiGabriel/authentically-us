@echo off
setlocal
node --version >nul 2>&1
if errorlevel 1 (
    if defined NVM_HOME (
        for /d %%D in ("%NVM_HOME%\installs\v26.*") do if exist "%%D\node.exe" set "PATH=%%D;%PATH%"
    )
)
node "%~dp0publish.mjs" %*
exit /b %errorlevel%
