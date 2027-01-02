/* ============================================================
   19-settings-events.js: Cài đặt, tạm dừng, thoát game, sự kiện chuột/phím/nút
   Game Tháp Nâng Cấp · module classic script, nạp theo thứ tự số
   ============================================================ */
"use strict";
/* ---------------- CÀI ĐẶT / TẠM DỪNG / THOÁT ---------------- */
let settingsReturn=null;
function syncSettings(){
 const map=[["setMusic","music"],["setSfx","sfx"],["setShake","shake"],
  ["setChestInstant","chestInstant"],["setChestAuto","chestAuto"],["setShowFps","showFps"]];
 map.forEach(([id,key])=>{
  const b=$(id);if(!b)return;
  b.textContent=save.settings[key]?tr("COMMON_ON"):tr("COMMON_OFF");
  b.classList.toggle("on",!!save.settings[key]);
 });
 const fpsEl=$("fpsBadgeHud");
 if(fpsEl)fpsEl.classList.toggle("hidden",!(save&&save.settings&&save.settings.showFps));
 /* ngôn ngữ (0.1.84): nút đang chọn sáng lên */
 document.querySelectorAll("[data-language]").forEach(b=>{
  const on=b.dataset.language===getLocale();
  b.classList.toggle("on",on);
  b.setAttribute("aria-pressed",on?"true":"false");
 });
 /* chỉnh xa gần 3 mốc Gần/Cân bằng/Xa (0.1.82): hiện trên
    CẢ máy tính lẫn điện thoại, không ẩn nữa; không ghi số */
 /* đồ họa 3 cấp: Củ Khoai Tây / Máy tính RAM 8Gb /
    Siêu Máy Tính Nasa, nút đang chọn sáng lên */
 document.querySelectorAll("[data-graphics]").forEach(b=>{
  const on=b.dataset.graphics===graphicsKey();
  b.classList.toggle("on",on);
  b.setAttribute("aria-pressed",on?"true":"false");
 });
 const row=$("mobileViewRow");
 if(row){
  row.classList.remove("hidden");
  const key=mobileViewKey();
  row.querySelectorAll("[data-mobile-view]").forEach(b=>{
   const on=b.dataset.mobileView===key;
   b.classList.toggle("on",on);
   b.setAttribute("aria-pressed",on?"true":"false");
  });
 }
 /* tỉ lệ UI trong trận: thanh trượt 5 mốc 100/125/150/175/200%
    (nhỏ gọn cho cả mobile và PC). Áp dụng ngay cả khi đang tạm dừng. */
 const UI_SCALE_STEPS=[
  {key:"small",label:"100%"},
  {key:"s125",label:"125%"},
  {key:"default",label:"150%"},
  {key:"s175",label:"175%"},
  {key:"large",label:"200%"}
 ];
 const uiRow=$("pcUiRow");
 if(uiRow){
  uiRow.classList.remove("hidden");
  const key=uiScaleKey();
  const idx=Math.max(0,UI_SCALE_STEPS.findIndex(s=>s.key===key));
  const inp=$("setUiScale"),lab=$("uiScaleVal");
  if(inp&&document.activeElement!==inp)inp.value=idx;
  if(lab)lab.textContent=UI_SCALE_STEPS[idx].label;
 }
 applyUiScale();
 /* thanh kéo âm lượng nhạc/SFX 0-10, mặc định 5 */
 [["setMusicVol","musicVolVal",musicVolLevel()],
  ["setSfxVol","sfxVolVal",sfxVolLevel()]].forEach(([id,vid,v])=>{
  const inp=$(id),lab=$(vid);
  if(inp&&document.activeElement!==inp)inp.value=v;
  if(lab)lab.textContent=v;
 });
}
function openSettings(from){
 settingsReturn=from||null;
 /* mở Cài đặt là ô Gift Code trống, không giữ mã/báo cũ */
 const inp=$("giftCodeInput"),msg=$("giftCodeMsg");
 if(inp)inp.value="";
 if(msg){msg.textContent="";msg.className="giftmsg hidden"}
 show("settings",true);syncSettings();
}
/* GIFT CODE (Ngài chốt 22/12/2026): nhập trong Cài đặt,
   không phân biệt hoa thường, mỗi mã nhận 1 lần cho mỗi
   lần chơi (Reset lần chơi thì nhận lại được).
   Mã NguyeZ: +10.000 vàng, +1.000 Linh Thạch,
   +10 Mảnh Vỡ Tinh Thể.
   Mã nguyez11 (Ngài chốt 24/12/2026): xong Boss 1-1,
   mở Bản Đồ, +15.000 vàng, +1.000 Linh Thạch,
   +10 Mảnh Vỡ Tinh Thể (đá đỏ).
   Thêm mã mới chỉ thêm 1 dòng vào bảng dưới, khóa ghi
   thường (lowercase). */
const GIFT_CODES={
 nguyez100k:{coins:100000,gems:10000,shards:10,repeatable:true,
  completeStages:["1-1","1-2","1-3"],unlockLabel:"Map 2 (mở sẵn 3 tháp Map 1)"},
 nguyez1m:{coins:1000000,gems:100000,shards:100,repeatable:true,
  completeStages:["1-1","1-2","1-3","2-1","2-2","2-3"],unlockLabel:"Map 3 (mở sẵn hết Map 1–2)"}
};
function giftCodeMsg(text,ok){
 const msg=$("giftCodeMsg");if(!msg)return;
 msg.textContent=text;
 msg.className="giftmsg "+(ok?"ok":"err");
}
function redeemGiftCode(){
 audioInit();
 const inp=$("giftCodeInput");if(!inp)return;
 const code=inp.value.trim().toLowerCase();
 if(!code){giftCodeMsg(tr("GIFT_ENTER"),false);sfx("click");return}
 const reward=GIFT_CODES[code];
 if(!reward){giftCodeMsg(tr("GIFT_WRONG"),false);sfx("click");return}
 if(!save.giftCodes||typeof save.giftCodes!=="object")
  save.giftCodes={};
 if(!reward.repeatable&&save.giftCodes[code]){
  giftCodeMsg(tr("GIFT_CLAIMED"),false);
  sfx("click");return;
 }
 save.coins=(save.coins||0)+reward.coins;
 addLifetimeGold(reward.coins); /* vàng Gift Code cũng là vàng đã nhận */
 save.gems=(save.gems||0)+reward.gems;
 save.shards=(save.shards||0)+reward.shards;
 if(typeof addEarnedResources==="function")
  addEarnedResources({gems:reward.gems,shards:reward.shards});
 const stageList=Array.isArray(reward.completeStages)
  ?reward.completeStages
  :(reward.completeStage?[reward.completeStage]:[]);
 if(stageList.length&&typeof worldMapProgress==="function"){
  const wm=worldMapProgress();
  if(!wm.stages||typeof wm.stages!=="object")wm.stages={};
  stageList.forEach(sid=>{
   const prev=wm.stages[sid]||{};
   wm.stages[sid]=Object.assign({
    completed:true,completions:Math.max(1,Math.floor(Number(prev.completions)||0)),
    attempts:Math.max(1,Math.floor(Number(prev.attempts)||0)),defeats:prev.defeats||0,
    bestSeconds:prev.bestSeconds||null,totalSeconds:prev.totalSeconds||0,
    gold:Math.floor(Number(prev.gold)||0),gems:Math.floor(Number(prev.gems)||0),
    shards:Math.floor(Number(prev.shards)||0),boss:prev.boss||"",seeded:false
   },prev,{completed:true});
  });
  wm.unlocked=true;
  wm.seeded=true;
  wm.desertRevealPending=false;
  if(stageList.includes("2-3"))save.maxStage=Math.max(save.maxStage||1,7);
  else if(stageList.includes("1-3"))save.maxStage=Math.max(save.maxStage||1,4);
 }
 save.giftCodes[code]=(Number(save.giftCodes[code])||0)+1;
 persist();menuStats();
 if(typeof currencyPills==="function")currencyPills();
 if(typeof syncWorldMapButtons==="function")syncWorldMapButtons();
 if(typeof pickRandomMenuBg==="function")pickRandomMenuBg();
 if($("worldMap")&&!$("worldMap").classList.contains("hidden")&&
    typeof renderWorldMap==="function")renderWorldMap();
 inp.value="";
 const baseMsg="+"+fmtN(reward.coins)+" Vàng · +"+fmtN(reward.gems)+" Linh Thạch · +"+fmtN(reward.shards)+" Đá Đỏ";
 giftCodeMsg(reward.unlockLabel?("Đã nhận "+baseMsg+" · Mở "+reward.unlockLabel+"!"):("Đã nhận "+baseMsg+"!"),true);
 sfx("coin");
}
/* RESET LẦN CHƠI (0.1.38): xóa toàn bộ tiến trình vĩnh viễn
   về ban đầu: vàng/Linh Thạch/Mảnh về 0, Xưởng/Chơi Thua Vào Đây/
   Nghiên Cứu/Thần Thông về 0, kỷ lục + lịch sử trận bị xóa,
   trận đang chơi bị hủy không nhận thưởng. Chỉ giữ cài đặt
   nhạc/tiếng/rung/đồ họa/tầm nhìn. Xác thực bằng giữ nút
   2 giây trong hộp xác nhận, bấm nhầm một cái không sao. */
/* xóa toàn bộ thông số người chơi về ban đầu, giữ cài đặt.
   Dùng cho nút Reset lần chơi và cho đợt reset toàn bộ người
   chơi cũ đúng một lần ở bản 0.1.38 (loop-boot). Các bản sau
   KHÔNG tự reset nữa, chỉ khi Ngài báo reset mới thêm đợt
   reset một lần mới. */
function wipePlayerProgress(){
 const settings=save.settings;
 Object.assign(save,{version:SAVE_VERSION,coins:49,starterGold49:true,starterGold50:true,lifetimeGoldEarned:0,gems:0,
  shards:0,recordWave:0,recordStage:0,runs:0,
  swarmEnabled:false,swarmLevel:0,relics:{},equippedRelics:[],relicPity:{},relicCopies:{},
  thanThongEquipped:[],discoveredResonances:{},
  seenBaucuaGuide:false,seenOnboardGuide:false,seenMap11Guide:false,
  bannedCards:[],stageMissions:{},
  stats:typeof defaultPlayerStats==="function"?defaultPlayerStats():null,
  meta:{},tree:{},
  workshop:{},labs:{done:{},queue:null},
  cards:{owned:{},equipped:[]},uw:{unlocked:{},levels:{}},
  tier:1,maxTier:1,skilltree:{},tree58:true,giftCodes:{},
  book:typeof defaultBookProgress==="function"?defaultBookProgress():null,
  worldMap:typeof defaultWorldMapProgress==="function"?defaultWorldMapProgress():null,
  goldReset0138:true,fullReset0138:true,fullReset0141:true,
  moneyReset092:true,moneyReset094:true,fullReset095:true,fullReset027:true,
  settings});
 delete save.stones;
 if(typeof treeBonusCache!=="undefined")treeBonusCache=null;
 /* cây về ban đầu, chỉ hiện nút 107, mở nút mới lộ nút con */
 if(typeof resetTreeRevealState==="function")resetTreeRevealState();
 if(typeof stopVnTutorial==="function")stopVnTutorial(false);
 if(typeof ONBOARD_TUT==="object"&&ONBOARD_TUT){
  ONBOARD_TUT.active=false;ONBOARD_TUT.replay=false;ONBOARD_TUT.phase=0;
 }
 try{localStorage.removeItem(typeof runLogKey==="function"?runLogKey():"thap-nang-cap-run-logs")}catch(e){}
 try{localStorage.removeItem("ttt_intro_seen_v1")}catch(e){}
 try{localStorage.removeItem("ttt_onboard_tut_done_v1")}catch(e){}
 try{if(typeof sessionStorage!=="undefined")sessionStorage.removeItem(SAVE_KEY+"-bak")}catch(e){}
 persist();
}
function resetPlaythrough(){
 wipePlayerProgress();
 cancelResetHold();
 show("confirmReset",false);show("settings",false);
 show("pause",false);hidePauseTip();
 toMenu();syncSettings();menuStats();
 sfx("level");
 /* Trở lại cắt cảnh mở đầu game -> đối thoại Lão Vua -> hướng dẫn Mèo như người chơi mới */
 if(typeof openStoryIntro==="function"){
  setTimeout(()=>{try{openStoryIntro("comic")}catch(_){}},150);
 }
}
let resetHoldRaf=null,resetHoldStart=0;
function cancelResetHold(){
 if(resetHoldRaf)cancelAnimationFrame(resetHoldRaf);
 resetHoldRaf=null;
 const btn=$("btnResetHold");if(!btn)return;
 const fill=btn.querySelector(".holdfill");
 const label=btn.querySelector(".holdlabel");
 if(fill)fill.style.width="0%";
 if(label)label.textContent=tr("RESET_HOLD_BTN");
}
function startResetHold(){
 if(resetHoldRaf)return;
 audioInit();
 resetHoldStart=performance.now();
 const btn=$("btnResetHold");
 const fill=btn.querySelector(".holdfill");
 const label=btn.querySelector(".holdlabel");
 const tick=now=>{
  const p=(now-resetHoldStart)/2000;
  if(p>=1){resetHoldRaf=null;resetPlaythrough();return}
  if(fill)fill.style.width=Math.round(p*100)+"%";
  if(label)label.textContent=tr("RESET_HOLDING",
   {n:Math.max(1,Math.ceil(2-(now-resetHoldStart)/1000))});
  resetHoldRaf=requestAnimationFrame(tick);
 };
 resetHoldRaf=requestAnimationFrame(tick);
}
function pauseGame(on){
 if(!G||G.over)return;
 if(on&&G.state==="playing"){
  G.pausedFlag=true;G.state="paused";show("pause",true);
  document.body.classList.add("paused");
  if(typeof renderPermBar==="function")renderPermBar();
  /* ẩn nút rương ngay khi pause, không cho mở rương lúc
     pause (nguyên nhân game tự chạy lại sau khi chọn rương) */
  updateRewardBtn();sfx("click");
 }else if(!on&&G.state==="paused"){
  G.pausedFlag=false;show("pause",false);hidePauseTip();sfx("click");
  document.body.classList.remove("paused");
  if(typeof hidePermTip==="function")hidePermTip();
  if(typeof renderPermBar==="function")renderPermBar();
  if(G.pendingPicks>0){openLevelUp();return}
  /* đơn vị lên Lv10 trong lúc tạm dừng: bỏ tạm dừng thì giới
     thiệu Lv10 chạy trước, xong mới vào trận (v0.2.42) */
  if(G.unitIntroQueue&&G.unitIntroQueue.length&&
     typeof resumeAfterPick==="function"){resumeAfterPick();return}
  G.state="playing";updateRewardBtn();
  /* resume xong rương lên cấp chờ tự mở phải mở thật */
  maybeAutoOpenChest();
 }
}
/* ----- PAUSE (0.1.14) -----
   PC: phím Space bật/tắt tạm dừng. Điện thoại: nút góc trên bên
   phải phải BẤM NHANH 2 LẦN trong 0,6 giây mới dừng, tránh bấm
   nhầm khi ngắm quái; bấm 1 lần chỉ thêm vòng vàng tĩnh
   nhắc bấm nữa, nút giữ nguyên hình tròn.
   Khi đang dừng, rê chuột (PC) hoặc chạm (mobile) vào tháp phụ,
   Tướng, bẫy, lâu đài hiện tooltip thống kê đầy đủ. */
function isTouchLayout(){
 return isMobileLayout();
}
let pauseTapAt=0,pauseTapTimer=null;
/* vòng tầm bắn đang được rê/chạm xem khi tạm dừng (0.1.32):
   render vẽ vòng của MỌI tháp + Tướng, vòng của đơn vị đang
   xem nổi bật hẳn lên; ẩn tooltip là xóa vòng nổi bật */
let pauseRangeHover=null;
function onPauseButton(){
 audioInit();
 if(!G||G.over||G.state!=="playing")return;
 if(!isTouchLayout()){pauseGame(true);return}
 const now=performance.now(),btn=$("btnPause");
 if(now-pauseTapAt<=600){
  pauseTapAt=0;clearTimeout(pauseTapTimer);
  btn.classList.remove("tapwarn");
  btn.setAttribute("aria-label",tr("PAUSE_ARIA"));
  pauseGame(true);return;
 }
 /* bấm lần một: nút GIỮ NGUYÊN hình tròn + icon (0.1.47,
    không đổi thành chữ làm nút dẹt), chỉ thêm vòng vàng
    tĩnh nhắc bấm nữa, kèm banner chữ; không nhấp nháy */
 pauseTapAt=now;
 btn.classList.add("tapwarn");
 btn.setAttribute("aria-label",tr("PAUSE_TAP_AGAIN"));
 banner(tr("PAUSE_TAP_AGAIN_BANNER"));
 clearTimeout(pauseTapTimer);
 pauseTapTimer=setTimeout(()=>{
  pauseTapAt=0;btn.classList.remove("tapwarn");
  btn.setAttribute("aria-label",tr("PAUSE_ARIA"))},650);
}
function sourceStats(source){
 const rows=typeof dpsRows==="function"?dpsRows():[];
 const r=rows.find(x=>x.source===source);
 return{dps:r?r.dps:0,total:r?r.total:0,
  kills:(G.unitKills&&G.unitKills[source])||0};
}
const TRAP_EFFECT_TEXT={
 ice:"Rút máu băng + chậm nhẹ 20%, không giữ quái tại bẫy",
 fire:"Đốt máu",
 poison:"Độc rút máu + đốt giáp của quái",
 lightning:"Sét giật lan 2 quái gần ở 60% sát thương + đốt điện, không choáng giữ quái",
 light:"Xóa buff tốc độ/giáp của quái, bùng sát thương xuyên giáp khi xóa được buff"};
const TRAP_SECTOR_NAMES=["12h–3h","3h–6h","6h–9h","9h–12h"];
const DESTROY_TOWER_GOLD=10;
function destroyTower(towerId){
 if(!G||G.state!=="paused"||!G.towers||!G.towers[towerId])return false;
 const t=G.towers[towerId];
 const gold=DESTROY_TOWER_GOLD;
 G.goldRun=(G.goldRun||0)+gold;
 if(G.economy)G.economy.goldCollected=(G.economy.goldCollected||0)+gold;
 delete G.towers[towerId];
 if(G.sharedFatePair&&G.sharedFatePair.includes(towerId)){
  const otherId=G.sharedFatePair.find(id=>id!==towerId);
  if(otherId&&G.towers[otherId])G.towers[otherId].sharedFate=false;
  G.sharedFatePair=null;
 }
 if(typeof refreshResonances==="function")refreshResonances();
 if(typeof refreshSynergiesUI==="function")refreshSynergiesUI();
 if(typeof addText==="function")
  addText(t.x,t.y-50,"Phá huỷ · +"+gold+" vàng","#ffd94d",17);
 if(typeof fxPool==="function")fxPool("coin",t.x,t.y-24,{scale:1.2,layer:3});
 if(typeof sfx==="function")sfx("coin");
 if(typeof logEvent==="function")
  logEvent("tower_destroy",{detail:"Phá huỷ "+t.def.name+" Lv"+t.level+" nhận "+gold+" vàng an ủi"});
 hidePauseTip();
 if(typeof updateHud==="function")updateHud(true);
 if(typeof render==="function")render(0);
 return true;
}
function sellTower(towerId){return destroyTower(towerId)}
function pauseTipDataAt(x,y){
 if(!G)return null;
 /* vùng tâm lâu đài ưu tiên lâu đài, Tướng đứng gần không giành */
 if(Math.hypot(x-CX,y-CY)<76)return castlePauseTip();
 /* Tướng (kể cả đã ngã: hiện đếm hồi sinh) */
 for(const id in G.minions){
  const mn=G.minions[id];
  const mx=mn.alive?mn.x:(mn.deathX!=null?mn.deathX:mn.x);
  const my=mn.alive?mn.y:(mn.deathY!=null?mn.deathY:mn.y);
  if(Math.hypot(x-mx,y-(my-24))<52){
   const src="Tướng · "+mn.def.name,st=sourceStats(src);
   const dmg=minionDmg(mn);
   return{ring:mn.alive?{kind:"minion",id:mn.def.id,x:mn.x,y:mn.y,
     r:minionRange(mn)}:null,
    title:mn.def.name+" · Lv"+mn.level+
     (isEvolvedMinion(mn)&&mn.def.evo?" · "+mn.def.evo.name:""),
    rows:[[trSource("Tiến hoá"),unitStageLabel(mn.level,"minion")],
     [trSource("Máu"),fmtN(Math.ceil(mn.hp))+" / "+fmtN(mn.maxHp)],
     [trSource("Giáp"),fmtN(Math.ceil(mn.armor||0))+" / "+fmtN(mn.maxArmor||0)],
     [trSource("Sát thương"),mn.def.dmg
      ?tr("CARD_PER_HIT",{n:fmtN(dmg)}):trSource("Hồi máu"),
      mn.def.dmg?(mn.def.dmgType==="physical"?"dmg-phys":mn.def.dmgType==="mixed"?"dmg-mixed":"dmg-magic"):""],
     [trSource("DPS"),
      tr("CARD_PER_SEC",{n:fmtN(st.dps)})],
     [trSource("Tổng sát thương"),fmtN(st.total)],
     [trSource("Số quái đã hạ"),fmtN(st.kills)],
     [trSource("Tốc độ"),(1/mn.def.rate).toFixed(2)+"/s"],
     [trSource("Tầm đánh"),fmtN(minionRange(mn))],
     ["Skill",mn.def.skill?mn.def.skill.name+" · "+
       ((mn.skillCdT||0)>0?Math.ceil(mn.skillCdT)+"s"
        :trSource("sẵn sàng")):"-"]],
    desc:""};
  }
 }
 /* tháp phụ */
 for(const id in G.towers){
  const t=G.towers[id];
  if(Math.hypot(x-t.x,y-(t.y-18))<62){
   const src="Tháp · "+t.def.name,st=sourceStats(src);
   const dmg=towerDmg(t);
   const hpPct=Math.round(clamp((t.hp||0)/Math.max(1,t.maxHp||1),0,1)*100);
   return{ring:{kind:"tower",id:t.def.id,x:t.x,y:t.y,r:towerRange(t)},
    sellTowerId:id,sellGold:DESTROY_TOWER_GOLD,
    title:t.def.name+" · Lv"+t.level+
     (isEvolvedTower(t)&&t.def.evo?" · "+t.def.evo.name:""),
    rows:[[trSource("Tiến hoá"),unitStageLabel(t.level)],
     [trSource("Máu"),fmtN(Math.ceil(t.hp))+" / "+fmtN(t.maxHp)+" ("+hpPct+"%)"],
     [trSource("Giáp"),fmtN(Math.ceil(t.armor||0))+" / "+fmtN(t.maxArmor||0)],
     [trSource("Sát thương"),t.def.dmg
      ?tr("CARD_PER_HIT",{n:fmtN(dmg)}):trSource("Hỗ trợ"),
      t.def.dmg?(t.def.dmgType==="physical"?"dmg-phys":t.def.dmgType==="mixed"?"dmg-mixed":"dmg-magic"):""],
     [trSource("DPS"),
      tr("CARD_PER_SEC",{n:fmtN(st.dps)})],
     [trSource("Tổng sát thương"),fmtN(st.total)],
     [trSource("Số quái đã hạ"),fmtN(st.kills)],
     [trSource("Tốc độ"),(((typeof towerRateMulFor==="function"
        ?towerRateMulFor(t.def):1)/t.def.rate).toFixed(2)+"/s")],
     [trSource("Tầm đánh"),fmtN(towerRange(t))],
     ["Phá huỷ tháp","+"+DESTROY_TOWER_GOLD+" vàng an ủi"]],
    desc:""};
  }
 }
 /* lâu đài */
 if(Math.hypot(x-CX,y-CY)<108)return castlePauseTip();
 /* bẫy đoạn cung: chỉ nhận chạm trong đúng cung giữa hai đường */
 if(G.trapSectors&&typeof trapGeom==="function"){
  const g=trapGeom();
  const nx=(x-CX)/g.rx,ny=(y-CY)/g.ry,d=Math.hypot(nx,ny);
  if(d>0.80&&d<1.20){
   const sector=trapSectorIndexAt(x,y);
   const placed=G.trapSectors[sector];
   /* chạm trên đường/khoảng trống mép đường không tính là bẫy */
   const span=placed?trapSpan(sector,placed.level):null;
   let diff=span?Math.atan2(y-CY,x-CX)-span.center:9;
   diff=Math.atan2(Math.sin(diff),Math.cos(diff));
   if(placed&&Math.abs(diff)<=span.half+0.04){
    const def=trapTypeDef(placed.type);
    const src="Bẫy "+def.name,st=sourceStats(src);
    const dmg=trapDmg(def,placed.level);
    return{title:tr("TRAP_TITLE",{name:def.name,n:placed.level}),
     rows:[[trSource("Sát thương"),
       tr("TRAP_DAMAGE_PER_TICK",{n:fmtN(dmg),
        tick:fmtDecimal(TRAP_TICK)}),"dmg-magic"],
      [trSource("DPS"),
       tr("CARD_PER_SEC",{n:fmtN(st.dps)})],
      [trSource("Tổng sát thương"),fmtN(st.total)],
      [trSource("Số quái đã hạ"),fmtN(st.kills)]],
     desc:TRAP_EFFECT_TEXT[placed.type]||""};
   }
  }
 }
 return null;
}
function castlePauseTip(){
  const bow=castleBowStats(),bowSt=sourceStats("Lâu đài · Cung");
  const mouseSt=sourceStats("Chiêu chuột");
  const shieldMax=castleShieldMax();
  return{ring:{kind:"castle",id:"castle",x:CX,y:CY,r:bow.range},
   title:tr("CARD_CASTLE_LEVEL",{n:G.level}),
   rows:[[trSource("Máu"),fmtN(Math.ceil(G.hp))+" / "+fmtN(G.maxHp)],
    [trSource("Khiên"),shieldMax>0?fmtN(Math.ceil(G.shield))+" / "+fmtN(shieldMax):"-"],
    [trSource("Giáp"),fmtN(Math.ceil(G.armor||0))+" / "+fmtN(G.maxArmor||0)],
    [trSource("Hồi máu"),
     tr("CARD_PER_SEC",{n:fmtN(G.regen||0)})+
     (G.regenPct?tr("CARD_REGEN_PCT",
       {n:fmtDecimal(G.regenPct,2)}):"")],
    [trSource("Cung Lâu Đài")+" Lv"+bow.level,
     tr("CARD_BOW_ARROWS",{dmg:fmtN(bow.dmg),n:bow.arrows}),
     "dmg-phys"],
    [trSource("Tốc độ"),bow.hitsPerSec.toFixed(2)+"/s"],
    [trSource("Tầm đánh"),fmtN(bow.range)],
    [trSource("DPS cung"),
     tr("CARD_PER_SEC",{n:fmtN(bowSt.dps)})],
    [trSource("Quái cung đã hạ"),fmtN(bowSt.kills)],
    [trSource("Chiêu chuột"),
     tr("CARD_MOUSE_RING",{dmg:fmtN(G.mouseDmg),
      r:fmtN(G.mouseRadius)}),"dmg-magic"],
    [trSource("Tốc độ"),
     (G.mouseHitsPerSec||1.25).toFixed(2)+"/s"],
    [trSource("DPS chuột thực 10 giây"),
     tr("CARD_PER_SEC",{n:fmtN(mouseSt.dps)})],
    [trSource("Quái chuột đã hạ"),fmtN(mouseSt.kills)],
    [trSource("Tổng số quái đã hạ"),fmtN(G.kills)]],
   desc:""};
}
let pauseTipPinned=false;
function hidePauseTip(){pauseRangeHover=null;pauseTipPinned=false;
 const el=$("pauseTip");if(el){el.classList.add("hidden");el.classList.remove("pinned")}}
function showPauseTipAt(clientX,clientY,pin){
 const el=$("pauseTip");if(!el)return;
 if(!G||G.state!=="paused"){hidePauseTip();return}
 if(!pin&&pauseTipPinned)return;
 const p=toWorld(clientX,clientY);
 const data=pauseTipDataAt(p.x,p.y);
 if(!data){if(pin||!pauseTipPinned)hidePauseTip();return}
 pauseTipPinned=!!(pin&&data.sellTowerId);
 el.classList.toggle("pinned",pauseTipPinned);
 pauseRangeHover=data.ring||null;
 el.innerHTML="";
 const name=document.createElement("div");
 name.className="ptname";
 const titleSpan=document.createElement("span");
 titleSpan.innerHTML=kwHTML(data.title);
 name.appendChild(titleSpan);
 if(pauseTipPinned){
  const cls=document.createElement("button");
  cls.type="button";cls.className="ptclose";cls.textContent="✕";
  cls.onclick=e=>{e.stopPropagation();hidePauseTip()};
  name.appendChild(cls);
 }
 el.appendChild(name);
 data.rows.forEach(r=>{
  const row=document.createElement("div");row.className="ptrow";
  const a=document.createElement("span");a.innerHTML=kwHTML(r[0]);
  const b=document.createElement("b");b.innerHTML=kwHTML(r[1]);
  if(r[2])b.className=r[2];
  row.appendChild(a);row.appendChild(b);el.appendChild(row);
 });
 if(data.desc){
  const d=document.createElement("div");
  d.className="ptdesc";d.innerHTML=kwHTML(data.desc);el.appendChild(d);
 }
 if(data.sellTowerId){
  if(pauseTipPinned){
   const btn=document.createElement("button");
   btn.type="button";btn.className="ptsell";
   btn.textContent="💥 Phá Huỷ Tháp (+"+DESTROY_TOWER_GOLD+" vàng an ủi)";
   btn.onclick=e=>{e.stopPropagation();destroyTower(data.sellTowerId)};
   el.appendChild(btn);
  }else{
   const hint=document.createElement("div");
   hint.className="ptsell-hint";
   hint.textContent="Bấm vào Tháp để mở nút Phá Huỷ Tháp";
   el.appendChild(hint);
  }
 }
 el.classList.remove("hidden");
 const w=el.offsetWidth,h=el.offsetHeight;
 let left=clientX+18,top=clientY+18;
 if(left+w>innerWidth-8)left=clientX-w-18;
 if(top+h>innerHeight-8)top=innerHeight-h-8;
 el.style.left=Math.max(8,left)+"px";
 el.style.top=Math.max(8,top)+"px";
}

/* ---------------- CHIẾN TÍCH (0.1.26) ----------------
   Quyển sách dấu thẻ: Thành Tựu / Tướng / Tháp / Quái / Boss /
   Nâng Cấp. Khung sẵn theo đúng dữ liệu game hiện có; chi tiết
   từng mục bàn sau. Thành Tựu hiện số thật trong save. */
let bookTab="thanh-tuu";
const BOOK_PAGES={
 "thanh-tuu":{title:"Thành Tựu",hint:""},
 "tuong":{title:"Tướng",hint:"Chỉ hiện Tướng đã mở."},
 "thap":{title:"Tháp",hint:"Chỉ hiện tháp đã mở."},
 "quai":{title:"Quái",hint:"Chỉ hiện quái đã gặp."},
 "boss":{title:"Boss",hint:"Chỉ hiện Boss đã gặp."},
 "nang-cap":{title:"Nâng Cấp",hint:"Chỉ hiện hệ nâng cấp đã mở."},
 "cot-truyen":{title:"Cốt Truyện",hint:"Xem lại các đoạn mở đầu và hồi ức đã khám phá."}};
function bookCard(icon,name,sub,subClass){
 const card=document.createElement("div");card.className="bookcard";
 if(icon){
  const img=document.createElement("img");
  img.loading="lazy";img.decoding="async";img.src=assetURL(icon);img.alt="";
  card.appendChild(img);
 }else{
  const p=document.createElement("div");p.className="portrait";
  p.textContent="?";card.appendChild(p);
 }
 const b=document.createElement("b");b.innerHTML=kwHTML(name);card.appendChild(b);
 if(sub){const sm=document.createElement("small");sm.innerHTML=kwHTML(sub);if(subClass)sm.className=subClass;card.appendChild(sm)}
 return card;
}
/* thẻ Tướng/Tháp trong Chiến Tích (0.2.44, Ngài chốt):
   hai phần trình bày cùng một khung thẻ lớn, chữ rõ như
   nhau. Chỉ hiện đơn vị người chơi đã mở; hình Tiến hoá
   Lv10 và tên Tiến hoá chỉ hiện khi đơn vị đó đã đạt
   Lv10, chưa đạt thì chỉ dạng thường, không lộ trước. */
function bookMysteryCard(){
 const card=document.createElement("div");
 card.className="bookcard book-unk";
 card.innerHTML='<div class="book-q">?</div><b>???</b>';
 return card;
}
function bookUnitCard(kind,def){
 const openedLv=typeof bookOpenedLevel==="function"
  ?bookOpenedLevel(kind,def.id):0;
 if(openedLv<1)return bookMysteryCard();
 const card=document.createElement("div");
 card.className="bookcard "+(kind==="heroes"?"bookhero":"booktower");
 const forms=document.createElement("div");forms.className="evoforms";
 const levels=openedLv>=10?[1,10]:[1];
 levels.forEach(lv=>{
  const fig=document.createElement("figure");
  fig.className="evoform evoform-"+lv;
  const img=document.createElement("img");
  img.loading="lazy";img.decoding="async";
  img.src=assetURL(kind==="heroes"
   ?minionEvoAsset(def.id,lv):towerAssetPath(def.id,lv));
  if(kind==="heroes"&&def.id==="knight")img.className="evo-knight";
  img.alt=def.name+" Lv"+lv;
  const cap=document.createElement("figcaption");
  cap.textContent="Lv"+lv+(lv===10?" ★":"");
  fig.appendChild(img);fig.appendChild(cap);
  forms.appendChild(fig);
 });
 card.appendChild(forms);
 const b=document.createElement("b");b.textContent=def.name;
 card.appendChild(b);
 const sm=document.createElement("small");
 sm.className="rarity-"+unitTierKey(def);
 sm.textContent=unitTier(def).name+(openedLv>=10&&def.evo?" · "+def.evo.name:"");
 card.appendChild(sm);
 /* Chỉ số icon gọn — KHÔNG wall of text */
 const chips=document.createElement("div");
 chips.className="book-statrow";
 const hp=def.hp?("❤️ "+fmtBig(def.hp)):"";
 const dmg=def.dmg?("⚔️ "+fmtBig(def.dmg)):"";
 const rate=def.rate?("⚡ "+(1/Math.max(0.05,def.rate)).toFixed(1)+"/s"):"";
 const rng=def.range?("🎯 "+Math.round(def.range)):"";
 [hp,dmg,rate,rng].filter(Boolean).forEach(txt=>{
  const sp=document.createElement("span");sp.textContent=txt;chips.appendChild(sp);
 });
 card.appendChild(chips);
 return card;
}
function bookHeroCard(m){return bookUnitCard("heroes",m)}
function bookTowerCard(t){return bookUnitCard("towers",t)}
function bookEmptyNote(){
 const d=document.createElement("div");
 d.className="bookcard bookempty";
 const b=document.createElement("b");
 b.textContent=tr("BOOK_EMPTY");d.appendChild(b);
 return d;
}
function renderBook(tab){
 bookTab=BOOK_PAGES[tab]?tab:"thanh-tuu";
 document.querySelectorAll("[data-book-tab]").forEach(b=>{
  const on=b.dataset.bookTab===bookTab;
  b.classList.toggle("on",on);
  b.setAttribute("aria-selected",on?"true":"false");
 });
 const page=BOOK_PAGES[bookTab];
 if(typeof seedBookProgressFromLogs==="function")
  seedBookProgressFromLogs();
 $("bookTitle").textContent=page.title;
 $("bookHint").textContent=bookTab==="cot-truyen"?page.hint:tr(
  bookTab==="tuong"?"BOOK_HINT_HEROES":
  bookTab==="thap"?"BOOK_HINT_TOWERS":
  bookTab==="quai"?"BOOK_HINT_MONSTERS":
  bookTab==="boss"?"BOOK_HINT_BOSS":
  bookTab==="nang-cap"?"BOOK_HINT_UPGRADES":"BOOK_HINT_ACHIEVEMENTS");
 const body=$("bookBody");body.innerHTML="";
 if(bookTab==="cot-truyen"){
  const wrap=document.createElement("div");
  wrap.style.cssText="display:flex;flex-direction:column;gap:12px";
  const chapters=[
   {id:"prologue",title:"Chương 0 · Mở Đầu: Vương Quốc Gì Đó",desc:"6 khung truyện tranh mở đầu + yết kiến Nhà Vua - Ngèo Cực Ngèo.",unlocked:true},
   {id:"map2",title:"Chương 1 · Sa Mạc Gió Cát",desc:"Mở khóa khi chinh phục xong Map 1-3.",unlocked:typeof worldStageCompleted==="function"&&worldStageCompleted("1-3")},
   {id:"map3",title:"Chương 2 · Đỉnh Tuyết Vĩnh Cửu",desc:"Mở khóa khi chinh phục xong Map 2-3.",unlocked:typeof worldStageCompleted==="function"&&worldStageCompleted("2-3")}
  ];
  chapters.forEach(ch=>{
   const row=document.createElement("div");
   row.className="achstage-card"+(ch.unlocked?" done":"");
   row.style.cssText="display:flex;align-items:center;justify-content:space-between;gap:12px;padding:12px 14px";
   row.innerHTML=`<div><b style="font-family:var(--font-title);font-size:18px;color:#3d260e;display:block">${ch.title}</b><span style="font-size:13.5px;color:#6b4c24">${ch.desc}</span></div>`+
    (ch.unlocked
     ?`<div style="display:flex;gap:8px;flex-wrap:wrap;justify-content:flex-end;flex:0 0 auto">`+
      `<button class="mbtn" style="width:auto;min-height:42px;height:42px;padding:0 14px;font-size:14px;flex:0 0 auto" onclick="if(typeof openStoryIntro==='function'){openStoryIntro('comic')}">▶ Xem Lại</button>`+
      (ch.id==="prologue"?`<button class="mbtn primary" style="width:auto;min-height:42px;height:42px;padding:0 14px;font-size:14px;flex:0 0 auto" onclick="if(typeof replayOnboardingTutorial==='function'){replayOnboardingTutorial()}">🐱 Hướng Dẫn Lại</button>`:"")+
      `</div>`
     :`<span class="achstage-badge">🔒 Chưa mở</span>`);
   wrap.appendChild(row);
  });
  body.appendChild(wrap);
  return;
 }
 if(bookTab==="thanh-tuu"){
  const rec=save.recordWave||0;
  const recTxt=rec?tr("BOOK_RECORD_VALUE",
   {stage:Math.floor((rec-1)/10)+1,wave:((rec-1)%10)+1})
   :tr("BOOK_NO_RECORD");
  const banner=document.createElement("div");banner.className="recordbanner";
  banner.innerHTML='<span class="ric" aria-hidden="true"><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><g stroke="#33241a" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"><path d="M17.35 11L17.35 57" fill="none" stroke="#6f4525" stroke-width="4.4"/><circle cx="17.35" cy="11" r="3.22" fill="#f5b921"/><path d="M17.35 13.76 L49.55 19.74 L40.35 26.64 L49.55 32.85 L17.35 38.14Z" fill="#f5b921"/></g></svg></span>';
  const rtxt=document.createElement("div");
  const rlab=document.createElement("small");
  rlab.textContent=tr("BOOK_RECORD");
  const rval=document.createElement("b");rval.textContent=recTxt;
  rtxt.appendChild(rlab);rtxt.appendChild(rval);banner.appendChild(rtxt);
  body.appendChild(banner);
  const pStats=typeof playerStats==="function"?playerStats():{};
  const earned=pStats.resourcesEarned||{};
  /* Gọn tối đa: bỏ Số trận bắt đầu, Số trận thoát, số dư Vàng/LT/ĐĐ (đã có ở Menu) */
  const stats=document.createElement("div");stats.className="achstats";
  [[tr("BOOK_PLAY_TIME"),formatPlayDuration(pStats.playSeconds||0)],
   [tr("BOOK_VICTORIES"),fmtN(pStats.victories||0)],
   [tr("BOOK_TOTAL_GOLD_EARNED"),fmtN(earned.gold||0)],
   [tr("BOOK_TOTAL_GEMS_EARNED"),fmtN(earned.gems||0)],
   [tr("BOOK_TOTAL_SHARDS_EARNED"),fmtN(earned.shards||0)],
   [tr("BOOK_TOTAL_KILLS"),fmtN(pStats.kills||0)],
   [tr("BOOK_TOTAL_BOSS_KILLS"),fmtN(pStats.bossKills||0)],
   [tr("BOOK_LUCK"),chestLuckLevel()]].forEach(([lab,val])=>{
   const d=document.createElement("div");d.className="achstat";
   const sm=document.createElement("small");sm.textContent=lab;
   const b=document.createElement("b");b.textContent=val;
   d.appendChild(sm);d.appendChild(b);stats.appendChild(d);
  });
  body.appendChild(stats);
  /* Chỉ hiển thị các Màn / Tháp ĐÃ THẮNG (completed), không hiện sẵn màn chưa thắng */
  if(typeof WORLD_MAP_STAGES!=="undefined"&&typeof worldMapProgress==="function"){
   const wm=worldMapProgress();
   const byStage=new Map();
   WORLD_MAP_STAGES.forEach(def=>{
    const mKey=String(def.id||"1-1").split("-")[0]||String(def.stage||1);
    if(!byStage.has(mKey))byStage.set(mKey,[]);
    byStage.get(mKey).push(def);
   });
   const stageWrap=document.createElement("div");
   stageWrap.className="achstages";
   let anyStageWon=false;
   byStage.forEach((defs,mKey)=>{
    let doneCnt=0,mTime=0,mWin=0,mGold=0,mGems=0,mShards=0;
    const wonRows=[];
    defs.forEach(def=>{
     const r=(wm.stages&&wm.stages[def.id])||null;
     const done=!!(r&&r.completed);
     if(!done)return;
     doneCnt++;anyStageWon=true;
     const win=Math.max(1,Number(r.completions)||1);
     const tSec=Number(r.totalSeconds)||Number(r.bestSeconds)||0;
     const g=Number(r.gold)||0,gm=Number(r.gems)||0,sh=Number(r.shards)||0,kl=Number(r.kills)||0;
     mTime+=tSec;mWin+=win;mGold+=g;mGems+=gm;mShards+=sh;
     wonRows.push({def,win,tSec,g,gm,sh,kl});
    });
    if(!wonRows.length)return;
    const sec=document.createElement("div");
    sec.className="achstage-sec";
    mShards=Math.round(mShards*10)/10;
    const hd=document.createElement("div");
    hd.className="achstage-head";
    const hTitle=document.createElement("b");
    hTitle.textContent="Màn "+mKey+" ("+doneCnt+"/"+defs.length+" tháp)";
    const hSum=document.createElement("span");
    hSum.textContent="⏱ "+formatPlayDuration(mTime)+" · 🏆 "+fmtN(mWin)+" thắng · 🪙 "+fmtBig(mGold)+" · 💎 "+fmtBig(mGems)+" · ♦ "+(mShards%1?fmtDecimal(mShards):fmtBig(mShards));
    hd.appendChild(hTitle);hd.appendChild(hSum);
    sec.appendChild(hd);
    const grid=document.createElement("div");
    grid.className="achstage-grid";
    wonRows.forEach(x=>{
     const card=document.createElement("div");
     card.className="achstage-card done";
     const top=document.createElement("div");
     top.className="achstage-top";
     const nm=document.createElement("b");
     nm.textContent="Tháp "+x.def.id;
     const badge=document.createElement("span");
     badge.className="achstage-badge ok";
     badge.textContent="✓ Đã vượt";
     top.appendChild(nm);top.appendChild(badge);
     card.appendChild(top);
     const meta=document.createElement("div");
     meta.className="achstage-meta";
     const shTxt=x.sh%1?fmtDecimal(x.sh):fmtBig(x.sh);
     meta.innerHTML=
      "<span>⏱ "+formatPlayDuration(x.tSec)+"</span>"+
      "<span>🏆 "+fmtN(x.win)+" thắng</span>"+
      "<span>🪙 "+fmtBig(x.g)+"</span>"+
      "<span>💎 "+fmtBig(x.gm)+"</span>"+
      "<span>♦ "+shTxt+"</span>"+
      (x.kl>0?"<span>💀 "+fmtBig(x.kl)+"</span>":"");
     card.appendChild(meta);
     grid.appendChild(card);
    });
    sec.appendChild(grid);
    stageWrap.appendChild(sec);
   });
   if(anyStageWon)body.appendChild(stageWrap);
  }
  const slots=document.createElement("div");slots.className="achslots";
  const achievementRows=typeof playerAchievementRows==="function"
   ?playerAchievementRows():[];
  const achUnlocked=achievementRows.filter(r=>r.unlocked).length;
  const achTotal=achievementRows.length;
  const achBanner=document.createElement("div");
  achBanner.style.cssText="margin:0 0 10px;padding:9px 14px;border-radius:11px;background:rgba(245,185,33,.28);border:1.5px solid rgba(146,96,16,.58);color:#4a2c0c;font-weight:800;font-size:14.5px;text-align:center";
  achBanner.textContent="🏆 Đã đạt "+achUnlocked+"/"+achTotal+" Chiến Tích · +"+achUnlocked+"% Sát thương · +"+achUnlocked+"% Vàng";
  body.insertBefore(achBanner,body.firstChild);
  achievementRows.forEach(row=>{
   const d=document.createElement("div");
   d.className="achslot"+(row.unlocked?" unlocked":" locked");
   const star=document.createElement("span");star.className="star ach-ic";star.textContent=row.ic||"🏆";
   const name=document.createElement("b");name.className="achname";
   name.textContent=row.name;
   const desc=document.createElement("small");desc.className="achdesc";
   desc.textContent=row.description;
   const progress=document.createElement("div");
   progress.className="achprogress";
   const bar=document.createElement("i");
   bar.style.width=Math.min(100,row.progressPercent)+"%";
   progress.appendChild(bar);
   const meta=document.createElement("small");meta.className="achmeta";
   const currentText=row.metric==="playSeconds"
    ?formatPlayDuration(row.current):fmtN(row.current);
   const targetText=row.metric==="playSeconds"
    ?formatPlayDuration(row.target):fmtN(row.target);
   meta.textContent=(row.unlocked?"✔ ":"")+currentText+" / "+targetText;
   d.appendChild(star);d.appendChild(name);d.appendChild(desc);
   d.appendChild(progress);d.appendChild(meta);slots.appendChild(d);
  });
  if(!slots.children.length)slots.appendChild(bookEmptyNote());
  body.appendChild(slots);
  return;
 }
 const grid=document.createElement("div");
 grid.className="bookgrid"+
  (bookTab==="tuong"?" bookgrid-tuong":
   bookTab==="thap"?" bookgrid-thap":"");
 if(bookTab==="tuong")
  MINIONS.forEach(m=>{const c=bookHeroCard(m);if(c)grid.appendChild(c)});
 else if(bookTab==="thap")
  TOWERS.forEach(t=>{const c=bookTowerCard(t);if(c)grid.appendChild(c)});
 else if(bookTab==="quai")
  MONSTERS.forEach(m=>{
   if(bookOpenedLevel("monsters",m.id)<1){grid.appendChild(bookMysteryCard());return}
   const sub="❤️ "+fmtBig(m.hp||0)+" · ⚔️ "+fmtBig(m.dmg||0)+" · W"+(m.fromWave||1);
   grid.appendChild(bookCard(
    typeof monsterPortraitPath==="function"?monsterPortraitPath(m):("assets/chars/pg/"+m.id+"-portrait.png"),m.name,sub));
  });
 else if(bookTab==="boss")
  BOSSES.filter(b=>bookOpenedLevel("bosses",b.id)>=1)
   .forEach(b=>grid.appendChild(bookCard(b.img||null,b.name,
    (b.stageId?"Boss "+b.stageId:"Boss")+(b.hp?" · ❤️ "+fmtBig(b.hp):""))));
 else{
  /* Nâng Cấp: chỉ hệ nào đã có ít nhất một nút được nâng
     mới hiện; Nhân Phẩm chỉ hiện khi nút 003 đã mở.
     Nhánh Thần Thông đã xóa khỏi cây nên không còn thẻ. */
  const openedBranch=branch=>typeof SKILL_NODES!=="undefined"&&
   SKILL_NODES.some(n=>n.branch===branch&&
    ((save.skilltree||{})[n.id]||0)>=1);
  [["assets/icons/p_xp.svg",trSource("Chung"),openedBranch("chung")],
   ["assets/icons/p_castlebow.svg",trSource("Lâu Đài"),openedBranch("castle")],
   ["assets/icons/p_towerdmg.svg",trSource("Tháp Phụ"),openedBranch("towers")],
   ["assets/icons/p_miniondmg.svg",trSource("Tướng"),openedBranch("minions")],
   ["assets/icons/p_fate.svg",trSource("Nhân Phẩm"),
    ((save.skilltree||{}).n003||0)>=1]]
   .filter(row=>row[2])
   .forEach(([icon,name])=>grid.appendChild(bookCard(icon,name,"")));
 }
 if(!grid.children.length)grid.appendChild(bookEmptyNote());
 body.appendChild(grid);
}
function openBook(){
 renderBook(bookTab);show("help",true);
}
function askExit(){show("confirmExit",true)}
function doExit(){
 show("confirmExit",false);
 if(typeof awardRunGold==="function")awardRunGold(false);
 persist();
 try{window.close()}catch(e){}
 setTimeout(()=>{show("exitScreen",true)},250);
}
/* ---------------- SỰ KIỆN ---------------- */
function bindUI(){
 $("btnPlay").onclick=()=>{audioInit();sfx("click");startNextIncompleteRun()};
 $("btnUpgrades").onclick=()=>{audioInit();sfx("click");openUpgrades()};
 if($("btnWorldMap"))$("btnWorldMap").onclick=()=>{audioInit();sfx("click");openWorldMap("menu")};
 if($("btnUpWorldMap"))$("btnUpWorldMap").onclick=()=>{audioInit();sfx("click");openWorldMap("upgrades")};
 if($("btnUpThanThong"))$("btnUpThanThong").onclick=()=>{audioInit();sfx("click");if(typeof openThanThongModal==="function")openThanThongModal()};
 if($("btnMeoPactSkip"))$("btnMeoPactSkip").onclick=()=>{audioInit();sfx("click");if(typeof skipMeoPact==="function")skipMeoPact()};
 $("btnHelp").onclick=()=>{audioInit();sfx("click");openBook()};
 document.querySelectorAll("[data-book-tab]").forEach(b=>b.onclick=()=>{sfx("click");renderBook(b.dataset.bookTab)});
 $("btnSettings").onclick=()=>{audioInit();sfx("click");openSettings("menu")};
let editingSaveSlotId=3;
function renderSaveSlots(){
 if(typeof readSaveSlotInfo!=="function")return;
 const setBtn=$("btnSettingsSaveSlots");
 if(setBtn){
  const cur=readSaveSlotInfo(activeSaveSlot||3);
  setBtn.textContent="Slot "+cur.id+" · Quản lý";
  setBtn.title="Ô Lưu Dữ Liệu · Đang dùng Slot "+cur.id+" ("+cur.label+")";
 }
 const list=$("saveSlotsList");
 if(!list)return;
 list.innerHTML="";
 [1,2,3].forEach(slotId=>{
  const info=readSaveSlotInfo(slotId);
  const card=document.createElement("div");
  card.className="ss-card"+(info.active?" active":"");
  card.setAttribute("role","button");
  card.setAttribute("tabindex","0");
  const shTxt=info.shards%1?fmtDecimal(info.shards):fmtBig(info.shards);
  const metaTxt=info.exists
   ?("🪙 "+fmtBig(info.coins)+" · 💎 "+fmtBig(info.gems)+" · ♦ "+shTxt)
   :"Ô trống · Bấm để tạo tiến trình mới";
  card.innerHTML=
   '<div class="ss-info">'+
    '<div class="ss-top"><span class="ss-num">Slot '+slotId+'</span>'+
    (info.active?'<span class="ss-badge">Đang dùng</span>':"")+'</div>'+
    '<div class="ss-name"></div>'+
    '<div class="ss-meta">'+metaTxt+'</div>'+
   '</div>';
  card.querySelector(".ss-name").textContent=info.label;
  const editBtn=document.createElement("button");
  editBtn.type="button";editBtn.className="ss-edit";
  editBtn.title="Đổi tên / Quản lý Slot "+slotId;
  editBtn.textContent="✎";
  editBtn.onclick=e=>{e.stopPropagation();openSaveSlotModal(slotId)};
  card.appendChild(editBtn);
  const onPick=()=>{
   audioInit();sfx("click");
   if(!info.active&&typeof switchSaveSlot==="function")switchSaveSlot(slotId);
   show("saveSlotsPopup",false);
  };
  card.onclick=onPick;
  card.onkeydown=e=>{if(e.key==="Enter"||e.key===" "){e.preventDefault();onPick()}};
  list.appendChild(card);
 });
}
if($("btnSettingsSaveSlots"))$("btnSettingsSaveSlots").onclick=()=>{
 audioInit();sfx("click");
 renderSaveSlots();
 if(typeof initBaucua==="function")initBaucua();
 show("saveSlotsPopup",true);
};
function openSaveSlotModal(slotId){
 editingSaveSlotId=slotId;
 const info=readSaveSlotInfo(slotId);
 if($("saveSlotModalTitle"))$("saveSlotModalTitle").textContent="Quản Lý Slot "+slotId;
 if($("saveSlotModalInfo"))$("saveSlotModalInfo").textContent=info.exists
  ?("Hiện có: "+fmtN(info.coins)+" vàng · "+fmtN(info.gems)+" Linh Thạch · "+(info.shards%1?fmtDecimal(info.shards):fmtN(info.shards))+" Đá Đỏ"+(info.updatedAt?" · Cập nhật "+fmtSlotTimestamp(info.updatedAt):""))
  :"Ô lưu đang trống. Bạn có thể đặt tên hoặc sao chép tiến trình hiện tại vào đây.";
 if($("saveSlotInput"))$("saveSlotInput").value=info.customName||"";
 if($("btnSlotCopyHere"))$("btnSlotCopyHere").classList.toggle("hidden",info.active);
 show("saveSlotModal",true);
}
if($("btnSlotUseTime"))$("btnSlotUseTime").onclick=()=>{
 sfx("click");
 if($("saveSlotInput"))$("saveSlotInput").value=fmtSlotTimestamp(Date.now());
};
if($("btnSlotSaveName"))$("btnSlotSaveName").onclick=()=>{
 sfx("click");
 const v=($("saveSlotInput")?$("saveSlotInput").value:"").trim();
 if(typeof renameSaveSlot==="function")renameSaveSlot(editingSaveSlotId,v);
 show("saveSlotModal",false);
};
if($("btnSlotCopyHere"))$("btnSlotCopyHere").onclick=()=>{
 sfx("click");
 const v=($("saveSlotInput")?$("saveSlotInput").value:"").trim();
 if(typeof saveCurrentIntoSlot==="function")saveCurrentIntoSlot(editingSaveSlotId,v||null);
 show("saveSlotModal",false);
};
if($("btnSlotDelete"))$("btnSlotDelete").onclick=()=>{
 sfx("click");
 if(typeof clearSaveSlot==="function")clearSaveSlot(editingSaveSlotId);
 show("saveSlotModal",false);
};
renderSaveSlots();
if(typeof initBaucua==="function")initBaucua();
 $("btnCredits").onclick=()=>{audioInit();sfx("click");show("creditsScreen",true)};
 const openChangelog=()=>{audioInit();sfx("click");if(typeof renderChangelog==="function")renderChangelog();show("changelogScreen",true)};
 ["menuVersion","settingsVersion"].forEach(id=>{
  const el=$(id);if(!el)return;
  el.onclick=openChangelog;
  el.onkeydown=e=>{if(e.key==="Enter"||e.key===" "){e.preventDefault();openChangelog()}};
 });
 $("btnExit").onclick=()=>{audioInit();sfx("click");askExit()};
 $("btnUpPlay").onclick=()=>{sfx("click");startNextIncompleteRun()};
 $("btnUpMenu").onclick=()=>{sfx("click");toMenu()};
 const afterSummaryMaybeMap11Guide=(fallbackFn)=>{
  if(G&&G.pendingMap11Guide&&save&&!save.seenMap11Guide){
   G.pendingMap11Guide=false;
   openUpgrades();
   setTimeout(()=>{if(typeof startMap11WorldMapTutorial==="function")startMap11WorldMapTutorial()},280);
   return;
  }
  fallbackFn();
 };
 $("btnSumUp").onclick=()=>{sfx("click");afterSummaryMaybeMap11Guide(()=>openUpgrades())};
 $("btnSumPlay").onclick=()=>{sfx("click");afterSummaryMaybeMap11Guide(()=>startNextIncompleteRun())};
 $("btnSumMenu").onclick=()=>{sfx("click");afterSummaryMaybeMap11Guide(()=>toMenu())};
 $("btnSumContinue").onclick=()=>{sfx("click");afterSummaryMaybeMap11Guide(()=>continueStage())};
 $("btnPause").onclick=onPauseButton;
 $("rewardBtn").onclick=()=>{audioInit();openRewardChest()};
 $("btnPlaceCancel").onclick=()=>cancelPlacing();
 const toggleDpsBox=e=>{
  if(e)e.stopPropagation();
  const box=$("dpsBox");if(!box)return;
  box.classList.toggle("collapsed");
  const isCol=box.classList.contains("collapsed");
  const tg=$("dpsToggle");if(tg)tg.textContent=isCol?"+":"–";
  if(!isCol&&typeof renderDpsPanel==="function")renderDpsPanel(true);
  sfx("click");
 };
 if($("dpsToggle"))$("dpsToggle").onclick=toggleDpsBox;
 if($("dpsHead"))$("dpsHead").onclick=toggleDpsBox;
 $("btnLogJson").onclick=()=>{sfx("click");exportBalanceLog("summary")};
 if($("btnLogUpload"))$("btnLogUpload").onclick=e=>{sfx("click");if(typeof uploadBalanceLogOneClick==="function")uploadBalanceLogOneClick("summary",e.currentTarget)};
 /* xuất báo cáo JSON ngay trong Cài đặt: mở từ menu (chưa vào
    trận) vẫn xuất được lịch sử trận + tiến trình, mở lúc tạm
    dừng thì kèm trận đang chơi */
 $("btnSettingsLogJson").onclick=()=>{
  audioInit();sfx("click");exportBalanceLog("settings")};
 if($("btnSettingsLogUpload"))$("btnSettingsLogUpload").onclick=e=>{
  audioInit();sfx("click");if(typeof uploadBalanceLogOneClick==="function")uploadBalanceLogOneClick("settings",e.currentTarget)};
 /* Gift Code: bấm Nhận hoặc Enter trong ô nhập đều đổi mã */
 $("btnGiftCode").onclick=redeemGiftCode;
 $("giftCodeInput").addEventListener("keydown",e=>{
  if(e.key==="Enter"){e.preventDefault();redeemGiftCode()}
 });
 /* Reset lần chơi: mở hộp xác thực, giữ nút đỏ 2 giây mới
    reset thật; thả tay/Esc/bấm giữ lại đều hủy */
 $("btnResetRun").onclick=()=>{
  audioInit();sfx("click");cancelResetHold();
  show("confirmReset",true);$("btnResetCancel").focus()};
 $("btnResetCancel").onclick=()=>{
  cancelResetHold();show("confirmReset",false);sfx("click")};
 const holdBtn=$("btnResetHold");
 holdBtn.addEventListener("pointerdown",e=>{
  e.preventDefault();holdBtn.setPointerCapture(e.pointerId);
  startResetHold()});
 ["pointerup","pointercancel","lostpointercapture"].forEach(ev=>
  holdBtn.addEventListener(ev,cancelResetHold));
 holdBtn.addEventListener("keydown",e=>{
  if((e.key===" "||e.key==="Enter")&&!e.repeat){
   e.preventDefault();startResetHold()}});
 holdBtn.addEventListener("keyup",e=>{
  if(e.key===" "||e.key==="Enter")cancelResetHold()});
 holdBtn.addEventListener("contextmenu",e=>e.preventDefault());
 canvas.addEventListener("pointerdown",e=>{
  const p=toWorld(e.clientX,e.clientY);
  mouse.x=p.x;mouse.y=p.y;mouse.inside=true;
  if(G&&G.state==="placing")placeTowerAt(p.x,p.y);
 });
 /* bấm ra ngoài thẻ phần thưởng: ẩn rương xuống chọn sau,
    chơi tiếp; rương vẫn nằm trong hàng chờ, bấm nút rương mở lại */
 $("levelup").addEventListener("pointerdown",e=>{
  if(e.target.closest(".card")||e.target.closest("#btnDeferChest")||
   e.target.closest("#btnReroll")||e.target.closest("#btnBanCard")||
   e.target.closest("#banConfirmBar"))return;
  if(typeof deferRewardChest==="function")deferRewardChest();
 });
 $("btnDeferChest").onclick=()=>{
  if(typeof deferRewardChest==="function")deferRewardChest()};
 $("btnReroll").onclick=()=>{
  if(typeof rerollCardOptions==="function")rerollCardOptions()};
 $("btnSpeed").onclick=()=>{
  if(!G)return;
  if(typeof DEBUG_MODE!=="undefined"&&DEBUG_MODE){
   const steps=[1,2,5,10],i=steps.indexOf(G.gameSpeed||1);
   G.gameSpeed=steps[(i+1)%steps.length];
   if(typeof debugSyncPanel==="function")debugSyncPanel();
  }else{
   const boost=1+((typeof treeFx==="function"?
    treeFx().speedBoostPct:50)||50)/100;
   G.gameSpeed=G.gameSpeed>1?1:boost;
  }
  $("btnSpeed").textContent="x"+(+G.gameSpeed.toFixed(2));sfx("click")};
 $("btnResume").onclick=()=>pauseGame(false);
 $("btnPauseSettings").onclick=()=>openSettings("pause");
 $("btnPauseMenu").onclick=()=>{show("pause",false);awardRunGold(false);toMenu()};
 $("btnPauseExit").onclick=()=>askExit();
 $("btnExitYes").onclick=doExit;
 $("btnExitNo").onclick=()=>show("confirmExit",false);
 $("btnExitBack").onclick=()=>{show("exitScreen",false);toMenu()};
 document.querySelectorAll("[data-close]").forEach(b=>{
  b.onclick=()=>{show(b.dataset.close,false);sfx("click")};
 });
 /* Bấm ra vùng nền ngoài để đóng Chiến Tích, Cài Đặt & Credits */
 ["help","settings","creditsScreen"].forEach(mid=>{
  const ov=$(mid);
  if(ov)ov.addEventListener("click",e=>{if(e.target===ov){show(mid,false);sfx("click")}});
 });
 [["setMusic","music"],["setSfx","sfx"],["setShake","shake"],
  ["setChestInstant","chestInstant"],["setChestAuto","chestAuto"],["setShowFps","showFps"]].forEach(([id,key])=>{
  $(id).onclick=()=>{
   audioInit();save.settings[key]=!save.settings[key];persist();syncSettings();sfx("click");
   /* vừa bật tự mở rương: rương lên cấp đang chờ mở ngay */
   if(key==="chestAuto"&&save.settings.chestAuto&&G&&
    !G.pausedFlag&&G.state==="playing")maybeAutoOpenChest();
  };
 });
 /* chọn ngôn ngữ (0.1.84): đổi ngay toàn game, lưu vào
    save.settings.language, kể cả đang tạm dừng giữa trận */
 document.querySelectorAll("[data-language]").forEach(b=>{
  b.onclick=()=>{
   audioInit();
   setLocale(b.dataset.language);
   sfx("click");
  };
 });
 /* chọn chỉnh xa gần: lưu ngay và áp dụng ngay trên cả máy
    tính lẫn điện thoại, kể cả đang tạm dừng giữa trận
    (resize dời thực thể theo tâm mới) */
 document.querySelectorAll("[data-mobile-view]").forEach(b=>{
  b.onclick=()=>{
   audioInit();
   save.settings.mobileView=b.dataset.mobileView;
   persist();resize();syncSettings();sfx("click");
  };
 });
 /* chọn đồ họa: lưu ngay, áp dụng ngay (độ phân giải + hiệu
    ứng), kể cả đang tạm dừng giữa trận */
 document.querySelectorAll("[data-graphics]").forEach(b=>{
  b.onclick=()=>{
   audioInit();
   save.settings.graphics=b.dataset.graphics;
   if(typeof DPR_SCALE!=="undefined"){DPR_SCALE=1}
   if(typeof dprStep!=="undefined"){dprStep=0}
   persist();resize();syncSettings();sfx("click");
  };
 });
 /* thanh trượt tỉ lệ UI 5 mốc 100/125/150/175/200%: lưu ngay,
    áp dụng ngay cả khi đang tạm dừng giữa trận */
 (function bindUiScaleSlider(){
  const inp=$("setUiScale");if(!inp)return;
  const steps=["small","s125","default","s175","large"];
  const labels=["100%","125%","150%","175%","200%"];
  inp.addEventListener("input",()=>{
   audioInit();
   const idx=clamp(Math.round(Number(inp.value))||0,0,steps.length-1);
   save.settings.uiScale=steps[idx];
   const lab=$("uiScaleVal");if(lab)lab.textContent=labels[idx];
   persist();applyUiScale();
  });
  inp.addEventListener("change",()=>{sfx("click")});
 })();
 /* thanh kéo âm lượng nhạc/SFX 0-10 (mặc định 5): kéo tới
    đâu nghe tới đó, thả tay nghe thử một tiếng click SFX */
 [["setMusicVol","musicVol","musicVolVal"],
  ["setSfxVol","sfxVol","sfxVolVal"]].forEach(([id,key,vid])=>{
  const inp=$(id);if(!inp)return;
  inp.addEventListener("input",()=>{
   audioInit();
   save.settings[key]=clamp(Math.round(Number(inp.value))||0,0,10);
   const lab=$(vid);if(lab)lab.textContent=save.settings[key];
   persist();applyAudioVolumes();
  });
  inp.addEventListener("change",()=>{
   if(key==="sfxVol")sfx("click");
  });
 });
 /* xoay màn hình / đổi khổ cửa sổ khi Cài đặt đang mở:
    đồng bộ lại hàng chỉnh xa gần và tỉ lệ UI theo layout mới */
 window.addEventListener("resize",syncSettings);
 window.addEventListener("keydown",e=>{
  /* đang gõ trong ô nhập (Gift Code): phím chữ/số/Space là
     gõ mã, không tung skill, không tạm dừng; Esc rời ô nhập */
  if(e.target&&(e.target.tagName==="INPUT"||
   e.target.tagName==="TEXTAREA"||e.target.isContentEditable)){
   if(e.key==="Escape")e.target.blur();
   return;
  }
  /* Space: tạm dừng / tiếp tục trên PC */
  if(e.code==="Space"||e.key===" "){
   if(screen==="game"&&G&&(G.state==="playing"||G.state==="paused")){
    e.preventDefault();
    if(!e.repeat){audioInit();pauseGame(G.state==="playing")}
   }
   return;
  }
  /* phím skill 1–5 chỉ tung skill tại mục tiêu chuột hiện tại,
     tuyệt đối không di chuyển mục tiêu chuột */
  /* phím 1–3 kích hoạt Thần Thông mới (3 ô trang bị) */
  if(screen==="game"&&G&&G.state==="playing"&&e.key>="1"&&e.key<="3"){
   if(typeof castThanThong==="function"&&castThanThong(Number(e.key)-1))return;
  }
  if(SKILLS_1_5_ENABLED&&e.key>="1"&&e.key<="5"){audioInit();castSkill(SKILLS[Number(e.key)-1].id)}
  else if(e.key==="Escape"||e.key.toLowerCase()==="p"){
   if(G&&G.state==="placing")cancelPlacing();
   else if(G&&G.openChest&&!$("levelup").classList.contains("hidden")&&
    typeof deferRewardChest==="function"&&deferRewardChest()){}
   else if(!$("help").classList.contains("hidden"))show("help",false);
   else if($("vnTutOverlay")&&!$("vnTutOverlay").classList.contains("hidden")){if(typeof stopVnTutorial==="function")stopVnTutorial()}
   else if($("relicsModal")&&!$("relicsModal").classList.contains("hidden")){if(typeof relicRollBusy==="undefined"||!relicRollBusy)show("relicsModal",false)}
   else if($("missionsModal")&&!$("missionsModal").classList.contains("hidden"))show("missionsModal",false);
   else if($("resonanceModal")&&!$("resonanceModal").classList.contains("hidden"))show("resonanceModal",false);
   else if(!$("thanThongModal").classList.contains("hidden"))show("thanThongModal",false);
   else if(!$("bcGuideModal").classList.contains("hidden"))show("bcGuideModal",false);
   else if(!$("bcPoorModal").classList.contains("hidden"))show("bcPoorModal",false);
   else if(!$("baucuaModal").classList.contains("hidden")){if(typeof bcCloseModal==="function")bcCloseModal()}
   else if(!$("saveSlotModal").classList.contains("hidden"))show("saveSlotModal",false);
   else if(!$("saveSlotsPopup").classList.contains("hidden"))show("saveSlotsPopup",false);
   else if(!$("changelogScreen").classList.contains("hidden"))show("changelogScreen",false);
   else if(!$("creditsScreen").classList.contains("hidden"))show("creditsScreen",false);
   else if(!$("confirmReset").classList.contains("hidden")){
    cancelResetHold();show("confirmReset",false)}
   else if(!$("confirmExit").classList.contains("hidden"))show("confirmExit",false);
   else if(!$("settings").classList.contains("hidden"))show("settings",false);
   else if(G&&G.state==="paused")pauseGame(false);
   else if(G&&G.state==="playing")pauseGame(true);
  }
 });
 const setMouse=e=>{
  const t=e.touches?e.touches[0]:e;
  if(t){
   const p=toWorld(t.clientX,t.clientY);
   mouse.x=p.x;mouse.y=p.y;mouse.inside=true;
   if(G&&G.state==="placing")updatePlaceHoverCursor();
  }
 };
 /* Chỉ rê/bấm trên bản đồ mới đổi mục tiêu chuột. Rê qua hoặc bấm
    thanh skill hay nút HUD không kéo mục tiêu khỏi
    vị trí đang đánh trên bản đồ. */
 const onBattlefield=e=>e.target===canvas;
 window.addEventListener("pointermove",e=>{
  if(onBattlefield(e))setMouse(e);
  if(G&&G.state==="paused"&&e.target===canvas)
   showPauseTipAt(e.clientX,e.clientY);
 },{passive:true});
 window.addEventListener("pointerdown",e=>{
  if(onBattlefield(e))setMouse(e);
  if(G&&G.state==="paused"&&e.target===canvas)
   showPauseTipAt(e.clientX,e.clientY,true);
  audioInit();
 },{passive:true});
 canvas.addEventListener("touchmove",e=>{setMouse(e);e.preventDefault()},{passive:false});
 /* lăn chuột trong trận chỉnh xa/gần trực tiếp (0.1.82): lăn
    lên = gần hơn, lăn xuống = xa hơn, qua đúng 3 mốc của
    Cài đặt và lưu lại; chặn cuộn trang, mỗi nấc cách nhau
    180ms để một cú lăn dài không nhảy qua mốc. */
 let viewWheelAt=0;
 canvas.addEventListener("wheel",e=>{
  if(screen!=="game"||!G)return;
  e.preventDefault();
  const now=performance.now();
  if(now-viewWheelAt<180||!e.deltaY)return;
  const order=["far","balanced","near"];
  const i=order.indexOf(mobileViewKey());
  const next=order[clamp(i+(e.deltaY<0?1:-1),0,order.length-1)];
  if(next===mobileViewKey())return;
  viewWheelAt=now;
  save.settings.mobileView=next;
  persist();resize();syncSettings();
 },{passive:false});
 window.addEventListener("contextmenu",e=>{if(screen==="game")e.preventDefault()});
}

/* ==================== KHIÊU KHÍCH / TĂNG LƯỢNG QUÁI (v0.2.82) ==================== */
function syncSwarmControls(){
 const maxLv=typeof swarmMaxLevel==="function"?swarmMaxLevel():0;
 if(maxLv>0&&save.swarmLevel==null){save.swarmLevel=maxLv;save.swarmEnabled=true}
 const curLv=clamp(Math.floor(save.swarmLevel||0),0,maxLv);
 if(save.swarmLevel!==curLv)save.swarmLevel=curLv;
 const on=!!save.swarmEnabled&&curLv>0&&maxLv>0;
 const pct=on?curLv*20:0;
 ["swarmWorldCtrl","swarmUpCtrl"].forEach(id=>{
  const box=$(id);if(!box)return;
  box.classList.toggle("hidden",maxLv<=0);
  if(maxLv<=0)return;
  const tg=box.querySelector("[data-sw-toggle]");
  const dec=box.querySelector('[data-sw-delta="-1"]');
  const inc=box.querySelector('[data-sw-delta="1"]');
  const txt=box.querySelector("[data-sw-text]");
  if(tg){
   tg.textContent=on?"🔥 Khiêu Khích: BẬT":"🔥 Khiêu Khích: TẮT";
   tg.classList.toggle("on",on);
  }
  if(dec)dec.disabled=curLv<=0;
  if(inc)inc.disabled=curLv>=maxLv;
  if(txt){
   txt.textContent=on
    ?("Đang bật: +"+pct+"% lượng quái (Lv"+curLv+"/"+maxLv+")")
    :("Đang tắt (+0% · Đã mở Lv"+maxLv+")");
  }
 });
}
document.addEventListener("click",e=>{
 const tg=e.target&&e.target.closest&&e.target.closest("[data-sw-toggle]");
 if(tg){
  const maxLv=typeof swarmMaxLevel==="function"?swarmMaxLevel():0;
  if(maxLv<=0)return;
  if(!save.swarmEnabled){
   save.swarmEnabled=true;
   if((save.swarmLevel||0)<=0)save.swarmLevel=1;
  }else{
   save.swarmEnabled=false;
  }
  persist();syncSwarmControls();sfx("click");
  return;
 }
 const st=e.target&&e.target.closest&&e.target.closest("[data-sw-delta]");
 if(st){
  const maxLv=typeof swarmMaxLevel==="function"?swarmMaxLevel():0;
  if(maxLv<=0)return;
  const delta=Number(st.dataset.swDelta)||0;
  const next=clamp(Math.floor(save.swarmLevel||0)+delta,0,maxLv);
  save.swarmLevel=next;
  save.swarmEnabled=next>0;
  persist();syncSwarmControls();sfx("click");
 }
});
setTimeout(syncSwarmControls,80);

if($("btnUpRelics"))$("btnUpRelics").onclick=()=>{if(typeof openRelicsModal==="function")openRelicsModal()};
if($("btnRelicsClose"))$("btnRelicsClose").onclick=()=>show("relicsModal",false);
if($("btnUpMissions"))$("btnUpMissions").onclick=()=>{audioInit();sfx("click");if(typeof openMissionsModal==="function")openMissionsModal("all")};
if($("btnMissionsClose"))$("btnMissionsClose").onclick=()=>show("missionsModal",false);
if($("btnBanCard"))$("btnBanCard").onclick=()=>{if(typeof toggleBanCardMode==="function")toggleBanCardMode()};
if($("btnBanConfirm"))$("btnBanConfirm").onclick=()=>{if(typeof confirmPendingBan==="function")confirmPendingBan()};
if($("btnBanCancel"))$("btnBanCancel").onclick=()=>{if(typeof cancelPendingBan==="function")cancelPendingBan()};

/* ==================== CẤM THẺ TRONG TRẬN ("Tao nghỉ chơi với mày" - 025) ==================== */
function cardBanMaxSlots(){
 if(typeof nodeLv==="function")return clamp(nodeLv("025"),0,5);
 if(typeof treeFx==="function"){
  const fx=treeFx();
  if(fx&&typeof fx.cardBanMax==="number")return clamp(fx.cardBanMax,0,5);
 }
 const st=typeof save!=="undefined"&&save&&save.skilltree;
 const lv=Number((st&&(st["025"]||st.n025))||0);
 return clamp(Math.floor(lv),0,5);
}
function isCardBanned(kind,id){
 if(!kind||!id||typeof G==="undefined"||!G||!G.bannedInRun)return false;
 return !!G.bannedInRun[kind+":"+id];
}
function syncBanCardsButton(){
 /* Giữ hàm trống tương thích ngược khi nâng cây kỹ năng; nút cấm thẻ nằm trong trận (#btnBanCard) */
}
