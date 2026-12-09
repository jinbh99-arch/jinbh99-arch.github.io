// 사용법: node tools/diag_gen_test.js . [1]  (개념별 문제 2,000번 생성 검사, 1을 붙이면 예시 출력)
const site=require('path').resolve(process.argv[2]||'.');
global.window=globalThis;
require(site+'/assets/concepts_math_v0.9.js');require(site+'/assets/diag_math3_gen_v0.1.js');
const d=window.URIAI_CONCEPTS, gen=window.URIAI_DIAG_GEN; const by={};d.concepts.forEach(c=>by[c.id]=c);
const pre={};d.edges.forEach(e=>(pre[e.to]=pre[e.to]||[]).push(e.from));
const scope=new Set(d.concepts.filter(c=>c.grade==3).map(c=>c.id));const st=[...scope];
while(st.length){const id=st.pop();(pre[id]||[]).forEach(p=>{if(!scope.has(p)){scope.add(p);st.push(p)}})}
let missing=[...scope].filter(id=>!gen[id]&&by[id].answer!=='관찰형');
console.log('scope',scope.size,'gens',Object.keys(gen).length,'missing',missing);
let bad=0, samples={},seen={};
for(const id of Object.keys(gen)){for(let i=0;i<2000;i++){const o=gen[id]();const errs=[];
 if(!o.q||!o.a)errs.push('empty'); if(o.choices.length<3)errs.push('few choices '+o.choices.length);
 if(new Set(o.choices).size!==o.choices.length)errs.push('dup');
 if(!o.choices.includes(o.a))errs.push('ans missing');
 const all=o.q+o.a+o.choices.join('|'); if(/NaN|undefined|\(를\)|\(는\)|\(와\)|\(가\)|\(으\)|Infinity/.test(all))errs.push('text');
 if(o.choices.some(c=>/^-|약 -|^약 0$|^0[0-9]/.test(c)))errs.push('neg/zero choice '+o.choices);
 if(o.chk){try{if(!eval(o.chk))errs.push('chk false '+o.chk)}catch(e){errs.push('chk err '+o.chk)}}
 if(errs.length){bad++; if(!seen[id]){seen[id]=1;console.log(id,errs,JSON.stringify(o).slice(0,300));}}
 if(i<2){(samples[id]=samples[id]||[]).push(o.q.replace(/<[^>]+>/g,' ').slice(0,90)+' → '+o.a+' | '+o.choices.join(' / '));}
}}
console.log('bad',bad);
if(process.argv[3])for(const id in samples)console.log(id,by[id]&&by[id].name,'\n  ',samples[id].join('\n   '));
