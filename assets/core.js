/* One Screen core: helpers, data rules, cart, saved, theme, layers (sheets), search, header, footer, prompts. Nothing is sent anywhere. */
(function () {
  'use strict';
  var D = window.RD_DATA, RD = window.RD = { D: D }, doc = document, root = doc.documentElement;
  var $ = RD.$ = function (s, e) { return (e || doc).querySelector(s); };
  var $$ = RD.$$ = function (s, e) { return Array.prototype.slice.call((e || doc).querySelectorAll(s)); };
  RD.esc = function (s) { return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  RD.fmt = function (n) { return '$' + Math.round(n).toLocaleString('en-AU'); };
  RD.store = {
    get: function (k, d) { try { var v = localStorage.getItem(k); return v === null ? d : JSON.parse(v); } catch (e) { return d; } },
    set: function (k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  };
  RD.param = function (k) { return new URLSearchParams(location.search).get(k); };

  /* ---------- icons ---------- */
  var IC = {
    search: '<circle cx="11" cy="11" r="6.5"/><path d="M16 16l4.5 4.5"/>',
    heart: '<path d="M12 20s-7-4.4-7-10a4.2 4.2 0 0 1 7-3 4.2 4.2 0 0 1 7 3c0 5.6-7 10-7 10z"/>',
    bag: '<path d="M5 8h14l-1 12H6L5 8z"/><path d="M9 8V6.5a3 3 0 0 1 6 0V8"/>',
    sun: '<circle cx="12" cy="12" r="4"/><path d="M12 3v2M12 19v2M3 12h2M19 12h2M5.6 5.6l1.4 1.4M17 17l1.4 1.4M5.6 18.4L7 17M17 7l1.4-1.4"/>',
    moon: '<path d="M20 14.5A8 8 0 0 1 9.5 4 8 8 0 1 0 20 14.5z"/>',
    x: '<path d="M6 6l12 12M18 6L6 18"/>',
    down: '<path d="M6 9l6 6 6-6"/>', right: '<path d="M9 6l6 6-6 6"/>', left: '<path d="M15 6l-6 6 6 6"/>',
    home: '<path d="M4 11l8-7 8 7v9H4z"/><path d="M10 20v-6h4v6"/>',
    pc: '<rect x="6" y="3" width="12" height="18" rx="2"/><circle cx="12" cy="9" r="2.5"/><path d="M9 16h6"/>',
    ws: '<rect x="3" y="4" width="18" height="12" rx="2"/><path d="M9 20h6M12 16v4"/>',
    gear: '<rect x="7" y="3" width="10" height="18" rx="5"/><path d="M12 3v6"/>',
    truck: '<path d="M3 6h11v10H3zM14 10h4l3 3v3h-7"/><circle cx="7" cy="17.5" r="1.6"/><circle cx="17" cy="17.5" r="1.6"/>',
    star: '<path d="M12 3.5l2.6 5.4 5.9.8-4.3 4.1 1 5.9L12 16.9 6.8 19.7l1-5.9L3.5 9.7l5.9-.8z"/>',
    drive: '<rect x="3" y="8" width="18" height="8" rx="2"/><path d="M7 12h.01M13 12h5"/>',
    win: '<path d="M3 5l8-1v8H3zM13 4l8-1v9h-8zM3 13h8v7l-8-1zM13 13h8v8l-8-1z"/>',
    bolt: '<path d="M13 3L5 13h6l-1 8 8-10h-6z"/>',
    check: '<path d="M5 12.5l4.5 4.5L19 7.5"/>',
    plus: '<path d="M12 5v14M5 12h14"/>', minus: '<path d="M5 12h14"/>',
    mail: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 7l9 6 9-6"/>',
    shield: '<path d="M12 3l7 3v5c0 5-3 8-7 10-4-2-7-5-7-10V6z"/>',
    pin: '<path d="M12 21s-6-5.5-6-10a6 6 0 0 1 12 0c0 4.5-6 10-6 10z"/><circle cx="12" cy="11" r="2"/>',
    chat: '<path d="M4 5h16v11H9l-5 4z"/>',
    trash: '<path d="M5 7h14M10 7V4h4v3M7 7l1 13h8l1-13"/>'
  };
  RD.icon = function (n, c) { return '<svg class="ic ' + (c || '') + '" aria-hidden="true" viewBox="0 0 24 24"><use href="#i-' + n + '"/></svg>'; };
  var spr = '<svg width="0" height="0" style="position:absolute" aria-hidden="true">';
  for (var k in IC) spr += '<symbol id="i-' + k + '" viewBox="0 0 24 24">' + IC[k] + '</symbol>';
  spr += '</svg>';

  /* ---------- catalogue rules ---------- */
  RD.items = D.products.concat(D.gear);
  RD.any = function (id) { for (var i = 0; i < RD.items.length; i++) if (RD.items[i].id === id) return RD.items[i]; return null; };
  RD.kind = function (p) { return p.type === 'g' ? 'gear' : p.type === 'w' ? 'ws' : 'pc'; };
  RD.pcs = D.products.filter(function (p) { return !p.type; });
  RD.wss = D.products.filter(function (p) { return p.type === 'w'; });
  function med(a) { a = a.slice().sort(function (x, y) { return x - y; }); var m = a.length >> 1; return a.length % 2 ? a[m] : (a[m - 1] + a[m]) / 2; }
  var USE = { office: 'Office and everyday work', cad: 'CAD and design', ai: 'AI and data work', video: 'Video editing and 3D' };
  var CAT = { mon: 'Monitor', kb: 'Keyboard', mouse: 'Mouse', head: 'Headset' };
  RD.useName = USE; RD.catName = CAT;
  /* plain label: median estimated fps per resolution */
  RD.res = function (p) {
    if (RD.kind(p) !== 'pc') return 0;
    if (p._res) return p._res;
    var ks = Object.keys(p.fps), m = [0, 1, 2].map(function (i) { return med(ks.map(function (g) { return p.fps[g][i]; })); });
    return (p._res = m[2] >= 60 ? 2160 : m[1] >= 90 ? 1440 : 1080);
  };
  RD.label = function (p) {
    var k = RD.kind(p);
    if (k === 'ws') return USE[p.use];
    if (k === 'gear') return CAT[p.cat];
    return RD.res(p) === 2160 ? '4K gaming' : 'Smooth ' + RD.res(p) + 'p gaming';
  };
  RD.short = function (p) { return p.short || p.name; };
  RD.isSmall = function (p) { return /NR200|AP202|Terra|DLM 22|CG330/i.test(p.cs || ''); };
  RD.isWhite = function (p) { return /white|light/i.test((p.cs || '') + ' ' + p.name); };

  /* dispatch dates, ported from Flagship (business days from today) */
  var DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'], MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  function addBiz(d, n) { d = new Date(d); while (n > 0) { d.setDate(d.getDate() + 1); if (d.getDay() % 6) n--; } return d; }
  RD.ship = function (p) {
    var now = new Date(), a, b, lo = 5, hi = 8;
    if (p.ship === 'rts') { a = addBiz(now, now.getHours() < 12 && now.getDay() % 6 ? 1 : 2); return { rts: true, date: a }; }
    if (p.ship === 'acc') { lo = 1; hi = 3; }
    if (p.ship === 'mon') { lo = 3; hi = 5; }
    b = addBiz(now, hi);
    return { rts: false, date: b };
  };
  RD.dm = function (d) { return d.getDate() + ' ' + MON[d.getMonth()]; };
  RD.dwm = function (d) { return DAYS[d.getDay()] + ' ' + d.getDate() + ' ' + MON[d.getMonth()]; };

  /* options and price: two groups for PCs; gear has none */
  var STO = D.up.sto, WIN = D.up.win;
  RD.groups = function (p) {
    if (RD.kind(p) === 'gear') return [];
    return [
      { k: 'sto', label: 'Storage', icon: 'drive', opts: STO.map(function (o) { return { v: o.v, t: o.v + 'TB', add: o.add }; }) },
      { k: 'win', label: 'Windows', icon: 'win', opts: WIN.map(function (o, i) { return { v: o.v, t: ['None', 'Home', 'Pro'][i], add: o.add }; }) }
    ];
  };
  RD.defaults = function () { return { sto: 1, win: 'none' }; };
  function optOf(g, v) { for (var i = 0; i < g.opts.length; i++) if (String(g.opts[i].v) === String(v)) return g.opts[i]; return g.opts[0]; }
  RD.unit = function (p, sel) { var t = p.price; RD.groups(p).forEach(function (g) { t += optOf(g, (sel || {})[g.k]).add; }); return t; };
  RD.selText = function (p, sel) {
    var g = RD.groups(p); if (!g.length) return '';
    var s = optOf(g[0], sel.sto).t.replace('TB', ' TB') + ' storage', w = optOf(g[1], sel.win);
    return s + (w.v === 'none' ? '' : ', Windows 11 ' + w.t);
  };

  /* images */
  RD.src = function (p, w, i) { return p.ph && p.ph.length ? p.ph[i || 0] + '?width=' + (w || 600) : 'img/' + p.img.f; };
  RD.pic = function (p, w, o) { o = o || {}; return '<img src="' + RD.src(p, w, o.i) + '" alt="' + RD.esc(o.alt === undefined ? p.name : o.alt) + '"' + (p.ph && p.ph.length ? '' : ' class="cv"') + (o.eager ? ' fetchpriority="high"' : ' loading="lazy"') + ' decoding="async">'; };

  /* ---------- cart ---------- */
  var cart = RD.store.get('rd-cart-one', []);
  cart = (Array.isArray(cart) ? cart : []).filter(function (l) { return l && RD.any(l.pid); });
  function csave() { RD.store.set('rd-cart-one', cart); RD.renderCart(); }
  RD.cart = {
    lines: function () { return cart; },
    count: function () { return cart.reduce(function (n, l) { return n + l.q; }, 0); },
    total: function () { return cart.reduce(function (n, l) { return n + RD.unit(RD.any(l.pid), l.sel) * l.q; }, 0); },
    add: function (pid, sel) {
      var key = JSON.stringify(sel), f = cart.filter(function (l) { return l.pid === pid && JSON.stringify(l.sel) === key; })[0];
      if (f) f.q++; else cart.push({ pid: pid, sel: sel, q: 1 });
      csave();
    },
    set: function (i, q) { if (q < 1) cart.splice(i, 1); else cart[i].q = Math.min(q, 9); csave(); },
    clear: function () { cart = []; csave(); }
  };
  RD.renderCart = function () {
    var n = RD.cart.count(), b = $('#cartcnt');
    if (b) { b.textContent = n; b.hidden = !n; var cb = $('#cartbtn'); cb.setAttribute('aria-label', n ? 'Cart, ' + n + (n > 1 ? ' items' : ' item') : 'Cart, empty'); }
    var body = $('#cart .sh-body'); if (!body) return;
    var lines = cart.map(function (l, i) {
      var p = RD.any(l.pid), st = RD.selText(p, l.sel);
      return '<div class="line"><span class="t">' + RD.pic(p, 160, { alt: '' }) + '</span><div><b>' + RD.esc(RD.short(p)) + '</b><small>' + RD.esc(st || RD.label(p)) + '</small><small>Ships by ' + RD.dm(RD.ship(p).date) + '</small>' +
        '<div class="qty" role="group" aria-label="Quantity"><button type="button" data-q="' + i + '" data-d="-1" aria-label="One fewer">' + RD.icon('minus', 'sm') + '</button><span>' + l.q + '</span><button type="button" data-q="' + i + '" data-d="1" aria-label="One more">' + RD.icon('plus', 'sm') + '</button></div>' +
        '<button class="lnk rm" type="button" data-q="' + i + '" data-d="-99">Remove</button></div><span class="pr">' + RD.fmt(RD.unit(p, l.sel) * l.q) + '</span></div>';
    }).join('');
    if (!cart.length) { body.innerHTML = '<div class="sh-scroll"><div class="empty"><h2>Your cart is empty</h2><a class="btn lg" href="gaming-pcs.html">Shop gaming PCs</a></div></div>'; return; }
    var hasPc = cart.some(function (l) { return RD.kind(RD.any(l.pid)) !== 'gear'; });
    body.innerHTML = '<div class="sh-scroll">' + lines + '</div><div class="sum"><div class="r"><span>Shipping</span><span>' + (hasPc ? 'Free' : 'Cost shown before you pay') + '</span></div>' +
      '<div class="r tot"><span>Total</span><span>' + RD.fmt(RD.cart.total()) + '</span></div>' +
      '<a class="btn accent lg block" href="checkout.html">Checkout</a><a class="btn ghost lg block" href="checkout.html">' + RD.icon('bolt') + 'Express checkout</a></div>';
  };

  /* ---------- saved ---------- */
  var saved = RD.store.get('rd-saved-one', []);
  RD.isSaved = function (id) { return saved.indexOf(id) > -1; };
  RD.syncSaved = function () {
    var c = $('#savedcnt'); if (c) { c.textContent = saved.length; c.hidden = !saved.length; }
    $$('[data-save]').forEach(function (b) { var on = RD.isSaved(b.dataset.save); b.setAttribute('aria-pressed', on); b.setAttribute('aria-label', on ? 'Saved. Remove from saved' : 'Save'); });
    if (layers.saved && layers.saved.classList.contains('open')) RD.renderSaved();
  };
  RD.toggleSave = function (id) {
    var i = saved.indexOf(id), on = i < 0;
    if (on) saved.push(id); else saved.splice(i, 1);
    RD.store.set('rd-saved-one', saved); RD.syncSaved();
    if (on) RD.toast('Saved', 'Email me this PC', function () { RD.openEmail(id); }); else RD.toast('Removed from saved');
  };
  RD.renderSaved = function () {
    var b = $('#saved .sh-body');
    b.innerHTML = saved.length ? '<div class="sh-scroll">' + saved.map(function (id) { var p = RD.any(id); return p ? RD.row(p, '<button class="ib" type="button" data-unsave="' + id + '" aria-label="Remove ' + RD.esc(RD.short(p)) + ' from saved">' + RD.icon('x') + '</button>') : ''; }).join('') +
      '</div><div class="sum"><button class="btn ghost lg block" type="button" data-email="' + saved.join(',') + '">' + RD.icon('mail') + 'Email my saved list</button></div>'
      : '<div class="sh-scroll"><div class="empty"><h2>Nothing saved yet</h2><a class="btn lg" href="gaming-pcs.html">Shop gaming PCs</a></div></div>';
  };
  RD.row = function (p, extra, plain) {
    var k = RD.kind(p), o = plain ? '<div class="res" style="flex:1">' : '<a class="res" style="flex:1" href="pc.html?id=' + p.id + '" data-qv="' + p.id + '">', c = plain ? '</div>' : '</a>';
    return '<div style="display:flex;align-items:center">' + o + '<span class="t">' + RD.pic(p, 160, { alt: '' }) + '</span><span><b>' + RD.esc(RD.short(p)) + '</b><small>' + RD.esc(k === 'gear' ? p.spec : RD.label(p) + ', ' + p.gpu) + '</small></span><b>' + RD.fmt(p.price) + '</b>' + c + (extra || '') + '</div>';
  };

  /* ---------- theme ---------- */
  function themeNow() { return root.dataset.theme === 'dark' ? 'dark' : 'light'; }
  RD.setTheme = function (t, keep) {
    root.dataset.theme = t; if (!keep) try { localStorage.setItem('rd-theme', t); } catch (e) {}
    var dark = t === 'dark', b = $('#themebtn');
    if (b) { b.setAttribute('aria-pressed', dark); b.setAttribute('aria-label', dark ? 'Switch to light mode' : 'Switch to dark mode'); b.innerHTML = RD.icon(dark ? 'sun' : 'moon'); }
    $$('[data-logo]').forEach(function (i) { i.src = 'logo/radium-lockup-' + (dark ? 'light' : 'dark') + '-ink.png'; });
  };

  /* ---------- layers (sheets) ---------- */
  var layers = {}, stack = [];
  RD.layer = function (id, cls, sheetCls, title) {
    if (layers[id]) return layers[id];
    var l = doc.createElement('div'); l.className = 'layer ' + (cls || ''); l.id = id;
    l.innerHTML = '<div class="scrim" data-close></div><div class="sheet ' + (sheetCls || '') + '" role="dialog" aria-modal="true" aria-label="' + RD.esc(title || '') + '" tabindex="-1"><div class="sh-top"><span class="grab"></span>' + (title && cls.indexOf('qv') < 0 ? '<h2>' + RD.esc(title) + '</h2>' : '') + '<button class="ib x" type="button" data-close aria-label="Close">' + RD.icon('x') + '</button></div><div class="sh-body"></div></div>';
    doc.body.appendChild(l); layers[id] = l; dragger(l);
    return l;
  };
  RD.open = function (l) {
    if (stack.indexOf(l) > -1) return;
    l._from = doc.activeElement; stack.push(l); l.classList.add('open'); doc.body.classList.add('lock');
    var s = $('.sheet', l); setTimeout(function () { var f = $('.sh-scroll input,.sbox input,.fld input', l) || $('.btn.add', l) || s; f.focus({ preventScroll: true }); }, 60);
  };
  RD.shut = function (l) {
    var i = stack.indexOf(l); if (i < 0) return;
    stack.splice(i, 1); l.classList.remove('open'); if (!stack.length) doc.body.classList.remove('lock');
    if (l._from && doc.contains(l._from)) l._from.focus({ preventScroll: true });
    if (l.onshut) l.onshut();
  };
  RD.shutOthers = function () { ['search', 'saved', 'cart', 'email', 'ds'].forEach(function (id) { if (layers[id]) RD.shut(layers[id]); }); };
  function closeLayer(l) { if (l.id === 'qv') RD.closeQV(); else RD.shut(l); }
  function dragger(l) {
    var s = $('.sheet', l), g = $('.grab', l), y0 = null, dy = 0;
    g.parentNode.addEventListener('pointerdown', function (e) {
      if (e.target.closest('button') || getComputedStyle(g).display === 'none' || (l.classList.contains('dlg-d'))) return;
      y0 = e.clientY; dy = 0; s.classList.add('drag'); g.parentNode.setPointerCapture(e.pointerId);
    });
    g.parentNode.addEventListener('pointermove', function (e) { if (y0 === null) return; dy = Math.max(0, e.clientY - y0); s.style.transform = 'translateY(' + dy + 'px)'; });
    function end() { if (y0 === null) return; y0 = null; s.classList.remove('drag'); s.style.transform = ''; if (dy > 90) closeLayer(l); dy = 0; }
    g.parentNode.addEventListener('pointerup', end); g.parentNode.addEventListener('pointercancel', end);
  }
  doc.addEventListener('keydown', function (e) {
    var t = stack[stack.length - 1]; if (!t) return;
    if (e.key === 'Escape') { e.preventDefault(); closeLayer(t); return; }
    if (e.key === 'Tab') {
      var f = $$('a[href],button:not([disabled]),input,[tabindex="0"]', t).filter(function (x) { return x.offsetParent !== null; });
      if (!f.length) return; var a = f[0], z = f[f.length - 1];
      if (e.shiftKey && doc.activeElement === a) { e.preventDefault(); z.focus(); } else if (!e.shiftKey && doc.activeElement === z) { e.preventDefault(); a.focus(); }
    }
  });

  /* toast */
  var tt;
  RD.toast = function (msg, act, fn) {
    var t = $('#toast'); t.innerHTML = '<span>' + RD.esc(msg) + '</span>' + (act ? '<button type="button">' + RD.esc(act) + '</button>' : '');
    if (act) $('button', t).onclick = function () { t.classList.remove('on'); fn(); };
    t.classList.add('on'); clearTimeout(tt); tt = setTimeout(function () { t.classList.remove('on'); }, 4000);
  };

  /* email me this PC: a preview, nothing is sent */
  RD.openEmail = function (ids) {
    var l = RD.layer('email', 'top', 'fit dlg', 'Email me this PC'), list = String(ids).split(',').map(RD.any).filter(Boolean);
    $('.sh-body', l).innerHTML = '<form class="sh-scroll" novalidate>' + list.map(function (p) { return RD.row(p, '', true); }).join('') +
      '<label class="fld"><span>Your email</span><input type="email" name="e" autocomplete="email" inputmode="email" required></label><button class="btn lg block" type="submit">Email it to me</button><p class="note" role="status"></p></form>';
    var f = $('form', l);
    f.onsubmit = function (e) {
      e.preventDefault(); var i = $('input', f);
      if (!i.checkValidity()) { $('.note', f).textContent = 'Enter an email address.'; i.focus(); return; }
      f.innerHTML = '<div class="empty"><h2>Design preview: nothing was sent</h2><button class="btn lg" type="button" data-close>Done</button></div>';
    };
    RD.open(l);
  };

  /* ---------- search ---------- */
  var STOP = 'pc pcs computer computers gaming the a for with'.split(' ');
  function norm(s) { return String(s).toLowerCase().replace(/[^a-z0-9]/g, ''); }
  var CATW = { mon: 'monitor monitors screen display', kb: 'keyboard keyboards', mouse: 'mouse mice', head: 'headset headsets headphones earphones' };
  var SYN = {
    small: RD.isSmall, mini: RD.isSmall, itx: RD.isSmall, sff: RD.isSmall, compact: RD.isSmall, smallform: RD.isSmall,
    white: function (p) { return RD.kind(p) === 'gear' ? /white/i.test(p.name) : RD.isWhite(p); },
    streaming: function (p) { return RD.kind(p) === 'pc' && RD.res(p) >= 1440; }, stream: null, streamer: null
  };
  SYN.stream = SYN.streamer = SYN.streaming;
  RD.search = function (q) {
    var toks = String(q).toLowerCase().split(/\s+/).map(norm).filter(function (t) { return t && STOP.indexOf(t) < 0; });
    if (!toks.length) return String(q).trim() ? RD.pcs.slice() : [];
    return RD.items.filter(function (p) {
      var k = RD.kind(p), raw = [p.name, p.gpu || '', p.cpu || '', p.spec || '', p.cs || '', RD.label(p), k === 'gear' ? CATW[p.cat] : (k === 'ws' ? 'workstation' : 'gaming pc')].join(' '), h = norm(raw), words = ' ' + raw.toLowerCase().replace(/[^a-z0-9]+/g, ' ') + ' ';
      return toks.every(function (t) {
        if (SYN[t]) return SYN[t](p);
        if (t.length <= 2) return words.indexOf(' ' + t + ' ') > -1;
        var t2 = t.replace(/^(rtx|rx|ryzen|core)/, ''); return h.indexOf(t) > -1 || (t2.length > 1 && h.indexOf(t2) > -1);
      });
    });
  };
  var TRY = [['Small PCs', 'small'], ['White PCs', 'white'], ['RTX 5060', '5060'], ['Streaming', 'streaming']];
  RD.openSearch = function () {
    var l = RD.layer('search', 'srl', '', 'Search');
    if (!$('.sbox', l)) {
      $('.sh-top', l).style.display = 'none';
      $('.sh-body', l).innerHTML = '<div class="sh-top" style="height:60px;padding-top:8px"><form class="sbox" role="search" style="flex:1;margin:0 0 0 12px">' + RD.icon('search') + '<input type="search" placeholder="Search PCs and gear" aria-label="Search PCs and gear" autocomplete="off" enterkeyhint="search"></form><button class="ib x" type="button" data-close aria-label="Close search">' + RD.icon('x') + '</button></div><div class="sh-scroll" id="sres" aria-live="polite"></div>';
      var i = $('input', l), out = $('#sres', l);
      var draw = function () {
        var q = i.value.trim();
        if (!q) { out.innerHTML = '<div class="chips" style="margin-top:4px">' + TRY.map(function (t) { return '<button class="chip" type="button" data-try="' + t[1] + '">' + t[0] + '</button>'; }).join('') + '</div>'; return; }
        var r = RD.search(q);
        out.innerHTML = r.length ? r.slice(0, 8).map(function (p) { return RD.row(p); }).join('') + (r.length > 8 ? '<p class="note">' + r.length + ' matches. Narrow it down by typing more.</p>' : '')
          : '<p><b>Nothing for “' + RD.esc(q) + '”.</b> Try:</p><div class="chips">' + TRY.slice(0, 3).map(function (t) { return '<button class="chip" type="button" data-try="' + t[1] + '">' + t[0] + '</button>'; }).join('') + '</div>';
      };
      i.addEventListener('input', draw); $('form', l).addEventListener('submit', function (e) { e.preventDefault(); var a = $('.res', out); if (a) a.click(); });
      l.draw = draw; draw();
    }
    RD.open(l); setTimeout(function () { $('input', l).focus(); }, 80);
  };

  /* ---------- shell: header, footer, tab bar, prompts ---------- */
  var page = doc.body.dataset.page, NAV = [['gaming-pcs.html', 'Gaming PCs', 'pc', 'gaming'], ['workstations.html', 'Workstations', 'ws', 'ws'], ['accessories.html', 'Accessories', 'gear', 'acc']];
  function build() {
    doc.body.insertAdjacentHTML('afterbegin', spr);
    var ua = navigator.userAgent, inapp = /Instagram|FBAN|FBAV|; wv\)/i.test(ua) || RD.param('inapp') === '1', h = '';
    var dismissed = false; try { dismissed = sessionStorage.getItem('rd-inapp-x') === '1'; } catch (e) {}
    if (inapp && !dismissed) h += '<div class="inapp" id="inapp" role="region" aria-label="Open in browser"><span>For a faster checkout, open this page in your browser</span><button class="btn sm" type="button" data-copy>Copy link</button><button class="ib" type="button" data-inapp-x aria-label="Dismiss">' + RD.icon('x') + '</button></div>';
    h += '<header class="hd"><div class="hd-in"><a class="logo" href="index.html" aria-label="Radium PCs, home"><img data-logo src="logo/radium-lockup-dark-ink.png" alt="Radium" width="97" height="30"></a>' +
      '<nav class="nav" aria-label="Main">' + NAV.map(function (n) { return '<a href="' + n[0] + '"' + (page === n[3] ? ' aria-current="page"' : '') + '>' + n[1] + '</a>'; }).join('') + '</nav>' +
      '<button class="srch" type="button" data-search aria-label="Search">' + RD.icon('search') + '<span>Search PCs and gear</span></button>' +
      '<button class="ib" type="button" data-saved aria-label="Saved PCs">' + RD.icon('heart') + '<span class="cnt n" id="savedcnt" hidden></span></button>' +
      '<button class="ib" type="button" id="themebtn" aria-pressed="false"></button>' +
      '<button class="ib" type="button" id="cartbtn" data-cart aria-label="Cart, empty">' + RD.icon('bag') + '<span class="cnt" id="cartcnt" hidden></span></button></div></header>';
    var main = $('#main'); main.insertAdjacentHTML('beforebegin', h);
    main.insertAdjacentHTML('afterend', '<footer class="ft"><div class="wrap"><p>Design preview, orders switched off</p><p>Built and tested at 207 Hyde St, Yarraville</p></div></footer>' +
      '<nav class="tabbar" aria-label="Main">' + [['index.html', 'Home', 'home', 'home']].concat(NAV.map(function (n) { return [n[0], n[1] === 'Gaming PCs' ? 'Gaming' : n[1] === 'Workstations' ? 'Work' : 'Gear', n[2], n[3]]; })).map(function (n) { return '<a href="' + n[0] + '"' + (page === n[3] ? ' aria-current="page"' : '') + '>' + RD.icon(n[2]) + n[1] + '</a>'; }).join('') + '</nav><div class="toast" id="toast" role="status" aria-live="polite"></div>');
    RD.setTheme(themeNow(), true); RD.renderCart(); RD.syncSaved();
  }
  doc.addEventListener('click', function (e) {
    var t = e.target, c;
    if ((c = t.closest('[data-close]'))) { var l = c.closest('.layer'); if (l) { closeLayer(l); e.preventDefault(); } return; }
    if ((c = t.closest('[data-qv]'))) { if (e.metaKey || e.ctrlKey || e.shiftKey || e.button) return; e.preventDefault(); RD.openQV(c.dataset.qv); return; }
    if (t.closest('[data-search]')) { RD.openSearch(); return; }
    if ((c = t.closest('[data-try]'))) { var l2 = layers.search, i = $('input', l2); i.value = c.dataset.try; l2.draw(); i.focus(); return; }
    if (t.closest('[data-cart]')) { var cl = RD.layer('cart', 'top', 'drawer', 'Cart'); RD.renderCart(); RD.open(cl); return; }
    if (t.closest('[data-saved]')) { var sl = RD.layer('saved', 'top', 'fit dlg', 'Saved PCs'); RD.renderSaved(); RD.open(sl); return; }
    if (t.closest('#themebtn')) { RD.setTheme(themeNow() === 'dark' ? 'light' : 'dark'); return; }
    if ((c = t.closest('[data-q]'))) { var i2 = +c.dataset.q, d = +c.dataset.d; RD.cart.set(i2, d === -99 ? 0 : cart[i2].q + d); return; }
    if ((c = t.closest('[data-unsave]'))) { RD.toggleSave(c.dataset.unsave); return; }
    if ((c = t.closest('[data-email]'))) { RD.openEmail(c.dataset.email); return; }
    if ((c = t.closest('[data-save]'))) { RD.toggleSave(c.dataset.save); return; }
    if (t.closest('[data-inapp-x]')) { try { sessionStorage.setItem('rd-inapp-x', '1'); } catch (e2) {} $('#inapp').remove(); return; }
    if ((c = t.closest('[data-copy]'))) {
      var done = function () { c.textContent = 'Copied'; };
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(location.href).then(done, done); else done();
    }
  });
  doc.addEventListener('keydown', function (e) { if (e.key === '/' && !/INPUT|TEXTAREA/.test(doc.activeElement.tagName) && !stack.length) { e.preventDefault(); RD.openSearch(); } });
  RD.ready = function (fn) { if (doc.readyState === 'loading') doc.addEventListener('DOMContentLoaded', fn); else fn(); };
  RD.ready(build);
})();
