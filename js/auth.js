const API_URL = 'http://localhost:5000/api';

// Handle Role Specific Fields in Register
function handleRoleChange() {
  const role = document.getElementById('role').value;
  const companyFields = document.getElementById('companyFields');
  const studentFields = document.getElementById('studentFields');

  if (role === 'Company') {
    companyFields.classList.remove('d-none');
    studentFields.classList.add('d-none');
  } else {
    companyFields.classList.add('d-none');
    studentFields.classList.remove('d-none');
  }
}

// Register Form Logic
if (document.getElementById('registerForm')) {
  document.getElementById('registerForm').addEventListener('submit', async (e) => {
    e.preventDefault();

    const formData = new FormData();
    formData.append('name', document.getElementById('name').value);
    formData.append('email', document.getElementById('email').value);
    formData.append('password', document.getElementById('password').value);
    formData.append('role', document.getElementById('role').value);
    formData.append('bio', document.getElementById('bio').value);

    const companyName = document.getElementById('companyName')?.value;
    if (companyName) formData.append('companyName', companyName);

    const skillsString = document.getElementById('skills')?.value;
    if (skillsString) formData.append('skills', skillsString);

    const fileInput = document.getElementById('profilePicture');
    if (fileInput && fileInput.files[0]) {
      formData.append('profilePicture', fileInput.files[0]);
    }

    try {
      const response = await fetch(`${API_URL}/auth/register`, {
        method: 'POST',
        body: formData
      });
      const data = await response.json();
      if (response.ok) {
        localStorage.setItem('token', data.token);
        localStorage.setItem('user', JSON.stringify(data.user));
        redirectUser(data.user.role);
      } else {
        showError('registerMessage', data.message);
      }
    } catch (err) {
      showError('registerMessage', 'An error occurred during registration.');
    }
  });
}

// Login Form Logic
if (document.getElementById('loginForm')) {
  document.getElementById('loginForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    const email = document.getElementById('email').value;
    const password = document.getElementById('password').value;

    try {
      const response = await fetch(`${API_URL}/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password })
      });
      const data = await response.json();
      if (response.ok) {
        localStorage.setItem('token', data.token);
        localStorage.setItem('user', JSON.stringify(data.user));
        redirectUser(data.user.role);
      } else {
        showError('loginMessage', data.message);
      }
    } catch (err) {
      showError('loginMessage', 'An error occurred during login.');
    }
  });
}

function redirectUser(role) {
  if (role === 'Student') window.location.href = 'dashboard-student.html';
  else if (role === 'Company') window.location.href = 'dashboard-company.html';
  else if (role === 'Admin') window.location.href = 'dashboard-admin.html';
}

function showError(elementId, message) {
  const el = document.getElementById(elementId);
  el.textContent = message;
  el.classList.remove('d-none');
}

function logout() {
  localStorage.removeItem('token');
  localStorage.removeItem('user');
  window.location.href = 'login.html';
}

function checkAuth() {
  const token = localStorage.getItem('token');
  const path = window.location.pathname;
  const isAuthPage = path.endsWith('login.html') || path.endsWith('register.html') || path.endsWith('index.html') || path === '/' || path.endsWith('verify.html');

  if (!token && !isAuthPage) {
    window.location.href = 'login.html';
  }
}

document.addEventListener('DOMContentLoaded', () => {
  const user = JSON.parse(localStorage.getItem('user'));
  if (user && document.getElementById('userName')) {
    document.getElementById('userName').textContent = `Hello, ${user.name}`;
  }
  checkAuth();
});
