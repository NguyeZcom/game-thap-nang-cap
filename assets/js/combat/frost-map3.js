/* ============================================================
   frost-map3.js: Map 3 — Đỉnh Tuyết Vĩnh Cửu (3-1, 3-2, 3-3)
   1. Ngược hệ Map 2: Băng & Sét +20% sát thương & tốc đánh; Lửa & Rồng -20% sát thương
   2. Đóng băng Trụ & Tướng: thi thoảng đóng băng tối đa 3 đồng minh cùng lúc,
      người chơi dùng chuột đánh 5-10 đòn để phá băng cứu đồng minh
   3. Đường Rãnh Băng (2 điểm kết nối rộng): quái đi qua nhận Giáp Băng;
      phá ít nhất 1 đầu để ngắt, nếu còn 1 đầu sau 11s sẽ tái tạo sang điểm mới
   4. Chòi Băng: quái đi ngang ghé trú để Hồi máu / Tiến hoá / Tăng giáp; dùng chuột phá
   5. Hố Suối Nước Nóng: phun cột nước nóng 10-15s phá giáp mạnh & gây sát thương vùng nhỏ
   ============================================================ */
"use strict";

function isFrostRun(){return !!(G&&G.isFrost)}
function isFrostBlizzard(){return !!(G&&G.isFrost&&(G.blizzardDur>0||G.blizzardPermanent))}

const FROST_BUFF_TOWERS=new Set(["frost","tesla"]);
const FROST_BUFF_HEROES=new Set(["cryomancer"]);
const FROST_WEAK_TOWERS=new Set(["flame"]);
const FROST_WEAK_HEROES=new Set(["pyromancer","dragon"]);
const FROST_EXEMPT_TOWERS=new Set(["light","heal"]);
const FROST_EXEMPT_HEROES=new Set(["golem"]);

function frostTowerDmgMul(def){
 if(!isFrostRun()||!def)return 1;
 if(FROST_BUFF_TOWERS.has(def.id))return 1.20;
 if(FROST_WEAK_TOWERS.has(def.id))return 0.80;
 return 1;
}
function frostTowerRateMul(def){
 if(!isFrostRun()||!def)return 1;
 if(FROST_BUFF_TOWERS.has(def.id))return 1.20;
 if(FROST_WEAK_TOWERS.has(def.id))return 0.85;
 return 1;
}
function frostHeroDmgMul(def){
 if(!isFrostRun()||!def)return 1;
 if(FROST_BUFF_HEROES.has(def.id))return 1.20;
 if(FROST_WEAK_HEROES.has(def.id))return 0.80;
 return 1;
}
function frostHeroRateMul(def){
 if(!isFrostRun()||!def)return 1;
 if(FROST_BUFF_HEROES.has(def.id))return 1.20;
 if(FROST_WEAK_HEROES.has(def.id))return 0.85;
 return 1;
}

/* ==================== 1. ĐÓNG BĂNG TRỤ & TƯỚNG (MAX 3, CỐ ĐỊNH 5-7 ĐÒN) ==================== */
function frostBreakHitsForStage(){
 const sid=(G&&G.worldStageId)||"3-1";
 if(sid==="3-3")return 7;
 if(sid==="3-2")return 6;
 return 5;
}
function frostMouseHitInterval(){
 const rate=Math.max(1.5,Number((G&&G.mouseRate)||1.5));
 return clamp(1/rate,0.22,0.66);
}
function countFrozenAllies(){
 if(!G)return 0;
 let cnt=0;
 Object.values(G.towers||{}).forEach(t=>{if(t&&t.hp>0&&t.frozenT>0)cnt++});
 Object.values(G.minions||{}).forEach(mn=>{if(mn&&mn.alive&&mn.frozenT>0)cnt++});
 return cnt;
}

function freezeRandomAlly(dur){
 if(!G||countFrozenAllies()>=3)return false;
 const pool=[];
 Object.values(G.towers||{}).forEach(t=>{
  if(t&&t.hp>0&&!(t.frozenT>0)&&!(t.invulnT>0))pool.push({kind:"tower",ref:t});
 });
 Object.values(G.minions||{}).forEach(mn=>{
  if(mn&&mn.alive&&!(mn.frozenT>0)&&!(mn.invulnT>0))pool.push({kind:"minion",ref:mn});
 });
 if(!pool.length)return false;
 const pickItem=pool[irand(0,pool.length-1)];
 const u=pickItem.ref;
 const hits=irand(5,7);
 u.frozenT=dur||14;
 u.frozenMaxHits=hits;
 u.frozenHits=hits;
 u.frozenHitCd=0;
 fx("ice/freeze-encase",u.x,u.y-20,{scale:pickItem.kind==="tower"?1.5:1.25,layer:3,life:1.2});
 addText(u.x,u.y-68,pickItem.kind==="tower"
  ?("TRỤ ĐÓNG BĂNG ("+hits+" đòn)!")
  :("TƯỚNG ĐÓNG BĂNG ("+hits+" đòn)!"),"#99e9ff",16);
 sfx("freeze");
 return true;
}
function freezeRandomTower(dur){return freezeRandomAlly(dur)}

function tickFrozenAlly(u,dt,label){
 if(!u||!(u.frozenT>0))return;
 u.frozenT=Math.max(0,u.frozenT-dt);
 u.frozenHitCd=Math.max(0,(u.frozenHitCd||0)-dt);
 const breakR=62+(G.mouseRadius||70)*0.45;
 if(mouse&&mouse.inside&&Math.hypot(mouse.x-u.x,mouse.y-u.y)<=breakR&&u.frozenHitCd<=0){
  u.frozenHitCd=frostMouseHitInterval();
  const maxH=u.frozenMaxHits||6;
  u.frozenHits=Math.max(0,(u.frozenHits||maxH)-1);
  fx("impacts/hit-spark",u.x+rand(-14,14),u.y-24+rand(-12,12),{scale:0.78,layer:3});
  if(u.frozenHits<=0){
   u.frozenT=0;
   fx("ice/ice-shatter",u.x,u.y-20,{scale:1.35,layer:3});
   addText(u.x,u.y-64,"Đã phá băng cứu "+label+"!","#7bf19a",16);
   sfx("click");
  }else{
   addText(u.x,u.y-54,"Phá băng ("+(maxH-u.frozenHits)+"/"+maxH+")","#aeeeff",13);
  }
 }
}

/* ==================== 2. ĐƯỜNG RÃNH BĂNG (2 ĐIỂM KẾT NỐI RỘNG) ==================== */
function frostRiftPickPoint(otherPt){
 for(let tries=0;tries<20;tries++){
  const a=rand(0,Math.PI*2);
  const rad=rand(Math.min(W,H)*0.27,Math.min(W,H)*0.42);
  const x=clamp(CX+Math.cos(a)*rad*1.32,110,W-110);
  const y=clamp(CY+Math.sin(a)*rad*0.92,120,H-110);
  if(Math.hypot(x-CX,y-CY)<165)continue;
  if(otherPt&&Math.hypot(x-otherPt.x,y-otherPt.y)<440)continue;
  return{x,y};
 }
 return otherPt
  ?{x:clamp(W-otherPt.x,110,W-110),y:clamp(H-otherPt.y,120,H-110)}
  :{x:clamp(CX-300,110,W-110),y:clamp(CY-120,120,H-110)};
}
function frostRiftNodeHp(){
 return frostBreakHitsForStage();
}
function spawnFrostRift(){
 const pA=frostRiftPickPoint(null);
 const pB=frostRiftPickPoint(pA);
 const hp=frostRiftNodeHp();
 G.frostRiftSeq=(G.frostRiftSeq||0)+1;
 G.frostRift={
  id:G.frostRiftSeq,
  a:{x:pA.x,y:pA.y,hp,maxHp:hp,alive:true,hitCd:0},
  b:{x:pB.x,y:pB.y,hp,maxHp:hp,alive:true,hitCd:0},
  regenT:0,regenMax:11
 };
 fx("ice/frost-nova",pA.x,pA.y,{scale:1.2,layer:1});
 fx("ice/frost-nova",pB.x,pB.y,{scale:1.2,layer:1});
 addText(CX,CY-120,"Rãnh Băng xuất hiện! Phá 2 đầu kết nối!","#7ce8ff",19);
}
function distPointToSegSq(px,py,ax,ay,bx,by){
 const abx=bx-ax,aby=by-ay;
 const len2=abx*abx+aby*aby||1;
 let t=((px-ax)*abx+(py-ay)*aby)/len2;
 if(t<0)t=0;else if(t>1)t=1;
 const cx=ax+abx*t,cy=ay+aby*t;
 const dx=px-cx,dy=py-cy;
 return dx*dx+dy*dy;
}
function updateFrostRift(dt){
 if(!G.frostRift){
  G.frostRiftCd=(G.frostRiftCd==null?18:G.frostRiftCd)-dt;
  if(G.frostRiftCd<=0){
   G.frostRiftCd=40;
   spawnFrostRift();
  }
  return;
 }
 const rf=G.frostRift;
 const mouseR=48+(G.mouseRadius||70)*0.45;
 [rf.a,rf.b].forEach(pt=>{
  if(!pt.alive)return;
  pt.hitCd=Math.max(0,(pt.hitCd||0)-dt);
  if(mouse&&mouse.inside&&Math.hypot(mouse.x-pt.x,mouse.y-pt.y)<=mouseR&&pt.hitCd<=0){
   pt.hitCd=frostMouseHitInterval();
   pt.hp-=1;
   fx("impacts/hit-spark",pt.x+rand(-10,10),pt.y-10+rand(-10,10),{scale:0.75,layer:3});
   if(pt.hp<=0){
    pt.alive=false;pt.hp=0;
    fx("ice/ice-shatter",pt.x,pt.y,{scale:1.4,layer:3});
    sfx("click");
    const reward=Math.max(80,Math.ceil(110*(G.wave||1)));
    spawnPickup("gold",reward,pt.x,pt.y);
    addText(pt.x,pt.y-36,"Phá đầu Rãnh Băng!","#7bf19a",15);
   }
  }
 });
 if(!rf.a.alive&&!rf.b.alive){
  addText(CX,CY-105,"Đã phá hủy hoàn toàn Rãnh Băng!","#7bf19a",18);
  G.frostRift=null;
  G.frostRiftCd=42;
  return;
 }
 if(rf.a.alive&&rf.b.alive){
  rf.regenT=0;
  // Quái đi ngang qua đường nối A-B nhận Giáp Băng
  const ms=G.monsters||[];
  for(let i=0;i<ms.length;i++){
   const m=ms[i];
   if(!m||m.dead||m.boss||m._frostRiftId===rf.id)continue;
   if(distPointToSegSq(m.x,m.y,rf.a.x,rf.a.y,rf.b.x,rf.b.y)<=26*26){
    m._frostRiftId=rf.id;
    const addArm=Math.max(15,Math.ceil((m.maxHp||50)*0.28));
    m.maxArmor=(m.maxArmor||0)+addArm;
    m.armor=(m.armor||0)+addArm;
    m.frostArmored=true;
    if(Math.random()<0.3)fx("ice/freeze-encase",m.x,m.y-10,{scale:0.55,layer:2,life:0.5});
   }
  }
 }else{
  // Còn 1 đầu sống -> đếm ngược tái tạo nối sang 1 điểm mới khác
  rf.regenT=(rf.regenT||0)+dt;
  if(rf.regenT>=rf.regenMax){
   const survivor=rf.a.alive?rf.a:rf.b;
   const newPos=frostRiftPickPoint(survivor);
   const hp=frostRiftNodeHp();
   const deadPt=rf.a.alive?rf.b:rf.a;
   deadPt.x=newPos.x;deadPt.y=newPos.y;
   deadPt.hp=hp;deadPt.maxHp=hp;deadPt.alive=true;deadPt.hitCd=0;
   rf.regenT=0;
   G.frostRiftSeq=(G.frostRiftSeq||0)+1;
   rf.id=G.frostRiftSeq;
   fx("ice/frost-nova",newPos.x,newPos.y,{scale:1.3,layer:2});
   addText(newPos.x,newPos.y-42,"Rãnh Băng tái tạo kết nối mới!","#7ce8ff",16);
   sfx("freeze");
  }
 }
}

/* ==================== 3. CHÒI BĂNG (TRÚ · HỒI MÁU / TIẾN HOÁ / TĂNG GIÁP) ==================== */
function spawnFrostHut(){
 if(!G.frostHuts)G.frostHuts=[];
 if(G.frostHuts.length>=2)return;
 const a=rand(0,Math.PI*2);
 const rad=rand(Math.min(W,H)*0.28,Math.min(W,H)*0.40);
 const x=clamp(CX+Math.cos(a)*rad*1.28,110,W-110);
 const y=clamp(CY+Math.sin(a)*rad*0.88,120,H-110);
 const hp=frostBreakHitsForStage();
 G.frostHutSeq=(G.frostHutSeq||0)+1;
 G.frostHuts.push({id:G.frostHutSeq,x,y,hp,maxHp:hp,hitCd:0,buffsGiven:0});
 fx("ice/frost-nova",x,y,{scale:1.1,layer:1});
 addText(x,y-44,"Chòi Băng xuất hiện! Phá ngay!","#aeeeff",16);
}
function updateFrostHuts(dt){
 if(!G.frostHuts)G.frostHuts=[];
 G.frostHutCd=(G.frostHutCd==null?24:G.frostHutCd)-dt;
 if(G.frostHutCd<=0){
  G.frostHutCd=34;
  spawnFrostHut();
 }
 const mouseR=50+(G.mouseRadius||70)*0.45;
 for(let i=G.frostHuts.length-1;i>=0;i--){
  const h=G.frostHuts[i];
  h.hitCd=Math.max(0,(h.hitCd||0)-dt);
  // Người chơi dùng chuột phá chòi băng (5-7 đòn cố định)
  if(mouse&&mouse.inside&&Math.hypot(mouse.x-h.x,mouse.y-h.y)<=mouseR&&h.hitCd<=0){
   h.hitCd=frostMouseHitInterval();
   h.hp-=1;
   fx("impacts/hit-spark",h.x+rand(-12,12),h.y-12+rand(-10,10),{scale:0.75,layer:3});
   if(h.hp<=0){
    fx("ice/ice-shatter",h.x,h.y,{scale:1.5,layer:3});
    sfx("click");
    const reward=Math.max(100,Math.ceil(140*(G.wave||1)));
    spawnPickup("gold",reward,h.x,h.y);
    addText(h.x,h.y-40,"Phá Chòi Băng +"+fmtN(reward)+"V","#7bf19a",16);
    G.frostHuts.splice(i,1);
    continue;
   }
  }
  // Quái đi ngang ghé vào trú -> Hồi máu / Tiến hoá / Tăng giáp
  const nearMons=typeof gridQueryRadius==="function"
   ?gridQueryRadius(h.x,h.y,62)
   :(G.monsters||[]).filter(m=>!m.dead&&Math.hypot(m.x-h.x,m.y-h.y)<=62);
  for(let j=0;j<nearMons.length;j++){
   const m=nearMons[j];
   if(!m||m.dead||m.boss||m._frostHutId===h.id)continue;
   m._frostHutId=h.id;
   h.buffsGiven++;
   const roll=Math.random();
   if(roll<0.34){
    // Hồi máu
    m.hp=Math.min(m.maxHp,m.hp+Math.ceil(m.maxHp*0.35));
    if(Math.random()<0.4)addText(m.x,m.y-28,"+Hồi máu","#7dffb0",12);
   }else if(roll<0.67){
    // Tăng giáp
    const addArm=Math.max(18,Math.ceil(m.maxHp*0.35));
    m.maxArmor=(m.maxArmor||0)+addArm;
    m.armor=(m.armor||0)+addArm;
    m.frostArmored=true;
    if(Math.random()<0.4)addText(m.x,m.y-28,"+Giáp Băng","#8fc9ff",12);
   }else{
    // Tiến hoá
    const addHp=Math.ceil(m.maxHp*0.25);
    m.maxHp+=addHp;m.hp+=addHp;
    m.dmg=Math.ceil((m.dmg||10)*1.25);
    m.frostEvo=true;
    if(Math.random()<0.4)addText(m.x,m.y-28,"Tiến hoá!","#e5a4ff",12);
   }
  }
 }
}

/* ==================== 4. HỐ SUỐI NƯỚC NÓNG (PHUN 10-15s PHÁ GIÁP + ST) ==================== */
function spawnFrostGeyser(){
 // Đặt gần khu vực có quái hoặc quanh vòng chiến đấu
 const alive=(G.monsters||[]).filter(m=>!m.dead);
 let gx,gy;
 if(alive.length){
  const pickM=alive[irand(0,alive.length-1)];
  gx=clamp(pickM.x+rand(-40,40),120,W-120);
  gy=clamp(pickM.y+rand(-35,35),120,H-110);
 }else{
  const a=rand(0,Math.PI*2),rad=rand(180,280);
  gx=clamp(CX+Math.cos(a)*rad,120,W-120);
  gy=clamp(CY+Math.sin(a)*rad,120,H-110);
 }
 const dur=rand(10,15);
 G.frostGeyser={x:gx,y:gy,r:115,life:dur,maxLife:dur,tickT:0};
 fx("fire/flame-burst",gx,gy,{scale:1.2,layer:1,alpha:0.75});
 addText(gx,gy-50,"Suối Nước Nóng phun trào ("+Math.round(dur)+"s)!","#ffad66",17);
 sfx("boom");
}
function updateFrostGeyser(dt){
 if(!G.frostGeyser){
  G.frostGeyserCd=(G.frostGeyserCd==null?16:G.frostGeyserCd)-dt;
  if(G.frostGeyserCd<=0){
   G.frostGeyserCd=28;
   spawnFrostGeyser();
  }
  return;
 }
 const gy=G.frostGeyser;
 gy.life-=dt;
 gy.tickT-=dt;
 if(gy.tickT<=0){
  gy.tickT=0.45;
  const baseDmg=Math.max(40,Math.ceil((G.mouseDmg||40)*0.85+(G.wave||1)*26));
  const hits=typeof gridQueryRadius==="function"
   ?gridQueryRadius(gy.x,gy.y,gy.r)
   :(G.monsters||[]).filter(m=>!m.dead&&Math.hypot(m.x-gy.x,m.y-gy.y)<=gy.r);
  for(let i=0;i<hits.length;i++){
   const m=hits[i];
   if(!m||m.dead)continue;
   // Phá giáp cực mạnh (bào thẳng 18% giáp tối đa mỗi nhịp)
   if(m.armor>0){
    const shred=Math.max(25,Math.ceil((m.maxArmor||m.armor)*0.18));
    m.armor=Math.max(0,m.armor-shred);
   }
   damageMonster(m,baseDmg,"fire",{source:"Suối Nước Nóng",dmgType:"magic",burn:0.5});
  }
 }
 if(gy.life<=0){
  G.frostGeyser=null;
 }
}

/* ==================== CẬP NHẬT CHUNG MÔI TRƯỜNG MAP 3 ==================== */
function updateFrostEnvironment(dt){
 if(!isFrostRun())return;
 // Bão Tuyết chu kỳ mỗi 48s kéo dài 12s (không dày đặc gây khó chịu)
 if(G.blizzardDur>0){
  G.blizzardDur=Math.max(0,G.blizzardDur-dt);
 }else if(!G.blizzardPermanent){
  G.blizzardTimer=(G.blizzardTimer==null?34:G.blizzardTimer)-dt;
  if(G.blizzardTimer<=0){
   G.blizzardDur=12;
   G.blizzardTimer=48;
   addText(CX,CY-140,"BÃO TUYẾT ĐỔ BỘ!","#99e9ff",22);
   freezeRandomAlly(14);
  }
 }
 // Đóng băng lẻ thi thoảng (mỗi 26s, luôn đảm bảo tối đa 3 đồng minh bị đóng băng cùng lúc)
 G.frostAllyFreezeCd=(G.frostAllyFreezeCd==null?22:G.frostAllyFreezeCd)-dt;
 if(G.frostAllyFreezeCd<=0){
  G.frostAllyFreezeCd=rand(24,32);
  if(countFrozenAllies()<3)freezeRandomAlly(14);
 }
 // Xử lý phá băng bằng chuột cho cả Trụ phụ lẫn Tướng
 Object.values(G.towers||{}).forEach(t=>{if(t&&t.hp>0)tickFrozenAlly(t,dt,"trụ")});
 Object.values(G.minions||{}).forEach(mn=>{if(mn&&mn.alive)tickFrozenAlly(mn,dt,"tướng")});

 updateFrostRift(dt);
 updateFrostHuts(dt);
 updateFrostGeyser(dt);
}

/* Kỹ năng 5 Phase cho 3 Boss Map 3 */
function updateFrostBossSkills(m,dt,tx,ty,targetKind,target){
 if(!m||!m.boss||!m.def||!m.def.special)return;
 const sp=m.def.special;
 if(sp!=="frost_yeti"&&sp!=="frost_witch"&&sp!=="frost_dragon")return;
 const phase=m.phase||1;
 m.frostSkillCd=(m.frostSkillCd==null?5.5:m.frostSkillCd)-dt;
 if(sp==="frost_dragon"&&phase>=5&&!G.blizzardPermanent){
  G.blizzardPermanent=true;
  addText(CX,CY-150,"BĂNG LONG GỌI BÃO TUYẾT VĨNH VIỄN!","#99e9ff",22);
 }
 if(m.frostSkillCd>0)return;
 m.frostSkillCd=phase>=5?4.8:6.6;

 if(sp==="frost_yeti"){
  if(phase>=2&&Math.random()<0.45){
   addText(m.x,m.y-72,"Triệu Hồi Đàn Sói Tuyết!","#99e9ff",17);
   for(let i=0;i<7;i++)if(aliveMonsters()<MONSTER_ALIVE_CAP)spawnMonster("f_snowwolf",m.x+rand(-100,100),m.y+rand(-75,75));
  }else{
   fx("ice/blizzard",m.x,m.y,{scale:1.6,layer:2});
   const aoe=bossAoeTargets(tx,ty,130,0);
   aoe.minions.forEach(mn=>damageMinion(mn,percentOfInt(m.dmg,95),{dmgType:"magic"}));
   if(phase>=4)freezeRandomAlly(10);
  }
 }else if(sp==="frost_witch"){
  if(phase>=2&&Math.random()<0.45){
   freezeRandomAlly(11);
  }else{
   const n=phase>=5?5:3;
   for(let i=0;i<n;i++){
    const off=(i-(n-1)/2)*58;
    G.eProjectiles.push({x:m.x,y:m.y-46,tx:tx+off,ty:ty-16,speed:295,bossAoeR:80,impactX:tx+off,impactY:ty,
     dmg:percentOfInt(m.dmg,80),towerDmg:percentOfInt(m.dmg,95),pctMaxHp:0,dead:false,
     targetKind:targetKind||"castle",targetRef:target,attacker:m,
     fxInst:fx("projectiles/water-bolt-flight",m.x,m.y-46,{scale:1.0,layer:2,loop:true,life:3})});
   }
  }
 }else if(sp==="frost_dragon"){
  if(phase>=3&&Math.random()<0.45){
   freezeRandomAlly(12);
   for(let i=0;i<5;i++)if(aliveMonsters()<MONSTER_ALIVE_CAP)spawnMonster("f_icedrake",m.x+rand(-110,110),m.y+rand(-80,80));
  }else{
   for(let i=0;i<5;i++){
    const ox=tx+rand(-120,120),oy=ty+rand(-85,85);
    G.eProjectiles.push({x:m.x,y:m.y-54,tx:ox,ty:oy,speed:280,bossAoeR:92,impactX:ox,impactY:oy,
     dmg:percentOfInt(m.dmg,90),towerDmg:percentOfInt(m.dmg,105),pctMaxHp:0,dead:false,
     targetKind:"castle",targetRef:null,attacker:m,
     fxInst:fx("ice/ice-shatter",m.x,m.y-54,{scale:1.05,layer:2,loop:true,life:3})});
   }
  }
 }
}

/* ==================== VẼ TRỰC QUAN 4 CƠ CHẾ MAP TUYẾT ==================== */
function drawFrostOverlays(c,tsec){
 if(!isFrostRun())return;
 c.save();

 // 1. Đường Rãnh Băng (2 điểm kết nối rộng)
 if(G.frostRift){
  const rf=G.frostRift;
  if(rf.a.alive&&rf.b.alive){
   c.strokeStyle="rgba(80,210,255,0.34)";c.lineWidth=22;c.lineCap="round";
   c.beginPath();c.moveTo(rf.a.x,rf.a.y);c.lineTo(rf.b.x,rf.b.y);c.stroke();
   c.strokeStyle="rgba(220,250,255,0.88)";c.lineWidth=5;c.setLineDash([14,8]);
   c.lineDashOffset=-tsec*48;
   c.beginPath();c.moveTo(rf.a.x,rf.a.y);c.lineTo(rf.b.x,rf.b.y);c.stroke();
   c.setLineDash([]);
  }
  [rf.a,rf.b].forEach((pt,idx)=>{
   if(!pt.alive)return;
   const pulse=1+Math.sin(tsec*5+idx)*0.08;
   c.fillStyle="rgba(60,180,245,0.45)";
   c.beginPath();c.arc(pt.x,pt.y,26*pulse,0,Math.PI*2);c.fill();
   // Tinh thể băng nhọn
   c.fillStyle="#b8f4ff";c.strokeStyle="#0f3c5c";c.lineWidth=2.5;
   c.beginPath();
   c.moveTo(pt.x,pt.y-30);c.lineTo(pt.x+17,pt.y-4);c.lineTo(pt.x+10,pt.y+14);
   c.lineTo(pt.x-10,pt.y+14);c.lineTo(pt.x-17,pt.y-4);c.closePath();
   c.fill();c.stroke();
   // Thanh máu đầu rãnh
   const bw=48,frac=clamp(pt.hp/Math.max(1,pt.maxHp),0,1);
   c.fillStyle="rgba(0,0,0,0.65)";c.fillRect(pt.x-bw/2,pt.y-42,bw,6);
   c.fillStyle="#66e3ff";c.fillRect(pt.x-bw/2,pt.y-42,bw*frac,6);
   c.font='700 11px "UVNChimBienNguyeZ0171",sans-serif';
   c.fillStyle="#e0f9ff";c.textAlign="center";
   const tag=(!rf.a.alive||!rf.b.alive)
    ?("Tái tạo "+Math.ceil(Math.max(0,rf.regenMax-rf.regenT))+"s")
    :"Rãnh Băng";
   c.fillText(tag,pt.x,pt.y-46);
  });
 }

 // 2. Chòi Băng (Igloo)
 (G.frostHuts||[]).forEach(h=>{
  c.fillStyle="rgba(180,235,255,0.22)";
  c.beginPath();c.arc(h.x,h.y,56,0,Math.PI*2);c.fill();
  // Vòm lều tuyết
  c.fillStyle="#d8f3ff";c.strokeStyle="#1b4d6e";c.lineWidth=2.5;
  c.beginPath();c.arc(h.x,h.y+6,26,Math.PI,0);c.closePath();c.fill();c.stroke();
  // Cửa vòm tối
  c.fillStyle="#102b40";
  c.beginPath();c.arc(h.x,h.y+6,10,Math.PI,0);c.closePath();c.fill();
  // Thanh máu
  const bw=52,frac=clamp(h.hp/Math.max(1,h.maxHp),0,1);
  c.fillStyle="rgba(0,0,0,0.68)";c.fillRect(h.x-bw/2,h.y-30,bw,6);
  c.fillStyle="#9be8ff";c.fillRect(h.x-bw/2,h.y-30,bw*frac,6);
  c.font='700 11px "UVNChimBienNguyeZ0171",sans-serif';
  c.fillStyle="#ffffff";c.textAlign="center";
  c.fillText("⛺ Chòi Băng",h.x,h.y-35);
 });

 // 3. Hố Suối Nước Nóng (cột nước phun + hơi nóng phá giáp)
 if(G.frostGeyser){
  const gy=G.frostGeyser;
  const pulse=1+Math.sin(tsec*9)*0.07;
  // Hồ nước nóng dưới đất
  c.fillStyle="rgba(255,155,70,0.20)";
  c.strokeStyle="rgba(255,190,110,0.72)";c.lineWidth=2.5;
  c.beginPath();c.arc(gy.x,gy.y,gy.r,0,Math.PI*2);c.fill();c.stroke();
  c.fillStyle="rgba(70,220,235,0.52)";
  c.beginPath();c.ellipse(gy.x,gy.y,34*pulse,18*pulse,0,0,Math.PI*2);c.fill();
  // Cột nước phun dựng đứng
  const colH=92+Math.sin(tsec*14)*12;
  const grd=c.createLinearGradient(gy.x,gy.y,gy.x,gy.y-colH);
  grd.addColorStop(0,"rgba(110,245,255,0.88)");
  grd.addColorStop(0.6,"rgba(255,220,160,0.72)");
  grd.addColorStop(1,"rgba(255,255,255,0.12)");
  c.fillStyle=grd;
  c.beginPath();
  c.moveTo(gy.x-16,gy.y);c.lineTo(gy.x-26,gy.y-colH);
  c.lineTo(gy.x+26,gy.y-colH);c.lineTo(gy.x+16,gy.y);
  c.closePath();c.fill();
  c.font='700 12px "UVNChimBienNguyeZ0171",sans-serif';
  c.fillStyle="#ffd89b";c.textAlign="center";
  c.fillText("♨ Suối Nóng · "+Math.ceil(gy.life)+"s",gy.x,gy.y-colH-8);
 }

 // 4. Khối băng phủ lên Trụ & Tướng đang bị đóng băng (kèm đếm đòn 5-10)
 const drawFrozenBox=(u,w,h,yOff)=>{
  if(!u||!(u.frozenT>0))return;
  const maxH=u.frozenMaxHits||7,curH=maxH-(u.frozenHits||0);
  c.fillStyle="rgba(120,220,255,0.44)";
  c.strokeStyle="#e0f7ff";c.lineWidth=3;
  c.beginPath();c.roundRect(u.x-w/2,u.y-yOff,w,h,12);c.fill();c.stroke();
  c.font='800 12px "UVNChimBienNguyeZ0171",sans-serif';
  c.fillStyle="#ffffff";c.textAlign="center";
  c.fillText("❄ PHÁ BĂNG "+curH+"/"+maxH,u.x,u.y-yOff-6);
 };
 Object.values(G.towers||{}).forEach(t=>{if(t&&t.hp>0)drawFrozenBox(t,68,84,76)});
 Object.values(G.minions||{}).forEach(mn=>{if(mn&&mn.alive)drawFrozenBox(mn,52,68,62)});

 // Tuyết rơi nhẹ (tăng mạnh khi Bão Tuyết)
 const storm=isFrostBlizzard();
 const cnt=storm?48:20;
 c.fillStyle=storm?"rgba(225,248,255,0.75)":"rgba(235,248,255,0.45)";
 c.beginPath();
 for(let i=0;i<cnt;i++){
  const sx=((i*173+tsec*(storm?220:48))%W+W)%W;
  const sy=((i*127+tsec*(storm?310:75))%H+H)%H;
  c.moveTo(sx,sy);c.arc(sx,sy,storm?3:2,0,Math.PI*2);
 }
 c.fill();
 if(storm){
  c.fillStyle="rgba(140,210,255,0.12)";
  c.fillRect(0,0,W,H);
  c.font='700 13px "UVNChimBienNguyeZ0171",sans-serif';
  const lbl="❄ BÃO TUYẾT · Rê chuột phá băng cứu đồng minh!";
  const tw=c.measureText(lbl).width+20;
  c.fillStyle="rgba(14,44,74,0.84)";c.fillRect(CX-tw/2,58,tw,24);
  c.fillStyle="#b8f2ff";c.textAlign="center";c.textBaseline="middle";
  c.fillText(lbl,CX,70);
 }
 c.restore();
}
