// ---------------------------------------
// SpendWise - Budget Page Script
// One page handles viewing, searching, filtering,
// sorting, setting, editing and deleting monthly
// budgets through modals. No backend yet -- nothing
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
  populateYearDropdowns();
  setupBudgetModal();
  setupDeleteModal();
  setupBudgetForm();
  setupFilterControls();
  setupRowActionDelegation();
  loadBudgets();

});
const token = localStorage.getItem("access_token");

if(!token){

    window.location.href="login.html";

}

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

  // Fallback: keep Budget active if opened directly from disk
  const anyActive = document.querySelector('.nav-item.active');
  if (!anyActive) {
    const budgetItem = document.querySelector('.nav-item[data-page="budget"]');
    if (budgetItem) budgetItem.classList.add('active');
  }
}

// =====================================================
// YEAR DROPDOWNS
// Both the filter card and the Set/Edit Budget modal need
// "current year + next five years" -- generated here so the
// list never goes stale.
// =====================================================

function populateYearDropdowns() {
  const currentYear = new Date().getFullYear();
  const years = [];

  for (let i = 0; i <= 5; i++) {
    years.push(currentYear + i);
  }

  fillYearSelect(document.getElementById('filterYear'), years, true);
  fillYearSelect(document.getElementById('budgetYear'), years, false);
}

/**
 * Fills a <select> with year options.
 * @param {HTMLSelectElement} selectEl
 * @param {number[]} years
 * @param {boolean} isFilter - filter dropdowns keep their "All years" option
 */
function fillYearSelect(selectEl, years, isFilter) {
  years.forEach(function (year) {
    const option = document.createElement('option');
    option.value = String(year);
    option.textContent = String(year);
    selectEl.appendChild(option);
  });
}

// =====================================================
// SET / EDIT BUDGET MODAL
// One modal is reused for both actions. openBudgetModal()
// switches its title, button label and pre-filled values
// depending on the mode passed in.
// =====================================================

function setupBudgetModal() {
  const overlay = document.getElementById('budgetModalOverlay');
  const openAddBtn = document.getElementById('openAddModalBtn');
  const emptyStateAddBtn = document.getElementById('emptyStateAddBtn');
  const closeBtn = document.getElementById('closeBudgetModalBtn');
  const cancelBtn = document.getElementById('cancelBudgetModalBtn');

  // Both "Set Budget" entry points open the modal in "add" mode
  openAddBtn.addEventListener('click', function () {
    openBudgetModal('add');
  });
  emptyStateAddBtn.addEventListener('click', function () {
    openBudgetModal('add');
  });

  closeBtn.addEventListener('click', closeBudgetModal);
  cancelBtn.addEventListener('click', closeBudgetModal);

  // Close when clicking the dark overlay (outside the modal box)
  overlay.addEventListener('click', function (e) {
    if (e.target === overlay) {
      closeBudgetModal();
    }
  });

  // Close with Escape, only while this modal is the one open
  document.addEventListener('keydown', function (e) {
    const isOpen = !overlay.classList.contains('hidden');
    if (isOpen && e.key === 'Escape') {
      closeBudgetModal();
    }
  });
}

/**
 * Opens the Set/Edit Budget modal.
 * @param {'add'|'edit'} mode
 * @param {object} [record] - existing budget data, required when mode is 'edit'.
 *   Shape: { id, month, year, amount, notes }
 */
function openBudgetModal(mode, record) {
  const overlay = document.getElementById('budgetModalOverlay');
  const title = document.getElementById('budgetModalTitle');
  const submitBtn = document.getElementById('budgetSubmitBtn');
  const idField = document.getElementById('budgetId');

  resetBudgetFormState();

  if (mode === 'edit' && record) {
    title.textContent = 'Edit Budget';
    submitBtn.textContent = 'Update Budget';
    idField.value = record.id;

    document.getElementById('budgetMonth').value = record.month || '';
    document.getElementById('budgetYear').value = record.year || '';
    document.getElementById('budgetAmount').value = record.amount || '';
    document.getElementById('budgetNotes').value = record.notes || '';
  } else {
    title.textContent = 'Set Budget';
    submitBtn.textContent = 'Save Budget';
    idField.value = '';
  }

  overlay.classList.remove('hidden');
}

function closeBudgetModal() {
  const overlay = document.getElementById('budgetModalOverlay');
  overlay.classList.add('hidden');
  resetBudgetFormState();
}

// Clears field values, error messages and the success banner
function resetBudgetFormState() {
  const form = document.getElementById('budgetForm');
  const successMsg = document.getElementById('budgetSuccessMsg');

  form.reset();
  document.getElementById('budgetId').value = '';
  successMsg.classList.add('hidden');
  successMsg.textContent = '';

  clearFieldError('budgetMonth', 'budgetMonthError');
  clearFieldError('budgetYear', 'budgetYearError');
  clearFieldError('budgetAmount', 'budgetAmountError');
}

// =====================================================
// SET / EDIT FORM VALIDATION + SUBMIT
// =====================================================
function setupBudgetForm() {

    const form = document.getElementById("budgetForm");

    form.addEventListener("submit", function(e){

        e.preventDefault();

        if(!validateBudgetForm()){
            return;
        }

        const token = localStorage.getItem("access_token");

        const payload = {
            month: document.getElementById("budgetMonth").value,
            year: parseInt(document.getElementById("budgetYear").value),
            amount: parseFloat(document.getElementById("budgetAmount").value)
        };

        let url = "https://spendwise-6kds.onrender.com/budget/";
        let method = "POST";

        const budgetId = document.getElementById("budgetId").value;

        if(budgetId){
            url = `https://spendwise-6kds.onrender.com/budget/${budgetId}`;
            method = "PUT";
        }

        fetch(url,{
            method: method,
            headers:{
                "Content-Type":"application/json",
                "Authorization":"Bearer " + token
            },
            body: JSON.stringify(payload)
        })

        .then(res => res.json())

        .then(data=>{

            loadBudgets();

            showBudgetSuccess(
                budgetId
                ? "Budget updated successfully."
                : "Budget saved successfully."
            );

            setTimeout(closeBudgetModal,1000);

        });

    });

}

// Runs all field validations, shows inline errors, returns true if the form is valid
function validateBudgetForm() {
let isValid = true;

  const month = document.getElementById('budgetMonth');
  const year = document.getElementById('budgetYear');
  const amount = document.getElementById('budgetAmount');

  clearFieldError('budgetMonth', 'budgetMonthError');
  clearFieldError('budgetYear', 'budgetYearError');
  clearFieldError('budgetAmount', 'budgetAmountError');

  // Month is required
  if (month.value === '') {
    showFieldError('budgetMonth', 'budgetMonthError', 'Please select a month.');
    isValid = false;
  }

  // Year is required
  if (year.value === '') {
    showFieldError('budgetYear', 'budgetYearError', 'Please select a year.');
    isValid = false;
  }

  // Budget amount is required and must be greater than 0
  const amountValue = parseFloat(amount.value);
  if (amount.value.trim() === '') {
    showFieldError('budgetAmount', 'budgetAmountError', 'Budget amount is required.');
    isValid = false;
  } else if (isNaN(amountValue) || amountValue <= 0) {
    showFieldError('budgetAmount', 'budgetAmountError', 'Budget amount must be greater than 0.');
    isValid = false;
  }

  // Notes are optional -- no validation needed

  return isValid;
}

// Gathers the current form values into a plain object (ready for an API call later)
function collectBudgetFormData() {
  return {
    id: document.getElementById('budgetId').value || null,
    month: document.getElementById('budgetMonth').value,
    year: document.getElementById('budgetYear').value,
    amount: parseFloat(document.getElementById('budgetAmount').value),
    notes: document.getElementById('budgetNotes').value.trim()
  };
}

function showBudgetSuccess(message) {
  const successMsg = document.getElementById('budgetSuccessMsg');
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

  confirmBtn.addEventListener('click', function () {

    const token = localStorage.getItem("access_token");

    fetch(`https://spendwise-6kds.onrender.com/budget/${pendingDeleteId}`, {

        method: "DELETE",

        headers: {
            "Authorization": "Bearer " + token
        }

    })

    .then(res => res.json())

    .then(data => {

        loadBudgets();

        closeDeleteModal();

    });


    const successMsg = document.getElementById('deleteSuccessMsg');
    successMsg.classList.remove('hidden');

    setTimeout(closeDeleteModal, 1200);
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
  const tableBody = document.getElementById('budgetTableBody');

  tableBody.addEventListener('click', function (e) {
    const editBtn = e.target.closest('.edit-btn');
    const deleteBtn = e.target.closest('.delete-btn');

    if (editBtn) {
      const row = editBtn.closest('tr');
      const record = readRecordFromRow(row);
      openBudgetModal('edit', record);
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
    month: row.dataset.month,
    year: row.dataset.year,
    amount: row.dataset.amount,
    spent: row.dataset.spent,
    notes: row.dataset.notes
  };
}

/**
 * Builds a single <tr> for a budget record.
 * Not called anywhere yet since there is no backend data -- kept here
 * so the table can be populated with a single call once /api/budgets
 * returns real records: records.forEach(r => tbody.appendChild(renderBudgetRow(r)))
 */
function renderBudgetRow(record) {
  const amount = Number(record.amount) || 0;
  const spent = Number(record.spent) || 0;
  const remaining = amount - spent;
  const status = getBudgetStatus(amount, spent);

  const tr = document.createElement('tr');
  tr.dataset.id = record.id;
  tr.dataset.month = record.month;
  tr.dataset.year = record.year;
  tr.dataset.amount = amount;
  tr.dataset.spent = spent;
  tr.dataset.notes = record.notes || '';

  tr.innerHTML =
    '<td>' + record.month + ' ' + record.year + '</td>' +
    '<td>₹' + amount.toLocaleString('en-IN') + '</td>' +
    '<td>₹' + spent.toLocaleString('en-IN') + '</td>' +
    '<td>₹' + remaining.toLocaleString('en-IN') + '</td>' +
    '<td><span class="status-badge ' + status.className + '">' + status.label + '</span></td>' +
    '<td>' +
      '<div class="row-actions">' +
        '<button type="button" class="row-action-btn edit-btn" title="Edit">✏️</button>' +
        '<button type="button" class="row-action-btn delete-btn" title="Delete">🗑️</button>' +
      '</div>' +
    '</td>';

  return tr;
}

// Simple status classifier based on how much of the budget has been spent.
// Kept here for when real spend data is available from the backend.
function getBudgetStatus(amount, spent) {
  if (amount <= 0) {
    return { label: 'No Budget Set', className: 'status-warning' };
  }

  const percentUsed = (spent / amount) * 100;

  if (percentUsed >= 100) {
    return { label: 'Over Budget', className: 'status-over' };
  }
  if (percentUsed >= 80) {
    return { label: 'Near Limit', className: 'status-warning' };
  }
  return { label: 'On Track', className: 'status-good' };
}

// Shows/hides the empty state depending on whether the table has rows.
// Call this after adding or removing rows once real data exists.
function updateEmptyStateVisibility() {
  const tableBody = document.getElementById('budgetTableBody');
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

  const filterMonth = document.getElementById('filterMonth');
  const filterYear = document.getElementById('filterYear');
  const sortOrder = document.getElementById('sortOrder');

  searchBtn.addEventListener("click", function(){

    loadBudgets(

        filterMonth.value,
        filterYear.value,
        sortOrder.value

    );

});

  resetBtn.addEventListener("click", function(){

    filterMonth.value = "";
    filterYear.value = "";
    sortOrder.value = "newest";

    loadBudgets();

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

async function loadBudgets(

    month="",
    year="",
    sort="newest"

){

    const token = localStorage.getItem("access_token");

    let url = "https://spendwise-6kds.onrender.com/budget/?";

if(month){
    url += `month=${month}&`;
}

if(year){
    url += `year=${year}&`;
}

url += `sort=${sort}`;


const response = await fetch(url,
        {
            headers:{
                Authorization: "Bearer " + token
            }
        }
    );

    console.log(response.status);

    const budgets = await response.json();

    if (!Array.isArray(budgets)) {
        console.log(budgets);
        return;
    }

    const tbody = document.getElementById("budgetTableBody");
    tbody.innerHTML = "";

    budgets.forEach(function(budget){

        tbody.appendChild(

            renderBudgetRow({

                id: budget.id,
                month: budget.month,
                year: budget.year,
                amount: budget.amount,
                spent: budget.spent,
                notes: ""

            })

        );

    });

    updateEmptyStateVisibility();
    updateBudgetSummary(budgets);

}
function updateBudgetSummary(budgets) {

    if (budgets.length === 0) {

        document.getElementById("monthlyBudgetValue").textContent = "₹0.00";
        document.getElementById("spentValue").textContent = "₹0.00";
        document.getElementById("remainingValue").textContent = "₹0.00";
        document.getElementById("budgetStatus").textContent = "No Budget Set";

        return;
    }

    let totalBudget = 0;
    let totalSpent = 0;

    budgets.forEach(function(budget){

        totalBudget += Number(budget.amount);
        totalSpent += Number(budget.spent || 0);

    });

    const remaining = totalBudget - totalSpent;

    document.getElementById("monthlyBudgetValue").textContent =
        "₹" + totalBudget.toLocaleString("en-IN");

    document.getElementById("spentValue").textContent =
        "₹" + totalSpent.toLocaleString("en-IN");

    document.getElementById("remainingValue").textContent =
        "₹" + remaining.toLocaleString("en-IN");

    let status = "On Track";

    if(totalSpent >= totalBudget){
        status = "Over Budget";
    }
    else if(totalSpent >= totalBudget * 0.8){
        status = "Near Limit";
    }

    document.getElementById("budgetStatus").textContent = status;
}

const logoutBtn = document.getElementById("logoutBtn");

if (logoutBtn) {
    logoutBtn.addEventListener("click", function (e) {
        e.preventDefault();

        localStorage.removeItem("access_token");

        window.location.href = "login.html";
    });
}