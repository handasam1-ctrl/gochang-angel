'use strict';
/* 에스겔 1장 13절의 불. 네 대목을 하나씩 풀어 빚음
   횃불 같은 모양   torches  등과 어깨, 겉옷 둘레, 발치에서 타오르는 불꽃
   오르내리는 불    runners  얼굴과 얼굴 사이를 오르락내리락하는 불줄기
   불의 광채        halo     몸 뒤로 번지는 빛
   가운데서 나는 번개 bolts   한가운데에서 가지를 치며 뻗는 번개
   타는 숯불 같은 몸은 creature.js의 깃과 살결 재료에서 다룸.
   번쩍임은 일 초에 두 번을 넘지 않게 하고, 움직임을 줄여 달라고 한 기기에서는 번개를 천천히 밝혔다 끔 */
window.Blaze=(()=>{
const T=THREE,{sin,cos,sqrt,min,max,exp,PI,random}=Math,uT={value:0};

/* 이어 붙여도 표가 나지 않는 구름결 무늬 */
let noise=null;
function noiseTex(){
 if(noise)return noise;
 const N=256,data=new Uint8Array(N*N*4);
 for(let ch=0;ch<2;ch++){
  const out=new Float32Array(N*N);let amp=1,sum=0;
  for(let o=0,g=ch?8:5;o<5;o++,g*=2,amp*=.55){
   const r=new Float32Array(g*g).map(random),ease=t=>t*t*(3-2*t);sum+=amp;
   for(let y=0;y<N;y++)for(let x=0;x<N;x++){
    const u=x/N*g,v=y/N*g,i=Math.floor(u),j=Math.floor(v),a=ease(u-i),b=ease(v-j),at=(p,q)=>r[(q%g)*g+p%g];
    out[y*N+x]+=amp*((at(i,j)*(1-a)+at(i+1,j)*a)*(1-b)+(at(i,j+1)*(1-a)+at(i+1,j+1)*a)*b)}}
  for(let i=0;i<N*N;i++)data[i*4+ch]=255*min(1,max(0,(out[i]/sum-.5)*1.9+.5))}
 for(let i=0;i<N*N;i++)data[i*4+3]=255;
 noise=new T.DataTexture(data,N,N,T.RGBAFormat);noise.wrapS=noise.wrapT=T.RepeatWrapping;noise.magFilter=T.LinearFilter;noise.minFilter=T.LinearMipmapLinearFilter;noise.generateMipmaps=true;noise.needsUpdate=true;return noise}

/* 불빛: 검붉은 끝에서 주홍, 노랑을 지나 흰 속불까지 */
const RAMP='vec3 ramp(float t){vec3 c=mix(vec3(.42,.018,.002),vec3(1.25,.17,.012),smoothstep(0.,.38,t));c=mix(c,vec3(1.95,.58,.055),smoothstep(.32,.72,t));return mix(c,vec3(2.7,1.45,.36),smoothstep(.74,1.05,t));}\n';
/* 밝은 하늘 앞에서도 묻히지 않도록, 더하기와 덮기의 중간으로 섞음 */
const mat=(uniforms,vertexShader,fragmentShader)=>new T.ShaderMaterial({uniforms,vertexShader,fragmentShader,transparent:true,depthWrite:false,side:T.DoubleSide,blending:T.CustomBlending,blendEquation:T.AddEquation,blendSrc:T.OneFactor,blendDst:T.OneMinusSrcAlphaFactor});
const mesh=(g,m,order)=>{const o=new T.Mesh(g,m);o.frustumCulled=false;o.renderOrder=order;o.raycast=()=>{};return o};

/* ── 횃불 ── [x, y, z, 너비, 높이, 세기] */
function torchList(far){
 const lite=far||Stage.mob,L=[],back=lite?6:11,skirt=lite?6:12,feet=lite?5:9;
 for(let i=0;i<back;i++){const u=i/(back-1)*2-1;L.push([u*3.7,8.2+.9*(1-u*u)+random()*.5,-1.25-.55*(1-u*u)-random()*.4,(lite?4.4:3.5)*(.85+random()*.3),(6.6+5.2*(1-u*u))*(.85+random()*.3),1])}
 for(const s of[-1,1])L.push([s*3.2,7.7,-.3,2.7,6.2,1]);
 for(let i=0;i<skirt;i++){const a=(.24+1.52*(i+.5)/skirt)*PI;L.push([sin(a)*2.5,3.2+random()*2.4,cos(a)*1.9,1.9,3.2+random()*1.6,.9])}
 for(let i=0;i<feet;i++){const a=(i+.3)/feet*PI*2;L.push([sin(a)*2.1,-.3,cos(a)*1.8,2.1,3.1+random()*1.9,.95])}
 return L}
function torches(far,u){
 const L=torchList(far),p=new T.PlaneGeometry(2,1,1,7),g=new T.InstancedBufferGeometry();p.translate(0,.5,0);
 g.index=p.index;g.setAttribute('position',p.attributes.position);
 g.setAttribute('aP',new T.InstancedBufferAttribute(new Float32Array(L.flatMap(q=>q.slice(0,3))),3));
 g.setAttribute('aS',new T.InstancedBufferAttribute(new Float32Array(L.flatMap(q=>[q[3],q[4],random()*19,q[5]])),4));g.instanceCount=L.length;
 return mesh(g,mat(u,`uniform float uT,uPow;uniform vec2 uLean;attribute vec3 aP;attribute vec4 aS;varying vec2 vU;varying vec3 vS;
 void main(){float y=position.y,h=aS.y*(.80+.20*uPow)*(1.+.13*sin(uT*2.3+aS.z)+.07*sin(uT*5.9+aS.z*2.));vU=vec2(position.x,y);vS=vec3(aS.z,h/aS.x,aS.w);
  vec3 p=aP+vec3(uLean.x*y*y+sin(uT*1.7+aS.z+y*3.)*.07*y,y,uLean.y*y*y+cos(uT*1.4+aS.z*1.7+y*2.6)*.07*y)*h;
  vec4 m=modelViewMatrix*vec4(p,1.);vec3 up=(modelViewMatrix*vec4(uLean.x*y*2.,1.,uLean.y*y*2.,0.)).xyz;
  m.xyz+=normalize(cross(up,m.xyz))*position.x*aS.x*.5*length(modelMatrix[0].xyz);gl_Position=projectionMatrix*m;}`,
 RAMP+`uniform float uT,uPow;uniform sampler2D uN;varying vec2 vU;varying vec3 vS;
 void main(){float y=vU.y,x=vU.x,sp=.62+.22*fract(vS.x*7.3);
  float n=texture2D(uN,vec2(x*.17+vS.x*.37,y*.21*vS.y-uT*sp*.52)).r,k=texture2D(uN,vec2(x*.38+vS.x*.71,y*.44*vS.y-uT*sp*1.02)).g;n=n*.62+k*.38;
  x+=(n-.5)*1.25*y+(k-.5)*.30;float w=mix(.72,.15,pow(y,.9))*smoothstep(-.06,.16,y);
  float f=1.-abs(x)/w;f=f*.95+(n-.5)*2.1-y*.34+.20;f*=smoothstep(0.,.10,y)*smoothstep(1.,.78,y)*smoothstep(1.,.72,abs(vU.x));f=clamp(f,0.,1.);
  float a=smoothstep(.02,.42,f)*vS.z;gl_FragColor=vec4(ramp(clamp(f*(1.22-y*.62),0.,1.))*a*(.60+.50*uPow),a*.80);}`),5)}

/* ── 오르락내리락하는 불줄기 ── 띠의 자리는 그리는 쪽에서 셈함 */
const ribbon=(n,seg,q)=>{const P=[],Q=[],I=[];for(let i=0;i<n;i++){const b=P.length/3;for(let j=0;j<=seg;j++)for(const s of[-1,1]){P.push(s,j/seg,i);Q.push(...q(i))}for(let j=0;j<seg;j++){const a=b+j*2;I.push(a,a+2,a+1,a+1,a+2,a+3)}}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('q',new T.Float32BufferAttribute(Q,4));g.setIndex(I);return g};
const ribbonV=(path,width,tail)=>`uniform float uT,uW;attribute vec4 q;varying vec2 vU;varying float vI;${path}
 void main(){float s=position.y,t=uT*q.z+q.w;vU=vec2(position.x,s);vI=q.w;vec3 a=path(t-s*${tail}),b=path(t-s*${tail}-.03);
  vec4 m=modelViewMatrix*vec4(a,1.),k=modelViewMatrix*vec4(b,1.);vec3 d=m.xyz-k.xyz,e=cross(d,m.xyz);float l=length(e);e=l>1e-5?e/l:vec3(1.,0.,0.);
  m.xyz+=e*(position.x*${width}*smoothstep(-.02,.07,s)*(1.-.80*s)+sin(s*13.-uT*6.+q.w*3.)*.42*s*${width})*length(modelMatrix[0].xyz);gl_Position=projectionMatrix*m;}`;
const ribbonF=RAMP+`uniform float uT,uPow,uF;uniform sampler2D uN;varying vec2 vU;varying float vI;
 void main(){float s=vU.y,x=vU.x,n=texture2D(uN,vec2(x*.22+vI,s*1.5-uT*.9)).r,k=texture2D(uN,vec2(x*.5+vI*2.,s*3.1-uT*1.7)).g;x+=(n-.5)*(.25+1.3*s);
  float f=(1.-abs(x)*(1.05+s*.7))+(k-.5)*(.4+1.7*s)-s*.55;f=clamp(f,0.,1.)*smoothstep(1.,.80,s)*smoothstep(1.,.7,abs(vU.x));
  float a=smoothstep(.03,.38,f);a*=uF;gl_FragColor=vec4(ramp(clamp(f*(1.45-s*.8),0.,1.1))*a*(.70+.50*uPow),a*.72);}`;
function runners(far,u){
 const base=far||Stage.mob?[33,-33,100,-100,180]:[31,-31,80,-80,128,-128,180,52,-52],n=base.length;
 return mesh(ribbon(n,far?14:26,i=>[base[i]*PI/180,2.35+.35*(i%3),(1.02+.13*(i%4))*(i%2?1:1.12),i*2.399]),
  mat({...u,uW:{value:1},uF:{value:1}},ribbonV(`vec3 path(float t){float v=.5-.5*cos(t),a=q.x+.30*sin(t*.43+q.w*2.),y=mix(.7,16.2,v),r=q.y*(1.-.30*smoothstep(8.5,12.5,y)-.30*smoothstep(13.,16.,y)+.16*sin(v*3.1416));return vec3(sin(a)*r*1.12,y,cos(a)*r*.92);}`,far?'.85':'.62','1.25'),ribbonF),6)}

/* 네 생물 사이의 불: 산 위의 세 생물과 순례자 곁의 생물을 잇는 활 모양 길을 오르내림 */
function between(n){
 const u={uT,uN:{value:noiseTex()},uPow:{value:1},uW:{value:3},uF:{value:0},uA:{value:new T.Vector3()},uB:{value:Array.from({length:n},()=>new T.Vector3())}};
 const o=mesh(ribbon(n*2,30,i=>[i%n,0,.42+.05*(i%n),i*1.7+(i>=n?PI:0)]),mat(u,ribbonV(`uniform vec3 uA,uB[${n}];vec3 path(float t){int k=int(q.x+.5);vec3 b=uB[0];for(int i=0;i<${n};i++)if(i==k)b=uB[i];float v=.5-.5*cos(t),d=distance(uA,b);return mix(uA,b,v)+vec3(sin(v*6.28)*d*.03,sin(v*3.1416)*min(d*.30,46.),0.);}`,'uW','.85'),ribbonF),6);
 o.userData.u=u;return o}

/* ── 가운데서 나는 번개 ── */
function bolt(){
 const CAP=128,P=new Float32Array(CAP*12),D=new Float32Array(CAP*12),E=new Float32Array(CAP*12),I=[],g=new T.BufferGeometry();
 for(let i=0;i<CAP;i++){const a=i*4;I.push(a,a+1,a+2,a+2,a+1,a+3)}
 g.setIndex(I);g.setAttribute('position',new T.BufferAttribute(P,3).setUsage(T.DynamicDrawUsage));g.setAttribute('d',new T.BufferAttribute(D,3).setUsage(T.DynamicDrawUsage));g.setAttribute('e',new T.BufferAttribute(E,3).setUsage(T.DynamicDrawUsage));
 const u={uA:{value:0},uR:{value:1}},o=mesh(g,mat(u,`attribute vec3 d,e;varying vec3 vE;uniform float uR;
 void main(){vE=e;vec4 m=modelViewMatrix*vec4(position,1.);vec3 s=normalize(cross((modelViewMatrix*vec4(d,0.)).xyz,m.xyz));m.xyz+=s*e.x*e.y*length(modelMatrix[0].xyz);gl_Position=projectionMatrix*m;}`,
 `varying vec3 vE;uniform float uA,uR;void main(){float x=vE.x,r=smoothstep(uR+.02,uR-.10,vE.z);float c=exp(-x*x*70.),h=exp(-x*x*7.)*smoothstep(1.,.6,abs(x));vec3 k=vec3(5.2,5.4,6.)*c+vec3(.42,.72,2.1)*h;gl_FragColor=vec4(k*uA*r,(c*.8+h*.25)*uA*r);}`),7);
 o.visible=false;let n=0,age=9,life=1,slow=false;
 const seg=(a,b,w,z0,z1)=>{if(n>=CAP)return;const i=n++*12,dx=b[0]-a[0],dy=b[1]-a[1],dz=b[2]-a[2];[[a,-1,z0],[a,1,z0],[b,-1,z1],[b,1,z1]].forEach(([p,s,z],k)=>{const j=i+k*3;P[j]=p[0];P[j+1]=p[1];P[j+2]=p[2];D[j]=dx;D[j+1]=dy;D[j+2]=dz;E[j]=s;E[j+1]=w;E[j+2]=z})};
 const branch=(p,dir,len,steps,w,z,dep)=>{const st=len/steps;let a=p,v=dir;for(let i=0;i<steps;i++){const j=()=>(random()-.5)*1.5,q=[v[0]+j(),v[1]+j(),v[2]+j()],l=1/Math.hypot(...q),b=[a[0]+q[0]*l*st,max(.1,a[1]+q[1]*l*st),a[2]+q[2]*l*st],z0=z+(1-z)*i/steps,z1=z+(1-z)*(i+1)/steps;seg(a,b,w*(1-.55*i/steps),z0,z1);if(dep&&i>1&&random()<.34)branch(b,[q[0]*l+(random()-.5)*1.7,q[1]*l+(random()-.5)*1.3,q[2]*l+(random()-.5)*1.7],len*.42,5,w*.5,z1,dep-1);a=b}};
 return{o,strike(s){n=0;age=0;slow=s;life=s?2.6:.46;const a=(random()<.5?-1:1)*(.62+random()*1.9),up=-.35+random()*1.35,c=sqrt(max(.1,1-up*up*.5));branch([sin(a)*1.3,6+random()*6.5,cos(a)*1.1],[sin(a)*c,up,cos(a)*c*.8],10+random()*7,18,.62,0,2);g.setDrawRange(0,n*6);for(const k of['position','d','e'])g.attributes[k].needsUpdate=true},
  /* 뻗어 나간 뒤 한 번 되살아났다가 스러짐 */
  step(dt){if(age>life){o.visible=false;return 0}age+=dt;const t=age/life,A=slow?sin(min(1,t)*PI)*.55:t>=1?0:(1-t)*(t<.42?1:.75+.25*cos((t-.42)*10));u.uR.value=slow?1.1:min(1.1,.25+age*11);u.uA.value=max(0,A);o.visible=u.uA.value>.01;return u.uA.value}}}

/* ── 광채 ── */
let haloMap=null;
const haloTex=()=>haloMap||(haloMap=(()=>{const c=document.createElement('canvas');c.width=c.height=256;const g=c.getContext('2d');g.fillStyle='#000';g.fillRect(0,0,256,256);const G=g.createRadialGradient(128,128,0,128,128,128);for(const[t,k]of[[0,'#ffb45a'],[.16,'#c4591a'],[.38,'#5a1d07'],[.68,'#1a0702'],[1,'#000']])G.addColorStop(t,k);g.fillStyle=G;g.fillRect(0,0,256,256);
 g.globalCompositeOperation='lighter';g.translate(128,128);for(let i=0;i<46;i++){g.save();g.rotate(random()*7);const l=60+random()*66,w=.015+random()*.04,R=g.createLinearGradient(0,0,l,0);R.addColorStop(0,'rgba(255,150,60,0)');R.addColorStop(.3,'rgba(255,150,60,.09)');R.addColorStop(1,'rgba(255,90,20,0)');g.fillStyle=R;g.beginPath();g.moveTo(0,0);g.lineTo(l,-l*w);g.lineTo(l,l*w);g.fill();g.restore()}
 return new T.CanvasTexture(c)})());

/* 한 생물에게 두르는 불 */
function make(far){
 const g=new T.Group(),u={uT,uN:{value:noiseTex()},uPow:{value:1},uLean:{value:new T.Vector2()}};
 const hc=new T.Color(),halo=mesh(new T.PlaneGeometry(1,1),new T.ShaderMaterial({uniforms:{t:{value:haloTex()},c:{value:hc},z:{value:25}},transparent:true,depthWrite:false,blending:T.AdditiveBlending,vertexShader:'uniform float z;varying vec2 v;void main(){v=uv;float s=length(modelMatrix[0].xyz);vec4 m=modelViewMatrix*vec4(0.,9.4,0.,1.);m.xyz+=normalize(m.xyz)*5.*s;m.xy+=position.xy*z*s;gl_Position=projectionMatrix*m;}',fragmentShader:'uniform sampler2D t;uniform vec3 c;varying vec2 v;void main(){gl_FragColor=vec4(pow(texture2D(t,v).rgb,vec3(2.2))*c,1.);}'}),3);
 const B=far?[]:[bolt(),bolt(),bolt()];g.add(halo,torches(far,u),runners(far,u),...B.map(b=>b.o));
 let next=.8,ph=random()*9,flash=0;const strike=slow=>{const n=slow?1:1+Math.floor(random()*3);for(let i=0;i<n&&i<B.length;i++)B[i].strike(slow)};
 return{g,get flash(){return flash},strike,
  /* op: 날개를 편 만큼, still: 움직임을 줄인 화면 */
  update(dt,s,op){ph+=dt;const pw=1+.45*op+.10*sin(ph*1.9)+.06*sin(ph*4.3);u.uPow.value+=(pw-u.uPow.value)*min(1,dt*4);
   const lx=-(s.vx||0)*.16,lz=-(s.vz||0)*.16,k=min(1,dt*2.4),c=v=>max(-.75,min(.75,v));u.uLean.value.x+=(c(lx)-u.uLean.value.x)*k;u.uLean.value.y+=(c(lz)-u.uLean.value.y)*k;
   const q=u.uPow.value+flash*.8;halo.material.uniforms.z.value=30*(.94+.06*q);hc.setRGB(1.25*q+flash*.6,1.5*q+flash*.8,1.3*q+flash*2.2);
   if(B.length&&(next-=dt)<0){next=s.still?5+random()*4:.8+random()*1.5;strike(!!s.still)}
   let f=0;for(const b of B)f=max(f,b.step(dt));flash=s.still?0:f}}}
return{make,between,uT}})();
