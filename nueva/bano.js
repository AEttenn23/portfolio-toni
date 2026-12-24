// El bano del contacto: tres vistas renderizadas en Blender con su profundidad, puestas en 3D. Al bajar, la camara va de lejos a dentro del vater; al mover el movil se mueve la escena.
const bano=(()=>{const sec=$('#contacto'),cv=$('#bano');let g,p,u={},vis=[],hor=null,pide=false,listo=false,pr=0,ps=0,tb=9,gb=0,vj=0,ox=0,oy=0,nIdx=0;const CYA=.262,ZA=.338;
 // camara: posicion (y,z), inclinacion y angulo con que se ENSENA (el render lleva margen)
 const CAM={v:[[-.60,1.60,-37,86],[-.10,1.22,-55,84],[.10,.92,-64,72]],h:[[-.80,1.66,-36,60],[-.30,1.42,-54,60],[.02,1.02,-62,61]]},REN={v:[97,96,84],h:[70,72,73]},N={v:['lejos','medio','dentro'],h:['hlejos','hmedio','hdentro']};
 const VS=`#version 300 es
precision highp float;layout(location=0)in vec2 a;layout(location=1)in vec4 q;uniform mat4 uM;uniform vec3 uC;uniform float uT;out vec2 v;out vec3 w;out float r;
void main(){v=a;w=q.xyz;r=q.w;gl_Position=uM*vec4(q.xyz,1.);}`,
 FS=`#version 300 es
precision highp float;in vec2 v;in vec3 w;in float r;uniform sampler2D t;uniform vec3 uC,uL;uniform vec2 uR;uniform float uA,uT,uK,uE,uV,uF;out vec4 c;
float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}
float al(vec2 p){float d=length(p);return n(p*22.+uT*.55)*.6+n(p*41.-uT*.8)*.3+sin(d*95.-uE*22.)*exp(-uE*2.4)*exp(-d*5.)*uK*.9;}
void main(){vec2 uv=v;float m=0.;vec3 ra=w-uC;vec2 p=uC.xy+ra.xy*(${ZA}-uC.z)/ra.z-vec2(0.,${CYA}),a=uC.xy+ra.xy*(.417-uC.z)/ra.z-vec2(0.,${CYA});   // agua y hueco del asiento por formula, no por la malla: borde limpio
 a=abs(a)/vec2(.1165,a.y<0.?.2125:.1265);float e=length(p/vec2(.1465,p.y<0.?.2335:.1805)),o=pow(a.x,2.15)+pow(a.y,p.y<0.?2.:2.4);m=smoothstep(1.,.97,e)*smoothstep(1.,.965,o)*step(ra.z,-.01)*step(w.z,.42);
 vec3 k=vec3(0.);if(m>.0){float s=.006;vec2 gr=vec2(al(p+vec2(s,0.))-al(p-vec2(s,0.)),al(p+vec2(0.,s))-al(p-vec2(0.,s)));uv+=gr*vec2(.020,-.014)*m;
  vec3 no=normalize(vec3(-gr*.55,1.)),vi=normalize(uC-w),li=normalize(uL-w);float sp=pow(max(dot(no,normalize(vi+li)),0.),260.);k=vec3(.75,.9,1.)*sp*.9*m+vec3(.05,.22,.5)*(gr.x+gr.y)*.55*m;}
 c=vec4(texture(t,uv).rgb+k,1.);vec2 s_=gl_FragCoord.xy/uR*2.-1.;float vi_=dot(s_*vec2(.80,.88),s_*vec2(.80,.88));c.rgb*=mix(1.,.16,smoothstep(.25,1.55,vi_));c.rgb=mix(c.rgb,c.rgb*c.rgb*(3.-2.*c.rgb),.35);float bo=smoothstep(.40,.14,r);vec2 q_=min(v,1.-v);c.a=uA*mix(1.,bo,uV)*mix(1.,smoothstep(0.,.10,q_.x)*smoothstep(0.,.07,q_.y),uF);c.rgb*=c.a;}`;
 const mul=(a,b)=>{const o=new Float32Array(16);for(let i=0;i<4;i++)for(let j=0;j<4;j++){let s=0;for(let k=0;k<4;k++)s+=a[k*4+j]*b[i*4+k];o[i*4+j]=s}return o};
 function ejes(P){const s=Math.sin(P),c=Math.cos(P);return{f:[0,c,s],a:[0,-s,c]}}
 function carga(){if(pide)return;pide=true;g=cv.getContext('webgl2',{alpha:false,antialias:true,powerPreference:'high-performance'});if(!g){sec.classList.add('fijo');return}
  const sh=(t,s)=>{const x=g.createShader(t);g.shaderSource(x,s);g.compileShader(x);if(!g.getShaderParameter(x,g.COMPILE_STATUS))console.error(g.getShaderInfoLog(x));return x};p=g.createProgram();g.attachShader(p,sh(g.VERTEX_SHADER,VS));g.attachShader(p,sh(g.FRAGMENT_SHADER,FS));g.linkProgram(p);if(!g.getProgramParameter(p,g.LINK_STATUS)){g=null;sec.classList.add('fijo');return}
  for(const n of['uM','uC','uL','uT','uA','uK','uE','uV','uF','uR','t'])u[n]=g.getUniformLocation(p,n);cv.addEventListener('webglcontextlost',e=>{e.preventDefault();g=null;sec.classList.add('fijo')});trae()}
 async function trae(){const q=innerWidth>innerHeight*1.05?'h':'v';if(q===hor)return;hor=q;const L=[];
  // primero la vista de lejos, que es la que se ve al llegar
  for(const i of[0,2,1]){const n=N[q][i];try{const im=new Image;im.src=`media/bano_${n}.webp`;const[b]=await Promise.all([fetch(`media/bano_${n}.bin`).then(r=>{if(!r.ok)throw 0;return r.arrayBuffer()}),im.decode()]);if(hor!==q||!g)return;L[i]=malla(q,i,b,im);vis=L;listo=true;sec.classList.add('hecho')}catch(e){}}if(!listo)sec.classList.add('fijo')}
 function malla(q,i,b,im){const D=new Uint16Array(b),W=D[0],H=D[1],zmi=D[2]/1e4,zma=D[3]/1e4,C=CAM[q][i],E=ejes(C[2]*Math.PI/180),ty=Math.tan(REN[q][i]*Math.PI/360),tx=ty*im.naturalWidth/im.naturalHeight,V=new Float32Array(W*H*6),I=new Uint32Array((W-1)*(H-1)*6),z=k=>zmi+(zma-zmi)*D[4+k]/65535;
  for(let y=0;y<H;y++)for(let x=0;x<W;x++){const k=y*W+x,a=x/(W-1),o=y/(H-1),d=z(k),X=(a*2-1)*tx*d,Y=(1-o*2)*ty*d;let mi=d,ma=d;for(const j of[k-1,k+1,k-W,k+W])if(j>=0&&j<W*H){const e=z(j);if(e<mi)mi=e;if(e>ma)ma=e}
   V.set([a,o,X,C[0]+E.f[1]*d+E.a[1]*Y,C[1]+E.f[2]*d+E.a[2]*Y,Math.min(1,(ma-mi)/(d*.09))],k*6)}
  let n=0;for(let y=0;y<H-1;y++)for(let x=0;x<W-1;x++){const k=y*W+x;I[n++]=k;I[n++]=k+W;I[n++]=k+1;I[n++]=k+1;I[n++]=k+W;I[n++]=k+W+1}
  const va=g.createVertexArray();g.bindVertexArray(va);g.bindBuffer(g.ARRAY_BUFFER,g.createBuffer());g.bufferData(g.ARRAY_BUFFER,V,g.STATIC_DRAW);g.enableVertexAttribArray(0);g.vertexAttribPointer(0,2,g.FLOAT,false,24,0);g.enableVertexAttribArray(1);g.vertexAttribPointer(1,4,g.FLOAT,false,24,8);g.bindBuffer(g.ELEMENT_ARRAY_BUFFER,g.createBuffer());g.bufferData(g.ELEMENT_ARRAY_BUFFER,I,g.STATIC_DRAW);g.bindVertexArray(null);
  const tx2=g.createTexture();g.bindTexture(g.TEXTURE_2D,tx2);g.texImage2D(g.TEXTURE_2D,0,g.RGBA,g.RGBA,g.UNSIGNED_BYTE,im);g.generateMipmap(g.TEXTURE_2D);for(const[a,v]of[[g.TEXTURE_WRAP_S,g.CLAMP_TO_EDGE],[g.TEXTURE_WRAP_T,g.CLAMP_TO_EDGE],[g.TEXTURE_MIN_FILTER,g.LINEAR_MIPMAP_LINEAR]])g.texParameteri(g.TEXTURE_2D,a,v);return{va,tx:tx2,n}}
 const S=(a,b,x)=>{x=Math.min(1,Math.max(0,(x-a)/(b-a)));return x*x*(3-2*x)};
 function pinta(t){const r=sec.getBoundingClientRect(),vh=innerHeight;pr=Math.min(1,Math.max(0,-r.top/Math.max(1,r.height-vh)));const dt=Math.min(.05,Math.max(.001,t-vj));vj=t;ps+=(pr-ps)*(quieto?1:1-Math.exp(-dt*9));
  const e=S(.52,.97,ps);sec.style.setProperty('--b',e.toFixed(4));sec.classList.toggle('llega',e>.5);
  if(!g||!listo||r.top>vh||r.bottom<0)return;if((innerWidth>innerHeight*1.05?'h':'v')!==hor)trae();
  const b=R.bombo;if(b>.85&&gb<=.85&&suena)tb=0;gb=b;tb+=dt;
  const d=Math.min(chico?2:1.5,devicePixelRatio||1),W=Math.round(cv.clientWidth*d),H=Math.round(cv.clientHeight*d);if(!W)return;if(cv.width!==W||cv.height!==H){cv.width=W;cv.height=H}
  const K=CAM[hor],x=ps*2,i=Math.min(1,Math.floor(x)),f=x-i,s=quieto?Math.round(f):f,mx=(a,b)=>a+(b-a)*s,A=K[i],Z=K[i+1],le=1-ps*.55;
  ox+=((quieto?0:tilt.x)-ox)*.12;oy+=((quieto?0:tilt.y)-oy)*.12;const k=b*(suena&&!quieto?1:0)*.006,y0=mx(A[0],Z[0]),z0=mx(A[1],Z[1])-k,P=(mx(A[2],Z[2])+oy*2.2+(hor==='v'?Math.max(0,Math.min(.17,W/H-.463))*32*ps:0))*Math.PI/180,E=ejes(P),bx=quieto?0:Math.sin(t*.7)*.004;
  const C=[ox*.075*le+bx,y0+E.a[1]*oy*.05*le,z0+E.a[2]*oy*.05*le],gi=-ox*.055*le,cg=Math.cos(gi),sg=Math.sin(gi);   // la camara se desplaza y vuelve a mirar al centro
  const F=[E.f[0]*cg-sg*1,E.f[1]*cg,E.f[2]*cg],Rr=[cg,E.f[1]*sg,E.f[2]*sg],U=[Rr[1]*F[2]-Rr[2]*F[1],Rr[2]*F[0]-Rr[0]*F[2],Rr[0]*F[1]-Rr[1]*F[0]],dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
  const as=W/H,G=REN[hor],ty=Math.min(Math.tan(mx(A[3],Z[3])*Math.PI/360),.95*Math.tan(mx(G[i],G[i+1])*Math.PI/360)*(hor==='v'?.463:1.778)/as),M=mul(new Float32Array([1/(ty*as),0,0,0,0,1/ty,0,0,0,0,-1.004,-1,0,0,-.04008,0]),new Float32Array([Rr[0],U[0],-F[0],0,Rr[1],U[1],-F[1],0,Rr[2],U[2],-F[2],0,-dot(Rr,C),-dot(U,C),dot(F,C),1]));
  g.viewport(0,0,W,H);g.clearColor(.01,.012,.02,1);g.enable(g.DEPTH_TEST);g.depthFunc(g.LEQUAL);g.clear(g.COLOR_BUFFER_BIT|g.DEPTH_BUFFER_BIT);g.useProgram(p);g.uniformMatrix4fv(u.uM,false,M);g.uniform3fv(u.uC,C);g.uniform3f(u.uL,.07+ox*.1,-.05,1.3);g.uniform1f(u.uT,quieto?0:t%600);g.uniform1f(u.uK,suena?1:.0);g.uniform1f(u.uE,tb);g.uniform1i(u.t,0);g.uniform2f(u.uR,W,H);g.activeTexture(g.TEXTURE0);
  // se funden las dos vistas vecinas: comparten el mismo espacio, asi que solo cambia el detalle
  const a=vis[i],z=vis[i+1],D=[];if(a&&z){const w=S(.25,.8,f);if(w<=0)D.push([a,1]);else if(w>=1)D.push([z,1]);else if(w<.5)D.push([a,1],[z,1,0,1],[a,1-w,w*2]);else D.push([a,1],[z,w,2-w*2,1])}   // debajo va la que menos pesa: rellena lo que a la otra le queda tapado
  else D.push([a||z||vis[0]||vis[2],1]);
  D.forEach(([o,al,bo,pl],n)=>{if(!o)return;if(n)g.clear(g.DEPTH_BUFFER_BIT);if(n){g.enable(g.BLEND);g.blendFunc(g.ONE,g.ONE_MINUS_SRC_ALPHA)}else g.disable(g.BLEND);g.uniform1f(u.uA,al);g.uniform1f(u.uF,pl?1:0);g.uniform1f(u.uV,n?Math.min(1,bo*2):0);g.bindTexture(g.TEXTURE_2D,o.tx);g.bindVertexArray(o.va);g.drawElements(g.TRIANGLES,o.n,g.UNSIGNED_INT,0)});g.bindVertexArray(null)}
 const tapa=()=>listo&&sec.getBoundingClientRect().top<=0;
 return{carga,pinta,tapa,get p(){return ps}}})();
