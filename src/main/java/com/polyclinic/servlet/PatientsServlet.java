package com.polyclinic.servlet;

import com.google.gson.Gson;
import com.polyclinic.model.Patient;
import com.polyclinic.service.PatientService;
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
 * Servlet for handling patient operations
 */
public class PatientsServlet extends HttpServlet {
    private final Gson gson = GsonFactory.createGson();
    private final PatientService patientService = new PatientService();

    @Override
    protected void doGet(HttpServletRequest request, HttpServletResponse response) 
            throws ServletException, IOException {
        
        response.setContentType("application/json");
        response.setCharacterEncoding("UTF-8");
        
        String pathInfo = request.getPathInfo();
        
        try {
            if (pathInfo == null || "/".equals(pathInfo)) {
                // Get all patients
                List<Patient> patients = patientService.getAllPatients();
                response.setStatus(HttpServletResponse.SC_OK);
                response.getWriter().write(gson.toJson(patients));
            } else {
                // Get specific patient by ID
                String idStr = pathInfo.substring(1);
                int patientId = Integer.parseInt(idStr);
                Patient patient = patientService.getPatientById(patientId);
                response.setStatus(HttpServletResponse.SC_OK);
                response.getWriter().write(gson.toJson(patient));
            }
        } catch (NumberFormatException e) {
            sendError(response, HttpServletResponse.SC_BAD_REQUEST, "Invalid patient ID");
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
            Patient patient = gson.fromJson(request.getReader(), Patient.class);
            int patientId = patientService.registerPatient(patient);
            
            Map<String, Object> responseData = new HashMap<>();
            responseData.put("success", true);
            responseData.put("patientId", patientId);
            responseData.put("message", "Patient registered successfully");
            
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
        
        try {
            Patient patient = gson.fromJson(request.getReader(), Patient.class);
            boolean updated = patientService.updatePatient(patient);
            
            Map<String, Object> responseData = new HashMap<>();
            responseData.put("success", updated);
            responseData.put("message", updated ? "Patient updated successfully" : "Update failed");
            
            response.setStatus(HttpServletResponse.SC_OK);
            response.getWriter().write(gson.toJson(responseData));
            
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
                sendError(response, HttpServletResponse.SC_BAD_REQUEST, "Patient ID is required");
                return;
            }
            
            String idStr = pathInfo.substring(1);
            int patientId = Integer.parseInt(idStr);
            boolean deleted = patientService.deletePatient(patientId);
            
            Map<String, Object> responseData = new HashMap<>();
            responseData.put("success", deleted);
            responseData.put("message", deleted ? "Patient deleted successfully" : "Delete failed");
            
            response.setStatus(HttpServletResponse.SC_OK);
            response.getWriter().write(gson.toJson(responseData));
            
        } catch (NumberFormatException e) {
            sendError(response, HttpServletResponse.SC_BAD_REQUEST, "Invalid patient ID");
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
