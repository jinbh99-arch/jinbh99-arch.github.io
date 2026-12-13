// 사용법: node tools/ci_check.js .   (PR 자동 검사: 진단·문제 시험이 실패하면 1로 끝남)
const {execFileSync}=require('child_process');
const site=process.argv[2]||'.';
const run=f=>execFileSync('node',[f,site],{encoding:'utf8',maxBuffer:64<<20});
let fail=[];
for(const f of ['tools/diag_gen_test.js','tools/diag_gen456_test.js']){
  const out=run(f);const m=out.match(/bad (\d+)/);
  if(!m||+m[1]>0)fail.push(f+': 잘못 만든 문제 '+(m?m[1]:'?')+'개');
  if(/missing \[[^\]]/.test(out))fail.push(f+': 문제 생성기가 없는 개념 있음');
  console.log('✓',f,m?('bad '+m[1]):'');
}
{const out=run('tools/diag_subject_sim.js');const m=out.match(/못 찾은 경우 (\d+)/);
 if(!m||+m[1]>0)fail.push('diag_subject_sim: 막힌 곳을 못 찾은 경우 '+(m?m[1]:'?'));console.log('✓ diag_subject_sim',m?m[0]:'');}
for(const f of ['tools/diag_sim.js','tools/diag_sim3.js','tools/diag_sim456.js']){run(f);console.log('✓',f,'(실행됨)');}
{// 단원 '왜 배울까'(assets/unitwhy_math_v0.1.js): 단원 key·다음 단원 링크가 data/math_graph_v1.0.json 에 있어야 함
 const path=require('path'),fs=require('fs');global.window={};require(path.resolve(site,'assets/unitwhy_math_v0.1.js'));
 const W=global.window.URIAI_UNIT_WHY||{},keys=new Set(JSON.parse(fs.readFileSync(path.join(site,'data/math_graph_v1.0.json'),'utf8')).nodes.map(n=>n.key));
 let bad=[];for(const k in W){if(!keys.has(k))bad.push(k);for(const x of W[k].next||[])if(!keys.has(x[0]))bad.push(k+' → '+x[0]);for(const f of ['why','use','next','talk'])if(!W[k][f]||!W[k][f].length)bad.push(k+' '+f+' 비어 있음');}
 if(bad.length)fail.push('unitwhy: '+bad.join(', '));console.log('✓ unitwhy 단원',Object.keys(W).length+'개',bad.length?'문제 '+bad.length:'');}
if(fail.length){console.error('\n실패:\n- '+fail.join('\n- '));process.exit(1)}
console.log('\n진단·문제 시험 통과');
