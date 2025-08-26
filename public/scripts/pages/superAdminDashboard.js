import { getAuth, onAuthStateChanged } from "firebase/auth";
import { doc, getDoc, getFirestore } from "firebase/firestore";
import { app } from "./firebaseConfig.js";

const auth = getAuth(app);
const db = getFirestore(app);

onAuthStateChanged(auth, async (user) => {
  if (user) {
    const userDoc = await getDoc(doc(db, "users", user.uid));
    const role = userDoc.data()?.role;

    // Hide or show menu based on role
    if (role === "admin") {
      document.getElementById("adminMenu").style.display = "block";
    } else if (role === "superadmin") {
      document.getElementById("superAdminMenu").style.display = "block";
    } else if (role === "merchant") {
      document.getElementById("merchantMenu").style.display = "block";
    }
  }
});
