package com.polyclinic.servlet;

import com.google.gson.Gson;
import com.polyclinic.model.User;
import com.polyclinic.service.AuthService;
import com.polyclinic.util.GsonFactory;
import javax.servlet.ServletException;
import javax.servlet.http.HttpServlet;
import javax.servlet.http.HttpServletRequest;
import javax.servlet.http.HttpServletResponse;
import javax.servlet.http.HttpSession;

import java.io.IOException;
import java.sql.SQLException;
import java.util.HashMap;
import java.util.Map;

/**
 * Servlet for handling user login/logout
 */
public class LoginServlet extends HttpServlet {
    private final Gson gson = GsonFactory.createGson();
    private final AuthService authService = new AuthService();

    @Override
    protected void doPost(HttpServletRequest request, HttpServletResponse response) 
            throws ServletException, IOException {
        
        response.setContentType("application/json");
        response.setCharacterEncoding("UTF-8");
        
        String pathInfo = request.getPathInfo();
        
        if ("/login".equals(pathInfo)) {
            handleLogin(request, response);
        } else if ("/logout".equals(pathInfo)) {
            handleLogout(request, response);
        } else {
            sendError(response, HttpServletResponse.SC_NOT_FOUND, "Endpoint not found");
        }
    }

    private void handleLogin(HttpServletRequest request, HttpServletResponse response) 
            throws IOException {
        try {
            // Parse request JSON
            Map<String, String> credentials = gson.fromJson(request.getReader(), Map.class);
            String username = credentials.get("username");
            String password = credentials.get("password");

            // Authenticate user
            User user = authService.login(username, password);

            // Create session
            HttpSession session = request.getSession(true);
            session.setAttribute("user", user);
            session.setAttribute("userId", user.getUserId());
            session.setAttribute("username", user.getUsername());
            session.setAttribute("role", user.getRole());

            // Send response
            Map<String, Object> responseData = new HashMap<>();
            responseData.put("success", true);
            responseData.put("user", user);
            
            response.setStatus(HttpServletResponse.SC_OK);
            response.getWriter().write(gson.toJson(responseData));

        } catch (IllegalArgumentException e) {
            sendError(response, HttpServletResponse.SC_UNAUTHORIZED, e.getMessage());
        } catch (SQLException e) {
            sendError(response, HttpServletResponse.SC_INTERNAL_SERVER_ERROR, 
                "Database error: " + e.getMessage());
        }
    }

    private void handleLogout(HttpServletRequest request, HttpServletResponse response) 
            throws IOException {
        HttpSession session = request.getSession(false);
        if (session != null) {
            session.invalidate();
        }
        
        authService.logout();
        
        Map<String, Object> responseData = new HashMap<>();
        responseData.put("success", true);
        responseData.put("message", "Logged out successfully");
        
        response.setStatus(HttpServletResponse.SC_OK);
        response.getWriter().write(gson.toJson(responseData));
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
