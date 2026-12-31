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
 {id:"3-1",map:3,order:7,stage:7,x:0.462,y:0.535,w:0.070,h:0.150,
  nameKey:"WORLD_STAGE_3_1",diffKey:"WORLD_DIFF_3_1"},
 {id:"3-2",map:3,order:8,stage:8,x:0.610,y:0.505,w:0.070,h:0.150,
  nameKey:"WORLD_STAGE_3_2",diffKey:"WORLD_DIFF_3_2"},
 {id:"3-3",map:3,order:9,stage:9,x:0.732,y:0.482,w:0.070,h:0.150,
  nameKey:"WORLD_STAGE_3_3",diffKey:"WORLD_DIFF_3_3"},
];
let worldMapOrigin="menu";
let worldMapSelectedId=null;
let worldMapTouchArmedId=null;
let worldMapBound=false;
/* KHUNG NHÌN BẢN ĐỒ (0.2.60, Ngài chốt): ảnh 2048x1152
   phóng cover kín 100dvw x 100dvh mọi hướng màn hình,
   phần tràn kéo vuốt qua lại, chụm hai ngón hoặc lăn
   chuột để phóng 1 đến 2,6 lần, quán tính nhẹ khi thả,
   kẹp biên không bao giờ lộ khoảng trống. Điểm chạm
   tháp nằm trong lớp thế giới nên bám đúng ảnh; canvas
   hiệu ứng nhận cùng khung nhìn để mây/hạt bám theo. */
const WM_IMG_W=2048,WM_IMG_H=1152;
let wmView={x:0,y:0,z:1,mapW:0,mapH:0,vw:0,vh:0,base:1};
let wmSuppressClick=false;
let wmPointers=new Map(),wmDrag=null,wmPinch=null;
let wmInertiaRaf=0;
function wmClamp(){
 wmView.x=Math.min(0,Math.max(wmView.vw-wmView.mapW,wmView.x));
 wmView.y=Math.min(0,Math.max(wmView.vh-wmView.mapH,wmView.y));
}
function wmApply(){
 const world=$("worldMapWorld");
 if(world){
  const wpx=Math.round(wmView.mapW)+"px",
   hpx=Math.round(wmView.mapH)+"px";
  if(world.style.width!==wpx)world.style.width=wpx;
  if(world.style.height!==hpx)world.style.height=hpx;
  world.style.transform="translate3d("+wmView.x+"px,"+
   wmView.y+"px,0)";
 }
 if(window.__worldMapFx&&window.__worldMapFx.setView)
  window.__worldMapFx.setView(wmView);
 const def=WORLD_MAP_STAGES.find(s=>s.id===worldMapSelectedId);
 if(def)positionWorldMapTip(def);
}
function wmLayout(keepCenter){
 const stage=$("worldMapStage");
 if(!stage)return;
 const vw=stage.clientWidth||window.innerWidth;
 const vh=stage.clientHeight||window.innerHeight;
 const old=wmView;
 let cxN=0.5,cyN=0.5;
 if(keepCenter&&old.mapW>0&&old.vw>0){
  cxN=(old.vw/2-old.x)/old.mapW;
  cyN=(old.vh/2-old.y)/old.mapH;
 }
 wmView.vw=vw;wmView.vh=vh;
 wmView.base=Math.max(vw/WM_IMG_W,vh/WM_IMG_H);
 wmView.mapW=WM_IMG_W*wmView.base*wmView.z;
 wmView.mapH=WM_IMG_H*wmView.base*wmView.z;
 if(keepCenter&&old.mapW>0){
  wmView.x=vw/2-cxN*wmView.mapW;
  wmView.y=vh/2-cyN*wmView.mapH;
 }else{
  /* mở bản đồ: căn giữa tháp kế tiếp chưa hoàn thành */
  const def=nextIncompleteWorldStage();
  wmView.x=vw/2-def.x*wmView.mapW;
  wmView.y=vh/2-def.y*wmView.mapH;
 }
 wmClamp();wmApply();
}
function wmZoomAt(px,py,newZ){
 newZ=Math.max(1,Math.min(2.6,newZ));
 if(Math.abs(newZ-wmView.z)<0.0001)return;
 const ratio=newZ/wmView.z;
 wmView.x=px-(px-wmView.x)*ratio;
 wmView.y=py-(py-wmView.y)*ratio;
 wmView.z=newZ;
 wmView.mapW=WM_IMG_W*wmView.base*newZ;
 wmView.mapH=WM_IMG_H*wmView.base*newZ;
 wmClamp();wmApply();
}
function wmStopInertia(){
 if(wmInertiaRaf)cancelAnimationFrame(wmInertiaRaf);
 wmInertiaRaf=0;
}
function wmStartInertia(vx,vy){
 wmStopInertia();
 vx*=0.8;vy*=0.8;
 const sp=Math.hypot(vx,vy);
 if(sp<0.6)return;
 if(sp>14){vx*=14/sp;vy*=14/sp}
 const step=()=>{
  wmInertiaRaf=0;
  if($("worldMap").classList.contains("hidden"))return;
  wmView.x+=vx;wmView.y+=vy;
  const ox=wmView.x,oy=wmView.y;
  wmClamp();
  if(wmView.x!==ox)vx=0;
  if(wmView.y!==oy)vy=0;
  wmApply();
  vx*=0.93;vy*=0.93;
  if(Math.hypot(vx,vy)>=0.3)
   wmInertiaRaf=requestAnimationFrame(step);
 };
 wmInertiaRaf=requestAnimationFrame(step);
}
window.__worldMapView=function(){
 return{x:Math.round(wmView.x),y:Math.round(wmView.y),
  z:+wmView.z.toFixed(3),mapW:Math.round(wmView.mapW),
  mapH:Math.round(wmView.mapH),vw:wmView.vw,vh:wmView.vh,
  pointers:wmPointers.size};
};

function defaultWorldMapProgress(){
 return{unlocked:false,seeded:false,desertRevealPending:false,stages:{}};
}
function worldStageBossName(stageId){
 if(typeof BOSSES!=="undefined"&&Array.isArray(BOSSES)){
  const b=BOSSES.find(x=>x.stageId===stageId);
  if(b)return b.titleName||b.name;
 }
 if(stageId==="1-2")return "Chiến Tướng Giáp Đỏ";
 if(stageId==="1-3")return "Quỷ Vương Thuốc Nổ";
 return "Hộ Vệ Cổng Cổ";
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
  const totalSec=Math.floor(cleanStatNum(s.totalSeconds));
  const completions=Math.floor(cleanStatNum(s.completions));
  const attempts=Math.max(completions,Math.floor(cleanStatNum(s.attempts)));
  out.stages[def.id]={
   completed:!!s.completed,
   completions:completions,
   attempts:attempts,
   bestSeconds:best>0?best:null,
   totalSeconds:totalSec>0?totalSec:(best>0?best:0),
   gold:Math.floor(cleanStatNum(s.gold)),
   gems:Math.floor(cleanStatNum(s.gems)),
   shards:Math.floor(cleanStatNum(s.shards)),
   boss:typeof s.boss==="string"&&s.boss?s.boss:worldStageBossName(def.id),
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
 const stage1Runs=logs.filter(l=>l&&Math.floor(Number(l.stage)||0)===1);
 const wins=stage1Runs.filter(l=>l.result==="thắng boss"&&
  Math.floor(Number(l.shardsEarned)||0)>0);
 if(wins.length||stage1Runs.length){
  const rec=wm.stages["1-1"]||{completed:false,completions:0,attempts:0,
   bestSeconds:null,totalSeconds:0,gold:0,gems:0,shards:0,
   boss:"Hộ Vệ Cổng Cổ",seeded:true};
  if(!rec.attempts){
   rec.attempts=Math.max(stage1Runs.length,wins.length);
   rec.totalSeconds=stage1Runs.reduce((a,l)=>a+Math.floor(cleanStatNum(l.timeSeconds)),0);
   rec.gold=stage1Runs.reduce((a,l)=>a+Math.floor(cleanStatNum(l.coinsEarned)),0);
   rec.gems=stage1Runs.reduce((a,l)=>a+Math.floor(cleanStatNum(l.gemsEarned)),0);
   rec.shards=stage1Runs.reduce((a,l)=>a+Math.floor(cleanStatNum(l.shardsEarned)),0);
   rec.seeded=true;
  }
  if(wins.length&&!rec.completions){
   rec.completed=true;rec.completions=wins.length;
   const times=wins.map(l=>Math.floor(Number(l.timeSeconds)||0))
    .filter(v=>v>0);
   rec.bestSeconds=times.length?Math.min(...times):null;
  }
  wm.stages["1-1"]=rec;
  if(rec.completed)wm.unlocked=true;
 }else{
  const stats=typeof playerStats==="function"?playerStats():null;
  const giftShards=(save.giftCodes&&save.giftCodes.nguyez?10:0)+
   (save.giftCodes&&save.giftCodes.nguyez11?10:0);
  if(stats&&stats.victories>0&&stats.bossKills>0&&
     stats.resourcesEarned&&stats.resourcesEarned.shards>giftShards){
   if(!wm.stages["1-1"])wm.stages["1-1"]={completed:true,completions:1,
    attempts:Math.max(1,Math.floor(cleanStatNum(stats.runsFinished))),
    bestSeconds:null,totalSeconds:Math.floor(cleanStatNum(stats.playSeconds)),
    gold:Math.floor(cleanStatNum(stats.resourcesEarned.gold)),
    gems:Math.floor(cleanStatNum(stats.resourcesEarned.gems)),
    shards:Math.floor(cleanStatNum(stats.resourcesEarned.shards)),
    boss:"Hộ Vệ Cổng Cổ",seeded:true};
   wm.unlocked=true;
  }
 }
 wm.seeded=true;
 if(wm.unlocked)saveMigrated=true;
 return wm;
}
function worldMapUnlocked(){
 if(typeof DEBUG_MODE!=="undefined"&&DEBUG_MODE)return true;
 seedWorldMapProgress();
 return worldStageCompleted("1-1");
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
function worldMap2Completed(){
 return ["2-1","2-2","2-3"].every(worldStageCompleted);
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
 if(typeof DEBUG_MODE!=="undefined"&&DEBUG_MODE)return true;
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
 if(def.map===3){
  if(!worldMap2Completed())return false;
  if(def.id==="3-1")return true;
  if(def.id==="3-2")return worldStageCompleted("3-1");
  if(def.id==="3-3")return worldStageCompleted("3-2");
 }
 return false;
}
/* Hệ số kinh tế Màn mới vs Cày lại màn cũ (v0.3.1):
   - Màn chưa phá đảo (đang chinh phục): x1,20 (FRESH)
   - Màn đã qua liền kề (cách 1 màn): x0,85
   - Màn cũ hơn (cách >= 2 màn): x0,60 (chặn AFK farm màn 1) */
const STAGE_PROGRESSION_ORDER=["1-1","1-2","1-3","2-1","2-2","2-3","3-1","3-2","3-3"];
function stageFreshReplayMul(stageId){
 const sid=stageId||"1-1";
 const curIdx=STAGE_PROGRESSION_ORDER.indexOf(sid);
 if(curIdx<0)return 1;
 if(!worldStageCompleted(sid))return 1.20;
 let highestUnfinished=STAGE_PROGRESSION_ORDER.length-1;
 for(let i=0;i<STAGE_PROGRESSION_ORDER.length;i++){
  if(!worldStageCompleted(STAGE_PROGRESSION_ORDER[i])){highestUnfinished=i;break}
 }
 const gap=highestUnfinished-curIdx;
 return gap>=2?0.60:0.85;
}
function recordWorldMapRun(g){
 if(!g)return false;
 const id=g.worldStageId||(g.stage===1?"1-1":null);
 const def=WORLD_MAP_STAGES.find(s=>s.id===id);
 if(!def)return false;
 const wm=worldMapProgress();
 const beforeMap1=worldMap1Completed();
 const rec=wm.stages[def.id]||{completed:false,completions:0,attempts:0,defeats:0,
  bestSeconds:null,totalSeconds:0,bestWave:0,kills:0,gold:0,gems:0,shards:0,
  boss:worldStageBossName(def.id),seeded:false};
 const seconds=Math.max(1,Math.ceil(Number(g.time)||0));
 /* Cộng dồn trọn vẹn mọi lượt chơi (thắng/thua/thoát) ở tháp này */
 rec.attempts=Math.floor(cleanStatNum(rec.attempts))+1;
 rec.totalSeconds=Math.floor(cleanStatNum(rec.totalSeconds))+seconds;
 rec.kills=Math.floor(cleanStatNum(rec.kills))+Math.floor(cleanStatNum(g.kills));
 rec.bestWave=Math.max(Math.floor(cleanStatNum(rec.bestWave)),Math.min(10,Math.floor(cleanStatNum(g.wave))));
 rec.gold=Math.floor(cleanStatNum(rec.gold))+
  Math.floor(cleanStatNum(g.coinsEarned));
 rec.gems=Math.floor(cleanStatNum(rec.gems))+
  Math.floor(cleanStatNum(g.gemsEarned));
 rec.shards=Math.round((cleanStatNum(rec.shards)+Math.max(0,Number(g.shardsEarned)||0))*10)/10;
 rec.seeded=false;
 /* Chỉ đánh dấu hoàn thành & mở bản đồ khi thắng Boss (1-1 cần nhận đá đỏ) */
 const validWin=!!g.victory&&(def.id!=="1-1"||Number(g.shardsEarned||0)>0);
 if(validWin){
  rec.completed=true;
  rec.completions=Math.floor(cleanStatNum(rec.completions))+1;
  rec.bestSeconds=rec.bestSeconds==null?seconds
   :Math.min(rec.bestSeconds,seconds);
  rec.boss=(g.boss&&g.boss.def&&(g.boss.def.titleName||g.boss.def.name))||worldStageBossName(def.id);
  if(def.id==="1-1")wm.unlocked=true;
 }else if(g.over){
  rec.defeats=Math.floor(cleanStatNum(rec.defeats))+1;
 }
 wm.stages[def.id]=rec;
 if(!beforeMap1&&worldMap1Completed())
  wm.desertRevealPending=true;
 syncWorldMapButtons();
 return true;
}
function syncWorldMapButtons(){
 const dbg=(typeof DEBUG_MODE!=="undefined"&&DEBUG_MODE);
 const unlocked=dbg||worldMapUnlocked();
 ["btnWorldMap","btnUpWorldMap"].forEach(id=>{
  const btn=$(id);
  if(btn)btn.classList.toggle("hidden",!unlocked);
 });
 if(dbg&&$("btnUpThanThong"))$("btnUpThanThong").classList.remove("hidden");
 if(typeof syncRelicsButton==="function")syncRelicsButton();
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
const WM_SVG_CHECK='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"><polyline points="5 13 10 18 19 7"/></svg>';
const WM_SVG_CLOCK='<svg viewBox="0 0 24 24" fill="none" stroke="#93c5fd" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><polyline points="12 7 12 12 15.5 14"/></svg>';
const WM_SVG_PLAYS='<svg viewBox="0 0 24 24" fill="none" stroke="#fde047" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M14.5 17.5L3 6V3h3l11.5 11.5"/><path d="M13 19l6-6"/><path d="M16 16l4 4"/><path d="M19 21l2-2"/></svg>';
const WM_SVG_GOLD='<svg viewBox="0 0 64 64"><g stroke="#33241a" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"><circle cx="32" cy="32" r="22" fill="#f5b921"/><circle cx="32" cy="32" r="14.96" fill="#ffd94d"/><polygon points="32,22.8 34.4,28.6 40.8,29.1 36,33.3 37.4,39.5 32,36.2 26.6,39.5 28,33.3 23.2,29.1 29.6,28.6" fill="#d98e04"/></g></svg>';
const WM_SVG_GEM='<svg viewBox="0 0 64 64"><g stroke="#16324a" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"><polygon points="32,8 50,24 44,54 20,54 14,24" fill="#38bdf8"/><polygon points="32,8 50,24 32,36" fill="#e0f2fe" opacity=".55" stroke="none"/><polygon points="32,36 44,54 20,54" fill="#0284c7" opacity=".45" stroke="none"/></g></svg>';
const WM_SVG_SHARD='<svg viewBox="0 0 64 64"><g stroke="#33241a" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"><polygon points="32,12 44.1,28.5 39.7,56 25.4,50.5 18.8,27.4" fill="#ef5d5d"/><polygon points="32,12 44.1,28.5 32,38.4" fill="#ffffff" opacity=".35" stroke="none"/></g></svg>';
const WM_SVG_SKULL='<svg viewBox="0 0 24 24" fill="none" stroke="#86efac" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="10" r="7"/><circle cx="9.5" cy="9.5" r="1" fill="#86efac"/><circle cx="14.5" cy="9.5" r="1" fill="#86efac"/><path d="M9 17v3h6v-3"/></svg>';
function fmtCompactDuration(sec){
 const s=Math.max(0,Math.floor(Number(sec)||0));
 const h=Math.floor(s/3600),m=Math.floor((s%3600)/60),r=s%60;
 if(h>0)return h+":"+String(m).padStart(2,"0")+":"+String(r).padStart(2,"0");
 return m+":"+String(r).padStart(2,"0");
}
function worldStageTooltipHTML(def){
 const rec=worldStageRecord(def.id);
 const available=worldStageAvailable(def);
 const completed=!!(rec&&rec.completed);
 let html='<div class="world-tip-title"><span>'+escHTML(worldStageTitle(def))+"</span>"+
  (completed?'<span class="world-tip-check" aria-hidden="true">'+WM_SVG_CHECK+"</span>":"")+
  "</div>";
 html+='<div class="world-tip-line"></div>';
 const attempts=rec?Math.max(rec.completions||0,rec.attempts||0):0;
 const totalSec=rec?Math.max(rec.totalSeconds||0,rec.bestSeconds||0):0;
 if(completed||attempts>0){
  html+='<div class="world-tip-row">'+
   '<span class="world-tip-stat"><span class="wt-ic">'+WM_SVG_CLOCK+"</span>"+escHTML(fmtCompactDuration(totalSec))+"</span>"+
   '<span class="world-tip-stat"><span class="wt-ic">'+WM_SVG_PLAYS+"</span>"+escHTML(fmtN(attempts))+"</span>"+
   "</div>";
  html+='<div class="world-tip-row">'+
   '<span class="world-tip-stat gold"><span class="wt-ic">'+WM_SVG_GOLD+"</span>"+escHTML(fmtN(rec.gold||0))+"</span>"+
   '<span class="world-tip-stat gem"><span class="wt-ic">'+WM_SVG_GEM+"</span>"+escHTML(fmtN(rec.gems||0))+"</span>"+
   '<span class="world-tip-stat shard"><span class="wt-ic">'+WM_SVG_SHARD+"</span>"+escHTML(fmtN(rec.shards||0))+"</span>"+
   "</div>";
  if(completed){
   html+='<div class="world-tip-line"></div>';
   html+='<div class="world-tip-row world-tip-boss">'+
    '<span class="world-tip-stat"><span class="wt-ic">'+WM_SVG_SKULL+"</span>"+
    escHTML(trSource(rec.boss||worldStageBossName(def.id)))+"</span></div>";
  }else{
   html+='<div class="world-tip-line"></div>';
   html+='<div class="world-tip-row world-tip-muted">'+escHTML(tr("WORLD_NOT_COMPLETED"))+"</div>";
  }
 }else{
  html+='<div class="world-tip-row world-tip-muted">'+escHTML(tr(available
   ?"WORLD_NOT_COMPLETED":"WORLD_NOT_OPEN"))+"</div>";
 }
 if(typeof stageMissionsTooltipHTML==="function")html+=stageMissionsTooltipHTML(def.id);
 return html;
}
function positionWorldMapTip(def){
 const tip=$("worldMapTip");
 if(!tip||tip.classList.contains("hidden"))return;
 if(!wmView.mapW)wmLayout(true);
 const tipW=tip.offsetWidth,tipH=tip.offsetHeight;
 const tx=wmView.x+def.x*wmView.mapW;
 const ty=wmView.y+def.y*wmView.mapH;
 const halfH=def.h/2*wmView.mapH;
 let left=tx-tipW/2;
 let top=ty-halfH-tipH-14;
 if(top<8)top=ty+halfH+14;
 left=Math.max(8,Math.min(wmView.vw-tipW-8,left));
 top=Math.max(8,Math.min(wmView.vh-tipH-8,top));
 /* không bao giờ bị nút Về Menu Chính che: chồng lên
    nút thì đẩy tooltip xuống dưới nút, hết chỗ thì
    đẩy sang phải nút */
 const back=$("btnWorldMapBack");
 if(back){
  const br=back.getBoundingClientRect();
  const stage=$("worldMapStage").getBoundingClientRect();
  const bl=br.left-stage.left,bt=br.top-stage.top;
  const brt=bl+br.width,bb=bt+br.height;
  if(left<brt+6&&left+tipW>bl-6&&top<bb+6&&top+tipH>bt-6){
   if(bb+8+tipH<=wmView.vh-8)top=bb+8;
   else left=Math.min(wmView.vw-tipW-8,brt+8);
  }
 }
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
   if(e.pointerType==="mouse"&&!(wmDrag&&wmDrag.moved))
    showWorldStageTip(def);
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
   /* vừa kéo bản đồ xong: cú chạm kết thúc kéo không
      được tính là chạm tháp, không vào trận nhầm */
   if(wmSuppressClick)return;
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
 if(stageEl){
  /* KÉO VUỐT + CHỤM PHÓNG (0.2.60): một ngón/chuột kéo
     pan, hai ngón pinch zoom quanh tâm hai ngón, lăn
     chuột phóng quanh con trỏ, nhấp đúp phóng/thu.
     Di chuyển quá 9px mới tính là kéo; chạm ngắn giữ
     nguyên hành vi chạm tháp hiện tooltip, chạm nữa
     vào trận. Thả tay khi đang vuốt nhanh thì bản đồ
     trôi tiếp quán tính nhẹ rồi dừng, luôn kẹp biên. */
  stageEl.addEventListener("pointerdown",e=>{
   if(e.target.closest&&e.target.closest("#btnWorldMapBack"))
    return;
   wmStopInertia();
   /* dọn pointer sót của loại khác (thả chuột ngoài màn
      hình không nhận được pointerup): chụm phóng thật
      luôn cùng một loại chạm */
   for(const [pid,pv] of wmPointers)
    if(pv.type&&e.pointerType&&pv.type!==e.pointerType)
     wmPointers.delete(pid);
   if(wmPointers.size===0){wmDrag=null;wmPinch=null}
   wmPointers.set(e.pointerId,{x:e.clientX,y:e.clientY,
    type:e.pointerType||"mouse"});
   if(wmPointers.size===1){
    wmDrag={id:e.pointerId,startX:e.clientX,startY:e.clientY,
     origX:wmView.x,origY:wmView.y,moved:false,
     target:e.target,lastX:e.clientX,lastY:e.clientY,
     lastT:performance.now(),velX:0,velY:0};
   }else if(wmPointers.size===2){
    wmDrag=null;wmSuppressClick=true;
    try{stageEl.setPointerCapture(e.pointerId)}catch(err){}
    const pts=[...wmPointers.values()];
    wmPinch={d:Math.hypot(pts[0].x-pts[1].x,pts[0].y-pts[1].y),
     cx:(pts[0].x+pts[1].x)/2,cy:(pts[0].y+pts[1].y)/2,
     z:wmView.z};
    stageEl.classList.add("dragging");
   }
  });
  stageEl.addEventListener("pointermove",e=>{
   if(!wmPointers.has(e.pointerId))return;
   /* chuột đã thả ngoài màn hình: di chuyển lại vào
      trong mà không còn nút bấm thì kết thúc kéo */
   if(e.pointerType==="mouse"&&e.buttons===0){
    endPointer(e);return;
   }
   const pv=wmPointers.get(e.pointerId);
   wmPointers.set(e.pointerId,{x:e.clientX,y:e.clientY,
    type:pv.type});
   if(wmPinch&&wmPointers.size>=2){
    const pts=[...wmPointers.values()];
    const d=Math.hypot(pts[0].x-pts[1].x,pts[0].y-pts[1].y);
    const cx=(pts[0].x+pts[1].x)/2,cy=(pts[0].y+pts[1].y)/2;
    wmView.x+=cx-wmPinch.cx;wmView.y+=cy-wmPinch.cy;
    wmPinch.cx=cx;wmPinch.cy=cy;
    if(wmPinch.d>0)wmZoomAt(cx,cy,wmPinch.z*d/wmPinch.d);
    else{wmClamp();wmApply()}
    return;
   }
   if(!wmDrag||wmDrag.id!==e.pointerId)return;
   const dx=e.clientX-wmDrag.startX,dy=e.clientY-wmDrag.startY;
   if(!wmDrag.moved&&Math.hypot(dx,dy)>9){
    wmDrag.moved=true;wmSuppressClick=true;
    try{stageEl.setPointerCapture(e.pointerId)}catch(err){}
    stageEl.classList.add("dragging");
   }
   if(!wmDrag.moved)return;
   const now=performance.now();
   const dtMs=Math.max(1,now-wmDrag.lastT);
   wmDrag.velX=wmDrag.velX*0.72+
    (e.clientX-wmDrag.lastX)/dtMs*16.7*0.28;
   wmDrag.velY=wmDrag.velY*0.72+
    (e.clientY-wmDrag.lastY)/dtMs*16.7*0.28;
   wmDrag.lastX=e.clientX;wmDrag.lastY=e.clientY;
   wmDrag.lastT=now;
   wmView.x=wmDrag.origX+dx;wmView.y=wmDrag.origY+dy;
   wmClamp();wmApply();
  });
  const endPointer=e=>{
   const wasPinch=!!wmPinch;
   wmPointers.delete(e.pointerId);
   if(wmPinch&&wmPointers.size<2){
    wmPinch=null;wmDrag=null;
    stageEl.classList.remove("dragging");
    setTimeout(()=>{wmSuppressClick=false},380);
    return;
   }
   if(wasPinch)return;
   if(!wmDrag||wmDrag.id!==e.pointerId)return;
   const drag=wmDrag;wmDrag=null;
   stageEl.classList.remove("dragging");
   if(drag.moved){
    wmStartInertia(drag.velX,drag.velY);
    setTimeout(()=>{wmSuppressClick=false},380);
   }else if(drag.target===stageEl||drag.target===img||
    drag.target.id==="worldMapWorld"||
    drag.target.id==="worldMapFx"){
    hideWorldStageTip();
   }
  };
  stageEl.addEventListener("pointerup",endPointer);
  stageEl.addEventListener("pointercancel",endPointer);
  /* thả tay/chuột ngoài khung bản đồ vẫn kết thúc kéo,
     không để sót pointer làm hỏng lần chụm phóng sau */
  window.addEventListener("pointerup",endPointer);
  window.addEventListener("pointercancel",endPointer);
  stageEl.addEventListener("wheel",e=>{
   e.preventDefault();
   wmStopInertia();
   wmZoomAt(e.clientX,e.clientY,
    wmView.z*Math.exp(-e.deltaY*0.0015));
  },{passive:false});
  stageEl.addEventListener("dblclick",e=>{
   if(e.target.closest&&(e.target.closest("#btnWorldMapBack")||
      e.target.closest(".world-hotspot")))return;
   wmZoomAt(e.clientX,e.clientY,wmView.z>1.05?1:1.8);
  });
 }
 const back=$("btnWorldMapBack");
 if(back)back.onclick=()=>{sfx("click");closeWorldMap(true)};
 window.addEventListener("resize",()=>{
  if(!$("worldMap").classList.contains("hidden"))
   wmLayout(true);
 });
 window.__worldMapRevealDone=()=>{
  const wm=worldMapProgress();
  if(wm.desertRevealPending){
   wm.desertRevealPending=false;persist();
  }
  refreshWorldMapHotspots();
 };
}
/* Tải trước ảnh Bản Đồ Thế Giới trong nền để bấm mở là hiện ngay */
setTimeout(()=>{
 if(typeof assetURL==="function"){
  const im=new Image();im.decoding="async";
  im.src=assetURL("assets/world-map/world-map.webp");
 }
},1200);
function openWorldMap(origin){
 if(!syncWorldMapButtons())return false;
 bindWorldMap();
 worldMapOrigin=origin==="upgrades"?"upgrades":"menu";
 const backLabel=$("btnWorldMapBack")&&$("btnWorldMapBack").querySelector("[data-i18n]");
 if(backLabel){
  backLabel.textContent=worldMapOrigin==="upgrades"
   ?tr("UPGRADES_TITLE"):tr("WORLD_MAP_BACK");
 }
 screen="worldmap";
 show("menu",false);show("upgrades",false);show("summary",false);
 show("hud",false);show("pause",false);show("levelup",false);
 show("permBar",false);show("permTip",false);show("pauseTip",false);
 show("bosswrap",false);show("dpsBox",false);show("chestOpen",false);
 if($("placeBar"))$("placeBar").classList.add("hidden");
 if(typeof hidePermTip==="function")hidePermTip();
 document.body.classList.remove("playing","paused","placing","place-hover");
 show("worldMap",true);
 if(typeof syncSwarmControls==="function")syncSwarmControls();
 hideWorldStageTip();
 wmView.z=1;wmSuppressClick=false;
 wmPointers.clear();wmDrag=null;wmPinch=null;
 wmLayout(false);
 refreshWorldMapHotspots();
 const wm=worldMapProgress();
 const desertCloud=!worldMap1Completed();
 const snowCloud=!worldMap2Completed();
 const revealDesert=worldMap1Completed()&&wm.desertRevealPending;
 if(window.__worldMapFx)window.__worldMapFx.start({
  desertCloud:desertCloud,snowCloud:snowCloud,revealDesert:revealDesert});
 return true;
}
function closeWorldMap(returnToOrigin){
 wmStopInertia();
 wmPointers.clear();wmDrag=null;wmPinch=null;
 if(window.__worldMapFx)window.__worldMapFx.stop();
 hideWorldStageTip();
 show("worldMap",false);
 if(!returnToOrigin)return;
 if(worldMapOrigin==="upgrades")openUpgrades();
 else toMenu();
}
