const loginForm = document.getElementById("loginForm");
const emailInput = document.getElementById("email");
const passwordInput = document.getElementById("password");
const rememberMeCheckbox = document.getElementById("rememberMe");
const loginBtn = document.getElementById("loginBtn");
const spinner = document.getElementById("spinner");
const errorMessage = document.getElementById("errorMessage");

loginForm.addEventListener("submit", async (e) => {
    e.preventDefault();

    const email = emailInput.value.trim();
    const password = passwordInput.value.trim();
    const rememberMe = rememberMeCheckbox.checked;

    loginBtn.disabled = true;
    spinner.classList.remove("hidden");
    errorMessage.textContent = "";

    try {
        // ✅ Set persistence based on Remember Me
        const persistenceType = rememberMe
            ? firebase.auth.Auth.Persistence.LOCAL
            : firebase.auth.Auth.Persistence.SESSION;

        await auth.setPersistence(persistenceType);

        const userCredential = await auth.signInWithEmailAndPassword(email, password);
        const user = userCredential.user;

        const userDoc = await db.collection("users").doc(user.uid).get();
        if (!userDoc.exists) {
            throw new Error("User data not found. Contact support.");
        }

        const role = userDoc.data().role;
        redirectToDashboard(role);

    } catch (error) {
        console.error("Login failed:", error);
        errorMessage.textContent = "Login failed: " + error.message;
    } finally {
        loginBtn.disabled = false;
        spinner.classList.add("hidden");
    }
});

function redirectToDashboard(role) {
    if (role === "merchant") {
        window.location.href = "merchant_dashboard.html";
    } else if (role === "user") {
        window.location.href = "user_dashboard.html";
    } else if (role === "admin") {
        window.location.href = "admin_dashboard.html";
    } else if (role === "superadmin") {
        window.location.href = "super_admin_dashboard.html";
    } else {
        window.location.href = "index.html";
    }
}

// ✅ Persistent login handler
auth.onAuthStateChanged(async (user) => {
    if (user) {
        const userDoc = await db.collection("users").doc(user.uid).get();
        if (userDoc.exists) {
            redirectToDashboard(userDoc.data().role);
        }
    }
});
