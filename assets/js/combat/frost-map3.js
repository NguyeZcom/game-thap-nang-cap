/* ============================================================
   frost-map3.js: Map 3 — Đỉnh Tuyết Vĩnh Cửu (3-1, 3-2, 3-3)
   - Ngược hệ Map 2: Băng & Sét +20% sát thương & tốc đánh; Lửa & Rồng -20% sát thương
   - Golem, Tháp Ánh Sáng, Tháp Hồi Phục miễn nhiễm
   - Bão Tuyết định kỳ đóng băng tạm 1 Tháp phụ (8s) -> rê/gõ chuột vào trụ để phá băng cứu trụ!
   - Bộ kỹ năng 5 Phase cho 3 Boss: Yeti Băng Chúa (3-1), Phù Thủy Băng Giá (3-2), Băng Long Cổ Đại (3-3)
   ============================================================ */
"use strict";

function isFrostRun(){return !!(G&&G.isFrost)}
function isFrostBlizzard(){return !!(G&&G.isFrost&&(G.blizzardDur>0||G.blizzardPermanent))}

const FROST_BUFF_TOWERS=new Set(["frost","tesla"]);
const FROST_BUFF_HEROES=new Set(["cryomancer"]);
const FROST_WEAK_TOWERS=new Set(["flame"]);
const FROST_WEAK_HEROES=new Set(["pyromancer","dragon"]);
const FROST_EXEMPT_TOWERS=new Set(["light","heal"]);
const FROST_EXEMPT_HEROES=new Set(["golem"]);

function frostTowerDmgMul(def){
 if(!isFrostRun()||!def)return 1;
 if(FROST_BUFF_TOWERS.has(def.id))return 1.20;
 if(FROST_WEAK_TOWERS.has(def.id))return 0.80;
 return 1;
}
function frostTowerRateMul(def){
 if(!isFrostRun()||!def)return 1;
 if(FROST_BUFF_TOWERS.has(def.id))return 1.20;
 if(FROST_WEAK_TOWERS.has(def.id))return 0.85;
 return 1;
}
function frostHeroDmgMul(def){
 if(!isFrostRun()||!def)return 1;
 if(FROST_BUFF_HEROES.has(def.id))return 1.20;
 if(FROST_WEAK_HEROES.has(def.id))return 0.80;
 return 1;
}
function frostHeroRateMul(def){
 if(!isFrostRun()||!def)return 1;
 if(FROST_BUFF_HEROES.has(def.id))return 1.20;
 if(FROST_WEAK_HEROES.has(def.id))return 0.85;
 return 1;
}

function freezeRandomTower(dur){
 if(!G||!G.towers)return false;
 const alive=Object.values(G.towers).filter(t=>t&&t.hp>0&&!(t.frozenT>0)&&!(t.invulnT>0));
 if(!alive.length)return false;
 const pickT=alive[irand(0,alive.length-1)];
 pickT.frozenT=dur||8;
 pickT.frozenHits=4;
 pickT.frozenHitCd=0;
 fx("ice/freeze-encase",pickT.x,pickT.y-20,{scale:1.5,layer:3,life:1.2});
 addText(pickT.x,pickT.y-68,"TRỤ ĐÓNG BĂNG! Rê chuột phá băng!","#99e9ff",17);
 sfx("freeze");
 return true;
}

function updateFrostEnvironment(dt){
 if(!isFrostRun())return;
 // Bão Tuyết chu kỳ mỗi 42s kéo dài 12s + đóng băng 1 trụ
 if(G.blizzardDur>0){
  G.blizzardDur=Math.max(0,G.blizzardDur-dt);
 }else if(!G.blizzardPermanent){
  G.blizzardTimer=(G.blizzardTimer==null?32:G.blizzardTimer)-dt;
  if(G.blizzardTimer<=0){
   G.blizzardDur=12;
   G.blizzardTimer=42;
   addText(CX,CY-140,"BÃO TUYẾT ĐỔ BỘ!","#99e9ff",22);
   freezeRandomTower(8);
  }
 }
 // Cập nhật trụ bị đóng băng + cho phép người chơi rê chuột phá băng ngay lập tức
 Object.values(G.towers||{}).forEach(t=>{
  if(!t||t.hp<=0||!(t.frozenT>0))return;
  t.frozenT=Math.max(0,t.frozenT-dt);
  t.frozenHitCd=Math.max(0,(t.frozenHitCd||0)-dt);
  if(mouse&&mouse.inside&&Math.hypot(mouse.x-t.x,mouse.y-t.y)<=68+(G.mouseRadius||70)*0.45&&t.frozenHitCd<=0){
   t.frozenHitCd=0.22;
   t.frozenHits=(t.frozenHits||4)-1;
   fx("impacts/hit-spark",t.x+rand(-14,14),t.y-24+rand(-12,12),{scale:0.8,layer:3});
   if(t.frozenHits<=0){
    t.frozenT=0;
    fx("ice/ice-shatter",t.x,t.y-20,{scale:1.4,layer:3});
    addText(t.x,t.y-64,"Đã phá băng cứu trụ!","#7bf19a",16);
    sfx("click");
   }else{
    addText(t.x,t.y-56,"Phá băng ("+(4-t.frozenHits)+"/4)","#aeeeff",13);
   }
  }
 });
}

/* Kỹ năng 5 Phase cho 3 Boss Map 3 */
function updateFrostBossSkills(m,dt,tx,ty,targetKind,target){
 if(!m||!m.boss||!m.def||!m.def.special)return;
 const sp=m.def.special;
 if(sp!=="frost_yeti"&&sp!=="frost_witch"&&sp!=="frost_dragon")return;
 const phase=m.phase||1;
 m.frostSkillCd=(m.frostSkillCd==null?5.5:m.frostSkillCd)-dt;
 if(sp==="frost_dragon"&&phase>=5&&!G.blizzardPermanent){
  G.blizzardPermanent=true;
  addText(CX,CY-150,"BĂNG LONG GỌI BÃO TUYẾT VĨNH VIỄN!","#99e9ff",22);
 }
 if(m.frostSkillCd>0)return;
 m.frostSkillCd=phase>=5?4.6:6.4;

 if(sp==="frost_yeti"){
  if(phase>=2&&Math.random()<0.45){
   addText(m.x,m.y-72,"Triệu Hồi Đàn Sói Tuyết!","#99e9ff",17);
   for(let i=0;i<7;i++)if(aliveMonsters()<MONSTER_ALIVE_CAP)spawnMonster("f_snowwolf",m.x+rand(-100,100),m.y+rand(-75,75));
  }else{
   fx("ice/blizzard",m.x,m.y,{scale:1.6,layer:2});
   const aoe=bossAoeTargets(tx,ty,130,0);
   aoe.minions.forEach(mn=>damageMinion(mn,percentOfInt(m.dmg,95),{dmgType:"magic"}));
   if(phase>=4)freezeRandomTower(6);
  }
 }else if(sp==="frost_witch"){
  if(phase>=2&&Math.random()<0.52){
   freezeRandomTower(7);
  }else{
   const n=phase>=5?5:3;
   for(let i=0;i<n;i++){
    const off=(i-(n-1)/2)*58;
    G.eProjectiles.push({x:m.x,y:m.y-46,tx:tx+off,ty:ty-16,speed:295,bossAoeR:80,impactX:tx+off,impactY:ty,
     dmg:percentOfInt(m.dmg,80),towerDmg:percentOfInt(m.dmg,95),pctMaxHp:0,dead:false,
     targetKind:targetKind||"castle",targetRef:target,attacker:m,
     fxInst:fx("projectiles/water-bolt-flight",m.x,m.y-46,{scale:1.0,layer:2,loop:true,life:3})});
   }
  }
 }else if(sp==="frost_dragon"){
  if(phase>=3&&Math.random()<0.48){
   freezeRandomTower(7);
   for(let i=0;i<5;i++)if(aliveMonsters()<MONSTER_ALIVE_CAP)spawnMonster("f_icedrake",m.x+rand(-110,110),m.y+rand(-80,80));
  }else{
   for(let i=0;i<5;i++){
    const ox=tx+rand(-120,120),oy=ty+rand(-85,85);
    G.eProjectiles.push({x:m.x,y:m.y-54,tx:ox,ty:oy,speed:280,bossAoeR:92,impactX:ox,impactY:oy,
     dmg:percentOfInt(m.dmg,90),towerDmg:percentOfInt(m.dmg,105),pctMaxHp:0,dead:false,
     targetKind:"castle",targetRef:null,attacker:m,
     fxInst:fx("ice/ice-shatter",m.x,m.y-54,{scale:1.05,layer:2,loop:true,life:3})});
   }
  }
 }
}

function drawFrostOverlays(c,tsec){
 if(!isFrostRun())return;
 c.save();
 // Khối băng phủ lên trụ đang bị đóng băng
 Object.values(G.towers||{}).forEach(t=>{
  if(!t||t.hp<=0||!(t.frozenT>0))return;
  c.fillStyle="rgba(120,220,255,0.44)";
  c.strokeStyle="#e0f7ff";c.lineWidth=3;
  c.beginPath();c.roundRect(t.x-34,t.y-76,68,84,12);c.fill();c.stroke();
  c.font='800 12px "UVNChimBienNguyeZ0171",sans-serif';
  c.fillStyle="#ffffff";c.textAlign="center";
  c.fillText("❄ PHÁ BĂNG",t.x,t.y-82);
 });
 // Tuyết rơi nhẹ (tăng mạnh khi Bão Tuyết)
 const storm=isFrostBlizzard();
 const cnt=storm?48:20;
 c.fillStyle=storm?"rgba(225,248,255,0.75)":"rgba(235,248,255,0.45)";
 c.beginPath();
 for(let i=0;i<cnt;i++){
  const sx=((i*173+tsec*(storm?220:48))%W+W)%W;
  const sy=((i*127+tsec*(storm?310:75))%H+H)%H;
  c.moveTo(sx,sy);c.arc(sx,sy,storm?3:2,0,Math.PI*2);
 }
 c.fill();
 if(storm){
  c.fillStyle="rgba(140,210,255,0.12)";
  c.fillRect(0,0,W,H);
  c.font='700 13px "UVNChimBienNguyeZ0171",sans-serif';
  const lbl="❄ BÃO TUYẾT · Rê chuột phá băng cứu trụ!";
  const tw=c.measureText(lbl).width+20;
  c.fillStyle="rgba(14,44,74,0.84)";c.fillRect(CX-tw/2,58,tw,24);
  c.fillStyle="#b8f2ff";c.textAlign="center";c.textBaseline="middle";
  c.fillText(lbl,CX,70);
 }
 c.restore();
}
