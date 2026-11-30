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
 pfS:50,pfR:6.5,pfFee:2,pfY:2.5,pfAvg:80,mon:36,con:30,pre:3,it:items(m),
 title:"",addr:"",src:"",oldFar:0,old:[],cashOut:0}}
// 종전(기존 단지) 표를 넣었으면 1(자동), 아니면 직접 넣은 종전자산 총액
function OT(s){return(s.old||[]).some(function(r){return+r.n>0})?1:(+s.oldTot||0)}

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
 o.mapA=s.zone&&s.zone.length>2?polyA(s.zone):0;o.aFix=!!(+s.aFix&&+s.area);o.siteA=o.aFix?+s.area:(o.mapA||(+s.area||0));o.net=o.siteA*(1-(+s.dona||0)/100);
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
 // 종전(기존 단지) — 평형별 세대·종전평가 → 조합원 수·종전자산(분양신청자)·현금청산금
 var OL=(s.old||[]).filter(function(r){return+r.n>0}),co=Math.max(0,Math.min(100,+s.cashOut||0))/100;o.old=OL;o.oldAuto=OL.length>0;
 o.oldN=OL.reduce(function(a,r){return a+(+r.n)},0);o.oldV=OL.reduce(function(a,r){return a+(+r.n)*(+r.v||0)},0);o.oldEx=OL.reduce(function(a,r){return a+(+r.n)*(+r.ex||0)},0);
 o.memIn=o.oldAuto?Math.round(o.oldN*(1-co)):(+s.memN||0);o.oldTotE=o.oldAuto?o.oldV*(1-co):(+s.oldTot||0);o.cashC=o.oldAuto?o.oldV*co:0;
 // 조합원 배정 (일반분양분에서 평형 비율대로)
 var gN=L.reduce(function(a,x){return a+x.g},0),mN=s.mode==="uni"?Math.min(o.memIn,gN):0;o.memN=mN;o.memShort=s.mode==="uni"?Math.max(0,o.memIn-gN):0;
 L.forEach(function(x){x.m=gN?Math.round(mN*x.g/gN):0});o.fit=[];if(o.oldAuto&&s.mode==="uni"){OL.map(function(r){return+r.ex}).filter(function(v,i,a){return v>0&&a.indexOf(v)===i}).sort(function(a,b){return b-a}).forEach(function(e){var need=Math.round(OL.reduce(function(a,r){return a+(+r.ex>=e-0.5?+r.n:0)},0)*(1-co)),have=L.reduce(function(a,x){return a+(x.ex>=e-1?x.g:0)},0);o.fit.push({ex:e,need:need,have:have})})}o.fitBad=o.fit.filter(function(f){return f.need>f.have});
 var dm=mN-L.reduce(function(a,x){return a+x.m},0);for(var i=0;dm!==0&&i<L.length*4;i++){var x=L[i%L.length];if(dm>0&&x.m<x.g){x.m++;dm--}else if(dm<0&&x.m>0){x.m--;dm++}}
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
 s.it.forEach(function(c){var v;if(c.ty==="pf")v=o.pfAmt*((+s.pfFee||0)/100+(+s.pfR||0)/100*(+s.pfY||0)*(+s.pfAvg||0)/100);else if(c.ty==="mv")v=(+s.mvTot||0)*(+s.mvR||0)/100*(+s.mvY||0);else if(c.ty==="rs")return;else v=val(c);if(c.k==="comp"&&!(+c.v)&&o.cashC)v=o.cashC;
  v=Math.round(v);rows.push({c:c,v:v});sum+=v;grp[c.g]=(grp[c.g]||0)+v});
 s.it.filter(function(c){return c.ty==="rs"}).forEach(function(c){var v=Math.round(sum*(+c.v||0)/100);rows.push({c:c,v:v});grp[c.g]=(grp[c.g]||0)+v;sum+=v});
 o.rows=rows;o.cost=sum;o.grp=grp;o.profit=o.sales-sum;o.margin=o.sales?o.profit/o.sales*100:0;
 o.ratio=s.mode==="uni"&&o.oldTotE?o.profit/o.oldTotE*100:0;
 return o}

// 손익분기 분양가·민감도: 일반분양가·공사비를 바꿔 다시 계산
function tweak(s,fp,fc){var t=JSON.parse(JSON.stringify(s));t.pA=(+t.pA||0)*fp;t.pC=(+t.pC||0)*fp;t.types.forEach(function(x){if(x.p)x.p=+x.p*fp});t.it.forEach(function(c){if(c.k==="cons")c.v=(+c.v||0)*fc});return calc(t)}
function pm100(s){if(s.mode!=="uni")return null;var t=JSON.parse(JSON.stringify(s)),g=function(p){t.pM=p;var o=calc(t);return o.profit-o.oldTotE},p1=+s.pM||1e7,p2=p1*1.25,a=g(p1),b=g(p2);if(!isFinite(a)||a===b||!calc(s).oldTotE)return null;var p=p1-a*(p2-p1)/(b-a);return p>0?p:null}
BZ.fit100=function(){var s=S(),p=pm100(s);if(!p)return toast("종전자산·조합원 세대가 있어야 계산됩니다");s.pM=Math.round(p/1e5)*1e5;sv();render();toast("조합원 분양가를 평당 "+n0(s.pM/1e4)+"만원으로 맞췄습니다 (비례율 약 100%)")};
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
 var m=L.map("bzMap",{zoomControl:true,attributionControl:true});BZ.map=m;
 var osm=L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png",{maxZoom:19,attribution:"© OpenStreetMap"}),
  sat=L.tileLayer("https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}",{maxZoom:19,attribution:"위성 사진 © Esri, Maxar, Earthstar Geographics"}),
  lbl=L.tileLayer("https://server.arcgisonline.com/ArcGIS/rest/services/Reference/World_Transportation/MapServer/tile/{z}/{y}/{x}",{maxZoom:19,opacity:.7});
 (BZ.base==="sat"?sat:osm).addTo(m);if(BZ.base==="sat")lbl.addTo(m);
 L.control.layers({"일반 지도":osm,"위성 사진 (경계 그리기 좋음)":sat},{"도로 이름 겹치기":lbl},{collapsed:el.offsetWidth<700,position:"topright"}).addTo(m);
 m.on("baselayerchange",function(e){BZ.base=e.layer===sat?"sat":"osm";if(BZ.base==="sat"&&!m.hasLayer(lbl))lbl.addTo(m)});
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
 ".bz2{display:grid;grid-template-columns:1fr 1fr;gap:12px}@media(max-width:820px){.bz2{grid-template-columns:1fr}#bzMap{height:340px}}.bzSvg{width:100%;height:auto;display:block}.bzG textarea{width:100%;box-sizing:border-box;font-size:15px;padding:7px;min-height:72px;border:1px solid var(--line2,#c6c9cd);font-family:inherit}";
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
 (u?'<div class="'+(o.ratio>=100?'g':'r')+'"><small>비례율 (추정)</small><b>'+(OT(s)?pct(o.ratio):'종전자산 입력')+'</b><small>순수익 '+eok(o.profit)+'억</small></div>':'<div class="'+(g?'g':'r')+'"><small>사업 이익</small><b>'+eok(o.profit)+'억</b><small>매출 대비 '+pct(o.margin)+'</small></div>')+'</div>'}

BZ.view=function(){css();if(!BZ.A)BZ.A=ld();var s=S(),o=calc(s),b=box(),st=SITES[cur];
 var sites=SITES.filter(function(x){return isSite(x)}).map(function(x){return x.name});Object.keys(BZ.A.sites||{}).forEach(function(n){if(n!=="공통"&&sites.indexOf(n)<0)sites.push(n)});
 var h='<div class="bdw bzW"><h2 class="bdh">🏗 가설계·사업수지</h2><p class="sm">구역을 지도에 그리면(또는 면적을 넣으면) 용적률·평형 구성으로 <b>세대수·연면적·주차·동 배치</b>를 가설계하고, 그 결과로 <b>사업수지</b>(시행 분양 또는 조합 정비사업 비례율)·<b>민감도·자금 흐름</b>까지 이어서 계산합니다. 모든 값은 고칠 수 있고, 이 기기에만 저장됩니다.</p>'+
  '<div class="bzSc"><b>현장</b><select onchange="BZ.site(this.value)"><option value="">'+E(st&&isSite(st)?"지금 현장 따라가기: "+nm(st):"공통 (현장 없음)")+'</option>'+sites.map(function(n){return'<option'+(BZ.A.site===n?' selected':'')+'>'+E(n)+'</option>'}).join("")+'<option value="공통"'+(BZ.A.site==="공통"?' selected':'')+'>공통 (현장 없음)</option></select>'+
  '<b style="margin-left:10px">안</b>'+b.L.map(function(x,i){return'<button class="'+(i===b.i?'on':'')+'" onclick="BZ.sc('+i+')">'+E(x.nm)+'</button>'}).join("")+'<button onclick="BZ.scAdd()" title="지금 안을 복사해 새 안 만들기">＋ 안 복사</button><button onclick="BZ.scName()">✏ 이름</button><button onclick="BZ.scDel()">🗑</button></div>'+
  '<div class="bzSc"><b>사업 방식</b><button class="'+(s.mode!=="uni"?'on':'')+'" onclick="BZ.mode(\'dev\')">🏢 시행(분양) 사업</button><button class="'+(s.mode==="uni"?'on':'')+'" onclick="BZ.mode(\'uni\')">🏘 조합 정비사업 (재개발·재건축)</button></div>'+
  kpi(o,s)+'<div class="bzTab">'+["① 구역 지정","② 가설계","③ 사업수지","④ 민감도·자금","⑤ 안 비교·보고서"].map(function(t,i){return'<button class="'+(BZ.tab===i+1?'on':'')+'" onclick="BZ.t('+(i+1)+')">'+t+'</button>'}).join("")+'</div><div id="bzBody">'+body(s,o)+'</div></div>';
 if(BZ.tab<=2)setTimeout(mapInit,0);return h};
function body(s,o){return[tab1,tab2,tab3,tab4,tab5][BZ.tab-1](s,o)}
function refresh(full){if(full){render();return}var s=S(),o=calc(s),k=$("bzKpi");if(k)k.outerHTML=kpi(o,s);var r=$("bzOut");if(r)r.innerHTML=out(s,o);drawLay()}
function out(s,o){return[out1,out2,out3,out4,function(){return""}][BZ.tab-1](s,o)}

// ① 구역 지정
function tab1(s,o){var st=SITES[cur],has=st&&st.zone&&st.zone.length>2;
 return'<div class="bzC"><h3>사업 개요 <small>검토서 머리에 들어갑니다</small></h3><div class="bzG">'+txt('title','사업명','예) OO동 OO아파트 재건축정비사업')+txt('addr','위치','예) OO시 OO구 OO동 123 일원')+txt('memo','이 안의 설명 (안 비교에 표시)','예) 현행 3종 · 기본계획 허용용적률')+'<label style="grid-column:1/-1">자료 출처·전제 (한 줄에 하나, 검토서 유의사항에 들어감)<textarea onchange="BZ.u(&#39;src&#39;,this.value,0)">'+E(s.src||'')+'</textarea></label></div></div><div class="bzC"><h3>구역 경계 그리기 <small>지도를 눌러 꼭짓점을 찍으면 면적이 자동 계산됩니다</small></h3>'+
  '<div class="bzMb"><button class="btn'+(BZ.draw?' on':'')+'" onclick="BZ.dr()">'+(BZ.draw?'✔ 그리기 끝':'✏ 구역 그리기 시작')+'</button><button class="btn" onclick="BZ.undo()">↶ 마지막 점 지우기</button><button class="btn" onclick="BZ.clr()">🗑 경계 지우기</button>'+
  (has?'<button class="btn" onclick="BZ.fromSite()">📍 현장 구역 경계 불러오기</button>':'')+'<button class="btn" onclick="BZ.find()">🔍 주소로 찾기</button></div><div id="bzMap"></div>'+
  '<p class="bzNote">오른쪽 위에서 「위성 사진」으로 바꾸면 단지 경계를 보며 그릴 수 있습니다. 지적 경계와 다를 수 있으니, 정확한 면적은 아래 「구역 면적」에 직접 넣으세요(그린 경계가 있으면 그 면적을 씁니다).</p></div>'+
  '<div class="bzC"><h3>구역·용도지역</h3><div class="bzG">'+inp("area","구역 면적 (대장·측량 또는 경계 없을 때)","㎡",{ph:"예) 25000"})+'<label>계산에 쓸 면적<select onchange="BZ.u(&#39;aFix&#39;,+this.value,0)"><option value="0"'+(!+s.aFix?' selected':'')+'>지도에 그린 경계 면적</option><option value="1"'+(+s.aFix?' selected':'')+'>입력한 면적 (대장·측량)</option></select><i>지도 경계는 배치 그림에만 쓰고 계산은 대장 면적으로</i></label>'+inp("dona","정비기반시설 기부채납","%",{i:"도로·공원 등으로 빠지는 비율 → 남는 땅이 건축 대지"})+
  sel("zu","용도지역",Object.keys(ZU),{i:"국토계획법 시행령 제84·85조 상한 참고"})+inp("far","계획 용적률","%",{ph:String((ZU[s.zu]||[0,0])[1]),i:"조례·정비계획 기준용적률·허용용적률 (비우면 법정 상한)"})+
  '<label>법적상한용적률<select onchange="BZ.u(&#39;farUp&#39;,+this.value,0)"><option value="0"'+(!+s.farUp?' selected':'')+'>적용 안 함</option><option value="1"'+(+s.farUp?' selected':'')+'>적용 (도시정비법 제54조)</option></select><i>정비계획 용적률을 넘겨 법적상한까지</i></label>'+
  inp("farL","법적상한 용적률","%")+inp("nat","초과분 중 국민주택 공급","%",{i:"초과 용적률 연면적 중 인수자에게 공급하는 비율 (조례)"})+'</div></div><div id="bzOut">'+out1(s,o)+'</div>'}
function out1(s,o){var w=[];if(!o.siteA)w.push("구역을 그리거나 면적을 넣어 주세요.");if(+s.far>o.farL)w.push("계획 용적률이 "+s.zu+" 법정 상한("+o.farL+"%)보다 높습니다.");
 return(w.length?'<div class="bzWarn">'+w.join("<br>")+'</div>':'')+'<div class="bzC"><h3>대지 요약</h3><table class="bzT"><tr><th>구분</th><th>면적(㎡)</th><th>평</th><th>비고</th></tr>'+
  '<tr><td>구역 면적</td><td class="r">'+n0(o.siteA)+'</td><td class="r">'+n1(o.siteA/PY)+'</td><td>'+(o.aFix?'입력 면적 (대장·측량)'+(o.mapA?' · 지도 경계 '+n0(o.mapA)+'㎡':''):s.zone&&s.zone.length>2?'지도에 그린 경계 ('+s.zone.length+'개 점)':'직접 입력')+'</td></tr>'+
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

// ── 종전(기존 단지) 현황 · 조합원 추정 분담금 · 배치 구상도 (2026-11-30) ──
function txt(k,lab,ph){return'<label>'+lab+'<input value="'+E(S()[k]||"")+'" placeholder="'+E(ph||"")+'" onchange="BZ.u(&#39;'+k+'&#39;,this.value,0)"></label>'}
function oldBox(s,o){var R=s.old||[];
 return'<div class="bzC"><h3>기존 단지(종전) 현황 <small>단지·평형별 세대와 종전평가(추정)를 넣으면 조합원 수·종전자산·현금청산이 자동 계산됩니다</small></h3><div style="overflow-x:auto"><table class="bzT"><tr><th>구분 (단지·평형)</th><th>전용㎡</th><th>공급㎡</th><th>세대</th><th>종전평가 추정<br><small>만원/세대</small></th><th>합계 (억)</th><th></th></tr>'+
  R.map(function(r,i){return'<tr><td><input value="'+E(r.t)+'" data-i="'+i+'" onchange="BZ.ou(+this.dataset.i,&#39;t&#39;,this.value)" style="min-width:150px"></td>'+["ex","sup","n"].map(function(k){return'<td class="n"><input inputmode="decimal" value="'+E(r[k]||"")+'" data-i="'+i+'" onchange="BZ.ou(+this.dataset.i,&#39;'+k+'&#39;,this.value)"></td>'}).join("")+
   '<td class="n"><input inputmode="decimal" value="'+(r.v?E(r.v/1e4):"")+'" data-i="'+i+'" onchange="BZ.ou(+this.dataset.i,&#39;v&#39;,this.value)"></td><td class="r">'+eok((+r.n||0)*(+r.v||0))+'</td><td><button class="x" data-i="'+i+'" onclick="BZ.odel(+this.dataset.i)">✕</button></td></tr>'}).join("")+
  (R.length?'<tr class="s"><td>합계</td><td></td><td></td><td class="r">'+n0(o.oldN)+'</td><td></td><td class="r">'+eok(o.oldV)+'</td><td></td></tr>':'')+'</table></div>'+
  '<div class="bzMb"><button class="btn" onclick="BZ.oadd()">＋ 종전 평형 추가</button></div><div class="bzG">'+inp("cashOut","현금청산 (분양 미신청)","% (세대)",{i:"분양신청을 안 해 돈으로 받는 비율 (가정)"})+inp("oldFar","기존 용적률","%")+inp("oldG","기존 건물 연면적","㎡",{i:"철거비 계산"})+'</div>'+
  (o.oldAuto?'<p class="bzNote">분양신청 조합원 '+n0(o.memIn)+'명 · 종전자산(분양신청자) '+eok(o.oldTotE)+'억 · 현금청산 '+n0(o.oldN-o.memIn)+'세대 약 '+eok(o.cashC)+'억 → 지출 「손실보상·현금청산」에 자동으로 들어갑니다 (그 칸에 직접 금액을 넣으면 직접 넣은 값을 씀). 종전평가는 감정평가 전 추정값입니다.</p>':'')+
  (o.fit&&o.fit.length?'<table class="bzT"><tr><th>기존 평형 이상</th><th>조합원 (분양신청)</th><th>새로 짓는 같은 크기 이상 분양 세대</th><th>판정</th></tr>'+o.fit.map(function(f){return'<tr><td>전용 '+n1(f.ex)+'㎡ 이상</td><td class="r">'+n0(f.need)+'명</td><td class="r">'+n0(f.have)+'세대</td><td>'+(f.need>f.have?'<b style="color:#b3261e">'+n0(f.need-f.have)+' 모자람</b>':'충분')+'</td></tr>'}).join("")+'</table><p class="bzNote">지금 사는 집보다 작은 집을 받는 조합원이 없도록 평형별로 봅니다 (임대·국민주택 인수분은 뺌).</p>':'')+
  (o.fitBad&&o.fitBad.length?'<div class="bzWarn">'+o.fitBad.map(function(f){return'기존 '+n1(f.ex)+'㎡ 이상 조합원 '+n0(f.need)+'명 > 새 '+n1(f.ex)+'㎡ 이상 '+n0(f.have)+'세대'}).join(' · ')+' — 큰 평형 비율을 늘리세요.</div>':'')+
  (o.memShort?'<div class="bzWarn">새로 짓는 분양 세대가 조합원보다 '+n0(o.memShort)+'세대 모자랍니다. 용적률·평형 구성을 다시 보세요.</div>':'')+'</div>'}
BZ.ou=function(i,k,v){var r=(S().old||[])[i];if(!r)return;if(k==="t")r.t=v;else{var x=parseFloat(String(v).replace(/,/g,""))||0;r[k]=k==="v"?x*1e4:x}sv();render()};
BZ.oadd=function(){var s=S();s.old=s.old||[];s.old.push({t:"종전 평형",ex:84,sup:105,n:0,v:0});sv();render()};
BZ.odel=function(i){var s=S();(s.old||[]).splice(i,1);sv();render()};
function dues(s,o){if(s.mode!=="uni"||!o.oldAuto)return null;var NT=o.T.filter(function(x){return x.m>0});if(!NT.length)NT=o.T.filter(function(x){return x.n>0});
 return{NT:NT,rows:o.old.map(function(r){var rv=(+r.v||0)*o.ratio/100;return{r:r,rv:rv,d:NT.map(function(x){var p=x.sup/PY*(+s.pM||0);return p-rv})}})}}
function duesT(s,o){var D=dues(s,o);if(!D)return"";var f=function(v){return v<0?'<span style="color:#2f6b45">환급 '+n1(-v/1e8)+'억</span>':n1(v/1e8)+'억'};
 return'<table class="bzT"><tr><th rowspan="2">종전 (단지·평형)</th><th rowspan="2">종전평가<br>추정</th><th rowspan="2">권리가액<br><small>× 비례율 '+pct(o.ratio)+'</small></th><th colspan="'+D.NT.length+'">새 아파트 받을 때 추정 분담금 (조합원 분양가 − 권리가액)</th></tr><tr>'+
  D.NT.map(function(x){return'<th>'+E(x.t)+'<br><small>공급 '+n1(x.sup/PY)+'평 · '+n1(x.sup/PY*(+s.pM||0)/1e8)+'억</small></th>'}).join("")+'</tr>'+
  D.rows.map(function(q){return'<tr><td>'+E(q.r.t)+'</td><td class="r">'+n1((+q.r.v||0)/1e8)+'억</td><td class="r">'+n1(q.rv/1e8)+'억</td>'+q.d.map(function(v){return'<td class="r">'+f(v)+'</td>'}).join("")+'</tr>'}).join("")+'</table>'}
function duesBox(s,o){if(s.mode!=="uni")return"";if(!o.oldAuto)return'<div class="bzC"><h3>조합원 추정 분담금</h3><p class="bzNote">위 「기존 단지(종전) 현황」에 평형별 세대·종전평가를 넣으면 평형별 분담금 표가 나옵니다.</p></div>';
 return'<div class="bzC"><h3>조합원 추정 분담금 <small>세대당 · 억원</small></h3><div style="overflow-x:auto">'+duesT(s,o)+'</div><p class="bzNote">권리가액 = 종전평가 × 비례율, 분담금 = 새 아파트 조합원 분양가(공급 평당 '+n0((+s.pM||0)/1e4)+'만원) − 권리가액. 이주비 이자·중도금 이자 등 개인 부담은 빠져 있습니다. 실제 금액은 감정평가와 관리처분계획으로 정해집니다.</p></div>'}
function planSvg(s,o,W,H){if(!s.zone||s.zone.length<3)return"";W=W||640;H=H||440;var c=cen(s.zone),Z=toXY(s.zone,c),lo=layout(s,o),R=lo?lo.rects.map(function(r){return toXY(r,c)}):[];
 var xs=Z.map(function(p){return p[0]}),ys=Z.map(function(p){return p[1]}),x0=Math.min.apply(null,xs),x1=Math.max.apply(null,xs),y0=Math.min.apply(null,ys),y1=Math.max.apply(null,ys),pd=34,sc=Math.min((W-2*pd)/((x1-x0)||1),(H-2*pd-16)/((y1-y0)||1));
 var ox=Math.max(0,(W-2*pd-(x1-x0)*sc)/2),X=function(p){return(pd+ox+(p[0]-x0)*sc).toFixed(1)},Y=function(p){return(pd+(y1-p[1])*sc).toFixed(1)},pts=function(P){return P.map(function(p){return X(p)+","+Y(p)}).join(" ")};
 var L=[20,50,100,200,500].filter(function(v){return v*sc<=W*0.28}).pop()||20,g='<polygon points="'+pts(Z)+'" fill="#f3ece2" stroke="#a5462a" stroke-width="2" stroke-dasharray="7 4"/>';
 R.forEach(function(P,i){var cx=P.reduce(function(a,p){return a+p[0]},0)/4,cy=P.reduce(function(a,p){return a+p[1]},0)/4;g+='<polygon points="'+pts(P)+'" fill="#3d6f8e" fill-opacity=".8" stroke="#24506b"/><text x="'+X([cx,cy])+'" y="'+(+Y([cx,cy])+4)+'" font-size="'+Math.max(8,Math.min(12,sc*9))+'" text-anchor="middle" fill="#fff" font-weight="700">'+(i+1)+'</text>'});
 var nx=W-30;g+='<g transform="translate('+nx+',30)"><polygon points="0,-16 7,6 0,1 -7,6" fill="#24506b"/><text y="20" font-size="11" text-anchor="middle" fill="#24506b">북</text></g>';
 g+='<g transform="translate('+pd+','+(H-14)+')"><rect width="'+(L*sc).toFixed(1)+'" height="5" fill="#333"/><text x="'+(L*sc+6).toFixed(1)+'" y="6" font-size="11" fill="#333">'+L+'m</text></g>';
 return'<svg class="bzSvg" viewBox="0 0 '+W+' '+H+'" role="img" aria-label="배치 구상도"><rect width="'+W+'" height="'+H+'" fill="#fff"/>'+g+'<text x="'+pd+'" y="18" font-size="12" fill="#555">구역 '+n0(o.siteA)+'㎡ · '+(lo?lo.rects.length:0)+'개 동 표시'+(lo&&lo.fit<lo.need?' (필요 '+lo.need+'개 중 들어간 것만)':'')+' · 동 번호 = 배치 순서</text></svg>'}

// ③ 사업수지
function tab3(s,o){var u=s.mode==="uni";
 return(u?oldBox(s,o):'')+'<div class="bzC"><h3>수입 기준</h3><div class="bzG">'+inp("pA","일반분양가 (공통)","만원/평",{f:1e4,i:"공급면적 평당"})+inp("pC","근생 분양가","만원/평",{f:1e4})+inp("pR","임대·인수 가격","만원/평",{f:1e4,i:"표준건축비 기준 인수가격 (고시 확인)"})+
  (u?(o.oldAuto?'<label>조합원 수 (자동)<input disabled value="'+n0(o.memIn)+'명"><i>위 종전 현황 − 현금청산</i></label>':inp("memN","조합원 수","명",{i:"분양 신청 조합원 (위 종전 현황을 넣으면 자동)"}))+inp("pM","조합원 분양가","만원/평",{f:1e4})+(o.oldAuto?'<label>종전자산 총액 (자동)<input disabled value="'+eok(o.oldTotE)+'억원"><i>분양신청자 종전평가 합계</i></label>':inp("oldTot","종전자산 총액","억원",{f:1e8,i:"감정평가 합계 → 비례율 계산"}))+inp("mvTot","이주비 총액","억원",{f:1e8})+inp("mvR","이주비 금리","%")+inp("mvY","이주 기간","년"):'')+'</div></div>'+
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
 var m='<div class="bzC"><h3>지표</h3><table class="bzT">'+(u?'<tr><td>추정 비례율</td><td class="r"><b>'+(OT(s)?pct(o.ratio):'종전자산을 넣어 주세요')+'</b></td><td>(총수입 − 총지출) ÷ 종전자산 총액 × 100</td></tr>':'')+
  (u&&OT(s)?(function(){var p=pm100(s);return'<tr><td>비례율 100% 조합원 분양가</td><td class="r"><b>'+(p?n0(p/1e4)+'만원/평':'—')+'</b></td><td>'+(p?'일반분양가의 '+pct(p/(+s.pA||1)*100)+' · <button class="btn" style="font-size:13px;padding:3px 8px" onclick="BZ.fit100()">이 값으로 맞추기</button>':'')+'</td></tr>'})():'')+'<tr><td>매출 대비 이익률</td><td class="r">'+pct(o.margin)+'</td><td>시행 사업은 보통 10% 안팎을 목표로 봄</td></tr>'+
  '<tr><td>손익분기 분양가 수준</td><td class="r">'+(f==null?'—':pct(f*100))+'</td><td>지금 분양가의 이 수준이면 이익 0 '+(f!=null?'(공통 일반분양가 약 '+n0((+s.pA||0)*f/1e4)+'만원/평)':'')+'</td></tr>'+
  '<tr><td>토지비 / 수입</td><td class="r">'+pct(o.sales?o.landC/o.sales*100:0)+'</td><td></td></tr><tr><td>공사비 / 수입</td><td class="r">'+pct(o.sales?o.consC/o.sales*100:0)+'</td><td>연면적 평당 '+n0(o.gfaPy?o.consC/o.gfaPy/1e4:0)+'만원</td></tr>'+
  '<tr><td>'+(u?'대출':'PF')+' 규모</td><td class="r">'+eok(o.pfAmt)+'억</td><td></td></tr></table></div>';
 return'<div class="bz2"><div class="bzC"><h3>사업수지표</h3>'+t+'</div><div>'+m+'<div class="bzC"><h3>지출 구성</h3>'+bars(o)+'</div></div></div>'+(u?duesBox(s,o)+'<div class="bzC"><button class="btn p" onclick="BZ.toRt()">🧮 이 결과를 「비례율 계산」으로 보내기</button> <span class="bzNote">조합원·일반분양 세대·면적·분양가·공사비·종전자산을 비례율 계산표의 새 안으로 넣습니다.</span></div>':'')}
function bars(o){var G=o.grp,ks=Object.keys(G).sort(function(a,b){return G[b]-G[a]}),mx=Math.max.apply(null,ks.map(function(k){return G[k]}).concat([1])),C=["#24506b","#3d6f8e","#6b93ad","#b08a3e","#a5462a","#2f6b45","#7a5c8e","#8a8f96","#4f7f6a"];
 return'<svg class="bzSvg" viewBox="0 0 420 '+(ks.length*26+10)+'" role="img" aria-label="지출 묶음별 금액">'+ks.map(function(k,i){var w=Math.max(2,G[k]/mx*250);return'<text x="0" y="'+(i*26+20)+'" font-size="12" fill="#333">'+E(k)+'</text><rect x="110" y="'+(i*26+8)+'" width="'+w+'" height="16" fill="'+C[i%C.length]+'"/><text x="'+(116+w)+'" y="'+(i*26+20)+'" font-size="12" fill="#333">'+eok(G[k])+'억</text>'}).join("")+'</svg>'}

// ④ 민감도·자금 흐름
function tab4(s,o){return'<div id="bzOut">'+out4(s,o)+'</div>'}
function out4(s,o){var u=s.mode==="uni",F=[-10,-5,0,5,10];
 var t='<table class="bzT bzSen"><tr><th>공사비 ＼ 분양가</th>'+F.map(function(f){return'<th>'+(f>0?"+":"")+f+'%</th>'}).join("")+'</tr>'+F.map(function(fc){return'<tr><th>'+(fc>0?"+":"")+fc+'%</th>'+F.map(function(fp){var r=tweak(s,1+fp/100,1+fc/100),v=u&&OT(s)?r.ratio:r.profit/1e8,good=u&&OT(s)?v>=100:v>=0;
  return'<td class="'+(fp===0&&fc===0?'base':'')+'" style="background:'+(good?'rgba(47,107,69,'+Math.min(.45,.08+Math.abs(u&&OT(s)?v-100:r.margin)/40)+')':'rgba(181,84,42,'+Math.min(.45,.1+Math.abs(u&&OT(s)?v-100:r.margin)/40)+')')+'">'+(u&&OT(s)?pct(v):n1(v)+'억')+'</td>'}).join("")+'</tr>'}).join("")+'</table>';
 var cf=cash(s,o);
 return'<div class="bzC"><h3>민감도 <small>'+(u&&OT(s)?'비례율':'사업 이익')+' — 일반분양가·공사비가 바뀌면</small></h3>'+t+'<p class="bzNote">초록은 '+(u&&OT(s)?'비례율 100% 이상':'이익')+', 붉은색은 '+(u&&OT(s)?'100% 미만':'손실')+'. 판매비·부담금처럼 분양가에 비례하는 항목도 같이 바뀌어 계산됩니다.</p></div>'+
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

function senT(s){var u=s.mode==="uni"&&OT(s),F=[-10,-5,0,5,10];return'<table><tr><th>공사비＼분양가</th>'+F.map(function(f){return'<th>'+(f>0?"+":"")+f+'%</th>'}).join("")+'</tr>'+F.map(function(fc){return'<tr><th>'+(fc>0?"+":"")+fc+'%</th>'+F.map(function(fp){var r=tweak(s,1+fp/100,1+fc/100);return'<td class="r"'+(fp===0&&fc===0?' style="font-weight:700;background:#e8eef2"':'')+'>'+(u?pct(r.ratio):eok(r.profit)+'억')+'</td>'}).join("")+'</tr>'}).join("")+'</table>'}
// ⑤ 안 비교·보고서
function tab5(s,o){var b=box(),R=b.L.map(function(x){return[x,calc(x)]}),u=R.some(function(x){return x[0].mode==="uni"});
 var rows=[["사업 방식",function(x){return x[0].mode==="uni"?"조합 정비사업":"시행 분양"}],["구역 면적(㎡)",function(x){return n0(x[1].siteA)}],["용도지역",function(x){return x[0].zu}],["적용 용적률",function(x){return pct(x[1].farE)}],["세대수",function(x){return n0(x[1].units)}],["동 · 층",function(x){return x[1].dong+"동 · "+x[1].fl+"층"}],
  ["전체 연면적(평)",function(x){return n0(x[1].gfaPy)}],["주차(대)",function(x){return n0(x[1].pkPlan)}],["총 수입(억)",function(x){return eok(x[1].sales)}],["총 지출(억)",function(x){return eok(x[1].cost)}],["이익(억)",function(x){return eok(x[1].profit)}],["이익률",function(x){return pct(x[1].margin)}],["조합원 분양가(만원/평)",function(x){return x[0].mode==="uni"?n0((+x[0].pM||0)/1e4):"—"}],["평균 분담금(억/세대)",function(x){return avgDue(x[0],x[1])}]].concat(u?[["비례율",function(x){return x[0].mode==="uni"&&OT(x[0])?pct(x[1].ratio):"—"}]]:[]);
 return'<div class="bzC"><h3>안 비교</h3><div style="overflow-x:auto"><table class="bzT"><tr><th>항목</th>'+R.map(function(x,i){return'<th'+(i===b.i?' style="background:#24506b;color:#fff"':'')+'>'+E(x[0].nm)+'</th>'}).join("")+'</tr>'+rows.map(function(r){return'<tr><td>'+r[0]+'</td>'+R.map(function(x){return'<td class="r">'+r[1](x)+'</td>'}).join("")+'</tr>'}).join("")+'</table></div>'+
  '<p class="bzNote">안을 늘리려면 위쪽 「＋ 안 복사」로 지금 안을 복사한 뒤 값을 바꾸세요.</p></div>'+
  '<div class="bzC"><h3>종합 검토 의견 <small>검토서 「종합 검토 의견」에 들어갑니다 · 한 줄에 하나 · 모든 안 공통</small></h3><div class="bzG"><label style="grid-column:1/-1"><textarea style="min-height:160px" onchange="BZ.opin(this.value)">'+E(box().opin||"")+'</textarea></label></div></div>'+
  '<div class="bzC"><h3>보고서 · 내보내기</h3><div class="bzMb"><button class="btn p" onclick="BZ.pvAll=0;BZ.rep()">📄 검토서 미리보기 · 저장</button>'+(box().L.length>1?'<button class="btn p" onclick="BZ.pvAll=1;BZ.rep()">📊 모든 안 비교표</button>':'')+'<button class="btn" onclick="BZ.csv()">📊 수지표 엑셀(CSV)</button><button class="btn" onclick="BZ.json()">💾 파일로 저장</button><label class="btn">📂 파일 불러오기<input type="file" accept=".json" hidden onchange="BZ.load(this)"></label>'+(s.mode==="uni"?'<button class="btn" onclick="BZ.toRt()">🧮 비례율 계산으로 보내기</button>':'')+'</div>'+
  '<p class="bzNote">검토서는 지금 안(「'+E(s.nm)+'」)으로 만듭니다. 모든 값은 가설계 단계 추정이며 실제는 측량·정비계획·건축심의·감정평가·시공사 견적으로 확정됩니다.</p></div>'}

// ── 내보내기 ──
BZ.opin=function(v){box().opin=v;sv()};
function cmpHtml(){var b=box(),cur=S(),k=key(),R=b.L.map(function(x){return[x,calc(x)]}),ttl=cur.title||(k==="공통"?"OO구역":k),hd=repHtml().split("<body")[0].replace(/<title>[^<]*<\/title>/,"<title>"+E(ttl)+" 가설계 안별 비교</title>");
 var H=function(t,pb){return'<h2'+(pb?' class="pb"':'')+'>'+t+'</h2>'},num=function(v){return typeof v==="number"&&isFinite(v)?v:null};
 var tb=function(rows){return'<table><tr><th style="width:17%">항목</th>'+R.map(function(q){return'<th'+(q[0]===cur?' style="background:#24506b;color:#fff"':'')+'>'+E(q[0].nm)+'</th>'}).join("")+'</tr>'+rows.map(function(r){if(r.sec)return'<tr><td colspan="'+(R.length+1)+'" style="background:#e9eef2;font-weight:700;text-align:left">'+r.sec+'</td></tr>';
  var vs=r[2]?R.map(function(q){return num(r[2](q[0],q[1]))}):null,ok=vs?vs.filter(function(v){return v!==null}):[],best=vs&&ok.length>1&&r[3]?(r[3]==="max"?Math.max.apply(null,ok):Math.min.apply(null,ok)):null;
  return'<tr><td style="text-align:left">'+r[0]+'</td>'+R.map(function(q,i){var hi=best!==null&&vs[i]===best;return'<td class="r"'+(hi?' style="background:#fff3c4;font-weight:700"':'')+'>'+r[1](q[0],q[1])+'</td>'}).join("")+'</tr>'}).join("")+'</table>'};
 var types=[];R.forEach(function(q){q[1].T.forEach(function(t){if(types.indexOf(t.t)<0)types.push(t.t)})});types.sort(function(a,c){return parseFloat(a)-parseFloat(c)});
 var grps=[];R.forEach(function(q){Object.keys(q[1].grp||{}).forEach(function(g){if(grps.indexOf(g)<0)grps.push(g)})});
 var uni=function(x){return x.mode==="uni"},due=function(x,o){return uni(x)&&o.memN&&o.oldTotE?(o.memS-o.oldTotE*o.ratio/100)/o.memN:null},gen=function(o){return o.T.reduce(function(a,t){return a+(t.s||0)},0)};
 var h=hd+'<body><h1>'+E(ttl)+'</h1><div class="sub">가설계 안별 비교표 ('+R.length+'개 안) · '+today()+'</div>'+
 '<p class="n">노란 칸 = 그 줄에서 가장 유리한 값 · 짙은 머리글 = 지금 고른 안 · 모든 값은 가설계 단계 추정치</p>'+
 H("Ⅰ. 안별 개요")+'<table><tr><th style="width:12%">안</th><th>내용</th><th style="width:13%">용도지역</th><th style="width:9%">적용 용적률</th><th style="width:9%">기부채납</th></tr>'+R.map(function(q){return'<tr><td><b>'+E(q[0].nm)+'</b></td><td style="text-align:left">'+E(q[0].memo||"")+'</td><td>'+E(q[0].zu)+'</td><td class="r">'+pct(q[1].farE)+'</td><td class="r">'+pct(q[0].dona)+'</td></tr>'}).join("")+'</table>'+
 H("Ⅱ. 건축 규모")+tb([
  ["구역 면적(㎡)",function(x,o){return n0(o.siteA)}],
  ["적용 용적률",function(x,o){return pct(o.farE)},function(x,o){return o.farE},"max"],
  ["건폐율 (계획 / 상한)",function(x,o){return pct(o.bcr)+" / "+o.bcrL+"%"}],
  ["전체 연면적(평)",function(x,o){return n0(o.gfaPy)}],
  ["세대수",function(x,o){return"<b>"+n0(o.units)+"</b>"},function(x,o){return o.units},"max"],
  ["기존 대비",function(x,o){return o.oldN?(o.units>=o.oldN?"+":"")+n0(o.units-o.oldN):"—"}],
  ["동 · 최고층",function(x,o){return o.dong+"동 · "+o.fl+"층"}],
  ["최고 높이(m)",function(x,o){return n0(o.H)}],
  ["주차(대) · 세대당",function(x,o){return n0(o.pkPlan)+" · "+(o.units?(o.pkPlan/o.units).toFixed(2):"—")}],
  {sec:"평형별 공급 세대 (전용면적)"}].concat(types.map(function(tn){return[tn,function(x,o){var t=o.T.filter(function(z){return z.t===tn})[0];return t&&t.n?n0(t.n)+(t.k?' <small>(인수 '+n0(t.k)+')</small>':''):"—"}]})).concat([
  ["임대·국민주택 인수",function(x,o){return n0(o.takeN)}],
  ["조합원 배정",function(x,o){return uni(x)?n0(o.memN):"—"}],
  ["일반분양",function(x,o){return n0(gen(o))},function(x,o){return gen(o)},"max"],
  ["조합원 대비 부족",function(x,o){return o.memShort?'<b style="color:#b3261e">'+n0(o.memShort)+'</b>':"없음"}]]))+
 H("Ⅲ. 사업수지",1)+tb([{sec:"수입 (억원)"},
  ["일반분양",function(x,o){return eok(o.genS)}],["조합원 분양",function(x,o){return eok(o.memS)}],["임대·국민주택 인수",function(x,o){return eok(o.takeS)}],["근린생활시설",function(x,o){return eok(o.comS)}],
  ["<b>총 수입</b>",function(x,o){return"<b>"+eok(o.sales)+"</b>"}],{sec:"지출 (억원)"}].concat(grps.map(function(g){return[g,function(x,o){return eok((o.grp||{})[g]||0)}]})).concat([
  ["<b>총 지출</b>",function(x,o){return"<b>"+eok(o.cost)+"</b>"}],
  ["공사비 (연면적 평당, 만원)",function(x,o){return o.gfaPy?n0(o.consC/o.gfaPy/1e4):"—"}],{sec:"사업성"},
  ["사업 이익(억)",function(x,o){return eok(o.profit)},function(x,o){return o.profit},"max"],
  ["매출 대비 이익률",function(x,o){return pct(o.margin)},function(x,o){return o.margin},"max"],
  ["조합원 분양가(만원/평)",function(x,o){return uni(x)?n0((+x.pM||0)/1e4):"—"}],
  ["비례율",function(x,o){return uni(x)&&OT(x)?pct(o.ratio):"—"},function(x,o){return uni(x)&&OT(x)?o.ratio:null},"max"],
  ["비례율 100% 조합원 분양가(만원/평)",function(x,o){var p=pm100(x);return p?n0(p/1e4):"—"},function(x,o){return pm100(x)},"min"],
  ["<b>평균 분담금(억/세대)</b>",function(x,o){var d=due(x,o);return d===null?"—":"<b>"+n1(d/1e8)+"</b>"},function(x,o){return due(x,o)},"min"]]))+
 '<p class="n">평균 분담금 = (조합원 분양가 합계 − 분양신청자 권리가액 합계) ÷ 조합원 수. 조합원 분양가를 바꿔도 평균 분담금은 같고 비례율 숫자만 달라짐.</p>'+
 (R[0][1].fit&&R[0][1].fit.length?H("Ⅳ. 평형별 조합원 배정 판정")+tb(R[0][1].fit.map(function(f0){return["기존 "+n1(f0.ex)+"㎡ 이상 ("+n0(f0.need)+"명)",function(x,o){var f=(o.fit||[]).filter(function(z){return z.ex===f0.ex})[0];return f?n0(f.have)+"세대 · "+(f.need>f.have?'<b style="color:#b3261e">'+n0(f.need-f.have)+" 모자람</b>":"충분"):"—"}]}))+'<p class="n">새로 짓는 같은 크기 이상 분양 세대(임대·국민주택 인수분 제외)가 그 크기 이상을 가진 조합원보다 많아야 지금보다 작은 집을 받는 조합원이 없음.</p>':'')+
 (R[0][1].oldAuto?H("Ⅴ. 종전 평형별 추정 분담금 (같은 크기 받을 때, 억원)")+tb(R[0][1].old.map(function(r){return[E(r.t),function(x,o){if(!uni(x))return"—";var c=o.T.filter(function(t){return t.n>0&&t.ex>=+r.ex-1}).sort(function(a,z){return a.ex-z.ex})[0];if(!c)return"—";var d=c.sup/PY*(+x.pM||0)-(+r.v||0)*o.ratio/100;return(d<0?'환급 '+n1(-d/1e8):n1(d/1e8))+' <small>('+E(c.t)+')</small>'}]}))+'<p class="n">분담금 = 새 아파트 조합원 분양가 − 권리가액(종전평가 × 비례율). 세대별 실제 금액은 감정평가·관리처분계획으로 정해짐.</p>':'')+
 H("Ⅵ. 배치 구상 비교",1)+'<div style="display:grid;grid-template-columns:1fr 1fr;gap:12px">'+R.map(function(q){return'<div style="border:1px solid #ccc;padding:6px;break-inside:avoid"><b>'+E(q[0].nm)+'</b> <small>'+n0(q[1].units)+'세대 · '+q[1].dong+'동 · 최고 '+q[1].fl+'층 · '+pct(q[1].farE)+'</small>'+planSvg(q[0],q[1],520,330)+'</div>'}).join("")+'</div><p class="n">배치는 구역 경계 안 참고용 격자 배치. 실제 동 배치·층수는 건축계획·경관심의에서 정해짐.</p>'+
 (b.opin?H("Ⅶ. 종합 검토 의견")+'<ol class="op">'+String(b.opin).split(/\n+/).filter(Boolean).map(function(x){return'<li>'+E(x)+'</li>'}).join("")+'</ol>':'')+
 (cur.src?H("자료 출처")+'<ol>'+String(cur.src).split(/\n+/).filter(Boolean).map(function(x){return'<li>'+E(x)+'</li>'}).join("")+'</ol>':'')+
 '<p class="n">이 비교표는 가설계 단계 사전 검토 자료로, 법령·조례·정비기본계획 기준값은 참고용입니다. 용도지역·용적률 완화 요건·특별법 대상 여부는 관계기관 확인이 필요합니다.</p></body></html>';return h}
function pvDoc(){return BZ.pvAll?cmpHtml():repHtml()}
function repName(){if(BZ.pvAll){var t0=(S().title||key()).replace(/[\/:*?"<>|]/g,"").slice(0,40);return t0+"_가설계_안별비교_A3.html"}var s=S(),t=(s.title||key()).replace(/[\/:*?"<>|]/g,"").slice(0,40);return(t+"_가설계·사업성검토_A3_"+s.nm).replace(/[\/:*?"<>|]/g,"").replace(/s+/g," ")+".html"}
function pvSites(){try{return(window.SITES||[]).filter(function(x){return x&&isSite(x)}).map(function(x){return x.name})}catch(e){return[]}}
BZ.rep=function(){var d=document.getElementById("bzPv");if(!d){d=document.createElement("div");d.id="bzPv";document.body.appendChild(d)}
 var b=box(),s=S(),st=pvSites(),k=key(),def=st.filter(function(n){return k.indexOf(n)===0})[0]||(typeof cur!=="undefined"&&SITES[cur]&&isSite(SITES[cur])?SITES[cur].name:"");
 d.innerHTML='<style>#bzPv{position:fixed;inset:0;z-index:9000;background:#5d656d;display:flex;flex-direction:column}#bzPv .pvH{background:#1f3a4d;color:#fff;padding:10px 12px;display:flex;flex-wrap:wrap;gap:8px;align-items:center}#bzPv .pvH b{font-size:18px;margin-right:6px}#bzPv select{font-size:16px;padding:6px 8px;max-width:100%;color:#111!important;background:#fff!important;border:1px solid #9aa;height:auto;min-height:38px}#bzPv select option{color:#111;background:#fff}#bzPv .pvH .btn{font-size:15px;padding:7px 12px;background:#fff;color:#1f3a4d;border:0}#bzPv .pvH .btn.p{background:#f0b429;color:#111;font-weight:700}#bzPv .pvM{background:#eef3f6;color:#1f3a4d;padding:8px 12px;font-size:15px;line-height:1.5}#bzPv .pvB{flex:1;overflow:auto;-webkit-overflow-scrolling:touch}#bzPv .pvW{transform-origin:0 0}#bzPv iframe{border:0;width:1180px;display:block;background:#7d858d}@media(max-width:700px){#bzPv .pvH b{width:100%}}</style>'+
 '<div class="pvH"><b>📄 검토서 미리보기</b><label style="font-size:15px">볼 문서 <select onchange="BZ.pvSel(+this.value)">'+(b.L.length>1?'<option value="-1"'+(BZ.pvAll?' selected':'')+'>★ 모든 안 비교표 ('+b.L.length+'개 안)</option>':'')+b.L.map(function(x,i){return'<option value="'+i+'"'+(!BZ.pvAll&&i===b.i?' selected':'')+'>'+E(x.nm)+' 검토서</option>'}).join("")+'</select></label>'+
 '<button class="btn p" onclick="BZ.pvPrint()">🖨 인쇄 · PDF로 저장</button><button class="btn" onclick="BZ.pvSave()">💾 이 기기에 저장</button>'+
 (st.length?'<button class="btn" onclick="BZ.pvBox()">📁 문서함에 저장</button><select id="bzPvSite" title="저장할 현장">'+st.map(function(n){return'<option'+(n===def?' selected':'')+'>'+E(n)+'</option>'}).join("")+'</select>':'')+
 '<button class="btn" style="margin-left:auto" onclick="BZ.pvClose()">✕ 닫기</button></div>'+
 '<div class="pvM">지금 보이는 것: '+(BZ.pvAll?'<b>모든 안 비교표</b> — '+b.L.map(function(x){return E(x.nm)}).join(" · "):'<b>'+E(s.nm)+'</b>'+(s.memo?' — '+E(s.memo):''))+'<br><small>A3 세로로 인쇄됩니다. 휴대폰은 「인쇄 · PDF로 저장」에서 프린터를 「PDF로 저장」으로 고르세요. 「이 기기에 저장」은 이 화면 그대로의 파일(html)을 저장·공유합니다.</small></div>'+
 '<div class="pvB" id="bzPvB"><div class="pvW" id="bzPvW"><iframe id="bzPvF" title="검토서 미리보기"></iframe></div></div>';
 var f=document.getElementById("bzPvF");f.onload=pvFit;f.srcdoc=pvDoc();window.addEventListener("resize",pvFit)};
function pvFit(){var f=document.getElementById("bzPvF"),B=document.getElementById("bzPvB"),W=document.getElementById("bzPvW");if(!f||!B)return;try{f.style.height=(f.contentDocument.documentElement.scrollHeight+20)+"px"}catch(e){}
 var k=Math.min(1,(B.clientWidth-4)/1180);W.style.transform="scale("+k+")";W.style.width="1180px";W.style.height=(f.offsetHeight*k)+"px";B.style.overflowX=k<1?"hidden":"auto"}
BZ.pvSel=function(i){if(i<0)BZ.pvAll=1;else{BZ.pvAll=0;box().i=i;sv()}BZ.rep()};
BZ.pvClose=function(){var d=document.getElementById("bzPv");if(d)d.remove();window.removeEventListener("resize",pvFit);render()};
BZ.pvPrint=function(){var f=document.getElementById("bzPvF");try{f.contentWindow.focus();f.contentWindow.print()}catch(e){toast("인쇄 창을 열 수 없습니다. 「이 기기에 저장」 후 열어서 인쇄하세요")}};
BZ.pvSave=async function(){var nm=repName(),bl=new Blob([pvDoc()],{type:"text/html"});
 try{var fl=new File([bl],nm,{type:"text/html"});if(navigator.canShare&&navigator.canShare({files:[fl]})&&/Android|iPhone|iPad/i.test(navigator.userAgent)){await navigator.share({files:[fl],title:nm});return}}catch(e){if(e&&e.name==="AbortError")return}
 var l=document.createElement("a");l.href=URL.createObjectURL(bl);l.download=nm;document.body.appendChild(l);l.click();l.remove();toast("「"+nm+"」을 내려받았습니다")};
BZ.pvBox=async function(){var se=document.getElementById("bzPvSite");if(!se)return;var site=se.value,p=new Date(),z=function(v){return(v<10?"0":"")+v},nm=repName().replace(/.html$/,"")+"_"+String(p.getFullYear()).slice(2)+z(p.getMonth()+1)+z(p.getDate())+"-"+z(p.getHours())+z(p.getMinutes())+".html";
 try{var r=await fetch("/api/boxput?site="+encodeURIComponent(site)+"&sub="+encodeURIComponent("08_보고서")+"&name="+encodeURIComponent(nm),{method:"POST",headers:{"X-PM":"1"},body:new Blob([pvDoc()],{type:"text/html"})}).then(function(x){return x.json()});
  if(r&&r.error)throw r.error;toast("문서함 「"+site+" / 08_보고서」에 저장했습니다")}catch(e){toast("문서함 저장 실패: "+e)}};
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
 R.gfa=Math.round(o.gfa);var cs=s.it.filter(function(c){return c.k==="cons"})[0];R.cp=cs?+cs.v:0;R.old={tot:Math.round(o.oldTotE)||0,ex:0};
 R.costs.forEach(function(c){if(c.k==="build")return;c.a=0;c.r=0});var other=o.cost-o.consC,etc=R.costs.filter(function(c){return c.k!=="build"&&c.k!=="res"})[0];if(etc){etc.a=other;etc.note="가설계·사업수지에서 넘어온 공사비 외 지출 합계"}
 A.sites[k]=A.sites[k]||{cur:null,saved:[],base:null};if(A.sites[k].cur){A.sites[k].saved=(A.sites[k].saved||[]).concat([{name:"보관 "+today(),at:new Date().toISOString(),d:A.sites[k].cur}])}A.sites[k].cur=R;A.site=k;
 if(typeof rtAllPut==="function")rtAllPut(A);else try{localStorage.setItem("pm_rt",JSON.stringify(A))}catch(e){}window.RT=null;toast("비례율 계산으로 보냈습니다");go("비례율")};
function cmpRep(cur){var b=box();if(b.L.length<2)return"";var R=b.L.map(function(x){return[x,calc(x)]});
 return'<table><tr><th>안</th><th>내용</th><th>용도지역</th><th>용적률</th><th>기부채납</th><th>세대수</th><th>기존 대비</th><th>일반분양</th><th>임대·인수</th><th>최고층</th><th>조합원 분양가<br>(만원/평)</th><th>비례율</th><th>비례율 100%<br>조합원 분양가</th><th>평균 분담금<br>(억/세대)</th></tr>'+R.map(function(q){var x=q[0],o=q[1],gen=o.T.reduce(function(a,t){return a+t.s},0);return'<tr'+(x===cur?' style="background:#eef3f6;font-weight:700"':'')+'><td>'+E(x.nm)+'</td><td style="font-size:9.5pt">'+E(x.memo||"")+'</td><td>'+E(x.zu)+'</td><td class="r">'+pct(o.farE)+'</td><td class="r">'+pct(x.dona)+'</td><td class="r">'+n0(o.units)+'</td><td class="r">'+(o.oldN?(o.units>=o.oldN?"+":"")+n0(o.units-o.oldN):"—")+'</td><td class="r">'+n0(gen)+'</td><td class="r">'+n0(o.takeN)+'</td><td class="r">'+o.fl+'층</td><td class="r">'+n0((+x.pM||0)/1e4)+'</td><td class="r">'+(x.mode==="uni"&&OT(x)?pct(o.ratio):"—")+'</td><td class="r">'+(function(){var p=pm100(x);return p?n0(p/1e4):"—"})()+'</td><td class="r">'+avgDue(x,o)+'</td></tr>'}).join("")+'</table><p class="n">평균 분담금 = 조합원 배정 세대의 분양가 합계 − 분양신청자 권리가액 합계를 조합원 수로 나눈 값 (세대당 평균, 억원). 음수는 평균 환급. 평균 분담금은 조합원 분양가를 얼마로 정하든 같고(사업비 − 일반분양 등 수입을 조합원이 나눠 냄), 조합원 분양가는 비례율 숫자만 바꿉니다.</p>'}
function avgDue(x,o){if(x.mode!=="uni"||!o.memN||!o.oldTotE)return"—";return n1((o.memS-o.oldTotE*o.ratio/100)/o.memN/1e8)}
function repHtml(){var s=S(),o=calc(s),f=bep(s),cf=cash(s,o),k=key(),lo=layout(s,o),u=s.mode==="uni";
 var T=function(rows,cls){return'<table'+(cls?' class="'+cls+'"':'')+'>'+rows.map(function(r,i){return'<tr>'+r.map(function(c,j){return(i===0?'<th>':'<td'+(j>0&&/^[-−\d.,]+/.test(String(c).replace(/<[^>]+>/g,""))?' class="r"':'')+'>')+c+(i===0?'</th>':'</td>')}).join("")+'</tr>'}).join("")+'</table>'};
 var ttl=s.title||((k==="공통"?"OO구역":k)+(u?" 주택정비사업":" 개발사업")),farN=s.farUp&&+s.farL>o.farP?"법적상한용적률 적용 (정비계획 "+pct(o.farP)+")":(+s.far?"계획 용적률 (법정 상한 "+o.farL+"%)":"법정 상한 적용");
 var sec=0,H2=function(t,pb){sec++;return'<h2'+(pb?' class="pb"':'')+'>'+["Ⅰ","Ⅱ","Ⅲ","Ⅳ","Ⅴ","Ⅵ","Ⅶ","Ⅷ","Ⅸ"][sec-1]+". "+t+'</h2>'};
 var h='<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=1180"><title>'+E(ttl)+' 가설계 및 사업성 검토</title><style>@media screen{html{background:#7d858d}body{box-sizing:border-box;width:297mm;margin:14px auto;padding:16mm 15mm;background:#fff;box-shadow:0 2px 10px rgba(0,0,0,.35)}.pb{border-top:2px dashed #b8c0c8;padding-top:12px;margin-top:26px}}@page{size:A3 portrait;margin:16mm 15mm}body{font-family:"Noto Sans KR","Malgun Gothic",sans-serif;font-size:11.5pt;color:#111;line-height:1.55;margin:0}'+
  'h1{font-size:26pt;text-align:center;margin:6px 0 2px;letter-spacing:1px}.sub{text-align:center;color:#444;margin-bottom:12px;font-size:12.5pt}h2{font-size:15pt;border-bottom:2px solid #24506b;padding-bottom:3px;margin:14px 0 6px;color:#24506b}h2.pb{page-break-before:always}'+
  'table{width:100%;border-collapse:collapse;margin:4px 0 8px;page-break-inside:avoid}th,td{border:1px solid #888;padding:4px 7px;font-size:10.5pt}th{background:#e8eef2;font-weight:600}td.r{text-align:right;white-space:nowrap}tr.s td{background:#f3f5f7;font-weight:700}'+
  '.k{display:grid;grid-template-columns:repeat(5,1fr);gap:5px;margin:8px 0}.k div{border:1px solid #24506b;border-top:4px solid #24506b;padding:8px;text-align:center;font-size:10.5pt}.k b{display:block;font-size:17pt}.n{font-size:10pt;color:#444}table.kv td:first-child{width:24%;background:#f3f5f7;font-weight:600;white-space:nowrap}table.kv td{text-align:left!important}.g2{display:grid;grid-template-columns:1fr 1fr;gap:14px}.g2>div{min-width:0}.fig{border:1px solid #bbb;padding:6px;margin:6px 0;page-break-inside:avoid}.fig b{font-size:11pt}svg{width:100%;height:auto}'+
  '.st{border:1px solid #24506b;background:#f5f8fa;padding:8px 12px;font-size:10.5pt;margin:8px 0}.warn{color:#a5462a;font-weight:700}ol{margin:4px 0;padding-left:18px}ol li{font-size:10pt;margin:3px 0}ol.op li{font-size:11pt;margin:5px 0;line-height:1.6}</style></head><body>'+
  '<h1>'+E(ttl)+'</h1><div class="sub">가설계 및 사업성 사전 검토 ('+E(s.nm)+') · '+today()+'</div>'+
  '<div class="st">이 자료는 정비계획 입안 전 <b>사전 검토용 가설계</b>입니다. 측량·정비계획·건축(경관)심의·감정평가·시공자 견적에 따라 달라지며, 수치는 모두 추정입니다.</div>'+
  '<div class="k"><div>계획 세대<b>'+n0(o.units)+'</b>'+(o.oldN?'기존 '+n0(o.oldN)+' → '+(o.units>=o.oldN?'+':'')+n0(o.units-o.oldN):'')+'</div><div>용적률<b>'+pct(o.farE)+'</b>'+(+s.oldFar?'기존 '+pct(s.oldFar):'')+'</div><div>동·최고층<b>'+o.dong+'동 · '+o.fl+'층</b></div><div>총 사업비<b>'+eok(o.cost)+'억</b></div><div>'+(u?'추정 비례율<b>'+(OT(s)?pct(o.ratio):'—')+'</b>':'사업 이익<b>'+eok(o.profit)+'억</b>')+'</div></div>'+
  '<div class="g2"><div>'+H2("사업 개요")+T([["구분","내용"],["위치",E(s.addr||"—")],["사업 방식",u?"주택정비사업 (조합)":"시행 분양 사업"],["구역 면적",n0(o.siteA)+"㎡ ("+n1(o.siteA/PY)+"평)"],["용도지역",E(s.zu)],
   ["기존 현황",o.oldN?n0(o.oldN)+"세대"+(+s.oldFar?" · 용적률 "+pct(s.oldFar):""):"—"],["계획",n0(o.units)+"세대 · "+o.dong+"개 동 · 최고 "+o.fl+"층"],["적용 용적률",pct(o.farE)+" — "+farN]],"kv")+
  '</div><div>'+H2("토지이용계획")+T([["구분","면적(㎡)","비율","비고"],["구역 면적",n0(o.siteA),"100.0%",o.aFix?"건축물대장 등 입력 면적"+(o.mapA?" (지도 경계 "+n0(o.mapA)+"㎡는 위치 표시용)":""):s.zone&&s.zone.length>2?"지도 경계 기준 (측량 전)":"입력값"],["정비기반시설 (도로·공원 등)",n0(o.siteA-o.net),pct(s.dona),"기부채납 가정"],["건축 대지 (공동주택 용지)",n0(o.net),pct(100-(+s.dona||0)),"건폐율·용적률 산정 기준"]])+'</div></div>'+
  H2("건축계획")+T([["항목","계획","기준·비고"],["건폐율",pct(o.bcr),"상한 "+o.bcrL+"% ("+E(s.zu)+", 국토계획법 시행령 제84조)"],["용적률",pct(o.farE),farN],["지상 연면적 (용적률 산정)",n0(o.gfaF)+"㎡","주거 "+n0(o.resA)+"㎡ · 근생 "+n0(o.comA)+"㎡"],["지하 연면적",n0(o.subA)+"㎡","주차 "+n0(o.pkPlan)+"대 × "+(+s.car||35)+"㎡ + 기계·전기실"],
   ["전체 연면적",n0(o.gfa)+"㎡ ("+n0(o.gfaPy)+"평)","공사비 산정 기준"],["동수·층수",o.dong+"개 동 · 최고 "+o.fl+"층","높이 약 "+n0(o.H)+"m · 한 층 "+(+s.ho||4)+"세대"],["주차",n0(o.pkPlan)+"대 (세대당 "+n1(o.parkPerU)+"대)","법정 "+n0(o.pkLegal)+"대 (주택건설기준 등에 관한 규정 제27조)"],
   ["부대복리시설",n0(o.welA)+"㎡",o.welL?"주민공동시설 법정 약 "+n0(o.welL)+"㎡ (세대×2.5㎡)":""],["조경",n0(o.lsc)+"㎡","대지의 "+pct(s.lsc)+" (조례 확인)"],["인동 간격",(+s.gap||0.5)+" × 높이","건축법 시행령 제86조 (조례 확인)"]])+
  (s.zone&&s.zone.length>2?'<div class="fig"><b>[그림 1] 배치 구상도</b> <span class="n">— 구역 안 격자 배치(참고용). 실제 배치·향·동 형태는 건축계획에서 정함</span>'+planSvg(s,o,1000,620)+'</div>':'')+'<div class="fig"><b>[그림 2] 단면 구상</b>'+massSvg(o)+'</div>'+
  H2("주택 공급계획",1)+T([["평형","전용㎡","공급㎡ (평)","세대","비율"].concat(u?["조합원"]:[]).concat(["일반분양","임대·인수"])].concat(o.T.map(function(x){return[E(x.t),n1(x.ex),n1(x.sup)+" ("+n1(x.sup/PY)+")",n0(x.n),pct(o.units?x.n/o.units*100:0)].concat(u?[n0(x.m)]:[]).concat([n0(x.s),n0(x.k)])})).concat([["<b>합계</b>","","","<b>"+n0(o.units)+"</b>","100%"].concat(u?["<b>"+n0(o.memN)+"</b>"]:[]).concat(["<b>"+n0(o.T.reduce(function(a,x){return a+x.s},0))+"</b>","<b>"+n0(o.takeN)+"</b>"])]))+
  (o.natN?'<p class="n">임대·인수 중 '+o.natN+'세대는 법적상한용적률 초과분 국민주택 (도시정비법 제54조).</p>':'')+(o.memShort?'<p class="warn">분양 세대가 분양신청 조합원보다 '+n0(o.memShort)+'세대 모자람 — 평형 구성 조정 필요</p>':'')+
  H2("사업수지")+T([["구분","항목","금액(백만원)","비고"]].concat([["수입","아파트 일반분양",n0(o.genS/1e6),""]]).concat(u?[["수입","조합원 분양",n0(o.memS/1e6),n0(o.memN)+"세대 × 평당 "+n0((+s.pM||0)/1e4)+"만원"]]:[]).concat([["수입","임대·인수",n0(o.takeS/1e6),""],["수입","근생 분양",n0(o.comS/1e6),""],["<b>수입 합계</b>","",'<b>'+n0(o.sales/1e6)+'</b>',""]]).concat(o.rows.map(function(x){return["지출 · "+E(x.c.g),E(x.c.n),n0(x.v/1e6),E(x.c.note||"")]})).concat([["<b>지출 합계</b>","",'<b>'+n0(o.cost/1e6)+'</b>',"연면적 평당 "+n0(o.gfaPy?o.cost/o.gfaPy/1e4:0)+"만원"],["<b>"+(u?"순수익":"사업 이익")+"</b>","",'<b>'+n0(o.profit/1e6)+'</b>',(u&&OT(s)?"비례율 "+pct(o.ratio):pct(o.margin))]]))+
  (u&&o.oldAuto?H2("종전자산 및 조합원 추정 분담금",1)+T([["종전 (단지·평형)","전용㎡","세대","종전평가 추정 (만원/세대)","합계 (억)"]].concat(o.old.map(function(r){return[E(r.t),n1(r.ex),n0(r.n),n0((+r.v||0)/1e4),eok((+r.n||0)*(+r.v||0))]})).concat([["<b>합계</b>","","<b>"+n0(o.oldN)+"</b>","","<b>"+eok(o.oldV)+"</b>"]]))+
  (o.fit&&o.fit.length?T([["기존 평형 이상","조합원 (분양신청)","새 같은 크기 이상 분양","판정"]].concat(o.fit.map(function(f){return["전용 "+n1(f.ex)+"㎡ 이상",n0(f.need)+"명",n0(f.have)+"세대",f.need>f.have?"<b>"+n0(f.need-f.have)+" 모자람</b>":"충분"]})))+'<p class="n">평형 배정 검토: 지금 사는 집보다 작은 집을 받는 조합원이 없도록 기존 평형 이상 공급 세대를 비교 (임대·국민주택 인수분 제외).</p>':'')+
   '<p class="n">현금청산 가정 '+pct(s.cashOut)+' → 분양신청 '+n0(o.memIn)+'명 · 종전자산(분양신청자) '+eok(o.oldTotE)+'억 · 현금청산 약 '+eok(o.cashC)+'억</p>'+duesT(s,o)+'<p class="n">권리가액 = 종전평가 × 비례율, 분담금 = 조합원 분양가 − 권리가액 (세대당, 이주비·중도금 이자 등 개인 부담 제외). 실제는 감정평가·관리처분계획으로 정함.</p>':'')+
  (box().L.length>1?H2("안별 비교 — 세대수 증가 방안 검토",1)+cmpRep(s):"")+H2("민감도 및 자금 흐름")+'<p class="n">일반분양가·공사비가 바뀔 때 '+(u&&OT(s)?'비례율':'사업 이익')+'</p>'+senT(s)+'<p>손익분기 일반분양가 수준: <b>'+(f==null?'—':pct(f*100))+'</b>'+(f!=null?' (평당 약 '+n0((+s.pA||0)*f/1e4)+'만원)':'')+' · 최대 자금 부족: <b>'+eok(-cf.min)+'억</b> ('+cf.minM+'개월째)</p>'+cf.svg+
  (box().opin?H2("종합 검토 의견")+'<ol class="op">'+String(box().opin).split(/\n+/).filter(Boolean).map(function(x){return'<li>'+E(x)+'</li>'}).join("")+'</ol>':'')+H2("전제 및 유의사항")+'<ol><li>건폐율·용적률 상한은 국토계획법 시행령 제84·85조 참고값이며 실제는 시 도시계획조례·정비계획으로 정해집니다.</li><li>주차는 주택건설기준 등에 관한 규정 제27조·주차장법 시행령 별표1, 인동 간격은 건축법 시행령 제86조, 국민주택 공급은 도시정비법 제54조, 학교용지부담금은 학교용지 확보 등에 관한 특례법 제5조의2를 참고했습니다.</li><li>분양가·공사비·금리·기간·종전평가는 가정값이며, 종전평가는 감정평가 전 추정입니다.</li><li>구역 경계는 위성 사진 위에 그린 것으로 지적 측량 면적과 다를 수 있습니다.</li>'+(s.src?String(s.src).split(/\n+/).filter(Boolean).map(function(x){return'<li>'+E(x)+'</li>'}).join(""):'')+'</ol>'+
  '</body></html>';
 return h};
BZ.calc=calc;BZ.blank=blank;BZ.layout=layout;BZ.cash=cash;BZ.bep=bep;
})();
