import { observeAuth, logout } from "./auth-service.js";
import {
  addPersonalBook, deletePersonalBook, getPersonalBooks,
  isFirebaseReady, updatePersonalBook
} from "./firebase-service.js";
import { escapeHtml } from "./utils.js";
import { setupUserMenu } from "./user-menu.js";
import { showToast } from "./ui.js";

const grid = document.getElementById("crudGrid");
const message = document.getElementById("crudMessage");
const dialog = document.getElementById("bookFormDialog");
const form = document.getElementById("crudForm");
let currentUser = null;
let books = [];

function firebaseError(error, action = "memproses data") {
  console.error(`Gagal ${action}:`, error);
  const code = error?.code || "";
  if (code === "permission-denied") {
    return "Akses Firestore ditolak. Buka Firebase Console → Firestore Database → Rules, pasang rules project, lalu klik Publish.";
  }
  if (code === "failed-precondition") {
    return "Firestore Database belum aktif atau membutuhkan index. Buka Firebase Console → Firestore Database.";
  }
  if (code === "unavailable") {
    return "Firebase tidak dapat dijangkau. Periksa koneksi internet lalu coba lagi.";
  }
  if (code === "unauthenticated") {
    return "Sesi login telah berakhir. Silakan login kembali.";
  }
  return `Gagal ${action}${code ? ` (${code})` : ""}.`;
}

function setMessage(text, error = false) {
  message.textContent = text;
  message.classList.toggle("error", error);
}

function render() {
  if (!books.length) {
    grid.innerHTML = '<div class="empty-state"><h2>Belum ada buku</h2><p>Tekan “Tambah buku” untuk membuat data pertama.</p></div>';
    return;
  }
  grid.innerHTML = books.map(book => {
    const cover = book.cover
      ? `<img src="${escapeHtml(book.cover)}" alt="Sampul ${escapeHtml(book.title)}" onerror="this.remove()" />`
      : `<div class="cover-placeholder">${escapeHtml(book.title)}</div>`;
    return `<article class="book-card">
      <div class="cover-wrap">${cover}</div>
      <div class="book-body">
        <span class="book-meta">Koleksi pribadi · ${escapeHtml(book.year)}</span>
        <h3>${escapeHtml(book.title)}</h3>
        <p class="author">oleh ${escapeHtml(book.author)}</p>
        <div class="card-actions">
          <button class="text-button" data-action="edit" data-id="${book.id}">Edit</button>
          <button class="text-button delete-button" data-action="delete" data-id="${book.id}">Hapus</button>
        </div>
      </div>
    </article>`;
  }).join("");
}

async function loadBooks() {
  setMessage("Memuat data dari Firestore...");
  try {
    books = await getPersonalBooks(currentUser.uid);
    render();
    setMessage(`${books.length} buku tersimpan.`);
  } catch (error) {
    grid.innerHTML = "";
    setMessage(firebaseError(error, "memuat data"), true);
  }
}

function openForm(book = null) {
  if (!currentUser) {
    setMessage("Tunggu sampai akun selesai dimuat.", true);
    return;
  }
  form.reset();
  document.getElementById("crudFormTitle").textContent = book ? "Edit buku" : "Tambah buku";
  if (book) {
    for (const field of ["id", "title", "author", "year", "cover", "description"]) {
      form.elements[field].value = book[field] || "";
    }
  }
  dialog.showModal();
}

form.addEventListener("submit", async event => {
  event.preventDefault();
  if (!currentUser) return setMessage("Silakan login kembali.", true);
  const submitButton = form.querySelector("button[type='submit']");
  submitButton.disabled = true;
  submitButton.textContent = "Menyimpan...";
  const data = Object.fromEntries(new FormData(form));
  const id = data.id;
  delete data.id;
  try {
    if (id) await updatePersonalBook(id, data);
    else await addPersonalBook(data, currentUser.uid);
    dialog.close();
    setMessage(id ? "Buku berhasil diperbarui." : "Buku berhasil ditambahkan.");
    showToast(id ? "Data buku berhasil diperbarui." : "Buku berhasil ditambahkan.");
    await loadBooks();
  } catch (error) {
    setMessage(firebaseError(error, "menyimpan data"), true);
  } finally {
    submitButton.disabled = false;
    submitButton.textContent = "Simpan data";
  }
});

grid.addEventListener("click", async event => {
  const button = event.target.closest("[data-action]");
  if (!button) return;
  const book = books.find(item => item.id === button.dataset.id);
  if (button.dataset.action === "edit") openForm(book);
  if (button.dataset.action === "delete" && confirm(`Hapus “${book.title}”?`)) {
    try {
      button.disabled = true;
      await deletePersonalBook(book.id);
      showToast("Buku berhasil dihapus.");
      await loadBooks();
    } catch (error) {
      setMessage(firebaseError(error, "menghapus data"), true);
      button.disabled = false;
    }
  }
});

document.getElementById("addCrudButton").addEventListener("click", () => openForm());
document.getElementById("closeCrudDialog").addEventListener("click", () => dialog.close());
if (!isFirebaseReady()) {
  setMessage("Isi konfigurasi Firebase terlebih dahulu.", true);
} else {
  observeAuth(user => {
    if (!user) {
      window.location.replace("login.html");
      return;
    }
    currentUser = user;
    document.getElementById("addCrudButton").disabled = false;
    setupUserMenu(user, async () => {
      await logout();
      window.location.href = "login.html";
    });
    document.getElementById("userGreeting").textContent = `Halo, ${user.displayName || user.email}. Kelola data buku Anda di sini.`;
    loadBooks();
  });
}
