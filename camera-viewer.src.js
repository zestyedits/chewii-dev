// Build with three@0.180.0 and esbuild@0.25.12
// npx esbuild camera-viewer.src.js --bundle --minify --legal-comments=inline --outfile=assets/viewer.js
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';


const panel = document.querySelector('[data-panel="model"]');
const stage = panel.querySelector('.model-stage');
const status = panel.querySelector('.model-status');
const canvas = stage.querySelector('canvas');
const path = 'assets/c35.glb';
const reset = panel.querySelector('#camera-reset');
const wire = panel.querySelector('#wire');
async function start() {
  const renderer = new THREE.WebGLRenderer({canvas, alpha:true, antialias:true});
  renderer.setPixelRatio(Math.min(devicePixelRatio,2));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(30,1,.001,5);
  const controls = new OrbitControls(camera,canvas);
  controls.enablePan = false;
  controls.minDistance = .12;
  controls.maxDistance = .68;
  controls.rotateSpeed = .7;
  controls.zoomSpeed = .8;
  // Equirectangular studio with overhead strips, softboxes and a dark floor.
  const softbox = document.createElement('canvas');
  softbox.width=1024; softbox.height=512;
  const ctx=softbox.getContext('2d');
  const gradient=ctx.createLinearGradient(0,0,0,512);
  for(const [position,color] of [[0,'#e9f5ff'],[.42,'#768492'],[.5,'#202332'],[.62,'#535966'],[1,'#171e23']]) gradient.addColorStop(position,color);
  ctx.fillStyle=gradient;ctx.fillRect(0,0,1024,512);
  for(const [x,y,w,h,c] of [[30,85,156,135,'#eeffff'],[290,0,10,300,'#c1faff'],[388,125,118,86,'#fff1e1'],[640,40,32,280,'#b2fafa'],[707,82,218,64,'white'],[782,180,40,52,'white'],[837,119,24,90,'#d1fffc'],[960,100,30,175,'#85fbe5']]) {
    ctx.fillStyle=c;ctx.fillRect(x,y,w,h);
  }
  const reflection = new THREE.CanvasTexture(softbox);
  reflection.mapping=THREE.EquirectangularReflectionMapping;
  reflection.colorSpace=THREE.SRGBColorSpace;
  scene.environment=reflection;
  scene.environmentIntensity=1.65;


  function light(color,level,x,y,z) {
    const lamp = new THREE.DirectionalLight(color,level);
    lamp.position.set(x,y,z);
    scene.add(lamp);
  }
  light(0xffedd7,2.1,-3,6,3);
  light(0x72ffe8,3,4,2,-4);
  light(0xc1d9ff,.75,4,1,4);

  const {scene:model} = await new GLTFLoader().loadAsync(path);
  const box = new THREE.Box3().setFromObject(model);
  model.position.sub(box.getCenter(new THREE.Vector3()));
  scene.add(model);
  const palettes = {
    ember:[0xeee3c9,0xe96825,0xb6bdc0,0xff4816,0x212329],
    marine:[0x88e2ce,0x123e4b,0xd3a255,0xffaf36,0x142832],
    noir:[0x34373b,0x16161c,0x737787,0x6dffb6,0x1c1e23]
  };
  const slots = ['Shell','Wrap','Silver','Signal','Trim'];
  const parts = [];
  const grain = new THREE.DataTexture(Uint8Array.from({length:512*512},()=>Math.random()*255),512,512,THREE.RedFormat);
  grain.wrapS=grain.wrapT=THREE.RepeatWrapping;
  grain.minFilter=THREE.LinearMipmapLinearFilter;
  grain.magFilter=THREE.LinearFilter;
  grain.generateMipmaps=true;
  grain.needsUpdate=true;
  const meshMaterial = new THREE.MeshBasicMaterial({color:0x5ffbd3,wireframe:true});
  const depth = new THREE.MeshBasicMaterial({color:0x062228,polygonOffset:true,polygonOffsetFactor:1,polygonOffsetUnits:1});
  const clay = new THREE.MeshStandardMaterial({color:0xd4c9bc,roughness:.78});
  let triangles=0;
  model.traverse(object => {
    if (!object.isMesh) return;
    const material=object.material;
    const geometry=object.geometry;
    triangles += (geometry.index || geometry.attributes.position).count/3;
    if (material.name==='Wrap') {
      const v = geometry.attributes.position;
      const uv = [];
      for (let i=0;i<v.count;i++) {
        const point = new THREE.Vector3().fromBufferAttribute(v,i).applyMatrix4(object.matrixWorld);
        uv.push((point.x+point.z)*8,point.y*8);
      }
      geometry.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
      material.bumpMap=grain;
      material.bumpScale=.12;
    }
    if (material.name==='Glass'||material.name==='Optic') {
      material.envMapIntensity=2.5; material.metalness=.76; material.roughness=.08;
    }
    parts.push({object,material});
  });
  for (const part of parts) {
    const edges = new THREE.Mesh(part.object.geometry,meshMaterial);
    edges.visible=false;
    edges.renderOrder=2;
    part.object.add(edges);
    part.edges=edges;
  }
  let pending=false;
  function render() {
    if (pending||panel.hidden) return;
    pending=true;
    requestAnimationFrame(()=>{
      pending=false;
      if (!panel.hidden) renderer.render(scene,camera);
    });
  }
  let finish='ember';
  function applyFinish() {
    const lines=wire.getAttribute('aria-pressed')==='true';
    for(const {object,material,edges} of parts){
      const index=slots.indexOf(material.name);
      if (finish!=='clay' && index>=0) material.color.setHex(palettes[finish][index]);
      if (material.name==='Wrap') {
        material.bumpScale = finish==='marine' ? .018 : .12;
        material.roughness = finish==='marine' ? .26 : .62;
      }
      if (material.name==='Shell') {
        material.metalness = finish==='noir' ? .87 : .48;
        material.roughness = finish==='noir' ? .39 : .28;
      }
      object.material=lines?depth:finish==='clay'?clay:material;
      edges.visible=lines;
    }
    render();
  }
  const buttons=panel.querySelectorAll('[data-finish]');
  buttons.forEach(b=>b.onclick=()=>{
    buttons.forEach(item=>item.setAttribute('aria-pressed',String(item===b)));
    finish=b.dataset.finish;
    wire.setAttribute('aria-pressed','false');
    applyFinish();
  });
  wire.onclick=()=>{
    wire.setAttribute('aria-pressed',String(wire.getAttribute('aria-pressed')!=='true'));
    applyFinish();
  };
  let atHome = true;
  function fit(){
    if (!stage.clientWidth) return;
    const w=stage.clientWidth,h=stage.clientHeight;
    renderer.setSize(w,h,false);
    camera.aspect=w/h;
    camera.updateProjectionMatrix();
    if(atHome) home();
    render();
  }
  const home = () => {
    atHome=true;
    camera.position.set(-.54,.39,1).setLength(Math.max(.301,.37/camera.aspect));
    controls.update();
    render();
  };
  function zoom(factor){
    atHome=false;
    camera.position.setLength(THREE.MathUtils.clamp(camera.position.length()*factor,controls.minDistance,controls.maxDistance));
    controls.update(); render();
  }
  panel.querySelector('#zoom-in').onclick=()=>zoom(.82);
  panel.querySelector('#zoom-out').onclick=()=>zoom(1/.82);
  reset.onclick=home;
  canvas.onkeydown=e=>{
    if (e.key==='Home') home();
    else if (e.key==='+' || e.key==='=') zoom(.82);
    else if (e.key==='-') zoom(1/.82);
    else if(e.key.startsWith('Arrow')) {
      atHome=false;
      const orbit = new THREE.Spherical().setFromVector3(camera.position);
      orbit.theta += ({ArrowLeft:-.18,ArrowRight:.18}[e.key]||0);
      orbit.phi += ({ArrowUp:-.18,ArrowDown:.18}[e.key]||0);
      camera.position.setFromSpherical(orbit.makeSafe());
      controls.update();
    } else return;
    e.preventDefault();
  };
  controls.addEventListener('change',render);
  controls.addEventListener('start',()=>{ atHome=false; });
  new ResizeObserver(fit).observe(stage);
  fit(); home(); applyFinish();
  status.textContent='GLB  /  '+Math.round(triangles/1000)+'k tris';
  panel.querySelectorAll('button').forEach(b=>b.disabled=false);
  canvas.addEventListener('webglcontextrestored',render);
  stage.classList.add('ready');
}
start().catch(()=>{
  stage.classList.add('unavailable');
  status.innerHTML='3D unavailable · <a href="assets/c35.glb" download>Download GLB</a>';
});
