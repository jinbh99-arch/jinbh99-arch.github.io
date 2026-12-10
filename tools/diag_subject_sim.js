/* 국어·영어·과학·사회 진단 모의 실행: 아이가 모르는 항목 하나를 정해 두고, 진단이 그 항목을 찾는지 본다.
   사용: node tools/diag_subject_sim.js [사이트 폴더] */
const fs = require('fs'), path = require('path'), dir = process.argv[2] || '.';
global.window = global; require(path.resolve(dir, 'assets/diag_engine_v0.3.js'));
const QUIZ = JSON.parse(fs.readFileSync(path.join(dir, 'data/quiz_v0.8.json'), 'utf8')).items;
const F = { korean: 'korean_checks_v1.0', english: 'english_checks_v1.0', science: 'science_checks_v1.1', social: 'social_checks_v1.0' };
/* diag-subject.html의 build()와 같은 규칙 */
function graph(ITEMS, G) {
  const ord = x => x.grade * 100 + (x.semester || 0) * 10;
  const list = ITEMS.filter(x => QUIZ[x.id] && x.grade <= G).sort((a, b) => ord(a) - ord(b) || (a.id < b.id ? -1 : 1));
  const by = {}, concepts = [], edges = [], seen = {};
  list.forEach((x, i) => { x._o = i; by[x.id] = x; concepts.push({ id: x.id, grade: x.grade, semester: x.semester || 0, unit_key: x.grade + ' ' + x.unit }); });
  const edge = (a, b) => { if (a === b || seen[a + '>' + b]) return; seen[a + '>' + b] = 1; edges.push({ from: a, to: b }); };
  list.forEach(x => {
    const p = x.prereq || {}; let found = [];
    if (p.unit) found = list.filter(y => y._o < x._o && y.grade === p.grade && (y.unit.includes(p.unit) || p.unit.includes(y.unit)));
    if (!found.length) { const same = list.filter(y => y._o < x._o && y.unit === x.unit && y.grade <= (p.grade || x.grade)); if (same.length) found = [same[same.length - 1]]; }
    if (!found.length) { const prev = list.filter(y => y.grade < x.grade); if (prev.length) found = [prev[prev.length - 1]]; }
    found.forEach(y => edge(y.id, x.id));
  });
  return { by, concepts, edges };
}
let bad = 0, runs = 0;
for (const s of Object.keys(F)) {
  const ITEMS = JSON.parse(fs.readFileSync(path.join(dir, 'data', F[s] + '.json'), 'utf8')).items;
  const grades = [...new Set(ITEMS.map(x => x.grade))].sort();
  for (const G of grades) {
    const { by, concepts, edges } = graph(ITEMS.map(x => ({ ...x })), G);
    const T = ['basic', 'applied', 'advanced'];
    // 모르는 항목: 이 학년 항목의 조상 중 하나(없으면 이 학년 항목)
    const pre = {}; edges.forEach(e => (pre[e.to] = pre[e.to] || []).push(e.from));
    const anc = id => { const o = new Set(), st = [id]; while (st.length) (pre[st.pop()] || []).forEach(p => { if (!o.has(p)) { o.add(p); st.push(p); } }); return [...o]; };
    const mine = concepts.filter(c => c.grade === G);
    for (const target of mine) {
      const a = anc(target.id), gap = a.length ? a[a.length - 1] : target.id;   // 가장 먼 조상 하나를 모른다고 가정
      const lost = new Set([gap, ...concepts.filter(c => anc(c.id).includes(gap)).map(c => c.id)]);
      const gen = {}; Object.keys(by).forEach(id => { let n = 0; gen[id] = () => { const t = QUIZ[id][T[n++ % 3]]; return { q: t.stem, a: t.correct, choices: [t.correct, ...t.wrong] }; }; });
      const eng = new URIAI_DiagEngine({ concepts, edges, gen, entries: mine.map(c => ({ key: c.id, label: c.id, concepts: [c.id] })), grade: G, maxQ: 40, screen: true });
      let q; while ((q = eng.next())) eng.answer(lost.has(q.cid) ? '__idk__' : q.a);
      const r = eng.report(); runs++;
      const ok = r.starts.some(x => x.id === gap);
      if (!ok) { bad++; if (bad <= 8) console.log('못 찾음', s, G, '모르는 항목', gap, '출발점', r.starts.map(x => x.id).join(','), '문제', r.qCount); }
    }
  }
}
console.log('모의 진단', runs, '번 · 막힌 곳을 못 찾은 경우', bad);
