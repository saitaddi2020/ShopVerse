// firebase-messaging-sw.js
importScripts('https://www.gstatic.com/firebasejs/9.22.2/firebase-app.js');
importScripts('https://www.gstatic.com/firebasejs/9.22.2/firebase-messaging.js');

const firebaseConfig = {
  apiKey: "AIzaSyDgdObv5UhcMWUg4gyetjXLbrcE5CFXqqE",
  authDomain: "shopverse-91518.firebaseapp.com",
  projectId: "shopverse-91518",
  storageBucket: "shopverse-91518.appspot.com", // fixed storage bucket URL
  messagingSenderId: "931189386894",
  appId: "1:931189386894:web:0efa4f236349809587a3df"
};

const messaging = firebase.messaging();

messaging.onBackgroundMessage((payload) => {
  console.log('[firebase-messaging-sw.js] Received background message', payload);
  self.registration.showNotification(payload.notification.title, {
    body: payload.notification.body,
    icon: payload.notification.icon
  });
});
