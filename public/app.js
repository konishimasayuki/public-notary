/* 行政書士 1年合格ナビ — 画面とロジック（データは data*.js） */
const KEY='gyosei-navi-v1',SIDKEY='gyosei-sync-id';
const fmt=d=>d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
const today=()=>fmt(new Date());
const addDays=(s,n)=>{const[y,m,d]=s.split('-').map(Number);return fmt(new Date(y,m-1,d+n))};
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const $=s=>document.querySelector(s);
const INT=[0,1,3,7,14,30,60];
const shuffle=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
const len=s=>[...s.replace(/\s/g,'')].length;
const IC={home:'<path d="M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6h-6v6H4a1 1 0 0 1-1-1z"/>',
learn:'<path d="M12 6.5C10.3 5 7.8 4.5 4 4.6v13.8c3.8-.1 6.3.4 8 1.9 1.7-1.5 4.2-2 8-1.9V4.6c-3.8-.1-6.3.4-8 1.9z"/><path d="M12 6.5v13.8"/>',
quiz:'<circle cx="8" cy="12" r="4.3"/><path d="m14.5 7.7 6 8.6m0-8.6-6 8.6"/>',
cards:'<rect x="3" y="7" width="13" height="13" rx="2.5"/><path d="M8 4h10.5A2.5 2.5 0 0 1 21 6.5V17"/>',
write:'<path d="M4 20h4L19.5 8.5a2.1 2.1 0 0 0-3-3L5 17z"/><path d="m14.5 7.5 3 3"/>'};
const svg=k=>`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${IC[k]}</svg>`;
document.querySelectorAll('#tabs a').forEach(a=>a.insertAdjacentHTML('afterbegin',svg(a.getAttribute('href').slice(1))));

/* ========= 状態 ========= */
let S={it:{},mins:{},cnt:{},ok:{},goal:30,gt:0};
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
const ALLITEMS=()=>[...Q,...CL,...N];

/* ========= ホーム ========= */
function curPhase(){const d=new Date(),v=d.getFullYear()*12+d.getMonth()+1;
  let i=PH.findIndex(p=>v>=p.f[0]*12+p.f[1]&&v<=p.t[0]*12+p.t[1]);
  if(i<0)i=v<PH[0].f[0]*12+PH[0].f[1]?0:PH.length-1;return i}
function streak(){let n=0,d=today();if(!(S.cnt[d]||S.mins[d]))d=addDays(d,-1);
  while(S.cnt[d]||S.mins[d]){n++;d=addDays(d,-1)}return n}
function renderHome(){
  const days=Math.max(0,Math.ceil((EXAM-new Date(new Date().toDateString()))/864e5));
  $('#days').textContent=days;
  const pi=curPhase(),p=PH[pi];
  $('#phase').innerHTML=`<div class="mut sm">いまの時期</div><h3 style="font-size:22px;margin:2px 0 6px">${esc(p.n)}：${esc(p.focus)}</h3>
  <ul style="margin:6px 0 4px;padding-left:1.2em">${p.tk.map(t=>`<li>${esc(t)}</li>`).join('')}</ul>`;
  /* 今日の目標 */
  const done=S.cnt[today()]||0,goal=S.goal||30;
  $('#goalcard').innerHTML=`<div class="row" style="justify-content:space-between"><h3>今日の目標</h3>
    <div class="row" style="gap:6px"><button class="gbtn" data-g="-5" aria-label="目標を5問減らす">−</button><b style="min-width:3.2em;text-align:center">${goal}問</b><button class="gbtn" data-g="5" aria-label="目標を5問増やす">＋</button></div></div>
    <div class="goalnum"><b>${done}</b><span>/ ${goal}問</span><em>${done>=goal?'達成！':'あと'+(goal-done)+'問'}</em></div>
    <div class="bar" style="margin-bottom:12px"><i style="width:${Math.min(100,done/goal*100)}%"></i></div>
    <button class="btn" id="goauto" style="width:100%;min-height:52px;font-size:17px">おまかせ出題で始める</button>`;
  const dq=Q.filter(q=>isDue(q[0])).length,dc=[...CL,...N].filter(x=>isDue(x[0])).length;
  $('#quick').innerHTML=[['quiz','一問一答',`○× ${Q.length}問`,dq],['cards','暗記カード',`空欄・数値 ${CL.length+N.length}枚`,dc],['write','記述式',`40字 ${W.length}問`,0],['learn','入門講義',`全${L.length}講`,0]]
    .map(([k,t,sub,d])=>`<a href="#${k}"><span class="ic">${svg(k)}</span><span class="tx"><b>${t}</b><small>${sub}</small></span>${d?`<span class="badge">復習 ${d}</span>`:''}</a>`).join('');
  const due=ALLITEMS().filter(x=>isDue(x[0])).length;
  $('#stats').innerHTML=`<div><b>${done}</b><span class="sm mut">今日解いた数</span></div><div><b>${due}</b><span class="sm mut">復習待ち</span></div><div><b>${streak()}</b><span class="sm mut">連続日数</span></div>`;
  /* 週間 */
  const ds=[...Array(7)].map((_,i)=>addDays(today(),i-6)),mx=Math.max(10,...ds.map(d=>S.cnt[d]||0));
  const tot=ds.reduce((a,d)=>a+(S.cnt[d]||0),0),okd=ds.filter(d=>S.ok[d]!==undefined),n2=okd.reduce((a,d)=>a+(S.cnt[d]||0),0),k2=okd.reduce((a,d)=>a+S.ok[d],0);
  $('#weekcard').innerHTML=`<div class="row" style="justify-content:space-between"><h3>この1週間</h3><span class="sm mut">${tot}問${n2?'・正答率 '+Math.round(k2/n2*100)+'%':''}</span></div>
  <div class="wk">${ds.map((d,i)=>{const v=S.cnt[d]||0,o=S.ok[d]||0,h=Math.round(v/mx*80),[y,m,dd]=d.split('-').map(Number);
    return `<div class="${i===6?'today':''}"><span>${v||''}</span><div class="col" style="height:${Math.max(4,h)}px"><i style="height:${v?Math.round(o/v*100):0}%"></i></div><span>${'日月火水木金土'[new Date(y,m-1,dd).getDay()]}</span></div>`}).join('')}</div>
  <div class="sm mut" style="margin-top:8px">棒の濃い部分が正解した分。</div>`;
  const tm=Object.values(S.mins).reduce((a,b)=>a+b,0),h=tm/60;
  $('#hrs').textContent=`${h.toFixed(1)} / ${GOAL_H}時間（今日 ${S.mins[today()]||0}分）`;
  $('#hbar').style.width=Math.min(100,h/GOAL_H*100)+'%';
  /* 内訳 */
  const all=ALLITEMS(),c=counts(all);
  $('#overall').innerHTML=`${stk(c)}${legend(c)}<div class="sm mut" style="margin-top:10px">収録：○×${Q.length}問・空欄補充${CL.length}問・数値カード${N.length}枚・記述式${W.length}問</div>`;
  $('#subj').innerHTML=Object.keys(SUB).map(k=>{
    const items=all.filter(x=>x[1]===k),cc=counts(items),qs=Q.filter(q=>q[1]===k);let r=0,w=0;
    qs.forEach(q=>{const it=S.it[q[0]];if(it){r+=it.r;w+=it.w}});
    const acc=r+w?Math.round(r/(r+w)*100)+'%':'未着手';
    return `<div class="srow"><div class="row"><b>${SUB[k]} <span class="mut sm">${PTS[k]}点</span></b><span class="sm mut">${items.length}問・正答率 ${acc}</span></div>${stk(cc)}</div>`}).join('');
  $('#road').innerHTML=PH.map((p,i)=>`<div class="step${i===pi?' now':''}"><div class="m">${p.f[1]}月${p.f[1]===p.t[1]&&p.f[0]===p.t[0]?'':'〜'+p.t[1]+'月'}<br><span class="mut sm">月${p.h}h</span></div><div><b>${esc(p.n)}</b><div class="sm">${esc(p.focus)}</div></div></div>`).join('');
  renderSyncCard();
}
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

/* ========= 講義 ========= */
$('#lessons').innerHTML=L.map((l,i)=>`<details class="card lesson"${i===0?' open':''}><summary>${i+1}. ${esc(l[0])}</summary>${l[1]}</details>`).join('');

/* ========= 一問一答 ========= */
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
function startQuiz(list,again){sess={list,i:0,ok:0,ng:0,ans:null,again};$('#qmenu').hidden=true;$('#qplay').hidden=false;renderQ()}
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
  const b=e.target.closest('[data-m]');if(!b)return;const m=b.dataset.m,P=qpool();
  const mk=m==='auto'?()=>buildAuto(qpool(),20):m==='due'?()=>shuffle(qpool().filter(q=>isDue(q[0]))):m==='new'?()=>shuffle(qpool().filter(q=>!S.it[q[0]])).slice(0,10):m==='weak'?()=>shuffle(qpool().filter(q=>['redo','unsure'].includes(status(q[0])))).slice(0,20):()=>shuffle(qpool()).slice(0,10);
  const l=mk();if(l.length)startQuiz(l,m==='due'?null:mk);
});
function renderQ(){
  const el=$('#qplay');
  if(sess.i>=sess.list.length){
    el.innerHTML=`<h2>おつかれさま</h2><div class="stats"><div><b>${sess.list.length}</b><span class="sm mut">解いた</span></div><div><b style="color:var(--ok)">${sess.ok}</b><span class="sm mut">正解</span></div><div><b style="color:var(--ng)">${sess.ng}</b><span class="sm mut">不正解</span></div></div>
    <p class="mut">間違えた問題は明日の「今日の復習」に出てくる。</p>
    <div class="row">${sess.again?'<button class="btn" id="qagain">もう1セット</button>':''}<button id="qback">メニューに戻る</button></div>`;return}
  const q=sess.list[sess.i];
  el.innerHTML=`<div class="sess" style="margin-top:18px"><span class="sm mut">${sess.i+1} / ${sess.list.length}</span><div class="bar"><i style="width:${sess.i/sess.list.length*100}%"></i></div></div>
  <div class="card qcard"><div class="sm mut">${SUB[q[1]]}・${esc(q[2])}</div><p class="q">${esc(q[3])}</p></div>
  <div class="ox"><button data-a="1" aria-label="正しい">○</button><button data-a="0" aria-label="誤り">×</button></div><div id="qres"></div>
  <div class="row" style="margin-top:16px"><button id="qback">中断する</button></div>`;
}
$('#qplay').addEventListener('click',async e=>{
  if(e.target.closest('#qback')){sess=null;$('#qplay').hidden=true;$('#qmenu').hidden=false;renderQMenu();renderHome();return}
  if(e.target.closest('#qagain')){const l=sess.again();if(l.length)startQuiz(l,sess.again);return}
  const a=e.target.closest('[data-a]'),q=sess&&sess.list[sess.i];
  if(a&&sess.ans===null){const ok=+a.dataset.a===q[4];sess.ans=ok;ok?sess.ok++:sess.ng++;grade(q[0],ok);
    document.querySelectorAll('.ox button').forEach(b=>{b.disabled=true;if(+b.dataset.a===q[4])b.style.borderColor='var(--ok)'});
    $('#qres').innerHTML=`<div class="card soft expl"><div class="verdict ${ok?'v-ok':'v-ng'}">${ok?'正解':'不正解'}　答えは${q[4]?'○':'×'}</div><p style="margin:4px 0">${esc(q[5])}</p><span class="ref">${esc(q[6])}</span></div>
    <div class="row" style="margin-top:14px"><button class="btn" id="qnext">次へ</button>${aiOn?'<button id="qai">AIにくわしく聞く</button>':''}</div><div id="qaiout"></div>`;
    $('#qnext').focus();return}
  if(e.target.closest('#qnext')){sess.i++;sess.ans=null;renderQ();return}
  if(e.target.closest('#qai')){const out=$('#qaiout'),btn=$('#qai');btn.disabled=true;out.className='ai';out.textContent='考え中…';
    try{out.textContent=await ai('explain',{q:q[3],a:q[4]?'○':'×',n:q[5],r:q[6]})}catch(err){out.textContent=err.message}
    btn.disabled=false}
});

/* ========= 暗記（空欄補充・数値カード） ========= */
let ctype='cloze',csess=null;
const CI=()=>ctype==='cloze'?CL:N;
const nBlank=t=>(t.match(/\{\{/g)||[]).length;
function renderCMenu(){
  $('#ctypes').innerHTML=[['cloze','空欄補充'],['num','数値カード']].map(([k,v])=>`<button data-t="${k}" aria-pressed="${ctype===k}">${v}</button>`).join('');
  $('#chelp').textContent=ctype==='cloze'?'条文の要点の空欄をタップして答えを確認。思い出せたかを自分で判定する。':'行政書士試験で狙われやすい期間・割合・数字。同じく間隔反復で出し直す。';
  const P=CI(),due=P.filter(x=>isDue(x[0])),fresh=P.filter(x=>!S.it[x[0]]),weak=P.filter(x=>['redo','unsure'].includes(status(x[0])));
  const M=[['due','今日の復習',due.length],['new','新しいカード',Math.min(10,fresh.length)],['weak','要復習・不安あり',Math.min(20,weak.length)],['all','全部まとめて（20枚）',Math.min(20,P.length)]];
  $('#cmodes').innerHTML=M.map(m=>`<button class="card" style="display:block;width:100%;text-align:left" data-c="${m[0]}" ${m[2]?'':'disabled'}><div class="row" style="justify-content:space-between"><b style="font-size:17px">${m[1]}</b><b style="color:var(--acc);font-size:20px">${m[2]}枚</b></div></button>`).join('');
  $('#clist').innerHTML=ctype==='cloze'
    ?CL.map(c=>`<div class="card soft"><div class="sm mut">${SUB[c[1]]}・${esc(c[2])}</div><div>${esc(c[3]).replace(/\{\{(.+?)\}\}/g,'<mark>$1</mark>')}</div><div class="sm mut" style="margin-top:4px">${esc(c[4])}</div></div>`).join('')
    :N.map(n=>`<div class="card soft"><div class="sm mut">${SUB[n[1]]}</div><b>${esc(n[2])}</b><div style="color:var(--acc);font-weight:700;white-space:pre-line">${esc(n[3])}</div></div>`).join('');
}
$('#ctypes').addEventListener('click',e=>{const b=e.target.closest('[data-t]');if(b){ctype=b.dataset.t;renderCMenu()}});
$('#cmodes').addEventListener('click',e=>{const b=e.target.closest('[data-c]');if(!b)return;const m=b.dataset.c,P=CI();
  const list=m==='due'?shuffle(P.filter(x=>isDue(x[0]))):m==='new'?P.filter(x=>!S.it[x[0]]).slice(0,10):m==='weak'?shuffle(P.filter(x=>['redo','unsure'].includes(status(x[0])))).slice(0,20):shuffle(P).slice(0,20);
  csess={type:ctype,list,i:0,open:false,rev:null};$('#cmenu').hidden=true;$('#cplay').hidden=false;renderC()});
function renderC(){const el=$('#cplay');
  if(csess.i>=csess.list.length){el.innerHTML=`<h2>おつかれさま</h2><p class="mut">「まだ」にしたカードは明日また出てくる。</p><button class="btn" id="cback">メニューに戻る</button>`;return}
  const n=csess.list[csess.i],head=`<div class="sess" style="margin-top:18px"><span class="sm mut">${csess.i+1} / ${csess.list.length}</span><div class="bar"><i style="width:${csess.i/csess.list.length*100}%"></i></div></div>`;
  const back=`<div class="row" style="margin-top:16px"><button id="cback">中断する</button></div>`;
  const rate=`<div class="ox" style="margin-top:12px"><button data-k="0" style="font-size:18px">まだ</button><button data-k="1" class="btn" style="font-size:18px">覚えた</button></div>`;
  if(csess.type==='cloze'){
    if(!csess.rev)csess.rev=Array(nBlank(n[3])).fill(false);
    let k=0;const body=esc(n[3]).replace(/\{\{(.+?)\}\}/g,(m,a)=>{const j=k++,on=csess.rev[j];return `<button class="blank${on?' on':''}" data-b="${j}" aria-label="${on?'答え':'空欄'}">${on?a:'＿'.repeat(Math.min(6,Math.max(2,[...a].length)))}</button>`});
    const all=csess.rev.every(Boolean);
    el.innerHTML=`${head}<div class="card"><div class="sm mut">${SUB[n[1]]}・${esc(n[2])}</div><div class="cloze">${body}</div>${all?`<span class="ref">${esc(n[4])}</span>`:''}</div>${all?rate:'<button class="btn" id="creveal" style="width:100%;min-height:56px;font-size:17px">全部見る</button>'}${back}`;
  }else{
    el.innerHTML=`${head}<div class="card flip"><div class="sm mut">${SUB[n[1]]}</div><div>${esc(n[2])}</div>${csess.open?`<div class="back">${esc(n[3])}</div>`:''}</div>${csess.open?rate:'<button class="btn" id="copen" style="width:100%;min-height:64px;font-size:18px">答えを見る</button>'}${back}`;
  }
}
$('#cplay').addEventListener('click',e=>{
  if(e.target.closest('#cback')){csess=null;$('#cplay').hidden=true;$('#cmenu').hidden=false;renderCMenu();renderHome();return}
  if(e.target.closest('#copen')){csess.open=true;renderC();return}
  if(e.target.closest('#creveal')){csess.rev=csess.rev.map(()=>true);renderC();return}
  const b=e.target.closest('[data-b]');if(b){const j=+b.dataset.b;csess.rev[j]=!csess.rev[j];renderC();return}
  const k=e.target.closest('[data-k]');if(k){grade(csess.list[csess.i][0],k.dataset.k==='1');csess.i++;csess.open=false;csess.rev=null;renderC()}
});

/* ========= 記述式 ========= */
function renderWMenu(){$('#wlist').innerHTML=W.map(w=>{const it=S.it[w[0]];return `<button class="card" style="display:block;width:100%;text-align:left" data-w="${w[0]}"><div class="row" style="justify-content:space-between"><span class="sm mut">${SUB[w[1]]}</span><span class="sm mut">${it?'練習 '+(it.r+it.w)+'回':'未練習'}</span></div><div style="margin-top:4px">${esc(w[2])}</div></button>`}).join('')}
$('#wlist').addEventListener('click',e=>{const b=e.target.closest('[data-w]');if(!b)return;const w=W.find(x=>x[0]===b.dataset.w);
  $('#wmenu').hidden=true;$('#wplay').hidden=false;
  $('#wplay').innerHTML=`<div class="card qcard"><div class="sm mut">${SUB[w[1]]}・記述式</div><p class="q">${esc(w[2])}</p></div>
  <label for="wans" class="sm mut">あなたの答え（<span id="wlen">0</span>字／目安40字・45字以内）</label>
  <textarea id="wans" placeholder="ここに書く"></textarea>
  <div class="row" style="margin-top:12px"><button class="btn" id="wgo">採点する</button><button id="wback">一覧に戻る</button></div><div id="wres"></div>`;
  $('#wplay').dataset.id=w[0];$('#wans').focus()});
$('#wplay').addEventListener('input',e=>{if(e.target.id==='wans'){const n=len(e.target.value);$('#wlen').textContent=n;$('#wlen').style.color=n>45?'var(--ng)':''}});
$('#wplay').addEventListener('click',async e=>{
  if(e.target.closest('#wback')){$('#wplay').hidden=true;$('#wmenu').hidden=false;renderWMenu();return}
  if(e.target.closest('#wgo')){
    const w=W.find(x=>x[0]===$('#wplay').dataset.id),ans=$('#wans').value.trim();if(!ans){$('#wans').focus();return}
    const hit=w[4].map(alts=>alts.some(a=>ans.includes(a)));const rate=hit.filter(Boolean).length/hit.length;
    grade(w[0],rate>=0.75&&len(ans)<=45);
    $('#wres').innerHTML=`<h3 style="margin-top:20px">キーワードチェック</h3><div>${w[4].map((alts,i)=>`<span class="kw ${hit[i]?'y':'n'}">${hit[i]?'✓':'✗'} ${esc(alts[0])}</span>`).join('')}</div>
    <h3 style="margin-top:16px">模範解答（${len(w[3])}字）</h3><p style="margin:4px 0">${esc(w[3])}</p>
    ${aiOn?'<div class="row" style="margin-top:12px"><button id="wai">AIに20点満点で採点してもらう</button></div>':''}<div id="waiout"></div>`;
    $('#wres').dataset.ans=ans;return}
  if(e.target.closest('#wai')){
    const w=W.find(x=>x[0]===$('#wplay').dataset.id),ans=$('#wres').dataset.ans,out=$('#waiout'),btn=$('#wai');
    btn.disabled=true;out.className='ai';out.textContent='採点中…';
    try{out.textContent=await ai('grade',{q:w[2],m:w[3],a:ans})}catch(err){out.textContent=err.message}
    btn.disabled=false}
});

/* ========= ルーティング ========= */
const VIEWS=['home','learn','quiz','cards','write'];
function route(){let v=location.hash.slice(1);if(!VIEWS.includes(v))v='home';
  document.body.dataset.view=v;
  VIEWS.forEach(x=>$('#v-'+x).classList.toggle('on',x===v));
  document.querySelectorAll('#tabs a').forEach(a=>a.toggleAttribute('aria-current',a.getAttribute('href')==='#'+v));
  if(v==='home')renderHome();if(v==='quiz'&&!sess)renderQMenu();if(v==='cards'&&!csess)renderCMenu();if(v==='write')renderWMenu();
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
})();
if('serviceWorker' in navigator){addEventListener('load',()=>navigator.serviceWorker.register('/sw.js').catch(()=>{}))}

/* ========= デザイン切り替え ========= */
const SKINS={
  smart:{n:'スマート',d:'白×青のカード型。問題集アプリの定番スタイルで、いちばん見やすい',tc:'#ffffff',pv:['#f3f5f9','linear-gradient(135deg,#1d4ed8,#60a5fa)','#fff','#fff','transparent','#2563eb','#2563eb','#fff','"Zen Kaku Gothic New"','10px']},
  pop:{n:'ポップ',d:'ゲーム感覚。立体ボタンと連続記録で、毎日続けたくなる',tc:'#58cc02',pv:['#ffffff','#58cc02','#fff','#fff','#e5e5e5','#58cc02','#58cc02','#fff','"M PLUS Rounded 1c"','12px']},
  night:{n:'ナイト',d:'黒×グラデーション。夜の勉強でも目が疲れにくい',tc:'#0a0c11',pv:['#0a0c11','#131720','#a99cff','#131720','#222838','linear-gradient(90deg,#8b7bff,#2dd4bf)','linear-gradient(135deg,#8b7bff,#2dd4bf)','#fff','Outfit','10px']},
  note:{n:'ノート',d:'方眼ノートと赤シート。紙の問題集で勉強している雰囲気',tc:'#1e3a66',pv:['#f4eee1','#1e3a66','#fdf8ec','#fffdf6','#e0d5bf','#c0392b','#1e3a66','#fdf8ec','"Shippori Mincho"','3px']},
  mono:{n:'ミニマル',d:'白黒と大きな数字だけ。装飾を削って集中する',tc:'#ffffff',pv:['#ffffff','#ffffff','#0f0f10','#fff','#ebebeb','#0e9f8e','#0f0f10','#fff','Outfit','999px']}
};
function applySkin(k){if(!SKINS[k])k='smart';document.documentElement.dataset.skin=k;
  try{localStorage.setItem('gyosei-skin',k)}catch(e){}
  const m=document.querySelector('meta[name=theme-color]');if(m)m.content=SKINS[k].tc}
applySkin(document.documentElement.dataset.skin);
function renderSkins(){const cur=document.documentElement.dataset.skin;
  $('#skinlist').innerHTML=Object.entries(SKINS).map(([k,o])=>{const[pg,hd,hi,cd,cb,br,bt,bi,ff,rd]=o.pv;
    return `<button class="skinopt" data-skinset="${k}" aria-pressed="${cur===k}"><span class="pv" style="background:${pg};font-family:${ff}" aria-hidden="true">
      <span class="pvh" style="background:${hd};color:${hi};border-radius:${rd==='999px'?'7px':rd}">337<small>日</small></span>
      <span class="pvc" style="background:${cd};border:1px solid ${cb};border-radius:${rd==='999px'?'7px':rd}"><i style="background:${br};width:70%"></i><i style="background:${cb==='transparent'?'#e3e7ef':cb};width:45%"></i></span>
      <span class="pvb" style="background:${bt};color:${bi};border-radius:${rd}">はじめる</span></span>
      <span><b>${o.n}</b><small>${o.d}</small></span><span class="chk" aria-hidden="true">✓</span></button>`}).join('')}
$('#skinbtn').addEventListener('click',()=>{renderSkins();$('#skinsheet').showModal()});
$('#skinsheet').addEventListener('click',e=>{
  const b=e.target.closest('[data-skinset]');if(b){applySkin(b.dataset.skinset);renderSkins();return}
  if(e.target.id==='skinsheet'||e.target.closest('#skinclose'))$('#skinsheet').close()});
