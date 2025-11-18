package com.polyclinic.service;

import com.polyclinic.dao.PatientDAO;
import com.polyclinic.dao.impl.PatientDAOImpl;
import com.polyclinic.model.Patient;

import java.sql.SQLException;
import java.util.List;

/**
 * Service class for Patient business logic
 */
public class PatientService {
    private final PatientDAO patientDAO;

    public PatientService() {
        this.patientDAO = new PatientDAOImpl();
    }

    public int registerPatient(Patient patient) throws SQLException {
        // Validate patient data
        if (patient.getFirstName() == null || patient.getFirstName().trim().isEmpty()) {
            throw new IllegalArgumentException("First name is required");
        }
        if (patient.getLastName() == null || patient.getLastName().trim().isEmpty()) {
            throw new IllegalArgumentException("Last name is required");
        }
        if (patient.getPhoneNumber() == null || patient.getPhoneNumber().trim().isEmpty()) {
            throw new IllegalArgumentException("Phone number is required");
        }
        if (patient.getDateOfBirth() == null) {
            throw new IllegalArgumentException("Date of birth is required");
        }

        // Check if phone number already exists
        if (patientDAO.existsByPhoneNumber(patient.getPhoneNumber())) {
            throw new IllegalArgumentException("Phone number already registered");
        }

        return patientDAO.create(patient);
    }

    public Patient getPatientById(int patientId) throws SQLException {
        Patient patient = patientDAO.getById(patientId);
        if (patient == null) {
            throw new IllegalArgumentException("Patient not found with ID: " + patientId);
        }
        return patient;
    }

    public List<Patient> getAllPatients() throws SQLException {
        return patientDAO.getAll();
    }

    public boolean updatePatient(Patient patient) throws SQLException {
        if (patient.getPatientId() <= 0) {
            throw new IllegalArgumentException("Invalid patient ID");
        }
        
        // Check if patient exists
        Patient existing = patientDAO.getById(patient.getPatientId());
        if (existing == null) {
            throw new IllegalArgumentException("Patient not found");
        }

        return patientDAO.update(patient);
    }

    public boolean deletePatient(int patientId) throws SQLException {
        Patient existing = patientDAO.getById(patientId);
        if (existing == null) {
            throw new IllegalArgumentException("Patient not found");
        }
        return patientDAO.delete(patientId);
    }

    public List<Patient> searchPatientsByName(String name) throws SQLException {
        if (name == null || name.trim().isEmpty()) {
            throw new IllegalArgumentException("Search name cannot be empty");
        }
        return patientDAO.searchByName(name);
    }

    public Patient getPatientByPhoneNumber(String phoneNumber) throws SQLException {
        if (phoneNumber == null || phoneNumber.trim().isEmpty()) {
            throw new IllegalArgumentException("Phone number cannot be empty");
        }
        return patientDAO.getByPhoneNumber(phoneNumber);
    }
}
