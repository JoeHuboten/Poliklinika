// Login functionality
document.addEventListener('DOMContentLoaded', function() {
    const loginForm = document.getElementById('loginForm');
    const errorMessage = document.getElementById('errorMessage');

    loginForm.addEventListener('submit', function(e) {
        e.preventDefault();
        
        const username = document.getElementById('username').value;
        const password = document.getElementById('password').value;

        // Client-side validation
        if (!username || !password) {
            showError('Please enter both username and password');
            return;
        }

        // Simulate login (In production, this would be an API call)
        login(username, password);
    });

    function login(username, password) {
        // Mock authentication - In production, this would call backend API
        // For now, we'll use the default credentials from the database schema
        if (username === 'admin' && password === 'admin123') {
            // Store user session
            sessionStorage.setItem('user', JSON.stringify({
                username: username,
                role: 'ADMIN',
                isLoggedIn: true
            }));
            
            // Redirect to dashboard
            window.location.href = 'dashboard.html';
        } else if (username === 'receptionist' && password === 'recept123') {
            sessionStorage.setItem('user', JSON.stringify({
                username: username,
                role: 'RECEPTIONIST',
                isLoggedIn: true
            }));
            
            window.location.href = 'dashboard.html';
        } else {
            showError('Invalid username or password');
        }
    }

    function showError(message) {
        errorMessage.textContent = message;
        errorMessage.classList.add('show');
        
        setTimeout(() => {
            errorMessage.classList.remove('show');
        }, 3000);
    }

    // Clear error on input
    document.querySelectorAll('input').forEach(input => {
        input.addEventListener('input', () => {
            errorMessage.classList.remove('show');
        });
    });
});
