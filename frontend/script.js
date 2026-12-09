
// STUDENT REGISTRATION

const registerForm = document.getElementById('registerForm');

if (registerForm) {
    registerForm.addEventListener('submit', function(event) {
        event.preventDefault();

        const name = document.getElementById('name').value.trim();
        const email = document.getElementById('email').value.trim().toLowerCase();
        const password = document.getElementById('password').value;
        const confirmPassword = document.getElementById('confirmPassword').value;

        const message = document.getElementById('message');

        if (password !== confirmPassword) {
            message.textContent = 'Passwords do not match!';
            return;
        }

        let users = JSON.parse(localStorage.getItem('users')) || [];

        const existingUser = users.find(user => user.email === email);

        if (existingUser) {
            message.textContent = 'Email already registered!';
            return;
        }

        users.push({
            name: name,
            email: email,
            password: password
        });

        localStorage.setItem('users', JSON.stringify(users));

        message.textContent = 'Registration successful!';

        registerForm.reset();

        setTimeout(() => {
            window.location.href = 'login.html';
        }, 1500);
    });
}


// STUDENT LOGIN

const loginForm = document.getElementById('loginForm');

if (loginForm) {
    loginForm.addEventListener('submit', function(event) {
        event.preventDefault();

        const email = document.getElementById('loginEmail').value.trim().toLowerCase();
        const password = document.getElementById('loginPassword').value;

        const message = document.getElementById('loginMessage');

        let users = JSON.parse(localStorage.getItem('users')) || [];

        const user = users.find(
            user => user.email === email && user.password === password
        );

        if (user) {
            localStorage.setItem('currentUser', JSON.stringify({
                name: user.name,
                email: user.email
            }));

            message.textContent = 'Login successful!';

            setTimeout(() => {
                window.location.href = 'student-dashboard.html';
            }, 1000);

        } else {
            message.textContent = 'Invalid email or password!';
        }
    });
}

const studentName = document.getElementById('studentName');
const studentEmail = document.getElementById('studentEmail');

if (studentName && studentEmail) {
    const currentUser = JSON.parse(
        localStorage.getItem('currentUser')
    );

    if (!currentUser) {
        window.location.href = 'login.html';
    } else {
        studentName.textContent = 'Hello, ' + currentUser.name + '!';
        studentEmail.textContent = currentUser.email;
    }
}

function logout() {
    localStorage.removeItem('currentUser');
    window.location.href = 'login.html';
}
