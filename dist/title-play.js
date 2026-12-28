import * as THREE from 'three';
import {createVignette} from './vignette.js';
import {LEVEL,createRun,hazardAt,stepRun} from './vignette-sim.js';
const $=id=>document.getElementById(id);
export function createPlay(host,onExit,reduced){
 let renderer;
 try{renderer=new THREE.WebGLRenderer({alpha:true,antialias:true,powerPreference:'high-performance'})}catch{return createFallback(host,onExit)}
 try{
  renderer.setClearColor(0x000000,0);renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.25;host.append(renderer.domElement);
  const scene=new THREE.Scene(),camera=new THREE.PerspectiveCamera(40,1,.15,100);
  scene.add(new THREE.HemisphereLight(0xf7ebce,0x748381,2.3));
  const key=new THREE.DirectionalLight(0xffe3bc,3);key.position.set(-5,9,7);scene.add(key);
  const fill=new THREE.DirectionalLight(0xb1c7e1,1.3);fill.position.set(7,7,-5);scene.add(fill);
  const game=createVignette(scene,{onExit,reduced});let last=0,active=false,invalid=false;
  function resize(){const w=host.clientWidth||1,h=host.clientHeight||1;renderer.setSize(w,h,false);renderer.setPixelRatio(Math.min(devicePixelRatio||1,1.45));camera.aspect=w/h;camera.updateProjectionMatrix();let d=camera.aspect<1.4?1.4/camera.aspect:1;camera.position.set(0,11.8*d,10.3*d);camera.lookAt(0,.1,-.16)}
  new ResizeObserver(resize).observe(host);
  renderer.domElement.addEventListener('webglcontextlost',e=>{e.preventDefault();invalid=true;game.pause()});
  function tick(t){requestAnimationFrame(tick);if(!active||invalid||document.hidden){last=t;return}const dt=last?Math.min(.05,(t-last)/1000):0;last=t;game.update(dt);renderer.render(scene,camera)}requestAnimationFrame(tick);
  return{open(){active=true;resize();game.open()},close(){active=false;game.close()},pause(){game.pause()}}
 }catch(e){console.warn('3D challenge unavailable',e);renderer.dispose();host.replaceChildren();return createFallback(host,onExit)}
}
function createFallback(host,onExit){
 const canvas=document.createElement('canvas');canvas.setAttribute('aria-label','Top-down playable challenge');host.append(canvas);
 const ctx=canvas.getContext('2d');let state=createRun(),active=false,last=0,pressed=new Set(),touch=new Map(),width=1,height=1;
 const note=document.createElement('div');note.className='fallback-game-note';note.textContent='2D compatibility mode';host.append(note);
 const directions={ArrowUp:'up',w:'up',ArrowDown:'down',s:'down',ArrowLeft:'left',a:'left',ArrowRight:'right',d:'right'};
 function resize(){width=host.clientWidth||1;height=host.clientHeight||1;const ratio=Math.min(devicePixelRatio||1,1.6);canvas.width=width*ratio;canvas.height=height*ratio;ctx.setTransform(ratio,0,0,ratio,0,0)}
 new ResizeObserver(resize).observe(host);
 function movement(){const a=new Set([...pressed,...touch.values()]);return{x:Number(a.has('right'))-Number(a.has('left')),z:Number(a.has('down'))-Number(a.has('up'))}}
 function hud(){const h=hazardAt(state.elapsed);$('game-food').textContent=state.count;$('game-time').textContent=Math.ceil(Math.max(0,LEVEL.duration-state.elapsed))+'s';$('game-hazard').dataset.phase=h.phase;$('game-hazard-title').textContent=h.phase==='sweep'?'SWEEP':h.phase==='warning'?'WARNING':'SAFE';$('game-hazard-detail').textContent=h.phase==='sweep'?'Avoid the broom':h.phase==='warning'?'Find cover':'Collect food';$('game-objective').textContent=state.count===3?'Return to the nest.':'Collect three crumbs, then return to the nest.'}
 function overlay(mode){$('game-overlay').hidden=false;$('game-pause').disabled=true;pressed.clear();touch.clear();const text={ready:['One ant. Three crumbs.','Move through a kitchen floor, collect food, avoid the sweeps and return to the nest.','Read the amber warning and use the green covered routes.','Start run'],paused:['Take a breather.','Your run is paused.','Continue when you are ready.','Resume'],won:['All crumbs collected.','You made it back safely.','Try again and look for a shorter safe route.','Replay'],lost:[state.reason==='time'?'Time ran out.':'Caught by the broom.','Try a different timing or use the protected route.','Risk and reward depend on readable warnings and fair timing.','Retry']}[mode];$('game-title').textContent=text[0];$('game-copy').textContent=text[1];$('game-takeaway').textContent=text[2];$('game-start').textContent=text[3]}
 function begin(){if(!active)return;if(state.status==='paused')state.status='running';else{state=createRun();state.status='running'}pressed.clear();$('game-overlay').hidden=true;$('game-pause').disabled=false;hud();$('studio-view').focus({preventScroll:true})}
 function pause(){if(state.status==='running'){state.status='paused';overlay('paused')}}
 $('game-start').addEventListener('click',begin);$('game-exit').addEventListener('click',onExit);$('game-pause').addEventListener('click',pause);
 document.addEventListener('keydown',e=>{if(!active)return;const k=e.key.length===1?e.key.toLowerCase():e.key;if(k==='Escape'){e.preventDefault();pause()}if(directions[k]&&state.status==='running'){e.preventDefault();pressed.add(directions[k])}});
 document.addEventListener('keyup',e=>{const k=e.key.length===1?e.key.toLowerCase():e.key;if(directions[k])pressed.delete(directions[k])});window.addEventListener('blur',pause);document.addEventListener('visibilitychange',()=>{if(document.hidden)pause()});
 document.querySelectorAll('[data-move]').forEach(b=>{b.addEventListener('pointerdown',e=>{if(!active||state.status!=='running')return;e.preventDefault();b.setPointerCapture(e.pointerId);touch.set(e.pointerId,b.dataset.move)});for(const type of ['pointerup','pointercancel','lostpointercapture'])b.addEventListener(type,e=>touch.delete(e.pointerId))});
 function draw(){ctx.clearRect(0,0,width,height);const sc=Math.min((width-22)/10.9,(height-120)/6.8),cx=width/2,cy=height/2+15;if(sc<=0)return;ctx.save();ctx.translate(cx,cy);ctx.scale(sc,sc);
 ctx.fillStyle='#514c3d';ctx.fillRect(-5.2,-3.21,10.4,6.42);for(let x=0;x<10;x++)for(let z=0;z<7;z++){ctx.fillStyle=['#b2a487','#bcb097','#aa9c82'][(x+z)%3];ctx.fillRect(-5+x,-3.1+z*.88,.98,.86)}
 for(const z of [-2.1,2.1]){ctx.fillStyle='#637f4a77';ctx.fillRect(-4.4,z-.37,8.8,.74);ctx.strokeStyle='#45653b';ctx.lineWidth=.04;ctx.setLineDash([.2,.15]);ctx.strokeRect(-4.4,z-.37,8.8,.74);ctx.setLineDash([])}
 const h=hazardAt(state.elapsed),zone=LEVEL.hazard;ctx.fillStyle=h.phase==='sweep'?'#b6534877':h.phase==='warning'?'#f0b84e77':'#90733d44';ctx.fillRect(zone.minX-zone.halfWidth,-zone.halfDepth,zone.maxX-zone.minX+2*zone.halfWidth,2*zone.halfDepth);
 for(const o of LEVEL.obstacles){ctx.fillStyle='#684c32';ctx.fillRect(o.x-o.w/2,o.z-o.d/2,o.w,o.d);ctx.strokeStyle='#a47b4c';ctx.lineWidth=.045;ctx.strokeRect(o.x-o.w/2,o.z-o.d/2,o.w,o.d)}
 ctx.beginPath();ctx.arc(LEVEL.nest.x,LEVEL.nest.z,.63,0,Math.PI*2);ctx.fillStyle='#649b4488';ctx.fill();ctx.strokeStyle='#bbf16b';ctx.lineWidth=.075;ctx.stroke();
 ctx.font='bold .24px Manrope';ctx.textAlign='center';ctx.fillStyle='#c6f4a9';ctx.fillText('NEST',LEVEL.nest.x,.05);
 LEVEL.food.forEach((f,i)=>{if(state.food[i])return;ctx.beginPath();ctx.arc(f.x,f.z,.28,0,Math.PI*2);ctx.fillStyle='#ecb64c';ctx.fill();ctx.strokeStyle='#fff4b2';ctx.lineWidth=.045;ctx.stroke()});
 if(h.phase==='warning'||h.phase==='sweep'){ctx.fillStyle=h.phase==='sweep'?'#b13930':'#ba873b';ctx.fillRect(h.x-zone.halfWidth,-zone.halfDepth,2*zone.halfWidth,2*zone.halfDepth);ctx.fillStyle='#60331d';ctx.fillRect(h.x-.065,-1.9,.13,1.1)}
 ctx.save();ctx.translate(state.x,state.z);ctx.rotate(-state.heading);ctx.fillStyle='#40291e';for(const z of [-.14,.01,.17]){ctx.beginPath();ctx.ellipse(0,z,.115,.13,0,0,Math.PI*2);ctx.fill()}ctx.strokeStyle='#38291e';ctx.lineWidth=.035;for(const sign of [-1,1])for(let i=0;i<3;i++){ctx.beginPath();ctx.moveTo(sign*.075,i*.1-.12);ctx.lineTo(sign*.22,i*.1-.17);ctx.lineTo(sign*.29,i*.1-.05);ctx.stroke()}ctx.restore();ctx.restore()}
 function frame(t){requestAnimationFrame(frame);if(!active||document.hidden){last=t;return}const dt=last?Math.min(.05,(t-last)/1000):0;last=t;if(state.status==='running'){stepRun(state,dt,movement());hud();if(state.status!=='running')overlay(state.status)}draw()}requestAnimationFrame(frame);
 return{open(){active=true;resize();state=createRun();$('game-hud').hidden=false;hud();overlay('ready')},close(){active=false;$('game-hud').hidden=true;$('game-overlay').hidden=true;pressed.clear();touch.clear()},pause}
}
