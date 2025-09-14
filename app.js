/* JUANDI TOUR App (GitHub Pages ready) */
(() => {
  'use strict';

  // ---- Config editable por el usuario ----
  const CONTACT = {
    whatsappIntl: '573154137032',  // SIN +
    email: '',
  };

  function applyContactLinks() {
    const waBtn = document.getElementById('cta-whatsapp');
    const waA = document.getElementById('contact-whatsapp');
    const mailA = document.getElementById('contact-email');
    if (CONTACT.whatsappIntl) {
      const waUrl = `https://wa.me/${CONTACT.whatsappIntl}?text=Hola%20Juandi%20Tour%2C%20quiero%20reservar%20un%20recorrido`;
      if (waBtn) waBtn.href = waUrl;
      if (waA) { waA.href = waUrl; waA.textContent = CONTACT.whatsappIntl; }
    } else if (waA) {
      waA.textContent = 'Agregar número';
      waA.href = '#';
    }
    if (CONTACT.email) {
      const mailUrl = `mailto:${CONTACT.email}`;
      if (mailA) { mailA.href = mailUrl; mailA.textContent = CONTACT.email; }
    } else if (mailA) {
      mailA.textContent = 'Agregar correo';
      mailA.href = '#';
    }
  }
  applyContactLinks();

  // ---- QR único al final ----
  const qrEl = document.getElementById('qr-unico');
  if (qrEl && window.QRCode) {
    try { new QRCode(qrEl, { text: window.location.href.split('#')[0], width: 128, height: 128 }); } catch(e) { console.warn('QR error', e); }
  }

  // ---- Helpers y carga de JSON ----
  async function loadJSON(path) {
    const res = await fetch(path);
    if (!res.ok) throw new Error(`No se pudo cargar ${path}`);
    return res.json();
  }

  function el(tag, attrs = {}, children = []) {
    const node = document.createElement(tag);
    Object.entries(attrs).forEach(([k,v]) => {
      if (k === 'class') node.className = v;
      else if (k.startsWith('aria-') || k === 'role') node.setAttribute(k, v);
      else if (k === 'html') node.innerHTML = v;
      else if (k === 'text') node.textContent = v;
      else node.setAttribute(k, v);
    });
    children.forEach(c => node.appendChild(c));
    return node;
  }

  function tourCard(t) {
    const img = el('img', { src: t.image, alt: t.title, loading: 'lazy' });
    const media = el('div', { class: 'card-media' }, [img]);
    const body = el('div', { class: 'card-body' });
    const h3 = el('h3', { text: t.title });
    const p = el('p', { text: t.summary });
    body.append(h3, p);
    if (t.schedule) body.append(el('p', { html: `<strong>Horario:</strong> ${t.schedule}` }));
    if (t.duration) body.append(el('p', { html: `<strong>Duración:</strong> ${t.duration}` }));
    if (t.includes?.length) body.append(el('p', { html: `<strong>Incluye:</strong> ${t.includes.join(', ')}` }));
    if (t.excludes?.length) body.append(el('p', { html: `<strong>No incluye:</strong> ${t.excludes.join(', ')}` }));
    if (t.tips?.length) body.append(el('ul', { class: 'list-check' }, t.tips.map(txt => el('li', { text: txt }))));
    return el('section', { id: t.id, class: 'section card', role: 'article', 'aria-label': t.title }, [media, body]);
  }

  async function renderTours() {
    try {
      const data = await loadJSON('data/tours.json');
      const container = document.getElementById('tours-list');
      if (!container) return;
      container.innerHTML = '';
      data.forEach(t => container.appendChild(tourCard(t)));
    } catch (e) {
      console.error(e);
      const container = document.getElementById('tours-list');
      if (container) container.innerHTML = '<p>No se pudieron cargar los tours. Revisa <code>data/tours.json</code>.</p>';
    }
  }
  renderTours();

  // ---- Mapa y rutas ----
  async function initMap() {
    if (!window.L) return;
    let routes, tourRoutes;
    try {
      const data = await loadJSON('data/routes.json');
      routes = data.routes; tourRoutes = data.tourRoutes;
    } catch (e) {
      console.warn('No se pudo cargar routes.json', e);
      return;
    }
    const mapEl = document.getElementById('map');
    if (!mapEl) return;
    const map = L.map('map').setView(routes['Hotel Campestre Montecarlo'], 11);
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', { maxZoom: 18, attribution: '&copy; OpenStreetMap' }).addTo(map);
    const markers = {};
    Object.entries(routes).forEach(([name, coord]) => {
      markers[name] = L.marker(coord).addTo(map).bindPopup(name);
    });
    const colors = ['#e63946','#ffd166','#06d6a0','#118ab2','#9b5de5','#073b4c'];
    let idx = 0;
    Object.entries(tourRoutes).forEach(([tourId, points]) => {
      const latlngs = points.map(p => routes[p]);
      L.polyline(latlngs, { weight: 4, opacity: .85, color: colors[idx % colors.length] }).addTo(map);
      idx++;
    });
  }
  initMap();

  // ---- Pruebas rápidas ----
  try {
    console.assert(document.querySelectorAll('#qr-unico').length === 1, 'Debe existir un único QR en el footer');
    setTimeout(() => {
      console.assert(document.querySelector('#tours-list section'), 'Deben renderizarse los tours desde JSON');
    }, 600);
  } catch (e) { console.warn('Pruebas', e); }
})();