(function (R) {
  const logoUrl = new URL('../../assets/imagenes/logo.svg', document.currentScript.src).href;
  const NAV = [
    ['dashboard', 'Resumen', 'dash'], ['central', 'Central', 'router'], ['modulos', 'Módulos', 'cpu'],
    ['riego', 'Control de riego', 'drop'], ['graficas', 'Historial', 'chart'], ['mapa', 'Mapa', 'map'],
    ['configuracion', 'Configuración', 'cog'],
  ];
  const $ = (id) => document.getElementById(id);
  let view = $('view'), actual = null, pagina = null, polling = null;

  // ---- toast ----
  R.toast = function (msg, error) {
    const t = document.createElement('div');
    t.textContent = msg;
    t.setAttribute('role', 'status');
    t.style.cssText = `position:fixed;left:50%;bottom:24px;transform:translateX(-50%);z-index:99;max-width:90vw;padding:10px 16px;border-radius:12px;font-size:.88rem;color:#fff;background:${error ? '#be123c' : '#065f46'};box-shadow:0 8px 24px rgba(0,0,0,.3)`;
    document.body.appendChild(t);
    setTimeout(() => t.remove(), 3500);
  };

  // ---- router ----
  function ruta() { return document.body.dataset.page || 'dashboard'; }

  function navegar() {
    const r = ruta();
    if (pagina && pagina.unmount) pagina.unmount();
    actual = r; pagina = R.pages[r];
    view.className = 'view enter';
    if (!view.innerHTML.trim()) view.innerHTML = pagina.render();
    if (pagina.mount) pagina.mount(view);
    document.querySelectorAll('#nav a').forEach((a) => a.classList.toggle('active', a.dataset.r === r));
    $('sidebar').classList.remove('open'); $('scrim').classList.remove('show');
    window.scrollTo(0, 0);
  }

  // los listeners de las páginas son delegados sobre `view`, así que sobreviven al redibujado
  R.rerender = function () { if (pagina) view.innerHTML = pagina.render(); };

  // ---- barra superior ----
  function topbar() {
    const s = R.state, b = $('statusBadge');
    let txt, tono;
    if (s.estado === 'error') { txt = 'Sin conexión a Supabase'; tono = 'bad'; }
    else if (s.estado === 'cargando') { txt = 'Conectando…'; tono = 'info'; }
    else if (!s.central) { txt = 'Sin centrales registradas'; tono = ''; }
    else if (R.centralOnline()) { txt = 'Central en línea'; tono = 'ok'; }
    else { txt = `Central sin datos · ${R.hace(s.medicion && s.medicion.created_at)}`; tono = 'warn'; }
    b.className = 'badge ' + tono; b.textContent = txt;
    $('lastUpdate').innerHTML = s.ultima ? `${R.icon('clock', 14)} ${s.ultima.toLocaleTimeString('es-PE')}` : '';

    const sel = $('centralSel');
    sel.hidden = !s.centrales.length;
    const firma = s.centrales.map((c) => c.id + (c.nombre || c.codigo)).join('|') + (s.central ? s.central.id : '');
    if (sel.dataset.f !== firma) {
      sel.dataset.f = firma;
      sel.innerHTML = s.centrales.map((c) => `<option value="${c.id}" ${s.central && s.central.id === c.id ? 'selected' : ''}>${R.esc(c.nombre || c.codigo)}</option>`).join('');
    }
    let err = $('globalErr');
    if (s.estado === 'error') {
      if (!err) { err = document.createElement('div'); err.id = 'globalErr'; err.style.cssText = 'max-width:1240px;margin:16px auto 0;padding:0 24px'; $('view').before(err); }
      err.innerHTML = `<div class="callout bad">${R.icon('warn')}<div>${R.esc(s.error)} <span class="muted">Reintentando cada ${R.config.POLL_MS / 1000} s.</span></div></div>`;
    } else if (err) err.remove();
  }

  function recalcOnline() {
    R.state.modulos.forEach((m) => { const e = R.edad(m.ultima && m.ultima.created_at); m.online = e !== null && e <= R.config.ONLINE_MODULO_S; });
  }

  // ---- ciclo de datos ----
  let cargando = false;
  R.refrescar = async function () {
    if (cargando) return; cargando = true;
    const antes = R.state.central && R.state.central.id;
    await R.cargarEstado();
    cargando = false;
    topbar();
    if (pagina) {
      if (pagina.live) view.innerHTML = pagina.render();
      else if (pagina.update) pagina.update(view);
      const ahora = R.state.central && R.state.central.id;
      if (antes !== ahora && pagina.onCentral) pagina.onCentral();
    }
  };

  function tick() {
    recalcOnline(); topbar();
    if (!pagina) return;
    if (pagina.live) view.innerHTML = pagina.render();
    else if (pagina.tick && pagina.update) pagina.update(view);
  }

  // ---- arranque ----
  function init() {
    const logo = document.createElement('img');
    logo.src = logoUrl; logo.alt = ''; logo.width = 40; logo.height = 40;
    $('logo').replaceChildren(logo);
    $('menuBtn').innerHTML = R.icon('menu'); $('refreshBtn').innerHTML = R.icon('refresh');
    $('nav').innerHTML = NAV.map(([k, t, i]) => `<a href="${R.pageUrl(k)}" data-r="${k}">${R.icon(i)} ${t}</a>`).join('');

    const setTema = () => { const d = document.documentElement.dataset.theme === 'dark'; $('themeBtn').innerHTML = R.icon(d ? 'sun' : 'moon'); };
    setTema();
    $('themeBtn').addEventListener('click', () => {
      const d = document.documentElement.dataset.theme !== 'dark';
      document.documentElement.dataset.theme = d ? 'dark' : 'light';
      try { localStorage.setItem('riego.theme', d ? 'dark' : 'light'); } catch (e) { /* sin storage */ }
      setTema(); // los SVG usan variables CSS: no hace falta redibujar
    });
    $('menuBtn').addEventListener('click', () => { $('sidebar').classList.add('open'); $('scrim').classList.add('show'); });
    $('scrim').addEventListener('click', () => { $('sidebar').classList.remove('open'); $('scrim').classList.remove('show'); });
    $('refreshBtn').addEventListener('click', () => R.refrescar());
    $('centralSel').addEventListener('change', (e) => { R.store.set('central', Number(e.target.value)); R.state.estado = 'cargando'; topbar(); R.refrescar(); });


    navegar();
    topbar();
    R.refrescar();
    polling = setInterval(() => { if (!document.hidden) R.refrescar(); }, R.config.POLL_MS);
    setInterval(tick, 1000);
    document.addEventListener('visibilitychange', () => { if (!document.hidden) R.refrescar(); });
  }
  init();
})(window.R);
