(() => {
  const R=window.R;
  R.mapMinimumZoom=(width,height)=>Math.max(18,Math.ceil(Math.log2(Math.max(1,width,height)/256)));
  R.moveMapCredits=map=>{
    const credits=map.attributionControl.getContainer();
    credits.classList.add('map-credits');
    let footer=document.getElementById('mapCreditsFooter');
    if(!footer){footer=document.createElement('footer');footer.id='mapCreditsFooter';footer.setAttribute('aria-label','Créditos del mapa');document.getElementById('view').after(footer);}
    footer.append(credits);
  };
  R.mapPointColor=module=>{
    if(R.state.estado==='error')return '#c43d56';
    if(!module)return R.centralOnline()?'#168363':'#b87918';
    if(!module.online)return '#718096';
    const h=module.ultima?.humedad_suelo,u=R.umbrales();
    return h==null?'#718096':h<u.humSueloMin||h>u.humSueloMax?'#b87918':'#168363';
  };
  R.updateMapPoint=(marker,name,color)=>{
    if(marker._labColor!==color){marker.setIcon(L.divIcon({className:'map-point-icon',iconSize:[14,14],iconAnchor:[7,7],html:`<span class="map-point" style="background:${color}"></span>`}));marker._labColor=color;}
    if(marker._labName!==name){marker.unbindTooltip();marker.bindTooltip(R.esc(name),{permanent:true,direction:'top',offset:[0,-10],className:'map-point-label'});marker._labName=name;}
  };
  R.keepMapInWorld=map=>{
    const bounds=L.latLngBounds([[-85.051128,-180],[85.051128,180]]);
    map.options.maxBoundsViscosity=1;
    map.setMaxBounds(bounds);
    const resize=()=>{
      map.invalidateSize({pan:false});
      const size=map.getSize();
      map.setMinZoom(R.mapMinimumZoom(size.x,size.y));
      map.panInsideBounds(bounds,{animate:false});
    };
    const observer=new ResizeObserver(resize);
    observer.observe(map.getContainer());resize();
    return ()=>observer.disconnect();
  };
})();
