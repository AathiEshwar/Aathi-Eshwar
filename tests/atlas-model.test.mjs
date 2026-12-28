import assert from 'node:assert/strict';
import { registerHooks } from 'node:module';
const vendor=new URL('../dist/vendor/three.module.min.js',import.meta.url).href;
registerHooks({resolve(specifier,context,nextResolve){return specifier==='three'?{url:vendor,shortCircuit:true}:nextResolve(specifier,context)}});
const THREE=await import('three');
const {buildAtlas}=await import('../dist/atlas-models.js');
const {worlds,nextWorld}=await import('../dist/world-data.js');
const {projects}=await import('../dist/cases.js');
const a=buildAtlas();assert.equal(Object.keys(a.roots).length,6);assert.equal(nextWorld('hub',-1),'tech');assert.equal(nextWorld('tech',1),'hub');
let meshes=0,triangles=0;
a.scene.updateMatrixWorld(true);
for(const w of worlds){
 const root=a.roots[w.id]; assert.ok(root instanceof THREE.Group);assert.deepEqual(root.position.toArray(),w.position);
 assert.ok(a.markers[w.id] instanceof THREE.Vector3);if(w.project)assert.ok(projects[w.project]);
 let count=0;root.traverse(o=>{if(o.isMesh){assert.ok(o.geometry.attributes.position.count>0);const n=o.geometry.index?.count||o.geometry.attributes.position.count;triangles+=n/3;meshes++;count++}});
 assert.ok(count>5,w.id);const bounds=new THREE.Box3().setFromObject(root);assert.ok(!bounds.isEmpty());
}
assert.equal(a.animated.tiny.legs.length,6);assert.equal(a.animated.track.trains.length,3);assert.equal(a.animated.systems.bars.length,5);assert.ok(a.animated.hub.r3&&a.animated.hub.r4);assert.ok(meshes<600);assert.ok(triangles<300000);
console.log('PASS: six 3D worlds, '+meshes+' mesh objects, '+Math.round(triangles).toLocaleString()+' triangles (all worlds), project references and navigation.');
