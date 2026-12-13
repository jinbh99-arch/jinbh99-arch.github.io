// 사용법: node tools/smoke_pages.js .   (모든 페이지를 휴대폰 폭으로 열어 스크립트 오류가 있으면 1로 끝남)
// 로컬 서버 없이 쓰려면 먼저 python3 -m http.server 8765 를 켜 두세요. PORT 환경변수로 바꿀 수 있어요.
const fs=require('fs'),path=require('path');
const {chromium}=require('playwright');
const site=path.resolve(process.argv[2]||'.'),port=process.env.PORT||8765;
const pages=fs.readdirSync(site).filter(f=>f.endsWith('.html')).concat(['math/index.html','korean/index.html','english/index.html','game/fraction-bridge-test.html'].filter(f=>fs.existsSync(path.join(site,f))));
(async()=>{
  const opt=process.env.CHROME?{executablePath:process.env.CHROME}:{};
  const b=await chromium.launch(opt);const ctx=await b.newContext({viewport:{width:390,height:844}});
  await ctx.route(/gc\.zgo\.at|goatcounter|googletagmanager|googlesyndication/,r=>r.abort());
  const bad=[];
  for(const p of pages){
    const pg=await ctx.newPage();const errs=[];
    pg.on('pageerror',e=>errs.push(e.message));
    pg.on('response',r=>{const u=r.url();if(u.startsWith('http://localhost:'+port)&&r.status()>=400&&!/favicon/.test(u))errs.push(r.status()+' '+u.replace('http://localhost:'+port,''))});
    try{await pg.goto(`http://localhost:${port}/${p}`,{waitUntil:'load',timeout:30000});await pg.waitForTimeout(300);}catch(e){errs.push('열기 실패 '+e.message.split('\n')[0])}
    if(errs.length)bad.push(p+': '+errs.join(' | '));
    await pg.close();
  }
  await b.close();
  console.log('페이지',pages.length,'개 확인');
  if(bad.length){console.error('오류:\n- '+bad.join('\n- '));process.exit(1)}
  console.log('스크립트 오류 없음');
})();
