import { fetchBooks as requestBooks } from "./api.js";
import {
  addPersonalBook, deletePersonalBook, getFavoriteIds, getFavorites, getPersonalBooks,
  isFirebaseReady, toggleFavorite
} from "./firebase-service.js";
import { logout, observeAuth } from "./auth-service.js";
import { setupUserMenu } from "./user-menu.js";
import {
  elements as el, renderBooks, setStatus, showDetail, showLoading, showToast
} from "./ui.js";

const state = {
  books: [], filteredBooks: [], favorites: new Set(), showingFavorites: false
};
let currentUser = null;

function findBook(id) {
  return [...state.books, ...state.filteredBooks].find(book => book.id === id);
}

function applyFilter() {
  const filter = el.yearFilter.value;
  state.filteredBooks = state.books.filter(book => {
    if (filter === "new") return Number(book.year) >= 2000;
    if (filter === "classic") return Number(book.year) < 2000;
    return true;
  });
  renderBooks(state.filteredBooks, state.favorites);
}

async function searchBooks(term = "") {
  showLoading();
  try {
    const jsonBooks = await requestBooks(term);
    let personalBooks = [];
    if (currentUser && isFirebaseReady()) {
      const keyword = term.trim().toLowerCase();
      const savedBooks = await getPersonalBooks(currentUser.uid);
      personalBooks = savedBooks.filter(book => {
        if (!keyword) return true;
        return [book.title, book.author, book.description, book.year]
          .some(value => String(value || "").toLowerCase().includes(keyword));
      });
    }
    state.books = [...personalBooks, ...jsonBooks];
    state.showingFavorites = false;
    el.favoritesButton.textContent = "♡ Favorit";
    el.title.textContent = term ? `Hasil “${term}”` : "Semua buku";
    applyFilter();
  } catch (error) {
    el.grid.innerHTML = "";
    setStatus("Data gagal dimuat. Periksa koneksi internet lalu coba kembali.", true);
    console.error(error);
  }
}

async function handleFavorite(book) {
  if (!book) return;
  if (!isFirebaseReady()) {
    return setStatus("Isi konfigurasi Firebase terlebih dahulu untuk menyimpan favorit.", true);
  }
  if (!currentUser) {
    return setStatus("Silakan login terlebih dahulu untuk menyimpan favorit.", true);
  }
  try {
    const saved = await toggleFavorite(book, currentUser.uid);
    saved ? state.favorites.add(book.id) : state.favorites.delete(book.id);
    setStatus(`“${book.title}” ${saved ? "disimpan ke" : "dihapus dari"} favorit.`);
    showToast(`“${book.title}” ${saved ? "disimpan ke" : "dihapus dari"} favorit.`);
    renderBooks(state.filteredBooks, state.favorites);
  } catch (error) {
    setStatus("Gagal menyimpan favorit. Periksa konfigurasi dan Firestore Rules.", true);
    console.error(error);
  }
}

async function showFavoriteBooks() {
  if (!isFirebaseReady()) {
    return setStatus("Isi konfigurasi Firebase terlebih dahulu untuk membuka favorit.", true);
  }
  if (!currentUser) return setStatus("Silakan login untuk membuka favorit.", true);
  try {
    state.filteredBooks = await getFavorites(currentUser.uid);
    state.showingFavorites = true;
    el.title.textContent = "Buku favorit";
    el.favoritesButton.textContent = "← Semua buku";
    renderBooks(state.filteredBooks, state.favorites);
  } catch (error) {
    setStatus("Favorit gagal dimuat.", true);
  }
}

el.searchForm.addEventListener("submit", event => {
  event.preventDefault();
  searchBooks(el.searchInput.value.trim());
});

document.querySelectorAll("[data-query]").forEach(button => {
  button.addEventListener("click", () => {
    el.searchInput.value = button.dataset.query;
    searchBooks(button.dataset.query);
  });
});

el.yearFilter.addEventListener("change", applyFilter);
el.favoritesButton.addEventListener("click", () => {
  state.showingFavorites ? searchBooks(el.searchInput.value.trim()) : showFavoriteBooks();
});

el.grid.addEventListener("click", async event => {
  const button = event.target.closest("[data-action]");
  if (!button) return;
  const book = findBook(button.dataset.id);
  if (button.dataset.action === "detail") showDetail(book, state.favorites.has(book.id));
  if (button.dataset.action === "favorite") await handleFavorite(book);
  if (button.dataset.action === "delete" && confirm(`Hapus “${book.title}” dari koleksi?`)) {
    try {
      await deletePersonalBook(book.id);
      showToast("Buku berhasil dihapus dari koleksi.");
      await searchBooks(el.searchInput.value.trim());
    } catch (error) {
      showToast("Buku gagal dihapus.", "error");
      console.error(error);
    }
  }
});

el.detailContent.addEventListener("click", async event => {
  const id = event.target.dataset.detailFavorite;
  if (id) {
    await handleFavorite(findBook(id));
    el.detailDialog.close();
  }
  const collectionId = event.target.dataset.saveCollection;
  if (collectionId) {
    if (!currentUser) return setStatus("Silakan login untuk menyimpan buku ke koleksi.", true);
    const book = findBook(collectionId);
    try {
      await addPersonalBook({
        title: book.title, author: book.author, year: book.year,
        cover: book.cover, description: book.description, apiBookId: book.id
      }, currentUser.uid);
      el.detailDialog.close();
      setStatus(`“${book.title}” berhasil disimpan. Buka Kelola Buku untuk melihatnya.`);
      showToast(`“${book.title}” berhasil disimpan ke koleksi.`);
      await searchBooks(el.searchInput.value.trim());
    } catch (error) {
      setStatus("Buku gagal disimpan ke koleksi. Periksa Firestore Rules.", true);
      showToast("Buku gagal disimpan ke koleksi.", "error");
      console.error(error);
    }
  }
});

document.querySelectorAll("[data-close]").forEach(button => {
  button.addEventListener("click", () => document.getElementById(button.dataset.close).close());
});

document.getElementById("themeButton").addEventListener("click", () => {
  document.body.classList.toggle("dark");
  localStorage.setItem("theme", document.body.classList.contains("dark") ? "dark" : "light");
});
if (localStorage.getItem("theme") === "dark") document.body.classList.add("dark");

let installPrompt;
window.addEventListener("beforeinstallprompt", event => {
  event.preventDefault();
  installPrompt = event;
  document.getElementById("installButton").hidden = false;
});
document.getElementById("installButton").addEventListener("click", async () => {
  if (installPrompt) await installPrompt.prompt();
});
if ("serviceWorker" in navigator) {
  window.addEventListener("load", async () => {
    const registration = await navigator.serviceWorker.register("./service-worker.js", {
      updateViaCache: "none"
    });
    registration.update();
  });
}

observeAuth(user => {
  const authLink = document.getElementById("authLink");
  if (!user) return;
  currentUser = user;
  authLink.hidden = true;
  setupUserMenu(user, async () => {
    await logout();
    window.location.reload();
  });
  getFavoriteIds(user.uid).then(ids => {
    state.favorites = ids;
    renderBooks(state.filteredBooks, state.favorites);
  }).catch(error => console.error("Favorit gagal dimuat:", error));
  searchBooks(el.searchInput.value.trim());
});

searchBooks();
