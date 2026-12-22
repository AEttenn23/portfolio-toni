// Carga: la calle se monta con particulas. nube.bin son puntos tomados de la superficie de los 6 edificios de la escena de Blender
// (9000 por edificio: x y z en 16 bits y, en otros 16, la normal y el tipo: 0 pared, 1 cristal, 2 arista).
// Cada edificio va en la posicion exacta que tiene en el render cuando arranca el video, con la misma camara: al acabar, los puntos caen sobre la imagen real.
// Tripletas: modelo, lado (0 izquierda, 1 derecha), distancia a la camara. v = reel en vertical, h = version horizontal
const EDIF={v:[2,1,-296.35,6,0,-295.46,2,1,-284.49,6,0,-283.47,4,1,-272.64,1,0,-271.8,6,0,-259.8,2,1,-259.42,3,0,-247.79,5,1,-247.56,6,0,-235.8,3,1,-235.64,6,0,-223.81,1,1,-223.75,5,1,-212.19,6,0,-211.82,4,1,-200.27,5,0,-199.78,3,0,-187.78,3,1,-187.35,2,0,-176.11,3,1,-175.46,1,0,-164.43,2,1,-163.56,2,0,-152.46,5,1,-151.7,3,0,-140.46,5,1,-139.78,3,0,-128.45,6,1,-127.86,1,0,-116.77,2,1,-115.99,1,0,-105.1,4,1,-104.13,1,0,-93.43,3,1,-90.91,2,0,-81.46,6,1,-79.02,5,0,-69.43,1,1,-67.14,1,0,-57.75,3,1,-55.58,3,0,-45.74,6,1,-43.68,6,0,-33.75,3,1,-31.8,3,0,-21.74,3,1,-19.91,4,0,-8.41,3,1,-8.01,1,0,3.26,6,1,3.88,1,0,14.94,3,1,15.76,2,0,26.91,5,1,27.66,3,0,38.91,6,1,39.58,3,1,51.46,4,0,52.25],
 h:[5,0,-321.48,1,1,-320.01,1,0,-309.68,3,1,-308.44,3,0,-297.54,2,1,-296.53,2,0,-285.44,5,1,-284.67,3,0,-273.3,5,1,-272.73,3,0,-261.16,6,1,-260.8,1,0,-249.35,2,1,-248.91,1,0,-237.55,4,1,-237.04,1,0,-225.75,3,1,-223.81,2,0,-213.65,6,1,-211.9,5,0,-201.48,1,1,-200.01,1,0,-189.68,3,1,-188.44,3,0,-177.54,2,1,-176.53,2,0,-165.44,5,1,-164.67,3,0,-153.3,5,1,-152.73,3,0,-141.16,6,1,-140.8,1,0,-129.35,2,1,-128.91,1,0,-117.55,4,1,-117.04,1,0,-105.75,3,1,-103.81,2,0,-93.65,6,1,-91.9,5,0,-81.48,1,1,-80.01,1,0,-69.68,3,1,-68.44,3,0,-57.54,2,1,-56.53,2,0,-45.44,5,1,-44.67,3,0,-33.3,5,1,-32.73,3,0,-21.16,6,1,-20.8,1,0,-9.35,2,1,-8.91,1,0,2.45,4,1,2.96,1,0,14.25,3,1,16.19,2,0,26.35,6,1,28.1,5,0,38.52,1,1,39.99,1,0,50.32,3,1,51.56,3,0,62.46,2,1,63.47]};
const obra=(()=>{
 const N=9000,TAM=[[10.8,16.8,24],[11.095,10.726,21.6],[11.135,11.411,21.6],[12.458,12.458,27],[11.16,11.16,28.188],[11.119,11.119,29.4]];
 const COMUN=`#version 300 es
precision highp float;precision highp int;precision highp sampler2D;
uniform vec4 uCam,uVis,uB;uniform vec3 uTam;uniform float P,uT,uV,uZ0;   // uB: x, lado, semilla, avance  uVis: escala x y, aspecto, zoom
const float AGUA=-0.73;
vec3 mundo(vec3 p){return uB.y<0.5?vec3(uB.x-p.x,-7.0-p.y,uZ0+p.z):vec3(uB.x+p.x,7.0+p.y,uZ0+p.z);}
// lejos primero, cerca al final; dentro de cada edificio, del suelo al tejado
float turno(float x){return (1.0-clamp(log(max(-x,7.0)/7.0)/3.3,0.0,1.0))*0.50;}
vec4 pantalla(vec3 w){
 vec3 X=vec3(w.y,0.0871557*w.x+0.9961947*w.z,-0.9961947*w.x+0.0871557*w.z)-uCam.xyz;float ya=uCam.w,pi=uCam.y*0.28;
 X=vec3(X.x,X.y*cos(pi)-X.z*sin(pi),X.y*sin(pi)+X.z*cos(pi));X=vec3(X.x*cos(ya)-X.z*sin(ya),X.y,X.x*sin(ya)+X.z*cos(ya));
 float L=length(X);vec2 q;bool fuera=false;
 if(uV>0.5){float r=29.94*sqrt(max(0.5-0.5*X.z/L,0.0)),n=length(X.xy);q=(n>1e-6?X.xy/n*r:vec2(0.0))/vec2(20.25,36.0)+0.5;q=(q-vec2(0.5,0.46))*1.10+vec2(0.5,0.46);}
 else{vec2 p=X.xy/max(X.z,0.4)*0.756;fuera=0.595*dot(p,p)>1.0;p/=1.0+0.595*dot(p,p);q=p*vec2(1.0,1.7778)*1.03+vec2(0.5,0.4836);}
 return vec4((q-0.5)*2.0*uVis.xy,L/250.0-1.0,(X.z<0.5||fuera)&&uV<0.5?-1.0:1.0);}
`;
 const VS=COMUN+`layout(location=0) in vec4 a;layout(location=1) in uint b;uniform float uPx,uGolpe,uEsp,uMor;uniform sampler2D uTex;out vec4 vC;
float h(float n){return fract(sin(n*12.9898)*43758.5453);}
void main(){
 vec3 p=a.xyz*uTam,w=mundo(p);uint tipo=b>>14;vec2 o=vec2(float(b&127u),float((b>>7)&127u))/63.5-1.0;vec3 n=vec3(o,1.0-abs(o.x)-abs(o.y));if(n.z<0.0)n.xy=(1.0-abs(n.yx))*vec2(n.x>=0.0?1.0:-1.0,n.y>=0.0?1.0:-1.0);n=normalize(n);if(uB.y<0.5)n.xy=-n.xy;
 float id=float(gl_VertexID)+uB.z*911.0,r1=h(id),r2=h(id+3.7),r3=h(id+9.1);
 float t0=turno(w.x)+p.z/30.0*0.24+r1*0.09,u=clamp((P-t0)/0.17,0.0,1.0),e=1.0-pow(1.0-u,3.0);
 gl_Position=vec4(2.0,2.0,2.0,1.0);gl_PointSize=0.0;vC=vec4(0.0);
 if(u<=0.0||w.z<AGUA)return;
 // salen de la luz del fondo, corren por el agua y trepan por la fachada
 vec3 s=vec3(w.x-18.0-46.0*r2,(r3-0.5)*9.0,AGUA+0.1+r1*r1*2.6),m=vec3(w.x-3.0+6.0*r2,sign(w.y)*(5.6+r3),AGUA+p.z*0.35);
 vec3 c=mix(mix(s,m,e),mix(m,w,e),e);float v=sin(3.14159*u)*(1.0-e*0.6);
 c+=v*vec3(sin(id*0.37+uT*2.1),sin(id*0.61+uT*1.7)*0.8,cos(id*0.53+uT*1.9))*vec3(1.6,1.0,1.3);c+=(1.0-uMor)*0.035*vec3(sin(uT*1.3+id),cos(uT*1.1+id*1.7),sin(uT*1.6+id*0.7));
 c.z=max(c.z,AGUA+0.03);
 if(uEsp>0.5){c.z=2.0*AGUA-c.z;c.y+=sin(c.x*1.9+uT*2.3)*0.10*min(-c.x*0.05,2.0);}
 vec4 g=pantalla(c);if(g.w<0.0)return;float L=(g.z+1.0)*250.0;
 vec3 l=normalize(vec3(-190.0,0.0,14.0)-w);float dif=abs(dot(n,l)),nie=1.0-exp(-L/75.0);
 vec3 col=vec3(0.50,0.60,0.74)*(0.22+0.75*dif)+vec3(0.62,0.72,0.86)*nie*0.30;
 if(tipo==2u)col=col*1.7+vec3(0.05,0.07,0.10);
 if(tipo==1u){vec2 k=floor(vec2(p.x,p.z)/vec2(1.35,2.4));float luz=step(0.80,h(k.x*7.1+k.y*13.3+uB.z*5.0));col=mix(col*vec3(0.5,0.8,1.5),vec3(0.35,0.62,1.0)*(1.1+0.8*uGolpe),luz*smoothstep(0.0,0.05,P-t0-0.17));}
 float lleg=exp(-max(P-t0-0.15,0.0)*26.0);   // destello al encajar
 col=mix(vec3(0.72,0.88,1.0)*mix(0.95,0.5,smoothstep(15.0,90.0,L)),col,smoothstep(0.55,1.0,u))+vec3(0.8,0.92,1.0)*mix(0.75,0.25,smoothstep(15.0,90.0,L))*lleg*step(0.9,u);
 col*=1.0+0.35*uGolpe;
 if(uMor>0.0&&uEsp<0.5){vec2 q=g.xy/uVis.xy*0.5+0.5;col=mix(col,textureLod(uTex,q,0.0).rgb*1.15,uMor*0.85);}
 float tam=uPx*clamp(mix(15.0,30.0,r2*r2)/L*(tipo==2u?0.85:1.0)*(1.0+0.7*v),0.95,3.6);
 vC=vec4(col,clamp(u*8.0,0.0,1.0)*(uEsp>0.5?0.30:1.0)*mix(1.0,0.42,smoothstep(20.0,120.0,L)));
 gl_Position=vec4(g.xy,g.z-min(1.6,L*0.2)/250.0,1.0);gl_PointSize=max(tam,1.5);}`;
 const FS=`#version 300 es
precision highp float;in vec4 vC;uniform float uSal;out vec4 f;void main(){vec2 q=gl_PointCoord*2.0-1.0;float a=smoothstep(1.0,0.35,dot(q,q))*vC.a*uSal;f=vec4(vC.rgb*a,a*0.55);}`;
 // Bloque oscuro dentro de cada edificio: crece con el y tapa lo que queda detras
 const VB=COMUN+`layout(location=0) in vec3 a;void main(){float t=turno(uB.x)+0.16,alto=clamp((P-t)/0.24,0.0,1.0)*30.0;vec3 p=vec3(0.6,2.6,0.0)+a*(uTam-vec3(1.2,2.8,2.5));p.z=min(p.z,alto);vec3 w=mundo(p);w.z=max(w.z,AGUA);vec4 g=pantalla(w);gl_Position=vec4(g.xy,alto<0.5?2.0:g.z,1.0);}`;
 const FB=`#version 300 es
precision highp float;out vec4 f;void main(){f=vec4(0.0);}`;
 // Fondo: el negro que tapa el visual (se abre desde la luz hacia fuera) y el resplandor del final de la calle
 SH.obra_velo=`uniform vec4 uL;uniform vec3 uR;void main(){vec2 d=(vUV.st-uL.xy)*vec2(uL.z,1.0);float r=length(d),b=uR.y*1.9;float n=1.0-(uR.y<=0.0?0.0:smoothstep(b,b-0.55,r));
 float g=uR.x*(0.55*exp(-r*r*420.0)+0.30*exp(-r*9.0)+0.10*exp(-r*3.0));vec2 q=d;float s=smoothstep(0.004,-0.03,q.y)*exp(-abs(q.x)*mix(60.0,9.0,clamp(-q.y*3.0,0.0,1.0)))*exp(min(q.y,0.0)*5.0)*0.30*uR.x*(0.8+0.2*sin(q.y*260.0+uR.z*3.0));
 vec3 c=vec3(0.80,0.91,1.0)*(g+s)*(1.0-uR.y);c+=(fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453)-0.5)*0.01*n;fragColor=vec4(max(c,0.0),n);}`;
 let G=null,lod=1,lentos=0,cuenta=0;const o={lista:false,viva:false,P:0,rev:0,base:0};
 const une=(v,f)=>{const p=gl.createProgram(),A=sh(gl.VERTEX_SHADER,v),B=sh(gl.FRAGMENT_SHADER,f);gl.attachShader(p,A);gl.attachShader(p,B);gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS)){console.error('obra',gl.getShaderInfoLog(A),gl.getShaderInfoLog(B),gl.getProgramInfoLog(p));return null}
  const u={},n=gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS);for(let i=0;i<n;i++){const a=gl.getActiveUniform(p,i).name;u[a]=gl.getUniformLocation(p,a)}return{p,u}};
 function monta(datos){const pt=une(VS,FS),bl=une(VB,FB);if(!pt||!bl)return;const va=gl.createVertexArray();gl.bindVertexArray(va);gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,datos,gl.STATIC_DRAW);const vas=[va];
  for(let i=0;i<6;i++){if(i){vas[i]=gl.createVertexArray();gl.bindVertexArray(vas[i])}gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,4,gl.UNSIGNED_SHORT,true,8,i*N*8);gl.enableVertexAttribArray(1);gl.vertexAttribIPointer(1,1,gl.UNSIGNED_SHORT,8,i*N*8+6)}
  // caras de la caja que se ven desde la calle, en cuadricula para que sigan la curva de la lente
  const T=[],C=(f)=>{const n=8,m=12;for(let i=0;i<n;i++)for(let j=0;j<m;j++){const q=(x,y)=>f(x/n,y/m);T.push(...q(i,j),...q(i+1,j),...q(i,j+1),...q(i+1,j),...q(i+1,j+1),...q(i,j+1))}};
  C((x,y)=>[x,0,y]);C((x,y)=>[0,x,y]);C((x,y)=>[1,x,y]);
  const vb=gl.createVertexArray();gl.bindVertexArray(vb);gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(T),gl.STATIC_DRAW);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,3,gl.FLOAT,false,0,0);gl.bindVertexArray(null);
  G={pt,bl,vas,vb,nb:T.length/3};o.lista=o.viva=true}
 o.trae=async()=>{if(!ok||quieto)return;try{const r=await fetch('media/nube.bin');if(r.ok&&ok)monta(await r.arrayBuffer())}catch(e){}};
 o.suelta=()=>{if(!G)return;o.viva=false;for(const v of[...G.vas,G.vb])gl.deleteVertexArray(v);gl.deleteProgram(G.pt.p);gl.deleteProgram(G.bl.p);if(o.prof)gl.deleteRenderbuffer(o.prof);G=null;if(F.obra){gl.deleteTexture(F.obra.t);gl.deleteFramebuffer(F.obra.f);delete F.obra}};
 // Avance de la calle respecto al instante de arranque: acelera mientras se monta y luego sigue al video
 const avance=vert=>{if(o.rev<=0)return-46*(1-o.P*o.P);const v=vids[calleN()],i=v&&v.v?v.v.currentTime*24-1:0;return Math.min(60,Math.max(0,i))*(vert?1.4743:1.3333)};
 o.pinta=(t,dt)=>{if(!G)return;const vert=calleN()==='calle_v',s=W/H,a=vert?.5625:16/9,z=s>1?1.10:1.05,vx=s>a?z:z*a/s,vy=s>a?z*s/a:z;
  if(++cuenta>5&&dt>.034&&++lentos>12&&lod>.35){lod*=.7;lentos=0}
  const c=camara(),k=vert?1:1-o.rev,cam=[c[0]*k,c[1]*k,c[2]*k,c[3]*k],L=vert?EDIF.v:EDIF.h,av=avance(vert),golpe=suena?R.bombo:0;
  // punto de fuga en pantalla, para la luz
  const fy=vert?.46+(.5-.0872*14.97/36-.46)*1.1:.4836-.0875*.756*1.7778*1.03,lx=.5-cam[3]*(vert?.8:.7)*vx,ly=.5+(fy-.5)*vy;o.fuga=ly;
  gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);
  pasa('obra_velo',[tText],null,{uL:[lx,ly,s,0],uR:[Math.min(1,o.P*1.25+.06)*(1+.25*golpe),o.rev,t%600]});
  // profundidad: el lienzo no la tiene, asi que los puntos se pintan en una textura aparte
  const D=fb('obra',W,H);gl.bindFramebuffer(gl.FRAMEBUFFER,D.f);if(!D.rb){D.rb=o.prof=gl.createRenderbuffer();gl.bindRenderbuffer(gl.RENDERBUFFER,D.rb);gl.renderbufferStorage(gl.RENDERBUFFER,gl.DEPTH_COMPONENT16,W,H);gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.RENDERBUFFER,D.rb)}
  gl.viewport(0,0,W,H);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LEQUAL);
  const pon_=(q)=>{gl.useProgram(q.p);const u=q.u;gl.uniform4fv(u.uCam,cam);gl.uniform4f(u.uVis,vx,vy,s,0);gl.uniform1f(u.P,o.P);if(u.uT)gl.uniform1f(u.uT,t%600);gl.uniform1f(u.uV,vert?1:0);gl.uniform1f(u.uZ0,vert?-2.52:-1.5113);return u};
  const cada=(u,f)=>{for(let i=0;i<L.length;i+=3){const e=L[i]-1,x=L[i+2]+av;if(x>13||x<-215)continue;gl.uniform4f(u.uB,x,L[i+1],i%97,0);gl.uniform3fv(u.uTam,TAM[e]);f(e,Math.max(3,-x),x,L[i+1])}};
  let u=pon_(G.bl);gl.colorMask(false,false,false,false);gl.disable(gl.BLEND);gl.bindVertexArray(G.vb);cada(u,(e,d,x,l)=>{if(vert||x<(l?-13:-2))gl.drawArrays(gl.TRIANGLES,0,G.nb)});gl.colorMask(true,true,true,true);
  u=pon_(G.pt);gl.enable(gl.BLEND);gl.depthMask(false);const px=vert?Math.max(1,H/1000)*1.25:Math.max(1,H/900)*1.85,densa=vert?30:60;gl.uniform1f(u.uPx,px);gl.uniform1f(u.uGolpe,golpe);gl.uniform1f(u.uMor,Math.min(1,o.rev*1.6));gl.uniform1f(u.uSal,1-Math.max(0,o.rev-.35)/.65);
  const im=F.s_calle;gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,im?im.t:tText.t);gl.uniform1i(u.uTex,0);
  for(const r of[1,0]){gl.uniform1f(u.uEsp,r);cada(u,(e,d)=>{gl.bindVertexArray(G.vas[e]);gl.drawArrays(gl.POINTS,0,Math.round(N*lod*(r?.4:1)*Math.min(1,Math.max(.14,densa/d))))})}
  gl.depthMask(true);gl.disable(gl.DEPTH_TEST);gl.bindVertexArray(null);
  gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);pasa('obra_pon',[D],null);gl.disable(gl.BLEND);gl.clearColor(0,0,0,1)};
 SH.obra_pon='void main(){fragColor=texture(sTD2DInputs[0],vUV.st);}';
 return o})();
