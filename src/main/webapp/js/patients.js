// Patients management functionality
let currentPatientId = null;

document.addEventListener('DOMContentLoaded', function() {
    const user = checkAuth();
    if (!user) return;

    loadPatients();
    setupEventListeners();
});

function setupEventListeners() {
    // Add patient button
    document.getElementById('addPatientBtn').addEventListener('click', () => {
        currentPatientId = null;
        document.getElementById('modalTitle').textContent = 'Add New Patient';
        document.getElementById('patientForm').reset();
        showModal('patientModal');
    });

    // Search functionality
    document.getElementById('searchBtn').addEventListener('click', searchPatients);
    document.getElementById('searchPatient').addEventListener('keypress', (e) => {
        if (e.key === 'Enter') searchPatients();
    });

    // Form submission
    document.getElementById('patientForm').addEventListener('submit', handlePatientSubmit);

    // Modal close buttons
    document.querySelectorAll('.close, .cancel-btn').forEach(btn => {
        btn.addEventListener('click', () => hideModal('patientModal'));
    });

    // Close modal on outside click
    window.addEventListener('click', (e) => {
        const modal = document.getElementById('patientModal');
        if (e.target === modal) {
            hideModal('patientModal');
        }
    });
}

async function loadPatients(searchQuery = '') {
    try {
        const patients = await fetchPatients();
        
        let filteredPatients = patients;
        if (searchQuery) {
            const query = searchQuery.toLowerCase();
            filteredPatients = patients.filter(p => 
                p.firstName.toLowerCase().includes(query) ||
                p.lastName.toLowerCase().includes(query) ||
                p.phoneNumber.includes(query)
            );
        }
        
        const tbody = document.getElementById('patientsTableBody');
        
        if (filteredPatients.length === 0) {
            tbody.innerHTML = '<tr><td colspan="8" class="loading">No patients found</td></tr>';
            return;
        }
        
        tbody.innerHTML = filteredPatients.map(patient => `
            <tr>
                <td>${patient.patientId}</td>
                <td>${patient.firstName} ${patient.lastName}</td>
                <td>${formatDate(patient.dateOfBirth)}</td>
                <td>${patient.gender}</td>
                <td>${patient.phoneNumber}</td>
                <td>${patient.email || 'N/A'}</td>
                <td>${patient.bloodGroup || 'N/A'}</td>
                <td class="actions">
                    <button class="btn btn-primary" onclick="editPatient(${patient.patientId})">Edit</button>
                    <button class="btn btn-danger" onclick="deletePatient(${patient.patientId})">Delete</button>
                </td>
            </tr>
        `).join('');
    } catch (error) {
        console.error('Error loading patients:', error);
        const tbody = document.getElementById('patientsTableBody');
        tbody.innerHTML = `<tr><td colspan="8" class="loading" style="color: red;">Error loading patients: ${error.message}</td></tr>`;
    }
}

function searchPatients() {
    const searchQuery = document.getElementById('searchPatient').value;
    loadPatients(searchQuery);
}

async function handlePatientSubmit(e) {
    e.preventDefault();
    
    const formData = {
        firstName: document.getElementById('firstName').value,
        lastName: document.getElementById('lastName').value,
        dateOfBirth: document.getElementById('dateOfBirth').value,
        gender: document.getElementById('gender').value,
        phoneNumber: document.getElementById('phoneNumber').value,
        email: document.getElementById('email').value,
        address: document.getElementById('address').value,
        bloodGroup: document.getElementById('bloodGroup').value,
        emergencyContact: document.getElementById('emergencyContact').value
    };

    // Validate
    if (!formData.firstName || !formData.lastName || !formData.dateOfBirth || !formData.phoneNumber) {
        alert('Please fill in all required fields');
        return;
    }

    try {
        if (currentPatientId) {
            // Update existing patient
            formData.patientId = currentPatientId;
            await updatePatient(formData);
            showNotification('Patient updated successfully!');
        } else {
            // Add new patient
            await createPatient(formData);
            showNotification('Patient added successfully!');
        }
        
        await loadPatients();
        hideModal('patientModal');
    } catch (error) {
        alert('Error saving patient: ' + error.message);
    }
}

async function editPatient(patientId) {
    try {
        const patients = await fetchPatients();
        const patient = patients.find(p => p.patientId === patientId);
        
        if (!patient) {
            alert('Patient not found');
            return;
        }
        
        currentPatientId = patientId;
        document.getElementById('modalTitle').textContent = 'Edit Patient';
        
        // Populate form
        document.getElementById('firstName').value = patient.firstName;
        document.getElementById('lastName').value = patient.lastName;
        document.getElementById('dateOfBirth').value = patient.dateOfBirth;
        document.getElementById('gender').value = patient.gender;
        document.getElementById('phoneNumber').value = patient.phoneNumber;
        document.getElementById('email').value = patient.email || '';
        document.getElementById('address').value = patient.address || '';
        document.getElementById('bloodGroup').value = patient.bloodGroup || '';
        document.getElementById('emergencyContact').value = patient.emergencyContact || '';
        
        showModal('patientModal');
    } catch (error) {
        alert('Error loading patient: ' + error.message);
    }
}

async function deletePatient(patientId) {
    try {
        const patients = await fetchPatients();
        const patient = patients.find(p => p.patientId === patientId);
        const name = patient ? `${patient.firstName} ${patient.lastName}` : 'this patient';

        const confirmed = window.confirmAction
            ? await window.confirmAction({
                title: 'Delete Patient',
                description: `This will permanently remove ${name} and all associated records. This action cannot be undone.`,
                confirmLabel: 'Delete',
                cancelLabel: 'Keep',
                variant: 'destructive'
            })
            : confirm('Are you sure you want to delete this patient?');

        if (!confirmed) return;

        await deletePatientAPI(patientId);
        
        showNotification('Patient deleted successfully!');
        await loadPatients();
    } catch (error) {
        alert('Error deleting patient: ' + error.message);
    }
}

function showModal(modalId) {
    document.getElementById(modalId).classList.add('show');
}

function hideModal(modalId) {
    document.getElementById(modalId).classList.remove('show');
}
