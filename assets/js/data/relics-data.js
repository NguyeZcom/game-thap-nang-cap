/* ============================================================
   data/relics-data.js: Hệ thống Cổ Vật ngoài map (v0.2.82)
   Thiết kế tách rời dữ liệu + logic + UI để dễ mở rộng thêm Cổ Vật sau này.
   ============================================================ */
"use strict";

const RELIC_RARITY_META={
 common:{label:"Thường",color:"#e6edf3",bg:"rgba(148,163,184,.18)",border:"#b8c4d0"},
 rare:{label:"Hiếm",color:"#7dffb0",bg:"rgba(34,197,94,.20)",border:"#4ade80"},
 epic:{label:"Sử Thi",color:"#d79bff",bg:"rgba(128,62,188,.24)",border:"#c070ff"},
 legend:{label:"Huyền Thoại",color:"#ffd966",bg:"rgba(186,134,26,.24)",border:"#f5b921"}
};

const RELICS=[
 {
  id:"relic_shared_fate",
  name:"Đồng Cam Cộng Khổ",
  icon:"🔗",
  rarity:"common",
  maxLevel:1,
  starter:true,
  costs:[{coins:0,gems:0,shards:0}],
  desc:"Sau 60 giây đầu trận (khi có ít nhất 2 Tháp còn sống), nối dây liên kết ngẫu nhiên 2 Tháp: +10% Máu tối đa & +10% Giáp cho cả hai, dùng chung bể Máu/Giáp và cùng vỡ khi bể máu chạm 0."
 },
 {
  id:"relic_tower_evo",
  name:"Cổ Vật Tiến Hoá Tháp",
  icon:"🏰",
  rarity:"rare",
  maxLevel:3,
  starter:false,
  migratedFromNode:"n221",
  costs:[
   {coins:250000,gems:18000,shards:15},
   {coins:950000,gems:65000,shards:35},
   {coins:3500000,gems:240000,shards:75}
  ],
  desc:"Giảm 1 cấp tiến hoá cho Tháp (Lv10 → Lv9) theo từng phẩm chất: Bậc 1 Tháp Thường · Bậc 2 Tháp Hiếm · Bậc 3 Tháp Sử Thi."
 },
 {
  id:"relic_hero_evo",
  name:"Cổ Vật Tiến Hoá Tướng",
  icon:"⚔️",
  rarity:"rare",
  maxLevel:3,
  starter:false,
  migratedFromNode:"n312",
  costs:[
   {coins:250000,gems:18000,shards:15},
   {coins:950000,gems:65000,shards:35},
   {coins:3500000,gems:240000,shards:75}
  ],
  desc:"Giảm 1 cấp tiến hoá cho Tướng (Lv10 → Lv9) theo từng phẩm chất: Bậc 1 Tướng Thường · Bậc 2 Tướng Hiếm · Bậc 3 Tướng Sử Thi."
 }
];

function relicDef(id){return RELICS.find(r=>r.id===id)||null}

/* Chuyển đổi save cũ (nút 221/312 trên Cây Kỹ Năng) sang Cổ Vật tương ứng, không mất cấp/tài nguyên */
function migrateRelicsFromSkillTree(targetSave){
 const sv=targetSave||(typeof save!=="undefined"?save:null);
 if(!sv)return false;
 let changed=false;
 if(!sv.relics||typeof sv.relics!=="object"){sv.relics={};changed=true}
 /* Cổ vật khởi đầu Đồng Cam Cộng Khổ mặc định sở hữu Bậc 1 */
 if((sv.relics.relic_shared_fate||0)<1){
  sv.relics.relic_shared_fate=1;
  changed=true;
 }
 if(sv.skilltree&&typeof sv.skilltree==="object"){
  const old221=Math.floor(Number(sv.skilltree.n221||0));
  if(old221>0){
   sv.relics.relic_tower_evo=Math.max(sv.relics.relic_tower_evo||0,Math.min(3,old221));
   delete sv.skilltree.n221;
   changed=true;
  }
  const old312=Math.floor(Number(sv.skilltree.n312||0));
  if(old312>0){
   sv.relics.relic_hero_evo=Math.max(sv.relics.relic_hero_evo||0,Math.min(3,old312));
   delete sv.skilltree.n312;
   changed=true;
  }
 }
 if(changed&&!targetSave&&typeof persist==="function")persist();
 return changed;
}

function relicsUnlocked(){
 return typeof worldMap2Completed==="function"&&worldMap2Completed();
}

function syncRelicsButton(){
 const btn=typeof $==="function"?$("btnUpRelics"):null;
 if(btn)btn.classList.toggle("hidden",!relicsUnlocked());
}

function relicLevel(id){
 if(!relicsUnlocked())return 0;
 if(typeof save==="undefined"||!save)return 0;
 if(!save.relics)migrateRelicsFromSkillTree(save);
 const def=relicDef(id);
 if(!def)return 0;
 const lv=Math.floor(Number((save.relics&&save.relics[id])||0));
 return clamp(lv,0,def.maxLevel);
}

function relicNextCost(def){
 if(!def)return null;
 const lv=relicLevel(def.id);
 if(lv>=def.maxLevel)return null;
 return def.costs[lv]||null;
}

function relicCanAfford(def){
 const c=relicNextCost(def);
 if(!c)return false;
 return (save.coins||0)>=(c.coins||0)&&
  (save.gems||0)>=(c.gems||0)&&
  (save.shards||0)>=(c.shards||0);
}

function upgradeRelic(id){
 if(!relicsUnlocked())return false;
 const def=relicDef(id);
 if(!def||!relicCanAfford(def))return false;
 const c=relicNextCost(def);
 save.coins=(save.coins||0)-(c.coins||0);
 save.gems=(save.gems||0)-(c.gems||0);
 save.shards=(save.shards||0)-(c.shards||0);
 if(!save.relics)save.relics={};
 save.relics[id]=relicLevel(id)+1;
 if(typeof treeBonusCache!=="undefined")treeBonusCache=null;
 persist();
 if(typeof audioInit==="function")audioInit();
 if(typeof sfx==="function")sfx("coin");
 if(typeof currencyPills==="function")currencyPills();
 renderRelicsModal();
 return true;
}

/* ==================== LOGIC CHIẾN ĐẤU: ĐỒNG CAM CỘNG KHỔ ==================== */
function getSharedFateTowers(){
 if(!G||!G.sharedFatePair||!G.towers)return null;
 const t1=G.towers[G.sharedFatePair[0]];
 const t2=G.towers[G.sharedFatePair[1]];
 if(!t1||!t2||((t1.hp||0)+(t2.hp||0))<=0){
  G.sharedFatePair=null;
  return null;
 }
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
 const poolHp=(a.hp||0)+(b.hp||0);
 const [aHp,bHp]=splitSharedValue(poolHp,a.maxHp||1,b.maxHp||1);
 a.hp=aHp;b.hp=bHp;
 const poolMaxAr=(a.maxArmor||0)+(b.maxArmor||0);
 if(poolMaxAr>0){
  const [aAr,bAr]=splitSharedValue((a.armor||0)+(b.armor||0),a.maxArmor||0,b.maxArmor||0);
  a.armor=aAr;b.armor=bAr;
 }
}

function updateRelics(dt){
 if(!G||G.over||G.state!=="playing")return;
 /* Cổ vật Đồng Cam Cộng Khổ: kích hoạt sau 60s khi có >= 2 Tháp còn sống */
 if(relicLevel("relic_shared_fate")>=1&&!G.sharedFateActivated&&G.time>=60){
  const alive=Object.values(G.towers||{}).filter(t=>t&&t.hp>0);
  if(alive.length>=2){
   G.sharedFateActivated=true;
   /* chọn ngẫu nhiên 2 tháp */
   const pool=alive.slice();
   const i1=irand(0,pool.length-1);
   const t1=pool.splice(i1,1)[0];
   const i2=irand(0,pool.length-1);
   const t2=pool[i2];
   [t1,t2].forEach(t=>{
    const addHp=Math.max(1,Math.ceil((t.maxHp||100)*0.10));
    t.maxHp=(t.maxHp||100)+addHp;
    t.hp=Math.min(t.maxHp,(t.hp||0)+addHp);
    if((t.maxArmor||0)>0){
     const addAr=Math.max(1,Math.ceil(t.maxArmor*0.10));
     t.maxArmor+=addAr;
     t.armor=Math.min(t.maxArmor,(t.armor||0)+addAr);
    }
    t.sharedFate=true;
    fx("holy/healing-circle",t.x,t.y-24,{scale:1.1,layer:3});
   });
   G.sharedFatePair=[t1.def.id,t2.def.id];
   syncSharedFatePool([t1,t2]);
   const mx=(t1.x+t2.x)/2,my=(t1.y+t2.y)/2-40;
   addText(mx,my,"🔗 ĐỒNG CAM CỘNG KHỔ (+10% Máu/Giáp)","#7dffde",16);
   sfx("level");
   logEvent("relic_shared_fate",{detail:"Liên kết "+t1.def.name+" & "+t2.def.name+" (+10% Máu & Giáp, dùng chung bể máu)"});
  }
 }
 const pair=getSharedFateTowers();
 if(pair)syncSharedFatePool(pair);
}

/* Trả về true nếu sát thương đã được xử lý qua bể chung Đồng Cam Cộng Khổ */
function handleSharedFateDamage(t,amount,opts){
 const pair=getSharedFateTowers();
 if(!pair)return false;
 if(t!==pair[0]&&t!==pair[1])return false;
 const other=t===pair[0]?pair[1]:pair[0];
 /* Bể chung tổng giáp & tổng máu của cả 2 tháp */
 const pool={
  hp:(t.hp||0)+(other.hp||0),
  maxHp:(t.maxHp||1)+(other.maxHp||1),
  armor:(t.armor||0)+(other.armor||0),
  maxArmor:(t.maxArmor||0)+(other.maxArmor||0)
 };
 const hpBefore=pool.hp;
 applyLayerDamage(pool,amount,(opts&&opts.dmgType)||"physical",false);
 const lostHp=Math.max(0,hpBefore-pool.hp);
 if(G.targetStats){G.targetStats.towerHits++;G.targetStats.towerDamage+=lostHp}
 if(G.damageTaken)G.damageTaken.subTower+=lostHp;
 t.lastHitT=G.time;other.lastHitT=G.time;
 t.hitT=0.28;other.hitT=0.22;
 if(Math.random()<0.35)fxPool("hit",t.x,t.y-34,{scale:0.75,layer:2});
 if(pool.hp>0){
  const [tHp,oHp]=splitSharedValue(pool.hp,t.maxHp||1,other.maxHp||1);
  t.hp=tHp;other.hp=oHp;
  if(pool.maxArmor>0){
   const [tAr,oAr]=splitSharedValue(pool.armor,t.maxArmor||0,other.maxArmor||0);
   t.armor=tAr;other.armor=oAr;
  }
  return true;
 }
 /* Bể chung chạm 0 -> CẢ HAI THÁP VỠ CÙNG LÚC! */
 G.sharedFatePair=null;
 t.hp=0;other.hp=0;t.armor=0;other.armor=0;
 t.sharedFate=false;other.sharedFate=false;
 [t,other].forEach(tw=>{
  if(typeof destroySubTowerOnZeroHp==="function")destroySubTowerOnZeroHp(tw);
 });
 addText((t.x+other.x)/2,(t.y+other.y)/2-48,"💔 ĐỨT LIÊN KẾT · 2 THÁP CÙNG VỠ!","#ff7a7a",16);
 return true;
}

function drawRelicEffects(c,tsec){
 const pair=getSharedFateTowers();
 if(!pair)return;
 const [a,b]=pair;
 const ax=a.x,ay=a.y-34,bx=b.x,by=b.y-34;
 c.save();
 /* Dây liên kết năng lượng vàng-ngọc giữa 2 tháp */
 c.strokeStyle="rgba(105,245,215,0.34)";c.lineWidth=11;c.lineCap="round";
 c.beginPath();c.moveTo(ax,ay);c.lineTo(bx,by);c.stroke();
 c.strokeStyle="rgba(255,224,115,0.92)";c.lineWidth=3.2;c.setLineDash([12,7]);
 c.lineDashOffset=-tsec*42;
 c.beginPath();c.moveTo(ax,ay);c.lineTo(bx,by);c.stroke();
 c.setLineDash([]);
 /* Nút tâm liên kết */
 const mx=(ax+bx)/2,my=(ay+by)/2;
 const pulse=1+Math.sin(tsec*4)*0.12;
 c.fillStyle="rgba(14,32,38,0.88)";c.strokeStyle="#7dffde";c.lineWidth=2;
 c.beginPath();c.arc(mx,my,13*pulse,0,Math.PI*2);c.fill();c.stroke();
 c.font="700 13px sans-serif";c.textAlign="center";c.textBaseline="middle";
 c.fillStyle="#ffe580";c.fillText("🔗",mx,my+1);
 c.restore();
}

/* ==================== GIAO DIỆN POPUP CỔ VẬT NGOÀI MAP ==================== */
function renderRelicsModal(){
 const list=$("relicsList");if(!list)return;
 list.innerHTML="";
 RELICS.forEach(def=>{
  const lv=relicLevel(def.id);
  const rm=RELIC_RARITY_META[def.rarity]||RELIC_RARITY_META.common;
  const cost=relicNextCost(def);
  const can=relicCanAfford(def);
  const card=document.createElement("div");
  card.style.cssText="display:flex;flex-direction:column;gap:8px;padding:12px 14px;border-radius:12px;background:"+rm.bg+";border:2px solid "+rm.border;
  const head=document.createElement("div");
  head.style.cssText="display:flex;align-items:center;justify-content:space-between;gap:8px";
  const title=document.createElement("div");
  title.style.cssText="font-weight:800;font-size:16px;color:"+rm.color;
  title.textContent=def.icon+" "+def.name;
  const badge=document.createElement("span");
  badge.style.cssText="padding:2px 8px;border-radius:999px;font-size:12px;font-weight:800;background:rgba(0,0,0,.38);border:1px solid "+rm.border+";color:#fff";
  badge.textContent=rm.label+" · Bậc "+lv+"/"+def.maxLevel;
  head.appendChild(title);head.appendChild(badge);
  const desc=document.createElement("div");
  desc.style.cssText="font-size:13.5px;line-height:1.45;color:#eef4fa";
  desc.textContent=def.desc;
  card.appendChild(head);card.appendChild(desc);

  const foot=document.createElement("div");
  foot.style.cssText="display:flex;align-items:center;justify-content:space-between;gap:10px;margin-top:2px";
  const statusEl=document.createElement("div");
  statusEl.style.cssText="font-size:13px;font-weight:700;color:#ffe28a";
  if(lv>=def.maxLevel){
   statusEl.textContent=def.starter?"✔ Đang kích hoạt mặc định":"✔ Đã đạt bậc tối đa";
   foot.appendChild(statusEl);
  }else if(cost){
   const parts=[];
   if(cost.coins)parts.push(fmtN(cost.coins)+" Vàng");
   if(cost.gems)parts.push(fmtN(cost.gems)+" Linh Thạch");
   if(cost.shards)parts.push(fmtN(cost.shards)+" Đá Đỏ");
   statusEl.textContent="Chi phí: "+parts.join(" · ");
   const btn=document.createElement("button");
   btn.type="button";
   btn.className="mbtn"+(can?" primary":"");
   btn.style.cssText="padding:6px 14px;font-size:13.5px;min-height:36px;width:auto";
   btn.disabled=!can;
   btn.textContent=lv===0?"Mở khoá Bậc 1":"Tiến hoá Bậc "+(lv+1);
   btn.onclick=()=>upgradeRelic(def.id);
   foot.appendChild(statusEl);foot.appendChild(btn);
  }
  card.appendChild(foot);
  list.appendChild(card);
 });
}

function openRelicsModal(){
 if(!relicsUnlocked())return;
 migrateRelicsFromSkillTree();
 renderRelicsModal();
 show("relicsModal",true);
}

migrateRelicsFromSkillTree();
if(typeof setTimeout==="function")setTimeout(syncRelicsButton,80);
