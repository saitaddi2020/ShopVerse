// public/scripts/firebase/authService.js

// ✅ Login user
async function loginUser(email, password) {
  return firebase.auth().signInWithEmailAndPassword(email, password);
}

// ✅ Logout user
function logoutUser() {
  firebase.auth().signOut()
    .then(() => {
      console.log("User signed out");
      window.location.href = "login.html";
    })
    .catch((error) => {
      console.error("Logout error:", error);
    });
}

// ✅ Expose globally
window.loginUser = loginUser;
window.logoutUser = logoutUser;
