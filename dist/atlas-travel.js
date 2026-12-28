import * as THREE from 'three';
import {buildAtlas} from './atlas-models.js';
import {worlds,worldMap} from './world-data.js';
const clamp=THREE.MathUtils.clamp, lerp=THREE.MathUtils.lerp, V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z);
export function createAtlas({host,labels,onTravel,onArrive,onStatus,motionReduced,initialWorld}){
 let renderer;try{renderer=new THREE.WebGLRenderer({alpha:true,antialias:true,powerPreference:'high-performance',preserveDrawingBuffer:false})}catch{return null}
 renderer.setClearColor(0x000000,0);renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.36;
 const canvas=renderer.domElement;host.append(canvas);
 const scene=new THREE.Scene(),model=buildAtlas();scene.add(model.scene);
 scene.fog=new THREE.FogExp2(0x151929,.005);
 const hemi=new THREE.HemisphereLight(0xf7e9e0,0x566783,2.35);scene.add(hemi);
 const key=new THREE.DirectionalLight(0xffe2be,3.4);key.position.set(-10,24,12);scene.add(key);
 const fill=new THREE.DirectionalLight(0x9ebffd,1.9);fill.position.set(13,10,-16);scene.add(fill);
 const rim=new THREE.DirectionalLight(0xffc38c,1.3);rim.position.set(-18,3,-20);scene.add(rim);
 // A miniature lightbox provides reflected light without downloading an HDR map.
 const lightbox=new THREE.Scene();const panel=(color,p,s)=>{const m=new THREE.Mesh(new THREE.PlaneGeometry(s[0],s[1]),new THREE.MeshBasicMaterial({color,side:THREE.DoubleSide}));m.position.set(...p);m.lookAt(0,0,0);lightbox.add(m)};
 lightbox.background=new THREE.Color(0x616e85);panel(0xffe4c3,[-4,8,4],[9,8]);panel(0x79a6ee,[6,3,-5],[6,6]);panel(0xefe6db,[0,8,-8],[7,5]);
 try{const pmrem=new THREE.PMREMGenerator(renderer);const env=pmrem.fromScene(lightbox,.07);scene.environment=env.texture;scene.environmentIntensity=.8;pmrem.dispose()}catch{}
 for(const o of lightbox.children){o.geometry.dispose();o.material.dispose()}
 const camera=new THREE.PerspectiveCamera(41,1,.15,210),mouse=new THREE.Vector2(),raycaster=new THREE.Raycaster();
 const interaction=Object.fromEntries(worlds.map(w=>[w.id,false]));
 let w=host.clientWidth||innerWidth,h=host.clientHeight||innerHeight,mobile=w<=760;
 let selected=initialWorld,active=initialWorld,flight=null,target=V(),yaw=.68,pitch=.57,distance=50,reduced=motionReduced,disposed=false,pointer=null,elapsed=0,last=0,raf=0,frameTime=0,dirty=true;
 const labelsById={};for(const world of worlds.slice(1)){const b=document.createElement('button');b.className='world-label';b.style.setProperty('--node',world.color);const dot=document.createElement('i');dot.setAttribute('aria-hidden','true');b.append(dot,document.createTextNode(world.short));b.setAttribute('aria-label','Travel to '+world.title);b.hidden=true;b.addEventListener('click',()=>onTravel(world.id));labels.append(b);labelsById[world.id]=b}
 function cameraSpec(id){
   const world=worldMap[id],aspect=w/h,hub=id==='hub';
   const angles={hub:[.68,.65],tiny:[.73,.48],tag:[.69,.58],track:[.65,.72],systems:[.85,.42],tech:[.73,.43]};
   const [a,p]=angles[id],look=V(...world.position);look.y=hub?.45:1.36;
   let d=hub?55:14.5;if(aspect<1.05)d*=Math.max(1,1.04/aspect);else if(aspect>1.9)d*=.93;
   if(mobile){d*=hub?1.13:.91;look.y=hub?.65:1.45}
   return{target:look,pos:look.clone().add(offset(a,p,d)),yaw:a,pitch:p,distance:d};
 }
 function offset(a,p,d){return V(Math.sin(a)*Math.cos(p)*d,Math.sin(p)*d,Math.cos(a)*Math.cos(p)*d)}
 function resize(){
   w=host.clientWidth||innerWidth;h=host.clientHeight||innerHeight;mobile=w<=760;
   renderer.setPixelRatio(Math.min(devicePixelRatio||1,mobile?1.25:1.6));renderer.setSize(w,h,false);
   camera.aspect=w/h;camera.clearViewOffset();camera.setViewOffset(w,h,mobile?0:-w*.13,mobile?h*.213:0,w,h);camera.updateProjectionMatrix();
   if(!flight)applySpec(cameraSpec(selected));else go(selected,flight.notify);dirty=true;
 }
 function applySpec(s){dirty=true;target.copy(s.target);camera.position.copy(s.pos);yaw=s.yaw;pitch=s.pitch;distance=s.distance;camera.lookAt(target);camera.updateMatrixWorld()}
 function setVisibility(){for(const world of worlds)model.roots[world.id].visible=!!flight||active==='hub'||world.id===active||world.id==='hub'}
 function go(id,notify=true){
   if(!worldMap[id])return;selected=id;const s=cameraSpec(id);
   if(reduced){flight=null;active=id;applySpec(s);setVisibility();if(notify)onArrive(id);return}
   flight={id,from:camera.position.clone(),fromTarget:target.clone(),to:s.pos,toTarget:s.target,spec:s,start:performance.now(),duration:1280,notify,lift:Math.min(8,Math.max(2.4,camera.position.distanceTo(s.pos)*.12))};
   setVisibility();
 }
 function reset(){go(selected,false)}
 function showLabels(){const hub=active==='hub'&&!flight;const occupied=[];for(const world of worlds.slice(1)){const b=labelsById[world.id];if(!hub){b.hidden=true;continue}
   const v=model.markers[world.id].clone().project(camera),x=(v.x+1)*w/2,y=(1-v.y)*h/2;
   const allowed=v.z>-1&&v.z<1&&x>(mobile?25:w*.385)&&x<w-28&&y>111&&y<h*(mobile?.52:.73);
   const overlap=occupied.some(([a,c])=>Math.abs(x-a)<115&&Math.abs(y-c)<35);
   b.hidden=!allowed||overlap;if(!b.hidden){b.style.left=x+'px';b.style.top=y+'px';occupied.push([x,y])}
 }}
 const m=model.animated;m.tech.gem.material=m.tech.gem.material.clone();m.tech.wire.visible=false;
 const trainPose=({train,r,a})=>{train.position.set(Math.cos(a)*r,.66,Math.sin(a)*r*.92);train.rotation.y=-Math.atan2(Math.cos(a)*r*.92,-Math.sin(a)*r)};
 m.track.trains.forEach(trainPose);m.systems.bars.forEach((b,i)=>b.g.scale.y=.36+i*.09);
 function setInteraction(id,on){
   interaction[id]=on;dirty=true;
   if(id==='tag')m.tag.turn.children.forEach(c=>c.visible=on);
   if(id==='tech'){m.tech.wire.visible=on;m.tech.gem.material.wireframe=on;m.tech.gem.material.color.set(on?0xc7a8ff:0x7b6ac0)}
   if(id==='tiny'&&!on){m.tiny.broom.position.x=-.95;m.tiny.ant.position.z=1.52;m.tiny.legs.forEach(l=>l.rotation.x=0)}
   if(reduced){if(id==='tiny'&&on)m.tiny.broom.position.x=.35;if(id==='track'&&on)m.track.trains.forEach((t,i)=>{t.a+=.6+i*.25;trainPose(t)});if(id==='systems')m.systems.bars.forEach((b,i)=>b.g.scale.y=on?1:.36+i*.09)}
 }
 function advance(dt){
   if(reduced)return;elapsed+=dt;
   if(active==='hub'||active==='tiny'||flight){
    m.hub.portal.rotation.y=Math.sin(elapsed*.32)*.17;m.hub.core.rotation.y=elapsed*.37;m.hub.r3.rotation.z=elapsed*.065;m.hub.r4.rotation.z=-elapsed*.1;
   }
   if(active==='tiny'||active==='hub'||flight){if(interaction.tiny){m.tiny.broom.position.x=-.55+Math.sin(elapsed*2.1)*1.65;m.tiny.ant.position.z=1.52+Math.sin(elapsed*1.2)*.14;m.tiny.legs.forEach((leg,i)=>leg.rotation.x=Math.sin(elapsed*12+i*Math.PI)*.28)}}
   if(active==='tag'||active==='hub'||flight){if(interaction.tag)m.tag.turn.scale.setScalar(1+Math.sin(elapsed*4)*.055)}
   if(interaction.track&&(active==='track'||active==='hub'||flight))m.track.trains.forEach((t,i)=>{t.a+=dt*(.57+i*.19);trainPose(t)});
   if(active==='systems'||active==='hub'||flight){m.systems.bars.forEach((b,i)=>b.g.scale.y=lerp(b.g.scale.y,interaction.systems?1:.36+i*.09,Math.min(dt*(1.5+i*.35),1)));m.systems.token.rotation.y=elapsed*.4}
   if(active==='tech'||active==='hub'||flight){m.tech.crystal.rotation.y=elapsed*.27;m.tech.orbit.rotation.z=elapsed*.25;m.tech.orbit2.rotation.z=-elapsed*.22}
 }
 function draw(t){
   if(disposed)return;raf=requestAnimationFrame(draw);if(document.hidden){last=t;return}
   if(reduced&&!dirty&&!flight)return;if(mobile&&t-frameTime<28)return;frameTime=t;const dt=last?Math.min((t-last)*.001,.05):0;last=t;
   if(flight){const f=flight,raw=clamp((t-f.start)/f.duration,0,1),ease=raw*raw*(3-2*raw);camera.position.lerpVectors(f.from,f.to,ease);camera.position.y+=Math.sin(Math.PI*raw)*f.lift;target.lerpVectors(f.fromTarget,f.toTarget,ease);camera.lookAt(target);if(raw>=1){flight=null;active=f.id;applySpec(f.spec);setVisibility();if(f.notify)onArrive(f.id)}}
   advance(dt);camera.updateMatrixWorld();showLabels();try{renderer.render(scene,camera);dirty=false}catch(err){console.warn("3D rendering stopped",err);disposed=true;cancelAnimationFrame(raf);labels.replaceChildren();onStatus(false)}
 }
 canvas.addEventListener('pointerdown',e=>{if(flight||e.button!==0)return;pointer={id:e.pointerId,x:e.clientX,y:e.clientY,yaw,pitch,moved:false};canvas.setPointerCapture(e.pointerId)});
 canvas.addEventListener('pointermove',e=>{if(!pointer||pointer.id!==e.pointerId||flight)return;const dx=e.clientX-pointer.x,dy=e.clientY-pointer.y;if(Math.hypot(dx,dy)>5)pointer.moved=true;if(pointer.moved){yaw=pointer.yaw-dx*.006;pitch=clamp(pointer.pitch+dy*.005,.18,1.12);camera.position.copy(target).add(offset(yaw,pitch,distance));camera.lookAt(target);dirty=true}});
 function hit(e){
   if(active!=='hub')return;const rect=canvas.getBoundingClientRect();
   mouse.set((e.clientX-rect.left)/rect.width*2-1,-(e.clientY-rect.top)/rect.height*2+1);raycaster.setFromCamera(mouse,camera);
   const hits=raycaster.intersectObjects(Object.values(model.roots).filter(r=>r.visible),true);
   for(const item of hits){let o=item.object;while(o&&!o.userData.world)o=o.parent;if(o?.userData.world){if(o.userData.world!=='hub')onTravel(o.userData.world);return}}
 }
 canvas.addEventListener('pointerup',e=>{if(pointer?.id===e.pointerId){if(!pointer.moved&&!flight)hit(e);pointer=null}});
 canvas.addEventListener('pointercancel',()=>pointer=null);
 canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();disposed=true;cancelAnimationFrame(raf);labels.replaceChildren();onStatus(false)});
 function setMotion(r){reduced=r;dirty=true;if(r&&flight){const f=flight;flight=null;active=f.id;applySpec(f.spec);setVisibility();onArrive(f.id)}if(r)for(const id of Object.keys(interaction))setInteraction(id,interaction[id])}
 resize();setVisibility();try{renderer.render(scene,camera)}catch(err){console.warn("Initial 3D render failed",err);renderer.dispose();canvas.remove();labels.replaceChildren();return null}new ResizeObserver(resize).observe(host);raf=requestAnimationFrame(draw);
 return{go,reset,setInteraction,setMotion};
}
