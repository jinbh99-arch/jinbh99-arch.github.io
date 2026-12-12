/* 우리아이레벨테스트 · 오늘의 공부 (매일 20분 수학) v0.1 (2026-12-10)
   - 진단·점검·문제 풀이·오답노트 기록(URIAI_Records)으로 개념 상태를 보고 하루 분량을 짠다.
     ① 다시 볼 개념(가장 앞쪽 개념부터) → ② 앞 개념을 아는 다음 개념 → ③ 모자라면 학년 순서대로
   - 개념 3개 × 6문제 = 18문제(약 20분). 숫자를 바꾼 문제(URIAI_DIAG_GEN)라 매일 새 문제.
   - 답할 때마다 'uriai-practice-v1'에 {개념: [[날짜, 1|0]]}로 남긴다 → 개념 지도·부모 보고서에 그대로 반영.
   - 하루 기록: 'uriai-daily-v1' = {g, days: {'YYYY-MM-DD': {plan, ans:[[개념,1|0]], done, min}}} (아이별로 바뀜) */
(function () {
  'use strict';
  var app = document.getElementById('app');
  var C = window.URIAI_CONCEPTS, G = window.URIAI_DIAG_GEN || {}, K = window.URIAI_Children, R = window.URIAI_Records;
  if (!app || !C || !R) return;
  var PER = 6, NCON = 3, LS = 'uriai-daily-v1', PLS = 'uriai-practice-v1';
  var by = {}, PRE = {}, ORD = {};
  C.concepts.forEach(function (c, i) { by[c.id] = c; ORD[c.id] = i; });
  C.edges.forEach(function (e) { (PRE[e.to] = PRE[e.to] || []).push(e.from); });

  function el(t, c, x) { var n = document.createElement(t); if (c) n.className = c; if (x != null) n.textContent = String(x); return n; }
  function J(k, d) { try { var v = JSON.parse(localStorage.getItem(k) || 'null'); return v == null ? d : v; } catch (e) { return d; } }
  function S(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  function ymd(d) { d = d || new Date(); return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); }
  function data() { var d = J(LS, {}); if (!d || typeof d !== 'object') d = {}; d.days = d.days || {}; return d; }
  function practice(cid, ok) {
    var d = J(PLS, {}); (d[cid] = d[cid] || []).push([ymd(), ok ? 1 : 0]);
    if (d[cid].length > 30) d[cid] = d[cid].slice(-30); S(PLS, d);
  }
  function grade() { var c = K && K.active(); return (c && c.grade) || data().g || null; }

  /* 하루 분량 고르기 */
  function makePlan(g, st, avoid) {
    avoid = avoid || {};
    var ok = function (id) { return st[id] === 'known' || st[id] === 'likely'; };
    var pool = C.concepts.filter(function (c) { return G[c.id] && c.grade <= g && !avoid[c.id]; });
    var picked = [], kinds = {};
    function add(id, k) { if (picked.length < NCON && picked.indexOf(id) < 0) { picked.push(id); kinds[id] = k; } }
    // ① 다시 볼 개념: 앞 개념 중에 다시 볼 개념이 없는 것(뿌리)부터, 앞 학년부터
    var rev = pool.filter(function (c) { return st[c.id] === 'review'; });
    var roots = rev.filter(function (c) { return !(PRE[c.id] || []).some(function (p) { return st[p] === 'review'; }); });
    roots.concat(rev).sort(function (a, b) { return ORD[a.id] - ORD[b.id]; }).slice(0, 2).forEach(function (c) { add(c.id, 'r'); });
    // ② 다음 개념: 이 학년(없으면 아래 학년) 중 아직 모르는 것, 앞 개념이 막혀 있지 않은 것
    for (var gg = g; gg >= 1 && picked.length < NCON; gg--) {
      pool.filter(function (c) { return c.grade === gg && !ok(c.id) && st[c.id] !== 'review'; })
        .filter(function (c) { return !(PRE[c.id] || []).some(function (p) { return st[p] === 'review' || (by[p] && by[p].grade === gg && G[p] && !ok(p)); }); })
        .sort(function (a, b) { return ORD[a.id] - ORD[b.id]; })
        .forEach(function (c) { add(c.id, 'n'); });
    }
    // ③ 다 알면: 이 학년에서 아는 개념 다시 다지기(오래된 순서 대신 학년 순서)
    pool.filter(function (c) { return c.grade === g; }).forEach(function (c) { add(c.id, 'k'); });
    return { ids: picked, kinds: kinds };
  }
  function questions(ids) {
    var qs = [];
    ids.forEach(function (id) { for (var i = 0; i < PER; i++) { try { var it = G[id](); if (it && it.q) qs.push({ c: id, q: it.q, a: String(it.a), ch: it.choices.map(String) }); } catch (e) {} } });
    return qs;
  }

  /* 달력·연속 일수 */
  function streak(days) {
    var n = 0, d = new Date(); if (!(days[ymd(d)] || {}).done) d.setDate(d.getDate() - 1);
    while ((days[ymd(d)] || {}).done) { n++; d.setDate(d.getDate() - 1); }
    return n;
  }
  var calMonth = null;
  function calendar(box) {
    var days = data().days, now = new Date();
    if (!calMonth) calMonth = new Date(now.getFullYear(), now.getMonth(), 1);
    box.replaceChildren();
    var h = el('div', 'calh'), pv = el('button', '', '‹'), nx = el('button', '', '›');
    pv.type = nx.type = 'button'; pv.setAttribute('aria-label', '이전 달'); nx.setAttribute('aria-label', '다음 달');
    pv.onclick = function () { calMonth = new Date(calMonth.getFullYear(), calMonth.getMonth() - 1, 1); calendar(box); };
    nx.onclick = function () { calMonth = new Date(calMonth.getFullYear(), calMonth.getMonth() + 1, 1); calendar(box); };
    h.append(pv, el('b', '', calMonth.getFullYear() + '년 ' + (calMonth.getMonth() + 1) + '월'), nx); box.append(h);
    var t = el('table', 'cal'), tr = el('tr');
    ['일', '월', '화', '수', '목', '금', '토'].forEach(function (w) { tr.append(el('th', '', w)); }); t.append(tr);
    var first = calMonth.getDay(), last = new Date(calMonth.getFullYear(), calMonth.getMonth() + 1, 0).getDate();
    tr = el('tr');
    for (var i = 0; i < first; i++) tr.append(el('td', 'x'));
    for (var d = 1; d <= last; d++) {
      var key = ymd(new Date(calMonth.getFullYear(), calMonth.getMonth(), d)), rec = days[key];
      var td = el('td'); td.append(el('span', '', d));
      if (rec && rec.done) {
        td.className = 'done'; td.append(el('span', 'st', '⭐'));
        var ok = (rec.ans || []).filter(function (a) { return a[1]; }).length; td.append(el('span', 'sc', ok + '/' + (rec.ans || []).length));
        td.setAttribute('aria-label', d + '일 공부함, ' + ok + '개 맞힘');
      } else if (rec && (rec.ans || []).length) { td.append(el('span', 'st', '✏️')); td.setAttribute('aria-label', d + '일 하다가 멈춤'); }
      if (key === ymd(now)) td.classList.add('today');
      tr.append(td);
      if ((first + d) % 7 === 0) { t.append(tr); tr = el('tr'); }
    }
    if (tr.children.length) { while (tr.children.length < 7) tr.append(el('td', 'x')); t.append(tr); }
    box.append(t);
    var all = Object.keys(days).filter(function (k) { return days[k].done; }).length;
    var sk = el('div', 'streak');
    var a = el('span'); a.append('🔥 연속 ', el('b', '', streak(days)), '일'); var b = el('span'); b.append('⭐ 모두 ', el('b', '', all), '일');
    sk.append(a, b); box.append(sk);
  }

  /* 화면 */
  function home() {
    app.replaceChildren();
    if (K) K.bar(app);
    app.append(el('h1', '', '📅 오늘의 공부'));
    app.append(el('p', 'lead', '진단 결과에 맞춰 매일 20분(18문제) 수학 문제를 골라 줘요. 다 풀면 달력에 도장이 찍히고, 푼 결과는 개념 지도와 부모 보고서에 바로 반영돼요.'));
    var g = grade();
    var gc = el('div', 'card'); gc.append(el('h2', '', '학년'));
    var gp = el('div', 'gp');
    [1, 2, 3, 4, 5, 6].forEach(function (n) {
      var b = el('button', '', n + '학년'); b.type = 'button'; b.setAttribute('aria-pressed', String(n === g));
      b.onclick = function () { var d = data(); d.g = n; S(LS, d); var c = K && K.active(); if (c) K.update(c.id, null, n); home(); };
      gp.append(b);
    });
    gc.append(gp); app.append(gc);
    var pc = el('div', 'card'), cal = el('div', 'card');
    app.append(pc, cal); calendar(cal);
    if (!g) { pc.append(el('p', 'muted', '학년을 고르면 오늘 풀 개념을 골라 드려요.')); return; }
    pc.append(el('p', 'muted small', '오늘 풀 개념을 고르는 중이에요…'));
    var c = K && K.active();
    R.collect(c && c.name).then(function (res) {
      var d = data(), today = ymd(), rec = d.days[today];
      pc.replaceChildren();
      if (rec && rec.done) { summary(pc, rec, true); return; }
      if (!rec || !rec.plan || !rec.plan.length) {
        var p = makePlan(g, res.status); rec = d.days[today] = { g: g, plan: p.ids, kinds: p.kinds, ans: [], done: false }; S(LS, d);
      }
      pc.append(el('h2', '', '오늘 풀 개념 ' + rec.plan.length + '개 · ' + rec.plan.length * PER + '문제'));
      var ul = el('ul', 'plan');
      rec.plan.forEach(function (id) {
        var k = (rec.kinds || {})[id] || 'n', li = el('li');
        li.append(el('span', 'tag ' + k, k === 'r' ? '다시 보기' : k === 'k' ? '다지기' : '다음 개념'), el('span', '', by[id].name + ' (' + by[id].grade + '-' + by[id].semester + ')'));
        ul.append(li);
      });
      pc.append(ul);
      if (!Object.keys(res.status).length) pc.append(el('p', 'muted small', '아직 진단 기록이 없어서 학년 순서대로 골랐어요. 진단을 먼저 하면 아이에게 꼭 맞는 개념이 나와요. ', null));
      var go = el('button', 'btn wide', rec.ans.length ? '이어서 풀기 (' + rec.ans.length + '/' + rec.plan.length * PER + ')' : '✏️ 오늘의 공부 시작');
      go.type = 'button'; go.onclick = function () { run(rec); }; pc.append(go);
      if (!Object.keys(res.status).length) { var dg = el('a', '', '수학 진단 먼저 하기 →'); dg.href = './diag-math.html?g=' + g; var p2 = el('p', 'small'); p2.append(dg); pc.append(p2); }
    });
  }

  function run(rec) {
    var qs = questions(rec.plan), i = rec.ans.length, t0 = Date.now() - (rec.min || 0) * 60000;
    if (i >= qs.length) i = 0;
    app.replaceChildren();
    var card = el('div', 'card'); app.append(el('h1', '', '📅 오늘의 공부'), card);
    function show() {
      if (i >= qs.length) return finish();
      var q = qs[i], d = data(); card.replaceChildren();
      var top = el('div', 'top2'), mins = Math.floor((Date.now() - t0) / 60000);
      top.append(el('span', '', (i + 1) + ' / ' + qs.length), el('span', '', '⏱ ' + mins + '분 · 목표 20분'));
      var bar = el('div', 'bar'), bi = el('i'); bi.style.width = Math.round(i / qs.length * 100) + '%'; bar.append(bi);
      var qq = el('div', 'q'); qq.innerHTML = q.q;
      var ch = el('div', 'ch'), fb = el('p', 'fb'); fb.setAttribute('aria-live', 'polite');
      var done = false;
      q.ch.forEach(function (t) {
        var b = el('button', '', t); b.type = 'button';
        b.onclick = function () {
          if (done) return; done = true;
          var ok = t === q.a; b.classList.add(ok ? 'ok' : 'no');
          if (!ok) Array.prototype.forEach.call(ch.children, function (x) { if (x.textContent === q.a) x.classList.add('ok'); });
          fb.textContent = ok ? '⭕ 맞았어요!' : '❌ 정답은 ' + q.a + '이에요.';
          practice(q.c, ok);
          if (rec.extra) { rec.ans.push([q.c, ok ? 1 : 0]); rec.min = Math.round((Date.now() - t0) / 60000); }
          else { var dd = data(), r = dd.days[ymd()] || rec; r.ans = (r.ans || []).concat([[q.c, ok ? 1 : 0]]); r.min = Math.round((Date.now() - t0) / 60000); dd.days[ymd()] = r; S(LS, dd); rec = r; }
          i++;
          var nx = el('button', 'btn wide', i >= qs.length ? '결과 보기' : '다음 문제 →'); nx.type = 'button'; nx.onclick = show; card.append(nx); nx.focus();
        };
        ch.append(b);
      });
      card.append(top, bar, el('span', 'cname', by[q.c].name), qq, ch, fb);
      var stop = el('button', 'btn sub', '그만하고 나중에 이어서'); stop.type = 'button'; stop.style.marginTop = '14px'; stop.onclick = home;
      card.append(stop);
    }
    function finish() {
      var r = rec;
      if (!rec.extra) { var dd = data(); r = dd.days[ymd()] || rec; r.done = true; dd.days[ymd()] = r; S(LS, dd); }
      card.replaceChildren(); summary(card, r, !!rec.extra);
      var cal = el('div', 'card'); app.append(cal); calendar(cal);
    }
    show();
  }

  function summary(box, rec, again) {
    var ok = rec.ans.filter(function (a) { return a[1]; }).length;
    box.append(el('h2', '', (rec.extra ? '✏️ 더 풀기 끝! ' : '⭐ 오늘의 공부 끝! ') + rec.ans.length + '문제 중 ' + ok + '개 맞혔어요' + (rec.min ? ' (' + rec.min + '분)' : '')));
    var ul = el('ul', 'res');
    rec.plan.forEach(function (id) {
      var a = rec.ans.filter(function (x) { return x[0] === id; }), o = a.filter(function (x) { return x[1]; }).length;
      var li = el('li'), lk = el('a', '', by[id].name); lk.href = './techtree-math.html?c=' + id;
      li.append(lk, el('span', '', o + '/' + a.length + (a.length && o / a.length >= 0.8 ? ' ✓' : ' · 내일 다시')));
      ul.append(li);
    });
    box.append(ul, el('p', 'muted small', '최근 6문제 중 5개 이상 맞힌 개념은 개념 지도에서 "앎"으로 바뀌고, 아직인 개념은 "다시 볼 개념"으로 내일 다시 나와요.'));
    var row = el('div', 'row');
    var tt = el('a', 'btn sub', '🧭 개념 지도에서 보기'); tt.href = './techtree-math.html';
    var rp = el('a', 'btn sub', '👪 부모 보고서'); rp.href = './report.html';
    row.append(tt, rp);
    if (again) {
      var more = el('button', 'btn', '✏️ 더 풀기 (도장과 별개)'); more.type = 'button';
      more.onclick = function () {
        var g = grade(), c = K && K.active();
        R.collect(c && c.name).then(function (res) {
          var avoid = {}; rec.plan.forEach(function (id) { avoid[id] = 1; });
          var p = makePlan(g, res.status, avoid); if (!p.ids.length) p = makePlan(g, res.status);
          run({ plan: p.ids, kinds: p.kinds, ans: [], extra: true });
        });
      };
      row.append(more);
    }
    box.append(row);
  }

  home();
})();
