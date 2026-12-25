// Contacto: se baja por el baño hasta el váter. La cámara va con el scroll; abajo las bolsas salen solas del agua y, al llegar arriba, pasan a ser las de verdad (polvo.js).
// Los cuadros están renderizados en Blender: media/bano/v_NN.webp (móvil) y h_NN.webp (ordenador). El 44 es el final de la bajada; del 44 al 95 salen las bolsas
const bajada=(()=>{const s=document.querySelector('#contacto'),c=s.querySelector('#bano'),x=c.getContext('2d'),h=s.querySelector('.ht'),pl=s.querySelector('.plato'),BAJ=44,FIN=95,CPS=22;
 // 235 cuadros: 3 por cada paso de la bajada (0 a 44) y 2 por cada paso de las bolsas (44 a 95). En ordenador todavía no hay: fondo quieto
 const CUADROS={v:235,h:0},idx=n=>Math.round(n<=BAJ?n*3:132+(n-BAJ)*2);
 let blo=[],bit=new Map,yendo=new Set,N=0,modo='',fr=0,e=BAJ,ant=0,pide=false,ult=-1,antI=0,sen=1;const o={p:0,vivo:false,desde:0,carga,pinta};
 const forma=()=>innerWidth>innerHeight?'h':'v';
 function carga(){pide=true;pon()}
 // Se bajan todos comprimidos, primero unos pocos repartidos y luego los que faltan: se puede bajar enseguida y se va afinando
 function pon(){if(!pide||modo===forma())return;modo=forma();const mio=modo;N=CUADROS[mio];for(const b of bit.values())b.close&&b.close();bit.clear();yendo.clear();blo=[];ult=-1;c.width=mio==='h'?768:432;c.height=mio==='h'?432:864;
  s.classList.toggle('fijo',!N);pl.src=N?`media/bajada/${mio}_fondo.webp`:'media/asfalto_h.webp';
  const orden=[],ya=new Set;for(const k of[24,8,3,1])for(let i=0;i<N;i+=k)if(!ya.has(i)){ya.add(i);orden.push(i)}let q=0;
  const hilo=async()=>{while(q<orden.length&&modo===mio){const i=orden[q++];try{const r=await fetch(`media/bajada/${mio}_${String(i).padStart(3,'0')}.webp`);if(!r.ok)continue;const b=await r.blob();if(modo!==mio)return;blo[i]=b}catch(_){}}};
  for(let k=0;k<6;k++)hilo();ajusta()}
 // Solo se descomprimen los de alrededor, y por delante de donde va: asi pintar es instantaneo y no se llena la memoria
 function prepara(i){const de=i-(sen>0?6:20),a=i+(sen>0?20:6);for(const[k,b]of bit)if(k<de-6||k>a+6){b.close&&b.close();bit.delete(k)}
  for(let d=0;d<=20&&yendo.size<4;d++)for(const k of[i+d*sen,i-d*sen]){if(k<de||k>a||!blo[k]||bit.has(k)||yendo.has(k)||yendo.size>=4)continue;yendo.add(k);const mio=modo;createImageBitmap(blo[k]).then(b=>{yendo.delete(k);if(modo!==mio||Math.abs(k-antI)>32){b.close&&b.close();return}bit.set(k,b)},()=>yendo.delete(k))}}
 // Texto: cada línea llena el ancho y el bloque acaba justo encima de la bolsa del correo. Para cambiar la frase basta con tocar el h2 del index
 function ajusta(){const l=[...h.children],hor=forma()==='h',W=innerWidth,vh=s.querySelector('.pega').clientHeight,g=parseFloat(getComputedStyle(h).left)||18,an=hor?W*.5:W-g*2,box=s.querySelector('.esc').getBoundingClientRect(),pt=s.querySelector('.pega').getBoundingClientRect().top;
  if(!l.length||!W)return;const m=l.map(n=>{n.style.fontSize='100px';return n.firstElementChild.getBoundingClientRect().width||n.firstElementChild.offsetWidth}),mx=Math.max(...m),ref=100*an/mx,tam=m.map(w=>w>mx*.62?100*an/w:0),base=Math.min(...tam.filter(Boolean));
  const T=tam.map(t=>t||base),alto=T.reduce((a,b)=>a+b*.90,0),sup=hor?vh*.16:66+(parseFloat(getComputedStyle(h).getPropertyValue('--sa'))||0),inf=hor?vh*.86:box.top-pt+box.height*.468-6,k=Math.min(1,(inf-sup)/alto);
  l.forEach((n,i)=>n.style.fontSize=(T[i]*k).toFixed(1)+'px');h.style.top=(hor?(vh-alto*k)/2:inf-alto*k)+'px'}
 function pinta(t){const dt=Math.min(.1,Math.max(0,t-ant));ant=t;const r=s.getBoundingClientRect(),vh=innerHeight;if(r.top>vh*1.2||r.bottom<0||!pide)return;if(modo!==forma())pon();const fijo=!N;
  const re=r.height-vh,p=o.p=re<20?1:Math.min(1,Math.max(0,-r.top/re)),me=Math.min(1,p/.90)*BAJ;fr+=(me-fr)*(quieto?1:1-Math.exp(-dt*13));if(Math.abs(me-fr)<.03)fr=me;
  if(fijo||p>.90&&fr>BAJ-1.2&&blo.filter(Boolean).length>12)e=quieto||fijo?FIN:Math.min(FIN,e+dt*CPS);else e=Math.max(BAJ,e-dt*CPS*4);
  s.classList.toggle('texto',e>BAJ+9);const v=e>=FIN;if(v!==o.vivo){o.vivo=v;o.desde=t;s.classList.toggle('vivo',v)}
  if(!N||v&&t-o.desde>.6)return;const i=idx(e>BAJ+.01?e:fr);if(i!==antI){sen=i>antI?1:-1;antI=i}prepara(i);
  let k=-1,d=1e9;for(const q of bit.keys()){const z=Math.abs(q-i);if(z<d){d=z;k=q}}if(k<0||k===ult)return;ult=k;x.drawImage(bit.get(k),0,0,c.width,c.height)}
 addEventListener('resize',()=>{if(pide){pon();ajusta()}});document.fonts&&document.fonts.ready.then(()=>pide&&ajusta());
 if(quieto)s.classList.add('quieto');return o})();
