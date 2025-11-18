@echo off
REM Build script for Windows

REM Create bin directory if it doesn't exist
if not exist bin mkdir bin

REM Download SQLite JDBC driver if not present
if not exist "lib\sqlite-jdbc-3.42.0.0.jar" (
    echo Downloading SQLite JDBC driver...
    if not exist lib mkdir lib
    curl -L https://repo1.maven.org/maven2/org/xerial/sqlite-jdbc/3.42.0.0/sqlite-jdbc-3.42.0.0.jar -o lib\sqlite-jdbc-3.42.0.0.jar
)

REM Compile Java files
echo Compiling Java files...
dir /s /B src\main\java\*.java > sources.txt
javac -cp "lib/*" -d bin @sources.txt
del sources.txt

if %ERRORLEVEL% EQU 0 (
    echo Compilation successful!
    echo.
    echo To run the application:
    echo java -cp "bin;lib/*" com.polyclinic.PolyclinicApp
    echo.
    echo Or run: run.bat
) else (
    echo Compilation failed!
    exit /b 1
)
