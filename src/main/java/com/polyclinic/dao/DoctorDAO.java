package com.polyclinic.dao;

import com.polyclinic.model.Doctor;
import java.sql.SQLException;
import java.util.List;

/**
 * DAO interface for Doctor operations
 */
public interface DoctorDAO {
    /**
     * Create a new doctor
     */
    int create(Doctor doctor) throws SQLException;

    /**
     * Get doctor by ID
     */
    Doctor getById(int doctorId) throws SQLException;

    /**
     * Get all doctors
     */
    List<Doctor> getAll() throws SQLException;

    /**
     * Get all active doctors
     */
    List<Doctor> getAllActive() throws SQLException;

    /**
     * Update doctor information
     */
    boolean update(Doctor doctor) throws SQLException;

    /**
     * Delete doctor by ID
     */
    boolean delete(int doctorId) throws SQLException;

    /**
     * Get doctors by specialization
     */
    List<Doctor> getBySpecialization(String specialization) throws SQLException;

    /**
     * Get doctor by license number
     */
    Doctor getByLicenseNumber(String licenseNumber) throws SQLException;

    /**
     * Check if doctor exists by email
     */
    boolean existsByEmail(String email) throws SQLException;
}
