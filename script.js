/* =========================================================
   GOLDEN CRUST BAKERY — SCRIPT.JS
   Vanilla JS — Cart, LocalStorage, Routing, EmailJS
========================================================= */

/* ---------------------------------------------------------
   1. PRODUCT DATA (static — no backend/database needed)
--------------------------------------------------------- */
const PRODUCTS = [
  { id: 1,  name: "Classic Butter Croissant", category: "Pastry", price: 120, oldPrice: 150, rating: 4.9,
    desc: "Flaky, golden, layered croissant baked fresh every morning with French butter.",
    img: "https://images.unsplash.com/photo-1555507036-ab1f4038808a?auto=format&fit=crop&w=500&q=80", badge: "Bestseller" },

  { id: 2,  name: "Sourdough Bread Loaf", category: "Bread", price: 180, oldPrice: null, rating: 4.8,
    desc: "Naturally leavened sourdough with a crisp crust and soft, tangy interior.",
    img: "https://images.unsplash.com/photo-1585478259715-876acc5be8eb?auto=format&fit=crop&w=500&q=80", badge: "New" },

  { id: 3,  name: "Chocolate Truffle Cake", category: "Cake", price: 650, oldPrice: 750, rating: 5.0,
    desc: "Rich layers of chocolate sponge with silky truffle ganache and cocoa shavings.",
    img: "https://images.unsplash.com/photo-1606313564200-e75d5e30476c?auto=format&fit=crop&w=500&q=80", badge: "Bestseller" },

  { id: 4,  name: "Choco Chip Cookies (6pc)", category: "Cookies", price: 150, oldPrice: null, rating: 4.7,
    desc: "Crispy edges, chewy centers, loaded with premium dark chocolate chunks.",
    img: "https://images.unsplash.com/photo-1499636136210-6f4ee915583e?auto=format&fit=crop&w=500&q=80", badge: null },

  { id: 5,  name: "Cinnamon Rolls (4pc)", category: "Pastry", price: 220, oldPrice: 260, rating: 4.8,
    desc: "Soft swirls of dough with cinnamon sugar, topped with sweet cream cheese glaze.",
    img: "https://images.unsplash.com/photo-1509365465985-25d11c17e812?auto=format&fit=crop&w=500&q=80", badge: "Hot" },

  { id: 6,  name: "Red Velvet Cupcakes (4pc)", category: "Cake", price: 280, oldPrice: null, rating: 4.9,
    desc: "Moist red velvet cupcakes topped with smooth cream cheese frosting.",
    img: "https://images.unsplash.com/photo-1614707267537-b85aaf00c4b7?auto=format&fit=crop&w=500&q=80", badge: null },

  { id: 7,  name: "Multigrain Bread", category: "Bread", price: 160, oldPrice: null, rating: 4.6,
    desc: "Wholesome multigrain loaf packed with oats, flax and sunflower seeds.",
    img: "https://images.unsplash.com/photo-1598373182133-52452f7691ef?auto=format&fit=crop&w=500&q=80", badge: null },

  { id: 8,  name: "Almond Biscotti (8pc)", category: "Cookies", price: 190, oldPrice: 220, rating: 4.7,
    desc: "Twice-baked Italian cookies with roasted almonds — perfect with coffee.",
    img: "https://images.unsplash.com/photo-1499636136210-6f4ee915583e?auto=format&fit=crop&w=500&q=80&v=2", badge: null },

  { id: 9,  name: "Blueberry Cheesecake", category: "Cake", price: 580, oldPrice: null, rating: 4.9,
    desc: "Creamy New York style cheesecake topped with a luscious blueberry compote.",
    img: "https://images.unsplash.com/photo-1565958011703-44f9829ba187?auto=format&fit=crop&w=500&q=80", badge: "Bestseller" },

  { id: 10, name: "Garlic Herb Focaccia", category: "Bread", price: 200, oldPrice: null, rating: 4.6,
    desc: "Pillowy focaccia infused with rosemary, garlic and extra virgin olive oil.",
    img: "https://images.unsplash.com/photo-1573140247632-f8fd74997d5c?auto=format&fit=crop&w=500&q=80", badge: "New" },

  { id: 11, name: "Pain au Chocolat (2pc)", category: "Pastry", price: 160, oldPrice: null, rating: 4.8,
    desc: "Buttery laminated pastry wrapped around rich dark chocolate batons.",
    img: "https://images.unsplash.com/photo-1623334044303-241021148842?auto=format&fit=crop&w=500&q=80", badge: null },

  { id: 12, name: "Oatmeal Raisin Cookies (6pc)", category: "Cookies", price: 140, oldPrice: 160, rating: 4.5,
    desc: "Hearty oatmeal cookies with plump raisins and a hint of cinnamon.",
    img: "https://images.unsplash.com/photo-1499636136210-6f4ee915583e?auto=format&fit=crop&w=500&q=80&v=3", badge: null },
];

const CATEGORY_ICONS = {
  Bread: "🍞", Cake: "🎂", Pastry: "🥐", Cookies: "🍪"
};

const DELIVERY_FEE = 49;
const FREE_DELIVERY_ABOVE = 999;

/* ---------------------------------------------------------
   2. STATE & LOCALSTORAGE HELPERS
--------------------------------------------------------- */
let cart = loadFromStorage("bakery_cart", []);
let currentCategory = "All";
let activeProductId = null;

function loadFromStorage(key, fallback) {
  try {
    const data = localStorage.getItem(key);
    return data ? JSON.parse(data) : fallback;
  } catch (e) {
    return fallback;
  }
}
function saveToStorage(key, value) {
  localStorage.setItem(key, JSON.stringify(value));
}

/* ---------------------------------------------------------
   3. INIT — runs on page load
--------------------------------------------------------- */
document.addEventListener("DOMContentLoaded", () => {
  initTheme();
  renderCategoryStrip();
  renderFilterChips();
  renderFeatured();
  renderProducts();
  updateCartUI();
  setupNavbarScroll();
  setupHamburger();
  setupScrollReveal();

  // Hide preloader after short delay
  setTimeout(() => {
    document.getElementById("preloader").classList.add("hide");
  }, 900);
});

/* ---------------------------------------------------------
   4. THEME (DARK / LIGHT) — saved in localStorage
--------------------------------------------------------- */
function initTheme() {
  const saved = localStorage.getItem("bakery_theme") || "light";
  if (saved === "dark") {
    document.body.classList.add("dark");
    document.getElementById("themeIcon").textContent = "☀️";
  }
  document.getElementById("themeToggle").addEventListener("click", toggleTheme);
}
function toggleTheme() {
  const isDark = document.body.classList.toggle("dark");
  document.getElementById("themeIcon").textContent = isDark ? "☀️" : "🌙";
  localStorage.setItem("bakery_theme", isDark ? "dark" : "light");
}

/* ---------------------------------------------------------
   5. NAVBAR SCROLL SHADOW + HAMBURGER MENU
--------------------------------------------------------- */
function setupNavbarScroll() {
  const navbar = document.getElementById("navbar");
  window.addEventListener("scroll", () => {
    if (window.scrollY > 20) {
      navbar.style.boxShadow = "0 4px 24px rgba(139,94,60,0.15)";
    } else {
      navbar.style.boxShadow = "0 2px 20px rgba(139,94,60,0.08)";
    }
  });
}
function setupHamburger() {
  const hamburger = document.getElementById("hamburger");
  const navLinks = document.getElementById("navLinks");
  hamburger.addEventListener("click", () => {
    navLinks.classList.toggle("open");
    hamburger.classList.toggle("open");
  });
  // close menu when a link is clicked (mobile)
  navLinks.querySelectorAll("a").forEach(a => a.addEventListener("click", () => {
    navLinks.classList.remove("open");
  }));
}

/* ---------------------------------------------------------
   6. SCROLL REVEAL ANIMATIONS
--------------------------------------------------------- */
function setupScrollReveal() {
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) entry.target.classList.add("show");
    });
  }, { threshold: 0.15 });

  document.querySelectorAll(".reveal").forEach(el => observer.observe(el));
}

/* ---------------------------------------------------------
   7. PAGE ROUTING (SPA-style page switching)
--------------------------------------------------------- */
function showPage(pageName) {
  document.querySelectorAll(".page").forEach(p => p.classList.remove("active"));
  const target = document.getElementById(`page-${pageName}`);
  if (target) target.classList.add("active");

  // update nav active state
  document.querySelectorAll(".nav-link").forEach(link => {
    link.classList.toggle("active", link.dataset.page === pageName);
  });

  // page specific renders
  if (pageName === "cart") renderCart();
  if (pageName === "checkout") renderCheckoutSummary();
  if (pageName === "products") renderProducts();

  window.scrollTo({ top: 0, behavior: "smooth" });
}

function scrollFooter() {
  showPage(document.querySelector(".page.active").id.replace("page-", ""));
  setTimeout(() => document.getElementById("footer").scrollIntoView({ behavior: "smooth" }), 50);
}

function filterFromFooter(cat) {
  currentCategory = cat;
  showPage("products");
  setTimeout(() => { renderFilterChips(); renderProducts(); }, 50);
}

/* ---------------------------------------------------------
   8. RENDER: CATEGORY STRIP (Home page)
--------------------------------------------------------- */
function renderCategoryStrip() {
  const cats = [...new Set(PRODUCTS.map(p => p.category))];
  const strip = document.getElementById("categoryStrip");
  strip.innerHTML = cats.map(cat => `
    <div class="category-card" onclick="goToCategory('${cat}')">
      <div class="cat-icon">${CATEGORY_ICONS[cat] || "🍴"}</div>
      <h4>${cat}</h4>
      <p>${PRODUCTS.filter(p => p.category === cat).length} items</p>
    </div>
  `).join("");
}
function goToCategory(cat) {
  currentCategory = cat;
  showPage("products");
  setTimeout(() => { renderFilterChips(); renderProducts(); }, 50);
}

/* ---------------------------------------------------------
   9. RENDER: FEATURED PRODUCTS (Home page)
--------------------------------------------------------- */
function renderFeatured() {
  const featured = PRODUCTS.filter(p => p.badge === "Bestseller").slice(0, 4);
  document.getElementById("featuredGrid").innerHTML = featured.map(productCardHTML).join("");
}

/* ---------------------------------------------------------
   10. RENDER: FILTER CHIPS (Products page)
--------------------------------------------------------- */
function renderFilterChips() {
  const cats = ["All", ...new Set(PRODUCTS.map(p => p.category))];
  const container = document.getElementById("filterChips");
  container.innerHTML = cats.map(cat => `
    <div class="chip ${cat === currentCategory ? 'active' : ''}" onclick="setCategory('${cat}')">
      ${CATEGORY_ICONS[cat] ? CATEGORY_ICONS[cat] + " " : ""}${cat}
    </div>
  `).join("");
}
function setCategory(cat) {
  currentCategory = cat;
  renderFilterChips();
  renderProducts();
}

/* ---------------------------------------------------------
   11. RENDER: PRODUCT GRID (Products page) + search/filter
--------------------------------------------------------- */
function renderProducts() {
  const searchInput = document.getElementById("searchInput");
  const query = searchInput ? searchInput.value.trim().toLowerCase() : "";

  let filtered = PRODUCTS.filter(p => {
    const matchesCategory = currentCategory === "All" || p.category === currentCategory;
    const matchesSearch = p.name.toLowerCase().includes(query) || p.desc.toLowerCase().includes(query) || p.category.toLowerCase().includes(query);
    return matchesCategory && matchesSearch;
  });

  const grid = document.getElementById("productsGrid");
  const noResults = document.getElementById("noResults");

  if (filtered.length === 0) {
    grid.innerHTML = "";
    noResults.style.display = "block";
  } else {
    noResults.style.display = "none";
    grid.innerHTML = filtered.map(productCardHTML).join("");
  }
}

/* ---------------------------------------------------------
   12. PRODUCT CARD TEMPLATE
--------------------------------------------------------- */
function productCardHTML(p) {
  return `
    <div class="product-card">
      <div class="product-img-wrap">
        ${p.badge ? `<span class="product-badge">${p.badge}</span>` : ""}
        <img src="${p.img}" alt="${p.name}" loading="lazy">
        <button class="quick-view-btn" onclick="openQuickView(${p.id})">Quick View 👁️</button>
      </div>
      <div class="product-info">
        <p class="product-cat">${p.category}</p>
        <h3>${p.name}</h3>
        <p class="product-desc">${p.desc}</p>
        <div class="product-footer">
          <div class="product-price">
            ${p.oldPrice ? `<span class="old-price">₹${p.oldPrice}</span>` : ""}
            ₹${p.price}
          </div>
          <button class="add-cart-btn" onclick="addToCart(${p.id})" title="Add to Cart">+</button>
        </div>
      </div>
    </div>
  `;
}

/* ---------------------------------------------------------
   13. QUICK VIEW MODAL
--------------------------------------------------------- */
function openQuickView(id) {
  const p = PRODUCTS.find(x => x.id === id);
  if (!p) return;
  activeProductId = id;

  document.getElementById("modalContent").innerHTML = `
    <div class="modal-img"><img src="${p.img}" alt="${p.name}"></div>
    <div class="modal-info">
      <p class="product-cat">${p.category}</p>
      <h2>${p.name}</h2>
      <p class="modal-rating">${"★".repeat(Math.round(p.rating))}${"☆".repeat(5 - Math.round(p.rating))} (${p.rating})</p>
      <p class="modal-desc">${p.desc} Baked fresh in small batches every day using premium, organic ingredients — no preservatives, ever.</p>
      <div class="modal-price">
        ${p.oldPrice ? `<span class="old-price">₹${p.oldPrice}</span>` : ""}
        ₹${p.price}
      </div>
      <div class="modal-qty">
        <div class="qty-control">
          <button class="qty-btn" onclick="changeModalQty(-1)">−</button>
          <span class="qty-val" id="modalQtyVal">1</span>
          <button class="qty-btn" onclick="changeModalQty(1)">+</button>
        </div>
      </div>
      <button class="btn btn-primary full-width" onclick="addToCartFromModal(${p.id})">Add to Cart 🛒</button>
    </div>
  `;
  document.getElementById("modalOverlay").classList.add("active");
}
let modalQty = 1;
function changeModalQty(delta) {
  modalQty = Math.max(1, modalQty + delta);
  document.getElementById("modalQtyVal").textContent = modalQty;
}
function addToCartFromModal(id) {
  addToCart(id, modalQty);
  modalQty = 1;
  closeModal();
}
function closeModal() {
  document.getElementById("modalOverlay").classList.remove("active");
  modalQty = 1;
}
function closeModalOutside(e) {
  if (e.target.id === "modalOverlay") closeModal();
}

/* ---------------------------------------------------------
   14. CART LOGIC — add / update / remove (LocalStorage)
--------------------------------------------------------- */
function addToCart(id, qty = 1) {
  const product = PRODUCTS.find(p => p.id === id);
  if (!product) return;

  const existing = cart.find(item => item.id === id);
  if (existing) {
    existing.qty += qty;
  } else {
    cart.push({ id: product.id, name: product.name, price: product.price, img: product.img, qty: qty });
  }
  saveCart();
  showToast(`${product.name} added to cart 🧁`);
  pulseCartIcon();
}

function changeQty(id, delta) {
  const item = cart.find(i => i.id === id);
  if (!item) return;
  item.qty += delta;
  if (item.qty <= 0) {
    cart = cart.filter(i => i.id !== id);
    showToast("Item removed from cart", "info");
  }
  saveCart();
  renderCart();
}

function removeFromCart(id) {
  const item = cart.find(i => i.id === id);
  cart = cart.filter(i => i.id !== id);
  saveCart();
  renderCart();
  if (item) showToast(`${item.name} removed from cart`, "info");
}

function saveCart() {
  saveToStorage("bakery_cart", cart);
  updateCartUI();
}

function pulseCartIcon() {
  const fab = document.getElementById("floatingCart");
  fab.style.transform = "scale(1.25)";
  setTimeout(() => fab.style.transform = "", 250);
}

/* ---------------------------------------------------------
   15. CART UI — counts (navbar + floating button)
--------------------------------------------------------- */
function updateCartUI() {
  const totalQty = cart.reduce((sum, item) => sum + item.qty, 0);
  document.getElementById("navCartCount").textContent = totalQty;
  document.getElementById("floatCartCount").textContent = totalQty;
}

/* ---------------------------------------------------------
   16. RENDER CART PAGE
--------------------------------------------------------- */
function renderCart() {
  const container = document.getElementById("cartItemsContainer");
  const summary = document.getElementById("cartSummary");
  const emptyState = document.getElementById("emptyCart");

  if (cart.length === 0) {
    container.innerHTML = "";
    summary.style.display = "none";
    emptyState.style.display = "block";
    container.style.display = "none";
    return;
  }

  container.style.display = "flex";
  summary.style.display = "block";
  emptyState.style.display = "none";

  container.innerHTML = cart.map(item => `
    <div class="cart-item">
      <img src="${item.img}" alt="${item.name}">
      <div class="cart-item-info">
        <h4>${item.name}</h4>
        <p>₹${item.price} each</p>
      </div>
      <div class="qty-control">
        <button class="qty-btn" onclick="changeQty(${item.id}, -1)">−</button>
        <span class="qty-val">${item.qty}</span>
        <button class="qty-btn" onclick="changeQty(${item.id}, 1)">+</button>
      </div>
      <div class="cart-item-price">₹${item.price * item.qty}</div>
      <button class="remove-btn" onclick="removeFromCart(${item.id})" title="Remove">🗑️</button>
    </div>
  `).join("");

  const totals = calculateTotals();
  document.getElementById("summarySubtotal").textContent = `₹${totals.subtotal}`;
  document.getElementById("summaryDelivery").textContent = totals.delivery === 0 ? "FREE" : `₹${totals.delivery}`;
  document.getElementById("summaryDiscount").textContent = `- ₹${totals.discount}`;
  document.getElementById("summaryTotal").textContent = `₹${totals.total}`;
}

/* ---------------------------------------------------------
   17. TOTAL CALCULATION
--------------------------------------------------------- */
function calculateTotals() {
  const subtotal = cart.reduce((sum, item) => sum + item.price * item.qty, 0);
  const delivery = subtotal >= FREE_DELIVERY_ABOVE || subtotal === 0 ? 0 : DELIVERY_FEE;
  const discount = subtotal > 1500 ? Math.round(subtotal * 0.05) : 0; // 5% off on big orders
  const total = subtotal + delivery - discount;
  return { subtotal, delivery, discount, total };
}

/* ---------------------------------------------------------
   18. GO TO CHECKOUT (guard against empty cart)
--------------------------------------------------------- */
function goToCheckout() {
  if (cart.length === 0) {
    showToast("Your cart is empty!", "error");
    return;
  }
  showPage("checkout");
  prefillCheckoutForm();
}

/* ---------------------------------------------------------
   19. PREFILL CHECKOUT FORM FROM LOCALSTORAGE (saved user info)
--------------------------------------------------------- */
function prefillCheckoutForm() {
  const user = loadFromStorage("bakery_user", null);
  if (user) {
    document.getElementById("custName").value = user.name || "";
    document.getElementById("custPhone").value = user.phone || "";
    document.getElementById("custAddress").value = user.address || "";
  }
}

/* ---------------------------------------------------------
   20. RENDER CHECKOUT SUMMARY
--------------------------------------------------------- */
function renderCheckoutSummary() {
  if (cart.length === 0) {
    showPage("cart");
    return;
  }
  const itemsContainer = document.getElementById("checkoutItems");
  itemsContainer.innerHTML = cart.map(item => `
    <div class="checkout-item-row">
      <div class="ci-info">
        <img src="${item.img}" alt="${item.name}">
        <div>
          <div class="ci-name">${item.name}</div>
          <div class="ci-qty">Qty: ${item.qty}</div>
        </div>
      </div>
      <div>₹${item.price * item.qty}</div>
    </div>
  `).join("");

  const totals = calculateTotals();
  document.getElementById("coSubtotal").textContent = `₹${totals.subtotal}`;
  document.getElementById("coDelivery").textContent = totals.delivery === 0 ? "FREE" : `₹${totals.delivery}`;
  document.getElementById("coTotal").textContent = `₹${totals.total}`;
}

/* ---------------------------------------------------------
   21. PLACE ORDER — save to localStorage + send via EmailJS
--------------------------------------------------------- */
function placeOrder(e) {
  e.preventDefault();

  const name = document.getElementById("custName").value.trim();
  const phone = document.getElementById("custPhone").value.trim();
  const address = document.getElementById("custAddress").value.trim();
  const notes = document.getElementById("custNotes").value.trim();
  const payment = document.querySelector('input[name="payment"]:checked').value;

  if (!name || !phone || !address) {
    showToast("Please fill in all required fields", "error");
    return;
  }

  const totals = calculateTotals();
  const orderTime = new Date().toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" });

  const order = {
    name, phone, address, notes, payment,
    items: cart.map(i => ({ name: i.name, qty: i.qty, price: i.price, total: i.price * i.qty })),
    totals, orderTime,
    orderId: "GC" + Date.now().toString().slice(-8)
  };

  // ----- Save user details + last order to LocalStorage -----
  saveToStorage("bakery_user", { name, phone, address });
  saveToStorage("bakery_last_order", order);

  // ----- UI: show loading spinner -----
  const btn = document.getElementById("placeOrderBtn");
  const btnText = document.getElementById("placeOrderText");
  const spinner = document.getElementById("placeOrderSpinner");
  btn.disabled = true;
  btnText.textContent = "Placing Order...";
  spinner.style.display = "inline-block";

  // ----- Send Email via EmailJS (optional — configure in EMAILJS_GUIDE.md) -----
  sendOrderEmail(order)
    .then(() => finishOrder(order))
    .catch((err) => {
      console.warn("EmailJS not configured or failed:", err);
      // Even if email fails, complete the order locally (no backend dependency)
      finishOrder(order);
    });
}

/* ---------------------------------------------------------
   22. EMAILJS INTEGRATION
   Replace the placeholders below with your own EmailJS
   Service ID, Template ID and Public Key.
   See EMAILJS_GUIDE.md for full setup instructions.
--------------------------------------------------------- */
const EMAILJS_SERVICE_ID = "YOUR_SERVICE_ID";
const EMAILJS_TEMPLATE_ID = "YOUR_TEMPLATE_ID";
const EMAILJS_PUBLIC_KEY = "YOUR_PUBLIC_KEY";

function sendOrderEmail(order) {
  // If EmailJS hasn't been configured, skip silently (still works as a demo)
  if (EMAILJS_SERVICE_ID.startsWith("YOUR_") || typeof emailjs === "undefined") {
    return Promise.reject("EmailJS not configured");
  }

  const itemsList = order.items.map(i => `${i.name} x${i.qty} = ₹${i.total}`).join("\n");

  const templateParams = {
    customer_name: order.name,
    customer_phone: order.phone,
    customer_address: order.address,
    order_notes: order.notes || "—",
    order_items: itemsList,
    order_total: `₹${order.totals.total}`,
    order_time: order.orderTime,
    order_id: order.orderId,
    payment_method: order.payment
  };

  return emailjs.send(EMAILJS_SERVICE_ID, EMAILJS_TEMPLATE_ID, templateParams, EMAILJS_PUBLIC_KEY);
}

/* ---------------------------------------------------------
   23. FINISH ORDER — clear cart, show success page
--------------------------------------------------------- */
function finishOrder(order) {
  // Reset button state (in case user navigates back)
  const btn = document.getElementById("placeOrderBtn");
  const btnText = document.getElementById("placeOrderText");
  const spinner = document.getElementById("placeOrderSpinner");
  btn.disabled = false;
  btnText.textContent = "Place Order";
  spinner.style.display = "none";

  // Clear cart
  cart = [];
  saveCart();

  // Build receipt
  document.getElementById("successName").textContent = order.name;
  const receipt = document.getElementById("orderReceipt");
  receipt.innerHTML = `
    <h4>Order #${order.orderId}</h4>
    ${order.items.map(i => `
      <div class="receipt-row"><span>${i.name} x${i.qty}</span><span>₹${i.total}</span></div>
    `).join("")}
    <div class="receipt-row"><span>Delivery Fee</span><span>${order.totals.delivery === 0 ? "FREE" : "₹" + order.totals.delivery}</span></div>
    ${order.totals.discount > 0 ? `<div class="receipt-row"><span>Discount</span><span>- ₹${order.totals.discount}</span></div>` : ""}
    <div class="receipt-row"><span><strong>Total</strong></span><span><strong>₹${order.totals.total}</strong></span></div>
    <div class="receipt-row"><span>Payment</span><span>${order.payment}</span></div>
    <div class="receipt-row"><span>Delivery Address</span><span>${order.address}</span></div>
    <div class="receipt-row"><span>Order Time</span><span>${order.orderTime}</span></div>
  `;

  // Reset checkout form notes field
  document.getElementById("custNotes").value = "";

  showPage("success");
  showToast("Order Placed Successfully! 🎉");
}

/* ---------------------------------------------------------
   24. NEWSLETTER SUBSCRIPTION (front-end only)
--------------------------------------------------------- */
function subscribeNewsletter(e) {
  e.preventDefault();
  const email = e.target.querySelector("input").value;
  saveToStorage("bakery_newsletter", email);
  showToast("Subscribed! Check your inbox for your 10% discount code 🎁");
  e.target.reset();
}

/* ---------------------------------------------------------
   25. TOAST NOTIFICATIONS
--------------------------------------------------------- */
function showToast(message, type = "success") {
  const container = document.getElementById("toast-container");
  const toast = document.createElement("div");
  toast.className = `toast ${type === "error" ? "error" : ""}`;
  toast.innerHTML = `<span>${type === "error" ? "⚠️" : "✅"}</span> <span>${message}</span>`;
  container.appendChild(toast);
  setTimeout(() => toast.remove(), 3000);
}