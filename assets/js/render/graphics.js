/* ============================================================
   06-graphics.js: Đồ họa Tiny Swords/LPC/pixelfx: nhân vật, nền, trang trí, lâu đài, tháp phụ
   Game Tháp Nâng Cấp · module classic script, nạp theo thứ tự số
   ============================================================ */
"use strict";
/* ---------------- ĐỒ HỌA: TINY SWORDS + LPC + PIXELFX ----------------
   Nhân vật/nhà/terrain chính: Tiny Swords (Free Pack) của Pixel Frog
   (assets/ts/). Nhân vật pack không có (golem, rồng, sói, xương):
   ghép lớp Universal LPC (assets/chars/). Slime/dơi: critters của
   patch-gg/pixelfx xuất sprite sheet. Icon tu ve cho Thap Thap Thap (assets/icons/).
   Hạt bổ sung: Kenney particle pack CC0 (assets/particles/). */
const IMG={};
function loadImg(src){
 const im=new Image();im.decoding="async";
 let tries=0;
 im.onerror=()=>{
  if(tries>=3)return;
  tries++;
  const u=assetURL(src);
  setTimeout(()=>{im.src=u+(u.includes("?")?"&":"?")+"r="+tries;},400*tries);
 };
 im.src=assetURL(src);return im;
}
/* giải mã trước sprite theo đợt lúc rảnh (0.1.94): quái/tháp/
   Tướng xuất hiện lần đầu không còn khựng khung hình vì trình
   duyệt giải mã ảnh ngay lúc vẽ; rải 6 ảnh/đợt qua idle
   callback, không chặn menu/trận */
function preloadDecode(imgs){
 const queue=imgs.filter(Boolean);
 const step=()=>{
  for(let i=0;i<6&&queue.length;i++){
   const im=queue.shift();
   if(im.decode)im.decode().catch(()=>{});
  }
  if(queue.length){
   if(window.requestIdleCallback)
    requestIdleCallback(step,{timeout:800});
   else setTimeout(step,120);
  }
 };
 if(window.requestIdleCallback)
  requestIdleCallback(step,{timeout:800});
 else setTimeout(step,300);
}
function tsImg(name){if(!IMG[name])IMG[name]=loadImg("assets/ts/"+name+".png");return IMG[name]}
function partImg(name){if(!IMG["p_"+name])IMG["p_"+name]=loadImg("assets/particles/"+name+".png");return IMG["p_"+name]}
const ICON_IMG={};
function iconImg(name){if(!ICON_IMG[name])ICON_IMG[name]=loadImg("assets/icons/"+name+".svg");return ICON_IMG[name]}

/* Tiny Swords units: idle/run/attack, khung 192 (lancer 320, attack theo hướng) */
/* Tướng đã vẽ lại toàn bộ (NEW_CHARS), quái thường dùng
   Pixel Grove (PG_MONSTERS); Tiny Swords chỉ còn Boss lancer */
const TS_UNITS=[];
const TS_LANCERS=[];
/* Boss 1-1, 1-2 & 1-3 (P1 + P2 Hoàng Kim): pixel siêu chibi chuẩn nb3-pixel-craft (96x96, anchor 48,84) */
/* Nhịp hoạt ảnh Boss chậm mượt & uy nghi (idle 5 FPS, walk 6 FPS, attack/skill2 dùng nhịp phi tuyến tụ lực chậm -> vung đòn gắt) */
const BOSS11_STRIPS={
 idle:{frames:8,fps:5},
 run:{frames:8,fps:6},
 attack:{frames:8,fps:8},
 skill2:{frames:8,fps:6}
};
function bossNonLinearFrame(prog,frames){
 const p=clamp(prog||0,0,0.999);
 /* 0..0.48: pha tụ lực chậm (khung 0..3) | 0.48..0.72: pha vung đòn chớp nhoáng (khung 4..5) | 0.72..1: thu đòn đầm chắc (khung 6..7) */
 let norm;
 if(p<0.48)norm=(p/0.48)*0.45;
 else if(p<0.72)norm=0.45+((p-0.48)/0.24)*0.30;
 else norm=0.75+((p-0.72)/0.28)*0.25;
 return Math.min(frames-1,Math.floor(norm*frames));
}
/* Tối ưu khởi động: chỉ tải lười 4 strip của đúng con Boss sắp xuất hiện,
   không tải trước cả 36 file PNG Boss của toàn bộ 3 Map (~25MB) ngay lúc mở game! */
function getBossStrip(bPref,stKey){
 const k=bPref+"_"+stKey;
 if(!IMG[k]){
  const bk=stKey==="run"?"walk":stKey;
  let path;
  if(bPref==="boss11"||bPref==="boss12"||bPref==="boss13"||bPref==="boss13p2")
   path="assets/ts/"+bPref+"-"+stKey+".png";
  else if(bPref==="boss21")path="assets/bosses/boss_2_1/boss_2_1_"+bk+".png";
  else if(bPref==="boss22")path="assets/bosses/boss_2_2/boss_2_2_"+bk+".png";
  else if(bPref==="boss23")path="assets/bosses/boss_2_3/boss_2_3_p1_"+bk+".png";
  else if(bPref==="boss23p2")path="assets/bosses/boss_2_3/boss_2_3_p2_"+bk+".png";
  else if(bPref==="boss31")path="assets/bosses/boss_3_1/boss_3_1_"+bk+".png";
  else if(bPref==="boss32")path="assets/bosses/boss_3_2/boss_3_2_"+bk+".png";
  else if(bPref==="boss33")path="assets/bosses/boss_3_3/boss_3_3_p1_"+(bk==="attack"||bk==="skill2"?"attack":"idle")+".png";
  else if(bPref==="boss33p2")path="assets/bosses/boss_3_3/boss_3_3_p2_"+bk+".png";
  if(path){
   const im=loadImg(path);
   if(im&&im.decode)im.onload=()=>im.decode().catch(()=>{});
   IMG[k]=im;
  }
 }
 return IMG[k];
}
/* Boss Map 3 (3-1, 3-2, 3-3): toàn bộ đã dùng bộ Thủy Mặc 256px riêng */
const TS_BOSS_MAP={};
Object.values(TS_BOSS_MAP).forEach(tsId=>{
 tsImg(tsId+"-idle");tsImg(tsId+"-run");tsImg(tsId+"-attack");
});
TS_UNITS.forEach(id=>{tsImg(id+"-idle");tsImg(id+"-run");tsImg(id+"-attack")});
TS_LANCERS.forEach(id=>{tsImg(id+"-idle");tsImg(id+"-run");
 ["Right","DownRight","Down","UpRight","Up"].forEach(d=>tsImg(id+"-attack-"+d))});
["cloud1","cloud2","fire-fx","dust-fx"].forEach(tsImg);
/* Model lâu đài + tháp phụ (0.1.101, Ngài gửi bộ mới
   towers_processed.zip): 30 tháp PNG 512x512 Ngài tự cắt,
   nền trong suốt, đế căn sẵn cùng tâm/đáy, thay TOÀN BỘ asset
   tháp cũ ở trận/màn hình chờ/menu/thẻ/sổ tay/báo cáo, xuất
   WebP tối ưu giữ nguyên chi tiết. Lv1-9 dạng thường,
   Lv10 Tiến hoá to cao hơn rõ rệt. */
const TOWER_IMG={};
/* 5 HÌNH THÁI LÂU ĐÀI (0.1.98 Ngài chốt luật, 0.1.99 Ngài gửi
   ảnh): cắt tách đúng 5 lâu đài từ bảng ảnh Ngài vẽ (2172x724,
   nền trong suốt thật) thành castle-form1..5.webp, giữ nguyên
   chi tiết/hào quang, đệm trong suốt 14px quanh mép, tâm đế
   đặt đúng giữa khung. Game tự chọn hình thái theo cấp Lâu
   Đài (mỗi 2 cấp 1 hình thái, xem castleForm ở cuối file). */
const CASTLE_FORM_SPRITES=["castle-form1","castle-form2",
 "castle-form3","castle-form4","castle-form5"];
["castle","castle-small","tower-archer","tower-cannon","tower-frost","tower-tesla",
 "tower-venom","tower-flame","tower-quake","tower-void","tower-light",
 "tower-heal","tower-wind","tower-spear","tower-barracks","tower-tech",
 "tower-archer-lv10","tower-cannon-lv10","tower-frost-lv10",
 "tower-tesla-lv10","tower-venom-lv10","tower-flame-lv10","tower-quake-lv10",
 "tower-void-lv10","tower-light-lv10","tower-heal-lv10",
 "tower-wind-lv10","tower-spear-lv10","tower-barracks-lv10","tower-tech-lv10"]
 .concat(CASTLE_FORM_SPRITES.filter(Boolean))
 .forEach(n=>{TOWER_IMG[n]=loadImg("assets/towers/"+n+".webp")});
function towerImg(name){return TOWER_IMG[name]}
/* Strip animation 12 khung thật (256x256 x 12) từ Google Flow cho 14 Tháp (Lv1 & Lv10).
   Tải lười theo yêu cầu; nếu tệp chưa có hoặc lỗi tải sẽ tự rơi về ảnh tĩnh TOWER_IMG. */
const TOWER_ANIM_CACHE={};
function getTowerAnimStrip(id,evolved,state){
 const lvTag=evolved?"lv10":"lv1";
 const key=id+"_"+lvTag+"_"+state;
 let entry=TOWER_ANIM_CACHE[key];
 if(!entry){
  const im=new Image();
  im.decoding="async";
  entry={img:im,ok:false,fail:false};
  im.onload=()=>{
   const mark=()=>{entry.ok=im.naturalWidth>=256*12;};
   if(im.decode)im.decode().then(mark).catch(mark);else mark();
  };
  im.onerror=()=>{entry.fail=true;};
  im.src="assets/towers/anim/tower-"+id+"-"+lvTag+"-"+state+".webp";
  TOWER_ANIM_CACHE[key]=entry;
 }
 return entry.ok?entry.img:null;
}
function drawTowerAnimStrip(stripImg,refSprite,x,baseY,w,frameIdx){
 const fw=256,fh=256,frames=Math.max(1,Math.round(stripImg.naturalWidth/fw));
 const fi=((Math.floor(frameIdx)%frames)+frames)%frames;
 const m=TOWER_METRICS[refSprite];
 const imgRef=towerImg(refSprite);
 const refW=(imgRef&&imgRef.naturalWidth)||512;
 const hNat=m?m[0]*(w/refW):w*0.92;
 /* Trong strip 620x620->256x256, thân tháp cao 480/620 = 77.4% khung, đáy đế ở 600/620 = 96.8% khung */
 const drawH=hNat/(480/620);
 const drawW=drawH;
 const drawY=baseY-drawH*(600/620);
 const baseW=m?m[1]*(w/refW):w*0.68;
 shadow(x,baseY+1,baseW/2*0.97,0.15);
 ctx.drawImage(stripImg,fi*fw,0,fw,fh,x-drawW/2,drawY,drawW,drawH);
 return hNat;
}
["light_01","flame_01","magic_01","spark_01","circle_01","smoke_01"].forEach(partImg);
/* LPC bổ sung: khung 128, hàng walk(4 hướng)/attack(4)/hurt(1) */
const LPC_CHARS={}; /* sói/xương đã sang Pixel Grove 0.1.55 */
Object.keys(LPC_CHARS).forEach(id=>{IMG["lpc_"+id]=loadImg("assets/chars/"+id+".png")});
/* pixelfx critters */
const CRITTERS={}; /* slime/dơi đã sang Pixel Grove 0.1.55 */
Object.keys(CRITTERS).forEach(id=>{IMG["crit_"+id]=loadImg("assets/chars/"+id+".png")});
/* PIXEL GROVE 16-BIT (0.1.55): 18 chủng quái đồng dạng một
   hệ hình riêng cho phe quái, atlas animation xuất sẵn từ
   bộ Pixel Grove CC0 (24 khung/con, phát 12 fps trong trận),
   KHÔNG chạy mã vẽ Pixel Grove từng con mỗi khung hình nên
   bầy 128 quái vẫn nhẹ. Mỗi chủng 3 bản sprite: thường
   KHÔNG viền (0.1.75, Ngài chốt bỏ viền quái), tinh anh
   thật viền xanh lá, khổng lồ viền vàng: chỉ quái đặc
   biệt mới có viền. ax/ay = điểm neo chân trong khung. */
const PG_MONSTERS={
 slime:{fw:64,fh:62,frames:24,cols:6,ax:31.5,ay:58,bodyH:54},
 goblin:{fw:70,fh:62,frames:24,cols:6,ax:34.5,ay:58,bodyH:54},
 wolf:{fw:72,fh:62,frames:24,cols:6,ax:35.5,ay:58,bodyH:54},
 bat:{fw:72,fh:57,frames:24,cols:6,ax:35.5,ay:53,bodyH:49},
 skeleton:{fw:56,fh:64,frames:24,cols:6,ax:27.5,ay:60,bodyH:56},
 bomber:{fw:65,fh:65,frames:20,cols:6,ax:32.0,ay:61,bodyH:57},
 shaman:{fw:54,fh:70,frames:24,cols:6,ax:26.5,ay:66,bodyH:64},
 ogre:{fw:62,fh:69,frames:24,cols:6,ax:30.5,ay:65,bodyH:61},
 orc:{fw:66,fh:64,frames:24,cols:6,ax:32.5,ay:60,bodyH:56},
 zombie:{fw:61,fh:67,frames:24,cols:6,ax:30.0,ay:63,bodyH:59},
 scorpion:{fw:71,fh:59,frames:24,cols:6,ax:35.0,ay:55,bodyH:51},
 stonegolem:{fw:71,fh:60,frames:24,cols:6,ax:35.0,ay:56,bodyH:52},
 ghost:{fw:65,fh:67,frames:24,cols:6,ax:32.0,ay:63,bodyH:59},
 starspider:{fw:62,fh:69,frames:24,cols:6,ax:30.5,ay:65,bodyH:61},
 treant:{fw:73,fh:64,frames:24,cols:6,ax:36.0,ay:60,bodyH:56},
 wyvern:{fw:73,fh:67,frames:24,cols:6,ax:36.0,ay:63,bodyH:59},
 wisp:{fw:66,fh:67,frames:24,cols:6,ax:32.5,ay:63,bodyH:59},
 chestling:{fw:66,fh:66,frames:24,cols:6,ax:32.5,ay:62,bodyH:58},
 /* 0.2.46: 12 chủng mới 1-2/1-3 tạm dùng sprite chủng gần
    nhất (alias) trong lúc chờ xuất sprite riêng từ kho. */
 kobold:{alias:"goblin"},lizardman:{alias:"orc"},
 troll:{alias:"ogre"},imp:{alias:"bomber"},
 ghoul:{alias:"zombie"},skeletonarcher:{alias:"skeleton"},
 orcwarrior:{alias:"orc"},hellhound:{alias:"wolf"},
 carnivorousplant:{alias:"treant"},fireslime:{alias:"slime"},
 iceslime:{alias:"slime"},poisonslime:{alias:"slime"},
 /* Map 2 — 18 chủng quái Sa Mạc Gió Cát (2-1, 2-2, 2-3) */
 d_scorpion:{alias:"scorpion",dir:"desert"},
 d_windlizard:{alias:"lizardman",dir:"desert"},
 d_mummyarcher:{alias:"skeletonarcher",dir:"desert"},
 d_cactusroll:{alias:"carnivorousplant",dir:"desert"},
 d_mummy:{alias:"zombie",dir:"desert"},
 d_goldscarab:{alias:"starspider",dir:"desert"},
 d_sandworm:{alias:"treant",dir:"desert"},
 d_miragemage:{alias:"shaman",dir:"desert"},
 d_anubis:{alias:"orcwarrior",dir:"desert"},
 d_vulture:{alias:"wyvern",dir:"desert"},
 d_oilbomber:{alias:"bomber",dir:"desert"},
 d_minisphinxx:{alias:"stonegolem",dir:"desert"},
 d_sandsniper:{alias:"kobold",dir:"desert"},
 d_djinn:{alias:"wisp",dir:"desert"},
 d_pyramidguard:{alias:"ogre",dir:"desert"},
 d_darkassassin:{alias:"ghoul",dir:"desert"},
 d_kingcobra:{alias:"imp",dir:"desert"},
 d_sandgolem:{alias:"troll",dir:"desert"},
 /* Map 3 — 12 chủng quái Băng Tuyết (3-1, 3-2, 3-3) */
 f_snowwolf:{alias:"wolf",dir:"frost"},
 f_icearcher:{alias:"skeletonarcher",dir:"frost"},
 f_frostslime:{alias:"iceslime",dir:"frost"},
 f_snowimp:{alias:"imp",dir:"frost"},
 f_yeti:{alias:"ogre",dir:"frost"},
 f_icewitch:{alias:"shaman",dir:"frost"},
 f_frostknight:{alias:"orcwarrior",dir:"frost"},
 f_icebomber:{alias:"bomber",dir:"frost"},
 f_frostgolem:{alias:"stonegolem",dir:"frost"},
 f_snowwraith:{alias:"ghost",dir:"frost"},
 f_icedrake:{alias:"wyvern",dir:"frost"},
 f_glaciertroll:{alias:"troll",dir:"frost"},
};
Object.keys(PG_MONSTERS).forEach(id=>{
 const alias=PG_MONSTERS[id].alias;
 const dir=PG_MONSTERS[id].dir||"pg";
 if(alias){
  const baseCfg=PG_MONSTERS[alias]&&PG_MONSTERS[alias].fw?PG_MONSTERS[alias]:PG_MONSTERS[PG_MONSTERS[alias].alias];
  Object.assign(PG_MONSTERS[id],baseCfg,{alias:alias,dir:dir});
 }
 IMG["pg_"+id]=loadImg("assets/chars/"+dir+"/"+id+".png");
 IMG["pg_"+id+"_elite"]=loadImg("assets/chars/"+dir+"/"+id+"-elite.png");
 IMG["pg_"+id+"_giant"]=loadImg("assets/chars/"+dir+"/"+id+"-giant.png");
});
/* hệ số vẽ quái Pixel Grove: def.size là chiều cao thân đích */
function pgScale(def,mul){
 const cfg=PG_MONSTERS[def&&def.id];
 if(!cfg)return 1;
 return ((def.size||56)/cfg.bodyH)*(mul||1);
}
/* 0.1.98 (Ngài chốt): TOÀN BỘ Tướng mọi bậc mọi cấp dùng
   VIỀN TRẮNG bao quanh thân giống Tướng Thường, bỏ viền màu
   theo phẩm chất quanh thân; phân bậc CHỈ bằng vòng tròn
   dưới chân theo màu độ hiếm: Thường trắng bạc, Hiếm xanh
   lá, Sử thi tím, Huyền thoại vàng, Thần thoại xoay 7 màu.
   Hào quang Tiến hoá Lv10 giữ nhẹ phía sau, không đổi màu viền thân. */
const HERO_OUTLINE="#ffffff";
const RARITY_AURA={common:"#f1f5f9",rare:"#22c55e",epic:"#a855f7",
 legend:"#f5b921",mythic:"#ff4fd8"};
function rarityAuraColor(def,tsec){
 const tier=(def&&def.tier)||"common";
 if(tier==="mythic")
  return "hsl("+Math.floor(((tsec||0)*70)%360)+",95%,62%)";
 return RARITY_AURA[tier]||RARITY_AURA.common;
}


/* 0.1.22: TOÀN BỘ 10 Tướng dạng thường cắt đúng pixel bảng assets
   Ngài duyệt (Kiếm Sĩ, Khiên Binh, Cung Thủ, Pháp Sư Lửa/Băng,
   Sát Thủ nhỏ nhất, Kỵ Sĩ không ngựa cầm thương, Mục Sư, Golem
   to nhất, Rồng Con: cùng một phong cách, dạng thường trước
   biến hình). Animation đơn giản ít khung cho nhẹ FPS:
   assets/chars/*-new.png khung 192, hàng 0 idle/chạy 4 khung
   nhún nhịp, hàng 1 đánh 4 khung lấy đà -> lao/niệm -> giữ ->
   thu về. Chạy chỉ tăng nhịp khung so với idle. */
/* 10 Tướng 2 hình thái cắt từ bảng ảnh Ngài duyệt:
   Lv1-9 dạng thường, Lv10+ Tiến hoá có hào quang rõ trong
   ảnh + hào quang tiến hoá. Mỗi hình thái một sprite sheet
   animation đầy đủ assets/chars/hero/<id>-lv<1|10>.webp
   khung 256, hàng 0
   idle/chạy 4 khung nhún nhịp, hàng 1 đánh 4 khung lấy đà ->
   lao/niệm -> trúng -> thu về; trúng đòn nghiêng người,
   chết ngã theo drawChar. Tâm chân từng khung đã căn đúng
   giữa khung khi xuất sheet. */
const NEW_CHARS={};
["swordsman","shieldbearer","archer","pyromancer","cryomancer",
 "assassin","knight","priest","golem","dragon",
 "hunter","alchemist","bard","engineer","necromancer"].forEach(id=>{
 NEW_CHARS[id]={frames:4,atkFrames:4,anchorY:238}});
Object.keys(NEW_CHARS).forEach(id=>{[1,10].forEach(lv=>{
 IMG["hero_"+id+"_lv"+lv]=loadImg("assets/chars/hero/"+id+"-lv"+lv+".webp");
})});
/* Hoãn giải mã nền cho tới khi màn hình Loading khởi động xong (ttt-boot-done)
   để không giành băng thông & CPU lúc vào game; rải nhẹ 2 ảnh/đợt lúc rảnh */
window.addEventListener("ttt-boot-done",()=>{
 const allImgs=[].concat(Object.values(TOWER_IMG),
  Object.keys(PG_MONSTERS).flatMap(id=>
   [IMG["pg_"+id],IMG["pg_"+id+"_elite"],IMG["pg_"+id+"_giant"]]),
  Object.keys(NEW_CHARS).flatMap(id=>
   [IMG["hero_"+id+"_lv1"],IMG["hero_"+id+"_lv10"]]));
 const queue=allImgs.filter(Boolean);
 const step=()=>{
  for(let i=0;i<2&&queue.length;i++){
   const im=queue.shift();
   if(im.decode)im.decode().catch(()=>{});
  }
  if(queue.length){
   if(window.requestIdleCallback)requestIdleCallback(step,{timeout:1000});
   else setTimeout(step,180);
  }
 };
 setTimeout(step,600);
},{once:true});
const CHAR_FILTER={};
/* ----- CHU KỲ ÁNH SÁNG MỘT NGÀY TRONG TRẬN -----
   Đầu trận sáng sớm: mặt trời hướng Đông (bên phải), bóng đổ
   dài về phía Tây (trái). Giữa trận (~nửa số wave) nắng mạnh
   giữa trưa: bóng ngắn dưới chân. Wave cuối chiều tà: mặt trời
   hướng Tây (trái), bóng đổ dài về Đông (phải), màu ấm dần rồi
   dịu tối nhẹ, không tối khó nhìn. Chỉ đổi màu/bóng, không đổi
   gameplay. t: 0 = sáng sớm, 0,5 = giữa trưa, 1 = chiều tà. */
function sunState(){
 let t=0.12;
 if(typeof G!=="undefined"&&G&&screen==="game"){
  const prog=((Math.min(10,G.wave||1)-1)+
   Math.min(1,(G.waveTime||0)/Math.max(1,G.waveDur||15)))/10;
  t=clamp(prog,0,1);
 }
 const ang=Math.PI*t; /* 0 đông -> pi tây qua đỉnh trưa */
 const elev=Math.sin(ang); /* 0 thấp, 1 đỉnh */
 return{t:t,elev:elev,
  /* hướng bóng: sáng đổ về Tây (-x), chiều đổ về Đông (+x),
     độ dài tỉ lệ nghịch độ cao mặt trời, trưa ngắn nhất */
  dx:-Math.cos(ang)*(1.15-elev*0.85),
  dy:0.22+ (1-elev)*0.10,
  warm:t<0.5?0.35*(1-t*2):0.25+0.75*((t-0.5)*2),
  dusk:Math.max(0,(t-0.78)/0.22)};
}
/* Bóng neo đúng chân: lớp tiếp xúc luôn ôm tâm chân (x,y) nên
   không bao giờ tách khỏi đế; lớp mềm chỉ kéo dài thêm về phía
   ngược mặt trời và vẫn chồng lên lớp tiếp xúc. Trước đây cả
   elip bị dịch tâm theo nắng nên bóng trông lệch khỏi chân. */
/* Sprite bóng vẽ sẵn một lần (0.1.19 tối ưu FPS): trước đây mỗi
   thực thể tạo 2 gradient radial mỗi khung hình, đông quái là
   hàng trăm gradient/khung. Nay chỉ drawImage sprite co giãn,
   hình bóng giữ nguyên. */
let shadowSprite=null;
function getShadowSprite(){
 if(shadowSprite)return shadowSprite;
 const c=document.createElement("canvas");c.width=c.height=128;
 const x=c.getContext("2d");
 const g=x.createRadialGradient(64,64,64*0.15,64,64,64);
 g.addColorStop(0,"rgba(24,44,18,1)");
 g.addColorStop(0.72,"rgba(24,44,18,0.72)");
 g.addColorStop(1,"rgba(24,44,18,0)");
 x.fillStyle=g;x.fillRect(0,0,128,128);
 shadowSprite=c;return c;
}
function shadowEllipse(cx,cy,rx,ry,alpha,targetCtx){
 if(rx<=0||ry<=0||alpha<=0)return;
 const c=targetCtx||ctx;
 c.save();c.globalAlpha*=alpha;
 c.drawImage(getShadowSprite(),cx-rx,cy-ry,rx*2,ry*2);
 c.restore();
}
/* Sprite hào quang vẽ sẵn theo bộ màu, đệm theo khóa màu: thay
   gradient radial tạo mới mỗi khung cho đồ rơi/portal/rương/
   hào quang tiến hoá/hiệu ứng đỉnh tháp. */
const glowSpriteCache={};
let glowSpriteCount=0;
function glowSprite(stops){
 const key=stops.join("|");
 if(glowSpriteCache[key])return glowSpriteCache[key];
 if(glowSpriteCount>=96){
  for(const k in glowSpriteCache)delete glowSpriteCache[k];
  glowSpriteCount=0;
 }
 const c=document.createElement("canvas");c.width=c.height=128;
 const x=c.getContext("2d");
 const g=x.createRadialGradient(64,64,2,64,64,64);
 stops.forEach((col,i)=>g.addColorStop(i/(stops.length-1),col));
 x.fillStyle=g;x.fillRect(0,0,128,128);
 glowSpriteCache[key]=c;glowSpriteCount++;return c;
}
function drawGlow(x,y,rx,ry,stops,alpha){
 if(rx<=0||ry<=0)return;
 ctx.save();
 if(alpha!=null)ctx.globalAlpha*=alpha;
 ctx.drawImage(glowSprite(stops),x-rx,y-ry,rx*2,ry*2);
 ctx.restore();
}
function shadow(x,y,w,alpha,targetCtx){
 const a=alpha==null?0.30:alpha,sun=sunState();
 /* vệt mềm theo hướng nắng, tâm chỉ lệch tối đa ~1/3 bề rộng
    bóng và luôn chồng lớp tiếp xúc ở chân */
 shadowEllipse(x+sun.dx*w*0.34,y+w*0.05,
  w*(1+Math.abs(sun.dx)*0.30),w*0.30,a*0.55,targetCtx);
 /* lớp tiếp xúc: tâm đúng chân sprite, cùng hướng sáng mọi đơn vị */
 shadowEllipse(x,y,w*0.92,w*0.26,a,targetCtx);
}
/* Chớp sáng khi trúng đòn + lọc màu nhân vật: đệm sẵn bản đã
   xử lý theo từng khung sprite (0.1.19). Trước đây ctx.filter
   chạy lại trên từng sprite mỗi khung hình, đông quái là phần
   nặng nhất của render. Nay khung nào cũng chỉ drawImage. */
const tintFrameCache=new Map();
const outlinedFrameCache=new Map();
function tintedFrame(img,sx,sy,sw,sh,mode){
 const key=img.src+"|"+sx+","+sy+","+sw+","+sh+"|"+mode;
 const hit=tintFrameCache.get(key);
 if(hit){tintFrameCache.delete(key);tintFrameCache.set(key,hit);return hit}
 const sil=mode.indexOf("silhouette:")===0;
 const c=document.createElement("canvas");
 /* bản bóng viền hào quang vẽ nửa phân giải: viền mềm như
    hào quang thật và nhẹ bộ nhớ đệm */
 c.width=sil?Math.max(2,sw>>1):sw;c.height=sil?Math.max(2,sh>>1):sh;
 /* willReadFrequently:true giữ canvas đệm ở RAM CPU, triệt tiêu hoàn toàn stall GPU->CPU 30-60ms/lần của getImageData trên iPad/Tablet */
 const x=c.getContext("2d",sil?{willReadFrequently:true}:undefined);
 if(sil){
  x.drawImage(img,sx,sy,sw,sh,0,0,c.width,c.height);
  /* 0.1.95 VIỀN KHÔNG RÁCH: silhouette chỉ lấy phần thân đặc
     (alpha>=150) làm alpha cứng, bỏ halo mềm/bóng chân/mảnh
     nền dính alpha thấp; khung Tướng 256 cắt viền dưới mốc
     chân 240 để không còn vệt tím rách dưới giày */
  try{
   const data=x.getImageData(0,0,c.width,c.height),px=data.data;
   const footY=(sw===256&&sh===256)?Math.floor(c.height*240/256):c.height;
   for(let row=0;row<c.height;row++)
    for(let col=0;col<c.width;col++){
     const i=(row*c.width+col)*4;
     px[i+3]=(row<footY&&px[i+3]>=150)?255:0;
    }
   x.putImageData(data,0,0);
  }catch(e){/* ảnh chưa sẵn sàng: giữ silhouette thường */}
  x.globalCompositeOperation="source-in";
  x.fillStyle=mode.slice(11);x.fillRect(0,0,c.width,c.height);
 }else{
  x.filter=mode;
  x.drawImage(img,sx,sy,sw,sh,0,0,sw,sh);
 }
 tintFrameCache.set(key,c);
 if(tintFrameCache.size>360)
  tintFrameCache.delete(tintFrameCache.keys().next().value);
 return c;
}
function blitFrame(img,sx,sy,sw,sh,dx,dy,dw,dh,o,id,targetCtx){
 const c=targetCtx||ctx;
 /* 0.1.47: bỏ hẳn lớp chớp trắng khi trúng đòn (cấm nhấp
    nháy hại sức khỏe); phản hồi trúng đòn là animation
    đánh/trúng, hạt hiệu ứng, số sát thương và thanh máu */
 /* VIỀN TRẮNG TƯỚNG (0.1.98): bóng silhouette trắng vẽ lệch
    8 hướng sau sprite, đệm sẵn từng khung; đủ dày/mượt để
    Tướng nổi bật trên nền sân, không rách, không dính nền */
 if(o&&o.outline&&!CHAR_FILTER[id]){
  /* viền trắng ghép sẵn một lần cho mỗi khung và cỡ vẽ:
     trước đây mỗi Tướng vẽ silhouette 8 hướng cộng sprite
     mỗi khung, Tướng to rõ hơn thì 10 Tướng Tiến hoá kéo
     FPS xuống. Nay đệm ảnh đã có viền, mỗi khung chỉ còn
     một drawImage, hình viền giữ nguyên y hệt. */
  const k=Math.max(2,dw*0.030);
  const qW=Math.max(4,Math.round(dw/4)*4),qH=Math.max(4,Math.round(dh/4)*4);
  const key=img.src+"|"+sx+","+sy+","+sw+","+sh+"|"+
   o.outline+"|"+qW+"x"+qH;
  let comp=outlinedFrameCache.get(key);
  if(comp){outlinedFrameCache.delete(key);
   outlinedFrameCache.set(key,comp)}
  else{
   const sil=tintedFrame(img,sx,sy,sw,sh,
    "silhouette:"+o.outline);
   comp=document.createElement("canvas");
   comp.width=Math.ceil(qW+k*2);
   comp.height=Math.ceil(qH+k*2);
   const x=comp.getContext("2d");
   x.globalAlpha=0.92;
   for(const[ox,oy]of[[-k,0],[k,0],[0,-k],[0,k],
     [-k*0.72,-k*0.72],[k*0.72,-k*0.72],
     [-k*0.72,k*0.72],[k*0.72,k*0.72]])
    x.drawImage(sil,k+ox,k+oy,qW,qH);
   x.globalAlpha=1;
   x.drawImage(img,sx,sy,sw,sh,k,k,qW,qH);
   outlinedFrameCache.set(key,comp);
   if(outlinedFrameCache.size>480)
    outlinedFrameCache.delete(
     outlinedFrameCache.keys().next().value);
  }
  c.drawImage(comp,dx-k,dy-k,dw+k*2,dh+k*2);
  return;
 }
 if(CHAR_FILTER[id]){
  c.drawImage(tintedFrame(img,sx,sy,sw,sh,CHAR_FILTER[id]),
   dx,dy,dw,dh);
  return;
 }
 c.drawImage(img,sx,sy,sw,sh,dx,dy,dw,dh);
}
/* Vẽ nhân vật: anim idle|run|attack|hurt, dir 0=lên 1=trái 2=xuống 3=phải,
   prog 0..1 tiến trình attack/hurt, t giây cho idle/run */
function drawChar(id,x,y,o){
 o=o||{};const s=o.scale||0.62,anim=o.anim||"idle",t=o.t||0;
 const c=o.ctx||ctx; /* 0.1.95: bầy quái menu vẽ lên canvas phủ riêng */
 c.save();
 if(o.alpha!=null)c.globalAlpha=o.alpha;
 if(o.fall){ /* ngã khi chết: xoay quanh chân + mờ dần */
  c.translate(x,y);c.rotate(-o.fall*1.35);c.translate(-x,-y);
  c.globalAlpha*=1-o.fall*0.85;
 }
 if(PG_MONSTERS[id]){
  const cfg=PG_MONSTERS[id];
  const img=IMG["pg_"+id+(o.variant?"_"+o.variant:"")];
  if(img&&img.complete&&img.naturalWidth){
   const fps=anim==="attack"?18:12;
   const f=Math.floor(t*fps+(o.phase||0)*3)%cfg.frames;
   const sx=(f%cfg.cols)*cfg.fw,sy=Math.floor(f/cfg.cols)*cfg.fh;
   const pulse=anim==="attack"?1+Math.sin((o.prog||0)*Math.PI)*0.07:1;
   const dw=cfg.fw*s*pulse,dh=cfg.fh*s*pulse;
   const prevSmooth=c.imageSmoothingEnabled;
   c.imageSmoothingEnabled=false;
   c.translate(x,y);if(o.flip)c.scale(-1,1);
   c.drawImage(img,sx,sy,cfg.fw,cfg.fh,-cfg.ax*s*pulse,-cfg.ay*s*pulse,dw,dh);
   c.imageSmoothingEnabled=prevSmooth;
  }
 }else if(NEW_CHARS[id]){
  const evoLv=typeof minionMaxLevel==="function"
   ?minionMaxLevel():10;
  const stageLv=(o.level||1)>=evoLv?10:1;
  const img=IMG["hero_"+id+"_lv"+stageLv],fs=256,cfg=NEW_CHARS[id];
  if(img&&img.complete&&img.naturalWidth){
   let row,f;
   const ph=o.phase||0;
   let offY=0,scX=1,scY=1,tilt=0;
   if(anim==="attack"){
    row=1;
    const pr=clamp(o.prog||0,0,1);
    const eased=1-(1-pr)*(1-pr);
    f=Math.min(cfg.atkFrames-1,Math.floor(eased*cfg.atkFrames));
    const pulse=Math.sin(pr*Math.PI);
    scX=1+pulse*0.035;scY=1-pulse*0.025;
   }else{
    row=0;
    const framePos=o.animFrame!=null
     ?o.animFrame
     :(t*(anim==="run"?5.0:2.8)+ph);
    f=((Math.floor(framePos)%cfg.frames)+cfg.frames)%cfg.frames;
    if(anim==="run"){
     const step=Math.abs(Math.sin(t*4.6+ph));
     offY=-step*2.2;
     scX=1+(1-step)*0.02;scY=1-(1-step)*0.02;
    }else{
     const br=Math.sin(t*2.2+ph);
     scX=1+br*0.016;scY=1-br*0.016;
    }
   }
   if(anim==="hurt")tilt=-0.055*Math.sin((o.prog||0)*Math.PI);
   const w=fs*s;
   c.translate(x,y+offY);if(o.flip)c.scale(-1,1);
   if(tilt)c.rotate(tilt);
   if(scX!==1||scY!==1)c.scale(scX,scY);
   /* 0.1.98: Tướng luôn viền trắng mọi nơi vẽ (trận, màn hình
      chờ, menu, xác ngã, bóng hồi sinh, trang kiểm chứng);
      chỉ phân thân bóng Sát Thủ truyền outline:false */
   const oo=o.outline===false?o:
    Object.assign({},o,{outline:HERO_OUTLINE});
   blitFrame(img,f*fs,row*fs,fs,fs,-w/2,-cfg.anchorY*s,w,w,oo,id,c);
  }
 }else if(id==="boss"||id==="boss_1_2"||id==="boss_1_3"||id==="boss_2_1"||id==="boss_2_2"||id==="boss_2_3"||id==="boss_3_1"||id==="boss_3_2"||id==="boss_3_3"){
  const isP2=(id==="boss_1_3"||id==="boss_2_3"||id==="boss_3_3")&&(o.bossForm||1)>=2;
  const isHiRes256=id==="boss_2_1"||id==="boss_2_2"||id==="boss_2_3"||id==="boss_3_1"||id==="boss_3_2"||id==="boss_3_3";
  const bPref=id==="boss_3_3"?(isP2?"boss33p2":"boss33"):id==="boss_3_2"?"boss32":id==="boss_3_1"?"boss31":id==="boss_2_3"?(isP2?"boss23p2":"boss23"):id==="boss_2_2"?"boss22":id==="boss_2_1"?"boss21":id==="boss_1_3"?(isP2?"boss13p2":"boss13"):id==="boss_1_2"?"boss12":"boss11";
  const stKey=BOSS11_STRIPS[anim]?anim:(anim==="attack"?"attack":anim==="run"?"run":"idle");
  const cfg=BOSS11_STRIPS[stKey],img=getBossStrip(bPref,stKey);
  if(img&&img.complete&&img.naturalWidth){
   const fw=isHiRes256?256:96,fh=isHiRes256?256:96,ax=isHiRes256?128:48,ay=isHiRes256?244:84;
   const f=(stKey==="attack"||stKey==="skill2")
    ?bossNonLinearFrame(o.prog||0,cfg.frames)
    :Math.floor(t*cfg.fps+(o.phase||0))%cfg.frames;
   /* Cân tỉ lệ tăng dần tự nhiên: 2-1 (0.72) < 2-2 (0.80) < 2-3 (0.86/0.94) < 3-1/3-2 (0.88) < 3-3 (0.96/1.02) */
   const bs=s*(id==="boss_3_3"?(isP2?0.98:1.06):id==="boss_3_2"?0.88:id==="boss_3_1"?0.88:id==="boss_2_3"?(isP2?0.94:0.86):id==="boss_2_2"?0.80:id==="boss_2_1"?0.72:id==="boss_1_3"?(isP2?2.62:2.48):id==="boss_1_2"?2.45:2.35);
   const prevSmooth=c.imageSmoothingEnabled;
   c.imageSmoothingEnabled=isHiRes256;
   const isFloater=id==="boss_3_1"||id==="boss_3_2"||id==="boss_3_3"||id==="boss_2_2"||(id==="boss_2_3"&&isP2);
   let offX=0,offY=0,scX=1,scY=1,tilt=0;
   const ph=o.phase||0;
   if(stKey==="attack"||stKey==="skill2"){
    const pr=clamp(o.prog||0,0,1);
    const isHeavy=stKey==="skill2";
    const lungeAmt=(id==="boss_3_1"||id==="boss_1_3")?(isHeavy?6:4):(isHeavy?14:11);
    if(pr<0.42){
     const k=pr/0.42;
     offX=-5*k;offY=isHeavy?3*k:1.5*k;
     scX=1+0.045*k;scY=1-0.045*k;
     tilt=-0.045*k;
    }else if(pr<0.74){
     const k=Math.sin(((pr-0.42)/0.32)*Math.PI);
     offX=lungeAmt*k;offY=-4.5*k;
     scX=1+0.065*k;scY=1-0.04*k;
     tilt=0.06*k;
    }else{
     const k=1-(pr-0.74)/0.26;
     offX=lungeAmt*0.25*k;
    }
   }else if(isFloater){
    offY=Math.sin(t*2.6+ph)*(id==="boss_3_1"?4.5:5.2);
    if(stKey==="run")tilt=0.045;
   }else if(stKey==="run"){
    const step=Math.abs(Math.sin(t*cfg.fps*0.78+ph));
    offY=-step*5.5;
    scX=1+(1-step)*0.035;scY=1-(1-step)*0.035;
    tilt=0.03*(step-0.5);
   }else{
    /* Nhịp thở nhẹ khi đứng yên */
    const br=Math.sin(t*2.2+ph);
    scX=1+br*0.015;scY=1-br*0.015;
   }
   if(anim==="hurt"){tilt-=0.11*Math.sin((o.prog||0)*Math.PI);scX*=1.05;scY*=0.95;}
   /* Toàn bộ strip Boss (Map 1, 2, 3) đã chuẩn hóa quay mặt PHẢI -> o.flip=false là PHẢI, o.flip=true là TRÁI */
   c.translate(x,y+offY);
   if(o.flip)c.scale(-1,1);
   if(offX)c.translate(offX,0);
   if(tilt)c.rotate(tilt);
   if(scX!==1||scY!==1)c.scale(scX,scY);
   blitFrame(img,f*fw,0,fw,fh,-ax*bs,-ay*bs,fw*bs,fh*bs,o,bPref,c);
   c.imageSmoothingEnabled=prevSmooth;
  }
 }else if(TS_BOSS_MAP[id]){
  const tsId=TS_BOSS_MAP[id],fs=192,feetY=136;
  const img=tsImg(tsId+"-"+(anim==="attack"?"attack":anim==="run"?"run":"idle"));
  if(img.complete&&img.naturalWidth){
   const frames=img._frames||(img._frames=Math.max(1,Math.round(img.naturalWidth/fs)));
   let f;
   if(anim==="attack")f=Math.min(frames-1,Math.floor((o.prog||0)*frames));
   else f=Math.floor(t*(anim==="run"?10:7)+(o.phase||0))%frames;
   /* Khung 192 nhỏ hơn khung lancer 320 của Giã Gạo Vương -> nhân 1.48 để to ngang tầm Boss */
   const bs=s*1.48,w=fs*bs,h=fs*bs;
   c.translate(x,y);if(o.flip)c.scale(-1,1);
   blitFrame(img,f*fs,0,fs,fs,-w/2,-feetY*bs,w,h,o,tsId,c);
  }
 }else if(TS_UNITS.includes(id)||TS_LANCERS.includes(id)){
  const lancer=TS_LANCERS.includes(id),fs=lancer?320:192,feetY=lancer?198:136;
  let img;
  if(anim==="attack"&&lancer){
   const dirs=["Right","DownRight","Down","DownRight","Right","UpRight","Up","UpRight"];
   const sector=((Math.round((o.angle||0)/(Math.PI/4))%8)+8)%8;
   img=tsImg(id+"-attack-"+dirs[sector]);
  }else img=tsImg(id+"-"+(anim==="attack"?"attack":anim==="run"?"run":"idle"));
  if(img.complete&&img.naturalWidth){
   const frames=img._frames||(img._frames=Math.max(1,Math.round(img.naturalWidth/fs)));
   let f;
   if(anim==="attack")f=Math.min(frames-1,Math.floor((o.prog||0)*frames));
   else f=Math.floor(t*(anim==="run"?10:7)+(o.phase||0))%frames;
   const w=fs*s,h=fs*s;
   c.translate(x,y);if(o.flip)c.scale(-1,1);
   blitFrame(img,f*fs,0,fs,fs,-w/2,-feetY*s,w,h,o,id,c);
  }
 }else if(LPC_CHARS[id]){
  const img=IMG["lpc_"+id],fs=128;
  if(img.complete&&img.naturalWidth){
   let row,f;
   if(anim==="hurt"){row=8;f=Math.min(5,Math.floor((o.prog||0)*6))}
   else if(anim==="attack"){row=4+(o.dir==null?2:o.dir);
    f=Math.min(LPC_CHARS[id].atk-1,Math.floor((o.prog||0)*LPC_CHARS[id].atk))}
   else{row=o.dir==null?2:o.dir;
    f=anim==="run"?1+Math.floor(t*9+(o.phase||0))%8:0}
   const w=fs*s;
   blitFrame(img,f*fs,row*fs,fs,fs,x-w/2,y-116*s,w,w,o,id,c);
  }
 }else if(CRITTERS[id]){
  const crit=CRITTERS[id],img=IMG["crit_"+id];
  if(img.complete&&img.naturalWidth){
   const f=Math.floor(t*crit.fps+(o.phase||0))%crit.frames;
   c.translate(x,y);if(o.flip)c.scale(-1,1);
   blitFrame(img,f*crit.fw,0,crit.fw,crit.fh,-crit.ox*s,-crit.oy*s,crit.fw*s,crit.fh*s,o,id,c);
  }
 }
 c.restore();
}
/* trạng thái hoạt ảnh mượt từ chuyển động thật của thực thể
   (dùng EMA tốc độ + hysteresis + pha liên tục để tuyệt đối không giật khung hay lật trái/phải liên tục) */
function entityAnim(e,dt,attacking,attackProg){
 const safeDt=Math.max(0.001,Math.min(0.1,dt||0.016));
 const px=e._px==null?e.x:e._px,py=e._py==null?e.y:e._py;
 const vx=dt>0?(e.x-px)/safeDt:0,vy=dt>0?(e.y-py)/safeDt:0;
 e._px=e.x;e._py=e.y;
 const sp=Math.hypot(vx,vy);
 e._spEma=e._spEma==null?sp:(e._spEma*0.72+sp*0.28);
 if(e._animSeed==null)e._animSeed=Math.random()*4;
 if(e._animPhase==null)e._animPhase=e._animSeed;
 const moving=e._isMoving?(e._spEma>10):(e._spEma>20);
 e._isMoving=moving;
 const nowT=(typeof G!=="undefined"&&G)?(G.time||0):(performance.now()/1000);
 if(e.boss){
  /* Boss luôn quay mặt theo đúng chiều dịch chuyển thực tế vx (vx < 0 nhìn trái, vx > 0 nhìn phải);
     chỉ dùng e.face khi đứng yên -> tuyệt đối không bao giờ đi giật lùi */
  if(Math.abs(vx)>4)e._flip=vx<0;
  else e._flip=(e.face||1)<0;
  if(sp>14)e._angle=Math.atan2(vy,vx);
 }else{
  if(moving&&sp>14)e._angle=Math.atan2(vy,vx);
  let wantFlip=e._flip;
  if(Math.abs(vx)>16)wantFlip=vx<0;
  else if(e.face!=null)wantFlip=e.face<0;
  if(wantFlip!==e._flip&&(!e._flipLockUntil||nowT>=e._flipLockUntil)){
   e._flip=!!wantFlip;
   e._flipLockUntil=nowT+0.28;
  }
 }
 const a=e._angle==null?Math.PI/2:e._angle;
 const dir=Math.abs(Math.sin(a))>Math.abs(Math.cos(a))?(Math.sin(a)>0?2:0):(Math.cos(a)>0?3:1);
 const animState=attacking&&!moving?"attack":moving?"run":"idle";
 if(dt>0)e._animPhase+=safeDt*(animState==="run"?5.0:2.8);
 return{anim:animState,prog:attackProg||0,
  flip:!!e._flip,angle:a,dir:dir,phase:e._animSeed,animFrame:e._animPhase};
}

/* ---------------- NỀN MÀN CHƠI (vẽ sẵn 1 lần) ---------------- */
let fieldGame=null,fieldMenu=null,decorGame=[],decorMenu=[];
function seeded(seed){let s=seed;return()=>{s=(s*1103515245+12345)%2147483648;return s/2147483648}}
/* Nền màn chơi: chất liệu từ chính pixel ảnh Ngài duyệt:
   - assets/bg-field-sparse.webp (0.1.78): cùng tranh cỏ/ao
     xanh ngọc hai góc của bg-field.webp nhưng đã tỉa thưa
     mạnh cây/bụi/đá/rào/bóng tối ở rìa theo chốt của Ngài -
     giữ nguyên phong cách/màu cỏ/bố cục, tầm nhìn thoáng,
     không vẽ lại cảnh nền thành game khác. File tranh gốc
     bg-field.webp giữ nguyên trong assets để quay lại được.
   - assets/road-stone.webp: texture đá phiến be ấm cắt từ ảnh
     sân chuẩn, lát cả mặt sân, đường chữ thập và đường ngoài.
   - assets/arena-plaza.webp: chỉ còn cắt bệ tròn giữa (họa tiết
     kim cương vàng/xanh ngọc) đặt đúng tâm sân; toàn bộ lưới
     gạch, chữ thập, gờ viền và cổng vẽ lại trên một hệ tọa độ
     ở drawArena vì ảnh sân cũ lệch tâm (0.1.18).
   Tháp phụ và lâu đài giữ nguyên model ảnh đã duyệt, cấm
   thay đổi. */
const BG_FIELD=loadImg("assets/bg-field-sparse.webp");
/* 0.1.83: 10 ảnh nền map trận Ngài duyệt (1600x900 WebP q72,
   tổng 1.793.396 byte, gốc 10.056.138 byte). Mỗi trận bắt đầu
   random đúng 1 ảnh và CHỈ tải ảnh được chọn: 9 ảnh còn lại
   không tải, không preload. Ảnh đã có sẵn cây nhỏ ở góc, hoa,
   cỏ nhỏ, sông/ngòi/ao nên không vẽ chồng cây/ao trang trí nữa;
   sân đá + đường chữ thập vẫn vẽ trên ảnh như cũ. */
const MAP_BG_PATHS=Array.from({length:10},(_,i)=>
 "assets/maps/map-"+String(i+1).padStart(2,"0")+".webp");
const MAP2_BG_PATHS=Array.from({length:10},(_,i)=>
 "assets/maps/map2-"+String(i+1).padStart(2,"0")+".webp");
const MAP3_BG_PATHS=Array.from({length:10},(_,i)=>
 "assets/maps/map3-"+String(i+1).padStart(2,"0")+".webp");
let mapBgIndex=-1,mapBgImg=null,mapBgTheme=1;
let menuBgIndex=-1,menuBgImg=null,menuBgTheme=1;
function pickRandomMapBg(theme){
 mapBgTheme=theme===3?3:(theme===2||theme===true)?2:1;
 const pool=mapBgTheme===3?MAP3_BG_PATHS:mapBgTheme===2?MAP2_BG_PATHS:MAP_BG_PATHS;
 mapBgIndex=Math.floor(Math.random()*pool.length);
 const img=loadImg(pool[mapBgIndex]);
 img.decoding="async";
 mapBgImg=img;
 img.addEventListener("load",()=>{if(mapBgImg===img)rebuildFields()});
 return mapBgIndex;
}
function menuReachedMapTheme(){
 if(typeof worldMap2Completed==="function"&&worldMap2Completed())return 3;
 if(typeof worldMap1Completed==="function"&&worldMap1Completed())return 2;
 if(typeof save!=="undefined"&&save&&save.worldMap&&save.worldMap.stages){
  const st=save.worldMap.stages;
  if(["3-1","3-2","3-3"].some(id=>st[id]&&st[id].completed))return 3;
  if(["2-1","2-2","2-3"].some(id=>st[id]&&st[id].completed))return 2;
 }
 return 1;
}
function rebuildMenuField(){
 if(!W||!H)return;
 const mcx=W>820?CX+215:CX;
 fieldMenu=buildField(mcx,CY,777,false);decorMenu=fieldMenu.decor;
}
function pickRandomMenuBg(forceTheme){
 const theme=forceTheme||(typeof menuReachedMapTheme==="function"?menuReachedMapTheme():1);
 const pool=theme===3?MAP3_BG_PATHS:theme===2?MAP2_BG_PATHS:MAP_BG_PATHS;
 let next=Math.floor(Math.random()*pool.length);
 if(theme===menuBgTheme&&pool.length>1&&next===menuBgIndex)
  next=(next+1+Math.floor(Math.random()*(pool.length-1)))%pool.length;
 menuBgTheme=theme;
 menuBgIndex=next;
 const img=loadImg(pool[menuBgIndex]);
 img.decoding="async";
 menuBgImg=img;
 if(img.complete&&img.naturalWidth)rebuildMenuField();
 else img.addEventListener("load",()=>{if(menuBgImg===img)rebuildMenuField()});
 return menuBgIndex;
}
const ARENA_PLAZA=loadImg("assets/arena-plaza.webp");
const ROAD_STONE=loadImg("assets/road-stone.webp");
/* Vòng tháp cốt lõi đặt đúng tỉ lệ ảnh chuẩn: tâm tháp phụ ở
   khoảng 63% bán kính sân, đế tháp nằm gọn trong vòng đá.
   0.1.34: vòng slot là HÌNH TRÒN thật (bán kính ngang = dọc)
   ở mọi khổ màn: trước đây màn dọc ép bán kính dọc xuống 150
   và lớp ngoài cộng lệch 128/96 thành elip, góc chia đều trên
   giấy nhưng nhìn trên màn bị méo, slot lớp ngoài đè gần slot
   trong. Nay 5–8 slot chia đều góc trên một vòng tròn, 9–12
   slot giữ nguyên vòng trong 8 ô và đẩy phần thừa ra vòng
   ngoài cùng tâm, cách vòng trong một khoảng rõ (92–122). */
function coreSlotRadii(){
 const r=clamp(Math.min(W,H)*0.235,84,190);
 return{x:r,y:r};
}
function slotRingRadii(){
 const inner=coreSlotRadii().x;
 const gap=clamp(inner*0.70,92,122);
 /* trần theo chiều ngắn của màn: tháp lớp ngoài ở góc chéo
    không chui dưới HUD trên/dưới hay bảng DPS góc phải */
 const cap=Math.min(W,H)/2-58;
 const outer=Math.max(inner+72,Math.min(inner+gap,cap));
 return{inner:inner,outer:outer};
}
/* Hình học sân suy từ ảnh: vòng đá lớn như ảnh dựng nhưng chỉ
   bo đủ vòng tháp cốt lõi và thừa một phần đá quanh đế tháp;
   mở slot lớp ngoài (>8) vòng đá chỉ nở vừa đủ ôm tâm tháp
   lớp ngoài + 20 (trước đây nở tới mép màn, sân chạm HUD trên
   dưới, đường chữ thập phình theo). Bề rộng đường, bệ giữa và
   vòng họa tiết luôn theo bán kính cốt lõi coreR nên mở thêm
   slot không làm sân/đường/bẫy nhảy hình; đường trong vòng
   rộng theo đúng tỉ lệ ảnh gốc (0,374 bán kính cốt lõi),
   đường ngoài chỉ 50% bề rộng đường trong, chênh rõ. */
function plazaGeom(){
 const rings=slotRingRadii();
 let count=2;
 if(typeof unlockedSlotCount==="function")count=unlockedSlotCount();
 if(typeof G!=="undefined"&&G&&G.slots)count=Math.max(count,G.slots);
 let coreR=clamp(Math.min(W,H)*0.306,215,300);
 coreR=Math.max(coreR,rings.inner+85);
 coreR=Math.min(coreR,Math.min(W,H)*0.49);
 let radius=coreR;
 if(count>8)radius=Math.max(radius,rings.outer+20);
 radius=Math.min(radius,Math.min(W,H)*0.485);
 const roadW=coreR*0.374;
 return{rx:radius,ry:radius,coreR:coreR,roadW:roadW,roadOutW:roadW*0.50};
}
/* ----- SÂN ĐÁ VẼ LẠI TRÊN MỘT HỆ TỌA ĐỘ (0.1.18) -----
   Ảnh sân cũ là elip lệch tâm: tâm elip, tâm chữ thập và tâm
   bệ giữa nằm ba chỗ khác nhau nên gạch lệch đường, đường lệch
   cổng viền. Nay toàn bộ lưới gạch trong sân, đường chữ thập,
   gờ viền, bốn cổng và đường ngoài đều suy từ đúng một tâm
   (cx,cy), một bán kính R, một bề rộng đường roadW và một pha
   gạch neo tại tâm: gạch cắt đúng biên vòng tròn, không tràn,
   không hụt, mối gạch qua cổng liên tục. Chất liệu vẫn là
   texture đá cắt từ ảnh chuẩn (road-stone) và bệ giữa cắt từ
   chính ảnh sân chuẩn; tháp đã duyệt không đổi. */
function stoneTile(x,dx,dy,w,h,flipX,flipY,sx,sw){
 if(!ROAD_STONE.complete||!ROAD_STONE.naturalWidth)return;
 x.save();x.translate(dx+w/2,dy+h/2);
 x.scale(flipX?-1:1,flipY?-1:1);
 /* vẽ thừa 1px mỗi chiều để không hở khe giữa hai tile */
 x.drawImage(ROAD_STONE,sx||0,0,sw||ROAD_STONE.naturalWidth,
  ROAD_STONE.naturalHeight,-w/2-0.5,-h/2-0.5,w+1,h+1);
 x.restore();
}
function drawDiamondInlay(x,px,py,size,rot){
 x.save();x.translate(px,py);x.rotate(rot||0);
 x.fillStyle="#c9a24d";x.strokeStyle="rgba(96,72,30,.75)";x.lineWidth=1.4;
 x.beginPath();x.moveTo(0,-size);x.lineTo(size*0.72,0);
 x.lineTo(0,size);x.lineTo(-size*0.72,0);x.closePath();x.fill();x.stroke();
 x.fillStyle="#2fa8a0";
 x.beginPath();x.moveTo(0,-size*0.55);x.lineTo(size*0.4,0);
 x.lineTo(0,size*0.55);x.lineTo(-size*0.4,0);x.closePath();x.fill();
 x.restore();
}
/* Đường ngoài vòng: bắt đầu đúng miệng cổng (bề rộng bằng
   đường trong), thu hẹp dần qua đoạn đệm đá rồi chạy thẳng ra
   mép màn hình ở bề rộng đường ngoài. Tile dùng cùng tỉ lệ và
   cùng pha neo tâm như đường trong nên mối gạch khớp qua cổng,
   mép đường thẳng hàng mép cổng, không chồng chéo. */
function drawRoadStrip(x,cx,cy,dir,len,g){
 const R=g.rx,roadW=g.roadW,outW=g.roadOutW;
 const tileH=roadW*252/208;
 const apron=clamp(R*0.22,36,64);
 len=Math.max(len,R+apron+8);
 const ang=[Math.PI,-Math.PI/2,0,Math.PI/2][dir];
 x.save();x.translate(cx,cy);x.rotate(ang);
 const poly=()=>{
  x.beginPath();
  x.moveTo(-roadW/2,R-4);x.lineTo(roadW/2,R-4);
  x.lineTo(outW/2,R+apron);x.lineTo(outW/2,len);
  x.lineTo(-outW/2,len);x.lineTo(-outW/2,R+apron);
  x.closePath();
 };
 x.save();poly();x.clip();
 x.fillStyle="#ddd2b8";x.fillRect(-roadW/2,R-4,roadW,len-R+4);
 const k0=Math.floor((R-4)/tileH-0.5),k1=Math.ceil(len/tileH+0.5);
 for(let k=k0;k<=k1;k++)
  stoneTile(x,-roadW/2,k*tileH-tileH/2,roadW,tileH,false,!!(k%2));
 x.restore();
 /* mép đường: một nét viền đá chạy liên tục từ cổng ra ngoài */
 x.strokeStyle="rgba(96,82,60,.55)";x.lineWidth=2.5;x.lineJoin="round";
 [-1,1].forEach(sgn=>{
  x.beginPath();
  x.moveTo(sgn*roadW/2,R-2);
  x.lineTo(sgn*outW/2,R+apron);
  x.lineTo(sgn*outW/2,len);
  x.stroke();
 });
 x.restore();
}
/* Một nhánh chữ thập trong vòng, cắt đúng biên vòng tròn */
function drawCrossBand(x,cx,cy,g,rot){
 const R=g.rx,roadW=g.roadW,tileH=roadW*252/208;
 x.save();x.translate(cx,cy);x.rotate(rot);
 x.beginPath();x.arc(0,0,R,0,7);x.clip();
 x.fillStyle="#e2d7bd";x.fillRect(-roadW/2,-R,roadW,2*R);
 const k1=Math.ceil(R/tileH+0.5);
 for(let k=-k1;k<=k1;k++)
  stoneTile(x,-roadW/2,k*tileH-tileH/2,roadW,tileH,false,!!(k%2));
 x.restore();
 /* mép đường thẳng, dài đúng tới điểm cắt vòng tròn */
 const half=Math.sqrt(Math.max(0,R*R-(roadW/2)*(roadW/2)));
 x.save();x.translate(cx,cy);x.rotate(rot);
 [-1,1].forEach(sgn=>{
  x.strokeStyle="rgba(110,94,68,.65)";x.lineWidth=3;
  x.beginPath();x.moveTo(sgn*roadW/2,-half);
  x.lineTo(sgn*roadW/2,half);x.stroke();
  x.strokeStyle="rgba(255,250,230,.45)";x.lineWidth=1.6;
  x.beginPath();x.moveTo(sgn*(roadW/2-4),-half);
  x.lineTo(sgn*(roadW/2-4),half);x.stroke();
 });
 x.restore();
}
function drawArena(x,cx,cy){
 const g=plazaGeom(),R=g.rx,roadW=g.roadW;
 const rimW=clamp(R*0.055,13,20);
 /* đường ngoài trước, sân phủ lên miệng cổng */
 drawRoadStrip(x,cx,cy,0,cy+g.roadOutW,g);
 drawRoadStrip(x,cx,cy,2,H-cy+g.roadOutW,g);
 drawRoadStrip(x,cx,cy,3,cx+g.roadOutW,g);
 drawRoadStrip(x,cx,cy,1,W-cx+g.roadOutW,g);
 /* bóng mềm của cả sân trên cỏ */
 x.save();
 x.shadowColor="rgba(24,44,20,.35)";x.shadowBlur=18;x.shadowOffsetY=8;
 x.fillStyle="#ddd2b8";
 x.beginPath();x.arc(cx,cy,R,0,7);x.fill();
 x.restore();
 /* lưới gạch mặt sân: neo tâm, cắt đúng biên vòng tròn */
 x.save();
 x.beginPath();x.arc(cx,cy,R,0,7);x.clip();
 x.fillStyle="#ddd2b8";x.fillRect(cx-R,cy-R,2*R,2*R);
 const sc=roadW/208,fw=176*sc,fh=252*sc;
 const i1=Math.ceil(R/fw+0.5),j1=Math.ceil(R/fh+0.5);
 for(let i=-i1;i<=i1;i++)for(let j=-j1;j<=j1;j++){
  const dx=cx+i*fw-fw/2,dy=cy+j*fh-fh/2;
  stoneTile(x,dx,dy,fw,fh,!!((i+j)%2),!!(j%2),16,176);
  const hash=((i*73856093)^(j*19349663))>>>0,t=(hash%100)/100;
  x.fillStyle=t>0.5?"rgba(255,244,214,"+((t-0.5)*0.16)+")"
   :"rgba(122,110,82,"+((0.5-t)*0.12)+")";
  x.fillRect(dx,dy,fw,fh);
 }
 /* vòng họa tiết đồng tâm, bị chữ thập phủ lên như ảnh chuẩn;
    theo coreR để mở slot lớp ngoài không làm họa tiết nhảy */
 x.strokeStyle="rgba(176,148,96,.55)";x.lineWidth=3;
 x.beginPath();x.arc(cx,cy,g.coreR*0.615,0,7);x.stroke();
 x.strokeStyle="rgba(255,250,230,.50)";x.lineWidth=2;
 x.beginPath();x.arc(cx,cy,g.coreR*0.582,0,7);x.stroke();
 x.restore();
 /* đường chữ thập cùng tâm, cùng pha gạch với đường ngoài */
 drawCrossBand(x,cx,cy,g,0);
 drawCrossBand(x,cx,cy,g,Math.PI/2);
 /* gờ viền đá chia khối, đứt đúng bốn cổng bề rộng roadW */
 const tones=["#e6dcc4","#ded2b6","#e9e0ca","#d8cbac","#e2d6ba"];
 x.save();
 x.beginPath();
 x.rect(cx-R-4,cy-R-4,2*R+8,2*R+8);
 x.rect(cx-roadW/2,cy-R-4,roadW,rimW+8);
 x.rect(cx-roadW/2,cy+R-rimW-4,roadW,rimW+8);
 x.rect(cx-R-4,cy-roadW/2,rimW+8,roadW);
 x.rect(cx+R-rimW-4,cy-roadW/2,rimW+8,roadW);
 x.clip("evenodd");
 const segs=64;
 for(let i=0;i<segs;i++){
  const a0=i*2*Math.PI/segs,a1=(i+1)*2*Math.PI/segs;
  x.beginPath();
  x.arc(cx,cy,R,a0,a1);
  x.arc(cx,cy,R-rimW,a1,a0,true);
  x.closePath();
  x.fillStyle=tones[((i*2654435761)>>>0)%tones.length];
  x.fill();
  x.strokeStyle="rgba(112,96,70,.55)";x.lineWidth=1.2;x.stroke();
 }
 x.restore();
 /* viền trong/ngoài của gờ, chỉ chạy giữa các cổng */
 const ga=Math.asin(clamp((roadW/2)/R,0,1));
 for(let q=0;q<4;q++){
  const mid=-Math.PI/4+q*Math.PI/2,span=Math.PI/4-ga;
  [[R,"rgba(96,82,60,.65)",2.5],[R-rimW,"rgba(96,82,60,.55)",2.2],
   [R-rimW/2,"rgba(255,250,230,.40)",1.6]].forEach(cfg=>{
   x.strokeStyle=cfg[1];x.lineWidth=cfg[2];
   x.beginPath();x.arc(cx,cy,cfg[0],mid-span,mid+span);x.stroke();
  });
 }
 /* mặt cắt gờ tại hai mép mỗi cổng, thẳng hàng mép đường */
 for(let q=0;q<4;q++){
  const base=q*Math.PI/2;
  [-1,1].forEach(sgn=>{
   const a=base+sgn*ga;
   x.strokeStyle="rgba(96,82,60,.70)";x.lineWidth=2.5;
   x.beginPath();
   x.moveTo(cx+Math.cos(a)*(R-rimW),cy+Math.sin(a)*(R-rimW));
   x.lineTo(cx+Math.cos(a)*R,cy+Math.sin(a)*R);
   x.stroke();
  });
 }
 /* bệ tròn giữa vẽ lại bằng hình học đối xứng (0.1.63, Ngài
    chốt): ảnh bệ cũ là elip, ô kim cương xếp lệch không đều
    quanh tâm nên bỏ hẳn ảnh cắt; nay gạch quạt 24 múi, vòng
    đồng tâm và 8 ô kim cương xanh chia đều 45 độ quanh đúng
    tâm sân (cx,cy), theo coreR không phình khi mở slot ngoài */
 const medR=g.coreR*0.30;
 x.save();
 x.beginPath();x.arc(cx,cy,medR,0,7);x.clip();
 x.fillStyle="#e7dcc0";x.fillRect(cx-medR,cy-medR,2*medR,2*medR);
 /* mặt trong: 12 múi gạch quạt luân phiên hai tông đá */
 for(let i=0;i<12;i++){
  const a0=i*Math.PI/6,a1=a0+Math.PI/6;
  x.beginPath();x.moveTo(cx,cy);
  x.arc(cx,cy,medR*0.68,a0,a1);x.closePath();
  x.fillStyle=i%2?"#e2d6ba":"#eadfc6";x.fill();
  x.strokeStyle="rgba(130,108,68,.45)";x.lineWidth=1.4;x.stroke();
 }
 /* vành ngoài: 24 viên gạch quạt bằng nhau, mạch đều quanh tâm */
 for(let i=0;i<24;i++){
  const a0=i*Math.PI/12,a1=a0+Math.PI/12;
  x.beginPath();
  x.arc(cx,cy,medR*0.97,a0,a1);
  x.arc(cx,cy,medR*0.68,a1,a0,true);
  x.closePath();
  x.fillStyle=i%2?"#ded0b0":"#e9dfc6";x.fill();
  x.strokeStyle="rgba(120,100,64,.55)";x.lineWidth=1.4;x.stroke();
 }
 /* cánh hoa: 8 vòng tròn nhỏ đều 45 độ, tâm trên vành ngoài */
 x.strokeStyle="rgba(176,148,96,.65)";x.lineWidth=2;
 for(let q=0;q<8;q++){
  const a=q*Math.PI/4;
  x.beginPath();
  x.arc(cx+Math.cos(a)*medR*0.825,cy+Math.sin(a)*medR*0.825,
   medR*0.145,0,7);
  x.stroke();
 }
 x.restore();
 /* vòng đồng tâm + 8 ô kim cương xanh đều 45 độ */
 [[1,"rgba(150,120,70,.9)",3],[0.97,"rgba(255,248,220,.55)",1.8],
  [0.68,"rgba(150,120,70,.75)",2.4],[0.45,"rgba(176,148,96,.5)",1.8]
 ].forEach(cfg=>{
  x.strokeStyle=cfg[1];x.lineWidth=cfg[2];
  x.beginPath();x.arc(cx,cy,medR*cfg[0],0,7);x.stroke();
 });
 for(let q=0;q<8;q++){
  const a=q*Math.PI/4;
  drawDiamondInlay(x,cx+Math.cos(a)*medR*0.825,
   cy+Math.sin(a)*medR*0.825,medR*0.105,a+Math.PI/2);
 }
 /* họa tiết kim cương: bốn góc chéo + bốn đầu đường tại cổng */
 for(let q=0;q<4;q++){
  const da=Math.PI/4+q*Math.PI/2,dr=R-rimW-clamp(R*0.075,16,24);
  drawDiamondInlay(x,cx+Math.cos(da)*dr,cy+Math.sin(da)*dr,
   clamp(R*0.038,8,13),da+Math.PI/2);
  const ca=q*Math.PI/2,cr=R-rimW-clamp(R*0.06,13,19);
  drawDiamondInlay(x,cx+Math.cos(ca)*cr,cy+Math.sin(ca)*cr,
   clamp(R*0.030,7,10),ca+Math.PI/2);
 }
 return g;
}
function drawCleanField(x,cx,cy,seed){
 /* 0.1.83: nền trận là 1 trong 10 ảnh Ngài duyệt, random lúc
    bắt đầu trận (pickRandomMapBg), phủ kín màn (cover) căn tâm
    tranh vào tâm sân để vùng giữa trống luôn nằm dưới Lâu Đài,
    kể cả điện thoại dọc bị cắt hai bên. Ảnh chưa tải xong thì
    cỏ gradient tạm, tải xong rebuildFields vẽ lại ngay. Không
    vẽ chồng cây/ao/hoa trang trí: ảnh đã có sẵn đúng chốt
    (cây nhỏ ở góc, gần trung tâm nhỏ, hoa + cỏ nhỏ, không đá
    cộm, không cây lớn trong vùng chơi). */
 if(mapBgImg&&mapBgImg.complete&&mapBgImg.naturalWidth){
  const sc=Math.max(W/mapBgImg.naturalWidth,H/mapBgImg.naturalHeight);
  const dw=mapBgImg.naturalWidth*sc,dh=mapBgImg.naturalHeight*sc;
  const dx=clamp(cx-dw/2,Math.min(0,W-dw),0);
  const dy=clamp(cy-dh/2,Math.min(0,H-dh),0);
  x.drawImage(mapBgImg,dx,dy,dw,dh);
 }else{
  const base=x.createRadialGradient(cx,cy,40,cx,cy,Math.max(W,H)*0.72);
  if(mapBgTheme===3){
   base.addColorStop(0,"#e6f4ff");base.addColorStop(0.55,"#c8e2f5");
   base.addColorStop(1,"#9ac0de");
  }else if(mapBgTheme===2){
   base.addColorStop(0,"#f0cf88");base.addColorStop(0.55,"#dfb466");
   base.addColorStop(1,"#c49144");
  }else{
   base.addColorStop(0,"#97d95e");base.addColorStop(0.55,"#7cc74c");
   base.addColorStop(1,"#5da83c");
  }
  x.fillStyle=base;x.fillRect(0,0,W,H);
 }
}
function buildField(cx,cy,seed,clean){
 const c=document.createElement("canvas");
 /* canvas nền đúng độ phân giải thiết bị (W*VIEW*DPR = bề ngang
    màn hình thật x DPR): trước đây W*DPR thừa 1/VIEW mỗi chiều
    trên điện thoại (gấp ~2,7 lần số pixel) mà vẽ ra màn hình
    vẫn bị thu nhỏ lại, tốn bộ nhớ và băng thông mỗi khung */
 c.width=Math.max(2,Math.round(W*VIEW*DPR));
 c.height=Math.max(2,Math.round(H*VIEW*DPR));
 const x=c.getContext("2d");x.scale(VIEW*DPR,VIEW*DPR);
 x.imageSmoothingEnabled=true;
 x.imageSmoothingQuality="high";
 if(clean){
  /* map trận 0.1.83: 1 trong 10 ảnh nền random mỗi trận */
  drawCleanField(x,cx,cy,seed);
 }else{
  const mImg=(menuBgImg&&menuBgImg.complete&&menuBgImg.naturalWidth)?menuBgImg:
   (BG_FIELD.complete&&BG_FIELD.naturalWidth?BG_FIELD:null);
  if(mImg){
   /* phủ kín màn hình (cover), căn tâm tranh vào tâm sân (cx,cy)
      để khoảng thoáng giữa tranh luôn nằm dưới lâu đài */
   const sc=Math.max(W/mImg.naturalWidth,H/mImg.naturalHeight);
   const dw=mImg.naturalWidth*sc,dh=mImg.naturalHeight*sc;
   const dx=clamp(cx-dw/2,Math.min(0,W-dw),0);
   const dy=clamp(cy-dh/2,Math.min(0,H-dh),0);
   x.drawImage(mImg,dx,dy,dw,dh);
  }else{
   /* tranh chưa tải xong: nền mượt tạm theo chủ đề map, tải xong vẽ lại ngay */
   const g=x.createRadialGradient(cx,cy,40,cx,cy,Math.max(W,H)*0.75);
   if(menuBgTheme===3){g.addColorStop(0,"#dceaf6");g.addColorStop(0.55,"#b7d2e8");g.addColorStop(1,"#7ea2c2")}
   else if(menuBgTheme===2){g.addColorStop(0,"#e3be7a");g.addColorStop(0.55,"#c8964e");g.addColorStop(1,"#93642d")}
   else{g.addColorStop(0,"#8fd45a");g.addColorStop(0.55,"#6fbf45");g.addColorStop(1,"#4e9a34")}
   x.fillStyle=g;x.fillRect(0,0,W,H);
  }
 }
 /* sân đá tròn + đường chữ thập từ pixel ảnh đã duyệt */
 const plaza=drawArena(x,cx,cy);
 /* nắng ấm giữa sân + tối viền rất nhẹ: nhân vật/hiệu ứng nổi rõ,
    không đổi màu mặt cỏ */
 const sun=x.createRadialGradient(cx,cy,30,cx,cy,Math.min(W,H)*0.62);
 sun.addColorStop(0,"rgba(255,246,190,.14)");sun.addColorStop(1,"rgba(255,246,190,0)");
 x.fillStyle=sun;x.fillRect(0,0,W,H);
 const vg=x.createRadialGradient(cx,cy,Math.min(W,H)*0.46,cx,cy,Math.max(W,H)*0.80);
 vg.addColorStop(0,"rgba(0,0,0,0)");vg.addColorStop(1,"rgba(18,40,16,.18)");
 x.fillStyle=vg;x.fillRect(0,0,W,H);
 return{canvas:c,decor:[],plazaR:plaza.rx};
}
function rebuildFields(){
 if(!W||!H)return;
 fieldGame=buildField(CX,CY,12345,true);decorGame=fieldGame.decor;
 if(!menuBgImg)pickRandomMenuBg();
 const mcx=W>820?CX+215:CX;
 fieldMenu=buildField(mcx,CY,777,false);decorMenu=fieldMenu.decor;
}
/* tranh nền tải xong vẽ lại nền ngay cho đúng mặt cỏ phác thảo */
[BG_FIELD,ARENA_PLAZA,ROAD_STONE].forEach(im=>{
 if(!im.complete)im.addEventListener("load",rebuildFields)});
/* Trang trí mặt đất CỐ ĐỊNH: vị trí sinh một lần bằng hạt giống trong
   buildField, vẽ một khung duy nhất chọn theo pha hạt giống (d.ph).
   Không đổi khung theo thời gian, không cộng vận tốc vào tọa độ -
   chỉ mây (drawClouds) mới trôi. Lỗi cũ: sheet cây 1536px gồm 8 khung
   192px nhưng code cắt khung 256px rồi đổi khung theo thời gian, mỗi
   khung lệch ngang một đoạn nên cây trông như đang chạy. */
function drawDecor(d){
 const img=tsImg(d.kind==="sheep"?"sheep":d.kind==="stump"?"stump":
  d.kind==="goldstone"?"goldstone":d.kind+d.v);
 if(!img.complete||!img.naturalWidth)return;
 if(d.kind==="tree"){
  /* 0.1.80 (Ngài chốt): thu nhỏ cây trang trí 0,62 -> 0,42 */
  const fw=192,fh=img.naturalHeight,f=Math.floor(d.ph)%8,s=0.42*d.s*(256/fh);
  shadow(d.x,d.y+2,30*d.s,0.26);
  ctx.drawImage(img,f*fw,0,fw,fh,d.x-fw*s/2,d.y+18*0.42*d.s-fh*s,fw*s,fh*s);
 }else if(d.kind==="bush"){
  /* 0.1.80 (Ngài chốt): thu nhỏ bụi trang trí 0,85 -> 0,58 */
  const fs=128,f=Math.floor(d.ph)%8,s=0.58*d.s;
  shadow(d.x,d.y+2,20*d.s,0.22);
  ctx.drawImage(img,f*fs,0,fs,fs,d.x-fs*s/2,d.y-76*s,fs*s,fs*s);
 }else if(d.kind==="sheep"){
  const fs=128,f=Math.floor(d.ph)%6,s=d.s;
  shadow(d.x,d.y+2,24,0.22);
  ctx.save();ctx.translate(d.x,d.y);if(d.flip)ctx.scale(-1,1);
  ctx.drawImage(img,f*fs,0,fs,fs,-fs*s/2,-82*s,fs*s,fs*s);ctx.restore();
 }else{
  const s=(d.kind==="rock"?0.95:0.8)*d.s;
  shadow(d.x,d.y+2,24*d.s,0.22);
  ctx.drawImage(img,d.x-img.naturalWidth*s/2,d.y-img.naturalHeight*s+6,
   img.naturalWidth*s,img.naturalHeight*s);
 }
}
function drawClouds(t,cx){
 for(let i=0;i<3;i++){
  const img=tsImg(i%2?"cloud2":"cloud1");
  if(!img.complete||!img.naturalWidth)continue;
  const speed=7+i*3,span=W+620;
  const px=((t*speed+i*span/3)%span)-310,py=40+i*(H/3.4);
  ctx.save();ctx.globalAlpha=0.16;
  ctx.drawImage(img,0,0,576,256,px,py,430,191);
  ctx.restore();
 }
}
/* Mỗi tháp [ảnh dạng thường Lv1-9, ảnh Tiến hoá Lv10,
   đỉnh thật 2 hình thái]: đỉnh thật đo từ kênh alpha để
   ngọc/hào quang tiến hoá neo đúng ngọn tháp. */
const TOWER_BUILDING={
 archer:["tower-archer","tower-archer-lv10",0.173,0.134],
 cannon:["tower-cannon","tower-cannon-lv10",0.272,0.171],
 frost:["tower-frost","tower-frost-lv10",0.118,0.095],
 tesla:["tower-tesla","tower-tesla-lv10",0.154,0.005],
 venom:["tower-venom","tower-venom-lv10",0.141,0.148],
 flame:["tower-flame","tower-flame-lv10",0.154,0.030],
 quake:["tower-quake","tower-quake-lv10",0.202,0.046],
 void:["tower-void","tower-void-lv10",0.126,0.093],
 light:["tower-light","tower-light-lv10",0.065,0.012],
 heal:["tower-heal","tower-heal-lv10",0.212,0.081],
 wind:["tower-wind","tower-wind-lv10",0.230,0.031],
 spear:["tower-spear","tower-spear-lv10",0.238,0.039],
 barracks:["tower-barracks","tower-barracks-lv10",0.254,0.031],
 tech:["tower-tech","tower-tech-lv10",0.305,0.154]};
/* CHUẨN HOÁ KÍCH THƯỚC/ĐẾ THÁP (giữ nguyên ảnh
   Ngài duyệt, chỉ đổi tỉ lệ vẽ + điểm neo): trước đây mọi tháp
   vẽ cùng bề rộng khung nên tháp thân thấp (Pháo/Địa Chấn)
   bé hẳn, tháp thân cao (Ánh Sáng/Sét) cao vọt, ảnh Tiến hoá
   cao hơn dạng thường vì khung ảnh cao hơn. Nay đo thật từ
   kênh alpha từng ảnh: contentH = chiều cao thân, baseW = bề
   rộng đế, bottom = hàng pixel cuối của đế. Hệ số vẽ là trung
   bình nhân của (chiều cao đích/contentH) và (đế đích/baseW)
   nên cả chiều cao lẫn đế đều đồng đều trong cùng hình thái,
   tỉ lệ ảnh không bị bóp méo. Đích: dạng thường cao ~108/đế
   ~76, Tiến hoá Lv10 cao ~150/đế ~100. */
const TOWER_METRICS={
 "tower-archer":[353,226,496],"tower-archer-lv10":[475,284,496],
 "tower-cannon":[337,224,496],"tower-cannon-lv10":[466,277,496],
 "tower-flame":[377,224,497],"tower-flame-lv10":[488,272,496],
 "tower-frost":[370,226,497],"tower-frost-lv10":[483,277,496],
 "tower-heal":[353,224,496],"tower-heal-lv10":[488,273,496],
 "tower-light":[369,224,497],"tower-light-lv10":[488,277,496],
 "tower-quake":[353,224,497],"tower-quake-lv10":[469,277,496],
 "tower-tesla":[375,227,497],"tower-tesla-lv10":[466,277,496],
 "tower-venom":[382,224,497],"tower-venom-lv10":[488,277,496],
 "tower-void":[379,245,497],"tower-void-lv10":[478,277,496],
 "tower-wind":[379,224,496],"tower-wind-lv10":[480,276,495],
 "tower-spear":[375,225,496],"tower-spear-lv10":[476,276,495],
 "tower-barracks":[367,191,496],"tower-barracks-lv10":[480,239,495],
 "tower-tech":[341,224,496],"tower-tech-lv10":[417,275,495],
 /* 5 hình thái Lâu Đài (0.1.99): [cao thân, rộng đế, hàng
    cuối đế] đo từ alpha ảnh Ngài vẽ, cùng chuẩn neo đế tháp */
 "castle-form1":[313,310,327],"castle-form2":[377,330,391],
 "castle-form3":[506,380,520],"castle-form4":[602,408,616],
 "castle-form5":[674,449,688]};
const TOWER_STAGE_TARGET=[[108,76],[150,100]];
function towerStageOfSprite(name){
 return /-lv10$/.test(name)?1:0;
}
function towerDrawScale(name){
 const m=TOWER_METRICS[name];
 if(!m)return 0.34;
 const t=TOWER_STAGE_TARGET[towerStageOfSprite(name)];
 return Math.sqrt((t[0]/m[0])*(t[1]/m[1]));
}
/* bề rộng vẽ của tháp theo hình thái (dùng cho hào quang/vòng/tinh
   thể quanh thân trong drawTower) */
function towerDrawWidth(name){
 const img=towerImg(name);
 const iw=img&&img.naturalWidth?img.naturalWidth:320;
 return iw*towerDrawScale(name);
}
function drawTowerSprite(name,x,baseY,w,flash,hOverride){
 const img=towerImg(name);
 if(!img||!img.complete||!img.naturalWidth)return 0;
 const m=TOWER_METRICS[name];
 /* w là bề rộng khung đích do drawTower tính từ towerDrawWidth;
    hOverride chỉ là nhịp squash animation (tỉ lệ dọc), không
    bóp méo tỉ lệ gốc ngoài nhịp đánh */
 const scale=w/img.naturalWidth;
 const h=hOverride||img.naturalHeight*scale;
 /* neo đế: hàng pixel cuối của đế (m[2]) trùng baseY, tâm đế
    trùng x: mọi tháp đứng cùng một mặt sân, bóng ôm đúng đế */
 const bottom=m?m[2]:img.naturalHeight*0.985;
 const drawY=baseY-bottom*(h/img.naturalHeight);
 const baseW=m?m[1]*scale:w*0.68;
 /* 0.1.96: bóng tiếp xúc tháp nhẹ, ôm trong hình đế; đế ảnh
    đã làm sáng sạch nên không chồng bóng đen dày gây lem */
 shadow(x,baseY+1,baseW/2*0.97,0.15);
 ctx.drawImage(img,x-w/2,drawY,w,h);
 /* chiều cao thân thật trên màn hình để neo ngọc/hào quang */
 return m?m[0]*(h/img.naturalHeight):h;
}
/* Hiệu ứng riêng từng tháp, nhẹ nhàng ít hạt cho nhẹ FPS: Lửa
   cháy miệng núi lửa, Độc bong bóng sôi trong bình, Ánh Sáng
   vòng sáng quanh tinh thể chỉnh hướng theo mục tiêu, Băng hàn
   khí tỏa xuống, Sét tia điện nảy quanh cuộn dây, Hố Đen hạt
   xoáy quanh tâm, Hồi Phục hạt sáng từ tim lá, Địa Chấn vòng
   bụi đế, Pháo khói miệng pháo, Cung nắng lấp lánh tán cây. */
function towerFxRand(seed){const v=Math.sin(seed*127.1)*43758.5453;return v-Math.floor(v)}
function drawTowerFx(t,x,baseY,w,h,tsec){
 const id=t.def.id,topY=baseY-h;
 const cx=x,seedBase=x*0.37+baseY*0.11;
 ctx.save();
 if(id==="wind"){
  /* 1 / 2 / 4 cơn lốc xoáy hình phễu 3D đi chậm rãi vòng quanh Tháp Gió (khớp 100% quỹ đạo hitbox, dùng drawGlow cached 60 FPS) */
  const lv=t.level||1;
  const vCount=lv>=10?4:lv>=5?2:1;
  const baseAng=t.windOrbit!=null?t.windOrbit:(tsec*0.65);
  const tr=typeof towerRange==="function"?towerRange(t):265;
  const orbitR=Math.min(125,Math.max(76,tr*0.44));
  const funnelBaseR=lv>=10?10:lv>=5?9:8;
  const funnelTopR=lv>=10?29:lv>=5?25:21;
  const funnelH=lv>=10?54:lv>=5?46:38;
  const cyOrb=baseY-16;
  /* Vòng gió nhẹ chỉ dẫn quỹ đạo */
  ctx.strokeStyle=lv>=10?"rgba(125,211,252,0.22)":"rgba(186,230,253,0.16)";
  ctx.lineWidth=1.2;
  ctx.setLineDash([6,10]);
  ctx.lineDashOffset=-tsec*22;
  ctx.beginPath();ctx.arc(cx,cyOrb,orbitR,0,Math.PI*2);ctx.stroke();
  ctx.setLineDash([]);
  for(let vi=0;vi<vCount;vi++){
   const ang=baseAng+(Math.PI*2*vi)/vCount;
   const vx=cx+Math.cos(ang)*orbitR;
   const vy=cyOrb+Math.sin(ang)*orbitR;
   const spin=tsec*10.5+vi*1.9;
   /* 1. Vệt đuôi gió lướt cong sắc nét phía sau cơn lốc */
   ctx.strokeStyle=lv>=10?"rgba(56,189,248,0.42)":"rgba(125,211,252,0.34)";
   ctx.lineWidth=2.6;
   ctx.beginPath();ctx.arc(cx,cyOrb,orbitR,ang-0.46,ang-0.05);ctx.stroke();
   ctx.strokeStyle="rgba(240,249,255,0.48)";
   ctx.lineWidth=1.2;
   ctx.beginPath();ctx.arc(cx,cyOrb,orbitR-5,ang-0.34,ang-0.04);ctx.stroke();
   /* 2. Bóng gió & hào quang chân lốc (dùng cached drawGlow, không tạo gradient mỗi frame) */
   drawGlow(vx,vy+2,funnelTopR*1.15,funnelTopR*0.52,
    lv>=10?["rgba(186,230,253,0.55)","rgba(14,165,233,0.22)","rgba(14,165,233,0)"]
          :["rgba(224,242,254,0.48)","rgba(56,189,248,0.18)","rgba(56,189,248,0)"]);
   /* 3. Thân phễu lốc bán trong suốt mềm (từ chân hẹp loe dần lên đỉnh) */
   const swayTop=Math.sin(spin*0.45)*4.5;
   ctx.fillStyle=lv>=10?"rgba(125,211,252,0.22)":"rgba(186,230,253,0.19)";
   ctx.beginPath();
   ctx.moveTo(vx-funnelBaseR*0.7,vy);
   ctx.quadraticCurveTo(vx-funnelTopR*0.55+swayTop*0.35,vy-funnelH*0.5,vx-funnelTopR+swayTop,vy-funnelH);
   ctx.lineTo(vx+funnelTopR+swayTop,vy-funnelH);
   ctx.quadraticCurveTo(vx+funnelTopR*0.55+swayTop*0.35,vy-funnelH*0.5,vx+funnelBaseR*0.7,vy);
   ctx.closePath();ctx.fill();
   /* 4. 5 tầng vòng xoáy hình phễu lắc lư từ dưới lên trên */
   for(let ring=0;ring<5;ring++){
    const f=ring/4;
    const ry=vy-f*funnelH;
    const rx=funnelBaseR+(funnelTopR-funnelBaseR)*Math.pow(f,0.85);
    const ryH=rx*0.34;
    const sx=vx+Math.sin(spin*0.55+ring*1.1)*3.2*f;
    const a0=spin*(ring%2?1:-0.85)+ring*1.4;
    ctx.strokeStyle=ring>=3?"rgba(240,249,255,0.92)":ring>=1?"rgba(125,211,252,0.82)":"rgba(56,189,248,0.72)";
    ctx.lineWidth=1.5+f*1.1;
    ctx.beginPath();
    ctx.ellipse(sx,ry,rx,ryH,0,a0,a0+Math.PI*1.32);
    ctx.stroke();
    /* Lớp vệt sáng đối diện tạo cảm giác xoáy 3D */
    ctx.strokeStyle="rgba(255,255,255,0.55)";
    ctx.lineWidth=1.1;
    ctx.beginPath();
    ctx.ellipse(sx,ry,rx*0.86,ryH*0.86,0,a0+Math.PI,a0+Math.PI*1.75);
    ctx.stroke();
   }
   /* 5. 3 mảnh lá / hạt gió xoáy bay quanh phễu */
   for(let li=0;li<3;li++){
    const lf=((tsec*1.3+li*0.33+vi*0.2)%1);
    const la=spin*0.9+li*2.1;
    const lr=funnelBaseR+(funnelTopR-funnelBaseR)*lf+4;
    const lx=vx+Math.cos(la)*lr;
    const ly=vy-lf*funnelH+Math.sin(la)*lr*0.32;
    ctx.fillStyle=li===0?"#bbf7d0":"#e0f2fe";
    ctx.beginPath();ctx.ellipse(lx,ly,3.2,1.6,la,0,Math.PI*2);ctx.fill();
   }
  }
 }else if(id==="flame"){
  /* lửa cháy bập bùng trên chậu lửa đỉnh tháp + tàn lửa bay lên */
  const fy=topY+h*0.30;
  for(let i=0;i<3;i++){
   const ph=tsec*7+i*2.1,sw=Math.sin(ph)*3;
   const fh=h*0.13*(0.85+0.3*Math.sin(ph*1.7));
   drawGlow(cx+sw,fy-fh*0.35,w*0.10,fh*0.62,
    ["rgba(255,240,170,.95)","rgba(255,150,50,.85)","rgba(255,80,20,0)"]);
  }
  for(let i=0;i<5;i++){
   const life=((tsec*0.55+i*0.21+seedBase)%1);
   ctx.fillStyle="rgba(255,"+Math.round(170-life*80)+",60,"+(0.9-life*0.8)+")";
   ctx.beginPath();ctx.arc(cx+Math.sin((life*5+i)*2.2)*w*0.09,
    fy-life*h*0.20,2.2-life*1.2,0,7);ctx.fill();
  }
 }else if(id==="venom"){
  /* cầu độc sôi ùng ục: bong bóng nổi lên trong cầu rồi vỡ */
  const oy=topY+h*0.37,orad=w*0.14;
  for(let i=0;i<7;i++){
   const life=((tsec*0.42+i*0.17+seedBase)%1);
   const bx=cx+(towerFxRand(i+seedBase)-0.5)*orad*1.3;
   const by=oy+orad*0.75-life*orad*1.5;
   ctx.strokeStyle="rgba(190,255,170,"+(0.85-life*0.5)+")";
   ctx.fillStyle="rgba(140,255,120,"+(0.30-life*0.18)+")";
   ctx.lineWidth=1.4;ctx.beginPath();
   ctx.arc(bx,by,1.8+life*3.4,0,7);ctx.fill();ctx.stroke();
  }
  const pulse=0.16+0.07*Math.sin(tsec*3.2+seedBase);
  drawGlow(cx,oy,orad*1.9,orad*1.9,
   ["rgba(120,255,110,0.23)","rgba(120,255,110,0)"],pulse/0.23);
 }else if(id==="light"){
  /* cầu mặt trời xoay; có mục tiêu thì vòng xoay chỉnh hướng
     về phía mục tiêu, tia sáng phát từ cầu theo hướng đó */
  const oy=topY+h*0.31,orad=w*0.13;
  const aiming=!!t.beamTarget;
  const aimA=aiming?Math.atan2(t.beamY-oy,t.beamX-cx):tsec*0.7+seedBase;
  ctx.save();ctx.translate(cx,oy);ctx.rotate(aimA);
  ctx.strokeStyle="rgba(255,205,80,.9)";ctx.lineWidth=2.4;
  ctx.beginPath();ctx.arc(0,0,orad*1.45,0,7);ctx.stroke();
  for(let i=0;i<4;i++){
   const a=i*Math.PI/2+(aiming?0:tsec*0.7);
   const dx=Math.cos(a)*orad*1.45,dy=Math.sin(a)*orad*1.45;
   ctx.save();ctx.translate(dx,dy);ctx.rotate(a+Math.PI/4);
   ctx.fillStyle="#ffd94d";ctx.fillRect(-4,-4,8,8);ctx.restore();
  }
  if(aiming){
   ctx.fillStyle="rgba(255,240,170,.95)";
   ctx.beginPath();ctx.arc(orad*1.45,0,4.5,0,7);ctx.fill();
  }
  ctx.restore();
  drawGlow(cx,oy,orad*2.1,orad*2.1,
   ["rgba(255,236,160,0.5)","rgba(255,236,160,0)"],
   (aiming?0.5:0.30)/0.5);
 }else if(id==="frost"){
  /* hàn khí tỏa xuống quanh tinh thể băng + hạt tuyết lấp lánh */
  const oy=topY+h*0.28;
  for(let i=0;i<4;i++){
   const life=((tsec*0.30+i*0.27+seedBase)%1);
   const mx=cx+Math.sin(life*4+i*1.7)*w*0.24;
   const my=oy+life*h*0.34;
   drawGlow(mx,my,w*0.20,w*0.20,
    ["rgba(200,240,255,0.34)","rgba(200,240,255,0)"],
    Math.max(0,(0.34-life*0.28)/0.34));
  }
  for(let i=0;i<6;i++){
   const life=((tsec*0.5+i*0.19+seedBase)%1);
   ctx.fillStyle="rgba(230,250,255,"+(0.9-life*0.7)+")";
   ctx.beginPath();ctx.arc(cx+(towerFxRand(i*3+seedBase)-0.5)*w*0.6,
    oy-life*h*0.06+life*h*0.3,1.7,0,7);ctx.fill();
  }
 }else if(id==="tesla"){
  /* tia điện cố định giữa các tinh thể, điểm giữa uốn êm
     theo sin chậm và độ sáng thở nhẹ: không nhảy vị trí
     ngẫu nhiên từng khung gây nhấp nháy (0.1.47) */
  const oy=topY+h*0.31;
  const pts=[[cx,oy-h*0.16],[cx-w*0.22,oy-h*0.02],[cx+w*0.22,oy-h*0.02],
   [cx-w*0.13,oy+h*0.14],[cx+w*0.13,oy+h*0.14],[cx,oy+h*0.24]];
  const pairs=[[0,1],[0,2],[1,5],[2,5],[3,4]];
  ctx.lineCap="round";
  pairs.forEach((pr,k)=>{
   const a=pts[pr[0]],b=pts[pr[1]];
   const sway=Math.sin(tsec*2.1+k*1.7+seedBase)*5;
   const bright=0.55+0.25*Math.sin(tsec*1.8+k*2.3+seedBase);
   ctx.strokeStyle=k%2?"rgba(190,130,255,"+bright+")"
    :"rgba(240,220,255,"+(bright+0.2)+")";
   ctx.lineWidth=k%2?1.6:2.2;ctx.beginPath();ctx.moveTo(a[0],a[1]);
   for(let seg=1;seg<5;seg++){
    const f=seg/5;
    ctx.lineTo(a[0]+(b[0]-a[0])*f+Math.sin(f*Math.PI)*sway,
     a[1]+(b[1]-a[1])*f+Math.cos(f*Math.PI)*sway*0.6);
   }
   ctx.lineTo(b[0],b[1]);ctx.stroke();
  });
 }else if(id==="void"){
  /* hạt xoáy quanh tâm hố đen */
  const oy=topY+h*0.42;
  for(let i=0;i<7;i++){
   const a=tsec*2.4+i*(Math.PI*2/7)+seedBase;
   const r=w*0.26*(0.75+0.25*Math.sin(tsec*3+i));
   ctx.fillStyle="rgba(205,150,255,.9)";
   ctx.beginPath();ctx.arc(cx+Math.cos(a)*r,oy+Math.sin(a)*r*0.42,
    2.1,0,7);ctx.fill();
  }
 }else if(id==="heal"){
  /* hạt sáng xanh bay lên từ tim lá */
  const oy=topY+h*0.34;
  for(let i=0;i<5;i++){
   const life=((tsec*0.36+i*0.23+seedBase)%1);
   ctx.fillStyle="rgba(170,255,180,"+(0.9-life*0.8)+")";
   const px=cx+Math.sin(life*5+i*2)*w*0.16,py=oy+life*-h*0.10+life*h*0.24;
   ctx.fillRect(px-1.4,py-4.4,2.8,8.8);ctx.fillRect(px-4.4,py-1.4,8.8,2.8);
  }
 }else if(id==="quake"){
  /* bụi đá rung nhẹ quanh đế + vệt nứt phát sáng nhấp nháy */
  const life=(tsec*0.8+seedBase)%1;
  ctx.strokeStyle="rgba(220,180,120,"+(0.5-life*0.45)+")";
  ctx.lineWidth=2.5;ctx.beginPath();
  ctx.ellipse(cx,baseY-6,w*(0.30+life*0.24),w*(0.30+life*0.24)*0.30,0,0,7);
  ctx.stroke();
 }else if(id==="cannon"){
  /* khói mỏng thỉnh thoảng thoát miệng pháo */
  const life=((tsec*0.28+seedBase)%1);
  if(life<0.7){
   const mx=cx+w*0.29,my=topY+h*0.37-life*h*0.10;
   drawGlow(mx,my,10+life*16,10+life*16,
    ["rgba(240,240,240,0.4)","rgba(240,240,240,0)"],
    Math.max(0,(0.4-life*0.5)/0.4));
  }
 }else if(id==="archer"){
  /* lá cây cổ thụ lấp lánh nắng trên tán */
  const oy=topY+h*0.22;
  const tw=0.5+0.5*Math.sin(tsec*1.6+seedBase);
  ctx.fillStyle="rgba(255,240,190,"+(0.55+tw*0.25)+")";
  ctx.beginPath();ctx.arc(cx+w*0.10,oy,3+tw*0.9,0,7);ctx.fill();
 }
 ctx.restore();
}

/* ----- TIẾN HOÁ Lv10 TOÀN BỘ TƯỚNG + THÁP -----
   Ngài chốt 24/12/2026: bỏ mốc đổi hình ở Lv5. Mốc cố định:
   Lv1-9 dạng thường, không đổi hình/hào quang ở Lv5;
   Lv10 Tiến hoá (to vượt trội, vòng kép vàng, hào quang/
   cánh/phân thân theo loại, mảnh vỡ bay quanh, cột sáng).
   Tướng Tiến hoá đúng Lv10 mặc định (Lv9/Lv8/Lv7 khi nâng
   Tiến Hoá Sớm), cấp tối đa là cấp Tiến hoá. Skill Lv5 và
   bản mạnh Tiến hoá giữ nguyên, chỉ bỏ mốc đổi hình Lv5. */
const ELEMENT_COLORS={nature:"#57e389",fire:"#ff7a3c",ice:"#6fd3ff",
 lightning:"#c77dff",shadow:"#b45cff",holy:"#ffe27a",wind:"#7dd3fc",
 arcane:"#f0abfc",physical:"#ffd94d"};
function unitStage(level,kind){
 const evoLv=kind==="minion"&&
  typeof minionMaxLevel==="function"?minionMaxLevel():10;
 return (level||1)>=evoLv?2:0;
}
function unitStageLabel(level,kind){
 const evoLv=kind==="minion"&&
  typeof minionMaxLevel==="function"?minionMaxLevel():10;
 return unitStage(level,kind)===2
  ?trSource("Tiến hoá Lv"+evoLv)
  :trSource("Chưa tiến hoá");
}
/* Assets Tướng 2 mốc Lv1/Lv10: ảnh nền trong suốt trong
   assets/chars/evo/, khớp hình trong trận: Lv1-9 dạng
   thường, Lv10+ Tiến hoá. Nạp sẵn cả 20 ảnh ngay khi mở
   game để thẻ Tiến hoá không chớp icon cũ. */
const MINION_EVO_ASSETS=[
 "assets/chars/evo/swordsman-lv1.webp","assets/chars/evo/swordsman-lv10.webp",
 "assets/chars/evo/shieldbearer-lv1.webp","assets/chars/evo/shieldbearer-lv10.webp",
 "assets/chars/evo/archer-lv1.webp","assets/chars/evo/archer-lv10.webp",
 "assets/chars/evo/pyromancer-lv1.webp","assets/chars/evo/pyromancer-lv10.webp",
 "assets/chars/evo/cryomancer-lv1.webp","assets/chars/evo/cryomancer-lv10.webp",
 "assets/chars/evo/assassin-lv1.webp","assets/chars/evo/assassin-lv10.webp",
 "assets/chars/evo/knight-lv1.webp","assets/chars/evo/knight-lv10.webp",
 "assets/chars/evo/priest-lv1.webp","assets/chars/evo/priest-lv10.webp",
 "assets/chars/evo/golem-lv1.webp","assets/chars/evo/golem-lv10.webp",
 "assets/chars/evo/dragon-lv1.webp","assets/chars/evo/dragon-lv10.webp",
 "assets/chars/evo/hunter-lv1.webp","assets/chars/evo/hunter-lv10.webp",
 "assets/chars/evo/alchemist-lv1.webp","assets/chars/evo/alchemist-lv10.webp",
 "assets/chars/evo/bard-lv1.webp","assets/chars/evo/bard-lv10.webp",
 "assets/chars/evo/engineer-lv1.webp","assets/chars/evo/engineer-lv10.webp",
 "assets/chars/evo/necromancer-lv1.webp","assets/chars/evo/necromancer-lv10.webp"];
MINION_EVO_ASSETS.forEach(p=>{IMG["evo_"+p]=loadImg(p)});
function minionEvoAsset(id,level){
 const evoLv=typeof minionMaxLevel==="function"
  ?minionMaxLevel():10;
 return "assets/chars/evo/"+id+"-lv"+
  ((level||1)>=evoLv?10:1)+".webp";
}
function unitElementColor(def){
 return (def&&def.evo&&def.evo.color)||
  ELEMENT_COLORS[def&&def.el]||"#ffd94d";
}
function drawStageDiamond(x,y,r,color,alpha){
 ctx.save();if(alpha!=null)ctx.globalAlpha*=alpha;
 ctx.fillStyle=color;ctx.strokeStyle="rgba(43,26,0,.75)";ctx.lineWidth=1.8;
 ctx.beginPath();ctx.moveTo(x,y-r);ctx.lineTo(x+r*0.68,y);
 ctx.lineTo(x,y+r);ctx.lineTo(x-r*0.68,y);ctx.closePath();
 ctx.fill();ctx.stroke();
 ctx.fillStyle="rgba(255,255,255,.85)";
 ctx.beginPath();ctx.moveTo(x,y-r*0.55);ctx.lineTo(x+r*0.34,y);
 ctx.lineTo(x,y+r*0.2);ctx.lineTo(x-r*0.34,y);ctx.closePath();ctx.fill();
 ctx.restore();
}
function drawStageRing(x,y,rx,color,tsec,stage){
 ctx.save();
 ctx.strokeStyle=color;ctx.lineWidth=stage===2?3.4:2.6;
 ctx.setLineDash([14,9]);ctx.lineDashOffset=-tsec*(stage===2?46:30);
 ctx.beginPath();ctx.ellipse(x,y,rx,rx*0.22,0,0,7);ctx.stroke();
 ctx.setLineDash([]);
 if(stage===2){
  ctx.strokeStyle="rgba(255,217,77,.95)";ctx.lineWidth=2.4;
  ctx.setLineDash([7,11]);ctx.lineDashOffset=tsec*38;
  ctx.beginPath();ctx.ellipse(x,y,rx*1.14,rx*1.14*0.22,0,0,7);ctx.stroke();
  ctx.setLineDash([]);
 }
 ctx.restore();
}
/* trang trí Tiến hoá Lv10 của Tướng, vẽ TRƯỚC sprite (sau lưng) */
function drawMinionStageFx(mn,x,y,s,tsec,anim){
 const evolved=typeof isEvolvedMinion==="function"&&isEvolvedMinion(mn);
 const stage=evolved?2:unitStage(mn.level,"minion");
 if(!stage)return;
 const def=mn.def,color=unitElementColor(def);
 const auraR=104*Math.max(0.72,s/0.62)+Math.sin(tsec*4+x)*7;
 /* hào quang Tiến hoá giữ NHẸ phía sau thân, viền thân
    vẫn trắng, không nhuộm màu quanh người */
 drawGlow(x,y-58*s,auraR,auraR,
  [color+"8c",color+"40",color+"00"]);
 { /* cột sáng sau lưng */
  const g=ctx.createLinearGradient(0,y-215*s,0,y);
  g.addColorStop(0,"rgba(255,240,170,0)");
  g.addColorStop(0.75,"rgba(255,240,170,.20)");
  g.addColorStop(1,"rgba(255,240,170,0)");
  ctx.fillStyle=g;ctx.fillRect(x-34*s,y-215*s,68*s,215*s);
 }
 drawStageRing(x,y+4,58*s*1.25,color,tsec,stage);
 if(evolved){
  /* 2 tinh thể nguyên tố hai bên chân Tiến hoá Lv10 giống Tháp Lv10 */
  for(const dir of[-1,1])
   drawStageDiamond(x+dir*52*Math.max(0.75,s/0.55),
    y-24+Math.sin(tsec*2.8+dir+x*0.01)*4,
    14,color,0.95);
 }
 if(def.id==="assassin"){
  /* phân thân bóng hai bên */
  for(const dir of[-1,1])
   drawChar(def.id,x+dir*44*s,y,{scale:s,anim:"idle",alpha:0.30,level:10,
    outline:false,flip:dir<0,t:tsec+dir,phase:dir*2});
 }else if(def.id==="golem"){
  /* gai đá vàng trên vai + vương miện đá */
  ctx.fillStyle="#8a7f68";ctx.strokeStyle="rgba(43,26,0,.8)";ctx.lineWidth=2.4;
  for(const dir of[-1,1])for(let i=0;i<3;i++){
   const bx=x+dir*(34+i*17)*s,by=y-(118-i*16)*s;
   ctx.beginPath();ctx.moveTo(bx-13*s,by+16*s);
   ctx.lineTo(bx+dir*7*s,by-24*s);ctx.lineTo(bx+15*s,by+14*s);
   ctx.closePath();ctx.fill();ctx.stroke();
  }
 }else{
  /* đôi cánh nguyên tố sau lưng (rồng: cánh lửa to hơn) */
  const wing=def.id==="dragon"?1.3:1;
  for(const dir of[-1,1]){
   const flap=Math.sin(tsec*3.4+x*0.01)*8*s;
   ctx.save();ctx.globalAlpha=0.62;
   ctx.fillStyle=color;ctx.strokeStyle="rgba(255,240,190,.9)";ctx.lineWidth=2.4;
   ctx.beginPath();
   ctx.moveTo(x+dir*16*s,y-96*s);
   ctx.quadraticCurveTo(x+dir*82*s*wing,y-(168*s)-flap,
    x+dir*104*s*wing,y-(128*s)-flap);
   ctx.quadraticCurveTo(x+dir*76*s*wing,y-(112*s)-flap*0.5,
    x+dir*88*s*wing,y-74*s);
   ctx.quadraticCurveTo(x+dir*52*s*wing,y-82*s,x+dir*24*s,y-66*s);
   ctx.closePath();ctx.fill();ctx.stroke();
   ctx.globalAlpha=0.5;ctx.strokeStyle="rgba(255,255,255,.85)";ctx.lineWidth=1.8;
   for(let i=1;i<=3;i++){
    ctx.beginPath();ctx.moveTo(x+dir*20*s,y-92*s);
    ctx.quadraticCurveTo(x+dir*(48+i*14)*s*wing,y-(104+i*16)*s-flap*0.7,
     x+dir*(66+i*11)*s*wing,y-(92+i*12)*s-flap*0.7);ctx.stroke();
   }
   ctx.restore();
  }
 }
}
/* Hào quang lớp trước của Tướng Tiến hoá Lv10 (giống hệt Tháp Lv10):
   6 mảnh ngọc bay xoay quanh thân + vòng hào quang vàng vương miện 3 tia trên đầu */
function drawMinionEvoOverlay(mn,x,y,bodyH,tsec){
 const color=unitElementColor(mn.def);
 const rx=bodyH*0.56,ry=bodyH*0.24,cy=y-bodyH*0.48;
 for(let i=0;i<6;i++){
  const a=tsec*2.3+i*(Math.PI*2/6)+x*0.013;
  drawStageDiamond(x+Math.cos(a)*rx,cy+Math.sin(a)*ry,8,
   i%2?"#ffd94d":color,0.96);
 }
 const hy=y-bodyH-10+Math.sin(tsec*2.8+x)*2.8;
 ctx.save();
 ctx.strokeStyle="rgba(255,201,60,.36)";ctx.lineWidth=7.5;
 ctx.beginPath();ctx.ellipse(x,hy,bodyH*0.28,bodyH*0.08,0,0,7);ctx.stroke();
 ctx.strokeStyle="#ffd94d";ctx.lineWidth=3.2;
 ctx.beginPath();ctx.ellipse(x,hy,bodyH*0.28,bodyH*0.08,0,0,7);ctx.stroke();
 ctx.fillStyle="#ffd94d";
 for(const off of[-0.18,0,0.18]){
  ctx.beginPath();
  ctx.moveTo(x+off*bodyH-5,hy-3);
  ctx.lineTo(x+off*bodyH,hy-(off?13:19));
  ctx.lineTo(x+off*bodyH+5,hy-3);
  ctx.closePath();ctx.fill();
 }
 ctx.restore();
}
/* HẠT NGUYÊN TỐ THEO NHỊP ĐÁNH (0.1.91, Ngài chốt): mỗi loại
   tháp một dấu hiệu tấn công riêng, vẽ theo tiến trình đòn
   pr (0 -> 1) và bao hình êm e, màu nguyên tố của tháp,
   Tiến hoá Lv10 thêm hạt. Mọi độ sáng/độ mờ biến thiên liên tục theo
   pr: tuyệt đối không nhấp nháy trắng, không chớp tắt/bật. */
function drawTowerAttackFx(t,x,baseY,w,h,stage,pr,e,tsec,color){
 if(e<=0.02)return;
 const id=t.def.id,topY=baseY-h;
 const adx=t.atkDx||0,ady=t.atkDy==null?-1:t.atkDy;
 const extra=stage*2; /* Tiến hoá Lv10 thêm 4 hạt */
 ctx.save();ctx.lineCap="round";ctx.lineJoin="round";
 if(id==="archer"){
  /* vệt gió lao theo hướng bắn */
  const ox=x,oy=topY+h*0.30;
  ctx.strokeStyle="rgba(190,255,190,"+(0.75*e)+")";ctx.lineWidth=3;
  for(let i=0;i<3+extra;i++){
   const off=(i-(2+extra)/2)*9;
   const sx=ox-adx*(10+pr*26)-ady*off,sy=oy-ady*(10+pr*26)+adx*off;
   ctx.beginPath();ctx.moveTo(sx,sy);
   ctx.lineTo(sx+adx*26*e,sy+ady*26*e);ctx.stroke();
  }
 }else if(id==="cannon"){
  /* khói + vòng lửa miệng pháo giật ngược hướng bắn */
  const ox=x+adx*w*0.30,oy=topY+h*0.34+ady*w*0.10;
  for(let i=0;i<4+extra;i++){
   const f=i/(3+extra);
   drawGlow(ox+adx*(8+f*34*pr),oy+ady*(8+f*34*pr)-f*10*pr,
    9+f*15,9+f*15,["rgba(255,170,80,1)","rgba(120,110,100,0)"],0.55*e*(1-f));
  }
  ctx.strokeStyle="rgba(255,150,60,"+(0.8*e)+")";ctx.lineWidth=3.4;
  ctx.beginPath();ctx.ellipse(ox+adx*16*pr,oy+ady*16*pr,
   8+pr*20,(8+pr*20)*0.55,0,0,7);ctx.stroke();
 }else if(id==="frost"){
  /* mảnh băng bắn tỏa quanh tinh thể + vòng hàn khí nở ra */
  const ox=x,oy=topY+h*0.28;
  ctx.fillStyle="rgba(190,240,255,"+(0.95*e)+")";
  for(let i=0;i<6+extra;i++){
   const a=i*(Math.PI*2/(6+extra))+0.4;
   const r=w*(0.16+0.30*pr);
   const px=ox+Math.cos(a)*r,py=oy+Math.sin(a)*r*0.72;
   ctx.save();ctx.translate(px,py);ctx.rotate(a+Math.PI/2);
   ctx.beginPath();ctx.moveTo(0,-9*e);ctx.lineTo(4.5,5*e);
   ctx.lineTo(-4.5,5*e);ctx.closePath();ctx.fill();ctx.restore();
  }
  ctx.strokeStyle="rgba(140,220,255,"+(0.65*e)+")";ctx.lineWidth=3;
  ctx.beginPath();ctx.ellipse(x,baseY-6,w*(0.34+0.42*pr),
   w*(0.34+0.42*pr)*0.28,0,0,7);ctx.stroke();
 }else if(id==="tesla"){
  /* tia điện zigzag phóng ra quanh cuộn dây, uốn êm theo pr */
  const ox=x,oy=topY+h*0.30;
  ctx.strokeStyle="rgba(205,160,255,"+(0.95*e)+")";ctx.lineWidth=2.6;
  for(let i=0;i<4+extra;i++){
   const a=i*(Math.PI*2/(4+extra))+tsec*0.7;
   const r1=w*0.16,r2=w*(0.34+0.16*pr);
   ctx.beginPath();ctx.moveTo(ox+Math.cos(a)*r1,oy+Math.sin(a)*r1*0.8);
   for(let seg=1;seg<4;seg++){
    const f=seg/4,r=r1+(r2-r1)*f;
    const sway=Math.sin(f*Math.PI)*(seg%2?7:-7)*e;
    ctx.lineTo(ox+Math.cos(a)*r-Math.sin(a)*sway,
     oy+Math.sin(a)*r*0.8+Math.cos(a)*sway*0.7);
   }
   ctx.lineTo(ox+Math.cos(a)*r2,oy+Math.sin(a)*r2*0.8);ctx.stroke();
  }
 }else if(id==="venom"){
  /* bong bóng độc trào lên khỏi cầu độc */
  const ox=x,oy=topY+h*0.36;
  for(let i=0;i<6+extra;i++){
   const f=((pr*1.15+i/(6+extra))%1);
   const px=ox+Math.sin(i*2.4+pr*5)*w*0.17;
   const py=oy-f*h*0.30;
   ctx.strokeStyle="rgba(170,255,150,"+(0.9*e*(1-f*0.6))+")";
   ctx.fillStyle="rgba(120,255,110,"+(0.35*e*(1-f*0.6))+")";
   ctx.lineWidth=1.8;ctx.beginPath();
   ctx.arc(px,py,2.5+f*5.5,0,7);ctx.fill();ctx.stroke();
  }
 }else if(id==="flame"){
  /* lưỡi lửa bùng cao khỏi chậu lửa đỉnh tháp */
  const ox=x,oy=topY+h*0.32;
  for(let i=0;i<4+extra;i++){
   const off=(i-(3+extra)/2)*w*0.09;
   const fh=h*(0.16+0.15*e)*(1-Math.abs(off)/(w*0.5));
   drawGlow(ox+off+Math.sin(tsec*9+i*2)*3,oy-fh*0.45,
    w*0.085,fh*0.62,["rgba(255,230,150,0.9)",
    "rgba(255,130,40,0.75)","rgba(255,70,20,0)"],e);
  }
 }else if(id==="quake"){
  /* vòng chấn động mặt đất + đá vụn văng lên khi nện xuống */
  const slam=pr<0.38?0:clamp((pr-0.38)/0.30,0,1);
  if(slam>0){
   ctx.strokeStyle="rgba(255,190,110,"+(0.85*e)+")";ctx.lineWidth=4;
   ctx.beginPath();ctx.ellipse(x,baseY-4,w*(0.36+0.55*slam),
    w*(0.36+0.55*slam)*0.27,0,0,7);ctx.stroke();
   ctx.fillStyle="rgba(190,160,120,"+(0.95*e)+")";
   for(let i=0;i<7+extra;i++){
    const a=Math.PI*(0.08+0.84*i/(6+extra));
    const r=w*(0.34+0.34*slam);
    const px=x+Math.cos(a)*r*(i%2?1:-1)*0.9;
    const py=baseY-4-Math.sin(slam*Math.PI)*(16+(i%3)*9);
    ctx.save();ctx.translate(px,py);ctx.rotate(i*1.3+pr*4);
    ctx.fillRect(-4,-3,8,6);ctx.restore();
   }
  }
 }else if(id==="void"){
  /* hạt trọng lực xoáy co vào tâm hố đen rồi vòng tím nở ra */
  const ox=x,oy=topY+h*0.42;
  ctx.fillStyle="rgba(215,170,255,"+(0.95*e)+")";
  for(let i=0;i<8+extra;i++){
   const a=tsec*3.2+i*(Math.PI*2/(8+extra))+pr*3.4;
   const r=w*0.42*(1-pr*0.72);
   ctx.beginPath();ctx.arc(ox+Math.cos(a)*r,oy+Math.sin(a)*r*0.5,
    2.6+stage*0.5,0,7);ctx.fill();
  }
  ctx.strokeStyle="rgba(180,110,255,"+(0.75*e)+")";ctx.lineWidth=3.2;
  ctx.beginPath();ctx.ellipse(ox,oy,w*(0.16+0.30*pr),
   w*(0.16+0.30*pr)*0.5,0,0,7);ctx.stroke();
 }else if(id==="light"){
  /* tia nắng tỏa quanh cầu ánh sáng khi chiếu tia */
  const ox=x,oy=topY+h*0.31;
  ctx.strokeStyle="rgba(255,225,130,"+(0.9*e)+")";ctx.lineWidth=3;
  for(let i=0;i<8+extra;i++){
   const a=i*(Math.PI*2/(8+extra))+tsec*1.4;
   const r1=w*0.20,r2=w*(0.30+0.10*e);
   ctx.beginPath();
   ctx.moveTo(ox+Math.cos(a)*r1,oy+Math.sin(a)*r1);
   ctx.lineTo(ox+Math.cos(a)*r2,oy+Math.sin(a)*r2);ctx.stroke();
  }
 }else if(id==="heal"){
  /* dấu cộng xanh bay lên + vòng hồi phục nở quanh đế */
  const oy=topY+h*0.36;
  ctx.fillStyle="rgba(150,255,175,"+(0.95*e)+")";
  for(let i=0;i<5+extra;i++){
   const f=((pr*1.1+i/(5+extra))%1);
   const px=x+Math.sin(i*2.1+pr*4)*w*0.26;
   const py=oy-f*h*0.34,s2=(4.5+stage)*(1-f*0.35);
   ctx.fillRect(px-s2*0.32,py-s2,s2*0.64,s2*2);
   ctx.fillRect(px-s2,py-s2*0.32,s2*2,s2*0.64);
  }
  ctx.strokeStyle="rgba(120,255,160,"+(0.7*e)+")";ctx.lineWidth=3.2;
  ctx.beginPath();ctx.ellipse(x,baseY-5,w*(0.36+0.40*pr),
   w*(0.36+0.40*pr)*0.27,0,0,7);ctx.stroke();
 }
 ctx.restore();
}
function drawTower(t,x,y,tsec){
 const b=TOWER_BUILDING[t.def.id]||TOWER_BUILDING.cannon;
 /* Lv1-9 dạng thường · Lv10 Tiến hoá: ảnh riêng từng hình
    thái, Tiến hoá cao to hơn và thêm hào quang */
 const stage=unitStage(t.level),evolved=stage===2;
 const sprite=b[evolved?1:0];
 const topFrac=b[evolved?3:2];
 const stageColor=unitElementColor(t.def);
 const bw0=towerDrawWidth(sprite),baseY=y+40;
 /* ANIMATION THÁP ĐÁNH (0.1.47, Ngài chốt): idle thở nhẹ theo
    nhịp riêng; khi đánh tháp chuyển động rõ một nhịp êm rồi
    hồi về dáng cũ: Pháo giật lùi ngược hướng bắn, Cung lao
    tới hướng bắn, Địa Chấn nện ép xuống, Băng/Sét/Độc/Lửa/
    Hố Đen/Ánh Sáng/Hồi Phục nảy lên + phồng thân + nghiêng
    theo mục tiêu, Ánh Sáng chiếu tia thì nghiêng êm liên
    tục. Neo chân đế, đế không trượt khỏi sân. TUYỆT ĐỐI
    không chớp trắng/nhấp nháy (cấm hại sức khỏe). */
 const idlePh=tsec*1.7+(x+y)*0.013;
 let bw=bw0,squash=1+Math.sin(idlePh)*0.008,dx=0,dy=0,rot=0,atkGlow=0;
 let atkPr=0,atkE=0;
 const adx=t.atkDx||0,ady=t.atkDy==null?-1:t.atkDy;
 const atk=t.atkT||0;
 /* biên độ animation: dạng thường rõ, Tiến hoá Lv10 mạnh
    nhất: cùng một nhịp êm, không chớp trắng */
 const amp=evolved?1.6:1;
 if(t.def.behavior==="beam"&&t.beamTarget){
  /* ÁNH SÁNG: nghiêng êm liên tục về mục tiêu, thân phồng
     theo nhịp tia, cầu sáng tỏa tia nắng (drawTowerAttackFx) */
  const e=0.62+0.26*Math.sin(tsec*2.6+(x+y)*0.013);
  dx=adx*6*e*amp;dy=ady*3.5*e*amp;rot=adx*0.055*e*amp;
  squash+=0.045*e*amp;bw=bw0*(1+0.04*e*amp);atkGlow=e*0.65;
  atkPr=(tsec*0.9+(x+y)*0.01)%1;atkE=e;
 }else if(atk>0){
  const dur=t.atkDur||0.4;
  const pr=clamp(1-atk/dur,0,1);
  /* bao hình êm: vọt nhanh đầu nhịp, hồi chậm cuối nhịp */
  const e=Math.sin(Math.pow(pr,0.72)*Math.PI);
  atkGlow=e;atkPr=pr;atkE=e;
  const id=t.def.id;
  if(id==="cannon"){
   /* PHÁO: giật lùi mạnh ngược hướng bắn, ép thân xuống */
   dx=-adx*14*e*amp;dy=-ady*6*e*amp+3*e*amp;rot=-adx*0.09*e*amp;
   squash-=0.11*e*amp;bw=bw0*(1+0.06*e*amp);
  }else if(id==="quake"){
   /* ĐỊA CHẤN: nhấc thân lên lấy đà rồi nện ép xuống đế */
   if(pr<0.38){const u=Math.sin(pr/0.38*Math.PI/2);
    dy=-11*u*amp;squash+=0.07*u*amp;bw=bw0*(1-0.03*u*amp);
   }else{const u=Math.sin(clamp((pr-0.38)/0.62,0,1)*Math.PI);
    dy=7*u*amp;squash-=0.16*u*amp;bw=bw0*(1+0.11*u*amp);}
  }else if(id==="archer"){
   /* CUNG: lao tới hướng bắn, thân vươn dài như kéo cung */
   dx=adx*11*e*amp;dy=ady*5*e*amp-3*e*amp;rot=adx*0.08*e*amp;
   squash+=0.10*e*amp;bw=bw0*(1-0.03*e*amp);
  }else if(id==="frost"){
   /* BĂNG: dâng cao chậm, phồng rộng tỏa hàn khí */
   dy=-9*e*amp;squash+=0.09*e*amp;bw=bw0*(1+0.09*e*amp);
   rot=Math.sin(pr*Math.PI*2)*0.02*e*amp;
  }else if(id==="tesla"){
   /* SÉT: rung điện ngang tần số cao biên độ nhỏ, thân
      phồng theo nhịp phóng điện: rung êm, không nhấp nháy */
   dx=Math.sin(pr*Math.PI*9)*3.4*e*amp+adx*4*e*amp;
   dy=-6*e*amp+ady*2*e*amp;rot=adx*0.05*e*amp;
   squash+=0.08*e*amp;bw=bw0*(1+0.07*e*amp);
  }else if(id==="venom"){
   /* ĐỘC: phồng sôi nảy lên, lắc nhẹ hai bên */
   dx=adx*5*e*amp+Math.sin(pr*Math.PI*3)*2.4*e*amp;
   dy=-8*e*amp+ady*2*e*amp;rot=Math.sin(pr*Math.PI*3)*0.035*e*amp;
   squash+=0.11*e*amp;bw=bw0*(1+0.10*e*amp);
  }else if(id==="flame"){
   /* LỬA: bùng cao vươn thẳng, nghiêng về mục tiêu */
   dx=adx*7*e*amp;dy=-10*e*amp+ady*2.5*e*amp;rot=adx*0.07*e*amp;
   squash+=0.14*e*amp;bw=bw0*(1+0.05*e*amp);
  }else if(id==="void"){
   /* HỐ ĐEN: co thân vào tâm xoáy rồi bung ra */
   const contract=Math.sin(pr*Math.PI);
   dy=-5*contract*amp;squash-=0.08*contract*amp;
   bw=bw0*(1-0.07*contract*amp+0.10*Math.pow(pr,2)*e*amp);
   rot=Math.sin(pr*Math.PI*2)*0.045*e*amp;
  }else if(id==="heal"){
   /* HỒI PHỤC: bay lên êm, phồng tỏa vòng hồi phục */
   dy=-12*e*amp;squash+=0.08*e*amp;bw=bw0*(1+0.08*e*amp);
   rot=Math.sin(pr*Math.PI*2)*0.025*e*amp;
  }else{
   dx=adx*7*e*amp;dy=-8*e*amp+ady*2.5*e*amp;rot=adx*0.06*e*amp;
   squash+=0.09*e*amp;bw=bw0*(1+0.08*e*amp);
  }
 }
 /* Kiểm tra xem Tháp này đã có strip animation 12 khung thật từ gflow chưa */
 const isBeamAtk=t.def.behavior==="beam"&&!!t.beamTarget;
 const animState=(isBeamAtk||atk>0)?"attack":"idle";
 const realAnimImg=getTowerAnimStrip(t.def.id,evolved,animState)||
  (animState==="attack"?getTowerAnimStrip(t.def.id,evolved,"idle"):null);
 const hasRealAnim=!!realAnimImg;
 if(hasRealAnim){
  /* Khi đã có animation 12 khung thật: tắt lắc/co giãn giả để đế đá đứng vững 100% */
  bw=bw0;squash=1;dx=0;dy=0;rot=0;
 }
 /* bị quái đánh: rung ngang êm tắt dần, không chớp sáng */
 if(t.hitT>0){
  const hp2=t.hitT/0.28;
  dx+=Math.sin((1-hp2)*Math.PI*3)*3.2*hp2;
  if(!hasRealAnim)squash-=0.03*hp2;
 }
 if(evolved){
  const auraR=104+Math.sin(tsec*4+x)*8;
  drawGlow(x,y-36,auraR,auraR,
   [stageColor+"99",stageColor+"44",stageColor+"00"]);
  { /* cột sáng sau tháp Tiến hoá Lv10 */
   const g=ctx.createLinearGradient(0,baseY-230,0,baseY);
   g.addColorStop(0,"rgba(255,240,170,0)");
   g.addColorStop(0.78,"rgba(255,240,170,.18)");
   g.addColorStop(1,"rgba(255,240,170,0)");
   ctx.fillStyle=g;ctx.fillRect(x-bw*0.34,baseY-230,bw*0.68,230);
  }
  drawStageRing(x,baseY-4,bw*0.54,stageColor,tsec,stage);
  /* tinh thể nguyên tố hai bên đế Tiến hoá Lv10 */
  for(const dir of[-1,1])
   drawStageDiamond(x+dir*bw*0.56,
    baseY-34+Math.sin(tsec*2.8+dir+x*0.01)*4,
    19,stageColor,0.97);
 }
 const img0=towerImg(sprite);
 /* chiều cao thân thật (không phải chiều cao khung ảnh) để
    hào quang nạp đòn/ngọc đỉnh neo đúng ngọn tháp mọi bậc */
 const met0=TOWER_METRICS[sprite];
 const hNat=img0&&img0.naturalWidth&&met0
  ?met0[0]*bw/img0.naturalWidth:bw*1.15;
 /* hào quang nạp đòn ở đỉnh tháp: sáng lên rồi tắt êm theo
    đúng nhịp animation, không lóe tắt/bật */
 if(atkGlow>0.02)
  drawGlow(x+dx,baseY-hNat*0.68,bw*0.52,bw*0.52,
   [stageColor+"aa",stageColor+"00"],atkGlow*0.55);
 ctx.save();
 ctx.translate(x+dx,baseY+dy);ctx.rotate(rot);
 ctx.translate(-(x+dx),-(baseY+dy));
 let h;
 if(hasRealAnim){
  const fIdx=animState==="attack"
   ?(isBeamAtk?(tsec*10+(x+y)*0.03):Math.min(11,Math.floor(atkPr*12)))
   :(tsec*8+(x+y)*0.03);
  h=drawTowerAnimStrip(realAnimImg,sprite,x+dx,baseY+dy,bw,fIdx);
 }else{
  h=drawTowerSprite(sprite,x+dx,baseY+dy,bw,0,
   img0&&img0.naturalWidth?img0.naturalHeight*bw/img0.naturalWidth*squash:undefined);
 }
 const topY=baseY+dy-h+h*topFrac;
 /* Khi tháp đã có animation 12 khung gflow thật: bỏ bớt hạt trang trí phụ khi máy nặng/mobile
    (giữ nguyên lốc xoáy thật của Tháp Gió) để tối ưu FPS triệt để */
 const lowFx=hasRealAnim&&t.def.id!=="wind"&&(graphicsKey()==="potato"||(typeof frameEma!=="undefined"&&frameEma>12));
 if(!lowFx)drawTowerFx(t,x+dx,baseY+dy,bw,h,tsec);
 ctx.restore();
 if(!lowFx)drawTowerAttackFx(t,x+dx,baseY+dy,bw,h,stage,atkPr,atkE,tsec,stageColor);
 if(evolved){
  /* mảnh ngọc bay quanh thân Tiến hoá Lv10: sáu mảnh */
  const shards=6;
  for(let i=0;i<shards;i++){
   const a=tsec*2.3+i*(Math.PI*2/shards)+x*0.013;
   drawStageDiamond(x+dx+Math.cos(a)*bw*0.60,
    baseY-h*0.48+Math.sin(a)*h*0.26,9,
    i%2?"#ffd94d":stageColor,0.96);
  }
  {
   /* hào quang vàng + ba tia vương miện trên đỉnh tháp Lv10 (bỏ shadowBlur gây nghẽn GPU tablet, thay bằng viền halo 2 lớp siêu nhẹ) */
   const hy=topY-18+Math.sin(tsec*2.8+x)*3;
   ctx.save();
   ctx.strokeStyle="rgba(255,201,60,.34)";ctx.lineWidth=8.5;
   ctx.beginPath();ctx.ellipse(x+dx,hy,bw*0.30,bw*0.085,0,0,Math.PI*2);ctx.stroke();
   ctx.strokeStyle="#ffd94d";ctx.lineWidth=3.4;
   ctx.beginPath();ctx.ellipse(x+dx,hy,bw*0.30,bw*0.085,0,0,Math.PI*2);ctx.stroke();
   ctx.fillStyle="#ffd94d";
   for(const off of[-0.20,0,0.20]){
    ctx.beginPath();
    ctx.moveTo(x+dx+off*bw-6,hy-4);ctx.lineTo(x+dx+off*bw,hy-(off?15:21));
    ctx.lineTo(x+dx+off*bw+6,hy-4);ctx.closePath();ctx.fill();
   }
   ctx.restore();
  }
 }
 for(let i=0;!t.menuScene&&i<Math.min(10,t.level);i++){
  ctx.fillStyle="#ffd94d";
  ctx.strokeStyle="rgba(0,0,0,.4)";ctx.lineWidth=1;
  ctx.fillRect(x-20+i*4,baseY+3,3,6);
  ctx.strokeRect(x-20+i*4,baseY+3,3,6);
 }
 if(t.maxArmor&&t.armor<t.maxArmor)
  hpBar(x,baseY+11,56,t.armor/t.maxArmor,"#7fb8d8");
 if(t.maxHp&&t.hp<t.maxHp)hpBar(x,baseY+18,56,t.hp/t.maxHp,
  t.hp/t.maxHp<0.3?"#e33f2e":"#57b52e");
 if(t.invulnT>0){ctx.strokeStyle="rgba(255,210,90,.95)";ctx.lineWidth=3.5;
  ctx.beginPath();ctx.ellipse(x,baseY-4,bw*0.58,bw*0.58*0.22,0,0,7);ctx.stroke()}
 if(t.divineGoldT>0){
  /* Hào quang Hoá Vàng Thần Thánh Hóa (x2 mọi chỉ số) từ Tháp Hồi Phục */
  const gp=1+Math.sin(tsec*7)*0.07;
  drawGlow(x,baseY-h*0.42,bw*0.72*gp,h*0.62*gp,["rgba(255,244,150,0.62)","rgba(250,204,21,0.28)","rgba(250,204,21,0)"]);
  ctx.save();
  ctx.strokeStyle="#fde047";ctx.lineWidth=3.2;
  ctx.setLineDash([10,6]);ctx.lineDashOffset=-tsec*42;
  ctx.beginPath();ctx.ellipse(x,baseY-4,bw*0.66*gp,bw*0.24*gp,0,0,Math.PI*2);ctx.stroke();
  ctx.setLineDash([]);ctx.restore();
 }
 if(t.def.behavior==="beam"&&t.beamTarget){
  /* Tháp Ánh Sáng: tia laze NẢY CHUỖI liên hoàn (Đỉnh Tháp -> Quái 1 -> Quái 2 -> ... -> Quái K),
     độ dày & độ sáng giảm dần theo từng lượt nảy kèm điểm chớp sáng tại từng khớp nảy */
  const oy=topY+h*0.20;
  const targets=t.beamTargets&&t.beamTargets.length?t.beamTargets:[t.beamTarget];
  const beamMul=typeof projectileVisualMultiplier==="function"
   ?projectileVisualMultiplier("tower",t.level):1;
  const nowSec=performance.now()/1000;
  let prevX=x,prevY=oy;
  for(let i=0;i<targets.length;i++){
   const m=targets[i];
   if(!m||m.dead)continue;
   const mx=m.x,my=m.y-20;
   let sx=prevX,sy=prevY;
   if(i===0){
    const a=Math.atan2(my-oy,mx-x);
    sx=x+Math.cos(a)*bw*0.23;sy=oy+Math.sin(a)*bw*0.23;
   }
   const fallK=Math.max(0.32,1-i*0.045);
   drawFxBeam(ctx,sx,sy,mx,my,nowSec,
    Math.max(0.45,1.55*fallK)*beamMul,Math.max(0.36,0.98*fallK));
   /* Chớp sáng khớp nảy trên từng quái bị laze nảy qua */
   ctx.save();
   ctx.fillStyle="rgba(255,244,180,"+(0.75*fallK).toFixed(2)+")";
   ctx.beginPath();ctx.arc(mx,my,Math.max(3.5,8*fallK),0,Math.PI*2);ctx.fill();
   ctx.restore();
   prevX=mx;prevY=my;
  }
 }
}
/* ----- CẤP + 5 HÌNH THÁI LÂU ĐÀI (0.1.98, Ngài chốt) -----
   Cấp Lâu Đài = làm tròn lên của (tổng cấp 6 nút nâng cấp
   liên quan đến Lâu Đài / 6). 6 nút đó là toàn bộ nhánh
   Lâu Đài trừ nút trung tâm 107 khai mở cây:
   101 Sát thương Lâu Đài (Cung) · 102 Khiên Lâu Đài ·
   103 Tốc Độ Bắn Cung · 104 Máu Lâu Đài · 105 Giáp Lâu Đài ·
   106 Hồi Máu Lâu Đài (mỗi nút tối đa 10 cấp, tổng tối đa
   60, cấp Lâu Đài 0-10; chưa nâng nút nào = cấp 0).
   Lâu Đài có 5 hình thái, mỗi 2 cấp là 1 hình thái:
   cấp 1-2 hình thái 1, 3-4 hình thái 2, 5-6 hình thái 3,
   7-8 hình thái 4, 9-10 hình thái 5 (cấp 0 dùng hình thái 1).
   Ảnh 5 hình thái Ngài vẽ (0.1.99, CASTLE_FORM_SPRITES ở đầu
   file) có tỉ lệ gốc rất khác nhau: hình thái 1 gần vuông
   (340x341), hình thái 5 cao gấp 1,45 lần rộng (483x702) nên
   KHÔNG ép chung một tỉ lệ khung như ảnh cũ (ép là bóp méo
   hình thái 1). Mỗi hình thái giữ đúng tỉ lệ gốc, bề rộng
   khung tăng dần theo cấp (CASTLE_LEVEL_WIDTH): cấp 0 khung
   112x112, cấp 5 (hình thái 3) 136x177, cấp 10 (hình thái 5)
   170x247: hình thái cao to và cao hơn rõ rệt, bề rộng tối
   đa 170 vẫn chừa khoảng trống tới vòng slot tháp (bán kính
   trong tối đa 190). Tâm đế đá neo trùng tâm quảng trường;
   thanh máu/khiên/giáp, vòng khiên, điểm bắn cung và điểm
   vàng bay vào cổng đều neo theo kích thước/tỉ lệ từng
   hình thái này. */
const CASTLE_LEVEL_NODES=["n101","n102","n103","n104","n105","n106"];
function castleUpgradeTotal(){
 /* tổng cấp đúng 6 nút Lâu Đài 101-106 (không tính 107) */
 let total=0;
 if(save&&save.skilltree)
  CASTLE_LEVEL_NODES.forEach(id=>{total+=save.skilltree[id]||0});
 return total;
}
function castleLevel(){
 /* trung bình tổng 6 nút, làm tròn lên: tổng 1-6 -> cấp 1,
    7-12 -> cấp 2, ... 55-60 -> cấp 10 */
 return clamp(Math.ceil(castleUpgradeTotal()/6),0,10);
}
function castleForm(level){
 /* mỗi 2 cấp 1 hình thái, cấp 0 cũng là hình thái 1 */
 const lv=clamp(level==null?castleLevel():level,0,10);
 return clamp(Math.ceil(lv/2),1,5);
}
function castleSpriteName(form){
 return CASTLE_FORM_SPRITES[clamp(form||1,1,5)-1]||"castle-small";
}
/* khung ảnh gốc từng hình thái: [rộng, cao, đáy đế thấp hơn
   tâm đế bao nhiêu px gốc] đo từ alpha ảnh Ngài vẽ; tâm đế
   đã đặt đúng giữa khung khi cắt nên neo ngang luôn trùng */
const CASTLE_FORM_FRAME=[[340,341,67],[360,405,67],
 [410,534,67],[439,630,69],[483,702,77]];
/* bề rộng khung vẽ theo cấp Lâu Đài 0-10: mỗi cấp to thêm,
   nhảy hình thái (cấp 3/5/7/9) cao vọt theo tỉ lệ gốc */
const CASTLE_LEVEL_WIDTH=[112,116,120,125,131,136,143,149,
 156,163,170];
/* điểm bắn cung + tâm cổng chính theo tỉ lệ chiều cao khung
   từng hình thái (tháp trung tâm/cổng nằm thấp dần khi nhà
   cao lên): cung bắn từ thân tháp giữa, vàng bay vào cổng */
const CASTLE_BOW_FRAC=[0.36,0.34,0.40,0.46,0.55];
const CASTLE_GATE_FRAC=[0.68,0.73,0.80,0.83,0.83];
function castleDrawSize(levelOverride){
 const level=clamp(levelOverride==null?castleLevel():
  levelOverride,0,10);
 const form=castleForm(level);
 const frame=CASTLE_FORM_FRAME[form-1];
 const w=CASTLE_LEVEL_WIDTH[level];
 /* chiều cao đúng tỉ lệ gốc của hình thái, không bóp méo */
 const h=w*frame[1]/frame[0];
 /* neo tâm đế đá trùng đúng tâm quảng trường (0.1.63, Ngài
    chốt): đáy đế nằm thấp hơn tâm plaza baseOff px */
 const baseOff=Math.round(frame[2]*w/frame[0]);
 const topOff=baseOff-h;
 return{level:level,form:form,
  up:castleUpgradeTotal(),w:w,h:h,baseOff:baseOff,topOff:topOff,
  bowYOff:topOff+h*CASTLE_BOW_FRAC[form-1],
  dropOff:topOff+h*CASTLE_GATE_FRAC[form-1]};
}
function drawCastle(cx,cy,flash,levelOverride){
 const s=castleDrawSize(levelOverride);
 const h=drawTowerSprite(castleSpriteName(s.form),cx,cy+s.baseOff,s.w,
  flash||0,s.h);
 return cy+s.baseOff-h;
}
