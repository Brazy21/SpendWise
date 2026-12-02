// ---------------------------------------
// SpendWise - Income Page Script
// One page handles viewing, searching, filtering,
// sorting, adding, editing and deleting income
// through modals. No backend yet -- nothing is
// persisted. Written so it's easy to wire up to
// FastAPI later (see the TODO markers below).
// ---------------------------------------

const token = localStorage.getItem("access_token");

if (!token) {
    window.location.href = "login.html";
}

document.addEventListener('DOMContentLoaded', function () {

  highlightActiveNavItem();
  setupIncomeModal();
  setupDeleteModal();
  setupIncomeForm();
  setupFilterControls();


  setupRowActionDelegation();

  loadIncome();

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

  // Fallback: keep Income active if opened directly from disk
  const anyActive = document.querySelector('.nav-item.active');
  if (!anyActive) {
    const incomeItem = document.querySelector('.nav-item[data-page="income"]');
    if (incomeItem) incomeItem.classList.add('active');
  }
}

// =====================================================
// ADD / EDIT INCOME MODAL
// One modal is reused for both actions. openIncomeModal()
// switches its title, button label and pre-filled values
// depending on the mode passed in.
// =====================================================

function setupIncomeModal() {
  const overlay = document.getElementById('incomeModalOverlay');
  const openAddBtn = document.getElementById('openAddModalBtn');
  const emptyStateAddBtn = document.getElementById('emptyStateAddBtn');
  const closeBtn = document.getElementById('closeIncomeModalBtn');
  const cancelBtn = document.getElementById('cancelIncomeModalBtn');

  // Both "Add Income" entry points open the modal in "add" mode
  openAddBtn.addEventListener('click', function () {
    openIncomeModal('add');
  });
  emptyStateAddBtn.addEventListener('click', function () {
    openIncomeModal('add');
  });

  closeBtn.addEventListener('click', closeIncomeModal);
  cancelBtn.addEventListener('click', closeIncomeModal);

  // Close when clicking the dark overlay (outside the modal box)
  overlay.addEventListener('click', function (e) {
    if (e.target === overlay) {
      closeIncomeModal();
    }
  });

  // Close with Escape, only while this modal is the one open
  document.addEventListener('keydown', function (e) {
    const isOpen = !overlay.classList.contains('hidden');
    if (isOpen && e.key === 'Escape') {
      closeIncomeModal();
    }
  });
}

/**
 * Opens the Add/Edit Income modal.
 * @param {'add'|'edit'} mode
 * @param {object} [record] - existing income data, required when mode is 'edit'.
 *   Shape: { id, source, amount, date, paymentMethod, description }
 */
function openIncomeModal(mode, record) {
  const overlay = document.getElementById('incomeModalOverlay');
  const title = document.getElementById('incomeModalTitle');
  const submitBtn = document.getElementById('incomeSubmitBtn');
  const idField = document.getElementById('incomeId');

  resetIncomeFormState();

  if (mode === 'edit' && record) {
    title.textContent = 'Edit Income';
    submitBtn.textContent = 'Update Income';
    idField.value = record.id;

    document.getElementById('incomeSource').value = record.source || '';
    document.getElementById('amount').value = record.amount || '';
    document.getElementById('date').value = record.date || '';
    document.getElementById('paymentMethod').value = record.paymentMethod || '';
    document.getElementById('description').value = record.description || '';
  } else {
    title.textContent = 'Add Income';
    submitBtn.textContent = 'Save Income';
    idField.value = '';
  }

  overlay.classList.remove('hidden');
}

function closeIncomeModal() {
  const overlay = document.getElementById('incomeModalOverlay');
  overlay.classList.add('hidden');
  resetIncomeFormState();
}

function clearFieldError(fieldId) {
    const errorElement = document.getElementById(fieldId + "Error");

    if (errorElement) {
        errorElement.textContent = "";
    }
}

function showFieldError(fieldId, errorId, message) {
    document.getElementById(errorId).textContent = message;
}

// Clears field values, error messages and the success banner
function resetIncomeFormState() {
  const form = document.getElementById('incomeForm');
  const successMsg = document.getElementById('incomeSuccessMsg');

  form.reset();
  document.getElementById('incomeId').value = '';
  successMsg.classList.add('hidden');
  successMsg.textContent = '';

  clearFieldError('incomeSource', 'incomeSourceError');
  clearFieldError('amount', 'amountError');
  clearFieldError('date', 'dateError');
  clearFieldError('paymentMethod', 'paymentMethodError');
}

// =====================================================
// ADD / EDIT FORM VALIDATION + SUBMIT
// =====================================================

function setupIncomeForm() {
  const form = document.getElementById('incomeForm');

  form.addEventListener('submit', function (e) {
    e.preventDefault();

    if (!validateIncomeForm()) {
      return;
    }

    const isEditing = document.getElementById('incomeId').value !== '';

    // TODO (FastAPI integration): read the field values below and send them
    // to the backend -- POST /api/income for add, PUT /api/income/{id} for edit.
    // const payload = collectIncomeFormData();

    const token = localStorage.getItem("access_token");

const incomeData = {
    source: document.getElementById("incomeSource").value,
    amount: parseFloat(document.getElementById("amount").value),
    date: document.getElementById("date").value,
    payment_method: document.getElementById("paymentMethod").value,
    description: document.getElementById("description").value
};

const url = isEditing
    ? `https://spendwise-6kds.onrender.com/income/${document.getElementById("incomeId").value}`
    : "https://spendwise-6kds.onrender.com/income/";

const method = isEditing ? "PUT" : "POST";

fetch(url, {
    method: method,
    headers: {
        "Content-Type": "application/json",
        "Authorization": "Bearer " + token
    },
    body: JSON.stringify(incomeData)
})
.then(async (response) => {

    const data = await response.json();

    if (!response.ok) {
        alert(data.detail);
        return;
    }

    showIncomeSuccess(
        isEditing
            ? "Income updated successfully."
            : "Income added successfully."
    );

    setTimeout(() => {
        closeIncomeModal();
        loadIncome();
    }, 1000);

})
.catch(() => {
    alert("Unable to connect to server.");
});

});   // <-- closes addEventListener

}      // <-- closes setupIncomeForm

// Runs all field validations, shows inline errors, returns true if the form is valid
 function validateIncomeForm() {
  let isValid = true;

  const incomeSource = document.getElementById('incomeSource');
  const amount = document.getElementById('amount');
  const date = document.getElementById('date');
  const paymentMethod = document.getElementById('paymentMethod');

  clearFieldError('incomeSource', 'incomeSourceError');
  clearFieldError('amount', 'amountError');
  clearFieldError('date', 'dateError');
  clearFieldError('paymentMethod', 'paymentMethodError');

  // Income source is required
  if (incomeSource.value === '') {
    showFieldError('incomeSource', 'incomeSourceError', 'Please select an income source.');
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
function collectIncomeFormData() {
  return {
    id: document.getElementById('incomeId').value || null,
    source: document.getElementById('incomeSource').value,
    amount: parseFloat(document.getElementById('amount').value),
    date: document.getElementById('date').value,
    paymentMethod: document.getElementById('paymentMethod').value,
    description: document.getElementById('description').value.trim()
  };
}

function showIncomeSuccess(message) {
  const successMsg = document.getElementById('incomeSuccessMsg');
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

    

    fetch(`https://spendwise-6kds.onrender.com/income/${pendingDeleteId}`, {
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
            loadIncome();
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
  const tableBody = document.getElementById('incomeTableBody');

  tableBody.addEventListener('click', function (e) {
    const editBtn = e.target.closest('.edit-btn');
    const deleteBtn = e.target.closest('.delete-btn');

    if (editBtn) {
      const row = editBtn.closest('tr');
      const record = readRecordFromRow(row);
      openIncomeModal('edit', record);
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
    source: row.dataset.source,
    amount: row.dataset.amount,
    date: row.dataset.date,
    paymentMethod: row.dataset.paymentMethod,
    description: row.dataset.description
  };
}

/**
 * Builds a single <tr> for an income record.
 * Not called anywhere yet since there is no backend data -- kept here
 * so the table can be populated with a single call once /api/income
 * returns real records: records.forEach(r => tbody.appendChild(renderIncomeRow(r)))
 */
function renderIncomeRow(record) {
  const tr = document.createElement('tr');
  tr.dataset.id = record.id;
  tr.dataset.source = record.source;
  tr.dataset.amount = record.amount;
  tr.dataset.date = record.date;
  tr.dataset.paymentMethod = record.paymentMethod;
  tr.dataset.description = record.description || '';

  tr.innerHTML =
    '<td>' + record.source + '</td>' +
    '<td class="income-text">+ ₹' + Number(record.amount).toLocaleString('en-IN') + '</td>' +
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
  const tableBody = document.getElementById('incomeTableBody');
  const emptyState = document.getElementById('emptyState');

  const hasRows = tableBody.children.length > 0;
  emptyState.classList.toggle('hidden', hasRows);
}

// =====================================================
// SEARCH / FILTER / SORT CONTROLS
// UI only for now -- there is no data to act on yet.
// =====================================================

function setupFilterControls() {
    const searchBtn = document.getElementById("searchBtn");
    const resetBtn = document.getElementById("resetFilterBtn");

    searchBtn.addEventListener("click", function () {
        loadIncome();
    });

    resetBtn.addEventListener("click", function () {

        document.getElementById("searchSource").value = "";
        document.getElementById("filterMonth").value = "";
        document.getElementById("filterPaymentMethod").value = "";
        document.getElementById("sortOrder").value = "newest";

        loadIncome();
    });


  
}

function loadIncome() {

    const token = localStorage.getItem("access_token");

    const source = document.getElementById("searchSource").value;
    const month = document.getElementById("filterMonth").value;
    const payment = document.getElementById("filterPaymentMethod").value;
    const sort = document.getElementById("sortOrder").value;

    const params = new URLSearchParams();

if (source) params.append("source", source);
if (month) params.append("month", month);
if (payment) params.append("payment_method", payment);

params.append("sort", sort);

const url = `https://spendwise-6kds.onrender.com/income/?${params.toString()}`;

    fetch(url, {
        method: "GET",
        headers: {
            "Authorization": "Bearer " + token
        }
    })
    .then(async (response) => {

        const incomes = await response.json();

        if (!response.ok) {
            alert(incomes.detail);
            return;
        }

        const tbody = document.getElementById("incomeTableBody");
        tbody.innerHTML = "";

        incomes.forEach(function(income){

            tbody.appendChild(renderIncomeRow({
                id: income.id,
                source: income.source,
                amount: income.amount,
                date: income.date,
                paymentMethod: income.payment_method,
                description: income.description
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

