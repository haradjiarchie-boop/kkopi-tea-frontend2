// Menu page — fetch menu, render with category chips + search.
(function () {
  const root = document.getElementById('menu-root');
  const chipsEl = document.getElementById('category-chips');
  const searchEl = document.getElementById('menu-search');

  let MENU = [];
  let activeCategory = 'All';
  let query = '';

  async function loadMenu() {
    try {
      const res = await fetch(`${window.API_BASE}/menu`);
      if (!res.ok) throw new Error('Failed to load menu');
      const data = await res.json();
      MENU = data.menu || [];
      renderChips();
      render();
    } catch (e) {
      root.innerHTML = `<p class="loading mono">Could not load menu. Please refresh.</p>`;
      console.error(e);
    }
  }

  function renderChips() {
    const cats = ['All', ...MENU.map(c => c.category)];
    chipsEl.innerHTML = cats.map(c =>
      `<button class="chip ${c === activeCategory ? 'active' : ''}" data-cat="${c}" data-testid="chip-${slug(c)}">${c}</button>`
    ).join('');
    chipsEl.querySelectorAll('.chip').forEach(btn => {
      btn.addEventListener('click', () => {
        activeCategory = btn.dataset.cat;
        renderChips();
        render();
      });
    });
  }

  function render() {
    const visible = MENU
      .filter(cat => activeCategory === 'All' || cat.category === activeCategory)
      .map(cat => ({
        ...cat,
        items: filterItems(cat.items || []),
        subgroups: (cat.subgroups || []).map(sg => ({
          ...sg, items: filterItems(sg.items || [])
        })).filter(sg => sg.items.length),
      }))
      .filter(cat => (cat.items && cat.items.length) || (cat.subgroups && cat.subgroups.length));

    if (!visible.length) {
      root.innerHTML = `<p class="loading mono">No drinks match "${escape(query)}"</p>`;
      return;
    }

    root.innerHTML = visible.map(cat => `
      <section class="menu-category" data-testid="cat-${slug(cat.category)}">
        <header class="menu-cat-head">
          <h2>${cat.category}</h2>
          <span class="note">${cat.note || ''}</span>
        </header>
        ${(cat.subgroups || []).map(sg => `
          <h3 class="menu-subgroup-title">${sg.name}</h3>
          <div class="menu-grid">${sg.items.map(it => itemCard(it, cat.category)).join('')}</div>
        `).join('')}
        ${(cat.items && cat.items.length) ? `
          <div class="menu-grid">${cat.items.map(it => itemCard(it, cat.category)).join('')}</div>
        ` : ''}
      </section>
    `).join('');

    root.querySelectorAll('.add-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        const { name, category, size, price } = btn.dataset;
        window.KK.addItem({
          name, category, size, price: Number(price), quantity: 1
        });
      });
    });
  }

  function itemCard(it, category) {
    const hasSolo = it.price_solo != null;
    const hasJumbo = it.price_jumbo != null;
    const priceLabels = [
      hasSolo ? `<span class="price-pill">Solo ₱${it.price_solo}</span>` : '',
      hasJumbo ? `<span class="price-pill">Jumbo ₱${it.price_jumbo}</span>` : '',
    ].join('');

    const buttons = [];
    if (hasSolo && hasJumbo) {
      buttons.push(makeBtn(it.name, category, 'Solo', it.price_solo));
      buttons.push(makeBtn(it.name, category, 'Jumbo', it.price_jumbo, true));
    } else if (hasSolo) {
      const sizeLabel = (category === 'Hot Drinks (12oz)') ? 'Regular' :
                        (category === 'Add-Ons') ? 'Add-on' :
                        (category === 'Special Series') ? 'Regular' : 'Solo';
      buttons.push(makeBtn(it.name, category, sizeLabel, it.price_solo));
    }

    return `
      <article class="menu-item" data-testid="item-${slug(category)}-${slug(it.name)}">
        <h3>${it.name}</h3>
        <div class="price-row">${priceLabels}</div>
        <div class="add-row">${buttons.join('')}</div>
      </article>
    `;
  }

  function makeBtn(name, category, size, price, isJumbo) {
    return `<button class="add-btn ${isJumbo ? 'size-jumbo' : ''}\"
      data-name="${escAttr(name)}" data-category="${escAttr(category)}"
      data-size="${escAttr(size)}" data-price="${price}"
      data-testid="add-${slug(category)}-${slug(name)}-${slug(size)}">
      + ${size} ₱${price}
    </button>`;
  }

  function filterItems(items) {
    if (!query) return items;
    const q = query.toLowerCase();
    return items.filter(it => it.name.toLowerCase().includes(q));
  }

  function slug(s) {
    return String(s).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  }
  function escape(s) {
    return String(s).replace(/[&<>"']/g, c => ({
      '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
    }[c]));
  }
  function escAttr(s) { return escape(s); }

  searchEl.addEventListener('input', (e) => {
    query = e.target.value.trim();
    render();
  });

  loadMenu();
})();