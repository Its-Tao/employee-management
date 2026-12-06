/* ==========================================================================
   Login page
   ========================================================================== */

document.addEventListener("DOMContentLoaded", function () {
  const form = document.getElementById("loginForm");
  const alertContainer = document.getElementById("alert-container");

  if (!form) return;

  form.addEventListener("submit", async function (e) {
    e.preventDefault();
    hideAlert(alertContainer);

    const username = document.getElementById("username").value.trim();
    const password = document.getElementById("password").value;

    const submitBtn = form.querySelector('button[type="submit"]');
    const originalText = submitBtn.textContent;
    submitBtn.textContent = "Signing in…";
    submitBtn.disabled = true;

    try {
      const data = await api("/auth/login", {
        method: "POST",
        body: { username, password },
      });

      auth.setToken(data.token);
      auth.setUser(data.username);

      window.location.href = "/dashboard";
    } catch (err) {
      showAlert(alertContainer, {
        type: "danger",
        message: err.message || "Invalid username or password. Please try again.",
      });
    } finally {
      submitBtn.textContent = originalText;
      submitBtn.disabled = false;
    }
  });
});
