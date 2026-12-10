/* 우리아이레벨테스트 개념 연결 지도 v1.2 (2026-12-10: 카드 제목을 단원 이름으로, 예시는 작게. 단원을 그리면 cmap:show 이벤트) · v1.1 (2026-12-01) — 5과목 공용.
   중심 단원을 가운데 두고, 먼저 알아야 할 단원은 위에, 다음에 배우는 단원은 아래에
   실제 선(SVG)으로 이어 보여준다(게임 테크트리처럼 박스를 선이 연결). 카드를 누르면
   "왜 이어지는지" 설명이 그 자리에서 펼쳐지고, "이 단원 보기"를 누르면 그 단원을
   새 중심으로 다시 그린다. 데이터 포맷은 v1.0과 동일. */
(function(){'use strict';
var pick=document.getElementById('cg-pick'),tree=document.getElementById('cg-tree'),nx=document.getElementById('cg-next');
if(!tree)return;
var ASSET_V='20261201f';
var SRC=tree.dataset.src+'?v='+ASSET_V,ROOT_FB=tree.dataset.rootFallback||'',LEAF_FB=tree.dataset.leafFallback||'';
var N={},PRE={},NEXT={},TH={},THB={};
var SVGNS='http://www.w3.org/2000/svg';
var openCard=null;
function el(t,c,x){var n=document.createElement(t);if(c)n.className=c;if(x!==undefined)n.textContent=String(x);return n}
function svgEl(t,attrs){var n=document.createElementNS(SVGNS,t);for(var k in attrs)n.setAttribute(k,attrs[k]);return n}
function band(g){return g<=2?'b12':g<=4?'b34':'b56'}
function glabel(n){return n.band?n.band:(n.grade+'학년 '+n.semester+'학기')}
function unitLine(n){return n.domains&&n.domains[0]&&!n.band?n.domains[0]+' · '+n.unit:n.unit}

function card(n,kind,why,noPrereq){
 var b=el('button','cmap-card '+band(n.grade)+' cmap-'+kind);b.type='button';b.dataset.id=n.id;
 b.setAttribute('aria-expanded','false');
 b.append(el('span','cg-g',glabel(n)+(n.domains&&n.domains[0]&&!n.band?' · '+n.domains[0]:'')),el('b','',n.unit));
 if(n.vis)b.append(el('span','cmap-vis','예: '+n.vis));
 var detail=el('div','cmap-why');detail.hidden=true;
 if(kind==='center'){
  if(noPrereq&&LEAF_FB)detail.append(el('p','',LEAF_FB));
  if(n.ai_what)detail.append(el('p','',n.ai_what));
  else if(!noPrereq)detail.append(el('p','',ROOT_FB||'이 단원 자체를 설명해 주세요.'));
 }else{
  if(n.ai_what)detail.append(el('p','cmap-what',n.ai_what));
  detail.append(el('p','cmap-reason','왜 이어지나요? '+why));
  var go=el('button','linkbtn cmap-go','➜ 이 단원 중심으로 보기');go.type='button';
  go.addEventListener('click',function(ev){ev.stopPropagation();pick.value=n.id;show(n.id);window.scrollTo(0,0)});detail.append(go)
 }
 b.addEventListener('click',function(){var wasOpen=!detail.hidden;
  if(openCard&&openCard!==b){var od=openCard.nextSibling;if(od){od.hidden=true;openCard.setAttribute('aria-expanded','false')}}
  detail.hidden=wasOpen;b.setAttribute('aria-expanded',String(!wasOpen));openCard=wasOpen?null:b;
  requestAnimationFrame(drawLines)});
 var wrap=el('div','cmap-cardwrap');wrap.append(b,detail);return wrap}

function row(list,kind,getNode,getWhy){
 var r=el('div','cmap-row cmap-row-'+kind);
 list.forEach(function(e){r.append(card(getNode(e),kind,getWhy(e)))});
 return r}

function chips(h,L,f){if(!L.length)return;var h2=el('h2','',h);nx.append(h2);var c=el('div','cg-chips');
 L.forEach(function(e){var t=N[f(e)];var b=el('button','',glabel(t)+' '+t.unit);b.type='button';b.title=e.why||'';
  b.addEventListener('click',function(){pick.value=t.id;show(t.id);window.scrollTo(0,0)});c.append(b)});nx.append(c)}

var svg,stage,preRow,centerBtn,nextRow;
function drawLines(){
 if(!svg||!stage)return;
 var sr=stage.getBoundingClientRect();
 svg.setAttribute('width',sr.width);svg.setAttribute('height',sr.height);
 svg.setAttribute('viewBox','0 0 '+sr.width+' '+sr.height);
 while(svg.lastChild)svg.removeChild(svg.lastChild);
 var defs=svgEl('defs',{});
 var marker=svgEl('marker',{id:'cmap-arrow-head',markerWidth:'8',markerHeight:'8',refX:'4',refY:'4',orient:'auto'});
 marker.append(svgEl('path',{d:'M0,0 L8,4 L0,8 Z',fill:'#9fb0c9'}));defs.append(marker);svg.append(defs);
 function anchor(elm,side){var r=elm.getBoundingClientRect();var x=r.left+r.width/2-sr.left;var y=(side==='top'?r.top:r.bottom)-sr.top;return{x:x,y:y}}
 function connect(fromEl,toEl,colorClass){
  var a=anchor(fromEl,'bottom'),b=anchor(toEl,'top');var midY=(a.y+b.y)/2;
  var d='M'+a.x+','+a.y+' C'+a.x+','+midY+' '+b.x+','+midY+' '+b.x+','+(b.y-6);
  svg.append(svgEl('path',{d:d,class:'cmap-link '+(colorClass||''),'marker-end':'url(#cmap-arrow-head)'}))}
 if(preRow){preRow.querySelectorAll('.cmap-card').forEach(function(c){connect(c,centerBtn,c.classList.contains('b12')?'cmap-link-b12':c.classList.contains('b34')?'cmap-link-b34':'cmap-link-b56')})}
 if(nextRow){nextRow.querySelectorAll('.cmap-card').forEach(function(c){connect(centerBtn,c)})}
}
var onResize=function(){requestAnimationFrame(drawLines)};
window.addEventListener('resize',onResize);

function show(id){
 var n=N[id];if(!n)return;
 openCard=null;
 var map=el('div','cmap');
 stage=el('div','cmap-stage');
 svg=svgEl('svg',{'class':'cmap-svg'});
 stage.append(svg);
 var pres=PRE[id]||[],nexts=NEXT[id]||[];
 preRow=null;nextRow=null;
 if(pres.length){preRow=row(pres,'pre',function(e){return N[e.from]},function(e){return e.why});stage.append(preRow)}
 var centerWrap=card(n,'center',null,!pres.length);centerBtn=centerWrap.querySelector('.cmap-card');centerBtn.classList.add('cmap-root');
 var centerOuter=el('div','cmap-row cmap-row-center');centerOuter.append(centerWrap);stage.append(centerOuter);
 if(nexts.length){nextRow=row(nexts,'next',function(e){return N[e.to]},function(e){return e.why});stage.append(nextRow)}
 map.append(stage);
 tree.replaceChildren(map);
 nx.replaceChildren();chips('같은 주제의 앞 단원',THB[id]||[],function(e){return e.from});chips('같은 주제로 이어지는 다음 단원',TH[id]||[],function(e){return e.to});
 try{history.replaceState(null,'','?u='+id)}catch(e){}
 window.__cmapLast=n;try{document.dispatchEvent(new CustomEvent('cmap:show',{detail:n}))}catch(e){}
 requestAnimationFrame(drawLines)}
window.__cmapShow=show;

fetch(SRC).then(function(r){return r.json()}).then(function(d){
 d.nodes.forEach(function(n){N[n.id]=n;var o=el('option','',glabel(n)+' · '+n.unit);o.value=n.id;pick.append(o)});
 d.edges.forEach(function(e){if(!e.type||e.type==='pre'){(PRE[e.to]=PRE[e.to]||[]).push(e);(NEXT[e.from]=NEXT[e.from]||[]).push(e)}else{(TH[e.from]=TH[e.from]||[]).push(e);(THB[e.to]=THB[e.to]||[]).push(e)}});
 document.querySelector('.cg-note').textContent=d.note;pick.addEventListener('change',function(){show(pick.value)});
 var qs=new URLSearchParams(location.search),q=qs.get('u'),k=qs.get('k');var byk=d.nodes.filter(function(n){return n.key===k})[0];if(byk)q=byk.id;
 var defId=tree.dataset.default;var start=N[q]?q:(N[defId]?defId:d.nodes[0].id);pick.value=start;show(start);
 if((k&&!byk)||(qs.get('u')&&!N[qs.get('u')])){var mm=el('p','cg-miss','찾는 단원이 목록에 없어 예시 단원을 보여 드려요. 위에서 단원을 골라 주세요.');mm.setAttribute('role','status');tree.prepend(mm)}
})})();
