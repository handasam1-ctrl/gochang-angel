'use strict';
/* 고친 내용 얹기: 모형의 자리와 빛깔과 글, 새로 세운 것을 원래 모습 위에 얹음.
   원래 값은 지우지 않고 따로 남겨 두므로 언제든 되돌릴 수 있음.
   set  장소마다 {x,y,z 옮긴 거리, r 돌린 각도, s 크기, h 지움, c 빛깔, p 조각}
   item 지도에 새로 세운 것 · see 관광지 안에 새로 세운 것 · cut 지운 숲 나무 · text 고친 글 · angel 천사 크기 */
window.Fix=(()=>{
const T=THREE,DEG=Math.PI/180,{abs,max,min,hypot,sin,cos}=Math;
const lin=h=>new T.Color(h).convertSRGBToLinear();

/* ── 내용 다듬기: 잘못된 값이 들어와도 화면이 멈추지 않게 함 ── */
const isObj=o=>!!o&&typeof o==='object'&&!Array.isArray(o),num=(v,a,b,d)=>Number.isFinite(v)?min(b,max(a,v)):d,hex=v=>typeof v==='string'&&/^#[0-9a-f]{6}$/i.test(v),str=(v,n=2000)=>typeof v==='string'?v.slice(0,n):undefined;
const map=(o,f)=>{const r={};if(isObj(o))for(const k of Object.keys(o)){if(k==='__proto__')continue;const v=f(o[k],k);if(v!==undefined)r[k]=v}return r},full=o=>Object.keys(o).length?o:undefined;
const colors=o=>full(map(o,v=>hex(v)?v:undefined));
function piece(o){if(!isObj(o))return;const r={};
 for(const[k,a,b]of[['x',-300,300],['y',-20,60],['z',-300,300],['r',-360,360]]){const v=num(o[k],a,b,0);if(v)r[k]=v}
 const s=num(o.s,.1,8,1);if(s!==1)r.s=s;if(o.h)r.h=1;const c=colors(o.c);if(c)r.c=c;for(const k of['t','bg','fg']){const v=k==='t'?str(o.t,60):hex(o[k])?o[k]:undefined;if(v!==undefined)r[k]=v}
 if(o.p){const p=full(map(o.p,piece));if(p)r.p=p}return full(r)}
const thing=kinds=>o=>{if(!isObj(o)||!Object.prototype.hasOwnProperty.call(kinds,o.k)||!Number.isFinite(o.x)||!Number.isFinite(o.z))return null;const r={i:String(o.i||Math.random().toString(36).slice(2,8)).slice(0,24),k:o.k,x:num(o.x,-3000,3000,0),z:num(o.z,-3000,3000,0)};
 const y=num(o.y,-40,80,0);if(y)r.y=y;const a=num(o.r,-360,360,0);if(a)r.r=a;const s=num(o.s,.1,8,1);if(s!==1)r.s=s;const c=colors(o.c);if(c)r.c=c;const t=str(o.t,60);if(t!==undefined)r.t=t;return r};
const tidy=o=>{o=isObj(o)?o:{};const list=(a,k)=>Array.isArray(a)?a.slice(0,600).map(thing(k)).filter(Boolean):[];
 return{v:1,set:map(o.set,piece),item:list(o.item,MAP),see:map(o.see,a=>{const l=list(a,SEE);return l.length?l:undefined}),cut:Array.isArray(o.cut)?o.cut.filter(q=>Array.isArray(q)&&Number.isFinite(q[0])&&Number.isFinite(q[1])).slice(0,6000):[],text:map(o.text,v=>str(v)),angel:num(o.angel,.3,2,1)}};

/* ── 지도에 새로 세울 수 있는 것: 이름, 고칠 수 있는 빛깔, 빚는 법 (1단위 = 100미터, 모형이라 크게 세움) ── */
const post=(k,x,h,c='#6a4a30')=>k.add('cyl',c,x,0,0,.05,h,.05);
const MAP={
 house:{n:'집',c:[['rf','지붕','#7c3b2c'],['wl','벽','#e0d8c6']],b:(k,c)=>k.house(0,0,1.15,.78,.5,c.rf,c.wl,0,.32)},
 hall:{n:'기와집',b:k=>k.hall(0,0,1.5,.92,.88)},
 church:{n:'교회',c:[['rf','지붕','#5a3a2c'],['wl','벽','#ece4d2'],['cr','십자가','#f7f2e6']],b:(k,c)=>{k.add('box',c.wl,0,0,0,1.0,.72,1.7).add('gable',c.rf,0,.71,0,1.9,.5,1.24,Math.PI/2);for(const s of[1,-1])for(let i=0;i<3;i++)k.add('box','#3a4d59',s*.5,.22,-.5+i*.5,.03,.34,.2);k.add('box',c.wl,0,0,.98,.52,1.35,.5).add('cone',c.rf,0,1.35,.98,.78,.72,.78);k.add('box','#5b3b28',0,0,1.24,.26,.46,.03).add('box','#e8c48a',0,.72,1.24,.16,.26,.03);k.add('box',c.cr,0,2.02,.98,.05,.46,.05).add('box',c.cr,0,2.28,.98,.26,.05,.05)}},
 pavilion:{n:'정자',c:[['rf','지붕','#4a4d52'],['wd','기둥','#8a5a35']],b:(k,c)=>{k.add('cyl','#a39a88',0,0,0,1.5,.10,1.5).add('cyl','#a3805a',0,.22,0,1.3,.06,1.3);for(let i=0;i<6;i++)k.add('cyl',c.wd,sin(i*Math.PI/3)*.56,.05,cos(i*Math.PI/3)*.56,.07,.82,.07);k.add('cone',c.rf,0,.85,0,1.95,.55,1.95).add('sph',c.rf,0,1.42,0,.14,.16,.14)}},
 green:{n:'비닐 온실',b:k=>k.green(0,0,2.4,.85,0)},
 dolmen:{n:'고인돌',b:k=>k.dolmen(0,0,1.3,0)},
 tree:{n:'나무',c:[['lf','잎','#4c6331']],b:(k,c)=>k.tree(0,0,1.25,c.lf)},
 pine:{n:'소나무',b:k=>k.pine(0,0,1.5)},
 bloom:{n:'꽃나무',c:[['lf','꽃','#f0b9c4']],b:(k,c)=>{k.add('cyl','#5d4c3b',0,-.05,0,.14,.75,.14);for(let i=0;i<16;i++){const a=i*2.4,q=(i+.5)/16,r=.62*Math.sqrt(1-Math.pow(q*1.5-.6,2)*.9);k.add('ico',c.lf,sin(a)*r,.72+q*.75,cos(a)*r,.42,.34,.42,a,0,0,.34)}}},
 grove:{n:'작은 숲',c:[['lf','잎','#4c6331']],b:(k,c)=>{for(let i=0;i<9;i++){const a=i*2.4,r=.45*Math.sqrt(i)*1.05;k.tree(sin(a)*r,cos(a)*r,.9+(i*7%5)*.12,c.lf)}}},
 wall:{n:'돌담',b:k=>{for(let i=0;i<9;i++)for(let j=0;j<2;j++)k.add('low',['#8d8676','#9b9483','#7d776a'][(i+j)%3],-1.35+i*.33+(j%2)*.15,.10+j*.2,0,.40,.28,.32,i,0,0,.28)}},
 cross:{n:'십자가',c:[['cr','빛깔','#f4efe2']],b:(k,c)=>k.add('box','#a39a88',0,-.05,0,.5,.15,.5).add('box',c.cr,0,.1,0,.12,1.7,.12).add('box',c.cr,0,1.2,0,.82,.12,.12)},
 books:{n:'쌓은 책',b:(k,c,g)=>World.books(g,World.Kit,0,0,0,1.1)},
 sign:{n:'글씨판',t:'새 글씨판',c:[['bg','바탕','#f3ecdb'],['fg','글씨','#2d2118']],b:(k,c,g,t)=>{post(k,-.62,1.12);post(k,.62,1.12);const m=World.sign(t,1.5,.42,c.bg,c.fg);m.position.set(0,.92,.05);g.add(m)}}};

/* ── 관광지 안에 새로 세울 수 있는 것 (1단위 = 1미터) ── */
const wood=(kind,tint)=>({tr:kind,c:tint?[['lf','잎',tint]]:undefined});
const SEE={
 oak:{n:'참나무',...wood('oak','#8fa552')},maple:{n:'단풍나무',...wood('maple','#b53a1e')},pine:{n:'소나무',...wood('pine','#6f8a4a')},willow:{n:'버드나무',...wood('willow','#9aae58')},cam:{n:'동백나무',...wood('cam')},bamb:{n:'대나무',...wood('bamb','#8fae55')},shrub:{n:'떨기나무',...wood('shrub','#6d8a40')},
 house:{n:'집',c:[['rf','지붕','#8a4634'],['wall','벽','#e8dfcb']],b:(c,o,p)=>c.house(o.x,o.z,10,7,{rf:p.rf,wall:p.wall})},
 hall:{n:'기와집',c:[['col','기둥','#8a3d2c'],['wall','벽','#e2d3b2']],b:(c,o,p)=>c.hall(o.x,o.z,10.5,7,{col:p.col,wall:p.wall})},
 pavilion:{n:'정자',b:(c,o)=>SH.jeongja(c,o.x,o.z)},green:{n:'비닐 온실',b:(c,o)=>SH.greenhouse(c,o.x,o.z,7,26,0)},
 bench:{n:'긴 의자',b:(c,o)=>SH.bench(c,o.x,o.z,0)},board:{n:'안내판',t:'새 안내판',b:(c,o,p,t)=>c.board(t,o.x,o.z,0)},stone:{n:'비석',b:(c,o)=>c.stone(o.x,o.z,1.5,2.6,{cap:1})},
 lantern:{n:'석등',b:(c,o)=>c.lantern(o.x,o.z)},pagoda:{n:'석탑',b:(c,o)=>c.pagoda(o.x,o.z,5)},dolmen:{n:'고인돌',b:(c,o)=>c.dolmen(o.x,o.z,3,'탁자',.4)},rock:{n:'바위',b:(c,o)=>c.rock(o.x,o.z,1.8,1.7)}};
const NAMES={add:'조각',tree:'나무',pine:'소나무',house:'집',green:'비닐 온실',dolmen:'고인돌',hall:'기와집'};
const SETN={hakwon:'청보리밭 농가',munsusa:'문수사',ipap:'중산리 이팝나무',eupseong:'고창읍성',dolmen:'고인돌 유적',gosan:'고산 옛 산성'},ORDER=['church','mujang','haeri','pung','gosu','seongsong','daesan','seojeom'];

let d,TX,SHORT,scene,W;const box=new T.Group(),live=new Map,H=(x,z)=>World.H(x,z);
const seedOf=s=>{let h=7;for(const c of s)h=(h*31+c.charCodeAt(0))%2147483;return h+11},pal=(def,o)=>{const r={};for(const[k,,v]of def.c||[])r[k]=o.c&&o.c[k]||v;return r};
const free=g=>g.traverse(o=>{if(o.geometry&&!o.geometry.userData.keep)o.geometry.dispose();if(o.userData.sign&&o.material.map)o.material.map.dispose()});

/* ── 글 ── */
const org={};
function ref(path){const a=path.split('/'),K=['n','a','b','e','v','m','t','x','k'];let o,k;
 if(a[0]==='tx'){o=TX&&TX[+a[1]];k=a[2]}else if(a[0]==='lb'){o=SHORT;k=+a[1]}
 else if(a[0]==='site'){const s=SITES.find(q=>q.id===a[1]);if(!s)return;if(a.length===3){o=s;k=a[2]}else{const q=s.stops[+a[2]];if(!q)return;if(a[3]==='d'){o=q.d&&q.d[+a[4]];k=+a[5]}else if(a.length===5){o=q.t;k=+a[4]}else{o=q;k=a[3]}}}
 if(!o||typeof k==='string'&&!K.includes(k)||typeof o[k]!=='string')return;return[o,k]}
function texts(){for(const p in org){const r=ref(p);if(r)r[0][r[1]]=org[p]}for(const p in d.text)say(p,d.text[p])}
function say(p,v){const r=ref(p);if(!r)return;if(!(p in org))org[p]=r[0][r[1]];r[0][r[1]]=v}
const read=p=>{const r=ref(p);return r?r[0][r[1]]:undefined},was=p=>p in org?org[p]:read(p);

/* ── 본디 있던 모형 고치기 ── */
function keep(m){return m.userData.o||(m.userData.o=m.userData.r?{p:m.geometry.attributes.position.array.slice(),n:m.geometry.attributes.normal.array.slice(),c:m.geometry.attributes.color.array.slice()}:{q:m.position.clone(),r:m.rotation.y,s:m.scale.clone(),c:m.material.color.clone()})}
/* 조각의 발밑 가운데 자리와 크기 */
function foot(m,j){const u=m.userData;u.f=u.f||{};if(u.f[j])return u.f[j];const b=new T.Box3(),v=new T.Vector3();if(u.r){const P=keep(m).p,[,o,n]=u.r[j];for(let i=o;i<o+n;i++)b.expandByPoint(v.set(P[i*3],P[i*3+1],P[i*3+2]));b.translate(m.position)}else{const o=keep(m),g=m.geometry;g.boundingBox||g.computeBoundingBox();b.copy(g.boundingBox);const M=new T.Matrix4().compose(o.q,new T.Quaternion().setFromEuler(new T.Euler(0,o.r,0)),o.s);b.applyMatrix4(M)}
 return u.f[j]={b,x:(b.min.x+b.max.x)/2,y:b.min.y,z:(b.min.z+b.max.z)/2}}
function paint(m,i,e){const ps=e.p||{},u=m.userData;
 if(!u.r){const o=keep(m),q=ps[i+'/0']||{},c=q.c&&q.c['#ffffff'];m.visible=!q.h;m.position.copy(o.q).add(new T.Vector3(q.x||0,q.y||0,q.z||0));m.rotation.y=o.r+(q.r||0)*DEG;m.scale.copy(o.s).multiplyScalar(q.s||1);m.material.color.copy(o.c);if(c)m.material.color.multiply(lin(c)).multiplyScalar(2.2);
  if(u.sign){const s=u.sign,key=[q.t,q.bg,q.fg].join('|');if((u.key||'||')!==key){u.key=key;m.material.map.dispose();m.material.map=m.material.emissiveMap=World.signTex(q.t??s.t,s.w,s.h,q.bg||s.bg,q.fg||s.fg,s.q)}}return}
 const o=keep(m),A=m.geometry.attributes,P=A.position.array,N=A.normal.array,C=A.color.array;P.set(o.p);N.set(o.n);C.set(o.c);
 u.r.forEach(([,st,ct,sub],j)=>{const q=ps[i+'/'+j];
  if(e.c||q&&q.c)for(const[a,n,h]of sub){const to=q&&q.c&&q.c[h]||e.c&&e.c[h];if(!to)continue;const x=lin(h),y=lin(to),k=x.r>=x.g&&x.r>=x.b?0:x.g>=x.b?1:2,w=[x.r,x.g,x.b][k]||1;for(let v=a;v<a+n;v++){const t=o.c[v*3+k]/w;C[v*3]=y.r*t;C[v*3+1]=y.g*t;C[v*3+2]=y.b*t}}
  if(!q||!(q.x||q.y||q.z||q.r||q.s||q.h))return;const f=foot(m,j),fx=f.x-m.position.x,fy=f.y-m.position.y,fz=f.z-m.position.z,s=q.h?0:q.s||1,a=(q.r||0)*DEG,cs=cos(a),sn=sin(a);
  for(let v=st*3;v<(st+ct)*3;v+=3){const x=(o.p[v]-fx)*s,y=(o.p[v+1]-fy)*s,z=(o.p[v+2]-fz)*s;P[v]=fx+x*cs+z*sn+(q.x||0);P[v+1]=fy+y+(q.y||0);P[v+2]=fz-x*sn+z*cs+(q.z||0);const nx=o.n[v],nz=o.n[v+2];N[v]=nx*cs+nz*sn;N[v+2]=-nx*sn+nz*cs}});
 A.position.needsUpdate=A.normal.needsUpdate=A.color.needsUpdate=true;m.geometry.computeBoundingSphere();m.geometry.boundingBox=null}
function dress(k){const s=World.sets[k];if(!s)return;const e=d.set[k]||{},x=s.x+(e.x||0),z=s.z+(e.z||0);s.g.position.set(x,s.y+(e.y||0)+H(x,z)-H(s.x,s.z),z);s.g.rotation.y=(e.r||0)*DEG;s.g.scale.setScalar(e.s||1);s.g.visible=!e.h;
 const key=JSON.stringify([e.c,e.p]);if(key!==(s.key||'[null,null]')){s.key=key;s.in.children.forEach((m,i)=>paint(m,i,e))}}

/* ── 지도에 새로 세운 것 ── */
function build(o){const def=MAP[o.k],g=new T.Group(),k=new World.Kit();World.seed(seedOf(o.i));def.b(k,pal(def,o),g,o.t??def.t);if(k.p.length)g.add(k.mesh(0,0,0));g.userData.look=look(o);return g}
const look=o=>JSON.stringify([o.k,o.c,o.t]);
function stand(o){let g=live.get(o.i);if(g&&g.userData.look!==look(o)){box.remove(g);free(g);g=null}if(!g){g=build(o);live.set(o.i,g);box.add(g)}g.position.set(o.x,H(o.x,o.z)+(o.y||0),o.z);g.rotation.y=(o.r||0)*DEG;g.scale.setScalar(o.s||1);return g}
function items(){const ids=new Set(d.item.map(o=>o.i));live.forEach((g,i)=>{if(!ids.has(i)){box.remove(g);free(g);live.delete(i)}});d.item.forEach(stand)}
const key2=(x,z)=>x.toFixed(2)+','+z.toFixed(2);
function cut(){if(!W)return;const K=new Set(d.cut.map(q=>key2(q[0],q[1])));for(const w of W.woods){const n=K.size?w.l.filter(q=>K.has(key2(q[0],q[1]))).length:0;if(!n&&!w.n)continue;w.n=n;const A=w.im.instanceMatrix;w.o=w.o||A.array.slice();A.array.set(w.o);if(n)w.l.forEach((q,i)=>{if(K.has(key2(q[0],q[1])))for(let j=0;j<11;j++)A.array[i*16+j]=0});A.needsUpdate=true}}

/* ── 관광지 안에 새로 세운 것: 제자리에서 빚어 묶음에 담은 뒤 묶음을 옮기고 돌림 ── */
let now=null;
function raiseIn(c,o){const def=SEE[o.k],n=c.blk.length,p=pal(def,o),t=o.t??def.t,x=o.x,z=o.z,y=c.Y(x,z);VK.seed(seedOf(o.i));let r=1;const g=c.group(q=>{
  if(def.tr){const a=VK.treeGeo(def.tr,seedOf(o.i)%2,false),M=new T.Matrix4().setPosition(x,y-.05,z);for(const part of['t','l']){const mt=part==='t'?VK.mt('bark'):VK.leafMat(a.o.tex,.006),im=new T.InstancedMesh(a[part],mt,1);im.setMatrixAt(0,M);im.setColorAt(0,part==='t'||!p.lf?new T.Color(1,1,1):lin(p.lf));im.castShadow=true;im.receiveShadow=part==='t';if(part==='l')im.customDepthMaterial=mt.userData.depth;im.frustumCulled=false;q.root.add(im)}r=a.o.tr*1.25+.25}
  else def.b(q,{x,z},p,t)});
 if(!def.tr){const b=new T.Box3().setFromObject(g);r=max(.4,(b.max.x-b.min.x+b.max.z-b.min.z)/4*.86);if(o.k==='pavilion')r=0}c.blk.length=n;
 const out=new T.Group();g.position.set(-x,-y,-z);out.add(g);out.userData={look:look(o),r};if(r){out.userData.blk={x,z,r};c.blk.push(out.userData.blk)}return out}
function standIn(o){if(!now)return;const{c,g:M}=now;let g=M.get(o.i);const off=q=>{c.root.remove(q);free(q);const i=c.blk.indexOf(q.userData.blk);if(i>=0)c.blk.splice(i,1)};if(g&&g.userData.look!==look(o)){off(g);g=null}if(!g){g=raiseIn(c,o);M.set(o.i,g);c.root.add(g)}
 g.position.set(o.x,c.Y(o.x,o.z)+(o.y||0),o.z);g.rotation.y=(o.r||0)*DEG;g.scale.setScalar(o.s||1);if(g.userData.blk)Object.assign(g.userData.blk,{x:o.x,z:o.z,r:g.userData.r*(o.s||1)});return g}
function see(c,id){now={c,id,g:new Map};itemsIn()}
function itemsIn(){if(!now)return;const L=d.see[now.id]||[],ids=new Set(L.map(o=>o.i)),{c}=now;now.g.forEach((g,i)=>{if(ids.has(i))return;c.root.remove(g);free(g);const j=c.blk.indexOf(g.userData.blk);if(j>=0)c.blk.splice(j,1);now.g.delete(i)});for(const o of L)try{standIn(o)}catch(e){console.error(e)}}

/* ── 모두 얹기 ── */
function all(){Fix.angel=d.angel;texts();if(!W)return;for(const k in World.sets)dress(k);items();cut();if(window.Visit&&Visit.on)itemsIn()}
d=tidy(window.GE);
const Fix={angel:d.angel,eye:null,MAP,SEE,NAMES,SETN,ORDER,tidy,all,dress,stand,standIn,items,itemsIn,cut,say,read,was,foot,see,key2,box,live,
 get d(){return d},get now(){return now},load(o){d=tidy(o);all()},
 words(a,b){TX=a;SHORT=b;texts()},
 raise(w,sc){W=w;scene=sc;scene.add(box);try{all()}catch(e){console.error(e)}},
 name:k=>{const i=ORDER.indexOf(k);return i<0?SETN[k]||k:SHORT[i]}};
return Fix})();
/* 고치기 화면은 주소 끝에 ?edit 를 붙이거나, 고치기용으로 따로 낸 쪽에서만 열림 */
if(document.documentElement.hasAttribute('data-edit')||/[?&]edit\b/.test(location.search)){const l=document.createElement('link'),s=document.createElement('script');l.rel='stylesheet';l.href='editor.css';s.src='editor.js';document.head.append(l);document.body.append(s)}
