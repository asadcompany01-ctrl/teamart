/* ==========================================================================
   TEA Mart Main Application Controller
   ========================================================================== */

function escapeHTML(str) {
  return String(str || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function showToast(message) {
  let container = document.getElementById("toastContainer");
  if (!container) {
    container = document.createElement("div");
    container.id = "toastContainer";
    container.className = "toast-container";
    document.body.appendChild(container);
  }
  const toast = document.createElement("div");
  toast.className = "toast-msg";
  toast.innerHTML = `<i class="fa-solid fa-circle-check" style="color:#FF252D;font-size:16px;"></i><span>${escapeHTML(message)}</span>`;
  container.appendChild(toast);
  setTimeout(() => {
    toast.style.opacity = "0";
    toast.style.transform = "translateX(25px)";
    toast.style.transition = "all 0.25s ease";
    setTimeout(() => toast.remove(), 260);
  }, 3000);
}

function createProductCardHTML(product) {
  const discount = getDiscountPercent(product);
  const inWishlist = WishlistManager.has(product.id);
  const badgeClass = product.badge === "New" ? "badge-new" : product.badge === "Hot" ? "badge-hot" : "badge-sale";

  return `
    <article class="product-card animate-fade-up">
      <div class="product-thumb-wrap">
        <div class="product-badges">
          ${discount > 0 ? `<span class="badge badge-sale">-${discount}%</span>` : ""}
          ${product.badge ? `<span class="badge ${badgeClass}">${escapeHTML(product.badge)}</span>` : ""}
        </div>
        <div class="product-hover-actions">
          <button type="button" class="card-icon-btn ${inWishlist ? "active" : ""}" data-wishlist-btn="${product.id}" onclick="WishlistManager.toggle(${product.id})" aria-label="Add to Wishlist" title="Save to Wishlist">
            <i class="${inWishlist ? "fa-solid" : "fa-regular"} fa-heart"></i>
          </button>
          <button type="button" class="card-icon-btn" onclick="openQuickView(${product.id})" aria-label="Quick View" title="Quick View">
            <i class="fa-regular fa-eye"></i>
          </button>
        </div>
        <a href="product-details.html?id=${product.id}">
          <img src="${product.image}" alt="${escapeHTML(product.title)}" loading="lazy">
        </a>
      </div>
      <div class="product-body">
        <div class="product-meta-top">
          <span class="product-cat-label">${escapeHTML(product.categoryLabel)}</span>
          <span class="product-vendor-tag"><i class="fa-solid fa-store" style="font-size:9px;margin-right:3px;"></i>${escapeHTML(product.vendor)}</span>
        </div>
        <h3 class="product-title"><a href="product-details.html?id=${product.id}">${escapeHTML(product.title)}</a></h3>
        <div class="product-rating">
          <span class="stars">${renderStarsHTML(product.rating)}</span>
          <span class="review-count">(${product.reviews})</span>
        </div>
        <div class="product-price-row">
          <span class="price-current">${formatPrice(product.price)}</span>
          ${product.originalPrice > product.price ? `<span class="price-original">${formatPrice(product.originalPrice)}</span>` : ""}
        </div>
        <button type="button" class="add-to-cart-btn" onclick="CartManager.addItem(${product.id}, 1)">
          <i class="fa-solid fa-cart-plus"></i> Add to Cart
        </button>
      </div>
    </article>
  `;
}

function renderSharedHeader(activePage = "home") {
  const headerMount = document.getElementById("siteHeaderMount");
  if (!headerMount) return;

  const savedCurrency = localStorage.getItem("teamart_currency") || "USD";
  const savedLang = localStorage.getItem("teamart_lang") || "EN";
  const userObj = JSON.parse(localStorage.getItem("teamart_user") || "null");

  const catDropdownLinks = TEAMART_CATEGORIES.map(c => `
    <li>
      <a href="shop.html?category=${c.id}" class="cat-drop-item">
        <span class="cat-drop-left"><i class="fa-solid ${c.icon}"></i> ${escapeHTML(c.name)}</span>
        <i class="fa-solid fa-chevron-right" style="font-size:10px;color:#94A3B8;"></i>
      </a>
    </li>`).join("");

  const catSelectOptions = TEAMART_CATEGORIES.map(c => `<option value="${c.id}">${escapeHTML(c.name)}</option>`).join("");

  headerMount.innerHTML = `
    <header class="site-header">
      <div class="top-bar">
        <div class="container top-bar-inner">
          <div class="top-bar-left">
            <div class="top-promo-pill">
              <span class="highlight">FREE SHIPPING</span>
              <span>On all orders over $75 • Express Worldwide Delivery</span>
            </div>
            <a href="tel:+447473951529" class="top-contact"><i class="fa-solid fa-phone-volume"></i><span>+44 7473951529</span></a>
          </div>
          <div class="top-bar-right">
            <a href="about.html#faqs" class="top-link"><i class="fa-regular fa-circle-question"></i> FAQs</a>
            <span class="top-divider"></span>
            <a href="about.html#tracking" class="top-link"><i class="fa-solid fa-truck-fast"></i> Order Tracking</a>
            <span class="top-divider"></span>
            <select id="langSelector" class="top-select" aria-label="Language">
              <option value="EN" ${savedLang === "EN" ? "selected" : ""}>English (US)</option>
              <option value="ES" ${savedLang === "ES" ? "selected" : ""}>Español</option>
              <option value="FR" ${savedLang === "FR" ? "selected" : ""}>Français</option>
              <option value="AR" ${savedLang === "AR" ? "selected" : ""}>العربية</option>
            </select>
            <span class="top-divider"></span>
            <select id="currencySelector" class="top-select" aria-label="Currency">
              <option value="USD" ${savedCurrency === "USD" ? "selected" : ""}>USD ($)</option>
              <option value="EUR" ${savedCurrency === "EUR" ? "selected" : ""}>EUR (€)</option>
              <option value="GBP" ${savedCurrency === "GBP" ? "selected" : ""}>GBP (£)</option>
              <option value="AED" ${savedCurrency === "AED" ? "selected" : ""}>AED</option>
            </select>
          </div>
        </div>
      </div>

      <div class="main-header">
        <div class="container main-header-inner">
          <div style="display:flex;align-items:center;gap:12px;">
            <button type="button" class="mobile-menu-toggle" id="openMobileDrawer" aria-label="Open Navigation Menu"><i class="fa-solid fa-bars"></i></button>
            <a href="index.html" class="brand-logo">
              <div class="logo-mark"><i class="fa-solid fa-bolt"></i></div>
              <div class="logo-text-wrap">
                <span class="logo-title">TEA<span>Mart</span></span>
                <span class="logo-tagline">Global Marketplace</span>
              </div>
            </a>
          </div>

          <div class="header-search-wrap">
            <form class="search-form" id="headerSearchForm" autocomplete="off">
              <select class="search-cat-select" id="headerSearchCategory" aria-label="Search Category">
                <option value="all">All Categories</option>
                ${catSelectOptions}
              </select>
              <input type="text" id="headerSearchInput" class="search-input" placeholder="Search for electronics, fashion, laptops, home decor...">
              <button type="submit" class="search-submit-btn"><i class="fa-solid fa-magnifying-glass"></i><span>Search</span></button>
            </form>
            <div class="search-suggestions" id="searchSuggestions"></div>
          </div>

          <div class="header-actions">
            <a href="${userObj ? "about.html#tracking" : "login.html"}" class="header-action-item">
              <div class="action-icon-box"><i class="fa-regular fa-user"></i></div>
              <div class="action-text">
                <span class="action-label">${userObj ? "Welcome back" : "Sign In / Join"}</span>
                <span class="action-value">${userObj ? escapeHTML(userObj.name.split(" ")[0]) : "My Account"}</span>
              </div>
            </a>

            <a href="wishlist.html" class="header-action-item">
              <div class="action-icon-box"><i class="fa-regular fa-heart"></i><span class="action-badge" data-wishlist-count>0</span></div>
              <div class="action-text"><span class="action-label">Favorite</span><span class="action-value">Wishlist</span></div>
            </a>

            <a href="cart.html" class="header-action-item">
              <div class="action-icon-box"><i class="fa-solid fa-bag-shopping"></i><span class="action-badge" data-cart-count>0</span></div>
              <div class="action-text"><span class="action-label">Your Cart</span><span class="action-value" data-cart-total>$0.00</span></div>
            </a>
          </div>
        </div>
      </div>

      <nav class="nav-bar" aria-label="Primary Navigation">
        <div class="container nav-bar-inner">
          <div class="all-categories-wrap">
            <button type="button" class="all-categories-btn" id="allCategoriesToggle">
              <span style="display:flex;align-items:center;gap:10px;"><i class="fa-solid fa-layer-group"></i> All Categories</span>
              <i class="fa-solid fa-chevron-down" style="font-size:12px;"></i>
            </button>
            <ul class="categories-dropdown" id="categoriesDropdownMenu">${catDropdownLinks}</ul>
          </div>

          <ul class="main-nav-links">
            <li class="nav-item"><a href="index.html" class="nav-link ${activePage === "home" ? "active" : ""}">Home</a></li>
            <li class="nav-item">
              <a href="shop.html" class="nav-link ${activePage === "shop" ? "active" : ""}">Shop <i class="fa-solid fa-chevron-down" style="font-size:10px;"></i></a>
              <div class="nav-dropdown-menu">
                <a href="shop.html">All Marketplace Products</a>
                <a href="shop.html?category=electronics">Electronics & Audio</a>
                <a href="shop.html?category=fashion">Fashion & Apparel</a>
                <a href="shop.html?category=home">Home & Living</a>
                <a href="product-details.html?id=101">Featured Product View</a>
              </div>
            </li>
            <li class="nav-item"><a href="index.html#featuredDealsSection" class="nav-link">Promotions <span class="nav-badge">Hot</span></a></li>
            <li class="nav-item">
              <a href="about.html" class="nav-link ${activePage === "about" ? "active" : ""}">Pages <i class="fa-solid fa-chevron-down" style="font-size:10px;"></i></a>
              <div class="nav-dropdown-menu">
                <a href="about.html">About TEA Mart</a>
                <a href="about.html#faqs">Help & FAQs</a>
                <a href="about.html#tracking">Order Tracking</a>
                <a href="contact.html">Contact Support</a>
                <a href="login.html">Customer Login</a>
                <a href="register.html">Create Account</a>
              </div>
            </li>
            <li class="nav-item"><a href="shop.html?sale=1" class="nav-link">Special Offers</a></li>
            <li class="nav-item"><a href="about.html#vendors" class="nav-link">Vendors</a></li>
          </ul>

          <a href="shop.html?sale=1" class="nav-promo-banner"><i class="fa-solid fa-fire-flame-curved"></i><span>Flash Sale: Up to 45% OFF Today!</span></a>
        </div>
      </nav>
    </header>

    <div class="drawer-overlay" id="drawerOverlay"></div>
    <aside class="mobile-drawer" id="mobileDrawer" aria-label="Mobile Menu">
      <div style="display:flex;align-items:center;justify-content:space-between;padding-bottom:16px;border-bottom:1px solid #E5E7EB;margin-bottom:16px;">
        <a href="index.html" class="brand-logo">
          <div class="logo-mark" style="width:34px;height:34px;font-size:16px;"><i class="fa-solid fa-bolt"></i></div>
          <span class="logo-title" style="font-size:20px;">TEA<span>Mart</span></span>
        </a>
        <button type="button" id="closeMobileDrawer" style="font-size:20px;color:#222;"><i class="fa-solid fa-xmark"></i></button>
      </div>
      <div style="font-size:12px;font-weight:800;text-transform:uppercase;color:#94A3B8;margin-bottom:10px;">Menu</div>
      <ul style="display:flex;flex-direction:column;gap:10px;margin-bottom:20px;font-weight:600;font-size:14.5px;">
        <li><a href="index.html">Home</a></li>
        <li><a href="shop.html">Shop All Products</a></li>
        <li><a href="shop.html?sale=1">Special Offers</a></li>
        <li><a href="cart.html">Shopping Cart</a></li>
        <li><a href="wishlist.html">My Wishlist</a></li>
        <li><a href="about.html">About & FAQs</a></li>
        <li><a href="about.html#tracking">Order Tracking</a></li>
        <li><a href="contact.html">Contact Us</a></li>
        <li><a href="login.html">Login / Register</a></li>
      </ul>
      <div style="font-size:12px;font-weight:800;text-transform:uppercase;color:#94A3B8;margin-bottom:10px;">Top Categories</div>
      <ul style="display:flex;flex-direction:column;gap:8px;font-size:13.5px;">
        ${TEAMART_CATEGORIES.map(c => `<li><a href="shop.html?category=${c.id}"><i class="fa-solid ${c.icon}" style="width:20px;color:#FF252D;"></i> ${escapeHTML(c.name)}</a></li>`).join("")}
      </ul>
    </aside>
  `;

  const openBtn = document.getElementById("openMobileDrawer");
  const closeBtn = document.getElementById("closeMobileDrawer");
  const drawer = document.getElementById("mobileDrawer");
  const overlay = document.getElementById("drawerOverlay");
  if (openBtn && drawer && overlay) {
    openBtn.addEventListener("click", () => { drawer.classList.add("open"); overlay.classList.add("open"); });
    const closeFn = () => { drawer.classList.remove("open"); overlay.classList.remove("open"); };
    if (closeBtn) closeBtn.addEventListener("click", closeFn);
    overlay.addEventListener("click", closeFn);
  }

  const currSel = document.getElementById("currencySelector");
  if (currSel) {
    currSel.addEventListener("change", () => { localStorage.setItem("teamart_currency", currSel.value); window.location.reload(); });
  }
  const langSel = document.getElementById("langSelector");
  if (langSel) {
    langSel.addEventListener("change", () => { localStorage.setItem("teamart_lang", langSel.value); showToast(`Language switched to ${langSel.options[langSel.selectedIndex].text}`); });
  }

  initHeaderSearch();
  CartManager.updateHeaderBadges();
  WishlistManager.updateHeaderBadges();
}

function renderSharedFooter() {
  const footerMount = document.getElementById("siteFooterMount");
  if (!footerMount) return;

  footerMount.innerHTML = `
    <footer class="site-footer">
      <div class="container">
        <div class="footer-newsletter-bar">
          <div class="newsletter-copy">
            <h3>Subscribe & Get $20 Off Your First Marketplace Order</h3>
            <p>Receive weekly flash-sale alerts, verified vendor coupons, and new product drops.</p>
          </div>
          <form class="newsletter-form" id="footerNewsletterForm" novalidate>
            <input type="email" id="newsletterEmailInput" placeholder="Enter your email address..." required>
            <button type="submit">Subscribe</button>
          </form>
        </div>

        <div class="footer-grid">
          <div>
            <a href="index.html" class="brand-logo">
              <div class="logo-mark"><i class="fa-solid fa-bolt"></i></div>
              <div class="logo-text-wrap">
                <span class="logo-title" style="color:#fff;">TEA<span>Mart</span></span>
                <span class="logo-tagline" style="color:#94A3B8;">Global Marketplace</span>
              </div>
            </a>
            <p class="footer-about-text">TEA Mart is a trusted multi-vendor online marketplace connecting millions of shoppers with verified global brands across electronics, fashion, home living, and daily essentials.</p>
            <div class="footer-socials">
              <a href="https://facebook.com" target="_blank" rel="noopener" class="social-circle" aria-label="Facebook"><i class="fa-brands fa-facebook-f"></i></a>
              <a href="https://twitter.com" target="_blank" rel="noopener" class="social-circle" aria-label="X Twitter"><i class="fa-brands fa-x-twitter"></i></a>
              <a href="https://instagram.com" target="_blank" rel="noopener" class="social-circle" aria-label="Instagram"><i class="fa-brands fa-instagram"></i></a>
              <a href="https://youtube.com" target="_blank" rel="noopener" class="social-circle" aria-label="YouTube"><i class="fa-brands fa-youtube"></i></a>
            </div>
          </div>

          <div>
            <h4 class="footer-col-title">Customer Service</h4>
            <ul class="footer-links">
              <li><a href="about.html#faqs">Help Center & FAQs</a></li>
              <li><a href="about.html#tracking">Track Your Order</a></li>
              <li><a href="contact.html">Returns & Refunds</a></li>
              <li><a href="contact.html">Shipping & Delivery Info</a></li>
              <li><a href="contact.html">Report a Product</a></li>
            </ul>
          </div>

          <div>
            <h4 class="footer-col-title">Top Categories</h4>
            <ul class="footer-links">
              <li><a href="shop.html?category=electronics">Electronics & Audio</a></li>
              <li><a href="shop.html?category=mobiles">Mobiles & Accessories</a></li>
              <li><a href="shop.html?category=fashion">Fashion & Clothing</a></li>
              <li><a href="shop.html?category=gaming">Games & Consoles</a></li>
              <li><a href="shop.html?category=home">Home & Decoration</a></li>
            </ul>
          </div>

          <div>
            <h4 class="footer-col-title">About TEA Mart</h4>
            <ul class="footer-links">
              <li><a href="about.html">About Our Company</a></li>
              <li><a href="about.html#vendors">Sell on TEA Mart</a></li>
              <li><a href="login.html">My Account Login</a></li>
              <li><a href="wishlist.html">Saved Wishlist</a></li>
            </ul>
          </div>

          <div>
            <h4 class="footer-col-title">Contact Us</h4>
            <ul class="footer-contact-list">
              <li><i class="fa-solid fa-location-dot"></i><span>Mercer Way,Tetbury,Gloucestershire,GL8 8GW</span></li>
              <li><i class="fa-solid fa-phone"></i><span>+44 7473951529 (Mon–Sat, 8am–8pm)</span></li>
              <li><i class="fa-solid fa-envelope"></i><span>teamart00832@gmail.com
</span></li>
            </ul>
          </div>
        </div>

        <div class="footer-bottom">
          <p>&copy; 2026 TEA Mart Multi-Vendor Marketplace. All rights reserved.</p>
          <div class="payment-icons" aria-label="Accepted Payment Methods">
            <i class="fa-brands fa-cc-visa" title="Visa"></i>
            <i class="fa-brands fa-cc-mastercard" title="Mastercard"></i>
            <i class="fa-brands fa-cc-amex" title="American Express"></i>
            <i class="fa-brands fa-cc-paypal" title="PayPal"></i>
            <i class="fa-brands fa-cc-apple-pay" title="Apple Pay"></i>
          </div>
        </div>
      </div>
    </footer>

    <div class="modal-backdrop" id="quickViewModal" role="dialog" aria-modal="true" aria-labelledby="qvTitle">
      <div class="modal-dialog">
        <button type="button" class="modal-close-btn" onclick="closeQuickView()" aria-label="Close Quick View"><i class="fa-solid fa-xmark"></i></button>
        <div id="quickViewBody"></div>
      </div>
    </div>
  `;

  const nlForm = document.getElementById("footerNewsletterForm");
  if (nlForm) {
    nlForm.addEventListener("submit", e => {
      e.preventDefault();
      const emailInput = document.getElementById("newsletterEmailInput");
      const val = emailInput.value.trim();
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val)) {
        showToast("Please enter a valid email address.");
        emailInput.focus();
        return;
      }
      showToast("Subscribed! Check your inbox for your $20 welcome coupon.");
      emailInput.value = "";
    });
  }

  const qvModal = document.getElementById("quickViewModal");
  if (qvModal) qvModal.addEventListener("click", e => { if (e.target === qvModal) closeQuickView(); });
  document.addEventListener("keydown", e => { if (e.key === "Escape") closeQuickView(); });
}

function openQuickView(productId) {
  const product = TEAMART_PRODUCTS.find(p => p.id === Number(productId));
  const modal = document.getElementById("quickViewModal");
  const body = document.getElementById("quickViewBody");
  if (!product || !modal || !body) return;

  const discount = getDiscountPercent(product);
  const inWishlist = WishlistManager.has(product.id);

  body.innerHTML = `
    <div class="qv-grid">
      <div class="qv-image-box"><img src="${product.image}" alt="${escapeHTML(product.title)}"></div>
      <div>
        <div style="display:flex;align-items:center;gap:8px;margin-bottom:10px;">
          <span class="badge badge-vendor"><i class="fa-solid fa-store"></i> ${escapeHTML(product.vendor)}</span>
          ${discount > 0 ? `<span class="badge badge-sale">Save ${discount}%</span>` : ""}
          <span style="font-size:12px;color:#16A34A;font-weight:700;"><i class="fa-solid fa-check-circle"></i> In Stock (${product.stock})</span>
        </div>
        <h2 id="qvTitle" style="font-size:22px;font-weight:800;line-height:1.25;margin-bottom:10px;">${escapeHTML(product.title)}</h2>
        <div class="product-rating" style="margin-bottom:14px;">
          <span class="stars">${renderStarsHTML(product.rating)}</span>
          <span style="font-weight:700;">${product.rating}</span>
          <span class="review-count">(${product.reviews} verified customer reviews)</span>
        </div>
        <div style="display:flex;align-items:baseline;gap:12px;margin-bottom:16px;">
          <span style="font-size:28px;font-weight:800;color:#FF252D;">${formatPrice(product.price)}</span>
          ${product.originalPrice > product.price ? `<span style="font-size:16px;color:#94A3B8;text-decoration:line-through;">${formatPrice(product.originalPrice)}</span>` : ""}
        </div>
        <p style="font-size:14px;color:#475569;line-height:1.65;margin-bottom:20px;">${escapeHTML(product.description)}</p>
        <div style="font-size:12.5px;color:#64748B;margin-bottom:20px;"><strong>SKU:</strong> ${product.sku} &nbsp;|&nbsp; <strong>Category:</strong> ${escapeHTML(product.categoryLabel)}</div>
        <div style="display:flex;align-items:center;gap:12px;flex-wrap:wrap;">
          <div class="qty-control">
            <button type="button" class="qty-btn" onclick="stepQvQty(-1)">-</button>
            <input type="number" id="qvQtyInput" class="qty-input" value="1" min="1" max="50">
            <button type="button" class="qty-btn" onclick="stepQvQty(1)">+</button>
          </div>
          <button type="button" class="btn btn-primary" onclick="CartManager.addItem(${product.id}, document.getElementById('qvQtyInput').value); closeQuickView();"><i class="fa-solid fa-cart-plus"></i> Add to Cart</button>
          <button type="button" class="btn btn-outline" onclick="WishlistManager.toggle(${product.id}); openQuickView(${product.id});"><i class="${inWishlist ? "fa-solid" : "fa-regular"} fa-heart" style="color:#FF252D;"></i> ${inWishlist ? "Saved" : "Wishlist"}</button>
        </div>
        <div style="margin-top:16px;"><a href="product-details.html?id=${product.id}" style="font-size:13px;font-weight:700;color:#FF252D;">View Full Product Specifications <i class="fa-solid fa-arrow-right"></i></a></div>
      </div>
    </div>
  `;
  modal.classList.add("open");
}

function stepQvQty(delta) {
  const input = document.getElementById("qvQtyInput");
  if (input) input.value = Math.max(1, (parseInt(input.value, 10) || 1) + delta);
}

function closeQuickView() {
  const modal = document.getElementById("quickViewModal");
  if (modal) modal.classList.remove("open");
}

function initHeroSlider() {
  const slides = document.querySelectorAll(".hero-slide");
  const dots = document.querySelectorAll(".slider-dot");
  const prevBtn = document.getElementById("heroPrevBtn");
  const nextBtn = document.getElementById("heroNextBtn");
  if (!slides.length) return;

  let current = 0;
  let timer = null;

  function goToSlide(idx) {
    current = (idx + slides.length) % slides.length;
    slides.forEach((s, i) => s.classList.toggle("active", i === current));
    dots.forEach((d, i) => d.classList.toggle("active", i === current));
  }

  function startAuto() { stopAuto(); timer = setInterval(() => goToSlide(current + 1), 5500); }
  function stopAuto() { if (timer) clearInterval(timer); }

  if (prevBtn) prevBtn.addEventListener("click", () => { goToSlide(current - 1); startAuto(); });
  if (nextBtn) nextBtn.addEventListener("click", () => { goToSlide(current + 1); startAuto(); });
  dots.forEach((dot, idx) => dot.addEventListener("click", () => { goToSlide(idx); startAuto(); }));

  const sliderBox = document.getElementById("heroSliderBox");
  if (sliderBox) {
    sliderBox.addEventListener("mouseenter", stopAuto);
    sliderBox.addEventListener("mouseleave", startAuto);
  }
  startAuto();
}

function initCountdownTimer() {
  const daysEl = document.getElementById("cdDays");
  const hoursEl = document.getElementById("cdHours");
  const minsEl = document.getElementById("cdMins");
  const secsEl = document.getElementById("cdSecs");
  if (!daysEl || !hoursEl || !minsEl || !secsEl) return;

  let endTime = Number(sessionStorage.getItem("teamart_deal_end"));
  if (!endTime || endTime <= Date.now()) {
    endTime = Date.now() + (3 * 86400 + 14 * 3600 + 42 * 60) * 1000;
    sessionStorage.setItem("teamart_deal_end", String(endTime));
  }

  function tick() {
    const diff = Math.max(0, endTime - Date.now());
    daysEl.textContent = String(Math.floor(diff / 86400000)).padStart(2, "0");
    hoursEl.textContent = String(Math.floor((diff % 86400000) / 3600000)).padStart(2, "0");
    minsEl.textContent = String(Math.floor((diff % 3600000) / 60000)).padStart(2, "0");
    secsEl.textContent = String(Math.floor((diff % 60000) / 1000)).padStart(2, "0");
  }
  tick();
  setInterval(tick, 1000);
}

function renderHomepageSections() {
  const tickerTrack = document.getElementById("trendingTickerTrack");
  if (tickerTrack) {
    tickerTrack.innerHTML = TEAMART_PRODUCTS.filter(p => p.trending).map(p => {
      const off = getDiscountPercent(p);
      return `<a href="product-details.html?id=${p.id}" class="ticker-item"><img src="${p.image}" alt="${escapeHTML(p.title)}"><div class="ticker-info"><div class="ticker-title">${escapeHTML(p.title)}</div><div class="ticker-prices"><span class="ticker-curr">${formatPrice(p.price)}</span><span class="ticker-old">${formatPrice(p.originalPrice)}</span>${off > 0 ? `<span class="ticker-off">-${off}%</span>` : ""}</div></div></a>`;
    }).join("");
  }

  const catGrid = document.getElementById("circularCategoriesGrid");
  if (catGrid) {
    catGrid.innerHTML = TEAMART_CATEGORIES.map(c => `<a href="shop.html?category=${c.id}" class="cat-circle-card"><div class="cat-circle-img-wrap"><img src="${c.image}" alt="${escapeHTML(c.name)}" loading="lazy"></div><span class="cat-circle-name">${escapeHTML(c.name)}</span><span class="cat-circle-count">${c.count} Products</span></a>`).join("");
  }

  const dealsGrid = document.getElementById("featuredDealsGrid");
  const dealTabs = document.querySelectorAll(".deal-tab-btn");
  function renderDealTab(tabKey) {
    if (dealsGrid) dealsGrid.innerHTML = TEAMART_PRODUCTS.filter(p => p.dealTab === tabKey).slice(0, 3).map(createProductCardHTML).join("");
  }
  if (dealsGrid && dealTabs.length) {
    renderDealTab("fashion");
    dealTabs.forEach(btn => btn.addEventListener("click", () => {
      dealTabs.forEach(b => b.classList.remove("active"));
      btn.classList.add("active");
      renderDealTab(btn.getAttribute("data-deal-tab"));
    }));
  }

  const top10Grid = document.getElementById("weeklyTop10Grid");
  if (top10Grid) {
    const top10 = TEAMART_PRODUCTS.filter(p => p.topSellerRank !== null).sort((a, b) => a.topSellerRank - b.topSellerRank).slice(0, 10);
    top10Grid.innerHTML = top10.map((p, idx) => `
      <div class="top10-item">
        <span class="top10-rank">${idx + 1}</span>
        <a href="product-details.html?id=${p.id}"><img src="${p.image}" alt="${escapeHTML(p.title)}" loading="lazy"></a>
        <div class="top10-info">
          <div class="top10-title"><a href="product-details.html?id=${p.id}">${escapeHTML(p.title)}</a></div>
          <div class="product-rating" style="margin:3px 0;"><span class="stars" style="font-size:11px;">${renderStarsHTML(p.rating)}</span><span class="review-count" style="font-size:11px;">(${p.reviews})</span></div>
          <div class="top10-bottom">
            <div><span style="font-weight:800;color:#FF252D;font-size:14.5px;">${formatPrice(p.price)}</span><span style="font-size:11.5px;color:#94A3B8;text-decoration:line-through;margin-left:4px;">${formatPrice(p.originalPrice)}</span></div>
            <button type="button" class="btn btn-primary btn-sm" style="padding:5px 10px;font-size:11.5px;" onclick="CartManager.addItem(${p.id}, 1)"><i class="fa-solid fa-plus"></i> Cart</button>
          </div>
        </div>
      </div>`).join("");
  }

  [
    { elId: "gridFashionSection", cats: ["fashion", "shoes"] },
    { elId: "gridElectronicsSection", cats: ["electronics", "computers", "cameras"] },
    { elId: "gridHomeSection", cats: ["home", "patio"] },
    { elId: "gridMobileSection", cats: ["mobiles"] },
    { elId: "gridBeautySection", cats: ["beauty", "jewelry"] },
    { elId: "gridGrocerySection", cats: ["grocery"] }
  ].forEach(cfg => {
    const el = document.getElementById(cfg.elId);
    if (el) el.innerHTML = TEAMART_PRODUCTS.filter(p => cfg.cats.includes(p.category)).slice(0, 4).map(createProductCardHTML).join("");
  });
}

document.addEventListener("DOMContentLoaded", () => {
  const pageId = document.body.getAttribute("data-page") || "home";
  renderSharedHeader(pageId);
  renderSharedFooter();
  if (pageId === "home") {
    initHeroSlider();
    initCountdownTimer();
    renderHomepageSections();
  }
});
