# API Documentation - Polyclinic Management System

## Overview
This document describes the API endpoints for the Polyclinic Management System. The system uses a DAO pattern with service layer for business logic.

## Authentication

### Login
**Endpoint**: `POST /api/auth/login`

**Request Body**:
```json
{
  "username": "admin",
  "password": "admin123"
}
```

**Response**:
```json
{
  "userId": 1,
  "username": "admin",
  "role": "ADMIN",
  "token": "jwt-token-here"
}
```

### Logout
**Endpoint**: `POST /api/auth/logout`

**Response**: 200 OK

---

## Patient Management

### Get All Patients
**Endpoint**: `GET /api/patients`

**Response**:
```json
[
  {
    "patientId": 1,
    "firstName": "Alice",
    "lastName": "Anderson",
    "dateOfBirth": "1990-05-15",
    "gender": "Female",
    "phoneNumber": "+1987654321",
    "email": "alice.anderson@email.com",
    "address": "123 Main St, City",
    "bloodGroup": "A+",
    "emergencyContact": "+1987654320"
  }
]
```

### Get Patient by ID
**Endpoint**: `GET /api/patients/{id}`

**Response**: Single patient object

### Create Patient
**Endpoint**: `POST /api/patients`

**Request Body**:
```json
{
  "firstName": "John",
  "lastName": "Doe",
  "dateOfBirth": "1985-03-20",
  "gender": "Male",
  "phoneNumber": "+1234567890",
  "email": "john.doe@email.com",
  "address": "456 Oak St",
  "bloodGroup": "O+",
  "emergencyContact": "+1234567891"
}
```

**Response**: Created patient with ID

### Update Patient
**Endpoint**: `PUT /api/patients/{id}`

**Request Body**: Same as create

**Response**: Updated patient object

### Delete Patient
**Endpoint**: `DELETE /api/patients/{id}`

**Response**: 204 No Content

### Search Patients
**Endpoint**: `GET /api/patients/search?name={searchTerm}`

**Response**: Array of matching patients

---

## Doctor Management

### Get All Doctors
**Endpoint**: `GET /api/doctors`

**Response**:
```json
[
  {
    "doctorId": 1,
    "firstName": "John",
    "lastName": "Smith",
    "specialization": "General Physician",
    "phoneNumber": "+1234567890",
    "email": "john.smith@polyclinic.com",
    "licenseNumber": "DOC001",
    "workingDays": "Mon,Tue,Wed,Thu,Fri",
    "workingHoursStart": "09:00",
    "workingHoursEnd": "17:00",
    "consultationFee": 50.00,
    "isActive": true
  }
]
```

### Get Active Doctors
**Endpoint**: `GET /api/doctors/active`

**Response**: Array of active doctors

### Get Doctor by ID
**Endpoint**: `GET /api/doctors/{id}`

**Response**: Single doctor object

### Create Doctor
**Endpoint**: `POST /api/doctors`

**Request Body**:
```json
{
  "firstName": "Jane",
  "lastName": "Doe",
  "specialization": "Cardiologist",
  "phoneNumber": "+1234567899",
  "email": "jane.doe@polyclinic.com",
  "licenseNumber": "DOC005",
  "workingDays": "Mon,Wed,Fri",
  "workingHoursStart": "10:00",
  "workingHoursEnd": "18:00",
  "consultationFee": 100.00
}
```

**Response**: Created doctor with ID

### Update Doctor
**Endpoint**: `PUT /api/doctors/{id}`

**Request Body**: Same as create

**Response**: Updated doctor object

### Delete Doctor
**Endpoint**: `DELETE /api/doctors/{id}`

**Response**: 204 No Content

### Get Doctors by Specialization
**Endpoint**: `GET /api/doctors/specialization/{specialization}`

**Response**: Array of doctors with matching specialization

---

## Appointment Management

### Get All Appointments
**Endpoint**: `GET /api/appointments`

**Response**:
```json
[
  {
    "appointmentId": 1,
    "patientId": 1,
    "doctorId": 1,
    "appointmentDate": "2025-11-20",
    "appointmentTime": "10:00",
    "status": "SCHEDULED",
    "reason": "Regular checkup",
    "notes": "",
    "patientName": "Alice Anderson",
    "doctorName": "Dr. John Smith"
  }
]
```

### Get Appointment by ID
**Endpoint**: `GET /api/appointments/{id}`

**Response**: Single appointment object

### Create Appointment
**Endpoint**: `POST /api/appointments`

**Request Body**:
```json
{
  "patientId": 1,
  "doctorId": 2,
  "appointmentDate": "2025-11-25",
  "appointmentTime": "14:00",
  "reason": "Consultation",
  "notes": "First visit"
}
```

**Response**: Created appointment with ID

**Validation**:
- Date cannot be in the past
- Time slot must be available
- Patient and doctor must exist

### Update Appointment
**Endpoint**: `PUT /api/appointments/{id}`

**Request Body**: Same as create

**Response**: Updated appointment object

### Cancel Appointment
**Endpoint**: `PATCH /api/appointments/{id}/cancel`

**Response**: Updated appointment with CANCELLED status

### Complete Appointment
**Endpoint**: `PATCH /api/appointments/{id}/complete`

**Response**: Updated appointment with COMPLETED status

### Delete Appointment
**Endpoint**: `DELETE /api/appointments/{id}`

**Response**: 204 No Content

### Get Appointments by Patient
**Endpoint**: `GET /api/appointments/patient/{patientId}`

**Response**: Array of appointments for patient

### Get Appointments by Doctor
**Endpoint**: `GET /api/appointments/doctor/{doctorId}`

**Response**: Array of appointments for doctor

### Get Appointments by Date
**Endpoint**: `GET /api/appointments/date/{date}`

**Response**: Array of appointments on specified date

### Get Upcoming Appointments
**Endpoint**: `GET /api/appointments/upcoming`

**Response**: Array of upcoming scheduled appointments

### Check Time Slot Availability
**Endpoint**: `GET /api/appointments/available?doctorId={id}&date={date}&time={time}`

**Response**:
```json
{
  "available": true
}
```

---

## Medical Records

### Get All Medical Records
**Endpoint**: `GET /api/records`

**Response**: Array of medical records

### Get Medical Record by ID
**Endpoint**: `GET /api/records/{id}`

**Response**: Single medical record object

### Create Medical Record
**Endpoint**: `POST /api/records`

**Request Body**:
```json
{
  "patientId": 1,
  "doctorId": 1,
  "appointmentId": 1,
  "visitDate": "2025-11-18",
  "diagnosis": "Common cold",
  "symptoms": "Fever, cough, sore throat",
  "prescription": "Paracetamol 500mg, 3 times daily",
  "treatmentNotes": "Rest and fluids recommended",
  "followUpDate": "2025-11-25"
}
```

**Response**: Created medical record with ID

### Update Medical Record
**Endpoint**: `PUT /api/records/{id}`

**Request Body**: Same as create

**Response**: Updated medical record object

### Delete Medical Record
**Endpoint**: `DELETE /api/records/{id}`

**Response**: 204 No Content

### Get Medical Records by Patient
**Endpoint**: `GET /api/records/patient/{patientId}`

**Response**: Array of medical records for patient

### Get Medical Records by Doctor
**Endpoint**: `GET /api/records/doctor/{doctorId}`

**Response**: Array of medical records by doctor

---

## Error Responses

### 400 Bad Request
```json
{
  "error": "Bad Request",
  "message": "Invalid input data",
  "details": "Phone number already registered"
}
```

### 401 Unauthorized
```json
{
  "error": "Unauthorized",
  "message": "Invalid credentials"
}
```

### 404 Not Found
```json
{
  "error": "Not Found",
  "message": "Patient not found with ID: 123"
}
```

### 409 Conflict
```json
{
  "error": "Conflict",
  "message": "Time slot is not available"
}
```

### 500 Internal Server Error
```json
{
  "error": "Internal Server Error",
  "message": "Database connection failed"
}
```

---

## Data Models

### User
```java
{
  userId: Integer,
  username: String,
  password: String (hashed),
  role: Enum (ADMIN, DOCTOR, RECEPTIONIST),
  createdAt: DateTime,
  isActive: Boolean
}
```

### Patient
```java
{
  patientId: Integer,
  firstName: String,
  lastName: String,
  dateOfBirth: Date,
  gender: Enum (Male, Female, Other),
  phoneNumber: String (unique),
  email: String,
  address: String,
  bloodGroup: String,
  emergencyContact: String,
  createdAt: DateTime,
  updatedAt: DateTime
}
```

### Doctor
```java
{
  doctorId: Integer,
  firstName: String,
  lastName: String,
  specialization: String,
  phoneNumber: String (unique),
  email: String (unique),
  licenseNumber: String (unique),
  workingDays: String,
  workingHoursStart: Time,
  workingHoursEnd: Time,
  consultationFee: Decimal,
  isActive: Boolean,
  createdAt: DateTime,
  updatedAt: DateTime
}
```

### Appointment
```java
{
  appointmentId: Integer,
  patientId: Integer,
  doctorId: Integer,
  appointmentDate: Date,
  appointmentTime: Time,
  status: Enum (SCHEDULED, COMPLETED, CANCELLED, NO_SHOW),
  reason: String,
  notes: String,
  createdAt: DateTime,
  updatedAt: DateTime
}
```

### MedicalRecord
```java
{
  recordId: Integer,
  patientId: Integer,
  doctorId: Integer,
  appointmentId: Integer (optional),
  visitDate: Date,
  diagnosis: String,
  symptoms: String,
  prescription: String,
  treatmentNotes: String,
  followUpDate: Date (optional),
  createdAt: DateTime,
  updatedAt: DateTime
}
```

---

## Service Layer Methods

### PatientService
- `registerPatient(Patient)` - Register new patient with validation
- `getPatientById(int)` - Get patient by ID
- `getAllPatients()` - Get all patients
- `updatePatient(Patient)` - Update patient information
- `deletePatient(int)` - Delete patient
- `searchPatientsByName(String)` - Search by name
- `getPatientByPhoneNumber(String)` - Find by phone

### DoctorService
- `registerDoctor(Doctor)` - Register new doctor
- `getDoctorById(int)` - Get doctor by ID
- `getAllDoctors()` - Get all doctors
- `getAllActiveDoctors()` - Get active doctors only
- `updateDoctor(Doctor)` - Update doctor information
- `deleteDoctor(int)` - Delete doctor
- `getDoctorsBySpecialization(String)` - Filter by specialization

### AppointmentService
- `createAppointment(Appointment)` - Book new appointment
- `getAppointmentById(int)` - Get appointment by ID
- `getAllAppointments()` - Get all appointments
- `updateAppointment(Appointment)` - Update appointment
- `cancelAppointment(int)` - Cancel appointment
- `completeAppointment(int)` - Mark as completed
- `deleteAppointment(int)` - Delete appointment
- `getPatientAppointments(int)` - Get by patient
- `getDoctorAppointments(int)` - Get by doctor
- `getAppointmentsByDate(LocalDate)` - Get by date
- `getUpcomingAppointments()` - Get upcoming

### AuthService
- `login(String, String)` - Authenticate user
- `logout()` - Logout current user
- `getCurrentUser()` - Get logged in user
- `isLoggedIn()` - Check login status
- `createUser(User)` - Create new user
- `changePassword(String, String)` - Change password
- `hasRole(Role)` - Check user role

---

## Notes

1. All timestamps are in ISO 8601 format
2. Dates are in YYYY-MM-DD format
3. Times are in HH:MM format (24-hour)
4. All endpoints require authentication except /auth/login
5. Use PreparedStatements for SQL queries to prevent injection
6. Implement proper error handling and logging
7. Add rate limiting for production use

---

**Version**: 1.0.0  
**Last Updated**: November 2025
