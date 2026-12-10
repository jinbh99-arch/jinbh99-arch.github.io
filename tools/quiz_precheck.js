/* 국어·영어·과학·사회 확인문제(data/quiz_v0.8.json) 정답 자동 점검 v0.1 (2026-12-10)
   사람이 검토하기 전에 기계로 걸러낼 수 있는 것만 본다. 내용이 맞는지는 사람이 확인해야 한다.
   사용: node tools/quiz_precheck.js [사이트 폴더]  → 표준 출력에 요약, data/quiz_review_v0.1.json 의 auto 칸을 새로 씀(ai 칸은 유지) */
const fs = require('fs'), path = require('path');
const dir = process.argv[2] || '.';
const Q = JSON.parse(fs.readFileSync(path.join(dir, 'data/quiz_v0.8.json'), 'utf8')).items;
const SUBJ = { k: 'korean', e: 'english', s: 'science', c: 'social' };
const norm = s => String(s || '').replace(/\s+/g, '').replace(/[.,!?·'"’‘“”]/g, '').toLowerCase();
const TIERS = ['basic', 'applied', 'advanced'];
const out = {};
let total = 0, flagged = 0;
for (const id of Object.keys(Q)) {
  const sj = SUBJ[id[0]]; if (!sj) continue;
  for (const t of TIERS) {
    const x = Q[id][t]; if (!x) { (out[id + ':' + t] = { auto: ['문제가 없음'] }); continue; }
    total++;
    const f = [], c = x.correct, w = Array.isArray(x.wrong) ? x.wrong : [];
    if (!String(x.stem || '').trim()) f.push('문제 글이 비어 있음');
    if (!String(c || '').trim()) f.push('정답이 비어 있음');
    if (w.length !== 3) f.push('오답 보기가 3개가 아님(' + w.length + '개)');
    /* 문장 부호·띄어쓰기 자체를 묻는 문제가 있어서 같은지 비교는 앞뒤 공백만 빼고 글자 그대로 */
    const all = [c].concat(w).map(s => String(s).trim());
    if (new Set(all).size !== all.length) f.push('보기 중 같은 것이 있음');
    if (w.map(s => String(s).trim()).includes(String(c).trim())) f.push('정답이 오답 보기에도 있음');
    const lw = Math.max(...w.map(s => String(s).length), 1), lc = String(c).length;
    if (lc >= 12 && lc > lw * 1.7) f.push('정답만 유난히 김(보기 길이로 정답이 보임)');
    if (lc <= lw / 2.2 && lw >= 12) f.push('정답만 유난히 짧음');
    if (norm(c).length >= 3 && norm(x.stem).includes(norm(c))) f.push('참고: 문제 글 안에 정답이 그대로 있음(읽기 문제면 괜찮음)');
    if (norm(c).length >= 3 && norm(x.hint).includes(norm(c))) f.push('힌트 안에 정답이 그대로 있음');
    if (Array.isArray(x.wrong_kinds) && x.wrong_kinds.length !== w.length) f.push('오답 이유 수가 오답 수와 다름');
    if (/모두|정답 ?없|알 수 없/.test(c)) f.push('정답이 "모두/없음" 꼴');
    if (sj === 'english' && /[가-힣]/.test(c) === false && /[A-Za-z]/.test(c) && w.some(s => /[가-힣]/.test(s))) f.push('정답은 영어, 오답에 한글 섞임');
    if (/\(으\)|\(이\)|\(은\)|\(는\)|은\(는\)|이\(가\)|을\(를\)/.test(x.stem + c + w.join(''))) f.push('조사 괄호 표기 남음');
    out[id + ':' + t] = { auto: f };
    if (f.length) flagged++;
  }
}
const file = path.join(dir, 'data/quiz_review_v0.1.json');
let prevAll = {}; try { prevAll = JSON.parse(fs.readFileSync(file, 'utf8')); } catch (e) {}
const prev = prevAll.items || {};
const items = {};
for (const k of Object.keys(out)) items[k] = { auto: out[k].auto, ai: (prev[k] && prev[k].ai) || [] };
fs.writeFileSync(file, JSON.stringify({ version: '0.1', built: new Date().toISOString().slice(0, 10),
  decision: prevAll.decision || '', note: 'auto: tools/quiz_precheck.js 기계 점검. ai: AI가 문제를 읽고 남긴 의견(사람 검토 전). 둘 다 비어 있어도 사람이 확인해야 함.', ai_read: prevAll.ai_read || '', items }, null, 1));
console.log('문제', total, '· 자동 점검에 걸린 문제', flagged);
const cnt = {}; Object.values(out).forEach(o => o.auto.forEach(m => cnt[m] = (cnt[m] || 0) + 1)); console.log(cnt);
Object.keys(out).filter(k => out[k].auto.length).forEach(k => console.log(k, out[k].auto.join(' / ')));
