/* ============================================================
   advanced-systems.js:
   1. Thần Thông (3 ô trang bị, chọn 3 trong 6 chiêu; mở 1/2/3 ô theo Map 1/2/3)
   2. Cộng Hưởng Đội Hình (Synergy 4 hệ: Hỏa Ngục, Băng Sét, Tường Đồng, Thần Quang)
   3. Khế Ước Mèo NguyeZ (Risk-Reward ở Wave 4 & Wave 8)
   ============================================================ */
"use strict";

/* ==================== 1. THẦN THÔNG (3 Ô · 6 CHIÊU) ==================== */
const THAN_THONG_LIST=[
 {id:"tt_thunder",name:"Thiên Kiếp Sét Đánh",cd:45,icon:"⚡",color:"#6cd9ff",
  desc:"Giáng 8 đợt thiên lôi liên hoàn suốt 4 giây, gây sát thương phép rải đều và làm choáng ngắn."},
 {id:"tt_freeze",name:"Đóng Băng Toàn Sân",cd:50,icon:"❄",color:"#99e9ff",
  desc:"Phủ bão tuyết 4,2 giây với 3 đợt sóng băng lan rộng, đóng băng quái thường 2,5 giây và làm chậm Boss 35%."},
 {id:"tt_meteor",name:"Mưa Thiên Thạch",cd:48,icon:"☄",color:"#ff8f47",
  desc:"Gọi 18 thiên thạch lửa lao xuống liên tiếp trong 4,5 giây, nổ diện rộng và thiêu đốt vùng trúng đòn."},
 {id:"tt_aegis",name:"Bất Tử Lâu Đài",cd:60,icon:"🛡",color:"#ffe066",
  desc:"Dựng vòm khiên kim quang 4,5 giây giúp Lâu Đài, Tháp và Tướng bất tử kèm hồi dần 12% máu tối đa."},
 {id:"tt_vortex",name:"Lốc Hố Đen Gom Quái",cd:52,icon:"🌀",color:"#c785ff",
  desc:"Mở vòng xoáy Hố Đen 4 giây đẩy lùi quái khỏi Lâu Đài, làm chậm và nghiền sát thương phép liên tục."},
 {id:"tt_frenzy",name:"Cường Hóa Toàn Đội",cd:55,icon:"🔥",color:"#7bf19a",
  desc:"Phủ chiến ý 8 giây giúp toàn bộ Tháp và Tướng tăng +30% tốc đánh và +20% sát thương."}
];

function thanThongUnlockedSlots(){
 if(typeof DEBUG_MODE!=="undefined"&&DEBUG_MODE)return 3;
 if(typeof worldStageCompleted!=="function")return 0;
 let slots=0;
 if(worldStageCompleted("1-3")||worldStageCompleted("1-1")&&typeof worldMapProgress==="function"&&worldMapProgress().stages&&worldMapProgress().stages["2-1"])slots=1;
 if(worldStageCompleted("1-3"))slots=Math.max(slots,1);
 if(worldStageCompleted("2-3"))slots=Math.max(slots,2);
 if(worldStageCompleted("3-3"))slots=Math.max(slots,3);
 return slots;
}
function thanThongEquipped(){
 const slots=thanThongUnlockedSlots();
 if(slots<=0)return[];
 if(!Array.isArray(save.thanThongEquipped)||!save.thanThongEquipped.length){
  save.thanThongEquipped=["tt_thunder","tt_aegis","tt_meteor"].slice(0,slots);
 }
 const valid=save.thanThongEquipped.filter(id=>THAN_THONG_LIST.some(x=>x.id===id));
 while(valid.length<slots){
  const next=THAN_THONG_LIST.find(x=>!valid.includes(x.id));
  if(!next)break;
  valid.push(next.id);
 }
 return valid.slice(0,slots);
}
function toggleThanThongEquip(id){
 const slots=thanThongUnlockedSlots();
 if(slots<=0)return;
 let eq=thanThongEquipped().slice();
 const idx=eq.indexOf(id);
 if(idx>=0){
  if(eq.length>1)eq.splice(idx,1);
 }else{
  if(eq.length>=slots)eq.shift();
  eq.push(id);
 }
 save.thanThongEquipped=eq;
 persist();
 renderThanThongModal();
}
function renderThanThongModal(){
 const slots=thanThongUnlockedSlots();
 const eq=thanThongEquipped();
 const info=$("ttModalInfo");
 if(info)info.textContent="Đang mở "+slots+"/3 ô Thần Thông (Qua Map 1 mở Ô 1 · Qua Map 2 mở Ô 2 · Qua Map 3 mở Ô 3). Đang trang bị: "+eq.length+"/"+slots+".";
 const grid=$("ttSkillGrid");if(!grid)return;
 grid.innerHTML="";
 THAN_THONG_LIST.forEach(def=>{
  const on=eq.includes(def.id);
  const slotNum=on?eq.indexOf(def.id)+1:0;
  const card=document.createElement("button");
  card.type="button";
  card.className="tt-card"+(on?" on":"");
  card.innerHTML=
   '<div class="tt-top"><span class="tt-ic">'+def.icon+'</span><b>'+escHTML(def.name)+'</b>'+
   (on?'<span class="tt-slot">Ô '+slotNum+'</span>':'<span class="tt-cd">'+def.cd+'s</span>')+'</div>'+
   '<div class="tt-desc">'+escHTML(def.desc)+'</div>';
  card.onclick=()=>{audioInit();sfx("click");toggleThanThongEquip(def.id)};
  grid.appendChild(card);
 });
}
function openThanThongModal(){
 renderThanThongModal();
 show("thanThongModal",true);
}
function syncThanThongButtons(){
 const slots=thanThongUnlockedSlots();
 ["btnUpThanThong","btnWmThanThong"].forEach(id=>{
  const b=$(id);if(b)b.classList.toggle("hidden",slots<=0);
 });
}
function buildThanThongHudBar(){
 const bar=$("ttBar");if(!bar)return;
 const eq=thanThongEquipped();
 bar.innerHTML="";
 bar.classList.toggle("hidden",!eq.length);
 eq.forEach((id,idx)=>{
  const def=THAN_THONG_LIST.find(x=>x.id===id);
  if(!def)return;
  const btn=document.createElement("button");
  btn.type="button";btn.className="tt-btn";btn.dataset.ttId=id;
  btn.title=def.name+" (Phím "+(idx+1)+")";
  btn.innerHTML='<span class="tt-key">'+(idx+1)+'</span><span class="tt-bic">'+def.icon+'</span><span class="tt-bnm">'+escHTML(def.name.split(" ")[0])+'</span><span class="tt-bcd" id="ttCd'+idx+'"></span>';
  btn.onclick=e=>{e.stopPropagation();audioInit();castThanThong(idx)};
  bar.appendChild(btn);
 });
}
function ttCappedDmg(m,rawDmg,normalCapPct){
 if(!m||m.dead)return 0;
 const pool=Math.max(1,(m.maxHp||1)+(m.maxArmor||0));
 const capPct=m.boss?(normalCapPct*0.18):m.giant?(normalCapPct*0.42):m.elite?(normalCapPct*0.62):normalCapPct;
 return Math.max(1,Math.min(Math.ceil(rawDmg),Math.ceil(pool*capPct)));
}
function updateThanThongEffects(dt){
 if(!G||!G.ttActive||!G.ttActive.length)return;
 for(let i=G.ttActive.length-1;i>=0;i--){
  const e=G.ttActive[i];
  e.t+=dt;
  e.tickT-=dt;
  if(e.id==="tt_thunder"){
   if(e.tickT<=0&&e.wavesLeft>0){
    e.tickT=0.48;e.wavesLeft--;e.flash=0.22;
    sfx("zap");
    G.shake=Math.max(G.shake,save.settings.shake?4:0);
    const alive=G.monsters.filter(m=>!m.dead);
    const strikes=Math.min(7,Math.max(3,Math.ceil(alive.length*0.18)));
    const picked=alive.slice().sort(()=>Math.random()-0.5).slice(0,strikes);
    e.bolts=[];
    picked.forEach(m=>{
     e.bolts.push({x:m.x,y:m.y,life:0.32});
     fx("lightning/lightning-strike",m.x,m.y,{scale:m.boss?1.75:1.25,layer:3});
     damageMonster(m,ttCappedDmg(m,e.pow*0.55,0.14),"lightning",{source:e.src,dmgType:"magic",stun:m.boss?0.12:0.30});
    });
    // Sát thương lan nhẹ cho quái còn lại trên sân (không 1 hit)
    for(const m of alive){
     if(m.dead)continue;
     damageMonster(m,ttCappedDmg(m,e.pow*0.18,0.06),"lightning",{source:e.src,dmgType:"magic"});
    }
   }
   if(e.flash>0)e.flash=Math.max(0,e.flash-dt);
   if(e.bolts)e.bolts.forEach(b=>b.life-=dt);
  }else if(e.id==="tt_freeze"){
   if(e.tickT<=0&&e.wavesLeft>0){
    e.tickT=1.15;e.wavesLeft--;
    e.rings.push({r:40,maxR:Math.hypot(W,H)*0.68,alpha:0.9});
    sfx("freeze");
    for(const m of G.monsters.slice()){
     if(m.dead)continue;
     damageMonster(m,ttCappedDmg(m,e.pow*0.26,0.09),"ice",{
      source:e.src,dmgType:"magic",
      freeze:m.boss?0:(e.wavesLeft===2?1:0.35),freezeDur:2.4,
      slow:0.65,slowDur:4.0});
    }
   }
   e.rings.forEach(rg=>{rg.r+=dt*420;rg.alpha=Math.max(0,1-rg.r/rg.maxR)});
   e.rings=e.rings.filter(rg=>rg.alpha>0.02);
  }else if(e.id==="tt_meteor"){
   if(e.tickT<=0&&e.wavesLeft>0){
    e.tickT=0.23;e.wavesLeft--;
    const alive=G.monsters.filter(m=>!m.dead);
    const tgt=alive.length&&Math.random()<0.75?alive[irand(0,alive.length-1)]:null;
    const tx=tgt?clamp(tgt.x+rand(-55,55),70,W-70):rand(80,W-80);
    const ty=tgt?clamp(tgt.y+rand(-45,45),80,H-70):rand(90,H-70);
    e.meteors.push({tx,ty,sx:tx+260,sy:ty-340,p:0,exploded:false});
   }
   for(const mt of e.meteors){
    mt.p+=dt*2.8;
    if(mt.p>=1&&!mt.exploded){
     mt.exploded=true;
     sfx("boom");
     G.shake=Math.max(G.shake,save.settings.shake?4:0);
     fx("fire/meteor-strike",mt.tx,mt.ty,{scale:1.55,layer:3});
     fx("explosions/big-explosion",mt.tx,mt.ty-10,{scale:1.35,layer:3});
     for(const m of G.monsters.slice()){
      if(m.dead)continue;
      if(Math.hypot(m.x-mt.tx,m.y-mt.ty)<=155){
       damageMonster(m,ttCappedDmg(m,e.pow*0.65,0.20),"fire",{source:e.src,dmgType:"magic",burn:1});
      }
     }
    }
   }
   e.meteors=e.meteors.filter(mt=>mt.p<1.35);
  }else if(e.id==="tt_aegis"){
   if(e.tickT<=0){
    e.tickT=0.9;
    if(!G.pactNoCastleRegen)G.hp=Math.min(G.maxHp,G.hp+percentOfInt(G.maxHp,2.5));
    Object.values(G.towers||{}).forEach(t=>{if(t&&t.hp>0)t.hp=Math.min(t.maxHp,t.hp+percentOfInt(t.maxHp,2.5))});
    Object.values(G.minions||{}).forEach(mn=>{if(mn&&mn.alive)mn.hp=Math.min(mn.maxHp,mn.hp+percentOfInt(mn.maxHp,2.5))});
   }
  }else if(e.id==="tt_vortex"){
   if(e.tickT<=0&&e.wavesLeft>0){
    e.tickT=0.5;e.wavesLeft--;
    if(e.wavesLeft%2===0)sfx("boom");
    for(const m of G.monsters.slice()){
     if(m.dead)continue;
     const a=Math.atan2(m.y-CY,m.x-CX);
     if(!m.boss){
      m.x=clamp(m.x+Math.cos(a)*38,40,W-40);
      m.y=clamp(m.y+Math.sin(a)*38,50,H-40);
     }
     damageMonster(m,ttCappedDmg(m,e.pow*0.24,0.08),"void",{source:e.src,dmgType:"magic",slow:0.6,slowDur:2.5});
    }
   }
  }
  if(e.t>=e.dur)G.ttActive.splice(i,1);
 }
}
function drawThanThongOverlays(c,tsec){
 if(!G||!G.ttActive||!G.ttActive.length)return;
 c.save();
 for(const e of G.ttActive){
  const fade=Math.min(1,e.t*3,Math.max(0,(e.dur-e.t)*2));
  if(e.id==="tt_thunder"){
   c.fillStyle="rgba(12,28,58,"+(0.28*fade+(e.flash||0)*0.45).toFixed(3)+")";
   c.fillRect(0,0,W,H);
   if(e.bolts){
    for(const b of e.bolts){
     if(b.life<=0)continue;
     c.globalAlpha=Math.min(1,b.life*3.5);
     c.strokeStyle="#c8f6ff";c.lineWidth=4;
     c.beginPath();c.moveTo(b.x+rand(-18,18),0);
     c.lineTo(b.x+rand(-16,16),b.y*0.45);
     c.lineTo(b.x+rand(-12,12),b.y*0.75);
     c.lineTo(b.x,b.y);c.stroke();
     c.strokeStyle="rgba(80,210,255,0.55)";c.lineWidth=11;
     c.stroke();
    }
    c.globalAlpha=1;
   }
  }else if(e.id==="tt_freeze"){
   c.fillStyle="rgba(130,220,255,"+(0.18*fade).toFixed(3)+")";
   c.fillRect(0,0,W,H);
   for(const rg of (e.rings||[])){
    c.strokeStyle="rgba(195,245,255,"+(rg.alpha*0.85).toFixed(3)+")";
    c.lineWidth=8;
    c.beginPath();c.arc(CX,CY,rg.r,0,Math.PI*2);c.stroke();
   }
  }else if(e.id==="tt_meteor"){
   c.fillStyle="rgba(75,18,6,"+(0.20*fade).toFixed(3)+")";
   c.fillRect(0,0,W,H);
   for(const mt of (e.meteors||[])){
    if(mt.p>=1)continue;
    const x=mt.sx+(mt.tx-mt.sx)*mt.p,y=mt.sy+(mt.ty-mt.sy)*mt.p;
    c.strokeStyle="rgba(255,140,40,0.65)";c.lineWidth=10;c.lineCap="round";
    c.beginPath();c.moveTo(x+44,y-58);c.lineTo(x,y);c.stroke();
    c.fillStyle="#fff0a8";
    c.beginPath();c.arc(x,y,11,0,Math.PI*2);c.fill();
    c.strokeStyle="rgba(255,80,40,0.45)";c.lineWidth=2.5;
    c.beginPath();c.arc(mt.tx,mt.ty,18+(1-mt.p)*36,0,Math.PI*2);c.stroke();
   }
  }else if(e.id==="tt_aegis"){
   c.strokeStyle="rgba(255,224,102,"+(0.75*fade).toFixed(3)+")";
   c.lineWidth=5;
   c.beginPath();c.arc(CX,CY,118+Math.sin(tsec*6)*6,0,Math.PI*2);c.stroke();
   c.fillStyle="rgba(255,224,102,"+(0.11*fade).toFixed(3)+")";
   c.fill();
   Object.values(G.towers||{}).forEach(t=>{
    if(!t||t.hp<=0)return;
    c.strokeStyle="rgba(255,230,120,"+(0.7*fade).toFixed(3)+")";c.lineWidth=3.5;
    c.beginPath();c.arc(t.x,t.y-12,48+Math.sin(tsec*7)*3,0,Math.PI*2);c.stroke();
   });
  }else if(e.id==="tt_vortex"){
   c.fillStyle="rgba(45,10,70,"+(0.20*fade).toFixed(3)+")";
   c.fillRect(0,0,W,H);
   for(let k=0;k<3;k++){
    const rr=130+k*120+((tsec*140)%120);
    c.strokeStyle="rgba(199,133,255,"+(0.42*fade).toFixed(3)+")";
    c.lineWidth=6;
    c.beginPath();c.arc(CX,CY,rr,tsec*3+k,tsec*3+k+Math.PI*1.3);c.stroke();
   }
  }else if(e.id==="tt_frenzy"){
   c.strokeStyle="rgba(123,241,154,"+(0.38*fade).toFixed(3)+")";
   c.lineWidth=10;
   c.strokeRect(5,5,W-10,H-10);
  }
 }
 c.restore();
}
function updateThanThongHudBar(dt){
 if(!G)return;
 if(!G.ttCd)G.ttCd={};
 if(G.ttFrenzyT>0)G.ttFrenzyT=Math.max(0,G.ttFrenzyT-dt);
 updateThanThongEffects(dt);
 const eq=thanThongEquipped();
 eq.forEach((id,idx)=>{
  if(G.ttCd[id]>0)G.ttCd[id]=Math.max(0,G.ttCd[id]-dt);
  const el=$("ttCd"+idx);
  const btn=document.querySelector('#ttBar .tt-btn[data-tt-id="'+id+'"]');
  const rem=Math.ceil(G.ttCd[id]||0);
  if(el)el.textContent=rem>0?(rem+"s"):"";
  if(btn)btn.classList.toggle("cooling",rem>0);
 });
}
function castThanThong(slotIdx){
 if(!G||G.state!=="playing")return false;
 const eq=thanThongEquipped();
 const id=eq[slotIdx];
 if(!id)return false;
 const def=THAN_THONG_LIST.find(x=>x.id===id);
 if(!def)return false;
 if(!G.ttCd)G.ttCd={};
 if((G.ttCd[id]||0)>0)return false;
 G.ttCd[id]=def.cd;
 if(!G.ttActive)G.ttActive=[];
 const basePow=Math.max(180,Math.ceil((G.mouseDmg||40)*3.2+(G.towerDmgPercent||100)*1.4));
 const src="Thần Thông · "+def.name;
 banner(def.name);
 G.shake=Math.max(G.shake,save.settings.shake?6:0);

 if(id==="tt_thunder"){
  sfx("thunder");
  G.ttActive.push({id,src,t:0,dur:4.0,tickT:0,wavesLeft:8,pow:basePow,flash:0.35,bolts:[]});
 }else if(id==="tt_freeze"){
  sfx("freeze");
  G.ttActive.push({id,src,t:0,dur:4.2,tickT:0,wavesLeft:3,pow:basePow,rings:[]});
 }else if(id==="tt_meteor"){
  sfx("boom");
  G.ttActive.push({id,src,t:0,dur:4.6,tickT:0,wavesLeft:18,pow:basePow,meteors:[]});
 }else if(id==="tt_aegis"){
  sfx("level");
  G.teamInvulnT=Math.max(G.teamInvulnT||0,4.5);
  Object.values(G.towers||{}).forEach(t=>{if(t&&t.hp>0)t.invulnT=Math.max(t.invulnT||0,4.5)});
  Object.values(G.minions||{}).forEach(mn=>{if(mn&&mn.alive)mn.invulnT=Math.max(mn.invulnT||0,4.5)});
  fx("holy/aegis-ward",CX,CY,{scale:2.5,layer:3,life:1.4});
  addText(CX,CY-80,"BẤT TỬ TOÀN ĐỘI 4,5s!","#ffe066",22);
  G.ttActive.push({id,src,t:0,dur:4.5,tickT:0.2,pow:basePow});
 }else if(id==="tt_vortex"){
  sfx("boom");
  fx("arcane/void-implosion",CX,CY,{scale:2.4,layer:3,life:1.3});
  G.ttActive.push({id,src,t:0,dur:4.0,tickT:0,wavesLeft:8,pow:basePow});
 }else if(id==="tt_frenzy"){
  sfx("level");
  G.ttFrenzyT=8;
  fx("status/power-up-aura",CX,CY,{scale:2.4,layer:3,life:1.4});
  addText(CX,CY-80,"CƯỜNG HÓA TOÀN ĐỘI 8s!","#7bf19a",22);
  G.ttActive.push({id,src,t:0,dur:8.0,tickT:99,pow:basePow});
 }
 return true;
}

/* ==================== 2. CỘNG HƯỞNG ĐỘI HÌNH (SYNERGY 4 HỆ) ==================== */
const SYNERGY_DEFS=[
 {id:"fire",name:"Hỏa Ngục",icon:"🔥",towers:["flame"],heroes:["pyromancer","dragon"],
  desc1:"Quái đang cháy chết phát nổ lan lửa (50% ST)",desc2:"Quái đang cháy chết nổ lan lửa cực mạnh (90% ST)"},
 {id:"frost_bolt",name:"Băng Sét",icon:"❄⚡",towers:["frost","tesla"],heroes:["cryomancer"],
  desc1:"Quái bị chậm/đóng băng nhận +30% ST Sét",desc2:"Quái bị chậm/đóng băng nhận +55% ST Sét"},
 {id:"fortress",name:"Tường Đồng",icon:"🛡",towers:["heal"],heroes:["shieldbearer","golem"],
  desc1:"Giáp hồi +1,5%/s · Giảm 15% ST Boss",desc2:"Giáp hồi +3%/s · Giảm 25% ST Boss"},
 {id:"holy",name:"Thần Quang",icon:"☀",towers:["light"],heroes:["priest","swordsman"],
  desc1:"Ánh Sáng +1 mục tiêu · Hồi nhẹ Tướng",desc2:"Ánh Sáng +2 mục tiêu · Hồi mạnh Tướng"}
];

function computeActiveSynergies(){
 /* v0.3.1: Đã thay thế hoàn toàn bằng Hệ Cộng Hưởng Map 3+ (skills/resonance.js) */
 return {fire:0,frost_bolt:0,fortress:0,holy:0};
}
function refreshSynergiesUI(){
 if(G)G.synergies={fire:0,frost_bolt:0,fortress:0,holy:0};
 const bar=$("synergyBar");
 if(bar){bar.classList.add("hidden");bar.innerHTML="";}
}
function updateSynergyTicks(){/* đã gộp về resonance.js */}
function triggerFireSynergyExplosion(){/* đã gộp về resonance.js */}

/* ==================== 3. KHẾ ƯỚC MÈO NGUYEZ (WAVE 4 & 8 — 15 LỰA CHỌN TÁCH TÀI NGUYÊN + KHÓA 3s) ==================== */
const MEO_PACTS=[
 /* 6 Khế ước đổi tài nguyên tách riêng Vàng / EXP / Linh Thạch để người chơi chọn đúng thứ đang cần */
 {id:"pact_gold_rush",icon:"💰",name:"Khế Ước Đổ Vàng",
  upside:"+15% Vàng rơi cả trận",downside:"Giảm 12% EXP nhận được"},
 {id:"pact_scholar",icon:"📘",name:"Khế Ước Học Giả",
  upside:"+15% EXP nhận được cả trận",downside:"Giảm 12% Vàng rơi"},
 {id:"pact_gem_for_gold",icon:"💎",name:"Khế Ước Thợ Đá",
  upside:"+15% Linh Thạch cuối trận",downside:"Giảm 15% Vàng rơi"},
 {id:"pact_gold_for_gem",icon:"🪙",name:"Khế Ước Thương Nhân",
  upside:"+15% Vàng rơi cả trận",downside:"Giảm 15% Linh Thạch cuối trận"},
 {id:"pact_gem_for_xp",icon:"🔮",name:"Khế Ước Tụ Linh",
  upside:"+15% Linh Thạch cuối trận",downside:"Giảm 12% EXP nhận được"},
 {id:"pact_xp_for_gem",icon:"📜",name:"Khế Ước Khai Ngộ",
  upside:"+15% EXP nhận được cả trận",downside:"Giảm 12% Linh Thạch cuối trận"},
 /* 9 Khế ước chiến đấu cân bằng */
 {id:"pact_hero_fury",icon:"⚔️",name:"Khế Ước Chiến Thần",
  upside:"+14% Sát Thương mọi Tướng",downside:"Tháp phụ giảm 8% Sát Thương"},
 {id:"pact_tower_overclock",icon:"🗼",name:"Khế Ước Quá Tải Tháp",
  upside:"+12% Sát Thương mọi Tháp",downside:"Tướng giảm 8% Máu tối đa"},
 {id:"pact_swift_hands",icon:"⚡",name:"Khế Ước Ma Tốc",
  upside:"+12% Tốc Đánh Chuột & Tướng",downside:"Giảm 10% bán kính Vòng Chuột"},
 {id:"pact_crit_eye",icon:"🎯",name:"Khế Ước Ưng Nhãn",
  upside:"+8% Tỉ Lệ Chí Mạng toàn đội",downside:"Lâu Đài mất ngay 12% Máu hiện tại"},
 {id:"pact_iron_fort",icon:"🛡️",name:"Khế Ước Thiết Bích",
  upside:"+14% Máu tối đa Lâu Đài & Tháp",downside:"Giảm 10% Vàng nhặt được"},
 {id:"pact_blood_pact",icon:"🩸",name:"Khế Ước Huyết Thệ",
  upside:"+12% Sát Thương toàn đội",downside:"Giảm 50% Hồi Máu Lâu Đài"},
 {id:"pact_giants",icon:"🎁",name:"Khế Ước Săn Kho Báu",
  upside:"Rơi ngay 1 Rương Hiếm+ khi hạ",downside:"Triệu hồi ngay 2 Quái Khổng Lồ"},
 {id:"pact_hero_regen",icon:"💫",name:"Khế Ước Bất Tử Tướng",
  upside:"Tướng hồi sinh nhanh hơn 2s & +10% Máu",downside:"Quái tăng 8% Tốc Chạy"},
 {id:"pact_castle_bow",icon:"🏹",name:"Khế Ước Hoàng Cung",
  upside:"+15% ST Cung Lâu Đài & +1 mũi tên",downside:"Giảm 10% Sát Thương Chuột"}
];

let meoPactLockTimer=null;
let meoPactLockedUntil=0;

function clearMeoPactLock(){
 if(meoPactLockTimer){clearInterval(meoPactLockTimer);meoPactLockTimer=null;}
 meoPactLockedUntil=0;
}
function maybeOfferMeoPact(wave){
 if(!G||G.over||G.state!=="playing"||G.chestOpening||G.openChest)return;
 if(wave!==4&&wave!==8)return;
 if(!G.pactsOffered)G.pactsOffered={};
 if(G.pactsOffered[wave])return;
 G.pactsOffered[wave]=true;
 const chance=(G.isDesert||G.isFrost)?1.0:0.65;
 if(Math.random()>chance)return;
 openMeoPactModal(wave);
}
function openMeoPactModal(wave){
 G.state="pact";
 const list=$("meoPactList");if(!list)return;
 list.innerHTML="";
 if(!G.pactsSigned)G.pactsSigned=[];
 const pool=MEO_PACTS.filter(p=>!G.pactsSigned.includes(p.id));
 const shuffled=(pool.length>=3?pool:MEO_PACTS).slice().sort(()=>Math.random()-0.5).slice(0,3);
 const skipBtn=$("btnMeoPactSkip");
 const subEl=$("meoPactSub");
 const baseSub="Wave "+wave+" · Mèo NguyeZ ghé ngang — chọn 1 Khế Ước cân não!";

 const setLocked=locked=>{
  list.querySelectorAll(".pact-card").forEach(b=>{
   b.disabled=locked;
   b.style.opacity=locked?"0.62":"1";
   b.style.pointerEvents=locked?"none":"auto";
  });
  if(skipBtn){
   skipBtn.disabled=locked;
   skipBtn.style.opacity=locked?"0.55":"1";
   skipBtn.style.pointerEvents=locked?"none":"auto";
  }
 };

 shuffled.forEach(p=>{
  const card=document.createElement("button");
  card.type="button";card.className="pact-card";
  card.innerHTML=
   '<div class="pact-nm"><span class="pact-ic">'+(p.icon||"📜")+'</span><span>'+escHTML(p.name)+'</span></div>'+
   '<div class="pact-up"><span class="pact-sign">+</span><span>'+escHTML(p.upside)+'</span></div>'+
   '<div class="pact-dn"><span class="pact-sign">−</span><span>'+escHTML(p.downside)+'</span></div>';
  card.onclick=()=>{
   if(Date.now()<meoPactLockedUntil)return;
   audioInit();sfx("coin");applyMeoPact(p.id);
  };
  list.appendChild(card);
 });

 /* Khóa bấm 3 giây (chống bấm nhầm trên Mobile, giống cơ chế mở rương thẻ) */
 clearMeoPactLock();
 meoPactLockedUntil=Date.now()+3000;
 setLocked(true);
 const updateLockText=()=>{
  const leftMs=meoPactLockedUntil-Date.now();
  if(leftMs<=0){
   clearMeoPactLock();
   setLocked(false);
   if(subEl)subEl.textContent=baseSub;
  }else if(subEl){
   subEl.textContent="⏳ Đọc kỹ kèo — mở khóa sau "+Math.ceil(leftMs/1000)+"s...";
  }
 };
 updateLockText();
 meoPactLockTimer=setInterval(updateLockText,200);
 show("meoPactModal",true);
}
function applyMeoPact(pactId){
 clearMeoPactLock();
 show("meoPactModal",false);
 if(!G)return;
 if(!G.pactsSigned)G.pactsSigned=[];
 G.pactsSigned.push(pactId);
 if(pactId==="pact_greed"){
  G.goldPercent=(G.goldPercent||100)+12;
  G.xpPercent=(G.xpPercent||100)+12;
  G.pactEnemyHpMul=(G.pactEnemyHpMul||1)*1.10;
  addText(CX,CY-90,"Tham Lam: +12% Vàng/EXP · Quái +10% HP","#ffd94d",18);
 }else if(pactId==="pact_hero_fury"){
  G.minionDmgPercent=(G.minionDmgPercent||100)+14;
  G.towerDmgPercent=Math.max(40,(G.towerDmgPercent||100)-8);
  addText(CX,CY-90,"Chiến Thần: +14% ST Tướng · -8% ST Tháp","#57e389",18);
 }else if(pactId==="pact_tower_overclock"){
  G.towerDmgPercent=(G.towerDmgPercent||100)+12;
  G.minionHpPercent=Math.max(50,(G.minionHpPercent||100)-8);
  if(typeof refreshMinionHp==="function")refreshMinionHp();
  addText(CX,CY-90,"Quá Tải Tháp: +12% ST Tháp · -8% HP Tướng","#ff9a3d",18);
 }else if(pactId==="pact_swift_hands"){
  G.mouseSpeedPercent=(G.mouseSpeedPercent||100)+12;
  G.minionRateBonus=(G.minionRateBonus||0)+0.12;
  G.mouseRadius=Math.max(44,Math.round((G.mouseRadius||70)*0.90));
  addText(CX,CY-90,"Ma Tốc: +12% Tốc Đánh · -10% Vòng Chuột","#7dd3fc",18);
 }else if(pactId==="pact_crit_eye"){
  G.crit=Math.min(95,(G.crit||0)+8);
  G.hp=Math.max(1,Math.round(G.hp*0.88));
  addText(CX,CY-90,"Ưng Nhãn: +8% Chí Mạng · -12% HP Lâu Đài","#fbbf24",18);
 }else if(pactId==="pact_iron_fort"){
  G.towerHpPercent=(G.towerHpPercent||100)+14;
  const addHp=Math.round(G.maxHp*0.14);
  G.maxHp+=addHp;G.hp=Math.min(G.maxHp,G.hp+addHp);
  if(typeof refreshTowerHp==="function")refreshTowerHp();
  G.goldPercent=Math.max(50,(G.goldPercent||100)-10);
  addText(CX,CY-90,"Thiết Bích: +14% HP Thành/Tháp · -10% Vàng","#60a5fa",18);
 }else if(pactId==="pact_gold_rush"){
  G.goldPercent=(G.goldPercent||100)+15;
  G.xpPercent=Math.max(50,(G.xpPercent||100)-12);
  addText(CX,CY-90,"Đổ Vàng: +15% Vàng · -12% EXP","#ffd94d",18);
 }else if(pactId==="pact_scholar"){
  G.xpPercent=(G.xpPercent||100)+15;
  G.goldPercent=Math.max(50,(G.goldPercent||100)-12);
  addText(CX,CY-90,"Học Giả: +15% EXP · -12% Vàng","#c084fc",18);
 }else if(pactId==="pact_gem_for_gold"){
  G.pactGemMul=(G.pactGemMul||1)*1.15;
  G.goldPercent=Math.max(50,(G.goldPercent||100)-15);
  addText(CX,CY-90,"Thợ Đá: +15% Linh Thạch · -15% Vàng","#38bdf8",18);
 }else if(pactId==="pact_gold_for_gem"){
  G.goldPercent=(G.goldPercent||100)+15;
  G.pactGemMul=Math.max(0.5,(G.pactGemMul||1)*0.85);
  addText(CX,CY-90,"Thương Nhân: +15% Vàng · -15% Linh Thạch","#ffd94d",18);
 }else if(pactId==="pact_gem_for_xp"){
  G.pactGemMul=(G.pactGemMul||1)*1.15;
  G.xpPercent=Math.max(50,(G.xpPercent||100)-12);
  addText(CX,CY-90,"Tụ Linh: +15% Linh Thạch · -12% EXP","#67e8f9",18);
 }else if(pactId==="pact_xp_for_gem"){
  G.xpPercent=(G.xpPercent||100)+15;
  G.pactGemMul=Math.max(0.5,(G.pactGemMul||1)*0.88);
  addText(CX,CY-90,"Khai Ngộ: +15% EXP · -12% Linh Thạch","#c084fc",18);
 }else if(pactId==="pact_blood_pact"){
  G.towerDmgPercent=(G.towerDmgPercent||100)+12;
  G.minionDmgPercent=(G.minionDmgPercent||100)+12;
  G.regen=Math.max(0,(G.regen||0)*0.5);
  addText(CX,CY-90,"Huyết Thệ: +12% ST Toàn Đội · -50% Hồi Máu","#f87171",18);
 }else if(pactId==="pact_giants"){
  addText(CX,CY-90,"Săn Kho Báu: 2 Quái Khổng Lồ Xuất Hiện!","#ffe066",18);
  if(typeof spawnMonster==="function"){
   G.giantPackSeq=(G.giantPackSeq||0)+1;
   const pid=G.giantPackSeq;
   spawnMonster(null,null,null,{giant:true,giantPackId:pid});
   spawnMonster(null,null,null,{giant:true,giantPackId:pid});
  }
 }else if(pactId==="pact_hero_regen"){
  G.respawnCut=(G.respawnCut||0)+2;
  G.minionHpPercent=(G.minionHpPercent||100)+10;
  if(typeof refreshMinionHp==="function")refreshMinionHp();
  G.pactEnemySpeedMul=(G.pactEnemySpeedMul||1)*1.08;
  addText(CX,CY-90,"Bất Tử Tướng: -2s Hồi Sinh & +10% HP · Quái +8% Tốc","#86efac",18);
 }else if(pactId==="pact_castle_bow"){
  G.castleBowPactArrows=(G.castleBowPactArrows||0)+1;
  G.castleBowPactDmgMul=(G.castleBowPactDmgMul||1)*1.15;
  G.mouseDmg=Math.max(1,Math.round((G.mouseDmg||10)*0.90));
  addText(CX,CY-90,"Hoàng Cung: +15% ST & +1 Tên Cung LĐ · -10% Chuột","#fde047",18);
 }
 G.state="playing";
}
function skipMeoPact(){
 if(Date.now()<meoPactLockedUntil)return;
 clearMeoPactLock();
 show("meoPactModal",false);
 if(G&&G.state==="pact")G.state="playing";
}
