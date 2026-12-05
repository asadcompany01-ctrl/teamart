/* ==========================================================================
   TEA Mart Live Search & Autocomplete Engine
   ========================================================================== */

function initHeaderSearch() {
  const searchForm = document.getElementById("headerSearchForm");
  const searchInput = document.getElementById("headerSearchInput");
  const searchCat = document.getElementById("headerSearchCategory");
  const suggestionsBox = document.getElementById("searchSuggestions");

  if (!searchInput || !suggestionsBox) return;

  function renderSuggestions(query, category) {
    const q = query.trim().toLowerCase();
    if (!q) {
      suggestionsBox.classList.remove("active");
      suggestionsBox.innerHTML = "";
      return;
    }

    const matches = TEAMART_PRODUCTS.filter(p => {
      const catOk = !category || category === "all" || p.category === category;
      const textOk =
        p.title.toLowerCase().includes(q) ||
        p.categoryLabel.toLowerCase().includes(q) ||
        p.vendor.toLowerCase().includes(q);
      return catOk && textOk;
    }).slice(0, 6);

    if (matches.length === 0) {
      suggestionsBox.innerHTML = `
        <div style="padding:18px; text-align:center; color:#64748B; font-size:13.5px;">
          <i class="fa-solid fa-magnifying-glass" style="margin-right:6px;"></i>
          No products matched "<strong>${escapeHTML(query)}</strong>"
        </div>`;
      suggestionsBox.classList.add("active");
      return;
    }

    suggestionsBox.innerHTML = matches
      .map(
        p => `
        <a href="product-details.html?id=${p.id}" class="suggestion-item">
          <img src="${p.image}" alt="${escapeHTML(p.title)}">
          <div class="suggestion-info">
            <div class="suggestion-title">${escapeHTML(p.title)}</div>
            <div class="suggestion-meta">${escapeHTML(p.categoryLabel)} • Sold by ${escapeHTML(p.vendor)}</div>
          </div>
          <div class="suggestion-price">${formatPrice(p.price)}</div>
        </a>`
      )
      .join("") +
      `<a href="shop.html?search=${encodeURIComponent(query)}&category=${encodeURIComponent(category || 'all')}"
          style="display:block; text-align:center; padding:10px; background:#F8FAFC; font-size:13px; font-weight:700; color:#FF252D;">
          View all matching results <i class="fa-solid fa-arrow-right"></i>
       </a>`;
    suggestionsBox.classList.add("active");
  }

  searchInput.addEventListener("input", () => {
    renderSuggestions(searchInput.value, searchCat ? searchCat.value : "all");
  });

  if (searchCat) {
    searchCat.addEventListener("change", () => {
      renderSuggestions(searchInput.value, searchCat.value);
    });
  }

  if (searchForm) {
    searchForm.addEventListener("submit", e => {
      e.preventDefault();
      const q = encodeURIComponent(searchInput.value.trim());
      const c = encodeURIComponent(searchCat ? searchCat.value : "all");
      window.location.href = `shop.html?search=${q}&category=${c}`;
    });
  }

  document.addEventListener("click", e => {
    if (!e.target.closest(".header-search-wrap")) {
      suggestionsBox.classList.remove("active");
    }
  });
}
