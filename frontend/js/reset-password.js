document.addEventListener("DOMContentLoaded", function () {

    const form = document.getElementById("resetPasswordForm");

    const emailInput =
        document.getElementById("email");

    const passwordInput =
        document.getElementById("password");

    const confirmPasswordInput =
        document.getElementById("confirmPassword");

    const emailError =
        document.getElementById("emailError");

    const passwordError =
        document.getElementById("passwordError");

    const confirmPasswordError =
        document.getElementById("confirmPasswordError");

    const message =
        document.getElementById("message");

    const resetButton =
        document.getElementById("resetBtn");


    // --------------------------------
    // Form submit
    // --------------------------------

    form.addEventListener("submit", async function (event) {

        event.preventDefault();


        // Clear previous messages

        emailError.textContent = "";
        passwordError.textContent = "";
        confirmPasswordError.textContent = "";

        message.className = "message";
        message.textContent = "";


        // Get values

        const email =
            emailInput.value.trim();

        const password =
            passwordInput.value.trim();

        const confirmPassword =
            confirmPasswordInput.value.trim();


        // --------------------------------
        // Validate email
        // --------------------------------

        if (!email) {

            emailError.textContent =
                "Please enter your email address.";

            return;
        }


        if (!email.includes("@")) {

            emailError.textContent =
                "Please enter a valid email address.";

            return;
        }


        // --------------------------------
        // Validate password
        // --------------------------------

        // --------------------------------
// Password validation
// --------------------------------

if (!password) {
    passwordError.textContent =
        "Please enter a new password.";
    return;
}

if (password.length < 8) {
    passwordError.textContent =
        "Password must be at least 8 characters.";
    return;
}

if (!/[A-Z]/.test(password)) {
    passwordError.textContent =
        "Password must contain at least one uppercase letter.";
    return;
}

if (!/[a-z]/.test(password)) {
    passwordError.textContent =
        "Password must contain at least one lowercase letter.";
    return;
}

if (!/[0-9]/.test(password)) {
    passwordError.textContent =
        "Password must contain at least one number.";
    return;
}

if (!/[!@#$%^&*(),.?":{}|<>_\-\\[\]\/;'`~+=]/.test(password)) {
    passwordError.textContent =
        "Password must contain at least one special character.";
    return;
}


// --------------------------------
// Confirm password validation
// --------------------------------

if (!confirmPassword) {
    confirmPasswordError.textContent =
        "Please confirm your password.";
    return;
}

if (password !== confirmPassword) {
    confirmPasswordError.textContent =
        "Passwords do not match.";
    return;
}


        // --------------------------------
        // Confirm password
        // --------------------------------

        if (!confirmPassword) {

            confirmPasswordError.textContent =
                "Please confirm your password.";

            return;
        }


        if (password !== confirmPassword) {

            confirmPasswordError.textContent =
                "Passwords do not match.";

            return;
        }


        // --------------------------------
        // Disable button
        // --------------------------------

        resetButton.disabled = true;
        resetButton.textContent = "Resetting...";


        try {

            // --------------------------------
            // Send request to FastAPI
            // --------------------------------

            const response = await fetch(
                "https://spendwise-6kds.onrender.com/users/reset-password",
                {
                    method: "POST",

                    headers: {
                        "Content-Type":
                            "application/x-www-form-urlencoded"
                    },

                    body: new URLSearchParams({
                        email: email,
                        new_password: password
                    })
                }
            );


            const data =
                await response.json();


            // --------------------------------
            // Handle error
            // --------------------------------

            if (!response.ok) {

                throw new Error(
                    data.detail ||
                    "Unable to reset password."
                );
            }


            // --------------------------------
            // Success
            // --------------------------------

            message.className =
                "message success";

            message.textContent =
                data.message ||
                "Password reset successfully.";


            // Clear fields

            emailInput.value = "";
            passwordInput.value = "";
            confirmPasswordInput.value = "";


            // --------------------------------
            // Go to login
            // --------------------------------

            setTimeout(function () {

                window.location.href =
                    "login.html";

            }, 1500);


        } catch (error) {

            console.error(
                "Reset password error:",
                error
            );


            message.className =
                "message error";

            message.textContent =
                error.message ||
                "Unable to reset password. Please try again.";


        } finally {

            resetButton.disabled = false;

            resetButton.textContent =
                "Reset Password";

        }

    });

});