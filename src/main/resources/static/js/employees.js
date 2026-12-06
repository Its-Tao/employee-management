/* ==========================================================================
   Employees page – full CRUD with working buttons
   ========================================================================== */

let employees = [];
let departments = [];
let editingId = null;

const modalEl = document.getElementById("employeeModal");
const formEl = document.getElementById("employeeForm");
const alertContainer = document.getElementById("alert-container");
const tableBody = document.getElementById("employeeTableBody");
const emptyState = document.getElementById("emptyState");
const btnNew = document.getElementById("btnNewEmployee");
const modalTitle = document.getElementById("modalTitle");
const closeBtn = document.getElementById("closeModal");
const cancelBtn = document.getElementById("cancelBtn");

document.addEventListener("DOMContentLoaded", async function () {
  if (!formEl) return;

  btnNew.addEventListener("click", openCreate);
  closeBtn.addEventListener("click", closeModal);
  cancelBtn.addEventListener("click", closeModal);
  formEl.addEventListener("submit", handleSave);

  // Close modal when clicking outside
  modalEl.addEventListener("click", function (e) {
    if (e.target === modalEl) closeModal();
  });

  await loadDepartments();
  await loadEmployees();
});

async function loadDepartments() {
  try {
    departments = await api("/departments") || [];
  } catch (err) {
    departments = [];
  }
}

async function loadEmployees() {
  try {
    employees = await api("/employees") || [];
    renderTable();
  } catch (err) {
    pageAlert({ type: "danger", message: "Failed to load employees: " + err.message });
  }
}

function renderTable() {
  tableBody.innerHTML = "";
  if (!employees || employees.length === 0) {
    emptyState.hidden = false;
    document.getElementById("employeeTable").hidden = true;
    return;
  }
  emptyState.hidden = true;
  document.getElementById("employeeTable").hidden = false;

  employees.forEach(function (emp) {
    const deptName = emp.departmentName || "—";
    const tr = document.createElement("tr");
    tr.innerHTML = `
      <td><strong>${escapeHtml(emp.firstName)} ${escapeHtml(emp.lastName)}</strong></td>
      <td>${escapeHtml(emp.email)}</td>
      <td>${escapeHtml(emp.position || "—")}</td>
      <td>${escapeHtml(deptName)}</td>
      <td>${fmtMoney(emp.salary)}</td>
      <td class="action-cell">
        <button class="btn btn-secondary btn-sm" onclick="openEdit(${emp.id})" title="Edit">
          ✏️ Edit
        </button>
        <button class="btn btn-danger-outline btn-sm" onclick="removeEmployee(${emp.id})" title="Delete">
          🗑️ Delete
        </button>
      </td>
    `;
    tableBody.appendChild(tr);
  });
}

function openCreate() {
  editingId = null;
  modalTitle.textContent = "Add Employee";
  formEl.reset();
  document.getElementById("field-departmentId").innerHTML = departmentOptions();
  modalEl.classList.add("open");
}

function openEdit(id) {
  const emp = employees.find((e) => e.id === id);
  if (!emp) return;
  editingId = id;
  modalTitle.textContent = "Edit Employee";
  document.getElementById("firstName").value = emp.firstName || "";
  document.getElementById("lastName").value = emp.lastName || "";
  document.getElementById("email").value = emp.email || "";
  document.getElementById("phone").value = emp.phone || "";
  document.getElementById("position").value = emp.position || "";
  document.getElementById("salary").value = emp.salary || "";
  document.getElementById("field-departmentId").innerHTML = departmentOptions(emp.departmentId);
  modalEl.classList.add("open");
}

function departmentOptions(selectedId) {
  let html = '<option value="">Select department</option>';
  departments.forEach(function (d) {
    const sel = (d.id == selectedId) ? "selected" : "";
    html += '<option value="' + d.id + '" ' + sel + '>' + escapeHtml(d.name) + '</option>';
  });
  return html;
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
    firstName: document.getElementById("firstName").value.trim(),
    lastName: document.getElementById("lastName").value.trim(),
    email: document.getElementById("email").value.trim(),
    phone: document.getElementById("phone").value.trim(),
    position: document.getElementById("position").value.trim(),
    salary: document.getElementById("salary").value ? parseFloat(document.getElementById("salary").value) : null,
    departmentId: document.getElementById("departmentId").value ? parseInt(document.getElementById("departmentId").value, 10) : null,
  };

  const submitBtn = formEl.querySelector('button[type="submit"]');
  const originalText = submitBtn.textContent;
  submitBtn.textContent = "Saving…";
  submitBtn.disabled = true;

  try {
    if (editingId) {
      await api("/employees/" + editingId, { method: "PUT", body: dto });
    } else {
      await api("/employees", { method: "POST", body: dto });
    }
    closeModal();
    await loadEmployees();
  } catch (err) {
    showAlert("formAlert", { type: "danger", message: err.message || "Save failed." });
  } finally {
    submitBtn.textContent = originalText;
    submitBtn.disabled = false;
  }
}

async function removeEmployee(id) {
  if (!confirm("Are you sure you want to delete this employee?")) return;
  try {
    await api("/employees/" + id, { method: "DELETE" });
    await loadEmployees();
  } catch (err) {
    pageAlert({ type: "danger", message: "Delete failed: " + err.message });
  }
}
