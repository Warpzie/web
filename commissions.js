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

async function requireLogin() {
  try {
    const { user } = await api("/api/me");
    if (!user) {
      window.location.href = "login-choice.html";
      return null;
    }
    const profile = document.querySelector("#profile-link");
    if (profile && user.role === "admin") profile.href = "admin.html";
    return user;
  } catch {
    window.location.href = "login-choice.html";
    return null;
  }
}

const commissionForm = document.querySelector("#commission-form");
if (commissionForm) {
  requireLogin();
  commissionForm.addEventListener("submit", async (event) => {
    event.preventDefault();
    const error = commissionForm.querySelector(".auth-error");
    error.textContent = "";
    const data = Object.fromEntries(new FormData(commissionForm));
    try {
      await api("/api/commissions", { method: "POST", body: JSON.stringify(data) });
      window.location.href = "confirmation.html";
    } catch (failure) {
      error.textContent = failure.message;
    }
  });
}

const commissionList = document.querySelector(".commission-list");
if (commissionList) {
  requireLogin().then(async (user) => {
    if (!user) return;
    const { commissions } = await api("/api/commissions");
    commissionList.innerHTML = commissions.length
      ? commissions.map((commission) => `
          <article>
            <strong>${escapeHtml(commission.title)}</strong>
            <div><a href="new-commission.html">edit info</a><a href="project-files.html">project files</a><a href="progress.html">progress</a></div>
          </article>
        `).join("")
      : "<article><strong>NO COMMISSIONS</strong></article>";
  });
}

if (!commissionForm && !commissionList) {
  requireLogin();
}
