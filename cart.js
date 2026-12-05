/* ==========================================================================
   TEA Mart Shopping Cart Manager (localStorage Persistence)
   ========================================================================== */

const CART_STORAGE_KEY = "teamart_cart_v1";

const CartManager = {
  getCart() {
    try {
      return JSON.parse(localStorage.getItem(CART_STORAGE_KEY)) || [];
    } catch (e) {
      return [];
    }
  },

  saveCart(items) {
    localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(items));
    this.updateHeaderBadges();
    window.dispatchEvent(new CustomEvent("teamart:cartUpdated", { detail: items }));
  },

  addItem(productId, qty = 1) {
    const product = TEAMART_PRODUCTS.find(p => p.id === Number(productId));
    if (!product) return;
    const cart = this.getCart();
    const existing = cart.find(item => item.id === product.id);
    if (existing) {
      existing.qty += Number(qty);
    } else {
      cart.push({ id: product.id, qty: Number(qty) });
    }
    this.saveCart(cart);
    if (typeof showToast === "function") {
      showToast(`Added "${product.title}" to your cart`);
    }
  },

  updateQty(productId, newQty) {
    let cart = this.getCart();
    const qty = Number(newQty);
    if (qty <= 0) {
      cart = cart.filter(item => item.id !== Number(productId));
    } else {
      const target = cart.find(item => item.id === Number(productId));
      if (target) target.qty = qty;
    }
    this.saveCart(cart);
  },

  removeItem(productId) {
    const cart = this.getCart().filter(item => item.id !== Number(productId));
    this.saveCart(cart);
    if (typeof showToast === "function") {
      showToast("Item removed from cart");
    }
  },

  clearCart() {
    this.saveCart([]);
  },

  getTotalCount() {
    return this.getCart().reduce((sum, item) => sum + item.qty, 0);
  },

  getSubtotalUSD() {
    return this.getCart().reduce((sum, item) => {
      const p = TEAMART_PRODUCTS.find(prod => prod.id === item.id);
      return sum + (p ? p.price * item.qty : 0);
    }, 0);
  },

  updateHeaderBadges() {
    const count = this.getTotalCount();
    const subtotal = this.getSubtotalUSD();
    document.querySelectorAll("[data-cart-count]").forEach(el => {
      el.textContent = count;
    });
    document.querySelectorAll("[data-cart-total]").forEach(el => {
      el.textContent = formatPrice(subtotal);
    });
  }
};
