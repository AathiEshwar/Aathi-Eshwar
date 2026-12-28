// A deterministic little gameplay study: movement, route trade-offs and fair hazards.
export const LEVEL=Object.freeze({
 bounds:{minX:-4.95,maxX:4.95,minZ:-3.02,maxZ:3.02},
 nest:{x:-4.2,z:0,radius:.63},
 food:[{x:.15,z:0},{x:3.65,z:-2.30},{x:3.76,z:2.30}],
 obstacles:[{x:-2.90,z:-2.65,w:.58,d:.58},{x:-2.90,z:2.65,w:.58,d:.58},{x:2.40,z:-1.54,w:.58,d:.58},{x:2.40,z:1.54,w:.58,d:.58}],
 hazard:{minX:-2.32,maxX:2.32,halfWidth:.29,halfDepth:1.08,period:5.7,safe:2.35,warning:1.35,sweep:1.70},
 speed:2.70,playerRadius:.18,pickupRadius:.43,duration:40
});
const clamp=(v,min,max)=>Math.max(min,Math.min(max,v));
export function createRun(){
 return {status:'ready',elapsed:0,x:LEVEL.nest.x,z:LEVEL.nest.z,heading:0,food:LEVEL.food.map(()=>false),count:0,reason:null};
}
export function hazardAt(time){
 const h=LEVEL.hazard,t=((time%h.period)+h.period)%h.period,reverse=Math.floor(time/h.period)%2===1;
 const start=reverse?h.maxX:h.minX,end=reverse?h.minX:h.maxX;
 if(t<h.safe)return {phase:'safe',x:start,remaining:h.safe-t,direction:reverse?-1:1};
 if(t<h.safe+h.warning)return {phase:'warning',x:start,remaining:h.safe+h.warning-t,direction:reverse?-1:1};
 if(t<h.safe+h.warning+h.sweep){const progress=(t-h.safe-h.warning)/h.sweep;return {phase:'sweep',x:start+(end-start)*progress,remaining:h.safe+h.warning+h.sweep-t,direction:reverse?-1:1};}
 return {phase:'recover',x:end,remaining:h.period-t,direction:reverse?-1:1};
}
function collides(x,z){
 const radius=LEVEL.playerRadius,b=LEVEL.bounds;
 if(x-radius<b.minX||x+radius>b.maxX||z-radius<b.minZ||z+radius>b.maxZ)return true;
 return LEVEL.obstacles.some(o=>{
   const closestX=clamp(x,o.x-o.w/2,o.x+o.w/2),closestZ=clamp(z,o.z-o.d/2,o.z+o.d/2);
   return (x-closestX)**2+(z-closestZ)**2<radius**2;
 });
}
export function stepRun(state,dt,input={x:0,z:0}){
 if(state.status!=='running')return state;
 const max=Math.min(Math.max(dt,0),.12);const steps=Math.max(1,Math.ceil(max/.016));const delta=max/steps;
 let ix=Number.isFinite(input.x)?input.x:0,iz=Number.isFinite(input.z)?input.z:0;
 const magnitude=Math.hypot(ix,iz);
 if(magnitude>1){ix/=magnitude;iz/=magnitude;}
 if(Math.abs(ix)+Math.abs(iz)>.01)state.heading=Math.atan2(-ix,-iz);
 for(let i=0;i<steps;i++){
   state.elapsed+=delta;
   const nx=state.x+ix*LEVEL.speed*delta,nz=state.z+iz*LEVEL.speed*delta;
   if(!collides(nx,state.z))state.x=nx;
   if(!collides(state.x,nz))state.z=nz;
   const h=hazardAt(state.elapsed);
   if(h.phase==='sweep'&&Math.abs(state.x-h.x)<=LEVEL.hazard.halfWidth+LEVEL.playerRadius&&Math.abs(state.z)<=LEVEL.hazard.halfDepth+LEVEL.playerRadius){
     state.status='lost';state.reason='broom';break;
   }
   for(let k=0;k<LEVEL.food.length;k++){const f=LEVEL.food[k];if(!state.food[k]&&Math.hypot(state.x-f.x,state.z-f.z)<=LEVEL.pickupRadius){state.food[k]=true;state.count++;}}
   if(state.count===LEVEL.food.length&&Math.hypot(state.x-LEVEL.nest.x,state.z-LEVEL.nest.z)<=LEVEL.nest.radius){state.status='won';state.reason='nest';break;}
   if(state.elapsed>=LEVEL.duration){state.status='lost';state.reason='time';break;}
 }
 return state;
}
