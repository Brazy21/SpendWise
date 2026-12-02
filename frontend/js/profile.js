// ---------------------------------------
// SpendWise - Profile Page Script
// Handles the Personal Information form and the
// Change Password form. No backend yet -- nothing
// is persisted. Written so it's easy to wire up to
// FastAPI / PostgreSQL later (see the TODO markers below).
// ---------------------------------------

document.addEventListener('DOMContentLoaded', function () {
  const token = localStorage.getItem("access_token");

    if (!token) {
        window.location.href = "login.html";
        return;
    }

  highlightActiveNavItem();
  
  setupPersonalInfoForm();
  setupPasswordForm();
  loadProfile();
  setupLogout();

});

// =====================================================
// SIDEBAR
// =====================================================

// Highlight the active sidebar link based on the current file name
function highlightActiveNavItem() {
  const navItems = document.querySelectorAll('.nav-item');
  const currentPage = window.location.pathname.split('/').pop();

  navItems.forEach(function (item) {
    item.classList.remove('active');
    if (item.getAttribute('href') === currentPage) {
      item.classList.add('active');
    }
  });

  // Fallback: keep Profile active if opened directly from disk
  const anyActive = document.querySelector('.nav-item.active');
  if (!anyActive) {
    const profileItem = document.querySelector('.nav-item[data-page="profile"]');
    if (profileItem) profileItem.classList.add('active');
  }
}

// =====================================================
// CHANGE PHOTO (UI only, no upload logic yet)
// =====================================================


// =====================================================
// PERSONAL INFORMATION FORM
// =====================================================

function setupPersonalInfoForm() {
  const form = document.getElementById('personalInfoForm');
  const successMsg = document.getElementById('personalSuccessMsg');
  const resetBtn = document.getElementById('resetPersonalBtn');

  form.addEventListener("submit", function (e) {

    e.preventDefault();

    if (!validatePersonalInfoForm()) {
        return;
    }

    const token = localStorage.getItem("access_token");

    fetch("https://spendwise-6kds.onrender.com/profile/", {

        method: "PUT",

        headers: {
            "Content-Type": "application/json",
            "Authorization": "Bearer " + token
        },

        body: JSON.stringify({

            full_name: document.getElementById("fullName").value,
            phone: document.getElementById("mobile").value,
            gender: document.getElementById("gender").value,
            date_of_birth:
                document.getElementById("dob").value || null

        })

    })

    .then(res => res.json())

    .then(data => {

        successMsg.classList.remove("hidden");

        loadProfile();

    })

    .catch(err => console.log(err));

});

  // Reset just clears validation state -- the native "reset" event
  // already restores the field values to their defaults.
  resetBtn.addEventListener('click', function () {
    successMsg.classList.add('hidden');
    clearPersonalInfoErrors();
  });
}

// Validates the Personal Information form and shows inline errors.
// Returns true when the form is valid.
function validatePersonalInfoForm() {
  let isValid = true;

  const fullName = document.getElementById('fullName');
  const email = document.getElementById('email');

  clearPersonalInfoErrors();

  // Full name is required
  if (fullName.value.trim() === '') {
    showFieldError('fullName', 'fullNameError', 'Full name is required.');
    isValid = false;
  }

  // Email is required and must look like a valid email
  if (email.value.trim() === '') {
    showFieldError('email', 'emailError', 'Email is required.');
    isValid = false;
  } else if (!isValidEmail(email.value.trim())) {
    showFieldError('email', 'emailError', 'Please enter a valid email address.');
    isValid = false;
  }

  // Mobile number, date of birth and gender are optional -- no validation needed

  return isValid;
}

function clearPersonalInfoErrors() {
  clearFieldError('fullName', 'fullNameError');
  clearFieldError('email', 'emailError');
  clearFieldError('mobile', 'mobileError');
  clearFieldError('dob', 'dobError');
  clearFieldError('gender', 'genderError');
}

// Gathers the current personal info values into a plain object (ready for an API call later)
function collectPersonalInfoData() {
  return {
    fullName: document.getElementById('fullName').value.trim(),
    email: document.getElementById('email').value.trim(),
    mobile: document.getElementById('mobile').value.trim(),
    dob: document.getElementById('dob').value,
    gender: document.getElementById('gender').value
  };
}

function isValidEmail(email) {
  const pattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return pattern.test(email);
}

// =====================================================
// CHANGE PASSWORD FORM
// =====================================================

function setupPasswordForm() {
  const form = document.getElementById('passwordForm');
  const successMsg = document.getElementById('passwordSuccessMsg');
  const cancelBtn = document.getElementById('cancelPasswordBtn');

  form.addEventListener('submit', function (e) {
    e.preventDefault();

    successMsg.classList.add('hidden');

    if (!validatePasswordForm()) {
      return;
    }

    const token = localStorage.getItem("access_token");

fetch("https://spendwise-6kds.onrender.com/profile/change-password", {
    method: "PUT",
    headers: {
        "Content-Type": "application/json",
        "Authorization": "Bearer " + token
    },
    body: JSON.stringify({
        current_password: document.getElementById("currentPassword").value,
        new_password: document.getElementById("newPassword").value
    })
})
.then(res => res.json())
.then(data => {
    successMsg.classList.remove("hidden");
    loadProfile();
})
.catch(err => console.log(err));

    successMsg.classList.remove('hidden');
    form.reset();
  });

  // Cancel clears the fields and any error/success state
  cancelBtn.addEventListener('click', function () {
    form.reset();
    successMsg.classList.add('hidden');
    clearPasswordErrors();
  });
}

// Validates the Change Password form and shows inline errors.
// Returns true when the form is valid.
function validatePasswordForm() {
  let isValid = true;

  const currentPassword = document.getElementById('currentPassword');
  const newPassword = document.getElementById('newPassword');
  const confirmPassword = document.getElementById('confirmPassword');

  clearPasswordErrors();

  // Current password is required
  if (currentPassword.value === '') {
    showFieldError('currentPassword', 'currentPasswordError', 'Current password is required.');
    isValid = false;
  }

  // New password is required and must be at least 8 characters
  if (newPassword.value === '') {
    showFieldError('newPassword', 'newPasswordError', 'New password is required.');
    isValid = false;
  } else if (newPassword.value.length < 8) {
    showFieldError('newPassword', 'newPasswordError', 'New password must be at least 8 characters.');
    isValid = false;
  }

  // Confirm password is required and must match the new password
  if (confirmPassword.value === '') {
    showFieldError('confirmPassword', 'confirmPasswordError', 'Please confirm your new password.');
    isValid = false;
  } else if (confirmPassword.value !== newPassword.value) {
    showFieldError('confirmPassword', 'confirmPasswordError', 'Passwords do not match.');
    isValid = false;
  }

  return isValid;
}

function clearPasswordErrors() {
  clearFieldError('currentPassword', 'currentPasswordError');
  clearFieldError('newPassword', 'newPasswordError');
  clearFieldError('confirmPassword', 'confirmPasswordError');
}

// Gathers the current password field values into a plain object (ready for an API call later)
function collectPasswordData() {
  return {
    currentPassword: document.getElementById('currentPassword').value,
    newPassword: document.getElementById('newPassword').value
  };
}

// =====================================================
// SHARED FIELD ERROR HELPERS
// =====================================================

function showFieldError(fieldId, errorId, message) {
  const fieldEl = document.getElementById(fieldId);
  const errorEl = document.getElementById(errorId);
  fieldEl.classList.add('input-error');
  errorEl.textContent = message;
}

function clearFieldError(fieldId, errorId) {
  const fieldEl = document.getElementById(fieldId);
  const errorEl = document.getElementById(errorId);
  fieldEl.classList.remove('input-error');
  errorEl.textContent = '';
}

function loadProfile() {

    const token = localStorage.getItem("access_token");

    fetch("https://spendwise-6kds.onrender.com/profile/", {
    headers: {
        Authorization: "Bearer " + token
    }
})
.then(res => res.json())
.then(data => {

    document.getElementById("fullName").value = data.full_name || "";
    document.getElementById("email").value = data.email || "";
    document.getElementById("mobile").value = data.phone || "";
    document.getElementById("gender").value = data.gender || "";
    document.getElementById("dob").value = data.date_of_birth || "";

    document.getElementById("profileName").textContent = data.full_name;
    document.getElementById("profileEmail").textContent = data.email;
    document.getElementById("profileAvatar").textContent =
        data.full_name.charAt(0).toUpperCase();

    // Member Since
    if (data.created_at) {
        const joined = new Date(data.created_at);

        document.getElementById("memberSince").textContent =
            joined.toLocaleDateString("en-US", {
                month: "long",
                year: "numeric"
            });
    }

})
.catch(err => console.log(err));
}

function setupLogout() {

    const logoutBtn = document.getElementById("logoutBtn");

    logoutBtn.addEventListener("click", function (e) {

        e.preventDefault();

        // Remove token
        localStorage.removeItem("access_token");

        // Go back to login
        window.location.href = "login.html";

    });

}

const logoutBtn = document.getElementById("logoutBtn");

if (logoutBtn) {
    logoutBtn.addEventListener("click", function (e) {
        e.preventDefault();

        localStorage.removeItem("access_token");

        window.location.href = "login.html";
    });
}