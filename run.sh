# Run the Polyclinic Management System

# Initialize database if it doesn't exist
if [ ! -f "database/polyclinic.db" ]; then
    echo "Initializing database..."
    sqlite3 database/polyclinic.db < database/schema_sqlite.sql
    echo "Database initialized!"
fi

# Run the application
echo "Starting Polyclinic Management System..."
echo ""
java -cp "bin:lib/*" com.polyclinic.PolyclinicApp
