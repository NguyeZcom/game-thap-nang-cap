/* units/towers.js: tháp phụ: vòng đời, máu, tấn công, biến hình cấp 10,
   cung lâu đài, khiên lâu đài tự hồi */
"use strict";
/* ----- NÂNG CẤP THÁP PHỤ: cùng chuỗi với Tướng, biến hình cấp 10 -----
   Cộng trên CHỈ SỐ GỐC: cấp 2-9 cộng 50/60/70/80/90/100/110/120%
   (tổng +50/+110/+180/+260/+350/+450/+560/+680%), cấp 10 bù đủ
   tổng cộng +1000% trên gốc rồi x2 biến hình (gấp 22 lần gốc),
   hình thái riêng to hơn, hào quang màu tháp, buff độc quyền
   từng loại (def.evo trong units-data). Thẻ cộng nhiều cấp từ
   rương cao tính vào mốc này, đạt cấp 10 biến hình ngay.
   Áp dụng cho sát thương, máu và hồi máu của tháp. */
const TOWER_MAX_LEVEL=10;
function towerEvoThreshold(def){
 const early=(typeof relicLevel==="function")?relicLevel("relic_tower_evo"):0;
 const tier=(def&&def.tier)||"common";
 const hit=(tier==="common"&&early>=1)||(tier==="rare"&&early>=2)||(tier==="epic"&&early>=3);
 return hit?8:9;
}
function towerMaxLevel(def){return 1+towerEvoThreshold(def)}
function towerAddedPercentTotal(level,def){
 const maxLv=towerMaxLevel(def);
 const ups=Math.max(0,Math.min(maxLv,Math.floor(level||1))-1);
 if(ups>=towerEvoThreshold(def))return 1000;
 let total=0;
 for(let k=1;k<=ups;k++)total+=40+10*k;
 return total;
}
function towerChainPercent(level,def){
 let v=100+towerAddedPercentTotal(level,def);
 if((level||1)>=towerMaxLevel(def))v=percentOfInt(v,200); /* biến hình x2 */
 return v;
}
const isEvolvedTower=t=>!!t&&(t.level||1)>=towerMaxLevel(t.def);
/* Tháp Ánh Sáng: càng lên cấp chiếu càng nhiều mục tiêu (Lv1: 3 -> Lv10: 20) */
const LIGHT_BEAM_TARGETS=[3,4,6,8,10,12,14,16,18,20];
function lightBeamTargets(level){
 const idx=clamp(Math.floor(level||1),1,LIGHT_BEAM_TARGETS.length)-1;
 return LIGHT_BEAM_TARGETS[idx];
}
const LIGHT_BEAM_FALL=[100,75,58,45,36];
function lightBeamFalloff(index){
 if(index<LIGHT_BEAM_FALL.length)return LIGHT_BEAM_FALL[index];
 return Math.max(20,Math.round(36*Math.pow(0.92,index-4)));
}
function towerDamageFor(def,level,percent){
 if(!def.dmg)return 0;
 const v=percentOfInt(def.dmg,towerChainPercent(level));
 /* sát thương tháp theo phân cấp: nút 202 + nút sát thương
    Thường/Hiếm/Sử thi (205/208/211) + thẻ trong trận */
 const pct=percent==null
  ?(typeof towerDmgPctFor==="function"
   ?towerDmgPctFor(def):G.towerDmgPercent):percent;
 return percentOfInt(v,pct);
}
function towerDmg(t){
 const base=towerDamageFor(t.def,t.level);
 let mul=(typeof desertTowerDmgMul==="function"?desertTowerDmgMul(t.def):1)*
  (typeof frostTowerDmgMul==="function"?frostTowerDmgMul(t.def):1)*
  (typeof resonanceStatMul==="function"?resonanceStatMul("tower",t.def.id):1);
 if(G&&G.ttFrenzyT>0)mul*=1.20;
 return mul===1?base:Math.max(1,Math.round(base*mul));
}
function towerRangeFor(def,level){
 /* phạm vi rộng ra mỗi cấp để tháp không phế so với Tướng;
    Địa Chấn/Hố Đen Sử thi mở rộng nhanh hơn.
    0.2.35 (Ngài chốt): tầm đánh các tháp tăng 50% mặc định,
    nhân 1,5 vào toàn bộ tầm ở mọi cấp. Tầm tính bằng đơn vị
    thế giới cố định, không phụ thuộc VIEW nên chỉnh tầm nhìn
    Gần/Cân bằng/Xa không làm khác biệt thông số tầm đánh. */
 const per=def.id==="quake"?16:def.tier==="epic"?12:10;
 const rangeMul=(100+(typeof treeFx==="function"?(treeFx().towerRangePct||0):0))/100;
 return Math.ceil((def.range+per*Math.max(0,(level||1)-1)+
  ((level||1)>=towerMaxLevel(def)?50:0))*1.5*rangeMul);
}
function towerRange(t){
 const mul=(typeof desertTowerRangeMul==="function"?desertTowerRangeMul(t.def):1)*
  (typeof resonanceStatMul==="function"?resonanceStatMul("tower",t.def.id):1);
 return Math.ceil(towerRangeFor(t.def,t.level)*mul);
}
/* lượng hồi máu nguyên theo cấp: cùng chuỗi biến hình, nhân 2
   toàn bộ yếu tố hồi phục + Cộng Hưởng */
function healAmountFor(base,level,towerId){
 const resMul=(towerId&&typeof resonanceStatMul==="function")?resonanceStatMul("tower",towerId):1;
 return Math.round(percentOfInt(base,towerChainPercent(level))*2*resMul);
}

/* ----- TÍNH NĂNG ẨN LV5 / BIẾN HÌNH LV10 (0.1.22) -----
   Chỉ kích hoạt và chỉ hiển thị mô tả khi tháp đạt Lv5.
   Animation đơn giản: sóng/vòng/tia vẽ canvas nhẹ, ít hạt. */
function towerHiddenCd(t){
 const lv=t.level;
 switch(t.def.id){
  case "frost":return 18-Math.max(0,Math.floor((lv-5)*0.8)); /* 18s -> 14s Lv10 */
  case "tesla":return 10;
  case "quake":return 15;
  case "light":return lv>=10?18:22;
  case "heal":return 15;
  default:return 0;
 }
}
function grantShield(obj,amount,cap){
 if(!obj||amount<=0)return;
 obj.shield=Math.min(cap,(obj.shield||0)+amount);
}
function updateTowerHidden(t,dt){
 const lv=t.level,def=t.def;
 /* v0.3.1: xóa trừ trùng t.invulnT (đã trừ 1 lần duy nhất tại updateTowers) */
 if(lv<5)return;
 const dmg=towerDmg(t),range=towerRange(t);
 const src="Tháp · "+def.name;
 /* vòng lửa biên tròn ruột rỗng: duy trì zone quanh tháp,
    Lv10 thêm 1 tháp ngẫu nhiên cũng có vòng lửa */
 if(def.id==="flame"){
  const ringR=112+13*(lv-5);
  const mkRing=(host,scale)=>{
   let z=G.zones.find(z=>z.kind==="flameRing"&&z.host===host);
   if(!z){z={kind:"flameRing",host:host,x:host.x,y:host.y,fxT:0,
     el:"fire",source:src,dmgType:"magic"};G.zones.push(z)}
   z.x=host.x;z.y=host.y;z.r=ringR;z.dps=dmg*0.55*scale;
   z.until=G.time+0.35;
  };
  mkRing(t,1);
  if(lv>=10){
   if(!t.ringPartner||!G.towers[t.ringPartner.def.id]||t.ringPartner===t){
    const others=Object.values(G.towers).filter(o=>o!==t);
    t.ringPartner=others.length?pick(others):null;
   }
   if(t.ringPartner)mkRing(t.ringPartner,0.8);
  }
  return;
 }
 /* Tháp Hồi Phục Lv10: đúng 30 giây hồi phục 1 tháp vỡ như
    mô tả (0.1.93 sửa: trước đây trừ 20 mỗi nhịp hồi máu
    20 giây nên thật ra khoảng 40 giây mới khôi phục).
    restoreTower tự dọn danh sách vỡ/cờ chờ/gắn kết rương,
    khôi phục xong không còn hiện thẻ khôi phục của tháp đó. */
 if(def.id==="heal"&&lv>=10){
  t.restoreT=(t.restoreT==null?20:t.restoreT)-dt;
  if(t.restoreT<=0){
   t.restoreT=20;
   const broken=(G.brokenTowers||[])
    .find(b=>!G.towers[b.def.id]);
   if(broken&&typeof restoreTower==="function"){
    const restored=restoreTower(broken);
    if(restored)addText(restored.x,restored.y-80,
     tr("FLOAT_RESTORED",{name:restored.def.name}),
     "#7dffb0",16);
   }
  }
 }
 const cd=towerHiddenCd(t);
 if(!cd)return;
 if(t.hiddenT==null)t.hiddenT=1; /* vừa đạt Lv5 là kích hoạt ngay, không chờ hết hồi */
 t.hiddenT-=dt;
 if(t.hiddenT>0)return;
 if(def.id==="frost"){
  /* Hào Quang Băng: sóng tròn từ chân tháp, 4 giây chạm mép map */
  t.hiddenT=cd;towerAttackAnim(t,0.45,null);
  const maxR=distFast(Math.max(t.x,W-t.x),Math.max(t.y,H-t.y))+60;
  if(!G.fxWaves)G.fxWaves=[];
  G.fxWaves.push({kind:"frostWave",x:t.x,y:t.y,r:20,maxR:maxR,
   speed:maxR/4,dir:1,ret:lv>=10,slowPct:10+3*(lv-5),
   hit:new Set(),fxCount:0,source:src});
  fx("ice/frost-nova",t.x,t.y,{scale:1.5,layer:1,alpha:0.75});
  sfx("freeze");
 }else if(def.id==="tesla"){
  /* sét trời đánh quái máu to nhất + vùng tĩnh điện */
  const bolts=lv>=10?3:lv>=7?2:1;
  const targets=G.monsters.filter(m=>!m.dead)
   .sort((a,b)=>(b.hp+(b.armor||0))-(a.hp+(a.armor||0))).slice(0,bolts);
  if(!targets.length){t.hiddenT=1;return}
  t.hiddenT=cd;towerAttackAnim(t,0.45,null);
  const dur=5+(lv-5),amp=20+4*(lv-5),zr=92+9*(lv-5);
  for(const m of targets){
   fx("lightning/lightning-strike",m.x,m.y,{scale:1.9,layer:3});
   fx("projectiles/lightning-bolt-impact",m.x,m.y-20,{scale:1.7,layer:2});
   damageMonster(m,dmg*3,"lightning",{stun:0.4,source:src,dmgType:"mixed"});
   G.zones.push({kind:"static",x:m.x,y:m.y,r:zr,dps:0,amp:amp,
    until:G.time+dur,el:"lightning",fxT:0,source:src,dmgType:"mixed"});
  }
  sfx("zap");
 }else if(def.id==="quake"){
  /* 0.2.50 (Ngài chốt): kỹ năng ẩn Địa Chấn hồi 15 giây, khi
     kích hoạt chỉ đẩy văng quái quanh tháp đúng 1 lần ngay
     lập tức. Không gom quái, không bất tử cho tháp; tháp vẫn
     nhận sát thương và vỡ bình thường. Hiệu ứng chỉ một nhịp
     chấn động tại thời điểm đẩy. */
  const any=gridHasAnyInRadius(t.x,t.y,range*1.25);
  if(!any){t.hiddenT=1;return}
  t.hiddenT=cd;towerAttackAnim(t,0.5,null);
  if(!G.fxWaves)G.fxWaves=[];
  G.fxWaves.push({kind:"quakeRing",x:t.x,y:t.y,r:range*1.25,
   t:0,dur:0.45,host:t});
  fx("impacts/ground-slam",t.x,t.y,{scale:2.4,layer:1});
  fx("impacts/shockwave-ring",t.x,t.y,{scale:2.2,layer:1});
  fx("nature/fissure",t.x,t.y,{scale:2,layer:0});
  sfx("boom");
  G.shake=Math.max(G.shake,save.settings.shake?6:0);
  const stunCh=lv>=10?0.30:0.15,stunDur=lv>=10?5:3;
  const qHits=gridQueryRadius(t.x,t.y,range*1.25);
  for(let qi=0;qi<qHits.length;qi++){
   const m=qHits[qi];
   if(m.dead)continue;
   damageMonster(m,dmg*2,"nature",{knock:120+16*lv,
    stun:Math.random()<stunCh?(m.boss?stunDur/2:stunDur):0,
    source:src,dmgType:"physical"});
  }
 }else if(def.id==="light"){
  if(!G.monsters.some(m=>!m.dead)){t.hiddenT=1;return}
  t.hiddenT=cd;towerAttackAnim(t,0.45,null);
  if(!G.fxWaves)G.fxWaves=[];
  /* Tia sáng quét TOÀN BẢN ĐỒ (0.1.31): tia ngang hoặc dọc cố
     định hướng, chạy từ mép này sang mép kia quét hết bản đồ,
     không nháy ra rồi tắt như trước. Lv10: tia quét chạm mép
     quay lại quét ngược một lượt nữa; hoặc 50% biến thể chữ
     thập ánh sáng từ tháp xoay đúng 2 vòng theo chiều kim
     đồng hồ, quái bị tia chiếu xuyên qua đều ăn sát thương. */
  if(lv>=10&&Math.random()<0.5){
   G.fxWaves.push({kind:"laserCross",host:t,x:t.x,y:t.y-30,
    angle:rand(0,Math.PI*2),turned:0,total:Math.PI*4,
    angSpeed:Math.PI,band:40,dmg:dmg*2.5,source:src,
    hitCd:new Map()});
  }else{
   const axis=Math.random()<0.5?"h":"v";
   const limit=axis==="h"?H:W;
   const dir=Math.random()<0.5?1:-1;
   const band=52;
   G.fxWaves.push({kind:"laserSweep",axis:axis,dir:dir,band:band,
    pos:dir>0?-band:limit+band,limit:limit,
    speed:limit/3.4,dmg:dmg*6,source:src,
    ret:lv>=10,retDone:false,hit:new Set()});
  }
  fx("holy/radiant-burst",t.x,t.y-40,{scale:1.6,layer:3});
  sfx("zap");
 }else if(def.id==="heal"){
  t.hiddenT=cd;towerAttackAnim(t,0.45,null);
  /* 25s hồi đầy máu tháp thấp máu nhất (chỉ xét tháp còn sống hp > 0) */
  const towers=Object.values(G.towers).filter(o=>o&&o.hp>0&&o.hp<o.maxHp)
   .sort((a,b)=>a.hp/a.maxHp-b.hp/b.maxHp);
  if(towers.length){
   towers[0].hp=towers[0].maxHp;
   fx("holy/healing-rain",towers[0].x,towers[0].y-30,{scale:2,layer:3});
   fx("holy/healing-circle",towers[0].x,towers[0].y,{scale:1.8,layer:1});
   fx("holy/consecrated-ground",towers[0].x,towers[0].y,{scale:1.7,layer:0,alpha:0.9});
   addText(towers[0].x,towers[0].y-70,trSource("Hồi đầy máu"),"#7dffb0",15);
  }
  sfx("heal");
 }
}
/* sóng hào quang / laze / bóng hố đen: cập nhật + gây hiệu ứng */
function updateFxWaves(dt){
 if(!G.fxWaves||!G.fxWaves.length)return;
 for(const w of G.fxWaves){
  if(w.kind==="frostWave"){
   w.r+=w.speed*w.dir*dt;
   for(const m of G.monsters){
    if(m.dead||w.hit.has(m))continue;
    if(Math.abs(distFast(m.x-w.x,m.y-w.y)-w.r)<34){
     w.hit.add(m);
     const pct=m.boss?w.slowPct*0.20:w.slowPct;
     const dur=m.boss?2.6*0.20:2.6;
     m.slowT=Math.max(m.slowT,dur);m.slowF=Math.min(m.slowF||1,1-pct/100);
     m.atkSlowT=Math.max(m.atkSlowT||0,dur);m.atkSlowF=Math.min(m.atkSlowF||1,1-pct/100);
     if((w.fxCount||0)<6&&Math.random()<0.15){
      w.fxCount=(w.fxCount||0)+1;
      fx("ice/frost-nova",m.x,m.y-14,{scale:0.55,layer:2,alpha:0.65});
     }
    }
   }
   if(w.dir>0&&w.r>=w.maxR){
    if(w.ret){w.dir=-1;w.hit=new Set();w.fxCount=0}
    else w.done=true;
   }
   if(w.dir<0&&w.r<=20)w.done=true;
  }else if(w.kind==="laserSweep"){
   /* tia ngang/dọc cố định quét toàn bản đồ: vị trí tia chạy
      đều từ mép này sang mép kia, quái bị tia quét qua ăn sát
      thương một lần mỗi lượt quét; Lv10 chạm mép quay lại */
   w.limit=w.axis==="h"?H:W;
   w.speed=w.limit/3.4;
   w.pos+=w.dir*w.speed*dt;
   for(const m of G.monsters.slice()){
    if(m.dead||w.hit.has(m))continue;
    const d=w.axis==="h"?Math.abs(m.y-w.pos):Math.abs(m.x-w.pos);
    if(d<=w.band){w.hit.add(m);
     if(Math.random()<0.6)fx("holy/holy-smite",m.x,m.y-20,
      {scale:0.85,layer:2});
     damageMonster(m,w.dmg,"holy",{source:w.source,dmgType:"magic"})}
   }
   const pastEdge=w.dir>0?w.pos>=w.limit+w.band:w.pos<=-w.band;
   if(pastEdge){
    if(w.ret&&!w.retDone){
     /* chạm mép quay lại: đảo chiều quét ngược, quái ăn thêm
        một lượt sát thương khi tia quét về */
     w.retDone=true;w.dir*=-1;w.hit=new Set();
     w.pos=w.dir>0?-w.band:w.limit+w.band;
     sfx("zap");
    }else w.done=true;
   }
  }else if(w.kind==="laserCross"){
   /* chữ thập ánh sáng từ tháp xoay 2 vòng theo chiều kim đồng
      hồ (góc tăng dần trong hệ tọa độ màn hình): 4 cánh tia
      dài tới mép bản đồ, quái bị cánh tia chiếu xuyên qua ăn
      sát thương, mỗi quái tối đa một lần mỗi 0,5 giây */
   if(!w.host||!G.towers[w.host.def.id]){w.done=true;continue}
   w.x=w.host.x;w.y=w.host.y-30;
   const step=w.angSpeed*dt;
   w.angle+=step;w.turned+=step;
   for(const m of G.monsters.slice()){
    if(m.dead)continue;
    const dx=m.x-w.x,dy=m.y-w.y;
    const dist=distFast(dx,dy);
    if(dist<26)continue;
    const a=Math.atan2(dy,dx);
    const rel=((a-w.angle)%(Math.PI/2)+Math.PI/2)%(Math.PI/2);
    const diff=Math.min(rel,Math.PI/2-rel);
    if(Math.sin(diff)*dist>w.band)continue;
    const last=w.hitCd.get(m)||-9;
    if(G.time-last<0.5)continue;
    w.hitCd.set(m,G.time);
    if(Math.random()<0.6)fx("holy/holy-smite",m.x,m.y-20,
     {scale:0.85,layer:2});
    damageMonster(m,w.dmg,"holy",{source:w.source,dmgType:"magic"});
   }
   if(w.turned>=w.total)w.done=true;
  }else if(w.kind==="quakeRing"){
   w.t+=dt;
   if(w.host){w.x=w.host.x;w.y=w.host.y}
   if(Math.random()<dt*14)fx("nature/earth-spike",
    w.x+rand(-w.r,w.r)*0.8,w.y+rand(-40,40),{scale:1,layer:1});
   if(w.t>=w.dur)w.done=true;
  }else if(w.kind==="voidBall"){
   w.t+=dt;
   if(w.t>=w.dur){
    w.done=true;
    /* chạm đất: gravity-well là hiệu ứng đánh của Hố Đen;
       shadow-cast + void-implosion chỉ nổ khi hố kết thúc */
    fx("arcane/gravity-well",w.x,w.y,{scale:2,layer:1,life:2});
    G.shake=Math.max(G.shake,save.settings.shake?4:0);sfx("boom");
    G.zones.push({kind:w.big?"voidBig":"void",x:w.x,y:w.y,r:w.r,dps:w.dps,
     until:G.time+(w.holeDur||5),el:"shadow",fxT:0,pull:w.big?300:150,
     doubleBlast:w.doubleBlast,source:w.source,dmgType:"physical"});
   }
  }
 }
 G.fxWaves=G.fxWaves.filter(w=>!w.done);
}

/* ANIMATION THÁP ĐÁNH (0.1.47, Ngài chốt): tháp bắn là chuyển
   động thật: giật lùi / lao tới / nảy lên / nghiêng theo
   hướng mục tiêu rồi hồi êm về dáng cũ trong atkDur giây.
   TUYỆT ĐỐI không chớp trắng nhấp nháy như trước (cấm hại
   sức khỏe người chơi). target null = đòn vòng quanh thân
   (hào quang, địa chấn, hồi phục, tính năng ẩn). */
function towerAttackAnim(t,dur,target){
 t.atkT=dur;t.atkDur=dur;
 if(target){
  const dx=target.x-t.x,dy=(target.y-20)-(t.y-44);
  const d=distFast(dx,dy)||1;
  t.atkDx=dx/d;t.atkDy=dy/d;
 }else{t.atkDx=0;t.atkDy=-1}
}
function updateTowers(dt){
 updateFxWaves(dt);
 for(const id in G.towers){
  const t=G.towers[id],def=t&&t.def;
  if(!t||!def||!Number.isFinite(t.hp)||t.hp<=0)continue;
  t.hitT=Math.max(0,(t.hitT||0)-dt); /* rung êm khi bị đánh, không chớp */
  t.atkT=Math.max(0,(t.atkT||0)-dt); /* nhịp animation đánh của tháp */
  t.invulnT=Math.max(0,(t.invulnT||0)-dt); /* bất tử khi đặt/tái tạo (nút 219) */
  /* vị trí ô xây cập nhật theo kích thước màn hình */
  const pos=slotPos(t.slot);t.x=pos.x;t.y=pos.y;
  /* BỊ BOSS KHÓA THÁP (0.1.38): 10 giây không tấn công, không
     hồi máu, không tung tính năng ẩn; hồi chiêu đóng băng */
  if(t.lockT>0){
   t.lockT=Math.max(0,t.lockT-dt);
   t.beamTarget=null;t.beamTargets=null;
   if(Math.random()<dt*2)
    fx("shadow/curse",t.x,t.y-40,{scale:0.8,layer:3});
   continue;
  }
  /* Tự Phục Hồi Tháp (nút 220): hồi % HP/s, đầy máu thì hồi Giáp */
  const tRegenPct=typeof treeFx==="function"?(treeFx().towerRegenPct||0):0;
  if(tRegenPct>0&&t.hp>0){
   const amt=t.maxHp*(tRegenPct/100)*dt;
   if(t.hp<t.maxHp)t.hp=Math.min(t.maxHp,t.hp+amt);
   else if(t.maxArmor>0&&(t.armor||0)<t.maxArmor)
    t.armor=Math.min(t.maxArmor,(t.armor||0)+amt);
  }
  /* đóng băng: chặn cả tính năng ẩn (updateTowerHidden) lẫn tấn công */
  if(t.frozenT>0)continue;
  updateTowerHidden(t,dt);
  /* tốc độ bắn tháp: nút 203 + nút tốc độ theo phân cấp + Cộng Hưởng */
  const rateMul=(typeof towerRateMulFor==="function"
   ?towerRateMulFor(def):1)*
   (typeof desertTowerRateMul==="function"?desertTowerRateMul(def):1)*
   (typeof frostTowerRateMul==="function"?frostTowerRateMul(def):1)*
   (typeof resonanceStatMul==="function"?resonanceStatMul("tower",def.id):1)*
   (G&&G.ttFrenzyT>0?1.30:1);
  t.timer-=dt*rateMul;
  const range=towerRange(t),dmg=towerDmg(t);
  if(def.behavior==="beam"){
   const evo=isEvolvedTower(t);
   const maxBeam=lightBeamTargets(t.level);
   const pool=typeof gridQueryRadius==="function"?gridQueryRadius(t.x,t.y,range):G.monsters.filter(m=>!m.dead&&((m.x-t.x)*(m.x-t.x)+(m.y-t.y)*(m.y-t.y))<=range*range);
   const targets=pool.slice().sort((a,b)=>dist2(a.x,a.y,t.x,t.y)-dist2(b.x,b.y,t.x,t.y)).slice(0,maxBeam);
   const target=targets[0]||null;
   if(target){
    if(t.beamTarget===target)t.beamT+=dt;else{t.beamTarget=target;t.beamT=0}
    const ramp=1+Math.min(evo?4.0:2.2,t.beamT*(evo?0.9:0.55));
    /* đánh lan giảm dần theo số mục tiêu, hỗ trợ đủ tới 20 tia ở Lv10 */
    targets.forEach((m,i)=>damageMonster(m,
     dmg*ramp*dt*rateMul*2.2*lightBeamFalloff(i)/100,"holy",
     {continuous:true,source:"Tháp · "+def.name,dmgType:def.dmgType}));
    t.beamTargets=targets;
    t.beamX=target.x;t.beamY=target.y-20;
    /* tia liên tục: chỉ ghi hướng, drawTower nghiêng êm theo */
    {const dx=target.x-t.x,dy=(target.y-20)-(t.y-44),d=distFast(dx,dy)||1;
     t.atkDx=dx/d;t.atkDy=dy/d}
    /* laser-beam kéo dài đúng tới mục tiêu vẽ liên tục trong
       drawTower (graphics.js), không phát hiệu ứng rời tại đích */
   }else{t.beamTarget=null;t.beamTargets=null}
   continue;
  }
  if(def.behavior==="tech"){
   /* THÁP CÔNG NGHỆ (Sử thi): 3 vũ khí chạy song song độc lập (Súng + Bom + Mìn) */
   const lv=t.level||1;
   const src="Tháp · "+def.name;
   /* 1. Bãi Mìn quanh tháp (mỗi 7.5s, Lv10 mỗi 6.0s; chịu ảnh hưởng rateMul) */
   t.mineT=(t.mineT==null?1.2:t.mineT)-dt*rateMul;
   if(t.mineT<=0){
    t.mineT=lv>=10?6.0:7.5;
    const mCount=lv>=10?4:lv>=5?3:2;
    const mDmg=Math.max(12,Math.ceil(dmg*1.70));
    if(typeof spawnTechMine==="function"){
     for(let mi=0;mi<mCount;mi++)spawnTechMine(t,mDmg,lv>=10);
    }
   }
   /* 2. Bom Hạng Nặng (chậm 4.2s nhưng tầm xa 355+ & nổ siêu rộng 135/165) */
   t.bombT=(t.bombT==null?1.6:t.bombT)-dt*rateMul;
   if(t.bombT<=0){
    const bombRange=Math.round(range*1.34);
    const bTgt=nearestMonster(t.x,t.y,bombRange);
    if(bTgt){
     t.bombT=4.2;
     towerAttackAnim(t,0.48,bTgt);
     const bDmg=Math.max(24,Math.ceil(dmg*3.40));
     fireProjectile(t.x,t.y-50,bTgt,{dmg:bDmg,el:"fire",
      splash:lv>=10?165:135,speed:290,
      stunChance:1.0,stunDur:0.5,burn:lv>=10?2.0:0,
      projFx:"smoke/gunpowder-smoke",
      hitFx:lv>=10?"explosions/big-explosion":"explosions/cluster-bomb",
      hitFx2:"explosions/shrapnel-blast",
      projScale:0.85,projKind:"tower",projLevel:lv,source:src,dmgType:"magic"});
     sfx("boom");
    }else t.bombT=0.25;
   }
   /* 3. Súng Liên Thanh (0.35s, ưu tiên Boss / gần Lâu Đài nhất, bắn 2/3/4 mục tiêu cùng lúc) */
   if(t.timer<=0){
    const gunRaw=gridQueryRadius(t.x,t.y,range);
    if(gunRaw.length){
     t.timer=def.rate;
     const gunTargets=gunRaw.slice().sort((a,b)=>(b.boss?1:0)-(a.boss?1:0)||dist2(a.x,a.y,CX,CY)-dist2(b.x,b.y,CX,CY));
     const gCount=lv>=10?4:lv>=5?3:2;
     const gDmg=Math.max(3,Math.ceil(dmg*0.30));
     for(let gi=0;gi<Math.min(gCount,gunTargets.length);gi++){
      const gt=gunTargets[gi];
      if(!gt||gt.dead)continue;
      fireProjectile(t.x+(gi-1)*6,t.y-42,gt,{dmg:gDmg,el:"lightning",speed:540,
       projFx:"projectiles/arrow-flight",hitFx:"impacts/hit-spark",
       projScale:0.55,projKind:"tower",projLevel:lv,source:src,dmgType:"physical"});
     }
     sfx("arrow");
    }else t.timer=0.14;
   }
   continue;
  }
  if(def.behavior==="wind"){
   /* THÁP GIÓ — LỐC XOÁY QUAY CHẬM QUANH THÁP:
      Lv1-4: 1 lốc · Lv5-9: +1 lốc (tổng 2) · Lv10: +2 lốc (tổng 4).
      Lốc đi chậm rãi vòng quanh tháp, gây sát thương & lực đẩy NHẸ vừa phải (không bất tử). */
   t.windOrbit=((t.windOrbit==null?Math.atan2(t.y-CY,t.x-CX):t.windOrbit)+dt*0.65)%(Math.PI*2);
   if(t.timer>0)continue;
   t.timer=0.38;
   const vCount=t.level>=10?4:t.level>=5?2:1;
   const orbitR=Math.min(125,Math.max(76,range*0.44));
   const vortexR=t.level>=10?50:t.level>=5?44:38;
   const pushDist=t.level>=10?18:t.level>=5?15:12; /* lực đẩy nhẹ, không hất văng quá đà */
   const tickDmg=Math.max(1,Math.round(dmg*0.45));
   let hitAny=false,firstTarget=null;
   const hitSet=new Set();
   for(let vi=0;vi<vCount;vi++){
    const ang=t.windOrbit+(Math.PI*2*vi)/vCount;
    const vx=t.x+Math.cos(ang)*orbitR;
    const vy=t.y+Math.sin(ang)*orbitR;
    const victims=gridQueryRadius(vx,vy,vortexR);
    /* hướng đẩy nhẹ theo chiều xoáy tiếp tuyến + hơi đẩy ra ngoài tâm tháp */
    const dirX=Math.cos(ang+0.55),dirY=Math.sin(ang+0.55);
    for(let ci=0;ci<victims.length;ci++){
     const m=victims[ci];if(m.dead||hitSet.has(m))continue;
     hitSet.add(m);
     if(!firstTarget)firstTarget=m;
     hitAny=true;
     damageMonster(m,tickDmg,"wind",{
      knock:pushDist,knockX:dirX*pushDist,knockY:dirY*pushDist,
      slow:0.88,slowDur:0.65,quietFx:ci>=3&&!m.boss,
      source:"Tháp · "+def.name,dmgType:def.dmgType});
    }
   }
   /* v0.3.1: xóa vùng mù sát chân Tháp Gió — tránh đánh trùng quái đã dính lốc trong cùng nhịp */
   const closeHits=gridQueryRadius(t.x,t.y,74);
   for(let ci=0;ci<closeHits.length;ci++){
    const m=closeHits[ci];if(m.dead||hitSet.has(m))continue;
    hitSet.add(m);
    if(!firstTarget)firstTarget=m;
    hitAny=true;
    const dx=m.x-t.x,dy=m.y-t.y,dl=distFast(dx,dy)||1;
    damageMonster(m,Math.max(1,Math.round(tickDmg*0.75)),"wind",{
     knock:pushDist*0.8,knockX:(dx/dl)*pushDist*0.8,knockY:(dy/dl)*pushDist*0.8,
     slow:0.9,slowDur:0.5,quietFx:true,
     source:"Tháp · "+def.name,dmgType:def.dmgType});
   }
   if(hitAny&&firstTarget){
    towerAttackAnim(t,0.25,firstTarget);
    if(Math.random()<0.35)sfx("whoosh");
   }
   continue;
  }
  if(t.timer>0)continue;
  if(def.behavior==="heal"){
   /* Hồi Phục Sử thi: hồi máu theo % + phẳng & phục hồi Giáp
      cho lâu đài, mọi tháp phụ (kể cả chính mình) và Tướng */
   t.timer=def.rate;towerAttackAnim(t,0.42,null);
   const pctHeal=0.015+0.0025*t.level;
   healTower(healAmountFor(32,t.level,def.id)+Math.ceil(G.maxHp*pctHeal));
   if(castleShieldUnlocked()){
    G.shield=Math.min(castleShieldMax(),
     (G.shield||0)+healAmountFor(28,t.level,def.id)+Math.ceil(castleShieldMax()*0.02));
   }
   for(const tid in G.towers){const st=G.towers[tid];
    const hAmt=healAmountFor(60,t.level,def.id)+Math.ceil(st.maxHp*pctHeal);
    st.hp=Math.min(st.maxHp,st.hp+hAmt);
    st.armor=Math.min(st.maxArmor||0,
     (st.armor||0)+healAmountFor(40,t.level,def.id)+Math.ceil((st.maxArmor||0)*pctHeal));
    if(Math.random()<0.3)fx("holy/regen-aura",st.x,st.y-34,{scale:0.7,layer:2})}
   for(const mid in G.minions){const mn=G.minions[mid];
    if(!mn.alive)continue;
    const hAmt=healAmountFor(65,t.level,def.id)+Math.ceil(mn.maxHp*pctHeal);
    mn.hp=Math.min(mn.maxHp,mn.hp+hAmt);
    mn.armor=Math.min(mn.maxArmor||0,
     (mn.armor||0)+healAmountFor(45,t.level,def.id)+Math.ceil((mn.maxArmor||0)*pctHeal));
    if(Math.random()<0.4)fx("holy/regen-aura",mn.x,mn.y-30,{scale:0.75,layer:2})}
   fx("holy/healing-circle",CX,CY,{scale:1.7,layer:0,alpha:0.8});
   fx("holy/consecrated-ground",t.x,t.y,{scale:1.6,layer:0,alpha:0.9});
   /* Hỗ trợ Tháp Doanh Trại: hồi máu & bơm giáp ảo cho lính */
   if(typeof supportHealBarracksSoldiers==="function")supportHealBarracksSoldiers(0.28,0.22);
   if(!t.healFxAt||G.time-t.healFxAt>=1.2){
    t.healFxAt=G.time;
    fx("holy/regen-aura",t.x,t.y-30,{scale:0.68,layer:2,alpha:0.45});
    if(Math.random()<0.35)fx("holy/aegis-ward",CX,CY-44,{scale:0.85,layer:2,alpha:0.45});
   }
   sfx("heal");
   continue;
  }
  if(def.behavior==="barracks"){
   t.timer=typeof barracksSpawnInterval==="function"?barracksSpawnInterval(t):def.rate;
   towerAttackAnim(t,0.45,null);
   if(typeof spawnBarracksWave==="function")spawnBarracksWave(t);
   sfx("level");
   continue;
  }
  if(def.behavior==="spear"){
   const cands=gridQueryRadius(t.x,t.y,range);
   const chestInRange=(G.mapChest&&!G.mapChest.dead&&dist2(G.mapChest.x,G.mapChest.y,t.x,t.y)<=range*range)?G.mapChest:null;
   if(!cands.length&&!chestInRange){t.timer=0.14;continue}
   /* chọn hướng đâm xuyên qua nhiều quái nhất (mẫu tối đa 10 ứng viên để giữ 60 FPS) */
   let target=cands[0]||chestInRange,bestScore=-1;
   const halfW=t.level>=5?38:28;
   const sampleMax=Math.min(10,cands.length);
   for(let ci=0;ci<sampleMax;ci++){
    const cand=cands[ci];
    const ang=Math.atan2(cand.y-t.y,cand.x-t.x);
    const ux=Math.cos(ang),uy=Math.sin(ang);
    let score=cand.boss?2.5:1;
    for(let cj=0;cj<cands.length;cj++){
     if(cj===ci)continue;
     const rx=cands[cj].x-t.x,ry=cands[cj].y-t.y;
     const proj=rx*ux+ry*uy;
     if(proj>=0&&proj<=range&&Math.abs(rx*(-uy)+ry*ux)<=halfW+18)score++;
    }
    if(score>bestScore){bestScore=score;target=cand}
   }
   t.timer=def.rate;towerAttackAnim(t,0.4,target);
   const spears=t.level>=10?2:1;
   const stepBonus=t.level>=10?0.20:t.level>=5?0.15:0.12;
   const capBonus=t.level>=10?1.40:t.level>=5?0.90:0.60;
   const baseAng=Math.atan2(target.y-t.y,target.x-t.x);
   for(let si=0;si<spears;si++){
    const ang=baseAng+(spears>1?(si===0?-0.14:0.14):0);
    const ux=Math.cos(ang),uy=Math.sin(ang);
    const lineLen=range;
    const lineHits=[];
    for(let mi=0;mi<cands.length;mi++){
     const m=cands[mi];if(m.dead)continue;
     const rx=m.x-t.x,ry=m.y-t.y;
     const proj=rx*ux+ry*uy;
     if(proj<0||proj>lineLen)continue;
     const perp=Math.abs(rx*(-uy)+ry*ux);
     if(perp<=halfW+(m.r||18))lineHits.push({m,proj});
    }
    lineHits.sort((a,b)=>a.proj-b.proj);
    for(let hi=0;hi<lineHits.length;hi++){
     const mult=1+Math.min(capBonus,hi*stepBonus);
     const hm=lineHits[hi].m;
     damageMonster(hm,Math.ceil(dmg*mult),"nature",{pierce:true,quietFx:hi>=5&&!hm.boss,source:"Tháp · "+def.name,dmgType:def.dmgType});
     if(hi<4)fx("impacts/hit-spark",hm.x,hm.y-16,{scale:0.75,layer:2});
    }
    if(chestInRange&&!chestInRange.dead){
     const rx=chestInRange.x-t.x,ry=chestInRange.y-t.y,proj=rx*ux+ry*uy;
     if(proj>=0&&proj<=lineLen&&Math.abs(rx*(-uy)+ry*ux)<=halfW+32)
      damageMonster(chestInRange,dmg,"nature",{pierce:true,source:"Tháp · "+def.name,dmgType:def.dmgType});
    }
    if(!G.slashFx)G.slashFx=[];
    G.slashFx.push({kind:"spearThrust",x:t.x,y:t.y-34,ang,len:lineLen,lv:t.level||1,t:0,dur:0.32});
   }
   sfx("arrow");
   continue;
  }
  if(def.behavior==="slowAura"){
   const victims=gridQueryRadius(t.x,t.y,range);
   const hasChest=G.mapChest&&((G.mapChest.x-t.x)*(G.mapChest.x-t.x)+(G.mapChest.y-t.y)*(G.mapChest.y-t.y))<=range*range;
   if(!victims.length&&!hasChest){t.timer=0.18;continue}
   t.timer=def.rate;towerAttackAnim(t,0.42,null);
   fx("ice/frost-nova",t.x,t.y,{scale:1.25*projectileVisualMultiplier("tower",t.level),layer:1,alpha:0.68});
   const slowFactor=isEvolvedTower(t)?0.40:Math.max(0.40,0.67-t.level*0.05);
   const freezeCh=isEvolvedTower(t)?0.25:(t.level>=3?0.10:0);
   const innerR2=(range*0.55)*(range*0.55);
   for(let vi=0;vi<victims.length;vi++){
    const m=victims[vi];
    if(m.dead)continue;
    const dx=m.x-t.x,dy=m.y-t.y;
    const hitDmg=(dx*dx+dy*dy)<=innerR2?dmg:percentOfInt(dmg,50);
    damageMonster(m,hitDmg,"ice",{
     slow:slowFactor,
     slowDur:1.5,
     freeze:freezeCh,
     quietFx:vi>=6&&!m.boss,
     source:"Tháp · "+def.name,dmgType:def.dmgType});
   }
   if(hasChest)
    damageMonster(G.mapChest,dmg,"ice",{source:"Tháp · "+def.name,dmgType:def.dmgType});
   sfx("freeze");
   continue;
  }
  if(def.behavior==="quake"){
   const hasChest=G.mapChest&&((G.mapChest.x-t.x)*(G.mapChest.x-t.x)+(G.mapChest.y-t.y)*(G.mapChest.y-t.y))<=range*range;
   if(!gridHasAnyInRadius(t.x,t.y,range)&&!hasChest){t.timer=0.3;continue}
   t.timer=def.rate;towerAttackAnim(t,0.46,null);
   fx("impacts/ground-slam",t.x,t.y,{scale:1.6*projectileVisualMultiplier("tower",t.level),layer:1});
   fx("impacts/shockwave-ring",t.x,t.y,{scale:1.3*projectileVisualMultiplier("tower",t.level),layer:1});
   fx("nature/fissure",t.x,t.y,{scale:1.2*projectileVisualMultiplier("tower",t.level),layer:0});
   const innerR2=(range*0.55)*(range*0.55);
   const qVictims=gridQueryRadius(t.x,t.y,range);
   for(let qi=0;qi<qVictims.length;qi++){
    const m=qVictims[qi];
    if(m.dead)continue;
    const dx=m.x-t.x,dy=m.y-t.y;
    const hitDmg=(dx*dx+dy*dy)<=innerR2?dmg:percentOfInt(dmg,75);
    damageMonster(m,hitDmg,"nature",{
     source:"Tháp · "+def.name,dmgType:def.dmgType});
   }
   if(G.mapChest&&((G.mapChest.x-t.x)*(G.mapChest.x-t.x)+(G.mapChest.y-t.y)*(G.mapChest.y-t.y))<=range*range)
    damageMonster(G.mapChest,dmg,"nature",{source:"Tháp · "+def.name,dmgType:def.dmgType});
   G.shake=Math.max(G.shake,save.settings.shake?3:0);sfx("boom");
   continue;
  }
  if(def.behavior==="void"){
   const target=nearestMonster(t.x,t.y,range);
   if(!target){t.timer=0.18;continue}
   t.timer=def.rate;towerAttackAnim(t,0.42,target);
   /* 0.2.27 (Ngài chốt): Hố Đen bắn RA NGOÀI để kéo quái ra
      xa, không bắn xuống chân tháp kéo quái vào làm vỡ tháp.
      Tâm hố đặt vượt qua mục tiêu theo hướng từ Lâu Đài ra
      ngoài 150px, và cách tháp tối thiểu 230px; hố thứ hai
      cũng giữ khoảng cách tối thiểu đó. */
   let odx=target.x-CX,ody=target.y-CY;
   let od=distFast(odx,ody);
   if(od<1){odx=target.x-t.x;ody=target.y-t.y;od=distFast(odx,ody)||1}
   odx/=od;ody/=od;
   let vx=target.x+odx*150,vy=target.y+ody*150;
   const td=distFast(vx-t.x,vy-t.y);
   if(td<230){vx=t.x+(vx-t.x)/(td||1)*230;vy=t.y+(vy-t.y)/(td||1)*230}
   const pushAwayFromTower=(px,py)=>{
    let x=clamp(px,50,W-50),y=clamp(py,70,H-50);
    let d=distFast(x-t.x,y-t.y);
    if(d<230){
     /* nếu bị kẹp biên gần tháp, dịch sang hai phía vuông góc hướng ra biên */
     const a0=Math.atan2(y-t.y,x-t.x);
     for(let step=1;step<=12;step++){
      for(const sgn of [1,-1]){
       const a=a0+sgn*step*(Math.PI/12);
       const cx=clamp(t.x+Math.cos(a)*230,50,W-50);
       const cy=clamp(t.y+Math.sin(a)*230,70,H-50);
       const cd=distFast(cx-t.x,cy-t.y);
       if(cd>d){x=cx;y=cy;d=cd}
       if(d>=225)return{x,y};
      }
     }
    }
    return{x,y};
   };
   const vPos=pushAwayFromTower(vx,vy);
   vx=vPos.x;vy=vPos.y;
   /* ném quả bóng trọng lực vòng cung, chạm đất lún xuống tạo hố;
      thời gian hố kéo dài +0,5 giây mỗi cấp, phạm vi to dần */
   if(!G.fxWaves)G.fxWaves=[];
   const big=t.level>=5;
   const holes=t.level>=10?2:1;
   for(let i=0;i<holes;i++){
    let hx=vx,hy=vy;
    if(i){ /* hố thứ hai lệch ngang phía ngoài, không về chân tháp */
     const hPos=pushAwayFromTower(
      vx-ody*rand(90,150)*(Math.random()<0.5?-1:1)+odx*40,
      vy+odx*rand(90,150)*(Math.random()<0.5?-1:1)+ody*40);
     hx=hPos.x;hy=hPos.y;
    }
    G.fxWaves.push({kind:"voidBall",x:hx,y:hy,
     fromX:t.x,fromY:t.y-70,t:-i*0.22,dur:0.72,
     r:big?205+12*(t.level-5):155+9*t.level,
     holeDur:big?5.5+0.5*(t.level-5):2.0+0.5*(t.level-1),
     dps:big?dmg*1.9:dmg*1.2,doubleBlast:t.level>=10&&Math.random()<0.5,
     visualMul:projectileVisualMultiplier("tower",t.level),
     big:big,source:"Tháp · "+def.name});
   }
   sfx("zap");
   continue;
  }
  const target=nearestMonster(t.x,t.y,range);
  if(!target){t.timer=0.12;continue}
  t.timer=def.rate;
  towerAttackAnim(t,0.4,target);
  if(def.behavior==="chain"){
   let cur=target,chainDmg=dmg;const hitSet=new Set();
   const chainMax=def.chain+t.level-1+(isEvolvedTower(t)?4:0);
   for(let i=0;i<chainMax&&cur;i++){
    hitSet.add(cur);
    fx(i===0?"projectiles/lightning-bolt-impact":"lightning/chain-lightning",cur.x,cur.y-20,{scale:0.95*projectileVisualMultiplier("tower",t.level),layer:2});
    if(i===0)fx("lightning/storm-field",cur.x,cur.y-8,{scale:0.9*projectileVisualMultiplier("tower",t.level),layer:1,alpha:0.85});
    damageMonster(cur,chainDmg,"lightning",{stun:0.15,source:"Tháp · "+def.name,dmgType:def.dmgType});
    chainDmg=percentOfInt(chainDmg,isEvolvedTower(t)?90:78);
    cur=gridFindNearest(cur.x,cur.y,145,m=>!hitSet.has(m));
   }
   sfx("zap");
  }else if(def.behavior==="splash"){
   const stunCh=t.level>=10?0.30:t.level>=5?0.15:0;
   const stunDur=t.level>=10?5:3;
   fx("smoke/gunpowder-smoke",t.x,t.y-56,{scale:1.1,layer:2});
   fireProjectile(t.x,t.y-44,target,{dmg,el:"fire",
    splash:isEvolvedTower(t)?115:def.splash,speed:360,
    stunChance:stunCh,stunDur:stunDur,
    projFx:"smoke/gunpowder-smoke",
    hitFx:t.level>=10?"explosions/big-explosion":"explosions/small-explosion",
    hitFx2:t.level>=10?"explosions/shrapnel-blast":null,
    projScale:0.6,projKind:"tower",projLevel:t.level,source:"Tháp · "+def.name,dmgType:def.dmgType});
   /* Lv5 ẩn: loạt pháo AOE thêm đạn vào cụm quái khác */
   if(t.level>=5){
    fx("smoke/gunpowder-smoke",t.x,t.y-56,{scale:1.2,layer:2});
    const extra=t.level>=10?3:2;
    const pool=G.monsters.filter(m=>!m.dead&&m!==target&&
     ((m.x-t.x)*(m.x-t.x)+(m.y-t.y)*(m.y-t.y))<=range*range)
     .sort((a,b)=>dist2(a.x,a.y,target.x,target.y)-dist2(b.x,b.y,target.x,target.y));
    for(let i=0;i<extra;i++){
     const tgt=pool[i%Math.max(1,pool.length)]||target;
     fireProjectile(t.x+rand(-8,8),t.y-52,tgt,
      {dmg:percentOfInt(dmg,50),el:"fire",splash:def.splash,speed:330,
       stunChance:stunCh,stunDur:stunDur,
       projFx:"smoke/gunpowder-smoke",
       hitFx:t.level>=10?"explosions/big-explosion":"explosions/cluster-bomb",
       hitFx2:t.level>=10?"explosions/shrapnel-blast":null,
       projScale:0.5,projKind:"tower",projLevel:t.level,source:"Tháp · "+def.name,dmgType:def.dmgType});
    }
   }
  }else if(def.behavior==="fireZone"){
   fireProjectile(t.x,t.y-44,target,{dmg,el:"fire",splash:56,burn:true,
    projFx:def.proj,hitFx:def.hit,projKind:"tower",projLevel:t.level,source:"Tháp · "+def.name,dmgType:def.dmgType});
   const evoF=isEvolvedTower(t);
   G.zones.push({x:target.x,y:target.y,r:evoF?115:72,
    dps:percentOfInt(dmg,evoF?85:55),until:G.time+(evoF?4:2.6),
    el:"fire",kind:"fire",fxT:0,source:"Tháp · "+def.name,dmgType:def.dmgType});
  }else if(def.behavior==="poison"){
   fireProjectile(t.x,t.y-44,target,{dmg,el:"nature",poison:true,
    poisonPool:true,poisonPoolR:t.level>=10?96:72,
    poisonDur:t.level>=10?8:5,poisonPct:t.level>=10?0.025:0.015,
    poisonSpread:t.level>=5?(t.level>=10?150:95):0,
    poisonPierce:t.level>=10,
    projFx:def.proj,hitFx:def.hit,projKind:"tower",projLevel:t.level,source:"Tháp · "+def.name,dmgType:def.dmgType});
  }else{ /* single: Cung: Lv5 bắn 3 mũi phụ 30%, Lv10 5 mũi phụ 50% */
   fireProjectile(t.x,t.y-44,target,{dmg,el:def.el,projFx:def.proj,hitFx:def.hit,ballistic:true,projScale:1.15,projKind:"tower",projLevel:t.level,source:"Tháp · "+def.name,dmgType:def.dmgType});
   const arrows=t.level>=10?5:t.level>=5?3:1;
   if(arrows>1){
    const pool=G.monsters.filter(m=>!m.dead&&m!==target&&
     ((m.x-t.x)*(m.x-t.x)+(m.y-t.y)*(m.y-t.y))<=range*range)
     .sort((a,b)=>dist2(a.x,a.y,t.x,t.y)-dist2(b.x,b.y,t.x,t.y));
    for(let i=1;i<arrows;i++){
     const tgt=pool[i-1]||target;
     fireProjectile(t.x+(i-(arrows-1)/2)*10,t.y-52,tgt,
      {dmg:percentOfInt(dmg,t.level>=10?40:30),
       el:def.el,projFx:def.proj,hitFx:def.hit,ballistic:true,
       projKind:"tower",projLevel:t.level,
       source:"Tháp · "+def.name,dmgType:def.dmgType});
    }
   }
  }
 }
}

/* ----- CUNG LÂU ĐÀI -----
   Nâng cấp vĩnh viễn nằm ở Chơi Thua Vào Đây, ba nút riêng từng chỉ
   số (tooltip ghi cấp và giá trị trước/sau):
   - Sát thương: mỗi cấp hiệu lực +8 điểm % (castleBowDmg).
   - Tốc độ bắn: mỗi cấp hiệu lực +6 điểm % (castleBowRate).
   - Số mũi tên: nút 101 mỗi cấp +1, Lv8 +2, Lv9 +3,
     Lv10 +5, tổng 18 mũi/lượt ở Lv10 (0.2.31), mũi phụ ưu
     tiên quái khác gần nhất, thừa mũi dồn vào mục tiêu
     chính ở 60% sát thương.
   Thẻ Cung Lâu Đài trong trận chỉ cộng cấp tạm thời trong
   trận đó (sát thương +35 điểm %, tốc độ +8 điểm %, tầm +12
   mỗi cấp thẻ), không thay thế ba nâng cấp vĩnh viễn trên.
   Gốc (0.1.87, Ngài chốt): sát thương 60: 1 hit chết quái
   nhỏ 30 giây đầu khi chưa nâng cây (quái nhỏ máu tối đa
   khoảng 75 sau giảm 20%, vật lý vào máu x1,25 nên 60 gây
   75): tốc bắn cấp 0 đúng 1,5 đòn/giây, tầm 300, 1 mũi.
   Tốc đánh mọi nơi tính đòn/giây. */
function castleBowStats(level){
 level=Math.max(1,level||(G?G.castleBowLevel:1)||1);
 const fx=typeof treeFx==="function"?treeFx()
  :{bowDmgPct:0,bowDmgFlat:0,bowRatePct:0,bowArrowsExtra:0};
 /* nút 101 sát thương cung + mũi tên mỗi cấp +1,
    Lv8 +2, Lv9 +3, Lv10 +5 (tổng 18 mũi/lượt), nút 103 tốc
    độ bắn cung; thẻ Cung Lâu Đài trong trận cộng cấp
    tạm thời như cũ */
 /* 108 Bậc 2 cộng trực tiếp sau phần % nút 101, không nhân % */
 const dmg=percentOfInt(percentOfInt(60,100+35*(level-1)),
  100+fx.bowDmgPct)+(fx.bowDmgFlat||0);
 const hitsPerSec=1.5*(100+8*(level-1)+fx.bowRatePct)/100;
 const rate=1/hitsPerSec;
 return{dmg,rate,hitsPerSec,range:300+12*(level-1),
  arrows:1+fx.bowArrowsExtra,level,
  dmgPct:fx.bowDmgPct,dmgFlat:fx.bowDmgFlat||0,
  ratePct:fx.bowRatePct};
}
function castleBowUnlocked(){
 return typeof treeFx==="function"&&!!treeFx().centerOpen;
}
function updateCastleBow(dt){
 if(!G||G.over)return;
 /* 0.1.102 (Ngài chốt): lần chơi đầu Lâu Đài KHÔNG bắn;
    mở nhánh Lâu Đài (nút 107) lần đầu mới bắn tên từ đó */
 if(!castleBowUnlocked())return;
 G.castleBowTimer=(G.castleBowTimer==null?0.6:G.castleBowTimer)-dt;
 if(G.castleBowTimer>0)return;
 const st=castleBowStats();
 const pool=gridQueryRadius(CX,CY,st.range);
 if(G.mapChest&&!G.mapChest.dead&&((G.mapChest.x-CX)*(G.mapChest.x-CX)+(G.mapChest.y-CY)*(G.mapChest.y-CY))<=st.range*st.range)pool.push(G.mapChest);
 pool.sort((a,b)=>dist2(a.x,a.y,CX,CY)-dist2(b.x,b.y,CX,CY));
 if(!pool.length){G.castleBowTimer=0.15;return}
 G.castleBowTimer=st.rate;
 /* điểm bắn cung neo theo kích thước Lâu Đài hiện tại:
    nhà càng nâng càng cao thì mũi tên xuất phát càng cao */
 const bowY=CY+castleDrawSize().bowYOff;
 for(let i=0;i<st.arrows;i++){
  const target=pool[Math.min(i,pool.length-1)];
  const dmg=i<pool.length?st.dmg:percentOfInt(st.dmg,60);
  fireProjectile(CX+(i-(st.arrows-1)/2)*(st.arrows>6?9:14),bowY,target,
   {dmg,el:"nature",speed:520,ballistic:true,
    projFx:"projectiles/arrow-flight",
    hitFx:"projectiles/holy-lance-impact",projKind:"castle",projLevel:st.level,source:"Lâu đài · Cung",dmgType:"physical"});
 }
}
/* ----- KHIÊN NĂNG LƯỢNG LÂU ĐÀI (0.1.14) -----
   Khiên KHÔNG có sẵn nữa. Chỉ xuất hiện khi:
   - nâng nút khiên trong Chơi Thua Vào Đây (Khiên Năng Lượng/Khiên
     Phục Hồi): cấp hiệu lực đầu tiên mở khiên tối đa 100, mỗi
     cấp hiệu lực tiếp theo +25 khiên tối đa và +1 khiên hồi/giây;
   - hoặc chọn thẻ khiên trong trận (Khiên Năng Lượng +50 tối đa,
     Khiên Bất Hoại +150): mở khiên ngay trong trận đó.
   Chưa mở thì không hiện thanh khiên, tháp hồi phục cũng không
   dựng khiên. Tốc độ hồi chậm lại: gốc 4 khiên/giây (trước 10),
   mỗi cấp hiệu lực cây +1/giây (trước +2), chờ 6 giây sau đòn
   cuối mới hồi (trước 5); đang bị đánh thì ngừng hồi. */
/* Khiên lâu đài (nút 102): tối đa đúng bảng Sheet
   16 -> 3000, tự hồi 2%/giây sau 5 giây không bị đánh.
   Thẻ khiên trong trận vẫn mở/cộng khiên tạm thời. */
const CASTLE_SHIELD_DELAY=5;
function castleShieldTreeLv(){
 return (typeof nodeLv==="function")?nodeLv("102"):0;
}
function castleShieldUnlocked(){
 return castleShieldTreeLv()>0||((G&&G.shieldBonusMax)||0)>0;
}
function castleShieldStats(){
 const fx=typeof treeFx==="function"?treeFx():{shieldMax:0};
 return{max:fx.shieldMax,
  regen:fx.shieldMax>0?Math.max(4,Math.ceil(fx.shieldMax*0.02)):0,
  delay:CASTLE_SHIELD_DELAY,level:castleShieldTreeLv(),
  unlocked:fx.shieldMax>0};
}
function castleShieldMax(){
 if(!castleShieldUnlocked())return 0;
 const tree=castleShieldStats().max;
 const bonus=(G&&G.shieldBonusMax)||0;
 return (tree>0?tree:0)+bonus;
}
function castleShieldRegen(){
 const st=castleShieldStats();
 return st.unlocked?st.regen:4;
}
function updateCastleShield(dt){
 if(!G||G.over||!castleShieldUnlocked())return;
 if(G.shieldRegenDelay>0){G.shieldRegenDelay-=dt;return}
 const max=castleShieldMax();
 if(G.shield<max)
  G.shield=Math.min(max,G.shield+castleShieldRegen()*dt);
}
