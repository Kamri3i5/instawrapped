'use strict';
const MON=['янв','фев','мар','апр','май','июн','июл','авг','сен','окт','ноя','дек'];
const MONG=['января','февраля','марта','апреля','мая','июня','июля','августа','сентября','октября','ноября','декабря'];

/* ---------- чтение файлов ---------- */
// Instagram пишет UTF-8 байты как \u00d0\u0098, поэтому кириллица без этого превращается в кашу
const fix=t=>t.replace(/(?:\\u00[89a-f][0-9a-f])+/gi,m=>{
  try{return new TextDecoder('utf-8',{fatal:true}).decode(Uint8Array.from(m.match(/[0-9a-f]{2}(?=\\|$)/gi),h=>parseInt(h,16)))}catch{return m}});

// zip читается кусками с диска: архив на несколько гигов с фотками не грузится в память целиком
async function unzip(f){
  const buf=async(a,b)=>new DataView(await f.slice(a,b).arrayBuffer());
  const start=Math.max(0,f.size-65557),tail=await buf(start,f.size);
  let e=tail.byteLength-22;while(e>=0&&tail.getUint32(e,true)!==0x06054b50)e--;
  if(e<0)throw Error('архив битый или не докачан');
  const u64=(v,o)=>Number(v.getBigUint64(o,true));
  let size=tail.getUint32(e+12,true),off=tail.getUint32(e+16,true);
  if((off===0xffffffff||size===0xffffffff||tail.getUint16(e+10,true)===0xffff)&&e>=20){
    const p=u64(tail,e-12),z=await buf(p,p+56);size=u64(z,40);off=u64(z,48)}
  const cd=await buf(off,off+size),out=[],td=new TextDecoder();
  for(let p=0;p+46<=cd.byteLength&&cd.getUint32(p,true)===0x02014b50;){
    const n=cd.getUint16(p+28,true),x=cd.getUint16(p+30,true),c=cd.getUint16(p+32,true),method=cd.getUint16(p+10,true);
    let cs=cd.getUint32(p+20,true),us=cd.getUint32(p+24,true),lo=cd.getUint32(p+42,true);
    const path=td.decode(new Uint8Array(cd.buffer,p+46,n));
    for(let q=p+46+n,end=q+x;q+4<=end;){const id=cd.getUint16(q,true),l=cd.getUint16(q+2,true);
      if(id===1){let r=q+4;if(us===0xffffffff){us=u64(cd,r);r+=8}if(cs===0xffffffff){cs=u64(cd,r);r+=8}if(lo===0xffffffff)lo=u64(cd,r)}q+=4+l}
    out.push({path,text:async()=>{const h=await buf(lo,lo+30),s=lo+30+h.getUint16(26,true)+h.getUint16(28,true),b=f.slice(s,s+cs);
      return method?new Response(b.stream().pipeThrough(new DecompressionStream('deflate-raw'))).text():b.text()}});
    p+=46+n+x+c}
  return out}

const walk=(o,fn)=>{if(o&&typeof o==='object'){if(!Array.isArray(o)&&fn(o)===true)return true;for(const v of Object.values(o))if(walk(v,fn))return true}return false};
const ms=t=>t<1e11?t*1000:t;
const when=o=>{let r=0;walk(o,x=>{for(const k of['timestamp','creation_timestamp','timestamp_value','taken_at'])if(+x[k]>0){r=ms(+x[k]);return true}});return r};
const HANDLE=/^[\w.]{1,30}$/;
function who(o){
  let r='';
  if(o.string_map_data)for(const[k,v]of Object.entries(o.string_map_data))if(/owner|author|user|владел|автор|пользов|muallif|foydalan/i.test(k)&&v.value){r=v.value;break}
  if(!r)walk(o,x=>{if(typeof x.label==='string'&&/username|имя пользователя|foydalanuvchi/i.test(x.label)&&HANDLE.test(x.value||'')){r=x.value;return true}});
  if(!r&&o.title&&HANDLE.test(o.title))r=o.title;
  if(!r)walk(o,x=>{const m=/instagram\.com\/(?:_u\/)?([\w.]+)\/?(?:\?.*)?$/.exec(x.href||'');if(m){r=m[1];return true}if(x.href===undefined&&x.string_list_data?.[0]&&HANDLE.test(x.string_list_data[0].value||'')){r=x.string_list_data[0].value;return true}});
  return r}
const items=o=>Array.isArray(o)?o:Object.values(o||{}).find(Array.isArray)||[];
const blank=()=>({me:'',threads:new Map(),likes:[],storyLikes:[],comments:[],saved:[],reposts:[],posts:[],stories:[],reels:[],followers:[],following:[],unfollowed:[],topics:[],ads:[],videos:[]});
// имя файла с репостами Instagram нигде не описывает, поэтому ловим любое со словом repost
const ROUTES=[[/^(?!.*(delet|remov|setting)).*repost/,'reposts'],[/^liked_posts/,'likes'],[/^story_likes/,'storyLikes'],[/^(post|reels)_comments/,'comments'],[/^saved_posts/,'saved'],
 [/^stories(_\d+)?\.json/,'stories'],[/^reels(_\d+)?\.json/,'reels'],[/^followers(_\d+)?\.json/,'followers'],[/^following(_\d+)?\.json/,'following'],
 [/^recently_unfollowed/,'unfollowed'],[/^(your|recommended)_topics|^your_reels_topics/,'topics'],[/^(ads_viewed)/,'ads'],[/^videos_watched/,'videos'],
 [/^message_\d+\.json/,'msg'],[/^posts(_\d+)?\.json/,'posts'],[/^personal_information\.json/,'info']];
const route=p=>{const b=p.split('/').pop().toLowerCase();return ROUTES.find(r=>r[0].test(b))?.[1]};
function feed(R,kind,path,j){
  if(kind==='msg'){
    if(!j.messages)return;
    const key=j.thread_path||path.replace(/\/?message_\d+\.json$/i,'')||j.title;
    const t=R.threads.get(key)||{title:j.title||'',people:(j.participants||[]).map(p=>p.name),raw:[]};
    for(const m of j.messages)t.raw.push(m);R.threads.set(key,t);return}
  if(kind==='info'){walk(j,x=>{if(x.string_map_data)for(const[k,v]of Object.entries(x.string_map_data))if(/^(name|имя|ism)$/i.test(k)&&v.value){R.me=v.value;return true}});return}
  if(kind==='topics'){for(const i of items(j)){let v='';walk(i,x=>{if(typeof x.value==='string'&&x.value){v=x.value;return true}});if(v)R.topics.push(v)}return}
  for(const i of items(j)){
    const t=when(i);
    if(kind==='comments'){let s='';for(const[k,v]of Object.entries(i.string_map_data||{}))if(/comment|коммент|izoh/i.test(k)&&v.value)s=v.value;R.comments.push({t,u:who(i),text:s})}
    else if(kind==='reels'&&i.media)R.reels.push({t:when(i)});
    else R[kind].push({t,u:['posts','stories','reels'].includes(kind)?'':who(i)})}
}
const SYS=/^(liked a message|reacted .{1,12} to your message|нравится сообщение|.*поставил\S* .*(лайк|отметк).*сообщ|отреагировал)/i;
const AUTO=/sent an attachment|sent a photo|sent a voice|отправил\S* (вложение|фото|голос)|started a (video|audio)|missed (a|an|your) |video chat ended|audio call|(начал|пропущ|заверш)\S* .*(звон|чат|вызов)/i;
function finish(R){
  // "ты" это человек, который есть в большинстве чатов
  const cnt={};for(const t of R.threads.values())for(const p of new Set([...t.people]))cnt[p]=(cnt[p]||0)+1;
  const top=Object.entries(cnt).sort((a,b)=>b[1]-a[1]);
  let me=R.me&&cnt[R.me]?R.me:'';
  if(!me&&top.length)me=top.length>1&&top[0][1]===top[1][1]?[...R.threads.values()][0].people.at(-1):top[0][0];
  const chats=[];
  for(const t of R.threads.values()){
    const seen=new Set(),msgs=[];
    for(const m of t.raw){const text=m.content||'',k=m.timestamp_ms+m.sender_name+text;if(seen.has(k)||!m.timestamp_ms)continue;seen.add(k);
      if(SYS.test(text)&&!m.share)continue;
      const link=m.share?.link||'';
      msgs.push({t:m.timestamp_ms,me:m.sender_name===me,text:m.share||AUTO.test(text)?'':text,
        reel:/instagram\.com\/(reel|p|tv)\//.test(link),voice:!!m.audio_files,photo:!!(m.photos||m.videos),call:m.call_duration||0})}
    msgs.sort((a,b)=>a.t-b.t);
    const group=new Set(t.people).size>2;
    chats.push({title:t.title||t.people.find(p=>p!==me)||'Удалённый аккаунт',group,msgs})}
  return{...R,me,chats,threads:null}}

async function load(list){
  const msg=$('msg');
  try{
    let es=[],html=false;
    for(const f of list){const p=f.webkitRelativePath||f._p||f.name;
      if(/\.zip$/i.test(p)){msg.textContent='Открываю '+p;es.push(...await unzip(f))}else es.push({path:p,text:()=>f.text()})}
    html=es.some(e=>/message_\d+\.html|liked_posts\.html/i.test(e.path));
    es=es.map(e=>({...e,k:/\.json$/i.test(e.path)&&route(e.path)})).filter(e=>e.k);
    if(!es.length)throw Error(html?'Это экспорт в HTML. Закажи такой же, но в формате JSON.':'Не вижу тут файлов из экспорта Instagram (message_1.json, liked_posts.json и т. п.).');
    const R=blank();let bad=0,n=0;
    for(const e of es){try{feed(R,e.k,e.path,JSON.parse(fix(await e.text())))}catch(x){bad++;console.warn(e.path,x)}
      if(++n%15===0||n===es.length){msg.textContent=`Читаю файлы: ${n} из ${es.length}`;await new Promise(r=>setTimeout(r))}}
    D=finish(R);
    if(!years().length)throw Error('Файлы прочитались, но в них нет ни одной даты с активностью.');
    msg.textContent=bad?`Не прочиталось файлов: ${bad}`:'';track('zagruzil');open_()
  }catch(x){track('oshibka-fayla');msg.textContent=x.message||'Не получилось прочитать файлы'}}

