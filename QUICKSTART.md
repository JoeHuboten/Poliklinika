# Polyclinic Management System - Quick Start Guide

## Quick Start (5 minutes)

### Step 1: Download Dependencies
```bash
cd /Users/nikolay/Documents/poliklinika
sh build.sh
```

This will:
- Download the SQLite JDBC driver
- Compile all Java files
- Prepare the application

### Step 2: Initialize Database
```bash
sqlite3 database/polyclinic.db < database/schema_sqlite.sql
```

This creates the database with sample data.

### Step 3: Run the Application

**Option A: Command Line Interface**
```bash
sh run.sh
```

**Option B: Web Interface**
```bash
open src/main/webapp/login.html
```

### Step 4: Login

**CLI or Web:**
- Username: `admin`
- Password: `admin123`

## Sample Workflow

### 1. Register a New Patient
```
Main Menu → 1. Patient Management → 1. Register New Patient
```

Fill in:
- First Name: John
- Last Name: Doe
- Date of Birth: 1990-01-15
- Gender: Male
- Phone Number: +1234567890
- Email: john.doe@email.com
- etc.

### 2. View All Doctors
```
Main Menu → 2. Doctor Management → 2. View All Doctors
```

You'll see pre-loaded doctors:
- Dr. John Smith (General Physician)
- Dr. Sarah Johnson (Cardiologist)
- Dr. Michael Brown (Pediatrician)
- Dr. Emily Davis (Dermatologist)

### 3. Book an Appointment
```
Main Menu → 3. Appointment Management → 1. Create New Appointment
```

Enter:
- Patient ID: 1 (Alice Anderson from sample data)
- Doctor ID: 1 (Dr. John Smith)
- Date: 2025-11-25
- Time: 10:00
- Reason: Regular checkup

### 4. View Dashboard
```
Main Menu → 4. View Dashboard
```

Shows:
- Total patients
- Total doctors
- Total appointments
- Upcoming appointments

## Testing the System

### Test 1: Duplicate Phone Number
Try to register a patient with phone number `+1987654321` (already exists).
Expected: Error message "Phone number already registered"

### Test 2: Appointment Conflict
Try to book two appointments:
- Same doctor
- Same date and time
Expected: Error message "Time slot is not available"

### Test 3: Past Appointment
Try to book an appointment in the past.
Expected: Error message "Cannot book appointments in the past"

### Test 4: Search Patients
```
Main Menu → 1. Patient Management → 3. Search Patient
Enter: "Anderson"
```
Expected: Shows Alice Anderson

## Web Interface Features

### Login Page
- Clean, modern design
- Form validation
- Default credentials shown

### Dashboard
- Statistics cards
- Recent patients list
- Today's appointments
- Quick overview

### Patient Management
- Add/Edit/Delete patients
- Search functionality
- Responsive table view
- Form validation

### Appointment Management
- Book new appointments
- Filter by status/date
- Cancel/Complete appointments
- Conflict detection

## Keyboard Shortcuts (Web)

- `Esc` - Close modals
- `Enter` in search - Search
- Tab navigation in forms

## Common Issues & Solutions

### Issue: "Class not found"
**Solution**: Make sure you compiled with the correct classpath:
```bash
javac -cp "lib/*" -d bin src/main/java/com/polyclinic/**/*.java
```

### Issue: "Database locked"
**Solution**: Close any other SQLite connections to the database

### Issue: Web interface not loading data
**Solution**: 
1. Check browser console for errors
2. Clear localStorage: `localStorage.clear()`
3. Refresh the page

### Issue: Cannot create appointments
**Solution**: Ensure you have patients and doctors in the system first

## Database Access

### View database directly:
```bash
sqlite3 database/polyclinic.db

# Common queries:
SELECT * FROM patients;
SELECT * FROM doctors;
SELECT * FROM appointments;
SELECT * FROM users;

# Exit:
.quit
```

### Reset database:
```bash
rm database/polyclinic.db
sqlite3 database/polyclinic.db < database/schema_sqlite.sql
```

## File Structure Quick Reference

```
Key Files:
├── src/main/java/com/polyclinic/PolyclinicApp.java  # Main CLI app
├── src/main/webapp/login.html                       # Web login
├── src/main/webapp/dashboard.html                   # Web dashboard
├── database/schema_sqlite.sql                       # DB schema
└── README.md                                        # Full documentation

Run Scripts:
├── build.sh / build.bat        # Compile
└── run.sh / run.bat            # Run

Configuration:
└── src/main/resources/config.properties
```

## Next Steps

1. **Customize**: Modify the sample data in `schema_sqlite.sql`
2. **Extend**: Add more features (billing, reports, etc.)
3. **Deploy**: Migrate to MySQL for production
4. **Secure**: Implement password hashing and HTTPS
5. **Test**: Write unit tests for DAO and Service layers

## Support

For detailed documentation, see:
- `README.md` - Complete project documentation
- `docs/API_DOCUMENTATION.md` - API reference

## Tips

1. **Backup database regularly**: `cp database/polyclinic.db database/backup.db`
2. **Use meaningful IDs**: When testing, note the IDs returned
3. **Check logs**: Watch console output for error messages
4. **Validate input**: The system checks for many errors automatically
5. **Start small**: Test with sample data before adding real data

---

**Ready to go?** Run `sh build.sh` then `sh run.sh` and start managing your polyclinic! 🏥
