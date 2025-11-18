package com.polyclinic.dao;

import com.polyclinic.model.MedicalRecord;
import java.sql.SQLException;
import java.util.List;

/**
 * DAO interface for MedicalRecord operations
 */
public interface MedicalRecordDAO {
    /**
     * Create a new medical record
     */
    int create(MedicalRecord record) throws SQLException;

    /**
     * Get medical record by ID
     */
    MedicalRecord getById(int recordId) throws SQLException;

    /**
     * Get all medical records
     */
    List<MedicalRecord> getAll() throws SQLException;

    /**
     * Update medical record
     */
    boolean update(MedicalRecord record) throws SQLException;

    /**
     * Delete medical record by ID
     */
    boolean delete(int recordId) throws SQLException;

    /**
     * Get medical records by patient ID
     */
    List<MedicalRecord> getByPatientId(int patientId) throws SQLException;

    /**
     * Get medical records by doctor ID
     */
    List<MedicalRecord> getByDoctorId(int doctorId) throws SQLException;

    /**
     * Get medical record by appointment ID
     */
    MedicalRecord getByAppointmentId(int appointmentId) throws SQLException;
}
