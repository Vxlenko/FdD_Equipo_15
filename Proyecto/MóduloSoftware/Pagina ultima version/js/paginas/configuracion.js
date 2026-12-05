(function (R) {
  async function renombrar(tabla, id, nombre, btn) {
    btn.disabled = true;
    try {
      const r = await R.api.patch(tabla, `id=eq.${id}`, { nombre });
      if (!r || !r.length) throw new Error('Supabase no actualizó ninguna fila (falta política UPDATE para anon; ver schema.sql).');
      R.toast('Nombre actualizado.'); await R.refrescar(); R.rerender();
    } catch (e) { R.toast(e.message, true); }
    btn.disabled = false;
  }

  R.pages.configuracion = {
    render() {
      const s = R.state, u = R.umbrales(), al = R.alertas();
      const cen = s.centrales.length ? s.centrales.map((c) => `
        <div class="row" style="padding:8px 0;border-bottom:1px solid var(--border)">
          <div style="flex:1;min-width:180px"><input class="input" data-n="centrales:${c.id}" value="${R.esc(c.nombre || '')}" placeholder="${R.esc(c.codigo)}" aria-label="Nombre"><div class="muted small mono" style="margin-top:3px">${R.esc(c.codigo)} · ID ${c.id}</div></div>
          <button class="btn sm" data-save="centrales:${c.id}">Guardar</button></div>`).join('') : '<p class="muted small">No hay centrales.</p>';
      const mod = s.modulos.length ? s.modulos.map((m) => `
        <div class="row" style="padding:8px 0;border-bottom:1px solid var(--border)">
          <div style="flex:1;min-width:180px"><input class="input" data-n="modulos:${m.id}" value="${R.esc(m.nombre || '')}" placeholder="Zona ${m.numero_modulo ?? ''}" aria-label="Nombre"><div class="muted small mono" style="margin-top:3px">#${m.numero_modulo ?? '—'} · ${R.esc(m.mac || '')}</div></div>
          <button class="btn sm" data-save="modulos:${m.id}">Guardar</button></div>`).join('') : '<p class="muted small">No hay módulos.</p>';
      const template=document.createElement('template');
      template.innerHTML=R.pageMarkup('configuracion');
      const content=template.content;
      content.querySelector('#configCentrales').innerHTML=cen;
      content.querySelector('#configModulos').innerHTML=mod;
      content.querySelectorAll('[name]').forEach(input=>{
        if(input.type==='checkbox')input.toggleAttribute('checked',!!u[input.name]);
        else if(input.name in u)input.setAttribute('value',u[input.name]);
      });
      content.querySelector('#configAlertas').innerHTML=al.length
        ? al.map(a=>`<div class="alert ${a.n}">${R.icon('warn',16)} ${R.esc(a.t)}</div>`).join('')
        : '<p class="muted small">Sin alertas con los umbrales actuales.</p>';
      return template.innerHTML;
    },
    mount(root) {
      this.refrescarVista(root);
      root.addEventListener('click', (e) => {
        const b = e.target.closest('[data-save]');
        if (b) { const [t, id] = b.dataset.save.split(':'); const v = root.querySelector(`[data-n="${b.dataset.save}"]`).value.trim(); if (!v) { R.toast('El nombre no puede estar vacío.', true); return; } renombrar(t, id, v, b); }
        if (e.target.id === 'resetU') { R.store.set('umbrales', {}); this.refrescarVista(root); R.toast('Umbrales restablecidos.'); }
      });
      root.addEventListener('submit', (e) => {
        e.preventDefault(); const d = new FormData(e.target), n = {};
        ['humSueloMin', 'humSueloMax', 'tempAmbMax', 'tempSueloMax'].forEach((k) => { n[k] = Number(d.get(k)); });
        n.alertaOffline = d.get('alertaOffline') === 'on';
        if (n.humSueloMin >= n.humSueloMax) { R.toast('El mínimo debe ser menor que el máximo.', true); return; }
        R.store.set('umbrales', n); this.refrescarVista(root); R.toast('Parámetros guardados.');
      });
    },
    refrescarVista(root) { root.innerHTML = this.render(); },
    update(root) {
      const signature=JSON.stringify([R.state.central?.id,R.state.centrales,R.state.modulos.map(m=>[m.id,m.nombre]),R.alertas()]);
      if(root.dataset.configSource===signature||root.contains(document.activeElement))return;
      this.refrescarVista(root);root.dataset.configSource=signature;
    },
  };
})(window.R);
