// Login functionality
document.addEventListener('DOMContentLoaded', function() {
    const loginForm = document.getElementById('loginForm');
    const errorMessage = document.getElementById('errorMessage');

    loginForm.addEventListener('submit', function(e) {
        e.preventDefault();
        
        const role = typeof selectedRole !== 'undefined' ? selectedRole : 'admin';
        const password = document.getElementById('password').value;

        if (role === 'admin') {
            const username = document.getElementById('username').value;
            if (!username || !password) { showError('Please enter both username and password'); return; }
            loginAdmin(username, password);
        } else {
            const email = document.getElementById('loginEmail').value;
            if (!email || !password) { showError('Please enter email and password'); return; }
            loginRegisteredUser(email, password, role);
        }
    });

    function simpleHash(str) {
        let hash = 0;
        for (let i = 0; i < str.length; i++) {
            const ch = str.charCodeAt(i);
            hash = ((hash << 5) - hash) + ch;
            hash |= 0;
        }
        return 'hashed_' + Math.abs(hash).toString(36);
    }

    async function loginAdmin(username, password) {
        try {
            const result = await loginAPI(username, password);
            
            if (result.success && result.user) {
                sessionStorage.setItem('user', JSON.stringify({
                    userId: result.user.userId,
                    username: result.user.username,
                    role: result.user.role,
                    isLoggedIn: true
                }));
                window.location.href = 'dashboard.html';
            } else {
                showError(result.error || 'Invalid username or password');
            }
        } catch (error) {
            showError('Login failed: ' + error.message);
        }
    }

    function loginRegisteredUser(email, password, role) {
        const users = JSON.parse(localStorage.getItem('registeredUsers') || '[]');
        const user = users.find(u => u.email === email && u.type === role);

        if (!user) {
            showError('Account not found. Please register first.');
            return;
        }

        const hash = simpleHash(password);
        if (user.passwordHash !== hash) {
            showError('Incorrect password');
            return;
        }

        if (role === 'doctor') {
            if (user.status === 'PENDING_VERIFICATION') {
                showError('Your account is pending admin verification');
                return;
            }
            if (user.status === 'REJECTED') {
                showError('Your registration was not approved');
                return;
            }
            if (!user.isActive && user.status !== 'APPROVED') {
                showError('Your account is not active');
                return;
            }

            sessionStorage.setItem('user', JSON.stringify({
                username: user.fullName,
                email: user.email,
                role: 'DOCTOR',
                isLoggedIn: true,
                userId: user.id
            }));
            window.location.href = 'dashboard.html';
        } else {
            // Patient login — active immediately
            sessionStorage.setItem('user', JSON.stringify({
                username: user.fullName,
                email: user.email,
                role: 'PATIENT',
                isLoggedIn: true,
                userId: user.id
            }));
            window.location.href = 'dashboard.html';
        }
    }

    function showError(message) {
        errorMessage.textContent = message;
        errorMessage.classList.add('show');
        
        setTimeout(() => {
            errorMessage.classList.remove('show');
        }, 3000);
    }

    document.querySelectorAll('input').forEach(input => {
        input.addEventListener('input', () => {
            errorMessage.classList.remove('show');
        });
    });
});
