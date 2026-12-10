/* 우리아이레벨테스트 · 단원 카드 v0.1 (2026-12-10)
   수학 개념 트리(concept-math.html)에서 고른 단원 아래에, 그 단원 안의 개념(concepts_math_v0.9.js)을 보여 준다.
   - 개념마다: 아이에게 물어볼 질문, 먼저 알아야 할 개념·다음 개념, 테크트리 링크
   - 문제 생성기(URIAI_DIAG_GEN)가 있는 개념은 바로 문제 풀기
   - 푼 결과는 개념 번호로 localStorage 'uriai-practice-v1'에 {개념번호: [[날짜, 맞음(1/0)]]} 로 남긴다.
     (나중에 오답노트·숙제관리와 연동할 때도 같은 개념 번호를 쓰기 위한 첫 기록) */
(function () {
  'use strict';
  var box = document.getElementById('uc');
  var C = window.URIAI_CONCEPTS;
  if (!box || !C) return;
  var G = window.URIAI_DIAG_GEN || {};
  var by = {}, PRE = {}, NEXT = {}, KEY = {};
  C.concepts.forEach(function (c) { by[c.id] = c; (KEY[c.unit_key] = KEY[c.unit_key] || []).push(c); });
  C.edges.forEach(function (e) { (PRE[e.to] = PRE[e.to] || []).push(e.from); (NEXT[e.from] = NEXT[e.from] || []).push(e.to); });
  var LS = 'uriai-practice-v1';
  function load() { try { return JSON.parse(localStorage.getItem(LS) || '{}') || {}; } catch (e) { return {}; } }
  function save(id, ok) {
    try { var d = load(); (d[id] = d[id] || []).push([new Date().toISOString().slice(0, 10), ok ? 1 : 0]); if (d[id].length > 30) d[id] = d[id].slice(-30); localStorage.setItem(LS, JSON.stringify(d)); } catch (e) {}
  }
  function el(t, c, x) { var n = document.createElement(t); if (c) n.className = c; if (x != null) n.textContent = String(x); return n; }
  function gs(c) { return c.grade + '-' + c.semester; }
  function tally(id) { var h = load()[id] || []; var ok = 0; h.forEach(function (r) { ok += r[1]; }); return h.length ? '푼 문제 ' + h.length + '개 · 맞힘 ' + ok + '개' : ''; }

  function linkList(label, ids, cls, unitKey) {
    if (!ids || !ids.length) return null;
    var p = el('p', 'uc-rel ' + cls); p.append(el('b', '', label));
    ids.forEach(function (id, i) {
      var c = by[id]; if (!c) return;
      var a = el('a', '', c.name); a.href = './techtree-math.html?c=' + id;
      if (c.unit_key !== unitKey) { a.textContent = c.name + ' (' + gs(c) + ')'; }
      p.append(a);
    });
    return p;
  }

  function quiz(c, host, stat) {
    var gen = G[c.id];
    host.replaceChildren();
    var item; try { item = gen(); } catch (e) { host.append(el('p', 'muted', '문제를 만들지 못했어요.')); return; }
    var q = el('div', 'uc-q'); q.innerHTML = item.q;
    var ch = el('div', 'uc-choices'), fb = el('p', 'uc-fb'); fb.setAttribute('aria-live', 'polite');
    var done = false;
    item.choices.forEach(function (t) {
      var b = el('button', '', t); b.type = 'button';
      b.onclick = function () {
        if (done) return; done = true;
        var ok = String(t) === String(item.a);
        b.classList.add(ok ? 'ok' : 'no');
        if (!ok) Array.prototype.forEach.call(ch.children, function (x) { if (x.textContent === String(item.a)) x.classList.add('ok'); });
        fb.textContent = ok ? '⭕ 맞았어요!' : '❌ 정답은 ' + item.a + '이에요. 먼저 알아야 할 개념도 확인해 보세요.';
        save(c.id, ok); stat.textContent = tally(c.id);
        var again = el('button', 'uc-again', '다른 문제 풀기'); again.type = 'button'; again.onclick = function () { quiz(c, host, stat); };
        host.append(again);
      };
      ch.append(b);
    });
    host.append(q, ch, fb);
  }

  function render(n) {
    var list = KEY[n.key] || [];
    box.replaceChildren();
    if (!list.length) { box.hidden = true; return; }
    box.hidden = false;
    var h = el('h2', '', '📘 「' + n.unit + '」 단원 안의 개념 ' + list.length + '개');
    var lead = el('p', 'muted', '단원을 작은 개념으로 나눴어요. 아이에게 질문을 해 보거나 문제를 풀어 보고, 막히면 "먼저 알아야 할 개념"을 눌러 테크트리에서 앞 개념을 따라가 보세요.');
    box.append(h, lead);
    var anyGen = false;
    list.forEach(function (c, i) {
      var card = el('div', 'uc-c');
      var head = el('div', 'uc-h');
      head.append(el('span', 'uc-n', i + 1), el('b', '', c.name));
      var tt = el('a', 'uc-tt', '테크트리에서 보기 →'); tt.href = './techtree-math.html?c=' + c.id; head.append(tt);
      card.append(head);
      if (c.ask) {
        var ask = el('p', 'uc-ask'); ask.append(el('span', '', '💬 ' + c.ask + ' '));
        if (c.answer && c.answer !== '관찰') {
          var ab = el('button', 'uc-ans', '정답 보기'); ab.type = 'button';
          ab.onclick = function () { ab.replaceWith(el('span', 'uc-ansv', '정답: ' + c.answer)); };
          ask.append(ab);
        }
        card.append(ask);
      }
      var pre = linkList('먼저 알아야 할 개념', PRE[c.id], 'pre', n.key); if (pre) card.append(pre);
      var nx = linkList('다음에 이어지는 개념', NEXT[c.id], 'next', n.key); if (nx) card.append(nx);
      if (G[c.id]) {
        anyGen = true;
        var stat = el('span', 'uc-stat', tally(c.id));
        var host = el('div', 'uc-quiz'); host.hidden = true;
        var go = el('button', 'uc-go', '✏️ 문제 풀어 보기'); go.type = 'button';
        go.onclick = function () { host.hidden = false; go.hidden = true; quiz(c, host, stat); };
        var bar = el('div', 'uc-bar'); bar.append(go, stat);
        card.append(bar, host);
      }
      box.append(card);
    });
    if (!anyGen) box.append(el('p', 'muted uc-soon', '✏️ 문제 풀기는 지금 1~3학년 개념부터 준비돼 있어요. 4~6학년은 진단을 넓히면서 채울게요.'));
  }
  document.addEventListener('cmap:show', function (ev) { if (ev.detail) render(ev.detail); });
  if (window.__cmapLast) render(window.__cmapLast);
})();
