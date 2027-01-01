/* ============================================================
   data/relics-data.js: Hệ thống Cổ Vật ngoài map (v0.3.1)
   - Tách riêng 2 Tab độc lập:
     1) Tab Trang Bị Cổ Vật: 1 hàng Bệ Đá ngang (mở ở 1-3/2-3/3-3/4-3),
        lưới #01..#12, dấu sao ★, màu tên theo tier, kéo thả & nhấn đúp.
     2) Tab Nâng Cấp Cổ Vật: không gian riêng với sân lắc 3 xí ngầu (3d6)
        to rõ + Chống xui (+1) + Bản sao (+2) + Tam Hoa hoàn 50%.
   - Mọi mô tả phân từng dòng riêng + tô màu chỉ số (KHÔNG wall of text).
   ============================================================ */
"use strict";

const RELIC_RARITY_META={
 common:{label:"Thường"},
 rare:{label:"Hiếm"},
 epic:{label:"Sử Thi"},
 legend:{label:"Huyền Thoại"}
};

function relicStepBonusPct(lv,maxLv){
 const m=Math.max(2,Math.floor(Number(maxLv)||5));
 const l=clamp(Math.floor(Number(lv)||0),0,m);
 if(l<=1)return 0;
 if(l>=m)return (m-2)*5+10;
 return (l-1)*5;
}
function sharedFateStats(lv){
 const extra=relicStepBonusPct(lv,5);
 return {hpPct:10+extra,ratePct:10+extra};
}

const RELICS=[
 {
  num:"01",id:"relic_shared_fate",
  name:"Đồng Cam Cộng Khổ",
  img:"assets/baucua/lau-dai.webp",
  rarity:"rare",maxLevel:5,starter:true,
  costs:[
   {coins:0,gems:0,shards:0},
   {coins:280000,gems:18000,shards:12},
   {coins:520000,gems:34000,shards:22},
   {coins:920000,gems:60000,shards:36},
   {coins:1650000,gems:105000,shards:56}
  ],
  linesForLevel(lv){
   const st=sharedFateStats(Math.max(1,lv||1));
   return [
    {t:"note",s:"Kích hoạt sau <b>60 giây</b> đầu trận (khi có ≥ <b>2 Tháp</b>)"},
    {t:"pos",s:"Liên kết 2 Tháp: <b>+"+st.hpPct+"% Máu & Giáp</b> tối đa, <b>+"+st.ratePct+"% Tốc Đánh</b>"},
    {t:"neg",s:"Dùng chung bể Máu/Giáp · cạn bể là <b>cả 2 Tháp cùng vỡ</b>"},
    {t:"note",s:"Thăng sao: mỗi cấp <b>+5%</b> · riêng cấp cuối 5★ <b>+10%</b> (tối đa <b>+35% Máu/Giáp</b>, <b>+35% Tốc</b>)"}
   ];
  }
 },
 {
  num:"02",id:"relic_vanguard_tower",
  name:"Trụ Tiên Phong",
  img:"assets/baucua/thap-anh-sang.webp",
  rarity:"epic",maxLevel:3,starter:false,
  costs:[
   {coins:180000,gems:12000,shards:10},
   {coins:680000,gems:45000,shards:26},
   {coins:2200000,gems:150000,shards:58}
  ],
  lines:[
   {t:"pos",s:"Tháp đặt mới lần đầu tự <b>+1 cấp sẵn</b>"},
   {t:"pos",s:"Nhận ngay <b>4 giây bất tử</b> khi đặt mới"},
   {t:"note",s:"Phạm vi: <b>1★</b> Thường · <b>2★</b> Hiếm · <b>3★</b> Sử Thi"}
  ]
 },
 {
  num:"03",id:"relic_tower_evo",
  name:"Cổ Vật Tiến Hoá Tháp",
  img:"assets/baucua/lau-dai.webp",
  rarity:"rare",maxLevel:3,starter:false,migratedFromNode:"n221",
  costs:[
   {coins:250000,gems:18000,shards:15},
   {coins:950000,gems:65000,shards:35},
   {coins:3500000,gems:240000,shards:75}
  ],
  lines:[
   {t:"pos",s:"Tháp xây mới tự <b>+1 cấp khởi điểm</b> (cộng dồn với Trụ Tiên Phong, giữ trần Lv10)"},
   {t:"note",s:"Phạm vi: <b>1★</b> Thường · <b>2★</b> Hiếm · <b>3★</b> Sử Thi"}
  ]
 },
 {
  num:"04",id:"relic_hero_evo",
  name:"Cổ Vật Tiến Hoá Tướng",
  img:"assets/relics/crown.webp",
  rarity:"rare",maxLevel:3,starter:false,migratedFromNode:"n312",
  costs:[
   {coins:250000,gems:18000,shards:15},
   {coins:950000,gems:65000,shards:35},
   {coins:3500000,gems:240000,shards:75}
  ],
  lines:[
   {t:"pos",s:"Tướng gọi mới tự <b>+1 cấp khởi điểm</b> (cộng dồn với Tướng Tiên Phong, giữ trần Lv10)"},
   {t:"note",s:"Phạm vi: <b>1★</b> Thường · <b>2★</b> Hiếm · <b>3★</b> Sử Thi"}
  ]
 },
 {
  num:"05",id:"relic_crown_lord",
  name:"Vương Miện Thống Lĩnh",
  img:"assets/relics/crown.webp",
  rarity:"epic",maxLevel:5,starter:false,
  costs:[
   {coins:420000,gems:28000,shards:18},
   {coins:680000,gems:44000,shards:28},
   {coins:1100000,gems:70000,shards:42},
   {coins:1800000,gems:115000,shards:65},
   {coins:2900000,gems:185000,shards:95}
  ],
  linesForLevel(lv){
   const ex=relicStepBonusPct(lv,5);
   return [
    {t:"pos",s:"Toàn bộ Tướng <b>+"+(35+ex)+"% Sát Thương</b> & <b>+"+(25+ex)+"% Tốc Đánh</b>"},
    {t:"pos",s:"Giảm <b>40%</b> thời gian hồi sinh Tướng"},
    {t:"neg",s:"Giảm <b>-2 ô Tháp phụ</b> (tối thiểu còn 1 ô)"}
   ];
  }
 },
 {
  num:"06",id:"relic_kingdom_shield",
  name:"Khiên Vương Quốc",
  img:"assets/relics/shield.webp",
  rarity:"rare",maxLevel:5,starter:false,
  costs:[
   {coins:320000,gems:20000,shards:14},
   {coins:540000,gems:34000,shards:22},
   {coins:900000,gems:58000,shards:34},
   {coins:1500000,gems:95000,shards:52},
   {coins:2400000,gems:150000,shards:78}
  ],
  linesForLevel(lv){
   const ex=relicStepBonusPct(lv,5);
   return [
    {t:"pos",s:"Cung Lâu Đài <b>+2 mũi tên</b> & <b>+"+(35+ex)+"% Sát Thương</b>"},
    {t:"pos",s:"Lâu Đài giảm <b>"+Math.min(50,25+Math.round(ex/2))+"%</b> sát thương nhận vào"},
    {t:"neg",s:"Tốc độ di chuyển Tướng <b>-15%</b>"}
   ];
  }
 },
 {
  num:"07",id:"relic_thunder_glove",
  name:"Găng Tay Thiên Lôi",
  img:"assets/baucua/golem.webp",
  rarity:"epic",maxLevel:5,starter:false,
  costs:[
   {coins:380000,gems:24000,shards:16},
   {coins:620000,gems:40000,shards:25},
   {coins:1020000,gems:65000,shards:38},
   {coins:1680000,gems:108000,shards:58},
   {coins:2700000,gems:172000,shards:86}
  ],
  linesForLevel(lv){
   const ex=relicStepBonusPct(lv,5);
   return [
    {t:"pos",s:"Vòng chuột mở rộng <b>+"+(30+ex)+"%</b>"},
    {t:"pos",s:"Tỉ lệ kích hoạt Thiên Thủ & Thiên Định Kiếm <b>×"+(1.8+ex/100).toFixed(2).replace(".",",")+"</b>"},
    {t:"neg",s:"Tháp phụ giảm <b>-12% Sát Thương</b>"}
   ];
  }
 },
 {
  num:"08",id:"relic_resonance_forge",
  name:"Lò Luyện Cộng Hưởng",
  img:"assets/baucua/thap-ho-den.webp",
  rarity:"epic",maxLevel:5,starter:false,
  costs:[
   {coins:450000,gems:30000,shards:20},
   {coins:740000,gems:48000,shards:30},
   {coins:1200000,gems:78000,shards:46},
   {coins:1950000,gems:125000,shards:70},
   {coins:3100000,gems:200000,shards:105}
  ],
  linesForLevel(lv){
   const ex=relicStepBonusPct(lv,5);
   return [
    {t:"pos",s:"Sát thương Cộng Hưởng & Bẫy <b>+"+(45+ex)+"%</b>"},
    {t:"pos",s:"Giảm <b>"+Math.min(50,25+Math.round(ex/2))+"%</b> thời gian hồi chiêu Cộng Hưởng"}
   ];
  }
 },
 {
  num:"09",id:"relic_king_slayer",
  name:"Lưỡi Hái Diệt Vương",
  img:"assets/relics/scythe.webp",
  rarity:"legend",maxLevel:5,starter:false,
  costs:[
   {coins:650000,gems:42000,shards:28},
   {coins:1050000,gems:68000,shards:42},
   {coins:1700000,gems:110000,shards:64},
   {coins:2750000,gems:175000,shards:96},
   {coins:4400000,gems:280000,shards:140}
  ],
  linesForLevel(lv){
   const ex=relicStepBonusPct(lv,5);
   return [
    {t:"pos",s:"Sát thương lên Boss & Tinh Anh <b>+"+(35+ex)+"%</b>"},
    {t:"pos",s:"Làm chậm tích tầng Boss Cuồng Nộ <b>"+Math.min(75,40+ex)+"%</b>"},
    {t:"neg",s:"Quái thường tăng <b>+15% Máu</b>"}
   ];
  }
 },
 {
  num:"10",id:"relic_cursed_dice",
  name:"Ấn Ký Vận May",
  img:"assets/baucua/rong.webp",
  rarity:"legend",maxLevel:5,starter:false,
  costs:[
   {coins:580000,gems:36000,shards:24},
   {coins:940000,gems:60000,shards:38},
   {coins:1520000,gems:98000,shards:56},
   {coins:2450000,gems:158000,shards:86},
   {coins:3900000,gems:250000,shards:128}
  ],
  linesForLevel(lv){
   const ex=relicStepBonusPct(lv,5);
   return [
    {t:"pos",s:"Mỗi khi mở Rương có <b>"+Math.min(85,35+ex)+"%</b> tự thăng <b>+1 bậc</b> (tới Thần Thoại)"},
    {t:"neg",s:"Toàn bộ quái tăng <b>+15% Máu</b>"}
   ];
  }
 },
 {
  num:"11",id:"relic_meo_pouch",
  name:"Rương Kho Báu Cổ",
  img:"assets/baucua/meo-nguyez.webp",
  rarity:"rare",maxLevel:5,starter:false,
  costs:[
   {coins:360000,gems:22000,shards:15},
   {coins:590000,gems:37000,shards:24},
   {coins:960000,gems:62000,shards:36},
   {coins:1580000,gems:102000,shards:54},
   {coins:2550000,gems:165000,shards:82}
  ],
  linesForLevel(lv){
   const ex=relicStepBonusPct(lv,5);
   return [
    {t:"pos",s:"Toàn trận <b>+"+(25+ex)+"% Vàng</b> & <b>+"+(20+ex)+"% Linh Thạch</b>"},
    {t:"pos",s:"Tự động hút vàng & EXP nằm đất sau <b>3 giây</b>"},
    {t:"neg",s:"Lâu Đài giảm <b>-20% Máu tối đa</b>"}
   ];
  }
 },
 {
  num:"12",id:"relic_hourglass",
  name:"Đồng Hồ Cát Ngược",
  img:"assets/relics/hourglass.webp",
  rarity:"legend",maxLevel:5,starter:false,
  costs:[
   {coins:720000,gems:48000,shards:30},
   {coins:1180000,gems:76000,shards:46},
   {coins:1900000,gems:122000,shards:70},
   {coins:3050000,gems:195000,shards:104},
   {coins:4850000,gems:310000,shards:150}
  ],
  linesForLevel(lv){
   const ex=relicStepBonusPct(lv,5);
   const sec=(5+ex/20).toFixed(2).replace(/\.00$/,"").replace(".",",");
   return [
    {t:"note",s:"Kích hoạt <b>1 lần duy nhất</b> mỗi trận khi Lâu Đài chạm <b>0 HP</b>"},
    {t:"pos",s:"Đóng băng toàn bản đồ <b>"+sec+" giây</b> & hồi ngay <b>"+(50+ex)+"% Máu Lâu Đài</b>"},
    {t:"pos",s:"Hồi sinh tức thì toàn bộ Tướng đang ngã"}
   ];
  }
 }
];

function relicDef(id){return RELICS.find(r=>r.id===id)||null}
function relicLinesHTML(def,owned,lv){
 const list=(def&&typeof def.linesForLevel==="function")?def.linesForLevel(lv||relicOwnedLevel(def.id)||1):(def&&def.lines);
 if(!owned||!def||!list)return '<div class="rl-lines"><div class="rl-line note"><span>•</span><span>Cổ vật cổ đại chưa được khai phá · Hãy tiếp tục hành trình để hữu duyên tìm thấy.</span></div></div>';
 return '<div class="rl-lines">'+list.map(l=>{
  const pfx=l.t==="pos"?"▲":l.t==="neg"?"▼":"•";
  return '<div class="rl-line '+l.t+'"><span>'+pfx+'</span><span>'+l.s+'</span></div>';
 }).join("")+'</div>';
}

const RELIC_SLOT_UNLOCKS=["1-3","2-3","3-3","4-3"];
function unlockedRelicSlots(){
 if(typeof DEBUG_MODE!=="undefined"&&DEBUG_MODE)return 4;
 if(typeof worldStageCompleted!=="function"||!worldStageCompleted("1-3"))return 0;
 let n=0;
 for(const sid of RELIC_SLOT_UNLOCKS){if(worldStageCompleted(sid))n++;}
 return clamp(n,0,4);
}
function relicsUnlocked(){
 if(typeof DEBUG_MODE!=="undefined"&&DEBUG_MODE)return true;
 return typeof worldStageCompleted==="function"&&worldStageCompleted("1-3");
}

function relicNextGainRows(def,curLv){
 if(!def||curLv>=def.maxLevel)return [];
 if(curLv<=0){
  return [{lbl:"Mở khoá Cổ Vật",cur:"Chưa mở",nxt:"1★ (Kích hoạt toàn bộ hiệu ứng nền)",delta:"100%"}];
 }
 const nxtLv=curLv+1;
 const isFinal=nxtLv>=def.maxLevel;
 const step=isFinal?"+10% (Cấp cuối)":"+5%";
 const cEx=relicStepBonusPct(curLv,def.maxLevel);
 const nEx=relicStepBonusPct(nxtLv,def.maxLevel);
 switch(def.id){
  case "relic_shared_fate":
   return [
    {lbl:"Máu & Giáp liên kết",cur:"+"+(10+cEx)+"%",nxt:"+"+(10+nEx)+"%",delta:step},
    {lbl:"Tốc đánh 2 Tháp liên kết",cur:"+"+(10+cEx)+"%",nxt:"+"+(10+nEx)+"%",delta:step}
   ];
  case "relic_vanguard_tower":
   return [{lbl:"Phạm vi Tháp +1 cấp sẵn",cur:curLv===1?"Thường":"Thường + Hiếm",nxt:nxtLv===2?"Thường + Hiếm":"Thường + Hiếm + Sử Thi",delta:"Mở thêm bậc"}];
  case "relic_tower_evo":
   return [{lbl:"Giảm cấp tiến hoá Tháp (Lv10→Lv9)",cur:curLv===1?"Thường":"Thường + Hiếm",nxt:nxtLv===2?"Thường + Hiếm":"Thường + Hiếm + Sử Thi",delta:"Mở thêm bậc"}];
  case "relic_hero_evo":
   return [{lbl:"Giảm cấp tiến hoá Tướng (Lv10→Lv9)",cur:curLv===1?"Thường":"Thường + Hiếm",nxt:nxtLv===2?"Thường + Hiếm":"Thường + Hiếm + Sử Thi",delta:"Mở thêm bậc"}];
  case "relic_crown_lord":
   return [
    {lbl:"Sát thương toàn bộ Tướng",cur:"+"+(35+cEx)+"%",nxt:"+"+(35+nEx)+"%",delta:step},
    {lbl:"Tốc đánh toàn bộ Tướng",cur:"+"+(25+cEx)+"%",nxt:"+"+(25+nEx)+"%",delta:step}
   ];
  case "relic_kingdom_shield":
   return [
    {lbl:"Sát thương Cung Lâu Đài",cur:"+"+(35+cEx)+"%",nxt:"+"+(35+nEx)+"%",delta:step},
    {lbl:"Giảm sát thương Lâu Đài nhận",cur:(25+Math.round(cEx/2))+"%",nxt:(25+Math.round(nEx/2))+"%",delta:isFinal?"+5%":"+2.5%"}
   ];
  case "relic_thunder_glove":
   return [
    {lbl:"Mở rộng vòng chuột",cur:"+"+(30+cEx)+"%",nxt:"+"+(30+nEx)+"%",delta:step},
    {lbl:"Tỉ lệ kích hoạt Thiên Thủ / Kiếm",cur:"×"+(1.8+cEx/100).toFixed(2),nxt:"×"+(1.8+nEx/100).toFixed(2),delta:step}
   ];
  case "relic_resonance_forge":
   return [
    {lbl:"Sát thương Cộng Hưởng & Bẫy",cur:"+"+(45+cEx)+"%",nxt:"+"+(45+nEx)+"%",delta:step},
    {lbl:"Giảm hồi chiêu Cộng Hưởng",cur:(25+Math.round(cEx/2))+"%",nxt:(25+Math.round(nEx/2))+"%",delta:isFinal?"+5%":"+2.5%"}
   ];
  case "relic_king_slayer":
   return [
    {lbl:"Sát thương lên Boss & Tinh Anh",cur:"+"+(35+cEx)+"%",nxt:"+"+(35+nEx)+"%",delta:step},
    {lbl:"Làm chậm Boss Cuồng Nộ",cur:(40+cEx)+"%",nxt:(40+nEx)+"%",delta:step}
   ];
  case "relic_cursed_dice":
   return [{lbl:"Tỉ lệ Rương tự thăng +1 bậc",cur:(35+cEx)+"%",nxt:(35+nEx)+"%",delta:step}];
  case "relic_meo_pouch":
   return [
    {lbl:"Vàng nhận toàn trận",cur:"+"+(25+cEx)+"%",nxt:"+"+(25+nEx)+"%",delta:step},
    {lbl:"Linh Thạch nhận toàn trận",cur:"+"+(20+cEx)+"%",nxt:"+"+(20+nEx)+"%",delta:step}
   ];
  case "relic_hourglass":
   return [
    {lbl:"Hồi Máu Lâu Đài khi cứu nguy",cur:(50+cEx)+"%",nxt:(50+nEx)+"%",delta:step},
    {lbl:"Thời gian đóng băng bản đồ",cur:(5+cEx/20).toFixed(1)+"s",nxt:(5+nEx/20).toFixed(1)+"s",delta:isFinal?"+0.5s":"+0.25s"}
   ];
  default:
   return [];
 }
}
function relicUpgradeDiffHTML(def,curLv){
 const rows=relicNextGainRows(def,curLv);
 if(!rows.length)return "";
 const title=curLv<=0?"🔓 Quyền lợi khi Mở Khoá (1★)":("📈 Chỉ số tăng khi lên "+(curLv+1)+"★");
 return '<div class="rl-upg-diff">'+
  '<div class="rl-upg-diff-ttl">'+title+'</div>'+
  rows.map(r=>'<div class="rl-upg-diff-row"><span>▲ '+r.lbl+':</span> <span class="cur">'+r.cur+'</span> <span>→</span> <span class="nxt">'+r.nxt+'</span> <span class="delta">('+r.delta+')</span></div>').join("")+
 '</div>';
}
function relicCostPillsHTML(cost){
 if(!cost)return "";
 const items=[];
 if(cost.coins)items.push({k:"coin",ic:"🪙",lbl:"Vàng",need:cost.coins,have:Math.floor(save.coins||0)});
 if(cost.gems)items.push({k:"gem",ic:"💎",lbl:"Linh Thạch",need:cost.gems,have:Math.floor(save.gems||0)});
 if(cost.shards)items.push({k:"shard",ic:"♦",lbl:"Đá Đỏ",need:cost.shards,have:Math.floor(save.shards||0)});
 return '<div class="rl-cost-row">'+items.map(it=>{
  const ok=it.have>=it.need;
  return '<span class="rl-cost-pill '+it.k+' '+(ok?"ok":"lack")+'">'+it.ic+' '+it.lbl+': <b>'+fmtN(it.need)+'</b> <span style="opacity:.78;font-size:12px">(có '+fmtN(it.have)+')</span></span>';
 }).join("")+'</div>';
}

function migrateRelicsFromSkillTree(targetSave){
 const sv=targetSave||(typeof save!=="undefined"?save:null);
 if(!sv)return false;
 let changed=false;
 if(!sv.relics||typeof sv.relics!=="object"){sv.relics={};changed=true}
 if((sv.relics.relic_shared_fate||0)<1){sv.relics.relic_shared_fate=1;changed=true}
 if(typeof DEBUG_MODE!=="undefined"&&DEBUG_MODE){
  if((sv.relics.relic_shared_fate||0)<5){sv.relics.relic_shared_fate=5;changed=true}
  if((sv.relics.relic_crown_lord||0)<3){sv.relics.relic_crown_lord=3;changed=true}
  if((sv.relics.relic_king_slayer||0)<2){sv.relics.relic_king_slayer=2;changed=true}
 }
 if(sv.skilltree&&typeof sv.skilltree==="object"){
  const old221=Math.floor(Number(sv.skilltree.n221||0));
  if(old221>0){sv.relics.relic_tower_evo=Math.max(sv.relics.relic_tower_evo||0,Math.min(3,old221));delete sv.skilltree.n221;changed=true}
  const old312=Math.floor(Number(sv.skilltree.n312||0));
  if(old312>0){sv.relics.relic_hero_evo=Math.max(sv.relics.relic_hero_evo||0,Math.min(3,old312));delete sv.skilltree.n312;changed=true}
 }
 if(!Array.isArray(sv.equippedRelics)){
  sv.equippedRelics=[];
  if(sv.equippedRelic&&relicDef(sv.equippedRelic)&&(sv.relics[sv.equippedRelic]||0)>0)sv.equippedRelics.push(sv.equippedRelic);
  else sv.equippedRelics.push("relic_shared_fate");
  changed=true;
 }
 const seen=new Set();
 const cleaned=[];
 for(let i=0;i<sv.equippedRelics.length;i++){
  const id=sv.equippedRelics[i];
  if(!id){cleaned.push(null);continue;}
  if(relicDef(id)&&(sv.relics[id]||0)>0&&!seen.has(id)){seen.add(id);cleaned.push(id);}
  else cleaned.push(null);
 }
 if(!seen.size)cleaned[0]="relic_shared_fate";
 if(typeof DEBUG_MODE!=="undefined"&&DEBUG_MODE&&seen.size<=1){
  if(!seen.has("relic_shared_fate"))cleaned[0]="relic_shared_fate";
  if(!cleaned[1]&&!seen.has("relic_crown_lord"))cleaned[1]="relic_crown_lord";
  if(!cleaned[2]&&!seen.has("relic_king_slayer"))cleaned[2]="relic_king_slayer";
  changed=true;
 }
 sv.equippedRelics=cleaned;
 if(changed&&!targetSave&&typeof persist==="function")persist();
 return changed;
}

function syncRelicsButton(){
 const btn=typeof $==="function"?$("btnUpRelics"):null;
 if(btn)btn.classList.toggle("hidden",!relicsUnlocked());
}
function relicOwnedLevel(id){
 if(typeof save==="undefined"||!save)return 0;
 if(!save.relics)migrateRelicsFromSkillTree(save);
 const def=relicDef(id);if(!def)return 0;
 return clamp(Math.floor(Number((save.relics&&save.relics[id])||0)),0,def.maxLevel);
}
function equippedRelicsSlots(){
 const maxS=unlockedRelicSlots();
 if(maxS<=0||typeof save==="undefined"||!save)return [];
 if(!Array.isArray(save.equippedRelics))migrateRelicsFromSkillTree(save);
 const out=new Array(maxS).fill(null);
 const seen=new Set();
 for(let i=0;i<maxS;i++){
  const id=save.equippedRelics[i];
  if(id&&relicOwnedLevel(id)>0&&!seen.has(id)){seen.add(id);out[i]=id;}
 }
 return out;
}
function equippedRelicsList(){
 return equippedRelicsSlots().filter(Boolean);
}
function isRelicEquipped(id){return equippedRelicsList().includes(id)}
function toggleEquipRelic(id){
 const maxS=unlockedRelicSlots();
 if(maxS<=0||relicOwnedLevel(id)<=0)return false;
 const slots=equippedRelicsSlots();
 const idx=slots.indexOf(id);
 if(idx>=0){
  slots[idx]=null;
 }else{
  const emptyIdx=slots.indexOf(null);
  if(emptyIdx>=0)slots[emptyIdx]=id;
  else slots[maxS-1]=id;
 }
 save.equippedRelics=slots;
 if(typeof treeBonusCache!=="undefined")treeBonusCache=null;
 persist();
 if(typeof audioInit==="function")audioInit();
 if(typeof sfx==="function")sfx("click");
 renderRelicsModal();
 return true;
}
function placeRelicAtSlot(id,slotIdx){
 const maxS=unlockedRelicSlots();
 if(maxS<=0||relicOwnedLevel(id)<=0)return false;
 const targetIdx=clamp(Math.floor(Number(slotIdx)||0),0,maxS-1);
 const slots=equippedRelicsSlots();
 const oldIdx=slots.indexOf(id);
 if(oldIdx===targetIdx)return true;
 if(oldIdx>=0){
  const swapped=slots[targetIdx];
  slots[targetIdx]=id;
  slots[oldIdx]=swapped||null;
 }else{
  slots[targetIdx]=id;
 }
 save.equippedRelics=slots;
 if(typeof treeBonusCache!=="undefined")treeBonusCache=null;
 persist();
 if(typeof audioInit==="function")audioInit();
 if(typeof sfx==="function")sfx("click");
 renderRelicsModal();
 return true;
}
function relicLevel(id){return isRelicEquipped(id)?relicOwnedLevel(id):0}
function relicNextCost(def){
 if(!def)return null;
 const lv=relicOwnedLevel(def.id);
 return lv>=def.maxLevel?null:(def.costs[lv]||null);
}
function relicCanAfford(def){
 const c=relicNextCost(def);if(!c)return false;
 return (save.coins||0)>=(c.coins||0)&&(save.gems||0)>=(c.gems||0)&&(save.shards||0)>=(c.shards||0);
}
function relicPityBonus(id){return Math.max(0,Math.floor(Number((save&&save.relicPity&&save.relicPity[id])||0)))}
function relicCopiesCount(id){return Math.max(0,Math.floor(Number((save&&save.relicCopies&&save.relicCopies[id])||0)))}
function relicDiceTarget(def,curLv){
 if(!def||curLv<=0)return 3;
 if(def.maxLevel<=3)return curLv===1?8:11;
 return [3,8,10,12,13][clamp(curLv,0,4)]||13;
}
function prob3d6AtLeast(target){
 if(target<=3)return 100;
 if(target>18)return 0;
 let ok=0;
 for(let a=1;a<=6;a++)for(let b=1;b<=6;b++)for(let c=1;c<=6;c++)if(a+b+c>=target)ok++;
 return Math.round(ok/216*1000)/10;
}

/* BẢNG NGUỒN RỚT ẨN CỐ ĐỊNH (KHÔNG BAO GIỜ HIỂN THỊ CÁCH TÌM TRÊN UI GAME)
   Mỗi Cổ Vật có điều kiện ẩn cố định gắn với hành trình tự nhiên của người chơi
   để tạo cảm giác bất ngờ "hữu duyên nhặt được". */
function evaluateHiddenRelicDropsOnEnd(g,stageId){
 if(!g||!stageId||typeof save==="undefined"||!save)return null;
 if(!relicsUnlocked())return null;
 if(!save.relics)migrateRelicsFromSkillTree(save);
 if(!save.relicCopies)save.relicCopies={};
 const mapIdx=stageId.indexOf("3-")===0?3:stageId.indexOf("2-")===0?2:1;
 const towers=Object.values(g.towers||{});
 const minions=Object.values(g.minions||{});
 const towersLv5=towers.filter(t=>t&&(t.level||1)>=5).length;
 const towersLv10=towers.filter(t=>t&&(t.level||1)>=10).length;
 const minionsLv10=minions.filter(m=>m&&(m.level||1)>=10).length;
 const hpRatio=(g.maxHp>0)?((g.hp||0)/g.maxHp):0;
 const bossDur=(g.bossStartTime!=null&&g.bossKillTime!=null)?Math.max(0,g.bossKillTime-g.bossStartTime):999;
 const hasRes=!!(g.activeResonances&&Object.keys(g.activeResonances).some(k=>g.activeResonances[k]));
 const conds=[
  {id:"relic_shared_fate",    ok:stageId==="1-3"&&g.victory},
  {id:"relic_vanguard_tower", ok:g.victory&&((stageId==="2-1")||(mapIdx>=2&&towersLv5>=4))},
  {id:"relic_tower_evo",      ok:(stageId!=="1-1"&&stageId!=="1-2")&&towersLv10>=2},
  {id:"relic_hero_evo",       ok:(stageId!=="1-1"&&stageId!=="1-2")&&minionsLv10>=2},
  {id:"relic_crown_lord",     ok:g.victory&&mapIdx>=2&&minions.length>=4&&(stageId==="2-2"||stageId==="2-3"||mapIdx>=3)},
  {id:"relic_kingdom_shield", ok:g.victory&&mapIdx>=2&&hpRatio>=0.85},
  {id:"relic_thunder_glove",  ok:mapIdx>=2&&(g.giantCount||0)>=1&&(g.victory||g.wave>=8)},
  {id:"relic_resonance_forge",ok:mapIdx>=3&&hasRes},
  {id:"relic_king_slayer",    ok:g.victory&&(stageId==="2-3"||(mapIdx>=2&&bossDur<=60))},
  {id:"relic_cursed_dice",    ok:mapIdx>=2&&(((g.chestsOpenedByTier&&((g.chestsOpenedByTier[4]||0)+(g.chestsOpenedByTier[5]||0))>=1))||(g.victory&&stageId==="2-3"))},
  {id:"relic_meo_pouch",      ok:(save.lifetimeGoldEarned||0)>=500000||(mapIdx>=2&&(g.goldRun||0)>=60000)},
  {id:"relic_hourglass",      ok:g.victory&&(stageId==="3-3"||(mapIdx>=3&&g.minHpRatio!=null&&g.minHpRatio<=0.20))}
 ];
 for(const c of conds){
  if(c.ok&&relicOwnedLevel(c.id)<=0){
   const def=relicDef(c.id);
   if(def){
    save.relics[def.id]=1;persist();
    return {relic:def,isCopy:false};
   }
  }
 }
 /* Hạ Boss cuối Map (-3): nếu không mở thêm cổ vật mới theo điều kiện ẩn, rơi 1 Bản Sao (+2 điểm xí ngầu) */
 if(g.victory&&/-3$/.test(stageId)){
  const ownedPool=RELICS.filter(r=>!r.starter&&relicOwnedLevel(r.id)>0);
  const chosen=ownedPool.length?ownedPool[Math.floor(Math.random()*ownedPool.length)]:null;
  if(chosen){
   save.relicCopies[chosen.id]=(save.relicCopies[chosen.id]||0)+1;persist();
   return {relic:chosen,isCopy:true,copies:save.relicCopies[chosen.id]};
  }
 }
 return null;
}

function rollBossRelicDrop(stageId){
 return evaluateHiddenRelicDropsOnEnd(typeof G!=="undefined"?G:null,stageId);
}

function applyRelicsOnRunStart(g){
 if(!g||!relicsUnlocked())return;
 const eqList=equippedRelicsList();
 g.equippedRelics=eqList.slice();
 for(const eq of eqList){
  const rdef=relicDef(eq);
  const rlv=relicOwnedLevel(eq);
  const ex=rdef?relicStepBonusPct(rlv,rdef.maxLevel):0;
  if(eq==="relic_crown_lord"){
   g.slots=Math.max(1,(g.slots||2)-2);
   g.minionDmgPercent=(g.minionDmgPercent||100)+35+ex;
   g.minionRateBonus=(g.minionRateBonus||0)+(25+ex)/100;
   g.relicRespawnMul=0.60;
  }else if(eq==="relic_kingdom_shield"){
   g.castleBowPactArrows=(g.castleBowPactArrows||0)+2;
   g.castleBowPactDmgMul=(g.castleBowPactDmgMul||1)*(1+(35+ex)/100);
   g.relicCastleDmgTakenMul=Math.max(0.50,1-(25+Math.round(ex/2))/100);
   g.relicHeroSpeedMul=0.85;
  }else if(eq==="relic_thunder_glove"){
   g.mouseRadius=Math.round((g.mouseRadius||72)*(1+(30+ex)/100));
   g.relicMouseProcMul=1.80+ex/100;
   g.towerDmgPercent=Math.max(40,(g.towerDmgPercent||100)-12);
  }else if(eq==="relic_resonance_forge"){
   g.relicResonanceDmgMul=1+(45+ex)/100;
   g.relicResonanceCdMul=Math.max(0.50,1-(25+Math.round(ex/2))/100);
   g.relicTrapDmgMul=1+(45+ex)/100;
  }else if(eq==="relic_king_slayer"){
   g.relicBossEliteDmgMul=1+(35+ex)/100;
   g.relicBossEnrageSlow=Math.max(0.25,1-(40+ex)/100);
   g.relicNormalHpMul=1.15;
  }else if(eq==="relic_cursed_dice"){
   g.relicChestUpgradeChance=Math.min(0.85,(35+ex)/100);
   g.pactEnemyHpMul=(g.pactEnemyHpMul||1)*1.15;
  }else if(eq==="relic_meo_pouch"){
   g.goldPercent=(g.goldPercent||100)+25+ex;
   g.pactGemMul=(g.pactGemMul||1)*(1+(20+ex)/100);
   g.relicAutoPickupSec=3.0;
   g.maxHp=Math.max(100,Math.round((g.maxHp||1000)*0.80));
   g.hp=Math.min(g.hp,g.maxHp);
  }else if(eq==="relic_hourglass"){
   g.relicHourglassReady=true;
   g.relicHourglassHealPct=(50+ex)/100;
   g.relicHourglassFreezeSec=5+ex/20;
  }
 }
}

function tryTriggerHourglassRevive(){
 if(!G||!G.relicHourglassReady||relicLevel("relic_hourglass")<1)return false;
 G.relicHourglassReady=false;
 const healPct=clamp(Number(G.relicHourglassHealPct||0.50),0.50,0.85);
 const freezeSec=Math.max(5.0,Number(G.relicHourglassFreezeSec||5.0));
 const bossFreezeSec=Math.max(3.0,Math.round(freezeSec*0.6*10)/10);
 G.hp=Math.max(1,Math.ceil((G.maxHp||1000)*healPct));
 for(const m of G.monsters||[]){if(!m||m.dead)continue;m.freezeT=Math.max(m.freezeT||0,m.boss?bossFreezeSec:freezeSec);}
 for(const id in G.minions||{}){
  const mn=G.minions[id];if(!mn||mn.alive)continue;
  mn.alive=true;mn.hp=mn.maxHp;mn.armor=mn.maxArmor||0;mn.retreat=false;mn.respawnT=0;
  fx("holy/revive-pillar",mn.x,mn.y,{scale:1.2,layer:3});
 }
 fx("ice/blizzard-nova",CX,CY,{scale:2.8,layer:3});
 fx("holy/radiant-burst",CX,CY-40,{scale:2.2,layer:3});
 const secLbl=freezeSec.toFixed(2).replace(/\.00$/,"").replace(".",",");
 addText(CX,CY-110,"⏳ ĐỒNG HỒ CÁT NGƯỢC! HỒI "+Math.round(healPct*100)+"% MÁU & ĐÓNG BĂNG "+secLbl+"s!","#7dd3fc",21);
 if(typeof sfx==="function")sfx("level");
 if(typeof logEvent==="function")logEvent("relic_hourglass",{detail:"Đồng Hồ Cát Ngược cứu Lâu Đài ở "+fmtT(G.time)});
 return true;
}

/* ==================== LOGIC CHIẾN ĐẤU: ĐỒNG CAM CỘNG KHỔ ==================== */
function getSharedFateTowers(){
 if(!G||!G.sharedFatePair||!G.towers)return null;
 const t1=G.towers[G.sharedFatePair[0]],t2=G.towers[G.sharedFatePair[1]];
 if(!t1||!t2||((t1.hp||0)+(t2.hp||0))<=0){G.sharedFatePair=null;return null}
 return [t1,t2];
}
function splitSharedValue(total,maxA,maxB){
 const sumMax=Math.max(1,(maxA||0)+(maxB||0));
 const tot=clamp(Math.round(total||0),0,sumMax);
 const aVal=clamp(Math.round(tot*(maxA||0)/sumMax),Math.max(0,tot-(maxB||0)),Math.min(tot,maxA||0));
 return [aVal,tot-aVal];
}
function syncSharedFatePool(pair){
 if(!pair||pair.length!==2)return;
 const [a,b]=pair;
 const [aHp,bHp]=splitSharedValue((a.hp||0)+(b.hp||0),a.maxHp||1,b.maxHp||1);
 a.hp=aHp;b.hp=bHp;
 if((a.maxArmor||0)+(b.maxArmor||0)>0){
  const [aAr,bAr]=splitSharedValue((a.armor||0)+(b.armor||0),a.maxArmor||0,b.maxArmor||0);
  a.armor=aAr;b.armor=bAr;
 }
}
function updateRelics(dt){
 if(!G||G.over||G.state!=="playing")return;
 if(G.relicAutoPickupSec>0&&G.orbs&&G.orbs.length&&typeof startOrbFly==="function"){
  for(const o of G.orbs){if(o&&!o.done&&o.state!=="fly"&&(o.age||0)>=G.relicAutoPickupSec)startOrbFly(o,"manual");}
 }
 const sfLv=relicLevel("relic_shared_fate");
 if(sfLv>=1&&!G.sharedFateActivated&&G.time>=60){
  const alive=Object.values(G.towers||{}).filter(t=>t&&t.hp>0);
  if(alive.length>=2){
   G.sharedFateActivated=true;
   const sf=sharedFateStats(sfLv);
   const hpMul=sf.hpPct/100;
   const rateMul=1+sf.ratePct/100;
   const pool=alive.slice();
   const t1=pool.splice(irand(0,pool.length-1),1)[0];
   const t2=pool[irand(0,pool.length-1)];
   [t1,t2].forEach(t=>{
    const addHp=Math.max(1,Math.ceil((t.maxHp||100)*hpMul));
    t.maxHp=(t.maxHp||100)+addHp;t.hp=Math.min(t.maxHp,(t.hp||0)+addHp);
    if((t.maxArmor||0)>0){const addAr=Math.max(1,Math.ceil(t.maxArmor*hpMul));t.maxArmor+=addAr;t.armor=Math.min(t.maxArmor,(t.armor||0)+addAr);}
    t.sharedFate=true;t.sharedFateRateMul=rateMul;fx("holy/healing-circle",t.x,t.y-24,{scale:1.1,layer:3});
   });
   G.sharedFatePair=[t1.def.id,t2.def.id];
   syncSharedFatePool([t1,t2]);
   addText((t1.x+t2.x)/2,(t1.y+t2.y)/2-40,"🔗 ĐỒNG CAM CỘNG KHỔ (+"+sf.hpPct+"% Máu/Giáp · +"+sf.ratePct+"% Tốc)","#7dffde",16);
   sfx("level");
   logEvent("relic_shared_fate",{detail:"Liên kết "+t1.def.name+" & "+t2.def.name+" (Lv"+sfLv+")"});
  }
 }
 const pair=getSharedFateTowers();
 if(pair)syncSharedFatePool(pair);
}
function handleSharedFateDamage(t,amount,opts){
 const pair=getSharedFateTowers();
 if(!pair||(t!==pair[0]&&t!==pair[1]))return false;
 const other=t===pair[0]?pair[1]:pair[0];
 const pool={hp:(t.hp||0)+(other.hp||0),maxHp:(t.maxHp||1)+(other.maxHp||1),armor:(t.armor||0)+(other.armor||0),maxArmor:(t.maxArmor||0)+(other.maxArmor||0)};
 const hpBefore=pool.hp;
 applyLayerDamage(pool,amount,(opts&&opts.dmgType)||"physical",false);
 const lostHp=Math.max(0,hpBefore-pool.hp);
 if(G.targetStats){G.targetStats.towerHits++;G.targetStats.towerDamage+=lostHp}
 if(G.damageTaken)G.damageTaken.subTower+=lostHp;
 t.lastHitT=G.time;other.lastHitT=G.time;t.hitT=0.28;other.hitT=0.22;
 if(Math.random()<0.35)fxPool("hit",t.x,t.y-34,{scale:0.75,layer:2});
 if(pool.hp>0){
  const [tHp,oHp]=splitSharedValue(pool.hp,t.maxHp||1,other.maxHp||1);t.hp=tHp;other.hp=oHp;
  if(pool.maxArmor>0){const [tAr,oAr]=splitSharedValue(pool.armor,t.maxArmor||0,other.maxArmor||0);t.armor=tAr;other.armor=oAr;}
  return true;
 }
 G.sharedFatePair=null;t.hp=0;other.hp=0;t.armor=0;other.armor=0;t.sharedFate=false;other.sharedFate=false;
 [t,other].forEach(tw=>{if(typeof destroySubTowerOnZeroHp==="function")destroySubTowerOnZeroHp(tw)});
 addText((t.x+other.x)/2,(t.y+other.y)/2-48,"💔 ĐỨT LIÊN KẾT · 2 THÁP CÙNG VỠ!","#ff7a7a",16);
 return true;
}
function drawRelicEffects(c,tsec){
 const pair=getSharedFateTowers();if(!pair)return;
 const [a,b]=pair,ax=a.x,ay=a.y-34,bx=b.x,by=b.y-34;
 c.save();
 c.strokeStyle="rgba(105,245,215,0.34)";c.lineWidth=11;c.lineCap="round";
 c.beginPath();c.moveTo(ax,ay);c.lineTo(bx,by);c.stroke();
 c.strokeStyle="rgba(255,224,115,0.92)";c.lineWidth=3.2;c.setLineDash([12,7]);c.lineDashOffset=-tsec*42;
 c.beginPath();c.moveTo(ax,ay);c.lineTo(bx,by);c.stroke();c.setLineDash([]);
 const mx=(ax+bx)/2,my=(ay+by)/2,pulse=1+Math.sin(tsec*4)*0.12;
 c.fillStyle="rgba(14,32,38,0.88)";c.strokeStyle="#7dffde";c.lineWidth=2;
 c.beginPath();c.arc(mx,my,13*pulse,0,Math.PI*2);c.fill();c.stroke();
 c.font="700 13px sans-serif";c.textAlign="center";c.textBaseline="middle";c.fillStyle="#ffe580";c.fillText("🔗",mx,my+1);
 c.restore();
}

/* ==================== GIAO DIỆN 2 TAB ĐỘC LẬP: TRANG BỊ & NÂNG CẤP ==================== */
/* Thoại mẫu của Linh Vật dẫn trò ở Tab Nâng Cấp (Bạn tự điền thoại sau) */
const RELIC_MASCOT_NAME="Lizg Zật Zô Zụng";
const RELIC_MASCOT_LINES={
 idle:"...",
 eating:"...",
 rolling:"...",
 suspense:"...",
 win:"...",
 jackpot:"...",
 miss:"..."
};

let relicActiveTab="equip"; /* "equip" | "upgrade" */
let relicSelectedId="relic_shared_fate";
let relicFilter="all"; /* "all" | "owned" | "rare" | "epic" | "legend" */
let relicMobileSheetOpen=false;
let relicHoverId=null;
let relicDragPayload=null;
let relicRollBusy=false;
let relicRollUseCopy=false;
let relicRollDice=[3,4,5];
let relicDieStates=["idle","idle","idle"]; /* "idle"|"launching"|"rolling"|"suspense"|"locked"|"win-glow"|"jackpot-glow" */
let relicMascotMood="idle"; /* "idle"|"eating"|"tossing"|"win"|"miss" */
let relicMascotText=RELIC_MASCOT_LINES.idle;
let relicRollMsg="";

const RL_DIE_PIPS={1:[4],2:[0,8],3:[0,4,8],4:[0,2,6,8],5:[0,2,4,6,8],6:[0,2,3,5,6,8]};
function rlDieFaceHTML(val,state){
 const pips=RL_DIE_PIPS[clamp(val||1,1,6)]||RL_DIE_PIPS[1];
 let s="";
 for(let i=0;i<9;i++){
  if(pips.includes(i))s+='<span class="rl-pip'+(val===1||val===4?" red":"")+'"></span>';
  else s+='<span></span>';
 }
 const locked=(state==="locked"||state==="win-glow"||state==="jackpot-glow");
 const cls=state&&state!=="idle"?(" "+state):"";
 return '<div class="rl-die-wrap'+(locked?" locked":"")+'">'+
  '<div class="rl-die-val">'+(locked?("+"+val):"")+'</div>'+
  '<div class="rl-die'+cls+'">'+s+'</div>'+
 '</div>';
}
function relicStarsHTML(lv){
 return lv>0?"★".repeat(lv):"";
}
function relicAssetPath(p){return typeof assetURL==="function"?assetURL(p):p}

function updateRelicEquipInfoDOM(host){
 const id=relicHoverId||relicSelectedId;
 const def=relicDef(id)||RELICS[0];
 const lv=relicOwnedLevel(def.id);
 const owned=lv>0;
 const rm=RELIC_RARITY_META[def.rarity]||RELIC_RARITY_META.common;
 const elT=host.querySelector("#rlInsTitle");
 const elR=host.querySelector("#rlInsRarity");
 const elS=host.querySelector("#rlInsStars");
 const elI=host.querySelector("#rlInsImg");
 const elU=host.querySelector("#rlInsUnk");
 const elA=host.querySelector("#rlInsAura");
 const elL=host.querySelector("#rlInsLines");
 if(elT){
  elT.textContent="#"+def.num+" · "+(owned?def.name:"???");
  elT.className="rl-name t-"+(owned?def.rarity:"common");
 }
 if(elR)elR.textContent=owned?("Phẩm chất: "+rm.label):"Chưa mở khoá";
 if(elS)elS.textContent=owned?relicStarsHTML(lv):"";
 if(elI&&elU){
  if(owned){elI.src=relicAssetPath(def.img);elI.style.display="block";elU.style.display="none";}
  else{elI.style.display="none";elU.style.display="flex";}
 }
 if(elA)elA.style.display=owned?"block":"none";
 if(elL)elL.innerHTML=relicLinesHTML(def,owned);
}

function doRelicUnlockDirect(id){
 const def=relicDef(id);
 if(!def||relicOwnedLevel(id)>0||!relicCanAfford(def))return;
 const c=relicNextCost(def);
 save.coins=(save.coins||0)-(c.coins||0);
 save.gems=(save.gems||0)-(c.gems||0);
 save.shards=(save.shards||0)-(c.shards||0);
 if(!save.relics)save.relics={};
 save.relics[id]=1;
 const slots=equippedRelicsSlots();
 if(!slots.includes(id)){
  const emptyIdx=slots.findIndex(v=>!v);
  if(emptyIdx>=0){slots[emptyIdx]=id;save.equippedRelics=slots;}
 }
 if(typeof treeBonusCache!=="undefined")treeBonusCache=null;
 persist();
 if(typeof audioInit==="function")audioInit();
 if(typeof sfx==="function")sfx("buy");
 if(typeof currencyPills==="function")currencyPills();
 relicRollMsg="🔓 Đã mở khoá "+def.name+" (1★)!";
 renderRelicsModal();
}

function spawnRelicBurst(fxLayer,x,y,kind,count){
 if(!fxLayer)return;
 for(let i=0;i<(count||8);i++){
  const sp=document.createElement("div");
  sp.className="rl-spark"+(kind?" "+kind:"");
  const ang=(Math.PI*2*i/(count||8))+Math.random()*0.4;
  const dist=22+Math.random()*38;
  sp.style.left=x+"px";sp.style.top=y+"px";
  sp.style.setProperty("--sx",(Math.cos(ang)*dist).toFixed(1)+"px");
  sp.style.setProperty("--sy",(Math.sin(ang)*dist).toFixed(1)+"px");
  fxLayer.appendChild(sp);
  setTimeout(()=>sp.remove(),480);
 }
}

function animateWalletCount(el,fromVal,toVal,durMs){
 if(!el)return;
 const t0=performance.now();
 function step(now){
  const p=Math.min(1,(now-t0)/Math.max(1,durMs));
  const v=Math.round(fromVal+(toVal-fromVal)*(1-Math.pow(1-p,3)));
  el.textContent=fmtN(v);
  if(p<1)requestAnimationFrame(step);
 }
 requestAnimationFrame(step);
}

function launchResourceVacuumVfx(cost,onDone){
 const stage=document.querySelector(".rl-upg-stage");
 const fxLayer=stage?stage.querySelector("#rlFxLayer"):null;
 const mascotEl=stage?stage.querySelector("#rlMascotWrap"):null;
 if(!stage||!fxLayer||!mascotEl){if(onDone)onDone();return;}
 const sRect=stage.getBoundingClientRect();
 const mRect=mascotEl.getBoundingClientRect();
 const tx=mRect.left-sRect.left+mRect.width/2;
 const ty=mRect.top-sRect.top+mRect.height/2;
 const streams=[];
 if(cost.coins)streams.push({sel:"#rlWalletCoin",ic:"🪙",kind:"coin",sfxName:"coin",n:4});
 if(cost.gems)streams.push({sel:"#rlWalletGem",ic:"💎",kind:"gem",sfxName:"gem",n:3});
 if(cost.shards)streams.push({sel:"#rlWalletShard",ic:"♦",kind:"shard",sfxName:"buy",n:3});
 let delay=0;
 let maxEnd=420;
 streams.forEach(st=>{
  const srcEl=stage.querySelector(st.sel);
  if(!srcEl)return;
  srcEl.classList.remove("drain");void srcEl.offsetWidth;srcEl.classList.add("drain");
  const r=srcEl.getBoundingClientRect();
  const sx=r.left-sRect.left+r.width/2;
  const sy=r.top-sRect.top+r.height/2;
  for(let i=0;i<st.n;i++){
   const d=delay+i*55;
   const dur=380+Math.random()*90;
   maxEnd=Math.max(maxEnd,d+dur+90);
   setTimeout(()=>{
    const orb=document.createElement("div");
    orb.className="rl-fly-orb "+st.kind;
    orb.textContent=st.ic;
    fxLayer.appendChild(orb);
    const cx=(sx+tx)/2+(Math.random()-0.5)*90;
    const cy=Math.min(sy,ty)-28-Math.random()*36;
    const t0=performance.now();
    function fly(now){
     const p=Math.min(1,(now-t0)/dur);
     const inv=1-p;
     const x=inv*inv*sx+2*inv*p*cx+p*p*tx;
     const y=inv*inv*sy+2*inv*p*cy+p*p*ty;
     const sc=1-p*0.45;
     orb.style.transform="translate("+x.toFixed(1)+"px,"+y.toFixed(1)+"px) scale("+sc.toFixed(2)+")";
     orb.style.opacity=(p>0.85?((1-p)/0.15):1).toFixed(2);
     if(p<1)requestAnimationFrame(fly);
     else{
      orb.remove();
      if(typeof sfx==="function")sfx(st.sfxName);
      spawnRelicBurst(fxLayer,tx,ty,st.kind,5);
     }
    }
    requestAnimationFrame(fly);
   },d);
  }
  delay+=95;
 });
 setTimeout(()=>{if(onDone)onDone();},maxEnd);
}

function updateDiceStageLiveDOM(){
 const row=document.getElementById("rlDiceRow");
 if(row)row.innerHTML=relicRollDice.map((v,i)=>rlDieFaceHTML(v,relicDieStates[i])).join("");
 const mw=document.getElementById("rlMascotWrap");
 if(mw)mw.className="rl-mascot-wrap"+(relicMascotMood!=="idle"?(" "+relicMascotMood):"");
 const mb=document.getElementById("rlMascotTxt");
 if(mb)mb.textContent=relicMascotText;
}

function doRelicUpgradeRoll(id){
 if(relicRollBusy)return;
 const def=relicDef(id);
 const lv=relicOwnedLevel(id);
 const cost=relicNextCost(def);
 if(!def||lv<=0||!cost||!relicCanAfford(def))return;

 const prevCoins=Math.floor(save.coins||0);
 const prevGems=Math.floor(save.gems||0);
 const prevShards=Math.floor(save.shards||0);
 save.coins=Math.max(0,(save.coins||0)-(cost.coins||0));
 save.gems=Math.max(0,(save.gems||0)-(cost.gems||0));
 save.shards=Math.max(0,(save.shards||0)-(cost.shards||0));
 const copies=relicCopiesCount(def.id);
 const useCopy=relicRollUseCopy&&copies>0;
 if(useCopy)save.relicCopies[def.id]=Math.max(0,copies-1);
 if(typeof currencyPills==="function")currencyPills();

 const finalDice=[irand(1,6),irand(1,6),irand(1,6)];
 const pity=relicPityBonus(def.id);
 const target=relicDiceTarget(def,lv);
 const need3=target-pity-(useCopy?2:0)-(finalDice[0]+finalDice[1]);
 const isSuspense=(finalDice[0]===finalDice[1])||(need3>=2&&need3<=6);
 /* Chốt kết quả & lưu ngay khi bấm nút để chống F5 né lượt xịt; hoạt ảnh 777 diễn lại kết quả đã chốt */
 const [d1,d2,d3]=finalDice;
 const sum=d1+d2+d3;
 const isTriple=(d1===d2&&d2===d3);
 const total=sum+pity+(useCopy?2:0);
 const didWin=(isTriple||total>=target);
 if(!save.relicPity)save.relicPity={};
 if(didWin){
  save.relics[def.id]=lv+1;
  save.relicPity[def.id]=0;
  if(isTriple){
   save.coins+=Math.floor((cost.coins||0)*0.5);
   save.gems+=Math.floor((cost.gems||0)*0.5);
   save.shards=Math.round(((save.shards||0)+(cost.shards||0)*0.5)*10)/10;
  }
 }else{
  save.relicPity[def.id]=pity+1;
 }
 if(typeof treeBonusCache!=="undefined")treeBonusCache=null;
 persist();

 relicRollBusy=true;
 const closeBtn=document.getElementById("btnRelicsClose");
 if(closeBtn)closeBtn.disabled=true;
 relicMascotMood="eating";
 relicMascotText=RELIC_MASCOT_LINES.eating;
 relicDieStates=["idle","idle","idle"];
 relicRollMsg="Đang nạp tài nguyên vào linh vật...";
 renderRelicsModal();

 /* Chạy đếm ngược số tài nguyên ngay trên ví + bắn hạt bay vào linh vật */
 animateWalletCount(document.getElementById("rlValCoin"),prevCoins,Math.floor(save.coins||0),480);
 animateWalletCount(document.getElementById("rlValGem"),prevGems,Math.floor(save.gems||0),480);
 animateWalletCount(document.getElementById("rlValShard"),prevShards,Math.floor(save.shards||0),480);
 if(typeof audioInit==="function")audioInit();

 launchResourceVacuumVfx(cost,()=>{
  /* Pha 2: Linh vật tung 3 viên xí ngầu lên không trung, chốt lần lượt 1 -> 2 -> 3 kiểu 777 */
  relicMascotMood="tossing";
  relicMascotText=RELIC_MASCOT_LINES.rolling;
  relicDieStates=["launching","launching","launching"];
  updateDiceStageLiveDOM();
  if(typeof sfx==="function")sfx("click");

  setTimeout(()=>{
   relicDieStates=["rolling","rolling","rolling"];
   updateDiceStageLiveDOM();
   let tick=0;
   const locked=[false,false,false];
   const spinIv=setInterval(()=>{
    tick++;
    for(let i=0;i<3;i++)if(!locked[i])relicRollDice[i]=irand(1,6);
    if(tick%2===0&&typeof sfx==="function")sfx("click");
    updateDiceStageLiveDOM();
   },70);

   /* Chốt viên 1 */
   setTimeout(()=>{
    locked[0]=true;
    relicRollDice[0]=finalDice[0];
    relicDieStates[0]="locked";
    updateDiceStageLiveDOM();
    if(typeof sfx==="function")sfx("coin");
   },580);

   /* Chốt viên 2 (+ kích hoạt hồi hộp slow-mo cho viên 3 nếu sát nút hoặc có cơ hội Tam Hoa) */
   setTimeout(()=>{
    locked[1]=true;
    relicRollDice[1]=finalDice[1];
    relicDieStates[1]="locked";
    if(isSuspense){
     relicDieStates[2]="suspense";
     relicMascotText=RELIC_MASCOT_LINES.suspense;
    }
    updateDiceStageLiveDOM();
    if(typeof sfx==="function")sfx("gem");
   },1180);

   /* Chốt viên 3 & công bố kết quả (dữ liệu đã được lưu an toàn ngay khi bấm nút) */
   const d3Delay=isSuspense?2050:1720;
   setTimeout(()=>{
    clearInterval(spinIv);
    locked[2]=true;
    relicRollDice[2]=finalDice[2];

    const stage=document.querySelector(".rl-upg-stage");
    const fxLayer=stage?stage.querySelector("#rlFxLayer"):null;
    const sRect=stage?stage.getBoundingClientRect():null;

    if(didWin){
     relicDieStates=isTriple?["jackpot-glow","jackpot-glow","jackpot-glow"]:["win-glow","win-glow","win-glow"];
     relicMascotMood="win";
     if(isTriple){
      relicMascotText=RELIC_MASCOT_LINES.jackpot;
      relicRollMsg="🎉 TAM HOA ("+d1+"-"+d2+"-"+d3+")! Lên "+(lv+1)+"★ & hoàn 50% nguyên liệu!";
      if(typeof sfx==="function")sfx("chest",{tier:5,dur:0.7});
     }else{
      relicMascotText=RELIC_MASCOT_LINES.win;
      relicRollMsg="✅ THÀNH CÔNG! ("+d1+"+"+d2+"+"+d3+(pity||useCopy?" +"+(pity+(useCopy?2:0)):"")+" = "+total+" ≥ "+target+") → Lên "+(lv+1)+"★!";
      if(typeof sfx==="function")sfx("level");
     }
     if(fxLayer&&sRect)spawnRelicBurst(fxLayer,sRect.width/2,sRect.height*0.48,"win",16);
    }else{
     relicDieStates=["locked","locked","locked"];
     relicMascotMood="miss";
     relicMascotText=RELIC_MASCOT_LINES.miss;
     relicRollMsg="💨 HỤT ("+d1+"+"+d2+"+"+d3+(pity||useCopy?" +"+(pity+(useCopy?2:0)):"")+" = "+total+" < "+target+") · +1 Chống Xui cho lần sau!";
     if(typeof sfx==="function")sfx("hurt");
    }
    relicRollBusy=false;
    const closeBtnDone=document.getElementById("btnRelicsClose");
    if(closeBtnDone)closeBtnDone.disabled=false;
    if(typeof currencyPills==="function")currencyPills();
    renderRelicsModal();
   },d3Delay);
  },340);
 });
}

function syncRelicGridDirections(grid){
 if(!grid)return;
 const cells=Array.from(grid.querySelectorAll(".rl-cell"));
 if(!cells.length)return;
 const rawCols=getComputedStyle(grid).gridTemplateColumns||"";
 const cols=Math.max(1,rawCols.split(" ").filter(t=>t&&t!=="none").length);
 const totalRows=Math.ceil(cells.length/cols);
 cells.forEach((cell,idx)=>{
  const col=idx%cols;
  const row=Math.floor(idx/cols);
  cell.classList.remove("flip-left","flip-mid","flip-up");
  if(cols===3&&col===1)cell.classList.add("flip-mid");
  else if(col>=cols-2&&cols>=3)cell.classList.add("flip-left");
  if(totalRows>=2&&row===totalRows-1)cell.classList.add("flip-up");
 });
}
if(typeof window!=="undefined"){
 window.addEventListener("resize",()=>{
  const g=typeof $==="function"?$("rlGridDrop"):null;
  if(g)syncRelicGridDirections(g);
 });
}

function relicFilteredList(){
 return RELICS.filter(r=>{
  const owned=relicOwnedLevel(r.id)>0;
  if(relicFilter==="owned")return owned;
  if(relicFilter==="rare"||relicFilter==="epic"||relicFilter==="legend")return r.rarity===relicFilter;
  return true;
 });
}
function relicFilterBarHTML(){
 const ownedCnt=RELICS.filter(r=>relicOwnedLevel(r.id)>0).length;
 const opts=[
  {k:"all",lbl:"Tất cả ("+RELICS.length+")"},
  {k:"owned",lbl:"Đã có ("+ownedCnt+")"},
  {k:"rare",lbl:"Hiếm",cls:"f-rare"},
  {k:"epic",lbl:"Sử Thi",cls:"f-epic"},
  {k:"legend",lbl:"Huyền Thoại",cls:"f-legend"}
 ];
 return '<div class="rl-filter-bar">'+
  opts.map(o=>'<button type="button" data-no-px3 class="rl-fbtn '+(o.cls||"")+(relicFilter===o.k?" on":"")+'" data-rfilter="'+o.k+'">'+o.lbl+'</button>').join("")+
  '<span class="rl-fcount">'+ownedCnt+'/'+RELICS.length+'</span>'+
 '</div>';
}

function renderRelicsModal(){
 const host=$("relicsList");if(!host)return;
 const maxS=unlockedRelicSlots();
 const eqList=equippedRelicsList();
 const visibleList=relicFilteredList();
 const sel=relicDef(relicSelectedId)||visibleList[0]||RELICS[0];
 const selLv=relicOwnedLevel(sel.id);
 const selEq=eqList.includes(sel.id);
 const selRm=RELIC_RARITY_META[sel.rarity]||RELIC_RARITY_META.common;

 const t1=$("rlTabEquip"),t2=$("rlTabUpgrade");
 if(t1){
  t1.classList.toggle("on",relicActiveTab==="equip");
  t1.onclick=()=>{if(relicRollBusy)return;relicActiveTab="equip";renderRelicsModal();};
 }
 if(t2){
  t2.classList.toggle("on",relicActiveTab==="upgrade");
  t2.onclick=()=>{if(relicRollBusy)return;relicActiveTab="upgrade";relicRollMsg="";renderRelicsModal();};
 }

 if(relicActiveTab==="equip"){
  const eqSlots=equippedRelicsSlots();
  let altarHtml="";
  for(let i=0;i<maxS;i++){
   const rid=eqSlots[i];
   const r=rid?relicDef(rid):null;
   const rlv=r?relicOwnedLevel(r.id):0;
   altarHtml+=
    '<div class="rl-ped'+(r?"":" empty")+'" data-slot="'+i+'" data-unequip="'+(r?r.id:"")+'" draggable="'+(r?"true":"false")+'" title="'+(r?"Nhấn đúp hoặc kéo ra để tháo":"Kéo thả hoặc nhấn đúp cổ vật vào đây")+'">'+
     '<div class="rl-ped-stage">'+
      (r?('<div class="rl-aura t-'+r.rarity+'"></div><img class="rl-art t-'+r.rarity+'" src="'+relicAssetPath(r.img)+'" alt="'+r.name+'">')
        :'<div style="width:66px;height:66px;border:2px dashed rgba(255,217,77,.45);border-radius:0;display:flex;align-items:center;justify-content:center;color:rgba(255,217,77,.6);font-size:28px;font-weight:900">+</div>')+
     '</div>'+
     '<img class="rl-ped-img" src="'+relicAssetPath("assets/relics/pedestal.webp")+'?v=2" alt="Bệ Đá">'+
     '<div class="rl-ped-meta">'+
      (r?('<div class="rl-slot-lbl t-'+r.rarity+'">'+r.name+'</div><div class="rl-ped-stars">'+relicStarsHTML(rlv)+'</div>')
        :'<div class="rl-slot-lbl empty">Bệ Đá '+(i+1)+' · Trống</div><div class="rl-ped-stars"></div>')+
     '</div>'+
    '</div>';
  }
  const cardsHtml=visibleList.map(r=>{
   const lv=relicOwnedLevel(r.id);
   const owned=lv>0;
   const eq=eqList.includes(r.id);
   const isSel=sel.id===r.id;
   const rm=RELIC_RARITY_META[r.rarity]||RELIC_RARITY_META.common;
   return '<div class="rl-cell'+(owned?" r-"+r.rarity:"")+(isSel?" selected":"")+(owned?"":" locked")+'" data-pick="'+r.id+'" draggable="'+(owned?"true":"false")+'">'+
    '<div class="rl-card-inner">'+
     '<div class="rl-card-face">'+
      '<span class="rl-num">#'+r.num+'</span>'+
      '<div class="rl-art-box">'+
       (owned?('<img class="rl-art" src="'+relicAssetPath(r.img)+'" alt="'+r.name+'">'):'<div class="rl-unk">?</div>')+
      '</div>'+
      '<div class="rl-stars">'+(owned?relicStarsHTML(lv):"")+'</div>'+
      '<div class="rl-name t-'+(owned?r.rarity:"common")+'">'+(owned?r.name:"???")+'</div>'+
     '</div>'+
     '<div class="rl-card-detail">'+
      '<div>'+
       '<div class="rl-det-head">'+
        '<b class="rl-name t-'+(owned?r.rarity:"common")+'" style="font-size:16.5px;text-align:left;margin:0">#'+r.num+' · '+(owned?r.name:"???")+'</b>'+
        '<span class="rl-ins-rarity">'+(owned?rm.label:"Chưa mở")+'</span>'+
       '</div>'+
       relicLinesHTML(r,owned,lv)+
      '</div>'+
      '<div class="rl-det-actions">'+
       (owned?('<button type="button" class="rl-ui-btn '+(eq?"red":"primary")+'" data-eq="'+r.id+'">'+(eq?"✖ Tháo":"🛡️ Đặt Lên Bệ")+'</button>'):"")+
       '<button type="button" class="rl-ui-btn" data-goupg="'+r.id+'">⚒️ Nâng Cấp</button>'+
      '</div>'+
     '</div>'+
    '</div>'+
   '</div>';
  }).join("");

  const mobileSheetHtml=
   '<div class="rl-mobile-sheet'+(relicMobileSheetOpen?" open":"")+(selLv>0?" r-"+sel.rarity:"")+'" id="rlMobileSheet">'+
    '<div class="rl-ms-head">'+
     (selLv>0?('<img src="'+relicAssetPath(sel.img)+'" style="width:46px;height:46px;object-fit:contain;flex:none">'):'<div class="rl-unk" style="width:46px;height:46px;font-size:38px;flex:none">?</div>')+
     '<div style="display:flex;flex-direction:column;gap:1px;min-width:0">'+
      '<b class="rl-name t-'+(selLv>0?sel.rarity:"common")+'" style="font-size:15.5px;text-align:left;margin:0">#'+sel.num+' · '+(selLv>0?sel.name:"???")+'</b>'+
      '<div style="display:flex;align-items:center;gap:8px">'+
       '<span class="rl-ins-rarity">'+(selLv>0?selRm.label:"Chưa mở")+'</span>'+
       '<span class="rl-stars" style="font-size:12.5px">'+(selLv>0?relicStarsHTML(selLv):"")+'</span>'+
      '</div>'+
     '</div>'+
     '<button type="button" data-no-px3 class="rl-ms-close" id="rlMsClose" aria-label="Đóng">✕</button>'+
    '</div>'+
    relicLinesHTML(sel,selLv>0,selLv)+
    '<div class="rl-det-actions">'+
     (selLv>0?('<button type="button" class="rl-ui-btn '+(selEq?"red":"primary")+'" data-eq="'+sel.id+'">'+(selEq?"✖ Tháo":"🛡️ Đặt Lên Bệ")+'</button>'):"")+
     '<button type="button" class="rl-ui-btn" data-goupg="'+sel.id+'">⚒️ Nâng Cấp</button>'+
    '</div>'+
   '</div>';

  host.innerHTML=
   '<div class="rl-body">'+
    '<div class="rl-parchment">'+
     '<div class="rl-altar" id="rlAltarDrop">'+altarHtml+'</div>'+
     relicFilterBarHTML()+
     '<div class="rl-grid" id="rlGridDrop">'+(cardsHtml||'<div style="grid-column:1/-1;text-align:center;padding:24px;color:#6e4a28;font-weight:700">Chưa có cổ vật thuộc bộ lọc này.</div>')+'</div>'+
     mobileSheetHtml+
     '<div class="rl-hint-foot">Rê hoặc nhấn vào Cổ Vật để mở rộng xem thông tin · Nhấn đúp hoặc kéo thả lên Bệ Đá để trang bị nhanh</div>'+
    '</div>'+
   '</div>';

  const gDrop=host.querySelector("#rlGridDrop");
  syncRelicGridDirections(gDrop);
  host.querySelectorAll("[data-rfilter]").forEach(btn=>{
   btn.onclick=()=>{relicFilter=btn.dataset.rfilter;renderRelicsModal();};
  });
  const msClose=host.querySelector("#rlMsClose");
  if(msClose)msClose.onclick=()=>{relicMobileSheetOpen=false;renderRelicsModal();};
  const isTouchMobile=typeof window!=="undefined"&&window.matchMedia&&window.matchMedia("(max-width:760px),(hover:none)").matches;
  host.querySelectorAll(".rl-cell").forEach(el=>{
   el.onclick=e=>{
    if(e.target.closest("button"))return;
    relicSelectedId=el.dataset.pick;
    if(isTouchMobile){
     relicMobileSheetOpen=true;
     renderRelicsModal();
     return;
    }
    const wasExp=el.classList.contains("expanded");
    host.querySelectorAll(".rl-cell.expanded").forEach(c=>c.classList.remove("expanded"));
    host.querySelectorAll(".rl-cell.selected").forEach(c=>c.classList.remove("selected"));
    el.classList.add("selected");
    if(!wasExp)el.classList.add("expanded");
   };
   el.ondblclick=e=>{if(e.target.closest("button"))return;toggleEquipRelic(el.dataset.pick);};
   el.ondragstart=e=>{
    el.classList.remove("expanded");
    relicDragPayload=el.dataset.pick;
    e.dataTransfer.setData("text/plain",el.dataset.pick);
   };
  });
  host.querySelectorAll("[data-eq]").forEach(btn=>{
   btn.onclick=e=>{e.stopPropagation();toggleEquipRelic(btn.dataset.eq);};
  });
  host.querySelectorAll("[data-goupg]").forEach(btn=>{
   btn.onclick=e=>{e.stopPropagation();relicSelectedId=btn.dataset.goupg;relicActiveTab="upgrade";relicMobileSheetOpen=false;relicRollMsg="";renderRelicsModal();};
  });
  host.querySelectorAll("[data-slot]").forEach(el=>{
   el.onclick=()=>{
    if(!el.dataset.unequip)return;
    relicSelectedId=el.dataset.unequip;
    if(isTouchMobile){relicMobileSheetOpen=true;renderRelicsModal();}
   };
   el.ondblclick=()=>{if(el.dataset.unequip)toggleEquipRelic(el.dataset.unequip);};
   el.ondragstart=e=>{if(!el.dataset.unequip)return;relicDragPayload="unequip:"+el.dataset.unequip;e.dataTransfer.setData("text/plain",relicDragPayload);};
   el.ondragover=e=>{e.preventDefault();el.classList.add("drag-over");};
   el.ondragleave=()=>el.classList.remove("drag-over");
   el.ondrop=e=>{
    e.preventDefault();el.classList.remove("drag-over");
    const id=(e.dataTransfer.getData("text/plain")||relicDragPayload||"").replace(/^unequip:/,"");
    if(id)placeRelicAtSlot(id,Number(el.dataset.slot));
   };
  });
  if(gDrop){
   gDrop.ondragover=e=>e.preventDefault();
   gDrop.ondrop=e=>{
    e.preventDefault();
    const raw=e.dataTransfer.getData("text/plain")||relicDragPayload||"";
    if(raw.startsWith("unequip:"))toggleEquipRelic(raw.replace("unequip:",""));
   };
  }
 }else{
  /* TAB 2: NÂNG CẤP CỔ VẬT — KHÔNG GIAN RIÊNG CHO SÂN LẮC 3 XÍ NGẦU TO RÕ */
  const listHtml=visibleList.map(r=>{
   const lv=relicOwnedLevel(r.id);
   const isSel=sel.id===r.id;
   return '<div class="rl-upg-item'+(lv>0?" r-"+r.rarity:"")+(isSel?" selected":"")+'" data-upick="'+r.id+'">'+
    '<span class="rl-num">#'+r.num+'</span>'+
    (lv>0?('<img src="'+relicAssetPath(r.img)+'" style="width:48px;height:48px;object-fit:contain;margin-top:6px;flex:none">'):'<div class="rl-unk" style="width:48px;height:48px;font-size:42px;margin-top:6px;flex:none">?</div>')+
    '<div class="rl-stars" style="font-size:11px;min-height:12px">'+(lv>0?relicStarsHTML(lv):"")+'</div>'+
    '<div class="rl-name t-'+(lv>0?r.rarity:"common")+'" style="font-size:12px;margin:0;line-height:1.1">'+(lv>0?r.name:"???")+'</div>'+
   '</div>';
  }).join("");

  const cost=relicNextCost(sel);
  const can=relicCanAfford(sel)&&!relicRollBusy;
  const costParts=[];
  if(cost){
   if(cost.coins)costParts.push("🪙 "+fmtN(cost.coins));
   if(cost.gems)costParts.push("💎 "+fmtN(cost.gems));
   if(cost.shards)costParts.push("♦ "+fmtN(cost.shards));
  }
  const pity=relicPityBonus(sel.id);
  const copies=relicCopiesCount(sel.id);
  const useCopy=relicRollUseCopy&&copies>0;
  const baseT=relicDiceTarget(sel,selLv);
  const effT=Math.max(3,baseT-pity-(useCopy?2:0));
  const pct=prob3d6AtLeast(effT);

  const walletHtml=
   '<div class="rl-wallet">'+
    '<span class="rl-w-pill" id="rlWalletCoin">🪙 <b id="rlValCoin">'+fmtN(Math.floor(save.coins||0))+'</b></span>'+
    '<span class="rl-w-pill gem" id="rlWalletGem">💎 <b id="rlValGem">'+fmtN(Math.floor(save.gems||0))+'</b></span>'+
    '<span class="rl-w-pill shard" id="rlWalletShard">♦ <b id="rlValShard">'+fmtN(Math.floor(save.shards||0))+'</b></span>'+
   '</div>';

  const mascotHtml=
   '<div class="rl-mascot-row">'+
    '<div class="rl-mascot-wrap'+(relicMascotMood!=="idle"?(" "+relicMascotMood):"")+'" id="rlMascotWrap">'+
     '<img class="rl-mascot-img" id="rlMascotImg" src="'+relicAssetPath("assets/story/vn-mascot-ghost.webp")+'" alt="'+RELIC_MASCOT_NAME+'">'+
    '</div>'+
    '<div class="rl-mascot-bubble">'+
     '<div class="rl-mb-name">'+RELIC_MASCOT_NAME+'</div>'+
     '<div class="rl-mb-txt" id="rlMascotTxt">'+relicMascotText+'</div>'+
    '</div>'+
   '</div>';

  let stageInner="";
  if(selLv>=sel.maxLevel){
   stageInner=
    walletHtml+mascotHtml+
    '<div style="font-size:17px;font-weight:800;color:#86efac;padding:18px 0">✔ Cổ Vật đã đạt số sao tối đa ('+relicStarsHTML(selLv)+')</div>';
  }else if(selLv===0){
   stageInner=
    walletHtml+mascotHtml+
    relicUpgradeDiffHTML(sel,0)+
    '<div style="font-size:14px;color:#fde68a">Mở khoá lần đầu chắc chắn <b>100%</b></div>'+
    relicCostPillsHTML(cost)+
    '<button type="button" class="rl-ui-btn primary" id="rlBtnDirectUnlock" style="padding:8px 28px"'+(can?"":" disabled")+'>🔓 Mở Khoá (1★)</button>';
  }else{
   stageInner=
    walletHtml+mascotHtml+
    relicUpgradeDiffHTML(sel,selLv)+
    '<div class="rl-dice-row" id="rlDiceRow">'+relicRollDice.map((v,i)=>rlDieFaceHTML(v,relicDieStates[i])).join("")+'</div>'+
    '<div style="display:flex;flex-direction:column;gap:4px;align-items:center;font-size:14.5px;text-align:center;z-index:2">'+
     '<div><b style="color:#ffd54f">'+selLv+'★ → '+(selLv+1)+'★</b> · Cần <b style="color:#ffd94d;font-size:17px">≥ '+effT+' nút</b> (<b style="color:#86efac">'+String(pct).replace(".",",")+'%</b>)'+(pity>0?' · <span style="color:#7dd3fc">Chống xui +'+pity+'</span>':'')+'</div>'+
     '<div style="font-size:12.5px;color:#f9a8d4">★ Tam Hoa: Thắng ngay + hoàn 50%</div>'+
     (copies>0?('<label style="font-size:13px;color:#fde68a;display:flex;align-items:center;gap:7px;cursor:pointer;margin-top:2px"><input type="checkbox" id="rlChkCopy"'+(useCopy?" checked":"")+'> Dùng 1 Bản Sao (<b>+2 nút</b> · có '+copies+')</label>'):'')+
    '</div>'+
    relicCostPillsHTML(cost)+
    '<button type="button" class="rl-ui-btn primary" id="rlBtnRollUpg" style="padding:8px 28px;z-index:2"'+(can?"":" disabled")+'>'+(relicRollBusy?"🎲 Đang lắc 3 xí ngầu...":"🎲 Nâng Cấp Lên "+(selLv+1)+"★")+'</button>';
  }

  host.innerHTML=
   '<div class="rl-upg-body">'+
    '<div class="rl-parchment">'+
     relicFilterBarHTML()+
     '<div class="rl-upg-list">'+(listHtml||'<div style="padding:16px;text-align:center;color:#6e4a28;font-weight:700">Không có cổ vật.</div>')+'</div>'+
    '</div>'+
    '<div class="rl-parchment rl-upg-main">'+
     '<div class="rl-upg-head">'+
      '<div style="position:relative;width:72px;height:72px;display:flex;align-items:center;justify-content:center;flex:none">'+
       (selLv>0?('<img class="rl-art" src="'+relicAssetPath(sel.img)+'" style="width:68px;height:68px;animation:none">'):'<div class="rl-unk" style="width:68px;height:68px;font-size:56px">?</div>')+
      '</div>'+
      '<div style="display:flex;flex-direction:column;gap:3px;flex:1;min-width:180px">'+
       '<b class="rl-name t-'+(selLv>0?sel.rarity:"common")+'" style="font-size:20px;text-align:left;margin:0">#'+sel.num+' · '+(selLv>0?sel.name:"???")+'</b>'+
       '<div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap">'+
        '<span class="rl-ins-rarity">'+(selLv>0?("Phẩm chất: "+selRm.label):"Chưa mở khoá")+'</span>'+
        '<span class="rl-stars" style="font-size:16px">'+(selLv>0?relicStarsHTML(selLv):"")+'</span>'+
       '</div>'+
      '</div>'+
     '</div>'+
     '<div class="rl-ins-box" style="flex:0 0 auto">'+relicLinesHTML(sel,selLv>0,selLv)+'</div>'+
     '<div class="rl-upg-stage">'+
      '<div class="rl-fx-layer" id="rlFxLayer"></div>'+
      stageInner+
      (relicRollMsg?('<div style="font-size:14.5px;font-weight:800;text-align:center;z-index:2;color:'+(relicRollMsg.indexOf("THÀNH CÔNG")>=0||relicRollMsg.indexOf("TAM HOA")>=0||relicRollMsg.indexOf("Đã mở")>=0?"#86efac":"#fda4af")+'">'+relicRollMsg+'</div>'):'')+
     '</div>'+
    '</div>'+
   '</div>';

  host.querySelectorAll("[data-rfilter]").forEach(btn=>{
   btn.onclick=()=>{if(relicRollBusy)return;relicFilter=btn.dataset.rfilter;renderRelicsModal();};
  });
  host.querySelectorAll("[data-upick]").forEach(el=>{
   el.onclick=()=>{
    if(relicRollBusy)return;
    relicSelectedId=el.dataset.upick;
    relicRollMsg="";
    relicMascotMood="idle";
    relicMascotText=RELIC_MASCOT_LINES.idle;
    relicDieStates=["idle","idle","idle"];
    renderRelicsModal();
   };
  });
  const chk=host.querySelector("#rlChkCopy");if(chk)chk.onchange=()=>{relicRollUseCopy=!!chk.checked;renderRelicsModal();};
  const bUnl=host.querySelector("#rlBtnDirectUnlock");if(bUnl)bUnl.onclick=()=>doRelicUnlockDirect(sel.id);
  const bRoll=host.querySelector("#rlBtnRollUpg");if(bRoll)bRoll.onclick=()=>doRelicUpgradeRoll(sel.id);
 }
}

function openRelicsModal(){
 if(!relicsUnlocked())return;
 migrateRelicsFromSkillTree();
 relicActiveTab="equip";
 relicRollMsg="";
 renderRelicsModal();
 show("relicsModal",true);
 requestAnimationFrame(()=>syncRelicGridDirections($("rlGridDrop")));
}

migrateRelicsFromSkillTree();
if(typeof setTimeout==="function")setTimeout(syncRelicsButton,80);
