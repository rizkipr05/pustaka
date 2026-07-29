import { logout, observeAuth, updateUserName } from "./auth-service.js";
import { getPersonalBooks, isFirebaseReady } from "./firebase-service.js";
import { setupUserMenu } from "./user-menu.js";

const form = document.getElementById("profileForm");
const message = document.getElementById("profileMessage");
let currentUser = null;

function formatDate(value) {
  if (!value) return "—";
  return new Intl.DateTimeFormat("id-ID", {
    day: "numeric", month: "long", year: "numeric"
  }).format(new Date(value));
}

function renderUser(user) {
  const name = user.displayName || "Pembaca PustakaKu";
  document.getElementById("profileName").textContent = name;
  document.getElementById("profileEmail").textContent = user.email;
  document.getElementById("profileAvatar").textContent = name.charAt(0).toUpperCase();
  document.getElementById("displayNameInput").value = user.displayName || "";
  document.getElementById("emailInput").value = user.email;
  document.getElementById("userId").textContent = user.uid;
  document.getElementById("createdAt").textContent = formatDate(user.metadata.creationTime);
  document.getElementById("lastLogin").textContent = formatDate(user.metadata.lastSignInTime);
}

form.addEventListener("submit", async event => {
  event.preventDefault();
  const button = form.querySelector("button[type='submit']");
  button.disabled = true;
  button.textContent = "Menyimpan...";
  try {
    const user = await updateUserName(form.displayName.value.trim());
    renderUser(user);
    message.classList.remove("error");
    message.textContent = "Profil berhasil diperbarui.";
  } catch (error) {
    message.classList.add("error");
    message.textContent = "Profil gagal diperbarui.";
  } finally {
    button.disabled = false;
    button.textContent = "Simpan perubahan";
  }
});

if (!isFirebaseReady()) {
  message.textContent = "Konfigurasi Firebase belum tersedia.";
} else {
  observeAuth(async user => {
    if (!user) {
      window.location.replace("login.html");
      return;
    }
    currentUser = user;
    setupUserMenu(user, async () => {
      await logout();
      window.location.href = "login.html";
    });
    renderUser(user);
    try {
      const books = await getPersonalBooks(user.uid);
      document.getElementById("bookCount").textContent = books.length;
    } catch (error) {
      console.error("Jumlah buku gagal dimuat:", error);
    }
  });
}
