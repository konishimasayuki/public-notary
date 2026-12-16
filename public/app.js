/* 漢検クエスト — 画面とロジック（データは data*.js） */
const KEY='gyosei-navi-v1',SIDKEY='gyosei-sync-id';
const fmt=d=>d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
const today=()=>fmt(new Date());
const addDays=(s,n)=>{const[y,m,d]=s.split('-').map(Number);return fmt(new Date(y,m-1,d+n))};
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const $=s=>document.querySelector(s);
const INT=[0,1,3,7,14,30,60];
const shuffle=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
const len=s=>[...s.replace(/\s/g,'')].length;
const IC={map:'<path d="M3 6.5 9 4l6 2.5L21 4v13.5L15 20l-6-2.5L3 20z"/><path d="M9 4v13.5M15 6.5V20"/>',
pet:'<circle cx="6.5" cy="10" r="1.9"/><circle cx="10.5" cy="6.2" r="1.9"/><circle cx="15.5" cy="6.2" r="1.9"/><circle cx="19" cy="10" r="1.9"/><path d="M12.8 11.5c-3 0-6 2.6-6 5.2 0 1.9 1.6 2.4 3 2.1 1-.2 1.9-.5 3-.5s2 .3 3 .5c1.4.3 3-.2 3-2.1 0-2.6-3-5.2-6-5.2z"/>',
home:'<path d="M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6h-6v6H4a1 1 0 0 1-1-1z"/>',
learn:'<path d="M12 6.5C10.3 5 7.8 4.5 4 4.6v13.8c3.8-.1 6.3.4 8 1.9 1.7-1.5 4.2-2 8-1.9V4.6c-3.8-.1-6.3.4-8 1.9z"/><path d="M12 6.5v13.8"/>',
mock:'<circle cx="12" cy="13.5" r="7.5"/><path d="M12 9.5v4l2.6 1.8M9.5 2.8h5"/>',
quiz:'<circle cx="8" cy="12" r="4.3"/><path d="m14.5 7.7 6 8.6m0-8.6-6 8.6"/>',
cards:'<rect x="3" y="7" width="13" height="13" rx="2.5"/><path d="M8 4h10.5A2.5 2.5 0 0 1 21 6.5V17"/>',
write:'<path d="M4 20h4L19.5 8.5a2.1 2.1 0 0 0-3-3L5 17z"/><path d="m14.5 7.5 3 3"/>'};
const svg=k=>`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${IC[k]}</svg>`;
document.querySelectorAll('#tabs a').forEach(a=>a.insertAdjacentHTML('afterbegin',svg(a.getAttribute('href').slice(1))));

/* ========= 状態 ========= */
let S={it:{},mins:{},cnt:{},ok:{},goal:30,gt:0,mock:[],pf:null,mp:{},exam:'',examT:0};
try{const r=JSON.parse(localStorage.getItem(KEY)||'null');if(r&&r.it)S=Object.assign(S,r)}catch(e){}
let ft=null,canPush=false,aiOn=false,sid=null;
try{sid=localStorage.getItem(SIDKEY)}catch(e){}
function saveLocal(){try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}}
function persist(){saveLocal();clearTimeout(ft);ft=setTimeout(flush,1500)}
async function flush(){
  if(!canPush||!sid)return;
  try{const r=await fetch('/api/sync?id='+sid,{method:'PUT',headers:{'content-type':'application/json'},body:JSON.stringify(S)});
    setSync(r.ok?'クラウドに保存中':'この端末に保存中（同期エラー）')}
  catch(e){setSync('この端末に保存中（オフライン）')}
}
function setSync(t){$('#sync').textContent=t}

/* ========= 理解度（間隔反復の箱から自動で決まる） ========= */
const ST=[['perfect','完璧'],['ok','覚えた'],['unsure','不安あり'],['redo','要復習'],['new','未学習']];
function status(id){const it=S.it[id];if(!it)return'new';if(it.b===0)return'redo';if(it.b>=5)return'perfect';if(it.b>=3)return'ok';return'unsure'}
const isDue=id=>!!S.it[id]&&S.it[id].d<=today();
function grade(id,ok){
  const it=Object.assign({b:0,r:0,w:0},S.it[id]);
  if(ok){it.b=Math.min(it.b+1,INT.length-1);it.r++;it.d=addDays(today(),INT[it.b])}
  else{it.b=0;it.w++;it.d=addDays(today(),1)}
  it.t=Date.now();S.it[id]=it;
  const k=today();S.cnt[k]=(S.cnt[k]||0)+1;S.ok[k]=(S.ok[k]||0)+(ok?1:0);persist();
}
const counts=list=>{const c={perfect:0,ok:0,unsure:0,redo:0,new:0};list.forEach(x=>c[status(x[0])]++);return c};
const stk=c=>{const t=ST.reduce((a,k)=>a+c[k[0]],0)||1;return `<div class="stk" role="img" aria-label="${ST.map(k=>k[1]+c[k[0]]).join('、')}">${ST.map(k=>`<i style="width:${c[k[0]]/t*100}%;background:var(--s-${k[0]})"></i>`).join('')}</div>`};
const legend=c=>`<div class="lgs">${ST.map(k=>`<span class="lg"><i style="background:var(--s-${k[0]})"></i>${k[1]} ${c[k[0]]}</span>`).join('')}</div>`;
const ALLITEMS=()=>[...Q,...KC];

/* ========= ホーム ========= */
const WD='日月火水木金土';
const examStr=()=>/^\d{4}-\d{2}-\d{2}$/.test(S.exam||'')?S.exam:EXAM_DEF;
const examParts=()=>examStr().split('-').map(Number);
const daysLeft=()=>{const[y,m,d]=examParts();return Math.max(0,Math.round((new Date(y,m-1,d)-new Date(new Date().toDateString()))/864e5))};
const examLabel=()=>{const[y,m,d]=examParts();return `${y}年${m}月${d}日（${WD[new Date(y,m-1,d).getDay()]}）`};
function curPhase(){const d=daysLeft();let i=0;PH.forEach((p,j)=>{if(d<=p.from)i=j});return i}
function streak(){let n=0,d=today();if(!(S.cnt[d]||S.mins[d]))d=addDays(d,-1);
  while(S.cnt[d]||S.mins[d]){n++;d=addDays(d,-1)}return n}
function renderHome(){
  const days=daysLeft();
  $('#days').textContent=days;$('#examdate').textContent=examLabel();$('#examdate2').textContent=examLabel();
  const ei=$('#examin');if(ei&&ei.value!==examStr())ei.value=examStr();
  const pi=curPhase(),p=PH[pi];
  $('#phase').innerHTML=`<div class="mut sm">いまの時期</div><h3 style="font-size:22px;margin:2px 0 6px">${esc(p.n)}：${esc(p.focus)}</h3>
  <div class="sm mut">目安：${esc(p.h)}</div>
  <ul style="margin:6px 0 4px;padding-left:1.2em">${p.tk.map(t=>`<li>${esc(t)}</li>`).join('')}</ul>`;
  /* 今日の目標 */
  const done=S.cnt[today()]||0,goal=S.goal||30;
  $('#goalcard').innerHTML=`<div class="row" style="justify-content:space-between"><h3>今日の目標</h3>
    <div class="row" style="gap:6px"><button class="gbtn" data-g="-5" aria-label="目標を5問減らす">−</button><b style="min-width:3.2em;text-align:center">${goal}問</b><button class="gbtn" data-g="5" aria-label="目標を5問増やす">＋</button></div></div>
    <div class="goalnum"><b>${done}</b><span>/ ${goal}問</span><em>${done>=goal?'達成！':'あと'+(goal-done)+'問'}</em></div>
    <div class="bar" style="margin-bottom:12px"><i style="width:${Math.min(100,done/goal*100)}%"></i></div>
    <button class="btn" id="goauto" style="width:100%;min-height:52px;font-size:17px">おまかせ出題で始める</button>`;
  const dq=Q.filter(q=>isDue(q[0])).length,dc=KC.filter(x=>isDue(x[0])).length;
  $('#quick').innerHTML=[['map','ワールドマップ',`ダンジョン ${stages().length}か所・敵ごとの固定問題`,0],['quiz','分野別ドリル',`全${Q.length}問`,dq],['cards','漢字カード',`よむ・かく ${KC.length}枚`,dc],['learn','漢検4級ガイド',`全${L.length}講`,0],['mock','本番形式の模試','120問・200点・60分',0],['pet','相棒の育成',`🪙${coinsLeft()} ・ ごはんをあげよう`,sat0()]]
    .map(([k,t,sub,d])=>`<a href="#${k}"><span class="ic">${svg(k)}</span><span class="tx"><b>${t}</b><small>${sub}</small></span>${d?`<span class="badge">復習 ${d}</span>`:''}</a>`).join('');
  renderQuest();
  const due=ALLITEMS().filter(x=>isDue(x[0])).length;
  $('#stats').innerHTML=`<div><b>${done}</b><span class="sm mut">今日解いた数</span></div><div><b>${due}</b><span class="sm mut">復習待ち</span></div><div><b>${streak()}</b><span class="sm mut">連続日数</span></div>`;
  /* 週間 */
  const ds=[...Array(7)].map((_,i)=>addDays(today(),i-6)),mx=Math.max(10,...ds.map(d=>S.cnt[d]||0));
  const tot=ds.reduce((a,d)=>a+(S.cnt[d]||0),0),okd=ds.filter(d=>S.ok[d]!==undefined),n2=okd.reduce((a,d)=>a+(S.cnt[d]||0),0),k2=okd.reduce((a,d)=>a+S.ok[d],0);
  $('#weekcard').innerHTML=`<div class="row" style="justify-content:space-between"><h3>この1週間</h3><span class="sm mut">${tot}問${n2?'・正答率 '+Math.round(k2/n2*100)+'%':''}</span></div>
  <div class="wk">${ds.map((d,i)=>{const v=S.cnt[d]||0,o=S.ok[d]||0,h=Math.round(v/mx*80),[y,m,dd]=d.split('-').map(Number);
    return `<div class="${i===6?'today':''}"><span>${v||''}</span><div class="col" style="height:${Math.max(4,h)}px"><i style="height:${v?Math.round(o/v*100):0}%"></i></div><span>${WD[new Date(y,m-1,dd).getDay()]}</span></div>`}).join('')}</div>
  <div class="sm mut" style="margin-top:8px">棒の濃い部分が正解した分。</div>`;
  const tm=Object.values(S.mins).reduce((a,b)=>a+b,0),h=tm/60;
  $('#hrs').textContent=`${h.toFixed(1)} / ${GOAL_H}時間（今日 ${S.mins[today()]||0}分）`;
  $('#hbar').style.width=Math.min(100,h/GOAL_H*100)+'%';
  /* 内訳 */
  const all=ALLITEMS(),c=counts(all);
  $('#overall').innerHTML=`${stk(c)}${legend(c)}<div class="sm mut" style="margin-top:10px">収録：問題${Q.length}問（配当漢字316字の読み・書き取り＋各分野）・漢字カード${KC.length}枚</div>`;
  $('#subj').innerHTML=Object.keys(SUB).map(k=>{
    const items=Q.filter(x=>x[1]===k),cc=counts(items);let r=0,w=0;
    items.forEach(q=>{const it=S.it[q[0]];if(it){r+=it.r;w+=it.w}});
    const acc=r+w?Math.round(r/(r+w)*100)+'%':'未着手';
    return `<div class="srow"><div class="row"><b>${SUB[k]} <span class="mut sm">${PTS[k]}点分</span></b><span class="sm mut">${items.length}問・正答率 ${acc}</span></div>${stk(cc)}</div>`}).join('');
  $('#road').innerHTML=PH.map((q,i)=>`<div class="step${i===pi?' now':''}"><div class="m">${q.from?'残り<br>'+q.from+'日〜':'最終日'}</div><div><b>${esc(q.n)}</b><div class="sm">${esc(q.focus)}</div><div class="sm mut">${esc(q.h)}</div></div></div>`).join('');
  renderSyncCard();
}
$('#examin').addEventListener('change',e=>{const v=e.target.value;if(/^\d{4}-\d{2}-\d{2}$/.test(v)){S.exam=v;S.examT=Date.now();persist();renderHome()}});
$('#v-home').addEventListener('click',e=>{
  const g=e.target.closest('[data-g]');
  if(g){S.goal=Math.max(5,Math.min(200,(S.goal||30)+(+g.dataset.g)));S.gt=Date.now();persist();renderHome();return}
  if(e.target.closest('#goauto')){const l=buildAuto(Q,20);if(l.length){startQuiz(l,()=>buildAuto(Q,20));location.hash='#quiz'}}
});
let tStart=null,tTick=null;
$('#timer').addEventListener('click',()=>{
  if(tStart){const m=Math.round((Date.now()-tStart)/6e4);tStart=null;clearInterval(tTick);$('#timer').textContent='タイマー開始';if(m>0)addMin(m)}
  else{tStart=Date.now();const up=()=>{$('#timer').textContent='停止して記録（'+Math.floor((Date.now()-tStart)/6e4)+'分）'};up();tTick=setInterval(up,15000)}
});
document.querySelectorAll('[data-add]').forEach(b=>b.addEventListener('click',()=>addMin(+b.dataset.add)));
function addMin(m){const k=today();S.mins[k]=(S.mins[k]||0)+m;persist();renderHome()}

function goQuiz(mk){const l=mk();if(l.length){startQuiz(l,mk);location.hash='#quiz'}}

/* ========= 相棒（選択・育成・ごはん・進化） ========= */
const PETS={
 k:{n:'キュリオン系',tag:'光の導き手',d:'バランスのとれたサポートが得意な、王道の相棒',st:['キュリオン','ウィングキュリオン','セラフィキュリオン']},
 l:{n:'リーブリン系',tag:'知識の森の守り手',d:'分析とサポートに優れた、思索系の相棒',st:['リーブリン','フォレブリン','スタグリーブ']},
 u:{n:'ルナティス系',tag:'叡智の月の従者',d:'記憶と理解を深める、魔法知識に長けた相棒',st:['ルナティス','ムーンルナティス','グリモワールルナティス']}
};
const EVO=[0,7,30],FOOD=10;
const heroImg=h=>`/quest/hero_${h==='f'?'f':'m'}.webp`,petImg=(k,i)=>`/quest/${k}${i}.webp`;
const petStage=b=>b>=30?2:b>=7?1:0;
const coinsLeft=()=>Object.values(S.ok).reduce((a,b)=>a+b,0)-((S.pf&&S.pf.spent)||0);
function satNow(){const p=S.pf;if(!p)return 0;const d=Math.max(0,Math.round((new Date(today())-new Date(p.satDay||today()))/864e5));return Math.max(0,(p.sat==null?5:p.sat)-d)}
function syncBest(){const p=S.pf;if(!p)return;const s=streak();if(s>(p.best||0)){p.best=s;p.t=Date.now();persist()}}
function feed(){const p=S.pf;if(!p||coinsLeft()<FOOD)return false;p.spent=(p.spent||0)+FOOD;p.sat=Math.min(10,satNow()+3);p.satDay=today();p.love=Math.min(30,(p.love||0)+1);p.t=Date.now();persist();return true}
function gauge(l,v,max,col,txt){return `<span>${l}</span><div class="g"><i style="width:${Math.min(100,v/max*100)}%;background:${col}"></i></div><span>${txt}</span>`}
function renderPet(){
  const p=S.pf,el=$('#v-pet');if(!p){el.innerHTML='';return}
  syncBest();const D=PETS[p.pet],best=p.best||0,st=petStage(best),L=questLv(),sat=satNow(),love=p.love||0,coins=coinsLeft(),nick=p.nick||D.st[st];
  const msg=sat===0?'おなかがすいたよ…ごはんがほしいな':sat<=3?'そろそろ ごはんの時間かな？':love>=20?'いつも いっしょで うれしいな！':'きょうも いっしょに がんばろう！';
  el.innerHTML=`<h2 style="margin-top:18px">相棒の育成</h2>
  <div class="card pcard"><div class="bub${sat===0?' hungry':''}" id="pbub">${msg}</div>
    <div class="pimg"><img src="${petImg(p.pet,st)}" alt="${esc(D.st[st])}" id="pimg"></div>
    <div class="pnm"><b>${esc(nick)}</b><span class="sm mut">${D.st[st]}・${D.n}　Lv.${L.lv}</span></div>
    <div class="gauges">${gauge('EXP',L.exp,L.need,'#5b9cf0',L.exp+'/'+L.need)}${gauge('なつき',love,30,'#f08aa8',love+'/30')}${gauge('満腹',sat,10,'#f2a33a',sat+'/10')}</div></div>
  <button class="btn feed" id="feed" ${coins>=FOOD?'':'disabled'}>🍖 ごはんをあげる（${FOOD}コイン）</button>
  <div class="sm mut" style="text-align:center;margin:6px 0 0">所持コイン 🪙${coins}　<span>問題に正解するたび +1</span></div>
  <h3 style="margin:22px 0 4px">進化（継続日数）</h3>
  <p class="sm mut" style="margin:0 0 8px">毎日つづけた日数で進化する。いまの最長記録は ${best}日。</p>
  <div class="evos">${[0,1,2].map(i=>{const un=best>=EVO[i],now=i===st;return `<div class="ev${now?' now':''}${un?'':' lock'}"><img src="${petImg(p.pet,i)}" alt=""><b>${D.st[i]}</b><small>${EVO[i]}日</small><em>${now?'いまここ':un?'進化ずみ':'あと'+(EVO[i]-best)+'日'}</em></div>`}).join('')}</div>
  <h3 style="margin:22px 0 6px">なまえ・見た目</h3>
  <div class="card"><label class="sm mut" for="pnick">相棒のニックネーム（12字まで）</label>
    <input id="pnick" maxlength="12" value="${esc(p.nick||'')}" placeholder="${D.st[st]}" style="width:100%;min-height:46px;font:inherit;font-size:16px;margin:6px 0 12px;border:1px solid var(--line);border-radius:6px;padding:8px 12px;background:#17130f;color:var(--ink)">
    <div class="sm mut" style="margin-bottom:6px">主人公</div>
    <div class="row"><button class="chipb" data-hero="m" aria-pressed="${p.hero!=='f'}">男性</button><button class="chipb" data-hero="f" aria-pressed="${p.hero==='f'}">女性</button></div></div>`;
}
$('#v-pet').addEventListener('click',e=>{
  if(e.target.closest('#feed')){const ok=feed();renderPet();if(ok){const im=$('#pimg');im.classList.add('hop');$('#pbub').textContent='もぐもぐ… おいしい！ ありがとう！'}return}
  const h=e.target.closest('[data-hero]');if(h){S.pf.hero=h.dataset.hero;S.pf.t=Date.now();persist();renderPet()}
});
$('#v-pet').addEventListener('change',e=>{if(e.target.id==='pnick'&&S.pf){S.pf.nick=e.target.value.trim().slice(0,12);S.pf.t=Date.now();persist()}});
function checkEvo(){
  const p=S.pf;if(!p||!$('#evo').hidden)return;const st=petStage(p.best||0);if(st<=(p.seen||0))return;
  const D=PETS[p.pet];
  $('#evo').innerHTML=`<div class="evo-in"><div class="big">進化！</div><div class="sm">${esc(p.nick||D.st[st-1])} は ${D.st[st]} に進化した！</div><img src="${petImg(p.pet,st)}" alt=""><div class="sm mut">${EVO[st]}日 つづけた ごほうび。</div><button class="btn" id="evook">やったー！</button></div>`;
  $('#evo').hidden=false;
}
$('#evo').addEventListener('click',e=>{if(e.target.closest('#evook')){S.pf.seen=petStage(S.pf.best||0);S.pf.t=Date.now();persist();$('#evo').hidden=true;route()}});
/* はじめて開いたとき：主人公→相棒の順に選ぶ */
let onbStep=0,onbSel={hero:'m',pet:'k'},booted=false;
const ONB_V=2;
function maybeOnb(){booted=true;if(!S.pf||(S.pf.ov||0)<ONB_V){if(S.pf){onbSel.hero=S.pf.hero;onbSel.pet=S.pf.pet}onbStep=0;$('#onb').hidden=false;renderOnb()}}
function renderOnb(){
  const el=$('#onb');
  if(onbStep===0){
    el.innerHTML=`<div class="onb-in"><div class="ostep"><i class="on"></i><i></i></div>
    <div class="speech"><img src="${heroImg(onbSel.hero)}" alt=""><div><b>主人公を選ぼう</b><small>合格の塔をのぼる、あなたの分身だよ</small></div></div>
    <div class="hsel">${[['m','男性','落ち着いた学者風の冒険者'],['f','女性','しなやかな魔法の冒険者']].map(([k,n,d])=>`<button class="hc${onbSel.hero===k?' sel':''}" data-oh="${k}"><img src="${heroImg(k)}" alt=""><b>${n}</b><small>${d}</small></button>`).join('')}</div>
    <button class="btn onext" id="onext">この主人公で進む</button></div>`;
  }else{
    el.innerHTML=`<div class="onb-in"><div class="ostep"><i class="on"></i><i class="on"></i></div>
    <div class="speech"><img src="${heroImg(onbSel.hero)}" alt=""><div><b>相棒を選ぼう</b><small>いっしょに冒険する仲間だよ</small></div></div>
    ${Object.entries(PETS).map(([k,D])=>`<button class="pc${onbSel.pet===k?' sel':''}" data-op="${k}"><img src="${petImg(k,0)}" alt=""><span><b>${D.n}</b><em>${D.tag}</em><small>${D.d}</small></span></button>`).join('')}
    <label class="sm mut" for="onick">ニックネーム（任意・12字まで）</label>
    <input id="onick" maxlength="12" placeholder="${PETS[onbSel.pet].st[0]}" style="width:100%;min-height:46px;font:inherit;font-size:16px;margin:4px 0 4px;border:1px solid var(--line);border-radius:6px;padding:8px 12px;background:#17130f;color:var(--ink)">
    <div class="sm mut" style="margin-bottom:12px">名前や見た目は、あとから変えられるよ</div>
    <button class="btn onext" id="ostart">この相棒で冒険をはじめる</button></div>`;
  }
}
$('#onb').addEventListener('click',e=>{
  const h=e.target.closest('[data-oh]');if(h){onbSel.hero=h.dataset.oh;renderOnb();return}
  const p=e.target.closest('[data-op]');if(p){const n=$('#onick')?$('#onick').value:'';onbSel.pet=p.dataset.op;renderOnb();$('#onick').value=n;return}
  if(e.target.closest('#onext')){onbStep=1;renderOnb();$('#onb').scrollTop=0;return}
  if(e.target.closest('#ostart')){
    const nk=($('#onick').value||'').trim().slice(0,12),old=S.pf;
    S.pf=old?Object.assign({},old,{hero:onbSel.hero,pet:onbSel.pet,nick:nk||(old.pet===onbSel.pet?old.nick:''),ov:ONB_V,t:Date.now()})
      :{hero:onbSel.hero,pet:onbSel.pet,nick:nk,sat:7,satDay:today(),love:0,spent:0,best:streak(),seen:petStage(streak()),ov:ONB_V,t:Date.now()};
    persist();$('#onb').hidden=true;route();
  }
});

/* ========= ワールドマップ・ダンジョン（敵ごとに固定の問題） ========= */
const AREAS=[
 {k:'yomi',nm:'知恵の書庫',x:.50,y:.775,bs:['golem','書庫の守護者 ルーンゴーレム']},
 {k:'kaki',nm:'歯車の港町',x:.80,y:.625,bs:['minotaur','迷宮の戦士 ミノタウロス']},
 {k:'bushu',nm:'紫紺の古城',x:.15,y:.50,bs:['e_pk','紫紺の騎士']},
 {k:'taigi',nm:'水晶の祭壇',x:.49,y:.40,bs:['e_crys','水晶の守護者']},
 {k:'doon',nm:'灼熱の城塞',x:.15,y:.245,bs:['e_fd','灼熱の炎竜']},
 {k:'okuri',nm:'天空の王城',x:.52,y:.115,bs:['e_gk','天空の黄金騎士']},
 {k:'boss',nm:'最終試練',x:.87,y:.195}
];
const EN={5:[['e_ghost','ゴースト']],8:[['e_imp','ファイアインプ']],10:[['e_liz','ゴールデンリザード'],['golem','ルーンゴーレム']],12:[['e_dk','暗黒騎士']],15:[['e_rk','紅蓮の守護騎士']]};
const PAT=[5,8,10,10,12,15];
let STG=null;
function stages(){
  if(STG)return STG;STG=[];
  for(const a of AREAS){if(a.k==='boss')continue;
    const un=[];Q.forEach(q=>{if(q[1]===a.k&&!un.includes(q[2]))un.push(q[2])});
    const items=un.flatMap(u=>Q.filter(q=>q[1]===a.k&&q[2]===u));
    let r=items.length,sz=[],n=0;
    while(r>=11){const x=PAT[n++%PAT.length];sz.push(x);r-=x}
    if(r<9&&sz.length>1)r+=sz.pop();
    sz.push(r);let p=0,ei=0;
    sz.forEach((c,i)=>{
      const boss=i===sz.length-1,pick=EN[c]||EN[c>12?15:c>10?12:c>8?10:c>5?8:5];
      const e=boss?a.bs:pick[ei++%pick.length];
      STG.push({id:a.k+'-'+(i+1),area:a.k,n:i+1,boss,ids:items.slice(p,p+c).map(q=>q[0]),size:c,h:boss?5:c<=8?3:c<=12?4:5,img:e[0],name:e[1],rank:boss?'ボス':c>=12?'強敵':'通常'});
      p+=c});
  }
  return STG;
}
const mpOf=id=>(S.mp&&S.mp[id])||{c:0,s:0,n:0};
const stageNext=st=>stages().find(x=>x.area===st.area&&x.n===st.n+1);
const stageOpen=st=>st.n===1||mpOf(st.area+'-'+(st.n-1)).c>0;
const areaProg=a=>{const ss=stages().filter(x=>x.area===a.k);return{ss,done:ss.filter(x=>mpOf(x.id).c>0).length}};
const curArea=()=>AREAS.find(a=>a.k!=='boss'&&areaProg(a).done<areaProg(a).ss.length)||AREAS[5];
let mapSel=null;
function renderMap(){
  const el=$('#v-map'),cur=curArea(),sel=AREAS.find(a=>a.k===mapSel)||cur,pf=S.pf||{hero:'m'};
  const nodes=AREAS.map(a=>{
    if(a.k==='boss')return `<button class="wn boss" data-area="boss" style="left:${a.x*100}%;top:${a.y*100}%"><i>👑</i><span>${a.nm}</span></button>`;
    const p=areaProg(a),full=p.done===p.ss.length;
    return `<button class="wn${a===sel?' sel':''}${a===cur?' cur':''}${full?' full':''}" data-area="${a.k}" style="left:${a.x*100}%;top:${a.y*100}%"><i>${full?'✔':p.done+'/'+p.ss.length}</i><span>${a.nm}</span></button>`}).join('');
  const hero=`<img class="whero" src="${heroImg(pf.hero)}" alt="" style="left:${cur.x*100}%;top:${cur.y*100}%">`;
  let panel='';
  if(sel.k!=='boss'){const p=areaProg(sel);
    panel=`<div class="wpanel"><div class="row" style="justify-content:space-between"><h3 style="margin:0">${sel.nm}</h3><span class="tag">${SUB[sel.k]} ・ ${p.done}/${p.ss.length}</span></div>
    <p class="sm mut" style="margin:6px 0 10px">敵ごとに出る問題と順番は決まっている。ライフが0になったら最初からやり直し。同じ問題を何度も解いて覚えよう。</p>
    ${p.ss.map(x=>{const m=mpOf(x.id),op=stageOpen(x);
      return `<div class="stg${op?'':' lock'}${m.c?' clr':''}"><img src="/quest/${x.img}.webp" alt=""><div><b>${x.n}. ${esc(x.name)}</b><small>${x.rank}・${x.size}問・${'♥'.repeat(x.h)}${m.c?'　'+'★'.repeat(m.s)+'☆'.repeat(3-m.s)+'　挑戦'+m.n+'回':''}</small></div>${op?`<button data-st="${x.id}">${m.c?'再戦':'挑戦'}</button>`:'<span class="lk">🔒</span>'}</div>`}).join('')}</div>`}
  el.innerHTML=`<h2 style="margin-top:18px">ワールドマップ</h2><div class="wmap"><img src="/quest/map.webp" alt="ワールドマップ">${nodes}${hero}</div>${panel}`;
}
$('#v-map').addEventListener('click',e=>{
  const a=e.target.closest('[data-area]');
  if(a){if(a.dataset.area==='boss'){location.hash='#mock';return}mapSel=a.dataset.area;renderMap();const p=document.querySelector('.wpanel');if(p)p.scrollIntoView({behavior:'smooth',block:'start'});return}
  const b=e.target.closest('[data-st]');if(b){const st=stages().find(x=>x.id===b.dataset.st);if(st)startStage(st)}
});
function startStage(st){
  const by=new Map(Q.map(q=>[q[0],q])),list=st.ids.map(i=>by.get(i)).filter(Boolean);
  startQuiz(list,null,{stage:st,hearts:st.h,mon:[st.img,st.name,st.rank]});
  if(location.hash!=='#quiz')location.hash='#quiz';else route();
  window.scrollTo(0,0);
}
function stageEnd(){
  const st=sess.stage,win=!sess.over,stars=sess.ng===0?3:sess.ng<=1?2:1,el=$('#qplay');
  let first=false;
  if(!sess.rec){sess.rec=1;S.mp=S.mp||{};const m=Object.assign({c:0,s:0,n:0},S.mp[st.id]);first=win&&!m.c;m.n++;if(win){m.c++;m.s=Math.max(m.s,stars)}m.t=Date.now();S.mp[st.id]=m;sess.first=first;persist()}
  first=sess.first;const nx=stageNext(st);
  el.innerHTML=`<div class="qonly qclear ${win?'win':'lose'}"><div class="big">${win?(st.boss?'BOSS 撃破！':'STAGE CLEAR'):'DEFEAT'}</div>
   <div class="sm">${win?`${esc(st.name)}を倒した！`:'ライフがなくなった…'}</div><img src="/quest/${st.img}.webp" alt="" class="${win?'down':''}">
   ${win?`<div class="stars">${'★'.repeat(stars)}<span>${'★'.repeat(3-stars)}</span></div><div class="sm mut">ノーミスで★3</div>${first&&nx?'<div class="sm" style="color:var(--acc)">次の敵が解放された！</div>':''}`
     :`<div class="sm mut">正解 ${sess.ok}／${sess.list.length}問。同じ問題が同じ順番で出る。間違えた問題は明日の復習にも出る。</div>`}</div>
   <h2 class="qhide">${win?'クリア':'やり直し'}</h2>
   <div class="row" style="margin-top:14px;flex-wrap:wrap">${win?(nx?'<button class="btn" id="snext">次の敵へ</button><button id="sretry">もう一度</button>':'<button class="btn" id="smap">マップへ</button><button id="sretry">もう一度</button>'):'<button class="btn" id="sretry">最初から再挑戦</button>'}${win&&nx?'':''}<button id="smap">マップへ戻る</button></div>`;
}

/* ========= ホームのクエスト画面 ========= */
const FLOORS=['yomi','kaki','bushu','taigi','doon','okuri'];
function questLv(){let exp=Object.values(S.ok).reduce((a,b)=>a+b,0)*10+Object.values(S.mins).reduce((a,b)=>a+b,0);
  let lv=1,need=100;while(exp>=need){exp-=need;lv++;need=100+lv*40}return{lv,exp,need}}
function floorInfo(){return FLOORS.map(k=>{const it=Q.filter(q=>q[1]===k),c=counts(it),got=c.ok+c.perfect;return{k,tot:it.length,got,p:it.length?got/it.length:0}})}
const sat0=()=>S.pf&&satNow()===0?1:0;
function renderQuest(){
  const days=daysLeft(),st=streak(),L=questLv();
  $('#qstat').innerHTML=`<span class="fire">🔥 連続 ${st}日</span><span class="mut">Lv.${L.lv} ・ 試験まであと${days}日</span>`;
  const F=floorInfo();let cur=F.findIndex(f=>f.p<.6);const boss=cur<0;if(boss)cur=F.length;
  const f=F[Math.min(cur,F.length-1)];
  $('#qtower').innerHTML=`<div class="sm qlab">🏰 合格の塔 ${boss?'最上階':(cur+1)+'F'}：${boss?'塔の守護者':SUB[f.k]}</div>
    <div class="qmis">${boss?'模試で70%（140点）をとって 塔の守護者を倒せ！':`${SUB[f.k]}の問題 ${f.tot}問の6割を攻略して 次の階へ進め！`}</div>
    <div class="floors">${F.map((x,i)=>`<button class="fl ${i<cur?'clr':i===cur?'now':'lock'}" data-fl="${x.k}" aria-label="${i+1}階 ${SUB[x.k]}"><span>${i<cur?'✔':i===cur?'⚔':'🔒'}</span><small>${i+1}F</small></button>`).join('')}<button class="fl boss ${boss?'now':'lock'}" data-fl="boss" aria-label="最上階 ボス"><span>👿</span><small>BOSS</small></button></div>
    <div class="row sm mut" style="justify-content:space-between;margin-top:8px"><span>${boss?'すべての階を攻略済み':`${f.got} / ${f.tot}問（${Math.round(f.p*100)}%）`}</span><span>次の階まで 6割</span></div>`;
  const pf=S.pf||{hero:'m',pet:'k',best:0},pst=petStage(pf.best||0);
  $('#qparty').innerHTML=`<a href="#pet" class="party" aria-label="相棒の育成へ"><div class="chars"><span class="flame">🔥</span><img src="${heroImg(pf.hero)}" alt="主人公"><img src="${petImg(pf.pet,pst)}" alt="相棒" class="fox"><span class="flame">🔥</span></div>
    <div class="gauges"><span>EXP</span><div class="g"><i style="width:${L.exp/L.need*100}%;background:#5b9cf0"></i></div><span>${L.exp}/${L.need}</span>
    <span>元気</span><div class="g"><i style="width:${Math.min(100,st/30*100)}%;background:#6cc070"></i></div><span>${st}日</span></div></a>`;
  const done=S.cnt[today()]||0,goal=S.goal||30,due=ALLITEMS().filter(x=>isDue(x[0])).length,mins=S.mins[today()]||0;
  const QS=[[`問題を${goal}問解く（${Math.min(done,goal)}/${goal}）`,done>=goal,true],[`復習待ちの敵をすべて倒す（残り${due}）`,due===0],[`30分の修行を記録する（${mins}分）`,mins>=30]];
  $('#qquests').innerHTML=`<div class="row" style="justify-content:space-between"><h3>📜 今日のクエスト</h3><div class="row" style="gap:6px"><button class="gbtn" data-g="-5" aria-label="目標を5問減らす">−</button><button class="gbtn" data-g="5" aria-label="目標を5問増やす">＋</button></div></div>
    ${QS.map(([t,ok])=>`<div class="qq${ok?' ok':''}"><span class="ck">${ok?'✔':''}</span><span>${t}</span><span class="rw">🪙+10</span></div>`).join('')}`;
}
$('#v-home').addEventListener('click',e=>{
  if(e.target.closest('#qgo')){goQuiz(()=>buildAuto(Q,20));return}
  const b=e.target.closest('[data-fl]');if(!b)return;
  if(b.dataset.fl==='boss'){location.hash='#mock';return}
  const k=b.dataset.fl;goQuiz(()=>pickBy(Q.filter(q=>q[1]===k),20));
});
const MON=[['golem','ルーンゴーレム','通常'],['minotaur','ラビリンスミノタウロス','強敵']];
function battleHTML(){
  if(!sess.mon)sess.mon=sess.list.length>=20?MON[1]:MON[0];
  const[img,nm,rk]=sess.mon,hp=Math.max(0,sess.list.length-sess.ok),H=sess.hearts||3,lf=Math.max(0,H-sess.ng);
  return `<div class="qonly qbattle"><img src="/quest/${img}.webp" alt="${nm}" class="${hp?'':'down'}"><div class="bi"><div class="row" style="justify-content:space-between"><b>${nm}</b><span class="tag">${rk}</span></div>
  <div class="hp"><i style="width:${hp/sess.list.length*100}%"></i></div><div class="row sm" style="justify-content:space-between"><span>HP ${hp} / ${sess.list.length}</span><span class="hearts">冒険者 ${'♥'.repeat(lf)}${'♡'.repeat(H-lf)}</span></div></div></div>`;
}
function clearHTML(){
  const r=sess.ok/sess.list.length,win=r>=.6,stars=r>=.9?3:r>=.75?2:1;
  return `<div class="qonly qclear ${win?'win':'lose'}"><div class="big">${win?'STAGE CLEAR':'撤退…'}</div><div class="sm">${win?`${sess.mon[1]}を倒した！`:`${sess.mon[1]}は まだ立っている…`}</div>
  <img src="/quest/${sess.mon[0]}.webp" alt="" class="${win?'down':''}">${win?`<div class="stars">${'★'.repeat(stars)}<span>${'★'.repeat(3-stars)}</span></div><div class="sm mut">正答率90%以上で★3</div>`:'<div class="sm mut">正答率6割で撃破。間違えた問題は明日の復習に出てくる。</div>'}
  <div class="rw2"><span>✨ 経験値 EXP</span><b>+${sess.ok*10}</b></div></div>`;
}

/* ========= 講義 ========= */
$('#lessons').innerHTML=L.map((l,i)=>`<details class="card lesson"${i===0?' open':''}><summary>${i+1}. ${esc(l[0])}</summary>${l[1]}</details>`).join('');

/* ========= 出題（4択・入力）の共通部品 ========= */
const isMC=q=>!Array.isArray(q[4]);
const norm=s=>String(s==null?'':s).normalize('NFKC').replace(/\s/g,'').replace(/[ァ-ヶ]/g,c=>String.fromCharCode(c.charCodeAt(0)-0x60));
const ansText=q=>isMC(q)?q[4].c[q[4].i]:q[4].join('・');
const isRight=(q,a)=>isMC(q)?a===q[4].i:q[4].some(x=>norm(x)===norm(a));
/* 4択の並びは、問題ごとに決まった順（何度解いても同じ） */
function mcOrder(q){const a=q[4],n=a.c.length,o=[...Array(n).keys()];if(a.f)return o;
  const r=mul(hsh(q[0]));for(let i=n-1;i>0;i--){const j=Math.floor(r()*(i+1));[o[i],o[j]]=[o[j],o[i]]}return o}
const stem=t=>esc(t).replace(/\{(.+?)\}/g,'<span class="hl">$1</span>').replace(/\n/g,'<br>');
const inHint=q=>q[1]==='yomi'?'ひらがなで入力':'漢字で入力（送りがなも）';
const inputHTML=(q,v)=>`<div class="tin"><input id="qin" type="text" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" enterkeyhint="done" lang="ja" placeholder="${inHint(q)}" value="${esc(v||'')}" aria-label="答え"></div>`;
const optsHTML=(q,sel)=>`<div id="qopts">${mcOrder(q).map((oi,j)=>`<button class="opt${sel===oi?' sel':''}" data-o="${oi}" aria-pressed="${sel===oi}"><b>${j+1}</b><span>${esc(q[4].c[oi])}</span></button>`).join('')}</div>`;

/* ========= 分野別ドリル ========= */
let qsub='all',sess=null;
const qpool=()=>Q.filter(q=>qsub==='all'||q[1]===qsub);
const prio=q=>{const s=status(q[0]);return isDue(q[0])||s==='redo'?0:s==='new'?1:2};
const pickBy=(P,n)=>shuffle([0,1,2].flatMap(k=>shuffle(P.filter(q=>prio(q)===k))).slice(0,n));
function buildAuto(P,n){
  const due=shuffle(P.filter(q=>isDue(q[0]))).slice(0,Math.ceil(n*.6));
  let list=due.concat(shuffle(P.filter(q=>!S.it[q[0]])).slice(0,n-due.length));
  if(list.length<n){const u=new Set(list.map(q=>q[0]));list=list.concat(shuffle(P.filter(q=>!u.has(q[0])&&status(q[0])!=='perfect')).slice(0,n-list.length))}
  return shuffle(list);
}
function startQuiz(list,again,x){sess=Object.assign({list,i:0,ok:0,ng:0,ans:null,again},x||{});$('#qmenu').hidden=true;$('#qplay').hidden=false;renderQ()}
function renderQMenu(){
  $('#qchips').innerHTML=[['all','すべて'],...Object.entries(SUB)].map(([k,v])=>`<button data-s="${k}" aria-pressed="${qsub===k}">${v}</button>`).join('');
  const P=qpool(),due=P.filter(q=>isDue(q[0])),fresh=P.filter(q=>!S.it[q[0]]),weak=P.filter(q=>['redo','unsure'].includes(status(q[0])));
  const units=qsub==='all'?[]:[...new Set(P.map(q=>q[2]))];
  $('#qunits').innerHTML=units.length?`<h3 style="margin:14px 0 2px">単元から選ぶ</h3>`+units.map(u=>{const it=P.filter(q=>q[2]===u),c=counts(it);
    return `<div class="unit"><div><div class="nm">${esc(u)} <span class="mut sm">${it.length}問</span></div>${stk(c)}</div><button data-u="${esc(u)}">解く</button></div>`}).join(''):'';
  const M=[['auto','おまかせ出題',Math.min(20,P.length),'復習と新しい問題をバランスよく20問'],['due','今日の復習',due.length,'復習の日が来た問題'],['new','新しい問題',Math.min(10,fresh.length),'まだ解いていない問題を10問'],['weak','要復習・不安あり',weak.length,'間違えた問題と、定着しきっていない問題'],['rand','ランダム10問',Math.min(10,P.length),'範囲内から無作為に']];
  $('#qmodes').innerHTML=`<h3 style="margin:18px 0 2px">モードで選ぶ</h3>`+M.map(m=>`<button class="card" style="display:block;width:100%;text-align:left" data-m="${m[0]}" ${m[2]?'':'disabled'}><div class="row" style="justify-content:space-between"><b style="font-size:17px">${m[1]}</b><b style="color:var(--acc);font-size:20px">${m[2]}問</b></div><div class="sm mut">${m[3]}</div></button>`).join('');
}
$('#qchips').addEventListener('click',e=>{const b=e.target.closest('[data-s]');if(b){qsub=b.dataset.s;renderQMenu()}});
$('#qmenu').addEventListener('click',e=>{
  const u=e.target.closest('[data-u]');
  if(u){const mk=()=>pickBy(qpool().filter(q=>q[2]===u.dataset.u),20);const l=mk();if(l.length)startQuiz(l,mk);return}
  const b=e.target.closest('[data-m]');if(!b)return;const m=b.dataset.m;
  const mk=m==='auto'?()=>buildAuto(qpool(),20):m==='due'?()=>shuffle(qpool().filter(q=>isDue(q[0]))):m==='new'?()=>shuffle(qpool().filter(q=>!S.it[q[0]])).slice(0,10):m==='weak'?()=>shuffle(qpool().filter(q=>['redo','unsure'].includes(status(q[0])))).slice(0,20):()=>shuffle(qpool()).slice(0,10);
  const l=mk();if(l.length)startQuiz(l,m==='due'?null:mk);
});
function renderQ(){
  const el=$('#qplay');
  if(sess.stage&&(sess.over||sess.i>=sess.list.length)){stageEnd();return}
  if(sess.i>=sess.list.length){
    el.innerHTML=`${clearHTML()}<h2 class="qhide">おつかれさま</h2><div class="stats"><div><b>${sess.list.length}</b><span class="sm mut">解いた</span></div><div><b style="color:var(--ok)">${sess.ok}</b><span class="sm mut">正解</span></div><div><b style="color:var(--ng)">${sess.ng}</b><span class="sm mut">不正解</span></div></div>
    <p class="mut">間違えた問題は明日の「今日の復習」に出てくる。</p>
    <div class="row">${sess.again?'<button class="btn" id="qagain">もう1セット</button>':''}<button id="qback">メニューに戻る</button></div>`;return}
  const q=sess.list[sess.i];
  el.innerHTML=`${battleHTML()}<div class="sess" style="margin-top:18px"><span class="sm mut">${sess.i+1} / ${sess.list.length}</span><div class="bar"><i style="width:${sess.i/sess.list.length*100}%"></i></div></div>
  <div class="card qcard"><div class="sm mut">${SUB[q[1]]}・${esc(q[2])}</div><p class="q">${stem(q[3])}</p></div>
  ${isMC(q)?optsHTML(q):inputHTML(q)+'<div class="row" style="margin-top:10px"><button class="btn" id="qsend" style="flex:1;min-height:52px;font-size:17px">答える</button><button id="qskip">わからない</button></div>'}
  <div id="qres"></div>
  <div class="row" style="margin-top:16px"><button id="qback">中断する</button></div>`;
  const i=$('#qin');if(i)i.focus({preventScroll:true});
}
function answerQ(a){
  const q=sess.list[sess.i];if(sess.ans!==null)return;
  const ok=a!==null&&isRight(q,a);sess.ans=ok;ok?sess.ok++:sess.ng++;grade(q[0],ok);
  {const bt=document.querySelector('.qbattle');if(bt)bt.outerHTML=battleHTML()}
  if(isMC(q)){document.querySelectorAll('#qopts .opt').forEach(b=>{b.disabled=true;const oi=+b.dataset.o;
    if(oi===q[4].i)b.classList.add('rt');else if(oi===a)b.classList.add('wr')})}
  else{const i=$('#qin');i.disabled=true;i.classList.add(ok?'rt':'wr');$('#qsend').hidden=true;$('#qskip').hidden=true}
  $('#qres').innerHTML=`<div class="card soft expl"><div class="verdict ${ok?'v-ok':'v-ng'}">${ok?'正解':'不正解'}　答えは「${esc(ansText(q))}」</div><p style="margin:4px 0;white-space:pre-line">${esc(q[5])}</p></div>
  <div class="row" style="margin-top:14px"><button class="btn" id="qnext">次へ</button>${aiOn?'<button id="qai">AIにくわしく聞く</button>':''}</div><div id="qaiout"></div>`;
  $('#qnext').focus({preventScroll:true});
}
$('#qplay').addEventListener('keydown',e=>{
  if(e.key==='Enter'&&e.target.id==='qin'&&!e.isComposing&&e.keyCode!==229){e.preventDefault();const v=e.target.value;if(norm(v))answerQ(v)}
});
$('#qplay').addEventListener('click',async e=>{
  if(e.target.closest('#qback')){const wasSt=sess&&sess.stage;sess=null;if(wasSt){$('#qplay').hidden=true;$('#qmenu').hidden=false;location.hash='#map';return}$('#qplay').hidden=true;$('#qmenu').hidden=false;renderQMenu();renderHome();return}
  if(e.target.closest('#qagain')){const l=sess.again();if(l.length)startQuiz(l,sess.again);return}
  const q=sess&&sess.list[sess.i];
  const o=e.target.closest('[data-o]');
  if(o&&q&&sess.ans===null){answerQ(+o.dataset.o);return}
  if(e.target.closest('#qsend')&&q&&sess.ans===null){const v=$('#qin').value;if(!norm(v)){$('#qin').focus();return}answerQ(v);return}
  if(e.target.closest('#qskip')&&q&&sess.ans===null){answerQ(null);return}
  if(e.target.closest('#qnext')){sess.i++;sess.ans=null;if(sess.stage&&sess.ng>=sess.hearts)sess.over=true;renderQ();return}
  if(e.target.closest('#sretry')){startStage(sess.stage);return}
  if(e.target.closest('#snext')){const nx=stageNext(sess.stage);if(nx)startStage(nx);return}
  if(e.target.closest('#smap')){sess=null;$('#qplay').hidden=true;$('#qmenu').hidden=false;location.hash='#map';return}
  if(e.target.closest('#qai')){const out=$('#qaiout'),btn=$('#qai');btn.disabled=true;out.className='ai';out.textContent='考え中…';
    try{out.textContent=await ai('explain',{q:q[3],a:ansText(q),n:q[5],r:''})}catch(err){out.textContent=err.message}
    btn.disabled=false}
});

/* ========= 漢字カード（よむ・かく） ========= */
let ctype='read',csess=null;
const CI=()=>KC.filter(x=>x[0][0]===(ctype==='read'?'r':'h'));
const KJM=Object.fromEntries(KJ.map(k=>[k.k,k]));
function renderCMenu(){
  $('#ctypes').innerHTML=[['read','よむ'],['write','かく']].map(([k,v])=>`<button data-t="${k}" aria-pressed="${ctype===k}">${v}</button>`).join('');
  $('#chelp').textContent=ctype==='read'?'漢字を見て、読みと意味を思い出す。答えを見て「覚えた／まだ」を自分で判定する。':'読みと意味から漢字を思い出し、画面に指で書いてみる。答えを見て「覚えた／まだ」を判定する。';
  const P=CI(),due=P.filter(x=>isDue(x[0])),fresh=P.filter(x=>!S.it[x[0]]),weak=P.filter(x=>['redo','unsure'].includes(status(x[0])));
  const M=[['due','今日の復習',due.length],['new','新しいカード（10枚）',Math.min(10,fresh.length)],['weak','要復習・不安あり',Math.min(20,weak.length)],['all','ランダム20枚',Math.min(20,P.length)]];
  $('#cmodes').innerHTML=M.map(m=>`<button class="card" style="display:block;width:100%;text-align:left" data-c="${m[0]}" ${m[2]?'':'disabled'}><div class="row" style="justify-content:space-between"><b style="font-size:17px">${m[1]}</b><b style="color:var(--acc);font-size:20px">${m[2]}枚</b></div></button>`).join('');
  const sc={perfect:'var(--s-perfect)',ok:'var(--s-ok)',unsure:'var(--s-unsure)',redo:'var(--s-redo)',new:'var(--s-new)'};
  const pre=ctype==='read'?'r:':'h:';
  const units=[...new Set(KJ.map(k=>k.unit))];
  $('#clist').innerHTML=`<div id="cdetail"></div>`+units.map(u=>`<details class="card soft" style="padding:10px 14px"><summary style="cursor:pointer;font-weight:700;min-height:40px;display:flex;align-items:center">${esc(u)}</summary><div class="kgrid">${KJ.filter(k=>k.unit===u).map(k=>`<button data-kj="${esc(k.k)}" style="border-bottom:4px solid ${sc[status(pre+k.k)]}">${esc(k.k)}</button>`).join('')}</div></details>`).join('')+`<p class="sm mut">下の線の色が、いまの覚え具合（青：完璧／緑：覚えた／黄：不安／赤：要復習／灰：未学習）。タップすると読みと意味が出る。</p>`;
}
$('#clist').addEventListener('click',e=>{const b=e.target.closest('[data-kj]');if(!b)return;const k=KJM[b.dataset.kj];if(!k)return;
  $('#cdetail').innerHTML=`<div class="card kdet"><div class="kbig">${esc(k.k)}</div><div><div><b>音</b> ${esc(k.on||'なし')}　<b>訓</b> ${esc(k.kun||'なし')}</div><div class="sm" style="margin-top:6px">${esc(k.sf)}（${esc(k.rd)}）</div><div class="sm mut">${esc(k.gloss)}</div></div></div>`;
  $('#cdetail').scrollIntoView({block:'nearest'})});
$('#ctypes').addEventListener('click',e=>{const b=e.target.closest('[data-t]');if(b){ctype=b.dataset.t;renderCMenu()}});
$('#cmodes').addEventListener('click',e=>{const b=e.target.closest('[data-c]');if(!b)return;const m=b.dataset.c,P=CI();
  const list=m==='due'?shuffle(P.filter(x=>isDue(x[0]))):m==='new'?P.filter(x=>!S.it[x[0]]).slice(0,10):m==='weak'?shuffle(P.filter(x=>['redo','unsure'].includes(status(x[0])))).slice(0,20):shuffle(P).slice(0,20);
  csess={type:ctype,list,i:0,open:false};$('#cmenu').hidden=true;$('#cplay').hidden=false;renderC()});
let pad=null;
function setupPad(){
  const cv=$('#pad');if(!cv)return;const g=cv.getContext('2d');
  g.lineWidth=11;g.lineCap='round';g.lineJoin='round';g.strokeStyle=getComputedStyle(cv).color;
  let d=false,lx=0,ly=0;
  const pt=e=>{const r=cv.getBoundingClientRect();return[(e.clientX-r.left)*cv.width/r.width,(e.clientY-r.top)*cv.height/r.height]};
  cv.onpointerdown=e=>{e.preventDefault();d=true;cv.setPointerCapture(e.pointerId);[lx,ly]=pt(e);g.beginPath();g.arc(lx,ly,5.5,0,7);g.fillStyle=g.strokeStyle;g.fill()};
  cv.onpointermove=e=>{if(!d)return;e.preventDefault();const[x,y]=pt(e);g.beginPath();g.moveTo(lx,ly);g.lineTo(x,y);g.stroke();lx=x;ly=y};
  cv.onpointerup=cv.onpointercancel=()=>{d=false};
  $('#padclr').onclick=()=>g.clearRect(0,0,cv.width,cv.height);
}
function renderC(){const el=$('#cplay');
  if(csess.i>=csess.list.length){el.innerHTML=`<h2>おつかれさま</h2><p class="mut">「まだ」にしたカードは明日また出てくる。</p><button class="btn" id="cback">メニューに戻る</button>`;return}
  const n=csess.list[csess.i],k=KJM[n[0].slice(2)],head=`<div class="sess" style="margin-top:18px"><span class="sm mut">${csess.i+1} / ${csess.list.length}</span><div class="bar"><i style="width:${csess.i/csess.list.length*100}%"></i></div></div>`;
  const back=`<div class="row" style="margin-top:16px"><button id="cback">中断する</button></div>`;
  const rate=`<div class="ox" style="margin-top:12px"><button data-k="0" style="font-size:18px">まだ</button><button data-k="1" class="btn" style="font-size:18px">覚えた</button></div>`;
  if(csess.type==='read'){
    el.innerHTML=`${head}<div class="card flip"><div class="sm mut">${esc(n[2])}</div><div class="kbig2">${esc(k.k)}</div>${csess.open?`<div class="back"><div>${esc(n[4])}</div></div>`:''}</div>${csess.open?rate:'<button class="btn" id="copen" style="width:100%;min-height:64px;font-size:18px">答えを見る</button>'}${back}`;
  }else{
    el.innerHTML=`${head}<div class="card flip"><div class="sm mut">${esc(n[2])}</div><div style="font-size:22px;line-height:1.5;white-space:pre-line">${esc(n[3])}</div>
    <div class="padwrap"><canvas id="pad" width="560" height="560" aria-label="手書きの練習"></canvas><button id="padclr" class="sm">消す</button></div>
    ${csess.open?`<div class="kbig2" style="color:var(--acc)">${esc(k.sf)}</div><div class="sm mut">${esc(k.k)}：音 ${esc(k.on||'なし')}／訓 ${esc(k.kun||'なし')}</div>`:''}</div>${csess.open?rate:'<button class="btn" id="copen" style="width:100%;min-height:64px;font-size:18px">答えを見る</button>'}${back}`;
    setupPad();
  }
}
$('#cplay').addEventListener('click',e=>{
  if(e.target.closest('#cback')){csess=null;$('#cplay').hidden=true;$('#cmenu').hidden=false;renderCMenu();renderHome();return}
  if(e.target.closest('#copen')){csess.open=true;if(csess.type==='write'){const c=$('#pad'),img=c?c.getContext('2d').getImageData(0,0,c.width,c.height):null;renderC();if(img)$('#pad').getContext('2d').putImageData(img,0,0)}else renderC();return}
  const k=e.target.closest('[data-k]');if(k){grade(csess.list[csess.i][0],k.dataset.k==='1');csess.i++;csess.open=false;renderC()}
});

/* ========= 模擬試験（本番と同じ構成：120問・200点・60分） ========= */
const MKEY='kanken-mock-cur';
const QM=Object.fromEntries(Q.map(q=>[q[0],q]));
const SEC=[
 {k:'yomi',n:'読み',c:30,p:1,sub:'yomi'},
 {k:'doon',n:'同音・同訓異字',c:15,p:2,sub:'doon',u:['同音異字','同訓異字']},
 {k:'shiki',n:'漢字識別',c:5,p:2,sub:'doon',u:['漢字識別']},
 {k:'kosei',n:'熟語の構成',c:10,p:2,sub:'bushu',u:['熟語の構成']},
 {k:'bushu',n:'部首',c:10,p:1,sub:'bushu',u:['部首']},
 {k:'taigi',n:'対義語・類義語',c:10,p:2,sub:'taigi'},
 {k:'okuri',n:'漢字と送りがな',c:5,p:2,sub:'okuri',u:['送りがな']},
 {k:'yoji',n:'四字熟語',c:10,p:2,sub:'okuri',u:['四字熟語']},
 {k:'goji',n:'誤字訂正',c:5,p:2,sub:'doon',u:['誤字訂正']},
 {k:'kaki',n:'書き取り',c:20,p:2,sub:'kaki'}
];
const SECM=Object.fromEntries(SEC.map(s=>[s.k,s]));
const PASS=.7;
const MP=[
 {k:'full',n:'本番形式の模試',m:60,f:1,d:'漢検4級と同じ配分：120問・200点満点・60分。合格の目安は140点（70%）'},
 {k:'mini',n:'ミニ模試（半分の量）',m:30,f:.5,d:'まずはここから。各大問を半分にして30分'}
];
const secCnt=(s,f)=>Math.max(1,Math.round(s.c*f));
const maxPts=qs=>qs.reduce((a,x)=>a+SECM[x.s].p,0);
let cur=null,mtick=null;
try{cur=JSON.parse(localStorage.getItem(MKEY)||'null')}catch(e){}
const mSave=()=>{try{cur?localStorage.setItem(MKEY,JSON.stringify(cur)):localStorage.removeItem(MKEY)}catch(e){}};
const fmtT=ms=>{ms=Math.max(0,ms);const s=Math.ceil(ms/1000);return String(Math.floor(s/60)).padStart(2,'0')+':'+String(s%60).padStart(2,'0')};
function markRedo(id){const it=Object.assign({b:0,r:0,w:0},S.it[id]);it.b=0;it.w++;it.d=addDays(today(),1);it.t=Date.now();S.it[id]=it}
const emptyA=id=>isMC(QM[id])?-1:'';
const isAns=(q,a)=>isMC(q)?a>=0:norm(a)!=='';
function genMock(secs,f){
  const used=new Set(),out=[];
  secs.forEach(s=>{
    const pool=Q.filter(q=>q[1]===s.sub&&(!s.u||s.u.includes(q[2]))&&!used.has(q[0]));
    /* 未学習・要復習を少し優先しつつ、毎回ちがう問題にする */
    const pick=shuffle(pool).sort((a,b)=>prio(a)-prio(b)+(Math.random()-.5)*1.4).slice(0,secCnt(s,f));
    pick.forEach(q=>{used.add(q[0]);out.push({id:q[0],s:s.k})});
  });
  return out;
}
function startMock(cfg,secs,f){
  const qs=genMock(secs,f);
  if(!qs.length)return;
  cur={cfg:{n:cfg.n,m:cfg.m},qs,a:qs.map(x=>emptyA(x.id)),f:qs.map(()=>0),i:0,start:Date.now(),done:false,ask:false};
  mSave();runTick();renderMock();window.scrollTo(0,0);
}
function runTick(){clearInterval(mtick);mtick=setInterval(()=>{
  if(!cur||cur.done){clearInterval(mtick);return}
  const left=cur.cfg.m*60000-(Date.now()-cur.start),el=$('#mtime');
  if(el){el.textContent=fmtT(left);el.classList.toggle('low',left<5*60000)}
  if(left<=0)finishMock()},1000)}
function finishMock(){
  if(!cur||cur.done)return;
  cur.done=true;cur.ask=false;cur.end=Math.min(Date.now(),cur.start+cur.cfg.m*60000);
  let ok=0,ans=0,pts=0;const by={};
  cur.qs.forEach((x,j)=>{const q=QM[x.id],s=SECM[x.s],r=isAns(q,cur.a[j])&&isRight(q,cur.a[j]);
    const b=by[x.s]=by[x.s]||{ok:0,n:0,pt:0,max:0};b.n++;b.max+=s.p;
    if(r){ok++;b.ok++;b.pt+=s.p;pts+=s.p}if(isAns(q,cur.a[j]))ans++;if(!r)markRedo(x.id)});
  const k=today();S.cnt[k]=(S.cnt[k]||0)+ans;S.ok[k]=(S.ok[k]||0)+ok;
  const used=Math.max(1,Math.round((cur.end-cur.start)/60000)),max=maxPts(cur.qs);
  cur.res={ok,tot:cur.qs.length,pts,max,by,used};
  S.mock.push({t:cur.end,n:cur.cfg.n,ok:pts,tot:max,min:used,d:2});S.mock=S.mock.slice(-30);
  persist();mSave();clearInterval(mtick);renderMock();window.scrollTo(0,0);
}
function renderMock(){
  const menu=$('#mmenu'),play=$('#mplay');
  if(!cur){play.hidden=true;menu.hidden=false;return renderMmenu()}
  menu.hidden=true;play.hidden=false;
  if(cur.done)renderMres();else{renderMplay();if(!mtick)runTick()}
}
function renderMmenu(){
  const hist=(S.mock||[]).filter(x=>x.d===2).slice(-5).reverse();
  const subs=Object.keys(SUB);
  $('#mmenu').innerHTML=`<div class="qonly card qboss"><img src="/quest/dragon.webp" alt="塔の守護者"><div><b>合格の塔 最上階の守護者</b><div class="sm mut">模試で70%（140点）以上とれば撃破。本番と同じ形式で挑め！</div></div></div><h2>本番形式の模試</h2>
  <p class="mut sm" style="margin-top:-6px">時間を測って解く。終わると採点と大問ごとの弱点が出て、間違えた問題は明日の復習に回る。</p>
  ${MP.map(p=>`<button class="card mpre" data-mp="${p.k}"><div class="row"><b>${p.n}</b><b style="color:var(--acc)">${Math.round(SEC.reduce((a,s)=>a+secCnt(s,p.f),0))}問・${p.m}分</b></div><div class="sm mut" style="margin-top:4px">${p.d}</div></button>`).join('')}
  <h3 style="margin-top:20px">分野別ミニ模試</h3>
  <div class="chips">${subs.map(k=>`<button data-ms="${k}">${SUB[k]}</button>`).join('')}</div>
  <div class="card soft sm" style="margin-top:14px"><b>漢検4級の大問構成と配点</b><br>${SEC.map(s=>`${s.n} ${s.c}問×${s.p}点`).join('<br>')}<br>合計 200点満点・60分。合格は70%程度（140点）が目安。<br><span class="mut">問題はこのアプリ用の書き下ろしで、公式の過去問ではない。本番の最終確認には、公式の過去問題集も使うこと。</span></div>
  ${hist.length?`<h2>これまでの成績</h2><div class="card">${hist.map(x=>{const d=new Date(x.t);return `<div class="row" style="justify-content:space-between;padding:6px 0;border-top:1px solid var(--line)"><span class="sm mut">${d.getMonth()+1}/${d.getDate()}　${esc(x.n)}</span><b>${x.ok} / ${x.tot}点　<span style="color:${x.ok/x.tot>=PASS?'var(--ok)':'var(--ng)'}">${Math.round(x.ok/x.tot*100)}%</span></b></div>`}).join('')}</div>`:''}`;
}
function mqBody(q,a,ro){
  if(isMC(q))return `<div>${mcOrder(q).map((oi,j)=>{const cls=ro?(oi===q[4].i?' rt':oi===a?' wr':''):(a===oi?' sel':'');
    return `<button class="opt${cls}" data-o="${oi}" aria-pressed="${a===oi}"${ro?' disabled':''}><b>${j+1}</b><span>${esc(q[4].c[oi])}</span></button>`}).join('')}</div>`;
  return inputHTML(q,a);
}
function renderMplay(){
  const x=cur.qs[cur.i],q=QM[x.id],s=SECM[x.s],n=cur.qs.length,a=cur.a[cur.i],left=cur.cfg.m*60000-(Date.now()-cur.start);
  const un=cur.qs.filter((y,j)=>!isAns(QM[y.id],cur.a[j])).length;
  $('#mplay').innerHTML=`<div class="mbar"><span class="t${left<5*60000?' low':''}" id="mtime">${fmtT(left)}</span><span class="pg">${esc(cur.cfg.n)}　${cur.i+1} / ${n}</span><button class="btn" id="msub">提出</button></div>
  ${cur.ask?`<div class="card ask"><b>${un?`まだ ${un}問 が未回答です。`:'すべて回答しました。'}</b><div class="sm mut">提出すると採点される。</div><div class="row" style="margin-top:10px"><button class="btn" id="msub2">提出する</button><button id="mcont">続ける</button></div></div>`:''}
  <div class="card qcard"><div class="sm mut">問${cur.i+1}・${esc(s.n)}（${s.p}点）</div><p class="q" style="font-size:17px;margin-bottom:0">${stem(q[3])}</p></div>
  ${mqBody(q,a,false)}
  <div class="mnav"><button id="mprev" ${cur.i?'':'disabled'}>← 前へ</button><button id="mflag" aria-pressed="${!!cur.f[cur.i]}">${cur.f[cur.i]?'★ 見直し中':'☆ 見直す'}</button><button id="mnext" ${cur.i<n-1?'':'disabled'}>次へ →</button></div>
  <div class="qn">${cur.qs.map((y,j)=>`<button data-j="${j}" aria-label="問${j+1}" class="${j===cur.i?'cur':isAns(QM[y.id],cur.a[j])?'ans':''}${cur.f[j]?' flg':''}">${j+1}</button>`).join('')}</div>
  <div class="sm mut">色が付いた番号は回答済み、黄色の枠は見直しマーク。</div>`;
}
function renderMres(){
  const r=cur.res,pct=Math.round(r.pts/r.max*100),need=Math.ceil(r.max*PASS),pass=r.pts>=need;
  const ord=SEC.filter(s=>r.by[s.k]);
  $('#mplay').innerHTML=`<div class="qonly qclear ${pass?'win':'lose'}"><div class="big">${pass?'VICTORY':'DEFEAT'}</div><div class="sm">${pass?'塔の守護者を撃破した！':'塔の守護者に はね返された…'}</div><img src="/quest/dragon.webp" alt="" class="${pass?'down':''}"></div><h2 style="margin-top:18px">${esc(cur.cfg.n)}の結果</h2>
  <div class="card"><div class="bigscore"><b>${r.pts}</b><span>/ ${r.max}点</span><em>${pct}%</em></div>
  <p style="margin:8px 0 0"><b style="color:var(--${pass?'ok':'ng'})">${pass?'合格ラインに届いた。':`合格の目安（${need}点）まであと${need-r.pts}点。`}</b>　正答 ${r.ok} / ${r.tot}問。漢検4級は70%程度が合格の目安。</p>
  <div class="sm mut" style="margin-top:6px">かかった時間 ${r.used}分 / 制限 ${cur.cfg.m}分</div></div>
  <h3 style="margin:18px 0 4px">大問ごとの得点</h3>
  <div class="card">${ord.map(s=>{const b=r.by[s.k],p=Math.round(b.pt/b.max*100);return `<div class="srow"><div class="row"><b>${esc(s.n)}</b><span class="sm mut">${b.pt} / ${b.max}点　${p}%</span></div><div class="bar"><i style="width:${p}%;background:${p>=70?'var(--ok)':'var(--ng)'}"></i></div></div>`}).join('')}</div>
  <p class="sm mut">間違えた問題と未回答の問題は、明日の復習に回した。</p>
  <h3 style="margin:18px 0 4px">解説</h3>
  <div class="qn">${cur.qs.map((x,j)=>{const q=QM[x.id];return `<button data-rj="${j}" class="${isAns(q,cur.a[j])&&isRight(q,cur.a[j])?'okq':'ngq'}">${j+1}</button>`}).join('')}</div>
  <div id="mrev">${cur.qs.map((x,j)=>{const q=QM[x.id],a=cur.a[j],ok=isAns(q,a)&&isRight(q,a),you=!isAns(q,a)?'未回答':isMC(q)?q[4].c[a]:a;
    return `<details class="card rv" id="rv${j}"${ok?'':' open'}><summary><span class="mk ${ok?'y':'n'}">${ok?'○':'×'}</span><span>問${j+1}<span class="sm2">　${esc(SECM[x.s].n)}</span></span></summary>
    <p class="q" style="font-size:16px;margin:8px 0 0">${stem(q[3])}</p>
    <p style="margin:8px 0 0"><b>正解：${esc(ansText(q))}</b>　<span class="${ok?'v-ok':'v-ng'}"><b>あなたの答え：${esc(you)}</b></span></p>
    <p class="sm mut" style="white-space:pre-line;margin:6px 0 0">${esc(q[5])}</p></details>`}).join('')}</div>
  <div class="row" style="margin-top:18px"><button class="btn" id="mdone">メニューに戻る</button></div>`;
}
$('#v-mock').addEventListener('input',e=>{if(e.target.id==='qin'&&cur&&!cur.done){cur.a[cur.i]=e.target.value;mSave();
}});
$('#v-mock').addEventListener('click',e=>{
  const g=id=>e.target.closest(id);
  let b;
  if(b=g('[data-mp]')){const p=MP.find(x=>x.k===b.dataset.mp);startMock(p,SEC,p.f);return}
  if(b=g('[data-ms]')){const k=b.dataset.ms;startMock({n:SUB[k]+' ミニ模試',m:Math.max(10,Math.round(SEC.filter(s=>s.sub===k).reduce((a,s)=>a+s.c,0)*.5))},SEC.filter(s=>s.sub===k),1);return}
  if(!cur)return;
  if(cur.done){
    if(g('#mdone')){cur=null;mSave();renderMock();return}
    if(b=g('[data-rj]')){const d=$('#rv'+b.dataset.rj);d.open=true;d.scrollIntoView({block:'start'})}
    return}
  if(b=g('[data-o]')){const j=+b.dataset.o;cur.a[cur.i]=cur.a[cur.i]===j?-1:j;mSave();renderMplay();return}
  if(g('#mprev')){cur.i--;mSave();renderMplay();window.scrollTo(0,0);return}
  if(g('#mnext')){cur.i++;mSave();renderMplay();window.scrollTo(0,0);return}
  if(g('#mflag')){cur.f[cur.i]=cur.f[cur.i]?0:1;mSave();renderMplay();return}
  if(b=g('[data-j]')){cur.i=+b.dataset.j;mSave();renderMplay();window.scrollTo(0,0);return}
  if(g('#msub')){cur.ask=true;renderMplay();window.scrollTo(0,0);return}
  if(g('#mcont')){cur.ask=false;renderMplay();return}
  if(g('#msub2')){finishMock()}
});
if(cur&&!cur.done&&cur.qs&&cur.qs.every(x=>QM[x.id]))runTick();else if(cur&&!cur.done){cur=null;mSave()}

/* ========= ルーティング ========= */
const VIEWS=['home','learn','quiz','cards','mock','pet','map'];
const tabOf=v=>v==='learn'?'home':v==='quiz'&&sess&&sess.stage?'map':v==='quiz'?'home':v;
function route(){let v=location.hash.slice(1);if(!VIEWS.includes(v))v='home';
  document.body.dataset.view=v;
  VIEWS.forEach(x=>$('#v-'+x).classList.toggle('on',x===v));
  document.querySelectorAll('#tabs a').forEach(a=>a.toggleAttribute('aria-current',a.getAttribute('href')==='#'+tabOf(v)));
  if(v==='home')renderHome();if(v==='quiz'&&!sess)renderQMenu();if(v==='cards'&&!csess)renderCMenu();if(v==='pet')renderPet();if(v==='map')renderMap();if(v==='mock')renderMock();
  syncBest();checkEvo();
  window.scrollTo(0,0)}
addEventListener('hashchange',route);route();
setSync('この端末に保存中');

/* ========= クラウド同期・AI ========= */
async function ai(kind,p){
  const r=await fetch('/api/ai',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({kind,id:sid,p})});
  const v=await r.json().catch(()=>({}));
  if(!r.ok)throw new Error(v.error||'AIの応答を取得できませんでした。');
  return v.text;
}
const newId=()=>Array.from(crypto.getRandomValues(new Uint8Array(24)),b=>'abcdefghijkmnpqrstuvwxyz23456789'[b%32]).join('');
function merge(o){
  for(const k in (o.it||{})){const a=S.it[k],b=o.it[k];if(!a||(b.t||0)>(a.t||0))S.it[k]=b}
  for(const f of['mins','cnt','ok']){const x=o[f]||{};for(const d in x)S[f][d]=Math.max(S[f][d]||0,x[d]||0)}
  if((o.gt||0)>(S.gt||0)&&o.goal){S.goal=o.goal;S.gt=o.gt}
  if(o.mp){S.mp=S.mp||{};for(const k in o.mp){const a=S.mp[k],b=o.mp[k];if(!a||(b.t||0)>(a.t||0))S.mp[k]=b}}
  if((o.examT||0)>(S.examT||0)&&o.exam){S.exam=o.exam;S.examT=o.examT}
  if(o.pf&&(!S.pf||(o.pf.t||0)>(S.pf.t||0)))S.pf=o.pf;
  if(Array.isArray(o.mock)){const m=new Map((S.mock||[]).map(x=>[x.t,x]));o.mock.forEach(x=>{if(x&&x.t)m.set(x.t,x)});S.mock=[...m.values()].sort((a,b)=>a.t-b.t).slice(-30)}
}
async function pull(){
  const r=await fetch('/api/sync?id='+sid);
  if(!r.ok)throw new Error('sync');
  const v=await r.json();
  if(v.data)merge(v.data);
  canPush=true;saveLocal();await flush();route();
}
function renderSyncCard(){
  const el=$('#synccard');if(!el)return;
  if(!canPush||!sid){el.innerHTML='';return}
  el.innerHTML=`<h2>他の端末で続ける</h2><div class="card soft"><p class="sm" style="margin:0 0 8px">この同期コードを別の端末に入れると、進み具合が引き継がれる。<b>人に見せないこと。</b></p>
  <div style="font-family:ui-monospace,monospace;font-size:15px;word-break:break-all;margin-bottom:12px" id="mycode">${esc(sid)}</div>
  <div class="row"><input id="codein" aria-label="別の端末の同期コード" placeholder="別の端末のコードを入力" style="flex:1;min-height:44px;font:inherit;font-size:16px;border:1px solid var(--line);border-radius:12px;padding:8px 12px;background:var(--bg);color:var(--ink)"><button id="usecode">読み込む</button></div><div class="sm mut" id="codemsg" style="margin-top:8px"></div></div>`;
}
$('#synccard').addEventListener('click',async e=>{
  if(!e.target.closest('#usecode'))return;
  const c=$('#codein').value.trim().toLowerCase(),msg=$('#codemsg');
  if(!/^[a-z0-9]{16,40}$/.test(c)){msg.textContent='コードの形式が違う。';return}
  try{sid=c;localStorage.setItem(SIDKEY,sid);await pull();msg.textContent='引き継いだ。'}
  catch(err){msg.textContent='読み込めなかった。'}
});
(async()=>{
  try{
    const c=await (await fetch('/api/config')).json();
    aiOn=!!c.ai;
    if(!c.sync){setSync('この端末に保存中');return}
    if(!sid){sid=newId();try{localStorage.setItem(SIDKEY,sid)}catch(e){}}
    await pull();
    setSync('クラウドに保存中');
  }catch(e){setSync('この端末に保存中')}
  finally{maybeOnb()}
})();
if('serviceWorker' in navigator){addEventListener('load',()=>navigator.serviceWorker.register('/sw.js').catch(()=>{}))}
