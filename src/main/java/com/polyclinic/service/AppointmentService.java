package com.polyclinic.service;

import com.polyclinic.dao.AppointmentDAO;
import com.polyclinic.dao.impl.AppointmentDAOImpl;
import com.polyclinic.model.Appointment;

import java.sql.SQLException;
import java.time.LocalDate;
import java.util.List;

/**
 * Service class for Appointment business logic
 */
public class AppointmentService {
    private final AppointmentDAO appointmentDAO;

    public AppointmentService() {
        this.appointmentDAO = new AppointmentDAOImpl();
    }

    public int createAppointment(Appointment appointment) throws SQLException {
        // Validate appointment data
        if (appointment.getPatientId() <= 0) {
            throw new IllegalArgumentException("Valid patient ID is required");
        }
        if (appointment.getDoctorId() <= 0) {
            throw new IllegalArgumentException("Valid doctor ID is required");
        }
        if (appointment.getAppointmentDate() == null) {
            throw new IllegalArgumentException("Appointment date is required");
        }
        if (appointment.getAppointmentTime() == null) {
            throw new IllegalArgumentException("Appointment time is required");
        }

        // Validate appointment is not in the past
        if (appointment.getAppointmentDate().isBefore(LocalDate.now())) {
            throw new IllegalArgumentException("Cannot book appointments in the past");
        }

        // Check if time slot is available
        String timeStr = appointment.getAppointmentTime().toString();
        if (!appointmentDAO.isTimeSlotAvailable(appointment.getDoctorId(), 
                                                 appointment.getAppointmentDate(), 
                                                 timeStr)) {
            throw new IllegalArgumentException("Time slot is not available");
        }

        return appointmentDAO.create(appointment);
    }

    public Appointment getAppointmentById(int appointmentId) throws SQLException {
        Appointment appointment = appointmentDAO.getById(appointmentId);
        if (appointment == null) {
            throw new IllegalArgumentException("Appointment not found with ID: " + appointmentId);
        }
        return appointment;
    }

    public List<Appointment> getAllAppointments() throws SQLException {
        return appointmentDAO.getAll();
    }

    public boolean updateAppointment(Appointment appointment) throws SQLException {
        if (appointment.getAppointmentId() <= 0) {
            throw new IllegalArgumentException("Invalid appointment ID");
        }
        
        Appointment existing = appointmentDAO.getById(appointment.getAppointmentId());
        if (existing == null) {
            throw new IllegalArgumentException("Appointment not found");
        }

        return appointmentDAO.update(appointment);
    }

    public boolean cancelAppointment(int appointmentId) throws SQLException {
        Appointment appointment = appointmentDAO.getById(appointmentId);
        if (appointment == null) {
            throw new IllegalArgumentException("Appointment not found");
        }
        
        appointment.setStatus(Appointment.Status.CANCELLED);
        return appointmentDAO.update(appointment);
    }

    public boolean deleteAppointment(int appointmentId) throws SQLException {
        Appointment existing = appointmentDAO.getById(appointmentId);
        if (existing == null) {
            throw new IllegalArgumentException("Appointment not found");
        }
        return appointmentDAO.delete(appointmentId);
    }

    public List<Appointment> getPatientAppointments(int patientId) throws SQLException {
        if (patientId <= 0) {
            throw new IllegalArgumentException("Invalid patient ID");
        }
        return appointmentDAO.getByPatientId(patientId);
    }

    public List<Appointment> getDoctorAppointments(int doctorId) throws SQLException {
        if (doctorId <= 0) {
            throw new IllegalArgumentException("Invalid doctor ID");
        }
        return appointmentDAO.getByDoctorId(doctorId);
    }

    public List<Appointment> getAppointmentsByDate(LocalDate date) throws SQLException {
        if (date == null) {
            throw new IllegalArgumentException("Date cannot be null");
        }
        return appointmentDAO.getByDate(date);
    }

    public List<Appointment> getUpcomingAppointments() throws SQLException {
        return appointmentDAO.getUpcomingAppointments();
    }

    public boolean completeAppointment(int appointmentId) throws SQLException {
        Appointment appointment = appointmentDAO.getById(appointmentId);
        if (appointment == null) {
            throw new IllegalArgumentException("Appointment not found");
        }
        
        appointment.setStatus(Appointment.Status.COMPLETED);
        return appointmentDAO.update(appointment);
    }
}
