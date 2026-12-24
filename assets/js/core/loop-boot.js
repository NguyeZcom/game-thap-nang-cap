/* ============================================================
   20-bot-loop-boot.js: Bot chơi thử cân bằng, vòng lặp chính, khởi động game
   Game Tháp Nâng Cấp · module classic script, nạp theo thứ tự số
   ============================================================ */
"use strict";
/* ---------------- BOT CHƠI THỬ (kiểm chứng cân bằng) ---------------- */
function botStep(){
 if(!G||G.state!=="playing")return;
 let best=null,bs=-1e18;
 for(const m of G.monsters){
  if(m.dead)continue;
  let cluster=0;
  for(const o of G.monsters)if(!o.dead&&Math.hypot(o.x-m.x,o.y-m.y)<G.mouseRadius)cluster++;
  const score=cluster*900-Math.hypot(m.x-CX,m.y-CY)+(m.boss?900:0);
  if(score>bs){bs=score;best=m}
 }
 if(best){mouse.x=best.x;mouse.y=best.y}
 /* bot cũng đánh rương bản đồ khi không có quái sát lâu đài */
 if(G.mapChest&&!G.boss){
  const danger=G.monsters.some(m=>!m.dead&&Math.hypot(m.x-CX,m.y-CY)<190);
  if(!danger){mouse.x=G.mapChest.x;mouse.y=G.mapChest.y}
 }
 /* như người chơi: giữa hai đòn chuột thì quét qua đồ rơi gần đó nhặt,
    không bỏ sót vàng/EXP ở cụm quái vừa giết */
 if(G.mouseCd>0.35){
  let orb=null,od=1e18;
  for(const o of G.orbs){
   if(o.done||o.state!=="ground")continue;
   const d=Math.hypot(o.x-mouse.x,o.y-mouse.y);
   if(d<od){od=d;orb=o}
  }
  if(orb&&od<260){mouse.x=orb.x;mouse.y=orb.y}
 }
 SKILLS.forEach(s=>{
  if(!skillReady(s.id))return;
  const near=G.monsters.filter(m=>!m.dead&&Math.hypot(m.x-mouse.x,m.y-mouse.y)<160).length;
  if(s.kind==="global"&&G.monsters.length>=8)castSkill(s.id);
  else if(s.kind==="cursor"&&near>=3)castSkill(s.id);
  else if(s.id==="lightning"&&best&&best.boss)castSkill(s.id);
 });
}
/* ---------------- VÒNG LẶP CHÍNH ---------------- */
let lastT=performance.now();
/* Tự chỉnh độ phân giải theo FPS thật (0.1.19): máy đuối trong
   trận đông quái thì hạ dần DPR (2 -> 1,7 -> 1,4 -> 1,1) để giữ
   khung hình mượt, máy khỏe giữ nguyên nét tối đa; FPS hồi phục
   thì nâng lại. Chỉ đổi tối đa một nấc mỗi 3 giây, không đổi
   lối chơi hay kích thước thế giới. */
const DPR_STEPS=[1,0.85,0.7,0.55];
let dprStep=0,frameEma=16.7,dprCooldownUntil=0;
function adaptDpr(now,frameMs){
 if(!graphicsLevel().adapt){if(DPR_SCALE!==1){DPR_SCALE=1;dprStep=0;resize()}return}
 frameEma=frameEma*0.92+Math.min(frameMs,100)*0.08;
 if(now<dprCooldownUntil||screen!=="game"||!G||G.state!=="playing")return;
 if(frameEma>21&&dprStep<DPR_STEPS.length-1){
  dprStep++;DPR_SCALE=DPR_STEPS[dprStep];
  dprCooldownUntil=now+3000;frameEma=16.7;resize();
 }else if(frameEma<11.5&&dprStep>0){
  dprStep--;DPR_SCALE=DPR_STEPS[dprStep];
  dprCooldownUntil=now+4000;frameEma=16.7;resize();
 }
}
function loop(now){labTick();
 requestAnimationFrame(loop);
 adaptDpr(now,now-lastT);
 let dt=Math.min(0.05,(now-lastT)/1000);lastT=now;
 updateMusic(dt);
 if(G&&G.hitStop>0){G.hitStop-=dt}
 else if(screen==="game"&&G&&G.state==="playing"){
  if(G.bot)botStep();
  let remain=dt*G.speedMul*(G.gameSpeed||1);
  /* DEBUG đóng băng / chạy từng bước: chỉ ?debug=1 mới có
     cờ này; bản thường remain giữ nguyên như cũ. */
  if(typeof DEBUG_MODE!=="undefined"&&DEBUG_MODE&&G.debugFrozen){
   /* bước debug chạy đúng lượng mô phỏng đã bấm (tối đa
      2 giây mô phỏng mỗi khung thật để không khựng giao diện) */
   remain=Math.min(G.debugStepSeconds||0,2);
   G.debugStepSeconds=Math.max(0,(G.debugStepSeconds||0)-remain);
  }
  while(remain>0&&G.state==="playing"){
   const step=Math.min(0.05,remain);
   updateGame(step);
   remain-=step;
   if(G.bot)botStep();
  }
 }
 updateFx(dt); /* hiệu ứng luôn hết hạn đúng giờ, kể cả lúc chọn thẻ/tạm dừng */
 /* cây kỹ năng mở thì không vẽ cảnh menu/trận phía sau nữa:
    màn cây che kín, vẽ nền chỉ đốt máy làm cây lag (0.2.10) */
 /* Chiến Tích mở cũng dừng vẽ cảnh menu phía sau như cây
    kỹ năng: cảnh chờ đông quái + thẻ Tướng nhiều ảnh là
    nguyên nhân mở phần Tướng cực kỳ lag (0.2.44) */
 if($("upgrades").classList.contains("hidden")&&
    $("help").classList.contains("hidden")&&
    $("worldMap").classList.contains("hidden"))render(dt);
}
/* ---------------- KHỞI ĐỘNG ---------------- */
/* RESET TOÀN BỘ NGƯỜI CHƠI CŨ ĐÚNG MỘT LẦN (0.1.41, Ngài
   chốt riêng cho bản này): mở bản này lần đầu thì toàn bộ
   thông số cũ bị xóa về ban đầu: vàng/Linh Thạch/Mảnh về 0,
   mọi nâng cấp/kỷ lục/lịch sử trận về 0, chỉ giữ Setting.
   Cờ fullReset0141 trong save bảo đảm chỉ reset đúng một
   lần; mở lại các lần sau không reset nữa. Chạy ở đây, sau
   mọi hoàn tiền nâng cấp lúc nạp save, để thông số cũ không
   bị cộng ngược lại. */
if(!save.fullReset0141)wipePlayerProgress();
resize();
/* đa ngôn ngữ (0.1.84): áp ngôn ngữ đã lưu trước khi vẽ
   menu/HUD lần đầu: TranslationServer.set_locale() */
initLocaleFromSave();
bindUI();
buildSkillBar();
syncSettings();
menuStats();
if(typeof syncWorldMapButtons==="function")syncWorldMapButtons();
loadPVFX();
requestAnimationFrame(loop);
/* móc kiểm chứng kỹ thuật (không hiện trong giao diện) */
window.__game={
 get G(){return G},get save(){return save},PV,FX_POOLS,FX_POOL_USE,
 start:startRun,cast:castSkill,menu:toMenu,openWorldMap:typeof openWorldMap==="function"?openWorldMap:null,worldMapProgress:typeof worldMapProgress==="function"?worldMapProgress:null,worldStageAvailable:typeof worldStageAvailable==="function"?worldStageAvailable:null,worldMapStages:typeof WORLD_MAP_STAGES!=="undefined"?WORLD_MAP_STAGES:null,
 mapBg:()=>({index:mapBgIndex,path:mapBgIndex>=0?MAP_BG_PATHS[mapBgIndex]:null,
  loaded:!!(mapBgImg&&mapBgImg.complete&&mapBgImg.naturalWidth)}),
 resetPlaythrough:resetPlaythrough,
 spawnMonster:spawnMonster,spawnBoss:spawnBoss,
 spawnEncircleWave:spawnEncircleWave,spawnGiantMonster:spawnGiantMonster,
 swarmCountFor:swarmCountFor,aliveMonsters:aliveMonsters,
 monsters:()=>MONSTERS,minions:()=>MINIONS,towers:()=>TOWERS,
 bossEffWave:bossEffWave,bossPhaseScale:bossPhaseScale,
 magnetLevel:magnetLevel,magnetFlySeconds:magnetFlySeconds,
 magnetTreeLevel:typeof magnetTreeLevel==="function"?magnetTreeLevel:null,
 magnetCardBudget:typeof magnetCardBudget==="function"?magnetCardBudget:null,
 magnetCardRemaining:typeof magnetCardRemaining==="function"?magnetCardRemaining:null,
 skillCost:typeof skillCost==="function"?skillCost:null,
 skillShardCost:typeof skillShardCost==="function"?skillShardCost:null,
 skillCostText:typeof skillCostText==="function"?skillCostText:null,
 buySkillNode:typeof buySkillNode==="function"?buySkillNode:null,
 magnetSpeed:magnetSpeed,magnetMaxDist:magnetMaxDist,
 trapSpan:typeof trapSpan==="function"?trapSpan:null,
 trapAt:typeof trapAt==="function"?trapAt:null,
 damageMonster:damageMonster,pauseGame:pauseGame,
 castleShieldStats:castleShieldStats,castleShieldMax:castleShieldMax,
 castleShieldUnlocked:castleShieldUnlocked,dpsRows:dpsRows,
 pauseTipDataAt:pauseTipDataAt,applyPowerCard:applyPowerCard,
 placeTrap:placeTrap,buildTower:buildTower,summonMinion:summonMinion,
 bossAoeTargets:typeof bossAoeTargets==="function"?bossAoeTargets:null,
 bossAoeAmount:typeof bossAoeAmount==="function"?bossAoeAmount:null,
 goldTimeValueMul:typeof goldTimeValueMul==="function"?goldTimeValueMul:null,
 hiddenGoldChanceMul:typeof hiddenGoldChanceMul==="function"?hiddenGoldChanceMul:null,
 lv10GoldMul:typeof lv10GoldMul==="function"?lv10GoldMul:null,
 queueUnitIntro:typeof queueUnitIntro==="function"?queueUnitIntro:null,
 setBot:(on,speed)=>{if(G){G.bot=!!on;G.speedMul=speed||1}},
 viewInfo:()=>({view:VIEW,w:W,h:H,cx:CX,cy:CY,
  mobile:isMobileLayout(),key:mobileViewKey(),
  factor:MOBILE_VIEW_FACTOR[mobileViewKey()]}),
 resize:resize,syncSettings:syncSettings,version:GAME_VERSION,
 bgm:typeof bgmState==="function"?bgmState:null,
 buildBalanceReportJson:buildBalanceReportJson,
 updateGame:typeof updateGame==="function"?updateGame:null,
 damageSubTower:typeof damageSubTower==="function"?damageSubTower:null,
 targetStats:typeof debugTargetStats==="function"?debugTargetStats:null,
 debug:typeof debugApi!=="undefined"?debugApi:null,
 balanceReportJsonText:balanceReportJsonText,
 exportBalanceLog:exportBalanceLog,
 graphics:()=>({key:graphicsKey(),dpr:DPR,fxMax:graphicsLevel().fxMax}),
 menuScene:()=>({towers:MENU_TOWERS.slice(),minions:MENU_MINIONS.slice(),
  towerLevels:menuTowerLevels().slice(),
  minionLevels:menuMinionLevels().slice(),
  lifetimeGold:lifetimeGoldTotal(),goldStage:menuGoldStage(),
  swarm:menuSwarmStats()}),
 menuSwarm:()=>menuSwarmStats(),
 spawnMenuSwarmBurst:()=>{menuSwarm.burstT=0;
  return menuSwarmStats()},
 castleDrawSize:castleDrawSize,castleUpgradeTotal:castleUpgradeTotal,
 castleLevel:castleLevel,castleForm:castleForm,
 chestLuckLevel:chestLuckLevel,chestTierRates:chestTierRates,
 unitStage:unitStage,unitStageLabel:unitStageLabel,minionScale:minionScale,
 cardGainForTier:cardGainForTier,cardItemTier:cardItemTier,rollCardTier:rollCardTier,
 cardRarityKey:cardRarityKey,
 chestTierDistribution:chestTierDistribution,
 chestOpenDuration:chestOpenDuration,rollCardTier:rollCardTier,
 ultCooldown:ultCooldown,ultDuration:ultDuration,
 trapGeom:trapGeom,trapBandFor:trapBandFor,plazaGeom:plazaGeom,
 slotLayout:slotLayout,slotPos:slotPos,slotRingRadii:slotRingRadii,
 ultCooldownLevel:ultCooldownLevel,ultDurationLevel:ultDurationLevel,
 rollChestTier:rollChestTier,
 makeCardOptions:makeCardOptions,queueRewardChest:queueRewardChest,
 openRewardChest:openRewardChest,skillLv:skillLv,
 rerollCardOptions:rerollCardOptions,
 chestInteractionLocked:chestInteractionLocked,
 maybeAutoOpenChest:maybeAutoOpenChest,
 skillNodes:()=>SKILL_NODES,skillLinks:()=>SKILL_LINKS,
 treeFx:treeFx,skillUnlocked:skillUnlocked,
 mouseTierGate:typeof mouseTierGate==="function"?mouseTierGate:null,
 mouseDamageTotal:typeof mouseDamageTotal==="function"?mouseDamageTotal:null,
 treeNodeLines:treeNodeLines,
 locale:getLocale,setLocale:setLocale,tr:tr,
 exportTranslationsCSV:exportTranslationsCSV,
 treeBg:()=>TREE_BG_SOURCES[treeBgIndex],
 skillNode:id=>SKILL_NODES.find(n=>n.id===id),
 treeNodeVisible:typeof treeNodeVisible==="function"?treeNodeVisible:null,
 treeVisibleNodes:()=>SKILL_NODES.filter(n=>treeNodeVisible(n)).map(n=>n.id),
 treeRevealState:typeof treeRevealState==="function"?treeRevealState:null,
 fxCoverage:()=>{
  const covered=new Set();
  Object.keys(FX_POOL_USE).forEach(cat=>{(FX_POOLS[cat]||[]).forEach(id=>covered.add(id))});
  return{total:PV.count,covered:covered.size,cats:PV.cats.length};
 },
};
