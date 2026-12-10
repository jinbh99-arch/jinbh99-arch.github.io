// 사용법: node tools/diag_sim456.js .  (5·6학년 정밀 진단·심화 흐름 시험)
const site=require('path').resolve(process.argv[2]||'.'); global.window=globalThis;
require(site+'/assets/concepts_math_v0.9.js');require(site+'/assets/diag_math3_gen_v0.1.js');require(site+'/assets/diag_math456_gen_v0.1.js');require(site+'/assets/diag_engine_v0.3.js');
const d=window.URIAI_CONCEPTS, gen=window.URIAI_DIAG_GEN, by={};d.concepts.forEach(c=>by[c.id]=c);
function run(name,grade,opt,knows){const E0=new URIAI_DiagEngine({concepts:d.concepts,edges:d.edges,gen,grade,entries:[]});
 const e=new URIAI_DiagEngine(Object.assign({concepts:d.concepts,edges:d.edges,gen,grade},opt));let q,errs=0;
 while((q=e.next())){if(!q.choices.includes(q.a))errs++;const k=q.cid?knows(q.cid):true;e.answer(k?q.a:q.choices.find(c=>c!==q.a));}
 const r=e.report();console.log('\n##',name,'Q',r.qCount,'errs',errs);
 console.log(' 처음 막힌 곳:',r.starts.map(s=>by[s.id].grade+'-'+by[s.id].semester+' '+by[s.id].name).join(' | '));
 console.log(' 다음 배울 것:',r.nextLearn.map(i=>by[i].grade+'-'+by[i].semester+' '+by[i].name).join(' | '));
 console.log(' 앞서 아는 것:',r.forwardKnown.map(i=>by[i].name).join(', '));return {E0,r};}
const E=new URIAI_DiagEngine({concepts:d.concepts,edges:d.edges,gen,grade:5,entries:[]});
const desc=id=>new Set([id,...E.descendants(id)]);
// 5학년: 분수 덧셈(m5-4) 틀림, 실제로는 약수(c58)를 모름
const dk=desc('c58');
run('5학년 정밀: 분수 덧셈 틀림(실제 약수 모름)',5,{entries:[{key:'m5-4',label:'',concepts:['c64','c65']},{key:'m5-3',label:'',concepts:['c62','c261']}],screen:false,seedKnown:['c56','c57','c92','c93'],maxForward:0},id=>!dk.has(id));
// 6학년: 분수 나눗셈 틀림, 실제로는 분수 곱셈(c69) 모름
const d69=desc('c69');
run('6학년 정밀: 분수 나눗셈 틀림(실제 분수×분수 모름)',6,{entries:[{key:'m6-1',label:'',concepts:['c72','c75']}],screen:false,seedKnown:['c96','c97','c98','c99'],maxForward:0},id=>!d69.has(id));
// 4학년 심화: 다 아는 아이
run('4학년 심화: 모두 아는 아이',4,{entries:[],seedKnown:['c47','c48','c50','c84','c85','c51','c52','c54','c55'],maxForward:8},id=>true);
// 6학년 전체
run('6학년 전체 훑기: 원의 넓이만 모름',6,{entries:[{key:'m6-6',label:'',concepts:['c100','c101']},{key:'m6-3',label:'',concepts:['c127','c128']},{key:'m6-5',label:'',concepts:['c96','c97']}],maxForward:6},id=>id!=='c101');
