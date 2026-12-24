// Carga: la calle aparece como una cinta mal sintonizada que acaba cogiendo la senal y se convierte en el visual.
// Son los 6 edificios de la escena de Blender (sus medidas y nube.bin: 9000 puntos de la superficie de cada uno, x y z en 16 bits
// y, en otros 16, la normal y el tipo: 0 pared, 1 cristal, 2 arista), en la posicion exacta que tienen en el render cuando arranca el video y con la misma camara.
// Tripletas: modelo, lado (0 izquierda, 1 derecha), distancia a la camara. v = reel en vertical, h = version horizontal
const EDIF={v:[2,1,-296.35,6,0,-295.46,2,1,-284.49,6,0,-283.47,4,1,-272.64,1,0,-271.8,6,0,-259.8,2,1,-259.42,3,0,-247.79,5,1,-247.56,6,0,-235.8,3,1,-235.64,6,0,-223.81,1,1,-223.75,5,1,-212.19,6,0,-211.82,4,1,-200.27,5,0,-199.78,3,0,-187.78,3,1,-187.35,2,0,-176.11,3,1,-175.46,1,0,-164.43,2,1,-163.56,2,0,-152.46,5,1,-151.7,3,0,-140.46,5,1,-139.78,3,0,-128.45,6,1,-127.86,1,0,-116.77,2,1,-115.99,1,0,-105.1,4,1,-104.13,1,0,-93.43,3,1,-90.91,2,0,-81.46,6,1,-79.02,5,0,-69.43,1,1,-67.14,1,0,-57.75,3,1,-55.58,3,0,-45.74,6,1,-43.68,6,0,-33.75,3,1,-31.8,3,0,-21.74,3,1,-19.91,4,0,-8.41,3,1,-8.01,1,0,3.26,6,1,3.88,1,0,14.94,3,1,15.76,2,0,26.91,5,1,27.66,3,0,38.91,6,1,39.58,3,1,51.46,4,0,52.25],
 h:[5,0,-321.48,1,1,-320.01,1,0,-309.68,3,1,-308.44,3,0,-297.54,2,1,-296.53,2,0,-285.44,5,1,-284.67,3,0,-273.3,5,1,-272.73,3,0,-261.16,6,1,-260.8,1,0,-249.35,2,1,-248.91,1,0,-237.55,4,1,-237.04,1,0,-225.75,3,1,-223.81,2,0,-213.65,6,1,-211.9,5,0,-201.48,1,1,-200.01,1,0,-189.68,3,1,-188.44,3,0,-177.54,2,1,-176.53,2,0,-165.44,5,1,-164.67,3,0,-153.3,5,1,-152.73,3,0,-141.16,6,1,-140.8,1,0,-129.35,2,1,-128.91,1,0,-117.55,4,1,-117.04,1,0,-105.75,3,1,-103.81,2,0,-93.65,6,1,-91.9,5,0,-81.48,1,1,-80.01,1,0,-69.68,3,1,-68.44,3,0,-57.54,2,1,-56.53,2,0,-45.44,5,1,-44.67,3,0,-33.3,5,1,-32.73,3,0,-21.16,6,1,-20.8,1,0,-9.35,2,1,-8.91,1,0,2.45,4,1,2.96,1,0,14.25,3,1,16.19,2,0,26.35,6,1,28.1,5,0,38.52,1,1,39.99,1,0,50.32,3,1,51.56,3,0,62.46,2,1,63.47]};
const obra=(()=>{
 const N=9000,TAM=[[10.8,16.8,24],[11.095,10.726,21.6],[11.135,11.411,21.6],[12.458,12.458,27],[11.16,11.16,28.188],[11.119,11.119,29.4]];
 const COMUN=`#version 300 es
precision highp float;precision highp int;precision highp sampler2D;
uniform vec4 uCam,uVis,uB;uniform vec3 uTam;uniform float P,uV,uZ0;   // uB: x, lado, semilla, avance  uVis: escala x y, aspecto, zoom
const float AGUA=-0.73;
vec3 mundo(vec3 p){return uB.y<0.5?vec3(uB.x-p.x,-7.0-p.y,uZ0+p.z):vec3(uB.x+p.x,7.0+p.y,uZ0+p.z);}
// lejos primero, cerca al final; dentro de cada edificio, del suelo al tejado
float turno(float x){return (1.0-clamp(log(max(-x,7.0)/7.0)/3.3,0.0,1.0))*0.50;}
vec4 pantalla(vec3 w){
 vec3 X=vec3(w.y,0.0871557*w.x+0.9961947*w.z,-0.9961947*w.x+0.0871557*w.z)-uCam.xyz;float ya=uCam.w,pi=uCam.y*0.28;
 X=vec3(X.x,X.y*cos(pi)-X.z*sin(pi),X.y*sin(pi)+X.z*cos(pi));X=vec3(X.x*cos(ya)-X.z*sin(ya),X.y,X.x*sin(ya)+X.z*cos(ya));
 float L=length(X);vec2 q;bool fuera=false;
 if(uV>0.5){float r=29.94*sqrt(max(0.5-0.5*X.z/L,0.0)),n=length(X.xy);q=(n>1e-6?X.xy/n*r:vec2(0.0))/vec2(20.25,36.0)+0.5;q=(q-vec2(0.5,0.46))*1.10+vec2(0.5,0.46);}
 else{vec2 p=X.xy/max(X.z,0.4)*0.756;float k=length(p);fuera=k>1.29;p*=k<1.2?1.0/(1.0+0.595*k*k):(0.6462+(k-1.2)*0.14)/k;q=p*vec2(1.0,1.7778)*1.03+vec2(0.5,0.4836);}
 return vec4((q-0.5)*2.0*uVis.xy,L/250.0-1.0,(X.z<0.5||fuera)&&uV<0.5?-1.0:1.0);}
`;
// Todo se pinta en gris (r = luz) a unas 500 lineas; el color lo pone despues la "senal"
 const VS=COMUN+`layout(location=0) in vec4 a;layout(location=1) in uint b;uniform float uPx,uGolpe,uEsp,uAlto;out float vL;out vec2 vF;
float h(float n){return fract(sin(n*12.9898)*43758.5453);}
void main(){
 vec3 p=a.xyz*uTam,w=mundo(p);uint tipo=b>>14;float id=float(gl_VertexID)+uB.z*911.0,r1=h(id),r2=h(id+3.7);
 float t0=turno(w.x)+p.z/30.0*0.24+r1*0.09,u=clamp((P-t0)/0.17,0.0,1.0),e=1.0-pow(1.0-u,3.0);
 gl_Position=vec4(2.0,2.0,2.0,1.0);gl_PointSize=0.0;vL=0.0;vF=vec2(1.0);
 if(u<=0.0||w.z<AGUA)return;
 vec3 c=mix(w+vec3(-6.0*r2,-w.y*0.9,0.0),w,floor(e*7.0+0.5)/7.0);   // entran a saltos desde el centro de la calle, linea a linea
 if(uEsp>0.5)c.z=2.0*AGUA-c.z;
 vec4 g=pantalla(c);if(g.w<0.0)return;float L=(g.z+1.0)*250.0;
 vL=(tipo==1u?0.15:tipo==2u?1.0:0.55)*(0.75+0.5*uGolpe)*(uEsp>0.5?0.6:1.0);
 float al=uPx*clamp(16.0/L,1.0,2.6),an=uPx*clamp(60.0/L*(0.5+1.4*r2*r2)*(1.0+5.0*(1.0-u)),2.0,34.0);g.y=(floor(g.y*uAlto*0.5)+0.5)/uAlto*2.0;
 float mx=max(an,al);vF=vec2(an,al)/mx;gl_Position=vec4(g.xy,g.z-min(1.6,L*0.2)/250.0,1.0);gl_PointSize=mx;}`;
 const FS=`#version 300 es
precision highp float;in float vL;in vec2 vF;out vec4 f;void main(){vec2 b=abs(gl_PointCoord*2.0-1.0)/vF;if(b.x>1.0||b.y>1.0)discard;f=vec4(vL,1.0,0.0,1.0)*0.8;}`;
 // Cuerpo de cada edificio: crece del agua al tejado. La cara que mira a camara va quemada; la de la calle, con plantas y ventanas
 const VB=COMUN+`layout(location=0) in vec3 a;uniform float uEsp;out vec3 vP;out float vD;void main(){float t=turno(uB.x)+0.10,alto=clamp((P-t)/0.26,0.0,1.0)*30.0;vec3 p=vec3(0.5,1.5,0.0)+a*(uTam-vec3(1.0,1.8,1.2));p.z=min(p.z,alto);vec3 w=mundo(p);w.z=max(w.z,AGUA);if(uEsp>0.5)w.z=2.0*AGUA-w.z;vec4 g=pantalla(w);vP=p;vD=(g.z+1.0)*250.0;gl_Position=vec4(g.xy,alto<0.5?2.0:g.z,1.0);}`;
 const FB=`#version 300 es
precision highp float;in vec3 vP;in float vD;uniform float uEsp,uCara,uGolpe;uniform vec4 uB;out vec4 f;
float h(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
void main(){float u=uCara>0.5?vP.y:vP.x,z=vP.z,s=h(vec2(uB.z,3.0));vec2 c=vec2(mix(0.75,1.5,s),1.25),q=vec2(u,z)/c,i=floor(q),k=fract(q);
 float cerca=smoothstep(95.0,30.0,vD);
 float ven=step(0.20,k.x)*step(k.x,0.80)*step(0.30,k.y)*step(k.y,0.86),luz=h(i+uB.z),l;
 if(uCara>0.5)l=mix(1.0,luz>0.66?0.85:0.05,max(step(0.6,h(vec2(uB.z,9.0))),smoothstep(60.0,34.0,vD))*ven*cerca);
 else{l=s>0.62?0.98:0.36+0.24*s;l=mix(l,luz>0.70?1.0:0.02,ven*mix(0.35,1.0,cerca));l=mix(l,0.95,step(k.y,0.16)*0.6*cerca);}
 l*=0.80+0.35*uGolpe;f=vec4(l*(uEsp>0.5?0.62:1.0)*mix(1.0,0.75,smoothstep(40.0,170.0,vD))+0.62*(1.0-exp(-max(vD-25.0,0.0)/85.0))*(uEsp>0.5?0.35:1.0),1.0,0.0,1.0);}`;
 // La senal: cinta mal sintonizada. Lineas que se desplazan, luz que se corre a la derecha, blancos quemados y punteado de color del video compuesto
 SH.obra_senal=`uniform vec4 uS,uL;uniform vec2 uTi;   // avance, revelado, tiempo, golpe | punto de fuga x y, aspecto, suelo de las letras
float h(float n){return fract(sin(n*12.9898)*43758.5453);}float h2(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
float vn(float x){float i=floor(x),f=fract(x);f=f*f*(3.0-2.0*f);return mix(h(i),h(i+1.0),f);}
// Los colores salen del render: negro, pizarra y azul hielo en los edificios; azul noche que se aclara hasta gris palido en el cielo
vec3 paleta(float y,float cielo){
 vec3 e=mix(vec3(0.010,0.011,0.015),vec3(0.088,0.094,0.106),smoothstep(0.0,0.26,y));e=mix(e,vec3(0.29,0.33,0.38),smoothstep(0.24,0.50,y));e=mix(e,vec3(0.62,0.74,0.83),smoothstep(0.48,0.78,y));e=mix(e,vec3(0.90,0.93,0.95),smoothstep(0.80,1.0,y));
 vec3 c=mix(vec3(0.003,0.010,0.022),vec3(0.022,0.090,0.215),smoothstep(0.02,0.24,y));c=mix(c,vec3(0.25,0.35,0.51),smoothstep(0.22,0.44,y));c=mix(c,vec3(0.64,0.68,0.72),smoothstep(0.42,0.70,y));c=mix(c,vec3(0.93,0.94,0.95),smoothstep(0.76,1.0,y));return mix(e,c,cielo);}
float fuente(vec2 q){vec4 c=texture(sTD2DInputs[0],q);vec2 d=(q-uL.xy)*vec2(uL.z,1.0);float r=length(d),g=uS.x*(0.60*exp(-abs(d.x)*9.0-d.y*d.y*2600.0)+0.55*exp(-r*r*380.0)+0.25*exp(-r*7.0));
 float al=max(q.y-uL.y,0.0),cielo=0.07+uS.x*(0.16+0.56*exp(-al*(uL.z<1.0?4.6:2.4))+0.07*vn(q.x*13.0+floor(uS.z*1.5)*0.2))*smoothstep(0.62,0.30,al*(uL.z<1.0?1.0:0.55));if(q.y<uL.y)cielo=0.02+0.50*exp(-abs(d.x)*12.0)*exp(d.y*3.0)*uS.x;
 float l=max(mix(cielo,c.r*mix(0.80,0.56,smoothstep(0.35,1.0,uS.x)),clamp(c.g,0.0,1.0)),g);
 // nombre y numero, dentro de la senal: r = letra, g = sombra que la separa del fondo
 vec2 k=q+uTi;vec4 e=texture(sTD2DInputs[2],k);l=max(mix(l,0.03,clamp(e.g*1.5,0.0,1.0)*0.92),e.r*0.70);float dl=uL.w-k.y;
 if(dl>0.0)l=max(l,texture(sTD2DInputs[2],vec2(k.x+sin(k.y*190.0+uS.z*2.4)*(0.002+dl*0.03),uL.w+dl*1.15)).r*0.52*exp(-dl*6.0));
 return l;}
void main(){vec2 uv=vUV.st,R=uTDOutputInfo.res.zw;float t=floor(uS.z*24.0),ln=floor(uv.y*R.y*0.5),sal=floor(t/3.0),mal=mix(1.0,0.20,smoothstep(0.1,0.95,uS.x))*(1.0-uS.y);
 mal+=0.10*uS.w*(1.0-uS.y);
 float ban=floor(ln/9.0+h(sal)*4.0),dx=(h(ln+t*0.61)-0.5)*0.011*(0.35+mal)+(vn(ln*0.05+t*0.13)-0.5)*0.16*mal*mal;
 dx+=step(1.0-0.34*mal,h(ban+sal*7.3))*(h(ban*3.1+sal)-0.5)*0.30*mal;dx+=(mod(ln,2.0)-0.5)*0.0045*(0.4+mal);
 float ls=(ln*2.0+1.0)/R.y,px=1.0/R.x,L=0.0,C=0.0,m=0.0,W=0.0;vec2 q=vec2(uv.x+dx,ls);
 for(int i=0;i<14;i++){float f=float(i),l=fuente(q-vec2(f*2.2*px,0.0));L=max(L,l*exp(-f*0.42));float w=exp(-f*0.13);C+=l*w;W+=w;}C/=W;
 // arrastre: lo que habia en el cuadro anterior se queda pegado a bloques
 float an=mix(26.0,120.0,h(ln*0.77+2.0));vec2 bl=vec2(floor(uv.x*R.x/an+h(ln)*7.0),floor(ln/mix(1.0,3.0,h(floor(ln/3.0)))));float pega=step(1.0-0.55*mal-0.10*(1.0-uS.y),h2(bl+sal*0.37));
 vec4 a=texture(sTD2DInputs[1],uv+vec2((h2(bl+3.1)-0.75)*0.075*(0.25+mal),0.0));L=mix(L,max(L*0.55,a.a*0.985),pega*0.85*(1.0-uS.y));
 // rayitas sueltas en el cielo
 float cel=floor(uv.x*R.x/mix(9.0,26.0,h(ln*1.7))+h(ln)*9.0+t*0.5);L=max(L,step(0.993-0.035*mal-0.02*smoothstep(0.6,1.0,uv.y),h2(vec2(cel,ln+sal*13.0)))*(0.26+0.32*h(cel)));
 float y=smoothstep(0.0,0.92,L),cie=(1.0-clamp(texture(sTD2DInputs[0],q).g,0.0,1.0))*(1.0-clamp(texture(sTD2DInputs[2],q+uTi).g*1.5,0.0,1.0));cie*=smoothstep(-0.01,0.01,q.y-uL.y);vec3 c=paleta(y,cie);
 c=mix(c,paleta(clamp(C*1.05,0.0,1.0),cie),0.28);
 // punteado del video compuesto en los tonos medios
 float x=floor(uv.x*R.x),ph=x*1.5708+floor(ln/6.0)*1.3+t*1.5708,med=smoothstep(0.16,0.45,y)*smoothstep(0.96,0.62,y),b=abs(L-C)*2.2;
 vec3 iris=vec3(sin(ph),sin(ph+2.2),sin(ph+4.3));c+=iris*(0.085*med+0.11*clamp(b,0.0,1.0));
 float hp=h2(vec2(floor(x/4.0),floor(ln/4.0))+floor(sal*0.5)),pt=step(0.66,hp)*med*step(0.0,sin(ph));c=mix(c,hp>0.90?vec3(0.42,0.36,0.26):vec3(0.10,0.20,0.50),pt*0.45);
 c*=0.93+0.07*mod(ln,2.0);c+=(h2(uv*R+t)-0.5)*0.055;fragColor=vec4(clamp(c,0.0,1.0),L);}`;
 // Al final la senal se engancha linea a linea y debajo aparece el visual
 SH.obra_pon=`uniform vec4 uS,uL;float h(float n){return fract(sin(n*12.9898)*43758.5453);}void main(){vec2 u=vUV.st;float l=floor(u.y*110.0),d=length((u-uL.xy)*vec2(uL.z,1.0)),th=h(l)*0.45+h(floor(l/7.0)+5.0)*0.25+d*0.22;float a=uS.y<=0.0?1.0:1.0-smoothstep(th,th+0.10,uS.y*1.05);
 vec3 c=texture(sTD2DInputs[0],u).rgb;c*=smoothstep(0.0,0.10,uS.x);fragColor=vec4(c*a,a);}`;
 let G=null,lod=1,lentos=0,cuenta=0;const o={lista:false,viva:false,P:0,rev:0,base:0};
 const une=(v,f)=>{const p=gl.createProgram(),A=sh(gl.VERTEX_SHADER,v),B=sh(gl.FRAGMENT_SHADER,f);gl.attachShader(p,A);gl.attachShader(p,B);gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS)){console.error('obra',gl.getShaderInfoLog(A),gl.getShaderInfoLog(B),gl.getProgramInfoLog(p));return null}
  const u={},n=gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS);for(let i=0;i<n;i++){const a=gl.getActiveUniform(p,i).name;u[a]=gl.getUniformLocation(p,a)}return{p,u}};
 function monta(){const pt=une(VS,FS),bl=une(VB,FB);if(!pt||!bl)return;const va=gl.createVertexArray();gl.bindVertexArray(va);gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,6*N*8,gl.STATIC_DRAW);const vas=[va],vbo=gl.getParameter(gl.ARRAY_BUFFER_BINDING);
  for(let i=0;i<6;i++){if(i){vas[i]=gl.createVertexArray();gl.bindVertexArray(vas[i])}gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,4,gl.UNSIGNED_SHORT,true,8,i*N*8);gl.enableVertexAttribArray(1);gl.vertexAttribIPointer(1,1,gl.UNSIGNED_SHORT,8,i*N*8+6)}
  // caras de la caja que se ven desde la calle, en cuadricula para que sigan la curva de la lente
  const T=[],C=(f)=>{const n=8,m=12;for(let i=0;i<n;i++)for(let j=0;j<m;j++){const q=(x,y)=>f(x/n,y/m);T.push(...q(i,j),...q(i+1,j),...q(i,j+1),...q(i+1,j),...q(i+1,j+1),...q(i,j+1))}};
  C((x,y)=>[x,0,y]);const n1=T.length/3;C((x,y)=>[0,x,y]);C((x,y)=>[1,x,y]);
  const vb=gl.createVertexArray();gl.bindVertexArray(vb);gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(T),gl.STATIC_DRAW);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,3,gl.FLOAT,false,0,0);gl.bindVertexArray(null);
  G={pt,bl,vas,vb,vbo,puntos:false,cartel:tex(),dicho:'',n1,nb:T.length/3};o.lista=o.viva=true}
 o.trae=async()=>{if(!ok||quieto)return;monta();if(document.fonts)document.fonts.load('800 80px Martian','0123456789').then(()=>{if(G)G.dicho=''},()=>{});
  try{const r=await fetch('media/nube.bin'),b=r.ok&&await r.arrayBuffer();if(b&&b.byteLength===6*N*8&&G&&ok){gl.bindVertexArray(null);gl.bindBuffer(gl.ARRAY_BUFFER,G.vbo);gl.bufferSubData(gl.ARRAY_BUFFER,0,b);G.puntos=true}}catch(e){}};
 // El ROTU ROTO en su sitio definitivo y el numero en el cielo, entre los edificios
 const lz=document.createElement('canvas'),tin=document.createElement('canvas');
 function cartel(w,h,n){const c=n+w+'x'+h;if(G.dicho===c)return;G.dicho=c;const x=lz.getContext('2d'),y=tin.getContext('2d');lz.width=tin.width=w;lz.height=tin.height=h;
  y.drawImage(tc,0,0,w,h);y.font=`800 ${Math.round(w<h?w*.25:h*.21)}px Martian,ui-monospace,Menlo,monospace`;y.textAlign='center';y.textBaseline='middle';y.fillText(n,w/2,h*(w<h?.27:.25));
  y.globalCompositeOperation='source-in';y.fillStyle='#ff0';y.fillRect(0,0,w,h);
  x.fillStyle='#000';x.fillRect(0,0,w,h);x.shadowColor='#0f0';x.shadowBlur=h*.022;for(let i=0;i<3;i++)x.drawImage(tin,0,0);
  gl.activeTexture(gl.TEXTURE0);subir(G.cartel,lz)}
 o.suelta=()=>{if(!G)return;o.viva=false;for(const v of[...G.vas,G.vb])gl.deleteVertexArray(v);gl.deleteBuffer(G.vbo);gl.deleteTexture(G.cartel.t);gl.deleteProgram(G.pt.p);gl.deleteProgram(G.bl.p);if(o.prof)gl.deleteRenderbuffer(o.prof);G=null;for(const k of['obra','obra0','obra1'])if(F[k]){gl.deleteTexture(F[k].t);gl.deleteFramebuffer(F[k].f);delete F[k]}};
 // Avance de la calle respecto al instante de arranque: acelera mientras se monta y luego sigue al video
 const avance=vert=>{if(retenida)return-46*(1-o.P*o.P);const v=vids[calleN()],i=v&&v.v?v.v.currentTime*24-1:0;return Math.min(60,Math.max(0,i))*(vert?1.4743:1.3333)};
 o.pinta=(t,dt)=>{if(!G)return;const vert=calleN()==='calle_v',s=W/H,a=vert?.5625:16/9,z=s>1?1.10:1.05,vx=s>a?z:z*a/s,vy=s>a?z*s/a:z;
  if(++cuenta>5&&dt>.034&&++lentos>12&&lod>.35){lod*=.7;lentos=0}
  const c=camara(),k=vert?1:1-o.rev,cam=[c[0]*k,c[1]*k,c[2]*k,c[3]*k],L=vert?EDIF.v:EDIF.h,av=avance(vert),golpe=suena?R.bombo:0;
  // punto de fuga en pantalla, para la luz
  const fy=vert?.46+(.5-.0872*14.97/36-.46)*1.1:.4836-.0875*.756*1.7778*1.03,lx=.5-cam[3]*(vert?.8:.7)*vx,ly=.5+(fy-.5)*vy;o.fuga=ly;
  const un={uS:[o.P,o.rev,t%600,golpe],uL:[lx,ly,s,base],uTi:[tilt.x*.022,tilt.y*.012]};
  const echa=()=>{gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);pasa('obra_pon',[o.S],null,un);o.pintada=true;gl.disable(gl.BLEND);gl.clearColor(0,0,0,1)};
  if(!retenida&&o.S&&(o.salta=!o.salta))return echa();   // al abrirse ya se pinta tambien la calle: la cinta se rehace un cuadro si y otro no
  // unas 500 lineas de alto en horizontal, 760 en vertical: grano de cinta y ligero para el movil
  const h=Math.round((vert?600:520)/4)*4,w=Math.round(h*s/4)*4,D=fb('obra',w,h);gl.bindFramebuffer(gl.FRAMEBUFFER,D.f);if(!D.rb){if(o.prof)gl.deleteRenderbuffer(o.prof);D.rb=o.prof=gl.createRenderbuffer();gl.bindRenderbuffer(gl.RENDERBUFFER,D.rb);gl.renderbufferStorage(gl.RENDERBUFFER,gl.DEPTH_COMPONENT16,w,h);gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.RENDERBUFFER,D.rb)}
  gl.viewport(0,0,w,h);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LEQUAL);gl.disable(gl.BLEND);
  const pon_=(q)=>{gl.useProgram(q.p);const u=q.u;gl.uniform4fv(u.uCam,cam);gl.uniform4f(u.uVis,vx,vy,s,0);gl.uniform1f(u.P,o.P);gl.uniform1f(u.uV,vert?1:0);gl.uniform1f(u.uZ0,vert?-2.52:-1.5113);gl.uniform1f(u.uGolpe,golpe);return u};
  const cada=(u,f)=>{for(let i=0;i<L.length;i+=3){const e=L[i]-1,x=L[i+2]+av;if(x>13||x<-215)continue;gl.uniform4f(u.uB,x,L[i+1],i%97,0);gl.uniform3fv(u.uTam,TAM[e]);f(e,Math.max(3,-x),x,L[i+1])}};
  let u=pon_(G.bl);gl.bindVertexArray(G.vb);for(const r of[1,0]){gl.uniform1f(u.uEsp,r);cada(u,(e,d,x,l)=>{if(vert||x<(l?-13:-2)){gl.uniform1f(u.uCara,0);gl.drawArrays(gl.TRIANGLES,0,G.n1);gl.uniform1f(u.uCara,1);gl.drawArrays(gl.TRIANGLES,G.n1,G.nb-G.n1)}})}
  u=pon_(G.pt);gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);gl.depthMask(false);gl.uniform1f(u.uPx,1);gl.uniform1f(u.uAlto,h);
  if(G.puntos)for(const r of[1,0]){gl.uniform1f(u.uEsp,r);cada(u,(e,d)=>{gl.bindVertexArray(G.vas[e]);gl.drawArrays(gl.POINTS,0,Math.round(N*lod*(r?.25:.6)*Math.min(1,Math.max(.10,28/d))))})}
  gl.depthMask(true);gl.disable(gl.DEPTH_TEST);gl.disable(gl.BLEND);gl.bindVertexArray(null);
  cartel(w,h,String(Math.round(o.P*100)).padStart(2,'0'));o.v=(o.v||0)^1;o.S=pasa('obra_senal',[D,fb('obra'+(o.v^1),w,h),G.cartel],fb('obra'+o.v,w,h),un);
  echa()};
 return o})();
