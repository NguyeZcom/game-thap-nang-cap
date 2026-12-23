/* ============================================================
   15-hud-card-ui.js — HUD, thanh skill, nút chọn phần thưởng, màn hình chọn thẻ nhiều dòng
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
  b.title="Thần Thông "+s.name+" — "+(tempLocked?"Tạm khóa. ":s.desc+" ")+"(phím "+s.key+")";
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
function updateHud(){updateRewardBtn();
 if(!G)return;
 $("hpfill").style.width=clamp(G.hp/G.maxHp*100,0,100)+"%";
 $("hptext").textContent=Math.ceil(G.hp)+"/"+G.maxHp+(G.shield>0?" +"+Math.ceil(G.shield):"");
 $("lvtext").textContent=G.level;
 $("xpfill").style.width=clamp(G.xp/G.xpNext*100,0,100)+"%";
 $("wavetext").textContent=G.stage+" · "+G.wave;
 $("timetext").textContent=fmtT(G.time);
 $("goldtext").textContent=fmtBig(G.goldRun||0);
 $("killtext").textContent=fmtN(G.kills);
 /* giản lược A lên B toàn bộ (0.1.31): HUD chỉ hiện số hiện
    có, không lộ giới hạn tối đa kiểu 2/12 */
 $("miniontext").textContent=Object.keys(G.minions).length;
 if($("towertext"))$("towertext").textContent=
  Object.keys(G.towers).length;
 /* tooltip cụm số gọn: hover/chạm mới đọc, ghi số đầy đủ */
 $("tipTime").textContent="Thời gian trong trận: "+fmtT(G.time);
 $("tipGold").textContent="Vàng nhặt trong trận: "+fmtN(G.goldRun||0);
 $("tipKill").textContent="Quái đã hạ: "+fmtN(G.kills);
 $("tipMinion").textContent="Tướng hiện có: "+
  Object.keys(G.minions).length;
 if($("tipTower"))$("tipTower").textContent="Tháp phụ hiện có: "+
  Object.keys(G.towers).length;
 /* chỉ số May Mắn hiện ngay trên HUD: cấp Rương May Mắn
    0–10, tooltip ghi tỉ lệ rương Tím/Vàng hiện tại */
 const luck=chestLuckLevel();
 if($("lucktext"))$("lucktext").textContent=luck;
 /* May Mắn không lộ tỉ lệ hay tổng cấp: chỉ ghi cấp hiện tại */
 if($("tipLuck"))$("tipLuck").textContent="May Mắn "+luck;
 if(G.boss&&!G.boss.dead){
  /* hai thanh riêng: giáp thép xanh trên, máu tím dưới */
  $("bossarmorfill").style.width=clamp(
   (G.boss.armor||0)/Math.max(1,G.boss.maxArmor||1)*100,0,100)+"%";
  $("bossfill").style.width=clamp(G.boss.hp/G.boss.maxHp*100,0,100)+"%";
  $("bossname").textContent="Pha "+(G.boss.phase||1);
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
/* ---------------- CHỌN THẺ ---------------- */
/* mỗi chỉ số một dòng riêng: [nhãn, giá trị] */
function rateLabel(rate){
 if(rate<=0.5)return "Rất nhanh";
 if(rate<=0.9)return "Nhanh";
 if(rate<=1.6)return "Vừa";
 if(rate<=2.4)return "Chậm";
 return "Rất chậm";
}
function cardStatLines(card){
 const d=card.def,lv=card.level||0,gain=Math.max(1,card.gain||1);
 const rarity=RARITY_VN[card.rarity]||card.rarity;
 if(card.kind==="tower"){
  const curLv=Math.max(1,lv);
  const nextLv=Math.min(TOWER_MAX_LEVEL,lv+gain);
  const lines=[["Cấp",lv?lv+" → "+nextLv:"mới Lv"+nextLv],
   ["Sát thương",d.dmg
    ?(lv?fmtN(towerDamageFor(d,curLv))+" → ":"")+
      fmtN(towerDamageFor(d,nextLv))+" / đòn":"Hỗ trợ",
    d.dmg?(d.dmgType==="physical"?"dmg-phys":d.dmgType==="mixed"?"dmg-mixed":"dmg-magic"):""],
   ["Tầm bắn",(lv?fmtN(towerRangeFor(d,curLv))+" → ":"")+
    fmtN(towerRangeFor(d,nextLv))],
   ["Tốc độ bắn",rateLabel(d.rate)],
   ["Máu",(lv?fmtN(subTowerMaxHp(d,curLv))+" → ":"")+
    fmtN(subTowerMaxHp(d,nextLv))]];
  /* tháp mặc định không Giáp (0.1.75): chỉ hiện dòng Giáp
     khi đã nâng nút Giáp trong cây */
  if(subTowerMaxArmor(d,nextLv)>0)
   lines.push(["Giáp",(lv?fmtN(subTowerMaxArmor(d,curLv))+" → ":"")+
    fmtN(subTowerMaxArmor(d,nextLv))]);
  lines.push(["Phân cấp",unitTier(d).name,"rarity-"+unitTierKey(d)]);
  if(d.canFly)lines.push(["Đánh quái bay","Có"]);
  if(lv>=5&&d.hidden5)lines.push(["Tính năng ẩn",
   shortCardText(d.hidden5.replace(/^Lv5 ẩn: /,""),34)]);
  if(lv>=9&&d.hidden10)lines.push(["Cấp 10",
   shortCardText(d.hidden10.replace(/^Lv10: /,""),34)]);
  else if(d.evo)lines.push(["Cấp 10",d.evo.name]);
  return lines;
 }
 if(card.kind==="restore"||card.kind==="restoreAll"){
  const list=card.kind==="restoreAll"?(card.brokenList||[]):[card.broken];
  const rebuildLv=b=>typeof restoreRebuildLevel==="function"
   ?restoreRebuildLevel(b):b.level;
  /* mỗi tháp/mỗi chỉ số một dòng riêng (0.1.59), không dồn
     danh sách tháp vào một hàng */
  const lines=[];
  list.forEach(b=>{
   lines.push([b.def.name,"Lv"+rebuildLv(b)]);
   lines.push(["Sát thương",b.def.dmg
    ?fmtN(towerDamageFor(b.def,rebuildLv(b)))+" / đòn":"Hỗ trợ"]);
   lines.push(["Máu",fmtN(subTowerMaxHp(b.def,rebuildLv(b)))]);
   if(subTowerMaxArmor(b.def,rebuildLv(b))>0)
    lines.push(["Giáp",fmtN(subTowerMaxArmor(b.def,rebuildLv(b)))]);
  });
  lines.push(["Phân cấp",unitTier(card.def).name,
   "rarity-"+unitTierKey(card.def)]);
  return lines;
 }
 if(card.kind==="minion"){
  const curLv=Math.max(1,lv);
  const nextLv=Math.min(minionMaxLevel(),lv+gain);
  const lines=[["Cấp",lv?lv+" → "+nextLv:"mới Lv"+nextLv],
   ["Máu",(lv?fmtN(minionMaxHp(d,curLv))+" → ":"")+
    fmtN(minionMaxHp(d,nextLv))],
   ["Giáp",(lv?fmtN(minionMaxArmor(d,curLv))+" → ":"")+
    fmtN(minionMaxArmor(d,nextLv))],
   ["Sát thương",d.dmg
    ?(lv?fmtN(minionDamageFor(d,curLv))+" → ":"")+
      fmtN(minionDamageFor(d,nextLv))+" / đòn":"Hồi máu",
    d.dmg?(d.dmgType==="physical"?"dmg-phys":d.dmgType==="mixed"?"dmg-mixed":"dmg-magic"):""],
   ["Tốc độ đánh",rateLabel(d.rate)],
   ["Tầm đánh",fmtN(d.range)]];
  lines.push(["Phân cấp",unitTier(d).name,"rarity-"+unitTierKey(d)]);
  if(d.skill){
   lines.push(["Skill",d.skill.name]);
   lines.push(["Hồi chiêu skill",d.skill.cd+"s"]);
  }
  if(nextLv>=minionMaxLevel()&&d.evo)lines.push(["Tiến hoá",d.evo.name]);
  return lines;
 }
 const lines=[];
 const pctLine=(label,curPercent,p)=>{
  lines.push([label,fmtBaseTotal(curPercent)+" → "+
   fmtBaseTotal(Number(curPercent)+p)]);
 };
 switch(d.key){
  case "mouseDmg": {
   /* thẻ chuột cộng trước chuỗi cấp Xưởng trong công thức thật,
      nên dự báo phải tính lại toàn bộ bằng statValueAt, không
      cộng thẳng lên sát thương hiện tại */
   const nextRc=Object.assign({},G.cardMul,
    {mouseDmgPicks:(G.cardMul.mouseDmgPicks||0)+gain});
   const nextDmg=statValueAt(statDef("dmg"),statLv("dmg"),
    {rc:nextRc,inRun:true,subTowerHpPicks:G.subTowerHpPicks||0});
   lines.push(["Sát thương chuột",fmtN(G.mouseDmgExact)+" → "+
    fmtN(nextDmg)+" / đòn","dmg-magic"]);break}
  case "mouseRadius":
   lines.push(["Phạm vi vòng chuột",fmtN(G.mouseRadius)+" → "+
    fmtN(G.mouseRadius+16*gain)]);break;
  case "mouseSpeed":{
   const fmtRate=x=>(Math.round(x*10)/10).toString().replace(".",",");
   lines.push(["Tốc độ đánh chuột",fmtRate(G.mouseHitsPerSec||2)+
    " → "+fmtRate(Math.min(5,(G.mouseHitsPerSec||2)*
    (100+15*gain)/100))+" đòn/giây"]);break}
  case "crit":
   lines.push(["Tỉ lệ chí mạng",fmtN(G.critChancePercent)+"% → "+
    fmtN(Math.min(85,G.critChancePercent+12*gain))+"%"]);
   lines.push(["Sát thương chí mạng",fmtN(G.critPercent)+"%"]);break;
  case "skillDmg": {
   pctLine("Sát thương skill 1–5",G.skillDmgPercent,25*gain);
   const nextPercent=Number(G.skillDmgPercent)+25*gain;
   SKILLS.forEach(sk=>{
    lines.push([sk.name,
     fmtN(skillDamage(SKILL_BASE_DMG[sk.id],sk.id))+
     " → "+fmtN(skillDamage(SKILL_BASE_DMG[sk.id],sk.id,nextPercent)),
     sk.dmgType==="physical"?"dmg-phys":"dmg-magic"]);
   });
   break}
  case "towerHp":
   lines.push(["Máu lâu đài",fmtN(G.maxHp)+" → "+fmtN(G.maxHp+60*gain)]);
   lines.push(["Máu tháp phụ",fmtBaseTotal(G.towerHpPercent)+" → "+
    fmtBaseTotal(G.towerHpPercent+10*gain)]);
   lines.push(["Máu Tướng","≥ 1/2 tháp cùng cấp"]);
   lines.push(["Hồi máu ngay",fmtN(120*gain)]);break;
  case "regen":
   lines.push(["Hồi máu lâu đài",fmtN(G.regen)+" → "+
    fmtN(G.regen+4*gain)+" /giây"]);break;
  case "shield":
   lines.push(["Trạng thái khiên",castleShieldUnlocked()
    ?"Đã mở":"Mở mới"]);
   lines.push(["Khiên tối đa",fmtN(castleShieldMax())+" → "+
    fmtN(castleShieldMax()+50*gain)]);
   lines.push(["Khiên hiện tại",fmtN(G.shield)+" → "+
    fmtN(G.shield+50*gain)]);break;
  case "xpGain": {
   /* bước +20% EXP nằm trước bước nam châm trong công thức thật,
      dự báo tính lại toàn bộ bằng statValueAt */
   const nextRc=Object.assign({},G.cardMul,
    {xpPicks:(G.cardMul.xpPicks||0)+gain});
   const nextXp=statValueAt(statDef("xp"),statLv("xp"),
    {rc:nextRc,inRun:true,subTowerHpPicks:G.subTowerHpPicks||0});
   lines.push(["EXP nhận được",fmtBaseTotal(G.xpPercent)+" → "+
    fmtBaseTotal(nextXp)]);
   break}
  case "goldGain":
   pctLine("Vàng quái rơi",G.goldPercent,25*gain);
   lines.push(["Nhận ngay",fmtN(40*gain)+" vàng"]);break;
  case "chain":
   lines.push(["Sét lan từ chuột",fmtN(G.chainChancePercent||0)+"% → "+
    fmtN(Math.min(90,(G.chainChancePercent||0)+25*gain))+"% cơ hội"]);break;
  case "burn":lines.push(["Đốt cháy quái","3 giây"]);break;
  case "freeze":
   lines.push(["Đóng băng quái",fmtN(G.freezeChancePercent||0)+"% → "+
    fmtN(Math.min(60,(G.freezeChancePercent||0)+15*gain))+"% cơ hội"]);break;
  case "towerDmg": {
   pctLine("Sát thương tháp phụ",G.towerDmgPercent,20*gain);
   /* kèm máu tháp phụ cùng 20 điểm %, dự báo bằng đúng công thức */
   const nextRc=Object.assign({},G.cardMul,
    {towerDmgPicks:(G.cardMul.towerDmgPicks||0)+gain});
   const nextHp=statValueAt(statDef("subHp"),statLv("subHp"),
    {rc:nextRc,inRun:true,subTowerHpPicks:G.subTowerHpPicks||0});
   lines.push(["Máu tháp phụ",fmtBaseTotal(G.towerHpPercent)+
    " → "+fmtBaseTotal(nextHp)]);
   lines.push(["Máu Tướng","≥ 1/2 tháp cùng cấp"]);
   break}
  case "castleBow": {
   const cur=castleBowStats(G.castleBowLevel||1);
   const nxt=castleBowStats((G.castleBowLevel||1)+gain);
   lines.push(["Cung Lâu Đài","cấp "+cur.level+" → "+nxt.level]);
   lines.push(["Sát thương cung",fmtN(cur.dmg)+" → "+fmtN(nxt.dmg)+" / mũi","dmg-phys"]);
   lines.push(["Số mũi tên",cur.arrows+" / lượt"]);
   lines.push(["Tầm bắn cung",fmtN(cur.range)+" → "+fmtN(nxt.range)]);
   lines.push(["Tốc độ bắn","mỗi "+fmtN(cur.rate*10)/10+" → "+
    fmtN(nxt.rate*10)/10+" giây"]);
   break}
  case "minionDmg": {
   pctLine("Sát thương tướng",G.minionDmgPercent,20*gain);
   const nextRc=Object.assign({},G.cardMul,
    {minionHpBonusPicks:(G.cardMul.minionHpBonusPicks||0)+gain});
   const nextHp=statValueAt(statDef("minionHp"),statLv("minionHp"),
    {rc:nextRc,inRun:true,subTowerHpPicks:G.subTowerHpPicks||0});
   lines.push(["Máu của tướng",fmtBaseTotal(G.minionHpPercent)+" → "+
    fmtBaseTotal(nextHp)]);
   break}
  case "healNow":
   lines.push(["Hồi máu lâu đài",fmtN(percentOfInt(G.maxHp,Math.min(100,80*gain)))]);
   lines.push(["Hồi máu cho Tướng","100%"]);break;
  case "trap": {
   const seg=trapTypeDef(d.val);
   const placed=placedTrapSectors(d.val);
   const totalPlaced=placedTrapSectors().length;
   const dmgAt=l=>trapDmg(seg,l);
   
   /* mỗi chỉ số/mỗi đoạn một dòng riêng (0.1.59) */
   lines.push(["Đã đặt",placed.length?placed.length+" đoạn":"chưa đặt"]);
   lines.push(["Tổng bẫy",fmtN(totalPlaced)]);
   placed.forEach((p,i)=>{
    lines.push(["Đoạn "+(i+1),"Lv"+p.level]);
   });
   if(placed.length){
    /* nâng cấp trực tiếp đoạn cấp thấp nhất: hiện đúng cấp cũ
       lên cấp mới và sát thương trước/sau, không chọn hướng */
    const low=Math.min(...placed.map(p=>p.level));
    const next=Math.min(5,low+gain);
    lines.push(["Nâng cấp","Lv"+low+" → Lv"+next]);
    lines.push(["Sát thương",fmtN(dmgAt(low))+" → "+fmtN(dmgAt(next))+
     " / 0,5 giây","dmg-magic"]);
   }else{
    lines.push(["Cấp cộng","+"+gain+" cấp"]);
    lines.push(["Sát thương",fmtN(dmgAt(gain))+" / 0,5 giây","dmg-magic"]);
   }
   
   if(d.val==="ice"){
    lines.push(["Rút máu băng",
     fmtN(Math.round(skillDamage(5,null)))+" /giây"]);
    lines.push(["Thời gian rút máu","8 giây"]);
    lines.push(["Làm chậm nhẹ","20%"]);
    lines.push(["Thời gian chậm","1 giây"]);
    lines.push(["Làm chậm tối đa","28%"]);
   }else if(d.val==="fire"){
    lines.push(["Đốt máu",
     fmtN(Math.round(skillDamage(6,null)))+" /giây"]);
    lines.push(["Thời gian đốt","8 giây"]);
   }else if(d.val==="poison"){
    lines.push(["Độc rút máu",
     fmtN(Math.round(skillDamage(5,null)))+" /giây"]);
    lines.push(["Thời gian độc","10 giây"]);
    lines.push(["Đốt giáp","-4 / lần"]);
    lines.push(["Đốt giáp tối đa","24"]);
   }else if(d.val==="lightning"){
    lines.push(["Giật lan","2 quái gần"]);
    lines.push(["Sát thương giật lan","60%"]);
    lines.push(["Đốt điện",
     fmtN(Math.round(skillDamage(4,null)))+" /giây"]);
    lines.push(["Thời gian đốt điện","8 giây"]);
   }
   else if(d.val==="light")lines.push(["Xóa buff",
    "bùng "+fmtN(Math.round(skillDamage(14,null)))+" sát thương"]);
   break}
  case "nova":
   lines.push(["Sóng xung kích","mỗi 8 giây"]);
   lines.push(["Sát thương",fmtN(skillDamage(26,null)*(G.nova+gain))+" / lần","dmg-phys"]);
   break;
  case "magnet": {
   /* nam châm bị động toàn bản đồ (0.1.37): cấp 0 chưa hút,
      cấp 1-5 món xa nhất về lâu đài 8/7/6/5/4 giây, món
      gần về nhanh hơn theo khoảng cách */
   const curLv=magnetLevel(),nextLv=Math.min(5,curLv+gain);
   const secText=lv=>magnetFlySeconds(lv)>0
    ?fmtSecondsVN(magnetFlySeconds(lv))+" giây":"chưa hút";
   lines.push(["Cấp nam châm","Lv"+curLv+" → Lv"+nextLv]);
   lines.push(["Món xa nhất",
    secText(curLv)+" → "+secText(nextLv)]);
   pctLine("EXP nhận được",G.xpPercent,8*gain);
   break}
  case "subTowerHp": {
   const nextHp=statValueAt(statDef("subHp"),statLv("subHp"),
    {rc:G.cardMul,inRun:true,
     subTowerHpPicks:(G.subTowerHpPicks||0)+gain});
   lines.push(["Máu tháp phụ",fmtBaseTotal(G.towerHpPercent)+" → "+
    fmtBaseTotal(nextHp)]);
   lines.push(["Máu Tướng","≥ 1/2 tháp cùng cấp"]);
   break}
  case "repair":
   lines.push(["Sửa tháp phụ","hồi "+fmtN(130*gain)+"% máu"]);
   lines.push(["Hồi máu cho tướng","100%"]);break;
  case "minionHpCard": {
   const nextRc=Object.assign({},G.cardMul,
    {minionHpPicks:(G.cardMul.minionHpPicks||0)+gain});
   const nextHp=statValueAt(statDef("minionHp"),statLv("minionHp"),
    {rc:nextRc,inRun:true,subTowerHpPicks:G.subTowerHpPicks||0});
   lines.push(["Máu của tướng",fmtBaseTotal(G.minionHpPercent)+" → "+
    fmtBaseTotal(nextHp)]);
   break}
  case "respawn":
   lines.push(["Hồi sinh của tướng",fmtN(minionRespawnTime())+" → "+
    fmtN(Math.max(5,minionRespawnTime()-3*gain))+" giây"]);break;
  case "aegis":
   lines.push(["Trạng thái khiên",castleShieldUnlocked()
    ?"Đã mở":"Mở mới"]);
   lines.push(["Khiên tối đa",fmtN(castleShieldMax())+" → "+
    fmtN(castleShieldMax()+150*gain)]);
   lines.push(["Khiên hiện tại","hồi đầy ngay"]);break;
  case "fateHeal":
   lines.push(["Hồi máu lâu đài","đầy"]);
   lines.push(["Hồi máu tháp phụ","đầy"]);
   lines.push(["Hồi máu Tướng","đầy"]);
   lines.push(["Khiên lâu đài",castleShieldUnlocked()?"hồi đầy":"chưa mở"]);break;
  case "elementStorm":
   lines.push(["Sóng xung kích","mỗi 8 giây"]);
   lines.push(["Sét lan từ chuột","+"+(25*gain)+"%"]);
   lines.push(["Thiêu đốt từ chuột","Có"]);
   lines.push(["Đóng băng từ chuột",Math.min(60,15*gain)+"%"]);break;
  case "warlord":
   lines.push(["Tháp phụ","+"+gain+" cấp"]);
   lines.push(["Trần tháp","Lv10"]);
   lines.push(["Tướng","+"+gain+" cấp"]);
   lines.push(["Cung lâu đài","+"+gain+" cấp"]);break;
 }
 if(gain>1&&card.kind==="power")
  lines.splice(0,0,["Cấp","+"+gain]);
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
/* ----- HÀNG CHỜ RƯƠNG -----
   rewardQueue = rương ĐANG CHỜ (chưa mở). Rương đang hiện thẻ
   nằm ở G.openChest và đã rời hàng chờ ngay lúc mở, nên số rương
   chờ trên nút luôn đúng, không còn rương ma sau khi tự mở.
   Bấm ra ngoài thẻ: rương đang mở quay lại đầu hàng chờ (giữ
   nguyên 3 thẻ), chơi tiếp, bấm nút rương mở lại khi cần.
   Tự mở khi lên cấp chỉ mở đúng rương MỚI của lần lên cấp đó;
   rương chờ cũ vẫn chờ riêng, không bị mở thay. */
let chestSeq=0;
function syncRewardQueue(){
 if(!G)return;
 if(!G.rewardQueue)G.rewardQueue=[];
 G.rewardPicks=G.rewardQueue.length;
 G.rewardChest=G.rewardQueue[0]||null;
}
function queueRewardChest(source,preset,front){
 if(!G)return null;
 if(!G.rewardQueue)G.rewardQueue=[];
 let chest;
 if(preset&&preset.options){
  chest={options:preset.options,context:preset.context||"normal",
   tier:preset.tier,tierName:preset.tierName||CHEST_TIERS[preset.tier],
   duration:chestOpenDuration(preset.tier),source:source||"level"};
 }else{
  const pickIndex=G.picksDone+G.rewardQueue.length+(G.openChest?1:0);
  const context=pickIndex===0?"first":pickIndex===1?"second":"normal";
  const options=makeCardOptions(context);
  const tier=Math.max(...options.map(c=>c.tier||1));
  chest={options,context,tier,tierName:CHEST_TIERS[tier],
   duration:chestOpenDuration(tier),source:source||"level"};
 }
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
   mở chọn 1 trong 3 thẻ như rương thường. Màu rương theo bậc thẻ
   cao nhất trong 3 thẻ đã bốc sẵn lúc xuất hiện.
   Tần suất: rương đầu sau 18-24 giây, các rương sau cách nhau
   38-52 giây tính từ lúc rương trước vỡ hoặc biến mất, tối đa
   1 rương trên bản đồ, tồn tại 50 giây rồi biến mất.
   Máu rương = (110 + 45 x (wave-1)) x 1,45^(màn-1)
   x (1 + 0,3 x (bậc-1)) x (1 + 0,05 x (cấp tháp-1)), làm tròn lên. */
const MAP_CHEST_LIFE=50;
function mapChestHpFor(wave,stage,tier,level){
 return Math.ceil((110+45*(Math.max(1,wave)-1))*
  Math.pow(1.45,Math.max(1,stage)-1)*
  (1+0.3*(Math.max(1,tier)-1))*
  (1+0.05*(Math.max(1,level)-1)));
}
function spawnMapChest(){
 if(!G||G.mapChest||G.over)return null;
 const options=makeCardOptions("normal");
 const tier=Math.max(...options.map(c=>c.tier||1));
 /* vị trí ngẫu nhiên ngoài tường thành, không sát mép HUD */
 let x=CX,y=CY-220;
 for(let i=0;i<24;i++){
  x=rand(90,Math.max(120,W-90));y=rand(175,Math.max(200,H-150));
  if(Math.hypot(x-CX,y-CY)>210)break;
 }
 const hp=mapChestHpFor(G.wave,G.stage,tier,G.level);
 const chest={isChest:true,def:{id:"mapchest",name:"Rương Bản Đồ",scale:3.4},
  x,y,hp,maxHp:hp,tier,tierName:CHEST_TIERS[tier],options,
  context:"normal",life:MAP_CHEST_LIFE,totalLife:MAP_CHEST_LIFE,
  flash:0,dead:false,fly:false,boss:false,armorPercent:0,wob:rand(0,6.28)};
 G.mapChest=chest;
 fxPool("card",x,y-40,{scale:1.3,layer:3});
 fx("ui/loot-beam",x,y-30,{scale:1.2,layer:2});
 sfx("card");
 logEvent("map_chest_spawn",{detail:"rương bản đồ "+chest.tierName+
  " xuất hiện, máu "+fmtN(hp)+", wave "+G.wave+" màn "+G.stage});
 return chest;
}
function damageMapChest(chest,amount,opts){
 if(!chest||chest.dead||!Number.isFinite(amount)||amount<=0)return;
 opts=opts||{};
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
 G.mapChestTimer=rand(38,52);
 fxPool("explosions",chest.x,chest.y-24,{scale:1.2,layer:3});
 fxPool("coin",chest.x,chest.y-40,{scale:1.4,layer:3});
 fxPool("card",chest.x,chest.y-60,{scale:1.4,layer:3});
 sfx("boom");setTimeout(()=>sfx("level"),200);
 logEvent("map_chest_open",{detail:"đánh vỡ rương bản đồ "+
  chest.tierName+" ("+fmtN(chest.maxHp)+" sát thương)"});
 /* vỡ là mở ngay đúng rương này; rương đang chờ cũ vẫn chờ riêng */
 const queued=queueRewardChest("map",chest,true);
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
   logEvent("map_chest_missed",{detail:"rương bản đồ "+
    chest.tierName+" biến mất khi còn "+fmtN(Math.max(0,chest.hp))+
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
function maybeAutoOpenChest(){
 if(!G||G.over||G.pausedFlag||G.state!=="playing"||G.pendingPicks>0||
  G.chestOpening||G.openChest)return false;
 if(!save.settings.chestAuto)return false;
 syncRewardQueue();
 /* tự mở rương LÊN CẤP đang chờ, kể cả rương xếp hàng trước
    khi người chơi bật tùy chọn; chỉ trừ rương đã ẩn xuống */
 const chest=(G.rewardQueue||[]).find(c=>
  c.source==="level"&&!c.deferred);
 if(!chest)return false;
 /* mobile tự mở: khóa tương tác 2 giây tránh bấm nhầm */
 if(typeof isMobileLayout==="function"&&isMobileLayout()&&!G.bot)
  chest.lockUntil=performance.now()+CHEST_AUTO_LOCK_MS;
 else chest.lockUntil=0;
 return openRewardChest(true,chest);
}
/* ẩn rương đang mở xuống hàng chờ, chọn phần thưởng sau */
function deferRewardChest(){
 if(chestInteractionLocked())return false;
 if(!G||G.pausedFlag||pickMode!=="reward"||!G.openChest)return false;
 if($("levelup").classList.contains("hidden"))return false;
 const chest=G.openChest;
 G.openChest=null;
 chest.auto=false;chest.deferred=true;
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
 const left=G?Math.max(0,G.rerollsLeft||0):0;
 b.textContent="Thay Lòng Đổi Dạ · còn "+left+" lượt";
 b.disabled=left<=0||chestInteractionLocked();
}
function rerollCardOptions(){
 if(!G||G.over||G.pausedFlag||G.bot)return false;
 if(chestInteractionLocked())return false;
 if($("levelup").classList.contains("hidden"))return false;
 if((G.rerollsLeft||0)<=0)return false;
 const context=lastCardContext||"normal";
 let options;
 if(pickMode==="reward"){
  if(!G.openChest)return false;
  options=makeCardOptions(context,G.openChest.tier);
  options=sanitizeStaleRestoreOptions(options,context,
   G.openChest.tier);
  options=offerRestoreIfPending(options,G.openChest.tier,
   G.openChest);
  G.openChest.options=options;
 }else{
  options=makeCardOptions(context);
  options=sanitizeStaleRestoreOptions(options,context,null);
  options=offerRestoreIfPending(options,null,"immediate");
 }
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
  b.className="tier"+chest.tier;
  b.setAttribute("aria-label","Mở rương "+chest.tierName+
   " phần thưởng, đang chờ "+G.rewardPicks+" rương");
  /* số trên huy hiệu = đúng số rương đang chờ */
  $("rewardCount").textContent=G.rewardPicks;
  const rt=$("rewardTierText");rt.textContent="Rương "+chest.tierName;rt.classList.remove("hidden");
 }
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
 syncRewardQueue();updateRewardBtn();
 const instant=!!forceInstant||!!G.bot||!!save.settings.chestInstant;
 const sourceName=chest.source==="timed"?"rương 30 giây":chest.source==="map"?"rương bản đồ":chest.source==="giant"?"rương quái khổng lồ":"rương lên cấp";
 if(G.balanceLog)G.balanceLog.chests.push({
  t:Math.ceil(G.time),tier:chest.tier,tierName:chest.tierName,
  source:chest.source,duration:instant?0:chest.duration,
  options:chest.options.map(c=>c.title+" ["+(RARITY_VN[c.rarity]||c.rarity)+"]")});
 logEvent("chest_open",{detail:"mở "+sourceName+" "+chest.tierName+
  (instant?" ngay lập tức":" trong "+chest.duration+" giây")});
 if(instant){
  audioInit();sfx("card");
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
 $("chestTierName").textContent="Rương "+chest.tierName;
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
 /* âm thanh leo thang theo bậc: bậc cao rung lâu và cao trào hơn */
 audioInit();sfx("chest");
 for(let i=0;i<chest.tier+3;i++)
  setTimeout(()=>sfx(i%2?"coin":"card"),i*(chest.duration*620/(chest.tier+3)));
 setTimeout(()=>{sfx("level");sfx("boom")},chest.duration*820);
 fxPool("card",CX,CY-40,{scale:1+chest.tier*0.22,layer:3});
 if(chest.tier>=3)setTimeout(()=>{
  fxPool("card",CX,CY-60,{scale:1.4+chest.tier*0.25,layer:3});
  fxPool("coin",CX,CY-40,{scale:1.2+chest.tier*0.2,layer:3});
 },chest.duration*550);
 if(chest.tier>=4)setTimeout(()=>{
  if(save.settings.shake)G.shake=Math.max(G.shake,chest.tier>=5?8:5);
  fxPool("explosions",CX,CY-50,{scale:1.3+chest.tier*0.2,layer:3});
 },chest.duration*820);
 requestAnimationFrame(()=>stage.classList.add("opening"));
 const chestRun=G;
 setTimeout(()=>{
  overlay.classList.add("hidden");stage.classList.remove("opening");
  /* đã thoát/về menu/bắt đầu trận mới trong lúc rương đang mở:
     timeout của trận cũ không được mở thẻ vào trận mới */
  if(G!==chestRun||!G||G.over)return;
  G.chestOpening=false;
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
 const titles={start:"Chọn Thẻ Khởi Đầu",boss:"Chuẩn Bị Đánh Boss — Chọn 1 Thẻ",
  first:"Phần Thưởng Lên Cấp "+G.level,second:"Phần Thưởng Lên Cấp "+G.level,
  normal:"Chọn Phần Thưởng"};
 const rewardChest=pickMode==="reward"?G.openChest:null;
 $("lvTitle").textContent=rewardChest
  ?"Rương "+rewardChest.tierName+" — Chọn 1 Thẻ"
  :(titles[context]||titles.normal);
 /* chỉ số May Mắn + số rương chờ hiện ngay trên màn chọn thẻ */
 $("lvHint").textContent="May Mắn "+chestLuckLevel()+
  (pickMode==="reward"&&waiting>0
   ?" · Còn "+waiting+" rương đang chờ":"");
 $("lvHint").classList.remove("hidden");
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
 if(card.kind==="restore")return "Dựng lại tháp, máu đầy";
 if(card.kind==="restoreAll")return "Dựng lại mọi tháp vỡ, máu đầy";
 const byId={p_magnet:"Hút vàng + EXP về lâu đài",
  p_shield:"Mở khiên lâu đài",p_aegis:"Khiên lâu đài lớn, hồi đầy",
  p_fate:"Hồi đầy máu toàn đội",p_storm:"Sóng xung kích + sét lan",
  p_warlord:"Toàn đội lên cấp",
  p_castlebow:"Cung lâu đài mạnh hơn",
  p_towerhp:"Lâu đài + tháp cứng hơn",
  p_repair:"Sửa tháp, hồi máu Tướng",
  p_moat_ice:"Bẫy băng rút máu, chậm nhẹ",
  p_moat_fire:"Bẫy thiêu đốt quái qua",
  p_moat_poison:"Bẫy độc rút máu và Giáp",
  p_moat_lightning:"Bẫy sét: giật chuỗi, đốt điện",
  p_moat_light:"Bẫy ánh sáng: xóa buff",
  assassin:"Ám sát quái máu cao nhất",
  shieldbearer:"Máu dày, đứng trước chịu đòn cho đồng đội",
  priest:"Hồi máu Tướng + lâu đài",
  dragon:"Phun lửa hình quạt",
  golem:"Dậm đất choáng diện rộng"};
 if(card.def&&byId[card.def.id])return byId[card.def.id];
 return shortCardText(card.desc,46);
}
let lastCardOptions=null,lastCardContext=null;
function renderCardOptions(options,context){
 lastCardOptions=options;lastCardContext=context;
 const wrap=$("cards");wrap.innerHTML="";
 options.forEach(card=>{
  const b=document.createElement("button");
  b.className="card r-"+(((card.kind==="tower"||card.kind==="minion")&&
   unitTierKey(card.def)==="mythic")?"mythic":card.rarity);
  b.innerHTML='<span class="tag"></span><img alt=""><h3></h3><p></p><ul class="statlines"></ul><span class="lv"></span>';
  /* nhãn thẻ tô đúng màu phân cấp của đơn vị (Sử thi tím,
     Hiếm xanh lá, Thường xám, Huyền thoại vàng); thẻ sức
     mạnh/khôi phục tô theo bậc thẻ */
  b.querySelector(".tag").className="tag tag-"+(
   (card.kind==="tower"||card.kind==="minion")
    ?unitTierKey(card.def):card.rarity);
  b.querySelector(".tag").textContent=card.tag;
  b.querySelector("h3").innerHTML=kwHTML(card.title);
  b.querySelector("p").innerHTML=kwHTML(shortCardDesc(card));
  b.querySelector(".lv").textContent=card.lvText||"";
  b.querySelector(".lv").classList.toggle("hidden",!card.lvText);
  const ul=b.querySelector(".statlines");
  cardStatLines(card).forEach(line=>{
   const li=document.createElement("li");
   li.innerHTML="<span></span><b></b>";
   if(line[2])li.querySelector("b").className=line[2];
   li.querySelector("span").innerHTML=kwHTML(line[0]);
   li.querySelector("b").innerHTML=kwHTML(line[1]);
   ul.appendChild(li);
  });
  /* thẻ Tướng hiện đúng hình assets mốc cấp ĐÍCH (0.1.43):
     gọi mới/nâng tới Lv4 dạng thường, tới Lv5-9 lột xác I,
     tới Lv10+ lột xác II — đúng 3 ảnh Lv1/5/10 đã duyệt */
  const cardImg=b.querySelector("img");
  if(card.kind==="minion"){
   cardImg.className="evo-img";
   cardImg.src=assetURL(minionEvoAsset(card.def.id,(card.level||0)+1));
  }else{
   cardImg.src=assetURL("assets/icons/"+(card.kind==="power"?card.def.id:
    (card.kind==="restore"||card.kind==="restoreAll"?"tower":card.kind)+"-"+card.def.id)+".svg");
  }
  if(card.rarity==="legend"||card.rarity==="mythic")fx("ui/loot-beam",CX,CY-60,{scale:1.4,layer:3});
  b.addEventListener("click",()=>chooseCard(card,context));
  wrap.appendChild(b);
 });
 $("levelup").classList.remove("hidden");
 syncChestLockUI();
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
function chooseCard(card,context){
 if(chestInteractionLocked())return;
 if($("levelup").classList.contains("hidden"))return;
 /* thẻ Tướng mới trong rương chờ cũ mà nay đã đủ trần Tướng
    (khởi đầu 4): không cho chọn, giữ nguyên lượt để chọn thẻ
    khác, không mất thẻ oan và không vượt trần */
 if(card.kind==="minion"&&!G.minions[card.def.id]&&
  Object.keys(G.minions).length>=G.minionCap){
  $("lvHint").textContent="Đã đủ Tướng tối đa "+
   G.minionCap+"/"+G.minionCap+" — chọn thẻ khác";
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
  $("placeText").textContent="Chọn hướng đặt "+card.def.name;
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
  $("placeText").textContent="Chọn ô đặt "+card.def.name;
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
 G.state="playing";
 syncPlacingCursor();
 updateRewardBtn();
 if(G.wave>=10&&!G.bossIntroDone){
  G.bossIntroDone=true;
  healTower(percentOfInt(G.maxHp,80));
  for(const id in G.minions){const m=G.minions[id];if(m.alive)m.hp=m.maxHp}
  spawnBoss();
 }
 updateHud();
 maybeAutoOpenChest();
}
