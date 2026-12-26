// Figure 3a of "Who Lobbies on U.S. Free Trade Agreements, and How Much?" (PEIO version): spending per year, real 2015 USD, millions
(() => {
  const V = [2.0, 1.6, 4.3, 6.2, 10.2, 12.7, 36.2, 64.8, 98.0, 89.0, 90.1, 117.9, 115.5, 116.2, 127.4, 143.5, 148.9, 112.2, 143.4, 149.4, 110.1, 55.8, 43.7, 34.6, 37.4, 23.7], FROM = 2000, END = FROM + V.length - 1;
  const EVENTS = { 2008: 'Ahead of the Peru, Oman and Costa Rica agreements', 2011: 'Ahead of the South Korea, Colombia and Panama agreements', 2016: 'Peak of the TPP and TTIP negotiations', 2019: 'USMCA and the trade war' };
  const $ = id => document.getElementById(id), svg = $('chart'), slider = $('slider'), play = $('play'), H = 190, TOP = 12, BASE = H - 24;
  const el = (n, a, t) => { const e = document.createElementNS('http://www.w3.org/2000/svg', n); for (const k in a) e.setAttribute(k, a[k]); if (t !== undefined) e.textContent = t; svg.append(e); return e; };
  let W = 0, at = FROM, playing = false, hold = 0, before = 0, line, area, dot, marks;
  const x = y => 34 + (y - FROM) / (END - FROM) * (W - 46), h = v => BASE - v / 160 * (BASE - TOP);
  const value = t => { const i = Math.min(V.length - 2, Math.floor(t - FROM)), f = t - FROM - i; return V[i] + (V[i + 1] - V[i]) * f; };
  function build() {
    W = svg.clientWidth; svg.setAttribute('viewBox', `0 0 ${W} ${H}`); svg.replaceChildren();
    for (const v of [0, 50, 100, 150]) { el('line', { x1: 34, x2: W - 12, y1: h(v), y2: h(v), class: 'grid' }); el('text', { x: 26, y: h(v) + 4, 'text-anchor': 'end' }, v); }
    for (let y = 2000; y <= END; y += 5) el('text', { x: x(y), y: H - 6, 'text-anchor': 'middle' }, y);
    el('polyline', { points: V.map((v, i) => x(FROM + i) + ',' + h(v)).join(' '), class: 'ghost' });
    marks = Object.keys(EVENTS).map(y => [+y, el('line', { x1: x(+y), x2: x(+y), y1: TOP, y2: BASE, class: 'mark' })]);
    area = el('path', { class: 'area' }); line = el('polyline', { class: 'line' }); dot = el('circle', { r: 4, class: 'dot' });
    draw();
  }
  function draw() {
    const p = []; for (let y = FROM; y <= at; y++) p.push([x(y), h(V[y - FROM])]); if (at % 1) p.push([x(at), h(value(at))]);
    const s = p.map(q => q.join(',')).join(' '), end = p[p.length - 1], year = Math.floor(at + 1e-9);
    line.setAttribute('points', s); area.setAttribute('d', `M${x(FROM)},${BASE} L${s.replace(/ /g, ' L')} L${end[0]},${BASE}Z`); dot.setAttribute('cx', end[0]); dot.setAttribute('cy', end[1]);
    marks.forEach(([y, m]) => m.classList.toggle('on', y <= at));
    const amount = `$${V[year - FROM].toFixed(1)} million`; $('amount').textContent = amount; $('year').textContent = year === END ? `in ${year}, to mid-year` : `in ${year}`; $('event').textContent = EVENTS[year] || '\u00a0';
    slider.value = year; slider.setAttribute('aria-valuetext', `${year}: ${amount}`);
  }
  function tick(now) {
    if (!playing) return; const dt = Math.max(0, Math.min(100, now - before)); before = now;
    if (hold > 0) { hold -= dt; if (hold <= 0 && at >= END) at = FROM; }
    else { const old = at; at = Math.min(END, at + dt / 480); const y = Math.floor(at); if (y > old && EVENTS[y]) { at = y; hold = 1300; } if (at >= END) hold = 3000; draw(); }
    requestAnimationFrame(tick);
  }
  function run(on) { if (on && at >= END) at = FROM; playing = on; hold = 0; play.textContent = on ? '❚❚' : '▶'; play.setAttribute('aria-label', on ? 'Pause' : 'Play'); if (on) { before = performance.now(); requestAnimationFrame(tick); } }
  const go = y => { run(false); at = Math.max(FROM, Math.min(END, y)); draw(); };
  slider.addEventListener('input', () => go(+slider.value));
  play.addEventListener('click', () => run(!playing));
  const drag = e => go(Math.round(FROM + (e.clientX - svg.getBoundingClientRect().left - 34) / (W - 46) * (END - FROM)));
  svg.addEventListener('pointerdown', e => { svg.setPointerCapture(e.pointerId); drag(e); });
  svg.addEventListener('pointermove', e => { if (e.buttons) drag(e); });
  new ResizeObserver(() => { if (svg.clientWidth && svg.clientWidth !== W) build(); }).observe(svg);
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) { at = END; build(); run(false); } else { build(); run(true); }
})();
