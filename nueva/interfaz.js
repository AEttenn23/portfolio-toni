// Interfaz: carga, sonido, movimiento y contacto. El motor esta en visual.js
const B=document.body,NOM={calle:'La calle',vasca:'Vasca 1',vasca2:'Vasca 2',paella:'Body Tracking',webi:'B-boy',loops:'Loops'},ACENTO={calle:'#8fb8ff',vasca:'#9cd3fa',vasca2:'#9cd3fa',paella:'#ffffff',webi:'#ff4a2e',loops:'#9cd3fa'};
const esp=$('#esp'),ex=esp.getContext('2d');let espD=null,acento='#9cd3fa',nB=0;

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
let oyendo=false,pedido=false,pidiendo=false;function oye(){if(!oyendo){oyendo=true;addEventListener('deviceorientation',gira)}}
function pideSensor(boton){if(quieto||sensor||!tactil||pidiendo)return;
 if(estM!=='granted'){if(boton&&permisos)(pedido=true,permisos.request(['motion'])).then(()=>{},()=>{});return}   // al aceptar, la pagina se recarga
 const D=window.DeviceOrientationEvent,mal=()=>{if(boton)ui.aviso('El móvil no ha dado permiso para el sensor. Arrastra con el dedo.')};
 if(D&&D.requestPermission){const mio=pidiendo={};D.requestPermission().then(r=>{pedido=true;r==='granted'?oye():mal()},mal).finally(()=>{if(pidiendo===mio)pidiendo=false})}else oye();   // sin nada antes: el iPhone exige que salga directo del toque
 if(boton)setTimeout(()=>{if(oyendo&&!sensor)ui.aviso('El sensor no responde. Arrastra con el dedo.')},2500)}
function mueveTxt(){mov.textContent='';if(!tactil){mov.innerHTML='Mueve el ratón';return}if(sensor){mov.innerHTML='Mueve el móvil';return}if(estM==='unavailable'||estM==='espera'){mov.innerHTML='Arrastra con el dedo';return}const b=document.createElement('button');b.className='m';b.style.cssText='text-align:right;text-decoration:underline;text-underline-offset:4px;min-height:44px';b.textContent='Mover con el móvil';b.onclick=()=>pideSensor(true);mov.append(b,document.createElement('br'),'o arrastra con el dedo')}
mueveTxt();const cur=$('#cur');
addEventListener('pointermove',e=>{if(e.pointerType==='mouse'){meta.x=(e.clientX/innerWidth-.5)*1.7;meta.y=(e.clientY/innerHeight-.5)*1.7;cur.style.transform=`translate(${e.clientX}px,${e.clientY}px)`;cur.classList.toggle('g',!!e.target.closest('a,button,label,[role=slider]'))}},{passive:true});
let dedo=null;
for(const z of document.querySelectorAll('.s')){z.addEventListener('pointerdown',e=>{if(e.target.closest('a,button,label'))return;dedo={x:e.clientX,m:meta.x}});z.addEventListener('contextmenu',e=>e.preventDefault())}
addEventListener('pointermove',e=>{if(dedo&&e.pointerType!=='mouse'){const d=e.clientX-dedo.x;if(!sensor)meta.x=cl(dedo.m-d/innerWidth*2.4,-1,1)}},{passive:true});
const suel=()=>{dedo=null};addEventListener('pointerup',suel);addEventListener('pointercancel',suel);
let tA=0;function escena(t){const dt=Math.min(.1,t-tA);tA=t;const f=Math.min(1,dt*9);if(!sensor&&tactil&&!dedo){meta.x=quieto?0:Math.sin(t*.75)*.62;meta.y=quieto?0:Math.cos(t*.55)*.32}
 tilt.x+=((quieto?0:meta.x)-tilt.x)*f;tilt.y+=((quieto?0:-meta.y)-tilt.y)*f;for(const o of prof){if(act==='calle'&&o.e.parentNode===secc)o.e.style.transform=`translate(${(-tilt.x*o.p*(chico?12:26)).toFixed(1)}px,${(tilt.y*o.p*(chico?10:18)).toFixed(1)}px)`}}

// ---------- Botones ----------
addEventListener('keydown',e=>{if(e.key===' '&&e.target===B){e.preventDefault();$('#play').click()}});

// ---------- Lo que el motor le cuenta a la interfaz ----------
const vb=[...document.querySelectorAll('[data-vivo]')];let avT=0,secA=null;
const ui={
 tema(){},
 aviso(t){$('#aviso').textContent=t;clearTimeout(avT);if(t)avT=setTimeout(()=>$('#aviso').textContent='',6000)},
 sonido(){if(suena){primera=false;ui.tema(tema.n)}const b=$('#play');b.setAttribute('aria-pressed',suena);b.setAttribute('aria-label',suena?'Parar la música':'Poner música')},
 visual(v){acento=ACENTO[v];document.documentElement.style.setProperty('--a',acento)},
 cuadro(t,cab){B.classList.toggle('fuera',cab);if(secc&&secc!==secA){secA=secc;}
  escena(t);letras();
  if(nB++%2)return;espectro();for(const e of vb){const v=e.dataset.vivo==='b'?R.bombo:R.hihat,n=Math.round(v*8);e.textContent='█'.repeat(n)+'░'.repeat(8-n)}}};
function espectro(){if(suena&&aEsp){espD=espD||new Uint8Array(aEsp.frequencyBinCount);aEsp.getByteFrequencyData(espD)}   // cinco barras en el boton de sonido
 ex.clearRect(0,0,36,24);ex.fillStyle='#f1f7fb';[60,180,700,2600,8500].forEach((f,i)=>{const x=suena&&espD?Math.max(0,(espD[Math.round(f/(ac.sampleRate/2)*espD.length)]/255-.38+i*.03)/.5):0;ex.fillRect(i*8,24-Math.max(3,Math.min(24,x*24)),4,24)});if(secc&&secc.id==='contacto')barrasBt()}
// Botones de contacto: trozos de cinta. Cada linea es una frecuencia (graves abajo) que entra a jirones por la derecha; el bombo rasga la caja y las letras
const btc=[...document.querySelectorAll('.bt')].map((bt,k)=>{const e=bt.querySelector('canvas'),o={bt,e,x:e.getContext('2d'),v:[],k,b:bt.querySelector('b'),t:[...bt.querySelectorAll('a,button')].map(q=>({q,n:0,on:false}))};
 for(const z of o.t){z.q.addEventListener('pointerenter',()=>z.on=true);for(const n of['pointerleave','pointercancel'])z.q.addEventListener(n,()=>z.on=false);z.q.addEventListener('focus',()=>z.on=z.q.matches(':focus-visible'));z.q.addEventListener('blur',()=>z.on=false)}return o});
const az=n=>{const s=Math.sin(n*12.9898)*43758.5453;return s-Math.floor(s)};
function barrasBt(){const T=performance.now()/1000,mov=!quieto,g=suena&&mov?R.bombo:0;for(const o of btc){const M=18,w=o.e.clientWidth,h=o.e.clientHeight,d=Math.min(2,devicePixelRatio||1),x=o.x;if(!w)continue;if(o.e.width!==Math.round(w*d)||o.e.height!==Math.round(h*d)){o.e.width=Math.round(w*d);o.e.height=Math.round(h*d)}
  x.setTransform(d,0,0,d,0,0);x.clearRect(0,0,w,h);const P=3,n=Math.ceil(h/P),W=w-2*M,paso=mov?Math.floor(T*12):0,golpe=mov?Math.floor(T*7)+o.k*31:0,tx=M+20+o.b.offsetWidth+16;
  for(const z of o.t){z.n+=((z.on||z.q.classList.contains('ya')?1:0)-z.n)*(mov?.34:1);z.q.classList.toggle('on',z.n>.55)}
  for(let i=0;i<n;i++){const y=i*P,u=1-i/n,f=60*Math.pow(150,u),e=suena&&espD&&mov?cl((espD[Math.round(f/(ac.sampleRate/2)*espD.length)]/255-.32+.26*u)/.62):.07+.09*az(i*3.1+Math.floor(paso/6));o.v[i]=Math.max(e,(o.v[i]||0)*.80);
   const ban=Math.floor(i/(2+Math.floor(az(golpe)*5))),rasga=az(ban*7.7+golpe)>1-.55*g?(az(ban*2.3+golpe)-.5)*74*g:0,l=M+(az(i*1.7)-.5)*9+(az(i+paso)-.5)*3+rasga,q=w-M+(az(i*2.9+4)-.5)*13+(az(i*1.3+paso)-.5)*4+rasga;
   x.fillStyle=i%2?'rgba(3,8,15,.80)':'rgba(8,16,27,.72)';x.fillRect(l,y,q-l,P);
   let p=q,c=o.v[i]*W*(.55+.55*az(i*5.3+paso*.37)),s=i*13.7+paso*1.9;while(c>0){const a=5+az(s)*az(s+1)*90,k=az(s+2);p-=a;c-=a;if(p<l)break;x.globalAlpha=(p<tx?.20:.92)*(.55+.45*az(s+3));x.fillStyle=k>.93?'#fff':k>.42?'#a3c0d4':k>.16?'#50647a':'#1f4a9c';x.fillRect(p,y,a,P-.6);const v=2+az(s+4)*13;p-=v;c-=v;s+=7.3}x.globalAlpha=1;
   // al pasar o tocar, la senal se llena linea a linea
   for(const z of o.t)if(z.n>.02&&az(i*9.1)<z.n*1.15){const a=M+z.q.offsetLeft,b=a+z.q.offsetWidth,ex=o.t.length>1;x.fillStyle=i%2?'#a3c0d4':'#bcd5e6';const A=a<=M+1?l:a+(az(i*3.3+paso)-.5)*8,B=b>=w-M-1?q:b+(az(i*3.3+paso)-.5)*8+(ex?0:0);x.fillRect(A,y,(B-A)*Math.min(1,z.n*1.2),P)}}
  // las letras se parten con el bombo
  const E=o.b.style,rr=g>.30;E.setProperty('--r',rr?1:0);if(rr&&o.g!==golpe){o.g=golpe;const a=az(golpe+.3)*62,b=az(golpe+.9)*62,q=()=>((az(golpe+Math.random())-.5)*34*g).toFixed(1)+'px';E.setProperty('--a1',a.toFixed(0)+'%');E.setProperty('--a2',(100-a-14-az(golpe)*14).toFixed(0)+'%');E.setProperty('--b1',b.toFixed(0)+'%');E.setProperty('--b2',(100-b-12-az(golpe+2)*14).toFixed(0)+'%');E.setProperty('--ax',q());E.setProperty('--bx',q())}}}

// ---------- Entrada y musica ----------
// Se entra solo. El sonido y el sensor los libera el navegador con el primer toque, sea donde sea
let primera=true;const tE=performance.now();
function entra(){if(B.classList.contains('dentro'))return;B.classList.add('dentro');document.documentElement.classList.remove('carga');if(!oyendo)pideSensor(false);if(ok)precargaTodo();setTimeout(()=>{$('#puerta').hidden=true},1300);tit.forEach(o=>o.ve&&abreT(o))}
const toque=e=>{$('#toca').hidden=true;if(e.type!=='keydown'){desbloquea();if(!oyendo&&!pedido)pideSensor(estM==='prompt')}if(!primera)return;if(suena){primera=false;return}if(e.target.closest&&e.target.closest('#play'))return;if(e.type==='keydown'&&(e.key===' '||e.key==='Escape'||e.key==='Tab'))return;gesto=true;toca(true)};
for(const n of['touchend','click','keydown'])addEventListener(n,toque,{passive:true});
$('#play').onclick=()=>{primera=false;suena?calla():toca()};

// ---------- Carga: la calle se monta con particulas (carga.js) y se convierte en el visual ----------
const nom=tit.find(o=>o.e.closest('#puerta'));retenida=ok&&!quieto;if(!retenida)$('#puerta').classList.add('simple');   // sin WebGL o con movimiento reducido, nombre y numero van en texto normal
if(!quieto)nom.c.forEach(c=>suelta(c,1e9));const libres=nom.c.map((_,i)=>i).sort(()=>Math.random()-.5);let sueltos=0,pv=0,tC=0,fin=false,finT=0,nube=false;via=true;obra.trae().finally(()=>{nube=true;if(ok)precarga('calle')});
// Sin permiso de por medio (Android) el sensor va desde el principio. En iPhone hace falta un toque: se pide durante la carga y se espera a la respuesta antes de entrar
if(tactil&&!quieto){if(estM==='granted')pideSensor(false);$('#toca').hidden=false}
(function carga(ms){const t=(ms||0)/1000,dt=Math.min(.1,Math.max(0,t-tC));tC=t;
 if(B.classList.contains('dentro')){obra.rev=Math.min(1,obra.rev+dt/1.0);if(obra.rev<1&&obra.viva)requestAnimationFrame(carga);else obra.suelta();return}
 if(obra.lista&&obra.pintada)$('#puerta').style.background='none';
 // Avance real: la nube, la musica, los datos del video de la calle y, al final, que el video tenga imagen
 const ya=performance.now()-tE,m=!!window.MUSICA_B64,c=vids[PRE.calle[0]],baja=c&&c.rec?Math.min(1,c.rec/(c.tot||5.5e6)):0,lista=(m||ya>6000)&&(!ok||PRE.calle.every(n=>vids[n]&&vids[n].last>=0)),quiere=lista||ya>15000?1:.10+(m?.10:0)+baja*.72;
 if(nube||obra.lista||ya>5000)pv=Math.min(1,Math.max(pv,Math.min(quiere,pv+dt*(obra.lista?.30:1.1))));obra.P=pv;const pc=Math.round(pv*100),e=$('#pct');e.textContent=pc;$('#barra').setAttribute('aria-valuenow',pc);
 while(sueltos<libres.length&&pv>=(sueltos+1)/(libres.length+.5))sueltas.set(nom.c[libres[sueltos++]],0);
 if(pv>=1&&!fin){fin=true;for(const c of nom.c)sueltas.set(c,0);if(!quieto&&!suena)toca(true);retenida=false;finT=ya}
 // La calle ya esta corriendo cuando se abre: se espera a que el video avance de verdad
 if(fin){const v=ok&&c&&c.v,corre=!v||v.currentTime>.12||v.frenado;if((corre||ya-finT>1500)&&(!pidiendo||ya-finT>20000))entra()}
 requestAnimationFrame(carga)})();

// ---------- Contacto ----------
let copT=0;$('#copia').onclick=async e=>{const b=e.currentTarget,l=b.querySelector('.m');try{await navigator.clipboard.writeText($('#mail').textContent);l.textContent='Copiado'}catch(x){getSelection().selectAllChildren($('#mail'));l.textContent='Selec.'}b.classList.add('ya');clearTimeout(copT);copT=setTimeout(()=>{l.textContent='Copiar';b.classList.remove('ya')},2000)};

ui.visual('calle');requestAnimationFrame(pinta);
