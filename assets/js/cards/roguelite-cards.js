/* ============================================================
   11-cards-towers-minions.js: Thẻ roguelite, xây/nâng/phá tháp phụ, gọi tướng, áp thẻ
   Game Tháp Nâng Cấp · module classic script, nạp theo thứ tự số
   ============================================================ */
"use strict";
/* ---------------- THẺ ROGUELITE ---------------- */
/* Trọng số thẻ đơn vị MỚI theo chỉ số May Mắn (nút Rương May
   Mắn, 0–10 cấp trong Chơi Thua Vào Đây): chưa có May Mắn thì
   Hiếm chỉ còn x0,25 và Sử thi/Huyền thoại chỉ còn x0,10
   trọng số gốc, tăng dần tới x1 ở May Mắn 10/10. Thẻ nâng
   cấp đơn vị đã có giữ nguyên trọng số. Nhờ vậy thẻ khởi đầu
   ở May Mắn 0: tháp Sử thi ~3,4%, Tướng Sử thi ~1,7%, có ít
   nhất một Sử thi ~5,0% (trước đây 20,5% / 10,3% / 28,7%). */
function unitCardWeight(def,cur){
 const base=unitTier(def).weight;
 if(cur)return base;
 const luck=chestLuckLevel()/10,key=unitTierKey(def);
 if(key==="rare")return base*(0.25+0.75*luck);
 if(key==="epic"||key==="legend"||key==="mythic")return base*(0.10+0.90*luck);
 return base;
}
function towerCardOptions(){
 const owned=Object.keys(G.towers).length;
 /* THÁP ĐÃ VỠ KHÔNG BAO GIỜ RA THẺ THÁP THƯỜNG (0.1.93,
    sửa lỗi nặng Ngài báo): tháp vỡ bị xóa khỏi G.towers nên
    trước đây bị coi là tháp chưa có, thẻ xây mới Lv1-2 (cấp
    cộng của rương) xuất hiện ở mọi rương/lượt chọn, xây lại
    mất sạch cấp cũ và lách luật khôi phục. Tháp vỡ chỉ được
    dựng lại bằng thẻ khôi phục đúng bậc rương (hoặc Tháp Hồi
    Phục Lv10), đúng cấp xây lại của nó. */
 const brokenIds=new Set((G.brokenTowers||[])
  .filter(b=>!G.towers[b.def.id]).map(b=>b.def.id));
 /* full slot tháp: không còn thẻ tháp mới, chỉ nâng cấp tháp cũ */
 return TOWERS.filter(t=>!brokenIds.has(t.id)&&
  G.towerUnlocks.includes(t.id)&&
  (G.towers[t.id]?G.towers[t.id].level<TOWER_MAX_LEVEL:owned<G.slots))
 .map(t=>{
  const cur=G.towers[t.id]?G.towers[t.id].level:0;
  const evolving=cur===TOWER_MAX_LEVEL-1;
  const evoLv=cur===9?10:0; /* chỉ Tiến hoá Lv10, không mốc Lv5 */
  return{
  kind:"tower",def:t,level:cur,baseTier:unitTier(t).minTier,
  /* bậc thẻ tối thiểu = đúng phân cấp, cả thẻ mới lẫn nâng
     cấp: Sử thi luôn tím+, Huyền thoại luôn vàng+ */
  weight:unitCardWeight(t,cur),minTier:unitTier(t).minTier,
  /* phẩm chất thẻ theo phân cấp tháp: Cung/Pháo Thường,
     Băng/Sét/Độc/Lửa Hiếm, Địa Chấn/Hố Đen/Ánh Sáng/Hồi
     Phục Sử thi, cả thẻ mới lẫn nâng cấp. */
  rarity:unitTierKey(t),
  /* cấp của đơn vị ngay cạnh tên: Tháp Độc Lv3 */
  title:evoLv?tr("CARD_TOWER_EVO_TITLE",{lv:evoLv,
    name:evoLv===10&&t.evo?t.evo.name:t.name,cur:cur,next:cur+1})
   :cur?tr("CARD_TOWER_UP_TITLE",{name:t.name,cur:cur,next:cur+1})
   :tr("CARD_TOWER_NEW_TITLE",{name:t.name}),
  tag:evoLv?tr("CARD_TAG_TOWER_EVO",{lv:evoLv,tier:unitTier(t).name})
   :cur?tr("CARD_TAG_TOWER_UP",{tier:unitTier(t).name})
   :tr("CARD_TAG_TOWER_NEW",{tier:unitTier(t).name}),
  desc:t.desc+(evoLv===10&&t.evo?tr("CARD_DESC_EVO10",
     {name:t.evo.name,desc:t.evo.desc}):""),
  lvText:"",
  icon:t.icon,
  };
 });
}
function minionCardOptions(){
 const ownedM=Object.keys(G.minions).length;
 return MINIONS.filter(m=>{
  if(!G.minionUnlocks.includes(m.id))return false;
  /* full slot Tướng: không còn thẻ Tướng mới, chỉ nâng Tướng cũ */
  if(!G.minions[m.id]&&ownedM>=G.minionCap)return false;
  /* Tướng đã tiến hoá (cấp 11) không nâng thêm được nữa */
  if(G.minions[m.id]&&G.minions[m.id].level>=minionMaxLevel())return false;
  if(m.rare&&!G.minions[m.id]&&(G.level<4&&G.wave<3))return false;
  return true;
 }).map(m=>{
  const cur=G.minions[m.id]?G.minions[m.id].level:0;
  const evolving=cur===minionMaxLevel()-1;
  const evoLv=!evolving&&cur===9?10:0;
  const pct=cur?minionNextUpgradeAdded(cur):0;
  const totalPct=cur?minionAddedPercentTotal(cur+1):0;
  return{
  kind:"minion",def:m,level:cur,baseTier:unitTier(m).minTier,
  /* bậc thẻ tối thiểu = đúng phân cấp: Golem/Mục Sư Sử thi
     luôn tím+ (Rồng Con Sử thi cấp 3 cũng vậy) */
  minTier:unitTier(m).minTier,
  exclusive:evolving?4:0,
  /* phẩm chất thẻ theo phân cấp Tướng: Kiếm Sĩ/Khiên Binh/
     Cung Thủ Thường, Pháp Sư Lửa/Pháp Sư Băng/Sát Thủ/Kỵ Sĩ
     Hiếm, Mục Sư/Golem/Rồng Con Sử thi, cả thẻ gọi mới lẫn
     nâng cấp. Mục Sư không phải Thường. */
  rarity:evolving&&unitTierKey(m)!=="mythic"?"legend":unitTierKey(m),
  /* cấp của Tướng ngay cạnh tên: Kiếm Sĩ Lv5 */
  title:evolving?tr("CARD_HERO_EVO_TITLE",
    {name:m.name,cur:cur,next:cur+1})
   :evoLv?tr("CARD_TOWER_EVO_TITLE",{lv:evoLv,name:m.name,
     cur:cur,next:cur+1})
   :cur?tr("CARD_TOWER_UP_TITLE",{name:m.name,cur:cur,next:cur+1})
   :tr("CARD_HERO_CALL_TITLE",{name:m.name}),
  tag:evolving?tr("CARD_TAG_HERO_EVO",{tier:unitTier(m).name})
   :evoLv?tr("CARD_TAG_HERO_EVOLUTION",
     {lv:evoLv,tier:unitTier(m).name})
   :cur?tr("CARD_TAG_HERO_UP",{tier:unitTier(m).name})
   :tr("CARD_TAG_HERO_NEW",{tier:unitTier(m).name}),
  desc:evolving&&m.evo?(m.evo.name+": "+m.evo.desc)
   :evoLv?(m.desc+tr("CARD_DESC_HERO_EVO",{lv:evoLv}))
   :m.desc,
  lvText:"",
  icon:m.icon,weight:unitCardWeight(m,cur),
  };
 });
}
/* ----- KHÔI PHỤC THÁP VỠ (đúng bậc rương; bỏ qua thì giảm cấp,
   0.1.46 Ngài chốt) -----
   Tháp vỡ thì bật cờ chờ khôi phục (G.restorePending), KHÔNG
   chèn thẻ vào rương đang để dành. Chỉ rương ĐÚNG BẬC của tháp
   vỡ mới có thẻ khôi phục: tháp Thường -> rương Thường, tháp
   Hiếm -> rương Hiếm, tháp Sử thi -> rương Sử thi, Huyền
   thoại -> Huyền thoại, Thần thoại -> Thần thoại. Rương
   thấp hơn hay cao hơn đều KHÔNG khôi phục được, lượt chọn
   thẻ không phải rương (khởi đầu/trước Boss) cũng không.
   LẦN ĐẦU rương đúng bậc mở sau khi tháp vỡ: chắc chắn có thẻ
   khôi phục đúng nguyên trạng cấp/chỉ số/ô cũ. Nếu người chơi
   KHÔNG chọn khôi phục ở lần đầu (chọn thẻ khác trong đúng
   rương đã gắn thẻ; ẩn rương để dành không tính bỏ qua) thì
   các rương đúng bậc tiếp theo KHÔNG còn chắc chắn nữa: mỗi
   rương quay tỉ lệ xuất hiện thẻ xây lại ở cấp thấp hơn cấp
   trước đó 1 cấp: bỏ qua 1 lần: 50% cơ hội, xây lại Lv-1;
   bỏ qua 2 lần: 40%, Lv-2; bỏ qua 3 lần: 30%, Lv-3; từ bỏ
   qua 4 lần trở đi: 20%, tiếp tục -1 cấp mỗi lần bỏ qua,
   tối thiểu Lv1. Quay trượt ở một rương không giảm cấp thêm
   (chỉ bỏ qua thẻ đã hiện mới giảm), và mỗi rương chỉ quay
   đúng một lần cho mỗi tháp vỡ, ẩn/mở lại rương đó không quay
   lại. Khôi phục xong mà hết tháp vỡ thì xóa cờ chờ; còn tháp
   vỡ khác thì cờ chờ tiếp cho rương đúng bậc của tháp đó.
   Từ 2 tháp vỡ CÙNG bậc cùng đủ điều kiện xuất hiện ở rương
   đó trở lên: 35% xuất hiện thêm thẻ khôi phục toàn bộ các
   tháp đó, từng tháp theo cấp xây lại của riêng nó. */
const RESTORE_ALL_CHANCE=0.35;
function restoreTierForDef(def){return unitTier(def).minTier}
function restoreDeclines(b){
 return Math.max(0,Math.floor((b&&b.restoreDeclines)||0));
}
function restoreRebuildLevel(b){
 return Math.max(1,((b&&b.level)||1)-restoreDeclines(b));
}
function restoreChanceForDeclines(declines){
 const d=Math.max(0,Math.floor(declines||0));
 return d===0?1:Math.max(20,60-10*d)/100;
}
function restoreOfferChance(b){
 return restoreChanceForDeclines(restoreDeclines(b));
}
/* Tháp vỡ có được hiện thẻ ở đúng rương này không: lần đầu
   chắc chắn; đã bỏ qua thì quay tỉ lệ MỘT lần cho rương này
   (ghi lại trên tháp vỡ, mở lại cùng rương dùng kết quả cũ). */
function restoreEligibleForChest(b,offerKey){
 if(restoreDeclines(b)===0)return true;
 if(offerKey&&b.restoreChanceChest===offerKey)
  return !!b.restoreChancePassed;
 const passed=Math.random()<restoreOfferChance(b);
 if(offerKey){
  b.restoreChanceChest=offerKey;
  b.restoreChancePassed=passed;
 }
 return passed;
}
function restoreCardOptions(chestTier,offerKey){
 if(!chestTier)return[];
 /* HẾT Ô TRỐNG THÌ KHÔNG HIỆN THẺ KHÔI PHỤC (0.1.93): trước
    đây vẫn hiện, bấm chọn restoreTower không có ô để dựng,
    mất lượt mà tháp vẫn vỡ nên rương sau lại hiện khôi phục
    tiếp. Cờ chờ giữ nguyên, có ô trống thì rương đúng bậc
    kế tiếp hiện thẻ như thường, không tính bỏ qua. */
 const freeCount=freeSlots().length;
 if(freeCount<1)return[];
 const broken=(G.brokenTowers||[]).filter(b=>!G.towers[b.def.id]);
 const matching=broken.filter(b=>restoreTierForDef(b.def)===chestTier);
 if(!matching.length)return[];
 /* chỉ tháp đủ điều kiện ở rương này mới vào thẻ: lần đầu
    chắc chắn, đã bỏ qua phải quay trúng tỉ lệ của rương này */
 const eligible=matching.filter(b=>
  restoreEligibleForChest(b,offerKey));
 if(!eligible.length)return[];
 const first=eligible[0],tierName=unitTier(first.def).name;
 const firstLv=restoreRebuildLevel(first);
 const firstDeclines=restoreDeclines(first);
 const out=[{kind:"restore",def:first.def,level:firstLv,broken:first,
  offeredIds:[first.def.id],
  /* phẩm chất theo đúng tháp vỡ (rương đúng bậc nên trùng
     bậc rương, nhưng nguồn phẩm chất là tháp, không phải rương) */
  rarity:unitTierKey(first.def),tier:chestTier,baseTier:chestTier,
  title:tr("CARD_RESTORE_TITLE_LV",
   {name:first.def.name,lv:firstLv}),
  tag:tr("CARD_TAG_RESTORE",{tier:tierName}),
  desc:tr("CARD_RESTORE_DESC_FRESH",
     {name:first.def.name,lv:firstLv}),
  lvText:"",icon:first.def.icon}];
 /* thẻ khôi phục nhiều tháp chỉ gồm đúng số tháp dựng được
    với số ô trống hiện có, không hứa dựng cả 3 tháp khi chỉ
    còn 1 ô rồi dựng thiếu, phần còn lại lại hiện khôi phục */
 const allList=eligible.slice(0,freeCount);
 if(allList.length>=2&&Math.random()<RESTORE_ALL_CHANCE){
  out.push({kind:"restoreAll",def:first.def,level:firstLv,
   brokenList:allList,
   offeredIds:allList.map(b=>b.def.id),
   rarity:unitTierKey(first.def),
   tier:chestTier,baseTier:chestTier,
   title:allList.length===broken.length
    ?tr("CARD_RESTORE_ALL_TITLE")
    :tr("CARD_RESTORE_N_TITLE",
      {n:allList.length,tier:tierName}),
   tag:tr("CARD_TAG_RESTORE_ALL",{tier:tierName}),
   desc:tr("CARD_RESTORE_ALL_DESC",{n:allList.length,
    tier:tierName,list:allList.map(b=>b.def.name+" Lv"+
     restoreRebuildLevel(b)).join(", ")}),
   lvText:"",icon:first.def.icon});
 }
 return out;
}
/* Chèn thẻ khôi phục vào bộ thẻ của rương ĐÚNG BẬC sắp mở,
   thay thẻ cuối cùng. Bậc thẻ khôi phục bằng đúng bậc rương
   và đúng phân cấp tháp, không nâng/hạ bậc rương. Đã bỏ qua
   khôi phục thì thẻ chỉ chèn khi quay trúng tỉ lệ của đúng
   rương này (restoreEligibleForChest). */
function injectRestoreOptions(options,chestTier,offerKey){
 if(!options||!options.length)return options;
 if(options.some(c=>c.kind==="restore"||c.kind==="restoreAll"))
  return options;
 const restore=restoreCardOptions(chestTier,offerKey);
 if(!restore.length)return options;
 /* giữ thẻ bậc cao nhất của rương, thẻ khôi phục thay thẻ còn lại */
 const hero=options.reduce((a,c)=>(c.tier||1)>(a.tier||1)?c:a,options[0]);
 const rest=options.filter(c=>c!==hero);
 const out=[hero,...rest.slice(0,Math.max(0,2-restore.length)),...restore];
 return out.slice(0,3);
}
function restorePendingBroken(){
 return (G&&G.brokenTowers||[]).filter(b=>!G.towers[b.def.id]);
}
/* ĐỒNG BỘ TRẠNG THÁI KHÔI PHỤC SAU MỌI ĐƯỜNG DỰNG LẠI THÁP
   (0.1.93): thẻ khôi phục, Tháp Hồi Phục Lv10 tự khôi phục
   hay bất kỳ đường nào dựng lại tháp đều qua đây. Tháp đã
   dựng lại bị xóa khỏi danh sách vỡ; hết tháp vỡ thì xóa cờ
   chờ và gắn kết rương; tháp vừa dựng lại đúng là tháp đã
   hiện thẻ ở rương đang gắn kết thì gỡ gắn kết để rương để
   dành chứa thẻ cũ không còn hiệu lực và tháp vỡ còn lại
   được gắn vào rương đúng bậc kế tiếp. Trước đây chỉ chọn
   thẻ khôi phục mới dọn cờ, tự khôi phục xong cờ chờ và thẻ
   cũ trong rương để dành vẫn còn nên khôi phục xong vẫn
   hiện khôi phục. */
function syncRestoreState(restoredId){
 if(!G)return;
 G.brokenTowers=(G.brokenTowers||[])
  .filter(b=>!G.towers[b.def.id]);
 G.restorePending=G.brokenTowers.length>0;
 if(!G.restorePending||(restoredId&&
  (G.restoreOfferedIds||[]).includes(restoredId))){
  G.restoreOfferChest=null;G.restoreOfferedIds=[];
 }
}
/* Gắn thẻ khôi phục vào ĐÚNG một rương đúng bậc đang mở đầu
   tiên sau khi tháp vỡ. chestTier=null (lượt chọn không phải
   rương) thì tuyệt đối không gắn. Rương khác bậc mở trước
   quay bình thường, không tiêu cờ chờ. Đã gắn cho một rương
   đúng bậc đang để dành thì mọi rương mở sau quay bình
   thường, không còn cảnh để dành 3 rương thì cả 3 đều có
   khôi phục. Đã bỏ qua khôi phục mà quay trượt tỉ lệ ở rương
   này thì rương quay bình thường, không gắn kết, rương đúng
   bậc kế tiếp quay tỉ lệ mới. */
function offerRestoreIfPending(options,chestTier,offerKey){
 if(!G||!G.restorePending||!options||!options.length)return options;
 if(!chestTier)return options;
 if(G.restoreOfferChest&&G.restoreOfferChest!==offerKey)return options;
 if(!restorePendingBroken().length){
  G.restorePending=false;G.restoreOfferChest=null;
  G.restoreOfferedIds=[];return options;
 }
 const out=injectRestoreOptions(options,chestTier,offerKey);
 const restoreCards=out.filter(c=>
  c.kind==="restore"||c.kind==="restoreAll");
 if(restoreCards.length){
  G.restoreOfferChest=offerKey;
  /* ghi nhớ đúng các tháp đã được hiện thẻ ở rương này để
     chọn thẻ khác mới tính bỏ qua cho các tháp đó */
  G.restoreOfferedIds=[...new Set(restoreCards.flatMap(c=>
   c.offeredIds||(c.kind==="restoreAll"
    ?(c.brokenList||[]).map(b=>b.def.id):[c.def.id])))];
 }
 return out;
}
/* THẺ CŨ HẾT HIỆU LỰC TRONG RƯƠNG XẾP HÀNG/ĐỂ DÀNH (0.1.93
   rà toàn bộ): rương bốc thẻ từ trước nên bộ thẻ có thể cũ
   so với trận hiện tại. Các thẻ chết phải thay bằng thẻ
   thường mới ĐÚNG BẬC RƯƠNG trước khi hiện, không để người
   chơi chọn phải thẻ chết mất lượt:
   - thẻ khôi phục: tháp đã dựng lại, sai bậc rương, hết ô
     trống, hoặc thẻ gắn với lần vỡ CŨ (tháp đã khôi phục
     rồi vỡ lại, cấp xây lại trên thẻ không còn đúng);
   - thẻ khôi phục nhiều tháp: bất kỳ tháp nào trong danh
     sách hết hiệu lực, hoặc số tháp vượt số ô trống;
   - thẻ tháp thường của tháp ĐANG VỠ (xây lại Lv1-2 lách
     khôi phục), thẻ nâng cấp của tháp không còn sở hữu,
     thẻ xây mới của tháp đã sở hữu, thẻ xây mới khi hết ô.
   Hết thẻ thay thế thì BỎ thẻ chết khỏi bộ thẻ, tuyệt đối
   không giữ lại thẻ khôi phục chết như trước. Thẻ khôi phục
   bị gỡ khỏi đúng rương đang gắn kết thì gỡ luôn gắn kết:
   chọn thẻ khác trong rương đó không bị tính bỏ qua khôi
   phục (thẻ có hiện đâu mà bỏ qua), tháp vỡ chờ rương đúng
   bậc kế tiếp. */
function sanitizeStaleRestoreOptions(options,context,chestTier){
 if(!G||!options||!options.length)return options;
 const brokenById=new Map(restorePendingBroken()
  .map(b=>[b.def.id,b]));
 const freeCount=freeSlots().length;
 const stale=c=>{
  if(c.kind==="restore"){
   const cur=brokenById.get(c.def.id);
   return !chestTier||c.tier!==chestTier||!cur||
    cur!==c.broken||freeCount<1||
    c.level!==restoreRebuildLevel(cur);
  }
  if(c.kind==="restoreAll"){
   const list=c.brokenList||[];
   return !chestTier||c.tier!==chestTier||!list.length||
    list.length>freeCount||
    list.some(b=>brokenById.get(b.def.id)!==b);
  }
  if(c.kind==="power"){
   /* thẻ sức mạnh đã chọn đủ lượt tối đa (0.2.4) hoặc 4005
      chưa mở Thần Thông mà còn nằm trong bộ thẻ đã hiện: thẻ chết,
      thay bằng thẻ mới đúng bậc rương */
   if(!powerCardEligible(c.def))return true;
  }
  if(c.kind==="tower"){
   if(brokenById.has(c.def.id))return true;
   const owned=!!G.towers[c.def.id];
   if(c.level>0&&!owned)return true;
   if(!c.level&&owned)return true;
   if(!c.level&&!owned&&freeCount<1)return true;
  }
  return false;
 };
 if(!options.some(stale)){syncRestoreState();return options}
 const removedRestore=options.some(c=>
  (c.kind==="restore"||c.kind==="restoreAll")&&stale(c));
 const need=options.filter(stale).length;
 const used=new Set(options.filter(c=>!stale(c))
  .map(c=>c.kind+":"+c.def.id));
 const fresh=[];
 /* bốc thẻ thay thế đúng bậc rương; thẻ Nam Châm lọt vào
    bộ bốc thử không tính lần xuất hiện vì không hiện ra */
 const magnetOffersBefore=G.magnetCardOffers||0;
 for(let attempt=0;attempt<10&&fresh.length<need;attempt++){
  makeCardOptions(context||"normal",chestTier||undefined)
   .forEach(c=>{
    const key=c.kind+":"+c.def.id;
    if(c.kind==="restore"||c.kind==="restoreAll")return;
    if(c.kind==="power"&&c.def.key==="magnet")return;
    if(used.has(key)||stale(c))return;
    used.add(key);fresh.push(c);
   });
 }
 G.magnetCardOffers=magnetOffersBefore;
 /* thẻ cũ bị thay mà làm mất thẻ cao nhất thì thẻ thay thế
    bậc cao nhất vào trước, tên rương không lệch thẻ thật */
 if(chestTier&&!options.some(c=>!stale(c)&&cardTierIndex(c)>=chestTier))
  fresh.sort((a,b)=>cardTierIndex(b)-cardTierIndex(a));
 let fi=0;
 const out=[];
 options.forEach(c=>{
  if(!stale(c))out.push(c);
  else if(fi<fresh.length)out.push(fresh[fi++]);
 });
 if(removedRestore&&G.restoreOfferChest&&
  (G.restoreOfferChest===G.openChest||
   (G.restoreOfferChest==="immediate"&&!G.openChest))){
  G.restoreOfferChest=null;G.restoreOfferedIds=[];
 }
 syncRestoreState();
 return out;
}
/* Sau mỗi lần chọn thẻ: chọn từ đúng rương đã gắn thẻ khôi
   phục mà chọn thẻ KHÁC thì các tháp đã hiện thẻ ở rương đó
   tính một lần bỏ qua (0.1.46): lần hiện sau cấp xây lại
   giảm 1 và chỉ còn tỉ lệ xuất hiện ở rương đúng bậc.
   Chọn khôi phục một tháp trong khi còn tháp vỡ khác thì các
   tháp còn lại không bị tính bỏ qua. Ẩn rương để dành không
   qua hàm này nên không tính bỏ qua. Hết tháp vỡ thì xóa cờ
   chờ và mọi gắn kết còn sót. */
function settleRestoreAfterPick(card){
 if(!G||!card)return;
 const isOfferPick=G.restoreOfferChest==="immediate"?!G.openChest:
  !!G.restoreOfferChest&&G.restoreOfferChest===G.openChest;
 if(isOfferPick){
  if(card.kind!=="restore"&&card.kind!=="restoreAll"){
   const offered=new Set(G.restoreOfferedIds||[]);
   restorePendingBroken().forEach(b=>{
    if(offered.has(b.def.id)){
     b.restoreDeclines=restoreDeclines(b)+1;
     b.restoreChanceChest=null;
     b.restoreChancePassed=false;
    }
   });
  }
  G.restoreOfferChest=null;G.restoreOfferedIds=[];
 }
 /* hết tháp vỡ thì xóa sạch cờ/gắn kết, còn tháp vỡ khác
    thì cờ chờ tiếp cho rương đúng bậc của tháp đó */
 syncRestoreState();
}
/* THẺ NAM CHÂM TRONG TRẬN (0.1.39, Ngài chốt): rank Hiếm.
   Mỗi trận thẻ chỉ XUẤT HIỆN tối đa bằng 5 trừ số lần đã nâng
   Nam Châm ở cây kỹ năng: cây cấp 5 thì không còn xuất hiện
   nữa, cây cấp 4 thì cao lắm xuất hiện đúng 1 lần nữa là hết
   (dù lần đó có chọn thẻ hay không), cây cấp 0 tối đa 5 lần.
   Đã đạt cấp nam châm 5 trong trận (nhờ thẻ cộng nhiều cấp)
   cũng không xuất hiện thêm. Số lần xuất hiện tính ngay lúc
   bộ thẻ được bốc lúc mở rương, nên tổng số
   lần người chơi nhìn thấy không bao giờ vượt ngân sách này. */
function magnetTreeLevel(){
 const lv=(typeof skillLv==="function")?skillLv("n002")
  :(typeof statLv==="function"?statLv("magnet"):0);
 return clamp(Math.floor(lv||0),0,5);
}
function magnetCardBudget(){return Math.max(0,5-magnetTreeLevel())}
function magnetCardOffers(){
 return G?Math.max(0,Math.floor(G.magnetCardOffers||0)):0;
}
function magnetCardRemaining(){
 return Math.max(0,magnetCardBudget()-magnetCardOffers());
}
function magnetCardEligible(){
 return magnetCardRemaining()>0&&magnetLevel()<5;
}
/* ----- GIỚI HẠN CHỌN THẺ SỨC MẠNH TRONG 1 TRẬN (0.2.4) -----
   Ngài chốt: thẻ 4001-4023 chỉ chọn tối đa maxPicks lần/trận
   (mặc định 3, ngoại lệ ghi trong POWER_CARDS). Đếm theo LƯỢT
   CHỌN trong G.powerCardPicks: mở từ rương xịn cộng +2/+3 cấp
   vẫn chỉ tính đúng 1 lượt. Đủ lượt thì thẻ không còn xuất
   hiện trong bất kỳ bộ bốc nào nữa. 4005 Thần Thông Mạnh Hơn
   chỉ xuất hiện khi đã MỞ ít nhất 1 Thần Thông (nút mở ô
   401/402/405/407); chưa mở ô nào thì không bao giờ ra. */
function powerCardPickCount(def){
 return G&&G.powerCardPicks?Math.max(0,Math.floor(G.powerCardPicks[def.id]||0)):0;
}
function powerCardMaxed(def){
 return !!(def&&def.maxPicks&&powerCardPickCount(def)>=def.maxPicks);
}
function thanThongUnlockedCount(){
 /* 0.2.27: nhánh Thần Thông đã xóa khỏi cây; Thiên Kiếp
    là ô Thần Thông mặc định mở nên thẻ 4005 vẫn xuất hiện */
 return 1;
}
function powerCardEligible(c){
 if(powerCardMaxed(c))return false;
 /* Nam Châm Hiếm giữ ngân sách xuất hiện cũ; Nam Châm Cơ
    Bản Thường cộng nửa cấp nên chỉ cần chưa đạt cấp 5 và
    không ăn ngân sách của thẻ Hiếm. */
 if(c.key==="magnet"&&c.powerScale){
  if(magnetLevel()>=5)return false;
 }else if(c.key==="magnet"&&!magnetCardEligible())return false;
 if(c.key==="castleBow"&&!(typeof castleBowUnlocked==="function"&&castleBowUnlocked()))return false;
 if(c.key==="skillDmg"&&thanThongUnlockedCount()<1)return false;
 return true;
}
function powerCardOptions(){
 return POWER_CARDS.filter(powerCardEligible)
 .map(c=>{
  /* thẻ nâng đơn vị/bẫy hiện cấp hiện tại ngay cạnh tên;
     chữ mô tả bẫy chỉ hiện trên thẻ, bản đồ chỉ có dải màu */
  let title=c.name,lvText="",desc=c.desc,tag=tr("CARD_TAG_POWER");
  if(c.key==="trap"){
   const placed=placedTrapSectors(c.val);
   const totalPlaced=placedTrapSectors().length;
   const trapFull=totalPlaced>=TRAP_MAX_PLACED;
   const lowLv=placed.length?Math.min(...placed.map(p=>p.level)):1;
   if(placed.length){
    /* thẻ nâng cấp trực tiếp: tên hiện đúng cấp cũ lên cấp mới
       của đoạn sẽ được nâng (đoạn cấp thấp nhất) */
    title=c.name+" Lv"+lowLv+" → Lv"+Math.min(5,lowLv+1);
    tag=tr("CARD_TAG_TRAP_UP");
    lvText=tr("CARD_TRAP_PLACED",{n:placed.length,
     total:totalPlaced,
     levels:placed.map(p=>p.level).join(", ")});
    desc=c.desc;
   }else if(trapFull){
    tag=tr("CARD_TAG_TRAP_FULL");
    lvText="";
    desc=c.desc;
   }else{
    tag=tr("CARD_TAG_TRAP_PLACE");
    lvText="";
   }
  }else if(c.key==="magnet"){
   const left=magnetCardRemaining();
   tag=tr("CARD_TAG_POWER");
  }else if(c.key==="castleBow"){
   const lv=G.castleBowLevel||1;
   const step=c.powerScale||1;
   title=c.name+" Lv"+fmtDecimal(lv)+" → Lv"+fmtDecimal(lv+step);
   lvText=tr("CARD_BOW_LEVEL",{a:fmtDecimal(lv),b:fmtDecimal(lv+step)});
  }
  const exclusive=c.exclusive||(c.id==="p_nova"?3:0);
  /* PHẨM CHẤT THUỘC VỀ NỘI DUNG THẺ (0.1.103, Ngài chốt):
     bẫy cố định Hiếm; chuột cơ bản/khiên thường/nâng cấp
     thường là Thường; chỉ thẻ ghi rarity trong bảng dữ liệu
     (Sét Lan, Chuột Lửa/Băng, Khiên Năng Lượng, Cung Lâu Đài,
     Nam Châm, Hồi Quang Phản Chiếu...) mới Hiếm, Sử Thi/Huyền
     Thoại/Thần Thoại theo đúng thẻ đặc biệt. baseTier/minTier
     = đúng bậc phẩm chất đó, dùng làm cổng bậc rương: thẻ
     Hiếm không bao giờ nằm trong rương Thường. */
  const powerRarity=c.key==="trap"?"rare":(c.rarity||"common");
  const powerTier={common:1,rare:2,epic:3,legend:4,mythic:5}[powerRarity]||1;
  return{
  kind:"power",def:c,rarity:powerRarity,title:title,
  tag:exclusive?tr("CARD_RARE_TIER_TAG",{n:exclusive}):tag,
  desc:desc,lvText:"",icon:c.icon,exclusive:exclusive,
  baseTier:powerTier,
  /* thẻ hiếm riêng bậc cao cũng thưa dần đầu game, nâng Rương
     May Mắn trong Chơi Thua Vào Đây mới xuất hiện nhiều hơn */
  minTier:powerTier,
  weight:(c.key==="trap"?0.55:c.rarity==="mythic"?0.04:c.rarity==="legend"?0.12:
   c.rarity==="epic"?0.35:c.rarity==="rare"?0.75:1)*
   (exclusive>=3?0.15+0.85*chestLuckLevel()/10:1),
  };
 });
}
/* ----- HỆ THẺ THEO BẬC/CẤP + PHÂN CẤP -----
   PHẨM CHẤT THUỘC VỀ TỪNG THẺ (0.1.103, Ngài chốt): viền và
   nhãn góc thẻ lấy đúng phẩm chất nội dung thẻ (đơn vị mới
   theo phân cấp từng tháp/Tướng, bẫy Hiếm cố định, thẻ đặc biệt Sử
   Thi/Huyền Thoại/Thần Thoại theo bảng dữ liệu). Rương KHÔNG
   nhuộm phẩm chất mọi thẻ thành bậc rương nữa: trước đây
   rollCardTier ghi đè rarity = bậc rương nên rương Hiếm ra
   3 thẻ đều Hiếm kể cả Tháp Cung Lv1. Rương chỉ quyết định
   (1) phân phối: pool từ Thường tới bậc rương, thẻ phẩm
   chất cao hơn bậc rương không vào bộ bốc; (2) gán bậc
   cho từng thẻ khi mở: ít nhất 1 thẻ 100% bậc rương, cấp
   cộng theo bậc gán Thường/Hiếm +1, Sử thi +2, Huyền
   thoại +3, Thần thoại +4 (xem cardGainForTier).
   card.tier là bậc phẩm chất thật của chính thẻ sau cấp
   cộng, bậc rương là card.tier cao nhất trong 3 thẻ.
   Áp dụng cho tháp, Tướng, bẫy đoạn cung, cung lâu đài và thẻ sức
   mạnh; thẻ hiếm riêng từng bậc vẫn tồn tại song song, rương
   cao không phải lúc nào cũng là cộng cấp.
   TỈ LỆ BẬC (0.1.15 giảm rương xịn đầu game): mỗi thẻ quay bậc
   theo cấp nút Rương May Mắn trong Chơi Thua Vào Đây (0–10 cấp),
   bậc rương là thẻ cao nhất trong 3 thẻ.
   Tỉ lệ mỗi thẻ đầu game (chưa nâng): Trắng 88 · Lá 10 ·
   Tím 1,6 · Vàng 0,35 · Bảy Màu 0,05 (%) → rương Trắng ~68%,
   Lá ~26%, Tím ~5,1%, Vàng ~0,7%, Bảy Màu ~0,2%.
   Tỉ lệ mỗi thẻ tối đa (Rương May Mắn cấp 10): Trắng 50 ·
   Lá 30 · Tím 13 · Vàng 5 · Bảy Màu 2 (%) → rương Trắng
   ~12,5%, Lá ~38,7%, Tím ~29,2%, Vàng ~13,7%, Bảy Màu ~5,9%.
   Mỗi cấp nút dịch tỉ lệ đều từ bảng đầu tới bảng tối đa.
   Thẻ khôi phục tháp vỡ chỉ vào rương đúng bậc tháp (0.1.41)
   và thẻ hiếm riêng giữ bậc cố định là ngoại lệ đã chốt.
   SỬA 0.1.28: nguyên nhân rương Tím ra liên tục ở May Mắn 0:
   trước đây bộ thẻ bốc trước rồi mới quay bậc từng thẻ, mà thẻ
   Sử thi/Huyền thoại bị ép bậc tối thiểu đúng phân cấp
   (minTier) và thẻ nâng cấp đơn vị Sử thi đã có giữ nguyên
   trọng số, không bị hệ số May Mắn. Chỉ cần một thẻ Sử thi
   lọt vào 3 thẻ là cả rương thành Tím, nên tỉ lệ Tím THẬT
   ~9% ngay đầu game (gấp đôi bảng 4,686% công bố) và còn cao
   hơn khi đã sở hữu tháp/Tướng Sử thi; Trắng thật chỉ ~43%
   thay vì 68,1%. Nay lúc mở mới gán bậc độc lập cho 3 thẻ
   theo tỉ lệ May Mắn, bậc cao nhất trong 3 thẻ quy định bậc
   rương, rồi chỉ thẻ có phẩm chất/thẻ hiếm riêng không vượt
   bậc đó mới được vào bộ thẻ. Không chốt bậc rương lúc rương
   xuất hiện. Riêng lượt khởi
   đầu không phải rương, giữ nguyên luật cũ (tối đa một Sử
   thi trở lên, trọng số đơn vị mới theo May Mắn).
   Thẻ khôi phục tháp vỡ không ép bậc rương: chỉ rương đúng
   bậc tháp mới được gắn thẻ (0.1.41). */
/* CÁCH MỞ RƯƠNG (Ngài chốt 24/12/2026 21:13):
   Rương tím thì bốc toàn bộ thẻ từ Thường tới Sử thi đủ
   điều kiện xuất hiện, chọn ngẫu nhiên 3 thẻ, gán ÍT NHẤT
   1 thẻ 100% Sử thi, 2 thẻ còn lại ngẫu nhiên theo tỉ lệ
   game/May Mắn. Thẻ được gán bậc nào thì cấp cộng theo
   đúng bậc gán đó: Thường +1 · Hiếm +1 · Sử thi +2 ·
   Huyền thoại +3 · Thần thoại +4, lúc đó mới vẽ khung và
   chữ phẩm chất theo bậc gán (thẻ gốc phẩm chất cao hơn
   bậc gán thì giữ khung gốc). Ví dụ thẻ Tháp Cung giá trị
   Thường được gán Sử thi thành Cung +2 cấp, khung tím chữ
   Sử thi; Khiên Năng Lượng được gán Sử thi cũng +2.
   Nếu thẻ được gán 100% Sử thi không nâng đủ +2 được, ví
   dụ Cung đang Lv9, thẻ đó KHÔNG HỢP LỆ: thử gán lần lượt
   các thẻ còn lại trong bộ 3, cả 3 đều không hợp lệ thì
   bỏ bộ đó, chọn tiếp 3 thẻ mới. Tuyệt đối không cắt cấp
   cộng xuống rồi vẫn báo đúng bậc rương. */
function cardItemTier(card){
 return clamp(card.baseTier||card.minTier||1,1,5);
}
/* Phẩm chất THẬT của thẻ, suy từ nội dung thẻ chứ không bao
   giờ từ bậc rương chứa nó: thẻ đơn vị mới, nâng cấp và
   khôi phục đều theo phân cấp đơn vị,
   bẫy cố định Hiếm, thẻ sức mạnh theo
   rarity trong bảng dữ liệu, thẻ tiến hoá Tướng giữ phẩm
   chất Huyền Thoại đã gán lúc tạo thẻ. Mọi nơi hiện viền/
   nhãn/log thẻ đều qua đây để thẻ trong bộ đã hiện cũng
   không bị nhuộm theo rương. */
function cardRarityKey(card){
 if(!card||!card.def)return (card&&card.rarity)||"common";
 let base;
 if(card.kind==="power")
  base=card.def.key==="trap"?"rare":(card.def.rarity||"common");
 /* thẻ đơn vị mới theo đúng phân cấp: Mục Sư/Golem/Rồng
    Con và tháp Địa Chấn/Hố Đen/Ánh Sáng/Hồi Phục là Sử thi,
    không ép Thường. */
 else if(card.kind==="minion"&&card.exclusive)
  base=card.rarity||"legend";
 else base=unitTierKey(card.def);
 /* KHUNG THEO BẬC ĐƯỢC GÁN KHI MỞ RƯƠNG (Ngài chốt
    24/12/2026 21:13): thẻ chưa gán bậc hiện phẩm chất gốc;
    thẻ đã gán hiện đúng bậc gán, trừ thẻ gốc cao hơn bậc
    gán thì giữ gốc. card.tier là bậc khung thật đã chốt
    lúc gán, không suy ngược từ cấp cộng nữa vì thẻ Thường
    gán Hiếm và gán Thường đều +1 nhưng khung khác nhau. */
 const order=["common","rare","epic","legend","mythic"];
 if(card.tier)return order[clamp(Math.floor(card.tier),1,5)-1];
 return order.includes(base)?base:"common";
}
/* cấp cộng theo bậc ĐƯỢC GÁN: Thường/Hiếm +1, Sử thi +2,
   Huyền thoại +3, Thần thoại +4 (Cung Thường gán Sử thi
   thành +2, Khiên Hiếm gán Sử thi thành +2) */
function cardGainForTier(cardTier,itemTier){
 return Math.max(1,clamp(Math.floor(cardTier||1),1,5)-1);
}
function cardTierIndex(card){
 const order=["common","rare","epic","legend","mythic"];
 return Math.max(1,order.indexOf(cardRarityKey(card))+1);
}
function cardBaseTierIndex(card){
 const tier=card.tier,gain=card.gain;
 delete card.tier;card.gain=1;
 const base=cardTierIndex(card);
 if(tier!=null)card.tier=tier;card.gain=gain;return base;
}
/* trần cấp cộng thật của thẻ: đơn vị không vượt cấp tối đa,
   bẫy và nam châm không vượt cấp 5. Dùng cả khi chọn thẻ
   cao nhất quy định bậc rương, tránh thẻ bị trần cấp làm
   rương Huyền thoại chỉ còn thẻ Sử thi như lỗi Ngài chụp. */
function cardGainCap(card){
 if(card.kind==="tower")
  return Math.max(1,TOWER_MAX_LEVEL-(card.level||0));
 if(card.kind==="minion")
  return Math.max(1,minionMaxLevel()-(card.level||0));
 if(card.kind==="power"&&card.def.key==="trap"){
  const placed=placedTrapSectors(card.def.val);
  const curMax=placed.length?Math.max(...placed.map(x=>x.level)):0;
  return Math.max(1,5-curMax);
 }
 if(card.kind==="power"&&card.def.key==="magnet"){
  const scale=card.def.powerScale||1;
  const progress=(typeof magnetTreeLevel==="function"?magnetTreeLevel():0)+
   (G&&G.cardMul?(G.cardMul.magnetXpPicks||0):0);
  return Math.max(1,Math.ceil(Math.max(0,5-progress)/scale));
 }
 return Infinity;
}
/* THẺ CÓ HỢP LỆ VỚI BẬC ĐƯỢC GÁN KHÔNG (Ngài chốt
   24/12/2026 21:13): phải nâng đủ trọn cấp cộng của bậc
   gán. Cung Lv9 gán Sử thi cần +2, vượt Lv10 nên không
   hợp lệ, phải pick thẻ khác, không cắt xuống +1. Thẻ
   tiến hoá Tướng Lv10 lên Lv11 là thẻ Huyền thoại cố định
   +1, hợp lệ khi gán Huyền thoại/Thần thoại. */
function cardValidForAssignedTier(card,assignedTier){
 const assigned=clamp(Math.floor(assignedTier||1),1,5);
 if(card.kind==="restore"||card.kind==="restoreAll")
  return cardBaseTierIndex(card)>=assigned;
 if(card.maxTier&&assigned>card.maxTier&&
  cardBaseTierIndex(card)<assigned)return false;
 if(card.exclusive&&cardBaseTierIndex(card)>=assigned)
  return cardGainCap(card)>=1;
 return cardGainForTier(assigned,cardItemTier(card))<=
  cardGainCap(card);
}
/* bảng tra bậc rương -> tên phẩm chất tương ứng, chỉ để
   đối chiếu/log; tuyệt đối không gán cho card.rarity */
const TIER_RARITY={1:"common",2:"rare",3:"epic",4:"legend",5:"mythic"};
const CHEST_TIER_RATES_START=[88,10,1.6,0.35,0.05];
const CHEST_TIER_RATES_MAX=[50,30,13,5,2];
function chestLuckLevel(){
 return typeof skillLv==="function"
  ?clamp(skillLv("n003"),0,10):0;
}
function chestTierRates(luck){
 const t=clamp(luck==null?chestLuckLevel():luck,0,10)/10;
 return CHEST_TIER_RATES_START.map((v,i)=>
  v+(CHEST_TIER_RATES_MAX[i]-v)*t);
}
/* phân bố bậc RƯƠNG theo cấp may mắn: suy từ bậc cao nhất
   trong 3 thẻ được gán độc lập lúc mở rương. Không quay bậc
   rương trước, không chốt bậc khi rương xuất hiện. */
function chestTierDistribution(luck){
 const rates=chestTierRates(luck);
 let cum=0,prev=0;const out=[];
 rates.forEach(r=>{
  cum+=r/100;
  const p=Math.pow(cum,3)-prev;
  out.push(p*100);prev=Math.pow(cum,3);
 });
 return out;
}
function rollChestTier(luck){
 const dist=chestTierDistribution(luck);
 let r=Math.random()*100;
 for(let i=0;i<5;i++){r-=dist[i];if(r<0)return i+1}
 return 5;
}
/* bậc gán ngẫu nhiên cho từng thẻ lúc mở: quay độc lập theo
   tỉ lệ game/May Mắn. Bậc cao nhất trong 3 thẻ quy định bậc
   rương; 2 thẻ còn lại có thể Thường tới đúng bậc đó. */
function rollIndividualCardTier(chestTier){
 const cap=clamp(chestTier||1,1,5);
 const rates=chestTierRates();
 const total=rates.slice(0,cap).reduce((a,b)=>a+b,0);
 let r=Math.random()*total;
 for(let i=0;i<cap;i++){r-=rates[i];if(r<0)return i+1}
 return cap;
}
function rollAssignedCardTier(){
 const rates=chestTierRates();
 let r=Math.random()*100;
 for(let i=0;i<5;i++){r-=rates[i];if(r<0)return i+1}
 return 5;
}
function rollCardTier(card,forcedTier){
 if(card.kind==="restore"||card.kind==="restoreAll"){
  card.assignedTier=cardBaseTierIndex(card);
  card.gain=1;card.tier=card.assignedTier;
  card.rarity=cardRarityKey(card);return card;
 }
 let tier;
 if(forcedTier)tier=forcedTier;
 else{
  const rates=chestTierRates();
  const r=Math.random()*100;
  tier=5;let cum=0;
  for(let i=0;i<5;i++){cum+=rates[i];if(r<cum){tier=i+1;break}}
 }
 tier=clamp(Math.floor(tier),1,5);
 /* trần bậc lượt khởi đầu: thẻ khác tối đa Hiếm khi đã có
    một đơn vị Sử thi, trừ thẻ gốc đã Sử thi trở lên */
 if(card.maxTier&&cardBaseTierIndex(card)<tier)
  tier=Math.min(tier,card.maxTier);
 /* chốt bậc gán rồi mới tính cấp cộng và vẽ khung: gán Sử
    thi thì +2, khung tím, chữ Sử thi ở góc. Thẻ tiến hoá
    cố định +1. makeCardOptions đã loại thẻ không nâng đủ
    cấp cộng của bậc gán trước khi tới đây. */
 card.assignedTier=tier;
 let gain=(card.exclusive&&cardBaseTierIndex(card)>=tier)
  ?1:cardGainForTier(tier,cardItemTier(card));
 gain=Math.min(gain,cardGainCap(card));
 card.gain=gain;
 card.tier=Math.max(cardBaseTierIndex(card),tier);
 card.rarity=cardRarityKey(card);
 if(gain>1)retitleGainCard(card);
 return card;
}
function retitleGainCard(card){
 const g=card.gain,lv=card.level||0;
 if(card.kind==="tower"){
  const next=Math.min(TOWER_MAX_LEVEL,lv+g);
  /* mô tả gốc tính cho +1 cấp: sửa tổng % đúng cấp đích sau chọn */
  if(lv)card.desc=card.desc.replace(
   "→ +"+towerAddedPercentTotal(lv+1)+"%",
   "→ +"+towerAddedPercentTotal(next)+"%");
  card.title=tr("CARD_GAIN_TITLE",{g:g,name:
   next>=TOWER_MAX_LEVEL&&card.def.evo
   ?tr("CARD_EVOLUTION_NAME",{lv:10,name:card.def.evo.name})
   :card.def.name});
  card.lvText=(lv?tr("CARD_GAIN_LVTEXT",{a:lv,b:next})
   :tr("CARD_PLACE_NEW_LV",{n:next}))
   +(next>=10&&(lv<10||!lv)
     ?"\n"+tr("CARD_EVOLUTION_BADGE",{lv:10}):"");
  if(next>=TOWER_MAX_LEVEL&&card.def.evo)
   card.desc+=tr("CARD_EVO_REACH10",
    {name:card.def.evo.name,desc:card.def.evo.desc});
 }else if(card.kind==="minion"){
  const next=Math.min(minionMaxLevel(),lv+g);
  /* mô tả gốc tính cho +1 cấp: sửa % cộng và tổng % đúng cấp đích */
  if(lv)card.desc=card.desc
   .replace("cộng +"+minionNextUpgradeAdded(lv)+"% trên gốc",
    "cộng +"+(minionAddedPercentTotal(next)-minionAddedPercentTotal(lv))+
    "% trên gốc")
   .replace("tổng cộng +"+minionAddedPercentTotal(lv+1)+"%",
    "tổng cộng +"+minionAddedPercentTotal(next)+"%");
  card.title=tr("CARD_GAIN_TITLE",{g:g,name:
   next>=minionMaxLevel()&&card.def.evo
   ?tr("CARD_EVO_NAME",{name:card.def.evo.name})
   :lv<10&&next>=10?tr("CARD_EVOLUTION_NAME",
     {lv:10,name:card.def.name}):card.def.name});
  card.lvText=(lv?tr("CARD_GAIN_LVTEXT",{a:lv,b:next})
   :tr("CARD_CALL_NEW_LV",{n:next}))
   +(lv&&next>=minionMaxLevel()?"\n"+tr("CARD_EVO_BADGE")
    :next>=10&&(lv<10||!lv)
     ?"\n"+tr("CARD_EVOLUTION_BADGE",{lv:10}):"");
 }else if(card.kind==="power"){
  card.title=tr("CARD_GAIN_TITLE",{name:card.def.name,g:g});
  if(card.def.key==="castleBow"){
   const cur=G.castleBowLevel||1;
   card.lvText="";
  }else if(card.def.key==="trap"){
   card.lvText="";
   const placed=placedTrapSectors(card.def.val);
   if(placed.length){
    const low=Math.min(...placed.map(p=>p.level));
    card.title=card.def.name+" Lv"+low+" → Lv"+Math.min(5,low+g);
   }
  }else card.lvText="";
 }
}
function weightedPick(list,exclude){
 const pool=list.filter(c=>!exclude.has(c.kind+":"+c.def.id));
 if(!pool.length)return null;
 let tot=0;pool.forEach(c=>tot+=c.weight||1);
 let r=Math.random()*tot;
 for(const c of pool){r-=c.weight||1;if(r<=0)return c}
 return pool[pool.length-1];
}
/* context: start (vào màn) | first (lên cấp đầu) | second
   (lên cấp hai) | boss (trước boss) | normal.
   TỈ LỆ NHÓM THẺ ĐỀU NHAU (0.1.44 Ngài chốt, thay luật cố
   định 1 tháp + 1 Tướng + 1 sức mạnh của 0.1.43): MỖI ô trong
   3 ô quay nhóm ĐỘC LẬP với tỉ lệ đều nhau: 1/3 tháp, 1/3
   Tướng, 1/3 sức mạnh: nên một lượt có thể ra 3 tháp, 2 Tướng
   1 sức mạnh, 3 sức mạnh... bất kỳ tổ hợp nào. Nhóm nào hết
   thẻ khả dụng (đầy ô/cấp tối đa/lọc bậc rương) thì các nhóm
   còn lại chia đều tỉ lệ. Trong nhóm vẫn bốc theo trọng số
   phân cấp/May Mắn như cũ, không trùng đúng một thẻ hai lần
   trong cùng lượt. CỐ ĐỊNH DUY NHẤT: thẻ khôi phục tháp vỡ,
   chỉ gắn vào rương ĐÚNG BẬC tháp qua offerRestoreIfPending(). */
function makeCardOptions(context,forcedTier){
 /* THẺ QUY ĐỊNH RƯƠNG: lúc mở mới gán bậc độc lập cho 3 thẻ
    theo tỉ lệ game/May Mắn, bậc cao nhất trong 3 thẻ là bậc
    rương. forcedTier chỉ dùng khi rương ĐÃ mở rồi reroll giữ
    đúng bậc thẻ đã quy định, hoặc nguồn quái khổng lồ bảo
    đảm bậc tối thiểu và cũng chỉ xét lúc mở. Lượt khởi đầu
    không phải rương nên giữ trần bốc thẻ riêng của lượt đó. */
 let assignedTiers=null;
 let chestTier;
 if(forcedTier)chestTier=clamp(Math.floor(forcedTier),1,5);
 else if(context==="start")chestTier=rollChestTier();
 else{
  assignedTiers=[rollAssignedCardTier(),rollAssignedCardTier(),
   rollAssignedCardTier()];
  chestTier=Math.max(...assignedTiers);
 }
 /* Một lượt bốc: pool là TOÀN BỘ thẻ từ Thường tới đúng bậc
    rương đủ điều kiện xuất hiện (rương tím: Thường, Hiếm,
    Sử thi), chọn ngẫu nhiên 3 thẻ, mỗi ô quay nhóm tháp/
    Tướng/sức mạnh đều nhau 1/3, trong nhóm theo trọng số
    phân cấp/May Mắn, không trùng thẻ. */
 const pickThree=()=>{
  let T=towerCardOptions(),M=minionCardOptions(),P=powerCardOptions();
  if(context==="start")P=P.filter(c=>!c.exclusive||c.exclusive<=2);
  if(!Object.keys(G.towers).length&&!Object.keys(G.minions).length)
   P=P.filter(c=>c.def.key!=="warlord");
  const eligible=c=>cardItemTier(c)<=chestTier&&
   (!c.exclusive||c.exclusive<=chestTier);
  T=T.filter(eligible);M=M.filter(eligible);P=P.filter(eligible);
  const boost=c=>{
   const mt=c.minTier||1;
   if(c.exclusive===chestTier)c.weight=(c.weight||1)*10;
   else if(chestTier>=3&&mt>=3&&c.kind!=="power")
    c.weight=(c.weight||1)*10;
   else if(chestTier===2&&mt===2&&
    (c.kind!=="power"||c.def.key==="trap"||c.def.key==="magnet"))
    c.weight=(c.weight||1)*3;
   if(chestTier>=4&&(c.exclusive>=4||mt>=4))
    c.weight=(c.weight||1)*6;
  };
  T.forEach(boost);M.forEach(boost);P.forEach(boost);
  const pools={tower:T,minion:M,power:P};
  const exclude=new Set(),out=[];
  let startEpicPicked=false;
  const poolFor=kind=>{
   const pool=pools[kind];
   return (context==="start"&&startEpicPicked&&kind!=="power")
    ?pool.filter(c=>unitTier(c.def).minTier<3):pool;
  };
  const pickOne=extraExclude=>{
   const ex=new Set([...exclude,...(extraExclude||[])]);
   const groups=Object.keys(pools).filter(kind=>
    poolFor(kind).some(c=>!ex.has(c.kind+":"+c.def.id)));
   if(!groups.length)return null;
   const kind=groups[Math.floor(Math.random()*groups.length)];
   return weightedPick(poolFor(kind),ex);
  };
  for(let slot=0;slot<3;slot++){
   const card=pickOne();
   if(!card)break;
   out.push(card);exclude.add(card.kind+":"+card.def.id);
   if(context==="start"&&(card.kind==="tower"||card.kind==="minion")&&
    !card.level&&unitTier(card.def).minTier>=3)
    startEpicPicked=true;
  }
  if(context==="start"){
   const epicUnits=out.filter(c=>(c.kind==="tower"||c.kind==="minion")&&
    unitTier(c.def).minTier>=3);
   if(epicUnits.length===1)
    out.forEach(c=>{if(c!==epicUnits[0])c.maxTier=2});
  }
  return {out,pools,exclude,pickOne,
   setStartEpic:v=>{startEpicPicked=v}};
 };
 /* GÁN BẬC ĐÚNG CÁCH NGÀI CHỐT: ít nhất 1 thẻ 100% đúng bậc
    rương, 2 thẻ còn lại ngẫu nhiên theo tỉ lệ game/May Mắn.
    Thẻ được gán bậc rương mà không nâng đủ cấp cộng của
    bậc đó (Cung Lv9 gán Sử thi cần +2) là không hợp lệ:
    thử lần lượt cả 3 thẻ trong bộ, cả 3 đều không hợp lệ
    thì bỏ bộ, chọn tiếp 3 thẻ mới. Thẻ còn lại được gán
    bậc ngẫu nhiên mà không hợp lệ cũng pick lại thẻ khác
    cho ô đó, không cắt cấp cộng, không hạ bậc thẻ bảo đảm. */
 /* Nếu toàn bộ pool không còn thẻ nào nâng đủ cấp cộng của
    bậc cao nhất đã gán, bậc rương hạ xuống bậc cao nhất mà
    thẻ thật nâng đủ được. Tên rương vẫn do thẻ thật quy
    định, không giữ tên bậc cao hơn thẻ cao nhất. */
 const probe=pickThree();
 const probeCards=[...probe.pools.tower,...probe.pools.minion,
  ...probe.pools.power];
 while(chestTier>1&&!probeCards.some(c=>
  cardValidForAssignedTier(c,chestTier))){
  chestTier--;
  if(assignedTiers)
   assignedTiers=assignedTiers.map(t=>Math.min(t,chestTier));
 }
 let chosen=null,chosenTiers=null,lastPick=null;
 for(let attempt=0;attempt<200&&!chosen;attempt++){
  const pick=pickThree();lastPick=pick;
  const out=pick.out;
  if(!out.length)break;
  const order=out.map((c,i)=>i).sort(()=>Math.random()-0.5);
  let guaranteed=-1;
  for(const i of order){
   if(cardValidForAssignedTier(out[i],chestTier)){
    guaranteed=i;break;
   }
  }
  if(guaranteed<0)continue; /* cả 3 không hợp lệ: bốc bộ mới */
  let tiers;
  if(assignedTiers){
   const rest=[...assignedTiers];
   rest.splice(rest.indexOf(chestTier),1);
   tiers=out.map((c,i)=>i===guaranteed?chestTier:rest.shift());
  }else{
   tiers=out.map((c,i)=>i===guaranteed?chestTier:
    Math.min(rollIndividualCardTier(chestTier),c.maxTier||chestTier));
  }
  let ok=true;
  for(let i=0;i<out.length;i++){
   if(i===guaranteed)continue;
   let tries=0;
   while(!cardValidForAssignedTier(out[i],tiers[i])&&tries<50){
    tries++;
    const oldKey=out[i].kind+":"+out[i].def.id;
    pick.exclude.delete(oldKey);
    const replacement=pick.pickOne();
    if(!replacement){pick.exclude.add(oldKey);break}
    out[i]=replacement;
    pick.exclude.add(replacement.kind+":"+replacement.def.id);
    if(!assignedTiers)
     tiers[i]=Math.min(rollIndividualCardTier(chestTier),
      replacement.maxTier||chestTier);
   }
   if(!cardValidForAssignedTier(out[i],tiers[i]))ok=false;
  }
  if(!ok)continue; /* bộ này không hợp lệ: bốc bộ 3 mới */
  chosen=out;chosenTiers=tiers;
 }
 if(!chosen){
  /* Dựng bộ hợp lệ trực tiếp từ pool đã kiểm tra: thẻ bảo
     đảm đúng bậc rương luôn có mặt, không hạ bậc rương. */
  const used=new Set(),out=[],tiers=[];
  const take=(tier,filter)=>{
   const card=probeCards.find(c=>
    !used.has(c.kind+":"+c.def.id)&&
    cardValidForAssignedTier(c,tier)&&(!filter||filter(c)));
   if(!card)return null;
   used.add(card.kind+":"+card.def.id);
   out.push(card);tiers.push(tier);return card;
  };
  const guaranteedCard=take(chestTier);
  let restTiers;
  if(assignedTiers){
   restTiers=[...assignedTiers];
   restTiers.splice(restTiers.indexOf(chestTier),1);
  }else restTiers=[rollIndividualCardTier(chestTier),
   rollIndividualCardTier(chestTier)];
  const startEpic=context==="start"&&guaranteedCard&&
   (guaranteedCard.kind==="tower"||guaranteedCard.kind==="minion")&&
   !guaranteedCard.level&&unitTier(guaranteedCard.def).minTier>=3;
  restTiers.forEach(tier=>{
   let t=tier;
   while(t>1&&!probeCards.some(c=>
    !used.has(c.kind+":"+c.def.id)&&
    cardValidForAssignedTier(c,t)&&
    !(startEpic&&(c.kind==="tower"||c.kind==="minion")&&
      unitTier(c.def).minTier>=3)))t--;
   take(t,c=>!(startEpic&&(c.kind==="tower"||c.kind==="minion")&&
    unitTier(c.def).minTier>=3));
  });
  while(out.length<3&&take(1)){}
  if(context==="start"){
   const epicUnits=out.filter(c=>(c.kind==="tower"||c.kind==="minion")&&
    unitTier(c.def).minTier>=3);
   if(epicUnits.length===1)
    out.forEach(c=>{if(c!==epicUnits[0])c.maxTier=2});
  }
  chosen=out;chosenTiers=tiers;
 }
 chosen.forEach((c,i)=>{
  c.maxTier=Math.min(c.maxTier||chestTier,chestTier);
  rollCardTier(c,chosenTiers[i]);
 });
 /* KHÔNG chèn thẻ khôi phục lúc bốc thẻ: thẻ khôi phục chỉ
    gắn vào rương ĐÚNG BẬC tháp mở đầu tiên sau khi tháp vỡ
    qua offerRestoreIfPending(), giữ nguyên thẻ bảo đảm */
 if(G&&chosen.some(c=>c.kind==="power"&&c.def.id==="p_magnet"))
  G.magnetCardOffers=magnetCardOffers()+1;
 return chosen.sort(()=>Math.random()-0.5);
}
/* máu gốc theo phân cấp: Thường 420-520 · Hiếm 500-570 ·
   Sử thi 650-820, cộng dồn chuỗi cấp + cây kỹ năng + thẻ */
const SUB_TOWER_HP={archer:420,cannon:520,frost:540,tesla:520,venom:500,
 flame:570,quake:820,void:650,light:650,heal:820};
/* Máu tháp nguyên thật: gốc x chuỗi nâng cấp biến hình cấp 10
   (tổng +1000% trên gốc rồi x2) rồi nhân phần trăm máu tháp
   cộng dồn từ Chơi Thua Vào Đây + thẻ trong trận (thẻ chọn khi
   chưa có tháp vẫn nằm trong phần trăm này, đặt tháp sau vẫn
   cộng vào, tồn tại đến hết trận), làm tròn lên từng bước. */
function subTowerMaxHp(def,level){
 const v=percentOfInt(SUB_TOWER_HP[def.id]||320,
  towerChainPercent(level));
 return percentOfInt(v,typeof towerHpPctFor==="function"
  ?towerHpPctFor(def):100);
}
/* Giáp tháp là lớp riêng trước Máu (0.1.52), KHÔNG có Giáp
   gốc (0.1.75, Ngài chốt): mặc định tháp không có lớp Giáp,
   chỉ cộng thẳng số Giáp cố định từ nút 201 + nút phân cấp
   204/207/210 đúng số ghi trong tooltip khi đã nâng cây.
   ST Phép phá Giáp nhanh, ST Vật Lý phá Máu nhanh. */
function subTowerMaxArmor(def,level){
 const base=typeof TOWER_BASE_ARMOR!=="undefined"
  ?TOWER_BASE_ARMOR:0;
 return percentOfInt(base,towerChainPercent(level))
  +(typeof towerArmorFlatFor==="function"
   ?towerArmorFlatFor(def):0);
}
/* SÀN MÁU TƯỚNG = 75% MÁU THÁP (0.1.103, Ngài chốt Tướng
   khoảng 75% tháp): máu tối đa của MỌI Tướng ít nhất bằng
   75% máu tháp phụ dày nhất (Địa Chấn 820 gốc -> sàn gốc
   615), scale theo chuỗi cấp Tướng (75% mức tăng tháp).
   Phần trăm nhân vào sàn là phần
   trăm lớn hơn trong hai phần trăm máu tháp / máu Tướng.
   Tướng máu dày sẵn (Khiên Binh, Kỵ Sĩ, Golem, Rồng Con)
   giữ nguyên số cao hơn sàn. */
const MINION_HP_FLOOR_BASE=Math.ceil(
 Math.max(...Object.values(SUB_TOWER_HP))*0.75); /* 615 */
function minionHpFloor(level){
 const pct=G?Math.max(
  typeof towerHpPctFor==="function"
   ?towerHpPctFor({tier:"epic"}):100,
  G.minionHpPercent||100):100;
 return percentOfInt(percentOfInt(MINION_HP_FLOOR_BASE,
  minionChainPercent(level||1)),pct);
}
function minionMaxHp(def,level){
 const v=percentOfInt(def.hp,minionChainPercent(level));
 /* máu Tướng x2 theo buff sức mạnh 0.1.43 (MINION_POWER_MUL),
    rồi nâng lên sàn 75% máu tháp nếu còn thấp hơn (0.1.103) */
 const hp=percentOfInt(v,G?G.minionHpPercent:100)*MINION_POWER_MUL;
 return Math.max(hp,minionHpFloor(level));
}
/* Giáp Tướng là lớp riêng trước Máu: Giáp gốc chung 150 cho
   MỌI Tướng (0.1.103, 75% mốc cũ 200), tăng theo chuỗi cấp
   của Tướng, cộng
   thẳng số Giáp cố định từ các nút Tướng 301-310 đúng số ghi
   trong tooltip. Không còn Giáp = 2/3 Máu riêng từng Tướng. */
function minionMaxArmor(def,level){
 const base=typeof MINION_BASE_ARMOR!=="undefined"
  ?MINION_BASE_ARMOR:150;
 const flat=typeof treeFx==="function"
  ?treeFx().minionArmorFlat:0;
 return percentOfInt(base,minionChainPercent(level))+flat;
}
function refreshTowerHp(){
 for(const id in G.towers){const t=G.towers[id];
  const nm=subTowerMaxHp(t.def,t.level);
  t.hp=Math.min(nm,t.hp+Math.max(0,nm-t.maxHp));t.maxHp=nm;
  const na=subTowerMaxArmor(t.def,t.level);
  t.armor=Math.min(na,(t.armor||0)+Math.max(0,na-(t.maxArmor||0)));
  t.maxArmor=na;
  /* khiên thẻ 4008 = % máu tối đa: máu tối đa tăng thì khiên
     tối đa tăng theo đúng %, phần tăng cộng vào khiên hiện tại */
  const ns=percentOfInt(nm,G.towerShieldPercent||0);
  if(ns>(t.maxShield||0)){t.shield=(t.shield||0)+ns-(t.maxShield||0);
   t.maxShield=ns}}
}
function refreshMinionHp(){
 for(const id in G.minions){const m=G.minions[id];
  const nm=minionMaxHp(m.def,m.level);
  m.hp=Math.min(nm,m.hp+Math.max(0,nm-m.maxHp));m.maxHp=nm;
  const na=minionMaxArmor(m.def,m.level);
  m.armor=Math.min(na,(m.armor||0)+Math.max(0,na-(m.maxArmor||0)));
  m.maxArmor=na}
}
function damageSubTower(t,amount,opts){
 opts=opts||{};
 if(!t||t.hp<=0||!G||G.over||!Number.isFinite(amount)||amount<=0)return;
 if(t.invulnT>0||(G.teamInvulnT||0)>0)return;
 /* Thiên Mệnh 4025: bất tử
    toàn đội 5 giây (0.2.4) */
 amount=Math.ceil(amount);
 if(t.shield>0){const ab=Math.min(t.shield,amount);
  t.shield-=ab;amount-=ab;if(amount<=0)return}
 t.lastHitT=G.time;
 const hpBefore=t.hp;
 applyLayerDamage(t,amount,opts.dmgType||"physical",false);
 if(G.targetStats){G.targetStats.towerHits++;
  G.targetStats.towerDamage+=Math.max(0,hpBefore-t.hp)}
 if(G.damageTaken)
  G.damageTaken.subTower+=Math.max(0,hpBefore-t.hp);
 t.hitT=0.28;
 if(Math.random()<0.35)fxPool("hit",t.x,t.y-34,{scale:0.75,layer:2});
 if(t.hp>0)return;
 /* tháp phụ bị phá: ghi lại cấp lúc vỡ + bật cờ chờ khôi
    phục; rương ĐÚNG BẬC tháp mở đầu tiên sau đó chắc chắn có
    thẻ nguyên cấp, bỏ qua lần đầu thì các lần sau chỉ còn
    tỉ lệ xuất hiện và cấp xây lại giảm dần (0.1.46) */
 delete G.towers[t.def.id];
 if(G.targetStats)G.targetStats.towerDowns++;
 for(const m of G.monsters)
  if(!m.dead&&m.aggroKind==="tower"&&m.aggroRef===t)
   m.retargetPending=true;
 if(!G.brokenTowers)G.brokenTowers=[];
 G.brokenTowers=G.brokenTowers.filter(b=>b.def.id!==t.def.id);
 G.brokenTowers.push({def:t.def,level:t.level,slot:t.slot,
  restoreDeclines:0,restoreChanceChest:null,
  restoreChancePassed:false});
 G.restorePending=true;
 fx("explosions/big-explosion",t.x,t.y-24,{scale:1.5,layer:3});
 fx("explosions/shrapnel-blast",t.x,t.y-24,{scale:1.2,layer:3});
 fxPool("smoke",t.x,t.y-14,{scale:1.3,layer:2});
 fx("impacts/ground-slam",t.x,t.y+10,{scale:1.3,layer:1});
 G.shake=Math.max(G.shake,save.settings.shake?6:0);
 sfx("boom");
}
function towerTransformFx(t){
 fx("ui/loot-beam",t.x,t.y-40,{scale:1.8,layer:3});
 fxPool("levelup",t.x,t.y-30,{scale:1.8,layer:3});
 logEvent("tower_transform",{detail:t.def.name+" tiến hoá thành "+
  (t.def.evo?t.def.evo.name:t.def.name)});
 G.shake=Math.max(G.shake,save.settings.shake?5:0);
}
function buildTower(def,slotIdx,gain){
 gain=Math.max(1,gain||1);
 const existing=G.towers[def.id];
 /* CHỐT CHẶN CUỐI (0.1.93): tháp đang vỡ tuyệt đối không
    xây mới bằng đường thường ở Lv1-2, kể cả thẻ cũ lọt qua
    mọi lớp lọc thẻ; chỉ thẻ khôi phục/Tháp Hồi Phục Lv10
    dựng lại được, đúng cấp xây lại của tháp vỡ. */
 if(!existing&&(G.brokenTowers||[])
  .some(b=>b.def.id===def.id))return null;
 if(existing){
  const wasEvolved=isEvolvedTower(existing);
  const oldLv=existing.level;
  existing.level=Math.min(TOWER_MAX_LEVEL,existing.level+gain);
  if(oldLv<10&&existing.level>=10){
   existing.hiddenT=0.8;
   fx("ui/loot-beam",existing.x,existing.y-40,{scale:2.1,layer:3});
   fxPool("levelup",existing.x,existing.y-30,{scale:2.1,layer:3});
   fxPool("build",existing.x,existing.y-20,{scale:1.7,layer:3});
   addText(existing.x,existing.y-96,
    tr("FLOAT_EVOLUTION",{lv:10,
     name:def.evo?def.evo.name:def.name}),
    "#ffd94d",20);
   logEvent("tower_transform",{detail:def.name+" tiến hoá Lv10"});
   if(typeof queueUnitIntro==="function")queueUnitIntro("tower",def);
   G.shake=Math.max(G.shake,save.settings.shake?6:0);
  }
  const newMax=subTowerMaxHp(def,existing.level);
  existing.hp=Math.min(newMax,existing.hp+(newMax-existing.maxHp)+percentOfInt(newMax,50));
  existing.maxHp=newMax;
  existing.maxArmor=subTowerMaxArmor(def,existing.level);
  existing.armor=existing.maxArmor;
  fxPool("build",existing.x,existing.y-30,{scale:1.2,layer:2});
  fxPool("crafting",existing.x,existing.y-20,{scale:0.9,layer:2});
  if(!wasEvolved&&isEvolvedTower(existing))towerTransformFx(existing);
  if(G.balanceLog)G.balanceLog.builds.push({t:Math.ceil(G.time),
   action:"nâng cấp",name:def.name,level:existing.level,
   slotName:slotDef(existing.slot).name});
  logEvent("build",{detail:"nâng cấp "+def.name+" cấp "+existing.level});
  if(typeof markBookOpened==="function")markBookOpened("towers",def.id,existing.level);
  sfx("build");return existing;
 }
 const free=freeSlots();
 const slot=(slotIdx!=null&&free.includes(slotIdx))?slotIdx:free[0];
 if(slot==null)return null;
 const pos=slotPos(slot);
 const startLv=Math.min(TOWER_MAX_LEVEL,gain);
 const t={def,slot,x:pos.x,y:pos.y,level:startLv,timer:rand(0.1,0.4),beamTarget:null,beamT:0,flash:0,
  maxHp:subTowerMaxHp(def,startLv),hp:subTowerMaxHp(def,startLv),
  maxArmor:subTowerMaxArmor(def,startLv),
  armor:subTowerMaxArmor(def,startLv),
  /* tháp xây sau khi đã chọn Khiên Năng Lượng vẫn có khiên
     đúng % máu tối đa tích lũy trong trận (4008, 0.2.4) */
  shield:percentOfInt(subTowerMaxHp(def,startLv),G.towerShieldPercent||0),
  maxShield:percentOfInt(subTowerMaxHp(def,startLv),G.towerShieldPercent||0)};
 G.towers[def.id]=t;
 /* dựng lại bằng bất kỳ đường nào cũng dọn trạng thái khôi
    phục của tháp này ngay (0.1.93), không để thẻ/cờ cũ sót */
 syncRestoreState(def.id);
 if(startLv>=10){t.hiddenT=0.8;
  if(typeof queueUnitIntro==="function")queueUnitIntro("tower",def);
  addText(pos.x,pos.y-96,
   tr("FLOAT_EVOLUTION",{lv:10,
    name:def.evo?def.evo.name:def.name}),
   "#ffd94d",20)}
 fx("arcane/magic-circle",pos.x,pos.y,{scale:1.2,layer:0});
 fxPool("build",pos.x,pos.y-24,{scale:1.3,layer:2});
 fxPool("crafting",pos.x,pos.y-14,{scale:1,layer:2});
 if(isEvolvedTower(t))towerTransformFx(t);
 if(G.balanceLog)G.balanceLog.builds.push({t:Math.ceil(G.time),
  action:"đặt",name:def.name,level:startLv,slotName:slotDef(slot).name});
 logEvent("build",{detail:def.name+" cấp "+startLv+" tại "+slotDef(slot).name});
 if(typeof markBookOpened==="function")markBookOpened("towers",def.id,startLv);
 sfx("build");return t;
}
function restoreTower(broken){
 /* chỉ khôi phục đúng bản ghi lần vỡ HIỆN TẠI (0.1.93):
    thẻ cũ gắn với lần vỡ trước (tháp đã khôi phục rồi vỡ
    lại) không dựng lại theo cấp cũ được nữa */
 if(!broken||G.towers[broken.def.id]||
  !(G.brokenTowers||[]).includes(broken))return null;
 const free=freeSlots();
 const slot=free.includes(broken.slot)?broken.slot:free[0];
 if(slot==null)return null;
 const pos=slotPos(slot),def=broken.def;
 /* cấp xây lại = cấp lúc vỡ trừ số lần bỏ qua khôi phục,
    tối thiểu Lv1 (0.1.46); Tháp Hồi Phục Lv10 tự hồi phục
    cũng theo cấp xây lại này, không lách giảm cấp */
 const rebuildLv=restoreRebuildLevel(broken);
 const t={def,slot,x:pos.x,y:pos.y,level:rebuildLv,timer:rand(0.1,0.4),
  beamTarget:null,beamT:0,flash:0,
  maxHp:subTowerMaxHp(def,rebuildLv),hp:subTowerMaxHp(def,rebuildLv),
  maxArmor:subTowerMaxArmor(def,rebuildLv),
  armor:subTowerMaxArmor(def,rebuildLv),
  shield:percentOfInt(subTowerMaxHp(def,rebuildLv),G.towerShieldPercent||0),
  maxShield:percentOfInt(subTowerMaxHp(def,rebuildLv),G.towerShieldPercent||0)};
 G.towers[def.id]=t;
 /* khôi phục xong dọn ngay danh sách vỡ/cờ chờ/gắn kết của
    tháp này (0.1.93): không còn cảnh khôi phục xong vẫn
    hiện thẻ khôi phục của chính tháp đó */
 syncRestoreState(def.id);
 fx("arcane/magic-circle",pos.x,pos.y,{scale:1.3,layer:0});
 fxPool("build",pos.x,pos.y-24,{scale:1.4,layer:2});
 fx("holy/holy-heal",pos.x,pos.y-40,{scale:1.1,layer:3});
 logEvent("build",{detail:"khôi phục "+def.name+" cấp "+t.level+
  " tại "+slotDef(slot).name});
 if(typeof markBookOpened==="function")markBookOpened("towers",def.id,t.level);
 sfx("build");return t;
}
function summonMinion(def,gain){
 gain=Math.max(1,gain||1);
 const existing=G.minions[def.id];
 /* CHỐT CHẶN TRẦN TƯỚNG KHI TRIỆU HỒI (0.1.39): Tướng MỚI
    không bao giờ vượt trần slot Tướng hiện tại (khởi đầu
    2 slot tháp = tối đa 4 Tướng; mở thêm slot mới tăng trần).
    Thẻ trong bộ đã hiện từ trước lúc chưa đủ Tướng cũng
    không lách được trần này. Nâng cấp Tướng đã có vẫn bình
    thường. */
 if(!existing&&Object.keys(G.minions).length>=G.minionCap)
  return null;
 if(existing){
  const wasEvolved=existing.level>=minionMaxLevel();
  const oldLv=existing.level;
  existing.level=Math.min(minionMaxLevel(),existing.level+gain);
  existing.maxHp=minionMaxHp(def,existing.level);
  existing.hp=existing.maxHp;existing.alive=true;existing.retreat=false;existing.respawnT=0;
  existing.maxArmor=minionMaxArmor(def,existing.level);
  existing.armor=existing.maxArmor;
  fx("arcane/magic-circle",existing.x,existing.y,{scale:1.2,layer:0});
  if(oldLv<10&&existing.level>=10){
   fx("ui/loot-beam",existing.x,existing.y-40,{scale:2.1,layer:3});
   fxPool("levelup",existing.x,existing.y-30,{scale:2.1,layer:3});
   addText(existing.x,existing.y-104,
    "TIẾN HOÁ Lv10 · "+def.name,"#ffd94d",20);
   logEvent("minion_evolve",{detail:def.name+" tiến hoá Lv10"});
   if(typeof queueUnitIntro==="function")queueUnitIntro("minion",def);
   G.shake=Math.max(G.shake,save.settings.shake?6:0);
  }
  if(!wasEvolved&&existing.level>=minionMaxLevel()){
   fx("ui/loot-beam",existing.x,existing.y-40,{scale:1.8,layer:3});
   fxPool("levelup",existing.x,existing.y-30,{scale:1.8,layer:3});
    logEvent("minion_evolve",{detail:def.name+" tiến hoá thành "+
    (def.evo?def.evo.name:def.name)});
   G.shake=Math.max(G.shake,save.settings.shake?5:0);
  }
  if(typeof markBookOpened==="function")markBookOpened("heroes",def.id,existing.level);
  sfx("summon");return existing;
 }
 const idx=Object.keys(G.minions).length;
 const pos=guardPos(idx,Math.max(4,idx+1));
 const startLv=Math.min(minionMaxLevel(),gain);
 const mn={def,x:CX+rand(-30,30),y:CY+rand(-10,30),level:startLv,alive:true,
  maxHp:minionMaxHp(def,startLv),hp:minionMaxHp(def,startLv),
  maxArmor:minionMaxArmor(def,startLv),
  armor:minionMaxArmor(def,startLv),
  timer:rand(0.2,0.6),flash:0,respawnT:0,respawnTotal:12,deathX:0,deathY:0,
  guardAngle:pos.angle,state:"guard",retreat:false,skillCdT:rand(2.5,4.5),
  shieldT:0,stealthT:0,patrolT:rand(2,4),patrolA:0,patrolR:0,
  dashT:0,dashDx:0,dashDy:0,dashMul:1,orbitA:rand(0,6.28),stepT:0,buffT:rand(3,7)};
 G.minions[def.id]=mn;
 if(startLv>=10){addText(mn.x,mn.y-104,
  "TIẾN HOÁ Lv10 · "+def.name,"#ffd94d",20);
  if(typeof queueUnitIntro==="function")queueUnitIntro("minion",def)}
 fx("arcane/portal-summon",mn.x,mn.y-10,{scale:1.35,layer:2});
 fx("arcane/magic-circle",mn.x,mn.y,{scale:1.1,layer:0});
 if(typeof markBookOpened==="function")markBookOpened("heroes",def.id,startLv);
 sfx("summon");return mn;
}
function applyPowerCard(c,sector,gain){
 const rawGain=Math.max(1,gain||1);
 /* thẻ cơ bản Thường powerScale 0,5: cấp cộng trên thẻ vẫn
    là cấp thật, nhưng mọi hiệu lực chỉ bằng một nửa thẻ gốc */
 gain=rawGain*(c.powerScale||1);
 /* đếm LƯỢT CHỌN (0.2.4): cộng nhiều cấp từ rương xịn vẫn
    chỉ tính 1 lượt; đã đủ maxPicks thì không áp thêm nữa */
 if(powerCardMaxed(c))return false;
 if(!G.powerCardPicks)G.powerCardPicks={};
 G.powerCardPicks[c.id]=powerCardPickCount(c)+1;
 const k=c.key,v=c.val;
 /* icon thẻ vĩnh viễn góc trên trái (0.2.17): cộng dồn tổng
    số cấp đã cộng, chọn lại cùng thẻ số góc icon tăng theo */
 if(typeof PERM_CARD_KEYS!=="undefined"&&PERM_CARD_KEYS.has(k)){
  if(!G.permCards)G.permCards={};
  const cur=G.permCards[c.id]||{stacks:0};
  cur.stacks=(cur.stacks||0)+gain;G.permCards[c.id]=cur;
 }
 if(k==="mouseDmg")G.cardMul.mouseDmgPicks+=gain;
 else if(k==="mouseRadius")G.cardMul.mouseRadius+=v*gain;
 else if(k==="mouseSpeed")G.cardMul.mouseSpeedPicks+=gain;
 else if(k==="crit")G.cardMul.crit=Math.min(36,(G.cardMul.crit||0)+v*gain);
 /* 4004: +6%/lần chọn, tối đa 6 lần = 36% từ thẻ, trần cứng
    36 kể cả rương xịn cộng nhiều cấp trong 1 lượt */
 else if(k==="skillDmg")G.cardMul.skillDmgPicks+=gain;
 else if(k==="cdr")G.cardMul.cdrPicks+=gain;
 else if(k==="towerHp"){
  /* 4006 (0.2.4): máu Lâu Đài +15% và máu tháp +15% mỗi cấp
     thẻ, cộng điểm % (không cộng phẳng 60 như trước) */
  G.cardMul.castleHpPercent=(G.cardMul.castleHpPercent||0)+v*gain;
  G.cardMul.castleHpTowerPercent=(G.cardMul.castleHpTowerPercent||0)+v*gain;
  applyDerived(true);refreshTowerHp();refreshMinionHp();
  healTower(percentOfInt(G.maxHp,v*gain))}
 else if(k==="regen")G.cardMul.regen+=v*gain;
 else if(k==="shield"){
  /* Khiên Năng Lượng 4008 Hiếm (0.2.4, Ngài chốt): khiên bằng
     20% máu tối đa mỗi cấp thẻ cho Lâu Đài VÀ toàn bộ tháp,
     tối đa chọn 5 lần/trận. Tháp xây sau cũng nhận đúng %
     tích lũy (G.towerShieldPercent). */
  const pct=v*gain;
  const amt=percentOfInt(G.maxHp,pct);
  G.shieldBonusMax=(G.shieldBonusMax||0)+amt;G.shield+=amt;
  G.towerShieldPercent=(G.towerShieldPercent||0)+pct;
  const shielded=[];
  for(const id in G.towers){const t=G.towers[id];
   const tAmt=percentOfInt(t.maxHp,pct);
   t.maxShield=(t.maxShield||0)+tAmt;
   t.shield=(t.shield||0)+tAmt;
   shielded.push(t.def.name+" "+Math.ceil(t.shield)+"/"+t.maxShield);
   fx("holy/aegis-ward",t.x,t.y-34,{scale:1.1,layer:2})}
  fx("holy/aegis-ward",CX,CY-40,{scale:1.5,layer:2});
  logEvent("shield_card",{detail:"Khiên Năng Lượng +"+pct+
   "% máu tối đa = +"+amt+" Lâu Đài ("+Math.ceil(G.shield)+
   "/"+castleShieldMax()+")"+
   (shielded.length?" + tháp: "+shielded.join(", "):"")});
 }
 else if(k==="xpGain")G.cardMul.xpPicks+=gain;
 else if(k==="goldGain"){G.cardMul.goldPicks+=gain;G.goldRun=(G.goldRun||0)+40*gain;addText(CX,CY-110,"+"+(40*gain),"#ffd94d",16);fxPool("coin",CX,CY-70,{scale:1.1,layer:3});sfx("coin")}
 else if(k==="chain")G.chainChancePercent=Math.min(90,(G.chainChancePercent||0)+v*gain);
 else if(k==="burn")G.burn+=v*gain;
 else if(k==="freeze")G.freezeChancePercent=Math.min(60,(G.freezeChancePercent||0)+v*gain);
 else if(k==="towerDmg"){G.cardMul.towerDmgPicks+=gain;
  /* tăng đều sát thương tháp luôn kèm máu tháp (statValueAt subHp
     cộng cùng 20 điểm %): tính lại rồi làm mới máu tháp ngay;
     sàn máu Tướng 75% máu tháp (0.1.103) cũng làm mới theo */
  applyDerived(false);refreshTowerHp();refreshMinionHp();
  fx("holy/aegis-ward",CX,CY-50,{scale:1.3,layer:2})}
 else if(k==="minionDmg"){G.cardMul.minionDmgPicks+=gain;
  G.cardMul.minionHpBonusPicks+=gain;applyDerived(false);refreshMinionHp()}
 else if(k==="healNow"){healTower(percentOfInt(G.maxHp,Math.min(100,v*gain)));
  for(const id in G.minions){const m=G.minions[id];
   if(m.alive)m.hp=Math.min(m.maxHp,m.hp+percentOfInt(m.maxHp,Math.min(100,100*gain)))}
  for(let i=0;i<5;i++)fx("holy/holy-heal",CX+rand(-90,90),CY+rand(-70,30),{scale:1,layer:2});sfx("heal")}
 else if(k==="trap"){
  /* Bẫy cùng loại đã đặt thì thẻ là nâng cấp trực tiếp đoạn
     cấp thấp nhất, không sinh đoạn mới (kể cả bot/không có góc
     chọn). Chưa đặt loại này mới đặt vào góc người chơi đã
     chọn (đoạn cung giữa hai đường, tối đa 4 bẫy một trận); không có góc
     thì góc trống đầu tiên, hết hướng trống thì thay đoạn đầu. */
  let sec=sector;
  if(sec==null){
   const own=placedTrapSectors(v).sort((a,b)=>a.level-b.level)[0];
   if(own)sec=own.sector;
   else{
    const empty=G.trapSectors.findIndex(p=>!p);
    sec=empty>=0?empty:0;
   }
  }
  placeTrap(v,sec,gain);
 }
 else if(k==="subTowerHp"){G.subTowerHpPicks=(G.subTowerHpPicks||0)+gain;
  /* tính lại phần trăm máu trước rồi mới làm mới máu tháp, nếu
     không máu tháp vẫn theo phần trăm cũ; sàn máu Tướng 75%
     máu tháp (0.1.103) làm mới cùng lúc */
  applyDerived(false);refreshTowerHp();refreshMinionHp();
  fx("holy/aegis-ward",CX,CY-50,{scale:1.4,layer:2})}
 else if(k==="repair"){
  for(const id in G.towers){const t=G.towers[id];
   t.hp=Math.min(t.maxHp,t.hp+percentOfInt(t.maxHp,v*gain));
   fxPool("crafting",t.x,t.y-30,{scale:1,layer:2})}
  for(const id in G.minions){const m=G.minions[id];
   if(m.alive)m.hp=Math.min(m.maxHp,m.hp+percentOfInt(m.maxHp,Math.min(100,100*gain)))}
  sfx("build")}
 else if(k==="minionHpCard"){G.cardMul.minionHpPicks+=gain;
  applyDerived(false);refreshMinionHp()}
 else if(k==="respawn"){G.respawnCut=(G.respawnCut||0)+v*gain;
  fx("holy/holy-heal",CX,CY-60,{scale:1.2,layer:3});sfx("summon")}
 else if(k==="castleBow"){G.castleBowLevel=(G.castleBowLevel||1)+gain;
  fxPool("card",CX,CY-110,{scale:1.1,layer:3});
 }
 else if(k==="nova")G.nova+=v*gain;
 else if(k==="magnet"){/* +cấp nam châm, trần tổng 5 cấp:
   cấp 1-5 kéo bị động toàn bộ vàng/EXP, bay về 16→4 giây */
  const magnetProgress=magnetTreeLevel()+(G.cardMul.magnetXpPicks||0);
  G.cardMul.magnetXpPicks+=
   Math.min(gain,Math.max(0,5-magnetProgress));
  /* nhặt thẻ xong kéo ngay toàn bộ vàng/EXP đang nằm trên
     sân, không chờ món mới rơi mới di chuyển */
  if(typeof startOrbFly==="function"&&G.orbs)
   for(const o of G.orbs)
    if(!o.done&&(o.state==="drop"||o.state==="ground"))
     startOrbFly(o,"magnet")}
 else if(k==="aegis"){
  G.shieldBonusMax=(G.shieldBonusMax||0)+v*gain;
  G.shield=castleShieldMax();
  fx("holy/aegis-ward",CX,CY-40,{scale:1.8,layer:3});sfx("heal");
 }
 else if(k==="fateHeal"){
  /* Thiên Mệnh 4025 (0.2.4): hồi đầy máu + BẤT TỬ TOÀN ĐỘI
     5 giây: Lâu Đài, toàn bộ tháp và Tướng không nhận sát
     thương trong 5 giây (G.teamInvulnT, trừ dần ở updateGame) */
  G.hp=G.maxHp;G.shield=castleShieldMax();
  G.teamInvulnT=Math.max(G.teamInvulnT||0,5);
  for(const id in G.towers){const t=G.towers[id];t.hp=t.maxHp;
   t.invulnT=Math.max(t.invulnT||0,5);
   fx("holy/holy-heal",t.x,t.y-40,{scale:1.2,layer:3})}
  for(const id in G.minions){const m=G.minions[id];
   if(m.alive){m.hp=m.maxHp;m.invulnT=Math.max(m.invulnT||0,5)}}
  for(let i=0;i<8;i++)fx("holy/holy-heal",CX+rand(-110,110),CY+rand(-80,30),{scale:1.2,layer:3});
  sfx("heal");
 }
 else if(k==="elementStorm"){
  G.nova+=gain;
  G.chainChancePercent=Math.min(90,(G.chainChancePercent||0)+25*gain);
  G.burn+=gain;
  G.freezeChancePercent=Math.min(60,(G.freezeChancePercent||0)+15*gain);
  fx("lightning/chain-lightning",CX,CY-80,{scale:1.6,layer:3});sfx("zap");
 }
 else if(k==="warlord"){
  for(const id in G.towers){
   const t=G.towers[id];
   if(t.level<TOWER_MAX_LEVEL)buildTower(t.def,null,gain);
  }
  for(const id in G.minions){
   const m=G.minions[id];
   if(m.level<minionMaxLevel())summonMinion(m.def,gain);
  }
  G.castleBowLevel=(G.castleBowLevel||1)+gain;
  fxPool("levelup",CX,CY-80,{scale:1.8,layer:3});sfx("level");
 }
 applyDerived(false);
 if(typeof renderPermBar==="function")renderPermBar();
 fxPool("card",CX,CY-80,{scale:1.2,layer:3});
}
function applyCard(card,slotIdx){
 const gain=Math.max(1,card.gain||1);
 if(card.kind==="tower")buildTower(card.def,slotIdx,gain);
 else if(card.kind==="restore")restoreTower(card.broken);
 else if(card.kind==="restoreAll")(card.brokenList||[]).forEach(b=>restoreTower(b));
 else if(card.kind==="minion")summonMinion(card.def,gain);
 else applyPowerCard(card.def,slotIdx,gain);
 settleRestoreAfterPick(card);
 G.picksDone++;
 if(typeof addPlayerStat==="function")addPlayerStat("cardsPicked",1);
 if(G.balanceLog)G.balanceLog.cards.push({t:Math.ceil(G.time),
  title:card.title,rarity:cardRarityKey(card),tier:card.tier||1,
  gain:card.gain||1,kind:card.kind,
  code:card.def&&card.def.code?card.def.code:null,
  powerScale:card.def&&card.def.powerScale?card.def.powerScale:1,
  effectiveGain:(card.gain||1)*
   (card.def&&card.def.powerScale?card.def.powerScale:1)});
 logEvent("card_pick",{detail:"chọn "+card.title+" ["+(RARITY_VN[cardRarityKey(card)]||cardRarityKey(card))+"]"});
 sfx("card");
}

