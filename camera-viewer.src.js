// Build with three@0.180.0 and esbuild@0.25.12
// npx esbuild camera-viewer.src.js --bundle --minify --legal-comments=inline --outfile=assets/viewer.js
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';


const panel = document.querySelector('[data-panel="model"]');
const stage = panel.querySelector('.model-stage');
const status = panel.querySelector('.model-status');
const canvas = stage.querySelector('canvas');
const picker = [...panel.querySelectorAll('[data-model]')];
const motion = panel.querySelector('#mechanism');
const finishes = [...panel.querySelectorAll('[data-finish]')];
const title = panel.querySelector('h3');
const copy = panel.querySelector('.brief');
const configs = {
  c35: {title:title.textContent, copy:copy.textContent, view:[-.54,.39,1], fit:[.301,.37]},
  beetle: {
    title:'Jewel beetle', copy:'Six legs, two sets of wings, and the only bug we’ve ever shipped on purpose.',
    view:[-.68,1.4,.79], fit:[.29,.35], action:['Open wings','Fold wings']
  },
  drone: {
    title:'Relay R-07', copy:'Twin tilt fans. A swiveling sensor. Still can’t find the Wi-Fi in the kitchen.',
    view:[-.4,.6,1], fit:[.26,.398], action:['Start fans','Pause fans']
  }
};
const toggles = panel.querySelectorAll('button:not([data-model])');
let show;
function fallback(id) {
  stage.classList.add('unavailable');
  stage.style.backgroundImage = 'url("assets/'+id+'-preview.webp")';
  status.innerHTML = 'Preview · <a href="assets/'+id+'.glb" download>Download GLB</a>';
}
function select(id) {
  const config = configs[id];
  panel.dataset.current = id;
  const link = stage.querySelector('.download-model');
  link.href = 'assets/'+id+'.glb';
  link.setAttribute('aria-label','Download '+config.title+' GLB');
  picker.forEach(b => b.ariaPressed = String(b.dataset.model === id));
  title.textContent = config.title;
  copy.textContent = config.copy;
  canvas.setAttribute('aria-label',config.title+'. Drag or use arrow keys to rotate. Pinch, scroll or use plus and minus to zoom. Home resets.');
  toggles.forEach(b => b.disabled = true);
  motion.hidden = !config.action;
  motion.textContent = config.action?.[0] || '';
  stage.classList.remove('ready','unavailable');
  stage.style.backgroundImage = '';
  status.textContent = 'Loading '+config.title+'…';
  show(id);
}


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
  scene.environmentIntensity=1.24;


  function light(color,level,x,y,z) {
    const lamp = new THREE.DirectionalLight(color,level);
    lamp.position.set(x,y,z);
    scene.add(lamp);
  }
  light(0xffedd7,2.1,-3,6,3);
  light(0x99f9e9,1.95,4,2,-4);
  light(0xc1d9ff,.75,4,1,4);
  light(0xadc6ff,.68,-2,-5,-1);

  const palettes = {
    ember:[0xeee3c9,0xe96825,0xb6bdc0,0xff4816,0x212329],
    marine:[0x88e2ce,0x123e4b,0xd3a255,0xffaf36,0x142832],
    noir:[0x34373b,0x16161c,0x737787,0x6dffb6,0x1c1e23]
  };
  const slots = ['Shell','Wrap','Silver','Signal','Trim'];
  const meshMaterial = new THREE.MeshBasicMaterial({color:0x5ffbd3,wireframe:true});
  const depth = new THREE.MeshBasicMaterial({color:0x062228,side:THREE.DoubleSide,polygonOffset:true,polygonOffsetFactor:1,polygonOffsetUnits:1});
  const clay = new THREE.MeshStandardMaterial({color:0xd4c9bc,roughness:.78,side:THREE.DoubleSide});
  const cache = new Map();
  const loader = new GLTFLoader();
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let active, pending = false, last = 0, visible = true;
  async function prepare(id) {
    const {scene:model,animations} = await loader.loadAsync('assets/'+id+'.glb');
    const box = new THREE.Box3().setFromObject(model);
    if (id === 'c35') model.position.sub(box.getCenter(new THREE.Vector3()));
    if (id === 'beetle') model.position.y = .004;
    const mixer = new THREE.AnimationMixer(model);
    const clip = animations[0];
    const action = clip && mixer.clipAction(clip).play();
    if (id === 'beetle') {
      action.setLoop(THREE.LoopOnce,1);
      action.clampWhenFinished = true;
    }
    mixer.update(0);
    const parts = [];
    let triangles=0;
    model.traverse(object => {
      if (!object.isMesh) return;
      const material=object.material;
      const geometry=object.geometry;
      triangles += (geometry.index || geometry.attributes.position).count/3;
      if (material.name==='Glass'||material.name==='Optic') {
        material.envMapIntensity=1.65;
      }
      if (material.name==='Jade') {
        const coat = new THREE.MeshPhysicalMaterial();
        THREE.MeshStandardMaterial.prototype.copy.call(coat,material);
        coat.iridescence = .48;
        coat.iridescenceIOR = 1.38;
        coat.iridescenceThicknessRange = [290,420];
        coat.specularIntensity = .44;
        parts.push({object, material:coat});
        return;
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
    return {id,model,mixer,action,parts,triangles,on:false,playing:false};
  }
  function render() {
    if (pending || panel.hidden || !active) return;
    pending = true;
    requestAnimationFrame(now => {
      pending = false;
      if (panel.hidden || !active) return;
      if (visible && active.playing) {
        active.mixer.update(THREE.MathUtils.clamp((now-last)/1000,0,.075));
        active.playing = active.action.isRunning();
        last = now;
        if (active.playing) render();
      }
      renderer.render(scene,camera);
    });
  }
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(entries=>{
      visible = entries[entries.length-1].isIntersecting;
      last = performance.now();
      if (visible) render();
    }).observe(stage);
  }
  function updateMotion(on) {
    if (!active?.action) return;
    const {id,action,mixer} = active;
    const wings = id === 'beetle';
    active.on = on;
    motion.textContent = configs[id].action[Number(on)];
    if (wings && reduced.matches) {
      action.paused = true;
      action.time = on ? action.getClip().duration : 0;
      mixer.update(0);
      active.playing = false;
    } else {
      action.paused = false;
      action.timeScale = wings && !on ? -1 : 1;
      active.playing = wings || on;
    }
    last = performance.now();
    render();
  }
  motion.onclick = () => updateMotion(!active.on);
  reduced.addEventListener('change',()=> {
    if (reduced.matches && active?.playing) updateMotion(active.id === 'beetle' && active.on);
  });
  let finish='ember';
  function applyFinish() {
    if (!active) return;
    const lines=wire.getAttribute('aria-pressed')==='true';
    const jewel = {
      marine:[0x079377,0x11394c,0xfdb739,0x882b44,0xffbc54],
      ember:[0xee5317,0x721442,0xffbe36,0xcc4250,0xff9234],
      noir:[0x393459,0x171829,0x72fbea,0x343869,0x72d6e0]
    };
    const shellSlots = ['Jade','Ocean','Gilt','Belly','Silk'];
    for (const {object,material,edges} of active.parts) {
      const index = slots.indexOf(material.name);
      const shell = shellSlots.indexOf(material.name);
      if (finish!=='clay' && index>=0) material.color.setHex(palettes[finish][index]);
      if (finish!=='clay' && shell>=0) material.color.setHex(jewel[finish][shell]);
      object.material=lines?depth:finish==='clay'?clay:material;
      edges.visible=lines;
    }
    render();
  }
  function choose(value) {
    finish = value;
    finishes.forEach(b=>b.ariaPressed=String(b.dataset.finish===value));
    applyFinish();
  }
  finishes.forEach(b=>b.onclick=()=>{
    wire.ariaPressed='false';
    choose(b.dataset.finish);
  });
  wire.onclick=()=>{
    wire.ariaPressed=String(wire.ariaPressed!=='true');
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
    if (!active) return;
    const {view,fit:[height,width]} = configs[active.id];
    camera.position.set(...view).setLength(Math.max(height,width/camera.aspect));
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
  canvas.addEventListener('webglcontextrestored',render);
  let request = 0;
  return async id => {
    const current = ++request;
    if (active) scene.remove(active.model);
    active = null;
    renderer.clear();
    if (!cache.has(id)) cache.set(id, prepare(id));
    try {
      const entry = await cache.get(id);
      if (request !== current) return;
      active = entry;
      scene.add(entry.model);
      if (entry.action) {
        entry.action.reset().play();
        entry.mixer.update(0);
        entry.on = entry.playing = false;
        if (id === 'drone' && !reduced.matches) updateMotion(true);
      }
      fit();
      home();
      wire.ariaPressed='false';
      choose(id==='beetle'?'marine':'ember');
      status.textContent=Math.round(entry.triangles/1000)+'k tris';
      toggles.forEach(b=>b.disabled=false);
      stage.classList.add('ready');
    } catch (e) {
      cache.delete(id);
      if (request === current) fallback(id);
    }
  };
}
start().catch(()=>fallback).then(load=>{
  show = load;
  picker.forEach(b=>{
    b.disabled = false;
    b.onclick = ()=>select(b.dataset.model);
  });
  select('c35');
});
