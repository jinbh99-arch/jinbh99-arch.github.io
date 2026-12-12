/* 우리아이레벨테스트 · 아이별 기록 v0.1 (2026-12-10)
   로그인 없이 한 기기 안에서 아이를 나눈다(연동 규칙 v0.1 '아이별 구분').
   - 아이 목록: localStorage 'uriai-children-v1' = {list:[{id,name,grade}], active:id}
   - 지금 아이의 기록은 원래 저장 이름(uriai-check-*, uriai-diag-*, uriai-practice-v1, uriai-daily-v1, uriai-xp-v1)에 그대로 둔다.
     다른 아이로 바꾸면 지금 아이 기록을 'uriai-child:<id>:<원래이름>'으로 옮기고, 고른 아이 기록을 원래 자리로 꺼낸다.
     그래서 점검·진단·단원 카드 코드는 고치지 않아도 아이별로 기록된다.
   - 이름은 이 기기 밖으로 보내지 않는다. */
(function (root) {
  'use strict';
  var LS = 'uriai-children-v1', PFX = 'uriai-child:';
  var OWN = [/^uriai-check-/, /^uriai-diag-[a-z]+\d-v1$/, /^uriai-practice-v1$/, /^uriai-daily-v1$/, /^uriai-xp-v1$/];
  function own(k) { return OWN.some(function (r) { return r.test(k); }); }
  function keys() { var a = []; try { for (var i = 0; i < localStorage.length; i++) a.push(localStorage.key(i)); } catch (e) {} return a; }
  function load() { try { var d = JSON.parse(localStorage.getItem(LS) || 'null'); if (d && Array.isArray(d.list)) return d; } catch (e) {} return { list: [], active: null }; }
  function store(d) { try { localStorage.setItem(LS, JSON.stringify(d)); } catch (e) {} }
  function stash(id) { keys().filter(own).forEach(function (k) { localStorage.setItem(PFX + id + ':' + k, localStorage.getItem(k)); localStorage.removeItem(k); }); }
  function unstash(id) { var p = PFX + id + ':'; keys().filter(function (k) { return k.indexOf(p) === 0; }).forEach(function (k) { var o = k.slice(p.length); if (own(o)) localStorage.setItem(o, localStorage.getItem(k)); localStorage.removeItem(k); }); }
  function newId(d) { var n = 1; while (d.list.some(function (c) { return c.id === 'k' + n; })) n++; return 'k' + n; }

  var API = {
    list: function () { return load().list; },
    active: function () { var d = load(); return d.list.filter(function (c) { return c.id === d.active; })[0] || null; },
    /* 처음 등록한 아이는 지금까지의 기록을 그대로 가진다. 둘째부터는 빈 기록으로 시작하고 바로 그 아이로 바뀐다. */
    add: function (name, grade) {
      var d = load(), id = newId(d), first = !d.list.length;
      d.list.push({ id: id, name: String(name || '').trim().slice(0, 20) || ('아이 ' + (d.list.length + 1)), grade: Number(grade) || null });
      if (!first && d.active) stash(d.active);
      d.active = id; store(d); return id;
    },
    switchTo: function (id) {
      var d = load(); if (d.active === id || !d.list.some(function (c) { return c.id === id; })) return false;
      if (d.active) stash(d.active); unstash(id); d.active = id; store(d); return true;
    },
    update: function (id, name, grade) {
      var d = load(); d.list.forEach(function (c) { if (c.id === id) { if (name != null) c.name = String(name).trim().slice(0, 20) || c.name; if (grade != null) c.grade = Number(grade) || null; } }); store(d);
    },
    /* 아이와 그 아이의 기록을 함께 지운다. 지금 아이를 지우면 남은 첫 아이로 바뀐다. */
    remove: function (id) {
      var d = load();
      if (d.active === id) { keys().filter(own).forEach(function (k) { localStorage.removeItem(k); }); d.active = null; }
      else keys().filter(function (k) { return k.indexOf(PFX + id + ':') === 0; }).forEach(function (k) { localStorage.removeItem(k); });
      d.list = d.list.filter(function (c) { return c.id !== id; });
      if (!d.active && d.list.length) { unstash(d.list[0].id); d.active = d.list[0].id; }
      store(d);
    },
    /* 지금 아이의 기록을 파일로 옮길 수 있게 한 덩어리로 */
    exportActive: function () {
      var out = { app: 'uriai', kind: 'child-records', v: 1, at: new Date().toISOString().slice(0, 10), child: API.active(), data: {} };
      keys().filter(own).forEach(function (k) { out.data[k] = localStorage.getItem(k); }); return out;
    },
    importActive: function (obj) {
      if (!obj || obj.app !== 'uriai' || !obj.data) throw new Error('우리아이레벨테스트 기록 파일이 아니에요.');
      var n = 0; Object.keys(obj.data).forEach(function (k) { if (own(k) && typeof obj.data[k] === 'string') { localStorage.setItem(k, obj.data[k]); n++; } }); return n;
    },
    /* ref(보통 <main>) 바로 위에 '지금 기록 중인 아이' 띠를 붙인다. 아이를 등록하지 않았으면 아무것도 안 함. */
    bar: function (ref) {
      var c = API.active(); if (!c || !ref || !ref.parentNode) return;
      var a = document.createElement('a'); a.className = 'kid-bar'; a.href = './report.html#kids';
      a.textContent = '📒 ' + c.name + ' 기록 중 · 아이 바꾸기';
      ref.parentNode.insertBefore(a, ref);
    }
  };
  root.URIAI_Children = API;
})(window);
