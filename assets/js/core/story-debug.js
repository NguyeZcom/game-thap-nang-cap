/* ============================================================
   story-debug.js: DEBUG chỉ khi ?debug=1: người chơi thường
   không thấy panel, không có x5/x10, không bất tử; save test
   tách riêng (xem core-save.js) nên cấp tài nguyên/mở nút ở
   đây không đụng save thật, không đổi cân bằng bản thường.
   ============================================================ */
"use strict";

/* ---------------- SỐ LIỆU CHỌN MỤC TIÊU ---------------- */
function debugTargetStats(){
 const base=(typeof G!=="undefined"&&G&&G.targetStats)||{};
 const cur={tower:0,castle:0,minion:0,clone:0,alive:0};
 if(typeof G!=="undefined"&&G&&G.monsters)
  for(const m of G.monsters){
   if(m.dead)continue;
   cur.alive++;
   if(cur[m.aggroKind]!=null)cur[m.aggroKind]++;
  }
 const decisions=base.decisionsWithTower||0;
 const bypass=base.everBypass||0;
 return Object.assign({},base,{
  current:cur,
  bypassRatePercent:decisions
   ?Math.round(bypass/decisions*10000)/100:0,
  time:typeof G!=="undefined"&&G?Math.ceil(G.time||0):0,
  wave:typeof G!=="undefined"&&G?G.wave:0,
  stage:typeof G!=="undefined"&&G?G.stage:0,
  castleHp:typeof G!=="undefined"&&G?Math.ceil(Math.max(0,G.hp)):0,
  castleMaxHp:typeof G!=="undefined"&&G?G.maxHp:0,
  kills:typeof G!=="undefined"&&G?G.kills:0,
  speed:typeof G!=="undefined"&&G?(G.gameSpeed||1):1,
  state:typeof G!=="undefined"&&G?G.state:"menu",
 });
}
function debugStatsText(){
 const s=debugTargetStats();
 const lines=[
  "Thời gian "+fmtT(s.time)+" · Màn "+s.stage+" · Wave "+s.wave+
   " · x"+s.speed+" · "+s.state,
  "Lâu Đài "+fmtN(s.castleHp)+" / "+fmtN(s.castleMaxHp)+
   " · quái sống "+s.current.alive+" · đã giết "+fmtN(s.kills),
  "Đang đánh: Tháp "+s.current.tower+" · Lâu Đài "+
   s.current.castle+" · Tướng "+s.current.minion+
   " · bóng giả "+s.current.clone,
  "Từng đánh Tháp "+(s.everTower||0)+" / quyết định khi còn Tháp "+
   (s.decisionsWithTower||0),
  "Bỏ qua Tháp "+(s.everBypass||0)+" ("+s.bypassRatePercent+
   "%) · thường "+(s.bypassNormal||0)+
   " · tinh anh nhẹ "+(s.bypassEliteLight||0)+
   " · tinh anh "+(s.bypassElite||0)+
   " · khổng lồ "+(s.bypassGiant||0)+
   " · Boss "+(s.bypassBoss||0),
  "Tháp vỡ "+(s.towerDowns||0)+
   " · chuyển mục tiêu sau tháp vỡ "+
   (s.retargetAfterTowerDown||0),
  "Đòn vào Tháp "+(s.towerHits||0)+" ("+fmtN(s.towerDamage||0)+
   " máu) · đòn vào Lâu Đài "+(s.castleHits||0)+
   " ("+fmtN(s.castleDamageAttempted||0)+" sát thương thử)",
 ];
 if(typeof save!=="undefined"&&save)
  lines.push("Save debug: "+fmtN(save.coins||0)+" vàng · "+
   fmtN(save.gems||0)+" Linh Thạch · "+fmtN(save.shards||0)+" Mảnh");
 return lines.join("\n");
}
function debugStatus(msg){
 const el=$("debugStatus");if(el)el.textContent=msg||"";
}
function debugSyncPanel(){
 if(!(typeof DEBUG_MODE!=="undefined"&&DEBUG_MODE))return;
 const panel=$("debugPanel");if(!panel)return;
 panel.classList.remove("hidden");
 const stats=$("debugStats");
 if(stats)stats.textContent=(typeof G!=="undefined"&&G)
  ?debugStatsText()
  :"Chưa vào trận.\n"+debugStatsText().split("\n").slice(-1)[0];
 document.querySelectorAll("[data-dbg-speed]").forEach(b=>{
  const on=typeof G!=="undefined"&&G&&
   Number(b.dataset.dbgSpeed)===(G.gameSpeed||1);
  b.classList.toggle("on",!!on);
 });
 const freeze=$("dbgFreeze");
 if(freeze){
  const on=typeof G!=="undefined"&&G&&G.debugFrozen;
  freeze.textContent=on?"Chạy tiếp":"Đóng băng";
  freeze.classList.toggle("on",!!on);
 }
 const inv=$("dbgInvincible");
 if(inv){
  const on=typeof G!=="undefined"&&G&&G.debugInvincible;
  inv.textContent="Bất tử Lâu Đài: "+(on?"Bật":"Tắt");
  inv.classList.toggle("on",!!on);
 }
}
function debugNeedRun(){
 if(typeof G!=="undefined"&&G)return true;
 debugStatus("Chưa vào trận: bấm Vào trận trước.");
 return false;
}
function _dbgGuard(){return typeof DEBUG_MODE!=="undefined"&&DEBUG_MODE;}
function debugSetSpeed(n){
 if(!_dbgGuard()||!debugNeedRun())return;
 G.gameSpeed=[1,2,5,10].includes(n)?n:1;
 const btn=$("btnSpeed");
 if(btn){btn.classList.remove("hidden");
  btn.textContent="x"+G.gameSpeed}
 debugStatus("Tốc độ x"+G.gameSpeed);
 debugSyncPanel();
}
function debugJumpWave(n){
 if(!_dbgGuard()||!debugNeedRun())return;
 n=clamp(Math.floor(n)||1,1,9);
 if(G.boss&&!G.boss.dead){
  G.boss.dead=true;G.boss=null;
  G.monsters=G.monsters.filter(m=>!m.dead);
  show("bosswrap",false);
 }
 G.wave=n;G.waveTime=0;G.spawnTimer=Math.min(G.spawnTimer||0.5,0.2);
 G.bossIntroDone=false;
 if(G.state==="pick"||G.state==="levelup"){
  G.pendingPicks=0;show("levelup",false);G.state="playing";
 }
 logEvent("debug_wave",{detail:"debug nhảy tới wave "+n});
 debugStatus("Đã nhảy tới Wave "+n);
 debugSyncPanel();
}
function debugCallBoss(){
 if(!_dbgGuard()||!debugNeedRun())return;
 if(G.boss&&!G.boss.dead){debugStatus("Boss đang ở trong trận.");return}
 G.wave=10;G.waveTime=0;G.pendingPicks=0;G.bossIntroDone=true;
 show("levelup",false);show("pause",false);
 G.pausedFlag=false;G.state="playing";
 spawnBoss();
 logEvent("debug_boss",{detail:"debug gọi Boss"});
 debugStatus("Đã gọi Boss.");
 debugSyncPanel();
}
function debugGrant(kind){
 if(!_dbgGuard())return;
 if(kind==="xp"){
  if(!debugNeedRun())return;
  addXp(50);updateHud();
  debugStatus("+50 EXP trong trận (cấp "+G.level+").");
 }else if(kind==="coins"){
  save.coins=(save.coins||0)+1000;addLifetimeGold(1000);
  debugStatus("+1.000 vàng vào save debug.");
 }else if(kind==="gems"){
  save.gems=(save.gems||0)+100;
  debugStatus("+100 Linh Thạch vào save debug.");
 }else if(kind==="shards"){
  save.shards=(save.shards||0)+10;
  debugStatus("+10 Mảnh Vỡ Tinh Thể vào save debug.");
 }
 persist();menuStats();
 if(typeof currencyPills==="function")currencyPills();
 debugSyncPanel();
}
function debugUnlockNodes(mode){
 if(!_dbgGuard())return;
 if(!save.skilltree)save.skilltree={};
 if(mode==="107"){
  save.skilltree.n107=Math.max(1,save.skilltree.n107||0);
  debugStatus("Đã mở nút 107 Lâu Đài trong save debug.");
 }else{
  SKILL_NODES.forEach(node=>{
   const want=mode==="max"?node.max:1;
   save.skilltree[node.id]=Math.max(save.skilltree[node.id]||0,want);
  });
  debugStatus(mode==="max"
   ?"Đã max mọi nút cây kỹ năng trong save debug (áp dụng trận sau)."
   :"Đã mở mọi nút Lv1 trong save debug (áp dụng trận sau).");
 }
 if(typeof treeBonusCache!=="undefined")treeBonusCache=null;
 persist();menuStats();
 if(typeof currencyPills==="function")currencyPills();
 if(!$("upgrades").classList.contains("hidden")&&
  typeof drawSkillTree==="function")drawSkillTree();
 debugSyncPanel();
}
let debugResetArmed=false;
function debugResetSave(){
 if(!_dbgGuard())return;
 const btn=$("dbgResetSave");
 if(!debugResetArmed){
  debugResetArmed=true;
  if(btn)btn.textContent="Bấm nữa để reset save test";
  debugStatus("Reset chỉ xóa save debug riêng, không đụng save thường.");
  setTimeout(()=>{debugResetArmed=false;
   if(btn)btn.textContent="Reset save test"},4000);
  return;
 }
 debugResetArmed=false;
 if(btn)btn.textContent="Reset save test";
 wipePlayerProgress(); /* coins về 49, chỉ khóa save debug */
 toMenu();syncSettings();menuStats();
 debugStatus("Đã reset save test: 49 vàng, cây kỹ năng về ban đầu.");
 debugSyncPanel();
}
function debugOnRunEnd(victory){
 if(!(typeof DEBUG_MODE!=="undefined"&&DEBUG_MODE))return;
 const box=$("debugSummary");if(!box)return;
 box.innerHTML="";
 const h=document.createElement("h3");
 h.textContent="Tóm tắt debug cuối trận: "+
  (victory?"thắng Boss":"Lâu Đài sụp đổ");
 const pre=document.createElement("pre");
 pre.textContent=debugStatsText();
 box.appendChild(h);box.appendChild(pre);
 box.classList.remove("hidden");
 debugSyncPanel();
}
let debugCurrentTierPct=0;
function debugApplySkillTier(pct){
 if(!_dbgGuard())return;
 pct=clamp(Math.round(Number(pct)||0),0,100);
 debugCurrentTierPct=pct;
 if(!save.skilltree)save.skilltree={};
 const ratio=pct/100;
 SKILL_NODES.forEach(node=>{
  if(pct<=0){
   save.skilltree[node.id]=(node.id==="n107")?1:0;
  }else if(pct>=100){
   save.skilltree[node.id]=node.max;
  }else{
   let lv=Math.round(node.max*ratio);
   if(node.id==="n107")lv=Math.max(1,lv);
   else if(node.max===1)lv=pct>=Math.min(75,Math.max(15,(node.minSpent||0)>0?55:20))?1:0;
   else if(lv===0&&pct>=15&&(!node.parent||node.parent==="n107"))lv=1;
   save.skilltree[node.id]=clamp(lv,0,node.max);
  }
 });
 /* bảo đảm mọi nút đã nâng đều mở khóa nút cha hợp lệ */
 for(let pass=0;pass<6;pass++){
  SKILL_NODES.forEach(node=>{
   if((save.skilltree[node.id]||0)>0&&node.parent){
    const p=SKILL_NODES.find(x=>x.id===node.parent);
    if(p)save.skilltree[p.id]=Math.max(save.skilltree[p.id]||0,node.parentMax?p.max:1);
   }
  });
 }
 if(typeof treeBonusCache!=="undefined")treeBonusCache=null;
 persist();menuStats();
 if(typeof currencyPills==="function")currencyPills();
 if(!$("upgrades").classList.contains("hidden")&&
  typeof drawSkillTree==="function")drawSkillTree();
 const totalPts=SKILL_NODES.reduce((s,n)=>s+(save.skilltree[n.id]||0),0);
 const maxPts=SKILL_NODES.reduce((s,n)=>s+n.max,0);
 debugStatus("Đã đặt cây kỹ năng mức "+pct+"% ("+totalPts+"/"+maxPts+" điểm · áp dụng trận sau).");
 debugSyncPanel();
}
function debugUnlockAllStages(){
 if(!_dbgGuard())return;
 const wm=typeof worldMapProgress==="function"
  ?worldMapProgress()
  :(save.worldMap=save.worldMap||{unlocked:true,seeded:true,desertRevealPending:false,stages:{}});
 wm.unlocked=true;
 wm.seeded=true;
 wm.desertRevealPending=false;
 if(!wm.stages||typeof wm.stages!=="object")wm.stages={};
 if(typeof WORLD_MAP_STAGES!=="undefined"){
  WORLD_MAP_STAGES.forEach(def=>{
   const prev=wm.stages[def.id]||{};
   wm.stages[def.id]=Object.assign({
    completed:true,completions:Math.max(1,prev.completions||0),
    attempts:Math.max(1,prev.attempts||0),defeats:prev.defeats||0,
    bestSeconds:prev.bestSeconds||120,totalSeconds:prev.totalSeconds||120,
    gold:prev.gold||0,gems:prev.gems||0,shards:prev.shards||0,boss:prev.boss||""
   },prev,{completed:true});
  });
 }
 save.maxStage=9;
 persist();menuStats();
 if(typeof syncWorldMapButtons==="function")syncWorldMapButtons();
 if(typeof pickRandomMenuBg==="function")pickRandomMenuBg();
 if($("worldMap")&&!$("worldMap").classList.contains("hidden")&&
    typeof renderWorldMap==="function")renderWorldMap();
 debugStatus("Đã mở khóa toàn bộ 9 màn (1-1 → 3-3) và hiện nút Bản Đồ.");
 debugSyncPanel();
}
const debugApi={
 stats:debugTargetStats,statsText:debugStatsText,
 setSpeed:debugSetSpeed,jumpWave:debugJumpWave,
 callBoss:debugCallBoss,grant:debugGrant,
 unlockNodes:debugUnlockNodes,applyTier:debugApplySkillTier,
 unlockStages:debugUnlockAllStages,resetSave:debugResetSave,
 setFrozen:on=>{if(G){G.debugFrozen=!!on;debugSyncPanel()}},
 step:seconds=>{if(G){G.debugFrozen=true;
  G.debugStepSeconds=(G.debugStepSeconds||0)+(seconds||1/60);
  debugSyncPanel()}},
 setInvincible:on=>{if(G){G.debugInvincible=!!on;debugSyncPanel()}},
};
function initDebugPanel(){
 if(!(typeof DEBUG_MODE!=="undefined"&&DEBUG_MODE))return;
 const panel=$("debugPanel");if(!panel)return;
 panel.classList.remove("hidden");
 $("dbgCollapse").onclick=()=>{
  const body=$("dbgBody");
  const hidden=body.classList.toggle("hidden");
  $("dbgCollapse").textContent=hidden?"Mở rộng":"Thu gọn";
 };
 $("dbgStart").onclick=()=>{audioInit();startRun(1);
  debugStatus("Đã vào trận ở màn chọn thẻ khởi đầu.");
  debugSyncPanel()};
 document.querySelectorAll("[data-dbg-speed]").forEach(b=>{
  b.onclick=()=>debugSetSpeed(Number(b.dataset.dbgSpeed));
 });
 $("dbgFreeze").onclick=()=>{
  if(!debugNeedRun())return;
  G.debugFrozen=!G.debugFrozen;G.debugStepSeconds=0;
  debugStatus(G.debugFrozen
   ?"Đã đóng băng trận. Bước 1/60s chạy đúng một khung mô phỏng."
   :"Trận chạy tiếp.");
  debugSyncPanel();
 };
 $("dbgStep").onclick=()=>{
  if(!debugNeedRun())return;
  G.debugFrozen=true;
  G.debugStepSeconds=(G.debugStepSeconds||0)+1/60;
  debugStatus(G.state==="playing"
   ?"Chạy một bước 1/60 giây."
   :"Đang ở màn chọn thẻ/tạm dừng: bước mô phỏng chỉ chạy khi trận đang chơi.");
  debugSyncPanel();
 };
 $("dbgStep1s").onclick=()=>{
  if(!debugNeedRun())return;
  G.debugFrozen=true;
  G.debugStepSeconds=(G.debugStepSeconds||0)+1;
  debugStatus("Chạy thêm 1 giây mô phỏng rồi đóng băng.");
  debugSyncPanel();
 };
 $("dbgWaveNext").onclick=()=>{
  if(!debugNeedRun())return;
  if(G.wave>=9)debugCallBoss();
  else debugJumpWave(G.wave+1);
 };
 document.querySelectorAll("[data-dbg-wave]").forEach(b=>{
  b.onclick=()=>debugJumpWave(Number(b.dataset.dbgWave));
 });
 $("dbgBoss").onclick=debugCallBoss;
 document.querySelectorAll("[data-dbg-grant]").forEach(b=>{
  b.onclick=()=>debugGrant(b.dataset.dbgGrant);
 });
 $("dbgUnlock107").onclick=()=>debugUnlockNodes("107");
 $("dbgUnlockAll").onclick=()=>debugUnlockNodes("all");
 $("dbgMaxAll").onclick=()=>debugUnlockNodes("max");
 document.querySelectorAll("[data-dbg-tier]").forEach(b=>{
  b.onclick=()=>debugApplySkillTier(Number(b.dataset.dbgTier));
 });
 if($("dbgTierDown"))$("dbgTierDown").onclick=()=>debugApplySkillTier(debugCurrentTierPct-10);
 if($("dbgTierUp"))$("dbgTierUp").onclick=()=>debugApplySkillTier(debugCurrentTierPct+10);
 if($("dbgUnlockStages"))$("dbgUnlockStages").onclick=debugUnlockAllStages;
 $("dbgInvincible").onclick=()=>{
  if(!debugNeedRun())return;
  G.debugInvincible=!G.debugInvincible;
  debugStatus("Bất tử Lâu Đài: "+(G.debugInvincible?"Bật":"Tắt")+
   " (chỉ debug).");
  debugSyncPanel();
 };
 $("dbgResetSave").onclick=debugResetSave;
 debugSyncPanel();
 setInterval(debugSyncPanel,300);
}

initDebugPanel();
