// ---------------------------------------
// SpendWise - Dashboard Page Script
// Handles:
// - Authentication
// - Greeting
// - Active sidebar
// - Dashboard summary
// - Recent transactions
// - Recent activity
// - Monthly expense chart
// - Logout
// - Notifications
// ---------------------------------------

document.addEventListener("DOMContentLoaded", function () {

    const token = localStorage.getItem("access_token");

    // ---------------- AUTH CHECK ----------------
    if (!token) {
        window.location.href = "login.html";
        return;
    }

    // ---------------- INITIAL LOAD ----------------
    //setGreeting();
    highlightActiveNavItem();
    loadDashboard();
    loadExpenseChart();
    
    setupLogout();

});


// ==================================================
// GREETING
// ==================================================

function setGreeting(fullName) {

    const greetingEl = document.getElementById("greeting");

    if (!greetingEl) return;

    const hour = new Date().getHours();

    let timeOfDay = "Morning";

    if (hour >= 12 && hour < 17) {
        timeOfDay = "Afternoon";
    } 
    else if (hour >= 17 || hour < 5) {
        timeOfDay = "Evening";
    }

    greetingEl.textContent =
        "Good " + timeOfDay + ", " + fullName ;
}


// ==================================================
// ACTIVE SIDEBAR ITEM
// ==================================================

function highlightActiveNavItem() {

    const navItems = document.querySelectorAll(".nav-item");

    const currentPage =
        window.location.pathname.split("/").pop();

    let matched = false;

    navItems.forEach(function (item) {

        item.classList.remove("active");

        const itemPage = item.getAttribute("href");

        if (itemPage === currentPage) {

            item.classList.add("active");

            matched = true;
        }
    });

    // Dashboard fallback
    if (!matched) {

        const dashboardItem =
            document.querySelector(
                '.nav-item[data-page="dashboard"]'
            );

        if (dashboardItem) {
            dashboardItem.classList.add("active");
        }
    }
}


// ==================================================
// LOAD DASHBOARD DATA
// ==================================================

function loadDashboard() {

    const token =
        localStorage.getItem("access_token");

    if (!token) {

        window.location.href = "login.html";

        return;
    }

    fetch("https://spendwise-6kds.onrender.com/dashboard/", {

        method: "GET",

        headers: {
            "Authorization": "Bearer " + token
        }

    })

    .then(async function (response) {

        const data = await response.json();
        setGreeting(data.full_name);
        const profileBtn = document.getElementById("profileBtn");

if (profileBtn && data.full_name) {
    profileBtn.textContent =
        data.full_name.trim().charAt(0).toUpperCase();
}

        // ---------------- AUTH ERROR ----------------

        if (!response.ok) {

            alert("Please login again.");

            localStorage.removeItem("access_token");

            window.location.href = "login.html";

            return;
        }


        // ==================================================
        // SUMMARY CARDS
        // ==================================================

        const currentBalance =
            document.getElementById("currentBalance");

        const totalIncome =
            document.getElementById("totalIncome");

        const totalExpense =
            document.getElementById("totalExpense");

        const monthlyBudget =
            document.getElementById("monthlyBudget");

        const budgetRemaining =
            document.getElementById("budgetRemaining");

        const budgetPercentage =
            document.getElementById("budgetPercentage");

        const progressBar =
            document.getElementById("budgetProgressBar");


        // ---------------- BALANCE ----------------

        if (currentBalance) {

            currentBalance.textContent =
                "₹" +
                Number(data.remaining_balance)
                    .toLocaleString("en-IN");

            if (data.remaining_balance < 0) {

                currentBalance.style.color =
                    "#dc2626";

            } else {

                currentBalance.style.color =
                    "#16a34a";
            }
        }


        // ---------------- INCOME ----------------

        if (totalIncome) {

            totalIncome.textContent =
                "₹" +
                Number(data.total_income)
                    .toLocaleString("en-IN");
        }


        // ---------------- EXPENSE ----------------

        if (totalExpense) {

            totalExpense.textContent =
                "₹" +
                Number(data.total_expense)
                    .toLocaleString("en-IN");
        }


        // ---------------- BUDGET ----------------

        if (monthlyBudget) {

            monthlyBudget.textContent =
                "₹" +
                Number(data.budget)
                    .toLocaleString("en-IN");
        }


        // ---------------- REMAINING BUDGET ----------------

        if (budgetRemaining) {

            budgetRemaining.textContent =
                "Remaining ₹" +
                Number(data.budget_remaining)
                    .toLocaleString("en-IN");
        }


        // ---------------- BUDGET PERCENTAGE ----------------

        if (budgetPercentage) {

            if (data.budget_remaining < 0) {

                budgetPercentage.textContent =
                    "Budget Exceeded";

                budgetPercentage.style.color =
                    "#dc2626";

            } else {

                budgetPercentage.textContent =
                    Math.round(
                        data.budget_used_percentage
                    ) + "% Used";

                budgetPercentage.style.color =
                    "#16a34a";
            }
        }


        // ---------------- PROGRESS BAR ----------------

        if (progressBar) {

            const percentage =
                Math.min(
                    Math.max(
                        Number(data.budget_used_percentage) || 0,
                        0
                    ),
                    100
                );

            progressBar.style.width =
                percentage + "%";


            if (data.budget_remaining < 0) {

                progressBar.style.backgroundColor =
                    "#dc2626";

            } else {

                progressBar.style.backgroundColor =
                    "#16a34a";
            }
        }


        // ==================================================
        // RECENT TRANSACTIONS
        // ==================================================

        const transactionContainer =
            document.getElementById(
                "recentTransactions"
            );

        const transactionEmpty =
            document.getElementById(
                "transactionEmptyState"
            );


        if (transactionContainer) {

            transactionContainer.innerHTML = "";

            const transactions =
                data.recent_transactions || [];


            // No transactions
            if (transactions.length === 0) {

                if (transactionEmpty) {
                    transactionEmpty.style.display =
                        "block";
                }

            }

            // Transactions available
            else {

                if (transactionEmpty) {
                    transactionEmpty.style.display =
                        "none";
                }


                transactions.forEach(function (item) {

                    const amountClass =
                        item.type === "Income"
                            ? "transaction-income"
                            : "transaction-expense";


                    const sign =
                        item.type === "Income"
                            ? "+"
                            : "-";


                    transactionContainer.innerHTML += `

                        <div class="transaction-item">

                            <div class="transaction-info">

                                <strong>
                                    ${item.title}
                                </strong>

                                <small>
                                    ${item.date}
                                </small>

                            </div>


                            <div class="transaction-amount ${amountClass}">

                                ${sign}₹${Number(item.amount)
                                    .toLocaleString("en-IN")}

                            </div>

                        </div>

                    `;
                });
            }
        }


        // ==================================================
        // RECENT ACTIVITY
        // ==================================================

        const activityContainer =
            document.getElementById(
                "recentActivity"
            );

        const activityEmpty =
            document.getElementById(
                "activityEmptyState"
            );


        if (activityContainer) {

            activityContainer.innerHTML = "";

            const activities =
                data.recent_activity || [];


            // No activity
            if (activities.length === 0) {

                if (activityEmpty) {

                    activityEmpty.style.display =
                        "block";
                }

            }

            // Activity available
            else {

                if (activityEmpty) {

                    activityEmpty.style.display =
                        "none";
                }


                activities.forEach(function (item) {

                    activityContainer.innerHTML += `

                        <div class="activity-item">

                            <div class="activity-dot"></div>

                            <div>

                                <div class="activity-title">
                                    ${item.activity}
                                </div>

                                <div class="activity-time">
                                    ${item.title}
                                </div>

                                <div class="activity-time">
                                    ${item.date}
                                </div>

                            </div>

                        </div>

                    `;
                });
            }
        }

    })

    .catch(function (error) {

        console.error(
            "Dashboard loading error:",
            error
        );

    });
}


// ==================================================
// MONTHLY EXPENSE CHART
// ==================================================

function loadExpenseChart() {

    const token =
        localStorage.getItem("access_token");

    if (!token) return;


    fetch(
        "https://spendwise-6kds.onrender.com/dashboard/monthly-expenses",
        {
            method: "GET",

            headers: {
                "Authorization":
                    "Bearer " + token
            }
        }
    )

    .then(function (response) {

        return response.json();

    })

    .then(function (data) {

        const canvas =
            document.getElementById(
                "expenseChart"
            );

        if (!canvas) return;


        // Destroy old chart if it exists
        if (window.expenseChartInstance) {

            window.expenseChartInstance.destroy();
        }


        const labels =
            data.map(function (item) {

                return item.month;

            });


        const values =
            data.map(function (item) {

                return Number(
                    item.total_expense
                );

            });


        window.expenseChartInstance =
            new Chart(canvas, {

                type: "bar",

                data: {

                    labels: labels,

                    datasets: [

                        {

                            label: "Expenses",

                            data: values,

                            backgroundColor:
                                "#2563eb",

                            hoverBackgroundColor:
                                "#1d4ed8",

                            borderRadius: 8,

                            borderSkipped: false,

                            maxBarThickness: 60
                        }

                    ]
                },


                options: {

                    responsive: true,

                    maintainAspectRatio: false,


                    plugins: {

                        legend: {
                            display: false
                        }

                    },


                    scales: {

                        x: {

                            grid: {
                                display: false
                            }

                        },


                        y: {

                            beginAtZero: true,

                            grid: {
                                color: "#eef0f2"
                            },

                            ticks: {

                                callback:
                                    function (value) {

                                        return "₹" +
                                            Number(value)
                                                .toLocaleString(
                                                    "en-IN"
                                                );
                                    }
                            }

                        }

                    }

                }

            });

    })

    .catch(function (error) {

        console.error(
            "Expense chart error:",
            error
        );

    });
}


// ==================================================
// NOTIFICATIONS
// ==================================================




// ==================================================
// LOGOUT
// ==================================================

function setupLogout() {

    const logoutBtn =
        document.getElementById(
            "logoutBtn"
        );


    if (!logoutBtn) return;


    logoutBtn.addEventListener(
        "click",
        function (e) {

            e.preventDefault();

            localStorage.removeItem(
                "access_token"
            );

            window.location.href =
                "login.html";

        }
    );
}