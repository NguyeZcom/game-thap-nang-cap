/* units/minions.js: tướng/lính: vòng đời, máu, hồi sinh, AI thông minh, skill riêng
   AI: yếu máu chạy về gần tháp nhử quái vào tầm tháp + hồi máu rồi ra đánh tiếp;
   không đi quá bán kính hoạt động; không đứng yên lâu (tuần tra quanh hướng canh);
   mỗi loại tướng có skill riêng tự kích hoạt theo cooldown (khai trong units-data). */
"use strict";
/* ----- NÂNG CẤP TƯỚNG: SCALE = 75% SCALE THÁP (0.1.103) -----
   Ngài chốt (hủy mốc 25% trước đó): giá cây, scale chỉ số
   và giá tiền Tướng khoảng 75% tháp (thấp hơn 25%). Tháp
   cộng trên gốc theo lần nâng:
   +50 · +110 · +180 · +260 · +350 · +450 · +560 · +680 ·
   +810 · +1000% (tiến hoá x2 => chuỗi 2.200%).
   Tướng cộng đúng 75% các mốc đó:
   +37,5 · +82,5 · +135 · +195 · +262,5 · +337,5 · +420 ·
   +510 · +607,5 · +750% (tiến hoá x2 => chuỗi 1.700%).
   Lần nâng k (1-9) cộng (40+10k)x75% của chỉ số gốc; lần
   nâng tiến hoá bù đủ để tổng cộng đúng +750% trên gốc.
   Mặc định Tướng Tiến hoá đúng Lv10 sau 9 lần nâng, cấp
   tối đa Lv10. Nhánh Tiến Hoá Sớm giảm mốc xuống Lv9, Lv8
   hoặc Lv7 (8, 7 hoặc 6 lần nâng), vẫn bù đủ tổng +750%.
   Tầm đánh scale theo độ phát triển: tháp +10 tầm/cấp
   (+50 khi biến hình) thì Tướng tay dài +7,5 tầm/cấp
   (+37,5 tiến hoá) = 75%, Tướng cận chiến/tay ngắn chỉ
   +5 tầm/cấp (+25 tiến hoá) = 50% (minionRangeFor).
   Áp dụng nhất quán cho sát thương, máu, hồi máu, giáp của
   Tướng; thẻ dự báo dùng đúng các hàm này nên khớp số thật. */
const MINION_EVO_TOTAL_PERCENT=750;
/* BUFF SỨC MẠNH TƯỚNG x2 (0.1.43 Ngài chốt): sát thương đòn
   thường, máu tối đa (minionMaxHp) và hồi máu thường của Mục
   Sư đều gấp đôi hiện tại, ở mọi cấp kể cả tiến hoá. SKILL
   RIÊNG TÍNH SAU: sát thương/hồi máu tuyệt đối của skill giữ
   nguyên như trước buff (castMinionSkill chia lại hệ số này,
   lao skill Kỵ Sĩ 240% -> 120% trên sát thương mới, hồi máu
   skill Mục Sư 50% -> 25% máu tối đa mới) cho tới khi Ngài
   chốt lại số skill. */
const MINION_POWER_MUL=3.2;
/* Cổ Vật Tiến Hoá Tướng: cộng +1 cấp khởi điểm khi gọi Tướng mới theo phẩm chất (giữ nguyên trần Lv10, tương thích 100% kỹ năng & nhiệm vụ Lv10) */
function minionRelicStartBonus(def){
 const early=(typeof relicLevel==="function")?relicLevel("relic_hero_evo"):0;
 if(!early||!def)return 0;
 const tier=(def.def&&def.def.tier)||def.tier||"common";
 return ((tier==="common"&&early>=1)||(tier==="rare"&&early>=2)||(tier==="epic"&&early>=3))?1:0;
}
function minionEvoThreshold(def){return 9;}
const minionMaxLevel=def=>MINION_MAX_LEVEL;
const MINION_MAX_LEVEL=10; /* cấp tối đa mặc định, Tiến hoá Lv10 */
const minionUpgradePercent=upgradeNo=>(40+10*upgradeNo)*0.75; /* lần 1-9, 75% tháp */
function minionAddedPercentTotal(level,def){
 const ups=Math.max(0,Math.floor(level||1)-1);
 if(ups>=minionEvoThreshold(def))return MINION_EVO_TOTAL_PERCENT;
 let total=0;
 for(let k=1;k<=ups;k++)total+=minionUpgradePercent(k);
 return total;
}
/* phần trăm trên gốc mà lần nâng tiếp theo cộng thêm */
function minionNextUpgradeAdded(level,def){
 return minionAddedPercentTotal((level||1)+1,def)-minionAddedPercentTotal(level,def);
}
function minionChainPercent(level,def){
 let v=100+minionAddedPercentTotal(level,def);
 if((level||1)>=minionMaxLevel(def))v=percentOfInt(v,200); /* tiến hoá x2 */
 return v;
}
const isEvolvedMinion=mn=>!!mn&&(mn.level||1)>=minionMaxLevel(mn.def);
/* Tầm đánh Tướng scale theo cấp (0.1.103, Ngài chốt): tháp
   +10 tầm/cấp, +50 biến hình; Tướng tay dài (tầm gốc >100)
   tăng 75% mức đó: +7,5/cấp, +37,5 tiến hoá; Tướng cận
   chiến/tay ngắn (tầm gốc <=100) chỉ 50%: +5/cấp, +25 tiến
   hoá. Tháp tăng 100 tầm thì Tướng tay dài tăng 75 tầm,
   tay ngắn tăng 50 tầm. */
function minionRangeFor(def,level){
 const melee=def.range<=100;
 const per=melee?5:7.5;
 const ups=Math.max(0,Math.min(9,(level||1)-1));
 const rangeMul=(100+(typeof treeFx==="function"?(treeFx().minionRangePct||0):0))/100;
 return Math.round((def.range+per*ups+
  ((level||1)>=minionMaxLevel(def)?(melee?25:37.5):0))*rangeMul);
}
function minionRange(mn){
 const base=minionRangeFor(mn.def,mn.level);
 const mul=(typeof desertHeroRangeMul==="function"?desertHeroRangeMul(mn.def):1)*
  (typeof resonanceStatMul==="function"?resonanceStatMul("hero",mn.def.id):1)*
  (mn&&mn.divineGoldT>0?2.0:1);
 return mul===1?base:Math.max(24,Math.round(base*mul));
}
/* 0.1.100 (Ngài chốt): Tướng đạt Lv10 chắc chắn Tiến hoá
   (unitStage/minionEvoAsset cố định theo cấp, không may rủi)
   và có nội tại ẩn x2 vàng + x2 EXP rơi ra khi chính Tướng đó
   kết liễu quái. Nội tại KHÔNG hiển thị ở bất kỳ đâu trong
   game: không thẻ, sổ tay, tooltip hay banner. Dưới Lv10
   (kể cả tiến hoá sớm Lv8-9) không có nội tại này. */
function isLv10KillerSource(source){
 if(!G||!source||!String(source).startsWith("Tướng · "))return false;
 const name=String(source).slice(8);
 const def=MINIONS.find(m=>m.name===name);
 const mn=def&&G.minions[def.id];
 return !!(mn&&(mn.level||1)>=10);
}
function minionDamageFor(def,level,percent){
 if(!def.dmg)return 0;
 const v=percentOfInt(def.dmg,minionChainPercent(level,def));
 /* Tướng kế thừa thêm 35% phần tăng trưởng vượt 100% của nút lõi Tháp để cuối Map 2-3 không bị tụt xuống <1% DPS */
 const towerSpill=(percent==null&&typeof G!=="undefined"&&G&&G.towerDmgPercent>100)
  ?Math.round((G.towerDmgPercent-100)*0.35):0;
 const effPct=(percent==null?G.minionDmgPercent:percent)+towerSpill;
 return Math.round(percentOfInt(v,effPct)*MINION_POWER_MUL);
}
function minionDmg(mn){
 const base=minionDamageFor(mn.def,mn.level);
 let mul=(typeof desertHeroDmgMul==="function"?desertHeroDmgMul(mn.def):1)*
  (typeof frostHeroDmgMul==="function"?frostHeroDmgMul(mn.def):1)*
  (typeof resonanceStatMul==="function"?resonanceStatMul("hero",mn.def.id):1);
 if(mn.bardBuffT>0)mul*=(mn.bardDmgMul||1.15);
 if(G&&G.ttFrenzyT>0)mul*=1.20;
 if(mn&&mn.divineGoldT>0)mul*=2.0;
 return mul===1?base:Math.max(1,Math.round(base*mul));
}
/* hồi máu thường của Tướng theo cùng chuỗi nâng cấp, nhân 2
   hồi phục rồi nhân tiếp buff sức mạnh x2 (0.1.43) */
function minionHealAmount(base,level,heroId){
 const resMul=(heroId&&typeof resonanceStatMul==="function")?resonanceStatMul("hero",heroId):1;
 const hDef=heroId&&typeof MINIONS!=="undefined"?MINIONS.find(m=>m.id===heroId):null;
 return Math.round(percentOfInt(base,minionChainPercent(level,hDef))*2*MINION_POWER_MUL*resMul);
}
function minionRespawnTime(){
 /* nút 311 (0.1.105, Ngài chốt "12s" + "2s tối thiểu"):
    chưa nâng 12 giây, 5 cấp giảm đều 2 giây/cấp xuống tối
    thiểu 2 giây; thẻ trong trận trừ thêm cũng không dưới
    2 giây */
 const base=(typeof treeFx==="function")?treeFx().respawnSec:12;
 return Math.max(2,base-((G&&G.respawnCut)||0));
}
function minionLeash(){return clamp(Math.min(W,H)*0.44,250,400)}
/* Tìm tháp phụ đang bị đánh liên tục / bị vây cần Tướng sang cover */
function findDistressedTower(){
 const towers=Object.values(G.towers||{}).filter(t=>t&&t.hp>0);
 if(!towers.length)return null;
 let best=null,bestScore=0;
 for(const t of towers){
  const recentHit=(G.time-(t.lastHitT||-99))<=2.5;
  const nearby=typeof gridQueryRadius==="function"?gridQueryRadius(t.x,t.y,155):G.monsters.filter(m=>!m.dead&&((m.x-t.x)*(m.x-t.x)+(m.y-t.y)*(m.y-t.y))<=155*155);
  if(!nearby.length)continue;
  const hpRatio=t.hp/Math.max(1,t.maxHp);
  if(!recentHit&&hpRatio>=0.82&&nearby.length<3)continue;
  const score=(1-hpRatio)*140+(recentHit?65:0)+nearby.length*22;
  if(score>bestScore){bestScore=score;best={t,nearby,hpRatio,recentHit,score}}
 }
 return best;
}
/* điểm canh: hướng được giao + tuần tra chậm, đổi vị trí vài giây một lần;
   nếu có tháp phụ đang bị đánh liên tục, điểm canh tự dồn sang cover tháp đó */
function minionGuardPoint(mn,idx,n){
 /* portal đang mở: điểm canh dồn về hướng portal, tỏa nhẹ theo
    thứ tự tướng để không chồng nhau một điểm */
 if(G.portal){
  const a=G.portal.angle+(idx-(n-1)/2)*0.34;
  const r=clamp(Math.min(W,H)*0.235,84,190)+66;
  return{x:CX+Math.cos(a)*r,y:CY+Math.sin(a)*r,angle:a};
 }
 const hot=findDistressedTower();
 if(hot&&hot.t){
  const ta=Math.atan2(hot.t.y-CY,hot.t.x-CX);
  const spread=(idx-(n-1)/2)*0.26;
  const a=ta+spread;
  const baseR=distFast(hot.t.x-CX,hot.t.y-CY);
  const r=mn.def&&mn.def.range>100?Math.max(76,baseR-18):baseR+34;
  return{x:CX+Math.cos(a)*r,y:CY+Math.sin(a)*r,angle:a};
 }
 const a=-Math.PI/2+(idx+0.5)*(Math.PI*2/Math.max(4,n))
  +Math.sin(G.time*0.11+idx*1.7)*0.26+(mn.patrolA||0);
 const r=clamp(Math.min(W,H)*0.235,84,190)+58+(mn.patrolR||0);
 return{x:CX+Math.cos(a)*r,y:CY+Math.sin(a)*r,angle:a};
}
function monstersNear(x,y,r){
 const out=typeof gridQueryRadius==="function"?gridQueryRadius(x,y,r):G.monsters.filter(m=>!m.dead&&((m.x-x)*(m.x-x)+(m.y-y)*(m.y-y))<=r*r);
 /* skill diện rộng của tướng cũng đánh trúng rương bản đồ trong vùng */
 if(G.mapChest&&!G.mapChest.dead&&((G.mapChest.x-x)*(G.mapChest.x-x)+(G.mapChest.y-y)*(G.mapChest.y-y))<=r*r)
  out.push(G.mapChest);
 return out;
}
/* AI chọn mục tiêu toàn bản đồ:
   - Có boss: mọi tướng tấn công tập trung boss, dù boss ở phía đối diện.
   - Không boss: quái gần lâu đài nhất là mối nguy chính; tướng gần mối
     nguy nhất tập trung xử lý, tướng còn lại giữ hướng canh của mình.
   - Tướng không có quái ở hướng canh thì chạy sang hướng đang có quái,
     không đứng yên bên trái khi quái dồn bên phải. */
function minionThreats(){
 return G.monsters.filter(m=>!m.dead)
  .sort((a,b)=>{
   if(!!a.boss!==!!b.boss)return a.boss?-1:1;
   const da=distFast(a.x-CX,a.y-CY),db=distFast(b.x-CX,b.y-CY);
   return da-db||b.hp-a.hp;
  });
}
function chooseMinionTarget(mn,guard,seekRange,list){
 const def=mn.def;
 const boss=G.boss&&!G.boss.dead?G.boss:null;
 if(boss)return{target:boss,priority:true,boss:true};
 const heroes=(list||Object.values(G.minions))
  .filter(o=>o.alive&&o.def.behavior!=="healer");
 /* số Tướng khác đã nhận một quái làm mục tiêu trong khung
    này: dùng để PHÂN BỔ, tránh cả đội dồn đánh cùng 1 quái
    (0.2.1, Ngài chốt) */
 const claimedBy=m=>heroes.reduce((n,o)=>
  n+(o!==mn&&o.aiTarget===m?1:0),0);
 const pickDistributed=(cands,nearX,nearY)=>{
  const scored=cands.map(m=>{
   const claimed=claimedBy(m);
   const cap=(m.giant||m.def.id==="ogre"||
    m.def.id==="stonegolem")?2:1;
   return{m,claimed,cap,
    score:distFast(m.x-nearX,m.y-nearY)+claimed*190-
     (m.giant?70:0)-Math.min(60,m.dmg||0)};
  }).sort((a,b)=>a.score-b.score);
  const free=scored.find(q=>q.claimed<q.cap);
  return (free||scored[0]||{}).m||null;
 };
 /* ƯU TIÊN QUÁI ĐANG TẤN CÔNG LÂU ĐÀI (0.2.1, Ngài chốt):
    quái đã chọn Lâu Đài làm mục tiêu và đã áp sát tường
    (cận chiến <=150px, tầm xa <=245px) mà nằm trong phạm vi
    gần của Tướng (seekRange quanh Tướng/điểm canh) thì Tướng
    xử lý trước mọi mối khác, nhưng chia nhau từng con. */
 const castleAttackers=G.monsters.filter(m=>{
  if(m.dead||m.boss||m.aggroKind!=="castle")return false;
  const dCastle=distFast(m.x-CX,m.y-CY);
  if(dCastle>(m.def.behavior==="ranged"?245:150))return false;
  return ((m.x-mn.x)*(m.x-mn.x)+(m.y-mn.y)*(m.y-mn.y))<=(seekRange+90)*(seekRange+90)||
   ((m.x-guard.x)*(m.x-guard.x)+(m.y-guard.y)*(m.y-guard.y))<=(seekRange+90)*(seekRange+90);
 });
 if(castleAttackers.length){
  const target=pickDistributed(castleAttackers,mn.x,mn.y);
  if(target)return{target,priority:true,castleGuard:true};
 }
 /* ƯU TIÊN COVER THÁP PHỤ ĐANG BỊ ĐÁNH LIÊN TỤC:
    khi một tháp bị quái bu đập trong khi tháp/hướng khác rỗi,
    Tướng (đặc biệt là Cung Thủ / tầm xa) chủ động cơ động sang
    bắn dọn đám quái quanh tháp bị đánh thay vì đứng yên bên rỗi. */
 const hotTower=findDistressedTower();
 if(hotTower&&hotTower.nearby.length){
  /* chỉ giữ vị trí hiện tại nếu ngay cạnh Tướng cũng đang có 1 tháp khác bị đánh */
  const ownHot=Object.values(G.towers||{}).some(t=>
   t&&t!==hotTower.t&&t.hp>0&&(G.time-(t.lastHitT||-99))<=2.5&&
   ((t.x-mn.x)*(t.x-mn.x)+(t.y-mn.y)*(t.y-mn.y))<=180*180);
  if(!ownHot){
   const target=pickDistributed(hotTower.nearby,hotTower.t.x,hotTower.t.y);
   if(target)return{target,priority:true,towerCover:hotTower.t};
  }
 }
 /* portal quái: ưu tiên tấn công quái từ portal / hướng portal,
    kể cả tướng đang canh hướng đối diện (trừ quái đã áp sát lâu
    đài ở hướng khác thì mối nguy sát nhà vẫn được xét trước) */
 const portalMons=G.monsters.filter(m=>!m.dead&&m.portal);
 if(portalMons.length||G.portal){
  const dangerNear=G.monsters.some(m=>!m.dead&&!m.portal&&
   ((m.x-CX)*(m.x-CX)+(m.y-CY)*(m.y-CY))<=190*190);
  if(!dangerNear){
   if(portalMons.length){
    const target=pickDistributed(portalMons,mn.x,mn.y);
    return{target,priority:true,portal:true};
   }
   return{target:null,priority:true,portal:true,moveTo:guard};
  }
 }
 const threats=minionThreats();
 if(!threats.length){
  /* không còn quái: tướng gần rương bản đồ quay sang đánh vỡ rương */
  const chest=G.mapChest&&!G.mapChest.dead?G.mapChest:null;
  if(chest&&(((chest.x-guard.x)*(chest.x-guard.x)+(chest.y-guard.y)*(chest.y-guard.y))<=(seekRange+120)*(seekRange+120)||
     ((chest.x-mn.x)*(chest.x-mn.x)+(chest.y-mn.y)*(chest.y-mn.y))<=(seekRange+120)*(seekRange+120)))
   return{target:chest,priority:false};
  return{target:null,priority:false};
 }
 const danger=threats[0];
 const dangerDistCastle=distFast(danger.x-CX,danger.y-CY);
 /* quái ở hướng canh: chọn phân bổ trong tầm seek, không
    phải mọi Tướng cùng khóa quái gần điểm canh nhất */
 const localCands=G.monsters.filter(m=>!m.dead&&
  (((m.x-guard.x)*(m.x-guard.x)+(m.y-guard.y)*(m.y-guard.y))<=seekRange*seekRange||
   ((m.x-mn.x)*(m.x-mn.x)+(m.y-mn.y)*(m.y-mn.y))<=seekRange*seekRange));
 const local=localCands.length
  ?pickDistributed(localCands,guard.x,guard.y):null;
 if(dangerDistCastle<=300){
  /* mối nguy sát Lâu Đài: các Tướng gần nhất chia nhau các
     quái sát Lâu Đài nhất, mỗi con 1 Tướng (quái to 2), thay
     vì 2-3 Tướng cùng dồn vào đúng 1 con như trước */
  const nearThreats=threats.filter(m=>
   ((m.x-CX)*(m.x-CX)+(m.y-CY)*(m.y-CY))<=320*320);
  const responders=heroes.slice().sort((a,b)=>
   dist2(a.x,a.y,danger.x,danger.y)-
   dist2(b.x,b.y,danger.x,danger.y));
  const myRank=responders.indexOf(mn);
  if(myRank>=0&&myRank<Math.max(1,nearThreats.length)){
   const target=pickDistributed(nearThreats,mn.x,mn.y);
   if(target)return{target,priority:true};
  }
  if(local)return{target:local,priority:false};
  const target=pickDistributed(nearThreats,mn.x,mn.y);
  if(target)return{target,priority:true};
 }
 if(local)return{target:local,priority:false};
 /* không có quái ở hướng canh: sang hướng quái gần lâu đài
    nhất, vẫn phân bổ theo số Tướng đã nhận */
 if(dangerDistCastle<=minionLeash()+240){
  const cands=threats.filter(m=>
   ((m.x-CX)*(m.x-CX)+(m.y-CY)*(m.y-CY))<=(dangerDistCastle+180)*(dangerDistCastle+180));
  const target=pickDistributed(cands,mn.x,mn.y);
  if(target)return{target,priority:true};
 }
 return{target:null,priority:false};
}
function minionApproachPoint(mn,target,idx){
 const def=mn.def;
 const dx=CX-target.x,dy=CY-target.y,d=distFast(dx,dy)||1;
 if(def.range>100){
  const keep=minionRange(mn)*0.82;
  return{x:target.x+dx/d*keep,y:target.y+dy/d*keep};
 }
 const a=Math.atan2(mn.y-target.y,mn.x-target.x)+(idx||0)*0.55;
 const keep=Math.min(30,minionRange(mn)*0.65);
 return{x:target.x+Math.cos(a)*keep,y:target.y+Math.sin(a)*keep};
}
/* ----- SKILL TƯỚNG Lv5 / Lv10 (0.1.101, Ngài chốt) -----
   Skill mở ở Lv5, bản mạnh ở Lv10 (tier 1 / tier 2). Dưới Lv5
   Tướng chỉ đánh thường. Cung Thủ + Sát Thủ là mẫu tấn công
   thường từ Lv5 (bắn nhiều mũi / phân bóng mỗi mục tiêu mới),
   không hồi chiêu riêng; 8 Tướng còn lại tung skill theo hồi
   chiêu khai trong units-data. */
function heroSkillTier(mn){
 /* bản mạnh theo mốc Tiến hoá thật: Lv10 mặc định, hoặc
    Lv9 khi đã nâng Di Vật Tiến Hoá Sớm */
 return (mn.level||1)>=minionMaxLevel(mn.def)?2:
  (mn.level||1)>=5?1:0;
}
/* ĐẠN XUYÊN THẤU (0.1.106, Ngài chốt): Tướng tay dài có đạn
   (Cung Thủ, Pháp Sư Lửa, Pháp Sư Băng) từ Lv3 trở lên đạn
   xuyên thêm mục tiêu phía sau: Lv3 xuyên +1, mỗi cấp từ
   Lv3 xuyên thêm +1 nữa (Lv4 +2, Lv5 +3, ... Lv10 +8,
   trúng tối đa 9 mục tiêu).
   Sát thương giảm dần 10% mỗi mục tiêu xuyên thấu
   (100/90/80/...), tối thiểu còn 30% sát thương gốc -
   phần chuỗi xuyên nằm ở updateProjectiles. */
function heroPierceCount(mn){
 const lv=mn.level||1;
 return lv>=3?lv-2:0;
}
/* Sát Thủ: mục tiêu là 1 trong 10 quái máu (máu + giáp) cao nhất */
function pickAssassinTarget(mn){
 const pool=G.monsters.filter(m=>!m.dead)
  .sort((a,b)=>((b.hp+(b.armor||0))-(a.hp+(a.armor||0))));
 if(!pool.length)return null;
 const top=pool.slice(0,10);
 return top[Math.floor(Math.random()*top.length)];
}
function clearAssassinClones(mn,fxOn){
 if(!G.assassinClones)return;
 G.assassinClones.forEach(c=>{
  if(c.owner===mn&&c.alive){c.alive=false;
   if(fxOn)fx("shadow/shadow-step",c.x,c.y-14,{scale:0.7,layer:2})}});
 G.assassinClones=G.assassinClones.filter(c=>c.alive);
}
/* bóng giả bị đánh: đỡ đúng 2 đòn rồi biến mất */
function damageAssassinClone(clone,amount,attacker){
 if(!clone||!clone.alive)return;
 /* bóng đỡ đúng 2 đòn bất kể nguồn: quái, Boss AOE, đạn
    hay vùng bẫy đều qua đây, không sập vòng trận */
 clone.hitsLeft--;clone.hp=clone.hitsLeft;clone.flash=0.09;
 clone.hitsTaken=(clone.hitsTaken||0)+1;
 fx("shadow/shadow-step",clone.x,clone.y-14,{scale:0.8,layer:2});
 if(clone.hitsLeft<=0){clone.alive=false;
  fx("shadow/shadow-step",clone.x,clone.y-14,{scale:0.95,layer:2});
  if(G.assassinClones)
   G.assassinClones=G.assassinClones.filter(c=>c.alive);
 }
}
/* Phân bóng vào mục tiêu mới: Lv5 bóng giả trước mặt địch
   (phía lâu đài) đỡ 2 đòn + gây 50% sát thương bản gốc, ảnh
   thật phía sau chí mạng 250% đòn đầu. Lv10 phân 4 ảnh 4 góc
   chém chữ thập, bóng gây 65%, chí mạng 350% ở 2 đòn đầu,
   né đòn 25% (damageMinion). Sát thương tính trên chỉ số
   hiện tại của Sát Thủ (minionDmg: cấp + thẻ + cây). */
function assassinEngage(mn,target){
 const def=mn.def,tier=heroSkillTier(mn);
 const full=minionDmg(mn);
 clearAssassinClones(mn,false);
 mn.assassinTarget=target;
 mn.assassinCritLeft=tier>=2?2:1;
 mn.assassinCritPercent=tier>=2?350:250;
 const dx=CX-target.x,dy=CY-target.y,d=distFast(dx,dy)||1;
 const ux=dx/d,uy=dy/d; /* hướng địch tiến về lâu đài = mặt trước */
 if(!G.assassinClones)G.assassinClones=[];
 const mkClone=(ox,oy)=>{
  const c={x:target.x+ox,y:target.y+oy,ox:ox,oy:oy,target:target,
   owner:mn,def:mn.def,id:"assassin",isClone:true,
   level:mn.level,alive:true,hitsLeft:2,hitsTaken:0,
   hp:2,maxHp:2,armor:0,maxArmor:0,bossHazardAcc:0,
   atkT:0.45,flash:0,face:target.x>=target.x+ox?1:-1,
   dmgPercent:tier>=2?65:50,born:G.time};
  G.assassinClones.push(c);
  fx("shadow/shadow-step",c.x,c.y-16,{scale:1,layer:2});
  return c;
 };
 if(tier>=2){
  const corners=[[-40,-30],[40,-30],[-40,30],[40,30]];
  corners.forEach(([ox,oy])=>mkClone(ox,oy));
  /* vết chém chữ thập rõ ràng nối 4 góc qua tâm mục tiêu */
  if(!G.slashFx)G.slashFx=[];
  G.slashFx.push({kind:"cross",x:target.x-52,y:target.y-52,
   x2:target.x+52,y2:target.y+52,x3:target.x+52,y3:target.y-52,
   x4:target.x-52,y4:target.y+52,t:0,dur:0.5});
  fx("melee/x-slash",target.x,target.y-20,{scale:1.9,layer:3});
 }else{
  mkClone(ux*44,uy*44+6); /* bóng giả trước mặt địch */
 }
 /* ảnh thật phía sau địch */
 fx("shadow/shadow-step",mn.x,mn.y-18,{scale:0.9,layer:2});
 mn.x=target.x-ux*44;mn.y=target.y-uy*44+6;
 mn.face=target.x>=mn.x?1:-1;mn.stealthT=0.6;
 fx("shadow/shadow-step",mn.x,mn.y-16,{scale:1.15,layer:2});
 fx(def.fx,target.x,target.y-20,{scale:1.35,layer:2});
 /* đòn đầu tiên luôn chí mạng đúng hệ số đã chốt */
 mn.assassinCritLeft--;
 damageMonster(target,full,"shadow",
  {forceCrit:true,critPercent:mn.assassinCritPercent,pierce:true,
   source:"Tướng · "+def.name,dmgType:def.dmgType});
 sfx("crit");
 if(target.dead){mn.assassinTarget=null;clearAssassinClones(mn,true)}
}
/* Rồng Con (v0.2.59, Ngài chốt): thiên thạch meteor-strike rơi
   ngay chân mục tiêu, nổ diện rộng nhỏ bán kính 48 nhưng sát
   thương cao (gốc 96, nhịp 1,6 giây). Sprite chạm đất ở khung
   7 (0,36 giây) nên sát thương nổ đúng lúc chạm đất. Viên có
   delay (skill) ngắm lại chân mục tiêu lúc bắt đầu rơi; mục
   tiêu chết trước thì chuyển sang quái gần điểm rơi nhất. */
const DRAGON_METEOR_R=48,DRAGON_METEOR_IMPACT_T=0.36;
function spawnDragonMeteor(q){
 let target=q.target;
 if(!target||target.dead)target=nearestMonster(q.x,q.y,280)||target;
 const ix=target&&!target.dead?target.x:q.x;
 const iy=target&&!target.dead?target.y:q.y;
 fx("fire/meteor-strike",ix,iy,{scale:q.scale,layer:2});
 if(!G.heroFxQueue)G.heroFxQueue=[];
 G.heroFxQueue.push({kind:"dragonMeteorImpact",
  t:DRAGON_METEOR_IMPACT_T,x:ix,y:iy,r:q.r,dmg:q.dmg,
  burn:q.burn,source:q.source});
}
function castDragonMeteor(target,amount,opts){
 opts=opts||{};
 if(!target)return;
 const q={kind:"dragonMeteor",t:opts.delay||0,target:target,
  x:target.x,y:target.y,r:opts.r||DRAGON_METEOR_R,dmg:amount,
  burn:!!opts.burn,scale:opts.scale||1.15,
  source:opts.source||"Tướng · Rồng Con"};
 if(q.t>0){
  if(!G.heroFxQueue)G.heroFxQueue=[];
  G.heroFxQueue.push(q);
 }else spawnDragonMeteor(q);
}
/* cập nhật bóng Sát Thủ + hàng chờ hiệu ứng skill + buff phụ */
function updateHeroSkillState(dt,list){
 if(G.heroFxQueue&&G.heroFxQueue.length){
  G.heroFxQueue.forEach(q=>q.t-=dt);
  const ready=G.heroFxQueue.filter(q=>q.t<=0);
  G.heroFxQueue=G.heroFxQueue.filter(q=>q.t>0);
  ready.forEach(q=>{
   if(q.kind==="meteor"){
    fx("fire/meteor-strike",q.x,q.y,{scale:1.25,layer:2});
    fx("fire/fire-pillar",q.x,q.y-14,{scale:1.1,layer:2});
    monstersNear(q.x,q.y,q.r,false).slice().forEach(m=>
     damageMonster(m,q.dmg,"fire",{burn:true,source:q.source,
      dmgType:"magic"}));
    sfx("boom");
   }else if(q.kind==="dragonMeteor"){
    spawnDragonMeteor(q);
   }else if(q.kind==="dragonMeteorImpact"){
    monstersNear(q.x,q.y,q.r,false).slice().forEach(m=>
     damageMonster(m,q.dmg,"fire",{burn:q.burn,
      source:q.source,dmgType:"magic"}));
    sfx("boom");
   }
  });
 }
 if(G.slashFx&&G.slashFx.length){
  G.slashFx.forEach(f=>f.t+=dt);
  G.slashFx=G.slashFx.filter(f=>f.t<f.dur);
 }
 if(G.assassinClones&&G.assassinClones.length){
  for(const c of G.assassinClones.slice()){
   if(!c.alive)continue;
   c.flash=Math.max(0,(c.flash||0)-dt);
   if(!c.owner.alive||c.target.dead||heroSkillTier(c.owner)<1){
    c.alive=false;
    fx("shadow/shadow-step",c.x,c.y-14,{scale:0.7,layer:2});
    continue;
   }
   c.x=c.target.x+c.ox;c.y=c.target.y+c.oy;
   c.face=c.target.x>=c.x?1:-1;
   c.atkT-=dt;
   if(c.atkT<=0){
    c.atkT=c.owner.def.rate;
    fx("melee/x-slash",c.target.x,c.target.y-18,
     {scale:0.95,layer:2,flip:c.face<0});
    damageMonster(c.target,
     percentOfInt(minionDmg(c.owner),c.dmgPercent),"shadow",
     {pierce:true,noCrit:true,source:"Tướng · Sát Thủ",
      dmgType:"physical"});
    if(c.target.dead)clearAssassinClones(c.owner,true);
   }
  }
  G.assassinClones=G.assassinClones.filter(c=>c.alive);
 }
 /* Khiên Binh Tiến hoá: khiên lớn che Tướng đứng sau (gần lâu đài
    hơn Khiên Binh, trong 185px) suốt thời gian dựng khiên */
 const shield=list.find(o=>o.def.id==="shieldbearer"&&o.alive&&
  o.shieldT>0&&heroSkillTier(o)>=2);
 if(shield){
  const dShield=distFast(shield.x-CX,shield.y-CY);
  list.forEach(o=>{
   if(o===shield||!o.alive)return;
   if(((o.x-shield.x)*(o.x-shield.x)+(o.y-shield.y)*(o.y-shield.y))<=185*185&&
      ((o.x-CX)*(o.x-CX)+(o.y-CY)*(o.y-CY))<(dShield+30)*(dShield+30)){
    o.coverT=0.25;o.reflectPercent=shield.reflectPercent;
    o.shieldStun=shield.shieldStun;
   }
  });
 }
}
/* ----- SKILL RIÊNG CỦA TƯỚNG: trả true nếu đã tung ----- */
function castMinionSkill(mn,list,guard){
 const tier=heroSkillTier(mn);
 if(tier<1)return false; /* dưới Lv5 chưa mở skill */
 /* Skill chủ động chuẩn tỷ lệ 1.3-1.6x đòn thường (bỏ chia MINION_POWER_MUL=3.2 gây yếu hơn đánh thường) */
 const def=mn.def,dmg=Math.max(1,Math.round(minionDmg(mn)/1.6)),id=def.id;
 const near120=monstersNear(mn.x,mn.y,120);
 const done=()=>{mn.skillCdT=def.skill.cd;
  return true};
 if(id==="swordsman"){
  if(monstersNear(mn.x,mn.y,tier>=2?198:120,false).length<2)return false;
  fx("melee/spin-slash",mn.x,mn.y-20,{scale:tier>=2?2:1.5,layer:2});
  if(tier>=2)fx("melee/whirlwind-cyclone-slash",mn.x,mn.y-20,{scale:1.8,layer:2});
  if(!G.slashFx)G.slashFx=[];
  G.slashFx.push({kind:"ring",x:mn.x,y:mn.y,r:tier>=2?132:110,
   t:0,dur:0.42,color:"#f0abfc"});
  if(tier>=2)G.slashFx.push({kind:"ring",x:mn.x,y:mn.y,r:198,
   t:0,dur:0.55,color:"#ffd94d"});
  monstersNear(mn.x,mn.y,tier>=2?198:110,false).slice().forEach(m=>{
   const d=distFast(m.x-mn.x,m.y-mn.y);
   const inner=d<=132;
   damageMonster(m,percentOfInt(dmg,tier>=2?(inner?240:150):220),
    def.el,{knock:tier>=2?58:24,
     critBonusPercent:tier>=2?25:0,
     source:"Tướng · "+def.name,dmgType:def.dmgType});
  });
  sfx("hit");return done();
 }
 if(id==="shieldbearer"){
  if(!near120.length)return false;
  mn.shieldT=tier>=2?7:5;
  mn.reflectPercent=tier>=2?60:35;
  mn.shieldStun=tier>=2?0.7:0;
  fx("holy/aegis-ward",mn.x,mn.y-26,{scale:tier>=2?1.7:1.3,layer:2});
  fx("holy/shield-bubble",mn.x,mn.y-26,{scale:1.2,layer:2});
  monstersNear(mn.x,mn.y,tier>=2?420:280,false).forEach(m=>{
   m.tauntT=tier>=2?5:3.6;m.tauntTarget=mn});
  sfx("build");return done();
 }
 if(id==="archer"||id==="assassin")return false; /* mẫu đánh thường */
 if(id==="pyromancer"||id==="cryomancer"){
  const cands=monstersNear(mn.x,mn.y,minionRange(mn)+60);
  if(cands.length<3)return false;
  let best=cands[0],bestN=-1;
  cands.forEach(c=>{const n=monstersNear(c.x,c.y,105,false).length;
   if(n>bestN){bestN=n;best=c}});
  if(id==="pyromancer"){
   if(tier>=2){
    /* mưa lửa: nhiều cầu lửa rơi quanh mục tiêu */
    if(!G.heroFxQueue)G.heroFxQueue=[];
    for(let i=0;i<6;i++){
     const a=i/6*Math.PI*2+rand(-0.3,0.3),rr=i===0?0:rand(46,104);
     G.heroFxQueue.push({kind:"meteor",t:i*0.18,
      x:best.x+Math.cos(a)*rr,y:best.y+Math.sin(a)*rr*0.8,
      r:96,dmg:percentOfInt(dmg,150),
      source:"Tướng · "+def.name});
    }
    G.zones.push({kind:"fire",x:best.x,y:best.y,r:142,
     dps:percentOfInt(minionDmg(mn),65),until:G.time+6,
     el:"fire",fxT:0,source:"Tướng · "+def.name,dmgType:"magic"});
   }else{
    fx("explosions/fire-nova",best.x,best.y-20,{scale:1.5,layer:2});
    fx("fire/fire-pillar",best.x,best.y-18,{scale:1.3,layer:2});
    monstersNear(best.x,best.y,112,false).slice().forEach(m=>
     damageMonster(m,percentOfInt(dmg,240),"fire",
      {burn:true,knock:24,source:"Tướng · "+def.name,
       dmgType:def.dmgType}));
    /* vùng cháy rút máu còn lại sau vụ nổ */
    G.zones.push({kind:"fire",x:best.x,y:best.y,r:96,
     dps:percentOfInt(minionDmg(mn),45),until:G.time+4,
     el:"fire",fxT:0,source:"Tướng · "+def.name,dmgType:"magic"});
    sfx("boom");
   }
  }else{
   fx("ice/frost-nova",best.x,best.y,{scale:tier>=2?2.1:1.7,layer:2});
   fx("ice/glacial-lance-burst",best.x,best.y-18,{scale:1.2,layer:2});
   if(!G.slashFx)G.slashFx=[];
   G.slashFx.push({kind:"ring",x:best.x,y:best.y,
    r:tier>=2?168:126,t:0,dur:0.5,color:"#6fd3ff"});
   monstersNear(best.x,best.y,tier>=2?168:126,false).slice()
    .forEach(m=>{
     if(tier>=2){
      /* đóng băng cứng ngắn hạn, tan băng nhận thêm 30% sát thương */
      damageMonster(m,percentOfInt(dmg,200),"ice",
       {slow:0.45,slowDur:3.2,atkSlowF:0.6,atkSlowDur:3.2,
        vulnAmp:30,vulnDur:4.6,source:"Tướng · "+def.name,
        dmgType:def.dmgType});
      if(!m.dead){m.freezeT=Math.max(m.freezeT||0,m.boss?1.4*0.20:1.4);
       fx("ice/freeze-encase",m.x,m.y-14,{scale:0.9,life:1.2,layer:2})}
     }else{
      /* chậm cả tốc chạy lẫn tốc đánh diện rộng */
      damageMonster(m,percentOfInt(dmg,180),"ice",
       {slow:0.55,slowDur:2.6,atkSlowF:0.65,atkSlowDur:2.6,
        source:"Tướng · "+def.name,dmgType:def.dmgType});
     }
    });
   sfx("freeze");
  }
  return done();
 }
 if(id==="knight"){
  const chosen=chooseMinionTarget(mn,guard,minionRange(mn)+170,Object.values(G.minions));
  const target=chosen.target&&
   distFast(chosen.target.x-mn.x,chosen.target.y-mn.y)<=minionRange(mn)+170
   ?chosen.target:nearestMonster(mn.x,mn.y,minionRange(mn)+170);
  if(!target||mn.dashT>0)return false;
  mn.dashT=0.8;mn.dashPercent=120;mn.dashHit=new Set();
  mn.dashSkillTier=tier;
  if(tier>=2)mn.bannerT=3.2; /* cờ trận tăng tốc đánh đồng minh gần đường lao */
  const a=Math.atan2(target.y-mn.y,target.x-mn.x);
  mn.dashDx=Math.cos(a)*620;mn.dashDy=Math.sin(a)*620;mn.face=mn.dashDx>=0?1:-1;
  fx("movement/speed-lines",mn.x,mn.y-16,{scale:1.3,layer:2});
  fx("wind/wind-slash-wave",mn.x,mn.y-18,{scale:1.2,layer:2,flip:mn.face<0});
  sfx("arrow");return done();
 }
 if(id==="priest"){
  const radius=tier>=2?340:290;
  const hurtHeroes=list.filter(o=>o.alive&&
   ((o.x-mn.x)*(o.x-mn.x)+(o.y-mn.y)*(o.y-mn.y))<=radius*radius&&o.hp<o.maxHp*0.92);
  const hurtTowers=Object.values(G.towers).filter(t=>t.hp<t.maxHp&&
   ((t.x-mn.x)*(t.x-mn.x)+(t.y-mn.y)*(t.y-mn.y))<=(radius+80)*(radius+80));
  if(!hurtHeroes.length&&!hurtTowers.length&&
     G.hp>G.maxHp*0.85)return false;
  priestHealFx(mn.x,mn.y-14,1.5,2);
  if(!G.slashFx)G.slashFx=[];
  G.slashFx.push({kind:"ring",x:mn.x,y:mn.y,r:radius,
   t:0,dur:0.6,color:"#7dffb0"});
  list.forEach(o=>{
   if(!o.alive||((o.x-mn.x)*(o.x-mn.x)+(o.y-mn.y)*(o.y-mn.y))>radius*radius)return;
   o.hp=Math.min(o.maxHp,o.hp+
    percentOfInt(o.maxHp,tier>=2?50:40));
   if(tier>=2)o.shield=Math.max(o.shield||0,
    percentOfInt(o.maxHp,35));
   priestHealFx(o.x,o.y-18,0.95,2);
  });
  hurtTowers.forEach(t=>{
   t.hp=Math.min(t.maxHp,t.hp+minionHealAmount(75,mn.level)/
    MINION_POWER_MUL*(tier>=2?2:1));
   priestHealFx(t.x,t.y-24,0.95,2);
  });
  if(tier>=2){
   /* hồi đầy mục tiêu yếu nhất quanh mình (Tướng hoặc tháp) */
   const cands=list.filter(o=>o.alive&&
     ((o.x-mn.x)*(o.x-mn.x)+(o.y-mn.y)*(o.y-mn.y))<=radius*radius)
    .map(o=>({o:o,frac:o.hp/o.maxHp}))
    .concat(Object.values(G.towers)
     .filter(t=>((t.x-mn.x)*(t.x-mn.x)+(t.y-mn.y)*(t.y-mn.y))<=(radius+80)*(radius+80))
     .map(o=>({o:o,frac:o.hp/o.maxHp})))
    .sort((a,b)=>a.frac-b.frac);
   if(cands.length&&cands[0].frac<1){
    cands[0].o.hp=cands[0].o.maxHp;
    fx("holy/revive-pillar",cands[0].o.x,cands[0].o.y,
     {scale:1.2,layer:3});
   }
  }
  healTower(minionHealAmount(75,mn.level)/MINION_POWER_MUL
   *(tier>=2?2:1));
  sfx("heal");return done();
 }
 if(id==="golem"){
  if(monstersNear(mn.x,mn.y,tier>=2?205:150,false).length<2)return false;
  fx("impacts/ground-slam",mn.x,mn.y,{scale:tier>=2?2.3:1.9,layer:2});
  fx("impacts/crater-impact",mn.x,mn.y,{scale:1.6,layer:1});
  fx("nature/fissure",mn.x,mn.y,{scale:1.5,layer:0});
  if(!G.slashFx)G.slashFx=[];
  G.slashFx.push({kind:"ring",x:mn.x,y:mn.y,r:tier>=2?205:150,
   t:0,dur:0.5,color:"#ffb52e"});
  monstersNear(mn.x,mn.y,tier>=2?205:150,false).slice().forEach(m=>
   damageMonster(m,percentOfInt(dmg,tier>=2?260:240),"nature",
    {knock:52,stun:tier>=2?1.6:1.2,
     source:"Tướng · "+def.name,dmgType:def.dmgType}));
  if(tier>=2){
   /* sân nứt: quái trong vùng bị chậm + nhận thêm sát thương */
   G.zones.push({kind:"crack",x:mn.x,y:mn.y,r:192,dps:0,
    until:G.time+4,el:"nature",fxT:0,
    source:"Tướng · "+def.name,dmgType:"physical"});
  }
  G.shake=Math.max(G.shake,save.settings.shake?4:0);sfx("boom");
  return done();
 }
 if(id==="dragon"){
  const chosen=chooseMinionTarget(mn,guard,minionRange(mn)+110,Object.values(G.minions));
  const target=chosen.target&&
   distFast(chosen.target.x-mn.x,chosen.target.y-mn.y)<=minionRange(mn)+110
   ?chosen.target:nearestMonster(mn.x,mn.y,minionRange(mn)+110);
  if(!target)return false;
  /* Lv5 gọi 3 thiên thạch, Lv10 gọi 5 viên, từng viên rơi
     ngay chân mục tiêu, nổ nhỏ bán kính 52/56, sát thương
     mỗi viên 160%/200% sát thương gốc trước buff x2 */
  const count=tier>=2?5:3;
  for(let i=0;i<count;i++)
   castDragonMeteor(target,
    percentOfInt(dmg,tier>=2?200:160),
    {delay:i*0.26,r:tier>=2?56:52,burn:true,
     scale:tier>=2?1.3:1.2,source:"Tướng · "+def.name});
  sfx("boom");return done();
 }
 /* 5 Tướng mới (v0.3.1): kỹ năng chủ động Lv5/Lv10 riêng biệt */
 if(id==="hunter"){
  const cands=monstersNear(mn.x,mn.y,minionRange(mn)+80);
  if(!cands.length)return false;
  const count=tier>=2?5:3;
  const targets=cands.slice(0,count);
  targets.forEach(m=>{
   fireProjectile(mn.x,mn.y-30,m,{dmg:percentOfInt(dmg,tier>=2?190:155),el:"nature",
    slow:0.65,slowDur:2.2,pierceLeft:tier>=2?2:1,
    projFx:"projectiles/arrow-flight",hitFx:"projectiles/arrow-impact",
    projKind:"hero",projLevel:mn.level,source:"Tướng · "+def.name,dmgType:def.dmgType});
  });
  if(typeof spawnAlliedPet==="function")
   spawnAlliedPet("wolf",mn,mn.x+rand(-28,28),mn.y+rand(-20,20),{cap:tier>=2?3:2,aoe:tier>=2,giant:tier>=2});
  sfx("arrow");return done();
 }
 if(id==="alchemist"){
  const cands=monstersNear(mn.x,mn.y,minionRange(mn)+60);
  if(cands.length<2)return false;
  const tgt=cands[0];
  const r=tier>=2?135:105;
  fx("explosions/toxic-explosion",tgt.x,tgt.y-10,{scale:tier>=2?1.6:1.25,layer:2});
  monstersNear(tgt.x,tgt.y,r,false).forEach(m=>{
   if(m.armor>0)m.armor=Math.max(0,m.armor-Math.ceil((m.maxArmor||m.armor)*(tier>=2?0.35:0.22)));
   damageMonster(m,percentOfInt(dmg,tier>=2?230:180),"nature",{
    burn:true,poison:true,poisonDur:4.5,slow:0.68,slowDur:2.5,
    source:"Tướng · "+def.name,dmgType:def.dmgType});
  });
  G.zones.push({kind:"poisonPool",x:tgt.x,y:tgt.y,r:r*0.85,
   dps:percentOfInt(minionDmg(mn),tier>=2?55:38),poison:true,poisonDur:4,poisonPct:0.018,
   until:G.time+(tier>=2?5:3.5),el:"nature",fxT:0.2,source:"Tướng · "+def.name,dmgType:"magic"});
  sfx("boom");return done();
 }
 if(id==="bard"){
  const rad=tier>=2?360:280;
  const dur=tier>=2?5.5:4.0;
  const dmgMul=tier>=2?1.30:1.20;
  list.forEach(o=>{
   if(!o.alive||dist2(o.x,o.y,mn.x,mn.y)>rad*rad)return;
   o.hasteT=Math.max(o.hasteT||0,dur);
   o.bardBuffT=Math.max(o.bardBuffT||0,dur);
   o.bardDmgMul=Math.max(o.bardDmgMul||1,dmgMul);
   if(tier>=2&&o.maxHp)o.shield=Math.min(Math.ceil(o.maxHp*0.4),(o.shield||0)+Math.ceil(o.maxHp*0.18));
  });
  monstersNear(mn.x,mn.y,rad*0.75,false).slice(0,12).forEach(m=>{
   damageMonster(m,percentOfInt(dmg,tier>=2?160:120),"holy",{
    slow:0.72,slowDur:2.4,stun:tier>=2?0.7:0,source:"Tướng · "+def.name,dmgType:"magic"});
  });
  fx("holy/sacred-bell-ring",mn.x,mn.y-22,{scale:tier>=2?1.6:1.25,layer:2});
  sfx("heal");return done();
 }
 if(id==="engineer"){
  if(typeof spawnEngineerTurret==="function"){
   spawnEngineerTurret(mn,mn.x+rand(-36,36),mn.y+rand(-26,26));
   if(tier>=2)spawnEngineerTurret(mn,mn.x+rand(-42,42),mn.y+rand(-30,30));
  }
  Object.values(G.towers||{}).forEach(t=>{
   if(!t||t.hp<=0)return;
   if(dist2(t.x,t.y,mn.x,mn.y)<=260*260){
    t.hp=Math.min(t.maxHp,t.hp+Math.ceil(t.maxHp*(tier>=2?0.18:0.10)));
    if(t.maxArmor>0)t.armor=Math.min(t.maxArmor,(t.armor||0)+Math.ceil(t.maxArmor*0.15));
    fx("crafting/forge-sparks",t.x,t.y-24,{scale:0.9,layer:2});
   }
  });
  sfx("build");return done();
 }
 if(id==="necromancer"){
  const cands=monstersNear(mn.x,mn.y,minionRange(mn)+60);
  if(!cands.length)return false;
  const tgt=cands[0];
  const r=tier>=2?140:105;
  fx("shadow/void-rift",tgt.x,tgt.y-14,{scale:tier>=2?1.5:1.15,layer:2});
  monstersNear(tgt.x,tgt.y,r,false).forEach(m=>{
   damageMonster(m,percentOfInt(dmg,tier>=2?220:170),"shadow",{
    slow:0.7,slowDur:2.4,vulnAmp:tier>=2?25:15,vulnDur:3.5,
    source:"Tướng · "+def.name,dmgType:"magic"});
  });
  if(typeof spawnAlliedPet==="function"){
   const skCap=tier>=2?14:10;
   spawnAlliedPet("skeleton",mn,tgt.x+rand(-24,24),tgt.y+rand(-18,18),{cap:skCap,aoe:tier>=2,giant:tier>=2});
  }
  sfx("zap");return done();
 }
 return false;
}
function updateMinions(dt){
 const list=Object.values(G.minions);
 /* xóa mục tiêu khung trước để phân bổ mục tiêu trong khung
    này tính đúng số Tướng đã nhận từng quái (0.2.1) */
 list.forEach(mn=>{mn.aiTarget=null});
 /* tách tướng chồng nhau */
 for(let i=0;i<list.length;i++)for(let j=i+1;j<list.length;j++){
  const a=list[i],b=list[j];
  if(!a.alive||!b.alive)continue;
  const dx=b.x-a.x,dy=b.y-a.y,d=distFast(dx,dy);
  if(d>0&&d<34){const push=(34-d)/2*dt*3;
   a.x-=dx/d*push;a.y-=dy/d*push;b.x+=dx/d*push;b.y+=dy/d*push}
 }
 updateHeroSkillState(dt,list);
 list.forEach((mn,idx)=>{
  if(!mn.alive){
   /* đang regen ở quảng trường Lâu Đài: máu/giáp hồi dần
      từ 0 tới đầy trong đúng respawnTotal, hết giờ mới ra
      lại trận đầy máu (0.1.103) */
   mn.respawnT-=dt/(G&&G.relicRespawnMul?G.relicRespawnMul:1);
   const total=mn.respawnTotal||minionRespawnTime();
   const frac=clamp(1-Math.max(0,mn.respawnT)/total,0,1);
   mn.hp=Math.floor(mn.maxHp*frac);
   mn.armor=Math.floor((mn.maxArmor||0)*frac);
   if(mn.regenX!=null){mn.x=mn.regenX;mn.y=mn.regenY}
   mn.regenFxT=(mn.regenFxT||0)-dt;
   if(mn.regenFxT<=0){mn.regenFxT=0.45;
    fx("holy/light-orb-heal",mn.x+rand(-14,14),mn.y-18,
     {scale:0.7,layer:2,alpha:0.9})}
   if(mn.respawnT<=0){
    mn.alive=true;mn.hp=mn.maxHp;mn.armor=mn.maxArmor||0;mn.retreat=false;
    fx("holy/revive-pillar",mn.x,mn.y,{scale:1.2,layer:2});
    fx("arcane/magic-circle",mn.x,mn.y,{scale:1,layer:0});
    if(G.balanceLog)G.balanceLog.minions.push({t:Math.ceil(G.time),
     name:mn.def.name,action:"hồi sinh"});
    logEvent("minion_respawn",{detail:mn.def.name+
     " regen xong, ra lại đầy Máu "+mn.hp+"/"+mn.maxHp+
     " sau "+Math.ceil(total)+" giây"});
    sfx("summon");
   }
   return;
  }
  if(mn.frozenT>0)return;
  const mRateMul=(typeof minionRateMul==="function"?minionRateMul():1)*
   (typeof desertHeroRateMul==="function"?desertHeroRateMul(mn.def):1)*
   (typeof frostHeroRateMul==="function"?frostHeroRateMul(mn.def):1)*
   (typeof resonanceStatMul==="function"?resonanceStatMul("hero",mn.def.id):1)*
   (G&&G.ttFrenzyT>0?1.30:1)*
   (1+((G&&G.minionRateBonus)||0))*
   (mn.divineGoldT>0?2.0:1);
  mn.flash=Math.max(0,mn.flash-dt);mn.timer-=dt*mRateMul;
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
  mn.invulnT=Math.max(0,(mn.invulnT||0)-dt);
  mn.coverT=Math.max(0,(mn.coverT||0)-dt);
  mn.bannerT=Math.max(0,(mn.bannerT||0)-dt);
  mn.hasteT=Math.max(0,(mn.hasteT||0)-dt);
  mn.bardBuffT=Math.max(0,(mn.bardBuffT||0)-dt);
  mn.divineGoldT=Math.max(0,(mn.divineGoldT||0)-dt);
  mn.leapCdT=Math.max(0,(mn.leapCdT||0)-dt);
  if(mn.hasteT>0)mn.timer-=dt*mRateMul*0.35; /* cờ trận Kỵ Sĩ Lv10 / Thi Sĩ: nhân tốc đánh +35% */
  /* Chiêu Nhảy (Leap Slam — CD 10s) cho Tướng cận chiến đi chậm (Kiếm Sĩ, Khiên Binh, Golem):
     nhảy vòng cung tới mục tiêu, đáp đất gây sát thương vùng nhỏ & dạt quái ra xung quanh */
  if(mn.leapT>0){
   mn.leapT=Math.max(0,mn.leapT-dt);
   const dur=mn.leapDur||0.40;
   const pr=clamp(1-mn.leapT/dur,0,1);
   mn.x=mn.leapSx+(mn.leapTx-mn.leapSx)*pr;
   mn.y=mn.leapSy+(mn.leapTy-mn.leapSy)*pr;
   mn.leapZ=Math.sin(pr*Math.PI)*(mn.def.id==="golem"?68:54);
   if(mn.leapT<=0){
    mn.leapZ=0;
    const slamR=mn.def.id==="golem"?96:78;
    const slamDmg=percentOfInt(minionDmg(mn),95);
    fx("impacts/ground-slam",mn.x,mn.y,{scale:mn.def.id==="golem"?1.35:1.05,layer:2});
    fx("impacts/shockwave-ring",mn.x,mn.y,{scale:mn.def.id==="golem"?1.3:1.0,layer:1});
    const hits=gridQueryRadius(mn.x,mn.y,slamR);
    for(let hi=0;hi<hits.length;hi++){
     const m=hits[hi];if(!m||m.dead)continue;
     const dx=m.x-mn.x,dy=m.y-mn.y,dl=distFast(dx,dy)||1;
     const push=mn.def.id==="golem"?40:32;
     damageMonster(m,slamDmg,mn.def.el,{knock:push,knockX:(dx/dl)*push,knockY:(dy/dl)*push,
      meleeMinion:mn,source:"Tướng · "+mn.def.name,dmgType:mn.def.dmgType,quietFx:hi>3});
    }
    sfx("boom");
    mn.timer=Math.min(mn.timer||0,0.12);
   }
   return;
  }
  mn.stealthT=Math.max(0,(mn.stealthT||0)-dt);
  mn.buffT-=dt;
  if(mn.buffT<=0){mn.buffT=rand(5,9);
   if(monstersNear(mn.x,mn.y,260).length)
    fx("status/power-up-aura",mn.x,mn.y-26,{scale:0.7,layer:2,alpha:0.9,life:1.1})}
  /* Mục Sư Sử Thi (Ngài chốt):
     1. Hồi sinh Tướng tức thì mỗi 15s -> 5s (Lv1->Lv10)
     2. Thần Thánh Hóa: mỗi 20s -> 10s buff 1 Tướng Hoá Vàng x2 mọi chỉ số trong 5s -> 15s */
  if(mn.def.id==="priest"){
   const lv=mn.level||1;
   const revCd=clamp(15-(lv-1)*(10/9),5,15);
   mn.reviveCdT=(mn.reviveCdT==null?3:mn.reviveCdT)-dt;
   if(mn.reviveCdT<=0){
    const deadHero=list.find(o=>o&&!o.alive&&o!==mn);
    if(deadHero){
     deadHero.alive=true;deadHero.hp=deadHero.maxHp;deadHero.armor=deadHero.maxArmor||0;
     deadHero.shield=Math.max(deadHero.shield||0,Math.ceil(deadHero.maxHp*0.30));
     deadHero.retreat=false;deadHero.respawnT=0;
     mn.reviveCdT=revCd;
     fx("holy/revive-pillar",deadHero.x,deadHero.y,{scale:1.35,layer:3});
     addText(deadHero.x,deadHero.y-58,"✨ Hồi Sinh Tức Thì!","#86efac",15);
     sfx("summon");
    }else mn.reviveCdT=1;
   }
   const divCd=clamp(20-(lv-1)*(10/9),10,20);
   const divDur=clamp(5+(lv-1)*(10/9),5,15);
   mn.divineCdT=(mn.divineCdT==null?4:mn.divineCdT)-dt;
   if(mn.divineCdT<=0){
    const cands=list.filter(o=>o&&o.alive&&o!==mn&&o.def&&o.def.dmg>0);
    if(cands.length){
     const unbuffed=cands.filter(o=>!(o.divineGoldT>0));
     const pickH=pick(unbuffed.length?unbuffed:cands);
     pickH.divineGoldT=Math.max(pickH.divineGoldT||0,divDur);
     mn.divineCdT=divCd;
     fx("holy/radiant-burst",pickH.x,pickH.y-24,{scale:1.35,layer:3});
     addText(pickH.x,pickH.y-64,"✨ HOÁ VÀNG x2 ("+Math.round(divDur)+"s)!","#ffe066",15);
     sfx("heal");
    }else mn.divineCdT=2;
   }
  }
  /* Đại Giáo Chủ: hào quang hồi máu cho mọi Tướng mỗi 2 giây */
  if(mn.def.id==="priest"&&heroSkillTier(mn)>=2){
   mn.auraT=(mn.auraT||0)-dt;
   if(mn.auraT<=0){mn.auraT=2;
    list.forEach(o=>{if(o.alive&&o.hp<o.maxHp){
     o.hp=Math.min(o.maxHp,o.hp+percentOfInt(o.maxHp,10));
     if(Math.random()<0.5)priestHealFx(o.x,o.y-20,0.7,2)}});}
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
   const chosen=chooseMinionTarget(mn,guard,minionRange(mn)+70,list);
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
     distFast(chosen.target.x-mn.x,chosen.target.y-mn.y)<=minionRange(mn)+70
     ?chosen.target:nearestMonster(mn.x,mn.y,minionRange(mn)+70);
    if(target){
     mn.timer=def.rate;
     setMinionFace(mn,target.x-mn.x);
     castDragonMeteor(target,dmg,
      {burn:heroSkillTier(mn)>=1,
       source:"Tướng · "+def.name});
    }else mn.timer=0.2;
   }
   return;
  }
  /* ----- AI rút lui: yếu máu chạy về gần tháp, nhử quái vào tầm tháp,
     hồi máu khi ở gần tháp, khỏe lại mới ra đánh tiếp ----- */
  const retreatAt=def.retreatAt||0.35;
  if(!mn.retreat&&mn.hp<mn.maxHp*retreatAt){
   mn.retreat=true;
  }
  if(mn.retreat){
   const rallyA=guard.angle;
   let rx=CX+Math.cos(rallyA)*86,ry=CY+Math.sin(rallyA)*86+14;
   /* Khi đang rút lui mà bị quái đuổi sát (<90px), lượn vòng
      quanh Lâu Đài trong vùng hồi máu thay vì đứng yên 1 chỗ */
   const ev=minionEvadeVector(mn,95);
   if(ev.count>0){
    const curA=Math.atan2(mn.y-CY,mn.x-CX);
    const orbitDir=ev.x*(-Math.sin(curA))+ev.y*Math.cos(curA)>=0?1:-1;
    const nextA=curA+orbitDir*0.55;
    rx=CX+Math.cos(nextA)*118+ev.x*36;
    ry=CY+Math.sin(nextA)*118+ev.y*36;
   }
   moveMinion(mn,rx,ry,dt,1.22);
   const dCastle=distFast(mn.x-CX,mn.y-CY);
   if(dCastle<165){ /* ở gần tháp: hồi 11% máu tối đa/giây (đã buff x2 từ 5,5%) */
    mn.retreatHealAcc=(mn.retreatHealAcc||0)+mn.maxHp*110/1000*dt;
    const whole=Math.floor(mn.retreatHealAcc);
    if(whole>0){mn.retreatHealAcc-=whole;
     mn.hp=Math.min(mn.maxHp,mn.hp+whole)}
    if(Math.random()<dt*1.6)fx("holy/holy-heal",mn.x,mn.y-30,{scale:0.7,layer:2});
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
    const dx=CX-hurt.x,dy=CY-hurt.y,d=distFast(dx,dy)||1;
    dest={x:hurt.x+dx/d*58,y:hurt.y+dy/d*58+18};
   }else if(G.boss&&!G.boss.dead){
    const dx=CX-G.boss.x,dy=CY-G.boss.y,d=distFast(dx,dy)||1;
    dest={x:G.boss.x+dx/d*190,y:G.boss.y+dy/d*190+24};
   }
   mn.aiTarget=hurt||G.boss||null;
   moveMinion(mn,dest.x,dest.y,dt);
   if(mn.timer<=0){
    mn.timer=def.rate;
    if(hurt){hurt.hp=Math.min(hurt.maxHp,hurt.hp+minionHealAmount(55,mn.level,"priest")*(heroSkillTier(mn)>=2?2:1));
     priestHealFx(hurt.x,hurt.y-18,0.95,2);sfx("heal")}
    /* Mục Sư hỗ trợ hồi máu & bơm giáp ảo cho lính Doanh Trại (chạy độc lập, không chặn nhánh hồi Lâu Đài & Tháp) */
    if(typeof supportHealBarracksSoldiers==="function")supportHealBarracksSoldiers(0.24,0.24);
    if(G.hp<G.maxHp||Object.values(G.towers).some(t=>t.hp<t.maxHp)){healTower(minionHealAmount(14,mn.level,"priest")*(heroSkillTier(mn)>=2?2:1));
     const hurtT=Object.values(G.towers).filter(t=>t.hp<t.maxHp)
      .sort((a,b)=>a.hp/a.maxHp-b.hp/b.maxHp)[0];
     if(hurtT){hurtT.hp=Math.min(hurtT.maxHp,hurtT.hp+minionHealAmount(40,mn.level,"priest")*(heroSkillTier(mn)>=2?2:1));
      priestHealFx(hurtT.x,hurtT.y-22,0.85,2)}
     if(Math.random()<0.5)priestHealFx(CX,CY-30,0.85,2)}
   }
   return;
  }
  /* Sát Thủ Lv5+: mỗi mục tiêu mới (1 trong 10 quái máu cao
     nhất) phân bóng giả trước mặt địch + ảnh thật phía sau;
     giữa các đòn ảnh thật bám sau lưng mục tiêu. Dưới Lv5 giữ
     ám sát thường ra sau quái máu cao nhất. */
  if(def.behavior==="assassin"){
   const tier=heroSkillTier(mn);
   if(tier>=1){
    let target=mn.assassinTarget;
    if(target&&target.dead){target=null;mn.assassinTarget=null;
     clearAssassinClones(mn,true)}
    mn.aiTarget=target;
    if(!target){
     if(mn.timer>0){moveMinion(mn,guard.x,guard.y,dt);return}
     target=pickAssassinTarget(mn);
     if(!target){mn.timer=0.25;moveMinion(mn,guard.x,guard.y,dt);return}
     mn.timer=def.rate;
     assassinEngage(mn,target);
     return;
    }
    /* bám phía sau mục tiêu trong lúc chờ đòn kế */
    const dx=CX-target.x,dy=CY-target.y,d=distFast(dx,dy)||1;
    moveMinion(mn,target.x-dx/d*44,target.y-dy/d*44+6,dt,1.25);
    setMinionFace(mn,target.x-mn.x);
    if(mn.timer>0)return;
    mn.timer=def.rate;
    fx(def.fx,target.x,target.y-20,{scale:1.15,layer:2});
    if(mn.assassinCritLeft>0){
     mn.assassinCritLeft--;
     damageMonster(target,dmg,"shadow",
      {forceCrit:true,critPercent:mn.assassinCritPercent||350,
       pierce:true,source:"Tướng · "+def.name,dmgType:def.dmgType});
    }else{
     damageMonster(target,dmg,"shadow",
      {pierce:true,source:"Tướng · "+def.name,dmgType:def.dmgType});
    }
    sfx("crit");
    if(target.dead){mn.assassinTarget=null;
     clearAssassinClones(mn,true);mn.timer=Math.min(mn.timer,0.45)}
    return;
   }
   if(mn.timer<=0){
    const target=(G.boss&&!G.boss.dead)?G.boss:
     G.monsters.filter(m=>!m.dead)
     .sort((a,b)=>b.hp-a.hp)[0];
    mn.aiTarget=target;
    if(target){
     mn.timer=def.rate;
     fx("shadow/shadow-step",mn.x,mn.y-18,{scale:0.9,layer:2});
     mn.x=target.x+(target.x<CX?-30:30);mn.y=target.y+8;
     fx("shadow/shadow-step",mn.x,mn.y-16,{scale:1,layer:2});
     fx(def.fx,target.x,target.y-20,{scale:1.15,layer:2});
     damageMonster(target,dmg,"shadow",{critBonusPercent:100,pierce:true,source:"Tướng · "+def.name,dmgType:def.dmgType});
     sfx("crit");
     return;
    }
   }
   moveMinion(mn,guard.x,guard.y,dt);return;
  }
  /* kỵ sĩ lao húc */
  if(def.behavior==="charger"){
   if(mn.dashT>0){
    mn.dashT-=dt;
    mn.x+=mn.dashDx*dt;mn.y+=mn.dashDy*dt;
    if(Math.random()<dt*16)fx("movement/speed-lines",mn.x,mn.y-8,{scale:0.65,layer:1,alpha:0.85});
    if((mn.dashPercent||100)>100&&Math.random()<dt*8)
     fx("wind/wind-slash-wave",mn.x,mn.y-18,{scale:0.9,layer:2,flip:mn.face<0});
    if(G.mapChest&&!mn.dashHit.has(G.mapChest)&&
     ((G.mapChest.x-mn.x)*(G.mapChest.x-mn.x)+(G.mapChest.y-mn.y)*(G.mapChest.y-mn.y))<52*52){
     mn.dashHit.add(G.mapChest);
     fx("melee/heavy-cleave",G.mapChest.x,G.mapChest.y-18,
      {scale:1.15,layer:2,flip:mn.face<0});
     damageMonster(G.mapChest,percentOfInt(dmg,mn.dashPercent||100),"wind",
      {source:"Tướng · "+def.name,dmgType:def.dmgType});
    }
    /* cờ trận Lv10: Tướng đồng minh gần đường lao tăng tốc đánh */
    if(mn.bannerT>0)list.forEach(o=>{
     if(o!==mn&&o.alive&&((o.x-mn.x)*(o.x-mn.x)+(o.y-mn.y)*(o.y-mn.y))<=165*165){
      if(!(o.hasteT>0))fx("status/haste",o.x,o.y-34,{scale:0.8,layer:2});
      o.hasteT=Math.max(o.hasteT||0,3);
     }});
    G.monsters.slice().forEach(m=>{
     if(!m.dead&&((m.x-mn.x)*(m.x-mn.x)+(m.y-mn.y)*(m.y-mn.y))<68*68&&!mn.dashHit.has(m)){
      mn.dashHit.add(m);
      fx("melee/heavy-cleave",m.x,m.y-18,{scale:1.15,layer:2,flip:mn.face<0});
      /* hất quái sang hai bên đường lao (Lv5+) */
      const dl=distFast(mn.dashDx,mn.dashDy)||1;
      const px=-mn.dashDy/dl,py=mn.dashDx/dl;
      const side=(m.x-mn.x)*px+(m.y-mn.y)*py>=0?1:-1;
      const push=heroSkillTier(mn)>=1?64:40;
      damageMonster(m,percentOfInt(dmg,mn.dashPercent||100),"wind",
       {knock:push,knockX:px*side*push,knockY:py*side*push,
        stun:(mn.dashPercent||100)>100?0.8:0.4,source:"Tướng · "+def.name,dmgType:def.dmgType});
     }
    });
    if(mn.dashT<=0)mn.dashPercent=100;
    return;
   }
   const chosen=chooseMinionTarget(mn,guard,minionRange(mn)+130,list);
   const target=chosen.target;
   mn.aiTarget=target;
   if(target&&mn.timer<=0&&
    distFast(target.x-mn.x,target.y-mn.y)<=minionRange(mn)+130){
    mn.timer=def.rate;mn.dashT=0.55;mn.dashPercent=100;mn.dashHit=new Set();
    const a=Math.atan2(target.y-mn.y,target.x-mn.x);
    mn.dashDx=Math.cos(a)*560;mn.dashDy=Math.sin(a)*560;mn.face=mn.dashDx>=0?1:-1;
    fx("movement/speed-lines",mn.x,mn.y-16,{scale:1,layer:2});
    sfx("arrow");
    return;
   }
   if(mn.meleeCd>0)mn.meleeCd-=dt;
   if(target){
    const dTo=distFast(target.x-mn.x,target.y-mn.y);
    /* Trong lúc chờ hồi lao, Kỵ Sĩ vẫn chém lan cận chiến các quái áp sát */
    if(dTo<=72&&(mn.meleeCd||0)<=0){
     mn.meleeCd=0.95;mn.face=target.x>=mn.x?1:-1;
     fx("melee/heavy-cleave",target.x,target.y-18,{scale:1.05,layer:2,flip:mn.face<0});
     const cleaveDmg=percentOfInt(dmg,75);
     G.monsters.slice().forEach(m=>{
      if(!m.dead&&((m.x-target.x)*(m.x-target.x)+(m.y-target.y)*(m.y-target.y))<=78*78)
       damageMonster(m,m===target?cleaveDmg:percentOfInt(cleaveDmg,80),def.el,
        {source:"Tướng · "+def.name,dmgType:def.dmgType});
     });
     if(target.isChest)damageMonster(target,cleaveDmg,def.el,{source:"Tướng · "+def.name,dmgType:def.dmgType});
     sfx("hit");
    }else{
     const dest=minionApproachPoint(mn,target,idx);
     moveMinion(mn,dest.x,dest.y,dt,1.05);
    }
   }else moveMinion(mn,guard.x,guard.y,dt);
   return;
  }
  /* 5 Tướng mới (STT 14-15): Thợ Săn, Nhà Giả Kim, Thi Sĩ, Kỹ Sư, Tử Linh Sư */
  if(def.behavior==="bard"){
   /* Thi Sĩ: định kỳ gảy đàn buff Tướng quanh mình + bắn nốt nhạc vào quái */
   mn.bardSongT=(mn.bardSongT||0)-dt;
   if(mn.bardSongT<=0){
    mn.bardSongT=mn.level>=10?3.2:4.2;
    const dmgMul=mn.level>=10?1.25:mn.level>=5?1.18:1.12;
    const dur=mn.level>=10?4.5:3.5;
    list.forEach(o=>{
     if(!o.alive)return;
     if(dist2(o.x,o.y,mn.x,mn.y)<=280*280){
      o.hasteT=Math.max(o.hasteT||0,dur);
      o.bardBuffT=Math.max(o.bardBuffT||0,dur);
      o.bardDmgMul=Math.max(o.bardDmgMul||1,dmgMul);
      if(mn.level>=10&&o.maxHp)o.shield=Math.min(Math.ceil(o.maxHp*0.35),(o.shield||0)+Math.ceil(o.maxHp*0.12));
     }
    });
    fx("holy/sacred-bell-ring",mn.x,mn.y-22,{scale:1.15,layer:2});
   }
  }
  if(def.behavior==="engineer"){
   /* Kỹ Sư: sửa Tháp hư hại gần nhất + đặt Ụ Súng Tự Động */
   mn.turretCd=(mn.turretCd||0)-dt;
   if(mn.turretCd<=0){
    mn.turretCd=mn.level>=10?6.5:8.5;
    if(typeof spawnEngineerTurret==="function")spawnEngineerTurret(mn,mn.x+rand(-32,32),mn.y+rand(-24,24));
   }
   const hurtT=Object.values(G.towers||{}).filter(t=>t&&t.hp>0&&t.hp<t.maxHp*0.95)
    .sort((a,b)=>a.hp/a.maxHp-b.hp/b.maxHp)[0];
   if(hurtT&&mn.timer<=0&&dist2(mn.x,mn.y,hurtT.x,hurtT.y)<=220*220){
    mn.timer=def.rate;
    const rep=Math.ceil(hurtT.maxHp*(mn.level>=10?0.12:0.07));
    hurtT.hp=Math.min(hurtT.maxHp,hurtT.hp+rep);
    if(hurtT.maxArmor>0)hurtT.armor=Math.min(hurtT.maxArmor,(hurtT.armor||0)+Math.ceil(hurtT.maxArmor*0.08));
    fx("crafting/forge-sparks",hurtT.x,hurtT.y-24,{scale:0.95,layer:2});
   }
  }
  if(def.behavior==="hunter"){
   /* Thợ Săn: triệu hồi bầy Sói (Lv1: 1, Lv5: 2, Lv10: 3 Sói Đầu Đàn AOE) */
   mn.wolfCd=(mn.wolfCd||0)-dt;
   if(mn.wolfCd<=0){
    mn.wolfCd=mn.level>=10?5.5:7.5;
    const cap=mn.level>=10?3:mn.level>=5?2:1;
    if(typeof spawnAlliedPet==="function")spawnAlliedPet("wolf",mn,mn.x+rand(-28,28),mn.y+rand(-20,20),{cap,aoe:mn.level>=10,giant:mn.level>=10});
   }
  }
  if(def.behavior==="alchemist"){
   const chosen=chooseMinionTarget(mn,guard,minionRange(mn),list);
   const target=chosen.target;mn.aiTarget=target;
   if(!target){moveMinion(mn,guard.x,guard.y,dt);return}
   const d=distFast(target.x-mn.x,target.y-mn.y);setMinionFace(mn,target.x-mn.x);
   if(d>minionRange(mn)){const dest=minionApproachPoint(mn,target,idx);moveMinion(mn,dest.x,dest.y,dt);return}
   if(mn.timer<=0){
    mn.timer=def.rate;
    const count=mn.level>=10?3:mn.level>=5?2:1;
    const flasks=["fire","ice","poison","acid"];
    for(let k=0;k<count;k++){
     mn._flaskIdx=((mn._flaskIdx||0)+1)%flasks.length;
     const fk=flasks[mn._flaskIdx];
     const tgt=k===0?target:(nearestMonster(target.x+rand(-70,70),target.y+rand(-60,60),120)||target);
     const near=gridQueryRadius(tgt.x,tgt.y,def.splash||74);
     for(let j=0;j<near.length;j++){
      const m=near[j];if(m.dead)continue;
      if(fk==="acid"&&m.armor>0)m.armor=Math.max(0,m.armor-Math.ceil((m.maxArmor||m.armor)*0.22));
      damageMonster(m,Math.ceil(dmg*(k===0?1:0.75)),fk==="fire"?"fire":fk==="ice"?"ice":"nature",{
       burn:fk==="fire",slow:fk==="ice"?0.62:0,slowDur:fk==="ice"?2:0,
       poison:fk==="poison"||fk==="acid",poisonDur:fk==="poison"||fk==="acid"?4:0,
       quietFx:j>=4&&!m.boss,source:"Tướng · "+def.name,dmgType:def.dmgType});
     }
     fx(fk==="fire"?"explosions/fire-nova":fk==="ice"?"ice/ice-shatter":"explosions/toxic-explosion",tgt.x,tgt.y-10,{scale:0.95,layer:2});
    }
    sfx("boom");
   }
   return;
  }
  /* các tướng còn lại: boss/quái nguy hiểm ưu tiên toàn bản đồ,
     quái thường giữ hướng canh để tự chia hướng */
  const seekRange=def.range>100?minionRange(mn):300;
  const chosen=chooseMinionTarget(mn,guard,seekRange,list);
  const target=chosen.target;
  mn.aiTarget=target;
  if(!target){moveMinion(mn,guard.x,guard.y,dt);return}
  const d=distFast(target.x-mn.x,target.y-mn.y);
  setMinionFace(mn,target.x-mn.x);
  /* Tướng bắn xa: chủ động thả diều (kite) khi có quái áp sát
     (<105px), lượn né cụm quái thay vì đứng im 1 chỗ ăn đòn */
  if(def.range>100){
   const ev=minionEvadeVector(mn,105);
   if(ev.count>0||d<95){
    const ax=ev.count>0?ev.x:(mn.x-target.x)/(d||1);
    const ay=ev.count>0?ev.y:(mn.y-target.y)/(d||1);
    /* trộn thêm hướng vòng cung quanh Lâu Đài kèm khóa hướng 0,75s chống đổi dấu giật trái phải */
    const ca=Math.atan2(mn.y-CY,mn.x-CX);
    const txDir=-Math.sin(ca),tyDir=Math.cos(ca);
    const dot=ax*txDir+ay*tyDir;
    mn._kiteSignT=Math.max(0,(mn._kiteSignT||0)-dt);
    if(!mn._kiteSign||mn._kiteSignT<=0||Math.abs(dot)>0.35){
     const want=dot>=0?1:-1;
     if(want!==mn._kiteSign){mn._kiteSign=want;mn._kiteSignT=0.75;}
    }
    const sgn=mn._kiteSign||1;
    const kx=clamp(mn.x+(ax*0.72+txDir*sgn*0.45)*90,56,W-56);
    const ky=clamp(mn.y+(ay*0.72+tyDir*sgn*0.45)*90,80,H-56);
    moveMinion(mn,kx,ky,dt,1.15);
    if(mn.timer>0)return;
   }else if(d>minionRange(mn)){
    const dest=minionApproachPoint(mn,target,idx);
    moveMinion(mn,dest.x,dest.y,dt,chosen.priority?1.08:1);
    return;
   }
  }else if(d>minionRange(mn)){
   /* Tướng cận chiến chậm (Kiếm Sĩ, Khiên Binh, Golem): kích hoạt Chiêu Nhảy (CD 10s) khi mục tiêu cách 95..340px */
   if((def.behavior==="melee"||def.behavior==="tank"||def.behavior==="golem")&&
      mn.leapCdT<=0&&d>=95&&d<=340){
    mn.leapCdT=10;mn.leapDur=0.40;mn.leapT=0.40;
    mn.leapSx=mn.x;mn.leapSy=mn.y;
    mn.leapTx=clamp(target.x,48,Math.max(80,W-48));
    mn.leapTy=clamp(target.y,68,Math.max(100,H-48));
    setMinionFace(mn,mn.leapTx-mn.x);
    fx("movement/footstep-puff",mn.x,mn.y,{scale:0.9,layer:1});
    return;
   }
   const dest=minionApproachPoint(mn,target,idx);
   moveMinion(mn,dest.x,dest.y,dt,chosen.priority?1.08:1);
   return;
  }else if(mn.timer>0){
   /* Tướng cận chiến chờ nhịp đánh: bị >=2 quái bu sát thì
      lách vòng quanh mục tiêu cho linh hoạt, tránh đứng yên làm bao cát */
   const ev=minionEvadeVector(mn,56);
   if(ev.count>=2){
    const ang=Math.atan2(mn.y-target.y,mn.x-target.x);
    const sgn=(ev.x*(-Math.sin(ang))+ev.y*Math.cos(ang))>=0?1:-1;
    const keep=Math.max(26,Math.min(minionRange(mn)*0.82,42));
    const sx=target.x+Math.cos(ang+sgn*0.65)*keep+ev.x*14;
    const sy=target.y+Math.sin(ang+sgn*0.65)*keep+ev.y*14;
    moveMinion(mn,sx,sy,dt,0.92);
   }
   return;
  }
  if(mn.timer>0)return;
  mn.timer=def.rate;
  if(def.behavior==="melee"||def.behavior==="tank"||def.behavior==="golem"){
   fx(def.fx,target.x,target.y-18,
    {scale:def.behavior==="golem"?1.45:
     def.behavior==="tank"?1.25:1.15,layer:2,flip:mn.face<0});
   if(def.behavior==="golem"){
    fx("impacts/rock-shatter",target.x,target.y,{scale:1.2,layer:1});
    G.monsters.slice().forEach(m=>{
     if(!m.dead&&distFast(m.x-mn.x,m.y-mn.y)<=minionRange(mn)+(heroSkillTier(mn)>=2?72:26))
      damageMonster(m,dmg,"nature",{knock:30,stun:0.7,meleeMinion:mn,source:"Tướng · "+def.name,dmgType:def.dmgType});
    });
    if(target.isChest)damageMonster(target,dmg,"nature",{source:"Tướng · "+def.name,dmgType:def.dmgType});
    G.shake=Math.max(G.shake,save.settings.shake?3:0);sfx("boom");
   }else{
    /* Khiên Binh: cận chiến AOE vòng rộng + đẩy nhẹ giữ tuyến cover đồng đội */
    const isTank=def.behavior==="tank";
    const cleaveR=isTank?(heroSkillTier(mn)>=2?128:88):(heroSkillTier(mn)>=2?120:82);
    const cleavePct=80;
    const hitOpts={critBonusPercent:heroSkillTier(mn)>=2?25:0,meleeMinion:mn,
     source:"Tướng · "+def.name,dmgType:def.dmgType};
    if(isTank)hitOpts.knock=12;
    G.monsters.slice().forEach(m=>{
     if(!m.dead&&((m.x-target.x)*(m.x-target.x)+(m.y-target.y)*(m.y-target.y))<=cleaveR*cleaveR)
      damageMonster(m,m===target?dmg:percentOfInt(dmg,cleavePct),def.el,hitOpts);
    });
    if(target.isChest)damageMonster(target,dmg,def.el,{source:"Tướng · "+def.name,dmgType:def.dmgType});
    sfx("hit");
   }
  }else if(def.behavior==="hunter"){
   /* Thợ Săn: bắn 1 mũi tên chính (Lv10 thêm 1 mũi phụ 75%) chuẩn tầm bắn, không rơi vào nhánh Cung Thủ */
   fireProjectile(mn.x,mn.y-30,target,{dmg,el:"nature",pierceLeft:heroSkillTier(mn)>=1?1:0,
    projFx:"projectiles/arrow-flight",hitFx:"projectiles/arrow-impact",
    projKind:"hero",projLevel:mn.level,source:"Tướng · "+def.name,dmgType:def.dmgType});
   if(heroSkillTier(mn)>=2){
    const sub=nearestMonster(target.x,target.y,130,target);
    if(sub)fireProjectile(mn.x,mn.y-30,sub,{dmg:percentOfInt(dmg,75),el:"nature",
     projFx:"projectiles/arrow-flight",hitFx:"projectiles/arrow-impact",
     projKind:"hero",projLevel:mn.level,source:"Tướng · "+def.name,dmgType:def.dmgType});
   }
   sfx("arrow");
  }else if(def.behavior==="bard"){
   /* Thi Sĩ: bắn sóng âm thanh đơn mục tiêu + làm chậm nhẹ */
   fireProjectile(mn.x,mn.y-32,target,{dmg,el:"holy",slow:0.82,slowDur:1.6,
    projFx:"holy/sacred-bell-ring",hitFx:"impacts/hit-spark",projScale:0.58,
    projKind:"hero",projLevel:mn.level,source:"Tướng · "+def.name,dmgType:"magic"});
   sfx("hit");
  }else if(def.behavior==="engineer"){
   /* Kỹ Sư: bắn tia cờ-lê điện / bu-lông vào mục tiêu */
   fireProjectile(mn.x,mn.y-30,target,{dmg,el:"lightning",
    projFx:"lightning/arc-discharge",hitFx:"crafting/forge-sparks",projScale:0.65,
    projKind:"hero",projLevel:mn.level,source:"Tướng · "+def.name,dmgType:def.dmgType});
   sfx("zap");
  }else if(def.behavior==="necromancer"){
   /* Tử Linh Sư: bắn cầu hắc ám gây suy yếu, triệu hồi xương khi hạ gục */
   fireProjectile(mn.x,mn.y-34,target,{dmg,el:"shadow",splash:heroSkillTier(mn)>=2?65:0,
    projFx:"shadow/curse",hitFx:"shadow/void-rift",projScale:0.7,
    projKind:"hero",projLevel:mn.level,source:"Tướng · "+def.name,dmgType:"magic"});
   sfx("zap");
  }else if(def.behavior==="aoe"){
   fx("fire/fire-cast",mn.x,mn.y-36,{scale:0.9,layer:2});
   fireProjectile(mn.x,mn.y-36,target,{dmg,el:"fire",splash:def.splash+(heroSkillTier(mn)>=2?42:0),
    burn:heroSkillTier(mn)>=2,pierceLeft:heroPierceCount(mn),
    projFx:def.proj,hitFx:def.hit,projKind:"hero",projLevel:mn.level,source:"Tướng · "+def.name,dmgType:def.dmgType});
  }else if(def.behavior==="slowShot"){
   fx("ice/ice-cast",mn.x,mn.y-36,{scale:0.9,layer:2});
   fireProjectile(mn.x,mn.y-36,target,{dmg,el:"ice",splash:def.splash+(heroSkillTier(mn)>=2?36:0),
    slow:heroSkillTier(mn)>=2?0.38:0.55,pierceLeft:heroPierceCount(mn),
    projFx:def.proj,hitFx:def.hit,projKind:"hero",projLevel:mn.level,source:"Tướng · "+def.name,dmgType:def.dmgType});
  }else{ /* Cung Thủ: Lv1-4 xuyên 1 mục tiêu sẵn; Lv5 bắn 3 mũi (phụ 36%), Lv10 bắn 5 mũi (phụ 40%) */
   const tier=heroSkillTier(mn);
   const arrows=tier>=2?5:tier>=1?3:1;
   const sidePct=tier>=2?40:36;
   const extraPierce=tier===0?1:0;
   const others=G.monsters.filter(m=>!m.dead&&m!==target&&
     distFast(m.x-mn.x,m.y-mn.y)<=minionRange(mn)+50)
    .sort((a,b)=>dist2(a.x,a.y,target.x,target.y)-
     dist2(b.x,b.y,target.x,target.y));
   if(G.mapChest&&!G.mapChest.dead&&target!==G.mapChest)
    others.push(G.mapChest);
   for(let i=0;i<arrows;i++){
    const main=i===0;
    const t=main?target:(others[i-1]||target);
    fireProjectile(mn.x+(i-(arrows-1)/2)*13,
     mn.y-36-Math.abs(i-(arrows-1)/2)*4,t,
     {dmg:main?dmg:percentOfInt(dmg,sidePct),el:def.el,
      projFx:def.proj,hitFx:def.hit,ballistic:true,
      projKind:"hero",projLevel:mn.level,
      pierceLeft:heroPierceCount(mn)+extraPierce,
      source:"Tướng · "+def.name,dmgType:def.dmgType});
   }
  }
 });
}
function minionEvadeVector(mn,nearR){
 let ex=0,ey=0,count=0;
 if(typeof gridForEachInRadius==="function"){
  gridForEachInRadius(mn.x,mn.y,nearR,(m,d2)=>{
   count++;
   const d=Math.sqrt(d2);
   const w=(nearR-d)/nearR+0.25;
   if(d>0.5){ex+=(mn.x-m.x)/d*w;ey+=(mn.y-m.y)/d*w}
   else{const a=(mn.guardAngle||0)+count;ex+=Math.cos(a);ey+=Math.sin(a)}
  });
 }else{
  for(const m of G.monsters){
   if(m.dead)continue;
   const dx=mn.x-m.x,dy=mn.y-m.y;
   const d=distFast(dx,dy);
   if(d<nearR){
    count++;
    const w=(nearR-d)/nearR+0.25;
    if(d>0.5){ex+=dx/d*w;ey+=dy/d*w}
    else{const a=(mn.guardAngle||0)+count;ex+=Math.cos(a);ey+=Math.sin(a)}
   }
  }
 }
 const len=distFast(ex,ey)||1;
 return{x:count?ex/len:0,y:count?ey/len:0,count};
}
function setMinionFace(mn,dx){
 if(!mn)return;
 if(Math.abs(dx)<14)return;
 const want=dx>0?1:-1;
 if(mn.face===want)return;
 const now=G?G.time:0;
 if(mn.faceLockUntil&&now<mn.faceLockUntil)return;
 mn.face=want;
 mn.faceLockUntil=now+0.24;
}
function moveMinion(mn,tx,ty,dt,speedMul){
 tx=clamp(tx,44,Math.max(80,W-44));
 ty=clamp(ty,68,Math.max(100,H-44));
 const dx=tx-mn.x,dy=ty-mn.y,d=distFast(dx,dy);
 if(d<8)return;
 const sp=mn.def.speed*(speedMul||1)*(mn.divineGoldT>0?1.6:1)*(G&&G.relicHeroSpeedMul?G.relicHeroSpeedMul:1)*(typeof desertHeroSpeedMul==="function"?desertHeroSpeedMul(mn):1);
 mn.x+=dx/d*Math.min(d,sp*dt);mn.y+=dy/d*Math.min(d,sp*dt);
 /* không để Tướng bị kẹt trong tâm Lâu Đài (kể cả khi dc === 0) */
 const dc=distFast(mn.x-CX,mn.y-CY);
 if(dc<72){
  const ang=dc>0.1?Math.atan2(mn.y-CY,mn.x-CX):(mn.guardAngle||0);
  mn.x=CX+Math.cos(ang)*72;mn.y=CY+Math.sin(ang)*72;
 }
 /* tách nhẹ 2 Tướng trùng điểm để không dính cứng vào nhau */
 if(G&&G.minions){
  for(const k in G.minions){
   const o=G.minions[k];
   if(!o||o===mn||!o.alive)continue;
   const sx=mn.x-o.x,sy=mn.y-o.y,sd=distFast(sx,sy);
   if(sd<22){
    const sa=sd>0.2?Math.atan2(sy,sx):((mn.guardAngle||0)+0.7);
    const push=Math.min(2.2,(22-sd)*0.14);
    mn.x=clamp(mn.x+Math.cos(sa)*push,44,Math.max(80,W-44));
    mn.y=clamp(mn.y+Math.sin(sa)*push,68,Math.max(100,H-44));
   }
  }
 }
 setMinionFace(mn,dx);mn.wob=(mn.wob||0)+dt*4;
 mn.stepT-=dt;
 if(mn.stepT<=0){mn.stepT=0.42;
  if(Math.random()<0.6)fx("movement/footstep-puff",mn.x,mn.y,{scale:0.5,layer:0,alpha:0.7})}
}
