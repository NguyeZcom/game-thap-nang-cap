/* ============================================================
   14-render.js: Vẽ scene màn chơi: nền, thực thể sort chiều sâu, HUD canvas, banner
   Game Tháp Nâng Cấp · module classic script, nạp theo thứ tự số
   ============================================================ */
"use strict";
/* ---------------- VẼ SCENE ---------------- */
let ringFx=null,menuFxTimer=0,sunOverlayCache=null;
function hpBar(x,y,w,frac,color){
 ctx.fillStyle="rgba(0,0,0,.55)";ctx.fillRect(x-w/2,y,w,6);
 ctx.fillStyle=color;ctx.fillRect(x-w/2+1,y+1,(w-2)*clamp(frac,0,1),4);
}
/* VÒNG TRÒN DƯỚI CHÂN THEO ĐỘ HIẾM (0.1.55, chốt lại
   0.1.98): đây là dấu phân bậc DUY NHẤT của Tướng: thân
   Tướng luôn viền trắng, vòng chân màu phân cấp (Thường
   trắng bạc, Hiếm xanh lá, Sử thi tím, Huyền thoại vàng,
   Thần thoại xoay màu); quái tinh anh vòng xanh lá, khổng
   lồ vòng vàng kép. Vòng đứt xoay êm, không nhấp nháy. */
function drawAuraRing(x,y,rx,color,tsec,strong){
 const pulse=1+Math.sin(tsec*2.6+x*0.02)*0.04;
 ctx.save();
 ctx.globalAlpha=1;
 ctx.strokeStyle=color;ctx.lineWidth=strong?3.6:3.1;
 ctx.setLineDash([13,8]);ctx.lineDashOffset=-tsec*34;
 ctx.beginPath();ctx.ellipse(x,y,rx*pulse,rx*0.30*pulse,0,0,7);
 ctx.stroke();ctx.setLineDash([]);
 ctx.globalAlpha*=0.45;ctx.lineWidth=1.8;
 ctx.beginPath();ctx.ellipse(x,y,rx*0.80*pulse,rx*0.24*pulse,0,0,7);
 ctx.stroke();
 ctx.restore();
}
/* Kích thước Tướng chuẩn hoá theo chiều cao thân thật:
   - Lv1: 92-104px (to hơn quái thường)
   - Lv5 (x1,20): 110-125px (to rõ hơn cả quái tinh anh)
   - Lv10 Tiến hoá (x1,48): 136-154px (thân người thật ~3/4 Tháp Lv10) */
const MINION_BODY={swordsman:[221,98],shieldbearer:[209,98],
 archer:[196,92],pyromancer:[207,94],cryomancer:[196,94],
 assassin:[196,92],knight:[181,100],priest:[203,94],
 golem:[196,104],dragon:[190,96],
 hunter:[202,96],alchemist:[201,94],bard:[201,94],
 engineer:[204,96],necromancer:[211,98]};
function minionGrowth(level){
 const lv=Math.max(1,level||1);
 const maxLv=typeof minionMaxLevel==="function"
  ?minionMaxLevel():10;
 if(lv>=maxLv)return 1.48;
 return 1+0.05*Math.min(lv-1,8);
}
function minionBodyH(id,level){
 const b=MINION_BODY[id]||[196,96];
 return b[1]*minionGrowth(level);
}
function minionScale(id,level){
 const b=MINION_BODY[id]||[196,96];
 return b[1]/b[0]*minionGrowth(level);
}
function drawCorpse(c,now){
 const p=(now-c.t0)/750;if(p>=1)return false;
 const mul=c.giant?3.5:c.elite?1.22:c.eliteLight?1.15:1;
 const s=c.boss?1.45*(c.bossScale||1):c.minion?minionScale(c.id,c.level)
  :typeof pgScale==="function"?pgScale({id:c.id,size:c.size},mul)
  :(c.scale||3.2)*0.19;
 shadow(c.x,c.y+2,c.minion?minionBodyH(c.id,c.level)*0.34
  :(c.giant?64:24)*(c.boss?2:1),0.22*(1-p));
 drawChar(c.id,c.x,c.y,{scale:s,anim:"idle",flip:c.flip,fall:p,
  /* xác Tướng giữ đúng hình theo cấp lúc chết:
     Lv1-9 dạng thường, Lv10+ Tiến hoá hào quang */
  level:c.level,
  alpha:c.minion?undefined:1-p*0.55,t:now/1000,
  /* viền chỉ cho tinh anh thật/khổng lồ (0.1.75) */
  variant:c.giant?"giant":c.elite?"elite":undefined});
 return true;
}
/* Rương bản đồ có BẬC THẬT ngay từ lúc xuất hiện (Ngài
   chốt vĩnh viễn: THẺ QUY ĐỊNH RƯƠNG, rương Thường trắng
   xám, Hiếm xanh lá, Sử Thi tím, Huyền Thoại vàng, Thần
   Thoại 7 màu). Hình, màu và nhãn khớp đúng bậc đã quay
   lúc xuất hiện; đánh vỡ mở ra vẫn đúng bậc đó, thẻ chỉ
   được chọn lúc mở và thẻ cao nhất đúng bậc rương. */
const MAP_CHEST_COLORS={
 1:{main:"#c9bfa8",light:"#f2ecdd",dark:"#8a7f68",trim:"#6e7680",gem:"#9aa3ad",glow:"rgba(255,255,255,.55)"},
 2:{main:"#2f8f46",light:"#8fe3a0",dark:"#14532d",trim:"#b07d2b",gem:"#19d67c",glow:"rgba(60,255,130,.8)"},
 3:{main:"#7c3aed",light:"#e9c6ff",dark:"#3b1470",trim:"#c4b5fd",gem:"#d946ef",glow:"rgba(190,90,255,.92)"},
 4:{main:"#f5b921",light:"#fff0a3",dark:"#9a6200",trim:"#8a4b12",gem:"#e11d48",glow:"rgba(255,190,30,.95)"},
 5:{main:"#ff4fd8",light:"#ffd6fb",dark:"#2563eb",trim:"#ffd23c",gem:"#22d3ee",glow:"rgba(255,80,220,.95)"}};
function drawMapChest(chest,tsec){
 const tier=clamp(Math.floor(chest.tier||1),1,5);
 const col=MAP_CHEST_COLORS[tier];
 const bob=Math.sin(tsec*2.6+chest.wob)*3;
 const x=chest.x,y=chest.y+bob;
 const urgent=chest.life<=10;
 ctx.save();
 drawGlow(x,y-24,64,64,urgent
  ?["rgba(255,90,80,.8)","rgba(255,255,255,0)"]
  :[col.glow,"rgba(255,255,255,0)"]);
 shadow(chest.x,chest.y+10,40,0.3);
 ctx.translate(x,y);
 ctx.lineJoin="round";ctx.lineCap="round";
 const ink="#2b1a00";
 /* thân rương đúng màu bậc */
 ctx.lineWidth=3.4;ctx.strokeStyle=ink;ctx.fillStyle=col.main;
 ctx.beginPath();
 ctx.moveTo(-38,-26);ctx.lineTo(38,-26);ctx.lineTo(34,8);
 ctx.quadraticCurveTo(33,14,26,14);ctx.lineTo(-26,14);
 ctx.quadraticCurveTo(-33,14,-34,8);ctx.closePath();
 ctx.fill();ctx.stroke();
 ctx.fillStyle="rgba(255,255,255,.18)";ctx.fillRect(-38,-26,15,40);
 ctx.fillStyle="rgba(0,0,0,.16)";ctx.fillRect(24,-26,14,40);
 ctx.strokeStyle="rgba(43,26,0,.4)";ctx.lineWidth=2.2;
 ctx.beginPath();ctx.moveTo(-15,-24);ctx.lineTo(-14,12);
 ctx.moveTo(15,-24);ctx.lineTo(14,12);ctx.stroke();
 /* nắp rương */
 ctx.fillStyle=col.light;ctx.strokeStyle=ink;ctx.lineWidth=3.4;
 ctx.beginPath();
 ctx.moveTo(-38,-26);ctx.quadraticCurveTo(-36,-54,0,-56);
 ctx.quadraticCurveTo(36,-54,38,-26);ctx.closePath();
 ctx.fill();ctx.stroke();
 ctx.fillStyle="rgba(255,255,255,.28)";
 ctx.beginPath();
 ctx.moveTo(-32,-30);ctx.quadraticCurveTo(-28,-48,-8,-52);
 ctx.quadraticCurveTo(-22,-44,-24,-30);ctx.closePath();ctx.fill();
 /* đai và khóa đúng màu bậc, ngọc giữa khóa */
 ctx.fillStyle=col.trim;ctx.strokeStyle=ink;ctx.lineWidth=2.8;
 ctx.fillRect(-7,-56,14,70);ctx.strokeRect(-7,-56,14,70);
 ctx.fillStyle=col.dark;
 ctx.beginPath();ctx.roundRect(-40,-32,80,9,4);ctx.fill();ctx.stroke();
 ctx.fillStyle=col.trim;ctx.lineWidth=3;
 ctx.beginPath();ctx.roundRect(-10,-34,20,20,5);ctx.fill();ctx.stroke();
 ctx.fillStyle=col.gem;ctx.beginPath();ctx.arc(0,-27,3.4,0,7);ctx.fill();
 ctx.strokeStyle=ink;ctx.lineWidth=1.6;ctx.stroke();
 /* Map 3 Rương Đóng Băng: khối băng bán trong suốt bao ngoài (vẫn thấy rõ màu bậc rương bên trong) */
 if((chest.iceHp||0)>0){
  const dmgFrac=1-(chest.iceHp/Math.max(1,chest.iceMaxHp||6));
  ctx.fillStyle="rgba(145,230,255,0.36)";
  ctx.strokeStyle="rgba(215,248,255,0.92)";
  ctx.lineWidth=3;
  ctx.beginPath();
  ctx.moveTo(-48,-18);ctx.lineTo(-42,-64);ctx.lineTo(0,-72);
  ctx.lineTo(44,-62);ctx.lineTo(48,-16);ctx.lineTo(42,20);ctx.lineTo(-42,20);
  ctx.closePath();
  ctx.fill();ctx.stroke();
  /* vệt phản chiếu băng */
  ctx.strokeStyle="rgba(255,255,255,0.65)";ctx.lineWidth=2.4;
  ctx.beginPath();ctx.moveTo(-30,-52);ctx.lineTo(-10,-32);
  ctx.moveTo(12,-58);ctx.lineTo(30,-38);ctx.stroke();
  /* vết nứt tăng dần theo số đòn chuột */
  if(dmgFrac>0.15){
   ctx.strokeStyle="rgba(235,252,255,0.95)";ctx.lineWidth=2;
   ctx.beginPath();ctx.moveTo(-18,-44);ctx.lineTo(-4,-24);ctx.lineTo(-16,-6);
   if(dmgFrac>0.5){ctx.moveTo(16,-48);ctx.lineTo(6,-20);ctx.lineTo(22,4)}
   ctx.stroke();
  }
 }
 ctx.restore();
 /* nhãn ghi đúng tên bậc rương */
 {
  const label=tr("CHEST_TIER_NAME",
   {tier:chest.tierName||CHEST_TIERS[tier]});
  ctx.save();
  ctx.font="800 16px 'Vollkorn','Philosopher',serif";
  ctx.textAlign="center";ctx.textBaseline="middle";
  const tw=ctx.measureText(label).width+22,ly=y+36;
  ctx.fillStyle="rgba(20,26,24,.86)";ctx.strokeStyle=col.trim;
  ctx.lineWidth=2;
  ctx.beginPath();ctx.roundRect(x-tw/2,ly-12,tw,24,12);
  ctx.fill();ctx.stroke();
  ctx.fillStyle=col.light;ctx.fillText(label,x,ly+1);
  if((chest.iceHp||0)>0){
   const iceTxt="❄ Băng "+chest.iceHp+"/"+(chest.iceMaxHp||6)+" · Rê chuột phá";
   ctx.font="800 13.5px 'Philosopher',sans-serif";
   const iw=ctx.measureText(iceTxt).width+18,iy=Math.max(76,y-106);
   ctx.fillStyle="rgba(12,34,54,.92)";ctx.strokeStyle="#8ce8ff";ctx.lineWidth=1.8;
   ctx.beginPath();ctx.roundRect(x-iw/2,iy-11,iw,22,10);ctx.fill();ctx.stroke();
   ctx.fillStyle="#c9f6ff";ctx.fillText(iceTxt,x,iy+1);
  }
  ctx.restore();
 }
 hpBar(x,Math.max(92,y-86),104,chest.hp/chest.maxHp,col.trim);
 if(urgent){
  ctx.save();
  ctx.font="900 19px 'Vollkorn','Philosopher',serif";
  ctx.textAlign="center";ctx.lineWidth=4;
  ctx.strokeStyle="rgba(0,0,0,.65)";
  const cd=Math.ceil(chest.life)+"s";
  ctx.strokeText(cd,x,y+64);ctx.fillStyle="#ff8a7a";
  ctx.fillText(cd,x,y+64);
  ctx.restore();
 }
}

/* ---------------- CẢNH MENU CHỜ (0.1.97) ----------------
   Ngài chốt 0.1.97: cả THÁP lẫn TƯỚNG màn hình chờ đều
   bắn/đánh thật vào bầy quái lang thang ngẫu nhiên; quái
   chờ YẾU, chết trong 1-3 hit (đa số 1-2 hit, trâu nhất
   khổng lồ đúng 3 hit) để quái chết liên tục, rớt EXP/vàng
   thật, vàng bay vào Lâu Đài thật, nhịp giết nhanh đã mắt.
   Lượng quái giữ nguyên mức đã giảm 30% ở 0.1.96, spawn bù
   liên tục; không cộng tài nguyên thật, không đụng cân
   bằng trận thật.
   Ngài chốt: màn hình chờ spawn quái CỰC ĐÔNG và LIÊN TỤC.
   Mỗi lần tải trang vẫn ngẫu nhiên 4 tháp + 6 Tướng quanh
   lâu đài, nhưng thay con slime đơn độc cũ bằng cả bầy đủ
   18 chủng quái lang thang ngẫu nhiên khắp màn hình chờ,
   tự đổi hướng/tốc độ liên tục, không chạy vào rồi chạy ra
   theo mép; tháp chờ bắn thật, quái chết rớt vàng + EXP rồi
   vật phẩm tự bay theo đường cong vào Lâu Đài (chỉ hiển thị
   cảnh chờ, không cộng tài nguyên thật).
   Bầy vẽ trên canvas phủ riêng (#menuSwarm) nên điện thoại
   panel che kín canvas chính vẫn thấy quái khắp màn hình;
   canvas không nhận chạm, nút menu bấm bình thường.
   Spawn chia theo khung hình như 0.1.94, trần số quái theo
   diện tích màn hình + cấp đồ họa, khung hình chậm thì tự
   hạ trần. Không chữ, không thanh máu, không đụng trận
   thật/save/cân bằng. */
function shuffledIds(list,n){
 const a=list.map(x=>x.id);
 for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}
 return a.slice(0,n);
}
let MENU_TOWERS=shuffledIds(TOWERS,4);
let MENU_MINIONS=shuffledIds(MINIONS,6);
const MENU_ROTATE_INTERVAL=20;
let menuRotateT=MENU_ROTATE_INTERVAL;
let menuBgSyncTheme=0;
function rotateMenuRoster(withFx){
 MENU_TOWERS=shuffledIds(TOWERS,4);
 MENU_MINIONS=shuffledIds(MINIONS,6);
 MENU_TOWERS.forEach((id,i)=>{
  const tw=MENU_TOWER_STATE[i];if(!tw)return;
  tw.def=TOWERS.find(t=>t.id===id)||TOWERS[0];
  tw.atkT=0;tw.beamTarget=null;tw.beamTargets=null;
  tw.menuTarget=null;tw.menuShotT=0.25+i*0.2;tw.menuBeamT=0;
  if(withFx&&tw.x&&tw.y)menuFxPush("holy/healing-circle",tw.x*VIEW,tw.y*VIEW-20,{scale:0.85,dur:0.8,alpha:0.8});
 });
 MENU_MINIONS.forEach((id,i)=>{
  const mn=MENU_MINION_STATE[i];if(!mn)return;
  mn.def=MINIONS.find(m=>m.id===id)||MINIONS[0];
  mn.id=id;mn.atkT=0;mn.menuTarget=null;mn.menuShotT=0.3+i*0.16;
  if(withFx&&mn.x&&mn.y)menuFxPush("holy/healing-circle",mn.x*VIEW,mn.y*VIEW-20,{scale:0.7,dur:0.75,alpha:0.75});
 });
}
/* CẢNH MENU TIẾN HOÁ THEO VÀNG TÍCH LŨY (0.1.91, Ngài chốt):
   tổng vàng đã nhận toàn bộ các lần chơi kể cả đã tiêu
   (save.lifetimeGoldEarned, core-save.js) quyết định bậc
   tháp + Tướng đứng chờ quanh Lâu Đài:
   - chưa đủ 9.999: toàn bộ dạng thường Lv1.
   - đủ 9.999: 1 tháp + 1 Tướng Tiến hoá Lv10, còn lại Lv1.
   - đủ 100.000: 4 tháp + 6 Tướng Tiến hoá Lv10.
   Không còn hình mốc Lv5; cấp quy về Lv1 dạng thường hoặc
   Lv10 Tiến hoá để dùng đúng ảnh/kích thước/hào quang.
   Danh tính tháp/Tướng vẫn ngẫu nhiên mỗi lần tải trang như
   cũ; chỉ bậc thay đổi, và đọc lại tổng mỗi khung hình nên
   vừa nhận thưởng xong quay về menu là cảnh đổi ngay. */
const MENU_GOLD_TIER2=9999,MENU_GOLD_TIER3=100000;
function menuGoldStage(){
 const total=typeof lifetimeGoldTotal==="function"
  ?lifetimeGoldTotal():0;
 return total>=MENU_GOLD_TIER3?2:total>=MENU_GOLD_TIER2?1:0;
}
const MENU_TOWER_LEVELS=[[1,1,1,1],[1,1,10,1],[10,10,10,10]];
const MENU_MINION_LEVELS=[[1,1,1,1,1,1],[1,1,1,1,1,10],
 [10,10,10,10,10,10]];
function menuTowerLevels(){return MENU_TOWER_LEVELS[menuGoldStage()]}
function menuMinionLevels(){return MENU_MINION_LEVELS[menuGoldStage()]}
/* trạng thái animation tấn công của 4 tháp menu: giữ nguyên
   object qua các khung hình để nhịp đánh chạy êm, tháp bắn
   bầy quái chờ là tháp thật sự chuyển động theo loại */
const MENU_TOWER_STATE=MENU_TOWERS.map((id,i)=>({
 def:TOWERS.find(t=>t.id===id)||TOWERS[0],x:0,y:0,level:1,
 flash:0,menuScene:true,atkT:0,atkDur:0.42,atkDx:0,atkDy:-1,
 beamTarget:null,beamTargets:null,beamX:0,beamY:0,
 menuShotT:0.25+i*0.22,menuTarget:null,menuBeamT:0}));
/* trạng thái tấn công của 6 Tướng menu (0.1.97): Tướng chờ
   không còn đứng idle, mỗi Tướng tự chọn quái gần nhất,
   quay mặt về mục tiêu, chạy animation attack, lao người
   theo đòn và phóng đạn/lưỡi chém thật vào quái */
const MENU_MINION_STATE=MENU_MINIONS.map((id,i)=>({
 def:MINIONS.find(m=>m.id===id)||MINIONS[0],id:id,x:0,y:0,
 level:1,ph:i*1.7,flip:false,atkT:0,atkDur:0.38,
 atkDx:1,atkDy:0,menuShotT:0.35+i*0.17,menuTarget:null,
 offX:0,offY:0,roamAngle:i*1.1,roamT:0.6+i*0.3,moving:false}));
const menuSwarm={monsters:[],shots:[],drops:[],impacts:[],fx:[],
 deck:[],deckAt:0,burstT:2.2,surgeUntil:0,frameEma:16.7,
 lastNow:0,adaptT:0,dynamicCap:0,graphics:"",target:0,
 spawned:0,killed:0,exited:0,shotsFired:0,hits:0,
 towerShotsFired:0,heroShotsFired:0,towerHits:0,heroHits:0,
 killHits:0,hitHistogram:[0,0,0,0],startNow:0,
 droppedGold:0,droppedXp:0,collectedGold:0,collectedXp:0,
 castleCycleT:0,castleAbsorb:0,castleBoomT:0,
 castleX:0,castleY:0,canvas:null,ctx:null,vw:0,vh:0,dpr:0};
/* 0.1.96 (Ngài chốt): giảm đúng 30% lượng quái màn hình chờ
   so với 0.1.95. Máy tính 1440x900 cấp RAM 8Gb: trần gốc
   136 -> 95 con, đợt dâng 152 -> khoảng 106 con; điện thoại
   dọc khoảng 73 -> khoảng 51 con lúc dâng. Củ Khoai Tây và
   Siêu Máy Tính Nasa cũng giảm cùng tỉ lệ 30%. */
function menuSwarmTargetCount(vw,vh){
 const key=graphicsKey();
 const base=key==="potato"?53:key==="nasa"?120:95;
 const area=Math.sqrt(Math.max(1,vw*vh)/(1440*900));
 return clamp(Math.round(base*area),key==="potato"?31:41,129);
}
function menuSwarmStats(){
 const types=new Set();let alive=0;
 for(const m of menuSwarm.monsters){
  types.add(m.def.id);if(m.deadT<=0&&!m.retiring)alive++;
 }
 return{count:menuSwarm.monsters.length,alive:alive,
  target:menuSwarm.target,cap:menuSwarm.dynamicCap,
  types:Array.from(types),typeCount:types.size,
  shots:menuSwarm.shots.length,shotsFired:menuSwarm.shotsFired,
  hits:menuSwarm.hits,drops:menuSwarm.drops.length,
  goldDrops:menuSwarm.drops.filter(d=>d.kind==="gold").length,
  xpDrops:menuSwarm.drops.filter(d=>d.kind==="xp").length,
  flyingDrops:menuSwarm.drops.filter(d=>d.state==="fly").length,
  droppedGold:menuSwarm.droppedGold,droppedXp:menuSwarm.droppedXp,
  collectedGold:menuSwarm.collectedGold,
  collectedXp:menuSwarm.collectedXp,
  spawned:menuSwarm.spawned,
  killed:menuSwarm.killed,exited:menuSwarm.exited,
  towerShotsFired:menuSwarm.towerShotsFired,
  heroShotsFired:menuSwarm.heroShotsFired,
  towerHits:menuSwarm.towerHits,heroHits:menuSwarm.heroHits,
  avgHitsPerKill:menuSwarm.killed>0?
   menuSwarm.killHits/menuSwarm.killed:0,
  hitHistogram:menuSwarm.hitHistogram.slice(),
  elapsedSec:menuSwarm.startNow>0?
   Math.max(0,(performance.now()-menuSwarm.startNow)/1000):0,
  killsPerMinute:menuSwarm.startNow>0&&
   performance.now()>menuSwarm.startNow?
   menuSwarm.killed*60000/
    (performance.now()-menuSwarm.startNow):0,
  frameEma:menuSwarm.frameEma,
  fps:menuSwarm.frameEma>0?1000/menuSwarm.frameEma:0};
}
/* bốc chủng quái theo bộ bài xáo trộn đủ 18 chủng: chủng
   nào cũng xuất hiện đều, không chủng hiếm bị mất hút */
function nextMenuMonsterDef(){
 if(menuSwarm.deckAt>=menuSwarm.deck.length){
  menuSwarm.deck=MONSTERS.slice();
  for(let i=menuSwarm.deck.length-1;i>0;i--){
   const j=Math.floor(Math.random()*(i+1));
   [menuSwarm.deck[i],menuSwarm.deck[j]]=
    [menuSwarm.deck[j],menuSwarm.deck[i]];
  }
  menuSwarm.deckAt=0;
 }
 return menuSwarm.deck[menuSwarm.deckAt++];
}
function menuSwarmPoint(vw,vh,cx,cy){
 /* Cân bằng đều nửa trên & nửa dưới màn hình; cho phép một lượng nhỏ
    quái (~12%) xuất hiện & đi lướt lên vùng HUD/menu bên trái cho sinh động */
 let topCnt=0,botCnt=0,hudCnt=0;
 const midY=vh*0.5,hudW=Math.min(340,vw*0.32);
 for(const m of menuSwarm.monsters){
  if(m.deadT>0||m.retiring)continue;
  if(m.y<midY)topCnt++;else botCnt++;
  if(m.x<hudW)hudCnt++;
 }
 const minY=54,maxY=Math.max(55,vh-18);
 let y;
 if(topCnt+2<botCnt)y=rand(minY,Math.max(minY+1,midY));
 else if(botCnt+2<topCnt)y=rand(midY,maxY);
 else y=rand(minY,maxY);
 if(Math.random()<0.18)return{
  x:clamp(cx+rand(-220,220),26,vw-26),
  y:clamp(cy+rand(-190,190),minY,maxY)};
 const allowHud=hudCnt<8&&Math.random()<0.14;
 const x=allowHud?rand(26,Math.max(27,hudW)):rand(Math.min(vw-40,hudW),Math.max(hudW+1,vw-26));
 return{x,y};
}
function spawnMenuMonster(vw,vh,cx,cy,initial){
 const def=nextMenuMonsterDef();
 const roll=Math.random();
 const variant=roll<0.014?"giant":roll<0.084?"elite":undefined;
 const sizeMul=clamp(Math.min(vw,vh)/780,0.66,1);
 const variantMul=variant==="giant"?1.6:variant==="elite"?1.12:1;
 /* 0.1.96: quái xuất hiện rải khắp màn hình chờ rồi lang
    thang ngẫu nhiên; tuyệt đối không tràn vào từ mép và
    không chạy ra mép theo vòng đời như bản cũ. */
 const p=menuSwarmPoint(vw,vh,cx,cy);
 menuSwarm.monsters.push({def:def,variant:variant,x:p.x,y:p.y,
  heading:rand(0,Math.PI*2),turnRate:rand(-1.4,1.4),
  turnT:rand(0.35,1.8),speedMul:rand(0.55,1.25),
  flip:Math.random()<0.5,age:initial?rand(0,0.3):0,
  retiring:false,fadeT:0,hitT:0,deadT:0,hitsTaken:0,
  /* 0.1.97 (Ngài chốt "1-3 hit chết"): quái thường 1 hit
     (55%) hoặc 2 hit (45%), tinh anh 2 hit (70%) hoặc
     3 hit (30%), khổng lồ đúng 3 hit. Đa số chết 1-2 hit,
     không con nào quá 3 hit. */
  hp:variant==="giant"?3:
   variant==="elite"?(Math.random()<0.7?2:3):
   (Math.random()<0.55?1:2),
  speed:def.speed*rand(0.9,1.35)*(variant==="giant"?0.72:1),
  scale:pgScale(def,sizeMul*variantMul*rand(0.9,1.07)),
  shadowW:def.size*sizeMul*
   (variant==="giant"?1.7:variant==="elite"?1.12:1)*0.52,
  phase:rand(0,20)});
 menuSwarm.spawned++;
}
function spawnMenuDrops(m){
 /* Quái chết trên màn hình chờ rớt vàng + EXP thật tại đúng
    vị trí chết. Đây là cảnh chờ trình diễn nên vàng/EXP chỉ
    bay vào Lâu Đài để hiển thị, không cộng tài nguyên thật,
    không phá save và không phá cân bằng trận thật. */
 const mul=m.variant==="giant"?5:m.variant==="elite"?2.5:1;
 const goldTotal=Math.max(1,Math.round((m.def.gold||1)*mul));
 const xpTotal=Math.max(1,Math.round((m.def.xp||1)*mul));
 const goldParts=m.variant==="giant"?5:m.variant==="elite"?3:1;
 const xpParts=m.variant==="giant"?3:m.variant==="elite"?2:1;
 const add=(kind,total,parts)=>{
  let left=total;
  for(let i=0;i<parts;i++){
   const val=i===parts-1?left:
    Math.max(1,Math.round(total/parts));
   left-=val;
   const a=rand(0,Math.PI*2),r=rand(8,30);
   const gx=clamp(m.x+Math.cos(a)*r,18,menuSwarm.vw-18);
   const gy=clamp(m.y+Math.sin(a)*r*0.45+rand(2,14),
    52,menuSwarm.vh-16);
   menuSwarm.drops.push({kind:kind,val:val,
    x:m.x+rand(-8,8),y:m.y-18+rand(-6,6),
    groundX:gx,groundY:gy,vx:(gx-m.x)*rand(1.6,2.4),
    vy:rand(-150,-95),age:0,wait:rand(0.42,0.82),
    state:"ground",t:0,dur:1,sx:0,sy:0,cx:0,cy:0,
    tx:0,ty:0,trail:[],phase:rand(0,20)});
  }
 };
 add("gold",goldTotal,goldParts);
 add("xp",xpTotal,xpParts);
 menuSwarm.droppedGold+=goldTotal;
 menuSwarm.droppedXp+=xpTotal;
 /* trần vật phẩm để cảnh chờ luôn mượt: quá đông thì món cũ
    nhất bắt đầu bay về Lâu Đài ngay, không xóa mất giữa chừng */
 for(const d of menuSwarm.drops)
  if(menuSwarm.drops.length>170&&d.state==="ground")
   d.wait=Math.min(d.wait,d.age);
}
function damageMenuMonster(m,source){
 if(!m||m.deadT>0||m.retiring)return;
 m.hp--;m.hitsTaken++;m.hitT=0.22;menuSwarm.hits++;
 if(source==="hero")menuSwarm.heroHits++;
 else menuSwarm.towerHits++;
 menuSwarm.impacts.push({x:m.x,y:m.y-18,t:0,dur:0.28,
  color:"#fff3c4",r:m.variant==="giant"?34:24});
 if(menuSwarm.impacts.length>48)menuSwarm.impacts.shift();
 if(m.hp<=0){
  m.deadT=0.55;menuSwarm.killed++;
  menuSwarm.killHits+=m.hitsTaken;
  menuSwarm.hitHistogram[Math.min(3,m.hitsTaken-1)]++;
  spawnMenuDrops(m);
 }
}
/* Chọn mục tiêu cho tháp/Tướng chờ (0.1.97): quái gần nhất
   nhưng trừ điểm theo số đạn đang bay tới nó; quái đã đủ
   đạn bay tới để chết thì gần như không ai bắn thêm, đòn
   tản ra khắp bầy, quái pop chết ở nhiều chỗ cùng lúc
   thay vì 10 xạ thủ dồn một con rồi phí đạn. */
function menuPickTarget(tx,ty,range){
 let best=null,bestScore=range;
 for(const m of menuSwarm.monsters){
  if(m.deadT>0||m.retiring)continue;
  const d=Math.hypot(m.x-tx,m.y-ty);
  if(d>range)continue;
  let incoming=0;
  for(const sh of menuSwarm.shots)
   if(sh.target===m)incoming++;
  if(incoming>=m.hp)continue;
  const score=d+incoming*300;
  if(score<bestScore){bestScore=score;best=m}
 }
 return best;
}
/* VFX màn hình chờ (Ngài chốt 25/12/2026): cùng hiệu ứng PVFX
   như trong trận, vẽ trên canvas phủ riêng theo tọa độ màn hình.
   fx chờ có delay để Hố Đen nổ kết thúc sau nhịp gravity-well. */
function menuFxPush(id,x,y,opts){
 opts=opts||{};
 menuSwarm.fx.push({id:id,x:x,y:y,t:-(opts.delay||0),
  dur:opts.dur||1.1,scale:opts.scale||1,rot:opts.rot||0,
  flip:!!opts.flip,hue:opts.hue||0,
  alpha:opts.alpha==null?1:opts.alpha});
 if(menuSwarm.fx.length>90)menuSwarm.fx.shift();
}
function menuShotVfx(sh){
 const id=sh.def&&sh.def.id;
 if(sh.source==="tower"){
  switch(id){
   case "archer":return{flight:"projectiles/arrow-flight",
    flightScale:1.05,ballistic:true,
    impact:[{id:"projectiles/holy-lance-impact",scale:1.05}]};
   case "cannon":return{flight:"smoke/gunpowder-smoke",
    flightScale:0.8,
    impact:[{id:"explosions/small-explosion",scale:1.2}]};
   case "frost":return{flight:"projectiles/ice-shard-flight",
    flightScale:0.9,impact:[{id:"ice/frost-nova",scale:1.1}]};
   case "tesla":return{flight:null,
    impact:[{id:"lightning/chain-lightning",scale:1}]};
   case "venom":return{flight:"projectiles/acid-glob-flight",
    flightScale:0.95,
    impact:[{id:"explosions/toxic-explosion",scale:1.25},
     {id:"explosions/fire-nova",scale:1.15,hue:95,delay:0.18,
      dur:1.5}]};
   case "flame":return{flight:"projectiles/fireball-flight",
    flightScale:1,
    impact:[{id:"explosions/fire-nova",scale:1.25}]};
   case "quake":return{flight:null,
    impact:[{id:"impacts/ground-slam",scale:1.35}]};
   case "void":return{flight:"arcane/gravity-well",
    flightScale:0.65,
    impact:[{id:"arcane/gravity-well",scale:1.35,dur:1.5},
     {id:"shadow/shadow-cast",scale:1.25,delay:0.9},
     {id:"shadow/void-implosion",scale:1.35,delay:0.9}]};
   case "heal":return{flight:null,
    impact:[{id:"holy/healing-circle",scale:1.2}]};
   default:return{flight:null,impact:[]};
  }
 }
 switch(id){
  case "swordsman":return{flight:"melee/greatsword-sweep",
   flightScale:1.15,impact:[{id:"melee/greatsword-sweep",scale:1.15}]};
  case "shieldbearer":return{flight:"scifi/plasma-impact",
   flightScale:1.05,impact:[{id:"scifi/plasma-impact",scale:1.2}]};
  case "archer":return{flight:"projectiles/arrow-flight",
   flightScale:1,ballistic:true,
   impact:[{id:"projectiles/holy-lance-impact",scale:1}]};
  case "pyromancer":return{flight:"projectiles/fireball-flight",
   flightScale:1,impact:[{id:"explosions/fire-nova",scale:1.15}]};
  case "cryomancer":return{flight:"projectiles/water-bolt-flight",
   flightScale:1.05,
   impact:[{id:"projectiles/ice-shard-impact",scale:1}]};
  case "assassin":return{flight:"melee/x-slash",
   flightScale:1.1,impact:[{id:"melee/x-slash",scale:1.25}]};
  case "knight":return{flight:"melee/heavy-cleave",
   flightScale:1.1,impact:[{id:"melee/heavy-cleave",scale:1.2}]};
  case "golem":return{flight:"melee/hammer-smash",
   flightScale:1.1,impact:[{id:"impacts/ground-slam",scale:1.2}]};
  case "dragon":return{flight:null,
   impact:[{id:"fire/meteor-strike",scale:1.15,dur:1.56}]};
  default:return{flight:null,impact:[]};
 }
}
function menuTowerPos(cx,cy,i){
 const a=-Math.PI*0.75+i*(Math.PI/2),r=clamp(Math.min(W,H)*0.235,84,190);
 return{x:cx+Math.cos(a)*r,y:cy+Math.sin(a)*r};
}
function updateMenuSwarm(dt,cx,cy,now){
 const canvas=$("menuSwarm");if(!canvas)return;
 if(menuSwarm.canvas!==canvas){
  menuSwarm.canvas=canvas;
  menuSwarm.ctx=canvas.getContext("2d");
 }
 const vw=window.innerWidth,vh=window.innerHeight;
 /* 0.2.60: canvas bầy quái menu trần DPR 1,25 trên
    mobile/tablet, 2 trên máy tính như cũ */
 const dpr=Math.min(isMobileLayout(vw,vh)?1.25:2,
  window.devicePixelRatio||1,graphicsLevel().dprCap);
 if(menuSwarm.vw!==vw||menuSwarm.vh!==vh||menuSwarm.dpr!==dpr){
  const resized=menuSwarm.vw>0;
  menuSwarm.vw=vw;menuSwarm.vh=vh;menuSwarm.dpr=dpr;
  /* 0.2.65 chống nháy: kích thước pixel không đổi thì
     không gán lại canvas (gán là xóa trắng bitmap);
     đổi thật thì drawMenuSwarm vẽ lại ngay sau trong
     cùng khung render nên không có khung trống. */
  const pw=Math.round(vw*dpr),ph=Math.round(vh*dpr);
  if(canvas.width!==pw||canvas.height!==ph){
   canvas.width=pw;canvas.height=ph;
  }
  menuSwarm.ctx.setTransform(dpr,0,0,dpr,0,0);
  menuSwarm.ctx.imageSmoothingEnabled=false;
  if(resized)for(const m of menuSwarm.monsters){
   m.x=clamp(m.x,26,vw-26);m.y=clamp(m.y,58,vh-18);
  }
 }
 dt=Math.min(dt,0.05);
 if(!menuSwarm.startNow)menuSwarm.startNow=now;
 /* tự hạ trần khi khung hình chậm, hồi lại khi máy khỏe */
 if(menuSwarm.lastNow&&now>menuSwarm.lastNow){
  const frame=now-menuSwarm.lastNow;
  /* kẹp khung dài lẻ ở 34ms: một khung khựng do tải ảnh/GC
     không kéo trần xuống oan, chỉ chậm đều mới tự hạ trần */
  if(frame<250)menuSwarm.frameEma=
   menuSwarm.frameEma*0.92+Math.min(frame,34)*0.08;
 }
 menuSwarm.lastNow=now;
 const desired=menuSwarmTargetCount(vw,vh);
 menuSwarm.target=desired;
 if(menuSwarm.graphics!==graphicsKey()||!menuSwarm.dynamicCap){
  menuSwarm.graphics=graphicsKey();
  menuSwarm.dynamicCap=desired;
 }
 menuSwarm.dynamicCap=Math.min(menuSwarm.dynamicCap,desired);
 menuSwarm.adaptT-=dt;
 if(menuSwarm.adaptT<=0){
  menuSwarm.adaptT=2;
  if(menuSwarm.frameEma>24)
   menuSwarm.dynamicCap=Math.max(
    graphicsKey()==="potato"?25:34,
    Math.floor(menuSwarm.dynamicCap*0.85));
  else if(menuSwarm.frameEma<13.5)
   menuSwarm.dynamicCap=Math.min(desired,
    Math.ceil(menuSwarm.dynamicCap*1.12)+1);
 }
 /* vài giây một đợt dâng: trần tạm tăng 12% rồi rút xuống,
    quái bị bắn hạ luôn có quái mới xuất hiện rải khắp màn thay */
 menuSwarm.burstT-=dt;
 if(menuSwarm.burstT<=0){
  menuSwarm.burstT=rand(2.4,3.8);
  menuSwarm.surgeUntil=now+2600;
 }
 const surge=now<menuSwarm.surgeUntil?1.12:1;
 const cap=Math.round(menuSwarm.dynamicCap*surge);
 let alive=0;
 for(const m of menuSwarm.monsters)
  if(m.deadT<=0&&!m.retiring)alive++;
 /* Trần hạ xuống: chọn NGẪU NHIÊN trong danh sách quái sống để mờ dần
    (KHÔNG duyệt từ index 0 vì mảng được sort theo y tăng dần ở drawMenuSwarm,
    duyệt từ 0 sẽ luôn xóa sạch quái nửa trên màn hình!). */
 if(alive>cap){
  let retire=Math.min(alive-cap,
   menuSwarm.frameEma>34?8:4);
  const cands=[];
  for(const m of menuSwarm.monsters)
   if(m.deadT<=0&&!m.retiring)cands.push(m);
  while(retire>0&&cands.length){
   const k=Math.floor(Math.random()*cands.length);
   const pickM=cands.splice(k,1)[0];
   pickM.retiring=true;pickM.fadeT=0.45;retire--;alive--;
  }
 }
 /* chia spawn theo khung hình: tối đa 12 con/khung lúc lấp
    đầy, khung hình chậm còn 5 con/khung, không đứng hình */
 let budget=menuSwarm.frameEma>24?5:
  graphicsKey()==="potato"?7:12;
 const castleX=cx*VIEW,castleY=cy*VIEW;
 menuSwarm.castleX=castleX;menuSwarm.castleY=castleY;
 while(budget-->0&&alive<cap){
  spawnMenuMonster(vw,vh,castleX,castleY,
   menuSwarm.spawned<desired&&alive<desired*0.85);
  alive++;
 }
 /* Lang thang ngẫu nhiên thật: mỗi con có hướng riêng, tự
    đổi tốc độ và độ cong đường chạy sau từng khoảng ngắn.
    Chỉ khi sát mép màn hình mới bẻ hướng dần vào trong để
    không kẹt ngoài màn; không có điểm đến cố định, không
    vòng đời chạy vào/chạy ra. */
 let write=0;
 for(let i=0;i<menuSwarm.monsters.length;i++){
  const m=menuSwarm.monsters[i];
  m.age+=dt;m.hitT=Math.max(0,m.hitT-dt);
  if(m.deadT>0){
   m.deadT-=dt;
   if(m.deadT>0)menuSwarm.monsters[write++]=m;
   continue;
  }
  if(m.retiring){
   m.fadeT-=dt;
   if(m.fadeT>0)menuSwarm.monsters[write++]=m;
   continue;
  }
  m.turnT-=dt;
  if(m.turnT<=0){
   m.turnT=rand(0.45,1.9);
   /* phần lớn là cong nhẹ, thỉnh thoảng mới đổi hướng rõ */
   m.turnRate=Math.random()<0.18?rand(-2.4,2.4):rand(-1.15,1.15);
   m.speedMul=rand(0.5,1.3);
  }
  m.heading+=m.turnRate*dt;
  const margin=54;
  if(m.x<margin||m.x>vw-margin||m.y<76||m.y>vh-margin){
   const want=Math.atan2(vh*0.52-m.y,vw*0.5-m.x)+rand(-0.45,0.45);
   let diff=want-m.heading;
   while(diff>Math.PI)diff-=Math.PI*2;
   while(diff<-Math.PI)diff+=Math.PI*2;
   m.heading+=clamp(diff,-2.8*dt,2.8*dt);
  }
  const step=m.speed*m.speedMul*(m.hitT>0?0.45:1)*dt;
  m.x=clamp(m.x+Math.cos(m.heading)*step,22,vw-22);
  m.y=clamp(m.y+Math.sin(m.heading)*step,54,vh-16);
  if(Math.cos(m.heading)<-0.18)m.flip=true;
  else if(Math.cos(m.heading)>0.18)m.flip=false;
  menuSwarm.monsters[write++]=m;
 }
 menuSwarm.monsters.length=write;
 /* 4 tháp chờ bắn vào bầy quái: đạn đuổi theo mục tiêu,
    tháp Ánh Sáng chiếu tia liên tục như trong trận */
 for(const tw of MENU_TOWER_STATE){
  tw.atkT=Math.max(0,(tw.atkT||0)-dt);
  tw.menuShotT-=dt;
  const tx=tw.x*VIEW,ty=tw.y*VIEW;
  let target=tw.menuTarget;
  if(target&&(target.deadT>0||target.retiring))target=null;
  if(target&&tw.def.behavior==="beam"){
   tw.beamTarget={x:target.x/VIEW,y:target.y/VIEW,dead:false};
   tw.beamTargets=[tw.beamTarget];
   tw.beamX=target.x/VIEW;tw.beamY=(target.y-16)/VIEW;
   const ddx=target.x-tx,ddy=(target.y-16)-(ty-64*VIEW);
   const dd=Math.hypot(ddx,ddy)||1;
   tw.atkDx=ddx/dd;tw.atkDy=ddy/dd;
   tw.menuBeamT-=dt;
   if(tw.menuBeamT<=0){
    tw.menuBeamT=0.55;menuSwarm.shotsFired++;
    menuSwarm.towerShotsFired++;
    damageMenuMonster(target,"tower");
   }
  }
  if(tw.menuShotT>0){tw.menuTarget=target;continue}
  const range=Math.max(620,Math.hypot(vw,vh)*0.62);
  const best=menuPickTarget(tx,ty,range);
  const bestD=best?Math.hypot(best.x-tx,best.y-ty):range;
  if(!best){
   tw.menuTarget=null;tw.beamTarget=null;
   tw.beamTargets=null;tw.menuShotT=0.25;continue;
  }
  tw.menuTarget=best;
  tw.menuShotT=rand(0.55,0.95)*
   (graphicsKey()==="potato"?1.35:1);
  const ddx=best.x-tx,ddy=(best.y-16)-(ty-64*VIEW);
  const dd=Math.hypot(ddx,ddy)||1;
  tw.atkDx=ddx/dd;tw.atkDy=ddy/dd;
  tw.atkDur=tw.def.id==="quake"||tw.def.id==="cannon"?0.5:0.42;
  tw.atkT=tw.atkDur;
  if(tw.def.behavior==="beam"){
   tw.beamTarget={x:best.x/VIEW,y:best.y/VIEW,dead:false};
   tw.beamTargets=[tw.beamTarget];
   tw.beamX=best.x/VIEW;tw.beamY=(best.y-16)/VIEW;
   tw.menuBeamT=0.35;
  }else{
   menuSwarm.shotsFired++;menuSwarm.towerShotsFired++;
   if(tw.def.id==="heal"){
    menuFxPush("holy/healing-circle",castleX,castleY-30,
     {scale:1.35,dur:1.5});
   }else{
    menuSwarm.shots.push({x:tx,y:ty-64*VIEW,sx:tx,
     sy:ty-64*VIEW,t:0,target:best,def:tw.def,source:"tower",level:tw.level,
     trail:[],dur:clamp(bestD/540,0.22,0.95)});
   }
  }
 }
 /* 6 Tướng chờ đánh thật (0.1.97): mỗi Tướng tự chọn quái
    gần nhất trong tầm, quay mặt + animation attack + lao
    người theo đòn; cận chiến phóng lưỡi chém, còn lại
    phóng đạn theo nguyên tố, chạm quái mới trừ máu */
 for(const mn of MENU_MINION_STATE){
  mn.atkT=Math.max(0,(mn.atkT||0)-dt);
  /* Tướng màn hình chờ di chuyển tuần tra trong phạm vi gần (~44px quanh điểm đứng) */
  mn.roamT=(mn.roamT||0)-dt;
  if(mn.roamT<=0){
   mn.roamT=rand(1.1,2.6);
   if(mn.menuTarget&&mn.menuTarget.deadT<=0){
    mn.roamAngle=Math.atan2((mn.menuTarget.y/VIEW)-mn.y,(mn.menuTarget.x/VIEW)-mn.x)+rand(-0.7,0.7);
   }else{
    mn.roamAngle=rand(0,Math.PI*2);
   }
  }
  const roamSpd=mn.atkT>0?12:34;
  let nx=(mn.offX||0)+Math.cos(mn.roamAngle||0)*roamSpd*dt;
  let ny=(mn.offY||0)+Math.sin(mn.roamAngle||0)*roamSpd*dt;
  const maxRoam=46;
  const rLen=Math.hypot(nx,ny);
  if(rLen>maxRoam){
   nx=nx/rLen*maxRoam;ny=ny/rLen*maxRoam;
   mn.roamAngle=(mn.roamAngle||0)+Math.PI+rand(-0.6,0.6);
  }
  mn.moving=mn.atkT<=0&&roamSpd>15;
  if(mn.moving&&!mn.menuTarget)mn.flip=Math.cos(mn.roamAngle||0)<0;
  mn.offX=nx;mn.offY=ny;
  mn.menuShotT-=dt;
  if(mn.menuShotT>0)continue;
  const tx=mn.x*VIEW,ty=mn.y*VIEW;
  const range=Math.max(540,Math.hypot(vw,vh)*0.5);
  const best=menuPickTarget(tx,ty,range);
  if(!best){mn.menuTarget=null;mn.menuShotT=0.22;continue}
  mn.menuTarget=best;
  const melee=mn.def.behavior==="melee"||
   mn.def.behavior==="tank"||mn.def.behavior==="assassin"||
   mn.def.behavior==="golem"||mn.def.behavior==="charger";
  const baseCd=mn.def.behavior==="dragon"?rand(1.35,1.7):
   mn.def.behavior==="ranged"?rand(0.65,0.95):
   mn.def.behavior==="healer"?rand(0.9,1.2):
   mn.def.behavior==="golem"?rand(1.05,1.35):
   melee?rand(0.8,1.1):rand(0.85,1.15);
  mn.menuShotT=baseCd*(graphicsKey()==="potato"?1.35:1);
  mn.flip=best.x<tx;
  const ddx=best.x-tx,ddy=(best.y-16)-(ty-52*VIEW);
  const dd=Math.hypot(ddx,ddy)||1;
  mn.atkDx=ddx/dd;mn.atkDy=ddy/dd;
  mn.atkDur=0.38;mn.atkT=mn.atkDur;
  menuSwarm.shotsFired++;menuSwarm.heroShotsFired++;
  if(mn.def.id==="priest"){
   /* Mục Sư chờ hồi máu đồng đội: ngẫu nhiên 1 trong 3 VFX
      healing-circle / heal-plus / hp-restore-flash như trong trận */
   const allies=MENU_MINION_STATE.filter(o=>o!==mn)
    .concat(MENU_TOWER_STATE);
   const ally=pick(allies);
   const healId=pick(PRIEST_HEAL_FX);
   menuFxPush(healId,ally.x*VIEW,ally.y*VIEW-34,
    {scale:healId==="ui/heal-plus"?1.5:1.25,dur:1.3});
   mn.flip=ally.x*VIEW<tx;
  }else if(mn.def.id==="dragon"){
   /* Rồng chờ: thiên thạch rơi ngay chân mục tiêu như trong
      trận, nổ nhỏ bán kính 48 sau 0,36 giây chạm đất */
   menuFxPush("fire/meteor-strike",best.x,best.y,
    {scale:1.15,dur:1.56});
   menuSwarm.shots.push({x:best.x,y:best.y,sx:best.x,sy:best.y,
    t:0,target:best,def:mn.def,source:"hero",level:mn.level,
    melee:false,trail:[],dur:0.36,meteor:true});
  }else{
   menuSwarm.shots.push({x:tx+mn.atkDx*26,y:ty-52*VIEW,
    sx:tx+mn.atkDx*26,sy:ty-52*VIEW,t:0,target:best,
    def:mn.def,source:"hero",level:mn.level,melee:melee,
    trail:[],dur:clamp(dd/(melee?640:580),0.2,0.85)});
  }
 }
 write=0;
 for(let i=0;i<menuSwarm.shots.length;i++){
  const sh=menuSwarm.shots[i],target=sh.target;
  if(!target||target.deadT>0)continue;
  sh.t+=dt;
  const k=clamp(sh.t/sh.dur,0,1);
  sh.x=lerp(sh.sx,target.x,k);
  sh.y=lerp(sh.sy,target.y-16,k)-Math.sin(k*Math.PI)*34;
  if(!sh.trail)sh.trail=[];
  sh.trail.push({x:sh.x,y:sh.y});
  if(sh.trail.length>16)sh.trail.shift();
  if(k>=1){
   if(sh.meteor){
    for(const m of menuSwarm.monsters.slice())
     if(m.deadT<=0&&!m.retiring&&
        Math.hypot(m.x-sh.sx,m.y-sh.sy)<=48)
      damageMenuMonster(m,sh.source);
    continue;
   }
   const vfx=menuShotVfx(sh);
   for(const im of vfx.impact)
    menuFxPush(im.id,target.x,
     target.y+(im.id==="explosions/fire-nova"?8:-16),
     {scale:im.scale,hue:im.hue,delay:im.delay,dur:im.dur,
      flip:target.x<sh.sx});
   damageMenuMonster(target,sh.source);continue}
  menuSwarm.shots[write++]=sh;
 }
 menuSwarm.shots.length=write;
 write=0;
 for(const f of menuSwarm.fx){
  f.t+=dt;
  if(f.t<f.dur)menuSwarm.fx[write++]=f;
 }
 menuSwarm.fx.length=write;
 /* Vàng/EXP rớt tại chỗ chết, nảy trên mặt đất một nhịp rồi
    tự bay theo đường cong vào Lâu Đài. Chỉ khi tới nơi mới
    biến mất và ghi nhận ở bộ đếm hiển thị của cảnh chờ. */
 write=0;
 /* vàng/EXP bay vào đúng cổng chính của hình thái Lâu Đài
    hiện tại (0.1.99), không neo cứng một mốc cho mọi cấp */
 const dropTx=menuSwarm.castleX,
  dropTy=menuSwarm.castleY+castleDrawSize().dropOff*VIEW;
 for(let i=0;i<menuSwarm.drops.length;i++){
  const d=menuSwarm.drops[i];d.age+=dt;
  if(d.state==="ground"){
   if(d.age<0.34){
    d.vy+=620*dt;d.x+=d.vx*dt;d.y+=d.vy*dt;
    if(d.y>d.groundY-10){d.y=d.groundY-10;d.vy*=-0.32;d.vx*=0.55}
   }else{
    d.x=lerp(d.x,d.groundX,Math.min(1,dt*9));
    d.y=lerp(d.y,d.groundY-10,Math.min(1,dt*9));
   }
   if(d.age>=d.wait){
    d.state="fly";d.t=0;d.sx=d.x;d.sy=d.y;d.tx=dropTx;d.ty=dropTy;
    const dist=Math.hypot(dropTx-d.x,dropTy-d.y);
    d.dur=clamp(dist/560,0.55,1.55);
    const bend=clamp(dist*0.24,42,170)*(Math.random()<0.5?-1:1);
    const nx=dist>0?-(dropTy-d.y)/dist:0;
    const ny=dist>0?(dropTx-d.x)/dist:0;
    d.cx=(d.sx+dropTx)/2+nx*bend;
    d.cy=Math.min(d.sy,dropTy)-rand(46,104)+ny*bend*0.25;
    d.trail=[];
   }
   menuSwarm.drops[write++]=d;continue;
  }
  d.t+=dt;
  const raw=clamp(d.t/d.dur,0,1);
  const k=raw<0.5?2*raw*raw:1-Math.pow(-2*raw+2,2)/2;
  const inv=1-k;
  d.x=inv*inv*d.sx+2*inv*k*d.cx+k*k*d.tx;
  d.y=inv*inv*d.sy+2*inv*k*d.cy+k*k*d.ty;
  d.trail.push({x:d.x,y:d.y});
  if(d.trail.length>9)d.trail.shift();
  if(raw>=1){
   if(d.kind==="gold")menuSwarm.collectedGold+=d.val;
   else menuSwarm.collectedXp+=d.val;
   /* Mỗi hạt vàng/EXP hút vào làm nhà chính tích năng lượng lớn dần */
   menuSwarm.castleAbsorb=(menuSwarm.castleAbsorb||0)+0.0045;
   menuSwarm.impacts.push({x:dropTx,y:dropTy,t:0,dur:0.34,
    color:d.kind==="gold"?"#ffd94d":"#67e8f9",r:30});
   continue;
  }
  menuSwarm.drops[write++]=d;
 }
 menuSwarm.drops.length=write;
 /* Chu kỳ ~30s nhà chính thăng cấp 5 hình thái (Lv0 -> Lv10) & lớn dần tới x2.0 -> BÙM & reset */
 menuSwarm.castleBoomT=Math.max(0,(menuSwarm.castleBoomT||0)-dt);
 menuSwarm.castleCycleT=(menuSwarm.castleCycleT||0)+dt;
 const growProg=clamp(menuSwarm.castleCycleT/30+Math.min(0.28,(menuSwarm.castleAbsorb||0)*0.4),0,1.02);
 const curMenuLv=clamp(Math.floor(Math.min(1,growProg)*11),0,10);
 const curMenuForm=castleForm(curMenuLv);
 const curScale=0.78+Math.min(1,growProg)*1.22;
 const curDrawS=castleDrawSize(curMenuLv);
 const footY=menuSwarm.castleY+(curDrawS.baseOff-8)*curScale*VIEW;
 if(menuSwarm.lastCastleForm&&curMenuForm>menuSwarm.lastCastleForm){
  menuSwarm.impacts.push({x:menuSwarm.castleX,y:footY,t:0,dur:0.55,color:"#ffe066",r:curDrawS.w*curScale*VIEW*0.62});
 }
 menuSwarm.lastCastleForm=curMenuForm;
 if(growProg>=1){
  menuSwarm.castleCycleT=0;
  menuSwarm.castleAbsorb=0;
  menuSwarm.lastCastleForm=1;
  menuSwarm.castleBoomT=0.85;
  menuFxPush("explosions/big-explosion",menuSwarm.castleX,menuSwarm.castleY-18*VIEW,{scale:3.0,dur:1.1});
  menuFxPush("explosions/fire-nova",menuSwarm.castleX,footY,{scale:2.8,dur:1.0});
  menuSwarm.impacts.push({x:menuSwarm.castleX,y:footY,t:0,dur:0.75,color:"#ffd966",r:curDrawS.w*curScale*VIEW*0.95});
 }
 write=0;
 for(const im of menuSwarm.impacts){
  im.t+=dt;
  if(im.t<im.dur)menuSwarm.impacts[write++]=im;
 }
 menuSwarm.impacts.length=write;
}
function drawMenuSwarm(tsec){
 const octx=menuSwarm.ctx;
 if(!octx)return;
 octx.clearRect(0,0,menuSwarm.vw,menuSwarm.vh);
 menuSwarm.monsters.sort((a,b)=>a.y-b.y);
 for(const m of menuSwarm.monsters){
  const dead=m.deadT>0;
  const alpha=clamp(m.age/0.35,0,1)*
   (dead?clamp(m.deadT/0.55,0,1):
    m.retiring?clamp(m.fadeT/0.45,0,1)*0.97:0.97);
  const bob=Math.sin(tsec*7+m.phase)*1.5;
  const x=m.x+Math.sin(tsec*2.2+m.phase)*3,y=m.y+bob;
  /* bóng một lớp cho bầy đông: nhẹ hơn bóng hai lớp trong
     trận, vẫn neo đúng chân từng con */
  shadowEllipse(x,m.y+2,m.shadowW,m.shadowW*0.28,
   0.24*alpha,octx);
  const squash=dead?0.45:
   1+(m.hitT>0?-0.18:0)+Math.sin(tsec*7+m.phase)*0.02;
  octx.save();
  octx.translate(x,y);
  octx.scale(1+(1-squash)*0.35,squash);
  octx.translate(-x,-y);
  drawChar(m.def.id,x,y,{ctx:octx,scale:m.scale,anim:"run",
   flip:m.flip,phase:m.phase,t:tsec,variant:m.variant,
   alpha:alpha,fall:dead?1-m.deadT/0.55:0});
  octx.restore();
 }
 /* vật phẩm rớt vẽ trên quái: vàng là đồng xu, EXP là tinh
    thể xanh, cùng ngôn ngữ hình với vàng/EXP trong trận */
 for(const d of menuSwarm.drops){
  if(d.trail&&d.trail.length){
   octx.save();
   d.trail.forEach((t,i)=>{
    const f=(i+1)/d.trail.length;
    octx.globalAlpha=0.10+0.34*f;
    octx.fillStyle=d.kind==="gold"?"#ffd94d":"#67e8f9";
    octx.beginPath();octx.arc(t.x,t.y,2+5*f,0,7);octx.fill();
   });
   octx.restore();
  }
  const bob=d.state==="ground"&&d.age>=0.34?
   Math.sin(tsec*5+d.phase)*2.5:0;
  const x=d.x,y=d.y+bob;
  octx.save();
  const glow=octx.createRadialGradient(x,y,1,x,y,24);
  glow.addColorStop(0,d.kind==="gold"?
   "rgba(255,220,80,.78)":"rgba(90,230,255,.78)");
  glow.addColorStop(1,"rgba(255,255,255,0)");
  octx.fillStyle=glow;octx.beginPath();
  octx.arc(x,y,24,0,7);octx.fill();
  if(d.state==="ground"){
   octx.fillStyle="rgba(0,0,0,.24)";
   octx.beginPath();
   octx.ellipse(d.groundX,d.groundY+2,12,3.6,0,0,7);octx.fill();
  }
  if(d.kind==="gold"){
   octx.fillStyle="#ffc93c";octx.strokeStyle="#8a5a00";
   octx.lineWidth=2.4;octx.beginPath();
   octx.arc(x,y,10.5,0,7);octx.fill();octx.stroke();
   octx.fillStyle="#ffe27a";octx.beginPath();
   octx.arc(x-3,y-4,3.8,0,7);octx.fill();
   octx.strokeStyle="rgba(138,90,0,.72)";octx.lineWidth=1.5;
   octx.beginPath();octx.arc(x,y,6.2,0,7);octx.stroke();
  }else{
   octx.fillStyle="#35d6ff";octx.strokeStyle="#075985";
   octx.lineWidth=2.4;octx.beginPath();
   octx.moveTo(x,y-14);octx.lineTo(x+9.5,y);
   octx.lineTo(x,y+13);octx.lineTo(x-9.5,y);
   octx.closePath();octx.fill();octx.stroke();
   octx.fillStyle="rgba(255,255,255,.88)";octx.beginPath();
   octx.moveTo(x,y-14);octx.lineTo(x+4.5,y-1);
   octx.lineTo(x-4,y-1);octx.closePath();octx.fill();
  }
  octx.font="800 11px 'Philosopher',sans-serif";
  octx.textAlign="center";octx.textBaseline="middle";
  octx.lineWidth=3;octx.strokeStyle="rgba(0,0,0,.62)";
  const label="+"+d.val;
  octx.strokeText(label,x,y-20);
  octx.fillStyle=d.kind==="gold"?"#ffe27a":"#a5f3fc";
  octx.fillText(label,x,y-20);
  octx.restore();
 }
 for(const im of menuSwarm.impacts){
  const k=clamp(im.t/im.dur,0,1);
  octx.save();octx.globalAlpha=1-k;
  octx.strokeStyle=im.color;octx.lineWidth=3-k*1.6;
  octx.beginPath();octx.arc(im.x,im.y,6+im.r*k,0,7);octx.stroke();
  octx.fillStyle=im.color;
  for(let i=0;i<6;i++){
   const a=i*Math.PI/3+im.r;
   octx.beginPath();
   octx.arc(im.x+Math.cos(a)*(8+im.r*k),
    im.y+Math.sin(a)*(8+im.r*k),2.2,0,7);octx.fill();
  }
  octx.restore();
 }
 /* đạn thật của từng tháp: màu theo nguyên tố tháp, vệt bay
    hướng về mục tiêu, chạm quái mới gây sát thương ở trên */
 const shotColors={fire:"#ff7a3c",ice:"#7dd3fc",
  lightning:"#c77dff",nature:"#7ee787",shadow:"#b45cff",
  holy:"#ffe27a",arcane:"#f0abfc",wind:"#a5f3fc"};
 for(const sh of menuSwarm.shots){
  if(sh.meteor)continue; /* thiên thạch vẽ bằng fx chờ ở trên */
  const color=(sh.def&&sh.def.evo&&sh.def.evo.color)||
   shotColors[sh.def&&sh.def.el]||"#ffd94d";
  const dx=sh.target.x-sh.x,dy=(sh.target.y-16)-sh.y;
  const dd=Math.hypot(dx,dy)||1,ux=dx/dd,uy=dy/dd;
  const shotMul=typeof projectileVisualMultiplier==="function"
   ?projectileVisualMultiplier(sh.source==="hero"?"hero":"tower",sh.level||1):1;
  const vfx=menuShotVfx(sh);
  if(vfx.flight){
   /* đạn/đòn chờ là sprite PVFX thật như trong trận */
   if(vfx.ballistic&&sh.trail&&sh.trail.length>1){
    octx.save();octx.lineCap="round";
    for(let i=1;i<sh.trail.length;i++){
     octx.globalAlpha=0.08+0.4*i/sh.trail.length;
     octx.strokeStyle="#ffe9a8";octx.lineWidth=2.4;
     octx.beginPath();
     octx.moveTo(sh.trail[i-1].x,sh.trail[i-1].y);
     octx.lineTo(sh.trail[i].x,sh.trail[i].y);octx.stroke();
    }
    octx.restore();
   }
   const isDragon=sh.def&&sh.def.id==="dragon";
   drawFxFrame(octx,vfx.flight,sh.x,sh.y,tsec+sh.t,
    {scale:(vfx.flightScale||1)*Math.sqrt(shotMul),
     rot:isDragon?0:Math.atan2(uy,ux),
     flip:isDragon&&ux<0});
   continue;
  }
  if(sh.melee){
   /* lưỡi chém cận chiến của Tướng: vòng cung sáng quay
      theo hướng bay, vệt mờ phía sau */
   const a=Math.atan2(uy,ux);
   octx.save();octx.lineCap="round";
   octx.globalAlpha=0.35;octx.strokeStyle=color;
   octx.lineWidth=9*shotMul;octx.beginPath();
   octx.arc(sh.x-ux*14*shotMul,sh.y-uy*14*shotMul,17*shotMul,a-1.15,a+1.15);
   octx.stroke();
   octx.globalAlpha=0.97;octx.strokeStyle="#ffffff";
   octx.lineWidth=4.5*shotMul;octx.beginPath();
   octx.arc(sh.x,sh.y,18*shotMul,a-1.2,a+1.2);octx.stroke();
   octx.strokeStyle=color;octx.lineWidth=2.2*shotMul;
   octx.beginPath();
   octx.arc(sh.x,sh.y,21.5*shotMul,a-1.05,a+1.05);octx.stroke();
   octx.restore();continue;
  }
  octx.save();octx.lineCap="round";
  octx.strokeStyle=color;octx.globalAlpha=0.42;octx.lineWidth=7*shotMul;
  octx.beginPath();octx.moveTo(sh.x-ux*24*shotMul,sh.y-uy*24*shotMul);
  octx.lineTo(sh.x,sh.y);octx.stroke();
  octx.globalAlpha=0.96;octx.lineWidth=3*shotMul;
  octx.beginPath();octx.moveTo(sh.x-ux*17*shotMul,sh.y-uy*17*shotMul);
  octx.lineTo(sh.x+ux*5*shotMul,sh.y+uy*5*shotMul);octx.stroke();
  octx.fillStyle="#fff7d6";octx.beginPath();
  octx.arc(sh.x,sh.y,(sh.def&&sh.def.id==="cannon"?6.5:5)*shotMul,0,7);
  octx.fill();octx.strokeStyle=color;octx.lineWidth=2*shotMul;octx.stroke();
  octx.restore();
 }
 /* hiệu ứng va chạm/kết thúc màn hình chờ: cùng PVFX trong trận */
 for(const f of menuSwarm.fx){
  if(f.t<0)continue;
  const fade=f.t>f.dur-0.3?Math.max(0,(f.dur-f.t)/0.3):1;
  drawFxFrame(octx,f.id,f.x,f.y,f.t,
   {scale:f.scale,rot:f.rot,flip:f.flip,hue:f.hue,
    alpha:f.alpha*fade});
 }
}
/* ----- VÒNG TẦM BẮN KHI TẠM DỪNG (0.1.32) -----
   Pause để xem thông tin là thấy ngay tầm bắn của MỌI tháp phụ
   (vòng xanh dương, bán kính đúng towerRange theo cấp) và MỌI
   Tướng còn sống (vòng xanh lá, bán kính đúng def.range).
   Rê chuột / chạm vào đơn vị nào thì vòng của đơn vị đó nổi
   bật: viền trắng + màu dày, nền đậm hơn, các vòng còn lại mờ
   đi. Lâu đài chỉ hiện vòng cung khi đang xem lâu đài.
   Tháp Hồi Phục tầm toàn bản đồ: không vẽ vòng khổng lồ che
   màn hình, đang xem nó thì viền sáng quanh mép bản đồ. */
/* Bucket Y-Sort tĩnh (36 dải ngang, O(N), 0 object rác mỗi frame) */
const Y_BUCKET_COUNT=36;
const Y_BUCKETS=Array.from({length:Y_BUCKET_COUNT},()=>[]);
const Y_KIND_BUF=[];
const Y_OBJ_BUF=[];
function drawPauseRanges(tsec){
 if(!G||G.state!=="paused")return;
 const hover=(typeof pauseRangeHover!=="undefined")?pauseRangeHover:null;
 const rings=[];
 for(const id in G.towers){
  const t=G.towers[id],r=towerRange(t);
  if(r<900)rings.push({kind:"tower",id:id,x:t.x,y:t.y,r:r});
 }
 for(const id in G.minions){
  const mn=G.minions[id];
  if(mn.alive)rings.push({kind:"minion",id:id,x:mn.x,y:mn.y,r:minionRange(mn)});
 }
 if(hover&&hover.kind==="castle")
  rings.push({kind:"castle",id:"castle",x:CX,y:CY,r:hover.r});
 const isHover=ring=>!!hover&&hover.kind===ring.kind&&hover.id===ring.id;
 const paint=(ring,hot)=>{
  const rgb=ring.kind==="minion"?"74,222,128":
   ring.kind==="castle"?"255,201,60":"56,189,248";
  ctx.save();
  ctx.fillStyle="rgba("+rgb+","+(hot?0.14:hover?0.028:0.07)+")";
  ctx.beginPath();ctx.arc(ring.x,ring.y,ring.r,0,7);ctx.fill();
  if(hot){
   ctx.strokeStyle="rgba(255,255,255,.95)";ctx.lineWidth=5.5;
   ctx.setLineDash([16,9]);ctx.lineDashOffset=-tsec*36;
   ctx.beginPath();ctx.arc(ring.x,ring.y,ring.r,0,7);ctx.stroke();
   ctx.strokeStyle="rgba("+rgb+",1)";ctx.lineWidth=2.6;
   ctx.beginPath();ctx.arc(ring.x,ring.y,ring.r,0,7);ctx.stroke();
   ctx.setLineDash([]);
   ctx.fillStyle="rgba(255,255,255,.95)";
   ctx.beginPath();ctx.arc(ring.x,ring.y,4,0,7);ctx.fill();
  }else{
   ctx.strokeStyle="rgba("+rgb+","+(hover?0.34:0.82)+")";
   ctx.lineWidth=2.4;ctx.setLineDash([10,7]);
   ctx.lineDashOffset=-tsec*22;
   ctx.beginPath();ctx.arc(ring.x,ring.y,ring.r,0,7);ctx.stroke();
   ctx.setLineDash([]);
  }
  ctx.restore();
 };
 rings.forEach(ring=>{if(!isHover(ring))paint(ring,false)});
 rings.forEach(ring=>{if(isHover(ring))paint(ring,true)});
 /* tháp tầm toàn bản đồ đang được xem: viền quanh mép màn hình */
 if(hover&&hover.r>=900){
  ctx.save();
  ctx.fillStyle="rgba(74,222,128,.05)";ctx.fillRect(0,0,W,H);
  ctx.strokeStyle="rgba(255,255,255,.95)";ctx.lineWidth=5.5;
  ctx.setLineDash([18,10]);ctx.lineDashOffset=-tsec*36;
  ctx.strokeRect(7,7,W-14,H-14);
  ctx.strokeStyle="rgba(74,222,128,1)";ctx.lineWidth=2.6;
  ctx.strokeRect(7,7,W-14,H-14);
  ctx.restore();
 }
}

/* ----- TRANG KIỂM CHỨNG TIẾN HOÁ / RƯƠNG -----
   Mở game với ?tienhoa=tru (tháp) · ?tienhoa=tuong (Tướng) ·
   ?tienhoa=ruong (rương 5 cấp bậc) · ?tienhoa=bay (bẫy 5 cấp)
   · ?tienhoa=tuong1/tuong10 (ảnh riêng đủ 10 Tướng)
   để chụp ảnh trước/sau: mỗi đơn vị một hàng, hai cột
   Lv9 dạng thường · Lv10 Tiến hoá, vẽ bằng đúng hàm trong trận. */
const EVO_GALLERY=(()=>{try{
 return new URLSearchParams(location.search).get("tienhoa")||"";
}catch(e){return ""}})();
if(EVO_GALLERY&&document.body)document.body.classList.add("evo-gallery");
function drawEvoGallery(tsec){
 const g=ctx.createLinearGradient(0,0,0,H);
 g.addColorStop(0,"#17301f");g.addColorStop(1,"#0d1f14");
 ctx.fillStyle=g;ctx.fillRect(0,0,W,H);
 ctx.textAlign="center";ctx.textBaseline="middle";
 if(EVO_GALLERY==="bay"){
  /* kiểm chứng bẫy 0.1.37: 5 cấp 5 hình dạng, cung dừng trước
     hai vạch mép đường, chừa khoảng trống rõ ở hai đầu */
  ctx.fillStyle="#ffe9a8";
  ctx.font="800 34px 'Vollkorn','Philosopher',serif";
  ctx.fillText("Bẫy giữa hai đường: hình dạng theo cấp",W/2,46);
  ctx.font="700 19px 'Philosopher',sans-serif";
  ctx.fillStyle="#cfe8d4";
  ctx.fillText("Hai đầu cung dừng trước mép đường, chừa khoảng trống",W/2,78);
  const rows=[["Lv1 · dải đơn","ice"],["Lv2 · hai ray + thanh nối","fire"],
   ["Lv3 · răng cưa","poison"],["Lv4 · phiến ghép có khe","lightning"],
   ["Lv5 · vương miện + ngọc","light"]];
  const top=104,rowH=(H-top-12)/5;
  rows.forEach((row,i)=>{
   const lv=i+1,def=trapTypeDef(row[1]);
   const cy=top+rowH*i+rowH*0.94,cx=W/2;
   const r=Math.min(210,W*0.34,rowH*1.55);
   const band=trapBandFor(lv);
   const span={a0:-Math.PI*0.80,a1:-Math.PI*0.20,band:band,r:r,
    innerR:r-band/2,outerR:r+band/2};
   /* vạch mép đường hai bên + vùng khoảng trống */
   ctx.save();
   ctx.strokeStyle="rgba(255,255,255,.75)";ctx.lineWidth=2.5;
   ctx.setLineDash([8,7]);
   [span.a0,span.a1].forEach(a=>{
    const ex=cx+Math.cos(a)*(r+34);
    ctx.beginPath();ctx.moveTo(ex,top+rowH*i+8);
    ctx.lineTo(ex,top+rowH*(i+1)-6);ctx.stroke();
   });
   ctx.setLineDash([]);
   ctx.strokeStyle="rgba(255,255,255,.14)";ctx.lineWidth=1;
   ctx.beginPath();ctx.moveTo(12,top+rowH*(i+1));
   ctx.lineTo(W-12,top+rowH*(i+1));ctx.stroke();
   ctx.restore();
   ctx.save();ctx.lineCap="butt";
   drawTrapShapeAt(cx,cy,def,lv,span,0.94,10,1);
   ctx.restore();
   ctx.textAlign="left";ctx.fillStyle="#ffffff";
   ctx.font="800 23px 'Vollkorn','Philosopher',serif";
   ctx.fillText(row[0],22,top+rowH*i+30);
   ctx.fillStyle=def.color;
   ctx.font="700 18px 'Philosopher',sans-serif";
   ctx.fillText("Bẫy "+def.name,22,top+rowH*i+56);
   ctx.textAlign="center";
  });
  return;
 }
 if(EVO_GALLERY==="ruong"){
  ctx.fillStyle="#ffe9a8";
  ctx.font="800 40px 'Vollkorn','Philosopher',serif";
  ctx.fillText("Rương có bậc ngay từ lúc xuất hiện",W/2,58);
  const names=["Thường","Hiếm","Sử thi","Huyền thoại","Thần thoại"];
  names.forEach((name,i)=>{
   const cx=W*(i+0.5)/5,cy=H*0.52;
   ctx.save();ctx.translate(cx,cy);ctx.scale(1.5,1.5);
   ctx.translate(-cx,-cy);
   drawMapChest({tier:i+1,tierName:name,x:cx,y:cy,hp:100,maxHp:100,
    life:50,wob:i*1.3,flash:0},tsec);
   ctx.restore();
  });
  return;
 }
 /* Ảnh riêng từng hình thái Tướng: ?tienhoa=tuong1 ·
    tuong10: đủ 10 Tướng một ảnh, lưới 5x2, vẽ bằng đúng
    drawChar + drawMinionStageFx trong trận, kích thước theo
    minionScale từng cấp, tên từng Tướng dưới chân; Lv10 ghi
    thêm tên Tiến hoá. */
 const soloLv=EVO_GALLERY==="tuong1"?1:
  EVO_GALLERY==="tuong10"?10:0;
 if(soloLv){
  ctx.fillStyle=soloLv===10?"#ffd94d":"#ffe9a8";
  ctx.font="800 54px 'Vollkorn','Philosopher',serif";
  ctx.fillText("10 Tướng · Lv"+soloLv+
   (soloLv===10?": Tiến hoá":""),W/2,58);
  const top=100,cellW=W/5,cellH=(H-top-10)/2;
  MINIONS.forEach((def,i)=>{
   const cx=cellW*((i%5)+0.5),row=Math.floor(i/5);
   const y0=top+row*cellH,baseY=y0+cellH-104;
   ctx.strokeStyle="rgba(255,255,255,.13)";ctx.lineWidth=1;
   ctx.beginPath();ctx.moveTo(cellW*(i%5)+14,y0+cellH);
   ctx.lineTo(cellW*(i%5+1)-14,y0+cellH);ctx.stroke();
   const zoom=cellW/235;
   const sc=minionScale(def.id,soloLv)*zoom;
   const bob=def.behavior==="dragon"?Math.sin(tsec*3.2+i)*5*zoom-16*zoom:0;
   const mn={def:def,level:soloLv,x:cx,y:baseY};
   drawMinionStageFx(mn,cx,baseY+bob,sc,tsec,null);
   shadow(cx,baseY+2,minionBodyH(def.id,soloLv)*zoom*0.34,0.28);
   drawAuraRing(cx,baseY+4,minionBodyH(def.id,soloLv)*zoom*0.42,
    rarityAuraColor(def,tsec),tsec,soloLv>=10);
   drawChar(def.id,cx,baseY+bob,{scale:sc,anim:"idle",t:tsec,phase:i,level:soloLv});
   ctx.fillStyle="#ffffff";
   ctx.font="800 34px 'Vollkorn','Philosopher',serif";
   ctx.fillText(def.name,cx,baseY+58);
   ctx.fillStyle=unitElementColor(def);
   ctx.font="700 23px 'Philosopher',sans-serif";
   ctx.fillText(unitTier(def).name+
    (soloLv===10&&def.evo?" · "+def.evo.name:"")+" · Lv"+soloLv,
    cx,baseY+90);
  });
  return;
 }
 const isTower=EVO_GALLERY!=="tuong";
 const defs=isTower?TOWERS:MINIONS;
 ctx.fillStyle="#ffe9a8";
 ctx.font="800 38px 'Vollkorn','Philosopher',serif";
 ctx.fillText(isTower?"Tháp Tiến hoá Lv10: trước và sau"
  :"Tướng Tiến hoá Lv10: trước và sau",W/2,44);
 const nameW=Math.min(300,W*0.19),cellW=(W-nameW-30)/2;
 const top=124,rowH=(H-top-16)/defs.length;
 const cols=[["Lv9 · dạng thường",9],["Lv10 · TIẾN HOÁ",10]];
 ctx.font="800 24px 'Vollkorn','Philosopher',serif";
 cols.forEach((c,i)=>{
  ctx.fillStyle=i===0?"#cfd6dd":"#ffd94d";
  ctx.fillText(c[0],nameW+cellW*(i+0.5),top-24);
 });
 defs.forEach((def,r)=>{
  const y0=top+r*rowH,baseY=y0+rowH-26;
  ctx.strokeStyle="rgba(255,255,255,.14)";ctx.lineWidth=1;
  ctx.beginPath();ctx.moveTo(12,y0+rowH);ctx.lineTo(W-12,y0+rowH);ctx.stroke();
  ctx.textAlign="left";
  ctx.fillStyle="#ffffff";
  ctx.font="800 25px 'Vollkorn','Philosopher',serif";
  ctx.fillText(def.name,22,y0+rowH/2-16);
  ctx.fillStyle=unitElementColor(def);
  ctx.font="700 19px 'Philosopher',sans-serif";
  ctx.fillText(unitTier(def).name+(def.evo?" · "+def.evo.name:""),
   22,y0+rowH/2+18);
  ctx.textAlign="center";
  cols.forEach((c,i)=>{
   const cx=nameW+cellW*(i+0.5),lv=c[1];
   if(isTower){
    drawTower({def:def,level:lv,flash:0,hp:100,maxHp:100,shield:0,
     x:cx,y:baseY-40},cx,baseY-40,tsec);
   }else{
    const mn={def:def,level:lv,x:cx,y:baseY};
    const s=minionScale(def.id,lv)*0.94;
    const bob=def.behavior==="dragon"?Math.sin(tsec*3.2)*5-16:0;
    drawMinionStageFx(mn,cx,baseY+bob,s,tsec,null);
    shadow(cx,baseY+2,minionBodyH(def.id,lv)*0.94*0.34,0.28);
    drawAuraRing(cx,baseY+4,minionBodyH(def.id,lv)*0.94*0.42,
     rarityAuraColor(def,tsec),tsec,lv>=10);
    drawChar(def.id,cx,baseY+bob,{scale:s,anim:"idle",t:tsec,phase:r,level:lv});
   }
  });
 });
}

/* ----- HÌNH DẠNG BẪY THEO CẤP (0.1.37) -----
   Hàm vẽ dùng chung cho trận thật và trang kiểm chứng
   ?tienhoa=bay: mỗi cấp một dáng khác hẳn, nằm trong đúng cung
   span giữa hai đường, hai đầu dừng trước khoảng trống mép
   đường. cx,cy là tâm vòng sân. */
function trapArcBand(cx,cy,r,width,color,alpha,a0,a1,blur){
 ctx.strokeStyle=color;
 if(blur){
  ctx.beginPath();ctx.ellipse(cx,cy,r,r,0,a0,a1);
  ctx.globalAlpha=alpha*0.26;ctx.lineWidth=width+blur*0.85;ctx.stroke();
 }
 ctx.beginPath();ctx.ellipse(cx,cy,r,r,0,a0,a1);
 ctx.globalAlpha=alpha;ctx.lineWidth=width;
 ctx.stroke();ctx.globalAlpha=1;
}
/* răng tam giác dọc cung, mũi hướng ra mép sân */
function trapArcTeeth(cx,cy,count,rBase,rTip,span,color,dark,alpha){
 const slice=(span.a1-span.a0)/count;
 ctx.save();ctx.globalAlpha=alpha;
 ctx.fillStyle=color;ctx.strokeStyle=dark;ctx.lineWidth=2;
 ctx.lineJoin="round";
 for(let k=0;k<count;k++){
  const a=span.a0+slice*(k+0.5),da=slice*0.36;
  ctx.beginPath();
  ctx.moveTo(cx+Math.cos(a-da)*rBase,cy+Math.sin(a-da)*rBase);
  ctx.lineTo(cx+Math.cos(a)*rTip,cy+Math.sin(a)*rTip);
  ctx.lineTo(cx+Math.cos(a+da)*rBase,cy+Math.sin(a+da)*rBase);
  ctx.closePath();ctx.fill();ctx.stroke();
 }
 ctx.restore();
}
/* phiến ghép: cung cắt thành từng đoạn có khe hở đều nhau */
function trapArcPlates(cx,cy,count,r,width,span,color,alpha,blur){
 const slice=(span.a1-span.a0)/count;
 for(let k=0;k<count;k++)
  trapArcBand(cx,cy,r,width,color,alpha,
   span.a0+slice*k+slice*0.09,
   span.a0+slice*(k+1)-slice*0.09,blur);
}
function trapDiamondAt(cx,cy,a,r,size,fill,dark,alpha){
 ctx.save();ctx.globalAlpha=alpha;
 ctx.translate(cx+Math.cos(a)*r,cy+Math.sin(a)*r);
 ctx.rotate(Math.PI/4);
 ctx.fillStyle=fill;ctx.strokeStyle=dark;ctx.lineWidth=1.6;
 const q=size/1.42;
 ctx.fillRect(-q,-q,size*1.42,size*1.42);
 ctx.strokeRect(-q,-q,size*1.42,size*1.42);
 ctx.restore();
}
/* HÌNH DẠNG BẪY THEO CẤP: mỗi cấp một dáng khác hẳn, không
   chỉ dày thêm. Mọi dáng đều nằm trong đúng cung span giữa
   hai đường, hai đầu phẳng dừng trước khoảng trống mép đường. */
function drawTrapShapeAt(cx,cy,def,lv,span,pulse,glow,alpha){
 const arcBand=(r,w,c,a,a0,a1,bl)=>trapArcBand(cx,cy,r,w,c,a,a0,a1,bl);
 const band=span.band,r=span.r;
 const A=v=>Math.min(1,v*alpha);
 if(lv<=1){
  /* cấp 1: một dải đơn mỏng, lõi sáng mảnh */
  arcBand(r,band+4,def.dark,A(0.92),span.a0,span.a1,0);
  arcBand(r,band-3,def.color,A(pulse),span.a0,span.a1,glow);
  arcBand(r,3,"rgba(255,255,255,.85)",A(0.4),span.a0,span.a1,0);
 }else if(lv===2){
  /* cấp 2: hai ray song song, khe hở giữa, thanh nối ngang */
  const rOut=r+band*0.28,rIn=r-band*0.28;
  arcBand(rOut,11,def.dark,A(0.92),span.a0,span.a1,0);
  arcBand(rIn,10,def.dark,A(0.92),span.a0,span.a1,0);
  arcBand(rOut,7.5,def.color,A(pulse),span.a0,span.a1,glow);
  arcBand(rIn,6.5,def.color,A(pulse),span.a0,span.a1,glow);
  ctx.save();ctx.globalAlpha=A(0.95);
  ctx.strokeStyle=def.dark;ctx.lineWidth=4.5;ctx.lineCap="butt";
  const rungs=9;
  for(let k=0;k<rungs;k++){
   const a=span.a0+(span.a1-span.a0)*(k+0.5)/rungs;
   ctx.beginPath();
   ctx.moveTo(cx+Math.cos(a)*rIn,cy+Math.sin(a)*rIn);
   ctx.lineTo(cx+Math.cos(a)*rOut,cy+Math.sin(a)*rOut);
   ctx.stroke();
  }
  ctx.restore();
 }else if(lv===3){
  /* cấp 3: thân cung lùi vào trong + răng cưa ra mép sân */
  arcBand(r-4,band-4,def.dark,A(0.92),span.a0,span.a1,0);
  arcBand(r-4,band-8,def.color,A(pulse),span.a0,span.a1,glow);
  trapArcTeeth(cx,cy,13,r+1,span.outerR+1,span,def.color,def.dark,A(0.97));
  arcBand(span.innerR+3.5,4,"rgba(255,255,255,.85)",
   A(0.55),span.a0,span.a1,0);
 }else if(lv===4){
  /* cấp 4: phiến ghép từng đoạn có khe + ray trong liền */
  trapArcPlates(cx,cy,7,r,band+5,span,def.dark,A(0.92),0);
  trapArcPlates(cx,cy,7,r,band,span,def.color,A(pulse),glow);
  arcBand(span.innerR+3.5,5,def.dark,A(0.9),span.a0,span.a1,0);
  arcBand(span.innerR+3.5,2.6,"rgba(255,255,255,.9)",
   A(0.7),span.a0,span.a1,0);
  for(let k=0;k<7;k++){
   const a=span.a0+(span.a1-span.a0)*(k+0.5)/7;
   trapDiamondAt(cx,cy,a,r,5.2,"#ffe9a8",def.dark,A(1));
  }
 }else{
  /* cấp 5: vương miện răng lớn + lõi sáng + ngọc kim cương */
  arcBand(r-2,band+3,def.dark,A(0.94),span.a0,span.a1,0);
  arcBand(r-2,band-3,def.color,A(pulse),span.a0,span.a1,glow);
  trapArcTeeth(cx,cy,11,r+3,span.outerR+4,span,def.color,def.dark,A(0.98));
  arcBand(r-2,Math.max(5,band*0.34),"rgba(255,255,255,.9)",
   A(0.72),span.a0,span.a1,0);
  arcBand(span.innerR+3,4,"#ffe9a8",A(0.95),span.a0,span.a1,0);
  for(let k=0;k<6;k++){
   const a=span.a0+(span.a1-span.a0)*(k+0.5)/6;
   trapDiamondAt(cx,cy,a,r-2,7.4,"#fff3c4",def.dark,A(1));
  }
 }
}

function render(dt){
 ctx.clearRect(0,0,W,H);
 const now=performance.now(),tsec=now/1000;
 if(EVO_GALLERY){drawEvoGallery(tsec);return}
 let shakeX=0,shakeY=0;
 if(G&&G.shake>0){if(graphicsLevel().shake){shakeX=rand(-G.shake,G.shake);shakeY=rand(-G.shake,G.shake)}G.shake*=Math.pow(0.001,dt);if(G.shake<0.2)G.shake=0}
 ctx.save();ctx.translate(shakeX,shakeY);
 if(screen==="menu"||!G){
  const reachedTheme=typeof menuReachedMapTheme==="function"?menuReachedMapTheme():1;
  if(menuBgSyncTheme!==reachedTheme){
   menuBgSyncTheme=reachedTheme;
   if(typeof pickRandomMenuBg==="function")pickRandomMenuBg(reachedTheme);
  }
  menuRotateT-=Math.min(dt,0.05);
  if(menuRotateT<=0){
   menuRotateT=MENU_ROTATE_INTERVAL;
   rotateMenuRoster(true);
   if(typeof pickRandomMenuBg==="function")pickRandomMenuBg(reachedTheme);
  }
  const cx=W>820?CX+215:CX,cy=CY;
  if(fieldMenu)ctx.drawImage(fieldMenu.canvas,0,0,W,H);
  drawFx(ctx,0);
  const ents=[];
  decorMenu.forEach(d=>ents.push({y:d.y,kind:"decor",o:d}));
  ents.push({y:cy+castleDrawSize().baseOff,kind:"main"});
  const towerLevels=menuTowerLevels(),minionLevels=menuMinionLevels();
  MENU_TOWERS.forEach((id,i)=>{
   const p=menuTowerPos(cx,cy,i),tw=MENU_TOWER_STATE[i];
   tw.x=p.x;tw.y=p.y;tw.level=towerLevels[i];
   ents.push({y:p.y+34,kind:"tower",o:tw});
  });
  MENU_MINIONS.forEach((id,i)=>{
   const a=0.5+i*(Math.PI*2/6),r=clamp(Math.min(W,H)*0.235,84,190)+62;
   const mn=MENU_MINION_STATE[i];
   mn.x=cx+Math.cos(a)*r+(mn.offX||0);
   mn.y=cy+Math.sin(a)*r*0.85+(mn.offY||0);
   mn.level=minionLevels[i];
   if(!mn.menuTarget&&!mn.moving)mn.flip=Math.cos(a)<0;
   ents.push({y:mn.y,kind:"demo",o:mn});
  });
  ents.sort((a,b)=>a.y-b.y);
  for(const e of ents){
   if(e.kind==="decor")drawDecor(e.o);
   else if(e.kind==="main"){
    /* Nhà chính thăng đủ 5 hình thái (Lv0 -> Lv10) & phình tới 2.0x trong ~30s rồi BÙM reset nhỏ;
       vòng sáng buff đặt ngay DƯỚI CHÂN đế Lâu Đài và scale đúng theo kích thước menu */
    const cProg=clamp((menuSwarm.castleCycleT||0)/30+Math.min(0.28,(menuSwarm.castleAbsorb||0)*0.4),0,1);
    const menuLv=clamp(Math.floor(cProg*11),0,10);
    const cScale=0.78+cProg*1.22;
    const cs=castleDrawSize(menuLv);
    const jx=cProg>0.88?rand(-4,4):0,jy=cProg>0.88?rand(-4,4):0;
    const footY=cy+jy+(cs.baseOff-8)*cScale;
    const auraR=cs.w*cScale*0.52;
    const auraCol=menuLv>=8?"#ffd966":menuLv>=5?"#c084fc":menuLv>=3?"#4ade80":"#7dd3fc";
    drawAuraRing(cx+jx,footY,auraR,auraCol,tsec,menuLv>=8);
    ctx.save();
    ctx.translate(cx+jx,cy+jy);
    ctx.scale(cScale,cScale);
    drawCastle(0,0,0,menuLv);
    ctx.restore();
   }
   else if(e.kind==="tower")drawTower(e.o,e.o.x,e.o.y,tsec);
   else{const d=e.o,bob=d.id==="dragon"?Math.sin(tsec*3+d.ph)*6-14:0;
    const dDef=MINIONS.find(m=>m.id===d.id);
    const aura=typeof rarityAuraColor==="function"?
     rarityAuraColor(dDef,tsec):"#f1f5f9";
    /* Tướng menu đúng hình thái theo vàng tích lũy: kích
       thước + hào quang Tiến hoá Lv10 như trong trận; menu
       thu nhẹ Lv10 x0,88 để 6 Tướng không đè kín 4 tháp,
       thân Lv10 menu vẫn 187-225px, rõ hơn bản cũ */
    const dScale=minionScale(d.id,d.level)*
     (d.level>=10?0.88:1);
    drawMinionStageFx({def:dDef,level:d.level},d.x,d.y+bob,
     dScale,tsec,null);
    shadow(d.x,d.y+2,minionBodyH(d.id,d.level)*
     (d.level>=10?0.88:1)*0.34,0.26);
    drawAuraRing(d.x,d.y+4,minionBodyH(d.id,d.level)*
     (d.level>=10?0.88:1)*0.42,aura,tsec,d.level>=10);
    /* Tướng chờ đánh thật (0.1.97): đang ra đòn thì chạy
       animation attack đúng tiến trình và lao người về
       phía mục tiêu, hết đòn mới về walk/idle */
    const atkProg=d.atkT>0?1-d.atkT/d.atkDur:-1;
    const lunge=atkProg>=0?Math.sin(atkProg*Math.PI)*13:0;
    drawChar(d.id,d.x+(d.atkDx||0)*lunge,
     d.y+bob+(d.atkDy||0)*lunge*0.45,
     {scale:dScale,outline:"#ffffff",level:d.level,
     anim:atkProg>=0?"attack":(d.moving?"walk":"idle"),
     prog:atkProg>=0?atkProg:0,
     flip:d.flip,t:tsec,phase:d.ph,dir:d.flip?1:3,
     angle:d.flip?Math.PI:0});}
  }
  updateMenuSwarm(dt,cx,cy,now);drawMenuSwarm(tsec);
 drawFx(ctx,1);drawFx(ctx,2);
 /* Đạn bom parabol & Ulti Siêu Bom Ziggs của Boss 1-3 (vòng cảnh báo 2 tầng + quả bom bay rõ từ tay ném!) */
 if(G&&G.eProjectiles&&G.eProjectiles.length){
  for(const p of G.eProjectiles){
   if(p.dead||!p.bombVisual)continue;
   const prog=clamp((p.t||0)/Math.max(0.05,p.dur||0.8),0,1);
   const tr=p.bossAoeR||(p.ziggsUlti?165:86);
   ctx.save();
   /* Vòng cảnh báo mặt đất (Ziggs 2 tầng cho Ulti, gọn cho bom thường/rải bom) */
   ctx.fillStyle=p.ziggsUlti?"rgba(255,65,20,0.18)":"rgba(255,120,30,0.13)";
   ctx.strokeStyle=p.goldenBomb?"#ffd94d":p.ziggsUlti?"#ff5522":"#ff9a3d";
   ctx.lineWidth=p.ziggsUlti?3.5:2;
   ctx.beginPath();ctx.arc(p.tx,p.ty,tr,0,7);ctx.fill();ctx.stroke();
   if(p.ziggsUlti){
    ctx.strokeStyle="#fff099";ctx.lineWidth=2.4;
    ctx.beginPath();ctx.arc(p.tx,p.ty,tr*0.48,0,7);ctx.stroke();
   }
   ctx.fillStyle=p.goldenBomb?"rgba(255,215,64,0.28)":"rgba(255,125,35,0.28)";
   ctx.beginPath();ctx.arc(p.tx,p.ty,tr*prog,0,7);ctx.fill();
   /* Quả bom lửa/hoàng kim bay theo vòng cung parabol */
   const br=(p.bombR||12)*(p.ziggsUlti?(0.85+Math.sin(prog*Math.PI)*0.55):1);
   const grd=ctx.createRadialGradient(p.x,p.y,br*0.2,p.x,p.y,br*1.6);
   grd.addColorStop(0,"#fff7bd");
   grd.addColorStop(0.45,p.goldenBomb?"#ffb800":"#ff621a");
   grd.addColorStop(1,"rgba(255,50,0,0)");
   ctx.fillStyle=grd;ctx.beginPath();ctx.arc(p.x,p.y,br*1.6,0,7);ctx.fill();
   ctx.fillStyle=p.goldenBomb?"#d97706":"#1c1917";
   ctx.strokeStyle=p.goldenBomb?"#fef08a":"#ff9a3d";ctx.lineWidth=2.5;
   ctx.beginPath();ctx.arc(p.x,p.y,br*0.75,0,7);ctx.fill();ctx.stroke();
   ctx.fillStyle=p.goldenBomb?"#fffbeb":"#ff7b29";
   ctx.beginPath();ctx.arc(p.x,p.y,br*0.30,0,7);ctx.fill();
   ctx.restore();
  }
 }drawFx(ctx,3);
  menuFxTimer-=dt;
  if(menuFxTimer<=0&&PV.ready){
   menuFxTimer=graphicsKey()==="potato"?1.8:0.85;
   const pools=["ambient","ambient","nature","holy"];
   fxPool(pick(pools),cx+rand(-W*0.34,W*0.34),cy+rand(-H*0.36,H*0.36),
    {scale:rand(0.7,1.25),layer:pick([0,1,2]),alpha:0.8,life:rand(2,3.6)});
   if(Math.random()<0.4)fx("ambient/portal-idle",pick([46,W-46,cx]),pick([52,H-52]),{scale:1.1,layer:0,life:2.4,alpha:0.9});
  }
  ctx.restore();return;
 }
 if(fieldGame)ctx.drawImage(fieldGame.canvas,0,0,W,H);
 /* BẪY ĐÃ ĐẶT (0.1.37): đoạn cung giữa hai đường, dừng trước
    mép đường và chừa một khoảng trống, KHÔNG chiếm trọn 1/4
    vòng tròn. Hình dạng thay đổi rõ theo từng cấp: cấp 1 một
    dải đơn mỏng, cấp 2 hai ray song song có thanh nối, cấp 3
    răng cưa hướng ra ngoài, cấp 4 phiến ghép từng đoạn có khe,
    cấp 5 vương miện răng lớn + lõi sáng + ngọc kim cương.
    Họa tiết động riêng từng loại vẫn chạy trên đoạn bẫy: Lửa
    lưỡi lửa, Độc bong bóng, Băng tinh thể, Sét tia điện, Ánh
    Sáng tia sao. Không chữ, không nhãn cấp trên bản đồ.
    Cung xem trước CHỈ hiện khi đang chọn hướng đặt bẫy. */
 if(G.trapSectors&&typeof trapGeom==="function"){
  const g=trapGeom();
  const placingTrap=G.state==="placing"&&G.placing&&G.placing.trap;
  const hoverSector=placingTrap?trapSectorPick(mouse.x,mouse.y):null;
  const trapHash=n=>{const v=Math.sin(n*127.1+311.7)*43758.5453;return v-Math.floor(v)};
  const arcBand=(r,w,c,a,a0,a1,bl)=>
   trapArcBand(CX,CY,r,w,c,a,a0,a1,bl);
  const drawTrapShape=(def,lv,span,pulse,glow,alpha)=>
   drawTrapShapeAt(CX,CY,def,lv,span,pulse,glow,alpha);
  ctx.save();ctx.lineCap="butt";
  if(placingTrap){
   const def=trapTypeDef(G.placing.card.def.val);
   const gain=Math.max(1,G.placing.card.gain||1);
   for(let i=0;i<TRAP_SECTORS;i++){
    const placed=G.trapSectors[i];
    const hover=hoverSector===i;
    /* xem trước đúng cung sẽ đặt: giữa hai đường, chừa trống
       ở mép đường; hướng đang rê hiện đúng hình dạng theo cấp */
    const lv=placed&&placed.type===def.id
     ?Math.min(5,placed.level+gain):Math.min(5,gain);
    const span=trapSpan(i,lv);
    if(hover){
     drawTrapShape(def,lv,span,0.96,18,1);
     ctx.strokeStyle="rgba(255,255,255,.95)";ctx.lineWidth=2.5;
     ctx.beginPath();
     ctx.ellipse(CX,CY,span.outerR+3,span.outerR+3,0,span.a0,span.a1);
     ctx.stroke();
     ctx.beginPath();
     ctx.ellipse(CX,CY,span.innerR-3,span.innerR-3,0,span.a0,span.a1);
     ctx.stroke();
    }else if(placed){
     drawTrapShape(trapTypeDef(placed.type),placed.level,
      trapSpan(i,placed.level),0.8,0,0.55);
    }else{
     arcBand(span.r,span.band,"#ffffff",0.26,span.a0,span.a1,0);
    }
    /* vạch đầu cung: hai đầu bẫy dừng trước khoảng trống đường */
    ctx.save();
    ctx.strokeStyle=hover?"rgba(255,255,255,.95)"
     :"rgba(255,255,255,.45)";
    ctx.lineWidth=hover?3:2;
    [span.a0,span.a1].forEach(a=>{
     ctx.beginPath();
     ctx.moveTo(CX+Math.cos(a)*(span.innerR-4),
      CY+Math.sin(a)*(span.innerR-4));
     ctx.lineTo(CX+Math.cos(a)*(span.outerR+2),
      CY+Math.sin(a)*(span.outerR+2));
     ctx.stroke();
    });
    ctx.restore();
   }
  }else{
   G.trapSectors.forEach((placed,i)=>{
    if(!placed)return;
    const def=trapTypeDef(placed.type);
    const lv=clamp(placed.level||1,1,5);
    const span=trapSpan(i,lv);
    const a0=span.a0,a1=span.a1;
    const band=span.band;
    const r=span.r;
    const pulse=0.88+Math.sin(tsec*2.2+i*1.3)*0.08;
    const glow=graphicsKey()==="potato"?0:4+lv*3.5;
    /* hình dạng riêng theo cấp, nằm trong cung giữa hai đường */
    drawTrapShape(def,lv,span,pulse,glow,1);
    /* họa tiết động riêng từng loại, to/dày dần theo cấp */
    const n=Math.round(8+lv*3);
    for(let k=0;k<n;k++){
     const fr=(k+0.5)/n;
     const a=a0+(a1-a0)*fr;
     const h1=trapHash(i*97+k*13+lv),h2=trapHash(i*57+k*29);
     const rr=r+(h1-0.5)*Math.max(0,band-13);
     const px=CX+Math.cos(a)*rr,py=CY+Math.sin(a)*rr;
     if(placed.type==="fire"){
      /* lưỡi lửa cháy rõ: cao/dày theo cấp, nhấp nháy nhanh */
      const fh=(13+lv*4.5)*(0.72+0.5*Math.abs(Math.sin(tsec*9+k*1.7+i)));
      const fw=5+lv*1.7;
      ctx.save();ctx.translate(px,py);ctx.rotate(a+Math.PI/2);
      ctx.fillStyle="rgba(255,90,20,.92)";
      ctx.beginPath();
      ctx.moveTo(-fw,3);ctx.quadraticCurveTo(-fw*0.7,-fh*0.55,0,-fh);
      ctx.quadraticCurveTo(fw*0.7,-fh*0.55,fw,3);
      ctx.quadraticCurveTo(0,fh*0.16,-fw,3);ctx.fill();
      ctx.fillStyle="rgba(255,214,90,.95)";
      ctx.beginPath();
      ctx.moveTo(-fw*0.52,2);ctx.quadraticCurveTo(0,-fh*0.72,fw*0.52,2);
      ctx.quadraticCurveTo(0,fh*0.1,-fw*0.52,2);ctx.fill();
      ctx.restore();
      if(k%3===0){
       const rise=((tsec*(26+lv*7)+h2*40)%42);
       ctx.globalAlpha=Math.max(0,0.9-rise/46);
       ctx.fillStyle="#ffb02e";
       ctx.beginPath();ctx.arc(px+Math.sin(tsec*6+k)*3,py-rise,
        1.8+lv*0.45,0,7);ctx.fill();ctx.globalAlpha=1;
      }
     }else if(placed.type==="poison"){
      /* bong bóng độc sôi ùng ục: phồng lên rồi vỡ, to theo cấp */
      const cyc=(tsec*(0.55+lv*0.13)+h2)%1;
      const br=(2.6+lv*1.15)*(0.45+cyc*0.95);
      const by=py-cyc*(7+lv*2.2);
      ctx.globalAlpha=0.92-cyc*0.45;
      ctx.fillStyle="rgba(87,227,137,.55)";
      ctx.strokeStyle="#14532d";ctx.lineWidth=1.6;
      ctx.beginPath();ctx.arc(px,by,br,0,7);ctx.fill();ctx.stroke();
      ctx.fillStyle="rgba(255,255,255,.9)";
      ctx.beginPath();ctx.arc(px-br*0.34,by-br*0.36,Math.max(1,br*0.28),0,7);
      ctx.fill();ctx.globalAlpha=1;
      if(cyc>0.86){
       ctx.strokeStyle="rgba(190,255,205,.9)";ctx.lineWidth=1.8;
       ctx.beginPath();ctx.arc(px,by,br*1.5,0,7);ctx.stroke();
      }
     }else if(placed.type==="ice"){
      const sh=8+lv*3.2,sw=3.4+lv*1.1;
      ctx.save();ctx.translate(px,py);ctx.rotate(a+Math.PI/2);
      ctx.fillStyle="rgba(191,230,247,.94)";ctx.strokeStyle="#0369a1";
      ctx.lineWidth=1.5;
      ctx.beginPath();
      ctx.moveTo(-sw,3);ctx.lineTo(0,-sh);ctx.lineTo(sw,3);
      ctx.closePath();ctx.fill();ctx.stroke();
      ctx.fillStyle="rgba(255,255,255,.85)";
      ctx.beginPath();ctx.moveTo(0,-sh);ctx.lineTo(sw*0.55,3);ctx.lineTo(0,3);
      ctx.closePath();ctx.fill();ctx.restore();
     }else if(placed.type==="lightning"){
      if(k>=n-1)continue;
      const aNext=a0+(a1-a0)*(k+1.5)/n;
      const qx=CX+Math.cos(aNext)*rr,qy=CY+Math.sin(aNext)*rr;
      const jit=Math.sin(tsec*2.3+k*1.9+i*2.7)*2; /* uốn êm, không giật nhấp nháy */
      const mx=(px+qx)/2+Math.cos(a)*(jit*3.4+lv*1.6),
       my=(py+qy)/2+Math.sin(a)*(jit*3.4+lv*1.6);
      ctx.lineJoin="round";
      ctx.beginPath();ctx.moveTo(px,py);ctx.lineTo(mx,my);ctx.lineTo(qx,qy);
      ctx.strokeStyle="rgba(199,125,255,.34)";
      ctx.lineWidth=2+lv*0.7+glow*0.65;ctx.stroke();
      ctx.strokeStyle="rgba(255,255,255,.98)";
      ctx.lineWidth=2+lv*0.7;ctx.stroke();
     }else if(placed.type==="light"){
      const sr=(4.5+lv*1.5)*(0.8+0.35*Math.sin(tsec*4+k*2.1));
      ctx.save();ctx.translate(px,py);ctx.rotate(tsec*1.4+k);
      ctx.fillStyle="rgba(255,217,77,.28)";
      ctx.beginPath();ctx.arc(0,0,sr*1.35,0,7);ctx.fill();
      ctx.fillStyle="rgba(255,243,196,.96)";
      ctx.beginPath();
      for(let q=0;q<8;q++){
       const aa=q*Math.PI/4,rad=q%2?sr*0.42:sr;
       const vx=Math.cos(aa)*rad,vy=Math.sin(aa)*rad;
       if(q===0)ctx.moveTo(vx,vy);else ctx.lineTo(vx,vy);
      }
      ctx.closePath();ctx.fill();ctx.restore();
     }
    }
    ctx.globalAlpha=1;
   });
  }
  ctx.restore();
 }
 /* cổng dịch chuyển đợt 30 giây: 4-8 vòng xoáy tím chia
    đều các phương, chỉ vòng xoáy, không chữ không nhãn */
 const portalList=G.portals&&G.portals.length?G.portals:
  (G.portal?[G.portal]:[]);
 for(const p of portalList){
  ctx.save();
  const pr=54+Math.sin(tsec*2.2+p.x*0.01)*5;
  drawGlow(p.x,p.y,pr+28,pr+28,
   ["rgba(216,140,255,.85)","rgba(139,47,201,.45)","rgba(139,47,201,0)"]);
  ctx.strokeStyle="#e9c6ff";ctx.lineWidth=4;ctx.setLineDash([14,9]);
  ctx.lineDashOffset=-tsec*60;
  ctx.beginPath();ctx.ellipse(p.x,p.y,pr,pr*0.72,0,0,7);ctx.stroke();
  ctx.strokeStyle="rgba(168,85,247,.8)";ctx.lineWidth=3;
  ctx.setLineDash([8,7]);ctx.lineDashOffset=tsec*44;
  ctx.beginPath();ctx.ellipse(p.x,p.y,pr*0.68,pr*0.49,0,0,7);ctx.stroke();
  ctx.setLineDash([]);
  ctx.restore();
 }
 for(const z of G.zones){
  if(z.kind==="flameRing"){
   /* vòng lửa biên tròn ruột rỗng, cháy rõ quanh tháp Lv5+ */
   const flick=0.75+0.25*Math.sin(tsec*9+z.x);
   ctx.strokeStyle="rgba(255,80,20,"+(0.55*flick)+")";ctx.lineWidth=34;
   ctx.beginPath();ctx.arc(z.x,z.y,z.r,0,7);ctx.stroke();
   ctx.strokeStyle="rgba(255,110,30,.95)";ctx.lineWidth=18;
   ctx.beginPath();ctx.arc(z.x,z.y,z.r,0,7);ctx.stroke();
   ctx.strokeStyle="rgba(255,220,90,.98)";ctx.lineWidth=7;
   ctx.beginPath();ctx.arc(z.x,z.y,z.r,0,7);ctx.stroke();
   continue;
  }
  if(z.kind==="static"){
   ctx.fillStyle="rgba(190,130,255,.30)";
   ctx.beginPath();ctx.arc(z.x,z.y,z.r,0,7);ctx.fill();
   ctx.strokeStyle="rgba(220,180,255,.75)";ctx.lineWidth=2.5;
   ctx.setLineDash([10,8]);ctx.lineDashOffset=-tsec*46;
   ctx.beginPath();ctx.arc(z.x,z.y,z.r,0,7);ctx.stroke();ctx.setLineDash([]);
   continue;
  }
  if(z.kind==="crack"){
   /* sân nứt Golem Lv10: vòng nứt nâu cam + vệt nứt tỏa tâm */
   ctx.fillStyle="rgba(160,90,40,.20)";
   ctx.beginPath();ctx.arc(z.x,z.y,z.r,0,7);ctx.fill();
   ctx.strokeStyle="rgba(255,150,60,.85)";ctx.lineWidth=3;
   ctx.beginPath();ctx.arc(z.x,z.y,z.r,0,7);ctx.stroke();
   ctx.strokeStyle="rgba(90,50,25,.9)";ctx.lineWidth=3.4;
   ctx.lineCap="round";
   for(let i=0;i<9;i++){
    const a=i/9*Math.PI*2+z.x*0.01;
    ctx.beginPath();ctx.moveTo(z.x,z.y);
    ctx.lineTo(z.x+Math.cos(a+0.24)*z.r*0.45,
     z.y+Math.sin(a+0.24)*z.r*0.45);
    ctx.lineTo(z.x+Math.cos(a)*z.r*0.92,
     z.y+Math.sin(a)*z.r*0.92);ctx.stroke();
   }
   continue;
  }
  ctx.fillStyle=z.kind==="bossHazard"?"rgba(150,60,200,.20)":
   (z.kind==="void"||z.kind==="voidBig")?"rgba(90,40,160,.26)":"rgba(255,120,40,.16)";
  ctx.beginPath();ctx.arc(z.x,z.y,z.r,0,7);ctx.fill();
  if(z.kind==="voidBig"){
   ctx.strokeStyle="rgba(205,150,255,.85)";ctx.lineWidth=4;
   ctx.setLineDash([16,10]);ctx.lineDashOffset=tsec*70;
   ctx.beginPath();ctx.arc(z.x,z.y,z.r,0,7);ctx.stroke();ctx.setLineDash([]);
  }
 }
 /* vòng cảnh báo Boss dậm AOE (0.1.38): vòng đỏ đúng bán
    kính dậm, vòng trong co dần theo thời gian gồng */
 if(G.boss&&!G.boss.dead&&G.boss.stompWindup>0){
  const b=G.boss,prog=1-clamp(b.stompWindup/0.85,0,1);
  ctx.save();
  ctx.fillStyle="rgba(255,60,30,"+(0.10+0.16*prog)+")";
  ctx.beginPath();ctx.arc(b.x,b.y,b.stompR,0,7);ctx.fill();
  ctx.strokeStyle="rgba(255,70,40,.95)";ctx.lineWidth=4;
  ctx.setLineDash([16,10]);ctx.lineDashOffset=-tsec*70;
  ctx.beginPath();ctx.arc(b.x,b.y,b.stompR,0,7);ctx.stroke();
  ctx.setLineDash([]);
  ctx.strokeStyle="rgba(255,210,90,.95)";ctx.lineWidth=3;
  ctx.beginPath();
  ctx.arc(b.x,b.y,Math.max(18,b.stompR*(1-prog)),0,7);ctx.stroke();
  ctx.restore();
 }
 /* sóng hào quang Băng / laze Ánh Sáng / bóng hố đen vòng cung */
 if(G.fxWaves)for(const w of G.fxWaves){
  if(w.kind==="frostWave"){
   /* Tối ưu GPU/Skia cho Tablet & Mobile: bỏ fill() toàn màn hình 4800x4800px và sửa cung 0..7 (>2PI) thành Math.PI*2 */
   const wr=Math.max(1,w.r||1);
   ctx.strokeStyle="rgba(110,205,255,.88)";ctx.lineWidth=10;
   ctx.beginPath();ctx.arc(w.x,w.y,wr,0,Math.PI*2);ctx.stroke();
   if(wr<900){
    ctx.strokeStyle="rgba(255,255,255,.92)";ctx.lineWidth=3;
    ctx.beginPath();ctx.arc(w.x,w.y,wr,0,Math.PI*2);ctx.stroke();
   }
  }else if(w.kind==="laserSweep"){
   /* tia sáng ngang/dọc cố định quét toàn bản đồ: dải sáng dài
      hết màn hình chạy đều, mép dẫn đầu sáng nhất */
   const lim=w.axis==="h"?H:W;
   const prog=clamp(w.dir>0?w.pos/lim:1-w.pos/lim,0,1);
   const a=0.35+0.65*Math.min(1,Math.min(prog,1-prog)*8+0.25);
   /* tia quét toàn bản đồ cũng là laser-beam kéo dài hết màn */
   if(w.axis==="h")
    drawFxBeam(ctx,-10,w.pos,W+10,w.pos,tsec,3.4,a);
   else
    drawFxBeam(ctx,w.pos,-10,w.pos,H+10,tsec,3.4,a);
  }else if(w.kind==="laserCross"){
   /* chữ thập ánh sáng 4 cánh từ tháp xoay theo chiều kim đồng
      hồ, cánh dài chạm mép bản đồ, tâm sáng tại tháp */
   const fade=Math.min(1,Math.min(w.turned,w.total-w.turned)/0.5+0.2);
   const len=Math.hypot(W,H);
   for(let k=0;k<4;k++){
    const a=w.angle+k*Math.PI/2;
    const ex=w.x+Math.cos(a)*len,ey=w.y+Math.sin(a)*len;
    drawFxBeam(ctx,w.x,w.y,ex,ey,tsec,2.6,0.35+0.65*fade);
   }
   drawGlow(w.x,w.y,74,74,
    ["rgba(255,240,180,.95)","rgba(255,205,60,.45)","rgba(255,205,60,0)"]);
  }else if(w.kind==="quakeRing"){
   const pr=1-(w.t/w.dur);
   for(let k=0;k<3;k++){
    const rr=w.r*((pr+k/3)%1);
    ctx.strokeStyle="rgba(255,181,46,"+(0.85-rr/w.r*0.55)+")";
    ctx.lineWidth=9-k*2;
    ctx.beginPath();ctx.arc(w.x,w.y,Math.max(24,rr),0,7);ctx.stroke();
   }
   ctx.fillStyle="rgba(255,160,60,.10)";
   ctx.beginPath();ctx.arc(w.x,w.y,w.r,0,7);ctx.fill();
  }else if(w.kind==="voidBall"&&w.t>0){
   const pr=Math.min(1,w.t/w.dur);
   const bx=w.fromX+(w.x-w.fromX)*pr,by=w.fromY+(w.y-w.fromY)*pr;
   const arc=Math.sin(pr*Math.PI)*130;
   const voidMul=w.visualMul||1;
   shadow(bx,w.y+6,(16+pr*30)*voidMul,0.35); /* bóng lún dần khi chạm đất */
   drawGlow(bx,by-arc,34*voidMul,34*voidMul,
    ["rgba(220,170,255,.95)","rgba(120,50,200,.75)","rgba(60,20,110,0)"]);
   ctx.fillStyle="#1c0b33";ctx.beginPath();
   ctx.arc(bx,by-arc,17*voidMul,0,7);ctx.fill();
   ctx.strokeStyle="#c77dff";ctx.lineWidth=3*voidMul;ctx.stroke();
  }
 }
 drawFx(ctx,0);
 /* vàng + EXP rơi trên đất: phát sáng, nảy nhẹ, mờ dần khi sắp hết hạn */
 const drawOrbTrails=G.orbs.length<=75;
 const orbFont="800 11px 'Philosopher',sans-serif";
 let orbFontSet=false;
 for(const o of G.orbs){
  if(o.done)continue;
  /* vệt sáng sau món đồ đang bị nam châm hút bay về lâu đài:
     tự ẩn khi >75 viên trên sân để giữ 60 FPS ổn định */
  if(drawOrbTrails&&o.state==="fly"&&o.trail&&o.trail.length){
   ctx.fillStyle=o.kind==="gold"?"#ffd94d":"#67e8f9";
   const tl=o.trail.length;
   for(let i=0;i<tl;i++){
    const pt=o.trail[i],f=(i+1)/tl;
    ctx.globalAlpha=0.10+0.30*f;
    ctx.beginPath();ctx.arc(pt.x,pt.y-10,2+5*f,0,7);ctx.fill();
   }
   ctx.globalAlpha=1;
  }
  const bob=o.state==="fly"?0:Math.sin(tsec*5+o.phase)*3;
  /* đồ sắp hết hạn mờ dần êm một chiều, không nhấp nháy */
  const blink=o.state==="ground"&&o.life<6
   ?0.35+0.65*clamp(o.life/6,0,1):1;
  if(blink<0.999)ctx.globalAlpha=blink;
  const glowR=o.kind==="gold"?24:22;
  drawGlow(o.x,o.y-10+bob,glowR,glowR,o.kind==="gold"
   ?["rgba(255,220,80,.85)","rgba(255,255,255,0)"]
   :["rgba(90,230,255,.85)","rgba(255,255,255,0)"]);
  shadow(o.x,o.y+3,13,0.25);
  if(o.kind==="gold"){
   ctx.fillStyle="#ffc93c";ctx.strokeStyle="#8a5a00";ctx.lineWidth=2.5;
   ctx.beginPath();ctx.arc(o.x,o.y-11+bob,11,0,7);ctx.fill();ctx.stroke();
   ctx.fillStyle="#ffe27a";ctx.beginPath();ctx.arc(o.x-3,o.y-15+bob,4,0,7);ctx.fill();
  }else{
   ctx.fillStyle="#35d6ff";ctx.strokeStyle="#075985";ctx.lineWidth=2.5;
   ctx.beginPath();ctx.moveTo(o.x,o.y-25+bob);ctx.lineTo(o.x+10,o.y-11+bob);
   ctx.lineTo(o.x,o.y+1+bob);ctx.lineTo(o.x-10,o.y-11+bob);ctx.closePath();
   ctx.fill();ctx.stroke();
   ctx.fillStyle="rgba(255,255,255,.85)";
   ctx.beginPath();ctx.moveTo(o.x,o.y-25+bob);ctx.lineTo(o.x+5,o.y-12+bob);
   ctx.lineTo(o.x-4,o.y-12+bob);ctx.closePath();ctx.fill();
  }
  if(o.val>=5){
   if(!orbFontSet){ctx.font=orbFont;ctx.textAlign="center";orbFontSet=true}
   ctx.lineWidth=3;ctx.strokeStyle="rgba(0,0,0,.6)";
   const label="+"+fmtN(o.val);
   ctx.strokeText(label,o.x,o.y-30+bob);
   ctx.fillStyle=o.kind==="gold"?"#ffe27a":"#a5f3fc";
   ctx.fillText(label,o.x,o.y-30+bob);
  }
  if(blink<0.999)ctx.globalAlpha=1;
 }
 /* ô xây trống: chỉ hiện slot đã mở (đầu trận 2 slot trên/dưới) */
 const placing=G.state==="placing"&&G.placing&&!G.placing.trap;
 const hoverSlot=placing?nearestFreeSlot(mouse.x,mouse.y):null;
 for(const i of freeSlots()){
  const p=slotPos(i),center=slotCenter(i);
  const hover=!!hoverSlot&&hoverSlot.slot===i;
  ctx.save();
  if(placing){
   const pulse=0.7+Math.sin(tsec*2.4)*0.22;
   const slotR=hover?50:42;
   if(hover){
    /* Vòng ngoài sáng rõ đúng vùng sẽ nhận cú bấm (không dùng shadowBlur). */
    ctx.strokeStyle="rgba(255,190,40,.35)";ctx.lineWidth=12;
    ctx.beginPath();ctx.arc(center.x,center.y,SLOT_HIT_RADIUS-4,0,7);ctx.stroke();
    ctx.strokeStyle="#fff3c4";ctx.lineWidth=4;
    ctx.beginPath();ctx.arc(center.x,center.y,SLOT_HIT_RADIUS-4,0,7);ctx.stroke();
   }
   ctx.fillStyle=hover?"rgba(255,190,40,.68)":"rgba(255,170,0,"+(0.3*pulse+0.14)+")";
   ctx.beginPath();ctx.arc(center.x,center.y,slotR,0,7);ctx.fill();
   ctx.strokeStyle=hover?"#ffffff":"rgba(255,140,0,"+(0.55+pulse*0.45)+")";
   ctx.lineWidth=hover?6:4;ctx.setLineDash(hover?[]:[8,6]);ctx.lineDashOffset=-tsec*26;
   ctx.beginPath();ctx.arc(center.x,center.y,slotR,0,7);ctx.stroke();ctx.setLineDash([]);
   if(hover){ctx.globalAlpha=0.72;
    drawTower({def:G.placing.card.def,level:1,flash:0},p.x,p.y,tsec);
    ctx.globalAlpha=1}
   ctx.font="800 38px 'Vollkorn','Philosopher',serif";ctx.textAlign="center";
   ctx.lineWidth=5;ctx.strokeStyle="rgba(90,45,0,.85)";
   ctx.strokeText("+",center.x,center.y+14);
   ctx.fillStyle="#fff3c4";ctx.fillText("+",center.x,center.y+14);
  }else{
   ctx.fillStyle="rgba(255,255,255,.14)";
   ctx.beginPath();ctx.arc(p.x,p.y+16,34,0,7);ctx.fill();
   ctx.strokeStyle="rgba(255,255,255,.55)";ctx.lineWidth=2;ctx.setLineDash([6,6]);
   ctx.beginPath();ctx.arc(p.x,p.y+16,34,0,7);ctx.stroke();ctx.setLineDash([]);
  }
  ctx.restore();
 }
 /* tạm dừng: vòng tầm bắn tháp + Tướng nằm trên mặt đất, dưới
    thân đơn vị để không che mất tháp/Tướng/quái */
 drawPauseRanges(tsec);
 /* thực thể + trang trí xếp theo chiều sâu y bằng Bucket Y-Sort O(N) (không tạo object rác) */
 const _rAlpha=(typeof RENDER_ALPHA==="number"&&G.state==="playing")?RENDER_ALPHA:1;
 const _yInv=Y_BUCKET_COUNT/Math.max(1,H+120);
 const _pushEnt=(y,kind,o)=>{
  let bi=Math.floor((y+60)*_yInv);
  if(bi<0)bi=0;else if(bi>=Y_BUCKET_COUNT)bi=Y_BUCKET_COUNT-1;
  Y_BUCKETS[bi].push(kind,o);
 };
 for(let bi=0;bi<Y_BUCKET_COUNT;bi++)Y_BUCKETS[bi].length=0;
 for(let i=0;i<decorGame.length;i++){const d=decorGame[i];_pushEnt(d.y,"decor",d)}
 _pushEnt(CY+castleDrawSize().baseOff,"main",null);
 for(const id in G.towers){const tw=G.towers[id];_pushEnt(tw.y+34,"tower",tw)}
 for(const id in G.minions){const m=G.minions[id];if(m.alive)_pushEnt(m.y,"minion",m)}
 if(G.assassinClones)for(let i=0;i<G.assassinClones.length;i++){const c=G.assassinClones[i];if(c.alive)_pushEnt(c.y,"clone",c)}
 for(let i=0;i<G.monsters.length;i++){const m=G.monsters[i];if(!m.dead)_pushEnt(m.y,"monster",m)}
 if(typeof drawRelicEffects==="function")drawRelicEffects(ctx,tsec);
 if(G.mapChest&&!G.mapChest.dead)_pushEnt(G.mapChest.y+6,"mapchest",G.mapChest);
 if(G.corpses&&G.corpses.length){
  let wIdx=0;
  for(let i=0;i<G.corpses.length;i++){
   const c=G.corpses[i];
   if(now-c.t0<750){
    G.corpses[wIdx++]=c;
    if(wIdx<=45)_pushEnt(c.y-1,"corpse",c);
   }
  }
  G.corpses.length=wIdx;
 }
 Y_KIND_BUF.length=0;Y_OBJ_BUF.length=0;
 for(let bi=0;bi<Y_BUCKET_COUNT;bi++){
  const b=Y_BUCKETS[bi];
  for(let j=0;j<b.length;j+=2){Y_KIND_BUF.push(b[j]);Y_OBJ_BUF.push(b[j+1])}
 }
 for(let ei=0;ei<Y_KIND_BUF.length;ei++){
  const eKind=Y_KIND_BUF[ei],eObj=Y_OBJ_BUF[ei];
  const e={kind:eKind,o:eObj};
  if(eKind==="decor"){drawDecor(eObj);continue}
  if(eKind==="mapchest"){drawMapChest(eObj,tsec);continue}
  if(eKind==="corpse"){drawCorpse(eObj,now);continue}
  if(eKind==="main"){
   const cs=castleDrawSize();
   drawCastle(CX,CY,0);
   if(G.shield>0){ctx.strokeStyle="rgba(120,220,255,.75)";ctx.lineWidth=3;
    ctx.beginPath();ctx.arc(CX,CY+2,cs.w*0.60,0,7);ctx.stroke()}
   /* thanh khiên + thanh máu gọn ngay trên đỉnh mái lâu đài
      nhỏ, không chồng slot tháp hướng 12 giờ;
      số máu/khiên ghi rõ ngay trên thanh */
   const barW=clamp(cs.w*0.94,104,146),barX=CX-barW/2;
   /* chưa mở khiên (chưa nâng cây/chưa chọn thẻ) thì KHÔNG hiện
      thanh khiên; chưa nâng Giáp nút 105 thì KHÔNG hiện thanh
      Giáp (0.1.75: Lâu Đài mặc định không lớp Giáp); thanh
      máu đứng một mình trên mái lâu đài */
   const shieldMax=castleShieldMax(),hasShield=shieldMax>0;
   const armorMax=G.maxArmor||0,hasArmor=armorMax>0;
   const hpH=15,subH=12,gap=3;
   const hpY=CY+cs.topOff-10;
   const armorY=hpY-(hasArmor?(subH+gap):0);
   const shieldY=armorY-(hasShield?(subH+gap):0);
   const totalH=hpH+(hasArmor?(subH+gap):0)+(hasShield?(subH+gap):0);
   ctx.save();
   ctx.fillStyle="rgba(0,0,0,.68)";
   ctx.beginPath();ctx.roundRect(barX-3,shieldY-3,barW+6,totalH+6,7);ctx.fill();
   ctx.textAlign="center";ctx.textBaseline="middle";ctx.lineWidth=3;ctx.strokeStyle="rgba(0,0,0,.8)";
   if(hasShield){
    ctx.fillStyle="rgba(77,216,255,.28)";
    ctx.fillRect(barX,shieldY,barW,subH);
    ctx.fillStyle="#4dd8ff";
    ctx.fillRect(barX,shieldY,barW*clamp(G.shield/shieldMax,0,1),subH);
    ctx.font="800 10px 'Philosopher',sans-serif";
    const shTxt=Math.ceil(G.shield)+"/"+fmtN(shieldMax);
    ctx.strokeText(shTxt,CX,shieldY+subH*0.5+0.5);
    ctx.fillStyle="#e0faff";ctx.fillText(shTxt,CX,shieldY+subH*0.5+0.5);
   }
   /* Giáp lớp riêng: thanh thép xanh trên thanh máu */
   if(hasArmor){
    ctx.fillStyle="rgba(127,184,216,.30)";
    ctx.fillRect(barX,armorY,barW,subH);
    ctx.fillStyle="#7fb8d8";
    ctx.fillRect(barX,armorY,barW*clamp((G.armor||0)/armorMax,0,1),subH);
    ctx.font="800 10px 'Philosopher',sans-serif";
    const arTxt=Math.ceil(G.armor||0)+"/"+fmtN(armorMax);
    ctx.strokeText(arTxt,CX,armorY+subH*0.5+0.5);
    ctx.fillStyle="#e8f6ff";ctx.fillText(arTxt,CX,armorY+subH*0.5+0.5);
   }
   ctx.fillStyle="rgba(227,63,46,.30)";
   ctx.fillRect(barX,hpY,barW,hpH);
   ctx.fillStyle="#e33f2e";
   ctx.fillRect(barX,hpY,barW*clamp(G.hp/G.maxHp,0,1),hpH);
   ctx.font="800 12px 'Philosopher',sans-serif";
   const hpTxt=Math.ceil(G.hp)+"/"+fmtN(G.maxHp);
   ctx.strokeText(hpTxt,CX,hpY+hpH*0.5+0.5);
   ctx.fillStyle="#ffffff";ctx.fillText(hpTxt,CX,hpY+hpH*0.5+0.5);
   ctx.restore();
  }else if(e.kind==="tower"){
   drawTower(e.o,e.o.x,e.o.y,tsec);
   /* khiên tháp từ thẻ Khiên Năng Lượng (0.1.103): thanh
      xanh dương trên đỉnh tháp, trừ trước máu/giáp */
   if(e.o.shield>0&&e.o.maxShield>0)
    hpBar(e.o.x,e.o.y-122,54,e.o.shield/e.o.maxShield,"#4dd8ff");
   /* tháp bị Boss khóa (0.1.38): xích tím quanh thân + ổ khóa
      + đếm ngược giây còn bị khóa ngay trên tháp */
   if(e.o.lockT>0){
    const t=e.o;
    ctx.save();
    ctx.strokeStyle="rgba(200,110,255,.95)";ctx.lineWidth=3.5;
    ctx.setLineDash([10,7]);ctx.lineDashOffset=tsec*36;
    ctx.beginPath();ctx.ellipse(t.x,t.y-34,46,58,0,0,7);ctx.stroke();
    ctx.setLineDash([]);
    ctx.strokeStyle="rgba(120,50,200,.8)";ctx.lineWidth=2.5;
    ctx.beginPath();ctx.ellipse(t.x,t.y-34,38,50,0,0,7);ctx.stroke();
    /* ổ khóa vẽ tay giữa thân tháp */
    ctx.fillStyle="#f5b921";ctx.strokeStyle="#33241a";ctx.lineWidth=2.5;
    ctx.beginPath();ctx.roundRect(t.x-13,t.y-46,26,22,4);
    ctx.fill();ctx.stroke();
    ctx.strokeStyle="#93a3b5";ctx.lineWidth=5;
    ctx.beginPath();ctx.arc(t.x,t.y-46,9,Math.PI,0);ctx.stroke();
    ctx.fillStyle="#33241a";
    ctx.beginPath();ctx.arc(t.x,t.y-37,3.4,0,7);ctx.fill();
    ctx.fillRect(t.x-1.6,t.y-37,3.2,7);
    ctx.font="800 14px 'Philosopher',sans-serif";
    ctx.textAlign="center";ctx.lineWidth=4;
    ctx.strokeStyle="rgba(0,0,0,.7)";
    const lockTxt=tr("FLOAT_TOWER_LOCKED",
     {n:Math.ceil(t.lockT)});
    ctx.strokeText(lockTxt,t.x,t.y-100);
    ctx.fillStyle="#e9c6ff";ctx.fillText(lockTxt,t.x,t.y-100);
    ctx.restore();
   }
  }else if(e.kind==="clone"){
   const c=e.o,s=minionScale("assassin",c.level);
   const cBody=minionBodyH("assassin",c.level);
   shadow(c.x,c.y+2,cBody*0.34,0.22);
   drawAuraRing(c.x,c.y+4,cBody*0.42,"#b45cff",tsec,true);
   drawChar("assassin",c.x,c.y,{scale:s,anim:"attack",
    prog:1-clamp(c.atkT/1.9,0,1),alpha:0.55,outline:false,
    flip:c.face<0,t:tsec,level:c.level});
   /* số đòn bóng còn đỡ được: chấm tím trên đầu, không chữ */
   for(let i=0;i<c.hitsLeft;i++){
    ctx.fillStyle="#d8b4fe";ctx.strokeStyle="rgba(60,20,90,.8)";
    ctx.lineWidth=1.6;ctx.beginPath();
    ctx.arc(c.x+(i-(c.hitsLeft-1)/2)*13,c.y-cBody-12,4.6,0,7);
    ctx.fill();ctx.stroke();
   }
  }else if(e.kind==="minion"&&!e.o.alive){
   /* Tướng chết đang regen ở quảng trường Lâu Đài (0.1.103):
      hiện rõ thân mờ, vòng hồi phục, thanh máu hồi dần và
      đếm ngược giây tới lúc ra lại đầy máu */
   const m=e.o,s=minionScale(m.def.id,m.level);
   const mBody=minionBodyH(m.def.id,m.level);
   shadow(m.x,m.y+2,mBody*0.34,0.22);
   drawAuraRing(m.x,m.y+4,mBody*0.42,"#57b52e",tsec,true);
   drawChar(m.def.id,m.x,m.y,{scale:s,anim:"idle",prog:0,
    alpha:0.55,t:tsec,outline:"#ffffff",level:m.level});
   const barY=m.y-mBody-16;
   hpBar(m.x,barY,Math.max(52,mBody*0.42),
    m.maxHp?m.hp/m.maxHp:0,"#57b52e");
   ctx.font="800 15px 'Philosopher',sans-serif";
   ctx.textAlign="center";ctx.lineWidth=3.5;
   ctx.strokeStyle="rgba(0,0,0,.75)";
   const regenTxt=Math.ceil(Math.max(0,m.respawnT))+"s";
   ctx.strokeText(regenTxt,m.x,barY-7);
   ctx.fillStyle="#b7f7c2";ctx.fillText(regenTxt,m.x,barY-7);
  }else if(e.kind==="minion"){
   const m=e.o,rate=m.def.rate;
   const attacking=G.state==="playing"&&m.timer>rate-0.42;
   const a=entityAnim(m,dt,attacking,attacking?1-(m.timer-(rate-0.42))/0.42:0);
   /* trúng đòn (0.1.92): nghiêng người theo flash 0,09 giây,
      không chớp trắng (cấm nhấp nháy); đang đánh thì giữ
      animation đánh, chạy thì giữ animation chạy */
   if(m.flash>0&&a.anim==="idle"){
    a.anim="hurt";a.prog=1-Math.min(1,m.flash/0.09);}
   const fly=m.def.behavior==="dragon";
   const bob=(fly?Math.sin(tsec*3.2)*5-16:0)-(m.leapZ||0);
   const s=minionScale(m.def.id,m.level);
   const bodyH=minionBodyH(m.def.id,m.level);
   const evolved=isEvolvedMinion(m);
   /* dạng thường tới trước mốc Tiến hoá, Tiến hoá Lv10
      mặc định hoặc sớm hơn theo nút 312 */
   drawMinionStageFx(m,m.x,m.y+bob,s,tsec,a);
   shadow(m.x,m.y+2,bodyH*(fly?0.38:0.34),fly?0.18:0.28);
   /* 0.1.98: thân viền trắng, vòng chân màu độ hiếm phân bậc */
   const aura=typeof rarityAuraColor==="function"?
    rarityAuraColor(m.def,tsec):"#f1f5f9";
   drawAuraRing(m.x,m.y+4,bodyH*0.42,aura,tsec,
    m.def.tier==="epic"||m.def.tier==="legend"||m.def.tier==="mythic");
   drawChar(m.def.id,m.x,m.y+bob,Object.assign(a,
    {scale:s,flash:m.flash,t:tsec,outline:m.divineGoldT>0?"#fde047":"#ffffff",level:m.level}));
   if(evolved&&typeof drawMinionEvoOverlay==="function")
    drawMinionEvoOverlay(m,m.x,m.y+bob,bodyH,tsec);
   if(m.divineGoldT>0){
    /* Hào quang Hoá Vàng Thần Thánh Hóa (x2 mọi chỉ số) từ Mục Sư */
    const gp=1+Math.sin(tsec*7.5)*0.08;
    drawGlow(m.x,m.y+bob-bodyH*0.48,bodyH*0.56*gp,bodyH*0.58*gp,
     ["rgba(255,244,150,0.68)","rgba(250,204,21,0.32)","rgba(250,204,21,0)"]);
    ctx.save();
    ctx.strokeStyle="#fde047";ctx.lineWidth=3;
    ctx.setLineDash([8,5]);ctx.lineDashOffset=-tsec*44;
    ctx.beginPath();ctx.ellipse(m.x,m.y+4,bodyH*0.52*gp,bodyH*0.20*gp,0,0,Math.PI*2);ctx.stroke();
    ctx.setLineDash([]);ctx.restore();
   }
   const barY=m.y+bob-bodyH-16;
   const barW=Math.max(48,bodyH*0.42);
   if(m.maxArmor&&m.armor<m.maxArmor)
    hpBar(m.x,barY,barW,m.armor/m.maxArmor,"#7fb8d8");
   if(m.hp<m.maxHp)hpBar(m.x,barY+7,barW,m.hp/m.maxHp,m.retreat?"#ff9f2e":"#57b52e");
   if(m.shield>0)hpBar(m.x,barY+14,barW,Math.min(1,m.shield/(m.maxHp*0.3)),"#7dd3fc");
   if(m.shieldT>0){ctx.strokeStyle="rgba(120,220,255,.85)";ctx.lineWidth=2.5;
    ctx.beginPath();ctx.arc(m.x,m.y-22,30,0,7);ctx.stroke();
    if(m.def.id==="shieldbearer"&&heroSkillTier(m)>=2){
     /* khiên lớn Lv10 che cả vùng phía sau */
     ctx.strokeStyle="rgba(160,230,255,.75)";ctx.lineWidth=5;
     ctx.beginPath();ctx.arc(m.x,m.y-18,86,0,7);ctx.stroke();
     ctx.strokeStyle="rgba(255,255,255,.55)";ctx.lineWidth=2.4;
     ctx.beginPath();ctx.arc(m.x,m.y-18,74,0,7);ctx.stroke();
    }}
   if(m.bannerT>0){
    /* cờ trận Kỵ Sĩ Lv10 */
    const bx=m.x-bodyH*0.24,by=m.y-bodyH*0.86+Math.sin(tsec*5)*3;
    ctx.strokeStyle="#7c4a21";ctx.lineWidth=3.4;ctx.lineCap="round";
    ctx.beginPath();ctx.moveTo(bx,by+52);ctx.lineTo(bx,by-26);ctx.stroke();
    ctx.fillStyle="#e33f2e";ctx.strokeStyle="rgba(90,20,10,.8)";
    ctx.lineWidth=2;ctx.beginPath();
    ctx.moveTo(bx,by-26);
    ctx.quadraticCurveTo(bx+26,by-20+Math.sin(tsec*7)*3,bx+44,by-13);
    ctx.quadraticCurveTo(bx+24,by-6,bx,by-2);
    ctx.closePath();ctx.fill();ctx.stroke();
    ctx.fillStyle="#ffd94d";ctx.beginPath();
    ctx.arc(bx+17,by-14,5,0,7);ctx.fill();
   }
   /* icon cooldown skill riêng của tướng */
   if(m.def.skill&&m.def.skill.cd>0&&heroSkillTier(m)>=1){
    const frac=1-clamp((m.skillCdT||0)/m.def.skill.cd,0,1);
    const ix=m.x+bodyH*0.34,iy=m.y-bodyH*0.88+bob;
    ctx.fillStyle="rgba(10,18,14,.72)";
    ctx.beginPath();ctx.arc(ix,iy,9,0,7);ctx.fill();
    ctx.strokeStyle=frac>=1?"#ffd94d":"rgba(255,255,255,.45)";ctx.lineWidth=2.4;
    ctx.beginPath();ctx.arc(ix,iy,7.5,-Math.PI/2,-Math.PI/2+frac*Math.PI*2);ctx.stroke();
    if(frac>=1){ctx.fillStyle="#ffd94d";
     ctx.beginPath();ctx.arc(ix,iy,2.6,0,7);ctx.fill()}
   }
   const mStage=evolved?2:unitStage(m.level,"minion");
   const pips=Math.min(10,m.level);
   for(let i=0;i<pips;i++){
    ctx.fillStyle="#ffd94d";
    ctx.fillRect(m.x-(pips*4-1)/2+i*4,m.y+5,3,4)}
  }else{
   const m=e.o;
   const _origX=m.x,_origY=m.y;
   if(_rAlpha<1&&m.prevX!=null&&m.prevY!=null){
    const _dx=m.x-m.prevX,_dy=m.y-m.prevY;
    /* ngưỡng teleport-snap (160px): dịch chuyển đột ngột thì bỏ nội suy, tránh vệt trượt 1 frame */
    if(_dx*_dx+_dy*_dy<=25600){
     m.x=m.prevX+_dx*_rAlpha;
     m.y=m.prevY+_dy*_rAlpha;
    }
   }
   try{
   if(m.burrowed&&typeof drawBurrowedMound==="function"){
    drawBurrowedMound(ctx,m,tsec);
    continue;
   }
   const attacking=G.state==="playing"&&(m.atkAnimT||0)>0;
   const atkDenom=m.boss?(m.atkAnimDur||0.85):0.43;
   const a=entityAnim(m,dt,attacking,attacking?1-(m.atkAnimT||0)/atkDenom:0);
   if(m.boss&&(m.def.id==="boss"||m.def.id==="boss_1_2"||m.def.id==="boss_1_3"||m.def.id==="boss_2_1"||m.def.id==="boss_2_2"||m.def.id==="boss_2_3"||m.def.id==="boss_3_1")&&(m.skill2AnimT||0)>0){
    a.anim="skill2";
    a.prog=clamp(1-m.skill2AnimT/(m.skill2Dur||1.4),0,0.999);
   }
   const bob=0;
   /* boss biến hình to vượt trội mỗi pha: hệ số vẽ nhân đúng
      phaseScale (pha 1/2/3/4 = 1 / 1,45 / 2 / 2,65) */
   const bs=m.boss?(m.phaseScale||1):1;
   /* quái Pixel Grove: kích thước theo def.size, tinh anh
      nhẹ x1,15, tinh anh thật x1,22, khổng lồ x3,5 */
   const sizeMul=m.giant?3.5:m.elite?1.22:m.eliteLight?1.15:1;
   const s=m.boss?1.45*bs:
    (typeof pgScale==="function"?pgScale(m.def,sizeMul):
     m.def.scale*0.19*sizeMul);
   const bodyH=m.boss?170*bs:(m.def.size||56)*sizeMul;
   shadow(m.x,m.y+2,m.boss?78*bs:m.giant?72:m.elite?28:21,0.28);
   if(m.boss&&(m.phase||1)>=2){
    /* hào quang biến hình quanh thân, đổi màu và phình êm theo pha:
       pha 2 tím, pha 3 hồng tím, pha 4 cam đỏ */
    const ph=m.phase||1;
    const pulse=1+Math.sin(tsec*2.4)*0.05;
    const cols=ph>=5
     ?["rgba(255,60,90,.62)","rgba(255,210,80,.30)","rgba(255,60,90,0)"]
     :ph>=4
     ?["rgba(255,110,45,.55)","rgba(230,50,30,.26)","rgba(230,50,30,0)"]
     :ph>=3
     ?["rgba(235,80,215,.50)","rgba(170,45,200,.24)","rgba(170,45,200,0)"]
     :["rgba(160,95,255,.46)","rgba(110,55,220,.22)","rgba(110,55,220,0)"];
    drawGlow(m.x,m.y-95*bs,98*bs*pulse,128*bs*pulse,cols);
    ctx.strokeStyle=ph>=5?"rgba(255,220,110,.95)":ph>=4?"rgba(255,140,60,.9)":
     ph>=3?"rgba(240,120,230,.85)":"rgba(185,140,255,.8)";
    ctx.lineWidth=ph>=5?4:3;
    ctx.beginPath();
    ctx.ellipse(m.x,m.y+4,62*bs*pulse,17*bs,0,0,7);ctx.stroke();
   }
   if(m.giant){
    /* hào quang vàng riêng + cột sáng + vòng chân kép cho
       quái khổng lồ, nhìn phát biết ngay giữa bầy */
    const auraR=bodyH*0.95+Math.sin(tsec*2.4)*8;
    drawGlow(m.x,m.y-bodyH*0.45+bob,auraR,auraR*1.08,
     ["rgba(255,220,90,.62)","rgba(245,185,33,.30)","rgba(245,185,33,0)"]);
    const beam=ctx.createLinearGradient(0,m.y-bodyH*1.85,0,m.y);
    beam.addColorStop(0,"rgba(255,240,170,0)");
    beam.addColorStop(0.8,"rgba(255,240,170,.20)");
    beam.addColorStop(1,"rgba(255,240,170,0)");
    ctx.fillStyle=beam;
    ctx.fillRect(m.x-bodyH*0.30,m.y-bodyH*1.85,bodyH*0.60,bodyH*1.85);
    drawAuraRing(m.x,m.y+5,bodyH*0.52,"#f5b921",tsec,true);
   }else if(m.elite&&!m.boss){
    /* hào quang xanh lá + vòng chân quanh tinh anh thật;
       tinh anh nhẹ của bầy không viền, không quầng sáng
       từng con kẻo rối màn hình (0.1.75) */
    const auraR=54+Math.sin(tsec*2.2+m.x*0.05)*4;
    drawGlow(m.x,m.y-bodyH*0.5+bob,auraR,auraR,
     ["rgba(110,255,140,.50)","rgba(60,220,110,.22)","rgba(60,220,110,0)"]);
    drawAuraRing(m.x,m.y+4,38,"#22c55e",tsec,true);
   }
   /* viền chỉ cho tinh anh thật (xanh lá) và khổng lồ
      (vàng); quái thường + tinh anh nhẹ của bầy không viền
      (0.1.75, Ngài chốt) */
   drawChar(m.def.id,m.x,m.y+bob,Object.assign(a,{scale:s,
    flash:m.flash,t:tsec,bossForm:m.bossForm||1,
    variant:m.giant?"giant":m.elite?"elite":undefined}));
   /* đóng băng hiện bằng sprite PVFX ice/freeze-encase phát
      trong updateMonsters (0.1.59), bỏ khung chữ nhật vẽ tay */
   if(m.boss){
    /* boss: hai thanh giáp/máu riêng kèm số cả hai lớp, thanh
       nằm trên đầu và rộng dần theo thân hình từng pha; boss
       khổng lồ ở phía Bắc thì thanh kẹp lại dưới HUD, không
       mất khỏi mép trên màn hình */
    const barW=Math.min(270,150*bs),barY=Math.max(122,m.y-228*bs);
    hpBar(m.x,barY-12,barW,m.maxArmor?m.armor/m.maxArmor:0,"#7fb8d8");
    hpBar(m.x,barY-4,barW,m.hp/m.maxHp,"#b45cff");
    ctx.font="800 12px 'Philosopher',sans-serif";
    ctx.textAlign="center";ctx.lineWidth=4;
    ctx.strokeStyle="rgba(0,0,0,.65)";
    const layerTxt=fmtN(Math.ceil(m.armor||0))+"/"+fmtN(m.maxArmor||0)+
     " · "+fmtN(Math.ceil(m.hp))+"/"+fmtN(m.maxHp);
    ctx.strokeText(layerTxt,m.x,barY+12);
    ctx.fillStyle="#d8f2ff";ctx.fillText(layerTxt,m.x,barY+12);
   }else if(m.giant){
    /* khổng lồ: hai ống giáp/máu + số cả hai lớp như Boss */
    const barW=150,barY=Math.max(112,m.y-bodyH-26+bob);
    hpBar(m.x,barY-10,barW,m.maxArmor?m.armor/m.maxArmor:0,"#7fb8d8");
    hpBar(m.x,barY-2,barW,m.hp/m.maxHp,"#e33f2e");
    ctx.font="800 12px 'Philosopher',sans-serif";
    ctx.textAlign="center";ctx.lineWidth=4;
    ctx.strokeStyle="rgba(0,0,0,.65)";
    const gTxt=fmtN(Math.ceil(m.armor||0))+"/"+fmtN(m.maxArmor||0)+
     " · "+fmtN(Math.ceil(m.hp))+"/"+fmtN(m.maxHp);
    ctx.strokeText(gTxt,m.x,barY+14);
    ctx.fillStyle="#fff3c4";ctx.fillText(gTxt,m.x,barY+14);
   }else if(m.elite){
    /* tinh anh: KHÔNG số máu/giáp, chỉ một ống duy nhất -
       còn giáp hiện ống giáp xanh thép, phá hết giáp ống
       chuyển thành ống máu đỏ */
    if(m.armor>0)hpBar(m.x,m.y-bodyH-14+bob,62,m.maxArmor?m.armor/m.maxArmor:0,"#7fb8d8");
    else if(m.hp<m.maxHp)hpBar(m.x,m.y-bodyH-14+bob,62,m.hp/m.maxHp,"#e33f2e");
   }
   else if(m.hp<m.maxHp)hpBar(m.x,m.y-bodyH-10+bob,44,m.hp/m.maxHp,"#e33f2e");
   }finally{m.x=_origX;m.y=_origY}
  }
 }
 /* tướng đã ngã: đếm ngược hồi sinh tại vị trí ngã */
 for(const id in G.minions){
  const m=G.minions[id];if(m.alive)continue;
  const dx=m.deathX!=null?m.deathX:m.x,dy=m.deathY!=null?m.deathY:m.y;
  const s=minionScale(m.def.id,m.level);
  const dBody=minionBodyH(m.def.id,m.level);
  shadow(dx,dy+2,dBody*0.34,0.18);
  drawChar(m.def.id,dx,dy,{scale:s,anim:"idle",alpha:0.32,t:tsec,dir:3,level:m.level});
  const frac=1-clamp(m.respawnT/(m.respawnTotal||12),0,1);
  ctx.fillStyle="rgba(10,18,14,.72)";
  const cdY=dy-dBody*0.55;
  ctx.beginPath();ctx.arc(dx,cdY,17,0,7);ctx.fill();
  ctx.strokeStyle="rgba(255,255,255,.4)";ctx.lineWidth=4;
  ctx.beginPath();ctx.arc(dx,cdY,14,0,7);ctx.stroke();
  ctx.strokeStyle="#57e389";
  ctx.beginPath();ctx.arc(dx,cdY,14,-Math.PI/2,-Math.PI/2+frac*Math.PI*2);ctx.stroke();
  ctx.fillStyle="#fff";ctx.font="800 15px 'Vollkorn','Philosopher',serif";ctx.textAlign="center";
  ctx.fillText(Math.ceil(m.respawnT)+"s",dx,cdY+5);
 }
 /* vệt đường đạn đạo của Cung còn lại sau mũi tên */
 if(G.projectiles)for(const p of G.projectiles){
  if(!p.ballistic||!p.trail||p.trail.length<2)continue;
  ctx.save();ctx.lineCap="round";
  for(let i=1;i<p.trail.length;i++){
   ctx.globalAlpha=0.08+0.4*i/p.trail.length;
   ctx.strokeStyle="#ffe9a8";ctx.lineWidth=2.4;
   ctx.beginPath();
   ctx.moveTo(p.trail[i-1].x,p.trail[i-1].y);
   ctx.lineTo(p.trail[i].x,p.trail[i].y);ctx.stroke();
  }
  ctx.restore();
 }
 drawFx(ctx,1);drawFx(ctx,2);
 /* Đạn bom parabol & Ulti Siêu Bom Ziggs của Boss 1-3 (vòng cảnh báo 2 tầng + quả bom bay rõ từ tay ném!) */
 if(G&&G.eProjectiles&&G.eProjectiles.length){
  for(const p of G.eProjectiles){
   if(p.dead||!p.bombVisual)continue;
   const prog=clamp((p.t||0)/Math.max(0.05,p.dur||0.8),0,1);
   const tr=p.bossAoeR||(p.ziggsUlti?165:86);
   ctx.save();
   /* Vòng cảnh báo mặt đất (Ziggs 2 tầng cho Ulti, gọn cho bom thường/rải bom) */
   ctx.fillStyle=p.ziggsUlti?"rgba(255,65,20,0.18)":"rgba(255,120,30,0.13)";
   ctx.strokeStyle=p.goldenBomb?"#ffd94d":p.ziggsUlti?"#ff5522":"#ff9a3d";
   ctx.lineWidth=p.ziggsUlti?3.5:2;
   ctx.beginPath();ctx.arc(p.tx,p.ty,tr,0,7);ctx.fill();ctx.stroke();
   if(p.ziggsUlti){
    ctx.strokeStyle="#fff099";ctx.lineWidth=2.4;
    ctx.beginPath();ctx.arc(p.tx,p.ty,tr*0.48,0,7);ctx.stroke();
   }
   ctx.fillStyle=p.goldenBomb?"rgba(255,215,64,0.28)":"rgba(255,125,35,0.28)";
   ctx.beginPath();ctx.arc(p.tx,p.ty,tr*prog,0,7);ctx.fill();
   /* Quả bom lửa/hoàng kim bay theo vòng cung parabol */
   const br=(p.bombR||12)*(p.ziggsUlti?(0.85+Math.sin(prog*Math.PI)*0.55):1);
   const grd=ctx.createRadialGradient(p.x,p.y,br*0.2,p.x,p.y,br*1.6);
   grd.addColorStop(0,"#fff7bd");
   grd.addColorStop(0.45,p.goldenBomb?"#ffb800":"#ff621a");
   grd.addColorStop(1,"rgba(255,50,0,0)");
   ctx.fillStyle=grd;ctx.beginPath();ctx.arc(p.x,p.y,br*1.6,0,7);ctx.fill();
   ctx.fillStyle=p.goldenBomb?"#d97706":"#1c1917";
   ctx.strokeStyle=p.goldenBomb?"#fef08a":"#ff9a3d";ctx.lineWidth=2.5;
   ctx.beginPath();ctx.arc(p.x,p.y,br*0.75,0,7);ctx.fill();ctx.stroke();
   ctx.fillStyle=p.goldenBomb?"#fffbeb":"#ff7b29";
   ctx.beginPath();ctx.arc(p.x,p.y,br*0.30,0,7);ctx.fill();
   ctx.restore();
  }
 }
 /* Hiệu ứng Canvas tùy biến có cú lực chậm cho Thiên Thủ & Thiên định Kiếm:
    - Thiên Thủ: ấn bàn tay khổng lồ giáng xuống + 2 vòng sóng chấn động + vết nứt tỏa tia
    - Thiên định Kiếm: 2 đường kiếm quang liền mạch xuyên suốt toàn bản đồ + sao lóe tại tâm */
 if(G.mouseVfx&&G.mouseVfx.length){
  ctx.save();
  for(const v of G.mouseVfx){
   const p=clamp(v.t/Math.max(0.01,v.dur),0,1);
   if(v.kind==="thienDinh"){
    const cx=v.x,cy=v.y,ah=Math.max(18,v.armHalf||44);
    /* Pha 1 (0..0.18): tụ lực mảnh -> Pha 2 (0.18..0.48): bùng kiếm quang dày -> Pha 3 (0.48..1): thu mảnh & tan dần */
    let widthMul,alpha;
    if(p<0.18){
     const k=p/0.18;
     widthMul=0.14+0.86*k*k;
     alpha=0.55+0.45*k;
    }else if(p<0.48){
     const k=(p-0.18)/0.30;
     widthMul=1.08-0.22*k;
     alpha=1;
    }else{
     const k=(p-0.48)/0.52;
     widthMul=Math.max(0.08,0.86*(1-k*0.85));
     alpha=Math.pow(1-k,1.35);
    }
    const drawCrossBeam=(wPx,color,aMul)=>{
     ctx.globalAlpha=clamp(alpha*aMul,0,1);
     ctx.fillStyle=color;
     ctx.fillRect(0,cy-wPx*0.5,W,wPx);
     ctx.fillRect(cx-wPx*0.5,0,wPx,H);
    };
    const baseW=ah*1.35*widthMul;
    /* 3 lớp ánh sáng liền mạch suốt toàn map: ngoài hổ phách -> giữa vàng chói -> lõi trắng vàng sắc lẹm */
    drawCrossBeam(baseW*1.55,"rgba(255,155,35,0.42)",1);
    drawCrossBeam(baseW*0.82,"rgba(255,222,92,0.85)",1);
    drawCrossBeam(Math.max(3,baseW*0.30),"#fffbe6",1);
    /* 2 viền sắc nét chạy dọc mép đường kiếm ở pha dư chấn */
    if(p>=0.18&&p<0.85){
     const edgeA=alpha*0.7;
     ctx.globalAlpha=edgeA;
     ctx.strokeStyle="#fff3b0";ctx.lineWidth=1.8;
     const off=baseW*0.42;
     ctx.beginPath();
     ctx.moveTo(0,cy-off);ctx.lineTo(W,cy-off);
     ctx.moveTo(0,cy+off);ctx.lineTo(W,cy+off);
     ctx.moveTo(cx-off,0);ctx.lineTo(cx-off,H);
     ctx.moveTo(cx+off,0);ctx.lineTo(cx+off,H);
     ctx.stroke();
    }
    /* Ngôi sao kiếm quang 4 cánh + vòng chấn động tại giao điểm (cx, cy) */
    const starR=v.r*(p<0.25?0.6+p*2.6:1.25-p*0.45);
    ctx.globalAlpha=clamp(alpha*0.95,0,1);
    ctx.fillStyle="#fffbe6";
    ctx.beginPath();
    for(let i=0;i<8;i++){
     const ang=i*Math.PI/4;
     const rad=(i%2===0)?starR:starR*0.18;
     const px=cx+Math.cos(ang)*rad,py=cy+Math.sin(ang)*rad;
     if(i===0)ctx.moveTo(px,py);else ctx.lineTo(px,py);
    }
    ctx.closePath();ctx.fill();
    /* Vòng tròn kiếm khí mở rộng từ tâm */
    const ringR=v.r*(0.35+0.95*Math.pow(p,0.55));
    ctx.globalAlpha=clamp((1-p)*0.85,0,1);
    ctx.strokeStyle="#ffe27a";ctx.lineWidth=Math.max(2,7*(1-p));
    ctx.beginPath();ctx.arc(cx,cy,ringR,0,Math.PI*2);ctx.stroke();
   }else if(v.kind==="thienThu"){
    const cx=v.x,cy=v.y,r=v.r||90;
    /* Pha rơi nặng (0..0.22): ấn chưởng giáng từ trên cao xuống mặt đất;
       Pha nện & dư chấn (0.22..1): sóng chấn động 2 lớp + vết nứt đất + ấn bàn tay rực sáng mờ dần */
    const impactK=clamp(p/0.22,0,1);
    const fade=p<0.22?1:Math.pow(1-(p-0.22)/0.78,1.25);
    const dropY=p<0.22?(1-impactK*impactK)*-135:0;
    const scaleK=p<0.22?(1.45-0.45*impactK*impactK):(1+0.08*Math.sin(Math.min(1,(p-0.22)/0.16)*Math.PI));
    if(p>=0.16){
     const wp=clamp((p-0.16)/0.84,0,1);
     /* 2 vòng sóng xung kích tỏa chậm có lực */
     ctx.globalAlpha=clamp((1-wp)*0.85,0,1);
     ctx.strokeStyle="#ffb52e";ctx.lineWidth=Math.max(2,10*(1-wp));
     ctx.beginPath();ctx.arc(cx,cy,r*(0.35+0.95*Math.pow(wp,0.5)),0,Math.PI*2);ctx.stroke();
     ctx.globalAlpha=clamp((1-wp)*0.55,0,1);
     ctx.strokeStyle="#fff3b0";ctx.lineWidth=Math.max(1.5,5*(1-wp));
     ctx.beginPath();ctx.arc(cx,cy,r*(0.2+0.78*Math.pow(wp,0.65)),0,Math.PI*2);ctx.stroke();
     /* Vết nứt đất tỏa tia giữ lại trong pha dư chấn */
     ctx.globalAlpha=clamp(fade*0.78,0,1);
     ctx.strokeStyle="#4a280a";ctx.lineWidth=3.2;
     ctx.beginPath();
     for(let i=0;i<8;i++){
      const a=i*Math.PI/4+0.2;
      const r1=r*0.24,r2=r*(0.62+((i%2)*0.24));
      ctx.moveTo(cx+Math.cos(a)*r1,cy+Math.sin(a)*r1);
      ctx.lineTo(cx+Math.cos(a+0.09)*r2*0.68,cy+Math.sin(a+0.09)*r2*0.68);
      ctx.lineTo(cx+Math.cos(a)*r2,cy+Math.sin(a)*r2);
     }
     ctx.stroke();
    }
    /* Ấn bàn tay thần liền khối mượt mà (không chồng nét cắt nhau gây rách hình) */
    ctx.save();
    ctx.translate(cx,cy+dropY);
    ctx.scale(scaleK,scaleK);
    const pr=Math.min(r*0.48,145);
    /* Hào quang tròn vàng kim phía sau */
    const halo=ctx.createRadialGradient(0,0,pr*0.1,0,0,pr*1.55);
    halo.addColorStop(0,"rgba(255,236,150,"+(fade*0.58).toFixed(3)+")");
    halo.addColorStop(0.55,"rgba(255,176,38,"+(fade*0.28).toFixed(3)+")");
    halo.addColorStop(1,"rgba(255,140,20,0)");
    ctx.fillStyle=halo;
    ctx.beginPath();ctx.arc(0,0,pr*1.55,0,Math.PI*2);ctx.fill();

    /* Vẽ 1 khối liền duy nhất: nền vàng rực + viền sáng ngoài, không vẽ viền cắt chéo giữa ngón và lòng bàn tay */
    ctx.globalAlpha=clamp(fade*0.90,0,1);
    const drawPalmShape=()=>{
     ctx.beginPath();
     ctx.ellipse(0,pr*0.24,pr*0.64,pr*0.54,0,0,Math.PI*2);
     const fingers=[
      [-0.66, 0.14,-0.58,0.52,0.16],
      [-0.36,-0.46,-0.16,0.68,0.15],
      [-0.06,-0.60, 0.00,0.78,0.16],
      [ 0.24,-0.52, 0.14,0.72,0.15],
      [ 0.50,-0.32, 0.30,0.58,0.14]
     ];
     for(const [fx0,fy0,rot,len,radW] of fingers){
      const ex=pr*fx0+Math.sin(rot)*pr*len*0.46;
      const ey=pr*fy0-Math.cos(rot)*pr*len*0.46;
      ctx.moveTo(ex+pr*radW,ey);
      ctx.ellipse(ex,ey,pr*radW,pr*len*0.48,rot,0,Math.PI*2);
     }
    };
    /* Lớp viền ngoài mượt bằng lineWidth lớn vẽ trước, sau đó phủ lõi vàng liền khối đè lên để xóa sạch đường cắt bên trong */
    ctx.strokeStyle="#fff4bf";ctx.lineWidth=7;ctx.lineJoin="round";
    drawPalmShape();ctx.stroke();
    const palmGrad=ctx.createLinearGradient(0,-pr*1.1,0,pr*0.8);
    palmGrad.addColorStop(0,"#fff6c2");
    palmGrad.addColorStop(0.55,"#ffbe3b");
    palmGrad.addColorStop(1,"#e07b12");
    ctx.fillStyle=palmGrad;
    drawPalmShape();ctx.fill();
    /* Pháp ấn tròn phát sáng giữa lòng bàn tay */
    ctx.strokeStyle="rgba(255,252,224,0.9)";ctx.lineWidth=2.5;
    ctx.beginPath();ctx.arc(0,pr*0.22,pr*0.24,0,Math.PI*2);ctx.stroke();
    ctx.restore();
   }
  }
  ctx.restore();
 }
 /* phủ màu chu kỳ một ngày: sáng sớm vàng dịu từ phía Đông
    (phải), trưa trong sáng, chiều tà ấm cam từ phía Tây (trái)
    rồi dịu tối rất nhẹ ở wave cuối, không tối khó nhìn */
 if(typeof sunState==="function"){
  /* lớp nắng đệm sẵn thành sprite nhỏ theo mốc thời gian trong
     ngày (0.1.19): trước đây gradient radial toàn màn hình tạo
     và tô lại mỗi khung. Sprite co giãn toàn màn cho cùng vệt
     nắng, đổi mốc mới vẽ lại sprite một lần. */
  const sun=sunState();
  const bucket=Math.round(sun.t/0.06);
  if(!sunOverlayCache||sunOverlayCache.bucket!==bucket){
   const c=(sunOverlayCache&&sunOverlayCache.canvas)||document.createElement("canvas");
   if(c.width!==192||c.height!==192){c.width=192;c.height=192;}
   const x=c.getContext("2d");
   x.clearRect(0,0,192,192);
   const sx=(sun.t<0.5?0.92:0.08)*192,sy=0.16*192;
   const glow=x.createRadialGradient(sx,sy,8,sx,sy,192*0.85);
   const warmA=0.05+sun.warm*0.10;
   glow.addColorStop(0,"rgba(255,"+Math.round(214-sun.warm*40)+
    ",150,"+warmA+")");
   glow.addColorStop(1,"rgba(255,200,130,0)");
   x.fillStyle=glow;x.fillRect(0,0,192,192);
   if(sun.dusk>0){
    x.fillStyle="rgba(70,50,90,"+(sun.dusk*0.10)+")";
    x.fillRect(0,0,192,192);
   }
   if(sun.elev>0.85){
    x.fillStyle="rgba(255,252,235,0.05)";x.fillRect(0,0,192,192);
   }
   sunOverlayCache={bucket:bucket,canvas:c};
  }
  ctx.save();ctx.imageSmoothingEnabled=true;
  ctx.drawImage(sunOverlayCache.canvas,0,0,W,H);
  ctx.restore();
 }
 /* chữ sát thương: gom thiết lập stroke + chỉ đổi font khi đổi cỡ */
 if(G&&G.slashFx&&G.slashFx.length){
  for(let si=0;si<G.slashFx.length;si++){
   const f=G.slashFx[si];
   const pr=clamp(f.t/Math.max(0.05,f.dur||0.3),0,1),fade=1-pr;
   ctx.save();ctx.lineCap="round";
   if(f.kind==="cross"){
    const grow=0.55+0.45*Math.min(1,pr*2.2);
    const cx=(f.x+f.x2)/2,cy=(f.y+f.y2)/2;
    const line=(x1,y1,x2,y2,w,col)=>{
     ctx.strokeStyle=col;ctx.lineWidth=w;ctx.beginPath();
     ctx.moveTo(cx+(x1-cx)*grow,cy+(y1-cy)*grow);
     ctx.lineTo(cx+(x2-cx)*grow,cy+(y2-cy)*grow);ctx.stroke();
    };
    ctx.globalAlpha=0.95*fade+0.05;
    line(f.x,f.y,f.x2,f.y2,17,"rgba(150,60,255,.55)");
    line(f.x3,f.y3,f.x4,f.y4,17,"rgba(150,60,255,.55)");
    line(f.x,f.y,f.x2,f.y2,8,"rgba(230,200,255,.95)");
    line(f.x3,f.y3,f.x4,f.y4,8,"rgba(230,200,255,.95)");
    line(f.x,f.y,f.x2,f.y2,3,"#ffffff");
    line(f.x3,f.y3,f.x4,f.y4,3,"#ffffff");
   }else if(f.kind==="ring"){
    ctx.globalAlpha=0.85*fade;
    ctx.strokeStyle=f.color||"#ffffff";ctx.lineWidth=6-3*pr;
    ctx.beginPath();
    ctx.ellipse(f.x,f.y,f.r*(0.35+0.65*pr),
     f.r*(0.35+0.65*pr)*0.62,0,0,7);ctx.stroke();
    ctx.strokeStyle="rgba(255,255,255,.8)";ctx.lineWidth=2.2;
    ctx.beginPath();
    ctx.ellipse(f.x,f.y,f.r*(0.30+0.65*pr),
     f.r*(0.30+0.65*pr)*0.62,0,0,7);ctx.stroke();
   }else if(f.kind==="spearThrust"){
    /* Phóng Thương Xuyên Thấu: hỗ trợ cả mũi thẳng (Lv1-9) lẫn Zíc-Zắc 4 khúc góc rộng (Lv10) */
    const lv=f.lv||1;
    const midCol=f.col||(lv>=10?"#fde047":lv>=5?"#6ee7b7":"#e2e8f0");
    if(Array.isArray(f.pts)&&f.pts.length>=2){
     const segCount=f.pts.length-1;
     const drawProg=Math.min(1,pr*2.8)*segCount;
     ctx.lineJoin="round";
     const tracePath=()=>{
      ctx.beginPath();ctx.moveTo(f.pts[0].x,f.pts[0].y);
      for(let k=0;k<segCount;k++){
       const u=clamp(drawProg-k,0,1);
       if(u<=0)break;
       ctx.lineTo(f.pts[k].x+(f.pts[k+1].x-f.pts[k].x)*u,
                  f.pts[k].y+(f.pts[k+1].y-f.pts[k].y)*u);
      }
     };
     ctx.globalAlpha=fade*0.48;ctx.strokeStyle=midCol;ctx.lineWidth=(lv>=10?12:10)*(0.5+0.5*fade);
     tracePath();ctx.stroke();
     ctx.globalAlpha=Math.min(1,fade*1.25);ctx.strokeStyle="#ffffff";ctx.lineWidth=2.8;
     tracePath();ctx.stroke();
     /* Chớp sáng tại các khớp gập Zíc-Zắc */
     for(let k=1;k<f.pts.length-1;k++){
      if(drawProg<k)break;
      ctx.globalAlpha=fade*0.92;ctx.fillStyle=midCol;
      ctx.beginPath();ctx.arc(f.pts[k].x,f.pts[k].y,5.5,0,Math.PI*2);ctx.fill();
      ctx.fillStyle="#ffffff";
      ctx.beginPath();ctx.arc(f.pts[k].x,f.pts[k].y,2.4,0,Math.PI*2);ctx.fill();
     }
     /* Mũi giáo hình thoi sắc nhọn ở đầu đường tiến */
     const ci=Math.min(segCount-1,Math.floor(Math.max(0,drawProg-0.0001)));
     const cf=clamp(drawProg-ci,0.05,1);
     const p0=f.pts[ci],p1=f.pts[ci+1];
     const tipX=p0.x+(p1.x-p0.x)*cf,tipY=p0.y+(p1.y-p0.y)*cf;
     const aTip=Math.atan2(p1.y-p0.y,p1.x-p0.x);
     const hLen=lv>=10?26:22,hW=lv>=10?9:7;
     ctx.globalAlpha=Math.min(1,fade*1.2);
     ctx.translate(tipX,tipY);ctx.rotate(aTip);
     ctx.fillStyle="#ffffff";ctx.strokeStyle=midCol;ctx.lineWidth=2;
     ctx.beginPath();
     ctx.moveTo(10,0);ctx.lineTo(-hLen*0.5,-hW);ctx.lineTo(-hLen,0);ctx.lineTo(-hLen*0.5,hW);
     ctx.closePath();ctx.fill();ctx.stroke();
    }
   }
   ctx.restore();
  }
 }
 if(typeof drawDesertOverlays==="function")drawDesertOverlays(ctx,tsec);
 if(typeof drawAlliedUnits==="function")drawAlliedUnits(ctx,tsec);
 if(typeof drawResonanceFx==="function")drawResonanceFx(ctx,tsec);
 if(typeof drawFrostOverlays==="function")drawFrostOverlays(ctx,tsec);
 if(typeof drawThanThongOverlays==="function")drawThanThongOverlays(ctx,tsec);
 ctx.textAlign="center";ctx.lineWidth=4;ctx.strokeStyle="rgba(0,0,0,.55)";
 let lastTextSize=-1;
 for(const t of G.texts){
  ctx.globalAlpha=1-t.t/1.15;
  if(t.size!==lastTextSize){
   ctx.font="800 "+t.size+"px 'Vollkorn','Philosopher',serif";
   lastTextSize=t.size;
  }
  ctx.strokeText(t.txt,t.x,t.y);ctx.fillStyle=t.color;ctx.fillText(t.txt,t.x,t.y);
 }
 ctx.globalAlpha=1;
 drawFx(ctx,3);
 /* con trỏ: MỘT vòng tròn phạm vi duy nhất.
    Cooldown = hình tròn mờ ĐẦY DẦN TỪ TÂM RA VIỀN: chấm nhỏ ở tâm to dần,
    chạm viền vòng phạm vi là đầy. Không vòng cung xoay, không vành khuyên.
    Cooldown tự chạy kể cả khi không có quái; đầy mà chưa có quái thì
    đĩa mờ đứng đầy chờ, có quái trong vòng mới ra chiêu. */
 const placingTrapCursor=G.state==="placing"&&G.placing&&G.placing.trap;
 if(placingTrapCursor){
  ctx.fillStyle="#ffffff";ctx.strokeStyle="rgba(43,26,0,.9)";ctx.lineWidth=2;
  ctx.beginPath();ctx.arc(mouse.x,mouse.y,4.5,0,7);ctx.fill();ctx.stroke();
 }
 if(!placingTrapCursor&&(G.state==="playing"||G.state==="placing"||G.state==="pick"||G.state==="levelup")){
  const frac=1-clamp(G.mouseCd/G.mouseRate,0,1),ready=frac>=1;
  /* đĩa mờ đầy từ tâm ra: bán kính = frac x bán kính phạm vi */
  ctx.fillStyle=ready?"rgba(255,205,40,.40)":"rgba(255,205,40,.32)";
  ctx.beginPath();
  ctx.arc(mouse.x,mouse.y,Math.max(2,G.mouseRadius*frac),0,7);
  ctx.fill();
  /* viền vòng phạm vi */
  ctx.strokeStyle=ready?"rgba(255,230,120,.98)":"rgba(255,230,120,.6)";
  ctx.lineWidth=ready?3:2.5;
  ctx.beginPath();ctx.arc(mouse.x,mouse.y,G.mouseRadius,0,7);ctx.stroke();
  if(G.state==="placing"){
   /* Chấm tâm đúng vị trí con trỏ hệ thống, để không mất dấu chuột
      khi đang chọn slot xây. */
   ctx.fillStyle="#ffffff";ctx.strokeStyle="rgba(43,26,0,.9)";ctx.lineWidth=2;
   ctx.beginPath();ctx.arc(mouse.x,mouse.y,4.5,0,7);ctx.fill();ctx.stroke();
  }
 }
 ctx.restore();
}

