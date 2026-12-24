/* ============================================================
   19-settings-events.js: Cài đặt, tạm dừng, thoát game, sự kiện chuột/phím/nút
   Game Tháp Nâng Cấp · module classic script, nạp theo thứ tự số
   ============================================================ */
"use strict";
/* ---------------- CÀI ĐẶT / TẠM DỪNG / THOÁT ---------------- */
let settingsReturn=null;
function syncSettings(){
 const map=[["setMusic","music"],["setSfx","sfx"],["setShake","shake"],
  ["setChestInstant","chestInstant"],["setChestAuto","chestAuto"]];
 map.forEach(([id,key])=>{
  const b=$(id);if(!b)return;
  b.textContent=save.settings[key]?tr("COMMON_ON"):tr("COMMON_OFF");
  b.classList.toggle("on",!!save.settings[key]);
 });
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
 /* tỉ lệ UI trong trận (0.1.47): chỉ bản PC mới hiện hàng
    100/125/150/175/200%, mặc định 150%; điện thoại ẩn hẳn và
    HUD giữ nguyên. Áp dụng ngay cả khi đang tạm dừng. */
 const uiRow=$("pcUiRow");
 if(uiRow){
  uiRow.classList.toggle("hidden",isMobileLayout());
  const key=uiScaleKey();
  uiRow.querySelectorAll("[data-ui-scale]").forEach(b=>{
   const on=b.dataset.uiScale===key;
   b.classList.toggle("on",on);
   b.setAttribute("aria-pressed",on?"true":"false");
  });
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
   Tạm có 1 mã NguyeZ: +10.000 vàng, +1.000 Linh Thạch,
   +10 Mảnh Vỡ Tinh Thể. Thêm mã mới chỉ thêm 1 dòng vào
   bảng dưới, khóa ghi thường (lowercase). */
const GIFT_CODES={
 nguyez:{coins:10000,gems:1000,shards:10}};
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
 if(save.giftCodes[code]){
  giftCodeMsg(tr("GIFT_CLAIMED"),false);
  sfx("click");return;
 }
 save.coins=(save.coins||0)+reward.coins;
 addLifetimeGold(reward.coins); /* vàng Gift Code cũng là vàng đã nhận */
 save.gems=(save.gems||0)+reward.gems;
 save.shards=(save.shards||0)+reward.shards;
 save.giftCodes[code]=true;
 persist();menuStats();
 inp.value="";
 giftCodeMsg(tr("GIFT_REWARD",{coins:fmtN(reward.coins),
  gems:fmtN(reward.gems),shards:fmtN(reward.shards)}),true);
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
  shards:0,recordWave:0,recordStage:0,runs:0,meta:{},tree:{},
  workshop:{},labs:{done:{},queue:null},
  cards:{owned:{},equipped:[]},uw:{unlocked:{},levels:{}},
  tier:1,maxTier:1,skilltree:{},tree58:true,giftCodes:{},
  goldReset0138:true,fullReset0138:true,fullReset0141:true,
  moneyReset092:true,moneyReset094:true,fullReset095:true,
  settings});
 delete save.stones;
 if(typeof treeBonusCache!=="undefined")treeBonusCache=null;
 /* cây về ẩn hết, chỉ còn nút Lâu Đài chờ mở 50 vàng */
 if(typeof resetTreeRevealState==="function")resetTreeRevealState();
 try{localStorage.removeItem(RUN_LOG_KEY)}catch(e){}
 persist();
}
function resetPlaythrough(){
 wipePlayerProgress();
 cancelResetHold();
 show("confirmReset",false);show("settings",false);
 show("pause",false);hidePauseTip();
 toMenu();syncSettings();menuStats();
 sfx("level");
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
  /* ẩn nút rương chờ ngay khi pause, không cho mở rương lúc
     pause (nguyên nhân game tự chạy lại sau khi chọn rương) */
  updateRewardBtn();sfx("click");
 }else if(!on&&G.state==="paused"){
  G.pausedFlag=false;show("pause",false);hidePauseTip();sfx("click");
  if(G.pendingPicks>0){openLevelUp();return}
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
 ice:"Rút máu băng + chậm nhẹ 20% (tối đa 28%; boss một nửa) theo thời gian ảnh hưởng bẫy: 3 giây, +1 giây/cấp bẫy, không giữ quái tại bẫy",
 fire:"Đốt máu theo thời gian ảnh hưởng bẫy: 3 giây, +1 giây/cấp bẫy",
 poison:"Độc rút máu theo thời gian ảnh hưởng bẫy: 3 giây, +1 giây/cấp bẫy + đốt giáp của quái (tối đa 24 điểm, boss 12)",
 lightning:"Sét giật lan 2 quái gần ở 60% sát thương + đốt điện theo thời gian ảnh hưởng bẫy: 3 giây, +1 giây/cấp bẫy, không choáng giữ quái",
 light:"Xóa buff tốc độ/giáp của quái, bùng sát thương xuyên giáp khi xóa được buff, đốt máu 3 giây, +1 giây/cấp bẫy"};
const TRAP_SECTOR_NAMES=["12h–3h","3h–6h","6h–9h","9h–12h"];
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
    rows:[[trSource("Phân cấp"),unitTier(mn.def).name,"rarity-"+unitTierKey(mn.def)],
     [trSource("Lột xác"),isEvolvedMinion(mn)?trSource("Tiến hoá cuối"):unitStageLabel(mn.level)],
     [trSource("Máu"),fmtN(Math.ceil(mn.hp))+" / "+fmtN(mn.maxHp)],
     [trSource("Giáp"),fmtN(Math.ceil(mn.armor||0))+" / "+fmtN(mn.maxArmor||0)],
     [trSource("Sát thương"),mn.def.dmg
      ?tr("CARD_PER_HIT",{n:fmtN(dmg)}):trSource("Hồi máu"),
      mn.def.dmg?(mn.def.dmgType==="physical"?"dmg-phys":mn.def.dmgType==="mixed"?"dmg-mixed":"dmg-magic"):""],
     [trSource("DPS lý thuyết"),mn.def.dmg
      ?tr("CARD_PER_SEC",{n:fmtN(dmg/mn.def.rate)}):"-"],
     [trSource("DPS thực 10 giây"),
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
   const theo=t.def.behavior==="beam"?dmg*2.2
    :t.def.behavior==="heal"?0:dmg/t.def.rate;
   return{ring:{kind:"tower",id:t.def.id,x:t.x,y:t.y,r:towerRange(t)},
    title:t.def.name+" · Lv"+t.level+
     (isEvolvedTower(t)&&t.def.evo?" · "+t.def.evo.name:""),
    rows:[[trSource("Phân cấp"),unitTier(t.def).name,"rarity-"+unitTierKey(t.def)],
     [trSource("Lột xác"),unitStageLabel(t.level)],
     [trSource("Máu"),fmtN(Math.ceil(t.hp))+" / "+fmtN(t.maxHp)],
     [trSource("Giáp"),fmtN(Math.ceil(t.armor||0))+" / "+fmtN(t.maxArmor||0)],
     [trSource("Sát thương"),t.def.dmg
      ?tr("CARD_PER_HIT",{n:fmtN(dmg)}):trSource("Hỗ trợ"),
      t.def.dmg?(t.def.dmgType==="physical"?"dmg-phys":t.def.dmgType==="mixed"?"dmg-mixed":"dmg-magic"):""],
     [trSource("DPS lý thuyết"),t.def.dmg
      ?tr("CARD_PER_SEC",{n:fmtN(theo)}):"-"],
     [trSource("DPS thực 10 giây"),
      tr("CARD_PER_SEC",{n:fmtN(st.dps)})],
     [trSource("Tổng sát thương"),fmtN(st.total)],
     [trSource("Số quái đã hạ"),fmtN(st.kills)],
     [trSource("Tốc độ"),(((typeof towerRateMulFor==="function"
        ?towerRateMulFor(t.def):1)/t.def.rate).toFixed(2)+"/s")],
     [trSource("Tầm đánh"),fmtN(towerRange(t))]],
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
      [trSource("DPS lý thuyết"),
       tr("TRAP_DPS",{n:fmtN(dmg/TRAP_TICK)})],
      [trSource("DPS thực 10 giây"),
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
    [trSource("DPS cung lý thuyết"),
     tr("CARD_PER_SEC",{n:fmtN(bow.dmg*bow.arrows/bow.rate)})],
    [trSource("DPS cung thực 10 giây"),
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
function hidePauseTip(){pauseRangeHover=null;
 const el=$("pauseTip");if(el)el.classList.add("hidden")}
function showPauseTipAt(clientX,clientY){
 const el=$("pauseTip");if(!el)return;
 if(!G||G.state!=="paused"){hidePauseTip();return}
 const p=toWorld(clientX,clientY);
 const data=pauseTipDataAt(p.x,p.y);
 if(!data){hidePauseTip();return}
 pauseRangeHover=data.ring||null;
 el.innerHTML="";
 const name=document.createElement("div");
 name.className="ptname";name.innerHTML=kwHTML(data.title);el.appendChild(name);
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
 "tuong":{title:"Tướng",hint:"10 Tướng · Lv1 dạng thường · Lv5 Lột xác I · Lv10 Lột xác II."},
 "thap":{title:"Tháp",hint:"Các loại tháp đã ghi vào sách."},
 "quai":{title:"Quái",hint:"18 chủng quái màn 1 · mở dần wave 1-5."},
 "boss":{title:"Boss",hint:"Boss đã ghi vào sách."},
 "nang-cap":{title:"Nâng Cấp",hint:"Các hệ nâng cấp đã ghi vào sách."}};
function bookCard(icon,name,sub,subClass){
 const card=document.createElement("div");card.className="bookcard";
 if(icon){
  const img=document.createElement("img");
  img.src=assetURL(icon);img.alt="";
  if(/^assets\/towers\//.test(icon))img.className="tower-img";
  card.appendChild(img);
 }else{
  const p=document.createElement("div");p.className="portrait";
  p.textContent="?";card.appendChild(p);
 }
 const b=document.createElement("b");b.innerHTML=kwHTML(name);card.appendChild(b);
 if(sub){const sm=document.createElement("small");sm.innerHTML=kwHTML(sub);if(subClass)sm.className=subClass;card.appendChild(sm)}
 return card;
}
/* thẻ Tướng trong sổ tay (0.1.43): đủ 3 hình assets Lv1/5/10
   cạnh nhau, to dần đúng mốc như 3 ảnh đã duyệt, ghi tên tiến
   hoá Lv10 dưới tên Tướng */
function bookHeroCard(m){
 const card=document.createElement("div");
 card.className="bookcard bookhero";
 const forms=document.createElement("div");forms.className="evoforms";
 [1,5,10].forEach(lv=>{
  const fig=document.createElement("figure");
  fig.className="evoform evoform-"+lv;
  const img=document.createElement("img");
  img.src=assetURL(minionEvoAsset(m.id,lv));
  if(m.id==="knight")img.className="evo-knight";
  img.alt=m.name+" Lv"+lv;
  const cap=document.createElement("figcaption");
  cap.textContent="Lv"+lv+(lv===5?tr("BOOK_EVO_1"):
   lv===10?tr("BOOK_EVO_2"):"");
  fig.appendChild(img);fig.appendChild(cap);
  forms.appendChild(fig);
 });
 card.appendChild(forms);
 const b=document.createElement("b");b.textContent=m.name;
 card.appendChild(b);
 const sm=document.createElement("small");
 sm.className="rarity-"+unitTierKey(m);
 sm.textContent=unitTier(m).name+
  (m.evo?" · Lv10 "+m.evo.name:"");
 card.appendChild(sm);
 return card;
}
function renderBook(tab){
 bookTab=BOOK_PAGES[tab]?tab:"thanh-tuu";
 document.querySelectorAll("[data-book-tab]").forEach(b=>{
  const on=b.dataset.bookTab===bookTab;
  b.classList.toggle("on",on);
  b.setAttribute("aria-selected",on?"true":"false");
 });
 const page=BOOK_PAGES[bookTab];
 $("bookTitle").textContent=page.title;
 $("bookHint").textContent=page.hint;
 const body=$("bookBody");body.innerHTML="";
 if(bookTab==="thanh-tuu"){
  /* Ky luc chi hien trong Chien Tich (0.1.60, Ngai chot):
     banner rieng tren cung trang Thanh Tuu, du lieu that
     tu save.recordWave; menu chinh khong con o Ky luc. */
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
  const stats=document.createElement("div");stats.className="achstats";
  [[tr("BOOK_RUNS_PLAYED"),fmtN(save.runs||0)],
   [tr("CURRENCY_GOLD"),fmtN(save.coins||0)],
   [tr("CURRENCY_GEMS"),fmtN(save.gems||0)],
   [tr("CURRENCY_SHARDS"),fmtN(save.shards||0)],
   [tr("BOOK_LUCK"),chestLuckLevel()]].forEach(([lab,val])=>{
   const d=document.createElement("div");d.className="achstat";
   const sm=document.createElement("small");sm.textContent=lab;
   const b=document.createElement("b");b.textContent=val;
   d.appendChild(sm);d.appendChild(b);stats.appendChild(d);
  });
  body.appendChild(stats);
  const slots=document.createElement("div");slots.className="achslots";
  for(let i=0;i<8;i++){
   const d=document.createElement("div");d.className="achslot";
   const star=document.createElement("span");star.className="star";star.innerHTML='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><g stroke="#33241a" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"><polygon points="32.0,8.0 38.3,23.3 54.8,24.6 42.3,35.3 46.1,51.4 32.0,42.8 17.9,51.4 21.7,35.3 9.2,24.6 25.7,23.3" fill="#ffd23c" /></g></svg>';
   const sm=document.createElement("small");
   sm.textContent=tr("BOOK_ACH_SLOT");
   d.appendChild(star);d.appendChild(sm);slots.appendChild(d);
  }
  body.appendChild(slots);
  return;
 }
 const grid=document.createElement("div");
 grid.className="bookgrid"+(bookTab==="tuong"?" bookgrid-tuong":"");
 if(bookTab==="tuong")
  MINIONS.forEach(m=>grid.appendChild(bookHeroCard(m)));
 else if(bookTab==="thap")
  TOWERS.forEach(t=>grid.appendChild(bookCard(
   towerAssetPath(t.id,1),t.name,unitTier(t).name,"rarity-"+unitTierKey(t))));
 else if(bookTab==="quai")
  MONSTERS.forEach(m=>grid.appendChild(bookCard(
   "assets/chars/pg/"+m.id+"-portrait.png",m.name,
   (m.code?m.code+" · ":"")+"Wave "+m.fromWave)));
 else if(bookTab==="boss")
  BOSSES.forEach(b=>grid.appendChild(bookCard(null,b.name,"Boss")));
 else
  [["assets/icons/p_xp.svg",trSource("Chung")],
   ["assets/icons/p_castlebow.svg",trSource("Lâu Đài")],
   ["assets/icons/p_towerdmg.svg",trSource("Tháp Phụ")],
   ["assets/icons/p_miniondmg.svg",trSource("Tướng")],
   ["assets/icons/p_storm.svg",trSource("Thần Thông")],
   ["assets/icons/p_fate.svg",trSource("Nhân Phẩm")]].forEach(([icon,name])=>
   grid.appendChild(bookCard(icon,name,"")));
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
 $("btnPlay").onclick=()=>{audioInit();sfx("click");startRun(1)};
 $("btnUpgrades").onclick=()=>{audioInit();sfx("click");openUpgrades()};
 $("btnHelp").onclick=()=>{audioInit();sfx("click");openBook()};
 document.querySelectorAll("[data-book-tab]").forEach(b=>b.onclick=()=>{sfx("click");renderBook(b.dataset.bookTab)});
 $("btnSettings").onclick=()=>{audioInit();sfx("click");openSettings("menu")};
 $("btnCredits").onclick=()=>{audioInit();sfx("click");show("creditsScreen",true)};
 $("btnExit").onclick=()=>{audioInit();sfx("click");askExit()};
 $("btnUpPlay").onclick=()=>{sfx("click");startRun(1)};
 $("btnUpMenu").onclick=()=>{sfx("click");toMenu()};
 $("btnSumUp").onclick=()=>{sfx("click");openUpgrades()};
 $("btnSumPlay").onclick=()=>{sfx("click");startRun(1)};
 $("btnSumMenu").onclick=()=>{sfx("click");toMenu()};
 $("btnSumContinue").onclick=()=>{sfx("click");continueStage()};
 $("btnPause").onclick=onPauseButton;
 $("rewardBtn").onclick=()=>{audioInit();openRewardChest()};
 $("btnPlaceCancel").onclick=()=>cancelPlacing();
 $("dpsToggle").onclick=()=>{
  const box=$("dpsBox");box.classList.toggle("collapsed");
  $("dpsToggle").textContent=box.classList.contains("collapsed")?"+":"–";
  sfx("click")};
 $("btnLogJson").onclick=()=>{sfx("click");exportBalanceLog("summary")};
 /* xuất báo cáo JSON ngay trong Cài đặt: mở từ menu (chưa vào
    trận) vẫn xuất được lịch sử trận + tiến trình, mở lúc tạm
    dừng thì kèm trận đang chơi */
 $("btnSettingsLogJson").onclick=()=>{
  audioInit();sfx("click");exportBalanceLog("settings")};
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
   e.target.closest("#btnReroll"))return;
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
    treeFx().speedBoostPct:100)||100)/100;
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
 [["setMusic","music"],["setSfx","sfx"],["setShake","shake"],
  ["setChestInstant","chestInstant"],["setChestAuto","chestAuto"]].forEach(([id,key])=>{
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
 /* chọn tỉ lệ UI trong trận bản PC: lưu ngay, áp dụng ngay,
    kể cả đang tạm dừng giữa trận; menu/thẻ không đổi */
 document.querySelectorAll("[data-ui-scale]").forEach(b=>{
  b.onclick=()=>{
   audioInit();
   save.settings.uiScale=b.dataset.uiScale;
   persist();syncSettings();sfx("click");
  };
 });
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
  if(SKILLS_1_5_ENABLED&&e.key>="1"&&e.key<="5"){audioInit();castSkill(SKILLS[Number(e.key)-1].id)}
  else if(e.key==="Escape"||e.key.toLowerCase()==="p"){
   if(G&&G.state==="placing")cancelPlacing();
   else if(G&&G.openChest&&!$("levelup").classList.contains("hidden")&&
    typeof deferRewardChest==="function"&&deferRewardChest()){}
   else if(!$("help").classList.contains("hidden"))show("help",false);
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
   showPauseTipAt(e.clientX,e.clientY);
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
