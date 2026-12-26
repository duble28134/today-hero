/* 몬스터 전투: 기술을 고르고 → 문제를 풀고 → 공격. 결과: win, catch, run, lose */
const typeMul=(a,b)=>a==='none'?1:TYPES[a].beats.includes(b)?1.5:TYPES[b].beats.includes(a)?.7:1;
function gainMonXp(m,n){m.xp+=n;let up=false;while(m.xp>=monNeed(m.lv)){m.xp-=monNeed(m.lv);m.lv++;up=true;m.hp=Math.min(monMax(m),m.hp+8)}return up}
async function evolveCheck(m){
  const e=MONS[m.sid].evo;if(!e||m.lv<e[0])return;const old=MONS[m.sid].name,before='m_'+m.sid;m.sid=e[1];m.hp=monMax(m);S.dex[m.sid]=1;save();Snd.play('level');
  await UI.prize(before,'어? 모습이 변해요!',`${josa(old,'이','가')} 반짝반짝 빛나고 있어요.`,'지켜보기');Snd.play('fan');await UI.prize('m_'+m.sid,`${josa(MONS[m.sid].name,'으로','로')} 진화!`,MONS[m.sid].info);
}
async function battle(foe,place){
  UI.busy++;const F=MONS[foe.sid],boss=!!F.boss,fmax=boss?F.hp:Math.round(F.hp*.8)+foe.lv*3;let fhp=fmax,out='',spark=1,me=S.mons.find((m,i)=>i<3&&m.hp>0);
  const bt=$('bt'),team=()=>S.mons.slice(0,3).filter(m=>m.hp>0);
  Snd.music('m_boss');
  bt.style.backgroundImage=`url("${sceneBg(place)}")`;
  bt.className=boss?'boss':'';bt.innerHTML=`<div id="bst"><div class="disc df"></div><div class="disc dm"></div><div class="foe ${boss?'bossy':''}" id="fo" style="background-image:url('${IMG['m_'+foe.sid]}')"></div><div class="me" id="mo"></div><div class="info" id="fi"></div><div class="info" id="mi"></div></div><div id="bpan"><p id="bmsg"></p><div id="bbtn"></div></div>`;bt.hidden=false;
  const msg=async(t,ms=1000)=>{$('bmsg').textContent=t;$('bbtn').innerHTML='';await wait(ms)};
  const info=()=>{const b=(h,m)=>`<div class="bar"><b class="${h/m<.3?'lowhp':''}" style="width:${h/m*100}%"></b><span>${h} / ${m}</span></div>`;
    const card=(m,lv,h,x)=>`<div class="nm"><b>${m.name}</b><span>레벨 ${lv}</span></div><div class="hp">${typeTag(m.type)}${b(h,x)}</div>`;$('fi').innerHTML=card(F,foe.lv,fhp,fmax);$('mi').innerHTML=card(MONS[me.sid],me.lv,me.hp,monMax(me))+`<div class="sp" role="img" aria-label="번개 ${spark}개">${[1,2,3,4,5].map(i=>`<span class="${i<=spark?'':'off'}">${ico('spark',22)}</span>`).join('')}</div>`;$('mo').style.backgroundImage=`url("${IMG['m_'+me.sid]}")`};
  const pop=(id,t)=>{const r=$(id).getBoundingClientRect(),e=document.createElement('div');e.className='pop';e.textContent=t;e.style.left=r.left+r.width/2-20+'px';e.style.top=r.top+r.height*.3+'px';bt.append(e);setTimeout(()=>e.remove(),800)};
  const strike=async(from,to,n)=>{const a=$(from),b=$(to);a.classList.add('hop');await wait(200);b.classList.add('hurt');pop(to,n);Snd.play('hit');await wait(420);a.classList.remove('hop');b.classList.remove('hurt')};
  const menu=(html)=>new Promise(res=>{$('bbtn').innerHTML=html;$('bbtn').onclick=e=>{const b=e.target.closest('[data-b]');if(b&&!b.disabled){$('bbtn').onclick=null;Snd.play('tap',.3);res(b.dataset.b)}}});
  const foeTurn=async()=>{
    const n=Math.max(1,Math.round((F.atk+foe.lv*.8)*(.85+Math.random()*.3)*typeMul(F.type,MONS[me.sid].type)*.75)-OUTFITS[S.outfit].def);
    await msg(`${F.name}의 ${F.skill}!`,600);me.hp=Math.max(0,me.hp-n);await strike('fo','mo',n);info();save();
    if(me.hp<=0){await msg(`${josa(MONS[me.sid].name,'이','가')} 지쳤어요.`);const nx=team()[0];if(!nx){out='lose';return}me=nx;info();await msg(`${me.sid?MONS[me.sid].name:''}, 부탁해!`)}
  };
  info();await msg(boss?'개굴! 내 연못에 온 용사가 너냐?':`야생 ${josa(F.name,'을','를')} 만났어요!`,1300);
  while(!out){
    const M=MONS[me.sid],can=!boss&&fhp<=fmax/2,mul=typeMul(M.type,F.type);
    $('bmsg').textContent=`${josa(M.name,'은','는')} 무엇을 할까요?`;
    const c=await menu(`<div class="btns two"><button class="btn" data-b="hit">몸통 박치기<small>맞히면 번개 +1</small></button><button class="btn blue" data-b="skill" ${spark<1?'disabled':''}>${M.skill}<small>${spark<1?'번개가 필요해요':mul>1?'효과 최고':mul<1?'효과 약함':'센 공격'}${spark<1?'':', 번개 -1'}</small></button><button class="btn green" data-b="catch" ${can?'':'disabled'}>친구하기<small>${boss?'왕은 안 돼요':can?'지금이에요!':'체력이 절반 아래일 때'}</small></button><button class="btn plain" data-b="more">가방, 교체<small>도망도 여기서</small></button></div>`);
    if(c==='more'){
      const o=team().filter(m=>m!==me),v=await menu(`<div class="btns two"><button class="btn green" data-b="pot" ${S.pots&&me.hp<monMax(me)?'':'disabled'}>회복약 ${S.pots}개</button>${o.map(m=>`<button class="btn plain" data-b="s${S.mons.indexOf(m)}">${MONS[m.sid].name}<small>체력 ${m.hp}</small></button>`).join('')}<button class="btn plain" data-b="run">도망가기</button><button class="btn" data-b="back">돌아가기</button></div>`);
      if(v==='back')continue;if(v==='run'){await msg('무사히 빠져나왔어요!');out='run';break}
      if(v==='pot'){S.pots--;me.hp=Math.min(monMax(me),me.hp+POTION.heal);Snd.play('heal');info();await msg('체력이 회복됐어요!')}else{me=S.mons[+v.slice(1)];info();await msg(`${MONS[me.sid].name}, 부탁해!`)}
      await foeTurn();continue;
    }
    const ok=await ask(c==='catch'?'맞히면 친구가 돼요!':c==='skill'?M.skill:'몸통 박치기',{low:true});
    if(c==='catch'){
      if(ok){$('fo').classList.add('gone');Snd.play('fan');await msg(`${josa(F.name,'과','와')} 친구가 되었어요!`,1300);out='catch';break}
      await msg(`${josa(F.name,'이','가')} 고개를 저었어요.`);
    }else{
      const sk=c==='skill';if(sk)spark--;else if(ok)spark=Math.min(5,spark+1);
      const k=sk?typeMul(M.type,F.type):1,n=Math.max(1,Math.round(monAtk(me)*(sk?1.6:1)*k*(ok?1:.3)*(.9+Math.random()*.2)));
      const was=fhp;fhp=Math.max(!boss&&was>fmax/2?1:0,fhp-n); /* 친구로 만들 기회를 꼭 한 번 남김 */await msg(ok?`${M.name}의 ${sk?M.skill:'몸통 박치기'}!`:'힘이 빠진 공격이에요…',500);await strike('mo','fo',n);info();
      if(ok&&k>1)await msg('효과가 아주 좋아요!',700);
      if(fhp<=0){$('fo').classList.add('gone');Snd.play('kill');await msg(`${josa(F.name,'을','를')} 이겼어요!`,1200);out='win';break}
    }
    await foeTurn();
  }
  let ups=[];
  if(out==='win'||out==='catch'){
    const lvUp=gainMonXp(me,8+foe.lv*4);S.dex[foe.sid]=1;let extra='';
    if(out==='catch'){const own=S.mons.find(m=>m.sid===foe.sid);if(own){gainMonXp(own,20);extra=`이미 친구라서 ${MONS[foe.sid].name}의 경험치가 올랐어요!`}else S.mons.push(newMon(foe.sid,foe.lv))}
    ups=award({xp:8+foe.lv*2});if(lvUp)await msg(`${josa(MONS[me.sid].name,'이','가')} 레벨 ${me.lv}이 되었어요!`,1200);if(extra)await msg(extra,1300);
    for(const m of S.mons)await evolveCheck(m);await showUps(ups);
  }
  if(out==='lose')await UI.prize('e_dizzy','친구들이 지쳤어요','마을에서 푹 쉬고 다시 도전해요. 잃어버린 것은 없어요.','마을로 가기');
  bt.hidden=true;bt.innerHTML='';UI.busy--;save();G.scene.refreshPet();hud();Snd.music(G.scene.M.music);
  return out;
}
