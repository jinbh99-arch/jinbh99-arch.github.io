/* 우리아이레벨테스트 · 공통 기록 모으기 v0.1 (2026-12-10)
   연동 규칙 v0.1: 모든 기록을 {concept, source, at, result, est, detail} 한 모양으로 모은다.
   - check    : 점검(uriai-check-{g}) — 점검 항목을 그 항목의 개념들로 펼침(추정)
   - diag     : 수학 진단(uriai-diag-math{g}-v1)
   - practice : 단원 카드 문제 풀기(uriai-practice-v1)
   - wrong    : 오답노트(같은 github.io 주소의 uri-wrong-answer-qa 앱 IndexedDB, 읽기만 함)
   원래 기록은 바꾸지 않는다. 필요: assets/concepts_math_v0.9.js 먼저 로드. */
(function (root) {
  'use strict';
  var C = root.URIAI_CONCEPTS || { concepts: [], edges: [] };
  var by = {}, byCheck = {}, PRE = {};
  C.concepts.forEach(function (c) { by[c.id] = c; (c.checks || []).forEach(function (x) { (byCheck[x] = byCheck[x] || []).push(c.id); }); });
  C.edges.forEach(function (e) { (PRE[e.to] = PRE[e.to] || []).push(e.from); });

  /* 오답노트 개념 번호 → 레벨테스트 개념 번호 */
  var WRONG_MAP = {
    'math.fraction.meaning': 'c36', 'math.unit.fraction': 'c181', 'math.fraction.comparison': 'c37',
    'math.fraction.equivalence': 'c61', 'math.common.denominator': 'c260', 'math.fraction.add.same_den': 'c51',
    'math.equal.units.add': 'c51', 'math.fraction.add.diff_den': 'c64', 'math.fraction.numberline': 'c36'
  };
  var WRONG_DB = 'uriaimath-github-qa-v224-only';

  function J(k, d) { try { var v = JSON.parse(localStorage.getItem(k) || 'null'); return v == null ? d : v; } catch (e) { return d; } }
  function day(t) { var d = new Date(t); return isNaN(d) ? '' : d.toISOString().slice(0, 10); }
  function mapWrong(id) { if (!id) return ''; if (/^c\d+$/.test(id) && by[id]) return id; return WRONG_MAP[id] || ''; }

  function localEvents() {
    var ev = [];
    function push(cid, at, r, src, est, detail) { if (by[cid]) ev.push({ concept: cid, at: at || '', result: r, source: src, est: !!est, detail: detail || null }); }
    for (var g = 1; g <= 6; g++) {
      var st = J('uriai-check-' + g, {});
      Object.keys(st).forEach(function (k) {
        if (!/^m\d-\d+$/.test(k)) return; var v = st[k], cs = byCheck[k] || [];
        cs.forEach(function (cid) { push(cid, '', v === 'good' ? 1 : v === 'unsure' ? 0.5 : 0, 'check', true, { item: k }); });
        (Array.isArray(st['h:' + k]) ? st['h:' + k] : []).forEach(function (h) { cs.forEach(function (cid) { push(cid, h[0], h[1] ? 1 : 0, 'check', true, { item: k }); }); });
      });
      J('uriai-diag-math' + g + '-v1', []).forEach(function (rec) {
        var at = day(rec.at), s = rec.st || {};
        Object.keys(s).forEach(function (cid) {
          var r = s[cid].res; if (s[cid].seed || !r) return;
          if (r === 'known' || r === 'unknown') push(cid, at, r === 'known' ? (s[cid].shaky ? 0.5 : 1) : 0, 'diag', false);
          else push(cid, at, r === 'aKnown' ? 1 : 0, 'diag', true);
        });
      });
    }
    var pr = J('uriai-practice-v1', {});
    Object.keys(pr).forEach(function (cid) { (pr[cid] || []).forEach(function (h) { push(cid, h[0], h[1] ? 1 : 0, 'practice', false); }); });
    return ev;
  }

  /* 오답노트 기록 읽기. 앱을 한 번도 안 쓴 기기에서는 빈 DB를 만들지 않도록 먼저 목록을 확인한다. */
  function wrongNotes() {
    return new Promise(function (resolve) {
      var done = false; function fin(v) { if (!done) { done = true; resolve(v); } }
      setTimeout(function () { fin([]); }, 2500);
      try {
        if (!root.indexedDB || !indexedDB.databases) return fin([]);
        indexedDB.databases().then(function (list) {
          if (!list.some(function (d) { return d.name === WRONG_DB; })) return fin([]);
          var rq = indexedDB.open(WRONG_DB);
          rq.onerror = function () { fin([]); };
          rq.onsuccess = function () {
            var db = rq.result;
            try {
              if (!db.objectStoreNames.contains('mistakes')) { db.close(); return fin([]); }
              var g = db.transaction('mistakes', 'readonly').objectStore('mistakes').getAll();
              g.onsuccess = function () { db.close(); fin(Array.isArray(g.result) ? g.result : []); };
              g.onerror = function () { db.close(); fin([]); };
            } catch (e) { db.close(); fin([]); }
          };
        }).catch(function () { fin([]); });
      } catch (e) { fin([]); }
    });
  }
  function wrongEvents(rows) {
    var ev = [];
    rows.forEach(function (r) {
      if (!r || r.subject !== 'math') return; var cid = mapWrong(r.conceptId); if (!cid) return;
      var d = { text: String(r.problemText || '').slice(0, 80), grade: r.gradeAtEntry || null, id: r.id };
      ev.push({ concept: cid, at: day(r.createdAt), result: 0, source: 'wrong', est: false, detail: d });
      (r.practiceHistory || []).forEach(function (h) { if (h && h.at && typeof h.matchesExample === 'boolean') ev.push({ concept: cid, at: day(h.at), result: h.matchesExample ? 1 : 0, source: 'wrong', est: false, detail: d }); });
      (r.generalRetryHistory || []).forEach(function (h) { if (h && h.at && typeof h.matchesExample === 'boolean') ev.push({ concept: cid, at: day(h.at), result: h.matchesExample ? 1 : 0, source: 'wrong', est: false, detail: d }); });
    });
    return ev;
  }

  /* 판단(2026-12-11 바꿈): 직접 푼 기록이 있으면 그것만, 없으면 추정 기록으로.
     - 최근 기록이 3개 이상이면 최근 6개 중 80% 이상(6개면 5개, 3개면 3개) 맞혀야 앎
     - 기록이 1~2개(진단 결과 등)면 가장 최근 기록이 맞음이면 앎 */
  function status(ev) {
    var g = {}; ev.forEach(function (e) { (g[e.concept] = g[e.concept] || []).push(e); });
    var out = {};
    Object.keys(g).forEach(function (cid) {
      var a = g[cid], d = a.filter(function (e) { return !e.est; }), use = (d.length ? d : a).slice();
      use.sort(function (x, y) { return x.at < y.at ? -1 : x.at > y.at ? 1 : 0; });
      var w = use.slice(-6), good;
      if (w.length >= 3) { var sum = 0; w.forEach(function (e) { sum += e.result === 1 ? 1 : 0; }); good = sum / w.length >= 0.8; }
      else good = w[w.length - 1].result === 1;
      out[cid] = good ? (d.length ? 'known' : 'likely') : 'review';
    });
    return out;
  }

  root.URIAI_Records = {
    WRONG_MAP: WRONG_MAP, PRE: PRE, by: by,
    localEvents: localEvents, wrongNotes: wrongNotes, wrongEvents: wrongEvents, status: status,
    /* 모두 모아서 {events, wrong(오답노트 원본 행), status} */
    /* childName을 주면 오답노트에서 그 별명으로 적힌 기록만(그런 기록이 하나도 없으면 전부) */
    collect: function (childName) {
      return wrongNotes().then(function (rows) {
        if (childName && rows.some(function (r) { return r && r.childNickname === childName; })) rows = rows.filter(function (r) { return r && r.childNickname === childName; });
        var ev = localEvents().concat(wrongEvents(rows));
        return { events: ev, wrong: rows, status: status(ev) };
      });
    }
  };
})(window);
