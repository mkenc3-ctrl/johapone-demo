// 명함 관리 (2026-11-30)
// 명함 사진을 찍어 올리면 그 기기 안에서 글자를 읽어(Tesseract, 사진은 밖으로 안 나감)
// 이름·직함·회사·휴대폰·전화·팩스·이메일·주소로 나누고, 관공서·조합·협력업체·기타로 자동 구분합니다.
// 저장: 함께 쓰기 서버 글(kind post, card 칸) — 내용·사진 모두 열쇠로 잠가서 보냄 → PC·폰·함께 쓰는 분 모두 같은 명함첩
// 업무관리.html 에는 메뉴 단추·경로(명함)만 연결. 이 파일만 옮기면 다른 곳에서도 씀
(function(){
var GS=["관공서","조합","협력업체","기타"],GI={"관공서":"🏛","조합":"🏘","협력업체":"🤝","기타":"📇"};
var BC=window.BC={f:"",q:"",s:"",ed:null,msg:"",wait:0};
var TV="5.1.1";
function css(){if(document.getElementById("bcCss"))return;var st=document.createElement("style");st.id="bcCss";st.textContent=
 ".bcTop{display:flex;gap:10px;flex-wrap:wrap;margin:12px 0}.bcTop .btn{font-size:18px;padding:12px 18px}.bcTop label.btn{cursor:pointer}.bcTop input[type=file]{display:none}"+
 ".bcMsg{background:#eef5f2;border-left:4px solid #2f7d6b;padding:10px 12px;margin:8px 0;font-size:16px}.bcMsg:empty{display:none}"+
 ".bcCh{display:flex;gap:6px;flex-wrap:wrap;margin:8px 0}.bcCh button{border:1px solid var(--line,#ccc);background:var(--card,#fff);padding:7px 12px;font-size:15px;border-radius:18px;cursor:pointer}.bcCh button.on{background:#2f7d6b;color:#fff;border-color:#2f7d6b}"+
 ".bcRow{display:flex;gap:8px;flex-wrap:wrap;align-items:center;margin:6px 0}.bcRow select,.bcRow input{font-size:16px;padding:8px}"+
 ".bcG{margin:16px 0 6px;font-size:17px;font-weight:700}.bcL{display:grid;grid-template-columns:repeat(auto-fill,minmax(300px,1fr));gap:10px}"+
 ".bcK{background:var(--card,#fff);border:1px solid var(--line,#ddd);padding:12px;display:flex;gap:10px}.bcK .th{flex:0 0 92px;height:56px;background:#e8e6e1;display:block;cursor:pointer;overflow:hidden}.bcK .th img{width:100%;height:100%;object-fit:cover}"+
 ".bcK .bd{flex:1;min-width:0}.bcK b{font-size:18px}.bcK .ti{color:var(--sub,#666);font-size:15px;margin-left:6px}.bcK .co{font-size:15px;margin:2px 0}.bcK .ln{font-size:15px;margin:2px 0;word-break:break-all}.bcK .ln a{color:inherit}"+
 ".bcK .tg{display:inline-block;font-size:12px;padding:1px 7px;margin:3px 4px 0 0;background:#eef0ec}.bcK .tg.w{background:#fbe9d9;color:#9a4b18}.bcK .ac{display:flex;gap:6px;flex-wrap:wrap;margin-top:8px}.bcK .ac .btn{font-size:14px;padding:6px 10px}"+
 ".bcF{background:var(--card,#fff);border:2px solid #2f7d6b;padding:14px;margin:10px 0}.bcF h3{margin:0 0 8px;font-size:19px}.bcF .gr{display:grid;grid-template-columns:repeat(auto-fill,minmax(220px,1fr));gap:8px 12px}"+
 ".bcF label{display:block;font-size:14px;color:var(--sub,#555)}.bcF input,.bcF select,.bcF textarea{width:100%;box-sizing:border-box;font-size:17px;padding:8px;margin-top:2px}.bcF .pv{display:flex;gap:8px;margin:8px 0}.bcF .pv img{height:90px;border:1px solid #ccc}"+
 ".bcF details{margin-top:8px;font-size:14px}.bcF .bt{display:flex;gap:8px;margin-top:12px;flex-wrap:wrap}.bcF .bt .btn{font-size:17px;padding:10px 18px}";
 document.head.appendChild(st)}
function all(){return BD.ready?BD.items.filter(function(o){return o.kind==="post"&&o.card}):[]}
function msg(t){BC.msg=t;var e=document.getElementById("bcMsg");if(e)e.textContent=t}
function rd(){if(view==="명함")render()}
BC.tick=function(){if(view==="명함"&&!BC.ed&&!BC.busy){var e=document.getElementById("bcL");if(e){e.innerHTML=list();thumbs()}}};

// ── 글자 읽기 (Tesseract, 처음 쓸 때만 불러옴) ──
var TP=null,WK=null;
function tess(){if(window.Tesseract)return Promise.resolve();if(TP)return TP;TP=new Promise(function(ok,no){var s=document.createElement("script");s.src="https://cdn.jsdelivr.net/npm/tesseract.js@"+TV+"/dist/tesseract.min.js";s.onload=ok;s.onerror=function(){TP=null;no(new Error("load"))};document.head.appendChild(s)});return TP}
async function worker(){await tess();if(!WK)WK=await Tesseract.createWorker("kor+eng",1,{logger:function(m){if(m.status==="recognizing text")msg("글자 읽는 중… "+Math.round((m.progress||0)*100)+"%");else if(/load|initializ/.test(m.status||""))msg("글자 읽기 준비 중… (처음 한 번은 30초~1분 걸립니다)")}});return WK}
function prep(blob){return new Promise(function(ok){var im=new Image(),u=URL.createObjectURL(blob);im.onload=function(){var r=Math.min(2,1800/Math.max(im.naturalWidth,im.naturalHeight)),c=document.createElement("canvas");c.width=Math.round(im.naturalWidth*r);c.height=Math.round(im.naturalHeight*r);var g=c.getContext("2d");g.drawImage(im,0,0,c.width,c.height);
 try{var d=g.getImageData(0,0,c.width,c.height),p=d.data,lo=255,hi=0,i,v;for(i=0;i<p.length;i+=4){v=p[i]*.3+p[i+1]*.59+p[i+2]*.11;p[i]=v;if(v<lo)lo=v;if(v>hi)hi=v}var k=hi>lo?255/(hi-lo):1;for(i=0;i<p.length;i+=4){v=(p[i]-lo)*k;p[i]=p[i+1]=p[i+2]=v}g.putImageData(d,0,0)}catch(e){}
 URL.revokeObjectURL(u);c.toBlob(function(b){ok(b||blob)},"image/png")};im.onerror=function(){ok(blob)};im.src=u})}
async function ocr(blob){var w=await worker();var r=await w.recognize(await prep(blob));return(r&&r.data&&r.data.text)||""}

// ── 칸 나누기 · 자동 구분 ──
var TI=/(대표이사|대표|회장|부회장|사장|부사장|전무|상무|이사|본부장|실장|부장|차장|과장|대리|주임|팀장|소장|사원|조합장|부조합장|위원장|감사|주무관|계장|국장|센터장|변호사|법무사|세무사|회계사|감정평가사|건축사|기술사|원장|총무|매니저|연구원|책임|선임|수석)/;
var CO=/(\(주\)|㈜|주식회사|유한회사|합자회사|조합|추진위원회|건설|건축|엔지니어링|설계|감정평가|법무법인|법률|회계|세무|정비|개발|산업|기획|시청|구청|군청|도청|공사|공단|사무소|그룹|부동산|은행|신탁|증권|보험|연구원|협회|재단|컨설팅|산업개발|E&C|ENC)/i;
var GOV=/(시청|구청|군청|도청|특별시|광역시|시장|구청장|군수|공사|공단|주민센터|행정복지센터|국토교통|국토부|부동산원|주택도시보증|경찰|법원|등기소|세무서|교육청|소방)/;
var DEP=/(과|팀|부|실|센터|본부|사업단|사업소|지사|지점|국)$/;
function hy(d){d=d.replace(/^82/,"0");if(/^02/.test(d))return d.length===9?d.replace(/^(02)(\d{3})(\d{4})$/,"$1-$2-$3"):d.replace(/^(02)(\d{4})(\d{4})$/,"$1-$2-$3");
 if(/^050\d/.test(d)&&d.length===11)return d.replace(/^(\d{4})(\d{3})(\d{4})$/,"$1-$2-$3");if(/^050\d/.test(d)&&d.length===12)return d.replace(/^(\d{4})(\d{4})(\d{4})$/,"$1-$2-$3");if(/^1\d{7}$/.test(d))return d.replace(/^(\d{4})(\d{4})$/,"$1-$2");
 if(d.length===11)return d.replace(/^(\d{3})(\d{4})(\d{4})$/,"$1-$2-$3");if(d.length===10)return d.replace(/^(\d{3})(\d{3})(\d{4})$/,"$1-$2-$3");return d}
function fixNum(l){return l.replace(/[0-9OoIl|.\-)( ]{9,}/g,function(m){return/\d{3}/.test(m)?m.replace(/[Oo]/g,"0").replace(/[Il|]/g,"1"):m})}
function parse(txt){
 var L=String(txt||"").split(/\r?\n|\s{3,}/).map(function(s){return fixNum(s.replace(/[“”"`~_]/g,"").replace(/\s{2,}/g," ").trim())}).filter(function(s){return s.replace(/\W/g,"").length>1||/[가-힣]{2}/.test(s)}),
  A=L.join("\n"),c={n:"",ti:"",co:"",m:"",t:"",f:"",e:"",a:"",w:"",g:"기타",s:"",memo:"",raw:String(txt||"").trim()},used={};
 var em=A.match(/[A-Za-z0-9._%+-]+\s?@\s?[A-Za-z0-9.-]+\.[A-Za-z]{2,}/);if(em)c.e=em[0].replace(/\s/g,"").replace(/^(e-?mail|e)[.:]/i,"");
 var web=A.replace(/\S+@\S+/g,"").match(/(https?:\/\/)?(www\.)?[a-z0-9-]+(\.[a-z0-9-]+)*\.(co\.kr|or\.kr|go\.kr|re\.kr|com|kr|net|org)\b[^\s]*/i);if(web)c.w=web[0];
 var PH=/(\+?82[\s.-]?|0)(1[016789]|2|[3-6][1-5]|70|50\d|80)[\s.)-]*\d{3,4}[\s.-]*\d{4}|1[568]\d{2}[\s.-]?\d{4}/g;
 L.forEach(function(l,li){var m;PH.lastIndex=0;while((m=PH.exec(l))){var d=m[0].replace(/\D/g,""),pre=l.slice(0,m.index),x=hy(d);used[li]=1;
  if(/(fax|팩스|팩|F)\s*[.:)\]]?\s*$/i.test(pre)){if(!c.f)c.f=x}else if(/^(82)?0?1[016789]/.test(d.replace(/^82/,"0"))&&/^01/.test(hy(d))){if(!c.m)c.m=x}else{if(!c.t)c.t=x;else if(!c.f&&/(fax|팩스)/i.test(l))c.f=x}}});
 var AD=/(서울|부산|대구|인천|광주|대전|울산|세종|경기|강원|충북|충남|충청|전북|전남|전라|경북|경남|경상|제주)|([가-힣]+(시|군|구)\s+[가-힣0-9]+(로|길|동|읍|면|리))/;
 var ad=[];L.forEach(function(l,li){if(used[li]&&!/[가-힣]{2,}(로|길)\s?\d/.test(l))return;if(AD.test(l)&&/\d/.test(l)&&!/@/.test(l)){ad.push(l.replace(/^(주소|address|addr)\s*[.:]?\s*/i,"").replace(PH,"").replace(/(tel|fax|t|f|전화|팩스)\s*[.:]?\s*$/i,"").trim());used[li]=1}});
 c.a=ad.join(" ").trim();
 var cb=-1;L.forEach(function(l,li){if(used[li]||/@/.test(l)||!CO.test(l))return;var v=l.replace(/\s*(tel|fax).*$/i,"").replace(TI,"").trim(),k=v.replace(/[^가-힣]/g,"").length;if(k>cb){cb=k;c.co=v}});
 L.forEach(function(l,li){if(c.co&&!used[li]&&CO.test(l)&&l.replace(TI,"").trim().length<=c.co.length+2)used[li]=1});
 var tiL=-1;
 L.forEach(function(l,li){if(c.n||used[li]||/\d|@/.test(l))return;var t=l.match(TI),rest=l.replace(TI,"").replace(/[\s·.,|/]/g,"");if(/^[가-힣]{2,4}[^가-힣\d]{0,4}$/.test(rest))rest=rest.replace(/[^가-힣]/g,"");
  if(/^[가-힣]{2,4}$/.test(rest)&&!CO.test(rest)&&!DEP.test(rest)){c.n=rest;if(t){c.ti=l.replace(new RegExp(rest.split("").join("\\s*")),"").replace(/\s{2,}/g," ").trim();tiL=li}used[li]=1}});
 if(!c.n)L.forEach(function(l,li){if(c.n||used[li]||/\d|@/.test(l))return;var r=l.replace(/\s/g,"");if(/^[가-힣]{2,4}$/.test(r)&&!TI.test(r)){c.n=r;used[li]=1}});
 if(!c.ti)L.forEach(function(l,li){if(c.ti||used[li]||/\d|@/.test(l))return;if(TI.test(l)&&l.length<=24){c.ti=l.trim();used[li]=1}});
 L.forEach(function(l,li){if(used[li]||/\d|@/.test(l))return;var r=l.trim();if(DEP.test(r)&&/^[가-힣\s]{2,16}$/.test(r)&&r.indexOf(c.ti)<0){c.ti=(r+" "+c.ti).trim();used[li]=1}});
 var A2=A;ad.forEach(function(x){A2=A2.split(x).join(" ")});
 c.g=/(조합|추진위)/.test(c.co+" "+c.ti)?"조합":GOV.test(A2)?"관공서":/(조합|추진위)/.test(A2)?"조합":c.co?"협력업체":"기타";
 var sx=A.replace(/\s/g,"");SITES.forEach(function(s){if(c.s||!isSite(s))return;var k=s.name.replace(/\s/g,"").replace(/(재개발|재건축|정비사업|주택).*$/,"");if(k.length>=3&&sx.indexOf(k)>=0)c.s=s.name});
 return c}
BC.parse=parse;

// ── 화면 ──
function siteSel(id,v,first){return'<select id="'+id+'"><option value="">'+first+'</option>'+SITES.filter(function(s){return isSite(s)}).map(function(s){return'<option value="'+esc(s.name)+'"'+(v===s.name?" selected":"")+'>'+esc(nm(s))+'</option>'}).join("")+'</select>'}
function tel(x){return'<a href="tel:'+esc(x.replace(/[^\d+]/g,""))+'">'+esc(x)+'</a>'}
function card(o){var c=o.card,ph=(o.photos||[])[0];
 return'<div class="bcK">'+(ph?'<a class="th" data-bcph="'+esc(ph)+'" onclick="BC.pic(\''+o.id+'\')" aria-label="명함 사진 크게"></a>':'')+'<div class="bd">'+
  '<div><b>'+esc(c.n||"(이름 없음)")+'</b>'+(c.ti?'<span class="ti">'+esc(c.ti)+'</span>':'')+'</div>'+(c.co?'<div class="co">'+esc(c.co)+'</div>':'')+
  (c.m?'<div class="ln">📱 '+tel(c.m)+'</div>':'')+(c.t?'<div class="ln">☎ '+tel(c.t)+'</div>':'')+(c.f?'<div class="ln">📠 '+esc(c.f)+'</div>':'')+
  (c.e?'<div class="ln">✉ <a href="mailto:'+esc(c.e)+'">'+esc(c.e)+'</a></div>':'')+(c.a?'<div class="ln">📍 '+esc(c.a)+'</div>':'')+(c.memo?'<div class="ln">📝 '+esc(c.memo)+'</div>':'')+
  '<div><span class="tg">'+GI[c.g||"기타"]+' '+esc(c.g||"기타")+'</span>'+(c.s?'<span class="tg">'+esc(c.s)+'</span>':'')+(c.chk?'':'<span class="tg w">자동 입력 · 확인 필요</span>')+'<span class="tg">'+esc((o.by||"")+" "+String(o.at||"").slice(0,10))+'</span></div>'+
  '<div class="ac">'+(c.m?'<a class="btn" href="sms:'+esc(c.m.replace(/\D/g,""))+'">💬 문자</a>':'')+'<button class="btn" onclick="BC.edit(\''+o.id+'\')">✏ 고치기</button><button class="btn" onclick="BC.vcf(\''+o.id+'\')">📲 폰 연락처에 저장</button><button class="btn" onclick="BC.share(\''+o.id+'\')">📤 카톡</button><button class="btn" onclick="BC.del(\''+o.id+'\')">🗑</button></div></div></div>'}
function list(){var a=all(),q=BC.q.trim().toLowerCase();
 a=a.filter(function(o){var c=o.card;if(BC.f&&(c.g||"기타")!==BC.f)return false;if(BC.s&&c.s!==BC.s)return false;return!q||[c.n,c.ti,c.co,c.m,c.t,c.e,c.a,c.memo,c.s,c.raw].join(" ").toLowerCase().indexOf(q)>=0});
 if(!a.length)return'<div class="empty">'+(all().length?"맞는 명함이 없습니다.":"아직 명함이 없습니다. 위 「📷 명함 사진 찍기」를 눌러 보세요.")+'</div>';
 a.sort(function(x,y){return(x.card.n||x.card.co||"").localeCompare(y.card.n||y.card.co||"","ko")});
 var h="";GS.forEach(function(g){var b=a.filter(function(o){return(o.card.g||"기타")===g});if(!b.length)return;h+='<div class="bcG">'+GI[g]+' '+g+' '+b.length+'</div><div class="bcL">'+b.map(card).join("")+'</div>'});return h}
function chips(){var a=all(),n={};a.forEach(function(o){var g=o.card.g||"기타";n[g]=(n[g]||0)+1});
 return'<div class="bcCh"><button class="'+(BC.f?"":"on")+'" onclick="BC.flt(\'\')">전체 '+a.length+'</button>'+GS.map(function(g){return'<button class="'+(BC.f===g?"on":"")+'" onclick="BC.flt(\''+g+'\')">'+GI[g]+' '+g+' '+(n[g]||0)+'</button>'}).join("")+'</div>'}
function form(){var e=BC.ed,c=e.c,F=function(k,lb,ph,t){return'<label>'+lb+'<input id="bc_'+k+'" '+(t?'type="'+t+'" ':'')+'value="'+esc(c[k]||"")+'" placeholder="'+(ph||"")+'"></label>'};
 return'<div class="bcF" id="bcF"><h3>'+(e.id?"명함 고치기":"새 명함")+(e.auto?' <small style="font-size:14px;color:#2f7d6b">— 사진에서 자동으로 채웠습니다. 틀린 곳만 고치세요</small>':'')+'</h3>'+
  '<div class="pv">'+e.pics.map(function(p){return'<img src="'+p.url+'" alt="명함 사진">'}).join("")+'</div>'+
  '<div class="gr">'+F("n","이름","예) 홍길동")+F("ti","직함·부서","예) 도시정비과 주무관")+F("co","회사·기관","예) ○○건설(주)")+
  '<label>분류<select id="bc_g">'+GS.map(function(g){return'<option'+((c.g||"기타")===g?" selected":"")+'>'+g+'</option>'}).join("")+'</select></label>'+
  F("m","휴대폰","010-0000-0000","tel")+F("t","전화","02-000-0000","tel")+F("f","팩스","","tel")+F("e","이메일","","email")+F("a","주소","")+
  '<label>관련 현장'+siteSel("bc_s",c.s||"","(없음)")+'</label>'+F("memo","메모","예) 11/29 개표 때 만남")+'</div>'+
  (c.raw?'<details><summary>읽은 글자 전체 보기</summary><pre style="white-space:pre-wrap;font-size:14px">'+esc(c.raw)+'</pre></details>':'')+
  '<div class="bt"><button class="btn p" id="bcSv" onclick="BC.save()">저장</button><button class="btn" onclick="BC.ed=null;render()">닫기</button></div></div>'}
BC.view=function(){css();bdInit();
 if(!BD.ready){if(BC.wait++<25)setTimeout(function(){if(view==="명함")render()},800);return'<div class="bdw"><h2 class="bdh">📇 명함 관리</h2>'+bdWait()+'</div>'}
 BC.wait=0;setTimeout(thumbs,0);
 return'<div class="bdw"><h2 class="bdh">📇 명함 관리</h2><p class="sm">명함 사진을 찍어 올리면 글자를 읽어 이름·회사·전화·이메일·주소 칸을 채우고 <b>관공서·조합·협력업체·기타</b>로 자동으로 나눕니다. 글자 읽기는 이 폰(PC) 안에서 하고, 저장은 열쇠로 잠가서 함께 쓰는 분들과 같이 봅니다.</p>'+
  '<div class="bcTop"><label class="btn p">📷 명함 사진 찍기<input type="file" accept="image/*" capture="environment" onchange="BC.pics(this)"></label>'+
  '<label class="btn">🖼 사진 고르기 (여러 장 한꺼번에)<input type="file" accept="image/*" multiple onchange="BC.pics(this)"></label>'+
  '<button class="btn" onclick="BC.blank()">✏ 직접 적기</button><button class="btn" onclick="BC.csv()">📊 엑셀로 받기</button></div>'+
  '<div class="bcMsg" id="bcMsg">'+esc(BC.msg)+'</div>'+(BC.ed?form():'')+chips()+
  '<div class="bcRow"><input type="search" placeholder="🔍 찾기 (이름·회사·번호·주소)" value="'+esc(BC.q)+'" oninput="BC.q=this.value;BC.tick()" style="flex:1;min-width:200px">'+siteSel("bcS",BC.s,"모든 현장").replace('<select ','<select onchange="BC.s=this.value;BC.tick()" ')+'</div>'+
  '<div id="bcL">'+list()+'</div></div>'};
function thumbs(){document.querySelectorAll("a.th[data-bcph]").forEach(function(a){if(a.firstChild)return;getPh(a.dataset.bcph).then(function(u){if(u&&!a.firstChild)a.innerHTML='<img src="'+u+'" alt="명함 사진">'}).catch(function(){})})}
BC.flt=function(g){BC.f=g;rd()};
BC.blank=function(){BC.ed={id:null,c:{g:"기타",s:BC.s||""},pics:[],ph:[]};rd();setTimeout(function(){var i=$("bc_n");if(i)i.focus()},50)};
function lastSite(){try{return localStorage.getItem("pm_lastsite")||""}catch(e){return""}}
BC.pics=async function(inp){var fl=[].slice.call(inp.files||[]);inp.value="";if(!fl.length)return;if(BC.busy)return toast("앞의 명함을 읽는 중입니다");BC.busy=1;
 try{if(fl.length===1){var b=await shrink(fl[0],"");msg("글자 읽는 중…");var t="";try{t=await ocr(b)}catch(e){msg("글자를 읽지 못했습니다 (인터넷 연결 확인). 칸을 직접 채워 주세요.")}
   var c=parse(t);if(!c.s)c.s=BC.s||"";BC.ed={id:null,c:c,pics:[{blob:b,url:URL.createObjectURL(b)}],ph:[],auto:!!t};if(t)msg(c.n||c.co?"읽었습니다 — 아래 칸을 확인하고 「저장」을 누르세요.":"글자가 잘 안 읽혔습니다. 밝은 곳에서 명함만 꽉 차게 다시 찍거나 칸을 직접 채워 주세요.");BC.busy=0;rd();return}
  var ok=0;for(var i=0;i<fl.length;i++){msg("명함 "+(i+1)+"/"+fl.length+" 읽는 중…");var b2=await shrink(fl[i],""),t2="";try{t2=await ocr(b2)}catch(e){}
   var c2=parse(t2);if(!c2.s)c2.s=BC.s||"";c2.chk=0;await put(null,c2,[b2],[]);ok++}
  msg("명함 "+ok+"장을 자동으로 넣었습니다. 「확인 필요」 표시된 명함은 눌러서 맞는지 봐 주세요.");await bdLoad()}catch(e){msg("올리지 못했습니다 — 인터넷 연결을 확인해 주세요.")}
 BC.busy=0;rd()};
async function put(id,c,blobs,ids){ids=(ids||[]).slice();for(var i=0;i<blobs.length;i++)ids.push(await rpc("pm_file_add",{box_:await seal(new Uint8Array(await blobs[i].arrayBuffer()))}));
 var txt="📇 "+[c.n,c.ti,c.co].filter(Boolean).join(" · ");
 if(id){var o=itOf(id),x=strip(o||{});x.card=c;x.site=c.s||"";x.text=txt;x.photos=ids;x.ed={by:BD.me||"",at:new Date().toISOString()};await rpc("pm_set",{id_:id,box_:await encJ(x)})}
 else await rpc("pm_add",{kind_:"post",box_:await encJ({card:c,site:c.s||"",text:txt,photos:ids,by:BD.me||"",at:new Date().toISOString(),status:"반영",note:"📇 명함"})})}
BC.save=async function(){var e=BC.ed,c=Object.assign({},e.c),g=function(k){var i=$("bc_"+k);return i?i.value.trim():""};
 ["n","ti","co","m","t","f","e","a","memo","g","s"].forEach(function(k){c[k]=g(k)});["m","t","f"].forEach(function(k){var d=c[k].replace(/\D/g,"");if(d.length>=8)c[k]=hy(d)});
 if(!c.n&&!c.co&&!c.m&&!c.t)return toast("이름·회사·전화 중 하나는 적어 주세요");c.chk=1;
 var b=$("bcSv");if(b){b.disabled=true;b.textContent="저장 중…"}
 try{await put(e.id,c,e.pics.map(function(p){return p.blob}),e.ph);if(c.s){try{localStorage.setItem("pm_lastsite",c.s)}catch(x){}}BC.ed=null;msg("");await bdLoad();toast("저장했습니다");rd()}
 catch(x){if(b){b.disabled=false;b.textContent="저장"}toast("저장하지 못했습니다 — 인터넷 연결을 확인해 주세요")}};
BC.edit=function(id){var o=itOf(id);if(!o)return;BC.ed={id:id,c:Object.assign({},o.card),pics:[],ph:(o.photos||[]).slice()};rd();setTimeout(function(){var f=$("bcF");if(f)f.scrollIntoView({block:"start"})},30)};
BC.del=async function(id){if(!await uiConfirm("이 명함을 지울까요? 함께 쓰는 분들 화면에서도 사라집니다. (지운 글 모음에서 되살릴 수 있습니다)"))return;try{await softDel(id);await bdLoad();toast("지웠습니다");rd()}catch(e){toast("지우지 못했습니다")}};
BC.pic=function(id){var o=itOf(id);if(!o||!(o.photos||[]).length)return;PV.l=o.photos.slice();PV.i=0;PV.r=0;pvDraw()};
function txt(c){return["[명함] "+[c.n,c.ti].filter(Boolean).join(" "),c.co,c.m&&"휴대폰 "+c.m,c.t&&"전화 "+c.t,c.f&&"팩스 "+c.f,c.e&&"이메일 "+c.e,c.a&&"주소 "+c.a].filter(Boolean).join("\n")}
BC.share=async function(id){var o=itOf(id);if(!o)return;var t=txt(o.card);if(navigator.share){try{await navigator.share({text:t});return}catch(e){if(e&&e.name==="AbortError")return}}
 try{await navigator.clipboard.writeText(t);toast("복사했습니다 — 카톡에 붙여 넣으세요")}catch(e){toast("복사하지 못했습니다")}};
function vq(s){return String(s||"").replace(/([,;\\])/g,"\\$1")}
BC.vcf=async function(id){var o=itOf(id);if(!o)return;var c=o.card,n=c.n||c.co||"명함";
 var v=["BEGIN:VCARD","VERSION:3.0","N:"+vq(c.n?c.n.slice(0,1):"")+";"+vq(c.n?c.n.slice(1):c.co)+";;;","FN:"+vq(n),c.co&&"ORG:"+vq(c.co),c.ti&&"TITLE:"+vq(c.ti),c.m&&"TEL;TYPE=CELL:"+c.m,c.t&&"TEL;TYPE=WORK:"+c.t,c.f&&"TEL;TYPE=FAX:"+c.f,c.e&&"EMAIL:"+c.e,c.a&&"ADR;TYPE=WORK:;;"+vq(c.a)+";;;;",c.memo&&"NOTE:"+vq(c.memo),"END:VCARD"].filter(Boolean).join("\r\n");
 var f=new File([v],n.replace(/[\\/:*?"<>|]/g,"")+".vcf",{type:"text/vcard"});
 if(navigator.canShare&&navigator.canShare({files:[f]})){try{await navigator.share({files:[f]});return}catch(e){if(e&&e.name==="AbortError")return}}
 var a=document.createElement("a");a.href=URL.createObjectURL(f);a.download=f.name;a.click();toast("연락처 파일을 받았습니다 — 열면 폰 연락처에 저장됩니다")};
BC.csv=function(){var a=all();if(!a.length)return toast("명함이 없습니다");var q=function(s){s=String(s==null?"":s);return/[",\n]/.test(s)?'"'+s.replace(/"/g,'""')+'"':s};
 var r=[["분류","이름","직함·부서","회사·기관","휴대폰","전화","팩스","이메일","주소","관련 현장","메모","올린 분","날짜"]].concat(a.map(function(o){var c=o.card;return[c.g,c.n,c.ti,c.co,c.m,c.t,c.f,c.e,c.a,c.s,c.memo,o.by,String(o.at||"").slice(0,10)]}));
 var b=new Blob(["﻿"+r.map(function(x){return x.map(q).join(",")}).join("\r\n")],{type:"text/csv"}),l=document.createElement("a");l.href=URL.createObjectURL(b);l.download="명함첩_"+today()+".csv";l.click()};
})();
