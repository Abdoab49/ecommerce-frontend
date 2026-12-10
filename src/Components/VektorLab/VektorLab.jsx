import React, { useCallback, useEffect, useRef, useState } from 'react';
import './VektorLab.css';

const BASE = 'https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20261119_';
const PROXY = 'https://images.higgs.ai/?default=1&output=webp&url=';
const experiments = [
  ['115951_dfbb63e2-69b4-466d-9ad7-f4f7de9cd24c','GLT PRFL','A portrait torn apart by its own compression artifacts.'],
  ['115952_fa09b8fe-2f53-4d81-9284-5d78071532bd','NBL BLB','A liquid metaball that reshapes itself around a tiny nebula.'],
  ['115951_23ecfa34-c7f3-4075-8dcb-d8e0e502fcba','DTH FRM','Portraits rebuilt from ordered dither blocks.'],
  ['115844_f4f7427a-8b16-4e63-aa5c-b27873498709','PXL GLPH','An 8-bit glyph engine that turns sound into a pixel sigil.'],
  ['115845_9e7421de-5902-47f8-81a3-d02392c56fb0','CHR KNOT','An endless chrome knot, tied and re-tied in real time.'],
  ['115844_481db69e-e141-4bb7-869c-4d56cd1a609a','TYP ARC','Condensed type reprinted through a virtual xerox loop.'],
  ['115845_d2d9b7b9-4f9b-417d-92f4-3cac1fc68881','MSC CUBE','A low-res voxel cube glowing in a field of tiles.'],
  ['115844_68bb6bd9-4c0b-4fa9-b6ae-e521d48fabeb','MLT SPHR','A wireframe planet melting into a neon puddle.'],
  ['115844_e3917370-94ca-4fde-b231-938c6630c739','HLO SILK','Iridescent fabric folding under a wind you steer.'],
  ['115845_bc9dcc9e-09cd-4e45-9072-8d19420c45ac','HEX 7F','Hex numbers cut, glitched and halftoned.']
];
const palettes = { BLACK:[.055,.055,.065], RED:[.085,.05,.06], GREEN:[.059,.055,.078], YELLOW:[.08,.075,.05], BLUE:[.05,.06,.09] };
const crossUrl = BASE + '115952_fb332608-6f05-451c-9416-bbba87baffce.mp4';
const imgUrl = (id, width=800) => PROXY + encodeURIComponent(BASE + id + '.png') + `&w=${width}&q=85`;

const vertexShader = `
precision highp float;
attribute vec3 position; attribute vec2 uv;
uniform vec2 uRes; uniform float uX; uniform float uS; uniform float uGrid; uniform vec4 uGR;
varying vec2 vUv; varying vec2 vScreen;
void main(){
 float W=uRes.x,H=uRes.y; float localX=(uv.x-.5)*.174*uS; float dx=(uX+localX);
 float topY=H*(.217-.03*smoothstep(.30,.45,abs(dx)));
 float botY=H*(.659-.135*smoothstep(.12,.39,abs(uX)));
#ifdef GL_ES
#endif
 if(H>0.0 && W<760.0){topY=H*(.26-.03*smoothstep(.30,.45,abs(dx)*1.6));botY=H*(.60-.135*smoothstep(.12,.39,abs(uX)*1.6));}
 float x=(uX*W)+(uv.x-.5)*(.174*W*uS); float y=mix(botY,topY,uv.y);
 vec2 strip=vec2(x,y); vec2 grid=vec2((uGR.x+(uv.x-.5)*uGR.z)*W,(uGR.y+(uv.y-.5)*uGR.w)*H);
 vec2 p=mix(strip,grid,uGrid); vUv=uv; vScreen=p/uRes;
 gl_Position=vec4((p.x/W-.5)*2.0,(.5-p.y/H)*2.0,0.0,1.0);
}`;
const fragmentShader = `
precision highp float; uniform sampler2D uTex; uniform float uRev; uniform float uLoaded; uniform float uHover; uniform vec2 uSize; uniform float uSeed; varying vec2 vUv;
float hash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7))+uSeed)*43758.5453);}
float roundedBox(vec2 p,vec2 b,float r){vec2 q=abs(p)-b+ r;return length(max(q,0.0))+min(max(q.x,q.y),0.0)-r;}
void main(){vec2 cell=floor(vUv*vec2(5.0,7.0));float r=hash(cell)*.92+.04;vec4 tex=texture2D(uTex,vUv);vec3 col=mix(vec3(.05),tex.rgb,uLoaded);col*=1.0+.08*uHover;
 if(r>uRev){col=vec3(.043,.043,.058);}else if(r>uRev-.12){vec2 c=(cell+.5)/vec2(5.0,7.0);vec3 pix=texture2D(uTex,c).rgb*.8;col=mix(col,pix,.85);}
 vec2 p=(vUv-.5)*uSize;float d=roundedBox(p,uSize*.5,min(uSize.x,uSize.y)*.048);float a=1.0-smoothstep(-.8,.8,d);gl_FragColor=vec4(col,a);
}`;
const postFragment = `
precision highp float; varying vec2 vUv; uniform sampler2D tScene; uniform vec2 uRes; uniform float uTime; uniform vec3 uBase;
float sdRound(vec2 p,vec2 b,float r){vec2 q=abs(p)-b+r;return length(max(q,0.0))+min(max(q.x,q.y),0.0)-r;}
void main(){vec2 px=vUv*uRes;float W=uRes.x,H=uRes.y;vec2 p=px-.5*uRes;float d=-sdRound(p,.5*uRes, .22*min(W,H));float bottom=smoothstep(.25,0.0,vUv.y);float rim=.17*min(W,H)*(1.0+.3*bottom);float t=clamp(1.0-d/rim,0.0,1.0);vec2 e=vec2(1.0,0.0);float dx=sdRound(p+e,.5*uRes,.22*min(W,H))-sdRound(p-e,.5*uRes,.22*min(W,H));float dy=sdRound(p+e.yx,.5*uRes,.22*min(W,H))-sdRound(p-e.yx,.5*uRes,.22*min(W,H));vec2 n=normalize(vec2(dx,dy)+.0001);vec2 inward=-n*t*t*rim*.46/uRes;vec2 tangent=vec2(-n.y,n.x)*t*t*t*.003*min(W,H)/uRes;vec3 col=vec3(0.0);for(int i=0;i<5;i++){float a=float(i-2)*.5;vec2 q=vUv+inward+tangent*a;vec3 c=texture2D(tScene,q).rgb;col+=vec3(texture2D(tScene,q+inward*.06).r,c.g,texture2D(tScene,q-inward*.06).b)/5.0;}
 float ang=atan((px.y-H*.5)/H,(px.x-W*.5)/W);float T=uTime;float lr=.5+.5*(.62*sin(2.0*ang+.55*T)+.38*sin(3.0*ang-.41*T+1.7));float lg=.5+.5*(.62*sin(2.0*ang-.47*T+2.3)+.38*sin(ang-.33*T+4.1));float lb=.5+.5*(.62*sin(ang+.38*T+4.6)+.38*sin(3.0*ang+.52*T+.9));float R=smoothstep(.32,.9,lr),G=smoothstep(.32,.9,lg),B=smoothstep(.32,.9,lb);G*=1.0-.65*R;float xe=min(px.x,W-px.x);float k=clamp(min(xe/(.12*W),min((H-px.y)/(.09*H),px.y/(.19*H))),0.0,1.0);float mask=pow(1.0-k,1.7);vec3 light=vec3(R,G,B)+vec3(.16,.15,.34);light=mix(vec3(dot(light,vec3(.333))),light,.88);col+=light*mask*.34;gl_FragColor=vec4(col,1.0);
}`;

function VektorLab(){
 const canvasRef=useRef(null), hostRef=useRef(null), engineRef=useRef(null), dragRef=useRef(null), audioRef=useRef(null);
 const [grid,setGrid]=useState(false),[active,setActive]=useState(4),[detail,setDetail]=useState(null),[toast,setToast]=useState(''),[sfx,setSfx]=useState(false),[palette,setPalette]=useState('GREEN'),[title,setTitle]=useState('CHR KNOT');
 const sound=useCallback((freq=660)=>{if(!sfx)return;try{const C=window.AudioContext||window.webkitAudioContext;if(!audioRef.current)audioRef.current=new C();const ctx=audioRef.current,osc=ctx.createOscillator(),gain=ctx.createGain();osc.type='square';osc.frequency.value=freq;gain.gain.setValueAtTime(.045,ctx.currentTime);gain.gain.exponentialRampToValueAtTime(.001,ctx.currentTime+.055);osc.connect(gain);gain.connect(ctx.destination);osc.start();osc.stop(ctx.currentTime+.06);}catch(e){}},[sfx]);
 const showToast=(message)=>{setToast(message);window.clearTimeout(showToast.timer);showToast.timer=window.setTimeout(()=>setToast(''),1800);};
 useEffect(()=>{document.body.classList.add('vektor-lab-open');return()=>document.body.classList.remove('vektor-lab-open');},[]);
 useEffect(()=>{let cancelled=false;let THREE=window.THREE;const loadThree=()=>new Promise((resolve,reject)=>{if(window.THREE){resolve(window.THREE);return;}const s=document.createElement('script');s.src='https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js';s.onload=()=>resolve(window.THREE);s.onerror=reject;document.head.appendChild(s);});
 let renderer,scene,camera,target,postScene,postCamera,postMaterial,raf=0,meshes=[],textures=[],clockStart=performance.now(),last=clockStart,frame=0,pos=0,targetPos=0,lastCentre=-1,base=[...palettes.GREEN],currentBase=[...base],mouse=-1,gridProgress=0,revTimers=[];
 const init=async()=>{try{THREE=await loadThree();if(cancelled||!canvasRef.current)return;await (document.fonts?.ready||Promise.resolve());renderer=new THREE.WebGLRenderer({canvas:canvasRef.current,antialias:true,alpha:false});renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,2));renderer.setSize(window.innerWidth,window.innerHeight);renderer.setClearColor(0x0f0e14,1);scene=new THREE.Scene();camera=new THREE.OrthographicCamera(-window.innerWidth/2,window.innerWidth/2,window.innerHeight/2,-window.innerHeight/2,.1,10);camera.position.z=2;target=new THREE.WebGLRenderTarget(Math.floor(window.innerWidth*renderer.getPixelRatio()),Math.floor(window.innerHeight*renderer.getPixelRatio()),{minFilter:THREE.LinearFilter,magFilter:THREE.LinearFilter,format:THREE.RGBAFormat});
 const bg=new THREE.Mesh(new THREE.PlaneGeometry(window.innerWidth,window.innerHeight),new THREE.MeshBasicMaterial({color:0x0f0e14}));bg.position.z=-1;scene.add(bg);
 const loader=new THREE.TextureLoader();loader.setCrossOrigin('anonymous');experiments.forEach((item,i)=>{const tex=loader.load(imgUrl(item[0]),()=>{const m=meshes[i];if(m)m.userData.loaded=1;},undefined,()=>{});tex.minFilter=THREE.LinearFilter;textures.push(tex);});
 for(let i=0;i<30;i++){const idx=i%10,mat=new THREE.ShaderMaterial({vertexShader,fragmentShader,transparent:true,uniforms:{uRes:{value:new THREE.Vector2(window.innerWidth,window.innerHeight)},uX:{value:0},uS:{value:1},uGrid:{value:0},uGR:{value:new THREE.Vector4(0,0,.13,.191)},uTex:{value:textures[idx]||null},uRev:{value:0},uLoaded:{value:0},uHover:{value:0},uSize:{value:new THREE.Vector2(window.innerWidth*.174,window.innerHeight*.44)},uSeed:{value:Math.random()*1000}},side:THREE.DoubleSide});const mesh=new THREE.Mesh(new THREE.PlaneGeometry(1,1,48,1),mat);mesh.userData={idx,loaded:0,rev:0,revStart:performance.now()+Math.random()*120};scene.add(mesh);meshes.push(mesh);}
 postScene=new THREE.Scene();postCamera=new THREE.OrthographicCamera(-1,1,1,-1,0,1);postMaterial=new THREE.ShaderMaterial({vertexShader:'varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position,1.0);}',fragmentShader:postFragment,uniforms:{tScene:{value:target.texture},uRes:{value:new THREE.Vector2(window.innerWidth*renderer.getPixelRatio(),window.innerHeight*renderer.getPixelRatio())},uTime:{value:0},uBase:{value:new THREE.Vector3(...base)}}});postScene.add(new THREE.Mesh(new THREE.PlaneGeometry(2,2),postMaterial));
 const resize=()=>{const w=window.innerWidth,h=window.innerHeight;renderer.setSize(w,h);renderer.setPixelRatio(Math.min(devicePixelRatio||1,2));camera.left=-w/2;camera.right=w/2;camera.top=h/2;camera.bottom=-h/2;camera.updateProjectionMatrix();target.setSize(Math.floor(w*renderer.getPixelRatio()),Math.floor(h*renderer.getPixelRatio()));postMaterial.uniforms.uRes.value.set(w*renderer.getPixelRatio(),h*renderer.getPixelRatio());meshes.forEach(m=>{m.material.uniforms.uRes.value.set(w,h);});};window.addEventListener('resize',resize);
 const wheel=e=>{e.preventDefault();targetPos+=(e.deltaY||e.deltaX)*.00042*(window.innerWidth<760?2:1);};const down=e=>{dragRef.current={x:e.clientX,start:targetPos};};const move=e=>{if(dragRef.current)targetPos=dragRef.current.start-(e.clientX-dragRef.current.x)/window.innerWidth*1.1;mouse=e.clientX;};const up=()=>{dragRef.current=null;};const key=e=>{if(e.key==='ArrowRight'||e.key==='ArrowLeft'){targetPos=Math.round(targetPos/.1786)*.1786+(e.key==='ArrowRight'?.1786:-.1786);}if(e.key==='Escape')setDetail(null);};const click=e=>{if(dragRef.current)return;const x=(e.clientX/window.innerWidth-.5)*2;let best=-1,dist=10;meshes.forEach((m,i)=>{const cx=m.material.uniforms.uX.value;const d=Math.abs(cx-(x*.5));if(d<dist&&Math.abs(cx)<.62){dist=d;best=m.userData.idx;}});if(best>=0){setDetail(best);sound(440);}};
 const el=canvasRef.current;el.addEventListener('wheel',wheel,{passive:false});el.addEventListener('pointerdown',down);window.addEventListener('pointermove',move);window.addEventListener('pointerup',up);window.addEventListener('keydown',key);el.addEventListener('click',click);
 const loop=now=>{if(cancelled)return;raf=requestAnimationFrame(loop);const dt=Math.min((now-last)/1000,.05);last=now;frame++;const ease=1-Math.pow(1-.12,dt*30);pos+=(targetPos-pos)*ease;const moving=Math.abs(targetPos-pos)>.004;let centre=0,min=Infinity;meshes.forEach(m=>{const idx=m.userData.idx;const instance=Math.round((pos/.1786));let x=((idx+Math.round((pos/.1786)/10)*10)*.1786-pos)% (30*.1786);while(x>15*.1786)x-=30*.1786;while(x< -15*.1786)x+=30*.1786;const ux=x/.1786;const gridCol=idx%5,gridRow=Math.floor(idx/5);const gx=(gridCol-2)*.15,gy=.39+(1-gridRow)*.205;const u=m.material.uniforms;u.uX.value=x;u.uGrid.value+=((grid?1:0)-u.uGrid.value)*(1-Math.pow(.88,dt*60));u.uGR.value.set(gx,gy,.13,.191);u.uS.value=1+(mouse>=0&&Math.abs(mouse/window.innerWidth-.5-x)<.09?.5:0);u.uLoaded.value=m.userData.loaded;u.uHover.value=u.uS.value>1?1:0;u.uSize.value.set(window.innerWidth*(grid?.13:.174),window.innerHeight*(grid?.13*.68:.44));if(Math.abs(x)<.62&&Math.abs(x)<min){min=Math.abs(x);centre=idx;}if(now>m.userData.revStart)m.userData.rev=Math.min(1,m.userData.rev+dt/.75);u.uRev.value=m.userData.rev;});if(centre!==lastCentre){if(lastCentre!==-1)sound(1400);lastCentre=centre;setActive(centre);if(!moving)setTitle(experiments[centre][1]);}if(moving&&frame%3===0)setTitle(randomCode());if(!moving&&!grid)setTitle(experiments[centre][1]);currentBase=currentBase.map((v,i)=>v+(base[i]-v)*.05);postMaterial.uniforms.uBase.value.set(...currentBase);postMaterial.uniforms.uTime.value=(now-clockStart)/1000;
 meshes.forEach(m=>{const x=m.material.uniforms.uX.value;const y=window.innerHeight*.5; m.position.set(0,0,0);});renderer.setRenderTarget(target);renderer.clear();renderer.render(scene,camera);renderer.setRenderTarget(null);renderer.render(postScene,postCamera);
 };
 requestAnimationFrame(()=>{raf=requestAnimationFrame(loop);});engineRef.current={setPalette:name=>{base=[...palettes[name]];},jump:()=>{targetPos+=((3+Math.floor(Math.random()*4))*.1786);sound(220);}};
 return()=>{window.removeEventListener('resize',resize);el.removeEventListener('wheel',wheel);el.removeEventListener('pointerdown',down);window.removeEventListener('pointermove',move);window.removeEventListener('pointerup',up);window.removeEventListener('keydown',key);el.removeEventListener('click',click);};
 }catch(e){console.error('VEKTOR LAB WebGL initialization failed:',e);}};let cleanup;init().then(fn=>{cleanup=fn;});return()=>{cancelled=true;cancelAnimationFrame(raf);cleanup?.();renderer?.dispose();target?.dispose();textures.forEach(t=>t.dispose());meshes.forEach(m=>m.material.dispose());};},[sound]);
 useEffect(()=>{engineRef.current?.setPalette(palette);},[palette]);
 const toggleGrid=()=>{setGrid(v=>!v);};
 return <main className="vl-root" ref={hostRef}>
  <canvas className="vl-canvas" ref={canvasRef}/>
  <nav className="vl-nav"><button onClick={()=>showToast('LAB.EXP — 10 EXPERIMENTS')}>LAB.EXP</button><button className="vl-grid-toggle" onClick={toggleGrid}>LIST/GRID</button><div className="vl-logo"><svg viewBox="0 0 40 46" aria-hidden="true"><g fill="none" stroke="currentColor" strokeWidth="1.6"><path d="M20 2V34M10 12H30M20 12a7 7 0 1 0 0 14a7 7 0 1 0 0-14"/><circle cx="20" cy="19" r="2.4" fill="currentColor" stroke="none"/><path d="M8 12h-5m34 0h-5M15 34l-4 9m14-9l4 9"/></g></svg><span>VZX</span></div><button className="vl-about" onClick={()=>showToast('VEKTOR LAB · CREATIVE CODE STUDIO')}>ABOUT</button><button className="vl-talk" onClick={()=>showToast('HELLO@VEKTOR.LAB')}>LET'S TALK</button></nav>
  <div className="vl-labels" aria-hidden="true">{experiments.map((e,i)=><span key={e[0]} style={{opacity:i===active?1:.62}}>{e[1]}</span>)}</div>
  <div className={`vl-title-wrap ${grid?'is-grid':''}`}><h1>{title}</h1></div><div className={`vl-rule ${grid?'is-grid':''}`}><i style={{left:`${active/9*100}%`}}/></div>
  <video className={`vl-cross ${grid?'is-grid':''}`} src={crossUrl} muted loop playsInline crossOrigin="anonymous" onClick={()=>engineRef.current?.jump()} autoPlay/>
  <footer className="vl-footer"><button className="vl-sfx" onClick={()=>{setSfx(v=>!v);sound(660);}}><svg viewBox="0 0 20 16"><path d="M1 5h4l5-4v14l-5-4H1z"/>{sfx&&<path d="M13 4q4 4 0 8m2-11q7 7 0 14"/>}</svg>SFX</button><span className="vl-exp">EXPERIMENTS HUB</span><span className="vl-centre">VEKTOR</span><span className="vl-copy">©2026</span><div className="vl-palettes">{Object.keys(palettes).map(p=><button key={p} onClick={()=>setPalette(p)}>{palette===p?'▪ ':''}{p}</button>)}</div></footer>
  {toast&&<div className="vl-toast">{toast}</div>}
  {detail!==null&&<div className="vl-detail"><button className="vl-close" onClick={()=>setDetail(null)}>CLOSE</button><div className="vl-detail-image"><img src={imgUrl(experiments[detail][0],1100)} alt={experiments[detail][1]}/><div className="vl-detail-blocks"/></div><div className="vl-detail-copy"><span>EXPERIMENT {String(detail+1).padStart(2,'0')}</span><h2>{experiments[detail][1]}</h2><p>{experiments[detail][2]}</p></div></div>}
 </main>;
}
function randomCode(){const chars='ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';const part=n=>Array.from({length:n},()=>chars[Math.floor(Math.random()*chars.length)]).join('');return `${part(2+Math.floor(Math.random()*2))} ${part(3+Math.floor(Math.random()*2))}`;}
export default VektorLab;
