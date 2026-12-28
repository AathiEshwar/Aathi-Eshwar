import * as THREE from 'three';
import { OrbitControls } from './vendor/OrbitControls.js';
import { createVignette } from './vignette.js';

const studio=document.getElementById('studio'),viewport=document.getElementById('studio-view'),container=document.getElementById('studio-canvas'),labelRoot=document.getElementById('studio-labels');
const buttons=[...document.querySelectorAll('[data-exhibit]')],open=document.getElementById('studio-open'),reset=document.getElementById('studio-reset'),expand=document.getElementById('studio-expand'),play=document.getElementById('studio-play'),tour=document.getElementById('studio-tour');
const projects={
 overview:{title:'Explore the design studio.',category:'INTERACTIVE EXHIBITS',description:'Select a project to explore its design breakdown.',action:'View projects'},
 tiny:{title:'Tiny Trouble',category:'GAMEPLAY & PROTOTYPING',description:'A miniature ant survival adventure. Explore routes, hazards and the core gameplay loop.',action:'Read case study'},
 tag:{title:'TAG Poker',category:'GAME UX & LIVEOPS',description:'Player decisions, VIP systems, in-game currencies, and clear table interactions.',action:'Read case study'},
 track:{title:'Track Master',category:'CASUAL GAME DESIGN',description:'Simple one-tap train movement. Spatial awareness, timing and collision avoidance.',action:'Read case study'},
 trident:{title:'Systems & progression',category:'GAME ECONOMY',description:'Feature design, reward balancing, progression curves and clear system rules.',action:'Read breakdown'},
 sandman:{title:'Technical art',category:'PROCEDURAL & ENGINE WORK',description:'Procedural experimentation, VFX and bringing design ideas into real-time engines.',action:'Watch reel'}
};
let selected='overview',cameraSelect=()=>{},resetCamera=()=>{},isExpanded=false,gameActive=false;
let startMini=()=>false,stopMini=()=>{},restartMini=()=>{},returnFocus=null;
let inerted=[];
const tourOrder=['overview','tiny','tag','track','trident','sandman'];
function select(id,move=true){
 const item=projects[id]||projects.overview;selected=id;
 buttons.forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.exhibit===id)));
 [...labelRoot.children].forEach(b=>b.classList.toggle('active',b.dataset.exhibit===id));
 document.getElementById('studio-category').textContent=item.category;
 document.getElementById('studio-title').textContent=item.title;
 document.getElementById('studio-description').textContent=item.description;
 open.textContent=item.action;
 play.hidden=id!=='tiny';
 tour.textContent=id==='overview'?'Tour':id==='sandman'?'Finish tour':'Next exhibit';
 tour.setAttribute('aria-label',id==='overview'?'Start the guided exhibit tour':id==='sandman'?'Return to studio overview':'Visit the next design exhibit');
 if(move)cameraSelect(id);
}
buttons.forEach(b=>b.addEventListener('click',()=>select(b.dataset.exhibit)));
tour.addEventListener('click',()=>{if(gameActive)return;select(tourOrder[(tourOrder.indexOf(selected)+1)%tourOrder.length]);});
open.addEventListener('click',()=>{
 if(location.pathname.endsWith('playground.html')){location.href=selected==='overview'?'index.html#work':'index.html?project='+encodeURIComponent(selected)+'#work';return;}
 if(selected==='overview'){if(isExpanded)toggleExpand(false);document.getElementById('work')?.scrollIntoView({behavior:'smooth'});return;}
 if(isExpanded)toggleExpand(false);
 document.querySelector('.open-case[data-project="'+selected+'"]')?.click();
});
reset.addEventListener('click',()=>{if(gameActive){restartMini();return;}select('overview');resetCamera()});
function launchGame(){
 if(gameActive)return;
 if(studio.classList.contains('fallback-mode')){if(isExpanded)toggleExpand(false);document.getElementById('lab').scrollIntoView({behavior:'smooth'});return;}
 select('tiny',false);
 gameActive=true;
 studio.classList.add('game-mode');
 tour.hidden=true;reset.textContent='Restart';reset.setAttribute('aria-label','Restart game');
 toggleExpand(true);
 if(!startMini()){
   leaveGame(false);document.getElementById('lab').scrollIntoView({behavior:'smooth'});
 }
}
function leaveGame(keepExpanded=true){
 if(!gameActive)return;gameActive=false;
 studio.classList.remove('game-mode');stopMini();tour.hidden=false;reset.textContent='Reset';reset.setAttribute('aria-label','Reset camera');select('tiny');
 if(!keepExpanded&&isExpanded)toggleExpand(false);else if(keepExpanded&&isExpanded)play.focus({preventScroll:true});
}
play.addEventListener('click',launchGame);
document.getElementById('hero-play').addEventListener('click',launchGame);
document.getElementById('feature-play').addEventListener('click',launchGame);
function toggleExpand(force){
 const next=force??!isExpanded;
 if(next===isExpanded)return;
 if(!next&&gameActive)leaveGame(true);
 isExpanded=next;studio.classList.toggle('expanded',isExpanded);
 expand.setAttribute('aria-expanded',String(isExpanded));expand.setAttribute('aria-label',isExpanded?'Close expanded studio':'Expand studio');expand.textContent=isExpanded?'×':'⛶';
 document.body.style.overflow=isExpanded?'hidden':'';
 if(isExpanded){
   returnFocus=document.activeElement;
   studio.setAttribute('role','dialog');studio.setAttribute('aria-modal','true');
   // Prevent keyboard tabbing behind the expanded experience without hiding the studio.
   for(let node=studio;node!==document.body&&node.parentElement;node=node.parentElement){
     for(const sibling of node.parentElement.children){
       if(sibling===node||['SCRIPT','STYLE','LINK'].includes(sibling.tagName))continue;
       inerted.push([sibling,sibling.inert]);sibling.inert=true;
     }
   }
   expand.focus({preventScroll:true});
 }else{
   studio.removeAttribute('role');studio.removeAttribute('aria-modal');
   inerted.forEach(([node,prior])=>node.inert=prior);inerted=[];
   (returnFocus instanceof HTMLElement&&returnFocus.isConnected?returnFocus:expand).focus({preventScroll:true});returnFocus=null;
 }
}
expand.addEventListener('click',()=>toggleExpand());
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&isExpanded){e.preventDefault();if(gameActive)leaveGame(true);else toggleExpand(false)}});
const reduced=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
function unavailable(){if(gameActive)leaveGame(false);document.getElementById('studio-fallback').querySelector('p').textContent='Illustrated studio preview · WebGL unavailable. Explore the projects or try the 2D design lab.';reset.disabled=true;studio.classList.add('fallback-mode');document.getElementById('studio-fallback').querySelector('img').alt='AI-assisted concept illustration of the game design exhibition';document.querySelector('.studio-credit').textContent='AI-assisted concept illustration · not gameplay footage';document.getElementById('hero-play').firstChild.textContent='Try the design challenge ';document.getElementById('feature-play').textContent='Try the interactive design lab';play.textContent='Try design challenge';startMini=()=>false;}
let renderer;
try{
 renderer=new THREE.WebGLRenderer({alpha:true,antialias:true,powerPreference:'high-performance'});
}catch(e){unavailable()}
if(renderer){
 try{startStudio(renderer)}catch(err){console.error('Studio could not load',err);renderer.dispose();unavailable()}
}

function startStudio(renderer){
 const scene=new THREE.Scene();
 renderer.setPixelRatio(Math.min(devicePixelRatio,1.6));
 renderer.shadowMap.enabled=true;
 renderer.shadowMap.type=THREE.PCFSoftShadowMap;
 renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.38;
 renderer.outputColorSpace=THREE.SRGBColorSpace;
 renderer.setClearColor(0x000000,0);
 container.append(renderer.domElement);
 const canvas=renderer.domElement;canvas.setAttribute('aria-label','3D model of my interactive design studio');canvas.tabIndex=-1;
 const camera=new THREE.OrthographicCamera(-8,8,5,-5,.1,100);
 const origin=new THREE.Vector3(10.8,12.7,15.7),overviewTarget=new THREE.Vector3(0,.45,0);
 camera.position.copy(origin);camera.lookAt(overviewTarget);
 const controls=new OrbitControls(camera,canvas);
 controls.enableDamping=true;controls.dampingFactor=.085;controls.enablePan=false;controls.minPolarAngle=.30;controls.maxPolarAngle=Math.PI*.475;controls.minZoom=.72;controls.maxZoom=2.6;
 controls.target.copy(overviewTarget);controls.update();
 const hemi=new THREE.HemisphereLight(0xf5f3ff,0x403d55,2.5);scene.add(hemi);
 const sun=new THREE.DirectionalLight(0xfff3e3,3.7);sun.position.set(-5,13,8);sun.castShadow=true;
 sun.shadow.camera.left=-11;sun.shadow.camera.right=11;sun.shadow.camera.top=10;sun.shadow.camera.bottom=-10;
 sun.shadow.mapSize.set(1536,1536);sun.shadow.normalBias=.045;sun.shadow.bias=-.00022;sun.shadow.radius=4;
 scene.add(sun);
 const rim=new THREE.DirectionalLight(0xc4adff,1.8);rim.position.set(8,8,-7);scene.add(rim);
 const fill=new THREE.DirectionalLight(0xa4c4f1,.65);fill.position.set(-10,4,-5);scene.add(fill);
 const M=(color,roughness=.55,metalness=.1,extra={})=>new THREE.MeshStandardMaterial({color,roughness,metalness,...extra});
 const stone=M(0xb9b6c2,.78,.12),dark=M(0x252331,.64,.28),edge=M(0x8581ad,.35,.5),brass=M(0xb4a58e,.33,.7),glow=M(0xb5a1ff,.35,.15,{emissive:0x9475f4,emissiveIntensity:.52}),paper=M(0xf1e7c4,.85,0),green=M(0x839a42,.88),mutedGreen=M(0x284937,.85),gold=M(0xd7aa57,.45,.35),blue=M(0x4ba59b,.43,.25),rust=M(0xb86637,.57,.1);
 const pickables=[],groups={},markers={},ringMap={};
 function mesh(g,m,p,x=0,y=0,z=0,shadow=true){const o=new THREE.Mesh(g,m);o.position.set(x,y,z);o.castShadow=shadow;o.receiveShadow=shadow;p.add(o);return o}
 function box(p,w,h,d,m,x=0,y=0,z=0){return mesh(new THREE.BoxGeometry(w,h,d),m,p,x,y,z)}
 function sphere(p,r,m,x=0,y=0,z=0,sx=1,sy=1,sz=1,seg=16){const o=mesh(new THREE.SphereGeometry(r,seg,12),m,p,x,y,z);o.scale.set(sx,sy,sz);return o}
 function cyl(p,rt,rb,h,m,x=0,y=0,z=0,seg=32){return mesh(new THREE.CylinderGeometry(rt,rb,h,seg),m,p,x,y,z)}
 function torus(p,r,t,m,x=0,y=0,z=0,radial=8,tubular=64){const o=mesh(new THREE.TorusGeometry(r,t,radial,tubular),m,p,x,y,z);o.rotation.x=-Math.PI/2;return o}
 function tube(p,points,r,m){let curve=new THREE.CatmullRomCurve3(points.map(a=>new THREE.Vector3(...a)));return mesh(new THREE.TubeGeometry(curve,16,r,7,false),m,p)}
 function line(p,a,b,r,m){const v1=new THREE.Vector3(...a),v2=new THREE.Vector3(...b),d=v2.clone().sub(v1),o=cyl(p,r,r,d.length(),m);o.position.copy(v1.add(v2).multiplyScalar(.5));o.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),d.normalize());return o}
 function roundRect(w,d,r){const s=new THREE.Shape(),x=-w/2,y=-d/2;s.moveTo(x+r,y);s.lineTo(x+w-r,y);s.quadraticCurveTo(x+w,y,x+w,y+r);s.lineTo(x+w,y+d-r);s.quadraticCurveTo(x+w,y+d,x+w-r,y+d);s.lineTo(x+r,y+d);s.quadraticCurveTo(x,y+d,x,y+d-r);s.lineTo(x,y+r);s.quadraticCurveTo(x,y,x+r,y);return s}
 function slab(p,w,d,h,r,m,x=0,y=0,z=0,bevel=.04){
 const g=new THREE.ExtrudeGeometry(roundRect(w,d,r),{depth:h,bevelEnabled:bevel>0,bevelThickness:bevel,bevelSize:bevel,bevelSegments:2,steps:1,curveSegments:8});
 g.rotateX(-Math.PI/2);return mesh(g,m,p,x,y,z);
 }
 // Museum base, floating layered architecture and dark plinth
 const world=new THREE.Group();scene.add(world);
 slab(world,12.6,9.05,.12,.62,dark,0,-.55,0,.05);
 slab(world,12.25,8.72,.28,.6,stone,0,-.42,0,.07);
 slab(world,12.16,8.62,.045,.60,edge,0,-.11,0,.025);
 slab(world,12.05,8.52,.16,.58,dark,0,-.04,0,.035);
 slab(world,11.84,8.30,.018,.57,stone,0,.15,0,.015);
 const grid=new THREE.GridHelper(12,24,0xa09ab8,0x7d7893);grid.position.y=.184;grid.scale.z=.68;grid.material.opacity=.24;grid.material.transparent=true;world.add(grid);
 // A recessed illuminated edge and corner details
 for(const x of [-5.68,5.68]){box(world,.055,.03,6.55,glow,x,.19,0);for(const z of [-3.85,3.85]) box(world,.19,.055,.19,brass,x,.203,z)}
 for(const z of [-3.90,3.9])box(world,10.60,.035,.052,glow,0,.19,z);
 const floor=mesh(new THREE.PlaneGeometry(160,160),new THREE.ShadowMaterial({opacity:.21}),scene,0,-.63,0,false);floor.rotation.x=-Math.PI/2;floor.receiveShadow=true;
 function exhibit(id,x,z,size=1.35){
 const p=new THREE.Group();p.position.set(x,.19,z);p.userData.exhibit=id;world.add(p);groups[id]=p;
 // independent raised stage with rim
 cyl(p,size,size+.04,.11,dark,0,.07,0,48);
 cyl(p,size-.03,size-.03,.048,edge,0,.151,0,48);
 cyl(p,size-.09,size-.09,.035,stone,0,.193,0,48);
 const ring=torus(p,size-.05,.025,glow,0,.223,0);ring.material=glow.clone();ring.material.emissiveIntensity=.40;ringMap[id]=ring;
 markers[id]=new THREE.Vector3(x,1.45,z);return p;
 }
 const tiny=exhibit('tiny',-2.5,.95,1.72);
 const tag=exhibit('tag',2.75,1.25,1.53);
 const track=exhibit('track',1.15,-2.63,1.62);
 const sys=exhibit('trident',-3.85,-2.58,1.21);
 const art=exhibit('sandman',4.35,-1.86,1.14);
 // Tiny Trouble: an original stylized woodland microenvironment.
 const moss=M(0x5b7139,.94,0),soil=M(0x806249,.96,.03),bark=M(0x61503a,.94,0),leaf=M(0x92ac4e,.82,.02),leaf2=M(0x536b36,.92),cap=M(0xb98b55,.65);
 cyl(tiny,1.56,1.52,.14,soil,0,.29,0,48);
 cyl(tiny,1.53,1.53,.065,moss,0,.384,0,48);
 // moss patches and pebbles, scattered manually for intentional composition
 const scatter=[[-1.16,-.2,.18],[-1.22,.55,.11],[-.75,1.05,.19],[-.92,-.9,.22],[.65,-1.12,.16],[1.15,-.4,.18],[1.1,.75,.15],[.48,1.16,.20]];
 scatter.forEach(([x,z,s],i)=>{const rock=mesh(new THREE.DodecahedronGeometry(s,0),i%2?soil:M(0x9b9981,.95),tiny,x,.44,z);rock.scale.y=.55;rock.rotation.y=i;});
 function plant(x,z,h,rad=.38){
  line(tiny,[x,.39,z],[x+.08,h+.39,z],.027,bark);
  for(let j=0;j<5;j++){const a=j*2.4;let o=sphere(tiny,rad, j%2?leaf:leaf2,x+Math.cos(a)*rad*.55,.50+h*j/5,z+Math.sin(a)*rad*.55,1,.16,.58);o.rotation.y=-a;o.rotation.z=.32*Math.sin(a);}
 }
 plant(-1.05,-.7,.81,.31);plant(.85,-.85,.65,.33);plant(-1.1,.63,.48,.26);
 // mushroom and branching log
 cyl(tiny,.085,.12,.26,paper,.79,.51,.58,12);
 const mushroom=sphere(tiny,.27,cap,.79,.66,.58,1,.45,1);
 const branch=cyl(tiny,.16,.21,1.15,bark,-.34,.57,-.82,12);branch.rotation.z=1.22;branch.rotation.y=.18;
 const food=mesh(new THREE.DodecahedronGeometry(.22,1),gold,tiny,.59,.48,.19);food.scale.set(1.3,.65,.85);
 for(let i=0;i<6;i++){mesh(new THREE.DodecahedronGeometry(.045+i%2*.025),paper,tiny,.37+i*.065,.55,.26+Math.sin(i)*.08)}
 const ant=new THREE.Group();tiny.add(ant);ant.position.set(-.35,.48,.36);ant.rotation.y=-.66;
 const antMat=M(0x3c2b20,.35,.22),antHot=M(0x9b5934,.38,.26),eye=M(0x15150e,.18,.15);
 sphere(ant,.12,antMat,0,.17,.19,1,.92,1.28);
 sphere(ant,.1,antHot,0,.16,.01,1,1,1.1);
 sphere(ant,.105,antHot,0,.18,-.16,1,.91,1);
 sphere(ant,.023,eye,-.055,.208,-.228);sphere(ant,.023,eye,.055,.208,-.228);
 for(const side of [-1,1]){
 for(let i=0;i<3;i++){let z=-.11+i*.11;tube(ant,[[0,.15,z],[side*.19,.22,z-.035],[side*.27,.09,z+(i-1)*.07],[side*.31,.01,z+(i-1)*.12]],.015,antMat)}
 tube(ant,[[side*.04,.21,-.23],[side*.11,.32,-.31],[side*.16,.37,-.37]],.011,antHot);}
 markers.tiny.set(-2.5,1.48,.95);
 // TAG Poker: original miniature felt table, stools, chips, card shapes.
 const felt=M(0x28664f,.97,.01),leather=M(0x563727,.69,.03),white=M(0xe7e5d3,.76,.02),chipRed=M(0xcf5a3b,.46,.15),chipGold=M(0xf5c460,.48,.1);
 const table=new THREE.Group();tag.add(table);table.position.y=.26;
 cyl(table,.13,.22,.53,brass,0,.28,0,16);
 const legs=cyl(table,.42,.45,.07,dark,0,.05,0);
 const rimTable=cyl(table,1.00,1.0,.16,leather,0,.55,0,48);rimTable.scale.z=.73;
 const feltTable=cyl(table,.91,.91,.065,felt,0,.646,0,48);feltTable.scale.z=.73;
 const ring=torus(table,.93,.025,brass,0,.69,0);ring.scale.y=.73;
 for(let i=0;i<5;i++){const a=.25+i*Math.PI*2/5;const x=Math.cos(a)*1.16,z=Math.sin(a)*.94;
   cyl(table,.13,.14,.32,brass,x,.16,z,12);const stool=cyl(table,.23,.22,.11,leather,x,.35,z,16);stool.scale.z=.86;
 }
 for(let i=0;i<5;i++){const a=i*2*Math.PI/5;const x=Math.cos(a)*.55,z=Math.sin(a)*.36;for(let k=0;k<2+i%3;k++)cyl(table,.065,.065,.025,i%2?chipRed:chipGold,x,.7+k*.025,z,16)}
 for(let i=0;i<5;i++){const card=box(table,.12,.018,.185,white,(i-2)*.152,.695,-.05);card.rotation.y=.03*(i-2);box(table,.048,.005,.055,i%2?chipRed:dark,(i-2)*.152,.707,-.05)}
 markers.tag.set(2.75,1.43,1.25);
 // Track Master: miniature curved dual rails, sleepers, animated locomotive.
 const rail=M(0x9caa97,.34,.68),trackBed=M(0x4b4b5c,.95),trainMat=M(0xd9b358,.38,.36),trainDark=M(0x294138,.45,.45);
 cyl(track,1.49,1.49,.066,trackBed,0,.267,0,48);
 for(const r of [1.25,.86]){
   for(let i=0;i<28;i++){const a=i*2*Math.PI/28;const tie=box(track,.19,.034,.065,dark,Math.cos(a)*r,.318,Math.sin(a)*r);tie.rotation.y=-a;}
   torus(track,r-.07,.024,rail,0,.354,0);torus(track,r+.07,.024,rail,0,.354,0);
 }
 const train=new THREE.Group();track.add(train);
 box(train,.56,.17,.24,trainMat,0,.11,0);box(train,.28,.18,.24,trainDark,-.09,.25,0);
 box(train,.29,.04,.27,brass,-.09,.36,0);box(train,.032,.105,.172,M(0x76b9b4,.18,.35),.06,.26,0);
 for(const x of [-.19,.19])for(const z of [-.125,.125]){const w=cyl(train,.063,.063,.05,dark,x,.035,z,16);w.rotation.x=Math.PI/2;}
 cyl(train,.045,.035,.10,brass,.20,.21,0,12);box(train,.12,.07,.11,glow,.30,.14,0);
 const carriage=new THREE.Group();track.add(carriage);box(carriage,.4,.15,.22,blue,0,.12,0);box(carriage,.38,.07,.21,brass,0,.225,0);
 for(const x of [-.13,.13])for(const z of [-.12,.12]){const w=cyl(carriage,.06,.06,.05,dark,x,.035,z,16);w.rotation.x=Math.PI/2;}
 function moveTrain(a){train.position.set(Math.cos(a)*1.25,.39,Math.sin(a)*1.25);train.rotation.y=-a-Math.PI/2;const b=a+1.85;carriage.position.set(Math.cos(b)*.86,.39,Math.sin(b)*.86);carriage.rotation.y=-b-Math.PI/2;}
 moveTrain(.55);markers.track.set(1.15,1.10,-2.63);
 // Systems: tangible 3D progression model, bars and reward nodes.
 const dash=new THREE.Group();sys.add(dash);dash.position.y=.26;
 const bases=[.29,.49,.77,1.08];for(let i=0;i<4;i++){const x=-.55+i*.36;box(dash,.25,bases[i],.37,i%2?blue:gold,x,bases[i]/2+.06,-.09);box(dash,.27,.035,.39,glow,x,bases[i]+.06,-.09)}
 for(let i=0;i<4;i++){sphere(dash,.115,i%2?blue:gold,-.55+i*.36,.08,.64,1,.55,1);}
 for(let i=0;i<3;i++)line(dash,[-.55+i*.36,.085,.64],[-.19+i*.36,.085,.64],.023,glow);
 let floatCoin=cyl(dash,.17,.17,.045,gold,.55,.71,.49,24);floatCoin.rotation.z=.22;
 markers.trident.set(-3.85,1.66,-2.58);
 // Technical art: tessellated shader sculpture with illuminated floating ring.
 const shaderOrb=new THREE.Group();art.add(shaderOrb);shaderOrb.position.y=.98;
 cyl(art,.55,.70,.26,dark,0,.37,0,32);
 cyl(art,.46,.48,.06,brass,0,.53,0,32);
 const orb=mesh(new THREE.IcosahedronGeometry(.50,1),M(0x9f89ec,.29,.40,{flatShading:true}),shaderOrb);
 const wire=mesh(new THREE.IcosahedronGeometry(.52,1),new THREE.MeshBasicMaterial({color:0xd0c1ff,wireframe:true,transparent:true,opacity:.40}),shaderOrb,0,0,0,false);
 const orbit=mesh(new THREE.TorusGeometry(.74,.025,8,64),glow,shaderOrb);orbit.rotation.set(.5,.3,.4);
 markers.sandman.set(4.35,1.82,-1.86);
 // A front entrance panel and directional linework integrate the exhibits.
 const entrance=new THREE.Group();world.add(entrance);entrance.position.set(.05,.19,3.22);
 slab(entrance,2.1,.88,.08,.16,edge,0,0,0,.025);
 slab(entrance,1.92,.75,.025,.13,dark,0,.11,0,.012);
 // Render a real text plate as a texture, not a fabricated project screenshot.
 function textPlate(text,color='#eeeaff',background='#222032'){
   const c=document.createElement('canvas');c.width=640;c.height=160;const c2=c.getContext('2d');
   c2.fillStyle=background;c2.fillRect(0,0,640,160);c2.strokeStyle='#a798df';c2.lineWidth=6;c2.strokeRect(8,8,624,144);
   c2.font='bold 55px Arial';c2.fillStyle=color;c2.textAlign='center';c2.textBaseline='middle';c2.fillText(text,320,80);let t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;return t;
 }
 const plate=mesh(new THREE.PlaneGeometry(1.73,.43),new THREE.MeshBasicMaterial({map:textPlate('AATHI  /  STUDIO'),side:THREE.DoubleSide}),entrance,0,.147,0,false);plate.rotation.x=-Math.PI/2;
 // Low lights along the platform, a subtle visual path
 for(let i=0;i<6;i++){for(const z of [-.8,2.9])sphere(world,.046,glow,-.75+i*.30,.22,z,1,.25,1,8);}
 // Build hit-tested scene object list and accessible label overlays.
 for(const [id,g] of Object.entries(groups)){
   g.traverse(o=>{if(o.isMesh){o.userData.exhibit=id;pickables.push(o)}});
   const b=document.createElement('button');b.className='world-label';b.type='button';b.dataset.exhibit=id;b.textContent={tiny:'Tiny Trouble',tag:'Poker UX',track:'Track Master',trident:'Systems',sandman:'Tech Art'}[id];b.addEventListener('click',()=>select(id));labelRoot.append(b);
 }
 const raycaster=new THREE.Raycaster(),mouse=new THREE.Vector2();
 let pointerStart=null,hover=null;
 function hit(e){let r=canvas.getBoundingClientRect();mouse.set(((e.clientX-r.left)/r.width)*2-1,-((e.clientY-r.top)/r.height)*2+1);raycaster.setFromCamera(mouse,camera);let hits=raycaster.intersectObjects(pickables,false);return hits[0]?.object.userData.exhibit||null}
 canvas.addEventListener('pointerdown',e=>{if(gameActive)return;pointerStart=[e.clientX,e.clientY]});
 canvas.addEventListener('pointerup',e=>{if(gameActive)return;if(pointerStart&&Math.hypot(e.clientX-pointerStart[0],e.clientY-pointerStart[1])<7){let id=hit(e);if(id)select(id)}pointerStart=null});
 canvas.addEventListener('pointermove',e=>{if(gameActive)return;if(!pointerStart){hover=hit(e);canvas.style.cursor=hover?'pointer':'grab'}});
 canvas.addEventListener('pointerleave',()=>{hover=null;pointerStart=null});
 // Smooth, optional camera moves; the direct links always work too.
 let targetPos=origin.clone(),targetLook=overviewTarget.clone(),targetZoom=1,moving=false;
 cameraSelect=id=>{
   if(gameActive)return;
   if(id==='overview'){targetPos.copy(origin);targetLook.copy(overviewTarget);targetZoom=1;}
   else{const g=groups[id];targetLook.set(g.position.x,.6,g.position.z);const delta=origin.clone().sub(overviewTarget).normalize().multiplyScalar(15);targetPos.copy(targetLook).add(delta);targetZoom=1.58;}
   if(reduced){camera.position.copy(targetPos);controls.target.copy(targetLook);camera.zoom=targetZoom;camera.updateProjectionMatrix();controls.update();moving=false;}
   else moving=true;
 };
 resetCamera=()=>cameraSelect('overview');
 controls.addEventListener('start',()=>{moving=false});
 let w=1,h=1;
 function resize(){
   const r=viewport.getBoundingClientRect();w=Math.max(1,r.width);h=Math.max(1,r.height);
   const aspect=w/h;const height=gameActive?Math.max(9.8,12.6/aspect):Math.max(11.1,16.9/aspect);
   camera.left=-height*aspect/2;camera.right=height*aspect/2;camera.top=height/2;camera.bottom=-height/2;camera.updateProjectionMatrix();renderer.setSize(w,h,false);
 }
 const ro=new ResizeObserver(resize);ro.observe(viewport);resize();
 let vignette=null;
 startMini=()=>{
   try{
     if(!vignette)vignette=createVignette(scene,{reduced,onExit:()=>leaveGame(true)});
     moving=false;controls.enabled=false;world.visible=false;labelRoot.style.visibility='hidden';
     camera.position.set(0,10.7,14.2);camera.lookAt(0,.10,0);camera.zoom=1;resize();camera.updateProjectionMatrix();
     vignette.open();return true;
   }catch(err){console.error('Could not start 3D challenge',err);vignette?.close();world.visible=true;labelRoot.style.visibility='';controls.enabled=true;return false;}
 };
 stopMini=()=>{vignette?.close();world.visible=true;labelRoot.style.visibility='';controls.enabled=true;camera.position.copy(origin);controls.target.copy(overviewTarget);camera.zoom=1;controls.update();resize();};
 restartMini=()=>vignette?.restart();
 let visible=true;
 const observer=new IntersectionObserver(entries=>{visible=entries[0].isIntersecting},{threshold:.02});observer.observe(studio);
 let last=performance.now(),elapsed=0;let started=false;
 const temp=new THREE.Vector3();
 function draw(now){
   requestAnimationFrame(draw);
   const dt=Math.min((now-last)/1000,.05);last=now;
   if(!visible||document.hidden)return;
   if(gameActive){vignette?.update(dt);renderer.render(scene,camera);if(!started){started=true;studio.classList.add('ready')}return;}
   if(!reduced){elapsed+=dt;if(moving){
     const speed=1-Math.pow(.001,dt);
     camera.position.lerp(targetPos,speed);controls.target.lerp(targetLook,speed);camera.zoom=THREE.MathUtils.lerp(camera.zoom,targetZoom,speed);camera.updateProjectionMatrix();
     if(camera.position.distanceTo(targetPos)<.03&&Math.abs(camera.zoom-targetZoom)<.005){moving=false;}
   }
   moveTrain(.55+elapsed*.4);
   shaderOrb.rotation.y=elapsed*.50;shaderOrb.position.y=.98+Math.sin(elapsed*1.65)*.055;floatCoin.rotation.y=elapsed*.75;
   }
   controls.update();
   for(const [id,r] of Object.entries(ringMap)){r.material.emissiveIntensity=(selected===id)?1.9:(hover===id)?1.0:.34;}
   renderer.render(scene,camera);
   if(!started){started=true;studio.classList.add('ready');}
   for(const b of labelRoot.children){const id=b.dataset.exhibit;temp.copy(markers[id]).project(camera);const px=(temp.x*.5+.5)*w,py=(-temp.y*.5+.5)*h;const inside=px>35&&px<w-35&&py>15&&py<h-45&&temp.z<1;
     b.style.left=px+'px';b.style.top=py+'px';b.style.display=inside&&(selected==='overview'||selected===id)?'block':'none';
   }
 }
 requestAnimationFrame(draw);
 // Preserve all text and direct links if the GPU context fails.
 canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();studio.classList.remove('ready');unavailable()});
}
