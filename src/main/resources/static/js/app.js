/* ==========================================================================
   Employee Management – Shared frontend logic
   ========================================================================== */

const API_BASE = ""; // same origin as the Spring Boot app

const auth = {
  getToken() { return localStorage.getItem("jwt_token"); },
  setToken(t) { localStorage.setItem("jwt_token", t); },
  clear() { localStorage.removeItem("jwt_token"); localStorage.removeItem("jwt_user"); },
  isLoggedIn() { return !!this.getToken(); },
  getUser() { return localStorage.getItem("jwt_user") || ""; },
  setUser(u) { localStorage.setItem("jwt_user", u); },
};

async function api(path, { method = "GET", body, headers = {} } = {}) {
  const config = {
    method,
    headers: {
      "Accept": "application/json",
      ...headers,
    },
  };
  const token = auth.getToken();
  if (token) config.headers["Authorization"] = "Bearer " + token;
  if (body) {
    config.headers["Content-Type"] = "application/json";
    config.body = JSON.stringify(body);
  }
  const res = await fetch(API_BASE + path, config);

  if (res.status === 401 || res.status === 403) {
    auth.clear();
    if (window.location.pathname !== "/login") {
      window.location.href = "/login";
    }
    throw new Error("Unauthorized");
  }

  if (!res.ok) {
    let msg = res.statusText;
    try {
      const err = await res.json();
      msg = err.message || err.error || msg;
    } catch (_) {}
    throw new Error(msg || "Request failed");
  }

  if (res.status === 204) return null;
  return res.json();
}

// ---------- Helpers ----------

function showAlert(containerId, { type = "danger", message }) {
  const el = typeof containerId === "string" ? document.getElementById(containerId) : containerId;
  if (!el) return;
  el.className = "alert alert-" + type;
  el.textContent = message;
  el.hidden = false;
  setTimeout(() => { el.hidden = true; }, 5000);
}

function hideAlert(containerId) {
  const el = typeof containerId === "string" ? document.getElementById(containerId) : containerId;
  if (el) el.hidden = true;
}

function pageAlert({ type = "danger", message }) {
  const el = document.getElementById("pageAlert");
  if (!el) return;
  el.className = "alert alert-" + type;
  el.textContent = message;
  el.hidden = false;
  setTimeout(() => { el.hidden = true; }, 5000);
}

function escapeHtml(text) {
  if (text == null) return "";
  const div = document.createElement("div");
  div.textContent = text;
  return div.innerHTML;
}

function fmtMoney(v) {
  if (v == null) return "—";
  return new Intl.NumberFormat(undefined, { style: "currency", currency: "USD" }).format(v);
}

function renderBadge(role) {
  const cls = {
    ADMIN: "badge-admin",
    HR: "badge-hr",
    EMPLOYEE: "badge-employee",
  }[role] || "";
  return '<span class="badge ' + cls + '">' + escapeHtml(role) + "</span>";
}

// ---------- Navbar (static HTML in each page) ----------

document.addEventListener("DOMContentLoaded", function () {
  const userEl = document.getElementById("navUser");
  if (userEl) {
    userEl.textContent = auth.isLoggedIn() ? auth.getUser() : "Guest";
  }

  // Highlight the active nav link based on current path
  const currentPath = window.location.pathname;
  document.querySelectorAll(".nav-link").forEach(function (link) {
    link.classList.toggle("active", link.getAttribute("href") === currentPath);
  });

  // Global sign-out handler
  document.querySelectorAll("[data-signout]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      auth.clear();
      window.location.href = "/login";
    });
  });
});
