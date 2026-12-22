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
let oyendo=false,pedido=false;function oye(){if(!oyendo){oyendo=true;addEventListener('deviceorientation',gira)}}
function pideSensor(boton){if(quieto||sensor||!tactil)return;
 if(estM!=='granted'){if(boton&&permisos)(pedido=true,permisos.request(['motion'])).then(()=>{},()=>{});return}   // al aceptar, la pagina se recarga
 const D=window.DeviceOrientationEvent,mal=()=>{if(boton)ui.aviso('El móvil no ha dado permiso para el sensor. Arrastra con el dedo.')};
 if(D&&D.requestPermission)D.requestPermission().then(r=>{pedido=true;r==='granted'?oye():mal()},mal);else oye();   // sin nada antes: el iPhone exige que salga directo del toque
 if(boton)setTimeout(()=>{if(oyendo&&!sensor)ui.aviso('El sensor no responde. Arrastra con el dedo.')},2500)}
function mueveTxt(){mov.textContent='';if(!tactil){mov.innerHTML='Mueve el ratón';return}if(sensor){mov.innerHTML='Mueve el móvil';return}if(estM==='unavailable'||estM==='espera'){mov.innerHTML='Arrastra con el dedo';return}const b=document.createElement('button');b.className='m';b.style.cssText='text-align:right;text-decoration:underline;text-underline-offset:4px;min-height:44px';b.textContent='Mover con el móvil';b.onclick=()=>pideSensor(true);mov.append(b,document.createElement('br'),'o arrastra con el dedo')}
mueveTxt();const cur=$('#cur');
addEventListener('pointermove',e=>{if(e.pointerType==='mouse'){meta.x=(e.clientX/innerWidth-.5)*1.7;meta.y=(e.clientY/innerHeight-.5)*1.7;cur.style.transform=`translate(${e.clientX}px,${e.clientY}px)`;cur.classList.toggle('g',!!e.target.closest('a,button,label,[role=slider]'))}},{passive:true});
let dedo=null;
for(const z of document.querySelectorAll('.s')){z.addEventListener('pointerdown',e=>{if(e.target.closest('a,button,label'))return;dedo={x:e.clientX,m:meta.x}});z.addEventListener('contextmenu',e=>e.preventDefault())}
addEventListener('pointermove',e=>{if(dedo&&e.pointerType!=='mouse'){const d=e.clientX-dedo.x;if(!sensor)meta.x=cl(dedo.m-d/innerWidth*2.4,-1,1)}},{passive:true});
const suel=()=>{dedo=null};addEventListener('pointerup',suel);addEventListener('pointercancel',suel);
let tA=0;function escena(t){const dt=Math.min(.1,t-tA);tA=t;const f=Math.min(1,dt*9);if(!sensor&&tactil&&!dedo){meta.x=quieto?0:Math.sin(t*.5)*.45;meta.y=quieto?0:Math.cos(t*.37)*.25}
 tilt.x+=((quieto?0:meta.x)-tilt.x)*f;tilt.y+=((quieto?0:-meta.y)-tilt.y)*f;for(const o of prof){if(act==='calle'&&o.e.parentNode===secc)o.e.style.transform=`translate(${(-tilt.x*o.p*(chico?12:26)).toFixed(1)}px,${(tilt.y*o.p*(chico?10:18)).toFixed(1)}px)`}}

// ---------- Botones ----------
$('#tope').onclick=e=>{tope=!tope;e.currentTarget.setAttribute('aria-pressed',tope)};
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
// Las mismas barras, al fondo de los botones de contacto
const btc=[...document.querySelectorAll('.bt canvas')].map(e=>({e,x:e.getContext('2d'),v:[]}));
function barrasBt(){for(const o of btc){const w=o.e.clientWidth,h=o.e.clientHeight;if(!w)continue;if(o.e.width!==w||o.e.height!==h){o.e.width=w;o.e.height=h}o.x.clearRect(0,0,w,h);o.x.fillStyle=acento;const n=Math.floor(w/9);
  for(let i=0;i<n;i++){const f=60*Math.pow(150,i/n),y=suena&&espD&&!quieto?cl((espD[Math.round(f/(ac.sampleRate/2)*espD.length)]/255-.3+.25*i/n)/.7):0;o.v[i]=Math.max(y,(o.v[i]||0)*.86);o.x.fillRect(i*9,h-Math.max(2,o.v[i]*h*.8),6,h)}}}

// ---------- Entrada y musica ----------
// Se entra solo. El sonido y el sensor los libera el navegador con el primer toque, sea donde sea
let primera=true;const tE=performance.now();
function entra(){if(B.classList.contains('dentro'))return;B.classList.add('dentro');document.documentElement.classList.remove('carga');pideSensor(false);setTimeout(()=>{$('#puerta').hidden=true},1300);tit.forEach(o=>o.ve&&abreT(o))}
const toque=e=>{if(e.type!=='keydown'){desbloquea();if(!oyendo&&!pedido)pideSensor(estM==='prompt')}if(!primera)return;if(suena){primera=false;return}if(e.target.closest&&e.target.closest('#play'))return;if(e.type==='keydown'&&(e.key===' '||e.key==='Escape'||e.key==='Tab'))return;gesto=true;toca(true)};
for(const n of['touchend','click','keydown'])addEventListener(n,toque,{passive:true});
$('#play').onclick=()=>{primera=false;suena?calla():toca()};

// ---------- Carga: la calle se enciende desde el fondo hacia ti ----------
// Una luz sale del punto de fuga y avanza por el suelo (esa es la barra) y las ventanas se encienden a su paso
const cal=$('#cal'),nom=tit.find(o=>o.e.closest('#puerta'));
const obra=(()=>{const x=cal.getContext('2d'),d=Math.min(devicePixelRatio||1,2),w=cal.width=Math.round(innerWidth*d),h=cal.height=Math.round(innerHeight*d),vert=h>w,cx=w/2,hy=h*(vert?.60:.64),f=vert?w*.62:h*.62,Z0=.8,Z1=15,S=-.34;
 let r=7;const az=()=>(r=(r*16807)%2147483647)/2147483647,X=(a,z)=>cx+a*f/z,Y=(b,z)=>hy-b*f/z;
 const cara=(c,l,z,q,b,t)=>{c.beginPath();c.moveTo(X(l,z),Y(b,z));c.lineTo(X(l,q),Y(b,q));c.lineTo(X(l,q),Y(t,q));c.lineTo(X(l,z),Y(t,z));c.closePath()};
 const base=document.createElement('canvas');base.width=w;base.height=h;const b=base.getContext('2d');b.fillStyle='#000';b.fillRect(0,0,w,h);const ven=[];
 for(const l of[-1,1]){const ed=[];for(let z=Z0*.6;z<Z1;){const q=Math.min(Z1,z*(1.18+az()*.16));ed.push([z,q,1.5+az()*2.3]);z=q}
  for(const[z,q,t]of ed.reverse()){cara(b,l,z,q,S,t);b.fillStyle='#04070b';b.fill();b.strokeStyle='rgba(156,211,250,.16)';b.lineWidth=d*.7;b.stroke();
   const n=5,al=.15;for(let i=0;i<n;i++)for(let y=S+.2;y<t-.14;y+=al){const a=z*Math.pow(q/z,(i+.18)/n),e=z*Math.pow(q/z,(i+.78)/n);if(az()<.42)continue;ven.push({l,a,e,y,t:y+al*.62,p:cl(Math.log(Z1/a)/Math.log(Z1/Z0)+(az()-.5)*.16,.02,.97),v:.25+az()*.75,on:0})}}}
 ven.sort((a,b)=>a.p-b.p);let i=0;const vivas=[];
 return{hy:hy/h,pinta(p,t){for(;i<ven.length&&ven[i].p<=p;i++){ven[i].on=t;vivas.push(ven[i])}
  x.globalCompositeOperation='source-over';x.globalAlpha=1;x.drawImage(base,0,0);
  for(const o of vivas){const u=t-o.on,k=u<.09?1:u<.15?.1:o.v*.62+.6*Math.exp(-(u-.15)*5);x.globalAlpha=Math.min(1,k)*cl(1.25-o.a/Z1*.7);x.fillStyle=u<.35?'#fff':'#9cd3fa';cara(x,o.l,o.a,o.e,o.y,o.t);x.fill()}
  x.globalAlpha=1;x.globalCompositeOperation='lighter';
  // reflejo largo en el suelo: un nucleo fino y un halo ancho que se pierde por los lados
  const zp=Z1*Math.pow(.42/Z1,p),yp=Y(S,zp);
  for(const[a,k]of[[.10,.07],[.055,.12],[.026,.26],[.009,1]]){const g=x.createLinearGradient(0,hy,0,yp+1);g.addColorStop(0,`rgba(255,255,255,${k})`);g.addColorStop(1,`rgba(156,211,250,${k*.8})`);x.fillStyle=g;x.beginPath();x.moveTo(X(-a,Z1),Y(S,Z1));x.lineTo(X(a,Z1),Y(S,Z1));x.lineTo(X(a,zp),yp);x.lineTo(X(-a,zp),yp);x.closePath();x.fill()}
  const R0=Math.max(w,h)*(.08+.34*p),q=x.createRadialGradient(cx,hy,0,cx,hy,R0);q.addColorStop(0,`rgba(255,255,255,${.35+.65*p})`);q.addColorStop(.12,`rgba(190,226,255,${.18+.42*p})`);q.addColorStop(1,'rgba(60,120,220,0)');x.fillStyle=q;x.fillRect(cx-R0,hy-R0,R0*2,R0*2);
  return{y:yp/d,s:X(.03,zp)/d}}}})();
cal.style.transformOrigin=`50% ${obra.hy*100}%`;
if(!quieto)nom.c.forEach(c=>suelta(c,1e9));const libres=nom.c.map((_,i)=>i).sort(()=>Math.random()-.5);let sueltos=0,pv=0,tC=0,fin=false;via=true;if(ok)precarga('calle');
(function carga(ms){if(B.classList.contains('dentro'))return;const t=(ms||0)/1000,dt=Math.min(.1,t-tC);tC=t;
 // Avance real: la musica, los datos del video de la calle y, al final, que el video este en marcha
 const ya=performance.now()-tE,m=!!window.MUSICA_B64,c=vids[PRE.calle[0]],baja=c&&c.rec?Math.min(1,c.rec/(c.tot||5.5e6)):0,lista=(m||ya>6000)&&(!ok||PRE.calle.every(n=>vids[n]&&vids[n].last>=0)),quiere=lista||ya>15000?1:.05+(m?.12:0)+baja*.75;
 pv=Math.min(1,Math.max(pv,Math.min(quiere,pv+dt*1.1)));const pc=Math.round(pv*100),o=obra.pinta(pv,t),e=$('#pct');e.textContent=pc;e.style.transform=`translate(${(o.s+10).toFixed(1)}px,${o.y.toFixed(1)}px) translateY(-100%)`;$('#barra').setAttribute('aria-valuenow',pc);
 while(sueltos<libres.length&&pv>=(sueltos+1)/(libres.length+.5))sueltas.set(nom.c[libres[sueltos++]],0);
 if(pv>=1&&!fin){fin=true;for(const c of nom.c)sueltas.set(c,0);if(!quieto&&!suena)toca(true);setTimeout(entra,420)}
 requestAnimationFrame(carga)})();

// ---------- Contacto ----------
let copT=0;$('#copia').onclick=async e=>{const b=e.currentTarget,l=b.querySelector('.m');try{await navigator.clipboard.writeText($('#mail').textContent);l.textContent='Copiado'}catch(x){getSelection().selectAllChildren($('#mail'));l.textContent='Selec.'}b.classList.add('ya');clearTimeout(copT);copT=setTimeout(()=>{l.textContent='Copiar';b.classList.remove('ya')},2000)};

ui.visual('calle');requestAnimationFrame(pinta);
