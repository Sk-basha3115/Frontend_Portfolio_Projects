
"use strict";

// ======================================
// SHOPEASE - PRODUCT DATA
// ======================================

const products = [
  {
    id: 1,
    name: "Classic Running Shoes",
    category: "Fashion",
    price: 1499,
    rating: 4.5,
    image: "https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=600",
    description: "Comfortable everyday running shoes with a modern design."
  },
  {
    id: 2,
    name: "Wireless Headphones",
    category: "Electronics",
    price: 2299,
    rating: 4.7,
    image: "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=600",
    description: "Enjoy music with comfortable wireless headphones."
  },
  {
    id: 3,
    name: "Smart Watch",
    category: "Electronics",
    price: 3199,
    rating: 4.4,
    image: "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=600",
    description: "A stylish watch for everyday use."
  },
  {
    id: 4,
    name: "Leather Backpack",
    category: "Accessories",
    price: 1899,
    rating: 4.3,
    image: "https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=600",
    description: "A practical backpack for work and travel."
  },
  {
    id: 5,
    name: "Minimal Wrist Watch",
    category: "Accessories",
    price: 1299,
    rating: 4.2,
    image: "https://images.unsplash.com/photo-1524805444758-089113d48a6d?w=600",
    description: "A minimal watch with a timeless appearance."
  },
  {
    id: 6,
    name: "Casual Sunglasses",
    category: "Fashion",
    price: 799,
    rating: 4.1,
    image: "https://images.unsplash.com/photo-1511499767150-a48a237f0083?w=600",
    description: "Lightweight sunglasses for everyday style."
  },
  {
    id: 7,
    name: "Coffee Maker",
    category: "Lifestyle",
    price: 2499,
    rating: 4.6,
    image: "https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?w=600",
    description: "Make your favourite coffee at home."
  },
  {
    id: 8,
    name: "Modern Backpack",
    category: "Lifestyle",
    price: 1599,
    rating: 4.4,
    image: "https://images.unsplash.com/photo-1622560480654-d96214fdc887?w=600",
    description: "A versatile bag for daily essentials."
  }
];

// ======================================
// APP STATE
// ======================================

const STORAGE_KEYS = {
  cart: "shopease_cart",
  wishlist: "shopease_wishlist"
};

function loadStorage(key, fallback) {
  try {
    const value = JSON.parse(localStorage.getItem(key));
    return value ?? fallback;
  } catch (error) {
    console.warn("Could not read saved data:", error);
    return fallback;
  }
}

let cart = loadStorage(STORAGE_KEYS.cart, []);
let wishlist = loadStorage(STORAGE_KEYS.wishlist, []);

if (!Array.isArray(cart)) cart = [];
if (!Array.isArray(wishlist)) wishlist = [];

let activeCategory = "all";

const productGrid = document.getElementById("productGrid");
const searchInput = document.getElementById("searchInput");
const categoryFilter = document.getElementById("categoryFilter");
const sortFilter = document.getElementById("sortFilter");
const emptyProducts = document.getElementById("emptyProducts");

const cartPanelElement = document.getElementById("cartPanel");
const cartPanel = bootstrap.Offcanvas.getOrCreateInstance(cartPanelElement);

const productModalElement = document.getElementById("productModal");
const productModal = bootstrap.Modal.getOrCreateInstance(productModalElement);

const checkoutModalElement = document.getElementById("checkoutModal");
const checkoutModal = bootstrap.Modal.getOrCreateInstance(checkoutModalElement);

const toastElement = document.getElementById("appToast");
const appToast = bootstrap.Toast.getOrCreateInstance(toastElement, {
  delay: 2500
});

// ======================================
// HELPERS
// ======================================

function saveData() {
  localStorage.setItem(STORAGE_KEYS.cart, JSON.stringify(cart));
  localStorage.setItem(STORAGE_KEYS.wishlist, JSON.stringify(wishlist));
}

function formatPrice(price) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0
  }).format(price);
}

function showToast(message) {
  document.getElementById("toastMessage").textContent = message;
  appToast.show();
}

function getProduct(productId) {
  return products.find(product => product.id === Number(productId));
}

// ======================================
// DISPLAY PRODUCTS
// ======================================

function renderProducts() {
  const searchTerm = searchInput.value.trim().toLowerCase();

  let filteredProducts = products.filter(product => {
    const matchesSearch =
      product.name.toLowerCase().includes(searchTerm) ||
      product.category.toLowerCase().includes(searchTerm);

    const matchesCategory =
      activeCategory === "all" || product.category === activeCategory;

    return matchesSearch && matchesCategory;
  });

  const sortValue = sortFilter.value;

  if (sortValue === "low") {
    filteredProducts.sort((a, b) => a.price - b.price);
  } else if (sortValue === "high") {
    filteredProducts.sort((a, b) => b.price - a.price);
  } else if (sortValue === "name") {
    filteredProducts.sort((a, b) => a.name.localeCompare(b.name));
  }

  document.getElementById("resultCount").textContent =
    `${filteredProducts.length} products`;

  productGrid.innerHTML = "";

  emptyProducts.classList.toggle("d-none", filteredProducts.length !== 0);

  filteredProducts.forEach(product => {
    const isWishlisted = wishlist.includes(product.id);

    const productColumn = document.createElement("div");
    productColumn.className = "col-6 col-md-4 col-lg-3";

    productColumn.innerHTML = `
      <article class="product-card">
        <div class="product-image-wrap">
          <img class="product-image"
               src="${product.image}"
               alt="${product.name}"
               loading="lazy">
          <button class="wishlist-btn ${isWishlisted ? "active" : ""}"
                  data-action="wishlist"
                  data-id="${product.id}"
                  aria-label="Toggle wishlist">
            <i class="${isWishlisted ? "fa-solid" : "fa-regular"} fa-heart"></i>
          </button>
        </div>

        <div class="product-info">
          <span class="product-category">${product.category}</span>
          <h3 class="product-title">${product.name}</h3>
          <div class="product-rating">
            <i class="fa-solid fa-star"></i> ${product.rating}
          </div>
          <div class="product-price">${formatPrice(product.price)}</div>

          <div class="product-actions">
            <button class="view-btn"
                    data-action="view"
                    data-id="${product.id}">
              View
            </button>
            <button class="add-btn"
                    data-action="add"
                    data-id="${product.id}">
              Add to Cart
            </button>
          </div>
        </div>
      </article>
    `;

    productGrid.appendChild(productColumn);
  });
}

// ======================================
// FILTERS
// ======================================

searchInput.addEventListener("input", renderProducts);

categoryFilter.addEventListener("change", () => {
  activeCategory = categoryFilter.value;
  updateCategoryButtons();
  renderProducts();
});

sortFilter.addEventListener("change", renderProducts);

document.getElementById("categoryPills").addEventListener("click", event => {
  const button = event.target.closest("[data-category]");
  if (!button) return;

  activeCategory = button.dataset.category;
  categoryFilter.value = activeCategory;

  updateCategoryButtons();
  renderProducts();
});

function updateCategoryButtons() {
  document.querySelectorAll(".category-pill").forEach(button => {
    button.classList.toggle(
      "active",
      button.dataset.category === activeCategory
    );
  });
}

document.getElementById("resetFilters").addEventListener("click", () => {
  searchInput.value = "";
  categoryFilter.value = "all";
  sortFilter.value = "default";
  activeCategory = "all";

  updateCategoryButtons();
  renderProducts();
});

// ======================================
// PRODUCT ACTIONS
// ======================================

productGrid.addEventListener("click", event => {
  const button = event.target.closest("[data-action]");
  if (!button) return;

  const productId = Number(button.dataset.id);
  const action = button.dataset.action;

  if (action === "add") {
    addToCart(productId);
  }

  if (action === "wishlist") {
    toggleWishlist(productId);
  }

  if (action === "view") {
    showProductDetails(productId);
  }
});

function showProductDetails(productId) {
  const product = getProduct(productId);
  if (!product) return;

  document.getElementById("productModalContent").innerHTML = `
    <div class="modal-header border-0">
      <h5 class="modal-title fw-bold">${product.name}</h5>
      <button type="button" class="btn-close"
              data-bs-dismiss="modal" aria-label="Close"></button>
    </div>
    <img class="modal-product-image" src="${product.image}" alt="${product.name}">
    <div class="modal-body">
      <p class="text-muted small">${product.category}</p>
      <h4 class="fw-bold">${formatPrice(product.price)}</h4>
      <p class="small text-warning">
        <i class="fa-solid fa-star"></i> ${product.rating} / 5
      </p>
      <p>${product.description}</p>
      <button class="btn shop-btn w-100" data-modal-add="${product.id}">
        Add to Cart
      </button>
    </div>
  `;

  productModal.show();
}

document.getElementById("productModalContent").addEventListener("click", event => {
  const button = event.target.closest("[data-modal-add]");
  if (!button) return;

  addToCart(Number(button.dataset.modalAdd));
  productModal.hide();
});

// ======================================
// WISHLIST
// ======================================

function toggleWishlist(productId) {
  if (wishlist.includes(productId)) {
    wishlist = wishlist.filter(id => id !== productId);
    showToast("Removed from wishlist");
  } else {
    wishlist.push(productId);
    showToast("Added to wishlist");
  }

  saveData();
  updateCounts();
  renderProducts();
}

function updateCounts() {
  const cartCount = cart.reduce((total, item) => total + item.quantity, 0);

  document.getElementById("cartCount").textContent = cartCount;
  document.getElementById("wishlistCount").textContent = wishlist.length;
}

// ======================================
// CART
// ======================================

function addToCart(productId) {
  const product = getProduct(productId);
  if (!product) return;

  const existingItem = cart.find(item => item.id === productId);

  if (existingItem) {
    existingItem.quantity += 1;
  } else {
    cart.push({ id: productId, quantity: 1 });
  }

  saveData();
  renderCart();
  updateCounts();
  showToast(`${product.name} added to cart`);
}

function changeQuantity(productId, amount) {
  const item = cart.find(item => item.id === productId);
  if (!item) return;

  item.quantity += amount;

  if (item.quantity <= 0) {
    cart = cart.filter(cartItem => cartItem.id !== productId);
  }

  saveData();
  renderCart();
  updateCounts();
}

function removeFromCart(productId) {
  cart = cart.filter(item => item.id !== productId);
  saveData();
  renderCart();
  updateCounts();
  showToast("Item removed from cart");
}

function renderCart() {
  const cartItems = document.getElementById("cartItems");
  cartItems.innerHTML = "";

  let subtotal = 0;

  if (cart.length === 0) {
    cartItems.innerHTML = `
      <div class="empty-state">
        <i class="fa-solid fa-bag-shopping"></i>
        <h5>Your cart is empty</h5>
        <p>Add some products to get started.</p>
      </div>
    `;
  }

  cart.forEach(item => {
    const product = getProduct(item.id);
    if (!product) return;

    subtotal += product.price * item.quantity;

    const row = document.createElement("div");
    row.className = "cart-item";

    row.innerHTML = `
      <img src="${product.image}" alt="${product.name}">
      <div class="cart-item-info">
        <strong>${product.name}</strong>
        <small>${formatPrice(product.price)}</small>

        <div class="quantity-control">
          <button data-cart-action="decrease" data-id="${product.id}" aria-label="Decrease quantity">−</button>
          <span>${item.quantity}</span>
          <button data-cart-action="increase" data-id="${product.id}" aria-label="Increase quantity">+</button>
        </div>
      </div>
      <button class="remove-item"
              data-cart-action="remove"
              data-id="${product.id}"
              aria-label="Remove item">
        <i class="fa-solid fa-trash"></i>
      </button>
    `;

    cartItems.appendChild(row);
  });

  const delivery = subtotal === 0 || subtotal >= 999 ? 0 : 49;
  const total = subtotal + delivery;

  document.getElementById("cartSubtotal").textContent = formatPrice(subtotal);
  document.getElementById("deliveryCost").textContent =
    delivery === 0 && subtotal > 0 ? "FREE" : formatPrice(delivery);
  document.getElementById("cartTotal").textContent = formatPrice(total);

  document.getElementById("checkoutBtn").disabled = cart.length === 0;
}

document.getElementById("cartItems").addEventListener("click", event => {
  const button = event.target.closest("[data-cart-action]");
  if (!button) return;

  const productId = Number(button.dataset.id);
  const action = button.dataset.cartAction;

  if (action === "increase") changeQuantity(productId, 1);
  if (action === "decrease") changeQuantity(productId, -1);
  if (action === "remove") removeFromCart(productId);
});

// ======================================
// OPEN CART AND WISHLIST
// ======================================

document.getElementById("cartNav").addEventListener("click", () => {
  renderCart();
  cartPanel.show();
});

document.getElementById("wishlistNav").addEventListener("click", () => {
  if (wishlist.length === 0) {
    showToast("Your wishlist is empty");
    return;
  }

  const names = wishlist
    .map(id => getProduct(id)?.name)
    .filter(Boolean);

  showToast("Wishlist: " + names.join(", "));
});

// ======================================
// CHECKOUT DEMO
// ======================================

document.getElementById("checkoutBtn").addEventListener("click", () => {
  if (cart.length === 0) return;

  cartPanel.hide();
  checkoutModal.show();
});

document.getElementById("checkoutForm").addEventListener("submit", event => {
  event.preventDefault();

  const form = event.currentTarget;

  if (!form.checkValidity()) {
    form.reportValidity();
    return;
  }

  const orderNumber = "SE" + Date.now().toString().slice(-7);

  cart = [];
  saveData();
  renderCart();
  updateCounts();

  form.reset();
  checkoutModal.hide();

  showToast(`Demo order ${orderNumber} placed successfully!`);
});

// ======================================
// CONTACT FORM
// ======================================

document.getElementById("contactForm").addEventListener("submit", event => {
  event.preventDefault();

  const form = event.currentTarget;

  if (!form.checkValidity()) {
    form.reportValidity();
    return;
  }

  form.reset();
  showToast("Message validated! Demo form only; nothing was sent.");
});

// ======================================
// INITIALIZE APPLICATION
// ======================================

function initializeApp() {
  renderProducts();
  renderCart();
  updateCounts();
}

initializeApp();
