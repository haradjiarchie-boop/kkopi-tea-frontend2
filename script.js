// Shared helpers for KKŌPi.Tea — cart in localStorage + backend base URL.
(function () {
  window.__API_BASE__ = 'https://kkopi-tea-backend1.onrender.com';
  // Resolve backend URL: try window override, else use current origin (works in preview + same domain)
  const ORIGIN = window.location.origin;
  window.API_BASE = (window.__API_BASE__ || ORIGIN).replace(/\/+$/, '') + '/api';

  const CART_KEY = 'kkopi_cart_v1';

  function readCart() {
    try {
      const raw = localStorage.getItem(CART_KEY);
      return raw ? JSON.parse(raw) : [];
    } catch (e) {
      return [];
    }
  }
  function writeCart(items) {
    localStorage.setItem(CART_KEY, JSON.stringify(items));
    updateCartBadge();
  }
  function updateCartBadge() {
    const items = readCart();
    const count = items.reduce((a, b) => a + b.quantity, 0);
    document.querySelectorAll('#cart-badge').forEach(el => (el.textContent = count));
    const fab = document.getElementById('fab-count');
    if (fab) fab.textContent = count;
  }
  function lineKey(item) {
    return `${item.category}::${item.name}::${item.size}`;
  }
  function addItem(item) {
    const items = readCart();
    const key = lineKey(item);
    const existing = items.find(i => lineKey(i) === key);
    if (existing) {
      existing.quantity += item.quantity || 1;
    } else {
      items.push({ ...item, quantity: item.quantity || 1 });
    }
    writeCart(items);
    showToast(`${item.name} (${item.size}) added to cart`);
  }
  function removeItem(key) {
    const items = readCart().filter(i => lineKey(i) !== key);
    writeCart(items);
  }
  function setQuantity(key, qty) {
    const items = readCart();
    const it = items.find(i => lineKey(i) === key);
    if (!it) return;
    it.quantity = Math.max(1, qty);
    writeCart(items);
  }
  function clearCart() {
    writeCart([]);
  }

  function showToast(message) {
    let el = document.querySelector('.toast');
    if (!el) {
      el = document.createElement('div');
      el.className = 'toast';
      el.setAttribute('data-testid', 'toast');
      document.body.appendChild(el);
    }
    el.textContent = message;
    el.classList.add('show');
    clearTimeout(el._t);
    el._t = setTimeout(() => el.classList.remove('show'), 2200);
  }

  window.KK = {
    readCart, writeCart, addItem, removeItem, setQuantity, clearCart,
    lineKey, showToast, updateCartBadge,
  };

  document.addEventListener('DOMContentLoaded', updateCartBadge);
})()

// Change this port if your FastAPI runs on a different port (e.g., 8000 or 5000)
const BASE_URL = 'http://127.0.0.1:8000';


  //try {
    //const response = await fetch(`${BASE_URL}/api/orders`, {
     // method: 'POST',
     // headers: { 'Content-Type': 'application/json' },
     // body: JSON.stringify(payload)
   //});
    
    //if (!response.ok) throw new Error('Network response was not ok');
    
    //const orderResult = await response.json();
    //localStorage.removeItem('cart'); // Clear cart on success
    //alert(`Order placed successfully! Order ID: ${orderResult.id}`);
    //window.location.href = 'index.html'; // Redirect home
  //} catch (error) {
   // console.error("Checkout failed:", error);
  //}

;