// Shaders de fiesta_portable (TouchDesigner). Solo cambia de donde leen cada capa.
const SH={
calle:`
// Calle en una sola pasada. Los videos calle_post_* ya llevan horneado: velo, bloom, destello, curva y dispersion
// de lente, desenfoque del agua, vineta y negro del agua. En directo queda lo que depende de la musica:
// mezclar luces, color final (AgX) y grano.
// 0 lat_cerca(r I02, g I01+D01, b D02, a I00) 1 lat_lejos(r L03+04, g L06+07, a D00) 2 drop+central 3 luz fondo+alfa 4 fondo 5 tinte 6 horizonte
uniform vec4 uRitmo;   // x bombo, y presencia de bombo, z fusas desde el ultimo bombo, w tiempo (s)
uniform vec4 uNivel;   // x laterales, y drop, z fondo, w exposicion
uniform vec4 uVista;   // x flip X, y flip Y, z temblor, w horizonte blanco
uniform vec4 uPost;    // x grano, y semilla
const float LATERALES=0.08;   // fuerza general de las luces laterales
const mat3 AI=mat3(0.842479062253094,0.0423282422610123,0.0423756549057051,0.0784335999999992,0.878468636469772,0.0784336,0.0792237451477643,0.0791661274605434,0.879142973793104);
const mat3 AO=mat3(1.19687900512017,-0.0528968517574562,-0.0529716355144438,-0.0980208811401368,1.15190312990417,-0.0980434501171241,-0.0990297440797205,-0.0989611768448433,1.15107367264116);
vec3 lin(vec3 c){ return pow(max(c,0.0),vec3(2.2)); }
float luz(vec3 c){ return dot(c,vec3(0.2126,0.7152,0.0722)); }
float h1(float n){ return fract(sin(n)*43758.5453); }
float vn(float x){ float i=floor(x),f=fract(x); f=f*f*(3.0-2.0*f); return mix(h1(i),h1(i+1.0),f)*2.0-1.0; }
float fb(float x){ return vn(x)*0.7+vn(x*2.3+11.0)*0.3; }
float on(float a,float b){ return abs(a-b)<0.5?1.0:0.0; }
float hash(vec2 p){ vec3 q=fract(vec3(p.xyx)*0.1031); q+=dot(q,q.yzx+33.33); return fract((q.x+q.y)*q.z); }
vec3 agx(vec3 c){
    c=AI*max(c,0.0); c=clamp((log2(max(c,1e-10))+12.47393)/16.5,0.0,1.0);
    vec3 a=c*c,b=a*a;
    c=15.5*b*a-40.14*b*c+31.96*b-6.868*a*c+0.4298*a+0.1191*c-0.00232;
    c=pow(max(c,0.0),vec3(1.35)); float l=luz(c);   // Punchy
    return clamp(AO*(l+(c-l)*1.4),0.0,1.0);
}
uniform vec3 uTin;
ATLAS(4,3)
void main(){
    vec2 res=uTDOutputInfo.res.zw, scr=vUV.st; float asp=res.x/res.y;
    float k=uRitmo.x, t=uRitmo.w, pres=smoothstep(0.30,0.55,uRitmo.y);
    // camara en mano + golpe
    vec3 s=vec3(fb(t*0.9)*0.005,fb(t*0.8+50.0)*0.004,fb(t*0.6+90.0)*0.004)
          +vec3(fb(t*22.0+200.0),fb(t*24.0+300.0),fb(t*18.0+400.0))*vec3(0.008,0.008,0.006)*k*k;
    s*=uVista.z;
    vec2 c=scr-0.5; c.x*=asp; float cs=cos(s.z),sn=sin(s.z); c=mat2(cs,-sn,sn,cs)*c;
    c/=1.0+uVista.z*(0.03+0.015*k*k); c.x/=asp; vec2 uv=c+0.5+s.xy;

    vec3 col=vec3(0.0);
    // --- sin bombo: oscuro, laterales en cadena. Frase de 64 fusas (2 compases)
    if(pres<1.0){
        float n=mod(floor(uRitmo.z),64.0), f=fract(uRitmo.z);
        vec4 wc=vec4(0.0), wl=vec4(0.0);
        if(n<32.0){                       // corcheas sueltas: I00 I02 D00 D02
            float q=mod(floor(n/4.0),4.0); float e=(mod(n,4.0)+f)/4.0; float g=exp(-e*5.0);
            wc.x=on(q,0.0)*g; wl.x=on(q,1.0)*g; wc.y=on(q,2.0)*g; wl.y=on(q,3.0)*g;
        } else if(n<48.0){                // recorrido hasta el fondo, los dos lados
            float m=n-32.0; float q=mod(floor(m/2.0),4.0); float e=(mod(m,2.0)+f)/2.0; float g=exp(-e*2.5);
            wc.xy=vec2(on(q,0.0)*g); wc.zw=vec2(on(q,1.0)*g); wl.z=on(q,2.0)*g*1.6; wl.w=on(q,3.0)*g*2.0;
        } else {                          // strobe 00-01-02
            float q=mod(floor((n-48.0)/2.0),3.0); float g=exp(-(mod(n,2.0)+f)*1.2);   // en la web, mas lento que el strobe original
            wc.xy=vec2(on(q,0.0)*g); wc.zw=vec2(on(q,1.0)*g); wl.xy=vec2(on(q,2.0)*g);
        }
        vec4 C=pow(vec4(G(0,uv),G(1,uv),G(2,uv),G(3,uv)),vec4(2.2))*0.6, L=pow(vec4(G(4,uv),G(5,uv),0.0,G(6,uv)),vec4(2.2))*0.6;
        col=vec3(C.a*wc.x+L.a*wc.y+C.g*wc.z+C.r*wl.x+C.b*wl.y+L.r*wl.z+L.g*wl.w)*uNivel.x*LATERALES*(1.0-pres);
    }
    // --- con bombo: claro, late con cada golpe, con el horizonte blanco siempre encendido
    if(pres>0.0){
        vec4 D=vec4(Q(7,uv),G(8,uv)), F=vec4(Q(9,uv),G(10,uv)), Z=vec4(lin(Q(11,uv)),1.0);
        vec3 fondo=lin(texture(sTD2DInputs[1],mix(uv,1.0-uv,uVista.xy)).rgb), tin=uTin;
        vec3 cla=(lin(D.rgb)*2.6*(0.12+0.75*k*k)+vec3(pow(D.a,2.2)*32.0*(0.010+0.095*k*k))
                +lin(F.rgb)*0.8*tin*(0.25+1.5*k*k))*uNivel.y
                +fondo*(1.0-F.a)*(0.35+0.65*k)*uNivel.z
                +Z.rgb*pow(Z.a,2.2)*9.0*(1.0+0.3*k*k)*uVista.w*min(uNivel.z,1.0);
        col+=cla*pres;
    }
    col*=uNivel.w;
    // azul del vertical y agua casi neutra
    float ex=max(col.b-max(col.r,col.g),0.0); col+=ex*vec3(-0.01,0.10,-0.30);
    float l=luz(col);
    col=max(mix(vec3(l)*vec3(0.97,0.98,1.10),col,0.25+0.75*smoothstep(0.30,0.38,scr.y)),0.0);
    col=agx(col*0.70);
    col=mix(col,vec3(1.0),0.95*pres*smoothstep(0.50,0.93,dot(col,vec3(0.333)))*smoothstep(0.78,0.40,scr.y));   // el blanco llega a blanco
    col+=(hash(floor(scr*res)+uPost.y*vec2(5.0,7.0))-0.5)*uPost.x*(0.25+0.75*smoothstep(0.0,0.2,dot(col,vec3(0.333))));
    fragColor=TDOutputSwizzle(vec4(col,1.0));
}`,
loops_luces:`
// Videos al ritmo: enciende el clip con el bombo y ensena el siguiente con el hi-hat
uniform vec4 uRitmo;   // x bombo, y hi-hat, z presencia, w semilla
uniform vec4 uClip;    // x clip en pantalla, y clip siguiente
uniform vec4 uLuz;     // x luces, y hi-hats, z reposo, w zoom
vec3 clip(int c,vec2 uv){
    vec3 t=c==0?texture(sTD2DInputs[0],uv).rgb:texture(sTD2DInputs[1],uv).rgb;
    return pow(max(t-0.012,0.0),vec3(2.2));   // a lineal, con el negro aplastado
}
vec3 escena(vec2 uv){
    // por debajo de 0.15 es negro total: entre golpes se apaga del todo
    float k=pow(clamp((uRitmo.x-0.15)/0.70,0.0,1.0),2.2), h=pow(clamp((uRitmo.y-0.22)/0.65,0.0,1.0),2.2)*(1.0-k)*mix(0.15,1.0,uRitmo.z);
    vec2 z=(uv-0.5)/(1.0+0.05*uLuz.w*k)+0.5;
    vec3 c=clip(int(uClip.x+0.5),z)*uLuz.x*(1.25*k+uLuz.z*(1.0-uRitmo.z));
    if(h>0.003){ float s=0.006*h; int n=int(uClip.y+0.5); vec2 a=(uv-0.5)/1.03+0.5;
        vec3 d=vec3(clip(n,a+vec2(s,0.0)).r,clip(n,a).g,clip(n,a-vec2(s,0.0)).b);
        c+=d*smoothstep(0.10,0.45,max(d.r,max(d.g,d.b)))*h*0.7*uLuz.y; }   // solo las zonas claras
    return c;
}
void main(){ fragColor=TDOutputSwizzle(vec4(escena(vUV.st),1.0)); }`,
loops_brillos:`
// Videos al ritmo: enciende el clip con el bombo y ensena el siguiente con el hi-hat
uniform vec4 uRitmo;   // x bombo, y hi-hat, z presencia, w semilla
uniform vec4 uClip;    // x clip en pantalla, y clip siguiente
uniform vec4 uLuz;     // x luces, y hi-hats, z reposo, w zoom
vec3 clip(int c,vec2 uv){
    vec3 t=c==0?texture(sTD2DInputs[0],uv).rgb:texture(sTD2DInputs[1],uv).rgb;
    return pow(max(t-0.012,0.0),vec3(2.2));   // a lineal, con el negro aplastado
}
vec3 escena(vec2 uv){
    // por debajo de 0.15 es negro total: entre golpes se apaga del todo
    float k=pow(clamp((uRitmo.x-0.15)/0.70,0.0,1.0),2.2), h=pow(clamp((uRitmo.y-0.22)/0.65,0.0,1.0),2.2)*(1.0-k)*mix(0.15,1.0,uRitmo.z);
    vec2 z=(uv-0.5)/(1.0+0.05*uLuz.w*k)+0.5;
    vec3 c=clip(int(uClip.x+0.5),z)*uLuz.x*(1.25*k+uLuz.z*(1.0-uRitmo.z));
    if(h>0.003){ float s=0.006*h; int n=int(uClip.y+0.5); vec2 a=(uv-0.5)/1.03+0.5;
        vec3 d=vec3(clip(n,a+vec2(s,0.0)).r,clip(n,a).g,clip(n,a-vec2(s,0.0)).b);
        c+=d*smoothstep(0.10,0.45,max(d.r,max(d.g,d.b)))*h*0.7*uLuz.y; }   // solo las zonas claras
    return c;
}
void main(){   // altas luces a 320x180
    vec2 p=1.0/vec2(1280.0,720.0); vec3 a=vec3(0.0);
    for(int j=0;j<4;j++){ vec3 c=escena(vUV.st+(vec2(j%2,j/2)*2.0-1.0)*p); float l=max(c.r,max(c.g,c.b)); a+=min(c*max(l-0.45,0.0)/max(l,1e-4),vec3(3.0)); }
    fragColor=TDOutputSwizzle(vec4(a*0.25,1.0));
}`,
loops_acabado:`
// Bloom, destello, vineta, grano y salida. 0 luces  1 brillos suaves  2 destello
uniform vec4 uPost;    // x bloom, y destello, z grano, w semilla
uniform vec4 uLook;    // x vineta
float hash(vec2 p){ vec3 q=fract(vec3(p.xyx)*0.1031); q+=dot(q,q.yzx+33.33); return fract((q.x+q.y)*q.z); }
void main(){
    vec2 uv=vUV.st; vec3 col=texture(sTD2DInputs[0],uv).rgb, b=texture(sTD2DInputs[1],uv).rgb, d=texture(sTD2DInputs[2],uv).rgb;
    float lleno=1.0-0.85*smoothstep(0.15,0.55,max(b.r,max(b.g,b.b)));   // en fondos claros no vela la imagen
    col+=(b*0.45*uPost.x+d*2.0*uPost.y)*lleno;
    col*=mix(1.0,smoothstep(1.50,0.50,length((uv-0.5)/vec2(0.475,0.711))),0.6*uLook.x);
    vec2 p=floor(uv*uTDOutputInfo.res.zw)+uPost.w*vec2(5.0,7.0);
    float g=(hash(p)*2.0+hash(p+vec2(1.0,0.0))+hash(p+vec2(0.0,1.0)))*0.25-0.5;
    col=max(col*(1.0+g*0.6*uPost.z),0.0);
    float m=max(col.r,max(col.g,col.b)); if(m>0.75) col*=(0.75+0.25*(1.0-exp(-(m-0.75)*4.0)))/m;   // no quema ni cambia el color
    fragColor=TDOutputSwizzle(vec4(pow(col,vec3(1.0/2.2)),1.0));
}`,
destello:`
// Destello horizontal largo
void main(){
    vec2 px=uTD2DInfos[0].res.xy; vec3 a=vec3(0.0); float w=0.0;
    for(int i=-56;i<=56;i++){ float x=float(i), g=pow(0.938,abs(x))*(1.0-abs(x)/57.0); a+=texture(sTD2DInputs[0],vUV.st+vec2(x*px.x,0.0)).rgb*g; w+=g; }
    fragColor=TDOutputSwizzle(vec4(a/w,1.0));
}`,
webi_luces:`
// Suma las luces con el tono de cada una (etalonaje de Blender), aberracion y textura de las pantallas
uniform vec4 uRitmo;   // x bombo, y hi-hat, z semilla
uniform vec4 uNeutra;  // x base, y niebla, z cuanto se apaga la niebla con el bombo
uniform vec4 uRojo;    // x contraluz, y suelo, z niebla
uniform vec4 uTeles;   // brillo de izquierda, centro y derecha
uniform vec4 uVerde;   // x personaje y suelo, y niebla
uniform vec4 uExtra;   // x exposicion, y aberracion, z lente
ATLAS(4,2)
// niebla: cuatro muestras al azar para borrar los bloques de la compresion del video
float NB(int i,vec2 u){float s=0.0,a=fract(sin(dot(u,vec2(1271.9,3117.3)))*43758.5453)*6.2832;for(int j=0;j<4;j++){float t=a+float(j)*1.5708;s+=G(i,u+vec2(cos(t),sin(t)*1.78)*(0.003+0.0025*float(j)));}return s*0.25;}
vec4 cu(vec4 c){ return c*c*c; }
// luces en lineal. Entradas: 0 base  1 verde  2 teles(izq,centro,dcha)+contraluz  3 suelo+niebla roja  4 niebla neutra+niebla verde
void luces(vec2 uv,out vec3 neu,out vec3 roj,out vec3 vrd,out float pan){
    vec3 base=cu(vec4(Q(0,uv),1.0)).rgb*2.0, ver=cu(vec4(Q(1,uv),1.0)).rgb*8.0;
    vec4 te=cu(vec4(Q(2,uv),G(3,uv)));
    vec4 ro=cu(vec4(vec3(G(4,uv)),NB(5,uv))), ni=cu(vec4(vec3(NB(6,uv)),NB(7,uv)));
    float k=pow(uRitmo.x,1.8), h=pow(uRitmo.y,1.8);   // la curva hace que se apaguen del todo
    float t=dot(te.rgb,uTeles.xyz); pan=smoothstep(0.22,0.36,max(te.r,max(te.g,te.b)))*t*k;
    neu=base*uNeutra.x+ni.r*0.016*vec3(0.61,0.78,1.0)*uNeutra.y*(1.0-uNeutra.z*uRitmo.x);
    roj=(vec3(1.0,0.0,0.0)*t+te.a*8.0*vec3(1.0,0.014,0.032)*uRojo.x+ro.r*3.2*vec3(1.0,0.064,0.041)*uRojo.y+ro.a*0.04*vec3(1.0,0.046,0.029)*uRojo.z)*k;
    vrd=(ver*uVerde.x+ni.a*0.05*vec3(0.46,1.0,0.625)*uVerde.y)*h;
}

// nodo Color Correction de Blender: saturacion y ganancia de altas (x), medios (y) y sombras (z); w = general
vec3 cc(vec3 c,vec4 sat,vec4 gan){
    float v=(c.r+c.g+c.b)/3.0, s=1.0-clamp((v-0.2)*5.0+0.5,0.0,1.0), a=clamp((v-0.7)*5.0+0.5,0.0,1.0), m=1.0-s-a;
    vec3 p=vec3(a,m,s); float S=sat.w*dot(p,sat.xyz), G=gan.w*dot(p,gan.xyz), l=dot(c,vec3(0.2126,0.7152,0.0722));
    return max(l+(c-l)*S,0.0)*G;
}
vec3 tono(vec3 c,vec3 sl,vec3 po){ return pow(max(c*sl,0.0),po); }
float hash(vec2 p){ vec3 q=fract(vec3(p.xyx)*0.1031); q+=dot(q,q.yzx+33.33); return fract((q.x+q.y)*q.z); }
vec3 suma(vec2 uv,out float pan){
    vec3 n,r,v; luces(uv,n,r,v,pan);
    r=tono(cc(r,vec4(0.85,1.0,1.0,0.95),vec4(1.0,1.0,0.85,1.0)),vec3(1.0,0.90,0.92),vec3(1.0,1.03,1.02));
    v=tono(cc(v,vec4(0.45,1.35,1.30,1.0),vec4(0.85,1.0,0.70,0.72)),vec3(0.80,1.0,0.75),vec3(1.10,1.15,1.15));
    n=tono(cc(n,vec4(1.0,1.0,1.0,1.2),vec4(1.0)),vec3(0.90,1.0,1.08),vec3(1.04,1.0,0.97));
    return n+r+v;
}
void main(){
    vec2 c=vUV.st-0.5; float p0,p1,p2;
    float k=uExtra.y*(0.018+0.030*pow(uRitmo.y,1.8));
    vec3 col=vec3(suma(c+0.5,p0).r,suma(c/(1.0+0.5*k)+0.5,p1).g,suma(c/(1.0+k)+0.5,p2).b);
    float g=hash(floor(vUV.st*uTDOutputInfo.res.zw)+uRitmo.z*vec2(3.0,11.0))-0.5;
    col.r+=p0*g*0.55;                                   // grano de las pantallas (dithering)
    fragColor=TDOutputSwizzle(vec4(max(col,0.0)*uExtra.x,1.0));
}`,
webi_brillos:`
// Altas luces a 1/4: rgb para bloom, destello y halacion; a = pantallas
uniform vec4 uRitmo;   // x bombo, y hi-hat, z semilla
uniform vec4 uNeutra;  // x base, y niebla, z cuanto se apaga la niebla con el bombo
uniform vec4 uRojo;    // x contraluz, y suelo, z niebla
uniform vec4 uTeles;   // brillo de izquierda, centro y derecha
uniform vec4 uVerde;   // x personaje y suelo, y niebla
uniform vec4 uExtra;   // x exposicion, y aberracion, z lente
ATLAS(4,2)
// niebla: cuatro muestras al azar para borrar los bloques de la compresion del video
float NB(int i,vec2 u){float s=0.0,a=fract(sin(dot(u,vec2(1271.9,3117.3)))*43758.5453)*6.2832;for(int j=0;j<4;j++){float t=a+float(j)*1.5708;s+=G(i,u+vec2(cos(t),sin(t)*1.78)*(0.003+0.0025*float(j)));}return s*0.25;}
vec4 cu(vec4 c){ return c*c*c; }
// luces en lineal. Entradas: 0 base  1 verde  2 teles(izq,centro,dcha)+contraluz  3 suelo+niebla roja  4 niebla neutra+niebla verde
void luces(vec2 uv,out vec3 neu,out vec3 roj,out vec3 vrd,out float pan){
    vec3 base=cu(vec4(Q(0,uv),1.0)).rgb*2.0, ver=cu(vec4(Q(1,uv),1.0)).rgb*8.0;
    vec4 te=cu(vec4(Q(2,uv),G(3,uv)));
    vec4 ro=cu(vec4(vec3(G(4,uv)),NB(5,uv))), ni=cu(vec4(vec3(NB(6,uv)),NB(7,uv)));
    float k=pow(uRitmo.x,1.8), h=pow(uRitmo.y,1.8);   // la curva hace que se apaguen del todo
    float t=dot(te.rgb,uTeles.xyz); pan=smoothstep(0.22,0.36,max(te.r,max(te.g,te.b)))*t*k;
    neu=base*uNeutra.x+ni.r*0.016*vec3(0.61,0.78,1.0)*uNeutra.y*(1.0-uNeutra.z*uRitmo.x);
    roj=(vec3(1.0,0.0,0.0)*t+te.a*8.0*vec3(1.0,0.014,0.032)*uRojo.x+ro.r*3.2*vec3(1.0,0.064,0.041)*uRojo.y+ro.a*0.04*vec3(1.0,0.046,0.029)*uRojo.z)*k;
    vrd=(ver*uVerde.x+ni.a*0.05*vec3(0.46,1.0,0.625)*uVerde.y)*h;
}

void main(){
    vec2 p=1.0/vec2(1280.0,720.0); vec3 a=vec3(0.0); float s=0.0;
    for(int j=0;j<4;j++){ vec2 o=vec2(j%2,j/2)*2.0-1.0; vec3 n,r,v; float q; luces(vUV.st+o*p,n,r,v,q); vec3 c=(n+r+v*0.65)*uExtra.x; float l=max(c.r,max(c.g,c.b)); a+=min(c*max(l-0.5,0.0)/max(l,1e-4),vec3(3.5)); s+=q; }
    fragColor=TDOutputSwizzle(vec4(a*0.25,s*0.25));
}`,
webi_brillo_rojo:`
// Altas luces del golpe rojo: de aqui sale el destello horizontal (con verde o en reposo no hay)
uniform vec4 uRitmo;   // x bombo, y hi-hat, z semilla
uniform vec4 uNeutra;  // x base, y niebla, z cuanto se apaga la niebla con el bombo
uniform vec4 uRojo;    // x contraluz, y suelo, z niebla
uniform vec4 uTeles;   // brillo de izquierda, centro y derecha
uniform vec4 uVerde;   // x personaje y suelo, y niebla
uniform vec4 uExtra;   // x exposicion, y aberracion, z lente
ATLAS(4,2)
// niebla: cuatro muestras al azar para borrar los bloques de la compresion del video
float NB(int i,vec2 u){float s=0.0,a=fract(sin(dot(u,vec2(1271.9,3117.3)))*43758.5453)*6.2832;for(int j=0;j<4;j++){float t=a+float(j)*1.5708;s+=G(i,u+vec2(cos(t),sin(t)*1.78)*(0.003+0.0025*float(j)));}return s*0.25;}
vec4 cu(vec4 c){ return c*c*c; }
// luces en lineal. Entradas: 0 base  1 verde  2 teles(izq,centro,dcha)+contraluz  3 suelo+niebla roja  4 niebla neutra+niebla verde
void luces(vec2 uv,out vec3 neu,out vec3 roj,out vec3 vrd,out float pan){
    vec3 base=cu(vec4(Q(0,uv),1.0)).rgb*2.0, ver=cu(vec4(Q(1,uv),1.0)).rgb*8.0;
    vec4 te=cu(vec4(Q(2,uv),G(3,uv)));
    vec4 ro=cu(vec4(vec3(G(4,uv)),NB(5,uv))), ni=cu(vec4(vec3(NB(6,uv)),NB(7,uv)));
    float k=pow(uRitmo.x,1.8), h=pow(uRitmo.y,1.8);   // la curva hace que se apaguen del todo
    float t=dot(te.rgb,uTeles.xyz); pan=smoothstep(0.22,0.36,max(te.r,max(te.g,te.b)))*t*k;
    neu=base*uNeutra.x+ni.r*0.016*vec3(0.61,0.78,1.0)*uNeutra.y*(1.0-uNeutra.z*uRitmo.x);
    roj=(vec3(1.0,0.0,0.0)*t+te.a*8.0*vec3(1.0,0.014,0.032)*uRojo.x+ro.r*3.2*vec3(1.0,0.064,0.041)*uRojo.y+ro.a*0.04*vec3(1.0,0.046,0.029)*uRojo.z)*k;
    vrd=(ver*uVerde.x+ni.a*0.05*vec3(0.46,1.0,0.625)*uVerde.y)*h;
}

void main(){
    vec2 p=1.0/vec2(1280.0,720.0); vec3 a=vec3(0.0); float k=pow(uRitmo.x,1.8);
    for(int j=0;j<4;j++){ vec2 o=vec2(j%2,j/2)*2.0-1.0; vec3 n,r,v; float q; luces(vUV.st+o*p,n,r,v,q); vec3 c=(n*k*0.2+r)*uExtra.x*(1.0-clamp(q*3.0,0.0,1.0)); float l=max(c.r,max(c.g,c.b)); a+=min(c*max(l-0.35,0.0)/max(l,1e-4),vec3(6.0)); }
    a*=0.25*smoothstep(0.16,0.30,vUV.t);   // sin el suelo
    fragColor=TDOutputSwizzle(vec4(a,1.0));
}`,
webi_optica:`
// Suma bloom, resplandor de las pantallas, destello y halacion
// 0 luces  1 brillos  2 brillos suaves  3 brillos muy suaves  4 destello
uniform vec4 uPost;    // x bloom, y destello, z halacion
void main(){
    vec2 uv=vUV.st; vec3 col=texture(sTD2DInputs[0],uv).rgb;
    vec4 b0=texture(sTD2DInputs[1],uv), b1=texture(sTD2DInputs[2],uv), b2=texture(sTD2DInputs[3],uv);
    col+=(b0.rgb*0.25+b1.rgb*0.55+b2.rgb*0.70)*uPost.x;
    col+=vec3(1.0,0.0,0.0)*(b1.a*0.20+b2.a*0.45)*uPost.x;
    col+=texture(sTD2DInputs[4],uv).rgb*5.0*uPost.y;
    col+=(b1.rgb*0.45+b2.rgb*0.45+vec3(b1.a,0.0,0.0)*0.1)*vec3(1.0,0.32,0.18)*0.8*uPost.z;
    fragColor=TDOutputSwizzle(vec4(col,1.0));
}`,
webi_acabado:`
// Lente, difusion, bordes suaves, vineta, grano de pelicula y AgX de Blender
// 0 optica  1 optica difuminada  2 tabla AgX
uniform vec4 uPost;    // x difusion, y bordes, z grano, w semilla
uniform vec4 uLook;    // x vineta, y contraste, z saturacion, w lente
vec3 agx(vec3 c){      // tabla 32x32x32 sacada de Blender
    vec3 t=clamp((log2(max(c,vec3(1e-6)))+12.0)/16.5,0.0,1.0)*31.0;
    float b0=floor(t.b), b1=min(b0+1.0,31.0); vec2 d=vec2(1.0/1024.0,1.0/32.0);
    c=mix(texture(sTD2DInputs[2],vec2(b0*32.0+t.r+0.5,t.g+0.5)*d).rgb,texture(sTD2DInputs[2],vec2(b1*32.0+t.r+0.5,t.g+0.5)*d).rgb,t.b-b0);
    c=pow(max(c,0.0),vec3(uLook.y)); float l=dot(c,vec3(0.2126,0.7152,0.0722)); return clamp(l+(c-l)*uLook.z,0.0,1.0);
}
float hash(vec2 p){ vec3 q=fract(vec3(p.xyx)*0.1031); q+=dot(q,q.yzx+33.33); return fract((q.x+q.y)*q.z); }
void main(){
    vec2 c=vUV.st-0.5; float r2=dot(c*vec2(1.0,0.5625),c*vec2(1.0,0.5625))/0.329;
    vec2 uv=0.5+c*mix(1.0,0.945+0.055*r2,uLook.w);
    float v=smoothstep(1.45,0.55,length((vUV.st-0.5)/vec2(0.475,0.711))), b=clamp((1.0-v)*uPost.y,0.0,1.0);
    vec3 col=texture(sTD2DInputs[0],uv).rgb;
    if(b>0.02){ vec3 a=col; for(int i=0;i<12;i++){ float t=float(i)*2.39996; a+=texture(sTD2DInputs[0],uv+vec2(cos(t),sin(t))*sqrt((float(i)+0.5)/12.0)*7.0*uTD2DInfos[0].res.xy).rgb; } col=mix(col,a/13.0,b); }
    col=mix(col,texture(sTD2DInputs[1],uv).rgb,uPost.x);
    col*=mix(1.0,0.5+0.5*v,uLook.x);
    vec2 p=floor(vUV.st*uTDOutputInfo.res.zw)+uPost.w*vec2(5.0,7.0);
    float g=(hash(p)*2.0+hash(p+vec2(1.0,0.0))+hash(p+vec2(0.0,1.0)))*0.25-0.5;
    col=col*(1.0+g*0.55*uPost.z)+g*0.004*uPost.z;
    fragColor=TDOutputSwizzle(vec4(agx(max(col,0.0)),1.0));
}`,
paella:`
// Paella (modo tracker): clip 0 tracker, 1 cian con eco, 2 tracker invertido + estrobo a tempo
uniform vec4 uRitmo;    // x tiempos (beats) acumulados, y presencia de bombo
uniform vec4 uEst;      // x estrobo, y luz encendida, z caos, w destellos por tiempo
uniform vec4 uEncuadre;  // x: 0 ajustar, 1 rellenar, 2 triple, 3 triple en vivo; y golpes a pantalla completa
float Hash(float n){ return fract(sin(n*12.9898)*43758.5453); }
float Hs(float n,float s){ return fract(sin(n*12.9898+s*78.233)*43758.5453); }
vec3 Clip(int c,vec2 uv){
    uv=clamp(uv,vec2(0.004),vec2(0.996)); uv.x=uv.x*0.5+(c==1?0.5:0.0);
    vec3 t=texture(sTD2DInputs[0],uv).rgb; if(c==1) return t; return c==2?1.0-t:t;
}
void main(){
    vec2 res=uTDOutputInfo.res.zw; float rel=(res.x/res.y)/0.5625;   // cuantos videos verticales caben a lo ancho
    vec2 uv=vUV.st; float dentro=1.0;
    float beat=uRitmo.x, pres=smoothstep(0.30,0.55,uRitmo.y);
    // triple en vivo: 3 paneles (izquierda y derecha, iguales y enfrentados); con bombo, algun tiempo suelto va a pantalla completa
    bool vivo=uEncuadre.x>2.5, golpe=false; int panel=1;
    if(vivo){
        float b=floor(beat);
        golpe=uEncuadre.z>0.5||(pres>0.5&&mod(b,2.0)>0.5&&Hs(b,61.0)<uEncuadre.y);   // z: zoom fijo
        if(golpe) uv.y=clamp(0.47+(uv.y-0.5)/rel,0.0,1.0);
        else { panel=int(min(floor(uv.x*3.0),2.0)); uv.x=uv.x*3.0-float(panel);
               if(uEncuadre.w>0.5){ if(panel==2) uv.x=1.0-uv.x; else if(panel==1) uv.x=0.5+abs(uv.x-0.5); }   // simetria: centro plegado
               uv.y=0.5+(uv.y-0.5)*3.0/rel; }
    }
    else if(uEncuadre.x<0.5){ uv.x=(uv.x-0.5)*rel+0.5; dentro=step(0.0,uv.x)*step(uv.x,1.0); }
    else if(uEncuadre.x<1.5&&rel<1.0){ uv.x=0.5+(uv.x-0.5)*rel; }   // movil: el video vertical llena la pantalla
    else if(uEncuadre.x<1.5){ uv.y=clamp(0.47+(uv.y-0.5)/rel,0.0,1.0); }
    else { uv.x=fract(uv.x*3.0); uv.y=0.5+(uv.y-0.5)*3.0/rel; }
    // que clip suena: sin bombo el cian; con bombo cambia cada compas, con saltos al azar
    float oct=floor(beat*2.0); int clip=1;
    if(pres>0.5) clip=(Hs(oct,5.0)<uEst.z)?int(Hs(oct,91.0)*3.0):int(mod(floor(beat/4.0),3.0));
    if(vivo&&!golpe&&pres>0.5) clip=(clip+(panel==1?0:1))%3;      // los laterales, el mismo clip; el centro, otro
    float sub=min((Hs(floor(beat),33.0)<uEst.z*0.5)?uEst.w*2.0:uEst.w,4.0);
    float paso=floor(beat*sub), fase=fract(beat*sub);
    bool fuerte=fract(beat)<1.0/sub; bool enc=fase<uEst.y&&(fuerte||Hash(paso)>0.25);
    if(vivo&&!golpe&&!fuerte) enc=enc&&((panel==1)==(mod(paso,2.0)<0.5));  // el golpe enciende todo; entre golpes alterna centro y laterales
    vec3 orig=Clip(clip,uv); vec3 col=orig; float am=uEst.x*pres;
    if(am>0.001){
        float g2=Hash(paso*2.71+5.0), g3=Hash(paso*0.93+23.0);
        vec2 g=uv+vec2((Hash(paso+7.0)>0.7)?(Hash(paso+3.0)-0.5)*0.02:0.0,0.0);
        if(g3<uEst.z*0.25) g=(g-0.5)/(1.0+0.35*Hash(paso+41.0))+0.5;
        float sep=(g2<uEst.z*0.6)?0.02*uEst.z*(Hash(paso+3.3)+0.3):0.0;
        vec3 c=vec3(Clip(clip,g+vec2(sep,0.0)).r,Clip(clip,g).g,Clip(clip,g-vec2(sep,sep*0.5)).b);
        if(Hash(paso+77.0)<uEst.z*0.15&&!(vivo&&clip==1)) c=1.0-c;   // el cian en negativo queda blanco liso
        vec3 fl=mix(vec3(dot(c,vec3(0.299,0.587,0.114))),c,0.4)*vec3(1.05,1.15,1.3)*(fuerte?1.55:1.2)+0.02;
        col=mix(orig,enc?fl:c*vec3(0.04,0.05,0.08),am);
    }
    fragColor=TDOutputSwizzle(vec4(col*dentro,1.0));
}`,
eco:`
// Eco: larga exposicion. La luz deja estela y se apaga sola; el plano no se mueve. 0 imagen  1 fotograma anterior
uniform vec4 uFx;
void main(){
    vec3 c=texture(sTD2DInputs[0],vUV.st).rgb, e=max(texture(sTD2DInputs[1],vUV.st).rgb*mix(0.88,0.982,uFx.x)-0.002,0.0);
    fragColor=TDOutputSwizzle(vec4(max(c,e),1.0));
}`,
sort:`
// Pixel sorting: busca tiras claras en cada columna y las ordena por brillo. a = dentro de una tira
uniform vec4 uFx;      // x intensidad, y bombo, z tiempos
float h1(float n){ return fract(sin(n*12.9898)*43758.5453); }
float lum(vec3 c){ return dot(c,vec3(0.3,0.5,0.2)); }
void main(){
    vec2 res=uTDOutputInfo.res.zw, uv=vUV.st; float a=uFx.x, col=floor(uv.x*res.x/2.0), y=uv.y*res.y;
    vec3 src=texture(sTD2DInputs[0],uv).rgb; float thr=mix(0.34,0.07,a);
    if(lum(src)<thr){ fragColor=TDOutputSwizzle(vec4(src,0.0)); return; }
    float len=mix(36.0,330.0,a)*(0.35+0.65*h1(col))*(0.75+0.35*uFx.y), of=h1(col+71.0)*len;
    float ini=floor((y+of)/len)*len-of, paso=max(1.0,len/36.0);   // cada tira tiene su tramo
    float lo=y, hi=y; int fa=0, fb=0;   // aguanta dos huecos seguidos, para que el grano no corte la tira
    for(int i=0;i<36;i++){ float q=y-paso*float(i+1); if(q<max(ini,0.0)) break; if(lum(textureLod(sTD2DInputs[0],vec2(uv.x,q/res.y),0.0).rgb)<thr){ if(++fa>2) break; } else { fa=0; lo=q; } }
    for(int i=0;i<36;i++){ float q=y+paso*float(i+1); if(q>min(ini+len,res.y)) break; if(lum(textureLod(sTD2DInputs[0],vec2(uv.x,q/res.y),0.0).rgb)<thr){ if(++fb>2) break; } else { fb=0; hi=q; } }
    if(hi-lo<3.0){ fragColor=TDOutputSwizzle(vec4(src,0.0)); return; }
    const int N=12; vec3 c[N]; float l[N];
    for(int i=0;i<N;i++){ c[i]=textureLod(sTD2DInputs[0],vec2(uv.x,(lo+(hi-lo)*(float(i)+0.5)/float(N))/res.y),0.0).rgb; l[i]=lum(c[i])+float(i)*1e-5; }
    float p=clamp((y-lo)/(hi-lo),0.0,1.0)*float(N-1); int r0=int(floor(p)), r1=min(r0+1,N-1); vec3 c0=c[0], c1=c[0];
    for(int i=0;i<N;i++){ int r=0; for(int j=0;j<N;j++) if(l[j]<l[i]) r++; if(r==r0) c0=c[i]; if(r==r1) c1=c[i]; }
    fragColor=TDOutputSwizzle(vec4(mix(c0,c1,fract(p)),1.0));
}`,
sort_mezcla:`
// Pone las tiras ordenadas sobre la imagen a resolucion completa
void main(){ vec4 s=texture(sTD2DInputs[1],vUV.st); fragColor=TDOutputSwizzle(vec4(mix(texture(sTD2DInputs[0],vUV.st).rgb,s.rgb,smoothstep(0.3,0.7,s.a)),1.0)); }`,
sinte:`
// Realimentacion analogica (como una camara mirando su propio monitor), a 640x360. 0 imagen  1 vuelta anterior
uniform vec4 uFx;      // x intensidad, y bombo
uniform vec4 uT;       // x segundos
const mat3 AYIQ=mat3(0.299,0.596,0.211, 0.587,-0.274,-0.523, 0.114,-0.322,0.312);
const mat3 ARGB=mat3(1.0,1.0,1.0, 0.956,-0.272,-1.106, 0.621,-0.647,1.703);
float h(float n){ return fract(sin(n*12.9898)*43758.5453); }
float vn(float x){ float i=floor(x),f=fract(x); f=f*f*f*(f*(f*6.0-15.0)+10.0); return mix(h(i),h(i+1.0),f)-0.5; }
float onda(float y,float t){ float w=vn(y*1.6+t*0.7+7.0)*2.0; return 1.6*w*w*w+0.7*vn(y*2.3-t*0.45)+0.40*vn(y*7.0-t*0.9+40.0)+0.10*vn(y*31.0+t*2.3+90.0); }   // barrigas grandes que viajan + temblor fino
float L(vec2 u){ return dot(texture(sTD2DInputs[1],u).rgb,vec3(0.299,0.587,0.114)); }
void main(){
    vec2 uv=vUV.st, p=uTD2DInfos[1].res.xy; float a=uFx.x, t=uT.x, g=1.0+0.6*uFx.y;
    float Y=(L(uv)*2.0+L(uv+vec2(p.x*7.0,0.0))+L(uv-vec2(p.x*7.0,0.0))+L(uv+vec2(0.0,p.y*3.0))+L(uv-vec2(0.0,p.y*3.0)))/6.0;
    // la propia luz desvia el haz: lo claro se arrastra y sube
    vec2 q=uv-a*g*vec2(0.060*(Y-0.22)+0.012*onda(uv.y,t),0.0015+0.020*Y*Y);
    vec3 s=vec3(0.0); float w=0.0;
    for(int k=0;k<6;k++){ float f=exp(-float(k)*0.55); s+=texture(sTD2DInputs[1],q-vec2(float(k)*1.6*p.x,0.0)).rgb*f; w+=f; }   // arrastre del cable
    vec3 c=AYIQ*(s/w); float r=a*(0.03+0.14*(c.x-0.3)), cs=cos(r), sn=sin(r); c.yz=mat2(cs,sn,-sn,cs)*c.yz;
    c.x=mix(c.x,smoothstep(0.0,1.0,c.x),0.30*a);                         // contraste en cada vuelta
    c.x=c.x>0.82?0.82-(c.x-0.82)*0.7:c.x;                               // lo quemado se da la vuelta
    c.yz*=1.0+0.03*a;  c.yz*=min(1.0,0.42/max(length(c.yz),1e-4));
    vec3 cur=texture(sTD2DInputs[0],uv-vec2(a*0.030*onda(uv.y,t),0.0)).rgb*(1.0+0.5*a); float yc=dot(cur,vec3(0.299,0.587,0.114));
    float k=mix(0.45,0.09,a)*(0.30+1.8*yc);
    fragColor=vec4(clamp(mix(max(ARGB*c,0.0)*mix(0.96,0.992,a),cur,clamp(k,0.0,1.0)),0.0,1.2),1.0);
}`,
glitch:`
// Salida del sintetizador: barrido doblado, blancos que sangran y lineas que se levantan con la luz. 0 imagen  1 realimentacion
uniform vec4 uFx;
uniform vec4 uT;
float h(float n){ return fract(sin(n*12.9898)*43758.5453); }
float vn(float x){ float i=floor(x),f=fract(x); f=f*f*f*(f*(f*6.0-15.0)+10.0); return mix(h(i),h(i+1.0),f)-0.5; }
float onda(float y,float t){ float w=vn(y*1.6+t*0.7+7.0)*2.0; return 1.6*w*w*w+0.7*vn(y*2.3-t*0.45)+0.40*vn(y*7.0-t*0.9+40.0)+0.10*vn(y*31.0+t*2.3+90.0); }   // barrigas grandes que viajan + temblor fino
float lum(vec3 c){ return dot(c,vec3(0.299,0.587,0.114)); }
void main(){
    vec2 res=uTDOutputInfo.res.zw, uv=vUV.st; float a=uFx.x, t=uT.x, g=1.0+0.5*uFx.y;
    float o=onda(uv.y,t), ys=lum(texture(sTD2DInputs[1],uv).rgb); vec2 u=uv-vec2(a*g*(0.085*o+0.130*(ys-0.25)),0.0);
    vec3 base=vec3(0.0); float w=0.0;
    for(int k=0;k<5;k++){ float f=exp(-float(k)*0.6); base+=texture(sTD2DInputs[0],u-vec2(float(k)*a*0.0050,0.0)).rgb*f; w+=f; } base/=w;
    vec2 us=uv-vec2(a*g*0.085*o,0.0); vec3 st=texture(sTD2DInputs[1],us).rgb, img=mix(base,st,0.30+0.65*a);
    vec3 q=vec3(0.0); for(int k=1;k<9;k++) q+=max(texture(sTD2DInputs[1],us-vec2(float(k)*0.017,0.0)).rgb-0.42,0.0)*(1.0-float(k)/9.0);
    img+=q*0.85*a;
    // lineas de barrido que suben segun el brillo
    float S=mix(5.0,9.0,a), H=a*135.0*g, y=uv.y*res.y, j=floor(y/S); vec3 lin=vec3(0.0);
    for(int k=-1;k<20;k++){ float yl=(j-float(k)+0.5)*S; vec3 c=texture(sTD2DInputs[1],vec2(uv.x-a*g*0.085*onda(yl/res.y,t),yl/res.y)).rgb; float l=lum(c), d=abs(y-yl-l*H);
        lin=max(lin,c*(0.8+2.6*l)*smoothstep(1.2+2.0*l,0.2,d)); }
    vec3 col=mix(img*(1.0-0.22*a*(0.5+0.5*cos(y*6.28318/S))),img*0.34+lin*1.35,smoothstep(0.05,0.70,a)*0.9);
    fragColor=TDOutputSwizzle(vec4(clamp(col,0.0,1.0),1.0));
}`
};
