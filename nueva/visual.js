'use strict';
// ---------- Ajustes rapidos (mismos valores que los faders) ----------
const MUSICA='media/musica.mp3';
let cancion=null,pideC=false;const bajaCancion=()=>{if(pideC)return;pideC=true;fetch(MUSICA,{priority:'low'}).then(r=>r.ok?r.blob():null).then(b=>{if(b)cancion=URL.createObjectURL(b.type.startsWith('audio')?b:new Blob([b],{type:'audio/mpeg'}))}).catch(()=>{})};   // si se toca antes de que baje, suena directa desde el archivo
const LOOPS=[['plano',16],['neon',16],['negativo',16],['grito',2],['playa',16],['sombra',16],['barras',16],['cara',16]];  // pads 1 a 8: video y tiempos por vuelta
const VASCA=[0,1,2],VASCA2=[3,4,5,6,7], CAMBIO=4, REPOSO=.06, BPM_SIN_SONIDO=100;
const MESA={
 calle:[['luces','Luces',0,1,2.5,'bombo'],['cielo','Cielo',0,1,3,'bombo'],['blanco','Horizonte',0,1,2.2,''],['camara','Cámara',0,1,2,'bombo']],
 vasca:[['vluz','Luces',0,1,2,'bombo'],['vcaos','Caos',0,.2,1,''],['vhat','Hi-hats',0,1,2.5,'hihat'],['vdes','Destello',0,1,3,'bombo']],
 paella:[['pest','Estrobo',0,1,1,'bombo'],['pcaos','Caos',0,.5,1,''],['pgol','Golpes',0,.3,1,''],['pluz','Luz',.05,.35,1,'']],
 webi:[['rojo','Rojo',0,1,2.5,'bombo'],['verde','Verde',0,1,2.5,'hihat'],['neutra','Neutra',0,1,2.2,''],['wdes','Destello',0,1,3,'bombo']]};
MESA.loops=MESA.vasca;
const M={};for(const l of Object.values(MESA))for(const f of l)M[f[0]]=f[3];
const quieto=matchMedia('(prefers-reduced-motion:reduce)').matches;
const $=s=>document.querySelector(s); let cv=$('#gl');
const chico=innerWidth<900||matchMedia('(pointer:coarse)').matches;
let RW=1280, RH=720;
const cl=(x,a=0,b=1)=>Math.max(a,Math.min(b,x));

// ---------- WebGL ----------
const gl=cv.getContext('webgl2',{alpha:false,antialias:false,depth:false,powerPreference:'high-performance'});
let ok=!!gl; const flota=ok&&(gl.getExtension('EXT_color_buffer_float')||gl.getExtension('EXT_color_buffer_half_float'));
function cae(){if(!ok)return;ok=false;const n=cv.cloneNode(false);n.style.backgroundImage='url(media/ciudad.jpg)';cv.replaceWith(n);cv=n}   // sin WebGL2, o abierta con doble clic: imagen fija
const CAB=`#version 300 es
precision highp float;precision highp int;precision highp sampler2D;
in vec3 vUV;out vec4 fragColor;struct Inf{vec4 res;};uniform Inf uTDOutputInfo;
#define TDOutputSwizzle(x) (x)
`;
const atlas=(c,f)=>`vec3 Q(int i,vec2 u){u=clamp(u,vec2(0.003,0.005),vec2(0.997,0.995));return NIT(0,(vec2(float(i%${c}),float(${f-1}-i/${c}))+u)/vec2(${c}.0,${f}.0)).rgb;}
float G(int i,vec2 u){return Q(i,u).g;}`;
function sh(t,s){const o=gl.createShader(t);gl.shaderSource(o,s);gl.compileShader(o);return o}
const progs={};
// En pantallas grandes los videos se estiran: se recupera el detalle con un enfoque fino, a un pixel del video original
const NIT=chico?'#define NIT(k,u) texture(sTD2DInputs[k],u)\n':'vec4 NIT_(sampler2D s,vec2 u){vec2 p=1.0/vec2(textureSize(s,0));vec4 c=texture(s,u);return max(c+(c-0.25*(texture(s,u+vec2(p.x,0.0))+texture(s,u-vec2(p.x,0.0))+texture(s,u+vec2(0.0,p.y))+texture(s,u-vec2(0.0,p.y))))*0.9,0.0);}\n#define NIT(k,u) NIT_(sTD2DInputs[k],u)\n';
// Los programas se mandan compilar todos a la vez al empezar (el movil lo hace en otro hilo) y se rematan al usarlos
const paral=gl&&gl.getExtension('KHR_parallel_shader_compile'),crudos={};
function crudo(n,ent){if(crudos[n])return crudos[n];
 let s=SH[n].replace(/ATLAS\((\d),(\d)\)/,(_,a,b)=>atlas(+a,+b));
 if(n.startsWith('webi'))s=s.replace('vec3 Q(int i,vec2 u){','uniform float uAn;vec3 Q(int i,vec2 u){u.x=(u.x-0.5)/uAn+0.5;float fu=step(0.0,u.x)*step(u.x,1.0);').replace(').rgb;}',').rgb*fu;}');   // la version vertical solo trae la franja central
 if(n==='loops_luces'||n==='loops_brillos')s=s.replace('texture(sTD2DInputs[0],uv).rgb:texture(sTD2DInputs[1],uv).rgb','NIT(0,vec2((uv.x-0.5)/uAn+0.5,uv.y)).rgb:NIT(1,vec2((uv.x-0.5)/uAn+0.5,uv.y)).rgb').replace(/uniform /,'uniform float uAn;uniform ');
 if(n==='paella')s=s.replace('vec3 t=texture(sTD2DInputs[0],uv).rgb;','vec3 t=NIT(0,uv).rgb;');
 s=CAB+`uniform sampler2D sTD2DInputs[${ent}];uniform Inf uTD2DInfos[${ent}];\n`+NIT+s;
 const p=gl.createProgram(),f=sh(gl.FRAGMENT_SHADER,s);gl.attachShader(p,sh(gl.VERTEX_SHADER,'#version 300 es\nin vec2 p;out vec3 vUV;void main(){vUV=vec3(p*.5+.5,0.);gl_Position=vec4(p,0.,1.);}'));gl.attachShader(p,f);gl.bindAttribLocation(p,0,'p');gl.linkProgram(p);return crudos[n]={p,f}}
function prog(n,ent){if(progs[n])return progs[n];const{p,f}=crudo(n,ent);
 if(!gl.getProgramParameter(p,gl.LINK_STATUS))console.error(n,gl.getShaderInfoLog(f),gl.getProgramInfoLog(p));
 const u={},c=gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS);for(let i=0;i<c;i++){const a=gl.getActiveUniform(p,i);u[a.name]=gl.getUniformLocation(p,a.name)}
 for(let i=0;i<ent;i++)u[`sTD2DInputs[${i}]`]=gl.getUniformLocation(p,`sTD2DInputs[${i}]`);
 return progs[n]={p,u,ent}}
function tex(w=1,h=1,fl=false){const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);
 for(const[a,b]of[[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE],[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR]])gl.texParameteri(gl.TEXTURE_2D,a,b);
 fl&&flota?gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA16F,w,h,0,gl.RGBA,gl.HALF_FLOAT,null):gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA8,w,h,0,gl.RGBA,gl.UNSIGNED_BYTE,null);return{t,w,h}}
function fbo(w,h,fl){const o=tex(w,h,fl);o.f=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,o.f);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,o.t,0);gl.clearColor(0,0,0,1);gl.clear(gl.COLOR_BUFFER_BIT);return o}
const F={},fb=(n,w,h,fl)=>F[n]&&F[n].w===w&&F[n].h===h?F[n]:(F[n]&&(gl.deleteTexture(F[n].t),gl.deleteFramebuffer(F[n].f)),F[n]=fbo(w,h,fl));
function subir(o,src){gl.bindTexture(gl.TEXTURE_2D,o.t);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,src);o.w=src.videoWidth||src.width;o.h=src.videoHeight||src.height}
let franja=0;   // en vertical, de los visuales apaisados solo se ve el centro: parte del ancho que se calcula (0 = todo)
// pasa(shader, texturas de entrada, destino, uniforms)
function pasa(n,ent,dst,un={}){const P=prog(n,ent.length);gl.useProgram(P.p);gl.bindFramebuffer(gl.FRAMEBUFFER,dst?dst.f:null);const w=dst?dst.w:cv.width,h=dst?dst.h:cv.height;gl.viewport(0,0,w,h);
 ent.forEach((e,i)=>{gl.activeTexture(gl.TEXTURE0+i);gl.bindTexture(gl.TEXTURE_2D,e.t);const l=P.u[`sTD2DInputs[${i}]`]||(i===0&&P.u.sTD2DInputs);if(l)gl.uniform1i(l,i);const r=P.u[`uTD2DInfos[${i}].res`];if(r)gl.uniform4f(r,1/e.w,1/e.h,e.w,e.h)});
 if(P.u['uTDOutputInfo.res'])gl.uniform4f(P.u['uTDOutputInfo.res'],1/w,1/h,w,h);
 for(const k in un){const l=P.u[k],v=un[k];if(l)v.length===undefined?gl.uniform1f(l,v):gl['uniform'+v.length+'fv'](l,v)}
 const fr=dst&&franja&&w>400;if(fr){gl.enable(gl.SCISSOR_TEST);gl.scissor(Math.floor(w*(1-franja)/2),0,Math.ceil(w*franja),h)}
 gl.drawArrays(gl.TRIANGLES,0,3);if(fr)gl.disable(gl.SCISSOR_TEST);return dst}
SH.gauss=`uniform vec3 uG;
void main(){vec3 d=vec3(0.0);vec4 a=vec4(0.0);float w=0.0;for(int i=-12;i<=12;i++){float x=float(i)/12.0*2.5,g=exp(-0.5*x*x);a+=texture(sTD2DInputs[0],vUV.st+uG.xy*x*uG.z)*g;w+=g;}fragColor=a/w;}`;
SH.copia='void main(){fragColor=vec4(texture(sTD2DInputs[0],vUV.st).rgb,1.0);}';
// Salida: recorte a pantalla, corte por franjas entre visuales, rotulo con reflejo y oscurecido para el texto
// Calle en vertical, en 3D. calle_v.mp4 trae: el render final | la silueta de los edificios, el cielo sin ellos, cuanto usarlo y la distancia (de la misma escena de Blender).
// Fondo: cielo y agua. Encima, los edificios como malla con volumen, vista desde una camara virtual con la misma lente ojo de pez.
const CALLE=`uniform vec4 uK,uN,uCam;   // uCam: x lateral, y altura, z avance (metros), w giro
const vec2 SEN=vec2(20.25,36.0),CEN=vec2(0.5,0.46);const float FO=14.97;const vec3 UP=vec3(0.0,0.99619,0.08716);
vec3 rayo(vec2 u){vec2 m=(u-0.5)*SEN;float r=length(m),h=min(r/(2.0*FO),0.999),s=2.0*h*sqrt(1.0-h*h);return vec3(r>1e-5?m/r*s:vec2(0.0),1.0-2.0*h*h);}
vec2 pant(vec3 X){float L=length(X),r=2.0*FO*sqrt(max(0.5-0.5*X.z/L,0.0)),n=length(X.xy);return (n>1e-6?X.xy/n*r:vec2(0.0))/SEN+0.5;}
vec3 tono(vec2 u){u=1.0-abs(1.0-abs(u));return texture(sTD2DInputs[0],vec2(clamp(u.x,0.001,0.998)*0.625,clamp(u.y,0.001,0.999))).rgb;}
vec3 nitido(vec2 q){vec2 p=1.0/vec2(1080.0,1920.0);vec3 c=tono(q),s=tono(q+vec2(p.x,0.0))+tono(q-vec2(p.x,0.0))+tono(q+vec2(0.0,p.y))+tono(q-vec2(0.0,p.y));return max(c+(c-s*0.25)*0.7,0.0);}
vec3 luzes(vec3 c,vec2 fc){float k=uK.x,az=max(c.b-max(c.r,c.g),0.0);
 c+=az*vec3(-0.2,0.05,0.9)*(uN.y-1.0);c*=mix(0.80,1.22,k)*mix(0.35,1.0,min(uN.x,1.0))*(1.0+max(uN.x-1.0,0.0)*0.6);
 float l=dot(c,vec3(0.333));c+=c*smoothstep(0.35,0.9,l)*0.5*(uN.z-1.0+0.4*k);c=c/(1.0+max(c-0.85,0.0));
 vec3 z=fract(vec3(fc.xyx)*0.1031+fract(uK.y*7.3));z+=dot(z,z.yzx+33.33);return c+(fract((z.x+z.y)*z.z)-0.5)*0.028;}
`;
const FONDO_=`vec3 plano(vec2 u){u=clamp(u,vec2(0.006),vec2(0.994));return texture(sTD2DInputs[0],vec2(0.625+u.x*0.25,u.y*0.4)).rgb;}
float velo(vec2 u){u=clamp(u,vec2(0.012),vec2(0.988));return texture(sTD2DInputs[0],vec2(0.875+u.x*0.125,0.2+u.y*0.2)).g;}
`;
SH.calle_v=CALLE+FONDO_+`void main(){vec3 d=rayo((vUV.xy-CEN)/1.10+CEN);float ya=uCam.w,pi=uCam.y*0.28;
 d=vec3(d.x*cos(ya)+d.z*sin(ya),d.y,-d.x*sin(ya)+d.z*cos(ya));d=vec3(d.x,d.y*cos(pi)+d.z*sin(pi),-d.y*sin(pi)+d.z*cos(pi));
 float caida=-dot(d,UP);vec3 c;
 if(caida>0.003){vec2 q=pant(uCam.xyz+d*(0.73+dot(uCam.xyz,UP))/caida);vec2 f=max(-q,q-1.0);c=nitido(q)*(1.0-smoothstep(0.10,0.45,max(f.x,f.y*0.6)));}
 else{vec2 q=pant(d);c=mix(nitido(q),plano(q)*(1.0-0.7*smoothstep(0.22,0.55,abs(d.x))*smoothstep(0.40,0.0,d.y)),velo(q));}
 fragColor=vec4(luzes(c,gl_FragCoord.xy),1.0);}`;
let casas=null;
function ciudad(dst,x,un){                      // dibuja los edificios encima de dst
 if(!casas){const vs='#version 300 es\nprecision highp float;precision highp sampler2D;uniform sampler2D sTD2DInputs[1];in vec2 g;out vec2 q;'+CALLE+`
  void main(){q=g;vec2 t=(floor(clamp(g,0.0,0.999)*vec2(216.0,384.0))+0.5)/vec2(216.0,384.0);float e=textureLod(sTD2DInputs[0],vec2(0.875+t.x*0.125,t.y*0.2),0.0).g;
  vec3 X=rayo(g)*25.0*(1.0/max(e,0.06)-1.0)-uCam.xyz;float ya=uCam.w,pi=uCam.y*0.28;
  X=vec3(X.x,X.y*cos(pi)-X.z*sin(pi),X.y*sin(pi)+X.z*cos(pi));X=vec3(X.x*cos(ya)-X.z*sin(ya),X.y,X.x*sin(ya)+X.z*cos(ya));
  vec2 u=(pant(X)-CEN)*1.10+CEN;gl_Position=vec4(u*2.0-1.0,length(X)/250.0-1.0,1.0);}`;
  const fs='#version 300 es\nprecision highp float;precision highp sampler2D;uniform sampler2D sTD2DInputs[1];in vec2 q;out vec4 fragColor;'+CALLE+FONDO_+`
  void main(){vec2 m=1.0-abs(1.0-abs(q)),u=clamp(m,vec2(0.003,0.002),vec2(0.997,0.998));float a=smoothstep(0.25,0.75,texture(sTD2DInputs[0],vec2(0.625+u.x*0.375,0.4+u.y*0.6)).g);
  // los destellos sobre el cielo van en la capa de su edificio: se mueven con el y no se cortan
  vec3 g=a<0.98?max(tono(q)-plano(m)-0.02,0.0)*velo(m)*step(0.475,q.y)*step(max(abs(q.x-0.5),0.0),0.5):vec3(0.0);if(a<0.02&&dot(g,vec3(1.0))<0.03)discard;
  vec2 f=max(-q,q-1.0);vec3 c=a>0.0?luzes(nitido(q)*(1.0-smoothstep(0.10,0.45,max(f.x,f.y*0.6))),gl_FragCoord.xy):vec3(0.0);fragColor=vec4(c*a+g*(1.0-a)*mix(0.8,1.3,uK.x)*min(uN.x,1.5),a);}`;
  const p=gl.createProgram(),A=sh(gl.VERTEX_SHADER,vs),B=sh(gl.FRAGMENT_SHADER,fs);gl.attachShader(p,A);gl.attachShader(p,B);gl.bindAttribLocation(p,0,'g');gl.linkProgram(p);
  if(!gl.getProgramParameter(p,gl.LINK_STATUS)){console.error('malla',gl.getShaderInfoLog(A),gl.getShaderInfoLog(B),gl.getProgramInfoLog(p));casas={};return}
  const nx=200,ny=150,x0=-.35,x1=1.35,y0=.44,y1=1.04,P=new Float32Array((nx+1)*(ny+1)*2),T=[];
  for(let j=0;j<=ny;j++)for(let i=0;i<=nx;i++){const o=(j*(nx+1)+i)*2;P[o]=x0+(x1-x0)*i/nx;P[o+1]=y0+(y1-y0)*j/ny}
  for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){const a=j*(nx+1)+i;T.push([Math.hypot((x0+(x1-x0)*(i+.5)/nx-.5)*.56,y0+(y1-y0)*(j+.5)/ny-.46),a,a+1,a+nx+1,a+1,a+nx+2,a+nx+1])}
  T.sort((a,b)=>a[0]-b[0]);const I=new Uint32Array(T.length*6);T.forEach((t,k)=>{for(let m=0;m<6;m++)I[k*6+m]=t[m+1]});   // del fondo de la calle hacia fuera
  const va=gl.createVertexArray();gl.bindVertexArray(va);gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,P,gl.STATIC_DRAW);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0);
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,I,gl.STATIC_DRAW);gl.bindVertexArray(null);
  casas={p,va,n:I.length,u:{}};for(const k of['uK','uN','uCam','sTD2DInputs[0]'])casas.u[k]=gl.getUniformLocation(p,k)}
 if(!casas.p)return;
 gl.bindFramebuffer(gl.FRAMEBUFFER,dst.f);if(!dst.rb){dst.rb=gl.createRenderbuffer();gl.bindRenderbuffer(gl.RENDERBUFFER,dst.rb);gl.renderbufferStorage(gl.RENDERBUFFER,gl.DEPTH_COMPONENT16,dst.w,dst.h);gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.RENDERBUFFER,dst.rb)}
 gl.viewport(0,0,dst.w,dst.h);gl.useProgram(casas.p);gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,x.t);gl.uniform1i(casas.u['sTD2DInputs[0]'],0);for(const k in un)gl.uniform4fv(casas.u[k],un[k]);
 gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LEQUAL);gl.clear(gl.DEPTH_BUFFER_BIT);gl.enable(gl.BLEND);gl.blendFuncSeparate(gl.ONE,gl.ONE_MINUS_SRC_ALPHA,gl.ZERO,gl.ONE);
 gl.bindVertexArray(casas.va);gl.drawElements(gl.TRIANGLES,casas.n,gl.UNSIGNED_INT,0);gl.bindVertexArray(null);gl.disable(gl.BLEND);gl.disable(gl.DEPTH_TEST)}
SH.salida=`uniform float mixv,seed,brk,txt,base,dim,k,t,semilla;uniform vec4 uAsp;uniform vec2 uZ,uTilt,uFon;
float h1(float n){return fract(sin(n*12.9898)*43758.5453);}
float vn(float x){float i=floor(x),f=fract(x);f=f*f*(3.0-2.0*f);return mix(h1(i),h1(i+1.0),f)*2.0-1.0;}
// en vertical, los planos horizontales se alejan un poco (z) para que se vea al personaje entero
// fondo: 0 calle (punto de fuga), 1 persona en el centro, 2 suelo. Lo cercano se mueve mas que lo lejano
float cerca(vec2 q,float tipo){
 if(tipo<-0.5||tipo>0.5)return 0.0;   // -1 ya se mueve en 3D de verdad; del resto de visuales, ninguno se mueve
 if(tipo<0.5){vec2 d=(q-vec2(0.5,0.335))*vec2(1.78,1.0);return 1.5*length(d)-0.10;}              // calle: la distancia al punto de fuga es la cercania
 vec2 d=(q-vec2(0.5,0.45))*vec2(1.78,1.0);float p=exp(-dot(d,d)/0.11);
 return tipo<1.5?0.95*p-0.25:0.55*p+0.75*(1.0-q.y)-0.35;}
vec3 toma(int i,vec2 u,float a,float z){float s=uAsp.x;vec2 q=u-0.5;if(z>1.0)q=(q-vec2(0.0,0.09))*z;if(s>a)q.y*=a/s;else q.x*=s/a;q=q/(s>1.0?1.10:1.05)+0.5;float tp=i==0?uFon.x:uFon.y;vec2 q0=q;q+=uTilt*cerca(q0,tp)*(uAsp.x>1.0?vec2(0.036,0.030):vec2(0.15,0.08));q+=uTilt*cerca(q,tp)*vec2(0.012,0.008);
 vec3 c=i==0?texture(sTD2DInputs[0],q).rgb:texture(sTD2DInputs[1],q).rgb;return z>1.0?c*smoothstep(0.0,0.10,q.y)*smoothstep(1.0,0.92,q.y):c;}
void main(){vec2 uv=vUV.st;float n1=floor(uv.y*9.0+h1(seed)*3.0),n2=floor(uv.y*34.0);
 float sl=(h1(n1+seed)-0.5)*step(0.45,h1(n1*3.1+seed))+(h1(n2+seed*1.7)-0.5)*0.5*step(0.72,h1(n2*1.3+seed));vec2 us=uv+vec2(sl*brk,0.0);
 // el corte por franjas es solo de las letras: el fondo cambia con un fundido limpio
 vec3 col=toma(1,uv,uAsp.z,uZ.y);if(mixv<1.0)col=mix(toma(0,uv,uAsp.y,uZ.x),col,smoothstep(0.0,1.0,mixv));
 if(txt>0.0){us+=uTilt*vec2(0.022,0.012);float a=texture(sTD2DInputs[2],us).a;vec3 L=mix(vec3(0.61,0.83,0.98),vec3(1.0),k*0.7);float d=base-us.y;
  if(d>0.0){vec2 r=vec2(us.x-uTilt.x*0.018+(sin(uv.y*uTDOutputInfo.res.w*0.11+t*2.4)*0.35+vn(uv.y*60.0+t*1.5))*(0.003+d*0.07),base+d*1.15);col+=L*texture(sTD2DInputs[2],r).a*exp(-d*8.0)*(0.22+0.5*k)*txt;}
  float cl=dot(col,vec3(0.333));col=mix(col,mix(L*(0.72+0.28*k),vec3(0.01,0.05,0.12),smoothstep(0.42,0.62,cl)),a*txt);}   // sobre lo claro, letra oscura
 vec2 so=(uv-vec2(uAsp.x>1.0?0.33:0.45,uAsp.x>1.0?0.50:0.56))/vec2(uAsp.x>1.0?0.36:0.62,0.30);col*=1.0-(uFon.y<-0.5?0.26:0.58)*dim*exp(-dot(so,so));   // sombra detras del titular
 col*=1.0-dim*0.72*smoothstep(0.42,0.02,uv.y);col*=1.0-0.55*smoothstep(0.86,1.0,uv.y);fragColor=vec4(col,1.0);}`;
let tText,tAgx;
if(ok){const b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0);
 gl.disable(gl.DITHER);gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,true);gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL,gl.NONE);tText=tex();tAgx=tex();
 cv.addEventListener('webglcontextlost',cae);
 const im=new Image;im.onload=()=>{try{gl.activeTexture(gl.TEXTURE0);subir(tAgx,im)}catch(e){cae()}};im.src='media/agx.png'}

// ---------- Videos ----------
MESA.vasca2=MESA.vasca;let via=false;   // via: la musica baja antes que los videos
const ver_=n=>chico&&innerHeight>innerWidth?n+'_v':n,calleN=()=>ver_('calle');   // en vertical, el render acabado del reel a 1080x1920
const vids={};let gesto=false,cuadro=0,retenida=false;
// Sin un toque, el iPhone puede negarse a reproducir hasta los videos mudos. Entonces se deja una foto del visual y al primer toque arrancan todos
const caja=document.createElement('div');caja.setAttribute('aria-hidden','true');caja.style.cssText='position:fixed;left:0;top:0;width:2px;height:2px;overflow:hidden;opacity:.01;pointer-events:none;z-index:1';document.body.append(caja);
const loop_=n=>chico&&innerWidth/innerHeight<.72?n+'_v':n;   // Vasca en vertical: solo la franja central (864 de 1920), que es lo que se ve
const bote={};function nuevoV(n){if(bote[n])return bote[n];const e=document.createElement('video');e.muted=e.defaultMuted=e.loop=e.playsInline=true;for(const a of['muted','playsinline','webkit-playsinline'])e.setAttribute(a,'');e.preload='auto';e.style.cssText='position:absolute;width:2px;height:2px';caja.append(e);bote[n]=e;return e}
const pon=v=>{if(quieto&&!gesto||v.frenado||v.pide)return;v.pide=true;const p=v.play();if(p)p.then(()=>{v.pide=false},e=>{v.pide=false;if(e.name==='NotAllowedError')v.frenado=true});else v.pide=false};
// Con el ahorro de bateria el iPhone frena los videos hasta un toque: entonces, y solo entonces, se desbloquean todos con ese toque
let libresV=false;function desbloquea(){if(libresV||!Object.values(bote).some(e=>e.frenado))return;libresV=true;for(const n in bote){const e=bote[n],o=vids[n];e.frenado=false;e.pide=false;if(e.src){const p=e.play();if(p)p.then(()=>{if(!o||o.uso<cuadro-20)e.pause()},()=>{})}else e.load()}}
// Para entrar se usa una version ligera de la calle (1 MB); en ordenador, la buena baja al final y la releva sin corte; en movil se queda esta, que es la que mueve con soltura
const red=navigator.connection||{},floja=red.saveData||red.downlink<2||/[23]g/.test(red.effectiveType||'');   // solo con mala red el ordenador entra con la ligera
const LIGERO=chico?{calle:'_l',calle_v:'_h',cielo:'_m'}:floja?{calle:'_l',cielo:'_m'}:{};
async function mejora(n){const o=vids[n];if(!o||!o.v||n==='cielo'&&chico)return;try{const q=await fetch('media/'+n+'.mp4'+(n==='calle_v'?'?v=6':'?v=45'));if(!q.ok)return;const b=await q.blob(),a=o.v;delete bote[n];const e=nuevoV(n);bote[n]=a;
  const fuera=()=>{e.removeAttribute('src');e.load();e.remove()};e.src=URL.createObjectURL(new Blob([b],{type:'video/mp4'}));e.load();e.play().catch(()=>{});
  for(let k=0;k<100&&e.readyState<2;k++)await espera(50);if(e.readyState<2||a.frenado)return fuera();
  e.currentTime=a.currentTime%e.duration;await espera(60);for(let k=0;k<100&&(e.seeking||e.readyState<2);k++)await espera(20);if(e.seeking||a.frenado)return fuera();
  e.playbackRate=a.playbackRate;o.v=bote[n]=e;o.buena=true;a.pause();a.removeAttribute('src');a.load();a.remove()}catch(x){}}
function video(n){if(vids[n])return vids[n];const o=vids[n]={n,x:tex(),v:null,last:-1,uso:0};
 o.pr=(async()=>{const url='media/'+n+(LIGERO[n]||'')+'.mp4'+(n==='calle_v'?'':'?v=45'),v=nuevoV(n);let src=url;
  try{const r=await fetch(url);if(r.ok){const l=r.body.getReader(),p=[];o.tot=+r.headers.get('Content-Length')||0;for(;;){const{done,value}=await l.read();if(done)break;p.push(value);o.rec=(o.rec||0)+value.length}src=URL.createObjectURL(new Blob(p,{type:'video/mp4'}))}}catch(e){}
  v.src=src;await new Promise(r=>{v.onloadeddata=r;v.onerror=r;setTimeout(r,1800);v.load();if(n.startsWith('calle'))pon(v)});o.v=v})();return o}
// Usa un video este cuadro: lo mantiene en marcha y enganchado al ritmo (tiempos por vuelta; 0 = velocidad normal)
function usa(n,tiempos=0){const o=video(n),v=o.v;o.uso=cuadro;if(!v)return o;if(v.paused&&!(retenida&&o.quieta))pon(v);if(v.readyState<2)return o;
 if(retenida&&tiempos!==8&&n.startsWith('calle')){if(!o.quieta){o.quieta=true;v.pause();v.currentTime=.045}}   // mientras se monta la calle, el video espera en su primer cuadro
 else 
 if(tiempos){const d=v.duration,quiere=(R.tiempo/tiempos)%1;let e=quiere-v.currentTime/d;e-=Math.round(e);const r=cl(d/(tiempos*60/R.bpm)*(1+cl(e*2.5,-.35,.35)),.25,4);if(Math.abs(v.playbackRate-r)>(chico?.08:.02)&&(!chico||!o.tr||t0-o.tr>1.2)){v.playbackRate=r;o.tr=t0}}   // en el telefono, cambiar la velocidad a cada cuadro da tirones
 if(quieto&&v.currentTime===0&&!v.seeking)v.currentTime=.5;
 const nuevo=v.currentTime>0&&!v.seeking&&v.currentTime!==o.last&&(o.last<0||Math.floor(v.currentTime*(n==='calle'?48:24)+.01)!==Math.floor(o.last*(n==='calle'?48:24)+.01));   // los videos van a 24 (la calle de ordenador, a 48): solo se sube cada fotograma una vez
 if(nuevo){try{gl.activeTexture(gl.TEXTURE0);subir(o.x,v);o.last=v.currentTime;o.sub=(o.sub||0)+1}catch(e){cae()}}
 // Con el ahorro de bateria el iPhone no deja reproducir sin tocar: se avanza a mano, saltando de fotograma en fotograma
 if(v.frenado&&!quieto&&!v.seeking&&v.duration){const p=tiempos?(R.tiempo/tiempos)%1:(t0/v.duration)%1;v.currentTime=Math.max(.01,p*v.duration)}return o}
const listo=o=>o.last>=0;
function recoge(){for(const o of Object.values(vids))if(o.v&&o.uso<cuadro-20&&!o.v.paused)o.v.pause()}
const mini=document.createElement('canvas');mini.width=8;mini.height=5;const mx=mini.getContext('2d',{willReadFrequently:true});let tin=[.0,.08,.5];
function tinte(v){try{mx.drawImage(v,0,0,8,5);const d=mx.getImageData(0,0,8,5).data,s=[0,0,0];for(let i=0;i<d.length;i+=4)for(let j=0;j<3;j++)s[j]+=Math.pow(d[i+j]/255,2.2)/40;tin=s}catch(e){}}

// ---------- Ritmo: el detector de breakdancer/ritmo ----------
class Ritmo{
 constructor(){this.t=0;this.pg=[.02,.005];this.ant=[0,0];this.med=[0,0];this.ult=[-9,-9];this.golpes=[];this.bpm=BPM_SIN_SONIDO;this.tiempo=0;this.bombo=0;this.hihat=0;this.zx=0;this.zy=0}
 banda(i,x,dt,umbral,espera){this.pg[i]=Math.max(x,this.pg[i]*Math.exp(-dt/6),i===0?.004:.0008);const v=x/this.pg[i],sube=v-this.ant[i];this.ant[i]=v;this.med[i]+=(v-this.med[i])*(1-Math.exp(-dt/.25));
  if(sube>umbral&&v>this.med[i]+.08&&v>.3&&this.t-this.ult[i]>espera){this.ult[i]=this.t;return Math.min(1,.35+v*.75)}return 0}
 estimar(){const g=this.golpes;if(g.length<5)return 0;const H={};
  for(let a=0;a<g.length;a++)for(let b=a+1;b<Math.min(a+9,g.length);b++){const d=g[b]-g[a];if(d>6)break;for(let k=1;k<9;k++){const p=d/k;if(p<.333)break;if(p>.75)continue;const q=Math.round(60/p*2)/2;H[q]=(H[q]||0)+1/Math.sqrt(k)}}
  const ks=Object.keys(H).map(Number);if(!ks.length)return 0;const peso=q=>{let s=0;for(let o=-4;o<5;o++)s+=(H[q+o*.5]||0)*(1-Math.abs(o)/5);return s*Math.exp(-((Math.log(q/125)/.5)**2))};
  let q=ks[0],m=-1;for(const c of ks){const p=peso(c);if(p>m){m=p;q=c}}let W=0,S=0;for(let o=-4;o<5;o++){const b=H[q+o*.5]||0;W+=b;S+=(q+o*.5)*b}return W?S/W:0}
 paso(lo,hi,dt,cb=.24,ch=.1){this.t+=dt;const k=this.banda(0,lo,dt,.10,.15),h=this.banda(1,hi,dt,.12,.06);
  this.bombo=Math.max(k,this.bombo*Math.exp(-dt/cb));this.hihat=Math.max(h,this.hihat*Math.exp(-dt/ch));
  if(k){this.golpes.push(this.t);this.golpes=this.golpes.filter(g=>this.t-g<10);const e=this.estimar();if(e)this.bpm+=(e-this.bpm)*(Math.abs(e-this.bpm)<4?.15:.35);const w=k**4,f=2*Math.PI*this.tiempo;this.zx=this.zx*.88+w*Math.cos(f);this.zy=this.zy*.88+w*Math.sin(f)}
  const e=this.zx||this.zy?Math.atan2(this.zy,this.zx)/(2*Math.PI):0,v=this.bpm/60,c=-cl(e*1.2,-.2,.2)*v;this.tiempo+=(v+c)*dt;
  const g=2*Math.PI*c*dt,x=this.zx,y=this.zy;this.zx=x*Math.cos(g)-y*Math.sin(g);this.zy=x*Math.sin(g)+y*Math.cos(g);return k}
}
let R=new Ritmo();const calle={k:0,pres:1,fus:0,cuenta:0};let ultGolpe=-9,presL=1;
function late(t,dt){let g=0;
 if(suena){g=R.paso(rms(aLo),rms(aHi),dt)}
 else if(quieto){R.bombo=.62;R.hihat=0;R.t=t}
 else{const a=R.tiempo;R.bpm=BPM_SIN_SONIDO;R.t=t;R.tiempo+=R.bpm/60*dt;const n=Math.floor(R.tiempo);   // sin musica: un pulso tranquilo
  R.bombo=.52+(R.bombo-.52)*Math.exp(-dt/.45);R.hihat*=Math.exp(-dt/.14);
  if(n!==Math.floor(a)){if(n%2===0){R.bombo=.95;g=.95}else R.hihat=.6}}
 if(g){ultGolpe=t;calle.k=Math.max(calle.k,Math.min(1,g));calle.fus=0;calle.cuenta=(calle.cuenta+1)%64}
 else{calle.k=suena?calle.k*Math.exp(-dt/.18):.25+(calle.k-.25)*Math.exp(-dt/.5);calle.fus+=dt*R.bpm/60*8}
 if(quieto)calle.k=.6;
 const hay=quieto||!suena||t-ultGolpe<.9?1:0;calle.pres+=(hay-calle.pres)*Math.min(1,dt*(hay?30:8));
 presL=quieto?1:cl(1-((t-ultGolpe)-1)/1.5);return g}

// ---------- Sonido ----------
// La musica va en musica.js y suena por un <audio> normal: en el iPhone no depende del boton de silencio
let ac,entrada,aLo,aHi,aEsp,suena=false;const bufA=new Float32Array(1024);
const audio=new Audio();audio.loop=true;audio.preload='auto';audio.setAttribute('playsinline','');
const rms=a=>{a.getFloatTimeDomainData(bufA);let s=0;for(let i=224;i<1024;i++)s+=bufA[i]*bufA[i];return Math.sqrt(s/800)};
function filtro(tipo,f){const a=ac.createBiquadFilter(),b=ac.createBiquadFilter(),n=ac.createAnalyser();for(const x of[a,b]){x.type=tipo;x.frequency.value=f}a.Q.value=-2.6;b.Q.value=2.3;n.fftSize=1024;entrada.connect(a).connect(b).connect(n);return n}
const temas=[{n:'La calle, del reel',src:()=>cancion||MUSICA}];let tema=temas[0];
function prepara(t){tema=t;if(!t.url)t.url=t.src();if(audio.src!==t.url){audio.src=t.url;audio.load()}ui.tema(t.n)}
// sola=true: intento al cargar. Los navegadores suelen frenar el sonido hasta el primer toque
async function toca(sola){const callado=sola==='toque';sola=sola===true;if(!sola)gesto=true;
 try{if(navigator.audioSession)navigator.audioSession.type='playback'}catch(e){}
 if(!audio.src)prepara(tema);
 if(!ac){ac=new(window.AudioContext||window.webkitAudioContext)();entrada=ac.createMediaElementSource(audio);entrada.connect(ac.destination);aLo=filtro('lowpass',110);aHi=filtro('highpass',7500);aEsp=ac.createAnalyser();aEsp.fftSize=8192;aEsp.smoothingTimeConstant=.72;entrada.connect(aEsp)}
 const p=audio.play();ac.resume();
 try{await p;if(sola&&ac.state!=='running'){await Promise.race([ac.resume(),new Promise(r=>setTimeout(r,500))]);if(ac.state!=='running'){if(!suena)audio.pause();throw new DOMException('','NotAllowedError')}}}catch(e){if(suena)return;if(sola||callado)return;ui.aviso(e.name==='NotAllowedError'?'El navegador ha frenado el sonido. Toca play otra vez.':'No se puede leer ese audio. Prueba con un MP3 o un WAV.');suena=false;ui.sonido();return}
 if(!suena){const b=R.tiempo;R=new Ritmo();R.bpm=126;R.tiempo=b;ultGolpe=t0}suena=true;ui.aviso('');ui.sonido()}
// Tras el aviso del permiso, el iPhone deja el sonido en pausa: se retoma
function retoma(){if(!suena||!ac)return;if(ac.state!=='running')ac.resume();if(audio.paused)audio.play().catch(()=>{})}
function calla(){audio.pause();suena=false;R.golpes=[];ui.sonido()}
document.addEventListener('visibilitychange',()=>{if(document.hidden){if(suena)audio.pause()}else if(suena){ac.resume();audio.play().catch(calla)}});
addEventListener('pointerdown',()=>{gesto=true;if(suena&&ac.state!=='running')ac.resume();for(const o of Object.values(vids))if(o.v&&o.v.paused&&o.uso>=cuadro-2)o.v.play().catch(()=>{})},{passive:true});

// ---------- Motor de cortes de Vasca y Loops ----------
const azar=a=>a[Math.random()*a.length|0];
function motor(lista){return{lista,act:lista[1]??lista[0],prox:lista[2]??lista[0],g:0,
 golpe(){if(++this.g>=CAMBIO||Math.random()<M.vcaos*.5){this.g=0;this.sig()}},
 sig(){const s=this.prox;if(!listo(video(loop_(LOOPS[s][0]))))return;this.act=s;this.prox=azar(this.lista.filter(i=>i!==s))}}}
const mV=motor(VASCA),mV2=motor(VASCA2),mL=motor(LOOPS.map((_,i)=>i));

// ---------- Visuales ----------
const difumina=(src,n,sig)=>{const a=fb(n+'1',320,180,true),b=fb(n,320,180,true);pasa('gauss',[src],a,{uG:[1/320,0,sig]});return pasa('gauss',[a],b,{uG:[0,1/180,sig]})};
// Camara virtual de la calle: movil, raton o dedo, mas un poco de camara en mano y un empujon hacia delante con el bombo
function camara(){if(quieto)return[0,0,0,0];const c=M.camara,t=t0,g=calle.k**2,x=tilt.x*2.6+c*(Math.sin(t*1.1)*.06+Math.sin(t*47)*.02*g);return[x,-tilt.y*.30+c*(Math.cos(t*.9)*.02+Math.cos(t*53)*.012*g),c*.22*g,tilt.x*.05]}
// En ordenador, la misma idea con el pasillo del shader: el raton lleva la camara por la calle; quieto el raton, sigue con un vaiven lento
function camaraH(){if(quieto)return[0,0,0,0];const c=M.camara,t=t0;return[tilt.x*.17+c*(Math.sin(t*.42)*.035+Math.sin(t*1.1)*.008),-tilt.y*.022+c*Math.cos(t*.55)*.006,c*(.05*calle.k**2+Math.sin(t*.23)*.02),0]}
const V={
 calle(dst){const cn=calleN();if(cn==='calle_v'){const a=usa(cn,10);if(!listo(a))return false;const u={uK:[calle.k,t0%600,0,0],uN:[M.luces,M.cielo,M.blanco,0],uCam:camara()};pasa('calle_v',[a.x],dst,u);ciudad(dst,a.x,u);return true}
  const a=usa(cn,7.99),c=usa('cielo');if(!listo(a))return false;
  pasa('calle',[a.x,c.x],dst,{uRitmo:[Math.max(calle.k,.14),Math.max(calle.pres,.6),calle.fus,t0%600],uNivel:[6*M.luces,M.luces,M.cielo,1],uVista:[0,0,quieto?0:M.camara,M.blanco],uPost:[.028,cuadro%997,0,0],uCam:camaraH()});return true},
 videos(dst,m){const an=loop_('x')==='x'?1:.45,[na,ta]=LOOPS[m.act],[nb,tb]=LOOPS[m.prox],A=usa(loop_(na),ta),B=usa(loop_(nb),tb);if(!listo(A))return false;
  const u={uAn:an,uRitmo:[R.bombo,quieto||!listo(B)?0:R.hihat,presL,cuadro%991],uClip:[0,1,0,0],uLuz:[M.vluz,M.vhat,quieto?.8:REPOSO,1]};
  const l=fb('l',RW,RH,true),e=[A.x,B.x];pasa('loops_luces',e,l,u);const b=pasa('loops_brillos',e,fb('b',320,180,true),u),bb=difumina(difumina(b,'bc',3),'bb',9.1),d=pasa('destello',[b],fb('d',320,180,true));
  pasa('loops_acabado',[l,bb,d],dst,{uPost:[1,M.vdes,1,cuadro%997],uLook:[1,0,0,0]});return true},
 vasca(dst){return V.videos(dst,mV)},
 vasca2(dst){return V.videos(dst,mV2)},
 loops(dst){return V.videos(dst,mL)},
 webi(dst){const wn=ver_('webi'),a=usa(wn,8);if(!listo(a))return false;
  const u={uAn:wn==='webi_v'?.55:1,uRitmo:[R.bombo,R.hihat,cuadro%991,0],uNeutra:[2.5*M.neutra,1.5*M.neutra,1,0],uRojo:[M.rojo,M.rojo,M.rojo,0],uTeles:[M.rojo,M.rojo,M.rojo,0],uVerde:[.85*M.verde,.35*M.verde,0,0],uExtra:[1,1,0,0]};
  const l=pasa('webi_luces',[a.x],fb('l',RW,RH,true),u),b=pasa('webi_brillos',[a.x],fb('b',320,180,true),u),c=difumina(b,'bb',4.8),g=difumina(c,'bg',23.5);   // sobre el corto, para que no deje trama
  const r=pasa('webi_brillo_rojo',[a.x],fb('r',320,180,true),u),d=pasa('destello',[r],fb('d',320,180,true));
  const o=pasa('webi_optica',[l,b,c,g,d],fb('o',RW,RH,true),{uPost:[1,M.wdes,1,0]}),h=pasa('copia',[o],fb('h',320,180,true)),s=difumina(h,'bs',6.4);
  pasa('webi_acabado',[o,s,tAgx],dst,{uPost:[.28,1,1,cuadro%997],uLook:[1,1,1,1]});return true},
 paella(dst){const a=usa('paella_v');if(!listo(a))return false;const vert=dst.w<dst.h;
  pasa('paella',[a.x],dst,{uRitmo:[suena?calle.cuenta+Math.min(calle.fus/8,.999):R.tiempo/2,quieto?0:calle.pres,0,0],uEst:[suena&&!quieto?M.pest:0,tope?M.pluz:Math.min(.95,M.pluz*1.8),suena?M.pcaos:M.pcaos*.5,tope?2:1],uEncuadre:[vert?1:3,M.pgol,0,1]});return true}
};
SH.paella=SH.paella.replace('float sub=min((Hs(floor(beat),33.0)<uEst.z*0.5)?uEst.w*2.0:uEst.w,4.0);','float sub=uEst.w<1.5?1.0:min((Hs(floor(beat),33.0)<uEst.z*0.5)?uEst.w*2.0:uEst.w,4.0);   // 1 = un destello por golpe');

// ---------- Efectos (fila 8 de la APC): entran y salen en 1 s ----------
const FX={eco:0,sort:0,glitch:0},on={};let vuelta=0;
function efectos(d){const u={uFx:[0,R.bombo,R.tiempo,R.hihat],uT:[t0%3600,1,1,1]},w=d.w,h=d.h,su=n=>FX[n]*FX[n]*(3-2*FX[n]);vuelta^=1;
 if(FX.sort>0){const s=pasa('sort',[d],fb('st',w,h>>1),{...u,uFx:[.55*su('sort'),R.bombo,R.tiempo,0]});pasa('sort_mezcla',[d,s],fb('fx',w,h));pasa('copia',[F.fx],d)}
 if(on.eco){const a=fb('e'+vuelta,w,h,true),b=fb('e'+(vuelta^1),w,h,true);pasa('eco',[d,b],a,{uFx:[.5,0,0,0]});pasa('copia',[a],d)}
 if(FX.glitch>0){const a=fb('g'+vuelta,640,360,true),b=fb('g'+(vuelta^1),640,360,true),x=.55*su('glitch');pasa('sinte',[d,b],a,{...u,uFx:[x,R.bombo,R.tiempo,R.hihat]});pasa('glitch',[d,a],fb('fx',w,h),{...u,uFx:[x,R.bombo,R.tiempo,R.hihat]});pasa('copia',[F.fx],d)}}
const tope=!quieto;   // el estrobo del tracker va a tope de serie, salvo con movimiento reducido

// ---------- Rotulo y tamano ----------
const LETRAS={"ROTU": {"d": "M74 0V-688H670Q747 -688 798 -656Q850 -624 876 -572Q902 -520 902 -460Q902 -391 872 -338Q841 -284 782 -252L918 0H639L535 -215H321V0ZM321 -386H583Q611 -386 630 -404Q649 -421 649 -452Q649 -473 640 -488Q631 -502 616 -510Q602 -517 583 -517H321ZM1433 12Q1292 12 1189 -31Q1086 -74 1030 -154Q974 -233 974 -344Q974 -455 1030 -535Q1086 -615 1189 -658Q1292 -700 1433 -700Q1575 -700 1678 -658Q1780 -615 1836 -535Q1892 -455 1892 -344Q1892 -233 1836 -154Q1780 -74 1678 -31Q1575 12 1433 12ZM1433 -159Q1480 -159 1518 -172Q1556 -184 1583 -208Q1610 -231 1624 -263Q1638 -295 1638 -333V-357Q1638 -395 1624 -426Q1610 -458 1583 -481Q1556 -504 1518 -516Q1480 -529 1433 -529Q1386 -529 1348 -516Q1310 -504 1283 -481Q1256 -458 1242 -426Q1228 -395 1228 -357V-333Q1228 -295 1242 -263Q1256 -231 1283 -208Q1310 -184 1348 -172Q1386 -159 1433 -159ZM2238 0V-499H1946V-688H2777V-499H2485V0ZM3280 12Q3138 12 3045 -28Q2952 -67 2906 -144Q2860 -220 2860 -331V-688H3107V-342Q3107 -256 3152 -208Q3198 -160 3280 -160Q3363 -160 3408 -208Q3454 -256 3454 -342V-688H3701V-331Q3701 -220 3655 -144Q3609 -67 3516 -28Q3422 12 3280 12Z", "b": [74, -700, 3701, 12]}, "ROTO": {"d": "M74 0V-688H670Q747 -688 798 -656Q850 -624 876 -572Q902 -520 902 -460Q902 -391 872 -338Q841 -284 782 -252L918 0H639L535 -215H321V0ZM321 -386H583Q611 -386 630 -404Q649 -421 649 -452Q649 -473 640 -488Q631 -502 616 -510Q602 -517 583 -517H321ZM1433 12Q1292 12 1189 -31Q1086 -74 1030 -154Q974 -233 974 -344Q974 -455 1030 -535Q1086 -615 1189 -658Q1292 -700 1433 -700Q1575 -700 1678 -658Q1780 -615 1836 -535Q1892 -455 1892 -344Q1892 -233 1836 -154Q1780 -74 1678 -31Q1575 12 1433 12ZM1433 -159Q1480 -159 1518 -172Q1556 -184 1583 -208Q1610 -231 1624 -263Q1638 -295 1638 -333V-357Q1638 -395 1624 -426Q1610 -458 1583 -481Q1556 -504 1518 -516Q1480 -529 1433 -529Q1386 -529 1348 -516Q1310 -504 1283 -481Q1256 -458 1242 -426Q1228 -395 1228 -357V-333Q1228 -295 1242 -263Q1256 -231 1283 -208Q1310 -184 1348 -172Q1386 -159 1433 -159ZM2238 0V-499H1946V-688H2777V-499H2485V0ZM3290 12Q3149 12 3046 -31Q2943 -74 2887 -154Q2831 -233 2831 -344Q2831 -455 2887 -535Q2943 -615 3046 -658Q3149 -700 3290 -700Q3432 -700 3534 -658Q3637 -615 3693 -535Q3749 -455 3749 -344Q3749 -233 3693 -154Q3637 -74 3534 -31Q3432 12 3290 12ZM3290 -159Q3337 -159 3375 -172Q3413 -184 3440 -208Q3467 -231 3481 -263Q3495 -295 3495 -333V-357Q3495 -395 3481 -426Q3467 -458 3440 -481Q3413 -504 3375 -516Q3337 -529 3290 -529Q3243 -529 3205 -516Q3167 -504 3140 -481Q3113 -458 3099 -426Q3085 -395 3085 -357V-333Q3085 -295 3099 -263Q3113 -231 3140 -208Q3167 -184 3205 -172Q3243 -159 3290 -159Z", "b": [74, -700, 3749, 12]}};   // trazado de Archivo 900 expandida: caja [x0,y0,x1,y1]
let W=0,H=0,base=.2;const tc=document.createElement('canvas');
function mide(){const d=Math.min(devicePixelRatio||1,chico?NIV[niv][1]:1.25),w=Math.round(cv.clientWidth*d),h=Math.round(cv.clientHeight*d);if(w===W&&h===H)return;W=cv.width=w;H=cv.height=h;rotulo()}
function rotulo(){tc.width=W;tc.height=H;const x=tc.getContext('2d');x.fillStyle='#fff';const vert=H>W*1.05,b=vert?.76:1-(64+cv.clientHeight*.10)/cv.clientHeight;base=1-b;
 const letra=(n,x0,y,e)=>{const l=LETRAS[n];x.save();x.translate(x0-l.b[0]*e,y);x.scale(e,e);x.fill(new Path2D(l.d));x.restore()};
 const an=n=>LETRAS[n].b[2]-LETRAS[n].b[0],y=H*b,m=W*.05,A=W*.9;
 if(vert){const a=A/an('ROTU'),c=A/an('ROTO');letra('ROTO',m,y,c);letra('ROTU',m,y+LETRAS.ROTO.b[1]*c-W*.025,a)}
 else{const h=300,e=A/(an('ROTU')+an('ROTO')+h);letra('ROTU',m,y,e);letra('ROTO',m+(an('ROTU')+h)*e,y,e)}
 gl.activeTexture(gl.TEXTURE0);subir(tText,tc)}

// ---------- Scroll ----------
const secs=[...document.querySelectorAll('.s')],yo=$('#yo'),cont=$('#contacto');let secc=null,act='calle',ant='calle',mixv=1,seed=1,brk=0;
// "Sobre mi" va entre la portada y la calle, opaco. A sus dos lados esta la calle, asi que detras no cambia nada; solo se deja de dibujar cuando tapa la pantalla entera
function donde(){const vh=innerHeight,y=yo.getBoundingClientRect(),tapa=(y.top<=0&&y.bottom>=vh)||cont.getBoundingClientRect().top<=0;let s=secs[0],dim=0;
 for(const o of secs){const r=o.getBoundingClientRect();if(r.top<vh*.55)s=o;dim+=cl((Math.min(r.bottom,vh)-Math.max(r.top,0))/vh)*(+o.dataset.dim||0)}
 secc=s;const v=s.dataset.v;if(v!==act&&mixv>=1){ant=act;act=v;precarga(v);mixv=quieto?1:0;ui.visual(v);seed=Math.random()*99;brk=quieto?0:.10}
 return{dim:Math.min(1,dim),txt:cl(1-scrollY/(vh*.55)),ver:!tapa,cab:y.top<70&&y.bottom>50}}

// ---------- Bucle ----------
let t0=0;const PRE={get calle(){return calleN()==='calle_v'?['calle_v']:[calleN(),'cielo']},get vasca(){return['neon','negativo','plano'].map(loop_)},get vasca2(){return['playa','sombra','grito','barras','cara'].map(loop_)},paella:['paella_v'],get webi(){return[ver_('webi')]},loops:LOOPS.map(l=>l[0])};
const orden=['calle','vasca','vasca2','paella','webi','calle'];
// Carga solo el visual que se ve y el siguiente, para no gastar datos de mas
async function precarga(v){for(const k of[v,orden[orden.indexOf(v)+1]])for(const n of PRE[k]||[]){if(!ok||act!==v)return;await video(n).pr}}

// Orden de descarga: primero la calle, sola, y se entra en cuanto esta; los demas bajan despues de tres en tres, en el orden en que salen al deslizar.
// De cada uno se deja subido el primer cuadro y dibujado una vez, para que aparezca al momento
const TODO={hecho:0,total:1,listos:false,peso:0,rec:0};
const PESO={calle:LIGERO.calle?1.24:7.62,calle_v:2.3,cielo:LIGERO.cielo?.15:1.2,neon:10.33,negativo:5.28,plano:1.52,playa:6.49,sombra:2.3,grito:1.27,barras:4.8,cara:6.31,neon_v:4.82,negativo_v:1.96,plano_v:0.59,playa_v:2.87,sombra_v:.93,grito_v:0.58,barras_v:1.6,cara_v:2.71,paella_v:4.8,webi:4.7,webi_v:2.5};
async function compilado(){if(!paral)return;for(let q=0;q<200&&ok;q++){if(Object.values(crudos).every(c=>gl.getProgramParameter(c.p,paral.COMPLETION_STATUS_KHR)))return;await espera(50)}}
async function cargaTodo(){const c=navigator.connection,poco=c&&(c.saveData||/2g/.test(c.effectiveType||'')),vs=poco?['calle']:['calle','vasca','vasca2','paella','webi'],L=[...new Set(vs.flatMap(k=>PRE[k]))];L.forEach(nuevoV);TODO.lista=L;TODO.peso=L.reduce((a,n)=>a+(PESO[n]||3),0)*1e6;TODO.total=vs.length;
 for(const[n,e]of[['salida',3],[calleN(),calleN()==='calle_v'?1:2],['copia',1]])crudo(n,e);
 const resto=async()=>{for(const[n,e]of[['loops_luces',2],['loops_brillos',2],['gauss',1],['destello',1],['loops_acabado',3],['paella',1],['webi_luces',1],['webi_brillos',1],['webi_brillo_rojo',1],['webi_optica',5],['webi_acabado',3]]){if(!ok)return;crudo(n,e);await compilado();await espera(chico?160:60)}};
 let i=0;const hilo=async()=>{while(i<L.length&&ok){try{await video(L[i++]).pr}catch(e){}}};const hilos=[];for(const n of PRE.calle){i++;hilos.push(video(n).pr.catch(()=>{}))}await Promise.all(hilos);
 for(const k of vs){for(const n of PRE[k]){while(ok&&!vids[n])await espera(60);try{await vids[n].pr}catch(e){}
   for(let q=0;ok&&q<60&&vids[n].last<0;q++){const o=usa(n,n.startsWith('calle')?10:0);if(o.last<0)await espera(50)}if(vids[n].v&&!n.startsWith('calle'))vids[n].v.pause()}
  if(!ok)break;await compilado();try{dibuja(k)}catch(e){}TODO.hecho++;if(k==='calle'){for(let q=0;retenida&&q<200;q++)await espera(50);await espera(1500);hilos.push(hilo());if(!chico)hilos.push(hilo());await resto()}await espera(chico?700:300)}
 await Promise.all(hilos);TODO.listos=true;if(!poco&&!chico){await espera(1500);for(const n of PRE.calle)if(LIGERO[n])await mejora(n)}}
const espera=ms=>new Promise(r=>setTimeout(r,ms));
function avanceCalle(){let b=0,q=0;for(const n of PRE.calle){const o=vids[n],p=PESO[n];q+=p;if(o)b+=o.v?p:Math.min(p,(o.rec||0)/(o.tot||p*1e6)*p)}return b/q}

const FOTO={calle:'a_calle',vasca:'a_vasca',vasca2:'playa',webi:'a_webi',paella:'a_paella',loops:'neon'},fotos={};
function foto(n){const k=n==='paella'&&H>W?'paella':n==='calle'&&calleN()==='calle_v'?'a_calle_v':FOTO[n];if(!fotos[k]){const f=fotos[k]={x:null},i=new Image();i.onload=()=>{const x=tex();gl.activeTexture(gl.TEXTURE0);subir(x,i);f.x=x};i.src='media/'+k+'.jpg'}return fotos[k].x}
// Si el telefono no llega a la fluidez, la calle en 3D baja de resolucion sola (864, 648, 486): empieza en 648 y sube a 864 cuando todo ha terminado de bajar y va sobrado
// Escalones de calidad en movil [escala de la calle, densidad de pantalla]. Baja solo si bajar sirve de algo: si va igual (bajo consumo, por ejemplo), vuelve a subir
const NIV=[[.8,2],[.6,2],[.6,1.5],[.45,1.5],[.45,1]];let niv=0,escC=chico?.8:1,cuT=[],previo=0,sentido=0,fijo=false,repaso=false,medT=0;
function ponNiv(n){niv=cl(n,0,NIV.length-1);escC=NIV[niv][0];cuT=[]}
function vigilaMovil(dt){if(dt>.25)return;cuT.push(dt);if(cuT.length<50)return;const q=cuT.slice(6).sort((a,b)=>a-b),m=medT=q[q.length>>1];cuT=[];if(TODO.listos&&!repaso){repaso=true;fijo=false;sentido=0}if(fijo)return;
 if(sentido===1){sentido=0;if(m>previo*.92){ponNiv(niv-1);fijo=true;return}}
 else if(sentido===-1){sentido=0;if(m>.0195)ponNiv(niv+1);fijo=true;return}
 if(m>.0215){if(niv<NIV.length-1){previo=m;sentido=1;ponNiv(niv+1)}}else if(m<.0182&&niv>0&&TODO.listos){sentido=-1;ponNiv(niv-1)}}
RW=chico?1600:1920;RH=chico?900:1080;let lentasH=0,cuadrosH=0;   // se pinta a 1080p; si el equipo no llega, baja a 900p y luego a 720p
function vigila(dt){if(RW>1280&&!document.hidden&&mixv>=1&&TODO.listos&&(act!=='calle'||calleN()!=='calle_v')){cuadrosH++;if(dt>.0225)lentasH++;if(cuadrosH>=75){if(lentasH>28){RW=RW>1600?1600:1280;RH=RW*9/16}lentasH=cuadrosH=0}}if(act!=='calle'||mixv<1||calleN()!=='calle_v'||!vids.calle_v||vids.calle_v.last<0||document.hidden){cuT=[];return}vigilaMovil(dt)}
function dibuja(n){if(n==='calle'&&calleN()==='calle_v'){const d=fb('s_calle',Math.round(1080*escC/8)*8,Math.round(1920*escC/8)*8),h=V.calle(d);if(!h&&!d.hecho){const f=foto(n);if(f){pasa('copia',[f],d);d.hecho=true}}if(h&&n===act)efectos(d);d.hecho=h||d.hecho;return d}
 const v=n==='paella'&&H>W?[Math.round(Math.min(W,720)/2)*2,Math.round(Math.min(W,720)*H/W/2)*2]:[RW,RH];const d=fb('s_'+n,v[0],v[1]);const ve=W/H/(v[0]/v[1])*zoom(n)/1.05+.14;franja=n!=='calle'&&n!=='paella'&&H>W&&ve<.9?ve:0;let h;try{h=V[n](d)}finally{franja=0}if(!h&&!d.hecho){const f=foto(n);if(f){pasa('copia',[f],d);d.hecho=true}}if(h&&n===act)efectos(d);d.hecho=h||d.hecho;return d}
const FONDO={calle:0,vasca:1,vasca2:1,loops:1,webi:2,paella:2},tilt={x:0,y:0};
const fondoN=n=>n==='calle'?-1:FONDO[n];   // la calle ya se mueve en 3D en su propio shader
const zoom=n=>H>W&&n!=='calle'&&n!=='paella'?(n==='webi'?1.35:1.12):1;
let tObra=0,tapado=false,nTap=0;
function pinta(ms){requestAnimationFrame(pinta);const t=ms/1000,dt=cl(t-t0,.001,.1);t0=t;const s=donde();if(!ok){late(t,dt);ui.cuadro(t,s.cab);return}
 const g=late(t,dt);
 // Mientras carga solo se pinta la cinta, a 30 por segundo: la calle no se ve todavia
 if(retenida&&obra.viva){cuadro++;mide();if(t-tObra>.030){obra.pinta(t,Math.min(.1,t-tObra));tObra=t}if(cuadro%30===0)recoge();return}
 ui.cuadro(t,s.cab);
 // Tapado del todo ("Sobre mi" o el bano): los videos de detras se paran, que si no siguen gastando
 if(!s.ver&&(!tapado||nTap++%20===0))for(const o of Object.values(vids))if(o.v&&!o.v.paused)o.v.pause();tapado=!s.ver;if(!s.ver||!via)return;
 cuadro++;mide();if(!obra.viva)vigila(dt);
 if(g){if(act==='vasca')mV.golpe();if(act==='vasca2')mV2.golpe();if(!quieto&&suena){seed=mixv<1?seed:Math.random()*99;brk=Math.max(brk,act==='calle'&&s.txt>0?.03:0)}}
 for(const n in FX)FX[n]=cl(FX[n]+(on[n]?dt:-dt));
 brk*=Math.exp(-dt*7);if(brk<.002)brk=0;mixv=Math.min(1,mixv+dt*2.6);
 const b=dibuja(act),a=mixv<1&&ant!==act?dibuja(ant):b;if(!b.hecho)mixv=Math.min(mixv,.0);
 pasa('salida',[b.hecho?a:F['s_'+ant]||b,b,tText],null,{mixv,seed,brk,txt:s.txt,base,dim:s.dim,k:act==='calle'?calle.k:R.bombo,t:t%600,uAsp:[W/H,a.w/a.h,b.w/b.h,0],uZ:[zoom(ant),zoom(act)],uTilt:[tilt.x,tilt.y],uFon:[fondoN(ant),fondoN(act)]});
 if(obra.viva)obra.pinta(t,dt);
 if(cuadro%30===0)recoge()}
