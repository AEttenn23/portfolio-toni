// Interfaz: entrada, reproductor, mesa de faders, y contacto. El motor esta en visual.js
const B=document.body,NOM={calle:'La calle',vasca:'Vasca 1',vasca2:'Vasca 2',paella:'Body Tracking',webi:'B-boy',loops:'Loops'},ACENTO={calle:'#8fb8ff',vasca:'#9cd3fa',vasca2:'#9cd3fa',paella:'#ffffff',webi:'#ff4a2e',loops:'#9cd3fa'};
const esp=$('#esp'),ex=esp.getContext('2d'),fad=$('#fad');let faders=[],espD=null,acento='#9cd3fa',nB=0;

// ---------- Letras: se descifran desde las barras del espectro ----------
const BA='▁▂▃▄▅▆▇█',ba=()=>BA[Math.random()*8|0],sueltas=new Map;
function suelta(c,ms){if(c.textContent===' ')return;c.dataset.g=ba();c.className='x';sueltas.set(c,performance.now()+ms)}   // una letra pasa a barra y vuelve
const tit=[...document.querySelectorAll('[data-t]')].map(e=>{const c=[];for(const l of e.children){const t=l.textContent;l.textContent='';l.setAttribute('aria-hidden','true');for(const x of t){const n=document.createElement('i');n.textContent=x;l.append(n);c.push(n)}}
 if(e.tagName==='DIV')e.setAttribute('role','img');e.addEventListener('pointerover',v=>{const k=c.indexOf(v.target);if(k<0||quieto)return;for(const d of[-1,0,1])if(c[k+d])suelta(c[k+d],160+Math.abs(d)*90+Math.random()*160)});return{e,c,ve:false}});
const peq=[...document.querySelectorAll('[data-d]')].map(e=>{const o={e,ns:[]};const w=document.createTreeWalker(e,NodeFilter.SHOW_TEXT);while(w.nextNode())o.ns.push([w.currentNode,w.currentNode.data]);if(e.matches('a'))e.addEventListener('pointerenter',()=>descifra(o,260));return o});
function descifra(o,ms){if(quieto||o.vivo)return;o.vivo=true;const t=performance.now(),n=o.ns.reduce((a,x)=>a+x[1].length,0);const p=()=>{const u=(performance.now()-t)/ms*(n+7);let k=0;for(const[nd,tx]of o.ns){let r='';for(const c of tx){r+=c===' '||k<u-7?c:k<u?ba():'\u2007';k++}nd.data=r}if(u<n+7)requestAnimationFrame(p);else{for(const[nd,tx]of o.ns)nd.data=tx;o.vivo=false}};p()}
const abreT=o=>{if(quieto)return;o.c.forEach((c,i)=>suelta(c,160+i*26+Math.random()*220))};
const mira=new IntersectionObserver(l=>{for(const x of l){const o=tit.find(o=>o.e===x.target);if(o){if(x.isIntersecting&&!o.ve)abreT(o);o.ve=x.isIntersecting}else if(x.isIntersecting)descifra(peq.find(o=>o.e===x.target),650)}},{threshold:.35});
tit.forEach(o=>o.e.closest('#puerta')||mira.observe(o.e));peq.forEach(o=>mira.observe(o.e));
let golA=0;function letras(){const t=performance.now();for(const[c,f]of sueltas){if(t>f){c.className='';sueltas.delete(c)}else if(Math.random()<.35)c.dataset.g=ba()}
 const g=R.bombo;if(g>golA+.2&&!quieto)for(const o of tit)if(o.ve)for(let i=0;i<(suena?3:1);i++)suelta(azar(o.c),110+Math.random()*130);golA=g}

// ---------- Mover la escena: movil, raton o dedo ----------
const meta={x:0,y:0},prof=[...document.querySelectorAll('[data-p]')].map(e=>({e,p:+e.dataset.p})),mov=$('[data-mover]');let sensor=false,cero=null;
const tactil=matchMedia('(pointer:coarse)').matches;
function gira(e){if(e.gamma===null||e.beta===null)return;const a=(screen.orientation&&screen.orientation.angle)||0;let x=e.gamma,y=e.beta;if(a===90){x=e.beta;y=-e.gamma}else if(a===270){x=-e.beta;y=e.gamma}
 if(!cero){cero={x,y};}if(!sensor){sensor=true;mueveTxt()}cero.x+=(x-cero.x)*.0006;cero.y+=(y-cero.y)*.0015;meta.x=cl((x-cero.x)/15,-1,1);meta.y=cl((y-cero.y)/15,-1,1)}
// Permiso del sensor. En la web propia lo pide el iPhone; en claude.ai hay que pedirselo antes a la pagina, y en la app de Claude no existe
let estM=window.claude&&claude.use?'espera':'granted',permisos=null;
if(estM==='espera')(async()=>{try{permisos=await claude.use('permissions');estM=permisos?await permisos.state('motion'):'unavailable'}catch(e){estM='unavailable'}if(estM==='granted'&&B.classList.contains('dentro')&&!(window.DeviceOrientationEvent&&DeviceOrientationEvent.requestPermission))oye();mueveTxt()})();
let oyendo=false;function oye(){if(!oyendo){oyendo=true;addEventListener('deviceorientation',gira)}}
function pideSensor(boton){if(quieto||sensor||!tactil)return;
 if(estM!=='granted'){if(boton&&permisos)permisos.request(['motion']).then(()=>{},()=>{});return}   // al aceptar, la pagina se recarga
 const D=window.DeviceOrientationEvent,mal=()=>{if(boton)ui.aviso('El móvil no ha dado permiso para el sensor. Arrastra con el dedo.')};
 if(D&&D.requestPermission)D.requestPermission().then(r=>r==='granted'?oye():mal(),mal);else oye();   // sin nada antes: el iPhone exige que salga directo del toque
 if(boton)setTimeout(()=>{if(oyendo&&!sensor)ui.aviso('El sensor no responde. Arrastra con el dedo.')},2500)}
function mueveTxt(){mov.textContent='';if(!tactil){mov.innerHTML='Mueve el ratón<br>Mantén pulsado';return}if(sensor){mov.innerHTML='Mueve el móvil<br>Mantén pulsado';return}if(estM==='unavailable'||estM==='espera'){mov.innerHTML='Arrastra con el dedo<br>Mantén pulsado';return}const b=document.createElement('button');b.className='m';b.style.cssText='text-align:right;text-decoration:underline;text-underline-offset:4px;min-height:44px';b.textContent='Mover con el móvil';b.onclick=()=>pideSensor(true);mov.append(b,document.createElement('br'),'o arrastra con el dedo')}
mueveTxt();const cur=$('#cur');
addEventListener('pointermove',e=>{if(e.pointerType==='mouse'){meta.x=(e.clientX/innerWidth-.5)*1.7;meta.y=(e.clientY/innerHeight-.5)*1.7;cur.style.transform=`translate(${e.clientX}px,${e.clientY}px)`;cur.classList.toggle('g',!!e.target.closest('a,button,label,[role=slider]'))}},{passive:true});
let dedo=null,espera=0;
for(const z of document.querySelectorAll('.s')){z.addEventListener('pointerdown',e=>{if(e.target.closest('a,button,label'))return;dedo={x:e.clientX,m:meta.x};espera=setTimeout(()=>{ui.pulsa=!quieto},280)});z.addEventListener('contextmenu',e=>e.preventDefault())}
addEventListener('pointermove',e=>{if(dedo&&e.pointerType!=='mouse'){const d=e.clientX-dedo.x;if(Math.abs(d)>8)clearTimeout(espera);if(!sensor)meta.x=cl(dedo.m-d/innerWidth*2.4,-1,1)}},{passive:true});
const suel=()=>{clearTimeout(espera);dedo=null;if(ui.pulsa){ui.pulsa=false;brk=.12;R.bombo=1;calle.k=1}};addEventListener('pointerup',suel);addEventListener('pointercancel',suel);
let tA=0;function escena(t){const dt=Math.min(.1,t-tA);tA=t;const f=Math.min(1,dt*9);if(!sensor&&tactil&&!dedo){meta.x=quieto?0:Math.sin(t*.5)*.45;meta.y=quieto?0:Math.cos(t*.37)*.25}
 tilt.x+=((quieto?0:meta.x)-tilt.x)*f;tilt.y+=((quieto?0:-meta.y)-tilt.y)*f;for(const o of prof){const v=o.e.parentNode===secc;if(v)o.e.style.transform=`translate(${(-tilt.x*o.p*(chico?12:26)).toFixed(1)}px,${(tilt.y*o.p*(chico?10:18)).toFixed(1)}px)`}}

// ---------- Mesa ----------
const defs={};for(const l of Object.values(MESA))for(const f of l)defs[f[0]]=f[3];
function monta(v){faders=[];fad.textContent='';
 for(const [k,n,a,d,z,src] of MESA[v]){const e=document.createElement('div');e.className='fd';e.tabIndex=0;e.setAttribute('role','slider');e.setAttribute('aria-label',n);e.setAttribute('aria-orientation','vertical');e.setAttribute('aria-valuemin',0);e.setAttribute('aria-valuemax',100);
  e.innerHTML='<div class="r"><span></span><div class="v"><span></span></div><div class="n"></div></div><output></output>';e.querySelectorAll('span').forEach(x=>x.textContent=n);fad.append(e);
  const r=e.children[0],h=r.children[1],o=e.children[1],f={k,src,niv:r.children[2],pos:0,pon(p){f.pos=p=cl(p);M[k]=a+(z-a)*p;h.style.height=p*100+'%';const t=Math.round(p*100);o.textContent=t;e.setAttribute('aria-valuenow',t)},ini:(d-a)/(z-a)};
  f.pon((M[k]-a)/(z-a));faders.push(f);
  const mueve=y=>{const b=r.getBoundingClientRect();f.pon(1-(y-b.top)/b.height)};
  e.onpointerdown=ev=>{ev.preventDefault();e.focus({preventScroll:true});e.setPointerCapture(ev.pointerId);mueve(ev.clientY);e.onpointermove=m=>mueve(m.clientY)};e.onpointerup=e.onpointercancel=()=>e.onpointermove=null;e.ondblclick=()=>f.pon(f.ini);
  e.onkeydown=ev=>{const s={ArrowUp:.05,ArrowRight:.05,ArrowDown:-.05,ArrowLeft:-.05}[ev.key];if(s){ev.preventDefault();f.pon(f.pos+s)}}}}
$('#mR').onclick=()=>{for(const f of faders)f.pon(f.ini);for(const n in on)fx(n,false)};
function fx(n,v){on[n]=v;$(`[data-fx=${n}]`).setAttribute('aria-pressed',v)}
document.querySelectorAll('[data-fx]').forEach(b=>b.onclick=()=>fx(b.dataset.fx,!on[b.dataset.fx]));
const abre=v=>{$('#mesa').classList.toggle('ab',v);$('#bM').setAttribute('aria-expanded',v);$('#bM').textContent=v?'Cerrar':'Mesa';B.classList.toggle('mab',v)};
$('#bM').onclick=()=>abre(!$('#mesa').classList.contains('ab'));
$('#tope').onclick=e=>{tope=!tope;e.currentTarget.setAttribute('aria-pressed',tope)};
function limpia(v){B.classList.toggle('limpio',v);if(v){abre(false);ui.aviso('Toca la pantalla para volver.');setTimeout(()=>addEventListener('click',()=>limpia(false),{once:true}),50)}}
$('#mV').onclick=()=>limpia(true);
addEventListener('keydown',e=>{if(e.key==='Escape'){limpia(false);abre(false)}if(e.key===' '&&e.target===B){e.preventDefault();$('#play').click()}});

// ---------- Lo que el motor le cuenta a la interfaz ----------
const vb=[...document.querySelectorAll('[data-vivo]')];let avT=0,secA=null;
const ui={pulsa:false,
 tema(n){$('#tema').textContent=n},
 aviso(t){$('#aviso').textContent=t;clearTimeout(avT);if(t)avT=setTimeout(()=>$('#aviso').textContent='',6000)},
 frenada(){if(B.classList.contains('dentro'))ui.aviso('Toca la pantalla para que arranque.')},
 sonido(){if(suena){primera=false;ui.tema(tema.n)}const b=$('#play');b.setAttribute('aria-pressed',suena);b.setAttribute('aria-label',suena?'Parar la música':'Poner música')},
 visual(v){acento=ACENTO[v];document.documentElement.style.setProperty('--a',acento);monta(v)},
 cuadro(t,ver){B.classList.toggle('fuera',!ver);if(secc&&secc!==secA){secA=secc;}
  escena(t);letras();mueveTira(t);for(const f of faders)if(f.src)f.niv.style.transform=`translateY(${100-(f.src==='bombo'?R.bombo:R.hihat)*f.pos*100}%)`;
  if(nB++%2)return;espectro();for(const e of vb){const v=e.dataset.vivo==='b'?R.bombo:R.hihat,n=Math.round(v*8);e.textContent='█'.repeat(n)+'░'.repeat(8-n)}if(nB%30===1)$('#bpm').textContent=suena?Math.round(R.bpm)+' BPM':'Sin sonido'}};
function espectro(){if(suena&&aEsp){espD=espD||new Uint8Array(aEsp.frequencyBinCount);aEsp.getByteFrequencyData(espD)}   // cinco barras en el boton de sonido
 ex.clearRect(0,0,36,24);ex.fillStyle=B.classList.contains('osc')?'#000':'#f1f7fb';[60,180,700,2600,8500].forEach((f,i)=>{const x=suena&&espD?Math.max(0,(espD[Math.round(f/(ac.sampleRate/2)*espD.length)]/255-.38+i*.03)/.5):0;ex.fillRect(i*8,24-Math.max(3,Math.min(24,x*24)),4,24)})}

// ---------- Entrada y musica ----------
let primera=true;const tE=performance.now();
function entra(){if(B.classList.contains('dentro'))return;B.classList.add('dentro');document.documentElement.classList.remove('carga');if(!(window.DeviceOrientationEvent&&DeviceOrientationEvent.requestPermission))pideSensor(false);setTimeout(()=>{$('#puerta').hidden=true},1500);tit.forEach(o=>o.ve&&abreT(o))}
$('#abre').onclick=()=>{pideSensor(estM==='prompt');desbloquea();if(!suena)toca();entra()};
const toque=e=>{if(e.type!=='keydown')desbloquea();if(!primera)return;if(suena){primera=false;return}if(e.target.closest&&e.target.closest('#play,#mia,label'))return;if(e.type==='keydown'&&(e.key===' '||e.key==='Escape'||e.key==='Tab'))return;toca()};
for(const n of['touchend','click','keydown'])addEventListener(n,toque,{passive:true});
$('#play').onclick=()=>{primera=false;suena?calla():toca()};
$('#mia').onchange=e=>{const f=e.target.files[0];if(!f)return;const t={n:f.name.replace(/\.[^.]+$/,''),src:()=>URL.createObjectURL(f)};prepara(t);suena=false;toca();e.target.value=''};
// Barra de carga: la onda de la propia cancion (dos compases). El nombre sale de sus barras segun avanza
const OL="068753689854444689954444799954444699954444689954444699954444789954444799",onda=$('#onda'),nom=tit.find(o=>o.e.closest('#puerta')),oi=[...OL].map(c=>{const i=document.createElement('i');i.style.setProperty('--h',c/9);onda.append(i);return i});
for(let i=0;i<14;i++){const c=document.createElement('i');c.style.setProperty('--d',(Math.random()*.32).toFixed(2)+'s');$('.co').append(c)}
if(!quieto)nom.c.forEach(c=>suelta(c,1e9));const libres=nom.c.map((_,i)=>i).sort(()=>Math.random()-.5);let sueltos=0,pv=0;
(function carga(){if(B.classList.contains('dentro'))return;
 const ya=performance.now()-tE,m=!!window.MUSICA_B64,lista=(!ok||!!foto('calle'))&&m,quiere=ya>9000?1:lista?Math.min(1,ya/1500):Math.min(.92,ya/4200);if((m||ya>5000)&&!via){via=true;if(ok)precarga('calle')}   // primero la musica y la foto; los videos entran cuando llegan
 pv=Math.max(pv,Math.min(quiere,pv+.05));const n=Math.floor(pv*oi.length);oi.forEach((e,i)=>{e.className=i<n?(i>=n-2&&pv<1?'y u':'y'):''});const pc=Math.round(pv*100);$('#pct').textContent=pc+' %';onda.setAttribute('aria-valuenow',pc);
 while(sueltos<libres.length&&pv>=(sueltos+1)/(libres.length+.5))sueltas.set(nom.c[libres[sueltos++]],0);
 if(pv>=1){for(const c of nom.c)sueltas.set(c,0);setTimeout(()=>{if(!quieto)nom.c.forEach(c=>suelta(c,900))},380);setTimeout(async()=>{if(!quieto&&!suena)await toca(true);if(suena)return entra();$('#puerta .f').hidden=true;$('#puerta .f').style.display='none';$('#abre').hidden=false;$('#puerta').classList.add('lista');$('#abre').focus({preventScroll:true})},620)}else setTimeout(carga,40)})();

// ---------- Contacto: tira de videos en horizontal ----------
// Un solo video con 8 clips (4x2) para que el movil no tenga que abrir ocho
const tira=$('#tira'),tx=tira.getContext('2d'),CLIP=['La calle','Vasca 1','B-boy','Playa','Body Tracking','Vasca 2','B-boy, modelo','Peces'],posT=new Image();posT.src='media/tira.jpg';let des=0,velT=0,arr=null,tT=0;
tira.onpointerdown=e=>{arr=e.clientX;velT=0;tira.setPointerCapture(e.pointerId)};tira.onpointermove=e=>{if(arr===null)return;const d=e.clientX-arr;arr=e.clientX;des-=d;velT=-d*60};tira.onpointerup=tira.onpointercancel=()=>arr=null;
function fila(im,ew,eh,orden,off,y,h,gap,d,rot){const w=h*16/9,p=w+gap,W=tira.width,n=orden.length;off=((off%(p*n))+p*n)%(p*n);
 for(let i=Math.floor(off/p);i*p-off<W;i++){const c=orden[i%n],x=i*p-off;tx.drawImage(im,c%4*ew/4+1,(c>>2)*eh/2+1,ew/4-2,eh/2-2,x,y,w,h);if(rot)tx.fillText(CLIP[c],x,y+h+15*d)}}
function mueveTira(t){const dt=Math.min(.05,t-tT);tT=t;if(!caraVe)return;const d=Math.min(devicePixelRatio||1,2),w=Math.round(tira.clientWidth*d),h=Math.round(tira.clientHeight*d);if(!w||!h)return;if(tira.width!==w||tira.height!==h){tira.width=w;tira.height=h}
 if(arr===null){velT*=Math.exp(-dt*2.2);des+=(velT+(quieto?0:34+(suena?R.bombo*150:0)))*dt}
 const c=vids.tira&&vids.tira.v;if(c&&c.paused)pon(c);const v=c&&c.readyState>=2&&c.currentTime>0,im=v?c:posT,ew=v?c.videoWidth:posT.naturalWidth,eh=v?c.videoHeight:posT.naturalHeight;tx.clearRect(0,0,w,h);if(!ew)return;
 const g=6*d,lab=24*d,u=h-lab-g;tx.fillStyle='#000';tx.font=`400 ${11.5*d}px Martian, monospace`;tx.textBaseline='middle';
 fila(im,ew,eh,[1,2,4,3,0,5,6,7],des*d,0,u*.68,g,d,true);fila(im,ew,eh,[7,0,5,2,3,6,1,4],-des*.55*d,u*.68+lab+g/2,u*.32,g,d,false)}

$('#copia').onclick=async e=>{const b=e.currentTarget;try{await navigator.clipboard.writeText($('#mail').textContent);b.textContent='Copiado'}catch(x){getSelection().selectAllChildren($('#mail'));b.textContent='Seleccionado'}setTimeout(()=>b.textContent='Copiar',2000)};

ui.visual('calle');requestAnimationFrame(pinta);
