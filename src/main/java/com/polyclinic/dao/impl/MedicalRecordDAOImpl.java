package com.polyclinic.dao.impl;

import com.polyclinic.dao.MedicalRecordDAO;
import com.polyclinic.model.MedicalRecord;
import com.polyclinic.util.DatabaseConnection;

import java.sql.*;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

/**
 * Implementation of MedicalRecordDAO for database operations
 */
public class MedicalRecordDAOImpl implements MedicalRecordDAO {
    private final Connection connection;

    public MedicalRecordDAOImpl() {
        this.connection = DatabaseConnection.getInstance().getConnection();
    }

    @Override
    public int create(MedicalRecord record) throws SQLException {
        String sql = "INSERT INTO medical_records (patient_id, doctor_id, appointment_id, visit_date, " +
                     "diagnosis, symptoms, prescription, treatment_notes, follow_up_date) " +
                     "VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)";
        
        try (PreparedStatement stmt = connection.prepareStatement(sql, Statement.RETURN_GENERATED_KEYS)) {
            stmt.setInt(1, record.getPatientId());
            stmt.setInt(2, record.getDoctorId());
            if (record.getAppointmentId() != null) {
                stmt.setInt(3, record.getAppointmentId());
            } else {
                stmt.setNull(3, Types.INTEGER);
            }
            stmt.setDate(4, Date.valueOf(record.getVisitDate()));
            stmt.setString(5, record.getDiagnosis());
            stmt.setString(6, record.getSymptoms());
            stmt.setString(7, record.getPrescription());
            stmt.setString(8, record.getTreatmentNotes());
            if (record.getFollowUpDate() != null) {
                stmt.setDate(9, Date.valueOf(record.getFollowUpDate()));
            } else {
                stmt.setNull(9, Types.DATE);
            }
            
            int affectedRows = stmt.executeUpdate();
            if (affectedRows == 0) {
                throw new SQLException("Creating medical record failed, no rows affected.");
            }
            
            try (ResultSet generatedKeys = stmt.getGeneratedKeys()) {
                if (generatedKeys.next()) {
                    return generatedKeys.getInt(1);
                } else {
                    throw new SQLException("Creating medical record failed, no ID obtained.");
                }
            }
        }
    }

    @Override
    public MedicalRecord getById(int recordId) throws SQLException {
        String sql = "SELECT mr.*, " +
                     "p.first_name || ' ' || p.last_name as patient_name, " +
                     "d.first_name || ' ' || d.last_name as doctor_name " +
                     "FROM medical_records mr " +
                     "JOIN patients p ON mr.patient_id = p.patient_id " +
                     "JOIN doctors d ON mr.doctor_id = d.doctor_id " +
                     "WHERE mr.record_id = ?";
        
        try (PreparedStatement stmt = connection.prepareStatement(sql)) {
            stmt.setInt(1, recordId);
            try (ResultSet rs = stmt.executeQuery()) {
                if (rs.next()) {
                    return mapResultSetToMedicalRecord(rs);
                }
            }
        }
        return null;
    }

    @Override
    public List<MedicalRecord> getAll() throws SQLException {
        String sql = "SELECT mr.*, " +
                     "p.first_name || ' ' || p.last_name as patient_name, " +
                     "d.first_name || ' ' || d.last_name as doctor_name " +
                     "FROM medical_records mr " +
                     "JOIN patients p ON mr.patient_id = p.patient_id " +
                     "JOIN doctors d ON mr.doctor_id = d.doctor_id " +
                     "ORDER BY mr.visit_date DESC";
        List<MedicalRecord> records = new ArrayList<>();
        
        try (Statement stmt = connection.createStatement();
             ResultSet rs = stmt.executeQuery(sql)) {
            while (rs.next()) {
                records.add(mapResultSetToMedicalRecord(rs));
            }
        }
        return records;
    }

    @Override
    public boolean update(MedicalRecord record) throws SQLException {
        String sql = "UPDATE medical_records SET patient_id = ?, doctor_id = ?, appointment_id = ?, " +
                     "visit_date = ?, diagnosis = ?, symptoms = ?, prescription = ?, " +
                     "treatment_notes = ?, follow_up_date = ?, updated_at = ? WHERE record_id = ?";
        
        try (PreparedStatement stmt = connection.prepareStatement(sql)) {
            stmt.setInt(1, record.getPatientId());
            stmt.setInt(2, record.getDoctorId());
            if (record.getAppointmentId() != null) {
                stmt.setInt(3, record.getAppointmentId());
            } else {
                stmt.setNull(3, Types.INTEGER);
            }
            stmt.setDate(4, Date.valueOf(record.getVisitDate()));
            stmt.setString(5, record.getDiagnosis());
            stmt.setString(6, record.getSymptoms());
            stmt.setString(7, record.getPrescription());
            stmt.setString(8, record.getTreatmentNotes());
            if (record.getFollowUpDate() != null) {
                stmt.setDate(9, Date.valueOf(record.getFollowUpDate()));
            } else {
                stmt.setNull(9, Types.DATE);
            }
            stmt.setTimestamp(10, Timestamp.valueOf(LocalDateTime.now()));
            stmt.setInt(11, record.getRecordId());
            
            return stmt.executeUpdate() > 0;
        }
    }

    @Override
    public boolean delete(int recordId) throws SQLException {
        String sql = "DELETE FROM medical_records WHERE record_id = ?";
        
        try (PreparedStatement stmt = connection.prepareStatement(sql)) {
            stmt.setInt(1, recordId);
            return stmt.executeUpdate() > 0;
        }
    }

    @Override
    public List<MedicalRecord> getByPatientId(int patientId) throws SQLException {
        String sql = "SELECT mr.*, " +
                     "p.first_name || ' ' || p.last_name as patient_name, " +
                     "d.first_name || ' ' || d.last_name as doctor_name " +
                     "FROM medical_records mr " +
                     "JOIN patients p ON mr.patient_id = p.patient_id " +
                     "JOIN doctors d ON mr.doctor_id = d.doctor_id " +
                     "WHERE mr.patient_id = ? " +
                     "ORDER BY mr.visit_date DESC";
        List<MedicalRecord> records = new ArrayList<>();
        
        try (PreparedStatement stmt = connection.prepareStatement(sql)) {
            stmt.setInt(1, patientId);
            try (ResultSet rs = stmt.executeQuery()) {
                while (rs.next()) {
                    records.add(mapResultSetToMedicalRecord(rs));
                }
            }
        }
        return records;
    }

    @Override
    public List<MedicalRecord> getByDoctorId(int doctorId) throws SQLException {
        String sql = "SELECT mr.*, " +
                     "p.first_name || ' ' || p.last_name as patient_name, " +
                     "d.first_name || ' ' || d.last_name as doctor_name " +
                     "FROM medical_records mr " +
                     "JOIN patients p ON mr.patient_id = p.patient_id " +
                     "JOIN doctors d ON mr.doctor_id = d.doctor_id " +
                     "WHERE mr.doctor_id = ? " +
                     "ORDER BY mr.visit_date DESC";
        List<MedicalRecord> records = new ArrayList<>();
        
        try (PreparedStatement stmt = connection.prepareStatement(sql)) {
            stmt.setInt(1, doctorId);
            try (ResultSet rs = stmt.executeQuery()) {
                while (rs.next()) {
                    records.add(mapResultSetToMedicalRecord(rs));
                }
            }
        }
        return records;
    }

    @Override
    public MedicalRecord getByAppointmentId(int appointmentId) throws SQLException {
        String sql = "SELECT mr.*, " +
                     "p.first_name || ' ' || p.last_name as patient_name, " +
                     "d.first_name || ' ' || d.last_name as doctor_name " +
                     "FROM medical_records mr " +
                     "JOIN patients p ON mr.patient_id = p.patient_id " +
                     "JOIN doctors d ON mr.doctor_id = d.doctor_id " +
                     "WHERE mr.appointment_id = ?";
        
        try (PreparedStatement stmt = connection.prepareStatement(sql)) {
            stmt.setInt(1, appointmentId);
            try (ResultSet rs = stmt.executeQuery()) {
                if (rs.next()) {
                    return mapResultSetToMedicalRecord(rs);
                }
            }
        }
        return null;
    }

    private MedicalRecord mapResultSetToMedicalRecord(ResultSet rs) throws SQLException {
        MedicalRecord record = new MedicalRecord();
        record.setRecordId(rs.getInt("record_id"));
        record.setPatientId(rs.getInt("patient_id"));
        record.setDoctorId(rs.getInt("doctor_id"));
        
        int appointmentId = rs.getInt("appointment_id");
        if (!rs.wasNull()) {
            record.setAppointmentId(appointmentId);
        }
        
        record.setVisitDate(rs.getDate("visit_date").toLocalDate());
        record.setDiagnosis(rs.getString("diagnosis"));
        record.setSymptoms(rs.getString("symptoms"));
        record.setPrescription(rs.getString("prescription"));
        record.setTreatmentNotes(rs.getString("treatment_notes"));
        
        Date followUpDate = rs.getDate("follow_up_date");
        if (followUpDate != null) {
            record.setFollowUpDate(followUpDate.toLocalDate());
        }
        
        // Set joined fields
        try {
            record.setPatientName(rs.getString("patient_name"));
            record.setDoctorName(rs.getString("doctor_name"));
        } catch (SQLException e) {
            // Ignore if columns don't exist
        }
        
        Timestamp createdAt = rs.getTimestamp("created_at");
        if (createdAt != null) {
            record.setCreatedAt(createdAt.toLocalDateTime());
        }
        
        Timestamp updatedAt = rs.getTimestamp("updated_at");
        if (updatedAt != null) {
            record.setUpdatedAt(updatedAt.toLocalDateTime());
        }
        
        return record;
    }
}
