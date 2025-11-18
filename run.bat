@echo off
REM Run the Polyclinic Management System

REM Initialize database if it doesn't exist
if not exist "database\polyclinic.db" (
    echo Initializing database...
    sqlite3 database\polyclinic.db < database\schema_sqlite.sql
    echo Database initialized!
)

REM Run the application
echo Starting Polyclinic Management System...
echo.
java -cp "bin;lib/*" com.polyclinic.PolyclinicApp
