package com.polyclinic.util;

import java.io.FileInputStream;
import java.io.IOException;
import java.sql.Connection;
import java.sql.DriverManager;
import java.sql.SQLException;
import java.util.Properties;

/**
 * DatabaseConnection - Singleton class for managing database connections
 * Supports both SQLite and MySQL databases based on configuration
 */
public class DatabaseConnection {
    private static DatabaseConnection instance;
    private Connection connection;
    private String dbType;
    private Properties properties;

    private DatabaseConnection() {
        loadConfiguration();
        initializeConnection();
    }

    /**
     * Get singleton instance of DatabaseConnection
     */
    public static synchronized DatabaseConnection getInstance() {
        if (instance == null) {
            instance = new DatabaseConnection();
        }
        return instance;
    }

    /**
     * Load database configuration from properties file
     */
    private void loadConfiguration() {
        properties = new Properties();
        try {
            FileInputStream fis = new FileInputStream("src/main/resources/config.properties");
            properties.load(fis);
            dbType = properties.getProperty("database.type", "sqlite");
            fis.close();
        } catch (IOException e) {
            System.err.println("Error loading configuration file: " + e.getMessage());
            dbType = "sqlite"; // Default to SQLite
        }
    }

    /**
     * Initialize database connection based on configuration
     */
    private void initializeConnection() {
        try {
            if ("sqlite".equalsIgnoreCase(dbType)) {
                connectToSQLite();
            } else if ("mysql".equalsIgnoreCase(dbType)) {
                connectToMySQL();
            } else {
                throw new IllegalArgumentException("Unsupported database type: " + dbType);
            }
            System.out.println("Connected to " + dbType.toUpperCase() + " database successfully!");
        } catch (SQLException e) {
            System.err.println("Database connection error: " + e.getMessage());
            e.printStackTrace();
        }
    }

    /**
     * Connect to SQLite database
     */
    private void connectToSQLite() throws SQLException {
        try {
            Class.forName("org.sqlite.JDBC");
            String dbPath = properties.getProperty("sqlite.db.path", "database/polyclinic.db");
            String url = "jdbc:sqlite:" + dbPath;
            connection = DriverManager.getConnection(url);
            
            // Enable foreign key constraints in SQLite
            connection.createStatement().execute("PRAGMA foreign_keys = ON");
        } catch (ClassNotFoundException e) {
            throw new SQLException("SQLite JDBC driver not found", e);
        }
    }

    /**
     * Connect to MySQL database
     */
    private void connectToMySQL() throws SQLException {
        try {
            Class.forName("com.mysql.cj.jdbc.Driver");
            String url = properties.getProperty("mysql.db.url");
            String username = properties.getProperty("mysql.db.username");
            String password = properties.getProperty("mysql.db.password");
            connection = DriverManager.getConnection(url, username, password);
        } catch (ClassNotFoundException e) {
            throw new SQLException("MySQL JDBC driver not found", e);
        }
    }

    /**
     * Get active database connection
     */
    public Connection getConnection() {
        try {
            // Reconnect if connection is closed
            if (connection == null || connection.isClosed()) {
                initializeConnection();
            }
        } catch (SQLException e) {
            System.err.println("Error checking connection: " + e.getMessage());
        }
        return connection;
    }

    /**
     * Get current database type
     */
    public String getDatabaseType() {
        return dbType;
    }

    /**
     * Close database connection
     */
    public void closeConnection() {
        try {
            if (connection != null && !connection.isClosed()) {
                connection.close();
                System.out.println("Database connection closed.");
            }
        } catch (SQLException e) {
            System.err.println("Error closing connection: " + e.getMessage());
        }
    }

    /**
     * Initialize database schema
     */
    public void initializeDatabase() throws SQLException {
        String schemaFile = dbType.equalsIgnoreCase("sqlite") 
            ? "database/schema_sqlite.sql" 
            : "database/schema_mysql.sql";
        
        System.out.println("Database schema should be initialized from: " + schemaFile);
        // Schema initialization is typically done externally or via migration tools
    }
}
