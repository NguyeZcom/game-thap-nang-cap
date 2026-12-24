/* ============================================================
   10-skills.js: Thần Thông phím 1–5, toàn màn hình
   Game Tháp Nâng Cấp · module classic script, nạp theo thứ tự số
   ============================================================ */
"use strict";
/* ---------------- THẦN THÔNG 1–5 (0.1.38) ----------------
   MỌI Thần Thông đánh TOÀN MÀN HÌNH theo từng nhịp. Tạm thời
   khóa ô 2-5, chỉ mở duy nhất ô 1 Thiên Kiếp ⚡ (sát thương
   đã giảm 25%: 85 -> 64 mỗi nhịp). Hồi chiêu 60 giây, nâng
   đúng 5 cấp mỗi cấp -3 giây xuống 45 giây. Thời lượng 5
   giây, nâng đúng 5 cấp mỗi cấp +1 giây lên 10 giây.
   0.1.77 (Ngài chốt): TẮT HẲN Thần Thông trong trận -
   thanh Thần Thông ẩn, phím 1-5 không tung được. Ngài đã
   chốt thiết kế lại (23/12/2026): chỉ mang 3 slot vào
   trận, màn 2 mới mở slot đầu, màn 4 tối đa 3 slot, thiết
   kế tầm 6 skill chọn 3 trang bị trước trận: hệ 5 ô cũ
   chưa đúng chốt đó nên tắt chờ làm lại đúng thiết kế.
   Code + nhánh cây 401-415 giữ nguyên, cấp đã nâng không
   mất. */
const SKILLS_1_5_ENABLED=false;
function skillReady(id){
 return SKILLS_1_5_ENABLED&&!!G&&!!G.skillUnlocks[id]&&
  !(typeof thanThongTempLocked==="function"&&thanThongTempLocked(id))&&
  (!G.skillCd[id]||G.skillCd[id]<=0);
}
function castSkill(id){
 if(!G||G.state!=="playing"||!skillReady(id))return false;
 const def=SKILLS.find(s=>s.id===id);
 if(!def)return false;
 G.skillCd[id]=ultCooldown();
 if(G.balanceLog)G.balanceLog.skills[def.name]=
  (G.balanceLog.skills[def.name]||0)+1;
 const dur=ultDuration();
 logEvent("skill",{detail:"tung Thần Thông "+def.name+
  " toàn màn hình "+dur+" giây, hồi chiêu "+ultCooldown()+" giây"});
 if(!G.ultimates)G.ultimates=[];
 /* tung lại cùng kỹ năng khi đang chạy: làm mới thời lượng */
 G.ultimates=G.ultimates.filter(u=>u.id!==id);
 G.ultimates.push({id:id,t:0,dur:dur,tickT:0});
 banner(def.name);
 G.shake=Math.max(G.shake,save.settings.shake?7:0);
 G.hitStop=Math.max(G.hitStop,0.05);
 ultTickFx(def,true);
 ultDamageTick(def);
 updateSkillBar();
 return true;
}
/* một nhịp sát thương: MỌI quái trên màn hình đều trúng */
function ultDamageTick(def){
 const dmg=skillDamage(SKILL_BASE_DMG[def.id],def.id);
 const src="Thần Thông · "+def.name;
 const opts={source:src,dmgType:def.dmgType};
 if(def.id==="lightning")opts.stun=0.25;
 else if(def.id==="blizzard"){opts.slow=0.45;opts.slowDur=2.2;opts.freeze=0.35}
 else if(def.id==="meteor")opts.burn=true;
 else if(def.id==="thunder")opts.stun=0.45;
 for(const m of G.monsters.slice()){
  if(m.dead)continue;
  const o=Object.assign({},opts);
  if(m.boss){if(o.stun)o.stun/=2;if(o.freeze)o.freeze=0}
  damageMonster(m,dmg,def.id==="arrows"?"nature":
   def.id==="blizzard"?"ice":def.id==="meteor"?"fire":"lightning",o);
 }
 if(G.mapChest&&!G.mapChest.dead)
  damageMonster(G.mapChest,dmg,"lightning",
   {source:src,dmgType:def.dmgType});
}
/* hiệu ứng phủ toàn màn hình theo từng kỹ năng */
function ultTickFx(def,first){
 const n=first?10:5;
 if(def.id==="lightning"||def.id==="thunder"){
  const pool=G.monsters.filter(m=>!m.dead);
  for(let i=0;i<Math.min(24,pool.length);i++){
   const m=pool[Math.floor(Math.random()*pool.length)];
   fx("lightning/lightning-strike",m.x,m.y,
    {scale:m.boss?1.8:1.25,layer:3});
  }
  for(let i=0;i<n;i++)
   fx("lightning/chain-lightning",rand(30,W-30),rand(50,H-40),
    {scale:1.1,layer:3});
  fx("lightning/storm-field",CX,CY,{scale:2.4,layer:3,life:0.9,alpha:0.55});
  sfx(def.id==="thunder"?"thunder":"zap");
 }else if(def.id==="arrows"){
  for(let i=0;i<n*4;i++)
   fx("projectiles/arrow-flight",rand(20,W-20),rand(30,H-30),
    {scale:0.9,layer:3,life:0.45});
  fx("telegraphs/aoe-circle-loop",CX,CY,
   {scale:2.6,layer:0,life:0.8,loop:true,alpha:0.5});
  sfx("arrow");
 }else if(def.id==="blizzard"){
  for(let i=0;i<n;i++)
   fx("ambient/snowfall",rand(40,W-40),rand(30,H*0.6),
    {scale:2.4,layer:3,life:1.6,alpha:0.9});
  fx("ice/blizzard",CX,CY,{scale:2.6,layer:3,life:1.4,alpha:0.8});
  fx("wind/whirlwind",CX,CY-40,{scale:2.2,layer:3});
  sfx("freeze");
 }else if(def.id==="meteor"){
  for(let i=0;i<n;i++){
   const x=rand(50,W-50),y=rand(70,H-50);
   fx("fire/meteor-strike",x,y,{scale:1.7,layer:3});
   fx("explosions/big-explosion",x,y-14,{scale:1.5,layer:3});
  }
  sfx("boom");
  G.shake=Math.max(G.shake,save.settings.shake?6:0);
 }
}
/* cập nhật các Thần Thông đang chạy, gọi mỗi khung trận */
function updateUltimates(dt){
 if(!G||!G.ultimates||!G.ultimates.length)return;
 for(const u of G.ultimates){
  const def=SKILLS.find(s=>s.id===u.id);
  if(!def){u.done=true;continue}
  u.t+=dt;u.tickT+=dt;
  if(u.tickT>=def.tick&&u.t<u.dur){
   u.tickT=0;
   ultTickFx(def,false);
   ultDamageTick(def);
  }
  if(u.t>=u.dur)u.done=true;
 }
 G.ultimates=G.ultimates.filter(u=>!u.done);
}
