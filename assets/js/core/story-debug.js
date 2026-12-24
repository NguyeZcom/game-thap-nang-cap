/* ============================================================
   story-debug.js — 0.2.2 (Ngài chốt "Làm hết" qua Mú)
   1) DEBUG chỉ khi ?debug=1: người chơi thường không thấy
      panel, không có x5/x10, không bất tử; save test tách
      riêng (xem core-save.js) nên cấp tài nguyên/mở nút ở
      đây không đụng save thật, không đổi cân bằng bản thường.
   2) INTRO manga/truyện tranh: khung nối tiếp, nút bỏ qua
      toàn bộ, Space tua từng khung thoại, tùy chọn phát lại
      cắt cảnh khi mở game trong Cài đặt.
   3) QUỐC VƯƠNG + CHÚA QUỶ visual novel: khung nhân vật,
      ô thoại giữa màn hình, ô chọn trả lời phía trên bên
      phải, đoạn thoại mẫu gạ kèo/giới thiệu tính năng.
   Ảnh dùng lại asset thật đã có trong game, không sửa ảnh
   Ngài đã duyệt.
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
 debugStatus("Chưa vào trận — bấm Vào trận trước.");
 return false;
}
function debugSetSpeed(n){
 if(!debugNeedRun())return;
 G.gameSpeed=[1,2,5,10].includes(n)?n:1;
 const btn=$("btnSpeed");
 if(btn){btn.classList.remove("hidden");
  btn.textContent="x"+G.gameSpeed}
 debugStatus("Tốc độ x"+G.gameSpeed);
 debugSyncPanel();
}
function debugJumpWave(n){
 if(!debugNeedRun())return;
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
 if(!debugNeedRun())return;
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
 h.textContent="Tóm tắt debug cuối trận — "+
  (victory?"thắng Boss":"Lâu Đài sụp đổ");
 const pre=document.createElement("pre");
 pre.textContent=debugStatsText();
 box.appendChild(h);box.appendChild(pre);
 box.classList.remove("hidden");
 debugSyncPanel();
}
const debugApi={
 stats:debugTargetStats,statsText:debugStatsText,
 setSpeed:debugSetSpeed,jumpWave:debugJumpWave,
 callBoss:debugCallBoss,grant:debugGrant,
 unlockNodes:debugUnlockNodes,resetSave:debugResetSave,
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

/* ---------------- INTRO MANGA ---------------- */
const INTRO_FRAMES=[
 {scene:"assets/maps/map-01.webp",
  actor:"assets/towers/castle-form1.webp",
  speaker:"INTRO_SPEAKER_NARRATOR",text:"INTRO_1"},
 {scene:"assets/maps/map-04.webp",
  actor:"assets/chars/evo/dragon-lv10.webp",
  speaker:"INTRO_SPEAKER_DEMON",text:"INTRO_2"},
 {scene:"assets/maps/map-02.webp",
  actor:"assets/towers/tower-archer.webp",
  speaker:"INTRO_SPEAKER_NARRATOR",text:"INTRO_3"},
 {scene:"assets/maps/map-03.webp",
  actor:"assets/chars/evo/knight-lv10.webp",
  speaker:"INTRO_SPEAKER_KING",text:"INTRO_4"},
 {scene:"assets/maps/map-05.webp",
  actor:"assets/towers/castle-form5.webp",
  speaker:"INTRO_SPEAKER_NARRATOR",text:"INTRO_5"},
];
let introIndex=0,introDoneCallback=null,introOpen=false;
function renderIntro(){
 const grid=$("mangaGrid"),dots=$("introDots");
 if(!grid||!dots)return;
 grid.innerHTML="";dots.innerHTML="";
 INTRO_FRAMES.forEach((frame,i)=>{
  const el=document.createElement("div");
  el.className="manga-frame"+(i<introIndex?" seen":"")+
   (i===introIndex?" active":"");
  const scene=document.createElement("div");
  scene.className="scene";
  scene.style.backgroundImage="url("+assetURL(frame.scene)+")";
  const actor=document.createElement("img");
  actor.className="actor";actor.src=assetURL(frame.actor);actor.alt="";
  const num=document.createElement("span");
  num.className="framenum";num.textContent=(i+1)+"/"+INTRO_FRAMES.length;
  el.appendChild(scene);el.appendChild(actor);el.appendChild(num);
  grid.appendChild(el);
  const dot=document.createElement("i");
  if(i===introIndex)dot.className="on";
  dots.appendChild(dot);
 });
 const frame=INTRO_FRAMES[introIndex];
 $("introSpeaker").textContent=tr(frame.speaker);
 $("introText").textContent=tr(frame.text);
 $("btnIntroNext").textContent=introIndex>=INTRO_FRAMES.length-1
  ?tr("INTRO_NEXT")+" ✓":tr("INTRO_NEXT");
}
function openIntro(doneCallback){
 introIndex=0;introOpen=true;
 introDoneCallback=doneCallback||null;
 show("introManga",true);renderIntro();
 const next=$("btnIntroNext");if(next)next.focus();
}
function finishIntro(){
 if(!introOpen)return;
 introOpen=false;show("introManga",false);
 save.introSeen=true;persist();
 const cb=introDoneCallback;introDoneCallback=null;
 if(cb)cb();
}
function nextIntro(){
 if(!introOpen)return;
 if(introIndex>=INTRO_FRAMES.length-1){finishIntro();return}
 introIndex++;renderIntro();
}

/* ---------------- VISUAL NOVEL ---------------- */
const VN_LINES=[
 {speaker:"king",text:"VN_1"},
 {speaker:"demon",text:"VN_2"},
 {speaker:"king",text:"VN_3"},
 {speaker:"demon",text:"VN_4",choices:true},
];
let vnIndex=0,vnOpen=false;
function renderVn(){
 const line=VN_LINES[vnIndex];
 $("vnSpeaker").textContent=tr(line.speaker==="king"?"VN_KING":"VN_DEMON");
 $("vnText").textContent=tr(line.text);
 $("vnKing").classList.toggle("active",line.speaker==="king");
 $("vnDemon").classList.toggle("active",line.speaker==="demon");
 const choices=$("vnChoices");
 choices.innerHTML="";
 choices.classList.toggle("hidden",!line.choices);
 $("btnVnNext").classList.toggle("hidden",!!line.choices);
 if(line.choices){
  [["VN_CHOICE_PLAY",()=>{closeVn();audioInit();startRun(1)}],
   ["VN_CHOICE_UPGRADES",()=>{closeVn();audioInit();openUpgrades()}],
   ["VN_CHOICE_LATER",()=>{closeVn()}],
  ].forEach(([key,fn])=>{
   const b=document.createElement("button");
   b.type="button";b.textContent=tr(key);b.onclick=fn;
   choices.appendChild(b);
  });
 }
}
function openVn(){
 vnIndex=0;vnOpen=true;show("visualNovel",true);renderVn();
 const next=$("btnVnNext");if(next)next.focus();
}
function closeVn(){
 vnOpen=false;show("visualNovel",false);
}
function nextVn(){
 if(!vnOpen)return;
 if(VN_LINES[vnIndex].choices)return;
 if(vnIndex>=VN_LINES.length-1){closeVn();return}
 vnIndex++;renderVn();
}
function initStory(){
 const skip=$("btnIntroSkip"),next=$("btnIntroNext");
 if(skip)skip.onclick=finishIntro;
 if(next)next.onclick=nextIntro;
 const vnSkip=$("btnVnSkip"),vnNext=$("btnVnNext"),
  vnDialogue=$("vnDialogue");
 if(vnSkip)vnSkip.onclick=closeVn;
 if(vnNext)vnNext.onclick=nextVn;
 if(vnDialogue)vnDialogue.onclick=nextVn;
 const replay=$("btnReplayIntro"),meet=$("btnOpenVn");
 if(replay)replay.onclick=()=>{
  show("settings",false);openIntro(null)};
 if(meet)meet.onclick=()=>{
  show("settings",false);openVn()};
 /* Space tua khung thoại: chặn trước handler tạm dừng game */
 window.addEventListener("keydown",e=>{
  if(!introOpen&&!vnOpen)return;
  if(e.code==="Space"||e.key===" "||e.key==="Enter"){
   e.preventDefault();e.stopPropagation();
   if(!e.repeat){if(introOpen)nextIntro();else nextVn()}
  }else if(e.key==="Escape"){
   e.preventDefault();e.stopPropagation();
   if(introOpen)finishIntro();else closeVn();
  }
 },true);
 /* mở game: lần đầu xem intro rồi gặp Quốc Vương/Chúa Quỷ;
    các lần sau chỉ phát lại nếu Ngài bật trong Cài đặt.
    Debug không tự mở để Mú vào test ngay. */
 if(!(typeof DEBUG_MODE!=="undefined"&&DEBUG_MODE)){
  setTimeout(()=>{
   if(introOpen||vnOpen)return;
   if(!save.introSeen)openIntro(()=>openVn());
   else if(save.settings&&save.settings.replayIntro)
    openIntro(null);
  },350);
 }
}
initDebugPanel();
initStory();
