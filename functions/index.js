const { onDocumentCreated } = require("firebase-functions/v2/firestore");
const { onCall } = require("firebase-functions/v2/https");
const { initializeApp } = require("firebase-admin/app");
const { getMessaging } = require("firebase-admin/messaging");
const { HttpsError } = require("firebase-functions/v2/https");

initializeApp();

// Firestore Trigger (Gen 2)
exports.sendNewOfferNotification = onDocumentCreated("offers/{offerId}", async (event) => {
  const offerData = event.data.data();

  const payload = {
    notification: {
      title: "🎉 New Offer Available!",
      body: `${offerData.title} - ${offerData.discountPercentage}% OFF!`,
      icon: "/images/logo.png", // ensure exists in /public/images
      click_action: "https://shopverse-91518.web.app"
    }
  };

  await getMessaging().sendToTopic("offers", payload);
  console.log("Notification sent.");
});

// Callable HTTPS Function (Gen 2)
exports.subscribeToOffersTopic = onCall(async (request) => {
  const token = request.data.token;

  if (!token) {
    throw new HttpsError("invalid-argument", "FCM token is required.");
  }

  await getMessaging().subscribeToTopic(token, "offers");
  return { success: true, message: "Subscribed to offers topic." };
});
