@echo off
setlocal EnableExtensions
rem Script-only Maven Wrapper for HuertoHogar. Requires JDK 21 and Windows PowerShell.
set "BASE_DIR=%~dp0"
set "PROPERTIES=%BASE_DIR%.mvn\wrapper\maven-wrapper.properties"
if not exist "%PROPERTIES%" (
  echo No se encontro %PROPERTIES%
  exit /b 1
)
for /f "usebackq delims=" %%U in (`powershell -NoProfile -Command "(Get-Content -Raw '%PROPERTIES%' | ConvertFrom-StringData).distributionUrl"`) do set "MAVEN_URL=%%U"
if not defined MAVEN_URL (
  echo No se pudo leer distributionUrl en maven-wrapper.properties
  exit /b 1
)
for %%F in ("%MAVEN_URL%") do set "MAVEN_ARCHIVE=%%~nxF"
set "DIST_DIR=%MAVEN_ARCHIVE:-bin.zip=%"
if not defined MAVEN_USER_HOME set "MAVEN_USER_HOME=%USERPROFILE%\.m2"
set "MAVEN_HOME=%MAVEN_USER_HOME%\wrapper\dists\%DIST_DIR%"
set "MVN=%MAVEN_HOME%\bin\mvn.cmd"
if not exist "%MVN%" (
  echo Descargando Apache Maven desde %MAVEN_URL%
  if not exist "%MAVEN_HOME%" mkdir "%MAVEN_HOME%"
  powershell -NoProfile -ExecutionPolicy Bypass -Command "$ErrorActionPreference='Stop'; $tmp=Join-Path $env:TEMP ('huertohogar-maven-' + [guid]::NewGuid()); New-Item -ItemType Directory -Path $tmp | Out-Null; try { $zip=Join-Path $tmp 'maven.zip'; Invoke-WebRequest -Uri '%MAVEN_URL%' -OutFile $zip; Expand-Archive -LiteralPath $zip -DestinationPath $tmp -Force; $source=Join-Path $tmp '%DIST_DIR%'; if (!(Test-Path (Join-Path $source 'bin\mvn.cmd'))) { throw 'La distribución no contiene bin\mvn.cmd' }; if (Test-Path '%MAVEN_HOME%') { Remove-Item '%MAVEN_HOME%' -Recurse -Force }; Move-Item -LiteralPath $source -Destination '%MAVEN_HOME%' } finally { if (Test-Path $tmp) { Remove-Item $tmp -Recurse -Force } }"
  if errorlevel 1 exit /b 1
)
call "%MVN%" -f "%BASE_DIR%pom.xml" %*
exit /b %ERRORLEVEL%
