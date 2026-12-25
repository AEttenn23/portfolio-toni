// Contacto: se baja por el baño hasta el váter. La cámara va con el scroll; abajo las bolsas salen solas del agua y, al llegar arriba, pasan a ser las de verdad (polvo.js).
// Los cuadros están renderizados en Blender: media/bano/v_NN.webp (móvil) y h_NN.webp (ordenador). El 44 es el final de la bajada; del 44 al 95 salen las bolsas
const bajada=(()=>{const s=document.querySelector('#contacto'),c=s.querySelector('#bano'),x=c.getContext('2d'),h=s.querySelector('.ht'),pl=s.querySelector('.plato'),BAJ=44,FIN=95,CPS=22;
 const CUADROS=/*CUADROS*/{v:[0,1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18,19,20,21,22,23,24,25,26,27,28,29,30,31,32,33,34,35,36,37,38,39,40,41,42,43,44,45,46,47,48,49,50,51,52,53,54,55,56,57,58,59,60,61,62,63,64,65,66,67,68,69,70,71,72,73,74,75,76,77,78,80,82,84,86,88,90,92,95],h:[]}/*FIN*/;
 let im={},lista=[],modo='',fr=0,e=BAJ,ant=0,pide=false,ult='',vivoT=-1;const o={p:0,vivo:false,desde:0,carga,pinta};
 const forma=()=>innerWidth>innerHeight?'h':'v';
 function carga(){pide=true;pon()}
 // Primero unos pocos cuadros repartidos y luego los que faltan: se puede bajar enseguida y se va afinando
 function pon(){if(!pide||modo===forma())return;modo=forma();const mio=modo;im={};lista=[];ult='';c.width=mio==='h'?768:432;c.height=mio==='h'?432:864;const L=CUADROS[mio],fijo=!L.length;s.classList.toggle('fijo',fijo);pl.src=fijo?'media/asfalto_h.webp':`media/bano/${mio}_plato.webp?v=38`;   // sin cuadros para esta forma (ordenador, de momento): fondo quieto
  const orden=[],ya=new Set;for(const k of[16,8,4,2,1])L.forEach((n,i)=>{if((i%k===0||n===BAJ||n===FIN)&&!ya.has(n)){ya.add(n);orden.push(n)}});let i=0;
  const hilo=async()=>{while(i<orden.length&&modo===mio){const n=orden[i++],q=new Image;q.src=`media/bano/${mio}_${String(n).padStart(2,'0')}.webp`;try{await q.decode()}catch(_){continue}if(modo!==mio)return;im[n]=q;lista=Object.keys(im).map(Number).sort((a,b)=>a-b);ult=''}};
  for(let k=0;k<5;k++)hilo();ajusta()}
 // Texto: cada línea llena el ancho y el bloque acaba justo encima de la bolsa del correo. Para cambiar la frase basta con tocar el h2 del index
 function ajusta(){const l=[...h.children],hor=forma()==='h',W=innerWidth,vh=s.querySelector('.pega').clientHeight,g=parseFloat(getComputedStyle(h).left)||18,an=hor?W*.5:W-g*2,box=s.querySelector('.esc').getBoundingClientRect(),pt=s.querySelector('.pega').getBoundingClientRect().top;
  if(!l.length||!W)return;const m=l.map(n=>{n.style.fontSize='100px';return n.firstElementChild.getBoundingClientRect().width||n.firstElementChild.offsetWidth}),mx=Math.max(...m),ref=100*an/mx,tam=m.map(w=>w>mx*.62?100*an/w:0),base=Math.min(...tam.filter(Boolean));
  const T=tam.map(t=>t||base),alto=T.reduce((a,b)=>a+b*.90,0),sup=hor?vh*.16:66+(parseFloat(getComputedStyle(h).getPropertyValue('--sa'))||0),inf=hor?vh*.86:box.top-pt+box.height*.468-6,k=Math.min(1,(inf-sup)/alto);
  l.forEach((n,i)=>n.style.fontSize=(T[i]*k).toFixed(1)+'px');h.style.top=(hor?(vh-alto*k)/2:inf-alto*k)+'px'}
 function cerca(n){let a=lista[0],b=a;for(const q of lista){if(q<=n)a=q;b=q;if(q>=n)break}return[a,b]}
 function pinta(t){const dt=Math.min(.1,Math.max(0,t-ant));ant=t;const r=s.getBoundingClientRect(),vh=innerHeight;if(r.top>vh*1.2||r.bottom<0||!pide)return;if(modo!==forma())pon();const fijo=s.classList.contains('fijo');
  const re=r.height-vh,p=o.p=re<20?1:Math.min(1,Math.max(0,-r.top/re)),me=Math.round(Math.min(1,p/.90)*BAJ);   // siempre se para en un cuadro entero, sin mezcla
  fr+=(me-fr)*(quieto?1:1-Math.exp(-dt*13));if(Math.abs(me-fr)<.06)fr=me;
  if(fijo||p>.90&&fr>BAJ-1.2&&lista.length>8)e=quieto||fijo?FIN:Math.min(FIN,e+dt*CPS);else e=Math.max(BAJ,e-dt*CPS*4);
  s.classList.toggle('texto',e>BAJ+9);const v=e>=FIN;if(v!==o.vivo){o.vivo=v;o.desde=t;s.classList.toggle('vivo',v)}
  const n=e>BAJ+.01?e:fr;if(!lista.length||v&&t-o.desde>.6)return;const[a,b]=cerca(n),m=b>a?Math.min(1,Math.max(0,((n-a)/(b-a)-.2)/.6)):0,cl_=a+'_'+b+'_'+m.toFixed(2);if(cl_===ult)return;ult=cl_;
  x.globalAlpha=1;x.drawImage(im[a],0,0,c.width,c.height);if(m>.02){x.globalAlpha=m;x.drawImage(im[b],0,0,c.width,c.height)}}
 addEventListener('resize',()=>{if(pide){pon();ajusta()}});document.fonts&&document.fonts.ready.then(()=>pide&&ajusta());
 if(quieto)s.classList.add('quieto');return o})();
