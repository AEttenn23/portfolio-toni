// Contacto: se baja por el baño hasta el váter. La cámara va con el scroll; abajo las bolsas salen solas del agua y, al llegar arriba, pasan a ser las de verdad (polvo.js).
// Los cuadros están renderizados en Blender: media/bano/v_NN.webp (móvil) y h_NN.webp (ordenador). El 44 es el final de la bajada; del 44 al 95 salen las bolsas
const bajada=(()=>{const s=document.querySelector('#contacto'),c=s.querySelector('#bano'),x=c.getContext('2d',{alpha:false}),h=s.querySelector('.ht'),pl=s.querySelector('.plato'),BAJ=44,FIN=88,CPS=62;
 // 235 cuadros: 3 por cada paso de la bajada (0 a 44) y 2 por cada paso de las bolsas (44 a 95). En ordenador todavía no hay: fondo quieto
 const CUADROS={v:235,h:0},idx=n=>Math.round(n<=BAJ?n*3:132+(n-BAJ)*2);
 let hay=new Set,bit=new Map,yendo=new Set,N=0,modo='',fr=0,e=BAJ,ant=0,pide=false,ult=-1,antI=0,sen=1,obrero=null;const o={p:0,vivo:false,desde:0,carga,pinta,salta};
 const forma=()=>innerWidth>innerHeight?'h':'v';
 // Descarga y descompresion van en un hilo aparte (worker): la pagina no se para. Si el navegador no deja, hace lo mismo aqui
 function nucleo(manda){const blo=[];return async m=>{if(m.pide!==undefined){try{const x=await createImageBitmap(blo[m.pide]);manda({i:m.pide,x},[x])}catch(_){manda({i:m.pide})}return}
   for(let z=0;z<4;z++)try{const r=await fetch(m.url);if(!r.ok)throw 0;const l=r.body.getReader();let b=new Uint8Array(0),ix=null,k=0;
    for(;;){const{done,value}=await l.read();if(value){const n=new Uint8Array(b.length+value.length);n.set(b);n.set(value,b.length);b=n}
     if(!ix&&b.length>4){const n=new DataView(b.buffer,b.byteOffset).getUint32(0,true);if(b.length>=4+n){ix=JSON.parse(new TextDecoder().decode(b.subarray(4,4+n)));b=b.slice(4+n)}}
     let q=0;while(ix&&k<ix.length&&b.length-q>=ix[k][1]){const[i,n]=ix[k++];if(!blo[i]){blo[i]=new Blob([b.slice(q,q+n)],{type:'image/webp'});manda({hay:i})}q+=n}if(q)b=b.slice(q);if(done)break}
    if(ix&&k>=ix.length)return}catch(_){await new Promise(r=>setTimeout(r,800*(z+1)))}}}
 function contrata(url,mio){const llega=d=>{if(modo!==mio){d.x&&d.x.close&&d.x.close();return}if(d.hay!==undefined){hay.add(d.hay);return}yendo.delete(d.i);if(!d.x)return;if(Math.abs(d.i-antI)>34)d.x.close&&d.x.close();else bit.set(d.i,d.x)};
  const aqui=()=>{const n=nucleo(llega);obrero=n;n({url})};
  try{const w=new Worker(URL.createObjectURL(new Blob([`const f=(${nucleo})((m,t)=>postMessage(m,t||[]));onmessage=e=>f(e.data)`],{type:'text/javascript'})));let vale=false;w.onmessage=e=>{vale=true;llega(e.data)};w.onerror=()=>{if(!vale){w.terminate();aqui()}};obrero=m=>w.postMessage(m);w.postMessage({url})}catch(_){aqui()}}
 function carga(){pide=true;pon();for(const q of s.querySelectorAll('.bt img'))q.loading='eager'}
 function pon(){if(!pide||modo===forma())return;modo=forma();const mio=modo;N=CUADROS[mio];for(const b of bit.values())b.close&&b.close();bit.clear();yendo.clear();hay.clear();ult=-1;c.width=mio==='h'?768:432;c.height=mio==='h'?432:864;
  s.classList.toggle('fijo',!N);pl.src=N?`media/bajada/${mio}_fondo.webp`:'media/asfalto_h.webp';if(N)contrata(new URL(`media/bajada/${mio}.bin`,location.href.split('#')[0]).href,mio);ajusta()}
 // Solo se descomprimen los de alrededor, y por delante de donde va: asi pintar es instantaneo y no se llena la memoria
 function prepara(i){const de=i-(sen>0?6:20),a=i+(sen>0?20:6);for(const[k,b]of bit)if(k<de-6||k>a+6){b.close&&b.close();bit.delete(k)}
  for(let d=0;d<=20&&yendo.size<5;d++)for(const k of[i+d*sen,i-d*sen]){if(k<de||k>a||!hay.has(k)||bit.has(k)||yendo.has(k)||yendo.size>=5)continue;yendo.add(k);obrero({pide:k})}}
 // Pasada la mitad de la bajada ya va solo: termina de acercarse, salen las bolsas y la pagina se coloca al final. Si se sube, se suelta
 let v0=false,auto=false,yA=0,tope=0,tM=0,tR=0,dedos=0;addEventListener('touchstart',v=>{dedos=v.touches.length},{passive:true});for(const n of['touchend','touchcancel'])addEventListener(n,v=>{dedos=v.touches.length;tM=ant},{passive:true});
 function solo(t,p,y){if(Math.abs(y-yA)>.5){tM=t;if(y>yA){tope=y;if(p>.38)auto=true}else if(tope-y>30&&p<.94)auto=false;yA=y}
  if(auto&&p<.995&&!dedos&&t-tM>.09&&t-tR>.6){tR=t;scrollTo({top:document.documentElement.scrollHeight,behavior:quieto?'auto':'smooth'})}}
 function salta(){auto=true;fr=BAJ;e=FIN}   // al recargar estando abajo: directamente con las bolsas fuera
 // Texto: cada línea llena el ancho y el bloque acaba justo encima de la bolsa del correo. Para cambiar la frase basta con tocar el h2 del index
 function ajusta(){const l=[...h.children],hor=forma()==='h',W=innerWidth,vh=s.querySelector('.pega').clientHeight,g=parseFloat(getComputedStyle(h).left)||18,an=hor?W*.5:W-g*2,box=s.querySelector('.esc').getBoundingClientRect(),pt=s.querySelector('.pega').getBoundingClientRect().top;
  if(!l.length||!W)return;const m=l.map(n=>{n.style.fontSize='100px';return n.firstElementChild.getBoundingClientRect().width||n.firstElementChild.offsetWidth}),mx=Math.max(...m),ref=100*an/mx,tam=m.map(w=>w>mx*.62?100*an/w:0),base=Math.min(...tam.filter(Boolean));
  const T=tam.map(t=>t||base),alto=T.reduce((a,b)=>a+b*.90,0),sup=hor?vh*.16:66+(parseFloat(getComputedStyle(h).getPropertyValue('--sa'))||0),inf=hor?vh*.86:box.top-pt+box.height*.468-6,k=Math.min(1,(inf-sup)/alto);
  l.forEach((n,i)=>n.style.fontSize=(T[i]*k).toFixed(1)+'px');h.style.top=(hor?(vh-alto*k)/2:inf-alto*k)+'px'}
 function pinta(t){const dt=Math.min(.1,Math.max(0,t-ant));ant=t;const r=s.getBoundingClientRect(),vh=innerHeight;if(r.top>vh*1.2||r.bottom<0||!pide)return;if(modo!==forma())pon();const fijo=!N;
  const re=r.height-vh,p=o.p=re<20?1:Math.min(1,Math.max(0,-r.top/re));if(re>20)solo(t,p,-r.top);const me=auto?BAJ:Math.min(1,p/.90)*BAJ;
  fr+=quieto?me-fr:Math.max(-dt*70,Math.min(dt*62,(me-fr)*(1-Math.exp(-dt*15))));if(Math.abs(me-fr)<.05)fr=me;
  if(fijo||(auto||p>.90)&&fr>BAJ-4&&(e>BAJ||hay.size>12))e=quieto||fijo?FIN:Math.min(FIN,e+dt*CPS);else e=Math.max(BAJ,e-dt*CPS*3);
  s.classList.toggle('texto',e>BAJ+1);s.classList.toggle('toca',e>BAJ+18);o.previo=e>BAJ&&!v0;v0=e>BAJ;const v=e>=FIN;if(v!==o.vivo){o.vivo=v;o.desde=t;s.classList.toggle('vivo',v)}
  if(!N||v&&t-o.desde>.6)return;const i=idx(e>BAJ+.01?e:fr);if(i!==antI){sen=i>antI?1:-1;antI=i}prepara(i);
  let k=-1,d=1e9;for(const q of bit.keys()){const z=Math.abs(q-i);if(z<d){d=z;k=q}}if(k<0||k===ult)return;ult=k;x.drawImage(bit.get(k),0,0,c.width,c.height)}
 addEventListener('resize',()=>{if(pide){pon();ajusta()}});document.fonts&&document.fonts.ready.then(()=>pide&&ajusta());
 if(quieto)s.classList.add('quieto');return o})();
