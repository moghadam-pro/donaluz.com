// Dependency-free test of the startup audio state machine, with simulated browser policies.
'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const source = fs.readFileSync(path.join(__dirname, '../public/app.js'), 'utf8');
const startup = source.slice(0, source.indexOf('  let ticking = false;')) + '\n})();';
const flush = () => new Promise(resolve => setImmediate(resolve));

async function scenario(block, delayed = false) {
  let allow = !block, attempts = 0, resolvePlay, rejectPlay, releaseFonts;
  class Element { closest() { return null; } }
  const makeElement = () => Object.assign(new Element(), {
    classList:{add(){},toggle(){}}, textContent:'', setAttribute(){}, querySelector(){return null}
  });
  const loader = makeElement(), hero = {complete:true}, status = makeElement(), button = makeElement();
  const listeners = {};
  let sourceSet = false;
  const audio = {
    dataset:{src:'assets/audio/yalda.mp3'}, paused:true, ended:false,
    get src(){return sourceSet ? this.dataset.src : ''}, set src(v){sourceSet=true;},
    play(){
      attempts++;
      if (!allow) return Promise.reject(Object.assign(new Error('Blocked'),{name:'NotAllowedError'}));
      if (delayed) return new Promise((res,rej)=>{resolvePlay=res;rejectPlay=rej});
      this.paused=false; return Promise.resolve();
    },
    pause(){this.paused=true; if(rejectPlay)rejectPlay(Object.assign(new Error('Aborted'),{name:'AbortError'}));}
  };
  button.addEventListener=(type,cb)=>listeners.button=cb;
  const document = {
    querySelector(s){return ({'#loader':loader,'#hero-image':hero,'#yalda-audio':audio,'#audio-status':status})[s]||makeElement()},
    querySelectorAll(s){return s==='[data-sound]'?[button]:[]},
    fonts:{ready:new Promise(resolve=>{releaseFonts=resolve})},
    body:makeElement(),
    addEventListener(type,cb){listeners[type]=cb}
  };
  vm.runInNewContext(startup,{document,window:{},matchMedia:()=>({matches:false}),setTimeout:()=>{},clearTimeout:()=>{},Element});
  assert.equal(sourceSet,false,'No MP3 before critical assets settle');
  assert.equal(attempts,0);
  releaseFonts();
  await flush();
  assert.equal(attempts,1,'Autoplay attempted as soon as loader is released');
  assert.equal(sourceSet,true);
  if (block) {
    assert.equal(audio.paused,true);
    assert.match(status.textContent,/اولین لمس/);
    allow=true;
    listeners.touchend({target:new Element(),type:'touchend'});
    await flush();
    assert.equal(attempts,2);
    assert.equal(audio.paused,false,'First permitted gesture retries playback');
  } else if (delayed) {
    listeners.button();
    await flush();
    assert.equal(audio.paused,true);
    assert.equal(status.textContent,'متوقف شده','A cancelled pending play cannot overwrite pause status');
    return;
  } else {
    assert.equal(audio.paused,false,'Automatic start without scrolling');
  }
  listeners.button();
  assert.equal(audio.paused,true);
  const previous=attempts;
  listeners.click({target:new Element(),type:'click'});
  await flush();
  assert.equal(attempts,previous,'Manual stop persists across subsequent gestures');
}
(async()=>{
  await scenario(false); await scenario(true); await scenario(false,true);
  console.log('PASS: deferred source, immediate autoplay, blocked-policy retry, manual pause, buffering cancellation.');
})().catch(error=>{console.error(error);process.exitCode=1;});
