// public/scripts/pages/register.js

import { getAuth, createUserWithEmailAndPassword } from "firebase/auth";
import { getFirestore, doc, setDoc } from "firebase/firestore";
import { getStorage, ref, uploadBytes, getDownloadURL } from "firebase/storage";
import { app } from "../firebase/firebaseConfig.js";

const auth = getAuth(app);
const db = getFirestore(app);
const storage = getStorage(app);

// DOM Elements
const registerForm = document.getElementById("register-form");
const roleSelector = document.getElementById("role");
const profileImage = document.getElementById("profile-image");

// Register User
registerForm.addEventListener("submit", async (e) => {
  e.preventDefault();

  const name = registerForm.name.value.trim();
  const email = registerForm.email.value.trim();
  const password = registerForm.password.value;
  const role = roleSelector.value;
  const imageFile = profileImage?.files[0];

  if (!email || !password || !name || !role) {
    alert("All fields are required.");
    return;
  }

  try {
    const userCredential = await createUserWithEmailAndPassword(auth, email, password);
    const user = userCredential.user;

    let imageUrl = "";
    if (imageFile) {
      const imageRef = ref(storage, `profile_pictures/${user.uid}`);
      await uploadBytes(imageRef, imageFile);
      imageUrl = await getDownloadURL(imageRef);
    }

    await setDoc(doc(db, "users", user.uid), {
      uid: user.uid,
      name,
      email,
      role,
      profileImage: imageUrl,
      createdAt: new Date().toISOString(),
    });

    alert("Registration successful!");
    redirectToDashboard(role);
  } catch (error) {
    console.error("Registration Error:", error);
    alert(error.message);
  }
});

// Redirect to role-specific dashboard
function redirectToDashboard(role) {
  switch (role) {
    case "admin":
      window.location.href = "admin_dashboard.html";
      break;
    case "superadmin":
      window.location.href = "super_admin_dashboard.html";
      break;
    case "merchant":
      window.location.href = "merchant_dashboard.html";
      break;
    default:
      window.location.href = "index.html";
  }
}
// Ask for Notification permission and get FCM token
function requestNotificationPermission() {
  Notification.requestPermission().then((permission) => {
    if (permission === "granted") {
      // Fetch token only if permission granted
      getToken(messaging, {
        vapidKey: "<YOUR_PUBLIC_VAPID_KEY>"
      })
        .then((token) => {
          if (token) {
            console.log("FCM Token:", token);
            // Optionally store token in Firestore
          } else {
            console.warn("No registration token available.");
          }
        })
        .catch((err) => {
          console.error("An error occurred while retrieving token. ", err);
        });
    } else {
      console.warn("FCM permission denied by user.");
    }
  });
}
