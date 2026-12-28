function makeCard(project) {
  const card = document.createElement("a");
  card.className = "project-card";
  card.href = `project.html?id=${encodeURIComponent(project.id)}`;
  card.setAttribute("aria-label", `${project.name} project`);
  card.innerHTML = `
    <div class="project-image" aria-hidden="true"></div>
    <div class="project-meta">
      <span class="project-name">${project.name}</span>
      <span class="project-more">more about this project...</span>
    </div>
  `;
  return card;
}

const graphicGrid = document.querySelector(".graphic-grid");
const digitalGrid = document.querySelector(".digital-grid");
const uiGrid = document.querySelector(".ui-grid");
const threeGrid = document.querySelector(".three-grid");

fetch("./projects.json")
  .then((response) => {
    if (!response.ok) throw new Error("Could not load projects.");
    return response.json();
  })
  .then((projects) => {
    if (graphicGrid) graphicGrid.append(...projects.filter((project) => project.category === "graphic").map(makeCard));
    if (digitalGrid) digitalGrid.append(...projects.filter((project) => project.category === "digital").map(makeCard));
    if (uiGrid) uiGrid.append(...projects.filter((project) => project.category === "ui").map((project) => {
      const card = makeCard(project);
      card.classList.add("light");
      return card;
    }));
    if (threeGrid) threeGrid.append(...projects.filter((project) => project.category === "3d").map(makeCard));
  })
  .catch((error) => {
    console.error(error);
  });

document.querySelectorAll("[data-scroll]").forEach((control) => {
  control.addEventListener("click", () => {
    const target = document.querySelector(control.dataset.scroll);
    if (target) target.scrollIntoView({ behavior: "smooth", block: "start" });
  });
});

document.querySelectorAll(".category").forEach((button) => {
  button.addEventListener("click", () => {
    document.querySelectorAll(".category").forEach((item) => item.classList.remove("current"));
    button.classList.add("current");
  });
});

fetch("/api/me", { credentials: "same-origin" })
  .then((response) => response.json())
  .then(({ user }) => {
    if (!user) return;
    const profile = document.querySelector(".topbar .profile-button");
    if (profile) profile.href = user.role === "admin" ? "admin.html" : "commissions.html";
  })
  .catch(() => {});
