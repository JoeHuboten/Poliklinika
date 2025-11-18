package com.polyclinic.service;

import com.polyclinic.dao.DoctorDAO;
import com.polyclinic.dao.impl.DoctorDAOImpl;
import com.polyclinic.model.Doctor;

import java.sql.SQLException;
import java.util.List;

/**
 * Service class for Doctor business logic
 */
public class DoctorService {
    private final DoctorDAO doctorDAO;

    public DoctorService() {
        this.doctorDAO = new DoctorDAOImpl();
    }

    public int registerDoctor(Doctor doctor) throws SQLException {
        // Validate doctor data
        if (doctor.getFirstName() == null || doctor.getFirstName().trim().isEmpty()) {
            throw new IllegalArgumentException("First name is required");
        }
        if (doctor.getLastName() == null || doctor.getLastName().trim().isEmpty()) {
            throw new IllegalArgumentException("Last name is required");
        }
        if (doctor.getSpecialization() == null || doctor.getSpecialization().trim().isEmpty()) {
            throw new IllegalArgumentException("Specialization is required");
        }
        if (doctor.getEmail() == null || doctor.getEmail().trim().isEmpty()) {
            throw new IllegalArgumentException("Email is required");
        }
        if (doctor.getLicenseNumber() == null || doctor.getLicenseNumber().trim().isEmpty()) {
            throw new IllegalArgumentException("License number is required");
        }

        // Check if email already exists
        if (doctorDAO.existsByEmail(doctor.getEmail())) {
            throw new IllegalArgumentException("Email already registered");
        }

        return doctorDAO.create(doctor);
    }

    public Doctor getDoctorById(int doctorId) throws SQLException {
        Doctor doctor = doctorDAO.getById(doctorId);
        if (doctor == null) {
            throw new IllegalArgumentException("Doctor not found with ID: " + doctorId);
        }
        return doctor;
    }

    public List<Doctor> getAllDoctors() throws SQLException {
        return doctorDAO.getAll();
    }

    public List<Doctor> getAllActiveDoctors() throws SQLException {
        return doctorDAO.getAllActive();
    }

    public boolean updateDoctor(Doctor doctor) throws SQLException {
        if (doctor.getDoctorId() <= 0) {
            throw new IllegalArgumentException("Invalid doctor ID");
        }
        
        Doctor existing = doctorDAO.getById(doctor.getDoctorId());
        if (existing == null) {
            throw new IllegalArgumentException("Doctor not found");
        }

        return doctorDAO.update(doctor);
    }

    public boolean deleteDoctor(int doctorId) throws SQLException {
        Doctor existing = doctorDAO.getById(doctorId);
        if (existing == null) {
            throw new IllegalArgumentException("Doctor not found");
        }
        return doctorDAO.delete(doctorId);
    }

    public List<Doctor> getDoctorsBySpecialization(String specialization) throws SQLException {
        if (specialization == null || specialization.trim().isEmpty()) {
            throw new IllegalArgumentException("Specialization cannot be empty");
        }
        return doctorDAO.getBySpecialization(specialization);
    }

    public Doctor getDoctorByLicenseNumber(String licenseNumber) throws SQLException {
        if (licenseNumber == null || licenseNumber.trim().isEmpty()) {
            throw new IllegalArgumentException("License number cannot be empty");
        }
        return doctorDAO.getByLicenseNumber(licenseNumber);
    }
}
