/* ============================================================
   labs-cards-uw-tier.js: Thần Thông, tính chỉ số trận
   Game Tháp Tháp Tháp · module classic script
   ============================================================ */
"use strict";
/* ----- Nghiên Cứu đã gộp vào cây kỹ năng (0.1.49) -----
   Tăng Tốc Game x2 nay là nút 010 trong cây (60 Linh Thạch).
   LABS/labTick/labDone giữ lại dạng tương thích cho các nơi
   còn gọi (nút tăng tốc trong trận, vòng lặp game). */
const LABS=[];
const labDone=id=>id==="lab_speed"&&
 typeof treeFx==="function"&&treeFx().speedUnlock;
function labTick(){}
/* ----- THẦN THÔNG (5 ô toàn màn hình) -----
   TẠM THỜI KHÓA ô 2-5 như trước: chỉ mở duy nhất ô 1 Thiên
   Kiếp. Nút mở ô 401/402/405/407 trong cây ghi "tạm khóa"
   đúng Sheet, không mua được, đường cây đi xuyên qua.
   Hồi chiêu: tổng 5 cấp nút 403+404+408+409, mỗi cấp -3
   giây, 60 -> 45. Thời lượng: nút 410, 5 -> 10 giây.
   Sát thương từng Thần Thông: nút 411-415 cộng điểm %. */
const THAN_THONG_OPEN_ID="lightning";
const thanThongTempLocked=id=>id!==THAN_THONG_OPEN_ID;
const UW_COST={lightning:0,arrows:1,blizzard:2,meteor:3,thunder:5};
const UW_CURRENCY="shards";
/* sát thương gốc MỖI NHỊP của từng Thần Thông */
const SKILL_BASE_DMG={lightning:64,arrows:70,blizzard:65,meteor:130,thunder:150};
const ULT_CD_BASE=60,ULT_CD_MIN=45,ULT_CD_PER_LV=3,ULT_CD_MAX_LV=5;
const ULT_DUR_BASE=5,ULT_DUR_MAX=10,ULT_DUR_PER_LV=1,ULT_DUR_MAX_LV=5;
function ultCooldownLevel(){
 return clamp(typeof treeFx==="function"?treeFx().cdrLv:0,
  0,ULT_CD_MAX_LV);
}
function ultCooldown(){
 return ULT_CD_BASE-ULT_CD_PER_LV*ultCooldownLevel();
}
function ultDurationLevel(){
 return clamp(typeof treeFx==="function"?treeFx().ultDurLv:0,
  0,ULT_DUR_MAX_LV);
}
function ultDuration(){
 return ULT_DUR_BASE+ULT_DUR_PER_LV*ultDurationLevel();
}
const uwUnlocked=id=>id===THAN_THONG_OPEN_ID;
const UW_DMG_NODE={lightning:"411",arrows:"412",blizzard:"413",
 meteor:"414",thunder:"415"};
const uwLv=id=>(typeof nodeLv==="function"&&UW_DMG_NODE[id])
 ?nodeLv(UW_DMG_NODE[id]):0;
/* phần trăm sát thương Thần Thông từ nút 411-415 */
const uwPercent=id=>100+(typeof treeFx==="function"
 ?(treeFx().ultDmgPct[id]||0):0);
/* ----- hệ số nội bộ cũ, không còn giao diện chọn độ khó ----- */
const tierHpMul=t=>Math.pow(1.6,t-1);
const tierRewardMul=t=>Math.pow(1.5,t-1);
const maxTierUnlocked=()=>save.maxTier||1;

/* ============================================================
   NGUỒN CÔNG THỨC DUY NHẤT cho mọi chỉ số nâng cấp.
   Chỉ số vĩnh viễn lấy từ cây 66 nút (treeFx/treeBonus);
   statValueAt() cộng thêm thẻ roguelite trong trận trên giá
   trị nguyên đã cộng, làm tròn lên ở mỗi bước.
   opts: {rc, inRun, subTowerHpPicks}. */
function statValueAt(def,effLv,opts){
 opts=opts||{};
 const rc=opts.rc||{};
 const inRun=!!opts.inRun;
 let v=def.val(effLv);
 switch(def.id){
  case "dmg":
   v=percentOfInt(v,100+20*(rc.mouseDmgPicks||0));break;
  case "speed": /* thẻ +15% nhịp, trần cứng 5 đòn/giây trong trận */
   v=Math.min(5,v*(100+15*(rc.mouseSpeedPicks||0))/100);break;
  case "crit":
   v=Math.min(85,v+(rc.crit||0));break;
  case "range":v=v+(rc.mouseRadius||0);break;
  case "towerDmg":
   v=v+20*(rc.towerDmgPicks||0);break;
  case "minionDmg":
   v=v+20*(rc.minionDmgPicks||0);break;
  case "castleHp":
   /* Máu gốc Lâu Đài 1.000, cộng % cây kỹ năng và thẻ trong trận */
   v=percentOfInt(1000,100+effLv+(rc.castleHpPercent||0))
    +(rc.castleHpFlat||0);break;
  case "regen":{
   /* nút 106: v là % máu tối đa/giây, đổi ra máu/giây theo
      máu tối đa hiện tại (trần 20.100 -> 101..603/giây), thẻ
      Hồi Phục Lâu Đài trong trận vẫn cộng phẳng +4/giây */
   const maxHp=opts.castleMaxHp||(typeof G!=="undefined"&&G?G.maxHp:0);
   v=(v>0&&maxHp>0?Math.ceil(maxHp*v/100):0)+(rc.regen||0);break;}
  case "subHp":
   v=v+(inRun?15*(opts.subTowerHpPicks||0):0)
    +(inRun?(rc.castleHpTowerPercent||0):0);break;
  case "minionHp":
   v=v+(inRun
    ?15*(rc.minionHpBonusPicks||0)+30*(rc.minionHpPicks||0):0);break;
  case "goldReward":
   v=v+25*(rc.goldPicks||0);break;
  case "xp":
   v=v+15*(rc.xpPicks||0)+8*(rc.magnetXpPicks||0);break;
  case "magnet":
   v=def.val(clamp(effLv+(inRun?(rc.magnetXpPicks||0):0),0,5));
   break;
 }
 return v;
}
/* Tổng hiệu lực cây của một chỉ số (treeBonus trong skilltree) */
function statLv(id){
 return (typeof treeBonus==="function")?treeBonus(id):0;
}
/* tính lại chỉ số trận từ cây 66 nút + thẻ roguelite */
function applyDerived(healDiff){
 if(!G)return;
 const fx=typeof treeFx==="function"?treeFx():null;
 const opts={rc:G.cardMul,inRun:true,
  subTowerHpPicks:G.subTowerHpPicks||0};
 const val=id=>statValueAt(statDef(id),statLv(id),opts);
 const pm=(G&&G.pactMods)||null;
 const oldMax=G.maxHp;
 G.mouseDmgExact=val("dmg")*(pm&&pm.mouseDmgMul?pm.mouseDmgMul:1);
 G.mouseDmg=Math.max(1,Math.round(Number(G.mouseDmgExact)*100)/100);
 G.mouseHitsPerSec=val("speed")*(1+(pm&&pm.mouseSpeedAdd?pm.mouseSpeedAdd:0)/100);
 G.mouseSpeedPercent=G.mouseHitsPerSec/1.25*100;
 G.mouseRate=1/Math.max(0.1,G.mouseHitsPerSec);
 G.critChancePercent=clamp(val("crit")+(pm&&pm.critAdd?pm.critAdd:0),0,95);
 G.crit=G.critChancePercent/100;
 G.critPercent=val("critDmg");
 G.mouseRadius=Math.max(44,Math.round(val("range")*(pm&&pm.mouseRadiusMul?pm.mouseRadiusMul:1)));
 G.chainCount=val("chain");
 G.towerDmgPercent=Math.max(40,val("towerDmg")+(pm&&pm.towerDmgAdd?pm.towerDmgAdd:0));
 G.minionDmgPercent=Math.max(40,val("minionDmg")+(pm&&pm.minionDmgAdd?pm.minionDmgAdd:0));
 G.maxHp=Math.max(1,Math.round(val("castleHp")*(1+(pm&&pm.castleHpPct?pm.castleHpPct:0)/100)));
 if(healDiff&&G.maxHp>oldMax)G.hp+=G.maxHp-oldMax;
 G.hp=Math.min(Math.ceil(G.hp),G.maxHp);
 G.regen=Math.max(0,val("regen")*(pm&&pm.regenMul!=null?pm.regenMul:1));
 G.regenPct=fx?fx.castleRegenPct:0;
 /* Giáp lâu đài: lớp riêng, không Giáp gốc (0.1.75): chỉ
    số Giáp cố định nút 105 cộng thẳng, chưa nâng thì 0 */
 G.maxArmor=val("armor");
 G.armorFlat=fx?fx.castleArmorFlat:0;
 G.armor=clamp(G.armor||0,0,G.maxArmor);
 G.towerHpPercent=Math.max(50,val("subHp")+(pm&&pm.towerHpAdd?pm.towerHpAdd:0));
 G.minionHpPercent=Math.max(50,val("minionHp")+(pm&&pm.minionHpAdd?pm.minionHpAdd:0));
 G.xpPercent=Math.max(50,val("xp")+(pm&&pm.xpAdd?pm.xpAdd:0));
 G.goldPercent=Math.max(50,val("goldReward")+(pm&&pm.goldAdd?pm.goldAdd:0));
 G.skillDmgPercent=100+25*(G.cardMul.skillDmgPicks||0);
 G.cdrPercent=val("cdr");
 G.cdr=G.cdrPercent/100;
 G.ultDuration=val("ultDur");
 G.magnetLevel=magnetLevel();
 G.magnetFlySec=magnetFlySeconds(G.magnetLevel);
 G.magnetSpeed=magnetSpeed(G.magnetLevel);
 G.magnetRadius=0;G.cardMagnetRadius=0;
 G.magnet=G.magnetLevel;
}
/* NAM CHÂM HÚT ĐỒ (nút 002): cấp 0 chưa kéo, cấp 1-5 kéo bị
   động TOÀN BỘ vàng/EXP về lâu đài. Thời gian bay cố định
   theo cấp là 16/13/10/7/4 giây, không phụ thuộc khoảng
   cách, để cấp 1 không về trong 2 giây chỉ vì món rơi gần.
   Cấp = nút 002 + thẻ nam châm trong trận, tối đa 5. Nhặt
   thủ công bằng vòng chuột vẫn bay nhanh như cũ. */
function magnetLevel(){
 const tree=typeof treeFx==="function"?treeFx().magnetLv:0;
 const card=G&&G.cardMul?(G.cardMul.magnetXpPicks||0):0;
 /* thẻ Nam Châm Cơ Bản cộng 0,5 cấp: giữ phần thập phân,
    không làm tròn xuống 0 làm vàng/EXP đứng yên */
 return clamp(tree+card,0,5);
}
const MAGNET_FLY_SECONDS=[0,16,13,10,7,4];
function magnetFlySeconds(level){
 const lv=clamp(level==null?magnetLevel():level,0,5);
 if(lv<=0)return 0;
 /* nửa cấp đầu kéo chậm gấp đôi cấp 1, các nửa cấp sau
    nội suy giữa hai mốc nguyên kề nhau */
 if(lv<1)return MAGNET_FLY_SECONDS[1]/lv;
 const lo=Math.floor(lv),hi=Math.min(5,lo+1);
 return MAGNET_FLY_SECONDS[lo]+
  (MAGNET_FLY_SECONDS[hi]-MAGNET_FLY_SECONDS[lo])*(lv-lo);
}
function magnetMaxDist(){
 const tx=CX,ty=CY-46;
 return Math.max(1,Math.hypot(tx,ty),Math.hypot(W-tx,ty),
  Math.hypot(tx,H-ty),Math.hypot(W-tx,H-ty));
}
function magnetSpeed(level,dist){
 const sec=magnetFlySeconds(level);
 if(sec<=0)return 0;
 const d=Number.isFinite(dist)?Math.max(0,dist):magnetMaxDist();
 return d/sec;
}
const MANUAL_PICKUP_SPEED=1150;
function fmtSecondsVN(v){
 return fmtDecimal(v);
}
/* Sát thương Thần Thông nguyên thật: gốc -> thẻ trong trận
   -> điểm % nút 411-415 của đúng kỹ năng đó, làm tròn lên. */
function skillDamage(base,id,skillPercent){
 let dmg=percentOfInt(base,
  skillPercent==null?(G?G.skillDmgPercent:100):skillPercent);
 if(id)dmg=percentOfInt(dmg,uwPercent(id));
 return dmg;
}
