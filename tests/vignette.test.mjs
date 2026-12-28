import assert from 'node:assert/strict';
import { LEVEL,createRun,hazardAt,stepRun } from '../dist/vignette-sim.js';
const running=()=>{const r=createRun();r.status='running';return r};
assert.equal(hazardAt(0).phase,'safe');
assert.equal(hazardAt(3).phase,'warning');
assert.equal(hazardAt(4.3).phase,'sweep');
assert.equal(hazardAt(5.5).phase,'recover');
assert.equal(hazardAt(5.8).direction,-1);
const r=running();r.x=0;r.z=0;r.elapsed=3.72;
for(let i=0;i<100&&r.status==='running';i++)stepRun(r,.02);
assert.equal(r.status,'lost');assert.equal(r.reason,'broom');
const sheltered=running();sheltered.x=0;sheltered.z=2.1;sheltered.elapsed=3.72;
for(let i=0;i<95;i++)stepRun(sheltered,.02);
assert.equal(sheltered.status,'running','Covered route must remain protected during sweeps');
const reach=running();
function moveTo(state,tx,tz){
 for(let i=0;i<1000&&state.status==='running';i++){
   const x=tx-state.x,z=tz-state.z,distance=Math.hypot(x,z);
   if(distance<.035)return;
   const dt=Math.min(.025,distance/LEVEL.speed);
   stepRun(state,dt,{x:x/distance,z:z/distance});
 }
}
moveTo(reach,.15,0);assert.equal(reach.count,1,'first food in center lane');
moveTo(reach,.15,-2.3);moveTo(reach,3.65,-2.3);assert.equal(reach.count,2,'food near rear safe route');
moveTo(reach,3.76,2.30);assert.equal(reach.count,3,'food near front safe route');
moveTo(reach,3.76,2.15);moveTo(reach,-4.2,2.15);moveTo(reach,-4.2,0);
assert.equal(reach.status,'won','all three crumbs and return to nest');
console.log('Route playtest: victory with 3/3 food in',reach.elapsed.toFixed(2),'seconds');
const stuck=running();stuck.x=-2.9;stuck.z=-1.8;
for(let i=0;i<50;i++)stepRun(stuck,.02,{x:0,z:-1});
assert.ok(stuck.z> -2.19,'obstacle stops direct movement');
const bounds=running();for(let i=0;i<100;i++)stepRun(bounds,.02,{x:-1,z:0});
assert.ok(bounds.x>=LEVEL.bounds.minX+LEVEL.playerRadius,'level boundary prevents escape');
const paused=running();paused.status='paused';const prev=paused.elapsed;stepRun(paused,.1,{x:1,z:1});assert.equal(paused.elapsed,prev);
const timeout=running();timeout.elapsed=LEVEL.duration-.05;stepRun(timeout,.10);assert.equal(timeout.status,'lost');assert.equal(timeout.reason,'time');
const fresh=createRun();assert.equal(fresh.status,'ready');assert.equal(fresh.count,0);assert.equal(fresh.x,LEVEL.nest.x);
const diagonal=running();diagonal.x=4;diagonal.z=0;const x=diagonal.x,z=diagonal.z;stepRun(diagonal,.05,{x:1,z:1});
assert.ok(Math.abs(Math.hypot(diagonal.x-x,diagonal.z-z)-LEVEL.speed*.05)<.002,'diagonal input is normalized');
console.log('PASS: hazard phases, warning-to-sweep loss, sheltered route, full victory path, obstacle collision, bounds, pause, timeout, restart, normalized movement.');
