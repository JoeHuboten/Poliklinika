// Dashboard functionality
document.addEventListener('DOMContentLoaded', function() {
    const user = checkAuth();
    if (!user) return;

    loadDashboardData();
});

async function loadDashboardData() {
    try {
        // Load statistics
        loadStatistics();
        
        // Load recent patients
        loadRecentPatients();
        
        // Load today's appointments
        loadTodayAppointments();
    } catch (error) {
        console.error('Error loading dashboard data:', error);
    }
}

function loadStatistics() {
    const patients = getLocalData('patients');
    const doctors = getLocalData('doctors');
    const appointments = getLocalData('appointments');
    
    const today = new Date().toISOString().split('T')[0];
    const upcomingAppointments = appointments.filter(apt => 
        apt.appointmentDate >= today && apt.status === 'SCHEDULED'
    );
    
    document.getElementById('totalPatients').textContent = patients.length;
    document.getElementById('totalDoctors').textContent = doctors.length;
    document.getElementById('totalAppointments').textContent = appointments.length;
    document.getElementById('upcomingAppointments').textContent = upcomingAppointments.length;
}

function loadRecentPatients() {
    const patients = getLocalData('patients');
    const recentPatients = patients.slice(-5).reverse();
    
    const container = document.getElementById('recentPatients');
    
    if (recentPatients.length === 0) {
        container.innerHTML = '<p class="loading">No patients registered yet</p>';
        return;
    }
    
    container.innerHTML = recentPatients.map(patient => `
        <div class="data-list-item">
            <div>
                <strong>${patient.firstName} ${patient.lastName}</strong><br>
                <small>${patient.phoneNumber}</small>
            </div>
            <div>
                <small>${formatDate(patient.dateOfBirth)}</small>
            </div>
        </div>
    `).join('');
}

function loadTodayAppointments() {
    const appointments = getLocalData('appointments');
    const today = new Date().toISOString().split('T')[0];
    const todayAppointments = appointments.filter(apt => apt.appointmentDate === today);
    
    const container = document.getElementById('todayAppointments');
    
    if (todayAppointments.length === 0) {
        container.innerHTML = '<p class="loading">No appointments scheduled for today</p>';
        return;
    }
    
    container.innerHTML = todayAppointments.map(apt => `
        <div class="data-list-item">
            <div>
                <strong>${apt.patientName || 'Patient ID: ' + apt.patientId}</strong><br>
                <small>with ${apt.doctorName || 'Doctor ID: ' + apt.doctorId}</small>
            </div>
            <div>
                <span class="status-badge status-${apt.status.toLowerCase()}">${apt.status}</span><br>
                <small>${apt.appointmentTime}</small>
            </div>
        </div>
    `).join('');
}
