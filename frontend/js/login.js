// ==========================================================
// SpendWise - login.js
// Handles show/hide password and simple form validation.
// ==========================================================

const loginForm = document.getElementById("loginForm");
const emailInput = document.getElementById("email");
const passwordInput = document.getElementById("password");
const emailError = document.getElementById("emailError");
const passwordError = document.getElementById("passwordError");
const successMessage = document.getElementById("successMessage");
const togglePassword = document.getElementById("togglePassword");


// ---------- Show / Hide password ----------
togglePassword.addEventListener("click", () => {
  const isHidden = passwordInput.type === "password";
  passwordInput.type = isHidden ? "text" : "password";
  togglePassword.textContent = isHidden ? "Hide" : "Show";
});

// ---------- Simple email format check ----------
function isValidEmail(email) {
  const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailPattern.test(email);
}

// ---------- Form submit handling ----------
loginForm.addEventListener("submit", function (e) {
  e.preventDefault(); // stop the page from reloading

  // reset old messages first
  emailError.textContent = "";
  passwordError.textContent = "";
  successMessage.textContent = "";

  let isValid = true;

  const emailValue = emailInput.value.trim();
  const passwordValue = passwordInput.value.trim();

  // --- Email checks ---
  if (emailValue === "") {
    emailError.textContent = "Email address is required.";
    isValid = false;
  } else if (!isValidEmail(emailValue)) {
    emailError.textContent = "Please enter a valid email address.";
    isValid = false;
  }

  // --- Password checks ---
  if (passwordValue === "") {
    passwordError.textContent = "Password is required.";
    isValid = false;
  } else if (passwordValue.length < 8) {
    passwordError.textContent = "Password must be at least 8 characters long.";
    isValid = false;
  }

 // Login API
if (isValid) {

  fetch("https://spendwise-6kds.onrender.com/users/login", {
    method: "POST",
    headers: {
      "Content-Type": "application/json"
    },
    body: JSON.stringify({
      email: emailValue,
      password: passwordValue
    })
  })
  .then(async (response) => {

    const data = await response.json();

    if (!response.ok) {
      alert(data.detail);
      return;
    }

    // Save JWT Token
    localStorage.setItem("access_token", data.access_token);

    successMessage.textContent = "Login successful. Redirecting...";

    setTimeout(() => {
      window.location.href = "dashboard.html";
    }, 1500);

  })
  .catch((error) => {
    console.error(error);
    alert("Unable to connect to server.");
  });

}
});

