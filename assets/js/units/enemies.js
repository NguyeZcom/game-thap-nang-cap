/* ============================================================
   09-monsters-boss.js: Thả quái theo wave, boss nhiều giai đoạn
   Game Tháp Nâng Cấp · module classic script, nạp theo thứ tự số
   ============================================================ */
"use strict";
/* ---------------- THẢ QUÁI / WAVE / BOSS ----------------
   Màn 1 (0.2.36, Ngài chốt): wave 1–9 kéo dài đều để đúng
   phút thứ 3 (180 giây) Boss ra; chọn thẻ trước boss lúc
   đồng hồ đứng 3:00.
   Màn khác giữ wave 15 giây (~2 phút 15 giây). Wave 10: chọn
   thẻ trước, rồi boss trận dài 3–5 phút. Boss xuất hiện quái
   VẪN ra liên tục từ mép bản đồ (0.1.31) để người chơi vẫn
   tăng EXP chậm rãi trong trận boss dài, nhưng chỉ số quái
   tăng CHẬM hơn thường: wave hiệu dụng bắt đầu 7,5 và chỉ
   +1 mỗi 40 giây (thường +1 mỗi 15 giây). */
/* ĐỘ KHÓ MÀN 1 +30% (0.1.38): TOÀN BỘ chỉ số chiến đấu của
   quái và Boss ở màn 1 nhân 1,3: máu/giáp, sát thương, tốc
   độ di chuyển và giáp % (Xương Giáp 45% -> 59%). EXP/vàng
   là phần thưởng, không phải độ khó, không nhân ở đây
   (vàng còn giảm tỉ lệ rơi riêng, xem killMonster). */
const STAGE1_DIFF_MUL=1.3;
/* MÀN 1-2 / 1-3 (0.2.46, Ngài chốt 24/12/2026):
   - 1-2: chỉ số quái toàn cục +25%, scale độ khó theo thời
     gian cao hơn 15% tổng thể, Boss xuất hiện giây 210,
     thêm 5 chủng quái 3019-3023 (tổng 23 chủng).
   - 1-3: chỉ số quái toàn cục +50%, scale thời gian cao
     hơn 25% tổng thể, Boss giây 245, thêm tiếp 7 chủng
     3024-3030 (tổng 30 chủng), tỉ lệ tinh anh thật tăng
     từ 5,2% lên 7,8% và trần tinh anh 12 -> 16.
   - Cả hai màn: khi Boss xuất hiện quái VẪN spawn như bình
     thường (nhịp thả, đợt bầy 20 giây, tinh anh) chứ không
     thưa như pha Boss màn 1-1.
   Chỉ số toàn cục áp vào máu/sát thương/giáp % của quái
   thường (tinh anh/khổng lồ suy theo) và sức bền/sát thương
   Boss tạm thời, trong lúc chờ Ngài chọn Boss riêng. */
const WORLD_STAGE_CONFIG={
 "1-1":{id:"1-1",map:1,globalMul:0.94,timeScaleMul:0.98,spawnMul:1.00,goldMul:1.00,bossTime:180,bossHpMul:0.92,bossDmgMul:0.92,eliteRate:0.050,eliteCap:12,eliteShardChance:0,bossNormalSpawn:false},
 "1-2":{id:"1-2",map:1,globalMul:1.25,timeScaleMul:1.08,spawnMul:1.10,goldMul:1.25,bossTime:195,bossHpMul:1.15,bossDmgMul:1.02,eliteRate:0.060,eliteCap:14,eliteShardChance:0,bossNormalSpawn:true},
 "1-3":{id:"1-3",map:1,globalMul:1.58,timeScaleMul:1.18,spawnMul:1.20,goldMul:1.65,bossTime:210,bossHpMul:1.20,bossDmgMul:1.05,eliteRate:0.075,eliteCap:16,eliteShardChance:0,bossNormalSpawn:true},
 "2-1":{id:"2-1",map:2,globalMul:2.45,timeScaleMul:1.24,spawnMul:1.38,goldMul:2.60,bossTime:225,bossHpMul:1.32,bossDmgMul:1.12,eliteRate:0.085,eliteCap:19,eliteShardChance:0.06,bossNormalSpawn:true},
 "2-2":{id:"2-2",map:2,globalMul:3.05,timeScaleMul:1.30,spawnMul:1.50,goldMul:3.60,bossTime:240,bossHpMul:1.36,bossDmgMul:1.16,eliteRate:0.095,eliteCap:22,eliteShardChance:0.08,bossNormalSpawn:true},
 "2-3":{id:"2-3",map:2,globalMul:3.75,timeScaleMul:1.36,spawnMul:1.62,goldMul:4.90,bossTime:255,bossHpMul:1.40,bossDmgMul:1.20,eliteRate:0.105,eliteCap:25,eliteShardChance:0.09,bossNormalSpawn:true},
 "3-1":{id:"3-1",map:3,globalMul:5.60,timeScaleMul:1.42,spawnMul:1.78,goldMul:6.80,bossTime:270,bossHpMul:1.35,bossDmgMul:1.15,eliteRate:0.115,eliteCap:28,eliteShardChance:0.10,bossNormalSpawn:true},
 "3-2":{id:"3-2",map:3,globalMul:6.80,timeScaleMul:1.48,spawnMul:1.90,goldMul:8.60,bossTime:285,bossHpMul:1.38,bossDmgMul:1.18,eliteRate:0.125,eliteCap:32,eliteShardChance:0.11,bossNormalSpawn:true},
 "3-3":{id:"3-3",map:3,globalMul:8.20,timeScaleMul:1.44,spawnMul:2.05,goldMul:10.80,bossTime:330,bossHpMul:1.42,bossDmgMul:1.22,eliteRate:0.135,eliteCap:36,eliteShardChance:0.12,bossNormalSpawn:true},
};
function worldStageConfig(){
 const id=G&&G.worldStageId;
 return WORLD_STAGE_CONFIG[id]||null;
}
function worldStageOrder(id){
 const m=/^(\d+)-(\d+)$/.exec(id||"");
 return m?Number(m[1])*100+Number(m[2]):0;
}
function monsterAvailableInStage(def){
 const cur=G&&G.worldStageId?G.worldStageId:"1-1";
 const curMap=cur.indexOf("3-")===0?3:cur.indexOf("2-")===0?2:1;
 const defMap=def.map||1;
 if(defMap!==curMap)return false;
 if(!def.worldFrom)return true;
 return worldStageOrder(cur)>=worldStageOrder(def.worldFrom);
}

/* QUÁI MẠNH HƠN (0.1.44, Ngài chốt): máu quái thường +30%,
   sát thương quái thường +25% ở MỌI màn/wave, áp tại
   spawnMonster nên quái tinh anh (sức bền/sát thương suy từ
   quái thường), quái portal/bao vây và quái Boss gọi ra đều
   hưởng theo. Không đổi Boss, tốc độ, EXP/vàng.
   0.1.75 (Ngài chốt): quái vẫn quá yếu: lần chơi đầu trụ
   90 giây, nhặt 800 vàng là sai. Mục tiêu: lần chơi đầu
   thua 30-45 giây, cố lắm 75 giây khi đợt càn quét thứ 2
   ra ở giây 60 phá nhà. Nâng mạnh cả máu lẫn công quái
   thường mọi màn/wave (kèm bỏ Giáp gốc Lâu Đài/tháp, xem
   skilltree.js), hệ số chốt bằng mô phỏng bot tươi nhiều
   lượt, phân bố thời gian thua ghi ở core-save.js.
   0.1.76 (Ngài chốt): quái x2 máu và x2 sát thương so với
   0.1.75: hệ số máu 2,3 -> 4,6, sát thương 2,2 -> 4,4,
   áp tại spawnMonster nên quái thường, tinh anh nhẹ, tinh
   anh thật, khổng lồ, quái portal/bao vây và quái Boss gọi
   ra đều nhân đôi; kẹp sức bền khổng lồ cũng nhân đôi
   (850-2.400 -> 1.700-4.800) để máu khổng lồ đúng x2.
   Boss không đổi (sức bền/sát thương Boss tính riêng ở
   spawnBoss), tốc độ/EXP/vàng giữ nguyên.
   0.1.77 (Ngài chốt): giảm máu quái 20%: hệ số máu
   4,6 x 0,8 = 3,68; sát thương quái cũng giảm 20%:
   4,4 x 0,8 = 3,52 (Ngài bổ sung cùng đợt vá).
   Tinh anh/khổng lồ suy từ máu quái thường nên giảm theo,
   kẹp sức bền khổng lồ cũng giảm 20% (1.700-4.800 ->
   1.360-3.840). Boss giữ nguyên như các lần trước.
   0.1.79 (Ngài chốt): giảm tiếp 20% SỐ LƯỢNG quái, SÁT
   THƯƠNG quái và TỐC ĐỘ DI CHUYỂN quái. Sát thương: hệ
   số 3,52 x 0,8 = 2,816. Tốc độ: thêm hệ số 0,8 tại
   spawnMonster (tinh anh nhẹ/tinh anh thật/khổng lồ đều
   suy từ tốc độ gốc nên chậm theo đúng 20%). Số lượng:
   khoảng thả quái thường kéo dài 1/0,8 ở mọi mốc thời
   gian (xem update-game-enemies.js), đợt bầy 30 giây
   26/64/128 -> 21/51/102 con, nhịp quái pha Boss và đàn
   Boss gọi ra cũng giảm 20%. Máu quái giữ nguyên, Boss
   giữ nguyên như các lần trước, EXP/vàng giữ nguyên. */
const MONSTER_HP_MUL=3.68;
const MONSTER_DMG_MUL=2.816;
const MONSTER_SPEED_MUL=0.8;
/* 0.1.87 (Ngài chốt): quái MÀN 1 máu, sát thương và tốc độ
   giảm tiếp 20% vì đang quá khó: hệ số 0,8 riêng màn 1 áp
   tại spawnMonster (tinh anh/khổng lồ/portal suy từ quái
   thường nên giảm theo, kẹp sức bền khổng lồ màn 1 cũng
   nhân 0,8). Boss giữ nguyên như các lần giảm trước. */
const STAGE1_MONSTER_MUL=0.8;
/* 0.2.27 (Ngài chốt): giảm độ khó ở giây 60 khoảng 15%,
   giây 90 khoảng 10%. 0.2.28 (Ngài chốt căn chỉnh lại toàn
   bộ từ đầu): hai mốc chuyển mượt trong 7,5 giây trước mốc,
   vẫn đúng x0,85 tại giây 60 và x0,90 tại giây 90, không
   còn nhảy bậc. Hệ số áp vào máu + sát thương quái thường
   (tinh anh/khổng lồ/portal suy từ quái thường nên theo;
   Boss chỉ số cố định, không đổi). */
function smoothstep01(x){
 x=Math.max(0,Math.min(1,x));return x*x*(3-2*x);
}
function difficultyTimeMul(){
 const t=G?G.time||0:0;
 if(t<52.5)return 1;
 if(t<60)return 1-0.15*smoothstep01((t-52.5)/7.5);
 if(t<82.5)return 0.85;
 if(t<90)return 0.85+0.05*smoothstep01((t-82.5)/7.5);
 return 0.90;
}
/* SCALE ĐỘ KHÓ THEO MỐC 15 GIÂY 0.2.36 (Ngài chốt): scale
   hiện tại vẫn hơi dễ nên tăng thêm so với bản vừa rồi:
   trước giây 30 +10%, giây 45 +15%, mỗi 15 giây tiếp theo
   tăng thêm 5 điểm phần trăm. Bảng điểm neo dưới đây là
   thông số chỉnh liên tục, đã ghi vào Sheet tab 3001 - Quái
   để Ngài chỉnh; sửa số ở đây thì đồng bộ Sheet theo.
   Giữa hai mốc nội suy thẳng để không nhảy bậc. Sau mốc
   180 giây (Boss ra) vẫn tăng 5 điểm mỗi 15 giây, trần
   x2,00. Hệ số nhân vào máu + sát thương quái thường
   (tinh anh/khổng lồ/portal suy từ quái thường nên theo;
   Boss chỉ số cố định, không đổi), chồng lên hệ số giảm
   độ khó giây 60/90 ở trên. */
const DIFFICULTY_SCALE_ANCHORS=[
 [0,1.10],[30,1.10],[45,1.15],[60,1.20],[75,1.25],
 [90,1.30],[105,1.35],[120,1.40],[135,1.45],[150,1.50],
 [165,1.55],[180,1.60]];
function difficultyScaleMul(t){
 const cfgMul=(typeof worldStageConfig==="function"&&worldStageConfig())?worldStageConfig().timeScaleMul:1;
 t=t==null?(G?G.time||0:0):t;
 const A=DIFFICULTY_SCALE_ANCHORS;
 if(t<=A[0][0])return A[0][1]*cfgMul;
 for(let i=1;i<A.length;i++){
  if(t<=A[i][0]){
   const f=(t-A[i-1][0])/(A[i][0]-A[i-1][0]);
   return (A[i-1][1]+(A[i][1]-A[i-1][1])*f)*cfgMul;
  }
 }
 return Math.min(2,A[A.length-1][1]+
  0.05*((t-A[A.length-1][0])/15))*cfgMul;
}
/* CĂN CHỈNH TOÀN BỘ TỊNH TIẾN ĐỘ KHÓ 0.2.28 (Ngài chốt):
   không sửa chỉ vài chỗ GAP. Toàn bộ đường độ khó wave
   1-9 căn lại từ đầu theo wave hiệu dụng liên tục (wave +
   tiến độ trong wave), thay cho nhảy bậc nguyên wave:
   - Máu/sát thương quái nội suy theo bảng hệ số dưới đây,
     đã căn cùng nhịp thả quái để tổng HP quái sinh/giây
     tăng đều khoảng 37-43% mỗi 15 giây tới giây 105, rồi
     28% và 16%; tổng DMG quái sinh/giây tăng 26-33%, rồi
     23% và 13%. GAP wave 3 lên 5 và wave 6 lên 7 hết nhảy.
   - Chủng quái mới vào dần: trọng số tăng mượt trong 3
     wave quanh mốc mở (thấy thưa từ wave trước, đủ trọng
     số sau 2 wave), không còn 4-5 chủng trâu ập vào cùng
     lúc ở wave 4-5.
   - Nhịp thả quái nội suy theo bảng quái/giây; đợt phụ
     wave 4 và wave 7 tăng xác suất dần trong 2 wave thay
     vì bật ngay 35% tại đúng wave đó.
   - Bầy tinh anh 30 giây tăng đều 24/42/60/78 con thay
     cho 21/51/102/102.
   Bảng điểm neo theo wave hiệu dụng tại các mốc 15 giây
   màn 1; màn khác dùng cùng wave hiệu dụng, hệ số màn và
   bậc độ khó nhân riêng như cũ. Boss giữ chỉ số cố định. */
const PROG_EFF_POINTS=[1,1.9,2.8,3.7,4.6,5.5,6.4,7.3,8.2,9];
const PROG_HP_GROWTH=[1.0025,1.0229,1.1158,1.2074,1.5010,
 1.5634,1.6110,1.8873,2.1124,2.2411];
const PROG_DMG_GROWTH=[1.0548,1.0909,1.1377,1.1626,1.3766,
 1.4195,1.4475,1.6043,1.7063,1.7800];
const PROG_SPAWN_RATE=[3.21,3.60,4.15,4.80,5.55,6.40,7.35,
 8.45,9.70,10.60];
function progInterp(eff,table){
 if(eff<=PROG_EFF_POINTS[0])return table[0];
 for(let i=1;i<PROG_EFF_POINTS.length;i++){
  if(eff<=PROG_EFF_POINTS[i]){
   const f=(eff-PROG_EFF_POINTS[i-1])/
    (PROG_EFF_POINTS[i]-PROG_EFF_POINTS[i-1]);
   return table[i-1]+(table[i]-table[i-1])*f;
  }
 }
 const n=PROG_EFF_POINTS.length;
 const slope=(table[n-1]-table[n-2])/
  (PROG_EFF_POINTS[n-1]-PROG_EFF_POINTS[n-2]);
 return table[n-1]+slope*Math.min(2,eff-PROG_EFF_POINTS[n-1]);
}
function effWaveForStats(){
 if(!G)return 1;
 if(G.wave>=10){
  const cfg=worldStageConfig();
  if(cfg&&cfg.bossNormalSpawn){
   const bt=G.bossStartTime!=null?Math.max(0,G.time-G.bossStartTime):0;
   return Math.min(11,9+bt/(G.waveDur||20));
  }
  return bossEffWave();
 }
 const dur=G.waveDur||15;
 return Math.min(9,(G.wave||1)+
  Math.max(0,Math.min(1,(G.waveTime||0)/dur)));
}
function monsterHpGrowth(eff){return progInterp(eff,PROG_HP_GROWTH)}
function monsterDmgGrowth(eff){return progInterp(eff,PROG_DMG_GROWTH)}
function monsterSpawnRate(eff){return progInterp(eff,PROG_SPAWN_RATE)}
function monsterSpeciesWeight(def,eff){
 return def.weight*smoothstep01((eff-def.fromWave+1)/3);
}
function monsterExtraBatchChance(eff){
 return [0.35*smoothstep01((eff-3)/2),
  0.35*smoothstep01((eff-6)/2)];
}
function monsterExpectedBatch(eff){
 const p=monsterExtraBatchChance(eff);
 return 3*(1+p[0]+p[1]);
}
function stageDiffMul(stage){
 const st=stage==null?(G?G.stage:1):stage;
 return st===1?STAGE1_DIFF_MUL:1;
}
/* cân bằng 0.1.22: máu quái giảm 40% (giữ nguyên số lượng),
   chuỗi nâng cấp tháp giữ nguyên, màn 1 đa phần tháp Lv5 */
function waveHpMul(){return 0.6*(1+(G.wave-1)*0.14)*Math.pow(1.5,G.stage-1)}
/* Wave hiệu dụng tính chỉ số quái trong pha boss: mở đầu thấp
   hơn wave 9 một chút (7,5) rồi tăng +1 mỗi 40 giây đánh boss
  : chậm hơn gần 3 lần nhịp wave thường (15 giây/wave) nên
   quái vẫn ra, EXP vẫn tăng chậm rãi mà không leo thang sốc.
   Áp dụng cho MỌI quái trong pha boss: quái ra từ mép bản đồ,
   đàn boss gọi và vòng quái khi boss biến hình. */
function bossEffWave(){
 if(!G||G.wave<10)return G?G.wave:1;
 const t=G.bossStartTime!=null?Math.max(0,G.time-G.bossStartTime):0;
 return 7.5+t/40;
}
/* BẦY ĐÀN x3 (0.1.55, Ngài chốt): số quái thường gấp 3,
   máu từng con còn 24%, sát thương từng con còn 20% để
   tổng áp lực không sốc gấp 3. EXP từng con chia 3,6
   (bảng 18 chủng giàu EXP hơn bảng 8 cũ khoảng 29% nên
   chia hơn 3 một chút), giá trị vàng từng lần rơi nhân
   0,65 và tỉ lệ rơi nhân 0,65 ở killMonster: vàng/EXP
   kỳ vọng mỗi phút giữ xấp xỉ bản cũ, không lạm phát,
   không phải con nào cũng rơi vàng. */
const HORDE_HP_MUL=0.24;
const HORDE_DMG_MUL=0.20;
const HORDE_XP_MUL=1/3.6;
const HORDE_GOLD_MUL=0.65;
const HORDE_GOLD_CHANCE_MUL=0.65;
const MONSTER_ALIVE_CAP=320;
function aliveMonsters(){
 return G.monsters.reduce((n,m)=>n+(m.dead?0:1),0);
}
function pickMonsterDef(pool){
 const eff=effWaveForStats();
 const list=(pool&&pool.length?pool:MONSTERS)
  .filter(m=>monsterAvailableInStage(m)&&monsterSpeciesWeight(m,eff)>0.001);
 const usable=list.length?list:MONSTERS.slice(0,2);
 let tot=0;usable.forEach(m=>tot+=monsterSpeciesWeight(m,eff));
 let r=Math.random()*tot;
 for(const m of usable){
  r-=monsterSpeciesWeight(m,eff);if(r<=0)return m;
 }
 return usable[0];
}
function spawnMonster(defId,atX,atY,opts){
 opts=opts||{};
 let def=MONSTERS.find(m=>m.id===defId);
 if(!def)def=pickMonsterDef(opts.pool);
 let x=atX,y=atY;
 if(x==null){
  const side=irand(0,3),m=36;
  if(side===0){x=rand(0,W);y=-m}else if(side===1){x=rand(0,W);y=H+m}
  else if(side===2){x=-m;y=rand(0,H)}else{x=W+m;y=rand(0,H)}
  if(Math.random()<0.12)fx("ambient/portal-idle",clamp(x,30,W-30),clamp(y,40,H-30),{scale:0.9,layer:0,alpha:0.85,life:1.6});
 }
 const effWave=effWaveForStats();
 const diff=stageDiffMul();
 const s1=G.stage===1?STAGE1_MONSTER_MUL:1;
 const dtMul=difficultyTimeMul()*difficultyScaleMul();
 const cfgStage=worldStageConfig();
 const globalMul=cfgStage?cfgStage.globalMul:1;
 const pactHpMul=((G&&G.pactEnemyHpMul)||1)*((!opts.elite&&!opts.giant&&G&&G.relicNormalHpMul)?G.relicNormalHpMul:1);
 const pactSpdMul=(G&&G.pactEnemySpeedMul)||1;
 /* Cân bằng Đợt 2: bỏ giảm 0.72x máu ở Map 3 để quái Map 3 thật sự trâu & đông;
    tự co phần thưởng mỗi con theo spawnMul để tăng số lượng quái không gây lạm phát vàng/EXP */
 const stageSpawnMul=(cfgStage&&cfgStage.spawnMul)?cfgStage.spawnMul:1;
 const hordeRewMul=stageSpawnMul>1?(1/Math.pow(stageSpawnMul,0.80)):1;
 const hp=Math.max(1,Math.ceil(def.hp*2.3*monsterHpGrowth(effWave)*Math.pow(1.5,G.stage-1)*tierHpMul(G.tier)*diff*MONSTER_HP_MUL*HORDE_HP_MUL*s1*dtMul*globalMul*pactHpMul*rand(0.9,1.1)));
 const mon={def,x,y,hp,maxHp:hp,armor:0,maxArmor:0,elite:false,
  eliteLight:false,captain:false,giant:false,atkRate:0.85,
  speed:def.speed*1.12*diff*MONSTER_SPEED_MUL*s1*pactSpdMul*rand(0.9,1.1)*Math.min(1.22,1+(effWave-1)*0.015),
  dmg:Math.max(1,Math.ceil(def.dmg*3.9*monsterDmgGrowth(effWave)*Math.pow(1.25,G.stage-1)*Math.pow(1.3,G.tier-1)*diff*MONSTER_DMG_MUL*HORDE_DMG_MUL*s1*dtMul*globalMul)),
  xp:def.xp*1.4*(1+(effWave-1)*0.15)*Math.pow(1.3,G.stage-1)*HORDE_XP_MUL*hordeRewMul,
  gold:def.gold*1.6*(1+(effWave-1)*0.12)*tierRewardMul(G.tier)*HORDE_GOLD_MUL*hordeRewMul,
  armorPercent:def.armorPercent?Math.min(85,Math.ceil(def.armorPercent*diff*globalMul)):0,
  flash:0,slowT:0,slowF:1,freezeT:0,stunT:0,
  burnT:0,burnDps:0,frostT:0,frostDps:0,poisonT:0,poisonDps:0,atkT:0,shootT:rand(1,2),dead:false,
  /* buff của quái (portal/bao vây): bẫy Ánh Sáng xóa được */
  buffSpeed:1,buffArmor:0,buffT:0,armorCut:0,trapT:0,portal:false,
  wob:rand(0,6.28),emoteT:rand(4,10),boss:false};
 /* TINH ANH NHẸ của bầy 30 giây (0.1.55): cả bầy đều là
    tinh anh mức nhẹ: to hơn 15%, máu x1,35, sát thương
    x1,05, nhanh hơn 5%. KHÔNG viền (0.1.75, Ngài chốt: bỏ
    viền quái, chỉ tinh anh thật đặc biệt mới có viền).
    Vàng/EXP
    không nhân thêm và không chắc chắn rơi vàng, để kinh
    tế tổng thể không phình theo số lượng bầy. */
 if(opts.eliteLight){
  mon.eliteLight=true;
  mon.maxHp=mon.hp=Math.ceil(hp*1.35);
  mon.dmg=Math.ceil(mon.dmg*1.05);
  mon.speed*=1.05;
 }
 /* QUÁI TINH ANH THẬT (0.2.38, Ngài chốt xuất hiện nhiều):
    ngẫu nhiên 5,2% quái thường từ wave 2, gấp 4 lần mức
    1,3% cũ, tối đa 12 con cùng lúc thay cho 3, không sinh
    trong wave boss, hoặc đội trưởng của bầy 20 giây
    (opts.eliteWave). Sức bền gấp
    6 (đội trưởng gấp 4) chia GIÁP 45% ngoài + MÁU 55%
    trong, sát thương x1,6 (đội trưởng x1,4), chậm hơn
    8%, vàng/EXP nhân theo hệ số sức bền, chắc chắn rơi
    vàng. Viền hào quang xanh lá + vòng chân. */
 /* 0.1.94 hiệu năng: chỉ đếm tinh anh khi thật sự xét suất
    ngẫu nhiên; trước đây lọc toàn bộ quái (tới 320 con) ở
    MỌI lần spawn nên đợt bầy 102 con là 102 lượt quét */
 const eliteCfg=worldStageConfig();
 const eliteRoll=!opts.eliteLight&&!opts.giant&&!opts.elite&&
  G.wave>=2&&(G.wave<10||(eliteCfg&&eliteCfg.bossNormalSpawn))&&
  Math.random()<(eliteCfg?eliteCfg.eliteRate:0.052);
 const eliteAlive=eliteRoll
  ?G.monsters.reduce((n,o)=>n+(o.elite&&!o.dead?1:0),0):0;
 const eliteCap=eliteCfg?eliteCfg.eliteCap:12;
 if(!opts.eliteLight&&!opts.giant&&
    (opts.elite||(eliteRoll&&eliteAlive<eliteCap))){
  const waveElite=!!opts.eliteWave;
  const mul=waveElite?5.2:7.5;
  const total=hp*mul;
  mon.elite=true;mon.eliteWave=waveElite;mon.captain=waveElite;
  mon.eliteLight=false;
  mon.maxArmor=Math.ceil(total*0.45);mon.armor=mon.maxArmor;
  mon.maxHp=total-mon.maxArmor;mon.hp=mon.maxHp;
  mon.dmg=Math.ceil(mon.dmg*(waveElite?1.65:1.9));mon.speed*=0.94;
  mon.xp*=mul;mon.gold*=mul;
  fxPool("warn",clamp(x,40,W-40),clamp(y,50,H-40),{scale:1.1,layer:3});
  logEvent("elite_spawn",{detail:def.name+" tinh anh"+
   (waveElite?" đội trưởng đợt 20 giây":"")+": giáp "+
   fmtN(mon.maxArmor)+" + máu "+fmtN(mon.maxHp)});
 }
 if(opts.giant){
  const total=Math.round(clamp(hp*24,1850*s1*dtMul,5200*s1*dtMul));
  mon.giant=true;mon.elite=false;mon.eliteLight=false;
  mon.giantPackId=opts.giantPackId||0;
  mon.maxArmor=Math.ceil(total*0.38);mon.armor=mon.maxArmor;
  mon.maxHp=total-mon.maxArmor;mon.hp=mon.maxHp;
  mon.dmg=Math.ceil(mon.dmg*3.2);mon.speed*=0.62;
  mon.atkRate=1.45;
  mon.xp*=25;mon.gold*=30;
  logEvent("giant_spawn",{detail:def.name+" tinh anh đặc cấp: giáp "+
   fmtN(mon.maxArmor)+" + máu "+fmtN(mon.maxHp)+
   ", sát thương "+fmtN(mon.dmg)});
 }
 /* BỎ QUA THÁP (0.2.2): ngoại lệ rất hiếm, chốt một lần
    lúc sinh: thường/tinh anh nhẹ 2%, tinh anh thật/khổng
    lồ 5%, Boss 0% (không bao giờ bỏ qua tháp). */
 mon.towerBypassRate=(mon.elite||mon.giant)?0.05:0.02;
 mon.towerBypass=Math.random()<mon.towerBypassRate;
 mon.prevX=mon.x;mon.prevY=mon.y;
 if(typeof initDesertMonster==="function")initDesertMonster(mon);
 G.monsters.push(mon);
 if(typeof markBookOpened==="function")markBookOpened("monsters",def.id,1);
 return mon;
}
function spawnGiantMonster(){
 if(!G||G.over||G.wave>=10)return null;
 if(G.monsters.some(m=>m.giant&&!m.dead))return null;
 const pool=MONSTERS.filter(m=>monsterAvailableInStage(m)&&
  monsterSpeciesWeight(m,effWaveForStats())>0.001&&
  m.behavior!=="explode");
 const def=pickMonsterDef(pool);
 G.giantWaveCount=(G.giantWaveCount||0)+1;
 const packSize=G.wave>=8||G.giantWaveCount>=3?3:(G.wave>=5||G.giantWaveCount>=2?2:1);
 G.giantPackSeq=(G.giantPackSeq||0)+1;
 const packId=G.giantPackSeq;
 let firstMon=null;
 for(let i=0;i<packSize;i++){
  const side=(irand(0,3)+i)%4,m=70;
  let x=CX,y=-m;
  if(side===1){x=rand(W*0.2,W*0.8);y=H+m}
  else if(side===2){x=-m;y=rand(H*0.25,H*0.75)}
  else if(side===3){x=W+m;y=rand(H*0.25,H*0.75)}
  else x=rand(W*0.2,W*0.8);
  const mon=spawnMonster(def.id,x,y,{giant:true,giantPackId:packId});
  if(!firstMon)firstMon=mon;
  fx("arcane/portal-summon",clamp(x,60,W-60),clamp(y,70,H-60),
   {scale:2.4,layer:2});
  fxPool("warn",clamp(x,60,W-60),clamp(y,80,H-60),{scale:1.8,layer:3});
 }
 sfx("roar");G.shake=Math.max(G.shake,save.settings.shake?6:0);
 if(typeof showGiantIntro==="function")showGiantIntro(def);
 else banner(tr("BANNER_GIANT_MONSTER"));
 return firstMon;
}
/* ----- ĐỢT BẦY TINH ANH MỖI 20 GIÂY (0.2.38, Ngài chốt
   quái tinh anh xuất hiện nhiều) -----
   Đúng các giây chia hết cho 20, chọn ngẫu nhiên 1 trong 2:
   A. VÒNG VÂY: quái tinh anh nhẹ xuất hiện cùng lúc thành
      vòng tròn ngoài sân, đồng loạt bò vào.
   B. CỔNG DỊCH CHUYỂN: mở 4-8 cổng chia đều các phương
      quanh Lâu Đài, cùng tổng số quái tràn ra trong khoảng
      7 giây rồi tiến vào.
   Trước Boss phút 3 có 8 đợt ở giây 20/40/60/80/100/120/
   140/160, số quái 16/28/40/52/64/76/88/96, đội trưởng
   tinh anh thật 1/1/2/3/4/4/5/6 con.
   Trần quái sống 320: phần vượt trần xếp hàng ở cổng,
   không cắt mất số lượng đợt. Cả hai chỉ chạy wave 1-9. */
function portalDirectionName(a){
 const names=["hướng Đông","hướng Đông Nam","hướng Nam","hướng Tây Nam",
  "hướng Tây","hướng Tây Bắc","hướng Bắc","hướng Đông Bắc"];
 const idx=((Math.round(a/(Math.PI/4))%8)+8)%8;
 return names[idx];
}
/* 0.1.77 (Ngài chốt): số lượng quái trước phút 1 giảm
   20%: đợt bầy đầu ở giây 30 từ 32 còn 26 con.
   0.1.79 (Ngài chốt): giảm tiếp 20% số lượng quái ở MỌI
   đợt bầy: 26 x 0,8 = 20,8 làm tròn 21; 64 x 0,8 =
   51,2 làm tròn 51; 128 x 0,8 = 102,4 làm tròn 102.
   Đội trưởng theo công thức cũ floor(n/32): 1 / 1 / 3. */
function swarmCountFor(waveNo){
 /* Bầy mỗi 20 giây, nhân theo spawnMul từng màn để số lượng quái tăng dần đến kín màn hình (tối đa ~197 con/đợt ở 3-3) */
 const sw=typeof swarmSpawnMul==="function"?swarmSpawnMul():1;
 return Math.min(200,Math.round(Math.min(96,16+12*(Math.max(1,waveNo)-1))*sw));
}
function spawnSwarmMonster(x,y,isCaptain,fromPortal){
 const captainPool=MONSTERS.filter(m=>monsterAvailableInStage(m)&&
  monsterSpeciesWeight(m,effWaveForStats())>0.001&&
  m.id!=="ogre"&&m.id!=="stonegolem"&&m.behavior!=="explode");
 const mon=spawnMonster(
  isCaptain?pickMonsterDef(captainPool).id:null,x,y,
  isCaptain?{elite:true,eliteWave:true}:{eliteLight:true});
 mon.portal=!!fromPortal;
 mon.buffSpeed=1.08;mon.buffT=8;
 return mon;
}
function spawnEncircleWave(){
 const waveNo=(G.encircleCount||0)+1;
 const n=swarmCountFor(waveNo);
 const captainN=Math.max(1,Math.floor(n/16));
 const captainIdx=new Set();
 for(let k=0;k<captainN;k++)
  captainIdx.add(Math.floor((k+0.5)*n/captainN));
 const usePortals=Math.random()<0.5;
 G.encircleCount=waveNo;
 if(usePortals){
  const gateN=irand(4,8);
  /* cổng chia đều 360 độ; góc bắt đầu bám lưới 8 phương
     (bội số 45 độ) nên 4 cổng đúng 4 phương cách 90 độ,
     8 cổng đúng 8 phương cách 45 độ */
  const off=irand(0,7)*Math.PI/4;
  /* 0.2.35 (Ngài chốt): cổng đặt xa Lâu Đài, ở 2/3 đường từ
     Lâu Đài ra mép bản đồ theo đúng hướng của cổng. Mép bản
     đồ tính theo mốc tầm nhìn Cân bằng (VIEW_REF) chứ không
     theo VIEW hiện tại, nên chỉnh tầm nhìn Gần/Cân bằng/Xa
     không làm cổng gần/xa Lâu Đài khác đi, độ khó giữ nguyên
     ở mọi mức zoom. */
  const ref=(typeof VIEW_REF==="number"&&VIEW_REF>0)?VIEW_REF:1;
  const hw=window.innerWidth/ref/2,hh=window.innerHeight/ref/2;
  G.portals=[];
  let left=n;
  for(let i=0;i<gateN;i++){
   const a=off+i/gateN*Math.PI*2;
   const ca=Math.cos(a),sa=Math.sin(a);
   const tEdge=Math.min(
    Math.abs(ca)>1e-6?hw/Math.abs(ca):Infinity,
    Math.abs(sa)>1e-6?hh/Math.abs(sa):Infinity);
   const dist=tEdge*2/3;
   const x=CX+ca*dist;
   const y=CY+sa*dist;
   const share=Math.ceil(left/(gateN-i));left-=share;
   const caps=Math.floor(captainN*(i+1)/gateN)-
    Math.floor(captainN*i/gateN);
   G.portals.push({x,y,angle:Math.atan2(y-CY,x-CX),
    spawnLeft:share,total:share,captainLeft:caps,spawned:0,
    spawnT:0.25+i*0.12,until:G.time+30});
   fx("arcane/portal-summon",x,y,{scale:1.8,layer:2});
   fx("shadow/necro-summon-circle",x,y-16,{scale:1.3,layer:2});
  }
  G.portal=G.portals[0]||null;
  banner(gateN+" cổng dịch chuyển mở!");
  logEvent("portal",{detail:"đợt "+waveNo+" lúc "+
   Math.ceil(G.time)+" giây: "+gateN+" cổng dịch chuyển chia đều "+
   Math.round(360/gateN)+" độ, tổng "+n+
   " quái tinh anh nhẹ, "+captainN+" đội trưởng"});
 }else{
  const rx=W*0.52,ry=H*0.52;
  const off=rand(0,Math.PI*2);
  /* 0.1.94 hết đứng hình spawn đông: vòng vây 102 con trước
     đây sinh đồng bộ trong MỘT khung hình (tạo quái + hiệu
     ứng + giải mã sprite cùng lúc) làm màn hình chờ/đứng.
     Nay xếp hàng và rải đều vài khung hình (updateEncircleQueue
     tối đa 14 con/khung, ~0,12 giây cho 102 con): mắt vẫn
     thấy vòng vây ập vào cùng lúc, khung hình không khựng. */
  G.encircleQueue=[];
  for(let i=0;i<n;i++){
   const a=off+i/n*Math.PI*2;
   G.encircleQueue.push({x:CX+Math.cos(a)*rx,
    y:CY+Math.sin(a)*ry,captain:captainIdx.has(i),i:i});
  }
  banner(tr("BANNER_ELITE_PACK"));
  logEvent("encircle",{detail:"đợt "+waveNo+" lúc "+
   Math.ceil(G.time)+" giây: "+n+
   " quái tinh anh nhẹ vòng tròn bao vây từ ngoài bò vào, "+
   captainN+" đội trưởng"});
 }
 sfx("roar");G.shake=Math.max(G.shake,save.settings.shake?5:0);
 return n;
}
function swarmMaxLevel(){return 0}
function swarmActiveLevel(){return 0}
function swarmSpawnMul(){
 const cfg=typeof worldStageConfig==="function"?worldStageConfig():null;
 if(cfg&&cfg.spawnMul)return cfg.spawnMul;
 return (typeof isFrostRun==="function"&&isFrostRun())?1.50:1;
}
function swarmAliveCap(){return Math.min(620,Math.round(MONSTER_ALIVE_CAP*swarmSpawnMul()))}
/* rải spawn vòng vây theo khung hình (0.1.94): tối đa 14
   con/khung và tôn trọng trần quái sống, phần còn lại chờ
   khung sau: không cắt số lượng đợt */
function updateEncircleQueue(){
 if(!G.encircleQueue||!G.encircleQueue.length)return;
 const cap=swarmAliveCap();
 let budget=14;
 while(budget-->0&&G.encircleQueue.length&&
       aliveMonsters()<cap){
  const q=G.encircleQueue.shift();
  const mon=spawnSwarmMonster(q.x,q.y,q.captain,false);
  if(q.i%4===0)fx("shadow/necro-summon-circle",clamp(mon.x,30,W-30),
   clamp(mon.y,44,H-30),{scale:0.85,layer:2});
 }
 if(!G.encircleQueue.length)G.encircleQueue=null;
}
function updatePortal(dt){
 if(!G.portals||!G.portals.length){G.portal=null;return}
 if(G.wave>=10){G.portals=[];G.portal=null;return}
 for(const p of G.portals){
  if(p.spawnLeft<=0)continue;
  if(Math.random()<dt*2.5)
   fx("ambient/portal-idle",p.x+rand(-30,30),p.y+rand(-16,16),
    {scale:0.95,layer:1,alpha:0.9,life:1.2});
  p.spawnT-=dt;
  /* tràn ra trong khoảng 7 giây/cổng; chạm trần quái sống
     thì cổng chờ, quái xếp hàng không bị cắt */
  const interval=Math.max(0.16,7/Math.max(1,p.spawnLeft+p.spawned));
  /* trần spawn mỗi khung cho mỗi cổng (0.1.94): dt dài/game
     x2 không còn dồn cả chục con vào một khung hình */
  const cap=swarmAliveCap();
  let portalBudget=6;
  while(p.spawnT<=0&&p.spawnLeft>0&&portalBudget-->0&&
        aliveMonsters()<cap){
   p.spawnT+=interval;p.spawnLeft--;p.spawned++;
   const capEvery=p.captainLeft>0?
    Math.max(1,Math.floor(p.total/Math.max(1,
     p.captainLeft+(p.captainDone||0)))):0;
   const isCaptain=p.captainLeft>0&&
    (p.spawnLeft<=p.captainLeft||
     (capEvery>0&&p.spawned%capEvery===0));
   if(isCaptain){p.captainLeft--;p.captainDone=(p.captainDone||0)+1}
   const mon=spawnSwarmMonster(p.x+rand(-26,26),
    p.y+rand(-18,18),isCaptain,true);
   mon.buffArmor=Math.ceil(6*stageDiffMul());mon.buffT=10;
   if(p.spawned%3===0)
    fx("shadow/necro-summon-circle",mon.x,mon.y-14,{scale:0.9,layer:2});
  }
  if(p.spawnT<-0.5)p.spawnT=0;
 }
 G.portals=G.portals.filter(p=>p.spawnLeft>0&&G.time<=p.until);
 G.portal=G.portals[0]||null;
}
/* Giã Gạo Vương biến hình TO VƯỢT TRỘI sau mỗi 25% máu mất
   (0.1.31): kích thước giai đoạn 1/2/3/4 = 1 / 1,45 / 2 / 2,65
   lần: mỗi pha phình thêm khoảng 45% / 38% / 33% so với pha
   trước, pha cuối cao gấp 2,65 lần lúc mới ra, kèm hào quang
   đổi màu theo pha. Sát thương mỗi lần biến hình cộng 25%
   VÀO BASE GỐC (0.1.38, không lũy tiến): pha 1/2/3/4 =
   100% / 125% / 150% / 175% của sát thương gốc. */
const BOSS_PHASE_SCALES_4=[1,1.32,1.70,2.15];
const BOSS_PHASE_SCALES_5=[1,1.25,1.52,1.82,2.15];
function bossPhaseScale(phase,def){
 const base=(def&&def.baseSize)||1;
 const is4=def&&def.phases===4;
 const arr=is4?BOSS_PHASE_SCALES_4:BOSS_PHASE_SCALES_5;
 const idx=clamp(Math.floor(phase||1),1,arr.length)-1;
 return Math.round(base*arr[idx]*100)/100;
}
function bossDmgForPhase(baseDmg,phase){
 const ph=clamp(Math.floor(phase||1),1,5);
 return percentOfInt(Math.ceil(baseDmg||0),100+25*(ph-1));
}
function bossTrapDmg(m){return bossDmgForPhase(m.trapBaseDmg||10,m.phase||1)}
/* BOSS PHÁ THÁP (0.1.46, Ngài chốt tăng độ khó): Boss phải đủ
   sức phá 2 tháp Lv10: chỉ dồn thẻ cho 2 tháp rồi đứng nhìn
   không còn thắng màn 1 sau vài trận thua. Sát thương Boss
   đánh vào THÁP PHỤ tăng mạnh, màn 1 nặng nhất: đòn đập %
   máu tháp 9/11/13/15 theo pha, đạn chính 7/9/11/13, đạn
   phụ 5/6/8/9, dậm AOE 15/17/19/22, đòn cơ bản vào tháp
   x2,2. Màn sau cũng tăng so với trước: đập 6/7/8/10, đạn
   chính 4/6/7/9, đạn phụ 3/4/5/6, dậm 10/11/13/15, cơ bản
   x1,25. Không tăng sát thương vào Tướng hay lâu đài. */
function bossTowerBasicMul(){return G&&G.stage===1?1.35:1.20}
function bossTowerMeleePct(m){
 const p=clamp(Math.floor((m&&m.phase)||1),1,5);
 return (G&&G.stage===1?[5,6,8,10,12]:[5,6,7,9,11])[p-1];
}
function bossTowerShotPct(m,side){
 const p=clamp(Math.floor((m&&m.phase)||1),1,5);
 if(G&&G.stage===1)return (side?[3,4,5,6,7]:[4,5,6,8,9])[p-1];
 return (side?[3,4,5,6,7]:[4,5,6,8,9])[p-1];
}
function bossTowerStompPct(m){
 const p=clamp(Math.floor((m&&m.phase)||1),1,5);
 return (G&&G.stage===1?[9,11,13,15,17]:[8,10,12,14,16])[p-1];
}
/* BOSS ĐÁNH AOE TOÀN BỘ ĐÒN (v0.2.42, Ngài chốt): đập cận
   chiến, đạn chính/phụ, dậm và vùng bẫy Boss đều gây sát
   thương mọi tháp phụ, Tướng, bóng giả Sát Thủ và Lâu Đài
   nằm trong bán kính đòn. Nếu AOE chỉ trúng đúng 1 mục tiêu
   thì mục tiêu đó chịu x1,65 sát thương của đòn (kể cả đòn
   theo % máu tối đa tháp/Lâu Đài); trúng từ 2 mục tiêu trở
   lên mỗi mục tiêu chịu mức gốc của đòn, không giảm theo số
   mục tiêu. Khóa tháp không gây sát thương, vẫn khóa toàn bộ
   tháp như cũ. */
const BOSS_AOE_SINGLE_MUL=1.65;
function bossAoeTargets(x,y,r,castlePad){
 const towers=Object.values(G.towers||{})
  .filter(t=>t&&t.hp>0&&Math.hypot(t.x-x,t.y-y)<=r);
 const minions=Object.values(G.minions||{})
  .filter(mn=>mn&&mn.alive&&Math.hypot(mn.x-x,mn.y-y)<=r);
 const clones=(G.assassinClones||[])
  .filter(c=>c&&c.alive&&Math.hypot(c.x-x,c.y-y)<=r);
 const castle=Math.hypot(CX-x,CY-y)<=r+(castlePad||0);
 return{towers,minions,clones,castle,
  count:towers.length+minions.length+clones.length+(castle?1:0)};
}
function bossAoeMul(count){
 return count===1?BOSS_AOE_SINGLE_MUL:1;
}
function bossAoeAmount(amount,count){
 return Math.ceil(amount*bossAoeMul(count));
}
/* GIỚI THIỆU BOSS 5 GIÂY TOÀN THÂN (v0.2.42, Ngài chốt):
   Boss vừa xuất hiện thì
   dừng game (state bossIntro, vòng lặp không cập nhật trận),
   ảnh Boss chạy ra bên phải hiện toàn thân, cao 1/2 màn hình,
   kèm tên Boss; đúng 5 giây tự đóng và game chạy tiếp.
   Timer gắn với đúng trận + đúng Boss đó: thoát về menu hay
   bắt đầu trận mới trong 5 giây thì timer cũ không kéo trận
   mới chạy. */
/* Tải ảnh mới sạch sẽ trước khi mở overlay, tuyệt đối không chớp ảnh cũ */
let introImgSeq=0;
function setIntroImageAndShow(img,url,onReady){
 if(!img){onReady();return}
 const seq=++introImgSeq;
 img.dataset.seq=String(seq);
 if(img.dataset.loadedUrl===url&&img.complete&&img.naturalWidth>0){
  img.style.visibility="visible";
  onReady();
  return;
 }
 img.style.visibility="hidden";
 img.onload=()=>{
  if(img.dataset.seq!==String(seq))return;
  img.dataset.loadedUrl=url;
  img.style.visibility="visible";
  onReady();
 };
 img.onerror=()=>{
  if(img.dataset.seq!==String(seq))return;
  img.style.visibility="visible";
  onReady();
 };
 img.removeAttribute("src");
 img.src=url;
}
let giantIntroTimer=null;
function hideGiantIntro(){
 const o=$("giantIntro");
 if(o){o.classList.add("hidden");o.classList.remove("show")}
}
function cancelGiantIntro(){
 if(giantIntroTimer){clearTimeout(giantIntroTimer);giantIntroTimer=null}
 hideGiantIntro();
}
function monsterPortraitPath(def){
 if(!def||!def.id)return "assets/chars/pg/slime-portrait.png";
 const id=String(def.id);
 if(id.indexOf("d_")===0)return "assets/chars/desert/"+id+"-portrait.png";
 if(id.indexOf("f_")===0)return "assets/chars/frost/"+id+"-portrait.png";
 return "assets/chars/pg/"+id+"-portrait.png";
}
function showGiantIntro(def){
 const overlay=$("giantIntro");
 if(!overlay||!G||G.over||!def)return false;
 const img=$("giantIntroImg");
 const nameEl=$("giantIntroName");
 const run=G;
 const url=assetURL(monsterPortraitPath(def));
 setIntroImageAndShow(img,url,()=>{
  if(G!==run||!G||G.over)return;
  if(nameEl)nameEl.textContent=(def.name||"Quái").toUpperCase()+" KHỔNG LỒ";
  overlay.classList.remove("hidden","show");
  void overlay.offsetWidth;
  overlay.classList.add("show");
  if(giantIntroTimer)clearTimeout(giantIntroTimer);
  giantIntroTimer=setTimeout(()=>{giantIntroTimer=null;hideGiantIntro()},2600);
 });
 return true;
}
let bossIntroTimer=null;
function hideBossIntro(){
 const o=$("bossIntro");
 if(o){o.classList.add("hidden");o.classList.remove("show")}
}
function cancelBossIntro(){
 if(bossIntroTimer){clearTimeout(bossIntroTimer);bossIntroTimer=null}
 hideBossIntro();
}
function startBossIntro(def){
 const overlay=$("bossIntro");
 if(!overlay||!G||G.over)return false;
 const img=$("bossIntroImg"),art=$("bossIntroArt");
 const imgSrc=(def&&def.img)||"assets/ts/boss-idle.png";
 if(art)art.classList.toggle("portrait",imgSrc.indexOf("boss-idle.png")<0);
 const stageEl=$("bossIntroStage"),nameEl=$("bossIntroName");
 if(stageEl)stageEl.textContent=tr("BOSS_INTRO_STAGE",{n:G.stage});
 if(nameEl)nameEl.textContent=def.name;
 G.state="bossIntro";
 if(typeof syncPlacingCursor==="function")syncPlacingCursor();
 if(typeof updateRewardBtn==="function")updateRewardBtn();
 const run=G,boss=G.boss;
 if(bossIntroTimer)clearTimeout(bossIntroTimer);
 bossIntroTimer=setTimeout(()=>{
  bossIntroTimer=null;hideBossIntro();
  if(G!==run||!G||G.boss!==boss||G.over)return;
  if(G.state!=="bossIntro")return;
  G.state="playing";
  if(typeof syncPlacingCursor==="function")syncPlacingCursor();
  if(typeof updateRewardBtn==="function")updateRewardBtn();
  if(typeof updateHud==="function")updateHud();
  if(typeof maybeAutoOpenChest==="function")maybeAutoOpenChest();
 },5000);
 setIntroImageAndShow(img,assetURL(imgSrc),()=>{
  /* Chống đơ màn 3-1: nếu ảnh Boss tải chậm quá 5s sau khi bossIntroTimer đã đóng thì TUYỆT ĐỐI không bật lại overlay! */
  if(G!==run||!G||G.boss!==boss||G.over||G.state!=="bossIntro"||!bossIntroTimer)return;
  overlay.classList.remove("hidden","show");
  void overlay.offsetWidth; /* chạy lại hoạt ảnh từ đầu */
  overlay.classList.add("show");
 });
 logEvent("boss_intro",{detail:"giới thiệu "+def.name+
  " màn "+G.stage+": dừng game 5 giây, Boss hiện toàn thân bên phải"});
 return true;
}
/* GIỚI THIỆU THÁP/TƯỚNG LV10 (v0.2.42, Ngài chốt): lần đầu
   một Tháp hoặc Tướng đạt Lv10 trong trận thì dừng game
   3,5 giây, đơn vị chạy ra từ bên trái hiện toàn thân kèm
   tên Tiến hoá và tính năng Lv10, như giới thiệu Boss.
   Nhiều đơn vị cùng lên Lv10 (thẻ cộng cấp toàn đội, rương
   cộng nhiều cấp) thì xếp hàng, giới thiệu lần lượt từng
   đơn vị rồi mới chạy tiếp. Mỗi đơn vị chỉ giới thiệu một
   lần mỗi trận: tháp Lv10 vỡ rồi khôi phục không giới thiệu
   lại. Hàng chờ chỉ phát khi đóng màn chọn thẻ / bỏ tạm
   dừng, không chồng lên màn chọn thẻ hay giới thiệu Boss. */
const UNIT_INTRO_MS=3500;
let unitIntroTimer=null,unitIntroDone=null,unitIntroGen=0;
function queueUnitIntro(kind,def){
 if(!G||G.over||!def)return false;
 if(!G.unitIntroQueue)G.unitIntroQueue=[];
 if(!G.unitIntroShown)G.unitIntroShown={};
 const key=kind+":"+def.id;
 if(G.unitIntroShown[key])return false;
 G.unitIntroShown[key]=true;
 G.unitIntroQueue.push({kind:kind,id:def.id,
  baseName:def.name,
  name:def.evo?def.evo.name:def.name,
  desc:def.evo?def.evo.desc:(def.desc||""),
  img:kind==="tower"
   ?"assets/towers/tower-"+def.id+"-lv10.webp"
   :"assets/chars/evo/"+def.id+"-lv10.webp"});
 return true;
}
function hideUnitIntro(){
 const o=$("unitIntro");
 if(o){o.classList.add("hidden");o.classList.remove("show")}
}
function cancelUnitIntro(){
 unitIntroGen++;
 if(unitIntroTimer){clearTimeout(unitIntroTimer);unitIntroTimer=null}
 unitIntroDone=null;hideUnitIntro();
 if(G)G.unitIntroQueue=[];
}
function startUnitIntroQueue(onDone){
 if(!G||G.over||G.pausedFlag)return false;
 if(!G.unitIntroQueue||!G.unitIntroQueue.length)return false;
 const overlay=$("unitIntro");
 if(!overlay)return false;
 if(unitIntroTimer)return true; /* đang giới thiệu, hàng chờ tự nối tiếp */
 unitIntroDone=typeof onDone==="function"?onDone:null;
 const run=G;
 const next=()=>{
  unitIntroGen++;
  const myGen=unitIntroGen;
  if(G!==run||!G||G.over){unitIntroDone=null;hideUnitIntro();return}
  const item=G.unitIntroQueue.shift();
  if(!item){
   hideUnitIntro();
   const done=unitIntroDone;unitIntroDone=null;
   if(done)done();
   return;
  }
  G.state="unitIntro";
  const img=$("unitIntroImg");
  const stageEl=$("unitIntroStage"),nameEl=$("unitIntroName"),
   lineEl=$("unitIntroLine");
  if(stageEl)stageEl.textContent=tr(item.kind==="tower"
   ?"UNIT_INTRO_TOWER":"UNIT_INTRO_HERO");
  if(nameEl)nameEl.textContent=item.name;
  if(lineEl)lineEl.textContent=item.baseName+" · "+item.desc;
  if(typeof syncPlacingCursor==="function")syncPlacingCursor();
  if(typeof updateRewardBtn==="function")updateRewardBtn();
  /* Cho phép bấm/chạm để đóng ngay, không bao giờ kẹt toàn màn hình */
  overlay.onclick=()=>{
   if(myGen!==unitIntroGen)return;
   if(unitIntroTimer){clearTimeout(unitIntroTimer);unitIntroTimer=null;}
   next();
  };
  setIntroImageAndShow(img,assetURL(item.img),()=>{
   /* Chặn callback tải ảnh muộn hiện lại overlay sau khi timer đã tắt */
   if(myGen!==unitIntroGen||G!==run||!G||G.over||G.state!=="unitIntro")return;
   overlay.classList.remove("hidden","show");
   void overlay.offsetWidth; /* chạy lại hoạt ảnh từ đầu */
   overlay.classList.add("show");
  });
  sfx("level");
  logEvent("unit_intro",{detail:"giới thiệu "+item.baseName+
   " Tiến hoá Lv10 thành "+item.name+
   ": dừng game 3,5 giây, hiện toàn thân bên trái"});
  unitIntroTimer=setTimeout(()=>{
   unitIntroTimer=null;next();
  },UNIT_INTRO_MS);
 };
 next();
 return true;
}
function bossDefForStage(){
 const sid=G&&G.worldStageId?G.worldStageId:null;
 if(sid){
  const exact=BOSSES.find(b=>b.stageId===sid);
  if(exact)return exact;
 }
 return BOSSES[(Math.max(1,(G&&G.stage)||1)-1)%BOSSES.length];
}
function spawnBoss(){
 const def=bossDefForStage();
 /* Sức bền Boss CỐ ĐỊNH theo màn/độ khó (Ngài chốt vĩnh
    viễn 24/12/2026): pool gốc trong BOSSES, chỉ nhân hệ số
    màn và bậc độ khó. Tuyệt đối không cân theo sức mạnh hay
    DPS người chơi, nâng cấp mạnh thì giết Boss nhanh hơn.
    Tổng sức bền chia hai lớp: GIÁP 40% ngoài + MÁU 60%
    trong; phá hết giáp mới vào máu. */
 const bossCfg=worldStageConfig();
 const bHpMul=bossCfg&&bossCfg.bossHpMul?bossCfg.bossHpMul:1;
 const bDmgMul=bossCfg&&bossCfg.bossDmgMul?bossCfg.bossDmgMul:1;
 const totalPool=Math.ceil(def.pool*
  Math.pow(1.5,G.stage-1)*tierHpMul(G.tier)*
  (bossCfg?bossCfg.globalMul:1)*bHpMul);
 const maxArmor=Math.ceil(totalPool*0.40);
 const hp=totalPool-maxArmor;
 const side=irand(0,3);let x=CX,y=-70;
 if(side===1){y=H+70}else if(side===2){x=-70;y=CY}else if(side===3){x=W+70;y=CY}
 const diff=stageDiffMul();
 const baseDmg=Math.ceil(def.dmg*Math.pow(1.25,G.stage-1)*
  Math.pow(1.3,G.tier-1)*diff*(G.stage===1?1.3:1)*
  (bossCfg?bossCfg.globalMul:1)*bDmgMul);
 const initScale=bossPhaseScale(1,def);
 const boss={def,x,y,prevX:x,prevY:y,hp,maxHp:hp,armor:maxArmor,maxArmor,elite:false,
  speed:def.speed*diff,dmg:baseDmg,baseDmg,atkRate:def.atkRate||0.85,
  trapBaseDmg:Math.ceil(16*Math.pow(1.25,G.stage-1)*diff*
   (G.stage===1?1.3:1)*(bossCfg?bossCfg.globalMul:1)*bDmgMul),
  xp:def.xp*1.4*Math.pow(1.3,G.stage-1),gold:def.gold*1.6,
  armorPercent:0,flash:0,slowT:0,slowF:1,freezeT:0,stunT:0,burnT:0,burnDps:0,frostT:0,frostDps:0,
  poisonT:0,poisonDps:0,atkT:0,shootT:1.2,dead:false,wob:0,emoteT:6,boss:true,
  phase:1,phaseScale:initScale,phaseScaleFrom:initScale,phaseScaleTarget:initScale,
  phaseGrowT:0,phaseGrowDur:0.75,summonT:3.5,hazardT:7,barrageT:8,
  repositionT:4.2,dashT:0,dashDur:0,dashFromA:0,dashDelta:0,dashR:0,dashFxT:0,
  bossFightT:0,enrageStack:0,enrageDmgMul:1,enrageSpdMul:1,
  /* kỹ năng Boss (0.1.38): khóa tháp 10 giây, dậm AOE, đòn
     thường xen kẽ sát thương cơ bản / % máu tối đa của tháp */
  atkFlip:false,shootFlip:false,lockT:9,stompT:6.5,
  stompWindup:0,stompR:0,towerBypass:false,towerBypassRate:0};
 G.monsters.push(boss);G.boss=boss;G.bossStartTime=G.time;
 if(typeof markBookOpened==="function")markBookOpened("bosses",def.id,1);
 /* quái thường vẫn ra liên tục trong pha boss: đợt đầu sau
    1,2 giây, đếm riêng để báo cáo trận đấu */
 G.bossSpawnTimer=1.2;G.bossTrickle=0;
 $("bosswrap").classList.remove("hidden");
 $("bossname").textContent="Pha 1";
 logEvent("boss_spawn",{detail:def.name+" màn "+G.stage+" lúc "+
  fmtT(G.time)+": giáp "+fmtN(maxArmor)+" (40%) + máu "+fmtN(hp)+
  " (60%), tổng "+fmtN(totalPool)+", sát thương gốc "+baseDmg+
  "; quái vẫn ra liên tục, chỉ số tăng chậm (wave hiệu dụng 7,5, +1/40 giây)"+
  (G.stage===1?"; sát thương vào tháp phụ x2,2 (đập 9/11/13/15% máu tháp, đạn 7/9/11/13%, dậm 15/17/19/22%)":"")});
 fxPool("bossRoar",x,y-40,{scale:2,layer:3});
 fx("shadow/void-rift",clamp(x,60,W-60),clamp(y,60,H-60),{scale:1.6,layer:1});
 sfx("roar");G.shake=Math.max(G.shake,save.settings.shake?8:0);
 /* Boss xuất hiện trong trận đang chạy: dừng game giới thiệu
    5 giây toàn thân rồi tự chạy tiếp (v0.2.42) */
 if(typeof screen!=="undefined"&&screen==="game"){
  if(G.state==="playing"&&!G.chestOpening&&!G.openChest)startBossIntro(def);
  else G.bossIntroPendingDef=def;
 }
}
function onBossKilled(m){
 G.bossKills++;G.bossKillTime=G.time;
 if(typeof addPlayerStat==="function")addPlayerStat("bossKills",1);
 fx("explosions/shrapnel-blast",m.x,m.y-30,{scale:2.4,layer:3});
 fx("explosions/big-explosion",m.x,m.y-30,{scale:2.2,layer:3});
 fxPool("ui",m.x,m.y-60,{scale:1.6,layer:3});
 G.shake=Math.max(G.shake,save.settings.shake?12:0);
 sfx("boom");setTimeout(()=>sfx("level"),350);
 $("bosswrap").classList.add("hidden");
 /* gắn timer với đúng trận boss vừa chết (0.1.94): thoát ra
    menu rồi vào trận mới trong 1,6 giây không bị kết thúc oan */
 const bossRun=G;
 setTimeout(()=>{if(G===bossRun&&!G.over)gameOver(true)},1600);
}
function banner(txt,ms){
 if(typeof setWaveBannerText==="function"){setWaveBannerText(txt)}
 else{const b=$("wavebanner");if(b){b.textContent=txt;b.style.opacity=1}}
 clearTimeout(banner._t);
 banner._t=setTimeout(()=>{const b=$("wavebanner");if(b)b.style.opacity=0},ms||2100);
}
