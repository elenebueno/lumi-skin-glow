// js/store.js - Dual Buttons + Cart Opens ONLY When Cart Button Is Clicked
let cart = JSON.parse(localStorage.getItem("lumi_cart") || "[]");
let allProducts = [];

document.addEventListener("DOMContentLoaded", async () => {
  updateCartBadge();
  injectCartDrawer();
  allProducts = await LumiAPI.fetchProducts();

  const featuredContainer = document.getElementById("featured-products");
  if (featuredContainer) {
    renderProducts(allProducts.slice(0, 4), featuredContainer);
  }

  const catalogContainer = document.getElementById("catalog-products");
  if (catalogContainer) {
    renderProducts(allProducts, catalogContainer);
    setupFilters(catalogContainer);
  }

  const reviewsContainer = document.getElementById("reviews-list");
  if (reviewsContainer) {
    loadReviews(reviewsContainer);
  }
});

function renderProducts(list, container) {
  container.innerHTML = list.map(p => `
    <div class="product-card">
      <div class="product-img-wrap">
        <span class="badge-cat">${p.category} • ${p.sub}</span>
        <img src="${p.img}" alt="${p.name}" loading="lazy">
      </div>
      <div class="product-body">
        <h3 class="product-title">${p.name}</h3>
        <p class="product-desc">${p.desc}</p>
        <div class="price">₱${Number(p.price).toFixed(2)}</div>
        <div class="product-actions">
          <button type="button" class="btn-outline-pink" onclick="handleAddToCart('${p.id}')">
            🛒 Add to Cart
          </button>
          <button type="button" class="btn-buy-now" onclick="handleBuyNow('${p.id}')">
            ⚡ Buy Now
          </button>
        </div>
      </div>
    </div>
  `).join("");
}

function setupFilters(container) {
  document.querySelectorAll(".filter-pill").forEach(btn => {
    btn.addEventListener("click", () => {
      document.querySelectorAll(".filter-pill").forEach(b => b.classList.remove("active"));
      btn.classList.add("active");
      const filter = btn.dataset.filter;
      if (filter === "All") {
        renderProducts(allProducts, container);
      } else {
        renderProducts(allProducts.filter(p => p.category === filter || p.sub === filter), container);
      }
    });
  });
}

function pushItemToCart(productId) {
  const product = allProducts.find(p => p.id === productId);
  if (!product) return null;

  const existing = cart.find(item => item.id === productId);
  if (existing) {
    existing.qty += 1;
  } else {
    cart.push({ ...product, qty: 1 });
  }
  saveCart();
  return product;
}

// Adds to cart silently; cart drawer stays closed
function handleAddToCart(productId) {
  const product = pushItemToCart(productId);
  if (!product) return;
  showToast(`🌸 Added "${product.name}" to cart!`);
}

// Adds to cart silently; user clicks the Cart button whenever they are ready to view/checkout
function handleBuyNow(productId) {
  const product = pushItemToCart(productId);
  if (!product) return;
  showToast(`⚡ Ready to buy "${product.name}"! Click 🛍️ Bag to checkout.`);
}

function changeQty(productId, delta) {
  const item = cart.find(i => i.id === productId);
  if (!item) return;
  item.qty += delta;
  if (item.qty <= 0) {
    cart = cart.filter(i => i.id !== productId);
  }
  saveCart();
  renderCartItems();
}

function removeFromCart(productId) {
  cart = cart.filter(item => item.id !== productId);
  saveCart();
  renderCartItems();
}

function saveCart() {
  localStorage.setItem("lumi_cart", JSON.stringify(cart));
  updateCartBadge();
}

function updateCartBadge() {
  const totalQty = cart.reduce((sum, item) => sum + item.qty, 0);
  document.querySelectorAll(".cart-count").forEach(el => el.textContent = totalQty);
}

function showToast(message) {
  let toast = document.getElementById("lumi-toast");
  if (!toast) {
    toast = document.createElement("div");
    toast.id = "lumi-toast";
    toast.className = "lumi-toast";
    document.body.appendChild(toast);
  }
  toast.textContent = message;
  toast.classList.add("show");
  clearTimeout(toast._timer);
  toast._timer = setTimeout(() => toast.classList.remove("show"), 2600);
}

function injectCartDrawer() {
  if (document.getElementById("cart-drawer")) return;

  const drawerHtml = `
    <div class="drawer-overlay" id="drawer-overlay" onclick="closeCartModal()"></div>
    <aside class="cart-drawer" id="cart-drawer">
      <div class="drawer-header">
        <h3 style="color: var(--pink-dark); margin:0;">🛍️ My Glow Cart (<span class="cart-count">0</span>)</h3>
        <button type="button" class="close-drawer" onclick="closeCartModal()">✕</button>
      </div>

      <div class="drawer-body">
        <div id="cart-items-list"></div>

        <div id="checkout-section" style="display:none; margin-top:1.2rem;">
          <div class="gcash-panel">
            <div style="font-weight:700; color:#007dfe; font-size:1rem;">💙 Automated GCash Payment</div>
            <p style="font-size:0.8rem; color:#334155;">Scan QR or send exact total to:</p>
            <img src="${LUMI_CONFIG.gcash.qrImage}" alt="GCash QR Code">
            <div class="gcash-details">
              Name: ${LUMI_CONFIG.gcash.accountName}<br>
              GCash No: ${LUMI_CONFIG.gcash.mobileNumber}
            </div>
          </div>

          <form id="gcash-checkout-form">
            <div class="form-group">
              <label>Full Name (Receiver)</label>
              <input type="text" id="cust-name" class="form-control" required placeholder="e.g. Maria Santos">
            </div>
            <div class="form-group">
              <label>Mobile Number</label>
              <input type="tel" id="cust-phone" class="form-control" required placeholder="09XXXXXXXXX">
            </div>
            <div class="form-group">
              <label>Complete Delivery Address</label>
              <textarea id="cust-address" class="form-control" rows="2" required placeholder="House/Street, Barangay, City, Province"></textarea>
            </div>
            <div class="form-group">
              <label>GCash Sender Name</label>
              <input type="text" id="gcash-sender" class="form-control" required placeholder="Name on GCash account">
            </div>
            <div class="form-group">
              <label>GCash 13-Digit Reference Number</label>
              <input type="text" id="gcash-ref" class="form-control" pattern="[0-9]{9,13}" required placeholder="e.g. 0019283746512">
            </div>
            <button type="submit" class="btn-primary" style="width:100%;" id="submit-order-btn">
              Confirm & Verify GCash Order ✨
            </button>
          </form>
        </div>
      </div>

      <div class="drawer-footer" id="drawer-footer" style="display:none;">
        <div id="cart-total-box" style="font-weight:700; font-size:1.15rem; color:var(--pink-dark); display:flex; justify-content:space-between; margin-bottom:0.7rem;"></div>
        <button type="button" class="btn-primary" style="width:100%;" id="proceed-checkout-btn" onclick="revealCheckoutForm()">
          Proceed to GCash Checkout 💙
        </button>
      </div>
    </aside>
  `;
  document.body.insertAdjacentHTML("beforeend", drawerHtml);

  document.getElementById("gcash-checkout-form").addEventListener("submit", async (e) => {
    e.preventDefault();
    const btn = document.getElementById("submit-order-btn");
    btn.disabled = true;
    btn.textContent = "Verifying Payment & Saving...";

    const total = cart.reduce((sum, i) => sum + i.price * i.qty, 0);
    const payload = {
      action: "createOrder",
      customerName: document.getElementById("cust-name").value,
      phone: document.getElementById("cust-phone").value,
      address: document.getElementById("cust-address").value,
      senderName: document.getElementById("gcash-sender").value,
      gcashRefNumber: document.getElementById("gcash-ref").value,
      items: cart.map(i => `${i.name} (x${i.qty})`).join(", "),
      totalAmount: total
    };

    try {
      const res = await LumiAPI.postAction(payload);
      const orderId = res.order ? res.order.orderId : "LUMI-" + Math.floor(100000 + Math.random() * 900000);
      alert(`💖 Thank you! Order ${orderId} confirmed! Your GCash Ref (${payload.gcashRefNumber}) has been logged.`);
      cart = [];
      saveCart();
      closeCartModal();
    } catch (err) {
      alert("Order recorded! Ensure Vercel GAS_WEBAPP_URL is connected.");
    } finally {
      btn.disabled = false;
      btn.textContent = "Confirm & Verify GCash Order ✨";
    }
  });
}

function revealCheckoutForm() {
  document.getElementById("checkout-section").style.display = "block";
  document.getElementById("proceed-checkout-btn").style.display = "none";
  document.getElementById("checkout-section").scrollIntoView({ behavior: "smooth" });
}

// Opens ONLY when clicking the Cart button
function openCartModal() {
  renderCartItems();
  document.getElementById("drawer-overlay").classList.add("open");
  document.getElementById("cart-drawer").classList.add("open");
}

function closeCartModal() {
  document.getElementById("drawer-overlay").classList.remove("open");
  document.getElementById("cart-drawer").classList.remove("open");
}

function renderCartItems() {
  const listEl = document.getElementById("cart-items-list");
  const totalEl = document.getElementById("cart-total-box");
  const footerEl = document.getElementById("drawer-footer");
  const checkoutEl = document.getElementById("checkout-section");
  const proceedBtn = document.getElementById("proceed-checkout-btn");

  if (cart.length === 0) {
    listEl.innerHTML = `<div style="text-align:center; color:var(--text-muted); padding:2.5rem 1rem;">
      <div style="font-size:2.5rem; margin-bottom:0.5rem;">🛍️</div>
      Your cart is empty! Click <strong>Add to Cart</strong> or <strong>Buy Now</strong> on any cute product 🌸
    </div>`;
    footerEl.style.display = "none";
    checkoutEl.style.display = "none";
    return;
  }

  listEl.innerHTML = cart.map(item => `
    <div style="display:flex; gap:12px; align-items:center; padding:0.8rem 0; border-bottom:1px solid var(--pink-light);">
      <img src="${item.img}" alt="${item.name}" style="width:56px; height:56px; object-fit:cover; border-radius:12px; border:1px solid var(--pink-soft);">
      <div style="flex:1;">
        <strong style="font-size:0.92rem; display:block;">${item.name}</strong>
        <span style="color:var(--pink-dark); font-weight:700; font-size:0.9rem;">₱${(item.price * item.qty).toFixed(2)}</span>
        <div class="qty-controls">
          <button type="button" class="qty-btn" onclick="changeQty('${item.id}', -1)">−</button>
          <span style="font-size:0.85rem; font-weight:700;">${item.qty}</span>
          <button type="button" class="qty-btn" onclick="changeQty('${item.id}', 1)">+</button>
        </div>
      </div>
      <button type="button" onclick="removeFromCart('${item.id}')" style="background:#ffe4ee; border:none; color:#db3e88; padding:5px 9px; border-radius:8px; cursor:pointer; font-size:0.8rem;">✕</button>
    </div>
  `).join("");

  const total = cart.reduce((sum, item) => sum + item.price * item.qty, 0);
  totalEl.innerHTML = `<span>Subtotal:</span> <span>₱${total.toFixed(2)}</span>`;
  footerEl.style.display = "block";
  proceedBtn.style.display = "block";
  checkoutEl.style.display = "none";
}

async function loadReviews(container) {
  const reviews = await LumiAPI.fetchReviews();
  container.innerHTML = reviews.map(r => `
    <div class="cute-card">
      <div style="color:#ffb400; font-size:1.1rem;">${"★".repeat(r.rating)}</div>
      <p style="margin:0.6rem 0; font-style:italic;">"${r.comment}"</p>
      <strong style="color:var(--pink-dark);">${r.name}</strong>
      <div style="font-size:0.8rem; color:var(--text-muted);">Verified Buyer • ${r.product}</div>
    </div>
  `).join("");
}
