/* 게임 내용: 여기 숫자와 문장만 고치면 보상, 퀘스트, 장비가 바뀝니다. 문제는 questions.js 에 있습니다. */
const VERSION={n:220,name:'2.2',notes:['새 마을 두 곳: 물결 마을과 눈꽃 마을','낚시터가 열렸어요! 미끼를 모아 물고기를 낚아요','영어, 위인, 나라 수도, 상식 문제가 새로 나와요','막힐 때는 전구 버튼으로 힌트 보기','더 보기 좋아진 몬스터 대결 화면']};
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

/* 별: 정답 1개 = 별 1개. 퀘스트, 레벨 업, 지역 클리어, 이벤트에서는 덤으로 더 받습니다. */
const LEVEL_GIFTS={3:{icon:'coin0',text:'별 10개와 금화 50개',star:10,gold:50},5:{icon:'h_gold',text:'별 10개와 황금 갑옷',star:10,outfit:'gold'}};
const giftFor=lv=>LEVEL_GIFTS[lv]||{icon:'star',text:'별 10개',star:10};
/* 처음 교환표: [종류, 시간(분), 필요한 별]. 게임 안 부모님 메뉴에서 바꿀 수 있습니다. */
const RATES=[['pad',10,20],['pad',30,50],['tv',10,20],['tv',30,50]],DAY_LIMIT=60;
const ZONES={
  forest:{name:'속삭임 숲',need:10,gold:60,star:20,mons:['mallang','beoseot','kkambak','neogu'],grass:['jjirit','kong','hwarong','pong'],lv:[2,6]},
  pond:{name:'왕개구리 연못',gold:200,star:30},
  egg:{name:'알 구출 섬',gold:60,star:20},        // 알 3개 구출
  silly:{name:'엉뚱 목장',gold:60,star:20},       // 3번 승리
  rival:{name:'라이벌 경기장',gold:80,star:20}    // 라이벌 3명 승리
};
Object.assign(ZONES,{
  harbor:{name:'물결 마을',need:8,gold:80,star:20},   // 물고기 8종류 낚기
  snow:{name:'눈꽃 마을'},
  field:{name:'눈꽃 동산',need:8,gold:100,star:20,mons:['nunsong','gunbam','solbang','orora'],grass:['nunsong','orora','jjirit','hwarong'],lv:[7,12]}
});
const HINT_COST=3;                         // 힌트 한 번에 드는 금화
/* 미끼: 문제를 맞힌 만큼 얻습니다. tier 는 문제 난이도, zone 은 당기기 초록 칸의 크기 */
const BAITS={
  worm:{name:'지렁이',tier:0,level:'쉬움',star:0,zone:.36,sp:.75,pool:['piram','bungeo','mangdung','boot']},
  dough:{name:'떡밥',tier:1,level:'보통',star:0,zone:.31,sp:.9,pool:['bungeo','ingeo','godeung','ojing']},
  super:{name:'슈퍼떡밥',tier:2,level:'어려움',star:1,zone:.27,sp:1.05,pool:['godeung','domi','yeoneo','muneo']},
  live:{name:'생미끼',tier:3,level:'아주 어려움',star:3,zone:.23,sp:1.2,pool:['muneo','chamchi','goldfish','shark']}
};
/* 물고기: gold 는 기본 금화, cm 는 크기 범위 */
const FISH={
  piram:{name:'피라미',gold:4,cm:[6,14]},bungeo:{name:'붕어',gold:6,cm:[12,30]},mangdung:{name:'망둥어',gold:5,cm:[10,22]},boot:{name:'낡은 장화',gold:1,cm:[24,28]},
  ingeo:{name:'잉어',gold:11,cm:[30,70]},godeung:{name:'고등어',gold:12,cm:[25,45]},ojing:{name:'오징어',gold:14,cm:[20,40]},
  domi:{name:'도미',gold:22,cm:[30,75]},yeoneo:{name:'연어',gold:25,cm:[50,95]},muneo:{name:'문어',gold:28,cm:[40,110]},
  chamchi:{name:'참치',gold:45,cm:[90,220]},goldfish:{name:'황금 잉어',gold:60,cm:[50,100]},shark:{name:'꼬마 상어',gold:55,cm:[80,180]}
};
const EVENT={gold:30,star:5};               // 매일 마을 어딘가에 숨는 보물상자

/* 퀘스트. study: 문제 풀기, mission: 집에서 하는 일. 끝내면 바로 보상을 받고, 기록은 부모님 메뉴에 남습니다. */
const QUESTS={
  q1:{main:true,kind:'study',npc:'chief',title:'숲으로 가는 문',task:()=>'공부 문제 5개 맞히기',xp:65,gold:70,star:5,opens:'forest',openText:'숲으로 가는 길이 열렸어요!'},
  q2:{main:true,kind:'mission',npc:'monk',title:'연못으로 가는 문',task:()=>`책 ${S.grade==2?10:20}분 읽고 부모님께 이야기해 드리기`,xp:80,gold:100,star:10,opens:'pond',openText:'연못으로 가는 길이 열렸어요!'},
  q3:{main:true,kind:'study',subj:'capital',npc:'captain',title:'눈꽃 마을 뱃길',task:()=>'나라 수도 문제 5개 맞히기',xp:90,gold:100,star:10,opens:'snow',openText:'눈꽃 마을로 가는 길이 열렸어요!'},
  d1:{kind:'study',npc:'sol',title:'오늘의 문제',task:()=>'공부 문제 5개 맞히기',xp:30,gold:30,star:5},
  d2:{kind:'mission',npc:'sol',title:'내 방 정리',task:()=>'방바닥과 책상 깨끗이 치우기',xp:30,gold:40,star:10},
  d3:{kind:'mission',npc:'sol',title:'튼튼 용사',task:()=>`줄넘기 ${S.grade==2?50:100}번 하기`,xp:30,gold:40,star:10},
  d4:{kind:'study',subj:'people',npc:'lib',snow:true,title:'위인전 탐험',task:()=>'위인 문제 5개 맞히기',xp:40,gold:40,star:5},
  d5:{kind:'study',subj:'english',npc:'eng',snow:true,title:'영어 교실',task:()=>'영어 단어 5개 맞히기',xp:40,gold:40,star:5}
};
const dailies=()=>Object.keys(QUESTS).filter(i=>!QUESTS[i].main&&(!QUESTS[i].snow||S.open.snow));
const STUDY_COUNT=5;
const couponName=([k,m])=>`${k==='tv'?'TV':'게임'} ${m}분`;

/* 계정과 저장. 모두 이 기기 안에만 저장됩니다. */
const store={get(k){try{return JSON.parse(localStorage.getItem(k))}catch(e){return null}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v));return true}catch(e){return false}},del(k){try{localStorage.removeItem(k)}catch(e){}}};
const ACC='hero2-accounts',AUTO='hero2-auto';
let USER=null;
const today=()=>{const d=new Date();return d.getFullYear()+'-'+(d.getMonth()+1)+'-'+d.getDate()};
const fresh=()=>({hero:'boy',name:'',grade:2,pin:'',lv:1,xp:0,gold:10,pots:2,weapon:'stick',outfit:'cloth',own:['stick','cloth'],mons:[],dex:{},q:{},stars:0,rates:null,limit:DAY_LIMIT,traded:{},log:[],coupons:[],cid:0,open:{},wins:0,fieldWins:0,fish:{},baits:{worm:2},clear:{},eggs:[],daily:{},boss:false,map:'village',pos:null,event:'',met:false,snd:true});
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
function award({xp=0,gold=0,star=0}){
  S.gold+=gold;S.stars+=star;S.xp+=Math.round(xp*(HEROES[S.hero].xp||1));const ups=[];
  while(S.xp>=needXp(S.lv)){S.xp-=needXp(S.lv);S.lv++;const g=giftFor(S.lv);S.stars+=g.star||0;if(g.gold)S.gold+=g.gold;if(g.outfit&&!S.own.includes(g.outfit))S.own.push(g.outfit);ups.push([S.lv,g])}
  save();return ups;
}
