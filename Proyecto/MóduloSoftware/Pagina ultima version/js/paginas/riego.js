(function (R) {
  const acciones = ['Guardar', 'Encender / reiniciar', 'Apagar', 'Automático'];

  function tarjeta(zona) {
    return `<form class="card" data-bomba="${zona}">
      <h3 data-nombre>Zona ${zona}</h3>
      <p data-estado class="muted small">Esperando a la central</p>
      <p data-humedad class="small">Humedad del suelo —</p>
      <div class="grid g2">
        <label class="f">Cantidad objetivo (mL)<input class="input" name="cantidad" type="number" min="1" max="10000" value="250" required></label>
        <label class="f">Encender por debajo de (%)<input class="input" name="umbral" type="number" min="0" max="95" value="30" required></label>
      </div>
      <div class="row" style="flex-wrap:wrap;gap:8px;margin-top:12px">
        ${acciones.map((accion, i) => `<button class="btn ${i === 1 ? 'primary' : ''}" value="${i}" ${i === 2 ? 'formnovalidate' : ''} disabled>${accion}</button>`).join('')}
      </div>
      <p class="muted small" data-sesion style="margin-top:12px">Aún no hay sesiones registradas.</p>
      <p data-resultado class="small" role="status"></p>
    </form>`;
  }

  let carga = 0;
  let seleccion;
  let intervalo;
  let consultando = false;
  let ultimaConsulta = 0;
  let estadoConsulta = 'pendiente';

  function enlaceReciente(fila) {
    const edad = R.edad(fila?.reportada_en);
    return Boolean(fila?.enlace && edad !== null && edad <= 8);
  }

  function pintar(root, control, sesiones) {
    const clave = root.querySelector('#codigoRiego').value.trim();
    const central = R.state.central;
    const indicador = root.querySelector('#enlaceRiego');
    const enLinea = control.some(enlaceReciente);
    let etiqueta = 'Selecciona una central';
    if (central) {
      if (estadoConsulta === 'error') etiqueta = 'Estado del módulo de riego no disponible';
      else if (estadoConsulta === 'pendiente') etiqueta = 'Consultando enlace del módulo de riego…';
      else etiqueta = enLinea ? 'Módulo de riego en línea' : 'Módulo de riego sin señal';
    }
    if (indicador.textContent !== etiqueta) indicador.textContent = etiqueta;
    indicador.classList.toggle('ok', enLinea);
    indicador.classList.toggle('warn', Boolean(central) && estadoConsulta !== 'pendiente' && !enLinea);
    root.querySelectorAll('[data-bomba]').forEach((form) => {
      const zona = Number(form.dataset.bomba);
      const fila = control.find((c) => c.zona === zona);
      const sesion = sesiones.find((s) => s.zona === zona);
      const modulo = R.state.modulos.find((m) => m.numero_modulo === zona);
      const enLinea = enlaceReciente(fila);
      const pendiente = fila?.revision > fila?.aplicada;
      const edadOrden = R.edad(fila?.pedida_en);
      let estado = enLinea ? (fila.activa ? 'Salida encendida' : 'Salida apagada') : 'Bomba sin señal';
      if (fila) estado += fila.automatico ? ' · Automático' : ' · Manual';
      if (pendiente) estado += fila.accion === 1 && edadOrden !== null && edadOrden > 12
        ? ' · Orden vencida' : ' · Esperando confirmación';
      form.querySelector('[data-nombre]').textContent = modulo ? R.nombreModulo(modulo) : 'Zona ' + zona;
      form.querySelector('[data-estado]').textContent = estado;
      const revisionPedida = Number(form.dataset.revision);
      if (fila && revisionPedida && !form.dataset.enviando) {
        const salida = form.querySelector('[data-resultado]');
        if (fila.aplicada === revisionPedida) salida.textContent = 'Orden confirmada por la bomba.';
        else if (fila.revision > revisionPedida) salida.textContent = 'Otra orden reemplazó esta solicitud.';
        else if (fila.revision === revisionPedida && fila.accion === 1 && edadOrden > 12)
          salida.textContent = 'La orden venció sin confirmación.';
      }
      const humedad = modulo?.online ? modulo.ultima?.humedad_suelo : null;
      form.querySelector('[data-humedad]').textContent = 'Humedad del suelo ' + (humedad == null ? '—' : humedad + ' %');
      if (fila && !form.dataset.editado) {
        form.elements.cantidad.value = fila.objetivo_ml;
        form.elements.umbral.value = fila.umbral;
      }
      form.querySelector('[data-sesion]').textContent = sesion
        ? `Última sesión · ${R.volumenRiego(sesion)} · ${sesion.pulsos} pulsos · ${R.num(sesion.duracion_ms / 1000, 1)} s · ${R.motivoRiego(sesion.motivo)}`
        : 'Aún no hay sesiones registradas.';
      form.querySelectorAll('button').forEach((boton) => {
        boton.disabled = !central || !clave || Boolean(form.dataset.enviando) ||
          ((boton.value === '1' || boton.value === '3') && !enLinea);
      });
    });
  }

  let control = [], sesiones = [];

  async function refrescar(root) {
    if (!root.querySelector('#codigoRiego')) return;
    const id = R.state.central?.id;
    if (id !== seleccion) {
      ++carga;
      consultando = false;
      ultimaConsulta = 0;
      seleccion = id;
      estadoConsulta = 'pendiente';
      control = [];
      sesiones = [];
      root.querySelector('#waterZones').innerHTML = [1, 2, 3].map(tarjeta).join('');
    }
    if (!id || consultando || Date.now() - ultimaConsulta < 1200) {
      pintar(root, control, sesiones);
      return;
    }
    consultando = true;
    ultimaConsulta = Date.now();
    const turno = ++carga;
    try {
      const registros = await Promise.all([
        R.api.get('control_riego', `select=*&central_id=eq.${id}&order=zona`),
        R.api.get('sesiones_riego', `select=*&central_id=eq.${id}&order=created_at.desc&limit=60`),
      ]);
      if (turno !== carga) return;
      [control, sesiones] = registros;
      estadoConsulta = 'ok';
      root.querySelector('#estadoRiego').textContent = '';
    } catch (error) {
      if (turno !== carga) return;
      control = [];
      estadoConsulta = 'error';
      root.querySelector('#estadoRiego').textContent = error.message;
    } finally {
      if (turno === carga) {
        consultando = false;
        pintar(root, control, sesiones);
      }
    }
  }

  R.pages.riego = {
    render() { return R.pageMarkup('riego'); },
    mount(root) {
      const panel = root.querySelector('#waterZones');
      panel.innerHTML = [1, 2, 3].map(tarjeta).join('');
      root.querySelector('#codigoRiego').addEventListener('input', () => pintar(root, control, sesiones));
      panel.addEventListener('input', (evento) => {
        const form = evento.target.closest('form');
        if (form) form.dataset.editado = '1';
      });
      panel.addEventListener('submit', async (evento) => {
        evento.preventDefault();
        const form = evento.target;
        const id = R.state.central?.id;
        const clave = root.querySelector('#codigoRiego').value.trim();
        const accion = Number(evento.submitter?.value);
        if (!id || !clave || form.dataset.enviando || !Number.isInteger(accion)) return;
        const salida = form.querySelector('[data-resultado]');
        delete form.dataset.revision;
        form.dataset.enviando = '1';
        salida.textContent = 'Enviando…';
        pintar(root, control, sesiones);
        try {
          const revision = await R.api.rpc('ordenar_riego', {
            p_central: id, p_clave: clave, p_zona: Number(form.dataset.bomba),
            p_accion: accion, p_cantidad: accion === 2 ? 250 : Number(form.elements.cantidad.value),
            p_umbral: accion === 2 ? 30 : Number(form.elements.umbral.value),
          });
          if (accion) form.dataset.revision = revision;
          salida.textContent = accion === 0 ? 'Configuración guardada.' : 'Orden registrada. Esperando a la bomba.';
          if (accion !== 2) delete form.dataset.editado;
          ultimaConsulta = 0;
        } catch (error) {
          salida.textContent = error.message;
        } finally {
          delete form.dataset.enviando;
          if (panel.isConnected) refrescar(root);
        }
      });
      refrescar(root);
      intervalo = setInterval(() => { if (!document.hidden) refrescar(root); }, 1500);
    },
    update(root) { if (root?.querySelector('#codigoRiego')) refrescar(root); },
    onCentral() { const root = document.getElementById('view'); if (root) refrescar(root); },
    unmount() { clearInterval(intervalo); ++carga; seleccion = undefined; control = []; sesiones = []; consultando = false; },
  };
})(window.R);
