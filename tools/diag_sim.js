// 사용법: node tools/diag_sim.js .  (가상 아이 5명으로 진단 흐름 시험)
const site=require('path').resolve(process.argv[2]||'.'); global.window=globalThis;
require(site+'/assets/concepts_math_v0.9.js');require(site+'/assets/diag_math3_gen_v0.1.js');require(site+'/assets/diag_engine_v0.2.js');
const d=window.URIAI_CONCEPTS, gen=window.URIAI_DIAG_GEN;
const ENTRIES=[['m3-1','세 자리 수 덧셈과 뺄셈',['c30','c31']],['m3-2','나눗셈의 뜻',['c33']],['m3-3','(두 자리)×(한 자리)',['c35']],['m3-6','분수',['c36']],['m3-7','소수',['c38']],['m3-8','직각·직사각형',['c176']],['m3-10','시간 계산',['c166']],['m3-4','(두 자리)×(두 자리)',['c40']],['m3-5','나머지 있는 나눗셈',['c42']],['m3-9','원',['c202']],['m3-11','들이와 무게',['c112']]].map(([k,l,c])=>({key:k,label:l,concepts:c}));
const by={};d.concepts.forEach(c=>by[c.id]=c);
function run(name,knows,noise=0,stopAt=999){const e=new URIAI_DiagEngine({concepts:d.concepts,edges:d.edges,gen,grade:3,entries:ENTRIES});let q;
 while(e.qCount()<stopAt&&(q=e.next())){const k=knows(q.cid);let ok=Math.random()<noise?!k:k;e.answer(ok?q.a:q.choices.find(c=>c!==q.a));}
 const r=e.report();console.log('\n##',name,'more',r.more,'Q',r.qCount,'tested',r.tested,'limit',r.hitLimit);
 console.log(' starts:',r.starts.map(s=>s.id+' '+by[s.id].name+(s.partial?'(부분)':'')).join(' | '));
 console.log(' areas:',r.areas.map(a=>a.key+':'+a.status+'['+a.chain.join(',')+']').join(' '));
 console.log(' next:',r.nextLearn.map(id=>by[id].grade+'-'+by[id].semester+' '+by[id].name).join(' | '));}
const E=new URIAI_DiagEngine({concepts:d.concepts,edges:d.edges,gen,grade:3,entries:ENTRIES});
const desc=id=>new Set([id,...E.descendants(id)]);
run('다 아는 아이',()=>true);
run('하나도 모르는 아이',()=>false);
const d152=desc('c152'); run('7·8·9단 모름',id=>!d152.has(id));
const dm=new Set([...desc('c20'),...desc('c36')]); run('받아올림·분수 모름',id=>!dm.has(id));
const dk=new Set([...desc('c111'),...desc('c166'),...desc('c40')]); run('3-2 일부 모름 + 실수 10%',id=>!dk.has(id),0.1);

run('7·8·9단 모름, 10문제에서 멈춤',id=>!d152.has(id),0,10);
run('받아올림·분수 모름, 20문제에서 멈춤',id=>!dm.has(id),0,20);
