/* ==========================================================================
   TEA Mart Wishlist Manager (localStorage Persistence)
   ========================================================================== */

const WISHLIST_STORAGE_KEY = "teamart_wishlist_v1";

const WishlistManager = {
  getWishlist() {
    try {
      return JSON.parse(localStorage.getItem(WISHLIST_STORAGE_KEY)) || [];
    } catch (e) {
      return [];
    }
  },

  saveWishlist(ids) {
    localStorage.setItem(WISHLIST_STORAGE_KEY, JSON.stringify(ids));
    this.updateHeaderBadges();
    this.syncButtons();
    window.dispatchEvent(new CustomEvent("teamart:wishlistUpdated", { detail: ids }));
  },

  has(productId) {
    return this.getWishlist().includes(Number(productId));
  },

  toggle(productId) {
    const id = Number(productId);
    const product = TEAMART_PRODUCTS.find(p => p.id === id);
    let list = this.getWishlist();
    if (list.includes(id)) {
      list = list.filter(item => item !== id);
      if (typeof showToast === "function" && product) {
        showToast(`Removed "${product.title}" from wishlist`);
      }
    } else {
      list.push(id);
      if (typeof showToast === "function" && product) {
        showToast(`Saved "${product.title}" to wishlist`);
      }
    }
    this.saveWishlist(list);
  },

  updateHeaderBadges() {
    const count = this.getWishlist().length;
    document.querySelectorAll("[data-wishlist-count]").forEach(el => {
      el.textContent = count;
    });
  },

  syncButtons() {
    const list = this.getWishlist();
    document.querySelectorAll("[data-wishlist-btn]").forEach(btn => {
      const id = Number(btn.getAttribute("data-wishlist-btn"));
      const active = list.includes(id);
      btn.classList.toggle("active", active);
      const icon = btn.querySelector("i");
      if (icon) {
        icon.className = active ? "fa-solid fa-heart" : "fa-regular fa-heart";
      }
    });
  }
};
