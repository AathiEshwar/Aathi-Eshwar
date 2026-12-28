import * as THREE from 'three';
import {mergeGeometries} from './vendor/BufferGeometryUtils.js';
import {worlds} from './world-data.js';

/** All locations are original, lightweight procedural 3D illustrations. Static
 * geometry is batched by material; only interactive parts remain separate. */
export function buildAtlas(){
 const scene=new THREE.Group(),roots={},animated={},markers={},mats=new Map(),geometry=new Map();
 const V=(x,y,z)=>new THREE.Vector3(x,y,z);
 function mat(c,r=.58,m=.08,e=0,ei=0){const k=[c,r,m,e,ei].join(',');if(!mats.has(k))mats.set(k,new THREE.MeshStandardMaterial({color:c,roughness:r,metalness:m,emissive:e,emissiveIntensity:ei}));return mats.get(k)}
 const dark=mat(0x1c202b,.48,.45),baseSide=mat(0x292d3c,.45,.42),baseTop=mat(0x343c4c,.73,.22),silver=mat(0xb6bbc5,.26,.82),black=mat(0x111722,.8,.1),gold=mat(0xbc935d,.29,.7),ivory=mat(0xe3ded0,.78),white=mat(0xf1f2f1,.55),wood=mat(0xb18a65,.77),woodDark=mat(0x6f4b35,.7),green=mat(0x3e7664,.91);
 function geo(k,f){if(!geometry.has(k))geometry.set(k,f());return geometry.get(k)}
 const cube=geo('cube',()=>new THREE.BoxGeometry(1,1,1)),ball=geo('ball',()=>new THREE.SphereGeometry(1,12,8)),cyl=geo('cyl',()=>new THREE.CylinderGeometry(1,1,1,32)),disc=geo('disc',()=>new THREE.CylinderGeometry(1,1,1,64));
 function obj(parent,g,m,x=0,y=0,z=0,sx=1,sy=1,sz=1){let o=new THREE.Mesh(g,m);o.position.set(x,y,z);o.scale.set(sx,sy,sz);o.castShadow=true;o.receiveShadow=true;parent.add(o);return o}
 function box(p,x,y,z,w,h,d,m){return obj(p,cube,m,x,y,z,w,h,d)}
 function sphere(p,x,y,z,r,m,sx=1,sy=1,sz=1){return obj(p,ball,m,x,y,z,r*sx,r*sy,r*sz)}
 function cylinder(p,x,y,z,r,h,m,r2=r){const g=r2===r?disc:geo('cone-'+r+'-'+r2,()=>new THREE.CylinderGeometry(r,r2,1,48));return r2===r?obj(p,g,m,x,y,z,r,h,r):obj(p,g,m,x,y,z,1,h,1)}
 function ring(p,x,y,z,r,t,m,horizontal=true){const g=geo('ring-'+r+'-'+t,()=>new THREE.TorusGeometry(r,t,8,72));const o=obj(p,g,m,x,y,z);if(horizontal)o.rotation.x=-Math.PI/2;return o}
 function rod(p,a,b,r,m){const d=V(...b).sub(V(...a)),o=obj(p,cyl,m,...V(...a).add(V(...b)).multiplyScalar(.5).toArray(),r,d.length(),r);o.quaternion.setFromUnitVectors(V(0,1,0),d.normalize());return o}
 function group(p,x=0,y=0,z=0,dynamic=false){const g=new THREE.Group();g.position.set(x,y,z);p.add(g);if(dynamic)g.userData.dynamic=true;return g}
 function emissive(col,intensity=.7){return mat(col,.35,.35,col,intensity)}
 function base(w){const g=new THREE.Group();g.name=w.id;g.userData.world=w.id;g.position.set(...w.position);scene.add(g);roots[w.id]=g;const c=new THREE.Color(w.color).getHex(),rim=emissive(c,.48);let r=w.radius;
  cylinder(g,0,-.50,0,r*.86,.30,dark,r*.71);cylinder(g,0,-.25,0,r,.31,baseSide,r*.87);cylinder(g,0,.04,0,r,.28,dark);cylinder(g,0,.22,0,r*.97,.10,baseTop);ring(g,0,.25,0,r*.975,.033,rim);ring(g,0,-.11,0,r*.99,.027,gold);
  // Raised segments around the rim and miniature bolts are intentionally tactile.
  for(let i=0;i<12;i++){const a=i*Math.PI/6;let b=box(g,Math.cos(a)*r*.9,.29,Math.sin(a)*r*.9,.29,.055,.12,silver);b.rotation.y=-a+Math.PI/2}
  markers[w.id]=V(w.position[0],w.id==='hub'?4.6:3.8,w.position[2]);return{g,rim,c};
 }
 function buildHub(w){const {g,rim}=base(w);const inner=mat(0x100f19,.36,.58),edge=mat(0x7d818d,.27,.81);cylinder(g,0,.35,0,3.28,.15,black);ring(g,0,.44,0,3.12,.055,rim);ring(g,0,.45,0,2.73,.024,gold);
  // Architectural raised threshold, a real 3D sculptural portal.
  const portal=group(g,0,2.85,0,true);const r=ring(portal,0,0,0,2.24,.24,edge,false);r.rotation.y=-.32;r.rotation.z=-.12;
  const r2=ring(portal,0,0,0,2.04,.064,rim,false);r2.rotation.y=-.32;r2.rotation.z=-.12;
  const r3=ring(portal,0,0,0,1.75,.075,inner,false);r3.rotation.y=.45;r3.rotation.z=.35;
  const r4=ring(portal,0,0,0,1.66,.022,rim,false);r4.rotation.y=.45;r4.rotation.z=.35;
  for(let i=0;i<8;i++){const a=i*Math.PI/4;const b=box(portal,Math.cos(a)*2.24,Math.sin(a)*2.24,0,.32,.15,.33,dark);b.rotation.z=a+Math.PI/2}
  const core=group(portal,0,0,0,true);obj(core,geo('ico2',()=>new THREE.IcosahedronGeometry(1,1)),mat(0x8e6642,.25,.7),0,0,0,.67,.67,.67);const wire=obj(core,geo('ico0',()=>new THREE.IcosahedronGeometry(.75,0)),new THREE.MeshBasicMaterial({color:0xffc58b,wireframe:true,transparent:true,opacity:.65}));wire.castShadow=false;
  animated.hub={portal,r3,r4,core};
 }
 function buildTiny(w){const {g,rim}=base(w);const tiles1=mat(0xc5a682,.87),tiles2=mat(0xb69a7f,.85),off=mat(0xe3ded1,.72),cab=mat(0x8c6243,.65),counter=mat(0x4b5158,.55,.2),whiteLight=emissive(0xffdbaa,.48),blueGlass=mat(0x567d8d,.23,.34),flour=mat(0xd8b07d,.88);
  // Miniature kitchen cutaway: tiles, back and side cabinetry, window, sink, table.
  box(g,0,.35,0,6.55,.14,5.8,woodDark);
  for(let x=0;x<8;x++)for(let z=0;z<7;z++)box(g,-2.87+x*.82,.437,-2.46+z*.82,.795,.036,.795,(x+z)%2?tiles1:tiles2);
  box(g,-.08,1.72,-2.78,6.2,2.58,.16,off);box(g,-3.05,1.2,-1.55,.16,1.55,2.4,off);
  // Sunlit sash window with recessed glass and wood framing.
  box(g,.72,2.18,-2.67,2.24,1.24,.09,woodDark);box(g,.72,2.18,-2.60,2.05,1.05,.035,blueGlass);
  box(g,.72,2.18,-2.56,.055,1.13,.055,white);box(g,.72,2.18,-2.56,2.06,.055,.055,white);
  box(g,.72,2.76,-2.57,2.25,.06,.12,whiteLight);
  for(let i=0;i<5;i++){let x=-2.33+i*.93;box(g,x,.91,-2.15,.87,.9,.84,cab);box(g,x,1.03,-1.69,.76,.59,.038,wood);box(g,x,1.39,-1.69,.76,.14,.04,woodDark);rod(g,[x-.12,1.22,-1.64],[x+.12,1.22,-1.64],.025,gold)}
  box(g,-.47,1.45,-2.15,4.8,.13,1.05,counter);box(g,.72,1.535,-2.15,.87,.065,.64,silver);box(g,.72,1.57,-2.15,.69,.02,.47,black);rod(g,[.72,1.55,-2.48],[.72,1.89,-2.48],.045,silver);rod(g,[.72,1.89,-2.48],[.72,1.89,-2.19],.045,silver);
  // Pots, shelves, miniature utensils.
  for(let i=0;i<3;i++){cylinder(g,-2.2+i*.33,1.62,-2.20,.13,.23,i===1?off:woodDark);ring(g,-2.2+i*.33,1.75,-2.2,.13,.017,gold)}
  box(g,-1.85,2.19,-2.51,1.88,.08,.46,woodDark);for(let i=0;i<4;i++)cylinder(g,-2.45+i*.38,2.34,-2.48,.12,.23,i%2?off:wood);
  // Table with visible sheltered route, chair and bread crumb.
  const table=group(g,.8,.0,.78);box(table,0,1.43,.0,2.45,.15,1.65,woodDark);
  for(const x of [-1.05,1.05])for(const z of [-.66,.66])box(table,x,.91,z,.16,.92,.16,woodDark);
  box(table,0,1.55,0,2.33,.07,1.56,wood);
  const chair=group(g,2.18,0,1.35);box(chair,0,.81,0,.68,.11,.68,woodDark);for(const x of [-.27,.27])for(const z of [-.27,.27])box(chair,x,.62,z,.08,.45,.08,woodDark);box(chair,0,1.18,.30,.7,.54,.1,wood);
  const crumb=geo('crumb',()=>new THREE.DodecahedronGeometry(1,0));for(let i=0;i<3;i++)obj(g,crumb,flour,-1.27+.23*i,.53,.85+.16*i,.15,.105,.13);
  // Ant body and six articulated legs. Original model, not actual gameplay.
  const ant=group(g,-.8,.50,1.52,true);const shell=mat(0x42261f,.42,.33),head=mat(0x713629,.4,.25);
  sphere(ant,0,.13,.19,.14,shell,1,.9,1.4);sphere(ant,0,.12,0,.095,head);sphere(ant,0,.14,-.16,.11,head);
  let legs=[];for(const side of [-1,1])for(let i=0;i<3;i++){const leg=group(ant,0,.12,-.1+i*.105,true);rod(leg,[0,0,0],[side*.16,.07,-.025],.016,shell);rod(leg,[side*.16,.07,-.025],[side*.29,-.10,(i-1)*.09],.014,shell);legs.push(leg)}
  rod(ant,[-.04,.19,-.21],[-.12,.28,-.36],.011,shell);rod(ant,[.04,.19,-.21],[.12,.28,-.36],.011,shell);
  // Brush sweeps through a clearly coloured exposed path.
  const danger=mat(0xc46a46,.68,.08,0x9b3314,.45);for(let i=0;i<8;i++)box(g,-.95+i*.22,.48,-.05,.16,.016,.3,danger);
  const broom=group(g,-.95,.56,-.15,true);box(broom,0,.07,0,.66,.14,.22,woodDark);box(broom,0,.0,0,.64,.08,.22,mat(0x916434,.9));rod(broom,[0,.1,0],[-.40,1.76,.15],.047,wood);rod(broom,[-.40,1.76,.15],[-.52,2.20,.19],.053,woodDark);
  animated.tiny={ant,legs,broom};
 }
 function buildTag(w){const {g,rim}=base(w),felt=mat(0x286652,.95),felt2=mat(0x1d4e41,.95),leather=mat(0x624336,.68),brass=mat(0xb59155,.32,.73),red=mat(0xb84446,.45,.18),cream=mat(0xe2dac3,.65),blue=mat(0x486eaf,.46,.19),turnMat=emissive(0x7bf5bb,1.4);
  // Hexagonal architectural casino island with oval felt and individual seats.
  cylinder(g,0,.4,0,3.55,.22,black);ring(g,0,.55,0,3.38,.035,rim);cylinder(g,0,.8,0,.62,.70,brass,.79);
  let o=cylinder(g,0,1.29,0,2.7,.27,leather);o.scale.z*=.68;
  o=cylinder(g,0,1.465,0,2.46,.085,felt);o.scale.z*=.68;
  const border=ring(g,0,1.51,0,2.47,.04,brass);border.scale.y=.68;
  const inside=ring(g,0,1.515,0,1.83,.018,rim);inside.scale.y=.65;
  for(let i=0;i<7;i++){const a=i*Math.PI*2/7+.1,x=Math.cos(a)*3.04,z=Math.sin(a)*2.17,seat=group(g,x,.0,z);seat.rotation.y=-a+Math.PI/2;cylinder(seat,0,.62,0,.16,.7,brass);cylinder(seat,0,1.0,0,.42,.18,leather);box(seat,0,1.28,.33,.75,.57,.12,leather);box(seat,0,1.28,.32,.56,.39,.035,woodDark)}
  // Card and chip stacks; abstract playing-card markings rather than copied UI.
  for(let i=0;i<5;i++){const card=box(g,(i-2)*.35,1.53,0,.3,.022,.44,cream);card.rotation.y=(i-2)*.045;box(g,(i-2)*.35,1.546,0,.09,.009,.12,i%2?red:black)}
  for(let i=0;i<7;i++){const a=i*Math.PI*2/7,x=Math.cos(a)*1.65,z=Math.sin(a)*1.0;for(let j=0;j<2+i%3;j++){cylinder(g,x,1.55+j*.058,z,.13,.05,[red,blue,cream][i%3]);ring(g,x,1.58+j*.058,z,.105,.009,brass)}}
  const turn=group(g,1.82,1.58,.63,true);const highlight=ring(turn,0,0,0,.55,.035,turnMat);highlight.visible=false;for(let i=0;i<3;i++)box(turn,-.35+i*.35,.02,.72,.29,.045,.21,turnMat).visible=false;
  animated.tag={turn};
 }
 function buildTrack(w){const {g,rim}=base(w),bed=mat(0x364356,.87),railMat=mat(0xb3bbc9,.28,.78),sleeper=mat(0x775a47,.75),orange=mat(0xe99a45,.39,.22),blue=mat(0x5e9dda,.43,.18),cream=mat(0xe5d3a3,.61),glass=mat(0x234b66,.23,.45),trackGreen=mat(0x5f8c71,.86);
  cylinder(g,0,.38,0,3.61,.17,bed);cylinder(g,0,.49,0,.90,.05,trackGreen);
  for(const r of [2.95,2.20,1.48]){
   for(let i=0;i<44;i++){const a=i*2*Math.PI/44,x=Math.cos(a)*r,z=Math.sin(a)*r*.92,o=box(g,x,.495,z,.31,.055,.115,sleeper);o.rotation.y=-a}
   for(const offset of [-.095,.095]){const tr=ring(g,0,.566,0,r+offset,.037,railMat);tr.scale.y=.92}
  }
  for(let i=0;i<4;i++){let a=i*Math.PI/2,x=Math.cos(a)*.52,z=Math.sin(a)*.52;cylinder(g,x,.62,z,.065,.22,woodDark);sphere(g,x,.83,z,.22,trackGreen,1,1.4,1)}
  // A signal gantry and switch markers give the model a readable timing theme.
  for(let i=0;i<3;i++){const x=-.75+i*.75;rod(g,[x,.55,-3.22],[x,1.30,-3.22],.037,silver);box(g,x,1.25,-3.22,.18,.29,.14,dark);sphere(g,x,1.34,-3.13,.052,i===1?emissive(0xff954a):emissive(0x80e7ae))}
  const trains=[];for(let n=0;n<3;n++){const train=group(g,0,.66,0,true),m=[orange,blue,cream][n];box(train,0,.18,0,.74,.30,.32,m);box(train,-.12,.40,0,.39,.24,.31,m);box(train,-.11,.55,0,.47,.058,.37,black);box(train,.09,.39,0,.025,.14,.24,glass);box(train,.39,.17,0,.02,.09,.23,ivory);for(const x of [-.24,.24])for(const z of [-.17,.17]){let wheel=cylinder(train,x,.065,z,.095,.06,dark);wheel.rotation.x=Math.PI/2}box(train,-.58,.20,0,.36,.25,.30,m);box(train,-.58,.34,0,.34,.06,.31,black);trains.push({train,r:[2.95,2.2,1.48][n],a:1.2+n*2.2})}
  animated.track={trains};
 }
 function buildSystems(w){const {g,rim}=base(w),a=mat(0xa98547,.34,.55),b=mat(0x4e9faa,.42,.31),c=mat(0x9bbed3,.31,.48),glow=emissive(0xffd38d,.75);
  cylinder(g,0,.39,0,3.6,.18,black);ring(g,0,.49,0,3.36,.03,rim);
  const bars=[];const heights=[.63,1.18,1.78,2.52,3.22];for(let i=0;i<5;i++){let x=-2.38+i*1.18,z=-.5-i*.18;const bgrp=group(g,x,.55,z,true);const h=heights[i];box(bgrp,0,h/2,0,.79,h,.86,i%2?b:a);box(bgrp,0,h+.035,0,.82,.058,.89,glow);box(bgrp,0,.12,0,.85,.15,.91,dark);bars.push({g:bgrp,h})}
  const path=[];for(let i=0;i<7;i++){let t=i*Math.PI*2/7+Math.PI/7;path.push([Math.cos(t)*2.65,.58,Math.sin(t)*2.65]);sphere(g,...path[i],.15,i%2?c:glow,1,.55,1)}
  for(let i=0;i<7;i++)rod(g,path[i],path[(i+1)%7],.023,gold);
  const token=group(g,0,1.6,2.3,true);const coin=cylinder(token,0,0,0,.35,.10,gold);coin.rotation.x=Math.PI/2;const border=ring(token,0,0,.07,.27,.025,glow,false);
  animated.systems={bars,token};
 }
 function buildTech(w){const {g,rim}=base(w),plinth=mat(0x252b36,.37,.55),gemMat=mat(0x7b6ac0,.19,.55,0x4b2585,.17),wireMat=new THREE.MeshBasicMaterial({color:0xcbafff,wireframe:true,transparent:true,opacity:.6}),light=emissive(0xb5a1ff,1.15);
  cylinder(g,0,.43,0,2.97,.26,black);ring(g,0,.58,0,2.80,.04,rim);cylinder(g,0,.70,0,1.37,.30,plinth,1.58);cylinder(g,0,.9,0,1.14,.10,gold);
  const crystal=group(g,0,2.42,0,true);const gem=obj(crystal,geo('tech-ico',()=>new THREE.IcosahedronGeometry(1.09,0)),gemMat,0,0,0,1,1.65,1);gem.rotation.z=.33;const wire=obj(crystal,geo('tech-wire',()=>new THREE.IcosahedronGeometry(1.20,0)),wireMat,0,0,0,1.08,1.62,1.08);wire.rotation.z=.33;wire.castShadow=false;
  const orbit=ring(crystal,0,0,0,1.75,.034,light,false);orbit.rotation.set(.8,.4,.2);
  const orbit2=ring(crystal,0,0,0,1.95,.018,light,false);orbit2.rotation.set(1.2,-.6,-.35);
  for(let i=0;i<7;i++){const a=i*Math.PI*2/7;const rock=obj(g,geo('rock',()=>new THREE.DodecahedronGeometry(1,0)),gemMat,Math.cos(a)*2.28,.85+(i%3)*.23,Math.sin(a)*2.28,.28,.44+i%2*.15,.28);rock.rotation.set(a*.3,a,a*.4)}
  animated.tech={crystal,gem,wire,orbit,orbit2};
 }
 const builders={hub:buildHub,tiny:buildTiny,tag:buildTag,track:buildTrack,systems:buildSystems,tech:buildTech};worlds.forEach(w=>builders[w.id](w)); 
 // Batch each static world by shared material to keep draw calls low.
 for(const [id,root] of Object.entries(roots)){
   const batches=new Map(),remove=[];root.updateMatrixWorld(true);const inverse=root.matrixWorld.clone().invert();
   root.traverse(o=>{if(!o.isMesh||!o.visible||o.material.transparent)return;for(let n=o;n&&n!==root;n=n.parent)if(n.userData.dynamic)return;const g=o.geometry.index?o.geometry.toNonIndexed():o.geometry.clone();g.applyMatrix4(inverse.clone().multiply(o.matrixWorld));if(!batches.has(o.material))batches.set(o.material,[]);batches.get(o.material).push(g);remove.push(o)});
   for(const o of remove)o.removeFromParent();
   for(const [m,gs] of batches){const merged=mergeGeometries(gs,false);gs.forEach(x=>x.dispose());if(merged){const mesh=new THREE.Mesh(merged,m);mesh.castShadow=true;mesh.receiveShadow=true;root.add(mesh)}}
 }
 // Thin orbital flight network joins the islands. No external texture assets.
 const points=[];for(let i=0;i<=144;i++){const a=i*Math.PI*2/144;points.push(V(Math.cos(a)*16.2,-.75,Math.sin(a)*16.2))}
 scene.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(points),new THREE.LineBasicMaterial({color:0xa7acbc,transparent:true,opacity:.16})));
 for(const w of worlds.slice(1)){let end=V(...w.position);const dir=end.clone().normalize(),start=dir.clone().multiplyScalar(4.75).setY(-.59),dest=end.clone().sub(dir.clone().multiplyScalar(w.radius)).setY(-.59);const way=new THREE.QuadraticBezierCurve3(start,start.clone().lerp(dest,.5).add(V(0,-.36,0)),dest);scene.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(way.getPoints(24)),new THREE.LineBasicMaterial({color:new THREE.Color(w.color),transparent:true,opacity:.28})))}
 // Background stars use one buffer and one draw call.
 const count=580,starPos=new Float32Array(count*3),starColor=new Float32Array(count*3);let seed=41;function random(){seed=seed*16807%2147483647;return(seed-1)/2147483646}
 for(let i=0;i<count;i++){starPos[i*3]=(random()-.5)*156;starPos[i*3+1]=-9+random()*52;starPos[i*3+2]=(random()-.5)*156;const v=.37+random()*.53;starColor[i*3]=v*.88;starColor[i*3+1]=v*.94;starColor[i*3+2]=v}
 const starGeo=new THREE.BufferGeometry();starGeo.setAttribute('position',new THREE.BufferAttribute(starPos,3));starGeo.setAttribute('color',new THREE.BufferAttribute(starColor,3));scene.add(new THREE.Points(starGeo,new THREE.PointsMaterial({size:.079,vertexColors:true,transparent:true,opacity:.68,sizeAttenuation:true,depthWrite:false})));
 return{scene,roots,markers,animated,materials:mats};
}
