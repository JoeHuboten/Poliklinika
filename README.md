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
- ✅ MySQL database (production)
- ✅ REST API servlets (CRUD for patients, doctors, appointments)
- ✅ DAO pattern for data access
- ✅ Service layer for business logic
- ✅ Responsive web interface
- ✅ Client-side validation
- ✅ Modular and maintainable code structure

## 🛠️ Technologies

### Backend
- **Java 21** (JDK)
- **Maven** (build & dependency management)
- **Tomcat 7** (embedded via Maven plugin)
- **MySQL Connector/J 9.1.0** (JDBC)
- **Gson 2.10.1** (JSON serialization)
- **javax.servlet-api 3.0.1** (REST API servlets)

### Frontend
- **HTML5**
- **CSS3** (Flexbox/Grid)
- **JavaScript** (ES6+ with Fetch API)
- **React** (Vite + TypeScript, optional)

### Database
- **MySQL 8.0+** (primary, production)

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
- **Java JDK 21+** — [Adoptium](https://adoptium.net/) or `brew install openjdk@21`
- **Apache Maven 3.8+** — `brew install maven` or [download](https://maven.apache.org/download.cgi)
- **MySQL 8.0+** — `brew install mysql` or [download](https://dev.mysql.com/downloads/)
- **Git** — for cloning the repo

> Node.js is **not** required — Maven downloads it automatically.

### Installation

1. **Clone the project**
   ```bash
   git clone https://github.com/JoeHuboten/Poliklinika.git
   cd Poliklinika
   ```

2. **Start MySQL and create the database**
   ```bash
   brew services start mysql   # macOS
   mysql -u root -e "CREATE DATABASE IF NOT EXISTS poliklinika CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;"
   mysql -u root poliklinika < database/schema_mysql.sql
   ```

3. **Configure the application**
   
   Edit `src/main/resources/config.properties` if needed:
   ```properties
   database.type=mysql
   mysql.db.url=jdbc:mysql://localhost:3306/poliklinika?useSSL=false&serverTimezone=UTC&allowPublicKeyRetrieval=true
   mysql.db.username=root
   mysql.db.password=
   ```
   If you set a MySQL root password, update `mysql.db.password`.

4. **Build and run**
   ```bash
   mvn clean tomcat7:run
   ```
   The server starts at **http://localhost:8080/poliklinika/**

5. **Login credentials**
   - Admin: `admin` / `admin123`
   - Receptionist: `receptionist` / `recept123`

> For a detailed setup guide (Windows/macOS/Linux), see [SETUP_GUIDE.md](SETUP_GUIDE.md).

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

Edit `src/main/resources/config.properties`:

```properties
database.type=mysql
mysql.db.url=jdbc:mysql://localhost:3306/poliklinika?useSSL=false&serverTimezone=UTC&allowPublicKeyRetrieval=true
mysql.db.username=root
mysql.db.password=
mysql.db.driver=com.mysql.cj.jdbc.Driver
```

All dependencies (MySQL Connector, Gson, etc.) are managed by Maven — no manual JAR downloads needed.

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

- [x] REST API implementation
- [x] MySQL database integration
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
**Last Updated**: February 2026  
**Author**: Polyclinic Management System Team
