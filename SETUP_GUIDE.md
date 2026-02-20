# Poliklinika Management System — Setup Guide

Complete guide for setting up the project from scratch on a new machine.

---

## Table of Contents

1. [Prerequisites](#1-prerequisites)
2. [Install Java 21+ (JDK)](#2-install-java-21-jdk)
3. [Install Apache Maven](#3-install-apache-maven)
4. [Install MySQL](#4-install-mysql)
5. [Set Up the Database](#5-set-up-the-database)
6. [Clone the Repository](#6-clone-the-repository)
7. [Configure the Application](#7-configure-the-application)
8. [Build & Run](#8-build--run)
9. [Access the Application](#9-access-the-application)
10. [Project Structure](#10-project-structure)
11. [Default Credentials](#11-default-credentials)
12. [MySQL Workbench (Optional)](#12-mysql-workbench-optional)
13. [Troubleshooting](#13-troubleshooting)

---

## 1. Prerequisites

| Tool       | Minimum Version | Purpose                         |
|------------|----------------|---------------------------------|
| **Java JDK** | 21+            | Compile & run the backend       |
| **Maven**    | 3.8+           | Build system + dependency mgmt  |
| **MySQL**    | 8.0+ (9.x recommended) | Production database       |
| **Git**      | any            | Clone the repo                  |

> **Note:** Node.js is **not** required — the Maven build downloads it automatically via `frontend-maven-plugin`.

---

## 2. Install Java 21+ (JDK)

### macOS (Homebrew)
```bash
brew install openjdk@21
```
After install, add to your shell profile (`~/.zshrc` or `~/.bash_profile`):
```bash
export JAVA_HOME=$(/usr/libexec/java_home -v 21)
export PATH="$JAVA_HOME/bin:$PATH"
```
Reload: `source ~/.zshrc`

### Windows
1. Download from [Adoptium (Eclipse Temurin)](https://adoptium.net/) — choose JDK 21.
2. Run the installer, check **"Set JAVA_HOME"** during installation.
3. Verify: open Command Prompt → `java --version`

### Linux (Ubuntu/Debian)
```bash
sudo apt update
sudo apt install openjdk-21-jdk
```

### Verify
```bash
java --version
# Expected: openjdk 21.x.x or higher
```

---

## 3. Install Apache Maven

### macOS (Homebrew)
```bash
brew install maven
```

### Windows
1. Download from [https://maven.apache.org/download.cgi](https://maven.apache.org/download.cgi)
2. Extract to `C:\maven`
3. Add `C:\maven\bin` to the system `PATH` environment variable
4. Set `MAVEN_HOME=C:\maven`

### Linux (Ubuntu/Debian)
```bash
sudo apt install maven
```

### Verify
```bash
mvn --version
# Expected: Apache Maven 3.8+ or higher
```

---

## 4. Install MySQL

### macOS (Homebrew)
```bash
brew install mysql
brew services start mysql
```

### Windows
1. Download **MySQL Installer** from [https://dev.mysql.com/downloads/installer/](https://dev.mysql.com/downloads/installer/)
2. Choose **"Developer Default"** setup type
3. During configuration:
   - Set **root password** (or leave empty for local dev — see step 7)
   - Enable **"Start MySQL Server at System Startup"**
4. Complete the installation

### Linux (Ubuntu/Debian)
```bash
sudo apt update
sudo apt install mysql-server
sudo systemctl start mysql
sudo systemctl enable mysql
```

### Verify
```bash
mysql --version
# Expected: mysql Ver 8.x or 9.x

# Test connection:
mysql -u root -p
# (press Enter if no password set)
mysql> SELECT VERSION();
mysql> exit;
```

---

## 5. Set Up the Database

Connect to MySQL as root and run these commands:

```bash
mysql -u root
```

```sql
-- Create the database
CREATE DATABASE IF NOT EXISTS poliklinika
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

-- Verify
SHOW DATABASES;

-- Exit
exit;
```

### Import the Schema & Sample Data

From the **project root directory**, run:

```bash
mysql -u root poliklinika < database/schema_mysql.sql
```

This creates all 5 tables and inserts sample data:
- **users** — 2 default users (admin, receptionist)
- **doctors** — 4 sample doctors
- **patients** — 3 sample patients
- **appointments** — empty, ready for use
- **medical_records** — empty, ready for use

### Verify Tables

```bash
mysql -u root poliklinika -e "SHOW TABLES;"
```

Expected output:
```
+------------------------+
| Tables_in_poliklinika  |
+------------------------+
| appointments           |
| doctors                |
| medical_records        |
| patients               |
| users                  |
+------------------------+
```

---

## 6. Clone the Repository

```bash
git clone https://github.com/JoeHuboten/Poliklinika.git
cd Poliklinika
```

---

## 7. Configure the Application

Edit `src/main/resources/config.properties`:

```properties
# Database Configuration
database.type=mysql

# MySQL Connection
mysql.db.url=jdbc:mysql://localhost:3306/poliklinika?useSSL=false&serverTimezone=UTC&allowPublicKeyRetrieval=true
mysql.db.username=root
mysql.db.password=
mysql.db.driver=com.mysql.cj.jdbc.Driver
```

**If you set a MySQL root password**, update the `mysql.db.password` line:
```properties
mysql.db.password=YOUR_PASSWORD_HERE
```

> The file at `bin/config.properties` is a copy — make sure both match or just edit `src/main/resources/config.properties`.

---

## 8. Build & Run

### Build the Project

```bash
mvn clean package -DskipTests
```

This will:
1. Download Node.js v22.14.0 automatically (via `frontend-maven-plugin`)
2. Install npm dependencies for the React frontend
3. Build the React frontend
4. Compile all Java source code
5. Package everything into `target/poliklinika.war`

> **First build may take a few minutes** while Maven downloads all dependencies.

### Run with Embedded Tomcat

```bash
mvn tomcat7:run
```

The server starts on **port 8080**. You'll see output like:
```
[INFO] Running war on http://localhost:8080/poliklinika
```

### Stop the Server

Press `Ctrl+C` in the terminal.

---

## 9. Access the Application

| Page                  | URL                                                  |
|-----------------------|------------------------------------------------------|
| **Landing Page**      | http://localhost:8080/poliklinika/                    |
| **Login**             | http://localhost:8080/poliklinika/login.html          |
| **Admin Dashboard**   | http://localhost:8080/poliklinika/dashboard.html      |
| **Patient Management**| http://localhost:8080/poliklinika/patients.html       |
| **Doctor Management** | http://localhost:8080/poliklinika/doctors.html        |
| **Appointments**      | http://localhost:8080/poliklinika/appointments.html   |

### REST API Endpoints

| Method | Endpoint                        | Description          |
|--------|---------------------------------|----------------------|
| POST   | `/poliklinika/api/auth/login`   | Login                |
| POST   | `/poliklinika/api/auth/logout`  | Logout               |
| GET    | `/poliklinika/api/doctors`      | List all doctors     |
| POST   | `/poliklinika/api/doctors`      | Create doctor        |
| PUT    | `/poliklinika/api/doctors/{id}` | Update doctor        |
| DELETE | `/poliklinika/api/doctors/{id}` | Delete doctor        |
| GET    | `/poliklinika/api/patients`     | List all patients    |
| POST   | `/poliklinika/api/patients`     | Create patient       |
| PUT    | `/poliklinika/api/patients/{id}`| Update patient       |
| DELETE | `/poliklinika/api/patients/{id}`| Delete patient       |
| GET    | `/poliklinika/api/appointments` | List appointments    |
| POST   | `/poliklinika/api/appointments` | Create appointment   |
| PUT    | `/poliklinika/api/appointments/{id}` | Update appointment |
| DELETE | `/poliklinika/api/appointments/{id}` | Delete appointment |

---

## 10. Project Structure

```
poliklinika/
├── database/
│   ├── schema_mysql.sql          # MySQL schema + sample data
│   └── schema_sqlite.sql         # SQLite schema (legacy)
├── frontend/                     # React frontend (Vite + TypeScript)
│   ├── src/
│   ├── package.json
│   └── vite.config.ts
├── src/main/
│   ├── java/com/polyclinic/
│   │   ├── dao/                  # Data Access Objects
│   │   │   └── impl/             # MySQL DAO implementations
│   │   ├── model/                # Java model classes
│   │   ├── service/              # Business logic services
│   │   ├── servlet/              # REST API servlets
│   │   └── util/                 # Utilities (GsonFactory, etc.)
│   ├── resources/
│   │   └── config.properties     # DB connection config
│   └── webapp/
│       ├── *.html                # Frontend HTML pages
│       ├── css/                  # Stylesheets
│       ├── js/                   # Frontend JavaScript
│       │   ├── common.js         # Shared API functions
│       │   ├── login.js          # Login logic
│       │   ├── patients.js       # Patient CRUD
│       │   ├── appointments.js   # Appointment CRUD
│       │   └── dashboard.js      # Dashboard
│       └── WEB-INF/
│           └── web.xml           # Servlet mappings
├── pom.xml                       # Maven build config
└── SETUP_GUIDE.md                # This file
```

---

## 11. Default Credentials

| Username       | Password     | Role          |
|---------------|-------------|---------------|
| `admin`       | `admin123`  | ADMIN         |
| `receptionist`| `recept123` | RECEPTIONIST  |

> **Important:** Change these passwords in a production environment.

---

## 12. MySQL Workbench (Optional)

To visually inspect the database:

1. Download [MySQL Workbench](https://dev.mysql.com/downloads/workbench/)
2. Create a new connection:
   - **Hostname:** `localhost`
   - **Port:** `3306`
   - **Username:** `root`
   - **Password:** *(empty or your password)*
3. Click **"Test Connection"** → **OK**
4. Open the connection, select the `poliklinika` schema
5. To view the ER diagram: **Database → Reverse Engineer** → follow the wizard

---

## 13. Troubleshooting

### "Access denied" when connecting to MySQL
```bash
# Reset root password (macOS):
mysql -u root
ALTER USER 'root'@'localhost' IDENTIFIED WITH mysql_native_password BY '';
FLUSH PRIVILEGES;
```

### Port 8080 already in use
```bash
# Find what's using the port:
lsof -i :8080
# Kill it:
kill -9 <PID>
# Or change port in pom.xml (tomcat7-maven-plugin → <port>)
```

### "ClassFormatException: module-info.class" warnings
These are **harmless**. They come from Java 9+ module descriptors in dependency JARs when running on Tomcat 7. The application works correctly despite these warnings.

### Build fails at frontend step
If the React frontend build fails, you can skip it temporarily:
```bash
mvn clean package -DskipTests -pl !frontend
```
Or delete the `frontend/node_modules` folder and rebuild:
```bash
rm -rf frontend/node_modules frontend/node
mvn clean package -DskipTests
```

### MySQL service not starting (macOS)
```bash
brew services restart mysql
# Check status:
brew services list | grep mysql
```

### MySQL service not starting (Linux)
```bash
sudo systemctl restart mysql
sudo systemctl status mysql
```

---

## Quick Start (TL;DR)

```bash
# 1. Install prerequisites
brew install openjdk@21 maven mysql    # macOS
# or use apt/chocolatey for Linux/Windows

# 2. Start MySQL
brew services start mysql

# 3. Create database & import schema
mysql -u root -e "CREATE DATABASE IF NOT EXISTS poliklinika CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;"
mysql -u root poliklinika < database/schema_mysql.sql

# 4. Clone & run
git clone https://github.com/JoeHuboten/Poliklinika.git
cd Poliklinika
mvn clean tomcat7:run

# 5. Open browser
open http://localhost:8080/poliklinika/login.html
# Login: admin / admin123
```

---

*Last updated: February 2025*
