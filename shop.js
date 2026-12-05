/* ==========================================================================
   TEA Mart Inner Pages Controller
   ========================================================================== */

function getUrlParam(name) {
  return new URLSearchParams(window.location.search).get(name);
}

function initShopPage() {
  const grid = document.getElementById("shopProductsGrid");
  if (!grid) return;

  const countLabel = document.getElementById("shopResultCount");
  const sortSelect = document.getElementById("shopSortSelect");
  const priceRange = document.getElementById("shopPriceRange");
  const priceValLabel = document.getElementById("shopPriceValue");
  const ratingRadios = document.querySelectorAll('input[name="ratingFilter"]');
  const resetBtn = document.getElementById("resetFiltersBtn");
  const catFilterWrap = document.getElementById("shopCategoryFilters");
  const saleOnlyCheck = document.getElementById("saleOnlyFilter");

  const initialCat = getUrlParam("category") || "all";
  const initialSearch = (getUrlParam("search") || "").trim();
  const initialSale = getUrlParam("sale") === "1";

  if (saleOnlyCheck && initialSale) saleOnlyCheck.checked = true;
  const headerInput = document.getElementById("headerSearchInput");
  if (headerInput && initialSearch) headerInput.value = initialSearch;

  if (catFilterWrap) {
    catFilterWrap.innerHTML =
      `<label class="filter-check-item"><input type="radio" name="catFilter" value="all" ${initialCat === "all" ? "checked" : ""}> All Categories (${TEAMART_PRODUCTS.length})</label>` +
      TEAMART_CATEGORIES.map(c => {
        const cnt = TEAMART_PRODUCTS.filter(p => p.category === c.id).length;
        return `<label class="filter-check-item"><input type="radio" name="catFilter" value="${c.id}" ${initialCat === c.id ? "checked" : ""}> ${escapeHTML(c.name)} (${cnt})</label>`;
      }).join("");
  }

  function applyFiltersAndRender() {
    const selectedCatEl = document.querySelector('input[name="catFilter"]:checked');
    const selectedCat = selectedCatEl ? selectedCatEl.value : "all";
    const maxPrice = priceRange ? Number(priceRange.value) : 2000;
    if (priceValLabel) priceValLabel.textContent = formatPrice(maxPrice);

    const selectedRatingEl = document.querySelector('input[name="ratingFilter"]:checked');
    const minRating = selectedRatingEl ? Number(selectedRatingEl.value) : 0;
    const onlySale = saleOnlyCheck ? saleOnlyCheck.checked : false;
    const sortBy = sortSelect ? sortSelect.value : "featured";
    const searchQ = (headerInput ? headerInput.value : initialSearch).trim().toLowerCase();

    let results = TEAMART_PRODUCTS.filter(p => {
      if (selectedCat !== "all" && p.category !== selectedCat) return false;
      if (p.price > maxPrice) return false;
      if (p.rating < minRating) return false;
      if (onlySale && getDiscountPercent(p) <= 0) return false;
      if (searchQ && !p.title.toLowerCase().includes(searchQ) && !p.categoryLabel.toLowerCase().includes(searchQ) && !p.vendor.toLowerCase().includes(searchQ)) return false;
      return true;
    });

    if (sortBy === "price-asc") results.sort((a, b) => a.price - b.price);
    else if (sortBy === "price-desc") results.sort((a, b) => b.price - a.price);
    else if (sortBy === "newest") results.sort((a, b) => (b.isNew ? 1 : 0) - (a.isNew ? 1 : 0) || b.id - a.id);
    else if (sortBy === "rating") results.sort((a, b) => b.rating - a.rating);

    if (countLabel) countLabel.textContent = `Showing ${results.length} of ${TEAMART_PRODUCTS.length} products`;

    if (results.length === 0) {
      grid.innerHTML = `<div style="grid-column:1/-1;text-align:center;padding:54px 20px;background:#F8FAFC;border-radius:12px;border:1px dashed #CBD5E1;"><h3 style="font-size:18px;font-weight:800;margin-bottom:6px;">No matching products found</h3><p style="font-size:14px;color:#64748B;margin-bottom:16px;">Try clearing your active filters or searching for another keyword.</p><button type="button" class="btn btn-primary btn-sm" onclick="document.getElementById('resetFiltersBtn').click()">Reset All Filters</button></div>`;
      return;
    }
    grid.innerHTML = results.map(createProductCardHTML).join("");
  }

  document.querySelectorAll('input[name="catFilter"]').forEach(r => r.addEventListener("change", applyFiltersAndRender));
  ratingRadios.forEach(r => r.addEventListener("change", applyFiltersAndRender));
  if (priceRange) priceRange.addEventListener("input", applyFiltersAndRender);
  if (sortSelect) sortSelect.addEventListener("change", applyFiltersAndRender);
  if (saleOnlyCheck) saleOnlyCheck.addEventListener("change", applyFiltersAndRender);

  if (resetBtn) {
    resetBtn.addEventListener("click", () => {
      const allRadio = document.querySelector('input[name="catFilter"][value="all"]');
      if (allRadio) allRadio.checked = true;
      const zeroRating = document.querySelector('input[name="ratingFilter"][value="0"]');
      if (zeroRating) zeroRating.checked = true;
      if (priceRange) priceRange.value = 2000;
      if (saleOnlyCheck) saleOnlyCheck.checked = false;
      if (sortSelect) sortSelect.value = "featured";
      if (headerInput) headerInput.value = "";
      applyFiltersAndRender();
    });
  }
  applyFiltersAndRender();
}

function initProductDetailsPage() {
  const container = document.getElementById("productDetailsMount");
  if (!container) return;

  const id = Number(getUrlParam("id")) || 101;
  const product = TEAMART_PRODUCTS.find(p => p.id === id) || TEAMART_PRODUCTS[0];
  const discount = getDiscountPercent(product);
  const inWishlist = WishlistManager.has(product.id);

  const bcTitle = document.getElementById("pdBreadcrumbTitle");
  if (bcTitle) bcTitle.textContent = product.title;

  container.innerHTML = `
    <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(310px,1fr));gap:36px;align-items:start;">
      <div style="background:#F8FAFC;border:1px solid #E5E7EB;border-radius:16px;padding:24px;"><img src="${product.image}" alt="${escapeHTML(product.title)}" style="width:100%;aspect-ratio:1/1;object-fit:cover;border-radius:12px;"></div>
      <div>
        <div style="display:flex;align-items:center;gap:10px;margin-bottom:12px;flex-wrap:wrap;">
          <span class="badge badge-vendor"><i class="fa-solid fa-store"></i> Sold by ${escapeHTML(product.vendor)}</span>
          ${discount > 0 ? `<span class="badge badge-sale">-${discount}% OFF</span>` : ""}
          <span style="font-size:13px;color:#16A34A;font-weight:700;"><i class="fa-solid fa-circle-check"></i> In Stock (${product.stock} units ready)</span>
        </div>
        <h1 style="font-size:28px;font-weight:800;line-height:1.25;margin-bottom:12px;">${escapeHTML(product.title)}</h1>
        <div class="product-rating" style="font-size:14px;margin-bottom:18px;"><span class="stars">${renderStarsHTML(product.rating)}</span><strong>${product.rating}</strong><span class="review-count">(${product.reviews} Verified Customer Reviews)</span></div>
        <div style="background:#F4F5F7;padding:18px 20px;border-radius:12px;margin-bottom:20px;display:flex;align-items:baseline;gap:14px;">
          <span style="font-size:32px;font-weight:800;color:#FF252D;">${formatPrice(product.price)}</span>
          ${product.originalPrice > product.price ? `<span style="font-size:18px;color:#94A3B8;text-decoration:line-through;">${formatPrice(product.originalPrice)}</span>` : ""}
        </div>
        <p style="font-size:15px;color:#475569;line-height:1.7;margin-bottom:24px;">${escapeHTML(product.description)}</p>
        <div style="display:flex;align-items:center;gap:14px;flex-wrap:wrap;margin-bottom:22px;">
          <div class="qty-control">
            <button type="button" class="qty-btn" onclick="const i=document.getElementById('pdQty'); i.value=Math.max(1, Number(i.value)-1)">-</button>
            <input type="number" id="pdQty" class="qty-input" value="1" min="1" max="50">
            <button type="button" class="qty-btn" onclick="const i=document.getElementById('pdQty'); i.value=Number(i.value)+1">+</button>
          </div>
          <button type="button" class="btn btn-primary" onclick="CartManager.addItem(${product.id}, document.getElementById('pdQty').value)"><i class="fa-solid fa-cart-plus"></i> Add to Shopping Cart</button>
          <button type="button" class="btn btn-outline" onclick="WishlistManager.toggle(${product.id}); initProductDetailsPage();"><i class="${inWishlist ? "fa-solid" : "fa-regular"} fa-heart" style="color:#FF252D;"></i> ${inWishlist ? "Saved in Wishlist" : "Add to Wishlist"}</button>
        </div>
        <div style="padding-top:16px;border-top:1px solid #E5E7EB;font-size:13px;color:#64748B;"><strong>SKU:</strong> ${product.sku} &nbsp;&bull;&nbsp; <strong>Category:</strong> <a href="shop.html?category=${product.category}" style="color:#FF252D;font-weight:600;">${escapeHTML(product.categoryLabel)}</a></div>
      </div>
    </div>
  `;

  const relatedGrid = document.getElementById("relatedProductsGrid");
  if (relatedGrid) {
    const related = TEAMART_PRODUCTS.filter(p => p.category === product.category && p.id !== product.id).slice(0, 4);
    const fill = related.length >= 4 ? related : [...related, ...TEAMART_PRODUCTS.filter(p => p.id !== product.id)].slice(0, 4);
    relatedGrid.innerHTML = fill.map(createProductCardHTML).join("");
  }
}

function initCartPage() {
  const mount = document.getElementById("cartPageMount");
  if (!mount) return;

  function renderCart() {
    const items = CartManager.getCart();
    if (items.length === 0) {
      mount.innerHTML = `<div style="text-align:center;padding:64px 20px;background:#F8FAFC;border-radius:16px;border:1px dashed #CBD5E1;"><h2 style="font-size:22px;font-weight:800;margin-bottom:8px;">Your Shopping Cart is Empty</h2><p style="color:#64748B;margin-bottom:22px;">Explore thousands of deals across electronics, fashion, and home essentials.</p><a href="shop.html" class="btn btn-primary"><i class="fa-solid fa-arrow-left"></i> Continue Shopping</a></div>`;
      return;
    }

    const subtotal = CartManager.getSubtotalUSD();
    const shipping = subtotal >= 75 ? 0 : 9.99;
    const tax = subtotal * 0.05;
    const total = subtotal + shipping + tax;

    const rowsHTML = items.map(item => {
      const p = TEAMART_PRODUCTS.find(prod => prod.id === item.id);
      if (!p) return "";
      return `
        <tr>
          <td><div style="display:flex;align-items:center;gap:14px;"><img src="${p.image}" alt="${escapeHTML(p.title)}" style="width:68px;height:68px;object-fit:cover;border-radius:8px;"><div><a href="product-details.html?id=${p.id}" style="font-weight:700;font-size:14.5px;color:#222;">${escapeHTML(p.title)}</a><div style="font-size:12px;color:#64748B;margin-top:3px;">Vendor: ${escapeHTML(p.vendor)} • SKU: ${p.sku}</div></div></div></td>
          <td style="font-weight:700;">${formatPrice(p.price)}</td>
          <td><div class="qty-control"><button type="button" class="qty-btn" onclick="CartManager.updateQty(${p.id}, ${item.qty - 1})">-</button><input type="number" class="qty-input" value="${item.qty}" min="1" onchange="CartManager.updateQty(${p.id}, this.value)"><button type="button" class="qty-btn" onclick="CartManager.updateQty(${p.id}, ${item.qty + 1})">+</button></div></td>
          <td style="font-weight:800;color:#FF252D;">${formatPrice(p.price * item.qty)}</td>
          <td><button type="button" onclick="CartManager.removeItem(${p.id})" style="color:#94A3B8;font-size:16px;"><i class="fa-solid fa-trash-can"></i></button></td>
        </tr>`;
    }).join("");

    mount.innerHTML = `
      <div class="cart-layout">
        <div>
          <div class="data-table-wrap"><table class="shop-table"><thead><tr><th>Product</th><th>Unit Price</th><th>Quantity</th><th>Subtotal</th><th></th></tr></thead><tbody>${rowsHTML}</tbody></table></div>
          <div style="display:flex;justify-content:space-between;margin-top:16px;flex-wrap:wrap;gap:12px;"><a href="shop.html" class="btn btn-outline"><i class="fa-solid fa-arrow-left"></i> Continue Shopping</a><button type="button" class="btn btn-outline" onclick="CartManager.clearCart()">Clear Cart</button></div>
        </div>
        <aside class="summary-card">
          <h3 style="font-size:18px;font-weight:800;margin-bottom:16px;">Order Summary</h3>
          <div class="summary-row"><span>Items (${CartManager.getTotalCount()})</span><strong>${formatPrice(subtotal)}</strong></div>
          <div class="summary-row"><span>Shipping</span><strong>${shipping === 0 ? "FREE" : formatPrice(shipping)}</strong></div>
          <div class="summary-row"><span>Estimated Tax (5%)</span><strong>${formatPrice(tax)}</strong></div>
          <div class="summary-row summary-total"><span>Total</span><span style="color:#FF252D;">${formatPrice(total)}</span></div>
          <button type="button" class="btn btn-primary" style="width:100%;margin-top:16px;" onclick="handleDemoCheckout()"><i class="fa-solid fa-lock"></i> Proceed to Checkout</button>
        </aside>
      </div>`;
  }
  renderCart();
  window.addEventListener("teamart:cartUpdated", renderCart);
}

function handleDemoCheckout() {
  const orderNum = "TM-" + Math.floor(100000 + Math.random() * 900000);
  CartManager.clearCart();
  const mount = document.getElementById("cartPageMount");
  if (mount) {
    mount.innerHTML = `<div style="text-align:center;padding:56px 24px;background:#F0FDF4;border:1px solid #BBF7D0;border-radius:16px;max-width:640px;margin:0 auto;"><h2 style="font-size:24px;font-weight:800;margin-bottom:8px;">Order Placed Successfully!</h2><p style="font-size:15px;color:#334155;margin-bottom:14px;">Thank you for shopping with TEA Mart. Your order confirmation number is <strong>${orderNum}</strong>.</p><a href="shop.html" class="btn btn-primary">Continue Shopping</a></div>`;
  }
}

function initWishlistPage() {
  const mount = document.getElementById("wishlistPageMount");
  if (!mount) return;
  function renderWishlist() {
    const ids = WishlistManager.getWishlist();
    const products = TEAMART_PRODUCTS.filter(p => ids.includes(p.id));
    if (products.length === 0) {
      mount.innerHTML = `<div style="text-align:center;padding:64px 20px;background:#F8FAFC;border-radius:16px;border:1px dashed #CBD5E1;"><h2 style="font-size:22px;font-weight:800;margin-bottom:8px;">Your Wishlist is Empty</h2><p style="color:#64748B;margin-bottom:22px;">Click the heart icon on any product card to save items for later.</p><a href="shop.html" class="btn btn-primary">Explore Marketplace</a></div>`;
      return;
    }
    mount.innerHTML = `<div class="products-grid-4">${products.map(createProductCardHTML).join("")}</div>`;
  }
  renderWishlist();
  window.addEventListener("teamart:wishlistUpdated", renderWishlist);
}

function initAuxiliaryForms() {
  const loginForm = document.getElementById("loginForm");
  if (loginForm) {
    loginForm.addEventListener("submit", e => {
      e.preventDefault();
      const email = document.getElementById("loginEmail").value.trim();
      if (!email) return;
      const name = email.split("@")[0].replace(/[._]/g, " ");
      localStorage.setItem("teamart_user", JSON.stringify({ name: name.charAt(0).toUpperCase() + name.slice(1), email }));
      showToast("Signed in successfully! Redirecting...");
      setTimeout(() => { window.location.href = "index.html"; }, 900);
    });
  }

  const registerForm = document.getElementById("registerForm");
  if (registerForm) {
    registerForm.addEventListener("submit", e => {
      e.preventDefault();
      const name = document.getElementById("regName").value.trim();
      const email = document.getElementById("regEmail").value.trim();
      if (!name || !email) return;
      localStorage.setItem("teamart_user", JSON.stringify({ name, email }));
      showToast("Account created! Welcome to TEA Mart.");
      setTimeout(() => { window.location.href = "index.html"; }, 900);
    });
  }

  const contactForm = document.getElementById("contactForm");
  if (contactForm) {
    contactForm.addEventListener("submit", e => {
      e.preventDefault();
      showToast("Message received! Our support team will reply within 2 hours.");
      contactForm.reset();
    });
  }

  const trackForm = document.getElementById("orderTrackingForm");
  if (trackForm) {
    trackForm.addEventListener("submit", e => {
      e.preventDefault();
      const orderId = document.getElementById("trackOrderId").value.trim() || "TM-849210";
      const resultBox = document.getElementById("trackingResultBox");
      if (resultBox) {
        resultBox.style.display = "block";
        resultBox.innerHTML = `<div style="background:#fff;border:1px solid #E2E8F0;border-radius:12px;padding:20px;margin-top:18px;"><strong>Order #${escapeHTML(orderId)}</strong> — <span class="badge badge-new">In Transit • Expected Today by 8 PM</span></div>`;
      }
    });
  }
}

document.addEventListener("DOMContentLoaded", () => {
  const pageId = document.body.getAttribute("data-page");
  if (pageId === "shop") initShopPage();
  if (pageId === "product-details") initProductDetailsPage();
  if (pageId === "cart") initCartPage();
  if (pageId === "wishlist") initWishlistPage();
  initAuxiliaryForms();
});
