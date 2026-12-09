// 사용법: node tools/diag_sim3.js .  (점검 결과를 이어받는 정밀 진단·심화 도전 시험)
const site=require('path').resolve(process.argv[2]||'.'); global.window=globalThis;
require(site+'/assets/concepts_math_v0.9.js');require(site+'/assets/diag_math3_gen_v0.1.js');require(site+'/assets/diag_engine_v0.3.js');
const d=window.URIAI_CONCEPTS, gen=window.URIAI_DIAG_GEN, by={};d.concepts.forEach(c=>by[c.id]=c);
const E0=new URIAI_DiagEngine({concepts:d.concepts,edges:d.edges,gen,grade:3,entries:[]});
const desc=id=>new Set([id,...E0.descendants(id)]);
function run(name,opt,knows){const e=new URIAI_DiagEngine(Object.assign({concepts:d.concepts,edges:d.edges,gen,grade:3},opt));let q;
 while((q=e.next())){const k=q.cid?knows(q.cid):true;e.answer(k?q.a:q.choices.find(c=>c!==q.a));}
 const r=e.report();console.log('\n##',name,'Q',r.qCount,'tested',r.tested);
 console.log(' starts:',r.starts.map(s=>by[s.id].name).join(' | '));
 console.log(' extra:',JSON.stringify(r.extra),' fwdKnown:',r.forwardKnown.map(i=>by[i].name).join(','),' fwdUnknown:',r.forwardUnknown.map(i=>by[i].name).join(','));
 console.log(' next:',r.nextLearn.map(i=>by[i].grade+'-'+by[i].semester+' '+by[i].name).join(' | '));}
const d152=desc('c152');
// 점검에서 m3-2(c33), m3-5(c42) 틀림, 나머지는 확인문제 맞힘
const strong=['c30','c31','c35','c36','c38','c176','c166','c40','c202','c112'];
run('정밀: 나눗셈 2개 틀림(실제로는 7·8·9단 모름)',{entries:[{key:'m3-2',label:'',concepts:['c33']},{key:'m3-5',label:'',concepts:['c42']}],screen:false,seedKnown:strong.filter(x=>x!=='c35'&&x!=='c40'),maxForward:0},id=>!d152.has(id));
run('심화: 모두 맞힌 아이',{entries:[],seedKnown:['c30','c31','c33','c35','c36','c38','c176','c166','c40','c42','c202','c112'],extra:[{key:'m3-1',q:'심화1',a:'A',choices:['A','B','C','D']}],maxForward:8},id=>!['c45','c41'].includes(id));
