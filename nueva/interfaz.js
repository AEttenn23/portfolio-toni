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
const D_pide=!!(window.DeviceOrientationEvent&&DeviceOrientationEvent.requestPermission);function gira(e){if(e.gamma===null||e.beta===null)return;const a=(screen.orientation&&screen.orientation.angle)||0;let x=e.gamma,y=e.beta;if(a===90){x=e.beta;y=-e.gamma}else if(a===270){x=-e.beta;y=e.gamma}
 if(!cero){cero={x,y};}if(!sensor){sensor=true;mueveTxt();if(D_pide)ui.aviso('Movimiento activado: inclina el móvil')}cero.x+=(x-cero.x)*.0006;cero.y+=(y-cero.y)*.0015;meta.x=cl((x-cero.x)/15,-1,1);meta.y=cl((y-cero.y)/15,-1,1)}
// Permiso del sensor. En la web propia lo pide el iPhone; en claude.ai hay que pedirselo antes a la pagina, y en la app de Claude no existe
let estM=window.claude&&claude.use?'espera':'granted',permisos=null;
if(estM==='espera')(async()=>{try{permisos=await claude.use('permissions');estM=permisos?await permisos.state('motion'):'unavailable'}catch(e){estM='unavailable'}if(estM==='granted'&&B.classList.contains('dentro')&&!(window.DeviceOrientationEvent&&DeviceOrientationEvent.requestPermission))oye();mueveTxt()})();
let oyendo=false,pedido=false,pidiendo=false,espera_=false;function oye(){if(!oyendo){oyendo=true;addEventListener('deviceorientation',gira)}}
function pideSensor(boton){if(quieto||sensor||!tactil||pidiendo)return;
 if(estM!=='granted'){if(boton&&permisos)(pedido=true,permisos.request(['motion'])).then(()=>{},()=>{});return}   // al aceptar, la pagina se recarga
 const D=window.DeviceOrientationEvent,mal=()=>{if(boton)ui.aviso('El móvil no ha dado permiso para el sensor. Arrastra con el dedo.')};
 if(D&&D.requestPermission){const mio=pidiendo={};D.requestPermission().then(r=>{pedido=true;r==='granted'?oye():mal();faltaMov=false;if(faltaSon&&!suena)abrePide();else cierraPide()},()=>{mal();if(!boton&&!pedido&&!sessionStorageNo()){faltaMov=true;abrePide()}}).finally(()=>{if(pidiendo===mio)pidiendo=false;retoma();setTimeout(retoma,600)})}else oye();   // sin nada antes: el iPhone exige que salga directo del toque
 if(boton)setTimeout(()=>{if(oyendo&&!sensor)ui.aviso('El sensor no responde. Arrastra con el dedo.')},2500)}
// Como en la web de referencia: si el iPhone necesita permiso, se pide con un boton claro durante la carga y no se entra hasta contestar. Si ya estaba dado, no sale
let faltaMov=false,faltaSon=false;   // que hay que pedir: permiso de movimiento (iPhone) y sonido (casi todos los navegadores)
const abrePide=()=>{if(!faltaMov&&!faltaSon||B.classList.contains('dentro'))return;espera_=true;$('#si').innerHTML=faltaMov?'Entrar con sonido<br>y movimiento':'Entrar con sonido';$('#no').textContent=faltaMov?'Entrar sin movimiento':'Entrar en silencio';$('#pide').hidden=false;$('#toca').hidden=true},cierraPide=()=>{espera_=false;$('#pide').hidden=true};
function sessionStorageNo(){try{return sessionStorage.getItem('sinMover')}catch(e){return null}}
function mueveTxt(){mov.textContent='';if(!tactil){mov.innerHTML='Mueve el ratón';return}if(sensor){mov.innerHTML='Mueve el móvil';return}if(estM==='unavailable'||estM==='espera'){mov.innerHTML='Arrastra con el dedo';return}const b=document.createElement('button');b.className='m';b.style.cssText='text-align:right;text-decoration:underline;text-underline-offset:4px;min-height:44px';const pide=window.DeviceOrientationEvent&&DeviceOrientationEvent.requestPermission;b.textContent=pide?'Activar movimiento':'Mover con el móvil';b.onclick=()=>pideSensor(true);mov.append(b,document.createElement('br'),'o arrastra con el dedo')}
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
// Botones de contacto: pintadas de spray. La mancha se genera una vez (3 versiones) y cambia con cada bombo; chorretea con el bombo y salpica con el hi-hat
const az=n=>{const s=Math.sin(n*12.9898)*43758.5453;return s-Math.floor(s)};
const btc=[...document.querySelectorAll('.bt')].map((bt,k)=>{const e=bt.querySelector('canvas'),a=bt.querySelector('a'),o={e,x:e.getContext('2d'),k,b:bt.querySelector('b'),n:0,on:false,man:null,gotas:[],pun:[],ver:0,gA:0,hA:0,t:0};
 const chof=()=>{o.on=true;if(!quieto)salpica(o,26)},fuera=()=>o.on=false;a.addEventListener('pointerenter',chof);for(const n of['pointerleave','pointercancel','blur'])a.addEventListener(n,fuera);a.addEventListener('focus',()=>{if(a.matches(':focus-visible'))chof()});return o});
function salpica(o,n){const r=o.r;if(!r)return;for(let i=0;i<n&&o.pun.length<150;i++){const a=Math.random()*6.283,d=.86+Math.random()**2*.42;o.pun.push({x:r.x+r.w/2+Math.cos(a)*r.w/2*Math.min(1.04,d),y:r.y+r.h/2+Math.sin(a)*r.h/2*d*1.15,r:.5+Math.random()**4*3.4,v:1})}}
// Boquilla ancha: centro tapado y borde que se deshace en grano
function mancha(w,h,r,s,color){const c=document.createElement('canvas'),d=1.5;c.width=Math.round(w*d);c.height=Math.round(h*d);const x=c.getContext('2d'),I=x.createImageData(c.width,c.height),D=I.data,P=[],n=3,R=r.h*.205;
 for(let i=0;i<n;i++)P.push({y:r.y+r.h*(.22+.56*i/(n-1))+(az(s+i)-.5)*5,a:r.x+R*.7+az(s*2+i*3)*r.w*.055,b:r.x+r.w-R*.7-az(s*3+i*5)*r.w*.075,m:(az(s*5+i)-.5)*r.h*.12,f:.012+az(s+i*7)*.016,q:az(s*7+i)*6});
 let k=0;for(let j=0;j<c.height;j++)for(let i=0;i<c.width;i++,k+=4){const X=i/d,Y=j/d;let q=99;for(const p of P){const u=X<p.a?p.a:X>p.b?p.b:X,yy=p.y+Math.sin(u*p.f*2+p.q)*3+p.m*((u-p.a)/(p.b-p.a)-.5),e=Math.hypot(X-u,Y-yy);if(e<q)q=e}
  const z=q-R,g=Math.random();let a=z<0?.93+.07*g:0;if(z>=0){const den=Math.exp(-z*z/62)*.95+.045*Math.exp(-z/15);a=g<den?.45+.55*Math.random():0}
  if(a){const l=Math.min(1,Math.max(0,-z/R))*13+(g-.5)*9;D[k]=color[0]+l;D[k+1]=color[1]+l*.8;D[k+2]=color[2]+l*.6;D[k+3]=a*255}}
 x.putImageData(I,0,0);return c}
function barrasBt(){const T=performance.now()/1000,mov=!quieto,g=suena&&mov?R.bombo:0,ht=suena&&mov?R.hihat:0;for(const o of btc){const w=o.e.clientWidth,h=o.e.clientHeight,d=Math.min(2,devicePixelRatio||1),x=o.x;if(!w)continue;const dt=Math.min(.1,T-o.t);o.t=T;
  if(!o.man||o.w!==w||o.h!==h){o.w=w;o.h=h;o.e.width=Math.round(w*d);o.e.height=Math.round(h*d);o.r={x:18,y:30,w:w-36,h:o.b.offsetHeight};const r=o.r;o.man=[1,2,3].map(i=>mancha(w,h,r,i*17+o.k*5,[163,192,212]));o.som=mancha(w,h,r,17+o.k*5,[24,62,140]);
   o.gotas=[];const n=Math.round(6+w/90);for(let i=0;i<n;i++){const a=az(i*3.7+o.k*11);o.gotas.push({x:r.x+r.w*(.06+.88*a),w:1.2+az(i*7.3+o.k)**2*3.6,m:7+az(i*5.1+o.k*3)**1.8*(h-r.y-r.h-12),l:0})}for(const q of o.gotas)q.l=q.m*(.25+.5*az(q.x))}
  const r=o.r,golpe=g>.85&&o.gA<=.85;o.gA=g;if(golpe){o.ver=(o.ver+1)%3;for(const q of o.gotas)if(Math.random()>.35)q.l+=2+Math.random()*9}if(ht>.7&&o.hA<=.7)salpica(o,9);o.hA=ht;o.n+=((o.on?1:0)-o.n)*(mov?.28:1);
  x.setTransform(d,0,0,d,0,0);x.clearRect(0,0,w,h);const cx=w/2,cy=r.y+r.h/2,pon=(c,X,Y,e)=>x.drawImage(c,cx-cx*e+X,cy-cy*e+Y,w*e,h*e);
  pon(o.som,5+g*5,5+g*4,1);pon(o.man[o.ver],0,0,1+g*.022+o.n*.03);if(o.n>.02){x.globalCompositeOperation='source-atop';x.globalAlpha=o.n*.75;x.fillStyle='#f4f9fc';x.fillRect(0,0,w,h);x.globalAlpha=1;x.globalCompositeOperation='source-over'}
  const co=o.n>.5?'#e6f0f6':'#a3c0d4';x.fillStyle=x.strokeStyle=co;x.lineCap='round';const y0=r.y+r.h*.86;
  for(const q of o.gotas){if(q.l>q.m)q.l=q.m;else if(suena&&mov)q.l=Math.max(q.m*.2,q.l-dt*2.2);x.lineWidth=q.w;x.beginPath();x.moveTo(q.x,y0);x.lineTo(q.x,y0+r.h*.14+q.l);x.stroke();x.beginPath();x.ellipse(q.x,y0+r.h*.14+q.l,q.w*.72,q.w*1.05,0,0,7);x.fill()}
  o.pun=o.pun.filter(p=>(p.v-=dt*2.4)>0);for(const p of o.pun){x.globalAlpha=Math.min(1,p.v*2.2);x.beginPath();x.arc(p.x,p.y,p.r,0,7);x.fill()}x.globalAlpha=1;
  o.b.style.transform=mov?`rotate(${((o.k?1:-1)*1.6+(suena?(az(o.ver+o.k*4)-.5)*2.2*g:0)).toFixed(2)}deg) scale(${(1+g*.045+o.n*.04).toFixed(3)})`:'rotate(-1.5deg)'}}

// ---------- Entrada y musica ----------
// Se entra solo. El sonido y el sensor los libera el navegador con el primer toque, sea donde sea
let primera=true;const tE=performance.now();
function entra(){if(B.classList.contains('dentro'))return;B.classList.add('dentro');document.documentElement.classList.remove('carga');if(!oyendo&&!pedido)pideSensor(false);setTimeout(()=>{$('#puerta').hidden=true},1300);tit.forEach(o=>o.ve&&abreT(o))}
// Un toque da para todo si va en este orden: primero la musica (el permiso del sensor gasta el toque en Safari), luego el permiso, y los videos solo si estaban frenados.
// El permiso salta con el primer toque si es durante la carga o en la portada; despues, solo al pulsar "Mover con el movil"
// Ojo: Safari no manda "click" al tocar el fondo, asi que un toque limpio se reconoce por touchend sin haber deslizado; vale cualquiera, no solo el primero
let ini=null;addEventListener('touchstart',e=>{const q=e.changedTouches[0];ini={x:q.clientX,y:q.clientY}},{passive:true});
const limpio=e=>{if(e.type==='click')return true;const q=e.changedTouches&&e.changedTouches[0];return!!(q&&ini&&Math.hypot(q.clientX-ini.x,q.clientY-ini.y)<14)};
const toque=e=>{if(e.target.closest&&e.target.closest('#pide'))return;   // esos dos botones van por su cuenta, con click, que es lo que Safari acepta siempre
 $('#toca').hidden=true;const tecla=e.type==='keydown',play=e.target.closest&&e.target.closest('#play');
 if(primera&&!suena&&!play&&!(tecla&&(e.key===' '||e.key==='Escape'||e.key==='Tab'))){gesto=true;toca('toque').then(()=>{if(suena){faltaSon=false;if(!faltaMov&&espera_)cierraPide()}})}else if(suena){primera=false;retoma()}
 if(!tecla){if(!oyendo&&!pedido&&(!B.classList.contains('dentro')||limpio(e)&&scrollY<innerHeight*.6&&!(e.target.closest&&e.target.closest('a,button'))))pideSensor(estM==='prompt');desbloquea()}};
for(const n of['touchend','click','keydown'])addEventListener(n,toque,{passive:true});
$('#si').onclick=()=>{gesto=true;const m=faltaMov,p=suena?0:toca('toque');faltaSon=false;if(m)pideSensor(true);desbloquea();if(!m)Promise.resolve(p).finally(cierraPide)};
$('#no').onclick=()=>{gesto=true;if(faltaMov){pedido=true;faltaMov=false;try{sessionStorage.setItem('sinMover','1')}catch(e){}if(!suena)toca('toque')}else primera=false;faltaSon=false;desbloquea();cierraPide()};
// Se prueba con un silencio de una decima si el navegador deja sonar sin tocar. Si no deja, sale el boton; si deja, se entra directamente con musica
if(!quieto)(async()=>{const n=800,d=new DataView(new ArrayBuffer(44+n));'RIFF'.split('').forEach((c,k)=>d.setUint8(k,c.charCodeAt(0)));d.setUint32(4,36+n,true);'WAVEfmt '.split('').forEach((c,k)=>d.setUint8(8+k,c.charCodeAt(0)));d.setUint32(16,16,true);d.setUint16(20,1,true);d.setUint16(22,1,true);d.setUint32(24,8000,true);d.setUint32(28,8000,true);d.setUint16(32,1,true);d.setUint16(34,8,true);'data'.split('').forEach((c,k)=>d.setUint8(36+k,c.charCodeAt(0)));d.setUint32(40,n,true);for(let k=0;k<n;k++)d.setUint8(44+k,128);
 const u=URL.createObjectURL(new Blob([d.buffer],{type:'audio/wav'})),a=new Audio(u);try{await a.play()}catch(e){if(e.name==='NotAllowedError'&&!suena){faltaSon=true;abrePide()}}})();
$('#play').onclick=()=>{primera=false;suena?calla():toca()};

// ---------- Carga: la calle se monta con particulas (carga.js) y se convierte en el visual ----------
const nom=tit.find(o=>o.e.closest('#puerta'));retenida=ok&&!quieto;if(!retenida)$('#puerta').classList.add('simple');   // sin WebGL o con movimiento reducido, nombre y numero van en texto normal
if(!quieto)nom.c.forEach(c=>suelta(c,1e9));const libres=nom.c.map((_,i)=>i).sort(()=>Math.random()-.5);let sueltos=0,pv=0,tC=0,fin=false,finT=0,nube=false;via=true;obra.trae().finally(()=>{nube=true});if(ok)cargaTodo();bajaCancion();
// Sin permiso de por medio (Android) el sensor va desde el principio. En iPhone hace falta un toque: se pide durante la carga y se espera a la respuesta antes de entrar
if(tactil&&!quieto){if(estM==='granted')pideSensor(false);}
const tope_=chico?8000:12000;   // si la red falla, se entra igual con la foto
(function carga(ms){const t=(ms||0)/1000,dt=Math.min(.5,Math.max(0,t-tC));tC=t;
 if(B.classList.contains('dentro')){obra.rev=Math.min(1,obra.rev+dt/1.0);if(obra.rev<1&&obra.viva)requestAnimationFrame(carga);else obra.suelta();return}
 if(obra.lista&&obra.pintada)$('#puerta').style.background='none';
 // Avance real: la nube, la musica, los datos del video de la calle y, al final, que el video tenga imagen
 const ya=performance.now()-tE,c=vids[PRE.calle[0]],calleOk=(!ok||ya>tope_||PRE.calle.every(n=>vids[n]&&vids[n].last>=0)),lista=calleOk&&(!ok||TODO.hecho>0||ya>tope_),quiere=lista||ya>tope_+1000?1:.1+avanceCalle()*.82;   // se entra con la calle lista; el resto baja por detras
 if(nube||obra.lista||ya>2500)pv=Math.min(1,Math.max(pv,Math.min(quiere,pv+dt*(obra.lista?.85:1.6))));obra.P=pv;const pc=Math.round(pv*100),e=$('#pct');e.textContent=pc;$('#barra').setAttribute('aria-valuenow',pc);
 while(sueltos<libres.length&&pv>=(sueltos+1)/(libres.length+.5))sueltas.set(nom.c[libres[sueltos++]],0);
 if(pv>=1&&!fin){fin=true;for(const c of nom.c)sueltas.set(c,0);if(!quieto&&!suena)toca(true);retenida=false;finT=ya}
 // La calle ya esta corriendo cuando se abre: se espera a que el video avance de verdad
 if(fin){const v=ok&&c&&c.v,corre=!v||v.currentTime>.12||v.frenado;if((corre||ya-finT>600)&&!espera_&&(!pidiendo||ya-finT>20000))entra()}
 requestAnimationFrame(carga)})();

// ---------- Contacto ----------
let copT=0;$('#copia').onclick=async e=>{const b=e.currentTarget,l=b.querySelector('.m');try{await navigator.clipboard.writeText($('#mail').textContent);l.textContent='Copiado'}catch(x){getSelection().selectAllChildren($('#mail'));l.textContent='Selec.'}b.classList.add('ya');clearTimeout(copT);copT=setTimeout(()=>{l.textContent='Copiar';b.classList.remove('ya')},2000)};

ui.visual('calle');requestAnimationFrame(pinta);

// ---------- roturoto.es/nueva/?datos : numeros para saber que le pasa a un movil concreto ----------
if(/[?&]datos/.test(location.search)){const d=document.createElement('pre');d.style.cssText='position:fixed;z-index:99;left:8px;top:calc(56px + env(safe-area-inset-top,0px));margin:0;padding:8px;background:rgba(0,0,0,.8);color:#7dff9b;font:11px/1.35 monospace;white-space:pre-wrap;max-width:88vw;pointer-events:none';document.body.append(d);
 let a=performance.now(),l=[],ev=0,sb=0,te=0;addEventListener('deviceorientation',()=>ev++);new MutationObserver(()=>{if(!te&&B.classList.contains('dentro'))te=Math.round(performance.now())}).observe(B,{attributes:true});
 const z=()=>{const n=performance.now();l.push(n-a);a=n;requestAnimationFrame(z)};requestAnimationFrame(z);
 setInterval(()=>{if(!l.length)return;const q=l.sort((x,y)=>x-y),o=vids[PRE.calle[0]]||{},w=o.v||{},g=ok&&gl.getExtension('WEBGL_debug_renderer_info');
  d.textContent=[`cuadros/s ${Math.round(1000*q.length/q.reduce((x,y)=>x+y,0))}  normal ${q[q.length>>1].toFixed(0)} ms  peor ${q[q.length-1].toFixed(0)} ms`,`calidad ${niv} (${escC}) ${fijo?'fija':''}  pantalla ${W}x${H}`,`video ${o.x?o.x.w+'x'+o.x.h:'-'}  ${(o.sub||0)-sb}/s  vel ${(w.playbackRate||0).toFixed(2)}  ${w.frenado?'FRENADO':''}`,`entra ${te} ms  visuales ${TODO.hecho}/${TODO.total}${TODO.listos?' listos':''}`,`sensor ${sensor?'SI':oyendo?'esperando':'no'}  ${ev}/s  sonido ${suena?ac&&ac.state:'no'}`,g?gl.getParameter(g.UNMASKED_RENDERER_WEBGL).slice(0,60):'',navigator.userAgent.replace(/^.*?\(/,'(').slice(0,150)].join('\n');l=[];ev=0;sb=o.sub||0},1000)}
