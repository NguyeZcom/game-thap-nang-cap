/* ============================================================
   skills/resonance.js:
   1) Đơn vị triệu hồi đồng minh: Lính Tháp Doanh Trại, Sói Thợ Săn,
      Lính Xương Tử Linh Sư, Ụ Súng Kỹ Sư (tối ưu hiệu năng 60 FPS)
   2) Hệ Cộng Hưởng đội hình (MỞ TỪ MAP 3 — STT 18, 19, 20):
      - Trước Map 3 ẩn hoàn toàn, không kích hoạt, không hiện danh sách.
      - Từ Map 3: hiện tên gợi ý trong danh sách, ẩn công thức & hiệu ứng
        tới khi người chơi tự kích hoạt (đủ thành viên đạt Lv10).
      - Kích hoạt: +15% mọi chỉ số có lợi cho thành viên tham gia +
        hiệu ứng hình thái riêng nhìn thấy rõ (KHÔNG dùng cơ chế đánh dấu).
   ============================================================ */
"use strict";

/* ==================== 1. ĐƠN VỊ ĐỒNG MINH (LÍNH DOANH TRẠI / SÓI / XƯƠNG / Ụ SÚNG) ==================== */
function ensureAlliedPools(){
 if(!G)return;
 if(!G.barracksSoldiers)G.barracksSoldiers=[];
 if(!G.alliedPets)G.alliedPets=[];
 if(!G.alliedTurrets)G.alliedTurrets=[];
 if(!G.techMines)G.techMines=[];
 if(!G.resFx)G.resFx=[];
}

/* Bãi Mìn của Tháp Công Nghệ (trần 8 quả/sân để mượt 60 FPS) */
function spawnTechMine(t,dmg,evolved){
 ensureAlliedPools();
 const active=G.techMines.filter(m=>!m.dead);
 if(active.length>=8){
  active.sort((a,b)=>a.life-b.life);
  active[0].dead=true;
 }
 const ang=rand(0,Math.PI*2),rad=rand(75,185);
 const mx=clamp(t.x+Math.cos(ang)*rad,45,W-45);
 const my=clamp(t.y+Math.sin(ang)*rad,55,H-45);
 G.techMines.push({
  x:mx,y:my,dmg,r:evolved?88:78,trigR:34,life:22,
  source:"Tháp · "+(t.def?t.def.name:"Tháp Kỹ Thuật"),dead:false
 });
 fx("crafting/forge-sparks",mx,my-4,{scale:0.65,layer:1});
}

/* Chu kỳ tái tạo của Tháp Doanh Trại (v0.3.3r2):
   Gốc 8.5s; có Mục Sư hoặc Tháp Hồi Phục giảm -20% (6.8s); có cả hai giảm -30% (5.95s);
   có Cộng Hưởng Y Viện Dã Chiến giảm tiếp -35% (tối thiểu 4.5s). */
function barracksSpawnInterval(t){
 let cd=(t&&t.def&&t.def.rate)||8.5;
 const hasPriest=!!(G&&G.minions&&G.minions.priest&&G.minions.priest.alive);
 const hasHealT=!!(G&&G.towers&&G.towers.heal&&G.towers.heal.hp>0);
 if(hasPriest&&hasHealT)cd*=0.70;
 else if(hasPriest||hasHealT)cd*=0.80;
 if(typeof hasResonance==="function"&&hasResonance("field_hospital"))cd*=0.65;
 return Math.max(4.5,cd);
}

/* Số lượng lính mỗi đợt của Tháp Doanh Trại (v0.3.3r2):
   Lv1 gọi ngay đủ bộ 3 (Khiên/Cung/Kiếm), tăng đều +1 lính/cấp tới Lv10 = 12 lính/đợt. */
function barracksCountForLevel(lv){
 lv=Math.max(1,Math.floor(lv||1));
 return 2+lv;
}

/* Thủ theo chỉ số Tháp (Máu & Giáp Tháp Doanh Trại); Công theo nhánh Tướng (48% ST Tướng tương ứng cùng cấp).
   Có Tướng Lv10 cùng loại trên sân -> +15% cả Thủ & Công. */
function createBarracksSoldier(t,kind,idx,total){
 const heroId=kind==="shield"?"shieldbearer":kind==="archer"?"archer":"swordsman";
 const hDef=(typeof MINIONS!=="undefined"&&MINIONS.find(m=>m.id===heroId))||{hp:150,dmg:15,rate:0.8,speed:100,range:60};
 const lv=t.level||1;
 /* Thủ theo Tháp: lấy từ Máu tối đa & Giáp tối đa của Tháp Doanh Trại */
 const towerHpRef=(t&&t.maxHp>0)?t.maxHp:(typeof towerMaxHp==="function"?towerMaxHp(t.def,lv):820);
 const towerArmorRef=(t&&t.maxArmor>0)?t.maxArmor:(typeof towerMaxArmor==="function"?towerMaxArmor(t.def,lv):180);
 const hpRatio=kind==="shield"?0.18:kind==="sword"?0.13:0.09;
 const baseHp=Math.max(45,Math.ceil(towerHpRef*hpRatio));
 const armorReduce=Math.min(0.45,towerArmorRef/(towerArmorRef+400));
 /* Công theo nhánh Tướng: 48% sát thương của Tướng tương ứng cùng cấp */
 const baseDmg=typeof minionDamageFor==="function"
  ?Math.max(18,Math.ceil(minionDamageFor(hDef,lv)*0.48))
  :Math.max(18,Math.ceil(hDef.dmg*0.48*(1+lv*0.65)));
 const hasLv10Hero=!!(G&&G.minions&&G.minions[heroId]&&(G.minions[heroId].level||1)>=10);
 const resMul=(typeof resonanceStatMul==="function")?resonanceStatMul("tower","barracks"):1;
 const goldMul=(t&&t.divineGoldT>0)?2.0:1;
 const mul=(hasLv10Hero?1.15:1)*resMul;
 const maxHp=Math.ceil(baseHp*mul);
 const dmg=Math.max(5,Math.ceil(baseDmg*mul*goldMul));
 const hasSupport=!!((G.minions&&G.minions.priest&&G.minions.priest.alive)||(G.towers&&G.towers.heal&&G.towers.heal.hp>0));
 const shieldInit=hasSupport?Math.ceil(maxHp*0.35):Math.ceil(towerArmorRef*(kind==="shield"?0.25:0.12));
 const ang=(idx/Math.max(1,total))*Math.PI*2+rand(-0.25,0.25);
 const rad=rand(32,Math.min(95,towerRange(t)*0.45));
 return{
  kind,heroId,tower:t,
  x:clamp(t.x+Math.cos(ang)*rad,40,W-40),
  y:clamp(t.y+Math.sin(ang)*rad,50,H-40),
  homeX:t.x,homeY:t.y,maxR:towerRange(t),
  hp:maxHp,maxHp,shield:shieldInit,maxShield:Math.max(shieldInit,Math.ceil(maxHp*0.65)),
  armorReduce,
  dmg,rate:hDef.rate||0.85,timer:rand(0.05,0.35),
  speed:(hDef.speed||100)*1.05,
  range:kind==="archer"?Math.min(185,towerRange(t)*0.75):46,
  face:1,undead:false,buffedLv10:hasLv10Hero,dead:false
 };
}

function spawnBarracksWave(t){
 ensureAlliedPools();
 const lv=t.level||1;
 const types=["shield","archer","sword"];
 t._barracksCycle=((t._barracksCycle||0)+1)%3;
 t._barracksWaveSeq=(t._barracksWaveSeq||0)+1;
 const waveId=t._barracksWaveSeq;
 const startOff=t._barracksCycle;
 /* Cơ chế Stack đạo quân ngay từ đầu (v0.3.3r2):
    Lv1-4 tối đa 3 đạo, Lv5-9 tối đa 4 đạo, Lv10 tối đa 5 đạo sống song song (tối đa 60 lính).
    Trong cùng 1 đợt phân bổ xen kẽ đều khiên / cung / kiếm. */
 const maxWaves=lv>=10?5:lv>=5?4:3;
 const aliveWaves=[];
 for(let i=0;i<G.barracksSoldiers.length;i++){
  const s=G.barracksSoldiers[i];
  if(s.tower===t&&!s.undead&&!s.dead&&s.hp>0&&!aliveWaves.includes(s.waveId))
   aliveWaves.push(s.waveId);
 }
 aliveWaves.sort((a,b)=>a-b);
 while(aliveWaves.length>=maxWaves){
  const dropId=aliveWaves.shift();
  G.barracksSoldiers=G.barracksSoldiers.filter(s=>!(s.tower===t&&!s.undead&&s.waveId===dropId));
 }
 const count=barracksCountForLevel(lv);
 for(let i=0;i<count;i++){
  const kind=types[(i+startOff)%3];
  const s=createBarracksSoldier(t,kind,i,count);
  s.waveId=waveId;
  G.barracksSoldiers.push(s);
 }
 fx("holy/paladin-aura",t.x,t.y-10,{scale:1.15,layer:2});
}

/* Hỗ trợ Mục Sư & Tháp Hồi Phục buff giáp ảo + hồi máu cho Lính Doanh Trại */
function supportHealBarracksSoldiers(healPct,shieldPct){
 if(!G||!G.barracksSoldiers||!G.barracksSoldiers.length)return;
 for(let i=0;i<G.barracksSoldiers.length;i++){
  const s=G.barracksSoldiers[i];
  if(s.dead)continue;
  if(healPct>0)s.hp=Math.min(s.maxHp,s.hp+Math.ceil(s.maxHp*healPct));
  if(shieldPct>0)s.shield=Math.min(s.maxShield||s.maxHp,(s.shield||0)+Math.ceil(s.maxHp*shieldPct));
 }
}

/* Triệu hồi Sói (Thợ Săn) hoặc Lính Xương (Tử Linh Sư) */
function spawnAlliedPet(kind,owner,x,y,opts){
 ensureAlliedPools();
 opts=opts||{};
 const cap=opts.cap||(kind==="wolf"?3:10);
 const mine=G.alliedPets.filter(p=>!p.dead&&p.kind===kind&&p.ownerId===(owner&&owner.def?owner.def.id:kind));
 if(mine.length>=cap){
  /* Thay con già nhất nếu đã chạm trần */
  mine.sort((a,b)=>(a.life||0)-(b.life||0));
  mine[0].dead=true;
 }
 const lv=(owner&&owner.level)||1;
 const giantMulDmg=opts.giant?1.6:1;
 const giantMulHp=opts.giant?1.8:1;
 const baseDmg=opts.dmg||Math.max(8,Math.ceil((owner?minionDmg(owner):20)*(kind==="wolf"?0.48:0.32)*giantMulDmg));
 const maxHp=opts.hp||Math.max(40,Math.ceil((owner?owner.maxHp:180)*(kind==="wolf"?0.36:0.22)*giantMulHp));
 G.alliedPets.push({
  kind,ownerId:owner&&owner.def?owner.def.id:kind,
  source:opts.source||(kind==="wolf"?"Tướng · Thợ Săn":"Tướng · Tử Linh Sư"),
  x:clamp(x,36,W-36),y:clamp(y,46,H-36),
  hp:maxHp,maxHp,dmg:baseDmg,
  speed:kind==="wolf"?(lv>=10?175:148):(opts.giant?96:116),
  range:kind==="wolf"?46:42,
  rate:kind==="wolf"?0.68:0.85,timer:0.1,
  life:opts.life||(kind==="wolf"?16:14),
  aoe:!!opts.aoe,giant:!!opts.giant,face:1,dead:false
 });
 fx(kind==="wolf"?"nature/sprout-burst":"shadow/necro-summon-circle",x,y-8,{scale:opts.giant?1.1:0.75,layer:2});
}

/* Kỹ Sư đặt Ụ Súng Tự Động */
function spawnEngineerTurret(mn,x,y){
 ensureAlliedPools();
 const cap=mn.level>=10?3:mn.level>=5?2:1;
 const active=G.alliedTurrets.filter(u=>!u.dead);
 if(active.length>=cap){
  active.sort((a,b)=>a.life-b.life);
  active[0].dead=true;
 }
 G.alliedTurrets.push({
  x:clamp(x,50,W-50),y:clamp(y,60,H-50),
  dmg:Math.max(10,Math.ceil(minionDmg(mn)*(mn.level>=10?0.68:0.52))),
  range:mn.level>=10?280:235,
  rate:mn.level>=10?0.36:0.52,
  pierce:mn.level>=10,
  timer:0.15,life:mn.level>=10?26:20,
  source:"Tướng · "+mn.def.name,dead:false
 });
 fx("crafting/craft-complete",x,y-12,{scale:0.95,layer:2});
}

/* Hook khi quái chết: Tử Linh Sư gọi Lính Xương từ xác quái gần đó */
function onMonsterKilledAlliedHooks(m){
 if(!G||!m||m.isChest)return;
 const necro=G.minions&&G.minions.necromancer;
 if(necro&&necro.alive){
  const cap=necro.level>=10?14:necro.level>=5?10:6;
  const cur=G.alliedPets?G.alliedPets.filter(p=>!p.dead&&p.kind==="skeleton").length:0;
  if(cur<cap&&dist2(m.x,m.y,necro.x,necro.y)<=340*340){
   const chance=necro.level>=10?0.42:necro.level>=5?0.32:0.24;
   if(Math.random()<chance){
    spawnAlliedPet("skeleton",necro,m.x,m.y,{cap,giant:necro.level>=10&&Math.random()<0.18});
   }
  }
 }
}

function updateAlliedUnits(dt){
 if(!G)return;
 ensureAlliedPools();
 /* 1. Lính Tháp Doanh Trại (chỉ hoạt động trong tầm Tháp Doanh Trại) */
 for(let i=G.barracksSoldiers.length-1;i>=0;i--){
  const s=G.barracksSoldiers[i];
  if(s.undead){
   s.life=(s.life==null?18:s.life)-dt;
   if(s.life<=0)s.dead=true;
  }
  if(s.tower&&s.tower.hp<=0){
   G.barracksSoldiers.splice(i,1);
   continue;
  }
  if(s.dead||s.hp<=0){
   /* Cộng Hưởng Quân Đoàn Bất Tử: lính doanh trại chết có 50% hồi sinh thành lính xương (trần 6/tháp, tồn tại 18s) */
   const curUndead=G.barracksSoldiers.filter(u=>u.undead&&!u.dead&&u.tower===s.tower).length;
   if(!s.undead&&curUndead<6&&hasResonance("undead_legion")&&Math.random()<0.5){
    s.undead=true;s.dead=false;s.life=18;s.hp=Math.ceil(s.maxHp*0.95);s.shield=0;
    s.dmg=Math.ceil(s.dmg*1.25);
    fx("shadow/grave-rise",s.x,s.y,{scale:0.85,layer:2});
    continue;
   }
   G.barracksSoldiers.splice(i,1);
   continue;
  }
  const hx=s.tower?s.tower.x:s.homeX,hy=s.tower?s.tower.y:s.homeY;
  const maxR=s.tower?towerRange(s.tower):s.maxR;
  s.timer=Math.max(0,(s.timer||0)-dt);
  const tgt=gridFindNearest(s.x,s.y,maxR,m=>!m.dead&&dist2(m.x,m.y,hx,hy)<=maxR*maxR);
  if(tgt){
   const dx=tgt.x-s.x,dy=tgt.y-s.y,d=distFast(dx,dy)||1;
   s.face=dx>=0?1:-1;
   if(d>s.range){
    const nx=s.x+(dx/d)*s.speed*dt,ny=s.y+(dy/d)*s.speed*dt;
    if(distFast(nx-hx,ny-hy)<=maxR){s.x=nx;s.y=ny}
   }else if(s.timer<=0){
    s.timer=s.rate;
    const src=s.undead?"Cộng hưởng · Quân Đoàn Bất Tử":"Tháp · Tháp Doanh Trại";
    if(s.kind==="archer"){
     fireProjectile(s.x,s.y-12,tgt,{dmg:s.dmg,el:"nature",projFx:"projectiles/arrow-flight",hitFx:"impacts/hit-spark",projScale:0.65,source:src,dmgType:"physical"});
    }else{
     damageMonster(tgt,s.dmg,s.undead?"shadow":"holy",{source:src,dmgType:"physical",quietFx:true});
     /* Quái đánh trả nhẹ vào lính cận chiến (giảm theo Giáp Tháp & loại lính; không đánh trả khi choáng/đóng băng) */
     if(!tgt.dead&&!(tgt.stunT>0)&&!(tgt.freezeT>0)){
      const retMul=s.kind==="shield"?0.18:0.25;
      const armorMul=1-(s.armorReduce||0);
      const ret=Math.max(1,Math.ceil((tgt.dmg||6)*retMul*armorMul));
      if(s.shield>0){const ab=Math.min(s.shield,ret);s.shield-=ab;s.hp-=(ret-ab);}
      else s.hp-=ret;
     }
    }
   }
  }else{
   /* Không có quái trong tầm: lùi nhẹ về quanh Tháp Doanh Trại */
   const dx=hx-s.x,dy=hy-s.y,d=distFast(dx,dy);
   if(d>85){s.x+=(dx/d)*s.speed*0.75*dt;s.y+=(dy/d)*s.speed*0.75*dt;s.face=dx>=0?1:-1}
  }
 }
 /* 2. Sói Thợ Săn & Lính Xương Tử Linh Sư */
 for(let i=G.alliedPets.length-1;i>=0;i--){
  const p=G.alliedPets[i];
  p.life-=dt;
  if(p.dead||p.hp<=0||p.life<=0){G.alliedPets.splice(i,1);continue}
  p.timer=Math.max(0,(p.timer||0)-dt);
  const tgt=nearestMonster(p.x,p.y,360);
  if(tgt){
   const dx=tgt.x-p.x,dy=tgt.y-p.y,d=distFast(dx,dy)||1;
   p.face=dx>=0?1:-1;
   if(d>p.range){p.x+=(dx/d)*p.speed*dt;p.y+=(dy/d)*p.speed*dt}
   else if(p.timer<=0){
    p.timer=p.rate;
    if(p.aoe){
     const near=gridQueryRadius(tgt.x,tgt.y,62);
     for(let k=0;k<near.length;k++)damageMonster(near[k],p.dmg,p.kind==="wolf"?"nature":"shadow",{source:p.source,dmgType:p.kind==="wolf"?"physical":"magic",quietFx:k>2});
     fx(p.kind==="wolf"?"melee/dual-claw-rend":"shadow/shadow-burst",tgt.x,tgt.y-12,{scale:0.75,layer:2});
    }else{
     damageMonster(tgt,p.dmg,p.kind==="wolf"?"nature":"shadow",{source:p.source,dmgType:p.kind==="wolf"?"physical":"magic",quietFx:true});
    }
    if(!tgt.dead&&!(tgt.stunT>0)&&!(tgt.freezeT>0))
     p.hp-=Math.max(1,Math.ceil((tgt.dmg||5)*0.3));
   }
  }
 }
 /* 3. Ụ Súng Tự Động của Kỹ Sư */
 for(let i=G.alliedTurrets.length-1;i>=0;i--){
  const u=G.alliedTurrets[i];
  u.life-=dt;
  if(u.dead||u.life<=0){G.alliedTurrets.splice(i,1);continue}
  u.timer=Math.max(0,(u.timer||0)-dt);
  if(u.timer<=0){
   const tgt=nearestMonster(u.x,u.y,u.range);
   if(tgt){
    u.timer=u.rate;
    if(u.pierce){
     const ang=Math.atan2(tgt.y-u.y,tgt.x-u.x);
     const near=gridQueryRadius(tgt.x,tgt.y,70).filter(m=>m&&m!==tgt&&!m.dead);
     damageMonster(tgt,u.dmg,"lightning",{source:u.source,dmgType:"physical",quietFx:true});
     for(let k=0;k<Math.min(2,near.length);k++){
      if(near[k]!==tgt)damageMonster(near[k],Math.ceil(u.dmg*0.65),"lightning",{source:u.source,dmgType:"physical",quietFx:true});
     }
     fx("impacts/hit-spark",tgt.x,tgt.y-14,{scale:0.65,layer:2});
     u.ang=ang;u.flashT=0.12;
    }else{
     fireProjectile(u.x,u.y-14,tgt,{dmg:u.dmg,el:"lightning",speed:460,projFx:"projectiles/arrow-flight",hitFx:"impacts/hit-spark",projScale:0.6,source:u.source,dmgType:"physical"});
     u.ang=Math.atan2(tgt.y-u.y,tgt.x-u.x);u.flashT=0.12;
    }
   }else u.timer=0.15;
  }
  if(u.flashT>0)u.flashT=Math.max(0,u.flashT-dt);
 }
 /* 4. Bãi Mìn của Tháp Công Nghệ */
 for(let i=G.techMines.length-1;i>=0;i--){
  const mn=G.techMines[i];
  mn.life-=dt;
  if(mn.dead||mn.life<=0){G.techMines.splice(i,1);continue}
  const step=gridFindNearest(mn.x,mn.y,mn.trigR,m=>!m.dead&&!m.isChest);
  if(step){
   mn.dead=true;
   const victims=gridQueryRadius(mn.x,mn.y,mn.r);
   for(let k=0;k<victims.length;k++){
    const v=victims[k];if(v.dead)continue;
    const dx=v.x-mn.x,dy=v.y-mn.y,d=distFast(dx,dy)||1;
    damageMonster(v,mn.dmg,"fire",{knock:58,knockX:(dx/d)*58,knockY:(dy/d)*58,
     quietFx:k>=4&&!v.boss,source:mn.source,dmgType:"physical"});
   }
   fx("explosions/cluster-bomb",mn.x,mn.y,{scale:1.15,layer:2});
   sfx("boom");
   G.techMines.splice(i,1);
  }
 }
}

function drawAlliedUnits(c,tsec){
 if(!G)return;
 /* Vẽ Lính Doanh Trại bằng sprite Chibi thật (thu nhỏ gọn hơn Tướng chính) */
 if(G.barracksSoldiers&&G.barracksSoldiers.length){
  for(let i=0;i<G.barracksSoldiers.length;i++){
   const s=G.barracksSoldiers[i];
   if(s.dead)continue;
   const bob=Math.sin(tsec*9+i)*1.4;
   c.save();
   c.translate(s.x,s.y);
   /* Bóng + vòng chân phân biệt phe đồng minh */
   c.fillStyle="rgba(0,0,0,0.28)";c.beginPath();c.ellipse(0,2,11,4.2,0,0,Math.PI*2);c.fill();
   c.strokeStyle=s.undead?"rgba(192,132,252,0.8)":(s.buffedLv10?"rgba(253,224,71,0.85)":"rgba(74,222,128,0.72)");
   c.lineWidth=1.6;c.beginPath();c.ellipse(0,2,12,4.6,0,0,Math.PI*2);c.stroke();
   let drew=false;
   if(s.undead&&typeof IMG!=="undefined"&&IMG.pg_skeleton&&IMG.pg_skeleton.complete&&IMG.pg_skeleton.naturalWidth){
    const img=IMG.pg_skeleton,fw=56,fh=64,cols=6;
    const f=Math.floor(tsec*9+i)%cols;
    const drawH=34,drawW=drawH*(fw/fh);
    c.save();
    if(s.face<0)c.scale(-1,1);
    c.imageSmoothingEnabled=false;
    c.drawImage(img,f*fw,0,fw,fh,-drawW/2,-drawH+4+bob,drawW,drawH);
    c.restore();
    drew=true;
   }else if(typeof IMG!=="undefined"){
    const heroKey=s.kind==="shield"?"hero_shieldbearer_lv1":s.kind==="archer"?"hero_archer_lv1":"hero_swordsman_lv1";
    const img=IMG[heroKey];
    if(img&&img.complete&&img.naturalWidth){
     const fw=256,fh=256;
     const attacking=(s.timer||0)<0.22;
     const row=attacking?1:0;
     const col=Math.floor(tsec*(attacking?11:7)+i)%4;
     const drawSz=40;
     c.save();
     if(s.face<0)c.scale(-1,1);
     c.drawImage(img,col*fw,row*fh,fw,fh,-drawSz/2,-drawSz+6+bob,drawSz,drawSz);
     c.restore();
     drew=true;
    }
   }
   if(!drew){
    c.fillStyle=s.undead?"#a855f7":s.kind==="shield"?"#38bdf8":s.kind==="archer"?"#4ade80":"#f59e0b";
    c.beginPath();c.arc(0,-10+bob,8.5,0,Math.PI*2);c.fill();
   }
   /* Thanh máu + giáp ảo gọn trên đầu */
   const bw=22,frac=clamp(s.hp/Math.max(1,s.maxHp),0,1);
   c.fillStyle="rgba(0,0,0,0.75)";c.fillRect(-bw/2,-36,bw,3);
   c.fillStyle=s.undead?"#c084fc":"#4ade80";c.fillRect(-bw/2,-36,bw*frac,3);
   if(s.shield>0){
    const sf=clamp(s.shield/Math.max(1,s.maxShield||s.maxHp),0,1);
    c.fillStyle="#38bdf8";c.fillRect(-bw/2,-39,bw*sf,2);
   }
   c.restore();
  }
 }
 /* Vẽ Sói của Thợ Săn & Lính Xương Tử Linh Sư bằng sprite thật */
 if(G.alliedPets&&G.alliedPets.length){
  for(let i=0;i<G.alliedPets.length;i++){
   const p=G.alliedPets[i];
   if(p.dead)continue;
   const bob=Math.sin(tsec*10+i)*1.4;
   const isWolf=p.kind==="wolf";
   const scale=p.giant?1.35:1.0;
   c.save();c.translate(p.x,p.y);
   /* Bóng + vòng chân phân biệt đồng minh (Sói xanh ngọc, Xương tím ma) */
   c.fillStyle="rgba(0,0,0,0.28)";c.beginPath();c.ellipse(0,2,13*scale,4.8*scale,0,0,Math.PI*2);c.fill();
   c.strokeStyle=isWolf?(p.giant?"rgba(253,224,71,0.9)":"rgba(74,222,128,0.85)"):"rgba(192,132,252,0.85)";
   c.lineWidth=1.8;c.beginPath();c.ellipse(0,2,14*scale,5.2*scale,0,0,Math.PI*2);c.stroke();
   let drew=false;
   if(typeof IMG!=="undefined"){
    const img=isWolf?IMG.pg_wolf:IMG.pg_skeleton;
    if(img&&img.complete&&img.naturalWidth){
     const fw=isWolf?72:56,fh=isWolf?62:64,cols=6;
     const f=Math.floor(tsec*11+i)%cols;
     const drawH=(isWolf?36:35)*scale,drawW=drawH*(fw/fh);
     c.save();
     if((p.face||1)<0)c.scale(-1,1);
     c.imageSmoothingEnabled=false;
     c.drawImage(img,f*fw,0,fw,fh,-drawW/2,-drawH+5+bob,drawW,drawH);
     c.restore();
     drew=true;
    }
   }
   if(!drew){
    const r=p.giant?12:8.5;
    c.fillStyle=isWolf?"#84cc16":"#c084fc";
    c.beginPath();c.arc(0,-r+bob,r,0,Math.PI*2);c.fill();
   }
   c.restore();
  }
 }
 /* Vẽ Ụ Súng Tự Động của Kỹ Sư */
 if(G.alliedTurrets&&G.alliedTurrets.length){
  for(let i=0;i<G.alliedTurrets.length;i++){
   const u=G.alliedTurrets[i];
   if(u.dead)continue;
   c.save();c.translate(u.x,u.y);
   c.fillStyle="rgba(0,0,0,0.32)";c.beginPath();c.ellipse(0,3,15,6,0,0,Math.PI*2);c.fill();
   c.fillStyle="#334155";c.strokeStyle="#38bdf8";c.lineWidth=2;
   c.beginPath();c.roundRect(-12,-18,24,18,5);c.fill();c.stroke();
   c.rotate(u.ang||0);
   c.fillStyle=u.flashT>0?"#fde047":"#94a3b8";
   c.fillRect(0,-3,18,6);
   c.restore();
  }
 }
 /* Vẽ Bãi Mìn của Tháp Công Nghệ */
 if(G.techMines&&G.techMines.length){
  for(let i=0;i<G.techMines.length;i++){
   const mn=G.techMines[i];
   if(mn.dead)continue;
   const pulse=0.5+0.5*Math.sin(tsec*9+i);
   c.save();c.translate(mn.x,mn.y);
   c.fillStyle="rgba(239,68,68,"+(0.12+pulse*0.14).toFixed(2)+")";
   c.beginPath();c.arc(0,0,18,0,Math.PI*2);c.fill();
   c.fillStyle="#1e293b";c.strokeStyle="#94a3b8";c.lineWidth=1.8;
   c.beginPath();c.arc(0,0,9,0,Math.PI*2);c.fill();c.stroke();
   c.fillStyle=pulse>0.5?"#ef4444":"#38bdf8";
   c.beginPath();c.arc(0,0,3.5,0,Math.PI*2);c.fill();
   c.restore();
  }
 }
}

/* ==================== 2. HỆ CỘNG HƯỞNG ĐỘI HÌNH (MỞ TỪ MAP 3 — 13 CỘNG HƯỞNG) ==================== */
const RESONANCE_DEFS=[
 {id:"predator_hunt",name:"Săn Mồi",icon:"🏹",towers:["archer"],heroes:["hunter","archer"],cd:5.5,
  chips:[{k:"h",id:"hunter",n:"Thợ Săn"},{k:"t",id:"archer",n:"Tháp Cung"},{k:"h",id:"archer",n:"Cung Thủ"}],
  tags:[{c:"dmg",t:"🏹 2 Siêu Tên"},{c:"cc",t:"💨 Đẩy lùi rìa"}],
  recipeVi:"Thợ Săn + Tháp Cung + Cung Thủ",
  descVi:"2 Siêu Tên · Đẩy lùi rìa"},
 {id:"venom_storm",name:"Bão Độc",icon:"☠️",towers:["wind","venom"],heroes:["alchemist"],cd:6.5,
  chips:[{k:"t",id:"wind",n:"Tháp Gió"},{k:"t",id:"venom",n:"Tháp Độc"},{k:"h",id:"alchemist",n:"Giả Kim"}],
  tags:[{c:"cc",t:"🌪️ Hút gom quái"},{c:"dmg",t:"☠️ Độc xuyên giáp"}],
  recipeVi:"Tháp Gió + Tháp Độc + Giả Kim",
  descVi:"Hút gom quái · Độc xuyên giáp"},
 {id:"fire_cyclone",name:"Lốc Lửa",icon:"🔥",towers:["wind","flame"],heroes:["pyromancer"],cd:6.5,
  chips:[{k:"t",id:"wind",n:"Tháp Gió"},{k:"t",id:"flame",n:"Tháp Lửa"},{k:"h",id:"pyromancer",n:"PS Lửa"}],
  tags:[{c:"cc",t:"🌪️ Đẩy lùi quái"},{c:"dmg",t:"🔥 Vệt lửa thiêu đốt"}],
  recipeVi:"Tháp Gió + Tháp Lửa + PS Lửa",
  descVi:"Đẩy lùi · Vệt lửa thiêu đốt"},
 {id:"electro_storm",name:"Bão Điện",icon:"⚡",towers:["wind","tesla"],heroes:["cryomancer"],cd:5.5,
  chips:[{k:"t",id:"wind",n:"Tháp Gió"},{k:"t",id:"tesla",n:"Tháp Sét"},{k:"h",id:"cryomancer",n:"PS Băng"}],
  tags:[{c:"dmg",t:"⚡ Sét nhảy 14 mục tiêu"},{c:"cc",t:"❄️ Ưu tiên quái chậm"}],
  recipeVi:"Tháp Gió + Tháp Sét + PS Băng",
  descVi:"Sét nhảy 14 mục tiêu · Nổ điện"},
 {id:"acid_rain",name:"Mưa Axit",icon:"🧪",towers:["venom","spear"],heroes:["alchemist"],cd:6.0,
  chips:[{k:"t",id:"venom",n:"Tháp Độc"},{k:"h",id:"alchemist",n:"Giả Kim"},{k:"t",id:"spear",n:"Tháp Thương"}],
  tags:[{c:"dmg",t:"🧪 3 Vệt xuyên hàng"},{c:"deb",t:"🛡 -35% Giáp"}],
  recipeVi:"Tháp Độc + Giả Kim + Tháp Thương",
  descVi:"3 Vệt xuyên hàng · -35% Giáp"},
 {id:"ice_hell",name:"Địa Ngục Băng",icon:"❄️",towers:["frost","quake"],heroes:["golem"],cd:6.5,
  chips:[{k:"t",id:"frost",n:"Tháp Băng"},{k:"t",id:"quake",n:"Địa Chấn"},{k:"h",id:"golem",n:"Golem"}],
  tags:[{c:"dmg",t:"❄️ Nổ mảnh băng AoE"},{c:"cc",t:"🧊 Kích trên quái chậm"}],
  recipeVi:"Tháp Băng + Địa Chấn + Golem",
  descVi:"Nổ mảnh băng AoE"},
 {id:"undead_legion",name:"Quân Đoàn Bất Tử",icon:"💀",towers:["barracks"],heroes:["necromancer"],cd:0,
  chips:[{k:"t",id:"barracks",n:"Doanh Trại"},{k:"h",id:"necromancer",n:"Tử Linh Sư"}],
  tags:[{c:"buf",t:"💀 50% Hồi sinh Xương"},{c:"buf",t:"⚔️ Lính mạnh hơn"}],
  recipeVi:"Doanh Trại + Tử Linh Sư",
  descVi:"50% Hồi sinh thành Lính Xương"},
 {id:"field_hospital",name:"Y Viện Dã Chiến",icon:"🏥",towers:["barracks","heal"],heroes:["priest"],cd:5.0,
  chips:[{k:"t",id:"barracks",n:"Doanh Trại"},{k:"h",id:"priest",n:"Mục Sư"},{k:"t",id:"heal",n:"Hồi Phục"}],
  tags:[{c:"buf",t:"💚 Hồi đầy HP + Giáp ảo"},{c:"buf",t:"⏱ -35% Hồi gọi lính"}],
  recipeVi:"Doanh Trại + Mục Sư + Hồi Phục",
  descVi:"Hồi đầy HP + Giáp ảo · -35% Hồi"},
 {id:"folk_band",name:"Ban Nhạc Dân Dã",icon:"🎵",towers:[],heroes:["bard"],extraCommonHeroes:2,cd:6.0,
  chips:[{k:"h",id:"bard",n:"Thi Sĩ"},{k:"c",id:"common2",n:"+2 Tướng Thường"}],
  tags:[{c:"cc",t:"💫 Choáng AoE"},{c:"buf",t:"⚡ +40% Tốc đánh Tướng (3.5s)"}],
  recipeVi:"Thi Sĩ + 2 Tướng Thường",
  descVi:"Choáng AoE · +40% Tốc đánh"},
 {id:"alchemy_guild",name:"Hội Giả Kim",icon:"⚗️",towers:["venom","flame"],heroes:["alchemist"],cd:6.0,
  chips:[{k:"h",id:"alchemist",n:"Giả Kim"},{k:"t",id:"venom",n:"Tháp Độc"},{k:"t",id:"flame",n:"Tháp Lửa"}],
  tags:[{c:"dmg",t:"⚗️ 6 Bình Độc-Hỏa"},{c:"dmg",t:"💥 Nổ chuỗi chồng lớp"}],
  recipeVi:"Giả Kim + Tháp Độc + Tháp Lửa",
  descVi:"6 Bình Độc-Hỏa · Nổ chuỗi"},
 {id:"cavalry_charge",name:"Kỵ Binh Xung Phong",icon:"🐎",towers:["barracks","wind"],heroes:["knight"],cd:6.5,
  chips:[{k:"h",id:"knight",n:"Kỵ Sĩ"},{k:"t",id:"barracks",n:"Doanh Trại"},{k:"t",id:"wind",n:"Tháp Gió"}],
  tags:[{c:"dmg",t:"🐎 Càn quét làn đường"},{c:"cc",t:"💨 Hất văng quái"}],
  recipeVi:"Kỵ Sĩ + Doanh Trại + Tháp Gió",
  descVi:"Càn quét làn đường · Hất văng"},
 {id:"fantasy_mages",name:"Pháp Sư Fantasy",icon:"🐉",towers:[],heroes:["dragon","pyromancer","cryomancer"],cd:7.0,
  chips:[{k:"h",id:"dragon",n:"Rồng Con"},{k:"h",id:"pyromancer",n:"PS Lửa"},{k:"h",id:"cryomancer",n:"PS Băng"}],
  tags:[{c:"dmg",t:"☄️ 5 Thiên Thạch"},{c:"cc",t:"❄️🔥 Đóng băng + Nổ lửa"}],
  recipeVi:"Rồng Con + PS Lửa + PS Băng",
  descVi:"5 Thiên Thạch Băng-Hỏa"},
 {id:"technology",name:"Công Nghệ",icon:"⚙️",towers:["cannon","tech"],heroes:["engineer"],cd:6.5,
  chips:[{k:"t",id:"cannon",n:"Tháp Pháo"},{k:"h",id:"engineer",n:"Kỹ Sư"},{k:"t",id:"tech",n:"Tháp Kỹ Thuật"}],
  tags:[{c:"dmg",t:"💣 6 Bom Không Kích"},{c:"cc",t:"💫 Choáng + Mìn phụ"}],
  recipeVi:"Tháp Pháo + Kỹ Sư + Tháp Kỹ Thuật",
  descVi:"6 Bom Không Kích · Choáng + Mìn"}
];

function isResonanceUnlocked(){
 if(!G)return false;
 if(typeof isFrostRun==="function"&&isFrostRun())return true;
 if(G.worldStageId)return G.worldStageId.indexOf("3-")===0||(G.mapNum||1)>=3;
 return (G.mapNum||1)>=3;
}

function hasResonance(id){
 return !!(G&&G.resonances&&G.resonances[id]);
}

function resonanceStatMul(kind,unitId){
 if(!G||!G.resBoosted)return 1;
 return G.resBoosted.has(kind+":"+unitId)?1.15:1;
}

function checkResonanceCondition(def){
 if(!G||def.comingSoon)return false;
 let total=0,lv10Count=0;
 const isTowerEvo=t=>typeof isEvolvedTower==="function"?isEvolvedTower(t):(t.level||1)>=10;
 const isHeroEvo=m=>typeof isEvolvedMinion==="function"?isEvolvedMinion(m):(m.level||1)>=10;
 for(let i=0;i<def.towers.length;i++){
  const t=G.towers&&G.towers[def.towers[i]];
  if(!t||t.hp<=0)return false;
  total++;
  if(isTowerEvo(t))lv10Count++;
 }
 for(let i=0;i<def.heroes.length;i++){
  const m=G.minions&&G.minions[def.heroes[i]];
  if(!m||!m.alive)return false;
  total++;
  if(isHeroEvo(m))lv10Count++;
 }
 if(def.extraCommonHeroes){
  const commons=Object.values(G.minions||{}).filter(m=>m&&m.alive&&m.def&&m.def.tier==="common"&&!def.heroes.includes(m.def.id));
  if(commons.length<def.extraCommonHeroes)return false;
  total+=def.extraCommonHeroes;
  const lv10Commons=commons.filter(m=>isHeroEvo(m)).length;
  lv10Count+=Math.min(def.extraCommonHeroes,lv10Commons);
 }
 /* Chỉ kích hoạt khi đủ thành viên trên sân VÀ có ít nhất 2/3 đơn vị đạt mốc Tiến Hoá */
 const needLv10=Math.ceil((total*2)/3);
 return total>0&&lv10Count>=needLv10;
}

function refreshResonances(){
 if(!G)return;
 const unlocked=isResonanceUnlocked();
 const btn=$("btnResonanceHud");
 if(btn)btn.classList.toggle("hidden",!unlocked);
 if(!unlocked){
  G.resonances={};G.resBoosted=new Set();
  return;
 }
 const prev=G.resonances||{};
 const next={};
 const boosted=new Set();
 if(!save.discoveredResonances)save.discoveredResonances={};
 let newlyActivated=[];
 RESONANCE_DEFS.forEach(def=>{
  if(checkResonanceCondition(def)){
   next[def.id]=true;
   def.towers.forEach(id=>boosted.add("tower:"+id));
   def.heroes.forEach(id=>boosted.add("hero:"+id));
   if(def.extraCommonHeroes){
    const commons=Object.values(G.minions||{}).filter(m=>m&&m.alive&&m.def&&m.def.tier==="common"&&!def.heroes.includes(m.def.id))
     .sort((a,b)=>(b.level||1)-(a.level||1)).slice(0,def.extraCommonHeroes);
    commons.forEach(m=>boosted.add("hero:"+m.def.id));
   }
   if(!prev[def.id]){
    newlyActivated.push(def);
    if(!save.discoveredResonances[def.id]){
     save.discoveredResonances[def.id]=true;
     if(typeof persist==="function")persist();
    }
   }
  }
 });
 const prevBoosted=G.resBoosted||new Set();
 G.resonances=next;
 G.activeResonances=next;
 G.resBoosted=boosted;
 let boostChanged=prevBoosted.size!==boosted.size;
 if(!boostChanged){for(const k of boosted){if(!prevBoosted.has(k)){boostChanged=true;break}}}
 if(boostChanged){
  if(typeof refreshTowerHp==="function")refreshTowerHp();
  if(typeof refreshMinionHp==="function")refreshMinionHp();
 }
 newlyActivated.forEach(def=>{
  if(typeof banner==="function")banner("✨ CỘNG HƯỞNG KÍCH HOẠT: "+def.icon+" "+def.name+" (+15% chỉ số)!");
  fx("holy/radiant-burst",CX,CY-20,{scale:2.2,layer:3});
  sfx("level");
  if(typeof logEvent==="function")logEvent("resonance_active",{detail:"Kích hoạt Cộng Hưởng "+def.name});
 });
 const activeCount=Object.keys(next).length;
 if(activeCount>=2&&typeof addPlayerStat==="function")addPlayerStat("evtResonance2",1);
 if(btn)btn.textContent="✨ Cộng Hưởng ("+activeCount+")";
 renderResonanceModalList();
}

function renderResonanceModalList(){
 const list=$("resList");
 if(!list)return;
 const disc=(save&&save.discoveredResonances)||{};
 const isTowerEvo=t=>typeof isEvolvedTower==="function"?isEvolvedTower(t):(t.level||1)>=10;
 const isHeroEvo=m=>typeof isEvolvedMinion==="function"?isEvolvedMinion(m):(m.level||1)>=10;
 list.innerHTML=RESONANCE_DEFS.map(def=>{
  const isAct=hasResonance(def.id);
  const isDisc=!!disc[def.id]||isAct;
  const cls=isAct?"res-item active":isDisc?"res-item discovered":"res-item locked";
  const badge=isAct?'<span class="res-st on">● BẬT +15%</span>':isDisc?'<span class="res-st">✓ Đã mở</span>':'<span class="res-st lk">🔒</span>';
  const cdBadge=def.cd>0?'<span class="res-cd">⏱ '+def.cd+'s</span>':'<span class="res-cd">∞ Nội tại</span>';
  let chipsHtml="";
  if(isDisc){
   chipsHtml=(def.chips||[]).map(ch=>{
    let st="";
    if(G&&ch.k==="t"){
     const t=G.towers&&G.towers[ch.id];
     if(t&&t.hp>0)st=isTowerEvo(t)?" evo":" own";
    }else if(G&&ch.k==="h"){
     const m=G.minions&&G.minions[ch.id];
     if(m)st=isHeroEvo(m)?" evo":" own";
    }else if(G&&ch.k==="c"){
     const cs=Object.values(G.minions||{}).filter(m=>m&&m.def&&m.def.tier==="common"&&!(def.heroes||[]).includes(m.def.id));
     if(cs.length>=(def.extraCommonHeroes||2))st=cs.filter(m=>isHeroEvo(m)).length>=(def.extraCommonHeroes||2)?" evo":" own";
    }
    const pre=ch.k==="t"?"🗼":ch.k==="h"?"⚔️":"⭐";
    return '<span class="res-chip'+st+'">'+pre+' '+escHTML(ch.n)+(st===" evo"?" ★":"")+'</span>';
   }).join("");
  }else{
   const cnt=(def.chips||[]).length||3;
   chipsHtml=Array.from({length:cnt},()=>'<span class="res-chip unk">?</span>').join("");
  }
  const tagsHtml=isDisc
   ?(def.tags||[]).map(tg=>'<span class="res-tag '+tg.c+'">'+tg.t+'</span>').join("")
   :'<span class="res-tag lk">🔒 Tự mở khi đủ đội hình Lv10</span>';
  return '<div class="'+cls+'">'
   +'<div class="res-head"><b class="res-name"><span class="res-ic">'+def.icon+'</span>'+escHTML(def.name)+'</b><div class="res-meta">'+(isDisc?cdBadge:"")+badge+'</div></div>'
   +'<div class="res-chips">'+chipsHtml+'</div>'
   +'<div class="res-tags">'+tagsHtml+'</div>'
   +'</div>';
 }).join("");
}

function resonancePowerBase(){
 const lv=(G&&G.level)||1;
 const w=(G&&G.wave)||1;
 return Math.max(120,Math.round((140+lv*42+w*36)*((G&&G.towerDmgPercent||100)/100)));
}

function triggerResonanceEffect(def){
 ensureAlliedPools();
 const mons=(G.monsters||[]).filter(m=>!m.dead&&!m.isChest);
 if(!mons.length&&def.id!=="field_hospital"&&def.id!=="folk_band")return;
 const pow=resonancePowerBase();
 const src="Cộng hưởng · "+def.name;

 if(def.id==="predator_hunt"){
  /* Săn Mồi: bắn 2 Siêu Tên vào ngẫu nhiên 2 trong 5 quái nhiều máu nhất, ưu tiên gần Lâu Đài */
  const top5=mons.slice().sort((a,b)=>(b.hp-a.hp)||dist2(a.x,a.y,CX,CY)-dist2(b.x,b.y,CX,CY)).slice(0,5);
  top5.sort((a,b)=>dist2(a.x,a.y,CX,CY)-dist2(b.x,b.y,CX,CY));
  for(let k=0;k<Math.min(2,top5.length);k++){
   const t=top5[k];
   const ang=Math.atan2(t.y-CY,t.x-CX);
   G.resFx.push({kind:"superArrow",x:CX,y:CY,vx:Math.cos(ang)*820,vy:Math.sin(ang)*820,ang,
    dmg:Math.ceil(pow*2.4),life:1.4,hit:new Set(),src});
  }
  sfx("arrow");
 }else if(def.id==="venom_storm"){
  const pickM=mons[irand(0,mons.length-1)];
  const a=Math.atan2(pickM.y-CY,pickM.x-CX);
  G.resFx.push({kind:"venomStorm",x:pickM.x,y:pickM.y,vx:Math.cos(a)*48,vy:Math.sin(a)*48,
   r:128,dmg:Math.ceil(pow*0.85),tickT:0,life:4.2,src});
  fx("nature/poison-cloud",pickM.x,pickM.y,{scale:1.9,layer:2});
 }else if(def.id==="fire_cyclone"){
  const pickM=mons[irand(0,mons.length-1)];
  const a=Math.atan2(pickM.y-CY,pickM.x-CX);
  G.resFx.push({kind:"fireCyclone",x:pickM.x,y:pickM.y,vx:Math.cos(a)*115,vy:Math.sin(a)*115,
   r:115,dmg:Math.ceil(pow*1.0),tickT:0,life:3.6,src});
  fx("fire/fire-tornado",pickM.x,pickM.y,{scale:1.8,layer:3});
 }else if(def.id==="electro_storm"){
  const chilled=mons.filter(m=>(m.slowT||0)>0||(m.freezeT||0)>0);
  const pool=chilled.length?chilled:mons;
  const maxChain=Math.min(14,pool.length);
  for(let i=0;i<maxChain;i++){
   const m=pool[i];
   damageMonster(m,Math.ceil(pow*1.65),"lightning",{stun:0.4,source:src,dmgType:"magic",quietFx:i>5});
   if(i<6)fx("lightning/chain-lightning",m.x,m.y-18,{scale:1.15,layer:3});
  }
  if(pool[0])fx("lightning/storm-field",pool[0].x,pool[0].y,{scale:1.8,layer:2});
  sfx("zap");
 }else if(def.id==="acid_rain"){
  const sorted=mons.slice().sort((a,b)=>dist2(a.x,a.y,CX,CY)-dist2(b.x,b.y,CX,CY));
  for(let k=0;k<3;k++){
   const tgt=sorted[k%sorted.length];
   const ang=Math.atan2(tgt.y-CY,tgt.x-CX)+(k-1)*0.22;
   G.resFx.push({kind:"acidLane",x:CX,y:CY,vx:Math.cos(ang)*620,vy:Math.sin(ang)*620,ang,
    dmg:Math.ceil(pow*1.85),life:1.3,hit:new Set(),src});
  }
 }else if(def.id==="ice_hell"){
  const chilled=mons.filter(m=>(m.slowT||0)>0||(m.freezeT||0)>0);
  const targets=(chilled.length?chilled:mons).slice(0,18);
  targets.forEach((m,idx)=>{
   const near=gridQueryRadius(m.x,m.y,88);
   near.forEach((o,j)=>damageMonster(o,Math.ceil(pow*0.95),"ice",{slow:0.55,slowDur:2,source:src,dmgType:"magic",quietFx:idx>4||j>2}));
   if(idx<6)fx("ice/ice-shatter",m.x,m.y-12,{scale:1.35,layer:3});
  });
  fx("impacts/ground-slam",CX,CY,{scale:2.0,layer:2});
  sfx("freeze");
 }else if(def.id==="field_hospital"){
  supportHealBarracksSoldiers(1.0,0.65);
  fx("holy/healing-circle",CX,CY,{scale:2.0,layer:1});
  sfx("heal");
 }else if(def.id==="folk_band"){
  Object.values(G.minions||{}).forEach(mn=>{
   if(mn&&mn.alive){mn.hasteT=Math.max(mn.hasteT||0,3.5);fx("status/haste",mn.x,mn.y-30,{scale:0.85,layer:2});}
  });
  const near=gridQueryRadius(CX,CY,290);
  near.forEach((m,i)=>damageMonster(m,Math.ceil(pow*0.9),"wind",{stun:1.1,source:src,dmgType:"magic",quietFx:i>5}));
  fx("holy/sacred-bell-ring",CX,CY-24,{scale:2.0,layer:3});
  fx("wind/sonic-boom",CX,CY,{scale:2.2,layer:2});
 }else if(def.id==="alchemy_guild"){
  for(let k=0;k<6;k++){
   const pickM=mons[irand(0,mons.length-1)];
   const near=gridQueryRadius(pickM.x,pickM.y,95);
   near.forEach((o,j)=>damageMonster(o,Math.ceil(pow*1.25),"fire",{burn:2.5,poison:4,source:src,dmgType:"magic",quietFx:k>2||j>2}));
   if(k<4){
    fx("explosions/toxic-explosion",pickM.x,pickM.y,{scale:1.25,layer:3});
    fx("explosions/fire-nova",pickM.x,pickM.y,{scale:1.15,layer:2});
   }
  }
  sfx("boom");
 }else if(def.id==="cavalry_charge"){
  const pickM=mons.slice().sort((a,b)=>dist2(a.x,a.y,CX,CY)-dist2(b.x,b.y,CX,CY))[0];
  const ang=Math.atan2(pickM.y-CY,pickM.x-CX);
  G.resFx.push({kind:"cavalry",x:CX,y:CY,vx:Math.cos(ang)*520,vy:Math.sin(ang)*520,ang,
   dmg:Math.ceil(pow*2.1),life:1.5,hit:new Set(),src});
  fx("wind/wind-slash-wave",CX,CY,{scale:1.9,layer:3});
 }else if(def.id==="fantasy_mages"){
  for(let k=0;k<5;k++){
   const pickM=mons[irand(0,mons.length-1)];
   const near=gridQueryRadius(pickM.x,pickM.y,105);
   near.forEach((o,j)=>damageMonster(o,Math.ceil(pow*1.65),"fire",{burn:2.5,freeze:0.35,slow:0.55,slowDur:2.5,source:src,dmgType:"magic",quietFx:k>2||j>2}));
   fx("fire/meteor-strike",pickM.x,pickM.y,{scale:1.4,layer:3});
   if(k<3)fx("explosions/frost-explosion",pickM.x,pickM.y,{scale:1.3,layer:2});
  }
  sfx("boom");
 }else if(def.id==="technology"){
  /* Công Nghệ: Oanh Tạc Không Kích — 6 Bom Chùm Hạng Nặng rải dọc cụm quái đông nhất + để lại 2 mìn phụ */
  for(let k=0;k<6;k++){
   const pickM=mons[irand(0,mons.length-1)];
   const near=gridQueryRadius(pickM.x,pickM.y,118);
   near.forEach((o,j)=>damageMonster(o,Math.ceil(pow*1.75),"fire",{stun:0.6,source:src,dmgType:"mixed",quietFx:k>2||j>2}));
   if(k<4){
    fx("explosions/big-explosion",pickM.x,pickM.y,{scale:1.45,layer:3});
    fx("explosions/shrapnel-blast",pickM.x,pickM.y,{scale:1.2,layer:2});
   }
  }
  const techT=G.towers&&G.towers.tech;
  if(techT)for(let m=0;m<2;m++)spawnTechMine(techT,Math.ceil(pow*1.3),true);
  sfx("boom");
 }
}

function updateResonances(dt){
 if(!G||!isResonanceUnlocked())return;
 ensureAlliedPools();
 if(!G.resTimers)G.resTimers={};
 RESONANCE_DEFS.forEach(def=>{
  if(!def.cd||!hasResonance(def.id))return;
  G.resTimers[def.id]=(G.resTimers[def.id]==null?1.5:G.resTimers[def.id])-dt;
  if(G.resTimers[def.id]<=0){
   const cdMul=(G&&G.relicResonanceCdMul>0)?G.relicResonanceCdMul:1;
   G.resTimers[def.id]=Math.max(1.5,def.cd*cdMul);
   triggerResonanceEffect(def);
  }
 });
 /* Cập nhật hiệu ứng Cộng Hưởng đang chạy trên sân */
 for(let i=G.resFx.length-1;i>=0;i--){
  const e=G.resFx[i];
  e.life-=dt;
  if(e.life<=0){G.resFx.splice(i,1);continue}
  e.x+=e.vx*dt;e.y+=e.vy*dt;
  if(e.kind==="superArrow"||e.kind==="acidLane"||e.kind==="cavalry"){
   const rad=e.kind==="cavalry"?92:68;
   const near=gridQueryRadius(e.x,e.y,rad);
   const dl=distFast(e.vx,e.vy)||1;
   const ux=e.vx/dl,uy=e.vy/dl;
   const px=-uy,py=ux;
   for(let k=0;k<near.length;k++){
    const m=near[k];
    if(m.dead||e.hit.has(m))continue;
    e.hit.add(m);
    if(e.kind==="superArrow"){
     const side=((m.x-e.x)*px+(m.y-e.y)*py)>=0?1:-1;
     damageMonster(m,e.dmg,"nature",{knock:155,knockX:ux*130+px*side*65,knockY:uy*130+py*side*65,source:e.src,dmgType:"physical",quietFx:k>3});
    }else if(e.kind==="acidLane"){
     if(m.armor>0)m.armor=Math.max(0,m.armor-Math.ceil((m.maxArmor||m.armor)*0.35));
     damageMonster(m,e.dmg,"nature",{poison:5,source:e.src,dmgType:"magic",quietFx:k>3});
    }else{
     damageMonster(m,e.dmg,"wind",{knock:120,knockX:ux*110,knockY:uy*110,stun:0.7,source:e.src,dmgType:"physical",quietFx:k>3});
    }
   }
  }else if(e.kind==="venomStorm"||e.kind==="fireCyclone"){
   e.tickT-=dt;
   if(e.tickT<=0){
    e.tickT=0.35;
    const near=gridQueryRadius(e.x,e.y,e.r);
    for(let k=0;k<near.length;k++){
     const m=near[k];if(m.dead)continue;
     if(e.kind==="venomStorm"){
      const dx=e.x-m.x,dy=e.y-m.y,d=distFast(dx,dy)||1;
      if(!m.boss){m.x+=(dx/d)*22;m.y+=(dy/d)*22;}
      damageMonster(m,e.dmg,"nature",{poison:5,source:e.src,dmgType:"magic",quietFx:k>3});
     }else{
      const dx=m.x-CX,dy=m.y-CY,d=distFast(dx,dy)||1;
      damageMonster(m,e.dmg,"fire",{burn:3,knock:42,knockX:(dx/d)*42,knockY:(dy/d)*42,source:e.src,dmgType:"magic",quietFx:k>3});
     }
    }
   }
  }
 }
}

function drawResonanceFx(c,tsec){
 if(!G||!G.resFx||!G.resFx.length)return;
 for(let i=0;i<G.resFx.length;i++){
  const e=G.resFx[i];
  c.save();
  if(e.kind==="superArrow"){
   c.translate(e.x,e.y);c.rotate(e.ang);
   c.strokeStyle="rgba(163,230,53,0.9)";c.lineWidth=7;
   c.beginPath();c.moveTo(-55,0);c.lineTo(32,0);c.stroke();
   c.fillStyle="#ffffff";
   c.beginPath();c.moveTo(42,0);c.lineTo(14,-11);c.lineTo(20,0);c.lineTo(14,11);c.closePath();c.fill();
  }else if(e.kind==="acidLane"){
   c.translate(e.x,e.y);c.rotate(e.ang);
   c.strokeStyle="rgba(74,222,128,0.85)";c.lineWidth=14;
   c.beginPath();c.moveTo(-48,0);c.lineTo(34,0);c.stroke();
   c.strokeStyle="#d9f99d";c.lineWidth=4;
   c.beginPath();c.moveTo(-40,0);c.lineTo(32,0);c.stroke();
  }else if(e.kind==="cavalry"){
   c.translate(e.x,e.y);c.rotate(e.ang);
   c.fillStyle="rgba(125,211,252,0.45)";
   c.beginPath();c.ellipse(0,0,48,34,0,0,Math.PI*2);c.fill();
   c.strokeStyle="#e0f2fe";c.lineWidth=3.5;c.stroke();
  }else if(e.kind==="venomStorm"||e.kind==="fireCyclone"){
   const col=e.kind==="venomStorm"?"rgba(74,222,128,0.34)":"rgba(251,146,60,0.38)";
   const st=e.kind==="venomStorm"?"#4ade80":"#fb923c";
   c.fillStyle=col;c.beginPath();c.arc(e.x,e.y,e.r*(0.88+Math.sin(tsec*8)*0.08),0,Math.PI*2);c.fill();
   c.strokeStyle=st;c.lineWidth=3;c.setLineDash([12,8]);c.lineDashOffset=-tsec*60;
   c.stroke();c.setLineDash([]);
  }
  c.restore();
 }
}
