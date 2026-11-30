// 직원 관리 (2026-11-30)
// 직원 추가 · 담당 현장 · 법인카드 쓴 돈(월별·한도) · 개인 경비 정산 대기 · 현장별 담당자 표 · 엑셀
// 저장: 함께 쓰기 서버 글(kind post, staff 칸) — 열쇠로 잠가서 보냄 → PC·폰·함께 쓰는 분 모두 같은 목록
// 카드 쓴 돈은 기존 「경비」 기록(exp, 회사 카드 pw=c)을 그대로 씀. 쓴 사람은 exp.who(없으면 올린 사람)
// 카드 번호는 끝 4자리만 받음 (전체 번호 넣지 않음)
(function(){
var SF=window.SF={m:"",tab:"p",ed:null,cx:null,op:{},wait:0};
function css(){if(document.getElementById("sfCss"))return;var st=document.createElement("style");st.id="sfCss";st.textContent=
 ".sfTop{display:flex;gap:10px;flex-wrap:wrap;align-items:center;margin:12px 0}.sfTop .btn{font-size:18px;padding:12px 18px}"+
 ".sfMon{display:flex;align-items:center;gap:6px;font-size:18px;font-weight:700}.sfMon button{font-size:18px;padding:6px 12px;border:1px solid var(--line,#ccc);background:var(--card,#fff);cursor:pointer}"+
 ".sfSum{display:grid;grid-template-columns:repeat(auto-fill,minmax(145px,1fr));gap:8px;margin:10px 0}.sfSum div{background:var(--card,#fff);border:1px solid var(--line,#ddd);border-top:3px solid #3d6f8e;padding:10px 12px}.sfSum small{display:block;color:var(--sub,#666);font-size:14px}.sfSum b{font-size:21px}.sfSum .w{border-top-color:#b5542a}.sfSum .w b{color:#b5542a}"+
 ".sfTab{display:flex;gap:6px;margin:12px 0 8px;flex-wrap:wrap}.sfTab button{font-size:17px;padding:9px 16px;border:1px solid var(--line,#ccc);background:var(--card,#fff);cursor:pointer}.sfTab button.on{background:#3d6f8e;color:#fff;border-color:#3d6f8e}"+
 ".sfL{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(320px,100%),1fr));gap:10px}"+
 ".sfK{background:var(--card,#fff);border:1px solid var(--line,#ddd);padding:12px 14px}.sfK.out{opacity:.55}.sfK .hd{display:flex;align-items:baseline;gap:8px;flex-wrap:wrap}.sfK .hd b{font-size:20px}.sfK .hd span{color:var(--sub,#666);font-size:15px}"+
 ".sfK .ss{margin:8px 0;display:flex;gap:5px;flex-wrap:wrap}.sfK .ss button{font-size:14px;padding:4px 10px;border:1px solid #9fb9c9;background:#eef4f8;cursor:pointer}.sfK .ss em{font-style:normal;color:var(--sub,#888);font-size:14px}"+
 ".sfK .mn{font-size:16px;margin:4px 0}.sfK .mn b{font-size:18px}.sfK .sfBar{height:10px;background:#e8e6e1;margin:4px 0 2px}.sfK .sfBar u{display:block;height:10px;background:#3d6f8e}.sfK .sfBar u.hi{background:#b5542a}"+
 ".sfK .nt{font-size:14px;color:var(--sub,#666);margin:2px 0}.sfK .nt.w{color:#b5542a}.sfK .ac{display:flex;gap:6px;flex-wrap:wrap;margin-top:10px}.sfK .ac .btn,.sfK .ac a.btn{font-size:15px;padding:7px 11px}"+
 ".sfX{margin-top:8px;border-top:1px dashed var(--line,#ccc);padding-top:6px;font-size:15px}.sfX div{display:flex;gap:6px;padding:3px 0;border-bottom:1px solid #f0eee9}.sfX div span{flex:1}.sfX div b{white-space:nowrap}"+
 ".sfF{background:var(--card,#fff);border:2px solid #3d6f8e;padding:14px;margin:10px 0}.sfF h3{margin:0 0 8px;font-size:19px}.sfF .gr{display:grid;grid-template-columns:repeat(auto-fill,minmax(210px,1fr));gap:8px 12px}"+
 ".sfF label{display:block;font-size:14px;color:var(--sub,#555)}.sfF input,.sfF select{width:100%;box-sizing:border-box;font-size:17px;padding:8px;margin-top:2px}.sfF .sc{display:flex;flex-wrap:wrap;gap:6px 14px;margin:6px 0}.sfF .sc label{display:flex;align-items:center;gap:5px;font-size:16px;color:inherit}.sfF .sc input{width:auto}"+
 ".sfF .bt{display:flex;gap:8px;margin-top:12px;flex-wrap:wrap}.sfF .bt .btn{font-size:17px;padding:10px 18px}"+
 ".sfT{width:100%;border-collapse:collapse;font-size:16px;background:var(--card,#fff)}.sfT th,.sfT td{border:1px solid var(--line,#ddd);padding:8px;text-align:left}.sfT th{background:#eef4f8}.sfT td.r{text-align:right;white-space:nowrap}.sfT tr.no td{background:#fbefe6}.sfT button{font-size:15px;padding:3px 8px;border:1px solid #9fb9c9;background:#eef4f8;cursor:pointer}"+
 ".sfAw{background:#fbe9d9;color:#9a4b18;padding:1px 8px;font-size:14px!important}.sfG th,.sfG td{text-align:center;padding:5px 4px;font-size:14px;min-width:34px}.sfG td:first-child{text-align:left;white-space:nowrap}.sfG th.su{color:#b5542a}.sfG th.sa{color:#3d6f8e}.sfG td.k0{background:#e3f1e7}.sfG td.k1{background:#e4eef6}.sfG td.k2{background:#f3ecdc}.sfG td.k3{background:#efe6f3}.sfG td.k4{background:#f6e3e3}.sfMine{background:#eef4f8;border-left:4px solid #3d6f8e;padding:8px 12px;margin:10px 0;font-size:16px;display:flex;gap:6px;flex-wrap:wrap;align-items:center}.sfMine button{font-size:15px;padding:5px 10px;border:1px solid #9fb9c9;background:#fff;cursor:pointer}";
 document.head.appendChild(st)}
function E(s){return esc(s==null?"":String(s))}
function staff(){return BD.ready?BD.items.filter(function(o){return o.kind==="post"&&o.staff}).sort(function(a,b){var x=a.staff,y=b.staff;return((x.out?1:0)-(y.out?1:0))||String(x.n).localeCompare(String(y.n),"ko")}):[]}
function sites(){return SITES.filter(function(s){return isSite(s)}).map(function(s){return nm(s)})}
function mon(){return SF.m||today().slice(0,7)}
function who(o){return(o.exp&&o.exp.who)||o.by||""}
function exps(n,m){return BD.items.filter(function(o){return o.kind==="post"&&o.exp&&o.exp.io!=="in"&&who(o)===n&&(!m||String(o.exp.d).slice(0,7)===m)}).sort(function(a,b){return(b.exp.d+b.at).localeCompare(a.exp.d+a.at)})}
function sum(a){return a.reduce(function(t,o){return t+(+o.exp.amt||0)},0)}
function lastLoc(n){var a=BD.items.filter(function(o){return o.kind==="post"&&o.loc&&(o.loc.who||o.by)===n&&!o.loc.e}).sort(function(a,b){return String(b.loc.d).localeCompare(String(a.loc.d))});return a[0]||null}
function rd(){if(view==="직원")render()}
function pickName(s){var i=SITES.findIndex(function(x){return nm(x)===s});if(i>=0)pick(i)}
SF.go=function(s){pickName(s)};
SF.mv=function(d){var p=mon().split("-"),t=new Date(+p[0],+p[1]-1+d,1);SF.m=t.getFullYear()+"-"+String(t.getMonth()+1).padStart(2,"0");rd()};
SF.t=function(t){SF.tab=t;rd()};
SF.tog=function(id){SF.op[id]=!SF.op[id];rd()};

// 사람 카드
function card(o){var f=o.staff,m=mon(),a=exps(f.n,m),c=a.filter(function(x){return x.exp.pw==="c"}),p=a.filter(function(x){return x.exp.pw!=="c"}),cs=sum(c),unp=sum(p.filter(function(x){return!x.exp.paid})),
  nph=c.filter(function(x){return!(x.photos||[]).length}).length,lim=+f.lim||0,pc=lim?Math.round(cs/lim*100):0,ll=lastLoc(f.n),ss=f.ss||[];
 return'<div class="sfK'+(f.out?' out':'')+'"><div class="hd"><b>'+E(f.n)+'</b><span>'+E([f.rk,f.out?"퇴사":""].filter(Boolean).join(" · "))+'</span>'+(f.cd?'<span>💳 끝 '+E(f.cd)+'</span>':'')+(function(){var a=awayOn(f.n,today());return a?'<span class="sfAw">오늘 '+E(a.loc.k)+'</span>':''})()+'</div>'+
  '<div class="ss">'+(ss.length?ss.map(function(s){return'<button data-s="'+E(s)+'" onclick="SF.go(this.dataset.s)" title="현장 열기">📍 '+E(s)+'</button>'}).join(""):'<em>담당 현장 없음 — 「고치기」에서 고르세요</em>')+'</div>'+
  '<div class="mn">💳 이번 달 회사 카드 <b>'+won(cs)+'</b> <small>('+c.length+'건'+(lim?' · 한도 '+won(lim):'')+')</small></div>'+
  (lim?'<div class="sfBar"><u class="'+(pc>=90?'hi':'')+'" style="width:'+Math.min(100,Math.max(2,pc))+'%"></u></div><div class="nt'+(pc>=90?' w':'')+'">한도의 '+pc+'%'+(pc>=100?' — 한도를 넘었습니다':pc>=90?' — 한도에 거의 찼습니다':'')+'</div>':'')+
  (unp?'<div class="nt w">🧾 개인 돈으로 낸 경비 정산 대기 '+won(unp)+'</div>':'')+
  (nph?'<div class="nt w">📷 영수증 사진 없는 카드 사용 '+nph+'건</div>':'')+
  alLine(f)+lvLine(f.n)+
  (ll?'<div class="nt">📍 최근 위치 '+E(String(ll.loc.d).slice(5).replace("-","/"))+' '+E(ll.loc.k)+(ll.loc.p?' ('+E(ll.loc.p)+')':'')+'</div>':'')+
  '<div class="ac"><button class="btn p" onclick="SF.cxOpen(\''+o.id+'\')">💳 카드 쓴 돈 적기</button><button class="btn" onclick="SF.lvOpen(\''+o.id+'\')">🗓 휴가·출장</button><button class="btn" onclick="SF.tog(\''+o.id+'\')">📋 '+(SF.op[o.id]?'내역 닫기':'이번 달 내역')+'</button>'+
  (f.m?'<a class="btn" href="tel:'+E(f.m.replace(/\D/g,""))+'">📞 전화</a>':'')+'<button class="btn" onclick="SF.edit(\''+o.id+'\')">✏ 고치기</button></div>'+
  (SF.op[o.id]?'<div class="sfX">'+(a.length?a.map(function(x){var e=x.exp;return'<div><span>'+E(String(e.d).slice(5).replace("-","/"))+' '+E(e.cat)+(x.site?' · '+E(x.site):'')+(e.memo?' — '+E(e.memo):'')+(e.pw==="c"?' <small>[회사 카드]</small>':e.paid?' <small>[정산됨]</small>':' <small>[정산 대기]</small>')+((x.photos||[]).length?' 📷':'')+'</span><b>'+won(e.amt)+'</b></div>'}).join(""):'<p class="sm">이번 달 기록이 없습니다.</p>')+'</div>':'')+
  (SF.cx&&SF.cx.id===o.id?cxForm(o):'')+'</div>'}

// 현장별 담당 표
function bySite(L){var m=mon(),act=L.filter(function(o){return!o.staff.out}),sl=sites();
 var cost={};BD.items.forEach(function(o){if(o.kind==="post"&&o.exp&&o.exp.io!=="in"&&String(o.exp.d).slice(0,7)===m){var k=o.site||"";cost[k]=(cost[k]||0)+(+o.exp.amt||0)}});
 return'<table class="sfT"><tr><th>현장</th><th>담당 직원</th><th>이번 달 경비</th></tr>'+sl.map(function(s){var p=act.filter(function(o){return(o.staff.ss||[]).indexOf(s)>=0});
  return'<tr'+(p.length?'':' class="no"')+'><td><button data-s="'+E(s)+'" onclick="SF.go(this.dataset.s)">📍 '+E(s)+'</button></td><td>'+(p.length?p.map(function(o){return E(o.staff.n)+(o.staff.rk?' <small>'+E(o.staff.rk)+'</small>':'')}).join(", "):'⚠ 담당자 없음')+'</td><td class="r">'+(cost[s]?won(cost[s]):'-')+'</td></tr>'}).join("")+
  (cost[""]?'<tr><td>공통 · 현장 없음</td><td></td><td class="r">'+won(cost[""])+'</td></tr>':'')+'</table>'}

SF.view=function(){css();bdInit();
 if(!BD.ready){if(SF.wait++<25)setTimeout(function(){if(view==="직원")render()},800);return'<div class="bdw"><h2 class="bdh">👥 직원 관리</h2>'+bdWait()+'</div>'}
 SF.wait=0;var L=staff(),act=L.filter(function(o){return!o.staff.out}),m=mon(),cs=0,unp=0,nph=0;
 act.forEach(function(o){var a=exps(o.staff.n,m);a.forEach(function(x){if(x.exp.pw==="c"){cs+=+x.exp.amt||0;if(!(x.photos||[]).length)nph++}else if(!x.exp.paid)unp+=+x.exp.amt||0})});
 var none=sites().filter(function(s){return!act.some(function(o){return(o.staff.ss||[]).indexOf(s)>=0})}).length,p=m.split("-");
 return'<div class="bdw"><h2 class="bdh">👥 직원 관리</h2><p class="sm">직원을 넣고 <b>담당 현장</b>을 정해 두면, 누가 어느 현장을 맡았는지·이번 달 <b>법인카드로 얼마 썼는지</b>·<b>정산할 돈</b>이 한눈에 보입니다. 카드 쓴 돈은 「💳 경비」에 올린 기록과 같이 모입니다.</p>'+
  '<div class="sfTop"><button class="btn p" onclick="SF.blank()">＋ 직원 추가</button><button class="btn" onclick="SF.csv()">📊 이번 달 카드 사용 엑셀</button><button class="btn" onclick="go(\'경비\')">💳 경비 화면</button>'+
  '<span class="sfMon"><button onclick="SF.mv(-1)" aria-label="지난 달">◀</button>'+(+p[0])+'년 '+(+p[1])+'월<button onclick="SF.mv(1)" aria-label="다음 달">▶</button></span></div>'+
  (SF.ed?form():'')+
  '<div class="sfSum"><div><small>일하는 직원</small><b>'+act.length+'명</b></div><div><small>이번 달 회사 카드</small><b>'+won(cs)+'</b></div>'+
  '<div class="'+(unp?'w':'')+'"><small>개인 경비 정산 대기</small><b>'+won(unp)+'</b></div><div class="'+(nph?'w':'')+'"><small>영수증 사진 없는 카드 사용</small><b>'+nph+'건</b></div>'+
  '<div class="'+(none?'w':'')+'"><small>담당자 없는 현장</small><b>'+none+'곳</b></div>'+
  '<div><small>오늘 휴가·출장</small><b>'+act.filter(function(o){return awayOn(o.staff.n,today())}).length+'명</b></div></div>'+
  (SF.lv?lvForm():'')+
  '<div class="sfTab"><button class="'+(SF.tab==="p"?'on':'')+'" onclick="SF.t(\'p\')">👤 직원별</button><button class="'+(SF.tab==="v"?'on':'')+'" onclick="SF.t(\'v\')">🗓 휴가·출장</button><button class="'+(SF.tab==="s"?'on':'')+'" onclick="SF.t(\'s\')">📍 현장별 담당</button></div>'+
  (SF.tab==="v"?lvTab(L):SF.tab==="s"?bySite(L):(L.length?'<div class="sfL">'+L.map(card).join("")+'</div>':'<div class="empty">아직 직원이 없습니다. 「＋ 직원 추가」를 눌러 넣어 주세요.</div>'))+'</div>'};

// 직원 넣기·고치기
function form(){var e=SF.ed,f=e.f,ss=f.ss||[],v=function(k){return E(f[k]||"")};
 return'<div class="sfF" id="sfF"><h3>'+(e.id?'✏ 직원 고치기':'＋ 직원 추가')+'</h3><div class="gr">'+
  '<label>이름 *<input id="sf_n" value="'+v("n")+'" placeholder="예) 홍길동"></label>'+
  '<label>직급·맡은 일<input id="sf_rk" value="'+v("rk")+'" placeholder="예) 과장 · 총회 담당"></label>'+
  '<label>휴대폰<input id="sf_m" value="'+v("m")+'" inputmode="tel" placeholder="010-0000-0000"></label>'+
  '<label>법인카드 끝 4자리<input id="sf_cd" value="'+v("cd")+'" inputmode="numeric" maxlength="4" placeholder="예) 1234 (전체 번호 넣지 마세요)"></label>'+
  '<label>카드 월 한도 (원)<input id="sf_lim" value="'+(f.lim?E(f.lim):"")+'" inputmode="numeric" placeholder="예) 500000 (없으면 비움)"></label>'+
  '<label>상태<select id="sf_out"><option value="">일하는 중</option><option value="1"'+(f.out?' selected':'')+'>퇴사</option></select></label>'+
  '<label>메모<input id="sf_memo" value="'+v("memo")+'" placeholder="예) 월·목 현장 상주"></label>'+
  '<label>입사일 (연차 자동 계산)<input type="date" id="sf_jd" value="'+v("jd")+'"></label>'+
  '<label>올해 연차 일수<input id="sf_al" value="'+(f.al?E(f.al):"")+'" inputmode="decimal" placeholder="비우면 입사일로 계산 (예: 15)"></label>'+
  '<label>앱 쓰기 전 올해 쓴 연차<input id="sf_alu" value="'+(f.alu?E(f.alu):"")+'" inputmode="decimal" placeholder="예) 3 또는 2.5"></label></div>'+
  '<div style="margin-top:10px;font-size:15px;font-weight:700">담당 현장 (여러 곳 고를 수 있음)</div><div class="sc">'+
  sites().map(function(s,i){return'<label><input type="checkbox" class="sfss" value="'+E(s)+'"'+(ss.indexOf(s)>=0?' checked':'')+'> '+E(s)+'</label>'}).join("")+'</div>'+
  '<div class="bt"><button class="btn p" id="sfSv" onclick="SF.save()">저장</button><button class="btn" onclick="SF.ed=null;SF.rd()">닫기</button>'+(e.id?'<button class="btn" onclick="SF.del(\''+e.id+'\')">🗑 지우기</button>':'')+'</div></div>'}
SF.rd=rd;
SF.blank=function(){SF.ed={id:null,f:{ss:[]}};rd();setTimeout(function(){var i=$("sf_n");if(i){i.scrollIntoView({block:"center"});i.focus()}},50)};
SF.edit=function(id){var o=itOf(id);if(!o)return;SF.ed={id:id,f:Object.assign({},o.staff)};rd();setTimeout(function(){var f=$("sfF");if(f)f.scrollIntoView({block:"start"})},30)};
SF.save=async function(){var e=SF.ed,g=function(k){var i=$("sf_"+k);return i?i.value.trim():""},f=Object.assign({},e.f);
 ["n","rk","m","memo","jd"].forEach(function(k){f[k]=g(k)});f.out=g("out")?1:0;
 var nb=function(x){x=parseFloat(String(x).replace(/[^\d.]/g,""));return isFinite(x)?Math.round(x*2)/2:0};f.al=nb(g("al"));f.alu=nb(g("alu"));if(f.al>40)return toast("연차 일수를 다시 확인해 주세요");
 var cd=g("cd").replace(/\D/g,"");if(cd.length>4)return toast("카드 번호는 끝 4자리만 넣어 주세요");f.cd=cd;
 f.lim=+(g("lim").replace(/\D/g,""))||0;f.ss=[].slice.call(document.querySelectorAll(".sfss")).filter(function(c){return c.checked}).map(function(c){return c.value});
 var d=f.m.replace(/\D/g,"");if(d.length===11)f.m=d.slice(0,3)+"-"+d.slice(3,7)+"-"+d.slice(7);else if(d.length===10)f.m=d.slice(0,3)+"-"+d.slice(3,6)+"-"+d.slice(6);
 if(!f.n)return toast("이름을 넣어 주세요");
 if(staff().some(function(o){return o.id!==e.id&&o.staff.n===f.n}))return toast("같은 이름의 직원이 이미 있습니다 (예: 홍길동B 처럼 구분해 주세요)");
 var b=$("sfSv");if(b){b.disabled=true;b.textContent="저장 중…"}
 var txt="👥 직원 "+f.n+(f.rk?" ("+f.rk+")":"")+(f.ss.length?" — 담당 "+f.ss.join(", "):"");
 try{if(e.id){var o=itOf(e.id),x=strip(o||{});x.staff=f;x.text=txt;x.ed={by:BD.me||"",at:new Date().toISOString()};await rpc("pm_set",{id_:e.id,box_:await encJ(x)})}
  else await rpc("pm_add",{kind_:"post",box_:await encJ({staff:f,site:"",text:txt,photos:[],by:BD.me||"",at:new Date().toISOString(),status:"반영",note:"👥 직원"})});
  SF.ed=null;await bdLoad();toast("저장했습니다");rd()}
 catch(x){if(b){b.disabled=false;b.textContent="저장"}toast("저장하지 못했습니다 — 인터넷 연결을 확인해 주세요")}};
SF.del=async function(id){if(!await uiConfirm("이 직원을 목록에서 지울까요? 그만둔 경우에는 지우지 말고 「상태: 퇴사」로 두면 예전 카드 사용 기록과 함께 남습니다. (지운 글 모음에서 되살릴 수 있습니다)"))return;
 try{await softDel(id);SF.ed=null;await bdLoad();toast("지웠습니다");rd()}catch(e){toast("지우지 못했습니다")}};

// 카드 쓴 돈 바로 적기 (경비 기록으로 올라감, 회사 카드)
function cxForm(o){var f=o.staff,s=(f.ss||[])[0]||"";
 return'<div class="sfF" style="margin-top:10px"><h3>💳 '+E(f.n)+' — 카드 쓴 돈</h3><div class="gr">'+
  '<label>날짜 *<input type="date" id="cx_d" value="'+today()+'"></label><label>금액 (원) *<input id="cx_a" inputmode="numeric" placeholder="예) 45000"></label>'+
  '<label>구분<select id="cx_c">'+(window.EXC||["기타"]).map(function(c){return'<option>'+E(c)+'</option>'}).join("")+'</select></label>'+
  '<label>현장<select id="cx_s"><option value="">공통 · 현장 없음</option>'+sites().map(function(x){return'<option'+(x===s?' selected':'')+'>'+E(x)+'</option>'}).join("")+'</select></label>'+
  '<label>결제<select id="cx_w"><option value="c">회사 카드 (정산 없음)</option><option value="p">개인 돈 (정산 받을 것)</option></select></label>'+
  '<label>내용<input id="cx_m" placeholder="예) 조합 사무실 회의 다과"></label></div>'+
  '<label style="display:flex;align-items:center;gap:6px;margin-top:8px;font-size:16px;color:inherit"><input type="checkbox" id="cx_p" style="width:auto"> 📷 영수증 사진도 붙이기</label>'+
  '<div class="bt"><button class="btn p" id="cxGo" onclick="SF.cxSave()">올리기</button><button class="btn" onclick="SF.cx=null;SF.rd()">닫기</button></div></div>'}
SF.cxOpen=function(id){SF.cx=SF.cx&&SF.cx.id===id?null:{id:id};rd();setTimeout(function(){var i=$("cx_a");if(i)i.focus()},50)};
function pickFile(){return new Promise(function(ok){var i=document.createElement("input");i.type="file";i.accept="image/*";i.onchange=function(){ok(i.files&&i.files[0]||null)};i.click()})}
SF.cxSave=async function(){var o=itOf(SF.cx&&SF.cx.id);if(!o)return;if(!BD.me)return toast("올리는 사람 이름을 먼저 넣어 주세요 (맨 위 이름 칸)");
 var g=function(k){var i=$("cx_"+k);return i?i.value.trim():""},d=g("d"),amt=+(g("a").replace(/\D/g,"")),c=g("c"),s=g("s"),w=g("w")||"c",mm=g("m"),ph=[],b=$("cxGo");
 if(!d||!amt)return toast("날짜와 금액을 넣어 주세요");
 if($("cx_p")&&$("cx_p").checked){var fl=await pickFile();if(fl){b.disabled=true;b.textContent="영수증 올리는 중…";try{var bl=await shrink(fl,window.stampLab?stampLab(fl,s):"");ph.push(await rpc("pm_file_add",{box_:await seal(new Uint8Array(await bl.arrayBuffer()))}))}catch(x){toast("사진은 올리지 못했습니다")}}}
 b.disabled=true;b.textContent="올리는 중…";var n=o.staff.n;
 try{await rpc("pm_add",{kind_:"post",box_:await encJ({exp:{d:d,cat:c,amt:amt,memo:mm,pw:w,who:n},site:s,text:"💳 "+c+" "+won(amt)+" ("+n+")"+(mm?" — "+mm:""),photos:ph,by:BD.me,at:new Date().toISOString(),status:"반영",note:"💳 경비"})});
  SF.cx=null;await bdLoad();toast(n+" 님 카드 사용을 올렸습니다");rd()}
 catch(x){b.disabled=false;b.textContent="올리기";toast("올리지 못했습니다 — 인터넷 연결을 확인해 주세요")}};

// 엑셀 (이번 달 직원별 사용 내역)
SF.csv=function(){var m=mon(),L=staff(),q=function(s){s=String(s==null?"":s);return/[",\n]/.test(s)?'"'+s.replace(/"/g,'""')+'"':s},r=[["날짜","직원","직급","카드 끝","현장","구분","금액","내용","결제","정산","영수증 사진"]];
 L.forEach(function(o){var f=o.staff;exps(f.n,m).slice().reverse().forEach(function(x){var e=x.exp;r.push([e.d,f.n,f.rk,e.pw==="c"?f.cd:"",x.site,e.cat,e.amt,e.memo,e.pw==="c"?"회사 카드":"개인 돈",e.pw==="c"?"-":e.paid?"정산됨":"정산 대기",(x.photos||[]).length?"있음":"없음"])})});
 if(r.length<2)return toast(m.replace("-","년 ")+"월 기록이 없습니다");
 var b=new Blob(["\ufeff"+r.map(function(x){return x.map(q).join(",")}).join("\r\n")],{type:"text/csv"}),l=document.createElement("a");l.href=URL.createObjectURL(b);l.download="직원별_카드사용_"+m+".csv";l.click()};

// ── 🗓 휴가·출장 (기존 「📍 오늘 어디」 기록과 같은 칸: loc {d 시작, e 끝, k 종류, p 장소, who 직원}) ──
var LVK=["🌴 휴가","✈ 출장","📚 교육","🌗 반차","🎉 경조·공가"],AW=/휴가|출장|교육|반차|경조|공가/,DW="일월화수목금토";
function lvAll(n){return BD.items.filter(function(o){return o.kind==="post"&&o.loc&&AW.test(o.loc.k||"")&&(!n||(o.loc.who||o.by)===n)}).sort(function(a,b){return String(a.loc.d).localeCompare(String(b.loc.d))})}
function on(o,t){return o.loc.d<=t&&(o.loc.e||o.loc.d)>=t}
function awayOn(n,t){return lvAll(n).filter(function(o){return on(o,t)})[0]||null}
function md(d){d=String(d||"");return(+d.slice(5,7))+"/"+(+d.slice(8,10))}
function rng(l){return md(l.d)+(l.e&&l.e!==l.d?"~"+md(l.e):"")+" ("+DW[new Date(l.d+"T00:00:00").getDay()]+")"}
function lvLine(n){var t=today(),a=lvAll(n).filter(function(o){return(o.loc.e||o.loc.d)>=t}).slice(0,2);if(!a.length)return"";
 return'<div class="nt">🗓 '+a.map(function(o){return E(rng(o.loc))+' '+E(o.loc.k)+(o.loc.p?'('+E(o.loc.p)+')':'')}).join(" · ")+'</div>'}
function lvTab(L){var act=L.filter(function(o){return!o.staff.out}),t=today(),ds=[];for(var i=0;i<14;i++)ds.push(addDays(t,i));
 var grid='<div style="overflow-x:auto"><table class="sfT sfG"><tr><th>직원</th>'+ds.map(function(d){var w=new Date(d+"T00:00:00").getDay();return'<th class="'+(w===0?'su':w===6?'sa':'')+'">'+md(d)+'<br>'+DW[w]+'</th>'}).join("")+'</tr>'+
  (act.length?act.map(function(o){var n=o.staff.n,a=lvAll(n);return'<tr><td><b>'+E(n)+'</b></td>'+ds.map(function(d){var x=a.filter(function(y){return on(y,d)})[0];return'<td class="'+(x?'k'+LVK.indexOf(x.loc.k):'')+'" title="'+(x?E(x.loc.k+(x.loc.p?" "+x.loc.p:"")):"")+'">'+(x?E(x.loc.k.split(" ")[0]):'')+'</td>'}).join("")+'</tr>'}).join(""):'<tr><td colspan="15">직원을 먼저 넣어 주세요</td></tr>')+'</table></div>';
 var up=lvAll().filter(function(o){return(o.loc.e||o.loc.d)>=t});
 return'<div class="sfTop"><button class="btn p" onclick="SF.lvOpen()">＋ 휴가·출장 넣기</button><span class="sm">🌴 휴가 · ✈ 출장 · 📚 교육 · 🌗 반차 · 🎉 경조·공가 — 앞으로 2주 (휴가·반차만 연차에서 뺌)</span></div>'+grid+
  alTab(L)+'<h3 style="margin:16px 0 6px;font-size:18px">다가오는 휴가·출장</h3>'+(up.length?'<div class="sfX" style="border:0">'+up.map(function(o){var l=o.loc;return'<div><span><b>'+E(l.who||o.by)+'</b> '+E(rng(l))+' '+E(l.k)+(l.p?' — '+E(l.p):'')+'</span><button class="btn" style="font-size:14px;padding:3px 8px" onclick="SF.lvDel(\''+o.id+'\')">🗑</button></div>'}).join("")+'</div>':'<p class="sm">앞으로 잡힌 휴가·출장이 없습니다.</p>')}
function lvForm(){var L=staff().filter(function(o){return!o.staff.out}),n=SF.lv.n||"";
 return'<div class="sfF" id="lvF"><h3>🗓 휴가·출장 넣기</h3><div class="gr">'+
  '<label>직원 *<select id="lv_n"><option value="">고르세요</option>'+L.map(function(o){return'<option'+(o.staff.n===n?' selected':'')+'>'+E(o.staff.n)+'</option>'}).join("")+'</select></label>'+
  '<label>종류<select id="lv_k">'+LVK.map(function(k){return'<option>'+k+'</option>'}).join("")+'</select></label>'+
  '<label>시작일 *<input type="date" id="lv_d" value="'+today()+'" onchange="var e=$(\'lv_e\');if(e.value<this.value)e.value=this.value"></label><label>끝나는 날 *<input type="date" id="lv_e" value="'+today()+'"></label>'+
  '<label>장소·메모<input id="lv_p" placeholder="예) 부산 온천8구역 / 가족 여행"></label></div>'+
  '<div class="bt"><button class="btn p" id="lvGo" onclick="SF.lvSave()">저장</button><button class="btn" onclick="SF.lv=null;SF.rd()">닫기</button></div></div>'}
SF.lvOpen=function(id){var o=id?itOf(id):null;SF.lv={n:o&&o.staff?o.staff.n:""};rd();setTimeout(function(){var f=$("lvF");if(f)f.scrollIntoView({block:"start"})},40)};
SF.lvSave=async function(){var g=function(k){var i=$("lv_"+k);return i?i.value.trim():""},n=g("n"),k=g("k"),d=g("d"),e=g("e")||d,p=g("p"),b=$("lvGo");
 if(!n)return toast("직원을 골라 주세요");if(!d)return toast("날짜를 넣어 주세요");if(e<d)return toast("끝나는 날이 시작일보다 빠릅니다");if(!BD.me)return toast("올리는 사람 이름을 먼저 넣어 주세요 (맨 위 이름 칸)");
 b.disabled=true;b.textContent="저장 중…";
 try{await rpc("pm_add",{kind_:"post",box_:await encJ({loc:{d:d,e:e,k:k,p:p,who:n},site:sites().indexOf(p)>=0?p:"",text:"📍 "+n+" "+k+" "+rng({d:d,e:e})+(p?" — "+p:""),photos:[],by:BD.me,at:new Date().toISOString(),status:"반영",note:"📍 위치"})});
  SF.lv=null;SF.tab="v";await bdLoad();toast(n+" 님 "+k.split(" ")[1]+" 일정을 넣었습니다");rd()}
 catch(x){b.disabled=false;b.textContent="저장";toast("저장하지 못했습니다 — 인터넷 연결을 확인해 주세요")}};
SF.lvDel=async function(id){if(!await uiConfirm("이 휴가·출장 일정을 지울까요? (지운 글 모음에서 되살릴 수 있습니다)"))return;try{await softDel(id);await bdLoad();toast("지웠습니다");rd()}catch(e){toast("지우지 못했습니다")}};

// ── 🌴 연차 (올해 1/1~12/31 기준 · 휴가는 평일 하루 1일, 반차 0.5일, 주말·공휴일 뺌) ──
// 연차 일수를 안 넣으면 입사일로 계산: 1년 미만 한 달마다 1일(최대 11일), 1년 이상 15일 + 2년마다 1일(최대 25일) — 근로기준법 제60조 참고값
function alTot(f){if(f.al)return{n:+f.al,auto:0};if(!f.jd)return null;var t=today(),j=new Date(f.jd+"T00:00:00"),now=new Date(t+"T00:00:00");
 var mo=(now.getFullYear()-j.getFullYear())*12+(now.getMonth()-j.getMonth())-(now.getDate()<j.getDate()?1:0);if(!(mo>=0))return null;
 if(mo<12)return{n:Math.min(11,mo),auto:1};var yr=Math.floor(mo/12);return{n:Math.min(25,15+Math.floor((yr-1)/2)),auto:1}}
function wd(d,e,a,b){var n=0,c=d<a?a:d,z=e>b?b:e;while(c<=z){var w=new Date(c+"T00:00:00").getDay();if(w&&w<6&&!(window.HOL&&HOL[c]))n++;c=addDays(c,1)}return n}
function alUse(f){var t=today(),y=t.slice(0,4),Y0=y+"-01-01",Y1=y+"-12-31",a=+f.alu||0,b=0;
 lvAll(f.n).forEach(function(o){var l=o.loc,e=l.e||l.d,r=/반차/.test(l.k)?0.5:/휴가/.test(l.k)?1:0;if(!r||e<Y0||l.d>Y1)return;a+=r*wd(l.d,e,Y0,t);b+=r*wd(l.d,e,addDays(t,1),Y1)});return{a:a,b:b}}
function fd(n){return n%1?n.toFixed(1):String(n)}
function alLine(f){var T=alTot(f);if(!T)return'<div class="nt">🌴 연차: 「고치기」에서 입사일이나 올해 연차 일수를 넣으면 남은 날이 보입니다</div>';var U=alUse(f),L=T.n-U.a-U.b;
 return'<div class="mn">🌴 연차 남은 날 <b'+(L<0?' style="color:#b5542a"':'')+'>'+fd(L)+'일</b> <small>('+fd(T.n)+'일 중 쓴 '+fd(U.a)+'일'+(U.b?' · 잡힌 '+fd(U.b)+'일':'')+(T.auto?' · 입사일로 계산한 참고값':'')+')</small></div>'}
function alTab(L){var act=L.filter(function(o){return!o.staff.out});if(!act.length)return"";
 return'<h3 style="margin:16px 0 6px;font-size:18px">🌴 올해 연차 ('+today().slice(0,4)+'년)</h3><table class="sfT"><tr><th>직원</th><th>올해 연차</th><th>쓴 날</th><th>잡힌 날</th><th>남은 날</th></tr>'+act.map(function(o){var f=o.staff,T=alTot(f);
  if(!T)return'<tr><td>'+E(f.n)+'</td><td colspan="4"><button data-i="'+o.id+'" onclick="SF.edit(this.dataset.i)">입사일·연차 일수 넣기</button></td></tr>';var U=alUse(f),r=T.n-U.a-U.b;
  return'<tr><td>'+E(f.n)+'</td><td class="r">'+fd(T.n)+'일'+(T.auto?' <small>(계산)</small>':'')+'</td><td class="r">'+fd(U.a)+'일</td><td class="r">'+fd(U.b)+'일</td><td class="r"><b'+(r<0?' style="color:#b5542a"':'')+'>'+fd(r)+'일</b></td></tr>'}).join("")+'</table><p class="sm">휴가는 평일 하루 1일, 반차는 0.5일로 셉니다(주말·공휴일 뺌). 입사일로 계산한 값은 근로기준법 제60조를 따른 참고값이니 회사 기준과 다르면 「올해 연차 일수」를 직접 넣어 주세요.</p>'}

// 첫 화면: 내 담당 현장 바로가기
SF.mine=function(){if(!BD.ready||!BD.me)return"";var o=staff().filter(function(x){return x.staff.n===BD.me&&!x.staff.out})[0];if(!o||!(o.staff.ss||[]).length)return"";
 return'<div class="sfMine"><b>👤 '+E(BD.me)+' 님 담당 현장</b>'+o.staff.ss.map(function(s){return'<button data-s="'+E(s)+'" onclick="SF.go(this.dataset.s)">📍 '+E(s)+'</button>'}).join("")+'</div>'};
// 현장 화면: 이 현장 담당자
SF.siteTag=function(name){if(!BD.ready)return"";var p=staff().filter(function(o){return!o.staff.out&&(o.staff.ss||[]).indexOf(name)>=0});if(!p.length)return"";
 return'<span class="sm">👥 담당 '+p.map(function(o){return E(o.staff.n)+(o.staff.m?' <a href="tel:'+E(o.staff.m.replace(/\D/g,""))+'">📞</a>':'')}).join(", ")+'</span>'};
SF.names=function(){return staff().filter(function(o){return!o.staff.out}).map(function(o){return o.staff.n})};
})();
