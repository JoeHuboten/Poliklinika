package com.polyclinic.dao.impl;

import com.polyclinic.dao.DoctorDAO;
import com.polyclinic.model.Doctor;
import com.polyclinic.util.DatabaseConnection;

import java.sql.*;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

/**
 * Implementation of DoctorDAO for database operations
 */
public class DoctorDAOImpl implements DoctorDAO {
    private final Connection connection;

    public DoctorDAOImpl() {
        this.connection = DatabaseConnection.getInstance().getConnection();
    }

    @Override
    public int create(Doctor doctor) throws SQLException {
        String sql = "INSERT INTO doctors (first_name, last_name, specialization, phone_number, email, " +
                     "license_number, working_days, working_hours_start, working_hours_end, consultation_fee) " +
                     "VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)";
        
        try (PreparedStatement stmt = connection.prepareStatement(sql, Statement.RETURN_GENERATED_KEYS)) {
            stmt.setString(1, doctor.getFirstName());
            stmt.setString(2, doctor.getLastName());
            stmt.setString(3, doctor.getSpecialization());
            stmt.setString(4, doctor.getPhoneNumber());
            stmt.setString(5, doctor.getEmail());
            stmt.setString(6, doctor.getLicenseNumber());
            stmt.setString(7, doctor.getWorkingDays());
            stmt.setTime(8, Time.valueOf(doctor.getWorkingHoursStart()));
            stmt.setTime(9, Time.valueOf(doctor.getWorkingHoursEnd()));
            stmt.setDouble(10, doctor.getConsultationFee());
            
            int affectedRows = stmt.executeUpdate();
            if (affectedRows == 0) {
                throw new SQLException("Creating doctor failed, no rows affected.");
            }
            
            try (ResultSet generatedKeys = stmt.getGeneratedKeys()) {
                if (generatedKeys.next()) {
                    return generatedKeys.getInt(1);
                } else {
                    throw new SQLException("Creating doctor failed, no ID obtained.");
                }
            }
        }
    }

    @Override
    public Doctor getById(int doctorId) throws SQLException {
        String sql = "SELECT * FROM doctors WHERE doctor_id = ?";
        
        try (PreparedStatement stmt = connection.prepareStatement(sql)) {
            stmt.setInt(1, doctorId);
            try (ResultSet rs = stmt.executeQuery()) {
                if (rs.next()) {
                    return mapResultSetToDoctor(rs);
                }
            }
        }
        return null;
    }

    @Override
    public List<Doctor> getAll() throws SQLException {
        String sql = "SELECT * FROM doctors ORDER BY last_name, first_name";
        List<Doctor> doctors = new ArrayList<>();
        
        try (Statement stmt = connection.createStatement();
             ResultSet rs = stmt.executeQuery(sql)) {
            while (rs.next()) {
                doctors.add(mapResultSetToDoctor(rs));
            }
        }
        return doctors;
    }

    @Override
    public List<Doctor> getAllActive() throws SQLException {
        String sql = "SELECT * FROM doctors WHERE is_active = 1 ORDER BY last_name, first_name";
        List<Doctor> doctors = new ArrayList<>();
        
        try (Statement stmt = connection.createStatement();
             ResultSet rs = stmt.executeQuery(sql)) {
            while (rs.next()) {
                doctors.add(mapResultSetToDoctor(rs));
            }
        }
        return doctors;
    }

    @Override
    public boolean update(Doctor doctor) throws SQLException {
        String sql = "UPDATE doctors SET first_name = ?, last_name = ?, specialization = ?, " +
                     "phone_number = ?, email = ?, license_number = ?, working_days = ?, " +
                     "working_hours_start = ?, working_hours_end = ?, consultation_fee = ?, " +
                     "is_active = ?, updated_at = ? WHERE doctor_id = ?";
        
        try (PreparedStatement stmt = connection.prepareStatement(sql)) {
            stmt.setString(1, doctor.getFirstName());
            stmt.setString(2, doctor.getLastName());
            stmt.setString(3, doctor.getSpecialization());
            stmt.setString(4, doctor.getPhoneNumber());
            stmt.setString(5, doctor.getEmail());
            stmt.setString(6, doctor.getLicenseNumber());
            stmt.setString(7, doctor.getWorkingDays());
            stmt.setTime(8, Time.valueOf(doctor.getWorkingHoursStart()));
            stmt.setTime(9, Time.valueOf(doctor.getWorkingHoursEnd()));
            stmt.setDouble(10, doctor.getConsultationFee());
            stmt.setBoolean(11, doctor.isActive());
            stmt.setTimestamp(12, Timestamp.valueOf(LocalDateTime.now()));
            stmt.setInt(13, doctor.getDoctorId());
            
            return stmt.executeUpdate() > 0;
        }
    }

    @Override
    public boolean delete(int doctorId) throws SQLException {
        String sql = "DELETE FROM doctors WHERE doctor_id = ?";
        
        try (PreparedStatement stmt = connection.prepareStatement(sql)) {
            stmt.setInt(1, doctorId);
            return stmt.executeUpdate() > 0;
        }
    }

    @Override
    public List<Doctor> getBySpecialization(String specialization) throws SQLException {
        String sql = "SELECT * FROM doctors WHERE LOWER(specialization) LIKE ? ORDER BY last_name, first_name";
        List<Doctor> doctors = new ArrayList<>();
        
        try (PreparedStatement stmt = connection.prepareStatement(sql)) {
            stmt.setString(1, "%" + specialization.toLowerCase() + "%");
            
            try (ResultSet rs = stmt.executeQuery()) {
                while (rs.next()) {
                    doctors.add(mapResultSetToDoctor(rs));
                }
            }
        }
        return doctors;
    }

    @Override
    public Doctor getByLicenseNumber(String licenseNumber) throws SQLException {
        String sql = "SELECT * FROM doctors WHERE license_number = ?";
        
        try (PreparedStatement stmt = connection.prepareStatement(sql)) {
            stmt.setString(1, licenseNumber);
            try (ResultSet rs = stmt.executeQuery()) {
                if (rs.next()) {
                    return mapResultSetToDoctor(rs);
                }
            }
        }
        return null;
    }

    @Override
    public boolean existsByEmail(String email) throws SQLException {
        String sql = "SELECT COUNT(*) FROM doctors WHERE email = ?";
        
        try (PreparedStatement stmt = connection.prepareStatement(sql)) {
            stmt.setString(1, email);
            try (ResultSet rs = stmt.executeQuery()) {
                if (rs.next()) {
                    return rs.getInt(1) > 0;
                }
            }
        }
        return false;
    }

    private Doctor mapResultSetToDoctor(ResultSet rs) throws SQLException {
        Doctor doctor = new Doctor();
        doctor.setDoctorId(rs.getInt("doctor_id"));
        doctor.setFirstName(rs.getString("first_name"));
        doctor.setLastName(rs.getString("last_name"));
        doctor.setSpecialization(rs.getString("specialization"));
        doctor.setPhoneNumber(rs.getString("phone_number"));
        doctor.setEmail(rs.getString("email"));
        doctor.setLicenseNumber(rs.getString("license_number"));
        doctor.setWorkingDays(rs.getString("working_days"));
        doctor.setWorkingHoursStart(rs.getTime("working_hours_start").toLocalTime());
        doctor.setWorkingHoursEnd(rs.getTime("working_hours_end").toLocalTime());
        doctor.setConsultationFee(rs.getDouble("consultation_fee"));
        doctor.setActive(rs.getBoolean("is_active"));
        
        Timestamp createdAt = rs.getTimestamp("created_at");
        if (createdAt != null) {
            doctor.setCreatedAt(createdAt.toLocalDateTime());
        }
        
        Timestamp updatedAt = rs.getTimestamp("updated_at");
        if (updatedAt != null) {
            doctor.setUpdatedAt(updatedAt.toLocalDateTime());
        }
        
        return doctor;
    }
}
