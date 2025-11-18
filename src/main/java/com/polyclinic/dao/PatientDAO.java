package com.polyclinic.dao;

import com.polyclinic.model.Patient;
import java.sql.SQLException;
import java.util.List;

/**
 * DAO interface for Patient operations
 */
public interface PatientDAO {
    /**
     * Create a new patient
     */
    int create(Patient patient) throws SQLException;

    /**
     * Get patient by ID
     */
    Patient getById(int patientId) throws SQLException;

    /**
     * Get all patients
     */
    List<Patient> getAll() throws SQLException;

    /**
     * Update patient information
     */
    boolean update(Patient patient) throws SQLException;

    /**
     * Delete patient by ID
     */
    boolean delete(int patientId) throws SQLException;

    /**
     * Search patients by name
     */
    List<Patient> searchByName(String name) throws SQLException;

    /**
     * Get patient by phone number
     */
    Patient getByPhoneNumber(String phoneNumber) throws SQLException;

    /**
     * Check if patient exists by phone number
     */
    boolean existsByPhoneNumber(String phoneNumber) throws SQLException;
}
