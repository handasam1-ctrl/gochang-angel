'use strict';
/* 에스겔 1장의 생물: 거리함수로 덩어리를 빚어 그물로 바꾼 조형. 앞(남쪽)이 +z, 생물의 오른쪽(서쪽)이 -x */
window.Creature=(()=>{
const T=THREE,{sin,cos,abs,max,min,sqrt,PI,atan2,pow}=Math;
const uT={value:0},uGust={value:0};
/* ── 거리함수 ── */
const ell=(x,y,z,cx,cy,cz,a,b,c)=>{x-=cx;y-=cy;z-=cz;const p=x/a,q=y/b,r=z/c,k=sqrt(p*p+q*q+r*r),u=p/a,v=q/b,w=r/c,l=sqrt(u*u+v*v+w*w);return l<1e-6?-min(a,b,c):k*(k-1)/l};
const cap=(x,y,z,ax,ay,az,bx,by,bz,r1,r2)=>{const dx=bx-ax,dy=by-ay,dz=bz-az,px=x-ax,py=y-ay,pz=z-az;let t=(px*dx+py*dy+pz*dz)/(dx*dx+dy*dy+dz*dz);t=t<0?0:t>1?1:t;const ex=px-dx*t,ey=py-dy*t,ez=pz-dz*t;return sqrt(ex*ex+ey*ey+ez*ez)-(r1+(r2-r1)*t)};
const sm=(a,b,k)=>{const h=max(k-abs(a-b),0)/k;return min(a,b)-h*h*k*.25},sx=(a,b,k)=>-sm(-a,-b,k);

function net(f,lo,hi,st,cav='#1a0d07',top='#80603f',aod=.09,paint){
 const nx=Math.ceil((hi[0]-lo[0])/st)+1,ny=Math.ceil((hi[1]-lo[1])/st)+1,nz=Math.ceil((hi[2]-lo[2])/st)+1,V=new Float32Array(nx*ny*nz),I=(i,j,k)=>i+nx*(j+ny*k);
 if(!paint)for(let k=0,n=0;k<nz;k++)for(let j=0;j<ny;j++)for(let i=0;i<nx;i++,n++)V[n]=f(lo[0]+i*st,lo[1]+j*st,lo[2]+k*st);
 else for(let K0=0;K0<nz;K0+=4)for(let J0=0;J0<ny;J0+=4)for(let I0=0;I0<nx;I0+=4){const v=f(lo[0]+(I0+1.5)*st,lo[1]+(J0+1.5)*st,lo[2]+(K0+1.5)*st),fl=abs(v)>st*5.4;
  for(let k=K0;k<min(nz,K0+4);k++)for(let j=J0;j<min(ny,J0+4);j++)for(let i=I0;i<min(nx,I0+4);i++)V[I(i,j,k)]=fl?v:f(lo[0]+i*st,lo[1]+j*st,lo[2]+k*st)}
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
  if(paint){const q=paint(x,y,z),g=.05+.95*m*m;C[i]=q[0]*g**.88;C[i+1]=q[1]*g;C[i+2]=q[2]*g**1.05;continue}
  C[i]=a.r+(b.r-a.r)*m;C[i+1]=a.g+(b.g-a.g)*m;C[i+2]=a.b+(b.b-a.b)*m}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('normal',new T.BufferAttribute(N,3));g.setAttribute('color',new T.BufferAttribute(C,3));g.setIndex(ix);return g}

/* ── 네 얼굴: 저마다 제 빛깔을 띠도록 덩어리와 빛깔을 함께 정함 ── */
const lin=h=>{const c=new T.Color(h).convertSRGBToLinear();return[c.r,c.g,c.b]},ss=(a,b,x)=>{x=(x-a)/(b-a);x=x<0?0:x>1?1:x;return x*x*(3-2*x)},mx=(p,q,t)=>[p[0]+(q[0]-p[0])*t,p[1]+(q[1]-p[1])*t,p[2]+(q[2]-p[2])*t];
let HP=0;
const EX=.176,EY=.060,EZ=.340,lidU=u=>EY+.007*u+.0245*pow(max(0,1-abs(u)**2.4),.72),lidL=u=>EY+.007*u-.0245*pow(max(0,1-u*u),.8);
const human=(x,y,z)=>{const a=abs(x);
 let d=ell(a,y,z,0,.27,-.07,.405,.455,.505);
 d=sm(d,ell(a,y,z,0,-.075,.100,.335,.495,.345),.16);
 d=sm(d,cap(a,y,z,.268,-.24,.03,.088,-.492,.325,.078,.084),.12);
 if(z>.08&&y>-.70&&y<.66&&a<.46){
  d=sm(d,ell(a,y,z,.235,-.050,.270,.105,.070,.105),.11);
  d=sm(d,min(cap(a,y,z,.040,.156,.424,.165,.194,.396,.050,.048),cap(a,y,z,.165,.196,.392,.290,.150,.265,.046,.036)),.11);
  d=sm(d,ell(a,y,z,.115,.36,.33,.14,.10,.105),.12);
  d=sx(d,-ell(a,y,z,.168,.066,.485,.112,.064,.080),.075);
  d=sx(d,-ell(a,y,z,.228,-.255,.410,.055,.100,.040),.13);
  /* 콧대, 코끝, 콧방울 */
  d=sm(d,cap(a,y,z,0,.130,.424,0,-.080,.532,.026,.031),.062);
  d=sm(d,cap(a,y,z,.026,.010,.425,.050,-.135,.474,.032,.040),.055);
  d=sm(d,ell(a,y,z,0,-.143,.545,.043,.039,.050),.055);
  d=sm(d,ell(a,y,z,.061,-.160,.484,.033,.030,.046),.036);
  d=sm(d,cap(a,y,z,0,-.180,.556,0,-.204,.490,.017,.020),.018);
  d=sx(d,-ell(a,y,z,.034,-.196,.528,.019,.013,.027),.012);
  d=sx(d,-cap(a,y,z,.106,-.146,.462,.090,-.196,.464,.003,.003),.026);
  /* 입 언저리, 인중, 입술 */
  d=sm(d,ell(a,y,z,0,-.305,.322,.170,.135,.140),.10);
  d=sx(d,-cap(a,y,z,0,-.222,.500,0,-.272,.494,.007,.009),.024);
  d=sm(d,cap(a,y,z,.017,-.222,.468,.024,-.270,.466,.007,.008),.018);
  d=sm(d,min(min(cap(a,y,z,0,-.2965,.462,.028,-.2885,.460,.019,.020),cap(a,y,z,.028,-.2885,.460,.080,-.3020,.434,.020,.016)),cap(a,y,z,.080,-.303,.434,.138,-.3370,.378,.016,.006)),.014);
  d=sm(d,min(cap(a,y,z,0,-.3535,.450,.055,-.3500,.438,.026,.023),cap(a,y,z,.055,-.351,.438,.124,-.3450,.386,.023,.007)),.016);
  d=sx(d,-min(min(cap(a,y,z,0,-.3215,.484,.030,-.3190,.481,.005,.005),cap(a,y,z,.030,-.3190,.481,.082,-.3260,.454,.005,.005)),cap(a,y,z,.082,-.3260,.454,.138,-.3410,.394,.005,.003)),.020);
  d=sx(d,-ell(a,y,z,.156,-.358,.396,.015,.022,.014),.036);
  d=sx(d,-ell(a,y,z,0,-.412,.482,.100,.020,.036),.05);
  d=sm(d,ell(a,y,z,0,-.498,.372,.102,.072,.082),.09);
  d=sx(d,-cap(a,y,z,.106,-.180,.462,.186,-.335,.385,.006,.005),.046);
  /* 눈: 눈알을 감싼 눈꺼풀과 갈라진 틈 */
  if(z>.20&&a<.34&&y>-.10&&y<.24){const lb=ell(a,y,z,EX,EY,EZ,.1035,.1010,.1035);d=sm(d,lb,.032);
   d=sx(d,-cap(a,y,z,EX-.080,EY+.030,.418,EX+.004,EY+.0640,.440,.0025,.0035),.016);d=sx(d,-cap(a,y,z,EX+.004,EY+.0640,.440,EX+.088,EY+.036,.390,.0035,.0025),.016);
   d=sx(d,-cap(a,y,z,EX-.070,EY-.052,.420,EX+.050,EY-.066,.418,.002,.002),.030);
   d=sm(d,ell(a,y,z,EX-.089,EY-.004,.392,.016,.010,.016),.014);
   const u=(a-EX)/.0865,o=abs(u)<1?max(lidL(u)-y,y-lidU(u)):.004+(abs(u)-1)*.0865;d=sx(d,-max(o,.25-z),.009)}
 }
 if(a>.28&&abs(y-.03)<.24&&abs(z+.01)<.20){let e=ell(a,y,z+.12*(a-.37),.392,.045,-.005,.040,.112,.066);e=sx(e,-ell(a,y,z,.440,.055,.018,.028,.070,.036),.02);e=sm(e,ell(a,y,z,.374,-.068,.018,.026,.034,.030),.03);d=sm(d,e,.03)}
 d=sm(d,cap(a,y,z,0,-.42,-.06,0,-1.10,-.20,.225,.31),.10);
 d=sm(d,cap(a,y,z,.250,-.22,-.10,.055,-1.02,.135,.045,.040),.07);
 d=sm(d,ell(a,y,z,0,-.72,.125,.055,.070,.050),.06);
 /* 뒤로 넘겨 어깨까지 흐르는 머리 */
 const th=atan2(x,z+.12);
 let h=ell(x,y,z,0,.300,-.165,.482,.548,.572)+.012*sin(th*19+y*4)*ss(.35,.10,z);
 h=sm(h,cap(a,y,z,.375,.10,-.235,.475,-1.0,-.30,.135,.17)+.016*sin(a*46+z*38+y*4),.12);
 h=sm(h,ell(x,y,z,0,-.42,-.46,.56,.88,.32)+.018*sin(x*30+sin(y*7)*1.2),.12);
 HP=h-d;return sm(d,h,.016)};
const lion=(x,y,z)=>{const a=abs(x);
 let d=ell(a,y,z,0,.16,-.05,.365,.36,.43);
 d=sm(d,ell(a,y,z,0,-.07,.17,.285,.33,.36),.12);
 d=sm(d,cap(a,y,z,.064,.245,.34,.050,.062,.765,.098,.086),.06);
 d=sm(d,ell(a,y,z,.090,-.092,.695,.130,.130,.168),.085);
 d=sm(d,ell(a,y,z,0,-.03,.70,.12,.11,.16),.06);
 d=sm(d,cap(a,y,z,0,-.262,.700,0,-.325,.50,.092,.104),.055);
 d=sm(d,cap(a,y,z,0,-.33,.48,.22,-.20,.12,.08,.12),.10);
 d=sm(d,min(cap(a,y,z,0,.066,.848,.092,.088,.795,.044,.036),cap(a,y,z,0,.060,.848,0,-.012,.874,.038,.016)),.018);
 d=sx(d,-cap(a,y,z,.054,.036,.886,.108,.070,.818,.019,.011),.012);
 d=sx(d,-cap(a,y,z,0,-.034,.900,0,-.176,.862,.010,.008),.018);
 d=sx(d,-min(cap(a,y,z,0,-.182,.872,.105,-.240,.775,.010,.011),cap(a,y,z,.105,-.240,.775,.245,-.195,.450,.011,.008)),.018);
 d=sm(d,min(cap(a,y,z,.066,.212,.530,.170,.266,.455,.046,.060),cap(a,y,z,.170,.266,.455,.310,.292,.250,.060,.050)),.045);
 d=sx(d,-cap(a,y,z,.012,.25,.56,.018,.50,.38,.012,.007),.036);d=sx(d,-cap(a,y,z,.072,.32,.50,.100,.48,.36,.008,.005),.028);
 d=sm(d,ell(a,y,z,.285,-.03,.17,.14,.23,.24),.11);
 {const q=max(0,1-sqrt(((a-.12)/.11)**2+((y-.05)/.13)**2+((z-.62)/.18)**2));d+=.012*q*sin(y*70+z*40-a*30)}
 d=sx(d,-ell(a,y,z,.176,.165,.478,.084,.044,.085),.030);
 d=sm(d,min(cap(a,y,z,.088,.108,.508,.165,.198,.468,.012,.024),cap(a,y,z,.165,.198,.468,.264,.194,.372,.024,.012)),.014);
 d=sm(d,cap(a,y,z,.092,.108,.506,.245,.140,.390,.012,.012),.016);
 d=sm(d,ell(a,y,z,.36,.47,-.06,.120,.14,.06),.04);d=sx(d,-ell(a,y,z,.36,.47,.02,.068,.085,.05),.03);
 const g=atan2(y+.06,x),r=sqrt(x*x+y*y);
 let m=ell(x,y,z,0,-.10,-.52,.92,1.06,.62)+.040*sin(g*11+z*6+sin(r*7)*1.2);
 m=sm(m,ell(x,y,z,0,.02,-.17,.66,.78,.28)+.030*sin(g*15+r*9),.10);
 m=sm(m,ell(x,y,z,0,-.80,.04,.36,.44,.30)+.030*sin(x*26+y*6),.12);
 HP=m-d;return sm(d,m,.045)};
const ox=(x,y,z)=>{const a=abs(x);
 let d=ell(a,y,z,0,.20,-.01,.365,.34,.37);
 d=sm(d,ell(a,y,z,0,.43,-.05,.285,.135,.21),.09);
 d=sm(d,cap(a,y,z,0,.12,.13,0,-.23,.73,.292,.212),.10);
 d=sm(d,cap(a,y,z,0,.27,.31,0,-.10,.80,.105,.095),.09);
 d=sm(d,ell(a,y,z,0,-.275,.835,.255,.172,.150),.06);
 d=sm(d,ell(a,y,z,.125,-.235,.925,.085,.066,.062),.04);
 d=sm(d,ell(a,y,z,.142,-.200,.955,.070,.044,.05),.02);d=sx(d,-ell(a,y,z,.136,-.238,.995,.060,.040,.075),.018);
 d=sx(d,-cap(a,y,z,0,-.375,1.0,.215,-.335,.72,.015,.013),.02);
 d=sx(d,-cap(a,y,z,0,-.20,1.01,0,-.30,1.01,.012,.010),.03);
 d=sm(d,cap(a,y,z,.115,.250,.39,.365,.205,.16,.086,.074),.05);{const q=max(0,1-sqrt((a/.24)**2+((y-.30)/.17)**2+((z-.32)/.2)**2));d+=.024*q*sin(y*54+a*16)}
 d=sx(d,-ell(a,y,z,.308,.10,.325,.058,.052,.08),.03);
 d=sm(d,ell(a,y,z,.282,.10,.292,.047,.050,.062),.012);
 d=sm(d,cap(a,y,z,.275,.035,.340,.345,.055,.235,.022,.018),.03);d=sm(d,cap(a,y,z,.215,.02,.40,.150,-.16,.70,.026,.020),.05);
 d=sm(d,ell(a,y,z,.225,-.10,.15,.175,.27,.28),.10);
 const e=cap(a,y,z,.34,.22,-.12,.74,.06,-.06,.088,.034);d=sm(d,e,.05);d=sx(d,-cap(a,y,z+.0,.44,.205,-.03,.70,.08,.0,.032,.012),.03);
 let n=ell(x,y,z,0,-.30,-.62,.62,.88,.54)+.014*sin(y*20+a*8);
 n=sm(n,ell(x,y,z,0,.26,-.80,.42,.44,.36),.16);
 n=sm(n,cap(a,y,z,0,-.46,.04,0,-1.05,-.16,.105,.17)+.012*sin(y*34),.16);
 HP=n-d;return sm(d,n,.14)};
const eagle=(x,y,z)=>{const a=abs(x);
 let d=ell(a,y,z,0,.12,0,.28,.255,.38);
 d=sm(d,min(cap(a,y,z,.082,.186,.42,.258,.232,.22,.040,.060),cap(a,y,z,.252,.226,.20,.285,.245,-.08,.056,.034)),.026);
 d=sx(d,-ell(a,y,z,.25,.135,.20,.05,.045,.075),.025);
 d=sm(d,ell(a,y,z,.212,.130,.195,.052,.048,.062),.01);
 const w=a*1.42;let b=cap(w,y,z,0,.100,.28,0,.112,.52,.150,.130);b=sm(b,cap(w,y,z,0,.112,.52,0,.015,.735,.130,.084),.05);b=sm(b,cap(w,y,z,0,.015,.735,0,-.235,.785,.084,.008),.035);
 b=min(b,cap(w,y,z,.02,-.030,.24,0,-.068,.605,.082,.040));b=sx(b,-min(cap(a,y,z,.02,-.068,.73,.075,-.040,.48,.010,.009),cap(a,y,z,.075,-.040,.48,.155,-.018,.26,.009,.008)),.012);b=sx(b,-ell(a,y,z,.092,.135,.43,.024,.016,.034),.012);
 HP=b-d;d=sm(d,b,.035);
 const th=atan2(x,z);let n=cap(x,y,z,0,.02,-.12,0,-.95,-.30,.29,.56)+.030*sin(y*30+sin(th*9)*2.2)*min(1,max(0,.15-y)*4)+.012*sin(th*22+y*12);
 return sm(d,n,.10)};
/* 빛깔 */
const C1={skin:lin('#b8835f'),skin2:lin('#7a4c34'),rud:lin('#b8694a'),eyeS:lin('#4a2719'),lip:lin('#8e4a3a'),hair:lin('#120c0a'),hair2:lin('#3a2a20'),dark:lin('#160906'),
 fur:lin('#b8772c'),pale:lin('#dcc7a0'),nose:lin('#150a09'),mouth:lin('#4a0d0a'),mane:lin('#5a2c12'),mane2:lin('#120805'),
 ox:lin('#432617'),ox2:lin('#150b08'),muz:lin('#8a7362'),oxn:lin('#120807'),
 eg:lin('#e4e8ea'),eg2:lin('#5d7590'),eg3:lin('#1c2636'),beak:lin('#e07a18'),tip:lin('#b4500c'),cere:lin('#f0b524'),brass:lin('#b07a40'),hoof:lin('#2b1c13')};
const near3=(a,y,z,x0,y0,z0,r0,r1)=>1-ss(r0,r1,sqrt((a-x0)**2+(y-y0)**2+(z-z0)**2));
const browY=u=>.150+.056*sin(min(1,max(0,u)/.70)*PI*.5)-.052*max(0,u-.66)/.34;
const pHuman=(x,y,z)=>{human(x,y,z);const a=abs(x),h=HP;let c=C1.skin;
 c=mx(c,C1.rud,.50*near3(a,y,z,.215,-.08,.36,.03,.17)+.45*near3(a,y,z,.02,-.16,.56,.02,.10)+.35*near3(a,y,z,.40,.04,0,.05,.13));
 c=mx(c,C1.skin2,.20*ss(-.22,-.34,y)*(1-near3(a,y,z,0,-.32,.45,.13,.19))*ss(-.95,-.60,y)+.30*ss(.36,.54,y)+.45*ss(-.62,-.85,y));
 c=mx(c,C1.eyeS,.78*near3(a,y,z,.168,.074,.44,.062,.118)+.45*near3(a,y,z,.035,-.196,.53,.012,.035));
 if(z>.30&&a<.30&&a>.06&&abs(y-EY)<.09){const u=(a-EX)/.0865,q=abs(u)<1.06?1:0,v=min(1,abs(u));c=mx(c,C1.hair,.92*q*(1-ss(.004,.013,abs(y-lidU(v)-.004))));c=mx(c,C1.lip,.55*q*(1-ss(.003,.010,abs(y-lidL(v)+.003))))}
 if(z>.18&&a<.32&&y>.10&&y<.28){const u=(a-.040)/.250,yc=browY(u),w=.022*(1-.60*max(0,u))+.004;c=mx(c,C1.hair,.90*(1-ss(w*.55,w*1.35,abs(y-yc)))*ss(-.06,.10,u)*(1-ss(.86,1.06,u)))}
 if(z>.33&&a<.16){const up=-.2745-.012*ss(.0,.0,a)+.007*(1-ss(0,.026,a))*-1-.30*max(0,a-.034),lo=-.378+.30*max(0,a-.045);c=mx(c,C1.lip,.72*ss(up+.006,up-.004,y)*ss(lo-.007,lo+.005,y)*(1-ss(.128,.146,a)));c=mx(c,C1.dark,.75*(1-ss(.002,.0075,abs(y+.3200+.110*max(0,a-.03)+.13*max(0,a-.09))))*(1-ss(.138,.155,a)))}
 const st=.5+.5*sin(atan2(x,z+.12)*37+y*8);return mx(c,mx(C1.hair,C1.hair2,.35*st*st),1-ss(-.012,.012,h))};
const pLion=(x,y,z)=>{lion(x,y,z);const a=abs(x),h=HP;let c=mx(C1.fur,C1.mane,.55*ss(.26,.50,y)+.50*ss(.20,.40,a));c=mx(c,C1.mane,.80*near3(a,y,z,.03,.14,.64,.05,.16));
 c=mx(c,C1.pale,max(.62*near3(a,y,z,0,-.34,.66,.06,.18),max(.46*near3(a,y,z,.115,-.150,.78,.03,.13),.70*near3(a,y,z,.200,.080,.48,.015,.065))));
 c=mx(c,C1.nose,max(near3(a,y,z,.044,.060,.850,.062,.098),near3(a,y,z,.176,.160,.448,.066,.112)));c=mx(c,C1.nose,.95*max(1-ss(.012,.034,sqrt((a-(.088+.10*max(0,.10-y)))**2+(max(0,y-.115)+max(0,-.02-y))**2)+(z>.35?0:1)),.7*(1-ss(.008,.040,abs(a-.02-.02*y)))*ss(.20,.28,y)));
 if(z>.40)c=mx(c,C1.nose,.95*(1-ss(.007,.026,abs(y+.182+.55*min(a,.105)-.32*max(0,a-.105))))*(1-ss(.21,.26,a)));if(z>.80)c=mx(c,C1.nose,.85*(1-ss(.005,.020,a))*ss(-.18,-.14,y));
 c=mx(c,C1.nose,.9*near3(a,y,z,.36,.46,.02,.05,.11));if(z>.60&&y>-.18&&y<-.05&&a>.05)c=mx(c,C1.nose,.8*ss(.72,.95,sin(a*120)*sin(y*115+a*24)));
 /* 한쪽은 볕에 타고 한쪽은 그늘에 잠김 */
 {const w=.05*sin(y*17+z*9)+.035*sin(y*41-z*23)+.03*sin(x*50+y*33),q=ss(.055,-.045,x+w);c=mx(c,[c[0]*.13,c[1]*.16,c[2]*.30],.88*q)}
 const r=sqrt(x*x+(y+.05)**2);return mx(c,mx(C1.mane,C1.mane2,ss(.50,.95,r)),1-ss(-.02,.05,h))};
const pOx=(x,y,z)=>{ox(x,y,z);const a=abs(x);let c=C1.ox;c=mx(c,C1.ox2,max(ss(.30,.48,y),.8*ss(.05,-.5,z),.6*ss(-.12,-.40,y)*(1-ss(.5,.7,z))));
 c=mx(c,C1.muz,.8*ss(.74,.86,z-.25*(y+.25)));c=mx(c,C1.oxn,max(near3(a,y,z,.136,-.238,.985,.045,.092),(z>.70?1-ss(.012,.034,abs(y+.36+.13*(1-z))):0)));
 return mx(c,C1.oxn,.95*near3(a,y,z,.292,.10,.31,.078,.155))};
const pEagle=(x,y,z)=>{eagle(x,y,z);const a=abs(x),h=HP;let c=mx(C1.eg,C1.eg2,max(ss(.0,-.26,y+.05*sin(atan2(x,z)*11)),.35*ss(.22,.06,y)));c=mx(c,C1.eg3,ss(-.35,-.85,y));
 c=mx(c,C1.tip,.55*near3(a,y,z,.225,.128,.21,.070,.105));c=mx(c,C1.nose,near3(a,y,z,.225,.140,.21,.062,.085));if(z>.05&&z<.44)c=mx(c,C1.eg3,.75*(1-ss(.012,.045,abs(y-.178-.06*(a-.1)))));
 const b=mx(mx(C1.cere,C1.beak,ss(.46,.66,z)),C1.tip,max(ss(.06,-.10,y)*ss(.62,.76,z),.9*(1-ss(.004,.020,abs(y+.052-.10*max(0,.6-z)*.3)))*ss(.24,.34,z)));return mx(c,b,(1-ss(-.008,.012,h))*max(ss(-.150,-.100,y),ss(.60,.66,z)))};
const pHand=(x,y,z)=>mx(C1.skin,C1.skin2,.25+.55*ss(-1.1,-1.6,y));
const pLegs=(x,y,z)=>{let c=mx(C1.brass,C1.skin2,.55*ss(1.9,3.0,y));c=mx(c,C1.cere,.22*ss(.02,.12,z)*ss(.45,.8,y));return mx(c,C1.hoof,ss(.335,.300,y))};
const legs=(x,y,z)=>{const a=abs(x)-.44;
 let d=cap(a,y,z,.02,3.1,-.04,0,1.95,.03,.34,.200);
 d=sm(d,cap(a,y,z,.10,2.7,.06,.06,1.95,.10,.13,.07),.08);
 d=sm(d,ell(a,y,z,0,1.72,.06,.185,.215,.185),.07);d=sm(d,ell(a,y,z,0,1.72,.215,.085,.105,.050),.03);
 d=sm(d,cap(a,y,z,0,1.52,.03,0,.64,.02,.128,.098),.07);
 d=sm(d,cap(a,y,z,0,1.50,.13,0,.66,.09,.040,.034),.045);
 d=sm(d,cap(a,y,z,0,1.72,-.15,0,.60,-.12,.062,.052),.035);
 for(const q of[-1,1]){d=sm(d,cap(a,y,z,q*.105,1.58,.04,q*.075,.95,.0,.050,.026),.04);d=sm(d,ell(a,y,z,q*.115,.60,-.05,.055,.075,.060),.03)}
 d=sm(d,ell(a,y,z,0,.58,.01,.150,.135,.155),.05);
 d=sm(d,cap(a,y,z,0,.48,.03,0,.34,.10,.128,.158),.05);
 let h=ell(a,y,z,0,.03,.14,.245,.40,.31);h=sx(h,-y,.02);h=sx(h,y-.315,.02);h+=.005*sin(y*60);
 h=sx(h,-max(abs(a)-.020,-(z-.05)),.03);d=min(d,h);
 {const t=atan2(a,z-.115),q=sqrt(a*a*1.05+(z-.115)**2);d=sm(d,sqrt((q-.205)**2+((y-.350)*.8)**2)-.046+.014*sin(t*21),.02)}
 return d};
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
 const L=g.createLinearGradient(0,0,w,0);L.addColorStop(0,'rgba(226,166,92,.52)');L.addColorStop(.12,'rgba(0,0,0,0)');L.addColorStop(.88,'rgba(0,0,0,0)');L.addColorStop(1,'rgba(226,166,92,.52)');g.fillStyle=L;g.fillRect(0,0,w,h);
 g.fillStyle='#c9a271';g.beginPath();g.moveTo(w/2-3.4,0);g.lineTo(w/2+3.4,0);g.lineTo(w/2+.6,h);g.lineTo(w/2-.6,h);g.fill()});
const burnTex=()=>cv(96,384,(g,w,h)=>{g.fillStyle='#000';g.fillRect(0,0,w,h);const G=g.createLinearGradient(0,h*.45,0,h);G.addColorStop(0,'rgba(120,30,4,0)');G.addColorStop(.6,'rgba(190,62,8,.55)');G.addColorStop(1,'rgba(255,168,64,1)');g.fillStyle=G;g.fillRect(0,h*.45,w,h);
 for(let i=0;i<150;i++){const y=h*(.30+.75*Math.sqrt(rnd())),s=i%2?1:-1,l=.4+rnd()*.6;g.strokeStyle=rnd()<.62?`rgba(0,0,0,${.35+rnd()*.5})`:`rgba(255,${120+rnd()*90|0},40,${.25+rnd()*.6})`;g.lineWidth=.8+rnd()*2;g.beginPath();g.moveTo(w/2,y);g.quadraticCurveTo(w/2+s*w*.25*l,y+12,w/2+s*w*.5*l,y+38);g.stroke()}g.fillStyle='rgba(255,150,60,.55)';g.fillRect(w/2-1,h*.25,2,h)});
const eyeTex=()=>cv(512,320,(g,w,h)=>{const G=g.createRadialGradient(w/2,h/2,20,w/2,h/2,w*.52);G.addColorStop(0,'#e9eef4');G.addColorStop(.48,'#b9c3d6');G.addColorStop(.78,'#7f6f86');G.addColorStop(1,'#2a1418');g.fillStyle=G;g.fillRect(0,0,w,h);
 for(let i=0;i<64;i++){const s=i%2?1:-1;g.strokeStyle=`rgba(136,48,60,${.12+rnd()*.28})`;g.lineWidth=1+rnd()*1.5;let x=w/2+s*w*.5,y=h/2+(rnd()-.5)*h*.7;g.beginPath();g.moveTo(x,y);for(let k=0;k<5;k++)g.lineTo(x-=s*(10+rnd()*20),y+=(rnd()-.5)*20);g.stroke()}
 const r=118;g.save();g.translate(w/2,h/2);const I=g.createRadialGradient(0,0,30,0,0,r);I.addColorStop(0,'#f3e2a0');I.addColorStop(.18,'#d8d6a4');I.addColorStop(.40,'#8cc4d8');I.addColorStop(.70,'#3f86b4');I.addColorStop(.90,'#163f66');I.addColorStop(1,'#030a14');g.fillStyle=I;g.beginPath();g.arc(0,0,r,0,7);g.fill();
 for(let i=0;i<260;i++){const a=rnd()*7,q=.40+rnd()*.55;g.strokeStyle=rnd()<.55?'rgba(226,246,255,.40)':'rgba(8,34,62,.42)';g.lineWidth=1+rnd()*1.6;g.beginPath();g.moveTo(cos(a)*r*.36,sin(a)*r*.36);g.lineTo(cos(a+.05)*r*q,sin(a+.05)*r*q);g.stroke()}
 g.strokeStyle='#02070f';g.lineWidth=8;g.beginPath();g.arc(0,0,r-2,0,7);g.stroke();g.fillStyle='#010102';g.beginPath();g.arc(0,0,r*.36,0,7);g.fill();g.fillStyle='rgba(255,255,255,.97)';g.beginPath();g.ellipse(-36,-42,18,12,-.5,0,7);g.fill();g.fillStyle='rgba(255,255,255,.35)';g.beginPath();g.arc(38,36,8,0,7);g.fill();g.restore();
 const S=g.createLinearGradient(0,0,0,h);S.addColorStop(0,'rgba(12,5,4,.94)');S.addColorStop(.30,'rgba(20,9,8,.25)');S.addColorStop(.8,'rgba(30,14,12,0)');S.addColorStop(1,'rgba(40,18,12,.5)');g.fillStyle=S;g.fillRect(0,0,w,h)});
/* 바퀴 테: 당초무늬를 새긴 묵은 금빛, 홈에는 녹주석 빛, 틈새에는 불씨 */
const bandTex=()=>{const W=2048,H=256,sc=[],cr=[];
 for(let i=0;i<30;i++){const x=(i+.5)/30*W,u=i%2?1:-1;for(const[y,q,k]of[[H*.5-u*34,40,u],[H*.5+u*58,27,-u],[H*.5+u*4+(rnd()-.5)*60,15,u]])sc.push([x+(rnd()-.5)*22,y,q*(.85+rnd()*.3),k,rnd()*7])}
 for(let i=0;i<20;i++){let x=rnd()*W,y=H*(.15+.7*rnd()),a=rnd()*7;const l=[[x,y]];for(let k=0;k<7+rnd()*9;k++){a+=(rnd()-.5)*1.7;x+=cos(a)*(8+rnd()*15);y+=sin(a)*(7+rnd()*11);l.push([x,y])}cr.push(l);if(rnd()<.8){const b=l[3+Math.floor(rnd()*3)],e=[b];let X=b[0],Y=b[1],A=a+1.4;for(let k=0;k<5;k++){A+=(rnd()-.5)*1.3;e.push([X+=cos(A)*13,Y+=sin(A)*11])}cr.push(e)}}
 const spi=(g,[x,y,r,k,a0],lw)=>{for(const X of[x-W,x,x+W]){if(X<-90||X>W+90)continue;g.lineWidth=lw;g.beginPath();for(let t=0;t<=1.001;t+=.04){const a=a0+k*t*8.2,q=r*(1-t*.84);g[t?'lineTo':'moveTo'](X+cos(a)*q,y+sin(a)*q)}g.stroke();g.beginPath();g.arc(X+cos(a0+k*8.2)*r*.16,y+sin(a0+k*8.2)*r*.16,lw*.62,0,7);g.fill();const a=a0-k*.5;g.beginPath();g.ellipse(X+cos(a)*r*1.25,y+sin(a)*r*1.25,lw*1.7,lw*.66,a+k*.9,0,7);g.fill()}},
 pth=(g,l)=>{for(const o of[-W,0,W]){g.beginPath();l.forEach(([x,y],i)=>g[i?'lineTo':'moveTo'](x+o,y));g.stroke()}},
 rails=(g,c)=>{g.fillStyle=c;for(const y of[0,H-15])g.fillRect(0,y,W,15);for(let i=0;i<W;i+=16)for(const y of[24,H-24]){g.beginPath();g.arc(i+8,y,4.4,0,7);g.fill()}};
 const map=cv(W,H,(g,w,h)=>{g.fillStyle='#5a3f1e';g.fillRect(0,0,w,h);for(let i=0;i<620;i++){const x=rnd()*w,y=rnd()*h,r=10+rnd()*50,c=['46,28,12','112,78,34','26,70,62','20,52,48','70,44,18'][Math.floor(rnd()*5)];for(const X of[x,x-w,x+w]){if(X<-60||X>w+60)continue;const G=g.createRadialGradient(X,y,0,X,y,r);G.addColorStop(0,`rgba(${c},.42)`);G.addColorStop(1,`rgba(${c},0)`);g.fillStyle=G;g.fillRect(X-r,y-r,2*r,2*r)}}
  g.lineCap=g.lineJoin='round';g.save();g.translate(2.5,4);g.strokeStyle=g.fillStyle='rgba(14,7,3,.85)';sc.forEach(q=>spi(g,q,12));g.restore();g.strokeStyle=g.fillStyle='#b98740';sc.forEach(q=>spi(g,q,8));g.save();g.translate(-1,-1.6);g.strokeStyle=g.fillStyle='rgba(255,222,150,.75)';sc.forEach(q=>spi(g,q,2.4));g.restore();rails(g,'#c39247');g.strokeStyle='#120703';g.lineWidth=11;cr.forEach(l=>pth(g,l))}),
 bump=cv(W,H,(g,w,h)=>{g.fillStyle='#4a4a4a';g.fillRect(0,0,w,h);for(let i=0;i<900;i++){g.fillStyle=`rgba(${rnd()<.5?'0,0,0':'160,160,160'},.16)`;g.beginPath();g.arc(rnd()*w,rnd()*h,2+rnd()*9,0,7);g.fill()}g.lineCap='round';g.strokeStyle=g.fillStyle='#8c8c8c';sc.forEach(q=>spi(g,q,11));g.strokeStyle=g.fillStyle='#e8e8e8';sc.forEach(q=>spi(g,q,5.5));rails(g,'#e0e0e0');g.strokeStyle='#000';g.lineWidth=9;cr.forEach(l=>pth(g,l))}),
 emi=cv(W,H,(g,w,h)=>{g.fillStyle='#000';g.fillRect(0,0,w,h);g.lineCap=g.lineJoin='round';for(const[c,l,b]of[['rgba(255,70,6,.30)',15,16],['rgba(255,104,14,.75)',7,8],['#ffc25e',2.6,3]]){g.strokeStyle=c;g.shadowColor='#ff5a0a';g.shadowBlur=b;g.lineWidth=l;cr.forEach(q=>pth(g,q))}});
 for(const t of[map,bump,emi]){t.wrapS=T.RepeatWrapping;t.repeat.set(2,1)}bump.encoding=T.LinearEncoding;return[map,bump,emi]};
/* 번개: 가운데서 뻗는 별꼴과 테를 따라 튀는 가지꼴 */
const zapTex=(star,c0,c1)=>cv(256,256,(g,w)=>{const G=g.createRadialGradient(w/2,w/2,0,w/2,w/2,w*.5);G.addColorStop(0,star?c0:'rgba(0,0,0,0)');G.addColorStop(.10,star?c1:'rgba(0,0,0,0)');G.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle='#000';g.fillRect(0,0,w,w);g.globalAlpha=star?.75:1;g.fillStyle=G;g.fillRect(0,0,w,w);g.globalAlpha=1;g.globalCompositeOperation='lighter';g.lineCap='round';
 const br=(x,y,a,l,q)=>{g.beginPath();g.moveTo(x,y);const P=[];for(let i=0;i<l;i++){a+=(rnd()-.5)*1.5;x+=cos(a)*9;y+=sin(a)*9;if(x<8||x>w-8||y<8||y>w-8)break;g.lineTo(x,y);P.push([x,y,a])}for(const[c,lw,b]of[[c1,q*2.6,12],[c0,q,3]]){g.strokeStyle=c;g.lineWidth=lw;g.shadowColor=c1;g.shadowBlur=b;g.stroke()}if(q>.8)for(const p of P)if(rnd()<.26)br(p[0],p[1],p[2]+(rnd()<.5?1:-1)*(.6+rnd()*.6),l*.45|0,q*.55)};
 if(star)for(let i=0;i<9;i++)br(w/2,w/2,i/9*6.28+rnd()*.5,8+rnd()*6|0,1.7);else for(let i=0;i<2;i++)br(12,w*(.4+.2*rnd()),(rnd()-.5)*.4,30,2)});
/* 바퀴 한가운데의 빛: 생물의 영이 바퀴 가운데에 있다는 대목 */
const coreTex=()=>cv(512,512,(g,w)=>{g.fillStyle='#000';g.fillRect(0,0,w,w);g.translate(w/2,w/2);g.globalCompositeOperation='lighter';const R=w/2,G=g.createRadialGradient(0,0,0,0,0,R);for(const[t,c]of[[0,'#d8fbff'],[.05,'#8fe9f2'],[.15,'#2b8fae'],[.27,'#0a2f4c'],[.40,'#03101f'],[.47,'#4d86ac'],[.52,'#0b2a44'],[.72,'#071a30'],[1,'#000000']])G.addColorStop(t,c);g.fillStyle=G;g.fillRect(-R,-R,w,w);
 for(let i=0;i<28;i++){g.save();g.rotate(i/28*PI*2);g.fillStyle='rgba(150,240,240,.34)';g.beginPath();g.ellipse(0,R*.20,4,R*.085,0,0,7);g.fill();g.fillStyle='rgba(110,170,210,.22)';g.fillRect(-1,R*.33,2,R*.13);g.restore()}
 for(const[q,l,c]of[[.31,2,'rgba(120,200,230,.5)'],[.47,7,'rgba(200,230,250,.55)'],[.50,2,'rgba(255,214,150,.7)'],[.63,2,'rgba(232,150,70,.55)'],[.74,3,'rgba(232,150,70,.42)'],[.86,2,'rgba(110,160,220,.30)']])for(let k=0;k<5;k++){const a=rnd()*7;g.strokeStyle=c;g.lineWidth=l*(.5+rnd());g.beginPath();g.arc((rnd()-.5)*5,(rnd()-.5)*5,R*q,a,a+1.2+rnd()*3);g.stroke()}
 for(let i=0;i<170;i++){const a=rnd()*7,q=R*(.30+.62*Math.sqrt(rnd()));g.fillStyle=rnd()<.7?`rgba(130,200,255,${.2+rnd()*.7})`:`rgba(255,180,90,${.2+rnd()*.6})`;g.beginPath();g.arc(cos(a)*q,sin(a)*q,.6+rnd()*2.3,0,7);g.fill()}
 g.globalCompositeOperation='multiply';const E=g.createRadialGradient(0,0,R*.62,0,0,R);E.addColorStop(0,'#fff');E.addColorStop(1,'#000');g.fillStyle=E;g.fillRect(-R,-R,w,w)});

/* ── 공유 재료 ── */
let K=null;
const hash=`float s0=fract(sin(dot(instanceMatrix[3].xyz,vec3(12.98,78.23,37.71)))*43758.5);`;
const inject=(m,code,pre='')=>{m.onBeforeCompile=s=>{s.uniforms.uT=uT;s.uniforms.uGust=uGust;s.vertexShader='uniform float uT;uniform float uGust;\n'+pre+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n'+code)};m.customProgramCacheKey=()=>code;return m};
async function prepare(env,tick){const lite=window.Stage&&Stage.mob;
 const bronze=new T.MeshStandardMaterial({vertexColors:true,metalness:.94,roughness:.25,envMap:env,envMapIntensity:1.55});
 const gold=new T.MeshStandardMaterial({color:'#83591f',metalness:1,roughness:.38,envMap:env,envMapIntensity:1.1});
 // 살결과 털: 쇠붙이 느낌 없이, 잔털 무늬와 살갗에 스미는 빛
 const alive=(m,fur,k=.2,fire)=>{m.onBeforeCompile=s=>{s.uniforms.uT=uT;s.uniforms.uGust=uGust;const sway=m.userData.sway;s.vertexShader='uniform float uT,uGust;varying vec3 vO;\n'+(sway===2?'attribute float aS;\n':'')+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvO=position;'+(sway===2?`float w2=aS*aS;transformed.x+=(sin(uT*1.3+position.y*3.1+position.x*2.)*.030+sin(uT*2.9+position.y*6.)*.016*uGust)*w2;transformed.z+=(sin(uT*1.7+position.x*4.+position.y*2.3)*.030-.03*uGust)*w2;`:sway?`float ph=dot(instanceMatrix[3].xyz,vec3(3.1,2.3,1.7));float bd=position.y*position.y;transformed.z+=(sin(uT*1.9+ph)*.07+sin(uT*4.7+ph*2.)*.05*uGust)*bd;transformed.x+=(sin(uT*1.4+ph*1.3)*.09+uGust*.06*sin(uT*3.3+ph))*bd;`:''));
  if(sway)s.fragmentShader=s.fragmentShader.replace('#include <normal_fragment_begin>','vec3 normal=normalize(vNormal);vec3 geometryNormal=normal;float faceDirection=1.;');
  s.fragmentShader='varying vec3 vO;uniform float uT;float hh(vec3 p){p=fract(p*.3183+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}float nn(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(hh(i),hh(i+vec3(1,0,0)),f.x),mix(hh(i+vec3(0,1,0)),hh(i+vec3(1,1,0)),f.x),f.y),mix(mix(hh(i+vec3(0,0,1)),hh(i+vec3(1,0,1)),f.x),mix(hh(i+vec3(0,1,1)),hh(i+vec3(1,1,1)),f.x),f.y),f.z);}\nfloat fv(vec3 p,float r){vec3 q=p*r+vec3(nn(p*r*.8+vec3(0.,-uT*.22,0.)),nn(p*r*.9+7.),nn(p*r*.7-uT*.12))*2.2;float a=1.-abs(2.*nn(q)-1.),b=1.-abs(2.*nn(q*2.1+5.)-1.);return pow(a,22.)+.45*pow(b,20.);}\n'+s.fragmentShader
   .replace('#include <color_fragment>','#include <color_fragment>\n'+`vec3 wM=inverseTransformDirection(normalize(vNormal),viewMatrix);diffuseColor.rgb*=mix(${m.userData.face?'.74,1.06':'.46,1.16'},smoothstep(-.70,.60,wM.y));`+(fur?`float fz=nn(vec3(vO.x*70.,vO.y*70.,vO.z*13.)+nn(vO*9.)*3.)*.6+nn(vec3(vO.x*130.,vO.y*130.,vO.z*24.))*.4;diffuseColor.rgb*=mix(1.,.40+1.15*fz,${fur.toFixed(2)});`+(m.userData.face?`float sk=nn(vO*vec3(26.,30.,26.))*.6+nn(vO*70.)*.4;diffuseColor.rgb*=mix(vec3(.90,.86,.84),vec3(1.06),sk);`:fur<1?`float sk=nn(vO*vec3(16.,34.,16.)+nn(vO*7.)*4.);diffuseColor.rgb*=mix(vec3(.70,.60,.56),vec3(1.10),smoothstep(.22,.62,sk));`:''):''))
   .replace('#include <emissivemap_fragment>',`#include <emissivemap_fragment>\nvec3 wN=inverseTransformDirection(normalize(vNormal),viewMatrix);float rm=pow(1.-abs(dot(normalize(vNormal),normalize(vViewPosition))),2.6)*smoothstep(-.15,.8,wN.y);totalEmissiveRadiance+=diffuseColor.rgb*${k.toFixed(2)}+rm*(diffuseColor.rgb*2.2+vec3(.05,.030,.014))*vec3(1.25,.80,.46)*(1.+1.3*smoothstep(.1,.9,-wN.x));${fire?`float fm=(${fire.m})*smoothstep(.40,.66,nn(vO*${(fire.r*.55).toFixed(2)}+vec3(3.,-uT*.10,0.)));if(fm>.02){float fl=fv(vO,${fire.r.toFixed(2)})*fm*(.75+.35*sin(uT*1.4+vO.y*5.));totalEmissiveRadiance+=mix(vec3(.95,.17,.018),vec3(1.5,.78,.26),clamp(fl,0.,1.))*fl*${fire.a.toFixed(2)};}`:''}`);if(m.userData.face)s.fragmentShader=s.fragmentShader.replace('#include <normal_fragment_maps>','#include <normal_fragment_maps>\n{vec3 q=vO*105.,q2=vO*46.;normal=normalize(normal+(vec3(nn(q),nn(q+9.),nn(q+19.))-.5)*.16+(vec3(nn(q2),nn(q2+9.),nn(q2+19.))-.5)*.10);}')};m.customProgramCacheKey=()=>'alive'+fur+k+(m.userData.sway||'')+(m.userData.face||'')+(fire?fire.m+fire.r+fire.a:'');return m};
 const skin=(fire,r=.42)=>alive(new T.MeshStandardMaterial({vertexColors:true,metalness:0,roughness:r,envMap:env,envMapIntensity:.95}),.35,.11,fire),fur=(fire,e=.62)=>alive(new T.MeshStandardMaterial({vertexColors:true,metalness:0,roughness:.62,envMap:env,envMapIntensity:e}),1,.13,fire);
 const skinM=skin({a:2.4,r:5.5,m:'.6'}),faceM=(()=>{const m=new T.MeshStandardMaterial({vertexColors:true,metalness:0,roughness:.50,envMap:env,envMapIntensity:.80});m.userData.face='f';return alive(m,.10,.10,{a:1.9,r:4.2,m:'.55*smoothstep(-.60,-.85,vO.y)+.5*smoothstep(.05,-.12,vO.z)'})})(),furL=fur({a:2.8,r:4.2,m:'max(smoothstep(.34,.60,length(vO.xy)),.75*smoothstep(.02,-.10,vO.x))'}),furM=fur({a:2.6,r:4.4,m:'max(smoothstep(.10,-.35,vO.z),.55*smoothstep(.25,.45,vO.y))'}),furE=fur({a:3.0,r:4.0,m:'smoothstep(.02,-.30,vO.z)'},.9);
 const lockTex=cv(128,512,(g,w,h)=>{g.clearRect(0,0,w,h);for(let i=0;i<62;i++){const u=(i*.618)%1,x0=w*(.06+.88*u),L=h*(.45+.55*rnd())*(1-.5*abs(u-.5)),v=70+rnd()*185|0,b=(rnd()-.5)*26,e=w/2+(x0-w/2)*(.55+rnd()*.8);g.fillStyle=`rgb(${v},${v},${v})`;const q=1.2+rnd()*2.4;g.beginPath();g.moveTo(x0-q,-4);g.bezierCurveTo(x0-q+b,L*.35,e-q*.6-b,L*.7,e,L);g.bezierCurveTo(e+q*.6-b,L*.7,x0+q+b,L*.35,x0+q,-4);g.fill()}});
 const mkLock=()=>{const m=new T.MeshStandardMaterial({map:lockTex,alphaTest:.30,side:T.DoubleSide,metalness:0,roughness:.58,envMap:env,envMapIntensity:.16});m.userData.sway=1;return alive(m,0,.04)},lock=mkLock(),lockF=(()=>{const m=new T.MeshStandardMaterial({map:lockTex,alphaTest:.26,side:T.DoubleSide,vertexColors:true,metalness:0,roughness:.78,envMap:env,envMapIntensity:.14});m.userData.sway=2;return alive(m,0,.05)})();
 const plumTex=cv(64,128,(g,w,h)=>{g.fillStyle='#e6e6e6';g.fillRect(0,0,w,h);for(let i=0;i<90;i++){const y=rnd()*h*1.1-8,q=i%2?1:-1,v=rnd()<.5?255:150;g.strokeStyle=`rgba(${v},${v},${v},.45)`;g.lineWidth=1;g.beginPath();g.moveTo(w/2,y);g.lineTo(w/2+q*w*.5,y+20);g.stroke()}const G=g.createLinearGradient(0,0,0,h);G.addColorStop(0,'rgba(0,0,0,.45)');G.addColorStop(.35,'rgba(0,0,0,0)');G.addColorStop(1,'rgba(255,255,255,.25)');g.fillStyle=G;g.fillRect(0,0,w,h);g.fillStyle='rgba(120,90,50,.8)';g.fillRect(w/2-1,0,2,h)});
 const plumM=new T.MeshStandardMaterial({map:plumTex,side:T.DoubleSide,metalness:0,roughness:.7,envMap:env,envMapIntensity:.5});plumM.userData.sway=1;const plume=alive(plumM,0,.10);
 const horn=new T.MeshStandardMaterial({vertexColors:true,metalness:.1,roughness:.34,envMap:env});
 const iris=(w,a,b,r,p,oval=1)=>{const t=cv(192,192,(g,W)=>{g.fillStyle=w;g.fillRect(0,0,W,W);g.translate(W/2,W/2);const q=r*W/2,I=g.createRadialGradient(0,0,q*.2,0,0,q);I.addColorStop(0,a);I.addColorStop(.72,b);I.addColorStop(1,'#120a06');g.fillStyle=I;g.beginPath();g.arc(0,0,q,0,7);g.fill();for(let i=0;i<70;i++){const u=rnd()*7;g.strokeStyle=rnd()<.5?'rgba(255,240,190,.30)':'rgba(20,10,4,.28)';g.lineWidth=1.2;g.beginPath();g.moveTo(cos(u)*q*.4,sin(u)*q*.4);g.lineTo(cos(u)*q*.9,sin(u)*q*.9);g.stroke()}
  g.fillStyle='#040303';g.beginPath();g.ellipse(0,0,p*W/2*oval,p*W/2,0,0,7);g.fill();g.fillStyle='#fff';g.beginPath();g.arc(-q*.30,-q*.40,q*.10,0,7);g.fill()});return new T.MeshStandardMaterial({map:t,emissive:'#ffffff',emissiveMap:t,emissiveIntensity:2.1,roughness:.12,metalness:0,envMap:env,envMapIntensity:.5})};
 const irisH=()=>{const mk=em=>cv(256,256,(g,W)=>{const G=g.createRadialGradient(W/2,W/2,W*.18,W/2,W/2,W*.5);G.addColorStop(0,em?'#000':'#75604f');G.addColorStop(.62,em?'#000':'#4c382c');G.addColorStop(1,em?'#000':'#1d100b');g.fillStyle=G;g.fillRect(0,0,W,W);g.translate(W/2,W/2);const q=.55*W/2,I=g.createRadialGradient(0,0,q*.25,0,0,q);for(const[t,c]of em?[[0,'#ffe9a8'],[.45,'#f0a62c'],[.80,'#8a4408'],[1,'#000']]:[[0,'#f7d989'],[.45,'#c98a2c'],[.82,'#6b3c10'],[1,'#1a0d06']])I.addColorStop(t,c);g.fillStyle=I;g.beginPath();g.arc(0,0,q,0,7);g.fill();
  for(let i=0;i<110;i++){const u=rnd()*7;g.strokeStyle=rnd()<.5?'rgba(255,236,170,.30)':'rgba(40,16,4,.34)';g.lineWidth=1.1;g.beginPath();g.moveTo(cos(u)*q*.42,sin(u)*q*.42);g.lineTo(cos(u)*q*(.7+.24*rnd()),sin(u)*q*.9);g.stroke()}g.fillStyle='#030202';g.beginPath();g.arc(0,0,q*.38,0,7);g.fill();g.fillStyle=em?'#8a8a8a':'#fff';g.beginPath();g.arc(-q*.26,-q*.34,q*.12,0,7);g.fill()});return new T.MeshStandardMaterial({map:mk(0),emissive:'#ffffff',emissiveMap:mk(1),emissiveIntensity:2.6,roughness:.10,metalness:0,envMap:env,envMapIntensity:.7})};
 const eyeM={human:irisH(),lion:iris('#0a0605','#f2fbff','#5aa6d2',.86,.25),ox:iris('#0b0403','#ffb054','#d43a08',.74,.26,1.5),eagle:iris('#0a0503','#f4fff8','#86c4c6',.92,.44)};
 const ivory=new T.MeshStandardMaterial({color:'#a8935f',metalness:.1,roughness:.4,envMap:env});
 const glow=new T.MeshBasicMaterial({color:new T.Color(3.2,2.1,.9)});
 const ft=featherTex(),fc=
  `float ph=instanceMatrix[3][0]*2.3+instanceMatrix[3][1]*1.9; float bend=position.y*position.y; transformed.z+=(sin(uT*2.6+ph)*.030+sin(uT*6.1+ph*2.)*.022*uGust)*bend; transformed.x+=sin(uT*1.9+ph)*.012*bend;`,fm=o=>inject(new T.MeshStandardMaterial({map:ft,color:'#a59b92',metalness:.30,roughness:.50,envMap:env,envMapIntensity:.80,side:T.DoubleSide,...o}),fc),feather=fm({}),featherW=fm({color:'#c2ab90',emissive:'#ffffff',emissiveMap:burnTex(),emissiveIntensity:.3});
 /* 몸을 가린 깃은 타는 숯불처럼 자리마다 달아올랐다 가라앉음 */
 const coal=(()=>{const m=new T.MeshStandardMaterial({map:ft,color:'#8d837b',metalness:.30,roughness:.50,envMap:env,envMapIntensity:.70,side:T.DoubleSide,emissive:'#ffffff',emissiveMap:burnTex(),emissiveIntensity:1});m.onBeforeCompile=s=>{s.uniforms.uT=uT;s.uniforms.uGust=uGust;s.vertexShader='uniform float uT;uniform float uGust;varying float vCo;varying float vTi;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n'+fc+'vec3 ip=instanceMatrix[3].xyz;float w0=sin(ip.y*1.35-uT*1.5+sin(ip.x*1.7+uT*.5)*1.4+sin(ip.z*2.1)*1.2),w1=sin(ip.x*3.1+ip.y*2.3+ip.z*2.7+uT*2.3);vCo=.42+.95*smoothstep(-.25,1.,w0)+.28*w1*w1;vTi=-position.y;');s.fragmentShader='varying float vCo;varying float vTi;\n'+s.fragmentShader.replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\ntotalEmissiveRadiance=totalEmissiveRadiance*vec3(2.0,.95,.55)*vCo*(.35+1.1*vTi*vTi);')};m.customProgramCacheKey=()=>'coal';return m})();
 const et=eyeTex(),blink=hash+`float b0=smoothstep(.0,.012,abs(fract(uT*(.05+.05*s0)+s0)-.5)); transformed.y*=mix(.10,1.,b0);`;
 const eye=inject(new T.MeshStandardMaterial({map:et,metalness:.05,roughness:.12,envMap:env,envMapIntensity:.8,emissive:'#ffffff',emissiveMap:et,emissiveIntensity:.62}),blink);
 const lid=inject(new T.MeshStandardMaterial({color:'#6b4720',metalness:.95,roughness:.34,envMap:env,envMapIntensity:1.5}),blink);
 const bt=bandTex(),beryl=new T.MeshStandardMaterial({map:bt[0],bumpMap:bt[1],bumpScale:lite?.012:.020,metalness:.92,roughness:.36,envMap:env,envMapIntensity:1.75,emissive:'#ffffff',emissiveMap:bt[2],emissiveIntensity:2.2,side:T.DoubleSide});
 // 깃털: 뿌리가 원점, -y 방향으로 뻗음
 const fg=new T.BufferGeometry(),fp=[],fu=[],fi=[];const L=9;for(let i=0;i<=L;i++){const t=i/L,w=.115*pow(max(0,sin(PI*min(1,.10+t*.90))),.55)*(1-.28*t);for(let c=-1;c<=1;c++){fp.push(c*w,-t,-abs(c)*.022+.10*t*t);fu.push(.5+c*.5,1-t)}if(i<L)for(let c=0;c<2;c++){const a=i*3+c;fi.push(a,a+3,a+1,a+1,a+3,a+4)}}
 fg.setAttribute('position',new T.Float32BufferAttribute(fp,3));fg.setAttribute('uv',new T.Float32BufferAttribute(fu,2));fg.setIndex(fi);fg.computeVertexNormals();
 const kg=new T.BufferGeometry(),kp=[],ku=[],ki=[];for(let i=0;i<=7;i++){const t=i/7,w=.17*(1-.72*t*t);for(let c=-1;c<=1;c++){kp.push(c*w+.17*sin(t*6.2)*t,-t,(1-abs(c))*.03-.34*t*t+.05*sin(t*7)*t);ku.push(.5+c*.5,1-t)}if(i<7)for(let c=0;c<2;c++){const a=i*3+c;ki.push(a,a+3,a+1,a+1,a+3,a+4)}}kg.setAttribute('position',new T.Float32BufferAttribute(kp,3));kg.setAttribute('uv',new T.Float32BufferAttribute(ku,2));kg.setIndex(ki);kg.setAttribute('normal',new T.Float32BufferAttribute(kp.map((_,i)=>i%3===2?1:i%3===0?(Math.floor(i/3)%3-1)*.35:0),3));
 // 눈: 아몬드꼴
 const eg=new T.PlaneGeometry(2,2,12,6),ep=eg.attributes.position,al=u=>.50*pow(max(0,1-u*u),.66);for(let i=0;i<ep.count;i++){const u=ep.getX(i),v=ep.getY(i);ep.setXYZ(i,u,v*al(u),.30*(1-u*u)*(1-v*v*.8));eg.attributes.uv.setXY(i,.5+u*.5,.5+v*al(u)*.86)}eg.computeVertexNormals();
 const cp=[];for(let i=0;i<30;i++){const a=i/30*PI*2,u=cos(a);cp.push(new T.Vector3(u*1.04,(sin(a)>0?1:-1)*al(u*.995)*1.05+(sin(a)>0?.03:0),.05+.10*(1-u*u)))}
 const lg=new T.TubeGeometry(new T.CatmullRomCurve3(cp,true),24,.135,5,true);
 const add=T.AdditiveBlending,zm=(t,i=1)=>new T.SpriteMaterial({map:t,blending:add,depthWrite:false,transparent:true,color:new T.Color(i,i,i)});
 const zapB=[0,1].map(()=>zapTex(1,'#eaf8ff','#2f86ff')),zapG=[0,1].map(()=>zapTex(0,'#fff0c0','#ff8a1c')),coreM=zm(coreTex(),1.15);
 const wv='uniform float uT;varying vec2 vU;varying float vS;',flame=new T.ShaderMaterial({uniforms:{uT},transparent:true,depthWrite:false,blending:add,side:T.DoubleSide,
  vertexShader:wv+`void main(){vU=uv;vec3 p=position;vS=fract(sin(dot(instanceMatrix[3].xyz,vec3(12.98,78.23,37.71)))*43758.5);float b=-p.y,t=uT*(1.1+vS*.9);p.x+=(sin(b*4.2-t*2.1+vS*20.)*.16+sin(b*8.5-t*3.3+vS*9.)*.05)*b;p.z+=cos(b*3.4-t*1.8+vS*11.)*.20*b;gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(p,1.);}`,
  fragmentShader:wv+`void main(){float t=1.-vU.y,x=(vU.x-.5)*2.,f=0.;for(int i=0;i<4;i++){float k=float(i),c=(sin(t*(3.4+k*1.7)+vS*30.+k*2.1-uT*(.9+k*.35))*.42+sin(t*11.+k*4.-uT*2.2+vS*17.)*.12)*(.35+.75*t),w=mix(.16,.035,t);f+=smoothstep(w,0.,abs(x-c))*(1.-.16*k);}
   f*=smoothstep(0.,.14,t)*pow(1.-t,.8)*(.65+.35*sin(uT*(3.+vS*3.)+vS*40.+t*6.));vec3 c=mix(vec3(.85,.13,.012),vec3(1.5,.74,.24),clamp(f*.75,0.,1.));gl_FragColor=vec4(c*f*1.55,1.);}`});
 const flG=new T.PlaneGeometry(1,1,2,lite?6:10);flG.translate(0,-.5,0);
 const kf=new T.PlaneGeometry(.34,1,1,2);kf.translate(0,-.5,0);{const a=kf.attributes.position;for(let i=0;i<a.count;i++){const t=-a.getY(i);a.setX(i,a.getX(i)*(1-.6*t));a.setZ(i,.10*sin(t*PI)-.10*t)}}
 K={lockF,featherW,kf,zapB,zapG,zm,coreM,flame,flG,kg,skinM,faceM,furL,furE,furM,lock,plume,lockTex,eyeM,bronze,gold,horn,ivory,glow,feather,coal,eye,lid,beryl,fg,eg,lg};
 for(const[k,f,lo,hi,s,p]of[['human',human,[-.76,-1.06,-.84],[.76,.90,.66],.0125,pHuman],['lion',lion,[-1.02,-1.32,-1.22],[1.02,1.04,1.00],.0225,pLion],['ox',ox,[-.84,-1.26,-1.22],[.84,.74,1.08],.0225,pOx],['eagle',eagle,[-.66,-1.0,-.92],[.66,.46,.84],.0185,pEagle],['legs',legs,[-.86,-.04,-.46],[.86,3.1,.52],.030,pLegs],['hand',hand,[-.30,-1.60,-.20],[.24,.16,.20],.023,pHand]]){K[k]=net(f,lo,hi,p&&lite?s*1.35:s,undefined,undefined,p?.07:.09,p);K['f_'+k]=net(f,lo,hi,k==='human'?.052:p?s*3.2:s*2.1,undefined,undefined,.09,p);await tick()}
 // 뿔
 const hc=new T.CatmullRomCurve3([[.18,.40,-.06],[.46,.47,-.04],[.78,.64,.03],[.95,1.00,.10],[.92,1.42,.16],[.76,1.80,.26]].map(p=>new T.Vector3(...p))),hg=new T.TubeGeometry(hc,30,1,16,false),hp=hg.attributes.position,q=new T.Vector3();
 for(let i=0;i<hp.count;i++){const t=Math.floor(i/17)/30;hc.getPointAt(t,q);const r=(.138*(1-t**1.25)+.008)*(1+.06*sin(t*95)*(1-t)**1.5);hp.setXYZ(i,q.x+(hp.getX(i)-q.x)*r,q.y+(hp.getY(i)-q.y)*r,q.z+(hp.getZ(i)-q.z)*r)}hg.computeVertexNormals();{const c0=lin('#a98c62'),c1=lin('#0d0705'),hc2=[];for(let i=0;i<hp.count;i++){const t=Math.floor(i/17)/30;hc2.push(...mx(c0,c1,max(ss(.62,.98,t),.45*(1-ss(0,.14,t)))))}hg.setAttribute('color',new T.Float32BufferAttribute(hc2,3))}K.horn1=hg;
 // 바퀴 테: 네모진 단면
 const rim=(r,w,th)=>{const b=.03,p=[[r-th,-w],[r-th,w],[r-th,w],[r-th+b,w+b],[r+th-b,w+b],[r+th-b,w+b],[r+th,w],[r+th,w],[r+th,-w],[r+th,-w],[r+th-b,-w-b],[r-th+b,-w-b],[r-th+b,-w-b],[r-th,-w]].map(a=>new T.Vector2(...a));return new T.LatheGeometry(p,96)};
 K.rim=rim(1,.215,.105);{const v=[0,1,1,.96,.60,.92,.97,1,0,0,.04,.40,.03,0],a=K.rim.attributes.uv,n=v.length;for(let i=0;i<a.count;i++)a.setY(i,v[i%n])}K.edge=new T.TorusGeometry(1,.019,8,120);K.stud=new T.SphereGeometry(.024,8,6)}

/* ── 날개 ── */
const m4=new T.Matrix4(),X=new T.Vector3(),Y=new T.Vector3(),Z=new T.Vector3(),S=new T.Vector3(),Pp=new T.Vector3();
const place=(im,i,p,dir,nor,len,wid)=>{Y.copy(dir).normalize().negate();Z.copy(nor).addScaledVector(Y,-nor.dot(Y)).normalize();X.crossVectors(Y,Z);m4.makeBasis(X,Y,Z);S.set(wid,len,len*.8);m4.scale(S);m4.setPosition(p);im.setMatrixAt(i,m4);im.setColorAt(i,new T.Color().setHSL(.07+rnd()*.02,.12*rnd(),.62+rnd()*.38))};
const rad=d=>d*PI/180;
/* 어깨에서 손끝까지 세 마디. 접으면 손목이 어깨 위로 솟고 깃은 등 뒤로 포개져 발치까지 늘어짐 */
const BO=[[2.09,33.3],[2.26,30.5],[1.79,17.9]].map(a=>[a[0],rad(a[1])]),BF=[[1.75,4,52],[4.35,70,-10],[2.5,-76,6]].map(a=>[a[0],rad(a[1]),rad(a[2])]);
function wings(par,far){const q=far?.6:1,W=far?1.5:1,N=n=>Math.round(n*q),F=[];
 const add=(sg,n,l0,l1,a0,a1,b0,b1,w,z,up,zf,lf=1)=>{n=N(n);for(let i=0;i<n;i++){const t=n>1?i/(n-1):.5,j=(rnd()-.5)*.05;F.push({s:sg,t,l:(l0+(l1-l0)*sin(t*PI*.5))*(.95+rnd()*.1),a:rad(a0+(a1-a0)*t)+j,b:rad(b0+(b1-b0)*t)+j,w:w*W*(.95+rnd()*.1),z:z+(i%2)*.018,zf:zf+(i%2)*.02+t*.05,up,lf})}},
 cov=(sg,l0,l1,a0,a1,b0,b1,n,zf)=>[.60,.40,.25].forEach((f,i)=>add(sg,n*(1+i*.25),l0*f,l1*f,a0+i*4,a1+i*4,b0,b1,2.5*(1-i*.16),.07+.06*i,.03+.05*i,zf+.05*i));
 add(0,11,2.0,2.5,4,20,-14,-10,3.1,0,0,.10,1.55);cov(0,2.3,2.7,4,22,-10,-4,12,.16);
 add(1,17,2.6,3.1,20,44,-30,-16,3.1,0,0,.02,1.85);cov(1,2.7,3.0,22,46,-26,2,18,.12);
 add(2,15,3.2,4.3,44,112,-20,-5,3.0,0,0,-.16,2.05);cov(2,2.8,3.0,48,112,-16,2,14,.06);
 const ims=[-1,1].map(sd=>{const im=new T.InstancedMesh(K.fg,K.featherW,F.length),g=new T.Group();g.scale.set(sd*1.2,1.2,1.2);g.position.y=-1.11;g.add(im);im.castShadow=true;im.frustumCulled=false;par.add(g);return im});ims[1].instanceMatrix=ims[0].instanceMatrix;ims[0].instanceMatrix.setUsage(T.DynamicDrawUsage);
 for(let i=0;i<F.length;i++){const c=new T.Color().setHSL(.07+rnd()*.02,.12*rnd(),.62+rnd()*.38);for(const im of ims)im.setColorAt(i,c)}
 const J=[0,1,2,3].map(()=>new T.Vector3()),U=new T.Vector3(),Nn=new T.Vector3(),D=new T.Vector3(),p=new T.Vector3();
 return(f,fl,yaw)=>{ /* f: 1이면 접힘, fl: 마디별 날갯짓 */
  J[0].set(.92,6.35,-.62);const R=[0,0,0];let r=0;for(let k=0;k<3;k++){r+=fl[k];R[k]=r;const g=min(1,max(0,f*1.35-(2-k)*.175)),L=BO[k][0]+(BF[k][0]-BO[k][0])*g,b=(BO[k][1]+r)*(1-g)+BF[k][1]*g,y=yaw*(1-g)+BF[k][2]*g;J[k+1].set(cos(b)*cos(y),sin(b),-cos(b)*sin(y)).multiplyScalar(L).add(J[k])}
  const yw=yaw*(1-f)+.42*f;U.set(cos(yw),0,-sin(yw));Nn.set(sin(yw),0,cos(yw));
  for(let i=0;i<F.length;i++){const e=F[i],g=min(1,max(0,f*1.35-(2-e.s)*.175)),a=(e.a+R[e.s])*(1-g)+(e.b+fl[0]*.15)*g,sa=sin(a),ca=cos(a);p.copy(J[e.s]).lerp(J[e.s+1],e.t);p.y+=e.up;p.addScaledVector(Nn,e.z*(1-g)+e.zf*g);D.set(U.x*sa+Nn.x*.02,-ca,U.z*sa+Nn.z*.02);
   const l=e.l*(1+(e.lf-1)*g);Y.copy(D).normalize().negate();Z.copy(Nn).addScaledVector(Y,-Nn.dot(Y)).normalize();X.crossVectors(Y,Z);m4.makeBasis(X,Y,Z);S.set(e.w,l,l*.8*(1-.45*g));m4.scale(S);m4.setPosition(p);m4.toArray(ims[0].instanceMatrix.array,i*16)}
  ims[0].instanceMatrix.needsUpdate=true}}
/* 몸을 가린 두 날개: 한쪽이 다른 쪽을 덮으며 비스듬히 흘러내림 */
function cloak(par,far){const rows=far?9:18,cnt=far?17:29,im=new T.InstancedMesh(K.fg,K.coal,rows*cnt+cnt*5);let k=0;const cc=new T.Color(),p=new T.Vector3(),d=new T.Vector3(),n=new T.Vector3();
 for(let j=0;j<rows+5;j++){const t=max(0,(rows-1-j)/(rows-1)),top=j>=rows,u=(j-rows)/3,y=top?6.62+1.12*sin(min(1,u*.75)*PI*.5):2.35+4.15*t,r=top?1.62-.62*u:1.00+.56*pow(t,1.5)+.012*j,wx=top?1.86-.30*u:1.22+.62*pow(t,1.4),up=top?.45+.9*u:.06;
  for(let i=0;i<cnt;i++){const a=(i+(j%2)*.5)/cnt*PI*2,s=sin(a),c=cos(a);p.set(s*r*wx,y+(rnd()-.5)*.16-(top?.10*max(0,c):.45*t*t*abs(s)+(1-t)*(.42*s+.25*c)),c*r*(top?.98:.88));n.set(s,up,c).normalize();
   const fr=max(0,c),sw=(.80*t+.52)*fr*(top?.55:1);d.set(-c*sw+s*(top?.24+up*.9:.16-.22*(1-t)),-1,s*sw*.6+c*(top?.20+up*.8:.05)).normalize();place(im,k++,p,d,n,(top?1.34-.22*u:1.85+(1-t)*1.55)*(.74+rnd()*.50),(top?2.0:3.1)*(far?1.5:1));if(top)im.setColorAt(k-1,cc.setRGB(1.55,1.10,.66).multiplyScalar(.75+.5*rnd()))}}
 im.castShadow=true;im.frustumCulled=false;par.add(im);return im}

/* ── 바퀴 안의 바퀴 ── */
function wheel(far){const g=new T.Group(),rs=[],zs=[];[[3.55,0,0],[2.80,PI*.5,0],[2.12,PI*.25,1.02]].forEach(([r,ry,rx],k)=>{const h=new T.Group(),o=new T.Group();h.add(o);h.rotation.set(rx,ry,0);g.add(h);
  const s=new T.Group();s.rotation.z=PI/2;s.scale.setScalar(r);o.add(s);
  const rm=new T.Mesh(K.rim,K.beryl);rm.castShadow=!far;s.add(rm);
  for(const y of[-.235,.235])for(const q of[.895,1.105]){const e=new T.Mesh(K.edge,K.gold);e.rotation.x=PI/2;e.position.y=y;e.scale.setScalar(q);s.add(e)}
  /* [각, 너비 자리, 크기, 반지름 자리, 보는 쪽, 기울기] 보는 쪽: 1 바깥, -1 안, 2와 -2 옆 */
  const L=[],n=far?9:k?10:12,z=k?1.08:1;for(let i=0;i<n;i++){const a=i/n*PI*2,b=a+PI/n,w=(rnd()-.5);L.push([a,w*.05,.205*z,1.112,1,w*.9],[b,(i%2?1:-1)*.075,.118*z,1.112,1,(rnd()-.5)*1.2],[a+.08,w*.06,.170*z,.888,-1,-w*.9],[a,.250,.095,1,2,0],[a,-.250,.095,1,-2,0]);if(!far)L.push([b+.03,(i%2?-1:1)*.125,.070,1.112,1,(rnd()-.5)*2],[b-.13,(i%2?-1:1)*.150,.046,1.112,1,rnd()*2],[b,.250,.064,1,2,0],[b,-.250,.064,1,-2,0],[b+.05,(i%2?1:-1)*.10,.085,.888,-1,(rnd()-.5)*2])}
  const A=new T.InstancedMesh(K.eg,K.eye,L.length),B=new T.InstancedMesh(K.lg,K.lid,L.length);
  L.forEach(([a,y,z,q,o2,tl],i)=>{const c=cos(a),u=sin(a);Pp.set(c*q,y,u*q);if(abs(o2)===2){Z.set(0,o2/2,0);X.set(-u,0,c)}else{Z.set(c*o2,0,u*o2);X.set(-u*o2,0,c*o2)}if(tl)X.applyAxisAngle(Z,tl);Y.crossVectors(Z,X);if(i%2)X.negate(),Y.negate();m4.makeBasis(X,Y,Z);S.set(z,z*1.12,z);m4.scale(S);m4.setPosition(Pp);A.setMatrixAt(i,m4);B.setMatrixAt(i,m4)});
  A.frustumCulled=B.frustumCulled=false;s.add(A,B);rs.push(o)});
 const core=new T.Sprite(K.coreM.clone());core.scale.setScalar(far?3.2:3.0);g.add(core);
 if(!far)for(let i=0;i<4;i++){const z=new T.Sprite(K.zm(K.zapG[i%2],0));g.add(z);zs.push(z)}
 let zt=0;return{g,roll:rs[0],side:rs[1],mid:rs[2],live(dt,ph,mv){core.material.rotation=ph*.10;const k=.80+.22*sin(ph*.9)+.35*mv;core.material.color.setScalar(k*1.15);
  if((zt-=dt)<0){zt=.05+rnd()*.07;for(const z of zs){const on=rnd()<.20+.35*mv;z.material.color.setScalar(on?.7+rnd()*1.1:z.material.color.r*.35);if(on){const a=rnd()*7,q=2.9+rnd()*1.1;z.position.set(sin(a)*(rnd()<.5?1.2:.3)*q*.6,cos(a)*q,sin(a)*q);z.scale.set(1.6+rnd()*1.8,1.1+rnd()*1.1,1);z.material.rotation=rnd()*6.3}}}}}}

/* 겉면에 털과 깃을 심음: 결을 따라 눕히고 바람에 흔들리게 */
function locks(k,n,geo,mat,rule,tone,wid){if(Stage.mob){n=Math.round(n*.55);wid*=1.45}const f={human,lion,ox,eagle}[k],g=K[k],P=g.attributes.position,Q=g.attributes.normal,im=new T.InstancedMesh(geo,mat,n),p=new T.Vector3(),no=new T.Vector3(),d=new T.Vector3(),c=new T.Color();let m=0;for(let t=0;t<n*(k==='human'?70:40)&&m<n;t++){const i=Math.floor(rnd()*P.count);p.fromBufferAttribute(P,i);no.fromBufferAttribute(Q,i);f(p.x,p.y,p.z);const l=rule(p.x,p.y,p.z,HP,no,d);if(!l)continue;d.normalize();d.addScaledVector(no,-d.dot(no)).normalize().addScaledVector(no,k==='human'?.035+.07*rnd():(k==='eagle'?.20:.10)+.16*rnd());p.addScaledVector(no,-.012);place(im,m,p,d,no,l,l*wid*(.8+.4*rnd()));if(tone)c.setHSL(...tone(p.x,p.y,p.z)).convertSRGBToLinear();else{const q=1.5+2.3*rnd();c.fromBufferAttribute(g.attributes.color,i);if(c.r<.035)continue;c.setRGB(c.r*q+.004,c.g*q+.003,c.b*q+.002)}im.setColorAt(m,c);m++}im.count=m;im.receiveShadow=true;im.frustumCulled=false;return im}

/* 겉면을 타고 흐르는 가닥: 뿌리에서부터 결을 따라 걸어가며 띠를 이음 */
function flow(k,n,root,dir,o){if(Stage.mob)n=Math.round(n*.6);const f={human,lion,ox,eagle}[k],g=K[k],P=g.attributes.position,Q=g.attributes.normal,SG=o.seg||9,V=[],N=[],U=[],C=[],A=[],I=[],p=new T.Vector3(),no=new T.Vector3(),d=new T.Vector3(),d0=new T.Vector3(),sd=new T.Vector3(),c=new T.Color(),e=.012;let m=0;
 for(let t=0;t<n*60&&m<n;t++){const i=Math.floor(rnd()*P.count);p.fromBufferAttribute(P,i);no.fromBufferAttribute(Q,i);f(p.x,p.y,p.z);const r=root(p.x,p.y,p.z,HP,no);if(!r)continue;const L=r[0],W=r[1]*(Stage.mob?1.35:1),ph=rnd()*6.28,wv=(o.wave||0)*(.6+.8*rnd()),lf=(o.lift||.03)*(.3+1.4*rnd()),b=V.length/3;c.setHSL(...o.tone(p.x,p.y,p.z,L)).convertSRGBToLinear();p.addScaledVector(no,-(o.sink===undefined?.014:o.sink));d0.set(0,0,0);
  for(let j=0;j<=SG;j++){const q=j/SG;dir(p,q,d,rnd);d.normalize();sd.set(-d.y,d.x,d.z*.4);d.addScaledVector(sd,wv*sin(ph+q*7.5)).normalize();const F=f(p.x,p.y,p.z);no.set(f(p.x+e,p.y,p.z)-F,f(p.x,p.y+e,p.z)-F,f(p.x,p.y,p.z+e)-F).normalize();const st=(o.stick===undefined?1:o.stick)*(F<.35?1:0);if(F<.12){const w=d.dot(no);d.addScaledVector(no,-w*(w<0?1:st))}d.normalize();if(j)d.lerp(d0,.35).normalize();d0.copy(d);sd.crossVectors(d,no).normalize();
   const w=W*(o.taper?o.taper(q):min(1,.35+q*4)*(1-.72*q*q));for(const s of[-1,1]){V.push(p.x+sd.x*w*s,p.y+sd.y*w*s,p.z+sd.z*w*s);N.push(no.x+sd.x*s*.55,no.y+sd.y*s*.55,no.z+sd.z*s*.55);U.push(.5+s*.5,1-q);C.push(c.r,c.g,c.b);A.push(q)}
   if(j<SG){const a=b+j*2;I.push(a,a+2,a+1,a+1,a+2,a+3);p.addScaledVector(d,L/SG);const G=f(p.x,p.y,p.z),tg=lf*min(1,q*2.6);if(G<tg)p.addScaledVector(no,tg-G);else if(st&&G<.4)p.addScaledVector(no,(tg-G)*st*.8)}}m++}
 const h=new T.BufferGeometry();h.setAttribute('position',new T.Float32BufferAttribute(V,3));h.setAttribute('normal',new T.Float32BufferAttribute(N,3));h.setAttribute('uv',new T.Float32BufferAttribute(U,2));h.setAttribute('color',new T.Float32BufferAttribute(C,3));h.setAttribute('aS',new T.Float32BufferAttribute(A,1));h.setIndex(I);const M=new T.Mesh(h,K.lockF);M.receiveShadow=true;M.frustumCulled=false;return M}

function make(far=false){const g=new T.Group(),low=new T.Group(),body=new T.Group();g.add(low);low.add(body);const UP=2.62;body.position.y=UP;
 const M=(geo,mat,p,s,ry=0)=>{const m=new T.Mesh(geo,mat);m.position.set(...p);m.scale.setScalar(s);m.rotation.y=ry;if(far)for(const k of['human','lion','ox','eagle','legs'])if(geo===K[k])m.geometry=K['f_'+k];m.castShadow=!far;m.receiveShadow=!far;if(!far&&mat!==K.bronze){m.castShadow=false;const q=new T.Mesh(K['f_'+Object.keys(K).find(k=>K[k]===geo)],K.none||(K.none=new T.MeshBasicMaterial({colorWrite:false,depthWrite:false})));q.castShadow=true;m.add(q)}body.add(m);return m};
 {const L=M(K.legs,K.bronze,[0,0,0],1.78);L.scale.set(2.25,1.78,2.15);low.add(L)}
 const hd={human:M(K.human,K.faceM,[0,9.02,.86],1.98),lion:M(K.lion,K.furL,[-2.40,8.34,.10],2.10,rad(-31)),ox:M(K.ox,K.furM,[2.40,8.20,.04],1.98,rad(37)),eagle:M(K.eagle,K.furE,[0,11.86,-.62],2.16,rad(-42))};hd.human.scale.x*=1.05;
 for(const s of[-1,1]){const h=new T.Mesh(K.horn1,K.horn);h.scale.set(s*1.22,1.18,1.25);h.position.set(-s*.04,-.08,.02);hd.ox.add(h);h.castShadow=!far}
 if(!K.eyeG){const g=K.eyeG=new T.SphereGeometry(1,22,16),q=g.attributes.position;for(let i=0;i<q.count;i++)g.attributes.uv.setXY(i,.5+q.getX(i)*.5,.5+q.getY(i)*.5);K.lidG=new T.SphereGeometry(1.05,20,10,0,PI*2,0,PI*.5)}
 const lids=[],balls=[];for(const[k,x,y,z,r,sq,dx,dy,lc,op]of[['human',EX,EY,EZ,.0900,1,.045,0,'#8a5c40',.42],['lion',.174,.158,.428,.060,.80,.18,.02,'#0c0605',.62],['ox',.294,.100,.300,.073,.86,1.10,.05,'#120806',.62],['eagle',.222,.136,.226,.068,.92,1.15,.02,'#10131a',.40]])for(const s of[-1,1]){const h=new T.Group(),e=new T.Mesh(K.eyeG,K.eyeM[k]);h.position.set(s*x,y,z);h.scale.set(r,r*sq,k==='human'?r:r*.80);h.rotation.order='YXZ';h.rotation.set(-dy,atan2(s*dx,1),0);h.add(e);balls.push(e);
  if(!far){const l=new T.Mesh(K.lidG,K['lm'+k]||(K['lm'+k]=new T.MeshStandardMaterial({color:lc,roughness:.6,envMap:K.skinM.envMap,envMapIntensity:.4,side:T.DoubleSide,emissive:lc,emissiveIntensity:.15})));l.userData={op,k};h.add(l);lids.push(l)}hd[k].add(h)}
 if(!far){const W=.45;hd.human.add(flow('human',3600,(x,y,z,h)=>{const a=abs(x);if(h>.006||y<-.75||z>.16&&y<.30)return 0;return[(y>.25?1.15:a>.30&&z>-.35?1.45:1.0)*(.75+.5*rnd()),0.014+.014*rnd()]},(p,q,d)=>{const u=ss(.30,.72,p.y),s=p.x>0?1:-1;d.set(p.x*.5*(1-u)+s*.10+s*.18*ss(.3,-.5,p.y)*(1-ss(-.7,-1.0,p.y)),-1.10+1.25*u-1.1*ss(-.05,-.40,p.z)*u,-.95*u-.42*ss(-.2,.15,p.z)*ss(-.3,.1,p.y)-.05+.62*ss(-.30,-.60,p.y)*ss(.28,.40,Math.abs(p.x)))},{tone:()=>rnd()<.10?[.08,.10,.10+.14*rnd()]:[.055,.34,.022+.070*rnd()*rnd()],wave:.16,lift:.05,stick:.8,seg:10}));
  hd.human.add(flow('human',900,(x,y,z,h)=>{const a=abs(x);if(h<.01||z<.18||a<.038||a>.296||y<.10||y>.27)return 0;const u=(a-.038)/.250,w=.0165*(1-.60*u)*min(1,.45+u*4)+.002;if(abs(y-browY(u))>w)return 0;return[.050+.024*rnd(),.0046]},(p,q,d)=>{const u=(abs(p.x)-.038)/.250;d.set((p.x>0?1:-1)*(.55+.7*u),.72-1.35*u,-.25)},{tone:()=>rnd()<.12?[.08,.06,.12]:[.055,.30,.012+.022*rnd()],lift:.006,sink:.001,seg:3}));
  for(const s of[-1,1]){const g=new T.Group();g.scale.x=s;for(const[fn,r,c,q]of[[lidU,.0084,'#120906',1.03],[lidL,.0046,'#4a271c',.98]]){const pt=[];for(let i=0;i<=16;i++){const u=(-1+i/8)*q,v=min(1,abs(u)),X0=u*.0865,Y0=fn(u<0?-v:v)-EY;pt.push(new T.Vector3(EX+X0,EY+Y0,EZ+sqrt(max(0,.1032**2-X0*X0-Y0*Y0))))}const m=new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(pt),30,r,6),new T.MeshStandardMaterial({color:c,roughness:.45,envMap:K.skinM.envMap,envMapIntensity:.5}));m.receiveShadow=true;g.add(m)}hd.human.add(g)}
  hd.lion.add(locks('lion',4200,K.kf,K.lock,(x,y,z,h,n,d)=>{const a=abs(x);if(h<.02||z<.0||sqrt((a-.176)**2+(y-.155)**2)<.085&&z>.3||z>.70&&y>-.06||z>.42&&a<.24&&abs(y+.20)<.035)return 0;d.set(x*1.5,(y-.08)*1.1-.30,-.75);return(.070+.070*rnd())*(y<-.24?1.7:1)*(1-.45*ss(.45,.7,z))},null,.36));
  hd.lion.add(flow('lion',4600,(x,y,z,h)=>{const r=sqrt(x*x+y*y);if(h>.012||r<.40&&z>-.05)return 0;const o=ss(.45,.95,r);return[(.62+.70*rnd())*(y<-.4?1.25:1)*(.70+.50*o),.022+.022*rnd()]},(p,q,d)=>{const r=sqrt(p.x*p.x+p.y*p.y)+.01;const w=ss(-.15,-.45,p.y)*(1-ss(.25,.55,Math.abs(p.x)));d.set(p.x/r*(1.05-.5*q)*(1-.6*w),(p.y/r*(1.0-.9*q)+.25-1.55*q*q-.25*q)*(1-w)-1.1*w,(-.42-.55*q)*(1-w)+.10*w)},{tone:(x,y,z)=>{const r=sqrt(x*x+y*y),q=min(1,max(0,(r-.42)/.52));return[.080-.036*q+.008*rnd(),.72-.20*q,(.34-.285*q)*(.45+.95*rnd())+.014]},wave:.30,lift:.10,stick:.15,seg:9}));
  hd.ox.add(flow('ox',900,(x,y,z,h)=>{if(y>.30&&abs(x)<.30&&z>-.22&&z<.40)return[.20+.18*rnd(),.014+.011*rnd()];return 0},(p,q,d)=>{d.set(p.x*1.1+.12*(p.x>0?1:-1),.30-1.5*q,p.z>-.05?.9:.2)},{tone:()=>[.045,.42,.020+.060*rnd()],wave:.75,lift:.035,stick:.7,seg:8}));
  hd.ox.add(flow('ox',1300,(x,y,z,h)=>{if(z>-.22||y>.62)return 0;return[.30+.30*rnd(),.020+.016*rnd()]},(p,q,d)=>{d.set(p.x*.45,-1,-.22)},{tone:()=>[.042,.42,.016+.045*rnd()],wave:.22,lift:.03,stick:.8,seg:6}));
  hd.eagle.add(locks('eagle',1700,K.fg,K.plume,(x,y,z,h,n,d)=>{if(h<.03&&(y>-.13||z>.62)||sqrt((abs(x)-.225)**2+(y-.15)**2+(z-.202)**2)<.105)return 0;d.set(x*.5,-.55-max(0,-y)*1.2,-1+max(0,-y)*1.3);return .085+.05*rnd()+.10*min(1,max(0,.32-y))+.30*min(1,max(0,-y+.05))},(x,y,z)=>{const q=min(1,max(0,(-y+.02+.22*rnd())/.55)),e=z<-.20&&rnd()<.13;return e?[.045+.03*rnd(),.80,.12+.16*rnd()]:[.58,.10+.22*q,(.70-.60*q)*(.66+.42*rnd())+.02]},1.55));
  }
 /* 갈기와 머리카락, 뒷목 깃에서 이는 불결 */
 if(!far){const fl=(k,n,rule,w)=>{const m=locks(k,n,K.flG,K.flame,rule,()=>[0,0,1],w);m.receiveShadow=false;m.renderOrder=4;hd[k].add(m)};
  fl('human',46,(x,y,z,h,n,d)=>{if(h>.01||z>.02||y<-.7)return 0;d.set(x*1.6,.25+y*.6,-1.1);return .45+.55*rnd()},.42);
  fl('lion',90,(x,y,z,h,n,d)=>{const r=sqrt(x*x+y*y);if(h>.004||r<.50)return 0;d.set(x*1.5,y*1.2+.10,-.35);return .45+.60*rnd()},.42);
  fl('ox',22,(x,y,z,h,n,d)=>{if(z>-.30)return 0;d.set(x,.3,-1);return .40+.45*rnd()},.40);
  fl('eagle',64,(x,y,z,h,n,d)=>{if(z>-.10||h<.03)return 0;d.set(x*.8,.15-max(0,-y)*.5,-1.2);return .40+.50*rnd()},.40);
  const z=new T.Sprite(K.zm(K.zapB[0],1));z.position.set(-.195,.165,.555);z.scale.setScalar(.60);hd.lion.add(z);hd.lion.userData.zap=z}
 /* 놋다리 사이로 늘어진 꼬리 */
 if(!far){const tc=new T.CatmullRomCurve3([[0,5.2,-1.10],[0,4.1,-1.50],[.03,2.9,-1.40],[.10,1.95,-1.25],[.20,1.15,-1.00]].map(a=>new T.Vector3(...a))),tg=new T.TubeGeometry(tc,24,.095,8,false),tl=new T.Mesh(tg,new T.MeshStandardMaterial({color:'#7d4a26',roughness:.5,metalness:.25,envMap:K.skinM.envMap,envMapIntensity:1}));tl.castShadow=true;low.add(tl);const n=26,tf=new T.InstancedMesh(K.kg,K.lock,n),P=new T.Vector3(),D=new T.Vector3(),N=new T.Vector3(),C=new T.Color();for(let i=0;i<n;i++){const a=rnd()*7;N.set(sin(a),.1,cos(a));P.set(.20+sin(a)*.05,1.22-rnd()*.16,-1.0+cos(a)*.05);D.set(sin(a)*.22+.10,-1,cos(a)*.22);place(tf,i,P,D,N,.62+rnd()*.30,.42);tf.setColorAt(i,C.setHSL(.055,.5,.06+.10*rnd()).convertSRGBToLinear())}tf.frustumCulled=false;low.add(tf)}
 const core=new T.Mesh(new T.CylinderGeometry(1.32,.74,5.0,18),new T.MeshStandardMaterial({color:'#15161c',roughness:.9}));core.position.y=4.55;core.scale.z=.76;body.add(core);
 cloak(body,far);const wg=wings(body,far);
 const arms=[];for(const[x,z,ry]of far?[[-1.62,.52,.45],[1.62,.52,-.45]]:[[-1.46,.42,.25],[1.46,.42,-.25],[-1.30,-.95,2.8],[1.30,-.95,-2.8]]){const a=new T.Group();a.position.set(x,3.75,z);a.rotation.order='YXZ';a.rotation.y=ry;const m=new T.Mesh(far?K.f_hand:K.hand,K.skinM);m.scale.set(x>0?-1.95:1.95,1.95,1.95);m.castShadow=!far;a.add(m);body.add(a);arms.push(a)}
 // 두루마리 책(2장 9절): 책의 고장에서만 펴 보이는 손 안에
 let scroll=null;if(!far){scroll=new T.Group();const pm=new T.MeshStandardMaterial({color:'#e9d6a8',roughness:.8,emissive:'#8a6a34',emissiveIntensity:.5,side:T.DoubleSide});for(const s of[-1,1]){const r=new T.Mesh(new T.CylinderGeometry(.085,.085,.95,14),pm);r.position.x=s*.36;scroll.add(r);for(const y of[-.52,.52]){const k=new T.Mesh(new T.SphereGeometry(.075,10,8),K.gold);k.position.set(s*.36,y,0);scroll.add(k)}}const sh=new T.Mesh(new T.PlaneGeometry(.72,.9),new T.MeshStandardMaterial({map:cv(256,320,(c,w,h)=>{c.fillStyle='#ecdcb2';c.fillRect(0,0,w,h);c.strokeStyle='rgba(60,36,18,.75)';c.lineWidth=5;for(let x=24;x<w-10;x+=26)for(let y=22;y<h-24;y+=22){c.beginPath();c.moveTo(x+rnd()*5,y);c.lineTo(x+4+rnd()*8,y+6+rnd()*9);if(rnd()<.6)c.lineTo(x-4+rnd()*8,y+12+rnd()*4);c.stroke()}}),roughness:.85,emissive:'#7a5c2c',emissiveIntensity:.45,side:T.DoubleSide}));scroll.add(sh);scroll.position.set(-1.9,3.5,2.0);scroll.rotation.set(-.35,-.2,.05);scroll.scale.setScalar(0);body.add(scroll)}
 const bz=Blaze.make(far);g.add(bz.g);const w=wheel(far);const WY=4.35;w.g.scale.setScalar(1.09);w.g.position.set(6.5,WY,2.2);w.g.rotation.y=-.52;g.add(w.g);
 const HB=Object.keys(hd).map((k,i)=>({h:hd[k],k,y:hd[k].rotation.y,x:0,g:[0,0],w:[0,0],t:rnd()*2,b:1+rnd()*3,s:i*1.7})),zp={t:0},live=(dt,ph)=>{const zz=hd.lion.userData.zap;if(zz&&(zp.t-=dt)<0){zp.t=.04+rnd()*.09;const on=rnd()<.62;zz.material.map=K.zapB[rnd()<.5?0:1];zz.material.color.setScalar(on?.55+rnd()*.9:.16);zz.material.rotation=rnd()*6.3;zz.scale.setScalar(.46+rnd()*.30)}HB.forEach((o,i)=>{o.h.rotation.order='YXZ';o.h.rotation.y=o.y+(sin(ph*.23+o.s)*.055+sin(ph*.11+o.s*2)*.045)*(o.k==='human'?.7:1);o.h.rotation.x=sin(ph*.31+o.s*1.3)*.030;o.h.rotation.z=sin(ph*.17+o.s*.7)*.022;if((o.t-=dt)<0){o.t=2.5+rnd()*4;o.w=rnd()<.5?[0,0]:[(rnd()-.5)*.34,(rnd()-.5)*.10]}for(const q of[0,1])o.g[q]+=(o.w[q]-o.g[q])*min(1,dt*3.2);for(const q of[0,1]){const e=balls[i*2+q];e.rotation.set(o.g[1],o.g[0],0)}
   if((o.b-=dt)<-.24)o.b=5+rnd()*8;const c=o.b<0?1-abs(o.b+.12)/.12:0;for(const q of[0,1]){const l=lids[i*2+q];if(l)l.rotation.x=-l.userData.op+(1.75+l.userData.op)*c*.9-o.g[1]*-.4}})};
 let ph=rnd()*6,spin=0,sp2=0,G=0,V=0,Sc=0,fo=1,wy=0;
 return{blaze:bz,fold(v){fo=v},get open(){return 1-fo},g,body,wheel:w.g,heads:hd,
  update(dt,s){ph+=dt*(1.3+(1-fo)*1.5+1.9*V);V+=(s.v-V)*min(1,dt*1.8);G+=((s.greet||0)-G)*min(1,dt*1.5);Sc+=((s.scroll||0)-Sc)*min(1,dt*1.6);const A=.24+.16*V,a=sin(ph)*A,b=sin(ph-.7)*A*.8,c=sin(ph-1.3)*A*1.1;
   const want=1-(+s.fly||0);fo+=(want-fo)*(s.still?1:min(1,dt*(want>fo?1.5:2.6)));if(abs(want-fo)<.002)fo=want;const e=fo*fo*(3-2*fo),op=1-e;wg(e,[(.02+a)*op+sin(ph*.5)*.012*e,(-.06+b*.8)*op,(-.20+c)*op],.16+.20*V-a*.3*op);
   if(!far)K.featherW.emissiveIntensity=(.75+1.55*op)*(.85+.15*sin(ph*1.7));
   live(dt,ph);bz.update(dt,s,op);low.position.y=-a*.7*(1-fo)+sin(ph*.8)*.018;arms.forEach((m,i)=>{const f=i<2;m.rotation.x=f?-.10-G*.42+sin(ph*.5+i)*.04:-.10;m.rotation.z=(m.position.x>0?1:-1)*(.10+(f?G*.20:0))});
   if(scroll){scroll.scale.setScalar(Sc*1.4+1e-4);scroll.visible=Sc>.01;scroll.position.y=3.62+sin(ph*.6)*.05;if(Sc>.05){arms[0].rotation.x=-.10-G*.30-Sc*.85;arms[0].rotation.z=-.10-Sc*.30;Pp.set(.05,-2.02,.24).applyEuler(arms[0].rotation).add(arms[0].position);scroll.position.set(Pp.x,Pp.y+.12,Pp.z+.16)}}
   spin+=dt*((s.vz||0)*.24+(1-fo)*.10);sp2+=dt*((s.vx||0)*.24+(1-fo)*.08);w.roll.rotation.x=-spin;w.side.rotation.x=-sp2;w.mid.rotation.x=spin*.7+sp2*.7;w.live(dt,ph,1-fo);
   wy+=((s.wy||0)-wy)*min(1,dt*4);w.g.position.y=WY+wy+(1-fo)*(.25+sin(ph*.5)*.10)}}}
return{prepare,make,uT,uGust,get K(){return K},net,ell,cap,sm,sx,cv}})();
