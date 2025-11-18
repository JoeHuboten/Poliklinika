package com.polyclinic.dao;

import com.polyclinic.model.User;
import java.sql.SQLException;
import java.util.List;

/**
 * DAO interface for User operations
 */
public interface UserDAO {
    /**
     * Create a new user
     */
    int create(User user) throws SQLException;

    /**
     * Get user by ID
     */
    User getById(int userId) throws SQLException;

    /**
     * Get user by username
     */
    User getByUsername(String username) throws SQLException;

    /**
     * Get all users
     */
    List<User> getAll() throws SQLException;

    /**
     * Update user
     */
    boolean update(User user) throws SQLException;

    /**
     * Delete user by ID
     */
    boolean delete(int userId) throws SQLException;

    /**
     * Authenticate user
     */
    User authenticate(String username, String password) throws SQLException;

    /**
     * Check if username exists
     */
    boolean existsByUsername(String username) throws SQLException;
}
