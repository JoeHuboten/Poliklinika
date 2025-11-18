package com.polyclinic.dao;

import com.polyclinic.model.Appointment;
import java.sql.SQLException;
import java.time.LocalDate;
import java.util.List;

/**
 * DAO interface for Appointment operations
 */
public interface AppointmentDAO {
    /**
     * Create a new appointment
     */
    int create(Appointment appointment) throws SQLException;

    /**
     * Get appointment by ID
     */
    Appointment getById(int appointmentId) throws SQLException;

    /**
     * Get all appointments
     */
    List<Appointment> getAll() throws SQLException;

    /**
     * Update appointment
     */
    boolean update(Appointment appointment) throws SQLException;

    /**
     * Delete appointment by ID
     */
    boolean delete(int appointmentId) throws SQLException;

    /**
     * Get appointments by patient ID
     */
    List<Appointment> getByPatientId(int patientId) throws SQLException;

    /**
     * Get appointments by doctor ID
     */
    List<Appointment> getByDoctorId(int doctorId) throws SQLException;

    /**
     * Get appointments by date
     */
    List<Appointment> getByDate(LocalDate date) throws SQLException;

    /**
     * Get upcoming appointments
     */
    List<Appointment> getUpcomingAppointments() throws SQLException;

    /**
     * Check if time slot is available
     */
    boolean isTimeSlotAvailable(int doctorId, LocalDate date, String time) throws SQLException;

    /**
     * Get appointments by status
     */
    List<Appointment> getByStatus(Appointment.Status status) throws SQLException;
}
