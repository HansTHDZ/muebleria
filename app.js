(() => {
  'use strict';

  const products = Array.isArray(window.PORTFOLIO_PRODUCTS) ? window.PORTFOLIO_PRODUCTS : [];
  const money = new Intl.NumberFormat('es-MX', { style: 'currency', currency: 'MXN', maximumFractionDigits: 0 });
  const storageKeys = { cart: 'casa-forma-demo-cart', favorites: 'casa-forma-demo-favorites' };
  const readStorage = (key, fallback) => {
    try {
      const value = JSON.parse(localStorage.getItem(key) || 'null');
      return value ?? fallback;
    } catch { return fallback; }
  };
  let cart = readStorage(storageKeys.cart, []).filter((item) => item && typeof item.slug === 'string' && Number(item.quantity) > 0);
  let favorites = new Set(readStorage(storageKeys.favorites, []).filter((slug) => typeof slug === 'string'));
  let toastTimer = 0;
  let cartOpener = null;

  const escapeHtml = (value) => String(value ?? '').replace(/[&<>"']/g, (character) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[character]);
  const findProduct = (slug) => products.find((product) => product.slug === slug);
  const formatMoney = (value) => money.format(Number(value) || 0);
  const saveCart = () => { try { localStorage.setItem(storageKeys.cart, JSON.stringify(cart)); } catch { /* La demostración sigue funcionando aunque el navegador bloquee el almacenamiento. */ } };
  const saveFavorites = () => { try { localStorage.setItem(storageKeys.favorites, JSON.stringify([...favorites])); } catch { /* Los favoritos solo persisten si el navegador lo permite. */ } };

  function showToast(message) {
    const toast = document.querySelector('[data-toast]');
    if (!toast) return;
    toast.textContent = message;
    toast.classList.add('is-visible');
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => toast.classList.remove('is-visible'), 2400);
  }

  function updateHeaderCounts() {
    const cartCount = cart.reduce((sum, item) => sum + Number(item.quantity || 0), 0);
    document.querySelectorAll('[data-cart-count]').forEach((node) => { node.textContent = String(cartCount); node.hidden = cartCount === 0; });
    document.querySelectorAll('[data-fav-count]').forEach((node) => { node.textContent = String(favorites.size); node.hidden = favorites.size === 0; });
  }

  function productCard(product) {
    const favorite = favorites.has(product.slug);
    const image = product.images?.[0] || '';
    return `<article class="product-card">
      <div class="product-card-visual">
        <a class="product-card-image" href="producto.html?slug=${encodeURIComponent(product.slug)}" aria-label="Ver ${escapeHtml(product.name)}"><img src="${escapeHtml(image)}" alt="${escapeHtml(product.name)}" loading="lazy"></a>
        ${product.model ? '<span class="product-badge">MODELO 3D</span>' : ''}
        <button class="favorite-button ${favorite ? 'is-favorite' : ''}" type="button" data-favorite="${escapeHtml(product.slug)}" aria-pressed="${favorite}" aria-label="${favorite ? 'Quitar de' : 'Agregar a'} favoritos">${favorite ? '♥' : '♡'}</button>
      </div>
      <div class="product-card-content">
        <div class="product-card-meta"><span>${escapeHtml(product.category)}</span><span>${escapeHtml(product.label)}</span></div>
        <h3><a href="producto.html?slug=${encodeURIComponent(product.slug)}">${escapeHtml(product.name)}</a></h3>
        <p>${escapeHtml(product.summary)}</p>
        <div class="product-card-bottom"><div><strong>${formatMoney(product.price)}</strong><small>MXN · precio de muestra</small></div><button class="add-button" type="button" data-add-cart="${escapeHtml(product.slug)}" aria-label="Añadir ${escapeHtml(product.name)} al carrito">Añadir <span aria-hidden="true">＋</span></button></div>
      </div>
    </article>`;
  }

  function renderGrid(selector, list) {
    const grid = document.querySelector(selector);
    if (grid) grid.innerHTML = list.map(productCard).join('');
  }

  renderGrid('#featured-grid', products.filter((product) => product.featured).slice(0, 3));

  function mountCart() {
    const root = document.createElement('div');
    root.className = 'cart-shell';
    root.hidden = true;
    root.innerHTML = `<button class="cart-scrim" type="button" data-close-cart aria-label="Cerrar carrito"></button>
      <aside class="cart-drawer" role="dialog" aria-modal="true" aria-labelledby="cart-title">
        <div class="cart-drawer-heading"><div><p class="eyebrow"><span></span> Tu selección</p><h2 id="cart-title">Un hogar empieza aquí.</h2></div><button class="drawer-close" type="button" data-close-cart aria-label="Cerrar carrito">×</button></div>
        <div class="cart-lines" data-cart-lines></div>
        <div class="cart-drawer-footer"><div class="cart-total"><span>Total de muestra</span><strong data-cart-total>$0</strong></div><p>Este es un carrito de demostración. No se procesan compras ni pagos.</p></div>
      </aside>`;
    document.body.append(root);
    return root;
  }

  const cartRoot = mountCart();

  function renderCart() {
    const lines = cartRoot.querySelector('[data-cart-lines]');
    const totalNode = cartRoot.querySelector('[data-cart-total]');
    cart = cart.filter((item) => findProduct(item.slug));
    saveCart();
    if (!cart.length) {
      lines.innerHTML = `<div class="cart-empty"><span aria-hidden="true">✳</span><h3>Tu carrito está esperando.</h3><p>Agrega una pieza para verla aquí.</p><button class="button button-outline" type="button" data-close-cart>Seguir explorando</button></div>`;
      totalNode.textContent = formatMoney(0);
      return;
    }
    let total = 0;
    lines.innerHTML = cart.map((item) => {
      const product = findProduct(item.slug);
      const quantity = Math.max(1, Number(item.quantity) || 1);
      const lineTotal = product.price * quantity;
      total += lineTotal;
      return `<article class="cart-line"><img src="${escapeHtml(product.images[0])}" alt="" loading="lazy"><div class="cart-line-info"><strong>${escapeHtml(product.name)}</strong><small>${formatMoney(product.price)} MXN</small><div class="quantity-control"><button type="button" data-cart-quantity="-1" data-slug="${escapeHtml(product.slug)}" aria-label="Restar una pieza">−</button><span>${quantity}</span><button type="button" data-cart-quantity="1" data-slug="${escapeHtml(product.slug)}" aria-label="Agregar una pieza">＋</button></div></div><div class="cart-line-total"><strong>${formatMoney(lineTotal)}</strong><button class="remove-line" type="button" data-remove-cart="${escapeHtml(product.slug)}">Quitar</button></div></article>`;
    }).join('');
    totalNode.textContent = formatMoney(total);
  }

  function openCart(opener) {
    cartOpener = opener || document.activeElement;
    renderCart();
    cartRoot.hidden = false;
    document.body.classList.add('cart-open');
    requestAnimationFrame(() => cartRoot.classList.add('is-open'));
    cartRoot.querySelector('[data-close-cart]')?.focus();
  }

  function closeCart() {
    cartRoot.classList.remove('is-open');
    document.body.classList.remove('cart-open');
    window.setTimeout(() => { cartRoot.hidden = true; cartOpener?.focus?.(); }, 220);
  }

  function addToCart(slug) {
    const product = findProduct(slug);
    if (!product) return;
    const existing = cart.find((item) => item.slug === slug);
    if (existing) existing.quantity = Number(existing.quantity || 1) + 1;
    else cart.push({ slug, quantity: 1 });
    saveCart();
    updateHeaderCounts();
    showToast(`${product.name} se agregó al carrito de muestra.`);
  }

  function toggleFavorite(slug) {
    const product = findProduct(slug);
    if (!product) return;
    if (favorites.has(slug)) {
      favorites.delete(slug);
      showToast(`${product.name} se quitó de favoritos.`);
    } else {
      favorites.add(slug);
      showToast(`${product.name} se guardó en favoritos.`);
    }
    saveFavorites();
    updateHeaderCounts();
    renderGrid('#featured-grid', products.filter((item) => item.featured).slice(0, 3));
    if (document.querySelector('#catalog-grid')) window.renderCatalog?.();
    const detailFavorite = document.querySelector('[data-detail-favorite]');
    if (detailFavorite) {
      const active = favorites.has(slug);
      detailFavorite.classList.toggle('is-favorite', active);
      detailFavorite.setAttribute('aria-pressed', String(active));
      detailFavorite.textContent = active ? '♥ Guardado' : '♡ Guardar';
    }
  }

  const catalogGrid = document.querySelector('#catalog-grid');
  if (catalogGrid) {
    const params = new URLSearchParams(location.search);
    let category = params.get('category') || 'all';
    let favoritesOnly = params.get('favorites') === '1';
    let only3d = params.get('3d') === '1';
    const search = document.querySelector('#catalog-search');
    const sort = document.querySelector('#catalog-sort');
    const count = document.querySelector('#catalog-count');
    const mode = document.querySelector('#catalog-mode');
    const empty = document.querySelector('#empty-results');

    function renderCatalog() {
      let list = products.filter((product) => category === 'all' || product.categoryKey === category);
      if (favoritesOnly) list = list.filter((product) => favorites.has(product.slug));
      if (only3d) list = list.filter((product) => Boolean(product.model));
      const query = (search?.value || '').trim().toLocaleLowerCase('es-MX');
      if (query) list = list.filter((product) => `${product.name} ${product.category} ${product.summary} ${product.finish}`.toLocaleLowerCase('es-MX').includes(query));
      switch (sort?.value) {
        case 'price-low': list.sort((a, b) => a.price - b.price); break;
        case 'price-high': list.sort((a, b) => b.price - a.price); break;
        case 'name': list.sort((a, b) => a.name.localeCompare(b.name, 'es')); break;
        default: list.sort((a, b) => Number(b.featured) - Number(a.featured));
      }
      catalogGrid.innerHTML = list.map(productCard).join('');
      count.textContent = `${list.length} ${list.length === 1 ? 'pieza' : 'piezas'}`;
      mode.textContent = favoritesOnly ? 'Tus favoritos' : only3d ? 'Modelos interactivos' : category === 'all' ? 'Colección completa' : 'Categoría seleccionada';
      empty.hidden = list.length > 0;
      document.querySelectorAll('[data-category]').forEach((button) => button.classList.toggle('is-selected', button.dataset.category === category));
      document.querySelector('[data-only-3d]')?.classList.toggle('is-selected', only3d);
      const title = document.querySelector('.catalog-heading h1');
      if (title) title.textContent = favoritesOnly ? 'Tus piezas favoritas.' : only3d ? 'Explora las piezas en 3D.' : 'Piezas para vivir mejor.';
    }

    document.querySelectorAll('[data-category]').forEach((button) => button.addEventListener('click', () => { category = button.dataset.category; favoritesOnly = false; renderCatalog(); }));
    document.querySelector('[data-only-3d]')?.addEventListener('click', () => { only3d = !only3d; favoritesOnly = false; renderCatalog(); });
    search?.addEventListener('input', renderCatalog);
    sort?.addEventListener('change', renderCatalog);
    document.querySelector('[data-clear-filters]')?.addEventListener('click', () => { category = 'all'; favoritesOnly = false; only3d = false; if (search) search.value = ''; if (sort) sort.value = 'featured'; renderCatalog(); });
    window.renderCatalog = renderCatalog;
    renderCatalog();
  }

  function renderProductDetail() {
    const root = document.querySelector('#product-detail');
    if (!root) return;
    const slug = new URLSearchParams(location.search).get('slug') || products[0]?.slug;
    const product = findProduct(slug);
    if (!product) {
      root.innerHTML = `<div class="not-found"><p class="eyebrow"><span></span> Ficha de producto</p><h1>No encontramos esa pieza.</h1><p>Vuelve a la colección para explorar los productos de muestra.</p><a class="button button-primary" href="catalogo.html">Volver a la colección <span aria-hidden="true">↗</span></a></div>`;
      return;
    }
    document.title = `${product.name} — Casa Forma`;
    const modelPanel = product.model ? `<div class="product-stage model-stage" data-model-panel hidden><model-viewer src="${escapeHtml(product.model)}" alt="Modelo tridimensional de ${escapeHtml(product.name)}" camera-controls touch-action="pan-y" auto-rotate shadow-intensity="0.8" exposure="1" environment-image="neutral"><div class="model-loading" slot="poster">Preparando modelo 3D…</div></model-viewer><span class="model-hint">Arrastra para girar · Pellizca para acercar</span></div>` : '';
    const modelTab = product.model ? '<button class="view-tab" type="button" data-detail-view="model">Vista 3D <span>Interactiva</span></button>' : '';
    const thumbs = product.images.map((image, index) => `<button class="gallery-thumb ${index === 0 ? 'is-active' : ''}" type="button" data-gallery-image="${escapeHtml(image)}" aria-label="Ver imagen ${index + 1}"><img src="${escapeHtml(image)}" alt="" loading="lazy"></button>`).join('');
    root.innerHTML = `<nav class="breadcrumbs" aria-label="Ruta de navegación"><a href="index.html">Inicio</a><span>›</span><a href="catalogo.html">Colección</a><span>›</span><span>${escapeHtml(product.name)}</span></nav>
      <div class="product-detail-grid">
        <section class="detail-gallery" aria-label="Imágenes del producto">
          <div class="detail-view-tabs"><button class="view-tab is-active" type="button" data-detail-view="photo">Fotografías <span>${product.images.length}</span></button>${modelTab}</div>
          <div class="product-stage photo-stage" data-photo-panel><img id="detail-main-image" src="${escapeHtml(product.images[0])}" alt="${escapeHtml(product.name)}" fetchpriority="high"><span class="stage-caption">PIEZA DE MUESTRA</span></div>
          ${modelPanel}
          <div class="gallery-thumbs">${thumbs}</div>
        </section>
        <section class="detail-info">
          <div class="detail-topline"><p class="eyebrow"><span></span> ${escapeHtml(product.category)}</p><button class="favorite-detail" type="button" data-detail-favorite data-favorite="${escapeHtml(product.slug)}" aria-pressed="${favorites.has(product.slug)}">${favorites.has(product.slug) ? '♥ Guardado' : '♡ Guardar'}</button></div>
          <h1>${escapeHtml(product.name)}</h1><p class="detail-summary">${escapeHtml(product.summary)}</p>
          <div class="detail-price"><strong>${formatMoney(product.price)}</strong><span>MXN · precio de muestra</span></div>
          <div class="detail-note"><span>ⓘ</span><p>Ficha de demostración. Los precios y datos técnicos son ilustrativos y no representan una oferta comercial.</p></div>
          <div class="detail-actions"><button class="button button-primary" type="button" data-add-cart="${escapeHtml(product.slug)}">Añadir al carrito <span aria-hidden="true">＋</span></button><a class="button button-outline" href="catalogo.html">Seguir explorando</a></div>
          <div class="detail-description"><h2>Sobre esta pieza</h2><p>${escapeHtml(product.description)}</p><ul>${product.features.map((feature) => `<li>${escapeHtml(feature)}</li>`).join('')}</ul></div>
          <section class="technical-card" aria-labelledby="technical-title"><div class="technical-heading"><div><p class="eyebrow"><span></span> Información de muestra</p><h2 id="technical-title">Ficha técnica</h2></div><span class="technical-icon" aria-hidden="true">✳</span></div><dl><div><dt>Materiales</dt><dd>${escapeHtml(product.materials)}</dd></div><div><dt>Medidas</dt><dd>${escapeHtml(product.dimensions)}</dd></div><div><dt>Acabado</dt><dd>${escapeHtml(product.finish)}</dd></div><div><dt>Cuidado</dt><dd>${escapeHtml(product.care)}</dd></div></dl></section>
        </section>
      </div>
      <section class="related-section"><div class="section-heading"><div><p class="eyebrow"><span></span> Sigue explorando</p><h2>También podría gustarte.</h2></div><a class="text-link" href="catalogo.html">Ver colección <span aria-hidden="true">↗</span></a></div><div class="product-grid related-grid" id="related-grid"></div></section>`;

    const detailImage = root.querySelector('#detail-main-image');
    root.querySelectorAll('[data-gallery-image]').forEach((button) => button.addEventListener('click', () => {
      detailImage.src = button.dataset.galleryImage;
      root.querySelectorAll('[data-gallery-image]').forEach((thumb) => thumb.classList.toggle('is-active', thumb === button));
    }));
    root.querySelectorAll('[data-detail-view]').forEach((button) => button.addEventListener('click', () => {
      const view = button.dataset.detailView;
      root.querySelector('[data-photo-panel]').hidden = view !== 'photo';
      const model = root.querySelector('[data-model-panel]');
      if (model) model.hidden = view !== 'model';
      root.querySelectorAll('[data-detail-view]').forEach((tab) => tab.classList.toggle('is-active', tab === button));
    }));
    renderGrid('#related-grid', products.filter((item) => item.slug !== product.slug).sort((a, b) => Number(b.categoryKey === product.categoryKey) - Number(a.categoryKey === product.categoryKey)).slice(0, 3));
  }

  renderProductDetail();
  updateHeaderCounts();
  renderCart();

  document.addEventListener('click', (event) => {
    const openButton = event.target.closest('[data-open-cart]');
    if (openButton) { openCart(openButton); return; }
    if (event.target.closest('[data-close-cart]')) { closeCart(); return; }
    const addButton = event.target.closest('[data-add-cart]');
    if (addButton) { addToCart(addButton.dataset.addCart); return; }
    const favoriteButton = event.target.closest('[data-favorite]');
    if (favoriteButton) { toggleFavorite(favoriteButton.dataset.favorite); return; }
  });

  cartRoot.addEventListener('click', (event) => {
    const quantityButton = event.target.closest('[data-cart-quantity]');
    if (quantityButton) {
      const item = cart.find((entry) => entry.slug === quantityButton.dataset.slug);
      if (item) item.quantity = Math.max(1, Number(item.quantity) + Number(quantityButton.dataset.cartQuantity));
      saveCart(); updateHeaderCounts(); renderCart(); return;
    }
    const removeButton = event.target.closest('[data-remove-cart]');
    if (removeButton) {
      cart = cart.filter((entry) => entry.slug !== removeButton.dataset.removeCart);
      saveCart(); updateHeaderCounts(); renderCart();
    }
  });

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && !cartRoot.hidden) closeCart();
  });

  const navToggle = document.querySelector('[data-nav-toggle]');
  navToggle?.addEventListener('click', () => {
    const isOpen = navToggle.getAttribute('aria-expanded') === 'true';
    navToggle.setAttribute('aria-expanded', String(!isOpen));
    document.querySelector('[data-nav]')?.classList.toggle('is-open', !isOpen);
  });
})();
