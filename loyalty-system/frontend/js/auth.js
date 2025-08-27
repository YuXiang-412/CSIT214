import { api } from './api.js';

document.addEventListener('DOMContentLoaded', function () {
  const loginForm = document.getElementById('login-form');
  const registerForm = document.getElementById('register-form');
  const errorDiv = document.getElementById('error-message');
  const successDiv = document.getElementById('success-message');

  if (loginForm) {
    loginForm.addEventListener('submit', async function (e) {
      e.preventDefault();
      const username = document.getElementById('username').value;
      const password = document.getElementById('password').value;

      const result = await api.login({ username, password });

      if (result.success) {
        localStorage.setItem('currentUser', JSON.stringify(result.user));
        window.location.href = 'dashboard.html';
      } else {
        showError(result.message);
      }
    });
  }

  if (registerForm) {
    registerForm.addEventListener('submit', async function (e) {
      e.preventDefault();
      const username = document.getElementById('username').value;
      const password = document.getElementById('password').value;

      const result = await api.register({ username, password });

      if (result.success) {
        showSuccess('Registration successful! Please login.');
        registerForm.reset();
      } else {
        showError(result.message);
      }
    });
  }

  function showError(message) {
    if (errorDiv) {
      errorDiv.textContent = message;
      errorDiv.style.display = 'block';
      if (successDiv) successDiv.style.display = 'none';
    }
  }

  function showSuccess(message) {
    if (successDiv) {
      successDiv.textContent = message;
      successDiv.style.display = 'block';
      if (errorDiv) errorDiv.style.display = 'none';
    }
  }
});