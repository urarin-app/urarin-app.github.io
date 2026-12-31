'use strict';
// Build a 4:5 PNG entirely on this device, from the result already on screen.
const socialPreview=$('#socialPreview'),sendPicture=$('#sendPicture'),savePicture=$('#savePicture');
let imageGeneration=0,preparedFile=null,previewURL='';
function releasePicture(){
 imageGeneration++;
 if(previewURL)URL.revokeObjectURL(previewURL);
 previewURL='';preparedFile=null;
 sendPicture.hidden=savePicture.hidden=true;
 savePicture.removeAttribute('href');
 socialPreview.replaceChildren();
 $('#imageStatus').textContent='';
}
dialog.addEventListener('close',releasePicture);
function loadSiteImage(src){
 return new Promise((resolve,reject)=>{
  const img=new Image();
  img.onload=()=>resolve(img);
  img.onerror=reject;
  img.src=src;
 });
}
function posterCanvas(data,mascot,qr){
 const canvas=document.createElement('canvas');
 canvas.width=1080;canvas.height=1350;
 const ctx=canvas.getContext('2d');
 const cream='#fffaf4', gold='#ffe2a2',dark='#482e68';
 const couple=Boolean(data.years);
 function text(value,x,baseline,size,color,weight=650,align='center',maxWidth=936){
  const face=' -apple-system, BlinkMacSystemFont, "Hiragino Sans", "Noto Sans JP", "Yu Gothic", sans-serif';
  const setSize=s=>{ctx.font=weight+' '+s+'px'+face};
  setSize(size);
  let w=ctx.measureText(value).width;
  if(w>maxWidth){setSize(Math.floor(size*maxWidth/w));w=ctx.measureText(value).width}
  ctx.textAlign=align;ctx.fillStyle=color;ctx.textBaseline='alphabetic';
  ctx.fillText(value,x,baseline,maxWidth);
  return w;
 }
 function gradient(y,end,colors){
  const g=ctx.createLinearGradient(0,y,0,end);
  colors.forEach((color,i)=>g.addColorStop(i/(colors.length-1),color));return g;
 }
 function sparkle(x,y,r,color){
  ctx.fillStyle=color;ctx.beginPath();ctx.moveTo(x,y-r);
  ctx.quadraticCurveTo(x+r*.15,y-r*.15,x+r*.87,y);
  ctx.quadraticCurveTo(x+r*.15,y+r*.15,x,y+r);
  ctx.quadraticCurveTo(x-r*.15,y+r*.15,x-r*.87,y);
  ctx.quadraticCurveTo(x-r*.15,y-r*.15,x,y-r);ctx.fill();
 }
 function star(x,y,r){
  ctx.beginPath();
  for(let i=0;i<10;i++){
   const a=(i/5-.5)*Math.PI,dist=i%2?r*.49:r;
   ctx.lineTo(x+Math.cos(a)*dist,y+Math.sin(a)*dist);
  }
  ctx.closePath();ctx.lineJoin='round';ctx.strokeStyle=cream;ctx.lineWidth=7;ctx.stroke();
  ctx.fillStyle='#ffcd58';ctx.fill();ctx.lineWidth=2.3;ctx.strokeStyle='#ad660b';ctx.stroke();
 }
 function panel(x,y,w,h,r,color){
  ctx.beginPath();ctx.moveTo(x+r,y);ctx.arcTo(x+w,y,x+w,y+h,r);ctx.arcTo(x+w,y+h,x,y+h,r);
  ctx.arcTo(x,y+h,x,y,r);ctx.arcTo(x,y,x+w,y,r);ctx.closePath();
  ctx.fillStyle=color;ctx.fill();
 }
 function rule(x,y,end,color,width=2){
  ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(end,y);ctx.lineWidth=width;ctx.strokeStyle=color;ctx.stroke();
 }
 ctx.fillStyle=gradient(0,1350,['#412968','#7554a3','#a982bd','#54347f']);
 ctx.fillRect(0,0,1080,1350);
 let seed=4949;
 for(let i=0;i<275;i++){
  seed=(seed*16807)%2147483647;const x=seed%1080;
  seed=(seed*16807)%2147483647;const y=seed%1350;
  ctx.fillStyle=i%3?'#ffe7fa6b':'#fff2c391';ctx.beginPath();ctx.arc(x,y,1+i%4*.42,0,2*Math.PI);ctx.fill();
 }
 // Blend the same unmodified hero artwork into the poster's night sky.
 const art=document.createElement('canvas');art.width=680;art.height=510;
 const sky=art.getContext('2d');
 sky.drawImage(mascot,0,0,680,510);
 sky.globalCompositeOperation='destination-in';
 for(const [x,y] of [[680,0],[0,510]]){
   const fade=sky.createLinearGradient(0,0,x,y);
   fade.addColorStop(0,'transparent');fade.addColorStop(x?.22:.065,'white');
   fade.addColorStop(x?.84:.925,'white');fade.addColorStop(1,'transparent');
   sky.fillStyle=fade;sky.fillRect(0,0,680,510);
 }
 ctx.drawImage(art,433,6);
 for(const [x,y,r] of [[49,60,10],[513,66,14],[46,287,8],[520,470,18],[996,521,13],[60,1168,11],[788,1267,12],[826,1172,7]])sparkle(x,y,r,gold);
 if(couple){
  text('ふたりの相性',78,151,71,cream,700,'left',457);
  text(data.own+'  ×  '+data.partner,80,231,44,'#ffe3f4',600,'left',450);
  const w=text(String(data.score),63,457,240,gold,760,'left',371);
  text('%',71+w,454,103,gold,700,'left',113);
 }else{
  text('2027年の運勢',78,141,62,cream,700,'left',455);
  text('誕生日ランキング',78,222,50,'#ffe3f4',650,'left',448);
  const w=text(String(data.rank),62,454,230,gold,760,'left',364);
  text('位',81+w,447,83,gold,700,'left',97);
 }
 const line=couple?data.title:'あなたの誕生日は何位？';
 const width=text(line,540,581,55,cream,700,'center',865);
 sparkle(540-width/2-45,561,17,gold);sparkle(540+width/2+45,561,17,gold);
 panel(53,635,974,504,48,'#ffe4ac');panel(58,640,964,494,44,'#fffafd');
 if(couple){
  data.years.forEach((flow,i)=>{
   const y=662+235*i;
   const ink=i?'#9f345f':'#684193',stroke=i?'#da5188':'#8660bd';
   text(flow.year+'年'+(i?'の予報':'の振り返り'),94,y+42,39,ink,720,'left',400);
   text('注目月　'+flow.highlights.map(n=>n+'月').join('・'),982,y+42,34,dark,610,'right',480);
   const points=flow.months.map((m,j)=>[120+j*76.4,y+174-104*m.level]);
   const path=()=>{ctx.beginPath();for(const [x,py] of points)ctx.lineTo(x,py)};
   path();ctx.lineTo(points[11][0],y+178);ctx.lineTo(120,y+178);ctx.closePath();
   ctx.fillStyle=gradient(y+78,y+179,[stroke+'4d',stroke+'04']);ctx.fill();
   rule(116,y+174,964,'#e5d8e9');
   path();ctx.lineJoin='round';ctx.lineCap='round';ctx.strokeStyle=stroke;ctx.lineWidth=7;ctx.stroke();
   points.forEach(([x,py],idx)=>{
    const m=flow.months[idx];if(m.top)star(x,py,20);
    text(m.month+'月',x,y+211,28,m.top?ink:'#625476',m.top?750:530,'center',70);
   });
  });
  rule(92,891,988,'#e6d6e7');
 }else{
  text('全366日の誕生日占い',540,770,62,dark,700);
  rule(161,828,919,'#decee7');
  text('2026年の流れを、ひと月ずつ。',540,928,48,'#784e93',620);
  text('2027年の総合運も、少しだけ。',540,1012,48,'#784e93',620);
 }
 text('Urarin',78,1242,71,cream,750,'left');
 text('うらりん',315,1239,32,gold,600,'left');
 text(couple?'ふたりの誕生日で、あなたも占ってみてね':'誕生日を選んで、あなたの順位もチェック',82,1301,37,'#fff4fe',600,'left',735);
 const edge=qr.naturalWidth/10*4;
 ctx.imageSmoothingEnabled=false;
 ctx.drawImage(qr,1024-edge,1244-edge/2,edge,edge);
 return canvas;
}
async function preparePicture(data){
 releasePicture();
 const current=imageGeneration,kind=data.years?'pair':'rank';
 socialPreview.textContent='画像を作っています…';
 $('#imageNote').textContent=kind==='pair'?'画像にはふたりの星座が入ります。生年月日と性別は入りません。':'順位から誕生日がわかる場合があります。';
 try{
  const [mascot,qr]=await Promise.all([loadSiteImage('art/urarin-smile.jpg'),loadSiteImage('art/'+kind+'-sns.png?v=10')]);
  if(current!==imageGeneration)return;
  const canvas=posterCanvas(data,mascot,qr);
  const blob=await new Promise(resolve=>canvas.toBlob(resolve,'image/png'));
  if(!blob)throw new Error('PNG');
  if(current!==imageGeneration)return;
  const name='Urarin-'+(data.years?'aisho-2026-2027':'ranking-2027')+'.png';
  const img=new Image();
  img.alt=data.years?'ふたりの相性'+data.score+'%　'+data.title+'　'+data.years.map(f=>f.year+'年の注目月は'+f.highlights.join('月、')+'月').join('。'):'2027年の誕生日ランキング 第'+data.rank+'位';
  previewURL=URL.createObjectURL(blob);
  img.src=previewURL;
  socialPreview.replaceChildren(img);
  savePicture.href=previewURL;savePicture.download=name;savePicture.hidden=false;
  if(navigator.share&&navigator.canShare&&typeof File==='function'){
    try{
     preparedFile=new File([blob],name,{type:'image/png'});
     sendPicture.hidden=!navigator.canShare({files:[preparedFile]});
    }catch{preparedFile=null}
  }
  if(sendPicture.hidden)$('#imageStatus').textContent='画像を保存して、好きなSNSの投稿に添付できます。';
 }catch{
  if(current!==imageGeneration)return;
  socialPreview.textContent='画像を作れませんでした。もう一度開くか、下の文章とリンクを使ってください。';
 }
}
sendPicture.onclick=async()=>{
 if(!preparedFile)return;
 const current=imageGeneration;
 try{
  await navigator.share({files:[preparedFile]});
 }catch(err){
  if(current===imageGeneration&&err.name!=='AbortError')$('#imageStatus').textContent='画像を保存してから、SNSの投稿に添付してください。';
 }
};
savePicture.onclick=()=>{$('#imageStatus').textContent='保存できない場合は、プレビュー画像を長押しするか、右クリックで保存してください。'};
