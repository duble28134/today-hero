/* 게임 세계: 지도, 움직임 (Phaser 3). 단위는 화면 픽셀과 거의 같습니다. */
const reduce=matchMedia('(prefers-reduced-motion:reduce)').matches;
let PC=!window.HeroApp&&matchMedia('(hover:hover) and (pointer:fine)').matches;
const setPC=v=>{PC=v;document.body.classList.toggle('pc',v)};setPC(PC);
const keys={},stick={x:0,y:0,id:null};
/* 땅 모양: c=[c,x,y,가로반지름,세로반지름], l=[l,x1,y1,x2,y2,너비] */
const inShape=(s,x,y,p=0)=>{if(s[0]==='c')return((x-s[1])/(s[3]-p))**2+((y-s[2])/(s[4]-p))**2<=1;
  const[,a,b,c,d,w]=s,t=Math.max(0,Math.min(1,((x-a)*(c-a)+(y-b)*(d-b))/((c-a)**2+(d-b)**2||1)));return Math.hypot(x-a-t*(c-a),y-b-t*(d-b))<=w/2-p};
const MAPS={
  village:{w:1160,h:1720,base:'forest',start:[580,720],music:'m_village',
    area:[['c',580,680,450,430],['l',580,300,580,200,240],['l',200,680,130,680,240],['l',960,680,1030,680,240],['l',580,1040,580,1510,250],['l',250,1450,910,1450,250],['c',580,1270,300,230]],
    path:[['c',580,690,150,95],['l',580,690,580,250,70],['l',580,690,165,690,64],['l',580,690,995,690,64],['l',580,690,580,1500,64],['l',250,1455,910,1455,64],['c',580,1430,110,64],['l',380,520,480,650,46],['l',800,510,690,640,46]],
    water:[['c',800,900,100,62]],
    portal:[['pForest','forest',580,235,'모험의 숲'],['pEgg','egg',165,675,'알 구출 섬'],['pSilly','silly',995,675,'엉뚱 목장'],['pRival','rival',580,1505,'라이벌 경기장'],['pSea','harbor',250,1450,'물결 마을'],['pSnow','snow',910,1450,'눈꽃 마을']],
    obj:[['hall',370,515],['shopH',815,505],['home',330,950],['well',705,790],['barrel',925,515],['barrel',960,535],['sign',655,335],['lamp',500,600],['lamp',665,600],['lamp',500,800],['lamp',480,1090],['lamp',680,1090],['pink',240,520],['pink',930,860],['oak',470,900],['tree',690,1010],['pink',705,430],['fence',230,970],['fence',430,970],['lamp',480,1290],['lamp',680,1290],['sign',400,1390],['sign',760,1390],['barrel',340,1530],['pink',810,1560]],
    npc:[['chief',400,575],['shop',780,565],['sol',455,770]],hide:[[250,600],[900,790],[640,960],[420,1010],[860,600],[300,800],[480,420]]},
  forest:{w:1000,h:1900,base:'forest',dark:1,start:[500,1650],music:'m_forest',
    area:[['c',500,1690,240,150],['l',500,1690,330,1380,190],['c',320,1340,240,200],['l',320,1340,660,1080,200],['c',680,1040,240,210],['l',680,1040,380,700,190],['c',360,660,250,200],['l',360,660,520,340,190],['c',520,330,240,180],['l',520,330,520,130,180]],
    path:[['l',500,1800,500,1690,56],['l',500,1690,330,1360,56],['l',330,1360,660,1070,56],['l',660,1070,380,690,56],['l',380,690,520,340,56],['l',520,340,520,130,56]],water:[['c',200,1310,70,46],['c',800,1090,72,50]],
    portal:[['pForest','village',500,1830,'마을']],gate:{y:210,to:'pond',x:520},exit:[['pond',520,110]],
    obj:[['rock',650,1720],['rock',250,1480],['rock',820,930],['rock',190,700],['lamp',420,1650],['lamp',610,370],['sign',420,1760],['rock',690,280]],npc:[['monk',440,330]],
    mobs:[[330,1290],[430,1420],[220,1420],[620,1150],[760,970],[560,1000],[300,600],[450,740],[230,620],[600,400]],grass:[[390,1290],[440,1310],[250,1210],[790,1180],[740,1200],[600,930],[190,800],[480,600],[520,620]]},
  pond:{w:900,h:1100,base:'water',start:[450,860],music:'m_boss',area:[['c',450,460,330,270],['l',450,700,450,1060,170]],path:[['l',450,1050,450,560,56],['c',450,450,150,90]],water:[],
    portal:[['pForest','forest',450,1040,'숲']],obj:[['rock',230,360],['rock',680,380],['rock',250,570],['lamp',385,740],['lamp',515,740],['palm',640,590],['palm',300,300]],npc:[]},
  egg:{w:960,h:1700,base:'water',start:[480,1460],music:'m_forest',area:[['c',480,1440,330,190],['l',480,1440,480,1180,220],['c',480,1110,350,190],['l',480,1110,480,760,210],['c',480,690,350,190],['l',480,690,480,330,200],['c',480,290,320,180]],
    path:[['l',480,1420,480,300,54]],water:[['c',480,900,34,22],['c',480,505,34,22]],portal:[['pEgg','village',240,1500,'마을']],
    obj:[['palm',200,1390],['palm',760,1410],['palm',170,1060],['palm',800,1130],['palm',200,740],['palm',780,650],['palm',240,250],['palm',730,330],['crate',350,1080],['crate',610,1160],['crate',345,680],['crate',620,760],['crate',370,330],['rock',600,300]],npc:[['nest',660,1500]]},
  harbor:{w:1300,h:1560,base:'water',start:[330,560],music:'m_village',area:[['c',560,480,440,300],['l',900,520,1090,560,200],['l',420,680,420,960,112],['l',720,680,720,960,112]],
    path:[['l',230,490,850,570,62],['l',420,520,420,700,62],['l',720,540,720,700,62],['l',420,720,420,960,112],['l',720,720,720,960,112],['l',850,570,1090,560,62]],water:[],portal:[['pForest','village',230,480,'해맞이 마을']],
    obj:[['hutA',540,350],['hutB',790,410],['palm',180,600],['palm',935,640],['palm',360,290],['barrel',655,370],['barrel',680,390],['crate',560,700],['lamp',340,690],['lamp',800,690],['lamp',1000,490],['sign',610,560],['boat',990,900],['boat',170,960],['rock',1220,330]],
    npc:[['fisher',560,620],['captain',860,510]],spots:[[420,965,420,1090],[720,965,720,1090],[1130,570,1235,640]]},
  snow:{w:1200,h:1240,base:'snow',start:[330,690],music:'m_village',area:[['c',600,620,470,410],['l',600,330,600,250,240]],path:[['c',600,640,140,86],['l',220,620,600,640,62],['l',600,640,600,280,62],['l',390,500,540,600,46],['l',820,500,660,600,46]],water:[['c',420,870,110,58]],
    portal:[['pForest','village',220,610,'해맞이 마을'],['pSnow','field',600,300,'눈꽃 동산']],obj:[['lib',380,455],['school',830,455],['igloo',850,880],['snowman',700,780],['snowpine',240,420],['snowpine',960,700],['snowpine',600,950],['snowpine',215,790],['lamp',500,730],['lamp',710,560],['fence',960,560]],npc:[['lib',400,530],['eng',810,530]]},
  field:{w:1000,h:1500,base:'snow',start:[500,1185],music:'m_forest',area:[['c',500,1250,270,180],['l',500,1250,320,950,200],['c',330,900,250,200],['l',330,900,650,620,200],['c',660,560,260,220],['l',660,560,450,280,200],['c',450,260,260,180]],
    path:[['l',500,1360,500,1230,56],['l',500,1230,330,900,56],['l',330,900,660,570,56],['l',660,570,450,280,56]],water:[['c',790,480,60,38]],portal:[['pSnow','snow',500,1375,'눈꽃 마을']],
    obj:[['rock',650,1200],['snowman',360,1230],['rock',150,860],['snowman',560,190],['rock',800,680],['lamp',420,1130],['lamp',560,350]],npc:[],mobs:[[290,860],[430,960],[220,960],[600,640],[720,600],[560,500],[430,270],[340,210]],grass:[[420,850],[250,800],[760,640],[640,440],[520,270],[360,330]]},
  silly:{w:900,h:1240,base:'candy',start:[450,1000],music:'m_village',area:[['c',450,620,400,560]],path:[['l',-60,620,960,620,120]],water:[],portal:[['pSilly','village',190,960,'마을']],
    obj:[['pink',150,420],['pink',750,430],['oak',760,900],['fence',170,720],['fence',735,760],['fence',190,500],['fence',710,500],['lamp',240,740],['lamp',660,740]],npc:[]},
  rival:{w:860,h:1160,base:'night',start:[430,940],music:'m_boss',area:[['c',430,560,370,510]],path:[['c',430,560,290,390]],water:[],portal:[['pRival','village',165,800,'마을']],
    obj:[['crate',250,640],['crate',610,640],['crate',430,560],['crate',250,430],['crate',610,430],['lamp',120,560],['lamp',740,560]],npc:[['ref',680,870]]}
};
const LAND={forest:{bg:'#3f8f4a',edge:'#5a7a3a',lip:'#7a5a3a',top:'#8fd36a',hi:'#a5e07c',path:'#f0d3a0',rim:'#d9b277'},water:{bg:'#54b6ea',edge:'#e9d29a',lip:'#c9a766',top:'#8fd87a',hi:'#a9e693',path:'#f7e3b3',rim:'#dfc285'},
  candy:{bg:'#f7a8c9',edge:'#d977a4',lip:'#b95a88',top:'#bdeca0',hi:'#d3f5bb',path:'#ffe3b8',rim:'#f0b987'},night:{bg:'#39406f',edge:'#5a62a8',lip:'#262b52',top:'#8b93dc',hi:'#a2a9ea',path:'#c3c8f7',rim:'#757dcc'}};
LAND.snow={bg:'#9cc3e4',edge:'#b9d3ea',lip:'#7fa3c6',top:'#f3f9ff',hi:'#ffffff',path:'#dbe6f2',rim:'#bdd0e4'};
const TOWNS=['village','harbor','snow'];
/* 문을 지나 돌아왔을 때 서는 자리: BACK[도착][출발] */
const BACK={village:{forest:[580,320],egg:[165,765],silly:[995,765],rival:[580,1590],harbor:[250,1535],snow:[910,1535]},forest:{pond:[520,300]},snow:{field:[600,385]}};
const gateOpen=to=>/^(snow|field)$/.test(to)?S.open.snow:S.open.forest;
const npcState=id=>{const f=(...q)=>q.some(i=>qs(i).st!=='done')?(q.some(i=>['go','ready'].includes(qs(i).st))?'go':'new'):'done';return id==='chief'?(S.mons.length?qs('q1').st:'new'):id==='sol'?f('d1','d2','d3'):{monk:()=>qs('q2').st,captain:()=>qs('q3').st,lib:()=>f('d4'),eng:()=>f('d5'),shop:()=>'done',fisher:()=>'done'}[id]?.()||'new'};
const G={map:'village',scene:null};

class World extends Phaser.Scene{
  constructor(){super('world')}
  create(){G.scene=this;this.live=false;this.t=0;this.saveT=0;this.fit();addEventListener('resize',()=>this.fit());this.go('village',null,true)}
  fit(){
    const d=Math.min(window.devicePixelRatio||1,2.6),w=innerWidth,h=innerHeight,m=Math.min(w,h);this.dpr=d;
    this.scale.setZoom(1/d);this.scale.resize(Math.round(w*d),Math.round(h*d));Object.assign(this.game.canvas.style,{width:w+'px',height:h+'px'});this.cameras.main.setSize(Math.round(w*d),Math.round(h*d));
    const wide=w>h&&w>=760;let z=wide?Phaser.Math.Clamp(Math.min(w/1000,h/640),.8,1.8):Phaser.Math.Clamp(m/400,.8,1.8);if(this.M&&!wide)z=Math.max(z,w/this.M.w,h/this.M.h);const c=this.cameras.main;c.setZoom(z*d);
    if(this.M){const M=this.M,vw=Math.max(M.w,w/z),vh=Math.max(M.h,h/z);c.setBounds((M.w-vw)/2,(M.h-vh)/2,vw,vh).setBackgroundColor(LAND[M.base].bg)}
  }
  put(k,x,y,w,depth=y){const i=this.add.image(x,y,k).setOrigin(.5,1).setDepth(depth);i.setScale(w/i.width);return i}
  shadow(x,y,w){return this.add.ellipse(x,y,w,w*.34,0x1f2a1f,.22).setDepth(y-1)}
  label(x,y,t,c='#fff',s=17){return this.add.text(x,y,t,{fontFamily:'Jua',fontSize:s+'px',color:c,stroke:'#33262e',strokeThickness:5,resolution:this.dpr*1.3}).setOrigin(.5,1).setDepth(9e4)}
  float(x,y,t,c){const e=this.label(x,y,t,c,22);this.tweens.add({targets:e,y:y-46,alpha:0,duration:1000,onComplete:()=>e.destroy()})}
  burst(x,y,c=0xffe48a,n=10){for(let i=0;i<n;i++){const s=this.add.circle(x,y,4+Math.random()*4,c).setDepth(8.9e4),a=Math.random()*6.3,d=30+Math.random()*34;this.tweens.add({targets:s,x:x+Math.cos(a)*d,y:y+Math.sin(a)*d,scale:0,duration:500,ease:'Quad.easeOut',onComplete:()=>s.destroy()})}}
  go(name,at,demo){
    this.mode&&this.mode.leave&&this.mode.leave(this);this.children.removeAll(true);this.tweens.killAll();this.time.removeAllEvents();
    const M=this.M=MAPS[name];G.map=name;this.mode=MODES[name]||null;this.npcs=[];this.people=[];this.solids=[];this.mobs=[];this.trail=[];this.gate=null;this.guideAt=null;this.walkTo=null;$('score').hidden=true;
    if(!demo){if(TOWNS.includes(name))healAll();S.map=name}
    this.ground(M);
    for(const[k,x,y]of M.obj){const o=OBJS[k];if(o[2])this.shadow(x,y-4,o[0]*.7);this.put('o_'+k,x,y,o[0]);if(o[2])this.solids.push([x,y-8,o[2]]);else if(/^(hall|shopH|home|hutA|hutB|lib|school)$/.test(k))for(const d of[-55,0,55])this.solids.push([x+d,y-34,38]);else if(k==='fence')for(const d of[-28,0,28])this.solids.push([x+d,y-8,14])}
    this.edgeTrees(M);
    this.ports=M.portal.map(([k,to,x,y,t])=>{this.shadow(x,y,150);this.put('o_'+k,x,y,150,y-30);this.solids.push([x-60,y-8,16],[x+60,y-8,16]);this.label(x,y-140,t);
      const lock=name==='village'&&!gateOpen(to)?this.put('lock',x,y-26,48):null;return{to,x,y,lock}});
    for(const[to,x,y]of M.exit||[])this.ports.push({to,x,y:y+10,open:to});
    if(M.gate&&!S.open[M.gate.to])this.gate={...M.gate,rocks:[-78,-26,26,78].map(d=>this.put('o_rock',M.gate.x+d,M.gate.y+20,82)),lock:this.put('lock',M.gate.x,M.gate.y-40,48)};
    for(const[id,x,y]of M.npc){const n=this.person('n_'+id,x,y);n.id=id;this.label(x,y-88,NPC[id],'#ffe9a8',15);n.emo=this.put('e_quest',x,y-108,32,9.1e4);this.npcs.push(n);this.solids.push([x,y-4,16])}
    for(let i=0;i<(reduce?0:5);i++){const c=this.add.ellipse(Math.random()*M.w,Math.random()*M.h,260,120,0x1d3a2a,.07).setDepth(8e4);this.tweens.add({targets:c,x:'+=260',duration:26000,yoyo:true,repeat:-1})}
    if(!reduce)for(let i=0;i<10;i++){const c=this.add.circle(Math.random()*M.w,Math.random()*M.h,3,M.base==='night'?0xfff3a8:0xffffff,.7).setDepth(8.1e4);this.tweens.add({targets:c,x:'+=60',y:'-=90',alpha:0,duration:3500+Math.random()*3000,repeat:-1,delay:Math.random()*3000})}
    const s=at||M.start;this.hero=this.person('h',s[0],s[1]);this.hero.isHero=true;this.pet=null;this.refreshPet();
    this.guide=this.put('arrow',0,0,30,9.2e4).setOrigin(.5).setVisible(false);
    const c=this.cameras.main;c.stopFollow();this.fit();
    this.demo=!!demo;this.live=!demo;this.moving=false;this.grace=1.2;
    if(demo){this.hero.spr.setVisible(false);this.hero.sh.setVisible(false);c.centerOn(580,560);return}
    c.startFollow(this.hero.spr,false,.14,.14,0,40);c.centerOn(s[0],s[1]);c.fadeIn(300,51,38,46);Snd.music(M.music);hud();toast(ZONES[name]?ZONES[name].name:'해맞이 마을');
    this.mode&&this.mode.enter&&this.mode.enter(this);autosave();
  }
  travel(to,at){if(this.moving)return;this.moving=true;this.live=false;this.cameras.main.fadeOut(240,51,38,46);setTimeout(()=>this.go(to,at),260)}
  savePos(){if(this.live&&this.hero&&['village','forest','harbor','snow','field'].includes(G.map))S.pos=[Math.round(this.hero.x),Math.round(this.hero.y)];else S.pos=null}
  /* 여러 단계 이벤트가 진행되는 동안 세계를 멈춥니다. */
  async hold(f){UI.busy++;try{return await f()}finally{UI.busy--}}
  walk(x,y,r=12){const M=this.M;if(x<20||y<30||x>M.w-20||y>M.h-10||!M.area.some(s=>inShape(s,x,y,r+6))||M.water.some(s=>inShape(s,x,y,-r)))return false;
    if(this.gate&&y<this.gate.y+36)return false;return!this.solids.some(([a,b,c])=>Math.hypot(x-a,(y-b)*1.25)<c+r*.7)}
  ground(M){
    const key='ground';if(this.textures.exists(key))this.textures.remove(key);const k=Math.min(2,3800/Math.max(M.w,M.h)),t=this.textures.createCanvas(key,Math.round(M.w*k),Math.round(M.h*k)),x=t.context,L=LAND[M.base];let seed=7;const rnd2=()=>(seed=seed*16807%2147483647)/2147483647;
    x.scale(k,k);x.fillStyle=L.bg;x.fillRect(0,0,M.w,M.h);
    const shape=(s,g,dy,col)=>{x.fillStyle=x.strokeStyle=col;x.beginPath();if(s[0]==='c'){x.ellipse(s[1],s[2]+dy,s[3]+g,s[4]+g,0,0,7);x.fill()}else{x.lineCap='round';x.lineWidth=s[5]+g*2;x.moveTo(s[1],s[2]+dy);x.lineTo(s[3],s[4]+dy);x.stroke()}};
    if(M.base!=='forest'){for(let i=0;i<M.w*M.h/9000;i++){x.fillStyle='#ffffff'+(M.base==='night'?'55':'33');x.beginPath();const a=rnd2()*M.w,b=rnd2()*M.h;M.base==='water'?x.ellipse(a,b,16+rnd2()*20,3,0,0,7):x.arc(a,b,M.base==='night'?1+rnd2()*2.5:6+rnd2()*14,0,7);x.fill()}if(M.base==='water')M.area.forEach(s=>shape(s,26,16,'#8fd8f7'))}
    M.area.forEach(s=>shape(s,8,26,L.lip));M.area.forEach(s=>shape(s,8,4,L.edge));M.area.forEach(s=>shape(s,0,0,L.top));
    const inside=(a,b,p=0)=>M.area.some(s=>inShape(s,a,b,p));
    for(let i=0;i<M.w*M.h/5200;i++){const a=rnd2()*M.w,b=rnd2()*M.h,r=16+rnd2()*34;if(inside(a,b,r)){x.fillStyle=L.hi+'99';x.beginPath();x.ellipse(a,b,r,r*.5,0,0,7);x.fill()}}
    M.path.forEach(s=>shape(s,5,3,L.rim));M.path.forEach(s=>shape(s,0,0,L.path));
    for(let i=0;i<M.w*M.h/2600;i++){const a=rnd2()*M.w,b=rnd2()*M.h;if(!inside(a,b,14))continue;const on=M.path.some(s=>inShape(s,a,b,8));if(on){x.fillStyle=L.rim+'99';x.beginPath();x.ellipse(a,b,3+rnd2()*5,2+rnd2()*2,0,0,7);x.fill()}else if(!M.path.some(s=>inShape(s,a,b,-6))){x.strokeStyle=L.edge+'aa';x.lineWidth=2.2;x.beginPath();x.moveTo(a-5,b-5);x.lineTo(a-2,b);x.moveTo(a,b-8);x.lineTo(a,b);x.moveTo(a+5,b-5);x.lineTo(a+2,b);x.stroke()}}
    M.water.forEach(s=>shape(s,10,4,L.edge));M.water.forEach(s=>shape(s,3,0,'#2f86c4'));M.water.forEach(s=>shape(s,0,6,'#5bbcf0'));M.water.forEach(s=>{x.fillStyle='#ffffff77';x.beginPath();x.ellipse(s[1]-s[3]*.3,s[2]-s[4]*.1,s[3]*.3,4,0,0,7);x.fill()});
    if(M.base==='night'){x.strokeStyle='#ffffff99';x.lineWidth=6;x.beginPath();x.ellipse(430,560,290,390,0,0,7);x.stroke();x.beginPath();x.moveTo(145,560);x.lineTo(715,560);x.stroke()}
    t.refresh();this.add.image(0,0,key).setOrigin(0).setScale(1/k).setDepth(-1e4);
    // 꽃과 풀
    const fl=['fRed','fYel','fBlue','fWhite',M.dark?'shroom':'fYel'];for(let i=0;i<M.w*M.h/22000;i++){const a=rnd2()*M.w,b=rnd2()*M.h;if(inside(a,b,34)&&!M.path.some(s=>inShape(s,a,b,-22))&&!M.water.some(s=>inShape(s,a,b,-24))&&M.base!=='night'&&M.base!=='snow'){const f=fl[Math.floor(rnd2()*5)];this.put('o_'+f,a,b,OBJS[f][0]*.85)}}
  }
  edgeTrees(M){
    if(M.base!=='forest'&&M.base!=='snow')return;let s=99;const r=()=>(s=s*16807%2147483647)/2147483647,kinds=M.base==='snow'?['snowpine','snowpine','snowpine','snowpine']:M.dark?['pine','pine','tree','pine']:['tree','oak','tree','pine'];
    for(let y=20;y<M.h+90;y+=52)for(let x=(y/52&1)*36-296;x<M.w+320;x+=74){const a=x+r()*22-11,b=y+r()*16-8;if(M.area.some(q=>inShape(q,a,b-6,-20))||M.portal.some(p=>Math.abs(p[2]-a)<115&&b>p[3]-20&&b<p[3]+95))continue;const k=kinds[Math.floor(r()*4)];this.put('o_'+k,a,b,OBJS[k][0]*(.95+r()*.2))}
  }
  /* 사람 */
  person(set,x,y){return{set,x,y,v:'f',ft:0,flip:false,sh:this.shadow(x,y,46),spr:this.put(set+'_f0',x,y+6,68)}}
  pose(p,moving,dt){if(moving)p.ft+=dt*8;else p.ft=0;const n=moving?[1,0,2,0][Math.floor(p.ft)%4]:0;p.spr.setTexture(`${p.set}_${p.v}${n}`).setFlipX(p.flip).setPosition(p.x,p.y+6).setDepth(p.y);p.sh.setPosition(p.x,p.y).setDepth(p.y-1)}
  turn(p,dx,dy){if(Math.abs(dx)>Math.abs(dy)*.9){p.v='s';p.flip=dx<0}else p.v=dy<0?'b':'f'}
  step(p,dx,dy,r=12){let ok=false;if(dx&&this.walk(p.x+dx,p.y,r)){p.x+=dx;ok=true}if(dy&&this.walk(p.x,p.y+dy,r)){p.y+=dy;ok=true}
    if(!ok&&(dx||dy)){const s=Math.hypot(dx,dy);for(const a of[.8,-.8,1.3,-1.3]){const u=(dx*Math.cos(a)-dy*Math.sin(a)),v=(dx*Math.sin(a)+dy*Math.cos(a));if(this.walk(p.x+u,p.y+v,r)){p.x+=u;p.y+=v;return true}}}return ok}
  async dress(){await loadPerson('h',lookOf(S.hero,S.outfit))}
  refreshPet(){const m=S.mons[0];if(this.pet){this.pet.spr.destroy();this.pet.sh.destroy();this.pet=null}if(!m||!this.hero||this.demo)return;const h=this.hero;this.pet={x:h.x-30,y:h.y+8,sh:this.shadow(h.x,h.y,34),spr:this.put('m_'+m.sid,h.x-30,h.y+8,50)}}
  mob(key,x,y,w,o={}){const m={x,y,w,home:[x,y],vx:0,vy:0,wt:Math.random()*2,sh:this.shadow(x,y,w*.7),spr:this.put(key,x,y+4,w),...o};this.mobs.push(m);return m}
  drop(m){m.spr.destroy();m.sh.destroy();m.tag&&m.tag.destroy();this.mobs=this.mobs.filter(x=>x!==m)}
  poseMob(m,dt,hop=5){const b=Math.abs(Math.sin(this.t*4+m.home[0]))*hop;m.spr.setPosition(m.x,m.y+4-b-(m.lift||0)).setDepth(m.lift?m.y+60:m.y);m.sh.setPosition(m.x,m.y).setDepth(m.y-1);if(m.vx)m.spr.setFlipX(m.vx<0);m.tag&&m.tag.setPosition(m.x,m.y-m.w-2)}
  wander(m,dt,sp){m.wt-=dt;if(m.wt<0){m.wt=1+Math.random()*2.5;const far=Math.hypot(m.x-m.home[0],m.y-m.home[1])>90,a=far?Math.atan2(m.home[1]-m.y,m.home[0]-m.x):Math.random()*6.3,s=far||Math.random()<.65?sp:0;m.vx=Math.cos(a)*s;m.vy=Math.sin(a)*s}this.step(m,m.vx*dt,m.vy*dt)}
  openGates(){this.ports.forEach(p=>{if(p.lock&&gateOpen(p.to)){this.burst(p.x,p.y-60);p.lock.destroy();p.lock=null}});if(this.gate&&S.open[this.gate.to]){this.gate.rocks.forEach(r=>{this.burst(r.x,r.y-20,0xaeb4bf);r.destroy()});this.gate.lock.destroy();this.gate=null;Snd.play('boom')}}
  near(){let b=null,d=74;for(const n of this.npcs){const k=Math.hypot(n.x-this.hero.x,n.y-this.hero.y);if(k<d){d=k;b=n}}return b}
  async talk(n){
    this.turn(n,this.hero.x-n.x,this.hero.y-n.y);this.pose(n,false,0);const f='f_'+n.id,nm=NPC[n.id];
    if(n.id==='chief'){const s=qs('q1').st;
      if(!S.mons.length){await pickStarter();return}
      if(s==='new')await UI.say(f,nm,['세상의 문들을 열려면 지혜가 필요하단다. 문제를 풀어 보겠니?']);
      if(s==='done')await UI.say(f,nm,[S.boss?'왕개구리를 이기다니, 우리 마을의 자랑이구나!':'문이 모두 열렸구나! 숲, 섬, 목장, 경기장 중 가고 싶은 곳으로 가 보렴.']);else await offer('q1')}
    if(n.id==='shop'&&await UI.say(f,nm,['어서 와! 금화로 멋진 장비를 살 수 있어.'],[['','다음에','plain'],['1','구경할래요']]))await shopOrBag(true);
    if(n.id==='sol'){if(['d1','d2','d3'].every(i=>qs(i).st==='done'))await UI.say(f,nm,['오늘 퀘스트를 다 했구나! 내일 또 만나자.']);else if(await UI.say(f,nm,['안녕! 나는 매일 새로운 퀘스트를 줘. 해 볼래?'],[['','다음에','plain'],['1','좋아!']]))await questLog()}
    if(n.id==='monk'){const s=qs('q2').st;if(s==='new')await UI.say(f,nm,['연못에는 힘센 왕개구리가 산단다.','책으로 마음의 힘을 기른 사람만 지나갈 수 있지.']);
      if(s==='done')await UI.say(f,nm,[S.boss?'훌륭하다! 연못에 평화가 왔구나.':'왕개구리는 물 몬스터란다. 풀이나 번개 친구가 강하지!']);else await offer('q2')}
    if(n.id==='captain'){const s=qs('q3').st;if(s==='new')await UI.say(f,nm,['어이, 꼬마 용사! 북쪽 바다 건너에 눈꽃 마을이 있단다.','온 세상 나라의 수도를 알아야 뱃길을 찾을 수 있지!']);
      if(s==='done')await UI.say(f,nm,['뱃길이 열렸다! 해맞이 마을 남쪽 문으로 눈꽃 마을에 갈 수 있지.']);else await offer('q3')}
    if(n.id==='fisher'){await UI.say(f,nm,['허허, 낚시하러 왔구나! 문제를 풀면 미끼를 줄게.','생미끼로 갈수록 문제가 어렵지만, 아주 귀한 물고기가 잡힌단다.']);await fishWin(this,null)}
    if(n.id==='lib'){if(qs('d4').st==='done')await UI.say(f,nm,['오늘의 위인전은 다 읽었어요. 내일 또 만나요!']);else{if(qs('d4').st==='new')await UI.say(f,nm,['도서관에 온 걸 환영해요. 책 속의 위인이 누구인지 맞혀 볼래요?']);await offer('d4')}}
    if(n.id==='eng'){if(qs('d5').st==='done')await UI.say(f,nm,['Great job! 내일 또 만나요!']);else{if(qs('d5').st==='new')await UI.say(f,nm,['Hello! 나는 루시예요. 영어 단어 놀이 할까요?']);await offer('d5')}}
    if(this.mode&&this.mode.talk)await this.mode.talk(this,n);
  }
  /* PC: 땅을 누르면 걸어가고, 사람을 누르면 다가가 말을 겁니다. */
  click(px,py){if(!this.live||UI.busy)return;const c=this.cameras.main,z=c.zoom/this.dpr,x=c.worldView.x+px/z,y=c.worldView.y+py/z;if(G.map==='rival'&&this.mode.playing){this.mode.act(this,{x,y:y+22});return}
    const npc=this.npcs.find(n=>Math.abs(n.x-x)<40&&y>n.y-90&&y<n.y+14);this.walkTo=npc?{x:npc.x,y:npc.y,npc}:{x,y}}
  act(){if(!this.live||UI.busy)return;const n=this.near();if(n)return this.talk(n);this.mode&&this.mode.act&&this.mode.act(this)}
  update(_,ms){
    const dt=Math.min(ms,50)/1000,M=this.M,h=this.hero;if(!M||!h||this.demo)return;this.t+=dt;
    for(const n of this.npcs){const st=npcState(n.id);n.emo.setVisible(st!=='done').setTexture(st==='new'?'e_quest':'e_dots').setY(n.y-108+Math.sin(this.t*4)*3)}
    if(!this.live||UI.busy){this.pose(h,false,dt);return}
    this.saveT+=dt;if(this.saveT>15){this.saveT=0;autosave(true)}this.grace-=dt;
    let x=stick.x+(keys.ArrowRight||keys.KeyD?1:0)-(keys.ArrowLeft||keys.KeyA?1:0),y=stick.y+(keys.ArrowDown||keys.KeyS?1:0)-(keys.ArrowUp||keys.KeyW?1:0);if(x||y)this.walkTo=null;const wt=this.walkTo;
    if(wt){const dx=wt.x-h.x,dy=wt.y-h.y,d=Math.hypot(dx,dy);if(d<(wt.npc?66:7)){this.walkTo=null;if(wt.npc){this.talk(wt.npc);return}}else{x=dx/d;y=dy/d;if(d<30){x*=.6;y*=.6}}}
    const ox=h.x,oy=h.y;const l=Math.hypot(x,y),mv=l>.18;
    if(mv){const s=195*(HEROES[S.hero].spd||1)*(this.slow||1)*Math.min(1,Math.max(.5,l))/l;this.turn(h,x,y);this.step(h,x*s*dt,y*s*dt);if(wt){wt.stuck=Math.hypot(h.x-ox,h.y-oy)<s*l*dt*.3?(wt.stuck||0)+dt:0;if(wt.stuck>.25)this.walkTo=null}}
    this.pose(h,mv,dt);
    if(this.pet){const p=this.pet,d=Math.hypot(h.x-p.x,h.y+6-p.y);if(d>46){const k=Math.min(1,dt*4.5*(d-40)/d);p.spr.setFlipX(h.x<p.x);p.x+=(h.x-p.x)*k;p.y+=(h.y+6-p.y)*k}const b=Math.abs(Math.sin(this.t*(d>50?11:3)))*(d>50?9:3);p.spr.setPosition(p.x,p.y+3-b).setDepth(p.y);p.sh.setPosition(p.x,p.y).setDepth(p.y-1)}
    const n=this.near(),lab=n?['e_dots','말하기']:this.mode&&this.mode.label&&this.mode.label(this),b=$('bAct'),sig=lab?lab.join():'';if(b.dataset.s!==sig){b.dataset.s=sig;b.hidden=!lab;if(lab)b.innerHTML=ico(lab[0],46)+lab[1]+'<kbd>스페이스</kbd>'}
    this.mode&&this.mode.tick&&this.mode.tick(this,dt);if(!this.live||UI.busy)return;
    let tg=this.guideAt;if(M===MAPS.village&&(!S.mons.length||qs('q1').st==='new'))tg=this.npcs[0];else if(M===MAPS.forest&&S.wins>=3&&qs('q2').st==='new')tg=this.npcs[0];
    const td=tg?Math.hypot(tg.x-h.x,tg.y-h.y):0;this.guide.setVisible(td>110);if(tg){const a=Math.atan2(tg.y-h.y,tg.x-h.x),r=62+Math.sin(this.t*6)*5;this.guide.setPosition(h.x+Math.cos(a)*r,h.y-30+Math.sin(a)*r).setRotation(a-Math.PI/2)}
    if(this.grace<0&&!(this.mode&&this.mode.playing))for(const p of this.ports)if(Math.hypot(p.x-h.x,p.y-h.y)<30){
      if(p.lock){this.grace=2;toast(p.to==='snow'?'물결 마을 선장님의 퀘스트를 끝내면 열려요!':'촌장님의 퀘스트를 끝내면 열려요!');return}
      if(p.open&&!S.open[p.open])return;
      const back=(BACK[p.to]||{})[G.map]||null;this.travel(p.to,back);return}
  }
}
/* 사람 그림을 텍스처로 */
const loadImg=src=>new Promise(r=>{const i=new Image();i.onload=()=>r(i);i.onerror=()=>r(null);i.src=src});
async function loadPerson(set,c){const T=G.scene?G.scene.textures:null,o=await Promise.all(['f','b','s'].flatMap(v=>[0,1,2].map(async n=>[`${set}_${v}${n}`,await loadImg(chibi(c,v,n))])));
  if(!T)return o;for(const[k,i]of o){const n=k+'';if(T.exists(n)){const s=T.get(n).getSourceImage();if(s.getContext){const x=s.getContext('2d');x.clearRect(0,0,s.width,s.height);x.drawImage(i,0,0,s.width,s.height);T.get(n).refresh();continue}T.remove(n)}const t=T.createCanvas(n,i.width,i.height);t.context.drawImage(i,0,0);t.refresh()}return o}
async function pickStarter(){
  await UI.say('f_chief','촌장님',[`${esc(josa(S.name,'아','야'))}, 잘 왔다! 모험을 함께할 첫 친구를 골라 보렴.`]);let c='';
  while(!c){const v=await UI.open(`<h2>첫 친구를 골라요!</h2><div class="pick three">${STARTERS.map(k=>`<button data-v="${k}">${ico('m_'+k,92)}${MONS[k].name}<span>${typeTag(MONS[k].type)}</span><small>${MONS[k].info}</small></button>`).join('')}</div>`);
    if(await UI.open(`<div class="center"><div class="prize">${ico('m_'+v,130)}</div><div class="big">${josa(MONS[v].name,'으로','로')} 할까요?</div><div class="btns two"><button class="btn plain" data-v="">다시 고르기</button><button class="btn" data-v="1">좋아요!</button></div></div>`))c=v}
  S.mons.push(newMon(c,3));S.dex[c]=1;save();hud();G.scene.refreshPet();Snd.play('fan');
  await UI.say('f_chief','촌장님',[`${josa(MONS[c].name,'이','가')} 아주 기뻐하는구나!`,'이제 문제를 풀면 네 개의 문이 열린단다.']);await offer('q1');
}
