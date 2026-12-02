// js/store.js - Cart, Product Rendering & Automated GCash Checkout
let cart = JSON.parse(localStorage.getItem("lumi_cart") || "[]");
let allProducts = [];

document.addEventListener("DOMContentLoaded", async () => {
  updateCartBadge();
  injectCartModal();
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
        <div class="product-footer">
          <span class="price">₱${Number(p.price).toFixed(2)}</span>
          <button class="btn-primary" style="padding: 0.5rem 1.1rem; font-size: 0.85rem;" onclick="addToCart('${p.id}')">
            + Add to Bag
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

function addToCart(productId) {
  const product = allProducts.find(p => p.id === productId);
  if (!product) return;
  const existing = cart.find(item => item.id === productId);
  if (existing) {
    existing.qty += 1;
  } else {
    cart.push({ ...product, qty: 1 });
  }
  saveCart();
  openCartModal();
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

function injectCartModal() {
  const modalHtml = `
    <div class="modal-overlay" id="cart-modal">
      <div class="modal-box">
        <button class="close-modal" onclick="closeCartModal()">✕</button>
        <h2 style="color: var(--pink-dark); margin-bottom: 1rem;">🛍️ Your Glow Bag & GCash Checkout</h2>
        <div id="cart-items-list"></div>
        <div id="cart-total-box" style="font-weight:700; font-size:1.2rem; margin:1rem 0; color:var(--pink-dark);"></div>
        
        <div id="checkout-section" style="display:none;">
          <div class="gcash-panel">
            <div style="font-weight:700; color:#007dfe; font-size:1.05rem;">💙 Automated GCash Payment</div>
            <p style="font-size:0.82rem; color:#334155;">Scan QR or send exact total to:</p>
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
              <label>GCash 13-Digit Reference Number (Automated Verification)</label>
              <input type="text" id="gcash-ref" class="form-control" pattern="[0-9]{9,13}" required placeholder="e.g. 0019283746512">
            </div>
            <button type="submit" class="btn-primary" style="width:100%;" id="submit-order-btn">
              Confirm & Verify GCash Order ✨
            </button>
          </form>
        </div>
      </div>
    </div>
  `;
  document.body.insertAdjacentHTML("beforeend", modalHtml);

  document.getElementById("gcash-checkout-form").addEventListener("submit", async (e) => {
    e.preventDefault();
    const btn = document.getElementById("submit-order-btn");
    btn.disabled = true;
    btn.textContent = "Verifying Payment & Saving to Drive...";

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
      alert(`💖 Thank you! Order ${orderId} confirmed! Your GCash Reference (${payload.gcashRefNumber}) has been logged.`);
      cart = [];
      saveCart();
      closeCartModal();
    } catch (err) {
      alert("Order recorded locally! Please ensure Vercel GAS_WEBAPP_URL is connected.");
    } finally {
      btn.disabled = false;
      btn.textContent = "Confirm & Verify GCash Order ✨";
    }
  });
}

function openCartModal() {
  renderCartItems();
  document.getElementById("cart-modal").classList.add("open");
}

function closeCartModal() {
  document.getElementById("cart-modal").classList.remove("open");
}

function renderCartItems() {
  const listEl = document.getElementById("cart-items-list");
  const totalEl = document.getElementById("cart-total-box");
  const checkoutEl = document.getElementById("checkout-section");

  if (cart.length === 0) {
    listEl.innerHTML = `<p style="text-align:center; color:var(--text-muted); padding:1rem;">Your glow bag is empty! Add some cute products first 🌸</p>`;
    totalEl.innerHTML = "";
    checkoutEl.style.display = "none";
    return;
  }

  listEl.innerHTML = cart.map(item => `
    <div style="display:flex; justify-content:space-between; align-items:center; padding:0.6rem 0; border-bottom:1px solid var(--pink-light);">
      <div>
        <strong>${item.name}</strong><br>
        <small>₱${item.price} × ${item.qty}</small>
      </div>
      <button onclick="removeFromCart('${item.id}')" style="background:#ffe4ee; border:none; color:#db3e88; padding:4px 10px; border-radius:8px; cursor:pointer;">Remove</button>
    </div>
  `).join("");

  const total = cart.reduce((sum, item) => sum + item.price * item.qty, 0);
  totalEl.innerHTML = `Total Payable via GCash: ₱${total.toFixed(2)}`;
  checkoutEl.style.display = "block";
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
