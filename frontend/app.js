// ─── Config ───────────────────────────────────────────────────────────────────
const API = `${window.location.protocol}//${window.location.host}/api`;

// ─── State ────────────────────────────────────────────────────────────────────
const state = {
  cart: JSON.parse(localStorage.getItem('hh_cart') || '[]'),
  checkoutInfo: {},
  checkoutPayment: {}
};

function saveCart() {
  localStorage.setItem('hh_cart', JSON.stringify(state.cart));
  updateCartBadge();
}

function addToCart(product, qty = 1) {
  const existing = state.cart.find(i => i.id === product.id);
  if (existing) { existing.qty += qty; } else { state.cart.push({ ...product, qty }); }
  saveCart();
  showToast('Producto agregado al carrito', 'success');
}

function removeFromCart(productId) {
  state.cart = state.cart.filter(i => i.id !== productId);
  saveCart();
}

function updateQty(productId, qty) {
  const item = state.cart.find(i => i.id === productId);
  if (item) { item.qty = Math.max(1, qty); saveCart(); }
}

function cartTotal() {
  return state.cart.reduce((s, i) => s + i.price * i.qty, 0);
}

function updateCartBadge() {
  const badge = document.getElementById('cart-badge');
  const totalQty = state.cart.reduce((s, i) => s + i.qty, 0);
  if (badge) {
    badge.textContent = totalQty;
    badge.classList.toggle('hidden', totalQty === 0);
  }
}

// ─── Router ───────────────────────────────────────────────────────────────────
const routes = {
  '/': renderHome,
  '/producto': renderProduct,
  '/carrito': renderCart,
  '/checkout': renderCheckout,
  '/rastrear': renderTracking,
  '/contacto': renderContact,
  '/admin': renderAdminLogin,
  '/admin/pedidos': renderAdminOrders,
  '/admin/inventario': renderAdminInventory,
  '/admin/clientes': renderAdminCustomers,
  '/admin/contactos': renderAdminContacts,
};

function navigate(path, pushState = true) {
  if (pushState) window.history.pushState({}, '', path);
  const route = routes[path] || routes['/'];
  route();
  window.scrollTo(0, 0);
}

window.navigate = navigate;
window.addEventListener('popstate', () => navigate(location.pathname, false));

// ─── API Helpers ──────────────────────────────────────────────────────────────
async function apiFetch(path, opts = {}) {
  const token = localStorage.getItem('admin_token');
  const headers = { 'Content-Type': 'application/json' };
  if (token) headers['Authorization'] = `Bearer ${token}`;

  try {
    const res = await fetch(API + path, { headers: { ...headers, ...opts.headers }, ...opts });
    if (res.status === 401) {
      // Token inválido, redirigir a login
      localStorage.removeItem('admin_token');
      navigate('/admin');
      return;
    }
    if (!res.ok) throw await res.json();
    return res.json();
  } catch (e) {
    console.error('API error:', e);
    throw e;
  }
}

// ─── Toast ────────────────────────────────────────────────────────────────────
function showToast(msg, type = '') {
  let t = document.getElementById('toast');
  if (!t) { t = document.createElement('div'); t.id = 'toast'; t.className = 'toast'; document.body.appendChild(t); }
  t.textContent = msg;
  t.className = `toast ${type}`;
  setTimeout(() => t.classList.add('show'), 10);
  setTimeout(() => t.classList.remove('show'), 3000);
}

// ─── SVG Icons ────────────────────────────────────────────────────────────────
const icons = {
  heart: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M20.84 4.61a5.5 5.5 0 00-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 00-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 000-7.78z"/></svg>`,
  droplet: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M12 2.69l5.66 5.66a8 8 0 11-11.31 0z"/></svg>`,
  thermometer: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M14 14.76V3.5a2.5 2.5 0 00-5 0v11.26a4.5 4.5 0 105 0z"/></svg>`,
  shield: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>`,
  truck: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="1" y="3" width="15" height="13"/><path d="M16 8h4l3 3v5h-7V8z"/><circle cx="5.5" cy="18.5" r="2.5"/><circle cx="18.5" cy="18.5" r="2.5"/></svg>`,
  check: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polyline points="20 6 9 17 4 12"/></svg>`,
  cart: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M6 2L3 6v14a2 2 0 002 2h14a2 2 0 002-2V6l-3-4z"/><line x1="3" y1="6" x2="21" y2="6"/><path d="M16 10a4 4 0 01-8 0"/></svg>`,
  back: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="15 18 9 12 15 6"/></svg>`,
  search: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>`,
  download: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>`,
  lock: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0110 0v4"/></svg>`,
  user: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M20 21v-2a4 4 0 00-4-4H8a4 4 0 00-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>`,
  package: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><polyline points="16 16 12 20 8 16"/><line x1="12" y1="20" x2="12" y2="4"/><path d="M20 11.19A8 8 0 118 2.53"/></svg>`,
  grid: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/><rect x="14" y="14" width="7" height="7"/></svg>`,
  settings: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 00.33 1.82l.06.06a2 2 0 010 2.83 2 2 0 01-2.83 0l-.06-.06a1.65 1.65 0 00-1.82-.33 1.65 1.65 0 00-1 1.51V21a2 2 0 01-2 2 2 2 0 01-2-2v-.09A1.65 1.65 0 009 19.4a1.65 1.65 0 00-1.82.33l-.06.06a2 2 0 01-2.83 0 2 2 0 010-2.83l.06-.06A1.65 1.65 0 004.68 15a1.65 1.65 0 00-1.51-1H3a2 2 0 01-2-2 2 2 0 012-2h.09A1.65 1.65 0 004.6 9a1.65 1.65 0 00-.33-1.82l-.06-.06a2 2 0 010-2.83 2 2 0 012.83 0l.06.06A1.65 1.65 0 009 4.68a1.65 1.65 0 001-1.51V3a2 2 0 012-2 2 2 0 012 2v.09a1.65 1.65 0 001 1.51 1.65 1.65 0 001.82-.33l.06-.06a2 2 0 012.83 0 2 2 0 010 2.83l-.06.06A1.65 1.65 0 0019.4 9a1.65 1.65 0 001.51 1H21a2 2 0 012 2 2 2 0 01-2 2h-.09a1.65 1.65 0 00-1.51 1z"/></svg>`,
};

function formatCurrency(n) { return '$' + Number(n).toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ','); }
function formatDate(d) { return new Date(d).toLocaleDateString('es-MX'); }
function initials(name) { return name ? name.split(' ').slice(0,2).map(w=>w[0]).join('').toUpperCase() : '?'; }
const avatarColors = ['#EFF6FF,#1D4ED8','#F0FDF4,#15803D','#FFFBEB,#B45309','#FEF2F2,#B91C1C','#F5F3FF,#7C3AED','#ECFDF5,#065F46'];
function avatarStyle(i) { const [bg,c] = avatarColors[i % avatarColors.length].split(','); return `background:${bg};color:${c}`; }

// ─── Shared Navbar ─────────────────────────────────────────────────────────── 
function renderNavbar() {
  return `
  <nav class="navbar">
    <div class="navbar-logo" onclick="navigate('/')" style="cursor:pointer">
      <img src="logoHH.jpeg" alt ="Logo" style="width:32px; height:32px; object-fit:cover; border-radius:50%;">
      <span>Home Health</span>
    </div>
    <div class="navbar-links">
      <a onclick="navigate('/')" href="#">Inicio</a>
      <a onclick="navigate('/producto')" href="#">Producto</a>
      <a onclick="navigate('/contacto')" href="#">Contacto</a>
      <a onclick="navigate('/rastrear')" href="#">Rastrear Pedido</a>
    </div>
    <div class="navbar-right">
      <button class="cart-btn" onclick="navigate('/carrito')">
        ${icons.cart}
        <span class="cart-badge ${state.cart.reduce((s,i)=>s+i.qty,0)===0?'hidden':''}" id="cart-badge">${state.cart.reduce((s,i)=>s+i.qty,0)}</span>
      </button>
    </div>
  </nav>`;
}

function renderFooter() {
  return `
  <footer class="footer">
    <div class="footer-grid">
      <div class="footer-col">
        <h4>Home Health</h4>
        <p>Innovación en salud para tu hogar. Tecnología de vanguardia para tu bienestar.</p>
      </div>
      <div class="footer-col">
        <h4>Contacto</h4>
        <a href="#">Email: info@homehealth.com</a>
        <a href="#">Tel: +1 (555) 123-4567</a>
      </div>
      <div class="footer-col">
        <h4>Información</h4>
        <a href="#">Envíos a todo el país</a>
        <a href="#">Garantía de 2 años</a>
        <a onclick="navigate('/admin')" href="#" style="color:#475569">Admin Panel</a>
      </div>
    </div>
    <div class="footer-bottom">© 2026 Home Health. Todos los derechos reservados.</div>
  </footer>`;
}

// ─── HOME ──────────────────────────────────────────────────────────────────────
function renderHome() {
  document.getElementById('app').innerHTML = `
  ${renderNavbar()}
  <section class="hero">
    <div class="hero-content">
      <div class="hero-tag">${icons.check} Nuevo Producto</div>
      <h1>Tu salud,<br><span>siempre bajo control</span></h1>
      <p>Health Monitor Pro es el dispositivo inteligente que revoluciona el monitoreo de salud en casa. Tecnología médica de grado profesional al alcance de tu mano.</p>
      <div class="hero-actions">
        <button class="btn btn-primary btn-lg" onclick="navigate('/producto')">Ver Producto</button>
        <button class="btn btn-outline btn-lg" onclick="navigate('/producto')">Comprar Ahora - $1,799.99</button>
      </div>
      <div class="hero-perks">
        <div class="hero-perk">${icons.check} Envío gratis</div>
        <div class="hero-perk">${icons.check} Garantía 2 años</div>
      </div>
    </div>
    <div class="hero-image">
      <div class="hero-device">
        <div class="device-screen">
          <div class="device-metric">${icons.heart}<span class="val">68</span><span class="unit">BPM</span></div>
          <div class="device-metric">${icons.droplet}<span class="val">98</span><span class="unit">%</span></div>
          <div class="device-metric">${icons.thermometer}<span class="val">36.8</span><span class="unit">°C</span></div>
          <div class="device-brand">HEALTH HOUSE</div>
        </div>
      </div>
    </div>
  </section>

  <section class="section section-gray">
    <div class="section-header">
      <h2>¿Por qué elegir Home Health?</h2>
      <p>Comprometidos con tu bienestar y tranquilidad</p>
    </div>
    <div class="features-grid">
      <div class="feature-card">
        <div class="feature-icon">${icons.heart}</div>
        <h3>Monitoreo Continuo</h3>
        <p>Seguimiento 24/7 de tus signos vitales con tecnología de precisión médica</p>
      </div>
      <div class="feature-card">
        <div class="feature-icon">${icons.shield}</div>
        <h3>Certificación Médica</h3>
        <p>Dispositivo certificado y aprobado por autoridades sanitarias internacionales</p>
      </div>
      <div class="feature-card">
        <div class="feature-icon">${icons.truck}</div>
        <h3>Envío Rápido</h3>
        <p>Entrega en 2-3 días hábiles con seguimiento en tiempo real</p>
      </div>
    </div>
  </section>

  <section class="tech-section">
    <div class="tech-content">
      <h2>Tecnología que <span>cuida de ti</span></h2>
      <ul class="tech-list">
        <li>
          <div class="tech-check">${icons.check}</div>
          <div><h4>Medición Precisa</h4><p>Ritmo cardíaco, pulso, oxigenación y temperatura corporal</p></div>
        </li>
        <li>
          <div class="tech-check">${icons.check}</div>
          <div><h4>App Móvil Incluida</h4><p>Sincroniza tus datos y comparte con tu médico</p></div>
        </li>
        <li>
          <div class="tech-check">${icons.check}</div>
          <div><h4>Alertas Inteligentes</h4><p>Notificaciones instantáneas ante valores anormales</p></div>
        </li>
      </ul>
      <button class="btn btn-primary" onclick="navigate('/producto')">Conocer Más</button>
    </div>
    <div class="tech-image">
      <div class="tech-device">
        <div class="device-screen" style="width:200px;height:200px;">
          <div class="device-metric" style="font-size:14px">${icons.heart}<span class="val" style="font-size:20px">68</span><span class="unit" style="font-size:11px">BPM</span></div>
          <div class="device-metric" style="font-size:14px">${icons.droplet}<span class="val" style="font-size:20px">98</span><span class="unit" style="font-size:11px">%</span></div>
          <div class="device-metric" style="font-size:14px">${icons.thermometer}<span class="val" style="font-size:20px">36.8</span><span class="unit" style="font-size:11px">°C</span></div>
          <div class="device-brand" style="font-size:11px">HEALTH HOUSE</div>
        </div>
      </div>
    </div>
  </section>

  <section class="cta-banner">
    <h2>Comienza tu viaje hacia una vida más saludable</h2>
    <p>Únete a más de 10,000 usuarios satisfechos que ya confían en Health Monitor Pro</p>
    <button class="btn btn-outline" onclick="navigate('/producto')">Comprar Ahora</button>
  </section>
  ${renderFooter()}`;
}

// ─── CONTACT PAGE ──────────────────────────────────────────────────────────────
function renderContact() {
  document.getElementById('app').innerHTML = renderNavbar() + `
  <div class="contact-page">
    <div class="contact-header">
      <h1>Contáctanos</h1>
      <p>¿Tienes preguntas sobre nuestros productos o necesitas soporte? Estamos aquí para ayudarte.</p>
    </div>
    <div class="contact-layout">
      <div class="contact-form">
        <form id="contact-form">
          <div class="form-group">
            <label for="name">Nombre completo</label>
            <input type="text" id="name" name="name" required>
          </div>
          <div class="form-group">
            <label for="email">Correo electrónico</label>
            <input type="email" id="email" name="email" required>
          </div>
          <div class="form-group">
            <label for="subject">Asunto</label>
            <input type="text" id="subject" name="subject" required>
          </div>
          <div class="form-group">
            <label for="message">Mensaje</label>
            <textarea id="message" name="message" rows="6" required></textarea>
          </div>
          <button type="submit" class="btn btn-primary">Enviar Mensaje</button>
        </form>
      </div>
      <div class="contact-info">
        <h3>Información de Contacto</h3>
        <div class="contact-detail">
          <div class="contact-icon">${icons.user}</div>
          <div>
            <strong>Email</strong><br>
            info@homehealth.com
          </div>
        </div>
        <div class="contact-detail">
          <div class="contact-icon">${icons.heart}</div>
          <div>
            <strong>Teléfono</strong><br>
            +1 (555) 123-4567
          </div>
        </div>
        <div class="contact-detail">
          <div class="contact-icon">${icons.truck}</div>
          <div>
            <strong>Horarios</strong><br>
            Lunes a Viernes: 9:00 - 18:00<br>
            Sábado: 10:00 - 14:00
          </div>
        </div>
      </div>
    </div>
  </div>
  ${renderFooter()}`;

  document.getElementById('contact-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    const formData = new FormData(e.target);
    const data = Object.fromEntries(formData);
    try {
      await apiFetch('/contact', { method: 'POST', body: JSON.stringify(data) });
      showToast('Mensaje enviado exitosamente. Te responderemos pronto.', 'success');
      e.target.reset();
    } catch (err) {
      showToast('Error al enviar el mensaje. Inténtalo de nuevo.', 'error');
    }
  });
}

// ─── PRODUCT PAGE ──────────────────────────────────────────────────────────────
async function renderProduct() {
  document.getElementById('app').innerHTML = renderNavbar() + `<div class="product-page"><div class="spinner">Cargando...</div></div>`;
  const prod = await apiFetch('/product');
  document.getElementById('app').innerHTML = renderNavbar() + `
  <div class="product-page">
    <a class="back-link" onclick="navigate('/')" href="#">${icons.back} Volver</a>
    <div class="product-layout">
      <div class="product-gallery">
        <div class="main-img">
          <div class="device-screen" style="width:240px;height:240px;background:#1a1a2e;border-radius:16px">
            <div class="device-metric">${icons.heart}<span class="val">68</span><span class="unit">BPM</span></div>
            <div class="device-metric">${icons.droplet}<span class="val">98</span><span class="unit">%</span></div>
            <div class="device-metric">${icons.thermometer}<span class="val">36.8</span><span class="unit">°C</span></div>
            <div class="device-brand">HEALTH HOUSE</div>
          </div>
        </div>
        <div class="gallery-thumbs">
          ${[1,2,3].map((n,i) => `<div class="gallery-thumb ${i===0?'active':''}" style="font-size:24px;color:#94a3b8">◉</div>`).join('')}
        </div>
      </div>
      <div class="product-info">
        <h1>${prod.name}</h1>
        <div class="product-rating">
          <div class="stars">${[1,2,3,4,5].map(s=>`<svg class="star${s<=4.5?'':' empty'}" viewBox="0 0 20 20"><path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z"/></svg>`).join('')}</div>
          <span class="rating-count">${prod.rating} (${prod.reviews.toLocaleString()} reseñas)</span>
        </div>
        <div class="product-price">${formatCurrency(prod.price)}</div>
        <p class="product-desc">${prod.description}</p>
        <div class="product-badges">
          <div class="product-badge">${icons.shield}<span>2 años garantía</span></div>
          <div class="product-badge">${icons.truck}<span>Envío gratis</span></div>
          <div class="product-badge">${icons.heart}<span>Soporte 24/7</span></div>
        </div>
        <div class="qty-row">
          <span class="qty-label">Cantidad</span>
          <div class="qty-ctrl">
            <button class="qty-btn" onclick="qtyChange(-1)">−</button>
            <input class="qty-num" id="qty-input" type="number" value="1" min="1" max="10" />
            <button class="qty-btn" onclick="qtyChange(1)">+</button>
          </div>
          <div class="in-stock">${icons.check} En stock</div>
        </div>
        <div class="product-actions">
          <button class="btn btn-primary" style="flex:1" onclick="addProductToCart()">Agregar al Carrito</button>
          <button class="btn btn-dark" style="flex:1" onclick="buyNow()">Comprar Ahora</button>
        </div>
      </div>
    </div>

    <div class="features-section">
      <h2>Características Principales</h2>
      <div class="features-cards">
        ${prod.features.map(f=>`
        <div class="feature-card" style="background:var(--gray-50);border-radius:var(--radius);text-align:left;padding:20px">
          <div class="feature-icon" style="margin:0 0 12px">${icons[f.icon]||icons.heart}</div>
          <h3 style="font-size:15px">${f.title}</h3>
          <p style="font-size:13px">${f.desc}</p>
        </div>`).join('')}
      </div>
    </div>

    <div class="specs-section">
      <h2>Especificaciones Técnicas</h2>
      <div class="spec-table">
        ${prod.specs.map(s=>`<div class="spec-row"><span class="spec-label">${s.label}</span><span class="spec-value">${s.value}</span></div>`).join('')}
      </div>
    </div>
  </div>
  ${renderFooter()}`;

  window.qtyChange = (d) => {
    const el = document.getElementById('qty-input');
    el.value = Math.max(1, Math.min(10, parseInt(el.value) + d));
  };
  window.addProductToCart = () => {
    const qty = parseInt(document.getElementById('qty-input').value);
    addToCart({ id: 'health-monitor-pro', name: 'Health Monitor Pro', price: 1799.99 }, qty);
    updateCartBadge();
  };
  window.buyNow = () => {
    const qty = parseInt(document.getElementById('qty-input').value);
    addToCart({ id: 'health-monitor-pro', name: 'Health Monitor Pro', price: 1799.99 }, qty);
    navigate('/carrito');
  };
}

// ─── CART ──────────────────────────────────────────────────────────────────────
function renderCart() {
  const total = cartTotal();
  document.getElementById('app').innerHTML = renderNavbar() + `
  <div class="cart-page">
    <h1>Carrito de Compras</h1>
    ${state.cart.length === 0 ? `
      <div class="empty-cart">
        ${icons.cart}
        <p style="font-size:18px;font-weight:500;margin-bottom:8px">Tu carrito está vacío</p>
        <p style="font-size:14px">Agrega el Health Monitor Pro para comenzar</p>
        <button class="btn btn-primary" style="margin-top:20px" onclick="navigate('/producto')">Ver Producto</button>
      </div>` : `
    <div class="cart-layout">
      <div>
        ${state.cart.map(item => `
        <div class="cart-item">
          <div class="cart-item-img">
            <div style="width:50px;height:50px;background:#111;border-radius:8px;display:flex;align-items:center;justify-content:center;color:#fff;font-size:10px;text-align:center;padding:4px">HH<br>PRO</div>
          </div>
          <div class="cart-item-info">
            <div class="cart-item-name">${item.name}</div>
            <div class="cart-item-price">${formatCurrency(item.price)}</div>
            <div class="qty-ctrl" style="margin-top:8px;width:fit-content">
              <button class="qty-btn" onclick="updateQtyCart('${item.id}',-1)">−</button>
              <input class="qty-num" id="qty-${item.id}" value="${item.qty}" min="1" onchange="updateQtyCart('${item.id}',0,this.value)" />
              <button class="qty-btn" onclick="updateQtyCart('${item.id}',1)">+</button>
            </div>
          </div>
          <div class="cart-item-right">
            <div class="cart-item-total">${formatCurrency(item.price * item.qty)}</div>
            <button class="remove-btn" onclick="removeCartItem('${item.id}')">🗑 Eliminar</button>
          </div>
        </div>`).join('')}
        <a class="continue-link" onclick="navigate('/')" href="#">${icons.back} Continuar comprando</a>
      </div>
      <div>
        <div class="order-summary">
          <h2>Resumen del Pedido</h2>
          ${state.cart.map(i=>`<div class="summary-row"><span>${i.name} × ${i.qty}</span><span>${formatCurrency(i.price*i.qty)}</span></div>`).join('')}
          <div class="summary-row"><span>Envío</span><span>Gratis</span></div>
          <div class="free-ship">${icons.check} ¡Envío gratis en tu pedido!</div>
          <p style="font-size:12px;color:var(--gray-400);margin-bottom:8px">* Precio con IVA incluido</p>
          <div class="summary-total"><span>Total</span><span>${formatCurrency(total)}</span></div>
          <button class="btn btn-primary btn-full" style="margin-top:16px" onclick="navigate('/checkout')">Proceder al Pago</button>
          <div class="trust-items" style="margin-top:12px">
            <div class="trust-item">${icons.check} Pago seguro garantizado</div>
            <div class="trust-item">${icons.check} Devoluciones en 30 días</div>
            <div class="trust-item">${icons.check} Garantía del fabricante</div>
          </div>
        </div>
      </div>
    </div>`}
  </div>
  ${renderFooter()}`;

  window.updateQtyCart = (id, delta, val) => {
    const item = state.cart.find(i => i.id === id);
    if (!item) return;
    if (delta !== 0) { item.qty = Math.max(1, item.qty + delta); }
    else { item.qty = Math.max(1, parseInt(val) || 1); }
    saveCart();
    renderCart();
  };
  window.removeCartItem = (id) => { removeFromCart(id); renderCart(); };
}

// ─── CHECKOUT ──────────────────────────────────────────────────────────────────
let checkoutStep = 1;

function renderCheckout() {
  if (state.cart.length === 0) { navigate('/carrito'); return; }
  if (checkoutStep === 1) renderCheckoutInfo();
  else if (checkoutStep === 2) renderCheckoutPayment();
  else renderCheckoutReview();
}

function stepsHtml(active) {
  return `
  <div class="steps">
    <div class="step ${active>=1?(active>1?'done':'active'):''}">
      <div class="step-num">${active>1?'✓':'1'}</div> Información
    </div>
    <div class="step-line ${active>1?'done':''}"></div>
    <div class="step ${active>=2?(active>2?'done':'active'):''}">
      <div class="step-num">${active>2?'✓':'2'}</div> Pago
    </div>
    <div class="step-line ${active>2?'done':''}"></div>
    <div class="step ${active>=3?'active':''}">
      <div class="step-num">3</div> Revisión
    </div>
  </div>`;
}

function summaryPanel() {
  return `
  <div class="order-summary">
    <h2>Resumen del Pedido</h2>
    ${state.cart.map(i=>`<div class="summary-row"><span>${i.name} × ${i.qty}</span><span>${formatCurrency(i.price*i.qty)}</span></div>`).join('')}
    <div class="summary-row"><span>Subtotal</span><span>${formatCurrency(cartTotal())}</span></div>
    <div class="summary-row"><span>Envío</span><span>Gratis</span></div>
    <p style="font-size:12px;color:var(--gray-400)">* Precio con IVA incluido</p>
    <div class="summary-total"><span>Total</span><span>${formatCurrency(cartTotal())}</span></div>
  </div>`;
}

function renderCheckoutInfo() {
  const info = state.checkoutInfo;
  document.getElementById('app').innerHTML = renderNavbar() + `
  <div class="checkout-page">
    <a class="back-link" onclick="navigate('/carrito')" href="#">${icons.back} Volver al carrito</a>
    ${stepsHtml(1)}
    <div class="checkout-layout">
      <div class="checkout-panel">
        <h2>Información de Envío</h2>
        <div class="form-group">
          <label>Nombre Completo <span>*</span></label>
          <input class="form-input" id="name" placeholder="Juan Pérez" value="${info.name||''}"/>
        </div>
        <div class="form-row">
          <div class="form-group">
            <label>Email <span>*</span></label>
            <input class="form-input" id="email" type="email" placeholder="juan@ejemplo.com" value="${info.email||''}"/>
          </div>
          <div class="form-group">
            <label>Teléfono <span>*</span></label>
            <input class="form-input" id="phone" placeholder="+52 123 456 7890" value="${info.phone||''}"/>
          </div>
        </div>
        <div class="form-group">
          <label>Dirección <span>*</span></label>
          <input class="form-input" id="address" placeholder="Calle, Número, Colonia" value="${info.address||''}"/>
        </div>
        <div class="form-row-3">
          <div class="form-group">
            <label>Ciudad <span>*</span></label>
            <input class="form-input" id="city" placeholder="Ciudad" value="${info.city||''}"/>
          </div>
          <div class="form-group">
            <label>Estado <span>*</span></label>
            <input class="form-input" id="state" placeholder="Estado" value="${info.state||''}"/>
          </div>
          <div class="form-group">
            <label>Código Postal <span>*</span></label>
            <input class="form-input" id="zip" placeholder="00000" value="${info.zip||''}"/>
          </div>
        </div>
        <button class="btn btn-primary btn-full" onclick="submitInfo()">Continuar al Pago</button>
      </div>
      ${summaryPanel()}
    </div>
  </div>${renderFooter()}`;

  window.submitInfo = () => {
    const vals = ['name','email','phone','address','city','state','zip'].reduce((o,k)=>{o[k]=document.getElementById(k).value.trim();return o;},{});
    if (Object.values(vals).some(v=>!v)) { showToast('Por favor completa todos los campos','error'); return; }
    state.checkoutInfo = vals;
    checkoutStep = 2;
    renderCheckoutPayment();
  };
}

function renderCheckoutPayment() {
  const pay = state.checkoutPayment;
  document.getElementById('app').innerHTML = renderNavbar() + `
  <div class="checkout-page">
    <a class="back-link" onclick="goBackStep()" href="#">${icons.back} Atrás</a>
    ${stepsHtml(2)}
    <div class="checkout-layout">
      <div class="checkout-panel">
        <h2>Método de Pago</h2>
        <div class="payment-methods">
          <div class="pay-method active" id="pm-card" onclick="selectPay('card')">
            ${icons.lock}<span>Tarjeta</span>
          </div>
          <div class="pay-method" id="pm-bank" onclick="selectPay('bank')">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="2" y="7" width="20" height="14" rx="2"/><path d="M16 21V5a2 2 0 00-2-2h-4a2 2 0 00-2 2v16"/></svg><span>Banco</span>
          </div>
          <div class="pay-method" id="pm-mobile" onclick="selectPay('mobile')">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="5" y="2" width="14" height="20" rx="2"/><line x1="12" y1="18" x2="12.01" y2="18"/></svg><span>Móvil</span>
          </div>
        </div>
        <div id="card-fields">
          <div class="form-group">
            <label>Número de Tarjeta <span>*</span></label>
            <input class="form-input" id="card-num" placeholder="1234 5678 9012 3456" maxlength="19" value="${pay.cardNumber||''}" oninput="formatCard(this)"/>
          </div>
          <div class="form-group">
            <label>Nombre en la Tarjeta <span>*</span></label>
            <input class="form-input" id="card-name" placeholder="JUAN PEREZ" style="text-transform:uppercase" value="${pay.cardName||''}"/>
          </div>
          <div class="form-row">
            <div class="form-group">
              <label>Fecha de Expiración <span>*</span></label>
              <input class="form-input" id="card-exp" placeholder="MM/YY" maxlength="5" value="${pay.cardExp||''}" oninput="formatExp(this)"/>
            </div>
            <div class="form-group">
              <label>CVV <span>*</span></label>
              <input class="form-input" id="card-cvv" placeholder="123" maxlength="4" type="password" value="${pay.cardCvv||''}"/>
            </div>
          </div>
        </div>
        <div class="secure-note">${icons.lock} Tu información de pago está encriptada y segura. No almacenamos datos de tarjetas de crédito.</div>
        <div class="form-actions">
          <button class="btn" style="border:1.5px solid var(--gray-200);color:var(--gray-600)" onclick="goBackStep()">Atrás</button>
          <button class="btn btn-primary" style="flex:1" onclick="submitPayment()">Revisar Pedido</button>
        </div>
      </div>
      ${summaryPanel()}
    </div>
  </div>${renderFooter()}`;

  let selectedMethod = 'card';
  window.selectPay = (m) => {
    selectedMethod = m;
    document.querySelectorAll('.pay-method').forEach(el => el.classList.remove('active'));
    document.getElementById(`pm-${m}`).classList.add('active');
  };
  window.formatCard = (el) => { el.value = el.value.replace(/\D/g,'').replace(/(\d{4})(?=\d)/g,'$1 ').slice(0,19); };
  window.formatExp = (el) => { el.value = el.value.replace(/\D/g,'').replace(/^(\d{2})(\d)/,'$1/$2').slice(0,5); };
  window.goBackStep = () => { checkoutStep = 1; renderCheckoutInfo(); };
  window.submitPayment = () => {
    const num = document.getElementById('card-num').value.trim();
    const name = document.getElementById('card-name').value.trim();
    const exp = document.getElementById('card-exp').value.trim();
    const cvv = document.getElementById('card-cvv').value.trim();
    if (!num || !name || !exp || !cvv) { showToast('Por favor completa los datos de pago','error'); return; }
    state.checkoutPayment = { method: selectedMethod, cardNumber: num.replace(/\s/g,''), cardName: name, cardExp: exp, cardCvv: cvv };
    checkoutStep = 3;
    renderCheckoutReview();
  };
}

function renderCheckoutReview() {
  const info = state.checkoutInfo;
  const pay = state.checkoutPayment;
  document.getElementById('app').innerHTML = renderNavbar() + `
  <div class="checkout-page">
    ${stepsHtml(3)}
    <div class="checkout-layout">
      <div>
        <div class="review-block">
          <h3>Información de Envío <a onclick="checkoutStep=1;renderCheckoutInfo()">Editar</a></h3>
          <div class="review-field"><strong>Nombre:</strong> ${info.name}</div>
          <div class="review-field"><strong>Email:</strong> ${info.email}</div>
          <div class="review-field"><strong>Teléfono:</strong> ${info.phone}</div>
          <div class="review-field"><strong>Dirección:</strong> ${info.address}</div>
          <div class="review-field"><strong>Ciudad:</strong> ${info.city}, ${info.state} ${info.zip}</div>
        </div>
        <div class="review-block">
          <h3>Método de Pago <a onclick="checkoutStep=2;renderCheckoutPayment()">Editar</a></h3>
          <div class="review-field"><strong>Tarjeta de Crédito</strong></div>
          <div class="review-field">···· ···· ···· ${pay.cardNumber.slice(-4)}</div>
        </div>
        <button class="btn btn-primary btn-full" id="confirm-btn" onclick="confirmOrder()" style="margin-top:8px">Confirmar y Realizar Pedido</button>
      </div>
      ${summaryPanel()}
    </div>
  </div>${renderFooter()}`;

  window.confirmOrder = async () => {
    const btn = document.getElementById('confirm-btn');
    btn.disabled = true; btn.textContent = 'Procesando...';
    try {
      const result = await apiFetch('/orders', {
        method: 'POST',
        body: JSON.stringify({ customer: state.checkoutInfo, payment: state.checkoutPayment, items: state.cart.map(i=>({name:i.name,qty:i.qty,price:i.price})) })
      });
      state.cart = [];
      saveCart();
      checkoutStep = 1;
      // Redirect to tracking with order info
      state.lastOrder = result;
      navigate('/rastrear');
      // Auto-search the order
      setTimeout(() => {
        document.getElementById('track-input').value = result.orderId;
        window.searchOrder();
      }, 300);
    } catch (e) {
      showToast('Error al procesar el pedido. Intenta de nuevo.','error');
      btn.disabled = false; btn.textContent = 'Confirmar y Realizar Pedido';
    }
  };
}

// ─── TRACKING ──────────────────────────────────────────────────────────────────
function renderTracking() {
  document.getElementById('app').innerHTML = renderNavbar() + `
  <div class="tracking-page">
    <h1>Rastrear Pedido</h1>
    <p>Ingresa tu número de pedido o código de rastreo para ver el estado de tu envío.</p>
    <div class="track-form">
      <input id="track-input" class="form-input" placeholder="Ej: ORD-1234567890 o HHX1Y2Z3" style="flex:1"/>
      <button class="btn btn-primary" onclick="searchOrder()">
        ${icons.search} Buscar
      </button>
    </div>
    <div id="track-result"></div>
  </div>${renderFooter()}`;

  window.searchOrder = async () => {
    const code = document.getElementById('track-input').value.trim();
    if (!code) { showToast('Ingresa un número de pedido','error'); return; }
    const el = document.getElementById('track-result');
    el.innerHTML = '<div class="spinner">Buscando...</div>';
    try {
      const order = await apiFetch(`/orders/track/${code}`);
      el.innerHTML = `
      <div class="order-found">
        <h2>¡Pedido Confirmado!</h2>
        <p>Hemos recibido tu pedido y estamos procesándolo</p>
        <div class="order-codes">
          <div class="order-code"><div class="code-label">Número de Pedido</div><div class="code-val">${order.id}</div></div>
          <div class="order-code"><div class="code-label">Número de Rastreo</div><div class="code-val">${order.trackingCode}</div></div>
        </div>
      </div>
      <div class="tracking-detail">
        <div style="display:flex;justify-content:space-between;align-items:flex-start">
          <div>
            <h3>Pedido ${order.id}</h3>
            <div class="detail-meta">Realizado el ${formatDate(order.date)} · Rastreo: <strong>${order.trackingCode}</strong></div>
          </div>
          <button class="download-btn">${icons.download} Descargar Factura</button>
        </div>
        <h4 style="font-size:14px;font-weight:600;color:var(--gray-600);margin-bottom:16px">Estado del Envío</h4>
        <div class="timeline">
          ${order.timeline.map((step, i) => `
          <div class="timeline-item">
            <div class="timeline-left">
              <div class="tl-dot ${step.done?'done':'pending'}">${icons.check}</div>
              ${i < order.timeline.length - 1 ? `<div class="tl-line ${step.done?'done':''}"></div>` : ''}
            </div>
            <div class="timeline-content">
              <h4>${step.label}</h4>
              <p>${step.done ? step.desc : ''}</p>
            </div>
          </div>`).join('')}
        </div>
      </div>
      <div class="tracking-products">
        <h3>Productos</h3>
        ${order.items.map(i=>`<div class="prod-row"><span>${i.name} × ${i.qty}</span><span>${formatCurrency(i.price*i.qty)}</span></div>`).join('')}
        <div class="total-row"><span>Total</span><span>${formatCurrency(order.total)}</span></div>
        ${order.estimatedDelivery ? `<div class="delivery-est">${icons.truck}<div><span>Entrega Estimada</span><strong>${formatDate(order.estimatedDelivery)}</strong></div></div>` : ''}
      </div>
      <div class="tracking-address">
        <h3>Información de Envío</h3>
        <p style="font-size:14px;color:var(--gray-600);line-height:1.8">${order.shippingInfo.name}<br>${order.shippingInfo.address}<br>${order.shippingInfo.city}<br>${order.shippingInfo.phone}<br>${order.shippingInfo.email}</p>
      </div>`;
    } catch {
      el.innerHTML = `<div class="not-found"><strong>Pedido no encontrado.</strong><br>Verifica el número e intenta de nuevo.</div>`;
    }
  };
}

// ─── ADMIN LAYOUT ─────────────────────────────────────────────────────────────
function adminShell(pageTitle, contentHtml, activeNav) {
  const navItems = [
    { label: 'Dashboard', path: '/admin', icon: icons.grid, id: 'dashboard' },
    { label: 'Pedidos', path: '/admin/pedidos', icon: icons.cart, id: 'pedidos', badge: true },
    { label: 'Mensajes', path: '/admin/contactos', icon: icons.user, id: 'contactos' },
    { label: 'Inventario', path: '/admin/inventario', icon: icons.package, id: 'inventario' },
    { label: 'Clientes', path: '/admin/clientes', icon: icons.user, id: 'clientes' },
  ];
  return `
  <div class="admin-layout">
    <aside class="admin-sidebar">
      <div class="logo-area">
        <h2>Home Health</h2>
        <small>Panel de Administrador</small>
      </div>
      <nav>
        <div class="nav-group">
          <div class="nav-group-label">General</div>
          ${navItems.slice(0,3).map(n=>`
          <div class="admin-nav-item ${activeNav===n.id?'active':''}" onclick="navigate('${n.path}')">
            ${n.icon} ${n.label}
            ${n.badge?`<span class="admin-nav-badge" id="orders-badge">-</span>`:''}
          </div>`).join('')}
        </div>
        <div class="nav-group">
          <div class="nav-group-label">Catálogo</div>
          ${navItems.slice(3).map(n=>`
          <div class="admin-nav-item ${activeNav===n.id?'active':''}" onclick="navigate('${n.path}')">
            ${n.icon} ${n.label}
          </div>`).join('')}
        </div>
        <div class="nav-group" style="margin-top:auto">
          <div class="nav-group-label">Sistema</div>
          <div class="admin-nav-item" onclick="navigate('/')">
            ${icons.back} Volver a Tienda
          </div>
          <div class="admin-nav-item">${icons.settings} Configuración</div>
        </div>
      </nav>
    </aside>
    <div class="admin-main">
      <div class="admin-topbar">
        <h1>${pageTitle}</h1>
        <div class="admin-topbar-right">
          <span style="font-size:13px;color:var(--gray-400)">Administrador</span>
          <div class="admin-avatar">AH</div>
          <button class="btn btn-outline btn-sm" onclick="handleAdminLogout()" style="margin-left:12px;font-size:12px;padding:6px 12px;">Cerrar Sesión</button>
        </div>
      </div>
      <div class="admin-content">${contentHtml}</div>
    </div>
  </div>`;
}

// ─── ADMIN LOGIN ──────────────────────────────────────────────────────────────
async function renderAdminLogin() {
  // Verificar si ya hay token válido
  const token = localStorage.getItem('admin_token');
  if (token) {
    // Intentar acceder a una ruta protegida para verificar token
    try {
      await apiFetch('/admin/stats');
      // Token válido, mostrar dashboard
      return renderAdmin();
    } catch (e) {
      // Token inválido, removerlo
      localStorage.removeItem('admin_token');
    }
  }

  // Mostrar formulario de login
  document.getElementById('app').innerHTML = `
  <div class="admin-login">
    <div class="admin-login-card">
      <div class="admin-login-header">
        <h1>Panel de Administración</h1>
        <p>Home Health - Sistema de Gestión</p>
      </div>
      <form class="admin-login-form" onsubmit="handleAdminLogin(event)">
        <div class="form-group">
          <label for="username">Usuario</label>
          <input type="text" id="username" required placeholder="admin">
        </div>
        <div class="form-group">
          <label for="password">Contraseña</label>
          <input type="password" id="password" required placeholder="••••••••">
        </div>
        <button type="submit" class="btn btn-primary btn-block">Iniciar Sesión</button>
      </form>
      <div id="login-error" class="login-error" style="display:none;"></div>
    </div>
  </div>`;

  // Agregar estilos CSS para el login
  if (!document.getElementById('admin-login-styles')) {
    const style = document.createElement('style');
    style.id = 'admin-login-styles';
    style.textContent = `
    .admin-login {
      min-height: 100vh;
      display: flex;
      align-items: center;
      justify-content: center;
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      padding: 20px;
    }
    .admin-login-card {
      background: white;
      border-radius: 12px;
      box-shadow: 0 20px 40px rgba(0,0,0,0.1);
      width: 100%;
      max-width: 400px;
      padding: 40px;
    }
    .admin-login-header {
      text-align: center;
      margin-bottom: 30px;
    }
    .admin-login-header h1 {
      color: #1f2937;
      font-size: 24px;
      font-weight: 600;
      margin-bottom: 8px;
    }
    .admin-login-header p {
      color: #6b7280;
      font-size: 14px;
    }
    .admin-login-form .form-group {
      margin-bottom: 20px;
    }
    .admin-login-form label {
      display: block;
      color: #374151;
      font-size: 14px;
      font-weight: 500;
      margin-bottom: 6px;
    }
    .admin-login-form input {
      width: 100%;
      padding: 12px 16px;
      border: 1px solid #d1d5db;
      border-radius: 6px;
      font-size: 16px;
      transition: border-color 0.2s;
    }
    .admin-login-form input:focus {
      outline: none;
      border-color: #667eea;
      box-shadow: 0 0 0 3px rgba(102, 126, 234, 0.1);
    }
    .btn-block {
      width: 100%;
      padding: 12px;
      font-size: 16px;
      font-weight: 500;
    }
    .login-error {
      margin-top: 20px;
      padding: 12px;
      background: #fef2f2;
      color: #dc2626;
      border-radius: 6px;
      font-size: 14px;
      text-align: center;
    }
    `;
    document.head.appendChild(style);
  }
}

// ─── ADMIN DASHBOARD ──────────────────────────────────────────────────────────
async function renderAdmin() {
  // Verificar token antes de cargar dashboard
  const token = localStorage.getItem('admin_token');
  if (!token) {
    navigate('/admin');
    return;
  }

  document.getElementById('app').innerHTML = adminShell('Dashboard', '<div class="spinner">Cargando estadísticas...</div>', 'dashboard');
  const data = await apiFetch('/admin/stats');

  const avatarBgs = ['#EFF6FF,#1D4ED8','#F0FDF4,#15803D','#FFFBEB,#B45309','#FEF2F2,#B91C1C'];

  const content = `
  <div class="stats-grid">
    <div class="stat-card">
      <div class="stat-header">
        <span class="stat-label">Ventas del Mes</span>
        <div class="stat-icon icon-blue"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><polyline points="22 7 13.5 15.5 8.5 10.5 2 17"/><polyline points="16 7 22 7 22 13"/></svg></div>
      </div>
      <div class="stat-value">${formatCurrency(data.totalSales)}</div>
      <div class="stat-delta delta-up">+18.4% vs mes anterior</div>
    </div>
    <div class="stat-card">
      <div class="stat-header">
        <span class="stat-label">Pedidos Totales</span>
        <div class="stat-icon icon-amber"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M6 2L3 6v14a2 2 0 002 2h14a2 2 0 002-2V6l-3-4z"/></svg></div>
      </div>
      <div class="stat-value">${data.totalOrders}</div>
      <div class="stat-delta delta-up">+12 nuevos hoy</div>
    </div>
    <div class="stat-card">
      <div class="stat-header">
        <span class="stat-label">Clientes Nuevos</span>
        <div class="stat-icon icon-green">${icons.user}</div>
      </div>
      <div class="stat-value">${data.newCustomers}</div>
      <div class="stat-delta delta-up">+6.2% este mes</div>
    </div>
    <div class="stat-card">
      <div class="stat-header">
        <span class="stat-label">Pendientes de Envío</span>
        <div class="stat-icon icon-red">${icons.truck}</div>
      </div>
      <div class="stat-value">${data.pendingShipment}</div>
      <div class="stat-delta delta-down">3 urgentes hoy</div>
    </div>
  </div>

  <div class="admin-two-col">
    <div class="admin-panel">
      <div class="admin-panel-header">
        <span class="admin-panel-title">Pedidos Recientes</span>
        <a class="admin-panel-link" onclick="navigate('/admin/pedidos')">Ver todos</a>
      </div>
      <div style="padding:0 8px">
        <table class="admin-table">
          <thead><tr><th># Pedido</th><th>Clientes</th><th>Fecha</th><th>Total</th><th>Estado</th></tr></thead>
          <tbody>
            ${data.recentOrders && data.recentOrders.length > 0 ? data.recentOrders.map(o=>`
            <tr>
              <td class="order-id">${o.id ? o.id.slice(-10) : 'N/A'}</td>
              <td>${o.customer && o.customer.name ? o.customer.name : 'N/A'}</td>
              <td style="color:var(--gray-400);font-size:12px">${o.date ? formatDate(o.date) : 'N/A'}</td>
              <td>${o.total ? formatCurrency(o.total) : '$0.00'}</td>
              <td><span class="pill pill-${o.status || 'unknown'}">${statusLabel(o.status || 'unknown')}</span></td>
            </tr>`).join('') : '<tr><td colspan="5" style="text-align:center;padding:20px;color:var(--gray-400)">No hay pedidos recientes</td></tr>'}
          </tbody>
        </table>
      </div>
    </div>
    <div class="admin-panel">
      <div class="admin-panel-header">
        <span class="admin-panel-title">Nuevos Clientes</span>
        <a class="admin-panel-link" onclick="navigate('/admin/clientes')">Ver todos</a>
      </div>
      <div class="admin-panel-body">
        ${data.recentCustomers && data.recentCustomers.length > 0 ? data.recentCustomers.map((c,i)=>`
        <div class="customer-item">
          <div class="cust-avatar" style="${avatarStyle(i)}">${initials(c.name)}</div>
          <div class="cust-info">
            <div class="cust-name">${c.name || 'Cliente sin nombre'}</div>
            <div class="cust-sub">${c.city || 'Ciudad no especificada'} · ${c.joinedDate ? formatDate(c.joinedDate) : 'Fecha no disponible'}</div>
          </div>
          <div class="cust-amount">${c.totalSpent ? formatCurrency(c.totalSpent) : '$0.00'}</div>
        </div>`).join('') : '<div style="text-align:center;padding:20px;color:var(--gray-400)">No hay clientes recientes</div>'}
      </div>
    </div>
  </div>

  <div class="admin-panel">
    <div class="admin-panel-header">
      <span class="admin-panel-title">Ventas Semanales - Abril 2026</span>
    </div>
    <div class="admin-panel-body">
      <div class="chart-container" style="height:220px">
        <canvas id="salesChart" role="img" aria-label="Gráfica ventas semanales abril 2026">Ventas semanales.</canvas>
      </div>
    </div>
  </div>`;

  document.getElementById('app').innerHTML = adminShell('Dashboard', content, 'dashboard');

  // Update pending orders badge
  const badge = document.getElementById('orders-badge');
  if (badge) badge.textContent = data.pendingShipment;

  // Draw chart
  if (window.Chart) {
    new Chart(document.getElementById('salesChart'), {
      type: 'bar',
      data: {
        labels: data.monthlySales.map(s => s.week),
        datasets: [{ label: 'Ventas', data: data.monthlySales.map(s => s.amount), backgroundColor: '#2563EB', borderRadius: 6, borderSkipped: false }]
      },
      options: {
        responsive: true, maintainAspectRatio: false,
        plugins: { legend: { display: false }, tooltip: { callbacks: { label: ctx => ' ' + formatCurrency(ctx.raw) } } },
        scales: {
          x: { grid: { display: false }, ticks: { font: { size: 12 }, color: '#94A3B8', autoSkip: false } },
          y: { grid: { color: 'rgba(0,0,0,0.05)' }, ticks: { font: { size: 12 }, color: '#94A3B8', callback: v => '$' + (v/1000).toFixed(0) + 'k' } }
        }
      }
    });
  }
}

function statusLabel(s) {
  return { confirmed:'Confirmado', processing:'En proceso', shipped:'Enviado', delivered:'Entregado', cancelled:'Cancelado' }[s] || s;
}

// ─── ADMIN ORDERS ─────────────────────────────────────────────────────────────
async function renderAdminOrders() {
  const token = localStorage.getItem('admin_token');
  if (!token) {
    navigate('/admin');
    return;
  }

  document.getElementById('app').innerHTML = adminShell('Pedidos', '<div class="spinner">Cargando pedidos...</div>', 'pedidos');
  let allOrders = await apiFetch('/admin/orders');
  let currentFilter = 'all';

  function renderOrdersTable(orders) {
    return `
    <div class="admin-full-panel" style="overflow:auto">
      <table class="admin-table" style="min-width:700px">
        <thead><tr><th># Pedido</th><th>Clientes</th><th>Email</th><th>Fecha</th><th>Total</th><th>Estado</th><th>Acción</th></tr></thead>
        <tbody>
          ${orders.length === 0 ? `<tr><td colspan="7" style="text-align:center;color:var(--gray-400);padding:32px">No hay pedidos</td></tr>` :
          orders.map(o => `
          <tr>
            <td class="order-id">${o.id}</td>
            <td style="font-weight:500">${o.customer.name}</td>
            <td style="color:var(--gray-400);font-size:12px">${o.customer.email}</td>
            <td style="color:var(--gray-400);font-size:12px">${formatDate(o.date)}</td>
            <td style="font-weight:500">${formatCurrency(o.total)}</td>
            <td>
              <select class="status-select" onchange="updateStatus('${o.id}',this.value)">
                <option value="confirmed" ${o.status==='confirmed'?'selected':''}>Confirmado</option>
                <option value="processing" ${o.status==='processing'?'selected':''}>En proceso</option>
                <option value="shipped" ${o.status==='shipped'?'selected':''}>Enviado</option>
                <option value="delivered" ${o.status==='delivered'?'selected':''}>Entregado</option>
                <option value="cancelled" ${o.status==='cancelled'?'selected':''}>Cancelado</option>
              </select>
            </td>
            <td><button class="action-btn" onclick="viewOrder('${o.id}')">Ver detalle</button></td>
          </tr>`).join('')}
        </tbody>
      </table>
    </div>`;
  }

  function buildContent(orders) {
    return `
    <div class="page-header">
      <h1>Pedidos <span style="font-size:14px;color:var(--gray-400);font-weight:400">(${orders.length} total)</span></h1>
    </div>
    <div class="filter-bar">
      ${['all','confirmed','processing','shipped','delivered','cancelled'].map(f=>`
      <button class="filter-btn ${currentFilter===f?'active':''}" onclick="filterOrders('${f}')">${{all:'Todos',confirmed:'Confirmados',processing:'En proceso',shipped:'Enviados',delivered:'Entregados',cancelled:'Cancelados'}[f]}</button>`).join('')}
      <input class="search-input" id="order-search" placeholder="Buscar por nombre, ID o rastreo..." oninput="searchOrders(this.value)" style="margin-left:auto"/>
    </div>
    ${renderOrdersTable(orders)}`;
  }

  document.getElementById('app').innerHTML = adminShell('Pedidos', buildContent(allOrders), 'pedidos');

  window.filterOrders = (f) => {
    currentFilter = f;
    const search = document.getElementById('order-search')?.value || '';
    const filtered = allOrders.filter(o => (f==='all' || o.status===f) && (!search || o.customer.name.toLowerCase().includes(search.toLowerCase()) || o.id.toLowerCase().includes(search.toLowerCase())));
    const searchValue = document.getElementById('order-search')?.value || '';
    document.getElementById('app').innerHTML = adminShell('Pedidos', buildContent(filtered), 'pedidos');
    document.getElementById('order-search').value = searchValue;
  };

  window.searchOrders = (val) => {
    const filtered = allOrders.filter(o => (currentFilter==='all'||o.status===currentFilter) && (o.customer.name.toLowerCase().includes(val.toLowerCase()) || o.id.toLowerCase().includes(val.toLowerCase()) || o.trackingCode?.toLowerCase().includes(val.toLowerCase())));
    document.querySelector('.admin-full-panel').outerHTML = renderOrdersTable(filtered);
  };

  window.updateStatus = async (id, status) => {
    try {
      await apiFetch(`/admin/orders/${id}/status`, { method: 'PATCH', body: JSON.stringify({ status }) });
      const o = allOrders.find(o => o.id === id);
      if (o) o.status = status;
      showToast('Estado actualizado', 'success');
    } catch { showToast('Error al actualizar', 'error'); }
  };

  window.viewOrder = async (id) => {
    const o = await apiFetch(`/admin/orders/${id}`);
    showToast(`Pedido ${o.id} · ${o.customer.name} · ${formatCurrency(o.total)}`);
  };
}

// ─── ADMIN INVENTORY ──────────────────────────────────────────────────────────
async function renderAdminInventory() {
  const token = localStorage.getItem('admin_token');
  if (!token) {
    navigate('/admin');
    return;
  }

  document.getElementById('app').innerHTML = adminShell('Inventario', '<div class="spinner">Cargando...</div>', 'inventario');
  const items = await apiFetch('/admin/inventory');

  const content = `
  <div class="page-header"><h1>Inventario</h1></div>
  <div class="inv-grid">
    ${items.map(item => `
    <div class="inv-card ${item.lowStock?'low-stock':''}">
      <div class="inv-card-name">${item.name}</div>
      <div class="inv-card-sku">${item.sku}</div>
      <div class="inv-stock ${item.lowStock?'low':''}">${item.stock}</div>
      <div class="inv-label">unidades disponibles ${item.lowStock?'⚠ Stock bajo':''}</div>
      <div style="font-size:13px;color:var(--gray-600);margin-top:8px">Precio: ${formatCurrency(item.price)}</div>
      <div class="inv-edit">
        <input type="number" id="stock-${item.id}" value="${item.stock}" min="0" placeholder="Nuevo stock"/>
        <button class="btn btn-primary" style="padding:6px 14px;font-size:13px" onclick="updateStock('${item.id}')">Actualizar</button>
      </div>
    </div>`).join('')}
  </div>
  <div class="admin-panel">
    <div class="admin-panel-header"><span class="admin-panel-title">Resumen de Stock</span></div>
    <div style="padding:0 8px">
      <table class="admin-table">
        <thead><tr><th>Producto</th><th>SKU</th><th>Stock</th><th>Precio</th><th>Estado</th></tr></thead>
        <tbody>
          ${items.map(i=>`
          <tr>
            <td style="font-weight:500">${i.name}</td>
            <td class="order-id">${i.sku}</td>
            <td style="font-weight:600;color:${i.lowStock?'var(--red)':'var(--gray-800)'}">${i.stock}</td>
            <td>${formatCurrency(i.price)}</td>
            <td><span class="pill ${i.lowStock?'pill-cancelled':'pill-delivered'}">${i.lowStock?'Stock bajo':'Disponible'}</span></td>
          </tr>`).join('')}
        </tbody>
      </table>
    </div>
  </div>`;

  document.getElementById('app').innerHTML = adminShell('Inventario', content, 'inventario');

  window.updateStock = async (id) => {
    const stock = parseInt(document.getElementById(`stock-${id}`).value);
    if (isNaN(stock) || stock < 0) { showToast('Stock inválido','error'); return; }
    try {
      await apiFetch(`/admin/inventory/${id}`, { method: 'PATCH', body: JSON.stringify({ stock }) });
      showToast('Stock actualizado correctamente', 'success');
      renderAdminInventory();
    } catch { showToast('Error al actualizar', 'error'); }
  };
}

// ─── ADMIN CUSTOMERS ──────────────────────────────────────────────────────────
async function renderAdminCustomers() {
  const token = localStorage.getItem('admin_token');
  if (!token) {
    navigate('/admin');
    return;
  }

  document.getElementById('app').innerHTML = adminShell('Clientes', '<div class="spinner">Cargando...</div>', 'clientes');
  const customers = await apiFetch('/admin/customers');

  const content = `
  <div class="page-header">
    <h1>Clientes <span style="font-size:14px;color:var(--gray-400);font-weight:400">(${customers.length})</span></h1>
  </div>
  <div style="margin-bottom:20px">
    <input class="search-input" placeholder="Buscar cliente..." oninput="filterCustomers(this.value)" id="cust-search"/>
  </div>
  <div class="customers-grid" id="cust-grid">
    ${customers.map((c,i)=>`
    <div class="cust-card">
      <div class="cust-card-head">
        <div class="cust-card-avatar" style="${avatarStyle(i)}">${initials(c.name)}</div>
        <div>
          <div class="cust-card-name">${c.name}</div>
          <div class="cust-card-email">${c.email}</div>
        </div>
      </div>
      <div style="font-size:13px;color:var(--gray-600);margin-bottom:4px">📞 ${c.phone}</div>
      <div style="font-size:13px;color:var(--gray-600);margin-bottom:12px">📍 ${c.city}</div>
      <div class="cust-stats">
        <div class="cust-stat"><div class="cust-stat-val">${c.orders}</div><div class="cust-stat-label">Pedidos</div></div>
        <div class="cust-stat"><div class="cust-stat-val">${formatCurrency(c.totalSpent)}</div><div class="cust-stat-label">Total gastado</div></div>
        <div class="cust-stat"><div class="cust-stat-val">${formatDate(c.joinedDate)}</div><div class="cust-stat-label">Registro</div></div>
      </div>
    </div>`).join('')}
  </div>`;

  document.getElementById('app').innerHTML = adminShell('Clientes', content, 'clientes');

  window.filterCustomers = (val) => {
    const grid = document.getElementById('cust-grid');
    const filtered = customers.filter(c => c.name.toLowerCase().includes(val.toLowerCase()) || c.email.toLowerCase().includes(val.toLowerCase()));
    grid.innerHTML = filtered.map((c,i)=>`
    <div class="cust-card">
      <div class="cust-card-head">
        <div class="cust-card-avatar" style="${avatarStyle(i)}">${initials(c.name)}</div>
        <div><div class="cust-card-name">${c.name}</div><div class="cust-card-email">${c.email}</div></div>
      </div>
      <div style="font-size:13px;color:var(--gray-600);margin-bottom:4px">📞 ${c.phone}</div>
      <div style="font-size:13px;color:var(--gray-600);margin-bottom:12px">📍 ${c.city}</div>
      <div class="cust-stats">
        <div class="cust-stat"><div class="cust-stat-val">${c.orders}</div><div class="cust-stat-label">Pedidos</div></div>
        <div class="cust-stat"><div class="cust-stat-val">${formatCurrency(c.totalSpent)}</div><div class="cust-stat-label">Total gastado</div></div>
        <div class="cust-stat"><div class="cust-stat-val">${formatDate(c.joinedDate)}</div><div class="cust-stat-label">Registro</div></div>
      </div>
    </div>`).join('');
  };
}

// ─── ADMIN CONTACTS ───────────────────────────────────────────────────────────
async function renderAdminContacts() {
  const token = localStorage.getItem('admin_token');
  if (!token) {
    navigate('/admin');
    return;
  }

  document.getElementById('app').innerHTML = adminShell('Mensajes de Contacto', '<div class="spinner">Cargando...</div>', 'contactos');
  const contacts = await apiFetch('/admin/contacts');

  const content = `
  <div class="page-header">
    <h1>Mensajes de Contacto <span style="font-size:14px;color:var(--gray-400);font-weight:400">(${contacts.length})</span></h1>
  </div>
  <div class="contacts-list">
    ${contacts.length === 0 ? '<p style="text-align:center;color:var(--gray-400);padding:40px">No hay mensajes aún</p>' : contacts.map(c => `
    <div class="contact-card">
      <div class="contact-header">
        <div class="contact-meta">
          <strong>${c.name}</strong> &lt;${c.email}&gt;
          <div style="font-size:12px;color:var(--gray-400);margin-top:2px">${formatDate(c.date)}</div>
        </div>
        <div class="contact-subject">${c.subject}</div>
      </div>
      <div class="contact-message">${c.message.replace(/\n/g, '<br>')}</div>
    </div>`).join('')}
  </div>`;

  document.getElementById('app').innerHTML = adminShell('Mensajes de Contacto', content, 'contactos');
}

// ─── ADMIN LOGIN HANDLER ──────────────────────────────────────────────────────
window.handleAdminLogin = async (event) => {
  event.preventDefault();

  const username = document.getElementById('username').value;
  const password = document.getElementById('password').value;
  const errorDiv = document.getElementById('login-error');

  try {
    const response = await fetch(API + '/admin/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username, password })
    });

    const data = await response.json();

    if (response.ok) {
      // Login exitoso, guardar token y redirigir
      localStorage.setItem('admin_token', data.token);
      showToast('Login exitoso', 'success');
      navigate('/admin');
    } else {
      // Mostrar error
      errorDiv.textContent = data.error || 'Error de autenticación';
      errorDiv.style.display = 'block';
    }
  } catch (error) {
    console.error('Error de login:', error);
    errorDiv.textContent = 'Error de conexión';
    errorDiv.style.display = 'block';
  }
};

window.handleAdminLogout = () => {
  localStorage.removeItem('admin_token');
  showToast('Sesión cerrada', 'success');
  navigate('/admin');
};

// ─── Load Chart.js & Start ────────────────────────────────────────────────────
const chartScript = document.createElement('script');
chartScript.src = 'https://cdnjs.cloudflare.com/ajax/libs/Chart.js/4.4.1/chart.umd.js';
document.head.appendChild(chartScript);

navigate(location.pathname, false);
