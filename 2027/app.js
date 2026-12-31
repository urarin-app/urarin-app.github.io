'use strict';
const $=selector=>document.querySelector(selector), all=selector=>[...document.querySelectorAll(selector)];
const dayText=k=>Math.floor(k/100)+'月'+(k%100)+'日';
const maxDay=[31,29,31,30,31,30,31,31,30,31,30,31];
let activeKey=0,visibleRanks=10;
const yearInput=$('#birthYear'), m=$('#month'), d=$('#day'), lookupYear=$('#lookupYear');
const isLeap=year=>year%4===0&&(year%100!==0||year%400===0);
const lastVerifiedYear=2027;
// Verified with the on-device reading for the middle of each civil day in Tokyo.
const alternateIn2027=new Set([201,204,207,210,213,330,402,405,408,411,512,515,606,609,628,701,720,723,811,814,817,908,911,914,917,1222,1225,1228]);
function dateCutoff(){
 const date=new Date(Date.now()+9*3600000);
 return [date.getUTCFullYear(),date.getUTCMonth()+1,date.getUTCDate()];
}
function validDate(year,month,day,today=dateCutoff()){
 const max=month===2&&!isLeap(year)?28:maxDay[month-1];
 return Number.isInteger(year)&&year>=1900&&year<=lastVerifiedYear&&
  month>=1&&month<=12&&day>=1&&day<=max&&
  year*10000+month*100+day<=today[0]*10000+today[1]*100+today[2];
}
function fillYears(el,month,day){
 const today=dateCutoff();
 el.length=1;
 for(let y=Math.min(today[0],lastVerifiedYear);y>=1900;y--){
  if(!month||validDate(y,month,day,today))el.add(new Option(y+'年',String(y)));
 }
}
function daysForMonth(){
 const keep=+d.value,year=+yearInput.value, today=dateCutoff();
 for(const option of m.options)option.disabled=year===today[0]&&+option.value>today[1];
 if(m.selectedOptions[0]?.disabled)m.value='';
 const month=+m.value;
 d.length=1;
 for(let day=1;day<=(maxDay[month-1]||31);day++){
   if(year&&month&&!validDate(year,month,day,today))break;
   d.add(new Option(day+'日',day));
 }
 if(keep && keep<d.length)d.value=String(keep);
}
fillYears(yearInput);
for(let i=1;i<=12;i++)m.add(new Option(i+'月',i));
daysForMonth();
yearInput.onchange=m.onchange=daysForMonth;
$('#birthday').addEventListener('change',()=>{
 if(!activeKey)return;
 activeKey=0;
 $('#result').hidden=true;
 table(visibleRanks);
});

function early(open){
 $('#earlyMonths').hidden=!open;
 $('#earlierToggle').setAttribute('aria-expanded',String(open));
 $('#earlierToggle').textContent=open?'1〜9月を閉じる':'1〜9月も読む';
}
$('#earlierToggle').onclick=()=>early($('#earlyMonths').hidden);
function table(limit=10){
 visibleRanks=Math.min(limit,order.length);
 const mine=order.indexOf(activeKey)+1;
 $('#myRank').hidden=mine<=10;
 $('#myRank').textContent=mine>10?'あなたの順位：'+mine+'位':'';
 $('#ranks').innerHTML=order.slice(0,visibleRanks).map((k,j)=>{
   const rank=j+1;
   return '<button type="button" data-key="'+k+'" '+(k===activeKey?'aria-current="true" ':'')+(rank<4?'data-podium':'')+' aria-label="'+rank+'位 '+dayText(k)+'の運勢"><span><b>'+rank+'</b>位</span><strong>'+dayText(k)+'</strong></button>'
 }).join('');
 const more=$('#moreRanks');
 more.hidden=visibleRanks===order.length;
 more.textContent=more.hidden?'':(visibleRanks+1)+'〜'+Math.min(visibleRanks+20,order.length)+'位も見る';
}
$('#moreRanks').onclick=()=>{
 const start=visibleRanks;
 table(start+20);
 const next=$('#ranks').children[start];
 next.focus({preventScroll:true});
 next.scrollIntoView({block:'start'});
};

$('#ranks').onclick=e=>{
 const b=e.target.closest('button[data-key]');
 if(!b)return;
 const key=+b.dataset.key;
 // A different birthday in the list has no implied birth year.
 show(key,key===100*Number(m.value)+Number(d.value)?Number(yearInput.value):0);
};
$('#birthday').onsubmit=e=>{
 e.preventDefault();
 const year=+yearInput.value,month=+m.value,day=+d.value;
 if(!year||validDate(year,month,day))show(100*month+day,year);
};
table();

function previewIndex(options,year,key){
 if(options.length===1)return options[0];
 if(!year||year<1900||year>2027)return null;
 if(year===2027)return alternateIn2027.has(key)?options[1]:options[0];
 return options[2].includes(year)?options[1]:options[0];
}
function annualPreview(key,year){
 if(!year)return [];
 const id=previewIndex(calendar[key],year,key);
 const variant=annualDateIndex[key]?.[year-1900];
 if(!id||variant==null)return [];
 return [annual[id],...annualMore[variant]];
}
function updateExcerpt(){
 const text=annualPreview(activeKey,+yearInput.value);
 $('#opening').replaceChildren(...text.map(body=>{
   const p=document.createElement('p');
   p.textContent=body;
   return p;
 }));
 $('#beforeYear').hidden=!!text.length;
 $('#yourYears').hidden=!text.length;
 $('#askYear>label').textContent=text.length?'生まれた年':'生まれた年を選んでね';
}
function prepareExcerpt(){
 fillYears(lookupYear,+m.value,+d.value);
 lookupYear.value=yearInput.value;
 updateExcerpt();
}
lookupYear.onchange=()=>{
 yearInput.value=lookupYear.value;
 daysForMonth();
 updateExcerpt();
 $('#birthday').dispatchEvent(new Event('rankpicked'));
};

function show(key,year){
 if(!Object.hasOwn(calendar,key))return;
 activeKey=key;
 yearInput.value=year?String(year):'';
 const month=String(Math.floor(key/100));
 m.value=month;daysForMonth();d.value=String(key%100);
 const rank=order.indexOf(key)+1;
 $('#result').hidden=false;
 $('#dateName').textContent=dayText(key)+'生まれのあなたは';
 $('#rankTitle').innerHTML='2027年 第<b>'+rank+'</b>位';
 prepareExcerpt();
 table();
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
 early(false);
 $('#earlyMonths').replaceChildren(...months.slice(0,9));
 $('#lastMonths').replaceChildren(...months.slice(9));
}
const gallery=['01.png','02.jpg','03.jpg','04.png'];$('#gallery').innerHTML=gallery.map((v,i)=>'<a href="art/'+v+'" target="_blank" rel="noopener"><img src="art/'+v+'" loading="lazy" alt="ランキング画像 '+(100*i+1)+'〜'+Math.min(366,(i+1)*100)+'位を開く"></a>').join('');
const dialog=$('#shareSheet');
all('button.share').forEach(b=>b.onclick=()=>{
 const personal=Boolean(b.dataset.personal&&activeKey);
 const isPair=Boolean(b.dataset.pair&&!$('#pairResult').hidden);
 const url=document.querySelector('link[rel="canonical"]').href+(isPair?'#aisho':'');
 const text=isPair?'Urarinで占ったふたりの相性は'+$('#pairNumber').textContent+'%！「'+$('#pairTitle').textContent+'」。あなたも気になる人と占ってみてね。':personal?'Urarinの2027年誕生日ランキング、私は第'+(order.indexOf(activeKey)+1)+'位でした！ あなたは何位？':'2027年の誕生日ランキング、あなたは何位？ 気になるあの人との相性も占えるよ。';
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
