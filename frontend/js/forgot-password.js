document.addEventListener("DOMContentLoaded", function () {

    const form = document.getElementById("forgotPasswordForm");
    const emailInput = document.getElementById("email");
    const emailError = document.getElementById("emailError");
    const message = document.getElementById("message");
    const resetBtn = document.getElementById("resetBtn");


    form.addEventListener("submit", async function (event) {

        event.preventDefault();

        // Clear previous messages
        emailError.textContent = "";
        message.className = "message";
        message.textContent = "";

        const email = emailInput.value.trim();


        // -------------------------
        // Validation
        // -------------------------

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


        // Disable button
        resetBtn.disabled = true;
        resetBtn.textContent = "Sending...";


        try {

            const response = await fetch(
                "https://spendwise-6kds.onrender.com/users/forgot-password?email="
                + encodeURIComponent(email),
                {
                    method: "POST"
                }
            );


            const data = await response.json();


            if (!response.ok) {

                throw new Error(
                    data.detail || "Something went wrong."
                );
            }


            // Success
            message.className = "message success";

            message.textContent =
                data.message ||
                "If this email is registered, a password reset link has been generated.";

            emailInput.value = "";


        } catch (error) {

            console.error(
                "Forgot password error:",
                error
            );

            message.className = "message error";

            message.textContent =
                "Unable to process your request. Please try again.";
        }


        // Enable button
        resetBtn.disabled = false;
        resetBtn.textContent = "Send Reset Link";

    });

});