// Cart page — render items, manage qty, submit order.
(function () {
  const itemsEl = document.getElementById('cart-items');
  const countEl = document.getElementById('sum-count');
  const totalEl = document.getElementById('sum-total');
  const form = document.getElementById('order-form');
  const msgEl = document.getElementById('order-msg');

  function render() {
    const items = window.KK.readCart();
    if (!items.length) {
      itemsEl.innerHTML = `
        <div class="empty-cart" data-testid="empty-cart">
          <p>Your cart is empty.</p>
          <p><a href="menu.html">Browse the menu →</a></p>
        </div>`;
      countEl.textContent = '0';
      totalEl.textContent = '₱0';
      return;
    }

    itemsEl.innerHTML = items.map((it, i) => {
      const key = window.KK.lineKey(it);
      return `
        <div class="cart-line" data-testid="cart-line-${i}">
          <div>
            <h4>${escape(it.name)}</h4>
            <p>${escape(it.category)} · ${escape(it.size)} · ₱${it.price} each</p>
          </div>
          <div class="qty" data-testid="qty-${i}">
            <button data-act="dec" data-key="${attr(key)}" data-testid="qty-dec-${i}">−</button>
            <span>${it.quantity}</span>
            <button data-act="inc" data-key="${attr(key)}" data-testid="qty-inc-${i}">+</button>
          </div>
          <div>
            <div class="line-price">₱${it.price * it.quantity}</div>
            <button class="remove-btn" data-act="rm" data-key="${attr(key)}" data-testid="remove-${i}">✕</button>
          </div>
        </div>
      `;
    }).join('');

    itemsEl.querySelectorAll('button').forEach(btn => {
      btn.addEventListener('click', () => {
        const key = btn.dataset.key;
        const act = btn.dataset.act;
        const items = window.KK.readCart();
        const it = items.find(i => window.KK.lineKey(i) === key);
        if (!it) return;
        if (act === 'inc') window.KK.setQuantity(key, it.quantity + 1);
        if (act === 'dec') window.KK.setQuantity(key, it.quantity - 1);
        if (act === 'rm') window.KK.removeItem(key);
        render();
      });
    });

    const count = items.reduce((a, b) => a + b.quantity, 0);
    const total = items.reduce((a, b) => a + b.price * b.quantity, 0);
    countEl.textContent = count;
    totalEl.textContent = `₱${total}`;
  }

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    msgEl.textContent = '';
    msgEl.className = 'order-msg';
    const items = window.KK.readCart();
    if (!items.length) {
      msgEl.textContent = 'Your cart is empty.';
      msgEl.classList.add('err');
      return;
    }

    const fd = new FormData(form);
    const payload = {
      customer_name: fd.get('customer_name'),
      contact: fd.get('contact'),
      notes: fd.get('notes') || '',
      items: items.map(it => ({
        name: it.name, category: it.category, size: it.size,
        price: it.price, quantity: it.quantity,
      })),
    };

    const btn = form.querySelector('button[type=submit]');
    btn.disabled = true; btn.textContent = 'Placing order…';
    try {
      const res = await fetch(`${window.API_BASE}/orders`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(err.detail || 'Failed to place order');
      }
      const order = await res.json();
      window.KK.clearCart();
      msgEl.innerHTML = `Order placed! Ref: <strong>${order.id.slice(0, 8)}</strong> · Total ₱${order.total}. We'll get brewing.`;
      msgEl.classList.add('ok');
      form.reset();
      render();
    } catch (err) {
      msgEl.textContent = err.message || 'Something went wrong';
      msgEl.classList.add('err');
    } finally {
      btn.disabled = false; btn.textContent = 'Place order';
    }
  });

  function escape(s) {
    return String(s).replace(/[&<>"']/g, c => ({
      '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
    }[c]));
  }
  function attr(s) { return escape(s); }

  render();
})();