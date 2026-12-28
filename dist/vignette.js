import * as THREE from 'three';
import { LEVEL,createRun,hazardAt,stepRun } from './vignette-sim.js';

// Original 3D portfolio demo; not a recreation of the separate Unity project.
export function createVignette(scene,options={}){
 const reduced=!!options.reduced,onExit=options.onExit||(()=>{});
 const hud=document.getElementById('game-hud'),foodText=document.getElementById('game-food'),timeText=document.getElementById('game-time'),hazardHud=document.getElementById('game-hazard'),hazardTitle=document.getElementById('game-hazard-title'),hazardDetail=document.getElementById('game-hazard-detail'),objective=document.getElementById('game-objective'),pause=document.getElementById('game-pause'),overlay=document.getElementById('game-overlay'),heading=document.getElementById('game-title'),copy=document.getElementById('game-copy'),overline=document.getElementById('game-overline'),takeaway=document.getElementById('game-takeaway'),start=document.getElementById('game-start'),exit=document.getElementById('game-exit'),dpad=document.getElementById('game-dpad');
 const root=new THREE.Group();root.visible=false;scene.add(root);
 const M=(color,roughness=.65,metalness=.06,extra={})=>new THREE.MeshStandardMaterial({color,roughness,metalness,...extra});
 const plinth=M(0x232b24,.7,.2),trim=M(0x6b745a,.46,.44),grout=M(0x57574a,.97),wood=M(0x8c6744,.78),darkWood=M(0x59412d,.76),cabinet=M(0x85947b,.76),metal=M(0xb1b9ae,.23,.7),paper=M(0xd4c7a5,.87),crumbMat=M(0xe8b65a,.81,.02),dark=M(0x38261e,.4,.17),warm=M(0x9c5935,.5,.16),black=M(0x131b15,.25,.05);
 const pathMat=new THREE.MeshBasicMaterial({color:0x719b52,transparent:true,opacity:.22,depthWrite:false});
 const laneMarkMat=new THREE.MeshBasicMaterial({color:0x84a25d,transparent:true,opacity:.58});
 const hazardMat=new THREE.MeshBasicMaterial({color:0xc4a55d,transparent:true,opacity:.17,depthWrite:false});
 const hazardEdge=new THREE.MeshBasicMaterial({color:0xd7bc70,transparent:true,opacity:.85});
 const nestMat=M(0xcbe96f,.48,.13,{emissive:0x93da43,emissiveIntensity:.50});
 const foodRingMat=M(0xffd078,.48,.1,{emissive:0xf7a640,emissiveIntensity:.49});
 function mesh(p,g,m,x=0,y=0,z=0,shadow=true){const o=new THREE.Mesh(g,m);o.position.set(x,y,z);o.castShadow=shadow;o.receiveShadow=shadow;p.add(o);return o}
 function box(p,w,h,d,m,x=0,y=0,z=0,shadow=true){return mesh(p,new THREE.BoxGeometry(w,h,d),m,x,y,z,shadow)}
 function cyl(p,rt,rb,h,m,x=0,y=0,z=0,seg=32){return mesh(p,new THREE.CylinderGeometry(rt,rb,h,seg),m,x,y,z)}
 function sphere(p,r,m,x=0,y=0,z=0,sx=1,sy=1,sz=1){const o=mesh(p,new THREE.SphereGeometry(r,14,10),m,x,y,z);o.scale.set(sx,sy,sz);return o}
 function ring(p,r,t,m,x=0,y=0,z=0){const o=mesh(p,new THREE.TorusGeometry(r,t,7,40),m,x,y,z,false);o.rotation.x=-Math.PI/2;return o}
 function tube(p,points,r,m){const path=new THREE.CatmullRomCurve3(points.map(v=>new THREE.Vector3(...v)));return mesh(p,new THREE.TubeGeometry(path,10,r,6,false),m)}
 function rod(p,a,b,r,m){const v=new THREE.Vector3(...a),t=new THREE.Vector3(...b).sub(v);const o=cyl(p,r,r,t.length(),m,0,0,0,12);o.position.copy(v.addScaledVector(t,.5));o.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),t.normalize());return o}
 function plate(text,bg='#29352c',fg='#d5e5c6',w=1.7,h=.38){
   const c=document.createElement('canvas');c.width=512;c.height=114;const ctx=c.getContext('2d');ctx.fillStyle=bg;ctx.fillRect(0,0,512,114);ctx.fillStyle=fg;ctx.textAlign='center';ctx.textBaseline='middle';ctx.font='800 39px Arial';ctx.fillText(text,256,57);const tex=new THREE.CanvasTexture(c);tex.colorSpace=THREE.SRGBColorSpace;return new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({map:tex,side:THREE.DoubleSide,transparent:true,opacity:.9,depthWrite:false}));
 }
 function floorText(text,x,z,w,h,bg,fg){const o=plate(text,bg,fg,w,h);o.rotation.x=-Math.PI/2;o.position.set(x,.082,z);root.add(o);return o}
 // Low kitchen-floor diorama, clean boundaries and a readable tiled layout.
 box(root,10.56,.33,6.50,plinth,0,-.22,0);box(root,10.45,.06,6.38,trim,0,-.04,0);box(root,10.28,.075,6.26,grout,0,.015,0);
 const tileGeo=new THREE.BoxGeometry(.993,.035,.87),tileMat=M(0xffffff,.78,.03);
 const tiles=new THREE.InstancedMesh(tileGeo,tileMat,70);const dummy=new THREE.Object3D();const palette=[0xb8a98a,0xc0b097,0xb2a68b,0xc5b79a,0xb6aa91];let index=0;
 for(let z=0;z<7;z++)for(let x=0;x<10;x++){dummy.position.set(-4.5+x,.059,-2.70+z*.9);dummy.updateMatrix();tiles.setMatrixAt(index,dummy.matrix);tiles.setColorAt(index,new THREE.Color(palette[(x*13+z*7)%palette.length]));index++;}
 tiles.receiveShadow=true;root.add(tiles);
 for(const z of [-3.10,3.10])box(root,10.35,.05,.065,trim,0,.085,z,false);
 for(const x of [-5.10,5.10])box(root,.065,.05,6.28,trim,x,.085,0,false);
 // Covered paths bypass the broom. Gameplay paths deliberately remain open.
 for(const z of [-2.1,2.1]){box(root,8.30,.003,.72,pathMat,0,.081,z,false);for(let i=0;i<10;i++)box(root,.38,.003,.04,laneMarkMat,-3.80+i*.80,.085,z+(z>0?.35:-.35),false)}
 floorText('COVERED ROUTE',-.15,-2.10,1.62,.34,'#3c5736','#e4efcf');floorText('COVERED ROUTE',-.15,2.10,1.62,.34,'#3c5736','#e4efcf');
 const hz=LEVEL.hazard;
 const dangerZone=box(root,(hz.maxX-hz.minX)+hz.halfWidth*2,.002,hz.halfDepth*2,hazardMat,0,.084,0,false);
 for(const z of [-hz.halfDepth,hz.halfDepth])for(let i=0;i<11;i++)box(root,.27,.003,.055,hazardEdge,-2.54+i*.505,.09,z,false);
 floorText('SWEEP ZONE',0,.72,1.54,.33,'#6c4a2d','#ffdfaa');
 // Obstacles are precisely aligned with the simulation collision rectangles.
 LEVEL.obstacles.forEach((o,i)=>{
   box(root,o.w, .72,o.d,wood,o.x,.45,o.z);
   box(root,o.w+.035,.13,o.d+.035,darkWood,o.x,.14,o.z);
   box(root,o.w,.035,o.d,trim,o.x,.825,o.z);
 });
 // Decorative overscale cabinets behind the collision boundary.
 for(let k=0;k<3;k++){
   const x=-3.55+k*2.35;box(root,2.20,1.30,.62,cabinet,x,.75,-3.54);
   box(root,2.24,.12,.70,darkWood,x,1.47,-3.54);
   for(const dx of [-.50,.50]){box(root,.94,1.04,.05,wood,x+dx,.73,-3.20);box(root,.84,.94,.027,cabinet,x+dx,.73,-3.16);box(root,.25,.04,.055,metal,x+dx,.90,-3.12)}
 }
 // Overscale cup and spoon are outside the playable bounds.
 const mug=new THREE.Group();mug.position.set(3.95,.10,-3.57);root.add(mug);
 cyl(mug,.36,.30,.66,paper,0,.34,0,24);cyl(mug,.31,.31,.008,darkWood,0,.676,0,24);const mugTop=ring(mug,.33,.035,paper,0,.68,0);const handle=mesh(mug,new THREE.TorusGeometry(.20,.043,8,28),paper,.36,.39,0);handle.rotation.y=Math.PI/2;
 // Nest has a luminous ring and an unambiguous safe target.
 const nestGroup=new THREE.Group();nestGroup.position.set(LEVEL.nest.x,.084,LEVEL.nest.z);root.add(nestGroup);
 cyl(nestGroup,.59,.59,.009,pathMat,0,.006,0,40);
 ring(nestGroup,.58,.035,nestMat,0,.015,0);
 floorText('NEST',LEVEL.nest.x,LEVEL.nest.z+.15,.79,.28,'#3a5836','#e7f8c3');
 // Three individual food pickups with rings and irregular crumbs.
 const pickups=LEVEL.food.map((f,i)=>{
   const group=new THREE.Group();group.position.set(f.x,.09,f.z);root.add(group);
   ring(group,.27,.023,foodRingMat,0,.008,0);
   const pieces=new THREE.Group();group.add(pieces);
   for(let k=0;k<5;k++){const a=k*2.399,r=.065+(k%3)*.021;let crumb=mesh(pieces,new THREE.DodecahedronGeometry(.095+(k%3)*.021,0),crumbMat,Math.sin(a)*r,.11+(k%2)*.03,Math.cos(a)*r);crumb.scale.set(1.2,.72,.91);crumb.rotation.set(k*.45,k*.60,k*.31)}
   return {group,pieces};
 });
 // The ant's six segmented legs and clearly defined body.
 const player=new THREE.Group();root.add(player);
 const body=new THREE.Group();player.add(body);
 sphere(body,.15,dark,0,.19,.21,1.02,.82,1.27);sphere(body,.115,warm,0,.19,.025,1,.87,1.18);sphere(body,.125,warm,0,.19,-.16,1,.94,1);
 sphere(body,.025,black,-.069,.225,-.237);sphere(body,.025,black,.069,.225,-.237);
 for(const side of [-1,1])tube(body,[[side*.041,.25,-.23],[side*.115,.34,-.34],[side*.19,.32,-.43]],.013,warm);
 const legPivots=[];
 for(const side of [-1,1])for(let i=0;i<3;i++){
   const g=new THREE.Group();g.position.set(0,.13,-.08+i*.125);body.add(g);
   tube(g,[[0,0,0],[side*.14,.055,-.025],[side*.26,.035,(i-1)*.07],[side*.32,-.12,(i-1)*.11]],.018,dark);
   legPivots.push({g,side,i});
 }
 // The broom head's rendered dimensions exactly match its sweep collider.
 const broom=new THREE.Group();root.add(broom);
 const broomHeadWidth=hz.halfWidth*2,broomHeadDepth=hz.halfDepth*2;
 box(broom,broomHeadWidth,.16,broomHeadDepth,darkWood,0,.39,0);
 box(broom,broomHeadWidth-.035,.075,broomHeadDepth-.04,wood,0,.49,0);
 // Bristles in tightly spaced rows (all visually end at floor level).
 const bristleMat=M(0xb29b67,.91,.02);
 const bristles=new THREE.InstancedMesh(new THREE.CylinderGeometry(.014,.013,.22,6),bristleMat,45);let bristleIndex=0;
 for(let z=0;z<15;z++)for(let x=0;x<3;x++){
   dummy.position.set(-.18+x*.18,.205,-.92+z*.132);dummy.rotation.set(0,0,.04*((x%2)*2-1));dummy.updateMatrix();bristles.setMatrixAt(bristleIndex++,dummy.matrix);
 }
 bristles.castShadow=true;bristles.receiveShadow=true;broom.add(bristles);
 rod(broom,[0,.50,0],[.56,1.64,-.83],.047,wood);rod(broom,[.56,1.64,-.83],[.69,1.91,-1.03],.049,metal);
 // Mesh-state controller; no simulation timers when paused or after a run.
 let state=createRun(),active=false,lastStatus='ready',keys=new Set(),touch=new Map(),lastX=state.x,lastZ=state.z,walkTime=0,gait=0;
 const directions={ArrowUp:'up',w:'up',ArrowDown:'down',s:'down',ArrowLeft:'left',a:'left',ArrowRight:'right',d:'right'};
 function clearInput(){keys.clear();touch.clear();document.querySelectorAll('[data-move]').forEach(b=>b.classList.remove('active'));}
 function movement(){const vals=new Set([...keys,...touch.values()]);return {x:(vals.has('right')?1:0)-(vals.has('left')?1:0),z:(vals.has('down')?1:0)-(vals.has('up')?1:0)};}
 function showOverlay(which){
   const collected=state.count,elapsed=Math.round(state.elapsed);
   overlay.hidden=false;
   if(which==='ready'){overline.textContent='PLAYABLE DESIGN STUDY';heading.textContent='One ant. Three crumbs.';copy.textContent='Move using WASD, arrow keys or touch controls. Collect three crumbs, avoid the broom during its sweep, and return to the green nest.';takeaway.textContent='Design principle: amber telegraphs danger, red is active danger, and the covered routes offer a slower alternative.';start.textContent='Start run';}
   else if(which==='paused'){overline.textContent='RUN PAUSED';heading.textContent='Take a breather.';copy.textContent='Your progress and the hazard timing are paused.';takeaway.textContent='Food collected: '+collected+'/3 · Time left: '+Math.max(0,Math.ceil(LEVEL.duration-state.elapsed))+'s';start.textContent='Resume run';}
   else if(which==='won'){overline.textContent='CHALLENGE COMPLETE';heading.textContent='You made it home.';copy.textContent='Collected all three crumbs and returned to the nest in '+elapsed+' seconds. You navigated an active hazard by reading its warning or choosing a safer route.';takeaway.textContent='Design takeaway: a clear telegraph and meaningful alternate path let the player make informed decisions, instead of taking damage without warning.';start.textContent='Play again';}
   else{overline.textContent='RUN ENDED';heading.textContent=state.reason==='time'?'Time ran out.':'Caught by the broom.';copy.textContent='You collected '+collected+'/3 crumbs. '+(state.reason==='time'?'Try a shorter route while keeping an eye on the hazard.':'Wait for the broom to finish its sweep, or use the covered lanes.');takeaway.textContent='Design takeaway: failure should communicate the cause and offer a clear opportunity to learn and retry.';start.textContent='Retry';}
   clearInput();pause.disabled=true;requestAnimationFrame(()=>{if(active&&!overlay.hidden)start.focus()});
 }
 function refreshHud(){
   const h=hazardAt(state.elapsed);
   foodText.textContent=String(state.count);timeText.textContent=Math.max(0,Math.ceil(LEVEL.duration-state.elapsed))+'s';
   hazardHud.dataset.phase=h.phase;hazardTitle.textContent={safe:'SAFE',warning:'WARNING',sweep:'SWEEPING',recover:'CLEAR'}[h.phase];
   hazardDetail.textContent={safe:'Warning in '+h.remaining.toFixed(1)+'s',warning:'Move to cover · '+h.remaining.toFixed(1)+'s',sweep:'Avoid moving broom',recover:'Safe to cross'}[h.phase];
   objective.textContent=state.count===LEVEL.food.length?'All crumbs collected — return to the green nest!':'Collect three crumbs, then return to the nest.';
 }
 function refreshScene(dt){
   let h=hazardAt(state.elapsed);
   player.position.set(state.x,.083,state.z);
   const delta=Math.hypot(state.x-lastX,state.z-lastZ);lastX=state.x;lastZ=state.z;
   if(delta>.001){const rotateDiff=Math.atan2(Math.sin(state.heading-player.rotation.y),Math.cos(state.heading-player.rotation.y));player.rotation.y+=rotateDiff*Math.min(1,dt*16);}
   if(!reduced){walkTime+=delta*15;gait=THREE.MathUtils.lerp(gait,delta>.001?1:0,Math.min(1,dt*15));legPivots.forEach(({g,side,i})=>{const wave=Math.sin(walkTime+(i%2)*Math.PI+(side<0?Math.PI:0));g.rotation.y=wave*.32*gait;g.rotation.z=side*Math.max(0,wave)*.15*gait;});body.position.y=.013*Math.abs(Math.sin(walkTime))*gait;}
   for(let i=0;i<pickups.length;i++){const o=pickups[i];o.group.visible=!state.food[i];if(!reduced){o.pieces.rotation.y=state.elapsed*.85+i;o.pieces.position.y=.015*Math.sin(state.elapsed*3+i);}}
   nestMat.emissiveIntensity=state.count===LEVEL.food.length?1.15:.42;
   broom.visible=h.phase==='sweep'||h.phase==='warning';
   broom.position.set(h.x,.082,0);
   broom.rotation.y=0;
   dangerZone.material.color.set(h.phase==='sweep'?0xff633b:h.phase==='warning'?0xffc650:0xc4a55d);
   dangerZone.material.opacity=h.phase==='sweep'?.43:h.phase==='warning'?(.36+(reduced?0:.15*Math.sin(state.elapsed*14))):.13;
   hazardEdge.color.set(h.phase==='sweep'?0xff754b:h.phase==='warning'?0xffd46d:0xb7a56a);
 }
 function begin(){if(!active)return;if(state.status==='paused'){state.status='running'}else{state=createRun();state.status='running';lastX=state.x;lastZ=state.z;walkTime=0;player.rotation.y=0;}
   overlay.hidden=true;pause.disabled=false;lastStatus='running';clearInput();refreshScene(.016);refreshHud();document.getElementById('studio-view').focus({preventScroll:true});}
 function pauseRun(){if(state.status==='running'){state.status='paused';lastStatus='paused';showOverlay('paused');}}
 start.addEventListener('click',begin);exit.addEventListener('click',onExit);pause.addEventListener('click',pauseRun);
 document.addEventListener('keydown',e=>{if(!active)return;const k=e.key.length===1?e.key.toLowerCase():e.key;if(k==='Escape'){if(state.status==='running'){e.preventDefault();pauseRun()}return;}if(directions[k]&&state.status==='running'){e.preventDefault();keys.add(directions[k]);}});
 document.addEventListener('keyup',e=>{const k=e.key.length===1?e.key.toLowerCase():e.key;if(directions[k])keys.delete(directions[k]);});
 window.addEventListener('blur',()=>{if(active)pauseRun()});document.addEventListener('visibilitychange',()=>{if(active&&document.hidden)pauseRun()});
 document.querySelectorAll('[data-move]').forEach(b=>{
   b.addEventListener('pointerdown',e=>{if(!active||state.status!=='running')return;e.preventDefault();b.setPointerCapture(e.pointerId);touch.set(e.pointerId,b.dataset.move);b.classList.add('active')});
   function release(e){touch.delete(e.pointerId);b.classList.toggle('active',[...touch.values()].includes(b.dataset.move))}
   b.addEventListener('pointerup',release);b.addEventListener('pointercancel',release);b.addEventListener('lostpointercapture',release);
 });
 let uiElapsed=0;
 return {
   open(){active=true;root.visible=true;hud.hidden=false;document.getElementById('studio-view').tabIndex=-1;state=createRun();lastStatus='ready';lastX=state.x;lastZ=state.z;walkTime=0;player.rotation.y=0;refreshScene(.016);refreshHud();showOverlay('ready');},
   close(){active=false;root.visible=false;hud.hidden=true;overlay.hidden=true;clearInput();state=createRun()},
   restart(){if(active){state=createRun();lastStatus='ready';lastX=state.x;lastZ=state.z;player.rotation.y=0;refreshScene(.016);refreshHud();showOverlay('ready');}},
   update(dt){if(!active)return;if(state.status==='running'){stepRun(state,dt,movement());refreshScene(dt);uiElapsed+=dt;if(uiElapsed>.08){refreshHud();uiElapsed=0}if(lastStatus!==state.status){lastStatus=state.status;refreshHud();showOverlay(state.status)}}},
   pause:pauseRun,
   get active(){return active}
 };
}
