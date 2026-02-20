// Common utilities and authentication check

// Role-based access configuration
// Which pages each role can access (by filename)
const ROLE_ACCESS = {
    ADMIN:        ['dashboard.html','patients.html','doctors.html','appointments.html','records.html','billing.html','admin-verify.html'],
    RECEPTIONIST: ['dashboard.html','patients.html','doctors.html','appointments.html','records.html','billing.html','admin-verify.html'],
    DOCTOR:       ['dashboard.html','patients.html','doctors.html','appointments.html','records.html'],
    PATIENT:      ['dashboard.html','doctors.html','appointments.html']
};

function checkAuth() {
    const user = JSON.parse(sessionStorage.getItem('user'));
    
    if (!user || !user.isLoggedIn) {
        window.location.href = 'login.html';
        return null;
    }

    // Page-level access control — redirect unauthorized users
    const page = window.location.pathname.split('/').pop() || 'dashboard.html';
    const allowed = ROLE_ACCESS[user.role] || [];
    if (allowed.length && !allowed.includes(page)) {
        window.location.href = 'dashboard.html';
        return null;
    }
    
    return user;
}

// Filter navigation links based on role
function applyNavAccess() {
    const user = JSON.parse(sessionStorage.getItem('user'));
    if (!user) return;
    const allowed = ROLE_ACCESS[user.role] || [];
    if (!allowed.length) return;

    document.querySelectorAll('.dash-link').forEach(link => {
        const href = link.getAttribute('href');
        if (href && !allowed.includes(href)) {
            link.style.display = 'none';
        }
    });
}

function logout() {
    sessionStorage.removeItem('user');
    window.location.href = 'login.html';
}

// ---- Theme system ----
(function initTheme() {
    const saved = localStorage.getItem('theme');
    if (saved) document.documentElement.setAttribute('data-theme', saved);
    else if (window.matchMedia('(prefers-color-scheme: dark)').matches) document.documentElement.setAttribute('data-theme', 'dark');
})();

function toggleTheme() {
    const current = document.documentElement.getAttribute('data-theme');
    const next = current === 'dark' ? 'light' : 'dark';
    document.documentElement.setAttribute('data-theme', next === 'light' ? '' : next);
    if (next === 'light') document.documentElement.removeAttribute('data-theme');
    localStorage.setItem('theme', next);
    updateThemeIcons();
}

function updateThemeIcons() {
    const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
    document.querySelectorAll('.theme-toggle').forEach(btn => {
        btn.innerHTML = isDark
            ? '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="5"/><line x1="12" y1="1" x2="12" y2="3"/><line x1="12" y1="21" x2="12" y2="23"/><line x1="4.22" y1="4.22" x2="5.64" y2="5.64"/><line x1="18.36" y1="18.36" x2="19.78" y2="19.78"/><line x1="1" y1="12" x2="3" y2="12"/><line x1="21" y1="12" x2="23" y2="12"/><line x1="4.22" y1="19.78" x2="5.64" y2="18.36"/><line x1="18.36" y1="5.64" x2="19.78" y2="4.22"/></svg>'
            : '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg>';
    });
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
            const roleLabel = user.role === 'ADMIN' ? 'Admin' : user.role === 'DOCTOR' ? 'Doctor' : user.role === 'PATIENT' ? 'Patient' : user.role;
            userDisplay.textContent = `${user.username} · ${roleLabel}`;
        }
    }

    // Apply role-based navigation filtering
    applyNavAccess();

    // Theme toggles
    document.querySelectorAll('.theme-toggle').forEach(btn => {
        btn.addEventListener('click', toggleTheme);
    });
    updateThemeIcons();
});

// API Base URL
const API_BASE_URL = '/poliklinika/api';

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
        const result = await response.json();
        
        if (!response.ok) {
            throw new Error(result.error || `HTTP error! status: ${response.status}`);
        }
        
        return result;
    } catch (error) {
        console.error('API call failed:', error);
        throw error;
    }
}

// === MySQL REST API Functions ===

// Authentication
async function loginAPI(username, password) {
    return await apiCall('/auth/login', 'POST', { username, password });
}

async function logoutAPI() {
    return await apiCall('/auth/logout', 'POST');
}

// Doctors
async function fetchDoctors() {
    return await apiCall('/doctors/');
}

async function fetchDoctor(id) {
    return await apiCall(`/doctors/${id}`);
}

async function createDoctor(doctor) {
    return await apiCall('/doctors/', 'POST', doctor);
}

async function updateDoctor(doctor) {
    return await apiCall('/doctors/', 'PUT', doctor);
}

async function deleteDoctor(id) {
    return await apiCall(`/doctors/${id}`, 'DELETE');
}

// Patients
async function fetchPatients() {
    return await apiCall('/patients/');
}

async function fetchPatient(id) {
    return await apiCall(`/patients/${id}`);
}

async function createPatient(patient) {
    return await apiCall('/patients/', 'POST', patient);
}

async function updatePatient(patient) {
    return await apiCall('/patients/', 'PUT', patient);
}

async function deletePatient(id) {
    return await apiCall(`/patients/${id}`, 'DELETE');
}

// Appointments
async function fetchAppointments(patientId = null, doctorId = null) {
    let url = '/appointments/';
    if (patientId) url += `?patientId=${patientId}`;
    else if (doctorId) url += `?doctorId=${doctorId}`;
    return await apiCall(url);
}

async function fetchAppointment(id) {
    return await apiCall(`/appointments/${id}`);
}

async function createAppointment(appointment) {
    return await apiCall('/appointments/', 'POST', appointment);
}

async function updateAppointment(appointment) {
    return await apiCall('/appointments/', 'PUT', appointment);
}

async function cancelAppointment(id) {
    return await apiCall(`/appointments/cancel/${id}`, 'PUT');
}

async function deleteAppointment(id) {
    return await apiCall(`/appointments/${id}`, 'DELETE');
}

// Local storage helper functions (kept for compatibility)
function getLocalData(key) {
    const data = localStorage.getItem(key);
    return data ? JSON.parse(data) : [];
}

function setLocalData(key, data) {
    localStorage.setItem(key, JSON.stringify(data));
}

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
    const n = document.createElement('div');
    n.className = 'notification';
    n.textContent = message;
    if (type === 'error') { n.style.background = '#ef4444'; n.style.color = '#fff'; }
    document.body.appendChild(n);
    setTimeout(() => { n.remove(); }, 2500);
}

// Escape HTML to prevent XSS
function escapeHtml(text) {
    const map = {
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&#039;'
    };
    return text ? String(text).replace(/[&<>"']/g, m => map[m]) : '';
}
