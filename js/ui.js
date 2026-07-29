import { escapeHtml } from "./utils.js";

export const elements = {
  grid: document.getElementById("bookGrid"),
  status: document.getElementById("statusMessage"),
  title: document.getElementById("resultTitle"),
  info: document.getElementById("resultInfo"),
  searchForm: document.getElementById("searchForm"),
  searchInput: document.getElementById("searchInput"),
  yearFilter: document.getElementById("yearFilter"),
  detailDialog: document.getElementById("detailDialog"),
  detailContent: document.getElementById("detailContent"),
  favoritesButton: document.getElementById("showFavoritesButton")
};

export function setStatus(message, error = false) {
  elements.status.textContent = message;
  elements.status.classList.toggle("error", error);
}

export function showToast(message, type = "success") {
  let container = document.getElementById("toastContainer");
  if (!container) {
    container = document.createElement("div");
    container.id = "toastContainer";
    container.className = "toast-container";
    container.setAttribute("aria-live", "polite");
    document.body.appendChild(container);
  }

  const toast = document.createElement("div");
  toast.className = `toast ${type}`;
  toast.innerHTML = `<span class="toast-icon">${type === "success" ? "✓" : "!"}</span><div><strong>${type === "success" ? "Berhasil" : "Gagal"}</strong><p></p></div><button aria-label="Tutup">×</button>`;
  toast.querySelector("p").textContent = message;
  toast.querySelector("button").addEventListener("click", () => toast.remove());
  container.appendChild(toast);

  requestAnimationFrame(() => toast.classList.add("show"));
  window.setTimeout(() => {
    toast.classList.remove("show");
    window.setTimeout(() => toast.remove(), 250);
  }, 3500);
}

export function showLoading() {
  setStatus("Membaca data buku dari file JSON...");
  elements.grid.innerHTML = Array.from(
    { length: 8 }, () => '<div class="book-card skeleton"></div>'
  ).join("");
}

export function renderBooks(books, favorites) {
  elements.info.textContent = `${books.length} buku ditampilkan`;
  setStatus(books.length ? "" : "Tidak ada buku yang sesuai.");
  elements.grid.innerHTML = books.map(book => {
    const id = escapeHtml(book.id);
    const favorite = favorites.has(book.id);
    const placeholder = `<div class="cover-placeholder">${escapeHtml(book.title)}</div>`;
    const cover = book.cover
      ? `${placeholder}<img src="${escapeHtml(book.cover)}" alt="Sampul ${escapeHtml(book.title)}" loading="lazy" onerror="this.remove()" />`
      : placeholder;
    return `<article class="book-card">
      <div class="cover-wrap">${cover}
        <button class="favorite-button ${favorite ? "active" : ""}" data-action="favorite" data-id="${id}" aria-label="Favorit">${favorite ? "♥" : "♡"}</button>
      </div>
      <div class="book-body">
        <span class="book-meta">${escapeHtml(book.source)} · ${escapeHtml(book.year)}</span>
        <h3>${escapeHtml(book.title)}</h3>
        <p class="author">oleh ${escapeHtml(book.author)}</p>
        <div class="card-actions">
          <button class="text-button" data-action="detail" data-id="${id}">Lihat detail →</button>
          ${book.source === "Koleksi pribadi" ? `<button class="text-button delete-button" data-action="delete" data-id="${id}">Hapus</button>` : ""}
        </div>
      </div>
    </article>`;
  }).join("");
}

export function showDetail(book, favorite) {
  const cover = book.cover
    ? `<img src="${escapeHtml(book.cover)}" alt="Sampul buku" />`
    : "";
  elements.detailContent.innerHTML = `<div class="detail-layout">${cover}<div>
    <p class="eyebrow">${escapeHtml(book.source)} · ${escapeHtml(book.year)}</p>
    <h2>${escapeHtml(book.title)}</h2>
    <strong>${escapeHtml(book.author)}</strong>
    <p>${escapeHtml(book.description)}</p>
    <div class="detail-actions">
      <button class="secondary-button" data-detail-favorite="${escapeHtml(book.id)}">${favorite ? "Hapus dari favorit" : "♡ Simpan favorit"}</button>
      <button class="primary-button" data-save-collection="${escapeHtml(book.id)}">＋ Simpan ke koleksi</button>
    </div>
  </div></div>`;
  elements.detailDialog.showModal();
}
