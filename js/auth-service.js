import {
  createUserWithEmailAndPassword, getAuth, onAuthStateChanged,
  signInWithEmailAndPassword, signOut, updateProfile
} from "https://www.gstatic.com/firebasejs/10.12.5/firebase-auth.js";
import { firebaseApp, isFirebaseReady } from "./firebase-service.js";

const auth = firebaseApp ? getAuth(firebaseApp) : null;

function requireFirebase() {
  if (!auth || !isFirebaseReady()) {
    throw new Error("Konfigurasi Firebase belum diisi.");
  }
}

export async function register(name, email, password) {
  requireFirebase();
  const credential = await createUserWithEmailAndPassword(auth, email, password);
  await updateProfile(credential.user, { displayName: name });
  return credential.user;
}

export async function login(email, password) {
  requireFirebase();
  return (await signInWithEmailAndPassword(auth, email, password)).user;
}

export async function logout() {
  requireFirebase();
  return signOut(auth);
}

export async function updateUserName(name) {
  requireFirebase();
  if (!auth.currentUser) throw new Error("Pengguna belum login.");
  await updateProfile(auth.currentUser, { displayName: name });
  return auth.currentUser;
}

export function observeAuth(callback) {
  if (!auth) {
    callback(null);
    return () => {};
  }
  return onAuthStateChanged(auth, callback);
}
