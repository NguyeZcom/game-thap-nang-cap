/* ============================================================
   08-state-combat.js: Trạng thái trận, sát thương, giết quái, EXP, máu lâu đài/tướng
   Game Tháp Nâng Cấp · module classic script, nạp theo thứ tự số
   ============================================================ */
"use strict";
/* ---------------- TRẠNG THÁI GAME ---------------- */
const canvas=$("game"),ctx=canvas.getContext("2d");
let W=0,H=0,CX=0,CY=0,DPR=1,DPR_SCALE=1; /* DPR_SCALE: tự hạ độ phân giải khi FPS thấp (0.1.19) */
/* Góc nhìn: máy tính 1:1; điện thoại dọc thu nhỏ thế giới còn
   76% (ngang 82%) để thấy nhiều bản đồ hơn, HUD DOM giữ nguyên
   kích thước dễ bấm. W/H/CX/CY là tọa độ THẾ GIỚI (lớn hơn màn
   hình vật lý trên mobile); chuột quy đổi qua toWorld().
   0.1.15: tầm nhìn mobile 3 mốc trong Cài đặt, không ghi số:
   Gần = góc nhìn cũ trước bản này; Cân bằng = thấy rộng hơn
   Gần 25% mỗi chiều và là mặc định; Xa = rộng hơn Cân bằng
   thêm 25% nữa. Rộng hơn 25% nghĩa là bề rộng/bề cao thế giới
   thấy được nhân 1,25, tức VIEW chia 1,25.
   0.1.82 (Ngài hỏi tại sao không có option chỉnh xa gần):
   tùy chọn này có trên CẢ máy tính lẫn điện thoại. PC lấy
   Cân bằng làm mốc góc nhìn cũ (VIEW 1), Gần phóng to 1,25
   lần, Xa thu nhỏ còn 0,8 để thấy rộng hơn; điện thoại giữ
   nguyên hệ số cũ, mặc định không đổi ở cả hai bản. */
const MOBILE_VIEW_FACTOR={near:1,balanced:1.25,far:1.25*1.25};
function isMobileLayout(vw,vh){
 vw=vw==null?window.innerWidth:vw;
 vh=vh==null?window.innerHeight:vh;
 return vw<=760||(vh<=500&&vw>vh)||
  (window.matchMedia&&matchMedia("(pointer:coarse)").matches&&vw<=1024);
}
function mobileViewKey(){
 const k=save&&save.settings&&save.settings.mobileView;
 return MOBILE_VIEW_FACTOR[k]?k:"balanced";
}
let VIEW=1;
/* VIEW_REF: hệ số tầm nhìn mốc Cân bằng của thiết bị hiện tại.
   Vị trí cổng dịch chuyển đợt 30/60/90/120 giây tính theo mốc
   này (0.2.35, Ngài chốt) nên chỉnh tầm nhìn Gần/Cân bằng/Xa
   chỉ đổi phần bản đồ nhìn thấy, không đổi vị trí thật của
   cổng so với Lâu Đài và không đổi độ khó. */
let VIEW_REF=1;
/* 0.2.65 (Ngài quở game nháy màn hình liên tục như F5):
   gán canvas.width/canvas.height xóa trắng bitmap ngay lập
   tức, kể cả gán lại đúng giá trị cũ. Bản cũ adaptDpr chạy
   SAU render() rồi gọi resize() gán lại canvas, trình duyệt
   trình khung trống (nền xanh body) một khung trước khung
   kế tiếp nên nháy như F5 mỗi lần hạ/nâng DPR; sự kiện
   resize lặp cùng kích thước cũng xóa trắng + dựng lại nền.
   Luật chống nháy từ bản này:
   - Kích thước pixel, DPR và tầm nhìn không đổi thì resize()
     không chạm vào canvas, không dựng lại nền.
   - Pixel thật sự đổi mới gán canvas, và vẽ lại đồng bộ ngay
     trong cùng lượt xử lý trước khi trình duyệt trình khung,
     nên khung trống không bao giờ bị trình ra. */
let lastResizeKey="";
function resize(){
 const oldCX=CX,oldCY=CY,hadWorld=W>0&&H>0;
 const vw=window.innerWidth,vh=window.innerHeight;
 /* 0.2.60: trần DPR mobile/tablet hạ xuống cho mượt:
    cấp RAM 8Gb trần 1,5 thay cho 2 (điện thoại DPR 3
    trước đây vẽ canvas 780x1688 mỗi khung), cấp Nasa
    trần 2 thay cho 3, Củ Khoai Tây giữ 1. Máy tính
    giữ nguyên trần cũ. Tự chỉnh theo FPS thật vẫn hạ
    tiếp khi máy đuối. */
 let dprCap=graphicsLevel().dprCap;
 if(isMobileLayout(vw,vh))
  dprCap=Math.min(dprCap,graphicsKey()==="nasa"?2:1.5);
 DPR=Math.min(dprCap,window.devicePixelRatio||1)*DPR_SCALE;
 const baseView=vw<=760?0.76:(vh<=500?0.82:1);
 VIEW_REF=isMobileLayout(vw,vh)
  ?baseView/MOBILE_VIEW_FACTOR.balanced:1;
 VIEW=isMobileLayout(vw,vh)
  ?baseView/MOBILE_VIEW_FACTOR[mobileViewKey()]
  :MOBILE_VIEW_FACTOR.balanced/MOBILE_VIEW_FACTOR[mobileViewKey()];
 const pw=Math.max(1,Math.round(vw*DPR));
 const ph=Math.max(1,Math.round(vh*DPR));
 const key=vw+"x"+vh+"@"+DPR+"/"+VIEW;
 if(hadWorld&&key===lastResizeKey&&
    canvas.width===pw&&canvas.height===ph)return;
 lastResizeKey=key;
 W=vw/VIEW;H=vh/VIEW;CX=W/2;CY=H/2;
 const pixelsChanged=canvas.width!==pw||canvas.height!==ph;
 if(pixelsChanged){canvas.width=pw;canvas.height=ph}
 ctx.setTransform(DPR*VIEW,0,0,DPR*VIEW,0,0);
 ctx.imageSmoothingEnabled=true;
 /* Bỏ "high" (Lanczos phần mềm làm tụt 30-50% FPS trên Mobile & strip 12 khung):
    dùng "low" trên Mobile/Khoai Tây và "medium" trên PC để mượt 60 FPS ổn định */
 ctx.imageSmoothingQuality=(isMobileLayout(vw,vh)||graphicsKey()==="potato")?"low":"medium";
 /* đổi tầm nhìn/xoay màn giữa trận: tâm thế giới dời đi, mọi
    thực thể dời theo đúng độ lệch tâm để giữ nguyên vị trí
    tương đối với lâu đài; tháp phụ neo lại đúng ô xây mới */
 if(hadWorld&&(CX!==oldCX||CY!==oldCY))
  shiftWorld(CX-oldCX,CY-oldCY);
 rebuildFields();
 /* canvas vừa bị xóa trắng do đổi kích thước pixel (hoặc tầm
    nhìn đổi khiến hình cũ sai tỉ lệ): vẽ lại ngay trong cùng
    lượt này, trình duyệt chỉ trình khung sau khi lượt xử lý
    kết thúc nên người chơi không thấy khung trống. Lần gọi
    đầu lúc khởi động chưa có khung nào để giữ, vòng lặp vẽ
    khung đầu tiên như cũ. */
 if(hadWorld&&typeof render==="function")render(0);
}
function shiftWorld(dx,dy){
 const seen=new Set();
 const mv=o=>{
  if(!o||seen.has(o)||typeof o.x!=="number"||typeof o.y!=="number")return;
  seen.add(o);o.x+=dx;o.y+=dy;
  if(typeof o._px==="number"){o._px+=dx;o._py+=dy}
  /* đồ đang bay về lâu đài: điểm đầu/điểm cong/vệt sáng dời
     theo tâm thế giới như chính món đồ */
  if(typeof o.flyFromX==="number"){o.flyFromX+=dx;o.flyFromY+=dy}
  if(typeof o.flyCtrlX==="number"){o.flyCtrlX+=dx;o.flyCtrlY+=dy}
  if(o.trail)o.trail.forEach(t=>{t.x+=dx;t.y+=dy});
 };
 mv(mouse);
 if(typeof fxInstances!=="undefined")fxInstances.forEach(mv);
 if(!G)return;
 G.monsters.forEach(mv);
 G.projectiles.forEach(mv);
 G.eProjectiles.forEach(p=>{mv(p);
  if(typeof p.tx==="number"){p.tx+=dx;p.ty+=dy}});
 G.zones.forEach(mv);
 if(G.assassinClones)G.assassinClones.forEach(c=>{mv(c);
  if(typeof c.ox==="number"){/* offset tương đối mục tiêu, không dời */}});
 if(G.slashFx)G.slashFx.forEach(f=>{mv(f);
  if(typeof f.x2==="number"){f.x2+=dx;f.y2+=dy}
  if(typeof f.x3==="number"){f.x3+=dx;f.y3+=dy}
  if(typeof f.x4==="number"){f.x4+=dx;f.y4+=dy}});
 G.orbs.forEach(mv);
 G.texts.forEach(mv);
 if(G.corpses)G.corpses.forEach(mv);
 Object.values(G.minions).forEach(mn=>{mv(mn);
  if(mn.deathX!=null){mn.deathX+=dx;mn.deathY+=dy}});
 Object.values(G.towers).forEach(t=>{
  const pos=slotPos(t.slot);t.x=pos.x;t.y=pos.y;
  if(t.beamX!=null){t.beamX+=dx;t.beamY+=dy}});
 mv(G.mapChest);mv(G.boss);
 if(G.portals)G.portals.forEach(mv);G.portal=G.portals&&G.portals[0]||null;
}
window.addEventListener("resize",resize);
function toWorld(clientX,clientY){return{x:clientX/VIEW,y:clientY/VIEW}}
const mouse={x:innerWidth/2,y:innerHeight/2,inside:false};
let screen="menu"; /* menu | game */
let G=null;
function newRun(stage){
 const g={
  /* màn 1 đúng phút thứ 3 Boss ra (0.2.36, Ngài chốt):
     9 wave chia đều 180 giây, mỗi wave 20 giây; màn khác
     giữ 15 giây/wave */
  stage:stage||1,tier:1,wave:1,waveTime:0,
  waveDur:(stage||1)===1?180/9:15,time:0,state:"pick",
  hp:1000,maxHp:1000,shield:0,shieldBonusMax:0,towerShieldBonusMax:0,towerShieldPercent:0,teamInvulnT:0,powerCardPicks:{},permCards:{},shieldRegenDelay:0,armor:0,regen:0,regenPct:0,
  level:1,xp:0,xpNext:xpNextFor(1),pendingPicks:1,rewardPicks:0,pickContext:"start",picksDone:0,pausedFlag:false,
  goldRun:0,goldBonus:0,kills:0,coinsEarned:0,gemsEarned:0,shardsEarned:0,shardsRun:0,comfortGems:0,bossKills:0,
  castleBowLevel:1,castleBowTimer:0.6,brokenTowers:[],restorePending:false,restoreOfferChest:null,restoreOfferedIds:[],logged:false,
  cardMul:{mouseDmgPicks:0,mouseSpeedPicks:0,mouseRadius:0,crit:0,
   skillDmgPicks:0,cdrPicks:0,towerDmgPicks:0,minionDmgPicks:0,
   minionHpPicks:0,minionHpBonusPicks:0,castleHpFlat:0,castleHpPercent:0,castleHpTowerPercent:0,regen:0,
   xpPicks:0,goldPicks:0,magnetXpPicks:0},
  mouseDmg:25,mouseDmgExact:25,mouseRadius:66,mouseRate:1/1.25,mouseHitsPerSec:1.25,mouseCd:0,
  /* bù vàng đầu trận + An Ủi (0.1.87): mốc bù đã qua, đã trả
     An Ủi trong lần chơi này chưa */
  earlyGoldStage:0,comfortPaid:false,
  crit:0.05,critChancePercent:5,critPercent:220,
  chainCount:0,chain:0,burn:0,freeze:0,chainChancePercent:0,freezeChancePercent:0,mouseDouble:false,mouseStorm:false,stormTimer:0,
  skillUnlocks:{},towerUnlocks:TOWERS.map(t=>t.id),minionUnlocks:MINIONS.map(m=>m.id),
  minionCap:4,towerEvolve:false,subTowerHpMul:1,metaTowerHpMul:1,
  skillDmgPercent:100,cdr:1,cdrPercent:100,towerDmgPercent:100,
  minionDmgPercent:100,towerHpPercent:100,minionHpPercent:100,
  respawnCut:0,placing:null,subTowerHpPicks:0,regenAcc:0,castleDmgAcc:0,
  xpPercent:100,goldPercent:100,armorFlat:0,maxArmor:0,
  magnet:0,magnetLevel:0,magnetFlySec:0,magnetSpeed:0,magnetRadius:0,cardMagnetRadius:0,magnetCardOffers:0,nova:0,novaTimer:8,rewardChest:null,rewardQueue:[],openChest:null,chestTimer:30,chestOpening:false,
  /* Thay Lòng Đổi Dạ (v0.3.1): chỉ mở sau khi nâng nút 012 (0 -> 5 lượt/trận) */
  rerollsLeft:(typeof treeFx==="function"?treeFx().rerollMax:0),
  bansLeft:(typeof cardBanMaxSlots==="function"?cardBanMaxSlots():0),
  bansUsed:0,bannedInRun:{},banMode:false,
  rerollsUsed:0,
  mapChest:null,mapChestTimer:rand(18,24),mapChestsOpened:0,mapChestsMissed:0,
  /* bẫy 4 đoạn cung giữa hai đường: mỗi ô null hoặc {type,level};
     đầu trận không có bẫy nào, chỉ đặt khi chọn thẻ bẫy */
  trapSectors:[null,null,null,null],trapFxT:0,
  portal:null,portals:[],portalTimer:18,encircleTimer:20,encircleCount:0,encircleQueue:null,
  giantTimer:rand(55,80),giantCount:0,
  slots:2,towers:{},minions:{},traps:[],
  monsters:[],projectiles:[],eProjectiles:[],zones:[],orbs:[],texts:[],corpses:[],
  assassinClones:[],slashFx:[],heroFxQueue:[],
  /* 0,5 = 0,4/0,8: nhịp đầu cũng thuộc khoảng giảm 20%
     quái trước giây 30 (0.1.73) */
  spawnTimer:0.5,boss:null,bossIntroDone:false,unitIntroQueue:[],unitIntroShown:{},shake:0,hitStop:0,
  skillCd:{},ambientTimer:1,emoteTimer:5,craftTimer:4,weatherIdx:0,
  startMinion:false,over:false,victory:false,bot:false,speedMul:1,gameSpeed:1,
  stageStartTime:0,bossStartTime:null,bossKillTime:null,levelTimes:[],
  /* thống kê chọn mục tiêu 0.2.2 (đếm thật, xem debug) */
  targetStats:{decisionsWithTower:0,everTower:0,everBypass:0,
   everCastle:0,everMinion:0,bypassNormal:0,bypassEliteLight:0,
   bypassElite:0,bypassGiant:0,bypassBoss:0,towerDowns:0,
   retargetAfterTowerDown:0,castleHits:0,castleDamageAttempted:0,
   towerHits:0,towerDamage:0},
  debugFrozen:false,debugStepSeconds:0,debugInvincible:false,
 };
 SKILLS.forEach(sk=>g.skillUnlocks[sk.id]=uwUnlocked(sk.id));
 g.slots=unlockedSlotCount();
 g.minionCap=g.slots*2; /* slot Tướng gấp đôi slot tháp */
 initBalanceState(g);
 const keepG=G;G=g;applyDerived(false);
 /* khiên lâu đài KHÔNG có sẵn: chỉ mở khi nâng nút khiên trong
    Chơi Thua Vào Đây (đầy ngay từ đầu trận) hoặc chọn thẻ khiên trong
    trận; chưa mở thì shield=0 và không hiện thanh khiên */
 g.shield=castleShieldUnlocked()?castleShieldStats().max:0;
 /* Giáp lâu đài là lớp riêng, không Giáp gốc (0.1.75):
    chỉ nút 105, chưa nâng thì không có lớp Giáp */
 g.armor=g.maxArmor||0;
 g.hp=g.maxHp;
 if(typeof applyRelicsOnRunStart==="function")applyRelicsOnRunStart(g);
 G=keepG;
 return g;
}
/* cấp đầu lên nhanh trong ~10 giây đầu, sau đó khoảng cách thưa dần */
/* EXP chậm lại (0.1.46, Ngài chốt tăng độ khó/tiến trình dài
   hơn): hệ số 1,54 -> 1,75, cần thêm khoảng 14% EXP mỗi cấp,
   ít lượt chọn thẻ hơn trong 150 giây đầu màn 1, khó dồn đủ
   thẻ cho 2 tháp Lv10 ngay sau vài trận thua. */
function xpNextFor(level){return Math.ceil((3*Math.pow(1.38,level-1)+(level-1)*3)*1.75)}
/* ----- SLOT THÁP PHỤ: bố trí cân đối theo SỐ LƯỢNG slot -----
   Mở slot bằng nút "Mở Slot Tháp" trong Chơi Thua Vào Đây: lần đầu
   (slot thứ 3, kèm +2 slot Tướng) giá 15.000 vàng (0.1.46); các lần sau
   trả bằng Mảnh Vỡ Tinh Thể tăng dần 2, 3, 4... mảnh.
   Bố cục theo tổng số slot (hướng đồng hồ, 12h = trên), mọi
   vòng đều là hình tròn thật quanh lâu đài (0.1.34):
   2 slot: 12h · 6h
   3 slot: 12h · 4h30 · 7h30 (không phải 12-3-6)
   4 slot: 1h30 · 4h30 · 7h30 · 10h30: bốn góc hình vuông
   quanh lâu đài (0.1.33, trước đây 12h · 4h30 · 7h30 · 9h45
   xếp lệch, không thành vuông)
   5–8 slot: MỘT vòng trong, tự cân bằng đều góc, một slot ở
   12h rồi chia đều 360°: 5 slot mỗi 72° (ngũ giác), 6 slot
   mỗi 60° (12h · 2h · 4h · 6h · 8h · 10h), 7 slot mỗi
   ~51,43° (thất giác), 8 slot mỗi 45° (12 · 1h30 · 3 ·
   4h30 · 6 · 7h30 · 9 · 10h30). Mở thêm slot trong mốc này
   thì cả vòng tự xoay chia lại đều góc, đối xứng qua trục dọc.
   9–12 slot: vòng trong GIỮ NGUYÊN mốc 8 slot, phần thừa
   1–4 slot đè ra LỚP NGOÀI cùng tâm, bán kính lớn hơn vòng
   trong 92–122 (slotRingRadii). Lớp ngoài cũng chia đều góc
   theo số slot của nó, bắt đầu ở góc chéo 1h30 để không chui
   dưới HUD trên/dưới: 9 slot = 8 trong + 1 ngoài 1h30;
   10 = 8 + 2 ngoài đối nhau 1h30 · 7h30; 11 = 8 + 3 ngoài
   mỗi 120° ở 1h · 5h · 9h (xoay khỏi 1h30 để ô ngoài dưới
   không chui sau thanh skill, ô trên không chạm HUD);
   12 = 8 + 4 ngoài bốn góc chéo 1h30 · 4h30 · 7h30 · 10h30. */
function slotLayout(count){
 count=clamp(Math.floor(count||2),2,8);
 const ring=(n,offsetDeg,ringName)=>Array.from({length:n},(_,i)=>({
  ring:ringName,deg:offsetDeg+i*360/n}));
 let defs;
 if(count===2)defs=ring(2,-90,"inner");
 else if(count===3)defs=[-90,45,135].map(deg=>({ring:"inner",deg}));
 else if(count===4)defs=[-45,45,135,-135].map(deg=>({ring:"inner",deg}));
 else defs=ring(count,-90,"inner");
 defs.forEach(d=>{
  const clock=((d.deg+90)/30%12+12)%12;
  const h=Math.floor(clock),m=Math.round((clock-h)*60);
  const label=(h===0?12:h)+(m?(" giờ "+m):" giờ");
  d.name=(d.ring==="outer"?"Ngoài · ":"")+"Hướng "+label;
 });
 return defs;
}
function slotDef(i,count){
 const defs=slotLayout(count!=null?count:(G?G.slots:unlockedSlotCount()));
 return defs[i]||defs[0];
}
function unlockedSlotCount(){
 const lv=(typeof skillLv==="function")?skillLv("n213"):0;
 return Math.min(8,2+lv);
}
function unlockedSlots(){return Array.from({length:G?G.slots:unlockedSlotCount()},(_,i)=>i)}
function freeSlots(){
 const used=new Set(Object.values(G.towers).map(t=>t.slot));
 return unlockedSlots().filter(i=>!used.has(i));
}
function slotPos(i){
 const def=slotDef(i),a=def.deg*Math.PI/180;
 /* vòng tròn thật: một bán kính cho cả hai trục, góc chia đều
    nhìn đúng đều trên màn ở mọi khổ (0.1.34, bỏ elip cũ) */
 const rings=slotRingRadii();
 const r=def.ring==="outer"?rings.outer:rings.inner;
 return{x:CX+Math.cos(a)*r,y:CY+Math.sin(a)*r,angle:a,radius:r,ring:def.ring,deg:def.deg};
}
const SLOT_HIT_RADIUS=62;
function slotCenter(i){
 const p=slotPos(i);
 return{x:p.x,y:p.y+14};
}
/* Slot sáng khi rê chuột và slot được xây khi bấm phải là cùng một slot:
   luôn lấy slot trống gần con trỏ nhất, tránh vùng bấm chồng nhau chọn nhầm. */
function nearestFreeSlot(x,y){
 if(!G)return null;
 let best=null;
 for(const i of freeSlots()){
  const center=slotCenter(i);
  const distance=Math.hypot(x-center.x,y-center.y);
  if(distance<=SLOT_HIT_RADIUS&&(!best||distance<best.distance))
   best={slot:i,pos:slotPos(i),center,distance};
 }
 return best;
}
function guardPos(i,n){
 const a=-Math.PI/2+(i+0.5)*(Math.PI*2/Math.max(1,n));
 const core=coreSlotRadii();
 const rx=core.x+58,ry=core.y+44;
 return{x:CX+Math.cos(a)*rx,y:CY+Math.sin(a)*ry,angle:a};
}
/* ---------------- SÁT THƯƠNG / GIẾT / EXP ---------------- */
function addText(x,y,txt,color,size){
 if(G.texts.length>42)G.texts.shift();
 G.texts.push({x,y,txt,color:color||"#fff",size:size||15,t:0});
}
/* ----- HAI LOẠI SÁT THƯƠNG (0.1.14) -----
   Chỉ có vật lý và phép. Boss và quái tinh anh có lớp GIÁP ngoài
   + MÁU trong: phá hết giáp mới vào máu (đòn xuyên giáp bỏ qua
   cả lớp giáp lẫn giáp %).
   Hệ số nhân theo lớp đích:
   - Vật lý: vào giáp x0,5 (yếu giáp) · vào máu x1,25 (mạnh máu)
   - Phép:   vào giáp x1,5 (phá giáp) · vào máu x0,8 (yếu máu),
     đổi lại phép dễ gắn hiệu ứng (chậm/bỏng/độc/choáng/đóng băng
     đi kèm nguồn phép; chi tiết cân hiệu ứng tính sau).
   Giáp % (Xương Giáp, buff portal, boss giai đoạn 3) chỉ giảm
   sát thương vật lý; phép bỏ qua giáp %. Quái thường không có
   lớp giáp nên đòn vào thẳng máu theo hệ số máu ở trên. */
const DMG_MULT={physical:{armor:0.5,hp:1.25},magic:{armor:1.5,hp:0.8}};
function dmgTypeLabel(t){return t==="physical"?"Vật lý":t==="mixed"?"50% Vật lý · 50% Phép":"Phép"}
function resolveDmgType(el,opts){
 if(opts&&opts.dmgType)return opts.dmgType;
 const src=(opts&&opts.source)||"";
 if(src.indexOf("Lâu đài")===0||src.indexOf("Sóng xung kích")===0)
  return "physical";
 return "magic"; /* chuột sét, bẫy, skill nguyên tố, đốt/độc */
}
/* Trừ sát thương qua lớp giáp rồi máu; trả tổng điểm đã trừ thật
   (giáp + máu) để ghi DPS/kill đúng số. */
function applyLayerDamage(m,amount,type,pierce){
 const mult=DMG_MULT[type]||DMG_MULT.magic;
 let dealt=0,remain=amount;
 if(!pierce&&m.maxArmor>0&&m.armor>0){
  const armorDmg=remain*mult.armor;
  if(armorDmg<m.armor){
   m.armor-=armorDmg;dealt+=armorDmg;remain=0;
  }else{
   remain-=m.armor/mult.armor;dealt+=m.armor;m.armor=0;
   if(m.armorBrokenFx!==true){m.armorBrokenFx=true;
    if(typeof m.x==="number")
     fx("impacts/clash-sparks",m.x,m.y-24,{scale:1,layer:2});sfx("boom")}
  }
 }
 if(remain>0){
  const hpDmg=Math.min(Math.max(0,m.hp),Math.ceil(remain*mult.hp));
  m.hp-=hpDmg;dealt+=hpDmg;
 }
 return Math.ceil(dealt);
}
function damageMonster(m,amount,el,opts){
 if(!m||m.dead||!Number.isFinite(amount)||amount<=0)return;
 opts=opts||{};
 /* Sát thương liên tục (vùng cháy, tia sáng, độc) tích lũy phần lẻ
    bên trong, đủ 1 điểm mới trừ máu: mỗi lần trừ máu là số nguyên,
    tổng sát thương mỗi giây vẫn đúng chỉ số đã ghi. */
 if(opts.continuous){
  const key=opts.source||"Khác";
  if(!m.dmgAcc)m.dmgAcc={};
  m.dmgAcc[key]=(m.dmgAcc[key]||0)+amount;
  if(m.dmgAcc[key]<1)return;
  amount=Math.floor(m.dmgAcc[key]);
  m.dmgAcc[key]-=amount;
 }else amount=Math.ceil(amount);
 const baseAmount=amount;
 const dmgType=resolveDmgType(el,opts);
 let dmg=amount;
 /* Cổ Vật Lưỡi Hái Diệt Vương: +35% ST lên Boss & Tinh Anh */
 if(G&&G.relicBossEliteDmgMul&&(m.boss||m.elite||m.giant))
  dmg=Math.ceil(dmg*G.relicBossEliteDmgMul);
 /* Cổ Vật Lò Luyện Cộng Hưởng: +45% ST Bẫy & Cộng Hưởng */
 if(G&&G.relicTrapDmgMul&&opts&&opts.source&&String(opts.source).indexOf("Bẫy")>=0)
  dmg=Math.ceil(dmg*G.relicTrapDmgMul);
 if(G&&G.relicResonanceDmgMul&&opts&&opts.source&&String(opts.source).toLowerCase().indexOf("cộng hưởng")>=0)
  dmg=Math.ceil(dmg*G.relicResonanceDmgMul);
 /* Boss 3-3 Băng Long Cổ Đại: Long Giáp Băng Cổ giảm 45% sát thương nếu đội hình KHÔNG kích hoạt Cộng Hưởng Đội Hình!
    Khi đã kích Cộng Hưởng -> phá vỡ Long Giáp (nhận 100% sát thương & đòn Cộng Hưởng gây thêm +25%) */
 if(m.boss&&m.def&&m.def.id==="boss_3_3"){
  const activeRes=G&&G.activeResonances&&Object.keys(G.activeResonances).some(k=>G.activeResonances[k]);
  if(!activeRes){
   dmg=Math.max(1,percentOfInt(dmg,55));
  }else if(opts&&opts.source&&String(opts.source).toLowerCase().indexOf("cộng hưởng")>=0){
   dmg=Math.ceil(dmg*1.25);
  }
 }
 /* giáp % hiệu lực = giáp gốc + buff giáp (portal/bao vây) - giáp
    đã bị bẫy Độc đốt; bẫy Ánh Sáng xóa buff giáp/tốc độ.
    Chỉ giảm sát thương VẬT LÝ; phép và đòn xuyên giáp bỏ qua. */
 const effArmor=clamp((m.armorPercent||0)+(m.buffArmor||0)-
  (m.armorCut||0),0,85);
 /* Sét mixed chia 50/50 NGAY TỪ ĐẦU thành hai nửa độc lập:
    giáp % chỉ giảm nửa vật lý, nửa phép nguyên vẹn; nhiễm điện
    và chí mạng nhân cả hai nửa. Lỗi cũ giảm tổng rồi chia lại,
    và recordDamage ép mixed thành phép, nên báo cáo trận đấu
    ghi Tháp Sét toàn phép, vật lý 0. */
 let physAmt=0,magicAmt=0;
 if(dmgType==="mixed"){
  physAmt=Math.ceil(dmg/2);magicAmt=Math.floor(dmg/2);
  if(effArmor&&!opts.pierce)
   physAmt=percentOfInt(physAmt,100-effArmor);
 }else if(effArmor&&!opts.pierce&&dmgType==="physical")
  dmg=percentOfInt(dmg,100-effArmor);
 /* nhiễm điện (vùng tĩnh điện tháp Sét Lv5+): nhận thêm sát thương */
 if(m.staticT>0&&m.staticAmp){
  if(dmgType==="mixed"){
   physAmt=percentOfInt(physAmt,100+m.staticAmp);
   magicAmt=percentOfInt(magicAmt,100+m.staticAmp);
  }else dmg=percentOfInt(dmg,100+m.staticAmp);
 }
 /* nhận thêm sát thương (tan băng Lv10 / sân nứt Golem Lv10) */
 if(m.vulnT>0&&m.vulnAmp){
  if(dmgType==="mixed"){
   physAmt=percentOfInt(physAmt,100+m.vulnAmp);
   magicAmt=percentOfInt(magicAmt,100+m.vulnAmp);
  }else dmg=percentOfInt(dmg,100+m.vulnAmp);
 }
 const srcName=String(opts.source||"");
 const isMouseSrc=srcName==="Chiêu chuột"||
  srcName.indexOf("Hiệu ứng chuột")===0||
  srcName.indexOf("Hiệu ứng Thiên định")===0;
 const isTowerSrc=srcName.indexOf("Tháp · ")===0;
 const isMinionSrc=srcName.indexOf("Tướng · ")===0;
 const tfx=typeof treeFx==="function"?treeFx():null;
 /* Buff vĩnh viễn từ Sách Chiến Tích (+1% ST toàn đội / mốc đã đạt) */
 if((isMouseSrc||isTowerSrc||isMinionSrc)&&typeof achievementDmgMul==="function"){
  const aMul=achievementDmgMul();
  if(aMul>1){
   const aPct=Math.round(aMul*100);
   if(dmgType==="mixed"){
    physAmt=percentOfInt(physAmt,aPct);
    magicAmt=percentOfInt(magicAmt,aPct);
   }else dmg=percentOfInt(dmg,aPct);
  }
 }
 const cardCrit=(G.cardMul&&G.cardMul.crit)||0;
 const baseCrit=isMouseSrc?(G.critChancePercent||0)
  :isTowerSrc?cardCrit+(tfx?tfx.towerCritRate||0:0)
  :isMinionSrc?cardCrit+(tfx?tfx.minionCritRate||0:0)
  :cardCrit;
 const critChance=opts.forceCrit?100:opts.noCrit?0:
  baseCrit+(opts.critBonusPercent||0);
 const crit=Math.random()*100<critChance;
 const critMul=opts.critPercent||(isMouseSrc?(G.critPercent||220)
  :isTowerSrc?220+(tfx?tfx.towerCritDmgPct||0:0)
  :isMinionSrc?220+(tfx?tfx.minionCritDmgPct||0:0)
  :220);
 if(crit){
  if(dmgType==="mixed"){
   physAmt=percentOfInt(physAmt,critMul);
   magicAmt=percentOfInt(magicAmt,critMul);
  }else dmg=percentOfInt(dmg,critMul);
 }
 if(dmgType==="mixed")dmg=physAmt+magicAmt;
 /* Dấu Bẫy độc lập (>=5s): tăng +50% sát thương của Trụ cùng loại vào quái dính bẫy */
 if(m.trapMarks&&isTowerSrc){
  const s=String(opts.source||"");
  const tKey=s.includes("Băng")?"ice":s.includes("Lửa")?"fire":s.includes("Độc")?"poison":
   s.includes("Sét")?"lightning":s.includes("Ánh Sáng")?"light":s.includes("Gió")?"wind":
   s.includes("Địa Chấn")?"earth":s.includes("Thương")?"spikes":null;
  if(tKey&&m.trapMarks[tKey]>0){
   if(dmgType==="mixed"){physAmt=percentOfInt(physAmt,150);magicAmt=percentOfInt(magicAmt,150);dmg=physAmt+magicAmt;}
   else dmg=percentOfInt(dmg,150);
  }
 }
 /* Chảy Máu (Bẫy Chông): khuếch đại +35% khi trúng Độc, Gió hoặc STVL (không tự khuếch đại chính Chảy Máu; Băng/Lửa/Phép thuần không ảnh hưởng) */
 if(m.bleedT>0&&!opts.isBleed&&(dmgType==="physical"||dmgType==="mixed"||el==="wind"||el==="nature"||opts.poison)){
  if(dmgType==="mixed"){physAmt=percentOfInt(physAmt,135);dmg=physAmt+magicAmt;}
  else if(el!=="ice"&&(el!=="fire"||dmgType==="physical"))dmg=percentOfInt(dmg,135);
 }
 /* Nút 023 Thợ Săn Ụ Cát & Tinh Anh: +10..50% ST lên Rương & Quái Tinh Anh */
 if((m.elite||m.isChest)&&typeof treeFx==="function"&&treeFx().gateEliteDmgPct>0){
  const gePct=100+treeFx().gateEliteDmgPct;
  if(dmgType==="mixed"){
   physAmt=percentOfInt(physAmt,gePct);magicAmt=percentOfInt(magicAmt,gePct);dmg=physAmt+magicAmt;
  }else dmg=percentOfInt(dmg,gePct);
 }
 if(typeof desertModifyIncomingDamage==="function"){
  dmg=desertModifyIncomingDamage(m,dmg,dmgType,opts);
  if(dmg<=0)return;
 }
 if(m.isChest){
  damageMapChest(m,dmg,Object.assign({},opts,
   dmgType==="mixed"?{splitPhysical:physAmt,splitMagic:magicAmt}:null));
  return;
 }
 let dealt;
 if(dmgType==="mixed"){
  const dealtPhys=applyLayerDamage(m,physAmt,"physical",!!opts.pierce);
  const dealtMagic=applyLayerDamage(m,magicAmt,"magic",!!opts.pierce);
  dealt=dealtPhys+dealtMagic;
  /* ghi đúng số thật từng nửa sau hệ số giáp/máu (vật lý vào
     máu x1,25, phép x0,8 nên số ghi nhận không nhất thiết
     bằng nhau, nhưng cả hai nửa đều có mặt đúng 50/50 gốc) */
  recordDamage(opts.source||"Khác",dealtPhys,"physical");
  recordDamage(opts.source||"Khác",dealtMagic,"magic");
 }else{
  dealt=applyLayerDamage(m,dmg,dmgType,!!opts.pierce);
  recordDamage(opts.source||"Khác",dealt,dmgType);
 }
 m.flash=0.09;m.lastHitSource=opts.source||"Khác";
 m.lastHitType=dmgType;
 /* MỌI BOSS KHÁNG 50% ĐẨY LÙI & 80% HIỆU ỨNG BẤT LỢI (CC: làm chậm, giảm tốc đánh, đóng băng, choáng).
    Các hiệu ứng gây sát thương đơn thuần (cháy, độc, sát thương trực tiếp, chí mạng) giữ nguyên 100%. */
 if(opts.knock){
  const kbMul=m.boss?0.5:1;
  if(typeof opts.knockX==="number"){
   m.x+=opts.knockX*kbMul;m.y+=(opts.knockY||0)*kbMul;
  }else{
   const a=Math.atan2(m.y-CY,m.x-CX);
   m.x+=Math.cos(a)*opts.knock*kbMul;m.y+=Math.sin(a)*opts.knock*kbMul;
  }
  if(Math.random()<0.4)fx("impacts/shockwave-ring",m.x,m.y,{scale:0.8,layer:1});
 }
 const ccMul=m.boss?0.20:1;
 if(opts.slow){
  const effSlow=m.boss?(1-(1-opts.slow)*0.20):opts.slow;
  m.slowT=Math.max(m.slowT,(opts.slowDur||1.2)*ccMul);
  m.slowF=Math.min(m.slowF||1,effSlow);
 }
 if(opts.atkSlowF){
  const effAtkSlow=m.boss?(1-(1-opts.atkSlowF)*0.20):opts.atkSlowF;
  m.atkSlowT=Math.max(m.atkSlowT||0,(opts.atkSlowDur||2.4)*ccMul);
  m.atkSlowF=Math.min(m.atkSlowF||1,effAtkSlow);
 }
 if(opts.vulnAmp){m.vulnT=Math.max(m.vulnT||0,opts.vulnDur||3);
  m.vulnAmp=Math.max(m.vulnAmp||0,opts.vulnAmp)}
 if(opts.freeze&&Math.random()<opts.freeze){
  m.freezeT=Math.max(m.freezeT,(opts.freezeDur||1)*ccMul);
  if(!opts.quietFx)fx("status/frozen-chill",m.x,m.y-14,{scale:0.8,life:m.boss?0.35:1,layer:2});
 }
 if(opts.burn){const burnPower=opts.burn===true?1:
   Math.min(3,Math.max(0,Number(opts.burn)||0));
  m.burnT=Math.max(m.burnT,opts.burnDur||3);
  const newBurn=percentOfInt(baseAmount,35*burnPower);
  if(newBurn>=m.burnDps){m.burnDps=newBurn;m.burnSource=opts.source||m.burnSource;}
 }
 if(opts.poison){m.poisonT=Math.max(m.poisonT,opts.poisonDur||5);
  m.poisonDps=Math.max(m.poisonDps,
   Math.ceil(m.maxHp*(opts.poisonPct||0.015)+baseAmount*20/100));
  m.poisonPierce=!!opts.poisonPierce;
  m.poisonSource=opts.source||m.poisonSource}
 if(opts.stun)m.stunT=Math.max(m.stunT,opts.stun*ccMul);
 const now=G.time;
 if(!opts.quietFx&&(!m.lastHitFx||now-m.lastHitFx>0.16)){
  m.lastHitFx=now;
  if(crit){fxPool("crit",m.x,m.y-18,{scale:0.9,layer:2});sfx("crit")}
  else if(Math.random()<0.35)fx("impacts/hit-spark",m.x,m.y-16,{scale:0.55,layer:2,alpha:0.85});
  else fxPool("hit",m.x,m.y-16,{scale:0.75,layer:2});
 }
 if((!opts.quietFx||crit||m.boss)&&(crit||dealt>=40))addText(m.x+rand(-8,8),m.y-44,fmtN(dealt),
  dmgType==="physical"?"#5ea8ff":dmgType==="mixed"?(physAmt>=magicAmt?"#5ea8ff":"#ff9a3d"):"#ff9a3d",crit?20:15);
 if(m.hp<=0)killMonster(m);
}
/* Hệ số rơi theo thời gian trận: EXP giữ nguyên luật cũ
   (0.2.1, mỗi 30 giây +10%, không trần) để không chậm tiến
   trình cấp. Vàng tối ưu lại v0.2.42 (Ngài chốt trận tối đa
   khoảng 8.000-10.000 vàng, trận trước hơn 14.000; phút đầu
   tạm ổn, sau giây 90 vàng tăng quá nhanh):
   - Giá trị mỗi lần rơi vàng giữ nguyên tới giây 60, rồi
     giảm mượt: giây 90 x0,90, giây 150 x0,74, từ giây 180
     (pha Boss) x0,68. Áp mọi nguồn rơi từ quái thường, tinh
     anh, đội trưởng, khổng lồ và Boss; không áp An Ủi, bù
     vàng đầu trận hay +40 vàng tức thì của thẻ Săn Vàng.
   - Hệ số ẩn nhân TỈ LỆ rơi vàng trần x1,30 (trước giây 180
     đã x1,60 và còn tăng), EXP không bị trần này.
   - Nội tại vàng Tướng Lv10 x2 tới giây 60, giảm mượt còn
     x1,65 từ giây 90; EXP Lv10 vẫn x2.
   Ba lớp này chồng nhau cho tổng vàng trận dài còn khoảng
   57-63% bản cũ theo mô hình kỳ vọng từ nhịp spawn/bầy/
   tinh anh thật, đủ đưa trận 14.000-16.000 về khoảng
   8.000-10.000 mà không cắt phút đầu. */
function hiddenDropMul(){
 return Math.min(1.50,1+0.10*Math.floor(Math.max(0,G?G.time:0)/30));
}
function hiddenGoldChanceMul(){
 return Math.min(1.30,hiddenDropMul());
}
const GLOBAL_GOLD_MUL=1.00;
const GOLD_TIME_VALUE_ANCHORS=[[0,1],[60,1],[90,0.90],[150,0.74],[180,0.68]];
function goldTimeValueMul(t){
 const time=Math.max(0,t==null?(G?G.time:0):t);
 const A=GOLD_TIME_VALUE_ANCHORS;
 if(time<=A[0][0])return A[0][1];
 for(let i=1;i<A.length;i++){
  if(time<=A[i][0]){
   const f=(time-A[i-1][0])/(A[i][0]-A[i-1][0]);
   return A[i-1][1]+(A[i][1]-A[i-1][1])*f;
  }
 }
 return A[A.length-1][1];
}
function lv10GoldMul(t){
 const time=Math.max(0,t==null?(G?G.time:0):t);
 if(time<=60)return 1.40;
 if(time>=90)return 1.25;
 return 1.40-(time-60)/30*0.15;
}
function killMonster(m){
 if(m.dead)return;m.dead=true;G.kills++;
 if(typeof addPlayerStat==="function")addPlayerStat("kills",1);
 /* số kill theo từng nguồn (tháp/Tướng/bẫy/lâu đài) cho tooltip
    thống kê khi tạm dừng: tính theo đòn kết liễu */
 if(m.lastHitSource){
  if(!G.unitKills)G.unitKills={};
  G.unitKills[m.lastHitSource]=(G.unitKills[m.lastHitSource]||0)+1;
 }
 if(G.corpses.length<26)G.corpses.push({id:m.def.id,x:m.x,y:m.y,boss:!!m.boss,
  bossScale:m.boss?(m.phaseScale||1):1,scale:m.def.scale,size:m.def.size,
  elite:!!m.elite,eliteLight:!!m.eliteLight,giant:!!m.giant,
  level:m.level||1,t0:performance.now(),flip:(m.face||1)<0});
 const big=m.boss||m.giant||m.def.id==="ogre"||m.def.id==="stonegolem";
 if(m.def.id==="slime")fx("impacts/slime-splat",m.x,m.y-10,{scale:1,layer:1});
 else if(big)fx("explosions/big-explosion",m.x,m.y-16,{scale:1.7,layer:2});
 else fxPool("death",m.x,m.y-14,{scale:big?1.8:0.95,layer:2});
 if(Math.random()<0.5)fxPool("smoke",m.x,m.y-8,{scale:0.8,layer:1,alpha:0.85});
 if(m.def.behavior==="explode"&&!m.exploded)explodeBomber(m);
 sfx(big?"boom":"die");
 /* Vàng + EXP rớt ra: rê chuột/chạm qua để nhặt thủ công, hoặc
    nam châm cấp 1-5 kéo bị động về lâu đài (cấp 0 không kéo).
    Giá trị rơi là số nguyên làm tròn lên theo phần trăm nhận được. */
 /* Nội tại ẩn Tướng Lv10 (0.1.100): chỉ tính khi đòn kết liễu
    là của Tướng Lv10+ (lastHitSource phủ đòn thường, đạn, kỹ
    năng lẫn đốt/độc do Tướng gây ra); không hiển thị trong game */
 const lv10Killer=(typeof isLv10KillerSource==="function"&&
  isLv10KillerSource(m.lastHitSource));
 const lv10Mul=lv10Killer?2:1;
 const lv10Gold=lv10Killer?lv10GoldMul():1;
 /* EXP hạt lẻ (0.1.55): quái x3 nên EXP từng con thường
    dưới 1; hạt EXP mang giá trị lẻ thật, không làm tròn
    lên 1 từng con kẻo tổng EXP phình gấp rưỡi. Hạt gần
    nhau tự gộp thành hạt lớn ở spawnPickup. */
 const xpVal=Math.max(0.1,Math.round(
  m.xp*Number(G.xpPercent)/100*lv10Mul*hiddenDropMul()*100)/100);
 /* TỈ LỆ RƠI VÀNG BẦY ĐÀN (0.1.55): không phải con nào
    cũng rơi vàng. Tỉ lệ gốc từng chủng (goldChance, quái
    yếu thấp, quái trâu/Rương Quái cao) nhân 0,65, giá trị
    mỗi lần rơi cũng đã nhân 0,65 lúc spawn: vàng kỳ vọng
    mỗi phút giữ như cũ dù số quái gấp 3. Tinh anh thật,
    quái khổng lồ và Boss luôn rơi. Quái càng TO vàng càng
    nhiều theo hệ số kích thước thân. */
 const sizeGoldMul=clamp(1+(m.def.scale-3.2)*0.9,0.82,1.9);
 const stCfg=typeof worldStageConfig==="function"?worldStageConfig():null;
 const isStage11=!stCfg||stCfg.id==="1-1"||G.worldStageId==="1-1";
 /* 0.1.87 (Ngài chốt): tỉ lệ rơi vàng MÀN 1-1 tối thiểu 25%
    mọi quái thường (không lan sang 1-2..3-3), tinh anh/khổng lồ/Boss vẫn chắc chắn rơi */
 const goldChance=(m.boss||m.elite||m.giant)?1:
  Math.min(1,Math.max(isStage11?0.25:0,
   clamp((m.def.goldChance==null?0.27:m.def.goldChance)*
    (typeof HORDE_GOLD_CHANCE_MUL!=="undefined"?
     HORDE_GOLD_CHANCE_MUL:1),0,1))*hiddenGoldChanceMul());
 const goldDrops=Math.random()<goldChance;
 const stageGoldMul=stCfg&&stCfg.goldMul?stCfg.goldMul:1;
 /* v0.3.1 (STT 23): tăng vàng phút đầu màn 1-1 lên 1.75x (giảm mượt về 1.0x từ giây 75->110) */
 const early11Mul=isStage11?(G.time<75?1.75:G.time<110?(1.75-0.75*(G.time-75)/35):1):1;
 const bonusGoldMul=(m.def&&m.def.bonusGoldMul)||1;
 const achGoldMul=typeof achievementGoldMul==="function"?achievementGoldMul():1;
 /* Chống câu giờ Boss farm vàng: khi Boss Cuồng Nộ, vàng rơi từ quái phụ giảm dần tối đa còn 15% */
 const bossStallGoldMul=(!m.boss&&G.boss&&!G.boss.dead&&(G.boss.enrageStack||0)>0)
  ?Math.max(0.15,1-0.15*G.boss.enrageStack):1;
 /* Màn mới x1,25 · lùi 1 màn x0,80 · lùi >=2 màn x0,55 (không nhân vào An Ủi 30s) */
 const freshReplayMul=typeof stageFreshReplayMul==="function"
  ?stageFreshReplayMul(G.worldStageId||"1-1"):1;
 const goldVal=goldDrops?Math.max(1,Math.ceil(
  m.gold*sizeGoldMul*Number(G.goldPercent)/100*
  goldTimeValueMul()*lv10Gold*GLOBAL_GOLD_MUL*stageGoldMul*early11Mul*bonusGoldMul*achGoldMul*bossStallGoldMul*freshReplayMul)):0;
 if(typeof desertOnMonsterDeath==="function")desertOnMonsterDeath(m);
 if(typeof onMonsterKilledAlliedHooks==="function")onMonsterKilledAlliedHooks(m);
 if(m.giant){
  /* khổng lồ chết: vàng + EXP tung thành nhiều hạt quanh
     xác cho đã tay, cộng 1 rương Hiếm trở lên chắc chắn
     (Hiếm 70% · Sử thi 25% · Huyền thoại 5%) */
  const goldParts=6,xpParts=4;
  for(let i=0;i<xpParts;i++)
   spawnPickup("xp",Math.round(xpVal/xpParts*100)/100,
    m.x+rand(-46,46),m.y-8+rand(-18,18));
  for(let i=0;i<goldParts;i++)
   spawnPickup("gold",Math.max(1,Math.ceil(goldVal/goldParts)),
    m.x+rand(-52,52),m.y-4+rand(-20,20));
  if(typeof queueRewardChest==="function"){
   /* Đợt Tinh Anh đặc cấp dù có 2-3 con chỉ rơi đúng 1 rương duy nhất khi hạ con cuối của đợt */
   const pid=m.giantPackId||0;
   const packStillAlive=pid>0&&G.monsters.some(o=>o!==m&&!o.dead&&o.giant&&o.giantPackId===pid);
   if(!G.giantPackChestDone)G.giantPackChestDone={};
   if(!packStillAlive&&(!pid||!G.giantPackChestDone[pid])){
    if(pid)G.giantPackChestDone[pid]=true;
    const chest=queueRewardChest("giant",
     {context:"normal"},true);
    fxPool("card",m.x,m.y-70,{scale:1.6,layer:3});
    fxPool("coin",m.x,m.y-44,{scale:1.5,layer:3});
    sfx("card");
    if(typeof banner==="function")
     banner(tr("BANNER_GIANT_CHEST",{tier:chest.tierName}));
    logEvent("giant_chest",{detail:m.def.name+
     " khổng lồ rơi rương "+chest.tierName+" + "+goldVal+
     " vàng + "+fmtN(xpVal)+" EXP"});
   }
  }
 }else{
  spawnPickup("xp",xpVal,m.x,m.y-8);
  if(goldDrops)spawnPickup("gold",goldVal,m.x+rand(-14,14),m.y-4);
 }
 /* Nguồn rơi Đá Đỏ duy nhất từ Tinh Anh / Khổng Lồ (Map 2+ theo đúng eliteShardChance của cấu hình màn,
    có trần trận Map 2 = 5, Map 3 = 7 để chống chồng nguồn và lạm phát). */
 const stCfgShard=typeof worldStageConfig==="function"?worldStageConfig():null;
 const shardMap=stCfgShard&&stCfgShard.map?stCfgShard.map:((G.stage||1)>=3?3:(G.stage||1));
 const eliteShardCap=shardMap>=3?7:5;
 if(shardMap>=2&&!m.boss&&(m.elite||m.giant)&&(G.eliteShardsDropped||0)<eliteShardCap){
  const cfgCh=stCfgShard&&stCfgShard.eliteShardChance?stCfgShard.eliteShardChance:0.06;
  const dropP=m.giant?Math.max(0.08,cfgCh):cfgCh;
  const amt=m.giant?1:0.5;
  if(Math.random()<dropP){
   G.eliteShardsDropped=Math.round(((G.eliteShardsDropped||0)+amt)*10)/10;
   G.shardsRun=Math.round(((G.shardsRun||0)+amt)*10)/10;
   addText(m.x,m.y-58,"+"+String(amt).replace(".",",")+" Đá Đỏ","#ff5c7c",17);
   fx("ui/loot-beam",m.x,m.y-24,{scale:1.1,layer:3});
   sfx("card");
   logEvent("shard_drop",{detail:m.def.name+" rớt +"+amt+" Đá Đỏ"});
  }
 }
 if(G.economy){G.economy.xpDropped+=xpVal;
  if(goldDrops)G.economy.goldDropped+=goldVal}
 logEvent("kill",{detail:m.def.name+(goldDrops?
  " rớt "+goldVal+" vàng":" không rơi vàng")+" + "+xpVal+" EXP"});
 if(m.boss)onBossKilled(m);
}
function spawnPickup(kind,val,x,y){
 /* hạt gần nhau tự gộp thành hạt lớn (0.1.55, quái x3):
    trên 150 hạt thì gộp vào hạt cùng loại gần nhất trong
    120px; trên 260 hạt gộp vào hạt gần nhất bất kể xa */
 /* Gộp orb khi đông (kể cả khi đang bay về bằng Nam Châm)
    để tránh 300-600 viên cùng bay gây tụt FPS mà vẫn giữ
    nguyên 100% giá trị vàng và EXP. */
 if(G.orbs.length>90){
  let best=null,bd=110*110;
  for(const o of G.orbs){if(o.kind!==kind||o.done)continue;
   const d=dist2(x,y,o.x,o.y);if(d<bd){bd=d;best=o}}
  if(best){best.val=Math.round((best.val+val)*100)/100;
   best.life=Math.max(best.life,35);return best}
 }
 if(G.orbs.length>180){
  let best=null,bd=1e18;
  for(const o of G.orbs){if(o.kind!==kind||o.done)continue;
   const d=dist2(x,y,o.x,o.y);if(d<bd){bd=d;best=o}}
  if(best){best.val=Math.round((best.val+val)*100)/100;
   best.life=Math.max(best.life,35);return best}
 }
 const a=rand(0,Math.PI*2),sp=rand(35,105);
 const o={x,y,vx:Math.cos(a)*sp,vy:Math.sin(a)*sp-55,t:0,age:0,life:50,
  kind,val,state:"drop",phase:rand(0,6.28),done:false};
 G.orbs.push(o);
 /* nam châm cấp 1-5 kéo bị động ngay từ lúc đồ rơi, để món xa
    nhất cũng về lâu đài trong đúng số giây của cấp; cấp 0 đồ
    nằm trên đất chờ người chơi nhặt thủ công */
 if(typeof magnetLevel==="function"&&magnetLevel()>0&&
  typeof startOrbFly==="function")startOrbFly(o,"magnet");
 return o;
}
function addXp(v){
 G.xp+=v;
 while(G.xp>=G.xpNext){
  G.xp-=G.xpNext;G.level++;G.xpNext=xpNextFor(G.level);
  /* rương lên cấp vào hàng chờ; chỉ tự mở nếu Ngài bật tùy chọn đó */
  if(typeof queueRewardChest==="function")queueRewardChest("level");
  else G.rewardPicks++;
  logEvent("level_up",{detail:"lên cấp "+G.level});
  G.levelTimes.push(Math.ceil(G.time));
  fxPool("levelup",CX,CY-70,{scale:1.5,layer:3});
  fx("ui/level-up",CX,CY-40,{scale:1.6,layer:3});
  sfx("level");
 }
}
function damageTower(amount,srcX,srcY,opts){
 if(!G||G.over||!Number.isFinite(amount)||amount<=0)return;
 opts=opts||{};
 if(G.targetStats){G.targetStats.castleHits++;
  G.targetStats.castleDamageAttempted+=Math.ceil(amount)}
 /* bất tử Lâu Đài: ?debug=1, hoặc Thiên Mệnh 4025 bất tử
    toàn đội 5 giây (0.2.5) */
 if(typeof DEBUG_MODE!=="undefined"&&DEBUG_MODE&&G.debugInvincible)return;
 if((G.teamInvulnT||0)>0)return;
 if(G.relicCastleDmgTakenMul)amount*=G.relicCastleDmgTakenMul;
 if(opts.continuous){
  G.castleDmgAcc=(G.castleDmgAcc||0)+amount;
  if(G.castleDmgAcc<1)return;
  amount=Math.floor(G.castleDmgAcc);
  G.castleDmgAcc-=amount;
 }else amount=Math.ceil(amount);
 /* mọi đòn vào lâu đài đều ngừng hồi khiên/giáp, kể cả đòn
    khiên đỡ hết: hết bị đánh đủ 5 giây mới hồi tiếp */
 if(amount>0){G.shieldRegenDelay=CASTLE_SHIELD_DELAY;
  G.armorLastHit=G.time}
 if(G.shield>0){const absorbed=Math.min(G.shield,amount);G.shield-=absorbed;amount-=absorbed;
  if(G.damageTaken)G.damageTaken.shieldAbsorbed+=absorbed;
  fx("holy/aegis-ward",CX,CY-40,{scale:1.1,layer:2,alpha:0.9});}
 if(amount>0){
  /* Giáp là lớp riêng trước Máu: ST Phép phá Giáp x1,5,
     ST Vật Lý vào Giáp x0,5 rồi vào Máu x1,25, ST Phép
     vào Máu x0,8 (DMG_MULT dùng chung với quái) */
  const hpBefore=G.hp;
  applyLayerDamage(G,amount,opts.dmgType||"physical",false);
  if(G.damageTaken)
   G.damageTaken.castle+=Math.max(0,hpBefore-G.hp);
  G.shake=Math.max(G.shake,save.settings.shake?4:0);
  fxPool("hit",CX+rand(-24,24),CY-50,{scale:0.9,layer:2});
  sfx("hurt");
 }
 if(G.hp<=0){
  if(typeof tryTriggerHourglassRevive==="function"&&tryTriggerHourglassRevive())return;
  G.hp=0;gameOver(false);
 }
}
/* Giáp tự hồi 2%/giây sau 5 giây không bị đánh (Lâu Đài,
   tháp phụ, Tướng) */
function updateArmorRegen(dt){
 if(!G||G.over)return;
 const regen=(obj,maxArmor,lastHit)=>{
  if(!obj||!maxArmor||obj.armor>=maxArmor)return;
  if(G.time-(lastHit||-99)<5)return;
  obj.armor=Math.min(maxArmor,obj.armor+maxArmor*0.02*dt);
 };
 regen(G,G.maxArmor,G.armorLastHit);
 for(const id in G.towers){
  const t=G.towers[id];regen(t,t.maxArmor,t.lastHitT);
 }
 for(const id in G.minions){
  const mn=G.minions[id];
  if(mn.alive)regen(mn,mn.maxArmor,mn.lastHitT);
 }
}
function healTower(amount){
 if(!G||!Number.isFinite(amount)||G.pactNoCastleRegen)return;
 amount=Math.ceil(amount);
 if(G.hp>=G.maxHp||amount<=0)return;
 G.hp=Math.min(G.maxHp,G.hp+amount);
 if(Math.random()<0.5)fx("holy/holy-heal",CX+rand(-20,20),CY-60,{scale:0.85,layer:2});
}
function explodeBomber(m){
 m.exploded=true;
 fx("explosions/small-explosion",m.x,m.y-14,{scale:1.25,layer:2});
 fx("explosions/shrapnel-blast",m.x,m.y-14,{scale:1,layer:2});
 sfx("boom");G.shake=Math.max(G.shake,save.settings.shake?5:0);
 const d=Math.hypot(m.x-CX,m.y-CY);
 /* quái nổ sát tường Lâu Đài thì Lâu Đài chịu nổ thật kể cả
    khi còn tháp (0.2.1); 70% sát thương quái nổ: đau rõ
    nhưng một con không lấy nửa máu Lâu Đài đầu trận như mức
    160% cũ, tháp/Tướng vẫn chịu 220%/120% như cũ */
 if(d<145)damageTower(percentOfInt(m.dmg,70),m.x,m.y,{dmgType:"physical"});
 for(const id in G.minions){const mn=G.minions[id];
  if(mn.alive&&Math.hypot(mn.x-m.x,mn.y-m.y)<78)
   damageMinion(mn,percentOfInt(m.dmg,120),{dmgType:"physical",attacker:m})}
 for(const id in G.towers){const t=G.towers[id];
  if(Math.hypot(t.x-m.x,t.y-m.y)<92)
   damageSubTower(t,percentOfInt(m.dmg,220),{dmgType:"physical"})}
}
function damageMinion(mn,amount,opts){
 opts=opts||{};
 if(!mn||!mn.alive||!Number.isFinite(amount)||amount<=0)return;
 /* Thiên Mệnh 4025: bất tử toàn đội 5 giây (0.2.5) */
 if((G.teamInvulnT||0)>0||(mn.invulnT||0)>0)return;
 amount=Math.ceil(amount);
 const rawAmount=amount;
 /* Sát Thủ Lv10: né đòn 25% mọi đòn vào ảnh thật */
 if(mn.def.id==="assassin"&&(mn.level||1)>=10&&!opts.noDodge&&
    Math.random()<0.25){
  mn.dodgeCount=(mn.dodgeCount||0)+1;
  fx("shadow/shadow-step",mn.x,mn.y-16,{scale:0.9,layer:2});
  return;
 }
 /* Khiên Binh Lv5+: quái đánh vào khiên bị phản một phần sát
    thương; Lv10 phản mạnh hơn + choáng ngắn. Tướng đứng sau
    trong vùng khiên lớn (coverT) cũng được che + phản. */
 const shielded=mn.shieldT>0||(mn.coverT||0)>0;
 if(shielded&&opts.attacker&&!opts.attacker.dead&&
    opts.attacker.def&&mn.reflectPercent){
  const reflect=percentOfInt(rawAmount,mn.reflectPercent);
  if(reflect>0)damageMonster(opts.attacker,reflect,"holy",
   {stun:mn.shieldStun||0,source:"Tướng · Khiên Binh",
    dmgType:"physical",noCrit:true});
  fx("holy/shield-bubble",mn.x,mn.y-26,{scale:0.85,layer:2});
 }
 if(mn.shield>0){const ab=Math.min(mn.shield,amount);
  mn.shield-=ab;amount-=ab;if(amount<=0)return}
 if(mn.shieldT>0)amount=percentOfInt(amount,40); /* khiên của Khiên Binh */
 else if((mn.coverT||0)>0)amount=percentOfInt(amount,50); /* khiên lớn che Tướng phía sau */
 /* tiến hoá: Thần Thuẫn giảm 50%, Golem Titan giảm 40% sát thương nhận */
 if(typeof isEvolvedMinion==="function"&&isEvolvedMinion(mn)){
  if(mn.def.id==="shieldbearer")amount=percentOfInt(amount,50);
  else if(mn.def.id==="golem")amount=percentOfInt(amount,60);
 }
 mn.lastHitT=G.time;
 const hpBefore=mn.hp,armorBefore=mn.armor||0;
 applyLayerDamage(mn,amount,opts.dmgType||"physical",false);
 if(G.damageTaken)
  G.damageTaken.minion+=Math.max(0,hpBefore-mn.hp);
 mn.flash=0.09;
 /* log trận thật: máu/giáp Tướng giảm khi bị quái đánh */
 if(G.time-(mn.lastHitLogT||-9)>=1){
  mn.lastHitLogT=G.time;
  logEvent("minion_hit",{detail:mn.def.name+" bị đánh: Giáp "+
   Math.ceil(armorBefore)+" -> "+Math.ceil(mn.armor||0)+
   ", Máu "+Math.ceil(hpBefore)+" -> "+
   Math.ceil(Math.max(0,mn.hp))+"/"+mn.maxHp});
 }
 if(mn.hp<=0){
  mn.alive=false;mn.retreat=false;mn.deathX=mn.x;mn.deathY=mn.y;
  mn.hp=0;
  mn.respawnT=mn.respawnTotal=minionRespawnTime();
  /* Tướng chết về quảng trường Lâu Đài regen nhìn thấy rõ
     (0.1.103): đứng hàng trước Lâu Đài, thanh máu hồi dần
     từ 0 tới đầy trong đúng thời gian hồi sinh. */
  const regenIdx=Math.max(0,MINIONS.findIndex(d=>d.id===mn.def.id));
  mn.regenX=CX+(regenIdx-(MINIONS.length-1)/2)*36;
  mn.regenY=CY+96;
  mn.x=mn.regenX;mn.y=mn.regenY;
  if(G.corpses.length<26)G.corpses.push({id:mn.def.id,x:mn.x,y:mn.y,minion:true,level:mn.level,t0:performance.now(),flip:(mn.face||1)<0});
  fxPool("death",mn.x,mn.y-14,{scale:0.9,layer:2});
  if(G.balanceLog)G.balanceLog.minions.push({t:Math.ceil(G.time),
   name:mn.def.name,action:"ngã",respawnSeconds:Math.ceil(mn.respawnT)});
  logEvent("minion_down",{detail:mn.def.name+" chết, về Lâu Đài regen "+
   Math.ceil(mn.respawnT)+" giây (Máu 0/"+mn.maxHp+")"});
  sfx("die");
 }
}
