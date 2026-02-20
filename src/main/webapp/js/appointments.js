// Appointments management functionality
let currentAppointmentId = null;
let selectedDoctor = null;
let currentMonth = new Date().getMonth();
let currentYear = new Date().getFullYear();

document.addEventListener('DOMContentLoaded', function() {
    const user = checkAuth();
    if (!user) return;

    // Role-based UI adjustment
    if (user.role === 'PATIENT') {
        // Hide patient selection for logged-in patients
        const patientGroup = document.getElementById('patientSelectGroup');
        if (patientGroup) patientGroup.style.display = 'none';
        
        // Filter appointments to show only user's appointments
        loadAppointments({ userId: user.userId, role: user.role });
    } else {
        loadAppointments();
    }
    
    setupEventListeners();
    loadPatientOptions();
    loadDoctorOptions();
});

function setupEventListeners() {
    // Add appointment button
    document.getElementById('addAppointmentBtn').addEventListener('click', () => {
        currentAppointmentId = null;
        document.getElementById('appointmentForm').reset();
        document.getElementById('availabilitySection').style.display = 'none';
        
        // Auto-fill patient if PATIENT role
        const user = JSON.parse(sessionStorage.getItem('user'));
        if (user && user.role === 'PATIENT') {
            const patients = getLocalData('patients');
            const myPatient = patients.find(p => 
                String(p.patientId) === String(user.userId) || 
                `${p.firstName} ${p.lastName}`.toLowerCase() === user.username.toLowerCase()
            );
            if (myPatient) {
                document.getElementById('patientId').value = myPatient.patientId;
            }
        }
        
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

async function loadPatientOptions() {
    try {
        const patients = await fetchPatients();
        const select = document.getElementById('patientId');
        
        select.innerHTML = '<option value="">Select patient...</option>' +
            patients.map(p => `
                <option value="${p.patientId}">${p.firstName} ${p.lastName} (${p.phoneNumber})</option>
            `).join('');
    } catch (error) {
        console.error('Error loading patients:', error);
    }
}

async function loadDoctorOptions() {
    try {
        const doctors = await fetchDoctors();
        const select = document.getElementById('doctorId');
        
        select.innerHTML = '<option value="">Select doctor...</option>' +
            doctors.filter(d => d.isActive).map(d => `
                <option value="${d.doctorId}">Dr. ${d.firstName} ${d.lastName} - ${d.specialization}</option>
            `).join('');
    } catch (error) {
        console.error('Error loading doctors:', error);
    }
}

// Load doctor availability when doctor is selected
function loadDoctorAvailability() {
    const doctorId = parseInt(document.getElementById('doctorId').value);
    if (!doctorId) {
        document.getElementById('availabilitySection').style.display = 'none';
        return;
    }
    
    const doctors = getLocalData('doctors');
    selectedDoctor = doctors.find(d => d.doctorId === doctorId);
    
    if (!selectedDoctor) return;
    
    document.getElementById('availabilitySection').style.display = 'block';
    currentMonth = new Date().getMonth();
    currentYear = new Date().getFullYear();
    renderCalendar();
}

// Render calendar with available dates
function renderCalendar() {
    const container = document.getElementById('calendarPicker');
    if (!selectedDoctor) return;
    
    const monthNames = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
    const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    
    const firstDay = new Date(currentYear, currentMonth, 1).getDay();
    const daysInMonth = new Date(currentYear, currentMonth + 1, 0).getDate();
    const today = new Date();
    const doctorWorkingDays = selectedDoctor.workingDays.split(',').map(d => d.trim());
    const dayMap = { Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6 };
    const workingDayNumbers = doctorWorkingDays.map(d => dayMap[d]);
    
    let html = `
        <div class="calendar-header">
            <button type="button" onclick="changeMonth(-1)">‹</button>
            <div class="calendar-title">${monthNames[currentMonth]} ${currentYear}</div>
            <button type="button" onclick="changeMonth(1)">›</button>
        </div>
        <div class="calendar-grid">
            ${dayNames.map(d => `<div class="calendar-day-label">${d}</div>`).join('')}
    `;
    
    // Empty cells before first day
    for (let i = 0; i < firstDay; i++) {
        html += '<div class="calendar-day disabled"></div>';
    }
    
    // Days of month
    for (let day = 1; day <= daysInMonth; day++) {
        const date = new Date(currentYear, currentMonth, day);
        const dayOfWeek = date.getDay();
        const dateStr = date.toISOString().split('T')[0];
        const isPast = date < new Date(today.getFullYear(), today.getMonth(), today.getDate());
        const isWorkingDay = workingDayNumbers.includes(dayOfWeek);
        const isToday = date.toDateString() === today.toDateString();
        
        let classes = 'calendar-day';
        if (isPast || !isWorkingDay) classes += ' disabled';
        if (isToday) classes += ' today';
        
        const onclick = (isPast || !isWorkingDay) ? '' : `onclick="selectDate('${dateStr}')"`;
        html += `<div class="${classes}" ${onclick}>${day}</div>`;
    }
    
    html += '</div>';
    container.innerHTML = html;
}

function changeMonth(delta) {
    currentMonth += delta;
    if (currentMonth < 0) { currentMonth = 11; currentYear--; }
    if (currentMonth > 11) { currentMonth = 0; currentYear++; }
    renderCalendar();
}

function selectDate(dateStr) {
    document.getElementById('appointmentDate').value = dateStr;
    
    // Update selected styling
    document.querySelectorAll('.calendar-day').forEach(el => el.classList.remove('selected'));
    event.target.classList.add('selected');
    
    // Generate time slots for selected date
    generateTimeSlots(dateStr);
}

// Generate available time slots for selected date
function generateTimeSlots(dateStr) {
    if (!selectedDoctor) return;
    
    const container = document.getElementById('timeSlotsContainer');
    const appointments = getLocalData('appointments');
    
    // Parse doctor's working hours
    const startHour = parseInt(selectedDoctor.workingHoursStart.split(':')[0]);
    const endHour = parseInt(selectedDoctor.workingHoursEnd.split(':')[0]);
    
    // Get booked times for this doctor on this date
    const bookedTimes = appointments
        .filter(apt => apt.doctorId === selectedDoctor.doctorId && 
                       apt.appointmentDate === dateStr && 
                       apt.status !== 'CANCELLED')
        .map(apt => apt.appointmentTime);
    
    // Generate 30-minute slots
    let html = '';
    for (let hour = startHour; hour < endHour; hour++) {
        for (let minute of ['00', '30']) {
            const timeStr = `${hour.toString().padStart(2, '0')}:${minute}`;
            const isBooked = bookedTimes.includes(timeStr);
            const classes = isBooked ? 'time-slot booked' : 'time-slot';
            const onclick = isBooked ? '' : `onclick="selectTime('${timeStr}')"`;
            html += `<div class="${classes}" ${onclick}>${timeStr}</div>`;
        }
    }
    
    container.innerHTML = html || '<p style="color:var(--tx3);font-size:0.8rem;padding:1rem 0">No available slots</p>';
}

function selectTime(timeStr) {
    document.getElementById('appointmentTime').value = timeStr;
    
    // Update selected styling
    document.querySelectorAll('.time-slot').forEach(el => el.classList.remove('selected'));
    event.target.classList.add('selected');
}

async function loadAppointments(filters = {}) {
    try {
        const user = JSON.parse(sessionStorage.getItem('user'));
        let appointments;
        
        // Fetch appointments based on role
        if (user && user.role === 'PATIENT') {
            appointments = await fetchAppointments(user.userId, null);
        } else if (user && user.role === 'DOCTOR') {
            appointments = await fetchAppointments(null, user.userId);
        } else {
            appointments = await fetchAppointments();
        }
        
        // Fetch patients and doctors for display names
        const patients = await fetchPatients();
        const doctors = await fetchDoctors();
        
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
        
        // Apply additional filters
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
                        <button class="btn btn-danger" onclick="cancelAppointmentConfirm(${apt.appointmentId})">Cancel</button>
                    ` : ''}
                    <button class="btn btn-danger" onclick="deleteAppointmentConfirm(${apt.appointmentId})">Delete</button>
                </td>
            </tr>
        `).join('');
    } catch (error) {
        console.error('Error loading appointments:', error);
        const tbody = document.getElementById('appointmentsTableBody');
        tbody.innerHTML = `<tr><td colspan="8" class="loading" style="color: red;">Error loading appointments: ${error.message}</td></tr>`;
    }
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
    
    const user = JSON.parse(sessionStorage.getItem('user'));
    let patientId = parseInt(document.getElementById('patientId').value);
    
    // For PATIENT role, use their own ID
    if (user && user.role === 'PATIENT') {
        const patients = getLocalData('patients');
        const myPatient = patients.find(p => 
            String(p.patientId) === String(user.userId) || 
            `${p.firstName} ${p.lastName}`.toLowerCase() === user.username.toLowerCase()
        );
        if (myPatient) patientId = myPatient.patientId;
    }
    
    const formData = {
        patientId: patientId,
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

async function cancelAppointment(appointmentId) {
    const appointments = getLocalData('appointments');
    const appointment = appointments.find(a => a.appointmentId === appointmentId);
    const who = appointment ? appointment.patientName || 'the patient' : 'this appointment';

    const confirmed = window.confirmAction
        ? await window.confirmAction({
            title: 'Cancel Appointment',
            description: `This will cancel the upcoming appointment for ${who}. The patient will need to rebook if they still need to be seen.`,
            confirmLabel: 'Cancel Appointment',
            cancelLabel: 'Keep It',
            variant: 'destructive'
        })
        : confirm('Are you sure you want to cancel this appointment?');

    if (!confirmed) return;

    const updated = getLocalData('appointments');
    const apt = updated.find(a => a.appointmentId === appointmentId);
    if (apt) {
        apt.status = 'CANCELLED';
        setLocalData('appointments', updated);
        showNotification('Appointment cancelled!');
        loadAppointments();
    }
}

async function deleteAppointment(appointmentId) {
    const confirmed = window.confirmAction
        ? await window.confirmAction({
            title: 'Delete Appointment',
            description: 'This will permanently delete this appointment record. This action cannot be undone.',
            confirmLabel: 'Delete',
            cancelLabel: 'Keep',
            variant: 'destructive'
        })
        : confirm('Are you sure you want to delete this appointment?');

    if (!confirmed) return;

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
