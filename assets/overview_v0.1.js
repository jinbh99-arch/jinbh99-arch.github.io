/* 우리아이레벨테스트 · '우리 아이 지금' 진단 요약 v0.1 (2026-12-12)
   부모의 네 가지 질문에 과목마다 답한다: ① 학교 공부를 따라가나(신호등) ② 어느 수준인가(탄탄·도전 중)
   ③ 뭐가 부족한가(개념트리에서 거슬러 올라간 뿌리 개념) ④ 어떻게 도울까(집에서 물어보기·해 보기)
   - 지금 학기: 3~8월 1학기, 9~2월 2학기. 학년은 아이 등록 학년 → 오늘의 공부 학년 → 최근 점검 학년 순.
   - 수학: 개념 300개 상태(URIAI_Records: 점검·진단·풀이·오답노트, 최근 6번 중 80% 규칙).
   - 국어·영어·과학·사회: 점검 항목 상태(점검 결과 + 진단 + 풀이 기록).
   - 범위: 지난 학년 + 이번 학년 지금 학기까지 배운 것. 기록은 이 기기 밖으로 보내지 않는다. */
(function (root) {
  'use strict';
  var SUBJ = [['math', '수학', 'data/math_checks_v1.1.json', 1, '🔢'], ['korean', '국어', 'data/korean_checks_v1.0.json', 1, '📖'], ['english', '영어', 'data/english_checks_v1.0.json', 3, '🔤'], ['science', '과학', 'data/science_checks_v1.1.json', 3, '🔬'], ['social', '사회', 'data/social_checks_v1.0.json', 3, '🌏']];
  function J(k, d) { try { var v = JSON.parse(localStorage.getItem(k) || 'null'); return v == null ? d : v; } catch (e) { return d; } }
  function nowSem(d) { d = d || new Date(); var m = d.getMonth() + 1; return m >= 3 && m <= 8 ? 1 : 2; }
  function ord(g, s) { return g * 10 + (s || 0); }
  function gname(g, s) { return g + '학년' + (s ? ' ' + s + '학기' : ''); }

  function guessGrade() {
    var K = root.URIAI_Children, c = K && K.active(); if (c && c.grade) return c.grade;
    var d = J('uriai-daily-v1', {}); if (d && d.g) return Number(d.g);
    for (var g = 6; g >= 1; g--) { var st = J('uriai-check-' + g, null); if (st && Object.keys(st).length) return g; }
    return 0;
  }

  /* 다른 과목 항목 상태: 'known' | 'review' (기록 없으면 없음) */
  function itemStatus(s, items) {
    var out = {}, pr = J('uriai-practice-v1', {}) || {};
    for (var g = 1; g <= 6; g++) {
      var st = J('uriai-check-' + s + '-' + g, {}) || {};
      items.forEach(function (x) {
        if (x.grade !== g) return; var v = st[x.id], q = st['q:' + x.id];
        if (v === 'good') out[x.id] = q === 'wrong' || q === 'pwrong' ? 'review' : 'known';
        else if (v === 'unsure' || v === 'no') out[x.id] = 'review';
        else if (q === 'ok') out[x.id] = 'known'; else if (q === 'wrong' || q === 'pwrong') out[x.id] = 'review';
      });
      var dh = J('uriai-diag-' + s + g + '-v1', []);
      if (Array.isArray(dh) && dh[0] && dh[0].st) Object.keys(dh[0].st).forEach(function (id) {
        var r = dh[0].st[id].res; if (r === 'known' || r === 'aKnown') out[id] = out[id] || 'known'; else if (r === 'unknown' || r === 'aUnknown') out[id] = 'review';
      });
    }
    items.forEach(function (x) { // 직접 푼 기록이 3번 이상이면 최근 6번 중 80% 규칙으로 덮어씀
      var h = pr[x.id]; if (!Array.isArray(h) || !h.length) return; var w = h.slice(-6);
      if (w.length >= 3) out[x.id] = w.filter(function (e) { return e[1]; }).length / w.length >= 0.8 ? 'known' : 'review';
      else out[x.id] = w[w.length - 1][1] ? 'known' : 'review';
    });
    return out;
  }

  /* 한 과목 요약 */
  function summarize(units, ST, PRE, G, S, extra) {
    // units: [{id, g, sem, name, ask, home, link}]
    var cur = ord(G, S), scope = units.filter(function (u) { return u.g === G - 1 || (u.g === G && (!u.sem || u.sem <= S)); });
    if (G === 1) scope = units.filter(function (u) { return u.g === 1 && (!u.sem || u.sem <= S); });
    var known = 0, review = 0, none = 0;
    scope.forEach(function (u) { var v = ST[u.id]; if (v === 'known' || v === 'likely') known++; else if (v === 'review') review++; else none++; });
    var checked = known + review, any = Object.keys(ST).length > 0;
    // 뿌리 개념: 복습할 개념 중 앞 개념에 복습할 것이 없는 것 (앞 학년·앞 학기 순)
    var by = {}; units.forEach(function (u) { by[u.id] = u; });
    var rev = units.filter(function (u) { return ST[u.id] === 'review'; });
    var roots = rev.filter(function (u) { return !(PRE[u.id] || []).some(function (p) { return ST[p] === 'review'; }); });
    roots.sort(function (a, b) { return ord(a.g, a.sem) - ord(b.g, b.sem) || units.indexOf(a) - units.indexOf(b); });
    var behind = roots.filter(function (u) { return u.g < G; }).length;
    var light;
    if (checked < 3) light = any ? ['⚪', '조금만 확인했어요', 'w'] : ['⚪', '아직 확인 전이에요', 'w'];
    else if (behind && review / checked > 0.15) light = ['🔴', '앞 학년 내용부터 막혀요', 'r'];
    else if (review / checked > 0.25 || behind) light = ['🟡', '일부 막힌 곳이 있어요', 'y'];
    else light = ['🟢', '잘 따라가고 있어요', 'g'];
    // 수준: 학년·학기 묶음마다 아는 비율
    var groups = {}, keys = [];
    units.forEach(function (u) { var k = ord(u.g, u.sem); if (!groups[k]) { groups[k] = { g: u.g, sem: u.sem, all: 0, k: 0, r: 0 }; keys.push(k); } var gr = groups[k], v = ST[u.id]; gr.all++; if (v === 'known' || v === 'likely') gr.k++; else if (v === 'review') gr.r++; });
    keys.sort(function (a, b) { return a - b; });
    var solid = null, chal = null;
    keys.forEach(function (k) { var gr = groups[k]; if (gr.k + gr.r >= Math.max(2, gr.all * 0.5) && gr.k / gr.all >= 0.7 && k <= cur + 10) solid = gr; });
    keys.forEach(function (k) { var gr = groups[k]; if (!chal && (gr.r || gr.k) && gr !== solid && (!solid || k > ord(solid.g, solid.sem))) chal = gr; });
    if (!chal && solid) { var nk = keys.filter(function (k) { return k > ord(solid.g, solid.sem); })[0]; if (nk) chal = groups[nk]; }
    return { light: light, known: known, review: review, none: none, scope: scope.length, checked: checked, roots: roots.slice(0, 3).map(function (u) { return u; }), rootN: roots.length, solid: solid, chal: chal, any: any };
  }

  function compute(opt) {
    opt = opt || {};
    var G = opt.grade || guessGrade(), S = nowSem();
    var C = root.URIAI_CONCEPTS, R = root.URIAI_Records, K = root.URIAI_Children, act = K && K.active();
    var jobs = SUBJ.map(function (s) { return fetch(s[2]).then(function (r) { return r.json(); }).then(function (d) { return d.items || []; }).catch(function () { return []; }); });
    jobs.push(R ? R.collect(act ? act.name : '') : Promise.resolve({ status: {} }));
    return Promise.all(jobs).then(function (all) {
      var REC = all[5], out = { grade: G, sem: S, subjects: [] };
      if (!G) return out;
      SUBJ.forEach(function (s, i) {
        if (G < s[3]) return;
        var items = all[i], res;
        if (s[0] === 'math') {
          if (!C) return;
          var home = {}; items.forEach(function (x) { (x.concepts || []).forEach(function (cid) { home[cid] = home[cid] || x.home; }); });
          C.concepts.forEach(function (c) { (c.checks || []).forEach(function (ck) { var it = items.filter(function (x) { return x.id === ck; })[0]; if (it && !home[c.id]) home[c.id] = it.home; }); });
          var units = C.concepts.map(function (c) { return { id: c.id, g: c.grade, sem: c.semester || 0, name: c.name, ask: c.ask, answer: c.answer, home: home[c.id] || '', link: './concept-math.html?k=' + encodeURIComponent(c.unit_key) }; });
          res = summarize(units, REC.status || {}, R ? R.PRE : {}, G, S);
          res.tree = './techtree-math.html';
        } else {
          var units2 = items.map(function (x) { return { id: x.id, g: x.grade, sem: x.semester || 0, name: x.can_do, ask: x.question, home: x.home || (x.prereq && x.prereq.tip) || '', link: './concept-' + s[0] + '.html' }; });
          // 앞 항목: 같은 단원·앞 순서, 또는 prereq 단원
          var PRE = {};
          items.forEach(function (x, j) {
            var p = x.prereq || {}, f = [];
            if (p.unit) f = items.filter(function (y, k) { return k < j && y.grade === p.grade && (y.unit.indexOf(p.unit) >= 0 || p.unit.indexOf(y.unit) >= 0); });
            if (!f.length) f = items.filter(function (y, k) { return k < j && y.unit === x.unit; }).slice(-1);
            PRE[x.id] = f.map(function (y) { return y.id; });
          });
          res = summarize(units2, itemStatus(s[0], items), PRE, G, S);
          res.tree = './concept-' + s[0] + '.html';
        }
        res.key = s[0]; res.name = s[1]; res.icon = s[4];
        res.diag = s[0] === 'math' ? './diag-math.html?g=' + G : './diag-subject.html?s=' + s[0] + '&g=' + G;
        res.check = './index.html?' + (s[0] === 'math' ? '' : 'subject=' + s[0] + '&') + 'grade=' + G;
        out.subjects.push(res);
      });
      return out;
    });
  }
  root.URIAI_Overview = { compute: compute, guessGrade: guessGrade, nowSem: nowSem, gname: gname };
})(window);
