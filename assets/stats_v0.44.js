/* 방문 통계 GoatCounter 준비(v0.44). 쿠키 없음·개인 식별 정보 없음. 코드가 비어 있으면 아무것도 하지 않습니다. */
(function(){var code="uriailevel";window.uriaiEvent=function(){};
 if(!code||navigator.doNotTrack==='1')return;
 var s=document.createElement('script');s.async=true;s.dataset.goatcounter='https://'+code+'.goatcounter.com/count';s.src='https://gc.zgo.at/count.js';document.head.appendChild(s);
 window.uriaiEvent=function(n){try{if(window.goatcounter&&window.goatcounter.count)window.goatcounter.count({path:'event/'+n,title:n,event:true})}catch(e){}};
 try{var t=new Date().toISOString().slice(0,10),f=localStorage.getItem('uriai-first-day');if(!f)localStorage.setItem('uriai-first-day',t);else if(f!==t){var k='uriai-revisit-'+t;if(!sessionStorage.getItem(k)){sessionStorage.setItem(k,'1');var w=setInterval(function(){if(window.goatcounter&&window.goatcounter.count){clearInterval(w);window.uriaiEvent('revisit')}},500);setTimeout(function(){clearInterval(w)},8000)}}}catch(e){}
})();
