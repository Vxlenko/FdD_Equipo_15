/* Cliente mínimo de la API REST de Supabase (PostgREST) con fetch. */
(function (R) {
  const C = R.config;

  class ApiError extends Error {
    constructor(msg, status, code) { super(msg); this.status = status; this.code = code; }
  }

  function traducir(status, body) {
    const code = body && body.code, m = (body && (body.message || body.hint)) || '';
    if (status === 401 || status === 403 || code === '42501' || /row-level security|permission denied/i.test(m))
      return 'Supabase rechazó la consulta (RLS / permisos). Faltan políticas para la clave anon: ejecuta supabase/schema.sql.';
    if (status === 404 || code === '42P01' || code === 'PGRST205' || /does not exist|schema cache/i.test(m))
      return 'La tabla no existe en Supabase. Ejecuta supabase/schema.sql en el SQL Editor.';
    return m || `Error HTTP ${status}`;
  }

  async function req(method, tabla, query, body) {
    let res;
    try {
      res = await fetch(`${C.SUPABASE_URL}/rest/v1/${tabla}${query ? '?' + query : ''}`, {
        method,
        headers: Object.assign({ apikey: C.SUPABASE_KEY, 'Content-Type': 'application/json' }, method === 'PATCH' ? { Prefer: 'return=representation' } : {}),
        body: body ? JSON.stringify(body) : undefined,
      });
    } catch (e) {
      throw new ApiError('Sin conexión con Supabase (revisa tu red o la URL).', 0);
    }
    let data = null;
    try { data = await res.json(); } catch (e) { /* cuerpo vacío */ }
    if (!res.ok) throw new ApiError(traducir(res.status, data), res.status, data && data.code);
    return data;
  }

  R.api = {
    rpc: (funcion, body) => req('POST', 'rpc/' + funcion, '', body),
    get: (tabla, query) => req('GET', tabla, query),
    patch: (tabla, filtro, body) => req('PATCH', tabla, filtro, body),
    ApiError,
  };


  /** Historial por rango. Devuelve las filas más recientes (máx. LIMITE_FILAS) en orden cronológico. */
  R.historial = async function (centralId, modulos, desde, hasta) {
    const rango = `created_at=gte.${encodeURIComponent(desde.toISOString())}` + (hasta ? `&created_at=lte.${encodeURIComponent(hasta.toISOString())}` : '');
    const lim = `&order=created_at.desc&limit=${C.LIMITE_FILAS}`;
    let truncado = false;
    const central = await R.api.get('mediciones_central', `select=*&central_id=eq.${centralId}&${rango}${lim}`);
    if (central.length >= C.LIMITE_FILAS) truncado = true;
    const sueloPorModulo = await Promise.all(modulos.map(async (m) => {
      const f = await R.api.get('mediciones_suelo', `select=*&modulo_id=eq.${m.id}&${rango}${lim}`);
      if (f.length >= C.LIMITE_FILAS) truncado = true;
      return [m.id, f.reverse()];
    }));
    return { central: central.reverse(), suelo: Object.fromEntries(sueloPorModulo), truncado };
  };

  /** Carga el estado "en vivo" de la central seleccionada. */
  R.cargarEstado = async function () {
    const s = R.state;
    try {
      const centrales = (await R.api.get('centrales', 'select=*&order=id'))
        .filter((central) => central.codigo !== 'REGADOR-WEB-DEMO');
      s.centrales = centrales;
      const guardado = R.store.get('central', null);
      s.central = centrales.find((c) => c.id === guardado) || centrales[0] || null;
      if (!s.central) { s.medicion = null; s.gps = null; s.modulos = []; }
      else {
        const id = s.central.id;
        const [m, g, mods] = await Promise.all([
          R.api.get('mediciones_central', `select=*&central_id=eq.${id}&order=created_at.desc&limit=1`),
          R.api.get('mediciones_central', `select=*&central_id=eq.${id}&latitud=not.is.null&longitud=not.is.null&order=created_at.desc&limit=1`),
          R.api.get('modulos', `select=*&central_id=eq.${id}&order=numero_modulo`),
        ]);
        s.medicion = m[0] || null;
        s.gps = g[0] || null;
        const ult = await Promise.all(mods.map((x) => R.api.get('mediciones_suelo', `select=*&modulo_id=eq.${x.id}&order=created_at.desc&limit=1`)));
        s.modulos = mods.map((x, i) => Object.assign({}, x, { ultima: ult[i][0] || null }));
      }
      s.estado = 'ok'; s.error = null; s.ultima = new Date();
    } catch (e) {
      s.estado = 'error'; s.error = e.message;
    }
    s.modulos.forEach((m) => { const e = R.edad(m.ultima && m.ultima.created_at); m.online = e !== null && e <= C.ONLINE_MODULO_S; });
  };
})(window.R);
