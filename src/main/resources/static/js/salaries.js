/* ==========================================================================
   Salaries page – full CRUD
   ========================================================================== */

let salaries = [];
let employees = [];
let editingId = null;

const modalEl = document.getElementById("salaryModal");
const formEl = document.getElementById("salaryForm");
const tableBody = document.getElementById("salaryTableBody");
const emptyState = document.getElementById("emptyState");
const btnNew = document.getElementById("btnNewSalary");
const modalTitle = document.getElementById("modalTitle");
const closeBtn = document.getElementById("closeModal");
const cancelBtn = document.getElementById("cancelBtn");

document.addEventListener("DOMContentLoaded", function () {
  if (!formEl) return;
  btnNew.addEventListener("click", openCreate);
  closeBtn.addEventListener("click", closeModal);
  cancelBtn.addEventListener("click", closeModal);
  formEl.addEventListener("submit", handleSave);
  modalEl.addEventListener("click", function (e) { if (e.target === modalEl) closeModal(); });
  loadSalaries();
});

async function loadSalaries() {
  try {
    salaries = await api("/salaries") || [];
    renderTable();
  } catch (err) {
    pageAlert({ type: "danger", message: "Failed to load salaries: " + err.message });
  }
}

async function loadEmployees() {
  try {
    employees = await api("/employees") || [];
  } catch (_) { employees = []; }
}

function renderTable() {
  tableBody.innerHTML = "";
  if (!salaries || salaries.length === 0) {
    emptyState.hidden = false;
    document.getElementById("salaryTable").hidden = true;
    return;
  }
  emptyState.hidden = true;
  document.getElementById("salaryTable").hidden = false;
  salaries.forEach(function (s) {
    const empName = "Employee #" + s.employeeId;
    const tr = document.createElement("tr");
    tr.innerHTML = `
      <td><strong>${escapeHtml(empName)}</strong></td>
      <td>${fmtMoney(s.amount)}</td>
      <td>${escapeHtml(s.paymentDate || "—")}</td>
      <td class="action-cell">
        <button class="btn btn-secondary btn-sm" onclick="openEdit(${s.id})" title="Edit">✏️ Edit</button>
        <button class="btn btn-danger-outline btn-sm" onclick="removeSalary(${s.id})" title="Delete">🗑️ Delete</button>
      </td>
    `;
    tableBody.appendChild(tr);
  });
}

function selectOptions(items, valueKey, labelKey, selectedId) {
  let html = '<option value="">Select employee</option>';
  items.forEach(function (it) {
    const sel = (it[valueKey] == selectedId) ? "selected" : "";
    html += '<option value="' + it[valueKey] + '" ' + sel + '>' + escapeHtml(it[labelKey]) + '</option>';
  });
  return html;
}

async function openCreate() {
  editingId = null;
  modalTitle.textContent = "Add Salary Record";
  formEl.reset();
  await loadEmployees();
  document.getElementById("employeeId").innerHTML = selectOptions(employees, "id", "firstName", "");
  // default payment date = today
  document.getElementById("paymentDate").value = new Date().toISOString().split("T")[0];
  modalEl.classList.add("open");
}

async function openEdit(id) {
  const s = salaries.find((x) => x.id === id);
  if (!s) return;
  await loadEmployees();
  editingId = id;
  modalTitle.textContent = "Edit Salary Record";
  document.getElementById("employeeId").innerHTML = selectOptions(employees, "id", "firstName", s.employeeId || "");
  document.getElementById("amount").value = s.amount || "";
  document.getElementById("paymentDate").value = s.paymentDate || "";
  modalEl.classList.add("open");
}

function closeModal() {
  modalEl.classList.remove("open");
  editingId = null;
  formEl.reset();
  hideAlert("formAlert");
}

async function handleSave(e) {
  e.preventDefault();
  hideAlert("formAlert");
  const dto = {
    employeeId: document.getElementById("employeeId").value ? parseInt(document.getElementById("employeeId").value, 10) : null,
    amount: document.getElementById("amount").value ? parseFloat(document.getElementById("amount").value) : null,
    paymentDate: document.getElementById("paymentDate").value,
  };
  const submitBtn = formEl.querySelector('button[type="submit"]');
  const originalText = submitBtn.textContent;
  submitBtn.textContent = "Saving…";
  submitBtn.disabled = true;
  try {
    if (editingId) {
      await api("/salaries/" + editingId, { method: "PUT", body: dto });
    } else {
      await api("/salaries", { method: "POST", body: dto });
    }
    closeModal();
    await loadSalaries();
  } catch (err) {
    showAlert("formAlert", { type: "danger", message: err.message || "Save failed." });
  } finally {
    submitBtn.textContent = originalText;
    submitBtn.disabled = false;
  }
}

async function removeSalary(id) {
  if (!confirm("Are you sure you want to delete this salary record?")) return;
  try {
    await api("/salaries/" + id, { method: "DELETE" });
    await loadSalaries();
  } catch (err) {
    pageAlert({ type: "danger", message: "Delete failed: " + err.message });
  }
}
