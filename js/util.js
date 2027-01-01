'use strict';
// Общее: палитра, форматирование, карточки, шаринг
const $=i=>document.getElementById(i);
const esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const nf=n=>Math.round(n).toLocaleString('ru-RU');
const pl=(n,a,b,c)=>{n=Math.abs(Math.round(n));const d=n%10,h=n%100;return d==1&&h!=11?a:d>1&&d<5&&(h<12||h>14)?b:c};
const C={red:'#ff4a26',plum:'#35103f',pink:'#ffb3d9',sun:'#ffd23f',sky:'#8fd0ff',cream:'#fff3e6'};

const CONFIG={
  name:'Год в ленте',
  site:'',                       // адрес сайта для карточек, например 'moydomen.uz'; пусто = берётся адрес страницы
  author:'Kamron',
  umami:'',                      // Website ID из Umami (вид: 1a2b3c4d-....); пусто = счётчик выключен
  umamiHost:'https://gateway.umami.is'  // Umami Cloud; для своего сервера впиши его адрес
};
// в январе подводят итоги прошлого года, а не первых дней нового
const recapYear=()=>{const d=new Date();return d.getFullYear()-(d.getMonth()?0:1)};
const inClaude=!!window.claude;
const siteUrl=()=>CONFIG.site?'https://'+CONFIG.site.replace(/^https?:\/\//,''):/^https?:$/.test(location.protocol)&&!inClaude&&location.hostname!=='localhost'?location.origin+location.pathname:'';

// Счётчик: только имя события из списка ниже, никаких данных из экспорта и догадок.
// Скрипт Umami не подключаем, шлём запрос сами: чужой код не должен работать рядом с чужой перепиской.
const EVENTS=['nachal','kartochka','k-eksportu','eksport-app','eksport-web','zagruzil','oshibka-fayla','demo','podelilsya','skachal','otpravil-cheloveku'];
const counting=()=>!!CONFIG.umami&&!inClaude&&/^https?:$/.test(location.protocol)&&!/^(localhost|127\.|\[::1\])/.test(location.hostname);
let umamiCache='';
async function track(ev){
  if(!counting()||navigator.webdriver||(ev&&!EVENTS.includes(ev)))return;
  let ref='';try{const r=new URL(document.referrer);if(r.origin!==location.origin)ref=r.origin}catch{}
  // из адреса берём только utm-метки
  const utm=new URLSearchParams([...new URLSearchParams(location.search)].filter(([k])=>k.startsWith('utm_'))).toString();
  const payload={website:CONFIG.umami,hostname:location.hostname,url:location.pathname+(utm?'?'+utm:''),referrer:ref,
    title:CONFIG.name,language:navigator.language,screen:`${screen.width}x${screen.height}`};
  if(ev)payload.name=ev;
  try{
    // keepalive: событие долетит, даже если сразу открылось приложение
    const r=await fetch(CONFIG.umamiHost+'/api/send',{method:'POST',keepalive:true,credentials:'omit',referrerPolicy:'no-referrer',
      headers:{'Content-Type':'application/json','x-umami-website-id':CONFIG.umami,'x-umami-hostname':location.hostname,...(umamiCache&&{'x-umami-cache':umamiCache})},
      body:JSON.stringify({type:'event',payload})});
    umamiCache=(await r.json()).cache||umamiCache;
  }catch{}}

const Card={
  F:'"Sofia Sans Extra Condensed","Arial Narrow",sans-serif',
  ready:()=>document.fonts.load('900 100px "Sofia Sans Extra Condensed"','Яа1').catch(()=>{}),
  base(c,title,big,bg=C.red){
    const g=c.getContext('2d');
    g.fillStyle=bg;g.fillRect(0,0,1080,1920);
    g.fillStyle=bg===C.sun?C.red:C.sun;g.beginPath();g.arc(1000,90,430,0,7);g.fill();
    g.fillStyle=bg===C.sun?'#ff7a3d':'#ffb21f';g.beginPath();g.arc(1000,90,270,0,7);g.fill();
    g.fillStyle=C.plum;g.beginPath();g.moveTo(0,1310);g.quadraticCurveTo(290,1160,560,1280);g.quadraticCurveTo(830,1390,1080,1250);g.lineTo(1080,1920);g.lineTo(0,1920);g.fill();
    const T=(t,x,y,z,col,max=920,al='left')=>{g.fillStyle=col;g.textAlign=al;let q=z;do g.font=`900 ${q}px ${Card.F}`;while(g.measureText(t).width>max&&(q-=4)>30);g.fillText(t,x,y)};
    T(title,80,220,130,C.plum,500);T(big,80,big.length<6?440:350,big.length<6?260:130,bg===C.sun?C.plum:C.cream,500);
    return T},
  sign(T){const u=siteUrl().replace(/^https?:\/\//,'').replace(/\/$/,'');T(u||CONFIG.name,80,1855,58,C.pink,920)}};

const Share={
  dl:null,
  say:(b,t)=>{const p=b.closest('.in').querySelector('[role=status]');if(p)p.textContent=t},
  blob:c=>new Promise(r=>c.toBlob(r,'image/png')),
  async save(b,blob){
    try{
      if(Share.dl)await Share.dl.save({filename:'god-v-lente.png',data:blob});
      else if(inClaude)throw 0;
      else{const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download='god-v-lente.png';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1e4)}
    }catch{Share.say(b,'Не сохранилось. Зажми картинку или кликни правой кнопкой и сохрани так.')}},
  async card(b){
    track(b.dataset.act==='share'?'podelilsya':'skachal');
    const c=b.closest('.in').querySelector('canvas'),blob=await Share.blob(c);
    if(b.dataset.act==='share'){
      const d={files:[new File([blob],'god-v-lente.png',{type:'image/png'})]};
      if(navigator.canShare?.(d))try{await navigator.share(d);return}catch(e){if(e.name==='AbortError')return}}
    Share.save(b,blob)},
  async text(t,b){
    track('otpravil-cheloveku');
    const u=siteUrl(),d=u?{text:t,url:u}:{text:t};
    if(navigator.share)try{await navigator.share(d);return}catch(e){if(e.name==='AbortError')return}
    const full=u?t+' '+u:t;
    try{await navigator.clipboard.writeText(full);Share.say(b,'Скопировано, вставь в чат.')}catch{Share.say(b,full)}}};
if(inClaude)try{window.claude.use('downloads').then(d=>Share.dl=d).catch(()=>{})}catch{}
