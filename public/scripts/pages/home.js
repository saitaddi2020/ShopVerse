// This script will handle the dynamic content and user auth state for the homepage.
// It assumes you have firebaseConfig.js in /scripts/firebase/

// Initialize Firebase using the global object from firebase-app-compat.js
// This assumes firebase.js files are already loaded in the HTML
const auth = firebase.auth();
const db = firebase.firestore();

/**
 * Handles the UI changes based on user's authentication state and role.
 */
function handleAuthState() {
    auth.onAuthStateChanged(async (user) => {
        const loginBtn = document.getElementById('loginBtn');
        const registerBtn = document.getElementById('registerBtn');
        const logoutBtn = document.getElementById('logoutBtn');
        const mainNav = document.querySelector('.main-nav ul');

        // Clear any existing role-based links
        const existingRoleLinks = mainNav.querySelectorAll('.role-link');
        existingRoleLinks.forEach(link => link.remove());

        if (user) {
            // User is signed in
            loginBtn.style.display = 'none';
            registerBtn.style.display = 'none';
            logoutBtn.style.display = 'inline-block';

            // Fetch user's role from Firestore
            try {
                const docRef = await db.collection("users").doc(user.uid).get();
                if (docRef.exists) {
                    const role = docRef.data().role;
                    let dashboardLink = '';
                    let dashboardText = '';

                    if (role === "admin") {
                        dashboardLink = 'admin_dashboard.html';
                        dashboardText = 'Admin Panel';
                    } else if (role === "superadmin") {
                        dashboardLink = 'super_admin_dashboard.html';
                        dashboardText = 'Super Admin Panel';
                    } else if (role === "merchant") {
                        dashboardLink = 'merchant_dashboard.html';
                        dashboardText = 'Merchant Dashboard';
                    }

                    if (dashboardLink) {
                        const li = document.createElement('li');
                        li.className = 'role-link';
                        li.innerHTML = `<a href="${dashboardLink}">${dashboardText}</a>`;
                        mainNav.appendChild(li);
                    }
                }
            } catch (error) {
                console.error("Error fetching user role:", error);
            }

        } else {
            // User is signed out
            loginBtn.style.display = 'inline-block';
            registerBtn.style.display = 'inline-block';
            logoutBtn.style.display = 'none';
        }
    });

    // Add logout functionality
    document.getElementById('logoutBtn').addEventListener('click', () => {
        auth.signOut().catch(error => console.error("Logout error:", error));
    });
}

/**
 * Fetches approved merchants from Firestore and displays them on the homepage.
 */
async function fetchFeaturedShops() {
    const shopsGrid = document.getElementById('featured-shops-grid');
    shopsGrid.innerHTML = ''; // Clear loading message

    try {
        // Query the 'users' collection for approved merchants
        const querySnapshot = await db.collection('users')
            .where('role', '==', 'merchant')
            .where('approved', '==', true)
            .limit(6)
            .get();

        if (querySnapshot.empty) {
            shopsGrid.innerHTML = '<p>No featured shops available at the moment.</p>';
            return;
        }

        querySnapshot.forEach(doc => {
            const shop = doc.data();
            const shopCard = document.createElement('div');
            shopCard.className = 'shop-card';
            
            shopCard.innerHTML = `
                <img src="${shop.profileImage || 'images/sample-shop.jpg'}" alt="${shop.shopName || shop.name} image">
                <div class="shop-card-content">
                    <h3>${shop.shopName || shop.name}</h3>
                    <p>${shop.shopDescription || 'A great place to shop.'}</p>
                    <a href="shop_profile.html?id=${doc.id}" class="btn btn-secondary">View Shop</a>
                </div>
            `;
            shopsGrid.appendChild(shopCard);
        });

    } catch (error) {
        console.error("Error fetching featured shops:", error);
        shopsGrid.innerHTML = '<p>Could not load shops. Please try again later.</p>';
    }
}

/**
 * Toggles the mobile navigation menu.
 */
function setupMobileMenu() {
    const hamburger = document.getElementById('hamburger-menu');
    const nav = document.querySelector('.main-nav');
    hamburger.addEventListener('click', () => {
        nav.classList.toggle('active');
    });
}


// Run functions when the page content is fully loaded
document.addEventListener('DOMContentLoaded', () => {
    handleAuthState();
    fetchFeaturedShops();
    setupMobileMenu();
});