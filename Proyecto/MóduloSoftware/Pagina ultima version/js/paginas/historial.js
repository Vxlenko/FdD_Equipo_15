(function (R) {
  let timer = null, token = 0, rango = '24h', datos = null, sel = null, custom = { desde: '', hasta: '' };
  const PRESETS = { '1h': 3600e3, '6h': 6 * 3600e3, '24h': 86400e3, '7d': 7 * 86400e3 };
  // catálogo de series disponibles
  const CENTRAL = [
    ['temperatura_ambiente', 'Temp. ambiente', '°C'], ['humedad_ambiente', 'Humedad ambiente', '%'], ['presion_hpa', 'Presión', 'hPa'],
    ['temperatura_bmp', 'Temp. BMP280', '°C'], ['luz_adc', 'Iluminación (ADC)', 'ADC'],
  ];

  function ventana() {
    if (rango === 'custom') {
      if (!custom.desde) return null;
      return { desde: new Date(custom.desde), hasta: custom.hasta ? new Date(custom.hasta) : null };
    }
    return { desde: new Date(Date.now() - PRESETS[rango]), hasta: null };
  }

  async function cargar() {
    const my = ++token, w = ventana(), box = document.getElementById('g-body');
    if (!box) return;
    if (!R.state.central) { box.innerHTML = R.vacio('Sin central', 'No hay datos para graficar.'); return; }
    if (!w) { box.innerHTML = R.vacio('Elige una fecha de inicio'); return; }
    if (!datos) box.innerHTML = '<p class="muted">Cargando…</p>';
    try {
      const centralId = R.state.central.id;
      const rangoRiego = `central_id=eq.${centralId}&created_at=gte.${encodeURIComponent(w.desde.toISOString())}` +
        (w.hasta ? `&created_at=lte.${encodeURIComponent(w.hasta.toISOString())}` : '');
      const [h, riego] = await Promise.all([
        R.historial(centralId, R.state.modulos, w.desde, w.hasta),
        R.api.get('sesiones_riego', `select=*&${rangoRiego}&order=created_at.desc&limit=100`)
          .then((filas) => ({ filas }), (error) => ({ error: error.message })),
      ]);
      if (my !== token) return;
      datos = { ...h, riego }; dibujar();
    } catch (e) {
      if (my === token) box.innerHTML = `<div class="callout bad">${R.icon('warn')}<div>${R.esc(e.message)}</div></div>`;
    }
  }

  function serieCentral(k, nombre, color) {
    return { key: k, name: nombre, color, points: R.reducir(datos.central.filter((r) => r[k] != null).map((r) => [new Date(r.created_at).getTime(), r[k]]), 300) };
  }
  function serieSuelo(k, sufijo, color) {
    return R.state.modulos.map((m, i) => ({
      key: k + m.id, name: `${R.nombreModulo(m)} · ${sufijo}`, color: R.PALETA[(i + color) % R.PALETA.length],
      points: R.reducir(((datos.suelo[m.id]) || []).filter((r) => r[k] != null).map((r) => [new Date(r.created_at).getTime(), r[k]]), 300),
    }));
  }

  function sesionesRiego({ filas, error }) {
    if (error) return `<p class="muted small">${R.esc(error)}</p>`;
    if (!filas.length) return '<p class="muted small">Sin sesiones en este periodo.</p>';
    const cuerpo = filas.map((s) => {
      const modulo = R.state.modulos.find((m) => m.numero_modulo === s.zona);
      const zona = modulo ? R.nombreModulo(modulo) : 'Zona ' + s.zona;
      return `<tr><td>${R.esc(R.fechaHora(s.created_at))}</td><td>${R.esc(zona)}</td>
        <td>${s.objetivo_ml} mL</td><td>${R.volumenRiego(s)}</td><td>${s.pulsos}</td>
        <td>${R.num(s.duracion_ms / 1000, 1)} s</td><td>${R.motivoRiego(s.motivo)}</td></tr>`;
    }).join('');
    return `${filas.length === 100 ? '<p class="muted small">Últimas 100 sesiones del periodo.</p>' : ''}
      <div style="overflow-x:auto"><table class="t"><thead><tr><th>Fin de sesión</th><th>Zona</th>
      <th>Objetivo</th><th>Consumo</th><th>Pulsos</th><th>Duración</th><th>Motivo</th></tr></thead>
      <tbody>${cuerpo}</tbody></table></div>`;
  }

  function dibujar() {
    const box = document.getElementById('g-body');
    if (!box || !datos) return;
    const grupos = [
      { t: 'Temperatura ambiente y humedad', unit: '', series: [serieCentral('temperatura_ambiente', 'Temp. ambiente (°C)', '#f59e0b'), serieCentral('humedad_ambiente', 'Humedad ambiente (%)', '#0ea5e9')] },
      { t: 'Humedad del suelo por zona', unit: '%', min: 0, max: 100, series: serieSuelo('humedad_suelo', 'humedad', 0) },
      { t: 'Temperatura del suelo por zona', unit: '°C', series: serieSuelo('temperatura_suelo', 'temp.', 2) },
      { t: 'Presión atmosférica', unit: 'hPa', series: [serieCentral('presion_hpa', 'Presión (hPa)', '#8b5cf6')] },
      { t: 'Iluminación (ADC crudo)', unit: '', series: [serieCentral('luz_adc', 'LDR (ADC)', '#14b8a6')] },
    ];
    const todas = grupos.flatMap((g) => g.series);
    const filas = todas.filter((s) => s.points.length).map((s) => {
      const st = R.stats(s.points);
      return `<tr><td><span class="legend"><span><i style="background:${s.color}"></i>${R.esc(s.name)}</span></span></td><td>${st.min.toFixed(1)}</td><td>${st.avg.toFixed(1)}</td><td>${st.max.toFixed(1)}</td><td>${st.n}</td></tr>`;
    }).join('');

    box.innerHTML = `${datos.truncado ? R.callout('info', `El periodo tiene más de ${R.config.LIMITE_FILAS} muestras por serie; se muestran las más recientes. Elige un rango menor para ver el inicio.`) + '<div class="mb"></div>' : ''}
      <div class="grid g2">${grupos.map((g, i) => `<div class="card ${i === 0 ? 'span2' : ''}"><h2 style="margin-bottom:10px">${R.esc(g.t)}</h2><div id="gc${i}"></div></div>`).join('')}
        <div class="card span2"><h2>Sesiones de riego</h2>
          ${sesionesRiego(datos.riego)}</div></div>
      <div class="card mt"><h2 style="margin-bottom:8px">Estadísticas del periodo (sobre las muestras cargadas)</h2>
        ${filas ? `<div style="overflow-x:auto"><table class="t"><thead><tr><th>Serie</th><th>Mín</th><th>Prom</th><th>Máx</th><th>Muestras</th></tr></thead><tbody>${filas}</tbody></table></div>` : '<p class="muted">Sin datos en este periodo.</p>'}</div>`;
    grupos.forEach((g, i) => R.lineChart(document.getElementById('gc' + i), { series: g.series, unit: g.unit, min: g.min, max: g.max, height: 260, vacio: 'Sin datos en este periodo.' }));
  }

  R.pages.graficas = {
    render() { return R.pageMarkup('graficas'); },
    mount(root) {
      datos = null;
      root.addEventListener('click', (e) => {
        const b = e.target.closest('[data-r]'); if (!b) return;
        rango = b.dataset.r; datos = null;
        root.querySelectorAll('[data-r]').forEach((x) => x.classList.toggle('on', x === b));
        root.querySelector('#g-custom').style.display = rango === 'custom' ? '' : 'none';
        cargar();
      });
      root.addEventListener('change', (e) => {
        if (e.target.id === 'g-desde') custom.desde = e.target.value;
        if (e.target.id === 'g-hasta') custom.hasta = e.target.value;
        if (e.target.id === 'g-desde' || e.target.id === 'g-hasta') { datos = null; cargar(); }
      });
      cargar();
      timer = setInterval(() => { if (!document.hidden && rango !== 'custom') cargar(); }, 15000);
    },
    onCentral() { datos = null; cargar(); },
    unmount() { clearInterval(timer); token++; sel = null; },
  };
})(window.R);
