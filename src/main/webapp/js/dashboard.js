// Dashboard functionality
document.addEventListener('DOMContentLoaded', function() {
    const user = checkAuth();
    if (!user) return;

    loadDashboardData(user);
});

async function loadDashboardData(user) {
    try {
        loadStatistics(user);
        if (user.role !== 'PATIENT') loadRecentPatients();
        loadTodayAppointments(user);
    } catch (error) {
        console.error('Error loading dashboard data:', error);
    }
}

function loadStatistics(user) {
    const patients = getLocalData('patients');
    const doctors = getLocalData('doctors');
    const appointments = getLocalData('appointments');
    
    const today = new Date().toISOString().split('T')[0];

    if (user.role === 'PATIENT') {
        // Patient sees only their own data
        const myAppts = appointments.filter(a => String(a.patientId) === String(user.userId) || (a.patientName && a.patientName.toLowerCase().includes(user.username.toLowerCase().split(' ')[0])));
        const myUpcoming = myAppts.filter(a => a.appointmentDate >= today && a.status === 'SCHEDULED');

        const apptsLabel = document.getElementById('apptsLabel');
        const upcomingLabel = document.getElementById('upcomingLabel');
        if (apptsLabel) apptsLabel.textContent = 'My appointments';
        if (upcomingLabel) upcomingLabel.textContent = 'My upcoming';

        document.getElementById('totalAppointments').textContent = myAppts.length;
        document.getElementById('upcomingAppointments').textContent = myUpcoming.length;
    } else if (user.role === 'DOCTOR') {
        const myAppts = appointments.filter(a => String(a.doctorId) === String(user.userId) || (a.doctorName && a.doctorName.toLowerCase().includes(user.username.toLowerCase().split(' ')[0])));
        const myUpcoming = myAppts.filter(a => a.appointmentDate >= today && a.status === 'SCHEDULED');

        document.getElementById('totalPatients').textContent = patients.length;
        document.getElementById('totalDoctors').textContent = doctors.length;
        document.getElementById('totalAppointments').textContent = myAppts.length;
        document.getElementById('upcomingAppointments').textContent = myUpcoming.length;
    } else {
        const upcomingAppointments = appointments.filter(apt => 
            apt.appointmentDate >= today && apt.status === 'SCHEDULED'
        );
        document.getElementById('totalPatients').textContent = patients.length;
        document.getElementById('totalDoctors').textContent = doctors.length;
        document.getElementById('totalAppointments').textContent = appointments.length;
        document.getElementById('upcomingAppointments').textContent = upcomingAppointments.length;
    }
}

function loadRecentPatients() {
    const patients = getLocalData('patients');
    const recentPatients = patients.slice(-5).reverse();
    
    const container = document.getElementById('recentPatients');
    
    if (recentPatients.length === 0) {
        container.innerHTML = '<p class="loading">No patients registered yet</p>';
        return;
    }
    
    const colors = ['pr','cy','pk','gn','am'];
    container.innerHTML = recentPatients.map((patient, i) => {
        const initials = (patient.firstName[0] + patient.lastName[0]).toUpperCase();
        return `
        <div class="pt-item">
            <div class="pt-avatar">${initials}</div>
            <div class="pt-info">
                <div class="pt-name">${patient.firstName} ${patient.lastName}</div>
                <div class="pt-contact">${patient.phoneNumber || patient.email || ''}</div>
            </div>
            <div class="pt-date">${formatDate(patient.dateOfBirth)}</div>
        </div>`;
    }).join('');
}

function loadTodayAppointments(user) {
    const appointments = getLocalData('appointments');
    const today = new Date().toISOString().split('T')[0];
    let todayAppointments = appointments.filter(apt => apt.appointmentDate === today);

    // Filter by role
    if (user && user.role === 'PATIENT') {
        todayAppointments = todayAppointments.filter(a => String(a.patientId) === String(user.userId) || (a.patientName && a.patientName.toLowerCase().includes(user.username.toLowerCase().split(' ')[0])));
    } else if (user && user.role === 'DOCTOR') {
        todayAppointments = todayAppointments.filter(a => String(a.doctorId) === String(user.userId) || (a.doctorName && a.doctorName.toLowerCase().includes(user.username.toLowerCase().split(' ')[0])));
    }
    
    const container = document.getElementById('todayAppointments');
    
    // Update count badge
    const countEl = document.getElementById('todayCount');
    if (countEl) countEl.textContent = todayAppointments.length;
    
    if (todayAppointments.length === 0) {
        container.innerHTML = '<p class="loading">No appointments scheduled for today</p>';
        return;
    }
    
    container.innerHTML = todayAppointments.map(apt => {
        const status = (apt.status || 'scheduled').toLowerCase();
        return `
        <div class="tl-item">
            <div class="tl-dot ${status}"></div>
            <div class="tl-content">
                <div class="tl-name">${apt.patientName || 'Patient ID: ' + apt.patientId}</div>
                <div class="tl-detail">with ${apt.doctorName || 'Doctor ID: ' + apt.doctorId}</div>
            </div>
            <div class="tl-time">${apt.appointmentTime || ''}</div>
            <span class="tl-status ${status}">${apt.status}</span>
        </div>`;
    }).join('');
}
