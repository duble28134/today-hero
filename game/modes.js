/* 테마별 놀이 방법 */
const score=t=>{const e=$('score');e.hidden=!t;if(t)e.innerHTML=t};
const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
const MODES={};

/* 마을: 매일 다른 곳에 숨는 보물상자 이벤트 */
MODES.village={
  enter(w){this.box=null;if(S.event!==today()&&S.open.forest){let n=0;for(const c of today())n=n*31+c.charCodeAt(0)|0;const[x,y]=w.M.hide[Math.abs(n)%w.M.hide.length];this.box={x,y,spr:w.put('chest0',x,y,46)};w.tweens.add({targets:this.box.spr,y:y-5,yoyo:true,repeat:-1,duration:500})}
    if(!S.met)w.hold(async()=>{await wait(400);await UI.say('f_chief','촌장님',[`${esc(josa(S.name,'아','야'))}, 해맞이 마을에 온 걸 환영한다!`,PC?'방향키나 마우스 클릭으로 걸을 수 있어. 화살표를 따라 나에게 와서 스페이스바를 누르렴!':'왼쪽을 손가락으로 밀면 걸을 수 있어. 화살표를 따라 나에게 오렴!']);S.met=true;save()})},
  label(w){return this.box&&dist(this.box,w.hero)<70?['chest0','열기']:null},
  async act(w){if(!this.box||dist(this.box,w.hero)>=70)return;const b=this.box;this.box=null;w.burst(b.x,b.y-20);b.spr.destroy();S.event=today();const ups=award(EVENT);Snd.play('fan');await UI.prize('chest0','오늘의 보물 발견!',`별 ${EVENT.star}개와 금화 ${EVENT.gold}개!<br>내일은 다른 곳에 숨어 있어요.`);await showUps(ups)}
};

/* 모험의 숲과 연못: 몬스터 전투 */
const fight=async(w,m,foe,place)=>{const r=await battle(foe,place);w.grace=1;
  if(r==='lose'){w.travel('village');return r}
  if(r==='run'){m&&(m.calm=4);return r}
  if(m)w.drop(m);return r};
const wild=(z,cnt)=>({
  z,
  enter(w){this.re=[];for(const[x,y]of w.M.mobs)this.spawn(w,x,y);this.grass=w.M.grass.map(([x,y])=>({x,y,spr:w.put(z==='field'?'o_tuftS':'o_tuft',x,y,58)}))},
  spawn(w,x,y){const Z=ZONES[z],sid=pick(Z.mons),deep=1-y/w.M.h,lv=Math.max(2,Math.round(Z.lv[0]+(Z.lv[1]-Z.lv[0])*deep+Math.random()-.5));const m=w.mob('m_'+sid,x,y,58,{sid,lv,calm:1});m.tag=w.label(x,y,'레벨 '+lv,'#fff',14)},
  async won(w,r){if(r!=='win'&&r!=='catch')return;S[cnt]++;save();hud();await dailyWin(z);if(S[cnt]>=ZONES[z].need)await clearZone(z);hud()},
  tick(w,dt){const h=w.hero;
    for(const m of w.mobs){m.calm=(m.calm||0)-dt;const d=dist(m,h);if(m.calm<0&&d<130&&w.grace<0){m.vx=(h.x-m.x)/d*70;m.vy=(h.y-m.y)/d*70;w.step(m,m.vx*dt,m.vy*dt)}else w.wander(m,dt,38);w.poseMob(m,dt);
      if(d<40&&m.calm<0&&w.grace<0){this.re.push([m.home[0],m.home[1],18]);const e=this.re[this.re.length-1];w.hold(async()=>{const r=await fight(w,m,{sid:m.sid,lv:m.lv},z);if(r==='run'||r==='lose')this.re=this.re.filter(x=>x!==e);await this.won(w,r)});return}}
    for(const e of this.re.slice()){e[2]-=dt;if(e[2]<0&&Math.hypot(e[0]-h.x,e[1]-h.y)>260){this.re=this.re.filter(x=>x!==e);this.spawn(w,e[0],e[1])}}
    for(const g of this.grass){const d=Math.hypot(g.x-h.x,g.y-h.y);if(d<28){if(!g.in){g.in=true;Snd.play('grass',.3);w.tweens.add({targets:g.spr,angle:{from:-7,to:7},duration:80,yoyo:true,repeat:2,onComplete:()=>g.spr.setAngle(0)});if(w.grace<0&&Math.random()<.3){const sid=pick(ZONES[z].grass),lv=rnd(ZONES[z].lv[0]+1,ZONES[z].lv[1]);w.hold(async()=>this.won(w,await fight(w,null,{sid,lv},z)));return}}}else if(d>50)g.in=false}}
});
MODES.forest=wild('forest','wins');MODES.field=wild('field','fieldWins');
MODES.pond={
  enter(w){this.k=null;if(!S.boss){this.k=w.mob('m_frogking',450,420,150);this.k.tag=w.label(450,260,'왕개구리','#ffe48a',22)}},
  tick(w,dt){const k=this.k;if(!k)return;w.poseMob(k,dt,4);if(dist(k,w.hero)<100&&w.grace<0&&!k.wait){k.wait=true;w.hold(async()=>{
    if(!await UI.say('m_frogking','왕개구리',['개굴! 나와 겨뤄 볼 테냐?'],[['','아직이요','plain'],['1','좋아요!']])){w.hero.y=Math.min(700,w.hero.y+110);k.wait=false;return}
    const r=await fight(w,k,{sid:'frogking',lv:9},'pond');if(r==='win'){this.k=null;S.boss=true;save();await dailyWin('pond');await clearZone('pond')}else k.wait=false;if(r==='run')w.hero.y=700})}}
};

/* 알 구출 섬: 파수꾼이 잘 때 알을 들고 부화장으로 */
MODES.egg={
  enter(w){w.put('o_hatch',480,1400,130);w.solids.push([455,1370,34],[505,1370,34]);w.label(480,1284,'부화장');this.carry=null;this.nests=[['normal',480,1040,150,150],['rare',480,620,165,185],['legend',480,230,175,215]].map(([k,x,y,r,sp],i)=>{
      w.put('o_nestO',x,y+14,100,y-20);const n={k,x,y,r,sp,ring:w.add.circle(x,y,r,0xe8435a,.16).setStrokeStyle(4,0xe8435a,.7).setDepth(-50).setScale(1,.8),egg:w.put('egg_'+k,x,y,44),t:2+i};
      n.g=w.mob('m_'+['mallang','neogu','kkambak'][i],x+72,y+16,[74,80,88][i]);n.z=w.put('zzz',x+106,y-60,38,9e4);n.awake=false;w.label(x,y-54,EGGS[k].name,'#ffe48a',15);return n});this.hud()},
  hud(){score(`구한 알 ${S.eggs.length} / 3${this.carry?' · 부화장으로 달려요!':''}`)},
  label(w){return Math.hypot(480-w.hero.x,1400-w.hero.y)<110?['egg_normal','부화장']:null},
  act(w){if(this.label(w))return hatchWin()},
  async talk(w,n){if(n.id==='nest')await UI.say('f_nest','알이',['길 잃은 알들을 집으로 데려와 줘! 파수꾼이 <b>쿨쿨 잘 때</b> 둥지로 다가가면 알을 들 수 있어.','빨간 원 안에서 파수꾼이 깨면 쫓아와! 잡혀도 문제를 맞히면 탈출할 수 있지.','데려온 알은 부화장에서 문제를 풀면 태어난단다.'])},
  tick(w,dt){const h=w.hero;
    for(const n of this.nests){n.t-=dt;const g=n.g,inR=Math.hypot(h.x-n.x,(h.y-n.y)*1.25)<n.r;
      if(n.t<0&&!n.chase){n.awake=!n.awake;n.t=n.awake?2.2:3.6+Math.random();if(n.awake)Snd.play('talk',.2)}
      if(n.awake&&inR&&w.grace<0&&!n.chase){n.chase=true;w.float(g.x,g.y-80,'거기 서!','#ff8f8f');Snd.play('jump')}
      if(n.chase){const d=dist(g,h);g.vx=(h.x-g.x)/d*n.sp;g.vy=(h.y-g.y)/d*n.sp;w.step(g,g.vx*dt,g.vy*dt);if(Math.hypot(g.x-n.x,g.y-n.y)>n.r+260||h.y>1290){n.chase=false;n.back=true}
        if(d<38&&w.grace<0){n.chase=false;n.back=true;w.hold(async()=>{const ok=await ask('맞히면 탈출!');if(ok){toast('탈출 성공!')}else{toast(this.carry?'알을 돌려주고 돌아왔어요.':'입구로 돌아왔어요.');if(this.carry)this.reset(w);h.x=480;h.y=1470}w.grace=2.5});return}}
      if(n.back){const a=[n.x+72,n.y+16],d=Math.hypot(a[0]-g.x,a[1]-g.y);if(d<8){n.back=false;n.awake=false;n.t=3}else{g.x+=(a[0]-g.x)/d*200*dt;g.y+=(a[1]-g.y)/d*200*dt}}
      w.poseMob(g,dt,n.awake||n.chase?8:1);n.z.setVisible(!n.awake&&!n.chase&&!n.back).setY(n.y-60+Math.sin(w.t*2)*5);n.ring.setFillStyle(n.awake||n.chase?0xe8435a:0x55ad3b,.16).setStrokeStyle(4,n.awake||n.chase?0xe8435a:0x55ad3b,.7);
      if(!this.carry&&n.egg.visible&&Math.hypot(h.x-n.x,h.y-n.y)<36){if(S.eggs.length>=3){if(w.grace<0){toast('부화장이 꽉 찼어요. 먼저 알을 부화시켜요!');w.grace=2.5}}else{this.carry=n;n.egg.setVisible(false);this.held=w.put('egg_'+n.k,h.x,h.y,38);w.slow=.86;Snd.play('coin');this.hud()}}}
    w.guideAt=this.carry?{x:480,y:1420}:null;
    if(this.carry){this.held.setPosition(h.x,h.y-74+Math.sin(w.t*8)*2).setDepth(h.y+2);
      if(Math.hypot(480-h.x,1410-h.y)<92){const k=this.carry.k;S.eggs.push({k,n:0});S.saved=(S.saved||0)+1;this.reset(w);save();w.burst(480,1360);this.hud();w.hold(async()=>{Snd.play('fan');await UI.prize('egg_'+k,`${EGGS[k].name} 구출!`,'부화장에서 문제를 풀면 누가 태어날까요?');await dailyWin('egg');if(S.saved>=3)await clearZone('egg');await hatchWin();this.hud()})}}},
  reset(w){const n=this.carry;this.carry=null;this.held.destroy();w.slow=1;setTimeout(()=>{try{n.egg.setVisible(true)}catch(e){}},6000);this.hud()},
  leave(w){w.slow=1;this.carry=null}
};
async function hatchWin(){
  for(;;){
    const v=await UI.open(`<h2>${ico('egg_normal',38)}부화장</h2>${S.eggs.length?S.eggs.map((e,i)=>`<div class="row"><div class="cell">${ico('egg_'+e.k,50)}</div><div><strong>${EGGS[e.k].name}</strong><div class="bar"><b style="width:${e.n/EGGS[e.k].need*100}%"></b><span>${e.n} / ${EGGS[e.k].need}</span></div></div><button class="btn" data-v="${i}">문제 풀기</button></div>`).join(''):'<p>아직 알이 없어요. 둥지에서 알을 구해 와요!</p>'}`,{x:true});
    if(!v)return;const e=S.eggs[+v],E=EGGS[e.k];
    while(e.n<E.need){const r=await ask(`${E.name} 품기 ${e.n+1}/${E.need}`,{x:true});if(r===null)break;if(r)e.n++;save()}
    if(e.n<E.need)continue;
    const sid=pick(E.pool),own=S.mons.find(m=>m.sid===sid);S.eggs.splice(+v,1);S.dex[sid]=1;if(own)gainMonXp(own,30);else S.mons.push(newMon(sid,E.lv));const ups=award({xp:10+E.need*4});Snd.play('level');
    await UI.prize('egg_'+e.k,'알이 흔들려요!','금이 가고 있어요…','톡톡 두드리기');Snd.play('fan');await UI.prize('m_'+sid,`${josa(MONS[sid].name,'이','가')} 태어났어요!`,own?`이미 친구가 있어서 ${MONS[sid].name}의 경험치가 올랐어요.`:MONS[sid].info);
    if(own)await evolveCheck(own);await showUps(ups);G.scene.refreshPet();G.map==='egg'&&MODES.egg.hud();
  }
}

/* 엉뚱 목장: 길을 지나가는 엉뚱 친구를 집으로. 상대 집에서 데려올 수도 있음 */
MODES.silly={
  enter(w){this.playing=false;this.w=w;this.bcarry=null;this.mine=[];this.his=[];this.run=[];this.carry=null;const slots=y=>[-150,-90,-30,30,90,150].map(d=>{w.put('o_pad0',450+d,y,56,-40);return{x:450+d,y,m:null}});
    this.A=slots(910);this.B=slots(330);w.label(450,872,'내 집','#c9f7b0',20);w.label(450,280,'콩이네 집','#ffd0a0',20);this.bot=w.person('n_kongi',450,390);this.bot.v='f';this.btag=w.label(450,300,'콩이','#ffe9a8',15);
    w.hold(async()=>{await wait(500);if(!S.sillySeen){await UI.say('f_kongi',NPC.kongi,['여긴 엉뚱 목장! 길에 엉뚱 친구들이 지나가지.','친구에게 닿으면 번쩍 들 수 있어. 내 집으로 데려가면 점수!','상대 집에서 몰래 데려와도 돼. 나도 네 집에 갈 거야. 나를 톡 건드리면 놓치지롱!']);S.sillySeen=true;save()}await this.start()})},
  async start(){let n=0;if(!await UI.open(`<h2>${ico('s_donut',44)}엉뚱 목장</h2><p>70초 동안 콩이보다 점수를 많이 모으면 이겨요. 먼저 문제 3개를 풀면 맞힌 만큼 발이 빨라져요!</p><div class="btns two"><button class="btn plain" data-v="">구경만</button><button class="btn" data-v="1">시작!</button></div>`)){return}
    for(let i=0;i<3;i++)if(await ask(`준비 운동 ${i+1}/3`))n++;for(const m of[...this.run,...this.A.map(s=>s.m),...this.B.map(s=>s.m)])if(m)this.w.drop(m);this.A.concat(this.B).forEach(s=>s.m=null);this.run=[];this.carry=this.bcarry=null;this.w.slow=.95+n*.1;this.time=70;this.next=0;this.stun=0;this.goal=null;this.playing=true;toast(`준비, 시작! 속도 +${n*10}%`)},
  pts(a){return a.reduce((s,x)=>s+(x.m&&x.m!==this.carry&&x.m!==this.bcarry?SILLY[x.m.sid].pt:0),0)},
  label(){return this.playing?null:['s_donut','시작']},
  act(w){if(!this.playing)w.hold(()=>this.start())},
  take(m){for(const s of[...this.A,...this.B])if(s.m===m)s.m=null;this.run=this.run.filter(x=>x!==m)},
  tick(w,dt){const h=w.hero,b=this.bot;if(!this.playing){w.pose(b,false,dt);for(const s of this.A.concat(this.B))if(s.m)w.poseMob(s.m,dt);return}
    this.time-=dt;this.next-=dt;this.stun-=dt;if(this.next<0){this.next=1.7;const r=Math.random(),k=pick(Object.keys(SILLY).filter(k=>SILLY[k].pt===(r<.5?1:r<.82?2:3))),m=w.mob('s_'+k,30,620+rnd(-28,28),62,{sid:k});m.tag=w.label(0,0,SILLY[k].pt+'점',SILLY[k].pt===3?'#ffe48a':'#fff',15);this.run.push(m)}
    for(const m of this.run.slice()){m.vx=72;m.x+=72*dt;w.poseMob(m,dt,9);if(m.x>880){this.run=this.run.filter(x=>x!==m);w.drop(m)}}
    for(const s of this.A.concat(this.B))if(s.m){s.m.x=s.x;s.m.y=s.y-6;w.poseMob(s.m,dt)}
    const lift=(m,p)=>{m.lift=62;m.vx=0;m.x=p.x;m.y=p.y;w.poseMob(m,dt,0)};
    if(this.carry){lift(this.carry,h);const s=this.A.find(s=>!s.m);if(h.y>840&&h.x>250&&h.x<650){if(s){const m=this.carry;this.carry=null;m.lift=0;s.m=m;S.dex['s_'+m.sid]=1;w.float(s.x,s.y-50,`+${SILLY[m.sid].pt}`,'#c9f7b0');Snd.play('coin')}else toast('집이 꽉 찼어요! 낮은 점수 친구를 내보내요.')}}
    else if(this.A.some(s=>!s.m)){const m=[...this.run,...this.B.map(s=>s.m)].find(m=>m&&m!==this.bcarry&&dist(m,h)<42);if(m){this.take(m);this.carry=m;Snd.play('jump',.3)}}
    else{const low=this.A.reduce((a,s)=>SILLY[s.m.sid].pt<SILLY[a.m.sid].pt?s:a),m=this.run.find(m=>dist(m,h)<42&&SILLY[m.sid].pt>SILLY[low.m.sid].pt);if(m){w.drop(low.m);low.m=null;this.take(m);this.carry=m;Snd.play('jump',.3)}}
    // 콩이
    let tx=450,ty=400;if(this.stun>0){w.pose(b,false,dt);b.spr.setAngle(Math.sin(w.t*20)*6)}else{b.spr.setAngle(0);
      if(this.bcarry){lift(this.bcarry,b);if(b.y<415){const s=this.B.find(s=>!s.m);if(s){this.bcarry.lift=0;s.m=this.bcarry}else w.drop(this.bcarry);this.bcarry=null;this.goal=null;this.rest=1.4}}
      else if(this.B.some(s=>!s.m)){const all=[...this.run,...this.A.map(s=>s.m)].filter(m=>m&&m!==this.carry);if(!this.goal||!all.includes(this.goal))this.goal=Math.random()<.2&&this.A.some(s=>s.m)?pick(this.A.filter(s=>s.m)).m:pick(this.run.filter(m=>m.x<560).concat(this.run.slice(-1)))||null;
        if(this.goal){tx=this.goal.x+(this.run.includes(this.goal)?30:0);ty=this.goal.y;if(dist(this.goal,b)<40){this.take(this.goal);this.bcarry=this.goal;this.goal=null}}}
      this.rest=(this.rest||0)-dt;const d=Math.hypot(tx-b.x,ty-b.y);if(d>6&&this.rest<0){const s=112*(this.bcarry?.85:1);w.turn(b,tx-b.x,ty-b.y);w.step(b,(tx-b.x)/d*s*dt,(ty-b.y)/d*s*dt)}w.pose(b,d>6,dt);
      if(this.bcarry&&dist(b,h)<44){const m=this.bcarry;this.bcarry=null;m.lift=0;m.y=620;m.x=Math.max(60,Math.min(780,m.x));this.run.push(m);this.stun=1.6;w.float(b.x,b.y-90,'앗!','#ff8f8f');Snd.play('hit')}}
    this.btag.setPosition(b.x,b.y-88);const p=this.pts(this.A),q=this.pts(this.B);score(`나 ${p} : ${q} 콩이 · ${Math.ceil(Math.max(0,this.time))}초`);
    if(this.time<=0){this.playing=false;w.slow=1;if(this.carry){w.drop(this.carry);this.carry=null}if(this.bcarry){w.drop(this.bcarry);this.bcarry=null}score('');save();
      w.hold(async()=>{if(p>q){S.sillyWin=(S.sillyWin||0)+1;const ups=award({xp:20});Snd.play('fan');await UI.prize('s_ice',`${p} : ${q} 승리!`,`엉뚱 친구를 잔뜩 모았어요. (${Math.min(3,S.sillyWin)}/3승)`);await showUps(ups);await dailyWin('silly');if(S.sillyWin>=3)await clearZone('silly')}else await UI.prize('f_kongi',`${p} : ${q}`,p===q?'비겼어요! 한 번 더 해 볼까요?':'콩이가 이겼어요. 다음엔 꼭 이겨요!','확인');await this.start()})}},
  leave(w){this.playing=false;w.slow=1}
};

/* 라이벌 경기장: 물풍선 1대1. 물풍선은 문제를 풀어 채움 */
const RIVALS=[{id:'r1',name:'시원이',hp:3,sp:105,rate:1.9,ball:210},{id:'r2',name:'번쩍이',hp:4,sp:135,rate:1.5,ball:240},{id:'r3',name:'그림자 대장',hp:5,sp:155,rate:1.25,ball:270}];
MODES.rival={
  enter(w){this.playing=false;this.shots=[];this.foe=null;w.hold(async()=>{await wait(500);if(!S.rivalSeen){await UI.say('f_ref',NPC.ref,['라이벌 경기장에 온 걸 환영해! 물풍선으로 겨루는 곳이지.',PC?'움직이면서 <b>마우스로 클릭</b>한 곳에 던져 봐! 스페이스바는 자동 조준이야. 상자 뒤에 숨으면 안전해!':'<b>던지기</b>를 누르면 라이벌 쪽으로 날아가. 상자 뒤에 숨으면 안전해!','물풍선이 떨어지면 문제를 풀어 채울 수 있어.']);S.rivalSeen=true;save()}await this.choose(w)})},
  async talk(w,n){if(n.id==='ref'&&!this.playing)await this.choose(w)},
  async choose(w){const lv=S.rivalLv||0,v=await UI.open(`<h2>${ico('balloon',40)}누구와 겨룰까요?</h2>${RIVALS.map((r,i)=>`<button class="card" data-v="${i}" ${i<=lv?'':'disabled'}>${ico('f_'+r.id,80)}<span><b>${r.name}</b><span class="dim">${i<=lv?`하트 ${r.hp}개${i<lv?', 이겼어요!':''}`:'앞의 라이벌을 먼저 이겨요'}</span></span></button>`).join('')}`,{x:true});if(v===null)return;this.begin(w,+v)},
  begin(w,i){this.clean();const r=this.r=RIVALS[i];this.i=i;w.hero.x=430;w.hero.y=880;this.foe=w.person('n_'+r.id,430,260);this.tag=w.label(430,170,r.name,'#ffd0d0',17);this.hp=3;this.fhp=r.hp;this.ammo=3;this.cd=1.5;this.my=0;this.inv=0;this.finv=0;this.wt=0;this.playing=true;w.grace=1;toast('준비, 시작!')},
  clean(){G.scene.cameras.main.setFollowOffset(0,40);this.shots.forEach(s=>s.spr.destroy());this.shots=[];if(this.foe){this.foe.spr.destroy();this.foe.sh.destroy();this.tag.destroy();this.foe=null}},
  label(){return this.playing?this.ammo?['balloon',`던지기 ${this.ammo}`]:['spark','문제 풀기']:null},
  toss(w,a,b,mine,sp){const dx=b.x-a.x,dy=b.y-a.y,d=Math.hypot(dx,dy)||1;this.shots.push({mine,x:a.x,y:a.y,vx:dx/d*sp,vy:dy/d*sp,t:3.2,spr:w.put(mine?'balloon':'balloonR',a.x,a.y,28)});Snd.play('swing',.35)},
  act(w,aim){if(!this.playing)return;if(!this.ammo)return w.hold(async()=>{const ok=await ask('물풍선 채우기');this.ammo=ok?4:1;toast(ok?'물풍선 4개!':'물풍선 1개만 채웠어요.')});if(this.my>0)return;this.my=.45;this.ammo--;this.toss(w,w.hero,aim||{x:this.foe.x+(this.fvx||0)*.35,y:this.foe.y+(this.fvy||0)*.35},true,330)},
  tick(w,dt){if(!this.playing)return;const h=w.hero,f=this.foe,r=this.r;const cm=w.cameras.main,lim=cm.height/cm.zoom/2-120;cm.setFollowOffset(0,Math.max(-lim,Math.min(lim,(h.y-f.y)/2)));this.my-=dt;this.cd-=dt;this.inv-=dt;this.finv-=dt;this.wt-=dt;
    if(this.wt<0){this.wt=.6+Math.random()*.8;const d=dist(f,h),a=Math.atan2(h.y-f.y,h.x-f.x)+(d>330?Math.random()-.5:d<190?Math.PI+Math.random()-.5:(Math.random()<.5?1.5:-1.5));this.fvx=Math.cos(a)*r.sp;this.fvy=Math.sin(a)*r.sp}
    if(!w.step(f,this.fvx*dt,this.fvy*dt))this.wt=0;w.turn(f,h.x-f.x,h.y-f.y);w.pose(f,true,dt);f.spr.setAlpha(this.finv>0&&Math.floor(w.t*14)%2?.4:1);h.spr.setAlpha(this.inv>0&&Math.floor(w.t*14)%2?.4:1);this.tag.setPosition(f.x,f.y-88);
    if(this.cd<0){this.cd=r.rate*(.8+Math.random()*.4);this.toss(w,f,{x:h.x+rnd(-30,30),y:h.y+rnd(-30,30)},false,r.ball)}
    for(const s of this.shots.slice()){s.t-=dt;s.x+=s.vx*dt;s.y+=s.vy*dt;s.spr.setPosition(s.x,s.y-22).setDepth(s.y+20).setAngle(w.t*300%360);const T=s.mine?f:h,box=w.M.obj.some(o=>o[0]==='crate'&&Math.abs(o[1]-s.x)<32&&s.y>o[2]-34&&s.y<o[2]+8),hit=dist(s,T)<28&&(s.mine?this.finv:this.inv)<=0;
      if(hit||box||s.t<0){this.shots=this.shots.filter(x=>x!==s);s.spr.destroy();w.burst(s.x,s.y-22,s.mine?0x5bc0f5:0xff7f8f,12);if(hit){Snd.play('hit');if(s.mine){this.fhp--;this.finv=.8}else{this.hp--;this.inv=1.1}}}}
    const H=(n,m)=>'●'.repeat(Math.max(0,n))+'○'.repeat(m-Math.max(0,n));score(`<span style="color:#2a7fc8">나 ${H(this.hp,3)}</span> &nbsp; <span style="color:#c02840">${H(this.fhp,r.hp)} ${r.name}</span>`);
    if(this.hp<=0||this.fhp<=0){this.playing=false;h.spr.setAlpha(1);score('');const win=this.fhp<=0;w.hold(async()=>{if(win){const first=this.i>=(S.rivalLv||0);S.rivalLv=Math.max(S.rivalLv||0,this.i+1);const ups=award({xp:first?30:12});Snd.play('fan');await UI.prize('f_'+r.id,'승리!',`${josa(r.name,'을','를')} 이겼어요!`);await showUps(ups);await dailyWin('rival');if(S.rivalLv>=3)await clearZone('rival')}else await UI.prize('f_'+r.id,'아쉬워요!',`${josa(r.name,'이','가')} 이겼어요. 다시 도전해요!`,'확인');this.clean();await this.choose(w)})}},
  leave(){this.playing=false;this.shots=[];this.foe=null}
};

/* 물결 마을 낚시터: 문제로 미끼를 얻고, 초록 칸에서 당겨 물고기를 낚습니다. */
MODES.harbor={
  enter(w){for(const x of[420,720])for(let y=720;y<1010;y+=27)w.put('o_plank',x,y,112,-60);
    this.spots=w.M.spots.map(([x,y,bx,by])=>{const ring=w.add.ellipse(bx,by,70,26).setStrokeStyle(4,0xffffff,.8).setDepth(-40);if(!reduce)w.tweens.add({targets:ring,scale:1.4,alpha:.1,duration:1500,repeat:-1});const f=w.put('fi_piram',bx,by+16,46,-45).setAlpha(.45);w.tweens.add({targets:f,x:bx+16,yoyo:true,repeat:-1,duration:1700});w.put('rod',x+34,y-6,40);return{x,y,bx,by}})},
  spot(w){return this.spots.find(s=>dist(s,w.hero)<75)},
  label(w){return this.spot(w)?['rod','낚시하기']:null},
  act(w){const s=this.spot(w);if(s)return w.hold(()=>fishWin(w,s))}
};
async function fishWin(w,s){
  for(;;){
    const v=await UI.open(`<h2>${ico('rod',40)}${s?'낚시하기':'미끼 얻기'}</h2><p>문제 3개를 풀면 맞힌 만큼 미끼를 얻어요.${s?'':' 미끼를 얻은 뒤 부두 끝에서 낚시해요!'}</p>${Object.entries(BAITS).map(([k,b])=>{const n=S.baits[k]||0;return`<div class="bait"><div class="cell">${ico('b_'+k,46)}</div><div><strong>${b.name} ${n}개</strong><small>문제 ${b.level}<br>금화 ${Math.min(...b.pool.map(f=>FISH[f].gold))}~${Math.max(...b.pool.map(f=>FISH[f].gold))}${b.star?`, 별 ${b.star}`:''}</small></div><div class="bb"><button class="btn plain" data-v="q${k}">문제 풀기</button>${s?`<button class="btn blue" data-v="c${k}" ${n?'':'disabled'}>던지기</button>`:''}</div></div>`}).join('')}`,{x:true});
    if(!v)return;const k=v.slice(1);if(v[0]==='q')await baitMission(k);else await cast(w,s,k);
  }
}
async function baitMission(k){
  const b=BAITS[k];let n=0;
  for(let i=0;i<3;i++){const r=await ask(`${b.name} 얻기 ${i+1}/3`,{x:true,tier:b.tier});if(r===null)break;if(r){n++;S.baits[k]=(S.baits[k]||0)+1;save()}}
  if(n){Snd.play('fan');await UI.prize('b_'+k,`${b.name} ${n}개!`,'이제 물고기를 낚아 볼까요?')}
}
let FS=null; /* 당기기 상태 */
async function cast(w,s,k){
  const b=BAITS[k];S.baits[k]--;save();Snd.play('swing',.35);w.turn(w.hero,s.bx-w.hero.x,s.by-w.hero.y);
  const line=w.add.graphics().setDepth(8e4),bob=w.put('bob',s.bx,s.by+6,30,8.1e4),hx=w.hero.x+18,hy=w.hero.y-46;
  line.lineStyle(3,0x7a4a30).lineBetween(w.hero.x+6,w.hero.y-22,hx,hy).lineStyle(1.6,0xffffff,.9).lineBetween(hx,hy,s.bx,s.by-18);
  const cam=w.cameras.main;cam.setFollowOffset(0,-150);const tw=w.tweens.add({targets:bob,y:s.by+11,yoyo:true,repeat:-1,duration:600});let raf=0;
  const hits=+await UI.open(`<div class="center"><p class="big" id="fmsg" style="font-size:24px">물고기를 기다려요…</p><div id="gauge"><b></b><i></i></div><div class="pips"><i></i><i></i><i></i></div><div class="btns"><button class="btn blue pull" disabled>당기기!<kbd>스페이스</kbd></button></div></div>`,{low:true,setup(u,fin){
    const g=u.querySelector('#gauge'),z=g.querySelector('b'),m=g.querySelector('i'),btn=u.querySelector('.pull'),pips=u.querySelectorAll('.pips i');let hit=0,tries=0,t0=0,lock=false;
    const place=()=>{FS.zone=[Math.random()*(1-b.zone),b.zone];z.style.left=FS.zone[0]*100+'%';z.style.width=b.zone*100+'%'};
    FS={pos:0,zone:[0,0],on:false};g.style.visibility='hidden';
    const step=t=>{if(!FS)return;if(!t0)t0=t;const p=(t-t0)/1000*b.sp%2;if(!lock){FS.pos=p<1?p:2-p;m.style.left=FS.pos*100+'%'}raf=requestAnimationFrame(step)};
    setTimeout(()=>{if(!FS)return;tw.timeScale=4;w.float(s.bx,s.by-20,'왔다!','#ffe48a');Snd.play('jump');$('fmsg').textContent='초록 칸에 오면 당겨요!';g.style.visibility='';btn.disabled=false;FS.on=true;place();raf=requestAnimationFrame(step)},1200+Math.random()*1300);
    btn.addEventListener('click',()=>{if(lock||!FS||!FS.on)return;lock=true;const ok=FS.pos>=FS.zone[0]&&FS.pos<=FS.zone[0]+FS.zone[1];pips[tries++].className=ok?'on':'miss';if(ok)hit++;Snd.play(ok?'hit':'swing',.4);$('fmsg').textContent=ok?'좋아요!':'앗, 빗나갔어요!';FS.on=false;
      setTimeout(()=>{if(tries===3)return fin(String(hit));place();lock=false;FS.on=true},550)});
  }});
  cancelAnimationFrame(raf);FS=null;line.destroy();tw.remove();bob.destroy();cam.setFollowOffset(0,40);
  if(!hits){Snd.play('no');await UI.prize('b_'+k,'놓쳤어요!','물고기가 미끼만 먹고 도망갔어요. 다시 해 봐요!','확인');return}
  w.burst(s.bx,s.by,0x9fe3ff,14);const lucky=k==='live'?Math.random():1;
  if(lucky<.12){const own=S.mons.find(m=>m.sid==='byeolga');S.dex.byeolga=1;if(own)gainMonXp(own,40);else S.mons.push(newMon('byeolga',8));save();Snd.play('fan');await UI.prize('m_byeolga','별가오리를 만났어요!',own?'이미 친구라서 경험치가 올랐어요.':'바다의 별이 새 친구가 되었어요!');return}
  if(lucky<.27){const ups=award({gold:80,star:5});hud();Snd.play('fan');await UI.prize('chest0','바닷속 보물상자!','별 5개와 금화 80개가 들어 있어요!');await showUps(ups);return}
  const id=pick(b.pool),F=FISH[id],size=Math.round(F.cm[0]+(F.cm[1]-F.cm[0])*Math.min(1,(hits-1)/3+Math.random()*.34)),old=S.fish[id],gold=Math.max(1,Math.round(F.gold*(.6+hits*.2)));
  S.fish[id]={n:(old?old.n:0)+1,best:Math.max(old?old.best:0,size)};const ups=award({gold,star:b.star,xp:4+b.tier*5});hud();Snd.play('fan');
  await UI.prize('fi_'+id,`${F.name} ${size}cm!`,`${old?size>old.best?'<b>최고 기록이에요!</b><br>':'':'<b>처음 낚은 물고기예요!</b><br>'}금화 ${gold}개${b.star?`와 별 ${b.star}개`:''}를 받았어요.`);
  await showUps(ups);await dailyWin('harbor');if(Object.keys(S.fish).length>=ZONES.harbor.need)await clearZone('harbor');
}
