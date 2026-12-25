'use strict';
/* 무대: 그리기 장치, 하늘(북쪽에서 오는 폭풍 · 수정 같은 궁창 · 무지개), 빛, 번짐 효과 */
window.Stage=(()=>{
const T=THREE;
/* 그림자 가장자리를 열일곱 번 대신 아홉 번 읽어 가볍게 */
{const k='shadowmap_pars_fragment',c=T.ShaderChunk[k],i=c.indexOf('SHADOWMAP_TYPE_PCF )'),j=c.indexOf('SHADOWMAP_TYPE_PCF_SOFT',i);T.ShaderChunk[k]=c.slice(0,i)+c.slice(i,j).split('\n').filter(l=>!/texture2DCompare/.test(l)||!/dx2|dx3|dy2|dy3/.test(l)).join('\n').replace('17.0','9.0')+c.slice(j)}
const mob=Math.min(innerWidth,innerHeight)<600||(navigator.maxTouchPoints>2&&innerWidth<1100),calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
const noise=`float h21(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){float a=.5,s=0.;for(int i=0;i<${mob?4:6};i++){s+=a*vn(p);p=mat2(1.6,1.2,-1.2,1.6)*p+17.1;a*=.5;}return s;}`;
const sky={uT:{value:0},uStorm:{value:1},uFlash:{value:0},uFD:{value:new T.Vector3(0,.3,-1)},uBow:{value:.05},uO:{value:new T.Vector3(.05,.36,-1).normalize()},uGl:{value:1},uDusk:{value:0},uRing:{value:1}};
const skyMat=new T.ShaderMaterial({side:T.BackSide,depthWrite:false,depthTest:false,uniforms:sky,vertexShader:`varying vec3 vD;void main(){vD=position;vec4 p=projectionMatrix*mat4(mat3(modelViewMatrix))*vec4(position,1.);gl_Position=p.xyww;}`,
fragmentShader:`varying vec3 vD;uniform float uT,uStorm,uFlash;uniform vec3 uFD;uniform float uBow,uGl,uDusk,uRing;uniform vec3 uO;${noise}
vec3 spec(float t){return clamp(vec3(1.5-abs(4.*t-.5)*1.3,1.5-abs(4.*t-1.9)*1.1,1.5-abs(4.*t-3.2)*1.2),0.,1.);}
void main(){vec3 d=normalize(vD);float h=max(d.y,0.);
 vec3 O=uO,OR=normalize(vec3(-O.z,0.,O.x)),OU=cross(OR,O);float ang=acos(clamp(dot(d,O),-1.,1.));
 vec2 p=d.xz/(h+.24);vec2 w=vec2(fbm(p*.7+uT*.006),fbm(p*.7+9.-uT*.005));
 float n=fbm(p*1.05+w*1.7+vec2(uT*.008,0.)),n2=fbm(p*2.7+w*2.4-vec2(0.,uT*.012));
 vec3 sb=mix(vec3(.30,.215,.150),vec3(.050,.048,.070),smoothstep(0.,.42,h)),cb=mix(vec3(.90,.58,.32),vec3(.115,.225,.36),smoothstep(0.,.55,h));
 vec3 base=mix(cb,sb,uStorm);
 float lit=pow(max(0.,dot(d,O)),5.);
 vec3 dark=mix(vec3(.42,.38,.40),vec3(.030,.030,.044),uStorm),lite=mix(vec3(1.05,.86,.66),vec3(.205,.155,.130),uStorm)+lit*vec3(.42,.33,.27);
 float cov=mix(smoothstep(.50,.78,n),smoothstep(.22,.56,n),uStorm);
 vec3 c=mix(base,mix(dark,lite,pow(clamp(n*.7+n2*.55,0.,1.),2.4)),cov*mix(.75,.95,uStorm));
 float rim=ang+(n-.5)*.34+(n2-.5)*.10;float open=smoothstep(.46,.06,rim);
 float a=atan(dot(d,OR),dot(d,OU));float ray=pow(abs(sin(a*9.+fbm(vec2(a*3.,uT*.05))*5.)),5.)*exp(-ang*3.4);
 float fac=vn(vec2(a*5.+fbm(p*.6)*2.,ang*15.+a*2.))*vn(vec2(a*11.+4.,ang*9.-a*3.));
 vec3 crys=vec3(.40,.54,.80)*(.30+1.5*fac);
 c=mix(c,crys,open*.78*uGl);c+=ray*vec3(.62,.62,.70)*mix(.30,.34,uStorm)*uGl*(1.-uDusk*.85);
 c=mix(c,c*vec3(1.12,.80,.70)+exp(-ang*1.5)*vec3(.26,.085,.0),uDusk);c+=exp(-ang*ang*mix(150.,1100.,uDusk))*mix(vec3(2.5,2.9,3.9),vec3(5.5,2.5,.75),uDusk)+exp(-ang*8.5)*mix(vec3(.42,.46,.60),vec3(1.25,.50,.12),uDusk)*uGl;
 /* 빛 둘레를 감싼 불의 고리: 에스겔 1장 27절 */
 if(uRing>.01&&ang<.42){vec2 cq=normalize(vec2(dot(d,OR),dot(d,OU))+1e-5);float fr=0.;for(int i=0;i<2;i++){float k=float(i),r0=.262-.075*k,q=(ang-r0-.004*sin(uT*.6+k*2.))/(.060-.018*k);vec2 s1=cq*(9.+3.*k);float ln=vn(s1*1.7+vec2(uT*.5,-uT*.35))*.6+vn(s1*4.3-vec2(uT*.9,uT*.7))*.4;fr+=(smoothstep(-.12,.05,q)*exp(-max(q,0.)*(1.2+11.*(1.-ln)))*smoothstep(1.,.35,q)*(.10+1.9*ln*ln)+.22*exp(-q*q*90.))*(1.-.35*k);}
  c+=mix(vec3(.80,.20,.025),vec3(1.35,.66,.22),clamp(fr*.8,0.,1.))*fr*uRing*mix(.20,.80,uStorm)*(.75+.25*vn(cq*2.+uT*.3));}
 float t=(ang-.40)/.085;float rb=smoothstep(0.,.16,t)*smoothstep(1.,.84,t);c+=spec(clamp(1.-t,0.,1.))*rb*uBow;
 c+=uFlash*exp(-pow(acos(clamp(dot(d,normalize(uFD)),-1.,1.))*2.0,2.))*(.35+n2*1.6)*vec3(1.0,1.05,1.35);
 vec3 fogc=mix(vec3(.56,.40,.27),vec3(.135,.112,.105),uStorm);c=mix(fogc,c,smoothstep(-.03,.13,d.y));
 gl_FragColor=vec4(c,1.);}`});
const fogColor=(s,o)=>o.setRGB(.56+(.135-.56)*s,.40+(.112-.40)*s,.27+(.105-.27)*s);

function init(el){
 const r=new T.WebGLRenderer({antialias:false,powerPreference:'high-performance'});r.outputEncoding=T.LinearEncoding;r.toneMapping=T.NoToneMapping;r.shadowMap.enabled=true;r.shadowMap.type=T.PCFShadowMap;r.autoClear=true;el.prepend(r.domElement);
 const scene=new T.Scene(),cam=new T.PerspectiveCamera(42,1,.3,1400),skyScene=new T.Scene(),dome0=new T.Mesh(new T.SphereGeometry(1,40,24),skyMat),SR=new T.WebGLRenderTarget(4,4,{type:T.HalfFloatType,minFilter:T.LinearFilter,magFilter:T.LinearFilter,depthBuffer:false});dome0.frustumCulled=false;skyScene.add(dome0);
 // 하늘은 작게 그려 둔 뒤 크게 펴서 깔음
 const dome=new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({depthWrite:false,depthTest:false,uniforms:{t:{value:SR.texture}},vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,1.,1.);}',fragmentShader:'varying vec2 v;uniform sampler2D t;void main(){gl_FragColor=texture2D(t,v);}'}));dome.frustumCulled=false;dome.renderOrder=-10;scene.add(dome);
 scene.fog=new T.FogExp2(0,.004);fogColor(1,scene.fog.color);
 // 반사광 환경
 const es=new T.Scene();es.add(new T.Mesh(new T.SphereGeometry(20,24,16),new T.ShaderMaterial({side:T.BackSide,vertexShader:'varying vec3 v;void main(){v=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying vec3 v;void main(){float h=v.y;vec3 c=mix(vec3(.10,.062,.038),vec3(.62,.38,.20),smoothstep(-.6,.02,h));c=mix(c,vec3(.17,.17,.24),smoothstep(.02,.42,h));c=mix(c,vec3(.40,.46,.60),smoothstep(.55,1.,h));gl_FragColor=vec4(c,1.);}'})));
 const pan=(x,y,z,w,h,c)=>{const m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({color:new T.Color(...c),side:T.DoubleSide}));m.position.set(x,y,z);m.lookAt(0,0,0);es.add(m)};
 pan(0,9,-14,9,5,[7,7.6,9]);pan(-13,4,6,4,9,[6.5,3.9,1.9]);pan(12,3,9,3,7,[3.2,2.2,1.4]);pan(0,1.5,15,14,1.4,[1.8,1.2,.8]);pan(4,14,4,5,5,[1.6,1.8,2.4]);
 const pm=new T.PMREMGenerator(r),env=pm.fromScene(es,.035).texture;
 const hemi=new T.HemisphereLight('#9a9fb8','#6a4a30',.55),sun=new T.DirectionalLight('#ffdcb0',2.1),key=new T.DirectionalLight('#ffc48a',.85);
 sun.castShadow=true;sun.shadow.mapSize.set(mob?1024:1792,mob?1024:1792);sun.shadow.bias=-.0006;sun.shadow.normalBias=.035;Object.assign(sun.shadow.camera,{left:-19,right:19,top:19,bottom:-19,near:1,far:110});
 scene.add(hemi,sun,sun.target,key,key.target);
 // 번짐과 마무리
 const gi=r.getContext().getExtension('WEBGL_debug_renderer_info'),weak=mob||/Intel/i.test(gi?r.getContext().getParameter(gi.UNMASKED_RENDERER_WEBGL):'');
 const o={type:T.HalfFloatType,minFilter:T.LinearFilter,magFilter:T.LinearFilter},A=new T.WebGLRenderTarget(4,4,{...o,samples:weak?2:4}),L=[0,1,2,3].map(()=>[new T.WebGLRenderTarget(4,4,{...o,depthBuffer:false}),new T.WebGLRenderTarget(4,4,{...o,depthBuffer:false})]);
 const qs=new T.Scene(),qc=new T.OrthographicCamera(-1,1,1,-1,0,1),q=new T.Mesh(new T.PlaneGeometry(2,2));q.frustumCulled=false;qs.add(q);
 const vs='varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}',sm=(u,f)=>new T.ShaderMaterial({uniforms:u,vertexShader:vs,fragmentShader:f,depthTest:false,depthWrite:false});
 const br=sm({t:{value:null}},'varying vec2 v;uniform sampler2D t;void main(){vec3 c=min(texture2D(t,v).rgb,vec3(9.));float l=max(c.r,max(c.g,c.b));gl_FragColor=vec4(c*smoothstep(.72,1.7,l),1.);}'),
 bl=sm({t:{value:null},d:{value:new T.Vector2()}},'varying vec2 v;uniform sampler2D t;uniform vec2 d;void main(){vec3 c=texture2D(t,v).rgb*.227;c+=(texture2D(t,v+d*1.385).rgb+texture2D(t,v-d*1.385).rgb)*.316;c+=(texture2D(t,v+d*3.231).rgb+texture2D(t,v-d*3.231).rgb)*.0703;gl_FragColor=vec4(c,1.);}'),
 fi=sm({t:{value:null},a:{value:null},b:{value:null},c:{value:null},e:{value:null},x:{value:1.12},k:{value:0}},`varying vec2 v;uniform sampler2D t,a,b,c,e;uniform float x,k;float h(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5);}
 vec3 aces(vec3 q){q*=.62;return clamp((q*(2.51*q+.03))/(q*(2.43*q+.59)+.14),0.,1.);}
 void main(){vec3 s=texture2D(t,v).rgb+texture2D(a,v).rgb*.22+texture2D(b,v).rgb*.22+texture2D(c,v).rgb*.20+texture2D(e,v).rgb*.18;vec2 p=v-.5;s*=1.-dot(p,p)*.62;s=aces(s*x);
 float l=dot(s,vec3(.3,.59,.11));s=mix(vec3(l),s,1.08);s=mix(s*vec3(.93,.97,1.07),s*vec3(1.04,1.,.95),smoothstep(.05,.55,l));
 s=mix(12.92*s,1.055*pow(max(s,vec3(0.)),vec3(1./2.4))-.055,step(.0031308,s));s+=(h(v*913.+k)-.5)*.016;gl_FragColor=vec4(s,1.);}`);
 let W=0,H=0,Q=1,act={scene,cam};const quality=q=>{Q=q;size()},size=()=>{const w=el.clientWidth||innerWidth,h=el.clientHeight||innerHeight;if(!w||!h)return;const pr=Math.min(devicePixelRatio||1,1.75,Math.sqrt((mob?9e5:1.45e6)/(w*h)))*Q;r.setPixelRatio(pr);r.setSize(w,h);for(const q of[cam,act.cam]){q.aspect=w/h;q.updateProjectionMatrix()}W=Math.round(w*pr);H=Math.round(h*pr);A.setSize(W,H);SR.setSize(Math.max(2,Math.round(w*.42)),Math.max(2,Math.round(h*.42)));let a=W>>2,b=H>>2;for(const p of L){p[0].setSize(Math.max(2,a),Math.max(2,b));p[1].setSize(Math.max(2,a),Math.max(2,b));a>>=1;b>>=1}};
 const pass=(m,to)=>{q.material=m;r.setRenderTarget(to);r.render(qs,qc)};
 r.shadowMap.autoUpdate=false;let odd=0;const render=()=>{if(++odd%(act.scene===scene?2:3)===0)r.shadowMap.needsUpdate=true;r.setRenderTarget(SR);const nu=r.shadowMap.needsUpdate;r.shadowMap.needsUpdate=false;r.render(skyScene,act.cam);r.shadowMap.needsUpdate=nu;r.setRenderTarget(A);r.render(act.scene,act.cam);br.uniforms.t.value=A.texture;pass(br,L[0][0]);
  L.forEach((p,i)=>{if(i){bl.uniforms.t.value=L[i-1][0].texture;bl.uniforms.d.value.set(0,0);pass(bl,p[0])}const w=p[0].width,h=p[0].height;for(let n=0;n<(i?2:1);n++){bl.uniforms.t.value=p[0].texture;bl.uniforms.d.value.set((1+n)/w,0);pass(bl,p[1]);bl.uniforms.t.value=p[1].texture;bl.uniforms.d.value.set(0,(1+n)/h);pass(bl,p[0])}});
  const u=fi.uniforms;u.t.value=A.texture;u.a.value=L[0][0].texture;u.b.value=L[1][0].texture;u.c.value=L[2][0].texture;u.e.value=L[3][0].texture;u.k.value=(u.k.value+.137)%1;pass(fi,null);};
 const light=(s,f)=>{sky.uStorm.value=s;fogColor(s,scene.fog.color);const m=(a,b)=>b+(a-b)*s;
  sun.color.setRGB(1,m(.80,.80),m(.60,.56));sun.intensity=m(1.65,2.45);hemi.intensity=m(.42,.80);key.intensity=m(.62,.6);fi.uniforms.x.value=m(1.12,.98);
  sun.target.position.copy(f);sun.position.set(f.x-26,f.y+34,f.z-22);key.target.position.copy(f);key.position.set(f.x+m(14,20),f.y+16,f.z+34)};
 /* 관람 장면: 같은 하늘과 마무리를 쓰되 빛과 눈은 따로 둠 */
 const mk=()=>{const sc=new T.Scene(),cm=new T.PerspectiveCamera(60,1,.14,9000),d=new T.Mesh(dome.geometry,dome.material);d.frustumCulled=false;d.renderOrder=-10;sc.add(d);sc.fog=new T.FogExp2(0,.001);fogColor(0,sc.fog.color);const hm=new T.HemisphereLight('#aebbd4','#7d6648',.86),s=new T.DirectionalLight('#ffe0b4',2.02);s.castShadow=true;s.shadow.mapSize.set(mob?1024:2048,mob?1024:2048);s.shadow.bias=-.0007;s.shadow.normalBias=.06;Object.assign(s.shadow.camera,{left:-42,right:42,top:42,bottom:-42,near:10,far:330});sc.add(hm,s,s.target);return{scene:sc,cam:cm,hemi:hm,sun:s}},use=o=>{act=o||{scene,cam};if(!o){sky.uO.value.set(.05,.36,-1).normalize();sky.uGl.value=1;sky.uDusk.value=0}sky.uRing.value=o?0:1;fi.uniforms.x.value=o?1.02:1.12;size()};
 new ResizeObserver(size).observe(el);size();
 return{r,scene,cam,env,sun,hemi,key,render,size,quality,light,A,sky,fin:fi,mk,use}}
return{init,mob,calm,noise,sky}})();
