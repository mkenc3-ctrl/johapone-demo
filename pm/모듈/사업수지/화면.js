// 가설계·사업수지 (2026-11-30)
// ① 구역 지정(지도에 점을 찍어 경계 그리기 / 면적 직접) → ② 가설계(용적률·평형·주차·동 배치) → ③ 사업수지(시행 분양 / 조합 정비사업)
// → ④ 민감도·자금 흐름 → ⑤ 안 비교·보고서. 계산은 모두 이 기기 안에서, 저장도 이 기기(localStorage pm_bz)에만.
// 법령 수치는 참고값(국토계획법 시행령 제84·85조, 주택건설기준 등에 관한 규정 제27조, 주차장법 시행령 별표1, 건축법 시행령 제86조,
// 학교용지법 제5조의2, 도시정비법 제54조) — 실제 값은 조례·정비계획·심의로 정해지므로 확인 필요.
(function(){
var BZ=window.BZ={tab:1,draw:0,map:null,lay:null,wait:0};
var PY=3.3058,LF="1.9.4";
var ZU={"제1종전용주거":[50,100],"제2종전용주거":[50,150],"제1종일반주거":[60,200],"제2종일반주거":[60,250],"제3종일반주거":[50,300],"준주거":[70,500],"근린상업":[70,900],"일반상업":[80,1300],"중심상업":[90,1500],"준공업":[70,400],"자연녹지":[20,100]};
var PK={"특별시":75,"광역시·수도권 시":85,"그 밖의 시":95,"군 지역":110};
// 지출 항목: [키, 이름, 묶음, 방식(u 단가·p 비율·a 금액·pf PF·mv 이주비 이자·rs 예비비), 값, 기준, 비고]
var IT_DEV=[
 ["land","토지 매입비","토지비","u",0,"site","구역(대지) 평당 매입가 × 평"],
 ["ltax","취득세 등 (4.6%)","토지비","p",4.6,"land","토지 취득세 4%+농특세·교육세"],
 ["letc","등기·중개·명도","토지비","p",1.0,"land",""],
 ["cons","공사비 (지상+지하)","공사비","u",7500000,"gfa","전체 연면적 평당"],
 ["dsn","설계비","설계·감리·인허가","p",1.8,"cons","건축·토목·조경 설계"],
 ["sup","감리비","설계·감리·인허가","p",1.5,"cons","건설사업관리·감리"],
 ["prm","인허가·영향평가","설계·감리·인허가","p",1.2,"cons","교통·환경·재해 영향평가 등"],
 ["sch","학교용지부담금","부담금·제세","p",0.8,"aptS","공동주택 분양가격의 0.8% (100세대 이상)"],
 ["inf","상하수도 원인자부담금","부담금·제세","u",1100000,"units","세대당 (하수 80만·상수 30만원 수준, 지자체 확인)"],
 ["reg","보존등기비","부담금·제세","p",3.16,"cons","원시취득 2.8%+농특세·교육세"],
 ["mid","중도금 무이자 이자","금융비","p",0,"aptS","무이자 조건이면 보통 아파트 매출의 3~5%"],
 ["mh","모델하우스·M/H 운영","판매비","p",1.0,"sales",""],
 ["ad","광고·홍보","판매비","p",0.8,"sales",""],
 ["agc","분양대행·분양보증","판매비","p",1.7,"sales","분양대행 수수료·HUG 분양보증"],
 ["trs","신탁·자금관리","부대비","p",1.2,"sales","관리형 토지신탁 등"],
 ["gen","제세공과·운영비","부대비","p",0.8,"sales","재산세·종부세·시행사 운영비"],
 ["etc","민원·하자 대비","부대비","p",0.3,"sales",""],
 ["pf","PF 이자·수수료","금융비","pf",0,"","PF 규모 = 토지비 + 공사비 × 비율"],
 ["rsv","예비비","예비비","rs",1,"","위 합계의 %"]];
var IT_UNI=[
 ["comp","손실보상·현금청산","보상·이주","a",0,"","현금청산자·영업보상 등"],
 ["mv","이주비 이자","보상·이주","mv",0,"","이주비 총액 × 금리 × 기간"],
 ["demo","철거비","보상·이주","u",150000,"oldg","기존 건물 연면적 평당"],
 ["cons","공사비 (지상+지하)","공사비","u",7500000,"gfa","전체 연면적 평당"],
 ["dsn","설계비","설계·감리·인허가","p",1.8,"cons",""],
 ["sup","감리비","설계·감리·인허가","p",1.5,"cons",""],
 ["prm","인허가·영향평가","설계·감리·인허가","p",1.0,"cons",""],
 ["pmc","정비사업전문관리·감정평가·측량","용역비","p",0.8,"cons","용역 계약 기준으로 바꿔 넣으세요"],
 ["ops","조합 운영비","용역비","u",30000000,"mon","월 운영비 × 사업 기간(월)"],
 ["sch","학교용지부담금","부담금·제세","p",0.8,"genS","일반분양분 (늘어난 세대만 해당)"],
 ["inf","상하수도 원인자부담금","부담금·제세","u",1100000,"units","세대당 (지자체 확인)"],
 ["reg","보존등기비","부담금·제세","p",3.16,"cons",""],
 ["sal","일반분양 판매비","판매비","p",3.0,"genS","광고·M/H·분양대행·보증"],
 ["pf","사업비 대출 이자","금융비","pf",0,"","대출 규모 = 공사비 × 비율 (토지비 없음)"],
 ["rsv","예비비","예비비","rs",3,"","위 합계의 %"]];
var BN={site:"구역 평",gfa:"연면적 평",oldg:"기존 건물 평",mon:"사업 기간(월)",units:"세대",land:"토지비",cons:"공사비",sales:"총 분양수입",aptS:"아파트 분양수입",genS:"일반분양 수입","":"—"};
function items(m){return(m==="uni"?IT_UNI:IT_DEV).map(function(x){return{k:x[0],n:x[1],g:x[2],ty:x[3],v:x[4],b:x[5],note:x[6]}})}
function blank(m,nm){return{nm:nm||"1안",mode:m||"dev",zone:[],area:0,dona:m==="uni"?15:0,zu:"제2종일반주거",bcr:0,far:0,farUp:0,farL:0,nat:50,
 com:2,wel:2,pkC:134,eff:76,types:[{t:"59㎡",ex:59.97,mix:30},{t:"84㎡",ex:84.97,mix:60},{t:"114㎡",ex:114.9,mix:10}],rent:0,
 rg:"광역시·수도권 시",prt:1.3,car:35,sub:15,maxFl:25,ho:4,flh:2.9,dep:13,setb:6,gap:0.5,sidg:10,ang:0,lsc:30,fpk:1.5,
 pA:16000000,pC:20000000,pR:3500000,pM:12000000,memN:0,oldTot:0,oldG:0,mvTot:0,mvR:5,mvY:3,
 pfS:50,pfR:6.5,pfFee:2,pfY:2.5,pfAvg:80,mon:36,con:30,pre:3,it:items(m)}}

// ── 저장 (이 기기) ──
function ld(){var A;try{A=JSON.parse(localStorage.getItem("pm_bz")||"null")}catch(e){}return A||{site:"",sites:{}}}
function sv(){try{localStorage.setItem("pm_bz",JSON.stringify(BZ.A))}catch(e){toast("저장 공간이 모자랍니다")}}
function key(){var s=window.S&&typeof cur!=="undefined"&&SITES[cur]?SITES[cur]:null;return BZ.A.site||(s&&isSite(s)?s.name:"")||"공통"}
function box(){var k=key();if(!BZ.A.sites[k])BZ.A.sites[k]={i:0,L:[blank("dev","1안")]};var b=BZ.A.sites[k];if(!b.L.length)b.L.push(blank("dev","1안"));if(b.i>=b.L.length)b.i=0;return b}
function S(){return box().L[box().i]}

// ── 숫자 ──
function n0(n){return Math.round(+n||0).toLocaleString("ko-KR")}
function n1(n){return(+n||0).toLocaleString("ko-KR",{maximumFractionDigits:1})}
function eok(n){return(+n||0)/1e8>=100||(+n||0)/1e8<=-100?n0((+n||0)/1e8):n1((+n||0)/1e8)}
function pct(n){return(+n||0).toLocaleString("ko-KR",{maximumFractionDigits:1})+"%"}
function E(s){return esc(s==null?"":String(s))}

// ── 면적 (위경도 다각형 → ㎡) ──
function polyA(V){if(!V||V.length<3)return 0;var R=6378137,t=Math.PI/180,A=0;for(var i=0;i<V.length;i++){var a=V[i],b=V[(i+1)%V.length];A+=(b[1]-a[1])*t*(2+Math.sin(a[0]*t)+Math.sin(b[0]*t))}return Math.abs(A*R*R/2)}
function cen(V){var x=0,y=0;V.forEach(function(p){x+=p[0];y+=p[1]});return[x/V.length,y/V.length]}
// 지역 좌표(m) 변환
function toXY(V,c){var k=Math.cos(c[0]*Math.PI/180);return V.map(function(p){return[(p[1]-c[1])*111320*k,(p[0]-c[0])*110540]})}
function toLL(P,c){var k=Math.cos(c[0]*Math.PI/180);return P.map(function(p){return[c[0]+p[1]/110540,c[1]+p[0]/(111320*k)]})}
function rot(P,a){var c=Math.cos(a),s=Math.sin(a);return P.map(function(p){return[p[0]*c-p[1]*s,p[0]*s+p[1]*c]})}
function inPoly(p,P){var x=p[0],y=p[1],r=false;for(var i=0,j=P.length-1;i<P.length;j=i++){var a=P[i],b=P[j];if((a[1]>y)!==(b[1]>y)&&x<(b[0]-a[0])*(y-a[1])/(b[1]-a[1])+a[0])r=!r}return r}
function dSeg(p,a,b){var dx=b[0]-a[0],dy=b[1]-a[1],L=dx*dx+dy*dy,t=L?((p[0]-a[0])*dx+(p[1]-a[1])*dy)/L:0;t=Math.max(0,Math.min(1,t));var x=a[0]+t*dx-p[0],y=a[1]+t*dy-p[1];return Math.sqrt(x*x+y*y)}
function dEdge(p,P){var m=1e9;for(var i=0;i<P.length;i++)m=Math.min(m,dSeg(p,P[i],P[(i+1)%P.length]));return m}

// ── 계산 ──
function calc(s){var o={};s=s||S();
 o.siteA=s.zone&&s.zone.length>2?polyA(s.zone):(+s.area||0);o.net=o.siteA*(1-(+s.dona||0)/100);
 var lim=ZU[s.zu]||[60,250];o.bcrL=lim[0];o.farL=lim[1];o.farP=+s.far||lim[1];o.farE=s.farUp&&+s.farL>o.farP?+s.farL:o.farP;
 o.gfaF=o.net*o.farE/100;o.comA=o.gfaF*(+s.com||0)/100;o.resA=o.gfaF-o.comA;o.welA=o.resA*(+s.wel||0)/100;o.uA=o.resA-o.welA;
 var eff=Math.max(40,Math.min(95,+s.eff||76))/100,T=(s.types||[]).filter(function(t){return+t.ex>0&&+t.mix>0}),ms=T.reduce(function(a,t){return a+(+t.mix)},0)||1;
 var avg=T.reduce(function(a,t){return a+(+t.mix)/ms*(+t.ex)/eff},0)||1;o.avgSup=avg;
 var U=Math.max(0,Math.floor(o.uA/avg));o.units=U;
 // 평형별 세대 (반올림 후 합 맞춤)
 var L=T.map(function(t){var f=U*(+t.mix)/ms;return{t:t.t,ex:+t.ex,sup:(+t.ex)/eff,n:Math.floor(f),r:f-Math.floor(f),p:+t.p||0}}),left=U-L.reduce(function(a,x){return a+x.n},0);
 L.slice().sort(function(a,b){return b.r-a.r}).slice(0,left).forEach(function(x){x.n++});o.T=L;
 // 국민주택(법적상한 초과분) · 임대(재개발 의무 등) — 작은 평형부터
 var natA=s.farUp&&+s.farL>o.farP?o.net*(+s.farL-o.farP)/100*(+s.nat||0)/100:0,sm=L.slice().sort(function(a,b){return a.ex-b.ex})[0];
 o.natN=sm?Math.min(sm.n,Math.round(natA/sm.sup)):0;o.rentN=Math.round((U-o.natN)*(+s.rent||0)/100);
 L.forEach(function(x){x.k=0;x.g=x.n});if(sm){var tk=o.natN+o.rentN,q=L.slice().sort(function(a,b){return a.ex-b.ex});q.forEach(function(x){var t=Math.min(x.g,tk);x.k=t;x.g-=t;tk-=t})}
 o.takeN=o.natN+o.rentN;
 // 조합원 배정 (일반분양분에서 평형 비율대로)
 var gN=L.reduce(function(a,x){return a+x.g},0),mN=s.mode==="uni"?Math.min(+s.memN||0,gN):0;o.memN=mN;
 L.forEach(function(x){x.m=gN?Math.round(mN*x.g/gN):0});var dm=mN-L.reduce(function(a,x){return a+x.m},0);for(var i=0;dm!==0&&i<L.length*4;i++){var x=L[i%L.length];if(dm>0&&x.m<x.g){x.m++;dm--}else if(dm<0&&x.m>0){x.m--;dm++}}
 L.forEach(function(x){x.s=x.g-x.m});
 o.exSum=L.reduce(function(a,x){return a+x.ex*x.n},0);
 // 주차
 var bs=PK[s.rg]||85,byA=o.exSum/bs,byU=L.reduce(function(a,x){return a+x.n*(x.ex<=60?0.7:1)},0);o.pkRes=Math.ceil(Math.max(byA,byU));o.pkCom=Math.ceil(o.comA/(+s.pkC||134));o.welL=U>=100?U*2.5:0;
 o.pkLegal=o.pkRes+o.pkCom;o.pkPlan=Math.max(o.pkLegal,Math.ceil(U*(+s.prt||0))+o.pkCom);o.subA=o.pkPlan*(+s.car||35)*(1+(+s.sub||0)/100);
 o.gfa=o.gfaF+o.subA;o.gfaPy=o.gfa/PY;o.lsc=o.net*(+s.lsc||0)/100;
 // 동·층
 var ho=Math.max(1,+s.ho||4),fl=Math.max(1,+s.maxFl||25);o.plate=ho*avg;o.dong=U?Math.ceil(U/(ho*fl)):0;o.fl=o.dong?Math.ceil(U/(o.dong*ho)):0;
 o.H=o.fl*(+s.flh||2.9)+3;o.fp=o.plate*(+s.fpk||1.5);o.comFp=o.comA/2;o.bA=o.dong*o.fp+o.comFp+o.welA;o.bcr=o.net?o.bA/o.net*100:0;
 o.parkPerU=U?o.pkPlan/U:0;
 // 수입
 var pA=+s.pA||0,pM=+s.pM||0;o.T.forEach(function(x){var spy=x.sup/PY;x.genR=x.s*spy*(x.p||pA);x.memR=x.m*spy*pM;x.takeR=x.k*spy*(+s.pR||0)});
 o.genS=o.T.reduce(function(a,x){return a+x.genR},0);o.memS=o.T.reduce(function(a,x){return a+x.memR},0);o.takeS=o.T.reduce(function(a,x){return a+x.takeR},0);
 o.comS=o.comA/PY*(+s.pC||0);o.aptS=o.genS+o.memS+o.takeS;o.sales=o.aptS+o.comS;
 // 지출
 var B={site:o.siteA/PY,gfa:o.gfaPy,oldg:(+s.oldG||0)/PY,mon:+s.mon||0,units:U,sales:o.sales,aptS:o.aptS,genS:o.genS+o.comS,land:0,cons:0,"":0},rows=[],sum=0,grp={};
 function val(c){if(c.ty==="u")return(+c.v||0)*(B[c.b]||0);if(c.ty==="p")return(+c.v||0)/100*(B[c.b]||0);if(c.ty==="a")return+c.v||0;return 0}
 var land=s.it.filter(function(c){return c.k==="land"})[0];B.land=land?val(land):0;s.it.filter(function(c){return c.g==="토지비"&&c.k!=="land"}).forEach(function(c){B.land+=val(c)});
 var cs=s.it.filter(function(c){return c.k==="cons"})[0];B.cons=cs?val(cs):0;o.landC=B.land;o.consC=B.cons;
 o.pfAmt=(s.mode==="uni"?0:o.landC)+o.consC*(+s.pfS||0)/100;
 s.it.forEach(function(c){var v;if(c.ty==="pf")v=o.pfAmt*((+s.pfFee||0)/100+(+s.pfR||0)/100*(+s.pfY||0)*(+s.pfAvg||0)/100);else if(c.ty==="mv")v=(+s.mvTot||0)*(+s.mvR||0)/100*(+s.mvY||0);else if(c.ty==="rs")return;else v=val(c);
  v=Math.round(v);rows.push({c:c,v:v});sum+=v;grp[c.g]=(grp[c.g]||0)+v});
 s.it.filter(function(c){return c.ty==="rs"}).forEach(function(c){var v=Math.round(sum*(+c.v||0)/100);rows.push({c:c,v:v});grp[c.g]=(grp[c.g]||0)+v;sum+=v});
 o.rows=rows;o.cost=sum;o.grp=grp;o.profit=o.sales-sum;o.margin=o.sales?o.profit/o.sales*100:0;
 o.ratio=s.mode==="uni"&&+s.oldTot?o.profit/(+s.oldTot)*100:0;
 return o}

// 손익분기 분양가·민감도: 일반분양가·공사비를 바꿔 다시 계산
function tweak(s,fp,fc){var t=JSON.parse(JSON.stringify(s));t.pA=(+t.pA||0)*fp;t.pC=(+t.pC||0)*fp;t.types.forEach(function(x){if(x.p)x.p=+x.p*fp});t.it.forEach(function(c){if(c.k==="cons")c.v=(+c.v||0)*fc});return calc(t)}
function bep(s){var a=tweak(s,1,1).profit,b=tweak(s,0,1).profit;if(a===b)return null;var f=-b/(a-b);return f}

// ── 배치 (구역 안에 동 놓기 — 참고용 격자 배치) ──
function layout(s,o){if(!s.zone||s.zone.length<3||!o.dong)return null;var c=cen(s.zone),P=rot(toXY(s.zone,c),-(+s.ang||0)*Math.PI/180);
 var w=Math.max(8,o.fp/(+s.dep||13)),d=+s.dep||13,gy=d+Math.max(6,(+s.gap||0.5)*o.H),gx=w+(+s.sidg||10),sb=+s.setb||6;
 var xs=P.map(function(p){return p[0]}),ys=P.map(function(p){return p[1]}),x0=Math.min.apply(null,xs),x1=Math.max.apply(null,xs),y0=Math.min.apply(null,ys),y1=Math.max.apply(null,ys),best=[];
 function ok(r){var pts=[[r[0],r[1]],[r[0]+w,r[1]],[r[0]+w,r[1]+d],[r[0],r[1]+d],[r[0]+w/2,r[1]],[r[0]+w/2,r[1]+d],[r[0],r[1]+d/2],[r[0]+w,r[1]+d/2]];return pts.every(function(p){return inPoly(p,P)&&dEdge(p,P)>=sb})}
 for(var ox=0;ox<1;ox+=0.25)for(var oy=0;oy<1;oy+=0.25){var got=[];for(var y=y0+oy*gy;y+d<=y1;y+=gy)for(var x=x0+ox*gx;x+w<=x1;x+=gx){var r=[x,y];if(ok(r))got.push(r)}if(got.length>best.length)best=got}
 var use=best.slice(0,o.dong);return{fit:best.length,need:o.dong,w:w,d:d,gy:gy,rects:use.map(function(r){var Q=[[r[0],r[1]],[r[0]+w,r[1]],[r[0]+w,r[1]+d],[r[0],r[1]+d]];return toLL(rot(Q,(+s.ang||0)*Math.PI/180),c)})}}

// ── 지도 (Leaflet, 처음 열 때만 불러옴) ──
var LP=null;
function leaf(){if(window.L&&L.map)return Promise.resolve();if(LP)return LP;LP=new Promise(function(ok,no){var k=document.createElement("link");k.rel="stylesheet";k.href="https://cdnjs.cloudflare.com/ajax/libs/leaflet/"+LF+"/leaflet.css";document.head.appendChild(k);
 var sc=document.createElement("script");sc.src="https://cdnjs.cloudflare.com/ajax/libs/leaflet/"+LF+"/leaflet.js";sc.onload=ok;sc.onerror=function(){LP=null;no(new Error("load"))};document.head.appendChild(sc)});return LP}
function mapInit(){var el=$("bzMap");if(!el)return;leaf().then(function(){if(!$("bzMap"))return;if(BZ.map){try{BZ.map.remove()}catch(e){}BZ.map=null}
 var s=S(),st=SITES[cur],z=s.zone&&s.zone.length>2?s.zone:(st&&st.zone&&st.zone.length>2?st.zone:null);
 var m=L.map("bzMap",{zoomControl:true,attributionControl:true});BZ.map=m;L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png",{maxZoom:19,attribution:"© OpenStreetMap"}).addTo(m);
 if(z)m.fitBounds(L.latLngBounds(z),{padding:[30,30]});else m.setView([36.35,127.9],7);
 BZ.lay=L.layerGroup().addTo(m);m.on("click",function(e){if(!BZ.draw)return;var s=S();s.zone=(s.zone||[]).concat([[+e.latlng.lat.toFixed(7),+e.latlng.lng.toFixed(7)]]);sv();refresh()});
 drawLay()}).catch(function(){var e=$("bzMap");if(e)e.innerHTML='<div class="bzNo">지도를 불러오지 못했습니다 (인터넷 연결 확인). 아래에 면적을 직접 넣어도 됩니다.</div>'})}
function drawLay(){if(!BZ.map||!BZ.lay)return;var s=S(),o=calc(s);BZ.lay.clearLayers();var z=s.zone||[];
 if(z.length>=2)L.polygon(z,{color:"#a5462a",weight:3,fillColor:"#a5462a",fillOpacity:0.08,dashArray:z.length<3?"6 6":null}).addTo(BZ.lay);
 z.forEach(function(p,i){var mk=L.circleMarker(p,{radius:BZ.draw?7:4,color:"#a5462a",fillColor:"#fff",fillOpacity:1,weight:2}).addTo(BZ.lay);if(BZ.draw)mk.on("click",function(ev){L.DomEvent.stopPropagation(ev);var s=S();s.zone.splice(i,1);sv();refresh()})});
 var lo=layout(s,o);if(lo)lo.rects.forEach(function(R,i){L.polygon(R,{color:"#24506b",weight:1.5,fillColor:"#3d6f8e",fillOpacity:0.55}).bindTooltip((i+1)+"동 · "+o.fl+"층",{direction:"center",className:"bzTip"}).addTo(BZ.lay)})}

// ── 화면 ──
function css(){if($("bzCss"))return;var st=document.createElement("style");st.id="bzCss";st.textContent=
 ".bzW{max-width:1180px}.bzKpi{display:grid;grid-template-columns:repeat(auto-fill,minmax(128px,1fr));gap:6px;margin:12px 0;background:var(--paper,#fff);padding:6px 0}@media(min-width:900px){.bzKpi{position:sticky;top:0;z-index:5}}@media(max-width:520px){.bzKpi b{font-size:17px!important}.bzKpi div{padding:6px 8px!important}}"+
 ".bzKpi div{background:var(--card,#fff);border:1px solid var(--line,#ddd);border-top:3px solid #24506b;padding:8px 10px}.bzKpi small{display:block;color:var(--sub,#666);font-size:13px}.bzKpi b{font-size:20px}.bzKpi .g b{color:#2f6b45}.bzKpi .r b{color:#b5542a}"+
 ".bzTab{display:flex;gap:4px;flex-wrap:wrap;margin:8px 0 12px;border-bottom:2px solid #24506b}.bzTab button{font-size:16px;padding:10px 14px;border:1px solid var(--line,#ccc);border-bottom:0;background:var(--card,#fff);cursor:pointer}.bzTab button.on{background:#24506b;color:#fff;border-color:#24506b}"+
 ".bzSc{display:flex;gap:6px;flex-wrap:wrap;align-items:center;margin:6px 0}.bzSc button{font-size:15px;padding:6px 12px;border:1px solid var(--line,#ccc);background:var(--card,#fff);cursor:pointer}.bzSc button.on{border-color:#24506b;box-shadow:inset 0 -3px 0 #24506b;font-weight:700}"+
 ".bzG{display:grid;grid-template-columns:repeat(auto-fill,minmax(190px,1fr));gap:8px 12px}.bzG label{display:block;font-size:13.5px;color:var(--sub,#555)}.bzG input,.bzG select{width:100%;box-sizing:border-box;font-size:16px;padding:7px;margin-top:2px;border:1px solid var(--line2,#c6c9cd)}"+
 ".bzG label i{font-style:normal;font-size:12px;color:#8a6d3b;display:block}.bzC{background:var(--card,#fff);border:1px solid var(--line,#ddd);padding:14px;margin:10px 0;overflow-x:auto;min-width:0}.bz2>div{min-width:0}.bzC h3{margin:0 0 10px;font-size:18px}.bzC h3 small{font-weight:400;color:var(--sub,#666);font-size:13px;margin-left:6px}"+
 "#bzMap{height:420px;border:1px solid var(--line,#ccc);background:#eef0ec}.bzNo{padding:40px 16px;text-align:center;color:var(--sub)}.bzMb{display:flex;gap:6px;flex-wrap:wrap;margin:8px 0}.bzMb .btn{font-size:15px;padding:7px 12px}.bzMb .btn.on{background:#a5462a;color:#fff;border-color:#a5462a}"+
 ".bzT{width:100%;border-collapse:collapse;font-size:15px}.bzT th,.bzT td{border:1px solid var(--line,#ddd);padding:6px 8px}.bzT th{background:#eef3f6;text-align:center;font-weight:600}.bzT td.r{text-align:right;white-space:nowrap;font-variant-numeric:tabular-nums}.bzT tr.s td{background:#f6f8fa;font-weight:700}.bzT tr.t td{background:#24506b;color:#fff;font-weight:700}"+
 ".bzT input,.bzT select{font-size:14px;padding:4px;width:100%;box-sizing:border-box;border:1px solid var(--line2,#c6c9cd)}.bzT td.n input{width:96px;text-align:right}.bzT .x{border:0;background:none;cursor:pointer;font-size:15px;color:#a5462a}"+
 ".bzWarn{background:#fbefe6;border-left:4px solid #b5542a;padding:8px 12px;margin:6px 0;font-size:15px}.bzOk{background:#e9f3ec;border-left:4px solid #2f6b45;padding:8px 12px;margin:6px 0;font-size:15px}.bzNote{font-size:13px;color:var(--sub,#666);margin:6px 0;line-height:1.6}"+
 ".bzSen td{text-align:center;font-variant-numeric:tabular-nums}.bzSen td.base{outline:2px solid #24506b}.bzTip{background:rgba(255,255,255,.85);border:0;box-shadow:none;font-weight:700;color:#24506b;font-size:12px}"+
 ".bz2{display:grid;grid-template-columns:1fr 1fr;gap:12px}@media(max-width:820px){.bz2{grid-template-columns:1fr}#bzMap{height:340px}}.bzSvg{width:100%;height:auto;display:block}";
 document.head.appendChild(st)}
function inp(k,lab,u,o){o=o||{};var s=S(),v=s[k],f=o.f||1,dv=v===""||v==null?"":(+v/f);return'<label>'+lab+(u?' ('+u+')':'')+'<input inputmode="decimal" value="'+(dv===""?"":E(Math.round(dv*1000)/1000))+'" onchange="BZ.u(\''+k+'\',this.value,'+f+')"'+(o.ph?' placeholder="'+E(o.ph)+'"':'')+'>'+(o.i?'<i>'+o.i+'</i>':'')+'</label>'}
function sel(k,lab,L,o){o=o||{};var s=S();return'<label>'+lab+'<select onchange="BZ.u(\''+k+'\',this.value,0)">'+L.map(function(x){return'<option'+(String(s[k])===String(x)?' selected':'')+'>'+E(x)+'</option>'}).join("")+'</select>'+(o.i?'<i>'+o.i+'</i>':'')+'</label>'}
BZ.u=function(k,v,f){var s=S();if(f===0)s[k]=v;else{var x=parseFloat(String(v).replace(/,/g,""));s[k]=isFinite(x)?x*(f||1):0}if(k==="zu"){var l=ZU[v];if(l){s.far=0;s.bcr=0}}sv();refresh(k==="zu"||k==="mode")};
BZ.tu=function(i,k,v){var t=S().types[i];if(!t)return;t[k]=k==="t"?v:(k==="p"?(parseFloat(String(v).replace(/,/g,""))||0)*1e4:(parseFloat(v)||0));sv();refresh()};
BZ.tadd=function(){S().types.push({t:"새 평형",ex:74.9,mix:0});sv();render()};BZ.tdel=function(i){S().types.splice(i,1);sv();render()};
BZ.iu=function(i,k,v){var c=S().it[i];if(!c)return;if(k==="v"){var x=parseFloat(String(v).replace(/,/g,""))||0;c.v=c.ty==="u"||c.ty==="a"?x*1e4:x}else c[k]=v;sv();refresh()};
BZ.iadd=function(){S().it.splice(S().it.length-1,0,{k:"x"+Date.now(),n:"새 항목",g:"부대비",ty:"a",v:0,b:"",note:""});sv();render()};
BZ.idel=function(i){S().it.splice(i,1);sv();render()};
BZ.t=function(n){BZ.tab=n;render()};
BZ.sc=function(i){box().i=i;sv();render()};
BZ.scAdd=async function(){var b=box(),c=JSON.parse(JSON.stringify(S()));c.nm=(b.L.length+1)+"안";b.L.push(c);b.i=b.L.length-1;sv();render();toast("지금 안을 복사해 「"+c.nm+"」을 만들었습니다")};
BZ.scDel=async function(){var b=box();if(b.L.length<2)return toast("안이 하나뿐입니다");if(!await uiConfirm("「"+S().nm+"」을 지울까요?"))return;b.L.splice(b.i,1);b.i=0;sv();render()};
BZ.scName=async function(){var v=await uiPrompt("안 이름",S().nm);if(v){S().nm=v.trim();sv();render()}};
BZ.mode=async function(m){var s=S();if(s.mode===m)return;if(!await uiConfirm(m==="uni"?"조합 정비사업 방식으로 바꿀까요? 지출 항목이 정비사업용(토지비 없음·보상·이주비·조합 운영비)으로 바뀝니다.":"시행(분양) 사업 방식으로 바꿀까요? 지출 항목이 시행사업용(토지 매입비 포함)으로 바뀝니다."))return;s.mode=m;s.it=items(m);s.dona=m==="uni"?15:0;sv();render()};
BZ.site=function(v){BZ.A.site=v;sv();render()};
// 구역 그리기
BZ.dr=function(){BZ.draw=!BZ.draw;render();if(BZ.draw)toast("지도를 눌러 구역 경계의 꼭짓점을 차례로 찍으세요. 점을 다시 누르면 지워집니다.")};
BZ.undo=function(){var s=S();if(s.zone&&s.zone.length){s.zone.pop();sv();refresh()}};
BZ.clr=async function(){if(!(S().zone||[]).length)return;if(!await uiConfirm("그린 구역 경계를 모두 지울까요?"))return;S().zone=[];sv();refresh()};
BZ.fromSite=function(){var st=SITES[cur];if(!st||!st.zone||st.zone.length<3)return toast("이 현장에는 저장된 구역 경계가 없습니다");S().zone=st.zone.map(function(p){return[+p[0],+p[1]]});sv();render();toast("현장 구역 경계를 불러왔습니다 ("+n0(polyA(S().zone))+"㎡)")};
BZ.find=async function(){var st=SITES[cur],q=await uiPrompt("찾을 주소 (예: 부산 동래구 온천동 1459-5)",(st&&st.map)||"");if(!q)return;
 try{var r=await fetch("https://nominatim.openstreetmap.org/search?format=json&limit=1&countrycodes=kr&q="+encodeURIComponent(q.trim()));var j=await r.json();if(!j.length)return toast("주소를 찾지 못했습니다. 동·번지까지 넣어 보세요");if(BZ.map)BZ.map.setView([+j[0].lat,+j[0].lon],17)}catch(e){toast("주소 찾기에 실패했습니다 (인터넷 연결 확인)")}};

function kpi(o,s){var g=o.profit>=0,u=s.mode==="uni";return'<div class="bzKpi" id="bzKpi"><div><small>구역 면적</small><b>'+n0(o.siteA)+'㎡</b><small>'+n1(o.siteA/PY)+'평</small></div><div><small>세대수</small><b>'+n0(o.units)+'세대</b><small>'+o.dong+'개 동 · '+o.fl+'층</small></div>'+
 '<div><small>전체 연면적</small><b>'+n0(o.gfa)+'㎡</b><small>'+n0(o.gfaPy)+'평</small></div><div><small>총 수입</small><b>'+eok(o.sales)+'억</b></div><div><small>총 지출</small><b>'+eok(o.cost)+'억</b></div>'+
 (u?'<div class="'+(o.ratio>=100?'g':'r')+'"><small>비례율 (추정)</small><b>'+(+s.oldTot?pct(o.ratio):'종전자산 입력')+'</b><small>순수익 '+eok(o.profit)+'억</small></div>':'<div class="'+(g?'g':'r')+'"><small>사업 이익</small><b>'+eok(o.profit)+'억</b><small>매출 대비 '+pct(o.margin)+'</small></div>')+'</div>'}

BZ.view=function(){css();if(!BZ.A)BZ.A=ld();var s=S(),o=calc(s),b=box(),st=SITES[cur];
 var sites=SITES.filter(function(x){return isSite(x)}).map(function(x){return x.name});
 var h='<div class="bdw bzW"><h2 class="bdh">🏗 가설계·사업수지</h2><p class="sm">구역을 지도에 그리면(또는 면적을 넣으면) 용적률·평형 구성으로 <b>세대수·연면적·주차·동 배치</b>를 가설계하고, 그 결과로 <b>사업수지</b>(시행 분양 또는 조합 정비사업 비례율)·<b>민감도·자금 흐름</b>까지 이어서 계산합니다. 모든 값은 고칠 수 있고, 이 기기에만 저장됩니다.</p>'+
  '<div class="bzSc"><b>현장</b><select onchange="BZ.site(this.value)"><option value="">'+E(st&&isSite(st)?"지금 현장: "+nm(st):"공통 (현장 없음)")+'</option>'+sites.map(function(n){return'<option'+(BZ.A.site===n?' selected':'')+'>'+E(n)+'</option>'}).join("")+'<option value="공통"'+(BZ.A.site==="공통"?' selected':'')+'>공통 (현장 없음)</option></select>'+
  '<b style="margin-left:10px">안</b>'+b.L.map(function(x,i){return'<button class="'+(i===b.i?'on':'')+'" onclick="BZ.sc('+i+')">'+E(x.nm)+'</button>'}).join("")+'<button onclick="BZ.scAdd()" title="지금 안을 복사해 새 안 만들기">＋ 안 복사</button><button onclick="BZ.scName()">✏ 이름</button><button onclick="BZ.scDel()">🗑</button></div>'+
  '<div class="bzSc"><b>사업 방식</b><button class="'+(s.mode!=="uni"?'on':'')+'" onclick="BZ.mode(\'dev\')">🏢 시행(분양) 사업</button><button class="'+(s.mode==="uni"?'on':'')+'" onclick="BZ.mode(\'uni\')">🏘 조합 정비사업 (재개발·재건축)</button></div>'+
  kpi(o,s)+'<div class="bzTab">'+["① 구역 지정","② 가설계","③ 사업수지","④ 민감도·자금","⑤ 안 비교·보고서"].map(function(t,i){return'<button class="'+(BZ.tab===i+1?'on':'')+'" onclick="BZ.t('+(i+1)+')">'+t+'</button>'}).join("")+'</div><div id="bzBody">'+body(s,o)+'</div></div>';
 if(BZ.tab<=2)setTimeout(mapInit,0);return h};
function body(s,o){return[tab1,tab2,tab3,tab4,tab5][BZ.tab-1](s,o)}
function refresh(full){if(full){render();return}var s=S(),o=calc(s),k=$("bzKpi");if(k)k.outerHTML=kpi(o,s);var r=$("bzOut");if(r)r.innerHTML=out(s,o);drawLay()}
function out(s,o){return[out1,out2,out3,out4,function(){return""}][BZ.tab-1](s,o)}

// ① 구역 지정
function tab1(s,o){var st=SITES[cur],has=st&&st.zone&&st.zone.length>2;
 return'<div class="bzC"><h3>구역 경계 그리기 <small>지도를 눌러 꼭짓점을 찍으면 면적이 자동 계산됩니다</small></h3>'+
  '<div class="bzMb"><button class="btn'+(BZ.draw?' on':'')+'" onclick="BZ.dr()">'+(BZ.draw?'✔ 그리기 끝':'✏ 구역 그리기 시작')+'</button><button class="btn" onclick="BZ.undo()">↶ 마지막 점 지우기</button><button class="btn" onclick="BZ.clr()">🗑 경계 지우기</button>'+
  (has?'<button class="btn" onclick="BZ.fromSite()">📍 현장 구역 경계 불러오기</button>':'')+'<button class="btn" onclick="BZ.find()">🔍 주소로 찾기</button></div><div id="bzMap"></div>'+
  '<p class="bzNote">지도는 OpenStreetMap입니다. 지적 경계와 다를 수 있으니, 정확한 면적은 아래 「구역 면적」에 직접 넣으세요(그린 경계가 있으면 그 면적을 씁니다).</p></div>'+
  '<div class="bzC"><h3>구역·용도지역</h3><div class="bzG">'+inp("area","구역 면적 (경계를 안 그렸을 때)","㎡",{ph:"예) 25000"})+inp("dona","정비기반시설 기부채납","%",{i:"도로·공원 등으로 빠지는 비율 → 남는 땅이 건축 대지"})+
  sel("zu","용도지역",Object.keys(ZU),{i:"국토계획법 시행령 제84·85조 상한 참고"})+inp("far","계획 용적률","%",{ph:String((ZU[s.zu]||[0,0])[1]),i:"조례·정비계획 기준용적률·허용용적률 (비우면 법정 상한)"})+
  '<label>법적상한용적률<select onchange="BZ.u(&#39;farUp&#39;,+this.value,0)"><option value="0"'+(!+s.farUp?' selected':'')+'>적용 안 함</option><option value="1"'+(+s.farUp?' selected':'')+'>적용 (도시정비법 제54조)</option></select><i>정비계획 용적률을 넘겨 법적상한까지</i></label>'+
  inp("farL","법적상한 용적률","%")+inp("nat","초과분 중 국민주택 공급","%",{i:"초과 용적률 연면적 중 인수자에게 공급하는 비율 (조례)"})+'</div></div><div id="bzOut">'+out1(s,o)+'</div>'}
function out1(s,o){var w=[];if(!o.siteA)w.push("구역을 그리거나 면적을 넣어 주세요.");if(+s.far>o.farL)w.push("계획 용적률이 "+s.zu+" 법정 상한("+o.farL+"%)보다 높습니다.");
 return(w.length?'<div class="bzWarn">'+w.join("<br>")+'</div>':'')+'<div class="bzC"><h3>대지 요약</h3><table class="bzT"><tr><th>구분</th><th>면적(㎡)</th><th>평</th><th>비고</th></tr>'+
  '<tr><td>구역 면적</td><td class="r">'+n0(o.siteA)+'</td><td class="r">'+n1(o.siteA/PY)+'</td><td>'+(s.zone&&s.zone.length>2?'지도에 그린 경계 ('+s.zone.length+'개 점)':'직접 입력')+'</td></tr>'+
  '<tr><td>기부채납 (정비기반시설)</td><td class="r">'+n0(o.siteA-o.net)+'</td><td class="r">'+n1((o.siteA-o.net)/PY)+'</td><td>'+pct(s.dona)+'</td></tr>'+
  '<tr class="s"><td>건축 대지</td><td class="r">'+n0(o.net)+'</td><td class="r">'+n1(o.net/PY)+'</td><td>건폐율·용적률 계산 기준</td></tr>'+
  '<tr><td>적용 용적률</td><td class="r" colspan="2">'+pct(o.farE)+'</td><td>'+(s.farUp&&+s.farL>o.farP?'법적상한 적용 (정비계획 '+pct(o.farP)+')':'법정 상한 '+o.farL+'% · 건폐율 상한 '+o.bcrL+'%')+'</td></tr></table></div>'}

// ② 가설계
function tab2(s,o){return'<div class="bz2"><div><div class="bzC"><h3>평형 구성 <small>전용면적·비율</small></h3><table class="bzT"><tr><th>평형</th><th>전용(㎡)</th><th>비율(%)</th><th>일반분양가<br><small>만원/평, 비우면 공통</small></th><th></th></tr>'+
  s.types.map(function(t,i){return'<tr><td><input value="'+E(t.t)+'" onchange="BZ.tu('+i+',\'t\',this.value)"></td><td class="n"><input value="'+E(t.ex)+'" inputmode="decimal" onchange="BZ.tu('+i+',\'ex\',this.value)"></td><td class="n"><input value="'+E(t.mix)+'" inputmode="decimal" onchange="BZ.tu('+i+',\'mix\',this.value)"></td><td class="n"><input value="'+(t.p?E(t.p/1e4):"")+'" inputmode="decimal" onchange="BZ.tu('+i+',\'p\',this.value)"></td><td><button class="x" onclick="BZ.tdel('+i+')">✕</button></td></tr>'}).join("")+
  '</table><button class="btn" style="margin-top:6px" onclick="BZ.tadd()">＋ 평형 추가</button></div>'+
  '<div class="bzC"><h3>건축 계획</h3><div class="bzG">'+inp("eff","전용률","%",{i:"전용÷공급(주거공용 포함). 계단식 75~80%"})+inp("com","근린생활시설","% (용적률 연면적 중)")+inp("wel","부대복리시설","% (주거 중)",{i:"주민공동시설 등"})+
  inp("rent","임대(인수) 세대","%",{i:"재개발 임대주택 의무비율 등 (시·도 고시)"})+inp("maxFl","최고 층수","층")+inp("ho","한 층 세대수","호/동")+inp("flh","층고","m")+inp("lsc","조경","% (대지)",{i:"법정은 조례 (보통 대지 15% 이상)"})+'</div></div>'+
  '<div class="bzC"><h3>주차·지하</h3><div class="bzG">'+sel("rg","지역 (주차 기준)",Object.keys(PK),{i:"주택건설기준 규정 제27조: 전용 합계 ÷ 75·85·95·110㎡"})+inp("prt","계획 주차","대/세대",{i:"법정보다 많으면 계획값 사용"})+inp("pkC","근생 1대당 면적","㎡",{i:"주차장법 시행령 별표1 200㎡, 조례로 강화(134~150㎡)"})+inp("car","대당 지하 면적","㎡",{i:"차로·램프 포함 보통 34~38㎡"})+inp("sub","지하 기타","% (기계·전기실 등)")+'</div></div>'+
  '<div class="bzC"><h3>동 배치 (지도)</h3><div class="bzG">'+inp("fpk","건축면적 보정","× 기준층",{i:"발코니·벽체 등. 보통 1.4~1.6"})+inp("dep","동 깊이","m",{i:"판상형 12~14m"})+inp("setb","경계에서 띄우기","m")+inp("gap","인동 간격","× 높이",{i:"건축법 시행령 제86조: 높이 0.5배 이상, 조례 확인"})+inp("sidg","옆 동 간격","m")+inp("ang","배치 방향","도 (0~180)")+'</div></div></div>'+
  '<div><div class="bzC"><h3>구역·배치 <small>파란 사각형 = 동 (참고용 격자 배치)</small></h3><div class="bzMb"><button class="btn" onclick="BZ.t(1)">✏ 구역 고치기</button></div><div id="bzMap"></div></div><div id="bzOut">'+out2(s,o)+'</div></div></div>'}
function out2(s,o){var w=[],lo=layout(s,o);
 if(o.bcr>o.bcrL)w.push("건축면적 비율(건폐율) "+pct(o.bcr)+" — "+s.zu+" 상한 "+o.bcrL+"%를 넘습니다. 층수를 올리거나 한 층 세대수를 줄여 보세요.");
 if(lo&&lo.fit<lo.need)w.push("구역 안에 동이 "+lo.fit+"개만 들어갑니다 (필요 "+lo.need+"개). 층수·배치 방향·간격을 조정해 보세요.");
 var ok=lo&&lo.fit>=lo.need?'<div class="bzOk">구역 안에 '+lo.need+'개 동이 모두 들어갑니다 (최대 '+lo.fit+'개 자리).</div>':'';
 return(w.length?'<div class="bzWarn">'+w.join("<br>")+'</div>':'')+ok+'<div class="bzC"><h3>가설계 결과</h3><table class="bzT"><tr><th>항목</th><th>값</th><th>비고</th></tr>'+
  '<tr><td>건축 대지</td><td class="r">'+n0(o.net)+'㎡</td><td>'+n1(o.net/PY)+'평</td></tr>'+
  '<tr><td>용적률 연면적 (지상)</td><td class="r">'+n0(o.gfaF)+'㎡</td><td>용적률 '+pct(o.farE)+'</td></tr>'+
  '<tr><td>　주거 (공급면적 합)</td><td class="r">'+n0(o.uA)+'㎡</td><td>세대당 평균 공급 '+n1(o.avgSup)+'㎡</td></tr>'+
  '<tr><td>　부대복리</td><td class="r">'+n0(o.welA)+'㎡</td><td>'+(o.welL?'주민공동시설 법정 약 '+n0(o.welL)+'㎡ (세대×2.5㎡)'+(o.welA<o.welL?' — <b style="color:#b5542a">모자람</b>':''):'')+'</td></tr><tr><td>　근린생활시설</td><td class="r">'+n0(o.comA)+'㎡</td><td>'+n1(o.comA/PY)+'평</td></tr>'+
  '<tr><td>지하 연면적</td><td class="r">'+n0(o.subA)+'㎡</td><td>주차 '+n0(o.pkPlan)+'대 기준</td></tr>'+
  '<tr class="s"><td>전체 연면적</td><td class="r">'+n0(o.gfa)+'㎡</td><td>'+n0(o.gfaPy)+'평 (공사비 기준)</td></tr>'+
  '<tr><td>건축면적 · 건폐율</td><td class="r">'+n0(o.bA)+'㎡</td><td>'+pct(o.bcr)+' (상한 '+o.bcrL+'%) · 동 '+n0(o.fp)+'㎡ + 근생·부대동</td></tr>'+
  '<tr><td>동 · 층</td><td class="r">'+o.dong+'개 동</td><td>평균 '+o.fl+'층 · 높이 약 '+n0(o.H)+'m · 기준층 '+n0(o.plate)+'㎡</td></tr>'+
  '<tr><td>주차</td><td class="r">'+n0(o.pkPlan)+'대</td><td>법정 '+n0(o.pkLegal)+'대 (주거 '+n0(o.pkRes)+' + 근생 '+n0(o.pkCom)+') · 세대당 '+n1(o.parkPerU)+'대</td></tr>'+
  '<tr><td>조경</td><td class="r">'+n0(o.lsc)+'㎡</td><td>대지의 '+pct(s.lsc)+'</td></tr></table></div>'+
  '<div class="bzC"><h3>세대 구성</h3><table class="bzT"><tr><th>평형</th><th>전용㎡</th><th>공급㎡ (평)</th><th>세대</th>'+(s.mode==="uni"?'<th>조합원</th>':'')+'<th>일반분양</th><th>임대·인수</th></tr>'+
  o.T.map(function(x){return'<tr><td>'+E(x.t)+'</td><td class="r">'+n1(x.ex)+'</td><td class="r">'+n1(x.sup)+' ('+n1(x.sup/PY)+')</td><td class="r">'+n0(x.n)+'</td>'+(s.mode==="uni"?'<td class="r">'+n0(x.m)+'</td>':'')+'<td class="r">'+n0(x.s)+'</td><td class="r">'+n0(x.k)+'</td></tr>'}).join("")+
  '<tr class="s"><td>합계</td><td></td><td></td><td class="r">'+n0(o.units)+'</td>'+(s.mode==="uni"?'<td class="r">'+n0(o.memN)+'</td>':'')+'<td class="r">'+n0(o.T.reduce(function(a,x){return a+x.s},0))+'</td><td class="r">'+n0(o.takeN)+'</td></tr></table>'+
  (o.natN?'<p class="bzNote">임대·인수 중 '+o.natN+'세대는 법적상한용적률 초과분 국민주택(도시정비법 제54조), 나머지는 임대 비율입니다.</p>':'')+massSvg(o)+'</div>'}
function massSvg(o){if(!o.dong)return"";var W=640,H=200,n=Math.min(o.dong,14),bw=Math.min(60,(W-40)/n-8),fh=Math.min(6,(H-40)/Math.max(o.fl,1)),x=20,g="";
 for(var i=0;i<n;i++){var h=o.fl*fh;g+='<rect x="'+x+'" y="'+(H-20-h)+'" width="'+bw+'" height="'+h+'" fill="#3d6f8e" opacity=".85"/>';for(var f=1;f<o.fl;f+=5)g+='<line x1="'+x+'" x2="'+(x+bw)+'" y1="'+(H-20-f*fh)+'" y2="'+(H-20-f*fh)+'" stroke="#fff" stroke-opacity=".35"/>';x+=bw+8}
 return'<svg class="bzSvg" viewBox="0 0 '+W+' '+H+'" role="img" aria-label="동별 높이 단면"><line x1="10" x2="'+(W-10)+'" y1="'+(H-20)+'" y2="'+(H-20)+'" stroke="#888"/>'+g+'<rect x="20" y="'+(H-20-2*fh)+'" width="'+(x-28)+'" height="'+(2*fh)+'" fill="#b08a3e" opacity=".5"/><text x="20" y="14" font-size="12" fill="#555">'+o.dong+'개 동 × 평균 '+o.fl+'층 (높이 약 '+n0(o.H)+'m)'+(o.dong>n?' · 앞 '+n+'개만 표시':'')+' · 노란 띠 = 저층 근생</text></svg>'}

// ③ 사업수지
function tab3(s,o){var u=s.mode==="uni";
 return'<div class="bzC"><h3>수입 기준</h3><div class="bzG">'+inp("pA","일반분양가 (공통)","만원/평",{f:1e4,i:"공급면적 평당"})+inp("pC","근생 분양가","만원/평",{f:1e4})+inp("pR","임대·인수 가격","만원/평",{f:1e4,i:"표준건축비 기준 인수가격 (고시 확인)"})+
  (u?inp("memN","조합원 수","명",{i:"분양 신청 조합원"})+inp("pM","조합원 분양가","만원/평",{f:1e4})+inp("oldTot","종전자산 총액","억원",{f:1e8,i:"감정평가 합계 → 비례율 계산"})+inp("oldG","기존 건물 연면적","㎡",{i:"철거비 계산"})+inp("mvTot","이주비 총액","억원",{f:1e8})+inp("mvR","이주비 금리","%")+inp("mvY","이주 기간","년"):'')+'</div></div>'+
  '<div class="bzC"><h3>금융 · 기간</h3><div class="bzG">'+inp("pfS",u?"대출 = 공사비 ×":"PF = 토지비 + 공사비 ×","%")+inp("pfR","금리","%/년")+inp("pfFee","취급 수수료","%")+inp("pfY","대출 기간","년")+inp("pfAvg","평균 잔액","%",{i:"기간 중 평균 대출 잔액 비율"})+inp("mon","전체 사업 기간","월")+inp("pre","착공 전 기간","월",{i:"인허가·분양 준비"})+inp("con","공사 기간","월")+'</div></div>'+
  '<div class="bzC"><h3>지출 항목 <small>단가는 만원, 금액은 만원, 비율은 %</small></h3><div style="overflow-x:auto"><table class="bzT"><tr><th>묶음</th><th>항목</th><th>방식</th><th>값</th><th>기준</th><th>금액 (백만원)</th><th>비고</th><th></th></tr>'+
  s.it.map(function(c,i){var r=o.rows.filter(function(x){return x.c===c})[0],sp=c.ty==="pf"||c.ty==="mv"||c.ty==="rs";
   return'<tr><td><input value="'+E(c.g)+'" onchange="BZ.iu('+i+',\'g\',this.value)" style="width:110px"></td><td><input value="'+E(c.n)+'" onchange="BZ.iu('+i+',\'n\',this.value)" style="min-width:150px"></td>'+
    '<td>'+(sp?{pf:"PF 계산",mv:"이주비 이자",rs:"합계의 %"}[c.ty]:'<select onchange="BZ.iu('+i+',\'ty\',this.value)">'+[["u","단가 ×"],["p","비율 %"],["a","금액"]].map(function(x){return'<option value="'+x[0]+'"'+(c.ty===x[0]?' selected':'')+'>'+x[1]+'</option>'}).join("")+'</select>')+'</td>'+
    '<td class="n">'+(c.ty==="pf"||c.ty==="mv"?'—':'<input inputmode="decimal" value="'+E(c.ty==="u"||c.ty==="a"?Math.round(c.v/1e4*100)/100:c.v)+'" onchange="BZ.iu('+i+',\'v\',this.value)">')+'</td>'+
    '<td>'+(c.ty==="u"||c.ty==="p"?'<select onchange="BZ.iu('+i+',\'b\',this.value)">'+(c.ty==="u"?["site","gfa","oldg","units","mon"]:["sales","aptS","genS","cons","land"]).map(function(k){return'<option value="'+k+'"'+(c.b===k?' selected':'')+'>'+BN[k]+'</option>'}).join("")+'</select>':'')+'</td>'+
    '<td class="r" data-k="'+i+'">'+n0((r?r.v:0)/1e6)+'</td><td style="font-size:13px;color:#666">'+E(c.note)+'</td><td>'+(c.k==="cons"?'':'<button class="x" onclick="BZ.idel('+i+')">✕</button>')+'</td></tr>'}).join("")+
  '</table></div><button class="btn" style="margin-top:6px" onclick="BZ.iadd()">＋ 지출 항목 추가</button></div><div id="bzOut">'+out3(s,o)+'</div>'}
function out3(s,o){var u=s.mode==="uni",G={};o.rows.forEach(function(r){(G[r.c.g]=G[r.c.g]||[]).push(r)});setTimeout(function(){o.rows.forEach(function(r){var i=S().it.indexOf(r.c),e=document.querySelector('td[data-k="'+i+'"]');if(e)e.textContent=n0(r.v/1e6)})},0);
 var inc=[["아파트 일반분양",o.genS]].concat(u?[["조합원 분양",o.memS]]:[]).concat([["임대·국민주택 인수",o.takeS],["근린생활시설 분양",o.comS]]);
 var f=bep(s),t='<table class="bzT"><tr><th colspan="2">구분</th><th>금액 (백만원)</th><th>비중</th><th>평당 (만원, 연면적)</th></tr>';
 inc.forEach(function(x,i){t+='<tr>'+(i===0?'<td rowspan="'+(inc.length+1)+'"><b>수입</b></td>':'')+'<td>'+x[0]+'</td><td class="r">'+n0(x[1]/1e6)+'</td><td class="r">'+pct(o.sales?x[1]/o.sales*100:0)+'</td><td class="r">'+n0(o.gfaPy?x[1]/o.gfaPy/1e4:0)+'</td></tr>'});
 t+='<tr class="s"><td>수입 합계</td><td class="r">'+n0(o.sales/1e6)+'</td><td class="r">100%</td><td class="r">'+n0(o.gfaPy?o.sales/o.gfaPy/1e4:0)+'</td></tr>';
 var gs=Object.keys(G);gs.forEach(function(g,i){var v=G[g].reduce(function(a,r){return a+r.v},0);t+='<tr>'+(i===0?'<td rowspan="'+(gs.length+1)+'"><b>지출</b></td>':'')+'<td>'+E(g)+'</td><td class="r">'+n0(v/1e6)+'</td><td class="r">'+pct(o.cost?v/o.cost*100:0)+'</td><td class="r">'+n0(o.gfaPy?v/o.gfaPy/1e4:0)+'</td></tr>'});
 t+='<tr class="s"><td>지출 합계</td><td class="r">'+n0(o.cost/1e6)+'</td><td class="r">100%</td><td class="r">'+n0(o.gfaPy?o.cost/o.gfaPy/1e4:0)+'</td></tr>';
 t+='<tr class="t"><td colspan="2">'+(u?'순수익 (수입 − 지출)':'사업 이익')+'</td><td class="r">'+n0(o.profit/1e6)+'</td><td class="r">'+pct(o.margin)+'</td><td class="r">'+n0(o.gfaPy?o.profit/o.gfaPy/1e4:0)+'</td></tr></table>';
 var m='<div class="bzC"><h3>지표</h3><table class="bzT">'+(u?'<tr><td>추정 비례율</td><td class="r"><b>'+(+s.oldTot?pct(o.ratio):'종전자산을 넣어 주세요')+'</b></td><td>(총수입 − 총지출) ÷ 종전자산 총액 × 100</td></tr>':'')+
  '<tr><td>매출 대비 이익률</td><td class="r">'+pct(o.margin)+'</td><td>시행 사업은 보통 10% 안팎을 목표로 봄</td></tr>'+
  '<tr><td>손익분기 분양가 수준</td><td class="r">'+(f==null?'—':pct(f*100))+'</td><td>지금 분양가의 이 수준이면 이익 0 '+(f!=null?'(공통 일반분양가 약 '+n0((+s.pA||0)*f/1e4)+'만원/평)':'')+'</td></tr>'+
  '<tr><td>토지비 / 수입</td><td class="r">'+pct(o.sales?o.landC/o.sales*100:0)+'</td><td></td></tr><tr><td>공사비 / 수입</td><td class="r">'+pct(o.sales?o.consC/o.sales*100:0)+'</td><td>연면적 평당 '+n0(o.gfaPy?o.consC/o.gfaPy/1e4:0)+'만원</td></tr>'+
  '<tr><td>'+(u?'대출':'PF')+' 규모</td><td class="r">'+eok(o.pfAmt)+'억</td><td></td></tr></table></div>';
 return'<div class="bz2"><div class="bzC"><h3>사업수지표</h3>'+t+'</div><div>'+m+'<div class="bzC"><h3>지출 구성</h3>'+bars(o)+'</div></div></div>'+(u?'<div class="bzC"><button class="btn p" onclick="BZ.toRt()">🧮 이 결과를 「비례율 계산」으로 보내기</button> <span class="bzNote">조합원·일반분양 세대·면적·분양가·공사비·종전자산을 비례율 계산표의 새 안으로 넣습니다.</span></div>':'')}
function bars(o){var G=o.grp,ks=Object.keys(G).sort(function(a,b){return G[b]-G[a]}),mx=Math.max.apply(null,ks.map(function(k){return G[k]}).concat([1])),C=["#24506b","#3d6f8e","#6b93ad","#b08a3e","#a5462a","#2f6b45","#7a5c8e","#8a8f96","#4f7f6a"];
 return'<svg class="bzSvg" viewBox="0 0 420 '+(ks.length*26+10)+'" role="img" aria-label="지출 묶음별 금액">'+ks.map(function(k,i){var w=Math.max(2,G[k]/mx*250);return'<text x="0" y="'+(i*26+20)+'" font-size="12" fill="#333">'+E(k)+'</text><rect x="110" y="'+(i*26+8)+'" width="'+w+'" height="16" fill="'+C[i%C.length]+'"/><text x="'+(116+w)+'" y="'+(i*26+20)+'" font-size="12" fill="#333">'+eok(G[k])+'억</text>'}).join("")+'</svg>'}

// ④ 민감도·자금 흐름
function tab4(s,o){return'<div id="bzOut">'+out4(s,o)+'</div>'}
function out4(s,o){var u=s.mode==="uni",F=[-10,-5,0,5,10];
 var t='<table class="bzT bzSen"><tr><th>공사비 ＼ 분양가</th>'+F.map(function(f){return'<th>'+(f>0?"+":"")+f+'%</th>'}).join("")+'</tr>'+F.map(function(fc){return'<tr><th>'+(fc>0?"+":"")+fc+'%</th>'+F.map(function(fp){var r=tweak(s,1+fp/100,1+fc/100),v=u&&+s.oldTot?r.ratio:r.profit/1e8,good=u&&+s.oldTot?v>=100:v>=0;
  return'<td class="'+(fp===0&&fc===0?'base':'')+'" style="background:'+(good?'rgba(47,107,69,'+Math.min(.45,.08+Math.abs(u&&+s.oldTot?v-100:r.margin)/40)+')':'rgba(181,84,42,'+Math.min(.45,.1+Math.abs(u&&+s.oldTot?v-100:r.margin)/40)+')')+'">'+(u&&+s.oldTot?pct(v):n1(v)+'억')+'</td>'}).join("")+'</tr>'}).join("")+'</table>';
 var cf=cash(s,o);
 return'<div class="bzC"><h3>민감도 <small>'+(u&&+s.oldTot?'비례율':'사업 이익')+' — 일반분양가·공사비가 바뀌면</small></h3>'+t+'<p class="bzNote">초록은 '+(u&&+s.oldTot?'비례율 100% 이상':'이익')+', 붉은색은 '+(u&&+s.oldTot?'100% 미만':'손실')+'. 판매비·부담금처럼 분양가에 비례하는 항목도 같이 바뀌어 계산됩니다.</p></div>'+
  '<div class="bzC"><h3>월별 자금 흐름 <small>누적 (억원) — 계약금 10%·중도금 60%·잔금 30% 가정</small></h3>'+cf.svg+'<table class="bzT" style="margin-top:8px"><tr><td>최대 자금 부족 (누적 최저점)</td><td class="r"><b>'+eok(-cf.min)+'억</b></td><td>'+cf.minM+'개월째 · 자기자본 + 대출로 메워야 하는 돈</td></tr><tr><td>사업 끝 누적</td><td class="r">'+eok(cf.end)+'억</td><td>= 사업 이익 (반올림 차이)</td></tr></table>'+
  '<p class="bzNote">착공 전 '+(+s.pre||0)+'개월 → 분양·착공 → 공사 '+(+s.con||0)+'개월 → 입주(잔금). 토지비는 착공 전에(30%·70%), 공사비는 공정률(초반 2%·중반 3.5%·후반 4%/월)대로, 계약금은 분양률(첫 달 50%→6개월 완판), 중도금은 4번(15%씩), 판매비는 분양 전후, 금융비는 대출 기간에 나눠 냅니다.</p></div>'}
function cash(s,o){var pre=Math.max(1,+s.pre||3),con=Math.max(6,+s.con||30),M=pre+con+1,inc=new Array(M).fill(0),out=new Array(M).fill(0);
 var sell=o.genS+o.comS+o.takeS,mem=o.memS,SR=[0.5,0.2,0.15,0.08,0.05,0.02];SR.forEach(function(r,i){if(pre+i<M)inc[pre+i]+=sell*0.1*r});inc[pre]+=mem*0.1;for(var i=1;i<=4;i++)inc[pre+Math.round(i*con/5)]+=(sell+mem)*0.15;inc[M-1]+=(sell+mem)*0.3;
 o.rows.forEach(function(r){var g=r.c.g,v=r.v;if(g==="토지비"||g==="보상·이주"){out[0]+=v*0.3;out[Math.max(0,pre-1)]+=v*0.7}
  else if(r.c.k==="cons"||g==="설계·감리·인허가"&&r.c.k==="sup"){var tot=0,w=[];for(var j=0;j<con;j++){var x=j<con*0.2?2:j<con*0.8?3.5:4;w.push(x);tot+=x}w.forEach(function(x,j){out[pre+j]+=v*x/tot})}
  else if(g==="설계·감리·인허가"||g==="용역비"&&r.c.k!=="ops"){out[0]+=v*0.4;out[pre-1]+=v*0.3;out[pre+Math.floor(con/2)]+=v*0.3}
  else if(g==="판매비"){out[Math.max(0,pre-1)]+=v*0.4;out[pre]+=v*0.3;for(var k=1;k<=6&&pre+k<M;k++)out[pre+k]+=v*0.3/6}
  else if(g==="부담금·제세"){if(r.c.k==="reg")out[M-1]+=v;else out[pre]+=v}
  else if(g==="금융비"){if(r.c.ty==="pf"){var fee=o.pfAmt*(+s.pfFee||0)/100;out[Math.max(0,pre-1)]+=fee;for(var q2=pre;q2<M;q2++)out[q2]+=(v-fee)/(M-pre)}else for(var q3=pre;q3<M;q3++)out[q3]+=v/(M-pre)}
  else{for(var q=1;q<M;q++)out[q]+=v/(M-1)}});
 var cum=[],c=0,mn=0,mm=0;for(var m=0;m<M;m++){c+=inc[m]-out[m];cum.push(c);if(c<mn){mn=c;mm=m+1}}
 var W=640,H=220,mx=Math.max.apply(null,cum.concat([0])),lo=Math.min.apply(null,cum.concat([0])),sp=(mx-lo)||1,X=function(i){return 40+i*(W-60)/(M-1)},Y=function(v){return 15+(mx-v)/sp*(H-40)};
 var p=cum.map(function(v,i){return(i?"L":"M")+X(i).toFixed(1)+" "+Y(v).toFixed(1)}).join(" ");
 var svg='<svg class="bzSvg" viewBox="0 0 '+W+' '+H+'" role="img" aria-label="누적 자금 흐름"><line x1="40" x2="'+(W-20)+'" y1="'+Y(0)+'" y2="'+Y(0)+'" stroke="#999" stroke-dasharray="4 3"/>'+
  '<rect x="'+X(pre)+'" y="15" width="'+(X(M-1)-X(pre))+'" height="'+(H-40)+'" fill="#3d6f8e" opacity=".06"/><text x="'+(X(pre)+4)+'" y="28" font-size="11" fill="#3d6f8e">공사 기간</text>'+
  '<path d="'+p+'" fill="none" stroke="#24506b" stroke-width="2.5"/><circle cx="'+X(mm-1)+'" cy="'+Y(mn)+'" r="5" fill="#a5462a"/><text x="'+(X(mm-1)+8)+'" y="'+(Y(mn)+4)+'" font-size="12" fill="#a5462a">최저 '+eok(mn)+'억</text>'+
  '<text x="4" y="'+(Y(mx)+4)+'" font-size="11" fill="#666">'+eok(mx)+'</text><text x="4" y="'+(Y(lo)+4)+'" font-size="11" fill="#666">'+eok(lo)+'</text><text x="40" y="'+(H-4)+'" font-size="11" fill="#666">0개월</text><text x="'+(W-60)+'" y="'+(H-4)+'" font-size="11" fill="#666">'+M+'개월</text></svg>';
 return{svg:svg,min:mn,minM:mm,end:c}}

function senT(s){var u=s.mode==="uni"&&+s.oldTot,F=[-10,-5,0,5,10];return'<table><tr><th>공사비＼분양가</th>'+F.map(function(f){return'<th>'+(f>0?"+":"")+f+'%</th>'}).join("")+'</tr>'+F.map(function(fc){return'<tr><th>'+(fc>0?"+":"")+fc+'%</th>'+F.map(function(fp){var r=tweak(s,1+fp/100,1+fc/100);return'<td class="r"'+(fp===0&&fc===0?' style="font-weight:700;background:#e8eef2"':'')+'>'+(u?pct(r.ratio):eok(r.profit)+'억')+'</td>'}).join("")+'</tr>'}).join("")+'</table>'}
// ⑤ 안 비교·보고서
function tab5(s,o){var b=box(),R=b.L.map(function(x){return[x,calc(x)]}),u=R.some(function(x){return x[0].mode==="uni"});
 var rows=[["사업 방식",function(x){return x[0].mode==="uni"?"조합 정비사업":"시행 분양"}],["구역 면적(㎡)",function(x){return n0(x[1].siteA)}],["용도지역",function(x){return x[0].zu}],["적용 용적률",function(x){return pct(x[1].farE)}],["세대수",function(x){return n0(x[1].units)}],["동 · 층",function(x){return x[1].dong+"동 · "+x[1].fl+"층"}],
  ["전체 연면적(평)",function(x){return n0(x[1].gfaPy)}],["주차(대)",function(x){return n0(x[1].pkPlan)}],["총 수입(억)",function(x){return eok(x[1].sales)}],["총 지출(억)",function(x){return eok(x[1].cost)}],["이익(억)",function(x){return eok(x[1].profit)}],["이익률",function(x){return pct(x[1].margin)}]].concat(u?[["비례율",function(x){return x[0].mode==="uni"&&+x[0].oldTot?pct(x[1].ratio):"—"}]]:[]);
 return'<div class="bzC"><h3>안 비교</h3><div style="overflow-x:auto"><table class="bzT"><tr><th>항목</th>'+R.map(function(x,i){return'<th'+(i===b.i?' style="background:#24506b;color:#fff"':'')+'>'+E(x[0].nm)+'</th>'}).join("")+'</tr>'+rows.map(function(r){return'<tr><td>'+r[0]+'</td>'+R.map(function(x){return'<td class="r">'+r[1](x)+'</td>'}).join("")+'</tr>'}).join("")+'</table></div>'+
  '<p class="bzNote">안을 늘리려면 위쪽 「＋ 안 복사」로 지금 안을 복사한 뒤 값을 바꾸세요.</p></div>'+
  '<div class="bzC"><h3>보고서 · 내보내기</h3><div class="bzMb"><button class="btn p" onclick="BZ.rep()">📄 사업성 검토서 (인쇄·PDF)</button><button class="btn" onclick="BZ.csv()">📊 수지표 엑셀(CSV)</button><button class="btn" onclick="BZ.json()">💾 파일로 저장</button><label class="btn">📂 파일 불러오기<input type="file" accept=".json" hidden onchange="BZ.load(this)"></label>'+(s.mode==="uni"?'<button class="btn" onclick="BZ.toRt()">🧮 비례율 계산으로 보내기</button>':'')+'</div>'+
  '<p class="bzNote">검토서는 지금 안(「'+E(s.nm)+'」)으로 만듭니다. 모든 값은 가설계 단계 추정이며 실제는 측량·정비계획·건축심의·감정평가·시공사 견적으로 확정됩니다.</p></div>'}

// ── 내보내기 ──
BZ.csv=function(){var s=S(),o=calc(s),q=function(v){v=String(v==null?"":v);return/[",\n]/.test(v)?'"'+v.replace(/"/g,'""')+'"':v},r=[["구분","항목","금액(원)","비고"]];
 r.push(["수입","아파트 일반분양",Math.round(o.genS),""]);if(s.mode==="uni")r.push(["수입","조합원 분양",Math.round(o.memS),""]);r.push(["수입","임대·인수",Math.round(o.takeS),""],["수입","근생 분양",Math.round(o.comS),""],["수입","수입 합계",Math.round(o.sales),""]);
 o.rows.forEach(function(x){r.push(["지출 · "+x.c.g,x.c.n,x.v,x.c.note||""])});r.push(["지출","지출 합계",o.cost,""],["결과","이익",Math.round(o.profit),pct(o.margin)]);if(s.mode==="uni")r.push(["결과","비례율","",pct(o.ratio)]);
 r.push([],["가설계","구역 면적㎡",Math.round(o.siteA),""],["가설계","건축 대지㎡",Math.round(o.net),""],["가설계","용적률",o.farE,""],["가설계","세대수",o.units,""],["가설계","전체 연면적㎡",Math.round(o.gfa),""],["가설계","주차 대수",o.pkPlan,""]);
 var b=new Blob(["﻿"+r.map(function(x){return x.map(q).join(",")}).join("\r\n")],{type:"text/csv"}),l=document.createElement("a");l.href=URL.createObjectURL(b);l.download="사업수지_"+key()+"_"+s.nm+"_"+today()+".csv";l.click()};
BZ.json=function(){var b=new Blob([JSON.stringify({v:1,site:key(),box:box()},null,1)],{type:"application/json"}),l=document.createElement("a");l.href=URL.createObjectURL(b);l.download="가설계사업수지_"+key()+"_"+today()+".json";l.click()};
BZ.load=function(inp){var f=inp.files&&inp.files[0];inp.value="";if(!f)return;var r=new FileReader();r.onload=async function(){try{var d=JSON.parse(r.result);if(!d.box||!d.box.L)throw 0;if(!await uiConfirm("파일의 안 "+d.box.L.length+"개로 「"+key()+"」의 안을 바꿀까요?"))return;BZ.A.sites[key()]=d.box;sv();render();toast("불러왔습니다")}catch(e){toast("가설계·사업수지 저장 파일이 아닙니다")}};r.readAsText(f)};
BZ.toRt=async function(){var s=S(),o=calc(s);if(typeof rtBlank!=="function"||typeof rtAll!=="function")return toast("비례율 계산 화면이 없는 판입니다");
 if(!await uiConfirm("비례율 계산표에 「"+s.nm+"」 결과를 새로 넣을까요? 지금 비례율 계산표의 작업 중인 값은 「저장한 안」으로 먼저 보관합니다."))return;
 var A=rtAll(),k=key(),R=rtBlank();R.title=(k==="공통"?"OO구역":k)+" 정비사업 (가설계 "+s.nm+")";R.date=today();R.mp=+s.pM||0;R.gp=+s.pA||0;R.rp=+s.pR||0;
 R.apt=o.T.filter(function(x){return x.m+x.s>0}).map(function(x){return{t:x.t,a:Math.round(x.sup*100)/100,ga:Math.round(x.sup*100)/100,m:x.m,n:x.s}});
 R.rent=o.T.filter(function(x){return x.k>0}).map(function(x){return{t:x.t,a:Math.round(x.sup*100)/100,n:x.k}});R.com=o.comA?[{f:"근린생활시설",m2:Math.round(o.comA),p:+s.pC||0}]:[];
 R.gfa=Math.round(o.gfa);var cs=s.it.filter(function(c){return c.k==="cons"})[0];R.cp=cs?+cs.v:0;R.old={tot:+s.oldTot||0,ex:0};
 R.costs.forEach(function(c){if(c.k==="build")return;c.a=0;c.r=0});var other=o.cost-o.consC,etc=R.costs.filter(function(c){return c.k!=="build"&&c.k!=="res"})[0];if(etc){etc.a=other;etc.note="가설계·사업수지에서 넘어온 공사비 외 지출 합계"}
 A.sites[k]=A.sites[k]||{cur:null,saved:[],base:null};if(A.sites[k].cur){A.sites[k].saved=(A.sites[k].saved||[]).concat([{name:"보관 "+today(),at:new Date().toISOString(),d:A.sites[k].cur}])}A.sites[k].cur=R;A.site=k;
 if(typeof rtAllPut==="function")rtAllPut(A);else try{localStorage.setItem("pm_rt",JSON.stringify(A))}catch(e){}window.RT=null;toast("비례율 계산으로 보냈습니다");go("비례율")};
BZ.rep=function(){var s=S(),o=calc(s),f=bep(s),cf=cash(s,o),k=key(),lo=layout(s,o),u=s.mode==="uni";var w=window.open("","_blank");if(!w)return toast("새 창이 막혔습니다");
 var T=function(rows){return'<table>'+rows.map(function(r,i){return'<tr>'+r.map(function(c,j){return(i===0?'<th>':'<td'+(j>0?' class="r"':'')+'>')+c+(i===0?'</th>':'</td>')}).join("")+'</tr>'}).join("")+'</table>'};
 var h='<!doctype html><html><head><meta charset="utf-8"><title>사업성 검토서 — '+E(k)+'</title><style>@page{size:A4;margin:16mm}body{font-family:"Noto Sans KR","Malgun Gothic",sans-serif;font-size:10.5pt;color:#111;line-height:1.55}h1{font-size:19pt;text-align:center;margin:0 0 4px;letter-spacing:2px}.sub{text-align:center;color:#555;margin-bottom:14px}h2{font-size:12.5pt;border-bottom:2px solid #24506b;padding-bottom:3px;margin:16px 0 6px;color:#24506b}table{width:100%;border-collapse:collapse;margin:4px 0 8px}th,td{border:1px solid #999;padding:4px 6px}th{background:#e8eef2}td.r{text-align:right}.k{display:grid;grid-template-columns:repeat(4,1fr);gap:6px}.k div{border:1px solid #24506b;padding:6px;text-align:center}.k b{display:block;font-size:13pt}.n{font-size:9pt;color:#555}svg{width:100%;height:auto}</style></head><body>'+
  '<h1>사업성 검토서 (가설계)</h1><div class="sub">'+E(k)+' · '+E(s.nm)+' · '+(u?'조합 정비사업':'시행(분양) 사업')+' · '+today()+'</div>'+
  '<div class="k"><div>세대수<b>'+n0(o.units)+'세대</b></div><div>전체 연면적<b>'+n0(o.gfaPy)+'평</b></div><div>총 수입<b>'+eok(o.sales)+'억</b></div><div>'+(u?'추정 비례율<b>'+(+s.oldTot?pct(o.ratio):'—')+'</b>':'사업 이익<b>'+eok(o.profit)+'억 ('+pct(o.margin)+')</b>')+'</div></div>'+
  '<h2>Ⅰ. 대지 및 건축 기준</h2>'+T([["구분","값","구분","값"],["구역 면적",n0(o.siteA)+"㎡ ("+n1(o.siteA/PY)+"평)","용도지역",E(s.zu)],["기부채납",pct(s.dona),"건축 대지",n0(o.net)+"㎡"],["적용 용적률",pct(o.farE),"건폐율 (계획/상한)",pct(o.bcr)+" / "+o.bcrL+"%"]])+
  '<h2>Ⅱ. 가설계 개요</h2>'+T([["항목","면적·수량","항목","면적·수량"],["지상 연면적(용적률)",n0(o.gfaF)+"㎡","지하 연면적",n0(o.subA)+"㎡"],["전체 연면적",n0(o.gfa)+"㎡ ("+n0(o.gfaPy)+"평)","근린생활시설",n0(o.comA)+"㎡"],["동·층",o.dong+"개 동 · 평균 "+o.fl+"층","주차",n0(o.pkPlan)+"대 (법정 "+n0(o.pkLegal)+")"],["조경",n0(o.lsc)+"㎡","배치",lo?lo.fit+"자리 중 "+lo.need+"동":"경계 없음"]])+
  T([["평형","전용㎡","공급㎡","세대"].concat(u?["조합원"]:[]).concat(["일반분양","임대·인수"])].concat(o.T.map(function(x){return[E(x.t),n1(x.ex),n1(x.sup),n0(x.n)].concat(u?[n0(x.m)]:[]).concat([n0(x.s),n0(x.k)])})))+
  '<h2>Ⅲ. 사업수지</h2>'+T([["구분","항목","금액(백만원)","비고"]].concat([["수입","아파트 일반분양",n0(o.genS/1e6),""]]).concat(u?[["수입","조합원 분양",n0(o.memS/1e6),""]]:[]).concat([["수입","임대·인수",n0(o.takeS/1e6),""],["수입","근생 분양",n0(o.comS/1e6),""],["<b>수입 합계</b>","",'<b>'+n0(o.sales/1e6)+'</b>',""]]).concat(o.rows.map(function(x){return["지출 · "+E(x.c.g),E(x.c.n),n0(x.v/1e6),E(x.c.note||"")]})).concat([["<b>지출 합계</b>","",'<b>'+n0(o.cost/1e6)+'</b>',""],["<b>"+(u?"순수익":"사업 이익")+"</b>","",'<b>'+n0(o.profit/1e6)+'</b>',pct(o.margin)+(u&&+s.oldTot?" · 비례율 "+pct(o.ratio):"")]]))+
  '<h2>Ⅳ. 민감도·자금</h2>'+senT(s)+'<p>손익분기 분양가 수준: <b>'+(f==null?'—':pct(f*100))+'</b> · 최대 자금 부족: <b>'+eok(-cf.min)+'억</b> ('+cf.minM+'개월째)</p>'+cf.svg+
  '<h2>Ⅴ. 전제·유의사항</h2><p class="n">1. 이 검토서는 가설계 단계의 추정치이며 실제 사업 결정의 근거로 그대로 쓸 수 없습니다. 2. 건폐율·용적률 상한은 국토계획법 시행령 제84·85조, 주차는 주택건설기준 등에 관한 규정 제27조·주차장법 시행령 별표1, 인동간격은 건축법 시행령 제86조, 국민주택 공급은 도시정비법 제54조, 학교용지부담금은 학교용지 확보 등에 관한 특례법 제5조의2를 참고했으며 실제 값은 조례·정비계획·심의로 정해집니다. 3. 분양가·공사비·금리 등은 입력한 가정값입니다.</p></body></html>';
 w.document.write(h);w.document.close();setTimeout(function(){try{w.print()}catch(e){}},400)};
BZ.calc=calc;BZ.blank=blank;BZ.layout=layout;BZ.cash=cash;BZ.bep=bep;
})();
