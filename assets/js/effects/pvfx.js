/* ============================================================
   04-pvfx.js — Hiệu ứng PVFX Foundry đủ 453 hiệu ứng: atlas, pool, phát/vẽ hiệu ứng
   Game Tháp Nâng Cấp · module classic script, nạp theo thứ tự số
   ============================================================ */
"use strict";
/* ---------------- PVFX FOUNDRY: đủ 453 hiệu ứng ----------------
   manifest.json + atlas theo nhóm (23 nhóm x Lit/Strict) trong
   assets/pvfx/. Tải lười theo nhóm, tải nền phần còn lại.
   MỌI hiệu ứng đều nằm trong pool của nhóm mình và pool nào cũng
   được gán vào một sự kiện gameplay thật (xem FX_POOL_USE). Pool
   bốc theo hàng đợi xáo trộn nên chơi đủ lâu sẽ thấy hết 453. */
const PV={ready:false,effects:[],byId:{},cats:[],atlases:{},count:0};
const FX_POOL_USE={ /* nhóm PVFX -> nơi dùng thật trong gameplay */
 ambient:"cảnh nền menu + thời tiết/đom đóm/lá rơi trên map",
 arcane:"triệu hồi tướng, dịch chuyển sát thủ, chọn thẻ, buff phép",
 crafting:"xây/nâng tháp phụ, tia lửa rèn, nhặt vàng",
 emotes:"biểu cảm tướng và quái (thấy tháp, thắng wave, sợ hãi)",
 explosions:"pháo nổ, quái nổ, thiên thạch, boss chết",
 fire:"tháp lửa, pháp sư lửa, rồng con, vùng cháy, thiên thạch",
 hazards:"bẫy 4 đoạn cung giữa hai đường quanh lâu đài, bẫy boss đặt",
 holy:"tháp hồi phục, mục sư, hồi máu, khiên, hồi sinh",
 ice:"tháp băng, pháp sư băng, bão tuyết, đóng băng",
 impacts:"trúng đòn, chí mạng, quái chết, đẩy lùi",
 lightning:"chiêu chuột, skill 1/5, tháp sét",
 melee:"tướng cận chiến chém/đập/húc",
 movement:"tướng lao tới, kỵ sĩ húc, quái bị đẩy, bước chân",
 nature:"tháp độc, bẫy Độc, hồi phục tự nhiên, cảnh nền",
 projectiles:"đạn bay + đạn trúng của tháp phụ/tướng/skill mưa tên",
 scifi:"tháp cấp cao tiến hóa laser/khiên năng lượng, skill cấp cao",
 shadow:"sát thủ, hố đen, quái bóng tối, boss nổi giận",
 smoke:"khói sau nổ, quái chết, bụi dựng tháp",
 status:"trạng thái cháy/độc/băng/choáng/chậm/điện/buff trên quái và tướng",
 telegraphs:"vòng cảnh báo chiêu, bóng thiên thạch, boss gầm/nổi giận",
 ui:"lên cấp, thẻ hiện ra, EXP/vàng/máu bay về tháp",
 water:"thẻ/tháp nguyên tố nước, cảnh nền mưa/sương, dập cháy",
 wind:"đẩy lùi diện rộng, bão tuyết, cảnh nền gió/lá",
};
let fxInstances=[];
function ensureAtlas(cat,tier){
 const key=cat+"-"+tier;
 if(PV.atlases[key])return PV.atlases[key];
 const rec={img:new Image(),loaded:false};
 rec.img.onload=()=>{rec.loaded=true};
 rec.img.src=assetURL("assets/pvfx/"+cat+"-"+tier+".png");
 PV.atlases[key]=rec;return rec;
}
async function loadPVFX(){
 try{
  /* bản một file nhúng sẵn manifest, không fetch file ngoài */
  const m=window.__PVFX_MANIFEST__||
   await (await fetch("assets/pvfx/manifest.json")).json();
  PV.cats=m.cats;PV.effects=m.effects;PV.count=m.effects.length;
  m.effects.forEach(e=>{PV.byId[e.id]=e});
  PV.ready=true;
  buildFxPools();
  /* tải trước nhóm dùng ngay, phần còn lại tải nền dần */
  const first=["telegraphs","lightning","impacts","ui","ambient","projectiles","explosions","fire","ice","holy","status","melee"];
  first.forEach(c=>ensureAtlas(c,"lit"));
  let queue=[];
  PV.cats.forEach(c=>{if(!first.includes(c))queue.push([c,"lit"])});
  /* atlas strict chỉ tải nền khi file có mặt: bản một file không
     nhúng strict (không nơi nào vẽ tier strict, đủ 453 hiệu ứng
     nằm ở tier lit) nên không tải để khỏi 404 */
  PV.cats.forEach(c=>{if(!window.__ASSET_DATA__||
   window.__ASSET_DATA__["assets/pvfx/"+c+"-strict.png"])queue.push([c,"strict"])});
  const bg=()=>{if(!queue.length)return;const [c,t]=queue.shift();ensureAtlas(c,t);setTimeout(bg,350)};
  setTimeout(bg,1200);
  refreshSkillIcons();
 }catch(e){console.warn("PVFX manifest load failed",e)}
}
/* Pool ngữ nghĩa chọn lọc (0.1.59, Ngài chốt thay toàn bộ VFX
   rác): KHÔNG bốc ngẫu nhiên cả nhóm PVFX nữa — cách cũ làm
   hiệu ứng đất/khói nâu và vệt trượt đất xuất hiện
   lem nhem trên cỏ ở mọi sự kiện. Mỗi pool chỉ chứa hiệu ứng
   PVFX Foundry (CC0) đúng ngữ cảnh sự kiện của nó; pool theo
   tên nhóm cũ (smoke/crafting/explosions/...) cũng là danh sách
   chọn lọc để mọi điểm gọi cũ tự nhận hiệu ứng đúng loại. */
const FX_POOLS={},FX_QUEUES={};
function buildFxPools(){
 const has=id=>!!PV.byId[id];
 const S=(name,ids)=>{FX_POOLS[name]=ids.filter(has)};
 /* --- pool theo nhóm: bản chọn lọc, bỏ mọi hiệu ứng đất/bụi/
    khói nâu và hiệu ứng lạc ngữ cảnh --- */
 S("ambient",["ambient/fireflies","ambient/falling-leaves",
  "ambient/cherry-petals","ambient/magic-motes","ambient/dust-motes"]);
 S("arcane",["arcane/arcane-cast","arcane/magic-circle",
  "arcane/teleport-in","arcane/blink-out","arcane/dispel"]);
 S("crafting",["crafting/forge-sparks","crafting/craft-complete",
  "crafting/campfire-sparks"]);
 S("emotes",["emotes/happy-sparkles","emotes/alert-exclaim",
  "emotes/anger-vein","emotes/shock-lines","emotes/heart-pop"]);
 S("explosions",["explosions/small-explosion",
  "explosions/big-explosion","explosions/barrel-explosion",
  "explosions/cluster-bomb","explosions/fire-nova",
  "explosions/shrapnel-blast"]);
 S("fire",["fire/fireball-impact","fire/flame-ring",
  "fire/ground-flames","fire/incinerate","fire/fire-cast"]);
 S("hazards",["hazards/flame-jet-vent","hazards/frost-jet-vent",
  "hazards/poison-gas-vent","hazards/electric-floor-pad",
  "hazards/acid-pool-bubble","hazards/spike-trap-pop",
  "hazards/cursed-floor-rune"]);
 S("holy",["holy/holy-heal","holy/healing-circle",
  "holy/light-orb-heal","holy/radiant-burst","holy/blessing-beam",
  "holy/prayer-motes","holy/regen-aura"]);
 S("ice",["ice/frost-nova","ice/ice-shatter","ice/snowball-impact",
  "ice/freeze-encase","ice/ice-cast","ice/glacial-lance-burst"]);
 S("impacts",["impacts/hit-spark","impacts/clash-sparks",
  "impacts/magic-hit","impacts/punch-hit","impacts/stagger-flash",
  "impacts/shockwave-ring","impacts/ground-slam","impacts/crit-hit",
  "impacts/death-poof","impacts/slime-splat","impacts/blood-splat"]);
 S("lightning",["lightning/chain-lightning",
  "lightning/arc-discharge","lightning/static-burst",
  "lightning/lightning-strike","lightning/ball-lightning",
  "lightning/thunderclap"]);
 S("melee",["melee/sword-combo","melee/dagger-slash",
  "melee/hammer-smash","melee/spear-thrust","melee/spin-slash",
  "melee/heavy-cleave","melee/x-slash","melee/shield-bash",
  "melee/kick-arc","melee/flurry-strikes"]);
 S("movement",["movement/footstep-puff","movement/air-dash-burst",
  "movement/speed-lines"]);
 S("nature",["nature/poison-cloud","nature/acid-splash",
  "nature/spore-burst","nature/leaf-storm","nature/sprout-burst",
  "nature/fairy-motes"]);
 S("projectiles",["projectiles/arrow-impact",
  "projectiles/fireball-impact","projectiles/ice-shard-impact",
  "projectiles/lightning-bolt-impact",
  "projectiles/shadow-bolt-impact","projectiles/acid-glob-impact",
  "projectiles/holy-lance-impact","projectiles/arcane-bolt-impact"]);
 S("scifi",["scifi/laser-impact","scifi/plasma-impact",
  "scifi/energy-shield","scifi/shield-hit","scifi/emp-pulse"]);
 S("shadow",["shadow/shadow-burst","shadow/dark-mist",
  "shadow/curse","shadow/ghost-wisp","shadow/shadow-cast",
  "shadow/void-rift","shadow/soul-harvest"]);
 S("smoke",["smoke/dust-puff","smoke/dash-dust",
  "smoke/landing-dust","smoke/steam-burst"]);
 S("status",["status/power-up-aura","status/haste",
  "status/blessed","status/fortify-armor","status/shielded-orbit",
  "status/invincible-shimmer"]);
 S("telegraphs",["telegraphs/aoe-circle-warn",
  "telegraphs/danger-exclamation","telegraphs/lock-on-reticle",
  "telegraphs/super-flash-ring","telegraphs/attack-glint"]);
 S("ui",["ui/level-up","ui/star-burst-pickup","ui/coin-pickup",
  "ui/xp-orb-absorb","ui/loot-beam","ui/treasure-glint",
  "ui/card-reveal-flash","ui/chest-open","ui/gem-pickup"]);
 S("water",["water/water-splash","water/bubble-burst",
  "water/ripple","water/healing-wave","water/water-cast"]);
 S("wind",["wind/wind-gust","wind/air-burst","wind/whirlwind",
  "wind/wind-blade","wind/petal-gust","wind/updraft",
  "wind/tornado","wind/sonic-boom"]);
 S("hit",["impacts/hit-spark","impacts/clash-sparks","impacts/magic-hit","impacts/punch-hit","impacts/stagger-flash"]);
 S("crit",["impacts/crit-hit","impacts/counter-hit-burst","telegraphs/attack-glint","ui/combo-flash"]);
 S("death",["impacts/death-poof","smoke/dust-puff","shadow/soul-harvest","impacts/slime-splat"]);
 S("summon",["arcane/magic-circle","arcane/portal-summon","shadow/necro-summon-circle","holy/revive-pillar","arcane/teleport-in"]);
 S("heal",["holy/holy-heal","holy/healing-circle","holy/light-orb-heal","nature/bloom-heal","ui/heal-plus","ui/heart-pickup"]);
 S("levelup",["ui/level-up","ui/star-burst-pickup","holy/radiant-burst","status/power-up-aura"]);
 S("card",["ui/card-reveal-flash","ui/loot-beam","ui/treasure-glint","arcane/magic-circle"]);
 S("build",["crafting/forge-sparks","crafting/craft-complete","smoke/dust-puff","crafting/campfire-sparks"]);
 S("coin",["ui/coin-pickup","ui/treasure-glint","ui/gem-pickup"]);
 S("xp",["ui/xp-orb-absorb","ui/mana-pickup","ambient/magic-motes"]);
 S("warn",["telegraphs/aoe-circle-warn","telegraphs/danger-exclamation","telegraphs/lock-on-reticle"]);
 S("bossRoar",["telegraphs/boss-roar-wave","telegraphs/super-flash-ring","shadow/curse"]);
 S("enrage",["telegraphs/enrage-flare","status/berserk","fire/flame-ring","shadow/shadow-burst"]);
 S("shield",["holy/shield-bubble","holy/aegis-ward","arcane/mana-shield","scifi/energy-shield","status/shielded-orbit"]);
 S("dash",["movement/air-dash-burst","movement/speed-lines","shadow/shadow-step","arcane/blink-dash","lightning/lightning-dash","fire/fire-dash"]);
 S("knock",["movement/knockback-trail","impacts/shockwave-ring","wind/air-burst","impacts/floor-bounce-shock"]);
 /* nguyên tố sát thương -> pool chọn lọc của nguyên tố đó */
 ["fire","ice","lightning","water","wind","nature","shadow","holy","arcane","scifi"].forEach(el=>{FX_POOLS["el_"+el]=FX_POOLS[el]||[]});
}
function fxPick(pool){
 const ids=FX_POOLS[pool];if(!ids||!ids.length)return null;
 if(!FX_QUEUES[pool]||!FX_QUEUES[pool].length){
  FX_QUEUES[pool]=ids.slice();
  for(let i=FX_QUEUES[pool].length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[FX_QUEUES[pool][i],FX_QUEUES[pool][j]]=[FX_QUEUES[pool][j],FX_QUEUES[pool][i]]}
 }
 return FX_QUEUES[pool].pop();
}
/* Sinh 1 hiệu ứng PVFX thật tại (x,y). opts: scale,tier,flip,rot,alpha,loop,layer,follow,rate,life
   CHỐNG KẸT HIỆU ỨNG: mặc định mọi hiệu ứng là one-shot, chạy hết khung là tự xóa.
   Cờ loop trong manifest PVFX KHÔNG được tự áp dụng (159/453 hiệu ứng mang cờ
   này, áp mặc định sẽ đọng vệt khắp bản đồ không tan). Chỉ lặp khi gọi rõ
   loop:true và luôn kèm thời gian sống; mọi hiệu ứng đều có trần tuổi thọ. */
const FX_MAX=200,FX_MAX_LIFE=4;
function fx(id,x,y,opts){
 if(!PV.ready||!id)return null;
 const e=PV.byId[id];if(!e)return null;
 opts=opts||{};
 const tier=opts.tier||"lit";
 ensureAtlas(PV.cats[e.cat],tier);
 /* trần số hiệu ứng cùng lúc: vượt trần xóa cũ nhất (giữ hiệu ứng gắn đạn) */
 const fxMax=(typeof graphicsLevel==="function")?graphicsLevel().fxMax:FX_MAX;
 while(fxInstances.length>=fxMax){
  const idx=fxInstances.findIndex(f=>!f.follow);
  fxInstances.splice(idx>=0?idx:0,1);
 }
 const dur=fxDuration(e,tier);
 const loop=opts.loop===true;
 const life=Math.min(opts.life||(loop?Math.min(dur*2,2.5):dur),FX_MAX_LIFE);
 const inst={e,tier,x,y,t:0,scale:opts.scale||1,flip:opts.flip?-1:1,rot:opts.rot||0,
  alpha:opts.alpha==null?1:opts.alpha,loop,
  layer:opts.layer||1,follow:opts.follow||null,rate:opts.rate||1,life,dead:false};
 fxInstances.push(inst);return inst;
}
function fxPool(pool,x,y,opts){return fx(fxPick(pool),x,y,opts)}
function fxDuration(e,tier){const fr=e&&e[tier];return fr&&fr.length?fr.reduce((s,f)=>s+f[6],0)/1000:0}
function updateFx(dt){
 for(const f of fxInstances){
  f.t+=dt*f.rate;
  if(f.follow){
   /* mục tiêu gắn kèm chết/bị phá thì hiệu ứng xóa theo */
   if(f.follow.dead||f.follow.alive===false){f.dead=true;continue}
   f.x=f.follow.x;f.y=f.follow.y-(f.follow.fxDy||0);
  }
  if(f.t>=f.life)f.dead=true;
 }
 fxInstances=fxInstances.filter(f=>!f.dead);
}
function drawFx(ctx,layer){
 for(const f of fxInstances){
  if(f.layer!==layer)continue;
  const e=f.e,frames=e[f.tier];
  if(!frames||!frames.length)continue;
  const atlas=PV.atlases[PV.cats[e.cat]+"-"+f.tier];
  if(!atlas||!atlas.loaded)continue;
  /* thời lượng + mốc khung đệm sẵn trên instance (0.1.19),
     không cộng dồn lại mỗi khung cho từng hiệu ứng */
  if(f._dur==null){
   f._dur=0;f._starts=frames.map(fr=>{const s=f._dur;f._dur+=fr[6];return s});
  }
  let ms=f.t*1000;const dur=f._dur;
  if(f.loop)ms=ms%dur;else if(ms>=dur)ms=dur-1;
  let fr=frames[frames.length-1];
  for(let i=0;i<frames.length;i++)
   if(ms<f._starts[i]+frames[i][6]){fr=frames[i];break}
  const w=fr[2]*f.scale,h=fr[3]*f.scale;
  const remain=f.life-f.t;
  const alpha=f.alpha*(remain<0.3?Math.max(0,remain/0.3):1);
  if(!f.rot&&f.flip===1){
   /* đường nhanh: không save/translate/scale */
   const prevAlpha=ctx.globalAlpha;
   ctx.globalAlpha=prevAlpha*alpha;
   ctx.drawImage(atlas.img,fr[0],fr[1],fr[2],fr[3],
    f.x-fr[4]*f.scale,f.y-fr[5]*f.scale,w,h);
   ctx.globalAlpha=prevAlpha;
   continue;
  }
  ctx.save();
  ctx.globalAlpha*=alpha;
  ctx.translate(f.x,f.y);
  if(f.rot)ctx.rotate(f.rot);
  ctx.scale(f.flip,1);
  ctx.drawImage(atlas.img,fr[0],fr[1],fr[2],fr[3],-fr[4]*f.scale,-fr[5]*f.scale,w,h);
  ctx.restore();
 }
}
/* Vẽ 1 khung hình hiệu ứng vào canvas icon (skill/thẻ) */
function drawFxIcon(canvas,id,scale){
 if(!PV.ready)return;
 const e=PV.byId[id];if(!e)return;
 const atlas=ensureAtlas(PV.cats[e.cat],"lit");
 const frames=e.lit;if(!frames||!frames.length)return;
 let fr=frames[0];for(const c of frames)if(c[2]*c[3]>fr[2]*fr[3])fr=c;
 const draw=()=>{
  const c=canvas.getContext("2d");c.imageSmoothingEnabled=false;
  c.clearRect(0,0,canvas.width,canvas.height);
  const s=Math.min(canvas.width/fr[2],canvas.height/fr[3])*(scale||1.15);
  c.drawImage(atlas.img,fr[0],fr[1],fr[2],fr[3],
   (canvas.width-fr[2]*s)/2,(canvas.height-fr[3]*s)/2,fr[2]*s,fr[3]*s);
 };
 if(atlas.loaded)draw();else atlas.img.addEventListener("load",draw,{once:true});
}

