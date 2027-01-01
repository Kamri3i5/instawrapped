'use strict';
/* ---------- слайды ---------- */
const deco={
 rings:(a,b)=>`<g fill="none" stroke-width="46"><circle cx="400" cy="800" r="330" stroke="${a}"/><circle cx="400" cy="800" r="230" stroke="${b}"/><circle cx="400" cy="800" r="130" stroke="${a}"/></g>`,
 wave:(a,b)=>`<path d="M0 640Q110 520 210 620T400 570V800H0Z" fill="${a}"/><path d="M0 730Q120 640 230 720T400 680V800H0Z" fill="${b}"/>`,
 rays:(a)=>`<g fill="${a}">${Array.from({length:12},(_,i)=>`<path d="M200 -40 L${200+900*Math.cos(i*Math.PI/6)} ${-40+900*Math.sin(i*Math.PI/6)} L${200+900*Math.cos(i*Math.PI/6+.26)} ${-40+900*Math.sin(i*Math.PI/6+.26)}Z"/>`).join('')}</g>`,
 arch:(a,b)=>`<path d="M220 0A180 180 0 0 0 400 180V0Z" fill="${a}"/><path d="M0 800V620A180 180 0 0 1 180 800Z" fill="${b}"/>`,
 blobs:(a,b)=>`<circle cx="370" cy="60" r="150" fill="${a}"/><circle cx="20" cy="770" r="120" fill="${b}"/>`};
const slide=(bg,fg,ac,d,h)=>`<section class="s" data-bg="${bg}" data-fg="${fg}" style="--bg:${bg};--fg:${fg};--ac:${ac}"><svg class="deco" viewBox="0 0 400 800" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${d}</svg><div class="in">${h}</div></section>`;
const num=(n)=>`<div class="big" data-n="${Math.round(n)}">${nf(n)}</div>`;
const rows=(a,f=mask)=>`<div class="rows">${a.map(([n,v],i)=>`<div class="row"><span>${i+1}</span><span>${esc(f(n))}</span><span>${nf(v)}</span><u style="width:${v/a[0][1]*100}%"></u></div>`).join('')}</div>`;
const facts=a=>`<div class="facts">${a.filter(x=>x[0]).map(([v,t])=>`<div><b>${esc(typeof v==='number'?nf(v):v)}</b><span>${t}</span></div>`).join('')}</div>`;
const dur=t=>{t/=6e4;return t<1?'<1 мин':t<60?Math.round(t)+' мин':(t/60).toFixed(1).replace('.',',')+' ч'};
const hh=h=>String(h).padStart(2,'0')+':00';
function clock(h){const m=Math.max(...h,1),p=(r,a)=>`${200+r*Math.cos(a)} ${200+r*Math.sin(a)}`;
  return`<svg class="ch" viewBox="0 0 400 400" style="max-width:400px;margin:auto" role="img" aria-label="Активность по часам">${h.map((v,i)=>{const a=i*Math.PI/12-Math.PI/2+.02,b=a+Math.PI/12-.04,r=62+100*v/m;return`<path d="M${p(58,a)}L${p(r,a)}A${r} ${r} 0 0 1 ${p(r,b)}L${p(58,b)}A58 58 0 0 0 ${p(58,a)}Z" fill="${v===m?C.red:C.sun}"/>`}).join('')}${[0,6,12,18].map(x=>{const a=x*Math.PI/12-Math.PI/2;return`<text x="${200+182*Math.cos(a)}" y="${206+182*Math.sin(a)}" text-anchor="middle" font-size="18" font-weight="800" fill="${C.cream}">${x}</text>`}).join('')}</svg>`}
function heat(y,days){const m=[...days.values()][0]||1,f=new Date(y,0,1),o=(f.getDay()+6)%7;let r='',l='';
  for(let d=new Date(y,0,1),i=0;d.getFullYear()===y;d.setDate(d.getDate()+1),i++){const v=days.get(day(d))||0,c=(i+o)/7|0,w=(i+o)%7,half=c>26;
    r+=`<rect x="${(c%27)*15}" y="${w*15+(half?146:20)}" width="13" height="13" rx="3" fill="${v?C.plum:'#fff'}" opacity="${v?(.25+.75*Math.sqrt(v/m)).toFixed(2):.45}"/>`;
    if(d.getDate()===1&&c%27<26)l+=`<text x="${(c%27)*15}" y="${half?140:14}" font-size="13" font-weight="600" fill="${C.plum}">${MON[d.getMonth()]}</text>`}
  return`<svg class="ch" viewBox="0 0 404 252" style="max-width:min(100%,46vh)" role="img" aria-label="Активность по дням">${l}${r}</svg>`}
function build(){
  const s=S=calc(Y),per=Y?`в ${Y}`:'за всё время',o=[],P=C.plum,W=C.cream;
  const ys=years();
  o.push(slide(C.red,P,C.cream,deco.wave('#ff7a3d',C.sun),`<h2>${D.me?esc(mask(D.me))+', вот':'Вот'} твоя инста</h2><div class="big">${Y||'всё'}</div>${D.demo?'<p>Это демо на выдуманных данных.</p>':''}<p>Какой период смотрим?</p><div class="chips">${ys.slice(0,8).map(y=>`<button data-y="${y}" aria-pressed="${y===Y}">${y}</button>`).join('')}<button data-y="0" aria-pressed="${!Y}">Всё время</button></div>`));
  const g=Quick.saved();if(g&&(!Y||Y===g.y))o.push(Quick.compareSlide(g,s));
  if(s.total){const m=Math.max(...s.months),bi=s.months.indexOf(m);
   o.push(slide(C.sun,P,C.red,deco.arch('#ffbf1f','#ffbf1f'),`<h2>Действий ${per}</h2>${num(s.total)}<p>Сообщения, лайки, комменты, сторис, сохранёнки. ${Y?'Больше всего пришлось на '+['январь','февраль','март','апрель','май','июнь','июль','август','сентябрь','октябрь','ноябрь','декабрь'][bi]+'.':''}</p><div class="bars">${s.months.map((v,i)=>`<div><i style="height:${v/m*100}%"></i>${MON[i][0].toUpperCase()}</div>`).join('')}</div>`))}
  if(s.sent)o.push(slide(P,W,C.pink,deco.rings('#451a50','#3f1649'),`<h2>Отправлено сообщений</h2>${num(s.sent)}${facts([[s.got,'пришло тебе'],[s.nwords,pl(s.nwords,'слово','слова','слов')+' написано'],[s.voice,'голосовых'],[s.photo,'фото и видео'],[s.call>=1?s.call:0,pl(s.call,'час','часа','часов')+' созвонов']])}`));
  if(s.chats.length>1)o.push(slide(C.pink,P,C.red,deco.blobs('#ff9ccc','#ff9ccc'),`<h2>Топ чатов</h2>${rows(s.chats.slice(0,5).map(c=>[c.title,c.msgs.length]))}<p>Чатов с твоими сообщениями: ${s.chats.length}.</p>`));
  if(s.bff&&s.bff.n>20){const f=s.bff,p=Math.round(f.me/f.n*100);
   o.push(slide(C.red,W,C.sun,deco.rays('#f53f1b'),`<h2>Человек года</h2><div class="big w">${esc(mask(f.title))}</div><div class="split"><span style="width:${p}%;background:${C.sun};color:${P}">ты ${p}%</span><span style="flex:1;background:${P};text-align:right">${100-p}%</span></div>${facts([[f.n,pl(f.n,'сообщение','сообщения','сообщений')+' на двоих'],[f.streak,pl(f.streak,'день','дня','дней')+' подряд без перерыва'],[dur(f.rMe),'ты отвечаешь обычно'],[dur(f.rThem),'отвечают тебе']])}<p>${f.startMe>f.startThem*1.15?`Первым сообщением чаще отмечаешься ты: ${f.startMe} против ${f.startThem}.`:f.startThem>f.startMe*1.15?`Чаще первыми пишут тебе: ${f.startThem} против ${f.startMe}.`:'Первыми пишете почти поровну.'}</p><div class="act" style="justify-content:flex-start"><button data-act="bff">Отправить этому человеку</button></div><p class="sm" role="status"></p>`))}
  if(s.reel+s.reelIn>5)o.push(slide(C.sky,P,C.red,deco.wave('#74c2fb','#5cb4f5'),`<h2>Рилсов и постов скинуто в директ</h2>${num(s.reel)}<p>А тебе прислали ${nf(s.reelIn)}.</p>${s.reelTo.length?rows(s.reelTo):''}`));
  if(s.likes.length)o.push(slide(C.sun,P,C.red,deco.blobs('#ffbf1f','#ffbf1f'),`<h2>${pl(s.likes.length,'Лайк','Лайка','Лайков')} ${per}</h2>${num(s.likes.length)}${s.likeTop.length?`<p>Кому досталось больше всех:</p>${rows(s.likeTop,at)}`:''}${s.storyLikes.length?`<p>Плюс ${nf(s.storyLikes.length)} ${pl(s.storyLikes.length,'лайк','лайка','лайков')} на сторис${s.storyTop?', чаще всего '+esc(at(s.storyTop[0])):''}.</p>`:''}`));
  if(s.reposts)o.push(slide(C.red,W,C.sun,deco.rings('#f53f1b','#ea3813'),`<h2>${pl(s.reposts,'Репост','Репоста','Репостов')} ${per}</h2>${num(s.reposts)}${s.repostTop.length?`<p>Кого репостишь чаще всего:</p>${rows(s.repostTop,at)}`:''}`));
  if(s.total>30){const m=s.hours.indexOf(Math.max(...s.hours)),w=s.dow.indexOf(Math.max(...s.dow));
   o.push(slide(P,W,C.sun,deco.arch('#451a50','#451a50'),`<h2>Твой час: ${hh(m)}</h2>${clock(s.hours)}<p>Самый активный день недели: ${['понедельник','вторник','среда','четверг','пятница','суббота','воскресенье'][w]}. Ночью, с 0 до 5, проходит ${Math.round(s.night*100)}% всего.</p>`))}
  if(s.topDay)o.push(slide(C.sky,P,C.red,deco.blobs('#74c2fb','#74c2fb'),`<h2>Самый залипательный день</h2><div class="big w">${dayTxt(s.topDay[0])}</div><p>${nf(s.topDay[1])} ${pl(s.topDay[1],'действие','действия','действий')} за сутки.</p>${Y?heat(Y,s.days):''}${facts([[s.streak,pl(s.streak,'день','дня','дней')+' подряд в инсте'],[s.days.size,pl(s.days.size,'активный день','активных дня','активных дней')]])}`));
  if(s.words.length>4){const m=s.words[0][1];
   o.push(slide(C.red,W,C.sun,deco.wave('#f53f1b','#ea3813'),`<h2>Слово года</h2><div class="big w">${esc(s.words[0][0])}</div><p>${nf(m)} ${pl(m,'раз','раза','раз')}. А ещё ты любишь:</p><div class="cloud">${s.words.slice(1,13).map(([w,n])=>`<span style="font-size:${Math.round(22+26*Math.sqrt(n/m))}px">${esc(w)}</span>`).join('')}</div>`))}
  if(s.emoji.length){const[a,...r]=s.emoji;
   o.push(slide(C.pink,P,C.red,deco.rings('#ffa5d2','#ffc0e0'),`<h2>Эмодзи года</h2><div style="font-size:clamp(120px,34vw,200px);line-height:1.1">${a[0]}</div><p>${nf(a[1])} ${pl(a[1],'раз','раза','раз')}</p><div class="emo">${r.map(([e,n],i)=>`<span style="font-size:${50-i*3}px">${e}<small>${nf(n)}</small></span>`).join('')}</div>`))}
  if(s.posts+s.stories+s.reels+s.comments+s.saved)o.push(slide(C.cream,P,C.red,deco.arch(C.pink,C.sun),`<h2>Что осталось после тебя</h2>${facts([[s.stories,'сторис'],[s.posts,pl(s.posts,'пост','поста','постов')],[s.reels,pl(s.reels,'рилс','рилса','рилсов')],[s.comments,pl(s.comments,'коммент','коммента','комментов')],[s.saved,pl(s.saved,'сохранёнка','сохранёнки','сохранёнок')]])}`));
  if(s.nF||s.nG)o.push(slide(P,W,C.sun,deco.blobs('#451a50','#451a50'),`<h2>Подписки</h2>${facts([[s.newF,pl(s.newF,'новый подписчик','новых подписчика','новых подписчиков')+' '+per],[s.newG,pl(s.newG,'новая подписка','новые подписки','новых подписок')+' '+per],[s.fans,'подписаны на тебя, а ты нет']])}${s.cold.length?`<h3 style="font-size:36px">Не подписаны в ответ: ${nf(s.cold.length)}</h3><div class="chips list">${s.cold.slice(0,300).map(u=>`<span>${esc(at(u))}</span>`).join('')}</div><p class="sm">Сюда попадают и паблики со звёздами.</p>`:s.short?'<p class="sm">Кто не подписан в ответ, видно только в экспорте за всё время.</p>':''}`));
  if(D.topics.length)o.push(slide(C.sky,P,C.red,deco.rays('#7fc7fb'),`<h2>Что инста думает о тебе</h2><p>Темы, которые алгоритм записал тебе в интересы:</p><div class="chips list" style="max-height:46vh">${[...new Set(D.topics)].slice(0,40).map(t=>`<span>${esc(t)}</span>`).join('')}</div>`));
  o.push(slide(C.sun,P,C.red,deco.rays('#ffc824'),`<h2>Твой тип</h2><div class="big w">${s.type[1]}</div><p>${s.type[2]}</p>`));
  o.push(slide(C.pink,P,C.red,deco.blobs('#ff9ccc','#ff9ccc'),`<canvas id="card" class="card" width="1080" height="1920" role="img" aria-label="Итоговая карточка"></canvas><div class="act"><button data-act="share">Поделиться</button><button data-act="save">Скачать</button><button id="hide">${hide?'Показать имена':'Скрыть имена'}</button><button id="again">Другие файлы</button></div><p role="status" class="sm" style="align-self:center"></p>`));
  $('deck').innerHTML=o.join('');
  $('seg').innerHTML=o.map((_,i)=>`<button data-i="${i}" aria-label="Слайд ${i+1}"><i></i></button>`).join('');
  io.disconnect();for(const e of $('deck').children)io.observe(e);
  document.fonts.load('900 100px "Sofia Sans Extra Condensed"','Яа1').catch(()=>{}).then(()=>{card();const c=$('cmp');if(c)Quick.drawCompare(c,g,S)})}
function card(){
  const c=$('card');if(!c)return;const s=S,T=Card.base(c,'Моя лента',Y?String(Y):'за всё время');
  const st=[[s.sent,pl(s.sent,'сообщение','сообщения','сообщений')],[s.likes.length,pl(s.likes.length,'лайк','лайка','лайков')],[s.reposts,pl(s.reposts,'репост','репоста','репостов')],[s.reel,'рилсов в директ'],[s.stories,'сторис'],[s.streak,pl(s.streak,'день','дня','дней')+' подряд'],[s.comments,pl(s.comments,'коммент','коммента','комментов')]].filter(x=>x[0]).slice(0,4);
  st.forEach(([n,l],i)=>{const x=80+(i%2)*480,y=690+(i>>1)*270;T(nf(n),x,y,170,C.cream,440);T(l,x,y+74,74,C.plum,440)});
  const top=s.chats.slice(0,3);
  if(top.length){T('Топ чатов',80,1405,66,C.pink);top.forEach((q,i)=>T(`${i+1}  ${mask(q.title)}`,80,1480+i*72,72,C.cream,900))}
  T(s.type[1],80,1755,112,C.sun);Card.sign(T)}

/* ---------- управление ---------- */
let cur=0;const deck=$('deck'),calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
const go=(i,b)=>{i=Math.max(0,Math.min(deck.children.length-1,i));deck.scrollTo({left:i*deck.clientWidth,behavior:b||(calm?'instant':'smooth')})};
const io=new IntersectionObserver(es=>{for(const e of es)if(e.isIntersecting)enter(e.target)},{root:deck,threshold:.6});
function enter(el){
  cur=[...deck.children].indexOf(el);
  $('show').style.setProperty('--fgc',el.dataset.fg);$('show').style.setProperty('--bgc',el.dataset.bg);
  [...$('seg').children].forEach((b,i)=>b.className=i<=cur?'d':'');
  const last=cur===deck.children.length-1;$('prev').style.visibility=cur?'visible':'hidden';$('next').style.visibility=last?'hidden':'visible';
  if(last)$('prev').style.visibility='hidden';
  if(el.classList.contains('on'))return;el.classList.add('on');
  const n=el.querySelector('[data-n]');if(n&&!calm){const v=+n.dataset.n,t0=performance.now();const f=t=>{const k=Math.min(1,Math.max(0,(t-t0)/900));n.textContent=nf(v*(1-(1-k)**3));if(k<1)requestAnimationFrame(f)};requestAnimationFrame(f)}}
function open_(){const y=years(),now=recapYear();Y=y.includes(now)?now:y[0];$('home').hidden=true;$('show').hidden=false;build();go(0,'instant')}
$('next').onclick=()=>go(cur+1);$('prev').onclick=()=>go(cur-1);
$('seg').onclick=e=>{const b=e.target.closest('button');if(b)go(+b.dataset.i)};
addEventListener('keydown',e=>{if($('show').hidden)return;if(e.key==='ArrowRight'){e.preventDefault();go(cur+1)}if(e.key==='ArrowLeft'){e.preventDefault();go(cur-1)}});
addEventListener('resize',()=>{if(!$('show').hidden)go(cur,'instant')});
deck.onclick=e=>{
  const b=e.target.closest('button');
  if(!b){if(e.target.closest('.list,canvas')||String(getSelection()))return;go(cur+(e.clientX<innerWidth*.3?-1:1));return}
  if(b.dataset.y!==undefined){Y=+b.dataset.y;build();go(0,'instant')}
  else if(b.id==='hide'){hide=!hide;build();go(deck.children.length-1,'instant')}
  else if(b.id==='again'){D=null;$('show').hidden=true;$('home').hidden=false;deck.innerHTML='';$('files').value=$('folder').value='';$('msg').textContent=''}
  else if(b.dataset.act==='bff'){const f=S.bff;Share.text(`Ты мой человек года в инсте: ${nf(f.n)} ${pl(f.n,'сообщение','сообщения','сообщений')} на двоих${f.streak>2?` и ${f.streak} ${pl(f.streak,'день','дня','дней')} подряд`:''}. А кто твой?`,b)}
  else if(b.dataset.act)Share.card(b)};
$('files').onchange=$('folder').onchange=e=>e.target.files.length&&load([...e.target.files]);
const dz=$('home');
$('have').onclick=()=>{$('box').hidden=false;$('box').scrollIntoView({block:'center',behavior:calm?'instant':'smooth'})};
dz.ondragover=e=>{e.preventDefault();$('drop').className='over'};dz.ondragleave=()=>$('drop').className='';
dz.ondrop=async e=>{e.preventDefault();$('drop').className='';
  const es=[...e.dataTransfer.items].map(i=>i.webkitGetAsEntry?.()).filter(Boolean),fb=[...e.dataTransfer.files],out=[];
  const rec=async(n,p)=>{if(n.isFile){const f=await new Promise((a,b)=>n.file(a,b));f._p=p+n.name;if(/\.(json|zip|html)$/i.test(f.name))out.push(f)}
    else{const r=n.createReader();for(;;){const q=await new Promise((a,b)=>r.readEntries(a,b));if(!q.length)break;for(const x of q)await rec(x,p+n.name+'/')}}};
  try{for(const x of es)await rec(x,'')}catch{}
  $('box').hidden=false;load(out.length?out:fb)};

/* ---------- демо ---------- */
$('demo').onclick=()=>{
  let q=7;const r=()=>(q=(q*16807)%2147483647)/2147483647,pk=a=>a[r()*a.length|0];
  const y=recapYear(),a0=+new Date(y,0,1),span=Math.max(864e5*40,Math.min(Date.now(),+new Date(y+1,0,1)-1)-a0);
  const T=()=>{const d=new Date(a0+Math.sqrt(r())*span*.999);d.setHours(pk([0,1,8,12,13,17,18,19,20,21,21,22,22,22,23,23]),r()*60|0);return+d};
  const L='го на пробежку завтра|ахаха блин|скинь домашку пожалуйста|кофе после пары?|братан это жиза 😂|ты где|опоздаю минут на десять 😭|красиво вышло 🔥|погнали вечером|давай завтра созвон|жиза 😂😂|пара отменилась 🔥|спасибо ❤️|блин проспал|кофе и пробежка'.split('|');
  const R=blank();R.me='Я';const N=[['Азиз',2600],['Дилноза',1450],['Группа 212',900],['Тимур',520],['Севара',260],['Беговой чат',140]];
  N.forEach(([n,k],i)=>{const g=/Групп|чат/.test(n),raw=[];for(let j=0;j<k;j+=4){let t=T();for(let z=0;z<4;z++){t+=r()*6e5;const m={sender_name:r()<.52?'Я':n,timestamp_ms:t|0?Math.round(t):t,content:pk(L)};if(r()<.16){m.share={link:'https://www.instagram.com/reel/x/'}}else if(r()<.05)m.audio_files=[1];raw.push(m)}}
    R.threads.set(n,{title:n,people:g?['Я',n,'Ещё кто-то']:[n,'Я'],raw})});
  const U=['run.tashkent','dizayn.kundaligi','aziz_demo','kofe.va.kod','mashina.uz.demo','sevara_demo','tungi.shahar'];
  for(let i=0;i<4200;i++)R.likes.push({t:T(),u:U[r()*r()*7|0]});for(let i=0;i<310;i++)R.storyLikes.push({t:T(),u:U[r()*r()*7|0]});
  for(let i=0;i<86;i++)R.stories.push({t:T()});for(let i=0;i<9;i++)R.posts.push({t:T()});for(let i=0;i<57;i++)R.reposts.push({t:T(),u:U[r()*r()*7|0]});for(let i=0;i<130;i++)R.saved.push({t:T()});for(let i=0;i<74;i++)R.comments.push({t:T(),u:pk(U),text:pk(['огонь 🔥','красиво','жиза'])});
  for(let i=0;i<160;i++){R.followers.push({t:T(),u:'user_'+i});R.following.push({t:T()-(i%4?0:7e10),u:'user_'+(i+25)})}
  R.topics=['Бег','Кофе','Веб-дизайн','Автомобили','Городская фотография','Мемы'];
  D=finish(R);D.demo=true;D.me='';track('demo');open_()};
