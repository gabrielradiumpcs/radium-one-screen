/* One Screen views: cards, the one-screen product view, quick view (sheet + history), details sheet, collections, home, direct product page. */
(function () {
  'use strict';
  var RD = window.RD, D = RD.D, doc = document, $ = RD.$, $$ = RD.$$, esc = RD.esc, fmt = RD.fmt;
  var G = D.google;

  /* ---------- cards ---------- */
  RD.card = function (p, o) {
    var k = RD.kind(p), sh = RD.ship(p), dl = sh.rts && k !== 'gear' ? 'Ready to ship' : 'Ships by ' + RD.dm(sh.date);
    return '<a class="card" href="pc.html?id=' + p.id + '" data-qv="' + p.id + '"><span class="ph">' + RD.pic(p, 480, { alt: '' }) + '</span><span class="nm">' + esc(RD.short(p)) + '</span>' +
      (o && o.label ? '<span class="lb">' + esc(RD.label(p)) + '</span>' : '') + '<span class="gp">' + esc(k === 'gear' ? p.spec : p.gpu) + '</span><span class="pr">' + fmt(p.price) + '</span><span class="dl' + (sh.rts && k !== 'gear' ? ' rts' : '') + '">' + dl + '</span></a>';
  };

  /* ---------- product view ---------- */
  function cpuFull(c) { return /^Ryzen/.test(c) ? 'AMD ' + c : /^Core/.test(c) ? 'Intel ' + c : c; }
  function gpuFull(g) { return /^RX/.test(g) ? 'AMD Radeon ' + g : /^RTX PRO/.test(g) ? 'NVIDIA ' + g : /^RTX/.test(g) ? 'NVIDIA GeForce ' + g : g; }
  function optRow(p, g, sel) {
    return '<div class="opt ' + g.k + '" role="group" aria-label="' + g.label + '">' + RD.icon(g.icon) + '<span class="lbl">' + g.label + '</span>' + g.opts.map(function (o) {
      return '<button class="chip" type="button" data-g="' + g.k + '" data-v="' + o.v + '" aria-pressed="' + (String(sel[g.k]) === String(o.v)) + '">' + o.t + (o.add ? ' <small>+' + fmt(o.add) + '</small>' : '') + '</button>';
    }).join('') + '</div>';
  }
  function specsHTML(p, sel) {
    var k = RD.kind(p), ws = k === 'ws', win = sel.win, rows;
    if (k === 'gear') return '<div><dt>Product</dt><dd><b>' + esc(p.name) + '</b><span>' + esc(p.spec) + '</span></dd></div>';
    rows = [
      ['Graphics card', gpuFull(p.gpu), ws ? 'Speeds up 3D, video and AI work.' : 'Draws your games. The biggest part of how smooth they feel.'],
      ['Processor', cpuFull(p.cpu), 'Runs games and everyday apps.'],
      ['Memory', p.ram + ' GB ' + p.ramType, 'Lets you keep lots of things open at once.'],
      ['Storage', sel.sto + ' TB SSD', 'Holds your games and files, and loads them fast.'],
      ['Case', p.cs, 'The box it all lives in.']
    ];
    if (p.fans) rows.push(['Cooling', p.fans + ' case fans', 'Keeps it cool and quiet.']);
    rows.push(['Windows', win === 'none' ? 'Not included' : 'Windows 11 ' + (win === 'home' ? 'Home' : 'Pro'), win === 'none' ? 'The program that runs the PC. Add it with the chips.' : 'The program that runs the PC. Installed for you.']);
    return rows.map(function (r) { return '<div><dt>' + r[0] + '</dt><dd><b>' + esc(r[1]) + '</b><span>' + r[2] + '</span></dd></div>'; }).join('');
  }
  function fpsHTML(p) {
    return '<table class="fps"><thead><tr><th scope="col">Estimated fps</th><th scope="col">1080p</th><th scope="col">1440p</th><th scope="col">4K</th></tr></thead><tbody>' +
      D.games.map(function (g) { var f = p.fps[g.k]; return '<tr><td>' + g.name + '</td><td>' + f[0] + '</td><td>' + f[1] + '</td><td>' + f[2] + '</td></tr>'; }).join('') +
      '</tbody></table><p class="note">Radium’s own estimates at High settings. Not measured on this exact PC.</p>';
  }
  function boxHTML(p) {
    var f = function (i, t) { return '<li>' + RD.icon(i) + '<span>' + t + '</span></li>'; };
    return '<h3 class="h3">Warranty</h3><ul class="facts">' + f('shield', '3-year warranty, parts and labour, extendable to 5 years') + f('truck', 'We pay shipping both ways on warranty repairs') + f('chat', 'Lifetime tech support') + '</ul>' +
      '<h3 class="h3">In the box</h3><ul class="facts">' + f('pin', 'Your PC, built and tested at 207 Hyde St, Yarraville') + (RD.kind(p) === 'pc' && D.campaign.on ? f('check', esc(D.campaign.text)) : '') + '</ul>';
  }
  function detHTML(p, sel) {
    var k = RD.kind(p), tabs = k === 'pc' ? [['specs', 'Full specs'], ['fps', 'Estimated fps'], ['box', 'Warranty']] : k === 'ws' ? [['specs', 'Full specs'], ['box', 'Warranty']] : [['specs', 'Details']];
    var h = '<div class="det">' + (tabs.length > 1 ? '<div class="tabs" role="tablist">' + tabs.map(function (t, i) { return '<button class="tab" type="button" role="tab" data-tab="' + t[0] + '" aria-selected="' + (i === 0) + '">' + t[1] + '</button>'; }).join('') + '</div>' : '');
    h += '<div class="panel" role="tabpanel" data-p="specs"><dl class="spec" data-specs>' + specsHTML(p, sel) + '</dl></div>';
    if (k === 'pc') h += '<div class="panel" role="tabpanel" data-p="fps" hidden>' + fpsHTML(p) + '</div>';
    if (k !== 'gear') h += '<div class="panel" role="tabpanel" data-p="box" hidden>' + boxHTML(p) + '</div>';
    return h + '<div class="det-foot"><button class="lnk" type="button" data-email="' + p.id + '">Email me this PC</button></div></div>';
  }
  function shipLine(p) { var d = RD.dm(RD.ship(p).date); return RD.kind(p) === 'gear' ? 'Ships by ' + d : 'Free shipping, ships by ' + d; }
  RD.pvHTML = function (p, sel) {
    var k = RD.kind(p), n = p.ph && p.ph.length ? p.ph.length : 1, i, sl = '', dots = '', th = '';
    for (i = 0; i < n; i++) {
      sl += '<div class="sl">' + RD.pic(p, 900, { i: i, eager: i === 0, alt: p.name + (n > 1 ? ', photo ' + (i + 1) + ' of ' + n : '') }) + '</div>';
      if (n > 1) { dots += '<i' + (i ? '' : ' class="on"') + '></i>'; th += '<button type="button" aria-label="Photo ' + (i + 1) + '" aria-current="' + (i === 0) + '">' + RD.pic(p, 160, { i: i, alt: '' }) + '</button>'; }
    }
    var ship = shipLine(p);
    return '<article class="pv" data-id="' + p.id + '"><div class="pv-gal"><div class="main"><div class="strip" tabindex="0" aria-label="Photos of ' + esc(p.name) + '">' + sl + '</div>' +
      (n > 1 ? '<button class="garr p" type="button" aria-label="Previous photo">' + RD.icon('left') + '</button><button class="garr n" type="button" aria-label="Next photo">' + RD.icon('right') + '</button><div class="dots">' + dots + '</div>' : '') +
      '</div>' + (n > 1 ? '<div class="thumbs">' + th + '</div>' : '') + '</div>' +
      '<div class="pv-buy"><div class="pv-head"><h1>' + esc(k === 'gear' ? RD.short(p) : p.name) + '</h1><b class="pv-price" data-price>' + fmt(RD.unit(p, sel)) + '</b></div>' +
      '<p class="pv-lab"><b>' + esc(RD.label(p)) + '</b>' + (k === 'gear' ? ', ' + esc(p.spec) : ' · ' + esc(p.gpu)) + '</p>' +
      '<p class="pv-line">' + RD.icon('truck') + '<span>' + ship + '</span></p>' +
      '<a class="pv-line" href="' + G.url + '" target="_blank" rel="noopener">' + RD.icon('star', 'fill') + '<span>' + G.rating + ' Google, ' + G.read + '</span></a>' +
      (k === 'gear' ? '' : '<div class="opts">' + RD.groups(p).map(function (g) { return optRow(p, g, sel); }).join('') + '</div>') +
      '<div class="pv-act"><button class="btn accent add" type="button" data-add>Add to cart</button><button class="btn ghost sv" type="button" data-save="' + p.id + '" aria-pressed="false" aria-label="Save">' + RD.icon('heart') + '</button></div>' +
      '<button class="det-bar" type="button" data-det aria-haspopup="dialog">Details' + RD.icon('down') + '</button>' + detHTML(p, sel) + '</div></article>';
  };
  RD.cur = null;
  RD.refresh = function () {
    var c = RD.cur; if (!c) return;
    $$('[data-price]').forEach(function (e) { e.textContent = fmt(RD.unit(c.p, c.sel)); });
    $$('[data-g]').forEach(function (b) { b.setAttribute('aria-pressed', String(c.sel[b.dataset.g]) === b.dataset.v); });
    $$('[data-specs]').forEach(function (e) { e.innerHTML = specsHTML(c.p, c.sel); });
  };
  function bindGal(r) {
    var st = $('.strip', r); if (!st) return;
    var ds = $$('.dots i', r), th = $$('.thumbs button', r), idx = function () { return Math.round(st.scrollLeft / st.clientWidth); };
    st.addEventListener('scroll', function () { var i = idx(); ds.forEach(function (d, j) { d.classList.toggle('on', j === i); }); th.forEach(function (t, j) { t.setAttribute('aria-current', j === i); }); }, { passive: true });
    th.forEach(function (t, j) { t.onclick = function () { st.scrollTo({ left: j * st.clientWidth, behavior: 'smooth' }); }; });
    var pv = $('.garr.p', r), nx = $('.garr.n', r);
    if (pv) { pv.onclick = function () { st.scrollBy({ left: -st.clientWidth, behavior: 'smooth' }); }; nx.onclick = function () { st.scrollBy({ left: st.clientWidth, behavior: 'smooth' }); }; }
  }
  function mount(host, p) {
    RD.cur = { p: p, sel: RD.defaults(p) };
    host.innerHTML = RD.pvHTML(p, RD.cur.sel); bindGal(host); RD.syncSaved();
  }
  doc.addEventListener('click', function (e) {
    var t = e.target, c;
    if ((c = t.closest('[data-g]'))) { RD.cur.sel[c.dataset.g] = c.dataset.v === '1' || c.dataset.v === '2' || c.dataset.v === '4' ? +c.dataset.v : c.dataset.v; RD.refresh(); return; }
    if ((c = t.closest('[data-add]'))) {
      var ap = c.dataset.add ? RD.any(c.dataset.add) : RD.cur.p;
      RD.cart.add(ap.id, JSON.parse(JSON.stringify(c.dataset.add ? RD.defaults(ap) : RD.cur.sel)));
      var l = RD.layer('cart', 'top', 'drawer', 'Cart'); RD.renderCart(); RD.open(l); return;
    }
    if (t.closest('[data-det]')) {
      var d = RD.layer('ds', 'top', 'tall', 'Details'); $('.sh-body', d).innerHTML = detHTML(RD.cur.p, RD.cur.sel); RD.open(d); return;
    }
    if ((c = t.closest('[data-tab]'))) {
      var det = c.closest('.det'); $$('[data-tab]', det).forEach(function (b) { b.setAttribute('aria-selected', b === c); });
      $$('[data-p]', det).forEach(function (pn) { pn.hidden = pn.dataset.p !== c.dataset.tab; });
    }
  });

  /* ---------- quick view: a full-height sheet over the current page; the URL updates so Back closes it ---------- */
  var baseTitle = doc.title;
  RD.openQV = function (id, noPush) {
    var p = RD.any(id); if (!p) return;
    RD.shutOthers();
    var l = RD.layer('qv', 'qv', '', 'Product'), body = $('.sh-body', l);
    mount(body, p); $('.pv', l).scrollTop = 0;
    var open = l.classList.contains('open');
    if (!noPush) { var st = { qv: id }, u = 'pc.html?id=' + id; if (history.state && history.state.qv) history.replaceState(st, '', u); else history.pushState(st, '', u); }
    doc.title = p.name + ' | Radium PCs design preview';
    if (!open) RD.open(l);
  };
  RD.closeQV = function () {
    var l = $('#qv'); if (!l) return;
    if (history.state && history.state.qv) history.back(); else { RD.shut(l); doc.title = baseTitle; }
  };
  window.addEventListener('popstate', function (e) {
    var l = $('#qv'), s = e.state;
    if (s && s.qv) { RD.openQV(s.qv, true); return; }
    if (l && l.classList.contains('open')) { RD.shutOthers(); RD.shut(l); doc.title = baseTitle; }
  });

  /* ---------- collections: instant filters, state in the URL, no animation ---------- */
  function collection(host, cfg) {
    var q = new URLSearchParams(location.search), st = {};
    cfg.groups.forEach(function (g) { var v = q.get(g.k); st[g.k] = g.opts.some(function (o) { return o.v === v; }) ? v : ''; });
    host.innerHTML = '<div class="ph1"><h1>' + cfg.title + '</h1></div><div class="fbar" role="group" aria-label="Filters">' +
      cfg.groups.map(function (g) { return '<div class="fg" role="group" aria-label="' + (g.label || 'Delivery') + '">' + g.opts.map(function (o) { return '<button class="chip" type="button" data-f="' + g.k + '" data-v="' + o.v + '" aria-pressed="false">' + o.l + '</button>'; }).join('') + '</div>'; }).join('') +
      '</div><div class="fmeta"><span data-count aria-live="polite"></span><button class="lnk" type="button" data-clear hidden>Clear all</button></div><div class="sec" style="padding-top:16px"><div class="grid" id="res"></div></div>';
    function draw() {
      var list = cfg.items.filter(function (p) { return cfg.groups.every(function (g) { var v = st[g.k]; if (!v) return true; return g.opts.filter(function (o) { return o.v === v; })[0].f(p); }); });
      var any = cfg.groups.some(function (g) { return st[g.k]; }), qs = new URLSearchParams();
      cfg.groups.forEach(function (g) { if (st[g.k]) qs.set(g.k, st[g.k]); });
      history.replaceState(history.state, '', location.pathname + (qs.toString() ? '?' + qs : ''));
      $$('[data-f]', host).forEach(function (b) { b.setAttribute('aria-pressed', st[b.dataset.f] === b.dataset.v); });
      $('[data-count]', host).textContent = list.length + ' ' + (list.length === 1 ? cfg.one : cfg.many);
      $('[data-clear]', host).hidden = !any;
      $('#res', host).innerHTML = list.length ? list.map(function (p) { return RD.card(p, { label: cfg.label }); }).join('') : '<div class="empty" style="grid-column:1/-1"><h2>Nothing matches</h2><button class="btn lg" type="button" data-clear>Clear all</button></div>';
    }
    host.addEventListener('click', function (e) {
      var c = e.target.closest('[data-f]');
      if (c) { st[c.dataset.f] = st[c.dataset.f] === c.dataset.v ? '' : c.dataset.v; draw(); return; }
      if (e.target.closest('[data-clear]')) { cfg.groups.forEach(function (g) { st[g.k] = ''; }); draw(); }
    });
    draw();
  }
  function budget(a, b) { return [{ v: 'lo', l: 'Under ' + fmt(a), f: function (p) { return p.price < a; } }, { v: 'mid', l: fmt(a) + ' to ' + fmt(b), f: function (p) { return p.price >= a && p.price <= b; } }, { v: 'hi', l: fmt(b) + ' and up', f: function (p) { return p.price > b; } }]; }
  function byPrice(a, b) { return a.price - b.price; }

  /* ---------- pages ---------- */
  var page = doc.body.dataset.page, main = $('#main');
  function secH(t, href, n) { return '<div class="sec-h"><h2>' + t + '</h2><a href="' + href + '">See all' + (n ? ' ' + n : '') + '</a></div>'; }
  function home() {
    /* the first screen is one PC's buy box: photo, name, label and GPU, price, ship date, Google rating, Add to cart */
    var p = RD.any('talos-core') || RD.pcs[0], u = 'pc.html?id=' + p.id;
    var h = '<div class="wrap"><section class="hero" aria-label="' + esc(p.name) + '"><h1 class="sr">Radium PCs</h1>' +
      '<a class="hero-ph" href="' + u + '" data-qv="' + p.id + '">' + RD.pic(p, 900, { eager: true }) + '</a>' +
      '<div class="cta"><div class="pv-head"><h2><a href="' + u + '" data-qv="' + p.id + '">' + esc(p.name) + '</a></h2><b class="pv-price">' + fmt(p.price) + '</b></div>' +
      '<p class="pv-lab"><b>' + esc(RD.label(p)) + '</b> · ' + esc(p.gpu) + '</p>' +
      '<p class="pv-line">' + RD.icon('truck') + '<span>' + shipLine(p) + '</span></p>' +
      '<a class="pv-line" href="' + G.url + '" target="_blank" rel="noopener">' + RD.icon('star', 'fill') + '<span>' + G.rating + ' Google, ' + G.read + '</span></a>' +
      '<button class="btn accent lg block" type="button" data-add="' + p.id + '">Add to cart</button></div></section>';
    [[1080, 'Smooth 1080p gaming'], [1440, 'Smooth 1440p gaming'], [2160, '4K gaming']].forEach(function (g) {
      var l = RD.pcs.filter(function (p) { return RD.res(p) === g[0]; }).sort(byPrice);
      h += '<section class="sec">' + secH(g[1], 'gaming-pcs.html?screen=' + g[0], l.length) + '<div class="grid">' + l.slice(0, 4).map(function (p) { return RD.card(p); }).join('') + '</div></section>';
    });
    h += '<section class="sec">' + secH('Workstations', 'workstations.html', RD.wss.length) + '<div class="hrow ws">' + RD.wss.slice().sort(byPrice).slice(0, 8).map(function (p) { return RD.card(p, { label: true }); }).join('') + '</div></section>';
    h += '<section class="sec">' + secH('Accessories', 'accessories.html') + '<div class="hrow">' + D.gearCats.map(function (c) {
      var l = D.gear.filter(function (x) { return x.cat === c[0]; }).sort(byPrice);
      return '<a class="cat" href="accessories.html?cat=' + c[0] + '"><span class="ph">' + RD.pic(l[Math.min(2, l.length - 1)], 480, { alt: '' }) + '</span><b>' + c[1] + '</b><small>From ' + fmt(l[0].price) + '</small></a>';
    }).join('') + '</div></section></div>';
    main.innerHTML = h;
  }
  function gaming() {
    main.innerHTML = '<div class="wrap" id="col"></div>';
    collection($('#col'), { title: 'Gaming PCs', items: RD.pcs.slice().sort(byPrice), label: true, one: 'gaming PC', many: 'gaming PCs', groups: [
      { k: 'budget', label: 'Budget', opts: budget(1500, 2500) },
      { k: 'screen', label: 'Screen', opts: [[1080, '1080p'], [1440, '1440p'], [2160, '4K']].map(function (r) { return { v: String(r[0]), l: r[1], f: function (p) { return RD.res(p) === r[0]; } }; }) },
      { k: 'rts', opts: [{ v: '1', l: 'Ready to ship', f: function (p) { return p.ship === 'rts'; } }] }] });
  }
  function works() {
    main.innerHTML = '<div class="wrap" id="col"></div>';
    collection($('#col'), { title: 'Workstations', items: RD.wss.slice().sort(byPrice), label: true, one: 'workstation', many: 'workstations', groups: [
      { k: 'use', label: 'For', opts: Object.keys(RD.useName).map(function (u) { return { v: u, l: RD.useName[u].replace(' work', '').replace('Video editing and 3D', 'Video and 3D'), f: function (p) { return p.use === u; } }; }) },
      { k: 'budget', label: 'Budget', opts: budget(3500, 5500) }] });
  }
  function acc() {
    main.innerHTML = '<div class="wrap" id="col"></div>';
    collection($('#col'), { title: 'Accessories', items: D.gear.slice().sort(byPrice), label: false, one: 'item', many: 'items', groups: [
      { k: 'cat', label: 'Type', opts: D.gearCats.map(function (c) { return { v: c[0], l: c[1], f: function (p) { return p.cat === c[0]; } }; }) },
      { k: 'budget', label: 'Budget', opts: budget(100, 250) }] });
  }
  function pcpage() {
    var p = RD.any(RD.param('id'));
    if (!p) { main.innerHTML = '<div class="miss"><h1>We couldn’t find that product</h1><a class="btn lg" href="gaming-pcs.html">Shop gaming PCs</a></div>'; return; }
    main.innerHTML = '<div class="pcpage"></div>'; mount($('.pcpage', main), p);
    var back = { pc: ['gaming-pcs.html', 'Gaming PCs'], ws: ['workstations.html', 'Workstations'], gear: ['accessories.html', 'Accessories'] }[RD.kind(p)];
    $('.pv-gal', main).insertAdjacentHTML('afterbegin', '<a class="back" href="' + back[0] + '">' + RD.icon('left', 'sm') + back[1] + '</a>');
    doc.title = p.name + ' | Radium PCs design preview';
  }
  function checkout() {
    main.innerHTML = '<div class="wrap"><div class="miss"><h1>Design preview, orders switched off</h1><p class="mut">Nothing was charged or sent.</p><a class="btn lg" href="index.html">Back to the shop</a></div></div>';
  }
  RD.ready(function () { ({ home: home, gaming: gaming, ws: works, acc: acc, pc: pcpage, checkout: checkout })[page](); });
})();
