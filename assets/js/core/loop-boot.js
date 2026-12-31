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
let dprStep=0,frameEma=10,dprCooldownUntil=0;
let dprLastChangeAt=-1e9,dprLightSince=0;
function adaptDpr(now,workMs){
 if(!graphicsLevel().adapt){
  if(DPR_SCALE!==1){
   DPR_SCALE=1;dprStep=0;dprLastChangeAt=now;dprLightSince=0;
   resize();
  }
  return;
 }
 /* 0.2.60: đo THỜI GIAN LÀM VIỆC thật của khung (mô
    phỏng + vẽ), không đo khoảng cách rAF: màn 60Hz
    khoảng rAF tối thiểu 16,7ms nên ngưỡng nâng DPR cũ
    không bao giờ đạt, DPR chỉ hạ dần rồi kẹt ở đáy.
    Việc nặng hơn 13ms đều thì hạ một nấc, nhẹ dưới
    7ms đều thì nâng lại một nấc.
    0.2.65 chống dao động hạ/nâng liên tục (nguyên nhân
    nháy như F5 Ngài quở): hạ nấc cách nhau tối thiểu
    4 giây; nâng nấc chỉ khi việc nhẹ dưới 6,5ms liên
    tục đủ 6 giây VÀ đã qua 12 giây kể từ lần đổi nấc
    gần nhất, nên cảnh nặng nhẹ xen kẽ ngắn không làm
    độ phân giải nhảy lên xuống. resize() vẽ lại đồng
    bộ trong cùng lượt nên đổi nấc không còn khung
    trống bị trình ra. */
 frameEma=frameEma*0.92+Math.min(workMs,60)*0.08;
 const active=(screen==="game"&&G&&G.state==="playing")||
  (screen==="menu"&&$("upgrades").classList.contains("hidden")&&
   $("help").classList.contains("hidden")&&
   $("worldMap").classList.contains("hidden"));
 if(frameEma<6.5){if(!dprLightSince)dprLightSince=now}
 else dprLightSince=0;
 if(now<dprCooldownUntil||!active)return;
 if(frameEma>13&&dprStep<DPR_STEPS.length-1&&
    now-dprLastChangeAt>=4000){
  dprStep++;DPR_SCALE=DPR_STEPS[dprStep];
  dprCooldownUntil=now+4000;dprLastChangeAt=now;
  dprLightSince=0;frameEma=10;resize();
 }else if(frameEma<6.5&&dprStep>0&&dprLightSince&&
    now-dprLightSince>=6000&&now-dprLastChangeAt>=12000){
  dprStep--;DPR_SCALE=DPR_STEPS[dprStep];
  dprCooldownUntil=now+4000;dprLastChangeAt=now;
  dprLightSince=0;frameEma=10;resize();
 }
}
let lastRenderAt=0,renderAcc=0;
/* Fixed-Step 30Hz + Nội suy vị trí mượt 60/120/144 FPS (cảm hứng từ Here Comes the Horde) */
const FIXED_SIM_DT=1/30;
const MAX_SIM_STEPS=4;
let simAcc=0;
let RENDER_ALPHA=1;
function snapshotInterpPositions(){
 if(!G)return;
 const ms=G.monsters;
 if(ms){
  for(let i=0;i<ms.length;i++){
   const m=ms[i];
   if(m&&!m.dead){m.prevX=m.x;m.prevY=m.y}
  }
 }
 if(G.minions){
  for(const id in G.minions){
   const mn=G.minions[id];
   if(mn&&mn.alive){mn.prevX=mn.x;mn.prevY=mn.y}
  }
 }
}
function recordPerfSpike(rawGapMs,updateMs,fxMs,renderMs,totalWorkMs){
 if(!G||screen!=="game"||G.state!=="playing")return;
 if(rawGapMs<140&&totalWorkMs<80)return;
 if(!G.balanceLog)return;
 if(!G.balanceLog.perfSpikes)G.balanceLog.perfSpikes=[];
 const frostWaveCnt=(G.fxWaves||[]).filter(w=>w.kind==="frostWave").length;
 const entry={
  t:Math.round((G.time||0)*10)/10,
  wave:G.wave||1,
  rawGapMs:Math.round(rawGapMs),
  workMs:Math.round(totalWorkMs),
  updateMs:Math.round(updateMs),
  fxMs:Math.round(fxMs),
  renderMs:Math.round(renderMs),
  monsters:(G.monsters||[]).length,
  proj:(G.proj||[]).length,
  zones:(G.zones||[]).length,
  fxWaves:(G.fxWaves||[]).length,
  frostWaves:frostWaveCnt,
  particles:(G.particles||[]).length,
  hasFrost:!!(G.towers&&G.towers.frost),
  hasHeal:!!(G.towers&&G.towers.heal)
 };
 const arr=G.balanceLog.perfSpikes;
 if(arr.length<60)arr.push(entry);
 else{
  let minIdx=0;
  for(let i=1;i<arr.length;i++)if(arr[i].rawGapMs<arr[minIdx].rawGapMs)minIdx=i;
  if(entry.rawGapMs>arr[minIdx].rawGapMs)arr[minIdx]=entry;
 }
}
let fpsHudFrames=0,fpsHudAcc=0,fpsHudWorkAcc=0;
function loop(now){labTick();
 requestAnimationFrame(loop);
 const workStart=performance.now();
 const rawGapMs=now-lastT;
 let dt=Math.max(0,Math.min(0.05,rawGapMs/1000));lastT=now;
 if(save&&save.settings&&save.settings.showFps){
  fpsHudFrames++;fpsHudAcc+=Math.min(250,Math.max(0,rawGapMs));
  if(fpsHudAcc>=400){
   const el=$("fpsBadgeHud");
   if(el){
    const fps=Math.round((fpsHudFrames*1000)/Math.max(1,fpsHudAcc));
    const avgW=Math.round(fpsHudWorkAcc/Math.max(1,fpsHudFrames));
    el.textContent=fps+" FPS · "+avgW+"ms";
    el.classList.toggle("low",fps<30);
    el.classList.toggle("warn",fps>=30&&fps<50);
   }
   fpsHudFrames=0;fpsHudAcc=0;fpsHudWorkAcc=0;
  }
 }
 let updateMs=0,fxMs=0,renderMs=0;
 updateMusic(dt);
 if(screen==="game"&&G&&G.state==="playing"&&G.hitStop>0){G.hitStop=Math.max(0,G.hitStop-dt);RENDER_ALPHA=1}
 else if(screen==="game"&&G&&G.state==="playing"){
  const tU=performance.now();
  if(G.bot)botStep();
  let addTime=dt*G.speedMul*(G.gameSpeed||1);
  if(typeof DEBUG_MODE!=="undefined"&&DEBUG_MODE&&G.debugFrozen){
   addTime=Math.min(G.debugStepSeconds||0,2);
   G.debugStepSeconds=Math.max(0,(G.debugStepSeconds||0)-addTime);
  }
  simAcc=Math.min(simAcc+addTime,FIXED_SIM_DT*MAX_SIM_STEPS);
  let steps=0;
  while(simAcc>=FIXED_SIM_DT&&steps<MAX_SIM_STEPS&&G.state==="playing"){
   snapshotInterpPositions();
   updateGame(FIXED_SIM_DT);
   simAcc-=FIXED_SIM_DT;
   steps++;
   if(G.bot)botStep();
  }
  RENDER_ALPHA=G.state==="playing"?clamp(simAcc/FIXED_SIM_DT,0,1):1;
  updateMs=performance.now()-tU;
 }else{
  simAcc=0;RENDER_ALPHA=1;
 }
 const tF=performance.now();
 updateFx(dt); /* hiệu ứng luôn hết hạn đúng giờ, kể cả lúc chọn thẻ/tạm dừng */
 fxMs=performance.now()-tF;
 /* CHỈ CẢNH ĐANG HIỆN MỚI VẼ (0.2.60, Ngài chốt tối ưu
    FPS mọi cảnh):
    - Cây kỹ năng, Chiến Tích, Bản Đồ, Cài Đặt, Credits
      che kín màn hình: dừng hẳn vẽ cảnh phía sau.
    - Chọn thẻ/rương, tạm dừng, tổng kết: cảnh trận phía
      sau chỉ là nền mờ, vẽ 30 khung/giây là đủ êm, thẻ
      và nút DOM vẫn mượt 60 khung/giây.
    - Menu điện thoại dọc: panel phủ kín, cảnh chờ phía
      sau vẽ 30 khung/giây, dt cộng dồn nên quái/tháp/Tướng
      vẫn chạy đúng tốc độ.
    - Trong trận đang đánh: vẽ mọi khung như cũ. */
 const covered=
  !$("upgrades").classList.contains("hidden")||
  !$("worldMap").classList.contains("hidden");
 const menuModalSlow=screen==="menu"&&(
  !$("help").classList.contains("hidden")||
  !$("settings").classList.contains("hidden")||
  !$("creditsScreen").classList.contains("hidden"));
 if(!covered){
  const throttle=
   !$("levelup").classList.contains("hidden")||
   !$("pause").classList.contains("hidden")||
   !$("chestOpen").classList.contains("hidden")||
   !$("summary").classList.contains("hidden")||
   (screen==="menu"&&typeof isMobileLayout==="function"&&
    isMobileLayout());
  renderAcc+=menuModalSlow?(dt/3):dt;
  if(!throttle||now-lastRenderAt>=33){
   lastRenderAt=now;
   const tR=performance.now();
   render(Math.min(renderAcc,0.1));
   renderMs=performance.now()-tR;
   renderAcc=0;
   const totalWorkMs=performance.now()-workStart;
   if(save&&save.settings&&save.settings.showFps)fpsHudWorkAcc+=totalWorkMs;
   adaptDpr(now,totalWorkMs);
   recordPerfSpike(rawGapMs,updateMs,fxMs,renderMs,totalWorkMs);
  }
 }else renderAcc=0;
 /* Self-Healing Watchdog (v0.3.1): nếu game bị kẹt state modal (chest/levelup/bossIntro/unitIntro/pact)
    mà KHÔNG có bất kỳ overlay nào đang hiện quá 1,5 giây -> tự giải phóng về "playing" chống đơ vĩnh viễn! */
 if(screen==="game"&&G&&!G.over&&!G.pausedFlag&&
    (G.state==="chest"||G.state==="levelup"||G.state==="bossIntro"||G.state==="unitIntro"||G.state==="pact")){
  const anyModal=
   ($("levelup")&&!$("levelup").classList.contains("hidden"))||
   ($("chestOpen")&&!$("chestOpen").classList.contains("hidden"))||
   ($("bossIntro")&&!$("bossIntro").classList.contains("hidden"))||
   ($("unitIntro")&&!$("unitIntro").classList.contains("hidden"))||
   ($("meoPactModal")&&!$("meoPactModal").classList.contains("hidden"));
  if(!anyModal){
   G._stuckNoModalT=(G._stuckNoModalT||0)+dt;
   if(G._stuckNoModalT>=1.5){
    G._stuckNoModalT=0;G.chestOpening=false;G.state="playing";
    if(typeof updateRewardBtn==="function")updateRewardBtn();
   }
  }else G._stuckNoModalT=0;
 }else if(G)G._stuckNoModalT=0;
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
/* ==================== MÀN HÌNH LOADING KHỞI ĐỘNG (CHỐNG VỠ NỀN & CHỚP NÚT) ==================== */
(function runBootLoader(){
 const el=$("bootLoader");
 if(!el)return;
 const fill=$("bootLoadFill"),pctEl=$("bootLoadPct"),stEl=$("bootLoadStatus"),detEl=$("bootLoadDetail"),tipEl=$("bootLoadTip");
 const tips=[
  "Mẹo: Dùng chuột quét lên đồng minh bị đóng băng hoặc Cự Kiếm Boss Map 3 để phá giải!",
  "Mẹo: Mở khóa kỹ năng 'Tao nghỉ chơi với mày' để cấm thẻ không muốn xuất hiện trong trận.",
  "Mẹo: Sát thương Phép phá Giáp cực mạnh (x1,5), Sát thương Vật Lý vào Máu rất thấm (x1,25).",
  "Mẹo: Tháp Hố Đen kéo quái và tự đẩy ngược ra xa Lâu Đài — cực mạnh khi thủ wave đông!"
 ];
 if(tipEl)tipEl.textContent=tips[Math.floor(Math.random()*tips.length)];
 const tier=(typeof worldStageCompleted==="function"&&worldStageCompleted("1-1"))?"adv":"basic";
 const sliceBases=[
  tier+"_1_gold",tier+"_1_red",
  tier+"_1_teal",tier+"_2_teal",tier+"_3_teal",tier+"_4_teal",tier+"_5_teal",tier+"_6_teal",
  "custom1_1_teal","custom2_1_teal"
 ];
 const storyAlreadySeen=!!localStorage.getItem("ttt_story_intro_seen_v1");
 const urls=[
  "assets/maps/map-01.webp",
  "assets/towers/castle-form1.webp",
  "assets/towers/castle-form2.webp",
  "assets/towers/castle-form3.webp",
  "assets/towers/tower-archer.webp",
  "assets/towers/tower-cannon.webp",
  "assets/towers/tower-wind.webp",
  "assets/chars/hero/swordsman-lv1.webp",
  "assets/chars/hero/shieldbearer-lv1.webp",
  "assets/chars/hero/archer-lv1.webp",
  "assets/ui/menu-parchment-dark.webp",
  "assets/ui/dialogue-frame-wood.webp",
  "assets/ui/buttons_demo/grunge_btn_01.webp",
  "assets/ui/buttons_demo/wear_01.webp",
  "assets/ui/buttons_demo/wear_02.webp"
 ];
 /* Chỉ preload 12 ảnh cắt cảnh/VN khi người chơi CHƯA xem mở đầu (tránh lag loading thừa) */
 if(!storyAlreadySeen){
  urls.push(
   "assets/story/1-1-2-end.webp",
   "assets/story/1-2-demon-wake.webp",
   "assets/story/1-3-chill-town.webp",
   "assets/story/1-4-king-jojo.webp",
   "assets/story/1-5-hero-poster.webp",
   "assets/story/1-6-demon-throne.webp",
   "assets/story/vn-palace-hall.webp",
   "assets/story/vn-king-jojo.webp",
   "assets/story/vn-player-base.webp",
   "assets/story/vn-mascot-ghost.webp",
   "assets/story/vn-mascot-ghost-head.webp",
   "assets/story/vn-mascot-ghost-body.webp"
  );
 }
 sliceBases.forEach(b=>{
  urls.push("assets/ui/buttons_pixel3/"+b+"_L.webp");
  urls.push("assets/ui/buttons_pixel3/"+b+"_M.webp");
  urls.push("assets/ui/buttons_pixel3/"+b+"_R.webp");
 });
 const total=urls.length+1; /* +1 cho font chữ */
 let done=0,finished=false;
 const startMs=performance.now();
 const setProg=(p,status,detail)=>{
  const clamped=Math.max(6,Math.min(100,Math.round(p)));
  if(fill)fill.style.width=clamped+"%";
  if(pctEl)pctEl.textContent=clamped+"%";
  if(status&&stEl)stEl.textContent=status;
  if(detail&&detEl)detEl.textContent=detail;
 };
 const finish=()=>{
  if(finished)return;
  finished=true;
  setProg(100,"Sẵn sàng chiến đấu!","Hoàn tất nạp giao diện");
  const waitMore=Math.max(0,380-(performance.now()-startMs));
  setTimeout(()=>{
   if(typeof window.__refreshPixelUiSkin==="function")window.__refreshPixelUiSkin();
   el.classList.add("done");
   try{window.dispatchEvent(new Event("ttt-boot-done"));}catch(_){}
   setTimeout(()=>{if(el.parentNode)el.parentNode.removeChild(el);},450);
  },waitMore);
 };
 const tick=(label)=>{
  done++;
  const pct=6+(done/total)*94;
  setProg(pct,done>=total?"Hoàn tất tải tài nguyên!":"Đang tải giao diện & bản đồ...",label||("Đã nạp "+done+"/"+total));
  if(done>=total)finish();
 };
 /* 1. Chờ Font chữ tiếng Việt (giới hạn 1,8s phòng lỗi font) */
 let fontDone=false;
 const markFont=()=>{if(fontDone)return;fontDone=true;tick("Đã nạp phông chữ Việt");};
 if(document.fonts&&document.fonts.ready){
  document.fonts.ready.then(markFont).catch(markFont);
  setTimeout(markFont,1800);
 }else markFont();
 /* 2. Tải song song gói ảnh cốt lõi của Menu */
 urls.forEach(u=>{
  const im=new Image();
  const onEnd=()=>tick("Đang nạp tài nguyên ("+done+"/"+total+")");
  im.onload=onEnd;
  im.onerror=onEnd;
  im.src=typeof assetURL==="function"?assetURL(u):u;
 });
 /* 3. Timeout an toàn tuyệt đối (tối đa 5,5s không bao giờ treo màn hình) */
 setTimeout(finish,5500);
})();
/* móc kiểm chứng kỹ thuật (chỉ mở mutator/cheat khi DEBUG_MODE=true) */
const _IS_DBG=(typeof DEBUG_MODE!=="undefined"&&DEBUG_MODE);
window.__game={
 get G(){return _IS_DBG?G:null},get save(){return _IS_DBG?save:null},PV,FX_POOLS,FX_POOL_USE,
 start:_IS_DBG?startRun:null,cast:_IS_DBG?castSkill:null,menu:_IS_DBG?toMenu:null,openWorldMap:typeof openWorldMap==="function"?openWorldMap:null,worldMapProgress:typeof worldMapProgress==="function"?worldMapProgress:null,worldStageAvailable:typeof worldStageAvailable==="function"?worldStageAvailable:null,worldMapStages:typeof WORLD_MAP_STAGES!=="undefined"?WORLD_MAP_STAGES:null,
 mapBg:()=>({index:mapBgIndex,path:mapBgIndex>=0?MAP_BG_PATHS[mapBgIndex]:null,
  loaded:!!(mapBgImg&&mapBgImg.complete&&mapBgImg.naturalWidth)}),
 resetPlaythrough:_IS_DBG?resetPlaythrough:null,
 spawnMonster:_IS_DBG?spawnMonster:null,spawnBoss:_IS_DBG?spawnBoss:null,
 spawnEncircleWave:_IS_DBG?spawnEncircleWave:null,spawnGiantMonster:_IS_DBG?spawnGiantMonster:null,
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
 buySkillNode:_IS_DBG&&(typeof buySkillNode==="function")?buySkillNode:null,
 magnetSpeed:magnetSpeed,magnetMaxDist:magnetMaxDist,
 trapSpan:typeof trapSpan==="function"?trapSpan:null,
 trapAt:typeof trapAt==="function"?trapAt:null,
 damageMonster:_IS_DBG?damageMonster:null,pauseGame:pauseGame,
 castleShieldStats:castleShieldStats,castleShieldMax:castleShieldMax,
 castleShieldUnlocked:castleShieldUnlocked,dpsRows:dpsRows,
 pauseTipDataAt:pauseTipDataAt,applyPowerCard:_IS_DBG?applyPowerCard:null,
 placeTrap:_IS_DBG?placeTrap:null,buildTower:_IS_DBG?buildTower:null,summonMinion:_IS_DBG?summonMinion:null,
 bossAoeTargets:typeof bossAoeTargets==="function"?bossAoeTargets:null,
 bossAoeAmount:typeof bossAoeAmount==="function"?bossAoeAmount:null,
 goldTimeValueMul:typeof goldTimeValueMul==="function"?goldTimeValueMul:null,
 hiddenGoldChanceMul:typeof hiddenGoldChanceMul==="function"?hiddenGoldChanceMul:null,
 lv10GoldMul:typeof lv10GoldMul==="function"?lv10GoldMul:null,
 queueUnitIntro:_IS_DBG&&(typeof queueUnitIntro==="function")?queueUnitIntro:null,
 setBot:_IS_DBG?((on,speed)=>{if(G){G.bot=!!on;G.speedMul=speed||1}}):null,
 viewInfo:()=>({view:VIEW,w:W,h:H,cx:CX,cy:CY,
  mobile:isMobileLayout(),key:mobileViewKey(),
  factor:MOBILE_VIEW_FACTOR[mobileViewKey()]}),
 resize:resize,syncSettings:syncSettings,version:GAME_VERSION,
 adaptDpr:adaptDpr,
 dprInfo:()=>({step:dprStep,scale:DPR_SCALE,dpr:DPR,
  ema:frameEma,lastChangeAt:dprLastChangeAt,
  lightSince:dprLightSince,cooldownUntil:dprCooldownUntil}),
 bgm:typeof bgmState==="function"?bgmState:null,
 buildBalanceReportJson:buildBalanceReportJson,
 updateGame:_IS_DBG&&(typeof updateGame==="function")?updateGame:null,
 damageSubTower:_IS_DBG&&(typeof damageSubTower==="function")?damageSubTower:null,
 targetStats:typeof debugTargetStats==="function"?debugTargetStats:null,
 debug:(_IS_DBG&&typeof debugApi!=="undefined")?debugApi:null,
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
 cardGainForTier:cardGainForTier,cardItemTier:cardItemTier,finalizeCard:finalizeCard,finalizeAssignedCard:finalizeAssignedCard,cardValidForAssignedTier:cardValidForAssignedTier,
 cardRarityKey:cardRarityKey,
 chestTierDistribution:chestTierDistribution,
 chestOpenDuration:chestOpenDuration,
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
