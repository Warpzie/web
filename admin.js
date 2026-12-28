async function api(path, options = {}) {
  const response = await fetch(path, {
    credentials: "same-origin",
    headers: { "Content-Type": "application/json", ...(options.headers || {}) },
    ...options,
  });
  const payload = await response.json();
  if (!response.ok) throw new Error(payload.error || "Request failed.");
  return payload;
}

function escapeHtml(value) {
  const element = document.createElement("span");
  element.textContent = value;
  return element.innerHTML;
}

async function loadAdmin() {
  try {
    const { user } = await api("/api/me");
    if (!user) {
      window.location.href = "login-choice.html";
      return;
    }
    if (user.role !== "admin") {
      window.location.href = "commissions.html";
      return;
    }

    const data = await api("/api/admin/data");
    const usersList = document.querySelector(".admin-users-list");
    const commissionsList = document.querySelector(".admin-commissions-list");

    usersList.innerHTML = data.users.map((item) => `
      <article><strong>${escapeHtml(item.name)}</strong><span>${escapeHtml(item.email)}</span><span>${escapeHtml(item.role)}</span></article>
    `).join("");

    commissionsList.innerHTML = data.commissions.length
      ? data.commissions.map((item) => `
          <article>
            <strong>${escapeHtml(item.title)}</strong>
            <span>${escapeHtml(item.user_name)} - ${escapeHtml(item.user_email)}</span>
            <span>${escapeHtml(item.status)}</span>
          </article>
        `).join("")
      : "<article><strong>NO COMMISSIONS</strong></article>";
  } catch {
    window.location.href = "login-choice.html";
  }
}

document.querySelector("#logout-button").addEventListener("click", async () => {
  await api("/api/logout", { method: "POST", body: "{}" });
  window.location.href = "login-choice.html";
});

loadAdmin();
