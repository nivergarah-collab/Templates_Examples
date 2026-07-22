document.addEventListener("DOMContentLoaded", () => {
  const loginForm = document.getElementById("loginForm");
  if (loginForm) {
    loginForm.addEventListener("submit", async (e) => {
      e.preventDefault();
      const data = Object.fromEntries(new FormData(loginForm));
      const res = await fetch("/api/sessions/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      const result = await res.json();
      if (result.status === "success") {
        window.location.href = result.payload.role === "admin" ? "/realtimeproducts" : "/products";
      } else {
        alert(result.message);
      }
    });
  }

  const registerForm = document.getElementById("registerForm");
  if (registerForm) {
    registerForm.addEventListener("submit", async (e) => {
      e.preventDefault();
      const data = Object.fromEntries(new FormData(registerForm));
      const res = await fetch("/api/sessions/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      const result = await res.json();
      if (result.status === "success") {
        window.location.href = "/products";
      } else {
        alert(result.message);
      }
    });
  }

  const forgotForm = document.getElementById("forgotPasswordForm");
  if (forgotForm) {
    forgotForm.addEventListener("submit", async (e) => {
      e.preventDefault();
      const data = Object.fromEntries(new FormData(forgotForm));
      const res = await fetch("/api/sessions/forgot-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      const result = await res.json();
      alert(result.message || result.error);
    });
  }

  const resetForm = document.getElementById("resetPasswordForm");
  if (resetForm) {
    resetForm.addEventListener("submit", async (e) => {
      e.preventDefault();
      const formData = new FormData(resetForm);
      const password = formData.get("password");
      const confirm = formData.get("confirmPassword");
      if (password !== confirm) {
        alert("Las contrasenas no coinciden");
        return;
      }
      const data = { token: formData.get("token"), password };
      const res = await fetch("/api/sessions/reset-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      const result = await res.json();
      if (result.status === "success") {
        alert("Contrasena actualizada. Redirigiendo al login...");
        window.location.href = "/login";
      } else {
        alert(result.message);
      }
    });
  }
});

async function logout() {
  await fetch("/api/sessions/logout", { method: "POST" });
  window.location.href = "/login";
}
