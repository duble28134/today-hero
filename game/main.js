/* 시작, 접속, 업데이트, 조작 */
const cleanId=t=>t.trim().replace(/\s/g,'');
function titleShow(){$('title').hidden=false;$('hud').hidden=true;$('stage').hidden=true}
function enterGame(){$('title').hidden=true;$('hud').hidden=false;$('stage').hidden=false;loadPerson('h',lookOf(S.hero,S.outfit)).then(()=>{const theme=['village','forest','harbor','snow','field'].includes(S.map)?S.map:'village';G.scene.go(theme,S.pos&&S.map===theme?S.pos:null)})}
async function newHero(){
  const f=fresh();f.snd=S.snd;S=f;let h='boy',g=2,name='';
  if(!await UI.open(`<h2>누가 모험을 떠날까요?</h2><div class="pick" id="ph">${Object.entries(HEROES).map(([k,x])=>`<button data-h="${k}" aria-pressed="${k===h}">${ico(`f_${k}_cloth`,104)}${x.trait}<small>${x.desc}</small></button>`).join('')}</div><div class="btns"><button class="btn" data-v="1">이 용사로 할래요!</button></div>`,{x:true,setup:u=>u.querySelectorAll('[data-h]').forEach(b=>b.onclick=()=>{h=b.dataset.h;u.querySelectorAll('[data-h]').forEach(x=>x.setAttribute('aria-pressed',x===b));Snd.play('tap',.3)})}))return false;
  while(!name){const v=await UI.open(`<h2>이름을 지어 주세요</h2><div class="center">${ico(`f_${h}_cloth`,130)}</div><input type="text" id="hname" maxlength="8" placeholder="예: ${HEROES[h].name}" autocomplete="off"><p class="dim">8글자까지 쓸 수 있어요. 비워 두면 ${josa(HEROES[h].name,'이가','가')} 돼요.</p><h3>몇 학년인가요?</h3><div class="pick"><button data-g="2" aria-pressed="${g===2}">2학년</button><button data-g="4" aria-pressed="${g===4}">4학년</button></div><div class="btns"><button class="btn" data-v="1">다음</button></div>`,{x:true,setup(u){name='';$('hname').oninput=e=>name=e.target.value;u.querySelectorAll('[data-g]').forEach(b=>b.onclick=()=>{g=+b.dataset.g;u.querySelectorAll('[data-g]').forEach(x=>x.setAttribute('aria-pressed',x===b))})}});
    if(!v)return false;name=name.trim().slice(0,8)||HEROES[h].name}
  const pin=await newPin();if(!pin)return false;
  Object.assign(S,{hero:h,name,grade:g,pin});return true;
}
async function signIn(id){
  USER=id;const d=load(id);if(d)S=d;else if(!await newHero()){USER=null;loginBox();return}
  if(!save()){toast('저장 공간이 부족해요.')}enterGame();
}
function loginBox(join=false){
  titleShow();const accts=Object.keys(store.get(ACC)||{});if(!accts.length)join=true;
  $('tbox').innerHTML=`<form id="lf"><h2 style="margin:0 0 10px;font-size:25px">${join?'처음 만나요! 아이디를 만들어요':'모험 접속'}</h2><input type="text" id="lid" placeholder="아이디" maxlength="16" autocomplete="username" autocapitalize="off" value="${!join&&accts.length===1?esc(accts[0]):''}"><input type="password" id="lpw" placeholder="비밀번호 (4글자 이상)" maxlength="30" autocomplete="${join?'new-password':'current-password'}"><label class="ck"><input type="checkbox" id="lauto" checked>아이디와 비밀번호를 저장하고 바로 접속</label><p id="tmsg" class="warn"></p><button class="btn">${join?'만들고 시작하기':'접속하기'}</button></form><div class="center" style="margin-top:8px">${accts.length?`<button class="link" id="lsw">${join?'아이디가 있어요':'새 아이디 만들기'}</button>`:''}${join?'':'<button class="link" id="lfg">비밀번호를 잊었어요</button>'}</div>`;
  const msg=t=>$('tmsg').textContent=t;let busy=false;
  $('lf').onsubmit=async e=>{e.preventDefault();if(busy)return;const id=cleanId($('lid').value),pw=$('lpw').value,a=store.get(ACC)||{};
    if(id.length<2)return msg('아이디를 2글자 이상 써 주세요.');if(pw.length<4)return msg('비밀번호를 4글자 이상 써 주세요.');
    busy=true;try{
      if(join){if(Object.hasOwn(a,id))return msg('이미 있는 아이디예요.');if(!await setPassword(id,pw))return msg('저장 공간이 부족해요.')}
      else if(!Object.hasOwn(a,id)||!await checkPassword(id,pw))return msg('아이디나 비밀번호가 달라요.');
      $('lauto').checked?store.set(AUTO,id):store.del(AUTO);if(document.activeElement)document.activeElement.blur();await signIn(id);
    }finally{busy=false}};
  if($('lsw'))$('lsw').onclick=()=>loginBox(!join);
  if($('lfg'))$('lfg').onclick=async()=>{const id=cleanId($('lid').value),d=load(id);if(!d)return msg('먼저 아이디를 정확히 써 주세요.');
    if(!await askParent('부모님 비밀번호 4자리를 누르면 새 비밀번호를 정할 수 있어요.',d.pin))return;let pw='';
    if(await UI.open('<h2>새 비밀번호</h2><input type="password" id="npw" placeholder="4글자 이상" maxlength="30"><div class="btns"><button class="btn" data-v="1">바꾸기</button></div>',{x:true,setup:()=>$('npw').oninput=e=>pw=e.target.value})){if(pw.length<4)return msg('4글자 이상이어야 해요. 다시 해 주세요.');await setPassword(id,pw);msg('비밀번호를 바꿨어요. 접속해 주세요.')}};
}

/* 업데이트 (안드로이드 앱에서만). 결과: none, nourl, error, reload */
let updDone=null;
window.onUpdate=m=>{const l=$('load');
  if(m.state==='found'){l.hidden=false;$('ltxt').innerHTML=`새 업데이트 ${esc(m.name)}<br><span style="font:700 17px/1.5 Gothic">${m.notes.map(n=>'· '+esc(n)).join('<br>')}</span>`;$('lbar').hidden=false}
  else if(m.state==='progress')$('lbar').firstElementChild.style.width=m.pct+'%';
  else{if(m.state!=='reload')l.hidden=true;const f=updDone;updDone=null;f&&f(m.state)}};
const runUpdate=()=>NATIVE?new Promise(r=>{updDone=r;NATIVE.checkUpdate()}):Promise.resolve('none');
window.onBack=()=>{if(!$('bt').hidden&&!UI.done)return'';if(UI.done){if(UI.canClose)UI.done(null);return''}autosave();return'exit'};

async function boot(){
  for(const k in PEOPLE)loadPeople.push(['n_'+k,PEOPLE[k]]);
  const pics={};
  await Promise.all([...Object.keys(IMG).filter(k=>!/^[fh]_/.test(k)).map(async k=>{pics[k]=await loadImg(IMG[k])}),...[...loadPeople,['h',lookOf('boy','cloth')]].map(async([s,c])=>{for(const[k,i]of await loadPerson(s,c))pics[k]=i}),
    Promise.race([Promise.all(['20px Jua','18px Gothic','700 18px Gothic'].map(f=>document.fonts.load(f,'가'))).catch(()=>{}),wait(4000)])]);
  new Phaser.Game({type:Phaser.AUTO,parent:'game',backgroundColor:'#3f8f4a',banner:false,audio:{noAudio:true},input:{mouse:false,touch:false,keyboard:false},render:{antialias:true,mipmapFilter:'LINEAR_MIPMAP_LINEAR',powerPreference:'high-performance'},scale:{mode:Phaser.Scale.NONE,width:innerWidth,height:innerHeight},
    scene:[class extends Phaser.Scene{create(){for(const k in pics){const i=pics[k];if(!i){console.error('그림 없음',k);continue}const t=this.textures.createCanvas(k,i.width,i.height);t.context.drawImage(i,0,0);t.refresh()}this.scene.start('world')}},World],
    callbacks:{postBoot:()=>{const t=setInterval(()=>{if(G.scene&&G.scene.M){clearInterval(t);ready()}},30)}}});
}
const loadPeople=[];
async function ready(){
  if(NATIVE){NATIVE.ready();if(await runUpdate()==='reload')return}
  $('load').hidden=true;const seen=store.get('hero2-seen');store.set('hero2-seen',VERSION.n);
  const id=store.get(AUTO);if(id&&Object.hasOwn(store.get(ACC)||{},id))await signIn(id);else loginBox();
  if(seen&&seen<VERSION.n)UI.open(`<h2>업데이트 완료! ${VERSION.name}</h2><p>${VERSION.notes.map(n=>'· '+n).join('<br>')}</p><div class="btns"><button class="btn" data-v="1">좋아요!</button></div>`);
}
/* 조작 */
{
  const st=$('stick'),kn=$('knob'),sg=$('stage'),end=()=>{stick.x=stick.y=0;stick.id=null;kn.style.transform='';st.style.left=st.style.top=''};let ox=0,oy=0;
  const mv=e=>{if(e.pointerId!==stick.id)return;let x=(e.clientX-ox)/46,y=(e.clientY-oy)/46;const l=Math.hypot(x,y);if(l>1){x/=l;y/=l}stick.x=x;stick.y=y;kn.style.transform=`translate(${x*42}px,${y*42}px)`};
  const fine=!NATIVE&&matchMedia('(hover:hover) and (pointer:fine)').matches;addEventListener('pointerdown',e=>{if(e.pointerType==='touch'&&PC)setPC(false);else if(e.pointerType==='mouse'&&fine&&!PC)setPC(true)},true);
  let drag=false;addEventListener('pointerup',()=>drag=false);sg.addEventListener('pointermove',e=>{if(drag&&G.map!=='rival')G.scene.click(e.clientX,e.clientY)});
  sg.addEventListener('pointerdown',e=>{if(PC){drag=true;G.scene.click(e.clientX,e.clientY);return}if(stick.id!==null)return;stick.id=e.pointerId;try{sg.setPointerCapture(e.pointerId)}catch(_){}
    const r=st.getBoundingClientRect(),cx=r.left+64,cy=r.top+64;if(Math.hypot(e.clientX-cx,e.clientY-cy)<84){ox=cx;oy=cy}else{ox=Math.max(70,Math.min(innerWidth-70,e.clientX));oy=Math.min(innerHeight-70,e.clientY);st.style.left=ox+'px';st.style.top=oy+'px'}mv(e)});
  sg.addEventListener('pointermove',mv);for(const n of['pointerup','pointercancel','lostpointercapture'])sg.addEventListener(n,e=>e.pointerId===stick.id&&end());
  $('bAct').addEventListener('pointerdown',e=>{e.preventDefault();G.scene.act()});
  const menu=(id,f)=>$(id).addEventListener('click',()=>{if(!G.scene.live||UI.busy)return;if(G.scene.mode&&G.scene.mode.playing&&f!==mapWin&&f!==moreWin){toast('놀이가 끝난 뒤에 열 수 있어요.');return}Snd.play('tap',.3);f()});
  menu('mMap',mapWin);menu('mQuest',questLog);menu('goal',questLog);menu('mMon',monWin);menu('mMore',moreWin);
  addEventListener('keydown',e=>{
    const typing=/^(INPUT)$/.test(e.target.tagName)&&e.target.type!=='checkbox';if(typing){if(e.key==='Enter'&&!$('ui').hidden){const b=[...$('ui').querySelectorAll('.btn[data-v]')].pop();b&&b.click()}return}
    if(!$('title').hidden&&$('ui').hidden||e.ctrlKey||e.altKey||e.metaKey)return;
    const go=e.code==='Space'||e.code==='Enter'||e.code==='KeyE',num=/^[0-9]$/.test(e.key)?e.key:'';
    if(UI.busy){if(e.code==='Tab')return;if(go||num||e.key==='Backspace'||e.key==='Escape')e.preventDefault();if(e.repeat)return;
      const u=$('ui'),pad=u.querySelector('.pad');
      if(e.key==='Escape'){window.onBack();return}
      if(pad){const b=u.querySelector(`[data-n="${e.key==='Backspace'?'지움':num}"]`);b&&b.click();return}
      const pull=u.querySelector('.pull');if(pull){if(go)pull.click();return}
      if(e.code==='KeyH'&&$('hbtn')){$('hbtn').click();return}
      if(!u.hidden){const o=[...u.querySelectorAll('.opt,.pick button,.card')];if(num&&o[num-1])o[num-1].click();else if(go&&!u.querySelector('.opt')){const b=u.querySelector('.talk[data-v]')||[...u.querySelectorAll('.btn[data-v]')].filter(b=>!b.disabled).pop();if(b&&(b.matches('.talk')||u.querySelectorAll('.row,.quest').length===0))b.click()}return}
      const o=[...document.querySelectorAll('#bbtn [data-b]')];if(num&&o[num-1])o[num-1].click();return}
    keys[e.code]=true;if(go){e.preventDefault();if(!e.repeat)G.scene.act();return}if(e.repeat)return;
    const m={KeyM:'mMap',KeyQ:'mQuest',KeyF:'mMon',Escape:'mMore'}[e.code];if(m)$(m).click()});
  addEventListener('keyup',e=>keys[e.code]=false);addEventListener('blur',()=>{for(const k in keys)keys[k]=false;drag=false;end()});addEventListener('contextmenu',e=>e.preventDefault());
  document.addEventListener('visibilitychange',()=>{if(document.hidden)autosave();if(Snd.ctx)document.hidden?Snd.ctx.suspend():Snd.ctx.resume()});addEventListener('pagehide',()=>autosave());
}
boot();
