-- Polyclinic Management System - SQLite Schema
-- Database schema for initial development with SQLite

-- Users table for authentication
CREATE TABLE IF NOT EXISTS users (
    user_id INTEGER PRIMARY KEY AUTOINCREMENT,
    username VARCHAR(50) UNIQUE NOT NULL,
    password VARCHAR(255) NOT NULL,
    role VARCHAR(20) NOT NULL CHECK(role IN ('ADMIN', 'DOCTOR', 'RECEPTIONIST')),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    is_active BOOLEAN DEFAULT 1
);

-- Patients table
CREATE TABLE IF NOT EXISTS patients (
    patient_id INTEGER PRIMARY KEY AUTOINCREMENT,
    first_name VARCHAR(50) NOT NULL,
    last_name VARCHAR(50) NOT NULL,
    date_of_birth DATE NOT NULL,
    gender VARCHAR(10) CHECK(gender IN ('Male', 'Female', 'Other')),
    phone_number VARCHAR(20) UNIQUE NOT NULL,
    email VARCHAR(100),
    address TEXT,
    blood_group VARCHAR(5),
    emergency_contact VARCHAR(20),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Doctors table
CREATE TABLE IF NOT EXISTS doctors (
    doctor_id INTEGER PRIMARY KEY AUTOINCREMENT,
    first_name VARCHAR(50) NOT NULL,
    last_name VARCHAR(50) NOT NULL,
    specialization VARCHAR(100) NOT NULL,
    phone_number VARCHAR(20) UNIQUE NOT NULL,
    email VARCHAR(100) UNIQUE NOT NULL,
    license_number VARCHAR(50) UNIQUE NOT NULL,
    working_days VARCHAR(50) NOT NULL, -- e.g., "Mon,Tue,Wed,Thu,Fri"
    working_hours_start TIME NOT NULL,
    working_hours_end TIME NOT NULL,
    consultation_fee DECIMAL(10, 2),
    is_active BOOLEAN DEFAULT 1,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Appointments table
CREATE TABLE IF NOT EXISTS appointments (
    appointment_id INTEGER PRIMARY KEY AUTOINCREMENT,
    patient_id INTEGER NOT NULL,
    doctor_id INTEGER NOT NULL,
    appointment_date DATE NOT NULL,
    appointment_time TIME NOT NULL,
    status VARCHAR(20) DEFAULT 'SCHEDULED' CHECK(status IN ('SCHEDULED', 'COMPLETED', 'CANCELLED', 'NO_SHOW')),
    reason TEXT,
    notes TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (patient_id) REFERENCES patients(patient_id) ON DELETE CASCADE,
    FOREIGN KEY (doctor_id) REFERENCES doctors(doctor_id) ON DELETE CASCADE,
    UNIQUE(doctor_id, appointment_date, appointment_time)
);

-- Medical Records table
CREATE TABLE IF NOT EXISTS medical_records (
    record_id INTEGER PRIMARY KEY AUTOINCREMENT,
    patient_id INTEGER NOT NULL,
    doctor_id INTEGER NOT NULL,
    appointment_id INTEGER,
    visit_date DATE NOT NULL,
    diagnosis TEXT NOT NULL,
    symptoms TEXT,
    prescription TEXT,
    treatment_notes TEXT,
    follow_up_date DATE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (patient_id) REFERENCES patients(patient_id) ON DELETE CASCADE,
    FOREIGN KEY (doctor_id) REFERENCES doctors(doctor_id) ON DELETE CASCADE,
    FOREIGN KEY (appointment_id) REFERENCES appointments(appointment_id) ON DELETE SET NULL
);

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_patients_phone ON patients(phone_number);
CREATE INDEX IF NOT EXISTS idx_patients_name ON patients(last_name, first_name);
CREATE INDEX IF NOT EXISTS idx_doctors_specialization ON doctors(specialization);
CREATE INDEX IF NOT EXISTS idx_appointments_date ON appointments(appointment_date);
CREATE INDEX IF NOT EXISTS idx_appointments_patient ON appointments(patient_id);
CREATE INDEX IF NOT EXISTS idx_appointments_doctor ON appointments(doctor_id);
CREATE INDEX IF NOT EXISTS idx_medical_records_patient ON medical_records(patient_id);

-- Insert default admin user (password: admin123 - should be hashed in production)
INSERT INTO users (username, password, role) VALUES 
('admin', 'admin123', 'ADMIN'),
('receptionist', 'recept123', 'RECEPTIONIST');

-- Insert sample doctors
INSERT INTO doctors (first_name, last_name, specialization, phone_number, email, license_number, working_days, working_hours_start, working_hours_end, consultation_fee) VALUES
('John', 'Smith', 'General Physician', '+1234567890', 'john.smith@polyclinic.com', 'DOC001', 'Mon,Tue,Wed,Thu,Fri', '09:00', '17:00', 50.00),
('Sarah', 'Johnson', 'Cardiologist', '+1234567891', 'sarah.johnson@polyclinic.com', 'DOC002', 'Mon,Wed,Fri', '10:00', '16:00', 100.00),
('Michael', 'Brown', 'Pediatrician', '+1234567892', 'michael.brown@polyclinic.com', 'DOC003', 'Tue,Thu,Sat', '08:00', '14:00', 75.00),
('Emily', 'Davis', 'Dermatologist', '+1234567893', 'emily.davis@polyclinic.com', 'DOC004', 'Mon,Tue,Wed,Thu,Fri', '11:00', '18:00', 80.00);

-- Insert sample patients
INSERT INTO patients (first_name, last_name, date_of_birth, gender, phone_number, email, address, blood_group, emergency_contact) VALUES
('Alice', 'Anderson', '1990-05-15', 'Female', '+1987654321', 'alice.anderson@email.com', '123 Main St, City', 'A+', '+1987654320'),
('Bob', 'Williams', '1985-08-22', 'Male', '+1987654322', 'bob.williams@email.com', '456 Oak Ave, City', 'B+', '+1987654323'),
('Carol', 'Martinez', '2000-12-10', 'Female', '+1987654324', 'carol.martinez@email.com', '789 Pine Rd, City', 'O+', '+1987654325');
