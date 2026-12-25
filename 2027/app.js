'use strict';
const $=selector=>document.querySelector(selector), all=selector=>[...document.querySelectorAll(selector)];
const dayText=k=>Math.floor(k/100)+'月'+(k%100)+'日';
const maxDay=[31,29,31,30,31,30,31,31,30,31,30,31];
let activeKey=0,start=0;
const m=$('#month'), d=$('#day');
function daysForMonth(){const keep=+d.value;
 d.length=1;
 for(let n=1;n<=(maxDay[+m.value-1]||31);n++)d.add(new Option(n+'日',n));
 if(keep && keep<d.length)d.value=String(keep);
}
for(let i=1;i<=12;i++)m.add(new Option(i+'月',i));
daysForMonth();m.onchange=daysForMonth;
function night(){
 let seed=350;const rnd=()=>((seed=(seed*16807)%2147483647)/2147483647);
 const stars=Array.from({length:345},(_,i)=>{
  let x=rnd()*1500,y=rnd()*760,r=.4+rnd()**4*1.5;
  const a=(x>160&&x<690&&y>90&&y<620)?.28:.8;
  return '<circle cx="'+x+'" cy="'+y+'" r="'+r+'" opacity="'+(rnd()*.8+.2)*a+'"/>'+(i%11===0&&a>.4?'<use href="#spark" transform="translate('+x+' '+y+') scale('+(rnd()*.9+.5)+')"/>':'')
 }).join('');
 const stella=(coords)=>'<polyline points="'+coords+'" stroke="#f5e5ff" stroke-width="1" fill="none" opacity=".33"/>'+coords.split(' ').map(p=>'<circle cx="'+p.split(',')[0]+'" cy="'+p.split(',')[1]+'" r="2.1" fill="#ffe9aa"/>').join('');
 $('.firmament').innerHTML='<svg viewBox="0 0 1500 760" preserveAspectRatio="xMidYMid slice" fill="#fff9ed"><defs><path id="spark" fill="#fff0be" d="M0-6Q1-1 5 0Q1 1 0 6Q-1 1-5 0Q-1-1 0-6"/></defs>'+stars+stella('8,331 69,348 135,287 111,243 66,233 40,145')+stella('1303,379 1364,344 1381,265 1460,249 1499,291 1409,303 1381,265')+stella('586,42 650,55 707,33 763,70 800,35')+'</svg>';
}
night();
function table(first){
 start=first;
 all('[data-first]').forEach(t=>t.setAttribute('aria-pressed',String(+t.dataset.first===first)));
 const cut=first===300?[0,17,34,50,66]:[0,25,50,75,100];
 $('#ranks').innerHTML=cut.slice(0,4).map((p,i)=>'<div class="group">'+order.slice(first+p,first+cut[i+1]).map((k,j)=>{
  const rank=first+p+j+1;
  return '<button type="button" data-key="'+k+'" '+(k===activeKey?'aria-current="true" ':'')+(rank<4?'data-podium':'')+' aria-label="'+rank+'位 '+dayText(k)+'の運勢"><span>'+(rank<4?'<svg aria-hidden="true"><use href="#crown"/></svg>':'')+rank+'位</span>'+dayText(k)+'</button>'
 }).join('')+'</div>').join('');
 $('#moreRanks').textContent=first===300?'1位に戻る':(first+101)+'〜'+Math.min(first+200,366)+'位を見る';
}
function goList(p){table(p);$('#list').scrollIntoView({block:'start'})}
all('[data-first]').forEach(b=>b.onclick=()=>table(+b.dataset.first));$('#moreRanks').onclick=()=>goList((start+100)%400);
$('#ranks').onclick=e=>{let b=e.target.closest('button[data-key]');if(b)show(+b.dataset.key)};
$('#birthday').onsubmit=e=>{e.preventDefault();show(100*Number(m.value)+Number(d.value))};
table(0);

const yearInput=$('#birthYear');
const isLeap=year=>year%4===0&&(year%100!==0||year%400===0);
function previewIndex(options,year){
  if(options.length===1)return options[0];
  if(!year||year<1900||year>2026)return null;
  return options[2].includes(year)?options[1]:options[0];
}
function updateExcerpt(){
 const id=previewIndex(calendar[activeKey],Number(yearInput.value));
 $('#opening').textContent=annual[id]||'';
 $('#opening').hidden=!id;
 $('.nextLine').textContent=id?'総合運の続きも、アプリなら無料。':'アプリなら、2027年の総合運が無料。';
}
function prepareExcerpt(){
 const requiresYear=calendar[activeKey].length>1;
 yearInput.replaceChildren(new Option('生まれた年を選択',''));
 if(requiresYear){
   for(let year=2026;year>=1900;year--){
     if(activeKey!==229||isLeap(year))yearInput.add(new Option(year+'年',String(year)));
   }
 }
 yearInput.value='';
 $('#askYear').hidden=!requiresYear;
 updateExcerpt();
}
yearInput.onchange=updateExcerpt;
function show(key){
 if(!Object.hasOwn(calendar,key))return;
 activeKey=key;
 m.value=String(Math.floor(key/100));daysForMonth();d.value=String(key%100);
 const rank=order.indexOf(key)+1;
 $('#result').hidden=false;
 $('#dateName').textContent=dayText(key)+'生まれのあなたは';
 $('#rankTitle').innerHTML='2027年 第<b>'+rank+'</b>位';
 prepareExcerpt();
 table(Math.floor((rank-1)/100)*100);
 renderYearReview(key);
 $('#birthday').dispatchEvent(new Event('rankpicked'));
 $('#rankTitle').focus({preventScroll:true});
 $('#result').scrollIntoView({block:'start'});
}
function renderYearReview(key){
 const months=review[key].map((id,index)=>{
   const [title,body]=readings[id];
   const month=document.createElement('article');
   const heading=document.createElement('h4');
   const label=document.createElement('span');
   const text=document.createElement('p');
   label.textContent=(index+1)+'月';
   heading.append(label,' '+title);
   text.textContent=body;
   month.append(heading,text);
   return month;
 });
 $('#yearReview').replaceChildren(...months);
}
const gallery=['01.png','02.jpg','03.jpg','04.png'];$('#gallery').innerHTML=gallery.map((v,i)=>'<a href="art/'+v+'" target="_blank" rel="noopener"><img src="art/'+v+'" loading="lazy" alt="ランキング画像 '+(100*i+1)+'〜'+Math.min(366,(i+1)*100)+'位を開く"></a>').join('');
const dialog=$('#shareSheet');
all('button.share').forEach(b=>b.onclick=()=>{
 const personal=Boolean(b.dataset.personal&&activeKey);
 const isPair=Boolean(b.dataset.pair&&!$('#pairResult').hidden);
 const url=document.querySelector('link[rel="canonical"]').href+(isPair?'#aisho':'');
 const text=isPair?'Urarinで占ったふたりの相性は'+$('#pairNumber').textContent+'%！「'+$('#pairTitle').textContent+'」。あなたも気になる人と占ってみてね。':personal?'Urarinの2027年誕生日ランキング、私は第'+(order.indexOf(activeKey)+1)+'位でした！ あなたは何位？':'2027年の誕生日ランキング、あなたは何位？ 2026年の月ごとの振り返りと、2027年の総合運を少しだけ。';
 $('#sharing').value=text+'\n'+url;$('#status').textContent='';const hasImage=personal||isPair;
 $('#shareCopy').textContent=hasImage?'文章とリンクでシェア':'生まれた月日は含まれません。';
 $('#shareHeading').textContent=hasImage?'結果をシェア':'シェアする';
 $('#imageTools').hidden=!hasImage;
 nativeShare.textContent=hasImage?'文章をシェア':'共有先を選ぶ';
 dialog.showModal();dialog.scrollTop=0;
 if(hasImage) preparePicture(isPair?currentPair:{rank:order.indexOf(activeKey)+1});
});
$('#copyUrl').onclick=async()=>{try{await navigator.clipboard.writeText($('#sharing').value);$('#status').textContent='コピーしました'}catch{$('#sharing').focus();$('#sharing').select();$('#status').textContent='選択された文章をコピーしてください'}};

const nativeShare=$('#nativeShare');
if(typeof navigator.share==='function'){
 nativeShare.hidden=false;
 nativeShare.onclick=async()=>{
   const [text,url]=$('#sharing').value.split('\n');
   try{await navigator.share({title:url.endsWith('#aisho')?'Urarin｜ふたりの相性占い':'Urarin｜2027年の誕生日ランキング',text,url})}
   catch(err){if(err.name!=='AbortError')$('#status').textContent='下のボタンから文章をコピーできます'}
 };
}

// The small phone banner is only useful when the inline links are out of view.
function enableInstallBar(){
 const bar=$('#installBar');
 const compact=window.matchMedia('(max-width:760px) and (min-height:440px)');
 if(!('IntersectionObserver' in window))return;
 const sections=[$('#yearReview'),$('#ranks')];
 const offers=[$('.previewInstall'),$('#nextYear'),$('#app'),$('#birthday'),$('#aisho')];
 const visible=new Set();
 function sync(){
   bar.hidden=!compact.matches||!sections.some(s=>visible.has(s))||offers.some(s=>visible.has(s));
 }
 const observer=new IntersectionObserver(entries=>{
   for(const {target,isIntersecting} of entries){
     if(isIntersecting)visible.add(target);
     else visible.delete(target);
   }
   sync();
 });
 for(const section of [...sections,...offers])observer.observe(section);
 compact.addEventListener('change',sync);
 bar.querySelector('button').onclick=()=>{
   observer.disconnect();
   compact.removeEventListener('change',sync);
   bar.hidden=true;
 };
}
enableInstallBar();
