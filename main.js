{
  const $ = id => document.getElementById(id);
  const root = document.documentElement;

  // Theme: opens dark, remembers the visitor's choice
  const label = () => $('mode').setAttribute('aria-label', `Switch to ${root.dataset.mode === 'light' ? 'dark' : 'light'} theme`);
  $('mode').addEventListener('click', () => {
    root.dataset.mode = root.dataset.mode === 'light' ? 'dark' : 'light';
    try { localStorage.setItem('mode', root.dataset.mode); } catch (e) {}
    label();
  });
  label();

  $('cert').addEventListener('click', () => $('dlg').showModal());
  $('dlg-x').addEventListener('click', () => $('dlg').close());
  $('dlg').addEventListener('click', e => { if (e.target === $('dlg')) $('dlg').close(); });

  // Charts: colours come from CSS variables, so they follow the theme on their own
  const D = window.DATA;
  const line = (x1, y1, x2, y2, c = 'g', extra = '') => `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" class="${c}" ${extra}/>`;
  const text = (x, y, s, c = '', a = 'start') => `<text x="${x}" y="${y}" class="${c}" text-anchor="${a}">${s}</text>`;
  const path = (pts, x, y) => 'M' + pts.map(p => x(p[0]).toFixed(1) + ' ' + y(p[1]).toFixed(1)).join('L');
  const frame = (svg, h) => { const w = svg.clientWidth; svg.setAttribute('viewBox', `0 0 ${w} ${h}`); svg.style.height = h + 'px'; return w; };

  const steel = svg => {
    const h = 400, w = frame(svg, h), L = 40, R = w - 70, T = 28, B = h - 50;
    const y = v => B - (v - 50) / 8 * (B - T);
    const rows = [[6, [51.32, 51.18, 51.78, 53.05, 55.52]], [12, [52.85, 51.7, 50.32, 55.7, 57.62]], [24, [53.25, 55.82, 57.28, 57.02, 54.35]]];
    let s = text(0, 12, 'Hardness, HRA');
    for (let v = 50; v <= 58; v += 2) s += line(L, y(v), R, y(v)) + text(L - 10, y(v) + 5, v, '', 'end');
    rows.forEach(([t, a], i) => {
      const cx = L + (R - L) * (i + .5) / 3, m = a.reduce((p, q) => p + q) / a.length, r = Math.min(44, (R - L) / 9);
      a.forEach((v, j) => s += `<circle cx="${cx + (j - 2) * r / 3}" cy="${y(v)}" r="5.5" style="fill:var(--dot);opacity:.55"/>`);
      s += `<line x1="${cx - r}" x2="${cx + r}" y1="${y(m)}" y2="${y(m)}" style="stroke:var(--key);stroke-width:4"/>` + text(cx + r + 8, y(m) + 5, m.toFixed(1), 'k') + text(cx, B + 24, t + ' h', 'lab', 'middle');
    });
    svg.innerHTML = s + text((L + R) / 2, h - 4, 'Carburizing time at 900 °C', '', 'middle');
  };

  const tribo = svg => {
    const h = 400, w = frame(svg, h), L = 32, R = w - 8, T = 28, B = h - 46;
    const x = v => L + v / 18 * (R - L), y = v => B - v / 18 * (B - T);
    let s = text(0, 12, 'Friction torque, N·m');
    for (let v = 0; v <= 18; v += 6) s += line(L, y(v), R, y(v)) + text(L - 9, y(v) + 5, v, '', 'end');
    for (let v = 0; v <= 18; v += 3) s += text(x(v), B + 22, v, '', 'middle');
    s += `<path d="${path(D.coconut, x, y)}" fill="none" style="stroke:var(--ref);stroke-width:2"/><path d="${path(D.olive, x, y)}" fill="none" style="stroke:var(--key);stroke-width:2"/>`;
    s += text(x(5.4), y(5.6), 'Coconut', 'r', 'end') + text(x(7.9), y(2), 'Olive', 'k');
    s += text(x(10.6), y(15.6), 'Oil film fails', 'lab');
    svg.innerHTML = s + text((L + R) / 2, h - 2, 'Time, s', '', 'middle');
  };

  const exo = svg => {
    const h = 460, w = frame(svg, h), L = 48, R = w - 8, T = 28, B = h - 48;
    const lg = Math.log10, x = v => L + (lg(v) + 4) / 9 * (R - L), y = v => B - (lg(v) - 1.6) / 2.1 * (B - T);
    let s = text(0, 12, 'Equilibrium temperature, K');
    [50, 100, 300, 1000, 3000].forEach(v => s += line(L, y(v), R, y(v)) + text(L - 9, y(v) + 5, v.toLocaleString('en'), '', 'end'));
    [[.001, '0.001'], [.1, '0.1'], [1, '1'], [10, '10'], [1000, '1,000']].forEach(([v, t]) => s += line(x(v), T, x(v), B) + text(x(v), B + 22, t, '', 'middle'));
    const cut = [350, 550, 800, 1150, 1700, 1e9], bins = cut.map(() => '');
    D.planets.forEach(([a, t]) => bins[cut.findIndex(c => t < c)] += `M${x(a).toFixed(1)} ${y(t).toFixed(1)}h0`);
    bins.forEach((d, i) => s += `<path d="${d}" style="stroke:var(--t${i});stroke-width:3.4;stroke-linecap:round;opacity:var(--dot-op)"/>`);
    const law = (c, b) => path([[.0004, c * .0004 ** b], [40000, c * 40000 ** b]], x, y);
    s += `<path d="${law(278.3, .25)}" style="stroke:var(--ref);stroke-width:2.5"/><path d="${law(D.fit[1], D.fit[0])}" style="stroke:var(--key);stroke-width:2.5;stroke-dasharray:7 5"/>`;
    const kx = x(.00018);
    s += line(kx, 58, kx + 26, 58, '', 'style="stroke:var(--ref);stroke-width:2.5"') + text(kx + 34, 63, 'Physical law, exponent 0.25', 'r');
    s += line(kx, 82, kx + 26, 82, '', 'style="stroke:var(--key);stroke-width:2.5;stroke-dasharray:7 5"') + text(kx + 34, 87, 'Fit to the data, 0.248', 'k');
    svg.innerHTML = s + text((L + R) / 2, h - 2, 'Starlight received, S (Earth = 1)', '', 'middle');
  };

  const auc = svg => {
    const rh = 38, h = D.auc.length * rh + 72, w = frame(svg, h), L = 134, R = w - 14, T = 34, B = h - 38;
    const x = v => L + (v - .5) / .5 * (R - L), rows = [...D.auc].sort((a, b) => a[2] - b[2]);
    let s = text(x(rows[0][1]), 14, 'Test', 'k', 'middle') + text(R, 14, 'Training', '', 'end');
    [.5, .6, .7, .8, .9, 1].forEach(v => s += line(x(v), T - 8, x(v), B) + text(x(v), B + 20, v.toFixed(1), '', 'middle'));
    rows.forEach(([n, t, g], i) => {
      const y = T + rh * (i + .5) - 4, k = i === 0;
      s += text(0, y + 5, n, k ? 'k' : 'lab');
      s += `<line x1="${x(t)}" x2="${x(Math.min(1, t + g))}" y1="${y}" y2="${y}" style="stroke:var(${k ? '--key' : '--mut'});stroke-width:${k ? 4 : 2}"/>`;
      s += `<circle cx="${x(Math.min(1, t + g))}" cy="${y}" r="4.5" style="fill:var(--bg);stroke:var(${k ? '--key' : '--mut'});stroke-width:2"/><circle cx="${x(t)}" cy="${y}" r="6" style="fill:var(${k ? '--key' : '--ink'})"/>`;
    });
    svg.innerHTML = s;
  };

  const charts = { 'c-steel': steel, 'c-tribo': tribo, 'c-exo': exo, 'c-auc': auc }, seen = {};
  const ro = new ResizeObserver(es => es.forEach(({ target: t }) => {
    if (t.clientWidth && seen[t.id] !== t.clientWidth) { seen[t.id] = t.clientWidth; charts[t.id](t); }
  }));
  Object.keys(charts).forEach(id => ro.observe($(id)));
}
