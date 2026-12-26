/* 게임 내용: 여기 숫자와 문장만 고치면 보상, 퀘스트, 장비가 바뀝니다. 문제는 questions.js 에 있습니다. */
const VERSION={n:200,name:'2.0',notes:['네 가지 테마: 모험의 숲, 알 구출 섬, 엉뚱 목장, 라이벌 경기장','몬스터 친구와 함께하는 문제 풀이 전투','또렷한 글씨와 새 그림','아이디 접속, 이름 짓기, 자동 저장']};
const HEROES={
  boy:{name:'하루',trait:'힘센 용사',desc:'몬스터 공격 +1',atk:1},
  girl:{name:'나래',trait:'튼튼 용사',desc:'몬스터 체력 +4',hp:4},
  sea:{name:'바다',trait:'날쌘 용사',desc:'더 빨리 걸어요',spd:1.15},
  star:{name:'별이',trait:'똑똑 용사',desc:'경험치 10% 더',xp:1.1}
};
const WEAPONS={
  stick:{name:'나무 막대',atk:0,price:0},
  sword:{name:'빨간 검',atk:2,price:60},
  katana:{name:'바람 검',atk:4,price:160},
  big:{name:'용사의 큰 검',atk:7,price:320}
};
const OUTFITS={
  cloth:{name:'여행 옷',def:0,hp:0,price:0},
  ninja:{name:'파란 닌자 옷',def:1,hp:4,price:90},
  knight:{name:'기사 갑옷',def:2,hp:8,price:220},
  gold:{name:'황금 갑옷',def:3,hp:14,price:null}
};
const POTION={name:'회복약',heal:25,price:15};
const needXp=lv=>30+lv*20+(lv-1)*(lv-1)*8;            // 용사가 다음 레벨까지 필요한 경험치
const monNeed=lv=>10+lv*8;                             // 몬스터가 다음 레벨까지 필요한 경험치
const penalty=()=>20+S.lv*5;                           // 퀘스트를 포기하면 줄어드는 경험치

/* 쿠폰과 금화는 퀘스트, 레벨 업, 지역 클리어, 이벤트에서만 나옵니다. */
const LEVEL_GIFTS={
  2:{icon:'pad',text:'게임 10분 쿠폰',coupon:['pad',10]},
  3:{icon:'coin0',text:'금화 50개',gold:50},
  4:{icon:'tv',text:'TV 20분 쿠폰',coupon:['tv',20]},
  5:{icon:'h_gold',text:'황금 갑옷',outfit:'gold'},
  6:{icon:'pad',text:'게임 20분 쿠폰',coupon:['pad',20]}
};
const giftFor=lv=>LEVEL_GIFTS[lv]||(lv%2?{icon:'tv',text:'TV 10분 쿠폰',coupon:['tv',10]}:{icon:'pad',text:'게임 10분 쿠폰',coupon:['pad',10]});
const ZONES={
  forest:{name:'속삭임 숲',need:10,gold:60,coupon:['pad',10],mons:['mallang','beoseot','kkambak','neogu'],grass:['jjirit','kong','hwarong','pong'],lv:[2,6]},
  pond:{name:'왕개구리 연못',gold:200,coupon:['tv',30]},
  egg:{name:'알 구출 섬',gold:60,coupon:['pad',10]},      // 알 3개 구출
  silly:{name:'엉뚱 목장',gold:60,coupon:['tv',10]},       // 3번 승리
  rival:{name:'라이벌 경기장',gold:80,coupon:['pad',10]}   // 라이벌 3명 승리
};
const EVENT={gold:30,coupon:['pad',5]};               // 매일 마을 어딘가에 숨는 보물상자

/* 퀘스트. study: 문제 풀기, mission: 집에서 하는 일. 둘 다 부모님 비밀번호로 끝납니다. */
const QUESTS={
  q1:{main:true,kind:'study',npc:'chief',title:'숲으로 가는 문',task:()=>'공부 문제 5개 맞히기',xp:65,gold:70,coupon:['pad',10],opens:'forest',openText:'숲으로 가는 길이 열렸어요!'},
  q2:{main:true,kind:'mission',npc:'monk',title:'연못으로 가는 문',task:()=>`책 ${S.grade==2?10:20}분 읽고 부모님께 이야기해 드리기`,xp:80,gold:100,coupon:['tv',10],opens:'pond',openText:'연못으로 가는 길이 열렸어요!'},
  d1:{kind:'study',npc:'sol',title:'오늘의 문제',task:()=>'공부 문제 5개 맞히기',xp:30,gold:30,coupon:['pad',5]},
  d2:{kind:'mission',npc:'sol',title:'내 방 정리',task:()=>'방바닥과 책상 깨끗이 치우기',xp:30,gold:40,coupon:['tv',5]},
  d3:{kind:'mission',npc:'sol',title:'튼튼 용사',task:()=>`줄넘기 ${S.grade==2?50:100}번 하기`,xp:30,gold:40,coupon:['pad',5]}
};
const STUDY_COUNT=5;
const couponName=([k,m])=>`${k==='tv'?'TV':'게임'} ${m}분 쿠폰`;

/* 계정과 저장. 모두 이 기기 안에만 저장됩니다. */
const store={get(k){try{return JSON.parse(localStorage.getItem(k))}catch(e){return null}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v));return true}catch(e){return false}},del(k){try{localStorage.removeItem(k)}catch(e){}}};
const ACC='hero2-accounts',AUTO='hero2-auto';
let USER=null;
const today=()=>{const d=new Date();return d.getFullYear()+'-'+(d.getMonth()+1)+'-'+d.getDate()};
const fresh=()=>({hero:'boy',name:'',grade:2,pin:'',lv:1,xp:0,gold:10,pots:2,weapon:'stick',outfit:'cloth',own:['stick','cloth'],mons:[],dex:{},q:{},coupons:[],cid:0,open:{},wins:0,clear:{},eggs:[],daily:{},boss:false,map:'village',pos:null,event:'',met:false,snd:true});
let S=fresh();
const save=()=>USER&&S.pin?store.set('hero2-save:'+USER,S):false;
const load=id=>{const d=store.get('hero2-save:'+id);return d&&d.pin?{...fresh(),...d}:null};
const hash=t=>{let h=5381;for(const c of'용사'+t)h=(h*33^c.charCodeAt(0))>>>0;return h.toString(36)};
const hex=b=>[...new Uint8Array(b)].map(x=>x.toString(16).padStart(2,'0')).join('');
async function pwHash(pw,salt){const k=await crypto.subtle.importKey('raw',new TextEncoder().encode(pw),'PBKDF2',false,['deriveBits']);return hex(await crypto.subtle.deriveBits({name:'PBKDF2',hash:'SHA-256',salt:new TextEncoder().encode(salt),iterations:100000},k,256))}
async function setPassword(id,pw){const a=store.get(ACC)||{},salt=hex(crypto.getRandomValues(new Uint8Array(16)));a[id]={salt,hash:await pwHash(pw,salt)};return store.set(ACC,a)}
async function checkPassword(id,pw){const a=(store.get(ACC)||{})[id];return!!a&&await pwHash(pw,a.salt)===a.hash}

/* 매일 퀘스트는 날짜가 바뀌면 다시 할 수 있습니다. */
function qs(id){
  const q=S.q[id]||(S.q[id]={st:'new',n:0,miss:0,day:today()});
  if(!QUESTS[id].main&&q.st==='done'&&q.day!==today())Object.assign(q,{st:'new',n:0,miss:0,day:today()});
  return q;
}

/* 몬스터 능력 */
const newMon=(sid,lv)=>{const m={sid,lv,xp:0,hp:0};m.hp=monMax(m);return m};
const monMax=m=>MONS[m.sid].hp+m.lv*3+(OUTFITS[S.outfit].hp+(HEROES[S.hero].hp||0));
const monAtk=m=>MONS[m.sid].atk+m.lv+WEAPONS[S.weapon].atk+(HEROES[S.hero].atk||0);
const healAll=()=>S.mons.forEach(m=>m.hp=monMax(m));
const addCoupon=(kind,min)=>S.coupons.push({id:++S.cid,kind,min,used:false});
/* 보상을 한 번에 저장한 뒤 화면을 보여 줘서, 도중에 꺼도 잃어버리지 않습니다. */
function award({xp=0,gold=0,coupon}){
  S.gold+=gold;if(coupon)addCoupon(...coupon);S.xp+=Math.round(xp*(HEROES[S.hero].xp||1));const ups=[];
  while(S.xp>=needXp(S.lv)){S.xp-=needXp(S.lv);S.lv++;const g=giftFor(S.lv);if(g.coupon)addCoupon(...g.coupon);if(g.gold)S.gold+=g.gold;if(g.outfit&&!S.own.includes(g.outfit))S.own.push(g.outfit);ups.push([S.lv,g])}
  save();return ups;
}
