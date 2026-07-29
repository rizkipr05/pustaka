const JSON_URL = "./data/books.json?v=13";
const CATEGORY_COVERS = {
  "Teknologi": "./assets/covers/teknologi.svg",
  "Novel": "./assets/covers/novel.svg",
  "Sejarah": "./assets/covers/sejarah.svg",
  "Pendidikan": "./assets/covers/pendidikan.svg",
  "Pengembangan Diri": "./assets/covers/pengembangan-diri.svg",
  "Manajemen": "./assets/covers/manajemen.svg"
};

export async function fetchBooks(searchTerm = "") {
  const response = await fetch(JSON_URL, { cache: "no-store" });
  if (!response.ok) throw new Error(`File JSON HTTP ${response.status}`);

  const json = await response.json();
  const keyword = searchTerm.trim().toLowerCase();

  return json.books
    .filter(book => {
      if (!keyword) return true;
      return [book.title, book.author, book.category, book.description]
        .some(value => String(value).toLowerCase().includes(keyword));
    })
    .map(book => ({
      ...book,
      cover: book.cover || CATEGORY_COVERS[book.category] || "./assets/covers/pendidikan.svg",
      source: "Data JSON Lokal"
    }));
}
