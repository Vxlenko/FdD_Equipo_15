/* Bring selected browser preferences forward once; never overwrite existing ones. */
(() => {
  try {
    if(localStorage.getItem('riego.preferencesImported')==='1')return;
    const prefixes=['central','umbrales','zonas'];
    for(let i=0;i<localStorage.length;i++){
      const key=localStorage.key(i);
      if(!key?.startsWith('riego.lab.data.'))continue;
      const name=key.slice('riego.lab.data.'.length);
      if(!prefixes.includes(name)&&!name.startsWith('hiddenModules.'))continue;
      if(localStorage.getItem('riego.'+name)===null)localStorage.setItem('riego.'+name,localStorage.getItem(key));
    }
    localStorage.setItem('riego.preferencesImported','1');
  }catch{/* Storage is optional. */}
})();
