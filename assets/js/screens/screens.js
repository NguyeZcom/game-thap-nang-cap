/* ============================================================
   16-screens.js: Luồng màn hình: menu, vào trận, tổng kết, thưởng vàng cuối trận
   Game Tháp Nâng Cấp · module classic script, nạp theo thứ tự số
   ============================================================ */
"use strict";
/* ---------------- LUỒNG MÀN HÌNH ---------------- */
function show(id,on){$(id).classList.toggle("hidden",!on)}
function menuStats(){
 const rec=save.recordWave||0;
 const recTxt=rec?tr("BOOK_RECORD_VALUE",
  {stage:Math.floor((rec-1)/10)+1,wave:((rec-1)%10)+1})
  :tr("BOOK_NO_RECORD");
 if($("menuRecord"))$("menuRecord").textContent=recTxt;
 $("menuCoins").textContent=fmtBig(save.coins);
 if($("menuGems"))$("menuGems").textContent=fmtBig(save.gems||0);
 if($("menuShards"))$("menuShards").textContent=(save.shards||0)%1?fmtDecimal(save.shards||0):fmtBig(save.shards||0);
 if($("menuLuck"))$("menuLuck").textContent=chestLuckLevel();
 currencyPills();
 if(typeof syncWorldMapButtons==="function")syncWorldMapButtons();
 if(typeof syncThanThongButtons==="function")syncThanThongButtons();
 if(typeof syncRelicsButton==="function")syncRelicsButton();
 if(typeof syncBanCardsButton==="function")syncBanCardsButton();
 if(typeof syncMenuPixelUiTier==="function")syncMenuPixelUiTier();
 if(typeof renderSaveSlots==="function")renderSaveSlots();
}
function toMenu(){
 if(typeof cancelBossIntro==="function")cancelBossIntro();
 if(typeof cancelUnitIntro==="function")cancelUnitIntro();
 if(typeof cancelGiantIntro==="function")cancelGiantIntro();
 screen="menu";G=null;fxInstances=[];ringFx=null;
 show("menu",true);show("hud",false);show("upgrades",false);show("summary",false);
 show("pause",false);show("levelup",false);show("permBar",false);show("permTip",false);document.body.classList.remove("paused");show("bosswrap",false);show("exitScreen",false);show("dpsBox",false);show("chestOpen",false);show("creditsScreen",false);show("worldMap",false);
 if(window.__worldMapFx)window.__worldMapFx.stop();
 document.body.classList.remove("playing","placing","place-hover");
 menuStats();
}
function startRun(stage,worldStageId){
 if(typeof cancelBossIntro==="function")cancelBossIntro();
 if(typeof cancelUnitIntro==="function")cancelUnitIntro();
 if(typeof cancelGiantIntro==="function")cancelGiantIntro();
 audioInit();
 const wsId=worldStageId||((stage||1)===1?"1-1":null);
 const isDesert=!!(wsId&&wsId.indexOf("2-")===0);
 const isFrost=!!(wsId&&wsId.indexOf("3-")===0);
 const mapNum=isFrost?3:isDesert?2:1;
 G=newRun(wsId&&(wsId.indexOf("1-")===0||isDesert||isFrost)?1:(stage||1));
 G.worldStageId=wsId;
 G.mapNum=mapNum;
 G.isDesert=isDesert;
 G.isFrost=isFrost;
 G.sandstormTimer=isDesert?36:0;
 G.sandstormDur=0;
 G.sandstormPermanent=false;
 G.blizzardTimer=isFrost?32:0;
 G.blizzardDur=0;
 G.blizzardPermanent=false;
 G.quicksandZones=[];
 G.sandTornados=[];
 G.stageIntroPending=true;
 if(typeof WORLD_STAGE_CONFIG!=="undefined"&&WORLD_STAGE_CONFIG[wsId])
  G.waveDur=WORLD_STAGE_CONFIG[wsId].bossTime/9;
 if(typeof recordPlayerRunStarted==="function")recordPlayerRunStarted();
 G.mapBg=pickRandomMapBg(mapNum)+1;
 /* vẽ lại nền để vòng đá ôm đúng số slot tháp đã mở */
 rebuildFields();
 screen="game";fxInstances=[];ringFx=null;
 show("menu",false);show("upgrades",false);show("summary",false);show("pause",false);show("worldMap",false);
 show("exitScreen",false);show("hud",true);show("bosswrap",false);
 document.body.classList.remove("placing","place-hover");
 document.body.classList.add("playing");
 mouse.x=CX;mouse.y=CY-120;
 if(G.startMinion)summonMinion(MINIONS[0]);
 /* Tháp Cung Khởi Đầu (0.1.40): nâng nút sau Mở Slot Tháp thì
    đầu trận có sẵn 1 Tháp Cung ở slot trống đầu tiên, cấp
    tháp bằng cấp nút (1/2/3), chiếm 1 slot như tháp thường */
 const startArcherLv=(typeof skillLv==="function")?skillLv("n214"):0;
 if(startArcherLv>0){
  const archerDef=TOWERS.find(t=>t.id==="archer");
  if(archerDef)buildTower(archerDef,null,Math.min(3,startArcherLv),{isStartArcher:true});
 }
 const startHeroLv=(typeof skillLv==="function")?skillLv("n314"):0;
 if(startHeroLv>0){
  const heroDef=MINIONS.find(m=>m.id==="swordsman")||MINIONS[0];
  if(heroDef)summonMinion(heroDef,Math.min(3,startHeroLv));
 }
 /* Rương Khởi Đầu (017) + Phẩm Chất Rương Khởi Đầu (018):
    đầu trận cộng thêm 1-3 rương, rương đầu tiên bảo đảm đạt
    tối thiểu phẩm chất nút 018 (Hiếm/Sử Thi/Huyền Thoại/Thần Thoại),
    các rương còn lại quay ngẫu nhiên theo Nhân Phẩm bình thường. */
 if(typeof treeFx==="function"&&typeof queueRewardChest==="function"){
  const tfx=treeFx();
  const cnt=Math.max(0,tfx.startChestCount||0);
  const minTier=tfx.startChestMinTier||0;
  for(let i=0;i<cnt;i++){
   const rolled=typeof rollChestTier==="function"?rollChestTier():1;
   const tier=(i===0&&minTier>=2)?Math.max(rolled,minTier):rolled;
   queueRewardChest("start",{context:"normal",tier});
  }
 }
 buildSkillBar();
 if(typeof buildThanThongHudBar==="function")buildThanThongHudBar();
 if(typeof refreshSynergiesUI==="function")refreshSynergiesUI();
 /* DPS một hàng mọi màn: thu gọn sẵn, bấm + mới mở chi tiết */
 const dpsBox=$("dpsBox");
 dpsBox.classList.add("collapsed");
 $("dpsToggle").textContent="+" 
 updateHud();renderDpsPanel(true);if(typeof renderPermBar==="function")renderPermBar();
 logEvent("run_start",{detail:"bắt đầu màn "+G.stage+" · nền "+G.mapBg+"/10"});
 $("btnSpeed").classList.toggle("hidden",!labDone("lab_speed")&&!(typeof DEBUG_MODE!=="undefined"&&DEBUG_MODE));
 $("btnSpeed").textContent="x1";
 openLevelUp();
}
function continueStage(){
 if(!G)return;
 let nextId=null;
 if(typeof WORLD_MAP_STAGES!=="undefined"&&WORLD_MAP_STAGES.length){
  const curIdx=WORLD_MAP_STAGES.findIndex(x=>x.id===G.worldStageId);
  if(curIdx>=0&&curIdx+1<WORLD_MAP_STAGES.length)nextId=WORLD_MAP_STAGES[curIdx+1].id;
  else if(curIdx>=0)nextId=WORLD_MAP_STAGES[curIdx].id;
 }
 show("summary",false);
 startGame(nextId||"1-1");
}
/* Thưởng cuối trận vào kho đúng một lần, dù thua, thắng, hay
   thoát giữa trận về menu:
   - Vàng: nhặt trong trận + thưởng wave/boss.
   - Linh Thạch: wave x3 (tối đa wave 10) + hạ boss 35 Linh Thạch.
   - Mảnh Vỡ Tinh Thể: CỰC HIẾM, chỉ khi xong một màn chơi
     (thắng boss) mới nhận, màn N nhận N mảnh. Slot tháp đầu tiên
     mở bằng 15.000 vàng (0.1.46); mảnh dùng cho các slot sau, Tiến Hoá
     Sớm và Thần Thông. */
function awardRunGold(countRun){
 if(!G||G.awarded)return G?G.coinsEarned||0:0;
 G.awarded=true;
 if(countRun)save.runs=(save.runs||0)+1;
 /* Ngài chốt 24/12/2026: vàng trên sân chưa nhặt tính 50%
    cộng vào cuối trận. Vàng đang bay về lâu đài đã được tính
    là đã nhặt ở gameOver nên không tính lại ở đây. */
 G.goldGroundTotal=0;
 for(const o of G.orbs||[]){
  if(o.done||o.kind!=="gold")continue;
  o.done=true;
  if(o.state==="fly"){
   if(G.economy)G.economy.goldCollected=(G.economy.goldCollected||0)+(Number(o.val)||0);
   G.goldRun=(G.goldRun||0)+(Number(o.val)||0);
  }else G.goldGroundTotal+=Number(o.val)||0;
 }
 G.goldGroundTotal=Math.ceil(G.goldGroundTotal);
 G.goldGroundCredited=Math.ceil(G.goldGroundTotal*50/100);
 if(G.economy){
  G.economy.goldGroundTotal=G.goldGroundTotal;
  G.economy.goldGroundCredited=G.goldGroundCredited;
 }
 /* thưởng cuối trận v0.2.42 giảm cùng tối ưu vàng: wave x4
    (trước x6), hạ Boss +110 (trước +180); thắng màn 1 nhận
    150 thay cho 240, phần giảm chính nằm ở vàng rơi sau
    giây 90 trong killMonster */
 const stCfg=typeof worldStageConfig==="function"?worldStageConfig():null;
 const stageGoldMul=stCfg&&stCfg.goldMul?stCfg.goldMul:1;
 const gGoldMul=typeof GLOBAL_GOLD_MUL!=="undefined"?GLOBAL_GOLD_MUL:1.00;
 const stageId=G.worldStageId||(G.stage===1?"1-1":"1-1");
 const freshReplayMul=typeof stageFreshReplayMul==="function"?stageFreshReplayMul(stageId):1;
 const mapIdx=stCfg&&stCfg.map?stCfg.map:(stageId.indexOf("3-")===0?3:stageId.indexOf("2-")===0?2:1);
 const mapGemMul=mapIdx===3?1.45:mapIdx===2?1.20:1.0;
 G.freshReplayMul=freshReplayMul;
 G.goldBonus=Math.ceil((G.wave*4+G.bossKills*110+(G.stage-1)*30)*gGoldMul*stageGoldMul*freshReplayMul);
 G.coinsEarned=Math.ceil(G.goldRun||0)+G.goldGroundCredited+G.goldBonus;
 const baseGems=Math.ceil((Math.min(10,G.wave)*3+G.bossKills*35)*stageGoldMul);
 const gemDiv=mapIdx===3?24:mapIdx===2?20:16;
 const ratioGems=Math.ceil((G.coinsEarned||0)/gemDiv);
 const pactGemMul=G.pactGemMul||1;
 G.gemsEarned=Math.ceil(Math.max(baseGems,ratioGems)*mapGemMul*(freshReplayMul>1?freshReplayMul:1)*pactGemMul)+Math.ceil(G.comfortGems||0);
 /* Đá đỏ thưởng hạ Boss (cộng thêm +0.5/pha phá trong trận) */
 const BOSS_KILL_SHARDS={"1-1":1,"1-2":1,"1-3":1.5,"2-1":1.5,"2-2":2,"2-3":2.5,"3-1":3,"3-2":3.5,"3-3":4};
 let bossShards=0;
 if(G.victory){
  bossShards=BOSS_KILL_SHARDS[G.worldStageId]!=null
   ?BOSS_KILL_SHARDS[G.worldStageId]
   :Math.max(1,G.stage||1);
 }
 G.shardsEarned=Math.round(((G.shardsRun||0)+bossShards)*10)/10;
 /* THƯỞNG PHÁ ĐẢO BOSS LẦN ĐẦU (Mục 5 — v0.3.3):
    KHÔNG cộng dồn sẵn vào tổng kết! Lưu vào G.firstClearPending để người chơi
    mở rương thưởng riêng trên màn hình thắng Boss lần đầu, nhận xong mới qua tổng kết. */
 const FIRST_CLEAR_GEMS={"1-1":100,"1-2":200,"1-3":350,"2-1":650,"2-2":950,"2-3":1350,"3-1":1900,"3-2":2600,"3-3":3500};
 const isFirstClear=!!G.victory&&(typeof worldStageCompleted==="function"?!worldStageCompleted(stageId):false);
 if(isFirstClear){
  const fcGold=Math.ceil(G.coinsEarned*0.35);
  const fcGems=Math.ceil(G.gemsEarned*0.25)+(FIRST_CLEAR_GEMS[stageId]||200);
  const fcShards=mapIdx===3?2:(mapIdx===2?1.5:1);
  const bDef=typeof bossDefForStage==="function"?bossDefForStage():null;
  G.firstClearPending={
   stageId,
   bossName:(bDef&&(bDef.titleName||bDef.name))||("Boss "+stageId),
   bossImg:(bDef&&bDef.img)||"",
   gold:fcGold,gems:fcGems,shards:fcShards,claimed:false
  };
  G.firstClearBonus={gold:fcGold,gems:fcGems,shards:fcShards};
  if(typeof logEvent==="function")logEvent("first_clear_bonus",{detail:"Phá đảo lần đầu "+stageId+" (chờ mở rương): +"+fcGold+" vàng, +"+fcGems+" Linh Thạch, +"+fcShards+" Đá Đỏ"});
 }
 /* Nhiệm vụ phụ từng màn (Mục #11): kiểm chứng & cộng thưởng 1 lần/nhiệm vụ */
 if(typeof evaluateStageMissionsOnEnd==="function"){
  const mRes=evaluateStageMissionsOnEnd();
  const rw=mRes&&mRes.rewardTotal;
  if(rw){
   G.coinsEarned+=(rw.coins||0);
   G.gemsEarned+=(rw.gems||0);
   G.shardsEarned=Math.round((G.shardsEarned+(rw.shards||0))*10)/10;
  }
 }
 save.coins+=G.coinsEarned;
 addLifetimeGold(G.coinsEarned); /* tổng tích lũy, tiêu không giảm */
 save.gems=(save.gems||0)+G.gemsEarned;
 save.shards=Math.round(((save.shards||0)+G.shardsEarned)*10)/10;
 if(typeof addEarnedResources==="function")
  addEarnedResources({gems:G.gemsEarned,shards:G.shardsEarned});
 if(typeof recordPlayerRunFinished==="function")
  recordPlayerRunFinished(G.victory?"victory":
   G.over?"defeat":"abandoned");
 if(typeof recordWorldMapRun==="function")recordWorldMapRun(G);
 /* Kiểm tra rớt Cổ Vật ẩn cố định (không ghi cách tìm trên UI để tạo cảm giác ngẫu nhiên) */
 if(typeof evaluateHiddenRelicDropsOnEnd==="function"){
  const drop=evaluateHiddenRelicDropsOnEnd(G,stageId);
  if(drop){
   G.relicDrop=drop;
   if(typeof logEvent==="function")logEvent("relic_drop",{detail:(drop.isCopy?"Bản sao Cổ Vật ":"Khai phá Cổ Vật ")+drop.relic.name});
  }
 }
 persist();
 if(typeof appendRunLog==="function")appendRunLog();
 return G.coinsEarned;
}
function gameOver(victory){
 if(!G||G.over)return;
 if(typeof cancelBossIntro==="function")cancelBossIntro();
 if(typeof cancelUnitIntro==="function")cancelUnitIntro();
 if(typeof cancelGiantIntro==="function")cancelGiantIntro();
 G.over=true;G.victory=victory;G.state=victory?"victory":"over";
 /* thắng trận: khe jingle riêng, hết jingle tự về nhạc menu */
 if(victory&&typeof onVictoryMusic==="function")onVictoryMusic();
 if(G.balanceLog)G.balanceLog.result=victory?"thắng boss":"lâu đài sụp đổ";
 logEvent("run_end",{detail:victory?"thắng boss":"lâu đài sụp đổ ở wave "+G.wave+
  " sau "+fmtT(G.time)});
 document.body.classList.remove("playing","paused","placing","place-hover");
 show("dpsBox",false);show("permBar",false);show("permTip",false);show("pauseTip",false);show("bosswrap",false);
 if($("placeBar"))$("placeBar").classList.add("hidden");
 if(typeof hidePermTip==="function")hidePermTip();
 const mapStageNum=G.mapNum||(G.worldStageId&&G.worldStageId.indexOf("3-")===0?3:G.worldStageId&&G.worldStageId.indexOf("2-")===0?2:G.stage);
 const totalWave=(mapStageNum-1)*10+Math.min(10,G.wave);
 if(totalWave>(save.recordWave||0))save.recordWave=totalWave;
 save.recordStage=Math.max(save.recordStage||0,mapStageNum);
 /* đồ đang bay về lâu đài (nhặt thủ công hoặc nam châm kéo)
    được cộng ngay khi trận kết thúc, không mất oan;
    đồ còn nằm trên đất chưa nhặt: vàng tính 50% ở awardRunGold */
 for(const o of G.orbs||[]){
  if(o.done||o.state!=="fly")continue;
  o.done=true;
  if(o.kind==="gold"){
   if(G.economy)G.economy.goldCollected+=o.val;
   G.goldRun=(G.goldRun||0)+o.val;
  }else{
   if(G.economy)G.economy.xpCollected+=o.val;
   G.xp+=o.val;
   while(G.xp>=G.xpNext){G.xp-=G.xpNext;G.level++;G.xpNext=xpNextFor(G.level)}
  }
 }
 let earned=0;
 if(!G.awarded){
  earned=awardRunGold(true);
 }
 if(!victory){
  fx("explosions/big-explosion",CX,CY-30,{scale:2.4,layer:3});
  fx("explosions/shrapnel-blast",CX,CY-30,{scale:2,layer:3});
  G.shake=Math.max(G.shake,save.settings.shake?14:0);
  sfx("boom");
 }
 /* Ghi nhận thành tựu sự kiện đơn lẻ đáng nhớ khi thắng Boss */
 if(victory&&typeof addPlayerStat==="function"){
  const brokenTowers=Object.values(G.towers||{}).some(t=>t&&(t.broken||t.hp<=0))||(G.destroyedTowersCount||0)>0;
  if(!brokenTowers)addPlayerStat("evtFlawlessBoss",1);
  if(G.bossStartTime!=null&&G.bossKillTime!=null&&(G.bossKillTime-G.bossStartTime)<=45)addPlayerStat("evtSpeedBoss",1);
 }
 if(victory&&G.worldStageId==="1-1"&&save&&!save.seenMap11Guide){
  G.pendingMap11Guide=true;
 }
 $("sumTitle").textContent=victory
  ?(tr("SUMMARY_VICTORY",{n:G.stage})+(G.firstClearBonus?" · 🏆 PHÁ ĐẢO LẦN ĐẦU!":""))
  :tr("SUMMARY_DEFEAT");
 /* thẻ chỉ số + báo cáo gọn do renderBalanceReport dựng */
 renderBalanceReport();
 if(typeof debugOnRunEnd==="function")debugOnRunEnd(victory);
 setTimeout(()=>{
  if(!G||!G.over)return;
  if(victory&&G.firstClearPending&&!G.firstClearPending.claimed&&typeof openFirstBossClearModal==="function"){
   openFirstBossClearModal();
  }else{
   show("summary",true);menuStats();
   if(typeof onboardOnSummaryOpened==="function")onboardOnSummaryOpened(victory);
  }
 },victory?500:1100);
}
function openFirstBossClearModal(){
 const m=$("firstBossClearModal"),p=G&&G.firstClearPending;
 if(!m||!p){show("summary",true);menuStats();return}
 const title=$("fbcTitle"),bossNameEl=$("fbcBossName"),sub=$("fbcSub"),img=$("fbcBossImg"),
  rwBox=$("fbcRewards"),btnOpen=$("btnFbcOpen"),btnNext=$("btnFbcNext");
 if(title)title.textContent="🏆 ĐÃ ĐÁNH BẠI BOSS!";
 if(bossNameEl)bossNameEl.textContent=p.bossName.toUpperCase();
 if(sub)sub.textContent="Chiến thắng lần đầu Màn "+p.stageId+" · Bấm mở Rương Thưởng Phá Đảo!";
 if(img){
  if(p.bossImg){img.src=assetURL(p.bossImg);img.classList.remove("hidden")}
  else img.classList.add("hidden");
 }
 if(rwBox){
  rwBox.classList.add("hidden");
  rwBox.innerHTML=
   '<span class="ms-rw coin">🪙 +'+fmtN(p.gold)+' Vàng</span>'+
   '<span class="ms-rw gem">💎 +'+fmtN(p.gems)+' Linh Thạch</span>'+
   '<span class="ms-rw shard">🔴 +'+fmtN(p.shards)+' Đá Đỏ</span>';
 }
 if(btnOpen){
  btnOpen.classList.remove("hidden");btnOpen.disabled=false;
  btnOpen.onclick=()=>{
   if(!G||!G.firstClearPending||G.firstClearPending.claimed)return;
   const fc=G.firstClearPending;
   fc.claimed=true;
   save.coins=(save.coins||0)+fc.gold;
   addLifetimeGold(fc.gold);
   save.gems=(save.gems||0)+fc.gems;
   save.shards=Math.round(((save.shards||0)+fc.shards)*10)/10;
   if(typeof addEarnedResources==="function")addEarnedResources({gems:fc.gems,shards:fc.shards});
   persist();
   if(typeof sfx==="function")sfx("chest",{tier:5,dur:0.65});
   if(rwBox)rwBox.classList.remove("hidden");
   btnOpen.classList.add("hidden");
   if(btnNext)btnNext.classList.remove("hidden");
   menuStats();
  };
 }
 if(btnNext){
  btnNext.classList.add("hidden");
  btnNext.onclick=()=>{
   show("firstBossClearModal",false);
   renderBalanceReport();
   show("summary",true);
   menuStats();
  };
 }
 show("firstBossClearModal",true);
}
