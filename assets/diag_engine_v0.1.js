/* 자동 진단 문제 고르기 규칙 v0.1 (2026-12-09)
   - 틀리면: 그 개념을 배우기 전에 알아야 하는 개념(앞 개념)으로 내려가 어디서 막히는지 찾습니다.
   - 맞히면: 앞 개념은 아는 것으로 보고, 끝난 뒤 시간이 남으면 다음 개념을 확인합니다.
   - 개념마다 2문제를 내고, 하나만 맞으면 1문제를 더 내서 정합니다. */
(function (root) {
  'use strict';
  function Engine(opt) {
    var self = this;
    this.by = {}; this.pre = {}; this.post = {};
    opt.concepts.forEach(function (c) { self.by[c.id] = c; });
    opt.edges.forEach(function (e) {
      if (!self.by[e.from] || !self.by[e.to]) return;
      (self.pre[e.to] = self.pre[e.to] || []).push(e.from);
      (self.post[e.from] = self.post[e.from] || []).push(e.to);
    });
    this.gen = opt.gen; this.grade = opt.grade; this.maxQ = opt.maxQ || 45; this.maxForward = opt.maxForward || 6;
    this.entries = opt.entries; // [{key, label, concepts:[id]}]
    this.st = {};      // id -> {res:'known'|'unknown'|'aKnown'|'aUnknown', tries:[bool], from:id}
    this.agenda = [];  // 앞쪽부터 꺼냄
    this.forwardDone = 0; this.forwardStarted = false;
    this.log = [];     // [{cid, q, a, picked, ok}]
    this.cur = null;   // {cid, tries:[]}
    this.entries.forEach(function (en) { en.concepts.forEach(function (id) { self.agenda.push({ id: id, from: null, entry: en.key }); }); });
  }
  Engine.prototype.testable = function (id) { return !!this.gen[id]; };
  Engine.prototype.resolved = function (id) { return !!(this.st[id] && this.st[id].res); };
  Engine.prototype.ancestors = function (id) {
    var out = {}, stack = [id], self = this;
    while (stack.length) { var x = stack.pop(); (self.pre[x] || []).forEach(function (p) { if (!out[p]) { out[p] = 1; stack.push(p); } }); }
    return Object.keys(out);
  };
  Engine.prototype.descendants = function (id) {
    var out = {}, stack = [id], self = this;
    while (stack.length) { var x = stack.pop(); (self.post[x] || []).forEach(function (p) { if (!out[p]) { out[p] = 1; stack.push(p); } }); }
    return Object.keys(out);
  };
  // 시험할 앞 개념(관찰형처럼 문제가 없으면 그 앞 개념으로 건너뜀)
  Engine.prototype.testablePre = function (id) {
    var self = this, out = [], seen = {};
    (function walk(x) { (self.pre[x] || []).forEach(function (p) { if (seen[p]) return; seen[p] = 1; if (self.testable(p)) out.push(p); else walk(p); }); })(id);
    // 가까운 것(학년·학기가 높은 것)부터
    return out.sort(function (a, b) { var A = self.by[a], B = self.by[b]; return (B.grade * 10 + B.semester) - (A.grade * 10 + A.semester); });
  };
  Engine.prototype.qCount = function () { return this.log.length; };
  Engine.prototype.next = function () {
    if (this.cur) return this.cur.q;
    if (this.qCount() >= this.maxQ) return null;
    var item;
    while ((item = this.agenda.shift())) {
      if (this.resolved(item.id) || !this.testable(item.id)) continue;
      break;
    }
    if (!item) item = this.pickForward();
    if (!item) return null;
    var q = this.gen[item.id]();
    this.st[item.id] = this.st[item.id] || { tries: [], from: item.from, entry: item.entry, forward: !!item.forward };
    this.cur = { cid: item.id, q: q };
    q.cid = item.id;
    return q;
  };
  Engine.prototype.pickForward = function () {
    if (this.forwardDone >= this.maxForward) return null;
    var self = this, cands = [];
    Object.keys(this.st).forEach(function (id) {
      if (self.st[id].res !== 'known') return;
      (self.post[id] || []).forEach(function (n) {
        var c = self.by[n];
        if (!c || c.grade !== self.grade || self.resolved(n) || !self.testable(n)) return;
        var ok = (self.pre[n] || []).every(function (p) { var s = self.st[p]; return !s || !s.res || s.res === 'known' || s.res === 'aKnown' || !self.testable(p); });
        var allKnown = (self.pre[n] || []).every(function (p) { var s = self.st[p]; return (s && (s.res === 'known' || s.res === 'aKnown')) || !self.testable(p); });
        if (ok && allKnown && cands.indexOf(n) < 0) cands.push(n);
      });
    });
    if (!cands.length) return null;
    cands.sort(function (a, b) { var A = self.by[a], B = self.by[b]; return (A.grade * 10 + A.semester) - (B.grade * 10 + B.semester); });
    this.forwardDone++;
    return { id: cands[0], from: null, forward: true };
  };
  Engine.prototype.answer = function (picked) {
    var cur = this.cur; if (!cur) return;
    var ok = picked === cur.q.a;
    var s = this.st[cur.cid];
    s.tries.push(ok);
    this.log.push({ cid: cur.cid, q: cur.q.q, a: cur.q.a, picked: picked, ok: ok });
    var t = s.tries, nOk = t.filter(Boolean).length, nNo = t.length - nOk;
    var done = null;
    if (t.length >= 2 && nOk >= 2) done = 'known';
    else if (t.length >= 2 && nNo >= 2) done = 'unknown';
    if (done) { this.cur = null; this.resolve(cur.cid, done); }
    else { this.cur = null; this.agenda.unshift({ id: cur.cid, from: s.from, entry: s.entry }); if (this.qCount() >= this.maxQ) this.resolve(cur.cid, nOk >= nNo ? 'known' : 'unknown'); }
    return ok;
  };
  Engine.prototype.resolve = function (id, res) {
    var self = this, s = this.st[id];
    s.res = res; s.shaky = s.tries.length >= 3;
    if (res === 'known') {
      this.ancestors(id).forEach(function (a) { var x = self.st[a]; if (!x) self.st[a] = { res: 'aKnown', tries: [], via: id }; else if (!x.res) { x.res = 'aKnown'; x.via = id; } });
    } else {
      this.descendants(id).forEach(function (d) { var x = self.st[d]; if (!x) self.st[d] = { res: 'aUnknown', tries: [], via: id }; else if (!x.res) { x.res = 'aUnknown'; x.via = id; } });
      var pres = this.testablePre(id).filter(function (p) { var x = self.st[p]; return !x || !x.res; });
      // 앞 개념을 맨 앞에 넣어 먼저 확인(깊이 우선)
      for (var i = pres.length - 1; i >= 0; i--) this.agenda.unshift({ id: pres[i], from: id, entry: s.entry });
    }
  };
  Engine.prototype.report = function () {
    var self = this, st = this.st;
    var tested = Object.keys(st).filter(function (id) { return st[id].res === 'known' || st[id].res === 'unknown'; });
    var unknown = tested.filter(function (id) { return st[id].res === 'unknown'; });
    // 출발점: 모르는 개념 중 앞 개념에 '모름'이 없는 것
    var starts = unknown.filter(function (id) {
      return self.testablePre(id).every(function (p) { var x = st[p]; return !x || x.res !== 'unknown'; });
    });
    var untestedPre = function (id) { return self.testablePre(id).some(function (p) { var x = st[p]; return !x || !x.res; }); };
    starts.sort(function (a, b) { var A = self.by[a], B = self.by[b]; return (A.grade * 10 + A.semester) - (B.grade * 10 + B.semester); });
    var areas = this.entries.map(function (en) {
      var res = en.concepts.map(function (id) { return st[id] || {}; });
      var status;
      if (res.every(function (r) { return r.res === 'known' && !r.shaky; })) status = 'good';
      else if (res.every(function (r) { return r.res === 'known'; })) status = 'shaky';
      else if (res.some(function (r) { return r.res === 'unknown' || r.res === 'aUnknown'; })) status = 'review';
      else if (res.some(function (r) { return r.res === 'known'; })) status = 'shaky';
      else status = 'none';
      // 이 영역에서 내려가며 확인한 개념들
      var chain = Object.keys(st).filter(function (id) { return st[id].entry === en.key && (st[id].res === 'known' || st[id].res === 'unknown'); });
      chain.sort(function (a, b) { var A = self.by[a], B = self.by[b]; return (B.grade * 10 + B.semester) - (A.grade * 10 + A.semester); });
      return { key: en.key, label: en.label, status: status, chain: chain };
    });
    var nextLearn = [];
    // 다 아는 개념의 다음 개념(같은 학년에서 아직 확인 안 한 것 → 다음 학년)
    tested.filter(function (id) { return st[id].res === 'known'; }).forEach(function (id) {
      (self.post[id] || []).forEach(function (n) {
        var c = self.by[n]; if (!c || nextLearn.indexOf(n) >= 0) return;
        var x = st[n]; if (x && x.res) return;
        if (c.grade < self.grade || c.grade > self.grade + 1) return;
        var ready = (self.pre[n] || []).every(function (p) { var y = st[p]; return y && (y.res === 'known' || y.res === 'aKnown'); });
        if (ready) nextLearn.push(n);
      });
    });
    nextLearn.sort(function (a, b) { var A = self.by[a], B = self.by[b]; return (A.grade * 10 + A.semester) - (B.grade * 10 + B.semester); });
    return {
      qCount: this.qCount(), tested: tested.length,
      known: tested.filter(function (id) { return st[id].res === 'known' && !st[id].shaky; }),
      shaky: tested.filter(function (id) { return st[id].res === 'known' && st[id].shaky; }),
      unknown: unknown, starts: starts.map(function (id) { return { id: id, partial: untestedPre(id) }; }),
      areas: areas, nextLearn: nextLearn.slice(0, 6),
      wrongs: this.log.filter(function (l) { return !l.ok; }),
      hitLimit: this.qCount() >= this.maxQ
    };
  };
  root.URIAI_DiagEngine = Engine;
})(typeof window !== 'undefined' ? window : globalThis);
