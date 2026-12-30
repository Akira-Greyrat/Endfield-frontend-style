/* Independent from the motion engine. Static assets also work under file://. */
(() => {
  'use strict';
  const folder=new URL('audio/',document.currentScript?.src||new URL('../assets/endfield-audio.js',document.baseURI));
  const library=Object.freeze({
    tap:Object.freeze({label:'轻触',file:'ui/ui_click.ogg'}),
    toggle:Object.freeze({label:'开关',file:'ui/ui_toggle.ogg'}),
    confirm:Object.freeze({label:'确认',file:'ui/ui_confirm.ogg'}),
    hold:Object.freeze({label:'长按',file:'ui/morph_hold.ogg'}),
    scan:Object.freeze({label:'扫描',file:'scan.wav'}),
    error:Object.freeze({label:'校验提醒',file:'error.wav'}),
    dial:Object.freeze({label:'机械旋钮',file:'dial.wav'})
  });
  function create({base=folder,enabled=false,volume=.28,sounds=library}={}){
    const src=new URL(base,document.baseURI);
    const voices=new Set();
    let disposed=false,last='',lastAt=-Infinity;
    const clamp=n=>Number.isFinite(+n)?Math.max(0,Math.min(1,+n)):0;
    let level=clamp(volume);
    function stop(key){
      for(const v of voices)if(!key||v.key===key){
        v.audio.pause();v.audio.onended=v.audio.onerror=null;voices.delete(v);
      }
    }
    const hide=()=>{if(document.hidden)stop()};
    document.addEventListener('visibilitychange',hide);
    window.addEventListener('pagehide',hideAll);
    function hideAll(){stop()}
    async function play(key,{preview=false}={}){
      if(disposed||document.hidden||(!preview&&!enabled)||!level||!Object.hasOwn(sounds,key))return false;
      const now=performance.now();
      if(!preview&&last===key&&now-lastAt<65)return false;
      if(preview)stop();
      else {stop(key);if(voices.size>=3)stop(voices.values().next().value.key)}
      last=key;lastAt=now;
      if(typeof Audio!=='function')return false;
      const v={key,audio:new Audio()};
      voices.add(v);
      const release=()=>voices.delete(v);
      v.audio.onended=v.audio.onerror=release;
      try{
        v.audio.volume=level;
        v.audio.src=new URL(sounds[key].file,src).href;
        await v.audio.play();return true;
      }catch{release();return false}
    }
    return {
      play,stop,
      setEnabled(on){enabled=!!on;if(!enabled)stop()},
      setVolume(value){level=clamp(value);for(const v of voices)v.audio.volume=level},
      dispose(){stop();disposed=true;document.removeEventListener('visibilitychange',hide);window.removeEventListener('pagehide',hideAll)}
    };
  }
  window.EFAudio={create,library};
})();
