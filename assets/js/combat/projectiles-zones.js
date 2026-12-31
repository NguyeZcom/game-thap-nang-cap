/* combat/projectiles-zones.js: đạn bay, vùng hiệu ứng, bẫy 4 đoạn cung giữa hai đường */
"use strict";
function updateProjectiles(dt){
 for(const p of G.projectiles){
  if(p.dead)continue;
  p.age=(p.age||0)+dt;
  if(p.age>4){p.dead=true;if(p.fxInst)p.fxInst.dead=true;continue}
  if(p.target&&!p.target.dead){
   p.lastTx=p.target.x;p.lastTy=p.target.y-20;
  }else if(p.lastTx==null||(!p.splash&&!p.poisonPool&&!(p.pierceLeft>0))){
   p.dead=true;if(p.fxInst)p.fxInst.dead=true;continue;
  }
  const tx=p.lastTx,ty=p.lastTy;
  const dx=tx-p.x,dy=ty-p.y,d=distFast(dx,dy)||1;
  if(d<20){
   p.dead=true;if(p.fxInst)p.fxInst.dead=true;
   if(p.hitFx)fx(p.hitFx,tx,ty,{scale:(p.splash?1.15:0.8)*(p.hitVisualMul||1),layer:2});
   if(p.hitFx2)(Array.isArray(p.hitFx2)?p.hitFx2:[p.hitFx2])
    .forEach(id=>fx(id,tx,ty,{scale:0.9*(p.hitVisualMul||1),layer:2}));
   /* Bãi độc: fire-nova nhuộm xanh độc đọng lại tại điểm trúng
      của Tháp Độc (toxic-explosion là cú nổ trúng ở trên) */
   if(p.poisonPool){
    fx("explosions/fire-nova",tx,ty+16,
     {scale:1.25*(p.hitVisualMul||1),layer:1,hue:95});
    G.zones.push({kind:"poisonPool",x:tx,y:ty+20,
     r:p.poisonPoolR||72,dps:Math.max(4,Math.round((p.dmg||20)*0.35)),
     poison:p.poison||true,poisonDur:p.poisonDur||3.5,poisonPct:p.poisonPct||0.015,
     poisonPierce:!!p.poisonPierce,until:G.time+2.6,el:"nature",
     fxT:0.3,source:p.source,dmgType:p.dmgType});
   }
   if(p.splash){
    const splashHits=typeof gridQueryRadius==="function"?gridQueryRadius(tx,ty+20,p.splash):G.monsters.slice();
    for(let si=0;si<splashHits.length;si++){
     const m=splashHits[si];
     if(!m.dead&&(m.x-tx)*(m.x-tx)+(m.y-(ty+20))*(m.y-(ty+20))<=p.splash*p.splash)
      damageMonster(m,m===p.target?p.dmg:percentOfInt(p.dmg,65),p.el,
       {slow:p.slow,slowDur:1.8,burn:p.burn,poison:p.poison,
        poisonDur:p.poisonDur,poisonPct:p.poisonPct,poisonPierce:p.poisonPierce,
        stun:p.stunChance&&Math.random()<p.stunChance
         ?(m.boss?(p.stunDur||3)/2:(p.stunDur||3)):0,
        freeze:p.el==="ice"?0.12:0,source:p.source,dmgType:p.dmgType});
    }
    if(G.mapChest&&((G.mapChest.x-tx)*(G.mapChest.x-tx)+(G.mapChest.y-(ty+20))*(G.mapChest.y-(ty+20)))<=p.splash*p.splash)
     damageMonster(G.mapChest,p.target===G.mapChest?p.dmg:percentOfInt(p.dmg,65),
      p.el,{source:p.source,dmgType:p.dmgType});
    if(p.splash>60)sfx("boom");
   }else{
    const hitTarget=p.target;
    if(hitTarget&&!hitTarget.dead){
     damageMonster(hitTarget,p.dmg,p.el,{slow:p.slow,slowDur:1.8,burn:p.burn,
      poison:p.poison,poisonDur:p.poisonDur,poisonPct:p.poisonPct,
      poisonPierce:p.poisonPierce,source:p.source,dmgType:p.dmgType});
    }
    /* Độc Lv5+: lan sang quái kề bên kể cả khi đòn đánh vừa kết liễu mục tiêu */
    if(p.poisonSpread&&typeof gridForEachInRadius==="function"){
     const sx=hitTarget?hitTarget.x:tx,sy=hitTarget?hitTarget.y:(ty+20);
     gridForEachInRadius(sx,sy,p.poisonSpread,m=>{
      if(m===hitTarget||m.dead)return;
      m.poisonT=Math.max(m.poisonT,p.poisonDur||5);
      m.poisonDps=Math.max(m.poisonDps,
       Math.ceil(m.maxHp*(p.poisonPct||0.015)*0.6));
      m.poisonPierce=p.poisonPierce;m.poisonSource=p.source;
      if(Math.random()<0.5)fx("nature/poison-cloud",m.x,m.y-16,{scale:0.6,layer:2});
     });
    }
   }
   /* ĐẠN XUYÊN THẤU (0.1.106, Ngài chốt): đạn Tướng tay dài
      Lv3+ xuyên tiếp các quái xếp sau mục tiêu đầu theo hướng
      bay, đủ pierceLeft mục tiêu nữa (Lv3 xuyên thêm 1, mỗi
      cấp thêm +1, Lv10 xuyên thêm 8, trúng tổng 9 mục tiêu).
      Không giới hạn khoảng cách xuyên: quái xếp hàng thưa
      vẫn xuyên đủ số mục tiêu theo cấp (bản đầu giới hạn
      520px nên đạn chỉ trúng ít mục tiêu khi quái cách nhau
      từ 60px). Hành lang xuyên nới dần theo khoảng cách để
      hàng quái sau mục tiêu không bị lệch hướng đạn cắt mất.
      Sát thương mục tiêu xuyên thứ i còn
      max(30, 100-10*i)% sát thương gốc: 90/80/70/... sàn 30%.
      Quái đã ăn nổ lan của chính viên đạn này không ăn thêm
      phần xuyên. */
   if(p.pierceLeft>0&&p.target){
    const dirx=p.target.x-(p.sx!=null?p.sx:p.x),
     diry=p.target.y-(p.sy!=null?p.sy:p.y);
    const dl=distFast(dirx,diry)||1,ux=dirx/dl,uy=diry/dl;
    const chain=G.monsters.filter(m=>{
      if(m.dead||m===p.target)return false;
      const rx=m.x-p.target.x,ry=m.y-p.target.y;
      const along=rx*ux+ry*uy,perp=Math.abs(rx*uy-ry*ux);
      if(p.splash&&((m.x-tx)*(m.x-tx)+(m.y-(ty+20))*(m.y-(ty+20)))<=p.splash*p.splash)return false;
      return along>0&&perp<=64+along*0.25;
     }).map(m=>({m,along:(m.x-p.target.x)*ux+(m.y-p.target.y)*uy}))
     .sort((a,b)=>a.along-b.along).slice(0,p.pierceLeft);
    chain.forEach((c,i)=>{
     const pct=Math.max(30,100-10*(i+1));
     if(p.hitFx)fx(p.hitFx,c.m.x,c.m.y-20,{scale:0.75*(p.hitVisualMul||1),layer:2});
     damageMonster(c.m,percentOfInt(p.dmg,pct),p.el,
      {slow:p.slow,slowDur:1.8,burn:p.burn,
       source:p.source,dmgType:p.dmgType});
    });
   }
   /* Mũi tên nảy (Tháp Cung): khi trúng đích có tỉ lệ nảy sang mục tiêu kế cận chưa trúng */
   if(p.bounceLeft>0&&(!p.bounceChance||Math.random()<p.bounceChance)&&typeof gridFindNearest==="function"){
    const hitSet=p.bounceHit||new Set();
    if(p.target)hitSet.add(p.target);
    const next=gridFindNearest(tx,ty+20,p.bounceRange||165,m=>!m.dead&&!hitSet.has(m));
    if(next){
     hitSet.add(next);
     fireProjectile(tx,ty,next,{
      dmg:Math.max(1,percentOfInt(p.dmg,p.bounceMul||72)),
      el:p.el,speed:Math.max(520,p.speed||520),ballistic:false,
      projFx:p.projFx,hitFx:p.hitFx,projScale:0.9,
      projKind:p.projKind,projLevel:p.projLevel,source:p.source,dmgType:p.dmgType,
      bounceLeft:p.bounceLeft-1,bounceChance:p.bounceChance,bounceMul:p.bounceMul,
      bounceRange:p.bounceRange,bounceHit:hitSet
     });
    }
   }
  }else{
   p.x+=dx/d*p.speed*dt;p.y+=dy/d*p.speed*dt;
   if(p.fxInst){
    if(p.ballistic){
     /* Cung: mũi tên bay theo đường đạn đạo vòng cung, đầu mũi
        tên luôn xoay đúng theo vector vận tốc tiếp tuyến (vx,vy)
        trên mọi hướng bắn (trái/phải/lên/xuống). */
     const dist0=Math.max(1,p.dist0||d);
     const k=clamp(1-d/dist0,0,1);
     const arcH=clamp(dist0*0.18,20,68);
     const arcY=-Math.sin(k*Math.PI)*arcH;
     const vx=dx/d*p.speed;
     const vy=dy/d*p.speed-Math.cos(k*Math.PI)*Math.PI*arcH*(p.speed/dist0);
     p.fxArcY=arcY;
     p.fxInst.x=p.x;p.fxInst.y=p.y+arcY;
     p.fxInst.rot=Math.atan2(vy,vx);
     p.trail.push({x:p.x,y:p.y+arcY});
     if(p.trail.length>16)p.trail.shift();
    }else{
     p.fxArcY=0;
     p.fxInst.x=p.x;p.fxInst.y=p.y;
     p.fxInst.rot=Math.atan2(dy,dx);
    }
   }
  }
 }
 G.projectiles=G.projectiles.filter(p=>!p.dead);
 for(const p of G.eProjectiles){
  if(p.dead)continue;
  p.age=(p.age||0)+dt;
  if(p.age>4){p.dead=true;if(p.fxInst)p.fxInst.dead=true;continue}
  let arrived=false;
  if(p.arcH){
   p.t=(p.t||0)+dt;
   const k=clamp(p.t/Math.max(0.05,p.dur||0.8),0,1);
   p.x=lerp(p.sx,p.tx,k);
   p.y=lerp(p.sy,p.ty,k)-Math.sin(k*Math.PI)*p.arcH;
   if(p.fxInst){p.fxInst.x=p.x;p.fxInst.y=p.y}
   arrived=k>=1;
  }else{
   const dx=p.tx-p.x,dy=p.ty-p.y,d=distFast(dx,dy)||1;
   if(d<26)arrived=true;
   else{p.x+=dx/d*p.speed*dt;p.y+=dy/d*p.speed*dt;
    if(p.fxInst){p.fxInst.x=p.x;p.fxInst.y=p.y}}
  }
  if(arrived){p.dead=true;if(p.fxInst)p.fxInst.dead=true;
   if(p.ziggsUlti){
    fx("explosions/big-explosion",p.tx,p.ty,{scale:2.4,layer:3});
    fx("fire/lava-burst",p.tx,p.ty+10,{scale:2.1,layer:3});
    fx("fire/fire-pillar",p.tx,p.ty+4,{scale:1.9,layer:3});
    fx("impacts/crater-impact",p.tx,p.ty+8,{scale:2.2,layer:2});
    G.shake=Math.max(G.shake,save.settings.shake?18:0);
    sfx("boom");
   }else if(p.clusterBomb){
    fx("explosions/cluster-bomb",p.tx,p.ty,{scale:1.35,layer:2});
    fx("explosions/shrapnel-blast",p.tx,p.ty,{scale:1.1,layer:3});
    sfx("boom");
   }else if(p.bombVisual){
    fx("explosions/barrel-explosion",p.tx,p.ty,{scale:1.25,layer:2});
    sfx("boom");
   }else if(p.impactFx){
    fx(p.impactFx,p.tx,p.ty,{scale:1.35,layer:3});
   }else{
    fx("projectiles/shadow-bolt-impact",p.tx,p.ty,{scale:1,layer:2});
   }
   const pctDmg=(maxHp,isTower)=>p.pctMaxHp
    ?percentOfInt(maxHp,p.pctMaxHp)
    :(isTower&&p.towerDmg?p.towerDmg:p.dmg);
   if(p.bossAoeR){
    const aoe=bossAoeTargets(
     p.impactX==null?p.tx:p.impactX,
     p.impactY==null?p.ty:p.impactY,p.bossAoeR,12);
    const hasAliveTower=Object.values(G.towers||{}).some(t=>t&&t.hp>0);
    fx("impacts/shockwave-ring",p.tx,p.ty+18,
     {scale:p.bossAoeR/72,layer:2});
    for(const mn of aoe.minions)
     damageMinion(mn,bossAoeAmount(p.dmg,aoe.count),
      {dmgType:"magic",attacker:p.attacker});
    for(const c of aoe.clones)
     damageAssassinClone(c,bossAoeAmount(p.dmg,aoe.count),p.attacker);
    for(const t of aoe.towers)
     damageSubTower(t,bossAoeAmount(pctDmg(t.maxHp,true),aoe.count),
      {dmgType:"magic",fromBoss:true});
    /* Luật cứng: Ulti Siêu Bom Ziggs (noCastle=true) TUYỆT ĐỐI KHÔNG gây sát thương Lâu Đài chính! */
    if(aoe.castle&&!p.noCastle){
     const rawCastle=bossAoeAmount(pctDmg(G.maxHp,false),aoe.count);
     damageTower(hasAliveTower?Math.max(1,Math.ceil(rawCastle*0.25)):rawCastle,
      p.x,p.y,{dmgType:"magic"});
    }
   }
   /* đạn quái thường nhắm tướng/tháp đã ngã/bị phá thì tan tại chỗ, không tự chuyển sang đánh lâu đài */
   else if(p.targetKind==="clone"&&p.targetRef&&p.targetRef.alive)damageAssassinClone(p.targetRef,p.dmg,p.attacker);
   else if(p.targetKind==="minion"&&p.targetRef&&p.targetRef.alive)damageMinion(p.targetRef,p.dmg,{dmgType:"magic",attacker:p.attacker});
   else if(p.targetKind==="tower"&&p.targetRef&&G.towers[p.targetRef.def.id]===p.targetRef)
    damageSubTower(p.targetRef,pctDmg(p.targetRef.maxHp,true),{dmgType:"magic"});
   else if((p.targetKind==="castle"||!p.targetKind)&&!p.noCastle){
    const towers=Object.values(G.towers).filter(t=>t.hp>0&&dist2(t.x,t.y,p.x,p.y)<=60*60)
     .sort((a,b)=>dist2(a.x,a.y,p.x,p.y)-dist2(b.x,b.y,p.x,p.y));
    if(towers.length)damageSubTower(towers[0],pctDmg(towers[0].maxHp,true),{dmgType:"magic"});
    else damageTower(pctDmg(G.maxHp),p.x,p.y,{dmgType:"magic"});
   }
  }
 }
 G.eProjectiles=G.eProjectiles.filter(p=>!p.dead);
}
function updateZonesTraps(dt){
 for(const z of G.zones){
  z.fxT-=dt;
  if(z.fxT<=0){
   z.fxT=0.34;
   if(z.kind==="arrows"){
    const ax=z.x+rand(-z.r,z.r)*0.85,ay=z.y+rand(-z.r,z.r)*0.7;
    fx("projectiles/arrow-flight",ax,ay-46,{scale:0.75,layer:2,rot:0.5});
    fx("projectiles/arrow-impact",ax,ay,{scale:0.7,layer:1});
   }else if(z.kind==="fire"){
    fx("fire/ground-flames",z.x+rand(-z.r,z.r)*0.6,z.y+rand(-z.r,z.r)*0.45,{scale:1.05,layer:0,life:0.9,loop:true});
   }else if(z.kind==="poisonPool"){
    /* bãi độc: fire-nova nhuộm xanh, nhịp chậm như vũng độc sôi */
    z.fxT=0.62;
    fx("explosions/fire-nova",z.x+rand(-z.r,z.r)*0.4,
     z.y+rand(-z.r,z.r)*0.25,
     {scale:1.05,layer:0,hue:95,alpha:0.9});
   }else if(z.kind==="void"||z.kind==="voidBig"){
    /* Hố Đen đang đánh: gravity-well tại tâm hố suốt thời gian hút */
    z.fxT=0.8;
    fx("arcane/gravity-well",z.x,z.y,
     {scale:Math.max(1.1,z.r/92),layer:1,life:1.6,loop:true,alpha:0.95});
   }else if(z.kind==="flameRing"){
    const a=rand(0,Math.PI*2);
    fx("fire/ground-flames",z.x+Math.cos(a)*z.r,
     z.y+Math.sin(a)*z.r,{scale:1,layer:1,life:0.9,loop:true});
   }else if(z.kind==="static"){
    fx("lightning/storm-field",z.x,z.y-8,{scale:1.2,layer:1,life:0.9});
   }else if(z.kind==="bossHazard"){
    fx("hazards/cursed-floor-rune",z.x,z.y,{scale:1.1,layer:0,life:0.9});
    fx("shadow/curse",z.x+rand(-40,40),z.y+rand(-30,30),{scale:0.8,layer:1});
   }
  }
  if(z.kind==="crack"){
   gridForEachInRadius(z.x,z.y,z.r,m=>{
    const ccM=m.boss?0.20:1;
    m.slowT=Math.max(m.slowT||0,0.6*ccM);
    m.slowF=Math.min(m.slowF||1,m.boss?(1-0.35*0.20):0.65);
    m.atkSlowT=Math.max(m.atkSlowT||0,0.6*ccM);
    m.atkSlowF=Math.min(m.atkSlowF||1,m.boss?(1-0.25*0.20):0.75);
    m.vulnT=Math.max(m.vulnT||0,0.6);
    m.vulnAmp=Math.max(m.vulnAmp||0,25);
   });
  }
  if(z.kind==="static"){
   gridForEachInRadius(z.x,z.y,z.r,m=>{
    m.staticT=0.6;m.staticAmp=z.amp;
    if(Math.random()<dt*3)fx("lightning/chain-lightning",m.x,m.y-18,{scale:0.55,layer:2});
   });
  }
  if(z.kind==="void"||z.kind==="voidBig"){
   /* Trụ Hố Đen: cầu hố đen vừa hút quái vừa di chuyển chậm rãi ngược hướng
      ra xa Lâu Đài (CX, CY) để kéo bầy quái ra xa Tháp/Tướng/Lâu Đài, tránh tự bóp */
   let vx=z.x-CX,vy=z.y-CY;
   let vl=Math.hypot(vx,vy);
   if(vl<1){vx=1;vy=0;vl=1}
   const driftSpd=z.kind==="voidBig"?34:42;
   z.x=clamp(z.x+(vx/vl)*driftSpd*dt,44,W-44);
   z.y=clamp(z.y+(vy/vl)*driftSpd*dt,56,H-44);
  }
  if(z.dps>0){
   const zScanR=z.kind==="flameRing"?z.r+28:z.r;
   const zHits=gridQueryRadius(z.x,z.y,zScanR);
   for(let zi=0;zi<zHits.length;zi++){
    const m=zHits[zi];
    if(m.dead)continue;
    const d=distFast(m.x-z.x,m.y-z.y);
    if((z.kind==="void"||z.kind==="voidBig")&&!m.boss&&d<z.r&&d>12){
     const pull=z.pull||120;
     m.x+=(z.x-m.x)/d*pull*dt;m.y+=(z.y-m.y)/d*pull*dt;
    }
    const inZone=z.kind==="flameRing"?Math.abs(d-z.r)<=28:d<=z.r;
    if(inZone)damageMonster(m,z.dps*dt,z.el,{continuous:true,
     burn:z.kind==="fire"||z.kind==="flameRing",
     poison:z.kind==="poisonPool"?(z.poison||true):false,
     poisonDur:z.kind==="poisonPool"?(z.poisonDur||3.5):0,
     poisonPct:z.kind==="poisonPool"?(z.poisonPct||0.015):0,
     poisonPierce:z.kind==="poisonPool"?!!z.poisonPierce:false,
     source:z.source||"Vùng hiệu ứng",dmgType:z.dmgType});
   }
   /* vùng mưa tên/cháy/hố đen cũng rút máu rương bản đồ trong vùng */
   if(G.mapChest&&((G.mapChest.x-z.x)*(G.mapChest.x-z.x)+(G.mapChest.y-z.y)*(G.mapChest.y-z.y))<=z.r*z.r)
    damageMonster(G.mapChest,z.dps*dt,z.el,
     {continuous:true,source:z.source||"Vùng hiệu ứng",dmgType:z.dmgType});
  }
  if(z.towerDps){
   if(z.kind==="bossHazard"){
    /* vùng bẫy Boss AOE (v0.2.42): mọi tháp/Tướng/bóng giả/
       Lâu Đài trong vùng đều chịu sát thương theo giây;
       vùng chỉ phủ đúng 1 mục tiêu thì sát thương nhân 1,65 */
    const aoe=bossAoeTargets(z.x,z.y,z.r,40);
    const dps=z.towerDps*bossAoeMul(aoe.count);
    for(const t of aoe.towers){
     t.zoneDmgAcc=(t.zoneDmgAcc||0)+dps*dt;
     const whole=Math.floor(t.zoneDmgAcc);
     if(whole>0){t.zoneDmgAcc-=whole;
      damageSubTower(t,whole,{dmgType:"magic"})}
    }
    for(const mn of aoe.minions){
     mn.bossHazardAcc=(mn.bossHazardAcc||0)+dps*dt;
     const whole=Math.floor(mn.bossHazardAcc);
     if(whole>0){mn.bossHazardAcc-=whole;
      damageMinion(mn,whole,{dmgType:"magic",attacker:G.boss})}
    }
    for(const c of aoe.clones){
     c.bossHazardAcc=(c.bossHazardAcc||0)+dps*dt;
     const whole=Math.floor(c.bossHazardAcc);
     if(whole>0){c.bossHazardAcc-=whole;
      damageAssassinClone(c,whole,G.boss)}
    }
    if(aoe.castle)
     damageTower(dps*dt,z.x,z.y,{continuous:true,dmgType:"magic"});
   }else if(((CX-z.x)*(CX-z.x)+(CY-z.y)*(CY-z.y))<=(z.r+40)*(z.r+40)){
    const towers=Object.values(G.towers).filter(t=>t.hp>0&&dist2(t.x,t.y,z.x,z.y)<=(z.r+40)*(z.r+40))
     .sort((a,b)=>dist2(a.x,a.y,z.x,z.y)-dist2(b.x,b.y,z.x,z.y));
    if(towers.length){
     const t=towers[0];
     t.zoneDmgAcc=(t.zoneDmgAcc||0)+z.towerDps*dt;
     const whole=Math.floor(t.zoneDmgAcc);
     if(whole>0){t.zoneDmgAcc-=whole;damageSubTower(t,whole,{dmgType:"magic"})}
    }else damageTower(z.towerDps*dt,z.x,z.y,{continuous:true,dmgType:"magic"});
   }
  }
 }
 /* hố đen siêu to hết 5 giây hút: vỡ thành hố nhỏ,
    Lv10 có 50% nổ 2 lần (nổ sát thương + vỡ thêm đợt nữa) */
 for(const z of G.zones){
  if(z.kind==="voidBig"&&G.time>=z.until&&!z.split){
   z.split=true;
   const burst=()=>{
    fx("shadow/shadow-cast",z.x,z.y-16,{scale:1.6,layer:2});
    fx("shadow/void-implosion",z.x,z.y-10,{scale:1.7,layer:2});
    for(const m of G.monsters.slice())
     if(!m.dead&&((m.x-z.x)*(m.x-z.x)+(m.y-z.y)*(m.y-z.y))<=z.r*z.r)
      damageMonster(m,z.dps*1.2,"shadow",
       {source:z.source,dmgType:"physical"});
    for(let i=0;i<3;i++){
     const a=i/3*Math.PI*2+rand(0,1);
     G.zones.push({kind:"void",x:z.x+Math.cos(a)*z.r*0.45,
      y:z.y+Math.sin(a)*z.r*0.45,r:88,dps:z.dps*0.7,
      until:G.time+2.6,el:"shadow",fxT:0,pull:170,
      source:z.source,dmgType:"physical"});
    }
   };
   burst();
   if(z.doubleBlast){const voidRun=G;setTimeout(()=>{if(G===voidRun&&G.state==="playing")burst()},450)}
  }
 }
 /* Hố Đen kết thúc: nổ shadow-cast + void-implosion đúng lúc tan */
 for(const z of G.zones){
  if((z.kind==="void"||z.kind==="voidBig")&&G.time>=z.until&&
     !z.endFxDone){
   z.endFxDone=true;
   if(z.kind==="void"||!z.split){
    fx("shadow/shadow-cast",z.x,z.y-16,{scale:1.35,layer:2});
    fx("shadow/void-implosion",z.x,z.y-10,{scale:1.45,layer:2});
   }
  }
 }
 G.zones=G.zones.filter(z=>G.time<z.until);
 updateTraps(dt);
}
/* ----- BẪY 4 ĐOẠN CUNG GIỮA HAI ĐƯỜNG (0.1.37) -----
   Bẫy KHÔNG chiếm trọn 1/4 vòng tròn. Mỗi đoạn chỉ chạy trong
   phần cung giữa hai đường chữ thập kề nhau, dừng lại trước
   mép đường và chừa thêm một khoảng trống rõ ràng ngoài mép
   đường (TRAP_ROAD_GAP), nên cả 4 đoạn đặt đủ vẫn hở đúng 4
   lối đường đi vào. Hình dạng đoạn bẫy thay đổi theo từng cấp
   (xem render.js): cấp 1 một dải đơn, cấp 2 hai ray song song,
   cấp 3 răng cưa, cấp 4 phiến ghép từng đoạn, cấp 5 vương
   miện răng lớn + lõi sáng + ngọc.
   Không có vòng bẫy hiện sẵn. Vòng đặt bẫy chỉ hiện khi người
   chơi chọn thẻ bẫy: 4 hướng 12h–3h, 3h–6h, 6h–9h, 9h–12h,
   người chơi bấm hướng muốn đặt như đặt tháp. Tối đa 4 bẫy một
   trận; thẻ bẫy sau đó chỉ nâng cấp/thay thế. */
/* Độ dày dải bẫy theo cấp: cấp 1-4 dày 15/19/23/27px,
   cấp 5 mở thêm 1 lớp bẫy vào trong -> gấp đôi phạm vi (64px)! */
function trapBandFor(level){
 return [15,19,23,27,64][clamp(Math.floor(level||1),1,5)-1];
}
/* khoảng trống chừa thêm ngoài mép đường, tính px: đầu đoạn bẫy
   dừng cách mép đường đúng khoảng này, nhìn rõ khe hở */
const TRAP_ROAD_GAP=14;
function trapGeom(){
 /* Mép NGOÀI của bẫy vừa đúng mép sân đá cốt lõi (coreR),
    không tràn ra cỏ. Dải bẫy nằm trọn trong mép gạch, tâm dải
    ở coreR - độ dày/2 tùy cấp. Theo coreR chứ không theo bán
    kính sân đã nở ôm slot lớp ngoài: mở slot 9-12 không đẩy
    vòng bẫy ra xa. roadW là bề rộng đường chữ thập thật của
    sân, dùng để cắt đoạn bẫy dừng trước mép đường. */
 const plaza=(typeof plazaGeom==="function")?plazaGeom():null;
 const R=plaza?plaza.coreR:250;
 const r=Math.min(R,Math.max(120,Math.min(W,H)/2-8));
 return{rx:r,ry:r,band:trapBandFor(5),plazaR:R,
  roadW:plaza?plaza.roadW:R*0.374};
}
/* Cung thật của đoạn bẫy i ở cấp level: từ tâm hướng chéo trừ/
   cộng nửa cung còn lại sau khi cắt phần đường ở hai đầu.
   Góc cắt tính tại mép TRONG của dải (bán kính nhỏ nhất của
   hình bẫy) theo đường thẳng mép đường + khoảng trống, nên
   toàn bộ hình bẫy ở mọi bán kính đều nằm ngoài đường và cách
   mép đường ít nhất TRAP_ROAD_GAP. */
function trapSpan(i,level){
 const g=trapGeom();
 const band=trapBandFor(level||1);
 const innerR=Math.max(40,g.rx-band);
 const inset=Math.asin(clamp(
  (g.roadW/2+TRAP_ROAD_GAP)/innerR,0,0.95));
 const center=trapSectorAngle(i);
 const half=Math.max(0.05,Math.PI/4-inset);
 return{a0:center-half,a1:center+half,center:center,half:half,
  inset:inset,band:band,r:g.rx-band/2,innerR:innerR,
  outerR:g.rx,roadW:g.roadW};
}
function trapTypeDef(type){return TRAP_TYPES.find(t=>t.id===type)}
/* Góc tâm của đoạn i theo chiều kim đồng hồ:
   0 = giữa đường 12h và 3h (tâm 1h30), 1 = 4h30, 2 = 7h30,
   3 = 10h30. Đoạn bẫy chỉ chiếm phần cung giữa hai đường
   (trapSpan), không chạy hết 90 độ tới tâm đường. */
function trapSectorAngle(i){
 return -Math.PI/4+i*(2*Math.PI/TRAP_SECTORS);
}
function trapSectorIndexAt(x,y){
 const g=trapGeom();
 let a=Math.atan2((y-CY)/g.ry,(x-CX)/g.rx)+Math.PI/2;
 a=((a%(2*Math.PI))+2*Math.PI)%(2*Math.PI);
 return Math.floor(a/(2*Math.PI/TRAP_SECTORS))%TRAP_SECTORS;
}
/* đoạn bẫy đang tác dụng tại điểm (x,y): chỉ trong đúng cung
   hiển thị giữa hai đường của đoạn đã đặt; điểm nằm trên đường
   hoặc trong khoảng trống chừa ở mép đường thì không dính bẫy */
function trapAt(x,y){
 if(!G||!G.trapSectors)return null;
 const g=trapGeom();
 const sector=trapSectorIndexAt(x,y);
 const placed=G.trapSectors[sector];
 if(!placed)return null;
 const dPx=distFast(x-CX,y-CY);
 const band=trapBandFor(placed.level);
 if(dPx>g.rx+3||dPx<g.rx-band-3)return null;
 const span=trapSpan(sector,placed.level);
 let diff=Math.atan2(y-CY,x-CX)-span.center;
 diff=Math.atan2(Math.sin(diff),Math.cos(diff));
 if(Math.abs(diff)>span.half)return null;
 return{sector:sector,type:placed.type,level:placed.level,
  def:trapTypeDef(placed.type),placed:placed};
}
/* Kiểm tra đường bay (mảng điểm pts của mũi thương) có cắt qua vùng bẫy loại `type` không */
function trapPathCrossesType(pts,type){
 if(!G||!G.trapSectors||!Array.isArray(pts)||pts.length<2)return false;
 if(!G.trapSectors.some(p=>p&&p.type===type))return false;
 for(let k=0;k<pts.length-1;k++){
  const A=pts[k],B=pts[k+1];
  const steps=Math.max(4,Math.ceil(distFast(B.x-A.x,B.y-A.y)/28));
  for(let s=0;s<=steps;s++){
   const u=s/steps;
   const tr=trapAt(A.x+(B.x-A.x)*u,A.y+(B.y-A.y)*u);
   if(tr&&tr.type===type)return true;
  }
 }
 return false;
}
/* góc người chơi đang rê/bấm khi đặt bẫy: chỉ cần đúng góc
   ngoài vùng lâu đài, không bắt bấm trúng dải hẹp (dễ bấm mobile) */
function trapSectorPick(x,y){
 if(((x-CX)*(x-CX)+(y-CY)*(y-CY))<96*96)return null;
 return trapSectorIndexAt(x,y);
}
function placedTrapSectors(type){
 const out=[];
 if(!G||!G.trapSectors)return out;
 G.trapSectors.forEach((p,i)=>{
  if(p&&(!type||p.type===type))out.push({sector:i,type:p.type,level:p.level});
 });
 return out;
}
function trapMul(level){return 1+0.38*(Math.min(5,Math.max(1,level||1))-1)}
/* THỜI GIAN ẢNH HƯỞNG BẪY 4028-4032 (0.2.5, Ngài chốt): mặc
   định 3 giây ở cấp 1, mỗi cấp bẫy +1 giây: cấp 1/2/3/4/5
   = 3/4/5/6/7 giây cho mọi hiệu ứng của bẫy (rút máu, đốt,
   độc, đốt điện, chậm băng). */
function trapEffectDuration(level){
 return 2+clamp(Math.floor(level||1),1,5);
}
function trapDmg(def,level){
 return Math.max(1,Math.round(def.dmg*trapMul(level)));
}
/* đốt của bẫy mỗi giây: cao hơn giữa cố định và % máu tối đa */
function trapDotFlat(def,level){
 return Math.round((def.dot||0)*trapMul(level));
}
function trapDotPct(def,level){return (def.pct||0)*trapMul(level)}
function trapDotDps(def,level,monster){
 return Math.max(trapDotFlat(def,level),
  trapDotPct(def,level)*((monster&&monster.maxHp)||0));
}
/* Đặt/nâng/thay một đoạn bẫy tại hướng sector:
   ô trống -> đặt mới cấp gain; cùng loại -> đoạn đó +gain cấp;
   khác loại -> thay bằng bẫy mới cấp gain (thẻ bậc cao cộng
   nhiều cấp). Chỉ hiệu ứng màu, không chữ trên bản đồ. */
function placeTrap(type,sector,gain){
 if(!G||!trapTypeDef(type))return null;
 gain=Math.max(1,gain||1);
 if(!G.trapSectors||G.trapSectors.length!==TRAP_SECTORS)
  G.trapSectors=Array.from({length:TRAP_SECTORS},
   (_,i)=>(G.trapSectors&&G.trapSectors[i])||null);
 sector=((sector%TRAP_SECTORS)+TRAP_SECTORS)%TRAP_SECTORS;
 let cur=G.trapSectors[sector];
 /* trần cứng tối đa 4 bẫy một trận: đã đủ 4 mà còn đòi đặt đoạn
    mới thì chuyển thành nâng cấp đoạn cùng loại cấp thấp nhất,
    không bao giờ sinh bẫy thứ năm */
 if(!cur&&placedTrapSectors().length>=TRAP_MAX_PLACED){
  const own=placedTrapSectors(type).sort((a,b)=>a.level-b.level)[0];
  if(own){sector=own.sector;cur=G.trapSectors[sector]}
 }
 let action;
 gain=Math.min(gain,5); /* bẫy nâng tối đa 5 lần */
 if(!cur){G.trapSectors[sector]={type:type,level:gain};action="place"}
 else if(cur.type===type){cur.level=Math.min(5,cur.level+gain);action="upgrade"}
 else{G.trapSectors[sector]={type:type,level:gain};action="replace"}
 const placed=G.trapSectors[sector];
 const g=trapGeom(),a=trapSectorAngle(sector);
 const rr=g.rx-trapBandFor(placed.level)/2;
 const px=CX+Math.cos(a)*rr,py=CY+Math.sin(a)*rr;
 const trapFx={ice:"ice/frost-nova",fire:"fire/ground-flames",
  poison:"nature/poison-cloud",lightning:"lightning/chain-lightning",
  light:"holy/divine-beam",wind:"wind/air-burst",
  earth:"impacts/ground-slam",spikes:"impacts/hit-spark"}[type];
 if(trapFx)fx(trapFx,px,py-8,{scale:1.15,layer:1,life:1});
 fxPool("build",px,py-16,{scale:1.05,layer:2});
 const def=trapTypeDef(type);
 logEvent("trap_"+action,{detail:"Bẫy "+def.name+" góc "+(sector+1)+
  " · cấp "+placed.level});
 sfx("build");
 return{action:action,sector:sector,level:placed.level};
}
function updateTraps(dt){
 if(!G.trapSectors)return;
 const placed=placedTrapSectors();
 /* hạt hiệu ứng lác đác chỉ trên các đoạn đã đặt, theo màu loại bẫy */
 G.trapFxT=(G.trapFxT||0)-dt;
 if(placed.length&&G.trapFxT<=0){
  G.trapFxT=0.22;
  const seg=pick(placed);
  const g=trapGeom();
  const span=trapSpan(seg.sector,seg.level);
  const a=span.center+rand(-0.92,0.92)*span.half;
  const rr=g.rx-trapBandFor(seg.level)/2;
  const trapFx={ice:"ice/frost-nova",fire:"fire/ground-flames",
   poison:"nature/poison-cloud",lightning:"lightning/chain-lightning",
   light:"holy/divine-beam",wind:"wind/air-burst",
   earth:"impacts/ground-slam",spikes:"impacts/hit-spark"}[seg.type];
  /* hạt hiệu ứng to dần theo cấp bẫy */
  if(trapFx)fx(trapFx,CX+Math.cos(a)*rr,CY+Math.sin(a)*rr-8,
   {scale:0.42+seg.level*0.14,layer:0,alpha:0.9,life:0.9});
 }
 /* Cập nhật hồi máu / tái tạo cho Bẫy Tường Đất (30s -> 20s theo cấp Tháp Địa Chấn) */
 const quakeT=G.towers&&G.towers.quake;
 const wallMax=(quakeT&&quakeT.maxHp)?Math.max(200,Math.ceil(quakeT.maxHp*0.5)):430;
 const quakeLv=quakeT?(quakeT.level||1):1;
 const wallCycle=clamp(30-(quakeLv-1)*(10/9),20,30);
 for(let si=0;si<G.trapSectors.length;si++){
  const p=G.trapSectors[si];
  if(!p||p.type!=="earth")continue;
  p.wallMaxHp=wallMax;
  if(p.wallHp==null)p.wallHp=wallMax;
  if(p.wallHp<=0){
   p.wallRespawnT=(p.wallRespawnT==null?wallCycle:p.wallRespawnT)-dt;
   if(p.wallRespawnT<=0){p.wallHp=wallMax;p.wallRespawnT=0;}
  }else if(p.wallHp<wallMax){
   p.wallRegenT=(p.wallRegenT||wallCycle)-dt;
   if(p.wallRegenT<=0){p.wallHp=wallMax;p.wallRegenT=wallCycle;}
  }
 }
 for(const m of G.monsters){
  if(m.dead)continue;
  /* Giảm dần dấu Bẫy độc lập (+50% ST trụ cùng loại, >=5s) và Chảy Máu (Bẫy Chông) */
  if(m.trapMarks){
   for(const tk in m.trapMarks){
    m.trapMarks[tk]-=dt;
    if(m.trapMarks[tk]<=0)delete m.trapMarks[tk];
   }
  }
  if(m.bleedT>0){
   m.bleedT-=dt;
   if(m.bleedDps>0)damageMonster(m,m.bleedDps*dt,"nature",{continuous:true,source:m.bleedSource||"Bẫy Chông",dmgType:"physical"});
   if(m.dead)continue;
  }
  const trap=trapAt(m.x,m.y);
  /* giáp bị bẫy Độc đốt hồi dần khi quái đã ra khỏi đoạn Độc */
  if(m.armorCut>0&&(!trap||trap.type!=="poison"))
   m.armorCut=Math.max(0,m.armorCut-dt*1.5);
  if(!trap){m.trapT=Math.max(0,(m.trapT||0)-dt);continue}
  /* Bẫy Tường Đất đang đứng vững: chặn đường quái ở mép ngoài tường */
  if(trap.type==="earth"&&trap.placed&&trap.placed.wallHp>0){
   const g=trapGeom();
   const blockR=g.rx+2;
   const dx=m.x-CX,dy=m.y-CY,d=distFast(dx,dy)||1;
   if(d<blockR){
    m.x=CX+(dx/d)*blockR;m.y=CY+(dy/d)*blockR;
   }
  }
  m.trapT=(m.trapT||0)-dt;
  if(m.trapT>0)continue;
  m.trapT=TRAP_TICK;
  const mul=trapMul(trap.level),dmg=trapDmg(trap.def,trap.level);
  const src="Bẫy "+trap.def.name;
  /* Gắn dấu Bẫy độc lập >= 5s -> trụ cùng loại gây +50% sát thương */
  if(!m.trapMarks)m.trapMarks={};
  m.trapMarks[trap.type]=Math.max(m.trapMarks[trap.type]||0,Math.max(5,trapEffectDuration(trap.level)));
  if(trap.type==="wind"){
   const dx=m.x-CX,dy=m.y-CY,d=distFast(dx,dy)||1;
   const push=(m.boss?0.5:1)*(9+trap.level*2);
   damageMonster(m,dmg,"wind",{knock:push,knockX:(dx/d)*push,knockY:(dy/d)*push,source:src,dmgType:"magic"});
  }else if(trap.type==="earth"){
   /* Tường Đất: sát thương nhẹ, phá giáp cao; chịu đòn quái cho tới khi vỡ rồi tự hồi 30->20s */
   if(m.armor>0){
    const shred=Math.ceil((m.maxArmor||m.armor)*0.10+14*mul);
    m.armor=Math.max(0,m.armor-shred);
   }
   damageMonster(m,dmg,"nature",{source:src,dmgType:"physical"});
   if(trap.placed&&trap.placed.wallHp>0){
    trap.placed.wallHp=Math.max(0,trap.placed.wallHp-Math.max(5,(m.dmg||8)*0.65));
    if(trap.placed.wallHp<=0)trap.placed.wallRespawnT=wallCycle;
   }
  }else if(trap.type==="spikes"){
   /* Bẫy Chông: gây sát thương + Chảy Máu >=5s (chảy máu khuếch đại khi dính Độc/Gió/STVL) */
   damageMonster(m,dmg,"nature",{source:src,dmgType:"physical"});
   if(!m.dead){
    m.bleedT=Math.max(m.bleedT||0,Math.max(5,trapEffectDuration(trap.level)));
    m.bleedDps=Math.max(m.bleedDps||0,trapDotDps(trap.def,trap.level,m));
    m.bleedSource=src;
   }
  }else if(trap.type==="ice"){
   /* Bẫy Băng (0.1.78, Ngài chốt lại thiết kế bẫy): bẫy gây
      sát thương lâu dài khi quái ĐI QUA, tuyệt đối không giữ
      quái kẹt tại bẫy. Chỉ chậm nhẹ 20% (+2%/cấp, tối đa
      28%, boss một nửa) trong đúng 1 giây: quái vẫn đi
      xuyên qua dải bẫy, ra khỏi bẫy tối đa 1 giây là hết
      chậm; không chậm tốc độ đánh. Phần chính là rút máu
      băng theo thời gian ảnh hưởng bẫy còn chạy tiếp sau khi quái đã qua bẫy. */
   const slowPct=Math.min(28,20+2*(trap.level-1));
   const f=1-(m.boss?slowPct/2:slowPct)/100;
   const dur=trapEffectDuration(trap.level);
   damageMonster(m,dmg,"ice",{slow:f,slowDur:1,source:src,dmgType:trap.def.dmgType});
   if(!m.dead){m.frostT=Math.max(m.frostT||0,dur);
    m.frostDps=Math.max(m.frostDps||0,trapDotFlat(trap.def,trap.level));
    m.trapFrostPct=Math.max(m.trapFrostPct||0,trapDotPct(trap.def,trap.level));
    m.frostSource=src}
  }else if(trap.type==="fire"){
   damageMonster(m,dmg,"fire",{source:src,dmgType:trap.def.dmgType});
   if(!m.dead){m.burnT=Math.max(m.burnT,trapEffectDuration(trap.level));
    m.burnDps=Math.max(m.burnDps,trapDotFlat(trap.def,trap.level));
    m.trapBurnPct=Math.max(m.trapBurnPct||0,trapDotPct(trap.def,trap.level));
    m.burnSource=src}
  }else if(trap.type==="poison"){
   damageMonster(m,dmg,"nature",{source:src,dmgType:trap.def.dmgType});
   if(!m.dead){
    m.poisonT=Math.max(m.poisonT,trapEffectDuration(trap.level));
    m.poisonDps=Math.max(m.poisonDps,trapDotFlat(trap.def,trap.level));
    m.trapPoisonPct=Math.max(m.trapPoisonPct||0,trapDotPct(trap.def,trap.level));
    m.poisonSource=src;
    /* đốt giáp: mỗi nhịp trừ điểm giáp, có trần, hồi dần ngoài bẫy */
    const cap=m.boss?12:24;
    m.armorCut=Math.min(cap,(m.armorCut||0)+4*mul);
   }
  }else if(trap.type==="lightning"){
   /* Bẫy Sét (0.1.78): BỎ HẲN choáng: lỗi cũ choáng 0,5 giây
      mỗi nhịp bẫy 0,5 giây khiến quái đứng kẹt vĩnh viễn
      trong dải bẫy. Nay chỉ giật chuỗi + đốt điện lâu dài
      theo thời gian ảnh hưởng bẫy sau khi quái đi qua, quái không bị giữ lại. */
   damageMonster(m,dmg,"lightning",{source:src,dmgType:trap.def.dmgType});
   if(!m.dead){m.burnT=Math.max(m.burnT,trapEffectDuration(trap.level));
    m.burnDps=Math.max(m.burnDps,trapDotFlat(trap.def,trap.level));
    m.trapBurnPct=Math.max(m.trapBurnPct||0,trapDotPct(trap.def,trap.level));
    m.burnSource=src}
   const chained=G.monsters.filter(o=>o!==m&&!o.dead&&
    ((o.x-m.x)*(o.x-m.x)+(o.y-m.y)*(o.y-m.y))<=135*135)
    .sort((a,b)=>dist2(a.x,a.y,m.x,m.y)-dist2(b.x,b.y,m.x,m.y))
    .slice(0,2);
   chained.forEach(o=>{
    fx("lightning/chain-lightning",o.x,o.y-18,{scale:0.75,layer:2});
    damageMonster(o,percentOfInt(dmg,60),"lightning",{source:src,dmgType:trap.def.dmgType});
   });
  }else if(trap.type==="light"){
   const hadBuff=(m.buffArmor||0)>0||(m.buffSpeed||1)>1;
   if(hadBuff&&!m.boss){
    m.buffArmor=0;m.buffSpeed=1;m.buffT=0;
    fx("holy/divine-beam",m.x,m.y-24,{scale:0.95,layer:2});
    damageMonster(m,Math.round(42*mul),"holy",
     {pierce:true,source:src,dmgType:trap.def.dmgType});
   }else{damageMonster(m,dmg,"holy",{source:src,dmgType:trap.def.dmgType});
    if(!m.dead){m.burnT=Math.max(m.burnT,trapEffectDuration(trap.level));
     m.burnDps=Math.max(m.burnDps,trapDotFlat(trap.def,trap.level));
     m.trapBurnPct=Math.max(m.trapBurnPct||0,trapDotPct(trap.def,trap.level));
     m.burnSource=src}}
  }
 }
}
