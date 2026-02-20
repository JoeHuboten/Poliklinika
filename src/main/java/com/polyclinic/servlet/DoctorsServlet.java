package com.polyclinic.servlet;

import com.google.gson.Gson;
import com.polyclinic.model.Doctor;
import com.polyclinic.service.DoctorService;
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
 * Servlet for handling doctor operations
 */
public class DoctorsServlet extends HttpServlet {
    private final Gson gson = GsonFactory.createGson();
    private final DoctorService doctorService = new DoctorService();

    @Override
    protected void doGet(HttpServletRequest request, HttpServletResponse response) 
            throws ServletException, IOException {
        
        response.setContentType("application/json");
        response.setCharacterEncoding("UTF-8");
        
        String pathInfo = request.getPathInfo();
        
        try {
            if (pathInfo == null || "/".equals(pathInfo)) {
                // Get all doctors
                List<Doctor> doctors = doctorService.getAllActiveDoctors();
                response.setStatus(HttpServletResponse.SC_OK);
                response.getWriter().write(gson.toJson(doctors));
            } else {
                // Get specific doctor by ID
                String idStr = pathInfo.substring(1);
                int doctorId = Integer.parseInt(idStr);
                Doctor doctor = doctorService.getDoctorById(doctorId);
                response.setStatus(HttpServletResponse.SC_OK);
                response.getWriter().write(gson.toJson(doctor));
            }
        } catch (NumberFormatException e) {
            sendError(response, HttpServletResponse.SC_BAD_REQUEST, "Invalid doctor ID");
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
            Doctor doctor = gson.fromJson(request.getReader(), Doctor.class);
            int doctorId = doctorService.registerDoctor(doctor);
            
            Map<String, Object> responseData = new HashMap<>();
            responseData.put("success", true);
            responseData.put("doctorId", doctorId);
            responseData.put("message", "Doctor registered successfully");
            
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
            Doctor doctor = gson.fromJson(request.getReader(), Doctor.class);
            boolean updated = doctorService.updateDoctor(doctor);
            
            Map<String, Object> responseData = new HashMap<>();
            responseData.put("success", updated);
            responseData.put("message", updated ? "Doctor updated successfully" : "Update failed");
            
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
                sendError(response, HttpServletResponse.SC_BAD_REQUEST, "Doctor ID is required");
                return;
            }
            
            String idStr = pathInfo.substring(1);
            int doctorId = Integer.parseInt(idStr);
            boolean deleted = doctorService.deleteDoctor(doctorId);
            
            Map<String, Object> responseData = new HashMap<>();
            responseData.put("success", deleted);
            responseData.put("message", deleted ? "Doctor deleted successfully" : "Delete failed");
            
            response.setStatus(HttpServletResponse.SC_OK);
            response.getWriter().write(gson.toJson(responseData));
            
        } catch (NumberFormatException e) {
            sendError(response, HttpServletResponse.SC_BAD_REQUEST, "Invalid doctor ID");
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
