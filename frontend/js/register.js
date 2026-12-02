// ---------------------------------------
// SpendWise - Register Page Script
// Handles validation, password strength,
// show/hide password, and form submission
// ---------------------------------------

// Grab elements once the DOM is ready
document.addEventListener('DOMContentLoaded', function () {

  const form = document.getElementById('registerForm');
  const fullNameInput = document.getElementById('fullName');
  const emailInput = document.getElementById('email');
  const passwordInput = document.getElementById('password');
  const confirmPasswordInput = document.getElementById('confirmPassword');
  const successMsg = document.getElementById('successMsg');

  // ---------- Show / Hide password buttons ----------
  const toggleButtons = document.querySelectorAll('.toggle-password');

  toggleButtons.forEach(function (btn) {
    btn.addEventListener('click', function () {
      const targetId = btn.getAttribute('data-target');
      const targetInput = document.getElementById(targetId);

      if (targetInput.type === 'password') {
        targetInput.type = 'text';
        btn.textContent = 'Hide';
      } else {
        targetInput.type = 'password';
        btn.textContent = 'Show';
      }
    });
  });

  // ---------- Password strength check ----------
  const strengthFill = document.getElementById('strengthFill');
  const strengthText = document.getElementById('strengthText');

  passwordInput.addEventListener('input', function () {
    const value = passwordInput.value;
    const result = checkPasswordStrength(value);

    // reset classes first
    strengthFill.className = 'strength-fill';
    strengthText.className = 'strength-text';

    if (value.length === 0) {
      strengthFill.style.width = '0%';
      strengthText.textContent = '';
      return;
    }

    if (result === 'weak') {
      strengthFill.style.width = '33%';
      strengthFill.style.backgroundColor = '#dc2626';
      strengthText.textContent = 'Weak';
      strengthText.classList.add('strength-weak');
    } else if (result === 'medium') {
      strengthFill.style.width = '66%';
      strengthFill.style.backgroundColor = '#d97706';
      strengthText.textContent = 'Medium';
      strengthText.classList.add('strength-medium');
    } else {
      strengthFill.style.width = '100%';
      strengthFill.style.backgroundColor = '#16a34a';
      strengthText.textContent = 'Strong';
      strengthText.classList.add('strength-strong');
    }
  });

  // Simple strength logic based on length + character variety
  function checkPasswordStrength(password){

    let score = 0;

    if(password.length >= 8) score++;

    if(/[A-Z]/.test(password)) score++;

    if(/[a-z]/.test(password)) score++;

    if(/[0-9]/.test(password)) score++;

    if(/[^A-Za-z0-9]/.test(password)) score++;

    if(score <= 2) return "weak";

    if(score <= 4) return "medium";

    return "strong";
}

  // ---------- Helper functions for errors ----------
  function showError(inputEl, errorEl, message) {
    inputEl.classList.add('input-error');
    errorEl.textContent = message;
  }

  function clearError(inputEl, errorEl) {
    inputEl.classList.remove('input-error');
    errorEl.textContent = '';
  }

  function isValidEmail(email) {
    // basic email pattern, good enough for client-side check
    const pattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return pattern.test(email);
  }

  // ---------- Form submit handling ----------
  form.addEventListener('submit', function (e) {
    e.preventDefault();

    let isValid = true;

    const fullNameError = document.getElementById('fullNameError');
    const emailError = document.getElementById('emailError');
    const passwordError = document.getElementById('passwordError');
    const confirmPasswordError = document.getElementById('confirmPasswordError');

    // clear old errors first
    clearError(fullNameInput, fullNameError);
    clearError(emailInput, emailError);
    clearError(passwordInput, passwordError);
    clearError(confirmPasswordInput, confirmPasswordError);

    const fullName = fullNameInput.value.trim();
    const email = emailInput.value.trim();
    const password = passwordInput.value;
    const confirmPassword = confirmPasswordInput.value;

    // Full name check
    if (fullName === '') {
      showError(fullNameInput, fullNameError, 'Full name is required.');
      isValid = false;
    }

    // Email checks
    if (email === '') {
      showError(emailInput, emailError, 'Email is required.');
      isValid = false;
    } else if (!isValidEmail(email)) {
      showError(emailInput, emailError, 'Please enter a valid email address.');
      isValid = false;
    }

    // Password checks
    // Password checks
const passwordPattern =
/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&^#])[A-Za-z\d@$!%*?&^#]{8,}$/;

if (password === '') {

    showError(
        passwordInput,
        passwordError,
        'Password is required.'
    );

    isValid = false;

}
else if (!passwordPattern.test(password)) {

    showError(
        passwordInput,
        passwordError,
        'Password must contain at least 8 characters, one uppercase letter, one lowercase letter, one number and one special character.'
    );

    isValid = false;

}

    // Confirm password checks
    if (confirmPassword === '') {
      showError(confirmPasswordInput, confirmPasswordError, 'Please confirm your password.');
      isValid = false;
    } else if (confirmPassword !== password) {
      showError(confirmPasswordInput, confirmPasswordError, 'Passwords do not match.');
      isValid = false;
    }

    // Stop here if anything failed
    if (!isValid) {
      return;
    }

    // Send data to FastAPI
fetch("https://spendwise-6kds.onrender.com/users/register", {
  method: "POST",
  headers: {
    "Content-Type": "application/json"
  },
  body: JSON.stringify({
    full_name: fullName,
    email: email,
    password: password,
    phone: "",
    gender: "",
    date_of_birth: "2000-01-01"
  })
})
.then(async (response) => {

  const data = await response.json();

  if (!response.ok) {
    alert(data.detail);
    return;
  }

  successMsg.classList.remove("hidden");

  form.reset();
  strengthFill.style.width = "0%";
  strengthText.textContent = "";

  setTimeout(function () {
    window.location.href = "login.html";
  }, 2000);

})
.catch(function () {
  alert("Unable to connect to server.");
});
});

});