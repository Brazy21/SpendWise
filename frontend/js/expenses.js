// ---------------------------------------
// SpendWise - Expense Page Script
// One page handles viewing, searching, filtering,
// sorting, adding, editing and deleting expenses
// through modals. No backend yet -- nothing is
// persisted. Written so it's easy to wire up to
// FastAPI / PostgreSQL later (see the TODO markers below).
// ---------------------------------------



document.addEventListener('DOMContentLoaded', function () {
  const token = localStorage.getItem("access_token");

    if (!token) {
        window.location.href = "login.html";
        return;
    }

  highlightActiveNavItem();
  setupExpenseModal();
  setupDeleteModal();
  setupExpenseForm();
  setupFilterControls();
  setupRowActionDelegation();
  loadExpenses();
 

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

  // Fallback: keep Expenses active if opened directly from disk
  const anyActive = document.querySelector('.nav-item.active');
  if (!anyActive) {
    const expensesItem = document.querySelector('.nav-item[data-page="expenses"]');
    if (expensesItem) expensesItem.classList.add('active');
  }
}

// =====================================================
// ADD / EDIT EXPENSE MODAL
// One modal is reused for both actions. openExpenseModal()
// switches its title, button label and pre-filled values
// depending on the mode passed in.
// =====================================================

function setupExpenseModal() {
  const overlay = document.getElementById('expenseModalOverlay');
  const openAddBtn = document.getElementById('openAddModalBtn');
  const emptyStateAddBtn = document.getElementById('emptyStateAddBtn');
  const closeBtn = document.getElementById('closeExpenseModalBtn');
  const cancelBtn = document.getElementById('cancelExpenseModalBtn');

  // Both "Add Expense" entry points open the modal in "add" mode
  openAddBtn.addEventListener('click', function () {
    openExpenseModal('add');
  });
  emptyStateAddBtn.addEventListener('click', function () {
    openExpenseModal('add');
  });

  closeBtn.addEventListener('click', closeExpenseModal);
  cancelBtn.addEventListener('click', closeExpenseModal);

  // Close when clicking the dark overlay (outside the modal box)
  overlay.addEventListener('click', function (e) {
    if (e.target === overlay) {
      closeExpenseModal();
    }
  });

  // Close with Escape, only while this modal is the one open
  document.addEventListener('keydown', function (e) {
    const isOpen = !overlay.classList.contains('hidden');
    if (isOpen && e.key === 'Escape') {
      closeExpenseModal();
    }
  });
}

/**
 * Opens the Add/Edit Expense modal.
 * @param {'add'|'edit'} mode
 * @param {object} [record] - existing expense data, required when mode is 'edit'.
 *   Shape: { id, category, amount, date, paymentMethod, description }
 */
function openExpenseModal(mode, record) {
  const overlay = document.getElementById('expenseModalOverlay');
  const title = document.getElementById('expenseModalTitle');
  const submitBtn = document.getElementById('expenseSubmitBtn');
  const idField = document.getElementById('expenseId');

  resetExpenseFormState();

  if (mode === 'edit' && record) {
    title.textContent = 'Edit Expense';
    submitBtn.textContent = 'Update Expense';
    idField.value = record.id;

    document.getElementById('expenseCategory').value = record.category || '';
    document.getElementById('amount').value = record.amount || '';
    document.getElementById('date').value = record.date || '';
    document.getElementById('paymentMethod').value = record.paymentMethod || '';
    document.getElementById('description').value = record.description || '';
  } else {
    title.textContent = 'Add Expense';
    submitBtn.textContent = 'Save Expense';
    idField.value = '';
  }

  overlay.classList.remove('hidden');
}

function closeExpenseModal() {
  const overlay = document.getElementById('expenseModalOverlay');
  overlay.classList.add('hidden');
  resetExpenseFormState();
}

// Clears field values, error messages and the success banner
function resetExpenseFormState() {
  const form = document.getElementById('expenseForm');
  const successMsg = document.getElementById('expenseSuccessMsg');

  form.reset();
  document.getElementById('expenseId').value = '';
  successMsg.classList.add('hidden');
  successMsg.textContent = '';

  clearFieldError('expenseCategory', 'expenseCategoryError');
  clearFieldError('amount', 'amountError');
  clearFieldError('date', 'dateError');
  clearFieldError('paymentMethod', 'paymentMethodError');
}

// =====================================================
// ADD / EDIT FORM VALIDATION + SUBMIT
// =====================================================

function setupExpenseForm() {
  const form = document.getElementById('expenseForm');

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    console.log("Save button clicked");

    if (!validateExpenseForm()) {
      return;
    }

    const isEditing = document.getElementById('expenseId').value !== '';

    const token = localStorage.getItem("access_token");

const expenseData = {
    category: document.getElementById("expenseCategory").value,
    amount: parseFloat(document.getElementById("amount").value),
    date: document.getElementById("date").value,
    payment_method: document.getElementById("paymentMethod").value,
    description: document.getElementById("description").value
};

const url = isEditing
    ? `https://spendwise-6kds.onrender.com/expense/${document.getElementById("expenseId").value}`
    : "https://spendwise-6kds.onrender.com/expense/";

const method = isEditing ? "PUT" : "POST";

fetch(url, {
    method: method,
    headers: {
        "Content-Type": "application/json",
        "Authorization": "Bearer " + token
    },
    body: JSON.stringify(expenseData)
})
.then(async (response) => {

    const data = await response.json();

    if (!response.ok) {
        alert(data.detail);
        return;
    }

    showExpenseSuccess(
        isEditing
        ? "Expense updated successfully."
        : "Expense added successfully."
    );

    setTimeout(() => {
        closeExpenseModal();
        loadExpenses();
    }, 1000);

})
.catch(() => {
    alert("Unable to connect to server.");
});
  })
}


// Runs all field validations, shows inline errors, returns true if the form is valid
function validateExpenseForm() {
  let isValid = true;

  const expenseCategory = document.getElementById('expenseCategory');
  const amount = document.getElementById('amount');
  const date = document.getElementById('date');
  const paymentMethod = document.getElementById('paymentMethod');

  clearFieldError('expenseCategory', 'expenseCategoryError');
  clearFieldError('amount', 'amountError');
  clearFieldError('date', 'dateError');
  clearFieldError('paymentMethod', 'paymentMethodError');

  // Expense category is required
  if (expenseCategory.value === '') {
    showFieldError('expenseCategory', 'expenseCategoryError', 'Please select an expense category.');
    isValid = false;
  }

  // Amount is required and must be greater than 0
  const amountValue = parseFloat(amount.value);
  if (amount.value.trim() === '') {
    showFieldError('amount', 'amountError', 'Amount is required.');
    isValid = false;
  } else if (isNaN(amountValue) || amountValue <= 0) {
    showFieldError('amount', 'amountError', 'Amount must be greater than 0.');
    isValid = false;
  }

  // Date is required
  if (date.value === '') {
    showFieldError('date', 'dateError', 'Please select a date.');
    isValid = false;
  }

  // Payment method is required
  if (paymentMethod.value === '') {
    showFieldError('paymentMethod', 'paymentMethodError', 'Please select a payment method.');
    isValid = false;
  }

  // Description is optional -- no validation needed

  return isValid;
}

// Gathers the current form values into a plain object (ready for an API call later)
function collectExpenseFormData() {
  return {
    id: document.getElementById('expenseId').value || null,
    category: document.getElementById('expenseCategory').value,
    amount: parseFloat(document.getElementById('amount').value),
    date: document.getElementById('date').value,
    paymentMethod: document.getElementById('paymentMethod').value,
    description: document.getElementById('description').value.trim()
  };
}

function showExpenseSuccess(message) {
  const successMsg = document.getElementById('expenseSuccessMsg');
  successMsg.textContent = message;
  successMsg.classList.remove('hidden');
}

// =====================================================
// DELETE CONFIRMATION MODAL
// =====================================================

// Tracks which record id the delete modal is currently pointed at
let pendingDeleteId = null;

function setupDeleteModal() {
  const overlay = document.getElementById('deleteModalOverlay');
  const closeBtn = document.getElementById('closeDeleteModalBtn');
  const cancelBtn = document.getElementById('cancelDeleteModalBtn');
  const confirmBtn = document.getElementById('confirmDeleteBtn');

  closeBtn.addEventListener('click', closeDeleteModal);
  cancelBtn.addEventListener('click', closeDeleteModal);

  overlay.addEventListener('click', function (e) {
    if (e.target === overlay) {
      closeDeleteModal();
    }
  });

  document.addEventListener('keydown', function (e) {
    const isOpen = !overlay.classList.contains('hidden');
    if (isOpen && e.key === 'Escape') {
      closeDeleteModal();
    }
  });

  confirmBtn.addEventListener("click", function () {

    fetch(`https://spendwise-6kds.onrender.com/expense/${pendingDeleteId}`, {
        method: "DELETE",
        headers: {
            "Authorization": "Bearer " + localStorage.getItem("access_token")
        }
    })
    .then(async (response) => {

        const data = await response.json();

        if (!response.ok) {
            alert(data.detail);
            return;
        }

        document.getElementById("deleteSuccessMsg").classList.remove("hidden");

        setTimeout(() => {
            closeDeleteModal();
            loadExpenses();
        }, 1000);

    })
    .catch(() => {
        alert("Unable to connect to server.");
    });


});
}

function openDeleteModal(recordId) {
  pendingDeleteId = recordId;
  const overlay = document.getElementById('deleteModalOverlay');
  const successMsg = document.getElementById('deleteSuccessMsg');

  successMsg.classList.add('hidden');
  overlay.classList.remove('hidden');
}

function closeDeleteModal() {
  const overlay = document.getElementById('deleteModalOverlay');
  overlay.classList.add('hidden');
  pendingDeleteId = null;
}

// =====================================================
// TABLE ROW ACTIONS (Edit / Delete)
// Uses event delegation on the table body so this keeps
// working automatically once real rows are rendered from
// the backend -- no need to re-bind listeners per row.
// =====================================================

function setupRowActionDelegation() {
  const tableBody = document.getElementById('expenseTableBody');

  tableBody.addEventListener('click', function (e) {
    const editBtn = e.target.closest('.edit-btn');
    const deleteBtn = e.target.closest('.delete-btn');

    if (editBtn) {
      const row = editBtn.closest('tr');
      const record = readRecordFromRow(row);
      openExpenseModal('edit', record);
    }

    if (deleteBtn) {
      const row = deleteBtn.closest('tr');
      openDeleteModal(row.dataset.id);
    }
  });
}

// Reads a table row's data attributes back into a record object.
// Rows rendered from the backend should carry these data-* attributes.
function readRecordFromRow(row) {
  return {
    id: row.dataset.id,
    category: row.dataset.category,
    amount: row.dataset.amount,
    date: row.dataset.date,
    paymentMethod: row.dataset.paymentMethod,
    description: row.dataset.description
  };
}

/**
 * Builds a single <tr> for an expense record.
 * Not called anywhere yet since there is no backend data -- kept here
 * so the table can be populated with a single call once /api/expenses
 * returns real records: records.forEach(r => tbody.appendChild(renderExpenseRow(r)))
 */
function renderExpenseRow(record) {
  const tr = document.createElement('tr');
  tr.dataset.id = record.id;
  tr.dataset.category = record.category;
  tr.dataset.amount = record.amount;
  tr.dataset.date = record.date;
  tr.dataset.paymentMethod = record.paymentMethod;
  tr.dataset.description = record.description || '';

  tr.innerHTML =
    '<td>' + record.category + '</td>' +
    '<td class="expense-text">- ₹' + Number(record.amount).toLocaleString('en-IN') + '</td>' +
    '<td>' + record.date + '</td>' +
    '<td>' + record.paymentMethod + '</td>' +
    '<td>' + (record.description || '-') + '</td>' +
    '<td>' +
      '<div class="row-actions">' +
        '<button type="button" class="row-action-btn edit-btn" title="Edit">✏️</button>' +
        '<button type="button" class="row-action-btn delete-btn" title="Delete">🗑️</button>' +
      '</div>' +
    '</td>';

  return tr;
}

// Shows/hides the empty state depending on whether the table has rows.
// Call this after adding or removing rows once real data exists.
function updateEmptyStateVisibility() {
  const tableBody = document.getElementById('expenseTableBody');
  const emptyState = document.getElementById('emptyState');

  const hasRows = tableBody.children.length > 0;
  emptyState.classList.toggle('hidden', hasRows);
}

// =====================================================
// SEARCH / FILTER / SORT CONTROLS
// UI only for now -- there is no data to act on yet.
// =====================================================

function setupFilterControls() {
  const searchBtn = document.getElementById('searchBtn');
  const resetBtn = document.getElementById('resetFilterBtn');

  const searchCategory = document.getElementById('searchCategory');
  const filterMonth = document.getElementById('filterMonth');
  const filterPaymentMethod = document.getElementById('filterPaymentMethod');
  const sortOrder = document.getElementById('sortOrder');

  searchBtn.addEventListener('click', function () {
    

  
  loadExpenses();

});
    // TODO (FastAPI integration): send these as query params, e.g.
    // GET /api/expenses?category=...&month=...&paymentMethod=...&sort=...
    // const filters = {
    //   category: searchCategory.value.trim(),
    //   month: filterMonth.value,
    //   paymentMethod: filterPaymentMethod.value,
    //   sort: sortOrder.value
    // };
  

  resetBtn.addEventListener('click', function () {
    searchCategory.value = '';
    filterMonth.value = '';
    filterPaymentMethod.value = '';
    sortOrder.value = 'newest';
    loadExpenses();
  });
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

function loadExpenses() {

    const token = localStorage.getItem("access_token");

    const category = document.getElementById("searchCategory").value;
    const month = document.getElementById("filterMonth").value;
    const payment = document.getElementById("filterPaymentMethod").value;
    const sort = document.getElementById("sortOrder").value;

    let url = "https://spendwise-6kds.onrender.com/expense/?";

if (category) url += `category=${category}&`;
if (month) url += `month=${month}&`;
if (payment) url += `payment_method=${payment}&`;

url += `sort=${sort}`;

    fetch(url, {
        method: "GET",
        headers: {
            "Authorization": "Bearer " + token
        }
    })
    .then(async (response) => {

        const expenses = await response.json();
        console.log("Expenses received:", expenses);

        if (!response.ok) {
    console.log(expenses);
    alert(JSON.stringify(expenses));
    return;
}

        const tbody = document.getElementById("expenseTableBody");
        tbody.innerHTML = "";

        expenses.forEach(function(expense){

            tbody.appendChild(renderExpenseRow({
                id: expense.id,
                category: expense.category,
                amount: expense.amount,
                date: expense.date,
                paymentMethod: expense.payment_method,
                description: expense.description
            }));

        });

        updateEmptyStateVisibility();

    })
    .catch((error)=>{
        console.log(error);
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