// ✅ merchant_dashboard.js (Compat version)

// Ensure user stays logged in
firebase.auth().setPersistence(firebase.auth.Auth.Persistence.LOCAL);

// DOM Elements
const merchantNameEl = document.getElementById("merchantName");
const shopNameEl = document.getElementById("shopName");
const shopLogoEl = document.getElementById("shopLogo");
const approvalStatusEl = document.getElementById("approvalStatus");
const productGrid = document.querySelector(".product-grid");
const orderGrid = document.querySelector(".order-grid");
const logoutBtn = document.getElementById("logoutBtn");

const addProductBtn = document.getElementById("addProductBtn");
const addProductForm = document.getElementById("addProductForm");
const saveProductBtn = document.getElementById("saveProductBtn");

const shopForm = document.getElementById("shopForm");

let currentUser;

// 🔐 Check authentication
firebase.auth().onAuthStateChanged(async (user) => {
  if (!user) {
    window.location.href = "login.html";
    return;
  }
  currentUser = user;

  // Get merchant data
  const userDoc = await firebase.firestore().collection("users").doc(user.uid).get();
  if (!userDoc.exists || userDoc.data().role !== "merchant") {
    alert("Access denied: This page is for merchants only.");
    firebase.auth().signOut();
    return;
  }

  const data = userDoc.data();
  renderMerchantInfo(data);
  loadProducts(user.uid);
  loadOrders(user.uid);
});

// 🎨 Render merchant info
function renderMerchantInfo(data) {
  merchantNameEl.textContent = data.name || "Merchant";
  shopNameEl.textContent = data.shopName || "My Shop";

  if (data.shopImageUrl) {
    shopLogoEl.src = data.shopImageUrl;
  }

  approvalStatusEl.textContent = `Approval Status: ${data.approved ? "Approved" : "Pending"}`;
  approvalStatusEl.className = `badge ${data.approved ? "approved" : "pending"}`;
}

// 📦 Load products
async function loadProducts(uid) {
  const snapshot = await firebase.firestore()
    .collection("products")
    .where("merchantId", "==", uid)
    .get();

  productGrid.innerHTML = snapshot.empty ? "<p>No products yet.</p>" : "";

  snapshot.forEach(docSnap => {
    const product = docSnap.data();
    const card = document.createElement("div");
    card.className = "product-card";
    card.innerHTML = `
      <img src="${product.imageUrl || 'images/shop-sample.png'}" alt="${product.name}">
      <h4>${product.name}</h4>
      <p>₹${product.price}</p>
      <p>${product.category}</p>
      <small>${product.description || ""}</small>
    `;
    productGrid.appendChild(card);
  });
}

// 🧾 Load orders
async function loadOrders(uid) {
  const snapshot = await firebase.firestore()
    .collection("orders")
    .where("merchantId", "==", uid)
    .get();

  orderGrid.innerHTML = snapshot.empty ? "<p>No orders yet.</p>" : "";

  snapshot.forEach(docSnap => {
    const order = docSnap.data();
    const card = document.createElement("div");
    card.className = "order-card";
    card.innerHTML = `
      <h4>Order by: ${order.customerName}</h4>
      <p>Status: <strong>${order.status}</strong></p>
      <button class="btn" data-id="${docSnap.id}" data-status="Accepted">Accept</button>
      <button class="btn secondary" data-id="${docSnap.id}" data-status="Rejected">Reject</button>
    `;

    card.querySelectorAll("button").forEach(btn =>
      btn.addEventListener("click", updateOrderStatus)
    );

    orderGrid.appendChild(card);
  });
}

// 🔁 Update order status
async function updateOrderStatus(e) {
  const docId = e.target.dataset.id;
  const newStatus = e.target.dataset.status;

  await firebase.firestore().collection("orders").doc(docId).update({
    status: newStatus
  });

  loadOrders(currentUser.uid); // Refresh
}

// ➕ Show Add Product Form
addProductBtn.addEventListener("click", () => {
  addProductForm.style.display = addProductForm.style.display === "none" ? "block" : "none";
});

// 💾 Save product
saveProductBtn.addEventListener("click", async () => {
  const name = document.getElementById("productName").value.trim();
  const price = parseFloat(document.getElementById("productPrice").value);
  const category = document.getElementById("productCategory").value.trim();
  const description = document.getElementById("productDescription").value.trim();
  const file = document.getElementById("productImage").files[0];

  if (!name || !price || !category) {
    alert("Please fill all required fields.");
    return;
  }

  let imageUrl = "";
  if (file) {
    const imgRef = firebase.storage().ref(`products/${currentUser.uid}/${file.name}`);
    await imgRef.put(file);
    imageUrl = await imgRef.getDownloadURL();
  }

  await firebase.firestore().collection("products").add({
    merchantId: currentUser.uid,
    name,
    price,
    category,
    description,
    imageUrl,
    createdAt: firebase.firestore.FieldValue.serverTimestamp()
  });

  alert("Product added successfully!");
  addProductForm.style.display = "none";
  document.getElementById("productName").value = "";
  document.getElementById("productPrice").value = "";
  document.getElementById("productCategory").value = "";
  document.getElementById("productDescription").value = "";
  document.getElementById("productImage").value = "";
  loadProducts(currentUser.uid);
});

// 🧾 Update shop profile
shopForm.addEventListener("submit", async (e) => {
  e.preventDefault();

  const desc = document.getElementById("shopDesc").value;
  const contact = document.getElementById("shopContact").value;
  const file = document.getElementById("shopImage").files[0];

  const updateData = {
    shopDescription: desc,
    shopContact: contact,
  };

  if (file) {
    const imgRef = firebase.storage().ref(`shop_images/${currentUser.uid}/${file.name}`);
    await imgRef.put(file);
    updateData.shopImageUrl = await imgRef.getDownloadURL();
  }

  await firebase.firestore().collection("users").doc(currentUser.uid).update(updateData);
  alert("Profile updated successfully!");

  const updatedUserDoc = await firebase.firestore().collection("users").doc(currentUser.uid).get();
  if (updatedUserDoc.exists) {
    renderMerchantInfo(updatedUserDoc.data());
  }
});

// 🔓 Logout
logoutBtn.addEventListener("click", () => {
  firebase.auth().signOut().then(() => {
    window.location.href = "login.html";
  });
});
