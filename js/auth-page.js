import { login, register } from "./auth-service.js";

const form = document.querySelector(".auth-form");
const message = document.getElementById("authMessage");
const submitButton = form.querySelector("button[type='submit']");

function readableError(error) {
  const messages = {
    "auth/email-already-in-use": "Email sudah terdaftar.",
    "auth/invalid-email": "Format email tidak valid.",
    "auth/invalid-credential": "Email atau password salah.",
    "auth/operation-not-allowed": "Login Email/Password belum diaktifkan di Firebase Console.",
    "auth/weak-password": "Password minimal 6 karakter.",
    "auth/too-many-requests": "Terlalu banyak percobaan. Coba lagi nanti."
  };
  return messages[error.code] || error.message || "Terjadi kesalahan.";
}

form.addEventListener("submit", async event => {
  event.preventDefault();
  message.textContent = "";
  submitButton.disabled = true;
  submitButton.textContent = "Memproses...";
  const data = Object.fromEntries(new FormData(form));
  try {
    if (form.dataset.mode === "register") {
      if (data.password !== data.confirmPassword) throw new Error("Konfirmasi password tidak sama.");
      await register(data.name, data.email, data.password);
    } else {
      await login(data.email, data.password);
    }
    window.location.href = "index.html";
  } catch (error) {
    message.textContent = readableError(error);
  } finally {
    submitButton.disabled = false;
    submitButton.textContent = form.dataset.mode === "register" ? "Daftar sekarang" : "Masuk";
  }
});
