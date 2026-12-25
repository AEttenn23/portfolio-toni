// Polvo del contacto: cada grano es un trocito del render de Blender. En reposo forman la imagen exacta; con el bombo saltan como encima de un altavoz y vuelven a su sitio.
// La bolsa (vacia, renderizada aparte) no se mueve: va encima, con sus reflejos.
const polvo=(()=>{const c=document.querySelector('#contacto .c'),bs=[...document.querySelectorAll('.bt')];let cv2,g,p,u={},capas=[],pide=false,tk=9,sem=1,gA=0,pot=0,hat=0,ptr={x:-9e3,y:-9e3,f:0,m:0},viejo=0;
 const VS=`#version 300 es
precision highp float;in vec2 a;in vec4 r;in float s;in vec2 pi,ti;uniform vec4 uF,uG;uniform vec2 uX;uniform float uL;uniform vec2 uA;uniform vec2 uC,uO,uT,uV;uniform float uE,uK,uS,uP,uH,uQ,uEs,uTam;uniform vec4 uD,uB;out vec2 o;out float f,tm;
float h(float n){return fract(sin(n*12.9898+uS*78.233)*43758.5453);}
float q1(float n){return fract(sin(n*12.9898)*43758.5453);}
vec2 aL(vec2 v){v-=uB.xy;float C=cos(uB.z),S=sin(uB.z);return vec2(v.x*C-v.y*S,v.x*S+v.y*C);}
vec2 deL(vec2 v){float C=cos(uB.z),S=sin(uB.z);return uB.xy+vec2(v.x*C+v.y*S,-v.x*S+v.y*C);}
void main(){vec2 l0=aL(a),lb=l0,mm=uO*.5;float suel=s;
 // uF: x segundos cayendo (<0 nada), y recomposicion 0..1, z desorden 0..1, w fase del desorden
 float kk=dot(r,vec4(31.7,11.9,73.3,57.1)),eD=smoothstep(r.w*.45,r.w*.45+.55,uF.z);
 vec2 tg=ti*vec2(uL<0.0?-1.0:1.0,1.0)+vec2(sin(uF.w*(1.0+r.x)+r.y*6.28),cos(uF.w*(1.0+r.z)+r.w*6.28))*16.0;tg=clamp(tg,-mm,mm);
 if(uF.x>=0.0){vec2 st=l0;float G=1500.0,D=max(pi.y-st.y,0.0),tt=max(0.0,uF.x-r.z*.16-(1.0-clamp((st.y+mm.y)/uO.y,0.0,1.0))*.12),y=.5*G*tt*tt,tl=sqrt(2.0*D/G),tb=max(0.0,tt-tl),re=max(0.0,(50.0+130.0*r.y*r.y)*tb-.5*G*tb*tb);
  vec2 lc=vec2(mix(st.x,pi.x,smoothstep(0.0,1.0,min(1.0,y/max(D,1.0)))),st.y+min(y,D)-re);
  float e=smoothstep(r.x*.45,r.x*.45+.55,uF.y);lb=mix(lc,l0,e)+vec2(r.y-.5,-r.w)*sin(e*3.1416)*46.0;suel=mix(.55,s,e);}
 if(uF.z>0.0){lb=mix(lb,tg,eD)+uA*(.1+.5*r.y)*eD;suel=mix(suel,.4,eD);}
 vec2 b0=deL(lb),p=b0;float k=dot(r,vec4(17.3,91.7,43.1,7.9)),an=h(k)*6.2832,n=h(k+3.7),vu=step(.965,r.w);
 float amp=mix(1.3,11.0,suel*suel)*(.25+1.5*n*n)+vu*(9.0+26.0*n);
 vec2 d=vec2(cos(an),sin(an));p+=d*amp*uK*uP;
 vec2 q=b0-uB.xy;float R=length(q);p+=q/max(R,1.0)*sin(R*.045-uE*34.0)*mix(1.0,3.0,suel)*uK*uP;                       // onda desde el centro
 p+=(vec2(h(k+uQ),h(k+uQ+9.1))-.5)*uH*(.5+5.0*suel);                                                       // el hi-hat los hace vibrar
 p+=uT*vec2(24.0,-15.0)*(.08+suel*suel*(.3+r.x));                                                               // al inclinar, los sueltos resbalan
 vec2 e=b0-uD.xy;p+=normalize(e+.01)*exp(-dot(e,e)/5200.0)*uD.z*34.0*(.35+r.y);                           // el dedo los aparta
 // sin salirse de la bolsa
 vec2 l=clamp(aL(p),-mm,mm);p=deL(l);
 o=a;f=k;tm=uTam*(1.0+(.35*(1.0-s)+.3*vu)*min(1.0,uK*uP));vec2 zc=p*uEs+uC-uG.zw;vec2 z=(vec2(zc.x*uG.x-zc.y*uG.y,zc.x*uG.y+zc.y*uG.x)+uG.zw+uX)/uV*2.0-1.0;gl_Position=vec4(z.x,-z.y,0.0,1.0);gl_PointSize=tm;}`,
 FS=`#version 300 es
precision highp float;in vec2 o;in float f,tm;uniform sampler2D t;uniform vec2 uI;uniform float uPx;out vec4 c;
void main(){vec2 d=gl_PointCoord-.5;float an=atan(d.y,d.x);if(length(d)>.45+.05*sin(an*5.0+f*5.0))discard;c=texture(t,(o+d*uPx)/uI);c.rgb*=c.a;if(c.a<.02)discard;}`;
 const pausa=()=>new Promise(r=>setTimeout(r,0));   // la preparacion va a trozos para no parar la pagina
 async function carga(){pide=true;cv2=document.createElement('canvas');cv2.id='polvo';cv2.setAttribute('aria-hidden','true');g=cv2.getContext('webgl2',{alpha:true,antialias:false,depth:false});if(!g)return;
  const sh=(t,s)=>{const x=g.createShader(t);g.shaderSource(x,s);g.compileShader(x);if(!g.getShaderParameter(x,g.COMPILE_STATUS))console.error(g.getShaderInfoLog(x));return x};p=g.createProgram();g.attachShader(p,sh(g.VERTEX_SHADER,VS));g.attachShader(p,sh(g.FRAGMENT_SHADER,FS));['a','r','s','pi','ti'].forEach((n,i)=>g.bindAttribLocation(p,i,n));g.linkProgram(p);if(!g.getProgramParameter(p,g.LINK_STATUS)){g=null;return}
  for(const n of['uC','uO','uT','uE','uK','uS','uP','uH','uQ','uEs','uTam','uD','uB','uI','uPx','uF','uA','uL','uG','uX','uV','t'])u[n]=g.getUniformLocation(p,n);
  for(const b of bs){const im=b.querySelector('.po');im.loading='eager';await im.decode().catch(()=>{});const w=im.naturalWidth,h=im.naturalHeight,k=document.createElement('canvas');k.width=w;k.height=h;const x=k.getContext('2d',{willReadFrequently:true});x.drawImage(im,0,0);const D=x.getImageData(0,0,w,h).data;
   const q=document.createElement('canvas');q.width=w>>4;q.height=h>>4;const y=q.getContext('2d',{willReadFrequently:true});y.drawImage(k,0,0,q.width,q.height);const Q=y.getImageData(0,0,q.width,q.height).data,A=[],P=3,W8=q.width,al=(i,j)=>Q[(j*W8+i)*4+3],bo=[...Array(W8)].map((_,i)=>{let a=-1,b=-1;for(let j=0;j<q.height;j++)if(al(i,j)>140){if(a<0)a=j;b=j}return[a*16,b*16+16]});   // contorno de la mancha: los de fuera van sueltos, los que dibujan las letras apenas se mueven
   for(let j=1;j<h;j+=P){if(j%24<P)await pausa();for(let i=1+(j%2);i<w;i+=P){const a=D[(j*w+i)*4+3];if(a<10)continue;const[t0,t1]=bo[Math.min(W8-1,i>>4)],de=t0<0?0:Math.min(j-t0,t1-j,Math.min(i,w-i)-40)/24;A.push(i+Math.random()*.8,j+Math.random()*.8,Math.random(),Math.random(),Math.random(),Math.random(),Math.min(1,Math.max(0,1-de)))}}
   const v=b.dataset.caja.split(',').map(Number),N=A.length/7,B2=new Float32Array(N*11),Cs=Math.cos(v[2]),Sn=Math.sin(v[2]),an=8,nb=Math.ceil(v[3]/an),cu=Array.from({length:nb},()=>[]);   // monton: donde acaba cada grano al caer
   for(let i=0;i<N;i++){if(i%5000===4999)await pausa();for(let q=0;q<7;q++)B2[i*11+q]=A[i*7+q];const X=A[i*7]-v[0],Y=A[i*7+1]-v[1],lx=X*Cs-Y*Sn,ly=X*Sn+Y*Cs,des=(Math.random()+Math.random()-1)*46,px=Math.max(-v[3]/2+4,Math.min(v[3]/2-4,lx+des));B2[i*11+7]=px;cu[Math.min(nb-1,Math.floor((px+v[3]/2)/an))].push([ly,i])}
   await pausa();cu.forEach((l,q)=>{l.sort((a,b)=>b[0]-a[0]);let al=0,n=0;for(let z=-3;z<=3;z++)if(cu[q+z]){al+=cu[q+z].length;n++}al=al/n*9/an*.62;l.forEach(([,i],z)=>B2[i*11+8]=v[4]/2-2-(z+Math.random())/l.length*al)});
   {const G=()=>Math.sqrt(-2*Math.log(1-Math.random()))*Math.cos(6.2832*Math.random()),Hx=v[3]/2-6,Hy=v[4]/2-6,mo=[];let to=0;   // desorden: montones de varios tamanos, regueros entre ellos y polvo suelto
    const nm=Math.round(v[3]/62);for(let q=0;q<nm;q++){const pe=.25+Math.random()**2*1.6,an=Math.random()*3.14;to+=pe;mo.push([(q+.15+Math.random()*.7)/nm*2*Hx-Hx,(Math.random()*1.5-.62)*Hy*.95,18+34*Math.sqrt(pe),.35+Math.random()*.5,Math.cos(an),Math.sin(an),to])}
    for(let i=0;i<N;i++){if(i%4000===3999)await pausa();let X,Y,z=0;const k=Math.random();do{if(k<.36){X=(Math.random()*2-1)*Hx;Y=(Math.random()*2-1)*Hy}else{const w=Math.random()*to,q=Math.max(0,mo.findIndex(m=>m[6]>=w)),m=mo[q];if(k<.5&&q<nm-1){const n=mo[q+1],f=Math.random();X=m[0]+(n[0]-m[0])*f+G()*9;Y=m[1]+(n[1]-m[1])*f+Math.sin(f*3.14)*22+G()*7}else{const a=G()*m[2],b=G()*m[2]*m[3];X=m[0]+a*m[4]-b*m[5];Y=m[1]+a*m[5]+b*m[4]}}}while((Math.abs(X)>Hx||Math.abs(Y)>Hy)&&z++<12);B2[i*11+9]=Math.max(-Hx,Math.min(Hx,X));B2[i*11+10]=Math.max(-Hy,Math.min(Hy,Y))}}
   const va=g.createVertexArray();g.bindVertexArray(va);g.bindBuffer(g.ARRAY_BUFFER,g.createBuffer());g.bufferData(g.ARRAY_BUFFER,B2,g.STATIC_DRAW);[[0,2,0],[1,4,8],[2,1,24],[3,2,28],[4,2,36]].forEach(([l,n,o])=>{g.enableVertexAttribArray(l);g.vertexAttribPointer(l,n,g.FLOAT,false,44,o)});g.bindVertexArray(null);
   const tx=g.createTexture();g.bindTexture(g.TEXTURE_2D,tx);g.texImage2D(g.TEXTURE_2D,0,g.RGBA,g.RGBA,g.UNSIGNED_BYTE,im);for(const[a,v]of[[g.TEXTURE_WRAP_S,g.CLAMP_TO_EDGE],[g.TEXTURE_WRAP_T,g.CLAMP_TO_EDGE],[g.TEXTURE_MIN_FILTER,g.LINEAR]])g.texParameteri(g.TEXTURE_2D,a,v);
   capas.push({b,va,tx,n:N,w,h,v,tF:-1,R:0})}
  c.prepend(cv2);cv2.addEventListener('webglcontextlost',e=>{e.preventDefault();g=null;cv2.remove();bs.forEach(b=>b.classList.remove('vivo'))});pinta(performance.now()/1000);bs.forEach(b=>b.classList.add('vivo'))}
 addEventListener('pointermove',e=>{ptr.x=e.clientX;ptr.y=e.clientY;ptr.m=1},{passive:true});addEventListener('pointerdown',e=>{ptr.x=e.clientX;ptr.y=e.clientY;ptr.m=1},{passive:true});for(const n of['pointerup','pointercancel'])addEventListener(n,e=>{if(e.pointerType!=='mouse')ptr.m=0},{passive:true});
 // Al tocar una bolsa el polvo pierde el apoyo y cae al fondo; el enlace se abre justo despues y al rato se recompone
 bs.forEach(b=>b.addEventListener('click',e=>{const o=capas.find(o=>o.b===b);if(!g||!o||!b.classList.contains('vivo')||o.paso){if(o)o.paso=false;return}
  if(des===0&&(o.tF<0||o.R>0)){o.tF=0;o.R=0}if(e.ctrlKey||e.metaKey||e.shiftKey)return;e.preventDefault();o.abT=1.5;if(o.esp)return;o.esp=setTimeout(()=>{o.esp=0;o.paso=true;b.click();o.paso=false},750)}));
 // Agitar el movil: el polvo se desordena, se queda por ahi y despues vuelve
 let des=0,fase=0,quedo=9,golpe=0,gr=null,gd=null,gn=0,gt=0,ax=0,ay=0;
 // Hacen falta tres idas y vueltas fuertes seguidas; inclinar o un gesto suelto no cuenta. Cuando salta, se deshace del todo
 let rompe=0,um=-9,go=null,pico=0,veces=0;
 function sacude(d){const f=Math.hypot(...d),ah=performance.now()/1000;pico=Math.max(pico,f);if(ah-gt>.7)gn=0;if(f<9||performance.now()/1000-viejo>.5)return;
  if(!gn||d[0]*gd[0]+d[1]*gd[1]+d[2]*gd[2]<0){gn++;gt=ah;gd=d}if(gn<3)return;if(!rompe&&des<.5)veces++;rompe=1;golpe=Math.min(1,golpe+f*.03);ax+=(-d[0]*3-ax)*.5;ay+=(d[1]*3-ay)*.5}
 function agita(e){const q=e.accelerationIncludingGravity;if(!q||q.x===null||q.x===undefined)return;um=performance.now();if(!gr)gr=[q.x,q.y,q.z];const d=[q.x-gr[0],q.y-gr[1],q.z-gr[2]];gr=gr.map((v,i)=>v+d[i]*.12);sacude(d)}
 // Reserva: si el movil no manda aceleracion, se saca de lo rapido que gira
 function giro(e){const n=performance.now();if(go&&n-um>1000){const h=Math.max(8,n-go[2])/1000,w=v=>v>180?v-360:v<-180?v+360:v;if(h<.25)sacude([w(e.gamma-go[0])/h/14,w(e.beta-go[1])/h/14,0])}go=[e.gamma,e.beta,n]}
 // Al pulsar se abre el cierre: el labio de atras sube, el de delante baja y se ve la boca. Se dibuja por columnas con la misma imagen de la bolsa
 function abre(o,dt,d){if(o.ab===undefined){o.ab=0;o.abV=0;o.abT=0}o.abT-=dt;const me=o.abT>0?1:0;o.abV+=((me-o.ab)*(me?420:150)-o.abV*(me?22:24))*dt;o.ab+=o.abV*dt;
  if(!me&&o.ab<.004&&!o.cx)return;const bo=o.b.querySelector('.bo');
  if(!me&&o.ab<.004){o.ab=o.abV=0;o.cb.remove();o.cb=o.cx=null;bo.style.visibility='';return}
  const AR=70;if(!o.cx){o.cb=document.createElement('canvas');o.cb.className='ab';o.cb.style.cssText=`position:absolute;left:0;top:${-AR/o.h*100}%;width:100%;height:${(1+AR/o.h)*100}%;z-index:2;pointer-events:none`;o.b.append(o.cb);o.cx=o.cb.getContext('2d');bo.style.visibility='hidden'}
  const e=o.b.offsetWidth*d/o.w,w=Math.round(o.w*e),h=Math.round((o.h+AR)*e),x=o.cx;if(o.cb.width!==w||o.cb.height!==h){o.cb.width=w;o.cb.height=h}x.clearRect(0,0,w,h);const P=2,q=Math.max(0,o.ab),ta=Math.tan(o.v[2]),cols=[];
  for(let i=0;i<w;i+=P){const X=(i+P/2)/e,u=Math.min(1,Math.max(0,(X-14)/(o.w-28))),b=Math.pow(Math.sin(u*Math.PI),.75)*q*62;cols.push([i,X-P/2/e,o.v[1]-o.v[4]/2-15-(X-o.v[0])*ta,b])}
  const pz=(sx,sy,sh,i,dy,dh)=>{if(sh>0&&dh>0)x.drawImage(bo,sx,sy,P/e,sh,i,(dy+AR)*e,P,dh*e)};
  for(const[i,X,yS,b]of cols)pz(X,0,yS,i,-b*.72,yS);                                             // labio de atras
  x.globalCompositeOperation='source-atop';x.fillStyle=`rgba(4,6,12,${.5*Math.min(1,q)})`;x.fillRect(0,0,w,h);x.globalCompositeOperation='source-over';   // por dentro queda en sombra
  for(const[i,X,yS,b]of cols){const L=150;pz(X,0,yS,i,b*.62,yS);pz(X,yS,L,i,yS+b*.62,L-b*.62);pz(X,yS+L,o.h-yS-L,i,yS+L,o.h-yS-L)}}   // labio de delante y cuerpo
 // Agitar: se desordena, se queda un momento por toda la bolsa y vuelve directo a las letras
 let lado=1;
 function mueve(dt){golpe*=Math.exp(-dt*5);
  if(rompe||golpe>.12){if(des===0)lado=-lado;des=Math.min(1,des+dt*4);if(des>=1)rompe=0;fase+=dt*golpe*9;quedo=0}else{quedo+=dt;if(quedo>.8)des=Math.max(0,des-dt/1.1)}ax*=Math.exp(-dt*7);ay*=Math.exp(-dt*7);
  for(const o of capas){if(o.tF<0)continue;o.tF+=dt;if(des>=1){o.tF=-1;o.R=0;continue}if(o.tF>1.9){o.R+=dt/1.2;if(o.R>=1){o.tF=-1;o.R=0}}}}
 // Al salir de la pagina (se abre el correo) o volver a ella: bolsas cerradas y letras hechas
 function cierra(){for(const o of capas){o.tF=-1;o.R=0;o.ab=o.abV=o.abT=0;if(o.cx){o.cb.remove();o.cb=o.cx=null;o.b.querySelector('.bo').style.visibility=''}}des=rompe=golpe=0;gn=0}
 document.addEventListener('visibilitychange',()=>{cierra();if(document.hidden)pinta(viejo+.001)});addEventListener('pageshow',e=>{if(e.persisted)cierra()});
 function pinta(t){if(!g||!capas.length)return;if(t-viejo>1&&viejo)cierra();const dt=Math.min(.05,Math.max(.001,t-viejo));viejo=t;mueve(dt);const b=R.bombo;if(b>.85&&gA<=.85){tk=0;sem=Math.random()*50;pot=suena?1:.4}gA=b;tk+=dt;hat+=((suena?R.hihat:0)-hat)*.5;
  const M=70,d=Math.min(2,devicePixelRatio||1),W=c.clientWidth+M*2,ch=c.clientHeight,yT=ch*.38,H=ch*.60,w=Math.round(W*d),h=Math.round(H*d);if(cv2.width!==w||cv2.height!==h){cv2.width=w;cv2.height=h}
  g.viewport(0,0,w,h);g.clearColor(0,0,0,0);g.clear(g.COLOR_BUFFER_BIT);g.useProgram(p);g.enable(g.BLEND);g.blendFunc(g.ONE,g.ONE_MINUS_SRC_ALPHA);g.activeTexture(g.TEXTURE0);g.uniform1i(u.t,0);
  const K=(1-Math.exp(-tk*42))*Math.exp(-tk*7.2)*1.5;const rc=c.getBoundingClientRect(),kc=rc.width/c.clientWidth||1;
  for(const o of capas){const x=o.b.offsetLeft+M,y=o.b.offsetTop-yT,s=o.b.offsetWidth/o.w,oi=o.b===bs[0]?0:1,q0=quieto?0:1,
    fl=typeof bajada==='undefined'?0:q0*Math.min(1,Math.max(0,(t-bajada.desde-.2)/1.8)),gb=o.b.dataset.g.split(',')[innerWidth>innerHeight?1:0],fw=o.b.offsetWidth/320,
    // flotan: suben, bajan y giran despacio, cada una a su ritmo
    gr=+gb+fl*(Math.sin(t*1.05+oi*2.1)*1.1)+q0*K*(oi?.25:-.25),fx=fl*fw*(tilt.x*3+Math.sin(t*1.25+oi*4.2)*2.4),fy=fl*fw*(-tilt.y*3+Math.sin(t*1.7+oi*2.1)*3.4),ca=Math.cos(gr*Math.PI/180),sa=Math.sin(gr*Math.PI/180),
    mx=o.b.offsetWidth/2,my=o.b.offsetHeight/2,qx=(ptr.x-rc.left)/kc-o.b.offsetLeft-mx-fx,qy=(ptr.y-rc.top)/kc-o.b.offsetTop-my-fy,px=(qx*ca+qy*sa+mx)/s,py=(-qx*sa+qy*ca+my)/s,en=ptr.m&&px>0&&py>0&&px<o.w&&py<o.h;o.f=(o.f||0)+((en?1:0)-(o.f||0))*Math.min(1,dt*9);if(en){o.x=px;o.y=py}
   o.b.style.transform=`translate(${fx.toFixed(2)}px,${fy.toFixed(2)}px) rotate(${gr.toFixed(3)}deg)`;abre(o,dt/2,d);abre(o,dt/2,d);g.bindTexture(g.TEXTURE_2D,o.tx);g.bindVertexArray(o.va);
   g.uniform2f(u.uC,x,y);g.uniform4f(u.uG,ca,sa,x+mx,y+my);g.uniform2f(u.uX,fx,fy);g.uniform1f(u.uEs,s);g.uniform2f(u.uO,o.v[3],o.v[4]);g.uniform2f(u.uT,tilt.x,tilt.y);g.uniform1f(u.uE,tk);g.uniform1f(u.uK,K);g.uniform1f(u.uS,sem);g.uniform1f(u.uP,pot);g.uniform1f(u.uH,hat*1.5);g.uniform1f(u.uQ,Math.floor(t*30)%97);const pz=6.4;g.uniform1f(u.uTam,pz*s*d);g.uniform1f(u.uPx,pz);g.uniform4f(u.uD,o.x||-9e3,o.y||-9e3,o.f,0);g.uniform4f(u.uB,o.v[0],o.v[1],o.v[2],0);g.uniform2f(u.uI,o.w,o.h);g.uniform2f(u.uV,W,H);
   const ne=(1-Math.min(1,des*1.4))*(o.tF<0?1:Math.max(0,1-o.tF*3,o.R*2.5-1.5));if(ne!==o.ne){o.ne=ne;o.b.querySelector('.fo').style.opacity=ne}   // el negro de las letras se va con el polvo
   g.uniform4f(u.uF,o.tF,o.R,des,fase);g.uniform1f(u.uL,lado);g.uniform2f(u.uA,Math.max(-60,Math.min(60,ax)),Math.max(-60,Math.min(60,ay)));
   g.drawArrays(g.POINTS,0,o.n)}
  g.bindVertexArray(null)}
 return{agita,giro,info:()=>`agitar: pico ${pico.toFixed(0)} · veces ${veces} · acel ${um>0?'si':'no'}`,carga(){if(!pide&&!quieto)carga()},pinta}})();
