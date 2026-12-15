const products = [
  { id: 'mug-set', name: 'Sculpted stoneware mug set', category: 'Home', price: 799, oldPrice: 999, rating: 4.8, reviews: 128, badge: 'BESTSELLER', emoji: '☕', tone: 'sand', description: 'A pair of softly sculpted stoneware mugs for slow mornings and long conversations.' },
  { id: 'headphones', name: 'Everyday wireless headphones', category: 'Tech', price: 2499, oldPrice: 2999, rating: 4.6, reviews: 94, badge: 'GOOD FIND', emoji: '🎧', tone: 'blue', description: 'Comfortable over-ear headphones with a clean, simple look for your everyday playlist.' },
  { id: 'vase', name: 'Soft curve ceramic vase', category: 'Home', price: 1199, oldPrice: 1499, rating: 4.9, reviews: 76, badge: 'JUST IN', emoji: '🏺', tone: 'peach', description: 'A sculptural ceramic vase that looks lovely with fresh stems or all on its own.' },
  { id: 'tote', name: 'Market day canvas tote', category: 'Style', price: 649, oldPrice: null, rating: 4.7, reviews: 211, badge: '', emoji: '👜', tone: 'sage', description: 'A roomy, sturdy canvas tote for errands, market mornings, and the little extras.' },
  { id: 'lamp', name: 'Little glow bedside lamp', category: 'Home', price: 1899, oldPrice: 2299, rating: 4.5, reviews: 63, badge: 'GOOD FIND', emoji: '💡', tone: 'butter', description: 'A warm, gentle glow and a compact shape make this lamp an easy bedside favorite.' },
  { id: 'speaker', name: 'Pocket-size bluetooth speaker', category: 'Tech', price: 1599, oldPrice: null, rating: 4.6, reviews: 147, badge: '', emoji: '🔊', tone: 'lilac', description: 'Bring your favorite sounds along with this compact speaker in a soft, easy-to-love finish.' },
  { id: 'bottle', name: 'Stay-close steel water bottle', category: 'Style', price: 899, oldPrice: 1099, rating: 4.4, reviews: 184, badge: 'POPULAR', emoji: '🧴', tone: 'blue', description: 'A reusable stainless-steel bottle to keep close on commutes, walks, and busy days.' },
  { id: 'pan', name: 'Sunday morning pancake pan', category: 'Kitchen', price: 1399, oldPrice: 1699, rating: 4.7, reviews: 52, badge: 'JUST IN', emoji: '🍳', tone: 'peach', description: 'A reliable, easy-care pan for pancakes, eggs, and all the best unhurried breakfasts.' },
  { id: 'plant', name: 'Desk buddy mini planter', category: 'Home', price: 499, oldPrice: null, rating: 4.8, reviews: 91, badge: '', emoji: '🪴', tone: 'sage', description: 'A cheerful little planter sized just right for a windowsill, shelf, or workspace.' },
  { id: 'keyboard', name: 'Quiet click wireless keyboard', category: 'Tech', price: 2199, oldPrice: 2599, rating: 4.3, reviews: 108, badge: 'GOOD FIND', emoji: '⌨️', tone: 'sand', description: 'A slim, quiet keyboard for a calmer desk and a more comfortable daily workflow.' },
  { id: 'throw', name: 'Cloud-soft woven throw', category: 'Home', price: 1799, oldPrice: null, rating: 4.9, reviews: 132, badge: 'BESTSELLER', emoji: '🧶', tone: 'lilac', description: 'A cozy woven throw for cool evenings, favorite chairs, and one-more-chapter moments.' },
  { id: 'lunchbox', name: 'Bright day lunch box', category: 'Kitchen', price: 749, oldPrice: 899, rating: 4.5, reviews: 71, badge: '', emoji: '🍱', tone: 'butter', description: 'A practical, cheerful lunch box for packed lunches at school, work, or out and about.' }
];

const STORAGE_KEY = 'amazon-clone-demo-cart-v1';
const FREE_DELIVERY_THRESHOLD = 1499;
const DELIVERY_FEE = 49;
const TAX_RATE = 0.05;
const currency = new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 });
const productGrid = document.querySelector('#product-grid');
const searchInput = document.querySelector('#search-input');
const searchCategory = document.querySelector('#search-category');
const categoryRow = document.querySelector('#category-row');
const sortSelect = document.querySelector('#sort-select');
const cartDrawer = document.querySelector('#cart-drawer');
const drawerBackdrop = document.querySelector('#drawer-backdrop');
const cartItems = document.querySelector('#cart-items');
const toast = document.querySelector('#toast');
let activeCategory = 'all';
let cart = loadCart();
let toastTimer;

function escapeHTML(value) {
  return String(value).replace(/[&<>"']/g, (character) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  })[character]);
}

function loadCart() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
    if (!Array.isArray(saved)) return [];
    return saved.filter((entry) => products.some((product) => product.id === entry.id) && Number.isInteger(entry.quantity) && entry.quantity > 0);
  } catch (error) {
    console.warn('Saved cart could not be loaded; starting with an empty cart.', error);
    return [];
  }
}

function saveCart() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(cart));
  } catch (error) {
    console.warn('Cart changes will not persist in this browser session.', error);
    showToast('Cart updated, but this browser could not save it for next time.');
  }
}

function showToast(message) {
  toast.textContent = message;
  toast.classList.add('is-visible');
  window.clearTimeout(toastTimer);
  toastTimer = window.setTimeout(() => toast.classList.remove('is-visible'), 2600);
}

function starMarkup(rating) {
  const fullStars = Math.round(rating);
  return `<span class="stars" aria-label="${rating} out of 5 stars">${'★'.repeat(fullStars)}${'☆'.repeat(5 - fullStars)}</span>`;
}

function productCard(product) {
  const badge = product.badge ? `<span class="product-badge">${escapeHTML(product.badge)}</span>` : '';
  const oldPrice = product.oldPrice ? `<span class="old-price">${currency.format(product.oldPrice)}</span>` : '';
  return `<article class="product-card" data-product-card="${product.id}">
    <div class="product-art" data-tone="${product.tone}" role="button" tabindex="0" data-action="details" data-id="${product.id}" aria-label="View ${escapeHTML(product.name)} details">
      ${badge}<span class="product-emoji" aria-hidden="true">${product.emoji}</span>
    </div>
    <div class="product-info">
      <p class="product-category">${escapeHTML(product.category)}</p>
      <h3 class="product-name">${escapeHTML(product.name)}</h3>
      <div class="rating-line">${starMarkup(product.rating)} <span class="review-count">${product.reviews} reviews</span></div>
      <div class="price-line"><span class="price">${currency.format(product.price)}</span>${oldPrice}</div>
      <button class="add-button" type="button" data-action="add" data-id="${product.id}">Add to cart</button>
    </div>
  </article>`;
}

function getVisibleProducts() {
  const query = searchInput.value.trim().toLocaleLowerCase();
  const selectedCategory = searchCategory.value === 'all' ? activeCategory : searchCategory.value;
  const visible = products.filter((product) => {
    const matchesText = !query || `${product.name} ${product.category} ${product.description}`.toLocaleLowerCase().includes(query);
    return matchesText && (selectedCategory === 'all' || product.category === selectedCategory);
  });
  if (sortSelect.value === 'price-low') visible.sort((a, b) => a.price - b.price);
  if (sortSelect.value === 'price-high') visible.sort((a, b) => b.price - a.price);
  if (sortSelect.value === 'rating') visible.sort((a, b) => b.rating - a.rating);
  return visible;
}

function renderProducts() {
  const visible = getVisibleProducts();
  productGrid.innerHTML = visible.map(productCard).join('');
  document.querySelector('#empty-state').hidden = visible.length > 0;
  document.querySelector('#result-count').textContent = `${visible.length} ${visible.length === 1 ? 'find' : 'finds'}`;
  document.querySelectorAll('.category-chip').forEach((button) => {
    const selected = searchCategory.value === 'all' && button.dataset.category === activeCategory;
    button.classList.toggle('is-active', selected);
    button.setAttribute('aria-pressed', String(selected));
  });
}

function getProduct(id) {
  return products.find((product) => product.id === id);
}

function addToCart(id) {
  const entry = cart.find((item) => item.id === id);
  if (entry) entry.quantity += 1;
  else cart.push({ id, quantity: 1 });
  saveCart();
  renderCart();
  const product = getProduct(id);
  showToast(`${product.name} added to your cart.`);
}

function cartTotals() {
  const subtotal = cart.reduce((sum, item) => sum + getProduct(item.id).price * item.quantity, 0);
  const delivery = subtotal === 0 || subtotal >= FREE_DELIVERY_THRESHOLD ? 0 : DELIVERY_FEE;
  const tax = Math.round(subtotal * TAX_RATE);
  return { subtotal, delivery, tax, total: subtotal + delivery + tax };
}

function renderCart() {
  const count = cart.reduce((sum, item) => sum + item.quantity, 0);
  document.querySelector('#cart-count').textContent = count;
  document.querySelector('#open-cart').setAttribute('aria-label', `Open cart, ${count} ${count === 1 ? 'item' : 'items'}`);
  const isEmpty = cart.length === 0;
  document.querySelector('#cart-empty').classList.toggle('is-visible', isEmpty);
  document.querySelector('#cart-summary').hidden = isEmpty;
  cartItems.hidden = isEmpty;
  cartItems.innerHTML = cart.map((item) => {
    const product = getProduct(item.id);
    return `<article class="cart-item">
      <div class="cart-item-art" style="--item-tone:var(--tone-${product.tone})" aria-hidden="true">${product.emoji}</div>
      <div><h3 class="cart-item-name">${escapeHTML(product.name)}</h3><span class="cart-item-price">${currency.format(product.price)} each</span>
        <div class="quantity-control" aria-label="Quantity for ${escapeHTML(product.name)}">
          <button type="button" data-cart-action="decrease" data-id="${item.id}" aria-label="Decrease quantity">−</button><span>${item.quantity}</span><button type="button" data-cart-action="increase" data-id="${item.id}" aria-label="Increase quantity">+</button>
        </div>
      </div>
      <button class="remove-item" type="button" data-cart-action="remove" data-id="${item.id}">Remove</button>
    </article>`;
  }).join('');
  const totals = cartTotals();
  document.querySelector('#subtotal-value').textContent = currency.format(totals.subtotal);
  document.querySelector('#shipping-value').textContent = totals.delivery === 0 ? 'Free' : currency.format(totals.delivery);
  document.querySelector('#tax-value').textContent = currency.format(totals.tax);
  document.querySelector('#total-value').textContent = currency.format(totals.total);
  const remaining = Math.max(0, FREE_DELIVERY_THRESHOLD - totals.subtotal);
  document.querySelector('#shipping-note').textContent = totals.subtotal >= FREE_DELIVERY_THRESHOLD
    ? 'Nice! Your order qualifies for free delivery.'
    : `Add ${currency.format(remaining)} more for free delivery.`;
}

function updateCart(id, action) {
  const entry = cart.find((item) => item.id === id);
  if (!entry) return;
  if (action === 'increase') entry.quantity += 1;
  if (action === 'decrease') entry.quantity -= 1;
  if (action === 'remove' || entry.quantity < 1) cart = cart.filter((item) => item.id !== id);
  saveCart();
  renderCart();
}

function openCart() {
  cartDrawer.classList.add('is-open');
  cartDrawer.setAttribute('aria-hidden', 'false');
  drawerBackdrop.hidden = false;
  document.body.classList.add('drawer-open');
  document.querySelector('#close-cart').focus();
}

function closeCart() {
  cartDrawer.classList.remove('is-open');
  cartDrawer.setAttribute('aria-hidden', 'true');
  drawerBackdrop.hidden = true;
  document.body.classList.remove('drawer-open');
  document.querySelector('#open-cart').focus();
}

function openDetails(id) {
  const product = getProduct(id);
  if (!product) return;
  const oldPrice = product.oldPrice ? `<span class="old-price">${currency.format(product.oldPrice)}</span>` : '';
  document.querySelector('#detail-content').innerHTML = `<div class="detail-layout">
    <div class="detail-art" style="--detail-tone:var(--tone-${product.tone})" aria-hidden="true">${product.emoji}</div>
    <div class="detail-copy"><span class="eyebrow">${escapeHTML(product.category)}</span><h2 id="detail-title">${escapeHTML(product.name)}</h2>
      <div class="rating-line">${starMarkup(product.rating)} <span class="review-count">${product.reviews} reviews</span></div>
      <p>${escapeHTML(product.description)}</p><div class="price-line"><span class="price">${currency.format(product.price)}</span>${oldPrice}</div>
      <button class="primary-button" type="button" data-action="add-and-close" data-id="${product.id}">Add to cart</button>
    </div></div>`;
  document.querySelector('#detail-dialog').showModal();
}

function openCheckout() {
  if (!cart.length) return;
  const totals = cartTotals();
  const lines = cart.map((item) => `<p><span>${escapeHTML(getProduct(item.id).name)} × ${item.quantity}</span><strong>${currency.format(getProduct(item.id).price * item.quantity)}</strong></p>`).join('');
  document.querySelector('#checkout-order').innerHTML = `${lines}<p><span>Estimated total</span><strong>${currency.format(totals.total)}</strong></p>`;
  document.querySelector('#checkout-form').reset();
  document.querySelector('#checkout-dialog').showModal();
  document.querySelector('#customer-name').focus();
}

productGrid.addEventListener('click', (event) => {
  const button = event.target.closest('[data-action]');
  if (!button) return;
  if (button.dataset.action === 'add') addToCart(button.dataset.id);
  if (button.dataset.action === 'details') openDetails(button.dataset.id);
});

productGrid.addEventListener('keydown', (event) => {
  if ((event.key === 'Enter' || event.key === ' ') && event.target.matches('[data-action="details"]')) {
    event.preventDefault();
    openDetails(event.target.dataset.id);
  }
});

cartItems.addEventListener('click', (event) => {
  const button = event.target.closest('[data-cart-action]');
  if (button) updateCart(button.dataset.id, button.dataset.cartAction);
});

document.querySelector('#search-form').addEventListener('submit', (event) => {
  event.preventDefault();
  if (searchCategory.value !== 'all') activeCategory = searchCategory.value;
  renderProducts();
  document.querySelector('#products').scrollIntoView({ behavior: 'smooth' });
});

searchInput.addEventListener('input', renderProducts);
searchCategory.addEventListener('change', () => {
  activeCategory = searchCategory.value;
  renderProducts();
});
sortSelect.addEventListener('change', renderProducts);

categoryRow.addEventListener('click', (event) => {
  const button = event.target.closest('[data-category]');
  if (!button) return;
  activeCategory = button.dataset.category;
  searchCategory.value = 'all';
  renderProducts();
});

document.querySelectorAll('[data-category-link]').forEach((link) => {
  link.addEventListener('click', () => {
    activeCategory = link.dataset.categoryLink;
    searchCategory.value = 'all';
    renderProducts();
  });
});

document.querySelector('#clear-filters').addEventListener('click', () => {
  searchInput.value = '';
  searchCategory.value = 'all';
  activeCategory = 'all';
  renderProducts();
});
document.querySelector('#all-menu').addEventListener('click', () => {
  searchInput.value = '';
  searchCategory.value = 'all';
  activeCategory = 'all';
  renderProducts();
  document.querySelector('#products').scrollIntoView({ behavior: 'smooth' });
});
document.querySelector('#open-cart').addEventListener('click', openCart);
document.querySelector('#close-cart').addEventListener('click', closeCart);
document.querySelector('#continue-shopping').addEventListener('click', closeCart);
drawerBackdrop.addEventListener('click', closeCart);
document.querySelector('#clear-cart').addEventListener('click', () => {
  cart = [];
  saveCart();
  renderCart();
});
document.querySelector('#checkout-button').addEventListener('click', openCheckout);

document.querySelector('#detail-dialog').addEventListener('click', (event) => {
  if (event.target.closest('[data-close-dialog]')) event.currentTarget.close();
  const button = event.target.closest('[data-action="add-and-close"]');
  if (button) {
    addToCart(button.dataset.id);
    event.currentTarget.close();
  }
});

document.querySelectorAll('[data-close-dialog]').forEach((button) => {
  button.addEventListener('click', () => button.closest('dialog').close());
});

document.querySelector('#checkout-form').addEventListener('submit', (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  if (!form.reportValidity() || !cart.length) return;
  const name = new FormData(form).get('name').trim();
  const orderNumber = `SH-${Math.random().toString(36).slice(2, 8).toUpperCase()}`;
  document.querySelector('#confirmation-message').textContent = `Thanks, ${name}! Your demo order ${orderNumber} is confirmed in this browser.`;
  cart = [];
  saveCart();
  renderCart();
  document.querySelector('#checkout-dialog').close();
  closeCart();
  document.querySelector('#confirmation-dialog').showModal();
});

document.querySelector('#done-button').addEventListener('click', () => document.querySelector('#confirmation-dialog').close());
document.querySelector('#account-button').addEventListener('click', () => document.querySelector('#info-dialog').showModal());
document.querySelector('#orders-button').addEventListener('click', () => {
  document.querySelector('#info-title').textContent = 'Orders are just a demo';
  document.querySelector('#info-message').textContent = 'This storefront does not connect to an account or keep order history. Demo orders are confirmed in the browser only.';
  document.querySelector('#info-dialog').showModal();
});
document.querySelector('#info-dialog').addEventListener('close', () => {
  document.querySelector('#info-title').textContent = 'A local shopping demo';
  document.querySelector('#info-message').textContent = 'This storefront runs in your browser. Account, order history, and delivery services are not connected.';
});

document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && !document.querySelector('dialog[open]') && cartDrawer.classList.contains('is-open')) closeCart();
});

renderProducts();
renderCart();
