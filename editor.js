'use strict';
/* 고치기 화면: 모형을 눌러 고르고, 끌어 옮기고, 빛깔과 글을 바꿈. 고친 내용은 Fix가 화면에 얹고 저절로 저장됨 */
(()=>{
const T=THREE,$=q=>document.querySelector(q),{sin,cos,min,max,abs,hypot,exp,PI}=Math,clamp=(v,a,b)=>min(b,max(a,v)),F=Fix,KEY='gochang-angel:fix';
const el=(t,p={},...kids)=>{const e=document.createElement(t);for(const k in p){if(k==='on')for(const n in p.on)e.addEventListener(n,p.on[n]);else if(k==='cls')e.className=p.cls;else if(k in e&&k!=='list')e[k]=p[k];else e.setAttribute(k,p[k])}e.append(...kids.filter(q=>q!=null&&q!==false));return e};
const btn=(t,f,p={})=>el('button',{type:'button',textContent:t,on:{click:f},...p}),inV=()=>Visit.on&&!!F.now;
let sel=null,tool='turn',ready=false,shown='',eye={x:0,z:0,h:1.5,yaw:.3,pitch:.62,d:30,hide:true,up:.16};

/* ── 틀 ── */
const undo=btn('되돌리기',()=>step(back,fore),{id:'edU',disabled:true}),redo=btn('다시',()=>step(fore,back),{id:'edR',disabled:true,title:'되돌린 것을 다시 함'});
const foldB=btn('접기',()=>{const s=panel.classList.toggle('shut');foldB.textContent=s?'펴기':'접기';foldB.setAttribute('aria-expanded',!s)},{id:'edFold','aria-expanded':'true'});
const state=el('div',{id:'edS',role:'status'},'저장해 둔 것을 찾는 중입니다'),body=el('div',{id:'edB'}),panel=el('aside',{id:'ed','aria-label':'고치기'},el('div',{id:'edH'},el('b',{},'고치기'),undo,redo,foldB),state,body);
const turnB=btn('돌려 보기',()=>setTool('turn'),{'data-m':1}),pushB=btn('밀어 보기',()=>setTool('push'),{'data-m':1}),veilA=h=>{eye.hide=h;hideB.textContent=h?'천사 보이기':'천사 감추기'},hideB=btn('천사 보이기',()=>veilA(!eye.hide),{'data-m':1});
const tools=el('div',{id:'edV'},turnB,pushB,btn('가까이',()=>{eye.d=clamp(eye.d*.72,5,420)},{'data-m':1}),btn('멀리',()=>{eye.d=clamp(eye.d*1.4,5,420)},{'data-m':1}),hideB,btn('미리 보기',()=>mode(false),{title:'찾아오는 이가 보는 모습으로 봄'}));
const backB=btn('고치기로 돌아가기',()=>mode(true),{id:'edBack'}),toastE=el('div',{id:'edT',role:'status'});document.body.append(panel,tools,backB,toastE);
let tt=0;const toast=t=>{toastE.textContent=t;toastE.classList.add('on');clearTimeout(tt);tt=setTimeout(()=>toastE.classList.remove('on'),2600)};
const setTool=t=>{tool=t;turnB.setAttribute('aria-pressed',t==='turn');pushB.setAttribute('aria-pressed',t==='push')};setTool('turn');
function mode(on){document.body.classList.toggle('ed',on);document.body.classList.toggle('edp',!on);F.eye=on?eye:null;__walk.sky(on?2:0);if(!on)pickOut();if(Visit.on)Visit.t.setRun(false);draw()}

/* ── 저장: 이 기기에 먼저 적고, 보관소가 있으면 보관소에도 적음 ── */
let db=null,dbOk=false,busy=false,again=false,timer=0,edited=false;
const local={get(){try{const o=JSON.parse(localStorage.getItem(KEY));return o&&typeof o.body==='string'?o:null}catch(e){return null}},set(o){try{localStorage.setItem(KEY,JSON.stringify(o));return true}catch(e){return false}}};
const note=(t,c='')=>{state.textContent=t;state.className=c},within=(p,ms)=>Promise.race([p,new Promise((_,r)=>setTimeout(()=>r(new Error('늦음')),ms))]);
async function fetchSaved(){const mine=local.get();let data=mine&&mine.body,send=null,msg=['고친 내용은 이 기기에 저장됩니다',''];
 if(window.claude&&claude.use){try{db=await within(claude.use('db'),12000);if(db){const s=await within(db.doc('fix/now').get(),12000);/* 끊긴 동안 이 기기에만 적힌 것이 더 새로우면 그것을 쓰고, 보관소의 것은 따로 남겨 둔 뒤 올림 */
  const r=s.exists?s.data():null;if(r&&!(mine&&!mine.sent&&mine.at>r.at))data=r.body;else if(mine&&!mine.sent)send={old:r};if(!s.exists&&s.metadata&&s.metadata.fromCache)throw new Error('연결되지 않음');dbOk=true;msg=['고치면 저절로 저장됩니다','ok']}}catch(e){console.error(e);db=null;msg=['보관소에 닿지 못해 이 기기에만 저장됩니다','no']}}
 let out=null;if(data)try{out=JSON.parse(data)}catch(e){console.error(e)}return{out,msg,send}}
const save=()=>{edited=true;clearTimeout(timer);note('저장하는 중입니다');timer=setTimeout(write,700)};
async function write(){const o={at:Date.now(),body:JSON.stringify(F.d),sent:false},kept=local.set(o);if(!dbOk){kept?note('이 기기에 저장되었습니다','ok'):note('저장하지 못했습니다. 아래에서 고친 내용을 글로 복사해 두십시오','no');return}if(busy){again=true;return}busy=true;
 try{await within(db.doc('fix/now').set({at:o.at,body:o.body}),15000);const m=local.get();if(m&&m.at===o.at)local.set({...o,sent:true});if(!again)note('저장되었습니다','ok')}catch(e){console.error(e);note(kept?'보관소에 닿지 못해 이 기기에만 저장되었습니다':'저장하지 못했습니다. 아래에서 고친 내용을 글로 복사해 두십시오','no')}
 busy=false;if(again){again=false;write()}}

/* ── 되돌리기 ── */
const back=[],fore=[];let last='',lastT=0;
const mark0=key=>{const n=Date.now();if(key&&key===last&&n-lastT<1200){lastT=n;return}last=key||'';lastT=n;back.push(JSON.stringify(F.d));if(back.length>120)back.shift();fore.length=0;undo.disabled=false;redo.disabled=true};
function step(a,b){if(!a.length)return;b.push(JSON.stringify(F.d));F.load(JSON.parse(a.pop()));last='';undo.disabled=!back.length;redo.disabled=!fore.length;words();if(sel&&!alive())sel=null;ring();draw();save()}
const words=()=>{__walk.names();if(Visit.on){Visit.t.card(true)}};

/* ── 고른 것 ── */
const listIn=()=>F.d.see[F.now.id]||(F.d.see[F.now.id]=[]),thing=()=>sel&&(sel.type==='item'?F.d.item.find(o=>o.i===sel.i):sel.type==='see'?(F.d.see[F.now.id]||[]).find(o=>o.i===sel.i):null),alive=()=>sel.type==='set'||sel.type==='tree'||!!thing();
const rec=make=>{if(sel.type!=='set')return thing();const S=F.d.set;let e=S[sel.k];if(!e){if(!make)return{};e=S[sel.k]={}}if(!sel.part)return e;const p=e.p||(make?e.p={}:{});return p[sel.part]||(make?p[sel.part]={}:{})};
const prune=()=>{if(sel.type!=='set')return;const S=F.d.set,e=S[sel.k];if(!e)return;const lean=o=>{for(const k of['x','y','z','r','h'])if(!o[k])delete o[k];if(o.s===1)delete o.s;for(const k of['c','p'])if(o[k]&&!Object.keys(o[k]).length)delete o[k]};if(e.p)for(const k in e.p){lean(e.p[k]);if(!Object.keys(e.p[k]).length)delete e.p[k]}lean(e);if(!Object.keys(e).length)delete S[sel.k]};
const lay=()=>{if(sel.type==='set')F.dress(sel.k);else if(sel.type==='item')F.stand(thing());else if(sel.type==='see')F.standIn(thing());ring()};
/* 고침 한 번: 되돌릴 자리를 남기고, 바꾸고, 얹고, 저장함 */
const change=(key,f)=>{mark0(key&&key+JSON.stringify(sel));f(rec(true));prune();lay();save()};
const mesh=()=>World.sets[sel.k].in.children[+sel.part.split('/')[0]],partJ=()=>+sel.part.split('/')[1];
const title=()=>{if(sel.type==='set'){if(!sel.part)return F.name(sel.k);const m=mesh(),n=m.userData.r?F.NAMES[m.userData.r[partJ()][0]]:m.userData.sign?'간판':'벽';return F.name(sel.k)+'의 '+n}return(sel.type==='item'?F.MAP:F.SEE)[thing().k].n};

/* 고른 것을 두르는 빛 테두리 */
const line=new T.LineSegments(new T.EdgesGeometry(new T.BoxGeometry(1,1,1)),new T.LineBasicMaterial({color:new T.Color(1.2,4,2.6),depthTest:false,transparent:true,fog:false}));line.renderOrder=20;line.raycast=()=>{};line.frustumCulled=false;
function ring(){line.removeFromParent();if(!sel)return;let g,b,q={};
 if(sel.type==='tree'){g=__walk.st.scene;const[x,z]=sel.at;b=new T.Box3(new T.Vector3(x-.5,World.H(x,z),z-.5),new T.Vector3(x+.5,World.H(x,z)+1.1,z+.5));line.rotation.y=0;b.getCenter(line.position);b.getSize(line.scale);g.add(line);return}
 if(sel.type==='set'){const s=World.sets[sel.k];g=s.g;if(sel.part){const f=F.foot(mesh(),partJ());b=f.b.clone().translate(new T.Vector3(-s.x,-s.y,-s.z));q=rec()}else{b=new T.Box3();s.in.children.forEach((m,i)=>{if(!m.visible)return;(m.userData.r||[0]).forEach((r,j)=>{const e=((F.d.set[sel.k]||{}).p||{})[i+'/'+j];if(!(e&&e.h))b.union(F.foot(m,j).b)})});b.translate(new T.Vector3(-s.x,-s.y,-s.z))}}
 else{g=sel.type==='item'?F.live.get(sel.i):F.now.g.get(sel.i);if(!g)return;const p=g.position.clone(),r=g.rotation.y,s=g.scale.x;g.position.set(0,0,0);g.rotation.y=0;g.scale.setScalar(1);g.updateMatrixWorld(true);b=new T.Box3();g.traverse(o=>{if(o.isMesh){o.geometry.boundingBox||o.geometry.computeBoundingBox();const c=o.geometry.boundingBox.clone(),M=o.matrixWorld.clone();if(o.isInstancedMesh){const N=new T.Matrix4();o.getMatrixAt(0,N);M.multiply(N)}b.union(c.applyMatrix4(M))}});g.position.copy(p);g.rotation.y=r;g.scale.setScalar(s);g.updateMatrixWorld(true)}
 if(b.isEmpty())return;const c=b.getCenter(new T.Vector3()),z=b.getSize(new T.Vector3()),k=q.s||1;line.position.set(c.x+(q.x||0),b.min.y+(q.y||0)+z.y*k/2,c.z+(q.z||0));line.scale.copy(z).multiplyScalar(k*1.02).addScalar(.02);line.rotation.y=(q.r||0)*PI/180;g.add(line)}
const pickOut=()=>{sel=null;ring();draw()},choose=s=>{sel=s;last='';panel.classList.remove('shut');foldB.textContent='접기';ring();draw()};

/* ── 가리킨 곳 찾기 ── */
const cv=__stage(),rc=new T.Raycaster(),nd=new T.Vector2(),cam=()=>inV()?Visit.t.V.cam:__walk.st.cam;function __stage(){return $('#stage')}
const aim=(X,Y)=>{const r=cv.getBoundingClientRect();nd.set((X-r.left)/r.width*2-1,1-(Y-r.top)/r.height*2);cam().updateMatrixWorld();rc.setFromCamera(nd,cam())};
function ground(X,Y){aim(X,Y);const o=rc.ray.origin,d=rc.ray.direction,h=inV()?(x,z)=>F.now.c.Y(x,z):World.H,far=inV()?400:1300;let s=0;for(let i=0;i<900&&s<far;i++){const x=o.x+d.x*s,z=o.z+d.z*s,g=o.y+d.y*s-h(x,z);if(g<.01)return new T.Vector3(x,h(x,z),z);if(d.y>=0&&g>120)break;s+=max(.03,g*.42)}return null}
function pick(X,Y){aim(X,Y);let best=null,far=1e9;const test=(g,f)=>{if(!g.visible)return;const h=rc.intersectObject(g,true).find(q=>q.object.visible);if(h&&h.distance<far){far=h.distance;best=f(h)}};
 if(inV()){F.now.g.forEach((g,i)=>test(g,()=>({type:'see',i})));return best}
 F.live.forEach((g,i)=>test(g,()=>({type:'item',i})));
 for(const k in World.sets){const s=World.sets[k];test(s.g,h=>{const i=s.in.children.indexOf(h.object),r=h.object.userData.r,v=h.faceIndex*3;return{type:'set',k,part:null,hit:i+'/'+(r?max(0,r.findIndex(q=>v>=q[1]&&v<q[1]+q[2])):0)}})}
 /* 숲의 나무 */
 const o=rc.ray.origin,d=rc.ray.direction,gone=new Set(F.d.cut.map(q=>F.key2(q[0],q[1]))),g=ground(X,Y),lim=min(far,g?g.distanceTo(o)+.8:1e9);let t0=lim;for(const w of __walk.W.woods){if(!w.im.visible)continue;for(const q of w.l){const x=q[0]-o.x,y=World.H(q[0],q[1])+.35-o.y,z=q[1]-o.z,t=x*d.x+y*d.y+z*d.z;if(t<0||t>=t0)continue;if(hypot(x-d.x*t,y-d.y*t,z-d.z*t)<.42&&!gone.has(F.key2(q[0],q[1]))){t0=t;best={type:'tree',at:q}}}}
 return best}
const same=(a,b)=>a&&b&&a.type===b.type&&(a.type==='set'?a.k===b.k&&(!a.part||a.part===b.hit):a.type==='tree'?a.at===b.at:a.i===b.i);

/* ── 손짓: 고른 것 위에서 끌면 옮기고, 빈 곳에서 끌면 둘러봄 ── */
const P=new Map;let drag=null,moved=0,pin=0,mid=null,tapT=0,hold=false;
const slide=(dx,dy)=>{const k=eye.d*.77/cv.clientHeight,f=1/max(.35,sin(eye.pitch));eye.x=clamp(eye.x-(cos(eye.yaw)*dx+sin(eye.yaw)*dy*f)*k,-170,190);eye.z=clamp(eye.z-(-sin(eye.yaw)*dx+cos(eye.yaw)*dy*f)*k,-165,165)};
const spotOf=p=>{if(sel.type==='set'&&sel.part)return World.sets[sel.k].g.worldToLocal(p.clone());return p};
cv.addEventListener('pointerdown',e=>{if(!F.eye||!ready)return;const h=P.size?null:pick(e.clientX,e.clientY),mine=h&&same(sel,h)&&h.type!=='tree';
 if(inV()&&!h)return;/* 관광지 안에서 빈 곳은 본디 손짓에 맡김 */
 e.stopPropagation();document.activeElement&&document.activeElement.blur&&document.activeElement.blur();P.set(e.pointerId,[e.clientX,e.clientY]);try{cv.setPointerCapture(e.pointerId)}catch(_){}moved=0;pin=0;mid=null;hold=true;
 if(P.size===1){drag=null;if(mine&&e.button===0){const g=ground(e.clientX,e.clientY);if(g){const r=rec();drag={p:spotOf(g),x:r.x||0,z:r.z||0,on:false}}}cv._h=h}else drag=null},true);
cv.addEventListener('pointermove',e=>{const o=P.get(e.pointerId);if(!o)return;e.stopPropagation();const dx=e.clientX-o[0],dy=e.clientY-o[1];moved+=abs(dx)+abs(dy);P.set(e.pointerId,[e.clientX,e.clientY]);
 if(P.size===1){if(drag){if(moved<6)return;const g=ground(e.clientX,e.clientY);if(!g)return;const q=spotOf(g),R=inV()?F.now.c.R-6:1e4;if(!drag.on){drag.on=true;mark0()}const r=rec(true);r.x=clamp(drag.x+q.x-drag.p.x,-R,R);r.z=clamp(drag.z+q.z-drag.p.z,-R,R);prune();lay()}
  else if(!inV()){if(tool==='push'||e.buttons===2||e.shiftKey)slide(dx,dy);else{eye.yaw-=dx*.0052;eye.pitch=clamp(eye.pitch+dy*.0036,.05,1.5)}}}
 else if(P.size===2&&!inV()){const[a,b]=[...P.values()],d=hypot(a[0]-b[0],a[1]-b[1]),m=[(a[0]+b[0])/2,(a[1]+b[1])/2];if(pin)eye.d=clamp(eye.d*pin/d,5,420);if(mid)slide(m[0]-mid[0],m[1]-mid[1]);pin=d;mid=m}},true);
for(const n of['pointerup','pointercancel'])cv.addEventListener(n,e=>{if(!P.delete(e.pointerId))return;e.stopPropagation();pin=0;mid=null;if(P.size)return;const was=drag;drag=null;if(was&&was.on){save();draw();return}if(n==='pointercancel'||moved>8)return;
  const h=cv._h,t=Date.now();if(!inV()&&t-tapT<330){const g=ground(e.clientX,e.clientY);if(g){eye.x=clamp(g.x,-170,190);eye.z=clamp(g.z,-165,165)}}tapT=t;if(!h){if(sel)pickOut();return}if(same(sel,h))return;if(sel&&sel.type==='set'&&sel.part&&h.type==='set'&&h.k===sel.k)choose({type:'set',k:h.k,part:h.hit,hit:h.hit});else choose(h)},true);
cv.addEventListener('contextmenu',e=>F.eye&&e.preventDefault());cv.addEventListener('wheel',e=>{if(!F.eye||inV())return;e.stopPropagation();e.preventDefault();eye.d=clamp(eye.d*exp(e.deltaY*.0011),5,420)},{capture:true,passive:false});
addEventListener('keydown',e=>{if(!F.eye||e.target.closest('input,textarea')||document.querySelector('dialog[open]'))return;const k=e.key,z=k.toLowerCase();if((e.ctrlKey||e.metaKey)&&(z==='z'||z==='y'||z==='ㅋ')){e.preventDefault();e.stopPropagation();z==='y'||e.shiftKey?step(fore,back):step(back,fore);return}
 if(!sel||sel.type==='tree'||e.ctrlKey||e.metaKey||e.altKey)return;const m={ArrowUp:[0,-1],ArrowDown:[0,1],ArrowLeft:[-1,0],ArrowRight:[1,0]}[k];if(m){nudge(m[0],0,m[1]);draw()}else if(k==='Delete'||k==='Backspace')wipe();else if(k==='Escape')pickOut();else return;e.preventDefault();e.stopPropagation()},true);

/* ── 고치는 일 ── */
const nudge=(x,y,z)=>{const s=inV()?.5:.2;change('자리',r=>{r.x=+((r.x||0)+x*s).toFixed(3);r.z=+((r.z||0)+z*s).toFixed(3);r.y=+((r.y||0)+y*s*.5).toFixed(3)})};
function wipe(){if(sel.type==='set'){change('',r=>{r.h=1});toast('지웠습니다. 고친 목록에서 다시 세울 수 있습니다')}else{mark0();const L=sel.type==='item'?F.d.item:F.d.see[F.now.id];L.splice(L.findIndex(o=>o.i===sel.i),1);if(sel.type==='see'&&!L.length)delete F.d.see[F.now.id];const t=sel.type;line.removeFromParent();sel=null;t==='item'?F.items():F.itemsIn();save();toast('지웠습니다. 되돌리기를 누르면 다시 나타납니다')}if(sel)sel=null;ring();draw()}
const id=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,5);
function plant(k){const v=inV(),r=cv.getBoundingClientRect(),small=innerWidth<900;let g=ground(r.left+r.width*(small?.5:.42),r.top+r.height*(v?.62:small?.34:.5));if(v){const m=Visit.t.me,w=m.yaw,d=g?hypot(g.x-m.x,g.z-m.z):99,big=['house','hall','green'].includes(k);if(Visit.t.st.mode!=='model'&&(d>28||d<(big?15:5)))g=new T.Vector3(m.x+sin(w)*(big?19:9),0,m.z-cos(w)*(big?19:9));const R=F.now.c.R-8;g=g||new T.Vector3;g.x=clamp(g.x,-R,R);g.z=clamp(g.z,-R,R)}else g=g||new T.Vector3(eye.x,0,eye.z);
 mark0();const o={i:id(),k,x:+g.x.toFixed(3),z:+g.z.toFixed(3)};if(v){const m=Visit.t.me;o.r=Math.round(Math.atan2(m.x-o.x,m.z-o.z)*180/PI);listIn().push(o);F.standIn(o)}else{o.r=Math.round(eye.yaw*180/PI)%360;F.d.item.push(o);F.stand(o)}choose({type:v?'see':'item',i:o.i});save();toast('세웠습니다. 끌어서 자리를 잡으십시오')}
function twin(){const o=thing();mark0();const n=JSON.parse(JSON.stringify(o));n.i=id();n.x+=inV()?3:.9;n.z+=inV()?1:.3;(sel.type==='item'?F.d.item:listIn()).push(n);sel.type==='item'?F.stand(n):F.standIn(n);choose({type:sel.type,i:n.i});save()}
const goSee=(x,z,d=22)=>{eye.x=clamp(x,-170,190);eye.z=clamp(z,-165,165);eye.d=min(eye.d,d)};
function fell(r){mark0();const[x,z]=sel.at,have=new Set(F.d.cut.map(q=>F.key2(q[0],q[1])));let n=0;for(const w of __walk.W.woods)for(const q of w.l)if((r?hypot(q[0]-x,q[1]-z)<r:q===sel.at)&&!have.has(F.key2(q[0],q[1]))){F.d.cut.push([+q[0].toFixed(2),+q[1].toFixed(2)]);n++}F.cut();pickOut();save();toast(n+'그루를 지웠습니다')}

/* ── 고치기 판 ── */
const pad=()=>{const b=(t,c,x,y,z,a)=>{let q=0,w=0;const go=()=>nudge(x,y,z),stop=()=>{clearTimeout(w);clearInterval(q)};return el('button',{type:'button',cls:c,textContent:t,'aria-label':a,on:{pointerdown:()=>{go();w=setTimeout(()=>{q=setInterval(go,80)},380)},pointerup:stop,pointerleave:stop,pointercancel:stop,click:e=>{if(!e.detail)go()}}})};return el('div',{cls:'edPad'},b('북','n',0,0,-1,'북쪽으로'),b('서','w',-1,0,0,'서쪽으로'),b('남','s',0,0,1,'남쪽으로'),b('동','e',1,0,0,'동쪽으로'),b('높이','u',0,1,0,'높이기'),b('낮게','d',0,-1,0,'낮추기'))};
const range=(t,id,v,a,b,s,show,f)=>{const o=el('output',{},show(v)),i=el('input',{type:'range',id,min:a,max:b,step:s,value:v,on:{input:()=>{o.textContent=show(+i.value);f(+i.value)}}});return el('label',{htmlFor:id},o,t,i)};
const field=(t,id,v,f,long)=>{const i=el(long?'textarea':'input',{id,value:v??'',maxLength:long?2000:80,on:{input:()=>f(i.value)}});if(long)i.rows=min(8,max(2,Math.ceil((v||'').length/20)));else i.type='text';return el('label',{htmlFor:id},t,i)};
const paint=(t,id,v,f)=>el('label',{htmlFor:id},el('input',{type:'color',id,value:v,'aria-label':t,on:{input:e=>f(e.target.value)}}),t.startsWith('빛깔')?'':t);
/* 글 칸: 비우지 않은 채 원래대로 되돌리면 기록에서도 지움 */
const word=(t,path,long)=>{const v=F.read(path);if(v===undefined)return null;return field(t,'w-'+path.replace(/\//g,'-'),v,x=>{mark0('글'+path);if(x===F.was(path))delete F.d.text[path];else F.d.text[path]=x;F.say(path,x);words();save()},long)};
const setC=(h,v)=>change('빛깔'+h,r=>{r.c=r.c||{};if(v===h)delete r.c[h];else r.c[h]=v});
/* 이 모형에 쓰인 빛깔: 넓게 보이는 것부터 */
function hues(){const n=new Map,area=(m,a,c)=>{const P=(m.userData.o||{}).p||m.geometry.attributes.position.array;let s=0;for(let i=a*3;i<(a+c)*3;i+=9){const x=P[i+3]-P[i],y=P[i+4]-P[i+1],z=P[i+5]-P[i+2],u=P[i+6]-P[i],v=P[i+7]-P[i+1],w=P[i+8]-P[i+2];s+=hypot(y*w-z*v,z*u-x*w,x*v-y*u)}return s},add=(m,q)=>q.forEach(([a,c,h])=>n.set(h,(n.get(h)||0)+area(m,a,c)));if(sel.part){const m=mesh();if(!m.userData.r)return m.userData.sign?[]:[['#ffffff','#b5866c']];add(m,m.userData.r[partJ()][3])}else World.sets[sel.k].in.children.forEach(m=>(m.userData.r||[]).forEach(r=>add(m,r[3])));return[...n].filter(q=>/^#[0-9a-f]{6}$/i.test(q[0])).sort((a,b)=>b[1]-a[1]).slice(0,sel.part?8:12).map(q=>[q[0],q[0]])}
const signs=()=>{const s=World.sets[sel.k],e=(F.d.set[sel.k]||{}).p||{};return s.in.children.map((m,i)=>[m,i+'/0']).filter(q=>q[0].userData.sign).map(([m,k],j)=>field(j?'간판 글 '+(j+1):'간판 글','sg-'+j,(e[k]||{}).t??m.userData.sign.t,v=>{mark0('간판'+k);const S=F.d.set,o=S[sel.k]||(S[sel.k]={}),p=o.p||(o.p={}),r=p[k]||(p[k]={});if(v===m.userData.sign.t)delete r.t;else r.t=v;prune();F.dress(sel.k);save()}))};
const SITE={church:'church',mujang:'mujang',haeri:'haeri',pung:'pung',gosu:'munsusa',seongsong:'samtae',daesan:'ipap',seojeom:'seojeom',hakwon:'hakwon',munsusa:'munsusa',ipap:'ipap',eupseong:'eupseong',dolmen:'dolmen'};
const enter=k=>{const s=SITES.find(q=>q.id===k);sel=null;ring();__walk.visit(k);toast((s?s.n:'')+' 안으로 들어갑니다')};

function draw(){if(!ready)return;const k=document.activeElement&&document.activeElement.id,top=body.scrollTop,same0=shown===JSON.stringify(sel);shown=JSON.stringify(sel);body.replaceChildren(...(sel?drawSel():drawAll()).filter(Boolean));body.scrollTop=same0?top:0;if(k&&body.contains(document.getElementById(k)))document.getElementById(k).focus({preventScroll:true})}
function drawSel(){
 if(sel.type==='tree')return[el('h2',{},'숲의 나무'),el('p',{},'길가에 저절로 심긴 나무입니다. 지우고 그 자리에 다른 것을 세울 수 있습니다.'),el('div',{cls:'edW'},btn('이 나무 지우기',()=>fell(0),{cls:'del'}),btn('둘레 삼백 미터 나무 지우기',()=>fell(3),{cls:'del'}),btn('고르기 풀기',pickOut))];
 const r=rec(),set=sel.type==='set',o=set?null:thing(),def=o&&(sel.type==='item'?F.MAP:F.SEE)[o.k],L=[el('h2',{},title())];
 if(set)L.push(el('div',{cls:'edW'},btn('묶음 전체',()=>choose({...sel,part:null}),{'aria-pressed':!sel.part}),btn('누른 조각만',()=>choose({...sel,part:sel.hit||'0/0'}),{'aria-pressed':!!sel.part})));
 L.push(el('p',{},set&&sel.part?'이 묶음의 다른 조각을 누르면 그 조각으로 바뀝니다.':'화면에서 끌어 옮기거나 아래 단추로 조금씩 옮깁니다.'),el('h3',{},'자리'),pad());
 L.push(range('돌리기','ed-r',r.r||0,-180,180,5,v=>v+'도',v=>change('돌리기',q=>{q.r=v})),range('크기','ed-s',r.s||1,.3,3,.05,v=>Math.round(v*100)+'%',v=>change('크기',q=>{q.s=v})));
 if(def&&def.t!==undefined)L.push(field('글','ed-t',o.t??def.t,v=>change('글',q=>{q.t=v})));
 if(set&&sel.part&&mesh().userData.sign){const s=mesh().userData.sign;L.push(field('간판 글','ed-t',r.t??s.t,v=>change('글',q=>{if(v===s.t)delete q.t;else q.t=v})),el('h3',{},'빛깔'),el('div',{cls:'edC'},paint('바탕','ed-bg',r.bg||s.bg,v=>change('바탕',q=>{q.bg=v})),paint('글씨','ed-fg',r.fg||s.fg,v=>change('글씨',q=>{q.fg=v}))))}
 const C=set?hues().map(([h,v],i)=>paint('빛깔 '+(i+1),'ed-c'+i,r.c&&r.c[h]||v,x=>setC(h,x))):(def.c||[]).map(([k,n,v])=>paint(n,'ed-c-'+k,o.c&&o.c[k]||v,x=>change('빛깔'+k,q=>{q.c={...q.c,[k]:x}})));
 if(C.length)L.push(el('h3',{},'빛깔'),el('div',{cls:'edC'},...C));
 if(set&&!sel.part){const i=F.ORDER.indexOf(sel.k),sid=SITE[sel.k];L.push(...signs());
  if(i>=0){const t='tx/'+i+'/';L.push(el('h3',{},'설명 글'),word('지도 이름표','lb/'+i),word('이름',t+'n'),word('주소',t+'a'),word('설명',t+'b',1),word('천사의 글',t+'e',1),word('성경 자리',t+'v'));if(i===0)L.push(el('details',{},el('summary',{},'한 바퀴 돌고 돌아왔을 때의 글'),word('이름','tx/8/n'),word('설명','tx/8/b',1),word('천사의 글','tx/8/e',1),word('성경 자리','tx/8/v')))}
  else if(sid)L.push(el('h3',{},'글'),word('이름','site/'+sid+'/n'));
  if(sid)L.push(el('div',{cls:'edW'},btn((SITES.find(q=>q.id===sid)||{}).n+' 안으로 들어가 고치기',()=>enter(sid))))}
 L.push(el('div',{cls:'edW'},!set&&btn('하나 더',twin),btn('처음으로',()=>{if(set)change('',q=>{for(const k in q)if(sel.part||k!=='p')delete q[k]});else change('',q=>{for(const k of['r','s','y','c','t'])delete q[k]});draw()},{title:'옮긴 자리와 빛깔을 원래대로'}),btn('지우기',wipe,{cls:'del'}),btn('고르기 풀기',pickOut)));return L}
function drawAll(){const v=inV(),L=[],D=F.d;
 L.push(el('p',{},v?'이미 있던 건물은 옮길 수 없지만, 새로 세우고 글을 고칠 수 있습니다. 세운 것을 누르면 다시 고칩니다.':'고칠 것을 화면에서 누르십시오. 다른 고장으로 가려면 맨 아래 이름을 누르십시오.'));
 L.push(el('h3',{},'새로 세우기'),el('div',{cls:'edG'},...Object.entries(v?F.SEE:F.MAP).map(([k,d])=>btn(d.n,()=>plant(k),{id:'new-'+k}))));
 if(v){const s=Visit.t.S,i=Visit.t.st.at,p='site/'+s.id+'/',q=s.stops[i],t=Array.isArray(q.t)?p+i+'/t/'+Visit.season:p+i+'/t';L.push(el('h3',{},'지금 선 자리의 글'),word('자리 이름',p+i+'/n'),word('설명',t,1));(q.d||[]).forEach((d,j)=>L.push(word('눈여겨볼 것 '+(j+1),p+i+'/d/'+j+'/0'),word('그 설명',p+i+'/d/'+j+'/1',1)));L.push(el('details',{},el('summary',{},'이 관광지의 이름과 주소'),word('이름',p+'n'),word('지도 이름표',p+'m'),word('주소',p+'a'),word('목록에 보이는 한 줄',p+'k'),word('덧붙이는 말',p+'x',1)),el('div',{cls:'edW'},btn('지도로 나가기',()=>$('#vOut').click())))}
 else L.push(el('div',{cls:'edW'},btn('관광지 안으로 들어가 고치기',()=>$('#tours').click())));
 L.push(el('h3',{},'천사'),range('천사의 크기','ed-angel',D.angel,.3,2,.05,v=>Math.round(v*100)+'%',x=>{mark0('천사');if(eye.hide)veilA(false);D.angel=F.angel=x;save()}));
 const rows=[];if(!v){for(const k in D.set){const e=D.set[k],n=Object.values(e.p||{}).filter(q=>q.h).length;rows.push(el('div',{cls:'edL'},el('span',{},F.name(k)+(e.h?' (지움)':n?` (조각 ${n}개 지움)`:'')),(e.h||n)&&btn('다시 세우기',()=>{mark0();delete e.h;for(const j in e.p||{})delete e.p[j].h;F.dress(k);save();draw()}),btn('찾아가기',()=>{const s=World.sets[k];goSee(s.x+(e.x||0),s.z+(e.z||0));if(!e.h)choose({type:'set',k,part:null,hit:'0/0'})})))}for(const o of D.item)rows.push(el('div',{cls:'edL'},el('span',{},'새 '+F.MAP[o.k].n+(o.t?' · '+o.t:'')),btn('찾아가기',()=>{goSee(o.x,o.z);choose({type:'item',i:o.i})})));if(D.cut.length)rows.push(el('div',{cls:'edL'},el('span',{},`지운 숲 나무 ${D.cut.length}그루`),btn('다시 심기',()=>{mark0();D.cut.length=0;F.cut();save();draw()})));for(const k in D.see)rows.push(el('div',{cls:'edL'},el('span',{},((SITES.find(q=>q.id===k)||{}).n||k)+` 안에 ${D.see[k].length}개`),btn('들어가기',()=>enter(k))))}
 else for(const o of D.see[F.now.id]||[])rows.push(el('div',{cls:'edL'},el('span',{},'새 '+F.SEE[o.k].n+(o.t?' · '+o.t:'')),btn('고르기',()=>choose({type:'see',i:o.i}))));
 const n=Object.keys(D.text).length;if(n)rows.push(el('div',{cls:'edL'},el('span',{},`고친 글 ${n}곳`),btn('원래 글로',()=>{mark0();D.text={};F.all();words();save();draw()})));
 L.push(el('h3',{},'고친 목록'),...(rows.length?rows:[el('p',{},'아직 고친 것이 없습니다.')]));
 const ta=el('textarea',{readOnly:true,rows:4,hidden:true,'aria-label':'고친 내용'});
 L.push(el('details',{},el('summary',{},'공개 지도에 올리기'),el('p',{},dbOk?'여기서 고친 것은 목사님께만 보입니다. 대화창에 “고친 것을 공개 지도에 올려 주세요”라고 하시면 옮겨 드립니다.':'고친 내용을 글로 복사해 대화창에 붙여 보내시면 공개 지도에 옮겨 드립니다.'),el('div',{cls:'edW'},btn('고친 내용을 글로 복사',async()=>{ta.value=JSON.stringify(D);try{await navigator.clipboard.writeText(ta.value);toast('복사했습니다')}catch(e){ta.hidden=false;ta.select();toast('아래 글을 길게 눌러 복사하십시오')}})),ta));
 let sure=0;const all=btn('모두 처음으로',()=>{if(!sure){sure=1;all.textContent='한 번 더 누르면 모두 지워집니다';setTimeout(()=>{sure=0;all.textContent='모두 처음으로'},4000);return}mark0();F.load({});words();save();draw();toast('모두 처음으로 돌렸습니다. 되돌리기로 살릴 수 있습니다')},{cls:'del'});L.push(el('div',{cls:'edW'},all));return L}

/* ── 여는 차례 ── */
let ctx='';const watch=()=>{const h=$(Visit.on?'#vBar':'#bar').offsetHeight;document.documentElement.style.setProperty('--edb',(h?h+8:76)+'px');if(!ready||!F.eye||Visit.busy)return;const k=inV()?F.now.id+Visit.t.st.at+Visit.season:'지도';if(k===ctx)return;if(inV()&&!ctx.startsWith(F.now.id))Visit.t.setRun(false);const away=ctx&&ctx.replace(/\d+$/,'')!==k.replace(/\d+$/,'');ctx=k;if(away&&sel){sel=null;ring()}if(!body.contains(document.activeElement)||away)draw()};
(async()=>{const saved=fetchSaved();while(!window.__walk||!document.body.classList.contains('ready'))await new Promise(r=>setTimeout(r,120));
 const{out,msg,send}=await saved;if(out)F.load(out);note(...msg);const s=World.STOPS[0];Object.assign(eye,{x:s.mx,z:s.mz+1});__walk.begin(false);ready=true;mode(true);words();if(innerWidth>=900)eye.d=24;
 $('#route').addEventListener('click',e=>{const b=e.target.closest('.chip');if(!b||!F.eye)return;const s=World.STOPS[+b.id.slice(5)%8],o=F.d.set[F.ORDER[+b.id.slice(5)%8]]||{};if(sel)pickOut();setTimeout(()=>{Object.assign(eye,{x:s.mx+(o.x||0),z:s.mz+1+(o.z||0),d:min(eye.d,28)})},360)});
 setInterval(watch,300);if(out&&send){if(send.old)try{await within(db.doc('fix/before').set({at:send.old.at,body:send.old.body}),12000)}catch(e){console.error(e)}save()}window.__edit={eye,get sel(){return sel},choose,pick,ground,plant,mode,F,back,write}})();
})();
