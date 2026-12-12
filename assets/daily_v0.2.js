/* 우리아이레벨테스트 · 오늘의 공부 (매일 20분) v0.2 (2026-12-11)
   - 과목: 수학(1~6) · 국어(1~6) · 영어·과학·사회(3~6). 과목마다 하루 3가지 × 6문제 = 18문제(약 20분).
   - 수학: 개념(URIAI_CONCEPTS)을 진단·점검·풀이·오답노트 기록(URIAI_Records)으로 보고 고른다. 문제는 숫자를 바꾼 문제(URIAI_DIAG_GEN).
   - 국어·영어·과학·사회: 점검 항목(data/{과목}_checks)을 개념 자리에 두고, 점검(uriai-check-{과목}-{학년})·진단(uriai-diag-{과목}{학년}-v1)·풀이 기록으로 고른다.
     문제는 data/bank_{과목}_v0.1.json (항목마다 13~15문제)에서 날마다 돌아가며 6개.
   - 고르는 순서: ① 다시 볼 것(앞쪽부터, 최대 2개) → ② 앞 내용이 막히지 않은 다음 것 → ③ 다지기.
   - 앎 판정: 직접 푼 기록이 3번 이상이면 최근 6번 중 80% 이상, 1~2번이면 마지막 결과.
   - 풀이 기록: 'uriai-practice-v1' = {개념ID 또는 항목ID: [[날짜, 1|0]]} → 개념 지도·부모 보고서에 반영.
   - 하루 기록: 'uriai-daily-v1' = {g, s, days: {날짜: 수학 기록}, subj: {과목: {날짜: 기록}}} (아이별로 바뀜) */
(function () {
  'use strict';
  var app = document.getElementById('app');
  var C = window.URIAI_CONCEPTS, G = window.URIAI_DIAG_GEN || {}, K = window.URIAI_Children, R = window.URIAI_Records;
  if (!app || !C || !R) return;
  var SUBJ = { math: ['수학', 1, '🔢'], korean: ['국어', 1, '📖', 'data/korean_checks_v1.0.json'], english: ['영어', 3, '🔤', 'data/english_checks_v1.0.json'], science: ['과학', 3, '🔬', 'data/science_checks_v1.1.json'], social: ['사회', 3, '🌏', 'data/social_checks_v1.0.json'] };
  var ORDER = ['math', 'korean', 'english', 'science', 'social'];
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
  function subj() { var s = data().s; return SUBJ[s] ? s : 'math'; }
  function days(s) { var d = data(); if (s === 'math') return d.days; d.subj = d.subj || {}; return (d.subj[s] = d.subj[s] || {}); }
  function getRec(s, key) { return days(s)[key]; }
  function putRec(s, key, rec) { var d = data(); if (s === 'math') d.days[key] = rec; else { d.subj = d.subj || {}; (d.subj[s] = d.subj[s] || {})[key] = rec; } S(LS, d); }
  function allDone(key) { var d = data(), out = []; if ((d.days[key] || {}).done) out.push(['math', d.days[key]]); Object.keys(d.subj || {}).forEach(function (s) { var r = d.subj[s][key]; if (r && r.done) out.push([s, r]); }); return out; }
  function anyStarted(key) { var d = data(); if (((d.days[key] || {}).ans || []).length) return true; return Object.keys(d.subj || {}).some(function (s) { return ((d.subj[s][key] || {}).ans || []).length; }); }

  /* 국어·영어·과학·사회: 점검 항목 + 문제 모음 불러오기 */
  var SD = {};
  function esc(t) { return String(t).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function loadSubj(s) {
    if (SD[s]) return Promise.resolve(SD[s]);
    return Promise.all([fetch(SUBJ[s][3]).then(function (r) { return r.json(); }), fetch('data/bank_' + s + '_v0.1.json?v=20261211a').then(function (r) { return r.json(); })]).then(function (a) {
      var items = a[0].items.filter(function (x) { return (a[1].items[x.id] || []).length; }), by2 = {}, pre = {}, seen = {};
      function o(x) { return x.grade * 100 + (x.semester || 0) * 10; }
      items.sort(function (x, y) { return o(x) - o(y) || (x.id < y.id ? -1 : 1); });
      items.forEach(function (x, i) { x._o = i; by2[x.id] = x; });
      function edge(f, t) { if (f === t || seen[f + '>' + t]) return; seen[f + '>' + t] = 1; (pre[t] = pre[t] || []).push(f); }
      items.forEach(function (x) { // 진단(diag-subject)과 같은 방법으로 앞 항목을 잇는다
        var p = x.prereq || {}, found = [];
        if (p.unit) found = items.filter(function (y) { return y._o < x._o && y.grade === p.grade && (y.unit.indexOf(p.unit) >= 0 || p.unit.indexOf(y.unit) >= 0); });
        if (!found.length) { var same = items.filter(function (y) { return y._o < x._o && y.unit === x.unit && y.grade <= (p.grade || x.grade); }); if (same.length) found = [same[same.length - 1]]; }
        if (!found.length) { var prev = items.filter(function (y) { return y.grade < x.grade; }); if (prev.length) found = [prev[prev.length - 1]]; }
        found.forEach(function (y) { edge(y.id, x.id); });
      });
      return (SD[s] = { items: items, by: by2, pre: pre, bank: a[1].items });
    });
  }
  /* 항목 상태: 직접 푼 기록(풀이·진단 문제·점검 확인문제)이 3번 이상이면 최근 6번 중 80% 이상이면 앎, 1~2번이면 마지막 결과. 추정만 있으면 '추정 앎/다시'. */
  function subjStatus(s, D) {
    var ev = {}, est = {};
    function add(id, r) { if (D.by[id]) (ev[id] = ev[id] || []).push(r); }
    for (var g = 1; g <= 6; g++) {
      var st = J('uriai-check-' + s + '-' + g, {});
      Object.keys(st).forEach(function (k) {
        if (!D.by[k]) return;
        if (st['q:' + k] === 'ok') add(k, 1); else if (/^(wrong|pwrong|idk)$/.test(st['q:' + k] || '')) add(k, 0);
        else if (st[k] === 'good') est[k] = 1; else if (st[k] === 'bad' || st[k] === 'unsure') est[k] = 0;
      });
      J('uriai-diag-' + s + g + '-v1', []).slice().reverse().forEach(function (rec) {
        var m = rec.st || {};
        Object.keys(m).forEach(function (id) {
          var r = m[id].res; if (m[id].seed || !r) return;
          if (r === 'known') add(id, m[id].shaky ? 0.5 : 1); else if (r === 'unknown') add(id, 0); else est[id] = r === 'aKnown' ? 1 : 0;
        });
      });
    }
    var pr = J(PLS, {});
    Object.keys(pr).forEach(function (id) { if (D.by[id]) (pr[id] || []).forEach(function (h) { add(id, h[1] ? 1 : 0); }); });
    var out = {};
    Object.keys(D.by).forEach(function (id) {
      var a = ev[id] || [];
      if (a.length >= 3) { var l = a.slice(-6), ok = l.reduce(function (t, v) { return t + v; }, 0); out[id] = ok / l.length >= 0.8 ? 'known' : 'review'; }
      else if (a.length) out[id] = a[a.length - 1] >= 1 ? 'known' : 'review';
      else if (id in est) out[id] = est[id] ? 'likely' : 'review';
    });
    return out;
  }
  function dayNo(key) { return Math.floor(Date.parse(key + 'T00:00:00Z') / 864e5); }
  function shuffle(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }

  /* 과목별 공통 모양: pool(학년) / status / pre / name / questions */
  function source(s) {
    if (s === 'math') return Promise.resolve({
      s: s, name: function (id) { return by[id].name + ' (' + by[id].grade + '-' + by[id].semester + ')'; }, short: function (id) { return by[id].name; },
      pool: function (g) { return C.concepts.filter(function (c) { return G[c.id] && c.grade <= g; }); }, pre: PRE, ord: ORD,
      status: function () { var c = K && K.active(); return R.collect(c && c.name).then(function (r) { return r.status; }); },
      questions: function (ids) { var qs = []; ids.forEach(function (id) { for (var i = 0; i < PER; i++) { try { var it = G[id](); if (it && it.q) qs.push({ c: id, q: it.q, a: String(it.a), ch: it.choices.map(String) }); } catch (e) {} } }); return qs; },
      link: function (id) { return './techtree-math.html?c=' + id; }, map: './techtree-math.html', diag: function (g) { return './diag-math.html?g=' + g; }
    });
    return loadSubj(s).then(function (D) {
      var ord = {}; D.items.forEach(function (x) { ord[x.id] = x._o; });
      return {
        s: s, name: function (id) { var x = D.by[id]; return x.can_do + ' (' + x.grade + (x.semester ? '-' + x.semester : '학년') + ')'; }, short: function (id) { return D.by[id].can_do; },
        pool: function (g) { return D.items.filter(function (x) { return x.grade <= g; }).map(function (x) { return { id: x.id, grade: x.grade }; }); }, pre: D.pre, ord: ord,
        status: function () { return Promise.resolve(subjStatus(s, D)); },
        questions: function (ids, key) {
          var qs = [], n = dayNo(key || ymd());
          ids.forEach(function (id) { var L = D.bank[id] || []; for (var i = 0; i < PER && i < L.length; i++) { var t = L[(n * PER + i) % L.length]; qs.push({ c: id, q: esc(t.stem).replace(/\n/g, '<br>'), a: t.correct, ch: shuffle([t.correct].concat(t.wrong)) }); } });
          return qs;
        },
        link: function (id) { return './diag-subject.html?s=' + s + '&g=' + D.by[id].grade; }, map: './report.html', diag: function (g) { return './diag-subject.html?s=' + s + '&g=' + g; }
      };
    });
  }

  function grade() { var c = K && K.active(); return (c && c.grade) || data().g || null; }

  /* 하루 분량 고르기 (과목 공통) */
  function makePlan(src, g, st, avoid) {
    avoid = avoid || {};
    var P = src.pre, O = src.ord;
    var ok = function (id) { return st[id] === 'known' || st[id] === 'likely'; };
    var pool = src.pool(g).filter(function (c) { return !avoid[c.id]; }), inPool = {};
    pool.forEach(function (c) { inPool[c.id] = c; });
    var picked = [], kinds = {};
    function add(id, k) { if (picked.length < NCON && picked.indexOf(id) < 0) { picked.push(id); kinds[id] = k; } }
    // ① 다시 볼 것: 앞 내용 중에 다시 볼 것이 없는 것(뿌리)부터, 앞 학년부터
    var rev = pool.filter(function (c) { return st[c.id] === 'review'; });
    var roots = rev.filter(function (c) { return !(P[c.id] || []).some(function (p) { return st[p] === 'review'; }); });
    roots.sort(function (a, b) { return O[a.id] - O[b.id]; }).concat(rev.sort(function (a, b) { return O[a.id] - O[b.id]; })).forEach(function (c) { if (picked.length < 2) add(c.id, 'r'); });
    // ② 다음 것: 이 학년(없으면 아래 학년) 중 아직 모르는 것, 앞 내용이 막혀 있지 않은 것
    for (var gg = g; gg >= 1 && picked.length < NCON; gg--) {
      pool.filter(function (c) { return c.grade === gg && !ok(c.id) && st[c.id] !== 'review'; })
        .filter(function (c) { return !(P[c.id] || []).some(function (p) { return st[p] === 'review' || (inPool[p] && inPool[p].grade === gg && !ok(p)); }); })
        .sort(function (a, b) { return O[a.id] - O[b.id]; })
        .forEach(function (c) { add(c.id, 'n'); });
    }
    // ③ 다 알면: 이 학년에서 다지기
    pool.filter(function (c) { return c.grade === g; }).sort(function (a, b) { return O[a.id] - O[b.id]; }).forEach(function (c) { add(c.id, 'k'); });
    return { ids: picked, kinds: kinds };
  }

  /* 달력·연속 일수 (어느 과목이든 하루 분량을 끝내면 도장) */
  function streak() {
    var n = 0, d = new Date(); if (!allDone(ymd(d)).length) d.setDate(d.getDate() - 1);
    while (allDone(ymd(d)).length) { n++; d.setDate(d.getDate() - 1); }
    return n;
  }
  var calMonth = null;
  function calendar(box) {
    var now = new Date();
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
      var key = ymd(new Date(calMonth.getFullYear(), calMonth.getMonth(), d)), dn = allDone(key);
      var td = el('td'); td.append(el('span', '', d));
      if (dn.length) {
        td.className = 'done'; td.append(el('span', 'st', '⭐'));
        td.append(el('span', 'sc', dn.length > 2 ? dn.length + '과목' : dn.map(function (x) { return SUBJ[x[0]][0].charAt(0); }).join('·')));
        td.setAttribute('aria-label', d + '일 공부함: ' + dn.map(function (x) { var o = x[1].ans.filter(function (a) { return a[1]; }).length; return SUBJ[x[0]][0] + ' ' + o + '/' + x[1].ans.length; }).join(', '));
        td.title = td.getAttribute('aria-label');
      } else if (anyStarted(key)) { td.append(el('span', 'st', '✏️')); td.setAttribute('aria-label', d + '일 하다가 멈춤'); }
      if (key === ymd(now)) td.classList.add('today');
      tr.append(td);
      if ((first + d) % 7 === 0) { t.append(tr); tr = el('tr'); }
    }
    if (tr.children.length) { while (tr.children.length < 7) tr.append(el('td', 'x')); t.append(tr); }
    box.append(t);
    var dd = data(), keys = {};
    Object.keys(dd.days).forEach(function (k) { if (dd.days[k].done) keys[k] = 1; });
    Object.keys(dd.subj || {}).forEach(function (s) { Object.keys(dd.subj[s]).forEach(function (k) { if (dd.subj[s][k].done) keys[k] = 1; }); });
    var sk = el('div', 'streak');
    var a = el('span'); a.append('🔥 연속 ', el('b', '', streak()), '일'); var b = el('span'); b.append('⭐ 모두 ', el('b', '', Object.keys(keys).length), '일');
    sk.append(a, b); box.append(sk);
    box.append(el('p', 'muted small', '도장 아래 글자는 그날 끝낸 과목이에요 (수·국·영·과·사, 3과목 넘으면 개수). 도장에 손가락을 대면 과목별 점수가 보여요.'));
  }

  /* 화면 */
  function home() {
    app.replaceChildren();
    if (K) K.bar(app);
    var h1 = el('h1', '', '📅 오늘의 공부'); app.append(h1);
    if (window.URIAI_XP) window.URIAI_XP.chip(h1, { after: true });
    app.append(el('p', 'lead', '진단 결과에 맞춰 매일 20분(18문제)씩 과목별 문제를 골라 줘요. 다 풀면 달력에 도장이 찍히고, 푼 결과는 개념 지도와 부모 보고서에 바로 반영돼요.'));
    var g = grade(), s = subj();
    var gc = el('div', 'card'); gc.append(el('h2', '', '학년'));
    var gp = el('div', 'gp');
    [1, 2, 3, 4, 5, 6].forEach(function (n) {
      var b = el('button', '', n + '학년'); b.type = 'button'; b.setAttribute('aria-pressed', String(n === g));
      b.onclick = function () { var d = data(); d.g = n; S(LS, d); var c = K && K.active(); if (c) K.update(c.id, null, n); home(); };
      gp.append(b);
    });
    gc.append(gp);
    var sh = el('h2', '', '과목'); sh.style.marginTop = '14px'; gc.append(sh);
    var sp = el('div', 'gp'), today = ymd();
    ORDER.forEach(function (k) {
      var lock = g && g < SUBJ[k][1], dn = (getRec(k, today) || {}).done;
      var b = el('button', '', SUBJ[k][2] + ' ' + SUBJ[k][0] + (dn ? ' ⭐' : '')); b.type = 'button'; b.setAttribute('aria-pressed', String(k === s));
      if (lock) { b.disabled = true; b.title = SUBJ[k][1] + '학년부터'; b.style.opacity = '.45'; }
      b.onclick = function () { var d = data(); d.s = k; S(LS, d); home(); };
      sp.append(b);
    });
    gc.append(sp);
    if (g && g < 3) gc.append(el('p', 'muted small', '영어·과학·사회는 3학년부터 배워요.'));
    app.append(gc);
    var pc = el('div', 'card'), cal = el('div', 'card');
    app.append(pc, cal); calendar(cal);
    if (!g) { pc.append(el('p', 'muted', '학년을 고르면 오늘 풀 내용을 골라 드려요.')); return; }
    if (g < SUBJ[s][1]) { s = 'math'; }
    pc.append(el('p', 'muted small', '오늘 풀 내용을 고르는 중이에요…'));
    var srcP = source(s);
    srcP.then(function (src) { return src.status().then(function (st) { return [src, st]; }); }).then(function (a) {
      var src = a[0], st = a[1], rec = getRec(s, today), NM = SUBJ[s][0];
      pc.replaceChildren();
      if (rec && rec.done) { summary(pc, src, rec, true); return; }
      if (!rec || !rec.plan || !rec.plan.length || rec.g !== g) {
        var p = makePlan(src, g, st); rec = { g: g, plan: p.ids, kinds: p.kinds, ans: [], done: false }; putRec(s, today, rec);
      }
      pc.append(el('h2', '', '오늘의 ' + NM + ' ' + rec.plan.length + '가지 · ' + rec.plan.length * PER + '문제'));
      var ul = el('ul', 'plan');
      rec.plan.forEach(function (id) {
        var k = (rec.kinds || {})[id] || 'n', li = el('li');
        li.append(el('span', 'tag ' + k, k === 'r' ? '다시 보기' : k === 'k' ? '다지기' : '다음 내용'), el('span', '', src.name(id)));
        ul.append(li);
      });
      pc.append(ul);
      var empty = !Object.keys(st).length;
      if (empty) pc.append(el('p', 'muted small', '아직 ' + NM + ' 진단 기록이 없어서 학년 순서대로 골랐어요. 진단을 먼저 하면 아이에게 꼭 맞는 내용이 나와요.'));
      var go = el('button', 'btn wide', rec.ans.length ? '이어서 풀기 (' + rec.ans.length + '/' + rec.plan.length * PER + ')' : '✏️ 오늘의 ' + NM + ' 시작');
      go.type = 'button'; go.onclick = function () { run(src, rec); }; pc.append(go);
      if (empty) { var dg = el('a', '', NM + ' 진단 먼저 하기 →'); dg.href = src.diag(g); var p2 = el('p', 'small'); p2.append(dg); pc.append(p2); }
    }).catch(function () { pc.replaceChildren(el('p', 'muted', '문제를 불러오지 못했어요. 새로고침해 주세요.')); });
  }

  function run(src, rec) {
    var s = src.s, key = ymd(), qs = src.questions(rec.plan, key), i = rec.ans.length, t0 = Date.now() - (rec.min || 0) * 60000;
    if (i >= qs.length) i = 0;
    app.replaceChildren();
    var card = el('div', 'card'); app.append(el('h1', '', '📅 오늘의 ' + SUBJ[s][0]), card);
    function show() {
      if (i >= qs.length) return finish();
      var q = qs[i]; card.replaceChildren();
      var top = el('div', 'top2'), mins = Math.floor((Date.now() - t0) / 60000);
      top.append(el('span', '', (i + 1) + ' / ' + qs.length), el('span', '', '⏱ ' + mins + '분 · 목표 20분'));
      var bar = el('div', 'bar'), bi = el('i'); bi.style.width = Math.round(i / qs.length * 100) + '%'; bar.append(bi);
      var qq = el('div', 'q'); qq.innerHTML = q.q;
      var ch = el('div', 'ch' + (s === 'math' ? '' : ' long')), fb = el('p', 'fb'); fb.setAttribute('aria-live', 'polite');
      var done = false;
      q.ch.forEach(function (t) {
        var b = el('button', '', t); b.type = 'button';
        b.onclick = function () {
          if (done) return; done = true;
          var ok = t === q.a; b.classList.add(ok ? 'ok' : 'no');
          if (!ok) Array.prototype.forEach.call(ch.children, function (x) { if (x.textContent === q.a) x.classList.add('ok'); });
          fb.textContent = ok ? '⭕ 맞았어요!' : '❌ 정답은 “' + q.a + '”예요.';
          practice(q.c, ok);
          rec.ans = (rec.ans || []).concat([[q.c, ok ? 1 : 0]]); rec.min = Math.round((Date.now() - t0) / 60000);
          if (!rec.extra) putRec(s, key, rec);
          i++;
          var nx = el('button', 'btn wide', i >= qs.length ? '결과 보기' : '다음 문제 →'); nx.type = 'button'; nx.onclick = show; card.append(nx); nx.focus();
        };
        ch.append(b);
      });
      card.append(top, bar, el('span', 'cname', src.short(q.c)), qq, ch, fb);
      var stop = el('button', 'btn sub', '그만하고 나중에 이어서'); stop.type = 'button'; stop.style.marginTop = '14px'; stop.onclick = home;
      card.append(stop);
    }
    function finish() {
      if (!rec.extra) { rec.done = true; putRec(s, key, rec); }
      card.replaceChildren(); summary(card, src, rec, !!rec.extra);
      var cal = el('div', 'card'); app.append(cal); calendar(cal);
    }
    show();
  }

  function summary(box, src, rec, again) {
    var s = src.s, ok = rec.ans.filter(function (a) { return a[1]; }).length;
    if (window.URIAI_XP && !document.querySelector('.xp-chip')) { var xs = el('span'); box.append(xs); window.URIAI_XP.chip(xs); xs.remove(); }
    box.append(el('h2', '', (rec.extra ? '✏️ 더 풀기 끝! ' : '⭐ 오늘의 ' + SUBJ[s][0] + ' 끝! ') + rec.ans.length + '문제 중 ' + ok + '개 맞혔어요' + (rec.min ? ' (' + rec.min + '분)' : '')));
    var ul = el('ul', 'res');
    rec.plan.forEach(function (id) {
      var a = rec.ans.filter(function (x) { return x[0] === id; }), o = a.filter(function (x) { return x[1]; }).length;
      var li = el('li'), lk = el('a', '', src.short(id)); lk.href = src.link(id);
      li.append(lk, el('span', '', o + '/' + a.length + (a.length && o / a.length >= 0.8 ? ' ✓' : ' · 내일 다시')));
      ul.append(li);
    });
    box.append(ul, el('p', 'muted small', s === 'math' ? '최근 6문제 중 5개 이상 맞힌 개념은 개념 지도에서 "앎"으로 바뀌고, 아직인 개념은 "다시 볼 개념"으로 내일 다시 나와요.' : '최근 6문제 중 5개 이상 맞힌 내용은 "앎"으로 보고, 아직인 내용은 내일 다시 나와요.'));
    var row = el('div', 'row');
    if (s === 'math') { var tt = el('a', 'btn sub', '🧭 개념 지도에서 보기'); tt.href = './techtree-math.html'; row.append(tt); }
    var rp = el('a', 'btn sub', '👪 부모 보고서'); rp.href = './report.html'; row.append(rp);
    var others = ORDER.filter(function (k) { return k !== s && grade() >= SUBJ[k][1] && !(getRec(k, ymd()) || {}).done; });
    if (others.length && !rec.extra) {
      var nx = el('button', 'btn', SUBJ[others[0]][2] + ' 다음 과목: ' + SUBJ[others[0]][0]); nx.type = 'button';
      nx.onclick = function () { var d = data(); d.s = others[0]; S(LS, d); home(); };
      row.append(nx);
    }
    if (again) {
      var more = el('button', 'btn sub', '✏️ 더 풀기 (도장과 별개)'); more.type = 'button';
      more.onclick = function () {
        src.status().then(function (st) {
          var avoid = {}; rec.plan.forEach(function (id) { avoid[id] = 1; });
          var p = makePlan(src, grade(), st, avoid); if (!p.ids.length) p = makePlan(src, grade(), st);
          run(src, { plan: p.ids, kinds: p.kinds, ans: [], extra: true });
        });
      };
      row.append(more);
    }
    box.append(row);
  }

  home();
})();
