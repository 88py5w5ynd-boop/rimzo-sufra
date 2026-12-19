/* سُفرة — الموقع: الهيدر والفوتر والسلة وكل صفحة */
(function () {
  'use strict';
  var SUPA = 'https://synmqwwtpxarffkrhpkz.supabase.co';
  var ANON = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InN5bm1xd3d0cHhhcmZma3JocGt6Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTc1OTgzNzgsImV4cCI6MjExMzE3NDM3OH0.g0cvCsb8FfA7zJPsgdCg65FKiLKEyB9eb1SM6FUKVHQ';
  var CK = 'sufra.data.v1', CART = 'sufra_cart_v1';

  /* ---------- البيانات ---------- */
  function readData() {
    var base = window.SITE_DATA || { settings: {}, cats: [], items: [], texts: {}, images: {} };
    try {
      var raw = localStorage.getItem(CK);
      if (!raw) return base;
      var live = JSON.parse(raw);
      if (!live || !live.items) return base;
      return {
        settings: Object.assign({}, base.settings, live.settings || {}),
        cats: (live.cats && live.cats.length ? live.cats : base.cats) || [],
        items: (live.items && live.items.length ? live.items : base.items) || [],
        reviews: (live.reviews && live.reviews.length ? live.reviews : base.reviews) || [],
        texts: Object.assign({}, base.texts, live.texts || {}),
        images: Object.assign({}, base.images, live.images || {}),
        meta: Object.assign({}, base.meta, live.meta || {})
      };
    } catch (e) { return base; }
  }
  var D = readData();
  var S = D.settings || {}, T = D.texts || {}, IM = D.images || {};
  function t(k, fb) { return (T[k] == null || T[k] === '') ? (fb || '') : T[k]; }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function money(n) { return (Math.round(Number(n) || 0)).toLocaleString('en-US') + ' ج.م'; }
  function isUrl(s) { return /^(https?:|data:|\/)/.test(String(s || '')); }
  function img(name, size) {
    if (!name) return '';
    if (isUrl(name)) return name;
    return 'img/' + name + '-' + (size || 900) + '.webp';
  }
  function imgTag(name, alt, cls, lazy) {
    var s = img(name, 900), l = img(name, 1600);
    if (!s) return '';
    var set = isUrl(name) ? '' : ' srcset="' + s + ' 900w, ' + l + ' 1600w" sizes="(min-width:900px) 40vw, 92vw"';
    return '<img src="' + esc(s) + '"' + set + ' alt="' + esc(alt || '') + '"' + (cls ? ' class="' + cls + '"' : '') +
      (lazy === false ? ' fetchpriority="high"' : ' loading="lazy"') + ' decoding="async">';
  }
  function catName(id) { var c = (D.cats || []).filter(function (x) { return x.id === id; })[0]; return c ? c.name : ''; }
  function items() { return (D.items || []).filter(function (i) { return !i.hidden; }).sort(function (a, b) { return (a.order || 0) - (b.order || 0); }); }
  function byId(id) { return (D.items || []).filter(function (i) { return i.id === id; })[0]; }
  function sizesOf(it) {
    var s = it && it.sizes; if (!s) return [];
    if (typeof s === 'string') s = s.split(',');
    return s.map(function (x) {
      x = String(x).trim(); if (!x) return null;
      var p = x.split('|');
      return { name: p[0].trim(), add: p[1] ? Number(String(p[1]).replace(/[^\d.-]/g, '')) || 0 : 0 };
    }).filter(Boolean);
  }
  function wa() {
    var d = String(S.whatsapp || '').replace(/\D/g, '');
    return (d && !/^2010+0*$/.test(d)) ? ('https://wa.me/' + d) : 'https://wa.me/';
  }
  function waLink(msg) { return wa() + '?text=' + encodeURIComponent(msg); }

  /* ---------- السلة ---------- */
  function cart() { try { var a = JSON.parse(localStorage.getItem(CART) || '[]'); return Array.isArray(a) ? a : []; } catch (e) { return []; } }
  function saveCart(a) { try { localStorage.setItem(CART, JSON.stringify(a)); } catch (e) {} paintCart(); }
  function cartCount() { return cart().reduce(function (n, l) { return n + (l.qty || 1); }, 0); }
  function cartLines() {
    return cart().map(function (l) {
      var it = byId(l.id); if (!it) return null;
      var sz = sizesOf(it).filter(function (s) { return s.name === l.size; })[0];
      var unit = (Number(it.price) || 0) + (sz ? sz.add : 0);
      return { it: it, size: l.size || '', qty: l.qty || 1, unit: unit, total: unit * (l.qty || 1) };
    }).filter(Boolean);
  }
  function cartTotal() { return cartLines().reduce(function (n, l) { return n + l.total; }, 0); }
  function addToCart(id, size, qty) {
    var a = cart(), found = a.filter(function (l) { return l.id === id && (l.size || '') === (size || ''); })[0];
    if (found) found.qty = (found.qty || 1) + (qty || 1); else a.push({ id: id, size: size || '', qty: qty || 1 });
    saveCart(a); toast(t('t.ui.added', 'اتضاف للسلة'));
  }
  function setQty(id, size, q) {
    var a = cart().map(function (l) { if (l.id === id && (l.size || '') === (size || '')) l.qty = q; return l; })
      .filter(function (l) { return (l.qty || 0) > 0; });
    saveCart(a);
  }

  /* ---------- أدوات ---------- */
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var $ = function (s, r) { return (r || document).querySelector(s); };
  function toast(msg) {
    var el = $('#toast'); if (!el) return;
    el.textContent = msg; el.classList.add('on');
    clearTimeout(el._t); el._t = setTimeout(function () { el.classList.remove('on'); }, 2200);
  }
  var ICON = {
    cart: '<svg viewBox="0 0 24 24"><path d="M3 4h2l2.4 11.2a2 2 0 0 0 2 1.6h7.6a2 2 0 0 0 2-1.6L21 8H6"/><circle cx="10" cy="20" r="1.3"/><circle cx="18" cy="20" r="1.3"/></svg>',
    menu: '<svg viewBox="0 0 24 24"><path d="M4 7h16M4 12h16M4 17h10"/></svg>',
    close: '<svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18"/></svg>',
    pin: '<svg viewBox="0 0 24 24"><path d="M12 21s7-5.6 7-11a7 7 0 1 0-14 0c0 5.4 7 11 7 11z"/><circle cx="12" cy="10" r="2.6"/></svg>',
    clock: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3.5 2"/></svg>',
    phone: '<svg viewBox="0 0 24 24"><path d="M5 3h3l2 5-2.5 1.5a12 12 0 0 0 6 6L15 13l5 2v3a2 2 0 0 1-2 2A16 16 0 0 1 3 5a2 2 0 0 1 2-2z"/></svg>',
    plus: '<svg viewBox="0 0 24 24"><path d="M12 5v14M5 12h14"/></svg>',
    wa: '<svg viewBox="0 0 24 24"><path d="M20 12a8 8 0 0 1-11.8 7L4 20l1.1-4A8 8 0 1 1 20 12z"/><path d="M9 9.5c0 3 2.5 5.5 5.5 5.5"/></svg>',
    star: '<svg viewBox="0 0 24 24" style="width:15px;height:15px;stroke:currentColor;fill:none;stroke-width:1.7"><path d="M12 4l2.3 5 5.4.6-4 3.7 1.1 5.3L12 16l-4.8 2.6L8.3 13.3l-4-3.7 5.4-.6z"/></svg>',
    leaf: '<svg viewBox="0 0 24 24"><path d="M20 4C10 4 4 9 4 17v3"/><path d="M20 4c0 9-5 13-13 13"/></svg>',
    fire: '<svg viewBox="0 0 24 24"><path d="M12 3s5 4.5 5 9a5 5 0 0 1-10 0c0-2 1-3.5 2-4.5"/><path d="M12 21a3 3 0 0 0 3-3c0-2-3-5-3-5s-3 3-3 5a3 3 0 0 0 3 3z"/></svg>',
    bag: '<svg viewBox="0 0 24 24"><path d="M6 8h12l1 12H5L6 8z"/><path d="M9 8V6a3 3 0 0 1 6 0v2"/></svg>',
    home: '<svg viewBox="0 0 24 24"><path d="M4 11l8-7 8 7v9a1 1 0 0 1-1 1h-5v-6H10v6H5a1 1 0 0 1-1-1z"/></svg>',
    book: '<svg viewBox="0 0 24 24"><path d="M4 5a2 2 0 0 1 2-2h13v18H6a2 2 0 0 1-2-2z"/><path d="M8 7h8M8 11h6"/></svg>',
    table: '<svg viewBox="0 0 24 24"><path d="M3 9h18M6 9v11M18 9v11M3 6h18v3H3z"/></svg>'
  };

  /* ---------- الهيدر والفوتر ---------- */
  function navLinks(cls) {
    return '<a href="index.html">' + esc(t('t.nav.1', 'الرئيسية')) + '</a>' +
      '<a href="menu.html">' + esc(t('t.nav.2', 'المنيو')) + '</a>' +
      '<a href="reserve.html">' + esc(t('t.nav.3', 'احجز ترابيزة')) + '</a>' +
      '<a href="about.html">' + esc(t('t.nav.4', 'الحوش')) + '</a>' +
      '<a href="index.html#visit">' + esc(t('t.nav.5', 'تواصل')) + '</a>';
  }
  function buildChrome() {
    var page = document.body.getAttribute('data-page') || '';
    var hdr = $('#hdr');
    if (hdr) {
      hdr.innerHTML =
        '<div class="topbar"><div class="wrap"><div class="t-right">' +
        '<span class="t-item"><i class="dot"></i>' + esc(t('t.top.1', '')) + '</span>' +
        '<span class="t-item">' + esc(t('t.top.2', '')) + '</span></div>' +
        '<a class="t-item" href="tel:' + esc(S.phone || '') + '" style="color:var(--amber-2)">' + esc(S.name || 'سُفرة') + '</a>' +
        '</div></div>' +
        '<header class="site"><div class="wrap">' +
        '<a class="brand" href="index.html"><b>' + esc(S.name || 'سُفرة') + '</b><small>' + esc(S.tag || '') + '</small></a>' +
        '<nav class="main">' + navLinks() + '</nav>' +
        '<div class="h-acts">' +
        '<a class="btn btn--ghost btn--sm h-cta" href="menu.html">' + esc(t('t.nav.2', 'المنيو')) + '</a>' +
        '<button class="icon-btn" id="cartBtn" type="button" aria-label="' + esc(t('t.cart.title', 'السلة')) + '">' + ICON.cart + '<span class="cart-count" id="cartN">0</span></button>' +
        '<a class="icon-btn" href="' + esc(waLink('مرحبًا، عايز أستفسر عن سُفرة')) + '" target="_blank" rel="noopener" aria-label="واتساب">' + ICON.wa + '</a>' +
        '</div></div></header>';
    }
    var ftr = $('#ftr');
    if (ftr) {
      var cats = (D.cats || []).slice(0, 5);
      ftr.innerHTML = '<footer class="site"><div class="wrap"><div class="f-grid">' +
        '<div class="f-brand"><b>' + esc(S.name || 'سُفرة') + '</b><small>' + esc(S.tag || '') + '</small><p>' + esc(t('t.footer.about', '')) + '</p>' +
        '<div class="socials" style="margin-top:16px">' +
        (S.instagram ? '<a href="' + esc(S.instagram) + '" target="_blank" rel="noopener" aria-label="انستجرام">IG</a>' : '') +
        (S.facebook ? '<a href="' + esc(S.facebook) + '" target="_blank" rel="noopener" aria-label="فيسبوك">FB</a>' : '') +
        '<a href="' + esc(waLink('مرحبًا')) + '" target="_blank" rel="noopener" aria-label="واتساب">' + ICON.wa + '</a></div></div>' +
        '<div class="f-col"><h4>' + esc(t('t.footer.2', 'المنيو')) + '</h4>' +
        cats.map(function (c) { return '<a href="menu.html#' + esc(c.id) + '">' + esc(c.name) + '</a>'; }).join('') + '</div>' +
        '<div class="f-col"><h4>' + esc(t('t.footer.1', 'الموقع')) + '</h4>' +
        '<a href="about.html">' + esc(t('t.nav.4', 'الحوش')) + '</a>' +
        '<a href="reserve.html">' + esc(t('t.nav.3', 'احجز ترابيزة')) + '</a>' +
        '<a href="index.html#visit">' + esc(t('t.visit.title', 'العنوان والمواعيد')) + '</a></div>' +
        '<div class="f-col"><h4>' + esc(t('t.footer.3', 'كلمنا')) + '</h4>' +
        '<span>' + esc(S.address || '') + '</span><span>' + esc(S.hours || '') + '</span>' +
        (S.phone ? '<a href="tel:' + esc(S.phone) + '">' + esc(S.phone) + '</a>' : '<a href="' + esc(waLink('مرحبًا')) + '" target="_blank" rel="noopener">واتساب</a>') +
        '</div></div>' +
        '<div class="f-bottom"><span>' + esc(t('t.footer.rights', '')) + '</span><span>' + esc(S.note || '') + '</span></div>' +
        '</div></footer>';
    }
    var mb = $('#mbar');
    if (mb) {
      mb.innerHTML = '<a href="index.html" class="' + (page === 'home' ? 'on' : '') + '">' + ICON.home + '<span>' + esc(t('t.nav.1', 'الرئيسية')) + '</span></a>' +
        '<a href="menu.html" class="' + (page === 'menu' ? 'on' : '') + '">' + ICON.book + '<span>' + esc(t('t.nav.2', 'المنيو')) + '</span></a>' +
        '<a href="reserve.html" class="' + (page === 'reserve' ? 'on' : '') + '">' + ICON.table + '<span>احجز</span></a>' +
        '<a href="#" id="mCart">' + ICON.cart + '<span>' + esc(t('t.cart.title', 'السلة')) + '</span><span class="cart-count" id="cartN2">0</span></a>';
    }
    var dr = $('#drawer');
    if (dr) {
      dr.innerHTML = '<div class="scrim" id="scrim"></div><aside class="drawer" id="drawerPanel" aria-label="' + esc(t('t.cart.title', 'السلة')) + '">' +
        '<div class="drawer-head"><h3>' + esc(t('t.cart.title', 'السلة')) + '</h3><button class="icon-btn" id="drClose" type="button" aria-label="قفل">' + ICON.close + '</button></div>' +
        '<div class="drawer-body" id="drBody"></div>' +
        '<div class="drawer-foot"><div class="sum"><span>' + esc(t('t.cart.subtotal', 'المجموع')) + '</span><b id="drTotal">0 ج.م</b></div>' +
        '<a class="btn btn--block" href="order.html" id="drGo">' + esc(t('t.cart.checkout', 'كمّل الطلب')) + '</a></div></aside>';
    }
    var bar = document.createElement('div');
    bar.className = 'toast'; bar.id = 'toast'; document.body.appendChild(bar);
  }

  /* ---------- رسم السلة ---------- */
  function paintCart() {
    var n = cartCount();
    $$('.cart-count').forEach(function (e) { e.textContent = n; e.classList.toggle('on', n > 0); });
    var body = $('#drBody');
    if (body) {
      var ls = cartLines();
      if (!ls.length) body.innerHTML = '<div class="empty-cart">' + esc(t('t.cart.empty', 'السلة فاضية')) + '</div>';
      else body.innerHTML = ls.map(function (l) {
        return '<div class="citem">' + imgTag(l.it.img, l.it.name, '', true) +
          '<div><div class="nm">' + esc(l.it.name) + '</div>' + (l.size ? '<div class="sz">' + esc(l.size) + '</div>' : '') +
          '<div class="qty" style="margin-top:6px"><button type="button" data-q="-1" data-id="' + esc(l.it.id) + '" data-sz="' + esc(l.size) + '">−</button><span>' + l.qty + '</span><button type="button" data-q="1" data-id="' + esc(l.it.id) + '" data-sz="' + esc(l.size) + '">+</button></div></div>' +
          '<div class="pr">' + money(l.total) + '</div></div>';
      }).join('');
      $$('#drBody [data-q]').forEach(function (b) {
        b.onclick = function () {
          var id = b.getAttribute('data-id'), sz = b.getAttribute('data-sz'), d = Number(b.getAttribute('data-q'));
          var cur = cart().filter(function (l) { return l.id === id && (l.size || '') === sz; })[0];
          setQty(id, sz, (cur ? cur.qty : 0) + d);
        };
      });
    }
    var tot = $('#drTotal'); if (tot) tot.textContent = money(cartTotal());
  }
  function openDrawer(open) {
    var p = $('#drawerPanel'), s = $('#scrim');
    if (!p) return;
    p.classList.toggle('on', !!open); if (s) s.classList.toggle('on', !!open);
    document.documentElement.style.overflow = open ? 'hidden' : '';
  }

  /* ---------- كروت ---------- */
  function dishCard(it) {
    var sizes = sizesOf(it);
    return '<article class="dish-card" data-rv>' +
      '<a class="ph" href="dish.html?id=' + encodeURIComponent(it.id) + '">' + imgTag(it.img, it.name, '', true) +
      (it.badge ? '<span class="badge">' + esc(it.badge) + '</span>' : '') + '</a>' +
      '<div class="body"><h3><a href="dish.html?id=' + encodeURIComponent(it.id) + '">' + esc(it.name) + '</a></h3>' +
      '<p class="meta">' + esc(it.meta || '') + '</p>' +
      '<div class="foot"><span class="price">' + money(it.price) + (it.oldPrice ? '<del>' + money(it.oldPrice) + '</del>' : '') + '</span>' +
      '<button class="add" type="button" data-add="' + esc(it.id) + '" aria-label="' + esc(t('t.ui.add', 'أضف للسلة')) + '">' + ICON.plus + '</button></div></div></article>';
  }
  function mrow(it) {
    return '<div class="mrow" data-rv="fade">' +
      '<a href="dish.html?id=' + encodeURIComponent(it.id) + '">' + imgTag(it.img, it.name, 'thumb', true) + '</a>' +
      '<div><div class="nm"><a href="dish.html?id=' + encodeURIComponent(it.id) + '">' + esc(it.name) + '</a>' +
      (it.badge ? '<span class="tag">' + esc(it.badge) + '</span>' : '') + '</div>' +
      '<div class="mt">' + esc(it.meta || '') + '</div></div>' +
      '<div class="acts"><span class="pr">' + money(it.price) + '</span>' +
      '<button class="add" type="button" data-add="' + esc(it.id) + '" aria-label="' + esc(t('t.ui.add', 'أضف للسلة')) + '">' + ICON.plus + '</button></div></div>';
  }

  /* ---------- الصفحات ---------- */
  function pageHome() {
    var box = $('#page'); if (!box) return;
    var heroImg = IM.i1 || 'img/hero-1600.webp';
    var today = [byId('p9'), byId('p20'), byId('p31')].filter(Boolean);
    if (today.length < 3) today = items().slice(0, 3);
    var html = '';

    html += '<section class="hero" style="padding:0">' +
      '<div class="hero-media"><img src="' + esc(heroImg) + '" alt="' + esc(S.name || 'سُفرة') + '" fetchpriority="high" decoding="async"></div>' +
      '<div class="hero-in"><div class="wrap" style="position:relative"><div class="hero-box">' +
      '<span class="kicker">' + esc(t('t.hero.kicker', '')) + '</span>' +
      '<h1>' + esc(t('t.hero.title', 'سُفرة')) + '</h1>' +
      '<p class="lead">' + esc(t('t.hero.lead', '')) + '</p>' +
      '<div class="hero-cta"><a class="btn" href="menu.html">' + esc(t('t.hero.c1', 'المنيو')) + '</a>' +
      '<a class="btn btn--ghost" href="reserve.html">' + esc(t('t.hero.c2', 'احجز')) + '</a></div>' +
      '<div class="hero-note"><i class="pulse"></i>' + ICON.clock + '<span>' + esc(t('t.hero.note', '')) + '</span></div>' +
      '</div>' +
      '<div class="hero-card"><b>' + esc(S.name || 'سُفرة') + '</b>' +
      '<div class="hc-row">' + ICON.pin + '<span>' + esc(S.address || '') + '</span></div>' +
      '<div class="hc-row">' + ICON.clock + '<span>' + esc(S.hours || '') + '</span></div>' +
      '</div></div></div></section>';

    html += '<div class="strip"><div class="wrap">' +
      ['1', '2', '3', '4'].map(function (i) {
        var ic = i === '1' ? ICON.fire : i === '2' ? ICON.clock : i === '3' ? ICON.bag : ICON.table;
        return '<div class="strip-item">' + ic + '<div><b>' + esc(t('t.strip.' + i + 't', '')) + '</b><small>' + esc(t('t.strip.' + i + 'd', '')) + '</small></div></div>';
      }).join('') + '</div></div>';

    html += '<section><div class="wrap"><div class="sec-head" data-rv><div><div class="lbl">' + esc(t('t.today.small', '')) + '</div><h2>' + esc(t('t.today.title', '')) + '</h2>' +
      '<p class="sec-sub">' + esc(t('t.today.note', '')) + '</p></div><a class="more" href="menu.html">' + esc(t('t.ui.more', 'شوف الكل')) + ' ←</a></div>' +
      '<div class="dishes">' + today.map(dishCard).join('') + '</div></div></section>';

    /* الأقسام */
    var cats = (D.cats || []).slice().sort(function (a, b) { return (a.order || 0) - (b.order || 0); });
    html += '<section style="padding-top:0"><div class="wrap"><div class="sec-head" data-rv><div><div class="lbl">' + esc(t('t.menu.small', '')) + '</div><h2>' + esc(t('t.menu.title', '')) + '</h2></div></div>';
    html += '<div class="dishes" style="grid-template-columns:1fr">' + cats.map(function (c) {
      var its = items().filter(function (i) { return i.cat === c.id; }).slice(0, 3);
      return '<div class="cat-block" style="padding:0;margin:0 0 22px" data-rv>' +
        '<div class="cat-title"><h2 style="font-size:clamp(22px,3.4vw,30px)">' + esc(c.name) + '</h2><span>' + esc(c.note || '') + '</span>' +
        '<a class="more" style="margin-inline-start:auto" href="menu.html#' + esc(c.id) + '">' + esc(t('t.ui.more', 'شوف الكل')) + ' ←</a></div>' +
        '<div class="menu-grid">' + its.map(mrow).join('') + '</div></div>';
    }).join('') + '</div></div></section>';

    /* الحوش */
    html += '<section style="padding-top:0"><div class="wrap"><div class="story">' +
      '<div class="story-media" data-rv="right"><img src="' + esc(IM.i7 || img('detail', 1600)) + '" alt="' + esc(t('t.story.title', '')) + '" loading="lazy" decoding="async"></div>' +
      '<div class="story-txt" data-rv="left"><div class="lbl" style="color:var(--amber);font-size:12.5px;letter-spacing:1.6px;margin-bottom:8px">' + esc(t('t.story.small', '')) + '</div>' +
      '<h2>' + esc(t('t.story.title', '')) + '</h2>' +
      '<p>' + esc(t('t.story.p1', '')) + '</p><p>' + esc(t('t.story.p2', '')) + '</p><p>' + esc(t('t.story.p3', '')) + '</p>' +
      '<div class="facts">' + ['1', '2', '3'].map(function (i) {
        return '<div class="fact"><b>' + esc(t('t.story.f' + i + 't', '')) + '</b><small>' + esc(t('t.story.f' + i + 'd', '')) + '</small></div>';
      }).join('') + '</div></div></div></div></section>';

    /* المعرض */
    html += '<section style="padding-top:0"><div class="wrap"><div class="sec-head" data-rv><div><div class="lbl">' + esc(t('t.gal.small', '')) + '</div><h2>' + esc(t('t.gal.title', '')) + '</h2></div></div>' +
      '<div class="gal" data-rv>' + ['i1', 'i2', 'i3', 'i4', 'i5', 'i6'].map(function (k, n) {
        if (!IM[k]) return '';
        return '<figure style="margin:0;position:relative;overflow:hidden;border-radius:12px"><img src="' + esc(IM[k]) + '" alt="' + esc(t('t.gal.' + (n + 1), '')) + '" loading="lazy" decoding="async"><figcaption>' + esc(t('t.gal.' + (n + 1), '')) + '</figcaption></figure>';
      }).join('') + '</div></div></section>';

    /* الآراء */
    var rv = (D.reviews || []).filter(function (r) { return r && r.t; });
    if (rv.length) {
      html += '<section style="padding-top:0"><div class="wrap"><div class="sec-head" data-rv><div><div class="lbl">' + esc(t('t.rev.small', '')) + '</div><h2>' + esc(t('t.rev.title', '')) + '</h2></div></div><div class="revs">' +
        rv.slice(0, 4).map(function (r) {
          return '<div class="rev" data-rv><div class="stars">' + '★'.repeat(Math.max(1, Math.min(5, r.s || 5))) + '</div><p>' + esc(r.t) + '</p>' +
            '<div class="who"><span class="av">' + esc(String(r.n || '؟').slice(0, 1)) + '</span><b>' + esc(r.n || '') + '</b></div></div>';
        }).join('') + '</div></div></section>';
    }

    /* الزيارة */
    html += '<section id="visit" style="padding-top:0"><div class="wrap"><div class="sec-head" data-rv><div><div class="lbl">' + esc(t('t.visit.small', '')) + '</div><h2>' + esc(t('t.visit.title', '')) + '</h2></div></div>' +
      '<div class="visit"><div class="visit-card" data-rv="right">' +
      '<div class="visit-row">' + ICON.pin + '<div><b>' + esc(t('t.visit.addr.t', 'العنوان')) + '</b><span>' + esc(S.address || '') + '</span></div></div>' +
      '<div class="visit-row">' + ICON.clock + '<div><b>' + esc(t('t.visit.hours.t', 'المواعيد')) + '</b><span>' + esc(S.hours || '') + '</span></div></div>' +
      '<div class="visit-row">' + ICON.phone + '<div><b>' + esc(t('t.visit.phone.t', 'كلمنا')) + '</b><span>' + (S.phone ? '<a href="tel:' + esc(S.phone) + '">' + esc(S.phone) + '</a>' : '<a href="' + esc(waLink('مرحبًا')) + '" target="_blank" rel="noopener">واتساب</a>') + '</span></div></div>' +
      '<a class="btn btn--ghost btn--block" style="margin-top:16px" href="https://maps.google.com/?q=' + encodeURIComponent(S.address || S.name || '') + '" target="_blank" rel="noopener">' + esc(t('t.visit.map', 'افتح الخريطة')) + '</a></div>' +
      '<div class="map" data-rv="left"><iframe title="map" loading="lazy" src="https://maps.google.com/maps?q=' + encodeURIComponent(S.address || 'وسط البلد القاهرة') + '&output=embed"></iframe></div>' +
      '</div></div></section>';

    /* باند الحجز */
    html += '<section style="padding-top:0"><div class="wrap"><div class="band" data-rv><div><h2>' + esc(t('t.reserve.title', '')) + '</h2><p>' + esc(t('t.reserve.intro', '')) + '</p></div>' +
      '<a class="btn" href="reserve.html">' + esc(t('t.reserve.cta', 'احجز ترابيزة')) + '</a></div></div></section>';

    box.innerHTML = html;
  }

  function pageMenu() {
    var box = $('#page'); if (!box) return;
    var cats = (D.cats || []).slice().sort(function (a, b) { return (a.order || 0) - (b.order || 0); });
    var html = '<section style="padding-bottom:0"><div class="wrap">' +
      '<div class="sec-head" data-rv><div><div class="lbl">' + esc(t('t.menu.small', '')) + '</div><h2>' + esc(t('t.menu.title', '')) + '</h2>' +
      '<p class="sec-sub">' + esc(t('t.menu.intro', '')) + '</p></div></div>' +
      '<div class="field" style="max-width:420px"><input class="inp" id="q" type="search" placeholder="' + esc(t('t.menu.search', 'دوّر على طبق…')) + '"></div>' +
      '<div class="menu-cats" id="chips">' + cats.map(function (c) {
        return '<button class="chip" type="button" data-cat="' + esc(c.id) + '">' + esc(c.name) + '</button>';
      }).join('') + '</div></div></section>' +
      '<section style="padding-top:18px"><div class="wrap" id="menuBody"></div></section>';
    box.innerHTML = html;

    function paint(q) {
      q = (q || '').trim();
      var body = $('#menuBody');
      var out = cats.map(function (c) {
        var its = items().filter(function (i) { return i.cat === c.id && (!q || (i.name + ' ' + (i.meta || '')).indexOf(q) > -1); });
        if (!its.length) return '';
        return '<div class="cat-block" id="' + esc(c.id) + '"><div class="cat-title"><h2>' + esc(c.name) + '</h2><span>' + esc(c.note || '') + '</span></div>' +
          '<div class="menu-grid">' + its.map(mrow).join('') + '</div></div>';
      }).join('');
      var loose = items().filter(function (i) { return !i.cat || !cats.filter(function (c) { return c.id === i.cat; }).length; });
      if (loose.length) out += '<div class="cat-block"><div class="cat-title"><h2>كمان</h2></div><div class="menu-grid">' + loose.map(mrow).join('') + '</div></div>';
      body.innerHTML = out || '<p class="sec-sub">مفيش نتايج للبحث ده.</p>';
      reveal();
    }
    paint('');
    var qi = $('#q'); if (qi) qi.oninput = function () { paint(qi.value); };
    $$('#chips .chip').forEach(function (b) {
      b.onclick = function () {
        $$('#chips .chip').forEach(function (x) { x.classList.remove('on'); });
        b.classList.add('on');
        var el = document.getElementById(b.getAttribute('data-cat'));
        if (el) window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY - 140, behavior: 'smooth' });
      };
    });
  }

  function pageDish() {
    var box = $('#page'); if (!box) return;
    var id = new URLSearchParams(location.search).get('id');
    var it = byId(id);
    if (!it) { box.innerHTML = '<section><div class="wrap"><h1>الطبق مش موجود</h1><p class="sec-sub"><a href="menu.html" style="color:var(--amber)">رجوع للمنيو</a></p></div></section>'; return; }
    var sizes = sizesOf(it);
    var sim = items().filter(function (x) { return x.cat === it.cat && x.id !== it.id; }).slice(0, 3);
    if (sim.length < 3) sim = sim.concat(items().filter(function (x) { return x.id !== it.id && sim.indexOf(x) < 0; }).slice(0, 3 - sim.length));
    box.innerHTML = '<section><div class="wrap"><div class="dish-hero">' +
      '<div class="ph" data-rv="right">' + imgTag(it.img, it.name, '', false) + (it.badge ? '<span class="badge">' + esc(it.badge) + '</span>' : '') + '</div>' +
      '<div class="dish-info" data-rv="left">' +
      '<div class="lbl" style="color:var(--amber);font-size:12.5px;letter-spacing:1.4px;margin-bottom:6px">' + esc(catName(it.cat)) + '</div>' +
      '<h1>' + esc(it.name) + '</h1><p class="meta">' + esc(it.meta || '') + '</p>' +
      '<div class="price">' + money(it.price) + (it.oldPrice ? '<del>' + money(it.oldPrice) + '</del>' : '') + '</div>' +
      (sizes.length ? '<div class="opt-block"><span>' + esc(t('t.dish.sizes', 'اختار الحجم')) + '</span><div class="opt-row" id="opts">' +
        sizes.map(function (s, i) { return '<button class="opt' + (i === 0 ? ' on' : '') + '" type="button" data-sz="' + esc(s.name) + '" data-add="' + s.add + '">' + esc(s.name) + (s.add ? ' <small style="opacity:.7">+' + s.add + '</small>' : '') + '</button>'; }).join('') + '</div></div>' : '') +
      '<div class="buy-row"><div class="qty"><button type="button" id="qm">−</button><span id="qn">1</span><button type="button" id="qp">+</button></div>' +
      '<button class="btn" id="addBtn" type="button">' + esc(t('t.dish.add', 'أضف للسلة')) + '</button></div>' +
      '<div class="dish-note"><span>' + ICON.clock + esc(t('t.dish.prep', '')) + '</span><span>' + ICON.bag + 'تيك أواي وتوصيل</span><span>' + ICON.table + 'أو على الترابيزة</span></div>' +
      '</div></div></div></section>' +
      (sim.length ? '<section style="padding-top:0"><div class="wrap"><div class="sec-head"><div><div class="lbl">' + esc(t('t.dish.sim', 'ممكن يعجبك كمان')) + '</div></div></div><div class="dishes">' + sim.map(dishCard).join('') + '</div></div></section>' : '');
    var sz = sizes.length ? sizes[0].name : '', add = 0, q = 1;
    var qn = $('#qn');
    $('#qp').onclick = function () { q++; qn.textContent = q; };
    $('#qm').onclick = function () { if (q > 1) { q--; qn.textContent = q; } };
    $$('#opts .opt').forEach(function (b) {
      b.onclick = function () {
        $$('#opts .opt').forEach(function (x) { x.classList.remove('on'); });
        b.classList.add('on'); sz = b.getAttribute('data-sz'); add = Number(b.getAttribute('data-add')) || 0;
      };
    });
    $('#addBtn').onclick = function () { addToCart(it.id, sz, q); openDrawer(true); };
  }

  function pageOrder() {
    var box = $('#page'); if (!box) return;
    var ls = cartLines();
    box.innerHTML = '<section><div class="wrap">' +
      '<div class="sec-head" data-rv><div><div class="lbl">' + esc(S.name || 'سُفرة') + '</div><h2>' + esc(t('t.order.title', 'طلبك')) + '</h2>' +
      '<p class="sec-sub">' + esc(t('t.order.intro', '')) + '</p></div></div>' +
      '<div class="visit" style="grid-template-columns:1fr;align-items:start">' +
      '<div class="form-card" id="ordCard" data-rv="right">' +
      (ls.length ? ls.map(function (l) {
        return '<div class="citem"><img src="' + esc(img(l.it.img, 900)) + '" alt=""><div><div class="nm">' + esc(l.it.name) + '</div>' +
          (l.size ? '<div class="sz">' + esc(l.size) + '</div>' : '') +
          '<div class="qty" style="margin-top:6px"><button type="button" data-q="-1" data-id="' + esc(l.it.id) + '" data-sz="' + esc(l.size) + '">−</button><span>' + l.qty + '</span><button type="button" data-q="1" data-id="' + esc(l.it.id) + '" data-sz="' + esc(l.size) + '">+</button></div></div>' +
          '<div class="pr">' + money(l.total) + '</div></div>';
      }).join('') + '<div class="sum" style="margin-top:18px"><span>' + esc(t('t.order.total', 'الإجمالي')) + '</span><b id="ordTot">' + money(cartTotal()) + '</b></div>'
        : '<p class="empty-cart">' + esc(t('t.order.empty', '')) + '</p><a class="btn btn--block" href="menu.html">' + esc(t('t.nav.2', 'المنيو')) + '</a>') +
      '</div>' +
      '<form class="form-card" id="ordForm" data-rv="left" novalidate>' +
      '<div class="field"><label>' + esc(t('t.order.kind', 'طريقة الاستلام')) + '</label><div class="seg">' +
      '<label><input type="radio" name="kind" value="تيك أواي" checked>' + esc(t('t.order.kind1', '')) + '</label>' +
      '<label><input type="radio" name="kind" value="توصيل">' + esc(t('t.order.kind2', '')) + '</label>' +
      '<label><input type="radio" name="kind" value="على الترابيزة">' + esc(t('t.order.kind3', '')) + '</label></div></div>' +
      '<div class="grid2"><div class="field"><label>' + esc(t('t.order.name', 'الاسم')) + '</label><input class="inp" name="name" required placeholder="اسمك"></div>' +
      '<div class="field"><label>' + esc(t('t.order.phone', 'تليفون')) + '</label><input class="inp" name="phone" inputmode="tel" required placeholder="01xxxxxxxxx" dir="ltr"></div></div>' +
      '<div class="field" id="addrWrap" style="display:none"><label>' + esc(t('t.order.addr', 'العنوان')) + '</label><input class="inp" name="address" placeholder="الشارع والعمارة والدور"></div>' +
      '<div class="field"><label>' + esc(t('t.order.time', 'ميعاد الاستلام')) + '</label><input class="inp" name="pick_time" type="time" value="20:00"></div>' +
      '<div class="field"><label>' + esc(t('t.order.note', 'ملاحظات')) + '</label><textarea class="inp" name="note" rows="2" placeholder="مثلاً: شطة زيادة، أو من غير بصل"></textarea></div>' +
      '<button class="btn btn--block btn--wa" type="submit">' + esc(t('t.order.submit', 'أكّد الطلب')) + '</button>' +
      '<p class="hint">' + esc(S.delivery || '') + '</p>' +
      '</form></div></div></section>';
    paintCart();
    $$('#ordCard [data-q]').forEach(function (b) {
      b.onclick = function () {
        var id = b.getAttribute('data-id'), sz = b.getAttribute('data-sz'), d = Number(b.getAttribute('data-q'));
        var cur = cart().filter(function (l) { return l.id === id && (l.size || '') === sz; })[0];
        setQty(id, sz, (cur ? cur.qty : 0) + d);
        pageOrder();
      };
    });
    $$('input[name=kind]').forEach(function (r) {
      r.onchange = function () { $('#addrWrap').style.display = (r.value === 'توصيل' && r.checked) ? 'block' : 'none'; };
    });
    var f = $('#ordForm');
    f.onsubmit = function (e) {
      e.preventDefault();
      var ls2 = cartLines();
      if (!ls2.length) { toast(t('t.order.empty', '')); return; }
      var d = {};
      $$('input,textarea', f).forEach(function (x) { if (x.name && (x.type !== 'radio' || x.checked)) d[x.name] = x.value.trim(); });
      if (!d.name || !d.phone) { toast('اكتب الاسم والتليفون'); return; }
      var body = {
        name: d.name, phone: d.phone, kind: d.kind, address: d.address || '', pick_time: d.pick_time || '',
        note: d.note || '', total: cartTotal(),
        items: ls2.map(function (l) { return { name: l.it.name, size: l.size, qty: l.qty, price: l.unit }; })
      };
      var btn = f.querySelector('button[type=submit]'); btn.disabled = true;
      fetch(SUPA + '/rest/v1/sufra_orders', {
        method: 'POST',
        headers: { apikey: ANON, Authorization: 'Bearer ' + ANON, 'Content-Type': 'application/json', Prefer: 'return=minimal' },
        body: JSON.stringify(body)
      }).catch(function () { }).then(function () {
        var msg = 'طلب من سُفرة\n' + d.kind + '\n' + ls2.map(function (l) { return '• ' + l.it.name + (l.size ? ' (' + l.size + ')' : '') + ' × ' + l.qty + ' = ' + money(l.total); }).join('\n') +
          '\nالإجمالي: ' + money(cartTotal()) + '\nالاسم: ' + d.name + '\nالتليفون: ' + d.phone +
          (d.address ? '\nالعنوان: ' + d.address : '') + (d.pick_time ? '\nالميعاد: ' + d.pick_time : '') + (d.note ? '\nملاحظات: ' + d.note : '');
        window.open(waLink(msg), '_blank');
        saveCart([]); btn.disabled = false;
        toast('تم استلام طلبك');
        setTimeout(function () { location.href = 'index.html'; }, 900);
      });
    };
  }

  function pageReserve() {
    var box = $('#page'); if (!box) return;
    var today = new Date().toISOString().slice(0, 10);
    var slots = ['13:00', '14:00', '15:00', '17:00', '18:00', '19:00', '20:00', '21:00', '22:00'];
    box.innerHTML = '<section><div class="wrap"><div class="sec-head" data-rv><div><div class="lbl">' + esc(S.name || 'سُفرة') + '</div><h2>' + esc(t('t.reserve.title', 'احجز ترابيزة')) + '</h2>' +
      '<p class="sec-sub">' + esc(t('t.reserve.intro', '')) + '</p></div></div>' +
      '<form class="form-card" id="rvForm" novalidate style="max-width:760px">' +
      '<div class="grid2"><div class="field"><label>' + esc(t('t.reserve.name', 'الاسم')) + '</label><input class="inp" name="name" required placeholder="اسمك"></div>' +
      '<div class="field"><label>' + esc(t('t.reserve.phone', 'تليفون')) + '</label><input class="inp" name="phone" inputmode="tel" required placeholder="01xxxxxxxxx" dir="ltr"></div></div>' +
      '<div class="grid2"><div class="field"><label>' + esc(t('t.reserve.date', 'اليوم')) + '</label><input class="inp" name="day" type="date" min="' + today + '" value="' + today + '" required></div>' +
      '<div class="field"><label>' + esc(t('t.reserve.people', 'عدد الأفراد')) + '</label><select class="inp" name="people">' +
      [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12].map(function (n) { return '<option value="' + n + '"' + (n === 2 ? ' selected' : '') + '>' + n + '</option>'; }).join('') + '</select></div></div>' +
      '<div class="field"><label>' + esc(t('t.reserve.time', 'الميعاد')) + '</label><div class="slots" id="slots">' +
      slots.map(function (s, i) { return '<button class="slot' + (i === 6 ? ' on' : '') + '" type="button" data-t="' + s + '">' + s + '</button>'; }).join('') + '</div></div>' +
      '<div class="field"><label>' + esc(t('t.reserve.occasion', 'المناسبة')) + '</label><select class="inp" name="occasion"><option value="">من غير مناسبة</option>' +
      ['عيد ميلاد', 'جواز', 'لمة أصحاب', 'شغل', 'عزومة عيلة'].map(function (x) { return '<option>' + x + '</option>'; }).join('') + '</select></div>' +
      '<div class="field"><label>' + esc(t('t.reserve.note', 'ملاحظات')) + '</label><textarea class="inp" name="note" rows="2" placeholder="ترابيزة في الحوش، كرسي أطفال…"></textarea></div>' +
      '<button class="btn btn--block btn--wa" type="submit">' + esc(t('t.reserve.submit', 'أكّد الحجز')) + '</button>' +
      '<p class="hint">' + esc(S.reserveNote || '') + '</p></form></div></section>';
    var picked = '20:00';
    $$('#slots .slot').forEach(function (b) {
      b.onclick = function () { $$('#slots .slot').forEach(function (x) { x.classList.remove('on'); }); b.classList.add('on'); picked = b.getAttribute('data-t'); };
    });
    var f = $('#rvForm');
    f.onsubmit = function (e) {
      e.preventDefault();
      var d = {}; $$('input,select,textarea', f).forEach(function (x) { if (x.name) d[x.name] = x.value.trim(); });
      if (!d.name || !d.phone) { toast('اكتب الاسم والتليفون'); return; }
      var btn = f.querySelector('button[type=submit]'); btn.disabled = true;
      var body = { name: d.name, phone: d.phone, day: d.day, at_time: picked, people: Number(d.people) || 2, occasion: d.occasion || '', note: d.note || '' };
      fetch(SUPA + '/rest/v1/sufra_bookings', {
        method: 'POST',
        headers: { apikey: ANON, Authorization: 'Bearer ' + ANON, 'Content-Type': 'application/json', Prefer: 'return=minimal' },
        body: JSON.stringify(body)
      }).catch(function () { }).then(function () {
        var msg = 'حجز ترابيزة في سُفرة\nاليوم: ' + d.day + '\nالميعاد: ' + picked + '\nعدد الأفراد: ' + body.people +
          (d.occasion ? '\nالمناسبة: ' + d.occasion : '') + '\nالاسم: ' + d.name + '\nالتليفون: ' + d.phone + (d.note ? '\nملاحظات: ' + d.note : '');
        window.open(waLink(msg), '_blank');
        btn.disabled = false;
        f.innerHTML = '<div style="text-align:center;padding:26px 10px"><h3 style="font-size:30px;color:var(--amber-2)">' + esc(t('t.reserve.ok', 'تم')) + '</h3>' +
          '<p class="sec-sub" style="margin:8px auto 18px">هنأكدلك الحجز على واتساب. لو محتاج تغيّر حاجة، كلّمنا على نفس الرقم.</p>' +
          '<a class="btn btn--ghost" href="' + esc(waLink(msg)) + '" target="_blank" rel="noopener">افتح واتساب تاني</a></div>';
      });
    };
  }

  function pageAbout() {
    var box = $('#page'); if (!box) return;
    box.innerHTML = '<section><div class="wrap"><div class="sec-head" data-rv><div><div class="lbl">' + esc(t('t.story.small', '')) + '</div><h2>' + esc(t('t.story.title', '')) + '</h2></div></div>' +
      '<div class="story" style="grid-template-columns:1fr"><div class="story-txt" data-rv><p>' + esc(t('t.story.p1', '')) + '</p><p>' + esc(t('t.story.p2', '')) + '</p><p>' + esc(t('t.story.p3', '')) + '</p>' +
      '<div class="facts">' + ['1', '2', '3'].map(function (i) { return '<div class="fact"><b>' + esc(t('t.story.f' + i + 't', '')) + '</b><small>' + esc(t('t.story.f' + i + 'd', '')) + '</small></div>'; }).join('') + '</div></div></div>' +
      '<div class="gal" style="margin-top:26px" data-rv>' + ['i1', 'i2', 'i3', 'i4', 'i5', 'i6', 'i7', 'i8'].map(function (k, n) {
        if (!IM[k]) return '';
        return '<figure style="margin:0;position:relative;overflow:hidden;border-radius:12px"><img src="' + esc(IM[k]) + '" alt="" loading="lazy" decoding="async"><figcaption>' + esc(t('t.gal.' + ((n % 6) + 1), '')) + '</figcaption></figure>';
      }).join('') + '</div></div></section>' +
      '<section id="visit" style="padding-top:0"><div class="wrap"><div class="sec-head" data-rv><div><div class="lbl">' + esc(t('t.visit.small', '')) + '</div><h2>' + esc(t('t.visit.title', '')) + '</h2></div></div>' +
      '<div class="visit"><div class="visit-card">' +
      '<div class="visit-row">' + ICON.pin + '<div><b>' + esc(t('t.visit.addr.t', 'العنوان')) + '</b><span>' + esc(S.address || '') + '</span></div></div>' +
      '<div class="visit-row">' + ICON.clock + '<div><b>' + esc(t('t.visit.hours.t', 'المواعيد')) + '</b><span>' + esc(S.hours || '') + '</span></div></div>' +
      '<div class="visit-row">' + ICON.phone + '<div><b>' + esc(t('t.visit.phone.t', 'كلمنا')) + '</b><span>' + (S.phone ? esc(S.phone) : '<a href="' + esc(waLink('مرحبًا')) + '" target="_blank" rel="noopener">واتساب</a>') + '</span></div></div></div>' +
      '<div class="map"><iframe title="map" loading="lazy" src="https://maps.google.com/maps?q=' + encodeURIComponent(S.address || 'وسط البلد القاهرة') + '&output=embed"></iframe></div></div></div></section>';
  }

  /* ---------- أنيميشن ---------- */
  var io = null;
  function reveal() {
    if (!('IntersectionObserver' in window)) { $$('[data-rv]').forEach(function (e) { e.classList.add('in'); }); return; }
    if (!io) io = new IntersectionObserver(function (es) {
      es.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); } });
    }, { rootMargin: '0px 0px -8% 0px', threshold: .06 });
    $$('[data-rv]').forEach(function (e) { if (!e.classList.contains('in')) io.observe(e); });
  }
  function headerScroll() {
    var h = $('header.site');
    if (!h) return;
    var on = window.scrollY > 24;
    h.classList.toggle('scrolled', on);
  }
  function parallax() {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    var m = $('.hero-media'); if (!m) return;
    var tick = false;
    window.addEventListener('scroll', function () {
      if (tick) return; tick = true;
      requestAnimationFrame(function () {
        var y = Math.min(window.scrollY, 700);
        m.style.transform = 'translate3d(0,' + (y * .18) + 'px,0)';
        tick = false;
      });
    }, { passive: true });
  }

  /* ---------- تشغيل ---------- */
  function boot() {
    if (/[?&]still=1/.test(location.search)) document.documentElement.classList.add('still');
    buildChrome();
    var page = document.body.getAttribute('data-page') || 'home';
    if (page === 'index') page = 'home';
    if (page === 'home' || page === 'index') pageHome();
    else if (page === 'menu') pageMenu();
    else if (page === 'dish') pageDish();
    else if (page === 'order') pageOrder();
    else if (page === 'reserve') pageReserve();
    else if (page === 'about') pageAbout();
    paintCart();
    reveal();
    setTimeout(function () { $$('[data-rv]:not(.in)').forEach(function (e) { e.classList.add('in'); }); }, 1400);
    headerScroll();
    parallax();
    window.addEventListener('scroll', headerScroll, { passive: true });
    document.addEventListener('click', function (e) {
      var add = e.target.closest && e.target.closest('[data-add]');
      if (add && !add.classList.contains('opt')) {
        e.preventDefault();
        var it = byId(add.getAttribute('data-add'));
        if (it) { var sz = sizesOf(it); addToCart(it.id, sz.length ? sz[0].name : '', 1); openDrawer(true); }
        return;
      }
      var open = e.target.closest && e.target.closest('#cartBtn,#mCart');
      if (open) { e.preventDefault(); openDrawer(true); return; }
      if (e.target.closest && e.target.closest('#drClose,#scrim')) { openDrawer(false); return; }
      var go = e.target.closest && e.target.closest('#drGo');
      if (go && !cartCount()) { e.preventDefault(); toast(t('t.cart.empty', 'السلة فاضية')); }
    });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') openDrawer(false); });
    var mt = D.meta || {};
    if (mt.title && page === 'home') document.title = mt.title;
    var md = document.querySelector('meta[name=description]');
    if (md && mt.description) md.setAttribute('content', mt.description);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();
