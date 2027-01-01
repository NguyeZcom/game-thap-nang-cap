/* ============================================================
   12-update-game-monsters.js: Cập nhật trận: chiêu chuột, quái chọn mục tiêu tướng/tháp phụ/lâu đài, boss
   Game Tháp Nâng Cấp · module classic script, nạp theo thứ tự số
   ============================================================ */
"use strict";
/* ---------------- CẬP NHẬT GAMEPLAY ---------------- */
function nearestMonster(x,y,range){
 let best=typeof gridFindNearest==="function"?gridFindNearest(x,y,range):null;
 let bd=best?dist2(x,y,best.x,best.y):range*range;
 if(!best&&typeof gridFindNearest!=="function"){
  for(const m of G.monsters){
   if(m.dead)continue;
   const d=dist2(x,y,m.x,m.y);
   if(d<bd){bd=d;best=m}
  }
 }
 if(G.mapChest&&!G.mapChest.dead){
  const dc=dist2(x,y,G.mapChest.x,G.mapChest.y);
  if(dc<bd){bd=dc;best=G.mapChest}
 }
 return best;
}
/* ĐẠN ĐẠO TO HƠN (0.2.38, Ngài chốt): mọi đạn bay của Tháp,
   Tướng và Cung Lâu Đài phóng to rõ rệt theo cấp nguồn bắn.
   Tháp Lv1 x1,55 -> Lv10 x2,225; Tướng Lv1 x1,65 -> Lv5
   x2,05 -> Lv10 x2,90, nên đạn Tướng Lv10 to
   gấp 1,76 lần đạn Tướng Lv1 và gấp 2,90 lần kích thước cũ.
   Chỉ đổi hình đạn/hiệu ứng trúng, không đổi sát thương. */
function projectileVisualMultiplier(kind,level){
 const lv=Math.max(1,Number(level)||1);
 if(kind==="hero"){
  if(lv<=5)return 1.65+0.10*(lv-1);
  return 2.05+0.17*(Math.min(lv,10)-5);
 }
 if(kind==="castle")return 1.60+0.06*(Math.min(15,lv)-1);
 return 1.55+0.075*(Math.min(10,lv)-1);
}
function fireProjectile(fromX,fromY,target,opts){
 const visualMul=projectileVisualMultiplier(
  opts.projKind||"tower",opts.projLevel||1);
 const p={x:fromX,y:fromY,sx:fromX,sy:fromY,target,speed:opts.speed||430,dmg:opts.dmg,el:opts.el,
  visualMul:visualMul,hitVisualMul:Math.pow(visualMul,0.65),
  hitFx:opts.hitFx,hitFx2:opts.hitFx2||null,splash:opts.splash||0,slow:opts.slow,poison:opts.poison,
  poisonDur:opts.poisonDur,poisonPct:opts.poisonPct,
  poisonSpread:opts.poisonSpread,poisonPierce:opts.poisonPierce,
  stunChance:opts.stunChance,stunDur:opts.stunDur,
  burn:opts.burn,pierceLeft:opts.pierceLeft||0,
  ballistic:!!opts.ballistic,trail:[],
  dist0:target?distFast(target.x-fromX,(target.y-20)-fromY):0,
  poisonPool:!!opts.poisonPool,poisonPoolR:opts.poisonPoolR||72,
  piercePercent:opts.piercePercent||80,
  source:opts.source||"Đạn",dmgType:opts.dmgType,dead:false,fxInst:null};
 if(opts.projFx){
  let initRot=0;
  if(target){
   const dx=target.x-fromX,dy=(target.y-20)-fromY,d=distFast(dx,dy)||1;
   if(p.ballistic){
    const arcH=clamp(d*0.18,20,68);
    initRot=Math.atan2(dy/d*p.speed-Math.PI*arcH*(p.speed/d),dx/d*p.speed);
   }else initRot=Math.atan2(dy,dx);
  }
  p.fxInst=fx(opts.projFx,fromX,fromY,{scale:(opts.projScale||0.72)*visualMul,layer:2,loop:true,follow:p,life:3,rot:initRot});
 }
 G.projectiles.push(p);sfx("shoot");
 return p;
}
/* Bắt đầu đưa một món vàng/EXP về lâu đài, hai cách:
   - "manual": người chơi rê chuột/chạm vòng chuột qua món đồ,
     nhặt thủ công, bay nhanh (MANUAL_PICKUP_SPEED).
   - "magnet": nam châm cấp 1-5 kéo bị động, thời gian bay cố
     định theo cấp 16/13/10/7/4 giây. Tốc độ từng món bằng
     khoảng cách chia thời gian của cấp, nên món gần cấp 1
     cũng không về trong 2 giây. Cấp 0 không vào cách này. */
function startOrbFly(o,mode){
 o.state="fly";o.flyT=0;o.flyMode=mode||"magnet";
 const dist=distFast(CX-o.x,(CY-46)-o.y);
 if(o.flyMode==="manual"){
  o.flyLevel=0;o.flyDur=dist/MANUAL_PICKUP_SPEED;
  o.flySpeed=MANUAL_PICKUP_SPEED;
 }else{
  o.flyLevel=magnetLevel();
  o.flyDur=magnetFlySeconds(o.flyLevel);
  o.flySpeed=o.flyDur>0?dist/o.flyDur:0;
 }
 o.trail=[];o.trailT=0;
 fxPool(o.kind==="gold"?"coin":"xp",o.x,o.y-8,{scale:0.65,layer:2});
 return o;
}
/* món đồ về tới lâu đài: cộng vàng/EXP đúng một lần */
function collectOrb(o){
 if(o.done)return;
 o.done=true;
 if(o.kind==="xp"){
  if(G.economy)G.economy.xpCollected+=o.val;
  addXp(o.val);
  if(Math.random()<0.25){fxPool("xp",CX,CY-52,{scale:0.7,layer:2});sfx("xp",{x:o.x})}
 }else{
  if(G.economy)G.economy.goldCollected+=o.val;
  G.goldRun=(G.goldRun||0)+o.val;
  addText(CX+rand(-28,28),CY-92,"+"+fmtN(o.val),"#ffd94d",14);
  if(Math.random()<0.35)fxPool("coin",CX,CY-52,{scale:0.7,layer:2});
  sfx("coin",{x:o.x});
 }
}
/* vòng chuột của người chơi có chạm món đồ không (nhặt thủ công) */
function manualPickupTouch(o){
 return distFast(o.x-mouse.x,o.y-mouse.y)
  <=Math.max(60,G.mouseRadius||0)+12;
}
/* BÙ VÀNG ĐẦU TRẬN + AN ỦI (0.1.87, Ngài chốt):
   - Màn 1, các mốc giây 8/16/24/29: vàng ĐÃ NHẬN trong trận
     (G.goldRun) dưới mốc 25/50/75/100 thì bù thẳng phần
     thiếu vào vàng đã nhận, nên sống tới giây 29 là chắc
     chắn đã nhận tối thiểu 100 vàng trước giây 30, kể cả xui
     không rơi/nhặt được đồng nào. Vàng rơi trên đất chưa
     nhặt vẫn nhặt thêm được như thường.
   - An Ủi Bậc 1 (nút 013): sống qua 30 giây mỗi lần chơi
     nhận 19/49/99/219/399 vàng theo cấp nút, đúng một lần
     mỗi lần chơi, cộng vào vàng đã nhận trong trận. */
const EARLY_GOLD_MARKS=[[8,25],[16,50],[24,75],[29,100]];
function updateEarlyGoldAndComfort(){
 if(!G||G.over)return;
 if(G.stage===1){
  while((G.earlyGoldStage||0)<EARLY_GOLD_MARKS.length&&
   G.time>=EARLY_GOLD_MARKS[G.earlyGoldStage][0]){
   const target=EARLY_GOLD_MARKS[G.earlyGoldStage][1];
   G.earlyGoldStage++;
   const missing=target-Math.floor(G.goldRun||0);
   if(missing>0){
    G.goldRun=(G.goldRun||0)+missing;
    if(G.economy){G.economy.goldDropped+=missing;
     G.economy.goldCollected+=missing}
    addText(CX,CY-118,"+"+fmtN(missing)+" vàng","#ffd94d",17);
    fxPool("coin",CX,CY-70,{scale:1.2,layer:3});sfx("coin");
    logEvent("early_gold",{detail:"bù vàng đầu trận +"+missing+
     " để đạt tối thiểu "+target+" vàng đã nhận"});
   }
  }
 }
 if(!G.comfortPaid&&G.time>=30){
  G.comfortPaid=true;
  const tfx=typeof treeFx==="function"?treeFx():null;
  const comfort=tfx?tfx.comfortGold:0;
  const comfortGem=tfx?tfx.comfortGem:0;
  if(comfort>0){
   G.goldRun=(G.goldRun||0)+comfort;
   if(G.economy){G.economy.goldDropped+=comfort;
    G.economy.goldCollected+=comfort}
   addText(CX,CY-118,"An Ủi +"+fmtN(comfort)+" vàng","#ffd94d",17);
   fxPool("coin",CX,CY-70,{scale:1.3,layer:3});sfx("coin");
   logEvent("comfort_gold",{detail:"An Ủi Vàng sống qua 30 giây: +"+
    comfort+" vàng"});
  }
  if(comfortGem>0){
   G.comfortGems=(G.comfortGems||0)+comfortGem;
   addText(CX,CY-144,"An Ủi +"+fmtN(comfortGem)+" Linh Thạch","#4dd8ff",17);
   fxPool("card",CX,CY-84,{scale:1.1,layer:3});sfx("coin");
   logEvent("comfort_gem",{detail:"An Ủi Linh Thạch sống qua 30 giây: +"+
    comfortGem+" Linh Thạch"});
  }
 }
}
/* ----- HIỆU ỨNG CHUỘT 014-016 (0.2.3, Ngài chốt) -----
   Mỗi đòn chuột: Thiên Thủ (015) và Thiên định Kiếm (016)
   TỰ roll riêng tỉ lệ nút 014, cộng dồn nếu cùng kích.
   Sát thương = % sát thương chuột cơ bản hiện tại
   (G.mouseDmg, trước chí mạng). Vùng hiệu ứng = vòng chuột
   x size 1,0->2,0 theo cấp nút hiệu ứng. Thiên Thủ choáng
   thêm, Boss kháng 50% thời gian choáng. Thiên định Kiếm
   thêm 2 rạch ngang + dọc qua tâm chuột kéo tới mép màn
   hình; ngoài vùng tròn, càng xa tâm sát thương càng giảm,
   tối đa còn 30%. Dùng fx/sfx sẵn có, không chớp trắng. */
function rollMouseEffects(fxTree,rng){
 const baseRate=fxTree?fxTree.mouseEffectRatePct||0:0;
 const rate=Math.min(95,baseRate*(G&&G.relicMouseProcMul?G.relicMouseProcMul:1));
 const roll=()=>rate>0&&(rng||Math.random)()*100<rate;
 return{thienThu:!!(fxTree&&fxTree.thienThuLv>0&&roll()),
  thienDinh:!!(fxTree&&fxTree.thienDinhLv>0&&roll())};
}
function thienDinhFalloff(dist){
 const span=Math.max(W||1,H||1);
 return Math.max(0.3,1-0.7*Math.min(1,dist/span));
}
function applyMouseEffects(){
 if(typeof treeFx!=="function")return;
 const fxTree=treeFx();
 const rolled=rollMouseEffects(fxTree);
 if(!rolled.thienThu&&!rolled.thienDinh)return;
 const baseDmg=G.mouseDmg;
 if(rolled.thienThu){
  const radius=G.mouseRadius*fxTree.thienThuSizeMul;
  const dmg=percentOfInt(baseDmg,fxTree.thienThuDmgPct);
  /* Thiên Thủ: giáng chưởng chậm có độ nặng cú lực (1,45s),
     ấn bàn tay rơi từ trên cao nện đất + sóng chấn động 2 lớp
     + vết nứt lưu lại mặt đất. */
  if(!G.mouseVfx)G.mouseVfx=[];
  G.mouseVfx.push({kind:"thienThu",x:mouse.x,y:mouse.y,r:radius,t:0,dur:1.35});
  if(G.mouseVfx.length>12)G.mouseVfx.shift();
  /* Giữ 1 hiệu ứng nện đất vừa phải (trần scale 2.0) tránh vỡ/rách pixel khi vòng chuột to */
  fx("impacts/ground-slam",mouse.x,mouse.y,
   {scale:Math.min(2.0,radius/115),layer:1,alpha:0.75,rate:0.55,life:1.1});
  G.shake=Math.max(G.shake,save.settings.shake?6:0);
  sfx("boom");
  let stunFx=0;
  G.monsters.slice().forEach(m=>{
   if(m.dead)return;
   if(((m.x-mouse.x)*(m.x-mouse.x)+(m.y-mouse.y)*(m.y-mouse.y))<=radius*radius){
    damageMonster(m,dmg,"earth",
     {stun:fxTree.thienThuStunSec*(m.boss?0.5:1),
      source:"Hiệu ứng chuột Thiên Thủ",dmgType:"physical"});
    if(!m.dead&&stunFx<12){stunFx++;
     fx("status/stun-stars",m.x,m.y-34,{scale:0.9,layer:3})}
   }
  });
  logEvent("mouse_effect",{detail:"Thiên Thủ kích hoạt: "+
   fxTree.thienThuDmgPct+"% sát thương chuột, choáng "+
   fxTree.thienThuStunSec+" giây"});
 }
 if(rolled.thienDinh){
  const radius=G.mouseRadius*fxTree.thienDinhSizeMul;
  const armHalf=radius/2;
  const dmg=percentOfInt(baseDmg,fxTree.thienDinhDmgPct);
  /* Thiên định Kiếm: đại kiếm thánh giáng chậm có cú lực (1,5s),
     2 đường kiếm quang liền mạch xuyên suốt toàn bản đồ (ngang + dọc)
     với 3 lớp hào quang + dư chấn kiếm khí, không còn vệt rời rạc. */
  if(!G.mouseVfx)G.mouseVfx=[];
  /* Giữ tối đa 3 Thiên Định Kiếm đồng thời để dịu mắt & 0 giật lag */
  const tdCount=G.mouseVfx.filter(x=>x.kind==="thienDinh").length;
  if(tdCount>=3){
   const oldIdx=G.mouseVfx.findIndex(x=>x.kind==="thienDinh");
   if(oldIdx>=0)G.mouseVfx.splice(oldIdx,1);
  }
  G.mouseVfx.push({kind:"thienDinh",x:mouse.x,y:mouse.y,r:radius,armHalf:armHalf,t:0,dur:1.75});
  if(G.mouseVfx.length>8)G.mouseVfx.shift();
  fx("telegraphs/aoe-cross-warn",mouse.x,mouse.y,
   {scale:radius*2/103,layer:1,alpha:0.75,rate:0.55,life:1.15});
  fx("holy/holy-sword-fall",mouse.x,mouse.y-radius*0.25,
   {scale:radius*2.05/92,layer:3,rate:0.44,life:1.55});
  fx("melee/greatsword-sweep",mouse.x,mouse.y,
   {scale:radius*2.25/87,layer:3,rate:0.48,life:1.25});
  fx("melee/greatsword-sweep",mouse.x,mouse.y,
   {scale:radius*2.25/87,layer:3,rot:Math.PI/2,rate:0.48,life:1.25});
  fx("holy/radiant-burst",mouse.x,mouse.y,
   {scale:radius*1.55/69,layer:2,alpha:0.92,rate:0.46,life:1.45});
  G.shake=Math.max(G.shake,save.settings.shake?5:0);
  sfx("crit");
  G.monsters.slice().forEach(m=>{
   if(m.dead)return;
   const dist=distFast(m.x-mouse.x,m.y-mouse.y);
   const inCircle=dist<=radius;
   const inCross=Math.abs(m.y-mouse.y)<=armHalf||
    Math.abs(m.x-mouse.x)<=armHalf;
   if(!inCircle&&!inCross)return;
   const amount=inCircle?dmg:
    Math.max(1,Math.ceil(dmg*thienDinhFalloff(dist)));
   damageMonster(m,amount,"holy",
    {source:"Hiệu ứng Thiên định Kiếm",dmgType:"physical"});
  });
  logEvent("mouse_effect",{detail:"Thiên định Kiếm kích hoạt: "+
   fxTree.thienDinhDmgPct+"% sát thương chuột"});
 }
}
function updateGame(dt){
 if(G.state!=="playing")return;
 G.time+=dt;if(G.dpsUiT>0)G.dpsUiT-=dt;
 if(typeof addPlayerPlaySeconds==="function")addPlayerPlaySeconds(dt);
 G.statsPersistT=(G.statsPersistT||0)+dt;
 if(G.statsPersistT>=15){G.statsPersistT=0;
  if(typeof refreshPlayerAchievements==="function")
   refreshPlayerAchievements(true);
  persist()}
 if(G.teamInvulnT>0)G.teamInvulnT=Math.max(0,G.teamInvulnT-dt);
 if(typeof updateDesertEnvironment==="function")updateDesertEnvironment(dt);
 if(typeof updateFrostEnvironment==="function")updateFrostEnvironment(dt);
 if(typeof updateBossCinematicVfx==="function")updateBossCinematicVfx(dt);
 if(typeof updateThanThongHudBar==="function")updateThanThongHudBar(dt);
 if(G.synRefreshT==null||G.synRefreshT<=0){
  G.synRefreshT=1;
  if(typeof refreshResonances==="function")refreshResonances();
 }else G.synRefreshT-=dt;
 if(typeof updateAlliedUnits==="function")updateAlliedUnits(dt);
 if(typeof updateResonances==="function")updateResonances(dt);
 if(typeof maybeOfferMeoPact==="function")maybeOfferMeoPact(G.wave);
 updateEarlyGoldAndComfort();
 for(const id in G.skillCd)if(G.skillCd[id]>0)G.skillCd[id]-=dt;
 if(G.mouseVfx&&G.mouseVfx.length){
  for(const v of G.mouseVfx)v.t+=dt;
  G.mouseVfx=G.mouseVfx.filter(v=>v.t<v.dur);
 }
 if(typeof updateUltimates==="function")updateUltimates(dt);
 if(G.regen>0&&!G.pactNoCastleRegen){G.regenAcc=(G.regenAcc||0)+G.regen*dt;
  const whole=Math.floor(G.regenAcc);
  if(whole>0){G.regenAcc-=whole;G.hp=Math.min(G.maxHp,G.hp+whole)}}
 /* ----- rương tự động mỗi 30 giây (0.1.46: 25 -> 30 giây,
    ít lượt chọn thẻ hơn, tiến trình dài hơn), xếp hàng cùng
    rương lên cấp ----- */
 if(G.chestTimer==null)G.chestTimer=30;
 G.chestTimer-=dt;
 while(G.chestTimer<=0){
  G.chestTimer+=30;
  if(typeof queueRewardChest==="function"){
   const chest=queueRewardChest("timed");
   fxPool("card",CX,CY-92,{scale:1.15,layer:3});
   sfx("card");
   logEvent("chest_queue",{detail:"rương "+chest.tierName+
    " tự động sau 30 giây, đang chờ "+G.rewardPicks+" rương"});
  }
 }
 /* ----- rương bản đồ: xuất hiện ngẫu nhiên, đếm ngược biến mất ----- */
 if(typeof updateMapChest==="function")updateMapChest(dt);
 if(typeof updateRelics==="function")updateRelics(dt);
 if(typeof updateStageMissionsTrack==="function")updateStageMissionsTrack();
 /* ----- wave / thả quái ----- */
 if(G.wave<=9){
  /* portal quái theo hướng + đợt quái xen kẽ tinh anh đúng
     mỗi 20 giây (20/40/60/80/100/120/140/160). Mốc 180 giây (phút
     thứ 3) màn 1 là Boss ra, không chồng thêm đợt tinh
     anh cùng lúc. */
  if(typeof updatePortal==="function")updatePortal(dt);
  if(typeof updateEncircleQueue==="function")updateEncircleQueue();
  /* đợt bầy tinh anh đúng mỗi 20 giây: vòng vây hoặc cổng
     dịch chuyển (spawnEncircleWave tự chọn ngẫu nhiên) */
  G.encircleTimer-=dt;
  if(G.encircleTimer<=0){
   G.encircleTimer+=20;
   const bossMoment=G.stage===1&&G.time>=(typeof worldStageConfig==="function"&&worldStageConfig()?worldStageConfig().bossTime:180)-0.1;
   if(!bossMoment&&typeof spawnEncircleWave==="function")
    spawnEncircleWave();
  }
  /* quái khổng lồ hào quang vàng thi thoảng xuất hiện:
     con đầu giây 55-80, sau đó mỗi 75-110 giây, chỉ trước
     pha Boss và không trùng con khổng lồ đang sống */
  if(G.giantTimer==null)G.giantTimer=rand(55,80);
  G.giantTimer-=dt;
  if(G.giantTimer<=0){
   if(typeof spawnGiantMonster==="function"&&spawnGiantMonster()){
    G.giantCount=(G.giantCount||0)+1;
    G.giantTimer=rand(75,110);
   }else G.giantTimer=6;
  }
  G.waveTime+=dt;
  G.spawnTimer-=dt;
  /* 0.1.73 (Ngài chốt): trước giây 30 giảm đúng 20% lượng
     quái thường bằng cách kéo dài khoảng thả 1/0,8 lần.
     0.1.77 (Ngài chốt): số lượng quái trước phút 1 giảm
     thêm 20%: giây 0-30 còn 64% lượng gốc, giây 30-60
     còn 80%, từ giây 60 giữ nguyên.
     0.1.79 (Ngài chốt): giảm tiếp 20% số lượng quái ở MỌI
     mốc thời gian: khoảng thả nhân thêm 1/0,8: giây
     0-30 còn 51,2% lượng gốc (0,64 x 0,8), giây 30-60
     còn 64% (0,8 x 0,8), từ giây 60 còn 80%. Đợt bầy
     30 giây cũng giảm 20% (26/64/128 -> 21/51/102 con,
     xem enemies.js). */
  /* 0.2.28 căn chỉnh toàn bộ tịnh tiến: nhịp thả quái
     theo bảng quái/giây nội suy liên tục, đợt phụ tăng
     xác suất dần trong 2 wave, không nhảy bậc wave 4/7
     và không nhảy lượng quái tại giây 30/60 như cũ. */
  const effWave=effWaveForStats();
  const swMul=typeof swarmSpawnMul==="function"?swarmSpawnMul():1;
  const interval=(monsterExpectedBatch(effWave)/
   monsterSpawnRate(effWave))/swMul;
  const extraChance=monsterExtraBatchChance(effWave);
  if(G.spawnTimer<=0&&aliveMonsters()<Math.round(230*swMul)){
   G.spawnTimer=interval*rand(0.8,1.2);
   for(let i=0;i<3;i++)spawnMonster();
   if(Math.random()<extraChance[0])
    for(let i=0;i<3;i++)spawnMonster();
   if(Math.random()<extraChance[1])
    for(let i=0;i<3;i++)spawnMonster();
  }
  if(G.waveTime>=G.waveDur){
   G.waveTime=0;G.wave++;
   if(G.balanceLog)G.balanceLog.waves.push({t:Math.ceil(G.time),
    wave:G.wave,castleHp:Math.ceil(G.hp),castleMaxHp:G.maxHp,
    monsters:G.monsters.filter(m=>!m.dead).length});
   logEvent("wave",{detail:"bắt đầu wave "+G.wave});
   if(G.wave===10){
    /* vào trận boss: chọn 1/3 thẻ trước khi boss ra */
    G.pendingPicks++;G.pickContext="boss";
    fxPool("warn",CX,CY-110,{scale:1.6,layer:3});
    sfx("roar");
   }else{
    fxPool("ui",CX,CY-110,{scale:1.1,layer:3});
   }
  }
 }else if(G.boss&&!G.boss.dead&&!G.over){
  const cfgBoss=typeof worldStageConfig==="function"?worldStageConfig():null;
  if(cfgBoss&&cfgBoss.bossNormalSpawn){
   /* 1-2/1-3 (Ngài chốt): Boss xuất hiện quái vẫn spawn
      như bình thường: nhịp thả, đợt bầy 20 giây, cổng/vòng
      vây và tinh anh giữ nguyên như trước Boss. */
   if(typeof updatePortal==="function")updatePortal(dt);
   if(typeof updateEncircleQueue==="function")updateEncircleQueue();
   G.encircleTimer-=dt;
   if(G.encircleTimer<=0){
    G.encircleTimer+=20;
    if(typeof spawnEncircleWave==="function")spawnEncircleWave();
   }
   G.spawnTimer-=dt;
   const effWave=effWaveForStats();
   const swMul=typeof swarmSpawnMul==="function"?swarmSpawnMul():1;
   const interval=(monsterExpectedBatch(effWave)/
    monsterSpawnRate(effWave))/swMul;
   const extraChance=monsterExtraBatchChance(effWave);
   if(G.spawnTimer<=0&&aliveMonsters()<Math.round(230*swMul)){
    G.spawnTimer=interval*rand(0.8,1.2);
    for(let i=0;i<3;i++)spawnMonster();
    if(Math.random()<extraChance[0])
     for(let i=0;i<3;i++)spawnMonster();
    if(Math.random()<extraChance[1])
     for(let i=0;i<3;i++)spawnMonster();
   }
  }else{
   /* PHA BOSS 1-1: quái thường vẫn ra thưa liên tục. */
   G.bossSpawnTimer=(G.bossSpawnTimer==null?1.2:G.bossSpawnTimer)-dt;
   if(G.bossSpawnTimer<=0){
    const phase=G.boss.phase||1;
    const swMul=typeof swarmSpawnMul==="function"?swarmSpawnMul():1;
    G.bossSpawnTimer=(Math.max(0.72,1.12-phase*0.10)/0.8*rand(0.85,1.15))/swMul;
    const alive=G.monsters.reduce((n,m)=>n+(!m.dead&&!m.boss?1:0),0);
    if(alive<Math.round(170*swMul)){
     for(let i=0;i<3;i++){spawnMonster();G.bossTrickle=(G.bossTrickle||0)+1}
     if(phase>=3&&Math.random()<0.25){
      for(let i=0;i<3;i++){spawnMonster();G.bossTrickle++}
     }
    }
   }
  }
 }
 /* ----- chiêu chuột tự đánh (không click, không giữ) -----
    Cooldown 1,5 giây/đòn TỰ CHẠY trong mọi trường hợp, kể cả không có quái:
    hình tròn mờ đầy dần từ tâm ra viền vòng phạm vi.
    Chỉ RA CHIÊU khi vòng đã đầy (mouseCd<=0) VÀ có quái trong phạm vi;
    vòng đầy mà chưa có quái thì đứng đầy chờ, rê vào quái là ra chiêu ngay,
    ra chiêu xong vòng đầy lại từ tâm. */
 if(typeof gridRebuildMonsters==="function")gridRebuildMonsters(G.monsters);
 const mouseTargets=[];
 const _mouseScanR=G.mouseRadius+110;
 if(typeof gridForEachInRadius==="function"){
  gridForEachInRadius(mouse.x,mouse.y,_mouseScanR,(m,d2)=>{
   const hitR=G.mouseRadius+(m.boss?m.def.scale*4*(m.phaseScale||1):
    (m.def.size||56)*(m.giant?1.75:m.elite?0.61:m.eliteLight?0.58:0.5));
   if(d2<hitR*hitR)mouseTargets.push(m);
  });
 }else{
  for(const m of G.monsters){
   if(m.dead)continue;
   const hitR=G.mouseRadius+(m.boss?m.def.scale*4*(m.phaseScale||1):
    (m.def.size||56)*(m.giant?1.75:m.elite?0.61:m.eliteLight?0.58:0.5));
   if(((m.x-mouse.x)*(m.x-mouse.x)+(m.y-mouse.y)*(m.y-mouse.y))<hitR*hitR)mouseTargets.push(m);
  }
 }
 const chestInMouse=G.mapChest&&!G.mapChest.dead&&
  ((G.mapChest.x-mouse.x)*(G.mapChest.x-mouse.x)+(G.mapChest.y-mouse.y)*(G.mapChest.y-mouse.y))<=(G.mouseRadius+34)*(G.mouseRadius+34)
  ?G.mapChest:null;
 G.mouseCd=Math.max(0,G.mouseCd-dt);
 if(!G.dpsLabMuteCastle&&(mouseTargets.length||chestInMouse)){
  if(G.mouseCd<=0){
   G.mouseCd=G.mouseRate;
   const targets=mouseTargets;
   fx("lightning/arc-discharge",mouse.x,mouse.y,{scale:0.85,layer:2});
   sfx("hit");
   targets.forEach(m=>damageMonster(m,G.mouseDmg,"lightning",
    {burn:G.burn,freeze:(G.freezeChancePercent||0)/100,source:"Chiêu chuột",dmgType:"magic"}));
   if(chestInMouse&&!chestInMouse.dead)
    damageMonster(chestInMouse,G.mouseDmg,"lightning",{source:"Chiêu chuột",dmgType:"magic"});
   applyMouseEffects();
     if(G.chainCount>0){
    const chained=G.monsters.filter(m=>!m.dead&&!targets.includes(m)
     &&((m.x-mouse.x)*(m.x-mouse.x)+(m.y-mouse.y)*(m.y-mouse.y))<=(G.mouseRadius+150)*(G.mouseRadius+150))
     .sort((a,b)=>dist2(a.x,a.y,mouse.x,mouse.y)-dist2(b.x,b.y,mouse.x,mouse.y))
     .slice(0,G.chainCount);
    chained.forEach(m=>{fx("lightning/chain-lightning",m.x,m.y-18,{scale:0.9,layer:2});
     damageMonster(m,percentOfInt(G.mouseDmg,65),"lightning",{stun:0.15,burn:G.burn,source:"Chiêu chuột",dmgType:"magic"})});
   }
   if(G.chainChancePercent>0&&Math.random()*100<G.chainChancePercent){
    const near=G.monsters.filter(m=>!m.dead&&((m.x-mouse.x)*(m.x-mouse.x)+(m.y-mouse.y)*(m.y-mouse.y))<=(G.mouseRadius+130)*(G.mouseRadius+130))
     .sort((a,b)=>dist2(a.x,a.y,mouse.x,mouse.y)-dist2(b.x,b.y,mouse.x,mouse.y))[0];
    if(near){fx("lightning/chain-lightning",near.x,near.y-18,{scale:0.95,layer:2});
     damageMonster(near,percentOfInt(G.mouseDmg,70),"lightning",{stun:0.2,source:"Chiêu chuột",dmgType:"magic"})}
   }
  }
 }
 /* sóng xung kích từ thẻ */
 if(G.nova>0){
  G.novaTimer-=dt;
  if(G.novaTimer<=0){
   G.novaTimer=8;
   fx("impacts/shockwave-ring",CX,CY,{scale:2.6,layer:2});
   fx("wind/wind-gust",CX,CY-30,{scale:1.6,layer:2});
   const novaHits=typeof gridQueryRadius==="function"?gridQueryRadius(CX,CY,230):G.monsters.slice();
   for(const m of novaHits){
    if(!m.dead&&(m.x-CX)*(m.x-CX)+(m.y-CY)*(m.y-CY)<230*230)
     damageMonster(m,26*G.nova,"wind",{knock:64,stun:0.5,source:"Sóng xung kích",dmgType:"physical"});
   }
   sfx("boom");
  }
 }
 labTick();
 updateMonsters(dt);
 separateMonsters(dt);
 if(typeof gridRebuildMonsters==="function")gridRebuildMonsters(G.monsters);
 updateTowers(dt);
 updateCastleBow(dt);
 updateCastleShield(dt);
 updateArmorRegen(dt);
 updateMinions(dt);
 updateProjectiles(dt);
 updateZonesTraps(dt);
 /* Vàng/EXP (0.1.37): người chơi LUÔN nhặt thủ công được bằng
    cách rê chuột/chạm vòng chuột qua món đồ, kể cả lúc đồ vừa
    rơi đang nảy; nhặt thủ công bay nhanh về lâu đài. Nam châm
    chỉ kéo bị động: cấp 0 không kéo, cấp 1-5 kéo toàn bộ đồ
    trên bản đồ về lâu đài, thời gian bay cố định theo cấp
    16/13/10/7/4 giây. Đang bị nam
    châm kéo mà vòng chuột chạm tới thì chuyển thành nhặt thủ
    công bay nhanh. Tới lâu đài mới cộng vàng/EXP. */
 for(const o of G.orbs){
  o.t+=dt;o.age=(o.age||0)+dt;
  if(o.state==="drop"||o.state==="ground"){
   /* Để nguyên vòng chuột như cũ: vòng chuột chạm món đồ thì
      nhặt thủ công bay nhanh. Không chạm vòng chuột thì nam
      châm kéo đúng thời gian của cấp, cấp 1 bay 16 giây. */
   if(manualPickupTouch(o)){startOrbFly(o,"manual")}
   else if(magnetLevel()>0){startOrbFly(o,"magnet")}
   else if(o.state==="drop"){
    o.x+=o.vx*dt;o.y+=o.vy*dt;
    o.vx*=Math.pow(0.02,dt);o.vy*=Math.pow(0.02,dt);
    if(o.age>0.45)o.state="ground";
   }else{
    o.life-=dt;
    if(o.life<=0){
     o.done=true;
     if(G.economy){if(o.kind==="gold")G.economy.goldMissed+=o.val;
      else G.economy.xpMissed+=o.val}
     logEvent("pickup_missed",{detail:(o.kind==="gold"?"vàng ":"EXP ")+
      fmtN(o.val)+" hết hạn trên đất"});
    }
   }
  }
  if(o.state==="fly"&&!o.done){
   /* Để nguyên vòng chuột như cũ: vòng chuột chạm món đang
      bay thì chuyển nhặt thủ công bay nhanh. Không chạm thì
      nam châm giữ đúng thời gian bay của cấp. */
   if(o.flyMode!=="manual"&&manualPickupTouch(o))
    startOrbFly(o,"manual");
   if(o.flyMode!=="manual"){
    const lv=magnetLevel();
    if(lv<=0){o.state="ground";o.flySpeed=0}
    else if(lv!==o.flyLevel){
     /* đổi cấp giữa lúc bay: phần thời gian còn lại co giãn
        theo tỉ lệ thời gian của cấp mới và cấp cũ */
     const oldSec=magnetFlySeconds(o.flyLevel||lv);
     const newSec=magnetFlySeconds(lv);
     const remain=Math.max(0.05,(o.flyDur||oldSec)-(o.flyT||0));
     o.flyDur=(o.flyT||0)+remain*(oldSec>0?newSec/oldSec:1);
     o.flyLevel=lv;
     const d0=distFast(CX-o.x,(CY-46)-o.y);
     o.flySpeed=d0/Math.max(0.05,o.flyDur-(o.flyT||0));
    }
   }
   const speed=o.flyMode==="manual"
    ?MANUAL_PICKUP_SPEED:(o.flySpeed||0);
   if(speed<=0){if(o.state==="fly")o.state="ground"}
   else{
    o.flyT=(o.flyT||0)+dt;
    const tx=CX,ty=CY-46;
    const dx=tx-o.x,dy=ty-o.y,d=distFast(dx,dy);
    const step=speed*dt;
    if(d<=step+2){o.x=tx;o.y=ty;collectOrb(o)}
    else{o.x+=dx/d*step;o.y+=dy/d*step}
    o.trailT=(o.trailT||0)+dt;
    if(o.trailT>=0.09){
     o.trailT=0;
     if(!o.trail)o.trail=[];
     o.trail.push({x:o.x,y:o.y});
     if(o.trail.length>7)o.trail.shift();
    }
   }
  }
 }
 G.orbs=G.orbs.filter(o=>!o.done);
 for(const t of G.texts){t.t+=dt;t.y-=34*dt}
 G.texts=G.texts.filter(t=>t.t<1.15);
 G.monsters=G.monsters.filter(m=>!m.dead);
 /* ----- đạo diễn cảnh nền / biểu cảm / rèn ----- */
 G.ambientTimer-=dt;
 if(G.ambientTimer<=0){
  G.ambientTimer=2.4;
  /* cảnh nền chỉ đom đóm/lá/hoa/gió nhẹ (0.1.59): bỏ khói và
     nước khỏi mặt cỏ, hết vệt lem nhem ngẫu nhiên */
  const pools=["ambient","ambient","nature","wind"];
  const pool=pools[G.weatherIdx++%pools.length];
  fxPool(pool,rand(50,W-50),rand(60,H-70),{scale:rand(0.75,1.25),layer:0,alpha:0.55,life:rand(2.5,4.5)});
 }
 /* thẻ khởi đầu / trước boss hiện ngay; rương lên cấp chờ bấm nút,
    trừ khi Ngài bật tự mở rương khi lên cấp trong Cài đặt */
 if(G.pendingPicks>0&&G.state==="playing")openLevelUp();
 else if(G.bot&&G.rewardPicks>0&&G.state==="playing")openLevelUp("reward");
 else if(typeof maybeAutoOpenChest==="function")maybeAutoOpenChest(dt);
 updateRewardBtn();
 updateHud();
}
/* Tách bầy (0.1.55, tăng lực 0.2.1): quái x3 + bầy đông
   hội tụ về Lâu Đài, tách yếu thì chồng thành một cục chặt
   quanh tường thành. Lưới ô 36px, đẩy cặp gần hơn 31px ra
   xa nhau theo dt (không phụ thuộc khung hình); Boss/khổng
   lồ không bị đẩy. Tách xong kẹp lại ngoài tường thành để
   lực tách không đẩy quái lọt vào lòng Lâu Đài. */
function separateMonsters(dt){
 if(typeof gridRebuildMonsters==="function")gridRebuildMonsters(G.monsters);
 const pushK=Math.min(0.42,Math.max(0.10,(dt||1/60)*16));
 const ms=G.monsters;
 for(let mi=0;mi<ms.length;mi++){
  const m=ms[mi];
  if(m.dead||m.boss||m.giant)continue;
  const cx=gridCellX(m.x),cy=gridCellY(m.y);
  let checked=0,sepDone=false;
  const x0=cx>0?cx-1:0,x1=cx<GRID_COLS-1?cx+1:GRID_COLS-1;
  const y0=cy>0?cy-1:0,y1=cy<GRID_ROWS-1?cy+1:GRID_ROWS-1;
  for(let gy=y0;gy<=y1&&!sepDone;gy++){
   const row=gy*GRID_COLS;
   for(let gx=x0;gx<=x1&&!sepDone;gx++){
    const list=GRID_BUCKETS[row+gx];
    const len=list.length;
    for(let li=0;li<len;li++){
     const o=list[li];
     if(o===m||o.dead)continue;
     if(++checked>40){sepDone=true;break}
     const dx=m.x-o.x,dy=m.y-o.y,d2=dx*dx+dy*dy;
     if(d2>961)continue;
     if(d2===0){
      const a=(m.wob||0)+checked;
      m.x+=Math.cos(a)*2.2;m.y+=Math.sin(a)*2.2;continue;
     }
     const d=Math.sqrt(d2),push=(31-d)*pushK;
     m.x+=dx/d*push;m.y+=dy/d*push;
    }
   }
  }
  const cdx=m.x-CX,cdy=m.y-CY,cd2=cdx*cdx+cdy*cdy;
  if(cd2<10816&&cd2>0){const dc=Math.sqrt(cd2);m.x=CX+cdx/dc*104;m.y=CY+cdy/dc*104}
 }
}
function updateMonsters(dt){
 /* HÀNG ĐÁNH TRỰC TIẾP (0.2.1): quanh mỗi mục tiêu chỉ
    một hàng quái cận chiến đứng sát đánh thật (Lâu Đài 6,
    tháp 6, Tướng 4, quái tầm xa bắn Lâu Đài 5), quái thừa
    xếp vòng sau cách dần 28px chờ hàng trước chết mới tiến
    lên. Không có hàng chờ thì cả bầy 20-50 con cùng đứng
    một vòng tường thành cùng đánh, Lâu Đài sập trong vài
    giây và hình ảnh bu chặt một cục. Thứ hạng tính theo
    khoảng cách tới mục tiêu của khung trước. */
 const rankOf=new Map();
 {
  const groups=new Map();
  for(const m of G.monsters){
   if(m.dead||m.boss||!m.aggroKind)continue;
   const key=m.aggroKind==="castle"
    ?(m.def.behavior==="ranged"?"castleRanged":"castle")
    :m.aggroKind+":"+(m.aggroRef?m.aggroRef.def.id:"");
   if(!groups.has(key))groups.set(key,[]);
   groups.get(key).push(m);
  }
  groups.forEach(list=>{
   list.sort((a,b)=>(a.aggroDist||1e9)-(b.aggroDist||1e9));
   list.forEach((m,i)=>rankOf.set(m,i));
  });
 }
 const aliveTowersTick=Object.values(G.towers).filter(t=>t&&t.hp>0);
 const aliveClonesTick=(G.assassinClones||[]).filter(c=>c&&c.alive);
 for(const m of G.monsters){
  if(m.dead)continue;
  m.flash=Math.max(0,m.flash-dt);m.wob+=dt*7;m.atkAnimT=Math.max(0,(m.atkAnimT||0)-dt);
  /* trạng thái */
  if(m.burnT>0){m.burnT-=dt;if(m.burnT<=0)m.trapBurnPct=0;m.burnAcc=(m.burnAcc||0)+Math.max(m.burnDps,(m.trapBurnPct||0)*m.maxHp)*dt;
   const bd=Math.floor(m.burnAcc);
   if(bd>0){m.burnAcc-=bd; /* đốt là phép: phá giáp trước, mới vào máu */
    const dealt=applyLayerDamage(m,bd,"magic",false);
    m.lastHitSource=m.burnSource||"Thiêu đốt";m.lastHitType="magic";
    recordDamage(m.lastHitSource,dealt,"magic")}
   if(Math.random()<dt*2.2)fx("status/burning-aura",m.x,m.y-16,{scale:0.7,life:0.7,layer:2});
   if(m.hp<=0){killMonster(m);continue}}
  /* rút máu băng của Bẫy Băng (0.1.78): sát thương lâu dài
     còn chạy sau khi quái đã đi qua bẫy, không giữ quái lại */
  if(m.frostT>0){m.frostT-=dt;if(m.frostT<=0)m.trapFrostPct=0;m.frostAcc=(m.frostAcc||0)+Math.max(m.frostDps||0,(m.trapFrostPct||0)*m.maxHp)*dt;
   const fd=Math.floor(m.frostAcc);
   if(fd>0){m.frostAcc-=fd;
    const dealt=applyLayerDamage(m,fd,"magic",false);
    m.lastHitSource=m.frostSource||"Bẫy Băng";m.lastHitType="magic";
    recordDamage(m.lastHitSource,dealt,"magic")}
   if(Math.random()<dt*2)fx("status/frozen-chill",m.x,m.y-14,{scale:0.6,life:0.7,layer:2});
   if(m.hp<=0){killMonster(m);continue}}
  if(m.poisonT>0){m.poisonT-=dt;if(m.poisonT<=0)m.trapPoisonPct=0;m.poisonAcc=(m.poisonAcc||0)+Math.max(m.poisonDps,(m.trapPoisonPct||0)*m.maxHp)*dt;
   const pd=Math.floor(m.poisonAcc);
   if(pd>0){m.poisonAcc-=pd; /* độc là phép: phá giáp trước, mới vào máu */
    const dealt=applyLayerDamage(m,pd,"magic",!!m.poisonPierce);
    m.lastHitSource=m.poisonSource||"Độc";m.lastHitType="magic";
    recordDamage(m.lastHitSource,dealt,"magic")}
   if(Math.random()<dt*2)fx("status/poisoned",m.x,m.y-20,{scale:0.65,life:0.7,layer:2});
   if(m.hp<=0){killMonster(m);continue}}
  if(m.slowT>0){m.slowT-=dt;if(m.slowT<=0)m.slowF=1;
   if(Math.random()<dt*1.6)fx("status/slowed",m.x,m.y-18,
    {scale:0.6,life:0.7,layer:2})}
  if(m.atkSlowT>0)m.atkSlowT-=dt;
  if(m.vulnT>0){m.vulnT-=dt;if(m.vulnT<=0)m.vulnAmp=0}
  if(m.staticT>0){m.staticT-=dt;
   if(Math.random()<dt*2)fx("status/electrified",m.x,m.y-18,
    {scale:0.65,life:0.7,layer:2})}
  if(m.buffT>0){m.buffT-=dt;
   if(m.buffT<=0){m.buffSpeed=1;m.buffArmor=0}}
  if(m.freezeT>0){m.freezeT-=dt;
   if(Math.random()<dt*(m.boss?2.0:0.85)&&(!G.fx||G.fx.length<70))fx("ice/freeze-encase",m.x,m.y-14,
    {scale:0.85,life:0.8,layer:2});
   continue}
  if(m.stunT>0){m.stunT-=dt;
   if(Math.random()<dt*2.5)fx("status/stun-stars",m.x,m.y-40,{scale:0.65,life:0.7,layer:3});
   continue}
  /* boss: giai đoạn theo mốc máu + kỹ năng khóa tháp/dậm */
  if(m.boss){updateBoss(m,dt);
   /* đang gồng dậm AOE: Boss đứng gồng, vòng đỏ cảnh báo
      hiện dưới chân, không di chuyển/bắn/đập trong lúc gồng */
   if(m.stompWindup>0)continue;}
  /* ƯU TIÊN CỰC CAO ĐÁNH THÁP (0.2.2, Ngài chốt qua Mú):
     còn Tháp sống thì quái đánh Tháp gần nhất, không bỏ qua
     Tháp mà đánh Lâu Đài/Tướng; tháp vỡ hết mới chuyển sang
     Lâu Đài/Tướng gần nhất ngang nhau. Bỏ qua tháp chỉ là
     ngoại lệ rất hiếm chốt lúc sinh (thường/tinh anh nhẹ
     2%, tinh anh thật/khổng lồ 5%, Boss 0%: xem
     spawnMonster). Giữ Tháp đang đánh trừ khi Tháp khác gần
     hơn rõ rệt (>26px) hoặc Tháp cũ đã vỡ. Bóng giả Sát Thủ
     và khiêu khích Khiên Binh là kỹ năng, vẫn ghi đè và
     không tính là bỏ qua tháp. Đường đi vòng qua tường
     thành ở đoạn di chuyển dưới đây, tránh kẹt bu Lâu Đài
     không gây sát thương như lỗi cũ. */
  const distCastle=distFast(CX-m.x,CY-m.y);
  const aliveTowers=aliveTowersTick;
  const bypass=!!m.towerBypass&&!m.boss;
  let target=null,targetKind="castle",bestDist=distCastle;
  /* AI LOD (giãn nhịp cập nhật mục tiêu cho quái ở xa > 380px):
     Quái ở rìa xa chỉ tính lại mục tiêu ~5 lần/giây (lệch pha ngẫu nhiên),
     quái vào vùng chiến đấu (<= 380px) & Boss giữ nguyên 30Hz tuyệt đối. */
  let reusedFarTarget=false;
  if(!m.boss&&distCastle>380&&m.aggroKind&&!m.retargetPending&&(m.aiCd||0)>0){
   m.aiCd-=dt;
   const pk=m.aggroKind,pr=m.aggroRef;
   if(pk==="castle"){
    reusedFarTarget=true;targetKind="castle";target=null;bestDist=distCastle;
   }else if(pk==="tower"&&pr&&pr.hp>0&&G.towers[pr.def.id]===pr){
    reusedFarTarget=true;targetKind="tower";target=pr;bestDist=distFast(pr.x-m.x,pr.y-m.y);
   }else if(pk==="minion"&&pr&&pr.alive&&!(pr.stealthT>0)){
    reusedFarTarget=true;targetKind="minion";target=pr;bestDist=distFast(pr.x-m.x,pr.y-m.y);
   }
  }
  if(!reusedFarTarget){
   if(!m.boss&&distCastle>380)m.aiCd=0.16+Math.random()*0.08;
   else m.aiCd=0;
   if(aliveTowers.length&&!bypass){
    for(const t of aliveTowers){
     const d=distFast(t.x-m.x,t.y-m.y);
     if(targetKind!=="tower"||d<bestDist){
      bestDist=d;target=t;targetKind="tower"}
    }
    const prevRef=m.aggroRef;
    if(m.aggroKind==="tower"&&prevRef&&prevRef.hp>0&&
     G.towers[prevRef.def.id]===prevRef){
     const pd=distFast(prevRef.x-m.x,prevRef.y-m.y);
     if(pd<=bestDist+26){target=prevRef;bestDist=pd}
    }
   }else{
    /* không còn tháp, hoặc ngoại lệ bỏ qua tháp: Lâu Đài và
       Tướng gần nhất ngang nhau (Boss chỉ Lâu Đài) */
    if(!m.boss)for(const id in G.minions){
     const mn=G.minions[id];
     if(!mn.alive||mn.stealthT>0)continue;
     const d=distFast(mn.x-m.x,mn.y-m.y);
     if(d<bestDist){bestDist=d;target=mn;targetKind="minion"}
    }
    const prevKind=m.aggroKind,prevRef=m.aggroRef;
    let prevDist=null;
    if(prevKind==="castle")prevDist=distCastle;
    else if(prevKind==="minion"&&prevRef&&prevRef.alive&&
     !(prevRef.stealthT>0))
     prevDist=distFast(prevRef.x-m.x,prevRef.y-m.y);
    if(prevDist!=null&&prevDist<=bestDist+26){
     targetKind=prevKind;
     target=prevKind==="castle"?null:prevRef;
     bestDist=prevDist;
    }
   }
  }
  /* đếm thật cho debug/báo cáo: mỗi quái tính một lần cho
     từng loại mục tiêu nền (trước ghi đè kỹ năng) */
  if(!G.targetStats)G.targetStats={decisionsWithTower:0,
   everTower:0,everBypass:0,everCastle:0,everMinion:0,
   bypassNormal:0,bypassEliteLight:0,bypassElite:0,
   bypassGiant:0,bypassBoss:0,towerDowns:0,
   retargetAfterTowerDown:0,castleHits:0,
   castleDamageAttempted:0,towerHits:0,towerDamage:0};
  const TS=G.targetStats;
  if(aliveTowers.length&&!m.countedWithTower){
   m.countedWithTower=true;TS.decisionsWithTower++;
   if(bypass){
    TS.everBypass++;
    if(m.boss)TS.bypassBoss++;
    else if(m.giant)TS.bypassGiant++;
    else if(m.elite)TS.bypassElite++;
    else if(m.eliteLight)TS.bypassEliteLight++;
    else TS.bypassNormal++;
   }
  }
  if(targetKind==="tower"&&!m.everTower){m.everTower=true;TS.everTower++}
  if(targetKind==="castle"&&!m.everCastle){m.everCastle=true;TS.everCastle++}
  if(targetKind==="minion"&&!m.everMinion){m.everMinion=true;TS.everMinion++}
  if(m.retargetPending&&targetKind!=="tower"){
   m.retargetPending=false;TS.retargetAfterTowerDown++}
  /* bóng giả Sát Thủ trước mặt địch: địch bị phân bóng đánh vào
     bóng giả trước, bóng đỡ đúng 2 đòn rồi biến mất */
  let decoy=null;
  if(aliveClonesTick.length){
   let bestCd=Infinity;
   for(let ci=0;ci<aliveClonesTick.length;ci++){
    const c=aliveClonesTick[ci];
    if(c.target!==m)continue;
    const cd=dist2(c.x,c.y,m.x,m.y);
    if(cd<bestCd){bestCd=cd;decoy=c}
   }
  }
  if(decoy){target=decoy;targetKind="clone"}
  /* bị Khiên Binh khiêu khích: đuổi theo tướng đó (kể cả khi tướng rút về nhử quái) */
  if(m.tauntT>0){m.tauntT-=dt;
   if(targetKind!=="clone"&&m.tauntTarget&&m.tauntTarget.alive){target=m.tauntTarget;targetKind="minion"}}
  m.aggroKind=targetKind;
  m.aggroRef=targetKind==="castle"?null:target;
  m.aggroDist=bestDist;
  const tx=target?target.x:CX,ty=target?target.y:CY;
  const d=distFast(tx-m.x,ty-m.y)||1;
  let stopD;
  /* Quái dừng NGOÀI tường thành đánh vào, không chui vào lòng thành.
     Boss biến hình càng to càng dừng xa hơn theo thân hình
     (pha 4 hệ số 2,65: dừng cách lâu đài khoảng 259). */
  if(m.boss){
   if(m.def&&m.def.id==="boss_1_3"){
    /* Boss 1-3 (Quỷ Vương Thuốc Nổ): tay dài đứng ném từ xa thay vì áp sát cận chiến */
    stopD=(targetKind==="castle"?325:255)+((m.phaseScale||1)-1)*45;
   }else{
    stopD=(targetKind==="castle"?168:104)+((m.phaseScale||1)-1)*55;
   }
  }
  else if(m.giant)stopD=m.def.behavior==="ranged"
   ?(targetKind==="castle"?275:250)
   :(targetKind==="castle"?172:targetKind==="tower"?92:64);
  else if(m.def.behavior==="ranged"){
   stopD=targetKind==="castle"?228:205;
   const rank=rankOf.get(m)||0;
   if(targetKind==="castle"&&rank>=5)
    stopD+=30*(1+Math.floor((rank-5)/5));
  }
  else{
   stopD=targetKind==="castle"?122
    :targetKind==="tower"?52:targetKind==="clone"?34:36;
   const rank=rankOf.get(m)||0;
   const front=targetKind==="castle"?6
    :targetKind==="tower"?6:targetKind==="minion"?4:99;
   if(rank>=front)
    stopD+=28*(1+Math.floor((rank-front)/Math.max(1,front)));
  }
  if(m.def.behavior==="ranged"&&!m.boss&&m.def.atkRange){
   stopD=Math.max(stopD,m.def.atkRange);
  }
  /* Boss 3-1 Băng Kiếm Tiên: đứng giữ tầm ra lệnh Phi Kiếm rất xa (~410px, giới hạn trong khung màn hình)
     để ngoài tầm phần lớn Trụ đứng yên -> Tướng cơ động lao lên đánh có lợi thế rõ rệt mà Boss không rớt mép */
  if(m.boss&&m.def&&m.def.id==="boss_3_1"){
   const maxSafeDist=Math.max(260,Math.min(410,Math.min(W,H)*0.42));
   stopD=Math.max(stopD,maxSafeDist);
  }
  if(typeof checkDesertBurrowSurface==="function")checkDesertBurrowSurface(m,d);
  if(m.boss){
   /* Boss không đứng yên ăn đạn (0.1.33): vào tầm đánh được vài
      giây là lao vòng sang góc khác quanh lâu đài (góc lệch
      52-97 độ, giai đoạn càng cao đổi chỗ càng thường xuyên) để
      đổi tháp/tướng bị đánh, vừa lao vừa bắn đạn. */
   if(!(m.dashT>0)){
    /* Boss năng động & thông minh: đổi vị trí thường xuyên hơn
       (1,5–2,5 giây), ưu tiên lao vòng sang góc của tháp phụ
       đang sống hoặc cụm Tướng để ép góc liên tục. */
    m.repositionT=(m.repositionT==null?2.4:m.repositionT)-
     dt*(d<=stopD+24?1:0.75);
    if(m.repositionT<=0&&d<=stopD+40){
     m.repositionT=Math.max(1.45,2.75-(m.phase||1)*0.3)*rand(0.85,1.15);
     m.dashFromA=Math.atan2((m.y-CY)/0.92,m.x-CX);
     m.dashFromR=distFast(m.x-CX,(m.y-CY)/0.92);
     const otherTowers=aliveTowers.filter(t=>t!==target);
     let delta=null;
     if(otherTowers.length){
      const pickT=otherTowers[Math.floor(Math.random()*otherTowers.length)];
      const ta=Math.atan2((pickT.y-CY)/0.92,pickT.x-CX);
      let diff=ta-m.dashFromA;
      while(diff>Math.PI)diff-=Math.PI*2;
      while(diff<-Math.PI)diff+=Math.PI*2;
      if(Math.abs(diff)>=0.45)delta=diff;
     }
     if(delta==null){
      const dir=Math.random()<0.5?-1:1;
      delta=dir*rand(0.95,1.75);
     }
     m.dashDelta=delta;
     const b31DashR=Math.max(270,Math.min(420,Math.min(W,H)*0.43));
     m.dashR=(m.def&&m.def.id==="boss_1_3"?300:m.def&&m.def.id==="boss_3_1"?b31DashR:150)+((m.phaseScale||1)-1)*(m.def&&m.def.id==="boss_3_1"?24:46);
     const dashSpeed=m.speed*4.0*(1+0.18*((m.phase||1)-1));
     m.dashDur=Math.max(0.55,distFast(Math.abs(m.dashDelta)*m.dashR,Math.abs(m.dashFromR-m.dashR))/dashSpeed);
     m.dashT=m.dashDur;m.dashFxT=0;
     fxPool("smoke",m.x,m.y-16,{scale:1.1*(m.phaseScale||1),layer:2});
     fxPool("enrage",m.x,m.y-34*(m.phaseScale||1),{scale:1.0*(m.phaseScale||1),layer:2,alpha:0.9});
    }
   }
   if(bossDashStep(m,dt,tx,ty,targetKind,target))continue;
  }
  if(d>stopD){
   let sp=m.speed*m.slowF*(m.buffSpeed||1);
   if(m.boss)sp*=(1+0.18*((m.phase||1)-1))*(m.enrageSpdMul||1);
   let mvx=(tx-m.x)/d,mvy=(ty-m.y)/d;
   if(typeof desertMonsterSpeedMul==="function")sp*=desertMonsterSpeedMul(m,mvx,mvy);
   /* VÒNG QUA TƯỜNG THÀNH: chỉ kích hoạt khi quái thật sự
      áp sát tường thành (dcNow < wallR + 55), còn ngoài xa
      thì đi thẳng một mạch vào mục tiêu, không đi vòng ra
      2 bên mép bản đồ. */
   if(targetKind!=="castle"&&!m.boss){
    const wallR=m.giant?150:104;
    const dcNow=distFast(m.x-CX,m.y-CY)||1;
    if(dcNow<wallR+55&&dcNow>wallR-6){
     const ex=tx-m.x,ey=ty-m.y,segLen2=ex*ex+ey*ey||1;
     const tt=clamp(((CX-m.x)*ex+(CY-m.y)*ey)/segLen2,0,1);
     const nearX=m.x+ex*tt,nearY=m.y+ey*tt;
     if(tt>0.02&&tt<0.98&&((CX-nearX)*(CX-nearX)+(CY-nearY)*(CY-nearY))<(wallR+14)*(wallR+14)){
      const rx=(m.x-CX)/dcNow,ry=(m.y-CY)/dcNow;
      let side=Math.sign(rx*(ty-CY)-ry*(tx-CX));
      if(!side)side=(m.wob||0)>Math.PI?-1:1;
      mvx=-ry*side+rx*0.12;mvy=rx*side+ry*0.12;
      const ml=distFast(mvx,mvy)||1;mvx/=ml;mvy/=ml;
     }
    }
   }
   const _preX=m.x;
   m.x+=mvx*sp*dt;m.y+=mvy*sp*dt;
   /* tường thành cứng: dù đuổi tướng/tháp cũng không lọt vào trong */
   const dc=distFast(m.x-CX,m.y-CY),
    wallR=m.boss?138+((m.phaseScale||1)-1)*42:m.giant?150:104;
   if(dc<wallR&&dc>0){m.x=CX+(m.x-CX)/dc*wallR;m.y=CY+(m.y-CY)/dc*wallR}
   if(m.boss){
    if(Math.abs(m.x-_preX)>0.12)m.face=m.x>_preX?1:-1;
    else m.face=(tx-m.x)>=0?1:-1;
   }else m.face=(tx-m.x)>=0?1:-1;
  }else{
   m.atkT-=dt*(m.atkSlowT>0?(m.atkSlowF||1):1)*(m.boss?(m.enrageSpdMul||1):1);
   m.face=(tx-m.x)>=0?1:-1;
   /* quái nổ tự kích nổ: chạm Tướng/tháp (<64px) hoặc chạm
      tường Lâu Đài (mục tiêu Lâu Đài, đứng ở vòng dừng 122px)
      đều nổ thật; trước đây mục tiêu Lâu Đài không bao giờ
      thỏa d<64 nên quái nổ chỉ gãi thường vào tường */
   if(m.def.behavior==="explode"&&
    (d<64||(targetKind==="castle"&&distCastle<=140))){
    m.lastHitSource=null;killMonster(m);continue}
   if(m.def.behavior==="ranged"&&!m.boss){
    m.shootT-=dt*(m.atkSlowT>0?(m.atkSlowF||1):1);
    if(m.shootT<=0){
     m.shootT=m.giant?3.4:2.3;
     G.eProjectiles.push({x:m.x,y:m.y-30,tx:tx,ty:ty-30,speed:255,dmg:percentOfInt(m.dmg,targetKind==="castle"?21:125),dead:false,
      targetKind:targetKind||"castle",targetRef:target,attacker:m,
      fxInst:fx("projectiles/shadow-bolt-flight",m.x,m.y-30,{scale:0.85,layer:2,loop:true,life:3})});
     fx("shadow/shadow-burst",m.x,m.y-34,{scale:0.8,layer:2});
    }
   }else if(m.boss){
    /* Boss đập mỗi 0,95 giây + bắn đạn mỗi 2,4 giây. Đòn đập
       XEN KẼ: một đòn sát thương cơ bản (tháp chịu 210% dmg
       gốc nhân hệ số phá tháp, lâu đài 125%), đòn kế tiếp
       theo % MÁU TỐI ĐA của tháp: tháp nâng cấp máu càng dày
       đòn % càng đau, không còn gãi ngứa tháp cấp cao. Tướng
       luôn chịu 150% sát thương cơ bản. Màn 1 (0.1.46) đòn
       vào tháp phụ: cơ bản 462%, % máu tháp 9/11/13/15 theo
       pha, đủ phá 2 tháp Lv10 nếu chỉ dựa vào 2 tháp. */
    const bs=m.phaseScale||1;
    bossShoot(m,dt,tx,ty,targetKind,target);
    if(typeof updateDesertBossSkills==="function")updateDesertBossSkills(m,dt,tx,ty,targetKind,target);
    if(typeof updateFrostBossSkills==="function")updateFrostBossSkills(m,dt,tx,ty,targetKind,target);
    if(m.atkT<=0){
     if(m.def&&m.def.id==="boss_1_3"){
      /* Boss 1-3 đánh thường tầm xa: ném bom parabol từ đúng tay ném, nổ AOE tại đích */
      m.atkT=0.92;m.atkAnimT=0.88;m.atkAnimDur=0.88;
      const isGold=(m.bossForm||1)>=2;
      const sx=m.x+(m.face||1)*28*bs,sy=m.y-68*bs;
      const pctHit=!!m.atkFlip;m.atkFlip=!m.atkFlip;
      G.eProjectiles.push({x:sx,y:sy,sx,sy,tx,ty,t:0,dur:0.68,arcH:130,
       speed:320,bossAoeR:96,impactX:tx,impactY:ty,
       bombVisual:true,goldenBomb:isGold,bombR:11,
       dmg:percentOfInt(m.dmg,95),
       towerDmg:percentOfInt(m.dmg,Math.round(95*bossTowerBasicMul())),
       pctMaxHp:pctHit?Math.round(bossTowerShotPct(m,false)*0.65*10)/10:0,dead:false,
       targetKind:targetKind||"castle",targetRef:target,attacker:m});
      sfx("whoosh");
     }else if(m.def&&m.def.id==="boss_3_1"){
      /* Boss 3-1 Băng Kiếm Tiên đánh thường: Phi Kiếm phóng ra TỪ ĐÚNG ĐẦU NGÓN TAY CHỈ + PVFX + CHÉM RÁCH MÀN HÌNH */
      m.atkT=0.82;m.atkAnimT=0.92;m.atkAnimDur=0.92;
      const sx=m.x+(m.face||1)*62*bs,sy=m.y-142*bs;
      const pctHit=!!m.atkFlip;m.atkFlip=!m.atkFlip;
      fx("ice/ice-shatter",sx,sy,{scale:0.85*bs,layer:3});
      fx("projectiles/holy-lance-impact",sx,sy,{scale:0.75*bs,layer:3});
      fx("melee/quickdraw-slash",tx,ty-18,{scale:1.15,layer:3});
      G.eProjectiles.push({x:sx,y:sy,tx,ty,speed:480,bossAoeR:88,impactX:tx,impactY:ty,
       dmg:percentOfInt(m.dmg,105),
       towerDmg:percentOfInt(m.dmg,Math.round(118*bossTowerBasicMul())),
       pctMaxHp:pctHit?Math.round(bossTowerShotPct(m,false)*0.6*10)/10:0,dead:false,isFrostSword:true,
       targetKind:targetKind||"castle",targetRef:target,attacker:m,
       fxInst:fx("projectiles/holy-lance-flight",sx,sy,{scale:1.2,layer:3,loop:true,life:2.2})});
      if(!G.screenRifts)G.screenRifts=[];
      G.screenRifts.push({x:tx,y:ty-18,ang:rand(-0.85,0.85),len:195,t:0.38,maxT:0.38,heavy:false});
      G.shake=Math.max(G.shake,save.settings.shake?5:0);
      sfx("whoosh");
     }else{
      m.atkT=0.68;m.atkAnimT=0.82;m.atkAnimDur=0.82;
      const pctHit=!!m.atkFlip;m.atkFlip=!m.atkFlip;
      const phase=m.phase||1;
      const bid=m.def&&m.def.id;
      const isP2=bid==="boss_2_3"&&(m.bossForm||1)>=2;
      /* VFX đánh thường riêng từng Boss Map 1 & Map 2 từ PVFX Foundry */
      if(bid==="boss_1_2"){
       fx("melee/axe-smear",tx,ty-24,{scale:1.35*bs,layer:3});
       fx(pctHit?"melee/x-slash":"fire/fireball-impact",tx,ty-18,{scale:1.2*bs,layer:3});
      }else if(bid==="boss_2_1"){
       fx("melee/dual-claw-rend",tx,ty-22,{scale:1.3*bs,layer:3});
       fx("nature/acid-splash",tx,ty-8,{scale:1.25*bs,layer:2});
      }else if(bid==="boss_2_2"){
       fx("holy/holy-smite",tx,ty-16,{scale:1.3*bs,layer:3});
       fx("holy/radiant-burst",tx,ty-22,{scale:1.15*bs,layer:3});
      }else if(bid==="boss_2_3"){
       if(isP2){
        fx("melee/blade-beam-slash",tx,ty-24,{scale:1.45*bs,layer:3});
        fx("fire/phoenix-burst",tx,ty-16,{scale:1.25*bs,layer:3});
       }else{
        fx("melee/greatsword-sweep",tx,ty-22,{scale:1.4*bs,layer:3});
        fx("impacts/crater-impact",tx,ty+4,{scale:1.35*bs,layer:2});
       }
      }else{
       /* Boss 1-1 Hộ Vệ Cổng Cổ: Búa Sấm Cổ Đại */
       fx("melee/hammer-smash",tx,ty-16,{scale:1.35*bs,layer:3});
       fx("lightning/arc-discharge",tx,ty-24,{scale:1.25*bs,layer:3});
       fx("impacts/crater-impact",tx,ty+4,{scale:1.35*bs,layer:2});
      }
      G.shake=Math.max(G.shake,save.settings.shake?4:0);sfx("boom");
      const aoe=bossAoeTargets(tx,ty,138,0);
      for(const mn of aoe.minions)
       damageMinion(mn,bossAoeAmount(percentOfInt(m.dmg,100),aoe.count),
        {dmgType:"physical",attacker:m});
      for(const c of aoe.clones)
       damageAssassinClone(c,bossAoeAmount(percentOfInt(m.dmg,100),aoe.count),m);
      for(const t of aoe.towers){
       if(pctHit){
        const pct=Math.max(2,Math.round(bossTowerMeleePct(m)*0.7*10)/10),
         dmg=bossAoeAmount(percentOfInt(t.maxHp,pct),aoe.count);
        addText(t.x,t.y-84,"-"+fmtN(dmg),"#ff7ac4",14);
        damageSubTower(t,dmg,{dmgType:"physical",fromBoss:true});
       }else damageSubTower(t,bossAoeAmount(percentOfInt(m.dmg,
        Math.round(145*bossTowerBasicMul())),aoe.count),{dmgType:"physical",fromBoss:true});
      }
      if(aoe.castle){
       const rawC=bossAoeAmount(pctHit?percentOfInt(G.maxHp,Math.max(1.5,(2+phase)*0.7))
        :percentOfInt(m.dmg,85),aoe.count);
       damageTower(aliveTowers.length?Math.max(1,Math.ceil(rawC*0.30)):rawC,m.x,m.y,{dmgType:"physical"});
      }
     }
    }
   }else if(m.atkT<=0){
    m.atkT=m.atkRate||0.85;m.atkAnimT=0.43;
    fx("melee/heavy-cleave",tx,ty-24,{scale:0.8,layer:2});
    if(targetKind==="clone")damageAssassinClone(target,m.dmg,m);
    else if(targetKind==="minion")damageMinion(target,m.dmg,{dmgType:"physical",attacker:m});
    else if(targetKind==="tower")damageSubTower(target,percentOfInt(m.dmg,115),{dmgType:"physical"});
    /* sát thương công thành (0.2.1): quái thường đánh
       Lâu Đài bằng 17% sát thương chỉ số: máu Lâu Đài trừ
       thật đều đặn theo số quái bu tường, không sập tức thì
       như khi cả hàng cùng đánh đủ 100%; đánh tháp 115% và
       Tướng 100% giữ nguyên, Boss giữ đòn riêng */
    else damageTower(percentOfInt(m.dmg,17),m.x,m.y,
     {dmgType:"physical"});
   }
  }
 }
}
/* Boss bắn đạn bóng tối AOE vào tuyến phòng thủ (v0.2.42):
   đạn chính nổ bán kính 118, đạn phụ bán kính 96 tại điểm
   chạm; mọi tháp/Tướng/bóng giả/Lâu Đài trong vùng đều
   trúng, chỉ trúng đúng 1 mục tiêu thì đòn nhân 1,65.
   Đạn chính mỗi
   2,4 giây, từ giai đoạn 2 thêm hai đạn phụ hai bên. Bắn cả
   khi đang lao đổi vị trí. Loạt đạn XEN KẼ như đòn đập:
   loạt cơ bản đạn chính 150% / phụ 115% sát thương gốc nhân
   hệ số phá tháp; loạt kế tiếp theo % máu tối đa của tháp,
   tính lúc đạn trúng đích (pctMaxHp). Đạn trúng Tướng vẫn
   tính sát thương cơ bản. Màn 1 (0.1.46) đạn vào tháp phụ:
   cơ bản chính 330% / phụ 253%, % máu tháp chính 7/9/11/13,
   phụ 5/6/8/9 (towerDmg chỉ áp cho tháp, không áp Tướng). */
function bossShoot(m,dt,tx,ty,targetKind,target){
 const bs=m.phaseScale||1;
 m.shootT-=dt;
 if(m.shootT>0)return;
 const isLich=m.def&&m.def.id==="boss_1_3";
 const isTyrant=m.def&&m.def.id==="boss_1_2";
 if(isLich){
  /* Boss 1-3: Chiêu Rải Bom AOE (ném chùm 3-4 quả bom parabol nổ AOE quanh mục tiêu/tháp) */
  m.shootT=2.55;
  m.atkAnimT=Math.max(m.atkAnimT||0,0.55);
  const isGold=(m.bossForm||1)>=2;
  const count=isGold?4:3;
  const sx=m.x+(m.face||1)*28*bs,sy=m.y-68*bs;
  for(let k=0;k<count;k++){
   const offA=(k-(count-1)/2)*0.48+rand(-0.12,0.12);
   const bxT=clamp(tx+Math.cos(offA)*rand(45,105),50,W-50);
   const byT=clamp(ty+Math.sin(offA)*rand(45,95),60,H-50);
   G.eProjectiles.push({x:sx,y:sy,sx,sy,tx:bxT,ty:byT,t:0,dur:0.78+k*0.09,arcH:155,
    speed:280,bossAoeR:88,impactX:bxT,impactY:byT,
    bombVisual:true,goldenBomb:isGold,bombR:12,clusterBomb:true,
    dmg:percentOfInt(m.dmg,85),
    towerDmg:percentOfInt(m.dmg,Math.round(85*bossTowerBasicMul())),
    pctMaxHp:0,dead:false,targetKind:"tower",attacker:m});
  }
  fx("fire/fire-cast",sx,sy,{scale:0.95*bs,layer:3});
  fx("explosions/fire-nova",sx,sy,{scale:0.7*bs,layer:2});
  return;
 }
 m.shootT=isLich?1.2:1.45;
 const pctHit=!!m.shootFlip;m.shootFlip=!m.shootFlip;
 const phase=m.phase||1;
 const isBoss11=m.def&&m.def.id==="boss";
 const mainFx=isTyrant?"projectiles/fireball-flight":isBoss11?"lightning/ball-lightning":"shadow/shadow-bolt";
 const sideFx=isTyrant?"projectiles/fireball-flight":isBoss11?"projectiles/lightning-bolt-flight":"projectiles/shadow-bolt-flight";
 const impFx=isTyrant?"explosions/fire-nova":isBoss11?"explosions/lightning-explosion":"projectiles/shadow-bolt-impact";
 G.eProjectiles.push({x:m.x,y:m.y-44*bs,tx:tx,ty:ty-30,speed:isLich?295:275,
  bossAoeR:118,impactX:tx,impactY:ty,impactFx:impFx,
  dmg:percentOfInt(m.dmg,100),
  towerDmg:percentOfInt(m.dmg,Math.round(100*bossTowerBasicMul())),
  pctMaxHp:pctHit?Math.round(bossTowerShotPct(m,false)*0.7*10)/10:0,dead:false,
  targetKind:targetKind||"castle",targetRef:target,attacker:m,
  fxInst:fx(mainFx,m.x,m.y-44*bs,
   {scale:(pctHit?1.2:0.95)*bs,layer:2,loop:true,life:3})});
 if(m.phase>=2||isLich)for(let i=-1;i<=1;i+=2)
  G.eProjectiles.push({x:m.x,y:m.y-44*bs,tx:tx+i*80,ty:ty-16,speed:isLich?285:265,
   bossAoeR:96,impactX:tx+i*80,impactY:ty,impactFx:impFx,
   dmg:percentOfInt(m.dmg,78),
   towerDmg:percentOfInt(m.dmg,Math.round(78*bossTowerBasicMul())),
   pctMaxHp:pctHit?Math.round(bossTowerShotPct(m,true)*0.7*10)/10:0,dead:false,
   targetKind:targetKind||"castle",targetRef:target,attacker:m,
   fxInst:fx(sideFx,m.x,m.y-44*bs,{scale:0.8*bs,layer:2,loop:true,life:3})});
 fx(isTyrant?"fire/fire-cast":isBoss11?"lightning/lightning-cast":"shadow/shadow-cast",m.x,m.y-48*bs,{scale:1.0*bs,layer:3});
}
/* Boss lao vòng quanh lâu đài sang góc tấn công khác (0.1.33):
   đi theo cung tròn quanh lâu đài nên không cắt xuyên qua thành,
   tốc độ lao gấp khoảng 3,4 lần tốc độ thường, để lại vệt khói.
   Trả về true khi boss đang lao (vẫn bắn đạn trong lúc lao). */
function bossDashStep(m,dt,tx,ty,targetKind,target){
 if(!(m.dashT>0))return false;
 m.dashT-=dt;
 const p=clamp(1-Math.max(0,m.dashT)/Math.max(0.01,m.dashDur),0,1);
 const ease=p<0.5?2*p*p:1-Math.pow(-2*p+2,2)/2;
 const a=m.dashFromA+m.dashDelta*ease;
 /* bán kính cũng trượt dần từ vị trí thật của boss về vòng tấn
    công, không nhảy cóc khi boss đang đứng xa lâu đài */
 const r=(m.dashFromR||m.dashR)+(m.dashR-(m.dashFromR||m.dashR))*ease;
 const oldX=m.x;
 m.x=clamp(CX+Math.cos(a)*r,56,W-56);
 m.y=clamp(CY+Math.sin(a)*r*0.92,104,H-56);
 const dc=distFast(m.x-CX,m.y-CY),
  wallR=138+((m.phaseScale||1)-1)*42;
 if(dc<wallR&&dc>0){m.x=CX+(m.x-CX)/dc*wallR;m.y=CY+(m.y-CY)/dc*wallR}
 if(Math.abs(m.x-oldX)>0.05)m.face=m.x>oldX?1:-1;
 m.dashFxT=(m.dashFxT||0)-dt;
 if(m.dashFxT<=0){m.dashFxT=0.09;
  fxPool("smoke",m.x,m.y-14,{scale:0.95*(m.phaseScale||1),layer:2,alpha:0.85})}
 bossShoot(m,dt,tx,ty,targetKind,target);
 if(m.dashT<=0){m.atkT=Math.min(m.atkT,0.25);
  fx("impacts/ground-slam",m.x,m.y+4,{scale:1.15*(m.phaseScale||1),layer:2})}
 return true;
}
/* KỸ NĂNG BOSS: KHÓA THÁP 10 GIÂY (0.1.38): khóa TOÀN BỘ tháp
   phụ: tháp bị xích không tấn công, không hồi máu, không
   tung tính năng ẩn trong 10 giây (đếm ngược hiện trên tháp).
   Cung lâu đài không bị khóa. Hồi chiêu tính từ lúc tung:
   pha 1/2/3/4 = 24/22/20/18 giây. */
function bossLockTowers(m){
 const towers=Object.values(G.towers).filter(t=>t.hp>0);
 if(!towers.length)return false;
 const dur=(m.def&&m.def.lockDur)||10;
 const bName=(m.def&&(m.def.titleName||m.def.name))||"Hộ Vệ Cổng Cổ";
 towers.forEach(t=>{
  t.lockT=dur;t.beamTarget=null;t.beamTargets=null;
  fx("shadow/spectral-chains",t.x,t.y-36,{scale:1.25,layer:3});
  fx("shadow/hex-sigil",t.x,t.y-6,{scale:1.15,layer:2});
  addText(t.x,t.y-92,tr("FLOAT_TOWERS_LOCKED",{n:dur}),"#ff7ac4",15);
 });
 if(m.def&&m.def.id&&m.def.id!=="boss")
  banner(tr("BANNER_BOSS_LOCK_GENERIC",{boss:trSource(bName),n:dur}));
 else banner(tr("BANNER_BOSS_LOCK_TOWERS"));
 sfx("roar");G.shake=Math.max(G.shake,save.settings.shake?6:0);
 logEvent("boss_lock",{detail:bName+" khóa "+towers.length+
  " tháp phụ trong "+dur+" giây"});
 return true;
}
/* KỸ NĂNG BOSS: DẬM AOE: gồng 0,85 giây với vòng
   đỏ cảnh báo rồi dậm xuống: tháp phụ trong vòng mất
   10/11/13/15% máu tối đa theo pha (màn 1: 15/17/19/22%),
   Tướng trong vòng chịu
   180% sát thương cơ bản và bị ĐẨY LÙI ra xa Boss. Lâu Đài
   trong vòng mất 5% máu tối đa kể cả khi còn tháp phụ.
   Chỉ trúng đúng 1 mục tiêu thì đòn nhân 1,65 (v0.2.42).
   Bán kính pha 1/2/3/4 = 235/260/285/310, hồi chiêu
   9/8/7/6 giây tính từ lúc dậm. */
function bossStomp(m){
 const phase=m.phase||1,bs=m.phaseScale||1,r=Math.round((m.stompR||235)*0.78);
 const bid=m.def&&m.def.id;
 if(bid==="boss_1_2"){
  fx("melee/whirlwind-cyclone-slash",m.x,m.y-22,{scale:2.1*bs,layer:3});
  fx("fire/flame-ring",m.x,m.y+4,{scale:2.1*bs,layer:2});
  fx("impacts/heavy-punch-ring",m.x,m.y,{scale:1.8*bs,layer:2});
 }else if(bid==="boss_1_3"){
  fx("fire/fire-pillar",m.x,m.y-10,{scale:1.7*bs,layer:3});
  fx("explosions/fire-nova",m.x,m.y,{scale:2.0*bs,layer:2});
 }else if(bid==="boss_2_1"){
  fx("explosions/toxic-explosion",m.x,m.y-8,{scale:1.95*bs,layer:3});
  fx("nature/poison-cloud",m.x,m.y,{scale:1.9*bs,layer:2});
 }else if(bid==="boss_2_2"){
  fx("holy/holy-nova",m.x,m.y-10,{scale:2.1*bs,layer:3});
  fx("wind/whirlwind",m.x,m.y,{scale:1.8*bs,layer:2});
 }else if(bid==="boss_2_3"){
  fx("impacts/crater-impact",m.x,m.y+6,{scale:2.3*bs,layer:2});
  fx((m.bossForm||1)>=2?"fire/phoenix-burst":"nature/fissure",m.x,m.y-12,{scale:2.0*bs,layer:3});
 }else{
  /* Boss 1-1: Búa Sấm Địa Chấn */
  fx("lightning/thunderclap",m.x,m.y-16,{scale:2.15*bs,layer:3});
  fx("lightning/emp-shock-ring",m.x,m.y+4,{scale:2.1*bs,layer:2});
  fx("impacts/crater-impact",m.x,m.y+6,{scale:2.1*bs,layer:2});
 }
 G.shake=Math.max(G.shake,save.settings.shake?8:0);sfx("boom");
 const aoe=bossAoeTargets(m.x,m.y,r,0);
 const hasAliveTower=Object.values(G.towers||{}).some(t=>t&&t.hp>0);
 let towersHit=0,heroesHit=0;
 for(const t of aoe.towers){
  towersHit++;
  const pct=Math.max(3,Math.round(bossTowerStompPct(m)*0.78*10)/10),
   dmg=bossAoeAmount(percentOfInt(t.maxHp,pct),aoe.count);
  addText(t.x,t.y-84,"-"+fmtN(dmg),"#ff9f2e",15);
  damageSubTower(t,dmg,{fromBoss:true});
 }
 if(aoe.castle)
  damageTower(bossAoeAmount(percentOfInt(G.maxHp,hasAliveTower?2:5),aoe.count),m.x,m.y);
 for(const c of aoe.clones)
  damageAssassinClone(c,bossAoeAmount(percentOfInt(m.dmg,140),aoe.count),m);
 for(const mn of aoe.minions){
  const dx=mn.x-m.x,dy=mn.y-m.y,d=distFast(dx,dy);
  heroesHit++;
  damageMinion(mn,bossAoeAmount(percentOfInt(m.dmg,140),aoe.count),{attacker:m});
  /* đẩy lùi: vận tốc văng ra xa Boss, tắt dần trong ~0,5
     giây; Rồng bay bị đẩy nhẹ hơn bằng độ lệch vị trí */
  const ux=d>1?dx/d:1,uy=d>1?dy/d:0;
  if(mn.def.behavior==="dragon"){
   mn.kbOx=(mn.kbOx||0)+ux*80;mn.kbOy=(mn.kbOy||0)+uy*80;
   mn.kbX=ux*260;mn.kbY=uy*260;mn.kbT=0.5;
  }else{
   mn.kbX=ux*440;mn.kbY=uy*440;mn.kbT=0.5;
   mn.timer=Math.max(mn.timer||0,0.4);
  }
  fx("impacts/shockwave-ring",mn.x,mn.y-16,{scale:0.9,layer:2});
 }
 /* Kỹ năng đặc trưng thêm khi dậm cho Boss 1-2 và 1-3 */
 if(m.def&&m.def.special==="thorns"){
  /* Bạo Chúa Rừng Sâu: bắn 3 loạt gai độc tỏa quạt về phía Lâu Đài */
  const baseA=Math.atan2(CY-m.y,CX-m.x);
  for(let k=-1;k<=1;k++){
   const a=baseA+k*0.36;
   const tx=m.x+Math.cos(a)*300,ty=m.y+Math.sin(a)*300;
   G.eProjectiles.push({x:m.x,y:m.y-36*bs,tx,ty,speed:255,
    bossAoeR:86,impactX:tx,impactY:ty,impactFx:"explosions/fire-nova",
    dmg:percentOfInt(m.dmg,110),
    towerDmg:percentOfInt(m.dmg,Math.round(110*bossTowerBasicMul())),
    pctMaxHp:0,dead:false,targetKind:"castle",attacker:m,
    fxInst:fx("projectiles/fireball-flight",m.x,m.y-36*bs,{scale:1.05*bs,layer:2,loop:true,life:2.5})});
  }
 }else if(m.def&&m.def.special==="barrage"){
  /* Boss 1-3 — ULTI SIÊU BOM ĐỊA NGỤC (kiểu R của Ziggs trong LMHT):
     Ném quả bom lửa siêu to khổng lồ vào cụm Tháp, KHÔNG dính sát thương Nhà Chính! */
  const isGold=(m.bossForm||1)>=2;
  const aliveTowers=Object.values(G.towers||{}).filter(t=>t&&t.hp>0);
  let targetX=CX+190,targetY=CY;
  if(aliveTowers.length){
   let bestTw=aliveTowers[0],bestScore=-1;
   for(const tw of aliveTowers){
    let sc=0;
    for(const o of aliveTowers)if(dist2(tw.x,tw.y,o.x,o.y)<=170*170)sc++;
    if(sc>bestScore){bestScore=sc;bestTw=tw;}
   }
   targetX=bestTw.x;targetY=bestTw.y;
  }
  const sx=m.x+(m.face||1)*24*bs,sy=m.y-96*bs;
  fx("telegraphs/meteor-shadow",targetX,targetY+4,{scale:2.2,life:1.35,layer:1});
  fx("telegraphs/aoe-ring-donut",targetX,targetY,{scale:2.1,life:1.35,layer:2});
  G.eProjectiles.push({x:sx,y:sy,sx,sy,tx:targetX,ty:targetY,
   t:0,dur:1.35,arcH:340,speed:260,
   bossAoeR:165,impactX:targetX,impactY:targetY,
   bombVisual:true,ziggsUlti:true,noCastle:true,goldenBomb:isGold,bombR:28,
   dmg:percentOfInt(m.dmg,155),
   towerDmg:percentOfInt(m.dmg,Math.round(160*bossTowerBasicMul())),
   pctMaxHp:18+(m.phase||1)*3,dead:false,targetKind:"tower",attacker:m});
  addText(m.x,m.y-155*bs,isGold?"☄️ SIÊU BOM HOÀNG KIM!":"☄️ SIÊU BOM ĐỊA NGỤC!","#ffe066",22);
  sfx("roar");
 }
 const bName=(m.def&&(m.def.titleName||m.def.name))||"Hộ Vệ Cổng Cổ";
 logEvent("boss_stomp",{detail:bName+" dậm AOE bán kính "+
  r+": trúng "+towersHit+" tháp, đẩy lùi "+heroesHit+" Tướng"+
  (aoe.castle?", trúng Lâu Đài":"")+
  (aoe.count===1?", đơn mục tiêu x1,65":"")});
}
function updateBoss(m,dt){
 /* BOSS CUỒNG NỘ THEO THỜI GIAN (v0.3.1): sau 25s giao tranh,
    cứ mỗi 12s Boss tăng 1 tầng Cuồng Nộ (+18% ST, +8% tốc đánh/chạy,
    tối đa 20 tầng) tránh tình trạng câu giờ đánh Boss lâu để farm vàng */
 m.bossFightT=(m.bossFightT||0)+dt*(G&&G.relicBossEnrageSlow?G.relicBossEnrageSlow:1);
 const targetEnrage=m.bossFightT>=25?Math.min(20,Math.floor((m.bossFightT-25)/12)+1):0;
 if(targetEnrage>(m.enrageStack||0)){
  m.enrageStack=targetEnrage;
  m.enrageDmgMul=1+0.18*targetEnrage;
  m.enrageSpdMul=Math.min(2.2,1+0.08*targetEnrage);
  m.dmg=Math.ceil(bossDmgForPhase(m.baseDmg||m.dmg,m.phase||1)*m.enrageDmgMul);
  const gSc=m.phaseScale||1;
  fx("status/berserk",m.x,m.y-36*gSc,{scale:1.25*gSc,life:1.5,layer:3});
  fxPool("enrage",m.x,m.y-30*gSc,{scale:1.15*gSc,layer:3});
  addText(m.x,m.y-130*gSc,"🔥 Cuồng Nộ x"+targetEnrage+" (+"+Math.round((m.enrageDmgMul-1)*100)+"% ST)","#ff5a3c",19);
  const bTitleE=(m.def&&(m.def.titleName||m.def.name))||"Boss";
  const maxPhE=(m.def&&m.def.phases)||4;
  if($("bossname"))$("bossname").textContent=bTitleE+" · Pha "+(m.phase||1)+"/"+maxPhE+" · 🔥 Cuồng Nộ x"+targetEnrage;
  sfx("roar");
  logEvent("boss_enrage",{detail:bTitleE+" Cuồng Nộ x"+targetEnrage+" sau "+Math.round(m.bossFightT)+"s: ST x"+m.enrageDmgMul.toFixed(2)+", tốc độ x"+m.enrageSpdMul.toFixed(2)});
 }
 /* hoạt ảnh biến hình phình to khi qua mốc 25% máu: nở từ
    kích thước cũ sang kích thước vượt trội của pha mới trong
    1,15 giây, vọt quá đích rồi nảy về đúng hệ số pha
    (1 / 1,45 / 2 / 2,65) */
 if(m.phaseGrowT>0){
  m.phaseGrowT=Math.max(0,m.phaseGrowT-dt);
  const p=1-m.phaseGrowT/(m.phaseGrowDur||1.15);
  const ease=1-Math.pow(1-p,3);
  const from=m.phaseScaleFrom||bossPhaseScale(1,m.def),target=m.phaseScaleTarget||bossPhaseScale(m.phase,m.def);
  m.phaseScale=p>=1?target:
   from+(target-from)*ease+Math.sin(p*Math.PI)*0.16*(target-from);
 }
 /* Boss 1-3 & Boss 2-3: VỠ GIÁP LÀ CHUYỂN NGAY SANG PHASE 2 */
 if(m.def&&(m.def.id==="boss_1_3"||m.def.id==="boss_2_3")&&(m.bossForm||1)<2&&
    ((m.maxArmor>0&&(m.armor||0)<=0)||(m.phase||1)>=2)){
  m.bossForm=2;
  const gSc=m.phaseScale||1;
  fx("impacts/armor-break-shards",m.x,m.y-42*gSc,{scale:1.9*gSc,layer:3});
  fx(m.def.id==="boss_2_3"?"fire/phoenix-burst":"explosions/fire-nova",m.x,m.y-40*gSc,{scale:2.0*gSc,layer:3});
  if(m.def.id==="boss_2_3")fx("holy/angelic-wings",m.x,m.y-52*gSc,{scale:1.65*gSc,layer:3});
  fx("telegraphs/super-flash-ring",m.x,m.y-20,{scale:1.6*gSc,layer:3});
  fx("status/power-up-aura",m.x,m.y-36*gSc,{scale:1.5*gSc,life:1.8,layer:3});
  const txt=m.def.id==="boss_2_3"?"🔥 VỠ GIÁP · NỮ VƯƠNG LONG CÁT THỨC TỈNH!":"🔥 VỠ GIÁP · QUỶ VƯƠNG HOÀNG KIM!";
  addText(m.x,m.y-155*gSc,txt,"#ffe066",22);
  sfx("roar");G.shake=Math.max(G.shake,save.settings.shake?12:0);
 }
 /* giai đoạn theo tổng hai lớp giáp + máu còn lại:
    màn 1-1 Boss 4 phase (mỗi 25%), màn 1-2 & 1-3 Boss 5 phase (mỗi 20%) */
 const maxPhase=(m.def&&m.def.phases)||4;
 const frac=clamp((m.hp+(m.armor||0))/Math.max(1,(m.maxHp||1)+(m.maxArmor||0)),0,1);
 const newPhase=clamp(Math.floor((1-frac)*maxPhase)+1,1,maxPhase);
 if(newPhase>m.phase){
  const oldPhase=m.phase;
  m.phase=newPhase;
  /* Thưởng Đá Đỏ khi phá phase Boss:
     - Màn 1-1 (4 phase): 2 phase mới được 1 đá (phá mốc 50% -> +1, tối đa 1 + 1 thịt Boss)
     - Màn 1-2 / 1-3 / Map 2+ (5 phase): mỗi phase vỡ +0,5 đá đỏ (4 mốc -> +2, cộng thịt Boss như cũ) */
  let phaseShardGain=0;
  const isStage11=(G.worldStageId==="1-1")||(!G.worldStageId&&G.stage===1&&maxPhase===4);
  if(isStage11){
   if(oldPhase<3&&newPhase>=3)phaseShardGain=1;
  }else{
   phaseShardGain=Math.round((newPhase-oldPhase)*5)/10;
  }
  if(phaseShardGain>0){
   G.shardsRun=Math.round(((G.shardsRun||0)+phaseShardGain)*10)/10;
   addText(m.x,m.y-72,"+"+fmtDecimal(phaseShardGain)+" Đá Đỏ","#ff5c7c",18);
   fx("ui/loot-beam",m.x,m.y-24,{scale:1.2,layer:3});
   logEvent("shard_drop",{detail:"Phá phase Boss: +"+fmtDecimal(phaseShardGain)+" Đá Đỏ"});
  }
  /* mỗi lần biến hình cộng 25% VÀO BASE GỐC (0.1.38):
     100% -> 125% -> 150% -> 175% của sát thương gốc, nhân thêm Cuồng Nộ */
  m.dmg=Math.ceil(bossDmgForPhase(m.baseDmg||m.dmg,newPhase)*(m.enrageDmgMul||1));
  /* pha mới tung kỹ năng sớm: khóa tháp/dậm sắp tới gần hơn */
  m.lockT=Math.min(m.lockT==null?9:m.lockT,5);
  m.stompT=Math.min(m.stompT==null?6.5:m.stompT,4);
  m.phaseScaleFrom=m.phaseScale||bossPhaseScale(oldPhase,m.def);
  m.phaseScaleTarget=bossPhaseScale(newPhase,m.def);
  m.phaseGrowDur=1.15;m.phaseGrowT=m.phaseGrowDur;
  const grow=m.phaseScaleTarget;
  fxPool("bossRoar",m.x,m.y-40*grow,{scale:1.65*grow,layer:3});
  if(newPhase>=4)fxPool("enrage",m.x,m.y-30*grow,{scale:1.35*grow,layer:3});
  else fx("shadow/shadow-burst",m.x,m.y-30*grow,{scale:1.35*grow,layer:3});
  fx("status/power-up-aura",m.x,m.y-34*grow,{scale:1.25*grow,life:1.6,layer:3});
  fx("telegraphs/super-flash-ring",m.x,m.y-10,{scale:1.45*grow,layer:2});
  /* sóng xung kích biến hình quét quanh chân, to theo thân mới */
  fx("impacts/shockwave-ring",m.x,m.y,{scale:1.5*grow,layer:2});
  fx("impacts/ground-slam",m.x,m.y+6,{scale:1.6*grow,layer:2});
  if(newPhase>=3)m.armorPercent=30;
  if(newPhase>=4)fx("status/berserk",m.x,m.y-30*grow,{scale:1.4*grow,life:2,layer:3});
  const bTitle=(m.def&&(m.def.titleName||m.def.name))||"Boss";
  const enrTag=(m.enrageStack||0)>0?(" · 🔥 Cuồng Nộ x"+m.enrageStack):"";
  $("bossname").textContent=bTitle+" · Pha "+newPhase+"/"+maxPhase+enrTag;
  logEvent("boss_phase",{detail:bTitle+" giai đoạn "+oldPhase+" -> "+newPhase+
   ": biến hình kích thước x"+grow+
   ", sát thương "+fmtN(m.dmg)});
  sfx("roar");G.shake=Math.max(G.shake,save.settings.shake?8+newPhase*2:0);
  /* biến thân: dịch chuyển sang vị trí khác hẳn, xa vị trí cũ */
  const oldX=m.x,oldY=m.y;
  fx("shadow/void-rift",oldX,oldY-30,{scale:1.8*grow,layer:3});
  fxPool("smoke",oldX,oldY-20,{scale:1.5*grow,layer:2});
  let nx=m.x,ny=m.y;
  /* thân càng to điểm dịch chuyển càng chừa lề để không bị cắt đầu khỏi mép trên */
  const mx=Math.min(W*0.32,60+42*grow),myTop=Math.min(H*0.68,90+115*grow);
  for(let i=0;i<24;i++){
   const a=rand(0,Math.PI*2),r=rand(300,430);
   nx=clamp(CX+Math.cos(a)*r,mx,Math.max(mx+10,W-mx));
   ny=clamp(CY+Math.sin(a)*r*0.78,myTop,Math.max(myTop+10,H-80));
   if(((nx-oldX)*(nx-oldX)+(ny-oldY)*(ny-oldY))>320*320)break;
  }
  m.x=nx;m.y=ny;m.prevX=nx;m.prevY=ny;m.atkT=Math.max(m.atkT,0.6);m.dashT=0;m.repositionT=3.2;
  fx("shadow/void-rift",nx,ny-30,{scale:1.9*grow,layer:3});
  fxPool("bossRoar",nx,ny-40*grow,{scale:1.6*grow,layer:3});
  if(typeof triggerBossCinematic==="function"&&m.def&&m.def.id){
   triggerBossCinematic(m.def.id,"phase",{x:nx,y:ny,tx:CX,ty:CY,phase:newPhase,scale:grow});
  }
  logEvent("boss_teleport",{detail:bTitle+" giai đoạn "+newPhase+
   " biến thân sang vị trí khác"});
  /* gọi một đàn quái vòng tròn xung quanh boss tràn vào
     (0.1.79: số lượng giảm 20%, làm tròn) */
  const ringN=Math.round((10+m.phase*2)*0.8);
  const _cap=(typeof swarmAliveCap==="function")?swarmAliveCap():160;
  let _curAlive=(typeof aliveMonsters==="function")?aliveMonsters():G.monsters.length;
  for(let i=0;i<ringN&&_curAlive<_cap;i++){
   _curAlive++;
   const a=i/ringN*Math.PI*2,rr=rand(150,195);
   const mon=spawnMonster(null,
    clamp(nx+Math.cos(a)*rr,26,W-26),
    clamp(ny+Math.sin(a)*rr*0.8,40,H-26));
   fx("shadow/necro-summon-circle",mon.x,mon.y-14,{scale:0.95,layer:2});
  }
 }
 m.summonT-=dt;
 if(m.summonT<=0){
  m.summonT=Math.max(7,13-m.phase*1.5);
  /* Giới hạn theo trần quái sống tối đa để Boss gọi quái không vượt trần */
  const cap=(typeof maxAliveMonsters==="function")?maxAliveMonsters():360;
  const alive=(typeof aliveMonsters==="function")?aliveMonsters():(G.monsters?G.monsters.length:0);
  const want=Math.round((4+m.phase*2)*0.8);
  const n=Math.max(0,Math.min(want,cap-alive));
  for(let i=0;i<n;i++){
   const a=rand(0,Math.PI*2);
   const mon=spawnMonster(null,m.x+Math.cos(a)*rand(70,150),m.y+Math.sin(a)*rand(50,115));
   fx("shadow/necro-summon-circle",mon.x,mon.y-14,{scale:0.9,layer:2});
  }
 }
 m.hazardT-=dt;
 if(m.hazardT<=0&&m.phase>=2){
  m.hazardT=11;
  const a=rand(0,Math.PI*2),r=rand(150,240);
  const hx=clamp(CX+Math.cos(a)*r,50,W-50),hy=clamp(CY+Math.sin(a)*r,60,H-60);
  fx("hazards/cursed-floor-rune",hx,hy,{scale:1.2,layer:0});
  /* sát thương bẫy cũng tăng 25% mỗi giai đoạn như đòn của boss */
  G.zones.push({x:hx,y:hy,r:74,dps:0,until:G.time+5,el:"shadow",kind:"bossHazard",fxT:0,towerDps:bossTrapDmg(m)});
 }
 /* kỹ năng khóa tháp + dậm AOE: chỉ đếm khi Boss đã áp sát
    tuyến phòng thủ, không tung từ ngoài mép bản đồ */
 if(m.skill2AnimT>0)m.skill2AnimT=Math.max(0,m.skill2AnimT-dt);
 const distCastle=distFast(CX-m.x,CY-m.y);
 if(m.stompWindup>0){
  m.stompWindup-=dt;
  if(m.stompWindup<=0){
   m.stompWindup=0;m.atkAnimT=0.5;
   bossStomp(m);
   m.stompT=10-(m.phase||1);
  }
 }else if(distCastle<=430){
  m.lockT=(m.lockT==null?9:m.lockT)-dt;
  if(m.lockT<=0){
   if(bossLockTowers(m))m.lockT=26-2*(m.phase||1);
   else m.lockT=3; /* chưa có tháp phụ: chờ rồi thử lại */
  }
  m.stompT=(m.stompT==null?6.5:m.stompT)-dt;
  if(m.stompT<=0&&!(m.dashT>0)){
   m.stompR=235+25*((m.phase||1)-1);
   m.stompWindup=0.85;m.dashT=0;
   if(m.def&&(m.def.id==="boss"||m.def.id==="boss_1_2"||m.def.id==="boss_1_3")){
    m.skill2Dur=m.def.id==="boss_1_3"?1.45:1.35;m.skill2AnimT=m.skill2Dur;
   }
   addText(m.x,m.y-150*(m.phaseScale||1),m.def&&m.def.id==="boss_1_3"?"☄️ TỤ LỰC SIÊU BOM!":tr("FLOAT_STOMP"),"#ff5a3c",22);
   fxPool("warn",m.x,m.y-60*(m.phaseScale||1),
    {scale:1.4*(m.phaseScale||1),layer:3});
   sfx("roar");
  }
 }
 if(m.phase>=4&&Math.random()<dt*1.6)
  fxPool("enrage",m.x,m.y-34*(m.phaseScale||1),{scale:1.2*(m.phaseScale||1),layer:2,alpha:0.9});
}

