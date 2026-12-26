// MIGUS scene. Every name and number here is made up for illustration.
(() => {
  const NAVY = '#0b3a6e', LIT = '#e08a1e', PARTNER = '#a9c1da', LAND = '#eceef1', INK = '#1a1a1a', MUTED = '#595959';
  const CATS = [
    { name: 'Listed firms', one: 'Listed firm', short: 'Firms', color: '#c2571a', w: .38 },
    { name: 'Trade associations', one: 'Trade association', short: 'Associations', color: '#a67c00', w: .33 },
    { name: 'Unions, NGOs and other', one: 'Civic group', short: 'NGOs, unions', color: '#b03a75', w: .20 },
    { name: 'Foreign-linked groups', one: 'Foreign-linked group', short: 'Foreign', color: '#c4353b', w: .09 }
  ];
  const AGS = [
    { name: 'Congress', short: 'Congress', color: '#2f5fd0', p: .86 },
    { name: 'U.S. Trade Representative', short: 'USTR', color: '#0f7f91', p: .46 },
    { name: 'White House', short: 'White House', color: '#7550d2', p: .17 },
    { name: 'Other agencies', short: 'Other', color: '#5f6b80', p: .31 }
  ];
  const FTAS = [ // name, share of groups active, label position [lon, lat], countries
    ['NAFTA / USMCA', .30, [-102, 24], ['Mexico', 'Canada']], ['CAFTA-DR', .19, [-86.5, 14.6], ['Guatemala', 'Costa Rica', 'Dominican Rep.', 'El Salvador', 'Honduras', 'Nicaragua']],
    ['South Korea', .20, [128, 36.4], ['South Korea']], ['Colombia', .16, [-73, 4], ['Colombia']], ['Peru', .13, [-75, -9.5], ['Peru']], ['Panama', .11, [-80, 8.6], ['Panama']],
    ['Australia', .08, [134, -14], ['Australia']], ['Chile', .07, [-71, -31], ['Chile']], ['Singapore', .06, [103.8, 1.3], []], ['Morocco', .05, [-6.5, 32], ['Morocco']],
    ['Jordan', .05, [37, 31], ['Jordan']], ['Oman', .04, [56.5, 21], ['Oman']], ['Bahrain', .04, [50.5, 26], []], ['Israel', .03, [35, 31.4], ['Israel']]
  ].map(([name, w, at, countries]) => ({ name, w, at, countries }));

  let seed = 20261003; // same picture on every visit
  const R = () => { seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  const money = k => k >= 1e6 ? '$' + (k / 1e6).toFixed(1) + 'bn' : k >= 1000 ? '$' + (k / 1000).toFixed(1) + 'm' : '$' + k + 'k';
  const plural = (n, s) => n.toLocaleString('en-US') + ' ' + s + (n === 1 ? '' : 's');

  // Mock interest groups, and what each one spent (in $ thousand) per agency and agreement
  const NC = 1500, clients = [], links = [], counter = [0, 0, 0, 0];
  for (let i = 0; i < NC; i++) {
    let r = R(), cat = 0; while (cat < 3 && (r -= CATS[cat].w) > 0) cat++;
    const on = FTAS.map((f, j) => R() < f.w ? j : -1).filter(j => j >= 0); if (!on.length) on.push(Math.floor(R() * FTAS.length));
    let ags = AGS.map((a, j) => R() < a.p ? j : -1).filter(j => j >= 0); if (!ags.length) ags = [0];
    const c = { i, cat, on, links: [], name: CATS[cat].one + ' ' + ++counter[cat] }, size = 15 * Math.exp((R() + R() + R() - 1.5) * 3.2);
    ags.forEach(ag => { const by = {}; on.forEach(f => by[f] = Math.max(1, Math.round(size * (.4 + R() * 1.6)))); const l = { c, ag, by, all: Object.values(by).reduce((a, b) => a + b) }; c.links.push(l); links.push(l); });
    clients.push(c);
  }
  let fta = null, sel = null, hover = null, apart = false;
  const paid = l => fta === null ? l.all : l.by[fta] || 0, spent = c => c.links.reduce((a, l) => a + paid(l), 0);
  // The biggest spenders overall and per agreement are the ones drawn as lines before you pick a dot
  const ranks = new Map();
  [null, ...FTAS.keys()].forEach(f => { fta = f; ranks.set(f, clients.filter(c => f === null || c.on.includes(f)).sort((a, b) => spent(b) - spent(a)).slice(0, 14)); }); fta = null;
  const featured = new Set([...ranks.values()].flat());

  const dots = [...clients.map(c => c.dot = { side: 0, k: c.cat, c, top: featured.has(c) }), ...links.map(l => l.dot = { side: 1, k: l.ag, c: l.c, l, top: featured.has(l.c) })];
  dots.forEach(d => { d.x = d.y = null; d.vx = d.vy = 0; d.a = 0; d.ph = R() * 6.28; });

  // Seated figure in profile. The tablecloth hides the lap, so no dots are placed there.
  const CLOTH = { x: 228, top: 340, bottom: 446 };
  function person(c) {
    c.beginPath(); c.arc(262, 188, 31, 0, 7); c.fill(); c.fillRect(249, 212, 24, 32);
    c.beginPath(); c.moveTo(208, 402); c.lineTo(270, 402); c.quadraticCurveTo(294, 330, 290, 252); c.quadraticCurveTo(286, 232, 262, 232); c.lineTo(230, 234); c.quadraticCurveTo(206, 238, 206, 262); c.quadraticCurveTo(200, 330, 208, 402); c.closePath(); c.fill();
    c.lineCap = c.lineJoin = 'round';
    const limb = (w, ...p) => { c.lineWidth = w; c.beginPath(); c.moveTo(p[0], p[1]); for (let i = 2; i < p.length; i += 2) c.lineTo(p[i], p[i + 1]); c.stroke(); };
    limb(24, 331, 440, 336, 505); limb(14, 332, 512, 370, 514); limb(22, 274, 256, 322, 306); limb(17, 322, 306, 398, 308);
    c.beginPath(); c.arc(404, 307, 10, 0, 7); c.fill();
    c.clearRect(CLOTH.x, CLOTH.top - 2, 300, CLOTH.bottom - CLOTH.top + 2);
  }
  function sample(n) {
    const cv = document.createElement('canvas'); cv.width = 430; cv.height = 540; const c = cv.getContext('2d', { willReadFrequently: true }); person(c);
    const d = c.getImageData(0, 0, 430, 540).data, px = []; for (let y = 0; y < 540; y++) for (let x = 0; x < 430; x++) if (d[(y * 430 + x) * 4 + 3] > 128) px.push([x, y]);
    let g = Math.sqrt(px.length / n), cells; do { cells = new Map(); for (const p of px) { const k = Math.floor(p[0] / g) * 4096 + Math.floor(p[1] / g); cells.has(k) ? cells.get(k).push(p) : cells.set(k, [p]); } g *= .95; } while (cells.size < n);
    const all = [...cells.values()]; for (let i = all.length - 1; i > 0; i--) { const j = Math.floor(R() * (i + 1)); [all[i], all[j]] = [all[j], all[i]]; }
    return all.slice(0, n).map(c => { const p = c[Math.floor(R() * c.length)]; return [p[0] + R(), p[1] + R()]; });
  }
  // Dots that can have a line before the figures break apart sit in the head, shoulders and upper arm only
  for (const side of [0, 1]) {
    const own = dots.filter(d => d.side === side), pts = sample(own.length), high = pts.filter(p => p[1] < 288), low = pts.filter(p => p[1] >= 288), want = own.filter(d => d.top), rest = own.filter(d => !d.top);
    if (want.length > high.length) throw new Error('not enough room for lines above the chest');
    // each agency gets its own band, from the head down to the shoulders, so the lines fan out
    const bands = [[0, 182], [184, 222], [232, 252], [262, 288]];
    want.forEach(d => { const [a, b] = side ? bands[d.k] : [236, 270]; let i = high.findIndex(p => p[1] >= a && p[1] < b && p[0] > 225); if (i < 0) i = high.reduce((m, p, j) => Math.abs(p[1] - (a + b) / 2) < Math.abs(high[m][1] - (a + b) / 2) ? j : m, 0); d.home = high.splice(i, 1)[0]; }); const left = high.concat(low); rest.forEach((d, i) => d.home = left[i]);
  }

  const $ = id => document.getElementById(id) || document.createElement('div'), canvas = $('scene'), ctx = canvas.getContext('2d'), tip = $('tip'), select = $('fta'), sortBtn = $('sort'), status = $('status');
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const mini = canvas.hasAttribute('data-mini');
  let quiet = false; // first step of the story: no lines, right side faded
  let L, s = 1, dpr = 1, mapLayer, mix = 0;

  // World map with the United States in the middle: longitudes 85E, west across the Pacific, to 85E
  const LON0 = -275, TOP = 81, SPAN = 137;
  const at = ([lon, lat]) => [L.mx + ((lon > 85 ? lon - 360 : lon) - LON0) / 360 * L.mw, L.my + (TOP - lat) / SPAN * L.mw * SPAN / 360 * 1.08];
  function layout() {
    const w = canvas.parentNode.clientWidth; dpr = Math.min(2.5, devicePixelRatio || 1);
    L = w < 640 ? { W: 700, H: 712, dx: -128, dy: 140, mx: 0, my: 4, mw: 700, cx: [68, 183], cy: [352, 512], small: true }
                : { W: 1000, H: 560, dx: 0, dy: 0, mx: 45, my: 6, mw: 910, cx: [62, 172], cy: [250, 412] };
    s = w / L.W; canvas.width = Math.round(w * dpr); canvas.height = Math.round(L.H * s * dpr); canvas.style.height = L.H * s + 'px';
    for (const d of dots) { const x = d.home[0] + L.dx; d.hx = d.side ? L.W - x : x; d.hy = d.home[1] + L.dy; if (d.x === null) { d.x = still ? d.hx : R() * L.W; d.y = still ? d.hy : R() * L.H; } }
    FTAS.forEach(f => f.p = at(f.at));
    L.land = window.MIGUS_MAP.map(([name, rings]) => { const p = new Path2D(); for (const r of rings) for (const off of [0, -360]) { for (let i = 0; i < r.length; i += 2) { const x = L.mx + (r[i] + off - LON0) / 360 * L.mw, y = L.my + (TOP - r[i + 1]) / 360 * 1.08 * L.mw; i ? p.lineTo(x, y) : p.moveTo(x, y); } p.closePath(); } return [name, p]; });
    pack(); paintMap();
  }
  const visible = d => (fta === null || d.c.on.includes(fta));
  function pack() {
    const n = {}; for (const pass of [true, false]) for (const d of dots) if (visible(d) === pass) {
      const key = d.side * 4 + d.k, i = n[key] = (n[key] || 0) + 1, r = (d.side ? 1.62 : 2.2) * Math.sqrt(i), a = i * 2.39996, x = L.cx[d.k % 2] + r * Math.cos(a);
      d.gx = d.side ? L.W - x : x; d.gy = L.cy[d.k >> 1] + r * Math.sin(a);
    }
  }
  const litFtas = () => fta !== null ? [fta] : sel ? sel.on : hover && hover.f !== undefined ? [hover.f] : [];
  function paintMap() {
    mapLayer = document.createElement('canvas'); mapLayer.width = canvas.width; mapLayer.height = canvas.height;
    const c = mapLayer.getContext('2d'), k = s * dpr, on = litFtas(), lit = new Set(on.flatMap(i => FTAS[i].countries)); c.setTransform(k, 0, 0, k, 0, 0);
    c.save(); c.beginPath(); c.rect(L.mx, 0, L.mw, L.H); c.clip(); c.lineWidth = .6; c.strokeStyle = '#fff';
    for (const [name, p] of L.land) { c.fillStyle = name === 'United States of America' ? NAVY : lit.has(name) ? LIT : name ? PARTNER : LAND; c.fill(p); c.stroke(p); }
    c.restore(); c.strokeStyle = '#fff'; c.lineWidth = 1.2;
    FTAS.forEach((f, i) => { if (f.countries.length && !['Israel', 'Jordan', 'South Korea', 'Panama'].includes(f.name)) return; c.fillStyle = on.includes(i) ? LIT : '#7f9fc0'; c.beginPath(); c.arc(...f.p, on.includes(i) ? 4.5 : 3, 0, 7); c.fill(); c.stroke(); });
    const us = at([-98, 39.5]); c.fillStyle = '#fff'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = `600 ${L.small ? 17 : 15}px Charter, Georgia, serif`; c.fillText('U.S.', ...us);
  }

  const text = (t, x, y, size, color, align = 'center', halo) => { ctx.font = `${mini ? 400 : 600} ${size}px Charter, Georgia, serif`; ctx.textAlign = align; ctx.textBaseline = 'middle'; if (halo) { ctx.strokeStyle = 'rgba(255,255,255,.92)'; ctx.lineWidth = size * .35; ctx.lineJoin = 'round'; ctx.strokeText(t, x, y); } ctx.fillStyle = color; ctx.fillText(t, x, y); };
  const width = (l, max) => mini ? 1 + 2.4 * paid(l) / max : 1 + 9 * paid(l) / max;
  function connect(l, max, alpha) { ctx.globalAlpha = alpha; ctx.strokeStyle = AGS[l.ag].color; ctx.lineWidth = width(l, max); ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(l.c.dot.x, l.c.dot.y); ctx.lineTo(l.dot.x, l.dot.y); ctx.stroke(); }
  let running = false, onscreen = true;
  function frame(now) {
    if (!onscreen) { running = false; return; }
    for (const d of dots) {
      const jig = still ? 0 : .4, tx = (apart ? d.gx : d.hx) + Math.sin(now * .0011 + d.ph) * jig, ty = (apart ? d.gy : d.hy) + Math.cos(now * .0013 + d.ph) * jig;
      const target = quiet && d.side ? .1 : sel ? (d.c === sel ? 1 : visible(d) ? .2 : .07) : visible(d) ? .92 : .1;
      if (still) { d.x = tx; d.y = ty; d.a = target; } else { d.vx = (d.vx + (tx - d.x) * .045) * .84; d.vy = (d.vy + (ty - d.y) * .045) * .84; d.x += d.vx; d.y += d.vy; d.a += (target - d.a) * .12; }
    }
    mix += still ? (apart ? 1 : 0) - mix : ((apart ? 1 : 0) - mix) * .09;
    const k = s * dpr, { W, dy } = L, fs = mini ? 11 / s : L.small ? 25 : 15, thin = mini ? .45 : 1;
    ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.clearRect(0, 0, canvas.width, canvas.height); ctx.drawImage(mapLayer, 0, 0); ctx.setTransform(k, 0, 0, k, 0, 0);
    // chairs, which fade when the figures break apart
    ctx.globalAlpha = 1 - mix; ctx.strokeStyle = '#b9bfc9'; ctx.lineCap = 'round'; ctx.lineWidth = 5 * thin;
    for (const m of [0, 1]) { const f = x => m ? W - x - L.dx : x + L.dx; ctx.beginPath(); ctx.moveTo(f(176), 250 + dy); ctx.lineTo(f(185), 420 + dy); ctx.lineTo(f(272), 420 + dy); ctx.moveTo(f(190), 420 + dy); ctx.lineTo(f(190), 520 + dy); ctx.moveTo(f(266), 450 + dy); ctx.lineTo(f(268), 520 + dy); ctx.stroke(); }
    // table with a cloth across the laps; it narrows when the figures break apart
    const tx = CLOTH.x + L.dx, x0 = tx + (W / 2 - (L.small ? 105 : 200) - tx) * mix, tw = W - 2 * x0; ctx.globalAlpha = 1;
    ctx.fillStyle = '#7f8a9c'; for (const x of [x0 + 14, W - x0 - 22]) ctx.fillRect(x, CLOTH.bottom + dy - 2, 8, 520 - CLOTH.bottom);
    ctx.fillStyle = '#dfe3e9'; ctx.fillRect(x0, CLOTH.top + dy, tw, CLOTH.bottom - CLOTH.top);
    ctx.fillStyle = '#c9cfd8'; ctx.beginPath(); ctx.moveTo(x0 + 46, 316 + dy); ctx.lineTo(W - x0 - 46, 316 + dy); ctx.lineTo(W - x0, CLOTH.top + dy); ctx.lineTo(x0, CLOTH.top + dy); ctx.fill();
    ctx.fillStyle = '#7f8a9c'; ctx.fillRect(x0, CLOTH.top + dy, tw, 5 * thin);
    ctx.strokeStyle = '#ccd1d8'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(20, 523 + dy); ctx.lineTo(W - 20, 523 + dy); ctx.stroke();
    // direct lines between interest groups and agencies
    const top = ranks.get(fta), shown = (sel ? sel.links : top.flatMap(c => c.links)).slice().sort((a, b) => paid(b) - paid(a)), max = paid(shown[0]);
    if (!sel && !quiet) shown.forEach(l => connect(l, max, .38 * Math.min(1, l.dot.a, l.c.dot.a) / .92));
    for (const d of dots) { ctx.globalAlpha = d.a; ctx.fillStyle = (d.side ? AGS : CATS)[d.k].color; const r = (d.side ? 1.25 : 1.7) * (L.small ? 1.15 : 1); ctx.beginPath(); ctx.arc(d.x, d.y, r, 0, 6.3); ctx.fill(); }
    if (sel) {
      shown.forEach(l => connect(l, max, .85)); ctx.globalAlpha = 1;
      for (const d of [sel.dot, ...sel.links.map(l => l.dot)]) { ctx.fillStyle = '#fff'; ctx.strokeStyle = INK; ctx.lineWidth = mini ? 1 : 1.6; ctx.beginPath(); ctx.arc(d.x, d.y, mini ? 3 : 5, 0, 7); ctx.fill(); ctx.stroke(); }
      if (mini || mix > .8) { // amounts, spread out so they never overlap
        const tags = shown.map(l => { const t = mini ? .5 : .55; return { l, x: l.c.dot.x + (l.dot.x - l.c.dot.x) * t, y: l.c.dot.y + (l.dot.y - l.c.dot.y) * t - fs * .75 - width(l, max) / 2 }; }).sort((a, b) => a.y - b.y);
        tags.forEach((t, i) => { if (i) t.y = Math.max(t.y, tags[i - 1].y + fs * 1.35); text((mini ? AGS[t.l.ag].short + ' ' : '') + money(paid(t.l)), t.x, t.y, fs * 1.05, AGS[t.l.ag].color, 'center', true); });
      }
    }
    ctx.globalAlpha = 1;
    if (mix > .02) { ctx.globalAlpha = mix; for (let g = 0; g < 4; g++) for (const side of [0, 1]) { const x = L.cx[g % 2]; text((side ? AGS : CATS)[g].short, side ? W - x : x, L.cy[g >> 1] + (g < 2 ? 73 : 58), L.small ? 22 : 14, INK, 'center', true); } ctx.globalAlpha = 1; }
    text('Interest groups', L.small ? 116 : 232, 542 + dy, fs, INK); text('U.S. government', W - (L.small ? 116 : 232), 542 + dy, fs, INK);
    const named = fta !== null ? fta : hover && hover.f; if (named !== null && named !== undefined) { const f = FTAS[named]; ctx.font = `600 ${fs}px Charter, Georgia, serif`; const half = ctx.measureText(f.name).width / 2 + 6; text(f.name, Math.min(W - half, Math.max(half, f.p[0])), f.p[1] + fs * 1.3, fs, INK, 'center', true); }
    if (still) { running = false; return; }
    requestAnimationFrame(frame);
  }
  const wake = () => { if (!running && onscreen) { running = true; requestAnimationFrame(frame); } };

  function legend() {
    const base = sel ? [sel] : clients.filter(c => fta === null || c.on.includes(fta)), left = [0, 0, 0, 0], right = [0, 0, 0, 0];
    base.forEach(c => c.links.forEach(l => { left[c.cat] += paid(l); right[l.ag] += paid(l); }));
    [['left', CATS, left], ['right', AGS, right]].forEach(([id, items, v]) => $(id).replaceChildren(...items.map((it, i) => { const li = document.createElement('li'), sw = document.createElement('span'), b = document.createElement('b'); sw.className = 'sw'; sw.style.background = it.color; b.textContent = v[i] ? money(v[i]) : '–'; li.append(sw, it.name, b); return li; })));
    const total = money(left.reduce((a, b) => a + b)), where = fta === null ? '' : ' on ' + FTAS[fta].name;
    status.textContent = mini && sel ? `${sel.name}: ${total} (mock) on ${sel.on.map(i => FTAS[i].name).join(', ').replace(/, ([^,]*)$/, ' and $1')}` : sel ? `${sel.name} spent ${total}${where} (mock), lobbying ${sel.links.map(l => l.ag === 0 ? 'Congress' : l.ag === 3 ? 'other agencies' : 'the ' + AGS[l.ag].name).join(', ').replace(/, ([^,]*)$/, ' and $1')}. Agreements: ${sel.on.map(i => FTAS[i].name).join(', ')}.`
       : quiet ? `${plural(base.length, 'interest group')} in this mock dataset.` : `${plural(base.length, 'interest group')} spent ${total}${where} (mock). Lines show the ${ranks.get(fta).length} biggest spenders.`;
  }
  function refresh() { if (sel && fta !== null && !sel.on.includes(fta)) sel = null; tip.hidden = true; hover = null; select.value = fta === null ? '' : fta; sortBtn.textContent = apart ? 'Put figures back together' : 'Break figures into groups'; pack(); paintMap(); legend(); wake(); }
  function trace(c) { sel = sel === c ? null : c; apart = true; refresh(); }

  function hit(e) {
    const r = canvas.getBoundingClientRect(), x = (e.clientX - r.left) / s, y = (e.clientY - r.top) / s, mouse = e.pointerType === 'mouse';
    let near = (mouse ? 6 : 13) / s, d = null; for (const q of dots) { if (!visible(q)) continue; const h = Math.hypot(q.x - x, q.y - y); if (h < near) { near = h; d = q; } }
    if (d) return { d, x, y };
    let f; near = (mouse ? 9 : 16) / s; FTAS.forEach((t, i) => { const h = Math.hypot(t.p[0] - x, t.p[1] - y); if (h < near) { near = h; f = i; } });
    if (f === undefined) { ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); for (const [name, p] of L.land) if (name && ctx.isPointInPath(p, x, y)) { const i = FTAS.findIndex(t => t.countries.includes(name)); if (i >= 0) f = i; } ctx.restore(); }
    return f === undefined ? null : { f, x, y };
  }
  canvas.addEventListener('pointermove', e => {
    if (mini || e.pointerType !== 'mouse') return; const h = hit(e), old = hover && hover.f; hover = h; canvas.style.cursor = h ? 'pointer' : 'default';
    if (old !== (h ? h.f : undefined)) { paintMap(); wake(); }
    tip.hidden = !(h && h.d); if (tip.hidden) return;
    tip.textContent = h.d.side ? `${AGS[h.d.k].name}: ${money(paid(h.d.l))} from ${h.d.c.name}` : `${h.d.c.name}: ${money(spent(h.d.c))}`;
    tip.style.left = Math.min(Math.max(0, h.x * s + 14), canvas.clientWidth - 215) + 'px'; tip.style.top = h.y * s + 14 + 'px';
  });
  canvas.addEventListener('pointerleave', () => { const f = hover && hover.f !== undefined; hover = null; tip.hidden = true; if (f) { paintMap(); wake(); } });
  canvas.addEventListener('click', e => { if (mini) return; const h = hit(e); if (h && h.d) { if (apart) trace(h.d.c); else { apart = true; refresh(); } } else if (h) { fta = fta === h.f ? null : h.f; sel = null; refresh(); } else if (sel) { sel = null; refresh(); } });
  select.append(...FTAS.map((f, i) => new Option(f.name, i)));
  select.addEventListener('change', () => { fta = select.value === '' ? null : +select.value; sel = null; refresh(); });
  sortBtn.addEventListener('click', () => { apart = !apart; sel = null; refresh(); });
  let turn = 0; $('another').addEventListener('click', () => { const list = ranks.get(fta).filter(c => c.links.length > 1); sel = null; trace(list[turn++ % list.length]); });

  let last = canvas.parentNode.clientWidth; layout();
  new ResizeObserver(() => { const w = canvas.parentNode.clientWidth; if (w && w !== last) { last = w; layout(); wake(); } }).observe(canvas.parentNode);
  new IntersectionObserver(([e]) => { onscreen = e.isIntersecting; wake(); }).observe(canvas);
  legend();

  if (mini) { // Home page: trace one interest group after another. The figures stay whole.
    const list = ranks.get(null).filter(c => c.links.length > 1), btn = $('pause'); let i = 0, timer = 0;
    const show = () => { sel = list[i++ % list.length]; refresh(); }, play = () => { timer = setInterval(() => { if (onscreen && !document.hidden) show(); }, 5000); btn.textContent = 'Pause'; };
    btn.addEventListener('click', () => { if (timer) { clearInterval(timer); timer = 0; btn.textContent = 'Play'; } else { show(); play(); } });
    show(); if (still) btn.textContent = 'Play'; else play();
    return;
  }

  // Data page: a three-step story, then free exploration
  const example = ranks.get(null).find(c => c.cat === 1 && c.links.length === 3) || ranks.get(null)[0], korea = FTAS.findIndex(f => f.name === 'South Korea');
  const steps = [
    ['Here are the interest groups', 'Each dot on the left is one of them: a listed firm, a trade association, a union or NGO, or a foreign-linked group.', () => { quiet = true; sel = null; fta = null; }],
    ['Here is who they contact', 'Take one trade association. Each line runs straight to a part of the U.S. government it lobbied. The thicker the line, the more it spent. The countries in orange are the agreements it lobbied on.', () => { quiet = false; fta = null; sel = example; }],
    ['Here is one agreement', 'Now look only at the agreement with South Korea. The faded dots took no part. The lines show the 14 biggest spenders.', () => { quiet = false; sel = null; fta = korea; }]
  ];
  const tour = $('tour'), controls = document.querySelector('.controls'); let step = 0;
  function go(n) { step = n; const [title, body, set] = steps[n]; $('tour-count').textContent = `Step ${n + 1} of ${steps.length}`; $('tour-title').textContent = title; $('tour-text').textContent = body; $('back').disabled = n === 0; $('next').textContent = n === steps.length - 1 ? 'Explore on your own' : 'Next'; $('skip').hidden = n === steps.length - 1; apart = true; set(); refresh(); }
  function explore() { if (tour.hidden) return; tour.hidden = true; controls.hidden = false; quiet = false; }
  $('next').addEventListener('click', () => { if (step < steps.length - 1) go(step + 1); else { explore(); fta = null; refresh(); select.focus({ preventScroll: true }); } });
  $('back').addEventListener('click', () => go(step - 1));
  $('skip').addEventListener('click', () => { explore(); sel = null; fta = null; refresh(); select.focus({ preventScroll: true }); });
  $('again').addEventListener('click', () => { tour.hidden = false; controls.hidden = true; go(0); $('next').focus({ preventScroll: true }); });
  canvas.addEventListener('click', explore, true); // touching the figure also ends the story
  go(0);
})();
