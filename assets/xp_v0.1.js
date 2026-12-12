/* 우리아이레벨테스트 · 레벨업(XP) v0.1 (2026-12-12)
   게임처럼 공부할수록 XP(경험치)가 쌓이고 레벨이 오른다. 새 문제를 내지 않고, 이미 남는 기록에서 XP를 계산한다.
   - 문제 풀이: 'uriai-practice-v1'(오늘의 공부·단원 카드), 점검 확인문제('uriai-check-*'의 h: 기록) → 맞히면 +10, 틀려도 도전 +3 (하루 최대 300)
   - 오늘의 공부: 과목 하나 끝낼 때마다 +30, 18문제 이상 모두 맞히면 만점 +20 ('uriai-daily-v1')
   - 진단: 한 번 끝낼 때마다 +40 (하루 2번까지) ('uriai-diag-*-v1')
   - 연속 공부: 오늘의 공부를 3일 넘게 이어 가면 그날 +20, 7일 넘게면 +50
   원래 기록은 오래되면 잘려 나가므로, 날짜별 XP를 'uriai-xp-v1'에 남기고 지난 날은 줄어들지 않게 한다(큰 값 유지).
   'uriai-xp-v1' = {days:{날짜:{xp,ok,n}}, badges:{배지:날짜}, seenLv, rewards:[{id,lv,text,given}]} — 아이별로 바뀜(children_v0.1).
   이 기기 밖으로 아무것도 보내지 않는다. */
(function (root) {
  'use strict';
  var LS = 'uriai-xp-v1', CAP = 300;
  var SUBJ = { math: '수학', korean: '국어', english: '영어', science: '과학', social: '사회' };

  function J(k, d) { try { var v = JSON.parse(localStorage.getItem(k) || 'null'); return v == null ? d : v; } catch (e) { return d; } }
  function S(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  function ymd(d) { d = d || new Date(); return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); }
  function ok(d) { return typeof d === 'string' && /^\d{4}-\d\d-\d\d$/.test(d); }
  function keys() { var a = []; try { for (var i = 0; i < localStorage.length; i++) a.push(localStorage.key(i)); } catch (e) {} return a; }
  function addDays(key, n) { var p = key.split('-'), d = new Date(+p[0], +p[1] - 1, +p[2] + n); return ymd(d); }

  /* 레벨 L → L+1에 필요한 XP: 60 + 40×L (처음엔 빨리, 갈수록 천천히) */
  function need(L) { return 60 + 40 * L; }
  function levelOf(xp) { var L = 1, rest = xp; while (L < 99 && rest >= need(L)) { rest -= need(L); L++; } return { lv: L, into: rest, need: L < 99 ? need(L) : 0 }; }
  var TITLES = [[1, '🌱', '새싹'], [5, '🌿', '떡잎'], [10, '🐣', '꼬마 탐험가'], [15, '🚲', '씩씩한 탐험가'], [20, '🧭', '길 찾는 탐험가'], [30, '🔭', '별 보는 학자'], [40, '🚀', '우주 탐험가'], [50, '🏰', '지혜의 성주'], [70, '🐉', '전설의 공부왕']];
  function title(L) { var t = TITLES[0]; TITLES.forEach(function (x) { if (L >= x[0]) t = x; }); return { icon: t[1], name: t[2], next: (TITLES.filter(function (x) { return x[0] > L; })[0] || null) }; }

  var BADGES = [
    ['first', '✏️', '첫 문제', '처음으로 문제를 풀었어요'],
    ['daily1', '⭐', '첫 도장', '오늘의 공부를 처음 끝냈어요'],
    ['perfect', '💯', '만점', '오늘의 공부를 모두 맞혔어요'],
    ['streak3', '🔥', '3일 연속', '오늘의 공부를 3일 이어서 했어요'],
    ['streak7', '🔥', '7일 연속', '오늘의 공부를 일주일 이어서 했어요'],
    ['streak30', '🏅', '30일 연속', '한 달 동안 하루도 안 빠졌어요'],
    ['allsubj', '🌈', '모든 과목', '배우는 과목을 모두 한 번씩 끝냈어요'],
    ['diag1', '🔍', '첫 진단', '진단을 처음 끝냈어요'],
    ['ok100', '🎯', '100문제', '맞힌 문제가 100개가 됐어요'],
    ['ok500', '🏹', '500문제', '맞힌 문제가 500개가 됐어요'],
    ['days10', '📅', '10일 공부', '공부한 날이 10일이 됐어요'],
    ['lv10', '🐣', '레벨 10', '레벨 10에 올랐어요']
  ];

  /* 기록에서 날짜별로 다시 셈 */
  function compute() {
    var day = {};
    function D(k) { return (day[k] = day[k] || { ok: 0, n: 0, done: [], perfect: 0, diag: 0 }); }
    var pr = J('uriai-practice-v1', {});
    Object.keys(pr).forEach(function (id) { (Array.isArray(pr[id]) ? pr[id] : []).forEach(function (h) { if (h && ok(h[0])) { var d = D(h[0]); d.n++; if (h[1]) d.ok++; } }); });
    keys().forEach(function (k) {
      if (/^uriai-check-/.test(k)) {
        var st = J(k, {}); if (!st || typeof st !== 'object') return;
        Object.keys(st).forEach(function (x) { if (x.indexOf('h:') === 0 && Array.isArray(st[x])) st[x].forEach(function (h) { if (h && ok(h[0])) { var d = D(h[0]); d.n++; if (h[1] === 1) d.ok++; } }); });
      } else if (/^uriai-diag-[a-z]+\d-v1$/.test(k)) {
        var a = J(k, []); if (!Array.isArray(a)) return;
        a.forEach(function (r) { if (r && r.at && r.report) { var t = ymd(new Date(r.at)); if (ok(t)) D(t).diag++; } });
      }
    });
    var dd = J('uriai-daily-v1', {}) || {}, subj = { math: dd.days || {} };
    Object.keys(dd.subj || {}).forEach(function (s) { subj[s] = dd.subj[s] || {}; });
    Object.keys(subj).forEach(function (s) {
      Object.keys(subj[s]).forEach(function (k) {
        var r = subj[s][k]; if (!r || !r.done || !ok(k)) return;
        var d = D(k); d.done.push(s);
        var a = r.ans || [], o = a.filter(function (x) { return x[1]; }).length;
        if (a.length >= 18 && o === a.length) d.perfect++;
      });
    });
    var run = 0, prev = '';
    Object.keys(day).sort().forEach(function (k) {
      var d = day[k];
      if (d.done.length) { run = prev && addDays(prev, 1) === k ? run + 1 : 1; prev = k; } d.streak = d.done.length ? run : 0;
      d.xp = Math.min(CAP, d.ok * 10 + (d.n - d.ok) * 3) + d.done.length * 30 + d.perfect * 20 + Math.min(2, d.diag) * 40 + (d.streak >= 7 ? 50 : d.streak >= 3 ? 20 : 0);
    });
    return { day: day, subj: subj };
  }

  function streakNow(days) {
    var k = ymd(), n = 0;
    if (!(days[k] && days[k].doneN)) k = addDays(k, -1);
    while (days[k] && days[k].doneN) { n++; k = addDays(k, -1); }
    return n;
  }

  /* 계산해서 남기고, 지금 상태를 돌려준다 */
  function state() {
    var st = J(LS, {}); if (!st || typeof st !== 'object') st = {};
    st.days = st.days || {}; st.badges = st.badges || {}; st.rewards = Array.isArray(st.rewards) ? st.rewards : [];
    var c = compute(), today = ymd();
    Object.keys(c.day).forEach(function (k) {
      var d = c.day[k], o = st.days[k] || {};
      st.days[k] = { xp: Math.max(o.xp || 0, d.xp), ok: Math.max(o.ok || 0, d.ok), n: Math.max(o.n || 0, d.n), doneN: Math.max(o.doneN || 0, d.done.length), subj: (o.subj || []).concat(d.done).filter(function (x, i, a) { return a.indexOf(x) === i; }) };
    });
    var total = 0, okAll = 0, nAll = 0, studied = 0, best = 0, run = 0, prev = '', subjSeen = {};
    Object.keys(st.days).sort().forEach(function (k) {
      var d = st.days[k]; total += d.xp || 0; okAll += d.ok || 0; nAll += d.n || 0;
      if ((d.n || 0) > 0 || (d.doneN || 0) > 0) studied++;
      (d.subj || []).forEach(function (s) { subjSeen[s] = 1; });
      if (d.doneN) { run = prev && addDays(prev, 1) === k ? run + 1 : 1; prev = k; if (run > best) best = run; }
    });
    var L = levelOf(total), streak = streakNow(st.days), g = Number((J('uriai-daily-v1', {}) || {}).g) || 0;
    var avail = g && g < 3 ? ['math', 'korean'] : ['math', 'korean', 'english', 'science', 'social'];
    var anyPerfect = Object.keys(c.day).some(function (k) { return c.day[k].perfect; }), anyDiag = Object.keys(c.day).some(function (k) { return c.day[k].diag; });
    var cond = {
      first: nAll > 0, daily1: Object.keys(subjSeen).length > 0, perfect: anyPerfect, streak3: best >= 3, streak7: best >= 7, streak30: best >= 30,
      allsubj: avail.every(function (s) { return subjSeen[s]; }), diag1: anyDiag, ok100: okAll >= 100, ok500: okAll >= 500, days10: studied >= 10, lv10: L.lv >= 10
    };
    var fresh = [];
    BADGES.forEach(function (b) { if (cond[b[0]] && !st.badges[b[0]]) { st.badges[b[0]] = today; fresh.push(b[0]); } });
    var up = st.seenLv && L.lv > st.seenLv ? st.seenLv : 0;
    if (!st.seenLv) st.seenLv = L.lv;
    S(LS, st);
    return { xp: total, lv: L.lv, into: L.into, need: L.need, title: title(L.lv), today: st.days[today] || { xp: 0, ok: 0, n: 0, doneN: 0, subj: [] },
      days: st.days, streak: streak, best: best, studied: studied, ok: okAll, n: nAll, badges: st.badges, fresh: fresh, upFrom: up, rewards: st.rewards, avail: avail };
  }
  function seen(lv) { var st = J(LS, {}) || {}; st.seenLv = lv; S(LS, st); }
  function saveRewards(list) { var st = J(LS, {}) || {}; st.rewards = list; S(LS, st); }

  /* 작은 레벨 띠: 오늘의 공부 등 다른 화면 위에 붙인다 */
  function chip(ref, opt) {
    if (!ref || !ref.parentNode) return null;
    var s = state(), a = document.createElement('a');
    a.href = './level.html'; a.className = 'xp-chip';
    a.setAttribute('style', 'display:flex;align-items:center;gap:10px;text-decoration:none;color:#17263b;background:linear-gradient(90deg,#FFF6D8,#EAF4FF);border:1px solid #F1DFA6;border-radius:14px;padding:10px 14px;margin:12px 0 4px;font-weight:700');
    var pct = s.need ? Math.round(s.into / s.need * 100) : 100;
    a.innerHTML = '<span style="font-size:26px;line-height:1">' + s.title.icon + '</span><span style="flex:1;min-width:0"><span style="display:block;font-size:14px">Lv.' + s.lv + ' ' + s.title.name + ' <span style="color:#8a6a00;font-weight:800">· 오늘 +' + (s.today.xp || 0) + ' XP</span></span>' +
      '<span style="display:block;height:8px;border-radius:99px;background:#fff;margin-top:5px;overflow:hidden"><i style="display:block;height:100%;width:' + pct + '%;background:linear-gradient(90deg,#FFB020,#FF7A45);border-radius:99px"></i></span></span><span style="font-size:13px;color:#516178;white-space:nowrap">' + (s.upFrom ? '🎉 레벨 업!' : '내 레벨 →') + '</span>';
    a.setAttribute('aria-label', '레벨 ' + s.lv + ', ' + s.title.name + ', 다음 레벨까지 ' + (s.need - s.into) + ' XP. 레벨 화면 열기');
    if (opt && opt.after) ref.parentNode.insertBefore(a, ref.nextSibling); else ref.parentNode.insertBefore(a, ref);
    return a;
  }

  root.URIAI_XP = { state: state, seen: seen, saveRewards: saveRewards, levelOf: levelOf, need: need, title: title, TITLES: TITLES, BADGES: BADGES, SUBJ: SUBJ, ymd: ymd, addDays: addDays, chip: chip, CAP: CAP };
})(window);
