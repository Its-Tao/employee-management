/* ==========================================================================
   Departments page – full CRUD
   ========================================================================== */

let departments = [];
let editingId = null;

const modalEl = document.getElementById("departmentModal");
const formEl = document.getElementById("departmentForm");
const tableBody = document.getElementById("departmentTableBody");
const emptyState = document.getElementById("emptyState");
const btnNew = document.getElementById("btnNewDepartment");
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
  loadDepartments();
});

async function loadDepartments() {
  try {
    departments = await api("/departments") || [];
    renderTable();
  } catch (err) {
    pageAlert({ type: "danger", message: "Failed to load departments: " + err.message });
  }
}

function renderTable() {
  tableBody.innerHTML = "";
  if (!departments || departments.length === 0) {
    emptyState.hidden = false;
    document.getElementById("departmentTable").hidden = true;
    return;
  }
  emptyState.hidden = true;
  document.getElementById("departmentTable").hidden = false;
  departments.forEach(function (d) {
    const tr = document.createElement("tr");
    tr.innerHTML = `
      <td><strong>${escapeHtml(d.name)}</strong></td>
      <td>${escapeHtml(d.description || "—")}</td>
      <td class="action-cell">
        <button class="btn btn-secondary btn-sm" onclick="openEdit(${d.id})" title="Edit">✏️ Edit</button>
        <button class="btn btn-danger-outline btn-sm" onclick="removeDepartment(${d.id})" title="Delete">🗑️ Delete</button>
      </td>
    `;
    tableBody.appendChild(tr);
  });
}

function openCreate() {
  editingId = null;
  modalTitle.textContent = "Add Department";
  formEl.reset();
  modalEl.classList.add("open");
}

function openEdit(id) {
  const d = departments.find((x) => x.id === id);
  if (!d) return;
  editingId = id;
  modalTitle.textContent = "Edit Department";
  document.getElementById("name").value = d.name || "";
  document.getElementById("description").value = d.description || "";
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
    name: document.getElementById("name").value.trim(),
    description: document.getElementById("description").value.trim(),
  };
  const submitBtn = formEl.querySelector('button[type="submit"]');
  const originalText = submitBtn.textContent;
  submitBtn.textContent = "Saving…";
  submitBtn.disabled = true;
  try {
    if (editingId) {
      await api("/departments/" + editingId, { method: "PUT", body: dto });
    } else {
      await api("/departments", { method: "POST", body: dto });
    }
    closeModal();
    await loadDepartments();
  } catch (err) {
    showAlert("formAlert", { type: "danger", message: err.message || "Save failed." });
  } finally {
    submitBtn.textContent = originalText;
    submitBtn.disabled = false;
  }
}

async function removeDepartment(id) {
  if (!confirm("Are you sure you want to delete this department?")) return;
  try {
    await api("/departments/" + id, { method: "DELETE" });
    await loadDepartments();
  } catch (err) {
    pageAlert({ type: "danger", message: "Delete failed: " + err.message });
  }
}
