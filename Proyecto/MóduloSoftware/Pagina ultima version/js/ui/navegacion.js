(function (R) {
  const filenames={dashboard:'dashboard',central:'central',modulos:'sensores',riego:'riego',graficas:'historial',mapa:'mapa',configuracion:'configuracion',arquitectura:'arquitectura'};
  const inside=/\/paginas\/[^/]+$/.test(location.pathname);
  R.pageUrl=key=>(inside?'':'paginas/')+(filenames[key]||'dashboard')+'.html';
  const legacy=(location.hash||'').replace(/^#\/?/,'');
  if(filenames[legacy])location.replace(R.pageUrl(legacy));
  const initial=document.getElementById('view').innerHTML;
  R.pageMarkup=()=>initial;
  function links(){
    document.querySelectorAll('a[href^="#/"]').forEach(a=>{
      a.href=R.pageUrl(a.getAttribute('href').slice(2)||'dashboard');
    });
    document.querySelectorAll('#nav a').forEach(a=>{
      if(a.dataset.r===document.body.dataset.page)a.setAttribute('aria-current','page');
    });
  }
  const skip=document.createElement('a');
  skip.className='skip-link';skip.href='#view';skip.textContent='Saltar al contenido';
  document.body.prepend(skip);document.getElementById('view').tabIndex=-1;
  new MutationObserver(links).observe(document.getElementById('view'),{childList:true,subtree:true});
  document.addEventListener('DOMContentLoaded',links);
})(window.R);
