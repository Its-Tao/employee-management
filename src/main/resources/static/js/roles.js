/* ==========================================================================
   Roles page – full CRUD
   ========================================================================== */

let roles = [];
let editingId = null;

const modalEl = document.getElementById("roleModal");
const formEl = document.getElementById("roleForm");
const tableBody = document.getElementById("roleTableBody");
const emptyState = document.getElementById("emptyState");
const btnNew = document.getElementById("btnNewRole");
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
  loadRoles();
});

async function loadRoles() {
  try {
    roles = await api("/roles") || [];
    renderTable();
  } catch (err) {
    pageAlert({ type: "danger", message: "Failed to load roles: " + err.message });
  }
}

function renderTable() {
  tableBody.innerHTML = "";
  if (!roles || roles.length === 0) {
    emptyState.hidden = false;
    document.getElementById("roleTable").hidden = true;
    return;
  }
  emptyState.hidden = true;
  document.getElementById("roleTable").hidden = false;
  roles.forEach(function (r) {
    const tr = document.createElement("tr");
    tr.innerHTML = `
      <td><strong>${escapeHtml(r.name)}</strong></td>
      <td>${escapeHtml(r.description || "—")}</td>
      <td class="action-cell">
        <button class="btn btn-secondary btn-sm" onclick="openEdit(${r.id})" title="Edit">✏️ Edit</button>
        <button class="btn btn-danger-outline btn-sm" onclick="removeRole(${r.id})" title="Delete">🗑️ Delete</button>
      </td>
    `;
    tableBody.appendChild(tr);
  });
}

function openCreate() {
  editingId = null;
  modalTitle.textContent = "Add Role";
  formEl.reset();
  modalEl.classList.add("open");
}

function openEdit(id) {
  const r = roles.find((x) => x.id === id);
  if (!r) return;
  editingId = id;
  modalTitle.textContent = "Edit Role";
  document.getElementById("name").value = r.name || "";
  document.getElementById("description").value = r.description || "";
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
      await api("/roles/" + editingId, { method: "PUT", body: dto });
    } else {
      await api("/roles", { method: "POST", body: dto });
    }
    closeModal();
    await loadRoles();
  } catch (err) {
    showAlert("formAlert", { type: "danger", message: err.message || "Save failed." });
  } finally {
    submitBtn.textContent = originalText;
    submitBtn.disabled = false;
  }
}

async function removeRole(id) {
  if (!confirm("Are you sure you want to delete this role?")) return;
  try {
    await api("/roles/" + id, { method: "DELETE" });
    await loadRoles();
  } catch (err) {
    pageAlert({ type: "danger", message: "Delete failed: " + err.message });
  }
}
