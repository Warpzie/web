async function loadSharedHeader() {
  const holder = document.querySelector("[data-shared-header]");
  if (!holder) return;

  const response = await fetch("./header.html");
  if (!response.ok) throw new Error("header not loaded");
  holder.innerHTML = await response.text();

  const currentPage = window.location.pathname.split("/").pop() || "index.html";
  const currentLink = holder.querySelector(`[data-page="${currentPage}"]`);
  if (currentLink) currentLink.classList.add("current");

  if (
    currentPage === "commissions.html"
    || currentPage === "admin.html"
    || currentPage === "new-commission.html"
    || currentPage === "project-files.html"
    || currentPage === "progress.html"
    || currentPage === "confirmation.html"
    || currentPage === "login-choice.html"
    || currentPage === "login.html"
    || currentPage === "create-account.html"
  ) {
    const commissionLink = holder.querySelector("[data-commissions]");
    if (commissionLink) commissionLink.classList.add("current");
  }

  if (currentPage === "project.html") {
    const portfolioLink = holder.querySelector('[data-page="index.html"]');
    if (portfolioLink) portfolioLink.classList.add("current");
  }

  try {
    const response = await fetch("/api/me", { credentials: "same-origin" });
    const { user } = await response.json();
    const profile = holder.querySelector("#shared-profile-link");
    if (profile) {
      profile.href = user
        ? user.role === "admin"
          ? "admin.html"
          : "commissions.html"
        : "login-choice.html";
    }
  } catch {

  }
}

loadSharedHeader();
