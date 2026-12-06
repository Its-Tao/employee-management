/* ==========================================================================
   Dashboard page
   ========================================================================== */

document.addEventListener("DOMContentLoaded", async function () {
  async function loadStat(path, id) {
    try {
      const data = await api(path);
      const count = Array.isArray(data) ? data.length : (data.totalElements != null ? data.totalElements : 0);
      document.getElementById(id).textContent = count;
    } catch (err) {
      document.getElementById(id).textContent = "–";
    }
  }

  await loadStat("/employees", "stat-employees");
  await loadStat("/departments", "stat-departments");
  await loadStat("/salaries", "stat-salaries");
  await loadStat("/users", "stat-users");
});
