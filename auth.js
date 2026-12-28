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

const loginForm = document.querySelector("#login-form");
if (loginForm) {
  loginForm.addEventListener("submit", async (event) => {
    event.preventDefault();
    const error = loginForm.querySelector(".auth-error");
    error.textContent = "";
    const data = Object.fromEntries(new FormData(loginForm));
    try {
      await api("/api/login", { method: "POST", body: JSON.stringify(data) });
      window.location.href = "commissions.html";
    } catch (failure) {
      error.textContent = failure.message;
    }
  });
}

const signupForm = document.querySelector("#signup-form");
if (signupForm) {
  signupForm.addEventListener("submit", async (event) => {
    event.preventDefault();
    const error = signupForm.querySelector(".auth-error");
    error.textContent = "";
    const data = Object.fromEntries(new FormData(signupForm));
    if (data.password !== data.confirm_password) {
      error.textContent = "Passwords do not match.";
      return;
    }
    try {
      await api("/api/signup", { method: "POST", body: JSON.stringify(data) });
      window.location.href = "commissions.html";
    } catch (failure) {
      error.textContent = failure.message;
    }
  });
}
