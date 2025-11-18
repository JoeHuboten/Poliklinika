# Build script for compiling and running the application

# Create bin directory if it doesn't exist
mkdir -p bin

# Download SQLite JDBC driver if not present
if [ ! -f "lib/sqlite-jdbc-3.42.0.0.jar" ]; then
    echo "Downloading SQLite JDBC driver..."
    mkdir -p lib
    curl -L https://repo1.maven.org/maven2/org/xerial/sqlite-jdbc/3.42.0.0/sqlite-jdbc-3.42.0.0.jar -o lib/sqlite-jdbc-3.42.0.0.jar
fi

# Compile Java files
echo "Compiling Java files..."
find src/main/java -name "*.java" > sources.txt
javac -cp "lib/*" -d bin @sources.txt
rm sources.txt

if [ $? -eq 0 ]; then
    echo "Compilation successful!"
    echo ""
    echo "To run the application:"
    echo "java -cp 'bin:lib/*' com.polyclinic.PolyclinicApp"
    echo ""
    echo "Or run: sh run.sh"
else
    echo "Compilation failed!"
    exit 1
fi
