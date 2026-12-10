// 사용법: node tools/diag_gen456_test.js . [1]  (4~6학년 개념별 문제 2,000번 생성 검사, 1을 붙이면 예시 출력)
const site=require('path').resolve(process.argv[2]||'.');
global.window=globalThis;
require(site+'/assets/concepts_math_v0.9.js');require(site+'/assets/diag_math3_gen_v0.1.js');require(site+'/assets/diag_math456_gen_v0.1.js');
const d=window.URIAI_CONCEPTS, gen=window.URIAI_DIAG_GEN; const by={};d.concepts.forEach(c=>by[c.id]=c);
const OBS=/관찰|활동|확인$|그려|만들어/;
const scope=d.concepts.filter(c=>c.grade>=4);
const missing=scope.filter(c=>!gen[c.id]).map(c=>c.id+' '+c.name);
console.log('4~6학년',scope.length,'문제 있음',scope.filter(c=>gen[c.id]).length,'\n없음:',missing.join(', '));
let bad=0,samples={},seen={};
for(const c of scope){const id=c.id;if(!gen[id])continue;for(let i=0;i<2000;i++){let o;try{o=gen[id]()}catch(e){bad++;if(!seen[id]){seen[id]=1;console.log(id,'THROW',e.message)}break}
 const errs=[];
 if(!o.q||!o.a)errs.push('empty'); if(!o.choices||o.choices.length<3)errs.push('few choices '+(o.choices||[]).length);
 if(new Set(o.choices).size!==o.choices.length)errs.push('dup');
 if(!o.choices.includes(o.a))errs.push('ans missing');
 const all=o.q+o.a+o.choices.join('|'); if(/NaN|undefined|\(를\)|\(는\)|\(와\)|\(가\)|\(으\)|Infinity|null/.test(all.replace(/<[^>]+>/g,'')))errs.push('text');
 if(o.choices.some(x=>/^-|약 -|^0[0-9]|분의 0|^0분/.test(x)))errs.push('neg/zero choice');
 if(o.choices.some(x=>/(\d+)분의 (\d+)/.test(x)&&(()=>{const m=x.match(/(\d+)분의 (\d+)/);return +m[2]>=+m[1]})()))errs.push('improper in choice '+o.choices);
 const val=x=>{x=String(x).replace(/<[^>]+>/g,'').replace(/^약 /,'').replace(/(cm²|cm³|cm|m²|m³|km²|°C|°|%|개|명|번째|배|L|mL)$/,'');let m=x.match(/^(\d+)[과와] (\d+)분의 (\d+)$/);if(m)return +m[1]+m[3]/m[2];m=x.match(/^(\d+)분의 (\d+)$/);if(m)return m[2]/m[1];if(/^\d+(\.\d+)?$/.test(x))return +x;return null};
 const av=val(o.a); if(av!=null&&o.choices.some(c=>c!==o.a&&val(c)!=null&&Math.abs(val(c)-av)<1e-9))errs.push('same value '+o.choices);
 if(o.chk){try{if(!eval(o.chk))errs.push('chk false '+o.chk)}catch(e){errs.push('chk err '+o.chk)}}
 if(errs.length){bad++;if(!seen[id]){seen[id]=1;console.log(id,c.name,errs,JSON.stringify(o).replace(/<svg.*?<\/svg>/g,'[svg]').slice(0,320));}}
 if(i<2)(samples[id]=samples[id]||[]).push(o.q.replace(/<svg.*?<\/svg>/g,'[그림]').replace(/<[^>]+>/g,' ').slice(0,100)+' → '+o.a+' | '+o.choices.join(' / '));
}}
console.log('bad',bad);
if(process.argv[3])for(const id in samples)console.log(id,by[id].name,'\n   '+samples[id].join('\n   '));
