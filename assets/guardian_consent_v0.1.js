/* 보호자 동의 화면 v0.1 (2026-12-10)
 * 보호자 로그인 후 처음 한 번 보여 준다. 동의 기록 {version, at}을 돌려주며,
 * 로그인 기능에서는 이 값을 서버(보호자 계정)에 함께 저장한다.
 * 로그인 전에는 consent.html 미리보기에서만 쓴다. */
(function(){
  var VERSION='2026-12-10';
  var KEY='uriai-guardian-consent-v1';
  function get(){try{var v=JSON.parse(localStorage.getItem(KEY)||'null');return v&&v.version===VERSION?v:null}catch(e){return null}}
  function el(t,c,x){var e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e}
  function open(opt){
    opt=opt||{};
    var back=el('div','gc-back');back.setAttribute('role','dialog');back.setAttribute('aria-modal','true');back.setAttribute('aria-labelledby','gc-title');
    var box=el('div','gc-box');back.appendChild(box);
    var h=el('h2',null,'보호자 확인과 동의');h.id='gc-title';box.appendChild(h);
    box.appendChild(el('p',null,'기록을 여러 기기에서 이어 보려면 아래 내용에 동의해 주세요. 동의하지 않아도 로그인 없이 지금처럼 쓸 수 있어요.'));
    var ul=el('ul');
    ['저장하는 것: 보호자 이메일·이름, 아이 별명·학년, 개념별 맞음·틀림 기록',
     '저장하지 않는 것: 아이 실명·사진·학교명·생년월일',
     '보관: 탈퇴하거나 지우면 바로 삭제, 1년 동안 로그인이 없으면 알린 뒤 삭제'].forEach(function(t){ul.appendChild(el('li',null,t))});
    box.appendChild(ul);
    var p=el('p');var a=el('a',null,'개인정보처리방침 전체 보기');a.href=(opt.base||'./')+'privacy.html';a.target='_blank';a.rel='noopener';p.appendChild(a);box.appendChild(p);
    var checks=[['gc-c1','저는 이 아이의 부모 또는 법정대리인입니다.'],['gc-c2','아이 별명·학년·학습 결과를 저장하는 데 동의합니다.']].map(function(c){
      var l=el('label','gc-check');var i=el('input');i.type='checkbox';i.id=c[0];l.appendChild(i);l.appendChild(el('span',null,c[1]));box.appendChild(l);return i});
    var btns=el('div','gc-btns');var no=el('button','gc-no','나중에');no.type='button';var ok=el('button','gc-ok','동의하고 계속');ok.type='button';ok.disabled=true;
    btns.appendChild(no);btns.appendChild(ok);box.appendChild(btns);
    function upd(){ok.disabled=!checks.every(function(i){return i.checked})}
    checks.forEach(function(i){i.addEventListener('change',upd)});
    function close(){document.removeEventListener('keydown',esc);back.remove();if(opt.returnFocus)opt.returnFocus.focus()}
    function esc(e){if(e.key==='Escape'){close();opt.onCancel&&opt.onCancel()}}
    document.addEventListener('keydown',esc);
    no.onclick=function(){close();opt.onCancel&&opt.onCancel()};
    ok.onclick=function(){if(ok.disabled)return;var rec={version:VERSION,at:new Date().toISOString(),guardian:true,storeChildRecords:true};
      try{localStorage.setItem(KEY,JSON.stringify(rec))}catch(e){}close();opt.onAgree&&opt.onAgree(rec)};
    document.body.appendChild(back);checks[0].focus();
    return back;
  }
  function withdraw(){try{localStorage.removeItem(KEY)}catch(e){}}
  window.URIAI_Consent={VERSION:VERSION,get:get,open:open,withdraw:withdraw};
})();
