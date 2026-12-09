/* 우리아이레벨테스트 v0.25 · 2026-11-05 (v0.22 기준: ‘잘해요’를 누르면 확인 문제 1개로 정말 아는지 확인(수학·국어·영어·과학) — 틀리면 ‘헷갈려요’, ‘잘 모르겠어요’ 고르면 ‘아직 몰라요’로 바꿈)
   첫 화면: 과목(수학·국어·영어·과학)과 학년을 고르면 '꼭 할 수 있어야 하는 것'을 하나씩 확인하고, 막힌 곳은 이전 학년 단원으로 안내한다.
   확인 결과는 이 브라우저에만 잠시 저장한다(서버 전송 없음). */
(function(){'use strict';
 var Q0=new URLSearchParams(location.search);
 var sbox=document.getElementById('subj-pick'),gbox=document.getElementById('grade-pick'),list=document.getElementById('check-list'),sum=document.getElementById('check-summary'),head=document.getElementById('check-head'),selbar=document.getElementById('sel-bar');
 var LIM=5;function allOn(){try{return sessionStorage.getItem('ck-all')==='1'}catch(e){return false}}
 function expand(){try{sessionStorage.setItem('ck-all','1')}catch(e){}list.classList.remove('ck-short');var m=document.getElementById('ck-more');if(m)m.remove()}
 document.addEventListener('click',function(e){var a=e.target&&e.target.closest&&e.target.closest('a[href^="#ck-"]');if(a)expand()},true); /* 우리 아이 레벨 2판(v0.37~v0.43, 설계안 v1.6): 다섯 과목 모두 끝자리 = 맞힌 날 수, 익힘 5단계, 하루 첫 답만 반영(맞히면 +1, 틀리면 −2), 그 뒤는 연습 */
 function lvOf(g,L){var m={},by={};L.forEach(function(x){var s=subj==='english'?0:x.semester;(by[s]=by[s]||[]).push(x)});Object.keys(by).forEach(function(s){var a=by[s],n=a.length;a.forEach(function(x,k){m[x.id]=Number(s)===0?g*10+1+Math.floor(k*8/n):g*10+(Number(s)===1?1:5)+Math.floor(k*4/n)})});return m}
 function today(){var d=new Date();return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')}
 var WT={basic:1,applied:2,advanced:3}; /* XP 가중치 설계안 v1.0(2026-11-29): 기본 1배·응용 2배·심화 3배. 하루 첫 정답에만 적용(원칙은 DEC-R7 "기록은 그대로, 계산만 바뀜") */
 function hist(id,ok){var k='h:'+id,h=Array.isArray(state[k])?state[k]:[];h.push([today(),ok?1:0,curTier(id)]);state[k]=h.slice(-30)}
 var REP=function(){return(subj==='math'&&!!window.MG)||(subj==='english'&&!!window.URIAI_EV)||(subj!=='math'&&!!window.URIAI_EV&&!!(window.URIAI_EVS&&window.URIAI_EVS[subj]))};
 function hasRep(id){return subj==='math'?!!(window.MG&&MG.has(id)):!!(window.URIAI_EV&&URIAI_EV[id])}
 function cnt(id){var c=state['c:'+id];if(typeof c==='number')return c;var h=state['h:'+id];if(Array.isArray(h)){var n=0,ld='';h.forEach(function(e){if(e[1]===1){if(e[0]!==ld){n+=WT[e[2]]||1;ld=e[0]}}else n=Math.max(0,n-2)});return n}return state['q:'+id]==='ok'?1:0}
 function lastOk(id){var h=state['h:'+id];if(!Array.isArray(h))return '';for(var i=h.length-1;i>=0;i--)if(h[i][1]===1)return h[i][0];return ''}
 function lastAns(id){var h=state['h:'+id];return Array.isArray(h)&&h.length?h[h.length-1][0]:''}
 function practice(id){return REP()&&(state['ad:'+id]!==undefined?state['ad:'+id]:lastAns(id))===today()}
 function rec(id,ok){if(!REP()){hist(id,ok);return true}var c=cnt(id),d=today(),pr=practice(id);if(state['ad:'+id]===undefined)state['ad:'+id]=lastAns(id);hist(id,ok);
  if(pr){state['c:'+id]=c;return false}
  state['ad:'+id]=d;if(ok){c+=WT[curTier(id)]||1;state['cd:'+id]=d}else c=Math.max(0,c-2);state['c:'+id]=c;return true}
 function stage(c){return c>=9?['🏆','아주 잘해요','st4']:c>=6?['💪','단단해요','st3']:c>=3?['🌿','자라는 중','st2']:c>=1?['🌱','새싹','st1']:null}
 function nextStage(c){return c<3?[3,'🌿 자라는 중']:c<6?[6,'💪 단단해요']:c<9?[9,'🏆 아주 잘해요']:null}
 var TIERS=['basic','applied','advanced'],TLB={basic:'기본',applied:'응용',advanced:'심화'};
 function tierData(id){var q=QZ[id];if(!q)return null;return(q.basic||q.applied||q.advanced)?q:{basic:q}}
 function curTier(id){var td=tierData(id);if(!td)return'basic';var t=state['tier:'+id]||'basic';return td[t]?t:'basic'}
 function nextTier(id,t){var td=tierData(id);if(!td)return null;var i=TIERS.indexOf(t);for(var k=i+1;k<TIERS.length;k++)if(td[TIERS[k]])return TIERS[k];return null}
 function isTiered(id){var td=tierData(id);return!!(td&&(td.applied||td.advanced))}
 function qv(id){var td=tierData(id);if(!td)return null;var t=curTier(id),n=state['n:'+id]||0;
  if(t==='basic'&&REP()&&n>0&&hasRep(id)){if(subj==='math')return MG.gen(id,n);var P=[td.basic].concat(URIAI_EV[id]);return P[n%P.length]}
  return td[t]}
 function preLv(x){var p=x.prereq||{};if(!p.grade||p.grade>=cur||p.same_unit)return cur*10;var P=items(p.grade),m=lvOf(p.grade,P),hit=P.filter(function(y){return y.unit===p.unit&&(!p.semester||y.semester===p.semester)})[0];return hit?m[hit.id]:p.grade*10+(p.semester===2?5:1)}
 function priorFull(){ /* 설계안 2026-12-03: 이전 학년을 이 시스템에서 확인해 완전히 통과한 적이 없으면, 현재 학년 기본 레벨(cur*10)을 그냥 보장해 주지 않는다 */
  if(cur<=1)return true;var P=items(cur-1);if(!P.length)return true;
  var sState=state,sCur=cur;state=load(cur-1);cur=cur-1;var M=REP();
  var ok=M?P.every(function(x){return state[x.id]==='good'&&cnt(x.id)>=9}):P.every(function(x){return state[x.id]==='good'&&state['q:'+x.id]==='ok'});
  state=sState;cur=sCur;return ok}
 function level(){var L=items(cur).slice().sort(function(a,b){return(subj==='english'?0:a.semester)-(subj==='english'?0:b.semester)});if(!L.length)return null;if(!L.some(function(x){return state[x.id]}))return null;var M=REP(),m=lvOf(cur,L),lo=null,brk=null;
  for(var i=0;i<L.length;i++){var x=L[i],g=state[x.id]==='good',ok=M?(g&&cnt(x.id)>=m[x.id]%10):g;if(ok)lo=m[x.id];else{brk=x;break}}
  var weak=!!(brk&&(state[brk.id]==='no'||state[brk.id]==='unsure')),priorUnconfirmed=false;
  if(lo===null){if(weak)lo=preLv(brk);else if(!priorFull()){lo=Math.max(10,(cur-1)*10);priorUnconfirmed=true}else lo=cur*10}
  var G=L.filter(function(x){return state[x.id]==='good'}),hi=G.length?Math.max.apply(null,G.map(function(x){return m[x.id]})):cur*10;
  var full=M?L.every(function(x){return state[x.id]==='good'&&cnt(x.id)>=9}):L.every(function(x){return state[x.id]==='good'&&state['q:'+x.id]==='ok'});
  if(full){lo=hi=cur*10+9}if(hi<lo)hi=lo;
  var st=[0,0,0,0];if(M)L.forEach(function(x){if(state[x.id]!=='good')return;var s=stage(cnt(x.id));if(s)st[Number(s[2].slice(2))-1]++});
  return {lo:lo,hi:hi,brk:brk,weak:weak,priorUnconfirmed:priorUnconfirmed,need:(M&&brk&&state[brk.id]==='good')?(m[brk.id]%10)-cnt(brk.id):0,brkLv:brk?m[brk.id]:0,M:M,st:st,
   maybe:M?G.filter(function(x){return cnt(x.id)===0}).length:G.filter(function(x){return state['q:'+x.id]!=='ok'}).length,todo:L.filter(function(x){return!state[x.id]}).length,n:L.length}}
 function lvText(r){return r.lo===r.hi?('레벨 '+r.lo):('레벨 '+r.lo+'~'+r.hi)}
 function lvCard(r){var cv=document.createElement('canvas');cv.width=1080;cv.height=720;var x=cv.getContext('2d'),F='Pretendard Variable, Pretendard, sans-serif';
  x.fillStyle='#F2F6FF';x.fillRect(0,0,1080,720);x.fillStyle='#fff';x.fillRect(60,60,960,600);x.fillStyle='#3B5BDB';x.fillRect(60,60,960,14);
  x.fillStyle='#4E5968';x.font='600 40px '+F;x.fillText('우리 아이 레벨',110,160);
  x.fillStyle='#191F28';x.font='700 54px '+F;x.fillText(cur+'학년 '+SN[subj],110,240);
  x.fillStyle='#3B5BDB';x.font='800 120px '+F;x.fillText(lvText(r),110,390);
  x.fillStyle='#4E5968';x.font='500 36px '+F;var t=r.lo===cur*10+9?(cur+'학년 '+SN[subj]+' 끝까지 왔어요!'):(r.M&&r.st.some(Boolean)?('🌱'+r.st[0]+'  🌿'+r.st[1]+'  💪'+r.st[2]+'  🏆'+r.st[3]):(r.brk?('다음 목표: '+r.brk.can_do):('확인한 항목 '+(r.n-r.todo)+' / '+r.n)));
  if(t.length>30)t=t.slice(0,29)+'…';x.fillText(t,110,470);
  x.fillStyle='#5F6B7A';x.font='500 26px '+F;x.fillText('참고용 레벨이에요. 학교 성적이나 공식 평가가 아니에요.',110,560);
  x.fillStyle='#191F28';x.font='700 30px '+F;x.fillText('우리아이레벨테스트 · jinbh99-arch.github.io',110,620);return cv}
 function shareLv(r,row){var cv=lvCard(r);cv.toBlob(function(b){if(!b)return;var nm='우리아이레벨_'+cur+'학년_'+SN[subj]+'.png',u=URL.createObjectURL(b),f=null;
  var old=document.getElementById('lv-cardbox');if(old)old.remove();var bx=el('div','lv-cardbox');bx.id='lv-cardbox';var im=document.createElement('img');im.className='lv-cardimg';im.src=u;im.alt=cur+'학년 '+SN[subj]+' '+lvText(r)+' 레벨 카드';bx.append(im,el('p','lv-cardtip','저장이 안 되면 그림을 길게 눌러 ‘이미지 저장’을 고르세요.'));row.after(bx);
  try{f=new File([b],nm,{type:'image/png'})}catch(e){}
  if(f&&navigator.canShare&&navigator.canShare({files:[f]})){navigator.share({files:[f],title:'우리 아이 레벨'}).catch(function(){})}
  else if(!(window.matchMedia&&matchMedia('(pointer: coarse)').matches)){try{var a=document.createElement('a');a.href=u;a.download=nm;document.body.append(a);a.click();setTimeout(function(){a.remove()},1500)}catch(e){}}},'image/png')}
 function updLevel(){var bx=document.getElementById('level-box');if(!bx)return;var r=level();bx.replaceChildren();
  bx.append(el('h3','','우리 아이 '+SN[subj]+' 레벨'));
  if(!r){bx.append(el('p','lv-empty','아래 항목에 답하면 레벨이 나와요. '+cur+'학년은 보통 '+cur*10+'부터 시작하지만, 이전 학년을 확인한 적이 없으면 더 낮게 나올 수 있어요.'));return}
  bx.append(el('p','lv-num',lvText(r)));
  var why=el('ul','lv-why');
  if(r.lo===cur*10+9)why.append(el('li','',cur+'학년 '+SN[subj]+((subj==='math'||subj==='science')?'을':'를')+(r.M?' 모든 항목에서 학습 점수를 가득 쌓았어요!':' 확인 문제까지 모두 통과했어요!')));
  else if(r.weak)why.append(el('li','','「'+r.brk.can_do+'」부터 다시 보면 레벨이 올라가요.'+(r.lo<cur*10?' 먼저 알아야 할 앞 학년 내용까지 내려가서 계산했어요.':'')));
  else if(r.priorUnconfirmed)why.append(el('li','',(cur-1)+'학년 내용을 아직 확인하지 않아서 레벨을 보수적으로 계산했어요. '+(cur-1)+'학년도 확인해 보면 더 정확해져요.'));
  else if(r.need>0)why.append(el('li','lv-need','「'+r.brk.can_do+'」 확인 문제에서 학습 점수를 '+r.need+'점 더 쌓으면 레벨 '+r.brkLv+'까지 올라가요.'));
  if(r.todo&&r.lo!==cur*10+9)why.append(el('li','','아직 안 한 항목이 '+r.todo+'개 있어요. 더 확인할수록 범위가 좁아져요.'));
  if(r.maybe)why.append(el('li','',r.M?('‘알아요’만 누른 '+r.maybe+'개는 확인 문제를 맞혀야 레벨에 들어가요.'):('‘알아요’ '+r.maybe+'개는 확인 문제로 확실히 하면 더 정확해져요.')));
  bx.append(why);
  if(r.M){var sl=el('p','lv-stages');sl.textContent='🌱 새싹 '+r.st[0]+' · 🌿 자라는 중 '+r.st[1]+' · 💪 단단해요 '+r.st[2]+' · 🏆 아주 잘해요 '+r.st[3];bx.append(sl,el('p','lv-rule','레벨 끝자리는 학습 점수예요(최대 9점). 하루의 첫 답만 반영해요 — 기본 문제는 +1점, 응용은 +2점, 심화는 +3점, 틀리면 −2점이에요. 그 뒤 같은 날 더 푸는 건 연습이에요. 난이도 높은 문제를 맞힐수록 점수가 빨리 오르니, 꾸준히 다른 날에도 다시 확인해 보는 게 좋아요.'))}
  else bx.append(el('p','lv-rule',SN[subj]+(subj==='science'?'은':'는')+' 아직 항목마다 확인 문제가 1개라, 여러 번 풀어 올리는 단계는 문제를 늘린 뒤 시작해요.'));
  var row=el('div','lv-act');var sb=el('button','lv-share','레벨 카드 저장·공유');sb.type='button';sb.addEventListener('click',function(){shareLv(level(),row)});row.append(sb);
  if(r.hi>=cur*10+8&&cur<6&&items(cur+1).length){var nb=el('button','lv-next',(cur+1)+'학년 레벨 도전 →');nb.type='button';nb.addEventListener('click',function(){pick(cur+1,true)});row.append(nb)}
  bx.append(row,el('p','lv-note','참고용 레벨이에요. AI가 만든 점검 질문 결과로 계산하며 학교 성적이나 공식 평가가 아니에요. 기록은 이 휴대폰에만 저장돼요.'))}

 /* 개념 사다리 1.3판(v0.43, 다섯 과목): 학년이 높은 개념부터 낮은 개념 순서(위→아래), 출발점=가장 기초인 '몰라요', 앞뒤가 안 맞는 답 안내 */
 function ladder(it){var K=subj==='math'?window.URIAI_CONCEPTS:subj==='english'?window.URIAI_CONCEPTS_EN:((window.URIAI_CONCEPTS_BY||{})[subj]||null);if(!K)return null;var own=K.concepts.filter(function(x){return x.checks.indexOf(it.id)>=0});if(!own.length)return null;
  var by={},pre={};K.concepts.forEach(function(x){by[x.id]=x});K.edges.forEach(function(e){(pre[e.to]=pre[e.to]||[]).push(e.from)});
  var seen={},q=[],out=[];own.forEach(function(x){seen[x.id]=1;q.push([x.id,0])});
  while(q.length){var a=q.shift();(pre[a[0]]||[]).forEach(function(f){if(!seen[f]){seen[f]=1;out.push([f,a[1]+1]);q.push([f,a[1]+1])}})}
  out=out.slice(0,5);if(!out.length)return null;
  var gs=function(o){return by[o[0]].grade*10+by[o[0]].semester};out.sort(function(a,b){return gs(b)-gs(a)||a[1]-b[1]});
  var jn=function(s){var w=s.replace(/\([^)]*\)$/,''),c=w.charCodeAt(w.length-1);return s+'」'+((c>=0xAC00&&c<=0xD7A3&&(c-0xAC00)%28)?'은':'는')};
  var anc=function(id){var s={},st=(pre[id]||[]).slice();while(st.length){var z=st.pop();if(s[z])continue;s[z]=1;st=st.concat(pre[z]||[])}return s};
  var d=el('details','ck-ladder');d.append(el('summary','','🪜 개념 사다리 · 어디서부터 막혔는지 찾기'));
  d.append(el('p','ld-how','위에서부터 차례로 물어보세요. 아래로 갈수록 더 앞 학년의 기초 개념이에요. 모르는 것 중 가장 아래(가장 기초)가 설명을 시작할 곳이에요.'));
  var ol=el('ol','ld-list'),res=el('p','ld-res'),warn=el('p','ld-warn');res.setAttribute('aria-live','polite');
  function upd(){var u=out.filter(function(o){return state['L:'+o[0]]==='u'}),k=out.filter(function(o){return state['L:'+o[0]]}).length;
   warn.textContent='';out.forEach(function(o){if(state['L:'+o[0]]!=='k'||warn.textContent)return;var A=anc(o[0]);u.forEach(function(v){if(A[v[0]]&&!warn.textContent)warn.textContent='「'+jn(by[o[0]].name)+' 안다고 했는데 그 앞 단계인 「'+jn(by[v[0]].name)+' 모른다고 했어요. 헷갈렸을 수 있으니 한 번 더 물어봐 주세요.'})});
   if(!k){res.textContent='';return}
   if(!u.length){res.textContent='앞 개념은 알고 있어요. 「'+it.can_do+'」 자체를 차근차근 설명해 주세요.';return}
   var dp=u[u.length-1],x=by[dp[0]];res.textContent='여기부터 설명해 주세요: 「'+x.name+'」 ('+x.grade+'학년'+(x.semester?' '+x.semester+'학기':'')+' 「'+x.unit_key.split(' ').slice(1).join(' ')+'」)'}
  out.forEach(function(o){var x=by[o[0]],li=el('li','ld-item');li.dataset.c=x.id;li.append(el('b','',x.name),el('span','ld-where',' · '+x.grade+'학년'+(x.semester?' '+x.semester+'학기':'')),el('p','ld-ask',x.ask));
   var an=el('p','ld-ans','정답: '+x.answer);an.hidden=true;var ab=el('button','linkbtn ld-ansbtn','정답 보기');ab.type='button';ab.addEventListener('click',function(){an.hidden=!an.hidden;ab.textContent=an.hidden?'정답 보기':'정답 숨기기'});
   var row=el('div','ld-row');[['k','알아요'],['u','몰라요']].forEach(function(b){var bt=el('button','ld-btn ld-'+b[0],b[1]);bt.type='button';bt.setAttribute('aria-pressed',String(state['L:'+x.id]===b[0]));
    bt.addEventListener('click',function(){if(state['L:'+x.id]===b[0])delete state['L:'+x.id];else state['L:'+x.id]=b[0];save(cur);row.querySelectorAll('.ld-btn').forEach(function(z){z.setAttribute('aria-pressed',String(state['L:'+x.id]===z.dataset.v))});upd()});bt.dataset.v=b[0];row.append(bt)});
   li.append(ab,an,row);ol.append(li)});
  d.append(ol,res,warn,el('p','ld-note',K.scope+' · 개념 나누기와 질문은 AI 예시'));upd();return d}

 /* 그림 설명(무엇을·왜) v3.0(2026-11-29): 받아내림/받아올림을 화살표로 "어디서 왔는지" 직접 연결해 보여줌(말풍선 텍스트 대신 그림 자체로). 프레임은 고정, 숫자(top/bottom)만 바꿔 다른 개념에도 재사용 가능 */
 var EV_CW=56,EV_GAP=14; /* 칸 너비·간격 px — 모바일 폭 제한 기준. ev-row CSS와 숫자를 맞춰야 화살표 위치가 맞음 */
 function explainVisual(ex){
  if(!ex||ex.type!=='place-value'||!ex.top||!ex.bottom)return null;
  var top=ex.top.split('').map(Number),bot=ex.bottom.split('').map(Number),n=top.length;
  if(bot.length!==n)return null;
  var LB=n===3?['백의 자리','십의 자리','일의 자리']:n===2?['십의 자리','일의 자리']:top.map(function(_,i){return(n-i)+'째 자리'});
  var OB=['①','②','③','④'];
  var used=top.slice(),lent=new Array(n).fill(false),got=new Array(n).fill(false),res=new Array(n),isAdd=ex.op==='add';
  function lend(p){if(used[p]===0){lend(p-1);used[p]+=10}used[p]-=1;lent[p]=true;got[p+1]=true}
  if(isAdd){var carry=0;for(var i=n-1;i>=0;i--){var s=top[i]+bot[i]+carry;res[i]=s%10;carry=s>=10?1:0;if(carry&&i>0){lent[i]=true;got[i-1]=true}}}
  else{for(var i=n-1;i>=0;i--){if(used[i]<bot[i]){lend(i-1);used[i]+=10;got[i]=true}res[i]=used[i]-bot[i]}}
  var wrap=el('div','ex-visual'),stage=el('div','ev-stage'),row=el('div','ev-row');
  row.style.gridTemplateColumns='repeat('+n+','+EV_CW+'px)';row.style.gap=EV_GAP+'px';
  var bridges=[]; /* 받아내림이 실제로 넘어간 칸 쌍(항상 바로 옆 칸) */
  for(var i=0;i<n;i++){
   var col=el('div','ev-col'),order=n-1-i;
   col.append(el('span','ev-order',OB[order]||String(order+1)));
   col.append(el('div','ev-label',LB[i]));
   var topCell=el('div','ev-top');
   if(isAdd){
    if(got[i])topCell.append(el('span','ev-carry','+1'));
    topCell.append(el('span','ev-digit',String(top[i])));
   }else if(lent[i]&&got[i]){ /* 받았다가 다시 옆으로 빌려준 칸(가운데 자리) */
    topCell.append(el('span','ev-carry','+10'),el('span','ev-orig',String(top[i])),el('span','ev-arrow-sm','→'),el('span','ev-digit',String(used[i])));
   }else if(lent[i]){ /* 옆 자리에 빌려만 준 칸 */
    topCell.append(el('span','ev-orig',String(top[i])),el('span','ev-arrow-sm','→'),el('span','ev-digit',String(used[i])));
   }else if(got[i]){ /* 옆 자리에서 10을 받기만 한 칸(보통 일의 자리) */
    topCell.append(el('span','ev-carry','+10'),el('span','ev-orig',String(top[i])),el('span','ev-arrow-sm','='),el('span','ev-digit',String(used[i])));
   }else{
    topCell.append(el('span','ev-digit',String(top[i])));
   }
   col.append(topCell);
   col.append(el('div','ev-op',(i===0?(isAdd?'+ ':'− '):'')+bot[i]));
   col.append(el('div','ev-line'));
   col.append(el('div','ev-res',String(res[i])));
   row.append(col);
   if(lent[i])bridges.push(isAdd?[i,i-1]:[i,i+1])}
  stage.append(row);
  if(bridges.length){
   var NS='http://www.w3.org/2000/svg',W=n*EV_CW+(n-1)*EV_GAP,svg=document.createElementNS(NS,'svg');
   svg.setAttribute('class','ev-arrows');svg.setAttribute('viewBox','0 0 '+W+' 34');svg.setAttribute('width',W);svg.setAttribute('height',34);
   var defs=document.createElementNS(NS,'defs'),mk=document.createElementNS(NS,'marker');
   mk.setAttribute('id','evAh');mk.setAttribute('markerWidth','8');mk.setAttribute('markerHeight','8');mk.setAttribute('refX','6');mk.setAttribute('refY','3');mk.setAttribute('orient','auto');
   var mp=document.createElementNS(NS,'path');mp.setAttribute('d','M0,0 L6,3 L0,6 Z');mp.setAttribute('fill','#B8691B');mk.append(mp);defs.append(mk);svg.append(defs);
   bridges.forEach(function(pair){var a=pair[0],b=pair[1],x1=a*(EV_CW+EV_GAP)+EV_CW/2,x2=b*(EV_CW+EV_GAP)+EV_CW/2;
    var p=document.createElementNS(NS,'path');p.setAttribute('d','M'+x1+',4 C'+x1+',24 '+x2+',4 '+x2+',22');p.setAttribute('fill','none');p.setAttribute('stroke','#B8691B');p.setAttribute('stroke-width','2');p.setAttribute('marker-end','url(#evAh)');svg.append(p);
    var t=document.createElementNS(NS,'text');t.setAttribute('x',String((x1+x2)/2));t.setAttribute('y','14');t.setAttribute('text-anchor','middle');t.setAttribute('font-size','10');t.setAttribute('font-weight','800');t.setAttribute('fill','#B8691B');t.textContent=isAdd?'1 올림':'10 빌림';svg.append(t)});
   stage.insertBefore(svg,row)}
  wrap.append(stage);
  var ord='일의 자리'+(n>=2?' → 십의 자리':'')+(n>=3?' → 백의 자리':'');
  wrap.append(el('p','ev-order-note','계산 순서: '+ord+' (오른쪽 끝에서부터 왼쪽으로 하나씩)'));
  return wrap}
 /* 곱셈 세로셈 그림 틀 v1.0(2026-11-29): type:"mul-vertical". 한 자리 곱은 바로 그림, 두 자리 곱은 ①일의자리곱 ②십의자리곱(×10) ③더하기(기존 place-value add 재사용) 3단계로 */
 function evGridRow(cls,cols,cw,gap){var r=el('div',cls);r.style.display='grid';r.style.gridTemplateColumns='repeat('+cols+','+cw+'px)';r.style.gap=gap+'px';r.style.justifyContent='center';return r}
 function mulCol(topStr,d){var top=topStr.split('').map(Number),n=top.length,carry=0,out=[],cIn=[];
  for(var i=n-1;i>=0;i--){cIn[i]=carry;var p=top[i]*d+carry;out[i]=p%10;carry=Math.floor(p/10)}
  var lead=[];while(carry>0){lead.unshift(carry%10);carry=Math.floor(carry/10)}
  return{digits:lead.concat(out),carryIn:cIn}}
 function renderMulSingle(topStr,d,label){
  var top=topStr.split('').map(Number),n=top.length,r=mulCol(topStr,d),cols=Math.max(n,r.digits.length);
  var LB=n===2?['십의 자리','일의 자리']:n===3?['백의 자리','십의 자리','일의 자리']:top.map(function(_,i){return(n-i)+'째 자리'});
  var wrap=el('div','ex-visual');if(label)wrap.append(el('div','ev-stage-label',label));
  var stage=el('div','ev-stage'),row=evGridRow('ev-row',cols,EV_CW,EV_GAP),off=cols-n;
  for(var i=0;i<n;i++){
   var col=el('div','ev-col');col.style.gridColumn=(off+i+1)+' / span 1';
   col.append(el('div','ev-label',LB[i]));
   var topCell=el('div','ev-top');
   if(r.carryIn[i]>0)topCell.append(el('span','ev-carry','+'+r.carryIn[i]));
   topCell.append(el('span','ev-digit',String(top[i])));
   col.append(topCell);
   col.append(el('div','ev-op',i===n-1?('× '+d):''));
   col.append(el('div','ev-line'));
   row.append(col)}
  stage.append(row);
  var resRow=evGridRow('ev-mulres',cols,EV_CW,EV_GAP),roff=cols-r.digits.length;
  r.digits.forEach(function(dig,i){var c=el('div','ev-res',String(dig));c.style.gridColumn=(roff+i+1)+' / span 1';resRow.append(c)});
  stage.append(resRow);wrap.append(stage);
  return{el:wrap,result:r.digits.join('')}}
 /* 두 자리 이상 곱하기: 실제 교과서 세로셈처럼 한 그리드 안에 숫자판을 쌓음(자리 어긋남 방지). 둘째 줄(십의 자리 곱)은 끝에 0을 쓰지 않고 한 칸 왼쪽으로 밀어 쓰고 일의 자리는 비워 둠 */
 function evDigitRow(cls,cols,digits,shift,carryIn){
  var off=cols-digits.length-(shift||0),row=evGridRow('ev-row '+cls,cols,EV_CW,EV_GAP);
  digits.forEach(function(dig,i){var cell=el('div','ev-mcell');
   if(carryIn&&carryIn[i]>0)cell.append(el('div','ev-mcarry','+'+carryIn[i]));
   cell.append(el('div','ev-mdigit',String(dig)));
   cell.style.gridColumn=(off+i+1)+' / span 1';row.append(cell)});
  return row}
 function renderMulLong(top,botStr){
  var botDigits=botStr.split('').map(Number),botLen=botDigits.length,topLen=top.length,partials=[];
  for(var k=0;k<botLen;k++){var d=botDigits[botLen-1-k],r=mulCol(top,d);partials.push({digits:r.digits,carryIn:r.carryIn,shift:k})}
  var total=0;partials.forEach(function(p){total+=parseInt(p.digits.join(''),10)*Math.pow(10,p.shift)});
  var totalStr=String(total),cols=Math.max(topLen,totalStr.length);
  var LB=cols===3?['백','십','일']:cols===2?['십','일']:(function(){var a=[];for(var i=0;i<cols;i++)a.push((cols-i)+'째');return a})();
  var wrap=el('div','ex-visual'),stage=el('div','ev-stage');
  var lblRow=evGridRow('ev-row',cols,EV_CW,EV_GAP);
  LB.forEach(function(t,i){var c=el('div','ev-label',t+'의 자리');c.style.gridColumn=(i+1)+' / span 1';lblRow.append(c)});
  stage.append(lblRow);
  stage.append(evDigitRow('ev-topnum',cols,top.split('').map(Number),0,null));
  stage.append(el('div','ev-multsign','× '+botStr));
  stage.append(el('div','ev-linefull'));
  partials.forEach(function(p){stage.append(evDigitRow('ev-partial',cols,p.digits,p.shift,p.carryIn))});
  if(partials.length>1)stage.append(el('div','ev-linefull'));
  stage.append(evDigitRow('ev-sumrow',cols,totalStr.split('').map(Number),0,null));
  wrap.append(stage);
  return{el:wrap,result:totalStr}}
 function explainVisualMul(ex){
  if(!ex||ex.type!=='mul-vertical'||!ex.top||!ex.bottom)return null;
  var top=ex.top,bot=ex.bottom,wrap=el('div','ex-mulwrap');
  if(bot.length===1){
   var s=renderMulSingle(top,Number(bot));wrap.append(s.el);
   wrap.append(el('p','ev-order-note','일의 자리부터 한 자리씩 곱하고, 결과가 10이 넘으면 바로 왼쪽 자리로 올려서 더해요.'));
   return wrap}
  if(bot.length>=2){
   var L=renderMulLong(top,bot);wrap.append(L.el);
   wrap.append(el('p','ev-order-note','아래 둘째 줄(십의 자리를 곱한 값)은 한 칸 왼쪽으로 밀어 쓰고 일의 자리는 비워 둬요 — 그 값이 실제로는 10배이기 때문이에요.'));
   return wrap}
  return null}
 function explainBlock(it){var ex=it.explain;if(!ex)return null;
  var d=el('details','ck-explain');d.append(el('summary','','🖼️ 그림으로 더 설명 보기'));
  var vis=explainVisual(ex)||explainVisualMul(ex);if(vis)d.append(vis);
  var body=el('div','ex-body');
  var w1=el('p','');w1.append(el('b','','무엇을 배우나요 · '),document.createTextNode(ex.what));
  var w2=el('p','');w2.append(el('b','','왜 배우나요 · '),document.createTextNode(ex.why));
  body.append(w1,w2);
  d.append(body,el('p','ex-note','그림 설명은 더 가르쳐 보고 싶을 때만 펼쳐 보면 돼요. AI 예시입니다.'));
  return d}
 function sayBtn(s){if(subj!=='english'||!('speechSynthesis' in window)||typeof SpeechSynthesisUtterance==='undefined')return null;var m=s.match(/“[^”]*[A-Za-z][^”]*”/g);if(!m)return null;
  var txt=m.map(function(x){return x.slice(1,-1).replace(/\(\s*_+\s*\)/g,' blank ').replace(/\s_\s/g,' blank ')}).join('. ');
  var b=el('button','linkbtn ck-say','🔊 영어 문장 들려주기');b.type='button';b.setAttribute('aria-label','영어 문장 소리로 들려주기: '+txt);
  b.addEventListener('click',function(){try{speechSynthesis.cancel();var u=new SpeechSynthesisUtterance(txt);u.lang='en-US';u.rate=0.85;speechSynthesis.speak(u)}catch(e){}});return b}
 window.addEventListener('hashchange',function(){if(/^#ck-/.test(location.hash)){expand();var t=document.getElementById(location.hash.slice(1));if(t)t.scrollIntoView()}});
 var DD={},D=null,QZ={},QO={},subj='math',cur=0,state={};var SN={math:'수학',korean:'국어',english:'영어',science:'과학',social:'사회'};var EN={math:'는',korean:'는',english:'는',science:'은',social:'는'};
 var subjConfirmed=!!(Q0.get('subject')); /* 과목 확정 여부(2026-11-30, 40 디자인방 의견): 과목을 아직 스스로 고르지 않은 첫 방문자가 학년만 눌러도 과목 선택 단계를 건너뛰고 바로 결과로 넘어가지 않도록, 과목을 직접 고르거나(subj-pick 클릭) 공유 링크(?subject=)로 들어온 경우에만 결과까지 스크롤한다 */
 if(!subjConfirmed)try{for(var _i=0;_i<localStorage.length;_i++){if((localStorage.key(_i)||'').indexOf('uriai-check-')===0){subjConfirmed=true;break}}}catch(e){} /* 기록이 이미 있는 재방문자는 과목을 다시 확인시키지 않고 바로 결과로 이동(40 의견 "이미 선택한 재방문자는 바로 이동") */
 function selUpd(){if(!selbar)return;if(cur){selbar.hidden=false;selbar.textContent=cur+'학년 · '+SN[subj]+' 확인 중 (위로 가면 다른 학년·과목으로 바꿀 수 있어요)'}else selbar.hidden=true} /* 홈 화면 선택 상태 고정 막대(2026-11-30): 아래로 스크롤해도 지금 고른 학년·과목을 볼 수 있게 */
 var LV=[['good','알아요','✅'],['unsure','헷갈려요','🤔'],['no','아직 몰라요','❗']];
 function el(t,c,x){var n=document.createElement(t);if(c)n.className=c;if(x!==undefined)n.textContent=String(x);return n}
 function key(g){return 'uriai-check-'+(subj==='math'?'':subj+'-')+g}
 function load(g){try{return JSON.parse(localStorage.getItem(key(g))||'{}')||{}}catch(e){return{}}}
 function save(g){try{localStorage.setItem(key(g),JSON.stringify(state))}catch(e){}}
 function J(u){return fetch(u,{cache:'no-cache'}).then(function(r){if(!r.ok)throw Error(u);return r.json()})}
 function items(g){return D.items.filter(function(x){return x.grade===g})}
 function band(g){return g<=2?'1~2':g<=4?'3~4':'5~6'}
 function card(it,n){
  var c=el('article','ck');c.id='ck-'+it.id;c.dataset.id=it.id;
  var top=el('div','ck-top');top.append(el('span','ck-n',n),el('span','ck-tag',it.tag||(it.semester+'학기 · '+it.unit)));c.append(top);
  c.append(el('h3','ck-can',it.can_do));
  var q=el('div','ck-q');q.append(el('b','','아이에게 물어보세요'),el('p','',it.question));
  var AL=D.labels.answer||'정답';var IL=window.URIAI_ILL||{};var BL=AL+(IL[it.id]?'·그림':'');var ab=el('button','ck-ans-btn',BL+' 보기');ab.type='button';ab.setAttribute('aria-expanded','false');
  var box=el('div','ck-more');box.hidden=true;box.id='more-'+it.id;ab.setAttribute('aria-controls',box.id);
  if(IL[it.id]){var fg=el('figure','ck-fig');fg.innerHTML=IL[it.id];fg.append(el('figcaption','','그림을 보여 주며 물어봐도 좋아요'));box.append(fg)}
  var ans=el('p','ck-ans',AL+': '+it.answer);box.append(ans);
  ab.addEventListener('click',function(){box.hidden=!box.hidden;ab.setAttribute('aria-expanded',String(!box.hidden));ab.textContent=BL+(box.hidden?' 보기':' 숨기기')});
  q.append(ab,box);c.append(q);
  var btns=el('div','ck-lv');btns.setAttribute('role','group');btns.setAttribute('aria-label','아이가 어땠나요?');
  LV.forEach(function(l){var b=el('button','lv lv-'+l[0]);b.type='button';b.dataset.lv=l[0];b.append(el('span','',l[2]+' '),document.createTextNode(l[1]));b.setAttribute('aria-pressed',String(state[it.id]===l[0]));
   b.addEventListener('click',function(){state[it.id]=state[it.id]===l[0]?undefined:l[0];if(!state[it.id])delete state[it.id];delete state['q:'+it.id];save(cur);paint(c,it);summary()});btns.append(b)});
  c.append(btns);
  var qb=el('div','ck-quiz');qb.hidden=true;c.append(qb);
  var help=el('div','ck-help');help.hidden=true;
  var p=it.prereq;var hp=el('p','');hp.append(el('b','','막혔다면 · '),el('span','ck-ai','AI 추천'),document.createTextNode(' '),document.createTextNode(p.label?(p.grade+'학년 「'+p.label+'」부터 확인해요. '+p.tip):p.same_unit?('「'+p.unit+'」 단원 설명을 함께 보며 확인해요. '+p.tip):(p.grade+'학년 '+p.semester+'학기 「'+p.unit+'」부터 확인해요. '+p.tip)));help.append(hp);
  var hm=el('p','');hm.append(el('b','','집에서 5분 · '),document.createTextNode(it.home));help.append(hm);
  var lk=el('a','more',p.link_text||('「'+p.unit+'」 단원 설명 보기 →'));lk.href=p.href||('./curriculum.html?grade='+p.grade+'&subject='+subj+(p.unit?'&unit='+encodeURIComponent(p.unit):''));help.append(lk);
  var lad=ladder(it);if(lad)help.append(lad);
  var ex=explainBlock(it);if(ex)help.append(ex);
  if(subj==='math'||subj==='science'){var ck=el('a','more cg-link','🌳 이 단원 앞에 알아야 할 것 모두 보기 →');ck.href='./concept-'+subj+'.html?k='+encodeURIComponent(it.grade+'-'+it.semester+' '+it.unit);help.append(ck)}
  c.append(help);
  var std=el('details','ck-std');std.append(el('summary','','근거: 교육부 '+band(it.grade)+'학년군 성취기준 '+it.standards.length+'개'));var ul=el('ul');it.standards.forEach(function(s){var li=el('li');li.append(el('b','',s.code+' '),document.createTextNode(s.text));ul.append(li)});std.append(ul);c.append(std);
  var er=el('a','ck-err','이 문항 오류 알리기');er.href='mailto:uriailevel@gmail.com?subject='+encodeURIComponent('[오류 알림] '+it.id+' '+it.can_do)+'&body='+encodeURIComponent('문항: '+it.id+' ('+(it.tag||(it.grade+'학년 '+it.semester+'학기 · '+it.unit))+')\n질문: '+it.question+'\n\n어떤 점이 틀렸거나 어색한지 적어 주세요:\n');c.append(er);
  paint(c,it);return c}
 function paint(c,it){var v=state[it.id];var sd=c.querySelector('.ck-stage'),sg=(REP()&&v==='good')?stage(cnt(it.id)):null;if(sg){if(!sd){sd=el('span','ck-stage');c.querySelector('.ck-top').append(sd)}sd.textContent=sg[0]+' '+sg[1];sd.className='ck-stage '+sg[2]}else if(sd)sd.remove();[].forEach.call(c.querySelectorAll('.lv'),function(b){b.setAttribute('aria-pressed',String(b.dataset.lv===v))});c.dataset.lv=v||'';c.querySelector('.ck-help').hidden=!(v==='unsure'||v==='no');quiz(c,it)}
 function order(id,n){if(!QO[id]){var a=[];for(var i=0;i<n;i++)a.push(i);for(var j=n-1;j>0;j--){var k=Math.floor(Math.random()*(j+1));var t=a[j];a[j]=a[k];a[k]=t}QO[id]=a}return QO[id]}
 function quiz(c,it){
  var box=c.querySelector('.ck-quiz'),qz=qv(it.id),v=state[it.id],qs=state['q:'+it.id];
  box.replaceChildren();
  if(!qz&&v==='good'){box.hidden=false;box.dataset.qs='none';var nq=el('p','ck-qnone','이 항목은 아직 확인 문제가 없어요. 위 질문을 아이에게 직접 물어보고 말로 설명하게 해 주세요.');nq.setAttribute('role','status');box.append(nq);return}
  if(!qz||(v!=='good'&&!qs)){box.hidden=true;return}
  box.hidden=false;box.dataset.qs=qs||'open';
  var UL=(QZ.labels&&QZ.labels.unsure)||'잘 모르겠어요';
  if(qs==='ok'){var tc=curTier(it.id),tierd=isTiered(it.id);
   var p=el('p','ck-qok',(tierd?'✔ ['+TLB[tc]+'] ':'✔ ')+'확인 문제로 확인했어요');p.setAttribute('role','status');box.append(p);
   if(REP()&&hasRep(it.id)&&tc==='basic'){var cc=cnt(it.id),sg=stage(cc),ns=nextStage(cc);box.append(el('p','ck-cnt','학습 점수 '+cc+'점'+(sg?' · '+sg[0]+' '+sg[1]:'')+(ns?' · '+ns[0]+'점이면 '+ns[1]:'')));
    if(practice(it.id))box.append(el('p','ck-today','오늘 기록은 반영했어요. 다른 날 또 맞히면 학습 점수가 올라가요(난이도에 따라 +1~+3점, 틀리면 −2점). 오늘 더 푸는 건 연습이라 맞든 틀리든 기록이 그대로예요.'));
    var ag=el('button','linkbtn ck-again','새 문제로 또 풀기');ag.type='button';ag.addEventListener('click',function(){state['c:'+it.id]=cnt(it.id);state['n:'+it.id]=(state['n:'+it.id]||0)+1;delete state['q:'+it.id];delete QO[it.id];save(cur);paint(c,it);summary()});box.append(ag)}
   var nt=nextTier(it.id,tc);
   if(nt){var nb=el('button','linkbtn ck-tiernext','한 단계 더! '+TLB[nt]+' 문제 풀어볼까요? (안 풀어도 돼요)');nb.type='button';nb.addEventListener('click',function(){state['tier:'+it.id]=nt;delete state['q:'+it.id];delete state['n:'+it.id];delete QO[it.id];save(cur);paint(c,it);summary()});box.append(nb)}
   else if(tierd&&tc!=='basic'){box.append(el('p','ck-tierdone','🎉 기본·'+(TIERS.filter(function(x){return!!tierData(it.id)[x]}).map(function(x){return TLB[x]}).join('·'))+' 모두 확인했어요!'))}
   return}
  if(qs==='skip'){var rb=el('button','linkbtn ck-qretry','확인 문제로 한 번 확인해 볼까요?');rb.type='button';rb.addEventListener('click',function(){delete state['q:'+it.id];save(cur);paint(c,it);summary()});box.append(rb);return}
  if(qs==='pwrong'){var pm=el('div','ck-qres ck-qprac');pm.setAttribute('role','status');pm.append(el('b','','연습 문제를 틀렸어요. 괜찮아요!'),el('p','','정답은 「'+qz.correct+'」이에요. 오늘 기록은 이미 반영해서, 연습은 맞든 틀리든 기록이 그대로예요.'),el('p','ck-qhint','힌트 · '+qz.hint));
   var pr2=el('button','linkbtn ck-again','새 문제로 또 풀기');pr2.type='button';pr2.addEventListener('click',function(){state['n:'+it.id]=(state['n:'+it.id]||0)+1;delete state['q:'+it.id];delete QO[it.id];save(cur);paint(c,it);summary()});box.append(pm,pr2);return}
  if(qs==='wrong'||qs==='idk'){
   var m=el('div','ck-qres');m.setAttribute('role','status');
   m.append(el('b','',qs==='wrong'?'아쉬워요. 확인 문제를 틀렸어요.':'확인 문제를 잘 모르겠다고 했어요.'),el('p','','정답은 「'+qz.correct+'」이에요. 이 항목을 '+(qs==='wrong'?'‘헷갈려요’':'‘아직 몰라요’')+'로 바꿨어요. 한 번 더 확인해 봐요.'),el('p','ck-qhint','힌트 · '+qz.hint));
   var rt=el('button','linkbtn ck-qretry','다시 풀어 보기');rt.type='button';rt.addEventListener('click',function(){if(REP())state['n:'+it.id]=(state['n:'+it.id]||0)+1;delete state['q:'+it.id];state[it.id]='good';delete QO[it.id];save(cur);paint(c,it);summary()});
   box.append(m,rt);return}
  var qt0=curTier(it.id),qlb=isTiered(it.id)?'['+TLB[qt0]+'] 확인 문제':'확인 문제';
  box.append(el('b','ck-qt',qlb+' · 아이가 직접 풀어 보게 해 주세요'),el('p','ck-qs',qz.stem));var sy=sayBtn(qz.stem);if(sy)box.append(sy);
  var opts=[qz.correct].concat(qz.wrong);var ord=order(it.id,opts.length);
  var g=el('div','ck-qopts');g.setAttribute('role','group');g.setAttribute('aria-label','보기');
  ord.forEach(function(i){var b=el('button','qo',opts[i]);b.type='button';b.dataset.ok=i===0?'1':'0';b.addEventListener('click',function(){
    if(i===0){rec(it.id,1);state['q:'+it.id]='ok'}else if(rec(it.id,0)){state['q:'+it.id]='wrong';state[it.id]='unsure'}else state['q:'+it.id]='pwrong'
    save(cur);paint(c,it);summary()});g.append(b)});
  var ib=el('button','qo qo-idk',UL);ib.type='button';ib.dataset.ok='idk';ib.addEventListener('click',function(){if(rec(it.id,0)){state['q:'+it.id]='idk';state[it.id]='no'}else state['q:'+it.id]='pwrong';save(cur);paint(c,it);summary()});g.append(ib);
  var sk=el('button','linkbtn ck-qskip','건너뛰기');sk.type='button';sk.addEventListener('click',function(){state['q:'+it.id]='skip';save(cur);paint(c,it);summary()});
  box.append(g,sk,el('small','ck-qai',(QZ.labels&&QZ.labels.ai)||'AI가 만든 예시 문제입니다.'))}

 function summary(){
  updLevel();
  var L=items(cur),done=L.filter(function(x){return state[x.id]}),good=L.filter(function(x){return state[x.id]==='good'}),need=L.filter(function(x){return state[x.id]==='unsure'||state[x.id]==='no'});
  sum.replaceChildren();sum.hidden=false;
  var bar=el('div','sbar');var i=el('i');i.style.width=Math.round(done.length/L.length*100)+'%';bar.append(i);
  var h3=el('h3','',cur+'학년 '+SN[subj]+' 확인 '+done.length+' / '+L.length);var lr=level();if(lr){var lc=el('a','lvchip',lvText(lr));lc.href='#level-box';h3.append(lc)}sum.append(h3,bar);
  if(!done.length){sum.append(el('p','','아래 항목마다 아이에게 질문해 보고 “알아요 · 헷갈려요 · 아직 몰라요”를 눌러 주세요.'));return}
  var vok=L.filter(function(x){return state['q:'+x.id]==='ok'}).length;var p=el('p','');p.textContent='알아요 '+good.length+'개'+(vok?'(확인 문제로 확인 '+vok+'개)':'')+' · 다시 볼 것 '+need.length+'개';sum.append(p);
  if(subj==='math'&&cur==3){var dl=el('a','diag-link');dl.href='./diag-math-3.html';dl.style.cssText='display:block;margin:10px 0;padding:12px 14px;border-radius:12px;background:#1d6fd8;color:#fff;font-weight:700;text-decoration:none;text-align:center';dl.textContent='📊 진단 보고서 보기 (정밀 진단 · 심화 도전) →';sum.append(dl)}
  if(need.length){var ul=el('ul','need');need.forEach(function(x){var li=el('li');var a=el('a','',x.can_do);a.href='#ck-'+x.id;li.append(a,el('small','',x.prereq.same_unit?' → 「'+x.prereq.unit+'」 단원 설명':' → '+x.prereq.grade+'학년 「'+(x.prereq.label||x.prereq.unit)+'」부터'));ul.append(li)});sum.append(el('b','','먼저 다시 볼 것'),ul)}
  else if(done.length===L.length){var cheerWrap=el('div','csum-cheer');var cheerImg=document.createElement('img');cheerImg.className='csum-mascot';cheerImg.src='./assets/img/mascot/mascot_cheer_v1.webp';cheerImg.alt='';cheerImg.width=56;cheerImg.height=56;cheerImg.loading='lazy';var okP=el('p','ok','모두 잘하고 있어요! '+(cur<6?(cur+1)+'학년 항목도 미리 확인해 볼까요?':'초등 '+SN[subj]+' 핵심을 잘 마무리했어요.'));cheerWrap.append(cheerImg,okP);sum.append(cheerWrap);if(cur<6){var nb=el('button','obtn',(cur+1)+'학년 미리 보기');nb.type='button';nb.addEventListener('click',function(){pick(cur+1,true)});sum.append(nb)}}
  var rs=el('button','linkbtn','이 학년 확인 기록 지우기');rs.type='button';rs.addEventListener('click',function(){state={};save(cur);render()});sum.append(rs);
 }
 function render(){var L=items(cur);if(!L.length){head.replaceChildren(el('h2','',cur+'학년 '+SN[subj]),el('p','lead',SN[subj]+EN[subj]+' 학교에서 '+(D.grades?D.grades[0]:3)+'학년부터 배워요. 위에서 다른 학년이나 과목을 골라 주세요.'));list.replaceChildren();sum.hidden=true;return}
  var bs=el('p','ck-basis',subj==='english'?('영어 성취기준은 '+band(cur)+'학년군(2년 묶음)으로만 정해져 있어요. 학년별로 나눈 것은 AI가 정한 예시예요.'):('학기·단원은 경기도교육청 성취기준·단원 연결표 기준이라 학교·교과서마다 다를 수 있어요. 교육부 성취기준은 '+band(cur)+'학년군(2년 묶음)으로 정해져 있어요.'));
  head.replaceChildren(el('h2','',cur+'학년 '+SN[subj]+', 이것만은 할 수 있어야 해요'),bs,el('p','lead','항목 '+L.length+'개 · 질문은 아이에게 말로 물어보면 돼요. 시험이 아니라 대화로 확인하는 거예요.'+(D.labels.answer_note?' '+D.labels.answer_note:'')));
  var hs=(location.hash||'').replace('#ck-',''),hi=-1;L.forEach(function(x,i){if(x.id===hs)hi=i});
  var short=L.length>LIM+1&&!allOn()&&hi<LIM&&!L.some(function(x,i){return i>=LIM&&state[x.id]});
  list.replaceChildren.apply(list,L.map(function(it,i){var c=card(it,i+1);if(i>=LIM)c.classList.add('ck-later');return c}));list.classList.toggle('ck-short',short);
  var fb=el('div','ck-filter');fb.setAttribute('role','group');fb.setAttribute('aria-label','보기 거르기');var fe=el('p','ck-fempty','해당하는 항목이 없어요.');fe.hidden=true;fe.setAttribute('role','status');
  [['all','전체'],['todo','아직 안 한 것'],['again','다시 볼 것']].forEach(function(f,fi){var b=el('button','',f[1]);b.type='button';b.dataset.f=f[0];b.setAttribute('aria-pressed',String(fi===0));
   b.addEventListener('click',function(){if(f[0]!=='all')expand();[].forEach.call(fb.querySelectorAll('button'),function(x){x.setAttribute('aria-pressed',String(x===b))});var n=0;
    [].forEach.call(list.querySelectorAll('.ck'),function(c){var v=c.dataset.lv||'';var show=f[0]==='all'||(f[0]==='todo'&&!v)||(f[0]==='again'&&(v==='unsure'||v==='no'));c.hidden=!show;if(show)n++});fe.hidden=n>0;
    try{head.scrollIntoView({block:'nearest'})}catch(e){}});fb.append(b)});
  list.insertBefore(fe,list.firstChild);head.append(fb);
  var end=el('nav','ck-end');end.setAttribute('aria-label','다음에 볼 것');var gl=el('a','more guide-link','📘 '+cur+'학년 1년 학습 안내 글 읽기 →');gl.href='./guide-'+cur+'.html';end.append(gl);
  if(cur<6&&items(cur+1).length){var nb=el('button','linkbtn next-grade','➡️ '+(cur+1)+'학년 '+SN[subj]+' 미리 보기 →');nb.type='button';nb.addEventListener('click',function(){pick(cur+1,true)});end.append(nb)}
  var fd=el('a','more','🔎 교재에 나온 내용으로 학년 찾기 →');fd.href='./find.html';end.append(fd);
  if(short){var mb=el('button','ck-more','나머지 '+(L.length-LIM)+'개 더 보기 · 모두 '+L.length+'개');mb.type='button';mb.id='ck-more';mb.addEventListener('click',function(){expand();var nx=list.querySelectorAll('.ck')[LIM];var bt=nx&&nx.querySelector('button');if(bt){try{bt.focus({preventScroll:true})}catch(e){}}});list.append(mb)}
  var lb=el('section','level-box');lb.id='level-box';lb.setAttribute('aria-live','polite');list.append(lb);
  list.append(end);summary()}
 function counts(){[].forEach.call(gbox.querySelectorAll('button'),function(b){var s=b.querySelector('small'),n=items(Number(b.dataset.grade)).length;if(s)s.textContent=n?n+'개 확인':(D.grades?D.grades[0]:3)+'학년부터';b.classList.toggle('none',!n)})}
 function setSubj(s,keep,userPicked){if(!DD[s])return;subj=s;D=DD[s];[].forEach.call(sbox.querySelectorAll('button'),function(b){b.setAttribute('aria-pressed',String(b.dataset.subject===s))});counts();
  var t=document.getElementById('hero-subj');if(t)t.textContent=SN[s];
  if(userPicked)subjConfirmed=true;
  if(cur&&keep)pick(cur,true);else{try{history.replaceState(null,'',s==='math'?location.pathname:'?subject='+s)}catch(e){}}selUpd()}
 function pick(g,scroll){cur=g;state=load(g);[].forEach.call(gbox.querySelectorAll('button'),function(b){b.setAttribute('aria-pressed',String(Number(b.dataset.grade)===g))});
  try{history.replaceState(null,'',(subj==='math'?'?':'?subject='+subj+'&')+'grade='+g)}catch(e){}render();
  if(scroll){var goal=subjConfirmed?head:sbox;try{goal.scrollIntoView({behavior:'smooth',block:'start'})}catch(e){goal.scrollIntoView()}}
  selUpd()}
 Promise.all([J('./data/math_checks_v1.1.json'),J('./data/korean_checks_v1.0.json'),J('./data/english_checks_v1.0.json'),J('./data/science_checks_v1.1.json'),J('./data/social_checks_v1.0.json'),J('./data/quiz_v0.8.json').catch(function(){return{items:{}}})]).then(function(r){DD={math:r[0],korean:r[1],english:r[2],science:r[3],social:r[4]};QZ=Object.assign({labels:r[5].labels||{}},r[5].items||{});
  [].forEach.call(gbox.querySelectorAll('button'),function(b){b.addEventListener('click',function(){pick(Number(b.dataset.grade),true)})});
  [].forEach.call(sbox.querySelectorAll('button'),function(b){b.addEventListener('click',function(){setSubj(b.dataset.subject,true,true)})});
  var qs=Q0.get('subject');setSubj(qs==='korean'||qs==='english'||qs==='science'||qs==='social'?qs:'math',false);
  var g=Number(Q0.get('grade'));if(Number.isInteger(g)&&g>=1&&g<=6)pick(g,false);
  window.uriaiCheck={pick:pick,subject:setSubj};
 }).catch(function(){var p=el('p','err','점검 항목을 불러오지 못했습니다. 잠시 후 새로고침해 주세요.');p.setAttribute('role','alert');list.replaceChildren(p)});
})();
