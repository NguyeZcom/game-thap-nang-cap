/* ============================================================
   desert-map2.js: Cơ chế môi trường Map 2 Sa Mạc Gió Cát (2-1, 2-2, 2-3)
   Gồm 8 cơ chế đã duyệt (#1, #2, #3, #4, #7, #8, #9, #10), đặc tính 18 quái mới
   và bộ kỹ năng 5 Phase cho 3 Boss: Bọ Cạp Chúa, Pharaoh Bão Cát, Leviathan Cát.
   ============================================================ */
"use strict";

const DESERT_WINDS=[
 {dx:1,dy:0,name:"Đông →"},
 {dx:-1,dy:0,name:"← Tây"},
 {dx:0,dy:1,name:"Nam ↓"},
 {dx:0,dy:-1,name:"↑ Bắc"}
];

function isDesertRun(){return !!(G&&G.isDesert)}
function isDesertSandstorm(){return !!(G&&G.isDesert&&(G.sandstormDur>0||G.sandstormPermanent))}

function initDesertMonster(mon){
 if(!mon||!mon.def)return;
 const d=mon.def;
 if(d.burrow){
  mon.burrowed=true;
  mon.burrowSurfaceR=195;
 }
 if(d.dodgeFirst)mon.dodgeReady=true;
 if(d.sandArmor||((G&&G.isDesert)&&(mon.elite||mon.boss))){
  const pct=d.sandArmor||(mon.boss?0.15:0.22);
  mon.maxSandShield=Math.max(1,Math.ceil(mon.maxHp*pct));
  mon.sandShield=mon.maxSandShield;
 }
}

/* #1 Bão Cát · #3 Cát Lún · #7 Ốc Đảo Ảo Ảnh · #8 Gió Đổi Hướng */
function updateDesertEnvironment(dt){
 if(!isDesertRun())return;
 // #8 Gió thổi đổi hướng mỗi wave
 if(G.desertWindWave!==G.wave||!G.desertWind){
  G.desertWindWave=G.wave;
  G.desertWind=DESERT_WINDS[(Math.max(1,G.wave||1)+Math.floor(G.mapBg||0))%DESERT_WINDS.length];
 }
 // #1 Bão Cát theo chu kỳ (mỗi 48s kéo dài 13s)
 if(G.sandstormDur>0){
  G.sandstormDur=Math.max(0,G.sandstormDur-dt);
 }else if(!G.sandstormPermanent){
  G.sandstormTimer=(G.sandstormTimer||48)-dt;
  if(G.sandstormTimer<=0){
   G.sandstormDur=13;
   G.sandstormTimer=48;
   addText(CX,CY-140,"BÃO CÁT NỔI LÊN!","#ffd266",22);
  }
 }
 // Buff tốc đánh từ phá Ốc Đảo Ảo Ảnh (#7)
 if(G.mirageHasteT>0)G.mirageHasteT=Math.max(0,G.mirageHasteT-dt);
 if(G.quicksandCurseT>0)G.quicksandCurseT=Math.max(0,G.quicksandCurseT-dt);

 // #7 Ốc Đảo Ảo Ảnh (mỗi 38s xuất hiện 12s)
 if(!G.mirage){
  G.mirageCd=(G.mirageCd==null?28:G.mirageCd)-dt;
  if(G.mirageCd<=0){
   G.mirageCd=38;
   const a=rand(0,Math.PI*2),rad=clamp(Math.min(W,H)*0.30,170,280);
   const mx=clamp(CX+Math.cos(a)*rad,90,W-90);
   const my=clamp(CY+Math.sin(a)*rad,110,H-90);
   G.mirage={x:mx,y:my,r:52,hp:5,maxHp:5,life:12,maxLife:12,hitCd:0};
   addText(mx,my-54,"Ốc Đảo Ảo Ảnh!","#6cf0ff",17);
  }
 }else{
  const mg=G.mirage;
  mg.life-=dt;
  mg.hitCd=Math.max(0,mg.hitCd-dt);
  if(mouse&&mouse.inside&&Math.hypot(mouse.x-mg.x,mouse.y-mg.y)<=mg.r+28&&mg.hitCd<=0){
   mg.hitCd=0.22;mg.hp--;
   fx("impacts/hit-spark",mg.x+rand(-16,16),mg.y+rand(-16,16),{scale:0.8,layer:2});
   if(mg.hp<=0){
    // Phá vỡ Ảo Ảnh -> thưởng vàng + buff tốc đánh +20% trong 10s
    const bonusGold=Math.max(80,Math.ceil(90*(G.wave||1)*((worldStageConfig()||{}).goldMul||2)));
    spawnPickup("gold",bonusGold,mg.x,mg.y);
    G.mirageHasteT=10;
    fx("holy/aegis-ward",mg.x,mg.y,{scale:1.4,layer:2});
    addText(mg.x,mg.y-30,"+"+fmtN(bonusGold)+" Vàng · +20% Tốc Đánh!","#7bf19a",18);
    sfx("coin");
    G.mirage=null;
   }
  }else if(mg.life<=0){
   // Bỏ qua Ảo Ảnh -> hóa thành 8 quái Sa Mạc
   fx("shadow/necro-summon-circle",mg.x,mg.y,{scale:1.3,layer:2});
   addText(mg.x,mg.y-30,"Ảo Ảnh hóa bầy quái!","#ff8f70",17);
   for(let i=0;i<8;i++){
    if(aliveMonsters()<MONSTER_ALIVE_CAP)
     spawnMonster(null,mg.x+rand(-48,48),mg.y+rand(-42,42));
   }
   G.mirage=null;
  }
 }

 // Cập nhật vùng Cát Lún (#3) — gắn hiệu ứng PVFX nature/quicksand xoay xoáy liên tục
 if(G.quicksandZones&&G.quicksandZones.length){
  G.quicksandZones=G.quicksandZones.filter(z=>{
   z.life-=dt;
   z.fxT=(z.fxT||0)-dt;
   if(z.life>0&&z.fxT<=0){
    z.fxT=1.35;
    fx("nature/quicksand",z.x,z.y,{scale:Math.max(1.1,(z.r||80)/52),layer:0,life:1.45,alpha:0.9});
   }
   return z.life>0;
  });
 }
 // Ụ Cát / Cổng Cát: mọc định kỳ mỗi 40s (tối đa 2 ụ cùng lúc), càng về sau càng trâu;
 // quái đi ngang qua được buff Giáp Cát -> người chơi cần phá sớm để tránh rủi ro
 if(!G.sandGates)G.sandGates=[];
 G.sandGateCd=(G.sandGateCd==null?22:G.sandGateCd)-dt;
 if(G.sandGateCd<=0&&G.sandGates.length<2){
  G.sandGateCd=40;
  const a=rand(0,Math.PI*2),rad=clamp(Math.min(W,H)*0.36,210,330);
  const gx=clamp(CX+Math.cos(a)*rad,95,W-95);
  const gy=clamp(CY+Math.sin(a)*rad,110,H-95);
  const cfg=worldStageConfig();
  const gMul=cfg?cfg.globalMul:1.65;
  // Máu Ụ Cát cân bằng & tăng dần theo wave + thời gian (càng về sau càng trâu)
  const gateHp=Math.max(450,Math.ceil((550+(G.wave||1)*260+Math.floor((G.time||0)*9))*gMul));
  G.sandGates.push({x:gx,y:gy,r:46,buffR:98,hp:gateHp,maxHp:gateHp,hitCd:0,pulseT:0});
  fx("impacts/ground-slam",gx,gy,{scale:1.2,layer:1});
  addText(gx,gy-52,"Ụ Cát Mọc Lên!","#ffd266",17);
 }
 if(G.sandGates.length){
  const mDmg=Math.max(20,Math.ceil((G.mouseDmg||25)*1.4));
  G.sandGates=G.sandGates.filter(gate=>{
   gate.hitCd=Math.max(0,(gate.hitCd||0)-dt);
   gate.pulseT=(gate.pulseT||0)+dt;
   // Buff Giáp Cát cho quái đi ngang qua Ụ Cát
   if(gate.pulseT>=0.35){
    gate.pulseT=0;
    for(const m of G.monsters){
     if(m.dead||m.isChest||m.boss)continue;
     if(Math.hypot(m.x-gate.x,m.y-gate.y)<=gate.buffR&&!(m.sandShield>0)){
      m.maxSandShield=Math.max(1,Math.ceil(m.maxHp*0.28));
      m.sandShield=m.maxSandShield;
      fx("holy/aegis-ward",m.x,m.y-12,{scale:0.55,layer:2,alpha:0.85});
     }
    }
   }
   // Người chơi rê/đánh chuột vào Ụ Cát để phá sớm (cộng thêm Thợ Săn Ụ Cát & Tinh Anh 023)
   const gateBonus=1+(typeof treeFx==="function"?(treeFx().gateEliteDmgPct||0):0)/100;
   if(mouse&&mouse.inside&&Math.hypot(mouse.x-gate.x,mouse.y-gate.y)<=gate.r+(G.mouseRadius||60)*0.7&&gate.hitCd<=0){
    gate.hitCd=Math.max(0.18,(G.mouseRate||0.75)*0.65);
    const hitAmt=Math.ceil(mDmg*gateBonus);
    gate.hp-=hitAmt;
    fx("impacts/hit-spark",gate.x+rand(-14,14),gate.y-10+rand(-10,10),{scale:0.7,layer:2});
    addText(gate.x+rand(-8,8),gate.y-42,fmtN(hitAmt),"#ffd94d",14);
   }
   // Tháp phụ & Tướng gần Ụ Cát cũng phụ bắn phá nếu trong tầm (bỏ qua tháp hồi máu / đang đóng băng)
   if(gate.hp>0&&gate.pulseT===0){
    for(const t of Object.values(G.towers||{})){
     if(t&&t.hp>0&&!(t.frozenT>0)&&t.def&&t.def.dmg>0&&distFast(t.x-gate.x,t.y-gate.y)<=towerRange(t)){
      gate.hp-=Math.max(10,Math.ceil(towerDmg(t)*0.35));
     }
    }
   }
   if(gate.hp<=0){
    fx("explosions/big-explosion",gate.x,gate.y-12,{scale:1.25,layer:2});
    sfx("boom");
    const rewardG=Math.max(100,Math.ceil((100+(G.wave||1)*25)*((worldStageConfig()||{}).goldMul||2.3)));
    spawnPickup("gold",rewardG,gate.x,gate.y);
    spawnPickup("xp",Math.max(15,Math.ceil(12+(G.wave||1)*4)),gate.x+16,gate.y);
    addText(gate.x,gate.y-36,"Phá Ụ Cát! +"+fmtN(rewardG)+" Vàng","#7bf19a",18);
    return false;
   }
   return true;
  });
 }
 // Cập nhật Tia Nắng Pharaoh (telegraph -> bắn)
 if(G.bossBeams&&G.bossBeams.length){
  G.bossBeams=G.bossBeams.filter(b=>{
   b.t-=dt;
   if(!b.fired&&b.t<=0.45){
    b.fired=true;
    fx("explosions/fire-nova",b.tx,b.ty,{scale:1.5,layer:2});
    sfx("boom");
    const aoe=bossAoeTargets(b.tx,b.ty,95,0);
    aoe.towers.forEach(t=>damageSubTower(t,percentOfInt(t.maxHp,10),{dmgType:"magic",fromBoss:true}));
    aoe.minions.forEach(mn=>damageMinion(mn,b.dmg,{dmgType:"magic"}));
   }
   return b.t>0;
  });
 }
 // Cập nhật Xoáy Cát Leviathan (kéo Tướng + nổ)
 if(G.sandVortices&&G.sandVortices.length){
  G.sandVortices=G.sandVortices.filter(v=>{
   v.life-=dt;
   if(G.minions)Object.values(G.minions).forEach(mn=>{
    if(!mn||!mn.alive)return;
    const dx=v.x-mn.x,dy=v.y-mn.y,d=Math.hypot(dx,dy)||1;
    if(d<v.r){mn.x+=dx/d*85*dt;mn.y+=dy/d*85*dt}
   });
   if(v.life<=0){
    fx("impacts/ground-slam",v.x,v.y,{scale:1.5,layer:2});
    const aoe=bossAoeTargets(v.x,v.y,v.r*0.85,0);
    aoe.minions.forEach(mn=>damageMinion(mn,v.dmg,{dmgType:"physical"}));
    aoe.towers.forEach(t=>damageSubTower(t,percentOfInt(t.maxHp,8),{dmgType:"physical",fromBoss:true}));
    return false;
   }
   return true;
  });
 }
}

/* Môi trường Map 2 Sa Mạc ảnh hưởng chỉ số Tháp & Tướng:
   - Miễn nhiễm hoàn toàn: Golem, Rồng (tướng), Tháp Ánh Sáng, Tháp Hồi Phục
   - Liên quan lửa (+20% dmg): Tháp Lửa, Pháp Sư Lửa, Rồng
   - Trụ Băng, Tướng Băng, Cung Thủ, Tháp Cung, Tháp Pháo: -20% dmg & -20% tốc đánh
   - Trụ Địa Chấn: +20% phạm vi
   - Các Tháp & Tướng khác: -20% phạm vi, cộng dồn trừ thêm -20% khi Bão Cát nổi lên (tổng -40%, sàn 50%) */
const DESERT_EXEMPT_TOWERS=new Set(["light","heal"]);
const DESERT_EXEMPT_HEROES=new Set(["golem","dragon"]);
const DESERT_WEAK_TOWERS=new Set(["frost","archer","cannon"]);
const DESERT_WEAK_HEROES=new Set(["cryomancer","archer"]);
const DESERT_FIRE_TOWERS=new Set(["flame"]);
const DESERT_FIRE_HEROES=new Set(["pyromancer","dragon"]);

function desertResistPct(){
 return typeof treeFx==="function"?Math.min(20,treeFx().desertResistPct||0):0;
}
function desertTowerDmgMul(def){
 if(!isDesertRun()||!def)return 1;
 if(DESERT_FIRE_TOWERS.has(def.id))return 1.20;
 if(DESERT_WEAK_TOWERS.has(def.id))return (80+desertResistPct())/100;
 return 1;
}
function desertTowerRateMul(def){
 if(!isDesertRun()||!def)return 1;
 let mul=DESERT_WEAK_TOWERS.has(def.id)?(80+desertResistPct())/100:1;
 if(G.mirageHasteT>0)mul*=1.20;
 return mul;
}
function desertTowerRangeMul(def){
 if(!isDesertRun()||!def)return 1;
 if(DESERT_EXEMPT_TOWERS.has(def.id))return 1;
 if(def.id==="quake")return 1.20;
 let pct=80+desertResistPct();
 if(isDesertSandstorm())pct-=20;
 return Math.max(0.50,pct/100);
}
function desertHeroDmgMul(def){
 if(!isDesertRun()||!def)return 1;
 if(DESERT_FIRE_HEROES.has(def.id))return 1.20;
 if(DESERT_WEAK_HEROES.has(def.id))return (80+desertResistPct())/100;
 return 1;
}
function desertHeroRateMul(def){
 if(!isDesertRun()||!def)return 1;
 let mul=DESERT_WEAK_HEROES.has(def.id)?(80+desertResistPct())/100:1;
 if(G.mirageHasteT>0)mul*=1.20;
 return mul;
}
function desertHeroRangeMul(def){
 if(!isDesertRun()||!def)return 1;
 if(DESERT_EXEMPT_HEROES.has(def.id))return 1;
 let pct=80+desertResistPct();
 if(isDesertSandstorm())pct-=20;
 return Math.max(0.50,pct/100);
}

/* #3 Cát Lún & Bão Cát làm chậm Tướng đi bộ */
function desertHeroSpeedMul(mn){
 if(!isDesertRun()||!mn||!mn.def)return 1;
 if(mn.def.id==="dragon"||mn.def.fly)return 1;
 let mul=1;
 if(isDesertSandstorm())mul*=0.75;
 if(G.quicksandCurseT>0)mul*=0.65;
 if(G.quicksandZones&&G.quicksandZones.some(z=>Math.hypot(mn.x-z.x,mn.y-z.y)<=z.r))mul*=0.68;
 return Math.max(0.45,mul);
}

/* #1 + #2 + #8 Hệ số tốc chạy quái Sa Mạc */
function desertMonsterSpeedMul(m,mvx,mvy){
 if(!isDesertRun()||!m)return 1;
 let mul=1;
 if(m.burrowed)mul*=1.38;
 if(isDesertSandstorm())mul*=1.15;
 if(G.desertWind){
  const dot=mvx*G.desertWind.dx+mvy*G.desertWind.dy;
  if(dot>0.35)mul*=1.20;
  else if(dot<-0.35)mul*=0.90;
 }
 return mul;
}

/* #2 Quái Chui Cát tự trồi lên khi áp sát mục tiêu */
function checkDesertBurrowSurface(m,d){
 if(!m||!m.burrowed)return;
 if(d<=(m.burrowSurfaceR||195)){
  m.burrowed=false;
  fx("impacts/ground-slam",m.x,m.y,{scale:0.8,layer:1});
 }
}

/* #2 Chui Cát miễn đòn bắn xa / Địa Chấn ép trồi · #9 Giáp Cát · Né đòn · Phản gai */
function desertModifyIncomingDamage(m,dmg,dmgType,opts){
 if(!m||m.isChest)return dmg;
 opts=opts||{};
 const src=String(opts.source||"");
 if(m.burrowed){
  const isQuake=src.indexOf("Địa Chấn")>=0||src.indexOf("Bẫy")>=0||src==="Chiêu chuột"||src.indexOf("Thần Thông")>=0;
  if(isQuake){
   m.burrowed=false;
   fx("impacts/ground-slam",m.x,m.y,{scale:0.9,layer:1});
   addText(m.x,m.y-36,"Trồi lên!","#ffd94d",14);
  }else if(src.indexOf("Tháp · ")===0||src.indexOf("Lâu đài")===0){
   return 0; // Đang chui cát miễn nhiễm đòn bắn tầm xa
  }
 }
 if(m.dodgeReady&&dmgType==="physical"){
  m.dodgeReady=false;
  addText(m.x,m.y-34,"Né!","#aeeeff",13);
  return 0;
 }
 // #9 Giáp Cát: giảm 25% sát thương vật lý; Phép phá Giáp Cát x1.6
 if(m.sandShield>0){
  const breakAmt=dmgType==="magic"?Math.ceil(dmg*1.6):dmgType==="mixed"?Math.ceil(dmg*1.25):dmg;
  m.sandShield=Math.max(0,m.sandShield-breakAmt);
  if(m.sandShield<=0)addText(m.x,m.y-42,"Vỡ Giáp Cát!","#ffe07d",13);
  if(dmgType==="physical")dmg=Math.max(1,Math.ceil(dmg*0.75));
 }
 // Xương Rồng Lăn phản 15% sát thương lên Tướng cận chiến
 if(m.def&&m.def.thorns&&opts.meleeMinion&&opts.meleeMinion.alive){
  damageMinion(opts.meleeMinion,Math.max(1,Math.ceil(dmg*m.def.thorns)),{dmgType:"physical"});
 }
 return dmg;
}

/* Hiệu ứng khi quái Sa Mạc chết: Phân thân Golem Cát, Đá Đỏ Tinh Anh Map 2, Bụi Cát */
function desertOnMonsterDeath(m){
 if(!m||!m.def)return;
 const d=m.def;
 // Golem Cát Chảy tách thành 2 Golem Cát Nhỏ
 if(d.splitOnDeath&&!m.isSplitChild&&aliveMonsters()<MONSTER_ALIVE_CAP-2){
  for(let i=0;i<2;i++){
   const child=spawnMonster("d_sandgolem",m.x+(i?22:-22),m.y+rand(-14,14));
   if(child){
    child.isSplitChild=true;
    child.maxHp=child.hp=Math.max(1,Math.ceil(m.maxHp*0.32));
    child.dmg=Math.max(1,Math.ceil(m.dmg*0.6));
   }
  }
 }
 // Xác Ướp chết bung bụi cát
 if(d.dustCloud){
  fx("smoke/dust-puff",m.x,m.y,{scale:1.2,layer:1,alpha:0.85});
 }
 // Tinh Anh Map 2 có tỉ lệ rơi thẳng 0,5 Đá Đỏ (trần 4 Đá Đỏ/trận để tránh lạm phát)
 if(m.elite&&!m.boss&&isDesertRun()&&(G.desertEliteShards||0)<4){
  const cfg=worldStageConfig();
  const ch=cfg&&cfg.eliteShardChance?cfg.eliteShardChance:0;
  if(ch>0&&Math.random()<ch){
   G.desertEliteShards=Math.round(((G.desertEliteShards||0)+0.5)*10)/10;
   G.shardsRun=Math.round(((G.shardsRun||0)+0.5)*10)/10;
   addText(m.x,m.y-52,"+0,5 Đá Đỏ!","#ff7878",17);
  }
 }
}

/* Kỹ năng 5 Phase cho 3 Boss Map 2 (2-1, 2-2, 2-3) */
function updateDesertBossSkills(m,dt,tx,ty,targetKind,target){
 if(!m||!m.boss||!m.def||!m.def.special)return;
 const sp=m.def.special;
 if(sp!=="scorpion_empress"&&sp!=="pharaoh_sand"&&sp!=="dune_leviathan")return;
 const phase=m.phase||1;
 m.desertSkillCd=(m.desertSkillCd==null?5.5:m.desertSkillCd)-dt;
 // Phase 5 Pharaoh -> Bão Cát Vĩnh Viễn
 if(sp==="pharaoh_sand"&&phase>=5&&!G.sandstormPermanent){
  G.sandstormPermanent=true;
  addText(CX,CY-150,"PHARAOH GỌI BÃO CÁT VĨNH VIỄN!","#ffd266",22);
 }
 if(m.desertSkillCd>0)return;
 m.desertSkillCd=phase>=5?4.5:6.2;

 if(sp==="scorpion_empress"){
  const bs=m.phaseScale||1;
  if(phase>=2&&Math.random()<0.45){
   // Lặn Cát Đột Kích sang gần 1 tháp phụ ngẫu nhiên
   const aliveT=Object.values(G.towers||{}).filter(t=>t&&t.hp>0);
   if(aliveT.length){
    fx("nature/quicksand",m.x,m.y,{scale:1.4*bs,layer:2});
    const pickT=aliveT[irand(0,aliveT.length-1)];
    const ang=Math.atan2(pickT.y-CY,pickT.x-CX);
    m.x=clamp(pickT.x+Math.cos(ang)*70,60,W-60);
    m.y=clamp(pickT.y+Math.sin(ang)*70,70,H-60);
    m.prevX=m.x;m.prevY=m.y;
    fx("nature/earth-spike",m.x,m.y,{scale:1.6*bs,layer:3});
    fx("impacts/rock-shatter",m.x,m.y+4,{scale:1.5*bs,layer:2});
    addText(m.x,m.y-70,"Lặn Cát Đột Kích!","#ffd266",17);
   }
  }else if(phase>=3&&Math.random()<0.45){
   // Triệu hồi 8 Bọ Cạp Cát
   fx("nature/fissure",m.x,m.y,{scale:1.5*bs,layer:2});
   fx("nature/spore-burst",m.x,m.y-24,{scale:1.4*bs,layer:3});
   addText(m.x,m.y-70,"Triệu Hồi Ổ Bọ Cạp!","#ffae52",17);
   for(let i=0;i<8;i++)if(aliveMonsters()<MONSTER_ALIVE_CAP)spawnMonster("d_scorpion",m.x+rand(-90,90),m.y+rand(-70,70));
  }else{
   // Quất đuôi 3–5 tia độc (kích hoạt hoạt ảnh Skill 2 chậm mượt phi tuyến cho Boss 2-1 Anime)
   m.skill2AnimT=1.65;m.skill2Dur=1.65;
   fx("melee/whip-crack",m.x+(m.face||1)*34*bs,m.y-46*bs,{scale:1.4*bs,layer:3});
   if(typeof triggerBossCinematic==="function")triggerBossCinematic("boss_2_1","skill",{x:m.x,y:m.y,tx:tx,ty:ty,phase:phase,scale:bs});
   const nBolts=phase>=5?5:3;
   for(let i=0;i<nBolts;i++){
    const off=(i-(nBolts-1)/2)*52;
    G.eProjectiles.push({x:m.x,y:m.y-42,tx:tx+off,ty:ty-20,speed:310,bossAoeR:76,impactX:tx+off,impactY:ty,
     impactFx:"explosions/toxic-explosion",
     dmg:percentOfInt(m.dmg,75),towerDmg:percentOfInt(m.dmg,90),pctMaxHp:0,dead:false,
     targetKind:targetKind||"castle",targetRef:target,attacker:m,
     fxInst:fx("projectiles/acid-glob-flight",m.x,m.y-42,{scale:1.15,layer:3,loop:true,life:3})});
   }
  }
 }else if(sp==="pharaoh_sand"){
  const bs=m.phaseScale||1;
  m.skill2AnimT=1.75;m.skill2Dur=1.75;
  if(phase>=4&&Math.random()<0.48){
   // Tia Nắng Hủy Diệt (telegraph đỏ 1.8s -> bắn)
   const aliveT=Object.values(G.towers||{}).filter(t=>t&&t.hp>0);
   const pt=aliveT.length?aliveT[irand(0,aliveT.length-1)]:{x:tx,y:ty};
   if(!G.bossBeams)G.bossBeams=[];
   G.bossBeams.push({sx:m.x,sy:m.y-60,tx:pt.x,ty:pt.y,t:1.8,fired:false,dmg:percentOfInt(m.dmg,140)});
   fx("holy/holy-cast",m.x,m.y-58*bs,{scale:1.35*bs,layer:3});
   fx("telegraphs/lock-on-reticle",pt.x,pt.y-18,{scale:1.3,life:1.75,layer:3});
   if(typeof triggerBossCinematic==="function")triggerBossCinematic("boss_2_2","ult",{x:m.x,y:m.y,tx:pt.x,ty:pt.y,phase:phase,scale:bs});
   addText(m.x,m.y-74,"Tia Nắng Hủy Diệt!","#ffe066",18);
  }else if(phase>=2&&Math.random()<0.5){
   // Lời Nguyền Cát Lún + Giáp Cát
   G.quicksandCurseT=6;
   m.sandShield=Math.min(m.maxSandShield||m.maxHp*0.15,(m.sandShield||0)+Math.ceil(m.maxHp*0.08));
   fx("holy/aegis-ward",m.x,m.y-34*bs,{scale:1.45*bs,layer:3});
   fx("wind/tornado",m.x,m.y,{scale:1.5*bs,layer:2});
   addText(m.x,m.y-74,"Lời Nguyền Cát Lún!","#f5c451",17);
  }else if(phase>=3){
   fx("shadow/grave-rise",m.x,m.y,{scale:1.6*bs,layer:2});
   for(let i=0;i<6;i++)if(aliveMonsters()<MONSTER_ALIVE_CAP){
    const mx=m.x+rand(-110,110),my=m.y+rand(-80,80);
    spawnMonster(i%2?"d_mummy":"d_mummyarcher",mx,my);
    fx("shadow/necro-summon-circle",mx,my,{scale:0.9,layer:2});
   }
  }
 }else if(sp==="dune_leviathan"){
  const bs=m.phaseScale||1;
  m.skill2AnimT=1.75;m.skill2Dur=1.75;
  if(phase>=2&&Math.random()<0.48){
   // Nuốt Chửng Vùng Cát (Xoáy Cát kéo Tướng + nổ)
   if(typeof triggerBossCinematic==="function")triggerBossCinematic("boss_2_3","ult",{x:m.x,y:m.y,tx:tx,ty:ty,phase:phase,scale:bs});
   if(!G.sandVortices)G.sandVortices=[];
   G.sandVortices.push({x:tx,y:ty,r:130,life:2.6,dmg:percentOfInt(m.dmg,120)});
   fx("wind/whirlwind",tx,ty,{scale:1.8,life:2.5,layer:2});
   fx("wind/vacuum-pull",tx,ty-8,{scale:1.5,life:1.8,layer:3});
   addText(tx,ty-46,"Xoáy Cát Nuốt Chửng!","#ffb347",17);
  }else if(phase>=3&&Math.random()<0.48){
   // Đào Hầm Xuyên Sân để lại 3 vũng cát lún + gọi Giun Cát
   if(!G.quicksandZones)G.quicksandZones=[];
   fx("nature/fissure",m.x,m.y,{scale:1.7*bs,layer:2});
   fx("impacts/rock-shatter",m.x,m.y,{scale:1.5*bs,layer:3});
   for(let i=0;i<3;i++){
    const qx=clamp(CX+rand(-220,220),80,W-80),qy=clamp(CY+rand(-160,160),90,H-80);
    G.quicksandZones.push({x:qx,y:qy,r:84,life:10});
    fx("nature/quicksand",qx,qy,{scale:1.5,life:2.2,layer:1});
   }
   for(let i=0;i<4;i++)if(aliveMonsters()<MONSTER_ALIVE_CAP)spawnMonster("d_sandworm",m.x+rand(-100,100),m.y+rand(-80,80));
   addText(m.x,m.y-74,"Đào Hầm Xuyên Sân!","#ffd266",18);
  }else{
   // Mưa Thiên Thạch Cát
   fx("fire/fire-cast",m.x,m.y-55*bs,{scale:1.35*bs,layer:3});
   for(let i=0;i<4;i++){
    const ox=tx+rand(-110,110),oy=ty+rand(-80,80);
    fx("telegraphs/meteor-shadow",ox,oy+6,{scale:1.3,life:1.1,layer:1});
    G.eProjectiles.push({x:m.x,y:m.y-50,tx:ox,ty:oy,speed:290,bossAoeR:88,impactX:ox,impactY:oy,
     impactFx:"fire/lava-burst",
     dmg:percentOfInt(m.dmg,85),towerDmg:percentOfInt(m.dmg,100),pctMaxHp:0,dead:false,
     targetKind:"castle",targetRef:null,attacker:m,
     fxInst:fx("fire/meteor-strike",m.x,m.y-50,{scale:1.05,layer:3,loop:true,life:3})});
   }
  }
 }
}

/* Vẽ ụ cát cho quái đang chui dưới cát (#2) */
function drawBurrowedMound(c,m,tsec){
 c.save();
 c.translate(m.x,m.y);
 const pulse=1+Math.sin(tsec*14+(m.wob||0))*0.12;
 c.fillStyle="rgba(168,118,52,0.82)";
 c.beginPath();c.ellipse(0,2,22*pulse,11*pulse,0,0,Math.PI*2);c.fill();
 c.strokeStyle="rgba(255,222,140,0.85)";c.lineWidth=2.2;
 c.beginPath();c.arc(0,2,16*pulse,Math.PI*1.1,Math.PI*1.9);c.stroke();
 c.restore();
}

/* Vẽ hiệu ứng môi trường Map 2: Sương Mù Cát (#4), Bão Cát (#1), Ảo Ảnh (#7), Cát Lún (#3), Tia Nắng Boss */
function drawDesertOverlays(c,tsec){
 if(!isDesertRun())return;
 c.save();
 // Vùng Cát Lún (#3)
 if(G.quicksandZones&&G.quicksandZones.length){
  G.quicksandZones.forEach(z=>{
   c.fillStyle="rgba(148,96,32,0.38)";
   c.beginPath();c.arc(z.x,z.y,z.r,0,Math.PI*2);c.fill();
   c.strokeStyle="rgba(245,196,81,0.55)";c.lineWidth=2;
   c.beginPath();c.arc(z.x,z.y,z.r*(0.65+0.15*Math.sin(tsec*4)),0,Math.PI*2);c.stroke();
  });
 }
 // Ụ Cát / Cổng Cát (quái đi qua nhận Giáp Cát)
 if(G.sandGates&&G.sandGates.length){
  G.sandGates.forEach(g=>{
   const p=1+0.05*Math.sin(tsec*4.5);
   // Vòng ảnh hưởng buff Giáp Cát
   c.strokeStyle="rgba(245,196,81,0.35)";c.lineWidth=2;c.setLineDash([7,6]);
   c.beginPath();c.arc(g.x,g.y,g.buffR,0,Math.PI*2);c.stroke();c.setLineDash([]);
   // Thân Ụ Cát + Cổng Cát xoáy
   c.fillStyle="rgba(176,120,46,0.92)";
   c.beginPath();c.ellipse(g.x,g.y+8,40*p,22*p,0,0,Math.PI*2);c.fill();
   c.strokeStyle="#5c3610";c.lineWidth=3;c.stroke();
   c.fillStyle="rgba(255,212,92,0.85)";
   c.beginPath();c.ellipse(g.x,g.y-6,18*p,26*p,0,0,Math.PI*2);c.fill();
   c.strokeStyle="#fff2b2";c.lineWidth=2.5;c.stroke();
   // Thanh máu Ụ Cát
   const bw=64,bh=7,frac=clamp(g.hp/Math.max(1,g.maxHp),0,1);
   c.fillStyle="rgba(0,0,0,0.72)";c.fillRect(g.x-bw/2,g.y-46,bw,bh);
   c.fillStyle="#f5b921";c.fillRect(g.x-bw/2,g.y-46,bw*frac,bh);
  });
 }
 // Xoáy Cát Leviathan
 if(G.sandVortices&&G.sandVortices.length){
  G.sandVortices.forEach(v=>{
   c.save();c.translate(v.x,v.y);c.rotate(tsec*4.5);
   c.strokeStyle="rgba(255,196,80,0.8)";c.lineWidth=3;
   c.beginPath();c.arc(0,0,v.r*0.75,0,Math.PI*1.5);c.stroke();
   c.beginPath();c.arc(0,0,v.r*0.42,Math.PI*0.4,Math.PI*1.9);c.stroke();
   c.restore();
  });
 }
 // Tia Nắng Pharaoh (telegraph đỏ -> laser vàng)
 if(G.bossBeams&&G.bossBeams.length){
  G.bossBeams.forEach(b=>{
   c.beginPath();c.moveTo(b.sx,b.sy);c.lineTo(b.tx,b.ty);
   if(!b.fired){
    c.strokeStyle="rgba(255,70,50,0.65)";c.lineWidth=6;c.setLineDash([12,8]);c.stroke();c.setLineDash([]);
   }else{
    c.strokeStyle="rgba(255,220,90,0.92)";c.lineWidth=22;c.stroke();
    c.strokeStyle="#ffffff";c.lineWidth=8;c.stroke();
   }
  });
 }
 // #7 Ốc Đảo Ảo Ảnh
 if(G.mirage){
  const mg=G.mirage,p=1+0.08*Math.sin(tsec*5);
  c.fillStyle="rgba(80,225,255,0.22)";
  c.beginPath();c.arc(mg.x,mg.y,mg.r*p,0,Math.PI*2);c.fill();
  c.strokeStyle="#ffe07d";c.lineWidth=3;
  c.beginPath();c.arc(mg.x,mg.y,mg.r*p,0,Math.PI*2);c.stroke();
  // Thanh HP ảo ảnh
  const bw=54,bh=6,frac=clamp(mg.hp/mg.maxHp,0,1);
  c.fillStyle="rgba(0,0,0,0.65)";c.fillRect(mg.x-bw/2,mg.y-mg.r-14,bw,bh);
  c.fillStyle="#6cf0ff";c.fillRect(mg.x-bw/2,mg.y-mg.r-14,bw*frac,bh);
 }
 // #4 Sương Mù Cát mờ nhẹ ở rìa bản đồ (~72% bán kính trở ra)
 const maxR=Math.hypot(W,H)*0.56;
 const veil=c.createRadialGradient(CX,CY,maxR*0.62,CX,CY,maxR);
 const storm=isDesertSandstorm();
 veil.addColorStop(0,"rgba(220,170,85,0)");
 veil.addColorStop(0.75,storm?"rgba(204,148,66,0.22)":"rgba(204,158,82,0.08)");
 veil.addColorStop(1,storm?"rgba(186,128,48,0.44)":"rgba(186,138,64,0.26)");
 c.fillStyle=veil;c.fillRect(0,0,W,H);

 // #1 Bão Cát: vệt cát bay chéo siêu nhẹ (1 lần stroke)
 if(storm){
  const wdx=(G.desertWind?G.desertWind.dx:1)*1.4+0.7;
  const wdy=(G.desertWind?G.desertWind.dy:0)*1.1+0.35;
  c.strokeStyle="rgba(255,226,158,0.34)";c.lineWidth=2;
  c.beginPath();
  for(let i=0;i<36;i++){
   const px=((i*197+tsec*540*wdx)%W+W)%W;
   const py=((i*131+tsec*340*wdy)%H+H)%H;
   c.moveTo(px,py);c.lineTo(px+wdx*34,py+wdy*22);
  }
  c.stroke();
 }
 // Nhãn gió / bão cát gọn phía trên
 if(G.desertWind){
  const label=storm?("BÃO CÁT · Gió "+G.desertWind.name):("Gió Sa Mạc: "+G.desertWind.name);
  c.font='700 13px "Vollkorn",sans-serif';
  const tw=c.measureText(label).width+20;
  c.fillStyle=storm?"rgba(128,62,14,0.82)":"rgba(24,18,12,0.68)";
  c.fillRect(CX-tw/2,58,tw,24);
  c.fillStyle=storm?"#ffe27a":"#f3deb0";
  c.textAlign="center";c.textBaseline="middle";
  c.fillText(label,CX,70);
 }
 c.restore();
}
