(function (R) {
  const esc=R.esc;
  const {hidden,modules,hide,age,stale,text,field,reading,zoneCard}=R.lecturas;
  let historyToken=0, historySignature='';
  async function lastHistory(){
    const m=R.state.medicion,box=document.getElementById('d-chart');if(!box||!m)return;
    const signature=R.state.central?.id+':'+m.created_at;if(signature===historySignature)return;
    historySignature=signature;const token=++historyToken,end=new Date(new Date(m.created_at).getTime()+1);
    try{
      const h=await R.historial(R.state.central.id,[],new Date(end.getTime()-3600e3),end);
      if(token!==historyToken||!box.isConnected)return;
      const groups=[['temperatura_ambiente','Temperatura','°C','#a15f25'],['humedad_ambiente','Humedad','%','#256c9d']];
      box.innerHTML=groups.map((g,i)=>`<section class="trend-section"><h3>${g[1]} · ${g[2]}</h3><div id="trend${i}"></div></section>`).join('');
      groups.forEach(([key,name,unit,color],i)=>{const points=R.reducir(h.central.filter(r=>r[key]!=null).map(r=>[new Date(r.created_at).getTime(),r[key]]));R.lineChart(box.querySelector('#trend'+i),{series:[{name,color,points}],height:140,unit,titulo:name+' durante la hora anterior al último registro',vacio:'No hay lecturas de '+name.toLowerCase()+' en este periodo.'});});
      const rows=h.central.slice(-10).reverse().map(r=>`<tr><td>${esc(R.fechaHora(r.created_at))}</td><td>${reading(r.temperatura_ambiente,'°C')}</td><td>${reading(r.humedad_ambiente,'%',0)}</td></tr>`).join('');
      if(rows)box.insertAdjacentHTML('beforeend',`<details class="chart-data"><summary>Ver últimas lecturas</summary><div class="table-scroll"><table class="t"><caption class="sr-only">Últimas diez lecturas disponibles en el periodo</caption><thead><tr><th scope="col">Fecha</th><th scope="col">Temperatura</th><th scope="col">Humedad</th></tr></thead><tbody>${rows}</tbody></table></div></details>`);
    }catch(e){if(token===historyToken&&box.isConnected){box.textContent='No se pudo cargar el historial. Usa Actualizar para reintentar.';historySignature='';}}
  }
  R.pages.dashboard={
    render:()=>R.pageMarkup('dashboard'),
    mount(){historySignature='';this.update();},
    update(){const root=document.getElementById('view'),m=R.state.medicion;if(!root.querySelector('#d-stats'))return;text(root,'temp',reading(m?.temperatura_ambiente,'°C'));text(root,'humidity',reading(m?.humedad_ambiente,'%',0));text(root,'pressure',reading(m?.presion_hpa,'hPa'));text(root,'light',reading(m?.luz_adc,'ADC',0));text(root,'rain',R.lecturas.rain(m?.lluvia));text(root,'lastTemp',reading(m?.temperatura_ambiente,'°C'));text(root,'lastHumidity',reading(m?.humedad_ambiente,'%',0));text(root,'lastDate',m?R.fechaHora(m.created_at):'Todavía no hay registros');const title=root.querySelector('[data-workspace-central]');if(title)title.textContent=R.state.central?.nombre||'Sin central seleccionada';const gps=root.querySelector('#d-gps');if(!R.state.gps)gps.textContent='Todavía no hay una ubicación registrada.';else gps.replaceChildren();const zones=root.querySelector('#d-zonas');const markup=modules().map(zoneCard).join('')||'<p class="muted">No hay módulos en esta vista.</p>';if(zones.innerHTML!==markup)zones.innerHTML=markup;lastHistory();},
    unmount(){historyToken++;historySignature='';}
  };
  // Keep one map instance across the dashboard's one-second metadata updates.
  let miniMap=null, miniMarker=null, miniNode=null, miniPosition='', miniResize=null;
  const miniModules=new Map();
  const dashboardUpdate=R.pages.dashboard.update;
  const dashboardUnmount=R.pages.dashboard.unmount;
  function destroyMiniMap(){if(miniResize)miniResize();if(miniMap)miniMap.remove();miniMap=null;miniMarker=null;miniNode=null;miniPosition='';miniResize=null;miniModules.clear();}
  R.pages.dashboard.update=function(){
    if(miniNode)miniNode.remove();
    dashboardUpdate.call(this);
    const box=document.getElementById('d-gps'), gps=R.state.gps;
    if(!box || !gps || !Number.isFinite(gps.latitud) || !Number.isFinite(gps.longitud) || Math.abs(gps.latitud)>90 || Math.abs(gps.longitud)>180){destroyMiniMap();return;}
    if(new URLSearchParams(location.search).get('review')==='layout'){box.innerHTML='<div class="map-review-placeholder"><span class="ico" aria-hidden="true">'+R.icon('map',28)+'</span><strong>Ubicación de la central</strong><p>El mapa externo se omite en esta revisión visual.</p></div>';return;}
    if(!window.L){box.insertAdjacentHTML('afterbegin','<p class="muted small">El minimapa no está disponible. Puedes consultar las coordenadas debajo.</p>');return;}
    if(!miniNode){
      miniNode=document.createElement('div');miniNode.className='gps-minimap';
      miniNode.setAttribute('role','region');miniNode.setAttribute('aria-label','Minimapa de la central. Zoom y desplazamiento limitados al área del mapa.');
    }
    box.prepend(miniNode);
    const position=[gps.latitud,gps.longitud], signature=position.join(',');
    if(!miniMap){
      miniMap=L.map(miniNode,{minZoom:18,maxZoom:22,scrollWheelZoom:false,doubleClickZoom:false,boxZoom:false,attributionControl:false}).setView(position,18);
      const tiles=L.tileLayer('https://{s}.tile.openstreetmap.fr/hot/{z}/{x}/{y}.png',{minZoom:0,maxZoom:22,maxNativeZoom:19,noWrap:true,attribution:'&copy; OpenStreetMap contributors · HOT'}).addTo(miniMap);
      tiles.on('tileerror',()=>{const note=box.querySelector('.minimap-note');if(note)note.textContent='No se pudo cargar parte del mapa. Revisa tu conexión.';});
      miniMarker=L.marker(position).addTo(miniMap);
      miniResize=R.keepMapInWorld(miniMap);
    }
    if(signature!==miniPosition){
      miniPosition=signature;miniMarker.setLatLng(position);
      miniMap.setView(position,18);
    }
    R.updateMapPoint(miniMarker,R.state.central?.nombre||'Central',R.mapPointColor());
    const positions=R.store.get('zonas',{}),hidden=R.store.get('hiddenModules.'+R.state.central?.id,[]);
    const visible=R.state.modulos.filter(m=>positions[m.id]&&!hidden.includes(m.id)),ids=new Set(visible.map(m=>m.id));
    for(const [id,marker] of miniModules)if(!ids.has(id)){marker.remove();miniModules.delete(id);}
    visible.forEach(m=>{let marker=miniModules.get(m.id);if(!marker){marker=L.marker(positions[m.id]).addTo(miniMap);miniModules.set(m.id,marker);}else marker.setLatLng(positions[m.id]);R.updateMapPoint(marker,R.nombreModulo(m),R.mapPointColor(m));});
    miniMap.invalidateSize({pan:false});
  };
  R.pages.dashboard.unmount=function(){destroyMiniMap();dashboardUnmount.call(this);};

})(window.R);
