(function (R) {
  const ICONS = {
    drop: '<path d="M12 3c3.5 4.5 6 7.5 6 11a6 6 0 0 1-12 0c0-3.5 2.5-6.5 6-11z"/>',
    dash: '<rect x="3" y="3" width="7" height="9" rx="1"/><rect x="14" y="3" width="7" height="5" rx="1"/><rect x="14" y="12" width="7" height="9" rx="1"/><rect x="3" y="16" width="7" height="5" rx="1"/>',
    router: '<rect x="3" y="14" width="18" height="7" rx="2"/><path d="M7 17.5h.01M11 17.5h.01M8 14V9M16 14V9M12 9a6 6 0 0 0-4-3M12 9a6 6 0 0 1 4-3"/>',
    cpu: '<rect x="5" y="5" width="14" height="14" rx="2"/><rect x="9" y="9" width="6" height="6"/><path d="M9 2v3M15 2v3M9 19v3M15 19v3M2 9h3M2 15h3M19 9h3M19 15h3"/>',
    chart: '<path d="M3 3v18h18"/><path d="m7 15 4-5 3 3 5-7"/>',
    map: '<path d="M9 4 3 6v14l6-2 6 2 6-2V4l-6 2-6-2zM9 4v14M15 6v14"/>',
    net: '<rect x="3" y="3" width="6" height="6" rx="1"/><rect x="15" y="3" width="6" height="6" rx="1"/><rect x="9" y="15" width="6" height="6" rx="1"/><path d="M6 9v3h12V9M12 12v3"/>',
    cog: '<circle cx="12" cy="12" r="3"/><path d="M19 12a7 7 0 0 0-.1-1.2l2-1.5-2-3.4-2.3.9a7 7 0 0 0-2-1.2L14.2 3h-4l-.4 2.6a7 7 0 0 0-2 1.2l-2.3-.9-2 3.4 2 1.5A7 7 0 0 0 5 12c0 .4 0 .8.1 1.2l-2 1.5 2 3.4 2.3-.9a7 7 0 0 0 2 1.2l.4 2.6h4l.4-2.6a7 7 0 0 0 2-1.2l2.3.9 2-3.4-2-1.5c.1-.4.1-.8.1-1.2z"/>',
    menu: '<path d="M3 6h18M3 12h18M3 18h18"/>',
    sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
    moon: '<path d="M21 13A9 9 0 1 1 11 3a7 7 0 0 0 10 10z"/>',
    refresh: '<path d="M21 12a9 9 0 0 1-15.5 6.2M3 12a9 9 0 0 1 15.5-6.2M18 2v4h-4M6 22v-4h4"/>',
    therm: '<path d="M14 14.8V5a2 2 0 0 0-4 0v9.8a4 4 0 1 0 4 0z"/>',
    gauge: '<path d="M12 14l4-4"/><path d="M3.3 17a10 10 0 1 1 17.4 0"/>',
    mount: '<path d="m3 20 6-11 4 7 3-4 5 8z"/>',
    rain: '<path d="M7 16a5 5 0 1 1 1.5-9.8A6 6 0 0 1 20 9a4 4 0 0 1-1 7.9M8 19l-1 2M12 19l-1 2M16 19l-1 2"/>',
    sprout: '<path d="M12 21v-9M12 12c0-4 3-6 7-6 0 4-3 6-7 6zM12 15c0-3-2-5-6-5 0 3 2 5 6 5z"/>',
    pin: '<path d="M12 22s7-6.5 7-12a7 7 0 0 0-14 0c0 5.5 7 12 7 12z"/><circle cx="12" cy="10" r="2.5"/>',
    sat: '<path d="m13 7-3 3 4 4 3-3M5 19l3-3M16 3l5 5-3 3-5-5zM3 21l3-3"/>',
    ok: '<circle cx="12" cy="12" r="9"/><path d="m8 12 3 3 5-6"/>',
    x: '<circle cx="12" cy="12" r="9"/><path d="m9 9 6 6M15 9l-6 6"/>',
    help: '<circle cx="12" cy="12" r="9"/><path d="M9.5 9a2.5 2.5 0 1 1 3.5 2.3c-.7.4-1 .9-1 1.7M12 17h.01"/>',
    warn: '<path d="M12 3 2 20h20L12 3zM12 10v4M12 17h.01"/>',
    info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 8h.01"/>',
    batt: '<rect x="2" y="8" width="17" height="9" rx="2"/><path d="M22 11v3M6 11v3"/>',
    clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    pump: '<circle cx="12" cy="12" r="4"/><path d="M12 2v4M12 18v4M2 12h4M18 12h4"/>',
    waves: '<path d="M2 8c2 0 2-2 5-2s3 2 5 2 3-2 5-2 3 2 5 2M2 14c2 0 2-2 5-2s3 2 5 2 3-2 5-2 3 2 5 2M2 20c2 0 2-2 5-2s3 2 5 2 3-2 5-2 3 2 5 2"/>',
  };
  R.icon = (n, size) => `<svg class="i" viewBox="0 0 24 24"${size ? ` style="width:${size}px;height:${size}px"` : ''}>${ICONS[n] || ''}</svg>`;

  R.esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  R.num = (v, d = 1, unit = '') => (v === null || v === undefined || Number.isNaN(Number(v)) ? '—' : Number(v).toFixed(d) + unit);
  R.edad = (iso) => { if (!iso) return null; const t = new Date(iso).getTime(); return isNaN(t) ? null : Math.max(0, (Date.now() - t) / 1000); };
  R.hace = (iso) => {
    const s = R.edad(iso);
    if (s === null) return 'sin datos';
    if (s < 5) return 'ahora';
    if (s < 60) return `hace ${Math.round(s)} s`;
    if (s < 3600) return `hace ${Math.round(s / 60)} min`;
    if (s < 86400) return `hace ${Math.round(s / 3600)} h`;
    return `hace ${Math.round(s / 86400)} d`;
  };
  R.fechaHora = (t) => new Date(t).toLocaleString('es-PE');

  // preferencias del navegador (solo cosas locales, nunca datos de sensores)
  R.store = {
    get(k, def) { try { const v = localStorage.getItem('riego.' + k); return v === null ? def : JSON.parse(v); } catch (e) { return def; } },
    set(k, v) { try { localStorage.setItem('riego.' + k, JSON.stringify(v)); } catch (e) { /* sin storage */ } },
  };

  R.UMBRALES_DEFECTO = { humSueloMin: 30, humSueloMax: 90, tempAmbMax: 38, tempSueloMax: 35, alertaOffline: true };
  R.umbrales = () => Object.assign({}, R.UMBRALES_DEFECTO, R.store.get('umbrales', {}));

  // ---- bloques de UI ----
  R.badge = (txt, tono = '', nodot = false) => `<span class="badge ${tono}${nodot ? ' nodot' : ''}">${R.esc(txt)}</span>`;
  R.pend = (txt = 'Pendiente') => `<span class="pend">${R.icon('clock', 12)} ${R.esc(txt)}</span>`;
  R.titulo = (t, sub, extra = '') => `<div class="page-title"><div><h1>${R.esc(t)}</h1>${sub ? `<p>${R.esc(sub)}</p>` : ''}</div>${extra}</div>`;
  R.callout = (tono, html) => `<div class="callout ${tono}">${R.icon(tono === 'info' ? 'info' : 'warn')}<div>${html}</div></div>`;
  R.vacio = (t, txt) => `<div class="card empty"><strong>${R.esc(t)}</strong>${txt ? R.esc(txt) : ''}</div>`;
  R.stat = ({ icono, tono = '', titulo, valor, unidad = '', nota = '', barra = null }) => `
    <div class="card stat">
      <div class="head"><span class="ico ${tono}">${R.icon(icono, 20)}</span>
        <div><div class="lbl">${R.esc(titulo)}</div><div class="val">${R.esc(valor)}${unidad && valor !== '—' ? `<small>${R.esc(unidad)}</small>` : ''}</div></div></div>
      ${barra !== null && barra !== undefined ? `<div class="bar"><i style="width:${Math.max(0, Math.min(100, barra))}%"></i></div>` : ''}
      ${nota ? `<div class="note">${nota}</div>` : ''}
    </div>`;
  R.chk = (estado, nombre, detalle, nota) => `
    <div class="chk ${estado}">${R.icon(estado === 'ok' ? 'ok' : estado === 'bad' ? 'x' : 'help', 20)}
      <div><b>${R.esc(nombre)}</b><span class="d">${detalle}</span>${nota ? `<span class="note">${R.esc(nota)}</span>` : ''}</div></div>`;
  R.nombreModulo = (m) => m.nombre || `Zona ${m.numero_modulo ?? m.id}`;

  // ---- alertas (umbrales locales aplicados a datos reales) ----
  R.alertas = () => {
    const s = R.state, u = R.umbrales(), a = [];
    if (!s.central || s.estado !== 'ok') return a; // con error de conexión no se puede afirmar nada
    const m = s.medicion;
    if (u.alertaOffline && !R.centralOnline()) a.push({ n: 'bad', t: 'La central no está enviando datos a Supabase.' });
    if (m && m.temperatura_ambiente != null && m.temperatura_ambiente > u.tempAmbMax)
      a.push({ n: 'warn', t: `Temperatura ambiente alta: ${m.temperatura_ambiente.toFixed(1)} °C (umbral ${u.tempAmbMax} °C).` });
    s.modulos.forEach((mod) => {
      const n = R.nombreModulo(mod);
      if (!mod.online) { if (u.alertaOffline) a.push({ n: 'warn', t: `${n} sin comunicación.` }); return; }
      const h = mod.ultima && mod.ultima.humedad_suelo, t = mod.ultima && mod.ultima.temperatura_suelo;
      if (h != null && h < u.humSueloMin) a.push({ n: 'warn', t: `${n}: humedad ${h}% bajo el mínimo (${u.humSueloMin}%).` });
      if (h != null && h > u.humSueloMax) a.push({ n: 'warn', t: `${n}: humedad ${h}% sobre el máximo (${u.humSueloMax}%).` });
      if (t != null && t > u.tempSueloMax) a.push({ n: 'warn', t: `${n}: suelo a ${t.toFixed(1)} °C (umbral ${u.tempSueloMax} °C).` });
    });
    return a;
  };
  R.centralOnline = () => { const e = R.edad(R.state.medicion && R.state.medicion.created_at); return e !== null && e <= R.config.ONLINE_CENTRAL_S; };
  R.volumenRiego = (sesion) => sesion.pulsos > 0
    ? (sesion.calibrado ? `${R.num(sesion.volumen_ml / 1000, 3)} L medidos` : 'Caudalímetro sin calibrar')
    : '0 L medidos · No se detectó caudalímetro';
  R.motivoRiego = (motivo) => ['—', 'Apagado', 'Reemplazo', 'Cantidad alcanzada', 'Límite de respaldo', 'Pérdida de enlace'][motivo] || '—';
})(window.R);
