# PustakaKu — Web App Data Buku

Project UAS Mobile Programming Lanjutan berupa Progressive Web App (PWA) dengan HTML,
CSS, JavaScript, Fetch API, file JSON lokal, dan Firebase Firestore.

## Fitur

- Pencarian buku dari file JSON lokal
- Filter berdasarkan tahun terbit
- Detail buku
- Favorit tersimpan di Firebase Firestore
- Simpan buku JSON langsung ke koleksi pribadi
- Buku yang ditambahkan melalui CRUD tampil di halaman awal pengguna
- Login, register, dan logout dengan Firebase Authentication
- Halaman profil dan edit nama pengguna
- CRUD lengkap koleksi buku pribadi
- Dark mode, loading indicator, error handling
- Mobile-friendly, installable, dan app shell tersedia secara offline

## Menjalankan project

Gunakan local server (membuka file langsung tidak mendukung JavaScript module/PWA):

```bash
python3 -m http.server 8000
```

Kemudian buka `http://localhost:8000`.

## Menghubungkan Firebase

1. Buat project di [Firebase Console](https://console.firebase.google.com/).
2. Tambahkan aplikasi Web pada Project Settings.
3. Aktifkan **Firestore Database**.
4. Salin konfigurasi Web App ke `js/firebase-config.js`.
5. Untuk demo UAS, buat rules Firestore yang mengizinkan baca/tulis. Untuk aplikasi
   produksi, gunakan Firebase Authentication dan rules yang membatasi akses pengguna.

Collection yang digunakan:

- `favorites`: menyimpan buku favorit dari data JSON.
- `books`: menyimpan buku yang ditambahkan pengguna.

Aktifkan juga **Authentication > Sign-in method > Email/Password** untuk halaman
login dan register. Halaman CRUD hanya dapat dibuka oleh pengguna yang sudah login.
Salin isi `firestore.rules` ke **Firestore Database > Rules**, lalu klik **Publish**.

## Data JSON

Sumber data:

```text
data/books.json
```

Data JSON yang digunakan: `id`, `title`, `author`, `year`, `category`,
`description`, dan `cover`. JavaScript membaca file tersebut menggunakan Fetch API,
kemudian melakukan pencarian berdasarkan judul, penulis, kategori, atau deskripsi.

## Struktur file

```text
index.html                    Halaman awal dan pencarian data JSON
login.html                    Halaman login
register.html                 Halaman pendaftaran akun
crud.html                     Halaman CRUD buku pribadi
profile.html                  Halaman profil pengguna
css/style.css                 Desain, responsive, dark mode, dan animasi
js/app.js                     Pengendali event dan alur aplikasi
js/api.js                     Fetch dan pengolahan file JSON lokal
js/auth-page.js               Form login dan register
js/auth-service.js            Firebase Authentication
js/crud.js                    Create, read, update, dan delete buku
js/profile.js                 Profil, statistik, dan edit nama
js/firebase-config.js         Konfigurasi Firebase milik pengguna
js/firebase-service.js        Operasi Firestore
js/ui.js                      Card, detail, loading, dan manipulasi DOM
js/utils.js                   Fungsi bantuan keamanan HTML
manifest.json                 Konfigurasi instalasi PWA
service-worker.js             Cache dan dukungan offline
icons/icon.svg                Ikon aplikasi
```
