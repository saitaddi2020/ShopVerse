import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";
import { getMessaging, getToken, onMessage } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-messaging.js";

// Your Firebase config (replace if different)
const firebaseConfig = {
  apiKey: "AIzaSyDgdObv5UhcMWUg4gyetjXLbrcE5CFXqqE",
  authDomain: "shopverse-91518.firebaseapp.com",
  projectId: "shopverse-91518",
  storageBucket: "shopverse-91518.appspot.com", // fixed storage bucket URL
  messagingSenderId: "931189386894",
  appId: "1:931189386894:web:0efa4f236349809587a3df"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const messaging = getMessaging(app);

// Request Notification Permission
Notification.requestPermission().then((permission) => {
  if (permission === "granted") {
    console.log("Notification permission granted.");

    // Get device token
    getToken(messaging, {
      vapidKey: "BE_C5xgHuWIsICMztPaeWImJzDn3b3VRPUZMdhvj_qh1KgEM-0vMTlyFWgtmdibpJhexT12lmKF85ndFErm8c6E" // Replace with your actual key from Firebase
    }).then((token) => {
      console.log("FCM Token:", token);

      // Call the Firebase Function to subscribe to topic
      fetch("https://us-central1-shopverse-91518.cloudfunctions.net/subscribeToOffersTopic", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({ data: { token } })
      })
        .then((res) => res.json())
        .then((data) => console.log(data))
        .catch((err) => console.error("Subscription failed:", err));
    });
  } else {
    console.warn("Permission denied for notifications.");
  }
});

// Listen for foreground messages
onMessage(messaging, (payload) => {
  console.log("Foreground message received:", payload);
});
