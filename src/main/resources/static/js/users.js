/* ==========================================================================
   Users page – full CRUD (ADMIN only)
   ========================================================================== */

let users = [];
let employees = [];
let roles = [];
let editingId = null;

const modalEl = document.getElementById("userModal");
const formEl = document.getElementById("userForm");
const tableBody = document.getElementById("userTableBody");
const emptyState = document.getElementById("emptyState");
const btnNew = document.getElementById("btnNewUser");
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
  loadUsers();
});

async function loadUsers() {
  try {
    users = await api("/users") || [];
    renderTable();
  } catch (err) {
    pageAlert({ type: "danger", message: "Failed to load users: " + err.message });
  }
}

async function loadDropdowns() {
  try {
    employees = await api("/employees") || [];
  } catch (_) { employees = []; }
  try {
    roles = await api("/roles") || [];
  } catch (_) { roles = []; }
}

function renderTable() {
  tableBody.innerHTML = "";
  if (!users || users.length === 0) {
    emptyState.hidden = false;
    document.getElementById("userTable").hidden = true;
    return;
  }
  emptyState.hidden = true;
  document.getElementById("userTable").hidden = false;
  users.forEach(function (u) {
    const tr = document.createElement("tr");
    tr.innerHTML = `
      <td><strong>${escapeHtml(u.username)}</strong></td>
      <td>${escapeHtml(u.email)}</td>
      <td>${renderBadge(u.roleName || "—")}</td>
      <td class="action-cell">
        <button class="btn btn-secondary btn-sm" onclick="openEdit(${u.id})" title="Edit">✏️ Edit</button>
        <button class="btn btn-danger-outline btn-sm" onclick="removeUser(${u.id})" title="Delete">🗑️ Delete</button>
      </td>
    `;
    tableBody.appendChild(tr);
  });
}

function selectOptions(items, valueKey, labelKey, selectedId) {
  let html = '<option value="">None</option>';
  items.forEach(function (it) {
    const sel = (it[valueKey] == selectedId) ? "selected" : "";
    html += '<option value="' + it[valueKey] + '" ' + sel + '>' + escapeHtml(it[labelKey]) + '</option>';
  });
  return html;
}

function openCreate() {
  editingId = null;
  modalTitle.textContent = "Add User";
  formEl.reset();
  document.getElementById("employeeId").innerHTML = selectOptions(employees, "id", "firstName", "");
  document.getElementById("roleId").innerHTML = selectOptions(roles, "id", "name", "");
  modalEl.classList.add("open");
}

async function openEdit(id) {
  const u = users.find((x) => x.id === id);
  if (!u) return;
  await loadDropdowns();
  editingId = id;
  modalTitle.textContent = "Edit User";
  document.getElementById("username").value = u.username || "";
  document.getElementById("email").value = u.email || "";
  document.getElementById("password").value = "";
  document.getElementById("employeeId").innerHTML = selectOptions(employees, "id", "firstName", u.employeeId || "");
  document.getElementById("roleId").innerHTML = selectOptions(roles, "id", "name", u.roleId || "");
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
    username: document.getElementById("username").value.trim(),
    password: document.getElementById("password").value.trim(),
    email: document.getElementById("email").value.trim(),
    employeeId: document.getElementById("employeeId").value ? parseInt(document.getElementById("employeeId").value, 10) : null,
    roleId: document.getElementById("roleId").value ? parseInt(document.getElementById("roleId").value, 10) : null,
  };
  const submitBtn = formEl.querySelector('button[type="submit"]');
  const originalText = submitBtn.textContent;
  submitBtn.textContent = "Saving…";
  submitBtn.disabled = true;
  try {
    if (editingId) {
      await api("/users/" + editingId, { method: "PUT", body: dto });
    } else {
      await api("/users", { method: "POST", body: dto });
    }
    closeModal();
    await loadUsers();
  } catch (err) {
    showAlert("formAlert", { type: "danger", message: err.message || "Save failed." });
  } finally {
    submitBtn.textContent = originalText;
    submitBtn.disabled = false;
  }
}

async function removeUser(id) {
  if (!confirm("Are you sure you want to delete this user?")) return;
  try {
    await api("/users/" + id, { method: "DELETE" });
    await loadUsers();
  } catch (err) {
    pageAlert({ type: "danger", message: "Delete failed: " + err.message });
  }
}
