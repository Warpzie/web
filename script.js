function makeCard() {
  const card = document.createElement("a");
  card.className = "project-card";
  card.href = "#item";
  card.setAttribute("aria-label", "name");
  card.innerHTML = `
    <div class="project-image" aria-hidden="true"></div>
    <div class="project-meta">
      <span class="project-name">name</span>
      <span class="project-more">more about this project...</span>
    </div>
  `;
  return card;
}

document.querySelector(".graphic-grid").append(
  ...Array.from({ length: 6 }, () => makeCard())
);

document.querySelector(".digital-grid").append(makeCard());

document.querySelector(".ui-grid").append(
  ...Array.from({ length: 4 }, () => {
    const card = makeCard();
    card.classList.add("light");
    return card;
  })
);

document.querySelector(".three-grid").append(
  ...Array.from({ length: 4 }, () => makeCard())
);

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
    scaleCanvas();
  });
});

function scaleCanvas() {
  const page = document.querySelector(".portfolio-page");
  const scale = Math.min(1, window.innerWidth / 1920);
  document.documentElement.style.setProperty("--page-scale", scale);
  page.style.transform = `scale(${scale})`;
  page.style.left = "50%";
  page.style.marginLeft = "-960px";
  document.body.style.height = `${16932 * scale}px`;


  const rail = document.querySelector(".category-rail");
  if (rail) {
    rail.style.top = `${564 * scale}px`;
    rail.style.right = `${64 * scale}px`;
    rail.style.width = `${310 * scale}px`;
    rail.style.gap = `${9 * scale}px`;
    rail.querySelectorAll(".category").forEach((button) => {
      const current = button.classList.contains("current");
      button.style.minHeight = `${72 * scale}px`;
      button.style.padding = `${16 * scale}px ${8 * scale}px`;
      button.style.fontSize = `${(current ? 48 : 40) * scale}px`;
    });
  }
}

scaleCanvas();
window.addEventListener("resize", scaleCanvas);

const subnav = (commissions = false) => `
  <header class="subnav">
    <nav>
      <a href="#top">PORTFOLIO</a>
      <a href="#about">ABOUT ME</a>
      <a${commissions ? ' class="current"' : ""} href="#commissions">COMMISSIONS</a>
    </nav>
    <a class="profile-button" href="#login" aria-label="Open profile">
      <img src="./assets/e07766b41e961ebc.svg" alt="">
    </a>
  </header>
`;

const routes = {
  "#admin": `
    <main class="subpage form-page admin-page">
      ${subnav(true)}
      <h1>ADMIN VIEW</h1>
      <section class="admin-users"><h2>USERS</h2><div class="admin-users-list"></div></section>
      <section class="admin-commissions"><h2>COMMISSIONS</h2><div class="admin-commissions-list"></div></section>
      <button class="pill" id="logout-button" type="button">LOG OUT</button>
    </main>`,
  "#about": `
    <main class="subpage about-page">
      ${subnav()}
      <div class="about-layout">
        <div class="about-copy">
          <h1>hi!</h1>
          <p>My name is Alex Trunkvalter and I’m 19 years old. I’m a graphic designer and an aspiring UI designer. I study IT in Kysucke Nove Mesto. Lorem ipsum dolor sit amet consectetur. Lectus ipsum suspendisse convallis turpis turpis vitae ultricies malesuada vestibulum. Aliquet turpis blandit diam eget suscipit tortor risus nisl eget. Consequat a pulvinar integer mollis egestas vulputate feugiat. Enim viverra sit vehicula adipiscing diam massa suscipit amet elit.</p>
          <h2>MY EXPERIENCE</h2>
          <a href="#top">my cv -></a>
          <h3>TIMELINE</h3>
          ${["2024", "2025", "2026"].map((year) => `<section class="timeline-year"><h4>${year}</h4><p>Project 1 short description link to view -></p><p>Project 2 short description link to view -></p><p>Project 3 short description link to view -></p><p>Zenit short description</p></section>`).join("")}
          <section class="find-me"><h2>FIND ME</h2><h3>SOCIAL MEDIA</h3><p>@warpzie_works &nbsp;&nbsp; Alex Trunkvalter &nbsp;&nbsp; Warpzie</p><h3>CONTACTS</h3><p>+421 915 606 980 &nbsp;&nbsp; atrunkvalter@gmail.com</p></section>
        </div>
        <img class="about-art" src="./assets/28bf7a9c0d972aa6.png" alt="">
      </div>
    </main>`,
  "#item": `
    <main class="subpage item-page">
      ${subnav()}
      <a class="back-link" href="#top">&lt;</a>
      <section class="item-layout"><div><h1>name</h1><p>more about this project...</p></div><div class="item-image"></div></section>
    </main>`,
  "#commissions": `
    <main class="subpage commissions-page">
      ${subnav(true)}
      <h1>MY COMMISSIONS</h1>
      <a class="pill" href="#new-commission">CREATE COMMISSION +</a>
      <div class="commission-list">
        ${[0, 1].map(() => `<article><strong>PROJECT NAME</strong><div><a href="#new-commission">edit info</a><a href="#project-files">project files</a><a href="#progress">progress</a></div></article>`).join("")}
      </div>
    </main>`,
  "#commissions-login": `
    <main class="subpage login-choice-page">
      ${subnav(true)}
      <div class="choice-copy">
        <div><p>Login to manage your commissions</p><a class="pill" href="#login">LOGIN</a></div>
        <p class="or">OR</p>
        <div><p>Create an account to make a new commission</p><a class="pill" href="#create-account">CREATE ACCOUNT</a></div>
      </div>
    </main>`,
  "#login": `
    <main class="subpage login-page">
      <a class="back-link" href="#commissions-login">&lt;</a>
      <form class="login-card" id="login-form"><h1>LOGIN</h1><input name="email" aria-label="Email" placeholder="email" type="email" required><input name="password" aria-label="Password" placeholder="password" type="password" required><label><input type="checkbox"> remember me</label><button class="pill" type="submit">LOGIN</button><a href="#create-account">no account yet? create here</a><p class="auth-error" aria-live="polite"></p></form>
    </main>`,
  "#create-account": `
    <main class="subpage login-page">
      <a class="back-link" href="#login">&lt;</a>
      <form class="login-card create-card" id="signup-form"><h1>CREATE ACCOUNT</h1><input name="name" placeholder="name" type="text" required><input name="email" placeholder="email" type="email" required><input name="password" placeholder="password" type="password" minlength="8" required><input name="confirm_password" placeholder="confirm password" type="password" minlength="8" required><button class="pill" type="submit">CREATE ACCOUNT</button><p class="auth-error" aria-live="polite"></p></form>
    </main>`,
  "#new-commission": `
    <main class="subpage form-page">${subnav(true)}<a class="back-link" href="#commissions">&lt;</a><form class="commission-form" id="commission-form"><h1>NEW COMMISSION</h1><div class="form-grid">
      <section><h2>PROJECT INFORMATION</h2><input name="title" placeholder="PROJECT NAME" required><input name="project_type" placeholder="TYPE"><input name="deadline" placeholder="DEADLINE"><input name="budget" placeholder="BUDGET"></section>
      <section><h2>FILE REQUIREMENTS</h2><input name="requirements" placeholder="FILE REQUIREMENTS"><input placeholder="DIMENSIONS"></section>
      <section><h2>YOUR FILES</h2><input placeholder="FILE"><input placeholder="FILE"><input placeholder="FILE"></section>
      <section><h2>YOUR IDEAS</h2><textarea name="notes" placeholder="YOUR IDEAS"></textarea><textarea placeholder="NOTES"></textarea></section>
    </div><button class="pill" type="submit">CREATE COMMISSION</button><p class="auth-error" aria-live="polite"></p></form></main>`,
  "#project-files": `
    <main class="subpage form-page">${subnav(true)}<a class="back-link" href="#commissions">&lt;</a><section class="commission-form"><h1>PROJECT NAME</h1><div class="files-layout"><div><h2>VERSIONS</h2>${["title", "title", "title"].map(() => '<article class="version-card"><h3>title</h3><div></div></article>').join("")}</div><p>changes since last version: kfdga kfhd hafdskfadsgfka haksgfdgk</p></div></section></main>`,
  "#progress": `
    <main class="subpage form-page">${subnav(true)}<a class="back-link" href="#commissions">&lt;</a><section class="commission-form"><h1>PROJECT NAME</h1></section></main>`,
  "#confirmation": `
    <main class="subpage form-page">${subnav(true)}<a class="back-link" href="#commissions">&lt;</a><section class="confirmation-box">Your commission has been created! I will reach out to confirm and discuss pricing</section></main>`,
};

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

function bindAuthForms(holder) {
  const login = holder.querySelector("#login-form");
  if (login) {
    login.addEventListener("submit", async (event) => {
      event.preventDefault();
      const error = login.querySelector(".auth-error");
      error.textContent = "";
      const data = Object.fromEntries(new FormData(login));
      try {
        await api("/api/login", { method: "POST", body: JSON.stringify(data) });
        window.location.hash = "#commissions";
      } catch (failure) {
        error.textContent = failure.message;
      }
    });
  }

  const signup = holder.querySelector("#signup-form");
  if (signup) {
    signup.addEventListener("submit", async (event) => {
      event.preventDefault();
      const error = signup.querySelector(".auth-error");
      error.textContent = "";
      const data = Object.fromEntries(new FormData(signup));
      if (data.password !== data.confirm_password) {
        error.textContent = "Passwords do not match.";
        return;
      }
      try {
        await api("/api/signup", { method: "POST", body: JSON.stringify(data) });
        window.location.hash = "#commissions";
      } catch (failure) {
        error.textContent = failure.message;
      }
    });
  }

  const commission = holder.querySelector("#commission-form");
  if (commission) {
    commission.addEventListener("submit", async (event) => {
      event.preventDefault();
      const error = commission.querySelector(".auth-error");
      error.textContent = "";
      const data = Object.fromEntries(new FormData(commission));
      try {
        await api("/api/commissions", { method: "POST", body: JSON.stringify(data) });
        window.location.hash = "#confirmation";
      } catch (failure) {
        error.textContent = failure.message;
      }
    });
  }
}

async function bindProtectedRoutes(holder) {
  const protectedHashes = ["#commissions", "#new-commission", "#project-files", "#progress", "#confirmation", "#admin"];
  if (!protectedHashes.includes(window.location.hash)) return;

  try {
    const { user } = await api("/api/me");
    if (!user) {
      window.location.hash = "#commissions-login";
      return;
    }

    document.querySelectorAll(".profile-button").forEach((link) => {
      if (user.role === "admin") link.setAttribute("href", "#admin");
    });

    if (window.location.hash === "#commissions") {
      const { commissions } = await api("/api/commissions");
      const list = holder.querySelector(".commission-list");
      if (list) {
        list.innerHTML = commissions.length
          ? commissions.map((commission) => `
              <article>
                <strong>${escapeHtml(commission.title)}</strong>
                <div><a href="#new-commission">edit info</a><a href="#project-files">project files</a><a href="#progress">progress</a></div>
              </article>
            `).join("")
          : '<article><strong>NO COMMISSIONS</strong></article>';
      }
    }

    if (window.location.hash === "#admin") {
      if (user.role !== "admin") {
        window.location.hash = "#commissions";
        return;
      }
      const data = await api("/api/admin/data");
      const usersList = holder.querySelector(".admin-users-list");
      const commissionsList = holder.querySelector(".admin-commissions-list");
      if (usersList) {
        usersList.innerHTML = data.users.map((item) => `
          <article><strong>${escapeHtml(item.name)}</strong><span>${escapeHtml(item.email)}</span><span>${escapeHtml(item.role)}</span></article>
        `).join("");
      }
      if (commissionsList) {
        commissionsList.innerHTML = data.commissions.length
          ? data.commissions.map((item) => `
              <article>
                <strong>${escapeHtml(item.title)}</strong>
                <span>${escapeHtml(item.user_name)} — ${escapeHtml(item.user_email)}</span>
                <span>${escapeHtml(item.status)}</span>
              </article>
            `).join("")
          : "<article><strong>NO COMMISSIONS</strong></article>";
      }
      const logout = holder.querySelector("#logout-button");
      if (logout) {
        logout.addEventListener("click", async () => {
          await api("/api/logout", { method: "POST", body: "{}" });
          window.location.hash = "#commissions-login";
        });
      }
    }
  } catch {
    window.location.hash = "#commissions-login";
  }
}

function escapeHtml(value) {
  const element = document.createElement("span");
  element.textContent = value;
  return element.innerHTML;
}

function renderRoute() {
  const hash = window.location.hash || "#top";
  const portfolio = document.querySelector(".portfolio-page");
  const old = document.querySelector(".route-page");
  const rail = document.querySelector(".category-rail");
  const topbar = document.querySelector(".topbar");
  if (old) old.remove();

  if (hash === "#top") {
    portfolio.hidden = false;
    document.body.classList.remove("subpage-active");
    if (rail) rail.hidden = false;
    if (topbar) topbar.hidden = false;
    topbar.style.display = "";
    window.scrollTo(0, 0);
    return;
  }

  portfolio.hidden = true;
  document.body.classList.add("subpage-active");
  if (rail) rail.hidden = true;
  if (topbar) topbar.hidden = true;
  topbar.style.display = "none";
  const holder = document.createElement("div");
  holder.className = "route-page";
  holder.innerHTML = routes[hash] || routes["#about"];
  document.body.appendChild(holder);
  window.scrollTo(0, 0);

  bindAuthForms(holder);
  bindProtectedRoutes(holder);
}

window.addEventListener("hashchange", renderRoute);
const categoryRail = document.querySelector(".category-rail");
if (categoryRail) document.body.appendChild(categoryRail);
const topbar = document.querySelector(".topbar");
if (topbar) document.body.appendChild(topbar);
renderRoute();
