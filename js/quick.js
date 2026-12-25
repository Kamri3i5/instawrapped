'use strict';
// Быстрый режим: пять догадок → карточка сразу, без файлов.
// Догадки лежат в localStorage, чтобы через пару дней сравнить их с настоящим экспортом.
const EXPORT_URL='https://accountscenter.instagram.com/info_and_permissions/dyi/';
// Прямой ссылки на экспорт внутри приложения нет: iOS отдаёт приложению с accountscenter.instagram.com
// только /info_and_permissions/ai_at_meta. Поэтому на телефоне открываем настройки приложения (instagram://settings),
// а страницу экспорта в браузере держим рядом как запасной путь.
const UA=navigator.userAgent,ANDROID=/Android/i.test(UA),IOS=/iPhone|iPad|iPod/i.test(UA)||(/Macintosh/.test(UA)&&navigator.maxTouchPoints>1);
const APP_URL=inClaude?'':ANDROID?`intent://settings#Intent;scheme=instagram;package=com.instagram.android;S.browser_fallback_url=${encodeURIComponent(EXPORT_URL)};end`:IOS?'instagram://settings':'';
const exportLinks=()=>(APP_URL?`<a class="btn" data-exp="app" href="${APP_URL}">Открыть Instagram</a>`:'')+
  `<a class="btn${APP_URL?' line':''}" data-exp="web" href="${EXPORT_URL}" target="_blank" rel="noopener">${APP_URL?'Через браузер':'Открыть экспорт'}</a>`;
const HOW=[...(APP_URL?['В приложении: <b>Центр аккаунтов → Ваша информация и разрешения → Экспорт информации</b>. Если открылась лента, сначала зайди в профиль и нажми ☰. Через браузер попадёшь сразу на нужную страницу, но может попросить войти.']:[]),
  'Нажми «Создать экспорт», выбери профиль и «Экспорт на устройство».',
  'Диапазон дат: «Последний год». За всё время тоже можно, тогда увидишь, кто не подписан в ответ, но ждать дольше.',
  'Формат: <b>JSON</b>. По умолчанию стоит HTML, он не подойдёт.',
  'Качество медиа: низкое, фотки нам не нужны.',
  'Instagram пришлёт письмо, когда файл готов. Скачай zip там же, где заказывал, за 4 дня, и закинь его сюда с этого же устройства.'];

const Quick=(()=>{
  const KEY='god-v-lente';
  const saved=()=>{try{const g=JSON.parse(localStorage.getItem(KEY));return g&&g.y&&g.likes?g:mem}catch{return mem}};
  let mem=null,step=0,g={};
  const hh=h=>String(h).padStart(2,'0')+':00';
  // ползунок 0..100 → логарифмическая шкала с круглыми числами
  const scale=(p,a,b)=>{const v=a*(b/a)**(p/100),k=10**(Math.floor(Math.log10(v))-1);return Math.max(a,Math.round(v/k)*k)};
  const Q=[
    {k:'likes',h:'Сколько лайков ты ставишь за год?',a:50,b:50000,u:n=>pl(n,'лайк','лайка','лайков'),c:[C.sun,C.plum,C.red]},
    {k:'sent',h:'Сколько сообщений отправляешь за год?',a:50,b:100000,u:n=>pl(n,'сообщение','сообщения','сообщений'),c:[C.plum,C.cream,C.pink]},
    {k:'reel',h:'Сколько рилсов кидаешь друзьям за год?',a:5,b:10000,u:n=>pl(n,'рилс','рилса','рилсов')+' в директ',c:[C.sky,C.plum,C.red]},
    {k:'hour',h:'Во сколько залипаешь сильнее всего?',c:[C.red,C.cream,C.sun]},
    {k:'bff',h:'Кому пишешь больше всех?',c:[C.pink,C.plum,C.red]}];
  function type(g){
    if(g.hour<5)return['Ночной житель',`Пик в ${hh(g.hour)}. Режим сна передаёт привет.`];
    if(g.reel/g.sent>.25)return['Курьер рилсов','Слова переоценены, вот тебе рилс.'];
    if(g.likes>g.sent*2.5)return['Молчаливый лайкер','Всё видишь, мало говоришь.'];
    if(g.sent<500)return['Призрак директа','Прочитано. Ответ в следующем году.'];
    return['Душа директа','Живёшь не в ленте, а в личке.']}
  const show=id=>{for(const x of['home','quick','show'])$(x).hidden=x!==id};
  function paint([bg,fg,ac],html,dots){
    const el=$('quick');el.style.cssText=`--bg:${bg};--fg:${fg};--ac:${ac}`;
    el.innerHTML=`<svg class="deco" viewBox="0 0 400 800" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><g fill="${ac}" opacity=".16"><circle cx="370" cy="60" r="150"/><circle cx="20" cy="770" r="130"/></g></svg>${dots?`<div class="dots">${Q.map((_,i)=>`<i class="${i<=step?'d':''}"></i>`).join('')}</div>`:''}<div class="in">${html}</div>`}
  const nav=t=>`<div class="act" style="justify-content:flex-start"><button class="ghost" id="qback">Назад</button><button id="qnext">${t}</button></div>`;
  function ask(){
    const q=Q[step];show('quick');
    if(q.k==='bff'){
      paint(q.c,`<h2><label for="qin">${q.h}</label></h2><input id="qin" type="text" maxlength="24" autocomplete="off" placeholder="Имя" value="${esc(g.bff||'')}"><p>Имя остаётся на твоём устройстве. Можно пропустить.</p>${nav('Готово')}`,1);
      $('qin').onkeydown=e=>{if(e.key==='Enter')next()};
      $('qin').focus({preventScroll:true})
    }else{
      const hour=q.k==='hour',p=g['_'+q.k]??(hour?22:50);
      paint(q.c,`<h2><label for="qin">${q.h}</label></h2><div class="big" id="qv"></div><p id="qu"></p><input id="qin" type="range" min="0" max="${hour?23:100}" value="${p}">${nav('Дальше')}`,1);
      const up=()=>{const v=+$('qin').value;g['_'+q.k]=v;g[q.k]=hour?v:scale(v,q.a,q.b);$('qv').textContent=hour?hh(v):nf(g[q.k]);
        $('qu').textContent=hour?(v<5?'глубокая ночь':v<11?'утро':v<17?'день':v<22?'вечер':'пора бы спать'):q.u(g[q.k]);$('qin').setAttribute('aria-valuetext',$('qv').textContent+' '+$('qu').textContent)};
      $('qin').oninput=up;up()}
    $('qnext').onclick=next;$('qback').onclick=()=>{keep();step?(step--,ask()):show('home')}}
  const keep=()=>{if(Q[step].k==='bff')g.bff=$('qin').value.trim()};
  function next(){
    keep();if(step<Q.length-1){step++;return ask()}
    // в первые недели января люди вспоминают прошлый год
    const d=new Date();g.y=d.getMonth()?d.getFullYear():d.getFullYear()-1;
    mem=g;try{localStorage.setItem(KEY,JSON.stringify(g))}catch{}
    track('kartochka');result()}
  function result(){
    const t=type(g);show('quick');
    paint([C.pink,C.plum,C.red],`<canvas id="qcard" class="card" width="1080" height="1920" role="img" aria-label="Карточка: ${t[0]}. ${t[1]}"></canvas><div class="act"><button data-act="share">Поделиться</button><button class="ghost" data-act="save">Скачать</button></div><div class="act"><button id="qcheck">Проверить, правда ли это</button></div><p role="status" class="sm" style="align-self:center"></p>`);
    for(const b of $('quick').querySelectorAll('[data-act]'))b.onclick=()=>Share.card(b);
    $('qcheck').onclick=check;Card.ready().then(()=>$('qcard')&&draw($('qcard'),t))}
  function draw(c,t){
    const T=Card.base(c,'По ощущениям',String(g.y),C.sun);
    [[nf(g.likes),pl(g.likes,'лайк','лайка','лайков')],[nf(g.sent),pl(g.sent,'сообщение','сообщения','сообщений')],[nf(g.reel),'рилсов в директ'],[hh(g.hour),'мой час']]
      .forEach(([n,l],i)=>{const x=80+(i%2)*480,y=690+(i>>1)*270;T(n,x,y,170,C.red,440);T(l,x,y+74,74,C.plum,440)});
    T('Мой тип',80,1430,70,C.pink);T(t[0],80,1560,140,C.sun);T(t[1],80,1645,62,C.cream);T('А у тебя какой?',80,1770,84,C.cream);Card.sign(T)}
  function check(){
    track('k-eksportu');
    paint([C.sky,C.plum,C.red],`<h2>Теперь по-честному</h2><p>Instagram хранит твои настоящие цифры и отдаёт их файлом. Догадки уже записаны, сравним.</p><div class="act" style="justify-content:flex-start">${exportLinks()}</div><p class="sm" id="qnote" role="status"></p><ol class="steps">${HOW.map(x=>`<li>${x}</li>`).join('')}</ol><div class="act" style="justify-content:flex-start"><button class="ghost" id="qb">К карточке</button><button id="qf">Файл уже у меня</button></div>`);
    $('qb').onclick=result;$('qf').onclick=()=>{show('home');$('have').click()}}

  /* сравнение с настоящими данными */
  const ratio=(a,b)=>{if(!b)return'на деле ноль';const r=b/a;return r>.8&&r<1.25?'почти в точку':r>1?`больше в ${(r<10?r.toFixed(1):Math.round(r).toString()).replace('.',',')} раза`.replace(/(\d+) раза$/,(m,n)=>r<10?m:`${n} ${pl(+n,'раз','раза','раз')}`):`меньше в ${(1/r<10?(1/r).toFixed(1):Math.round(1/r).toString()).replace('.',',')} раза`.replace(/(\d+) раза$/,(m,n)=>1/r<10?m:`${n} ${pl(+n,'раз','раза','раз')}`)};
  function pairs(g,s){
    const m=s.hours.indexOf(Math.max(...s.hours)),d=Math.min(Math.abs(m-g.hour),24-Math.abs(m-g.hour)),o=[];
    // нет файла с лайками или чатов в экспорте, значит и сравнивать нечего
    if(D.likes.length)o.push(['Лайки',nf(g.likes),nf(s.likes.length),ratio(g.likes,s.likes.length),g.likes,s.likes.length]);
    if(D.chats.length)o.push(['Сообщения',nf(g.sent),nf(s.sent),ratio(g.sent,s.sent),g.sent,s.sent],['Рилсы в директ',nf(g.reel),nf(s.reel),ratio(g.reel,s.reel),g.reel,s.reel]);
    if(s.total)o.push(['Час пик',hh(g.hour),hh(m),d<2?'почти в точку':`мимо на ${d} ${pl(d,'час','часа','часов')}`]);
    if(g.bff&&s.bff){const a=g.bff.toLowerCase(),b=s.bff.title.toLowerCase();o.push(['Главный чат',mask(g.bff),mask(s.bff.title),b.includes(a)||a.includes(b)?'угадано':'сюрприз'])}
    return o}
  function headline(p){
    const n=p.filter(x=>x[4]&&x[5]).map(x=>[Math.abs(Math.log(x[5]/x[4])),x]).sort((a,b)=>b[0]-a[0])[0];
    if(!n||n[0]<.25)return'Ты себя знаешь';
    return n[1][5]>n[1][4]?'Ты себя недооцениваешь':'Ты о себе высокого мнения'}
  const compareSlide=(g,s)=>{const p=pairs(g,s);return slide(C.cream,C.plum,C.red,deco.arch(C.pink,C.sun),`<h2>${headline(p)}</h2><p>Слева догадка, справа правда.</p><div class="vs">${p.map(x=>`<div><span>${x[0]}</span><em>${x[3]}</em><s style="text-decoration:none">${esc(x[1])}</s><b>${esc(x[2])}</b></div>`).join('')}</div><canvas id="cmp" width="1080" height="1920" hidden></canvas><div class="act" style="justify-content:flex-start"><button data-act="share">Поделиться</button><button data-act="save">Скачать</button></div><p role="status" class="sm"></p>`)};
  function drawCompare(c,g,s){
    const p=pairs(g,s),T=Card.base(c,'Мой год',Y?String(Y):'за всё время');
    T('думаю',80,535,62,C.plum);T('на деле',1000,535,62,C.plum,440,'right');
    p.slice(0,4).forEach((x,i)=>{const y=705+i*162;T(x[0],80,y-78,46,C.plum,500);T(x[1],80,y,96,C.cream,400);T(x[2],1000,y,132,C.sun,480,'right')});
    T({'Ты себя знаешь':'Я себя знаю','Ты себя недооцениваешь':'Я себя недооцениваю','Ты о себе высокого мнения':'Я о себе высокого мнения'}[headline(p)],80,1520,120,C.sun);T(s.type[1],80,1620,84,C.cream);T('А ты угадаешь свой?',80,1755,76,C.pink);Card.sign(T)}

  $('go').innerHTML=exportLinks();$('how').innerHTML=HOW.map(x=>`<li>${x}</li>`).join('');
  document.addEventListener('click',e=>{
    const a=e.target.closest?.('[data-exp]');if(!a)return;track(a.dataset.exp==='app'?'eksport-app':'eksport-web');
    // страница осталась на экране: приложения нет или встроенный браузер не пустил
    if(a.dataset.exp==='app')setTimeout(()=>{const n=$('qnote');if(n&&!document.hidden)n.textContent='Не открылось? Жми «Через браузер».'},1800)});
  if(counting())$('priv').textContent+=' Считаем только заходы и нажатия, без cookies.';
  track();
  $('start').onclick=()=>{track('nachal');g={};step=0;ask()};
  return{saved,compareSlide,drawCompare}})();
