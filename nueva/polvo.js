// Polvo del contacto: cada grano es un trocito del render de Blender. En reposo forman la imagen exacta; con el bombo saltan como encima de un altavoz y vuelven a su sitio.
// La bolsa (vacia, renderizada aparte) no se mueve: va encima, con sus reflejos.
const polvo=(()=>{const c=document.querySelector('#contacto .c'),bs=[...document.querySelectorAll('.bt')];let cv2,g,p,u={},capas=[],pide=false,tk=9,sem=1,gA=0,pot=0,hat=0,ptr={x:-9e3,y:-9e3,f:0,m:0},viejo=0;
 const VS=`#version 300 es
precision highp float;in vec2 a;in vec4 r;in float s;uniform vec2 uC,uO,uT,uV;uniform float uE,uK,uS,uP,uH,uQ,uEs,uTam;uniform vec4 uD,uB;out vec2 o;out float f,tm;
float h(float n){return fract(sin(n*12.9898+uS*78.233)*43758.5453);}
void main(){vec2 p=a;float k=dot(r,vec4(17.3,91.7,43.1,7.9)),an=h(k)*6.2832,n=h(k+3.7),vu=step(.965,r.w);
 float amp=mix(1.3,11.0,s*s)*(.25+1.5*n*n)+vu*(9.0+26.0*n);
 vec2 d=vec2(cos(an),sin(an));p+=d*amp*uK*uP;
 vec2 q=a-uB.xy;float R=length(q);p+=q/max(R,1.0)*sin(R*.045-uE*34.0)*mix(1.0,3.0,s)*uK*uP;                       // onda desde el centro
 p+=(vec2(h(k+uQ),h(k+uQ+9.1))-.5)*uH*(.5+5.0*s);                                                       // el hi-hat los hace vibrar
 p+=uT*vec2(24.0,-15.0)*(.08+s*s*(.3+r.x));                                                               // al inclinar, los sueltos resbalan
 vec2 e=a-uD.xy;p+=normalize(e+.01)*exp(-dot(e,e)/5200.0)*uD.z*34.0*(.35+r.y);                           // el dedo los aparta
 // sin salirse de la bolsa
 float C=cos(uB.z),S=sin(uB.z);vec2 l=p-uB.xy;l=vec2(l.x*C-l.y*S,l.x*S+l.y*C);vec2 m=uO*.5;l=clamp(l,-m,m);p=uB.xy+vec2(l.x*C+l.y*S,-l.x*S+l.y*C);
 o=a;f=k;tm=uTam*(1.0+(.35*(1.0-s)+.3*vu)*min(1.0,uK*uP));vec2 z=(p*uEs+uC)/uV*2.0-1.0;gl_Position=vec4(z.x,-z.y,0.0,1.0);gl_PointSize=tm;}`,
 FS=`#version 300 es
precision highp float;in vec2 o;in float f,tm;uniform sampler2D t;uniform vec2 uI;uniform float uPx;out vec4 c;
void main(){vec2 d=gl_PointCoord-.5;float an=atan(d.y,d.x);if(length(d)>.45+.05*sin(an*5.0+f*5.0))discard;c=texture(t,(o+d*uPx)/uI);c.rgb*=c.a;if(c.a<.02)discard;}`;
 async function carga(){pide=true;cv2=document.createElement('canvas');cv2.id='polvo';cv2.setAttribute('aria-hidden','true');g=cv2.getContext('webgl2',{alpha:true,antialias:false,depth:false});if(!g)return;
  const sh=(t,s)=>{const x=g.createShader(t);g.shaderSource(x,s);g.compileShader(x);if(!g.getShaderParameter(x,g.COMPILE_STATUS))console.error(g.getShaderInfoLog(x));return x};p=g.createProgram();g.attachShader(p,sh(g.VERTEX_SHADER,VS));g.attachShader(p,sh(g.FRAGMENT_SHADER,FS));['a','r','s'].forEach((n,i)=>g.bindAttribLocation(p,i,n));g.linkProgram(p);if(!g.getProgramParameter(p,g.LINK_STATUS)){g=null;return}
  for(const n of['uC','uO','uT','uE','uK','uS','uP','uH','uQ','uEs','uTam','uD','uB','uI','uPx','t'])u[n]=g.getUniformLocation(p,n);
  for(const b of bs){const im=b.querySelector('.po');im.loading='eager';await im.decode().catch(()=>{});const w=im.naturalWidth,h=im.naturalHeight,k=document.createElement('canvas');k.width=w;k.height=h;const x=k.getContext('2d',{willReadFrequently:true});x.drawImage(im,0,0);const D=x.getImageData(0,0,w,h).data;
   const q=document.createElement('canvas');q.width=w>>4;q.height=h>>4;const y=q.getContext('2d',{willReadFrequently:true});y.drawImage(k,0,0,q.width,q.height);const Q=y.getImageData(0,0,q.width,q.height).data,A=[],P=3,W8=q.width,al=(i,j)=>Q[(j*W8+i)*4+3],bo=[...Array(W8)].map((_,i)=>{let a=-1,b=-1;for(let j=0;j<q.height;j++)if(al(i,j)>140){if(a<0)a=j;b=j}return[a*16,b*16+16]});   // contorno de la mancha: los de fuera van sueltos, los que dibujan las letras apenas se mueven
   for(let j=1;j<h;j+=P)for(let i=1+(j%2);i<w;i+=P){const a=D[(j*w+i)*4+3];if(a<10)continue;const[t0,t1]=bo[Math.min(W8-1,i>>4)],de=t0<0?0:Math.min(j-t0,t1-j,Math.min(i,w-i)-40)/24;A.push(i+Math.random()*.8,j+Math.random()*.8,Math.random(),Math.random(),Math.random(),Math.random(),Math.min(1,Math.max(0,1-de)))}
   const va=g.createVertexArray();g.bindVertexArray(va);g.bindBuffer(g.ARRAY_BUFFER,g.createBuffer());g.bufferData(g.ARRAY_BUFFER,new Float32Array(A),g.STATIC_DRAW);[[0,2,0],[1,4,8],[2,1,24]].forEach(([l,n,o])=>{g.enableVertexAttribArray(l);g.vertexAttribPointer(l,n,g.FLOAT,false,28,o)});g.bindVertexArray(null);
   const tx=g.createTexture();g.bindTexture(g.TEXTURE_2D,tx);g.texImage2D(g.TEXTURE_2D,0,g.RGBA,g.RGBA,g.UNSIGNED_BYTE,im);for(const[a,v]of[[g.TEXTURE_WRAP_S,g.CLAMP_TO_EDGE],[g.TEXTURE_WRAP_T,g.CLAMP_TO_EDGE],[g.TEXTURE_MIN_FILTER,g.LINEAR]])g.texParameteri(g.TEXTURE_2D,a,v);
   const v=b.dataset.caja.split(',').map(Number);capas.push({b,va,tx,n:A.length/7,w,h,v})}
  c.prepend(cv2);cv2.addEventListener('webglcontextlost',e=>{e.preventDefault();g=null;cv2.remove();bs.forEach(b=>b.classList.remove('vivo'))});pinta(performance.now()/1000);bs.forEach(b=>b.classList.add('vivo'))}
 addEventListener('pointermove',e=>{ptr.x=e.clientX;ptr.y=e.clientY;ptr.m=1},{passive:true});addEventListener('pointerdown',e=>{ptr.x=e.clientX;ptr.y=e.clientY;ptr.m=1},{passive:true});for(const n of['pointerup','pointercancel'])addEventListener(n,e=>{if(e.pointerType!=='mouse')ptr.m=0},{passive:true});
 function pinta(t){if(!g||!capas.length)return;const dt=Math.min(.05,Math.max(.001,t-viejo));viejo=t;const b=R.bombo;if(b>.85&&gA<=.85){tk=0;sem=Math.random()*50;pot=suena?1:.4}gA=b;tk+=dt;hat+=((suena?R.hihat:0)-hat)*.5;
  const M=26,d=Math.min(2,devicePixelRatio||1),W=c.clientWidth+M*2,H=c.clientHeight+M*2,w=Math.round(W*d),h=Math.round(H*d);if(cv2.width!==w||cv2.height!==h){cv2.width=w;cv2.height=h}
  g.viewport(0,0,w,h);g.clearColor(0,0,0,0);g.clear(g.COLOR_BUFFER_BIT);g.useProgram(p);g.enable(g.BLEND);g.blendFunc(g.ONE,g.ONE_MINUS_SRC_ALPHA);g.activeTexture(g.TEXTURE0);g.uniform1i(u.t,0);
  const K=(1-Math.exp(-tk*42))*Math.exp(-tk*7.2)*1.5;const rc=c.getBoundingClientRect();
  for(const o of capas){const x=o.b.offsetLeft+M,y=o.b.offsetTop+M,s=o.b.offsetWidth/o.w,px=(ptr.x-rc.left-o.b.offsetLeft)/s,py=(ptr.y-rc.top-o.b.offsetTop)/s,en=ptr.m&&px>0&&py>0&&px<o.w&&py<o.h;o.f=(o.f||0)+((en?1:0)-(o.f||0))*Math.min(1,dt*9);if(en){o.x=px;o.y=py}
   g.bindTexture(g.TEXTURE_2D,o.tx);g.bindVertexArray(o.va);
   g.uniform2f(u.uC,x,y);g.uniform1f(u.uEs,s);g.uniform2f(u.uO,o.v[3],o.v[4]);g.uniform2f(u.uT,tilt.x,tilt.y);g.uniform1f(u.uE,tk);g.uniform1f(u.uK,K);g.uniform1f(u.uS,sem);g.uniform1f(u.uP,pot);g.uniform1f(u.uH,hat*1.5);g.uniform1f(u.uQ,Math.floor(t*30)%97);const pz=6.4;g.uniform1f(u.uTam,pz*s*d);g.uniform1f(u.uPx,pz);g.uniform4f(u.uD,o.x||-9e3,o.y||-9e3,o.f,0);g.uniform4f(u.uB,o.v[0],o.v[1],o.v[2],0);g.uniform2f(u.uI,o.w,o.h);g.uniform2f(u.uV||(u.uV=g.getUniformLocation(p,'uV')),W,H);
   g.drawArrays(g.POINTS,0,o.n)}
  g.bindVertexArray(null)}
 return{carga(){if(!pide&&!quieto)carga()},pinta}})();
