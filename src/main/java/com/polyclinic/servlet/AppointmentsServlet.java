package com.polyclinic.servlet;

import com.google.gson.Gson;
import com.polyclinic.model.Appointment;
import com.polyclinic.service.AppointmentService;
import com.polyclinic.util.GsonFactory;
import javax.servlet.ServletException;
import javax.servlet.http.HttpServlet;
import javax.servlet.http.HttpServletRequest;
import javax.servlet.http.HttpServletResponse;

import java.io.IOException;
import java.sql.SQLException;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

/**
 * Servlet for handling appointment operations
 */
public class AppointmentsServlet extends HttpServlet {
    private final Gson gson = GsonFactory.createGson();
    private final AppointmentService appointmentService = new AppointmentService();

    @Override
    protected void doGet(HttpServletRequest request, HttpServletResponse response) 
            throws ServletException, IOException {
        
        response.setContentType("application/json");
        response.setCharacterEncoding("UTF-8");
        
        String pathInfo = request.getPathInfo();
        String patientIdParam = request.getParameter("patientId");
        String doctorIdParam = request.getParameter("doctorId");
        
        try {
            List<Appointment> appointments;
            
            if (patientIdParam != null) {
                // Get appointments by patient ID
                int patientId = Integer.parseInt(patientIdParam);
                appointments = appointmentService.getPatientAppointments(patientId);
            } else if (doctorIdParam != null) {
                // Get appointments by doctor ID
                int doctorId = Integer.parseInt(doctorIdParam);
                appointments = appointmentService.getDoctorAppointments(doctorId);
            } else if (pathInfo != null && !"/".equals(pathInfo)) {
                // Get specific appointment by ID
                String idStr = pathInfo.substring(1);
                int appointmentId = Integer.parseInt(idStr);
                Appointment appointment = appointmentService.getAppointmentById(appointmentId);
                response.setStatus(HttpServletResponse.SC_OK);
                response.getWriter().write(gson.toJson(appointment));
                return;
            } else {
                // Get all appointments
                appointments = appointmentService.getAllAppointments();
            }
            
            response.setStatus(HttpServletResponse.SC_OK);
            response.getWriter().write(gson.toJson(appointments));
            
        } catch (NumberFormatException e) {
            sendError(response, HttpServletResponse.SC_BAD_REQUEST, "Invalid ID parameter");
        } catch (IllegalArgumentException e) {
            sendError(response, HttpServletResponse.SC_NOT_FOUND, e.getMessage());
        } catch (SQLException e) {
            sendError(response, HttpServletResponse.SC_INTERNAL_SERVER_ERROR, 
                "Database error: " + e.getMessage());
        }
    }

    @Override
    protected void doPost(HttpServletRequest request, HttpServletResponse response) 
            throws ServletException, IOException {
        
        response.setContentType("application/json");
        response.setCharacterEncoding("UTF-8");
        
        try {
            Appointment appointment = gson.fromJson(request.getReader(), Appointment.class);
            int appointmentId = appointmentService.createAppointment(appointment);
            
            Map<String, Object> responseData = new HashMap<>();
            responseData.put("success", true);
            responseData.put("appointmentId", appointmentId);
            responseData.put("message", "Appointment created successfully");
            
            response.setStatus(HttpServletResponse.SC_CREATED);
            response.getWriter().write(gson.toJson(responseData));
            
        } catch (IllegalArgumentException e) {
            sendError(response, HttpServletResponse.SC_BAD_REQUEST, e.getMessage());
        } catch (SQLException e) {
            sendError(response, HttpServletResponse.SC_INTERNAL_SERVER_ERROR, 
                "Database error: " + e.getMessage());
        }
    }

    @Override
    protected void doPut(HttpServletRequest request, HttpServletResponse response) 
            throws ServletException, IOException {
        
        response.setContentType("application/json");
        response.setCharacterEncoding("UTF-8");
        
        String pathInfo = request.getPathInfo();
        
        try {
            if (pathInfo != null && pathInfo.contains("/cancel/")) {
                // Cancel appointment
                String idStr = pathInfo.substring(pathInfo.lastIndexOf("/") + 1);
                int appointmentId = Integer.parseInt(idStr);
                boolean cancelled = appointmentService.cancelAppointment(appointmentId);
                
                Map<String, Object> responseData = new HashMap<>();
                responseData.put("success", cancelled);
                responseData.put("message", cancelled ? "Appointment cancelled" : "Cancellation failed");
                
                response.setStatus(HttpServletResponse.SC_OK);
                response.getWriter().write(gson.toJson(responseData));
            } else {
                // Update appointment
                Appointment appointment = gson.fromJson(request.getReader(), Appointment.class);
                boolean updated = appointmentService.updateAppointment(appointment);
                
                Map<String, Object> responseData = new HashMap<>();
                responseData.put("success", updated);
                responseData.put("message", updated ? "Appointment updated" : "Update failed");
                
                response.setStatus(HttpServletResponse.SC_OK);
                response.getWriter().write(gson.toJson(responseData));
            }
            
        } catch (NumberFormatException e) {
            sendError(response, HttpServletResponse.SC_BAD_REQUEST, "Invalid appointment ID");
        } catch (IllegalArgumentException e) {
            sendError(response, HttpServletResponse.SC_BAD_REQUEST, e.getMessage());
        } catch (SQLException e) {
            sendError(response, HttpServletResponse.SC_INTERNAL_SERVER_ERROR, 
                "Database error: " + e.getMessage());
        }
    }

    @Override
    protected void doDelete(HttpServletRequest request, HttpServletResponse response) 
            throws ServletException, IOException {
        
        response.setContentType("application/json");
        response.setCharacterEncoding("UTF-8");
        
        String pathInfo = request.getPathInfo();
        
        try {
            if (pathInfo == null || "/".equals(pathInfo)) {
                sendError(response, HttpServletResponse.SC_BAD_REQUEST, "Appointment ID is required");
                return;
            }
            
            String idStr = pathInfo.substring(1);
            int appointmentId = Integer.parseInt(idStr);
            boolean deleted = appointmentService.deleteAppointment(appointmentId);
            
            Map<String, Object> responseData = new HashMap<>();
            responseData.put("success", deleted);
            responseData.put("message", deleted ? "Appointment deleted" : "Delete failed");
            
            response.setStatus(HttpServletResponse.SC_OK);
            response.getWriter().write(gson.toJson(responseData));
            
        } catch (NumberFormatException e) {
            sendError(response, HttpServletResponse.SC_BAD_REQUEST, "Invalid appointment ID");
        } catch (IllegalArgumentException e) {
            sendError(response, HttpServletResponse.SC_NOT_FOUND, e.getMessage());
        } catch (SQLException e) {
            sendError(response, HttpServletResponse.SC_INTERNAL_SERVER_ERROR, 
                "Database error: " + e.getMessage());
        }
    }

    private void sendError(HttpServletResponse response, int status, String message) 
            throws IOException {
        Map<String, Object> error = new HashMap<>();
        error.put("success", false);
        error.put("error", message);
        
        response.setStatus(status);
        response.getWriter().write(gson.toJson(error));
    }
}
