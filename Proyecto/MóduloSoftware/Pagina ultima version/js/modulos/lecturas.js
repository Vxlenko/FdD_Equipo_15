(function (R) {
  const esc=R.esc;
  const hidden=()=>R.store.get('hiddenModules.'+(R.state.central?.id??'none'),[]);
  const modules=()=>R.state.modulos.filter(m=>!hidden().includes(m.id));
  function hide(id,value){const ids=new Set(hidden());value?ids.add(id):ids.delete(id);R.store.set('hiddenModules.'+R.state.central.id,[...ids]);}
  const age=t=>t?`Último registro ${R.hace(t)}`:'Todavía no hay registros';
  function stale(t){if(R.state.estado==='error')return 'No se pudo consultar información nueva. Se conserva el último registro disponible.';if(!t)return 'Aún no se ha recibido información.';return R.edad(t)>R.config.ONLINE_CENTRAL_S?`No se recibe información nueva desde ${R.hace(t)}.`:'Información reciente.';}
  function text(root,key,value){const el=root.querySelector(`[data-value="${key}"]`);if(el&&el.textContent!==String(value))el.textContent=value;}
  const field=(key,label)=>`<div class="mini"><span class="metric-icon" aria-hidden="true">${R.icon(({temp:'therm',humidity:'drop',pressure:'gauge',light:'sun'})[key]||'drop',24)}</span><div class="lbl">${label}</div><div class="v" data-value="${key}">—</div><span class="metric-caption">Última lectura registrada</span></div>`;
  const reading=(v,unit,d=1)=>R.num(v,d,v==null?'':' '+unit);
  function zoneCard(m){
    const u=m.ultima,h=u?.humedad_suelo,valid=Number.isFinite(h)&&h>=0&&h<=100;
    return `<article class="card zone-card"><header class="zone-heading"><span class="zone-symbol" aria-hidden="true">${R.icon('sprout',24)}</span><div><span class="zone-eyebrow">ZONA DE RIEGO</span><h3>${esc(R.nombreModulo(m))}</h3></div><span class="zone-status ${m.online?'recent':''}">${m.online?'Datos recientes':'Datos antiguos'}</span></header>
      <div class="zone-readings"><div><span class="zone-label">Humedad del suelo</span><div class="zone-number">${R.num(h,0)}${h!=null?'<small>%</small>':''}</div></div><div class="zone-temperature">${R.icon('therm',18)}<div><span class="zone-label">Temperatura</span><strong>${reading(u?.temperatura_suelo,'°C')}</strong></div></div></div>
      ${valid?`<meter class="zone-meter" min="0" max="100" value="${h}" aria-label="Humedad del suelo ${R.num(h,0)} por ciento"></meter>`:'<p class="muted small">Sin lectura de humedad</p>'}
      <p class="zone-updated">${R.icon('clock',14)} ${age(u?.created_at)}</p><footer class="zone-footer"><span class="zone-calibration">Humedad estimada</span><a class="zone-action" href="#/modulos">Ver módulo <span aria-hidden="true">↗</span></a></footer></article>`;
  }
  R.labZonesMarkup=()=>modules().map(zoneCard).join('')||'<p class="muted">No hay módulos en esta vista.</p>';

  const rain = value => value === true ? 'Detectada' : value === false ? 'No detectada' : 'Sin lectura';
  R.lecturas={hidden,modules,hide,age,stale,text,field,reading,zoneCard,rain};
})(window.R);
