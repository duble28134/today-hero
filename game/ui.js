/* 화면 위의 창, 퀘스트, 가방, 보상, 설정, 소리 */
const $=id=>document.getElementById(id),wait=ms=>new Promise(r=>setTimeout(r,ms));
const IMG=ASSETS.img,NATIVE=window.HeroApp||null;
const ico=(k,s=32)=>`<i class="ico" style="width:${s}px;height:${s}px;background-image:url('${IMG[k]}')"></i>`;
const esc=t=>String(t).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const heroFace=()=>`f_${S.hero}_${S.outfit}`;
/* 받침에 따라 조사 고르기: josa('하루','이','가') */
const josa=(w,a,b)=>{const c=w.charCodeAt(w.length-1)-0xac00;return w+(c>=0&&c<11172&&c%28?a:b)};
const Snd={ctx:null,buf:{},cur:null,want:null,
  init(){
    if(this.ctx){if(this.ctx.state!=='running')this.ctx.resume().catch(()=>{});return}
    try{this.ctx=new(window.AudioContext||window.webkitAudioContext)()}catch(e){return}
    this.ctx.resume().catch(()=>{});
    for(const k in ASSETS.snd){const b=Uint8Array.from(atob(ASSETS.snd[k].split(',').pop()),c=>c.charCodeAt(0)).buffer;
      this.ctx.decodeAudioData(b,d=>{this.buf[k]=d;if(k===this.want)this.music(k)},()=>{})}
  },
  play(k,v=.45){if(!S.snd||!this.buf[k])return;const s=this.ctx.createBufferSource(),g=this.ctx.createGain();s.buffer=this.buf[k];g.gain.value=v;s.connect(g).connect(this.ctx.destination);s.start()},
  music(k){this.want=k;if(this.cur){if(this.cur.k===k&&S.snd)return;try{this.cur.s.stop()}catch(e){}this.cur=null}
    if(!S.snd||!k||!this.buf[k])return;const s=this.ctx.createBufferSource(),g=this.ctx.createGain();s.buffer=this.buf[k];s.loop=true;g.gain.value=.2;s.connect(g).connect(this.ctx.destination);s.start();this.cur={k,s}}
};
document.addEventListener('pointerdown',()=>Snd.init(),true);

/* 창 하나를 열고, 눌린 버튼의 data-v 값을 돌려줍니다. */
const UI={busy:0,
  open(html,{x=false,low=false,setup,at}={}){
    this.busy++;if(this.done)this.done(null);
    return new Promise(res=>{
      const u=$('ui');u.hidden=false;u.className=at?'bubble':low?'low':'';
      u.innerHTML=`<div class="win" role="dialog">${x?'<button class="x" data-v="" aria-label="닫기">X</button>':''}<div>${html}</div></div>`;
      const fin=v=>{if(this.done!==fin)return;this.done=null;u.hidden=true;u.innerHTML='';this.busy--;res(v)},t0=performance.now();
      this.done=fin;this.canClose=x;
      if(at){const w=u.firstElementChild,f=()=>{if(this.done!==fin)return;placeBubble(w,at);requestAnimationFrame(f)};f()}
      u.onclick=e=>{const b=e.target.closest('[data-v]');if(performance.now()-t0<200)return;if(b&&!b.disabled){Snd.play('tap',.3);fin(b.dataset.v||null)}};
      setup&&setup(u,fin);
    });
  },
  async say(face,name,lines,btns){
    for(let i=0;i<lines.length;i++){
      const last=i===lines.length-1&&btns,at=speaker(face);Snd.play('talk',.25);
      const v=await this.open(`<div class="talk"${last?'':' data-v="1"'}><div class="pf" style="background-image:url('${IMG[face]}')"></div><div><b>${esc(name)}</b><p>${lines[i]}</p></div></div>${last?`<div class="btns two">${btns.map(([v,t,c])=>`<button class="btn ${c||''}" data-v="${v}">${t}</button>`).join('')}</div>`:ico('arrow',26).replace('class="ico"','class="ico next"')}`,
        {low:true,at,setup:(u,fin)=>{const t0=performance.now();if(!last)u.addEventListener('click',()=>performance.now()-t0>200&&fin('1'))}});
      if(last)return v;
    }
  },
  prize:(icon,title,text,btn='좋아요!')=>UI.open(`<div class="center"><div class="prize">${ico(icon,118)}</div><div class="big">${title}</div><p>${text}</p><div class="btns"><button class="btn" data-v="1">${btn}</button></div></div>`)
};
/* 말하는 사람을 찾아 그 옆에 말풍선을 붙입니다. */
function speaker(face){const w=G.scene,k=face.slice(2);if(!w||!w.live)return null;return w.npcs.find(n=>n.id===k)||(k==='kongi'&&G.map==='silly'&&MODES.silly.bot)||(k==='frogking'&&G.map==='pond'&&MODES.pond.k)||null}
function placeBubble(el,n){
  const c=G.scene.cameras.main,v=c.worldView,z=c.zoom/G.scene.dpr,W=innerWidth,H=innerHeight,w=el.offsetWidth,h=el.offsetHeight,x=(n.x-v.x)*z,top=(n.y-(n.w||88)-v.y)*z,bot=(n.y+12-v.y)*z;
  let y=top-h-20,up=false;if(y<8){up=true;y=bot+20;if(y+h>H-8){up=top<H/2;y=up?H-h-8:8}}
  const l=Math.max(10,Math.min(W-w-10,x-w/2));y=Math.max(8,Math.min(H-h-8,y));el.style.left=l+'px';el.style.top=y+'px';el.style.setProperty('--t',Math.max(30,Math.min(w-30,x-l))+'px');el.classList.toggle('up',up);
}
let toastT;function toast(t,ms=2200){const e=$('toast');e.textContent=t;e.classList.add('on');clearTimeout(toastT);toastT=setTimeout(()=>e.classList.remove('on'),ms)}
let savedT;function autosave(show){if(!USER||!S.pin)return;if(G.scene&&G.scene.live)G.scene.savePos();const ok=save();if(!ok){toast('저장 공간이 부족해서 저장하지 못했어요.');return}
  if(show){$('saved').classList.add('on');clearTimeout(savedT);savedT=setTimeout(()=>$('saved').classList.remove('on'),1400)}}

/* 부모님 비밀번호 */
let pinBad=0,pinLock=0;
function pinPad(title,text,check){
  let v='';
  return UI.open(`<h2>${ico('lock',36)}${title}</h2><p>${text}</p><div class="dots"><i></i><i></i><i></i><i></i></div><p class="center warn" id="pinmsg" style="min-height:27px;margin:0"></p><div class="pad">${[1,2,3,4,5,6,7,8,9,'','0','지움'].map(n=>n===''?'<span></span>':`<button class="btn plain" data-n="${n}">${n}</button>`).join('')}</div>`,
  {x:true,setup(u,fin){
    const dots=u.querySelectorAll('.dots i'),msg=$('pinmsg'),left=()=>Math.ceil((pinLock-Date.now())/1000);
    const press=n=>{
      if(left()>0){msg.textContent=`${left()}초 뒤에 다시 해 주세요.`;return}
      Snd.play('tap',.25);msg.textContent='';
      v=n==='지움'?v.slice(0,-1):(v+n).slice(0,4);dots.forEach((d,i)=>d.classList.toggle('on',i<v.length));
      if(v.length===4){const r=check(v);if(r===true){pinBad=0;setTimeout(()=>fin('ok'),150)}
        else{Snd.play('no');v='';setTimeout(()=>dots.forEach(d=>d.classList.remove('on')),200);msg.textContent=r}}
    };
    u.querySelectorAll('[data-n]').forEach(b=>b.addEventListener('click',()=>press(b.dataset.n)));
  }});
}
const askParent=(text,pin=S.pin)=>pinPad('부모님 확인',text,v=>{
  if(hash(v)===pin)return true;
  if(++pinBad>=3){pinBad=0;pinLock=Date.now()+30000;return'3번 틀렸어요. 30초 기다려 주세요.'}
  return`비밀번호가 달라요. (${pinBad}/3)`;
}).then(v=>v==='ok');
async function newPin(){
  for(;;){let a='';
    if(await pinPad('부모님 비밀번호 정하기','부모님이 숫자 4개를 정해 주세요. 쿠폰을 쓰거나 교환표를 바꿀 때 써요. 아이에게는 비밀이에요!',v=>(a=v,true))!=='ok')return'';
    if(await pinPad('한 번 더 눌러 주세요','방금 정한 숫자 4개를 다시 눌러 주세요.',v=>v===a||'아까와 달라요. 다시 눌러 주세요.')==='ok')return hash(a);
  }
}

/* 문제 내기: 맞으면 true, 틀리면 false, 닫으면 null. 틀려도 정답은 알려 주지 않습니다. */
let missRow=0;
async function ask(title,{x=false,low=false,subj,tier}={}){
  const k=makeQuestion({subj,tier});let r=null,used=false;const long=Math.max(...k.opts.map(o=>o.replace(/[{}]/g,'').length));
  await UI.open(`<h2>${ico('spark',34)}${title}<span class="sub">${SUBJECTS[k.sub]}</span></h2><div class="qbox"><div class="q ${k.q.length>30?'long':''}"><div>${fmt(k.q)}</div></div><button class="hint" id="hbtn" aria-label="힌트 보기, 금화 ${HINT_COST}개">${ico('bulb',36)}<b>힌트</b><span>${ico('coin0',18)}${HINT_COST}</span></button></div><p id="htxt" hidden></p><div class="btns two">${k.opts.map(o=>`<button class="btn plain opt ${long>12?'xl':long>7?'lo':''}" data-o="${esc(o)}"><span>${fmt(o)}</span></button>`).join('')}</div><p class="center big" id="fb"></p>`,
  {x,low,setup(u,fin){
    const h=$('hbtn');if(S.gold<HINT_COST){h.disabled=true;h.querySelector('b').textContent='금화 부족'}
    h.addEventListener('click',()=>{if(used||r!==null||S.gold<HINT_COST)return;used=true;S.gold-=HINT_COST;save();hud();Snd.play('coin');h.disabled=true;h.querySelector('b').textContent='사용함';$('htxt').hidden=false;$('htxt').innerHTML=ico('bulb',24)+`<span>${fmt(k.hint)}</span>`});
    u.querySelectorAll('.opt').forEach(b=>b.addEventListener('click',()=>{
    if(r!==null)return;r=b.dataset.o===k.ans;S[r?'okN':'noN']=(S[r?'okN':'noN']||0)+1;if(r){S.stars++;missRow=0}else missRow++;save();hud();
    b.classList.add(r?'good':'bad');$('fb').textContent=r?'정답이에요! 별 +1':missRow>=3?'틀렸어요. 천천히 생각해 봐요!':'틀렸어요';Snd.play(r?'ok':'no');setTimeout(()=>fin('1'),r?800:missRow>=3?5000:1100)}))}});
  return r;
}

/* 상태 표시 */
function hud(){
  const n=needXp(S.lv);
  $('face').style.backgroundImage=`url("${IMG[heroFace()]}")`;
  $('lv').textContent=`${S.name||HEROES[S.hero].name} 레벨 ${S.lv}`;
  $('xpb').style.width=S.xp/n*100+'%';$('xpt').textContent=`경험치 ${S.xp}/${n}`;
  $('purse').innerHTML=ico('star',28)+S.stars+'&nbsp;'+ico('coin0',26)+S.gold;
  const wq=Object.keys(QUESTS).filter(i=>['go','ready'].includes(qs(i).st)).length,wc=S.coupons.filter(c=>!c.used).length;
  $('mMap').innerHTML=ico('map',36)+'지도<kbd>M</kbd>';
  $('mQuest').innerHTML=ico('scroll',36)+'퀘스트<kbd>Q</kbd>'+(wq?`<em>${wq}</em>`:'');
  $('mMon').innerHTML=ico(S.mons[0]?'m_'+S.mons[0].sid:'paw',36)+'친구들<kbd>F</kbd>';
  $('mMore').innerHTML=ico('menu',34)+'메뉴<kbd>Esc</kbd>'+(wc?`<em>${wc}</em>`:'');
  $('goal').innerHTML=ico('e_quest',28)+`<span>${goalText()}</span>`;
}
function goalText(){
  const a=qs('q1').st,b=qs('q2').st,m=G.map;
  if(!S.mons.length)return'촌장님과 이야기하기';
  if(m==='harbor')return qs('q3').st==='done'?`물고기 ${ZONES.harbor.need}종류 낚기 (${Object.keys(S.fish).length}/${ZONES.harbor.need})`:'바다 선장님과 이야기하기';if(m==='snow')return'위인전과 영어 퀘스트 하기';if(m==='field')return S.clear.field?'눈꽃 동산 친구 모두 만나기':`눈꽃 동산에서 이기기 (${S.fieldWins}/${ZONES.field.need})`;
  if(m==='egg')return'파수꾼이 잘 때 알을 가져와 부화장에 넣기';if(m==='silly')return'엉뚱 친구를 내 집으로 데려오기';if(m==='rival')return'물풍선으로 라이벌 이기기';
  if(a==='new')return'촌장님과 이야기하기';if(a==='go')return`문제 풀기 (${qs('q1').n}/${STUDY_COUNT})`;if(a==='ready')return'퀘스트 창에서 보상 받기';
  if(m==='forest'&&!S.clear.forest)return`숲에서 이기기 (${S.wins}/${ZONES.forest.need})`;
  if(b==='new')return m==='village'?'가고 싶은 문을 골라요!':'숲 끝의 스승님 만나기';
  if(b==='go'||b==='ready')return QUESTS.q2.task();
  if(!S.boss)return m==='pond'?'왕개구리와 겨루기!':'숲 너머 연못으로 가기';
  return'오늘의 퀘스트와 테마를 즐겨요';
}

/* 보상: award()가 먼저 저장하고, 여기서는 보여 주기만 합니다. */
async function showUps(ups){
  hud();
  for(const[lv,g]of ups){Snd.play('level');await UI.prize(g.icon,`레벨 ${lv}!`,`특별 보상: <b>${g.text}</b>`)}
}
async function clearZone(z){
  if(S.clear[z])return;S.clear[z]=true;const Z=ZONES[z],ups=award({gold:Z.gold,star:Z.star,xp:50});hud();Snd.play('fan');
  await UI.prize('cup',`${Z.name} 클리어!`,`<b>별 ${Z.star}개</b>와 금화 ${Z.gold}개를 받았어요!`);await showUps(ups);
}
/* 테마마다 하루 한 번 첫 승리 보상 */
async function dailyWin(z){S.daily=S.daily||{};if(S.daily[z]===today())return;S.daily[z]=today();const ups=award({gold:20,xp:20,star:3});hud();await UI.prize('coin0','오늘의 첫 성공!',`${ZONES[z].name} 참여 보상으로 별 3개와 금화 20개를 받았어요.`);await showUps(ups)}

/* 퀘스트 */
const NPC={chief:'촌장님',fisher:'낚시 할아버지',captain:'바다 선장님',lib:'사서 나리',eng:'영어 선생님 루시',shop:'달이',sol:'솔이',monk:'숲 스승님',nest:'알이',ref:'심판 두리',kongi:'장난꾸러기 콩이'};
const loot=q=>`<div class="loot"><span>경험치 ${q.xp}</span><span>${ico('coin0',24)}${q.gold}</span><span>${ico('star',26)}${q.star}</span></div>`;
async function offer(id){
  const q=QUESTS[id],s=qs(id);
  if(s.st==='go'||s.st==='ready')return continueQuest(id);
  if(!await UI.open(`<h2>${ico('scroll',38)}${q.title}</h2><p style="font-size:22px">${q.task()}</p>${loot(q)}<p style="margin-top:12px">${q.opens?'끝내면 다음 지역으로 가는 문이 열려요.':'하루에 한 번 할 수 있어요.'}<br>중간에 포기하면 경험치가 ${penalty()} 줄어요.</p><div class="btns two"><button class="btn plain" data-v="">나중에</button><button class="btn" data-v="1">할게요!</button></div>`))return;
  s.st='go';s.day=today();hud();save();
  if(q.kind==='study')return study(id);
  await UI.say('f_'+q.npc,NPC[q.npc],['좋아! 진짜로 하고 나서 퀘스트 창에서 <b>다 했어요</b>를 누르렴.']);
}
async function continueQuest(id){
  const q=QUESTS[id],s=qs(id);
  if(q.kind==='study'&&s.st==='go')return study(id);
  if(q.kind==='mission'&&!await UI.open(`<h2>${ico('scroll',38)}정말 다 했나요?</h2><p style="font-size:22px">${q.task()}</p><p>한 일은 부모님 메뉴에 기록돼요.</p><div class="btns two"><button class="btn plain" data-v="">아직이요</button><button class="btn" data-v="1">네, 다 했어요!</button></div>`))return;
  if(s.st==='done')return;
  S.log.unshift({d:today(),id,t:q.title,w:q.task(),star:q.star,miss:s.miss,kind:q.kind});S.log.length=Math.min(S.log.length,60);
  s.st='done';s.day=today();if(q.opens)S.open[q.opens]=true;const ups=award(q);hud();Snd.play('fan');
  await UI.prize('scroll','퀘스트 완료!',`<b>${q.title}</b><br>별 ${q.star}개와 금화 ${q.gold}개를 받았어요.`,'받기');
  await showUps(ups);if(q.opens){G.scene.openGates();toast(q.openText,3200)}
}
async function giveUp(id){
  const p=penalty(),after=Math.max(0,S.xp-p);
  if(!await UI.open(`<h2>${ico('e_dizzy',38)}정말 포기할까요?</h2><p><b>${QUESTS[id].title}</b> 퀘스트를 처음부터 다시 해야 해요.</p><p class="warn">경험치 ${S.xp} → ${after}</p><p>레벨은 내려가지 않아요.</p><div class="btns two"><button class="btn plain" data-v="1">포기하기</button><button class="btn" data-v="">계속할래요</button></div>`))return;
  S.xp=after;Object.assign(qs(id),{st:'new',n:0,miss:0});Snd.play('no');hud();save();toast('퀘스트를 포기했어요. 경험치가 줄었어요.');
}
async function study(id){
  const s=qs(id);
  while(s.n<STUDY_COUNT){
    const r=await ask(`문제 ${s.n+1} / ${STUDY_COUNT}`,{x:true,subj:QUESTS[id].subj});if(r===null){hud();return}
    r?s.n++:s.miss++;save();hud();
  }
  s.st='ready';save();
  await continueQuest(id);
}
async function questLog(){
  const line=id=>{const q=QUESTS[id],s=qs(id),t={new:['','아직 안 받음'],go:['go','하는 중'],ready:['go','보상 받기'],done:['ok','완료']}[s.st],on=s.st==='go'||s.st==='ready';
    return`<div class="quest"><span class="tag ${t[0]}">${t[1]}</span><b>${q.title}</b><div>${q.task()}${q.kind==='study'&&on?` (${s.n}/${STUDY_COUNT})`:''}</div>${s.st==='done'?'':loot(q)}${on?`<div class="btns two"><button class="btn plain" data-v="x${id}">포기하기</button><button class="btn" data-v="c${id}">${s.st==='go'&&q.kind==='study'?'이어서 풀기':'다 했어요!'}</button></div>`:s.st==='new'&&!q.main?`<div class="btns"><button class="btn" data-v="o${id}">받기</button></div>`:s.st==='new'?`<span class="dim">${NPC[q.npc]}께 받을 수 있어요.</span>`:''}</div>`};
  const v=await UI.open(`<h2>${ico('scroll',38)}퀘스트</h2><h3>오늘의 퀘스트</h3>${dailies().map(line).join('')}<h3>모험 퀘스트</h3>${line('q1')}${line('q2')}${line('q3')}`,{x:true});
  if(!v)return;const id=v.slice(1);
  if(v[0]==='x')await giveUp(id);else if(v[0]==='c')await continueQuest(id);else await offer(id);
}

/* 지도: 하고 싶은 테마 고르기 */
const THEMES={village:['o_home','해맞이 마을','퀘스트, 상점, 숨은 보물상자'],forest:['m_hwarong','모험의 숲','몬스터를 만나 문제를 풀고 친구 되기'],egg:['egg_rare','알 구출 섬','파수꾼 몰래 알을 가져와 부화시키기'],silly:['s_donut','엉뚱 목장','엉뚱 친구를 많이 데려오기'],rival:['balloon','라이벌 경기장','물풍선 1대1 대결'],harbor:['rod','물결 마을','낚시터에서 물고기 낚기'],snow:['o_snowman','눈꽃 마을','도서관과 영어 학교'],field:['m_orora','눈꽃 동산','더 강한 겨울 몬스터 만나기']};
async function mapWin(){
  const open=k=>k==='village'||(/^(snow|field)$/.test(k)?S.open.snow:S.open.forest);
  const v=await UI.open(`<h2>${ico('map',38)}어디로 갈까요?</h2>${S.open.forest?'':'<p class="warn">촌장님의 퀘스트를 끝내면 문이 열려요.</p>'}${S.open.forest&&!S.open.snow?'<p>눈꽃 마을은 물결 마을 선장님의 퀘스트를 끝내면 열려요.</p>':''}${Object.entries(THEMES).map(([k,[i,n,d]])=>`<button class="card" data-v="${k}" ${open(k)&&k!==G.map?'':'disabled'}>${ico(i,80)}<span><b>${n}${S.clear[k]?' (클리어)':''}</b><span class="dim">${k===G.map?'지금 여기 있어요':d}</span></span></button>`).join('')}`,{x:true});
  if(v)G.scene.travel(v);
}
async function moreWin(){
  const c=S.coupons.filter(c=>!c.used).length;
  const v=await UI.open(`<h2>메뉴</h2><div class="pick">${[['bag','bag','가방'],['gift','star',`별 교환${c?` (${c})`:''}`],['dex','paw','도감'],['set','gear','설정'],['par','lock','부모님']].map(([v,i,t])=>`<button data-v="${v}">${ico(i,72)}${t}</button>`).join('')}</div>`,{x:true});
  if(v==='bag')await shopOrBag(false);if(v==='gift')await gifts();if(v==='dex')await dexWin();if(v==='set')await settings();if(v==='par')await parentWin();
}

/* 몬스터 친구들 */
const typeTag=t=>`<span class="ty" style="background:${TYPES[t].c}">${TYPES[t].name}</span>`;
async function monWin(){
  for(;;){
    const v=await UI.open(`<h2>${ico('paw',38)}몬스터 친구들</h2><p>맨 위 친구가 먼저 나서요. 앞의 세 친구가 함께 싸워요.</p>${S.mons.map((m,i)=>`<div class="row"><div class="cell" style="${m.hp<=0?'filter:grayscale(1)':''}">${ico('m_'+m.sid,54)}</div><div><strong>${MONS[m.sid].name} 레벨 ${m.lv} ${typeTag(MONS[m.sid].type)}</strong><small>체력 ${m.hp}/${monMax(m)}, 공격 ${monAtk(m)}</small></div>${i?`<button class="btn plain" data-v="u${i}">앞으로</button>`:`<button class="btn green" data-v="p" ${S.pots&&m.hp<monMax(m)?'':'disabled'}>약 ${S.pots}</button>`}</div>`).join('')||'<p>아직 친구가 없어요. 촌장님을 만나 보세요!</p>'}`,{x:true});
    if(!v)return;
    if(v==='p'){S.pots--;const m=S.mons[0];m.hp=Math.min(monMax(m),m.hp+POTION.heal);Snd.play('heal')}
    else S.mons.unshift(...S.mons.splice(+v.slice(1),1));
    G.scene.refreshPet();hud();save();
  }
}
const dexWin=()=>UI.open(`<h2>${ico('paw',38)}도감 ${Object.keys(S.dex).length}/${Object.keys(MONS).length+Object.keys(SILLY).length}</h2><h3>몬스터</h3><div class="dex">${Object.entries(MONS).map(([k,m])=>`<div class="${S.dex[k]?'':'no'}">${ico('m_'+k,64)}<br>${S.dex[k]?m.name:'???'}</div>`).join('')}</div><h3>엉뚱 친구</h3><div class="dex">${Object.entries(SILLY).map(([k,m])=>`<div class="${S.dex['s_'+k]?'':'no'}">${ico('s_'+k,64)}<br>${S.dex['s_'+k]?m.name:'???'}</div>`).join('')}</div><h3>물고기 ${Object.keys(S.fish).length}/${Object.keys(FISH).length}</h3><div class="dex">${Object.entries(FISH).map(([k,m])=>`<div class="${S.fish[k]?'':'no'}">${ico('fi_'+k,64)}<br>${S.fish[k]?`${m.name}<br>${S.fish[k].best}cm`:'???'}</div>`).join('')}</div>`,{x:true});

/* 가방과 상점 */
function itemRow(k,shop){
  const w=WEAPONS[k],o=OUTFITS[k],it=w||o,own=S.own.includes(k),on=S.weapon===k||S.outfit===k;
  const desc=w?`친구들 공격 +${it.atk}`:`방어 ${it.def}, 친구들 체력 +${it.hp}`;
  const b=on?'<button class="btn" disabled>사용 중</button>':own?`<button class="btn green" data-v="e${k}">바꾸기</button>`:it.price==null?'<button class="btn" disabled>레벨 5</button>':`<button class="btn" data-v="b${k}" ${S.gold<it.price?'disabled':''}>${ico('coin0',22)} ${it.price}</button>`;
  return`<div class="row"><div class="cell">${ico(w?'i_'+k:`f_${S.hero}_${k}`,50)}</div><div><strong>${it.name}</strong><small>${desc}</small></div>${b}</div>`;
}
async function shopOrBag(shop){
  for(;;){
    const f=o=>Object.keys(o).filter(k=>shop||S.own.includes(k)).map(k=>itemRow(k,shop)).join('');
    const v=await UI.open(`<h2>${shop?ico('coin0',34)+`내 금화 ${S.gold}`:ico('bag',38)+'가방'}</h2><h3>무기</h3>${f(WEAPONS)}<h3>옷</h3>${f(OUTFITS)}<h3>약</h3><div class="row"><div class="cell">${ico('pot',46)}</div><div><strong>${POTION.name}</strong><small>체력 +${POTION.heal}, 지금 ${S.pots}개</small></div>${shop?`<button class="btn" data-v="p" ${S.gold<POTION.price?'disabled':''}>${ico('coin0',22)} ${POTION.price}</button>`:'<span></span>'}</div>`,{x:true});
    if(!v)return;const k=v.slice(1);
    if(v==='p'){S.gold-=POTION.price;S.pots++;Snd.play('buy')}
    else{const before=S.mons.map(monMax);if(v[0]==='b'){S.gold-=(WEAPONS[k]||OUTFITS[k]).price;S.own.push(k);Snd.play('buy')}
      S[WEAPONS[k]?'weapon':'outfit']=k;S.mons.forEach((m,i)=>{const n=monMax(m);if(m.hp>0)m.hp=Math.min(n,Math.max(1,m.hp+n-before[i]))});await G.scene.dress()}
    hud();save();
  }
}
/* 별 교환과 쿠폰 */
const rates=()=>S.rates||RATES,tradedToday=()=>S.traded.d===today()?S.traded.m:0;
async function gifts(){
  for(;;){
    const c=S.coupons.filter(c=>!c.used),used=S.coupons.length-c.length,left=Math.max(0,S.limit-tradedToday());
    const v=await UI.open(`<h2>${ico('star',42)}별 ${S.stars}개</h2><p>문제를 하나 맞힐 때마다 별이 1개씩 쌓여요. 퀘스트, 레벨 업, 지역 클리어, 이벤트에서는 별을 더 받아요.</p><h3>별을 시간으로 바꾸기</h3><p>오늘은 ${left}분 더 바꿀 수 있어요. (하루 ${S.limit}분)</p>${rates().map(([k,m,s],i)=>`<div class="row"><div class="cell">${ico(k,48)}</div><div><strong>${couponName([k,m])}</strong><div class="bar"><b style="width:${Math.min(100,S.stars/s*100)}%"></b><span>${Math.min(S.stars,s)} / ${s}</span></div></div><button class="btn" data-v="t${i}" ${S.stars>=s&&m<=left?'':'disabled'}>바꾸기</button></div>`).join('')}<h3>내 쿠폰</h3>${c.length?c.map(c=>`<div class="row"><div class="cell">${ico(c.kind,48)}</div><div><strong>${couponName([c.kind,c.min])}</strong><small>쓸 때 부모님이 확인해요</small></div><button class="btn green" data-v="u${c.id}">쓰기</button></div>`).join(''):'<p>아직 쿠폰이 없어요.</p>'}${used?`<p>지금까지 쓴 쿠폰: ${used}장</p>`:''}`,{x:true});
    if(!v)return;
    if(v[0]==='t'){const[k,m,s]=rates()[+v.slice(1)];if(S.stars<s||tradedToday()+m>S.limit)continue;
      if(!await UI.open(`<div class="center"><div class="prize">${ico(k,110)}</div><div class="big">${couponName([k,m])}</div><p>별 ${s}개를 쿠폰으로 바꿀까요?</p><div class="btns two"><button class="btn plain" data-v="">더 모을래요</button><button class="btn" data-v="1">바꿀래요!</button></div></div>`))continue;
      S.stars-=s;S.traded={d:today(),m:tradedToday()+m};addCoupon(k,m);save();hud();Snd.play('fan');toast(`${couponName([k,m])} 쿠폰을 받았어요!`);continue}
    const k=S.coupons.find(c=>c.id==v.slice(1)),name=couponName([k.kind,k.min]);
    if(await askParent(`${name} 쿠폰을 지금 쓸까요? 좋다면 부모님이 비밀번호를 눌러 주세요.`)){k.used=true;save();hud();Snd.play('fan');await UI.prize(k.kind,name,'쿠폰을 썼어요. 약속한 시간만큼 즐겨요!','확인')}
  }
}
/* 부모님 메뉴: 한 일 기록, 교환표, 하루 한도 */
async function parentWin(){
  if(!await askParent('부모님 메뉴예요. 비밀번호를 눌러 주세요.'))return;
  for(;;){
    const all=(S.okN||0)+(S.noN||0);
    const v=await UI.open(`<h2>${ico('lock',38)}부모님 메뉴</h2><p>푼 문제 ${all}개, 정답 ${S.okN||0}개${all?` (${Math.round((S.okN||0)/all*100)}%)`:''}<br>지금 별 ${S.stars}개, 오늘 바꾼 시간 ${tradedToday()}분</p><div class="btns"><button class="btn" data-v="rate">교환표와 하루 한도 바꾸기</button></div><h3>한 일 기록</h3>${S.log.length?S.log.slice(0,30).map((l,i)=>`<div class="row" style="grid-template-columns:minmax(0,1fr) auto"><div><strong>${l.t}</strong><small>${l.d} · ${l.w}${l.kind==='study'?`, 틀린 횟수 ${l.miss}번`:''}</small></div>${l.no?'<span class="dim">취소함</span>':l.kind==='mission'?`<button class="btn plain" data-v="n${i}">별 ${l.star}개 취소</button>`:`<span class="dim">별 ${l.star}</span>`}</div>`).join(''):'<p>아직 기록이 없어요.</p>'}`,{x:true});
    if(!v)return;
    if(v==='rate'){await rateWin();continue}
    const l=S.log[+v.slice(1)];if(await UI.open(`<h2>별 ${l.star}개를 취소할까요?</h2><p>${l.t}: 실제로 하지 않았을 때만 눌러 주세요.</p><div class="btns two"><button class="btn plain" data-v="">그대로 두기</button><button class="btn" data-v="1">취소하기</button></div>`)){l.no=true;S.stars=Math.max(0,S.stars-l.star);save();hud()}
  }
}
async function rateWin(){
  const r=rates().map(x=>[...x]);let lim=S.limit;
  const num=(v,a,b,o)=>{v=parseInt(v,10);return v>=a&&v<=b?v:o};
  const v=await UI.open(`<h2>교환표</h2><p>별 1개는 정답 1개예요.</p>${r.map(([k,m,s],i)=>`<div class="row rate"><div class="cell">${ico(k,44)}</div><div>${k==='tv'?'TV':'게임'} <input type="number" inputmode="numeric" data-i="${i}" data-j="1" value="${m}" min="1" max="180">분</div><div>별 <input type="number" inputmode="numeric" data-i="${i}" data-j="2" value="${s}" min="1" max="999">개</div></div>`).join('')}<div class="row rate" style="grid-template-columns:1fr auto"><strong>하루에 바꿀 수 있는 시간</strong><div><input type="number" inputmode="numeric" id="dlim" value="${lim}" min="0" max="600">분</div></div><div class="btns"><button class="btn" data-v="1">저장</button></div>`,
    {x:true,setup:u=>u.querySelectorAll('input').forEach(e=>e.oninput=()=>{if(e.id==='dlim')lim=num(e.value,0,600,S.limit);else r[+e.dataset.i][+e.dataset.j]=num(e.value,1,+e.dataset.j===1?180:999,rates()[+e.dataset.i][+e.dataset.j])})});
  if(v){S.rates=r;S.limit=lim;save();toast('교환표를 저장했어요.')}
}
/* 설정 */
async function settings(){
  const ok=S.okN||0,all=ok+(S.noN||0);
  const v=await UI.open(`<h2>${ico('gear',38)}설정</h2><p>아이디 <b>${esc(USER)}</b>, 게임 버전 ${VERSION.name}<br>지금까지 푼 문제 ${all}개 중 ${ok}개 정답</p><div class="btns"><button class="btn plain" data-v="snd">소리 ${S.snd?'끄기':'켜기'}</button>${NATIVE?'<button class="btn plain" data-v="upd">업데이트 확인</button><button class="btn plain" data-v="url">업데이트 주소 (부모님)</button>':''}<button class="btn plain" data-v="info">만든 재료</button><button class="btn" data-v="out">저장하고 로그아웃</button></div>`,{x:true});
  if(v==='snd'){S.snd=!S.snd;save();Snd.music(G.scene.M.music);return settings()}
  if(v==='upd'){autosave();const r=await runUpdate();if(r!=='reload')toast({none:'지금이 가장 새 버전이에요.',nourl:'업데이트 주소가 아직 없어요.'}[r]||'업데이트를 확인하지 못했어요. 인터넷을 확인해 주세요.',3000)}
  if(v==='url'&&await askParent('업데이트 주소를 바꾸려면 부모님 비밀번호를 눌러 주세요.')){
    let val='';const a=await UI.open(`<h2>업데이트 주소</h2><p>https:// 로 시작하는 주소를 넣어 주세요.</p><input type="url" id="uurl" value="${esc(JSON.parse(NATIVE.info()).url)}"><div class="btns"><button class="btn" data-v="1">저장</button></div>`,{x:true,setup:u=>{val=$('uurl').value;$('uurl').oninput=e=>val=e.target.value}});
    if(a)toast(NATIVE.setUrl(val.trim())?'주소를 저장했어요.':'https:// 로 시작하는 주소만 쓸 수 있어요.',3000)}
  if(v==='info')await UI.open('<h2>만든 재료</h2><p>소리: Ninja Adventure (Pixel-boy, AAA)<br>글꼴: Jua(우아한형제들), Gothic A1, SIL Open Font License 1.1<br>게임 엔진: Phaser 3, MIT License<br>캐릭터와 배경 그림: 이 게임을 위해 새로 그렸어요.</p>',{x:true});
  if(v==='out'){autosave();store.del(AUTO);location.reload()}
}
