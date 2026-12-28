import assert from 'node:assert/strict';
import { registerHooks } from 'node:module';
const vendor=new URL('../dist/vendor/three.module.min.js',import.meta.url).href;
registerHooks({resolve(specifier,context,nextResolve){return specifier==='three'?{url:vendor,shortCircuit:true}:nextResolve(specifier,context)}});
const THREE=await import('three');
function makeEl(){
 const handlers=new Map();return {hidden:false,disabled:false,dataset:{},textContent:'',classList:{toggle(){},remove(){},add(){}},focus(){},setPointerCapture(){},addEventListener(name,fn){handlers.set(name,fn)},trigger(name,e={}){handlers.get(name)?.(e)}};
}
const elements=new Map();
const dpad=['up','down','left','right'].map(move=>Object.assign(makeEl(),{dataset:{move}}));
globalThis.document={
 getElementById(id){if(!elements.has(id))elements.set(id,makeEl());return elements.get(id)},
 querySelectorAll(selector){return selector==='[data-move]'?dpad:[]},
 addEventListener(){},
 createElement(tag){assert.equal(tag,'canvas');return {width:512,height:114,getContext(){return {fillRect(){},fillText(){}}}}},
 hidden:false
};
globalThis.window={addEventListener(){}};
globalThis.requestAnimationFrame=cb=>{cb(0);return 1};
const {createVignette}=await import('../dist/vignette.js');
const scene=new THREE.Scene();
let exitCount=0;const game=createVignette(scene,{reduced:true,onExit:()=>exitCount++});
assert.equal(game.active,false);assert.equal(scene.children.length,1);assert.equal(scene.children[0].visible,false);
let meshes=0,triangles=0;
scene.traverse(o=>{if(o.isMesh){meshes++;if(o.geometry.index)triangles+=o.geometry.index.count/3*(o.isInstancedMesh?o.count:1)}});
assert.ok(meshes>30);
game.open();assert.equal(game.active,true);assert.equal(scene.children[0].visible,true);
assert.equal(elements.get('game-title').textContent,'One ant. Three crumbs.');
elements.get('game-start').trigger('click');assert.equal(elements.get('game-overlay').hidden,true);
for(let i=0;i<20;i++)game.update(.05);
assert.equal(elements.get('game-food').textContent,'0');
game.pause();assert.equal(elements.get('game-title').textContent,'Take a breather.');
elements.get('game-start').trigger('click');assert.equal(elements.get('game-overlay').hidden,true);
game.restart();assert.equal(elements.get('game-title').textContent,'One ant. Three crumbs.');
elements.get('game-exit').trigger('click');assert.equal(exitCount,1);
game.close();assert.equal(game.active,false);assert.equal(elements.get('game-hud').hidden,true);assert.equal(scene.children[0].visible,false);
console.log('PASS Three.js model construction, '+meshes+' mesh objects, approximately '+Math.round(triangles).toLocaleString()+' indexed triangles, open/start/update/pause/resume/restart/exit lifecycle.');
