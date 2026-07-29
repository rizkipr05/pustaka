import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.5/firebase-app.js";
import {
  addDoc, collection, deleteDoc, doc, getDocs, getFirestore, query, updateDoc, where
} from "https://www.gstatic.com/firebasejs/10.12.5/firebase-firestore.js";
import { firebaseConfig } from "./firebase-config.js";

const configured = !firebaseConfig.apiKey.startsWith("GANTI_");
let db = null;
export let firebaseApp = null;

if (configured) {
  try {
    firebaseApp = initializeApp(firebaseConfig);
    db = getFirestore(firebaseApp);
  } catch (error) {
    console.error("Firebase gagal diinisialisasi:", error);
  }
}

export const isFirebaseReady = () => Boolean(db);

export async function getFavoriteIds(userId) {
  const snapshot = await getDocs(
    query(collection(db, "favorites"), where("userId", "==", userId))
  );
  return new Set(snapshot.docs.map(item => item.data().bookId));
}

export async function getFavorites(userId) {
  const snapshot = await getDocs(
    query(collection(db, "favorites"), where("userId", "==", userId))
  );
  return snapshot.docs.map(item => ({ ...item.data(), id: item.data().bookId }));
}

export async function toggleFavorite(book, userId) {
  const favoriteRef = collection(db, "favorites");
  const found = await getDocs(query(favoriteRef, where("userId", "==", userId)));
  const matching = found.docs.filter(item => item.data().bookId === book.id);
  if (matching.length) {
    await Promise.all(matching.map(item => deleteDoc(item.ref)));
    return false;
  }
  await addDoc(favoriteRef, {
    bookId: book.id, title: book.title, author: book.author, year: book.year,
    cover: book.cover, description: book.description, source: book.source,
    userId, createdAt: Date.now()
  });
  return true;
}

export async function getPersonalBooks(userId) {
  const booksQuery = userId
    ? query(collection(db, "books"), where("userId", "==", userId))
    : collection(db, "books");
  const snapshot = await getDocs(booksQuery);
  return snapshot.docs.map(item => ({ id: item.id, ...item.data() }));
}

export async function addPersonalBook(book, userId) {
  return addDoc(collection(db, "books"), {
    ...book, userId, source: "Koleksi pribadi", createdAt: Date.now()
  });
}

export async function deletePersonalBook(id) {
  return deleteDoc(doc(db, "books", id));
}

export async function updatePersonalBook(id, book) {
  return updateDoc(doc(db, "books", id), book);
}
