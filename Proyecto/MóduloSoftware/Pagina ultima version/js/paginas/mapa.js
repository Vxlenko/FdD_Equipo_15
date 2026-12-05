(function (R) {
  let stopMapLimits=null;
  let map = null, centralMarker = null, zoneLayer = null, colocando = null, centrado = false;
  let placementMarker = null;

  function elegirZona(id) {
    colocando = id;
    if (placementMarker) { placementMarker.remove(); placementMarker = null; }
    map.getContainer().classList.toggle('placing-zone', id !== null);
    const hint = document.getElementById('m-placement');
    const modulo = R.state.modulos.find(m => m.id === id);
    if (hint) {
      hint.hidden = id === null;
      hint.textContent = modulo ? `Ubicando ${R.nombreModulo(modulo)}. Mueve el puntero y haz clic para fijar el lugar. Enter confirma y Escape cancela.` : '';
    }
    if (id !== null) {
      placementMarker = L.marker(map.getCenter(), {
        interactive: false,
        keyboard: false,
        zIndexOffset: 1000,
        icon: L.divIcon({
          className: 'zone-placement-icon',
          html: R.icon('pin', 36),
          iconSize: [36, 36],
          iconAnchor: [18, 36],
          tooltipAnchor: [0, -36],
        }),
      }).addTo(map);
      placementMarker.bindTooltip(`Colocar ${R.esc(modulo ? R.nombreModulo(modulo) : 'zona')}`, {
        permanent: true, direction: 'top', className: 'map-point-label',
      });
      map.getContainer().focus({ preventScroll: true });
    }
    pintar();
  }

  function fijarZona(latlng) {
    if (colocando === null) return;
    const z = zonasGuardadas();
    z[colocando] = [latlng.lat, latlng.lng];
    R.store.set('zonas', z);
    elegirZona(null);
    R.toast('Ubicación de la zona guardada.');
  }

  const zonasGuardadas = () => R.store.get('zonas', {}); // { moduloId: [lat, lng] } — posiciones manuales, solo en este navegador
  const color = (m) => (!m.online ? '#64748b' : m.ultima && m.ultima.humedad_suelo != null ? (m.ultima.humedad_suelo < R.umbrales().humSueloMin ? '#f59e0b' : '#10b981') : '#64748b');

  function pintar() {
    if (!map) return;
    const g = R.state.gps;
    if (g) {
      const ll = [g.latitud, g.longitud];
      if (!centralMarker) centralMarker = L.marker(ll).addTo(map); else centralMarker.setLatLng(ll);
      R.updateMapPoint(centralMarker,R.state.central?.nombre||'Central',R.mapPointColor());
      centralMarker.bindPopup(`<b>${R.esc(R.state.central.nombre || R.state.central.codigo)}</b><br>${g.latitud.toFixed(6)}, ${g.longitud.toFixed(6)}<br>Fijada ${R.hace(g.created_at)}`);
      if (!centrado) { map.setView(ll, 18); centrado = true; }
    }
    zoneLayer.clearLayers();
    const z = zonasGuardadas();
    R.state.modulos.forEach((m) => {
      if (!z[m.id]) return;
      const h = m.ultima && m.ultima.humedad_suelo;
      const marker=L.marker(z[m.id]).addTo(zoneLayer);
      R.updateMapPoint(marker,R.nombreModulo(m),R.mapPointColor(m));
      marker.bindPopup(`<b>${R.esc(R.nombreModulo(m))}</b><br>Humedad: ${R.num(h, 0)}${h != null ? ' %' : ''}<br>${m.online ? 'Datos recientes' : 'Sin datos recientes'}<br><i>Posición colocada manualmente</i>`);
    });
    const lista = document.getElementById('m-zonas');
    if (lista) lista.innerHTML = R.state.modulos.length ? R.state.modulos.map((m) => {
      const has = !!z[m.id], h = m.ultima && m.ultima.humedad_suelo;
      return `<div class="row between" style="padding:8px 0;border-bottom:1px solid var(--border)">
        <div><b>${R.esc(R.nombreModulo(m))}</b><div class="muted small">${R.num(h, 0)}${h != null ? ' %' : ''} · ${m.online ? 'en línea' : 'sin señal'}</div></div>
        <div class="row"><button class="btn sm ${colocando === m.id ? 'on' : ''}" data-place="${m.id}" aria-pressed="${colocando === m.id}">${colocando === m.id ? 'Cancelar' : has ? 'Mover' : 'Colocar'}</button>${has ? `<button class="btn sm" data-clear="${m.id}" aria-label="Quitar">✕</button>` : ''}</div></div>`;
    }).join('') : '<p class="muted small">No hay módulos registrados.</p>';
  }

  R.pages.mapa = {
    render() { return R.pageMarkup('mapa'); },
    mount(root) {
      if (!window.L) { root.querySelector('#map').innerHTML = '<div class="empty">No se pudo cargar Leaflet (¿sin Internet?).</div>'; return; }
      centrado = false; centralMarker = null; colocando = null; this._firma = null;
      map = L.map('map', { attributionControl: true, minZoom: 0, maxZoom: 22 }).setView([-12.0464, -77.0428], 12); // Lima: vista inicial neutra hasta tener GPS
      stopMapLimits=R.keepMapInWorld(map);
      // Esri (ArcGIS Online): carga sin API key, también desde file://
      const esri = (s) => `https://server.arcgisonline.com/ArcGIS/rest/services/${s}/MapServer/tile/{z}/{y}/{x}`;
      const hotUrl = 'https://{s}.tile.openstreetmap.fr/hot/{z}/{x}/{y}.png';
      const calles = L.tileLayer(hotUrl, { minZoom: 0, maxZoom: 22, maxNativeZoom: 19, noWrap: true, className: 'tiles-calles' });
      const hibrido = L.layerGroup([L.tileLayer(esri('World_Imagery'), { minZoom: 0, maxZoom: 22, maxNativeZoom: 19, noWrap: true }), L.tileLayer(esri('Reference/World_Boundaries_and_Places'), { minZoom: 0, maxZoom: 22, maxNativeZoom: 19, noWrap: true })]);
      map.attributionControl.setPrefix(false).addAttribution('&copy; OpenStreetMap contributors, estilo HOT · Esri');
      calles.addTo(map);
      R.moveMapCredits(map);
      // Selector de capas con miniaturas cuadradas, como Google Maps
      const capas = [['Mapa', calles, hotUrl.replace('{s}', 'a')], ['Satélite', hibrido, esri('World_Imagery')]];
      const Selector = L.Control.extend({
        options: { position: 'bottomleft' },
        onAdd() {
          const div = L.DomUtil.create('div', 'layer-switch');
          const miniatura = (u) => u.replace('{z}', 10).replace('{y}', 546).replace('{x}', 292);
          capas.forEach(([nombre, capa, url], i) => {
            const b = L.DomUtil.create('button', 'layer-opt' + (i === 0 ? ' active' : ''), div);
            b.type = 'button';
            b.innerHTML = `<span class="thumb" style="background-image:url(${miniatura(url)})"></span><span class="lbl">${nombre}</span>`;
            b.onclick = () => {
              capas.forEach(([, c]) => map.removeLayer(c)); capa.addTo(map);
              div.querySelectorAll('.layer-opt').forEach((x, j) => x.classList.toggle('active', j === i));
            };
          });
          L.DomEvent.disableClickPropagation(div);
          return div;
        },
      });
      map.addControl(new Selector());
      zoneLayer = L.layerGroup().addTo(map);
      map.on('mousemove', e => { if (placementMarker) placementMarker.setLatLng(e.latlng); });
      map.on('moveend', () => { if (placementMarker) placementMarker.setLatLng(map.getCenter()); });
      map.on('click', e => fijarZona(e.latlng));
      root.addEventListener('keydown', e => {
        if (colocando === null) return;
        if (e.key === 'Escape') { e.preventDefault(); elegirZona(null); }
        if (e.key === 'Enter' && e.target === map.getContainer()) {
          e.preventDefault(); fijarZona(placementMarker.getLatLng());
        }
      });
      root.addEventListener('click', (e) => {
        const p = e.target.closest('[data-place]'), c = e.target.closest('[data-clear]');
        if (p) elegirZona(colocando === Number(p.dataset.place) ? null : Number(p.dataset.place));
        if (c) { if (colocando === Number(c.dataset.clear)) elegirZona(null); const z = zonasGuardadas(); delete z[c.dataset.clear]; R.store.set('zonas', z); pintar(); }
      });
      this.update();
      setTimeout(() => map && map.invalidateSize(), 200);
    },
    update() {
      const s = R.state;
      const firma = JSON.stringify([s.gps && s.gps.id,s.central?.nombre,R.mapPointColor(),s.modulos.map((m) => [m.id,m.nombre,m.online,R.mapPointColor(m), m.ultima && m.ultima.humedad_suelo]), colocando, R.store.get('zonas', {})]);
      if (firma === this._firma) return; // evita cerrar popups si nada cambió
      this._firma = firma;
      const b = document.getElementById('m-gps');
      if (b) { b.className = 'badge ' + (s.gps ? 'ok' : 'warn'); b.textContent = s.gps ? 'GPS conectado' : 'Sin GPS'; }
      const a = document.getElementById('m-aviso');
      if (a) a.innerHTML = R.state.gps ? '' : R.callout('warn', 'La central aún no ha enviado una posición GPS válida. El mapa se centrará cuando llegue. Mientras tanto se muestra Lima como vista inicial.') + '<div class="mb"></div>';
      if (!document.activeElement || document.activeElement.tagName !== 'BUTTON') pintar();
    },
    unmount() { if(stopMapLimits){stopMapLimits();stopMapLimits=null;}if (map) { elegirZona(null); map.remove(); map = null; } },
  };
})(window.R);
