/* 우리아이레벨테스트 · 레벨업(XP) v0.1 (2026-12-12, jin 의견 반영: 개념트리 기준)
   같은 문제를 많이 푼다고 오르지 않는다. 개념(수학 개념 c##, 다른 과목 점검 항목 k3-1 등)마다
   '다른 날 맞힌 횟수'를 세고, 개념이 새 단계로 자랄 때만 경험치(XP)를 준다.
   - 하루에 그 개념의 첫 답만 센다: 맞으면 +1일, 틀리면 −2일(0 아래로 안 내려감) — 레벨 설계안 v1.5 규칙
   - 단계: 1일 🌱 새싹 · 3일 🌿 자라는 중 · 6일 💪 단단해요 · 9일 🏆 완벽해요
   - 단계에 처음 오르면 XP = 기본 × (1, 2, 3, 4). 기본 = 10 + 5 × 학년 (높은 학년 개념일수록 큼)
   - 습관 보너스: 오늘의 공부 한 과목 끝내기 +20, 3일↑ 연속 +10, 7일↑ 연속 +30
   - 레벨 L → L+1에 필요한 XP = 50 + 25 × L (레벨이 높을수록 많이 필요)
   읽는 기록: 'uriai-practice-v1'(오늘의 공부·단원 카드), 'uriai-check-*'의 h:(다른 과목 확인문제), 'uriai-diag-*-v1'(진단에서 직접 확인한 개념), 'uriai-daily-v1'(끝낸 과목)
   원래 기록은 오래되면 잘리므로, 개념별로 센 결과를 'uriai-xp-v1'에 남기고 이미 센 날은 다시 세지 않는다.
   'uriai-xp-v1' = {c:{개념:{n,best,last}}, days:{날짜:{cx,bx,first,ok,doneN,subj}}, badges, seenLv, rewards, recent} — 아이별로 바뀜.
   이 기기 밖으로 아무것도 보내지 않는다. */
(function (root) {
  'use strict';
  var LS = 'uriai-xp-v1';
  var SUBJ = { math: '수학', korean: '국어', english: '영어', science: '과학', social: '사회' };
  var PFX = { k: 'korean', e: 'english', s: 'science', c: 'social', m: 'math' };
  var STAGES = [[1, '🌱', '새싹'], [3, '🌿', '자라는 중'], [6, '💪', '단단해요'], [9, '🏆', '완벽해요']];
  var CC = root.URIAI_CONCEPTS, CBY = {};
  if (CC) CC.concepts.forEach(function (c) { CBY[c.id] = c; });

  function J(k, d) { try { var v = JSON.parse(localStorage.getItem(k) || 'null'); return v == null ? d : v; } catch (e) { return d; } }
  function S(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  function ymd(d) { d = d || new Date(); return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); }
  function okd(d) { return typeof d === 'string' && /^\d{4}-\d\d-\d\d$/.test(d); }
  function keys() { var a = []; try { for (var i = 0; i < localStorage.length; i++) a.push(localStorage.key(i)); } catch (e) {} return a; }
  function addDays(key, n) { var p = key.split('-'), d = new Date(+p[0], +p[1] - 1, +p[2] + n); return ymd(d); }

  /* 개념 정보: 과목·학년 */
  function info(id) {
    if (/^c\d+$/.test(id)) { var c = CBY[id]; return c ? { s: 'math', g: c.grade, sem: +(String(c.unit_key || '').split(' ')[0].split('-')[1]) || 0, name: c.name } : (CC ? null : { s: 'math', g: 3, sem: 0 }); }
    var m = /^([kescm])(\d)-\d+$/.exec(id); if (!m || m[1] === 'm') return null;
    return { s: PFX[m[1]], g: +m[2], sem: 0 };
  }
  function base(g) { return 10 + 5 * (g || 1); }
  function stageOf(n) { var s = 0; STAGES.forEach(function (x, i) { if (n >= x[0]) s = i + 1; }); return s; }
  function need(L) { return 50 + 25 * L; }
  function levelOf(xp) { var L = 1, rest = xp; while (L < 99 && rest >= need(L)) { rest -= need(L); L++; } return { lv: L, into: rest, need: L < 99 ? need(L) : 0 }; }
  var TITLES = [[1, '🌱', '새싹'], [5, '🌿', '떡잎'], [10, '🐣', '꼬마 탐험가'], [15, '🚲', '씩씩한 탐험가'], [20, '🧭', '길 찾는 탐험가'], [30, '🔭', '별 보는 학자'], [40, '🚀', '우주 탐험가'], [50, '🏰', '지혜의 성주'], [70, '🐉', '전설의 공부왕']];
  function title(L) { var t = TITLES[0]; TITLES.forEach(function (x) { if (L >= x[0]) t = x; }); return { icon: t[1], name: t[2], next: (TITLES.filter(function (x) { return x[0] > L; })[0] || null) }; }

  var BADGES = [
    ['first', '🌱', '첫 새싹', '처음으로 개념 하나를 맞혔어요'],
    ['grow10', '🌿', '쑥쑥 10', '자라는 중(🌿) 개념이 10개가 됐어요'],
    ['solid1', '💪', '첫 단단', '다른 날 6번 맞힌 개념이 생겼어요'],
    ['solid10', '💪', '단단 10', '단단해요(💪) 개념이 10개가 됐어요'],
    ['master1', '🏆', '첫 완벽', '다른 날 9번 맞힌 개념이 생겼어요'],
    ['master10', '👑', '완벽 10', '완벽해요(🏆) 개념이 10개가 됐어요'],
    ['daily1', '⭐', '첫 도장', '오늘의 공부를 처음 끝냈어요'],
    ['streak3', '🔥', '3일 연속', '오늘의 공부를 3일 이어서 했어요'],
    ['streak7', '🔥', '7일 연속', '오늘의 공부를 일주일 이어서 했어요'],
    ['streak30', '🏅', '30일 연속', '한 달 동안 하루도 안 빠졌어요'],
    ['diag1', '🔍', '첫 진단', '진단을 처음 끝냈어요'],
    ['lv10', '🐣', '레벨 10', '레벨 10에 올랐어요']
  ];

  /* 기록 모으기: 개념 → 날짜 → 그날 첫 답(1/0) */
  function gather() {
    var by = {}, diagDays = {};
    function put(id, d, r) { if (!okd(d) || !info(id)) return; var x = (by[id] = by[id] || {}); if (!(d in x)) x[d] = r ? 1 : 0; }
    var pr = J('uriai-practice-v1', {});
    Object.keys(pr || {}).forEach(function (id) { (Array.isArray(pr[id]) ? pr[id] : []).forEach(function (h) { if (h) put(id, h[0], h[1]); }); });
    keys().forEach(function (k) {
      if (/^uriai-check-[a-z]+-\d$/.test(k)) {
        var st = J(k, {}); if (!st || typeof st !== 'object') return;
        Object.keys(st).forEach(function (x) { if (x.indexOf('h:') === 0 && Array.isArray(st[x])) st[x].forEach(function (h) { if (h) put(x.slice(2), h[0], h[1] === 1); }); });
      } else if (/^uriai-diag-[a-z]+\d-v1$/.test(k)) {
        var a = J(k, []); if (!Array.isArray(a)) return;
        a.forEach(function (r) {
          if (!r || !r.at) return; var d = ymd(new Date(r.at)); if (!okd(d)) return;
          if (r.report) diagDays[d] = (diagDays[d] || 0) + 1;
          var s = r.st || {}; Object.keys(s).forEach(function (id) { var v = s[id] || {}; if (!v.seed && (v.res === 'known' || v.res === 'unknown')) put(id, d, v.res === 'known' && !v.shaky); });
        });
      }
    });
    var dd = J('uriai-daily-v1', {}) || {}, sj = { math: dd.days || {} }, done = {};
    Object.keys(dd.subj || {}).forEach(function (s) { sj[s] = dd.subj[s] || {}; });
    Object.keys(sj).forEach(function (s) { Object.keys(sj[s]).forEach(function (d) { var r = sj[s][d]; if (r && r.done && okd(d)) (done[d] = done[d] || []).push(s); }); });
    return { by: by, done: done, diag: diagDays };
  }

  function state() {
    var st = J(LS, {}); if (!st || typeof st !== 'object' || !st.c) st = { c: {}, days: {}, badges: {}, rewards: (st && st.rewards) || [], seenLv: st && st.seenLv };
    st.days = st.days || {}; st.badges = st.badges || {}; st.rewards = Array.isArray(st.rewards) ? st.rewards : []; st.recent = Array.isArray(st.recent) ? st.recent : [];
    var G = gather(), today = ymd();
    function D(d) { return (st.days[d] = st.days[d] || { cx: 0, bx: 0, first: 0, ok: 0, doneN: 0, subj: [] }); }
    /* 개념: 아직 안 센 날만 센다 */
    Object.keys(G.by).forEach(function (id) {
      var c = st.c[id] || { n: 0, best: 0, last: '' }, inf = info(id), b = base(inf.g);
      Object.keys(G.by[id]).sort().forEach(function (d) {
        if (d <= c.last) return;
        var r = G.by[id][d], day = D(d); day.first++; if (r) day.ok++;
        c.n = r ? c.n + 1 : Math.max(0, c.n - 2); c.last = d;
        var sg = stageOf(c.n);
        while (c.best < sg) { c.best++; day.cx += b * c.best; st.recent.unshift({ id: id, s: c.best, d: d }); }
      });
      st.c[id] = c;
    });
    st.recent.sort(function (a, b) { return a.d < b.d ? 1 : a.d > b.d ? -1 : b.s - a.s; }); st.recent = st.recent.slice(0, 30);
    /* 습관 보너스: 날마다 다시 계산하고 큰 값 유지 */
    Object.keys(G.done).forEach(function (d) { var x = D(d); x.doneN = Math.max(x.doneN || 0, G.done[d].length); x.subj = (x.subj || []).concat(G.done[d]).filter(function (v, i, a) { return a.indexOf(v) === i; }); });
    Object.keys(G.diag).forEach(function (d) { D(d).diag = Math.max(D(d).diag || 0, G.diag[d]); });
    var run = 0, prev = '', best = 0;
    Object.keys(st.days).sort().forEach(function (d) {
      var x = st.days[d];
      if (x.doneN) { run = prev && addDays(prev, 1) === d ? run + 1 : 1; prev = d; if (run > best) best = run; }
      x.bx = Math.max(x.bx || 0, (x.doneN || 0) * 20 + (x.doneN ? (run >= 7 ? 30 : run >= 3 ? 10 : 0) : 0));
    });
    var total = 0, studied = 0, cnt = [0, 0, 0, 0, 0];
    Object.keys(st.days).forEach(function (d) { var x = st.days[d]; total += (x.cx || 0) + (x.bx || 0); if (x.first || x.doneN) studied++; });
    Object.keys(st.c).forEach(function (id) { cnt[stageOf(st.c[id].n)]++; });
    var reach = [0, 0, 0, 0, 0]; Object.keys(st.c).forEach(function (id) { for (var i = 1; i <= st.c[id].best; i++) reach[i]++; });
    var streak = 0, k = today; if (!(st.days[k] && st.days[k].doneN)) k = addDays(k, -1);
    while (st.days[k] && st.days[k].doneN) { streak++; k = addDays(k, -1); }
    var L = levelOf(total);
    var cond = { first: reach[1] > 0, grow10: reach[2] >= 10, solid1: reach[3] > 0, solid10: reach[3] >= 10, master1: reach[4] > 0, master10: reach[4] >= 10,
      daily1: Object.keys(st.days).some(function (d) { return st.days[d].doneN; }), streak3: best >= 3, streak7: best >= 7, streak30: best >= 30,
      diag1: Object.keys(st.days).some(function (d) { return st.days[d].diag; }), lv10: L.lv >= 10 };
    var fresh = [];
    BADGES.forEach(function (b) { if (cond[b[0]] && !st.badges[b[0]]) { st.badges[b[0]] = today; fresh.push(b[0]); } });
    var up = st.seenLv && L.lv > st.seenLv ? st.seenLv : 0;
    if (!st.seenLv) st.seenLv = L.lv;
    S(LS, st);
    var td = st.days[today] || { cx: 0, bx: 0, first: 0, ok: 0, doneN: 0, subj: [] };
    return { xp: total, lv: L.lv, into: L.into, need: L.need, title: title(L.lv), today: td, todayXp: (td.cx || 0) + (td.bx || 0),
      days: st.days, c: st.c, cnt: cnt, recent: st.recent, streak: streak, best: best, studied: studied,
      badges: st.badges, fresh: fresh, upFrom: up, rewards: st.rewards };
  }
  function seen(lv) { var st = J(LS, {}) || {}; st.seenLv = lv; S(LS, st); }
  function saveRewards(list) { var st = J(LS, {}) || {}; st.rewards = list; S(LS, st); }

  /* 작은 레벨 띠: 다른 화면 위에 붙인다 */
  function chip(ref, opt) {
    if (!ref || !ref.parentNode) return null;
    var s = state(), a = document.createElement('a');
    a.href = './level.html'; a.className = 'xp-chip';
    a.setAttribute('style', 'display:flex;align-items:center;gap:10px;text-decoration:none;color:#17263b;background:linear-gradient(90deg,#FFF6D8,#EAF4FF);border:1px solid #F1DFA6;border-radius:14px;padding:10px 14px;margin:12px 0 4px;font-weight:700');
    var pct = s.need ? Math.round(s.into / s.need * 100) : 100;
    a.innerHTML = '<span style="font-size:26px;line-height:1">' + s.title.icon + '</span><span style="flex:1;min-width:0"><span style="display:block;font-size:14px">Lv.' + s.lv + ' ' + s.title.name + ' <span style="color:#8a6a00;font-weight:800">· 오늘 +' + s.todayXp + ' XP</span></span>' +
      '<span style="display:block;height:8px;border-radius:99px;background:#fff;margin-top:5px;overflow:hidden"><i style="display:block;height:100%;width:' + pct + '%;background:linear-gradient(90deg,#FFB020,#FF7A45);border-radius:99px"></i></span></span><span style="font-size:13px;color:#516178;white-space:nowrap">' + (s.upFrom ? '🎉 레벨 업!' : '내 레벨 →') + '</span>';
    a.setAttribute('aria-label', '레벨 ' + s.lv + ', ' + s.title.name + ', 다음 레벨까지 ' + (s.need - s.into) + ' XP. 레벨 화면 열기');
    if (opt && opt.after) ref.parentNode.insertBefore(a, ref.nextSibling); else ref.parentNode.insertBefore(a, ref);
    return a;
  }

  root.URIAI_XP = { state: state, seen: seen, saveRewards: saveRewards, levelOf: levelOf, need: need, title: title, info: info, base: base, stageOf: stageOf,
    STAGES: STAGES, TITLES: TITLES, BADGES: BADGES, SUBJ: SUBJ, ymd: ymd, addDays: addDays, chip: chip };
})(window);
