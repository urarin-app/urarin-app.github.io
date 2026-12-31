'use strict';

const solarSigns=['牡羊座','牡牛座','双子座','蟹座','獅子座','乙女座','天秤座','蠍座','射手座','山羊座','水瓶座','魚座'];
// Each line is addressed to the reader and selected for the person they chose.
const partnerWords=[
 ['「それ、私も一緒にやってみたい！」','あの人の心が弾むのは、楽しみなことにすぐ乗ってもらえたとき。誘われるのを待つより、あなたのほうから一緒に楽しみたい気持ちを見せてみて。'],
 ['「こないだ教えてくれたの、すごくよかった」','好きなものを覚えていてもらえると、じんわりうれしくなる人だよ。気に入ったところをひとつ添えると、次は一緒に、という話も出やすくなるよ。'],
 ['「これ、あなたならどうする？」','あの人にとって、自分の考えに興味を持ってもらえるのはうれしいこと。答えを聞いたら、あなたの意見も返してみて。違いがそのまま話の種になるよ。'],
 ['「あのとき、そばにいてくれて心強かった」','さりげなくしたことが、どんなふうに役に立ったのかを知りたい人。お礼を言いそびれたことがあるなら、少し時間がたった今でも十分に響くよ。'],
 ['「そういうところ、すごく好き」','あの人には、心が動いたそのときに伝えるのがいちばん。どんなところに惹かれたのか、照れずにあなたの言葉で褒めてみて。'],
 ['「そこまで気づいてくれたの、うれしかった」','手間をかけても、自分からはなかなか言わない人だよ。小さな気遣いをひとつ取り上げると、ちゃんと見ていてくれたんだと伝わるよ。'],
 ['「一緒に選ぶと、こんなに楽しいんだね」','相手が楽しめているか気になる人。迷う時間も含めて楽しかったと伝えてみて。次は、あの人自身の好みも聞かせてくれそう。'],
 ['「この話、あなたに聞いてほしかった」','あの人に響くのは、ほかの誰でもなく自分を選んでくれたと感じる言葉。ふたりでゆっくり話せるときに、あなたの本音を少しだけ聞かせてみて。'],
 ['「今度、一緒に初めての場所に行かない？」','まだ知らないものに心が弾む人だよ。行ってみたい場所をひとつ挙げて、そこで何をしたいかはふたりで考えてみて。'],
 ['「ずっと続けてるところ、尊敬してる」','周りが結果に注目するときこそ、そこまでの頑張りに触れてみて。普段なかなか人に話さない苦労も、あなたには打ち明けたくなりそう。'],
 ['「その発想、どこから来たの？ もっと聞きたい」','独自の考えを面白がってくれる人には、つい話が長くなりそう。わからないところは素直に聞くほうが、ふたりらしい話に広がるよ。'],
 ['「これを見たら、あなたを思い出したよ」','ふとした瞬間に自分を思い浮かべてもらえると、心が温まる人だよ。好きそうな景色や音楽に出会ったら、そのときの気持ちを短く添えてみて。']
];
const pairAdvice=[
 '似たところが多いぶん、「きっと同じ気持ち」と思い込みがち。ふたりで何かを決めるときは、いつものことでも「今日はどうしたい？」と聞くと、新しい一面が見えてくるよ。',
 '同じことを楽しんでいても、気持ちが盛り上がる瞬間には少しずれがありそう。すぐに返事がなくても、あとから相手がその話をもう一度持ち出すかに注目してみて。',
 '気軽に話せるぶん、せっかくの好意も冗談に紛れがち。ふたりで過ごしたいときには、「今度はふたりで」とひと言添えると、気持ちがまっすぐ届くよ。',
 '喜ばせたくて先回りしたことが、相手のやりたかったことと重なるかも。「ここは任せてもいい？」と役割をひとつ譲ると、相手の張り切る顔が見られそう。',
 '居心地がいいと、誘う役も聞き役もいつの間にか同じ人に。いつも誘われる側なら、今度は自分から。誘う側なら、あの人が行きたい場所を聞いてみて。',
 '好意の表し方に違いが出やすいふたり。言葉を待っていると、小さな気遣いを見落とすことも。「そうしてくれるとうれしい」と伝え合うのが近道だよ。',
 '相手の意見がはっきりしているほど、自分が合わせればいいと思うことがありそう。まずは小さな希望をひとつ伝えて。違いを楽しめるのがふたりの魅力だよ。'
];
function todayInJapan(){
 const now=new Date(Date.now()+9*3600000);
 return {year:now.getUTCFullYear(),month:now.getUTCMonth()+1,day:now.getUTCDate()};
}
function lastBirthDay(year,month,today=todayInJapan()){
 if(!month)return 31;
 const days=month===2 && year && !isLeap(year)?28:maxDay[month-1];
 if(year===today.year && month>=today.month)return month===today.month?today.day:0;
 return days;
}
function birthChart(year,month,day){
 const today=todayInJapan();
 if(![year,month,day].every(Number.isInteger)||year<1900||year>today.year||
    month<1||month>12||day<1||day>lastBirthDay(year,month,today))return null;
 // Use the same 12:00 JST convention as the personal 2026/2027 transit table.
 const instant=new Date(Date.UTC(year,month-1,day,3));
 const longitude=body=>Astronomy.Ecliptic(Astronomy.GeoVector(body,instant,true)).elon;
 const chart={sun:longitude('Sun'),venus:longitude('Venus'),mercury:longitude('Mercury'),mars:longitude('Mars')};
 return Object.values(chart).every(value=>value>=0&&value<360)?chart:null;
}
// Use the very same rounded percentage shown on the result and in the PNG.
// The diagnosis and the joint action are mutual. The suggested wording is directional.
function pairReading(a,b){
 if(!a||!b)return null;
 const first=a.sun,second=b.sun;
 const self=Math.floor(first/30),other=Math.floor(second/30);
 const gap=Math.abs(first-second),separation=Math.min(gap,360-gap);
 const row=Math.min(self,other),column=Math.abs(self-other);
 const [strength,story]=pairStories[row][column];
 const guide=pairBridges[row][column];
 const note=repairNotes[guide.tag];
 const score=pairPercent(first,second);
 const signs={tag:guide.tag,own:solarSigns[self],partner:solarSigns[other]};
 if(score<80){
  const quote='「'+(self<=other?guide.fromFirst:guide.fromSecond)+'」';
  const common={...signs,score,quote,care:guide.step,hint:score<50?note.boundary:note.progress,
    careHeading:score<60?'ふたりがうまくいくには':'距離を縮めるコツ',quoteHeading:'こんなふうに伝えてみて'};
  if(score<50)return {...common,title:guide.warning,body:guide.friction+guide.effect};
  if(score<60)return {...common,title:guide.concern,body:guide.friction};
  if(score<70)return {...common,title:guide.bridge,body:guide.friction+note.better};
  return {...common,title:guide.bridge,body:story+note.turn};
 }
 const [quote,hint]=partnerWords[other];
 const aspect=Math.round(separation/30);
 let body=story;
 if(score>=90){
  if(aspect===0)body+='気持ちが動く瞬間が似ていて、どちらかが一歩踏み出すと、もう一方も自然に応じやすいふたりだよ。';
  else if(aspect===2)body+='ふたりの強みは、ひとりの何げないひと言をもうひとりが拾って、次の楽しみに変えていけるところだよ。';
  else body+='心を許すほど、無理に相手に合わせなくても自分らしくいられることが、この恋の大きな魅力だよ。';
 }
 return {...signs,score,title:strength,body,quote,hint,care:pairAdvice[aspect],
  careHeading:'すれ違いを防ぐには',quoteHeading:'あの人に響くひと言'};
}

// Preview the year's first steps without changing the annual ranking or share image.
function forecastSteps({months,peak}){
 const strongest=list=>list.reduce((best,m)=>m.level>best.level?m:best);
 const first=strongest(months.slice(0,3));
 if(peak.month<9)return [first];
 // A later peak can leave a long gap. Only highlight genuine openings in between.
 const springSummer=months.slice(3,8).filter(m=>m.tone==='bright'||m.tone==='bridge');
 return springSummer.length?[first,strongest(springSummer)]:[first];
}

let currentPair=null;
const resultPair=$('#pairResult');
const pairForm=$('#pairForm');
const genderTitle={female:'女性',male:'男性',undisclosed:''};
function dateFields(prefix){
 const year=$('#'+prefix+'Year'),month=$('#'+prefix+'Month'),day=$('#'+prefix+'Day');
 const gender=pairForm.elements.namedItem(prefix+'Gender');
 const today=todayInJapan();
 for(let y=today.year;y>=1900;y--)year.add(new Option(y+'年',String(y)));
 for(let i=1;i<=12;i++)month.add(new Option(i+'月',String(i)));
 function setDays(keep){
  day.length=1;
  const max=lastBirthDay(+year.value,+month.value,today);
  for(let i=1;i<=max;i++)day.add(new Option(i+'日',String(i)));
  day.value=keep>0&&keep<=max?String(keep):'';
 }
 function setMonths(){
  for(const option of month.options)option.disabled=+year.value===today.year&&+option.value>today.month;
  if(month.selectedOptions[0]?.disabled)month.value='';
 }
 setDays(day.value);
 month.addEventListener('change',()=>setDays(day.value));
 year.addEventListener('change',()=>{setMonths();setDays(day.value)});
 function read(){
  if(!year.value||!month.value||!day.value||!Object.hasOwn(genderTitle,gender.value))return null;
  const chart=birthChart(+year.value,+month.value,+day.value);
  if(!chart)return null;
  return {chart,gender:gender.value,date:year.value+'年'+month.value+'月'+day.value+'日'};
 }
 function set(mm='',dd='',yy=''){
  year.value=yy;
  month.value=mm;
  setMonths();
  setDays(dd);
 }
 function clear(){
  set();
  for(const radio of gender)radio.checked=false;
 }
 return {year,month,day,read,set,clear};
}
const ownBirthday=dateFields('own'),otherBirthday=dateFields('other');
function resetOutlook(){
 $('#tweetPair').removeAttribute('href');
 resultPair.hidden=true;
 currentPair=null;
 $('#duoOutlook').replaceChildren();
 $('#pairStart').hidden=false;
 $('#pairError').textContent='';
}
function syncPairBirthday(){
 const year=yearInput.value;
 if(ownBirthday.year.value===year&&ownBirthday.month.value===m.value&&ownBirthday.day.value===d.value)return;
 ownBirthday.set(m.value,d.value,year);
 resetOutlook();
}
$('#birthday').addEventListener('change',syncPairBirthday);
$('#birthday').addEventListener('rankpicked',syncPairBirthday);
pairForm.addEventListener('change',resetOutlook);
pairForm.addEventListener('submit',event=>{
 event.preventDefault();
 resetOutlook();
 if(!pairForm.reportValidity())return;
 if(typeof Astronomy==='undefined'){
  $('#pairError').textContent='星のデータを読み込めなかったよ。ページを開き直してね。';
  return;
 }
 const own=ownBirthday.read(),other=otherBirthday.read();
 if(!own||!other){
  $('#pairError').textContent='ふたりの生年月日と性別をもう一度確認してね。';
  return;
 }
 const pair=pairReading(own.chart,other.chart);
 const {score}=pair;
 const years=coupleOutlook(pairTransit(own.chart),pairTransit(other.chart),score,pair.tag);
 // Only these display fields are used for the share poster.
 currentPair={score,years,title:pair.title,own:pair.own,partner:pair.partner};
 $('#duoOutlook').replaceChildren(...years.slice().reverse().map(flowPanel));
 const person=other.gender==='female'?'彼女':other.gender==='male'?'彼':'あの人';
 const address=text=>text.replaceAll('あの人',person);
 const shortDate=f=>f.month.value+'月'+f.day.value+'日';
 const [past,next]=pairOpeningFor(pair.tag,score,years.find(f=>f.year===2027).peak.month);
 const fields={
  pairLast:address(past),pairNext:address(next),
  pairDates:shortDate(ownBirthday)+' × '+shortDate(otherBirthday),
  pairNumber:score, pairSigns:pair.own+' × '+pair.partner+'の相性',pairBand:bandLabel(score),
  pairTitle:pair.title,pairBody:address(pair.body),pairCareHeading:pair.careHeading,pairCare:address(pair.care),
  pairQuoteHeading:address(pair.quoteHeading),pairQuote:pair.quote,pairHint:address(pair.hint)};
 for(const [id,value] of Object.entries(fields))$('#'+id).textContent=value;
 const intent=new URL('https://x.com/intent/tweet');
 intent.searchParams.set('text','あの人との相性は'+score+'％だった！\n「'+pair.title+'」\n\nみんなは何％？ #Urarin');
 intent.searchParams.set('url',document.querySelector('link[rel="canonical"]').href+'#aisho');
 $('#tweetPair').href=intent.href;
 $('#pairStart').hidden=true;
 resultPair.hidden=false;
 revealPairInk(resultPair);
 $('#pairOpening').focus({preventScroll:true});
 $('#aisho').scrollIntoView({block:'start'});
});
function bandLabel(score){
 return score>=90?'自然に惹かれ合うふたり':score>=80?'一緒にいるほど心地いいふたり':score>=60?'違いを楽しめる、補い合うふたり':'歩み寄るほど分かり合えるふたり';
}
pairForm.querySelector('.loveButton').disabled=false;
$('#editPair').addEventListener('click',()=>{
 resetOutlook();
 $('#aisho').focus({preventScroll:true});
 $('#aisho').scrollIntoView({block:'start'});
});

function flowPanel(flow){
 const {year,months,peak}=flow;
 const panel=document.createElement('section');
 panel.className='duoPanel';
 const label=months.map(m=>m.month+'月'+(m.top?'★':'')).join('、');
 const dots=months.map((entry,i)=>[12+i*24,110-entry.level*94]);
 const points=dots.map(p=>p.join(',')).join(' ');
 const overview=`<p class="duoOverview">${flow.summary}</p>`;
 const monthReading=(m,kind)=>`<div class="${kind}"><h5><b>${m.month}月</b>${m.title}${m.top?'<em aria-label="注目月">★</em>':''}</h5><p>${m.text}</p></div>`;
 const forecast=year===2027;
 const star=(x,y)=>'<path d="M0 -8 2.5 -2.6 8 -2 4 2 5 7.5 0 4.8 -5 7.5 -4 2 -8 -2 -2.5 -2.6Z" transform="translate('+x+' '+y+')" fill="#C9A44C" stroke="#4A2B7C" stroke-width="1.25"/>';
 panel.innerHTML=`
  <h4><b>${year}年</b>${year===2026?'の振り返り':'の予報'}</h4>
  <figure>
   <svg class="duoPlot" viewBox="0 0 288 118" role="img" aria-label="${year}年の恋の流れ。星の月は${flow.highlights.join('月、')}月。最も心が通いやすいのは${peak.month}月。">
    <path d="M12 22H276M12 51H276M12 80H276M12 109H276" fill="none" stroke="#D9A7F2" stroke-dasharray="2 3"/>
    <polyline vector-effect="non-scaling-stroke" points="${points}" stroke="currentColor" stroke-linejoin="round" stroke-linecap="round" stroke-width="2" fill="none"/>
    ${dots.map(([x,y],i)=>months[i].top?star(x,y):'').join('')}
   </svg>
   <figcaption aria-label="${label}">${months.map(m=>'<span'+(m.top?' class="focusMonth"':'')+'>'+m.month+'</span>').join('')}</figcaption>
  </figure>
  ${overview}
  ${forecast?forecastSteps(flow).map(m=>monthReading(m,'duoStep')).join(''):''}
  <details>
   <summary><span>${year}年の12か月を読む</span><span>月ごとの鑑定を閉じる</span></summary>
   ${months.map(m=>monthReading(m,'duoRow')).join('')}
  </details>`;
 const details=panel.querySelector('details');
 if(!forecast){
  const rows=[...details.querySelectorAll('.duoRow')];
  const earlier=document.createElement('div');
  earlier.id='earlierPair';earlier.hidden=true;earlier.append(...rows.slice(0,9));
  const reveal=document.createElement('button');
  reveal.type='button';reveal.setAttribute('aria-controls',earlier.id);
  const toggle=open=>{earlier.hidden=!open;reveal.setAttribute('aria-expanded',String(open));reveal.textContent=open?'1〜9月を閉じる':'1〜9月も読む'};
  reveal.onclick=()=>toggle(earlier.hidden);toggle(false);
  details.replaceWith(reveal,earlier,...rows.slice(9));
 }

 return panel;
}
