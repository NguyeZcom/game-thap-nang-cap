/* ============================================================
   data/stage-missions.js: Hệ thống Nhiệm Vụ Phụ từng màn (Mục #11)
   Đầy đủ 10 loại thử thách, thưởng bù kinh tế cân bằng theo màn,
   theo dõi & kiểm chứng trực tiếp qua log trận (balance-log.js).
   ============================================================ */
"use strict";

const COMMON_TOWER_IDS=new Set(["archer","cannon","wind"]);
const RARE_TOWER_IDS=new Set(["frost","venom","flame","tesla","spear","barracks"]);

/* Phân bổ 30 nhiệm vụ phụ cho 9 màn (mỗi màn 3-4 nhiệm vụ, phủ đủ 10 loại):
   Thưởng được cân bằng theo mức thu nhập từng màn để bù kinh tế, giảm cày lặp
   nhưng chỉ nhận 1 lần/nhiệm vụ để không phá vỡ cân bằng tài nguyên. */
const STAGE_MISSIONS={
 "1-1":[
  {id:"m11_common",type:"only_common_towers",title:"Thuần Cổ Điển",desc:"Thắng 1-1 chỉ dùng Tháp Thường (Cung, Pháo, Gió)",reward:{coins:2500,gems:150,shards:0.5}},
  {id:"m11_nolost",type:"no_tower_lost",title:"Vững Như Bàn Thạch",desc:"Thắng 1-1 không để vỡ bất kỳ Tháp nào",reward:{coins:2000,gems:120,shards:0.5}},
  {id:"m11_fast",type:"boss_kill_fast",param:40,title:"Trảm Hộ Vệ Thần Tốc",desc:"Hạ Boss 1-1 trong vòng 40 giây kể từ lúc Boss xuất hiện",reward:{coins:3000,gems:180,shards:1}}
 ],
 "1-2":[
  {id:"m12_nomn",type:"no_minions",title:"Pháo Đài Độc Lập",desc:"Thắng 1-2 chỉ dùng Tháp, không triệu hồi Tướng",reward:{coins:4800,gems:280,shards:1}},
  {id:"m12_nohp",type:"castle_no_hp_loss",title:"Thành Bất Khả Xâm Phạm",desc:"Thắng 1-2 mà Lâu Đài không mất máu",reward:{coins:5800,gems:340,shards:1}},
  {id:"m12_nolv10",type:"no_tower_lv10",title:"Sức Mạnh Khiêm Nhường",desc:"Thắng 1-2 không có Tháp nào lên Lv10",reward:{coins:5200,gems:300,shards:1}},
  {id:"m12_fast",type:"boss_kill_fast",param:45,title:"Phá Giáp Chiến Tướng",desc:"Hạ Boss 1-2 trong vòng 45 giây",reward:{coins:6500,gems:380,shards:1.5}}
 ],
 "1-3":[
  {id:"m13_rare",type:"only_rare_towers",title:"Tinh Hoa Hiếm Có",desc:"Thắng 1-3 chỉ dùng Tháp Hiếm (Băng, Độc, Lửa, Sét, Thương, Doanh Trại)",reward:{coins:11000,gems:620,shards:1.5}},
  {id:"m13_3t10",type:"three_towers_lv10",param:3,title:"Tam Trụ Đỉnh Phong",desc:"Thắng 1-3 với ít nhất 3 Tháp đạt Lv10",reward:{coins:12500,gems:700,shards:1.5}},
  {id:"m13_1t2m",type:"max_1t_2m",title:"Đội Hình Tinh Gọn",desc:"Thắng 1-3 chỉ xây tối đa 1 Tháp và 2 Tướng",reward:{coins:14500,gems:820,shards:2}},
  {id:"m13_fast",type:"boss_kill_fast",param:55,title:"Dập Tắt Quỷ Vương",desc:"Hạ Boss 1-3 trong vòng 55 giây",reward:{coins:13500,gems:760,shards:2}}
 ],
 "2-1":[
  {id:"m21_common",type:"only_common_towers",title:"Bản Lĩnh Sa Mạc",desc:"Thắng 2-1 chỉ dùng Tháp Thường",reward:{coins:26000,gems:1350,shards:2}},
  {id:"m21_nolost",type:"no_tower_lost",title:"Chống Chọi Bão Cát",desc:"Thắng 2-1 không để vỡ bất kỳ Tháp nào",reward:{coins:23000,gems:1200,shards:2}},
  {id:"m21_mn10",type:"minions_lv10",param:4,title:"Tứ Đại Tướng Quân",desc:"Thắng 2-1 với ít nhất 4 Tướng đạt Lv10",reward:{coins:30000,gems:1550,shards:2.5}},
  {id:"m21_fast",type:"boss_kill_fast",param:50,title:"Diệt Độc Cạp Thần Tốc",desc:"Hạ Boss 2-1 trong vòng 50 giây",reward:{coins:28500,gems:1450,shards:2.5}}
 ],
 "2-2":[
  {id:"m22_rare",type:"only_rare_towers",title:"Ngọn Lửa Hoang Mạc",desc:"Thắng 2-2 chỉ dùng Tháp Hiếm",reward:{coins:46000,gems:2200,shards:2.5}},
  {id:"m22_nomn",type:"no_minions",title:"Tháp Trấn Bão Cát",desc:"Thắng 2-2 chỉ dùng Tháp, không dùng Tướng",reward:{coins:43000,gems:2050,shards:2.5}},
  {id:"m22_nohp",type:"castle_no_hp_loss",title:"Lâu Đài Không Sứt Mẻ",desc:"Thắng 2-2 mà Lâu Đài không mất máu",reward:{coins:54000,gems:2600,shards:3}},
  {id:"m22_fast",type:"boss_kill_fast",param:60,title:"Trảm Pharaoh",desc:"Hạ Boss 2-2 trong vòng 60 giây",reward:{coins:51000,gems:2450,shards:3}}
 ],
 "2-3":[
  {id:"m23_3t10",type:"three_towers_lv10",param:3,title:"Tam Tháp Cực Đại",desc:"Thắng 2-3 với ít nhất 3 Tháp đạt Lv10",reward:{coins:75000,gems:3400,shards:3}},
  {id:"m23_mn10",type:"minions_lv10",param:5,title:"Ngũ Hổ Tướng Sa Mạc",desc:"Thắng 2-3 với ít nhất 5 Tướng đạt Lv10",reward:{coins:86000,gems:3900,shards:3.5}},
  {id:"m23_1t2m",type:"max_1t_2m",title:"Thiểu Số Thắng Đa Số",desc:"Thắng 2-3 chỉ xây tối đa 1 Tháp và 2 Tướng",reward:{coins:98000,gems:4400,shards:4}},
  {id:"m23_fast",type:"boss_kill_fast",param:70,title:"Săn Leviathan Cát",desc:"Hạ Boss 2-3 trong vòng 70 giây",reward:{coins:90000,gems:4100,shards:3.5}}
 ],
 "3-1":[
  {id:"m31_nolost",type:"no_tower_lost",title:"Chống Băng Tuyệt Đối",desc:"Thắng 3-1 không để vỡ bất kỳ Tháp nào",reward:{coins:125000,gems:5200,shards:3.5}},
  {id:"m31_nolv10",type:"no_tower_lv10",title:"Chưa Cần Đỉnh Phong",desc:"Thắng 3-1 không có Tháp nào lên Lv10",reward:{coins:140000,gems:5800,shards:4}},
  {id:"m31_rare",type:"only_rare_towers",title:"Hàn Băng Lôi Điện",desc:"Thắng 3-1 chỉ dùng Tháp Hiếm",reward:{coins:135000,gems:5600,shards:4}},
  {id:"m31_fast",type:"boss_kill_fast",param:65,title:"Hạ Băng Kiếm Tiên Chớp Nhoáng",desc:"Hạ Boss 3-1 trong vòng 65 giây",reward:{coins:150000,gems:6200,shards:4.5}}
 ],
 "3-2":[
  {id:"m32_nomn",type:"no_minions",title:"Phòng Tuyến Băng Giá",desc:"Thắng 3-2 chỉ dùng Tháp, không dùng Tướng",reward:{coins:200000,gems:8000,shards:4.5}},
  {id:"m32_nohp",type:"castle_no_hp_loss",title:"Tường Băng Bất Hoại",desc:"Thắng 3-2 mà Lâu Đài không mất máu",reward:{coins:230000,gems:9200,shards:5}},
  {id:"m32_3t10",type:"three_towers_lv10",param:3,title:"Tam Trụ Đỉnh Tuyết",desc:"Thắng 3-2 với ít nhất 3 Tháp đạt Lv10",reward:{coins:215000,gems:8600,shards:5}},
  {id:"m32_fast",type:"boss_kill_fast",param:75,title:"Phá Giải Phù Thủy Băng",desc:"Hạ Boss 3-2 trong vòng 75 giây",reward:{coins:225000,gems:9000,shards:5}}
 ],
 "3-3":[
  {id:"m33_mn10",type:"minions_lv10",param:6,title:"Lục Đại Thần Tướng",desc:"Thắng 3-3 với ít nhất 6 Tướng đạt Lv10",reward:{coins:340000,gems:13500,shards:5.5}},
  {id:"m33_nolost",type:"no_tower_lost",title:"Toàn Quân Bảo Toàn",desc:"Thắng 3-3 không để vỡ bất kỳ Tháp nào",reward:{coins:320000,gems:12500,shards:5.5}},
  {id:"m33_1t2m",type:"max_1t_2m",title:"Huyền Thoại Tối Giản",desc:"Thắng 3-3 chỉ xây tối đa 1 Tháp và 2 Tướng",reward:{coins:410000,gems:16000,shards:6.5}},
  {id:"m33_fast",type:"boss_kill_fast",param:85,title:"Đồ Long Thần Tốc",desc:"Hạ Băng Long Cổ Đại (3-3) trong vòng 85 giây",reward:{coins:385000,gems:15000,shards:6}}
 ]
};

function getStageMissions(stageId){
 return STAGE_MISSIONS[stageId]||[];
}
function isStageMissionDone(missionId){
 return !!(typeof save!=="undefined"&&save&&save.stageMissions&&save.stageMissions[missionId]&&save.stageMissions[missionId].done);
}
function stageMissionProgressCount(stageId){
 const list=getStageMissions(stageId);
 let done=0;
 list.forEach(m=>{if(isStageMissionDone(m.id))done++});
 return {done,total:list.length};
}
function fmtMissionReward(r){
 if(!r)return "";
 const p=[];
 if(r.coins)p.push(fmtN(r.coins)+" Vàng");
 if(r.gems)p.push(fmtN(r.gems)+" LT");
 if(r.shards)p.push(r.shards+" Đá Đỏ");
 return p.join(" · ");
}

function initStageMissionsRun(){
 if(!G)return;
 G.missionTrack={
  towersBuilt:{},
  minionsBuilt:{},
  towersLost:0,
  maxTowerCount:0,
  maxMinionCount:0,
  everTowerLv10:false,
  maxTowersLv10:0,
  maxMinionsLv10:0,
  castleHpLost:0,
  bossSpawnAt:null,
  bossKillSec:null
 };
}

function updateStageMissionsTrack(){
 if(!G)return;
 if(!G.missionTrack)initStageMissionsRun();
 const trk=G.missionTrack;
 const tws=Object.values(G.towers||{});
 const mns=Object.values(G.minions||{});
 let tLv10=0,mLv10=0;
 tws.forEach(t=>{
  if(!t||!t.def)return;
  trk.towersBuilt[t.def.id]=true;
  if((t.level||1)>=10){tLv10++;trk.everTowerLv10=true}
 });
 mns.forEach(m=>{
  if(!m||!m.def)return;
  trk.minionsBuilt[m.def.id]=true;
  if((m.level||1)>=10)mLv10++;
 });
 const liveTowers=tws.filter(t=>t&&t.def&&t.hp>0).length;
 const liveMinions=mns.filter(m=>m&&m.def).length;
 trk.maxTowerCount=Math.max(trk.maxTowerCount,liveTowers,Object.keys(trk.towersBuilt).length);
 trk.maxMinionCount=Math.max(trk.maxMinionCount,liveMinions,Object.keys(trk.minionsBuilt).length);
 trk.maxTowersLv10=Math.max(trk.maxTowersLv10,tLv10);
 trk.maxMinionsLv10=Math.max(trk.maxMinionsLv10,mLv10);
 if(G.damageTaken&&G.damageTaken.castle>trk.castleHpLost){
  trk.castleHpLost=G.damageTaken.castle;
 }
 if(G.brokenTowers&&G.brokenTowers.length>trk.towersLost){
  trk.towersLost=G.brokenTowers.length;
 }
 if(G.bossStartTime!=null&&trk.bossSpawnAt==null){
  trk.bossSpawnAt=G.bossStartTime;
 }else if(G.boss&&trk.bossSpawnAt==null){
  trk.bossSpawnAt=G.time||0;
 }
 if(G.bossKillTime!=null&&trk.bossSpawnAt!=null){
  trk.bossKillSec=Math.max(1,Math.round((G.bossKillTime-trk.bossSpawnAt)*10)/10);
 }else if(G.bossKills>0&&trk.bossSpawnAt!=null&&trk.bossKillSec==null){
  trk.bossKillSec=Math.max(1,Math.round((G.time-trk.bossSpawnAt)*10)/10);
 }
}

function checkStageMissionCondition(def,trk,victory){
 if(!victory)return {ok:false,detail:"Cần chiến thắng màn chơi"};
 const tIds=Object.keys(trk.towersBuilt||{});
 const mIds=Object.keys(trk.minionsBuilt||{});
 switch(def.type){
  case "only_common_towers":{
   const ok=tIds.length>0&&tIds.every(id=>COMMON_TOWER_IDS.has(id));
   return {ok,detail:tIds.length?("Đã xây "+tIds.length+" loại tháp"):("Chưa xây tháp nào")};
  }
  case "only_rare_towers":{
   const ok=tIds.length>0&&tIds.every(id=>RARE_TOWER_IDS.has(id));
   return {ok,detail:tIds.length?("Đã xây "+tIds.length+" loại tháp"):("Chưa xây tháp nào")};
  }
  case "no_minions":{
   const ok=mIds.length===0;
   return {ok,detail:"Tướng đã dùng: "+mIds.length};
  }
  case "no_tower_lost":{
   const ok=(trk.towersLost||0)===0;
   return {ok,detail:"Tháp bị vỡ: "+(trk.towersLost||0)};
  }
  case "castle_no_hp_loss":{
   const lost=Math.round(trk.castleHpLost||0);
   return {ok:lost<=0,detail:"Lâu Đài mất máu: "+fmtN(lost)};
  }
  case "three_towers_lv10":{
   const need=def.param||3;
   const got=trk.maxTowersLv10||0;
   return {ok:got>=need,detail:"Tháp Lv10: "+got+"/"+need};
  }
  case "minions_lv10":{
   const need=def.param||6;
   const got=trk.maxMinionsLv10||0;
   return {ok:got>=need,detail:"Tướng Lv10: "+got+"/"+need};
  }
  case "max_1t_2m":{
   const ok=tIds.length<=1&&mIds.length<=2;
   return {ok,detail:"Đã xây "+tIds.length+"/1 Tháp · "+mIds.length+"/2 Tướng"};
  }
  case "no_tower_lv10":{
   const ok=!trk.everTowerLv10;
   return {ok,detail:ok?"Không có Tháp nào đạt Lv10":"Có Tháp đã lên Lv10"};
  }
  case "boss_kill_fast":{
   const lim=def.param||60;
   const sec=trk.bossKillSec;
   const ok=sec!=null&&sec<=lim;
   return {ok,detail:sec!=null?("Diệt Boss trong "+sec+"s / "+lim+"s"):"Chưa ghi nhận thời gian diệt Boss"};
  }
  default:return {ok:false,detail:""};
 }
}

function evaluateStageMissionsOnEnd(){
 if(!G)return {newlyCompleted:[],results:[],rewardTotal:{coins:0,gems:0,shards:0}};
 updateStageMissionsTrack();
 const sid=G.worldStageId||"1-1";
 const list=getStageMissions(sid);
 if(!save.stageMissions||typeof save.stageMissions!=="object")save.stageMissions={};
 const newlyCompleted=[],results=[];
 const rewardTotal={coins:0,gems:0,shards:0};
 list.forEach(def=>{
  const already=isStageMissionDone(def.id);
  const chk=checkStageMissionCondition(def,G.missionTrack||{},!!G.victory);
  let justDone=false;
  if(!already&&chk.ok){
   justDone=true;
   save.stageMissions[def.id]={
    done:true,
    at:Date.now(),
    stage:sid,
    runSec:Math.round((G.time||0)*10)/10,
    bossKillSec:(G.missionTrack&&G.missionTrack.bossKillSec)||null
   };
   const r=def.reward||{};
   rewardTotal.coins+=(r.coins||0);
   rewardTotal.gems+=(r.gems||0);
   rewardTotal.shards+=(r.shards||0);
   newlyCompleted.push(def);
  }
  results.push({
   id:def.id,
   type:def.type,
   title:def.title,
   desc:def.desc,
   reward:def.reward,
   alreadyDone:already,
   justCompleted:justDone,
   passedThisRun:chk.ok,
   detail:chk.detail
  });
 });
 G.stageMissionReport={stage:sid,newlyCompleted:newlyCompleted.map(x=>x.id),rewardTotal,results};
 if(G.balanceLog){
  G.balanceLog.stageMissions=results.map(r=>({
   id:r.id,type:r.type,title:r.title,passed:r.passedThisRun,
   justCompleted:r.justCompleted,alreadyDone:r.alreadyDone,detail:r.detail
  }));
 }
 return {newlyCompleted,results,rewardTotal};
}

function isStageMissionVisible(stageId){
 if(stageId==="1-1")return true;
 if(typeof G!=="undefined"&&G&&G.worldStageId===stageId)return true;
 if(typeof worldStageCompleted==="function"&&worldStageCompleted(stageId))return true;
 if(typeof WORLD_MAP_STAGES!=="undefined"&&typeof worldStageAvailable==="function"){
  const def=WORLD_MAP_STAGES.find(s=>s.id===stageId);
  if(def&&worldStageAvailable(def))return true;
 }
 return false;
}

function stageMissionsTooltipHTML(stageId){
 if(!isStageMissionVisible(stageId))return "";
 const list=getStageMissions(stageId);
 if(!list.length)return "";
 const pg=stageMissionProgressCount(stageId);
 let html='<div style="margin-top:8px;padding-top:6px;border-top:1px solid rgba(255,255,255,.16);font-size:12px">';
 html+='<div style="font-weight:800;color:#ffd966;margin-bottom:4px">📋 Nhiệm vụ phụ ('+pg.done+'/'+pg.total+')</div>';
 list.forEach(m=>{
  const done=isStageMissionDone(m.id);
  html+='<div style="display:flex;justify-content:space-between;gap:8px;margin-bottom:2px;color:'+(done?'#86efac':'#e5edf5')+'">'+
   '<span>'+(done?'✔ ':'○ ')+escHTML(m.desc)+'</span>'+
   '<span style="color:#fde68a;white-space:nowrap">'+escHTML(fmtMissionReward(m.reward))+'</span>'+
  '</div>';
 });
 html+='</div>';
 return html;
}

function missionRewardPillsHTML(rw){
 if(!rw)return "";
 const out=[];
 if(rw.coins)out.push('<span class="ms-rw coin">🪙 '+fmtN(rw.coins)+'</span>');
 if(rw.gems)out.push('<span class="ms-rw gem">💎 '+fmtN(rw.gems)+'</span>');
 if(rw.shards)out.push('<span class="ms-rw shard">🔴 '+fmtN(rw.shards)+'</span>');
 return out.join("");
}
function toggleSummaryMissions(){
 const cards=$("sumMissionsCards"),btn=$("btnSumMissionsToggle");
 if(!cards||!btn)return;
 const willOpen=cards.classList.contains("hidden");
 cards.classList.toggle("hidden",!willOpen);
 btn.setAttribute("aria-expanded",willOpen?"true":"false");
 const arrow=btn.querySelector(".ms-tog-ic");
 if(arrow)arrow.textContent=willOpen?"▼ Thu gọn":"▶ Xem";
}
function stageMissionsSummaryHTML(){
 const rep=G&&G.stageMissionReport;
 if(!rep||!rep.results||!rep.results.length)return "";
 const doneCnt=rep.results.filter(r=>r.justCompleted||r.alreadyDone).length;
 const total=rep.results.length;
 const pct=total?Math.round((doneCnt/total)*100):0;
 const expandedByDefault=(typeof window!=="undefined"&&(window.innerWidth||1280)>900);
 let html='<div class="ms-stage'+(doneCnt===total?' all-done':'')+'" id="sumMissionsBox" style="margin-top:6px">';
 html+='<button type="button" class="ms-stage-hd ms-toggle-btn" id="btnSumMissionsToggle" aria-expanded="'+(expandedByDefault?'true':'false')+'" onclick="toggleSummaryMissions()">'
  +'<span class="ms-stage-title">📋 Nhiệm Vụ Màn '+escHTML(rep.stage)+'</span>'
  +'<span class="ms-stage-pg"><span>'+doneCnt+'/'+total+'</span><i class="ms-pgbar"><b style="width:'+pct+'%"></b></i><span class="ms-tog-ic">'+(expandedByDefault?'▼ Thu gọn':'▶ Xem')+'</span></span></button>'
  +'<div class="ms-cards'+(expandedByDefault?'':' hidden')+'" id="sumMissionsCards">';
 rep.results.forEach(r=>{
  const isDone=!!(r.justCompleted||r.alreadyDone);
  const st=r.justCompleted?'★ Mới xong':r.alreadyDone?'✔ Xong':'○ '+escHTML(r.detail||'Chưa đạt');
  html+='<div class="ms-card'+(isDone?' done':'')+'">'
   +'<div class="ms-card-top"><b class="ms-card-title">'+escHTML(r.title)+'</b><span class="ms-card-st">'+st+'</span></div>'
   +'<div class="ms-card-desc">'+escHTML(r.desc)+'</div>'
   +'<div class="ms-card-rw">'+missionRewardPillsHTML(r.reward)+'</div>'
   +'</div>';
 });
 html+='</div></div>';
 return html;
}

let currentMissionsFilter="all";
function renderMissionsModal(filterMap){
 if(filterMap!=null)currentMissionsFilter=String(filterMap);
 const listEl=$("missionsModalList"),metaEl=$("missionsSummaryMeta");
 if(!listEl)return;
 const visibleStages=Object.keys(STAGE_MISSIONS).filter(isStageMissionVisible);
 const unlockedMaps=new Set(visibleStages.map(sid=>sid.split("-")[0]));
 if(currentMissionsFilter!=="all"&&!unlockedMaps.has(currentMissionsFilter)){
  currentMissionsFilter="all";
 }
 let totalDone=0,totalAll=0;
 visibleStages.forEach(sid=>{
  const pg=stageMissionProgressCount(sid);
  totalDone+=pg.done;totalAll+=pg.total;
 });
 if(metaEl){
  metaEl.textContent="Đã hoàn thành "+totalDone+"/"+totalAll+" nhiệm vụ phụ ("+visibleStages.length+" màn đã mở). Mở thêm màn mới trên Bản Đồ để hé lộ nhiệm vụ tiếp theo.";
 }
 document.querySelectorAll("#missionsTabs [data-m-filter]").forEach(btn=>{
  const f=btn.dataset.mFilter;
  const showTab=(f==="all")?(unlockedMaps.size>1):unlockedMaps.has(f);
  btn.classList.toggle("hidden",!showTab);
  const on=f===currentMissionsFilter;
  btn.classList.toggle("primary",on);
  btn.onclick=()=>{if(typeof sfx==="function")sfx("click");renderMissionsModal(f)};
 });
 listEl.innerHTML="";
 const rewardPillsHTML=rw=>{
  if(!rw)return "";
  const out=[];
  if(rw.coins)out.push('<span class="ms-rw coin">🪙 '+fmtN(rw.coins)+'</span>');
  if(rw.gems)out.push('<span class="ms-rw gem">💎 '+fmtN(rw.gems)+'</span>');
  if(rw.shards)out.push('<span class="ms-rw shard">🔴 '+fmtN(rw.shards)+'</span>');
  return out.join("");
 };
 const filtered=visibleStages.filter(sid=>currentMissionsFilter==="all"||sid.indexOf(currentMissionsFilter+"-")===0);
 filtered.forEach(sid=>{
  const items=getStageMissions(sid);
  const pg=stageMissionProgressCount(sid);
  const pct=pg.total?Math.round((pg.done/pg.total)*100):0;
  const box=document.createElement("div");
  box.className="ms-stage"+(pg.done===pg.total?" all-done":"");
  let h='<div class="ms-stage-hd">'
   +'<div class="ms-stage-title">🗼 Màn '+escHTML(sid)+'</div>'
   +'<div class="ms-stage-pg"><span>'+pg.done+'/'+pg.total+'</span><i class="ms-pgbar"><b style="width:'+pct+'%"></b></i></div>'
   +'</div><div class="ms-cards">';
  items.forEach(m=>{
   const done=isStageMissionDone(m.id);
   h+='<div class="ms-card'+(done?' done':'')+'">'
    +'<div class="ms-card-top"><b class="ms-card-title">'+escHTML(m.title)+'</b><span class="ms-card-st">'+(done?'✔ Xong':'○ Mở')+'</span></div>'
    +'<div class="ms-card-desc">'+escHTML(m.desc)+'</div>'
    +'<div class="ms-card-rw">'+rewardPillsHTML(m.reward)+'</div>'
    +'</div>';
  });
  h+='</div>';
  box.innerHTML=h;
  listEl.appendChild(box);
 });
}
function openMissionsModal(filterMap){
 renderMissionsModal(filterMap||"all");
 show("missionsModal",true);
}
