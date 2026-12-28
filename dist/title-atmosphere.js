import * as THREE from 'three';
// Small real-time perspective particle layer atop the cinematic concept render.
export function createAtmosphere(host){
 try{
  const renderer=new THREE.WebGLRenderer({alpha:true,antialias:false,powerPreference:'low-power'});renderer.setClearColor(0,0);host.append(renderer.domElement);
  const scene=new THREE.Scene(),camera=new THREE.PerspectiveCamera(50,1,.1,65);camera.position.z=13;
  const count=95,positions=new Float32Array(count*3),seeds=new Float32Array(count);let seed=177;const rand=()=>{seed=seed*16807%2147483647;return(seed-1)/2147483646};
  for(let i=0;i<count;i++){positions[i*3]=-9+rand()*19;positions[i*3+1]=-7+rand()*14;positions[i*3+2]=-10+rand()*17;seeds[i]=rand()}
  const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.BufferAttribute(positions,3));geo.setAttribute('seed',new THREE.BufferAttribute(seeds,1));
  const mat=new THREE.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{time:{value:0},pixel:{value:1}},vertexShader:`attribute float seed; uniform float time; uniform float pixel; varying float vAlpha; void main(){vec3 p=position; p.y+=sin(time*0.28+seed*23.0)*0.6; p.x+=sin(time*0.15+seed*17.0)*0.8; vec4 v=modelViewMatrix*vec4(p,1.0); gl_Position=projectionMatrix*v; gl_PointSize=clamp((9.0+seed*13.0)/(-v.z),0.7,3.1)*pixel; vAlpha=(0.12+seed*0.3)*smoothstep(0.0,0.75,sin(time*0.7+seed*30.0)*0.5+0.5);}`,fragmentShader:`varying float vAlpha; void main(){float d=length(gl_PointCoord-vec2(0.5)); float a=(1.0-smoothstep(0.1,0.5,d))*vAlpha; gl_FragColor=vec4(0.91,0.78,0.60,a);}`});
  scene.add(new THREE.Points(geo,mat));let show=true,reduced=false,lost=false,x=0,y=0,last=0;
  function resize(){const w=host.clientWidth||1,h=host.clientHeight||1;camera.aspect=w/h;camera.updateProjectionMatrix();const ratio=Math.min(devicePixelRatio||1,1.25);renderer.setPixelRatio(ratio);renderer.setSize(w,h,false);mat.uniforms.pixel.value=ratio}
  resize();new ResizeObserver(resize).observe(host);host.classList.add('ready');
  function frame(t){if(lost)return;requestAnimationFrame(frame);if(!show||reduced||document.hidden||t-last<32)return;last=t;camera.position.x+=(x*1.0-camera.position.x)*.06;camera.position.y+=(-y*.6-camera.position.y)*.06;camera.lookAt(0,0,0);mat.uniforms.time.value=t*.001;renderer.render(scene,camera)}
  renderer.domElement.addEventListener('webglcontextlost',e=>{e.preventDefault();lost=true;host.classList.remove('ready')});requestAnimationFrame(frame);
  return{move(a,b){x=a;y=b},visible(v){show=v;host.classList.toggle('ready',v&&!reduced&&!lost)},motion(v){reduced=v;host.classList.toggle('ready',!v&&show&&!lost)}}
 }catch{return null}
}
