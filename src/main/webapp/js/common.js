// Common utilities and authentication check
function checkAuth() {
    const user = JSON.parse(sessionStorage.getItem('user'));
    
    if (!user || !user.isLoggedIn) {
        window.location.href = 'login.html';
        return null;
    }
    
    return user;
}

function logout() {
    sessionStorage.removeItem('user');
    window.location.href = 'login.html';
}

// Setup logout button
document.addEventListener('DOMContentLoaded', function() {
    const logoutBtn = document.getElementById('logoutBtn');
    if (logoutBtn) {
        logoutBtn.addEventListener('click', logout);
    }

    // Display user info
    const userDisplay = document.getElementById('userDisplay');
    if (userDisplay) {
        const user = checkAuth();
        if (user) {
            userDisplay.textContent = `Welcome, ${user.username} (${user.role})`;
        }
    }
});

// API Base URL (for future backend integration)
const API_BASE_URL = '/api';

// Utility function for API calls
async function apiCall(endpoint, method = 'GET', data = null) {
    const options = {
        method: method,
        headers: {
            'Content-Type': 'application/json',
        }
    };

    if (data) {
        options.body = JSON.stringify(data);
    }

    try {
        const response = await fetch(API_BASE_URL + endpoint, options);
        
        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }
        
        return await response.json();
    } catch (error) {
        console.error('API call failed:', error);
        throw error;
    }
}

// Local storage mock data functions (for demo purposes)
function getLocalData(key) {
    const data = localStorage.getItem(key);
    return data ? JSON.parse(data) : [];
}

function setLocalData(key, data) {
    localStorage.setItem(key, JSON.stringify(data));
}

// Initialize mock data if not present
function initializeMockData() {
    if (!localStorage.getItem('patients')) {
        const mockPatients = [
            {
                patientId: 1,
                firstName: 'Alice',
                lastName: 'Anderson',
                dateOfBirth: '1990-05-15',
                gender: 'Female',
                phoneNumber: '+1987654321',
                email: 'alice.anderson@email.com',
                address: '123 Main St, City',
                bloodGroup: 'A+',
                emergencyContact: '+1987654320'
            },
            {
                patientId: 2,
                firstName: 'Bob',
                lastName: 'Williams',
                dateOfBirth: '1985-08-22',
                gender: 'Male',
                phoneNumber: '+1987654322',
                email: 'bob.williams@email.com',
                address: '456 Oak Ave, City',
                bloodGroup: 'B+',
                emergencyContact: '+1987654323'
            }
        ];
        setLocalData('patients', mockPatients);
    }

    if (!localStorage.getItem('doctors')) {
        const mockDoctors = [
            {
                doctorId: 1,
                firstName: 'John',
                lastName: 'Smith',
                specialization: 'General Physician',
                phoneNumber: '+1234567890',
                email: 'john.smith@polyclinic.com',
                licenseNumber: 'DOC001',
                workingDays: 'Mon,Tue,Wed,Thu,Fri',
                workingHoursStart: '09:00',
                workingHoursEnd: '17:00',
                consultationFee: 50.00,
                isActive: true
            },
            {
                doctorId: 2,
                firstName: 'Sarah',
                lastName: 'Johnson',
                specialization: 'Cardiologist',
                phoneNumber: '+1234567891',
                email: 'sarah.johnson@polyclinic.com',
                licenseNumber: 'DOC002',
                workingDays: 'Mon,Wed,Fri',
                workingHoursStart: '10:00',
                workingHoursEnd: '16:00',
                consultationFee: 100.00,
                isActive: true
            }
        ];
        setLocalData('doctors', mockDoctors);
    }

    if (!localStorage.getItem('appointments')) {
        const mockAppointments = [
            {
                appointmentId: 1,
                patientId: 1,
                doctorId: 1,
                appointmentDate: new Date().toISOString().split('T')[0],
                appointmentTime: '10:00',
                status: 'SCHEDULED',
                reason: 'Regular checkup',
                patientName: 'Alice Anderson',
                doctorName: 'Dr. John Smith'
            }
        ];
        setLocalData('appointments', mockAppointments);
    }
}

// Initialize on page load
initializeMockData();

// Format date for display
function formatDate(dateString) {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', { 
        year: 'numeric', 
        month: 'short', 
        day: 'numeric' 
    });
}

// Show notification
function showNotification(message, type = 'success') {
    // Simple alert for now - can be enhanced with custom notification component
    alert(message);
}
