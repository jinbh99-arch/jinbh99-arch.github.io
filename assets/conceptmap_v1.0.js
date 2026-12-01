/* 우리아이레벨테스트 개념 연결 지도 v1.0 (2026-12-01) — 5과목 공용.
   중심 단원을 가운데 두고, 먼저 알아야 할 단원은 위에, 다음에 배우는 단원은 아래에
   화살표로 이어 보여준다. 카드를 누르면 "왜 이어지는지" 설명이 그 자리에서 펼쳐지고,
   "이 단원 보기"를 누르면 그 단원을 새 중심으로 다시 그린다.
   기존 concept_v0.22.js 계열(나무 모양 들여쓰기 목록)을 대체. 데이터 포맷은 그대로 재사용. */
(function(){'use strict';
var pick=document.getElementById('cg-pick'),tree=document.getElementById('cg-tree'),nx=document.getElementById('cg-next');
if(!tree)return;
var SRC=tree.dataset.src,ROOT_FB=tree.dataset.rootFallback||'',LEAF_FB=tree.dataset.leafFallback||'';
var N={},PRE={},NEXT={},TH={},THB={};
function el(t,c,x){var n=document.createElement(t);if(c)n.className=c;if(x!==undefined)n.textContent=String(x);return n}
function band(g){return g<=2?'b12':g<=4?'b34':'b56'}
function glabel(n){return n.band?n.band:(n.grade+'학년 '+n.semester+'학기')}
function unitLine(n){return n.domains&&n.domains[0]&&!n.band?n.domains[0]+' · '+n.unit:n.unit}

function fullLabel(n){return glabel(n)+' '+unitLine(n)}

function card(n,kind,why,noPrereq,centerNode){
 var b=el('button','cmap-card '+band(n.grade)+' cmap-'+kind);b.type='button';b.dataset.id=n.id;
 b.setAttribute('aria-expanded','false');
 b.append(el('span','cg-g',glabel(n)),el('b','',unitLine(n)));
 var detail=el('div','cmap-why');detail.hidden=true;
 if(kind==='center'){
  if(noPrereq&&LEAF_FB)detail.append(el('p','',LEAF_FB));
  if(n.ai_what)detail.append(el('p','',n.ai_what));
  else if(!noPrereq)detail.append(el('p','',ROOT_FB||'이 단원 자체를 설명해 주세요.'));
 }else{
  var flow=kind==='pre'?(fullLabel(n)+' → '+fullLabel(centerNode)):(fullLabel(centerNode)+' → '+fullLabel(n));
  detail.append(el('p','cmap-flow',flow));
  detail.append(el('p','cmap-reason','왜 이어지나요? '+why));
  var go=el('button','linkbtn cmap-go','➜ 이 단원 중심으로 보기');go.type='button';
  go.addEventListener('click',function(ev){ev.stopPropagation();pick.value=n.id;show(n.id);window.scrollTo(0,0)});detail.append(go)
 }
 b.addEventListener('click',function(){var open=!detail.hidden;detail.hidden=open;b.setAttribute('aria-expanded',String(!open))});
 var wrap=el('div','cmap-cardwrap');wrap.append(b,detail);return wrap}

function row(list,kind,getNode,getWhy,centerNode){
 var r=el('div','cmap-row cmap-row-'+kind);
 list.forEach(function(e){r.append(card(getNode(e),kind,getWhy(e),false,centerNode))});
 return r}

function chips(h,L,f){if(!L.length)return;var h2=el('h2','',h);nx.append(h2);var c=el('div','cg-chips');
 L.forEach(function(e){var t=N[f(e)];var b=el('button','',glabel(t)+' '+t.unit);b.type='button';b.title=e.why||'';
  b.addEventListener('click',function(){pick.value=t.id;show(t.id);window.scrollTo(0,0)});c.append(b)});nx.append(c)}

function show(id){
 var n=N[id];if(!n)return;
 var map=el('div','cmap');
 var pres=PRE[id]||[],nexts=NEXT[id]||[];
 if(pres.length){map.append(row(pres,'pre',function(e){return N[e.from]},function(e){return e.why},n));
  map.append(el('div','cmap-arrow','↓'))}
 var centerWrap=card(n,'center',null,!pres.length);centerWrap.querySelector('.cmap-card').classList.add('cmap-root');
 map.append(centerWrap);
 if(nexts.length){map.append(el('div','cmap-arrow','↓'));
  map.append(row(nexts,'next',function(e){return N[e.to]},function(e){return e.why},n))}
 tree.replaceChildren(map);
 nx.replaceChildren();chips('같은 주제의 앞 단원',THB[id]||[],function(e){return e.from});chips('같은 주제로 이어지는 다음 단원',TH[id]||[],function(e){return e.to});
 try{history.replaceState(null,'','?u='+id)}catch(e){}}
window.__cmapShow=show;

fetch(SRC).then(function(r){return r.json()}).then(function(d){
 d.nodes.forEach(function(n){N[n.id]=n;var o=el('option','',glabel(n)+' · '+n.unit);o.value=n.id;pick.append(o)});
 d.edges.forEach(function(e){if(!e.type||e.type==='pre'){(PRE[e.to]=PRE[e.to]||[]).push(e);(NEXT[e.from]=NEXT[e.from]||[]).push(e)}else{(TH[e.from]=TH[e.from]||[]).push(e);(THB[e.to]=THB[e.to]||[]).push(e)}});
 document.querySelector('.cg-note').textContent=d.note;pick.addEventListener('change',function(){show(pick.value)});
 var qs=new URLSearchParams(location.search),q=qs.get('u'),k=qs.get('k');var byk=d.nodes.filter(function(n){return n.key===k})[0];if(byk)q=byk.id;
 var defId=tree.dataset.default;var start=N[q]?q:(N[defId]?defId:d.nodes[0].id);pick.value=start;show(start);
 if((k&&!byk)||(qs.get('u')&&!N[qs.get('u')])){var mm=el('p','cg-miss','찾는 단원이 목록에 없어 예시 단원을 보여 드려요. 위에서 단원을 골라 주세요.');mm.setAttribute('role','status');tree.prepend(mm)}
})})();
