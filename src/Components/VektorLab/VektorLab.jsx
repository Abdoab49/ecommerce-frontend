import React, { useEffect, useRef, useState } from "react";
import "./VektorLab.css";

const BASE = "https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/";
const experiments = [
  ["115951_dfbb63e2-69b4-466d-9ad7-f4f7de9cd24c", "GLT PRFL", "A portrait torn apart by its own compression artifacts."],
  ["115952_fa09b8fe-2f53-4d81-9284-5d78071532bd", "NBL BLB", "A liquid metaball that reshapes itself around a tiny nebula."],
  ["115951_23ecfa34-c7f3-4075-8dcb-d8e0e502fcba", "DTH FRM", "Portraits rebuilt from ordered dither blocks."],
  ["115844_f4f7427a-8b16-4e63-aa5c-b27873498709", "PXL GLPH", "An 8-bit glyph engine that turns sound into a pixel sigil."],
  ["115845_9e7421de-5902-47f8-81a3-d02392c56fb0", "CHR KNOT", "An endless chrome knot, tied and re-tied in real time."],
  ["115844_481db69e-e141-4bb7-869c-4d56cd1a609a", "TYP ARC", "Condensed type reprinted through a virtual xerox loop."],
  ["115845_d2d9b7b9-4f9b-417d-92f4-3cac1fc68881", "MSC CUBE", "A low-res voxel cube glowing in a field of tiles."],
  ["115844_68bb6bd9-4c0b-4fa9-b6ae-e521d48fabeb", "MLT SPHR", "A wireframe planet melting into a neon puddle."],
  ["115844_e3917370-94ca-4fde-b231-938c6630c739", "HLO SILK", "Iridescent fabric folding under a wind you steer."],
  ["115845_bc9dcc9e-09cd-4e45-9072-8d19420c45ac", "HEX 7F", "Hex numbers cut, glitched and halftoned."]
];

const imageUrl = (id, width = 800) =>
  `https://images.higgs.ai/?default=1&output=webp&url=${encodeURIComponent(`${BASE}hf_20261119_${id}.png`)}&w=${width}&q=85`;

const vertexShader = `
varying vec2 vUv;
uniform float uX;
uniform vec2 uRes;
uniform float uS;
uniform float uGrid;
uniform vec4 uGridRect;
void main() {
  vUv = uv;
  float W = uRes.x;
  float H = uRes.y;
  float localX = (uv.x - 0.5) * 0.174 * W * uS;
  float x = uX * W + localX;
  float dxn = abs(x / W - 0.5);
  float topY = H * (0.217 - 0.03 * smoothstep(0.30, 0.45, dxn));
  float mobile = step(W, 759.0);
  topY = mix(topY, H * (0.26 - 0.025 * smoothstep(0.30, 0.45, dxn)), mobile);
  float distanceFromCentre = abs(uX);
  float botY = H * (0.659 - 0.135 * smoothstep(0.12, 0.39, distanceFromCentre));
  botY = mix(botY, H * (0.60 - 0.12 * smoothstep(0.12, 0.39, distanceFromCentre * 1.6)), mobile);
  float y = mix(botY, topY, uv.y);
  vec2 stage = vec2(x, y);
  vec2 grid = vec2(uGridRect.x + uv.x * uGridRect.z, uGridRect.y + uv.y * uGridRect.w);
  stage = mix(stage, grid, uGrid);
  vec2 clip = vec2(stage.x / W * 2.0 - 1.0, 1.0 - stage.y / H * 2.0);
  gl_Position = vec4(clip, 0.0, 1.0);
}`;

const fragmentShader = `
uniform sampler2D uMap;
uniform vec2 uRes;
uniform vec2 uSize;
uniform float uRev;
uniform float uSeed;
uniform float uLoaded;
uniform float uHover;
varying vec2 vUv;
float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1,311.7)) + uSeed) * 43758.5453); }
float roundedBox(vec2 p, vec2 b, float r) {
  vec2 q = abs(p) - b + r;
  return length(max(q,0.0)) + min(max(q.x,q.y),0.0) - r;
}
void main() {
  vec2 px = vUv * uSize;
  float radius = uSize.x * 0.048;
  float d = roundedBox(px - uSize * 0.5, uSize * 0.5, radius);
  float alpha = 1.0 - smoothstep(-0.8, 0.8, d);
  vec2 cell = floor(vUv * vec2(5.0,7.0));
  float r = hash(cell) * 0.92 + 0.04;
  vec3 col = texture2D(uMap, vUv).rgb;
  vec2 cellUv = (cell + 0.5) / vec2(5.0,7.0);
  vec3 pixel = texture2D(uMap, cellUv).rgb * 0.8;
  if (r > uRev) col = vec3(0.043,0.043,0.058);
  else if (r > uRev - 0.12) col = mix(col, pixel, 0.85);
  col = mix(vec3(0.05), col, uLoaded);
  col *= 1.0 + 0.08 * uHover;
  gl_FragColor = vec4(col, alpha);
}`;

const glassFragment = `
uniform sampler2D tScene;
uniform vec2 uRes;
uniform float uTime;
uniform vec3 uBase;
varying vec2 vUv;
float sdRoundBox(vec2 p, vec2 b, float r) {
  vec2 q = abs(p) - b + r;
  return length(max(q,0.0)) + min(max(q.x,q.y),0.0) - r;
}
void main() {
  vec2 px = vUv * uRes;
  float m = min(uRes.x,uRes.y);
  vec2 p = (px - uRes*0.5) / m;
  float d = -sdRoundBox(p, uRes/(2.0*m), 0.22);
  float rim = 0.17 * (1.0 + 0.30 * smoothstep(0.25,0.0,vUv.y)) * m;
  float t = clamp(1.0 - d*m/rim, 0.0, 1.0);
  float e = 2.0 / m;
  float dx = -sdRoundBox(p+vec2(e,0.0),uRes/(2.0*m),0.22) + sdRoundBox(p-vec2(e,0.0),uRes/(2.0*m),0.22);
  float dy = -sdRoundBox(p+vec2(0.0,e),uRes/(2.0*m),0.22) + sdRoundBox(p-vec2(0.0,e),uRes/(2.0*m),0.22);
  vec2 n = normalize(vec2(dx,dy)+0.0001);
  vec2 tangent = vec2(-n.y,n.x);
  vec2 inward = -n * t*t * rim * 0.46 / uRes;
  float spread = t*t*t*0.003*m/uRes.x;
  vec2 uv = vUv + inward;
  vec3 col = vec3(0.0);
  for (int i=0;i<5;i++) {
    float k = float(i-2)*0.5;
    vec2 off = tangent * spread * k;
    col.r += texture2D(tScene,uv+off*1.06).r;
    col.g += texture2D(tScene,uv+off).g;
    col.b += texture2D(tScene,uv+off*0.94).b;
  }
  col /= 5.0;
  float ang = atan((px.y-uRes.y*0.5)/uRes.y,(px.x-uRes.x*0.5)/uRes.x);
  float T = uTime;
  float lr=.5+.5*(.62*sin(2.0*ang+.55*T)+.38*sin(3.0*ang-.41*T+1.7));
  float lg=.5+.5*(.62*sin(2.0*ang-.47*T+2.3)+.38*sin(ang-.33*T+4.1));
  float lb=.5+.5*(.62*sin(ang+.38*T+4.6)+.38*sin(3.0*ang+.52*T+.9));
  vec3 L=vec3(smoothstep(.32,.9,lr),smoothstep(.32,.9,lg),smoothstep(.32,.9,lb));
  L.g *= 1.0-.65*L.r;
  float edge=min(min(px.x/(.12*uRes.x),(uRes.y-px.y)/(.19*uRes.y)),px.y/(.09*uRes.y));
  float mask=pow(1.0-clamp(edge,0.0,1.0),1.7);
  vec3 light=L+vec3(.16,.15,.34);
  light=mix(light,vec3(dot(light,vec3(.333))),.12);
  col += light*mask*.34;
  float grain=(fract(sin(dot(px+T,vec2(12.9898,78.233)))*43758.5453)-.5)*.012;
  col += grain;
  gl_FragColor=vec4(col,1.0);
}`;

function loadThree() {
  return new Promise((resolve, reject) => {
    if (window.THREE) return resolve(window.THREE);
    const existing = document.querySelector('script[data-vektor-three]');
    if (existing) {
      existing.addEventListener("load", () => resolve(window.THREE), { once: true });
      existing.addEventListener("error", reject, { once: true });
      return;
    }
    const script = document.createElement("script");
    script.src = "https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js";
    script.async = true;
    script.dataset.vektorThree = "true";
    script.onload = () => resolve(window.THREE);
    script.onerror = reject;
    document.head.appendChild(script);
  });
}

export default function VektorLab() {
  const mountRef = useRef(null);
  const stateRef = useRef({ target: 0, pos: 0, grid: 0, gridTarget: 0, active: 0 });
  const [detail, setDetail] = useState(null);
  const [gridMode, setGridMode] = useState(false);
  const [title, setTitle] = useState("GLT PRFL");
  const [toast, setToast] = useState("");
  const [sfx, setSfx] = useState(false);
  const [palette, setPalette] = useState("GREEN");

  useEffect(() => {
    let renderer, scene, camera, target, glassScene, glassCamera, glassMaterial, raf;
    let meshes = [], textures = [], audioCtx, frame = 0, disposed = false;
    const host = mountRef.current;
    if (!host) return;
    let pointerDown = false, startX = 0, startTarget = 0, moved = false;
    let currentBase = [0.059,0.055,0.078];
    const paletteMap = {
      BLACK:[.055,.055,.065], RED:[.085,.05,.06], GREEN:[.059,.055,.078],
      YELLOW:[.08,.075,.05], BLUE:[.05,.06,.09]
    };
    const play = (freq) => {
      if (!sfx) return;
      try {
        audioCtx ||= new (window.AudioContext || window.webkitAudioContext)();
        const osc = audioCtx.createOscillator(), gain = audioCtx.createGain();
        osc.type = "square"; osc.frequency.value = freq;
        gain.gain.setValueAtTime(.035,audioCtx.currentTime);
        gain.gain.exponentialRampToValueAtTime(.001,audioCtx.currentTime+.055);
        osc.connect(gain); gain.connect(audioCtx.destination);
        osc.start(); osc.stop(audioCtx.currentTime+.06);
      } catch {}
    };
    const showToast = (msg) => {
      setToast(msg); window.clearTimeout(showToast.timer);
      showToast.timer = window.setTimeout(() => setToast(""),1800);
    };
    const onWheel = (e) => {
      e.preventDefault();
      stateRef.current.target += (e.deltaX + e.deltaY) * (window.innerWidth < 760 ? .00084 : .00042);
    };
    const onDown = (e) => {
      if (detail) return;
      pointerDown=true; moved=false; startX=e.clientX; startTarget=stateRef.current.target;
      host.setPointerCapture?.(e.pointerId);
    };
    const onMove = (e) => {
      if (pointerDown) {
        if (Math.abs(e.clientX-startX)>4) moved=true;
        stateRef.current.target=startTarget-(e.clientX-startX)/window.innerWidth*1.1;
      }
    };
    const onUp = () => { pointerDown=false; };
    const onKey = (e) => {
      if (e.key==="Escape") setDetail(null);
      if (e.key==="ArrowRight") stateRef.current.target=Math.round(stateRef.current.target*10)/10+.1786;
      if (e.key==="ArrowLeft") stateRef.current.target=Math.round(stateRef.current.target*10)/10-.1786;
    };
    const init = async () => {
      const THREE = await loadThree();
      if (disposed) return;
      renderer = new THREE.WebGLRenderer({ antialias:true, alpha:false });
      renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,2));
      renderer.setSize(host.clientWidth,host.clientHeight);
      renderer.outputEncoding = THREE.sRGBEncoding;
      renderer.domElement.className="vektor-canvas";
      host.appendChild(renderer.domElement);
      scene = new THREE.Scene();
      camera = new THREE.OrthographicCamera(-host.clientWidth/2,host.clientWidth/2,host.clientHeight/2,-host.clientHeight/2,.1,10);
      camera.position.z=2;
      target = new THREE.WebGLRenderTarget(host.clientWidth*renderer.getPixelRatio(),host.clientHeight*renderer.getPixelRatio(),{ minFilter:THREE.LinearFilter,magFilter:THREE.LinearFilter,format:THREE.RGBAFormat });
      const loader = new THREE.TextureLoader(); loader.setCrossOrigin("anonymous");
      const geometry = new THREE.PlaneGeometry(1,1,48,1);
      experiments.forEach((exp,i)=>{
        const texture = loader.load(imageUrl(exp[0]),()=>{ meshes.filter(m=>m.userData.index===i).forEach(m=>{m.material.uniforms.uLoaded.value=1;}); });
        texture.minFilter=THREE.LinearFilter; texture.magFilter=THREE.LinearFilter; texture.encoding=THREE.sRGBEncoding;
        textures.push(texture);
        const material = new THREE.ShaderMaterial({
          uniforms:{uMap:{value:texture},uRes:{value:new THREE.Vector2(host.clientWidth,host.clientHeight)},uSize:{value:new THREE.Vector2(host.clientWidth*.174,host.clientHeight*.44)},uX:{value:0},uS:{value:1},uGrid:{value:0},uGridRect:{value:new THREE.Vector4(0,0,0,0)},uRev:{value:0},uSeed:{value:i*17.31},uLoaded:{value:0},uHover:{value:0}},
          vertexShader,fragmentShader,transparent:true,depthWrite:false
        });
        // One mesh per item in each of the three infinite copies.
        for(let copy=0;copy<3;copy++){
          const mesh=new THREE.Mesh(geometry,material.clone());
          mesh.userData={index:i,copy,material:mesh.material};
          scene.add(mesh); meshes.push(mesh);
        }
      });
      glassScene=new THREE.Scene(); glassCamera=new THREE.OrthographicCamera(-1,1,1,-1,0,1);
      glassMaterial=new THREE.ShaderMaterial({uniforms:{tScene:{value:target.texture},uRes:{value:new THREE.Vector2(host.clientWidth,host.clientHeight)},uTime:{value:0},uBase:{value:new THREE.Vector3(...currentBase)}},vertexShader:"varying vec2 vUv; void main(){vUv=uv;gl_Position=vec4(position,1.0);}",fragmentShader:glassFragment});
      glassScene.add(new THREE.Mesh(new THREE.PlaneGeometry(2,2),glassMaterial));
      host.addEventListener("wheel",onWheel,{passive:false});
      host.addEventListener("pointerdown",onDown);
      host.addEventListener("pointermove",onMove);
      host.addEventListener("pointerup",onUp);
      window.addEventListener("keydown",onKey);
      await (document.fonts?.ready || Promise.resolve());
      let last=performance.now();
      const tick=(now)=>{
        if(disposed)return;
        raf=requestAnimationFrame(tick);
        const dt=Math.min((now-last)/1000,.05); last=now; frame++;
        const s=stateRef.current;
        const ease=1-Math.pow(1-.12,dt*30);
        s.pos+=(s.target-s.pos)*ease;
        s.grid+=(s.gridTarget-s.grid)* (1-Math.pow(.88,dt*60));
        currentBase=currentBase.map((v,i)=>v+(paletteMap[palette][i]-v)*.05);
        glassMaterial.uniforms.uBase.value.set(...currentBase);
        glassMaterial.uniforms.uTime.value=now/1000;
        const W=host.clientWidth,H=host.clientHeight,pitch=W*.1786;
        let closest=0,closestD=Infinity;
        meshes.forEach(mesh=>{
          const i=mesh.userData.index,copy=mesh.userData.copy;
          let x=((i+copy*10)*pitch - s.pos*pitch)%(30*pitch);
          if(x<0)x+=30*pitch;
          x=(x/pitch)-15;
          const center=x+ i*0; 
          mesh.material.uniforms.uRes.value.set(W,H);
          mesh.material.uniforms.uX.value=center*.1786;
          mesh.material.uniforms.uSize.value.set(W*.174,H*.44);
          mesh.material.uniforms.uGrid.value=s.grid;
          const col=i%5,row=Math.floor(i/5);
          const gw=W*.13,gh=gw/.68;
          mesh.material.uniforms.uGridRect.value.set(W*.5-2.5*gw+col*gw,H*.5-gh+row*gh,gw,gh);
          const dist=Math.abs(center);
          mesh.material.uniforms.uRev.value=Math.min(1,Math.max(0,(now/1000-.2-dist*.08)/.75));
          if(dist<closestD){closestD=dist;closest=i;}
          mesh.material.uniforms.uHover.value=0;
          mesh.material.uniforms.uS.value=1;
          mesh.material.uniforms.uSeed.value=i*17.31;
          mesh.material.uniforms.uLoaded.value=mesh.material.uniforms.uLoaded.value;
          mesh.visible = s.grid<.995 || true;
        });
        if(closest!==s.active){s.active=closest;play(1400);setTitle(experiments[closest][1]);}
        if(Math.abs(s.target-s.pos)>.004 && frame%3===0){
          const chars="ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
          const random=(n)=>Array.from({length:n},()=>chars[Math.floor(Math.random()*chars.length)]).join("");
          setTitle(`${random(2+Math.floor(Math.random()*2))} ${random(3+Math.floor(Math.random()*2))}`);
        } else if(Math.abs(s.target-s.pos)<=.004) setTitle(experiments[closest][1]);
        renderer.setRenderTarget(target); renderer.setClearColor(new THREE.Color(...currentBase),1); renderer.clear(); renderer.render(scene,camera);
        renderer.setRenderTarget(null); renderer.render(glassScene,glassCamera);
      };
      raf=requestAnimationFrame(tick);
      const resize=()=>{
        if(!renderer)return;
        const w=host.clientWidth,h=host.clientHeight;
        renderer.setSize(w,h); camera.left=-w/2;camera.right=w/2;camera.top=h/2;camera.bottom=-h/2;camera.updateProjectionMatrix();
        target.setSize(w*renderer.getPixelRatio(),h*renderer.getPixelRatio());
        glassMaterial.uniforms.uRes.value.set(w,h);
      };
      window.addEventListener("resize",resize);
      return ()=>window.removeEventListener("resize",resize);
    };
    let removeResize;
    init().then(fn=>{removeResize=fn;}).catch(err=>console.error("VEKTOR LAB WebGL init failed:",err));
    return ()=>{
      disposed=true;cancelAnimationFrame(raf);removeResize?.();
      host.removeEventListener("wheel",onWheel);host.removeEventListener("pointerdown",onDown);
      host.removeEventListener("pointermove",onMove);host.removeEventListener("pointerup",onUp);
      window.removeEventListener("keydown",onKey);
      meshes.forEach(m=>{m.geometry?.dispose();m.material?.dispose();});
      textures.forEach(t=>t.dispose());target?.dispose();renderer?.dispose();
      if(renderer?.domElement?.parentNode===host)host.removeChild(renderer.domElement);
    };
  }, [sfx, palette, detail]);

  const showToast=(msg)=>{setToast(msg);window.clearTimeout(window.__vektorToastTimer);window.__vektorToastTimer=window.setTimeout(()=>setToast(""),1800);};
  const toggleGrid=()=>{setGridMode(v=>!v);stateRef.current.gridTarget=gridMode?0:1;};
  const jump=()=>{stateRef.current.target+=.1786*(3+Math.floor(Math.random()*4));};
  const openExperiment=(item)=>{setDetail(item);};
  const closeDetail=()=>setDetail(null);

  return (
    <main className="vektor-lab" ref={mountRef}>
      <div className="vl-top">
        <button onClick={()=>showToast("LAB.EXP — 10 EXPERIMENTS")}>LAB.EXP</button>
        <button className="vl-list" onClick={toggleGrid}>{gridMode?"LIST":"GRID"}</button>
        <div className="vl-brand"><svg viewBox="0 0 40 46" aria-hidden="true"><path d="M20 2v27M8 16h24M20 9a7 7 0 1 0 0 14 7 7 0 0 0 0-14ZM20 16h.1M8 16l-4 0m32 0-4 0M13 29l-4 12m18-12 4 12" fill="none" stroke="currentColor" strokeWidth="1.6"/></svg><span>VZX</span></div>
        <button className="vl-about" onClick={()=>showToast("VEKTOR LAB · CREATIVE CODE STUDIO")}>ABOUT</button>
        <button className="vl-talk" onClick={()=>showToast("HELLO@VEKTOR.LAB")}>LET'S TALK</button>
      </div>
      <div className="vl-footer">
        <button className="vl-sfx" onClick={()=>{setSfx(v=>!v);play(660);}}>SFX <span>{sfx?"◖))":"◖"}</span></button>
        <span className="vl-hub">EXPERIMENTS HUB</span><span className="vl-footer-brand">VEKTOR</span><span className="vl-copy">©2026</span>
        <div className="vl-palette">{["BLACK","RED","GREEN","YELLOW","BLUE"].map(c=><button key={c} className={palette===c?"active":""} onClick={()=>setPalette(c)}>{palette===c?"▪ ":""}{c}</button>)}</div>
      </div>
      <div className={`vl-title-wrap ${gridMode?"is-hidden":""}`}><h1>{title}</h1></div>
      <div className={`vl-rule ${gridMode?"is-hidden":""}`}><i style={{left:`${stateRef.current.active/9*100}%`}}/></div>
      <button className={`vl-cross ${gridMode?"is-hidden":""}`} onClick={jump} aria-label="Jump forward"><video muted loop playsInline crossOrigin="anonymous" autoPlay src={`${BASE}hf_20261119_115952_fb332608-6f05-451c-9416-bbba87baffce.mp4`}/></button>
      <div className="vl-card-hitareas">
        {experiments.map((item,i)=><button key={item[0]} className="vl-hit" style={{left:`${(i+.5)*10}%`}} aria-label={`Open ${item[1]}`} onClick={()=>openExperiment(item)}/>)}
      </div>
      {toast&&<div className="vl-toast">{toast}</div>}
      {detail&&<div className="vl-detail">
        <button className="vl-close" onClick={closeDetail}>CLOSE ✕</button>
        <div className="vl-detail-image"><img src={imageUrl(detail[0],1100)} alt={detail[1]}/></div>
        <div className="vl-detail-copy"><small>EXPERIMENT {String(experiments.indexOf(detail)+1).padStart(2,"0")}</small><h2>{detail[1]}</h2><p>{detail[2]}</p></div>
      </div>}
    </main>
  );
}
