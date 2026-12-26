/* 문제 만들기 */
const rnd=(a,b)=>a+Math.floor(Math.random()*(b-a+1)),pick=a=>a[rnd(0,a.length-1)];
const shuffle=a=>{for(let i=a.length-1;i>0;i--){const j=rnd(0,i);[a[i],a[j]]=[a[j],a[i]]}return a};
const near=(n,...d)=>d.map(x=>n+x).filter(x=>x>0);
const KO2=[
  ['바르게 쓴 말은 무엇일까요?','깨끗이','깨끄시','깨끗히','깨끝이'],
  ['"신발 끈을 ○○." 알맞은 말은?','묶다','묵다','뭌다','묻다'],
  ['"동생이 감기에 걸려 약을 ○○." 알맞은 말은?','먹었다','머것다','먹엇다','멋었다'],
  ['"문을 꼭 ○○." 알맞은 말은?','닫다','닷다','닿다','닺다'],
  ['흉내 내는 말이 알맞은 것은?','토끼가 깡충깡충','거북이가 깡충깡충','토끼가 엉금엉금','오리가 엉금엉금']
];
const KO4=[
  ['바르게 쓴 말은 무엇일까요?','며칠','몇일','몇 일','며츨'],
  ['바르게 쓴 말은 무엇일까요?','설거지','설겆이','설걷이','설겄이'],
  ['"밥 먹고 ○○ 갈게." 알맞은 말은?','금세','금새','금쎄','금셰'],
  ['"친구에게 비밀을 지키라고 ○○했다." 알맞은 말은?','신신당부','동문서답','일석이조','우왕좌왕'],
  ['"가는 말이 고와야 ○○." 이어질 말은?','오는 말이 곱다','발 없는 말이 천 리 간다','소 잃고 외양간 고친다','티끌 모아 태산']
];
const GEN={
  2:[
    ()=>{const a=rnd(15,58),b=rnd(14,39),n=a+b;return[`${a} + ${b} = ?`,n,near(n,10,-10,1,-1,2)]},
    ()=>{const a=rnd(41,95),b=rnd(13,38),n=a-b;return[`${a} - ${b} = ?`,n,near(n,10,-10,1,-1,2)]},
    ()=>{const a=rnd(2,9),b=rnd(2,9),n=a*b;return[`${a} × ${b} = ?`,n,near(n,a,-a,1,-1,b)]},
    ()=>{const a=rnd(3,9),b=rnd(2,9);return[`${a} × □ = ${a*b}\n□에 알맞은 수는?`,b,near(b,1,2,-1,3)]},
    ()=>{const m=rnd(1,4),c=rnd(11,95);return[`${m} m ${c} cm는\n몇 cm일까요?`,m*100+c+' cm',[m*10+c+' cm',m*1000+c+' cm',m*100+c+10+' cm']]},
    ()=>{const h=rnd(1,10),m=pick([10,20,30,40]),d=pick([30,40,50]),t=h*60+m+d,f=t=>`${Math.floor(t/60)}시${t%60?` ${t%60}분`:''}`;return[`${f(h*60+m)}에서\n${d}분이 지나면 몇 시일까요?`,f(t),[f(t+10),f(t-10),f(t+60)]]},
    ()=>{const[q,a,...w]=pick(KO2);return[q,a,w]}
  ],
  4:[
    ()=>{const a=rnd(112,389),b=rnd(2,6)*10,n=a*b;return[`${a} × ${b} = ?`,n,near(n,b,-b,100,-100,1000)]},
    ()=>{const b=rnd(12,28),q=rnd(4,9),r=rnd(1,b-1);return[`${b*q+r} ÷ ${b}의\n몫과 나머지는?`,`${q} … ${r}`,[`${q-1} … ${r}`,`${q} … ${r+1}`,`${q+1} … ${r}`]]},
    ()=>{const d=rnd(5,11),a=rnd(1,d-3),b=rnd(1,d-a-1);return[`${a}/${d} + ${b}/${d} = ?`,`${a+b}/${d}`,[`${a+b}/${d*2}`,`${a+b+1}/${d}`,`${Math.abs(a-b)||a+b+2}/${d}`]]},
    ()=>{const a=rnd(12,68),b=rnd(105,295),n=a*10+b,f=x=>(x/100).toFixed(2).replace(/0$/,'');return[`${(a/10).toFixed(1)} + ${f(b)} = ?`,f(n),[f(n+10),f(n-9),f(a+b)]]},
    ()=>{const a=rnd(5,14)*5,b=rnd(4,12)*5,n=180-a-b;return[`삼각형의 두 각이 ${a}°, ${b}°예요.\n나머지 한 각은?`,n+'°',[n+10+'°',n-5+'°',n+5+'°']]},
    ()=>{const a=rnd(12,98),b=rnd(1001,9899);return[`만이 ${a}개, 일이 ${b.toLocaleString()}개인 수는?`,(a*10000+b).toLocaleString(),[(a*1000+b).toLocaleString(),(a*100000+b).toLocaleString(),(a*10000+b+1000).toLocaleString()]]},
    ()=>{const[q,a,...w]=pick(KO4);return[q,a,w]}
  ]
};
let lastGen=-1;
function makeQuestion(){
  let g;do g=rnd(0,GEN[S.grade].length-1);while(g===lastGen);lastGen=g;
  const[q,a,w]=GEN[S.grade][g](),ans=String(a),o=[...new Set(shuffle(w.map(String)))].filter(x=>x!==ans).slice(0,3);
  return{q,ans,opts:shuffle([ans,...o])};
}

