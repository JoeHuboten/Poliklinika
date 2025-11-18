package com.polyclinic;

import com.polyclinic.model.*;
import com.polyclinic.service.*;
import com.polyclinic.util.DatabaseConnection;

import java.sql.SQLException;
import java.time.LocalDate;
import java.time.LocalTime;
import java.util.List;
import java.util.Scanner;

/**
 * Main application with CLI interface
 */
public class PolyclinicApp {
    private static final Scanner scanner = new Scanner(System.in);
    private static final AuthService authService = new AuthService();
    private static final PatientService patientService = new PatientService();
    private static final DoctorService doctorService = new DoctorService();
    private static final AppointmentService appointmentService = new AppointmentService();

    public static void main(String[] args) {
        System.out.println("==============================================");
        System.out.println("  POLYCLINIC MANAGEMENT SYSTEM");
        System.out.println("==============================================\n");

        // Initialize database
        try {
            DatabaseConnection.getInstance();
            System.out.println("✓ Database connection established");
        } catch (Exception e) {
            System.err.println("✗ Failed to connect to database: " + e.getMessage());
            return;
        }

        // Login
        if (!login()) {
            System.out.println("Login failed. Exiting...");
            return;
        }

        // Main menu loop
        boolean running = true;
        while (running) {
            running = showMainMenu();
        }

        System.out.println("\nThank you for using Polyclinic Management System!");
        DatabaseConnection.getInstance().closeConnection();
    }

    private static boolean login() {
        System.out.println("\n--- LOGIN ---");
        System.out.print("Username: ");
        String username = scanner.nextLine();
        System.out.print("Password: ");
        String password = scanner.nextLine();

        try {
            User user = authService.login(username, password);
            System.out.println("\n✓ Welcome, " + user.getUsername() + " (" + user.getRole() + ")!");
            return true;
        } catch (SQLException | IllegalArgumentException e) {
            System.err.println("✗ Login failed: " + e.getMessage());
            return false;
        }
    }

    private static boolean showMainMenu() {
        System.out.println("\n=== MAIN MENU ===");
        System.out.println("1. Patient Management");
        System.out.println("2. Doctor Management");
        System.out.println("3. Appointment Management");
        System.out.println("4. View Dashboard");
        System.out.println("0. Logout and Exit");
        System.out.print("\nSelect option: ");

        try {
            int choice = Integer.parseInt(scanner.nextLine());
            
            switch (choice) {
                case 1:
                    patientMenu();
                    break;
                case 2:
                    doctorMenu();
                    break;
                case 3:
                    appointmentMenu();
                    break;
                case 4:
                    viewDashboard();
                    break;
                case 0:
                    authService.logout();
                    return false;
                default:
                    System.out.println("Invalid option!");
            }
        } catch (NumberFormatException e) {
            System.out.println("Please enter a valid number!");
        }
        
        return true;
    }

    private static void patientMenu() {
        System.out.println("\n--- PATIENT MANAGEMENT ---");
        System.out.println("1. Register New Patient");
        System.out.println("2. View All Patients");
        System.out.println("3. Search Patient");
        System.out.println("4. Update Patient");
        System.out.println("0. Back");
        System.out.print("\nSelect option: ");

        try {
            int choice = Integer.parseInt(scanner.nextLine());
            
            switch (choice) {
                case 1:
                    registerPatient();
                    break;
                case 2:
                    viewAllPatients();
                    break;
                case 3:
                    searchPatient();
                    break;
                case 4:
                    System.out.println("Update patient feature - to be implemented");
                    break;
                case 0:
                    return;
                default:
                    System.out.println("Invalid option!");
            }
        } catch (NumberFormatException e) {
            System.out.println("Please enter a valid number!");
        }
    }

    private static void registerPatient() {
        try {
            System.out.println("\n--- REGISTER NEW PATIENT ---");
            System.out.print("First Name: ");
            String firstName = scanner.nextLine();
            System.out.print("Last Name: ");
            String lastName = scanner.nextLine();
            System.out.print("Date of Birth (YYYY-MM-DD): ");
            LocalDate dob = LocalDate.parse(scanner.nextLine());
            System.out.print("Gender (Male/Female/Other): ");
            String genderStr = scanner.nextLine();
            System.out.print("Phone Number: ");
            String phone = scanner.nextLine();
            System.out.print("Email: ");
            String email = scanner.nextLine();
            System.out.print("Address: ");
            String address = scanner.nextLine();
            System.out.print("Blood Group (e.g., A+, B-, O+): ");
            String bloodGroup = scanner.nextLine();
            System.out.print("Emergency Contact: ");
            String emergency = scanner.nextLine();

            Patient patient = new Patient(firstName, lastName, dob, 
                                         Patient.Gender.valueOf(genderStr), phone);
            patient.setEmail(email);
            patient.setAddress(address);
            patient.setBloodGroup(bloodGroup);
            patient.setEmergencyContact(emergency);

            int patientId = patientService.registerPatient(patient);
            System.out.println("\n✓ Patient registered successfully! ID: " + patientId);
        } catch (Exception e) {
            System.err.println("✗ Error: " + e.getMessage());
        }
    }

    private static void viewAllPatients() {
        try {
            List<Patient> patients = patientService.getAllPatients();
            System.out.println("\n--- ALL PATIENTS ---");
            System.out.printf("%-5s %-20s %-15s %-30s%n", "ID", "Name", "Phone", "Email");
            System.out.println("─".repeat(75));
            
            for (Patient p : patients) {
                System.out.printf("%-5d %-20s %-15s %-30s%n",
                    p.getPatientId(),
                    p.getFullName(),
                    p.getPhoneNumber(),
                    p.getEmail() != null ? p.getEmail() : "N/A");
            }
            System.out.println("\nTotal patients: " + patients.size());
        } catch (SQLException e) {
            System.err.println("✗ Error: " + e.getMessage());
        }
    }

    private static void searchPatient() {
        try {
            System.out.print("\nEnter patient name to search: ");
            String name = scanner.nextLine();
            
            List<Patient> patients = patientService.searchPatientsByName(name);
            if (patients.isEmpty()) {
                System.out.println("No patients found.");
            } else {
                System.out.println("\n--- SEARCH RESULTS ---");
                for (Patient p : patients) {
                    System.out.printf("ID: %d | Name: %s | Phone: %s | DOB: %s%n",
                        p.getPatientId(), p.getFullName(), p.getPhoneNumber(), p.getDateOfBirth());
                }
            }
        } catch (Exception e) {
            System.err.println("✗ Error: " + e.getMessage());
        }
    }

    private static void doctorMenu() {
        System.out.println("\n--- DOCTOR MANAGEMENT ---");
        System.out.println("1. Add New Doctor");
        System.out.println("2. View All Doctors");
        System.out.println("3. View Active Doctors");
        System.out.println("0. Back");
        System.out.print("\nSelect option: ");

        try {
            int choice = Integer.parseInt(scanner.nextLine());
            
            switch (choice) {
                case 1:
                    System.out.println("Add doctor feature - to be implemented");
                    break;
                case 2:
                    viewAllDoctors();
                    break;
                case 3:
                    viewActiveDoctors();
                    break;
                case 0:
                    return;
                default:
                    System.out.println("Invalid option!");
            }
        } catch (NumberFormatException e) {
            System.out.println("Please enter a valid number!");
        }
    }

    private static void viewAllDoctors() {
        try {
            List<Doctor> doctors = doctorService.getAllDoctors();
            System.out.println("\n--- ALL DOCTORS ---");
            System.out.printf("%-5s %-25s %-20s %-15s%n", "ID", "Name", "Specialization", "Phone");
            System.out.println("─".repeat(70));
            
            for (Doctor d : doctors) {
                System.out.printf("%-5d %-25s %-20s %-15s%n",
                    d.getDoctorId(),
                    d.getFullName(),
                    d.getSpecialization(),
                    d.getPhoneNumber());
            }
            System.out.println("\nTotal doctors: " + doctors.size());
        } catch (SQLException e) {
            System.err.println("✗ Error: " + e.getMessage());
        }
    }

    private static void viewActiveDoctors() {
        try {
            List<Doctor> doctors = doctorService.getAllActiveDoctors();
            System.out.println("\n--- ACTIVE DOCTORS ---");
            for (Doctor d : doctors) {
                System.out.printf("%s - %s (Fee: $%.2f)%n",
                    d.getFullName(), d.getSpecialization(), d.getConsultationFee());
            }
        } catch (SQLException e) {
            System.err.println("✗ Error: " + e.getMessage());
        }
    }

    private static void appointmentMenu() {
        System.out.println("\n--- APPOINTMENT MANAGEMENT ---");
        System.out.println("1. Create New Appointment");
        System.out.println("2. View All Appointments");
        System.out.println("3. View Upcoming Appointments");
        System.out.println("4. Cancel Appointment");
        System.out.println("0. Back");
        System.out.print("\nSelect option: ");

        try {
            int choice = Integer.parseInt(scanner.nextLine());
            
            switch (choice) {
                case 1:
                    createAppointment();
                    break;
                case 2:
                    viewAllAppointments();
                    break;
                case 3:
                    viewUpcomingAppointments();
                    break;
                case 4:
                    System.out.println("Cancel appointment feature - to be implemented");
                    break;
                case 0:
                    return;
                default:
                    System.out.println("Invalid option!");
            }
        } catch (NumberFormatException e) {
            System.out.println("Please enter a valid number!");
        }
    }

    private static void createAppointment() {
        try {
            System.out.println("\n--- CREATE NEW APPOINTMENT ---");
            System.out.print("Patient ID: ");
            int patientId = Integer.parseInt(scanner.nextLine());
            System.out.print("Doctor ID: ");
            int doctorId = Integer.parseInt(scanner.nextLine());
            System.out.print("Appointment Date (YYYY-MM-DD): ");
            LocalDate date = LocalDate.parse(scanner.nextLine());
            System.out.print("Appointment Time (HH:MM): ");
            LocalTime time = LocalTime.parse(scanner.nextLine());
            System.out.print("Reason for visit: ");
            String reason = scanner.nextLine();

            Appointment appointment = new Appointment(patientId, doctorId, date, time);
            appointment.setReason(reason);

            int appointmentId = appointmentService.createAppointment(appointment);
            System.out.println("\n✓ Appointment created successfully! ID: " + appointmentId);
        } catch (Exception e) {
            System.err.println("✗ Error: " + e.getMessage());
        }
    }

    private static void viewAllAppointments() {
        try {
            List<Appointment> appointments = appointmentService.getAllAppointments();
            System.out.println("\n--- ALL APPOINTMENTS ---");
            System.out.printf("%-5s %-20s %-20s %-12s %-8s %-12s%n", 
                "ID", "Patient", "Doctor", "Date", "Time", "Status");
            System.out.println("─".repeat(85));
            
            for (Appointment a : appointments) {
                System.out.printf("%-5d %-20s %-20s %-12s %-8s %-12s%n",
                    a.getAppointmentId(),
                    a.getPatientName() != null ? a.getPatientName() : "ID:" + a.getPatientId(),
                    a.getDoctorName() != null ? a.getDoctorName() : "ID:" + a.getDoctorId(),
                    a.getAppointmentDate(),
                    a.getAppointmentTime(),
                    a.getStatus());
            }
            System.out.println("\nTotal appointments: " + appointments.size());
        } catch (SQLException e) {
            System.err.println("✗ Error: " + e.getMessage());
        }
    }

    private static void viewUpcomingAppointments() {
        try {
            List<Appointment> appointments = appointmentService.getUpcomingAppointments();
            System.out.println("\n--- UPCOMING APPOINTMENTS ---");
            for (Appointment a : appointments) {
                System.out.printf("%s at %s - Patient ID: %d, Doctor ID: %d%n",
                    a.getAppointmentDate(), a.getAppointmentTime(),
                    a.getPatientId(), a.getDoctorId());
            }
            System.out.println("\nTotal upcoming: " + appointments.size());
        } catch (SQLException e) {
            System.err.println("✗ Error: " + e.getMessage());
        }
    }

    private static void viewDashboard() {
        try {
            System.out.println("\n=== DASHBOARD ===");
            
            int totalPatients = patientService.getAllPatients().size();
            int totalDoctors = doctorService.getAllDoctors().size();
            int totalAppointments = appointmentService.getAllAppointments().size();
            int upcomingAppointments = appointmentService.getUpcomingAppointments().size();
            
            System.out.println("┌─────────────────────────────────┐");
            System.out.printf("│ Total Patients:      %-10d │%n", totalPatients);
            System.out.printf("│ Total Doctors:       %-10d │%n", totalDoctors);
            System.out.printf("│ Total Appointments:  %-10d │%n", totalAppointments);
            System.out.printf("│ Upcoming Appts:      %-10d │%n", upcomingAppointments);
            System.out.println("└─────────────────────────────────┘");
        } catch (SQLException e) {
            System.err.println("✗ Error loading dashboard: " + e.getMessage());
        }
    }
}
