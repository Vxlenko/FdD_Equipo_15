(function (R) {
  const esc=R.esc;
  const {hidden,modules,hide,age,text,field,reading}=R.lecturas;
  function moduleCard(m){return `<article class="card" data-module="${m.id}"><div class="row between"><h2>${esc(R.nombreModulo(m))}</h2><button class="btn sm" data-remove="${m.id}" aria-label="Quitar ${esc(R.nombreModulo(m))} de esta vista">Quitar</button></div><p class="muted small" data-value="status"></p><div class="grid g2">${field('humidity','Humedad del suelo')}${field('temperature','Temperatura del suelo')}</div><p class="muted small" data-value="date"></p></article>`;}
  let selectedModule='',moduleCentral=null;
  function modulePicker(root){
    let select=document.getElementById('moduleSelector');
    if(!select){
      const group=document.createElement('div');group.className='module-picker';group.id='modulePicker';
      const label=document.createElement('label');label.htmlFor='moduleSelector';label.textContent='Módulo';
      select=document.createElement('select');select.id='moduleSelector';select.className='input auto';
      select.addEventListener('change',()=>{selectedModule=select.value;R.pages.modulos.update(root);});
      group.append(label,select);document.getElementById('centralSel').after(group);
    }
    const available=modules();
    if(moduleCentral!==R.state.central?.id){selectedModule='';moduleCentral=R.state.central?.id;}
    if(selectedModule&&!available.some(m=>String(m.id)===selectedModule))selectedModule='';
    const signature=JSON.stringify(available.map(m=>[m.id,R.nombreModulo(m)]));
    if(select.dataset.options!==signature){select.innerHTML='<option value="">Todos los módulos</option>'+available.map(m=>`<option value="${m.id}">${esc(R.nombreModulo(m))}</option>`).join('');select.dataset.options=signature;}
    select.value=selectedModule;select.disabled=!available.length;
    return available;
  }
  R.pages.modulos={
    render:()=>R.pageMarkup('modulos'),
    mount(root){this.update(root);root.addEventListener('click',e=>{const b=e.target.closest('[data-remove]');if(b){hide(Number(b.dataset.remove),true);this.update(root);R.toast('Módulo quitado de esta vista.');}if(e.target.closest('[data-add-module]')){const available=R.state.modulos.filter(m=>hidden().includes(m.id));root.querySelector('#moduleChoice').innerHTML=available.map(m=>`<option value="${m.id}">${esc(R.nombreModulo(m))}</option>`).join('');root.querySelector('#confirmModule').disabled=!available.length;root.querySelector('#moduleChoice').disabled=!available.length;root.querySelector('#moduleHelp').textContent=available.length?'':'No hay módulos disponibles para añadir. Los equipos nuevos aparecen cuando la central los registra.';root.querySelector('dialog').showModal();}if(e.target.id==='closeModule')root.querySelector('dialog').close();if(e.target.id==='confirmModule'){const id=Number(root.querySelector('#moduleChoice').value);if(R.state.modulos.some(m=>m.id===id)){hide(id,false);selectedModule='';this.update(root);root.querySelector('dialog').close();}}});},
    update(root){const list=root.querySelector('#moduleCards');if(!list)return;const mods=modulePicker(root);
      const focused=Boolean(selectedModule);
      const visible=focused?mods.filter(m=>String(m.id)===selectedModule):mods;
      const slots=visible.slice();
      const canAdd=R.state.modulos.some(m=>hidden().includes(m.id));
      list.classList.toggle('module-matrix',!focused);
      if(!focused){
        while(slots.length<8)slots.push(null);
        slots.splice(4,0,'central');
      }
      const layout=JSON.stringify([canAdd,slots.map(m=>m==='central'
        ? ['central',R.state.central?.nombre||R.state.central?.codigo||'']
        : m&&[m.id,R.nombreModulo(m)])]);
      if(list.dataset.layout!==layout){
        list.innerHTML=slots.map(m=>{
          if(m==='central')return `<article class="card matrix-center">
            ${R.icon('router',28)}<h2>Central</h2>
            <p class="muted small">${esc(R.state.central?.nombre||R.state.central?.codigo||'Sin central seleccionada')}</p>
          </article>`;
          if(m)return moduleCard(m);
          return canAdd
            ? '<div class="matrix-empty"><button type="button" class="btn ghost sm" data-add-module>Añadir</button></div>'
            : '<div class="matrix-empty muted small">Espacio disponible</div>';
        }).join('');
        list.dataset.layout=layout;
      }
      visible.forEach(m=>{const card=list.querySelector(`[data-module="${m.id}"]`);
      const u=m.ultima;text(card,'status',m.online?'Datos recientes':'Sin información reciente');text(card,'humidity',reading(u?.humedad_suelo,'%',0));text(card,'temperature',reading(u?.temperatura_suelo,'°C'));text(card,'date',age(u?.created_at));});},
    unmount(){document.getElementById('modulePicker')?.remove();selectedModule='';moduleCentral=null;}
  };

})(window.R);
