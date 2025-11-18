# 🏥 Polyclinic Management System

A comprehensive web-based management system for small polyclinics built with Java backend and HTML/CSS/JavaScript frontend.

## 📋 Features

### Core Modules
- **Patient Management**: Register, view, search, and update patient information
- **Doctor Management**: Manage doctor profiles with specialization and schedules
- **Appointment Scheduling**: Book appointments with conflict detection
- **Authentication**: Role-based access control (Admin, Doctor, Receptionist)
- **Dashboard**: Overview of patients, doctors, and appointments
- **Medical Records**: Track diagnoses, prescriptions, and treatment notes (optional)

### Technical Features
- ✅ SQLite database (easy to migrate to MySQL)
- ✅ DAO pattern for data access
- ✅ Service layer for business logic
- ✅ Responsive web interface
- ✅ Client-side validation
- ✅ RESTful architecture ready
- ✅ Modular and maintainable code structure

## 🛠️ Technologies

### Backend
- **Java** (Core Java)
- **JDBC** for database connectivity
- **SQLite** (primary database)
- **MySQL** support (migration ready)

### Frontend
- **HTML5**
- **CSS3** (Flexbox/Grid)
- **JavaScript** (ES6+)

### Database
- **SQLite** (development)
- **MySQL** (production ready)

## 📁 Project Structure

```
poliklinika/
├── src/
│   └── main/
│       ├── java/
│       │   └── com/
│       │       └── polyclinic/
│       │           ├── model/          # POJOs (Patient, Doctor, etc.)
│       │           ├── dao/            # Data Access Objects
│       │           │   └── impl/       # DAO implementations
│       │           ├── service/        # Business logic layer
│       │           ├── util/           # Utilities (DB connection, config)
│       │           └── PolyclinicApp.java  # Main CLI application
│       ├── resources/
│       │   └── config.properties       # Configuration file
│       └── webapp/
│           ├── css/
│           │   └── style.css           # Stylesheet
│           ├── js/
│           │   ├── common.js           # Common utilities
│           │   ├── login.js            # Login logic
│           │   ├── dashboard.js        # Dashboard logic
│           │   ├── patients.js         # Patient management
│           │   └── appointments.js     # Appointment management
│           ├── login.html              # Login page
│           ├── dashboard.html          # Dashboard
│           ├── patients.html           # Patient management
│           └── appointments.html       # Appointment management
├── database/
│   ├── schema_sqlite.sql               # SQLite schema with sample data
│   └── schema_mysql.sql                # MySQL migration schema
└── docs/
    └── API_DOCUMENTATION.md            # API documentation
```

## 🚀 Getting Started

### Prerequisites
- Java Development Kit (JDK) 8 or higher
- SQLite JDBC Driver (`sqlite-jdbc-3.x.x.jar`)
- MySQL JDBC Driver (for MySQL migration)
- A web browser (for frontend)
- Basic text editor or IDE (IntelliJ IDEA, Eclipse, VS Code)

### Installation

1. **Clone or download the project**
   ```bash
   cd /Users/nikolay/Documents/poliklinika
   ```

2. **Download JDBC Drivers**
   
   Download SQLite JDBC driver:
   ```bash
   # Create lib directory
   mkdir -p lib
   
   # Download SQLite JDBC driver
   curl -L https://repo1.maven.org/maven2/org/xerial/sqlite-jdbc/3.42.0.0/sqlite-jdbc-3.42.0.0.jar -o lib/sqlite-jdbc-3.42.0.0.jar
   ```

3. **Initialize the Database**
   
   The database will be automatically created when you run the application. Alternatively, you can create it manually:
   ```bash
   sqlite3 database/polyclinic.db < database/schema_sqlite.sql
   ```

4. **Configure the Application**
   
   Edit `src/main/resources/config.properties` if needed:
   ```properties
   database.type=sqlite
   sqlite.db.path=database/polyclinic.db
   ```

### Running the Application

#### Option 1: Command Line Interface (CLI)

1. **Compile the Java files**
   ```bash
   javac -cp "lib/*" -d bin src/main/java/com/polyclinic/**/*.java
   ```

2. **Run the application**
   ```bash
   java -cp "bin:lib/*" com.polyclinic.PolyclinicApp
   ```

3. **Login with default credentials**
   - Username: `admin`
   - Password: `admin123`

#### Option 2: Web Interface

1. **Open the frontend**
   
   Simply open `src/main/webapp/login.html` in your web browser:
   ```bash
   open src/main/webapp/login.html
   ```

2. **Login credentials**
   - Admin: `admin` / `admin123`
   - Receptionist: `receptionist` / `recept123`

3. **Note**: The web interface currently uses localStorage for demo purposes. For full functionality, integrate with the Java backend using servlets or REST API.

## 📖 Usage Guide

### Patient Management
1. Navigate to **Patients** section
2. Click **Add Patient** to register a new patient
3. Fill in required information (name, DOB, phone, etc.)
4. Use the search bar to find patients by name or phone
5. Edit or delete patient records as needed

### Doctor Management
1. Navigate to **Doctors** section
2. View all registered doctors
3. Filter by specialization
4. Update doctor schedules and information

### Appointment Booking
1. Navigate to **Appointments** section
2. Click **Book Appointment**
3. Select patient and doctor
4. Choose date and time
5. Add reason for visit
6. System automatically checks for conflicts
7. Manage appointments: Complete, Cancel, or Delete

### Dashboard
- View quick statistics
- See recent patients
- Check today's appointments
- Monitor system activity

## 🔧 Configuration

### Database Configuration

**SQLite (Default)**
```properties
database.type=sqlite
sqlite.db.path=database/polyclinic.db
```

**MySQL Migration**
```properties
database.type=mysql
mysql.db.url=jdbc:mysql://localhost:3306/polyclinic
mysql.db.username=your_username
mysql.db.password=your_password
```

### Migration to MySQL

1. Create MySQL database:
   ```sql
   CREATE DATABASE polyclinic;
   ```

2. Run the MySQL schema:
   ```bash
   mysql -u root -p polyclinic < database/schema_mysql.sql
   ```

3. Update `config.properties` to use MySQL

4. Add MySQL JDBC driver to classpath

5. Restart the application

## 🧪 Testing

### Test Data
The database schema includes sample data:
- 2 default users (admin, receptionist)
- 4 sample doctors
- 3 sample patients

### Manual Testing
1. Test patient registration with validation
2. Try booking conflicting appointments
3. Search functionality for patients
4. Filter appointments by status and date
5. Test user authentication

### Test Scenarios
- ✅ Register new patient with valid data
- ✅ Attempt duplicate phone number registration
- ✅ Book appointment with valid data
- ✅ Attempt booking in the past
- ✅ Attempt booking conflicting time slots
- ✅ Cancel and complete appointments
- ✅ Search patients by name
- ✅ Filter appointments by status

## 📊 Database Schema

### Main Tables
- **users**: System users with roles
- **patients**: Patient information
- **doctors**: Doctor profiles and schedules
- **appointments**: Patient-doctor appointments
- **medical_records**: Medical history and treatments

### Relationships
- Appointments link patients and doctors
- Medical records link to appointments (optional)
- Foreign key constraints maintain data integrity

## 🔐 Security Notes

⚠️ **Important**: This is a development version. For production:

1. **Password Hashing**: Implement bcrypt or similar for password storage
2. **SQL Injection**: Use PreparedStatements (already implemented)
3. **Session Management**: Implement proper session handling
4. **Input Validation**: Add server-side validation
5. **HTTPS**: Use encrypted connections
6. **Access Control**: Implement proper authorization checks

## 🚧 Future Enhancements

- [ ] REST API implementation
- [ ] Email notifications for appointments
- [ ] SMS reminders
- [ ] Report generation (PDF export)
- [ ] Prescription printing
- [ ] Billing and invoicing module
- [ ] Medical history charts
- [ ] Multi-language support
- [ ] Mobile responsive improvements
- [ ] Advanced search filters

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Commit your changes
4. Push to the branch
5. Open a Pull Request

## 📝 License

This project is created for educational purposes.

## 👥 Default Users

| Username | Password | Role |
|----------|----------|------|
| admin | admin123 | ADMIN |
| receptionist | recept123 | RECEPTIONIST |

## 📞 Support

For issues or questions, please refer to the documentation or create an issue in the repository.

## ✨ Acknowledgments

- Built following DAO and MVC design patterns
- Responsive design principles
- Modern web development practices

---

**Version**: 1.0.0  
**Last Updated**: November 2025  
**Author**: Polyclinic Management System Team
