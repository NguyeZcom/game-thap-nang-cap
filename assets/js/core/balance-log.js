/* core/balance-log.js: DPS theo nguồn + báo cáo trận đấu tiếng Việt
   đọc ngay trong game + xuất báo cáo JSON tinh gọn chuyên kiểm lỗi & cân bằng */
"use strict";
const DPS_WINDOW=10;
/* Bắt lỗi runtime toàn cục (chỉ lưu tối đa 25 lỗi khác nhau/phiên để kiểm lỗi) */
const RUNTIME_ERRORS=[];
if(typeof window!=="undefined"){
 const pushRuntimeErr=(kind,msg,src,line,col)=>{
  const key=kind+"|"+String(msg||"").slice(0,140)+"|"+(line||0);
  const prev=RUNTIME_ERRORS.find(e=>e._k===key);
  if(prev){prev.count++;prev.lastAt=new Date().toISOString();return;}
  if(RUNTIME_ERRORS.length>=25)return;
  RUNTIME_ERRORS.push({_k:key,kind,msg:String(msg||"").slice(0,220),
   src:src?String(src).split("/").pop():null,line:line||0,col:col||0,
   count:1,at:new Date().toISOString()});
 };
 window.addEventListener("error",e=>{
  pushRuntimeErr("error",e&&e.message,e&&e.filename,e&&e.lineno,e&&e.colno);
 });
 window.addEventListener("unhandledrejection",e=>{
  const r=e&&e.reason;
  pushRuntimeErr("promise",r&&(r.message||String(r)),null,0,0);
 });
}
/* Các loại event rác gây phình dung lượng (kill ~2.200 dòng/trận, elite_spawn ~200 dòng/trận...) */
const LOG_NOISE_TYPES=new Set([
 "kill","elite_spawn","minion_hit","mouse_effect",
 "chest_queue","chest_defer","map_chest_spawn",
 "unit_intro","boss_intro","pickup_missed"
]);
function initBalanceState(g){
 g.dmgStats={};g.dmgEvents=[];g.dpsUiT=0;g.unitKills={};
 g.damageTaken={castle:0,subTower:0,minion:0,shieldAbsorbed:0};
 g.economy={goldDropped:0,goldCollected:0,goldMissed:0,goldGroundTotal:0,goldGroundCredited:0,
  xpDropped:0,xpCollected:0,xpMissed:0};
 g.balanceLog={startedAt:new Date().toISOString(),events:[],waves:[],
  cards:[],chests:[],builds:[],minions:[],skills:{},
  deaths:[],result:null};
 return g;
}
/* ----- LOG NGẦM MỌI TRẬN (TINH GỌN ~15-22KB/TRẬN, TRẦN 5MB / 250 TRẬN) -----
   Mỗi trận kết thúc (thắng, thua, thoát giữa trận) ghi ngầm toàn
   bộ chỉ số cân bằng + lỗi + lag vào kho riêng. Giữ tối đa 250 trận hoặc 5MB. */
const RUN_LOG_KEY_BASE=(typeof DEBUG_MODE!=="undefined"&&DEBUG_MODE)
 ?"thap-nang-cap-run-logs-debug":"thap-nang-cap-run-logs";
function runLogKey(){
 const slot=(typeof activeSaveSlot!=="undefined"&&activeSaveSlot)?activeSaveSlot:3;
 return slot===3?RUN_LOG_KEY_BASE:(RUN_LOG_KEY_BASE+"-slot-"+slot);
}
const RUN_LOG_MAX_RUNS=40,RUN_LOG_MAX_BYTES=400*1024;
function compactChestSummary(chests){
 if(!Array.isArray(chests))return chests&&typeof chests==="object"?chests:{total:0,byTier:{}};
 const byTier={};
 chests.forEach(c=>{
  const k=(c&&(c.tierName||("T"+(c.tier||1))))||"Khác";
  byTier[k]=(byTier[k]||0)+1;
 });
 return{total:chests.length,byTier};
}
function compactRunLogEntry(e){
 if(!e||typeof e!=="object")return e;
 const out=Object.assign({},e);
 /* Lọc sạch event rác từ log cũ & giới hạn tối đa 200 mốc quan trọng */
 if(Array.isArray(out.events)){
  out.events=out.events.filter(ev=>ev&&!LOG_NOISE_TYPES.has(ev.type)).slice(-200);
 }
 /* Gom rương về thống kê theo bậc thay vì lưu 40 mảng options rườm rà */
 if(Array.isArray(out.chests))out.chests=compactChestSummary(out.chests);
 /* Bỏ permanent chi tiết lặp lại ở từng trận (đã có 1 bản ở playerProgress) */
 if(out.permanent){
  const p=out.permanent;
  const sumVals=o=>Object.values(o||{}).reduce((a,v)=>a+(Number(v)||0),0);
  out.permSummary={
   workshopLv:sumVals(p.workshop),
   skillNodes:sumVals(p.skilltree),
   labsDone:Object.keys(p.labs||{}).length,
   cardsEq:Array.isArray(p.cardsEquipped)?p.cardsEquipped.length:0
  };
  delete out.permanent;
 }
 /* Giới hạn perfSpikes còn tối đa 30 đỉnh lag nặng nhất theo rawGapMs */
 if(Array.isArray(out.perfSpikes)&&out.perfSpikes.length>30){
  out.perfSpikes=out.perfSpikes.slice().sort((a,b)=>(b.rawGapMs||b.workMs||0)-(a.rawGapMs||a.workMs||0)).slice(0,30);
 }
 return out;
}
function loadRunLogs(){
 try{const raw=localStorage.getItem(runLogKey());
  const arr=raw?JSON.parse(raw):[];
  return Array.isArray(arr)?arr.map(compactRunLogEntry):[]}catch(e){return[]}
}
function runLogsBytes(logs){
 try{return new Blob([JSON.stringify(logs)]).size}
 catch(e){return JSON.stringify(logs).length}
}
function appendRunLog(){
 if(!G||G.logged)return loadRunLogs();
 G.logged=true;
 const entry=compactRunLogEntry(balanceLogObject());
 if(!entry.result)entry.result="thoát giữa trận";
 entry.gemsEarned=Math.ceil(G.gemsEarned||0);
 entry.shardsEarned=Math.ceil(G.shardsEarned||0);
 entry.castleBowLevel=G.castleBowLevel||1;
 entry.slots=G.slots;entry.minionCap=G.minionCap;
 const logs=loadRunLogs();
 logs.push(entry);
 while(logs.length>1&&(logs.length>RUN_LOG_MAX_RUNS||runLogsBytes(logs)>RUN_LOG_MAX_BYTES))
  logs.shift();
 if(logs.length===1&&runLogsBytes(logs)>RUN_LOG_MAX_BYTES){
  logs[0].events=(logs[0].events||[]).slice(-40);
  logs[0].perfSpikes=(logs[0].perfSpikes||[]).slice(0,10);
 }
 try{localStorage.setItem(runLogKey(),JSON.stringify(logs))}catch(e){
  /* kho đầy: bỏ dần trận cũ nhất tới khi ghi được */
  while(logs.length>1){logs.shift();
   try{localStorage.setItem(runLogKey(),JSON.stringify(logs));break}catch(e2){}}
 }
 /* Tự động gửi log tối ưu sau khi kết thúc trận (khử trùng theo mã thiết bị + nội dung, cooldown 180s) */
 if(typeof scheduleAutoLogUploadOnRunEnd==="function")scheduleAutoLogUploadOnRunEnd(entry,logs.length);
 /* Khi test trên máy (localhost/127.0.0.1), tự gửi ngầm JSON báo cáo
    về dev_server.py để lưu thẳng ra reports/local-latest-report.json */
 try{
  if(typeof location!=="undefined"&&
   (location.hostname==="localhost"||location.hostname==="127.0.0.1")&&
   typeof buildBalanceReportJson==="function"){
   const payload=JSON.stringify(buildBalanceReportJson("auto_local"));
   fetch("/__local_report",{method:"POST",headers:{"Content-Type":"application/json"},body:payload}).catch(()=>{});
  }
 }catch(e){}
 return logs;
}
function runLogStats(){
 const logs=loadRunLogs();
 const n=logs.length;
 const sum=f=>logs.reduce((a,l)=>a+(Number(f(l))||0),0);
 const wins=logs.filter(l=>l.result==="thắng boss").length;
 return{count:n,wins,bytes:runLogsBytes(logs),
  avgStage:n?sum(l=>l.stage)/n:0,avgWave:n?sum(l=>Math.min(10,l.wave))/n:0,
  avgKills:n?sum(l=>l.kills)/n:0,avgTime:n?sum(l=>l.timeSeconds)/n:0,
  totalGold:sum(l=>l.coinsEarned),totalGems:sum(l=>l.gemsEarned),
  totalShards:sum(l=>l.shardsEarned),
  bestStage:logs.reduce((a,l)=>Math.max(a,l.stage||0),0)};
}
function logEvent(type,data){
 if(!G||!G.balanceLog||LOG_NOISE_TYPES.has(type))return;
 const ev=Object.assign({t:Math.ceil(G.time||0),
  wave:G.wave,stage:G.stage,type},data||{});
 G.balanceLog.events.push(ev);
 if(G.balanceLog.events.length>200)G.balanceLog.events.splice(0,40);
 return ev;
}
/* DPS tách hai loại sát thương: vật lý và phép, theo từng nguồn
   và tổng cả trận (bảng DPS + báo cáo cuối trận). */
function recordDamage(source,amount,type){
 if(!G||!(amount>0))return;
 source=source||"Khác";
 /* mixed (Tháp Sét) = 50% vật lý + 50% phép: ghi tách hai nửa.
    Lỗi cũ ép mọi loại không phải vật lý thành phép nên báo cáo
    ghi Tháp Sét toàn phép, vật lý 0. damageMonster ghi sẵn số
    thật từng nửa; nhánh này đỡ các đường ghi tổng mixed còn
    lại (ví dụ đánh rương bản đồ). */
 if(type==="mixed"){
  recordDamage(source,Math.ceil(amount/2),"physical");
  recordDamage(source,Math.floor(amount/2),"magic");
  return;
 }
 type=type==="physical"?"physical":"magic";
 if(!G.dmgStats)G.dmgStats={};
 if(!G.dmgEvents)G.dmgEvents=[];
 if(!G.dmgStats[source])
  G.dmgStats[source]={total:0,physical:0,magic:0};
 G.dmgStats[source].total+=amount;
 G.dmgStats[source][type]+=amount;
 G.dmgEvents.push({t:G.time,source,amount,type});
 const cutoff=G.time-DPS_WINDOW-1;
 while(G.dmgEvents.length&&G.dmgEvents[0].t<cutoff)G.dmgEvents.shift();
}
/* Tra cấp hiện tại của nguồn sát thương (Tháp / Tướng / Bẫy / Cung Lâu Đài) để hiển thị trong Bảng DPS & Log */
function sourceLevelFor(source){
 if(!G||!source)return null;
 const src=String(source);
 if(src.startsWith("Tháp · ")){
  const name=src.slice(7);
  const d=(typeof TOWERS!=="undefined"?TOWERS:[]).find(x=>x.name===name);
  if(d){
   if(G.towers&&G.towers[d.id])return G.towers[d.id].level||1;
   const br=(G.brokenTowers||[]).find(b=>b&&b.def&&b.def.id===d.id);
   if(br)return br.level||1;
  }
  return null;
 }
 if(src.startsWith("Tướng · ")){
  const name=src.slice(8);
  const d=(typeof MINIONS!=="undefined"?MINIONS:[]).find(x=>x.name===name);
  if(d&&G.minions&&G.minions[d.id])return G.minions[d.id].level||1;
  return null;
 }
 if(src.startsWith("Bẫy ")){
  const tName=src.slice(4);
  const trList=(G.traps||[]).filter(x=>x&&((typeof trapTypeDef==="function"&&trapTypeDef(x.type)&&trapTypeDef(x.type).name===tName)||x.type===tName));
  if(trList.length)return Math.max(...trList.map(x=>x.level||1));
  return null;
 }
 if(src==="Cung lâu đài"||src==="Cung Lâu Đài")return G.castleBowLevel||1;
 return null;
}
function dpsRows(){
 if(!G||!G.dmgStats)return[];
 const recent={},recentType={physical:0,magic:0};
 (G.dmgEvents||[]).forEach(e=>{
  if(e.t>=G.time-DPS_WINDOW){
   recent[e.source]=(recent[e.source]||0)+e.amount;
   recentType[e.type==="physical"?"physical":"magic"]+=e.amount;
  }
 });
 const span=Math.max(1,Math.min(DPS_WINDOW,G.time||1));
 const totalAll=Object.values(G.dmgStats)
  .reduce((a,v)=>a+(typeof v==="number"?v:v.total),0);
 const rows=Object.keys(G.dmgStats).map(source=>{
  const v=G.dmgStats[source];
  const total=typeof v==="number"?v:v.total;
  const physical=typeof v==="number"?0:v.physical;
  const magic=typeof v==="number"?total:v.magic;
  return{source,level:sourceLevelFor(source),total,physical,magic,
   type:physical>0&&magic>0?"mixed":
    physical>magic?"physical":"magic",
   dps:(recent[source]||0)/span,
   pct:totalAll?total/totalAll*100:0,
   kills:(G.unitKills&&G.unitKills[source])||0};
 }).sort((a,b)=>b.total-a.total);
 rows.typeDps={physical:recentType.physical/span,
  magic:recentType.magic/span};
 rows.typeTotal={
  physical:rows.reduce((a,r)=>a+r.physical,0),
  magic:rows.reduce((a,r)=>a+r.magic,0)};
 return rows;
}
/* tên nguồn sát thương hiển thị theo ngôn ngữ + kèm (LvX) nếu có cấp */
function displaySourceName(source,level){
 const src=String(source||"Khác");
 const cut=prefix=>src.slice(prefix.length);
 let label;
 if(src.startsWith("Tướng · "))
  label=tr("SOURCE_HERO",{name:cut("Tướng · ")});
 else if(src.startsWith("Tháp · "))
  label=tr("SOURCE_TOWER",{name:cut("Tháp · ")});
 else if(src.startsWith("Thần Thông · "))
  label=tr("SOURCE_ULTIMATE",{name:cut("Thần Thông · ")});
 else if(src.startsWith("Bẫy "))
  label=tr("SOURCE_TRAP",{name:trSource(cut("Bẫy "))});
 else label=trSource(src);
 const lv=level!=null?level:sourceLevelFor(src);
 return lv>0?(label+" (Lv"+lv+")"):label;
}
function renderDpsPanel(force){
 const box=$("dpsBox");if(!box)return;
 const show=!!G&&screen==="game"&&!G.over;
 box.classList.toggle("hidden",!show);
 if(!show)return;
 if(!force&&G.dpsUiT>0)return;
 G.dpsUiT=0.5;
 const rows=dpsRows();
 const totalDps=rows.reduce((a,r)=>a+r.dps,0);
 /* tổng DPS: ẩn số 0 thừa, chỉ hiện loại sát thương thực có */
 const tot=$("dpsTotal");tot.innerHTML="";
 const mkNum=(cls,val)=>{const s=document.createElement("span");
  s.className=cls;s.textContent=val;return s};
 const pDps=rows.typeDps?rows.typeDps.physical:0;
 const mDps=rows.typeDps?rows.typeDps.magic:0;
 if(pDps>0&&mDps>0){
  tot.append(mkNum("dmg-phys",fmtBig(pDps)),document.createTextNode(" + "),mkNum("dmg-magic",fmtBig(mDps)));
 }else if(mDps>0){
  tot.append(mkNum("dmg-magic",fmtBig(mDps)));
 }else{
  tot.append(mkNum("dmg-phys",fmtBig(pDps)));
 }
 const wrap=$("dpsRows");
 if(!rows.length){
  wrap.innerHTML='<div class="dpsempty">-</div>';
  return;
 }
 wrap.innerHTML=rows.slice(0,12).map(()=>
  '<div class="dpsrow"><span class="src"></span><span class="num"></span></div>'
 ).join("");
 [...wrap.children].forEach((el,i)=>{
  const r=rows[i];
  const src=el.querySelector(".src");
  src.textContent=(i+1)+". "+displaySourceName(r.source,r.level);
  src.className="src "+(r.type==="physical"?"dmg-phys":
   r.type==="mixed"?"dmg-mixed":"dmg-magic");
  el.querySelector(".num").textContent=fmtBig(r.dps)+"/s ("+fmtN(r.pct)+"%)";
 });
}
function balanceLogObject(){
 if(!G)return{};
 const dropsOnGround=(G.orbs||[]).filter(o=>!o.done&&o.state!=="fly");
 const intMap=o=>Object.fromEntries(Object.entries(o||{})
  .map(([k,v])=>[k,typeof v==="number"?Math.ceil(v):v]));
 return{
  game:"Tháp Tháp Tháp",
  gameVersion:typeof GAME_VERSION!=="undefined"?GAME_VERSION:null,
  exportedAt:new Date().toISOString(),
  startedAt:G.balanceLog?G.balanceLog.startedAt:null,
  result:G.balanceLog?G.balanceLog.result:null,
  stage:G.stage,worldStageId:G.worldStageId||null,wave:G.wave,timeSeconds:Math.ceil(G.time),
  level:G.level,kills:G.kills,castleHp:Math.ceil(G.hp),castleMaxHp:G.maxHp,
  castleShield:Math.ceil(G.shield||0),
  castleShieldMax:typeof castleShieldMax==="function"
   ?Math.ceil(castleShieldMax()||0):null,
  castleArmor:Math.ceil(G.armor||0),
  castleMaxArmor:Math.ceil(G.maxArmor||0),
  castleArmorFlatBonus:Math.ceil(G.armorFlat||0),
  armorPercent:null,
  regenPerSecond:Math.ceil(G.regen||0),
  mouseDamage:Math.ceil(Number(G.mouseDmg)||0),
  mouseRadius:Math.ceil(G.mouseRadius||0),
  picksDone:G.picksDone||0,bossKills:G.bossKills||0,
  bossDurationSeconds:G.bossStartTime!=null
   ?Math.ceil((G.bossKillTime!=null?G.bossKillTime:G.time)-G.bossStartTime)
   :null,
  mapChestsOpened:G.mapChestsOpened||0,
  mapChestsMissed:G.mapChestsMissed||0,
  castleBowLevel:G.castleBowLevel||1,
  magnetLevel:typeof magnetLevel==="function"?magnetLevel():0,
  magnetFarthestSeconds:typeof magnetFlySeconds==="function"
   ?magnetFlySeconds():0,
  magnetSpeedPxPerSecond:typeof magnetSpeed==="function"
   ?Math.ceil(magnetSpeed()):0,
  slots:G.slots,minionCap:G.minionCap,
  goldRun:Math.ceil(G.goldRun||0),goldGroundTotal:Math.ceil(G.goldGroundTotal||0),
  goldGroundCredited:Math.ceil(G.goldGroundCredited||0),goldBonus:Math.ceil(G.goldBonus||0),
  coinsEarned:Math.ceil(G.coinsEarned||0),
  gemsEarned:Math.ceil(G.gemsEarned||0),
  shardsEarned:Math.ceil(G.shardsEarned||0),
  levelTimes:(G.levelTimes||[]).map(t=>Math.ceil(t)),
  dpsBySource:dpsRows().map(r=>({source:r.source,level:r.level||null,
   type:r.type==="physical"?"Vật lý":
    r.type==="mixed"?"50% Vật lý · 50% Phép":"Phép",
   physical:Math.ceil(r.physical),magic:Math.ceil(r.magic),
   kills:r.kills||0,
   dps10s:Math.ceil(r.dps),total:Math.ceil(r.total),
   percent:Math.ceil(r.pct)})),
  damageTaken:intMap(G.damageTaken),
  economy:Object.assign(intMap(G.economy),{
   onGroundGold:G.goldGroundTotal!=null?Math.ceil(G.goldGroundTotal||0)
    :Math.ceil(dropsOnGround.filter(o=>o.kind==="gold")
    .reduce((a,o)=>a+o.val,0)),
   onGroundXp:Math.ceil(dropsOnGround.filter(o=>o.kind==="xp")
    .reduce((a,o)=>a+o.val,0)),
  }),
  permanent:{workshop:Object.assign({},save.workshop||{}),
   skilltree:Object.assign({},save.skilltree||{}),
   labs:Object.assign({},(save.labs&&save.labs.done)||{}),
   cardsEquipped:(save.cards&&save.cards.equipped)||[],
   ultimateWeapons:JSON.parse(JSON.stringify(save.uw||{}))},
  towers:Object.values(G.towers||{}).map(t=>({id:t.def.id,name:t.def.name,
   level:t.level,slot:t.slot,hp:Math.ceil(t.hp),maxHp:t.maxHp})),
  minions:Object.values(G.minions||{}).map(m=>({id:m.def.id,name:m.def.name,
   level:m.level,alive:m.alive,hp:Math.ceil(m.hp),maxHp:m.maxHp})),
  traps:(G.trapSectors||[]).map((t,i)=>t?{sector:i+1,
   sectorName:["12h–3h","3h–6h","6h–9h","9h–12h"][i]||null,
   type:t.type,level:t.level}:null).filter(Boolean),
  waves:G.balanceLog?G.balanceLog.waves:[],
  cards:G.balanceLog?G.balanceLog.cards:[],
  chests:G.balanceLog?G.balanceLog.chests:[],
  builds:G.balanceLog?G.balanceLog.builds:[],
  minionEvents:G.balanceLog?G.balanceLog.minions:[],
  skillsCast:G.balanceLog?G.balanceLog.skills:{},
  deaths:G.balanceLog?G.balanceLog.deaths:[],
  events:G.balanceLog?G.balanceLog.events:[],
  perfSpikes:G.balanceLog&&G.balanceLog.perfSpikes?G.balanceLog.perfSpikes:[],
 };
}
/* ----- báo cáo trận đấu đọc được trong game (màn tổng kết) ----- */
const LOG_EVENT_LABELS={run_start:"Bắt đầu trận",stage_continue:"Đánh tiếp",
 wave:"Wave mới",level_up:"Lên cấp",chest_queue:"Rương xuất hiện",chest_open:"Mở rương",card_pick:"Chọn thẻ",
 map_chest_spawn:"Rương bản đồ xuất hiện",map_chest_open:"Đánh vỡ rương bản đồ",
 map_chest_missed:"Rương bản đồ biến mất",
 build:"Xây / nâng tháp",skill:"Tung Thần Thông",
 minion_down:"Tướng ngã",minion_respawn:"Tướng hồi sinh",minion_evolve:"Tướng tiến hoá",boss_phase:"Boss chuyển giai đoạn",boss_teleport:"Boss biến thân",boss_lock:"Boss khóa tháp",boss_stomp:"Boss dậm diện rộng",run_end:"Kết thúc trận"};
function logTimeline(o){
 return (o.events||[]).filter(e=>LOG_EVENT_LABELS[e.type])
  .map(e=>({t:e.t,wave:e.wave,
   label:trSource(LOG_EVENT_LABELS[e.type]),
   detail:e.detail||""}));
}
function logCause(o){
 if(o.result==="thắng boss")
  return tr("REPORT_CAUSE_WIN",{n:o.stage});
 if(o.result==="lâu đài sụp đổ"||o.result==="tháp sụp đổ")
  return tr("REPORT_CAUSE_LOSE",{n:Math.min(10,o.wave)});
 return tr("REPORT_CAUSE_NONE");
}
function logReportData(){
 const o=balanceLogObject();
 const time=Math.max(1,o.timeSeconds||1);
 return{o,time,
  summary:[
   [tr("REPORT_RESULT"),logCause(o)],
   [tr("REPORT_TIME"),tr("REPORT_TIME_VALUE",
    {t:fmtT(o.timeSeconds),n:fmtN(o.timeSeconds)})],
   [tr("REPORT_REACHED"),tr("REPORT_STAGE_WAVE",
    {stage:o.stage,wave:Math.min(10,o.wave)})],
   [tr("REPORT_LEVEL"),o.level+" · "+
    tr("REPORT_CARDS_PICKED",{n:G?G.picksDone:0})],
   [tr("REPORT_KILLS"),fmtN(o.kills)],
   [tr("REPORT_CASTLE_HP_LEFT"),
    fmtN(Math.max(0,o.castleHp))+" / "+fmtN(o.castleMaxHp)],
   [tr("REPORT_LEVEL_TIMES"),o.levelTimes.length
    ?o.levelTimes.map(t=>fmtT(t)).join(" · ")
    :tr("REPORT_NO_LEVEL")],
  ],
  damage:o.dpsBySource.map(r=>({source:r.source,level:r.level||null,type:r.type,
   physical:r.physical,magic:r.magic,kills:r.kills,total:r.total,
   avgDps:r.total/time,pct:r.percent})),
  taken:[
   [tr("REPORT_CASTLE_TAKEN"),fmtN(o.damageTaken.castle||0)],
   [tr("REPORT_SHIELD_ABSORBED"),
    fmtN(o.damageTaken.shieldAbsorbed||0)],
   [tr("REPORT_TOWERS_TAKEN"),fmtN(o.damageTaken.subTower||0)],
   [tr("REPORT_HEROES_TAKEN"),fmtN(o.damageTaken.minion||0)],
  ],
  economy:[
   [tr("REPORT_GOLD_DROP_PICK"),
    fmtN(o.economy.goldDropped||0)+" / "+
    fmtN(o.economy.goldCollected||0)],
   [tr("REPORT_GOLD_MISSED"),
    fmtN(o.economy.goldMissed||0)+" / "+
    fmtN(o.economy.onGroundGold||0)],
   [tr("REPORT_GOLD_PICKED"),fmtN(o.goldRun)],
   [tr("REPORT_EXP_DROP_PICK"),
    fmtN(o.economy.xpDropped||0)+" / "+
    fmtN(o.economy.xpCollected||0)],
   [tr("REPORT_EXP_MISSED"),
    fmtN(o.economy.xpMissed||0)+" / "+
    fmtN(o.economy.onGroundXp||0)],
   [tr("REPORT_MAP_CHESTS"),
    fmtN(G?G.mapChestsOpened||0:0)+" / "+
    fmtN(G?G.mapChestsMissed||0:0)],
   [tr("REPORT_END_REWARD"),"+"+tr("REPORT_END_REWARD_VALUE",
    {total:fmtN(o.coinsEarned),picked:fmtN(o.goldRun),
     ground:fmtN(o.goldGroundCredited||0),
     bonus:fmtN(o.goldBonus)})],
   [tr("REPORT_GEMS_GOT"),
    tr("REPORT_GEMS_VALUE",{n:fmtN(G?G.gemsEarned||0:0)})],
   [tr("REPORT_SHARDS_GOT"),G&&G.shardsEarned
    ?"+"+tr("REPORT_SHARDS_VALUE",
      {n:fmtN(G.shardsEarned),stage:o.stage})
    :tr("REPORT_SHARDS_ZERO")],
  ],
  /* KHÔNG đưa thống kê nội bộ (số trận/kho log) vào báo cáo
     người chơi xem; log ngầm chỉ phục vụ cân bằng phía sau */
  skills:Object.keys(o.skillsCast).sort((a,b)=>o.skillsCast[b]-o.skillsCast[a])
   .map(k=>[trSource(k),
    tr("REPORT_TIMES",{n:o.skillsCast[k]})]),
  timeline:logTimeline(o),
 };
}
/* icon mô tả nguồn sát thương trong báo cáo: tháp/Tướng/skill
   đúng icon của chúng, nguồn khác icon chung dễ hiểu */
function reportSourceIcon(source){
 const name=String(source||"").replace(/^[^·]+·\s*/,"");
 const find=(list,prefix)=>{
  const d=(list||[]).find(x=>x.name===name);
  return d?"assets/icons/"+prefix+"-"+d.id+".svg":null};
 if(source.startsWith("Tháp ·")){
  const d=(TOWERS||[]).find(x=>x.name===name);
  if(d){
   const own=(typeof G!=="undefined"&&G&&G.towers)?G.towers[d.id]:null;
   return towerAssetPath(d.id,own?own.level:1);
  }
  return "assets/icons/p_fortify.svg";
 }
 if(source.startsWith("Tướng ·")){
  /* icon Tướng trong báo cáo đúng hình mốc cấp hiện tại
     (assets Lv1/5/10, 0.1.43), không còn icon vẽ tay chung */
  const d=(MINIONS||[]).find(x=>x.name===name);
  if(d){
   const own=(typeof G!=="undefined"&&G&&G.minions)?G.minions[d.id]:null;
   return minionEvoAsset(d.id,own?own.level:1);
  }
  return "assets/icons/p_miniondmg.svg";
 }
 if(source.startsWith("Thần Thông ·"))return find(SKILLS,"skill")||"assets/icons/p_skill.svg";
 if(source.startsWith("Lâu đài"))return "assets/icons/p_castlebow.svg";
 if(source.startsWith("Bẫy"))return "assets/icons/p_trap_spike.svg";
 if(source.includes("chuột")||source.includes("Chuột"))return "assets/icons/p_dmg.svg";
 return "assets/icons/p_nova.svg";
}
function renderBalanceReport(){
 const box=$("sumLog"),hero=$("sumStats");
 if(!box||!G)return;
 const r=logReportData(),o=r.o;
 const mk=(tag,cls,text)=>{const el=document.createElement(tag);
  if(cls)el.className=cls;
  if(text!=null)el.innerHTML=kwHTML(text);return el};
 const iconImg=path=>{const im=document.createElement("img");
  im.alt="";im.src=assetURL(path);
  /* 0.1.98: icon Tướng báo cáo viền trắng như trong trận */
  if(/^assets\/chars\/evo\//.test(path))im.className="hero-img";
  return im};
 /* ----- hàng thẻ chỉ số chính: icon rõ nghĩa, gọn diện tích ----- */
 if(hero){
  hero.innerHTML="";
  const bossDur=G.bossStartTime!=null
   ?fmtT((G.bossKillTime!=null?G.bossKillTime:G.time)-G.bossStartTime):null;
  const tiles=[
   ["assets/icons/p_fortify.svg",tr("REPORT_REACHED"),
    tr("REPORT_STAGE_WAVE",
     {stage:o.stage,wave:Math.min(10,o.wave)}),
    logCause(o)],
   ["assets/icons/p_speed.svg",tr("REPORT_TIME"),
    fmtT(o.timeSeconds),
    bossDur?"Boss: "+bossDur:""],
   ["assets/icons/p_dmg.svg",tr("REPORT_KILLS"),fmtN(o.kills),""],
   ["assets/icons/p_xp.svg",tr("REPORT_LEVEL"),fmtN(o.level),
    tr("REPORT_CARDS_PICKED",{n:fmtN(G.picksDone||0)})],
   ["assets/icons/p_gold.svg",tr("REPORT_GOLD_GOT"),
    "+"+fmtBig(o.coinsEarned),
    tr("REPORT_GOLD_GOT_VALUE",
     {picked:fmtBig(o.goldRun||0),
      ground:fmtBig(o.goldGroundCredited||0),
      bonus:fmtBig(o.goldBonus||0)})],
   ["assets/icons/p_gem.svg",tr("REPORT_GEMS_GOT"),
    "+"+fmtBig(G.gemsEarned||0),
    tr("REPORT_TOTAL_VALUE",{n:fmtBig(save.gems||0)})],
   ["assets/icons/p_shard.svg",trSource("Mảnh Vỡ Tinh Thể"),
    "+"+fmtBig(G.shardsEarned||0),
    tr("REPORT_TOTAL_VALUE",{n:fmtBig(save.shards||0)})],
   ["assets/icons/p_towerhp.svg",tr("REPORT_CASTLE_HP_LEFT"),
    fmtN(Math.max(0,o.castleHp))+" / "+fmtN(o.castleMaxHp),""],
  ];
  tiles.forEach(([icon,label,value,sub])=>{
   const tile=mk("div","herotile");
   tile.appendChild(iconImg(icon));
   const main=mk("div");
   main.appendChild(mk("div","hl",label));
   main.appendChild(mk("div","hv",value));
   if(sub)main.appendChild(mk("div","hs",sub));
   tile.appendChild(main);hero.appendChild(tile);
  });
 }
 /* ----- mặc định: chỉ top 5 nguồn sát thương, có icon + thanh
    vật lý xanh dương / phép cam; thống kê dài nằm trong
    #sumDetail ẩn, bấm nút mới hiện ----- */
 box.innerHTML="";
 box.appendChild(mk("div","topdmgtitle",tr("REPORT_TOP_DAMAGE")));
 if(!r.damage.length)
  box.appendChild(mk("div","logempty",tr("REPORT_NO_DAMAGE")));
 const maxTotal=Math.max(1,...r.damage.map(d=>d.total));
 const dmgRow=(d,i,parent)=>{
  const item=mk("div","logdmg"),top=mk("div","top");
  const srcEl=mk("span","src");
  srcEl.appendChild(iconImg(reportSourceIcon(d.source)));
  const nameEl=mk("span",d.type==="Vật lý"?"dmg-phys":
   d.type&&d.type.indexOf("50%")===0?"dmg-mixed":"dmg-magic",
   (i+1)+". "+displaySourceName(d.source,d.level));
  srcEl.appendChild(nameEl);top.appendChild(srcEl);
  const numEl=mk("span","num");
  const phys=d.physical||0,mag=d.magic||0;
  if(phys>0&&mag>0){
   numEl.append(mk("span","dmg-phys",fmtBig(phys)),document.createTextNode(" + "),mk("span","dmg-magic",fmtBig(mag)));
  }else if(mag>0){
   numEl.append(mk("span","dmg-magic",fmtBig(mag)));
  }else{
   numEl.append(mk("span","dmg-phys",fmtBig(phys)));
  }
  numEl.append(document.createTextNode(" · "+fmtBig(d.avgDps)+"/s · "+
   fmtN(d.pct)+"%"+(d.kills?" · 💀"+fmtN(d.kills):"")));
  top.appendChild(numEl);
  const bar=mk("div","logbar");
  const w=Math.max(2,d.total/maxTotal*100);
  const pw=d.total?(d.physical||0)/d.total*w:0;
  const pf=mk("i","phys"),mf=mk("i","magic");
  pf.style.width=pw+"%";mf.style.width=(w-pw)+"%";
  bar.append(pf,mf);item.append(top,bar);parent.appendChild(item);
 };
 r.damage.slice(0,5).forEach((d,i)=>dmgRow(d,i,box));
 const detail=mk("div","hidden");detail.id="sumDetail";
 box.appendChild(detail);
 if(typeof stageMissionsSummaryHTML==="function"){
  const mHtml=stageMissionsSummaryHTML();
  if(mHtml){
   const mWrap=document.createElement("div");
   mWrap.innerHTML=mHtml;
   box.appendChild(mWrap);
  }
 }
 const section=title=>{const s=mk("section","logsec");
  s.appendChild(mk("h4",null,title));detail.appendChild(s);return s};
 const rows=(parent,list,empty)=>{
  if(!list.length){parent.appendChild(mk("div","logempty",empty));return}
  list.forEach(x=>{const row=mk("div","logrow");
   row.appendChild(mk("span","lv",x[0]));
   row.appendChild(mk("span","rv",x[1]));parent.appendChild(row)});
 };
 rows(section(tr("REPORT_SUMMARY")),r.summary,
  tr("REPORT_NO_DATA"));
 const dmgSec=section(tr("REPORT_DAMAGE_BY_SOURCE"));
 if(!r.damage.length)
  dmgSec.appendChild(mk("div","logempty",tr("REPORT_NO_DAMAGE")));
 r.damage.forEach((d,i)=>dmgRow(d,i,dmgSec));
 rows(section(tr("REPORT_DAMAGE_TAKEN")),r.taken,
  tr("REPORT_NO_DAMAGE_TAKEN"));
 rows(section(tr("REPORT_ECONOMY")),r.economy,
  tr("REPORT_NO_ECONOMY"));
 rows(section(tr("REPORT_SKILLS_CAST")),r.skills,
  tr("REPORT_NO_SKILLS"));
 const tlSec=section(tr("REPORT_TIMELINE"));
 if(!r.timeline.length)
  tlSec.appendChild(mk("div","logempty",tr("REPORT_NO_EVENTS")));
 else{
  const list=mk("div","loglist");
  r.timeline.forEach(e=>{
   const item=mk("div","logitem");
   item.appendChild(mk("span","lt",fmtT(e.t)));
   item.appendChild(mk("span","lw","Wave "+Math.min(10,e.wave||1)));
   item.appendChild(mk("span","ld",e.label+(e.detail?": "+e.detail:"")));
   list.appendChild(item);
  });
  tlSec.appendChild(list);
 }
 /* nút ẩn/hiện thống kê chi tiết, mặc định ẩn mỗi lần mở báo cáo */
 const toggle=$("btnLogToggle");
 if(toggle){
  toggle.textContent=tr("SUMMARY_DETAIL_SHOW");
  toggle.setAttribute("aria-expanded","false");
  toggle.onclick=()=>{
   const show=detail.classList.contains("hidden");
   detail.classList.toggle("hidden",!show);
   toggle.textContent=show?tr("SUMMARY_DETAIL_HIDE")
    :tr("SUMMARY_DETAIL_SHOW");
   toggle.setAttribute("aria-expanded",show?"true":"false");
   sfx("click");
  };
 }
}
/* ----- XUẤT BÁO CÁO JSON CHUẨN CHO AGENT ĐỌC -----
   Một file JSON duy nhất, xuất được ở màn tổng kết và trong
   Cài đặt (kể cả khi đang ở menu, chưa vào trận):
   - schema/schemaVersion + glossary: agent tự hiểu mã kết quả,
     loại sát thương, loại sự kiện mà không cần đoán.
   - currentRun: trận đang chơi / vừa kết thúc, null nếu xuất
     từ menu khi không có trận nào đang mở.
   - runHistory: toàn bộ log trận đã lưu (cũ -> mới), kể cả log
     của bản cũ được chuẩn hoá về cùng một cấu trúc.
   - historySummary + playerProgress: số tổng và tiến trình
     vĩnh viễn tại thời điểm xuất.
   Mọi giá trị đều qua jsonSafeValue (BigInt/NaN/Infinity/vòng
   lặp -> giá trị JSON hợp lệ) và chuỗi xuất ra được JSON.parse
   kiểm chứng lại trước khi tải xuống. */
const REPORT_SCHEMA="thap-thap-thap.battle-report";
const REPORT_SCHEMA_VERSION=2;
const REPORT_EVENT_LABELS_VI=Object.assign({},LOG_EVENT_LABELS,{
 kill:"Giết quái",pickup_missed:"Bỏ sót đồ rơi",
 chest_defer:"Ẩn rương chọn sau",elite_spawn:"Quái tinh anh xuất hiện",
 portal:"Cổng dịch chuyển mở",encircle:"Bầy tinh anh vòng vây",
 giant_spawn:"Quái khổng lồ xuất hiện",giant_chest:"Rương quái khổng lồ",
 boss_lock:"Boss khóa tháp",boss_stomp:"Boss dậm diện rộng",
 boss_spawn:"Boss xuất hiện",tower_transform:"Tháp biến hình",
 trap_place:"Đặt bẫy",trap_upgrade:"Nâng cấp bẫy",
 trap_replace:"Thay bẫy"});
function reportEventLabelVi(type){
 if(REPORT_EVENT_LABELS_VI[type])return REPORT_EVENT_LABELS_VI[type];
 if(typeof type==="string"&&type.indexOf("trap_")===0)return "Bẫy";
 return type||"Sự kiện";
}
function jsonSafeValue(value,seen){
 if(value===null)return null;
 const kind=typeof value;
 if(kind==="string"||kind==="boolean")return value;
 if(kind==="number")return Number.isFinite(value)?value:null;
 if(kind==="bigint"){
  const max=BigInt(Number.MAX_SAFE_INTEGER);
  return value<=max&&value>=-max?Number(value):value.toString();
 }
 if(kind!=="object")return null; /* undefined/function/symbol */
 if(value instanceof Date)
  return Number.isNaN(value.getTime())?null:value.toISOString();
 seen=seen||new WeakSet();
 if(seen.has(value))return null; /* vòng lặp tham chiếu */
 seen.add(value);
 let out;
 if(Array.isArray(value))
  out=value.map(v=>jsonSafeValue(v,seen));
 else{
  out={};
  Object.keys(value).forEach(k=>{out[k]=jsonSafeValue(value[k],seen)});
 }
 seen.delete(value);
 return out;
}
const jsonNum=(v,fallback)=>{
 const n=Number(v);
 return Number.isFinite(n)?n:(fallback===undefined?null:fallback)};
const jsonInt=(v,fallback)=>{
 const n=jsonNum(v,null);
 return n===null?(fallback===undefined?null:fallback):Math.ceil(n)};
const jsonRound2=v=>{
 const n=jsonNum(v,null);
 return n===null?null:Math.round(n*100)/100};
function reportResultInfo(raw,isCurrentRun){
 const label=typeof raw==="string"&&raw?raw:null;
 let code="unknown";
 if(label==="thắng boss")code="victory";
 else if(label==="lâu đài sụp đổ"||label==="tháp sụp đổ")code="defeat";
 else if(label==="thoát giữa trận")code="abandoned";
 else if(!label&&isCurrentRun)code="in_progress";
 return{code,labelVi:label||
  (code==="in_progress"?"Đang chơi":"Chưa rõ")};
}
function reportDamageTypeInfo(raw,physical,magic){
 let code=null;
 if(raw==="Vật lý"||raw==="physical")code="physical";
 else if(raw==="Phép"||raw==="magic")code="magic";
 else if(raw==="mixed"||(typeof raw==="string"&&raw.indexOf("50%")===0))
  code="mixed";
 else if(physical>0&&magic>0)code="mixed";
 else if(physical>0)code="physical";
 else if(magic>0)code="magic";
 const labels={physical:"Vật lý",magic:"Phép",
  mixed:"50% Vật lý · 50% Phép"};
 return{code:code||"unknown",
  labelVi:labels[code]||(typeof raw==="string"?raw:"Chưa rõ")};
}
function normalizeRunForJson(raw,options){
 raw=raw&&typeof raw==="object"?raw:{};
 options=options||{};
 const duration=Math.max(0,jsonInt(raw.timeSeconds,0));
 const waveRaw=jsonInt(raw.wave,null);
 const damageRows=Array.isArray(raw.dpsBySource)?raw.dpsBySource:[];
 return{
  isCurrentRun:!!options.isCurrentRun,
  historyIndex:options.historyIndex==null?null:options.historyIndex,
  gameVersion:typeof raw.gameVersion==="string"?raw.gameVersion:null,
  result:reportResultInfo(raw.result,options.isCurrentRun),
  timing:{
   startedAt:typeof raw.startedAt==="string"?raw.startedAt:null,
   recordedAt:typeof raw.exportedAt==="string"?raw.exportedAt:null,
   durationSeconds:duration,
   levelUpTimesSeconds:Array.isArray(raw.levelTimes)
    ?raw.levelTimes.map(t=>jsonInt(t,0)):[],
   bossDurationSeconds:jsonInt(raw.bossDurationSeconds,null)},
  progress:{
   stage:jsonInt(raw.stage,null),
   worldStageId:typeof raw.worldStageId==="string"?raw.worldStageId:null,
   waveRaw:waveRaw,
   waveDisplay:waveRaw===null?null:Math.min(10,Math.max(1,waveRaw)),
   towerLevel:jsonInt(raw.level,null),
   cardsPicked:jsonInt(raw.picksDone,null),
   bossKills:jsonInt(raw.bossKills,null),
   mapChestsOpened:jsonInt(raw.mapChestsOpened,null),
   mapChestsMissed:jsonInt(raw.mapChestsMissed,null)},
  castle:{
   hp:jsonInt(raw.castleHp,null),maxHp:jsonInt(raw.castleMaxHp,null),
   shield:jsonInt(raw.castleShield,null),
   shieldMax:jsonInt(raw.castleShieldMax,null),
   armor:jsonInt(raw.castleArmor,null),
   armorMax:jsonInt(raw.castleMaxArmor,null),
   armorFlatBonus:jsonInt(raw.castleArmorFlatBonus,null),
   armorPercent:jsonInt(raw.armorPercent,null),
   regenPerSecond:jsonInt(raw.regenPerSecond,null),
   mouseDamage:jsonInt(raw.mouseDamage,null),
   mouseRadius:jsonInt(raw.mouseRadius,null)},
  combat:{
   kills:jsonInt(raw.kills,0),
   damageBySource:damageRows.map((r,i)=>{
    r=r&&typeof r==="object"?r:{};
    const physical=jsonInt(r.physical,0),magic=jsonInt(r.magic,0);
    const total=jsonInt(r.total,physical+magic);
    return{rank:i+1,
     source:typeof r.source==="string"?r.source:"Khác",
     level:jsonInt(r.level,null),
     damageType:reportDamageTypeInfo(r.type,physical,magic),
     physicalDamage:physical,magicDamage:magic,totalDamage:total,
     averageDps:duration>0?jsonRound2(total/duration):0,
     recentDps10s:jsonInt(r.dps10s,null),
     sharePercent:jsonRound2(r.percent),
     kills:jsonInt(r.kills,0)}}),
   damageTaken:{
    castle:jsonInt(raw.damageTaken&&raw.damageTaken.castle,0),
    shieldAbsorbed:jsonInt(
     raw.damageTaken&&raw.damageTaken.shieldAbsorbed,0),
    subTowers:jsonInt(raw.damageTaken&&raw.damageTaken.subTower,0),
    minions:jsonInt(raw.damageTaken&&raw.damageTaken.minion,0)}},
  economy:{
   goldDropped:jsonInt(raw.economy&&raw.economy.goldDropped,0),
   goldCollected:jsonInt(raw.economy&&raw.economy.goldCollected,0),
   goldMissed:jsonInt(raw.economy&&raw.economy.goldMissed,0),
   goldOnGround:jsonInt(raw.economy&&raw.economy.onGroundGold,0),
   xpDropped:jsonInt(raw.economy&&raw.economy.xpDropped,0),
   xpCollected:jsonInt(raw.economy&&raw.economy.xpCollected,0),
   xpMissed:jsonInt(raw.economy&&raw.economy.xpMissed,0),
   xpOnGround:jsonInt(raw.economy&&raw.economy.onGroundXp,0)},
  rewards:{
   goldCollectedInRun:jsonInt(raw.goldRun,0),
   goldBonus:jsonInt(raw.goldBonus,0),
   goldTotal:jsonInt(raw.coinsEarned,0),
   gems:jsonInt(raw.gemsEarned,null),
   crystalShards:jsonInt(raw.shardsEarned,null)},
  build:{
   castleBowLevel:jsonInt(raw.castleBowLevel,null),
   towerSlots:jsonInt(raw.slots,null),
   minionCap:jsonInt(raw.minionCap,null),
   towers:Array.isArray(raw.towers)?jsonSafeValue(raw.towers):[],
   minions:Array.isArray(raw.minions)?jsonSafeValue(raw.minions):[],
   traps:Array.isArray(raw.traps)?jsonSafeValue(raw.traps):[]},
  permanentSummary:raw.permSummary||null,
  skillsCast:Object.keys(raw.skillsCast||{})
   .map(name=>({name:name,count:jsonInt(raw.skillsCast[name],0)}))
   .sort((a,b)=>b.count-a.count),
  waves:Array.isArray(raw.waves)?jsonSafeValue(raw.waves):[],
  cardsPickedDetail:Array.isArray(raw.cards)?jsonSafeValue(raw.cards):[],
  chestsSummary:compactChestSummary(raw.chests),
  buildsDetail:Array.isArray(raw.builds)?jsonSafeValue(raw.builds):[],
  minionEvents:Array.isArray(raw.minionEvents)
   ?jsonSafeValue(raw.minionEvents):[],
  deaths:Array.isArray(raw.deaths)?jsonSafeValue(raw.deaths):[],
  perfSpikes:Array.isArray(raw.perfSpikes)?jsonSafeValue(raw.perfSpikes):[],
  events:(Array.isArray(raw.events)?raw.events:[])
   .filter(e=>e&&!LOG_NOISE_TYPES.has(e.type))
   .slice(-200)
   .map(e=>({t:jsonInt(e.t,null),w:jsonInt(e.wave,null),
    type:typeof e.type==="string"?e.type:"unknown",
    detail:typeof e.detail==="string"?e.detail:""})),
 };
}

function playerStatisticsForJson(){
 const stats=typeof playerStats==="function"?playerStats():{};
 const earned=stats.resourcesEarned||{};
 const achievements=typeof playerAchievementRows==="function"
  ?playerAchievementRows():[];
 return{
  trackingSince:typeof stats.trackingSince==="string"
   ?stats.trackingSince:null,
  seededFromRunLogs:jsonInt(stats.seededFromRunLogs,0),
  historyIsLowerBound:!!stats.historyIsLowerBound,
  playTime:{totalSeconds:Math.floor(jsonNum(stats.playSeconds,0)),
   totalMinutes:jsonRound2(jsonNum(stats.playSeconds,0)/60),
   totalHours:jsonRound2(jsonNum(stats.playSeconds,0)/3600),
   formattedVi:typeof formatPlayDuration==="function"
    ?formatPlayDuration(stats.playSeconds||0):null},
  runs:{started:jsonInt(stats.runsStarted,0),
   finished:jsonInt(stats.runsFinished,0),
   victories:jsonInt(stats.victories,0),
   defeats:jsonInt(stats.defeats,0),
   abandoned:jsonInt(stats.abandoned,0),
   unknownOutcomes:jsonInt(stats.unknownOutcomes,0),
   legacyRunsPlayed:jsonInt(save&&save.runs,0)},
  records:{recordWave:jsonInt(save&&save.recordWave,0),
   recordStage:jsonInt(save&&save.recordStage,0)},
  combat:{totalKills:jsonInt(stats.kills,0),
   totalBossKills:jsonInt(stats.bossKills,0)},
  rewards:{totalChestsOpened:jsonInt(stats.chestsOpened,0),
   totalCardsPicked:jsonInt(stats.cardsPicked,0),
   totalMapChestsOpened:jsonInt(stats.mapChestsOpened,0)},
  resourcesEarned:{gold:jsonInt(earned.gold,0),
   gems:jsonInt(earned.gems,0),
   crystalShards:jsonInt(earned.shards,0)},
  resourcesHeld:{gold:jsonInt(save&&save.coins,0),
   gems:jsonInt(save&&save.gems,0),
   crystalShards:jsonInt(save&&save.shards,0)},
  achievements:{
   unlockedCount:achievements.filter(a=>a.unlocked).length,
   totalCount:achievements.length}};
}
function buildBalanceReportJson(source){
 const history=loadRunLogs().map((entry,i)=>
  normalizeRunForJson(entry,{historyIndex:i}));
 const hasCurrent=typeof G!=="undefined"&&!!G;
 const currentRun=hasCurrent
  ?normalizeRunForJson(compactRunLogEntry(balanceLogObject()),{isCurrentRun:true}):null;
 if(currentRun)currentRun.alreadyInRunHistory=!!G.logged;
 const countBy=code=>history.filter(r=>r.result.code===code).length;
 const sumHistory=pick=>history.reduce(
  (a,r)=>a+(Number(pick(r))||0),0);
 const playerStatistics=playerStatisticsForJson();
 const doc={
  schema:REPORT_SCHEMA,
  schemaVersion:REPORT_SCHEMA_VERSION,
  game:{name:"Tháp Tháp Tháp",
   version:typeof GAME_VERSION!=="undefined"?GAME_VERSION:null},
  exportedAt:new Date().toISOString(),
  exportSource:source==="settings"||source==="summary"
   ?source:"unknown",
  language:getLocale(),
  runtimeErrors:RUNTIME_ERRORS.map(e=>({
   kind:e.kind,msg:e.msg,src:e.src,line:e.line,col:e.col,count:e.count,at:e.at})),
  historySummary:{
   runCount:history.length,
   victoryCount:countBy("victory"),
   defeatCount:countBy("defeat"),
   abandonedCount:countBy("abandoned"),
   bestStage:history.reduce(
    (a,r)=>Math.max(a,r.progress.stage||0),0),
   totalKills:sumHistory(r=>r.combat.kills),
   totalGoldEarned:sumHistory(r=>r.rewards.goldTotal),
   totalGemsEarned:sumHistory(r=>r.rewards.gems),
   totalCrystalShardsEarned:sumHistory(
    r=>r.rewards.crystalShards),
   totalDurationSeconds:sumHistory(r=>r.timing.durationSeconds),
   totalCardsPicked:sumHistory(r=>r.progress.cardsPicked),
   totalChestsOpened:history.reduce(
    (a,r)=>a+((r.chestsSummary&&r.chestsSummary.total)||0),0),
   totalBossKills:sumHistory(r=>r.progress.bossKills),
   averageDurationSeconds:history.length
    ?jsonRound2(sumHistory(r=>r.timing.durationSeconds)
      /history.length):0,
   averageKills:history.length
    ?jsonRound2(sumHistory(r=>r.combat.kills)/history.length):0},
  currentRun:currentRun,
  runHistory:history,
  playerStatistics:playerStatistics,
  playerProgress:{
   coins:jsonInt(save&&save.coins,0),
   gems:jsonInt(save&&save.gems,0),
   crystalShards:jsonInt(save&&save.shards,0),
   recordWave:jsonInt(save&&save.recordWave,0),
   recordStage:jsonInt(save&&save.recordStage,0),
   runsPlayed:jsonInt(save&&save.stats&&save.stats.runsFinished,
    jsonInt(save&&save.runs,0)),
   legacyRunsPlayed:jsonInt(save&&save.runs,0),
   tier:jsonInt(save&&save.tier,null),
   maxTier:jsonInt(save&&save.maxTier,null),
   settings:jsonSafeValue((save&&save.settings)||{}),
   permanentUpgrades:{
    workshop:jsonSafeValue((save&&save.workshop)||{}),
    skilltree:jsonSafeValue((save&&save.skilltree)||{}),
    labsDone:jsonSafeValue(
     (save&&save.labs&&save.labs.done)||{}),
    cardsOwned:jsonSafeValue(
     (save&&save.cards&&save.cards.owned)||{}),
    cardsEquipped:jsonSafeValue(
     (save&&save.cards&&save.cards.equipped)||[]),
    ultimateWeapons:jsonSafeValue((save&&save.uw)||{}),
    relics:jsonSafeValue((save&&save.relics)||{}),
    equippedRelics:jsonSafeValue((save&&save.equippedRelics)||[]),
    thanThongEquipped:jsonSafeValue((save&&save.thanThongEquipped)||[]),
    stageMissions:jsonSafeValue((save&&save.stageMissions)||{})}},
 };
 return jsonSafeValue(doc);
}
function balanceReportJsonText(source){
 let doc;
 try{doc=buildBalanceReportJson(source)}
 catch(e){
  /* không bao giờ xuất file hỏng: lỗi dựng báo cáo thì xuất
     khung JSON tối thiểu ghi rõ lỗi để agent còn đọc được */
  doc={schema:REPORT_SCHEMA,schemaVersion:REPORT_SCHEMA_VERSION,
   game:{name:"Tháp Tháp Tháp",
    version:typeof GAME_VERSION!=="undefined"?GAME_VERSION:null},
   exportedAt:new Date().toISOString(),
   exportSource:source==="settings"||source==="summary"
    ?source:"unknown",
   error:String((e&&e.message)||e),
   currentRun:null,runHistory:[]};
 }
 const text=JSON.stringify(doc,null,1)+"\n";
 JSON.parse(text); /* kiểm chứng hợp lệ trước khi tải xuống */
 return text;
}
function downloadReportFile(name,text,type){
 const blob=new Blob([text],{type:type});
 const url=URL.createObjectURL(blob);
 const a=document.createElement("a");
 a.href=url;a.download=name;document.body.appendChild(a);a.click();a.remove();
 setTimeout(()=>URL.revokeObjectURL(url),1000);
}
function exportBalanceLog(source){
 const stamp=new Date().toISOString().replace(/[:.]/g,"-");
 const text=balanceReportJsonText(source);
 downloadReportFile("thap-thap-thap-bao-cao-"+stamp+".json",
  text,"application/json;charset=utf-8");
 return text;
}

/* ==================== 1-CLICK UPLOAD LOG NGƯỜI CHƠI (MỤC #5) ====================
   Sau khi deploy tools/player_log_apps_script.gs thành Web App (Anyone),
   dán URL Web App vào PLAYER_LOG_UPLOAD_URL bên dưới là nút 1-click hoạt động ngay. */
const PLAYER_LOG_UPLOAD_URL="https://script.google.com/macros/s/AKfycbxOp9M-b14DQGN0uCd_9w9YMVob84WWNf3HfGOLdlksM3wwkEbyBIp_DpojcG1hAU98/exec";
const PLAYER_LOG_PUBLIC_KEY="TTT_PLAYER_LOG_2026_PUBLIC";
const AUTO_LOG_COOLDOWN_MS=180000; /* 3 phút giữa 2 lần gửi tự động sau trận */
const MANUAL_LOG_COOLDOWN_MS=30000; /* 30 giây cho nút bấm thủ công */
const MAX_UPLOAD_BYTES=120000; /* Trần mỗi file gửi lên Drive: 120 KB */
const LAST_UPLOAD_STATE_KEY="ttt_last_log_upload_v1";
let lastLogUploadAt=0;

const DEVICE_LOG_ID_KEY="ttt_device_log_id_v1";
function getDeviceLogId(){
 try{
  let id=localStorage.getItem(DEVICE_LOG_ID_KEY);
  if(id&&/^TTT-DEV-[A-Z0-9]{6,10}$/.test(id))return id;
  const chars="ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let code="";
  for(let i=0;i<6;i++)code+=chars[Math.floor(Math.random()*chars.length)];
  id="TTT-DEV-"+code;
  localStorage.setItem(DEVICE_LOG_ID_KEY,id);
  return id;
 }catch(_){
  return "TTT-DEV-"+Math.floor(100000+Math.random()*900000);
 }
}
function makeShortLogId(){return getDeviceLogId();}
function readLastUploadState(){
 try{
  const raw=localStorage.getItem(LAST_UPLOAD_STATE_KEY);
  const o=raw?JSON.parse(raw):null;
  return (o&&typeof o==="object")?o:{at:0,sig:""};
 }catch(_){return {at:0,sig:""};}
}
function writeLastUploadState(at,sig){
 try{localStorage.setItem(LAST_UPLOAD_STATE_KEY,JSON.stringify({at:at||Date.now(),sig:sig||""}))}catch(_){}
}
function computeLogContentSig(doc,logId){
 const hist=Array.isArray(doc&&doc.runHistory)?doc.runHistory:[];
 const last=hist[hist.length-1]||null;
 const cur=doc&&doc.currentRun;
 const runs=Number((doc&&doc.playerProgress&&doc.playerProgress.runs)||hist.length||0);
 return [
  logId,
  runs,
  hist.length,
  (last&&last.startedAt)||(cur&&cur.startedAt)||"",
  (last&&last.result)||(cur&&cur.result)||"",
  Math.round(Number((last&&last.timeSeconds)||(cur&&cur.timeSeconds)||0)),
  Math.round(Number((last&&last.coinsEarned)||(cur&&cur.coinsEarned)||0))
 ].join("|");
}

async function uploadBalanceLogOneClick(source,btnEl){
 const isAuto=String(source||"").indexOf("auto_")===0;
 const now=Date.now();
 const prev=readLastUploadState();
 const lastAt=Math.max(lastLogUploadAt,Number(prev.at)||0);
 const cdMs=isAuto?AUTO_LOG_COOLDOWN_MS:MANUAL_LOG_COOLDOWN_MS;
 if(now-lastAt<cdMs){
  const wait=Math.ceil((cdMs-(now-lastAt))/1000);
  if(btnEl){
   const old=btnEl.dataset.origLabel||btnEl.textContent;
   btnEl.dataset.origLabel=old;
   btnEl.textContent="⏳ Chờ "+wait+"s";
   setTimeout(()=>{if(btnEl)btnEl.textContent=old},1800);
  }
  return {ok:false,reason:"cooldown"};
 }
 const endpoint=(typeof window!=="undefined"&&window.TTT_LOG_UPLOAD_URL)||PLAYER_LOG_UPLOAD_URL;
 if(!endpoint){
  if(btnEl){
   const old=btnEl.dataset.origLabel||btnEl.textContent;
   btnEl.dataset.origLabel=old;
   btnEl.textContent="⚠ Chưa gắn URL (đã tải .json)";
   setTimeout(()=>{if(btnEl)btnEl.textContent=old},2600);
  }
  if(!isAuto)exportBalanceLog(source);
  return {ok:false,reason:"no_endpoint"};
 }
 const logId=makeShortLogId();
 const origLabel=(btnEl&&(btnEl.dataset.origLabel||btnEl.textContent))||"Gửi báo cáo";
 if(btnEl){btnEl.dataset.origLabel=origLabel;btnEl.disabled=true;btnEl.textContent="⏳ Đang gửi..."}
 try{
  const doc=buildBalanceReportJson(source);
  if(Array.isArray(doc.runHistory)&&doc.runHistory.length>5){
   doc.runHistory=doc.runHistory.slice(-5);
  }
  const contentSig=computeLogContentSig(doc,logId);
  if(isAuto&&contentSig&&contentSig===prev.sig){
   return {ok:false,reason:"duplicate"};
  }
  const cur=doc.currentRun||(doc.runHistory&&doc.runHistory[doc.runHistory.length-1])||null;
  const payload={
   key:PLAYER_LOG_PUBLIC_KEY,
   logId,
   contentSig,
   upsert:true,
   maxFilesPerDevice:1,
   meta:{
    version:typeof GAME_VERSION!=="undefined"?GAME_VERSION:"",
    stage:(G&&G.worldStageId)||(cur&&cur.progress&&cur.progress.worldStageId)||(cur&&cur.stage)||"",
    result:(G&&G.victory?"Thắng":G&&G.over?"Thua":source)||"",
    timeSec:Math.round((G&&G.time)||0),
    wave:(G&&G.wave)||0,
    coins:Math.round((G&&G.coinsEarned)||0),
    gems:Math.round((G&&G.gemsEarned)||0),
    shards:Number((G&&G.shardsEarned)||0),
    device:(typeof isMobileLayout==="function"&&isMobileLayout()?"Mobile":"PC")+" · "+(typeof navigator!=="undefined"?(navigator.platform||""):"")
   },
   report:doc
  };
  let body=JSON.stringify(payload);
  if(body.length>MAX_UPLOAD_BYTES){
   payload.report={currentRun:doc.currentRun,runHistory:(doc.runHistory||[]).slice(-2),playerProgress:doc.playerProgress,trimmed:true};
   body=JSON.stringify(payload);
  }
  /* text/plain + no-cors tránh lỗi CORS preflight với Google Apps Script Web App */
  await fetch(endpoint,{
   method:"POST",
   mode:"no-cors",
   headers:{"Content-Type":"text/plain;charset=utf-8"},
   body
  });
  lastLogUploadAt=Date.now();
  writeLastUploadState(lastLogUploadAt,contentSig);
  if(btnEl){
   btnEl.textContent="✅ Đã gửi yêu cầu ("+logId+")";
   setTimeout(()=>{if(btnEl){btnEl.disabled=false;btnEl.textContent=origLabel}},4000);
  }
  return {ok:true,logId};
 }catch(err){
  if(btnEl){
   btnEl.textContent="❌ Lỗi gửi (thử tải .json)";
   setTimeout(()=>{if(btnEl){btnEl.disabled=false;btnEl.textContent=origLabel}},3000);
  }
  return {ok:false,error:String(err)};
 }
}

/* TỰ ĐỘNG GỬI LOG TỐI ƯU (v0.3.3 — BỎ SPAM 10 PHÚT):
   - Chỉ kích hoạt khi có trận mới vừa kết thúc (appendRunLog).
   - Khử trùng bền vững qua localStorage (deviceId + contentSig).
   - Tối đa 1 lần mỗi 3 phút (180s), tối đa 120KB/file, ghi đè đúng 1 file/thiết bị trên Drive. */
function scheduleAutoLogUploadOnRunEnd(entry,histLen){
 try{
  if(typeof location!=="undefined"&&(location.hostname==="localhost"||location.hostname==="127.0.0.1"))return;
  if(!entry||(histLen||0)<1)return;
  setTimeout(()=>{uploadBalanceLogOneClick("auto_run_end",null).catch(()=>{})},1200);
 }catch(_){}
}
