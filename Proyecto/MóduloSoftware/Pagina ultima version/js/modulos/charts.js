/* Gráfica de líneas en SVG puro, con tooltip al pasar el cursor/dedo. */
(function (R) {
  R.PALETA = ['#10b981', '#0ea5e9', '#f59e0b', '#8b5cf6', '#ef4444', '#14b8a6', '#ec4899', '#84cc16'];

  /** Promedia por cubos hasta ~max puntos (solo agrega datos existentes). pts: [[t, v], ...] */
  R.reducir = function (pts, max = 300) {
    if (pts.length <= max) return pts;
    const size = Math.ceil(pts.length / max), out = [];
    for (let i = 0; i < pts.length; i += size) {
      const g = pts.slice(i, i + size);
      out.push([g[Math.floor(g.length / 2)][0], g.reduce((a, p) => a + p[1], 0) / g.length]);
    }
    return out;
  };

  R.stats = function (pts) {
    if (!pts.length) return null;
    const v = pts.map((p) => p[1]);
    return { min: Math.min(...v), max: Math.max(...v), avg: v.reduce((a, b) => a + b, 0) / v.length, n: v.length };
  };

  R.lineChart = function (box, opt) {
    const series = (opt.series || []).filter((s) => s.points.length);
    const H = opt.height || 260, W = 800, m = { t: 10, r: 14, b: 26, l: 46 };
    if (!series.length) { box.innerHTML = `<div class="empty" style="padding:50px 10px">${R.esc(opt.vacio || 'Sin datos en este periodo.')}</div>`; return; }
    const all = series.flatMap((s) => s.points);
    let t0 = Math.min(...all.map((p) => p[0])), t1 = Math.max(...all.map((p) => p[0]));
    if (t0 === t1) { t0 -= 30000; t1 += 30000; }
    let v0 = opt.min !== undefined ? opt.min : Math.min(...all.map((p) => p[1]));
    let v1 = opt.max !== undefined ? opt.max : Math.max(...all.map((p) => p[1]));
    if (v0 === v1) { v0 -= 1; v1 += 1; }
    const pad = (v1 - v0) * 0.08;
    if (opt.min === undefined) v0 -= pad;
    if (opt.max === undefined) v1 += pad;
    const x = (t) => m.l + ((t - t0) / (t1 - t0)) * (W - m.l - m.r);
    const y = (v) => H - m.b - ((v - v0) / (v1 - v0)) * (H - m.t - m.b);
    const largo = t1 - t0 > 86400000;
    const fT = (t) => new Date(t).toLocaleString('es-PE', largo ? { day: '2-digit', month: '2-digit', hour: '2-digit' } : { hour: '2-digit', minute: '2-digit' });

    let g = '';
    for (let i = 0; i <= 4; i++) {
      const v = v0 + ((v1 - v0) * i) / 4, yy = y(v);
      g += `<line class="grid-l" x1="${m.l}" x2="${W - m.r}" y1="${yy}" y2="${yy}"/><text x="${m.l - 6}" y="${yy + 4}" text-anchor="end">${v.toFixed(Math.abs(v1 - v0) < 10 ? 1 : 0)}</text>`;
    }
    for (let i = 0; i <= 4; i++) {
      const t = t0 + ((t1 - t0) * i) / 4;
      g += `<text x="${x(t)}" y="${H - 6}" text-anchor="${i === 0 ? 'start' : i === 4 ? 'end' : 'middle'}">${fT(t)}</text>`;
    }
    const paths = series.map((s) => {
      // corta la línea si hay un hueco largo (>5 veces la mediana del paso) para no unir datos de periodos distintos
      const pts = s.points, pasos = pts.slice(1).map((p, i) => p[0] - pts[i][0]).sort((a, b) => a - b);
      const lim = pasos.length ? Math.max(pasos[Math.floor(pasos.length / 2)] * 5, 60000) : Infinity;
      let d = '';
      pts.forEach((p, i) => { d += (i === 0 || p[0] - pts[i - 1][0] > lim ? 'M' : 'L') + x(p[0]).toFixed(1) + ' ' + y(p[1]).toFixed(1); });
      const solo = pts.length === 1 ? `<circle cx="${x(pts[0][0])}" cy="${y(pts[0][1])}" r="3" fill="${s.color}"/>` : '';
      return `<path d="${d}" fill="none" stroke="${s.color}" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"/>${solo}`;
    }).join('');

    box.classList.add('chart');
    box.innerHTML = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${R.esc(opt.titulo || 'Gráfica')}">${g}${paths}
      <line id="cur" y1="${m.t}" y2="${H - m.b}" stroke="currentColor" stroke-opacity=".35" visibility="hidden"/></svg>
      <div class="tip"></div>
      <div class="legend">${series.map((s) => `<span><i style="background:${s.color}"></i>${R.esc(s.name)}</span>`).join('')}</div>`;

    const svg = box.querySelector('svg'), cur = svg.querySelector('#cur'), tip = box.querySelector('.tip');
    const unit = opt.unit || '';
    function mover(ev) {
      const r = svg.getBoundingClientRect(), cx = (ev.touches ? ev.touches[0].clientX : ev.clientX) - r.left;
      const t = t0 + ((cx / r.width) * W - m.l) / (W - m.l - m.r) * (t1 - t0);
      let ref = null;
      series.forEach((s) => s.points.forEach((p) => { if (!ref || Math.abs(p[0] - t) < Math.abs(ref - t)) ref = p[0]; }));
      if (ref === null || Math.abs(ref - t) > (t1 - t0) * 0.08) { salir(); return; }
      const filas = series.map((s) => {
        let b = null; s.points.forEach((p) => { if (!b || Math.abs(p[0] - ref) < Math.abs(b[0] - ref)) b = p; });
        return b && Math.abs(b[0] - ref) <= (t1 - t0) * 0.02 ? `<div><i style="display:inline-block;width:8px;height:8px;border-radius:2px;background:${s.color};margin-right:6px"></i>${R.esc(s.name)}: <b>${b[1].toFixed(1)}${unit ? ' ' + R.esc(unit) : ''}</b></div>` : '';
      }).join('');
      const px = (x(ref) / W) * r.width;
      cur.setAttribute('x1', x(ref)); cur.setAttribute('x2', x(ref)); cur.setAttribute('visibility', 'visible');
      tip.innerHTML = `<div class="muted small">${R.fechaHora(ref)}</div>${filas}`;
      tip.style.display = 'block';
      tip.style.left = Math.min(Math.max(px + 12, 0), r.width - tip.offsetWidth) + 'px';
    }
    function salir() { cur.setAttribute('visibility', 'hidden'); tip.style.display = 'none'; }
    svg.addEventListener('mousemove', mover); svg.addEventListener('touchmove', mover, { passive: true });
    svg.addEventListener('mouseleave', salir); svg.addEventListener('touchend', salir);
  };
})(window.R);
