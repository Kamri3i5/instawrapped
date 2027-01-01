'use strict';
/* ---------- подсчёт ---------- */
let D=null,Y=0,hide=false,S=null;
const mask=n=>hide?[...String(n)][0]+'•••':n;
const at=n=>HANDLE.test(n)&&!hide?'@'+n:mask(n);
const day=t=>{const d=new Date(t);return d.getFullYear()*1e4+(d.getMonth()+1)*100+d.getDate()};
const dayTxt=k=>`${k%100} ${MONG[(k/100|0)%100-1]}`+(Y?'':' '+(k/1e4|0));
const dayNo=k=>Math.round(Date.UTC(k/1e4|0,(k/100|0)%100-1,k%100)/864e5);
const tally=a=>{const m=new Map();for(const x of a)if(x)m.set(x,(m.get(x)||0)+1);return[...m].sort((a,b)=>b[1]-a[1])};
const streak=ks=>{const a=[...new Set(ks)].map(dayNo).sort((x,y)=>x-y);let b=0,c=0,p;for(const x of a){c=x===p+1?c+1:1;p=x;b=Math.max(b,c)}return b};
const med=a=>a.length?a.sort((x,y)=>x-y)[a.length>>1]:0;
const own=()=>[...D.chats.flatMap(c=>c.msgs.filter(m=>m.me).map(m=>m.t)),...['likes','storyLikes','comments','saved','reposts','posts','stories','reels'].flatMap(k=>D[k].map(x=>x.t))].filter(Boolean);
const years=()=>tally(own().concat(D.followers.map(x=>x.t),D.following.map(x=>x.t)).filter(Boolean).map(t=>new Date(t).getFullYear())).map(x=>x[0]).sort((a,b)=>b-a);
const STOP=new Set(`это что как так вот все всё они она оно мне меня мной тебя тебе тобой его ему ней нее неё них ним там тут где для при про без над под или если уже еще ещё был была было были быть есть нет надо можно только тоже чтобы чем кто когда потом просто тогда даже очень какой какая какие такой такая такое этот эта эти того этого этом тому раз ладно типа вообще щас сейчас будет буду будем может могу хочу нас нам вас вам вы мы ты он из за на не ни да но же бы ли то до от по со во ко об the and you that for are this with was have not but what just your they its from him her она's bilan uchun ham lekin bor yoq yo'q emas nima qanday kerak bir shu men sen biz siz ular qilib edi ekan endi keyin nega qachon qayerda mana mani sani agar deb`.split(/\s+/));
function calc(y){
  const ok=x=>x.t&&(!y||new Date(x.t).getFullYear()===y),pick=k=>D[k].filter(ok);
  const s={};
  s.chats=D.chats.map(c=>({...c,msgs:c.msgs.filter(ok)})).filter(c=>c.msgs.length&&c.msgs.some(m=>m.me)).sort((a,b)=>b.msgs.length-a.msgs.length);
  const all=s.chats.flatMap(c=>c.msgs),mine=all.filter(m=>m.me);
  s.sent=mine.length;s.got=all.length-mine.length;
  s.voice=mine.filter(m=>m.voice).length;s.photo=mine.filter(m=>m.photo).length;s.reel=mine.filter(m=>m.reel).length;s.reelIn=all.filter(m=>!m.me&&m.reel).length;
  s.call=all.reduce((a,m)=>a+m.call,0)/3600;
  const text=mine.map(m=>m.text.replace(/https?:\S+/g,'')).concat(pick('comments').map(c=>c.text));
  const words=text.flatMap(t=>t.toLowerCase().match(/\p{L}[\p{L}'’ʻ]*/gu)||[]);
  s.nwords=words.length;s.words=tally(words.filter(w=>w.length>2&&!STOP.has(w))).slice(0,18);
  s.emoji=tally(text.flatMap(t=>t.match(/\p{Extended_Pictographic}(?:\uFE0F|[\u{1F3FB}-\u{1F3FF}])?(?:\u200D\p{Extended_Pictographic}\uFE0F?)*/gu)||[])).slice(0,8);
  s.reelTo=s.chats.map(c=>[c.title,c.msgs.filter(m=>m.me&&m.reel).length]).filter(x=>x[1]).sort((a,b)=>b[1]-a[1]).slice(0,5);
  s.likes=pick('likes');s.likeTop=tally(s.likes.map(x=>x.u)).slice(0,5);s.storyLikes=pick('storyLikes');s.storyTop=tally(s.storyLikes.map(x=>x.u))[0];
  const rp=D.reposts.filter(x=>x.t?ok(x):!y);s.reposts=rp.length;s.repostTop=tally(rp.map(x=>x.u)).slice(0,5);
  for(const k of['comments','saved','posts','stories','reels','ads','videos'])s[k]=pick(k).length;
  s.newF=pick('followers').length;s.newG=pick('following').length;
  const fs=new Set(D.followers.map(x=>x.u).filter(Boolean)),gs=new Set(D.following.map(x=>x.u).filter(Boolean));
  s.nF=fs.size;s.nG=gs.size;const old=[...D.followers,...D.following].some(x=>x.t&&x.t<Date.now()-400*864e5);
  s.short=fs.size&&gs.size&&!old;s.cold=fs.size&&gs.size&&old?[...gs].filter(u=>!fs.has(u)):[];s.fans=old&&gs.size?[...fs].filter(u=>!gs.has(u)).length:0;
  const ev=own().filter(t=>ok({t}));s.total=ev.length;
  s.hours=Array(24).fill(0);s.dow=Array(7).fill(0);s.months=Array(12).fill(0);
  for(const t of ev){const d=new Date(t);s.hours[d.getHours()]++;s.dow[(d.getDay()+6)%7]++;s.months[d.getMonth()]++}
  const ds=ev.map(day);s.days=new Map(tally(ds));s.topDay=[...s.days][0];s.streak=streak(ds);
  s.night=s.hours.slice(0,5).reduce((a,b)=>a+b,0)/(s.total||1);
  const b=s.chats.find(c=>!c.group);
  if(b){const f={title:b.title,n:b.msgs.length,me:b.msgs.filter(m=>m.me).length,streak:streak(b.msgs.map(m=>day(m.t))),days:new Set(b.msgs.map(m=>day(m.t))).size};
    let i=0,h=0;const r1=[],r2=[];b.msgs.forEach((m,k)=>{const p=b.msgs[k-1],g=p?m.t-p.t:1/0;if(g>216e5)m.me?i++:h++;else if(p.me!==m.me)(m.me?r1:r2).push(g)});
    f.startMe=i;f.startThem=h;f.rMe=med(r1);f.rThem=med(r2);s.bff=f}
  // тип: у каждого признака свой порог, побеждает тот, что сильнее всего превышен
  const top=s.chats[0]?.msgs.length/(all.length||1)||0;
  s.type=[
   [s.night/.22,'Ночной житель',`${Math.round(s.night*100)}% активности с полуночи до пяти утра. Режим сна передаёт привет.`],
   [s.reel/(s.sent||1)/.25*(s.reel>30),'Курьер рилсов',`Каждое ${Math.max(1,Math.round(s.sent/(s.reel||1)))}-е твоё сообщение это рилс или пост. Слова переоценены.`],
   [s.likes.length/(s.sent*2.5+50),'Молчаливый лайкер',`${nf(s.likes.length)} ${pl(s.likes.length,'лайк','лайка','лайков')} против ${nf(s.sent)} сообщений. Всё видишь, мало говоришь.`],
   [top/.5*(all.length>200)*(s.chats.length>2),'Человек одного чата',`${Math.round(top*100)}% всей переписки в одном чате. Остальные ждут.`],
   [(s.stories+s.posts+s.reels)/150,'Свой телеканал',`${nf(s.stories+s.posts+s.reels)} публикаций. Инста у тебя не лента, а эфир.`],
   [s.voice/(s.sent||1)/.12*(s.voice>20),'Подкастер',`${nf(s.voice)} голосовых. Печатать для слабых.`],
   [.75,'Душа директа',`${nf(s.sent)} сообщений в ${s.chats.length} ${pl(s.chats.length,'чате','чатах','чатах')}. Живёшь не в ленте, а в личке.`]
  ].sort((a,b)=>(b[0]||0)-(a[0]||0))[0];
  return s}

