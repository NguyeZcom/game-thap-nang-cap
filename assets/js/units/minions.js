/* units/minions.js — tướng/lính: vòng đời, máu, hồi sinh, AI thông minh, skill riêng
   AI: yếu máu chạy về gần tháp nhử quái vào tầm tháp + hồi máu rồi ra đánh tiếp;
   không đi quá bán kính hoạt động; không đứng yên lâu (tuần tra quanh hướng canh);
   mỗi loại tướng có skill riêng tự kích hoạt theo cooldown (khai trong units-data). */
"use strict";
/* ----- NÂNG CẤP TƯỚNG: cộng trên CHỈ SỐ GỐC, tối đa 10 lần -----
   Lần nâng k cộng thêm (40+10k)% CỦA CHỈ SỐ GỐC (không nhân lũy
   tiến): lần 1-9 cộng 50/60/70/80/90/100/110/120/130% trên gốc,
   lần 10 cộng 190% trên gốc để TỔNG CỘNG đúng +1000%.
   Tổng phần trăm đã cộng sau từng lần nâng 1-10:
   +50 · +110 · +180 · +260 · +350 · +450 · +560 · +680 · +810 ·
   +1000%  =>  chỉ số gấp 11 lần gốc trước buff tiến hoá.
   Tiến hoá (lần nâng cuối) cộng thêm x2 chỉ số và buff riêng
   từng loại Tướng (def.evo): tổng x22 lần gốc, hào quang vàng,
   hình thái siêu to, giết quái rớt x2 EXP và vàng.
   Nhánh Tiến Hoá Sớm (Chơi Thua Vào Đây, tốn Mảnh Vỡ Tinh Thể) giảm
   mốc tiến hoá từ 10 xuống 9, 8 hoặc 7 lần nâng; lần nâng tiến
   hoá luôn bù đủ để tổng cộng đúng +1000% trên gốc.
   Áp dụng nhất quán cho sát thương, máu, hồi máu của Tướng;
   thẻ dự báo dùng đúng các hàm này nên khớp số thật. */
const MINION_EVO_TOTAL_PERCENT=1000;
/* BUFF SỨC MẠNH TƯỚNG x2 (0.1.43 Ngài chốt): sát thương đòn
   thường, máu tối đa (minionMaxHp) và hồi máu thường của Mục
   Sư đều gấp đôi hiện tại, ở mọi cấp kể cả tiến hoá. SKILL
   RIÊNG TÍNH SAU: sát thương/hồi máu tuyệt đối của skill giữ
   nguyên như trước buff (castMinionSkill chia lại hệ số này,
   lao skill Kỵ Sĩ 240% -> 120% trên sát thương mới, hồi máu
   skill Mục Sư 50% -> 25% máu tối đa mới) cho tới khi Ngài
   chốt lại số skill. */
const MINION_POWER_MUL=2;
function minionEvoThreshold(){
 const early=(typeof skillLv==="function")?skillLv("n312"):0;
 return clamp(10-early,7,10); /* số lần nâng để tiến hoá */
}
const minionMaxLevel=()=>1+minionEvoThreshold();
const MINION_MAX_LEVEL=11; /* mốc gốc khi chưa nâng Tiến Hoá Sớm */
const minionUpgradePercent=upgradeNo=>40+10*upgradeNo; /* lần 1-9 */
function minionAddedPercentTotal(level){
 const ups=Math.max(0,Math.floor(level||1)-1);
 if(ups>=minionEvoThreshold())return MINION_EVO_TOTAL_PERCENT;
 let total=0;
 for(let k=1;k<=ups;k++)total+=minionUpgradePercent(k);
 return total;
}
/* phần trăm trên gốc mà lần nâng tiếp theo cộng thêm */
function minionNextUpgradeAdded(level){
 return minionAddedPercentTotal((level||1)+1)-minionAddedPercentTotal(level);
}
function minionChainPercent(level){
 let v=100+minionAddedPercentTotal(level);
 if((level||1)>=minionMaxLevel())v=percentOfInt(v,200); /* tiến hoá x2 */
 return v;
}
const isEvolvedMinion=mn=>!!mn&&(mn.level||1)>=minionMaxLevel();
/* nguồn sát thương "Tướng · <tên>" của Tướng đã tiến hoá */
function isEvolvedKillerSource(source){
 if(!G||!source||!String(source).startsWith("Tướng · "))return false;
 const name=String(source).slice(8);
 const def=MINIONS.find(m=>m.name===name);
 return !!(def&&isEvolvedMinion(G.minions[def.id]));
}
function minionDamageFor(def,level,percent){
 if(!def.dmg)return 0;
 const v=percentOfInt(def.dmg,minionChainPercent(level));
 return percentOfInt(v,percent==null?G.minionDmgPercent:percent)
  *MINION_POWER_MUL;
}
function minionDmg(mn){return minionDamageFor(mn.def,mn.level)}
/* hồi máu thường của Tướng theo cùng chuỗi nâng cấp, nhân 2
   hồi phục rồi nhân tiếp buff sức mạnh x2 (0.1.43) */
function minionHealAmount(base,level){
 return percentOfInt(base,minionChainPercent(level))*2
  *MINION_POWER_MUL;
}
function minionRespawnTime(){
 /* nút 311: 20 -> 17,5/15/12,5/10/7,5/5 giây đúng Sheet */
 const base=(typeof treeFx==="function")?treeFx().respawnSec:20;
 return Math.max(5,base-((G&&G.respawnCut)||0));
}
function minionLeash(){return clamp(Math.min(W,H)*0.44,250,400)}
/* điểm canh: hướng được giao + tuần tra chậm, đổi vị trí vài giây một lần */
function minionGuardPoint(mn,idx,n){
 /* portal đang mở: điểm canh dồn về hướng portal, tỏa nhẹ theo
    thứ tự tướng để không chồng nhau một điểm */
 if(G.portal){
  const a=G.portal.angle+(idx-(n-1)/2)*0.34;
  const r=clamp(Math.min(W,H)*0.235,84,190)+66;
  return{x:CX+Math.cos(a)*r,y:CY+Math.sin(a)*r,angle:a};
 }
 const a=-Math.PI/2+(idx+0.5)*(Math.PI*2/Math.max(4,n))
  +Math.sin(G.time*0.11+idx*1.7)*0.26+(mn.patrolA||0);
 const r=clamp(Math.min(W,H)*0.235,84,190)+58+(mn.patrolR||0);
 return{x:CX+Math.cos(a)*r,y:CY+Math.sin(a)*r,angle:a};
}
function monstersNear(x,y,r,canFly){
 const out=G.monsters.filter(m=>!m.dead&&(canFly||!m.fly)&&Math.hypot(m.x-x,m.y-y)<=r);
 /* skill diện rộng của tướng cũng đánh trúng rương bản đồ trong vùng */
 if(G.mapChest&&!G.mapChest.dead&&Math.hypot(G.mapChest.x-x,G.mapChest.y-y)<=r)
  out.push(G.mapChest);
 return out;
}
/* AI chọn mục tiêu toàn bản đồ:
   - Có boss: mọi tướng tấn công tập trung boss, dù boss ở phía đối diện.
   - Không boss: quái gần lâu đài nhất là mối nguy chính; tướng gần mối
     nguy nhất tập trung xử lý, tướng còn lại giữ hướng canh của mình.
   - Tướng không có quái ở hướng canh thì chạy sang hướng đang có quái,
     không đứng yên bên trái khi quái dồn bên phải. */
function minionThreats(canFly){
 return G.monsters.filter(m=>!m.dead&&(canFly||!m.fly))
  .sort((a,b)=>{
   if(!!a.boss!==!!b.boss)return a.boss?-1:1;
   const da=Math.hypot(a.x-CX,a.y-CY),db=Math.hypot(b.x-CX,b.y-CY);
   return da-db||b.hp-a.hp;
  });
}
function chooseMinionTarget(mn,guard,seekRange,list){
 const def=mn.def;
 const boss=G.boss&&!G.boss.dead&&(def.canFly||!G.boss.fly)?G.boss:null;
 if(boss)return{target:boss,priority:true,boss:true};
 /* portal quái: ưu tiên tấn công quái từ portal / hướng portal,
    kể cả tướng đang canh hướng đối diện (trừ quái đã áp sát lâu
    đài ở hướng khác thì mối nguy sát nhà vẫn được xét trước) */
 const portalMons=G.monsters.filter(m=>!m.dead&&m.portal&&
  (def.canFly||!m.fly));
 if(portalMons.length||G.portal){
  const dangerNear=G.monsters.some(m=>!m.dead&&!m.portal&&
   Math.hypot(m.x-CX,m.y-CY)<=190);
  if(!dangerNear){
   if(portalMons.length){
    portalMons.sort((a,b)=>
     Math.hypot(a.x-CX,a.y-CY)-Math.hypot(b.x-CX,b.y-CY));
    return{target:portalMons[0],priority:true,portal:true};
   }
   return{target:null,priority:true,portal:true,moveTo:guard};
  }
 }
 const threats=minionThreats(def.canFly);
 if(!threats.length){
  /* không còn quái: tướng gần rương bản đồ quay sang đánh vỡ rương */
  const chest=G.mapChest&&!G.mapChest.dead?G.mapChest:null;
  if(chest&&(Math.hypot(chest.x-guard.x,chest.y-guard.y)<=seekRange+120||
     Math.hypot(chest.x-mn.x,chest.y-mn.y)<=seekRange+120))
   return{target:chest,priority:false};
  return{target:null,priority:false};
 }
 const danger=threats[0];
 const dangerDistCastle=Math.hypot(danger.x-CX,danger.y-CY);
 const local=nearestMonster(guard.x,guard.y,seekRange,def.canFly)
  ||nearestMonster(mn.x,mn.y,seekRange,def.canFly);
 if(dangerDistCastle<=300){
  const responders=(list||Object.values(G.minions))
   .filter(o=>o.alive&&o.def.behavior!=="healer")
   .sort((a,b)=>dist2(a.x,a.y,danger.x,danger.y)-
    dist2(b.x,b.y,danger.x,danger.y));
  const need=danger.giant||danger.hp>danger.maxHp*0.65||danger.def.id==="ogre"?3:2;
  if(!local||responders.slice(0,Math.max(1,need)).includes(mn))
   return{target:danger,priority:true};
 }
 if(local)return{target:local,priority:false};
 /* không có quái ở hướng canh: sang hướng quái gần lâu đài nhất */
 if(dangerDistCastle<=minionLeash()+240)
  return{target:danger,priority:true};
 return{target:null,priority:false};
}
function minionApproachPoint(mn,target,idx){
 const def=mn.def;
 const dx=CX-target.x,dy=CY-target.y,d=Math.hypot(dx,dy)||1;
 if(def.range>100){
  const keep=def.range*0.82;
  return{x:target.x+dx/d*keep,y:target.y+dy/d*keep};
 }
 const a=Math.atan2(mn.y-target.y,mn.x-target.x)+(idx||0)*0.55;
 const keep=Math.min(30,def.range*0.65);
 return{x:target.x+Math.cos(a)*keep,y:target.y+Math.sin(a)*keep};
}
/* ----- SKILL RIÊNG CỦA TƯỚNG: trả true nếu đã tung ----- */
function castMinionSkill(mn,list,guard){
 /* skill tính sau (0.1.43): dùng sát thương TRƯỚC buff x2 để
    sát thương tuyệt đối của skill giữ nguyên như cũ */
 const def=mn.def,dmg=minionDmg(mn)/MINION_POWER_MUL,id=def.id;
 const near120=monstersNear(mn.x,mn.y,120,def.canFly);
 const done=()=>{mn.skillCdT=def.skill.cd;
  return true};
 if(id==="swordsman"){
  if(near120.length<2)return false;
  fx(def.fx,mn.x,mn.y-20,{scale:1.5,layer:2});
  fxPool("melee",mn.x,mn.y-18,{scale:1.4,layer:2});
  monstersNear(mn.x,mn.y,isEvolvedMinion(mn)?150:102,false).slice().forEach(m=>
   damageMonster(m,percentOfInt(dmg,220),def.el,{knock:36,critBonusPercent:isEvolvedMinion(mn)?25:0,source:"Tướng · "+def.name,dmgType:def.dmgType}));
  sfx("hit");return done();
 }
 if(id==="shieldbearer"){
  if(!near120.length)return false;
  mn.shieldT=isEvolvedMinion(mn)?7:4;
  fx("holy/aegis-ward",mn.x,mn.y-26,{scale:1.3,layer:2});
  fxPool("shield",mn.x,mn.y-26,{scale:1.2,layer:2});
  monstersNear(mn.x,mn.y,isEvolvedMinion(mn)?420:250,false).forEach(m=>{m.tauntT=isEvolvedMinion(mn)?5:3.2;m.tauntTarget=mn});
  sfx("build");return done();
 }
 if(id==="archer"){
  const targets=monstersNear(mn.x,mn.y,def.range+40,true)
   .sort((a,b)=>(b.boss?1:0)-(a.boss?1:0)||
    dist2(a.x,a.y,mn.x,mn.y)-dist2(b.x,b.y,mn.x,mn.y)).slice(0,isEvolvedMinion(mn)?8:5);
  if(!targets.length)return false;
  targets.forEach((t,i)=>setTimeout(()=>{if(G&&G.minions[mn.def.id]===mn&&mn.alive&&!t.dead)
   fireProjectile(mn.x,mn.y-36,t,{dmg:percentOfInt(dmg,140),el:"nature",projFx:def.proj,hitFx:def.hit,source:"Tướng · "+def.name,dmgType:def.dmgType})},i*90));
  sfx("arrow");return done();
 }
 if(id==="pyromancer"||id==="cryomancer"){
  const cands=monstersNear(mn.x,mn.y,def.range+60,false);
  if(cands.length<3)return false;
  let best=cands[0],bestN=-1;
  cands.forEach(c=>{const n=monstersNear(c.x,c.y,105,false).length;
   if(n>bestN){bestN=n;best=c}});
  if(id==="pyromancer"){
   fx("explosions/big-explosion",best.x,best.y-20,{scale:1.5,layer:2});
   fxPool("explosions",best.x,best.y-18,{scale:1.3,layer:2});
   monstersNear(best.x,best.y,isEvolvedMinion(mn)?160:112,false).slice().forEach(m=>
    damageMonster(m,percentOfInt(dmg,240),"fire",{burn:true,knock:24,source:"Tướng · "+def.name,dmgType:def.dmgType}));
   sfx("boom");
  }else{
   fx("ice/frost-nova",best.x,best.y,{scale:1.7,layer:2});
   fxPool("el_water",best.x,best.y-18,{scale:1.2,layer:2});
   monstersNear(best.x,best.y,isEvolvedMinion(mn)?170:118,false).slice().forEach(m=>
    damageMonster(m,percentOfInt(dmg,180),"ice",{slow:0.4,slowDur:2.4,freeze:isEvolvedMinion(mn)?0.65:0.35,source:"Tướng · "+def.name,dmgType:def.dmgType}));
   sfx("freeze");
  }
  return done();
 }
 if(id==="assassin"){
  const target=(G.boss&&!G.boss.dead)?G.boss:
   G.monsters.filter(m=>!m.dead&&!m.fly)
   .sort((a,b)=>b.hp-a.hp)[0];
  if(!target)return false;
  fxPool("dash",mn.x,mn.y-18,{scale:0.9,layer:2});
  mn.x=target.x+(target.x<CX?-30:30);mn.y=target.y+8;mn.stealthT=isEvolvedMinion(mn)?2.6:1.4;
  fx("shadow/shadow-step",mn.x,mn.y-16,{scale:1.2,layer:2});
  fx(def.fx,target.x,target.y-20,{scale:1.4,layer:2});
  damageMonster(target,percentOfInt(dmg,300),"shadow",{critBonusPercent:100,pierce:true,source:"Tướng · "+def.name,dmgType:def.dmgType});
  sfx("crit");return done();
 }
 if(id==="knight"){
  const chosen=chooseMinionTarget(mn,guard,def.range+170,Object.values(G.minions));
  const target=chosen.target&&
   Math.hypot(chosen.target.x-mn.x,chosen.target.y-mn.y)<=def.range+170
   ?chosen.target:nearestMonster(mn.x,mn.y,def.range+170,false);
  if(!target||mn.dashT>0)return false;
  /* lao skill giữ nguyên sát thương tuyệt đối: 240% trên sát
     thương cũ = 120% trên sát thương đã buff x2 (0.1.43) */
  mn.dashT=0.8;mn.dashPercent=120;mn.dashHit=new Set();
  const a=Math.atan2(target.y-mn.y,target.x-mn.x);
  mn.dashDx=Math.cos(a)*620;mn.dashDy=Math.sin(a)*620;mn.face=mn.dashDx>=0?1:-1;
  fxPool("dash",mn.x,mn.y-16,{scale:1.3,layer:2});
  sfx("arrow");return done();
 }
 if(id==="priest"){
  const hurt=list.filter(o=>o.alive&&o.hp<o.maxHp*0.72);
  if(!hurt.length&&G.hp>G.maxHp*0.85)return false;
  fx("holy/healing-rain",CX,CY-30,{scale:1.8,layer:2});
  /* skill hồi máu giữ nguyên tuyệt đối (0.1.43): máu Tướng đã
     x2 nên 50% cũ = 25% máu tối đa mới, hồi tháp chia lại
     hệ số buff trong minionHealAmount */
  list.forEach(o=>{if(o.alive){o.hp=Math.min(o.maxHp,o.hp+percentOfInt(o.maxHp,25));
   fxPool("heal",o.x,o.y-30,{scale:0.95,layer:2})}});
  healTower(minionHealAmount(45,mn.level)/MINION_POWER_MUL
   *(isEvolvedMinion(mn)?2:1));
  sfx("heal");return done();
 }
 if(id==="golem"){
  if(near120.length<2)return false;
  fx("impacts/ground-slam",mn.x,mn.y,{scale:1.9,layer:2});
  fxPool("el_wind",mn.x,mn.y-16,{scale:1.4,layer:2});
  monstersNear(mn.x,mn.y,isEvolvedMinion(mn)?205:148,false).slice().forEach(m=>
   damageMonster(m,percentOfInt(dmg,240),"nature",{knock:52,stun:1.2,source:"Tướng · "+def.name,dmgType:def.dmgType}));
  G.shake=Math.max(G.shake,save.settings.shake?4:0);sfx("boom");
  return done();
 }
 if(id==="dragon"){
  const chosen=chooseMinionTarget(mn,guard,def.range+110,Object.values(G.minions));
  const target=chosen.target&&
   Math.hypot(chosen.target.x-mn.x,chosen.target.y-mn.y)<=def.range+110
   ?chosen.target:nearestMonster(mn.x,mn.y,def.range+110,true);
  if(!target)return false;
  const baseA=Math.atan2(target.y-mn.y,target.x-mn.x);
  fx("fire/fire-breath",mn.x+Math.cos(baseA)*70,mn.y+Math.sin(baseA)*70-14,
   {scale:1.7,layer:2,flip:Math.cos(baseA)<0});
  if(G.mapChest&&Math.hypot(G.mapChest.x-mn.x,G.mapChest.y-mn.y)<=(isEvolvedMinion(mn)?345:255))
   damageMonster(G.mapChest,percentOfInt(dmg,220),"fire",{source:"Tướng · "+def.name,dmgType:def.dmgType});
  G.monsters.slice().forEach(m=>{
   if(m.dead)return;
   const d=Math.hypot(m.x-mn.x,m.y-mn.y);if(d>(isEvolvedMinion(mn)?345:255))return;
   let da=Math.atan2(m.y-mn.y,m.x-mn.x)-baseA;
   while(da>Math.PI)da-=Math.PI*2;while(da<-Math.PI)da+=Math.PI*2;
   if(Math.abs(da)<0.62)damageMonster(m,percentOfInt(dmg,220),"fire",{burn:true,source:"Tướng · "+def.name,dmgType:def.dmgType});
  });
  sfx("boom");return done();
 }
 return false;
}
function updateMinions(dt){
 const list=Object.values(G.minions);
 /* tách tướng chồng nhau */
 for(let i=0;i<list.length;i++)for(let j=i+1;j<list.length;j++){
  const a=list[i],b=list[j];
  if(!a.alive||!b.alive)continue;
  const dx=b.x-a.x,dy=b.y-a.y,d=Math.hypot(dx,dy);
  if(d>0&&d<34){const push=(34-d)/2*dt*3;
   a.x-=dx/d*push;a.y-=dy/d*push;b.x+=dx/d*push;b.y+=dy/d*push}
 }
 list.forEach((mn,idx)=>{
  if(!mn.alive){
   mn.respawnT-=dt;
   if(mn.respawnT<=0){
    mn.alive=true;mn.hp=mn.maxHp;mn.armor=mn.maxArmor||0;mn.retreat=false;
    mn.x=CX+rand(-36,36);mn.y=CY+rand(-6,36);
    fx("holy/revive-pillar",mn.x,mn.y,{scale:1.2,layer:2});
    fxPool("summon",mn.x,mn.y-16,{scale:1,layer:2});
    if(G.balanceLog)G.balanceLog.minions.push({t:Math.ceil(G.time),
     name:mn.def.name,action:"hồi sinh"});
    logEvent("minion_respawn",{detail:mn.def.name+" hồi sinh"});
    sfx("summon");
   }
   return;
  }
  mn.flash=Math.max(0,mn.flash-dt);mn.timer-=dt;
  /* bị Boss dậm đẩy lùi (0.1.38): văng ra xa rồi tắt dần,
     AI vẫn kéo Tướng quay lại vị trí sau khi hết lực đẩy */
  if(mn.kbT>0){
   mn.kbT-=dt;
   mn.x=clamp(mn.x+(mn.kbX||0)*dt,30,W-30);
   mn.y=clamp(mn.y+(mn.kbY||0)*dt,60,H-30);
   const decay=Math.pow(0.02,dt);
   mn.kbX=(mn.kbX||0)*decay;mn.kbY=(mn.kbY||0)*decay;
  }
  mn.skillCdT=Math.max(0,(mn.skillCdT||0)-dt);
  mn.shieldT=Math.max(0,(mn.shieldT||0)-dt);
  mn.stealthT=Math.max(0,(mn.stealthT||0)-dt);
  mn.buffT-=dt;
  if(mn.buffT<=0){mn.buffT=rand(5,9);
   if(monstersNear(mn.x,mn.y,260,mn.def.canFly).length)
    fxPool("status",mn.x,mn.y-26,{scale:0.7,layer:2,alpha:0.9,life:1.1})}
  /* Đại Giáo Chủ: hào quang hồi máu cho mọi Tướng mỗi 2 giây */
  if(mn.def.id==="priest"&&isEvolvedMinion(mn)){
   mn.auraT=(mn.auraT||0)-dt;
   if(mn.auraT<=0){mn.auraT=2;
    list.forEach(o=>{if(o.alive&&o.hp<o.maxHp){
     o.hp=Math.min(o.maxHp,o.hp+percentOfInt(o.maxHp,6));
     if(Math.random()<0.5)fxPool("heal",o.x,o.y-34,{scale:0.7,layer:2})}});}
  }
  const def=mn.def,dmg=minionDmg(mn);
  const guard=minionGuardPoint(mn,idx,list.length);
  /* tuần tra: vài giây đổi vị trí quanh hướng canh, không đứng ì một chỗ */
  mn.patrolT-=dt;
  if(mn.patrolT<=0){mn.patrolT=rand(2.5,4.5);
   mn.patrolA=rand(-0.42,0.42);mn.patrolR=rand(-24,30)}
  /* rồng con: có boss/quái nguy hiểm thì bay thẳng sang tấn công,
     không boss mới bay vòng quanh tháp */
  if(def.behavior==="dragon"){
   const chosen=chooseMinionTarget(mn,guard,def.range+70,list);
   mn.aiTarget=chosen.target;
   if(chosen.priority&&chosen.target){
    const dest=minionApproachPoint(mn,chosen.target,idx);
    moveMinion(mn,dest.x,dest.y,dt,1.08);
    mn.orbitA=Math.atan2(mn.y-CY,mn.x-CX);
   }else if(chosen.moveTo){
    moveMinion(mn,chosen.moveTo.x,chosen.moveTo.y-26,dt,1.08);
    mn.orbitA=Math.atan2(mn.y-CY,mn.x-CX);
   }else{
    mn.orbitA+=dt*0.55;
    const r=clamp(Math.min(W,H)*0.235,84,190)+86;
    mn.x=CX+Math.cos(mn.orbitA)*r;mn.y=CY+Math.sin(mn.orbitA)*r*0.82-26;
    /* độ lệch do Boss dậm đẩy lùi, tự thu về quỹ đạo bay */
    if(mn.kbOx||mn.kbOy){
     mn.x+=mn.kbOx||0;mn.y+=mn.kbOy||0;
     const decay=Math.pow(0.05,dt);
     mn.kbOx=(mn.kbOx||0)*decay;mn.kbOy=(mn.kbOy||0)*decay;
     if(Math.abs(mn.kbOx)<1)mn.kbOx=0;
     if(Math.abs(mn.kbOy)<1)mn.kbOy=0;
    }
    mn.face=Math.cos(mn.orbitA)>=0?-1:1;
   }
   if(mn.skillCdT<=0&&castMinionSkill(mn,list,guard))return;
   if(mn.timer<=0){
    const target=chosen.target&&
     Math.hypot(chosen.target.x-mn.x,chosen.target.y-mn.y)<=def.range+70
     ?chosen.target:nearestMonster(mn.x,mn.y,def.range+70,true);
    if(target){
     mn.timer=def.rate;
     fx("fire/fire-breath",target.x,target.y-14,{scale:1.05,layer:2,flip:target.x<mn.x});
     G.monsters.slice().forEach(m=>{
      if(!m.dead&&Math.hypot(m.x-target.x,m.y-target.y)<=74)
       damageMonster(m,dmg,"fire",{burn:true,source:"Tướng · "+def.name,dmgType:def.dmgType});
     });
     sfx("boom");
    }else mn.timer=0.2;
   }
   return;
  }
  /* ----- AI rút lui: yếu máu chạy về gần tháp, nhử quái vào tầm tháp,
     hồi máu khi ở gần tháp, khỏe lại mới ra đánh tiếp ----- */
  const retreatAt=def.retreatAt||0.35;
  if(!mn.retreat&&mn.hp<mn.maxHp*retreatAt){
   mn.retreat=true;
   fxPool("emotes",mn.x,mn.y-58,{scale:0.8,layer:3});
  }
  if(mn.retreat){
   const rallyA=guard.angle;
   const rally={x:CX+Math.cos(rallyA)*72,y:CY+Math.sin(rallyA)*72+18};
   moveMinion(mn,rally.x,rally.y,dt,1.18);
   const dCastle=Math.hypot(mn.x-CX,mn.y-CY);
   if(dCastle<165){ /* ở gần tháp: hồi 11% máu tối đa/giây (đã buff x2 từ 5,5%) */
    mn.retreatHealAcc=(mn.retreatHealAcc||0)+mn.maxHp*110/1000*dt;
    const whole=Math.floor(mn.retreatHealAcc);
    if(whole>0){mn.retreatHealAcc-=whole;
     mn.hp=Math.min(mn.maxHp,mn.hp+whole)}
    if(Math.random()<dt*1.6)fxPool("heal",mn.x,mn.y-30,{scale:0.7,layer:2});
   }else mn.retreatHealAcc=0;
   if(mn.hp>=mn.maxHp*0.78){mn.retreat=false;
    }
   return;
  }
  /* skill riêng tự kích hoạt khi đủ điều kiện */
  if(def.skill&&mn.skillCdT<=0&&castMinionSkill(mn,list,guard)
   &&def.behavior!=="charger")return;
  /* mục sư hồi máu */
  if(def.behavior==="healer"){
   const hurt=list.filter(o=>o.alive&&o!==mn&&o.hp<o.maxHp*0.92)
    .sort((a,b)=>a.hp/a.maxHp-b.hp/b.maxHp)[0];
   let dest=guard;
   if(hurt){
    const dx=CX-hurt.x,dy=CY-hurt.y,d=Math.hypot(dx,dy)||1;
    dest={x:hurt.x+dx/d*58,y:hurt.y+dy/d*58+18};
   }else if(G.boss&&!G.boss.dead){
    const dx=CX-G.boss.x,dy=CY-G.boss.y,d=Math.hypot(dx,dy)||1;
    dest={x:G.boss.x+dx/d*190,y:G.boss.y+dy/d*190+24};
   }
   mn.aiTarget=hurt||G.boss||null;
   moveMinion(mn,dest.x,dest.y,dt);
   if(mn.timer<=0){
    mn.timer=def.rate;
    if(hurt){hurt.hp=Math.min(hurt.maxHp,hurt.hp+minionHealAmount(30,mn.level)*(isEvolvedMinion(mn)?2:1));
     fxPool("heal",hurt.x,hurt.y-30,{scale:0.9,layer:2});sfx("heal")}
    else if(G.hp<G.maxHp||Object.values(G.towers).some(t=>t.hp<t.maxHp)){healTower(minionHealAmount(6,mn.level)*(isEvolvedMinion(mn)?2:1));
     const hurtT=Object.values(G.towers).filter(t=>t.hp<t.maxHp)
      .sort((a,b)=>a.hp/a.maxHp-b.hp/b.maxHp)[0];
     if(hurtT){hurtT.hp=Math.min(hurtT.maxHp,hurtT.hp+minionHealAmount(20,mn.level)*(isEvolvedMinion(mn)?2:1));
      fxPool("crafting",hurtT.x,hurtT.y-34,{scale:0.8,layer:2})}
     if(Math.random()<0.5)fxPool("el_water",CX,CY-50,{scale:0.8,layer:2})}
   }
   return;
  }
  /* sát thủ biến mất ra sau lưng quái máu cao nhất (trong bán kính hoạt động) */
  if(def.behavior==="assassin"&&mn.timer<=0){
   const target=(G.boss&&!G.boss.dead)?G.boss:
    G.monsters.filter(m=>!m.dead&&!m.fly)
    .sort((a,b)=>b.hp-a.hp)[0];
   mn.aiTarget=target;
   if(target){
    mn.timer=def.rate;
    fxPool("dash",mn.x,mn.y-18,{scale:0.9,layer:2});
    mn.x=target.x+(target.x<CX?-30:30);mn.y=target.y+8;
    fx("shadow/shadow-step",mn.x,mn.y-16,{scale:1,layer:2});
    fx(def.fx,target.x,target.y-20,{scale:1.15,layer:2});
    damageMonster(target,dmg,"shadow",{critBonusPercent:100,pierce:true,source:"Tướng · "+def.name,dmgType:def.dmgType});
    sfx("crit");
    return;
   }
  }
  /* kỵ sĩ lao húc */
  if(def.behavior==="charger"){
   if(mn.dashT>0){
    mn.dashT-=dt;
    mn.x+=mn.dashDx*dt;mn.y+=mn.dashDy*dt;
    if(Math.random()<dt*16)fxPool("movement",mn.x,mn.y-8,{scale:0.65,layer:1,alpha:0.85});
    if(G.mapChest&&!mn.dashHit.has(G.mapChest)&&
     Math.hypot(G.mapChest.x-mn.x,G.mapChest.y-mn.y)<52){
     mn.dashHit.add(G.mapChest);
     damageMonster(G.mapChest,percentOfInt(dmg,mn.dashPercent||100),"wind",
      {source:"Tướng · "+def.name,dmgType:def.dmgType});
    }
    G.monsters.slice().forEach(m=>{
     if(!m.dead&&!m.fly&&Math.hypot(m.x-mn.x,m.y-mn.y)<52&&!mn.dashHit.has(m)){
      mn.dashHit.add(m);
      fx(def.fx,m.x,m.y-18,{scale:1,layer:2});
      damageMonster(m,percentOfInt(dmg,mn.dashPercent||100),"wind",
       {knock:(mn.dashPercent||100)>100?76:58,stun:(mn.dashPercent||100)>100?0.8:0.4,source:"Tướng · "+def.name,dmgType:def.dmgType});
     }
    });
    if(mn.dashT<=0)mn.dashPercent=100;
    return;
   }
   const chosen=chooseMinionTarget(mn,guard,def.range+130,list);
   const target=chosen.target;
   mn.aiTarget=target;
   if(target&&mn.timer<=0&&
    Math.hypot(target.x-mn.x,target.y-mn.y)<=def.range+130){
    mn.timer=def.rate;mn.dashT=0.55;mn.dashPercent=100;mn.dashHit=new Set();
    const a=Math.atan2(target.y-mn.y,target.x-mn.x);
    mn.dashDx=Math.cos(a)*560;mn.dashDy=Math.sin(a)*560;mn.face=mn.dashDx>=0?1:-1;
    fxPool("dash",mn.x,mn.y-16,{scale:1,layer:2});
    sfx("arrow");
    return;
   }
   if(target){
    const dest=minionApproachPoint(mn,target,idx);
    moveMinion(mn,dest.x,dest.y,dt,1.05);
   }else moveMinion(mn,guard.x,guard.y,dt);
   return;
  }
  /* các tướng còn lại: boss/quái nguy hiểm ưu tiên toàn bản đồ,
     quái thường giữ hướng canh để tự chia hướng */
  const seekRange=def.range>100?def.range:300;
  const chosen=chooseMinionTarget(mn,guard,seekRange,list);
  const target=chosen.target;
  mn.aiTarget=target;
  if(!target){moveMinion(mn,guard.x,guard.y,dt);return}
  const d=Math.hypot(target.x-mn.x,target.y-mn.y);
  mn.face=target.x>=mn.x?1:-1;
  /* tướng bắn xa: quái áp sát thì lùi về phía tháp giữ khoảng cách */
  if(def.range>100&&d<78){
   const a=Math.atan2(mn.y-CY,mn.x-CX);
   moveMinion(mn,CX+Math.cos(a)*120,CY+Math.sin(a)*120,dt);
   if(mn.timer>0)return;
  }else if(d>def.range){
   const dest=minionApproachPoint(mn,target,idx);
   moveMinion(mn,dest.x,dest.y,dt,chosen.priority?1.08:1);
   return;
  }
  if(mn.timer>0)return;
  mn.timer=def.rate;
  if(def.behavior==="melee"||def.behavior==="tank"||def.behavior==="golem"){
   const fxId=Math.random()<0.4?fxPick("melee"):def.fx;
   fx(fxId,target.x,target.y-18,{scale:def.behavior==="golem"?1.45:1,layer:2,flip:mn.face<0});
   if(def.behavior==="golem"){
    fx("impacts/ground-slam",mn.x,mn.y,{scale:1.35,layer:1});
    G.monsters.slice().forEach(m=>{
     if(!m.dead&&!m.fly&&Math.hypot(m.x-mn.x,m.y-mn.y)<=def.range+(isEvolvedMinion(mn)?72:26))
      damageMonster(m,dmg,"nature",{knock:30,stun:0.7,source:"Tướng · "+def.name,dmgType:def.dmgType});
    });
    if(target.isChest)damageMonster(target,dmg,"nature",{source:"Tướng · "+def.name,dmgType:def.dmgType});
    G.shake=Math.max(G.shake,save.settings.shake?3:0);sfx("boom");
   }else{
    G.monsters.slice().forEach(m=>{
     if(!m.dead&&!m.fly&&Math.hypot(m.x-target.x,m.y-target.y)<=(isEvolvedMinion(mn)?96:58))
      damageMonster(m,m===target?dmg:percentOfInt(dmg,60),def.el,
       {critBonusPercent:isEvolvedMinion(mn)?25:0,source:"Tướng · "+def.name,dmgType:def.dmgType});
    });
    if(target.isChest)damageMonster(target,dmg,def.el,{source:"Tướng · "+def.name,dmgType:def.dmgType});
    sfx("hit");
   }
  }else if(def.behavior==="aoe"){
   fireProjectile(mn.x,mn.y-36,target,{dmg,el:"fire",splash:def.splash+(isEvolvedMinion(mn)?42:0),
    burn:isEvolvedMinion(mn),projFx:def.proj,hitFx:def.hit,source:"Tướng · "+def.name,dmgType:def.dmgType});
  }else if(def.behavior==="slowShot"){
   fireProjectile(mn.x,mn.y-36,target,{dmg,el:"ice",splash:def.splash+(isEvolvedMinion(mn)?36:0),
    slow:isEvolvedMinion(mn)?0.38:0.55,projFx:def.proj,hitFx:def.hit,source:"Tướng · "+def.name,dmgType:def.dmgType});
  }else{ /* ranged: Xạ Thần bắn 2 mũi mỗi đòn */
   fireProjectile(mn.x,mn.y-36,target,{dmg,el:def.el,projFx:def.proj,hitFx:def.hit,source:"Tướng · "+def.name,dmgType:def.dmgType});
   if(isEvolvedMinion(mn)){
    const t2=nearestMonster(mn.x,mn.y,def.range+40,true);
    if(t2)fireProjectile(mn.x+14,mn.y-44,t2,{dmg,el:def.el,projFx:def.proj,hitFx:def.hit,source:"Tướng · "+def.name,dmgType:def.dmgType});
   }
  }
 });
}
function moveMinion(mn,tx,ty,dt,speedMul){
 const dx=tx-mn.x,dy=ty-mn.y,d=Math.hypot(dx,dy);
 if(d<6)return;
 const sp=mn.def.speed*(speedMul||1);
 mn.x+=dx/d*Math.min(d,sp*dt);mn.y+=dy/d*Math.min(d,sp*dt);
 mn.face=dx>=0?1:-1;mn.wob=(mn.wob||0)+dt*9;
 mn.stepT-=dt;
 if(mn.stepT<=0){mn.stepT=0.42;
  if(Math.random()<0.6)fx("movement/footstep-puff",mn.x,mn.y,{scale:0.5,layer:0,alpha:0.7})}
}
