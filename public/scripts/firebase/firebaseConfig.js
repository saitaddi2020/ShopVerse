// ✅ Your Firebase Config
const firebaseConfig = {
    apiKey: "AIzaSyDgdObv5UhcMWUg4gyetjXLbrcE5CFXqqE",
    authDomain: "shopverse-91518.firebaseapp.com",
    projectId: "shopverse-91518",
    storageBucket: "shopverse-91518.appspot.com",
    messagingSenderId: "931189386894",
    appId: "1:931189386894:web:0efa4f236349809587a3df"
};

// ✅ Initialize Firebase
firebase.initializeApp(firebaseConfig);

// ✅ Services
const auth = firebase.auth();
const db = firebase.firestore();
const storage = firebase.storage();

// ✅ Make available globally
window.auth = auth;
window.db = db;
window.storage = storage;
