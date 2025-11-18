package com.polyclinic.service;

import com.polyclinic.dao.UserDAO;
import com.polyclinic.dao.impl.UserDAOImpl;
import com.polyclinic.model.User;

import java.sql.SQLException;

/**
 * Service class for Authentication and User management
 */
public class AuthService {
    private final UserDAO userDAO;
    private User currentUser;

    public AuthService() {
        this.userDAO = new UserDAOImpl();
    }

    /**
     * Authenticate user with username and password
     */
    public User login(String username, String password) throws SQLException {
        if (username == null || username.trim().isEmpty()) {
            throw new IllegalArgumentException("Username is required");
        }
        if (password == null || password.trim().isEmpty()) {
            throw new IllegalArgumentException("Password is required");
        }

        User user = userDAO.authenticate(username, password);
        if (user == null) {
            throw new IllegalArgumentException("Invalid username or password");
        }

        currentUser = user;
        return user;
    }

    /**
     * Logout current user
     */
    public void logout() {
        currentUser = null;
    }

    /**
     * Get currently logged in user
     */
    public User getCurrentUser() {
        return currentUser;
    }

    /**
     * Check if user is logged in
     */
    public boolean isLoggedIn() {
        return currentUser != null;
    }

    /**
     * Create new user (admin only)
     */
    public int createUser(User user) throws SQLException {
        if (user.getUsername() == null || user.getUsername().trim().isEmpty()) {
            throw new IllegalArgumentException("Username is required");
        }
        if (user.getPassword() == null || user.getPassword().trim().isEmpty()) {
            throw new IllegalArgumentException("Password is required");
        }
        if (user.getRole() == null) {
            throw new IllegalArgumentException("Role is required");
        }

        // Check if username already exists
        if (userDAO.existsByUsername(user.getUsername())) {
            throw new IllegalArgumentException("Username already exists");
        }

        // In production, hash the password before storing
        return userDAO.create(user);
    }

    /**
     * Change password for current user
     */
    public boolean changePassword(String oldPassword, String newPassword) throws SQLException {
        if (currentUser == null) {
            throw new IllegalArgumentException("No user logged in");
        }
        if (!currentUser.getPassword().equals(oldPassword)) {
            throw new IllegalArgumentException("Old password is incorrect");
        }
        if (newPassword == null || newPassword.trim().isEmpty()) {
            throw new IllegalArgumentException("New password is required");
        }

        currentUser.setPassword(newPassword);
        return userDAO.update(currentUser);
    }

    /**
     * Check if current user has specific role
     */
    public boolean hasRole(User.Role role) {
        return currentUser != null && currentUser.getRole() == role;
    }

    /**
     * Check if current user is admin
     */
    public boolean isAdmin() {
        return hasRole(User.Role.ADMIN);
    }
}
