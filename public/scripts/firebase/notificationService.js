// scripts/firebase/notificationService.js
import { getMessaging, getToken } from "firebase/messaging";
import { app } from "./firebaseConfig.js";

const messaging = getMessaging(app);

export async function getFCMToken() {
  try {
    const permission = await Notification.requestPermission();
    if (permission === "granted") {
      const token = await getToken(messaging, {
        vapidKey: "<your-web-push-cert-key>" // set this in Firebase Project > Cloud Messaging
      });
      console.log("FCM token:", token);
      return token;
    } else {
      console.warn("Notification permission not granted.");
    }
  } catch (error) {
    console.error("FCM token not retrieved:", error);
  }
}
