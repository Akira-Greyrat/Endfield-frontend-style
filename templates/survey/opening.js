/* Opt-in launch. The route UI works independently of the opening. */
(() => {
  if (!window.EFSplash || !window.EFMotion) return;
  const button=document.getElementById('opening');
  const mode=new URLSearchParams(location.search).get('splash');
  const reduced=matchMedia('(prefers-reduced-motion: reduce), (forced-colors: active)');
  function sync(){
    button.hidden=reduced.matches || !!document.body.closest('[data-motion="off"],[data-motion="light"]');
  }
  function play(){
    EFSplash.play({caption:'北岭巡检',accent:mode==='orange'?'#f0893e':undefined});
  }
  reduced.addEventListener('change',sync);
  sync();
  button.onclick=play;
  if (!button.hidden && (mode==='1' || mode==='orange' || document.body.hasAttribute('data-autoplay')))
    play();
})();
