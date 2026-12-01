// 가설계 투시도(상상도) — 해 질 녘, 창 불빛·외곽 조명·가로등·수목
// make(D,{w,h}) → canvas.  D = BZ.rdData() 결과 (img, W, H, mpp, zones, strips, bld[{q,f}], flh)
const T0='https://cdn.jsdelivr.net/npm/three@0.160.0';
export async function make(D,opt){opt=opt||{};
 const THREE=await import(T0+'/+esm');
 const {EffectComposer}=await import(T0+'/examples/jsm/postprocessing/EffectComposer.js/+esm');
 const {RenderPass}=await import(T0+'/examples/jsm/postprocessing/RenderPass.js/+esm');
 const {UnrealBloomPass}=await import(T0+'/examples/jsm/postprocessing/UnrealBloomPass.js/+esm');
 const {OutputPass}=await import(T0+'/examples/jsm/postprocessing/OutputPass.js/+esm');
 const VW=opt.w||2400,VH=opt.h||1700,PL=!!opt.plan;
 let sd=opt.seed||11;const R=()=>{sd=(sd*16807)%2147483647;return(sd-1)/2147483646};
 const m=D.mpp,flh=D.flh||2.9;
 const pip=(p,V)=>{let c=false;for(let i=0,j=V.length-1;i<V.length;j=i++){if(((V[i][1]>p[1])!==(V[j][1]>p[1]))&&(p[0]<(V[j][0]-V[i][0])*(p[1]-V[i][1])/(V[j][1]-V[i][1])+V[i][0]))c=!c}return c};
 const ctr=V=>[V.reduce((a,p)=>a+p[0],0)/V.length,V.reduce((a,p)=>a+p[1],0)/V.length];
 const sc=(V,k)=>{const c=ctr(V);return V.map(p=>[c[0]+(p[0]-c[0])*k,c[1]+(p[1]-c[1])*k])};
 const grow=(V,d)=>{const c=ctr(V);return V.map(p=>{const dx=p[0]-c[0],dy=p[1]-c[1],l=Math.hypot(dx,dy)||1;return[p[0]+dx/l*d,p[1]+dy/l*d]})};
 const ZS=D.zones,SP=D.strips||[],BQ=D.bld.map(b=>b.q);
 const bc=ctr(BQ.map(ctr));               // 동들의 가운데
 const W=p=>[(p[0]-bc[0])*m,(p[1]-bc[1])*m];let FOUNT=null;

 const ren=new THREE.WebGLRenderer({antialias:true,preserveDrawingBuffer:true,alpha:false});
 ren.setPixelRatio(1);ren.setSize(VW,VH,false);ren.shadowMap.enabled=true;ren.shadowMap.type=THREE.PCFSoftShadowMap;
 ren.toneMapping=THREE.ACESFilmicToneMapping;ren.toneMappingExposure=opt.ex||.95;ren.outputColorSpace=THREE.SRGBColorSpace;
 const scene=new THREE.Scene();
 const HOR='#46506a';if(!PL)scene.fog=new THREE.FogExp2(HOR,opt.fog||0.00095);else scene.background=new THREE.Color('#eceee8');
 const ct=(c)=>{const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;return t};
 const cv=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c};

 // ── 하늘 (위: 짙은 남색 → 지평선: 노을)
 {const c=cv(8,1024),g=c.getContext('2d'),gr=g.createLinearGradient(0,0,0,1024);
  gr.addColorStop(0,'#07101f');gr.addColorStop(.25,'#122444');gr.addColorStop(.38,'#253c63');gr.addColorStop(.45,'#4a5878');gr.addColorStop(.485,'#9a7a78');gr.addColorStop(.497,'#d39468');gr.addColorStop(.503,HOR);gr.addColorStop(1,'#20262f');
  g.fillStyle=gr;g.fillRect(0,0,8,1024);
  const sky=new THREE.Mesh(new THREE.SphereGeometry(7000,48,24),new THREE.MeshBasicMaterial({map:ct(c),side:THREE.BackSide,fog:false}));if(!PL)scene.add(sky);
  // 유리 반사용 환경
  const pm=new THREE.PMREMGenerator(ren),es=new THREE.Scene();es.add(sky.clone());scene.environment=pm.fromScene(es,0.04).texture;}

 // ── 바닥 (위성 사진을 어둡게 + 단지 조경)
 const img=await new Promise((ok,no)=>{const i=new Image();i.onload=()=>ok(i);i.onerror=no;i.src=D.img});
 const S2=2,GW=D.W*S2,GH=D.H*S2,px=S2/m;
 const gc=cv(GW,GH),g=gc.getContext('2d'),ec=cv(GW,GH),e=ec.getContext('2d');e.fillStyle='#000';e.fillRect(0,0,GW,GH);
 g.drawImage(img,0,0,GW,GH);
 g.globalCompositeOperation='saturation';g.fillStyle=PL?'rgba(128,128,128,.75)':'rgba(128,128,128,.6)';g.fillRect(0,0,GW,GH);
 g.globalCompositeOperation='multiply';g.fillStyle=PL?'#d8d6d0':'#7c88a3';g.fillRect(0,0,GW,GH);if(PL){g.globalCompositeOperation='screen';g.fillStyle='rgba(120,120,115,.35)';g.fillRect(0,0,GW,GH)}
 g.globalCompositeOperation='source-over';
 const FAR='#262c37';
 if(!PL){const f=Math.min(GW,GH)*0.18;[[0,0,f,0],[GW,0,GW-f,0],[0,0,0,f],[0,GH,0,GH-f]].forEach(a=>{const gr=g.createLinearGradient(a[0],a[1],a[2],a[3]);gr.addColorStop(0,FAR);gr.addColorStop(1,'rgba(38,44,55,0)');g.fillStyle=gr;g.fillRect(0,0,GW,GH)})}
 const path=(ctx,V)=>{ctx.beginPath();V.forEach((p,i)=>ctx[i?'lineTo':'moveTo'](p[0]*S2,p[1]*S2));ctx.closePath()};
 const glow=(x,y,r,col,a)=>{const gr=e.createRadialGradient(x,y,0,x,y,r);gr.addColorStop(0,`rgba(${col},${a})`);gr.addColorStop(1,'rgba(0,0,0,0)');e.fillStyle=gr;e.fillRect(x-r,y-r,2*r,2*r)};
 // 주변 도시 불빛 (사진의 밝은 곳 = 도로·지붕)
 {const id=g.getImageData(0,0,GW,GH).data;for(let n=0;n<4200;n++){const x=R()*GW,y=R()*GH;if(ZS.some(V=>pip([x/S2,y/S2],sc(V,1.06))))continue;const k=(Math.floor(y)*GW+Math.floor(x))*4;if(id[k]+id[k+1]+id[k+2]<300)continue;
  glow(x,y,(1+R()*2.2)*px,`255,${185+R()*55|0},${110+R()*70|0}`,.25+R()*.45)}}
 const SL=[];ZS.forEach(V=>{const O=grow(V,11/m);g.lineJoin='round';path(g,O);g.strokeStyle=PL?'#6d7076':'#23262c';g.lineWidth=13*px;g.stroke();path(g,O);g.strokeStyle='rgba(235,220,170,.45)';g.lineWidth=.5*px;g.setLineDash([4*px,4*px]);g.stroke();g.setLineDash([]);
  const O2=grow(V,4/m);for(let i=0;i<O2.length;i++){const a=O2[i],b=O2[(i+1)%O2.length],n=Math.max(1,Math.floor(Math.hypot(b[0]-a[0],b[1]-a[1])*m/24));for(let k=0;k<n;k++){const t=k/n,p=[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t];SL.push(p);glow(p[0]*S2,p[1]*S2,16*px,'255,196,120',.55)}}});
 ZS.forEach(V=>{
  g.save();path(g,V);g.clip();g.fillStyle='#4f7040';g.fillRect(0,0,GW,GH);
  for(let n=0;n<14000;n++){const x=R()*GW,y=R()*GH;g.fillStyle=`rgba(${55+R()*45|0},${90+R()*50|0},${45+R()*20|0},.32)`;g.fillRect(x,y,2+R()*6,2+R()*6)}
  for(let n=0;n<60;n++){const x=R()*GW,y=R()*GH,r=(3+R()*5)*px;g.fillStyle=['#8a5a6a','#b08a4a','#7a6a8a','#a86a4a'][n%4];g.globalAlpha=.55;g.beginPath();g.ellipse(x,y,r,r*.6,R()*3,0,7);g.fill();g.globalAlpha=1}
  // 순환 보행로
  g.lineJoin='round';path(g,sc(V,0.93));g.strokeStyle='#b4ab98';g.lineWidth=5*px;g.stroke();
  g.restore();
  path(g,V);g.strokeStyle='#2c4024';g.lineWidth=3.2*px;g.stroke();});
 // 동 사이 산책길 (가까운 동끼리 곡선으로 잇기)
 const BC=BQ.map(ctr),BOL=[];
 g.strokeStyle='#bdb3a0';g.lineCap='round';
 BC.forEach((a,i)=>{const nb=BC.map((b,j)=>[j,Math.hypot(b[0]-a[0],b[1]-a[1])]).filter(x=>x[0]>i).sort((x,y)=>x[1]-y[1]).slice(0,2);
  nb.forEach(x=>{const b=BC[x[0]],mx=(a[0]+b[0])/2+(R()-.5)*14/m,my=(a[1]+b[1])/2+(R()-.5)*14/m;g.lineWidth=2.6*px;g.beginPath();g.moveTo(a[0]*S2,a[1]*S2);g.quadraticCurveTo(mx*S2,my*S2,b[0]*S2,b[1]*S2);g.stroke();
   for(let t=.1;t<.95;t+=.12){const q=[(1-t)*(1-t)*a[0]+2*(1-t)*t*mx+t*t*b[0],(1-t)*(1-t)*a[1]+2*(1-t)*t*my+t*t*b[1]];glow(q[0]*S2,q[1]*S2,5*px,'255,200,135',.6);BOL.push(q)}})});
 // 공공기여 공원: 연못·광장·산책길
 SP.forEach(V=>{g.save();path(g,V);g.clip();g.fillStyle='#4f6c3e';g.fillRect(0,0,GW,GH);
  const c=ctr(V);g.fillStyle='#c8bea8';g.beginPath();g.ellipse(c[0]*S2,c[1]*S2,16*px,11*px,0,0,7);g.fill();
  g.fillStyle='#22384a';g.beginPath();g.ellipse((c[0]+6/m)*S2,(c[1]+1/m)*S2,9*px,5.5*px,.3,0,7);g.fill();glow((c[0]+6/m)*S2,(c[1]+1/m)*S2,10*px,'140,200,255',.35);
  g.restore()});
 {let best=null;for(let n=0;n<400;n++){const V=ZS[0],xs=V.map(p=>p[0]),ys=V.map(p=>p[1]),p=[Math.min(...xs)+R()*(Math.max(...xs)-Math.min(...xs)),Math.min(...ys)+R()*(Math.max(...ys)-Math.min(...ys))];if(!pip(p,sc(V,.8)))continue;const dmin=Math.min(...BC.map(b=>Math.hypot(b[0]-p[0],b[1]-p[1])))*m;if(!best||dmin>best[1])best=[p,dmin]}
  if(best&&best[1]>24){const c=best[0],r=Math.min(18,best[1]*.45);g.fillStyle='#cfc4ae';g.beginPath();g.arc(c[0]*S2,c[1]*S2,r*px,0,7);g.fill();g.fillStyle='#1d3346';g.beginPath();g.arc(c[0]*S2,c[1]*S2,r*.62*px,0,7);g.fill();
   FOUNT=[c,r+4];glow(c[0]*S2,c[1]*S2,r*.8*px,'120,190,255',.45);for(let a=0;a<6.28;a+=.52)glow((c[0]+Math.cos(a)*r*.8/m)*S2,(c[1]+Math.sin(a)*r*.8/m)*S2,3*px,'255,215,160',.9)}}
 // 동 앞마당 (석재 포장 + 줄눈)
 BQ.forEach(q=>{const G=grow(q,8/m);path(g,G);g.fillStyle='#bfb6a4';g.fill();
  g.save();path(g,G);g.clip();g.strokeStyle='rgba(90,80,65,.25)';g.lineWidth=.6;const c=ctr(G);for(let k=-40;k<=40;k+=1.2){g.beginPath();g.moveTo((c[0]+k/m*1.2)*S2-400,c[1]*S2-400);g.lineTo((c[0]+k/m*1.2)*S2+400,c[1]*S2+400);g.stroke()}g.restore();
  const cc=ctr(q);glow(cc[0]*S2,cc[1]*S2,30*px,'255,190,120',.6)});
 // 가로등 자리
 const LAMP=[];ZS.forEach(V=>{const L=sc(V,0.93);for(let i=0;i<L.length;i++){const a=L[i],b=L[(i+1)%L.length],len=Math.hypot(b[0]-a[0],b[1]-a[1])*m,n=Math.max(1,Math.floor(len/14));for(let k=0;k<n;k++){const t=k/n,p=[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t];LAMP.push(p);glow(p[0]*S2,p[1]*S2,8*px,'255,205,140',.85)}}});
 const GWm=D.W*m,GHm=D.H*m,ox=(D.W/2-bc[0])*m,oz=(D.H/2-bc[1])*m;
 {const gm=new THREE.Mesh(new THREE.PlaneGeometry(GWm,GHm),new THREE.MeshStandardMaterial({map:ct(gc),emissiveMap:ct(ec),emissive:0xffffff,emissiveIntensity:PL?0:1.5,roughness:1}));
  gm.rotation.x=-Math.PI/2;gm.position.set(ox,0,oz);gm.receiveShadow=true;scene.add(gm);
  const far=new THREE.Mesh(new THREE.PlaneGeometry(30000,30000),new THREE.MeshStandardMaterial({color:FAR,roughness:1}));far.rotation.x=-Math.PI/2;far.position.y=-0.2;scene.add(far);}

 // ── 먼 도시 (안개 속 건물과 창 불빛)
 if(!PL){const c=cv(64,256),x=c.getContext('2d'),c2=cv(64,256),y=c2.getContext('2d');x.fillStyle='#3d4556';x.fillRect(0,0,64,256);y.fillStyle='#000';y.fillRect(0,0,64,256);
  for(let r=0;r<64;r++)for(let k=0;k<8;k++){x.fillStyle='#2a3140';x.fillRect(k*8+2,r*4+1,5,2);if(R()<.28){const col=R()<.7?'255,205,140':'255,236,200';y.fillStyle=`rgba(${col},${.5+R()*.5})`;y.fillRect(k*8+2,r*4+1,5,2)}}
  const mt=new THREE.MeshStandardMaterial({map:ct(c),emissiveMap:ct(c2),emissive:0xffffff,emissiveIntensity:1.2,roughness:.9}),N=1400,im=new THREE.InstancedMesh(new THREE.BoxGeometry(1,1,1),mt,N),M=new THREE.Matrix4();let n=0;
  for(let t=0;t<9000&&n<N;t++){const X=(R()-.5)*6000,Z=(R()-.5)*6000;if(Math.abs(X-ox)<GWm/2+120&&Math.abs(Z-oz)<GHm/2+120)continue;
   const tall=R()<.35,w=tall?16+R()*14:18+R()*30,d=tall?16+R()*12:14+R()*20,h=tall?45+R()*75:9+R()*25;
   M.compose(new THREE.Vector3(X,h/2,Z),new THREE.Quaternion().setFromEuler(new THREE.Euler(0,(R()-.5)*.4,0)),new THREE.Vector3(w,h,d));im.setMatrixAt(n++,M)}
  im.count=n;scene.add(im);}

 // ── 동 입면
 function facade(L,F,o){const bw=3.0,cols=Math.max(3,Math.round(L/bw)),PX=32,PY=30,U=3;
  const c=cv(cols*PX,F*PY),x=c.getContext('2d'),c2=cv(c.width,c.height),y=c2.getContext('2d');y.fillStyle='#000';y.fillRect(0,0,c.width,c.height);
  x.fillStyle='#ece7de';x.fillRect(0,0,c.width,c.height);{const wg=y.createLinearGradient(0,c.height,0,0);wg.addColorStop(0,'rgba(255,212,155,.26)');wg.addColorStop(.12,'rgba(255,208,150,.07)');wg.addColorStop(.45,'rgba(255,214,160,.05)');wg.addColorStop(.7,'rgba(255,218,168,.16)');wg.addColorStop(.88,'rgba(255,222,175,.38)');wg.addColorStop(1,'rgba(255,228,185,.62)');y.fillStyle=wg;y.fillRect(0,0,c.width,c.height)}
  const mid=Math.floor(cols/2),core=o.core?[mid-1,mid]:[];
  for(let f=0;f<F;f++){const fy=(F-1-f)*PY,crown=f>=F-2,base=f<2;
   for(let u=0;u*U<cols;u++){const on=R()<.2,col=['255,198,125','255,214,160','255,230,190','255,184,105'][Math.floor(R()*4)],a=.55+R()*.45;
    for(let k=u*U;k<Math.min(cols,(u+1)*U);k++){const X=k*PX;
     if(crown){x.fillStyle='#4e5862';x.fillRect(X,fy,PX,PY);continue}
     if(core.includes(k)){x.fillStyle='#2d3a4a';x.fillRect(X,fy,PX,PY);if(f%3!==1){y.fillStyle='rgba(225,236,255,.55)';y.fillRect(X+2,fy+2,PX-4,PY-4)}continue}
     const wx=X+2,ww=PX-4,wy=fy+3,wh=PY-9;
     if(base){x.fillStyle='#e6cfa6';x.fillRect(X+1,fy+1,PX-2,PY-2);y.fillStyle='rgba(255,205,140,1)';y.fillRect(X+1,fy+1,PX-2,PY-2);continue}
     x.fillStyle='#c9c4bb';x.fillRect(wx-1,wy-1,ww+2,wh+2);
     const gl=x.createLinearGradient(0,wy,0,wy+wh);gl.addColorStop(0,'#55688a');gl.addColorStop(.45,'#2c3a4e');gl.addColorStop(1,'#1a222d');x.fillStyle=gl;x.fillRect(wx,wy,ww,wh);
     if(on&&R()>.12){const aa=a*(0.55+R()*.25),tv=R()<.025;const ig=y.createLinearGradient(0,wy,0,wy+wh);ig.addColorStop(0,`rgba(${tv?'170,200,255':col},${aa})`);ig.addColorStop(1,`rgba(${tv?'120,150,230':col},${aa*.55})`);y.fillStyle=ig;y.fillRect(wx,wy,ww,wh);
      const xg=x.createLinearGradient(0,wy,0,wy+wh);xg.addColorStop(0,`rgba(${tv?'180,205,255':col},.95)`);xg.addColorStop(1,`rgba(${tv?'110,140,210':col},.7)`);x.fillStyle=xg;x.fillRect(wx,wy,ww,wh);
      const cr=R();if(cr<.3){x.fillStyle='rgba(120,88,60,.45)';x.fillRect(wx,wy,ww*.22,wh);x.fillRect(wx+ww*.78,wy,ww*.22,wh);y.fillStyle='rgba(0,0,0,.4)';y.fillRect(wx,wy,ww*.22,wh);y.fillRect(wx+ww*.78,wy,ww*.22,wh)}
      else if(cr<.45){x.fillStyle='rgba(90,70,50,.35)';for(let b=wy+2;b<wy+wh;b+=3)x.fillRect(wx,b,ww,1);}}
     else if(R()<.15){x.fillStyle='rgba(255,220,170,.12)';x.fillRect(wx,wy,ww,wh*.4)}
     x.fillStyle='rgba(200,196,188,.9)';x.fillRect(wx+ww/2-1,wy,2,wh);x.fillRect(wx,wy+wh*.28,ww,1);y.fillStyle='rgba(0,0,0,1)';y.fillRect(wx+ww/2-1,wy,2,wh);
    }}
   if(!crown){x.fillStyle='#f7f4ee';x.fillRect(0,fy+PY-6,c.width,3);x.fillStyle='rgba(150,170,190,.5)';x.fillRect(0,fy+PY-9,c.width,3)}}
  // 꼭대기 세로 조명
  for(let k=0;k<=cols;k+=1){const X=Math.min(c.width-2,k*PX);if(k%2)continue;y.fillStyle='rgba(255,232,190,1)';y.fillRect(X,0,2,2*PY);x.fillStyle='#fff0d8';x.fillRect(X,0,2,2*PY)}
  y.fillStyle='rgba(255,226,175,1)';y.fillRect(0,2*PY-3,c.width,3);
  // 모서리 세로 조명
  y.fillStyle='rgba(255,224,170,.8)';y.fillRect(0,0,3,c.height);y.fillRect(c.width-3,0,3,c.height);
  return new THREE.MeshStandardMaterial({map:ct(c),emissiveMap:ct(c2),emissive:0xffffff,emissiveIntensity:PL?0:(opt.ei||1.3),roughness:.42,metalness:.08,envMapIntensity:.7})}
 const roofM=new THREE.MeshStandardMaterial({color:PL?'#f2f0ea':'#3c4249',roughness:.9}),darkM=new THREE.MeshStandardMaterial({color:PL?'#7b848b':'#2b3036',roughness:.6}),
  lightM=PL?new THREE.MeshStandardMaterial({color:'#8d969c'}):new THREE.MeshBasicMaterial({color:'#ffe3b4'}),slabM=new THREE.MeshStandardMaterial({color:'#f1ede6',roughness:.6});
 const addBox=(w,h,d,x,yy,z,an,mat,cs)=>{const ms=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),mat);ms.position.set(x,yy,z);ms.rotation.y=-an;if(cs){ms.castShadow=true;ms.receiveShadow=true}scene.add(ms);return ms};
 const BAL=[],RAIL=[],FIN=[];
 const off=(c,an,a,b)=>[c[0]+Math.cos(an)*a-Math.sin(an)*b,c[1]+Math.sin(an)*a+Math.cos(an)*b];
 D.bld.forEach((b,i)=>{const P=b.q.map(W),e0=[P[1][0]-P[0][0],P[1][1]-P[0][1]],e1=[P[2][0]-P[1][0],P[2][1]-P[1][1]];let L0=Math.hypot(...e0),L1=Math.hypot(...e1),an=Math.atan2(e0[1],e0[0]);
  const c=ctr(P),F=b.f,H=F*flh,tower=Math.max(L0,L1)/Math.min(L0,L1)<1.6;
  const parts=tower?[[L0,L1*.62,0,0],[L0*.62,L1,0,0]]:[[L0*.36,L1,-L0*.32,0],[L0*.3,L1*.86,0,-L1*.07],[L0*.36,L1,L0*.32,0]];
  parts.forEach((pt,j)=>{const [w,d,dx,dz]=pt,q=off(c,an,dx,dz);
   const mats=[facade(d,F,{core:j===0}),facade(d,F,{}),roofM,roofM,facade(w,F,{core:j===1||!tower}),facade(w,F,{})];
   addBox(w,H,d,q[0],H/2,q[1],an,mats,true);
   if(!PL){const ax=tower?(j===0?'z':'x'):'z',span=ax==='z'?w:d,half=ax==='z'?d/2:w/2;
    [1,-1].forEach(sg=>{for(let f=2;f<F-2;f++){const yy=f*flh;
      const lp=ax==='z'?[0,sg*(half+.55)]:[sg*(half+.55),0],rp=ax==='z'?[0,sg*(half+1.08)]:[sg*(half+1.08),0],P1=off(q,an,lp[0],lp[1]),P2=off(q,an,rp[0],rp[1]);
      BAL.push([P1[0],yy,P1[1],ax==='z'?span*.94:1.1,.2,ax==='z'?1.1:span*.94,an]);RAIL.push([P2[0],yy+.6,P2[1],ax==='z'?span*.94:.05,1.0,ax==='z'?.05:span*.94,an])}
     const nf=Math.max(2,Math.round(span/9));for(let k=0;k<=nf;k++){const t=-span*.47+span*.94*k/nf,lp=ax==='z'?[t,sg*(half+.6)]:[sg*(half+.6),t],P=off(q,an,lp[0],lp[1]),h0=2*flh,h1=(F-2)*flh;
      FIN.push([P[0],(h0+h1)/2,P[1],ax==='z'?.32:1.25,h1-h0,ax==='z'?1.25:.32,an])}})}
   // 꼭대기 조명 틀
   const fh=4.5;[[w/2,0,.5,d+.4],[-w/2,0,.5,d+.4],[0,d/2,w+.4,.5],[0,-d/2,w+.4,.5]].forEach(r=>{const z=off(q,an,r[0],r[1]);addBox(r[2],.35,r[3],z[0],H+fh,z[1],an,lightM);addBox(r[2],.6,r[3],z[0],H+fh+.45,z[1],an,darkM)});
   [[w/2,d/2],[w/2,-d/2],[-w/2,d/2],[-w/2,-d/2]].forEach(r=>{const z=off(q,an,r[0],r[1]);addBox(.5,fh,.5,z[0],H+fh/2,z[1],an,darkM)});
   // 저층 캐노피
   addBox(w+2.4,.45,d+2.4,q[0],2*flh+.2,q[1],an,slabM,true)});
  addBox(L0*.3,4,L1*.3,c[0],H+2,c[1],an,darkM,true);
 });
 // ── 발코니·난간·벽기둥 (한꺼번에)
 {const M=new THREE.Matrix4(),Qt=new THREE.Quaternion(),E0=new THREE.Euler(),put=(L,mat,cs)=>{if(!L.length)return;const im=new THREE.InstancedMesh(new THREE.BoxGeometry(1,1,1),mat,L.length);L.forEach((b,i)=>{E0.set(0,-b[6],0);Qt.setFromEuler(E0);M.compose(new THREE.Vector3(b[0],b[1],b[2]),Qt,new THREE.Vector3(b[3],b[4],b[5]));im.setMatrixAt(i,M)});if(cs){im.castShadow=true;im.receiveShadow=true}scene.add(im)};
  put(BAL,new THREE.MeshStandardMaterial({color:'#efebe4',roughness:.55,emissive:'#4a3a28',emissiveIntensity:.25}),true);{const fc=cv(4,256),fg=fc.getContext('2d'),gr=fg.createLinearGradient(0,0,0,256);gr.addColorStop(0,'#fff1d6');gr.addColorStop(.25,'#c9a878');gr.addColorStop(.6,'#3a2c1c');gr.addColorStop(.92,'#2a2016');gr.addColorStop(1,'#a98c66');fg.fillStyle=gr;fg.fillRect(0,0,4,256);
   put(FIN,new THREE.MeshStandardMaterial({color:'#e6e1d8',roughness:.6,emissive:'#ffd9a8',emissiveIntensity:1.1,emissiveMap:ct(fc)}),true)}
  put(RAIL,new THREE.MeshStandardMaterial({color:'#a9bdd0',roughness:.08,metalness:.3,transparent:true,opacity:.3,depthWrite:false}),false)}
 // ── 나무
 {const pts=[];ZS.forEach(V=>{const xs=V.map(p=>p[0]),ys=V.map(p=>p[1]),stp=4.8/m;for(let yy=Math.min(...ys);yy<Math.max(...ys);yy+=stp)for(let xx=Math.min(...xs);xx<Math.max(...xs);xx+=stp){const p=[xx+(R()-.5)*stp,yy+(R()-.5)*stp];
   if(!pip(p,sc(V,0.978)))continue;if(BQ.some(q=>pip(p,grow(q,10/m))))continue;if(pip(p,sc(V,0.95))&&!pip(p,sc(V,0.91)))continue;
   if(FOUNT&&Math.hypot(p[0]-FOUNT[0][0],p[1]-FOUNT[0][1])*m<FOUNT[1])continue;const park=SP.some(S=>pip(p,S));if(PL&&R()<.45)continue;if(park){const c=ctr(SP[0]);if(Math.hypot(p[0]-c[0]-3/m,p[1]-c[1])<20/m)continue}if(!park&&R()<.42)continue;pts.push([p,park])}});
  const cols=(PL?['#5f8a4a','#6c9654','#527d45','#7aa35c','#5a8550']:['#35552f','#406236','#2d4a2d','#4b6b3a','#3a5a42']).map(c=>new THREE.Color(c));
  const A=new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1,2),new THREE.MeshStandardMaterial({roughness:.95,emissive:'#3b4a22',emissiveIntensity:PL?0:.35}),pts.length),
   B=new THREE.InstancedMesh(new THREE.ConeGeometry(1,1,8),new THREE.MeshStandardMaterial({roughness:.95,emissive:'#33441f',emissiveIntensity:PL?0:.3}),pts.length),
   TR=new THREE.InstancedMesh(new THREE.CylinderGeometry(.15,.22,1,5),new THREE.MeshStandardMaterial({color:'#3a2e24'}),pts.length),M=new THREE.Matrix4();let na=0,nb=0;
  pts.forEach((q,i)=>{if(R()<.35)glow(q[0][0]*S2,q[0][1]*S2,4.5*px,'255,214,150',.75);const w=W(q[0]),cone=R()<.25,r=1.6+R()*2,h=cone?r*2.6:r*(1.05+R()*.4);
   M.compose(new THREE.Vector3(w[0],cone?2+h/2:2.3+h*.75,w[1]),new THREE.Quaternion().setFromEuler(new THREE.Euler(0,R()*6,0)),new THREE.Vector3(r,h,r));
   if(cone){B.setMatrixAt(nb,M);B.setColorAt(nb++,cols[Math.floor(R()*5)])}else{A.setMatrixAt(na,M);A.setColorAt(na++,cols[Math.floor(R()*5)])}
   M.compose(new THREE.Vector3(w[0],1.3,w[1]),new THREE.Quaternion(),new THREE.Vector3(1,2.6,1));TR.setMatrixAt(i,M)});
  A.count=na;B.count=nb;[A,B].forEach(t=>{t.castShadow=true;t.receiveShadow=true;scene.add(t)});scene.add(TR);}
 // ── 가로등
 {LAMP.push(...SL);const N=LAMP.length,pole=new THREE.InstancedMesh(new THREE.CylinderGeometry(.07,.09,4,5),darkM,N),bulb=new THREE.InstancedMesh(new THREE.SphereGeometry(.3,8,6),new THREE.MeshBasicMaterial({color:'#ffd8a0'}),N),M=new THREE.Matrix4();
  LAMP.forEach((p,i)=>{const w=W(p);M.makeTranslation(w[0],2,w[1]);pole.setMatrixAt(i,M);M.makeTranslation(w[0],4.1,w[1]);bulb.setMatrixAt(i,M)});scene.add(pole);scene.add(bulb);}

 // ── 빛
 scene.add(PL?new THREE.HemisphereLight('#ffffff','#9a9484',1.8):new THREE.HemisphereLight('#8ea2c8','#2a2630',opt.hl||1.0));
 const sun=PL?new THREE.DirectionalLight('#fff3df',2.4):new THREE.DirectionalLight('#ffb07a',opt.sl||1.7);if(PL)sun.position.set(-170,560,190);else sun.position.set(-430,150,180);sun.castShadow=true;sun.shadow.mapSize.set(4096,4096);
 const s2=sun.shadow.camera;s2.left=-300;s2.right=300;s2.top=300;s2.bottom=-300;s2.near=10;s2.far=1600;sun.shadow.bias=-0.0003;sun.shadow.normalBias=.5;scene.add(sun);
 const fill=new THREE.DirectionalLight(PL?'#dfe8f5':'#7f9bd6',PL?.3:.4);fill.position.set(300,220,-200);scene.add(fill);

 // ── 카메라 (가까이, 낮게)
 const ext=Math.max(...BC.map(p=>Math.hypot((p[0]-bc[0])*m,(p[1]-bc[1])*m)));
 if(PL){ren.toneMappingExposure=1.0;
  const ZW=ZS.flat().map(W),A0=(()=>{const P=D.bld[0].q.map(W);return Math.atan2(P[1][1]-P[0][1],P[1][0]-P[0][0])})();
  let best=null;[A0,A0+Math.PI/2].forEach(a=>{const c=Math.cos(-a),s=Math.sin(-a),X=ZW.map(p=>p[0]*c-p[1]*s),Y=ZW.map(p=>p[0]*s+p[1]*c),w=Math.max(...X)-Math.min(...X),h=Math.max(...Y)-Math.min(...Y);if(h>w)return;const k=Math.min(VW/w,VH/h);if(!best||k>best.k)best={a,k,cx:(Math.max(...X)+Math.min(...X))/2,cy:(Math.max(...Y)+Math.min(...Y))/2,w,h}});
  if(!best){const a=A0+Math.PI/2,c=Math.cos(-a),s=Math.sin(-a),X=ZW.map(p=>p[0]*c-p[1]*s),Y=ZW.map(p=>p[0]*s+p[1]*c);best={a,k:Math.min(VW/(Math.max(...X)-Math.min(...X)),VH/(Math.max(...Y)-Math.min(...Y))),cx:(Math.max(...X)+Math.min(...X))/2,cy:(Math.max(...Y)+Math.min(...Y))/2}}
  const sx=VW/best.k*1.12/2,sy=VH/best.k*1.12/2,c=Math.cos(best.a),s=Math.sin(best.a),wx=best.cx*c-best.cy*s,wz=best.cx*s+best.cy*c;
  const oc=new THREE.OrthographicCamera(-sx,sx,sy,-sy,1,3000);oc.position.set(wx,1200,wz);// 화면 오른쪽 = 동의 긴 방향
  const up=new THREE.Vector3(s,0,-c);oc.up.copy(up);oc.lookAt(wx,0,wz);oc.updateMatrixWorld();oc.updateProjectionMatrix();
  ren.render(scene,oc);const out=cv(VW,VH);out.getContext('2d').drawImage(ren.domElement,0,0);
  const pj=v=>{const q=new THREE.Vector3(v[0],v[1],v[2]).project(oc);return[(q.x+1)/2*VW,(1-q.y)/2*VH]};
  out.lab=D.bld.map((b,i)=>{const P=b.q.map(W),cc=ctr(P);return pj([cc[0],b.f*flh,cc[1]]).concat([b.f])});
  const n0=pj([0,0,0]),n1=pj([0,0,-100]);out.north=Math.atan2(n1[0]-n0[0],-(n1[1]-n0[1]))*180/Math.PI;out.mpx=(2*sx)/VW;
  ren.dispose();return out}
 const cam=new THREE.PerspectiveCamera(opt.fov||42,VW/VH,1,12000);
 const az=(opt.az==null?22:opt.az)*Math.PI/180,el=(opt.el||8)*Math.PI/180,dist=(opt.d||0.8)*ext+140,ty=opt.ty||52;
 cam.position.set(Math.sin(az)*Math.cos(el)*dist,ty+Math.sin(el)*dist,Math.cos(az)*Math.cos(el)*dist);
 cam.lookAt(-Math.sin(az)*ext*.25,ty,-Math.cos(az)*ext*.25);
 const comp=new EffectComposer(ren);comp.setSize(VW,VH);comp.addPass(new RenderPass(scene,cam));
 comp.addPass(new UnrealBloomPass(new THREE.Vector2(VW,VH),opt.bs||.32,.5,opt.bt||.9));comp.addPass(new OutputPass());comp.render();
 // ── 마감: 비네트
 const out=cv(VW,VH),o=out.getContext('2d');o.drawImage(ren.domElement,0,0);
 const vg=o.createRadialGradient(VW/2,VH*.55,Math.min(VW,VH)*.35,VW/2,VH*.55,Math.hypot(VW,VH)*.62);vg.addColorStop(0,'rgba(0,0,0,0)');vg.addColorStop(1,'rgba(5,8,15,.45)');o.fillStyle=vg;o.fillRect(0,0,VW,VH);
 ren.dispose();return out}
