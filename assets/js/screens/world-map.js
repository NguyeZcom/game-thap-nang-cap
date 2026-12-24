/* ============================================================
   world-map.js: Bản đồ thế giới (tạm 2 map, Ngài chốt 24/12/2026)
   - Chỉ xuất hiện sau khi hạ Boss màn 1-1 đầu tiên và nhận đá đỏ.
   - Map 1 Thảo Nguyên mở sẵn; map 2 Sa Mạc còn mây phủ cho tới
     khi xong cả 3 tháp map 1, mây kéo đi đúng một lần.
   - Map băng, núi lửa, Quỷ Vương vẫn mây phủ trong bản tạm này.
   - Vị trí 6 tháp đo trực tiếp trên ảnh Ngài duyệt (2048x1152).
   ============================================================ */
"use strict";
const WORLD_MAP_STAGES=[
 {id:"1-1",map:1,order:1,stage:1,x:0.096,y:0.630,w:0.072,h:0.150,
  nameKey:"WORLD_STAGE_1_1",diffKey:"WORLD_DIFF_1_1"},
 {id:"1-2",map:1,order:2,stage:2,x:0.211,y:0.541,w:0.068,h:0.150,
  nameKey:"WORLD_STAGE_1_2",diffKey:"WORLD_DIFF_1_2"},
 {id:"1-3",map:1,order:3,stage:3,x:0.203,y:0.694,w:0.070,h:0.145,
  nameKey:"WORLD_STAGE_1_3",diffKey:"WORLD_DIFF_1_3"},
 {id:"2-1",map:2,order:4,stage:4,x:0.359,y:0.766,w:0.070,h:0.150,
  nameKey:"WORLD_STAGE_2_1",diffKey:"WORLD_DIFF_2_1"},
 {id:"2-2",map:2,order:5,stage:5,x:0.477,y:0.780,w:0.070,h:0.150,
  nameKey:"WORLD_STAGE_2_2",diffKey:"WORLD_DIFF_2_2"},
 {id:"2-3",map:2,order:6,stage:6,x:0.593,y:0.782,w:0.070,h:0.150,
  nameKey:"WORLD_STAGE_2_3",diffKey:"WORLD_DIFF_2_3"},
];
let worldMapOrigin="menu";
let worldMapSelectedId=null;
let worldMapTouchArmedId=null;
let worldMapBound=false;

function defaultWorldMapProgress(){
 return{unlocked:false,seeded:false,desertRevealPending:false,stages:{}};
}
function normalizeWorldMapProgress(raw){
 const out=defaultWorldMapProgress();
 if(!raw||typeof raw!=="object"||Array.isArray(raw))return out;
 out.unlocked=!!raw.unlocked;
 out.seeded=!!raw.seeded;
 out.desertRevealPending=!!raw.desertRevealPending;
 const src=raw.stages&&typeof raw.stages==="object"&&!Array.isArray(raw.stages)
  ?raw.stages:{};
 WORLD_MAP_STAGES.forEach(def=>{
  const s=src[def.id];
  if(!s||typeof s!=="object"||Array.isArray(s))return;
  const best=Math.floor(cleanStatNum(s.bestSeconds));
  out.stages[def.id]={
   completed:!!s.completed,
   completions:Math.floor(cleanStatNum(s.completions)),
   bestSeconds:best>0?best:null,
   gold:Math.floor(cleanStatNum(s.gold)),
   gems:Math.floor(cleanStatNum(s.gems)),
   shards:Math.floor(cleanStatNum(s.shards)),
   boss:typeof s.boss==="string"&&s.boss?s.boss:"Giã Gạo Vương",
   seeded:!!s.seeded,
  };
  if(out.stages[def.id].completed&&def.id==="1-1")out.unlocked=true;
 });
 return out;
}
function worldMapProgress(){
 if(!save.worldMap||typeof save.worldMap!=="object")
  save.worldMap=normalizeWorldMapProgress(save.worldMap);
 return save.worldMap;
}
function seedWorldMapProgress(){
 const wm=worldMapProgress();
 if(wm.seeded)return wm;
 let logs=[];
 try{const parsed=JSON.parse(localStorage.getItem(
   DEBUG_MODE?"thap-nang-cap-run-logs-debug"
    :"thap-nang-cap-run-logs")||"[]");
  if(Array.isArray(parsed))logs=parsed;}catch(e){}
 const wins=logs.filter(l=>l&&l.result==="thắng boss"&&
  Math.floor(Number(l.stage)||0)===1&&
  Math.floor(Number(l.shardsEarned)||0)>0);
 if(wins.length){
  const rec=wm.stages["1-1"]||{completed:false,completions:0,
   bestSeconds:null,gold:0,gems:0,shards:0,
   boss:"Giã Gạo Vương",seeded:true};
  if(!rec.completions){
   rec.completed=true;rec.completions=wins.length;rec.seeded=true;
   const times=wins.map(l=>Math.floor(Number(l.timeSeconds)||0))
    .filter(v=>v>0);
   rec.bestSeconds=times.length?Math.min(...times):null;
   rec.gold=wins.reduce((a,l)=>a+Math.floor(cleanStatNum(l.coinsEarned)),0);
   rec.gems=wins.reduce((a,l)=>a+Math.floor(cleanStatNum(l.gemsEarned)),0);
   rec.shards=wins.reduce((a,l)=>a+Math.floor(cleanStatNum(l.shardsEarned)),0);
  }
  wm.stages["1-1"]=rec;wm.unlocked=true;
 }else{
  const stats=typeof playerStats==="function"?playerStats():null;
  const giftShards=(save.giftCodes&&save.giftCodes.nguyez?10:0)+
   (save.giftCodes&&save.giftCodes.nguyez11?10:0);
  if(stats&&stats.victories>0&&stats.bossKills>0&&
     stats.resourcesEarned&&stats.resourcesEarned.shards>giftShards){
   if(!wm.stages["1-1"])wm.stages["1-1"]={completed:true,completions:1,
    bestSeconds:null,gold:0,gems:0,shards:0,
    boss:"Giã Gạo Vương",seeded:true};
   wm.unlocked=true;
  }
 }
 wm.seeded=true;
 if(wm.unlocked)saveMigrated=true;
 return wm;
}
function worldMapUnlocked(){
 return !!seedWorldMapProgress().unlocked;
}
function worldStageRecord(id){
 return worldMapProgress().stages[id]||null;
}
function worldStageCompleted(id){
 const rec=worldStageRecord(id);
 return !!(rec&&rec.completed);
}
function worldMap1Completed(){
 return ["1-1","1-2","1-3"].every(worldStageCompleted);
}
/* Đốt Thời Gian (Ngài chốt 25/12/2026): bắt buộc chọn tháp
   kế tiếp chưa hoàn thành theo đúng thứ tự 1-1, 1-2, 1-3,
   2-1, 2-2, 2-3, dựa trên tiến trình đã gieo từ save cũ;
   hoàn thành cả 6 tháp thì vào lại 2-3. Cả 3 nút Đốt Thời
   Gian (menu, Chơi Thua Vào Đây, tổng kết) dùng chung đường
   này; bấm chọn tháp thủ công trên Bản Đồ không đổi. */
function nextIncompleteWorldStage(){
 seedWorldMapProgress();
 return WORLD_MAP_STAGES.find(def=>!worldStageCompleted(def.id))
  ||WORLD_MAP_STAGES[WORLD_MAP_STAGES.length-1];
}
function startNextIncompleteRun(){
 const def=nextIncompleteWorldStage();
 startRun(def.stage,def.id);
}
function worldStageAvailable(def){
 if(!worldMapUnlocked())return false;
 if(def.id==="1-1")return true;
 if(def.id==="1-2")return worldStageCompleted("1-1");
 if(def.id==="1-3")return worldStageCompleted("1-2");
 if(def.map===2){
  if(!worldMap1Completed())return false;
  if(def.id==="2-1")return true;
  if(def.id==="2-2")return worldStageCompleted("2-1");
  if(def.id==="2-3")return worldStageCompleted("2-2");
 }
 return false;
}
function recordWorldMapRun(g){
 if(!g||!g.victory)return false;
 const id=g.worldStageId||(g.stage===1?"1-1":null);
 const def=WORLD_MAP_STAGES.find(s=>s.id===id);
 if(!def)return false;
 /* Bản đồ chỉ mở khi đã hạ Boss 1-1 và thật sự nhận đá đỏ. */
 if(def.id==="1-1"&&!(Math.floor(Number(g.shardsEarned)||0)>0))
  return false;
 const wm=worldMapProgress();
 const beforeMap1=worldMap1Completed();
 const rec=wm.stages[def.id]||{completed:false,completions:0,
  bestSeconds:null,gold:0,gems:0,shards:0,
  boss:"Giã Gạo Vương",seeded:false};
 const seconds=Math.max(1,Math.ceil(Number(g.time)||0));
 rec.completed=true;
 rec.completions=Math.floor(cleanStatNum(rec.completions))+1;
 rec.bestSeconds=rec.bestSeconds==null?seconds
  :Math.min(rec.bestSeconds,seconds);
 rec.gold=Math.floor(cleanStatNum(rec.gold))+
  Math.floor(cleanStatNum(g.coinsEarned));
 rec.gems=Math.floor(cleanStatNum(rec.gems))+
  Math.floor(cleanStatNum(g.gemsEarned));
 rec.shards=Math.floor(cleanStatNum(rec.shards))+
  Math.floor(cleanStatNum(g.shardsEarned));
 rec.boss="Giã Gạo Vương";rec.seeded=false;
 wm.stages[def.id]=rec;
 if(def.id==="1-1")wm.unlocked=true;
 if(!beforeMap1&&worldMap1Completed())
  wm.desertRevealPending=true;
 syncWorldMapButtons();
 return true;
}
function syncWorldMapButtons(){
 const unlocked=worldMapUnlocked();
 ["btnWorldMap","btnUpWorldMap"].forEach(id=>{
  const btn=$(id);
  if(btn)btn.classList.toggle("hidden",!unlocked);
 });
 return unlocked;
}
function worldStageTitle(def){
 return tr(def.nameKey)+" "+def.id+" ("+tr(def.diffKey)+")";
}
/* Thông báo đầu trận (Ngài chốt 25/12/2026): luôn nói rõ
   đang ở bản đồ nào, tháp/màn nào và độ khó nào. */
function worldStageAnnouncement(id){
 const def=WORLD_MAP_STAGES.find(s=>s.id===id);
 if(!def)return null;
 return tr("RUN_START_STAGE",{map:tr("WORLD_MAP_"+def.map),
  tower:tr(def.nameKey),id:def.id,diff:tr(def.diffKey)});
}
function currentStageAnnouncement(){
 if(!G)return "";
 return worldStageAnnouncement(G.worldStageId)
  ||tr("RUN_START_STAGE_FALLBACK",{n:G.stage||1});
}
function worldStageTooltipHTML(def){
 const rec=worldStageRecord(def.id);
 const available=worldStageAvailable(def);
 let html='<div class="world-tip-title">'+escHTML(worldStageTitle(def))+"</div>";
 html+='<div class="world-tip-line"></div>';
 if(rec&&rec.completed){
  if(rec.bestSeconds!=null)
   html+='<div class="world-tip-row">'+
    escHTML(tr("WORLD_COMPLETED_AFTER",{n:fmtN(rec.bestSeconds)}))+"</div>";
  else
   html+='<div class="world-tip-row">'+
    escHTML(tr("WORLD_COMPLETED"))+"</div>";
  html+='<div class="world-tip-row">'+escHTML(tr("WORLD_TOTAL_GOLD",
   {n:fmtN(rec.gold)}))+"</div>";
  html+='<div class="world-tip-row">'+escHTML(tr("WORLD_TOTAL_GEMS",
   {n:fmtN(rec.gems)}))+"</div>";
  html+='<div class="world-tip-row">'+escHTML(tr("WORLD_TOTAL_SHARDS",
   {n:fmtN(rec.shards)}))+"</div>";
  html+='<div class="world-tip-line"></div>';
  html+='<div class="world-tip-row">'+escHTML(tr("WORLD_BOSS_DEFEATED",
   {name:trSource(rec.boss||"Giã Gạo Vương")}))+"</div>";
 }else{
  html+='<div class="world-tip-row">'+escHTML(tr(available
   ?"WORLD_NOT_COMPLETED":"WORLD_NOT_OPEN"))+"</div>";
 }
 return html;
}
function positionWorldMapTip(def){
 const stageEl=$("worldMapStage"),tip=$("worldMapTip");
 if(!stageEl||!tip||tip.classList.contains("hidden"))return;
 const rect=stageEl.getBoundingClientRect();
 const tipW=tip.offsetWidth,tipH=tip.offsetHeight;
 let left=def.x*rect.width-tipW/2;
 let top=(def.y-def.h/2)*rect.height-tipH-14;
 if(top<8)top=(def.y+def.h/2)*rect.height+14;
 left=Math.max(8,Math.min(rect.width-tipW-8,left));
 top=Math.max(8,Math.min(rect.height-tipH-8,top));
 tip.style.left=left+"px";tip.style.top=top+"px";
}
function showWorldStageTip(def){
 const tip=$("worldMapTip");
 if(!tip)return;
 worldMapSelectedId=def.id;
 document.querySelectorAll(".world-hotspot").forEach(el=>{
  el.classList.toggle("selected",el.dataset.stageId===def.id);
 });
 tip.innerHTML=worldStageTooltipHTML(def);
 tip.classList.remove("hidden");
 positionWorldMapTip(def);
}
function hideWorldStageTip(){
 const tip=$("worldMapTip");
 if(tip)tip.classList.add("hidden");
 worldMapSelectedId=null;worldMapTouchArmedId=null;
 document.querySelectorAll(".world-hotspot.selected")
  .forEach(el=>el.classList.remove("selected"));
}
function refreshWorldMapHotspots(){
 document.querySelectorAll(".world-hotspot").forEach(el=>{
  const def=WORLD_MAP_STAGES.find(s=>s.id===el.dataset.stageId);
  if(!def)return;
  const available=worldStageAvailable(def);
  const completed=worldStageCompleted(def.id);
  el.classList.toggle("locked",!available);
  el.classList.toggle("completed",completed);
  el.setAttribute("aria-label",worldStageTitle(def));
  el.dataset.locked=available?"false":"true";
 });
}
function bindWorldMap(){
 if(worldMapBound)return;
 worldMapBound=true;
 const img=$("worldMapImg");
 if(img)img.src=assetURL("assets/world-map/world-map.webp");
 document.querySelectorAll(".world-hotspot").forEach(el=>{
  const def=WORLD_MAP_STAGES.find(s=>s.id===el.dataset.stageId);
  if(!def)return;
  el.addEventListener("pointerenter",e=>{
   if(e.pointerType==="mouse")showWorldStageTip(def);
  });
  el.addEventListener("pointerdown",e=>{
   el.dataset.lastPointerType=e.pointerType||"mouse";
  });
  el.addEventListener("focus",()=>showWorldStageTip(def));
  el.addEventListener("pointerleave",e=>{
   if(e.pointerType==="mouse")hideWorldStageTip();
  });
  el.addEventListener("blur",hideWorldStageTip);
  el.addEventListener("click",e=>{
   e.preventDefault();e.stopPropagation();
   const pointerType=el.dataset.lastPointerType||e.pointerType||"mouse";
   const touchLike=pointerType!=="mouse";
   if(touchLike&&worldMapTouchArmedId!==def.id){
    worldMapTouchArmedId=def.id;
    showWorldStageTip(def);return;
   }
   if(!worldStageAvailable(def)){
    showWorldStageTip(def);return;
   }
   sfx("click");
   closeWorldMap(false);
   startRun(def.stage,def.id);
  });
 });
 const stageEl=$("worldMapStage");
 if(stageEl)stageEl.addEventListener("pointerdown",e=>{
  if(e.target===stageEl||e.target===img||e.target.id==="worldMapFx")
   hideWorldStageTip();
 });
 const back=$("btnWorldMapBack");
 if(back)back.onclick=()=>{sfx("click");closeWorldMap(true)};
 window.addEventListener("resize",()=>{
  const def=WORLD_MAP_STAGES.find(s=>s.id===worldMapSelectedId);
  if(def)positionWorldMapTip(def);
 });
 window.__worldMapRevealDone=()=>{
  const wm=worldMapProgress();
  if(wm.desertRevealPending){
   wm.desertRevealPending=false;persist();
  }
  refreshWorldMapHotspots();
 };
}
function openWorldMap(origin){
 if(!syncWorldMapButtons())return false;
 bindWorldMap();
 worldMapOrigin=origin==="upgrades"?"upgrades":"menu";
 screen="worldmap";
 show("menu",false);show("upgrades",false);show("summary",false);
 show("worldMap",true);
 hideWorldStageTip();
 refreshWorldMapHotspots();
 const wm=worldMapProgress();
 const desertCloud=!worldMap1Completed();
 const revealDesert=worldMap1Completed()&&wm.desertRevealPending;
 if(window.__worldMapFx)window.__worldMapFx.start({
  desertCloud:desertCloud,revealDesert:revealDesert});
 return true;
}
function closeWorldMap(returnToOrigin){
 if(window.__worldMapFx)window.__worldMapFx.stop();
 hideWorldStageTip();
 show("worldMap",false);
 if(!returnToOrigin)return;
 if(worldMapOrigin==="upgrades")openUpgrades();
 else toMenu();
}
