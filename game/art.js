/* 사람, 건물, 자연, 엉뚱 친구 그림. 전부 벡터라 어떤 화면에서도 또렷합니다. */
const vec=(b,w,h,k=3,sw=4)=>`data:image/svg+xml,`+encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${Math.round(w*k)}" height="${Math.round(h*k)}"><g stroke="#33262e" stroke-width="${sw}" stroke-linejoin="round" stroke-linecap="round" fill="none">${b}</g></svg>`);
const R=(x,y,w,h,r,f,k='')=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${f}" ${k}/>`,L=(d,c,w=4)=>`<path d="${d}" stroke="${c}" stroke-width="${w}"/>`;

/* 사람: v = f(앞) b(뒤) s(옆), n = 걸음 0~2 */
function chibi(c,v,n){
  const sk=c.skin||'#ffd9b8',up=n?-2:0,la=n===1?-7:0,lb=n===2?-7:0,s=v==='s';let o='';
  const leg=(x,d)=>R(x-7,104+d,15,24,6,c.pants||'#4a5a8a')+E(x+(s?3:0),130+d,10,6.5,c.shoe||'#7a4a30');
  if(c.cape)o+=P(`M40 80Q22 108 ${28+la} 126H${92+lb}Q98 108 80 80z`,c.cape);
  o+=s?leg(56+la,la)+leg(64+lb,lb):leg(49,la)+leg(71,lb);
  let b='';const arm=(x,r)=>`<g transform="rotate(${r} ${x} 86)">${R(x-6,82,12,24,6,c.top)}${E(x,107,6,6,sk)}</g>`;
  if(!s)b+=arm(36,16+la*2)+arm(84,-16-lb*2);
  b+=P('M42 80Q60 72 78 80L84 114Q60 122 36 114z',c.top);
  if(c.belt)b+=P('M38 104Q60 111 82 104L83 111Q60 119 37 111z',c.belt,'stroke-width="3"');
  if(v==='f'&&c.mark)b+=c.mark;
  if(s)b+=arm(60,(n===1?28:n===2?-28:0));
  // 머리
  const H=c.hair,hx=s?3:0;let h='';
  if(c.style==='long')h+=P(v==='b'?'M20 44Q14 100 32 104Q60 112 88 104Q106 100 100 44z':'M22 44Q14 96 28 98L40 84H80L92 98Q106 96 98 44z',H);
  if(c.style==='tail')h+=P(s?'M24 46Q-6 48 6 84Q22 80 30 62z':'M92 34Q124 32 114 74Q100 74 92 56zM28 34Q-4 32 6 74Q20 74 28 56z',H);
  h+=E(60,50,40,36,sk);
  if(v!=='b'){const f=60+(s?12:0),g=s?13:15;
    h+=(s?eye(f+6,56,6.5):eye(f-g,56,6.5)+eye(f+g,56,6.5))+E(f-(s?2:26),67,6,3.6,'#ff7f8f88',NS)+E(f+(s?16:26),67,6,3.6,'#ff7f8f88',NS);
    h+=c.beard?P(`M${f-20} 68Q${f} 62 ${f+20} 68Q${f+18} 100 ${f} 102Q${f-18} 100 ${f-20} 68z`,'#fff')+L(`M${f-6} 75q6 5 12 0`,'#33262e',3):L(`M${f-6} 69q6 6 12 0`,'#33262e',3);
    if(c.glasses)h+=E(f-g,56,11,11,'none','stroke-width="3"')+E(f+g,56,11,11,'none','stroke-width="3"');}
  if(!c.helmet&&H){
    h+=v==='b'?E(60,48,41,36,H)+L('M44 24q-8 24-4 46M76 24q8 24 4 46','#00000022',4):
      s?P('M18 58Q12 12 58 10Q100 10 101 42Q86 40 74 30Q66 44 44 44Q42 60 34 74Q20 72 18 58z',H):
      c.style==='spiky'?P('M20 50L14 34L24 30L20 12L38 16L46 2L60 12L76 2L82 16L100 12L96 30L106 34L100 50Q92 44 88 34L76 42L68 32L56 42L46 32L36 42Q28 42 20 50z',H):
      P('M19 54Q14 10 60 10Q106 10 101 54Q94 48 90 36Q74 40 60 30Q46 42 30 38Q28 48 19 54z',H);
    h+=shine(42,22,12,4.5,-20)}
  if(c.band)h+=P(v==='b'?'M22 34Q60 44 98 34L99 44Q60 54 21 44z':'M22 32Q60 20 98 32L99 42Q60 30 21 42z',c.band,'stroke-width="3"');
  if(c.helmet)h+=P(v==='b'?'M18 50Q16 8 60 8Q104 8 102 50Q102 84 60 86Q18 84 18 50z':'M18 58Q12 8 60 8Q108 8 102 58L92 62Q94 38 60 36Q26 38 28 62z',c.helmet)+P('M54 10Q60-6 66 10z',c.plume||'#e8435a')+shine(38,22,10,5);
  if(c.hat)h+=P('M10 34Q60 14 110 34Q100 44 60 40Q20 44 10 34z',c.hat)+P('M32 28Q32 4 60 4Q88 4 88 28Q60 20 32 28z',c.hat);
  if(c.bow)h+=P('M78 16l18-10v22zM78 16l-18-10v22z',c.bow)+E(78,17,5,5,c.bow);
  return vec(`<g transform="translate(0 ${up})">${b}<g transform="translate(${hx} 4)">${h}</g></g>`.replace(/^/,o),120,140,2.6);
}
const starMark=E(60,96,9,9,'#ffd84d','stroke-width="3"');
const HAIR={boy:{hair:'#a8482f',style:'spiky',top:'#e8574a'},girl:{hair:'#5b3a2e',style:'tail',top:'#f59ac0',pants:'#8a5bb0'},sea:{hair:'#2f5da8',style:'spiky',top:'#3fb0c9',pants:'#31507a'},star:{hair:'#f2c14e',style:'long',top:'#8d6fe0',pants:'#5b4aa0',bow:'#ff6f91'}};
const WEAR={cloth:{belt:'#7a4a30',mark:starMark},ninja:{top:'#35508f',pants:'#26355f',belt:'#e8435a',band:'#35508f'},knight:{top:'#b9c4d2',pants:'#6d7a8c',belt:'#7a4a30',helmet:'#c9d3df',cape:'#d6455a'},gold:{top:'#ffcb3d',pants:'#b9782a',belt:'#a83a3a',helmet:'#ffd65c',cape:'#5a4bc9',plume:'#4db0ef'}};
const PEOPLE={
  chief:{hair:'#eeeeee',beard:1,top:'#9c5fc0',pants:'#5b3a7a',belt:'#ffcb3d'},shop:{hair:'#3a2a3f',style:'tail',top:'#f2a33c',pants:'#7a4a30',belt:'#fff0d6'},
  sol:{hair:'#6cae45',style:'long',top:'#7ed08a',pants:'#3d7a4c',bow:'#ffd84d'},monk:{hair:null,beard:1,top:'#e28a3b',pants:'#8a4a24',hat:'#e6c98a'},
  nest:{hair:'#8a5230',style:'tail',top:'#fff0c9',pants:'#c98852',hat:'#ffcb3d'},ref:{hair:'#2f2a3a',style:'spiky',top:'#ffffff',pants:'#333a55',belt:'#33262e',band:'#e8435a'},
  kongi:{hair:'#ff8a3d',style:'spiky',top:'#55ad3b',pants:'#7a5a30',glasses:1},r1:{hair:'#4db0ef',style:'spiky',top:'#eaf6ff',pants:'#3f6fb0',band:'#3f9fe6'},r2:{hair:'#ffd23f',style:'tail',top:'#e0a800',pants:'#5b4a20',glasses:1},r3:{hair:'#4a3a6a',style:'long',top:'#3a2f55',pants:'#241d38',cape:'#8d5bc0',band:'#e8435a'}
};
const lookOf=(h,o)=>({...HAIR[h],...WEAR[o]});
/* 얼굴 확대 그림 */
const bust=c=>{const u=decodeURIComponent(chibi(c,'f',0).split(',').slice(1).join(','));return'data:image/svg+xml,'+encodeURIComponent(u.replace('viewBox="0 0 120 140"','viewBox="-8 -10 136 126"').replace(/width="\d+" height="\d+"/,'width="260" height="260"'))};

/* 배경 물건: 너비, 높이, 부딪히는 반지름, 그림 (기준점은 아래 가운데) */
const T1='#5fb548',T2='#4a9b3a',T3='#83d162';
const trunk=(x,y,h)=>P(`M${x-9} ${y-h}L${x-13} ${y}Q${x} ${y+5} ${x+13} ${y}L${x+9} ${y-h}z`,'#9a6440')+L(`M${x-2} ${y-h+6}v${h-12}`,'#7a4a30',3);
const puffs=(a,b,c)=>P('M30 88Q6 88 10 64Q0 44 22 36Q26 10 54 14Q82 4 92 32Q114 40 104 64Q108 88 82 88z',a)+P('M30 88Q6 88 10 64Q22 78 50 72Q84 82 104 64Q108 88 82 88z',b,NS)+E(40,34,15,9,c,NS+' transform="rotate(-25 40 34)"')+E(70,28,7,5,c,NS)+P('M30 88Q6 88 10 64Q0 44 22 36Q26 10 54 14Q82 4 92 32Q114 40 104 64Q108 88 82 88z','none');
const house=(roof,dark,wall='#fff0d6')=>R(22,78,146,74,6,wall)+P('M22 140H168V148Q168 152 162 152H28Q22 152 22 148z','#d8b98a',NS)+R(22,78,146,74,6,'none')+P('M8 84L40 22H150L182 84Q95 96 8 84z',roof)+P('M8 84Q95 96 182 84L176 72Q95 84 14 72z',dark,NS)+L('M52 28L30 78M82 26L74 82M112 26L118 82M140 28L162 78',dark,4)+P('M8 84L40 22H150L182 84Q95 96 8 84z','none')+P('M80 152V118Q95 98 110 118V152z','#9a6440')+E(103,134,3,3,'#ffcb3d',NS)+R(36,102,30,26,5,'#9fe3ff')+R(124,102,30,26,5,'#9fe3ff')+L('M51 102v26M36 115h30M139 102v26M124 115h30','#fff',3)+R(36,102,30,26,5,'none')+R(124,102,30,26,5,'none')+R(126,10,18,26,3,'#c98852');
const portal=(c,d,ic)=>R(8,48,24,96,6,'#b9b4c4')+R(128,48,24,96,6,'#b9b4c4')+L('M8 80h24M8 112h24M128 80h24M128 112h24','#8d8799',3)+P('M32 144V62Q80 26 128 62V144z',c+'aa',NS)+P('M46 144V72Q80 46 114 72V144z',d+'aa',NS)+P('M2 54Q80-14 158 54L148 70Q80 20 12 70z',c)+`<g transform="translate(52 0) scale(.56)">${E(50,46,46,46,'#fff')}${ic}</g>`;
const flower=(c,m='#ffd84d')=>L('M15 34V20','#4a9b3a',4)+[0,72,144,216,288].map(r=>`<ellipse cx="15" cy="7" rx="5" ry="6.5" transform="rotate(${r} 15 14)" fill="${c}" stroke-width="2"/>`).join('')+E(15,14,4,4,m,'stroke-width="2"');
const OBJS={
  tree:[112,124,15,trunk(56,118,40)+puffs(T1,T2,T3)],
  oak:[112,124,15,trunk(56,118,40)+puffs('#79bf3f','#5f9f30','#a4de6b')+E(34,58,5,5,'#ff5d5d','stroke-width="2.5"')+E(76,50,5,5,'#ff5d5d','stroke-width="2.5"')+E(58,72,5,5,'#ff5d5d','stroke-width="2.5"')],
  pink:[112,124,15,trunk(56,118,40)+puffs('#ffaccb','#f081ab','#ffd9e8')],
  pine:[96,136,14,trunk(48,130,30)+P('M48 52L90 108Q48 120 6 108z','#2f8a5a')+P('M48 28L80 78Q48 90 16 78z','#3a9c66')+P('M48 4L70 48Q48 58 26 48z','#4bb179')+shine(40,34,4,9,20)],
  palm:[120,130,10,P('M54 124Q50 80 64 44L74 46Q66 84 70 124z','#c99a5b')+L('M55 104h14M56 86h13M60 68h12','#9a6440',3)+P('M68 46Q30 20 4 48Q34 44 68 46z','#5fbf58')+P('M68 46Q50 4 20 10Q44 24 68 46z','#4aa848')+P('M68 46Q84 2 112 14Q86 26 68 46z','#5fbf58')+P('M68 46Q104 26 118 58Q92 46 68 46z','#4aa848')+E(62,52,7,7,'#8a5230')+E(75,53,7,7,'#8a5230')],
  rock:[70,52,26,P('M6 46Q2 24 18 16Q30 0 46 10Q66 16 65 46Q36 54 6 46z','#aeb4bf')+P('M6 46Q4 34 10 26Q30 42 64 36Q66 40 65 46Q36 54 6 46z','#8b92a0',NS)+shine(28,18,9,4)+P('M6 46Q2 24 18 16Q30 0 46 10Q66 16 65 46Q36 54 6 46z','none')],
  hall:[190,160,0,house('#e8624f','#c4483b')],shopH:[190,160,0,house('#f2a33c','#cf7f20','#fff6e4')],home:[190,160,0,house('#5a9be8','#3f78c0')],
  pForest:[160,150,0,portal('#5fb548','#b6f08a',`<g transform="translate(14 12) scale(.36)">${ART.hwarong()}</g>`)],
  pEgg:[160,150,0,portal('#f2b33c','#fff0b0',`<g transform="translate(22 14) scale(.95)">${P('M30 4Q54 18 54 42Q54 66 30 66Q6 66 6 42Q6 18 30 4z','#fff6dc')}${E(22,30,5,5,'#ff8fb4',NS)}${E(38,44,6,6,'#7fd0ff',NS)}${E(20,50,4,4,'#8fd14f',NS)}</g>`)],
  pSilly:[160,150,0,portal('#ef6fa8','#ffd2e6',`<g transform="translate(13 12) scale(.37)">SILLY</g>`)],
  pRival:[160,150,0,portal('#6a6fe6','#c9d2ff',P('M50 12Q80 46 80 60A30 30 0 0 1 20 60Q20 46 50 12z','#5bc0f5')+shine(38,58,6,12,15))],
  sign:[52,54,8,R(22,26,8,26,2,'#9a6440')+R(4,6,44,26,5,'#d9a066')+L('M12 15h28M12 23h20','#9a6440',3)],
  lamp:[36,84,6,R(14,34,8,46,3,'#6d5a4a')+R(8,78,20,5,2,'#6d5a4a')+R(6,10,24,28,7,'#ffe48a')+E(18,24,6,8,'#ffb93f',NS)+P('M2 12L18 2L34 12z','#c4483b')],
  well:[92,92,34,E(46,66,40,20,'#aeb4bf')+E(46,58,40,18,'#c6ccd6')+E(46,58,28,11,'#3f7fb0')+R(10,22,8,40,3,'#9a6440')+R(74,22,8,40,3,'#9a6440')+P('M0 28L46 2L92 28Q46 38 0 28z','#5a9be8')],
  barrel:[44,50,14,P('M6 10Q0 28 6 44Q22 52 38 44Q44 28 38 10z','#c98852')+E(22,10,16,6,'#e0ab74')+L('M4 20q18 8 36 0M4 35q18 8 36 0','#7a4a30',4)],
  fence:[80,38,0,R(4,14,72,7,3,'#d9a066')+R(4,26,72,6,3,'#d9a066')+[12,36,60].map(x=>R(x,4,9,32,3,'#e6b880')).join('')],
  nestO:[96,54,0,E(48,34,44,18,'#b98a4e')+E(48,28,34,12,'#7a552c')+L('M8 32l18 8M28 46l16-6M60 48l14-10M84 40l-14-8M18 22l-8 6M76 20l12 8','#e0b577',4)],
  hatch:[130,112,0,P('M8 104V56Q65-8 122 56V104z','#ffd9a0')+P('M8 104V56Q65-8 122 56V104z','none')+P('M24 104V64Q65 20 106 64V104z','#fff6dc')+E(65,90,38,12,'#c99a5b')+L('M34 88l20 6M60 98l18-8M84 94l12-6','#8a5f30',3)+E(65,20,10,10,'#ff6f91')],
  crate:[64,60,28,R(4,8,56,48,6,'#d9a066')+L('M8 12L56 52M56 12L8 52','#a5733f',5)+R(4,8,56,48,6,'none')],
  wall:[120,56,0,R(3,10,114,42,10,'#8f9bef')+R(3,10,114,16,8,'#b9c2ff',NS)+R(3,10,114,42,10,'none')],
  pad0:[84,40,0,E(42,22,38,15,'#ffffff')+E(42,20,28,10,'#ffe0ee',NS)],
  fRed:[30,36,0,flower('#ff6b6b')],fYel:[30,36,0,flower('#ffd84d','#a5673a')],fBlue:[30,36,0,flower('#8fb4ff')],fWhite:[30,36,0,flower('#ffffff')],
  tuft:[54,42,0,P('M4 40Q6 18 0 12Q14 16 18 30Q18 8 26 0Q32 10 32 30Q38 14 52 12Q46 22 50 40Q27 44 4 40z','#67bf4c')+L('M18 38V28M33 38V26','#4a9b3a',3)],
  shroom:[36,34,0,R(12,16,12,16,5,'#fff0d6')+P('M2 20Q4 2 18 2T34 20Q18 26 2 20z','#ef5b52')+E(12,12,3,3,'#fff',NS)+E(24,11,3,3,'#fff',NS)]
};
/* 엉뚱 친구: 음식과 동물이 합쳐진 우리만의 캐릭터 */
const SILLY={
  bung:{name:'붕어빵새',pt:1,art:()=>P('M40 100Q10 84 4 58Q30 60 52 78z','#d98f45')+P('M160 100Q190 84 196 58Q170 60 148 78z','#d98f45')+P('M100 170L70 194Q100 188 130 194z','#d98f45')+E(100,112,64,62,'#eeb063')+`<path d="M66 126q12 14 24 0t24 0t24 0M76 150q12 12 24 0t24 0" stroke="#c57f38" stroke-width="5"/>`+P('M88 98L100 116L112 98z','#ff8a3d')+eye(72,84,11)+eye(128,84,11)+shine(70,62,14,7)},
  ramen:{name:'라면문어',pt:1,art:()=>[30,62,100,138,170].map((x,i)=>P(`M${x-10} 132Q${x-20} 176 ${x-4+(i-2)*6} 190Q${x+16} 184 ${x+10} 132z`,'#ff7f7a')).join('')+E(100,92,58,56,'#ff7f7a')+P('M28 128H172Q166 166 100 168T28 128z','#fff6ea')+L('M34 140q66 22 132 0','#e8435a',6)+`<path d="M44 122q10-16 20 0t20 0t20 0t20 0t20 0t16 0" stroke="#ffd65c" stroke-width="10"/>`+shine(74,56,14,8)+face(100,86,24,11)},
  bread:{name:'식빵곰',pt:1,art:()=>E(48,48,20,20,'#c98852')+E(152,48,20,20,'#c98852')+P('M34 66Q24 34 66 38H134Q176 34 166 66Q164 82 160 86V178Q160 186 150 186H50Q40 186 40 178V86Q36 82 34 66z','#c98852')+P('M48 70Q42 50 68 52H132Q158 50 152 70Q148 82 146 86V172H54V86Q52 82 48 70z','#fff0cf',NS)+E(100,122,18,13,'#e6b880',NS)+face(100,102,28,10)+E(100,114,7,5,'#33262e',NS)},
  melon:{name:'수박거북',pt:2,art:()=>E(44,166,17,13,'#8fd16a')+E(156,166,17,13,'#8fd16a')+E(100,56,36,32,'#8fd16a')+P('M20 150Q20 80 100 78T180 150Q100 184 20 150z','#3f9d4a')+`<path d="M58 90q-18 34-8 70M100 80v88M142 90q18 34 8 70" stroke="#256b33" stroke-width="10"/>`+P('M20 150Q100 184 180 150Q176 170 100 176T20 150z','#ff6b6b')+E(70,164,3,4,'#33262e',NS)+E(100,168,3,4,'#33262e',NS)+E(130,164,3,4,'#33262e',NS)+face(100,52,15,8)},
  gimbap:{name:'김밥뱀',pt:2,art:()=>[[156,150],[126,162],[92,160]].map(([x,y])=>E(x,y,30,30,'#2f3a35')+E(x,y,22,22,'#fff',NS)+E(x-6,y-5,7,7,'#ff8a3d',NS)+E(x+7,y-3,6,6,'#ffd84d',NS)+E(x,y+8,6,6,'#6cc24a',NS)).join('')+E(74,96,50,48,'#2f3a35')+E(74,96,39,37,'#fffdf6',NS)+face(74,92,17,9)+P('M74 118v16l-8 8M74 134l8 8','none','stroke="#e8435a" stroke-width="5"')},
  donut:{name:'도넛고양이',pt:2,art:()=>P('M42 66L36 14L82 44z','#e6b06a')+P('M158 66L164 14L118 44z','#e6b06a')+E(100,108,76,72,'#e6b06a')+P('M30 104Q30 38 100 38T170 104Q164 128 150 112Q138 146 120 122Q104 152 86 124Q68 146 54 114Q38 130 30 104z','#ff9ac6')+[[60,66,'#fff'],[90,52,'#7fd0ff'],[126,56,'#ffd84d'],[150,82,'#8fd14f'],[46,92,'#ffd84d']].map(([x,y,c],i)=>`<rect x="${x-7}" y="${y-3}" width="14" height="6" rx="3" fill="${c}" stroke="none" transform="rotate(${i*50} ${x} ${y})"/>`).join('')+face(100,96,28,11)+L('M20 116h22M22 130l20-6M180 116h-22M178 130l-20-6','#33262e',4)},
  tteok:{name:'떡볶이공룡',pt:3,art:()=>P('M140 160Q190 160 192 116Q170 132 136 130z','#f2553d')+[60,86,112].map((x,i)=>R(x,16-i%2*6,18,44,9,'#fff3e2')).join('')+E(100,142,50,44,'#f2553d')+E(100,150,28,30,'#ffd9a0',NS)+E(72,184,18,10,'#d13f2b')+E(128,184,18,10,'#d13f2b')+E(98,82,56,42,'#f2553d')+shine(70,58,13,7)+face(98,82,27,11,'open')},
  ice:{name:'아이스펭귄',pt:3,art:()=>P('M52 122H148L108 192Q100 200 92 192z','#e6a95a')+L('M70 128l40 50M100 126l26 34M130 128l-40 50M100 126l-26 34','#b97a35',4)+P('M40 96Q12 104 14 132Q36 130 50 118zM160 96Q188 104 186 132Q164 130 150 118z','#4a6fb8')+E(100,86,62,58,'#5f8bd6')+E(100,98,42,42,'#fff',NS)+P('M92 104h16l-8 12z','#ff9a3d')+eye(80,92,10)+eye(120,92,10)+E(100,22,13,13,'#ff4f68')+shine(66,54,12,7)}
};
OBJS.pSilly[3]=OBJS.pSilly[3].replace('SILLY',SILLY.donut.art());
/* 알 */
const EGGS={normal:{name:'일반 알',need:2,c:'#fff6dc',d:'#8fd14f',pool:['mallang','beoseot','kkambak','neogu'],lv:2},rare:{name:'희귀 알',need:4,c:'#cfe6ff',d:'#5a9be8',pool:['jjirit','hwarong','pong','kong'],lv:4},legend:{name:'전설 알',need:6,c:'#ffe48a',d:'#e8435a',pool:['byeolppul','dalyong'],lv:6}};
Object.assign(MONS,{byeolppul:{name:'별뿔이',type:'bolt',hp:26,atk:8,skill:'별빛 번개',info:'별 조각에서 태어난 아기 유니콘'},dalyong:{name:'달용이',type:'water',hp:28,atk:7,skill:'달빛 물결',info:'달밤에만 노래하는 꼬마 용'}});
Object.assign(ART,{
  byeolppul:()=>P('M40 150Q6 140 12 104Q34 112 52 132z','#b79bff')+E(100,146,46,38,'#fff')+E(76,182,14,10,'#d9ccff')+E(124,182,14,10,'#d9ccff')+P('M58 54L46 24L80 40z','#fff')+P('M142 54L154 24L120 40z','#fff')+E(100,88,52,44,'#fff')+P('M52 92Q30 60 62 42Q74 28 96 46Q82 54 74 70Q62 74 52 92z','#b79bff')+P('M90 46L100 0L112 46z','#ffd84d')+L('M94 32l12-5M92 42l17-6','#e0a020',4)+face(104,90,23,11)+`<g transform="translate(78 126) scale(.45)">${P('M50 6l13 28 31 4-23 21 6 31-27-15-27 15 6-31L6 38l31-4z','#ffd84d')}</g>`,
  dalyong:()=>P('M60 112Q14 74 6 108Q26 110 30 132Q48 124 64 134z','#8f7be8')+P('M140 112Q186 74 194 108Q174 110 170 132Q152 124 136 134z','#8f7be8')+E(100,144,44,40,'#4f5fc9')+E(100,152,27,28,'#dfe6ff',NS)+E(74,183,16,9,'#4f5fc9')+E(126,183,16,9,'#4f5fc9')+P('M66 46Q50 30 54 12Q72 18 82 38zM134 46Q150 30 146 12Q128 18 118 38z','#ffe48a')+E(100,82,52,44,'#4f5fc9')+P('M108 40A17 17 0 1 0 118 64A14 14 0 0 1 108 40z','#ffe48a')+shine(68,60,12,7)+face(100,92,24,11)});
const eggArt=k=>P('M50 6Q86 34 86 68Q86 98 50 98T14 68Q14 34 50 6z',EGGS[k].c)+E(36,42,8,8,EGGS[k].d,NS)+E(64,58,10,10,EGGS[k].d,NS)+E(38,76,7,7,EGGS[k].d,NS)+(k==='legend'?`<g transform="translate(36 30) scale(.3)">${P('M50 6l13 28 31 4-23 21 6 31-27-15-27 15 6-31L6 38l31-4z','#fff')}</g>`:'')+shine(34,28,5,10,30);
for(const k in EGGS)ASSETS.img['egg_'+k]=vec(eggArt(k),100,104,2.4);
for(const k in SILLY)ASSETS.img['s_'+k]=svgUri(SILLY[k].art());
for(const k of['byeolppul','dalyong'])ASSETS.img['m_'+k]=svgUri(ART[k]());
for(const k in OBJS)ASSETS.img['o_'+k]=vec(OBJS[k][3],OBJS[k][0],OBJS[k][1]);
ASSETS.img.balloon=vec(P('M30 6Q56 20 54 40A24 24 0 0 1 6 40Q4 20 30 6z','#5bc0f5')+shine(20,34,5,9,20),60,68,2);
ASSETS.img.balloonR=vec(P('M30 6Q56 20 54 40A24 24 0 0 1 6 40Q4 20 30 6z','#ff7f8f')+shine(20,34,5,9,20),60,68,2);
ASSETS.img.zzz=vec(L('M8 34h16L8 54h16M34 12h20L34 38h20','#fff',12)+L('M8 34h16L8 54h16M34 12h20L34 38h20','#5a6fd6',6),62,62,2);
ASSETS.img.map=vec(P('M8 22L36 10L64 22L92 10V78L64 90L36 78L8 90z','#ffe9b8')+L('M36 10v68M64 22v68','#d9b06a',4)+P('M18 60Q30 40 46 52T80 34','none','stroke="#e8435a" stroke-width="5" stroke-dasharray="7 9"')+E(80,32,6,6,'#e8435a',NS),100,100,1.3);
ASSETS.img.menu=vec(R(12,18,76,14,7,'#fff')+R(12,43,76,14,7,'#fff')+R(12,68,76,14,7,'#fff'),100,100,1.3);
for(const k in PEOPLE)ASSETS.img['f_'+k]=bust(PEOPLE[k]);
for(const h in HAIR)for(const o in WEAR)ASSETS.img[`f_${h}_${o}`]=bust(lookOf(h,o));
for(const o in WEAR)ASSETS.img['h_'+o]=bust(lookOf('boy',o));
/* 전투 배경 */
const sceneBg=k=>{const c={forest:['#9fe0f0','#dff6e0','#6fbf6a','#4f9f55','#8fd36a','#74bf52'],pond:['#8fd4ff','#e6f8ff','#6fb8dc','#4f9fcf','#8ed0a0','#62b58a'],night:['#4a4f9a','#c79ad6','#5a5aa8','#46468a','#8f9bef','#6f7ad6']}[k];
  return'data:image/svg+xml,'+encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 420" preserveAspectRatio="xMidYMax slice"><defs><linearGradient id="s" x2="0" y2="1"><stop stop-color="${c[0]}"/><stop offset="1" stop-color="${c[1]}"/></linearGradient><linearGradient id="g" x2="0" y2="1"><stop stop-color="${c[4]}"/><stop offset="1" stop-color="${c[5]}"/></linearGradient></defs><rect width="400" height="420" fill="url(#s)"/><g fill="#ffffffcc"><ellipse cx="80" cy="62" rx="44" ry="15"/><ellipse cx="100" cy="50" rx="26" ry="17"/><ellipse cx="310" cy="98" rx="50" ry="15"/><ellipse cx="292" cy="86" rx="25" ry="16"/></g><path d="M0 190Q60 120 130 180T270 170T400 180V420H0z" fill="${c[2]}"/><path d="M0 215Q90 170 190 212T400 200V420H0z" fill="${c[3]}"/><path d="M0 240Q200 205 400 240V420H0z" fill="url(#g)"/><ellipse cx="292" cy="246" rx="98" ry="24" fill="#ffffff40"/><ellipse cx="108" cy="372" rx="120" ry="30" fill="#ffffff40"/></svg>`)};
