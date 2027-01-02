/* ============================================================
   15-hud-card-ui.js: HUD, thanh skill, nút chọn phần thưởng, màn hình chọn thẻ nhiều dòng
   Game Tháp Nâng Cấp · module classic script, nạp theo thứ tự số
   ============================================================ */
"use strict";
/* ---------------- HUD / THANH SKILL ---------------- */
const skillEls={};
function buildSkillBar(){
 const bar=$("skillbar");bar.innerHTML="";
 /* thanh Thần Thông: đủ 5 ô kèm tên, ô tạm khóa hiện khóa */
 bar.classList.toggle("hidden",!SKILLS_1_5_ENABLED);
 if(!SKILLS_1_5_ENABLED)return;
 SKILLS.forEach(s=>{
  const b=document.createElement("button");
  const tempLocked=typeof thanThongTempLocked==="function"&&thanThongTempLocked(s.id);
  b.className="skill";
  b.title=tr("SKILL_TOOLTIP",{name:s.name,
   desc:tempLocked?tr("SKILL_TOOLTIP_LOCKED"):s.desc+" ",
   key:s.key});
  b.innerHTML='<span class="key">'+s.key+'</span><img alt="" src="'+assetURL("assets/icons/skill-"+s.id+".svg")+'">'+
   '<span class="nm">'+s.name+'</span>'+
   '<span class="cd"></span><span class="cdt"></span>';
  b.addEventListener("pointerdown",e=>{
   e.preventDefault();e.stopPropagation();audioInit();castSkill(s.id)});
  bar.appendChild(b);
  skillEls[s.id]={btn:b,cd:b.querySelector(".cd"),cdt:b.querySelector(".cdt")};
 });
 refreshSkillIcons();
}
function refreshSkillIcons(){} /* icon skill tu ve cho Thap Thap Thap, gan san trong buildSkillBar */
function updateSkillBar(){
 if(!G)return;
 SKILLS.forEach(s=>{
  const el=skillEls[s.id];if(!el)return;
  const remain=Math.max(0,G.skillCd[s.id]||0),total=ultCooldown();
  el.cd.style.height=(total?remain/total*100:0)+"%";
  const locked=!G.skillUnlocks[s.id];
  if(locked)el.cdt.innerHTML='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><g stroke="#33241a" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"><rect x="16" y="30" width="32" height="26" rx="5" fill="#f5b921" /><path d="M23 30 L23 22 A9 9 0 0 1 41 22 L41 30" fill="none" stroke="#93a3b5" stroke-width="6"/><circle cx="32" cy="41" r="4" fill="#33241a" stroke="none"/><rect x="30.4" y="41" width="3.2" height="8" rx="1.6" fill="#33241a" stroke="none"/></g></svg>';else el.cdt.textContent=remain>0.05?Math.ceil(remain):"";
  el.cdt.style.fontSize="";
  el.btn.style.opacity=locked?"0.45":"";
  el.btn.classList.toggle("ready",!locked&&remain<=0);
 });
}
/* 0.2.60: HUD DOM gộp cập nhật 12 lần/giây khi đang
   đánh, thay cho ghi chữ/chiều rộng thanh mỗi khung
   (mỗi bước mô phỏng). Thanh máu/EXP có transition
   CSS nên vẫn trượt êm. Ngoài lúc đánh (chọn thẻ, tạm
   dừng, tổng kết) cập nhật ngay như cũ. */
let lastHudAt=0;
function updateHud(force){
 if(!force&&G&&G.state==="playing"&&screen==="game"){
  const nowHud=performance.now();
  if(nowHud-lastHudAt<80)return;
  lastHudAt=nowHud;
 }
 updateRewardBtn();
 if(!G)return;
 $("hpfill").style.width=clamp(G.hp/G.maxHp*100,0,100)+"%";
 $("hptext").textContent=Math.ceil(G.hp)+"/"+G.maxHp+(G.shield>0?" +"+Math.ceil(G.shield):"");
 $("lvtext").textContent=G.level;
 $("xpfill").style.width=clamp(G.xp/G.xpNext*100,0,100)+"%";
 $("wavetext").textContent=(G.worldStageId||G.stage)+" · "+G.wave;
 $("timetext").textContent=fmtT(G.time);
 $("goldtext").textContent=fmtBig(G.goldRun||0);
 $("killtext").textContent=fmtN(G.kills);
 /* HUD: Tướng hiện dạng hiện_có/tối_đa (vd 0/4), Tháp giữ 1 số gọn */
 $("miniontext").textContent=Object.keys(G.minions).length+"/"+(G.minionCap||4);
 if($("towertext"))$("towertext").textContent=
  Object.keys(G.towers).length;
 /* tooltip cụm số gọn: hover/chạm mới đọc, ghi số đầy đủ */
 $("tipTime").textContent=tr("HUD_TIME_VALUE",{t:fmtT(G.time)});
 $("tipGold").textContent=tr("HUD_GOLD_VALUE",
  {n:fmtN(G.goldRun||0)});
 $("tipKill").textContent=tr("HUD_KILLS_VALUE",{n:fmtN(G.kills)});
 $("tipMinion").textContent=tr("HUD_MINIONS_VALUE",
  {n:Object.keys(G.minions).length});
 if($("tipTower"))$("tipTower").textContent=tr("HUD_TOWERS_VALUE",
  {n:Object.keys(G.towers).length});
 /* chỉ số May Mắn hiện ngay trên HUD: cấp Rương May Mắn
    0–10, tooltip ghi tỉ lệ rương Tím/Vàng hiện tại */
 const luck=chestLuckLevel();
 if($("lucktext"))$("lucktext").textContent=luck;
 /* May Mắn không lộ tỉ lệ hay tổng cấp: chỉ ghi cấp hiện tại */
 if($("tipLuck"))$("tipLuck").textContent=tr("HUD_LUCK_VALUE",
  {n:luck});
 if(G.boss&&!G.boss.dead){
  /* hai thanh riêng: giáp thép xanh trên, máu tím dưới */
  $("bossarmorfill").style.width=clamp(
   (G.boss.armor||0)/Math.max(1,G.boss.maxArmor||1)*100,0,100)+"%";
  $("bossfill").style.width=clamp(G.boss.hp/G.boss.maxHp*100,0,100)+"%";
  const bName=(G.boss.def&&(G.boss.def.titleName||G.boss.def.name))||"Boss";
  const bPhases=(G.boss.def&&G.boss.def.phases)||4;
  $("bossname").textContent=bName+" · Máu x"+bPhases;
  const bw=$("bosswrap");if(bw)bw.classList.toggle("p5",bPhases>=5);
  /* giáp/máu chỉ còn số, không chữ giải thích */
  $("bosslayers").textContent=fmtN(Math.ceil(G.boss.armor||0))+
   "/"+fmtN(G.boss.maxArmor||0)+" · "+fmtN(Math.ceil(G.boss.hp))+
   "/"+fmtN(G.boss.maxHp);
 }
 updateSkillBar();
 if(typeof renderDpsPanel==="function")renderDpsPanel(false);
}
/* Cụm số gọn: PC rê chuột hiện tooltip (CSS), điện thoại chạm
   vào mục để mở/đóng tooltip của mục đó; chạm không xuyên
   xuống bản đồ nên không kích chiêu chuột. */
document.querySelectorAll(".statseg").forEach(seg=>{
 seg.addEventListener("pointerdown",e=>e.stopPropagation());
 seg.addEventListener("click",e=>{
  e.stopPropagation();
  const open=seg.classList.contains("tip-open");
  document.querySelectorAll(".statseg.tip-open")
   .forEach(s=>s.classList.remove("tip-open"));
  if(!open)seg.classList.add("tip-open");
 });
});

/* ---------------- THẺ HIỆU ỨNG VĨNH VIỄN (0.2.17, Ngài chốt) ----
   Kiểu roguelite (Vampire Survivors / Hades): thẻ sức mạnh có
   hiệu ứng kéo dài cả trận hiện icon nhỏ mờ xếp hàng góc trên
   trái; chọn lại cùng thẻ thì cộng dồn, số nhỏ ở góc icon là
   tổng số cấp đã cộng. PC rê chuột xem thông số tổng; điện
   thoại tạm dừng rồi chạm icon xem thông số. Thẻ hồi/sửa một
   lần không hiện. Không ghi giới hạn lần chọn hay số nội bộ. */
const PERM_CARD_KEYS=new Set(["mouseDmg","mouseRadius","mouseSpeed",
 "crit","skillDmg","towerHp","regen","shield","xpGain","goldGain",
 "chain","burn","freeze","towerDmg","castleBow","minionDmg",
 "nova","magnet","subTowerHp","minionHpCard","respawn","trap",
 "aegis","elementStorm"]);
function permCardTotalText(def,stacks){
 const cm=G.cardMul||{};
 switch(def.key){
  case "mouseDmg":return "+"+fmtDecimal(20*(cm.mouseDmgPicks||0))+"% sát thương chuột";
  case "mouseRadius":return "+"+fmtN(cm.mouseRadius||0)+" phạm vi vòng chuột";
  case "mouseSpeed":return "+"+fmtDecimal(15*(cm.mouseSpeedPicks||0))+"% tốc độ đánh chuột";
  case "crit":return "+"+fmtN(cm.crit||0)+"% tỉ lệ chí mạng";
  case "skillDmg":return "+"+fmtDecimal(25*(cm.skillDmgPicks||0))+"% sát thương Thần Thông";
  case "towerHp":return "+"+fmtDecimal(cm.castleHpPercent||0)+"% máu Lâu Đài và tháp";
  case "regen":return "+"+fmtN(cm.regen||0)+" máu/giây cho Lâu Đài";
  case "shield":return "Khiên "+fmtDecimal(G.towerShieldPercent||0)+"% máu tối đa";
  case "xpGain":return "EXP nhận được "+fmtBaseTotal(G.xpPercent);
  case "goldGain":return "Vàng quái rơi "+fmtBaseTotal(G.goldPercent);
  case "chain":return fmtDecimal(G.chainChancePercent||0)+"% sét lan từ chuột";
  case "burn":return "Chuột đốt cháy quái, cấp "+fmtDecimal(G.burn||0);
  case "freeze":return fmtDecimal(G.freezeChancePercent||0)+"% đóng băng quái";
  case "towerDmg":return "Sát thương tháp phụ "+fmtBaseTotal(G.towerDmgPercent);
  case "castleBow":return "Cung Lâu Đài Lv"+fmtDecimal(G.castleBowLevel||1);
  case "minionDmg":return "Sát thương Tướng "+fmtBaseTotal(G.minionDmgPercent);
  case "nova":return "Sóng xung kích cấp "+fmtDecimal(G.nova||0);
  case "magnet":return "Nam châm Lv"+fmtDecimal(magnetLevel())+
   (magnetLevel()>0?", bay về "+fmtSecondsVN(magnetFlySeconds(magnetLevel()))+" giây":"");
  case "subTowerHp":return "Máu tháp phụ "+fmtBaseTotal(G.towerHpPercent);
  case "minionHpCard":return "Máu Tướng "+fmtBaseTotal(G.minionHpPercent);
  case "respawn":return "Tướng hồi sinh sau "+fmtN(minionRespawnTime())+" giây";
  case "trap":{
   const placed=placedTrapSectors(def.val);
   return placed.length?placed.length+" đoạn, "+
    placed.map(x=>"Lv"+x.level).join(", "):"Chưa đặt";}
  case "aegis":return "+"+fmtN(150*stacks)+" khiên tối đa Lâu Đài";
  case "elementStorm":return "Sóng xung kích, sét lan, đốt và đóng băng từ chuột";
 }
 return def.desc||"";
}
let permBarSig="";
function hidePermTip(){const el=$("permTip");if(el)el.classList.add("hidden");
 document.querySelectorAll("#permBar .perm.on")
  .forEach(b=>b.classList.remove("on"))}
function showPermTip(def,stacks,anchor){
 const el=$("permTip");if(!el||!G)return;
 el.innerHTML="";
 const name=document.createElement("div");name.className="ptname";
 name.textContent=def.name.replace(/\s*\+[\d.]+%$/,"");el.appendChild(name);
 const total=document.createElement("div");total.className="pttotal";
 total.textContent=permCardTotalText(def,stacks);el.appendChild(total);
 const desc=document.createElement("div");desc.className="ptdesc";
 desc.textContent=def.desc||"";el.appendChild(desc);
 el.classList.remove("hidden");
 const r=anchor.getBoundingClientRect();
 let left=Math.max(8,Math.min(r.left,innerWidth-el.offsetWidth-8));
 let top=r.bottom+8;
 if(top+el.offsetHeight>innerHeight-8)top=r.top-el.offsetHeight-8;
 el.style.left=left+"px";el.style.top=Math.max(8,top)+"px";
}
function renderPermBar(){
 const bar=$("permBar");if(!bar)return;
 if(!G||G.over||screen!=="game"){bar.classList.add("hidden");
  bar.innerHTML="";permBarSig="";hidePermTip();return}
 const entries=Object.entries(G.permCards||{})
  .map(([id,v])=>({def:POWER_CARDS.find(c=>c.id===id),stacks:v.stacks||0}))
  .filter(e=>e.def&&e.stacks>0);
 const sig=entries.map(e=>e.def.id+":"+e.stacks).join("|")+
  (G.pausedFlag?"|p":"");
 bar.classList.toggle("hidden",!entries.length);
 if(sig===permBarSig)return;
 permBarSig=sig;bar.innerHTML="";hidePermTip();
 entries.forEach(({def,stacks})=>{
  const b=document.createElement("button");b.type="button";
  b.className="perm";b.setAttribute("aria-label",def.name);
  const img=document.createElement("img");img.alt="";
  img.src=assetURL("assets/icons/"+(def.iconId||def.id)+".svg");b.appendChild(img);
  if(stacks>1){const c=document.createElement("span");
   c.className="cnt";c.textContent=fmtDecimal(stacks);b.appendChild(c)}
  b.addEventListener("pointerenter",e=>{
   if(e.pointerType==="mouse")showPermTip(def,stacks,b)});
  b.addEventListener("pointerleave",e=>{
   if(e.pointerType==="mouse")hidePermTip()});
  b.addEventListener("focus",()=>showPermTip(def,stacks,b));
  b.addEventListener("blur",hidePermTip);
  b.addEventListener("click",e=>{
   e.stopPropagation();
   /* điện thoại: chỉ khi tạm dừng mới chạm xem, tránh chặn
      ngắm quái lúc đang đánh; PC bấm cũng xem được */
   if(e.detail&&!G.pausedFlag&&
    matchMedia("(hover: none)").matches)return;
   const was=b.classList.contains("on");hidePermTip();
   if(!was){b.classList.add("on");showPermTip(def,stacks,b)}});
  bar.appendChild(b);
 });
}
/* Bảng thông số cơ bản cạnh thẻ khi chọn phần thưởng (0.2.17) */
function renderBaseStats(){
 const box=$("baseStats");if(!box||!G)return;
 const rows=[
  ["Máu Lâu Đài",fmtN(Math.ceil(G.hp))+" / "+fmtN(G.maxHp)],
  ["Khiên",castleShieldMax()>0?fmtN(Math.ceil(G.shield))+" / "+fmtN(castleShieldMax()):"-"],
  ["Cấp",fmtN(G.level)+" · Wave "+fmtN(G.wave)],
  ["Chuột",fmtN(G.mouseDmgExact||G.mouseDmg)+" sát thương"],
  ["Tốc độ chuột",(G.mouseHitsPerSec||1.25).toFixed(2)+"/s"],
  ["Vòng chuột",fmtN(G.mouseRadius)],
  ["Chí mạng",fmtDecimal(G.critChancePercent)+"% · "+fmtN(G.critPercent)+"%"],
  ["Tháp phụ",fmtBaseTotal(G.towerDmgPercent)+" sát thương"],
  ["Tướng",fmtBaseTotal(G.minionDmgPercent)+" sát thương"],
  ["EXP",fmtBaseTotal(G.xpPercent)],
  ["Vàng rơi",fmtBaseTotal(G.goldPercent)],
  ["Vàng trong trận",fmtN(G.goldRun||0)],
 ];
 box.innerHTML="<h4>Thông số</h4>";
 const grid=document.createElement("div");grid.className="bsgrid";
 rows.forEach(r=>{
  const row=document.createElement("div");row.className="bsrow";
  const a=document.createElement("span");a.textContent=r[0];
  const b=document.createElement("b");b.textContent=r[1];
  row.appendChild(a);row.appendChild(b);grid.appendChild(row);
 });
 box.appendChild(grid);
}
/* ---------------- CHỌN THẺ ---------------- */
/* mỗi chỉ số một dòng riêng: [nhãn, giá trị] */
/* tốc đánh hiển thị đòn/giây (0.1.87, Ngài chốt), không còn
   chữ Rất nhanh/Nhanh/Vừa/Chậm hay giây/đòn */
function rateLabel(rate,mul){
 return ((mul||1)/rate).toFixed(2)+"/s";
}
function speedLabel(v){return Number(v).toFixed(2)+"/s"}
function cardStatLines(card){
 const d=card.def,lv=card.level||0,rawGain=Math.max(1,card.gain||1);
 const gain=card.kind==="power"&&d.key!=="trap"
  ?rawGain*(d.powerScale||1):rawGain;
 if(card.kind==="tower"){
  const curLv=Math.max(1,lv);
  const nextLv=Math.min(TOWER_MAX_LEVEL,lv+gain);
  const nextArmor=subTowerMaxArmor(d,nextLv);
  const lines=[[trSource("Cấp"),lv?lv+" → "+nextLv:tr("CARD_NEW_LEVEL",{n:nextLv})],
   [trSource("Máu"),(lv?fmtN(subTowerMaxHp(d,curLv))+" → ":"")+
    fmtN(subTowerMaxHp(d,nextLv))]];
  if(nextArmor>0)
   lines.push([trSource("Giáp"),(lv?fmtN(subTowerMaxArmor(d,curLv))+" → ":"")+
    fmtN(nextArmor)]);
  lines.push([trSource("Sát thương"),d.dmg
    ?(lv?fmtN(towerDamageFor(d,curLv))+" → ":"")+
      tr("CARD_PER_HIT",{n:fmtN(towerDamageFor(d,nextLv))}):trSource("Hỗ trợ"),
    d.dmg?(d.dmgType==="physical"?"dmg-phys":d.dmgType==="mixed"?"dmg-mixed":"dmg-magic"):""]);
  lines.push([trSource("Tốc độ"),rateLabel(d.rate,
     typeof towerRateMulFor==="function"?towerRateMulFor(d):1)]);
  lines.push([trSource("Tầm đánh"),(lv?fmtN(towerRangeFor(d,curLv))+" → ":"")+
    fmtN(towerRangeFor(d,nextLv))]);
  if(d.behavior==="beam"&&typeof lightBeamTargets==="function"){
   lines.push([trSource("Mục tiêu"),(lv?fmtN(lightBeamTargets(curLv))+" → ":"")+
    fmtN(lightBeamTargets(nextLv))]);
  }
  return lines;
 }
 if(card.kind==="restore"||card.kind==="restoreAll"){
  const list=card.kind==="restoreAll"?(card.brokenList||[]):[card.broken];
  const rebuildLv=b=>typeof restoreRebuildLevel==="function"
   ?restoreRebuildLevel(b):b.level;
  const lines=[];
  list.forEach(b=>{
   const rl=rebuildLv(b);
   const arm=subTowerMaxArmor(b.def,rl);
   lines.push([b.def.name,"Lv"+rl]);
   lines.push([trSource("Máu"),fmtN(subTowerMaxHp(b.def,rl))]);
   if(arm>0)lines.push([trSource("Giáp"),fmtN(arm)]);
   lines.push([trSource("Sát thương"),b.def.dmg
    ?tr("CARD_PER_HIT",{n:fmtN(towerDamageFor(b.def,rl))})
    :trSource("Hỗ trợ"),
    b.def.dmg?(b.def.dmgType==="physical"?"dmg-phys":b.def.dmgType==="mixed"?"dmg-mixed":"dmg-magic"):""]);
   lines.push([trSource("Tốc độ"),rateLabel(b.def.rate,
    typeof towerRateMulFor==="function"?towerRateMulFor(b.def):1)]);
   lines.push([trSource("Tầm đánh"),fmtN(towerRangeFor(b.def,rl))]);
  });
  return lines;
 }
 if(card.kind==="minion"){
  const curLv=Math.max(1,lv);
  const nextLv=Math.min(minionMaxLevel(),lv+gain);
  const lines=[[trSource("Cấp"),lv?lv+" → "+nextLv:tr("CARD_NEW_LEVEL",{n:nextLv})],
   [trSource("Máu"),(lv?fmtN(minionMaxHp(d,curLv))+" → ":"")+
    fmtN(minionMaxHp(d,nextLv))],
   [trSource("Giáp"),(lv?fmtN(minionMaxArmor(d,curLv))+" → ":"")+
    fmtN(minionMaxArmor(d,nextLv))],
   [trSource("Sát thương"),d.dmg
    ?(lv?fmtN(minionDamageFor(d,curLv))+" → ":"")+
      tr("CARD_PER_HIT",{n:fmtN(minionDamageFor(d,nextLv))})
      :trSource("Hồi máu"),
    d.dmg?(d.dmgType==="physical"?"dmg-phys":d.dmgType==="mixed"?"dmg-mixed":"dmg-magic"):""],
   [trSource("Tốc độ"),rateLabel(d.rate)],
   [trSource("Tầm đánh"),(lv?fmtN(minionRangeFor(d,curLv))+" → ":"")+
    fmtN(minionRangeFor(d,nextLv))]];
  return lines;
 }
 const lines=[];
 const pctLine=(label,curPercent,p)=>{
  lines.push([label,fmtBaseTotal(curPercent)+" → "+
   fmtBaseTotal(Number(curPercent)+p)]);
 };
 switch(d.key){
  case "mouseDmg": {
   const nextRc=Object.assign({},G.cardMul,
    {mouseDmgPicks:(G.cardMul.mouseDmgPicks||0)+gain});
   const nextDmg=statValueAt(statDef("dmg"),statLv("dmg"),
    {rc:nextRc,inRun:true,subTowerHpPicks:G.subTowerHpPicks||0});
   lines.push([trSource("Sát thương chuột"),
    fmtN(G.mouseDmgExact)+" → "+
    tr("CARD_PER_HIT",{n:fmtN(nextDmg)}),"dmg-magic"]);break}
  case "mouseRadius":
   lines.push([trSource("Phạm vi vòng chuột"),fmtN(G.mouseRadius)+" → "+
    fmtN(G.mouseRadius+16*gain)]);break;
  case "mouseSpeed":{
   lines.push([trSource("Tốc độ"),
    (G.mouseHitsPerSec||1.25).toFixed(2)+" → "+
    speedLabel(Math.min(5,
     (G.mouseHitsPerSec||1.25)*(100+15*gain)/100))]);break}
  case "crit":
   lines.push([trSource("Tỉ lệ chí mạng"),fmtDecimal(G.critChancePercent)+"% → "+
    fmtDecimal(Math.min(85,G.critChancePercent+
     Math.min(6*gain,Math.max(0,36-(G.cardMul.crit||0)))))+"%"]);break;
  case "skillDmg": {
   pctLine(trSource("Sát thương Thần Thông"),G.skillDmgPercent,25*gain);
   break}
  case "towerHp": {
   const nextRc=Object.assign({},G.cardMul,
    {castleHpPercent:(G.cardMul.castleHpPercent||0)+15*gain});
   const nextCastleHp=statValueAt(statDef("castleHp"),statLv("castleHp"),
    {rc:nextRc,inRun:true,subTowerHpPicks:G.subTowerHpPicks||0});
   lines.push([trSource("Máu lâu đài"),fmtN(G.maxHp)+" → "+fmtN(nextCastleHp)]);
   lines.push([trSource("Máu tháp phụ"),fmtBaseTotal(G.towerHpPercent)+" → "+
    fmtBaseTotal(G.towerHpPercent+15*gain)]);
   lines.push([trSource("Hồi máu ngay"),
    "+"+fmtN(percentOfInt(nextCastleHp,15*gain))]);break}
  case "regen":
   lines.push([trSource("Hồi máu lâu đài"),fmtN(G.regen)+" → "+
    tr("CARD_PER_SEC_SHORT",{n:fmtN(G.regen+4*gain)})]);break;
  case "shield": {
   const castleAmt=percentOfInt(G.maxHp,20*gain);
   lines.push([trSource("Khiên lâu đài"),fmtN(castleShieldMax())+" → "+
    fmtN(castleShieldMax()+castleAmt)]);
   lines.push([trSource("Khiên mỗi tháp"),
    fmtDecimal(G.towerShieldPercent||0)+"% → "+
    fmtDecimal((G.towerShieldPercent||0)+20*gain)+"%"]);break}
  case "xpGain": {
   const nextRc=Object.assign({},G.cardMul,
    {xpPicks:(G.cardMul.xpPicks||0)+gain});
   const nextXp=statValueAt(statDef("xp"),statLv("xp"),
    {rc:nextRc,inRun:true,subTowerHpPicks:G.subTowerHpPicks||0});
   lines.push([trSource("EXP nhận được"),fmtBaseTotal(G.xpPercent)+" → "+
    fmtBaseTotal(nextXp)]);
   break}
  case "goldGain":
   pctLine(trSource("Vàng quái rơi"),G.goldPercent,25*gain);
   lines.push([trSource("Nhận ngay"),
    tr("CARD_GOLD_GAIN",{n:fmtN(40*gain)})]);break;
  case "chain":
   lines.push([trSource("Sét lan từ chuột"),
    fmtDecimal(G.chainChancePercent||0)+"% → "+
    tr("CARD_CHANCE",{n:fmtDecimal(Math.min(90,
     (G.chainChancePercent||0)+25*gain))})]);break;
  case "burn":
   lines.push([trSource("Đốt cháy quái"),tr("CARD_SECONDS",{n:3})]);
   lines.push([trSource("Sát thương đốt"),
    fmtDecimal(35*Math.min(1,(G.burn||0)+gain))+"%"]);
   break;
  case "freeze":
   lines.push([trSource("Đóng băng quái"),
    fmtDecimal(G.freezeChancePercent||0)+"% → "+
    tr("CARD_CHANCE",{n:fmtDecimal(Math.min(60,
     (G.freezeChancePercent||0)+15*gain))})]);break;
  case "towerDmg": {
   pctLine(trSource("Sát thương tháp phụ"),G.towerDmgPercent,20*gain);
   break}
  case "castleBow": {
   const cur=castleBowStats(G.castleBowLevel||1);
   const nxt=castleBowStats((G.castleBowLevel||1)+gain);
   lines.push([trSource("Sát thương cung"),fmtN(cur.dmg)+" → "+
    tr("CARD_PER_ARROW",{n:fmtN(nxt.dmg)}),"dmg-phys"]);
   lines.push([trSource("Tốc độ"),
    cur.hitsPerSec.toFixed(2)+" → "+speedLabel(nxt.hitsPerSec)]);
   lines.push([trSource("Tầm đánh"),fmtN(cur.range)+" → "+fmtN(nxt.range)]);
   break}
  case "minionDmg": {
   pctLine(trSource("Sát thương tướng"),G.minionDmgPercent,20*gain);
   const nextRc=Object.assign({},G.cardMul,
    {minionHpBonusPicks:(G.cardMul.minionHpBonusPicks||0)+gain});
   const nextHp=statValueAt(statDef("minionHp"),statLv("minionHp"),
    {rc:nextRc,inRun:true,subTowerHpPicks:G.subTowerHpPicks||0});
   lines.push([trSource("Máu của tướng"),fmtBaseTotal(G.minionHpPercent)+" → "+
    fmtBaseTotal(nextHp)]);
   break}
  case "healNow":
   lines.push([trSource("Hồi máu lâu đài"),"+"+fmtN(percentOfInt(G.maxHp,Math.min(100,80*gain)))]);
   lines.push([trSource("Hồi máu cho Tướng"),"+"+fmtDecimal(Math.min(100,100*gain))+"%"]);break;
  case "trap": {
   const seg=trapTypeDef(d.val);
   const placed=placedTrapSectors(d.val);
   const low=placed.length?Math.min(...placed.map(p=>p.level)):0;
   const nextTrapLv=Math.min(5,low+gain);
   const dmgAt=l=>trapDmg(seg,l);
   if(placed.length){
    lines.push([trSource("Cấp"),"Lv"+low+" → Lv"+nextTrapLv]);
    lines.push([trSource("Sát thương"),fmtN(dmgAt(low))+" → "+
     tr("CARD_PER_HALF_SEC",{n:fmtN(dmgAt(nextTrapLv))}),"dmg-magic"]);
   }else{
    lines.push([trSource("Sát thương"),
     tr("CARD_PER_HALF_SEC",{n:fmtN(dmgAt(nextTrapLv))}),"dmg-magic"]);
   }
   const dotLabel=d.val==="ice"?"Rút máu băng":d.val==="poison"?"Độc rút máu"
    :d.val==="lightning"?"Đốt điện":"Đốt máu";
   lines.push([trSource(dotLabel),
    tr("CARD_PER_SEC_SHORT",{n:fmtN(trapDotFlat(seg,nextTrapLv))})]);
   lines.push([trSource("Đốt % máu"),
    (trapDotPct(seg,nextTrapLv)*100).toFixed(1)+"%/s"]);
   lines.push([trSource("Thời gian ảnh hưởng"),
    tr("CARD_SECONDS",{n:trapEffectDuration(nextTrapLv)})]);
   if(d.val==="ice"){
    const slowPct=Math.min(28,20+2*(nextTrapLv-1));
    lines.push([trSource("Làm chậm"),slowPct+"% (1s)"]);
   }else if(d.val==="poison"){
    lines.push([trSource("Đốt giáp"),"-"+fmtN(Math.round(4*trapMul(nextTrapLv)))+"/lần"]);
   }else if(d.val==="lightning"){
    lines.push([trSource("Giật lan"),trSource("2 quái gần (60%)")]);
   }else if(d.val==="light"){
    lines.push([trSource("Xóa buff"),
     tr("CARD_BURST_DAMAGE",{n:fmtN(Math.round(42*trapMul(nextTrapLv)))})]);
   }
   break}
  case "nova":
   lines.push([trSource("Sóng xung kích"),tr("CARD_EVERY_8_SEC")]);
   lines.push([trSource("Sát thương"),
    tr("CARD_PER_CAST",{n:fmtN(26*(G.nova+gain))}),"dmg-phys"]);
   break;
  case "magnet": {
   const curProgress=Math.min(5,magnetTreeLevel()+(G.cardMul.magnetXpPicks||0));
   const nextProgress=Math.min(5,curProgress+gain);
   const secText=lv=>magnetFlySeconds(lv)>0
    ?tr("CARD_SECONDS",{n:fmtSecondsVN(magnetFlySeconds(lv))})
    :tr("TREE_NOT_PULLING");
   lines.push([trSource("Thời gian bay về"),
    secText(curProgress)+" → "+secText(nextProgress)]);
   pctLine(trSource("EXP nhận được"),G.xpPercent,8*gain);
   break}
  case "subTowerHp": {
   const nextHp=statValueAt(statDef("subHp"),statLv("subHp"),
    {rc:G.cardMul,inRun:true,
     subTowerHpPicks:(G.subTowerHpPicks||0)+gain});
   lines.push([trSource("Máu tháp phụ"),fmtBaseTotal(G.towerHpPercent)+" → "+
    fmtBaseTotal(nextHp)]);
   break}
  case "repair":
   lines.push([trSource("Sửa tháp phụ"),"+"+fmtDecimal(Math.min(100,130*gain))+"%"]);
   lines.push([trSource("Hồi máu cho tướng"),"+"+fmtDecimal(Math.min(100,100*gain))+"%"]);break;
  case "minionHpCard": {
   const nextRc=Object.assign({},G.cardMul,
    {minionHpPicks:(G.cardMul.minionHpPicks||0)+gain});
   const nextHp=statValueAt(statDef("minionHp"),statLv("minionHp"),
    {rc:nextRc,inRun:true,subTowerHpPicks:G.subTowerHpPicks||0});
   lines.push([trSource("Máu của tướng"),fmtBaseTotal(G.minionHpPercent)+" → "+
    fmtBaseTotal(nextHp)]);
   break}
  case "respawn":
   lines.push([trSource("Hồi sinh của tướng"),
    fmtN(minionRespawnTime())+" → "+
    tr("CARD_SECONDS",
     {n:fmtN(Math.max(2,minionRespawnTime()-3*gain))})]);break;
  case "aegis":
   lines.push([trSource("Khiên tối đa"),fmtN(castleShieldMax())+" → "+
    fmtN(castleShieldMax()+150*gain)]);
   lines.push([trSource("Khiên hiện tại"),trSource("hồi đầy ngay")]);break;
  case "fateHeal":
   lines.push([trSource("Hồi máu toàn đội"),trSource("đầy 100%")]);
   lines.push([trSource("Bất tử toàn đội"),tr("CARD_SECONDS",{n:5})]);break;
  case "elementStorm":
   lines.push([trSource("Sóng xung kích"),tr("CARD_EVERY_8_SEC")]);
   lines.push([trSource("Sét lan từ chuột"),"+"+fmtDecimal(25*gain)+"%"]);
   lines.push([trSource("Thiêu đốt từ chuột"),
    fmtDecimal(35*Math.min(1,(G.burn||0)+gain))+"%"]);
   lines.push([trSource("Đóng băng từ chuột"),"+"+fmtDecimal(Math.min(60,15*gain))+"%"]);break;
  case "warlord":
   lines.push([trSource("Tháp phụ"),tr("CARD_LEVELS_GAIN",{n:gain})]);
   lines.push([trSource("Tướng"),tr("CARD_LEVELS_GAIN",{n:gain})]);
   lines.push([trSource("Cung lâu đài"),tr("CARD_LEVELS_GAIN",{n:gain})]);break;
 }
 if(rawGain>1&&card.kind==="power")
  lines.splice(0,0,[trSource("Cấp"),"+"+rawGain]);
 return lines;
}
let pickMode="immediate"; /* immediate: đầu màn/trước boss | reward: nút + */
/* Đồng bộ con trỏ hệ thống với trạng thái chọn vị trí xây.
   Trong trận thường vòng chuột thay con trỏ hệ thống; khi xây tháp,
   chọn thẻ hay tạm dừng thì con trỏ hệ thống phải hiện rõ. */
function updatePlaceHoverCursor(){
 const placing=!!G&&G.state==="placing"&&!!G.placing;
 document.body.classList.toggle("place-hover",
  placing&&(G.placing.trap?trapSectorPick(mouse.x,mouse.y)!=null
   :!!nearestFreeSlot(mouse.x,mouse.y)));
}
function syncPlacingCursor(){
 const placing=!!G&&G.state==="placing"&&!!G.placing;
 document.body.classList.toggle("placing",placing);
 if(placing)updatePlaceHoverCursor();
 else document.body.classList.remove("place-hover");
}
const CHEST_TIERS={1:"Thường",2:"Hiếm",3:"Sử thi",4:"Huyền thoại",5:"Thần thoại"};
/* thời gian mở rương theo cấp bậc: Thường 0,5 giây, Hiếm 1,5
   giây, mỗi bậc cao hơn cộng 1 giây (Sử thi 2,5 · Huyền thoại
   3,5 · Thần thoại 4,5). Tên rương ghi CẤP BẬC, không ghi màu.
   Tùy chọn mở ngay lập tức vẫn bỏ qua thời gian này, tự mở khi
   lên cấp vẫn mở đúng rương mới với thời gian theo bậc. */
const CHEST_OPEN_SECONDS={1:0.5,2:1.5,3:2.5,4:3.5,5:4.5};
function chestOpenDuration(tier){
 return CHEST_OPEN_SECONDS[clamp(Math.floor(tier||1),1,5)];
}
/* ----- RƯƠNG CÓ BẬC NGAY TỪ LÚC XUẤT HIỆN -----
   Ngài chốt vĩnh viễn: THẺ QUY ĐỊNH RƯƠNG. Mọi rương xuất
   hiện đều có bậc thật quay lúc xuất hiện theo tỉ lệ game
   và May Mắn, hình màu nhãn hiển thị đúng bậc đó: Thường
   trắng xám, Hiếm xanh lá, Sử Thi tím, Huyền Thoại vàng,
   Thần Thoại 7 màu. Rương trắng mở ra vẫn là Thường, bậc
   không bao giờ đổi khi bấm mở. Thẻ không quy định trước:
   chỉ lúc mở mới chọn 3 thẻ, ít nhất 1 thẻ đúng bậc rương,
   2 thẻ còn lại ngẫu nhiên không vượt bậc rương. Rương đã
   mở rồi ẩn xuống giữ nguyên 3 thẻ đã thấy và bậc rương. */
const CHEST_FORCE_AUTO_SEC=10;
let chestSeq=0;
function syncRewardQueue(){
 if(!G)return;
 if(!G.rewardQueue)G.rewardQueue=[];
 G.rewardPicks=G.rewardQueue.length;
 G.rewardChest=G.rewardQueue[0]||null;
}
function rollChestTierForSource(source){
 /* bậc rương quay ngay lúc xuất hiện: rương quái khổng lồ
    bảo đảm Hiếm 70% / Sử Thi 25% / Huyền Thoại 5%; mọi
    nguồn còn lại theo tỉ lệ game và May Mắn Nhân Phẩm */
 if(source==="giant"){
  const roll=Math.random();
  return roll<0.70?2:roll<0.95?3:4;
 }
 return rollChestTier();
}
function queueRewardChest(source,preset,front){
 if(!G)return null;
 if(!G.rewardQueue)G.rewardQueue=[];
 /* Quay bậc thật ngay lúc rương xuất hiện và hiển thị đúng
    bậc đó. Thẻ chưa bốc: chỉ lúc mở mới chọn thẻ theo
    trạng thái trận lúc đó, thẻ cao nhất đúng bậc rương. */
 let tier=preset&&preset.tier
  ?clamp(Math.floor(preset.tier),1,5)
  :rollChestTierForSource(source||"level");
 /* Cổ Vật Ấn Ký Vận May: cơ hội tự thăng +1 bậc Rương (KHÔNG áp cho rương bản đồ đã lộ rank sẵn!) */
 if(source!=="map"&&G&&G.relicChestUpgradeChance>0&&tier<5&&Math.random()<G.relicChestUpgradeChance){
  tier=Math.min(5,tier+1);
  if(typeof addText==="function")addText(CX,CY-120,"🎲 Ấn Ký Vận May · Thăng Bậc Rương!","#ffd94d",17);
 }
 const chest={options:null,tier:tier,
  tierName:CHEST_TIERS[tier],duration:chestOpenDuration(tier),
  context:preset&&preset.context?preset.context:null,
  source:source||"level",
  waitTimer:CHEST_FORCE_AUTO_SEC,
  opened:false,loggedOpen:false};
 chest.id=++chestSeq;
 /* Rương lên cấp luôn đủ điều kiện tự mở; việc có tự mở hay
    không xét theo setting TẠI LÚC MỞ, không đóng dấu theo
    setting lúc xếp hàng (bật "Tự mở rương" sau khi rương đã
    chờ vẫn phải mở thật). Chỉ rương người chơi chủ động ẩn
    xuống (deferred) mới không tự mở lại. */
 chest.auto=chest.source==="level";chest.deferred=false;
 if(front)G.rewardQueue.unshift(chest);else G.rewardQueue.push(chest);
 syncRewardQueue();
 updateRewardBtn();
 return chest;
}
/* ---------- RƯƠNG TRÊN BẢN ĐỒ ----------
   Thi thoảng một rương xuất hiện ngẫu nhiên trên bản đồ. Rương có
   máu riêng: phải đánh đủ sát thương (chuột, skill 1-5, tháp phụ,
   tướng, vùng hiệu ứng, bẫy đều tính qua damageMonster) mới vỡ và
   mở chọn 1 trong 3 thẻ. Rương bản đồ có bậc thật quay
   lúc xuất hiện, hình và nhãn đúng bậc; thẻ chỉ được chọn
   lúc đánh vỡ mở ra, mở ra vẫn đúng bậc đã hiển thị.
   Tần suất: rương đầu sau 18-24 giây, các rương sau cách nhau
   38-52 giây tính từ lúc rương trước vỡ hoặc biến mất, tối đa
   1 rương trên bản đồ, tồn tại 50 giây rồi biến mất.
   Máu rương = (110 + 45 x (wave-1)) x 1,45^(màn-1)
   x (1 + 0,05 x (cấp tháp-1)), làm tròn lên. */
const MAP_CHEST_LIFE=50;
const MAP_CHEST_TIER_HP_MUL=[1,1,1.6,2.5,4.0,6.0];
function mapChestHpFor(wave,stage,level,tier){
 const tMul=MAP_CHEST_TIER_HP_MUL[clamp(Math.floor(tier||1),1,5)]||1;
 return Math.ceil((110+45*(Math.max(1,wave)-1))*
  Math.pow(1.45,Math.max(1,stage)-1)*
  (1+0.05*(Math.max(1,level)-1))*tMul);
}
function spawnMapChest(){
 if(!G||G.mapChest||G.over)return null;
 /* vị trí ngẫu nhiên ngoài tường thành, không sát mép HUD */
 let x=CX,y=CY-220;
 for(let i=0;i<24;i++){
  x=rand(90,Math.max(120,W-90));y=rand(175,Math.max(200,H-150));
  if(Math.hypot(x-CX,y-CY)>210)break;
 }
 const tier=rollChestTierForSource("map");
 const hp=mapChestHpFor(G.wave,G.stage,G.level,tier);
 const isFrost=typeof isFrostRun==="function"&&isFrostRun();
 const iceMax=isFrost?(G.worldStageId==="3-3"?7:G.worldStageId==="3-2"?6:5):0;
 const chest={isChest:true,def:{id:"mapchest",name:"Rương Bản Đồ",scale:3.4},
  x,y,hp,maxHp:hp,options:null,tier:tier,
  tierName:CHEST_TIERS[tier],duration:chestOpenDuration(tier),
  iceHp:iceMax,iceMaxHp:iceMax,
  context:"normal",life:MAP_CHEST_LIFE,totalLife:MAP_CHEST_LIFE,
  flash:0,dead:false,boss:false,armorPercent:0,wob:rand(0,6.28)};
 G.mapChest=chest;
 fxPool("card",x,y-40,{scale:1.3,layer:3});
 fx("ui/loot-beam",x,y-30,{scale:1.2,layer:2});
 sfx("card");
 logEvent("map_chest_spawn",{detail:"rương bản đồ "+
  chest.tierName+" xuất hiện, máu "+fmtN(hp)+
  ", wave "+G.wave+" màn "+G.stage});
 return chest;
}
function damageMapChest(chest,amount,opts){
 if(!chest||chest.dead||!Number.isFinite(amount)||amount<=0)return;
 opts=opts||{};
 /* Map 3 Rương Đóng Băng (v0.2.82): giữ nguyên bậc rương thật đã chốt,
    cần dùng đòn chuột phá vỡ lớp băng trước rồi mới đánh vỡ/mở rương. */
 if((chest.iceHp||0)>0){
  const src=String(opts.source||"");
  const isMouseHit=src==="Chiêu chuột"||src.indexOf("Hiệu ứng chuột")===0||src.indexOf("Hiệu ứng Thiên định")===0;
  if(!isMouseHit)return;
  chest.iceHp=Math.max(0,(chest.iceHp||0)-1);
  chest.flash=0.1;
  fx("ice/ice-shatter",chest.x,chest.y-24,{scale:0.75,layer:3});
  if(chest.iceHp<=0){
   fx("ice/ice-shatter",chest.x,chest.y-24,{scale:1.35,layer:3});
   addText(chest.x,chest.y-88,"❄ VỠ BĂNG!","#99ecff",18);
   sfx("boom");
   logEvent("map_chest_unfreeze",{detail:"phá băng rương "+chest.tierName+" (giữ nguyên bậc)"});
  }else{
   addText(chest.x+rand(-10,10),chest.y-82,"❄ "+chest.iceHp+"/"+chest.iceMaxHp,"#99ecff",15);
  }
  return;
 }
 amount=Math.ceil(amount);
 const dealt=Math.min(Math.max(0,chest.hp),amount);
 chest.hp-=amount;chest.flash=0.1;
 /* đòn mixed (Tháp Sét) vào rương bản đồ cũng ghi tách 50/50
    đúng hai nửa đã chia, không ghi toàn phép */
 if(opts.splitPhysical!=null&&amount>0){
  const physDealt=Math.min(dealt,
   Math.round(dealt*opts.splitPhysical/amount));
  recordDamage(opts.source||"Khác",physDealt,"physical");
  recordDamage(opts.source||"Khác",dealt-physDealt,"magic");
 }else recordDamage(opts.source||"Khác",dealt,opts.dmgType);
 if(amount>=40||chest.hp<=0)
  addText(chest.x+rand(-10,10),chest.y-74,fmtN(amount),"#ffd94d",16);
 if(chest.hp>0)return;
 chest.dead=true;chest.hp=0;
 if(G.mapChest===chest)G.mapChest=null;
 G.mapChestsOpened=(G.mapChestsOpened||0)+1;
 if(typeof addPlayerStat==="function")addPlayerStat("mapChestsOpened",1);
 G.mapChestTimer=rand(38,52);
 fx("ui/chest-open",chest.x,chest.y-24,{scale:1.2,layer:3});
 fxPool("coin",chest.x,chest.y-40,{scale:1.4,layer:3});
 fxPool("card",chest.x,chest.y-60,{scale:1.4,layer:3});
 sfx("boom");setTimeout(()=>sfx("level"),200);
 logEvent("map_chest_open",{detail:"đánh vỡ rương bản đồ "+
  chest.tierName+" ("+fmtN(chest.maxHp)+" sát thương)"});
 /* vỡ là mở ngay đúng rương này, giữ nguyên bậc đã hiển
    thị từ lúc xuất hiện; tới lúc mở mới bốc thẻ */
 const queued=queueRewardChest("map",
  {context:"normal",tier:chest.tier},true);
 if(G.state==="playing"&&!G.chestOpening&&!G.openChest)
  openRewardChest(false,queued);
}
function updateMapChest(dt){
 if(!G||G.over)return;
 const chest=G.mapChest;
 if(chest){
  chest.flash=Math.max(0,chest.flash-dt);
  chest.wob+=dt*3;
  chest.life-=dt;
  if(chest.life<=10&&Math.random()<dt*2)
   fxPool("warn",chest.x,chest.y-56,{scale:0.8,layer:3});
  if(chest.life<=0){
   G.mapChest=null;chest.dead=true;
   G.mapChestsMissed=(G.mapChestsMissed||0)+1;
   G.mapChestTimer=rand(38,52);
   fxPool("smoke",chest.x,chest.y-24,{scale:1,layer:2});
   logEvent("map_chest_missed",{detail:"rương bản đồ "+chest.tierName+
    " biến mất khi còn "+fmtN(Math.max(0,chest.hp))+
    " máu"});
  }
  return;
 }
 if(G.state!=="playing")return;
 G.mapChestTimer=(G.mapChestTimer==null?rand(18,24):G.mapChestTimer)-dt;
 if(G.mapChestTimer<=0)spawnMapChest();
}
function prepareRewardChest(){
 if(!G)return null;
 /* chỉ đồng bộ số chờ; tuyệt đối không tự sinh rương mới ở đây
    (nguyên nhân rương ma: số chờ lệch là đẻ thêm rương) */
 syncRewardQueue();
 return G.rewardChest;
}
/* KHÓA TƯƠNG TÁC RƯƠNG 2 GIÂY (0.1.75, Ngài chốt): người
   chơi mobile bật "Tự mở rương khi lên cấp" thì rương bật
   lên giữa lúc đang chạm đánh quái, rất dễ bấm nhầm thẻ.
   Rương tự mở trên mobile bị khóa tương tác đúng 2 giây từ
   lúc thẻ hiện: không chọn thẻ, không ẩn rương, không
   reroll, bấm ra ngoài cũng không ẩn. Mở rương thủ công và
   PC không khóa. */
const CHEST_AUTO_LOCK_MS=2000;
function chestInteractionLocked(){
 return !!(G&&G.openChest&&G.openChest.lockUntil&&
  performance.now()<G.openChest.lockUntil);
}
let chestLockTimer=null;
function syncChestLockUI(){
 const locked=chestInteractionLocked();
 $("levelup").classList.toggle("chest-lock",locked);
 document.querySelectorAll("#cards .card").forEach(b=>{
  b.disabled=locked});
 const defer=$("btnDeferChest");if(defer)defer.disabled=locked;
 if(chestLockTimer){clearTimeout(chestLockTimer);chestLockTimer=null}
 if(locked){
  const chest=G.openChest,run=G;
  chestLockTimer=setTimeout(()=>{
   chestLockTimer=null;
   if(G!==run||!G||G.openChest!==chest)return;
   chest.lockUntil=0;syncChestLockUI();updateRerollBtn();
  },Math.max(0,chest.lockUntil-performance.now())+30);
 }
 updateRerollBtn();
}
function maybeAutoOpenChest(dt){
 if(!G||G.over||G.pausedFlag||G.dpsLabNoPopup||G.state!=="playing"||G.pendingPicks>0||
  G.chestOpening||G.openChest)return false;
 syncRewardQueue();
 /* 1. Nếu người chơi bật "Tự mở rương": mở ngay rương lên cấp chưa bị ẩn */
 if(save.settings.chestAuto){
  const chest=(G.rewardQueue||[]).find(c=>c.source==="level"&&!c.deferred);
  if(chest){
   if(typeof isMobileLayout==="function"&&isMobileLayout()&&!G.bot)
    chest.lockUntil=performance.now()+CHEST_AUTO_LOCK_MS;
   else chest.lockUntil=0;
   return openRewardChest(true,chest);
  }
 }
 /* 2. Luôn tự mở sau 10 giây nếu người chơi không mở (chống để dành rương đánh Boss / khôi phục) */
 const front=(G.rewardQueue||[])[0];
 if(!front)return false;
 if(typeof front.waitTimer!=="number")front.waitTimer=CHEST_FORCE_AUTO_SEC;
 if(dt>0)front.waitTimer=Math.max(0,front.waitTimer-dt);
 if(front.waitTimer<=0){
  if(typeof isMobileLayout==="function"&&isMobileLayout()&&!G.bot)
   front.lockUntil=performance.now()+CHEST_AUTO_LOCK_MS;
  else front.lockUntil=0;
  return openRewardChest(false,front);
 }
 return false;
}
/* ẩn rương đang mở xuống hàng chờ, chọn phần thưởng sau */
function deferRewardChest(){
 if(chestInteractionLocked())return false;
 if(!G||G.pausedFlag||pickMode!=="reward"||!G.openChest)return false;
 if($("levelup").classList.contains("hidden"))return false;
 const chest=G.openChest;
 G.openChest=null;
 chest.auto=false;chest.deferred=true;
 chest.waitTimer=CHEST_FORCE_AUTO_SEC;
 G.rewardQueue.unshift(chest);
 syncRewardQueue();
 $("levelup").classList.add("hidden");
 $("levelup").classList.remove("chest-lock");
 G.state="playing";
 syncPlacingCursor();
 updateRewardBtn();updateHud();
 logEvent("chest_defer",{detail:"ẩn rương "+chest.tierName+
  " xuống chờ, đang chờ "+G.rewardPicks+" rương"});
 sfx("click");
 /* ẩn rương này xuống thì rương lên cấp khác đang chờ tự mở
    phải mở ngay, không sót lại chưa mở */
 maybeAutoOpenChest();
 return true;
}
/* THAY LÒNG ĐỔI DẠ (0.1.75, Ngài chốt): reroll chọn lại
   phần thưởng ngay màn chọn thẻ. Mặc định 2 lượt/trận,
   nút cây 012 mỗi cấp +1, tối đa 12 lượt/trận. Rương giữ
   nguyên bậc khi reroll (chỉ đổi thẻ), thẻ khôi phục tháp
   vỡ vẫn gắn lại đúng luật, không reroll để né khôi phục. */
function updateRerollBtn(){
 const b=$("btnReroll");if(!b)return;
 const maxR=typeof treeFx==="function"?(treeFx().rerollMax||0):0;
 const left=G?Math.max(0,G.rerollsLeft||0):0;
 const showBtn=!!G&&(maxR>0||left>0||(G.rerollsUsed||0)>0);
 b.classList.toggle("hidden",!showBtn);
 if(showBtn){
  b.textContent=tr("LEVELUP_REROLL",{n:left});
  b.disabled=left<=0||chestInteractionLocked();
 }
 updateBanBtn();
}
let pendingBanCard=null;
let pendingBanContext="normal";
function clearPendingBanUI(){
 pendingBanCard=null;
 const bar=$("banConfirmBar");
 if(bar)bar.classList.add("hidden");
 document.querySelectorAll("#cards .card.ban-target").forEach(el=>{
  el.classList.remove("ban-target");
  const xm=el.querySelector(".ban-x-mark");
  if(xm)xm.remove();
 });
}
function updateBanBtn(){
 const b=$("btnBanCard");if(!b)return;
 const maxS=typeof cardBanMaxSlots==="function"?cardBanMaxSlots():0;
 if(G&&G.bansLeft==null)G.bansLeft=maxS;
 if(G&&(G.bansUsed||0)===0&&(G.bansLeft||0)<maxS)G.bansLeft=maxS;
 const left=G?Math.max(0,G.bansLeft||0):0;
 const showBtn=!!G&&(maxS>0||left>0||(G.bansUsed||0)>0);
 b.classList.toggle("hidden",!showBtn);
 if(!showBtn){clearPendingBanUI();return;}
 const active=!!(G&&G.banMode);
 b.classList.toggle("ban-active",active);
 const lv=$("levelup");
 if(lv)lv.classList.toggle("ban-mode",active);
 b.textContent=active
  ?("🚫 Chọn 1 thẻ để CẤM (bấm lại để hủy)")
  :("🚫 Tao nghỉ chơi với mày · còn "+left+" lượt");
 b.disabled=(!active&&left<=0)||chestInteractionLocked();
 if(!active)clearPendingBanUI();
}
function toggleBanCardMode(){
 if(!G||G.over||G.pausedFlag||G.bot)return false;
 if(chestInteractionLocked())return false;
 if($("levelup").classList.contains("hidden"))return false;
 if(!G.banMode&&(G.bansLeft||0)<=0)return false;
 G.banMode=!G.banMode;
 if(!G.banMode)clearPendingBanUI();
 updateBanBtn();
 const hint=$("lvHint");
 if(hint){
  if(G.banMode){
   hint.textContent="🚫 Bấm vào 1 thẻ bên dưới để đánh dấu CẤM vĩnh viễn khỏi trận này";
   hint.classList.remove("hidden");
  }else{
   hint.textContent="Chọn 1 thẻ nâng cấp";
  }
 }
 sfx("click");
 return true;
}
function selectCardToBan(card,context,btnEl){
 if(!G||!card||!card.def)return false;
 if(card.kind==="restore"||card.kind==="restoreAll"){
  const hint=$("lvHint");
  if(hint){hint.textContent="Không thể cấm thẻ khôi phục tháp vỡ!";hint.classList.remove("hidden")}
  sfx("click");
  return false;
 }
 clearPendingBanUI();
 pendingBanCard=card;
 pendingBanContext=context||lastCardContext||"normal";
 if(btnEl){
  btnEl.classList.add("ban-target");
  const xm=document.createElement("span");
  xm.className="ban-x-mark";
  xm.setAttribute("aria-hidden","true");
  xm.innerHTML='<span class="ban-x-glyph">✕</span><span class="ban-x-lbl">CẤM KHỎI TRẬN</span>';
  btnEl.appendChild(xm);
 }
 const bar=$("banConfirmBar");
 const msg=$("banConfirmText");
 const cardName=card.title||card.def.name||"Thẻ này";
 if(msg){
  msg.textContent="Xác nhận CẤM \""+cardName+"\"? Thẻ này sẽ KHÔNG xuất hiện lại trong suốt trận này!";
 }
 if(bar)bar.classList.remove("hidden");
 const hint=$("lvHint");
 if(hint){
  hint.textContent="⚠️ Đang chọn cấm \""+cardName+"\" — bấm Xác nhận bên dưới để loại vĩnh viễn khỏi trận này";
  hint.classList.remove("hidden");
 }
 sfx("click");
 return true;
}
function confirmPendingBan(){
 if(!pendingBanCard)return false;
 const c=pendingBanCard,ctx=pendingBanContext;
 clearPendingBanUI();
 return banSelectedCard(c,ctx);
}
function cancelPendingBan(){
 clearPendingBanUI();
 const hint=$("lvHint");
 if(hint&&G&&G.banMode){
  hint.textContent="🚫 Bấm vào 1 thẻ bên dưới để đánh dấu CẤM vĩnh viễn khỏi trận này";
 }
 sfx("click");
}
function banSelectedCard(card,context){
 if(!G||!card||!card.def)return false;
 if(card.kind==="restore"||card.kind==="restoreAll"){
  const hint=$("lvHint");
  if(hint){hint.textContent="Không thể cấm thẻ khôi phục tháp vỡ!";hint.classList.remove("hidden")}
  sfx("click");
  return false;
 }
 if(!G.bannedInRun)G.bannedInRun={};
 const key=card.kind+":"+card.def.id;
 const curOpts=(pickMode==="reward"&&G.openChest&&Array.isArray(G.openChest.options))
  ?G.openChest.options.slice()
  :(Array.isArray(lastCardOptions)?lastCardOptions.slice():[]);
 const idx=curOpts.indexOf(card);
 const chestTier=(pickMode==="reward"&&G.openChest)?G.openChest.tier:null;
 const usedKeys=new Set(curOpts.filter(c=>c&&c!==card&&c.def).map(c=>c.kind+":"+c.def.id));
 usedKeys.add(key);
 const otherHasChestTier=chestTier&&curOpts.some(c=>c&&c!==card&&cardTierIndex(c)===chestTier);
 /* Tìm thẻ thay thế hợp lệ TRƯỚC khi trừ lượt cấm (bảo toàn đủ 3 thẻ & đúng bậc rương) */
 const prevBanned=G.bannedInRun[key];
 const magBefore=G.magnetCardOffers||0;
 G.bannedInRun[key]=true;
 let replacement=null;
 for(let tries=0;tries<8&&!replacement;tries++){
  const fresh=makeCardOptions(context||lastCardContext||"normal",chestTier||undefined)||[];
  const valid=fresh.filter(c=>c&&c.def&&!usedKeys.has(c.kind+":"+c.def.id)&&!(typeof isCardBanned==="function"&&isCardBanned(c.kind,c.def.id)));
  if(chestTier&&!otherHasChestTier){
   replacement=valid.find(c=>cardTierIndex(c)===chestTier)||null;
  }else{
   replacement=valid[0]||null;
  }
 }
 /* Khôi phục đếm Nam Châm nếu thẻ thay không phải Nam Châm */
 G.magnetCardOffers=magBefore+((replacement&&replacement.kind==="power"&&replacement.def&&replacement.def.id==="p_magnet")?1:0);
 if(!replacement||idx<0){
  if(prevBanned===undefined)delete G.bannedInRun[key];
  else G.bannedInRun[key]=prevBanned;
  G.banMode=false;clearPendingBanUI();updateBanBtn();
  const hint=$("lvHint");
  if(hint){hint.textContent="Không còn thẻ thay thế hợp lệ cùng bậc để cấm lá này (không trừ lượt).";hint.classList.remove("hidden")}
  sfx("click");
  return false;
 }
 G.bansLeft=Math.max(0,(G.bansLeft||0)-1);
 G.bansUsed=(G.bansUsed||0)+1;
 G.banMode=false;
 clearPendingBanUI();
 const cardName=card.title||card.def.name||key;
 logEvent("card_ban",{detail:"Tao nghỉ chơi với mày: cấm "+cardName+" ("+key+") suốt trận, còn "+G.bansLeft+" lượt"});
 curOpts[idx]=replacement;
 if(pickMode==="reward"&&G.openChest)G.openChest.options=curOpts;
 sfx("boom");
 renderCardOptions(curOpts,context||lastCardContext||"normal");
 const hint=$("lvHint");
 if(hint){
  hint.textContent="🚫 Đã cấm \""+cardName+"\" (thẻ này sẽ KHÔNG xuất hiện lại trong trận này). Chọn 1 thẻ để tiếp tục.";
  hint.classList.remove("hidden");
 }
 return true;
}
function rerollCardOptions(){
 if(!G||G.over||G.pausedFlag||G.bot)return false;
 if(chestInteractionLocked())return false;
 if($("levelup").classList.contains("hidden"))return false;
 if((G.rerollsLeft||0)<=0)return false;
 /* Hủy trạng thái đang chờ xác nhận cấm cũ trước khi reroll */
 G.banMode=false;clearPendingBanUI();
 const context=lastCardContext||"normal";
 const magBefore=G.magnetCardOffers||0;
 let options;
 if(pickMode==="reward"){
  if(!G.openChest)return false;
  options=makeCardOptions(context,G.openChest.tier);
  options=sanitizeStaleRestoreOptions(options,context,G.openChest.tier);
  options=offerRestoreIfPending(options,G.openChest.tier,G.openChest);
 }else{
  options=makeCardOptions(context);
  options=sanitizeStaleRestoreOptions(options,context,null);
  options=offerRestoreIfPending(options,null,"immediate");
 }
 const validRank=!(pickMode==="reward"&&G.openChest)||
  (Array.isArray(options)&&options.some(c=>cardTierIndex(c)===G.openChest.tier));
 if(!Array.isArray(options)||options.length<3||!validRank){
  G.magnetCardOffers=magBefore;
  updateBanBtn();
  const hint=$("lvHint");
  if(hint){hint.textContent="Không đủ 3 thẻ hợp lệ để đổi (không trừ lượt).";hint.classList.remove("hidden")}
  sfx("click");
  return false;
 }
 if(pickMode==="reward"&&G.openChest)G.openChest.options=options;
 G.rerollsLeft--;G.rerollsUsed=(G.rerollsUsed||0)+1;
 logEvent("reroll",{detail:"Thay Lòng Đổi Dạ: chọn lại phần "+
  "thưởng, còn "+G.rerollsLeft+" lượt trong trận"});
 sfx("card");
 renderCardOptions(options,context);
 return true;
}
function updateRewardBtn(){
 const b=$("rewardBtn");if(!b)return;
 const chest=G?prepareRewardChest():null;
 const show=!!G&&screen==="game"&&G.state==="playing"&&!!chest&&!G.over;
 b.classList.toggle("hidden",!show);
 if(show){
  /* rương có bậc thật từ lúc xuất hiện: hình, màu và nhãn
     luôn đúng bậc đó, kể cả trước khi mở */
  b.className="tier"+chest.tier;
  b.setAttribute("aria-label",
   tr("REWARD_BTN_ARIA",{tier:chest.tierName,n:G.rewardPicks}));
  /* số trên huy hiệu = đúng số rương chưa chọn thẻ */
  $("rewardCount").textContent=G.rewardPicks;
  const rt=$("rewardTierText");
  const secLeft=Math.max(1,Math.ceil(typeof chest.waitTimer==="number"?chest.waitTimer:CHEST_FORCE_AUTO_SEC));
  rt.textContent=tr("CHEST_TIER_NAME",{tier:chest.tierName})+" · "+secLeft+"s";
  rt.classList.remove("hidden");
 }
}
/* Bốc thẻ đúng lúc mở rương, theo trạng thái trận tại thời
   điểm đó. Rương đã mở rồi ẩn xuống giữ nguyên bộ thẻ đã
   thấy; rương chưa mở phía sau chỉ bốc sau khi thẻ của rương
   trước đã được chọn, nên không còn thẻ cũ trùng cấp. */
function rollRewardChestOnOpen(chest){
 if(!chest||chest.options)return chest;
 const context=chest.context||
  (G.picksDone===0?"first":G.picksDone===1?"second":"normal");
 chest.context=context;
 /* Bậc rương đã quay và hiển thị từ lúc xuất hiện, tuyệt
    đối không đổi khi mở. Chỉ lúc mở mới chọn thẻ: pool từ
    Thường tới đúng bậc rương, ít nhất 1 thẻ đúng bậc rương,
    2 thẻ còn lại ngẫu nhiên theo tỉ lệ game và May Mắn
    nhưng không vượt bậc rương. */
 const tier=chest.tier;
 let options=makeCardOptions(context,tier);
 options=sanitizeStaleRestoreOptions(options,context,tier);
 options=offerRestoreIfPending(options,tier,chest);
 chest.options=options;
 chest.opened=true;chest.openedAtSeconds=Math.ceil(G.time||0);
 if(typeof addPlayerStat==="function")addPlayerStat("chestsOpened",1);
 return chest;
}
function openRewardChest(forceInstant,chestRef){
 /* Đang pause TUYỆT ĐỐI không mở rương: lỗi cũ nút rương còn
    hiện khi pause, bấm vào mở rương rồi chọn thẻ kéo game
    chạy lại trong khi menu pause vẫn còn */
 if(!G||G.pausedFlag||G.state!=="playing"||
  G.chestOpening||G.openChest)return false;
 syncRewardQueue();
 const chest=chestRef&&G.rewardQueue.includes(chestRef)
  ?chestRef:G.rewardQueue[0];
 if(!chest)return false;
 /* rương rời hàng chờ NGAY khi mở: số chờ giảm đúng, tự mở xong
    không còn rương ma; ẩn xuống thì mới quay lại hàng chờ */
 G.rewardQueue=G.rewardQueue.filter(c=>c!==chest);
 chest.auto=false;chest.deferred=false;
 G.openChest=chest;
 rollRewardChestOnOpen(chest);
 syncRewardQueue();updateRewardBtn();
 const instant=!!forceInstant||!!G.bot||!!save.settings.chestInstant;
 const sourceName=chest.source==="timed"?"rương 30 giây":chest.source==="map"?"rương bản đồ":chest.source==="giant"?"rương quái khổng lồ":"rương lên cấp";
 if(G.balanceLog&&!chest.loggedOpen){
  chest.loggedOpen=true;
  G.balanceLog.chests.push({
   t:Math.ceil(G.time),tier:chest.tier,tierName:chest.tierName,
   source:chest.source,context:chest.context,
   chestRank:chest.tier,
   duration:instant?0:chest.duration,
   options:chest.options.map(c=>({title:c.title,
    rarity:cardRarityKey(c),tier:cardTierIndex(c),
    gain:c.gain||1,kind:c.kind,
    code:c.def&&c.def.code?c.def.code:null}))});
 }
 logEvent("chest_open",{detail:"mở "+sourceName+" "+chest.tierName+
  (instant?" ngay lập tức":" trong "+chest.duration+" giây")});
 if(instant){
  audioInit();sfx("chest",{tier:chest.tier,dur:0.45});
  fxPool("card",CX,CY-60,{scale:1+chest.tier*0.18,layer:3});
  openLevelUp("reward");
  return true;
 }
 G.chestOpening=true;G.state="chest";syncPlacingCursor();updateRewardBtn();
 const overlay=$("chestOpen"),stage=$("chestStage");
 stage.className="tier"+chest.tier;
 stage.style.setProperty("--chest-dur",chest.duration+"s");
 /* hiệu ứng xịn hơn theo bậc: rương to dần, hạt nhiều và bay xa
    dần, bậc Tím trở lên có đợt bùng sáng giữa chừng, Vàng trở
    lên rung màn hình lúc bật nắp, 7 Màu hạt đủ màu cầu vồng */
 const baseScale=window.innerHeight<=500&&window.innerWidth>window.innerHeight
  ?0.95:window.innerWidth<=760?1.18:1.55;
 stage.style.setProperty("--chest-scale",baseScale.toFixed(3));
 $("chestTierName").textContent=tr("CHEST_TIER_NAME",
  {tier:chest.tierName});
 stage.querySelectorAll(".chest-particle").forEach(el=>el.remove());
 /* hạt bay riêng từng bậc: Trắng bụi ít, Lá lá xanh, Tím mảnh
    pha lê, Vàng đồng xu, 7 Màu sao cầu vồng; bậc càng cao hạt
    càng nhiều, bay càng xa, hai đợt nối nhau */
 const particleCount=[12,28,46,68,92][chest.tier-1];
 const particleColors={1:["#d8cfc0","#ffffff"],
  2:["#57c46a","#a7f3b0","#eaff9a"],
  3:["#c084fc","#e9c6ff","#67e8f9"],
  4:["#ffc93c","#fff3a6"],
  5:["#ff595e","#ffca3a","#8ac926","#38bdf8","#ff4fd8"]}[chest.tier];
 for(let i=0;i<particleCount;i++){
  const el=document.createElement("span");el.className="chest-particle";
  const a=Math.random()*Math.PI*2,
   r=120+Math.random()*(140+chest.tier*55);
  el.style.setProperty("--px",Math.cos(a)*r+"px");
  el.style.setProperty("--py",(Math.sin(a)*r-100)+"px");
  el.style.setProperty("--pr",(140+Math.random()*320)+"deg");
  el.style.setProperty("--ps",(0.7+Math.random()*0.85).toFixed(2));
  el.style.setProperty("--pf",(0.82+Math.random()*0.18).toFixed(2));
  el.style.background=particleColors[i%particleColors.length];
  stage.appendChild(el);
 }
 overlay.classList.remove("hidden");
 /* âm thanh hòa âm 5 bậc phẩm chất (Riser + Sub-bass + Shimmer + Ngũ cung) */
 audioInit();sfx("chest",{tier:chest.tier,dur:chest.duration});
 if(chest.tier>=2){
  const coinsN=Math.min(6,chest.tier+1);
  for(let i=0;i<coinsN;i++)
   setTimeout(()=>sfx("coin",{x:CX+rand(-260,260)}),chest.duration*780+i*55);
 }
 fxPool("card",CX,CY-40,{scale:1+chest.tier*0.22,layer:3});
 if(chest.tier>=3)setTimeout(()=>{
  fxPool("card",CX,CY-60,{scale:1.4+chest.tier*0.25,layer:3});
  fxPool("coin",CX,CY-40,{scale:1.2+chest.tier*0.2,layer:3});
 },chest.duration*550);
 if(chest.tier>=4)setTimeout(()=>{
  if(save.settings.shake)G.shake=Math.max(G.shake,chest.tier>=5?8:5);
  fx("ui/chest-open",CX,CY-50,{scale:1.3+chest.tier*0.2,layer:3});
 },chest.duration*820);
 requestAnimationFrame(()=>stage.classList.add("opening"));
 const chestRun=G;
 setTimeout(()=>{
  overlay.classList.add("hidden");stage.classList.remove("opening");
  /* đã thoát/về menu/bắt đầu trận mới trong lúc rương đang mở:
     timeout của trận cũ không được mở thẻ vào trận mới */
  if(G!==chestRun||!G||G.over)return;
  G.chestOpening=false;
  /* Chống đơ khi Boss Intro / Unit Intro / Khế Ước cắt ngang lúc rương đang bật nắp:
     trả rương về đầu hàng chờ để tự mở sạch ngay khi intro đóng */
  if(G.state!=="chest"){
   if(G.openChest){
    G.rewardQueue.unshift(G.openChest);
    G.openChest=null;
    syncRewardQueue();updateRewardBtn();
   }
   return;
  }
  openLevelUp("reward");
 },chest.duration*1000);
 return true;
}
function openLevelUp(mode){
 if(!G)return;
 pickMode=mode==="reward"?"reward":"immediate";
 /* reward: thẻ của đúng rương đang mở (G.openChest); bot mở thẳng
    rương đầu hàng chờ qua openRewardChest trước khi tới đây */
 if(pickMode==="reward"&&!G.openChest){
  if(!openRewardChest(true))return;
 }
 if(pickMode==="immediate"&&G.pendingPicks<=0)return;
 let context=pickMode==="reward"?null:G.pickContext;
 if(pickMode==="reward")context=G.openChest?G.openChest.context:"normal";
 if(!context)context=G.picksDone===0?"first":G.picksDone===1?"second":"normal";
 if(pickMode==="immediate")G.pickContext=null;
 G.state=context==="start"?"pick":"levelup";
 syncPlacingCursor();
 syncRewardQueue();updateRewardBtn();
 const waiting=G.rewardQueue.length;
 const titles={start:tr("CARD_START_TITLE"),
  boss:tr("CARD_BOSS_TITLE"),
  first:tr("CARD_LEVELUP_TITLE",{n:G.level}),
  second:tr("CARD_LEVELUP_TITLE",{n:G.level}),
  normal:tr("CARD_CHOOSE_TITLE")};
 const rewardChest=pickMode==="reward"?G.openChest:null;
 if(rewardChest){
  /* Tiêu đề rương (0.1.103, Ngài chốt): chữ trắng, riêng
     chữ phẩm chất đúng màu cấp độ và to hơn 25%. */
  const tierKey=TIER_RARITY[rewardChest.tier]||"common";
  const parts=tr("CARD_CHEST_TITLE",{tier:"\u0001"}).split("\u0001");
  $("lvTitle").innerHTML=escHTML(parts[0]||"")+
   '<span class="chest-tier-word tier-'+tierKey+'">'+
   escHTML(rewardChest.tierName)+"</span>"+
   escHTML(parts[1]||"");
 }else $("lvTitle").textContent=titles[context]||titles.normal;
 /* Đầu trận phải thông báo rõ bản đồ, tháp/màn và độ khó
    ngay trên màn chọn thẻ khởi đầu; các lượt chọn thẻ khác
    vẫn không hiện dòng phụ thừa. */
 if(context==="start"&&typeof currentStageAnnouncement==="function"){
  $("lvHint").textContent=currentStageAnnouncement();
  $("lvHint").classList.remove("hidden");
 }else{
  $("lvHint").textContent="";
  $("lvHint").classList.add("hidden");
 }
 $("btnDeferChest").classList.toggle("hidden",pickMode!=="reward");
 let options=pickMode==="reward"&&G.openChest?
  G.openChest.options:makeCardOptions(context);
 /* cờ chờ khôi phục (0.1.41): CHỈ rương đúng bậc tháp vỡ mới
    được gắn thẻ khôi phục (tháp Hiếm -> rương Hiếm), rương
    khác bậc và lượt chọn không phải rương quay bình thường;
    thẻ khôi phục hết hiệu lực/sai bậc được thay bằng thẻ
    thường trước khi hiện */
 const chestTier=pickMode==="reward"&&G.openChest?G.openChest.tier:null;
 options=sanitizeStaleRestoreOptions(options,context,chestTier);
 options=offerRestoreIfPending(options,chestTier,
  pickMode==="reward"?G.openChest:"immediate");
 if(pickMode==="reward"&&G.openChest)G.openChest.options=options;
 renderCardOptions(options,context);
}
/* Chữ trên thẻ NGẮN (Ngài cấm dài dòng): chỉ tên thẻ, một
   dòng mô tả ngắn và bảng chỉ số. Mọi mô tả dài bị rút về
   mệnh đề đầu, tối đa ~46 ký tự; thẻ đặc biệt có câu ngắn
   riêng. Thông tin cần thiết giữ ở bảng chỉ số dạng số. */
function shortCardText(t,max){
 let d=String(t||"").split(". ")[0].split(";")[0].trim();
 if(d.length>max&&d.includes(","))d=d.split(",")[0].trim();
 if(d.length>max)d=d.slice(0,max-1).trim()+"…";
 return d;
}
function shortCardDesc(card){
 if(card.kind==="restore")return trSource("Dựng lại tháp, máu đầy");
 if(card.kind==="restoreAll")
  return trSource("Dựng lại mọi tháp vỡ, máu đầy");
 const byId={p_magnet:"Hút vàng + EXP về lâu đài",
  p_shield:"Khiên Lâu Đài + toàn bộ tháp",p_aegis:"Khiên lâu đài lớn, hồi đầy",
  p_fate:"Hồi đầy máu toàn đội",p_storm:"Sóng xung kích + sét lan",
  p_warlord:"Toàn đội lên cấp",
  p_castlebow:"Cung lâu đài mạnh hơn",
  p_towerhp:"Lâu đài + tháp cứng hơn",
  p_repair:"Sửa tháp, hồi máu Tướng",
  p_moat_ice:"Bẫy băng rút máu, chậm nhẹ",
  p_moat_fire:"Bẫy thiêu đốt quái qua",
  p_moat_poison:"Bẫy độc rút máu và Giáp",
  p_moat_lightning:"Bẫy sét: giật chuỗi, đốt điện",
  p_moat_light:"Bẫy ánh sáng: xóa buff, +50% ST Tháp Ánh Sáng",
  p_moat_wind:"Bẫy gió: đẩy lùi nhẹ, +50% ST Tháp Gió",
  p_moat_earth:"Bẫy tường đất: chặn quái (½ HP Địa Chấn), phá giáp, hồi 30→20s",
  p_moat_spikes:"Bẫy chông: chảy máu (+Độc/Gió/STVL), Thương bay qua +50% ST",
  assassin:"Ám sát quái máu cao nhất",
  shieldbearer:"Máu dày, đứng trước chịu đòn cho đồng đội",
  priest:"Hồi máu Tướng + lâu đài",
  dragon:"Thiên thạch nổ nhỏ, sát thương cao",
  golem:"Dậm đất choáng diện rộng"};
 if(card.def&&byId[card.def.id])return trSource(byId[card.def.id]);
 if((card.kind==="tower"||card.kind==="minion")&&card.def.desc)
  return shortCardText(trSource(card.def.desc),46);
 return shortCardText(card.desc,46);
}
let lastCardOptions=null,lastCardContext=null;
/* THẺ QUY ĐỊNH RƯƠNG: rank rương quay và hiển thị ngay lúc
   xuất hiện, tiêu đề luôn lấy rank gốc đó, tuyệt đối không
   gán lại rank theo thẻ. Thẻ cao nhất trong bộ luôn đúng
   rank rương vì lúc mở bộ thẻ có ít nhất 1 thẻ phẩm chất
   thật đúng rank. */
function syncChestTitleFromCards(options){
 if(pickMode!=="reward"||!G||!G.openChest||!options||!options.length)return;
 const tier=G.openChest.tier;
 const tierKey=TIER_RARITY[tier]||"common";
 const parts=tr("CARD_CHEST_TITLE",{tier:"\u0001"}).split("\u0001");
 $("lvTitle").innerHTML=escHTML(parts[0]||"")+
  '<span class="chest-tier-word tier-'+tierKey+'">'+
  escHTML(G.openChest.tierName)+"</span>"+
  escHTML(parts[1]||"");
}
function renderCardOptions(options,context){
 /* KIỂM TRA THẺ CŨ NGAY TRƯỚC KHI HIỆN (0.1.93): mọi đường
    hiện thẻ đều qua đây: mở rương, reroll, hủy đặt tháp
    hiện lại bộ thẻ cũ: nên thẻ tháp đang vỡ xây mới Lv1-2,
    thẻ khôi phục chết/sai lần vỡ/hết ô đều bị thay trước
    khi người chơi nhìn thấy, và thẻ khôi phục đúng bậc
    rương được gắn lại đúng luật. */
 if(G&&options&&options.length){
  const chestTier=pickMode==="reward"&&G.openChest
   ?G.openChest.tier:null;
  options=sanitizeStaleRestoreOptions(options,context,chestTier);
  options=offerRestoreIfPending(options,chestTier,
   pickMode==="reward"?G.openChest:"immediate");
  if(pickMode==="reward"&&G.openChest)
   G.openChest.options=options;
 }
 syncChestTitleFromCards(options);
 clearPendingBanUI();
 lastCardOptions=options;lastCardContext=context;
 renderBaseStats();renderPermBar();updateRerollBtn();
 const wrap=$("cards");wrap.innerHTML="";
 options.forEach(card=>{
  const b=document.createElement("button");
  /* Viền + nhãn góc theo bậc đã chốt của chính thẻ: lượt
     không phải rương giữ phẩm chất gốc, rương thật hiện bậc
     được gán lúc mở, thẻ gốc cao hơn bậc gán giữ khung gốc.
     Không nhuộm cả 3 thẻ thành rank rương. */
  const rarityKey=cardRarityKey(card);
  b.className="card r-"+rarityKey;
  /* 0.1.102 (Ngài chốt): viền màu phẩm chất + nhãn phẩm chất
     rõ ngay trên thẻ; không chữ thừa ngoài tên phẩm chất */
  b.innerHTML='<span class="card-icon"><img alt=""></span><h3></h3><p></p>'+
   '<ul class="statlines"></ul><span class="lv"></span>';
  /* góc trên bên trái: chữ phẩm chất đúng màu, hơi nghiêng;
     thẻ Thường không ghi gì (Ngài chốt); không dòng Phân cấp */
  if(rarityKey!=="common"){
   const corner=document.createElement("span");
   corner.className="rarity-corner rarity-"+rarityKey+
    ((rarityKey==="legend"||rarityKey==="mythic")
     ?" rarity-long":"");
   corner.textContent=trSource({rare:"Hiếm",epic:"Sử Thi",
    legend:"Huyền Thoại",mythic:"Thần Thoại"}[rarityKey]||rarityKey);
   b.appendChild(corner);
  }
  b.querySelector("h3").innerHTML=kwHTML(card.title);
  b.querySelector("p").innerHTML=kwHTML(shortCardDesc(card));
  /* không ghi skill/kỹ năng/Tiến hoá cấp 10 lên thẻ (Ngài chốt) */
  b.querySelector(".lv").textContent="";
  b.querySelector(".lv").classList.add("hidden");
  const ul=b.querySelector(".statlines");
  cardStatLines(card).forEach(line=>{
   const li=document.createElement("li");
   li.innerHTML="<span></span><b></b>";
   if(line[2])li.querySelector("b").className=line[2];
   li.querySelector("span").innerHTML=kwHTML(line[0]);
   li.querySelector("b").innerHTML=kwHTML(line[1]);
   ul.appendChild(li);
  });
  /* thẻ Tướng hiện đúng hình assets mốc cấp ĐÍCH:
     gọi mới/nâng tới Lv9 dạng thường, tới Lv10+ Tiến hoá */
  const cardImg=b.querySelector("img");
  if(card.kind==="minion"){
   cardImg.className="evo-img";
   const mMax=typeof minionMaxLevel==="function"?minionMaxLevel(card.def):10;
   const targetLv=Math.min(mMax,(card.level||0)+Math.max(1,card.gain||1));
   cardImg.src=assetURL(minionEvoAsset(card.def.id,targetLv));
  }else if(card.kind==="tower"||card.kind==="restore"||
   card.kind==="restoreAll"){
   /* thẻ tháp/khôi phục hiện đúng ảnh tháp mới theo cấp đích,
      không còn icon SVG tháp cũ (0.1.94) */
   const targetLv=card.kind==="tower"
    ?(card.level||0)+(card.gain||1)
    :(card.broken?card.broken.level:
     (card.brokenList&&card.brokenList[0]
      ?card.brokenList[0].level:1));
   cardImg.className="evo-img tower-img tower-t"+(targetLv>=10?3:1);
   cardImg.src=assetURL(towerAssetPath(card.def.id,targetLv));
  }else{
   cardImg.className="power-img";
   cardImg.src=assetURL("assets/icons/"+(card.kind==="power"?(card.def.iconId||card.def.id):
    (card.kind==="restore"||card.kind==="restoreAll"?"tower":card.kind)+"-"+card.def.id)+".svg");
  }
  if(rarityKey==="legend"||rarityKey==="mythic")fx("ui/loot-beam",CX,CY-60,{scale:1.4,layer:3});
  b.addEventListener("click",()=>chooseCard(card,context,b));
  wrap.appendChild(b);
 });
 $("levelup").classList.remove("hidden");
 syncChestLockUI();
 if(context==="start"&&typeof onboardOnStartCardsOpened==="function")onboardOnStartCardsOpened();
 fxPool("card",CX,CY-90,{scale:1.3,layer:3});
 sfx("level");
 if(G.bot)setTimeout(()=>{
  const score=o=>{
   const g=o.gain||1;
   if(o.kind==="power")return (["mouseDmg","skillDmg","mouseSpeed","towerDmg","minionDmg"].includes(o.def.key)?60:34)+g*6;
   if(o.level>0)return 52+g*6;
   return (o.kind==="tower"?44:40)+g*6;
  };
  const usable=options.filter(o=>!(o.kind==="minion"&&
   !G.minions[o.def.id]&&
   Object.keys(G.minions).length>=G.minionCap));
  const c=(usable.length?usable:options).slice()
   .sort((a,b)=>score(b)-score(a))[0];
  chooseCard(c,context);
 },60);
}
function chooseCard(card,context,btnEl){
 if(chestInteractionLocked())return;
 if(typeof onboardOnStartCardChosen==="function")onboardOnStartCardChosen();
 if(G&&G.banMode){
  selectCardToBan(card,context,btnEl);
  return;
 }
 if($("levelup").classList.contains("hidden"))return;
 /* CHỐT CHẶN LÚC BẤM THẺ (0.1.93): thẻ khôi phục/thẻ tháp
    đã hết hiệu lực (tháp đã dựng lại, vỡ lại lần khác, hết
    ô trống, tháp đang vỡ mà thẻ là xây mới Lv1-2) thì làm
    mới bộ thẻ ngay, không mất lượt, không xây sai cấp. */
 if(card.kind==="restore"||card.kind==="restoreAll"||
  card.kind==="tower"){
  const brokenNow=(G.brokenTowers||[])
   .filter(b=>!G.towers[b.def.id]);
  let valid=true;
  if(card.kind==="restore")
   valid=brokenNow.includes(card.broken)&&freeSlots().length>=1;
  else if(card.kind==="restoreAll"){
   const list=card.brokenList||[];
   valid=list.length>0&&freeSlots().length>=list.length&&
    list.every(b=>brokenNow.includes(b));
  }else if(brokenNow.some(b=>b.def.id===card.def.id))
   valid=false;
  else if(card.level>0&&!G.towers[card.def.id])valid=false;
  else if(!card.level&&!G.towers[card.def.id]&&
   freeSlots().length<1)valid=false;
  if(!valid){
   renderCardOptions(lastCardOptions||[card],context);
   sfx("click");return;
  }
 }
 /* thẻ Tướng mới trong bộ thẻ đã hiện mà nay đã đủ trần Tướng
    (khởi đầu 4): không cho chọn, giữ nguyên lượt để chọn thẻ
    khác, không mất thẻ oan và không vượt trần */
 if(card.kind==="minion"&&!G.minions[card.def.id]&&
  Object.keys(G.minions).length>=G.minionCap){
  $("lvHint").textContent=tr("CARD_HERO_CAP",{n:G.minionCap});
  $("lvHint").classList.remove("hidden");
  sfx("click");return;
 }
 /* thẻ bẫy ĐÃ ĐẶT cùng loại là thẻ NÂNG CẤP: nâng trực tiếp
    đoạn cấp thấp nhất ngay khi bấm thẻ, tuyệt đối không bắt
    chọn hướng sinh bẫy mới (sửa 0.1.31: bẫy Băng Lv2 từng bắt
    chọn vị trí như đặt bẫy mới) */
 if(card.kind==="power"&&card.def.key==="trap"){
  const own=placedTrapSectors(card.def.val)
   .sort((a,b)=>a.level-b.level)[0];
  if(own){
   applyCard(card,own.sector);
   finishPick();
   return;
  }
 }
 /* thẻ bẫy chưa đặt loại này: hiện 4 đoạn cung giữa hai đường
    (chừa trống ở mép đường, tối đa 4 bẫy một trận), người chơi
    tự bấm góc muốn đặt như đặt tháp (hủy được, chọn thẻ khác) */
 if(card.kind==="power"&&card.def.key==="trap"&&!G.bot){
  G.placing={card,context,trap:true};
  G.state="placing";
  $("levelup").classList.add("hidden");
  $("placeText").textContent=tr("PLACE_CHOOSE_TRAP",
   {name:card.def.name});
  $("placeBar").classList.remove("hidden");
  syncPlacingCursor();
  sfx("click");
  return;
 }
 /* xây tháp mới: cho người chơi bấm chọn ô trống để xây (hủy được) */
 if(card.kind==="tower"&&!G.towers[card.def.id]&&freeSlots().length&&!G.bot){
  G.placing={card,context};
  G.state="placing";
  $("levelup").classList.add("hidden");
  $("placeText").textContent=tr("PLACE_CHOOSE_TOWER",
   {name:card.def.name});
  $("placeBar").classList.remove("hidden");
  syncPlacingCursor();
  sfx("click");
  return;
 }
 applyCard(card);
 finishPick();
}
/* bấm vào ô sáng để xây tháp, hoặc bấm hướng để đặt bẫy;
   bấm chỗ khác không sao */
function placeTowerAt(x,y){
 if(!G||G.state!=="placing"||!G.placing)return false;
 if(G.placing.trap){
  const sector=trapSectorPick(x,y);
  if(sector==null)return false;
  applyCard(G.placing.card,sector);
 }else{
  const target=nearestFreeSlot(x,y);
  if(!target)return false;
  applyCard(G.placing.card,target.slot);
 }
 G.placing=null;
 $("placeBar").classList.add("hidden");
 syncPlacingCursor();
 finishPick();
 return true;
}
function cancelPlacing(){
 if(!G||G.state!=="placing")return;
 G.placing=null;
 $("placeBar").classList.add("hidden");
 G.state=lastCardContext==="start"?"pick":"levelup";
 syncPlacingCursor();
 $("levelup").classList.remove("hidden");
 if(lastCardOptions)renderCardOptions(lastCardOptions,lastCardContext);
 sfx("click");
}
function finishPick(){
 if(pickMode==="reward"){
  /* rương đang mở đã rời hàng chờ từ lúc mở; chọn xong chỉ đóng
     rương đó, các rương đang chờ giữ nguyên số lượng */
  G.openChest=null;
  syncRewardQueue();
 }else G.pendingPicks--;
 $("levelup").classList.add("hidden");
 $("levelup").classList.remove("chest-lock");
 if(G.pausedFlag){
  /* vẫn đang pause: giữ nguyên trạng thái pause, không tự
     chạy lại; lượt chọn thẻ còn lại chờ tới khi resume */
  G.state="paused";syncPlacingCursor();updateRewardBtn();updateHud();
  return;
 }
 if(pickMode==="immediate"&&G.pendingPicks>0){openLevelUp();return}
 resumeAfterPick();
}
/* Chạy tiếp sau khi chọn thẻ: đơn vị vừa lên Lv10 được giới
   thiệu trước (dừng game 3,5 giây/đơn vị, xếp hàng nếu nhiều
   đơn vị), giới thiệu xong mới vào trận và Boss mới xuất
   hiện nếu đã tới wave Boss (v0.2.42). */
function resumeAfterPick(){
 if(typeof startUnitIntroQueue==="function"&&
    startUnitIntroQueue(resumeAfterUnitIntro))return;
 resumeAfterUnitIntro();
}
function resumeAfterUnitIntro(){
 if(!G||G.over||G.pausedFlag)return;
 G.state="playing";
 syncPlacingCursor();
 updateRewardBtn();
 if(G.stageIntroPending){
  G.stageIntroPending=false;
  if(typeof currentStageAnnouncement==="function")
   banner(currentStageAnnouncement(),3200);
 }
 if(G.bossIntroPendingDef&&G.boss&&!G.boss.dead){
  const pDef=G.bossIntroPendingDef;
  G.bossIntroPendingDef=null;
  if(typeof startBossIntro==="function"&&startBossIntro(pDef)){
   updateHud();return;
  }
 }
 if(G.wave>=10&&!G.bossIntroDone){
  G.bossIntroDone=true;
  healTower(percentOfInt(G.maxHp,80));
  for(const id in G.minions){const m=G.minions[id];if(m.alive)m.hp=m.maxHp}
  spawnBoss();
 }
 updateHud();
 maybeAutoOpenChest();
}
