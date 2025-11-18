// Appointments management functionality
let currentAppointmentId = null;

document.addEventListener('DOMContentLoaded', function() {
    const user = checkAuth();
    if (!user) return;

    loadAppointments();
    setupEventListeners();
    loadPatientOptions();
    loadDoctorOptions();
});

function setupEventListeners() {
    // Add appointment button
    document.getElementById('addAppointmentBtn').addEventListener('click', () => {
        currentAppointmentId = null;
        document.getElementById('appointmentForm').reset();
        // Set minimum date to today
        document.getElementById('appointmentDate').min = new Date().toISOString().split('T')[0];
        showModal('appointmentModal');
    });

    // Filter functionality
    document.getElementById('filterBtn').addEventListener('click', filterAppointments);
    document.getElementById('clearFilterBtn').addEventListener('click', () => {
        document.getElementById('statusFilter').value = '';
        document.getElementById('dateFilter').value = '';
        loadAppointments();
    });

    // Form submission
    document.getElementById('appointmentForm').addEventListener('submit', handleAppointmentSubmit);

    // Modal close buttons
    document.querySelectorAll('.close, .cancel-btn').forEach(btn => {
        btn.addEventListener('click', () => hideModal('appointmentModal'));
    });

    // Close modal on outside click
    window.addEventListener('click', (e) => {
        const modal = document.getElementById('appointmentModal');
        if (e.target === modal) {
            hideModal('appointmentModal');
        }
    });
}

function loadPatientOptions() {
    const patients = getLocalData('patients');
    const select = document.getElementById('patientId');
    
    select.innerHTML = '<option value="">Select patient...</option>' +
        patients.map(p => `
            <option value="${p.patientId}">${p.firstName} ${p.lastName} (${p.phoneNumber})</option>
        `).join('');
}

function loadDoctorOptions() {
    const doctors = getLocalData('doctors');
    const select = document.getElementById('doctorId');
    
    select.innerHTML = '<option value="">Select doctor...</option>' +
        doctors.filter(d => d.isActive).map(d => `
            <option value="${d.doctorId}">Dr. ${d.firstName} ${d.lastName} - ${d.specialization}</option>
        `).join('');
}

function loadAppointments(filters = {}) {
    let appointments = getLocalData('appointments');
    const patients = getLocalData('patients');
    const doctors = getLocalData('doctors');
    
    // Enrich appointments with patient and doctor names
    appointments = appointments.map(apt => {
        const patient = patients.find(p => p.patientId === apt.patientId);
        const doctor = doctors.find(d => d.doctorId === apt.doctorId);
        
        return {
            ...apt,
            patientName: patient ? `${patient.firstName} ${patient.lastName}` : 'Unknown',
            doctorName: doctor ? `Dr. ${doctor.firstName} ${doctor.lastName}` : 'Unknown'
        };
    });
    
    // Apply filters
    if (filters.status) {
        appointments = appointments.filter(apt => apt.status === filters.status);
    }
    if (filters.date) {
        appointments = appointments.filter(apt => apt.appointmentDate === filters.date);
    }
    
    // Sort by date and time (newest first)
    appointments.sort((a, b) => {
        const dateCompare = b.appointmentDate.localeCompare(a.appointmentDate);
        if (dateCompare !== 0) return dateCompare;
        return b.appointmentTime.localeCompare(a.appointmentTime);
    });
    
    const tbody = document.getElementById('appointmentsTableBody');
    
    if (appointments.length === 0) {
        tbody.innerHTML = '<tr><td colspan="8" class="loading">No appointments found</td></tr>';
        return;
    }
    
    tbody.innerHTML = appointments.map(apt => `
        <tr>
            <td>${apt.appointmentId}</td>
            <td>${apt.patientName}</td>
            <td>${apt.doctorName}</td>
            <td>${formatDate(apt.appointmentDate)}</td>
            <td>${apt.appointmentTime}</td>
            <td>${apt.reason || 'N/A'}</td>
            <td><span class="status-badge status-${apt.status.toLowerCase()}">${apt.status}</span></td>
            <td class="actions">
                ${apt.status === 'SCHEDULED' ? `
                    <button class="btn btn-success" onclick="completeAppointment(${apt.appointmentId})">Complete</button>
                    <button class="btn btn-danger" onclick="cancelAppointment(${apt.appointmentId})">Cancel</button>
                ` : ''}
                <button class="btn btn-danger" onclick="deleteAppointment(${apt.appointmentId})">Delete</button>
            </td>
        </tr>
    `).join('');
}

function filterAppointments() {
    const filters = {
        status: document.getElementById('statusFilter').value,
        date: document.getElementById('dateFilter').value
    };
    loadAppointments(filters);
}

function handleAppointmentSubmit(e) {
    e.preventDefault();
    
    const formData = {
        patientId: parseInt(document.getElementById('patientId').value),
        doctorId: parseInt(document.getElementById('doctorId').value),
        appointmentDate: document.getElementById('appointmentDate').value,
        appointmentTime: document.getElementById('appointmentTime').value,
        reason: document.getElementById('reason').value,
        status: 'SCHEDULED'
    };

    // Validate
    if (!formData.patientId || !formData.doctorId || !formData.appointmentDate || !formData.appointmentTime) {
        alert('Please fill in all required fields');
        return;
    }

    // Check if appointment is in the past
    const appointmentDateTime = new Date(`${formData.appointmentDate}T${formData.appointmentTime}`);
    if (appointmentDateTime < new Date()) {
        alert('Cannot book appointments in the past');
        return;
    }

    const appointments = getLocalData('appointments');
    
    // Check for conflicts
    const conflict = appointments.find(apt => 
        apt.doctorId === formData.doctorId &&
        apt.appointmentDate === formData.appointmentDate &&
        apt.appointmentTime === formData.appointmentTime &&
        apt.status !== 'CANCELLED'
    );
    
    if (conflict) {
        alert('This time slot is already booked for the selected doctor');
        return;
    }
    
    // Add new appointment
    const newAppointment = {
        appointmentId: appointments.length > 0 ? Math.max(...appointments.map(a => a.appointmentId)) + 1 : 1,
        ...formData
    };
    
    appointments.push(newAppointment);
    setLocalData('appointments', appointments);
    
    showNotification('Appointment booked successfully!');
    loadAppointments();
    hideModal('appointmentModal');
}

function completeAppointment(appointmentId) {
    const appointments = getLocalData('appointments');
    const appointment = appointments.find(a => a.appointmentId === appointmentId);
    
    if (appointment) {
        appointment.status = 'COMPLETED';
        setLocalData('appointments', appointments);
        showNotification('Appointment marked as completed!');
        loadAppointments();
    }
}

function cancelAppointment(appointmentId) {
    if (!confirm('Are you sure you want to cancel this appointment?')) {
        return;
    }
    
    const appointments = getLocalData('appointments');
    const appointment = appointments.find(a => a.appointmentId === appointmentId);
    
    if (appointment) {
        appointment.status = 'CANCELLED';
        setLocalData('appointments', appointments);
        showNotification('Appointment cancelled!');
        loadAppointments();
    }
}

function deleteAppointment(appointmentId) {
    if (!confirm('Are you sure you want to delete this appointment?')) {
        return;
    }
    
    let appointments = getLocalData('appointments');
    appointments = appointments.filter(a => a.appointmentId !== appointmentId);
    setLocalData('appointments', appointments);
    
    showNotification('Appointment deleted!');
    loadAppointments();
}

function showModal(modalId) {
    document.getElementById(modalId).classList.add('show');
}

function hideModal(modalId) {
    document.getElementById(modalId).classList.remove('show');
}
