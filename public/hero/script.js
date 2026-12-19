(() => {
  'use strict';
  const EMAIL = 'hello@debbie.example';
  const PROJECTS = [
    ['The depot','A claw lifts a shipping container and unpacks my work.'],
    ['The clock','It spells PORTFOLIO, and every hour is a project.'],
    ['Key ball','A ball of keycaps you can spin.'],
    ['Garden keys','Flowers grow on every key.'],
    ['Slot machine','Pull the lever and the reels spell out a project.'],
    ['The shredder','Type a boring idea and watch it get shredded.'],
    ['The tree','Every bauble is a project.'],
    ['Toast bar','Butter the toast, then drag on toppings.'],
    ['Paper gun','Hold the trigger and my work sprays out.'],
    ['The tape','A neon roll of tape you can drag anywhere.'],
    ['The ribbon','Every build on one endless loop.'],
    ['Flip calendar','A desk calendar you flip through.'],
    ['Look closer','A magnifying glass with four secrets.'],
    ['Zenwood','A keyboard you click through, key by key.'],
    ['12 doors','A calendar with work behind every door.'],
    ['Frosted window','Wipe the frost to look inside.'],
    ['Bold ideas','Every box holds a piece of my work.'],
    ['Portfolio is calling','A phone call that will not take no for an answer.'],
    ['Jelly tube','Squeeze the tube and my work comes out.'],
    ['Jelly letters','A 3D word you can stretch like taffy.']
  ];
  const tags = document.getElementById('project-tags');
  PROJECTS.forEach(([name, desc], i) => {
    const a = document.createElement('a'); a.className = 'tag'; a.href = '#contact';
    a.style.setProperty('--tilt', `${((i % 5) - 2) * 1.1}deg`);
    const img = document.createElement('img'); img.src = `./assets/project-${String(i + 1).padStart(2,'0')}.png`; img.alt = `${name} project preview`;
    img.onerror = () => { img.style.background = `linear-gradient(135deg,#ff4a08,#ffd4c1)`; img.removeAttribute('src'); };
    const b = document.createElement('b'); b.textContent = `${String(i + 1).padStart(2,'0')} ${name}`;
    const small = document.createElement('small'); small.textContent = desc;
    a.append(img,b,small); tags.appendChild(a);
  });
  document.getElementById('email-link').textContent = EMAIL;
  document.getElementById('email-link').href = `mailto:${EMAIL}`;
  document.getElementById('stud').addEventListener('click', () => { location.href = `mailto:${EMAIL}`; });
  document.querySelectorAll('[data-scroll]').forEach(a => a.addEventListener('click', e => {
    e.preventDefault(); document.getElementById(a.dataset.scroll)?.scrollIntoView({behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth'});
  }));

  const canvas = document.getElementById('fabric'), fallback = document.getElementById('fallback-shell');
  const inside = document.getElementById('inside'), puller = document.getElementById('puller'), metal = document.getElementById('zip-metal');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let renderer, scene, camera, material, mesh, tex, raf = 0, width = 1, height = 1, progress = 0, target = 0, mouse = {x:0,y:0}, drag = false, dragStartY = 0, dragStartScroll = 0, touched = false, idleTimer;

  function makeHeightMap() {
    const c = document.createElement('canvas'); c.width = 960; c.height = 470;
    const ctx = c.getContext('2d');
    ctx.clearRect(0,0,960,470);
    const logo = new Image(); logo.src = '../logo512.png';
    const draw = () => {
      ctx.clearRect(0,0,960,470);
      // The provided LANADA logo is clipped into two halves around the centre zip.
      const maxW = 640, maxH = 176, scale = Math.min(maxW / logo.naturalWidth, maxH / logo.naturalHeight) * 1.13;
      const w = logo.naturalWidth * scale, h = logo.naturalHeight * scale, x = 480 - w/2, y = 65;
      ctx.save(); ctx.filter = 'blur(12px)';
      ctx.beginPath(); ctx.rect(0,0,466,235); ctx.clip(); ctx.drawImage(logo,x,y,w,h); ctx.restore();
      ctx.save(); ctx.filter = 'blur(12px)'; ctx.beginPath(); ctx.rect(494,0,466,235); ctx.clip(); ctx.drawImage(logo,x,y,w,h); ctx.restore();
      ctx.save(); ctx.font = '800 94px Archivo, Arial'; ctx.textAlign = 'center'; ctx.textBaseline = 'alphabetic'; ctx.fillStyle = '#fff';
      ctx.filter = 'blur(2px)'; ctx.fillText('port', 235, 404); ctx.fillText('folio', 715, 404); ctx.restore();
      return c;
    };
    return new Promise(resolve => { logo.onload = () => resolve(draw()); logo.onerror = () => {
      ctx.fillStyle='#fff';ctx.font='800 90px Archivo,Arial';ctx.fillText('LANADA',120,150);ctx.font='800 85px Archivo,Arial';ctx.fillText('port',220,404);ctx.fillText('folio',700,404);resolve(c);
    }; });
  }
  function fallbackMode(){ canvas.style.display='none'; metal.style.display='none'; puller.style.display='none'; fallback.style.display='block'; inside.classList.add('is-open'); document.getElementById('jacket-scroll').style.height='100svh'; }
  async function init3D(){
    if (!window.THREE || !window.JACKET_FRAGMENT_SHADER) { fallbackMode(); return; }
    try {
      const THREE = window.THREE;
      renderer = new THREE.WebGLRenderer({canvas, alpha:true, antialias:true, powerPreference:'high-performance'});
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, innerWidth < 600 ? 1.75 : 2));
      renderer.setSize(innerWidth, innerHeight, false); renderer.setClearColor(0x000000,0);
      scene = new THREE.Scene(); camera = new THREE.OrthographicCamera(-innerWidth/2,innerWidth/2,innerHeight/2,-innerHeight/2,.1,10); camera.position.z=1;
      width=innerWidth;height=innerHeight;
      const map = await makeHeightMap();
      tex = new THREE.CanvasTexture(map); tex.minFilter=THREE.LinearFilter; tex.magFilter=THREE.LinearFilter; tex.wrapS=THREE.ClampToEdgeWrapping; tex.wrapT=THREE.ClampToEdgeWrapping;
      material = new THREE.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{uR:{value:new THREE.Vector2(width,height)},uL:{value:new THREE.Vector2(0,0)},uZip:{value:height*.2},uOut:{value:0},uK:{value:Math.min(.965*width/960,.74*height/470)},uMid:{value:.55*height},uB:{value:Math.min(height/6.4,150*Math.max(.6,Math.min(1.5,Math.sqrt(width*height)/1140)))},uS:{value:Math.max(.6,Math.min(1.5,Math.sqrt(width*height)/1140))},uTex:{value:tex}},vertexShader:window.JACKET_VERTEX_SHADER,fragmentShader:window.JACKET_FRAGMENT_SHADER});
      mesh = new THREE.Mesh(new THREE.PlaneGeometry(width,height),material); scene.add(mesh);
      resize(); draw();
      window.addEventListener('resize',resize,{passive:true});
      canvas.addEventListener('pointermove',e=>{mouse.x=(e.clientX/width)*2-1;mouse.y=1-(e.clientY/height)*2;},{passive:true});
      if(!reduced){idleTimer=setTimeout(()=>{if(!touched){target=Math.min(.025,target+.025);window.scrollBy(0,Math.max(1,document.getElementById('jacket-scroll').offsetHeight*.025));}},1500);}
      window.addEventListener('scroll',schedule,{passive:true});
      puller.addEventListener('pointerdown',startDrag); window.addEventListener('pointermove',moveDrag,{passive:false}); window.addEventListener('pointerup',endDrag); window.addEventListener('pointercancel',endDrag);
      puller.addEventListener('keydown',e=>{if(e.key==='ArrowDown'||e.key==='ArrowRight'){e.preventDefault();setProgress(Math.min(1,progress+.06));}if(e.key==='ArrowUp'||e.key==='ArrowLeft'){e.preventDefault();setProgress(Math.max(0,progress-.06));}});
      schedule();
    } catch(err){ console.error('Hero WebGL initialization failed:',err); fallbackMode(); }
  }
  function resize(){ if(!renderer)return; width=innerWidth;height=innerHeight;renderer.setPixelRatio(Math.min(devicePixelRatio||1,width<600?1.75:2));renderer.setSize(width,height,false);camera.left=-width/2;camera.right=width/2;camera.top=height/2;camera.bottom=-height/2;camera.updateProjectionMatrix();mesh.geometry.dispose();mesh.geometry=new window.THREE.PlaneGeometry(width,height);Object.assign(material.uniforms.uR.value,{x:width,y:height});material.uniforms.uZip.value=height*(.2+progress/.7);material.uniforms.uK.value=Math.min(.965*width/960,.74*height/470);material.uniforms.uMid.value=.55*height;material.uniforms.uB.value=Math.min(height/6.4,150*Math.max(.6,Math.min(1.5,Math.sqrt(width*height)/1140)));material.uniforms.uS.value=Math.max(.6,Math.min(1.5,Math.sqrt(width*height)/1140)); }
  function readScroll(){const el=document.getElementById('jacket-scroll');const rect=el.getBoundingClientRect();const total=el.offsetHeight-height;return Math.max(0,Math.min(1,-rect.top/Math.max(1,total)));}
  function schedule(){if(!raf)raf=requestAnimationFrame(draw);}
  function draw(){raf=0;if(!renderer)return;const raw=readScroll();target=raw;if(!drag)progress=reduced?target:progress+(target-progress)*.16;const p=progress;const zipY=height*(.2+Math.min(1,p/.7));const out=width*.64*Math.pow(Math.max(0,(p-.7)/.3),1.25);material.uniforms.uZip.value=zipY;material.uniforms.uOut.value=out;material.uniforms.uL.value.set(mouse.x,mouse.y);renderer.render(scene,camera);
    const open=p>.94;inside.classList.toggle('is-open',open);inside.style.transform=`scale(${.93+.07*Math.min(1,p/.94)})`;canvas.style.opacity=p>=.999?'0':'1';puller.style.opacity=p>=.99?'0': '1';puller.style.pointerEvents=p>=.99?'none':'auto';puller.style.top=`${Math.max(20,Math.min(120,20+(p/.7)*100))}%`;puller.setAttribute('aria-valuenow',String(Math.round(p*100)));metal.style.top=puller.style.top;metal.style.opacity=p>=.99?'0':'1';if(p<.999)raf=requestAnimationFrame(draw);
  }
  function setProgress(v){const el=document.getElementById('jacket-scroll');const max=el.offsetHeight-innerHeight;window.scrollTo({top:el.offsetTop+v*max,behavior:'auto'});target=v;progress=v;schedule();}
  function startDrag(e){if(progress>=.99)return;touched=true;clearTimeout(idleTimer);drag=true;dragStartY=e.clientY;dragStartScroll=readProgressScroll();puller.setPointerCapture?.(e.pointerId);e.preventDefault();}
  function readProgressScroll(){const el=document.getElementById('jacket-scroll');return Math.max(0,Math.min(1,(window.scrollY-el.offsetTop)/(el.offsetHeight-innerHeight)));}
  function moveDrag(e){if(!drag)return;e.preventDefault();const delta=(e.clientY-dragStartY)/Math.max(1,innerHeight);setProgress(Math.max(0,Math.min(1,dragStartScroll+delta*1.05)));}
  function endDrag(){if(!drag)return;drag=false;const p=readProgressScroll();if(p>=.42)setProgress(1);else{setProgress(p);}schedule();}
  window.addEventListener('scroll',()=>{if(readProgressScroll()>0)touched=true;},{passive:true});
  init3D();
})();
