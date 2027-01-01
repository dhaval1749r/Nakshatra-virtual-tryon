(function () {
  'use strict';
  var P = window.PRODUCTS || [];
  var $ = function (s) { return document.querySelector(s); };
  var esc = function (s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
  var byId = {}; P.forEach(function (p) { byId[p.id] = p; });

  /* ---------- shop page ---------- */
  var ST = window.NAKSHATRA_STORE || {};
  var CATORDER = ['Sets', 'Rings', 'Earrings', 'Bracelets', 'Kadas', 'Chains', 'Necklaces'];
  var ALL = (window.CATALOG || []).map(function (x) {
    return { id: x.id, tier: x.tier, cat: x.cat, code: x.code, img: x.img, name: x.tier === 'ultra' ? 'Signature ' + x.code : x.code };
  });
  ALL.forEach(function (x, i) { x.ord = i; });
  ALL.forEach(function (x) { if (byId[x.id] || (window.TRYON && window.TRYON[x.id])) x.tryon = x.id; });
  var catItem = {}; ALL.forEach(function (x) { catItem[x.id] = x; });
  var PICKCATS = ['Rings', 'Earrings', 'Bracelets', 'Kadas', 'Chains', 'Necklaces', 'Sets'];
  var TRYITEMS = ALL.filter(function (x) { return x.tryon; }).sort(function (p, q) { return PICKCATS.indexOf(p.cat) - PICKCATS.indexOf(q.cat) || p.ord - q.ord; });
  var rank = function (x) { return (x.tier === 'ultra' ? 0 : x.tryon ? 1 : 2); };
  var SHOP = ALL.slice().sort(function (a, b) { return rank(a) - rank(b) || CATORDER.indexOf(a.cat) - CATORDER.indexOf(b.cat) || a.ord - b.ord; });
  function waLink(x) { return 'https://wa.me/' + (ST.whatsapp || '') + '?text=' + encodeURIComponent('Hello Nakshatra Jewellers, I want to order: ' + x.name + ' (' + x.cat + '). Please share the price and availability.'); }
  function cardHtml(x) {
    var tryb = x.tryon ? '<button class="tryb" type="button" data-try="' + x.tryon + '">✦ Try-On</button>' : '';
    var sig = x.tier === 'ultra' ? '<span class="sigb">✦ Signature</span>' : '';
    return '<article class="card' + (x.tier === 'ultra' ? ' sig' : '') + '"><div class="ph"><button type="button" class="phb" data-open="' + x.id + '" aria-label="View ' + esc(x.name) + '"><img src="' + esc(x.img) + '" alt="' + esc(x.name) + '" loading="lazy"></button>' + sig + tryb + '</div>' +
      '<div class="body"><h3>' + esc(x.name) + '</h3><p class="meta">' + esc(x.cat === 'Sets' ? 'Necklace set' : x.cat) + '</p>' +
      '<div class="row"><a class="ord" href="' + esc(waLink(x)) + '" target="_blank" rel="noopener">Order</a><button class="ask" type="button" data-open="' + x.id + '">View</button></div></div></article>';
  }
  function chipsHtml(list, cur, key) { return list.map(function (c) { return '<button type="button" data-' + key + '="' + esc(c) + '" aria-pressed="' + (c === cur) + '">' + esc(c === 'Sets' ? 'Sets' : c) + '</button>'; }).join(''); }
  var CHIPS = ['All', 'Sets', 'Rings', 'Earrings', 'Bracelets', 'Kadas', 'Chains', 'Necklaces', '✦ Try-on'];
  function itemsFor(cat) { return SHOP.filter(function (x) { return cat === 'All' || (cat === '✦ Try-on' ? !!x.tryon : x.cat === cat); }); }

  var cCat = 'All', ROWMAX = 12;
  function renderRow() {
    var list = itemsFor(cCat);
    $('#cFilters').innerHTML = chipsHtml(CHIPS, cCat, 'rowcat');
    $('#cTrack').innerHTML = list.slice(0, ROWMAX).map(cardHtml).join('') + '<button type="button" class="card seeall" data-col="1"><span>See all</span><b>' + list.length + '</b><small>pieces →</small></button>';
    $('#cTrack').scrollLeft = 0;
  }
  renderRow();
  $('#cFilters').addEventListener('click', function (e) { var b = e.target.closest('[data-rowcat]'); if (b) { cCat = b.dataset.rowcat; renderRow(); } });

  var colCat = 'All', colShown = 12;
  function renderCol() {
    var list = itemsFor(colCat);
    $('#colTitle').textContent = 'The collection';
    $('#colSub').textContent = list.length + ' pieces';
    $('#colFilters').innerHTML = chipsHtml(CHIPS, colCat, 'colcat');
    $('#colGrid').innerHTML = list.slice(0, colShown).map(cardHtml).join('');
    $('#colMore').hidden = list.length <= colShown; $('#colMore').textContent = 'Show more (' + (list.length - colShown) + ' more)';
  }
  function openCol() { colCat = cCat; colShown = 12; renderCol(); $('#colWrap').hidden = false; $('#colWrap').scrollTop = 0; document.body.classList.add('lock'); }
  function closeCol() { $('#colWrap').hidden = true; if ($('#studioWrap').hidden && $('#pmodal').hidden) document.body.classList.remove('lock'); }
  $('#colClose').onclick = closeCol;
  $('#colFilters').addEventListener('click', function (e) { var b = e.target.closest('[data-colcat]'); if (b) { colCat = b.dataset.colcat; colShown = 12; renderCol(); } });
  $('#colMore').onclick = function () { colShown += 12; renderCol(); };
  addEventListener('keydown', function (e) { if (e.key === 'Escape' && !$('#colWrap').hidden && $('#pmodal').hidden && $('#studioWrap').hidden && $('#chat').hidden) closeCol(); });
  document.addEventListener('click', function (e) { var c = e.target.closest('[data-col]'); if (c) openCol(); });

  /* piece detail */
  var curPiece = null;
  function openPiece(id) {
    var x = catItem[id]; if (!x) return; curPiece = x;
    $('#pmImg').src = x.img; $('#pmImg').alt = x.name; $('#pmTier').textContent = x.tier === 'ultra' ? '✦ Signature set' : (x.tryon ? '✦ Try-on ready' : 'Jewellery'); $('#pmTitle').textContent = x.name;
    $('#pmMeta').textContent = x.cat + (x.desc ? ' · ' + x.desc : '');
    $('#pmWa').href = waLink(x); $('#pmCall').href = 'tel:' + (ST.phoneTel || ''); $('#pmTry').hidden = !x.tryon;
    $('#pmodal').hidden = false; document.body.classList.add('lock');
  }
  function closePiece() { $('#pmodal').hidden = true; if ($('#studioWrap').hidden && $('#colWrap').hidden) document.body.classList.remove('lock'); }
  $('#pmClose').onclick = closePiece;
  $('#pmodal').addEventListener('click', function (e) { if (e.target === this) closePiece(); });
  $('#pmTry').onclick = function () { if (curPiece && curPiece.tryon) { closePiece(); openStudio(); choose(curPiece.tryon); } };
  document.addEventListener('click', function (e) {
    var o = e.target.closest('[data-open]'), t = e.target.closest('[data-try]');
    if (t) { openStudio(); choose(t.dataset.try); } else if (o) openPiece(o.dataset.open);
  });
  addEventListener('keydown', function (e) { if (e.key === 'Escape' && !$('#pmodal').hidden) closePiece(); });

  $('#showcase').innerHTML = ['Rings', 'Earrings', 'Bracelets', 'Chains', 'Necklaces', 'Sets'].map(function (c) { var x = TRYITEMS.filter(function (t) { return t.cat === c; })[0]; return x ? '<div style="background-image:url(' + esc(x.img) + ')"></div>' : ''; }).join('');
  $('#kinds').addEventListener('click', function (e) { var b = e.target.closest('[data-kind]'); if (!b) return; var f = TRYITEMS.filter(function (t) { return t.cat === b.dataset.kind; })[0]; openStudio(); if (f) choose(f.id); });
  $('#stAddr').textContent = ST.address || ''; $('#stHours').textContent = ST.hours || ''; $('#stPhone').textContent = ST.phoneShow || '';
  $('#stCall').href = 'tel:' + (ST.phoneTel || '');
  $('#stWa').href = 'https://wa.me/' + (ST.whatsapp || '') + '?text=' + encodeURIComponent('Hello Nakshatra Jewellers, I would like to order / visit the shop.');
  $('#stDir').href = 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(ST.mapQuery || ST.address || '');

  /* menu, studio overlay */
  $('#menuBtn').onclick = function () { var m = $('#menu'); m.hidden = !m.hidden; this.setAttribute('aria-expanded', String(!m.hidden)); };
  $('#menu').addEventListener('click', function (e) { if (e.target.closest('a')) { $('#menu').hidden = true; $('#menuBtn').setAttribute('aria-expanded', 'false'); } });
  function openStudio() { $('#colWrap').hidden = true; $('#studioWrap').hidden = false; document.body.classList.add('lock'); $('#studioWrap').scrollTop = 0; draw(); if (typeof saveState === 'function') saveState(); }
  function closeStudio() { SS.set('nj_state', '{}'); $('#studioWrap').hidden = true; if ($('#pmodal').hidden && $('#colWrap').hidden) document.body.classList.remove('lock'); }
  document.querySelectorAll('[data-open-studio]').forEach(function (b) { b.addEventListener('click', openStudio); });
  document.querySelectorAll('[data-open-chat]').forEach(function (b) { b.addEventListener('click', function () { openChat(); }); });
  $('#studioClose').onclick = closeStudio;
  addEventListener('keydown', function (e) { if (e.key === 'Escape' && !$('#studioWrap').hidden && $('#chat').hidden) closeStudio(); });

  /* ---------- try-on ---------- */
  var CFG = window.NAKSHATRA_TRYON || {};
  var SPACE = CFG.space || '', API = String(CFG.api || '').trim().replace(/\/+$/, '');
  var GRADIO = 'https://cdn.jsdelivr.net/npm/@gradio/client@1.19.1/+esm';
  (function () { var w = document.getElementById('aiOptWrap'); if (w && (SPACE || API || CFG.geminiKey) && !CFG.puter && CFG.useAI !== true) w.hidden = false; })();   // customers can tick the photoreal option
  var cv = $('#cv'), ctx = cv.getContext('2d'), statusEl = $('#status');
  var sel = P[0] || {}, selId = '', selKind = 'ring', overlay = null, photo = null, photoBlob = null, W = 800, H = 600;
  var hand = null, ppm = 0, ring = { x: 0, y: 0, heading: 0 }, placed = false, manual = false;
  var generating = false, openUrl = null;
  var cuts = {};
  P.forEach(function (p) { var i = new Image(); i.onload = draw; i.src = p.cut; cuts[p.id] = i; });
  var RING_FINGER = 13, FINGER_MM = 16;   // MediaPipe landmark of the ring finger knuckle; typical ring finger width in mm

  function setStatus(t, err) { statusEl.textContent = t; statusEl.classList.toggle('err', !!err); }
  function setBusy(on, text) { $('#busy').hidden = !on; if (text) $('#busyTxt').textContent = text; }

  var HINT = {
    ring: 'A clear photo of the back of your hand, fingers visible, in good light.',
    earring: 'A photo of your face looking at the camera, with your ears visible (hair tucked back).',
    set: 'A photo of your face and neck, shoulders visible. Hair behind the shoulders gives the best result.',
    bracelet: 'A photo of your hand and wrist, back of the hand towards the camera.',
    chain: 'A photo of your face and neck, looking at the camera, collarbones visible. Hair behind the shoulders.',
    necklace: 'A photo of your face and neck, shoulders visible. Hair behind the shoulders gives the best result.'
  };
  var pickCat = 'Rings';
  function kindOf(id) { return byId[id] ? 'ring' : ((window.TRYON && window.TRYON[id]) ? window.TRYON[id].kind : ''); }
  function renderPicks() {
    var cats = PICKCATS.filter(function (c) { return TRYITEMS.some(function (x) { return x.cat === c; }); });
    $('#pickTabs').innerHTML = cats.map(function (c) { return '<button type="button" data-ptab="' + c + '" aria-pressed="' + (c === pickCat) + '">' + (c === 'Sets' ? 'Necklace sets' : c) + '</button>'; }).join('');
    $('#picks').innerHTML = TRYITEMS.filter(function (x) { return x.cat === pickCat; }).map(function (x) {
      return '<button class="pick" type="button" data-id="' + x.id + '" aria-pressed="' + (x.id === selId) + '"><img src="' + esc(x.img) + '" alt="">' + esc(x.code) + '</button>';
    }).join('');
  }
  $('#pickTabs').addEventListener('click', function (e) { var b = e.target.closest('[data-ptab]'); if (b) { pickCat = b.dataset.ptab; renderPicks(); } });
  function choose(id) {
    var k = kindOf(id); if (!k) return;
    selId = id; selKind = k; if (k === 'ring') sel = byId[id];
    var it = catItem[id]; if (it) pickCat = it.cat;
    renderPicks();
    $('#photoHint').textContent = HINT[k];
    overlay = null; placed = false; manual = false; openUrl = null;
    $('#generate').textContent = '✦ Generate try-on';
    if (photo) { draw(); setStatus((it ? it.name : 'Piece') + ' selected. Press Generate try-on.'); $('#stepGo').hidden = false; }
    else setStatus((it ? it.name : 'Piece') + ' selected. Now add your photo.');
    saveState();
  }
  $('#picks').addEventListener('click', function (e) { var b = e.target.closest('.pick'); if (b) choose(b.dataset.id); });
  renderPicks();

  /* the colour of the metal in the ring photo (its rim), so the band we add matches the ring */
  var metalCache = {};
  function metalOf(id) {
    if (metalCache[id]) return metalCache[id];
    var img = cuts[id], res = [205, 200, 198];
    try {
      var cw = 96, ch = Math.round(96 * img.naturalHeight / img.naturalWidth), cc = document.createElement('canvas'); cc.width = cw; cc.height = ch;
      var g = cc.getContext('2d'); g.drawImage(img, 0, 0, cw, ch); var d = g.getImageData(0, 0, cw, ch).data, n = 0, r = 0, gg = 0, b = 0;
      for (var y = 3; y < ch - 3; y++) for (var x = 3; x < cw - 3; x++) {
        var i = (y * cw + x) * 4; if (d[i + 3] < 230) continue;
        var edge = d[((y - 3) * cw + x) * 4 + 3] < 40 || d[((y + 3) * cw + x) * 4 + 3] < 40 || d[(y * cw + x - 3) * 4 + 3] < 40 || d[(y * cw + x + 3) * 4 + 3] < 40;
        var lum = 0.299 * d[i] + 0.587 * d[i + 1] + 0.114 * d[i + 2], mx = Math.max(d[i], d[i + 1], d[i + 2]), mn = Math.min(d[i], d[i + 1], d[i + 2]);
        if (edge && lum > 130 && (mx - mn) < 70) { r += d[i]; gg += d[i + 1]; b += d[i + 2]; n++; }
      }
      if (n > 20) res = [r / n, gg / n, b / n];
    } catch (err) { /* keep the default silver */ }
    return (metalCache[id] = res);
  }

  var wmOn = false;
  function draw() { drawBase(); if (photo && wmOn) watermark(); }
  function watermark() {
    var f = Math.max(13, Math.round(Math.min(W, H) * 0.03)), pad = Math.round(f * 0.7);
    ctx.save(); ctx.font = '600 ' + f + 'px Cinzel, Georgia, serif'; ctx.textBaseline = 'middle';
    var t = 'NAKSHATRA JEWELLERS', tw = ctx.measureText(t).width, r = f * 0.95, bw = r * 2 + f * 0.6 + tw + f * 0.9, bh = r * 2 + f * 0.3, x = W - pad - bw, y = H - pad - bh;
    ctx.globalAlpha = 0.82; ctx.fillStyle = 'rgba(18,10,5,.62)'; ctx.beginPath(); if (ctx.roundRect) ctx.roundRect(x, y, bw, bh, bh / 2); else ctx.rect(x, y, bw, bh); ctx.fill();
    ctx.globalAlpha = 0.95; ctx.strokeStyle = '#e6c968'; ctx.lineWidth = Math.max(1, f * 0.07); ctx.beginPath(); ctx.arc(x + f * 0.15 + r, y + bh / 2, r, 0, 7); ctx.stroke();
    ctx.fillStyle = '#e6c968'; ctx.textAlign = 'center'; ctx.font = '700 ' + Math.round(f * 0.78) + 'px Cinzel, Georgia, serif'; ctx.fillText('NJ', x + f * 0.15 + r, y + bh / 2 + 1);
    ctx.textAlign = 'left'; ctx.font = '600 ' + f + 'px Cinzel, Georgia, serif'; ctx.fillStyle = '#f6e7bd'; ctx.fillText(t, x + f * 0.15 + r * 2 + f * 0.5, y + bh / 2 + 1);
    ctx.restore();
  }
  var meshAlb = {}, ring3dLoading = false;
  var spriteCache = {};
function spriteOf(u) { var e = spriteCache[u]; if (!e) { e = spriteCache[u] = new Image(); e.onload = function () { try { draw(); } catch (x) {} }; e.src = u; } return e.complete && e.naturalWidth ? e : null; }
function meshAlbedo(p) {                                                                                      // the ring photo laid over plain silver, so the parts of the 3D band the photo does not cover are metal too
    if (meshAlb[p.id]) return meshAlb[p.id];
    var im = cuts[p.id], a = document.createElement('canvas'); a.width = im.naturalWidth; a.height = im.naturalHeight;
    var x = a.getContext('2d'); if (!p.cut3) { var ag = x.createLinearGradient(0, 0, 0, a.height); ag.addColorStop(0, '#e4e6ea'); ag.addColorStop(0.35, '#c3c7ce'); ag.addColorStop(0.7, '#9da2ab'); ag.addColorStop(1, '#7d828b'); x.fillStyle = ag; x.fillRect(0, 0, a.width, a.height); } x.filter = 'contrast(' + (p.aCon || 1) + ') brightness(' + (p.aBri || 1) + ')'; x.drawImage(im, 0, 0);
    if (p.sharpen) try {                                                                                      // unsharp mask on the stone face so every diamond keeps its facets and its setting
      var id = x.getImageData(0, 0, a.width, a.height), d = id.data, W = a.width, H = a.height, src = new Uint8ClampedArray(d), k = p.sharpen;
      for (var yy = 1; yy < H - 1; yy++) for (var xx = 1; xx < W - 1; xx++) { var o = (yy * W + xx) * 4;
        for (var c = 0; c < 3; c++) { var v = src[o + c] * (1 + 4 * k) - k * (src[o + c - 4] + src[o + c + 4] + src[o + c - W * 4] + src[o + c + W * 4]); d[o + c] = v < 0 ? 0 : v > 255 ? 255 : v; } }
      x.putImageData(id, 0, 0);
    } catch (e0) { /* keep the unsharpened face */ }
    var rm = document.createElement('canvas'); rm.width = a.width; rm.height = a.height; var rx = rm.getContext('2d');            // roughness map: satin (matte) shoulders and shank, polished rim, crisp stone face
    var sat = Math.round(255 * (p.satin || 0.55)); rx.fillStyle = 'rgb(' + sat + ',' + sat + ',' + sat + ')'; rx.fillRect(0, 0, rm.width, rm.height);
    var tm = document.createElement('canvas'); tm.width = a.width; tm.height = a.height; var tx = tm.getContext('2d'); tx.drawImage(im, 0, 0); tx.globalCompositeOperation = 'source-in';
    var fv = Math.round(255 * p.rough); tx.fillStyle = 'rgb(' + fv + ',' + fv + ',' + fv + ')'; tx.fillRect(0, 0, tm.width, tm.height); rx.drawImage(tm, 0, 0);
    a._rough = rm;
    return (meshAlb[p.id] = a);
  }
  function drawBase() {
    ctx.clearRect(0, 0, cv.width, cv.height);
    if (!photo) {
      ctx.fillStyle = '#f7f5f0'; ctx.fillRect(0, 0, cv.width, cv.height);
      ctx.fillStyle = '#666'; ctx.font = '22px system-ui, sans-serif'; ctx.textAlign = 'center';
      ctx.fillText('Your photo will appear here', cv.width / 2, cv.height / 2);
      return;
    }
    ctx.drawImage(photo, 0, 0, W, H);
    if (overlay) { overlay.draw(ctx); return; }
    if (sel.mesh && !window.NJ_RING3D && !ring3dLoading) { ring3dLoading = true; loadScript('vendor/ring3d.js').then(draw, function () { /* no 3D: the photo ring is used */ }); }
    var img = cuts[sel.id];
    if (selKind !== 'ring' || !placed || !img || !img.complete) return;
    var mm = ppm || W * 0.0095, lean = 0;
    var hd = ring.heading + lean, rad = hd * Math.PI / 180, ux = Math.sin(rad), uy = -Math.cos(rad);   // direction along the finger, towards the tip
    cv.dataset.lean = lean.toFixed(1);
    var rx = ring.x, ry = ring.y, ed = ppm ? ringEdges(ring.x, ring.y, hd, FINGER_MM * mm * 0.5 * 0.98 * 2) : null;
    if (ed) { rx += Math.cos(rad) * ed.c; ry += Math.sin(rad) * ed.c; mm = ed.w / (FINGER_MM * 0.98); }   // the finger's own edges at this very spot: centre the ring between them and make it exactly as wide as the finger
    cv.dataset.ed = ed ? ed.c.toFixed(1) + '/' + ed.w.toFixed(1) : 'none';
    var wmm = Math.min(sel.widthMm * 0.95, FINGER_MM * (sel.cap || 1.06)), s = wmm * mm / sel.cw;   // never wider than the finger it wraps
    var sk = skinAround(ring.x, ring.y, ux, uy, FINGER_MM * mm * 0.9);                // skin colour and light of this photo
    cv.setAttribute('data-ring', [Math.round(ring.x), Math.round(ring.y), Math.round(ring.heading), (FINGER_MM * mm).toFixed(1)].join(','));   // x, y, rotation, finger width in pixels
    ctx.save();
    ctx.translate(rx, ry);
    ctx.rotate(rad);
    if (sel.dy) ctx.translate(0, sel.dy * mm);                                                                   // per-ring nudge along the finger (mm): where this ring's body really sits
    contactShadow(mm, s, sel);
    if (!sel.noband) { ctx.save(); ctx.translate(0, sel.widthMm * (sel.ch / sel.cw) * mm * (sel.plate ? 0.2 : 0.1)); drawBand(mm, sk, metalOf(sel.id), sel.pave, sel.plate ? { w: 2.1, e: 0.1, t: 0.3, b: 0.95, hi: 1 } : null); ctx.restore(); }       // the band leaves the stone a little below its middle
    ctx.rotate((sel.rot || 0) * Math.PI / 180);          // some ring photos are slightly tilted: straighten the stone along the finger
    // the ring photo, matched to the light and skin colour of the customer's photo
    var pwi = Math.max(2, Math.round(sel.cw * s)), ph = Math.max(2, Math.round(sel.ch * s)), P = sel.over ? Math.round(pwi * sel.over) : 0, pw = pwi + 2 * P;   // P: room each side for the band's own thickness, which stands out past the finger's edge
    var spr = sel.sprite ? spriteOf(sel.sprite) : null, useMesh = !!(spr || (sel.mesh && window.NJ_RING3D)), T, cT, drop, pad, wc, wx, chh, mx0, mx1;
    if (spr) {                                                                                                  // the ring as photographed ON a finger: its own wrap, shoulders and thickness, scaled to this finger
      var hwm2 = FINGER_MM * 0.98 / 2 + 3.4, hhm2 = 7; pw = Math.round(hwm2 * 2 * mm); ph = Math.round(hhm2 * 2 * mm); pad = 0; T = 1; cT = 1; drop = 0;
      wc = document.createElement('canvas'); wc.width = pw; wc.height = ph; wx = wc.getContext('2d'); wx.imageSmoothingQuality = 'high';
      var sw = FINGER_MM * mm * (sel.spriteW || 1.12), sh = sw * spr.naturalHeight / spr.naturalWidth, cur = spr;
      while (cur.width > sw * 2.2) { var hc = document.createElement('canvas'); hc.width = Math.round(cur.width / 2); hc.height = Math.round(cur.height / 2); var hx = hc.getContext('2d'); hx.imageSmoothingQuality = 'high'; hx.drawImage(cur, 0, 0, hc.width, hc.height); cur = hc; }
      var bx0 = pw / 2 - sw * 0.43, bx1 = pw / 2 + sw * 0.43, by0 = ph / 2 + sh / 2 + (sel.spriteDy || 0) * mm - sh * 0.075, bt = (sel.bandMm || 1.25) * mm, bg = wx.createLinearGradient(0, by0, 0, by0 + bt);   // the band under the stone: silver wall that curves round the finger, lit on top and dark where it turns under
      bg.addColorStop(0, 'rgb(' + Math.round(150 * Math.min(1, sk.light)) + ',' + Math.round(152 * Math.min(1, sk.light)) + ',' + Math.round(158 * Math.min(1, sk.light)) + ')'); bg.addColorStop(0.5, 'rgb(' + Math.round(88 * Math.min(1, sk.light)) + ',' + Math.round(88 * Math.min(1, sk.light)) + ',' + Math.round(94 * Math.min(1, sk.light)) + ')'); bg.addColorStop(1, 'rgb(46,42,44)');
      wx.beginPath(); wx.moveTo(bx0, by0); wx.lineTo(bx1, by0); for (var bi = 20; bi >= 0; bi--) { var bu = (bi / 20) * 2 - 1; wx.lineTo(pw / 2 + bu * sw * 0.43, by0 + bt * (1 - 0.75 * bu * bu)); } wx.closePath(); wx.fillStyle = bg; wx.fill();
      var sg = wx.createLinearGradient(bx0, 0, bx1, 0); sg.addColorStop(0, 'rgba(25,20,20,.5)'); sg.addColorStop(0.14, 'rgba(25,20,20,0)'); sg.addColorStop(0.86, 'rgba(25,20,20,0)'); sg.addColorStop(1, 'rgba(25,20,20,.5)'); wx.globalCompositeOperation = 'source-atop'; wx.fillStyle = sg; wx.fillRect(bx0, by0, bx1 - bx0, bt + 2); wx.globalCompositeOperation = 'source-over';
      wx.filter = 'brightness(' + Math.min(0.98, Math.max(0.5, sk.light * 0.92)).toFixed(3) + ') contrast(1.04)'; wx.drawImage(cur, pw / 2 - sw / 2, ph / 2 - sh / 2 + (sel.spriteDy || 0) * mm, sw, sh); wx.filter = 'none';
      wx.globalCompositeOperation = 'source-atop'; wx.fillStyle = 'rgba(' + sk.r + ',' + sk.g + ',' + sk.b + ',.07)'; wx.fillRect(0, 0, pw, ph); wx.globalCompositeOperation = 'source-over';
      chh = FINGER_MM * mm * 0.5 * 0.98; mx0 = pw / 2 - chh; mx1 = pw / 2 + chh;
      cv.dataset.mesh = 'sprite';
    } else if (useMesh) {                                                                                       // a real 3D ring (round band with thickness, polished metal, hidden behind the finger), drawn from its photo
      var R3 = FINGER_MM * 0.98 / 2, hwm = R3 + 3.4, hhm = sel.tilt ? 9 : 7, ss = 3, fH = wmm * sel.fh, alb = meshAlbedo(sel);
      var m3 = window.NJ_RING3D.renderRing({ albedo: alb, R: R3, faceW: wmm, faceH: fH, uvH: wmm * sel.ch / sel.cw, shankH: sel.shankH, tFace: sel.tFace, dome: sel.dome, tilt: sel.tilt, geoH: sel.geoH, bump: sel.bump, tShank: sel.tShank, bevel: 0.3, ppm: mm * ss, halfW: hwm, halfH: hhm, metal: sel.metal, rough: sel.rough, roughMap: sel.satin ? alb._rough : null, cut: !!sel.cut3, env: sel.env * Math.min(1, sk.light) });
      pw = Math.round(hwm * 2 * mm); ph = Math.round(hhm * 2 * mm); pad = 0; T = 1; cT = 1; drop = 0;
      wc = document.createElement('canvas'); wc.width = pw; wc.height = ph; wx = wc.getContext('2d'); wx.imageSmoothingQuality = 'high'; wx.drawImage(m3, 0, 0, pw, ph);
      (function () {                                                                                            // integrate the render into THIS photo: curved-band shading, skin bounce light, the photo's own softness and grain (a crisp, clean ring on a soft, noisy photo is what reads as pasted when you zoom in)
        var cyl = sel.cyl != null ? sel.cyl : 0.12, ccx = pw / 2, rr = FINGER_MM * mm * 0.5 * 0.98;
        wx.globalCompositeOperation = 'source-atop';
        var cg = wx.createLinearGradient(ccx - rr, 0, ccx + rr, 0);                                             // the band turns away from the light towards the finger's sides
        cg.addColorStop(0, 'rgba(20,10,6,' + (cyl * 1.5).toFixed(3) + ')'); cg.addColorStop(0.2, 'rgba(20,10,6,' + (cyl * 0.5).toFixed(3) + ')'); cg.addColorStop(0.45, 'rgba(20,10,6,0)'); cg.addColorStop(0.55, 'rgba(20,10,6,0)'); cg.addColorStop(0.8, 'rgba(20,10,6,' + (cyl * 0.5).toFixed(3) + ')'); cg.addColorStop(1, 'rgba(20,10,6,' + (cyl * 1.5).toFixed(3) + ')');
        wx.fillStyle = cg; wx.fillRect(0, 0, pw, ph);
        var bh = (sel.fh || 0.3) * wmm * mm * 0.5, bg2 = wx.createLinearGradient(0, ph / 2 - bh, 0, ph / 2 + bh + 1.2 * mm);   // skin colour bounced up onto the lower edge of the metal
        bg2.addColorStop(0, 'rgba(' + sk.r + ',' + sk.g + ',' + sk.b + ',0)'); bg2.addColorStop(0.55, 'rgba(' + sk.r + ',' + sk.g + ',' + sk.b + ',0)'); bg2.addColorStop(1, 'rgba(' + sk.r + ',' + sk.g + ',' + sk.b + ',.16)');
        wx.fillStyle = bg2; wx.fillRect(0, 0, pw, ph); wx.globalCompositeOperation = 'source-over';
        var sf = document.createElement('canvas'); sf.width = pw; sf.height = ph; var sx = sf.getContext('2d'); sx.filter = 'blur(' + Math.max(0.45, Math.min(1.2, 0.14 * mm)).toFixed(2) + 'px)'; sx.drawImage(wc, 0, 0); sx.filter = 'none';
        wx.clearRect(0, 0, pw, ph); wx.drawImage(sf, 0, 0);
        try {                                                                                                   // in strong light silver is bright: if the ring came out duller than the skin beside it, it reads as grey stone, so lift it to match this photo's light
          var ld = wx.getImageData(0, 0, pw, ph).data, ls = 0, lc = 0;
          for (var li = 0; li < ld.length; li += 16) if (ld[li + 3] > 200) { ls += 0.299 * ld[li] + 0.587 * ld[li + 1] + 0.114 * ld[li + 2]; lc++; }
          var rml = lc ? ls / lc : 0, skl2 = 0.299 * sk.r + 0.587 * sk.g + 0.114 * sk.b, tgl = Math.min(215, skl2 * (sel.liftTo || 1.0));
          cv.dataset.rl = Math.round(rml) + '/' + Math.round(tgl);
          if (rml > 0 && rml < tgl * 0.9) {
            var lf = Math.min(1.5, tgl / rml), lt = document.createElement('canvas'); lt.width = pw; lt.height = ph; var ltx = lt.getContext('2d');
            ltx.filter = 'brightness(' + lf.toFixed(3) + ') contrast(1.12)'; ltx.drawImage(wc, 0, 0); ltx.filter = 'none';
            wx.globalCompositeOperation = 'source-over'; wx.clearRect(0, 0, pw, ph); wx.drawImage(lt, 0, 0);
          }
        } catch (e4) { /* keep as is */ }
        try { finishMetal(wx, pw, ph, sk, sel.fin != null ? sel.fin : (CFG.finish != null ? CFG.finish : 1), mm); } catch (e6) { /* keep as is */ }   // real-metal finish: deep reflections, bright highlights, a broken specular streak, warm bounce from the skin
        var sg = photoGrain(ring.x, ring.y + ux * 0, mm);                                                        // the photo's own noise level, measured on the skin beside the ring
        if (sg > 0.6) { var gd = wx.getImageData(0, 0, pw, ph), g8 = gd.data; for (var gi = 0; gi < g8.length; gi += 4) if (g8[gi + 3] > 0) { var nz = (Math.random() + Math.random() + Math.random() - 1.5) * 2 * sg * 0.5; g8[gi] += nz; g8[gi + 1] += nz; g8[gi + 2] += nz; } wx.putImageData(gd, 0, 0); }
      })();
      if (sel.tone) { wx.globalCompositeOperation = 'source-atop'; wx.fillStyle = 'rgba(28,16,10,' + sel.tone + ')'; wx.fillRect(0, 0, pw, ph); wx.globalCompositeOperation = 'source-over'; }   // solid-faced rings read whiter than the skin around them: settle them into this photo's light
      chh = FINGER_MM * mm * 0.5 * 0.98; mx0 = pw / 2 - chh; mx1 = pw / 2 + chh;
      cv.dataset.mesh = '1';
    } else {
    var oc = document.createElement('canvas'); oc.width = pw; oc.height = ph;
    var ox = oc.getContext('2d'); ox.imageSmoothingQuality = 'high';
    ox.filter = 'brightness(' + Math.min(sel.bcap || 1.08, sk.light * (sel.bmul || 1.12)).toFixed(3) + ') contrast(' + (sel.contrast || 1.42) + ') saturate(' + (sel.sat || 0.9) + ') blur(' + Math.max(0.15, Math.min(0.5, pw / 480)).toFixed(2) + 'px)';   // as soft as the rest of the photo
    ox.drawImage(img, P, 0, pwi, ph); ox.filter = 'none';
    try {                                                                                                       // the darkest bits of the ring photo (ragged gaps between the shoulders) are see-through: skin shows there, not black
      var od = ox.getImageData(0, 0, pw, ph), dd = od.data, lq;
      for (var oi = 0; oi < dd.length; oi += 4) {
        if (dd[oi + 3] < 8) continue; lq = 0.299 * dd[oi] + 0.587 * dd[oi + 1] + 0.114 * dd[oi + 2];
        var cxr = (oi / 4) % pw / pw, endz = cxr < 0.17 || cxr > 0.83;                                    // the ragged ends of the shoulders: dark bits there fade more
        if (!sel.clean && lq < (endz ? 150 : 110)) dd[oi + 3] = Math.round(dd[oi + 3] * Math.max(endz ? 0.15 : 0.35, (lq - 25) / (endz ? 125 : 85)));
      }
      var bo = document.createElement('canvas'); bo.width = pw; bo.height = ph; var bx2 = bo.getContext('2d');   // unsharp mask: bring back the diamond/metal detail the shrinking softened
      bx2.putImageData(od, 0, 0); var b1 = document.createElement('canvas'); b1.width = pw; b1.height = ph; var b1x = b1.getContext('2d'); b1x.filter = 'blur(1.1px)'; b1x.drawImage(bo, 0, 0); b1x.filter = 'none';
      var bd = b1x.getImageData(0, 0, pw, ph).data;
      var b2c = document.createElement('canvas'); b2c.width = pw; b2c.height = ph; var b2x = b2c.getContext('2d'); b2x.filter = 'blur(3.2px)'; b2x.drawImage(bo, 0, 0); b2x.filter = 'none';
      var bd2 = b2x.getImageData(0, 0, pw, ph).data;                                                              // local contrast: facets and engraving get depth, like a real macro photo
      for (var si = 0; si < dd.length; si += 4) { if (dd[si + 3] < 40) continue; for (var sc = 0; sc < 3; sc++) { var sv = dd[si + sc] + 0.95 * (sel.sparkle || 1) * (dd[si + sc] - bd[si + sc]) + 0.5 * (sel.sparkle || 1) * (dd[si + sc] - bd2[si + sc]); dd[si + sc] = sv < 0 ? 0 : sv > 255 ? 255 : sv; } }
      ox.putImageData(od, 0, 0);
      var gl = 0, ld = function (p) { return 0.299 * dd[p] + 0.587 * dd[p + 1] + 0.114 * dd[p + 2]; };           // each diamond gets its own tiny glint and a hint of fire, instead of a flat white patch
      for (var gy = 3; gy < ph - 3 && gl < 260; gy += 2) for (var gx2 = 3; gx2 < pw - 3 && gl < 260; gx2 += 2) {
        var gp = (gy * pw + gx2) * 4; if (dd[gp + 3] < 200) continue; var gv2 = ld(gp); if (gv2 < 226) continue;
        var nb = (ld(gp - 12) + ld(gp + 12) + ld(gp - 4 * pw * 3) + ld(gp + 4 * pw * 3)) / 4; if (gv2 - nb < 26) continue;
        if (((gx2 * 7 + gy * 13) % 3) !== 0) continue; gl++;
        var rg = ox.createRadialGradient(gx2, gy, 0, gx2, gy, 1.9); rg.addColorStop(0, 'rgba(255,255,255,' + (0.6 * (sel.sparkle || 1)).toFixed(2) + ')'); rg.addColorStop(1, 'rgba(255,255,255,0)'); ox.fillStyle = rg; ox.fillRect(gx2 - 2, gy - 2, 4, 4);
        ox.fillStyle = (gl % 2 ? 'rgba(255,205,185,.22)' : 'rgba(185,215,255,.22)'); ox.fillRect(gx2 + 1, gy, 1, 1);
      }
    } catch (e4) { /* keep as is */ }
    ox.globalCompositeOperation = 'source-atop';
    ox.fillStyle = 'rgba(' + sk.r + ',' + sk.g + ',' + sk.b + ',.11)'; ox.fillRect(0, 0, pw, ph);
    var eg = ox.createLinearGradient(0, 0, pw, 0); eg.addColorStop(0, 'rgba(80,60,52,.2)'); eg.addColorStop(0.16, 'rgba(80,60,52,0)'); eg.addColorStop(0.84, 'rgba(80,60,52,0)'); eg.addColorStop(1, 'rgba(80,60,52,.2)'); ox.fillStyle = eg; ox.fillRect(0, 0, pw, ph);   // the ring curves away at both sides of the finger   // a little skin colour reflected in the silver
    // wrap the ring round the finger: the sides turn away and drop, like a cylinder seen from above
    T = sel.warpT != null ? sel.warpT : sel.plate ? 1.0 : sel.face ? 1.15 : 1.22; drop = pwi * (sel.warpDrop != null ? sel.warpDrop : sel.plate ? 0.11 : sel.face ? 0.15 : 0.185); pad = Math.ceil(drop) + 2; wc = document.createElement('canvas'); wc.width = pw; wc.height = ph + pad * 2;
    wx = wc.getContext('2d'); wx.imageSmoothingQuality = 'high';
    var sT = Math.sin(T); cT = 1 - Math.cos(T);
    for (var ci = 0; ci < pwi; ci++) {
      var u = (ci + 0.5) / pwi * 2 - 1, X = P + (pwi / 2) * (1 + Math.sin(u * T) / sT), X2 = P + (pwi / 2) * (1 + Math.sin(((ci + 1.5) / pwi * 2 - 1) * T) / sT);
      var dy = drop * (1 - Math.cos(u * T)) / cT, k = 1 - (sel.warpK != null ? sel.warpK : 0.36) * Math.pow(Math.abs(u), 1.5);
      wx.drawImage(oc, ci + P, 0, 1, ph, X, pad + dy + ph * (1 - k) / 2, Math.max(1.2, X2 - X + 0.4), ph * k - (sel.botCurve || 0) * ph * u * u);   // botCurve: the lower edge of the band sweeps up at both ends, so the underside is round, not a straight line
    }
    if (P > 0) try {                                                                                            // the band has thickness: where it turns round the finger its wall stands out past the finger's edge, rounded and in shade
      var wd = wx.getImageData(0, 0, wc.width, wc.height), wdd = wd.data, sides = [[P + 2, -1], [P + pwi - 3, 1]];
      for (var si = 0; si < 2; si++) {
        var sxc = sides[si][0], dir = sides[si][1], yt = -1, yb = -1;
        for (var yy = 0; yy < wc.height; yy++) { if (wdd[(yy * wc.width + sxc) * 4 + 3] > 110) { if (yt < 0) yt = yy; yb = yy; } }
        if (yt < 0 || yb - yt < 3) continue;
        var cyc = (yt + yb) / 2, hh0 = yb - yt + 1;
        for (var jj = 0; jj < P + 2; jj++) {
          var fr = (jj + 0.5) / (P + 2), hc = hh0 * Math.sqrt(Math.max(0, 1 - fr * fr)), dyc = fr * fr * P * 0.7, dstx = dir < 0 ? P + 1 - jj - 1 : P + pwi - 2 + jj + 1;
          if (dstx < 0 || dstx >= wc.width || hc < 2) continue;
          wx.globalAlpha = 1; wx.drawImage(wc, sxc, yt, 1, hh0, dstx, cyc - hc / 2 + dyc, 1.4, hc);
        }
      }
      wx.globalCompositeOperation = 'source-atop';
      var cg = wx.createLinearGradient(0, 0, pw, 0), cf = P / pw;                                              // shade deepens towards the very end of each wall
      cg.addColorStop(0, 'rgba(36,26,22,.78)'); cg.addColorStop(cf * 0.5, 'rgba(36,26,22,.5)'); cg.addColorStop(cf, 'rgba(36,26,22,.16)'); cg.addColorStop(cf * 1.7, 'rgba(36,26,22,0)'); cg.addColorStop(1 - cf * 1.7, 'rgba(36,26,22,0)'); cg.addColorStop(1 - cf, 'rgba(36,26,22,.16)'); cg.addColorStop(1 - cf * 0.5, 'rgba(36,26,22,.5)'); cg.addColorStop(1, 'rgba(36,26,22,.78)');
      wx.fillStyle = cg; wx.fillRect(0, 0, pw, wc.height); wx.globalCompositeOperation = 'source-over';
    } catch (ec) { /* keep as is */ }
    // the ring goes round the finger: whatever sticks out past the finger's edge is cut away, and it turns dark as it rolls away at the sides
    chh = FINGER_MM * mm * 0.5 * 0.98; mx0 = pw / 2 - chh; mx1 = pw / 2 + chh;
    var g1 = wx.createLinearGradient((P || sel.noclip) ? 0 : mx0, 0, (P || sel.noclip) ? pw : mx1, 0); g1.addColorStop(0, 'rgba(0,0,0,0)'); g1.addColorStop(0.018, 'rgba(0,0,0,.9)'); g1.addColorStop(0.055, 'rgba(0,0,0,1)'); g1.addColorStop(0.945, 'rgba(0,0,0,1)'); g1.addColorStop(0.982, 'rgba(0,0,0,.9)'); g1.addColorStop(1, 'rgba(0,0,0,0)');
    wx.globalCompositeOperation = 'destination-in'; wx.fillStyle = g1; wx.fillRect(0, 0, pw, wc.height);
    var g2 = wx.createLinearGradient(mx0, 0, mx1, 0); var edk = sel.endDark || 1; g2.addColorStop(0, 'rgba(60,44,38,' + Math.min(0.7, 0.17 * edk).toFixed(3) + ')'); g2.addColorStop(0.12, 'rgba(60,44,38,' + Math.min(0.5, 0.07 * edk).toFixed(3) + ')'); g2.addColorStop(sel.endDark ? 0.34 : 0.3, 'rgba(60,44,38,0)'); g2.addColorStop(sel.endDark ? 0.66 : 0.7, 'rgba(60,44,38,0)'); g2.addColorStop(0.88, 'rgba(60,44,38,' + Math.min(0.5, 0.07 * edk).toFixed(3) + ')'); g2.addColorStop(1, 'rgba(60,44,38,' + Math.min(0.7, 0.17 * edk).toFixed(3) + ')');
    wx.globalCompositeOperation = 'source-atop'; wx.fillStyle = g2; wx.fillRect(0, 0, pw, wc.height);
    var rim = wx.createLinearGradient(0, pad, 0, pad + ph);                                                    // the band has thickness: a bright edge on top and a dark rim underneath
    rim.addColorStop(0, 'rgba(255,255,255,.22)'); rim.addColorStop(0.07, 'rgba(255,255,255,0)'); rim.addColorStop(0.86, 'rgba(70,40,28,0)'); rim.addColorStop(1, 'rgba(70,40,28,.3)');
    wx.fillStyle = rim; wx.fillRect(0, 0, pw, wc.height);
    var sheen = wx.createLinearGradient(0, pad, 0, pad + ph);                                                  // polished metal: bright top reflection, darker middle, bright bounce low down
    sheen.addColorStop(0, 'rgba(255,255,255,.17)'); sheen.addColorStop(0.18, 'rgba(255,255,255,0)'); sheen.addColorStop(0.5, 'rgba(40,30,28,.12)'); sheen.addColorStop(0.76, 'rgba(255,255,255,.08)'); sheen.addColorStop(1, 'rgba(255,255,255,0)');
    wx.fillStyle = sheen; wx.fillRect(0, 0, pw, wc.height);
    var hs = wx.createLinearGradient(mx0, 0, mx1, 0);                                                          // light running across the curved metal: a soft glint on each shoulder, darker where the band turns away
    hs.addColorStop(0, 'rgba(255,255,255,0)'); hs.addColorStop(0.2, 'rgba(255,255,255,.14)'); hs.addColorStop(0.34, 'rgba(255,255,255,0)'); hs.addColorStop(0.5, 'rgba(0,0,0,.09)'); hs.addColorStop(0.66, 'rgba(255,255,255,0)'); hs.addColorStop(0.8, 'rgba(255,255,255,.10)'); hs.addColorStop(1, 'rgba(255,255,255,0)');
    wx.globalCompositeOperation = 'source-atop'; wx.fillStyle = hs; wx.fillRect(0, 0, pw, wc.height);
    try {                                                                                                       // the metal must not be brighter than the light in THIS photo allows
      var id2 = wx.getImageData(0, 0, wc.width, wc.height).data, sum = 0, cnt = 0;
      for (var qi = 0; qi < id2.length; qi += 16) if (id2[qi + 3] > 200) { sum += 0.299 * id2[qi] + 0.587 * id2[qi + 1] + 0.114 * id2[qi + 2]; cnt++; }
      var skl = 0.299 * sk.r + 0.587 * sk.g + 0.114 * sk.b, mean = cnt ? sum / cnt : 0, goal = Math.max(120, Math.min(190, skl * 0.85 + 45));
      cv.dataset.lum = Math.round(mean) + '/' + Math.round(goal);
      if (mean > goal) { wx.globalCompositeOperation = 'source-atop'; wx.fillStyle = 'rgba(25,15,10,' + Math.min(0.55, 1 - goal / mean).toFixed(3) + ')'; wx.fillRect(0, 0, pw, wc.height); wx.globalCompositeOperation = 'source-over'; }
    } catch (e3) { /* keep as is */ }
    try {                                                                                                       // white balance and surroundings of THIS photo: a ring in a pink room or under a yellow bulb picks up that cast and a little of what is around it
      var pxd = pixels(), ar = 0, ag = 0, ab = 0, an = 0, ax, ay;
      for (ay = 4; ay < H; ay += Math.max(4, Math.floor(H / 40))) for (ax = 4; ax < W; ax += Math.max(4, Math.floor(W / 40))) { var aj = (ay * W + ax) * 4; ar += pxd[aj]; ag += pxd[aj + 1]; ab += pxd[aj + 2]; an++; }
      ar /= an; ag /= an; ab /= an; var am = Math.max(ar, ag, ab, 1), wbS = 0.08;
      wx.globalCompositeOperation = 'source-atop'; wx.globalCompositeOperation = 'multiply';
      wx.fillStyle = 'rgb(' + Math.round(255 * (1 - wbS * (1 - ar / am))) + ',' + Math.round(255 * (1 - wbS * (1 - ag / am))) + ',' + Math.round(255 * (1 - wbS * (1 - ab / am))) + ')';
      var wbc = document.createElement('canvas'); wbc.width = wc.width; wbc.height = wc.height; var wbx = wbc.getContext('2d'); wbx.drawImage(wc, 0, 0); wbx.globalCompositeOperation = 'source-in'; wbx.fillStyle = wx.fillStyle; wbx.fillRect(0, 0, wbc.width, wbc.height);
      wx.drawImage(wbc, 0, 0); wx.globalCompositeOperation = 'source-over';
      var vx2 = Math.cos(rad), vy2 = Math.sin(rad), sm = function (px, py) {
        var sr = 0, sg = 0, sb = 0, sn = 0, qx, qy; for (qy = -3; qy <= 3; qy += 2) for (qx = -3; qx <= 3; qx += 2) { var xi = Math.max(0, Math.min(W - 1, Math.round(px + qx))), yi = Math.max(0, Math.min(H - 1, Math.round(py + qy))), jj = (yi * W + xi) * 4; sr += pxd[jj]; sg += pxd[jj + 1]; sb += pxd[jj + 2]; sn++; }
        return [Math.round(sr / sn), Math.round(sg / sn), Math.round(sb / sn)];
      };
      var cL = sm(rx - vx2 * chh * 1.5, ry - vy2 * chh * 1.5), cR = sm(rx + vx2 * chh * 1.5, ry + vy2 * chh * 1.5);
      var eg2 = wx.createLinearGradient(mx0, 0, mx1, 0);                                                      // each shoulder mirrors the surface on its own side, faintly
      eg2.addColorStop(0, 'rgba(' + cL + ',.07)'); eg2.addColorStop(0.3, 'rgba(' + cL + ',0)'); eg2.addColorStop(0.7, 'rgba(' + cR + ',0)'); eg2.addColorStop(1, 'rgba(' + cR + ',.07)');
      wx.globalCompositeOperation = 'source-atop'; wx.fillStyle = eg2; wx.fillRect(0, 0, pw, wc.height); wx.globalCompositeOperation = 'source-over';
    } catch (e5) { /* keep as is */ }
    var mt = document.createElement('canvas'); mt.width = 64; mt.height = 64; var mtx = mt.getContext('2d'), mtd = mtx.createImageData(64, 64);   // fine brushed micro-texture along the band
    for (var mi = 0; mi < mtd.data.length; mi += 4) { var mv = Math.random() < 0.5 ? 0 : 255; mtd.data[mi] = mtd.data[mi + 1] = mtd.data[mi + 2] = mv; mtd.data[mi + 3] = 14; }
    mtx.putImageData(mtd, 0, 0); wx.globalCompositeOperation = 'source-atop'; wx.save(); wx.scale(3.2, 1); wx.fillStyle = wx.createPattern(mt, 'repeat'); wx.fillRect(0, 0, pw / 3.2, wc.height); wx.restore();
    var gr = document.createElement('canvas'); gr.width = gr.height = 96; var gx = gr.getContext('2d'), gd = gx.createImageData(96, 96);   // a little grain, like the rest of the photo
    for (var gi = 0; gi < gd.data.length; gi += 4) { var gv = Math.random() < 0.5 ? 0 : 255; gd.data[gi] = gd.data[gi + 1] = gd.data[gi + 2] = gv; gd.data[gi + 3] = 20; }
    gx.putImageData(gd, 0, 0); wx.globalCompositeOperation = 'source-atop'; wx.fillStyle = wx.createPattern(gr, 'repeat'); wx.fillRect(0, 0, pw, wc.height);   // grain on the ring only, never on the skin around it
    wx.globalCompositeOperation = 'source-atop';                                                               // the band's rolled edge where it turns round the finger: a thin lit rim just inside each end
    var re = wx.createLinearGradient(mx0, 0, mx1, 0), rk = 0.035;
    re.addColorStop(0, 'rgba(255,255,255,0)'); re.addColorStop(rk * 0.6, 'rgba(255,255,255,' + (0.22 * (sel.rim != null ? sel.rim : 1)).toFixed(3) + ')'); re.addColorStop(rk * 1.6, 'rgba(255,255,255,0)'); re.addColorStop(1 - rk * 1.6, 'rgba(255,255,255,0)'); re.addColorStop(1 - rk * 0.6, 'rgba(255,255,255,' + (0.16 * (sel.rim != null ? sel.rim : 1)).toFixed(3) + ')'); re.addColorStop(1, 'rgba(255,255,255,0)');
    wx.fillStyle = re; wx.fillRect(0, 0, pw, wc.height);
    var bt = Math.max(1, Math.round(0.28 * mm)), bv = document.createElement('canvas'); bv.width = wc.width; bv.height = wc.height; var bvx = bv.getContext('2d');   // polished bevel: a bright chamfer along the top edge, a deep one along the underside, so the metal has real thickness
    bvx.drawImage(wc, 0, 0); bvx.globalCompositeOperation = 'destination-out'; bvx.drawImage(wc, 0, -bt); bvx.globalCompositeOperation = 'source-in'; bvx.fillStyle = 'rgba(214,208,203,1)'; bvx.fillRect(0, 0, bv.width, bv.height);
    wx.globalCompositeOperation = 'source-atop'; wx.globalAlpha = 0.62 * (sel.shine || 1); wx.drawImage(bv, 0, 0);
    var bu = document.createElement('canvas'); bu.width = wc.width; bu.height = wc.height; var bux = bu.getContext('2d');
    bux.drawImage(wc, 0, 0); bux.globalCompositeOperation = 'destination-out'; bux.drawImage(wc, 0, bt); bux.globalCompositeOperation = 'source-in'; bux.fillStyle = 'rgba(255,255,255,1)'; bux.fillRect(0, 0, bu.width, bu.height);
    wx.globalAlpha = 0.3 * (sel.shine || 1); wx.drawImage(bu, 0, 0); wx.globalAlpha = 1; wx.globalCompositeOperation = 'source-over';
    var spg = wx.createLinearGradient(mx0, pad, mx1, pad + ph);   // polished silver: a soft bright sweep and a darker reflected zone across the curve, so it reads as metal not grey paint
    spg.addColorStop(0, 'rgba(255,255,255,0)'); spg.addColorStop(0.18, 'rgba(255,255,255,' + (0.30 * (sel.shine || 1)).toFixed(3) + ')'); spg.addColorStop(0.34, 'rgba(255,255,255,0)'); spg.addColorStop(0.62, 'rgba(40,30,28,.16)'); spg.addColorStop(0.8, 'rgba(255,255,255,' + (0.22 * (sel.shine || 1)).toFixed(3) + ')'); spg.addColorStop(1, 'rgba(255,255,255,0)');
    wx.globalCompositeOperation = 'source-atop'; wx.fillStyle = spg; wx.fillRect(0, 0, pw, wc.height); wx.globalCompositeOperation = 'source-over';
    var fe = document.createElement('canvas'); fe.width = wc.width; fe.height = wc.height; fe.getContext('2d').drawImage(wc, 0, 0);   // no hard cut-out edge: the outline is feathered by under a pixel
    wx.globalCompositeOperation = 'destination-in'; wx.filter = 'blur(' + Math.max(0.5, Math.min(1.1, pw / 420)).toFixed(2) + 'px)'; wx.drawImage(fe, 0, 0); wx.filter = 'none';
    wx.globalCompositeOperation = 'source-over';
    }
    ctx.save(); ctx.beginPath(); ctx.rect(-chh * 1.0, -ph * 3, chh * 2.0, ph * 6); ctx.clip();               // shadows only fall on the finger, never on the background beside it
    var sh = document.createElement('canvas'); sh.width = wc.width; sh.height = wc.height; var sx = sh.getContext('2d');
    sx.drawImage(wc, 0, 0); sx.globalCompositeOperation = 'source-in';                                         // the ring's outline, filled with a dark shade of THIS skin
    sx.fillStyle = 'rgb(' + Math.round(sk.r * 0.6) + ',' + Math.round(sk.g * 0.52) + ',' + Math.round(sk.b * 0.48) + ')'; sx.fillRect(0, 0, sh.width, sh.height);
    ctx.globalCompositeOperation = 'multiply';
    ctx.filter = 'blur(' + (2.4 * mm).toFixed(1) + 'px)'; ctx.globalAlpha = 0.3; ctx.drawImage(sh, -pw / 2, -ph / 2 - pad + 1.0 * mm);     // wide soft shade where the ring presses on the finger
    ctx.filter = 'blur(' + (5.5 * mm).toFixed(1) + 'px)'; ctx.globalAlpha = 0.1; ctx.drawImage(sh, -pw / 2, -ph / 2 - pad + 1.6 * mm);        // skin occlusion: the finger is a little darker all round the ring
    ctx.filter = 'blur(' + (1.5 * mm).toFixed(1) + 'px)'; ctx.globalAlpha = 0.24; ctx.drawImage(sh, -pw / 2, -ph / 2 - pad + 1.5 * mm);       // crescent of shade on the skin just below the band, as the ring stands proud of the finger
    ctx.filter = 'blur(' + (0.5 * mm).toFixed(1) + 'px)'; ctx.globalAlpha = 0.55; ctx.drawImage(sh, -pw / 2, -ph / 2 - pad + 0.8 * mm);       // tight, dark contact line right under the lower lip
    ctx.filter = 'blur(' + (0.5 * mm).toFixed(1) + 'px)'; ctx.globalAlpha = 0.22; ctx.drawImage(sh, -pw / 2, -ph / 2 - pad - 0.35 * mm);    // a little shade above the ring too, where the skin bulges against it
    // the ring presses into the finger: a soft crease in the skin right under the band (and a fainter one above), running all the way across the finger
    var pinch = function (yE, yC, a, lw, bl) {
      ctx.filter = 'blur(' + (bl * mm).toFixed(1) + 'px)'; ctx.globalAlpha = a; ctx.lineWidth = Math.max(1, lw * mm); ctx.lineCap = 'round';
      ctx.strokeStyle = 'rgb(' + Math.round(sk.r * 0.5) + ',' + Math.round(sk.g * 0.4) + ',' + Math.round(sk.b * 0.34) + ')';
      ctx.beginPath(); ctx.moveTo(-chh, yE); ctx.quadraticCurveTo(0, 2 * yC - yE, chh, yE); ctx.stroke();
    };
    var ue = Math.min(1, chh / (pwi / 2)), yEnd = useMesh ? wmm * sel.fh * mm * 0.5 + 0.3 * mm : sel.botCurve ? drop * (1 - Math.cos(ue * T)) / cT + ph * 0.5 * (1 - (sel.warpK != null ? sel.warpK : 0.36) * Math.pow(ue, 1.5)) - sel.botCurve * ph * ue * ue + 0.55 * mm : drop + ph * 0.37 + 0.55 * mm;   // the crease under the band follows the (now curved) lower edge
    if (useMesh) { var rh = wmm * sel.fh * mm * 0.5; pinch(yEnd, rh + 0.55 * mm, 0.22, 0.45, 0.6); pinch(-rh - 0.3 * mm, -rh - 0.5 * mm, 0.08, 0.4, 0.6); }
    else { pinch(yEnd, ph * 0.5 + 0.55 * mm, 0.6, 0.6, 0.5);
    pinch(drop - ph * 0.37 - 0.4 * mm, -ph * 0.5 - 0.4 * mm, 0.16, 0.5, 0.5); }
    ctx.filter = 'none'; ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
    var xt = useMesh ? 0 : Math.max(2, Math.min(7, Math.round((sel.plate ? 0.35 : 0.5) * mm))), xl = Math.min(1, 0.6 + sk.light * 0.45);   // band thickness: the ring's own silhouette extruded a little downwards, lit on the near side and dark underneath, so the band has a visible polished edge round the finger
    for (var xk = xt; xk >= 1; xk--) {
      var xf = (xk - 1) / Math.max(1, xt - 1), xv = Math.round((178 - 52 * xf) * xl), xc = document.createElement('canvas'); xc.width = wc.width; xc.height = wc.height;
      var xx = xc.getContext('2d'); xx.drawImage(wc, 0, 0); xx.globalCompositeOperation = 'source-in'; xx.fillStyle = 'rgb(' + xv + ',' + Math.round(xv * 0.96) + ',' + Math.round(xv * 0.92) + ')'; xx.fillRect(0, 0, xc.width, xc.height);
      ctx.globalAlpha = 0.92; ctx.drawImage(xc, -pw / 2, -ph / 2 - pad + xk - xt * 0.5); ctx.globalAlpha = 1;
    }
    if (!useMesh) ctx.drawImage(wc, -pw / 2, -ph / 2 - pad - xt * 0.5);                                      // the face keeps its calibrated spot; the thickness is shared above and below it
    ctx.restore();
    if (useMesh) ctx.drawImage(wc, -pw / 2, -ph / 2);                                                         // the 3D ring is drawn whole: its band really does stand out past the finger's edge
    ctx.restore();
  }

  /* Where does the finger end on both sides, right at the ring? Skin is red, grass, cloth and floor are not, and shaded skin stays red:
     walk outwards from the finger's middle along a few rows across the ring's place and stop where the redness falls away. */
  function ringEdges(x, y, heading, fwCur) {
    var d; try { d = pixels(); } catch (e) { return null; }
    var rad = heading * Math.PI / 180, ux = Math.sin(rad), uy = -Math.cos(rad), vx = Math.cos(rad), vy = Math.sin(rad), Ls = [], Rs = [];
    function sig(px, py) {                                                        // [redness, colour strength]: skin is high in both, grass, cloth, sand and floor are not
      var xi = Math.round(px), yi = Math.round(py); if (xi < 0 || yi < 0 || xi >= W || yi >= H) return [-99, -99];
      var j = (yi * W + xi) * 4, r = d[j], g = d[j + 1], b = d[j + 2];
      return [r - (g + b) / 2, (r - g) / (r + g + b + 1) * 100];
    }
    var ts = window.NJ_TS || [-0.16, -0.08, 0, 0.08, 0.16];
    ts.forEach(function (t) {
      var cx = x + ux * t * fwCur, cy = y + uy * t * fwCur, s1 = 0, s2 = 0, n = 0, o, q;
      for (o = -0.2 * fwCur; o <= 0.2 * fwCur; o += 2) { q = sig(cx + vx * o, cy + vy * o); s1 += q[0]; s2 += q[1]; n++; }
      var ref1 = s1 / n, ref2 = s2 / n; if (ref1 < 14) return;
      [-1, 1].forEach(function (sd) {
        var run = 0, edge = null, o2, a, b2, off;
        for (o2 = 0.25 * fwCur; o2 < 1.5 * fwCur; o2 += 1) {
          a = sig(cx + vx * sd * o2, cy + vy * sd * o2); b2 = sig(cx + vx * sd * (o2 + 1), cy + vy * sd * (o2 + 1));
          off = (a[0] + b2[0]) / 2 < ref1 * 0.5 || (ref2 > 6 && (a[1] + b2[1]) / 2 < ref2 * 0.4);
          if (off) { if (!run) edge = o2; run++; if (run >= 4) break; } else { run = 0; edge = null; }
        }
        if (run >= 4 && edge !== null) (sd < 0 ? Ls : Rs).push(edge);
      });
    });
    if (Ls.length < 3 || Rs.length < 3) return null;
    var med = function (a) { a = a.slice().sort(function (p, q) { return p - q; }); return a[a.length >> 1]; };
    var l = med(Ls), r = med(Rs), w = l + r;
    if (w < 0.85 * fwCur || w > 1.85 * fwCur) return null;                     // not believable: keep the other measurement
    return { c: (r - l) / 2, w: w };
  }

  /* average skin colour on the finger just above and below the ring, and how bright the photo is there */
  /* Real-metal finish, applied to the ring layer only (nothing outside the ring's own pixels changes). A polished band is not evenly bright:
     it mirrors a bright sky on top, a dark horizon band in the middle and warm ground/skin underneath, with a thin hard highlight where the light grazes it. */
  function finishMetal(wx, pw, ph, sk, amt, mm) {
    if (!(amt > 0)) return;
    try {                                                                                                         // crisp metal edges: a soft, blurry ring is what reads as plastic
      var uc = document.createElement('canvas'); uc.width = pw; uc.height = ph; var ux2 = uc.getContext('2d'); ux2.filter = 'blur(' + Math.max(0.8, mm * 0.22).toFixed(2) + 'px)'; ux2.drawImage(wx.canvas, 0, 0); ux2.filter = 'none';
      var u1 = wx.getImageData(0, 0, pw, ph), u2 = ux2.getImageData(0, 0, pw, ph), a1 = u1.data, a2 = u2.data, uk = 0.5 * Math.min(1, amt), q2, c2;
      for (q2 = 0; q2 < a1.length; q2 += 4) if (a1[q2 + 3] > 40) for (c2 = 0; c2 < 3; c2++) { var uv = a1[q2 + c2] + uk * (a1[q2 + c2] - a2[q2 + c2]); a1[q2 + c2] = uv < 0 ? 0 : uv > 255 ? 255 : uv; }
      wx.putImageData(u1, 0, 0);
    } catch (eu) { /* keep as is */ }
    var id = wx.getImageData(0, 0, pw, ph), d = id.data, x, y, i, n = 0, sum = 0, top = new Int16Array(pw), bot = new Int16Array(pw);
    var bd = null;
    try {                                                                                                         // low-frequency tone of the stone field: at this size the catalogue's stone texture is black-and-white noise; its average is bright silver with a little shimmer
      var bc = document.createElement('canvas'); bc.width = pw; bc.height = ph; var bx = bc.getContext('2d'); bx.filter = 'blur(' + Math.max(1.4, mm * (CFG.smoothMm != null ? CFG.smoothMm : 0.42)).toFixed(2) + 'px)'; bx.drawImage(wx.canvas, 0, 0); bx.filter = 'none';
      bd = bx.getImageData(0, 0, pw, ph).data;
    } catch (eb) { bd = null; }
    for (x = 0; x < pw; x++) { top[x] = -1; bot[x] = -1; for (y = 0; y < ph; y++) if (d[(y * pw + x) * 4 + 3] > 128) { if (top[x] < 0) top[x] = y; bot[x] = y; } }
    if (CFG.relief) reliefLight(d, pw, ph, mm, amt);                                                                                // displacement -> normals -> relit metal, plus cavity occlusion between the stones
    for (i = 0; i < d.length; i += 16) if (d[i + 3] > 200) { sum += 0.299 * d[i] + 0.587 * d[i + 1] + 0.114 * d[i + 2]; n++; }
    var m = n ? sum / n : 0; if (m < 20) return; var tgt = Math.min(m, (0.299 * sk.r + 0.587 * sk.g + 0.114 * sk.b) * ((CFG.toneK || 0.80) + 0.04 * (1 - Math.min(1, amt))));   // silver sits a little below the skin's brightness, its highlights above
    var skl0 = Math.max(1, 0.299 * sk.r + 0.587 * sk.g + 0.114 * sk.b), skR = sk.r / skl0, skG = sk.g / skl0, skB = sk.b / skl0;
    var bump = function (v, c, w) { var t = (v - c) / w; return Math.exp(-t * t); };
    var minX = pw, maxX = 0; for (x = 0; x < pw; x++) if (top[x] >= 0) { if (x < minX) minX = x; if (x > maxX) maxX = x; }
    var spanX = Math.max(1, maxX - minX);
    for (y = 0; y < ph; y++) for (x = 0; x < pw; x++) {
      i = (y * pw + x) * 4; var a = d[i + 3]; if (a < 8 || top[x] < 0) continue;
      var L = 0.299 * d[i] + 0.587 * d[i + 1] + 0.114 * d[i + 2], Le = L;
      if (bd && bd[i + 3] > 235) { var Lb = 0.299 * bd[i] + 0.587 * bd[i + 1] + 0.114 * bd[i + 2]; var dl = L - Lb; Le = Lb + (dl > 0 ? dl * (CFG.sparkKeep != null ? CFG.sparkKeep : 1.1) : dl * (CFG.detailKeep != null ? CFG.detailKeep : 0.12)); }   // keep only a little of the noisy detail
      var r = Math.max(0.05, Le / m), hgt = Math.max(2, bot[x] - top[x]), v = Math.min(1, Math.max(0, (y - top[x]) / hgt));
      if (r < (CFG.seamFloor || 0.84)) { var sfl = CFG.seamFloor || 0.84; r = sfl - (sfl - r) * (CFG.seamKeep != null ? CFG.seamKeep : 0.16); }   // the dark seams between pave stones become shaded metal, not black holes: black specks are what made the ring look dirty and fake
      var r2 = r < 1 ? 1 - (1 - r) * (1 + 0.2 * amt) : 1 + (r - 1) * (1 + 0.6 * amt);
      var env = 1 + amt * (0.40 * bump(v, 0.1, 0.1) - 0.46 * bump(v, 0.55, 0.19) - 0.12 * bump(v, 0.97, 0.06) + 0.12 * bump(v, 0.84, 0.07));
      var t = Math.max(0.34, r2 * env) * tgt / m, sc = t * m / Math.max(1, L), R = d[i] * sc, G = d[i + 1] * sc, B = d[i + 2] * sc;
      if (t > 1.12) { var wm = Math.min(1, (t - 1.12) / 0.8) * 0.22 * amt; R += (255 - R) * wm; G += (255 - G) * wm; B += (255 - B) * wm; }
      if (v > 0.78) { var bw = Math.min(1, (v - 0.78) / 0.22) * 0.16 * amt; R += (sk.r - R) * bw; G += (sk.g - G) * bw; B += (sk.b - B) * bw; }
      var Ln = 0.299 * R + 0.587 * G + 0.114 * B, tk = (0.11 + 0.14 * v) * Math.min(1, amt);                       // the metal takes on the colour of the light and the surroundings of THIS photo, so a white ring doesn't float above a warm photo like a sticker
      R += (Ln * skR - R) * tk; G += (Ln * skG - G) * tk; B += (Ln * skB - B) * tk;
      var ee = Math.max(1, Math.round(mm * 0.22)), ei = (y * pw + x) * 4;                                         // a thin darker edge where the metal meets the skin: no bright cut-out halo
      if (x > ee && x < pw - ee && y > ee && y < ph - ee && (d[ei - ee * 4 + 3] < 110 || d[ei + ee * 4 + 3] < 110 || d[ei - ee * pw * 4 + 3] < 110 || d[ei + ee * pw * 4 + 3] < 110)) { R *= 0.8; G *= 0.78; B *= 0.76; }
      d[i] = R > 255 ? 255 : R < 0 ? 0 : R; d[i + 1] = G > 255 ? 255 : G < 0 ? 0 : G; d[i + 2] = B > 255 ? 255 : B < 0 ? 0 : B;
    }
    for (x = minX; x <= maxX; x++) {                                                                              // the thin specular streak: hard, bright, broken up along the band, gone where the band turns away
      if (top[x] < 0) continue;
      var fx = (x - minX) / spanX, fade = Math.min(1, fx / 0.1, (1 - fx) / 0.1), br = 0.35 + 0.65 * Math.pow(0.5 + 0.5 * Math.sin(fx * 17.0 + 1.3) * Math.sin(fx * 6.1 + 0.4), 1.3), hh = bot[x] - top[x];
      if (hh < 4) continue; var yc = top[x] + hh * 0.17;
      for (y = Math.max(0, Math.floor(yc - 3)); y <= Math.min(ph - 1, Math.ceil(yc + 3)); y++) {
        i = (y * pw + x) * 4; if (d[i + 3] < 128) continue; var k = Math.exp(-Math.pow((y - yc) / Math.max(0.8, hh * 0.035), 2)) * fade * br * 0.62 * amt;
        d[i] += (255 - d[i]) * k; d[i + 1] += (255 - d[i + 1]) * k; d[i + 2] += (255 - d[i + 2]) * k;
      }
    }
    wx.putImageData(id, 0, 0);
    var cand = [], gx, gy, gp, gl2, st = Math.max(2, Math.round(mm * 0.18));                                         // diamond glints: the brightest facets get a small four-point flare (and a touch of fire), like light catching real stones
    var lum = function (q) { return 0.299 * d[q] + 0.587 * d[q + 1] + 0.114 * d[q + 2]; };
    for (gy = 4; gy < ph - 4; gy += st) for (gx = 4; gx < pw - 4; gx += st) {
      gp = (gy * pw + gx) * 4; if (d[gp + 3] < 220) continue; gl2 = lum(gp); if (gl2 < tgt * 1.25) continue;
      var nb = (lum(gp - 16) + lum(gp + 16) + lum(gp - 4 * pw * 4) + lum(gp + 4 * pw * 4)) / 4; if (gl2 - nb < 14) continue;
      cand.push([gx, gy, gl2 - nb]);
    }
    cand.sort(function (a, b) { return b[2] - a[2]; });
    var used = [], maxG = Math.round(6 + 12 * amt), q, ok, ci, ui;
    wx.save(); wx.globalCompositeOperation = 'source-atop';
    for (ci = 0; ci < cand.length && used.length < maxG; ci++) {
      q = cand[ci]; ok = true; for (ui = 0; ui < used.length; ui++) if (Math.abs(used[ui][0] - q[0]) < mm * 2.2 || Math.abs(used[ui][1] - q[1]) < mm * 1.0 && Math.abs(used[ui][0] - q[0]) < mm * 4) { ok = false; break; }
      if (!ok) continue; used.push(q);
      var rad = mm * (0.5 + 0.7 * Math.min(1, q[2] / 70)) * (0.85 + 0.3 * ((ci * 37) % 5) / 4), al = Math.min(0.95, 0.55 + q[2] / 120) * Math.min(1, amt);
      var rg = wx.createRadialGradient(q[0], q[1], 0, q[0], q[1], rad * 0.9); rg.addColorStop(0, 'rgba(255,255,255,' + al.toFixed(2) + ')'); rg.addColorStop(0.35, 'rgba(255,255,255,' + (al * 0.35).toFixed(2) + ')'); rg.addColorStop(1, 'rgba(255,255,255,0)');
      wx.fillStyle = rg; wx.fillRect(q[0] - rad, q[1] - rad, rad * 2, rad * 2);
      wx.lineCap = 'round';
      for (var arm = 0; arm < 2; arm++) {
        var ag = wx.createLinearGradient(arm ? q[0] : q[0] - rad * 1.25, arm ? q[1] - rad * 1.25 : q[1], arm ? q[0] : q[0] + rad * 1.25, arm ? q[1] + rad * 1.25 : q[1]);
        ag.addColorStop(0, 'rgba(255,255,255,0)'); ag.addColorStop(0.5, 'rgba(255,255,255,' + (al * 0.9).toFixed(2) + ')'); ag.addColorStop(1, 'rgba(255,255,255,0)');
        wx.fillStyle = ag; if (arm) wx.fillRect(q[0] - Math.max(0.5, rad * 0.07), q[1] - rad * 1.25, Math.max(1, rad * 0.14), rad * 2.5); else wx.fillRect(q[0] - rad * 1.25, q[1] - Math.max(0.5, rad * 0.07), rad * 2.5, Math.max(1, rad * 0.14));
      }
      wx.fillStyle = (ci % 2 ? 'rgba(255,190,170,' : 'rgba(170,205,255,') + (0.3 * amt).toFixed(2) + ')'; wx.fillRect(q[0] + rad * 0.25, q[1] - rad * 0.1, Math.max(1, rad * 0.5), Math.max(1, rad * 0.3));
    }
    wx.restore();
    try { cv.dataset.fin = Math.round(m) + '>' + Math.round(tgt) + ' g' + used.length; } catch (e) { }
  }
  /* Displacement + ambient occlusion on the ring layer. The picture's own brightness is read as a height map (dark gaps are low, bright facets are high),
     turned into surface normals and relit with a key light from the upper left, so stones and engraving have real relief and the metal gets a true specular
     glint; cavities between stones (darker than their surroundings) get ambient occlusion. Only pixels that belong to the ring are changed. */
  function reliefLight(d, pw, ph, mm, amt) {
    var N = pw * ph, Lm = new Float32Array(N), i, x, y;
    for (i = 0; i < N; i++) Lm[i] = 0.299 * d[i * 4] + 0.587 * d[i * 4 + 1] + 0.114 * d[i * 4 + 2];
    var box = function (src, rad) {                                                                                  // fast box blur with running sums, two passes
      var tmp = new Float32Array(N), out = new Float32Array(N), acc, k, w = rad * 2 + 1;
      for (y = 0; y < ph; y++) { acc = 0; for (k = -rad; k <= rad; k++) acc += src[y * pw + Math.min(pw - 1, Math.max(0, k))]; for (x = 0; x < pw; x++) { tmp[y * pw + x] = acc / w; acc += src[y * pw + Math.min(pw - 1, x + rad + 1)] - src[y * pw + Math.max(0, x - rad)]; } }
      for (x = 0; x < pw; x++) { acc = 0; for (k = -rad; k <= rad; k++) acc += tmp[Math.min(ph - 1, Math.max(0, k)) * pw + x]; for (y = 0; y < ph; y++) { out[y * pw + x] = acc / w; acc += tmp[Math.min(ph - 1, y + rad + 1) * pw + x] - tmp[Math.max(0, y - rad) * pw + x]; } }
      return out;
    };
    var r1 = Math.max(1, Math.round(mm * 0.16)), r2 = Math.max(2, Math.round(mm * 0.7)), h1 = box(Lm, r1), h2 = box(Lm, r2), H = new Float32Array(N);
    for (i = 0; i < N; i++) H[i] = 0.3 * h1[i] + 0.7 * h2[i];
    var sum = 0, n = 0; for (i = 0; i < N; i += 7) if (d[i * 4 + 3] > 200) { sum += Lm[i]; n++; } var m = n ? sum / n : 0; if (m < 20) return;
    var lx = -0.42, ly = -0.58, lz = 0.70, ln = Math.sqrt(lx * lx + ly * ly + lz * lz); lx /= ln; ly /= ln; lz /= ln;
    var hx = lx, hy = ly, hz = lz + 1, hn = Math.sqrt(hx * hx + hy * hy + hz * hz); hx /= hn; hy /= hn; hz /= hn;
    var kk = 0.8 * amt / Math.max(20, m) * Math.max(2, mm * 0.5);
    for (y = 1; y < ph - 1; y++) for (x = 1; x < pw - 1; x++) {
      i = y * pw + x; var q = i * 4; if (d[q + 3] < 20) continue;
      var gx = (H[i + 1] - H[i - 1]) * kk, gy = (H[i + pw] - H[i - pw]) * kk, nn = Math.sqrt(gx * gx + gy * gy + 1), nx = -gx / nn, ny = -gy / nn, nz = 1 / nn;
      var dif = Math.max(0, nx * lx + ny * ly + nz * lz) / lz, sp = Math.pow(Math.max(0, nx * hx + ny * hy + nz * hz), 48);
      var f = 1 + (dif - 1) * 0.5 * Math.min(1, amt);
      var ao = Math.max(0, Math.min(1, (h2[i] - h1[i]) / (0.3 * m)));                                                // cavity: darker than around it
      f *= 1 - 0.16 * amt * ao;
      var R = d[q] * f + sp * 55 * amt, G = d[q + 1] * f + sp * 55 * amt, B = d[q + 2] * f + sp * 55 * amt;
      d[q] = R > 255 ? 255 : R < 0 ? 0 : R; d[q + 1] = G > 255 ? 255 : G < 0 ? 0 : G; d[q + 2] = B > 255 ? 255 : B < 0 ? 0 : B;
    }
  }
  function photoGrain(x, y, mm) {   // standard deviation of the photo's fine noise on a patch of skin next to the ring
    var d = Math.round(mm * 11), x0 = Math.max(1, Math.min(W - 42, Math.round(x - 20))), y0 = Math.max(1, Math.min(H - 42, Math.round(y + d))), dt;
    try { dt = photo.getContext('2d').getImageData(x0, y0, 40, 40).data; } catch (e) { return 0; }
    var L = new Float32Array(1600), i, j, s2 = 0, n = 0; for (i = 0; i < 1600; i++) L[i] = 0.299 * dt[i * 4] + 0.587 * dt[i * 4 + 1] + 0.114 * dt[i * 4 + 2];
    for (j = 1; j < 39; j++) for (i = 1; i < 39; i++) { var m9 = 0; for (var a = -1; a <= 1; a++) for (var b = -1; b <= 1; b++) m9 += L[(j + a) * 40 + i + b]; var df = L[j * 40 + i] - m9 / 9; s2 += df * df; n++; }
    return Math.min(6, Math.sqrt(s2 / n) * 1.6);
  }
  function skinAround(x, y, ux, uy, d) {
    var r = 0, g = 0, b = 0, n = 0, rr = Math.max(3, Math.round(d * 0.12));
    var pts = [[x + ux * d, y + uy * d], [x - ux * d, y - uy * d]];
    pts.forEach(function (p) {
      var x0 = Math.max(0, Math.min(W - 1, Math.round(p[0] - rr))), y0 = Math.max(0, Math.min(H - 1, Math.round(p[1] - rr)));
      var w = Math.min(2 * rr, W - x0), h = Math.min(2 * rr, H - y0); if (w < 1 || h < 1) return;
      var dt; try { dt = photo.getContext('2d').getImageData(x0, y0, w, h).data; } catch (e) { return; }
      for (var i = 0; i < dt.length; i += 4) { r += dt[i]; g += dt[i + 1]; b += dt[i + 2]; n++; }
    });
    if (!n) return { r: 180, g: 130, b: 110, light: 1 };
    r = Math.round(r / n); g = Math.round(g / n); b = Math.round(b / n);
    var lum = 0.299 * r + 0.587 * g + 0.114 * b;
    return { r: r, g: g, b: b, light: Math.max(0.55, Math.min(1.02, 0.34 + lum / 255)) };
  }

  /* soft dark patch on the skin under the stone, where the ring lifts off the finger */
  function contactShadow(mm, s, p) {
    var hw = p.widthMm * mm * 0.62, hh = p.widthMm * (p.ch / p.cw) * mm * 0.55;
    var fh = FINGER_MM * mm * 0.5 * 0.94; hw = Math.min(hw, fh * 0.98);                                // never wider than the finger
    ctx.save(); ctx.beginPath(); ctx.rect(-fh, -hh * 4, fh * 2, hh * 8); ctx.clip();
    ctx.translate(0, mm * 1.1); ctx.scale(1, hh / hw);
    var g = ctx.createRadialGradient(0, 0, hw * 0.25, 0, 0, hw);
    g.addColorStop(0, 'rgba(70,40,28,.16)'); g.addColorStop(0.6, 'rgba(70,40,28,.07)'); g.addColorStop(1, 'rgba(70,40,28,0)');
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, hw, 0, 7); ctx.fill(); ctx.restore();
  }

  /* The silver band round the finger: a polished round wire that goes across the whole finger and turns round its sides.
     Bright along the top, darker underneath with a little warm skin colour reflected in it, darker where it turns away at the sides,
     with a soft shadow on the skin along it. */
  function drawBand(mm, sk, M, pave, bo) {
    bo = bo || {};
    var fw = Math.max(24, FINGER_MM * mm), dl = fw * 0.035, half = fw / 2 + dl, w = Math.max(3, (bo.w || (pave ? 2.1 : 1.75)) * mm), e = fw * (bo.e || 0.04);
    M = M || [205, 205, 205];
    var L = sk.light * (bo.b || 1), ch = function (v, k, m, s) { var base = 0.7 * m * v / 195 + 0.3 * v; return Math.round(Math.min(255, (base * (1 - k) + s * k) * L)); };    // the ring's own metal colour, lit like this photo
    var c = function (v, k) { k = k || 0; return 'rgb(' + [ch(v, k, M[0], sk.r), ch(v, k, M[1], sk.g), ch(v, k, M[2], sk.b)] + ')'; };
    var bw = Math.ceil(half * 2) + 4, bh = Math.ceil(w * 1.8), mid = bh / 2, oc = document.createElement('canvas'); oc.width = bw; oc.height = bh;
    var o = oc.getContext('2d'), x0 = 2, x1 = bw - 2, r = w / 2;
    o.beginPath(); o.moveTo(x0 + r, mid - r); o.lineTo(x1 - r, mid - r); o.arc(x1 - r, mid, r, -Math.PI / 2, Math.PI / 2); o.lineTo(x0 + r, mid + r); o.arc(x0 + r, mid, r, Math.PI / 2, Math.PI * 1.5); o.closePath();
    var g = o.createLinearGradient(0, mid - r, 0, mid + r);
    g.addColorStop(0, c(255, 0.03)); g.addColorStop(0.14, c(246, 0.05)); g.addColorStop(0.3, c(222, 0.08)); g.addColorStop(0.5, c(170, 0.12)); g.addColorStop(0.7, c(205, 0.16)); g.addColorStop(0.88, c(135, 0.22)); g.addColorStop(1, c(92, 0.26));
    if (bo.hi) { g = o.createLinearGradient(0, mid - r, 0, mid + r); g.addColorStop(0, c(255, 0.02)); g.addColorStop(0.12, c(250, 0.04)); g.addColorStop(0.28, c(215, 0.06)); g.addColorStop(0.5, c(118, 0.14)); g.addColorStop(0.68, c(196, 0.2)); g.addColorStop(0.86, c(100, 0.26)); g.addColorStop(1, c(55, 0.3)); }   // polished metal: bright top, dark middle, light reflected from below
    o.fillStyle = g; o.fill();
    o.save(); o.clip();
    var ref = o.createLinearGradient(0, mid, 0, mid + r);                                        // warm skin colour reflected in the underside
    ref.addColorStop(0, 'rgba(' + sk.r + ',' + sk.g + ',' + sk.b + ',0)'); ref.addColorStop(1, 'rgba(' + sk.r + ',' + sk.g + ',' + sk.b + ',.3)');
    o.fillStyle = ref; o.fillRect(0, mid, bw, r);
    var gx = o.createLinearGradient(x0, 0, x1, 0);                                               // darker where the band turns away at the sides
    gx.addColorStop(0, 'rgba(25,14,10,.62)'); gx.addColorStop(0.08, 'rgba(25,14,10,.34)'); gx.addColorStop(0.22, 'rgba(25,14,10,.06)'); gx.addColorStop(0.5, 'rgba(25,14,10,0)');
    gx.addColorStop(0.78, 'rgba(25,14,10,.06)'); gx.addColorStop(0.92, 'rgba(25,14,10,.34)'); gx.addColorStop(1, 'rgba(25,14,10,.62)');
    o.fillStyle = gx; o.fillRect(0, 0, bw, bh);
    var sp = o.createLinearGradient(x0, 0, x1, 0);                                               // thin bright reflection along the top of the wire
    sp.addColorStop(0.04, 'rgba(255,255,255,0)'); sp.addColorStop(0.2, 'rgba(255,255,255,.55)'); sp.addColorStop(0.5, 'rgba(255,255,255,.95)'); sp.addColorStop(0.8, 'rgba(255,255,255,.55)'); sp.addColorStop(0.96, 'rgba(255,255,255,0)');
    o.strokeStyle = sp; o.lineCap = 'round'; o.lineWidth = Math.max(1, w * (bo.hi ? 0.2 : 0.13));
    o.beginPath(); o.moveTo(x0 + r, mid - r * 0.45); o.lineTo(x1 - r, mid - r * 0.45); o.stroke();
    if (pave) {                                                                                    // small white stones set along the band, squeezed where the band turns away
      var sr = r * 0.62, step = sr * 2.15;
      for (var sx = x0 + r + sr; sx < x1 - r - sr * 0.5; sx += step) {
        var xf2 = (sx - bw / 2) / (bw / 2), k = 1 - 0.6 * xf2 * xf2, rx = Math.max(0.6, sr * k), ry = sr * 0.92;
        var sg2 = o.createRadialGradient(sx - rx * 0.25, mid - ry * 0.3, 0, sx, mid, Math.max(rx, ry));
        sg2.addColorStop(0, 'rgba(255,255,255,1)'); sg2.addColorStop(0.55, c(236, 0.04)); sg2.addColorStop(1, c(160, 0.1));
        o.beginPath(); o.ellipse(sx, mid, rx, ry, 0, 0, 7); o.fillStyle = sg2; o.fill();
        o.lineWidth = Math.max(0.6, w * 0.05); o.strokeStyle = 'rgba(60,45,45,.55)'; o.stroke();
        o.beginPath(); o.arc(sx - rx * 0.3, mid - ry * 0.35, Math.max(0.5, ry * 0.2), 0, 7); o.fillStyle = 'rgba(255,255,255,.95)'; o.fill();
      }
    }
    o.restore();
    ctx.save();                                                                                   // shadow on the skin: soft, and a thin dark line along both edges
    var curve = function (dy) { ctx.beginPath(); ctx.moveTo(-half, e + dy); ctx.quadraticCurveTo(0, -e + dy, half, e + dy); };
    var sg = ctx.createLinearGradient(-half, 0, half, 0);
    sg.addColorStop(0, 'rgba(40,18,10,.1)'); sg.addColorStop(0.15, 'rgba(40,18,10,.4)'); sg.addColorStop(0.85, 'rgba(40,18,10,.4)'); sg.addColorStop(1, 'rgba(40,18,10,.1)');
    curve(w * 0.45); ctx.strokeStyle = sg; ctx.lineWidth = w * 0.9; ctx.shadowColor = 'rgba(40,18,10,.4)'; ctx.shadowBlur = w * 1.1; ctx.stroke();
    ctx.shadowColor = 'transparent';
    curve(-w * 0.55); ctx.strokeStyle = 'rgba(50,25,15,.2)'; ctx.lineWidth = Math.max(1, w * 0.12); ctx.stroke();
    curve(w * 0.55); ctx.strokeStyle = 'rgba(50,25,15,.26)'; ctx.stroke();
    ctx.restore();
    var n = bw - 4;                                                                               // the wire itself, bent so its two sides curve down round the finger
    for (var i = 0; i < n; i++) { var xf = (i - n / 2) / (n / 2); var th = 1 - (bo.t || 0.24) * xf * xf; ctx.drawImage(oc, i + 2, 0, 1, bh, -half + i * (half * 2 / n), e * xf * xf - mid * th, half * 2 / n + 0.6, bh * th); }   // a little thinner towards the sides
  }

  /* ---- quick preview on the device: MediaPipe Hands finds the finger (files bundled in vendor/hands) ---- */
  var handsLib = null, resolveRun = null;
  function loadScript(src) {
    return new Promise(function (res, rej) { var s = document.createElement('script'); s.src = src; s.onload = res; s.onerror = function () { rej(new Error('load ' + src)); }; document.head.appendChild(s); });
  }
  /* Inside the Claude preview binary files cannot be hosted, so they are stored as base64 text (NJ_EXT) and turned into blob URLs here. */
  var njBlobs = window.njBlobs = window.njBlobs || {};
  window.njPrep = window.njPrep || async function (dir, names) {
    if (!window.NJ_EXT) return;
    for (var i = 0; i < names.length; i++) {
      var key = dir + names[i]; if (njBlobs[key]) continue;
      var t = await (await fetch(key + '.b64.txt')).text(), bin = atob(t.trim()), u = new Uint8Array(bin.length);
      for (var j = 0; j < bin.length; j++) u[j] = bin.charCodeAt(j);
      njBlobs[key] = URL.createObjectURL(new Blob([u], { type: 'application/octet-stream' }));
    }
  };
  window.njLoc = window.njLoc || function (dir, f) { return window.njBlobs[dir + f] || (dir + f); };
  async function getHands() {
    if (handsLib) return handsLib;
    await window.njPrep('vendor/hands/', ['hands_solution_packed_assets.data', 'hand_landmark_full.tflite', 'hands.binarypb']);
    await loadScript('vendor/hands/hands.js');
    var h = new window.Hands({ locateFile: function (f) { return window.njLoc('vendor/hands/', f); } });
    h.setOptions({ maxNumHands: 2, modelComplexity: 1, minDetectionConfidence: 0.25, minTrackingConfidence: 0.25 });
    h.onResults(function (r) { if (resolveRun) { var f = resolveRun; resolveRun = null; f(r); } });
    await h.initialize();
    handsLib = h; return h;
  }
  var handMemo = null;                                                        // the hand is found once per photo, so Retry gives the same placement
  async function detect() {
    if (handMemo && handMemo.photo === photo) return handMemo.val;
    var h = await getHands();
    var c = document.createElement('canvas'); c.width = W; c.height = H; c.getContext('2d').drawImage(photo, 0, 0, W, H);
    function once() {
      return new Promise(function (resolve, reject) {
        resolveRun = resolve;
        h.send({ image: c }).catch(reject);
        setTimeout(function () { if (resolveRun) { resolveRun = null; reject(new Error('timeout')); } }, 60000);
      });
    }
    var res = await once();                                                   // first pass finds the hand, the second pass (tracking) settles the landmarks on it
    if (res && res.multiHandLandmarks && res.multiHandLandmarks.length) { try { var res2 = await once(); if (res2 && res2.multiHandLandmarks && res2.multiHandLandmarks.length) res = res2; } catch (e2) { /* keep the first pass */ } }
    var hs = (res && res.multiHandLandmarks) || [];
    if (!hs.length) return null;
    var best = null, bestW = 0;
    hs.forEach(function (lm) { var w = Math.hypot((lm[5].x - lm[17].x) * W, (lm[5].y - lm[17].y) * H); if (w > bestW) { bestW = w; best = lm; } });
    var out = { lm: best, palm: bestW }; handMemo = { photo: photo, val: out };
    return out;
  }
  /* Inside the Claude preview page the hand files cannot be loaded, so Claude finds the finger from the photo instead. */
  var FIND_PROMPT = 'This photo shows a hand. Look at the hand closest to the camera. List its four fingers other than the thumb, in order starting from the finger next to the thumb: index, middle, ring, little. ' +
    'For each finger give: tip = the very end of the finger; base = the middle of the finger at its very bottom, where it joins the hand (level with the skin folds between the fingers); width = the thickness of the finger halfway between base and tip, as a fraction of the image width. ' +
    'All x and y values are fractions from 0 to 1 of the image width and height, from the top-left corner. ' +
    'Reply with only one JSON object: {"found":true,"fingers":[{"name":"index","tip":{"x":0.0,"y":0.0},"base":{"x":0.0,"y":0.0},"width":0.0},{"name":"middle",...},{"name":"ring",...},{"name":"little",...}]}. ' +
    'If the fingers are not clearly visible reply {"found":false}.';
  function isNum(v) { return typeof v === 'number' && isFinite(v); }
  function okFinger(f) { return f && f.tip && f.base && isNum(f.tip.x) && isNum(f.tip.y) && isNum(f.base.x) && isNum(f.base.y) && isNum(f.width) && f.width > 0.01 && f.width < 0.6; }
  async function claudeFinger() {
    var c = window.claude; if (!c || !c.use || !photoBlob) return null;
    var ai = await c.use('sample'); if (!ai) return null;
    var lim = await ai.limits(); if (!lim || !lim.images) return null;
    var r = await ai.json(FIND_PROMPT, { images: photoBlob });
    if (!r || r.found === false || !Array.isArray(r.fingers)) return null;
    var fs = r.fingers.filter(okFinger); if (!fs.length) return null;
    var f = null;
    r.fingers.forEach(function (x) { if (okFinger(x) && /ring/i.test(String(x.name || ''))) f = x; });
    if (!f && r.fingers.length >= 3 && okFinger(r.fingers[2])) f = r.fingers[2];
    if (!f) return null;
    var ws = fs.map(function (x) { return x.width; }).sort(function (p, q) { return p - q; }), med = ws[Math.floor(ws.length / 2)];
    return { base: f.base, tip: f.tip, width: Math.max(0.75 * med, Math.min(1.25 * med, f.width)) };   // a finger is about as thick as its neighbours
  }
  /* Measure the finger under a point from the photo itself: find the skin around the point, take the
     shortest way across it as the finger width, and the way along it as the finger direction. */
  var pix = null, pixFor = null;
  function pixels() { if (pixFor !== photo) { pix = photo.getContext('2d').getImageData(0, 0, W, H).data; pixFor = photo; } return pix; }
  function refineAt(x0, y0, hint, fwEst) {
    var d; try { d = pixels(); } catch (e) { return null; }
    var X = Math.max(4, Math.min(W - 5, Math.round(x0))), Y = Math.max(4, Math.min(H - 5, Math.round(y0)));
    var m = [0, 0, 0], q = [0, 0, 0], n = 0, i, k;
    for (var yy = -4; yy <= 4; yy++) for (var xx = -4; xx <= 4; xx++) { i = ((Y + yy) * W + X + xx) * 4; for (k = 0; k < 3; k++) { m[k] += d[i + k]; q[k] += d[i + k] * d[i + k]; } n++; }
    var sd = 0; for (k = 0; k < 3; k++) { m[k] /= n; sd += Math.sqrt(Math.max(0, q[k] / n - m[k] * m[k])); }
    var tol = Math.max(34, Math.min(62, 2.4 * sd / 3 * 1.7)), maxRun = Math.min(W, H) * 0.4;
    function inSkin(px, py) {
      var xi = Math.round(px), yi = Math.round(py); if (xi < 0 || yi < 0 || xi >= W || yi >= H) return false;
      var j = (yi * W + xi) * 4, dr = d[j] - m[0], dg = d[j + 1] - m[1], db = d[j + 2] - m[2];
      return Math.sqrt(dr * dr + dg * dg + db * db) < tol;
    }
    var tolW = Math.min(115, tol * 1.9);
    function col(px, py) { var xi = Math.max(0, Math.min(W - 1, Math.round(px))), yi = Math.max(0, Math.min(H - 1, Math.round(py))), j = (yi * W + xi) * 4; return [d[j], d[j + 1], d[j + 2]]; }
    function skinW(px, py) { var c = col(px, py), dr = c[0] - m[0], dg = c[1] - m[1], db = c[2] - m[2]; return Math.sqrt(dr * dr + dg * dg + db * db) < tolW; }
    function run(px, py, dx, dy) {                                           // walk until the colour leaves the skin range or jumps (an edge): gentle shading on the finger is allowed
      var t = 0, prev = col(px, py);
      while (t < maxRun) {
        var x1 = px + dx * t, y1 = py + dy * t; if (!skinW(x1, y1)) break;
        var c = col(x1, y1), jr = c[0] - prev[0], jg = c[1] - prev[1], jb = c[2] - prev[2];
        if (t >= 3 && Math.sqrt(jr * jr + jg * jg + jb * jb) > 52) break;
        if (((t / 1.5) | 0) % 2 === 0) prev = c;
        t += 1.5;
      }
      return t;
    }
    var cx = X, cy = Y, best = null;
    for (var it = 0; it < 3; it++) {
      best = null;
      for (var a = 0; a < 180; a += 3) {
        var r = a * Math.PI / 180, dx = Math.cos(r), dy = Math.sin(r), c = run(cx, cy, dx, dy) + run(cx, cy, -dx, -dy);
        if (!best || c < best.c) best = { c: c, dx: dx, dy: dy, a: run(cx, cy, dx, dy), b: run(cx, cy, -dx, -dy) };
      }
      cx += best.dx * (best.a - best.b) / 2; cy += best.dy * (best.a - best.b) / 2;   // move to the middle of the finger
    }
    if (!best || best.c < W * 0.02 || best.c > Math.min(W, H) * 0.3) return null;
    var ax = -best.dy, ay = best.dx;                                       // along the finger
    var up = run(cx, cy, ax, ay), down = run(cx, cy, -ax, -ay);
    if (hint) {                                                             // known direction of the fingertip
      if (ax * hint.dx + ay * hint.dy < 0) { ax = -ax; ay = -ay; }
      if (ax * hint.dx + ay * hint.dy < 0.9) { ax = hint.dx; ay = hint.dy; }  // measured direction is more than about 25 degrees off: trust the hint
    }
    else if (down < up) { ax = -ax; ay = -ay; }                            // otherwise the tip is where the finger ends sooner
    // walk from the ring towards the hand: the knuckle web is where the finger suddenly gets much wider
    var px = -ay, py = ax, web = -1, wide = 0, s;
    for (s = 0.25 * best.c; s < 5 * best.c; s += 0.25 * best.c) {
      var qx = cx - ax * s, qy = cy - ay * s;
      if (run(qx, qy, px, py) + run(qx, qy, -px, -py) > 1.6 * best.c) { if (++wide >= 2) { web = s - 0.25 * best.c; break; } } else wide = 0;
    }
    return { x: cx, y: cy, heading: Math.atan2(ax, -ay) * 180 / Math.PI, fw: best.c, tip: run(cx, cy, ax, ay), web: web };
  }
  /* A close-up of the finger is sent to Claude, which marks the two edges of the finger and the line along it.
     A close-up is much easier to read than the whole photo, so this gives the real finger width and direction. */
  var ZOOM_PROMPT = 'This is a close-up of one finger. The finger runs through the middle of the picture. Give four points as fractions of the picture width and height (0 to 1, from the top-left corner): ' +
    '"left" and "right" = the two side edges of the finger, directly across from each other, near the middle of the picture, so that the line between them crosses the finger straight (at a right angle to the finger); ' +
    '"top" and "bottom" = the centre line of the finger where it meets the top edge and the bottom edge of the picture; ' +
    '"web" = the middle of the skin fold at the very bottom of the finger, where the finger joins the rest of the hand (between this finger and the next ones). Leave "web" out if it is not in the picture. ' +
    'Reply with only one JSON object: {"left":{"x":0.0,"y":0.0},"right":{"x":0.0,"y":0.0},"top":{"x":0.0,"y":0.0},"bottom":{"x":0.0,"y":0.0},"web":{"x":0.0,"y":0.0}}.';
  function okPt(p) { return p && isNum(p.x) && isNum(p.y) && p.x > -0.05 && p.x < 1.05 && p.y > -0.05 && p.y < 1.05; }
  async function zoomFit(cx, cy, hint, fwEst) {
    var c = window.claude; if (!c || !c.use || !photo || !fwEst) return null;
    var ai = await c.use('sample'); if (!ai) return null;
    var lim = await ai.limits(); if (!lim || !lim.images) return null;
    var S = Math.round(Math.min(Math.min(W, H), Math.max(120, 4.4 * fwEst))), x0 = Math.max(0, Math.min(W - S, Math.round(cx - S / 2))), y0 = Math.max(0, Math.min(H - S, Math.round(cy - S / 2)));
    var cc = document.createElement('canvas'); cc.width = cc.height = 512;
    var cx2 = cc.getContext('2d'); cx2.imageSmoothingQuality = 'high'; cx2.drawImage(photo, x0, y0, S, S, 0, 0, 512, 512);
    var blob = await toBlob(cc, 'image/jpeg', 0.92); if (!blob) return null;
    var r = await ai.json(ZOOM_PROMPT, { images: blob });
    if (!r || !okPt(r.left) || !okPt(r.right) || !okPt(r.top) || !okPt(r.bottom)) return null;
    var wpx = Math.hypot((r.right.x - r.left.x) * S, (r.right.y - r.left.y) * S);
    if (wpx < 0.6 * fwEst || wpx > 1.5 * fwEst) return null;                // does not agree with the first estimate: do not trust it
    var mx = x0 + (r.left.x + r.right.x) / 2 * S, my = y0 + (r.left.y + r.right.y) / 2 * S;
    var vx = (r.top.x - r.bottom.x), vy = (r.top.y - r.bottom.y), vl = Math.hypot(vx, vy) || 1; vx /= vl; vy /= vl;
    if (vx * hint.dx + vy * hint.dy < 0) { vx = -vx; vy = -vy; }
    if (vx * hint.dx + vy * hint.dy < 0.85) { vx = hint.dx; vy = hint.dy; }  // direction more than about 30 degrees off the first estimate: keep the first one
    var shift = Math.hypot(mx - cx, my - cy);
    if (shift > 0.7 * fwEst) { mx = cx + (mx - cx) * 0.7 * fwEst / shift; my = cy + (my - cy) * 0.7 * fwEst / shift; }
    if (okPt(r.web)) {                                                       // a ring sits just above the knuckle web: put it there
      var wx = x0 + r.web.x * S, wy = y0 + r.web.y * S, al = (wx - mx) * vx + (wy - my) * vy;   // web position along the finger, from the middle point
      var px = mx + vx * al, py = my + vy * al, tx = px + vx * 0.62 * wpx, ty = py + vy * 0.62 * wpx;   // on the finger's middle line, 0.8 finger-widths above the web
      if (al < 0 && Math.hypot(tx - mx, ty - my) < 2.4 * wpx) { mx = tx; my = ty; }
    }
    return { x: mx, y: my, heading: Math.atan2(vx, -vy) * 180 / Math.PI, fw: wpx };
  }
  /* measure the finger under a point and put the ring where it really sits: on the middle line, just above the knuckle web */
  function steadyFit(rf, hint) {
    try {
      var r0 = rf.heading * Math.PI / 180, ux = Math.sin(r0), uy = -Math.cos(r0), qx = -uy, qy = ux, ms = [{ s: 0, l: 0, fw: rf.fw }];
      [-0.6, -0.3, 0.3, 0.6, 0.9].forEach(function (o) {
        var q = refineAt(rf.x + ux * o * rf.fw, rf.y + uy * o * rf.fw, hint, rf.fw);
        if (q && q.fw > 0.75 * rf.fw && q.fw < 1.5 * rf.fw) ms.push({ s: (q.x - rf.x) * ux + (q.y - rf.y) * uy, l: (q.x - rf.x) * qx + (q.y - rf.y) * qy, fw: q.fw });
      });
      if (ms.length < 4) return rf;
      var ws = ms.map(function (m) { return m.fw; }).sort(function (a, b) { return a - b; }), fwB = ws[Math.floor(ws.length * 0.75)];       // shaded edges make a measurement too small, rarely too big
      var good = ms.filter(function (m) { return m.fw >= 0.88 * fwB; });
      if (good.length < 3) return rf;
      var n = good.length, ss = 0, sl = 0, sss = 0, ssl = 0, i;
      for (i = 0; i < n; i++) { ss += good[i].s; sl += good[i].l; sss += good[i].s * good[i].s; ssl += good[i].s * good[i].l; }
      var den = n * sss - ss * ss; if (Math.abs(den) < 1e-6) return rf;
      var k = (n * ssl - ss * sl) / den, l0 = (sl - k * ss) / n;
      k = Math.max(-0.2, Math.min(0.2, k)); l0 = Math.max(-0.3 * rf.fw, Math.min(0.3 * rf.fw, l0));
      var fw2 = Math.max(0.85 * rf.fw, Math.min(1.35 * rf.fw, fwB));
      var dx = ux + k * qx, dy = uy + k * qy;
      var out = { x: rf.x + qx * l0, y: rf.y + qy * l0, heading: Math.atan2(dx, -dy) * 180 / Math.PI, fw: fw2, tip: rf.tip, web: rf.web };
      return edgeCentre(out) || out;
    } catch (e) { return rf; }
  }
  /* Skin is red-orange; a floor, wall or cloth beside the finger usually is not. Find where the redness falls away on each side of the finger. */
  function edgeCentre(f) {
    try {
      var d = pixels(), r0 = f.heading * Math.PI / 180, ux = Math.sin(r0), uy = -Math.cos(r0), qx = -uy, qy = ux, half = Math.round(f.fw * 0.95), pts = [];
      function red(x, y) { var xi = Math.round(x), yi = Math.round(y); if (xi < 0 || yi < 0 || xi >= W || yi >= H) return null; var j = (yi * W + xi) * 4; return d[j] - (d[j + 1] + d[j + 2]) / 2; }
      [-0.6, -0.2, 0.2, 0.6].forEach(function (so) {
        var cx = f.x + ux * so * f.fw, cy = f.y + uy * so * f.fw, prof = [], t, k;
        for (t = -half; t <= half; t++) { var a = 0, c = 0; for (k = -3; k <= 3; k += 3) { var v = red(cx + qx * t + ux * k, cy + qy * t + uy * k); if (v !== null) { a += v; c++; } } prof.push(c ? a / c : null); }
        function edge(dir) {
          var best = 0, at = -1;
          for (var m = Math.round(0.3 * f.fw); m <= Math.min(half - 10, Math.round(0.85 * f.fw)); m++) {
            var i0 = half + dir * (m - 9), i1 = half + dir * (m + 9);
            if (prof[i0] == null || prof[i1] == null) continue;
            var drop = prof[i0] - prof[i1]; if (drop > best) { best = drop; at = m; }
          }
          return best > 22 ? at : -1;
        }
        var L = edge(-1), R = edge(1);
        if (L > 0 && R > 0) pts.push({ s: so * f.fw, l: (R - L) / 2, w: L + R });
      });
      if (pts.length < 3) return null;
      var ws = pts.map(function (p) { return p.w; }).sort(function (a, b) { return a - b; }), w = ws[Math.floor(ws.length / 2)];
      if (w < 0.8 * f.fw || w > 1.35 * f.fw) return null;
      var n = pts.length, ss = 0, sl = 0, sss = 0, ssl = 0, i;
      for (i = 0; i < n; i++) { ss += pts[i].s; sl += pts[i].l; sss += pts[i].s * pts[i].s; ssl += pts[i].s * pts[i].l; }
      var den = n * sss - ss * ss; if (Math.abs(den) < 1e-6) return null;
      var kk = Math.max(-0.2, Math.min(0.2, (n * ssl - ss * sl) / den)), l0 = Math.max(-0.3 * f.fw, Math.min(0.3 * f.fw, (sl - kk * ss) / n));
      var dx = ux + kk * qx, dy = uy + kk * qy;
      return { x: f.x + qx * l0, y: f.y + qy * l0, heading: Math.atan2(dx, -dy) * 180 / Math.PI, fw: w * 0.95, tip: f.tip, web: f.web };
    } catch (e) { return null; }
  }
  function fitToFinger(x, y, hint, fwEst, lo, hi, webPt) {
    var rf = refineAt(x, y, hint, fwEst);
    cv.setAttribute('data-fit', rf ? 'range ' + Math.round(rf.fw) + ' vs ' + Math.round(fwEst) : 'null');
    if (!rf || rf.fw < lo * fwEst || rf.fw > hi * fwEst) return null;
    var r0 = rf.heading * Math.PI / 180, r2 = refineAt(rf.x + Math.sin(r0) * 0.7 * rf.fw, rf.y - Math.cos(r0) * 0.7 * rf.fw, hint, rf.fw);   // a second measurement further up the finger must agree, else two fingers may have merged
    if (r2 && Math.abs(r2.fw - rf.fw) > 0.3 * rf.fw) return null;
    rf = steadyFit(rf, hint);                                                 // one measurement can be fooled by a shaded edge: measure along the finger and fit a straight middle line through all of them
    cv.setAttribute('data-fit', [Math.round(rf.x), Math.round(rf.y), Math.round(rf.heading), Math.round(rf.fw)].join(','));
    var rad = rf.heading * Math.PI / 180, ux = Math.sin(rad), uy = -Math.cos(rad), px = rf.x, py = rf.y;
    if (webPt) {                                                              // the web (where the finger joins the hand) is known: the ring sits 0.75 finger-widths above it, on the middle line
      var al = (webPt.x - rf.x) * ux + (webPt.y - rf.y) * uy, d = al + 0.75 * rf.fw;
      if (Math.abs(d) < 3 * rf.fw) { px += ux * d; py += uy * d; }
    }
    return { x: px, y: py, heading: rf.heading, fw: rf.fw };
  }
  async function localPreview() {
    placed = false; manual = false; hand = null;
    try { hand = await detect(); } catch (err) { hand = null; }
    if (hand) {
      var a = hand.lm[RING_FINGER], b = hand.lm[RING_FINGER + 1];
      var ax = a.x * W, ay = a.y * H, bx = b.x * W, by = b.y * H;
      ring.x = ax + 0.62 * (bx - ax); ring.y = ay + 0.62 * (by - ay);   // a ring sits a little above the web of the finger, not right on it
      ring.heading = Math.atan2(bx - ax, -(by - ay)) * 180 / Math.PI;
      cv.setAttribute('data-lm', [5,9,13,14,17].map(function (i) { return Math.round(hand.lm[i].x * W) + ':' + Math.round(hand.lm[i].y * H); }).join(' '));
      ppm = hand.palm / 74;   // index knuckle to little-finger knuckle is about 68 mm
      var hx = Math.sin(ring.heading * Math.PI / 180), hy = -Math.cos(ring.heading * Math.PI / 180);
      // measure the real finger from the pixels: try a few spots along the finger (the first one can sit on the shadow between two fingers)
      var fit = null, tryT = [0.52, 0.7, 0.85, 0.38], ti, sx0, sy0;
      for (ti = 0; ti < tryT.length && !fit; ti++) {
        sx0 = ax + tryT[ti] * (bx - ax); sy0 = ay + tryT[ti] * (by - ay);
        fit = fitToFinger(sx0, sy0, { dx: hx, dy: hy }, FINGER_MM * ppm, 0.6, 2.6);
      }
      if (fit) {
        var fr = fit.heading * Math.PI / 180, fux = Math.sin(fr), fuy = -Math.cos(fr), along = (ring.x - fit.x) * fux + (ring.y - fit.y) * fuy;
        ring.x = fit.x + fux * along; ring.y = fit.y + fuy * along; ring.heading = fit.heading; // stay on the middle line of the finger, at the usual spot
        // cross-check the pixel measurement with the hand's own proportions (finger segment length and palm width), so dark or hairy skin cannot make the ring tiny
        var seg = Math.hypot(bx - ax, by - ay), expFw = (seg * 0.4 + FINGER_MM * hand.palm / 74) / 2, fwUse = Math.max(expFw * 0.85, Math.min(expFw * 1.2, fit.fw));
        ppm = fwUse * 1.08 / FINGER_MM;
        cv.setAttribute('data-fw', [Math.round(fit.fw), Math.round(expFw), Math.round(fwUse)].join(','));
      }
      placed = true;
    } else {
      var cl = null;
      try { cl = await claudeFinger(); } catch (err) { cl = null; }
      if (cl) {
        var tdx = (cl.tip.x - cl.base.x) * W, tdy = (cl.tip.y - cl.base.y) * H, tl = Math.hypot(tdx, tdy) || 1;
        ring.x = (cl.base.x + 0.1 * (cl.tip.x - cl.base.x)) * W; ring.y = (cl.base.y + 0.1 * (cl.tip.y - cl.base.y)) * H;   // a ring sits low on the finger, close to its bottom
        ring.heading = Math.atan2(tdx, -tdy) * 180 / Math.PI;
        ppm = cl.width * W / FINGER_MM;     // finger width in pixels / 16 mm
        try {
          var z = await zoomFit(ring.x, ring.y, { dx: tdx / tl, dy: tdy / tl }, cl.width * W);
          if (z) { ring.x = z.x; ring.y = z.y; ring.heading = z.heading; ppm = z.fw / FINGER_MM; }
        } catch (err) { /* keep the first estimate */ }
        // the finger is measured from the pixels of the photo itself, starting a little further up the finger where it is clean
        var sx = (cl.base.x + 0.3 * (cl.tip.x - cl.base.x)) * W, sy = (cl.base.y + 0.3 * (cl.tip.y - cl.base.y)) * H, hrad = ring.heading * Math.PI / 180;
        var fit2 = fitToFinger(sx, sy, { dx: Math.sin(hrad), dy: -Math.cos(hrad) }, ppm * FINGER_MM, 0.5, 2.3, { x: cl.base.x * W, y: cl.base.y * H });
        if (fit2) { ring.x = fit2.x; ring.y = fit2.y; ring.heading = fit2.heading; ppm = fit2.fw * 1.08 / FINGER_MM; }
        placed = true; hand = { viaClaude: true };
      } else { ring.x = W / 2; ring.y = H / 2; ring.heading = 0; ppm = 0; placed = true; manual = true; }
    }
    draw();
    return !!hand;
  }

  /* ---- AI try-on: the Hugging Face Space (Gradio) or the FastAPI backend ---- */
  function toBlob(c, type, q) { return new Promise(function (r) { c.toBlob(r, type, q); }); }
  // the selected ring on a plain white square, big enough for the AI model to see its detail
  async function jewelleryBlob() {
    var img = cuts[sel.id], c = document.createElement('canvas'); c.width = c.height = 1024;
    var x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, 1024, 1024);
    var k = Math.min(820 / img.naturalWidth, 820 / img.naturalHeight);
    x.imageSmoothingQuality = 'high';
    x.drawImage(img, (1024 - img.naturalWidth * k) / 2, (1024 - img.naturalHeight * k) / 2, img.naturalWidth * k, img.naturalHeight * k);
    return toBlob(c, 'image/jpeg', 0.93);
  }
  async function fetchResult(url) {
    try { var r = await fetch(url); if (!r.ok) throw new Error('http ' + r.status); return { blob: await r.blob() }; }
    catch (err) { return { url: url }; }       // the image host may not allow reading; we can still show it
  }
  function aiCat() { var c = ((catItem[selId] || {}).cat) || 'Rings'; return /earring/i.test(c) ? 'earrings' : /bracelet|kada/i.test(c) ? 'bracelet' : /chain|necklace|set/i.test(c) ? 'necklace' : 'ring'; }
  function catalogBlob(id) {
    return new Promise(function (res, rej) {
      var im = new Image(); im.onload = function () {
        var c = document.createElement('canvas'); c.width = c.height = 1024; var x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, 1024, 1024);
        var k = Math.min(940 / im.naturalWidth, 940 / im.naturalHeight); x.imageSmoothingQuality = 'high';
        x.drawImage(im, (1024 - im.naturalWidth * k) / 2, (1024 - im.naturalHeight * k) / 2, im.naturalWidth * k, im.naturalHeight * k); toBlob(c, 'image/jpeg', 0.93).then(res, rej);
      }; im.onerror = function () { rej(new Error('piece photo')); }; im.src = (catItem[id] || {}).img;
    });
  }
  /* Google Gemini image editing, called straight from the browser (free tier). Key lives in config.js: restrict it to this website's address in Google AI Studio. */
  var GEM_PLACE = {
    ring: 'Put the exact ring from IMAGE 2 on the ring finger of the hand in IMAGE 1 (use the most clearly visible finger if the ring finger is hidden). The band must wrap fully around the finger in correct perspective, with the stone or setting on top, sized to the real finger width.',
    earrings: 'Put the exact earrings from IMAGE 2 on the visible earlobes of the person in IMAGE 1, respecting ear anatomy, hair and scale.',
    bracelet: 'Put the exact bracelet or kada from IMAGE 2 around the wrist in IMAGE 1, following the wrist angle and perspective, partly hidden behind the wrist where it curves away.',
    necklace: 'Put the exact chain, necklace or necklace set from IMAGE 2 around the neck of the person in IMAGE 1, hanging naturally over the collarbone with correct length and drape.'
  };
  function blobB64(b) { return new Promise(function (res, rej) { var r = new FileReader(); r.onload = function () { res(String(r.result).split(',')[1]); }; r.onerror = function () { rej(new Error('read')); }; r.readAsDataURL(b); }); }
  async function geminiGenerate(cat, jb) {
    var prompt = 'Edit IMAGE 1 (the customer photo) into a photorealistic jewellery try-on using IMAGE 2 (the exact jewellery product). ' + (GEM_PLACE[cat] || GEM_PLACE.ring) +
      ' Copy the jewellery design exactly: same shape, stones, metal colour and proportions. Match the photo\'s light, colour temperature and sharpness; add realistic contact shadows, reflections and a slight skin indentation where the metal touches. ' +
      'Do NOT change anything else: keep the person, skin, hands, face, hair, clothes, pose, background and framing identical to IMAGE 1. No text, no watermark, no border. Return only the edited photo.';
    var body = { contents: [{ parts: [{ text: prompt }, { inline_data: { mime_type: 'image/jpeg', data: await blobB64(photoBlob) } }, { inline_data: { mime_type: 'image/jpeg', data: await blobB64(jb) } }] }], generationConfig: { responseModalities: ['IMAGE'] } };
    var model = CFG.geminiModel || 'gemini-2.5-flash-image';
    var r = await fetch('https://generativelanguage.googleapis.com/v1beta/models/' + model + ':generateContent?key=' + encodeURIComponent(CFG.geminiKey), { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
    if (!r.ok) { var m = 'AI service error ' + r.status; try { m = (await r.json()).error.message || m; } catch (e) { /* keep */ } throw new Error(m); }
    var j = await r.json(), parts = (((j.candidates || [])[0] || {}).content || {}).parts || [], img = null;
    parts.forEach(function (p) { var d = p.inlineData || p.inline_data; if (d && d.data) img = d; });
    if (!img) throw new Error('AI returned no image');
    var bin = atob(img.data), arr = new Uint8Array(bin.length); for (var i = 0; i < bin.length; i++) arr[i] = bin.charCodeAt(i);
    return { blob: new Blob([arr], { type: img.mimeType || img.mime_type || 'image/png' }) };
  }
  /* Puter.js: free for the shop (each customer's own free Puter account pays for its AI use). It polishes the on-device result, so ring position and size stay exactly as placed. */
  if (CFG.puter) { var pbtn = document.getElementById('photoreal'); if (pbtn) { pbtn.hidden = true; pbtn.style.display = 'none'; } }
  var PUTER_SRC = 'https://js.puter.com/v2/', puterLoad = null;
  function loadPuter() {
    if (window.puter) return Promise.resolve(window.puter);
    if (!puterLoad) puterLoad = new Promise(function (res, rej) { var sc = document.createElement('script'); sc.src = PUTER_SRC; sc.onload = function () { window.puter ? res(window.puter) : rej(new Error('puter')); }; sc.onerror = function () { puterLoad = null; rej(new Error('puter script')); }; document.head.appendChild(sc); });
    return puterLoad;
  }
  var PUTER_PROMPT = 'This photo is a hand with a ring already placed on the finger. Make that ring look like a real photographed ring that is actually worn: real polished metal with natural reflections (not flat, not plastic), the band wrapping round the finger and disappearing behind its sides, a soft contact shadow and slight skin pressure where the metal touches, individually visible diamonds, and the photo\'s own light, colour temperature, grain and sharpness. Keep the ring exactly where it is, with the same design, shape, size, stone layout and metal colours. Do not make the ring bigger. Keep the hand, skin, fingers, background and framing identical, pixel for pixel. No text, no border. Return only the edited photo.';
  function puterPromptFor(cat) {
    if (cat === 'ring' || !cat) return PUTER_PROMPT;
    var what = cat === 'earrings' ? 'pair of earrings' : cat === 'bracelet' ? 'bracelet or kada' : 'necklace or chain';
    var how = cat === 'earrings' ? 'hanging naturally from the earlobes, following the ear and hair' : cat === 'bracelet' ? 'wrapping round the wrist, partly hidden behind it where it curves away' : 'lying on the collarbone and neck, hanging with a natural drape';
    return 'This photo is a person with a ' + what + ' already placed on them. Make that jewellery look like a real photographed piece that is actually worn: real polished metal and stones with natural reflections (not flat, not plastic), ' + how + ', with soft contact shadows, individually visible stones, and the photo\'s own light, colour temperature, grain and sharpness. Keep the piece exactly where it is, with the same design, shape, size, stone layout and metal colours. Do not make it bigger. Keep the person, skin, hair, clothes, background and framing identical, pixel for pixel. No text, no border. Return only the edited photo.';
  }
  /* Pollinations (free, no sign-in): the on-device result is sent to its image-edit endpoint; the first model that answers is used. */
  async function pollinationsPolish(cat) {
    var sc = Math.min(1, 1024 / Math.max(cv.width, cv.height)), c = document.createElement('canvas'); c.width = Math.round(cv.width * sc); c.height = Math.round(cv.height * sc);
    var wasWm = wmOn; wmOn = false; draw(); c.getContext('2d').drawImage(cv, 0, 0, c.width, c.height); wmOn = wasWm;
    var blob = await new Promise(function (r) { c.toBlob(r, 'image/jpeg', 0.92); });
    var models = CFG.pollModels && CFG.pollModels.length ? CFG.pollModels : ['klein', 'kontext', 'gptimage'], lastErr = null, url = CFG.pollUrl || 'https://gen.pollinations.ai/v1/images/edits';
    for (var mi = 0; mi < models.length; mi++) {
      try {
        var fd = new FormData(); fd.append('image', blob, 'photo.jpg'); fd.append('prompt', puterPromptFor(cat)); fd.append('model', models[mi]);
        var h = {}; if (CFG.pollKey) h.Authorization = 'Bearer ' + CFG.pollKey;
        var r = await fetch(url, { method: 'POST', body: fd, headers: h }), ct = r.headers.get('content-type') || '';
        if (r.ok && /image\//.test(ct)) return URL.createObjectURL(await r.blob());
        var tx = await r.text();
        if (r.ok) { try { var j = JSON.parse(tx), d0 = j.data && j.data[0]; if (d0 && d0.b64_json) return 'data:image/png;base64,' + d0.b64_json; if (d0 && d0.url) return d0.url; } catch (e1) { /* not json */ } }
        lastErr = new Error('Pollinations ' + r.status + ' ' + tx.slice(0, 120));
        if (r.status === 401 || r.status === 402 || r.status === 429) throw lastErr;   // no allowance / rate limit: the other models would fail too
      } catch (e) { lastErr = e; if (/Pollinations (401|402|429)/.test(String(e && e.message))) throw e; }
    }
    throw lastErr || new Error('Pollinations returned no image');
  }

  /* Hugging Face free Spaces (FLUX.2 Klein / FLUX.1 Kontext edit): the on-device result is sent to the Space through the Gradio client. Customers use the shared free GPU quota; on any failure the next Space is tried, then the on-device result stays. */
  function hfResultUrl(o) {
    if (!o) return null;
    if (Array.isArray(o)) return hfResultUrl(o[0]);
    if (typeof o === 'string') { if (/^(https?:|data:|blob:)/.test(o)) return o; if (/^\[/.test(o)) { try { return hfResultUrl(JSON.parse(o)); } catch (e) {} } return 'data:image/png;base64,' + o.replace(/^"|"$/g, ''); }
    if (o.url) return o.url; if (o.path && o.path.indexOf('http') === 0) return o.path; if (o.image) return hfResultUrl(o.image);
    return null;
  }
  var hfClients = {};
  async function hfPolish(cat) {
    var sc = Math.min(1, 768 / Math.max(cv.width, cv.height)), w = Math.max(256, Math.round(cv.width * sc / 16) * 16), h = Math.max(256, Math.round(cv.height * sc / 16) * 16);
    var c = document.createElement('canvas'); c.width = w; c.height = h;
    var wasWm = wmOn; wmOn = false; draw(); c.getContext('2d').drawImage(cv, 0, 0, w, h); wmOn = wasWm;
    var blob = await new Promise(function (r) { c.toBlob(r, 'image/jpeg', 0.92); });
    var b64 = c.toDataURL('image/jpeg', 0.92).split(',')[1], prompt = puterPromptFor(cat);
    var spaces = CFG.hfSpaces && CFG.hfSpaces.length ? CFG.hfSpaces : ['prithivMLmods/Flux.2-Klein-Edit-Ultra-Fast', 'mcp-tools/FLUX.1-Kontext-Dev'], lastErr = null;
    var mod = await Promise.race([import(GRADIO), new Promise(function (_, rej) { setTimeout(function () { rej(new Error('Gradio client not reachable')); }, 30000); })]);
    for (var i = 0; i < spaces.length; i++) {
      var sp = spaces[i];
      try {
        var client = hfClients[sp] || (hfClients[sp] = await mod.Client.connect(sp, CFG.hfToken ? { hf_token: CFG.hfToken } : {}));
        var api = null; try { var va = await client.view_api(); var names = Object.keys((va && va.named_endpoints) || {}); api = names.indexOf('/infer') >= 0 ? '/infer' : names[0]; } catch (ev) { api = '/infer'; }
        var res;
        if (/klein/i.test(sp)) {
          var imgs = [b64], pr = prompt;
          try {                                       // second picture = the real piece (front/side views), so the AI keeps its exact design instead of inventing one
            var rb = cat === 'ring' && cuts[sel.id] ? await jewelleryBlob() : await catalogBlob(selId), rim = await new Promise(function (ok, no) { var im2 = new Image(); im2.onload = function () { ok(im2); }; im2.onerror = no; im2.src = URL.createObjectURL(rb); });
            var rc = document.createElement('canvas'); rc.width = rc.height = 512; rc.getContext('2d').drawImage(rim, 0, 0, 512, 512); imgs.push(rc.toDataURL('image/jpeg', 0.9).split(',')[1]);
            pr = 'Image 1 is a photo of a hand. Image 2 is the exact ' + (cat === 'ring' ? 'ring' : 'jewellery piece') + ' to wear. Make image 1 a photorealistic photo where the exact ' + (cat === 'ring' ? 'ring' : 'piece') + ' from image 2 is really worn, in the same place, size and angle as the rough ring already shown in image 1. Copy the design from image 2 exactly: same shape, same stone layout, same gold trim and metal colours. Real polished white metal with sharp natural reflections, individually sparkling faceted diamonds, the band wrapping round the finger with correct perspective and disappearing behind its sides, soft contact shadow and ambient occlusion on the skin. Keep the hand, skin, fingers, background, lighting and framing of image 1 unchanged. No text.';
          } catch (er) { /* no reference picture: the single-image prompt is used */ }
          res = await client.predict(api, { prompt: pr, images_b64_json: JSON.stringify(imgs), seed: 42, randomize_seed: true, width: w, height: h, steps: 4, guidance_scale: 1 });
        } else res = await client.predict(api, { input_image: blob, prompt: prompt, seed: 0, randomize_seed: true, guidance_scale: 2.5, steps: 24 });
        var url = hfResultUrl(res && res.data && res.data[0]);
        if (url) return url;
        lastErr = new Error('HF ' + sp + ' returned no image');
      } catch (e) {
        lastErr = e; delete hfClients[sp];
        var tx = ''; try { tx = String((e && (e.message || e.detail)) || '') + ' ' + JSON.stringify(e); } catch (e2) { tx = String(e); }
        if (/quota|exceeded your|too many requests|429/i.test(tx)) { window.__njAiErr = 'HF quota: ' + tx.slice(0, 160); throw e; }
        window.__njAiErr = sp + ': ' + tx.slice(0, 200);
      }
    }
    throw lastErr || new Error('HF returned no image');
  }
  async function puterPolish(cat) {         // draws the on-device result, sends it to Puter, returns the polished picture
    if (CFG.provider === 'hf') return hfPolish(cat);
    if (CFG.provider === 'pollinations') return pollinationsPolish(cat);
    var P = await loadPuter();
    var sc = Math.min(1, 1280 / Math.max(cv.width, cv.height)), c = document.createElement('canvas'); c.width = Math.round(cv.width * sc); c.height = Math.round(cv.height * sc);
    var wasWm = wmOn; wmOn = false; draw();          // send the photo without our watermark, or the AI copies it
    var cx = c.getContext('2d'); cx.drawImage(cv, 0, 0, c.width, c.height);
    wmOn = wasWm;
    var b64 = c.toDataURL('image/jpeg', 0.92).split(',')[1];
    var models = (CFG.puterModels && CFG.puterModels.length ? CFG.puterModels : [CFG.puterModel || 'google/gemini-3.1-flash-lite-image']), lastErr = null;
    for (var mi = 0; mi < models.length; mi++) {   // cheapest model first; a failure other than 'no allowance' moves on to the next one
      try {
        var img = await P.ai.txt2img(puterPromptFor(cat), { model: models[mi], input_image: b64, input_image_mime_type: 'image/jpeg' });
        if (img && img.src) return img.src;
        lastErr = new Error('Puter returned no image');
      } catch (e) {
        lastErr = e; var txt = ''; try { txt = (e && (e.code || e.message || (e.error && (e.error.code || e.error.message)))) + ' ' + JSON.stringify(e); } catch (e2) { txt = String(e); }
        if (/insufficient|402|funds|allowance|quota/i.test(txt)) throw e;   // allowance used up: the other models would fail too
      }
    }
    throw lastErr || new Error('Puter returned no image');
  }
  async function puterSignIn() {         // must run straight from the button tap, or the browser blocks the sign-in window
    if (CFG.provider === 'pollinations' || CFG.provider === 'hf') return true;          // no account needed
    var P = await loadPuter();
    if (P.auth && P.auth.isSignedIn && P.auth.isSignedIn()) return true;
    await P.auth.signIn(); return true;
  }
  if (CFG.puter && CFG.provider !== 'pollinations' && CFG.provider !== 'hf') loadPuter().catch(function () { /* the on-device result is used instead */ });   // load early so the sign-in window opens straight from the Generate tap
  /* daily limit for the photoreal AI: counted in this browser, resets at midnight on the customer's phone */
  function aiDayKey() { var d = new Date(); return d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate(); }
  function aiUsedToday() { try { var o = JSON.parse(localStorage.getItem('nj_ai_day') || '{}'); return o.d === aiDayKey() ? (o.n || 0) : 0; } catch (e) { return 0; } }
  function aiCountOne() { try { localStorage.setItem('nj_ai_day', JSON.stringify({ d: aiDayKey(), n: aiUsedToday() + 1 })); } catch (e) { /* storage blocked: no daily count */ } }
  function aiLimit() { return CFG.dailyLimit > 0 ? CFG.dailyLimit : 12; }
  function wantAI() { if (CFG.puter) return true; var b = document.getElementById('aiOpt'); return !!(b && b.checked); }   // with Puter the photoreal AI is automatic: no tick box
  async function aiGenerate() {
    var cat = aiCat();
    var jb = cat === 'ring' && cuts[sel.id] ? await jewelleryBlob() : await catalogBlob(selId);
    if (CFG.geminiKey) return geminiGenerate(cat, jb);
    var customer = new File([photoBlob], 'customer-photo.jpg', { type: 'image/jpeg' });
    var jewel = new File([jb], sel.id + '.jpg', { type: 'image/jpeg' });
    if (API) {
      var form = new FormData(); form.append('customer_photo', customer); form.append('jewellery_photo', jewel); form.append('category', cat);
      var r = await fetch(API + '/api/felo/try-on', { method: 'POST', body: form });
      if (!r.ok) { var m = 'AI service error'; try { m = (await r.json()).detail || m; } catch (e) {} throw new Error(m); }
      return { blob: await r.blob() };
    }
    if (!SPACE) throw new Error('AI try-on is not connected');
    var giveUp = new Promise(function (_, rej) { setTimeout(function () { rej(new Error('AI service not reachable')); }, 30000); });
    var mod = await Promise.race([import(GRADIO), giveUp]);
    var client = await Promise.race([mod.Client.connect(SPACE), giveUp]);
    var res = CFG.spaceKind === 'omnitry'
      ? await client.predict('/generate', [customer, jewel, ({ ring: 'ring', earrings: 'earrings', bracelet: 'bracelet', necklace: 'necklace' })[cat] || 'ring', CFG.aiSteps || 20, 30, -1])   // OmniTry (free ZeroGPU Space): person photo, object photo, object class, steps, guidance, seed
      : await client.predict('/try_on', [customer, jewel, cat]);
    var out = res && res.data && res.data[0], url = typeof out === 'string' ? out : (out && (out.url || out.path));
    if (!url) throw new Error('AI service returned no image');
    return fetchResult(url);
  }
  function showImage(src) {
    return new Promise(function (res, rej) {
      var im = new Image(); im.crossOrigin = 'anonymous';
      im.onload = function () {
        var src_ = this;
        var sc = Math.min(1, 1100 / Math.max(src_.naturalWidth, src_.naturalHeight));
        W = Math.round(src_.naturalWidth * sc); H = Math.round(src_.naturalHeight * sc);
        var c = document.createElement('canvas'); c.width = W; c.height = H; c.getContext('2d').drawImage(src_, 0, 0, W, H);
        photo = c; placed = false; cv.width = W; cv.height = H; draw(); res();
      };
      im.onerror = function () {
        if (im.crossOrigin) { var retry = new Image(); retry.onload = function () { im.onload.call(retry); }; retry.onerror = function () { rej(new Error('image')); }; retry.src = src; }   // host without CORS: still show it
        else rej(new Error('image'));
      };
      im.src = src;
    });
  }
  var originalPhoto = null;
  async function generateOther() {
    generating = true; $('#generate').disabled = true; $('#save').disabled = true; overlay = null;
    photo = originalPhoto; W = photo.width; H = photo.height; cv.width = W; cv.height = H;
    var name = (catItem[selId] || {}).name || 'piece', err = null;
    setBusy(true, 'Placing ' + name + ' on you…'); setStatus('Generating…');
    var wait = new Promise(function (r) { setTimeout(r, 1500); });
    var aiDone = false;
    var usePuter = !!CFG.puter && !(API || SPACE || CFG.geminiKey), puterOk = false, limitHit = false;
    if (usePuter && aiUsedToday() >= aiLimit()) { limitHit = true; usePuter = false; }
    if (usePuter) { try { setBusy(true, 'Getting the photoreal AI ready…'); puterOk = await puterSignIn(); } catch (e8) { puterOk = false; if (window.console) console.warn('Puter sign-in failed:', e8); } setBusy(true, 'Placing ' + name + ' on you…'); }
    if (!!(API || SPACE || CFG.geminiKey) && (CFG.useAI === true || wantAI())) {
      try {
        setBusy(true, 'Creating your try-on with AI. This can take up to a minute. Please keep this page open.');
        var tmo = new Promise(function (_, rej) { setTimeout(function () { rej(new Error('timeout')); }, 270000); });
        var o2 = await Promise.race([aiGenerate(), tmo]);
        if (o2.blob) await showImage(URL.createObjectURL(o2.blob)); else { openUrl = o2.url; await showImage(o2.url).catch(function () { photo = originalPhoto; }); }
        aiDone = true; overlay = null;
      } catch (e2) { if (window.console) console.warn('AI try-on failed:', e2); photo = originalPhoto; W = photo.width; H = photo.height; cv.width = W; cv.height = H; setBusy(true, 'Placing ' + name + ' on you…'); }
    }
    if (!aiDone) { try { overlay = await window.NJTry.run(selId, photo, W, H, photoBlob); } catch (e) { err = e; overlay = null; } }
    await wait; draw();
    if (usePuter && puterOk && !aiDone && overlay && !err) {
      try {
        setBusy(true, 'Making it photoreal with AI. This can take up to a minute. Please keep this page open.'); setStatus('Generating…');
        var pu2 = await Promise.race([puterPolish(aiCat()), new Promise(function (_, rej) { setTimeout(function () { rej(new Error('timeout')); }, 180000); })]);
        await showImage(pu2); overlay = null; aiDone = true; aiCountOne();
      } catch (e9) { if (window.console) console.warn('Puter AI failed:', e9); draw(); }
    }
    setBusy(false); generating = false; $('#generate').disabled = false; $('#generate').textContent = '✦ Generate try-on';
    if (err) setStatus(err.message && !/^(image |load |timeout|no try)/.test(err.message) ? err.message : 'Sorry, I could not place this piece on that photo. Please try a clearer photo.', true);
    else { setStatus(aiDone ? 'Your photoreal AI try-on is ready. Please check the piece details against the real piece.' : (limitHit ? 'You have used today\'s ' + aiLimit() + ' photoreal AI tries, so this is the quick preview made on your device. Please try the photoreal version again tomorrow.' : (CFG.puter ? 'The photoreal AI could not be reached (free sign-in needed, or the free allowance is used up), so this is the quick preview made on your device.' : 'Your try-on is ready. Colours can look slightly different on screen.'))); $('#save').disabled = false; $('#shareWa').disabled = false; }
  }
  async function generate() {
    if (!photo || generating) return;
    wmOn = true; $('#resultBox').hidden = false; $('#shareWa').disabled = true;
    setTimeout(function () { $('#resultBox').scrollIntoView({ behavior: 'smooth', block: 'start' }); }, 80);
    if (selKind !== 'ring') return generateOther();
    generating = true; $('#generate').disabled = true; $('#save').disabled = true; openUrl = null;
    if (originalPhoto) { photo = originalPhoto; W = photo.width; H = photo.height; cv.width = W; cv.height = H; }
    var inClaude = !!(window.claude && window.claude.use);          // the Claude preview page cannot reach the AI service
    var usePuter = !!CFG.puter && wantAI() && !(API || SPACE || CFG.geminiKey), puterOk = false;
    var limitHit = usePuter && aiUsedToday() >= aiLimit();
    if (limitHit) usePuter = false;
    if (usePuter) { try { setBusy(true, 'Getting the photoreal AI ready…'); puterOk = await puterSignIn(); } catch (e5) { puterOk = false; if (window.console) console.warn('Puter sign-in failed:', e5); } }
    var useAI = !!(API || SPACE || CFG.geminiKey) && (CFG.useAI === true || wantAI()), done = false;   // AI image model only when config.js turns it on; the default keeps your photo exactly as it is
    try {
      if (useAI) {
        setBusy(true, 'Creating your try-on with AI. This can take up to a minute. Please keep this page open.');
        setStatus('Generating…');
        var timeout = new Promise(function (_, rej) { setTimeout(function () { rej(new Error('timeout')); }, 270000); });
        var out = await Promise.race([aiGenerate(), timeout]);
        if (out.blob) { var u = URL.createObjectURL(out.blob); await showImage(u); }
        else { openUrl = out.url; await showImage(out.url).catch(function () { photo = originalPhoto; }); }
        setStatus('Your AI try-on is ready. Please check the ring details against the real ring.');
        done = true;
      }
    } catch (err) {
      if (window.console) console.warn('AI try-on failed:', err);
    }
    if (!done) {
      setBusy(true, 'Placing the ring on your finger…');
      var wait = new Promise(function (r) { setTimeout(r, 1500); });
      photo = originalPhoto; W = photo.width; H = photo.height; cv.width = W; cv.height = H;
      var found = await localPreview(); await wait;
      var puterDone = false;
      if (usePuter && puterOk && found) {
        try {
          setBusy(true, 'Making it photoreal with AI. This can take up to a minute. Please keep this page open.'); setStatus('Generating…');
          var pu = await Promise.race([puterPolish('ring'), new Promise(function (_, rej) { setTimeout(function () { rej(new Error('timeout')); }, 180000); })]);
          await showImage(pu); puterDone = true; aiCountOne();
        } catch (e6) { if (window.console) console.warn('Puter AI failed:', e6); photo = originalPhoto; W = photo.width; H = photo.height; cv.width = W; cv.height = H; found = await localPreview(); }
      }
      if (puterDone) setStatus('Your photoreal AI try-on is ready. Please check the ring details against the real ring.');
      else if (limitHit) setStatus('You have used today\'s ' + aiLimit() + ' photoreal AI tries, so this is the quick preview made on your device. Please try the photoreal version again tomorrow.', false);
      else setStatus(usePuter && found ? 'The photoreal AI could not be reached (free allowance used up or the service is busy), so this is the quick preview made on your device. ' + (window.__njAiErr ? '[' + String(window.__njAiErr).slice(0, 140) + '] ' : '') : (!useAI && found ? 'Your ring is placed on your finger.' : (useAI ? 'The AI service is busy or not reachable right now, so this is a quick preview made on your device. Try again later for the AI version. ' : (inClaude ? 'Quick preview. The full AI try-on runs on the live website. ' : 'This is a quick preview made on your device. ')) +
        (found ? '' : 'No hand was found, so tap the photo where the ring should go.')), !found && !puterDone);
    }
    setBusy(false); generating = false; $('#generate').disabled = false; $('#generate').textContent = '✦ Generate try-on'; $('#save').disabled = false; $('#shareWa').disabled = false;
  }
  $('#generate').onclick = generate;

  /* the phone may reload this page while the camera or gallery is open: keep the studio, the piece and the photo, and bring them back */
  var SS = { get: function (k) { try { return sessionStorage.getItem(k); } catch (e) { return null; } }, set: function (k, v) { try { sessionStorage.setItem(k, v); } catch (e) { /* storage not available */ } }, del: function (k) { try { sessionStorage.removeItem(k); } catch (e) { /* ignore */ } } };
  function saveState() { SS.set('nj_state', JSON.stringify({ studio: !$('#studioWrap').hidden, id: selId, cat: pickCat })); }
  $('#upload').addEventListener('click', saveState);
  $('#file').addEventListener('click', saveState);
  async function loadFile(f, inputEl) {
    if (!f) return;
    try {
      var bmp = await new Promise(function (res, rej) { var u = URL.createObjectURL(f), im = new Image(); im.onload = function () { URL.revokeObjectURL(u); res(im); }; im.onerror = function () { URL.revokeObjectURL(u); rej(new Error('image')); }; im.src = u; });
      var sc = Math.min(1, 2400 / Math.max(bmp.naturalWidth, bmp.naturalHeight), 1500 / Math.min(bmp.naturalWidth, bmp.naturalHeight));   // keep the photo sharp
      W = Math.round(bmp.naturalWidth * sc); H = Math.round(bmp.naturalHeight * sc);
      var off = document.createElement('canvas'); off.width = W; off.height = H; off.getContext('2d').drawImage(bmp, 0, 0, W, H);
      photo = originalPhoto = off; cv.width = W; cv.height = H;
      var ss = Math.min(1, 1100 / Math.max(W, H)), sm = document.createElement('canvas'); sm.width = Math.round(W * ss); sm.height = Math.round(H * ss);
      sm.getContext('2d').drawImage(off, 0, 0, sm.width, sm.height);                  // a smaller copy is what gets sent for the finger search
      photoBlob = await toBlob(sm, 'image/jpeg', 0.9);
      try { SS.set('nj_photo', sm.toDataURL('image/jpeg', 0.82)); } catch (er2) { /* too big to keep */ }
    } catch (err) { setStatus('That file could not be opened as a picture. Please use a JPG or PNG photo.', true); return; }
    if (inputEl) inputEl.value = ''; saveState();
    placed = false; manual = false; hand = null; ppm = 0; openUrl = null; overlay = null;
    wmOn = false; $('#resultBox').hidden = true; $('#shareWa').disabled = true;
    try { $('#srcPrev').src = SS.get('nj_photo') || originalPhoto.toDataURL('image/jpeg', 0.85); } catch (er3) { /* no preview */ } $('#srcBox').hidden = false;
    overlay = null; $('#stepGo').hidden = !selId; $('#save').disabled = true; $('#generate').textContent = '✦ Generate try-on';
    setStatus(selId ? 'Photo added. Press Generate try-on.' : 'Photo added. Now choose a piece.');
    $('#stepGo').scrollIntoView({ block: 'nearest' });
  }
  $('#file').onchange = function (e) { loadFile(e.target.files && e.target.files[0], e.target); };
  $('#fileCam').onchange = function (e) { loadFile(e.target.files && e.target.files[0], e.target); };


  /* tap to place the ring: only when no hand could be found */
  function pt(e) { var r = cv.getBoundingClientRect(); return { x: (e.clientX - r.left) * cv.width / r.width, y: (e.clientY - r.top) * cv.height / r.height }; }
  cv.style.touchAction = 'pan-y';
  cv.addEventListener('click', function (e) {                         // only when no hand could be found: tap the finger to put the ring there. Otherwise the picture never changes after generating.
    if (!photo || !placed || generating || !manual) return;
    var p = pt(e); ring.x = p.x; ring.y = p.y; draw();
  });

  var lastName = function () { return ((catItem[selId] || {}).name || 'try-on').replace(/[^A-Za-z0-9]+/g, '-'); };
  async function resultBlob() { return toBlob(cv, 'image/jpeg', 0.93); }
  async function saveBlob(blob, fname) {
    try {
      var d = window.claude && window.claude.use ? await window.claude.use('downloads') : null;
      if (d) { await d.save({ filename: fname, data: blob }); return; }
    } catch (err) { if (err && err.code === 'declined') return; }
    var a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = fname; document.body.appendChild(a); a.click(); a.remove();
  }
  $('#save').onclick = async function () {
    var blob = await resultBlob();
    if (!blob) { setStatus('Could not create the image.', true); return; }
    saveBlob(blob, 'nakshatra-' + lastName() + '.jpg');
  };
  $('#retry').onclick = function () { generate(); };
  $('#photoreal').onclick = function () {   // the free way to a studio-quality photo: our team makes it with a professional AI editor and sends it back on WhatsApp
    var it = catItem[selId] || {}, num = String(ST.whatsapp || '').replace(/\D/g, '');
    var msg = 'Hi Nakshatra Jewellers, I tried ' + (it.name || 'a piece') + ' in your Try-On Studio. Please send me the photoreal version on my own photo. (I will attach my photo here.)';
    window.open('https://wa.me/' + num + '?text=' + encodeURIComponent(msg), '_blank', 'noopener');
  };
  $('#shareWa').onclick = async function () {
    var blob = await resultBlob(); if (!blob) { setStatus('Could not create the image.', true); return; }
    var name = (catItem[selId] || {}).name || 'jewellery', text = 'I tried on ' + name + ' at Nakshatra Jewellers, Pune. Order or ask: https://wa.me/' + ST.whatsapp;
    var file = null; try { file = new File([blob], 'nakshatra-' + lastName() + '.jpg', { type: 'image/jpeg' }); } catch (e) { /* old browser */ }
    try { if (file && navigator.canShare && navigator.canShare({ files: [file] })) { await navigator.share({ files: [file], text: text, title: 'Nakshatra Jewellers' }); return; } } catch (err) { if (err && err.name === 'AbortError') return; }
    saveBlob(blob, 'nakshatra-' + lastName() + '.jpg');                                  // no file sharing here: save the picture, then open WhatsApp with the message
    window.open('https://wa.me/?text=' + encodeURIComponent(text), '_blank');
    setStatus('The picture is saved. Attach it in WhatsApp to share.');
  };

  /* camera: live view in the page; if the browser will not give it, the phone's own camera app opens instead */
  var camStream = null, camFacing = 'user';
  function camStop() { if (camStream) { camStream.getTracks().forEach(function (t) { t.stop(); }); camStream = null; } $('#camWrap').hidden = true; }
  async function camStart() {
    var v = $('#camVideo');
    if (camStream) camStream.getTracks().forEach(function (t) { t.stop(); });
    camStream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: camFacing, width: { ideal: 1920 }, height: { ideal: 1440 } }, audio: false });
    v.srcObject = camStream; v.style.transform = camFacing === 'user' ? 'scaleX(-1)' : ''; await v.play().catch(function () {});
  }
  $('#camBtn').onclick = async function () {
    saveState();
    if (!(navigator.mediaDevices && navigator.mediaDevices.getUserMedia)) { $('#fileCam').click(); return; }
    camFacing = /ring|bracelet|kada/i.test((catItem[selId] || {}).cat || '') ? 'environment' : 'user';
    $('#camHint').textContent = camFacing === 'user' ? 'Keep your face and neck in the frame, in good light.' : 'Show the back of your hand, fingers straight, in good light.';
    try { $('#camWrap').hidden = false; await camStart(); } catch (err) { camStop(); $('#fileCam').click(); }
  };
  $('#camFlip').onclick = async function () { camFacing = camFacing === 'user' ? 'environment' : 'user'; try { await camStart(); } catch (err) { /* keep current */ } };
  $('#camClose').onclick = camStop;
  $('#camShot').onclick = function () {
    var v = $('#camVideo'); if (!v.videoWidth) return;
    var c = document.createElement('canvas'); c.width = v.videoWidth; c.height = v.videoHeight; var x = c.getContext('2d');
    if (camFacing === 'user') { x.translate(c.width, 0); x.scale(-1, 1); }
    x.drawImage(v, 0, 0);
    c.toBlob(function (b) { camStop(); if (b) loadFile(new File([b], 'camera.jpg', { type: 'image/jpeg' }), null); }, 'image/jpeg', 0.95);
  };
  draw();

  /* ---------- chat ---------- */
  var FAQ = [
    ['Show wedding sets', 'ULTRA'],
    ['Show me rings', 'RINGS'],
    ['How do I order?', 'ORDER'],
    ['Where is the shop?', 'SHOP'],
    ['Try-on kaise kare?', 'TRYON']
  ];
  var msgs = $('#msgs'), sampleFn = null, turns = [], busy = false;
  function bubble(cls, t) { var d = document.createElement('div'); d.className = 'm ' + cls; d.textContent = t; msgs.appendChild(d); msgs.scrollTop = msgs.scrollHeight; return d; }
  function suggest(ids) {
    if (!ids || !ids.length) return;
    var d = document.createElement('div'); d.className = 'sug';
    d.innerHTML = ids.slice(0, 4).map(function (id) { var x = catItem[id]; return x ? '<button type="button" data-open="' + x.id + '"><img src="' + esc(x.img) + '" alt=""><span>' + esc(x.name) + '</span></button>' : ''; }).join('');
    msgs.appendChild(d); msgs.scrollTop = msgs.scrollHeight;
  }
  function pick(tier, cat, n, tryOnly) { return ALL.filter(function (x) { return (!tier || x.tier === tier) && (!cat || x.cat === cat) && (!tryOnly || x.tryon); }).slice(0, n || 4).map(function (x) { return x.id; }); }
  var KW = [
    ['ULTRA', /ultra|wedding|shaadi|shadi|bridal|dulhan|set\b|sets\b|haar/i],
    ['ORDER', /order|buy|kharid|lena|book|booking|purchase|le sakta|mangwa/i],
    ['PRICE', /price|rate|cost|kimat|kitne|kitna|bhav|budget|paise|₹|rs\b/i],
    ['SHOP', /where|address|location|kaha|kahan|shop|store|visit|direction|map|timing|time|open|khula/i],
    ['CALL', /call|phone|number|contact|baat/i],
    ['TRYON', /try|trial|pahan|pehen|photo|virtual/i],
    ['RING', /ring|anguthi|angoothi|ungli/i],
    ['EAR', /ear|jhumk|bali|bhali|kaan|studs?/i],
    ['CHAIN', /chain|zanjeer/i],
    ['KADA', /kada|kade|kara\b/i],
    ['BRACE', /bracelet|bracelets/i],
    ['NECK', /necklace|neck|gala/i],
    ['PREM', /premium/i],
    ['NORMAL', /normal|daily|everyday|roz|simple|cheap|sasta/i],
    ['GIFT', /gift|tohfa|birthday|anniversary|present/i],
    ['HELLO', /^(hi|hello|hey|namaste|hii+|helo)\b/i]
  ];
  function localReply(text) {
    var hits = []; KW.forEach(function (k) { if (k[1].test(text)) hits.push(k[0]); });
    var h = function (k) { return hits.indexOf(k) >= 0; };
    if (h('ORDER')) return ['To order, tap Order on any piece and WhatsApp opens with the piece named, or call ' + (ST.phoneShow || 'the shop') + '. The shop confirms price and availability.', []];
    if (h('PRICE')) return ['Prices depend on the piece and on the day, so the shop confirms them. Tap Order on the piece you like and we will send the price on WhatsApp.', []];
    if (h('SHOP')) return [(ST.address || '') + '\n' + (ST.hours || '') + '\nPhone: ' + (ST.phoneShow || ''), []];
    if (h('CALL')) return ['You can call the shop on ' + (ST.phoneShow || '') + ' or message on WhatsApp from the Order section.', []];
    if (h('TRYON')) return ['Virtual try-on works for rings, earrings, bracelets and kadas, chains, necklaces and the full necklace sets. Open Virtual Try-On, choose a piece, add a clear photo (hand for rings and bracelets, face and neck for earrings, chains, necklaces and sets) and press Generate. Pieces with a gold Try-On tag are ready.', []];
    if (h('ULTRA')) return ['Our 4 Signature sets are the showpieces, a necklace with matching earrings, made for weddings. Here they are:', pick('ultra', null, 4)];
    if (h('RING')) return ['Here are some rings you can try on:', pick(null, 'Rings', 4, true).concat(pick(null, 'Rings', 4).slice(0, 2))];
    if (h('EAR')) return ['Some earrings you may like:', pick(null, 'Earrings', 4, true)];
    if (h('BRACE')) return ['Bracelets you can try on:', pick(null, 'Bracelets', 4)];
    if (h('KADA')) return ['Kadas:', pick(null, 'Kadas', 4)];
    if (h('CHAIN')) return ['Chains, all with try-on:', pick(null, 'Chains', 4)];
    if (h('NECK')) return ['Necklaces to look at:', pick(null, 'Necklaces', 3).concat(pick('ultra', null, 1))];
    if (h('GIFT')) return ['For a gift, earrings, a bracelet or a chain are a good choice:', pick(null, 'Earrings', 2, true).concat(pick(null, 'Bracelets', 1), pick(null, 'Chains', 1))];
    if (h('HELLO')) return ['Hello! Tell me what you are looking for: a ring, earrings, a bracelet, a chain, a kada, a necklace or a wedding set.', []];
    return ['I can show you rings, earrings, bracelets, chains, kadas, necklaces and sets, or tell you how to order and where the shop is. What would you like?', []];
  }
  $('#faq').innerHTML = FAQ.map(function (q, i) { return '<button type="button" data-q="' + i + '">' + esc(q[0]) + '</button>'; }).join('');
  $('#faq').addEventListener('click', function (e) {
    var b = e.target.closest('[data-q]'); if (!b) return; var q = FAQ[+b.dataset.q]; ask(q[0]);
  });
  function openChat() { $('#chat').hidden = false; $('#chatBtn').hidden = true; $('#chatBtn').setAttribute('aria-expanded', 'true'); if (!msgs.children.length) bubble('bot', 'Hello! I can help you find a piece, order it, or reach the shop. What are you looking for?'); }
  function closeChat() { $('#chat').hidden = true; $('#chatBtn').hidden = false; $('#chatBtn').setAttribute('aria-expanded', 'false'); }
  $('#chatBtn').onclick = openChat; $('#chatClose').onclick = closeChat;
  var CATSUM = ['Rings', 'Bracelets', 'Earrings', 'Chains', 'Kadas', 'Necklaces', 'Sets'].map(function (c) {
    var n = ALL.filter(function (x) { return x.cat === c; }); return n.length ? c + ': ' + n.map(function (x) { return x.name + (x.tryon ? ' (try-on)' : ''); }).join(', ') : '';
  }).filter(Boolean).join('. ');
  var RULES = 'You are the assistant of Nakshatra Jewellers, a jewellery shop in Pune. Answer briefly in plain text, under 70 words, in the language the customer writes in (English, Hindi or Hinglish), warm and polite. ' +
    'The shop has one collection of jewellery: rings, earrings, bracelets, kadas, chains, necklaces and 4 Signature necklace sets with earrings. Pieces: ' + CATSUM + '. ' +
    'Virtual try-on is available for the pieces marked try-on. Customers order by tapping Order (WhatsApp) or calling. ' +
    'The shop is at: ' + (ST.address || '') + '. Phone: ' + (ST.phoneShow || '') + '. Hours: ' + (ST.hours || '') + '. Never invent prices, offers, stock, materials, weights or anything not given here. ' +
    'For price, say the shop confirms the price for the day on WhatsApp or phone. For anything you do not know, say the shop will confirm.';
  async function ask(text) {
    bubble('me', text);
    var lr = localReply(text);
    if (!sampleFn) { bubble('bot', lr[0]); suggest(lr[1]); return; }
    if (busy) return; busy = true;
    turns.push({ role: 'user', content: text });
    var view = turns.slice(-12); while (view.length && view[0].role !== 'user') view.shift();
    var b = bubble('bot', '…');
    try {
      var r = await sampleFn([{ role: 'user', content: RULES }].concat(view), { cache: false, modelTier: 'quick', onText: function (u) { b.textContent = u.text; msgs.scrollTop = msgs.scrollHeight; } });
      b.textContent = r.text; turns.push({ role: 'assistant', content: r.text }); suggest(lr[1]);
    } catch (e) { b.textContent = lr[0]; suggest(lr[1]); turns.pop(); }
    busy = false;
  }
  $('#chatForm').onsubmit = function (e) { e.preventDefault(); var v = $('#chatIn').value.trim(); if (v) { $('#chatIn').value = ''; ask(v); } };
  addEventListener('keydown', function (e) { if (e.key === 'Escape' && !$('#chat').hidden) closeChat(); });
  (async function () {
    try { if (window.claude && window.claude.use) { sampleFn = await window.claude.use('sample'); if (sampleFn) $('#chatForm').hidden = false; } } catch (e) { sampleFn = null; }
  })();

  (function restore() {
    var st = null; try { st = JSON.parse(SS.get('nj_state') || 'null'); } catch (e) { st = null; }
    if (!st || !st.studio) return;
    if (st.cat) pickCat = st.cat;
    openStudio(); if (st.id) choose(st.id);
    var ph = SS.get('nj_photo'); if (!ph) { setStatus('Welcome back. Please add your photo again.'); return; }
    var im = new Image();
    im.onload = function () {
      var off = document.createElement('canvas'); W = off.width = im.naturalWidth; H = off.height = im.naturalHeight; off.getContext('2d').drawImage(im, 0, 0);
      photo = originalPhoto = off; cv.width = W; cv.height = H;
      off.toBlob(function (b) { photoBlob = b; }, 'image/jpeg', 0.9);
      try { $('#srcPrev').src = off.toDataURL('image/jpeg', 0.85); $('#srcBox').hidden = false; } catch (e4) { /* no preview */ }
      $('#stepGo').hidden = !selId; draw(); setStatus(selId ? 'Your photo is back. Press Generate try-on.' : 'Your photo is back. Choose a piece.');
    };
    im.src = ph;
  })();
})();
