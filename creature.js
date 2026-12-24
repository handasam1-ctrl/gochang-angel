'use strict';
/* 에스겔 1장의 생물: 거리함수로 덩어리를 빚어 그물로 바꾼 조형. 앞(남쪽)이 +z, 생물의 오른쪽(서쪽)이 -x */
window.Creature=(()=>{
const T=THREE,{sin,cos,abs,max,min,sqrt,PI,atan2,pow}=Math;
const uT={value:0},uGust={value:0};
/* ── 거리함수 ── */
const ell=(x,y,z,cx,cy,cz,a,b,c)=>{x-=cx;y-=cy;z-=cz;const p=x/a,q=y/b,r=z/c,k=sqrt(p*p+q*q+r*r),u=p/a,v=q/b,w=r/c,l=sqrt(u*u+v*v+w*w);return l<1e-6?-min(a,b,c):k*(k-1)/l};
const cap=(x,y,z,ax,ay,az,bx,by,bz,r1,r2)=>{const dx=bx-ax,dy=by-ay,dz=bz-az,px=x-ax,py=y-ay,pz=z-az;let t=(px*dx+py*dy+pz*dz)/(dx*dx+dy*dy+dz*dz);t=t<0?0:t>1?1:t;const ex=px-dx*t,ey=py-dy*t,ez=pz-dz*t;return sqrt(ex*ex+ey*ey+ez*ez)-(r1+(r2-r1)*t)};
const sm=(a,b,k)=>{const h=max(k-abs(a-b),0)/k;return min(a,b)-h*h*k*.25},sx=(a,b,k)=>-sm(-a,-b,k);

function net(f,lo,hi,st,cav='#1a0d07',top='#80603f',aod=.09){
 const nx=Math.ceil((hi[0]-lo[0])/st)+1,ny=Math.ceil((hi[1]-lo[1])/st)+1,nz=Math.ceil((hi[2]-lo[2])/st)+1,V=new Float32Array(nx*ny*nz),I=(i,j,k)=>i+nx*(j+ny*k);
 for(let k=0,n=0;k<nz;k++)for(let j=0;j<ny;j++)for(let i=0;i<nx;i++,n++)V[n]=f(lo[0]+i*st,lo[1]+j*st,lo[2]+k*st);
 const id=new Int32Array(V.length).fill(-1),P=[],ix=[],E=[[0,1],[2,3],[4,5],[6,7],[0,2],[1,3],[4,6],[5,7],[0,4],[1,5],[2,6],[3,7]],c=new Float32Array(8);
 for(let k=0;k<nz-1;k++)for(let j=0;j<ny-1;j++)for(let i=0;i<nx-1;i++){let m=0;for(let q=0;q<8;q++){c[q]=V[I(i+(q&1),j+(q>>1&1),k+(q>>2))];if(c[q]<0)m++}if(!m||m===8)continue;
  let X=0,Y=0,Z=0,n=0;for(const[a,b]of E)if(c[a]<0!==c[b]<0){const t=c[a]/(c[a]-c[b]);X+=(a&1)+((b&1)-(a&1))*t;Y+=(a>>1&1)+((b>>1&1)-(a>>1&1))*t;Z+=(a>>2)+((b>>2)-(a>>2))*t;n++}
  id[I(i,j,k)]=P.length/3;P.push(lo[0]+(i+X/n)*st,lo[1]+(j+Y/n)*st,lo[2]+(k+Z/n)*st)}
 const quad=(a,b,c,d,s)=>{if(a<0||b<0||c<0||d<0)return;s?ix.push(a,b,c,a,c,d):ix.push(a,c,b,a,d,c)};
 for(let k=1;k<nz-1;k++)for(let j=1;j<ny-1;j++)for(let i=1;i<nx-1;i++){const v=V[I(i,j,k)]<0;
  if(v!==V[I(i+1,j,k)]<0)quad(id[I(i,j-1,k-1)],id[I(i,j,k-1)],id[I(i,j,k)],id[I(i,j-1,k)],v);
  if(v!==V[I(i,j+1,k)]<0)quad(id[I(i-1,j,k-1)],id[I(i-1,j,k)],id[I(i,j,k)],id[I(i,j,k-1)],v);
  if(v!==V[I(i,j,k+1)]<0)quad(id[I(i-1,j-1,k)],id[I(i,j-1,k)],id[I(i,j,k)],id[I(i-1,j,k)],v)}
 const N=new Float32Array(P.length),C=new Float32Array(P.length),a=new T.Color(cav).convertSRGBToLinear(),b=new T.Color(top).convertSRGBToLinear(),e=st*.6;
 for(let i=0;i<P.length;i+=3){const x=P[i],y=P[i+1],z=P[i+2];let u=f(x+e,y,z)-f(x-e,y,z),v=f(x,y+e,z)-f(x,y-e,z),w=f(x,y,z+e)-f(x,y,z-e);const l=sqrt(u*u+v*v+w*w)||1;u/=l;v/=l;w/=l;N[i]=u;N[i+1]=v;N[i+2]=w;
  const ao=min(1,max(0,(f(x+u*aod,y+v*aod,z+w*aod)/aod*.6+f(x+u*aod*2.6,y+v*aod*2.6,z+w*aod*2.6)/(aod*2.6)*.4-.25)/.7)),m=ao*ao*(3-2*ao);
  C[i]=a.r+(b.r-a.r)*m;C[i+1]=a.g+(b.g-a.g)*m;C[i+2]=a.b+(b.b-a.b)*m}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('normal',new T.BufferAttribute(N,3));g.setAttribute('color',new T.BufferAttribute(C,3));g.setIndex(ix);return g}

/* ── 네 얼굴 ── */
const human=(x,y,z)=>{const a=abs(x);
 let d=ell(a,y,z,0,.26,-.04,.40,.47,.47);
 d=sm(d,ell(a,y,z,0,-.10,.14,.31,.44,.33),.14);
 d=sm(d,cap(a,y,z,.20,-.32,.10,.05,-.49,.33,.10,.09),.12);
 d=sm(d,ell(a,y,z,.205,-.05,.34,.115,.09,.10),.09);
 d=sm(d,cap(a,y,z,.05,.145,.455,.265,.15,.345,.042,.036),.06);
 d=sx(d,-ell(a,y,z,.155,.045,.50,.10,.062,.085),.05);
 d=sm(d,ell(a,y,z,.152,.038,.395,.088,.052,.075),.012);
 d=sm(d,cap(a,y,z,.075,.045,.455,.225,.045,.405,.013,.012),.02);
 d=sm(d,cap(a,y,z,0,.13,.455,0,-.115,.575,.036,.052),.045);
 d=sm(d,ell(a,y,z,.052,-.135,.525,.043,.036,.05),.025);
 d=sx(d,-ell(a,y,z,.032,-.172,.548,.018,.014,.026),.012);
 d=sx(d,-cap(a,y,z,0,-.205,.562,0,-.25,.532,.010,.014),.03);
 d=sm(d,cap(a,y,z,0,-.272,.482,.098,-.296,.418,.030,.014),.022);
 d=sm(d,cap(a,y,z,0,-.336,.470,.078,-.326,.42,.036,.016),.024);
 d=sx(d,-cap(a,y,z,0,-.306,.515,.10,-.306,.435,.008,.007),.012);
 d=sm(d,ell(a,y,z,0,-.475,.375,.085,.07,.08),.07);
 d=sm(d,cap(a,y,z,0,-.45,-.02,0,-1.25,-.12,.235,.36),.10);
 const w=sin(y*7+a*5)*.05,th=atan2(x+w,z+.12);
 let h=ell(x,y,z,0,.30,-.13,.535,.60,.57)+.020*sin(th*17+y*6)+.012*sin(th*37-y*9);
 h=sm(h,cap(a+w*.8,y,z,.43,.12,-.10,.51,-.95,-.10,.15,.135)+.026*sin(a*46+z*38+y*5),.12);
 h=sm(h,ell(x,y,z,0,-.45,-.42,.60,.85,.34)+.022*sin(x*30+sin(y*8)*1.4),.12);
 h=sx(h,-ell(a,y,z,0,-.03,.54,.325,.53-.9*a*a,.44),.05);
 return sm(d,h,.02)};
const lion=(x,y,z)=>{const a=abs(x);
 let d=ell(a,y,z,0,.12,0,.40,.37,.44);
 d=sm(d,ell(a,y,z,0,.02,.40,.225,.175,.33),.12);
 d=sm(d,cap(a,y,z,0,.22,.32,0,.12,.70,.115,.080),.07);
 d=sm(d,ell(a,y,z,.115,-.055,.60,.125,.105,.145),.05);
 d=sm(d,ell(a,y,z,0,.085,.748,.10,.055,.055),.025);
 d=sx(d,-ell(a,y,z,.055,.06,.80,.028,.022,.03),.015);
 d=sm(d,cap(a,y,z,.08,.30,.37,.30,.25,.20,.070,.055),.07);
 d=sm(d,ell(a,y,z,.30,-.06,.16,.15,.20,.22),.10);
 let j=cap(a,y,z,.10,-.24,.06,.05,-.46,.48,.13,.085);j=sm(j,ell(a,y,z,0,-.47,.52,.12,.085,.12),.07);
 d=sm(d,j,.07);
 d=sx(d,-ell(a,y,z,0,-.235,.55,.150,.120,.40),.035);
 d=sm(d,ell(a,y,z,0,-.345,.42,.085,.035,.22),.03);
 const mz=max(0,1-abs(z-.5)*5);d+=.007*sin(y*70+a*40)*mz*(y>.02?1:0);
 d=sx(d,-ell(a,y,z,.185,.175,.405,.085,.050,.07),.035);
 d=sm(d,ell(a,y,z,.18,.168,.355,.062,.044,.05),.012);
 d=sm(d,ell(a,y,z,.37,.47,-.06,.13,.15,.065),.04);d=sx(d,-ell(a,y,z,.37,.47,.02,.075,.09,.05),.03);
 const g=atan2(y+.06,x),r=sqrt(x*x+y*y);
 let m=ell(x,y,z,0,-.12,-.50,.88,1.02,.66)+.050*sin(g*11+z*6+sin(r*7)*1.2)+.026*sin(g*25-z*11+r*8);
 m=sm(m,ell(x,y,z,0,-.02,-.15,.64,.74,.30)+.040*sin(g*15+r*9)+.018*sin(g*34-r*12),.10);
 m=sm(m,ell(x,y,z,0,-.82,.05,.34,.42,.30)+.035*sin(x*26+y*6),.12);
 return sm(d,m,.045)};
const ox=(x,y,z)=>{const a=abs(x);
 let d=ell(a,y,z,0,.22,0,.335,.32,.35);
 d=sm(d,ell(a,y,z,0,.46,-.05,.23,.12,.19)+.018*sin(x*40)*sin(z*34+y*20),.09);
 d=sm(d,cap(a,y,z,0,.12,.12,0,-.24,.76,.255,.180),.10);
 d=sm(d,cap(a,y,z,0,.26,.30,0,-.12,.82,.075,.07),.09);
 d=sm(d,ell(a,y,z,0,-.29,.86,.220,.158,.135),.06);
 d=sm(d,ell(a,y,z,.11,-.245,.93,.075,.06,.06),.04);
 d=sx(d,-ell(a,y,z,.115,-.25,.99,.045,.030,.05),.02);
 d=sx(d,-cap(a,y,z,0,-.385,1.0,.19,-.35,.74,.014,.012),.02);
 d=sm(d,cap(a,y,z,.12,.27,.28,.31,.19,.15,.065,.05),.07);
 d=sx(d,-ell(a,y,z,.285,.10,.315,.055,.055,.08),.03);
 d=sm(d,ell(a,y,z,.262,.10,.285,.045,.050,.062),.012);
 d=sm(d,ell(a,y,z,.20,-.09,.16,.155,.24,.27),.10);
 const e=cap(a,y,z,.30,.28,-.10,.68,.17,-.04,.085,.035);d=sm(d,e,.05);d=sx(d,-cap(a,y,z+.0,.40,.275,-.01,.64,.19,.02,.03,.012),.03);
 let n=ell(x,y,z,0,-.32,-.58,.44,.72,.50)+.016*sin(y*24+abs(x)*9);
 n=sm(n,cap(a,y,z,0,-.55,-.05,0,-.95,-.25,.10,.14),.15);
 return sm(d,n,.14)};
const eagle=(x,y,z)=>{const a=abs(x);
 let d=ell(a,y,z,0,.12,0,.28,.255,.38);
 d=sm(d,cap(a,y,z,.05,.255,.33,.265,.215,-.06,.050,.035),.05);
 d=sx(d,-ell(a,y,z,.25,.135,.20,.05,.045,.075),.025);
 d=sm(d,ell(a,y,z,.212,.130,.195,.052,.048,.062),.01);
 let b=cap(a,y,z,0,.10,.30,0,.10,.55,.150,.118);b=sm(b,cap(a,y,z,0,.10,.55,0,-.02,.735,.118,.070),.04);b=sm(b,cap(a,y,z,0,-.02,.735,0,-.20,.765,.070,.010),.03);
 b=sm(b,cap(a,y,z,.02,-.055,.26,0,-.06,.585,.085,.040),.015);b=sx(b,-ell(a,y,z,.105,.125,.43,.03,.02,.03),.015);
 d=sm(d,b,.035);
 const th=atan2(x,z);let n=cap(x,y,z,0,.02,-.12,0,-.95,-.30,.29,.56)+.030*sin(y*30+sin(th*9)*2.2)*min(1,max(0,.15-y)*4)+.012*sin(th*22+y*12);
 return sm(d,n,.10)};
const legs=(x,y,z)=>{const a=abs(x)-.44;
 let d=cap(a,y,z,.02,3.1,-.04,0,1.85,.02,.33,.185);
 d=sm(d,ell(a,y,z,0,1.70,.04,.18,.20,.19),.08);
 d=sm(d,cap(a,y,z,0,1.55,.02,0,.62,0,.135,.105),.08);
 d=sm(d,cap(a,y,z,0,1.60,-.12,0,.58,-.10,.060,.055),.05);
 d=sm(d,cap(a,y,z,.07,1.5,.10,.05,.9,.08,.045,.03),.06);
 d=sm(d,ell(a,y,z,0,.56,0,.158,.14,.17),.06);
 d=sm(d,cap(a,y,z,0,.48,.02,0,.33,.09,.135,.150),.05);
 let h=ell(a,y,z,0,.06,.13,.235,.34,.30);h=sx(h,-y,.02);h=sx(h,y-.33,.03);
 h+=.006*sin(y*55);d=sm(d,h,.02);
 return sx(d,-max(abs(a)-.022,y-.40,-(z-.02)),.03)};
const hand=(x,y,z)=>{
 let d=cap(x,y,z,0,.1,0,0,-.85,0,.165,.088);
 d=sm(d,ell(x,y,z,0,-1.05,.01,.128,.175,.058),.05);
 for(let i=0;i<4;i++){const u=-.093+.062*i,l=[.13,.17,.16,.11][i],s=u*.35;d=sm(d,min(cap(x,y,z,u,-1.18,.01,u+s,-1.19-l,.035,.032,.028),cap(x,y,z,u+s,-1.19-l,.035,u+s*1.4,-1.19-l*1.85,.10,.028,.020)),.018)}
 d=sm(d,min(cap(x,y,z,-.09,-.98,.02,-.20,-1.12,.07,.040,.034),cap(x,y,z,-.20,-1.12,.07,-.215,-1.25,.12,.033,.022)),.03);
 return d};

/* ── 그림 자료 ── */
const cv=(w,h,f)=>{const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);const t=new T.CanvasTexture(c);t.encoding=T.sRGBEncoding;t.anisotropy=8;return t};
let R=9;const rnd=()=>(R=(R*16807)%2147483647)/2147483647;
const featherTex=()=>cv(96,384,(g,w,h)=>{const G=g.createLinearGradient(0,0,0,h);G.addColorStop(0,'#5a4636');G.addColorStop(.35,'#3a3b44');G.addColorStop(.8,'#23262f');G.addColorStop(1,'#5d4025');g.fillStyle=G;g.fillRect(0,0,w,h);
 for(let i=0;i<340;i++){const y=rnd()*h*1.15-20,s=i%2?1:-1,l=.5+rnd()*.5;g.strokeStyle=rnd()<.24?`rgba(196,140,78,${.10+rnd()*.22})`:rnd()<.5?`rgba(120,140,170,${.05+rnd()*.13})`:`rgba(5,6,10,${.15+rnd()*.3})`;g.lineWidth=.7+rnd()*1.3;g.beginPath();g.moveTo(w/2,y);g.quadraticCurveTo(w/2+s*w*.25*l,y+12,w/2+s*w*.5*l,y+38);g.stroke()}
 const L=g.createLinearGradient(0,0,w,0);L.addColorStop(0,'rgba(205,150,88,.42)');L.addColorStop(.12,'rgba(0,0,0,0)');L.addColorStop(.88,'rgba(0,0,0,0)');L.addColorStop(1,'rgba(205,150,88,.42)');g.fillStyle=L;g.fillRect(0,0,w,h);
 g.fillStyle='#c9a271';g.beginPath();g.moveTo(w/2-3.4,0);g.lineTo(w/2+3.4,0);g.lineTo(w/2+.6,h);g.lineTo(w/2-.6,h);g.fill()});
const eyeTex=()=>cv(320,200,(g,w,h)=>{const G=g.createRadialGradient(w/2,h/2,20,w/2,h/2,w*.55);G.addColorStop(0,'#f6eadb');G.addColorStop(.6,'#e2cdb8');G.addColorStop(1,'#a4634d');g.fillStyle=G;g.fillRect(0,0,w,h);
 for(let i=0;i<46;i++){const s=i%2?1:-1;g.strokeStyle=`rgba(168,52,40,${.1+rnd()*.25})`;g.lineWidth=.6+rnd();let x=w/2+s*w*.5,y=h/2+(rnd()-.5)*h*.6;g.beginPath();g.moveTo(x,y);for(let k=0;k<4;k++)g.lineTo(x-=s*(8+rnd()*14),y+=(rnd()-.5)*14);g.stroke()}
 const r=62;g.save();g.translate(w/2,h/2);const I=g.createRadialGradient(0,0,14,0,0,r);I.addColorStop(0,'#d0a24a');I.addColorStop(.42,'#8c9a62');I.addColorStop(.82,'#466f62');I.addColorStop(1,'#10201f');g.fillStyle=I;g.beginPath();g.arc(0,0,r,0,7);g.fill();
 for(let i=0;i<150;i++){const a=rnd()*7,q=.35+rnd()*.6;g.strokeStyle=rnd()<.5?'rgba(238,214,150,.32)':'rgba(16,34,32,.36)';g.lineWidth=.8+rnd();g.beginPath();g.moveTo(cos(a)*r*.36,sin(a)*r*.36);g.lineTo(cos(a+.05)*r*q,sin(a+.05)*r*q);g.stroke()}
 g.fillStyle='#050606';g.beginPath();g.arc(0,0,r*.38,0,7);g.fill();g.fillStyle='rgba(255,255,255,.95)';g.beginPath();g.ellipse(-20,-22,11,8,-.5,0,7);g.fill();g.fillStyle='rgba(255,255,255,.4)';g.beginPath();g.arc(20,20,5,0,7);g.fill();g.restore();
 const S=g.createLinearGradient(0,0,0,h);S.addColorStop(0,'rgba(40,16,8,.85)');S.addColorStop(.32,'rgba(40,16,8,.12)');S.addColorStop(.8,'rgba(40,16,8,0)');S.addColorStop(1,'rgba(60,24,12,.4)');g.fillStyle=S;g.fillRect(0,0,w,h)});

/* ── 공유 재료 ── */
let K=null;
const hash=`float s0=fract(sin(dot(instanceMatrix[3].xyz,vec3(12.98,78.23,37.71)))*43758.5);`;
const inject=(m,code,pre='')=>{m.onBeforeCompile=s=>{s.uniforms.uT=uT;s.uniforms.uGust=uGust;s.vertexShader='uniform float uT;uniform float uGust;\n'+pre+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n'+code)};m.customProgramCacheKey=()=>code;return m};
async function prepare(env,tick){
 const bronze=new T.MeshStandardMaterial({vertexColors:true,metalness:.80,roughness:.40,envMap:env,envMapIntensity:1.05});
 const gold=new T.MeshStandardMaterial({color:'#a8742f',metalness:1,roughness:.30,envMap:env,envMapIntensity:1.1});
 const horn=new T.MeshStandardMaterial({color:'#8a6238',metalness:.55,roughness:.38,envMap:env});
 const ivory=new T.MeshStandardMaterial({color:'#e8d9b4',metalness:.1,roughness:.4,envMap:env});
 const glow=new T.MeshBasicMaterial({color:new T.Color(3.2,2.1,.9)});
 const ft=featherTex(),feather=inject(new T.MeshStandardMaterial({map:ft,color:'#d6d0cc',metalness:.42,roughness:.44,envMap:env,envMapIntensity:1.15,side:T.DoubleSide}),
  `float ph=instanceMatrix[3][0]*2.3+instanceMatrix[3][1]*1.9; float bend=position.y*position.y; transformed.z+=(sin(uT*2.6+ph)*.030+sin(uT*6.1+ph*2.)*.022*uGust)*bend; transformed.x+=sin(uT*1.9+ph)*.012*bend;`);
 const et=eyeTex(),blink=hash+`float b0=smoothstep(.0,.012,abs(fract(uT*(.05+.05*s0)+s0)-.5)); transformed.y*=mix(.10,1.,b0);`;
 const eye=inject(new T.MeshStandardMaterial({map:et,metalness:.05,roughness:.12,envMap:env,envMapIntensity:.8,emissive:'#ffffff',emissiveMap:et,emissiveIntensity:.16}),blink);
 const lid=inject(new T.MeshStandardMaterial({color:'#8d5c28',metalness:.95,roughness:.38,envMap:env,envMapIntensity:1.0}),blink);
 const beryl=new T.MeshStandardMaterial({color:'#0a3a29',metalness:.20,roughness:.24,envMap:env,envMapIntensity:.30,transparent:true,opacity:.86,emissive:'#0d4631',emissiveIntensity:.16,side:T.DoubleSide});
 // 깃털: 뿌리가 원점, -y 방향으로 뻗음
 const fg=new T.BufferGeometry(),fp=[],fu=[],fi=[];const L=9;for(let i=0;i<=L;i++){const t=i/L,w=.115*pow(max(0,sin(PI*min(1,.10+t*.90))),.55)*(1-.28*t);for(let c=-1;c<=1;c++){fp.push(c*w,-t,-abs(c)*.022+.10*t*t);fu.push(.5+c*.5,1-t)}if(i<L)for(let c=0;c<2;c++){const a=i*3+c;fi.push(a,a+3,a+1,a+1,a+3,a+4)}}
 fg.setAttribute('position',new T.Float32BufferAttribute(fp,3));fg.setAttribute('uv',new T.Float32BufferAttribute(fu,2));fg.setIndex(fi);fg.computeVertexNormals();
 // 눈: 아몬드꼴
 const eg=new T.PlaneGeometry(2,2,12,6),ep=eg.attributes.position,al=u=>.54*pow(max(0,1-u*u),.62);for(let i=0;i<ep.count;i++){const u=ep.getX(i),v=ep.getY(i);ep.setXYZ(i,u,v*al(u),.30*(1-u*u)*(1-v*v*.8));eg.attributes.uv.setXY(i,.5+u*.5,.5+v*al(u)*.86)}eg.computeVertexNormals();
 const cp=[];for(let i=0;i<30;i++){const a=i/30*PI*2,u=cos(a);cp.push(new T.Vector3(u*1.04,(sin(a)>0?1:-1)*al(u*.995)*1.05+(sin(a)>0?.03:0),.05+.10*(1-u*u)))}
 const lg=new T.TubeGeometry(new T.CatmullRomCurve3(cp,true),26,.105,4,true);
 K={bronze,gold,horn,ivory,glow,feather,eye,lid,beryl,fg,eg,lg};
 for(const[k,f,lo,hi,s]of[['human',human,[-.82,-1.3,-.82],[.82,.98,.70],.029],['lion',lion,[-1.02,-1.32,-1.22],[1.02,.98,.90],.036],['ox',ox,[-.80,-1.15,-1.12],[.80,.66,1.06],.033],['eagle',eagle,[-.66,-1.0,-.92],[.66,.46,.84],.029],['legs',legs,[-.86,-.04,-.46],[.86,3.1,.50],.042],['hand',hand,[-.30,-1.60,-.20],[.24,.16,.20],.023]]){K[k]=net(f,lo,hi,s);K['f_'+k]=net(f,lo,hi,s*2.1);await tick()}
 // 뿔
 const hc=new T.CatmullRomCurve3([[.18,.44,-.06],[.44,.54,-.02],[.72,.72,.08],[.84,1.02,.20],[.76,1.30,.34]].map(p=>new T.Vector3(...p))),hg=new T.TubeGeometry(hc,26,1,10,false),hp=hg.attributes.position,q=new T.Vector3();
 for(let i=0;i<hp.count;i++){const t=Math.floor(i/11)/26;hc.getPointAt(t,q);const r=(.115*(1-t)+.008)*(1+.05*sin(t*80)*(1-t));hp.setXYZ(i,q.x+(hp.getX(i)-q.x)*r,q.y+(hp.getY(i)-q.y)*r,q.z+(hp.getZ(i)-q.z)*r)}hg.computeVertexNormals();K.horn1=hg;
 // 바퀴 테: 네모진 단면
 const rim=(r,w,th)=>{const b=.03,p=[[r-th,-w],[r-th,w],[r-th,w],[r-th+b,w+b],[r+th-b,w+b],[r+th-b,w+b],[r+th,w],[r+th,w],[r+th,-w],[r+th,-w],[r+th-b,-w-b],[r-th+b,-w-b],[r-th+b,-w-b],[r-th,-w]].map(a=>new T.Vector2(...a));return new T.LatheGeometry(p,96)};
 K.rim=rim(1,.155,.045);K.edge=new T.TorusGeometry(1,.020,6,110);K.stud=new T.SphereGeometry(.024,8,6)}

/* ── 날개 ── */
const m4=new T.Matrix4(),X=new T.Vector3(),Y=new T.Vector3(),Z=new T.Vector3(),S=new T.Vector3(),Pp=new T.Vector3();
const place=(im,i,p,dir,nor,len,wid)=>{Y.copy(dir).normalize().negate();Z.copy(nor).addScaledVector(Y,-nor.dot(Y)).normalize();X.crossVectors(Y,Z);m4.makeBasis(X,Y,Z);S.set(wid,len,len*.8);m4.scale(S);m4.setPosition(p);im.setMatrixAt(i,m4);im.setColorAt(i,new T.Color().setHSL(.07+rnd()*.02,.12*rnd(),.62+rnd()*.38))};
function seg(par,a,b,rows){let n=0;for(const r of rows)n+=r.n;const im=new T.InstancedMesh(K.fg,K.feather,n);let k=0;const d=new T.Vector3(),no=new T.Vector3();
 for(const r of rows)for(let i=0;i<r.n;i++){const t=r.n>1?i/(r.n-1):.5,an=r.a0+(r.a1-r.a0)*t+(rnd()-.5)*.05,l=(r.l0+(r.l1-r.l0)*Math.sin(t*PI*.5))*(.95+rnd()*.1);Pp.set(a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t+(r.up||0),(r.z||0)+(i%2)*.018);d.set(sin(an),-cos(an),.02);no.set(0,.0,1);place(im,k++,Pp,d,no,l,r.w*(.95+rnd()*.1))}
 im.castShadow=true;im.frustumCulled=false;par.add(im);
 const len=Math.hypot(b[0]-a[0],b[1]-a[1]),bone=new T.Mesh(K.boneG||(K.boneG=new T.SphereGeometry(1,12,8)),K.feather);bone.scale.set(len*.58,.17,.15);bone.position.set((a[0]+b[0])/2,(a[1]+b[1])/2+.02,.02);bone.rotation.z=atan2(b[1]-a[1],b[0]-a[0]);bone.castShadow=true;return im}
const rad=d=>d*PI/180;
function wing(par,side,far){const root=new T.Group();root.position.set(side*.80,5.55,-.55);root.scale.x=side;par.add(root);const q=far?.6:1,N=n=>Math.round(n*q),W=far?1.5:1;
 const s1=new T.Group(),s2=new T.Group(),s3=new T.Group();root.add(s1);s1.add(s2);s2.add(s3);s2.position.set(1.75,1.15,0);s3.position.set(1.95,1.15,0);
 const cov=(l0,l1,a0,a1,n,w=2.5)=>[.60,.40,.25].map((f,i)=>({n:N(n*(1+i*.25)),l0:l0*f,l1:l1*f,a0:rad(a0+i*4),a1:rad(a1+i*4),w:w*W*(1-i*.16),z:.07+.06*i,up:.03+.05*i}));
 seg(s1,[-.1,-.05],[1.75,1.15],[{n:N(11),l0:2.0,l1:2.5,a0:rad(4),a1:rad(20),w:3.1*W},...cov(2.3,2.7,4,22,12)]);
 seg(s2,[0,0],[1.95,1.15],[{n:N(14),l0:2.6,l1:3.1,a0:rad(20),a1:rad(44),w:3.1*W},...cov(2.7,3.0,22,46,14)]);
 seg(s3,[0,0],[1.7,.55],[{n:N(13),l0:3.2,l1:4.3,a0:rad(44),a1:rad(112),w:3.0*W},...cov(2.8,3.0,48,112,13)]);
 return{root,s1,s2,s3}}
/* 몸을 가린 두 날개: 한쪽이 다른 쪽을 덮으며 비스듬히 흘러내림 */
function cloak(par,far){const rows=far?7:12,cnt=far?17:27,im=new T.InstancedMesh(K.fg,K.feather,rows*cnt+cnt*4);let k=0;const p=new T.Vector3(),d=new T.Vector3(),n=new T.Vector3();
 for(let j=0;j<rows+4;j++){const t=max(0,(rows-1-j)/(rows-1)),top=j>=rows,u=(j-rows)/3,y=top?5.52+.62*sin(u*PI*.5):3.75+1.72*t,r=top?1.24-.62*u:1.04+.24*pow(t,1.3)+.010*j,up=top?.45+.9*u:.10;
  for(let i=0;i<cnt;i++){const a=(i+(j%2)*.5)/cnt*PI*2,s=sin(a),c=cos(a);p.set(s*r*(1.18+.16*t),y+(rnd()-.5)*.05-(top?0:.35*t*t*abs(s)),c*r*.84);n.set(s,up,c).normalize();
   const fr=max(0,c),sw=(.75*t+.18)*fr;d.set(-c*sw+s*(.24+up*.9),-1,s*sw*.6+c*(.20+up*.8)).normalize();place(im,k++,p,d,n,(top?.95-.2*u:1.30+(1-t)*.75)*(.93+rnd()*.14),(top?1.7:2.5)*(far?1.5:1))}}
 im.castShadow=true;im.frustumCulled=false;par.add(im);return im}

/* ── 바퀴 안의 바퀴 ── */
function wheel(far){const g=new T.Group(),rs=[];[[2.55,0],[2.16,1]].forEach(([r,k])=>{const h=new T.Group(),o=new T.Group();h.add(o);if(k)h.rotation.y=PI/2;g.add(h);
  const s=new T.Group();s.rotation.z=PI/2;s.scale.setScalar(r);o.add(s);
  const rm=new T.Mesh(K.rim,K.beryl);rm.castShadow=true;s.add(rm);
  for(const y of[-.17,.17])for(const q of[.955,1.045]){const e=new T.Mesh(K.edge,K.gold);e.rotation.x=PI/2;e.position.y=y;e.scale.setScalar(q);s.add(e)}
  const L=[];const n=far?14:20;for(let i=0;i<n;i++){const a=i/n*PI*2;L.push([a,0,.098,1.052,1]);if(!far){L.push([a+PI/n,.078,.050,1.05,1],[a+PI/n,-.078,.050,1.05,1],[a+PI/n*.5,.112,.030,1.049,1],[a-PI/n*.5,-.112,.030,1.049,1])}L.push([a+PI/n,0,.085,.948,-1])}
  const A=new T.InstancedMesh(K.eg,K.eye,L.length),B=new T.InstancedMesh(K.lg,K.lid,L.length);
  L.forEach(([a,y,z,q,o2],i)=>{const c=cos(a),u=sin(a);Pp.set(c*q,y,u*q);Z.set(c*o2,0,u*o2);X.set(-u*o2,0,c*o2);Y.set(0,-1,0);if(i%2)X.negate(),Y.negate();m4.makeBasis(X,Y,Z);S.set(z,z,z);m4.scale(S);m4.setPosition(Pp);A.setMatrixAt(i,m4);B.setMatrixAt(i,m4)});
  A.frustumCulled=B.frustumCulled=false;s.add(A,B);rs.push(o)});
 return{g,roll:rs[0],side:rs[1]}}

function make(far=false){const g=new T.Group(),body=new T.Group();g.add(body);
 const M=(geo,mat,p,s,ry=0)=>{const m=new T.Mesh(geo,mat);m.position.set(...p);m.scale.setScalar(s);m.rotation.y=ry;if(far)for(const k of['human','lion','ox','eagle','legs'])if(geo===K[k])m.geometry=K['f_'+k];m.castShadow=!far;m.receiveShadow=!far;body.add(m);return m};
 M(K.legs,K.bronze,[0,0,0],1);
 const hd={human:M(K.human,K.bronze,[0,7.0,.42],1.46),lion:M(K.lion,K.bronze,[-1.34,6.72,.0],1.26,rad(-60)),ox:M(K.ox,K.bronze,[1.36,6.62,-.02],1.26,rad(60)),eagle:M(K.eagle,K.bronze,[-.06,8.42,-.36],1.12,rad(-108))};
 for(const s of[-1,1]){const h=new T.Mesh(K.horn1,K.horn);h.scale.x=s;hd.ox.add(h);h.castShadow=!far}
 const eg=K.eyeG||(K.eyeG=new T.SphereGeometry(1,10,8)),eyes=(h,x,y,z,r,sq=.62)=>{for(const s of[-1,1]){const e=new T.Mesh(eg,K.glow);e.position.set(s*x,y,z);e.scale.set(r,r*sq,r*.6);h.add(e)}};
 eyes(hd.human,.152,.035,.440,.058,.5);eyes(hd.lion,.182,.166,.385,.036);eyes(hd.ox,.290,.10,.318,.030,.8);eyes(hd.eagle,.246,.130,.205,.030,.9);
 if(!far){const cg=new T.ConeGeometry(.03,.17,7);for(const s of[-1,1]){const a=new T.Mesh(cg,K.ivory);a.position.set(s*.105,-.185,.665);a.rotation.x=PI;hd.lion.add(a);const b=new T.Mesh(cg,K.ivory);b.position.set(s*.085,-.35,.60);b.scale.setScalar(.9);hd.lion.add(b);for(let i=0;i<2;i++){const c=new T.Mesh(cg,K.ivory);c.position.set(s*(.02+.035*i),-.155,.70);c.scale.set(.6,.35,.6);c.rotation.x=PI;hd.lion.add(c)}}}
 const core=new T.Mesh(new T.CylinderGeometry(1.0,.80,2.2,16),new T.MeshStandardMaterial({color:'#15161c',roughness:.9}));core.position.y=4.6;core.scale.z=.76;body.add(core);
 cloak(body,far);const wl=wing(body,-1,far),wr=wing(body,1,far);
 const arms=[];for(const[x,z,ry]of far?[[-1.62,.52,.45],[1.62,.52,-.45]]:[[-1.40,.50,.45],[1.40,.50,-.45],[-1.2,-.80,2.6],[1.2,-.80,-2.6]]){const a=new T.Group();a.position.set(x,4.35,z);a.rotation.order='YXZ';a.rotation.y=ry;const m=new T.Mesh(far?K.f_hand:K.hand,K.bronze);m.scale.set(x>0?-1.3:1.3,1.3,1.3);m.material=x>0?(K.bronzeB||(K.bronzeB=Object.assign(K.bronze.clone(),{side:T.DoubleSide}))):K.bronze;m.castShadow=!far;a.add(m);body.add(a);arms.push(a)}
 // 두루마리 책(2장 9절): 책의 고장에서만 펴 보이는 손 안에
 let scroll=null;if(!far){scroll=new T.Group();const pm=new T.MeshStandardMaterial({color:'#e9d6a8',roughness:.8,emissive:'#8a6a34',emissiveIntensity:.5,side:T.DoubleSide});for(const s of[-1,1]){const r=new T.Mesh(new T.CylinderGeometry(.085,.085,.95,14),pm);r.position.x=s*.36;scroll.add(r);for(const y of[-.52,.52]){const k=new T.Mesh(new T.SphereGeometry(.075,10,8),K.gold);k.position.set(s*.36,y,0);scroll.add(k)}}const sh=new T.Mesh(new T.PlaneGeometry(.72,.9),new T.MeshStandardMaterial({map:cv(256,320,(c,w,h)=>{c.fillStyle='#ecdcb2';c.fillRect(0,0,w,h);c.strokeStyle='rgba(60,36,18,.75)';c.lineWidth=5;for(let x=24;x<w-10;x+=26)for(let y=22;y<h-24;y+=22){c.beginPath();c.moveTo(x+rnd()*5,y);c.lineTo(x+4+rnd()*8,y+6+rnd()*9);if(rnd()<.6)c.lineTo(x-4+rnd()*8,y+12+rnd()*4);c.stroke()}}),roughness:.85,emissive:'#7a5c2c',emissiveIntensity:.45,side:T.DoubleSide}));scroll.add(sh);scroll.position.set(-1.9,3.5,2.0);scroll.rotation.set(-.35,-.2,.05);scroll.scale.setScalar(0);body.add(scroll)}
 const w=wheel(far);w.g.position.set(far?4.2:4.3,2.62,1.5);g.add(w.g);
 let ph=rnd()*6,spin=0,sp2=0,G=0,V=0,Sc=0;
 return{g,body,wheel:w.g,heads:hd,
  update(dt,s){ph+=dt*(1.5+2.3*V);V+=(s.v-V)*min(1,dt*1.8);G+=((s.greet||0)-G)*min(1,dt*1.5);Sc+=((s.scroll||0)-Sc)*min(1,dt*1.6);const A=.13+.20*V,a=sin(ph)*A,b=sin(ph-.7)*A*.8,c=sin(ph-1.3)*A*1.1;
   for(const q of[wl,wr]){q.s1.rotation.z=.10+a+.16*G;q.s2.rotation.z=-.06+b*.8+.10*G;q.s3.rotation.z=-.20+c+.16*G;q.root.rotation.y=(q===wl?1:-1)*(-.16-.20*V+.12*G+a*.3)}
   body.position.y=-a*.7;arms.forEach((m,i)=>{const f=i<2;m.rotation.x=f?-.15-G*.95+sin(ph*.5+i)*.05:-.15;m.rotation.z=(m.position.x>0?1:-1)*(.16+(f?G*.62:0))});
   if(scroll){scroll.scale.setScalar(Sc*1.05+1e-4);scroll.visible=Sc>.01;scroll.position.y=3.62+sin(ph*.6)*.05;if(Sc>.05){arms[0].rotation.x=-.15-G*.55-Sc*.55;arms[0].rotation.z=-.12-Sc*.30;Pp.set(.04,-1.62,.20).applyEuler(arms[0].rotation).add(arms[0].position);scroll.position.set(Pp.x,Pp.y+.12,Pp.z+.16)}}
   spin+=dt*(.12+(s.vz||0)*.32);sp2+=dt*(.10+(s.vx||0)*.32);w.roll.rotation.x=-spin;w.side.rotation.x=-sp2;
   w.g.position.y=2.62+sin(ph*.5)*.08}}}
return{prepare,make,uT,uGust,get K(){return K},net,ell,cap,sm,sx,cv}})();
