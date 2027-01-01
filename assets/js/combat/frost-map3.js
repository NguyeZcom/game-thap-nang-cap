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
 return clamp(Number((G&&G.mouseRate)||0.8),0.22,0.66);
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
function damageFrostRiftNode(pt,hits){
 if(!pt||!pt.alive)return false;
 pt.hp-=Math.max(1,hits||1);
 fx("impacts/hit-spark",pt.x+rand(-10,10),pt.y-10+rand(-10,10),{scale:0.75,layer:3});
 if(pt.hp<=0){
  pt.alive=false;pt.hp=0;
  fx("ice/ice-shatter",pt.x,pt.y,{scale:1.4,layer:3});
  sfx("click");
  const reward=Math.max(80,Math.ceil(110*(G.wave||1)));
  spawnPickup("gold",reward,pt.x,pt.y);
  addText(pt.x,pt.y-36,"Phá đầu Rãnh Băng!","#7bf19a",15);
  return true;
 }
 return false;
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
   damageFrostRiftNode(pt,1);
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
   fx("ice/frost-armor",newPos.x,newPos.y-12,{scale:1.25,layer:2});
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
 G.frostHuts.push({id:G.frostHutSeq,x,y,hp,maxHp:hp,hitCd:0,buffsGiven:0,fxT:0});
 fx("ice/frost-nova",x,y,{scale:1.1,layer:1});
 fx("ice/freeze-encase",x,y-8,{scale:1.35,layer:2,life:1.4});
 addText(x,y-44,"Chòi Băng xuất hiện! Phá ngay!","#aeeeff",16);
}
function damageFrostHut(h,hits){
 if(!h||h.hp<=0)return false;
 h.hp-=Math.max(1,hits||1);
 fx("impacts/hit-spark",h.x+rand(-12,12),h.y-12+rand(-10,10),{scale:0.75,layer:3});
 if(h.hp<=0){
  h.hp=0;
  fx("ice/ice-shatter",h.x,h.y,{scale:1.5,layer:3});
  sfx("click");
  const reward=Math.max(100,Math.ceil(140*(G.wave||1)));
  spawnPickup("gold",reward,h.x,h.y);
  addText(h.x,h.y-40,"Phá Chòi Băng +"+fmtN(reward)+"V","#7bf19a",16);
  if(G&&Array.isArray(G.frostHuts)){
   const idx=G.frostHuts.indexOf(h);
   if(idx>=0)G.frostHuts.splice(idx,1);
  }
  return true;
 }
 return false;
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
  if(!h||h.hp<=0){G.frostHuts.splice(i,1);continue;}
  h.hitCd=Math.max(0,(h.hitCd||0)-dt);
  h.fxT=(h.fxT||0)-dt;
  if(h.fxT<=0){
   h.fxT=1.6;
   fx("ice/freeze-encase",h.x,h.y-8,{scale:1.25,layer:2,life:1.4,alpha:0.85});
  }
  // Người chơi dùng chuột phá chòi băng (5-7 đòn cố định)
  if(mouse&&mouse.inside&&Math.hypot(mouse.x-h.x,mouse.y-h.y)<=mouseR&&h.hitCd<=0){
   h.hitCd=frostMouseHitInterval();
   if(damageFrostHut(h,1))continue;
  }
  // Quái đi ngang ghé vào trú -> Hồi máu / Tiến hoá / Tăng giáp (mỗi Chòi chỉ buff mỗi quái 1 lần, chống 2 chòi chồng nhau buff vô hạn!)
  const nearMons=typeof gridQueryRadius==="function"
   ?gridQueryRadius(h.x,h.y,62)
   :(G.monsters||[]).filter(m=>!m.dead&&Math.hypot(m.x-h.x,m.y-h.y)<=62);
  for(let j=0;j<nearMons.length;j++){
   const m=nearMons[j];
   if(!m||m.dead||m.boss)continue;
   if(!m._frostHutIds)m._frostHutIds={};
   if(m._frostHutIds[h.id])continue;
   m._frostHutIds[h.id]=1;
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
 /* Cổng Băng (2 đầu Rãnh Băng) luôn phát vòng ice/frost-armor định kỳ */
 if(G.frostRift){
  G.frostRift._armorFxT=(G.frostRift._armorFxT||0)-dt;
  if(G.frostRift._armorFxT<=0){
   G.frostRift._armorFxT=1.5;
   [G.frostRift.a,G.frostRift.b].forEach(pt=>{
    if(pt&&pt.alive)fx("ice/frost-armor",pt.x,pt.y-8,{scale:1.2,layer:2,life:1.3,alpha:0.88});
   });
  }
 }
 updateFrostHuts(dt);
 updateFrostGeyser(dt);
 updateFrostPlantedSwords(dt);
 /* Cập nhật Tượng Ma Nữ Tuyết của Boss 3-2 (Phase 2+): summon vô vàn Khôi Lỗi Băng liên tục */
 if(G.frostMaidenStatue){
  if(!G.boss||G.boss.dead||!G.boss.def||G.boss.def.id!=="boss_3_2"){
   G.frostMaidenStatue=null;
  }else{
   const st=G.frostMaidenStatue;
   st.pulseT=(st.pulseT||0)+dt;
   st.summonT=(st.summonT||0)-dt;
   if(st.summonT<=0){
    const ph=G.boss.phase||2;
    st.summonT=ph>=5?1.85:ph>=4?2.25:ph>=3?2.65:3.1;
    const batch=ph>=5?6:ph>=4?5:ph>=3?4:3;
    const cap=(typeof swarmAliveCap==="function")?swarmAliveCap():500;
    const puppetTypes=["f_skeleton","f_wisp","f_golem"];
    for(let k=0;k<batch;k++){
     if(aliveMonsters()>=cap)break;
     const ang=rand(0,Math.PI*2),rad=rand(42,92);
     const px=clamp(st.x+Math.cos(ang)*rad,45,W-45);
     const py=clamp(st.y+Math.sin(ang)*rad,55,H-45);
     const pm=spawnMonster(puppetTypes[k%puppetTypes.length],px,py);
     if(pm){pm.isFrostPuppet=true;pm.speed*=1.12;}
    }
    fx("shadow/necro-summon-circle",st.x,st.y+8,{scale:1.45,layer:2});
    fx("ice/frost-nova",st.x,st.y,{scale:1.15,layer:2,alpha:0.75});
   }
  }
 }
 /* Cập nhật Phân Thân Huyễn Ảnh của Boss 3-3 (Băng Long Tuyết Nữ) */
 if(G.frostDragonClones&&G.frostDragonClones.length){
  for(let i=G.frostDragonClones.length-1;i>=0;i--){
   const cl=G.frostDragonClones[i];
   cl.life-=dt;
   if(cl.life<=0||!G.boss||G.boss.dead){G.frostDragonClones.splice(i,1);continue;}
   cl.ang=(cl.ang||0)+cl.spd*dt;
   cl.x=clamp(CX+Math.cos(cl.ang)*cl.rad,60,W-60);
   cl.y=clamp(CY+Math.sin(cl.ang)*cl.rad*0.72,80,H-70);
   cl.shootT=(cl.shootT||1.6)-dt;
   if(cl.shootT<=0){
    cl.shootT=1.85;
    const aliveM=Object.values(G.minions||{}).filter(mn=>mn&&mn.alive);
    const tgt=aliveM.length?aliveM[irand(0,aliveM.length-1)]:null;
    const gx=tgt?tgt.x:CX,gy=tgt?tgt.y:CY;
    G.eProjectiles.push({x:cl.x,y:cl.y-36,tx:gx,ty:gy,speed:360,bossAoeR:68,impactX:gx,impactY:gy,
     dmg:Math.max(15,Math.ceil((G.boss.dmg||60)*0.45)),towerDmg:Math.max(15,Math.ceil((G.boss.dmg||60)*0.55)),
     pctMaxHp:0,dead:false,isFrostSword:true,targetKind:tgt?"minion":"castle",targetRef:tgt,attacker:G.boss,
     fxInst:fx("projectiles/holy-lance-flight",cl.x,cl.y-36,{scale:0.95,layer:2,loop:true,life:2.2})});
   }
  }
 }
 if(G.screenRifts&&G.screenRifts.length){
  G.screenRifts=G.screenRifts.filter(rf=>{rf.t-=dt;return rf.t>0;});
 }
}

/* ==================== CỰ KIẾM BĂNG CẮM ĐẤT (BOSS 3-1 ULTI — PHÁ 10 HIT CHUỘT) ==================== */
function spawnPlantedFrostSword(targetTower,bossScale){
 if(!G||!targetTower||targetTower.hp<=0)return;
 if(!G.frostPlantedSwords)G.frostPlantedSwords=[];
 /* Giới hạn tối đa 2 thanh cắm đất cùng lúc để tránh rối màn */
 if(G.frostPlantedSwords.length>=2)return;
 const sc=Math.max(1,Number(bossScale)||1);
 const ang=Math.atan2(targetTower.y-CY,targetTower.x-CX)+rand(-0.6,0.6);
 const x=clamp(targetTower.x+Math.cos(ang)*52,70,W-70);
 const y=clamp(targetTower.y+Math.sin(ang)*46,85,H-70);
 G.frostPlantedSwords.push({
  x,y,targetId:targetTower.def?targetTower.def.id:null,targetRef:targetTower,
  hp:10,maxHp:10,life:18,scale:sc,hitCd:0,dmgTick:0.45,shakeT:0,stormFxT:0
 });
 /* Holy sword fall — Phi kiếm rơi cắm phập xuống đất gây dmg liên tục (to theo phaseScale của Boss) */
 fx("holy/holy-sword-fall",x,y-18,{scale:1.55*sc,layer:3});
 fx("impacts/ground-slam",x,y,{scale:1.4*sc,layer:2});
 fx("lightning/storm-field",x,y-6,{scale:1.35*sc,layer:2,life:1.2});
 if(typeof playSkyPillar==="function")playSkyPillar(x,y,{width:52,scale:sc,dur:0.9,main:"#38bdf8",glow:"#e0f9ff",ink:"#060b14"});
 addText(x,y-76,"⚔️ CỰ KIẾM CẮM ĐẤT! PHÁ NGAY 10 HIT!","#ff6b81",19);
 sfx("boom");
}
function updateFrostPlantedSwords(dt){
 if(!G||!G.frostPlantedSwords||!G.frostPlantedSwords.length)return;
 const mouseR=52+(G.mouseRadius||70)*0.45;
 for(let i=G.frostPlantedSwords.length-1;i>=0;i--){
  const sw=G.frostPlantedSwords[i];
  const t=sw.targetRef||(sw.targetId&&G.towers?G.towers[sw.targetId]:null);
  if(!t||t.hp<=0){
   fx("holy/spirit-mend",sw.x,sw.y-24,{scale:1.35,layer:3});
   G.frostPlantedSwords.splice(i,1);
   continue;
  }
  sw.life=(sw.life==null?18:sw.life)-dt;
  if(sw.life<=0){
   fx("holy/spirit-mend",sw.x,sw.y-24,{scale:1.35,layer:3});
   G.frostPlantedSwords.splice(i,1);
   continue;
  }
  sw.hitCd=Math.max(0,(sw.hitCd||0)-dt);
  sw.shakeT=Math.max(0,(sw.shakeT||0)-dt);
  /* Storm field — Khi phi kiếm đang cắm, vòng sét liên tục đánh vào Trụ */
  sw.stormFxT=(sw.stormFxT||0)-dt;
  if(sw.stormFxT<=0){
   sw.stormFxT=0.95;
   fx("lightning/storm-field",sw.x,sw.y-4,{scale:1.35,layer:2,life:1.05,alpha:0.9});
   fx("lightning/storm-field",t.x,t.y-18,{scale:1.05,layer:2,life:0.85,alpha:0.75});
  }
  /* Gây sát thương băng-sét liên tục vào Trụ mục tiêu (~9.5% max HP/giây -> không phá chắc chắn vỡ trụ!) */
  sw.dmgTick-=dt;
  if(sw.dmgTick<=0){
   sw.dmgTick=0.5;
   const dmg=Math.max(20,Math.ceil(t.maxHp*0.0475));
   damageSubTower(t,dmg,{dmgType:"magic",fromBoss:true});
   fx("ice/ice-shatter",t.x+rand(-14,14),t.y-36+rand(-10,10),{scale:0.7,layer:2});
  }
  /* Người chơi phá Cự Kiếm bằng chuột (đúng 10 hit) */
  if(mouse&&mouse.inside&&Math.hypot(mouse.x-sw.x,mouse.y-sw.y)<=mouseR&&sw.hitCd<=0){
   sw.hitCd=frostMouseHitInterval();
   sw.hp-=1;
   sw.shakeT=0.14;
   fx("impacts/hit-spark",sw.x+rand(-12,12),sw.y-28+rand(-14,14),{scale:0.9,layer:3});
   sfx("click");
   if(sw.hp<=0){
    /* Spirit mend — Khi Phi kiếm biến mất / bị phá vỡ */
    fx("holy/spirit-mend",sw.x,sw.y-24,{scale:1.65,layer:3});
    fx("ice/ice-shatter",sw.x,sw.y-20,{scale:1.4,layer:3});
    addText(sw.x,sw.y-64,"💥 ĐÃ PHÁ CỰ KIẾM BĂNG!","#7bf19a",18);
    sfx("boom");
    G.frostPlantedSwords.splice(i,1);
   }
  }
 }
}

/* Kỹ năng 5 Phase cho 3 Boss Map 3 */
function updateFrostBossSkills(m,dt,tx,ty,targetKind,target){
 if(!m||!m.boss||!m.def||!m.def.special)return;
 const sp=m.def.special;
 if(sp!=="frost_swordsman"&&sp!=="frost_yeti"&&sp!=="frost_witch"&&sp!=="frost_dragon")return;
 const phase=m.phase||1;
 m.frostSkillCd=(m.frostSkillCd==null?5.5:m.frostSkillCd)-dt;
 if(sp==="frost_dragon"&&phase>=5&&!G.blizzardPermanent){
  G.blizzardPermanent=true;
  addText(CX,CY-150,"BĂNG LONG GỌI BÃO TUYẾT VĨNH VIỄN!","#99e9ff",22);
 }
 if(m.frostSkillCd>0)return;
 m.frostSkillCd=(sp==="frost_swordsman"||sp==="frost_yeti")?(phase>=4?4.2:5.4):(phase>=5?4.8:6.6);

 if(sp==="frost_swordsman"||sp==="frost_yeti"){
  /* BĂNG KIẾM TIÊN — ULTI PHÂN BẬC: 1 Kiếm (P1) → 2 Kiếm (P2) → 3 Kiếm (P3) → 6 Kiếm (P4–5)
     Nhịp hoạt ảnh chậm phi tuyến (1.75s) + Phi kiếm phóng từ đầu tay + Cự Kiếm cắm đất (Holy sword fall + Storm field + Spirit mend) */
  m.skill2AnimT=1.75;m.skill2Dur=1.75;
  const swordCount=phase>=4?6:phase>=3?3:phase>=2?2:1;
  const ultLabel=swordCount>=6?"⚔️ LỤC KIẾM QUY TÔNG (6 KIẾM)!"
   :swordCount===3?"⚔️ TAM TÀI PHI KIẾM (3 KIẾM)!"
   :swordCount===2?"⚔️ SONG KIẾM BĂNG HÀ (2 KIẾM)!"
   :"⚔️ NHẤT KIẾM PHÁ KHÔNG (1 KIẾM)!";
  addText(m.x,m.y-86,ultLabel,"#7dd3fc",21);
  sfx("boom");G.shake=Math.max(G.shake,save.settings.shake?(swordCount>=6?15:10):0);
  fx("telegraphs/super-flash-ring",m.x,m.y-30,{scale:1.6+swordCount*0.1,layer:3});
  if(!G.screenRifts)G.screenRifts=[];
  const aliveT=Object.values(G.towers||{}).filter(t=>t&&t.hp>0);
  const aliveM=Object.values(G.minions||{}).filter(mn=>mn&&mn.alive);
  const poolTargets=[];
  aliveT.forEach(t=>poolTargets.push({x:t.x,y:t.y,kind:"tower",ref:t}));
  aliveM.forEach(mn=>poolTargets.push({x:mn.x,y:mn.y,kind:"minion",ref:mn}));
  const bs=m.phaseScale||1;
  const handX=m.x+(m.face||1)*62*bs,handY=m.y-142*bs;
  fx("ice/ice-shatter",handX,handY,{scale:1.25*bs,layer:3});
  fx("projectiles/holy-lance-impact",handX,handY,{scale:1.05*bs,layer:3});
  for(let i=0;i<swordCount;i++){
   const pick=poolTargets.length?poolTargets[i%poolTargets.length]:{x:tx+rand(-90,90),y:ty+rand(-70,70),kind:"castle",ref:null};
   const offX=swordCount>1?rand(-26,26):0,offY=swordCount>1?rand(-22,22):0;
   const gx=clamp(pick.x+offX,60,W-60),gy=clamp(pick.y+offY,70,H-60);
   const spreadY=swordCount>1?(i-(swordCount-1)/2)*14:0;
   G.eProjectiles.push({x:handX,y:handY+spreadY,tx:gx,ty:gy,speed:440+i*18,bossAoeR:92,impactX:gx,impactY:gy,
    dmg:percentOfInt(m.dmg,swordCount>=6?92:118),towerDmg:percentOfInt(m.dmg,swordCount>=6?105:130),
    pctMaxHp:pick.kind==="tower"?6:0,dead:false,isFrostSword:true,
    targetKind:pick.kind,targetRef:pick.ref,attacker:m,
    fxInst:fx("projectiles/holy-lance-flight",handX,handY+spreadY,{scale:1.25,layer:3,loop:true,life:2.5})});
   fx(swordCount>=3?"melee/x-slash":"melee/quickdraw-slash",gx,gy-16,{scale:1.15,layer:3});
   G.screenRifts.push({x:gx,y:gy,ang:rand(-0.95,0.95),len:(165+swordCount*14)*bs,t:0.42+i*0.06,maxT:0.42+i*0.06,heavy:swordCount>=3});
  }
  if(typeof triggerBossCinematic==="function"){
   triggerBossCinematic("boss_3_1",swordCount>=3?"ult":"skill",{x:m.x,y:m.y,tx:tx,ty:ty,phase:phase,scale:bs});
  }
  freezeRandomAlly(10);
  if(phase>=3)freezeRandomAlly(10);
  /* Cắm 1 thanh Cự Kiếm Băng xuống đất cạnh 1 Trụ phụ -> gây sát thương liên tục, phải phá bằng chuột 10 hit */
  if(aliveT.length){
   const pickTower=aliveT[irand(0,aliveT.length-1)];
   spawnPlantedFrostSword(pickTower,bs);
  }
 }else if(sp==="frost_witch"){
  if(typeof triggerBossCinematic==="function"){
   triggerBossCinematic("boss_3_2",phase>=4?"ult":"skill",{x:m.x,y:m.y,tx:tx,ty:ty,phase:phase,scale:m.phaseScale||1});
  }
  /* Phase 2+ Boss 3-2: Triệu hồi Tượng Ma Nữ Tuyết Thủy Mặc & summon vô vàn Khôi Lỗi Băng liên tục */
  if(phase>=2&&!G.frostMaidenStatue){
   const stX=clamp(m.x+(m.x<CX?95:-95),110,W-110);
   const stY=clamp(m.y-16,130,H-110);
   G.frostMaidenStatue={x:stX,y:stY,summonT:0.6,pulseT:0,phase:phase};
   if(typeof playRuneCircle==="function")playRuneCircle(stX,stY,{radius:130,scale:1.25,dur:2.4,style:"bagua",main:"#60a5fa",glow:"#e0f2fe",ink:"#070a1c"});
   if(typeof playDomainShift==="function")playDomainShift({dur:4.0,style:"ink_rune",main:"#60a5fa",glow:"#ddd6fe",dark:"#0d112b",ink:"#070a1c",intensity:0.9,scale:1.2,label:"TƯỢNG MA NỮ TUYẾT GIÁNG LÂM"});
   addText(stX,stY-92,"❄️ TƯỢNG MA NỮ TUYẾT! KHÔI LỖI TRÀN SÂN!","#a5f3fc",20);
   sfx("roar");
  }
  if(G.frostMaidenStatue)G.frostMaidenStatue.phase=phase;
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
  /* BOSS 3-3: 2 HÌNH THÁI (P1: Đầu Rồng Băng -> P2: Hóa Hình Băng Long Tuyết Nữ Triệu Thương Đinh Ba)
     + Tuyệt kỹ Hàn Băng Tuyệt Diệt Thương (Nhất Kích Tất Sát phá 3 tháp lúc Hóa Hình & 4-5 tháp lúc gần cuối)
     + Thiên Thương Phá Trận (đóng băng 2-3 Tháp liên tục >=1/3 thời gian, buộc dựa vào Tướng)
     + Phân Thân Huyễn Ảnh (2-3 ảo ảnh lướt quanh sân bắn đinh ba) */
  const bs=m.phaseScale||1;
  const totalCur=(m.hp||0)+(m.armor||0);
  const totalMax=Math.max(1,(m.maxHp||1)+(m.maxArmor||0));
  const hpFrac=totalCur/totalMax;

  /* Hàm Nhất Kích Tất Sát N Tháp (bỏ qua khiên/bất tử thường, phá vỡ ngay lập tức kèm Đổi Thiên Địa 4.8s + Xé Màn + Cột Sáng Đinh Ba) */
  const castTridentAnnihilate=(killCount,titleTxt)=>{
   m.skill2AnimT=1.95;m.skill2Dur=1.95;
   if(typeof triggerBossCinematic==="function"){
    triggerBossCinematic("boss_3_3","ult",{x:m.x,y:m.y,tx:CX,ty:CY,phase:phase,scale:bs*1.15});
   }
   addText(CX,CY-140,titleTxt,"#7dd3fc",24);
   sfx("boom");sfx("roar");
   G.shake=Math.max(G.shake,save.settings.shake?18:0);
   const aliveT=Object.values(G.towers||{}).filter(t=>t&&t.hp>0);
   // Trộn ngẫu nhiên chọn đúng killCount tháp để Nhất Kích Tất Sát
   for(let i=aliveT.length-1;i>0;i--){
    const j=irand(0,i);const tmp=aliveT[i];aliveT[i]=aliveT[j];aliveT[j]=tmp;
   }
   const victims=aliveT.slice(0,Math.min(killCount,aliveT.length));
   victims.forEach((tw,idx)=>{
    setTimeout(()=>{
     if(!G||G.over||!tw||tw.hp<=0)return;
     if(typeof playSkyPillar==="function")playSkyPillar(tw.x,tw.y,{width:86,scale:bs,dur:1.15,main:"#22d3ee",glow:"#f0fdff",ink:"#030812"});
     if(typeof playScreenSlash==="function")playScreenSlash(tw.x,tw.y,{len:420,scale:bs,dur:0.65,heavy:idx===0,main:"#22d3ee",glow:"#ffffff",ink:"#030812"});
     fx("holy/holy-sword-fall",tw.x,tw.y-24,{scale:1.9*bs,layer:3});
     fx("ice/ice-shatter",tw.x,tw.y-18,{scale:1.8*bs,layer:3});
     tw.invulnT=0;tw.shield=0;tw.armor=0;tw.hp=0;
     if(typeof destroySubTowerOnZeroHp==="function")destroySubTowerOnZeroHp(tw);
     addText(tw.x,tw.y-72,"🔱 NHẤT KÍCH PHÁ TRỤ!","#ff5c7c",19);
     sfx("boom");
    },260+idx*220);
   });
  };

  /* 1. HÓA HÌNH BĂNG LONG TUYẾT NỮ (khi <= 62% tổng sức bền hoặc vào Phase 3) -> Nhất Kích Tất Sát 3 Tháp! */
  if((m.bossForm||1)<2&&(hpFrac<=0.62||phase>=3)){
   m.bossForm=2;
   m.frostDragonFinalAnnihilated=false;
   if(m.def)m.def.titleName="Băng Long Tuyết Nữ";
   castTridentAnnihilate(3,"🔱 HÓA HÌNH BĂNG LONG TUYẾT NỮ · HÀN BĂNG TUYỆT DIỆT THƯƠNG!");
   /* Tạo ngay 2 Phân Thân Huyễn Ảnh */
   if(!G.frostDragonClones)G.frostDragonClones=[];
   for(let c=0;c<2;c++){
    G.frostDragonClones.push({ang:c*Math.PI+0.5,rad:260,spd:c===0?0.75:-0.75,life:14,shootT:1.2+c*0.6,x:m.x,y:m.y});
   }
   return;
  }

  /* 2. GIAI ĐOẠN GẦN CUỐI (<= 22% tổng sức bền hoặc Phase 5) -> Nhất Kích Tất Sát thêm 4-5 Tháp! */
  if((m.bossForm||1)>=2&&!m.frostDragonFinalAnnihilated&&(hpFrac<=0.22||phase>=5)){
   m.frostDragonFinalAnnihilated=true;
   castTridentAnnihilate(irand(4,5),"🔱 THIÊN THƯƠNG TẬN DIỆT · PHÁ HỦY TOÀN TRẬN!");
   if(!G.frostDragonClones)G.frostDragonClones=[];
   for(let c=0;c<3;c++){
    G.frostDragonClones.push({ang:c*(Math.PI*2/3),rad:245,spd:0.9,life:16,shootT:1.0+c*0.4,x:m.x,y:m.y});
   }
   return;
  }

  /* 3. CHU KỲ CHIÊU THỨC THƯỜNG: Thiên Thương Phá Trận (đóng băng 2-3 Tháp liên tục >=1/3 thời gian) & Phân Thân Huyễn Ảnh */
  m.frostTridentCycle=(m.frostTridentCycle||0)+1;
  if(m.frostTridentCycle%2===1){
   /* Thiên Thương Phá Trận: đóng băng 2-3 Tháp trong 11s -> buộc Tướng gánh sát thương */
   m.skill2AnimT=1.55;m.skill2Dur=1.55;
   const aliveT=Object.values(G.towers||{}).filter(t=>t&&t.hp>0&&!(t.frozenT>0));
   const freezeN=Math.min((m.bossForm||1)>=2?3:2,aliveT.length);
   for(let k=0;k<freezeN;k++){
    const pick=aliveT.splice(irand(0,aliveT.length-1),1)[0];
    if(pick){
     pick.frozenT=11.5;pick.frozenHits=0;pick.frozenMaxHits=frostBreakHitsForStage();
     if(typeof playSkyPillar==="function")playSkyPillar(pick.x,pick.y,{width:48,scale:bs*0.85,dur:0.85,main:"#22d3ee",glow:"#e0f9ff",ink:"#030812"});
     fx("ice/freeze-encase",pick.x,pick.y-20,{scale:1.4,layer:3,life:1.5});
    }
   }
   addText(m.x,m.y-88,"🔱 THIÊN THƯƠNG PHÁ TRẬN · ĐÓNG BĂNG THÁP!","#67e8f9",20);
   if(typeof triggerBossCinematic==="function"){
    triggerBossCinematic("boss_3_3","skill",{x:m.x,y:m.y,tx:tx,ty:ty,phase:phase,scale:bs});
   }
  }else if((m.bossForm||1)>=2&&(!G.frostDragonClones||G.frostDragonClones.length<2)){
   /* Phân Thân Huyễn Ảnh */
   if(!G.frostDragonClones)G.frostDragonClones=[];
   const cnt=phase>=4?3:2;
   for(let c=0;c<cnt;c++){
    G.frostDragonClones.push({ang:rand(0,Math.PI*2)+c*2.1,rad:250,spd:(c%2?0.85:-0.85),life:13,shootT:1.1+c*0.4,x:m.x,y:m.y});
   }
   addText(m.x,m.y-88,"❄️ PHÂN THÂN HUYỄN ẢNH!","#bae6fd",20);
   fx("ice/blizzard-nova",m.x,m.y,{scale:1.8*bs,layer:3});
  }else{
   /* Mưa Hơi Thở Băng / Đinh Ba diện rộng + gọi Ấu Long Băng */
   if(phase>=3&&Math.random()<0.45){
    for(let i=0;i<4;i++)if(aliveMonsters()<MONSTER_ALIVE_CAP)spawnMonster("f_icedrake",m.x+rand(-110,110),m.y+rand(-80,80));
   }
   for(let i=0;i<5;i++){
    const ox=tx+rand(-130,130),oy=ty+rand(-90,90);
    G.eProjectiles.push({x:m.x,y:m.y-54,tx:ox,ty:oy,speed:300,bossAoeR:96,impactX:ox,impactY:oy,
     dmg:percentOfInt(m.dmg,90),towerDmg:percentOfInt(m.dmg,105),pctMaxHp:0,dead:false,isFrostSword:(m.bossForm||1)>=2,
     targetKind:"castle",targetRef:null,attacker:m,
     fxInst:fx("ice/ice-shatter",m.x,m.y-54,{scale:1.1*bs,layer:2,loop:true,life:3})});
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
   c.font='700 11px "Vollkorn",sans-serif';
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
  c.font='700 11px "Vollkorn",sans-serif';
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
  c.font='700 12px "Vollkorn",sans-serif';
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
  c.font='800 12px "Vollkorn",sans-serif';
  c.fillStyle="#ffffff";c.textAlign="center";
  c.fillText("❄ PHÁ BĂNG "+curH+"/"+maxH,u.x,u.y-yOff-6);
 };
 Object.values(G.towers||{}).forEach(t=>{if(t&&t.hp>0)drawFrozenBox(t,68,84,76)});
 Object.values(G.minions||{}).forEach(mn=>{if(mn&&mn.alive)drawFrozenBox(mn,52,68,62)});

 // 5. Phi Kiếm Băng bay ra từ tay Boss 3-1 (vẽ trực quan kiếm băng + vệt mực tàu)
 (G.eProjectiles||[]).forEach(p=>{
  if(!p||p.dead||!p.isFrostSword)return;
  const ang=Math.atan2((p.ty||p.y)-p.y,(p.tx||p.x)-p.x);
  c.save();
  c.translate(p.x,p.y);
  c.rotate(ang);
  // Vệt mực tàu thủy mặc phía sau
  c.fillStyle="rgba(10,18,32,0.75)";
  c.beginPath();c.moveTo(-46,0);c.lineTo(-10,-7);c.lineTo(-10,7);c.closePath();c.fill();
  // Hào quang băng lam
  c.fillStyle="rgba(56,225,255,0.85)";
  c.beginPath();c.moveTo(26,0);c.lineTo(-16,-8);c.lineTo(-22,0);c.lineTo(-16,8);c.closePath();c.fill();
  // Lưỡi phi kiếm băng trắng sắc
  c.fillStyle="#ecfeff";
  c.beginPath();c.moveTo(22,0);c.lineTo(-12,-4);c.lineTo(-12,4);c.closePath();c.fill();
  // Chuôi kiếm vàng lam
  c.fillStyle="#38bdf8";c.fillRect(-20,-7,5,14);
  c.fillStyle="#fde047";c.fillRect(-27,-2,8,4);
  c.restore();
 });

 // 6. Cự Kiếm Băng cắm đất (Ulti Boss 3-1 — phá bằng chuột 10 hit)
 (G.frostPlantedSwords||[]).forEach(sw=>{
  const t=sw.targetRef||(sw.targetId&&G.towers?G.towers[sw.targetId]:null);
  const pulse=1+Math.sin(tsec*10)*0.08;
  const sx=sw.x+(sw.shakeT>0?rand(-4,4):0);
  const sy=sw.y;
  // Tia nối sát thương từ Cự Kiếm sang Trụ mục tiêu
  if(t&&t.hp>0){
   c.save();
   c.strokeStyle="rgba(255,75,110,0.78)";c.lineWidth=4;c.setLineDash([8,6]);c.lineDashOffset=-tsec*42;
   c.beginPath();c.moveTo(sx,sy-36);c.lineTo(t.x,t.y-36);c.stroke();
   c.strokeStyle="rgba(125,240,255,0.9)";c.lineWidth=2;
   c.beginPath();c.moveTo(sx,sy-36);c.lineTo(t.x,t.y-36);c.stroke();
   c.restore();
  }
  c.save();
  // Vòng mực tàu + băng dưới chân kiếm
  c.fillStyle="rgba(12,22,38,0.55)";
  c.beginPath();c.ellipse(sx,sy+2,34*pulse,13*pulse,0,0,Math.PI*2);c.fill();
  c.strokeStyle="rgba(56,225,255,0.88)";c.lineWidth=2.5;c.stroke();
  // Thân Cự Kiếm cắm dọc xuống đất
  c.fillStyle="#38bdf8";
  c.beginPath();c.moveTo(sx,sy+4);c.lineTo(sx-11,sy-52);c.lineTo(sx+11,sy-52);c.closePath();c.fill();
  c.fillStyle="#e0f9ff";
  c.beginPath();c.moveTo(sx,sy-2);c.lineTo(sx-5,sy-50);c.lineTo(sx+5,sy-50);c.closePath();c.fill();
  // Chắn kiếm & chuôi kiếm
  c.fillStyle="#0f172a";c.strokeStyle="#7dd3fc";c.lineWidth=2;
  c.beginPath();c.roundRect(sx-20,sy-58,40,9,4);c.fill();c.stroke();
  c.fillStyle="#facc15";c.fillRect(sx-4,sy-74,8,16);
  // Thanh đếm 10 hit chuột
  const bw=64,frac=clamp(sw.hp/Math.max(1,sw.maxHp),0,1);
  c.fillStyle="rgba(0,0,0,0.8)";c.fillRect(sx-bw/2,sy-88,bw,7);
  c.fillStyle="#ff5277";c.fillRect(sx-bw/2,sy-88,bw*frac,7);
  c.font='800 12px "Vollkorn",sans-serif';
  c.fillStyle="#fff";c.textAlign="center";
  c.fillText("⚔️ PHÁ KIẾM "+sw.hp+"/"+sw.maxHp,sx,sy-93);
  c.restore();
 });

 // 6.5 Tượng Ma Nữ Tuyết của Boss 3-2 (Phase 2+ — summon vô vàn Khôi Lỗi Băng)
 if(G.frostMaidenStatue){
  const st=G.frostMaidenStatue;
  if(!drawFrostOverlays._statueImg){
   const im=new Image();
   im.src=typeof assetURL==="function"?assetURL("assets/ts/boss_3_2_statue.png"):"assets/ts/boss_3_2_statue.png";
   drawFrostOverlays._statueImg=im;
  }
  const bob=Math.sin(tsec*2.4)*5;
  const pulse=1+Math.sin(tsec*4)*0.06;
  c.save();
  /* Vòng mực tàu & băng lam xoay dưới chân Tượng Ma Nữ Tuyết */
  c.save();
  c.translate(st.x,st.y+12);
  c.scale(1,0.48);
  c.rotate(tsec*0.9);
  c.strokeStyle="rgba(15,23,42,0.72)";c.lineWidth=10;
  c.beginPath();c.arc(0,0,66*pulse,0,Math.PI*2);c.stroke();
  c.strokeStyle="rgba(96,165,250,0.88)";c.lineWidth=3.2;
  c.beginPath();c.arc(0,0,66*pulse,0,Math.PI*2);c.stroke();
  c.restore();
  const im=drawFrostOverlays._statueImg;
  const sz=138;
  if(im&&im.complete&&im.naturalWidth){
   c.drawImage(im,st.x-sz/2,st.y-sz*0.84+bob,sz,sz);
  }
  c.font='800 12px "Vollkorn",sans-serif';
  c.fillStyle="#bae6fd";c.textAlign="center";
  c.fillText("❄️ Tượng Ma Nữ Tuyết",st.x,st.y-sz*0.86+bob);
  c.restore();
 }

 // 6.6 Phân Thân Huyễn Ảnh của Boss 3-3 Băng Long Tuyết Nữ
 if(G.frostDragonClones&&G.frostDragonClones.length){
  if(!drawFrostOverlays._cloneImg){
   const im=new Image();
   im.src=typeof assetURL==="function"?assetURL("assets/ts/boss_3_3_p2-portrait.png"):"assets/ts/boss_3_3_p2-portrait.png";
   drawFrostOverlays._cloneImg=im;
  }
  const cim=drawFrostOverlays._cloneImg;
  G.frostDragonClones.forEach(cl=>{
   c.save();
   c.globalAlpha=0.58+0.18*Math.sin(tsec*6+cl.ang);
   const bob=Math.sin(tsec*4+cl.ang)*6;
   c.fillStyle="rgba(34,211,238,0.22)";
   c.beginPath();c.ellipse(cl.x,cl.y+8,36,14,0,0,Math.PI*2);c.fill();
   if(cim&&cim.complete&&cim.naturalWidth){
    c.drawImage(cim,cl.x-54,cl.y-96+bob,108,108);
   }
   c.restore();
  });
 }

 // 7. Vết Chém Rách Màn Hình của Boss 3-1 Băng Kiếm Tiên (Mực tàu + Tia băng trắng xanh)
 /* Cập nhật Phân Thân Huyễn Ảnh của Boss 3-3 (Băng Long Tuyết Nữ) */
 if(G.frostDragonClones&&G.frostDragonClones.length){
  for(let i=G.frostDragonClones.length-1;i>=0;i--){
   const cl=G.frostDragonClones[i];
   cl.life-=dt;
   if(cl.life<=0||!G.boss||G.boss.dead){G.frostDragonClones.splice(i,1);continue;}
   cl.ang=(cl.ang||0)+cl.spd*dt;
   cl.x=clamp(CX+Math.cos(cl.ang)*cl.rad,60,W-60);
   cl.y=clamp(CY+Math.sin(cl.ang)*cl.rad*0.72,80,H-70);
   cl.shootT=(cl.shootT||1.6)-dt;
   if(cl.shootT<=0){
    cl.shootT=1.85;
    const aliveM=Object.values(G.minions||{}).filter(mn=>mn&&mn.alive);
    const tgt=aliveM.length?aliveM[irand(0,aliveM.length-1)]:null;
    const gx=tgt?tgt.x:CX,gy=tgt?tgt.y:CY;
    G.eProjectiles.push({x:cl.x,y:cl.y-36,tx:gx,ty:gy,speed:360,bossAoeR:68,impactX:gx,impactY:gy,
     dmg:Math.max(15,Math.ceil((G.boss.dmg||60)*0.45)),towerDmg:Math.max(15,Math.ceil((G.boss.dmg||60)*0.55)),
     pctMaxHp:0,dead:false,isFrostSword:true,targetKind:tgt?"minion":"castle",targetRef:tgt,attacker:G.boss,
     fxInst:fx("projectiles/holy-lance-flight",cl.x,cl.y-36,{scale:0.95,layer:2,loop:true,life:2.2})});
   }
  }
 }
 if(G.screenRifts&&G.screenRifts.length){
  for(let ri=0;ri<G.screenRifts.length;ri++){
   const rf=G.screenRifts[ri];
   if(!rf||rf.t<=0)continue;
   const prog=clamp(rf.t/Math.max(0.05,rf.maxT||0.36),0,1);
   const halfL=(rf.len||180)*(0.72+(1-prog)*0.38)*0.5;
   const wCore=(rf.heavy?11:7)*prog;
   c.save();
   c.translate(rf.x,rf.y);
   c.rotate(rf.ang||0);
   c.globalAlpha=Math.min(1,prog*1.35);
   // Viền rách mực tàu đen thủy mặc
   c.fillStyle="rgba(8,14,26,0.92)";
   c.beginPath();
   c.moveTo(-halfL*1.12,0);
   c.quadraticCurveTo(-halfL*0.2,-wCore*2.2,halfL*1.12,0);
   c.quadraticCurveTo(halfL*0.2,wCore*2.2,-halfL*1.12,0);
   c.closePath();c.fill();
   // Vệt sáng băng lam rách không gian
   c.fillStyle="rgba(56,225,255,0.92)";
   c.beginPath();
   c.moveTo(-halfL,0);
   c.quadraticCurveTo(0,-wCore*1.25,halfL,0);
   c.quadraticCurveTo(0,wCore*1.25,-halfL,0);
   c.closePath();c.fill();
   // Lõi trắng chói sắc lẹm
   c.fillStyle="#ffffff";
   c.beginPath();
   c.moveTo(-halfL*0.86,0);
   c.quadraticCurveTo(0,-wCore*0.48,halfL*0.86,0);
   c.quadraticCurveTo(0,wCore*0.48,-halfL*0.86,0);
   c.closePath();c.fill();
   c.restore();
  }
 }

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
  c.font='700 13px "Vollkorn",sans-serif';
  const lbl="❄ BÃO TUYẾT · Rê chuột phá băng cứu đồng minh!";
  const tw=c.measureText(lbl).width+20;
  c.fillStyle="rgba(14,44,74,0.84)";c.fillRect(CX-tw/2,58,tw,24);
  c.fillStyle="#b8f2ff";c.textAlign="center";c.textBaseline="middle";
  c.fillText(lbl,CX,70);
 }
 c.restore();
}
