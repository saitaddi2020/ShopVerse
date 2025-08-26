import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";
import { getAuth, onAuthStateChanged, signOut } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";
import { getFirestore, doc, getDoc } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";

// Your Firebase config
const firebaseConfig = {
  apiKey: "AIzaSyDgdObv5UhcMWUg4gyetjXLbrcE5CFXqqE",
  authDomain: "shopverse-91518.firebaseapp.com",
  projectId: "shopverse-91518",
  storageBucket: "shopverse-91518.appspot.com",
  messagingSenderId: "931189386894",
  appId: "1:931189386894:web:0efa4f236349809587a3df"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);

// Protect the page and display user data
onAuthStateChanged(auth, async (user) => {
  if (user) {
    // User is signed in, get their name from Firestore
    const userDocRef = doc(db, "users", user.uid);
    const userDoc = await getDoc(userDocRef);

    if (userDoc.exists()) {
      document.getElementById("userName").textContent = userDoc.data().name;
    }
  } else {
    // No user is signed in, redirect to login
    window.location.href = "login.html";
  }
});

// Handle logout
document.getElementById("logoutBtn").addEventListener("click", () => {
  signOut(auth).then(() => {
    window.location.href = "login.html";
  }).catch((error) => {
    console.error("Logout Error:", error);
  });
});