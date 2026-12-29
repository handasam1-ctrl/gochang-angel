'use strict';
/* 여정: 순례자가 실제 도로를 걷고, 생물은 몸을 돌리지 않은 채 앞서가 맞이하고 함께 간다 */
(()=>{
const $=q=>document.querySelector(q),T=THREE,{sin,cos,abs,max,min,PI,hypot,exp}=Math,clamp=(v,a=0,b=1)=>min(b,max(a,v)),sst=(a,b,x)=>{x=clamp((x-a)/(b-a));return x*x*(3-2*x)},mix=(a,b,t)=>a+(b-a)*t;
const TX=[
{n:'예전교회',a:'고창군 공음면 지산길 35-13, 예전리',b:'1974년에 세워진 들녘의 교회이며, 이 순례의 처음과 끝입니다. 2024년 거리 사진과 항공사진에 보이는 대로 동서로 길고 낮은 평지붕 벽돌 건물로 빚었습니다.',e:'북쪽에서 큰 구름과 번쩍이는 불이 다가오고, 그 가운데 네 생물의 모습이 나타납니다.',v:'에스겔 1장 4–5절',st:1},
{n:'무장읍성',a:'고창군 무장면',b:'조선 태종 17년인 1417년에 쌓은 성입니다. 남문 진무루와 객사 송사지관, 동헌이 남아 있으며 1894년 동학농민혁명과 깊이 이어진 자리입니다.',e:'얼굴은 넷입니다. 앞은 사람, 오른쪽은 사자, 왼쪽은 소, 그리고 독수리입니다.',v:'에스겔 1장 10절',st:.72},
{n:'책마을해리',a:'고창군 해리면 월봉성산길 88',b:'2001년에 문을 닫은 나성초등학교 자리에 들어선 책의 마을입니다. 나란한 두 줄 교사와 운동장, 길가의 큰 나무와 나무집 도서관이 있습니다.',e:'펼친 손 안에 두루마리 책이 있습니다. 안팎으로 글이 적혀 있습니다.',v:'에스겔 2장 9–10절',st:.55,sc:1},
{n:'책이있는풍경',a:'고창군 신림면 입전길 45',b:'방장산 어귀 입전마을에 자리한 산골의 책 공간입니다. 장서는 2022년 글에 3만 권, 2026년 글에 4만 권으로 전합니다.',e:'사방 날개 밑에는 사람의 손이 있습니다.',v:'에스겔 1장 8절',st:.42},
{n:'고수면',a:'면 소재지와 은사리 문수사',b:'문수사 어귀에는 백 년에서 사백 년쯤 된 것으로 보는 단풍나무 500여 그루가 숲을 이룹니다. 2005년 천연기념물 제463호로 지정되었습니다.',e:'다리는 곧고 발바닥은 송아지 같으며, 갈아 빛낸 구리처럼 빛납니다.',v:'에스겔 1장 7절',st:.32},
{n:'성송면',a:'면 소재지와 고산',b:'해발 528미터 고산과 그 위의 옛 산성, 둘레에 흩어진 고인돌이 이 고장의 표정입니다. 마을 벽화에는 땅콩과 농악, 소나무가 그려져 있습니다.',e:'바퀴 안에 바퀴가 있는 듯하고, 빛깔은 녹주석 같습니다.',v:'에스겔 1장 16절',st:.22},
{n:'대산면',a:'면 소재지와 황토 들녘',b:'1974년부터 야산을 일군 밭에서 대규모 수박 농사가 시작된 고장입니다. 예전교회가 세워진 바로 그해입니다.',e:'바퀴의 둘레는 높고 두려우며, 그 둘레마다 눈이 가득합니다.',v:'에스겔 1장 18절',st:.14},
{n:'고창서점마을',a:'고창군 대산면 지석남당길 106-8',b:'2025년 10월에 문을 연 마을로, 약 2만 제곱미터 터에 알록달록한 서점과 집 아홉 채가 모여 있습니다. 여섯 서점의 이름을 모형의 간판에 옮겼습니다.',e:'예언자는 두루마리를 받아먹습니다. 그 말씀이 입에서 꿀처럼 달았다고 전합니다.',v:'에스겔 3장 1–3절',st:.06,sc:1},
{n:'다시 예전교회',a:'고창군 공음면 예전리',b:'일곱 고장을 돌아 87.5킬로미터 만에 들녘의 교회로 돌아왔습니다. 이제 순례자는 엎드리지 않고 서서 마주 봅니다.',e:'그 빛의 둘레는 비 오는 날 구름에 선 무지개 같습니다.',v:'에스겔 1장 28절',st:.0}];
const SHORT=['예전교회','무장읍성','책마을해리','책이있는풍경','고수','성송','대산','고창서점마을','예전교회'];
const REG=['공음면','무장면','해리면','신림면','고수면','성송면','대산면','대산면','공음면'];
const GOV=['church','mujang','haeri','pung','munsusa','samtae','ipap','seojeom','church'],ENT=['예전교회 둘러보기','무장읍성 들어가 구경하기','책마을 들어가 구경하기','책 공간 들어가 구경하기','문수사 단풍 숲 구경하기','왕버들 숲 구경하기','이팝나무 구경하기','서점마을 들어가 구경하기','예전교회 둘러보기'];
Fix.words(TX,SHORT);
const eul=w=>{const c=(w.charCodeAt(w.length-1)-44032)%28;return c&&c!==8?'으로':'로'};

const calm=Stage.calm,mob=Stage.mob,load=(t,p)=>{$('#loadText').textContent=t;$('#loadBar').style.transform=`scaleX(${p})`};
const tick=()=>new Promise(r=>setTimeout(r,0));

/* 순례자: 특정인이 아닌 이름 없는 나그네 */
function pilgrim(){const{net,cap,ell,sm}=Creature,g=new T.Group(),mat=new T.MeshStandardMaterial({vertexColors:true,roughness:.9}),fold=(x,z,y,k=.014)=>k*sin(Math.atan2(x,z)*9+sin(y*7)*1.2)+k*.5*sin(Math.atan2(x,z)*19-y*5);
 const stand=(x,y,z)=>{const a=abs(x);let d=cap(x,y,z,0,.74,0,0,.10,0,.115,.235)+fold(x,z,y)*min(1,max(0,.85-y)*2);d=max(d,.005-y);d=sm(d,cap(a,y,z,.09,.80,0,.20,.56,.10,.062,.058),.05);d=sm(d,cap(a,y,z,.20,.56,.10,.15,.50,.24,.060,.050),.03);d=sm(d,ell(x,y,z,0,.985,.005,.080,.105,.088),.03);d=sm(d,ell(x,y,z,0,.965,-.045,.105,.135,.085)+.006*sin(x*70),.03);d=sm(d,ell(x,y,z,0,.90,.055,.050,.065,.045),.02);return d};
 const bow=(x,y,z)=>{const a=abs(x);let d=cap(x,y,z,0,.25,-.30,0,.17,.14,.205,.135);d=sm(d,cap(a,y,z,.11,.09,-.12,.12,.06,-.56,.10,.065),.08);d=sm(d,cap(a,y,z,.12,.15,.16,.17,.05,.40,.07,.05),.06);d=sm(d,cap(a,y,z,.17,.05,.40,.12,.035,.58,.045,.030),.03);d=sm(d,ell(x,y,z,0,.115,.33,.085,.090,.105),.04);d+=.011*sin(z*26+a*9)+.007*sin(x*42+z*8);return max(d,.004-y)};
 const tint=(ge,f)=>{const p=ge.attributes.position,c=ge.attributes.color,cl={robe:new T.Color('#cdb78c').convertSRGBToLinear(),skin:new T.Color('#b07a55').convertSRGBToLinear(),hair:new T.Color('#2a1d15').convertSRGBToLinear()};for(let i=0;i<p.count;i++){const q=cl[f(p.getX(i),p.getY(i),p.getZ(i))],m=c.getX(i)*4.2;c.setXYZ(i,q.r*min(1,m),q.g*min(1,m),q.b*min(1,m))}return ge};
 const A=new T.Mesh(tint(net(stand,[-.32,-.02,-.30],[.32,1.12,.34],.018,'#2c2416','#8a7a5a',.05),(x,y,z)=>y>.885?(z>.035&&y>.93&&y<1.055?'skin':'hair'):(abs(x)<.19&&z>.262&&y<.56?'skin':'robe')),mat),B=new T.Mesh(tint(net(bow,[-.30,-.01,-.70],[.30,.50,.66],.018,'#2c2416','#8a7a5a',.05),(x,y,z)=>z>.52?'skin':z>.24&&abs(x)<.095?'hair':'robe'),mat);
 const st=new T.Mesh(new T.CylinderGeometry(.013,.016,1.28,7),new T.MeshStandardMaterial({color:'#5a3c24',roughness:.9}));st.position.set(-.17,.63,.27);st.rotation.x=.05;A.add(st);for(const m of[A,B,st])m.castShadow=m.receiveShadow=true;g.add(A,B);g.scale.setScalar(1.45);
 return{g,set(k,ph,v){B.visible=k<.5;A.visible=!B.visible;B.scale.set(1-.1*k,1+k*1.3,1-k*.7);const u=clamp((k-.5)*2);A.scale.set(1,.72+.28*u,1);A.rotation.x=(1-u)*.35+v*.05;A.rotation.z=sin(ph)*.045*v;A.position.y=abs(sin(ph))*.035*v}}}

async function main(){
 const T0=performance.now(),TM={};load('하늘을 여는 중입니다',.06);await tick();
 let st;try{st=Stage.init($('#stage'))}catch(e){load('이 기기에서는 입체 화면을 열 수 없습니다. 다른 브라우저에서 열어 주십시오.',0);return}
 const{scene,cam,env}=st;
 try{await Promise.race([Promise.all([document.fonts.load('700 40px "Gowun Batang"','예전교회진무루책마을해리이있는풍경')]),new Promise(r=>setTimeout(r,2500))])}catch(e){}
 load('네 생물을 빚는 중입니다',.18);await tick();await Creature.prepare(env,tick);
 TM.c=performance.now()-T0;load('고창의 산과 들을 펴는 중입니다',.45);await tick();let n=0;const W=await World.build(scene,env,async()=>{load('고창의 산과 들을 펴는 중입니다',.45+.45*min(1,++n/14));await tick()});
 TM.w=performance.now()-T0;Fix.raise(W,scene);load('길을 잇는 중입니다',.94);await tick();
 const S=World.STOPS,LG=World.legs,H=World.H,P=pilgrim();scene.add(P.g);
 const C=Creature.make(false);C.g.scale.setScalar(1);scene.add(C.g);
 const far=['seonun','bangjang','gosan'].map((k,i)=>{const[x,z]=World.pt(k),c=Creature.make(true);c.g.position.set(x,H(x,z)+.1,z);c.g.scale.setScalar(1.5);scene.add(c.g);c.t=i;return c});

 /* 생물 아래의 불과 구름, 비 */
 const uE={uT:Creature.uT,uP:{value:1}},eg=new T.BufferGeometry();{const N=mob?130:340,a=[],b=[];for(let i=0;i<N;i++){const t=Math.random()*6.28,r=Math.random()**.5*3.1;a.push(sin(t)*r,0,cos(t)*r*.8);b.push(Math.random(),.4+Math.random())}eg.setAttribute('position',new T.Float32BufferAttribute(a,3));eg.setAttribute('q',new T.Float32BufferAttribute(b,2))}
 const em=new T.Points(eg,new T.ShaderMaterial({uniforms:uE,transparent:true,depthWrite:false,blending:T.AdditiveBlending,vertexShader:'attribute vec2 q;uniform float uT,uP;varying float vA;void main(){float t=fract(q.x+uT*.16*q.y);vec3 p=position;p.y+=t*(9.+7.*q.x)-.6;p.x+=sin(uT*.9+q.x*40.)*.9*t;p.z+=cos(uT*.7+q.x*31.)*.3*t;vA=sin(t*3.14159)*(.5+.5*sin(uT*5.*q.y+q.x*50.));vec4 m=modelViewMatrix*vec4(p,1.);gl_Position=projectionMatrix*m;gl_PointSize=uP*(26.*q.y+10.)/-m.z*3.;}',fragmentShader:'varying float vA;void main(){float d=length(gl_PointCoord-.5);float a=smoothstep(.5,.0,d);gl_FragColor=vec4(vec3(3.6,1.35,.32)*a*a*max(0.,vA),1.);}'}));em.frustumCulled=false;C.g.add(em);
 const fire=new T.PointLight('#ff7a2c',1.5,32,1.6),fc0=new T.Color('#ff7a2c').convertSRGBToLinear(),fc1=new T.Color(.62,.78,1);fire.position.set(0,1.8,3.0);C.g.add(fire);C.lamp=(k,f)=>{fire.intensity=(2.3+.45*sin(ph*7.3)*sin(ph*3.1)+.30*sin(ph*2.1))*k+f*3.5*k;fire.color.copy(fc0).lerp(fc1,min(1,f*1.1))};
 /* 네 생물 사이를 오르내리는 불(1장 13절) */
 const arcs=Blaze.between(far.length);far.forEach((c,i)=>arcs.userData.u.uB.value[i].copy(c.g.position).add(new T.Vector3(0,13,0)));scene.add(arcs);
 const puff=Creature.cv(128,128,(g,w,h)=>{const im=g.createImageData(w,h);for(let j=0;j<h;j++)for(let i=0;i<w;i++){const x=i/w-.5,y=j/h-.5,r=hypot(x,y)*2,n=.5+.25*sin(i*.11+sin(j*.09)*2)+.25*sin(j*.13+sin(i*.07)*2.4),a=clamp(1-r)*clamp(1-r)*(.4+n),o=(j*w+i)*4;im.data[o]=im.data[o+1]=im.data[o+2]=255;im.data[o+3]=clamp(a)*255}g.putImageData(im,0,0)}),pfs=[];for(let i=0;i<(mob?7:12);i++){const s=new T.Sprite(new T.SpriteMaterial({map:puff,transparent:true,depthWrite:false,opacity:.12,color:'#7f7670',fog:true}));const a=i/12*6.28*1.7;s.position.set(sin(a)*(2.6+i%3),.1+(i%4)*.35,cos(a)*2-1.2);s.scale.set(6+i%3*1.6,2.6+i%2,1);s.renderOrder=4;C.g.add(s);pfs.push([s,a])}
 const uR={uT:{value:0},uA:{value:0},uC:{value:new T.Vector3()}},rg=new T.BufferGeometry();{const a=[],e=[];for(let i=0;i<(mob?350:900);i++){const x=Math.random()*44,y=Math.random()*26,z=Math.random()*44;a.push(x,y,z,x,y,z);e.push(0,1)}rg.setAttribute('position',new T.Float32BufferAttribute(a,3));rg.setAttribute('e',new T.Float32BufferAttribute(e,1))}
 const rain=new T.LineSegments(rg,new T.ShaderMaterial({uniforms:uR,transparent:true,depthWrite:false,vertexShader:'attribute float e;uniform float uT;uniform vec3 uC;varying float v;void main(){vec3 b=vec3(44.,26.,44.),p=mod(position-vec3(uT*3.,uT*27.,uT*-2.)-uC,b)-b*.5+uC;p+=e*vec3(.05,.62,-.03);v=e;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}',fragmentShader:'uniform float uA;varying float v;void main(){gl_FragColor=vec4(.62,.68,.80,uA*v);}'}));rain.frustumCulled=false;rain.renderOrder=6;scene.add(rain);

 /* 땅이름 */
 const lab=$('#labels'),LB=[],add=(t,x,z,h,c,sub,id)=>{const d=document.createElement('div');if(id){c+=' go';d.onclick=()=>visit(id)}d.className='lb '+c;d.textContent=t;if(sub){const s=document.createElement('span');s.textContent=sub;d.append(s)}lab.append(d);LB.push({d,id,p:new T.Vector3(x,H(x,z)+h,z),c:c.slice(0,2)})};
 S.forEach((s,i)=>add(SHORT[i],s.x,s.z,3.0,'st',i===0?'공음면':i===7?'대산면':['','무장면','해리면','신림면'][i]||'',GOV[i]));
 for(const[k,t,h,s]of[['bangjang','방장산',2.2,'743미터'],['gosan','고산',2.2,'528미터'],['yeji','예전저수지',1.2,'']]){const[x,z]=World.pt(k);add(t,x,z,h,'mn',s)}
 for(const q of SITES)if(!GOV.includes(q.id)||['munsusa','samtae','ipap'].includes(q.id)){const[x,z]=World.pt(q.id);add(q.m||q.n,x,z,q.mh||1.9,'mn',q.ms||'',q.id)}

 /* 상태 */
 let at=0,mode='intro',t=0,play=false,s=0,rise=0,view='follow',sky=0,storm=1,skyN=.0,ph=0,lead='',big=1;
 const U={yaw:0,pitch:0,z:1,px:0,pz:0},A=new T.Vector3(S[0].ax,0,S[0].az),Vv=new T.Vector3(),F={x:0,y:0,z:0,yaw:0,pitch:.1,d:22},pp={x:S[0].x,z:S[0].z,y:0,a:PI};let first=true;
 const stop=i=>S[i%8],hov=(x,z)=>{let h=-9;for(const[a,b]of[[0,0],[2.6,0],[-2.6,0],[0,2.2],[0,-2.2],[4.9,2.0]])h=max(h,H(x+a,z+b));return h},foot=(x,z)=>max(H(x,z),H(x+.6,z),H(x-.6,z),H(x,z+.3))+.02;
 /* 산이 눈길을 막지 않도록 필요한 만큼 고개를 듦 */
 const need=(x,y,z,yaw,d)=>{let m=-.2;for(let r=5;r<=d+1;r+=1.7)m=max(m,Math.asin(clamp((H(x+sin(yaw)*r,z+cos(yaw)*r)+1.3-y)/r,-1,.97)));return m};
 /* 산 위의 세 천사가 보는 자리와 순례자 사이에 들면 옆으로 비켜서 봄. 휴대전화는 더 멀리서 보므로 성송면에서 고산의 천사 몸속으로 화면이 들어가곤 했음. 고산의 천사는 길이 서쪽으로 이어지므로 늘 서쪽으로만 비켜, 걷는 도중에 몸을 가로지르지 않게 함 */
 let sk=0;const wr=a=>((a+PI)%(2*PI)+2*PI)%(2*PI)-PI,skirt=(c,dt)=>{let to=0;for(const f of far){const g=f.g.position,dx=g.x+3.3-c.x,dz=g.z-c.z,r=hypot(dx,dz),k=1-sst(c.d+16,c.d+36,r),a=wr(Math.atan2(dx,dz)-c.yaw),n=Math.asin(min(.95,14/max(r,1)));if(k<=0){f.sd=0;continue}if(f.t===2){if(a<n&&a>-2)to+=k*(a-n);continue}if(abs(a)>=n){f.sd=0;continue}f.sd=f.sd||(a>0?1:-1);to+=k*(a-f.sd*n)}sk=first?to:sk+clamp(to-sk,-.5*dt,.5*dt);c.yaw+=sk};
 const VW=S.map(q=>{let b=[1e9,0,.2];const x=q.mx*.40+q.ax*.42+q.x*.18,z=q.mz*.35+q.az*.25+q.z*.40,y=q.y+3.3;for(const w of[.05,-.2,.3,-.45,.55,-.7,.8]){const p=max(.205,need(x,y,z,w,25)),c=abs(w)*.55+(p-.205)*1.5;if(c<b[0])b=[c,w,p]}return b});let nd=0;
 const dur=i=>8.5+LG[i].km*.56;

 /* 화면 글 */
 const card=$('#card'),put=(k,v)=>{$(k).textContent=v},chips=[...Array(9)].map((_,i)=>{const b=document.createElement('button');b.type='button';b.className='chip';b.id='stop-'+i;b.innerHTML='<i></i><b></b>';b.lastChild.textContent=i===8?'다시 예전교회':SHORT[i];b.onclick=()=>{begin(false);jump(i)};const li=document.createElement('li');li.append(b);$('#route').append(li);return b});
 let shown='';const show=()=>{const key=mode+at;if(key===shown)return;shown=key;const c=TX[at];
  if(mode==='walk'){const l=LG[at],to=TX[at+1].n.replace('다시 ','');put('#cName',to+' 가는 길');put('#cAddr',REG[at]===REG[at+1]?`${REG[at]} 안에서 남쪽으로`:`${REG[at]}에서 ${REG[at+1]}${eul(REG[at+1])}`);put('#cBody',`실제 도로를 따라 ${l.km.toFixed(1)}킬로미터를 걷습니다. 생물은 조금 앞서가며, 어느 쪽으로 가든 몸을 돌리지 않습니다.`);put('#cAngel','가는 방향의 얼굴이 언제나 앞이 됩니다. 바퀴도 생물과 함께 움직이고 함께 들립니다.');put('#cVerse','에스겔 1장 12–21절')}
  else{put('#cName',c.n);put('#cAddr',c.a);put('#cBody',c.b);put('#cAngel',c.e);put('#cVerse',c.v)}
  $('#enter').hidden=mode==='walk';put('#enter',ENT[at]);
  card.classList.remove('in');void card.offsetWidth;card.classList.add('in');
  chips.forEach((b,i)=>{const on=mode==='walk'?i===at+1:i===at;b.classList.toggle('on',on);b.classList.toggle('past',i<at||mode==='walk'&&i===at);if(on){b.setAttribute('aria-current','step');const n=$('#route');n.scrollTo({left:b.parentNode.offsetLeft-n.clientWidth/2+b.offsetWidth/2,behavior:calm?'auto':'smooth'})}else b.removeAttribute('aria-current')});
  $('#live').textContent=mode==='walk'?$('#cName').textContent:c.n+'에 닿았습니다.'};
 const btn=()=>{const end=at===8&&mode==='stop';put('#playText',play?'멈춤':end?'처음부터':'걷기');$('#play').classList.toggle('run',play)};
 const setView=v=>{view=v;U.yaw=U.pitch=U.px=U.pz=0;U.z=1;for(const b of document.querySelectorAll('[data-view]'))b.setAttribute('aria-pressed',b.dataset.view===v)};
 const begin=p=>{if(mode!=='intro')return;mode='stop';t=0;play=p&&!calm;document.body.classList.add('go');$('#intro').setAttribute('inert','');show();btn()};
 let veilT=0;const jump=i=>{const go=()=>{at=clamp(i,0,8);mode='stop';t=0;s=0;rise=at?1:rise;U.yaw=U.pitch=U.px=U.pz=0;U.z=1;first=true;show();btn();$('#veil').classList.remove('on')};clearTimeout(veilT);$('#veil').classList.add('on');veilT=setTimeout(go,calm?0:380)};
 const go=()=>{if(at>=8)return;mode='walk';t=0;s=0;show()};
 $('#start').onclick=()=>begin(true);$('#play').onclick=()=>{if(at===8&&mode==='stop'&&!play){rise=1;jump(0);play=!calm;setTimeout(btn,400);return}play=!play;if(play&&mode==='stop'&&t>2)t=99;if(play&&calm){play=false;jump(at+1)}btn()};
 $('#prev').onclick=()=>jump(mode==='walk'?at:at-1);$('#next').onclick=()=>jump(at+1);
 for(const b of document.querySelectorAll('[data-view]'))b.onclick=()=>setView(b.dataset.view);
 const SK=['여정 따라 갬','본문의 폭풍','맑은 하늘'];$('#sky').onclick=()=>{sky=(sky+1)%3;put('#skyText',SK[sky])};$('#north').onclick=()=>{U.yaw=U.pitch=U.px=U.pz=0;U.z=1};
 const dl=$('#notes');$('#info').onclick=()=>dl.showModal();$('#closeNotes').onclick=()=>dl.close();dl.onclick=e=>{if(e.target===dl)dl.close()};
 $('#fold').onclick=()=>{const c=card.classList.toggle('shut');$('#fold').setAttribute('aria-expanded',!c);put('#foldText',c?'설명 펴기':'설명 접기')};if(innerHeight<720&&innerWidth<760)$('#fold').click();
 addEventListener('keydown',e=>{if(Visit.on||pk.open||dl.open||Fix.eye||e.target.closest('input,textarea')||e.target.closest('button,a,input')&&e.key===' ')return;if(mode==='intro')return;if(e.key==='ArrowRight')jump(at+1);else if(e.key==='ArrowLeft')jump(mode==='walk'?at:at-1);else if(e.key===' '){e.preventDefault();$('#play').click()}});

 /* 관광지 구경 */
 const pk=$('#pick');let was=false;Visit.init(st,C,{enter(){was=play;play=false;if(mode==='intro'){begin(false)}btn()},leave(){scene.add(C.g);U.yaw=U.pitch=U.px=U.pz=0;U.z=1;first=true;shown='';show();btn()}});
 function visit(id){pk.open&&pk.close();Visit.open(id)}$('#enter').onclick=()=>visit(GOV[at]);
 {const L=$('#pL'),seen=id=>{try{return localStorage.getItem('walk:'+id)}catch(e){return null}},fill=()=>{L.replaceChildren();for(const g of SG){const h=document.createElement('h3'),d=document.createElement('div');h.textContent=g;d.className='plist';for(const q of SITES.filter(q=>q.g===g)){const b=document.createElement('button'),n=document.createElement('b'),a=document.createElement('span');b.type='button';n.textContent=q.n;a.textContent=q.k;if(seen(q.id)){const e=document.createElement('em');e.textContent='다녀옴';b.append(e)}b.append(n,a);b.onclick=()=>visit(q.id);d.append(b)}L.append(h,d)}};
 const list=()=>{fill();pk.showModal();pk.scrollTop=0};$('#tours').onclick=list;$('#start2').onclick=list;$('#closePick').onclick=()=>pk.close();pk.onclick=e=>{if(e.target===pk)pk.close()}}

 /* 손으로 둘러보기 */
 const el=st.r.domElement,pt=new Map;let pin=0;el.addEventListener('pointerdown',e=>{pt.set(e.pointerId,[e.clientX,e.clientY]);try{el.setPointerCapture(e.pointerId)}catch(_){}pin=0});
 el.addEventListener('pointermove',e=>{const o=pt.get(e.pointerId);if(!o||Visit.on)return;if(pt.size===1&&view==='over'){const k=F.d*U.z*.77/el.clientHeight;U.px=clamp(U.px-(e.clientX-o[0])*k,-150,150);U.pz=clamp(U.pz-(e.clientY-o[1])*k*1.2,-130,130);F.x+=0}else if(pt.size===1){U.yaw-=(e.clientX-o[0])*.0052;U.pitch=clamp(U.pitch+(e.clientY-o[1])*.0036,-.9,1.3)}pt.set(e.pointerId,[e.clientX,e.clientY]);if(pt.size===2){const[a,b]=[...pt.values()],d=hypot(a[0]-b[0],a[1]-b[1]);if(pin)U.z=clamp(U.z*pin/d,.35,2.6);pin=d}});
 for(const k of['pointerup','pointercancel'])el.addEventListener(k,e=>{pt.delete(e.pointerId);pin=0});el.addEventListener('wheel',e=>{e.preventDefault();if(!Visit.on)U.z=clamp(U.z*exp(e.deltaY*.0011),.35,2.6)},{passive:false});

 /* 한 걸음 */
 let flash=0,nf=5;const v3=new T.Vector3();
 function step(dt){t+=dt;ph+=dt;const q0=stop(at);let walk=0;
  if(mode==='stop'){if(rise<1&&t>.4)rise=min(1,rise+dt/2.2);if(play&&t>(at===0?6.5:10)&&at<8)go();else if(play&&at===8&&t>9){play=false;btn()}}
  if(mode==='walk'){if(play&&t<2.5&&!pt.size&&view!=='over'){const k=exp(-dt*1.6);U.yaw*=k;U.pitch*=k;U.z=1+(U.z-1)*k}if(!play)t-=dt;const D=dur(at),p=clamp(t/D),e=p<.08?p*p/.16:p>.92?1-(1-p)*(1-p)/.16*1:p;const u=clamp((e-.04)/.92*(p<.08||p>.92?1:1));s=LG[at].len*sst(-.02,1.02,p*.35+u*.65);if(p>=1){at++;mode='stop';t=0;s=0;show();btn()}walk=play?sst(0,.05,p)*(1-sst(.95,1,p)):0}
  // 순례자
  let ax,az,face;if(mode==='walk'){const q=World.along(at,s),k=World.along(at,s+1.2);pp.x=q.x;pp.z=q.z;face=Math.atan2(k.x-q.x,k.z-q.z);if(hypot(k.x-q.x,k.z-q.z)<.05)face=Math.atan2(q.dx,q.dz);const p=clamp(t/dur(at)),a=stop(at),b=stop(at+1),m=World.along(at,s+7),w0=sst(.01,.16,p),w1=sst(.76,.95,p);const cx=m.x+(q.dx>0?2.2:-2.2),cz=m.z-5.2;ax=mix(mix(a.ax,cx,w0),b.ax,w1);az=mix(mix(a.az,cz,w0),b.az,w1);C.gr=max(1-w0*2,w1)}
  else{const a=stop(at);pp.x=a.x;pp.z=a.z;ax=a.ax;az=a.az;face=Math.atan2(ax-a.x,az-a.z);C.gr=1}
  let da=((face-pp.a+PI)%(2*PI)+2*PI)%(2*PI)-PI;pp.a+=da*(first?1:1-exp(-dt*6));pp.y=H(pp.x,pp.z)+.06;P.g.position.set(pp.x,pp.y,pp.z);P.g.rotation.y=pp.a;P.set(mode==='intro'?0:rise,ph*9,walk);
  // 생물: 자리를 옮길 뿐 몸은 돌리지 않음
  const k=first?1:1-exp(-dt*2.6),ox=A.x,oz=A.z,up=C.open,ty=mix(foot(ax,az),hov(ax,az)+1.6+walk*1.1,up);A.x+=(ax-A.x)*k;A.z+=(az-A.z)*k;A.y+=(ty-A.y)*(first?1:1-exp(-dt*1.8));A.y=max(A.y,mix(foot(A.x,A.z),hov(A.x,A.z)+.25,up));if(dt>0&&!first){Vv.x+=((A.x-ox)/dt-Vv.x)*min(1,dt*4);Vv.z+=((A.z-oz)/dt-Vv.z)*min(1,dt*4)}else Vv.set(0,0,0);
  const sp=hypot(Vv.x,Vv.z);big+=((view==='over'?3.0:1)-big)*(first?1:1-exp(-dt*2.4));C.g.position.copy(A);C.g.rotation.y=0;C.g.scale.setScalar(big*Fix.angel);C.g.visible=!(Fix.eye&&Fix.eye.hide);const fly=mode==='walk'?play||sp>1.2:sp>(C.fl?.9:1.8);C.fl=fly;if(first)C.fold(fly?0:1);const wh=big*Fix.angel;C.update(dt,{v:clamp(sp/11),fly,wy:(H(A.x+6.5*wh,A.z+2.2*wh)-A.y)/wh*(1-up),greet:C.gr,scroll:mode==='stop'&&TX[at].sc?1:0,vx:Vv.x*.28,vz:Vv.z*.28});
  for(const c of far){const g=c.g.position,vis=view==='over'||hypot(g.x-F.x,g.z-F.z)<150&&hypot(g.x-cam.position.x,g.z-cam.position.z)>11;c.g.visible=vis;if(vis)c.update(dt,{v:0,greet:.3})}{const f=C.blaze.flash,o=view==='over',a=arcs.userData.u;C.lamp(.72+.28*storm,f);a.uF.value+=((o?1:0)-a.uF.value)*(first?1:1-exp(-dt*2.4));arcs.visible=C.g.visible&&a.uF.value>.01;a.uA.value.set(A.x,A.y+9*wh,A.z);a.uW.value=3.4;a.uPow.value=1.25}
  const nl=sp<2.2?'':abs(Vv.x)>abs(Vv.z)?(Vv.x>0?'동쪽, 소의 얼굴':'서쪽, 사자의 얼굴'):(Vv.z>0?'남쪽, 사람의 얼굴':'북쪽, 독수리의 얼굴');if(nl!==lead){lead=nl;put('#leadText',nl);$('#lead').classList.toggle('on',!!nl)}
  // 하늘
  const p=mode==='walk'?clamp(t/dur(at)):0,jt=mode==='intro'?1:mix(TX[at].st,TX[min(8,at+1)].st,p),want=sky===1?1:sky===2?0:jt;storm+=(want-storm)*(first?1:1-exp(-dt*.9));Stage.sky.uT.value+=dt;Creature.uT.value+=dt;Blaze.uT.value+=dt;Creature.uGust.value=.35+storm*.6;
  nf-=dt;if(!calm&&storm>.5&&nf<0){flash=.55+Math.random()*.3;nf=7+Math.random()*7;const a=(Math.random()-.5)*1.5;Stage.sky.uFD.value.set(sin(a),.16+Math.random()*.2,-cos(a))}flash*=exp(-dt*3.2);Stage.sky.uFlash.value=flash;
  uR.uT.value+=dt;uR.uA.value=calm?0:sst(.45,1,storm)*.20*(view==='over'?0:1);rain.visible=uR.uA.value>.005;for(const[o,a]of pfs){o.material.opacity=(.10+.10*storm)*(1+.3*sin(ph*.4+a))/big;o.position.x+=sin(ph*.3+a)*dt*.12}
  const E=Fix.eye;for(const w of W.woods){const d=hypot(w.X-F.x,w.Z-F.z);w.im.visible=view==='over'||d<(E?max(150,E.d*1.5):150);w.im.castShadow=!mob&&d<44;w.im.geometry=!mob&&d<62&&view!=='over'?w.hi:w.lo}{World.mist&&World.mist.value.setRGB(mix(.20,.085,storm),mix(.165,.074,storm),mix(.12,.070,storm));const bw=mode==='stop'&&at===8?.62:.045+.05*(1-storm);Stage.sky.uBow.value+=(bw-Stage.sky.uBow.value)*(first?1:1-exp(-dt*.8))}
  W.route.u.uS.value=mode==='walk'?LG[at].base+s:at===8?1e9:LG[at].base;W.route.u.uW.value+=((view==='over'?.62:0)-W.route.u.uW.value)*min(1,dt*2);W.route.u.uK.value+=((view==='over'?1.8:.75)-W.route.u.uK.value)*min(1,dt*2);
  // 눈길
  const asp=cam.aspect,por=asp<1?clamp(1/asp,1,2.1):1,w=el.clientWidth;let c;const q=stop(at);
  /* 고치는 동안에는 고치는 이의 눈을 따름 */
  if(E){U.yaw=U.pitch=0;U.z=1;c={x:E.x,y:H(E.x,E.z)+E.h,z:E.z,yaw:E.yaw,pitch:E.pitch,d:E.d}}
  else if(view==='over')c={x:6+U.px,y:0,z:(asp<1?12:11)+U.pz,yaw:0,pitch:1.04,d:asp<1?255/asp*1.42:max(390,390*1.55/asp)};
  else if(view==='near')c={x:A.x+(asp<1?1.0:1.5),y:A.y+(asp<1?10.3:10.4),z:A.z,yaw:.10,pitch:-.13,d:asp<1?31:20};
  else if(mode==='intro')c={x:q.x+(asp<1?3.2:1.6),y:q.y+(asp<1?7.0:7.4),z:q.z-3,yaw:-.02,pitch:-.10,d:asp<1?47:31};
  else if(mode==='stop'){const sw=calm?0:sin(t*.12)*.05;c={x:q.mx*.34+q.ax*.52+q.x*.14+(asp<1?1.6:.6),y:q.y+(asp<1?6.6:6.2),z:q.mz*.35+q.az*.25+q.z*.40,yaw:VW[at%8][1]+sw,pitch:at===8?.02:VW[at%8][2]-.07,d:33*(asp<1?mix(1,por,.72):1)}}
  else c={x:mix(pp.x,A.x,.55),y:mix(pp.y,A.y,.5)+5.4,z:mix(pp.z,A.z,.5),yaw:clamp(-Vv.x*.045,-.55,.55),pitch:.17,d:35*(asp<1?mix(1,por,.5):1)};
  if(!E&&view==='follow'&&mode!=='intro')skirt(c,dt);else sk=0;
  const kc=first?1:1-exp(-dt*(E?13:mode==='walk'?2.4:1.5));for(const o in F)F[o]+=(c[o]-F[o])*kc;
  const yaw=F.yaw+U.yaw,d=F.d*U.z,ne=view==='over'||E?-.2:need(F.x,F.y,F.z,yaw,d);nd+=(ne-nd)*(first?1:1-exp(-dt*4));const pi=clamp(max(F.pitch+U.pitch,min(nd,1.25)),-.12,1.5);cam.position.set(F.x+sin(yaw)*cos(pi)*d,F.y+sin(pi)*d,F.z+cos(yaw)*cos(pi)*d);cam.position.y=max(cam.position.y,H(cam.position.x,cam.position.z)+.75);cam.lookAt(F.x,F.y,F.z);
  cam.near=view==='over'||E&&E.d>160?4:.3;const cw=el.clientWidth,ch=el.clientHeight,on=mode!=='intro',wide=cw>=900;const sx=E?wide?min(180,cw*.13):0:on&&wide?-min(190,cw*.13):!on&&wide?-cw*.17:0,sy=E?wide?0:ch*(E.up||0):wide?(on?ch*(view==='over'?.085:.015):0):on?(card.classList.contains('shut')?40:card.offsetHeight*.42):ch*.17;F2.x+=(sx-F2.x)*kc;F2.y+=(sy-F2.y)*kc;cam.setViewOffset(cw,ch,F2.x,F2.y,cw,ch);
  $('#needle').style.transform=`rotate(${yaw}rad)`;scene.fog.density+=((view==='over'?.24/max(240,F.d):E?min(mix(.0052,.0074,storm),.24/max(1,E.d)):mix(.0052,.0074,storm))-scene.fog.density)*kc;uE.uP.value=el.height/900/ (view==='over'?1:1);
  v3.set(mix(pp.x,A.x,.5),mix(pp.y,A.y,.5),mix(pp.z,A.z,.5));if(mode!=='walk')v3.set(mix(q.mx,A.x,.5),q.y,mix(q.mz,A.z,.5));if(E)v3.set(E.x,H(E.x,E.z),E.z);st.light(storm,v3);uR.uC.value.copy(cam.position);first=false}
 const F2={x:0,y:0};
 function labels(){const w=el.clientWidth,h=el.clientHeight,used=[];const cd=cam.position.distanceTo(A);v3.set(A.x,A.y+6.5,A.z).project(cam);const cX=(v3.x*.5+.5)*w,cY=(-v3.y*.5+.5)*h,cR=view==='over'?0:h/(2*Math.tan(cam.fov*PI/360))/cd;LB.forEach((l,i)=>{v3.copy(l.p);const d=v3.distanceTo(cam.position);v3.project(cam);const X=(v3.x*.5+.5)*w,Y=(-v3.y*.5+.5)*h;let o=mode!=='intro'&&v3.z<1&&X>-60&&X<w+60&&Y>50&&Y<h-20?1:0;if(view!=='over'){o*=l.c==='st'?1-sst(70,120,d):1-sst(45,95,d);if(view==='near')o*=.0;if(l.c==='st'&&i===at%8&&mode==='stop'||d>cd-4&&X>cX-cR*7&&X<cX+cR*9&&Y>cY-cR*7&&Y<cY+cR*5.5)o=0}else if(w<700&&l.c==='mn')o=0;
   if(o>.05){const bw=l.d.offsetWidth/2+4,bh=20;if(used.some(u=>abs(u[0]-X)<u[2]+bw&&abs(u[1]-Y)<u[3]+bh))o=0;else used.push([X,Y,bw,bh])}l.d.style.opacity=o;l.d.style.transform=`translate(${X.toFixed(1)}px,${Y.toFixed(1)}px) translate(-50%,-100%)`})}

 let last=0,slow=0,cnt=0,Q=1,acc=0,ready=1e12;const frame=n=>{requestAnimationFrame(frame);if(document.hidden)return;const raw=(n-last)/1000;last=n;const dt=min(.05,max(.001,raw));
  if(calm){acc+=raw;if(acc<.09&&!pt.size&&!dirty)return;acc=0}if(Visit.on)Visit.step(calm?.05:dt);else{step(calm?(first?.001:.05):dt);labels()}st.render();
  if(raw<.5&&n-ready>3500){slow+=raw;if(++cnt===30){const m=slow/30;if(m>.033&&Q>.64){Q=max(.64,Q*(m>.07?.8:.9));st.quality(Q)}cnt=0;slow=0}}};let dirty=false;
 // 움직임을 줄인 화면에서는 날갯짓과 흔들림을 멈춤
 if(calm){const up=C.update;C.update=(d,o)=>up(d*.25,{...o,v:0,vx:0,vz:0,still:1})}
 step(.001);first=true;st.render();load('다 되었습니다',1);await tick();document.body.classList.add('ready');$('#start').disabled=$('#start2').disabled=false;$('#start').focus({preventScroll:true});requestAnimationFrame(n=>{last=n;ready=n;frame(n)});
 TM.a=performance.now()-T0;window.__walk={TM,get state(){return{at,mode,t,play,storm,Q,view,s,A:A.toArray(),lead}},jump,setView,names(){LB.forEach((l,i)=>{if(i<8)l.d.firstChild.nodeValue=SHORT[i];else if(l.id){const q=SITES.find(q=>q.id===l.id);l.d.firstChild.nodeValue=q.m||q.n}});chips.forEach((b,i)=>{b.lastChild.textContent=i===8?TX[8].n:SHORT[i]});shown='';show()},GOV,go(i,f){at=i;mode='walk';play=true;t=dur(i)*f;first=true;show();btn()},sim(sec){for(let i=0;i<sec*20;i++)step(.05)},g:C.g,run(sec){for(let i=0;i<sec*20;i++)step(.05);labels();st.render()},begin,visit,C,sky(n){sky=n},st,U,W}}
main().catch(e=>{console.error(e);load('여는 중에 문제가 생겼습니다. 새로 고쳐 주십시오.',0)});
})();
