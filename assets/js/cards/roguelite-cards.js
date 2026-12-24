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
  const lotXac=cur===4?5:cur===9?10:0; /* mốc lột xác Lv5/Lv10 */
  return{
  kind:"tower",def:t,level:cur,baseTier:unitTier(t).minTier,
  /* bậc thẻ tối thiểu = đúng phân cấp, cả thẻ mới lẫn nâng
     cấp: Sử thi luôn tím+, Huyền thoại luôn vàng+ */
  weight:unitCardWeight(t,cur),minTier:unitTier(t).minTier,
  /* phẩm chất thẻ tháp (mới/nâng cấp/lột xác) theo bậc
     rương chứa thẻ, chốt ở rollCardTier/cardRarityKey;
     rarity ở đây chỉ là giá trị tạm trước khi biết bậc
     rương. Phân cấp tháp làm cổng vào rương/cấp vật nâng
     cấp (minTier/baseTier). */
  rarity:cur?unitTierKey(t):"common",
  /* cấp của đơn vị ngay cạnh tên: Tháp Độc Lv3 */
  title:lotXac?tr("CARD_TOWER_EVO_TITLE",{lv:lotXac,
    name:lotXac===10&&t.evo?t.evo.name:t.name,cur:cur,next:cur+1})
   :cur?tr("CARD_TOWER_UP_TITLE",{name:t.name,cur:cur,next:cur+1})
   :tr("CARD_TOWER_NEW_TITLE",{name:t.name}),
  tag:lotXac?tr("CARD_TAG_TOWER_EVO",{lv:lotXac,tier:unitTier(t).name})
   :cur?tr("CARD_TAG_TOWER_UP",{tier:unitTier(t).name})
   :tr("CARD_TAG_TOWER_NEW",{tier:unitTier(t).name}),
  desc:t.desc+(lotXac===5&&t.hidden5
   ?tr("CARD_DESC_EVO5",
     {hidden:t.hidden5.replace(/^Lv5 (ẩn|hidden): /,"")})
   :lotXac===10&&t.evo?tr("CARD_DESC_EVO10",
     {name:t.evo.name,desc:t.evo.desc})
   :cur>=5&&t.hidden5?". "+t.hidden5+(cur>=9&&t.hidden10?". "+t.hidden10:""):""),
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
  const lotXac=!evolving&&(cur===4?5:cur===9?10:0);
  const pct=cur?minionNextUpgradeAdded(cur):0;
  const totalPct=cur?minionAddedPercentTotal(cur+1):0;
  return{
  kind:"minion",def:m,level:cur,baseTier:unitTier(m).minTier,
  /* bậc thẻ tối thiểu = đúng phân cấp: Golem/Mục Sư Sử thi
     luôn tím+ (Rồng Con Sử thi cấp 3 cũng vậy) */
  minTier:unitTier(m).minTier,
  exclusive:evolving?4:0,
  /* phẩm chất thẻ Tướng (gọi mới/nâng cấp/lột xác/tiến
     hoá) theo bậc rương chứa thẻ, chốt ở rollCardTier/
     cardRarityKey; rarity ở đây chỉ là giá trị tạm trước
     khi biết bậc rương. Phân cấp Tướng làm cổng vào
     rương/cấp vật nâng cấp (minTier/baseTier). */
  rarity:!cur?"common"
   :evolving&&unitTierKey(m)!=="mythic"?"legend":unitTierKey(m),
  /* cấp của Tướng ngay cạnh tên: Kiếm Sĩ Lv5 */
  title:evolving?tr("CARD_HERO_EVO_TITLE",
    {name:m.name,cur:cur,next:cur+1})
   :lotXac?tr("CARD_TOWER_EVO_TITLE",{lv:lotXac,name:m.name,
     cur:cur,next:cur+1})
   :cur?tr("CARD_TOWER_UP_TITLE",{name:m.name,cur:cur,next:cur+1})
   :tr("CARD_HERO_CALL_TITLE",{name:m.name}),
  tag:evolving?tr("CARD_TAG_HERO_EVO",{tier:unitTier(m).name})
   :lotXac?tr("CARD_TAG_HERO_METAMORPH",
     {lv:lotXac,tier:unitTier(m).name})
   :cur?tr("CARD_TAG_HERO_UP",{tier:unitTier(m).name})
   :tr("CARD_TAG_HERO_NEW",{tier:unitTier(m).name}),
  desc:evolving&&m.evo?(m.evo.name+": "+m.evo.desc)
   :lotXac?(m.desc+tr("CARD_DESC_HERO_EVO",{lv:lotXac}))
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
function restoreDeclineWarning(b){
 const nextDeclines=restoreDeclines(b)+1;
 const nextLevel=Math.max(1,((b&&b.level)||1)-nextDeclines);
 const nextChance=Math.round(
  restoreChanceForDeclines(nextDeclines)*100);
 return tr("CARD_RESTORE_DECLINE",
  {chance:nextChance,lv:nextLevel});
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
  desc:(firstDeclines
   ?tr("CARD_RESTORE_DESC_DECLINED",{n:firstDeclines,
     name:first.def.name,lv:firstLv,broken:first.level})
   :tr("CARD_RESTORE_DESC_FRESH",
     {name:first.def.name,lv:firstLv}))+
   restoreDeclineWarning(first)+
   tr("CARD_RESTORE_ONLY_TIER",{tier:tierName}),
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
   /* thẻ sức mạnh đã chọn đủ lượt tối đa (0.2.5) hoặc 4005
      chưa mở Thần Thông mà còn nằm trong rương chờ: thẻ chết,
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
 /* thay thẻ chết không được phá bảo đảm ít nhất 1 thẻ đúng
    phẩm chất bậc rương: thẻ đúng bậc bị thay (vd thẻ sức
    mạnh Sử thi đã chọn đủ lượt trong lúc rương chờ) thì thẻ
    thay thế phải có một thẻ đúng bậc rương */
 if(chestTier>=2&&fresh.length&&
  ![...options.filter(c=>!stale(c)),...fresh]
   .some(c=>cardRarityTier(c)===chestTier)){
  for(let attempt=0;attempt<10;attempt++){
   const exact=makeCardOptions(context||"normal",chestTier)
    .find(c=>cardRarityTier(c)===chestTier&&
     c.kind!=="restore"&&c.kind!=="restoreAll"&&
     !(c.kind==="power"&&c.def.key==="magnet")&&
     !options.some(o=>!stale(o)&&o.kind===c.kind&&
      o.def.id===c.def.id)&&!stale(c));
   if(exact){fresh[fresh.length-1]=exact;break}
  }
 }
 G.magnetCardOffers=magnetOffersBefore;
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
   bộ thẻ được bốc (kể cả rương chờ/rương bản đồ), nên tổng số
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
/* ----- GIỚI HẠN CHỌN THẺ SỨC MẠNH TRONG 1 TRẬN (0.2.5) -----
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
 if(typeof nodeLv!=="function")return 0;
 return ["401","402","405","407"].filter(code=>nodeLv(code)>=1).length;
}
function powerCardEligible(c){
 if(powerCardMaxed(c))return false;
 if(c.key==="magnet"&&!magnetCardEligible())return false;
 if(c.key==="castleBow"&&!(typeof castleBowUnlocked==="function"&&castleBowUnlocked()))return false;
 if(c.id==="p_skill"&&thanThongUnlockedCount()<1)return false;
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
    desc=c.desc+tr("CARD_TRAP_UP_DESC");
   }else if(trapFull){
    tag=tr("CARD_TAG_TRAP_FULL");
    lvText="";
    desc=c.desc+tr("CARD_TRAP_FULL_DESC");
   }else{
    tag=tr("CARD_TAG_TRAP_PLACE");
    lvText="";
   }
  }else if(c.key==="magnet"){
   const left=magnetCardRemaining();
   tag=tr("CARD_TAG_POWER_RARE",{note:left<=1
    ?tr("CARD_RARE_LAST"):tr("CARD_RARE_LEFT",{n:left})});
  }else if(c.key==="castleBow"){
   const lv=G.castleBowLevel||1;
   title=c.name+" Lv"+lv+" → Lv"+(lv+1);
   lvText=tr("CARD_BOW_LEVEL",{a:lv,b:lv+1});
  }
  if(c.maxPicks)desc+=tr("CARD_MAX_PICKS_RUN",
   {cur:powerCardPickCount(c),n:c.maxPicks});
  const exclusive=c.exclusive||(c.id==="p_nova"?3:0);
  /* thẻ sức mạnh/bẫy giữ phẩm chất riêng của thẻ: bẫy +
     Khiên Năng Lượng Hiếm cố định, thẻ 4001-4023 Hiếm,
     thẻ đặc biệt Sử Thi/Huyền Thoại/Thần Thoại theo bảng
     dữ liệu. baseTier/minTier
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
   PHẨM CHẤT THẺ ĐƠN VỊ THEO BẬC RƯƠNG (Ngài chốt lại
   24/12/2026): thẻ tháp/Tướng mới, nâng cấp, lột xác/tiến
   hoá, khôi phục có phẩm chất/viền/nhãn góc đúng bậc
   rương (Thường không nhãn, còn lại ghi tier đúng màu);
   thẻ sức mạnh/bẫy giữ phẩm chất riêng của thẻ. Rương
   quyết định (1) phân phối: thẻ cổng bậc cao hơn bậc
   rương không vào bộ bốc, thẻ đúng phân cấp bậc rương
   được tăng trọng số, và luôn có ít nhất 1 thẻ đúng phẩm
   chất bậc rương; (2) mức tăng cấp: cấp cộng = cấp rương
   trừ cấp vật, tối thiểu +1 (xem cardGainForTier), thẻ
   đơn vị mới nhận cấp tương xứng bậc rương (Sử thi Lv2,
   Huyền thoại Lv3, Thần thoại Lv4). card.tier là bậc
   RƯƠNG chứa thẻ, card.rarity là phẩm chất hiện trên thẻ.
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
   thay vì 68,1%. Nay rương QUAY BẬC TRƯỚC theo đúng phân bố
   chestTierDistribution, rồi chỉ thẻ có phẩm chất/thẻ hiếm
   riêng không vượt bậc rương mới được vào bộ thẻ: tỉ lệ
   rương thật bằng tỉ lệ công bố
   ở mọi cấp May Mắn, bất kể đang sở hữu đơn vị nào. Lượt
   trước boss cũng qua cùng cổng tỉ lệ này. Riêng lượt khởi
   đầu không phải rương, giữ nguyên luật cũ (tối đa một Sử
   thi trở lên, trọng số đơn vị mới theo May Mắn).
   Thẻ khôi phục tháp vỡ không ép bậc rương: chỉ rương đúng
   bậc tháp mới được gắn thẻ (0.1.41). */
/* QUY CHUẨN THẺ (0.1.36, Ngài chốt): cấp cộng = CẤP RƯƠNG TRỪ
   CẤP VẬT, tối thiểu +1. Cấp vật = phân cấp của đơn vị/thẻ
   (Thường 1 · Hiếm 2 · Sử thi 3 · Huyền thoại 4 · Thần thoại 5).
   Ví dụ: thẻ nâng cấp Rồng Sử thi cấp 3 trong rương Huyền
   thoại cấp 4 ra +1 (4-3), không phải +4; đồ Thường cấp 1
   trong rương Sử thi cấp 3 ra +2 (3-1); rương cùng cấp vật
   ra +1.
   Bảng đầy đủ (hàng rương, cột vật 1..5):
   rương 1: +1 +1 +1 +1 +1 · rương 2: +1 +1 +1 +1 +1
   rương 3: +2 +1 +1 +1 +1 · rương 4: +3 +2 +1 +1 +1
   rương 5: +4 +3 +2 +1 +1
   Thẻ gọi/xây đơn vị MỚI nhận cấp tương xứng bậc rương
   (Ngài chốt lại 24/12/2026): cấp vật tính bậc 1 nên rương
   Hiếm gọi Lv1, Sử thi Lv2, Huyền thoại Lv3, Thần thoại
   Lv4: Pháp Sư Băng/Kỵ Sĩ trong rương Sử thi là thẻ Sử
   thi gọi thẳng Lv2, không còn thẻ Thường Lv1 ngang rương
   Hiếm. Phân cấp đơn vị làm CỔNG vào rương (cardGateTier:
   đơn vị Sử thi chỉ xuất hiện từ rương Sử thi trở lên),
   không trừ vào cấp cộng của thẻ mới. Thẻ nâng cấp cấp vật
   theo phân cấp đơn vị, thẻ sức mạnh/bẫy theo phẩm chất
   thẻ (Chí Mạng Hiếm bậc 2 trong rương Sử thi bậc 3 vẫn
   +1 = +6%, đúng công thức). */
function cardRarityTier(card){
 return {common:1,rare:2,epic:3,legend:4,mythic:5}
  [cardRarityKey(card)]||1;
}
function cardItemTier(card){
 if((card.kind==="tower"||card.kind==="minion")&&!card.level)
  return 1;
 return clamp(card.baseTier||card.minTier||1,1,5);
}
/* cổng bậc rương theo phân cấp đơn vị/phẩm chất thẻ sức
   mạnh: thẻ chỉ vào rương từ bậc này trở lên */
function cardGateTier(card){
 return clamp(card.minTier||card.baseTier||1,1,5);
}
/* PHẨM CHẤT THẺ ĐƠN VỊ THEO BẬC RƯƠNG (Ngài chốt lại
   24/12/2026, thay luật thẻ mới Lv1 Thường của 0.1.104):
   thẻ tháp/Tướng: gọi/xây mới, nâng cấp, lột xác/tiến hoá,
   khôi phục: phẩm chất, viền và nhãn góc theo đúng bậc
   rương chứa thẻ (card.tier): rương Thường thẻ Thường
   KHÔNG nhãn, Hiếm nhãn Hiếm xanh lá, Sử thi nhãn Sử Thi
   tím, Huyền thoại nhãn Huyền Thoại vàng, Thần thoại nhãn
   Thần Thoại 7 màu. Gọi Pháp Sư Băng/Kỵ Sĩ trong rương Sử
   thi là thẻ Sử thi, tuyệt đối không phải Thường. Thẻ sức
   mạnh/bẫy giữ phẩm chất riêng của thẻ (bẫy + Khiên Năng
   Lượng Hiếm, thẻ 4001-4023 Hiếm, thẻ đặc biệt theo bảng
   dữ liệu): Chí Mạng trong rương Sử thi vẫn Hiếm. Mọi nơi
   hiện viền/nhãn/log thẻ đều qua đây; thẻ cũ trong rương
   chờ có sẵn card.tier nên hiện đúng bậc rương ngay. */
function cardRarityKey(card){
 if(!card||!card.def)return (card&&card.rarity)||"common";
 if(card.kind==="power")
  return card.def.key==="trap"?"rare":(card.def.rarity||"common");
 if(card.tier)
  return {1:"common",2:"rare",3:"epic",4:"legend",
   5:"mythic"}[clamp(card.tier,1,5)]||"common";
 return card.rarity||unitTierKey(card.def);
}
function cardGainForTier(chestTier,itemTier){
 return Math.max(1,clamp(chestTier||1,1,5)-clamp(itemTier||1,1,5));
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
/* phân bố bậc RƯƠNG theo cấp may mắn: bậc rương quay TRƯỚC
   theo đúng phân bố này (makeCardOptions), nên đây là tỉ lệ
   rương thật, không còn là tỉ lệ danh nghĩa bị minTier phá */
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
function rollCardTier(card,forcedTier){
 if(card.kind==="restore"||card.kind==="restoreAll"){
  /* khôi phục chỉ vào rương đúng bậc tháp: phẩm chất thẻ
     trùng bậc rương */
  card.rarity=cardRarityKey(card);
  card.gain=1;return card;
 }
 if(card.exclusive){
  /* thẻ hiếm riêng cũng theo quy chuẩn chung: cấp cộng =
     cấp rương trừ cấp vật (cấp hiếm riêng), tối thiểu +1;
     thẻ sức mạnh hiếm riêng giữ phẩm chất của thẻ (Khiên
     Bất Hoại Sử Thi trong rương Huyền Thoại vẫn Sử Thi),
     thẻ tiến hoá Tướng phẩm chất theo bậc rương */
  card.tier=forcedTier||card.exclusive;
  card.rarity=cardRarityKey(card);
  card.gain=cardGainForTier(card.tier,card.exclusive);
  if(card.gain>1)retitleGainCard(card);
  return card;
 }
 let tier;
 if(forcedTier)tier=forcedTier;
 else{
  const rates=chestTierRates();
  const r=Math.random()*100;
  tier=5;let cum=0;
  for(let i=0;i<5;i++){cum+=rates[i];if(r<cum){tier=i+1;break}}
 }
 /* tháp/Tướng/bẫy cấp cao: thẻ không thấp hơn bậc tối thiểu
    (= đúng phân cấp) và không vượt trần bậc nếu có (lượt
    khởi đầu đã có một Sử thi thì thẻ khác tối đa bậc Lá) */
 tier=Math.max(tier,card.minTier||1);
 if(card.maxTier)tier=Math.min(tier,Math.max(card.maxTier,card.minTier||1));
 let gain=cardGainForTier(tier,cardItemTier(card));
 /* không cộng vượt trần đơn vị: cấp cộng thật ghi đúng trên thẻ */
 if(card.kind==="tower")
  gain=Math.min(gain,Math.max(1,TOWER_MAX_LEVEL-(card.level||0)));
 if(card.kind==="minion")
  gain=Math.min(gain,Math.max(1,minionMaxLevel()-(card.level||0)));
 /* bẫy chỉ nâng tối đa 5 lần: cấp cộng không vượt trần đoạn cao nhất */
 if(card.kind==="power"&&card.def.key==="trap"){
  const placed=placedTrapSectors(card.def.val);
  const curMax=placed.length?Math.max(...placed.map(x=>x.level)):0;
  gain=Math.min(gain,Math.max(1,5-curMax));
 }
 /* nam châm tối đa 5 cấp: cấp cộng không vượt trần 5 */
 if(card.kind==="power"&&card.def.key==="magnet")
  gain=Math.min(gain,Math.max(1,5-magnetLevel()));
 /* card.tier = bậc rương (tính cấp cộng); phẩm chất thẻ
    đơn vị chốt lại theo đúng bậc này, thẻ sức mạnh/bẫy giữ
    phẩm chất riêng */
 card.tier=tier;card.gain=gain;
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
   ?tr("CARD_METAMORPH_NAME",{lv:10,name:card.def.evo.name})
   :lv<5&&next>=5?tr("CARD_METAMORPH_NAME",
     {lv:5,name:card.def.name}):card.def.name});
  card.lvText=(lv?tr("CARD_GAIN_LVTEXT",{a:lv,b:next})
   :tr("CARD_PLACE_NEW_LV",{n:next}))
   +(next>=10?"\n"+tr("CARD_METAMORPH_BADGE",{lv:10})
    :next>=5&&(lv<5||!lv)
     ?"\n"+tr("CARD_METAMORPH_BADGE",{lv:5}):"");
  if(next>=TOWER_MAX_LEVEL&&card.def.evo)
   card.desc+=tr("CARD_EVO_REACH10",
    {name:card.def.evo.name,desc:card.def.evo.desc});
  else if(lv<5&&next>=5&&card.def.hidden5)
   card.desc+=tr("CARD_EVO_REACH5",{hidden:
    card.def.hidden5.replace(/^Lv5 (ẩn|hidden): /,"")});;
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
   :lv<10&&next>=10?tr("CARD_METAMORPH_NAME",
     {lv:10,name:card.def.name})
   :lv<5&&next>=5?tr("CARD_METAMORPH_NAME",
     {lv:5,name:card.def.name}):card.def.name});
  card.lvText=(lv?tr("CARD_GAIN_LVTEXT",{a:lv,b:next})
   :tr("CARD_CALL_NEW_LV",{n:next}))
   +(lv&&next>=minionMaxLevel()?"\n"+tr("CARD_EVO_BADGE")
    :next>=10&&(lv<10||!lv)
     ?"\n"+tr("CARD_METAMORPH_BADGE",{lv:10})
    :next>=5&&(lv<5||!lv)
     ?"\n"+tr("CARD_METAMORPH_BADGE",{lv:5}):"");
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
    card.desc=card.desc.replace(tr("CARD_TRAP_UP_DESC"),"")+
     tr("CARD_TRAP_UP_MORE_DESC",{g:g});
   }else{
    card.desc+=tr("CARD_TRAP_HIGH_TIER_DESC",{g:g});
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
 const exclude=new Set(),out=[];
 const add=c=>{if(c){out.push(c);exclude.add(c.kind+":"+c.def.id)}};
 let T=towerCardOptions(),M=minionCardOptions();
 let P=powerCardOptions();
 /* đầu trận chưa có đơn vị: thẻ hiếm riêng bậc Tím trở lên
    chưa xuất hiện ở lượt khởi đầu */
 if(context==="start")P=P.filter(c=>!c.exclusive||c.exclusive<=2);
 /* Chúa Tể Chiến Trường cần có tháp/Tướng đang sở hữu mới có nghĩa */
 if(!Object.keys(G.towers).length&&!Object.keys(G.minions).length)
  P=P.filter(c=>c.def.key!=="warlord");
 /* MỌI nguồn thẻ (khởi đầu, lên cấp, rương 30 giây, rương
    bản đồ, trước boss) đều quay bậc TRƯỚC theo đúng tỉ lệ
    May Mắn, rồi lọc thẻ theo bậc đó: thẻ Sử thi không còn
    tự biến mọi rương chứa nó thành Tím ngoài tỉ lệ nữa.
    Lượt khởi đầu trước đây không qua cổng này nên Tím thật
    10,56% ở May Mắn 0, gấp hơn đôi tỉ lệ công bố 4,686%. */
 const chestTier=forcedTier?clamp(Math.floor(forcedTier),1,5):rollChestTier();
 if(chestTier){
  /* cổng phân phối theo PHẨM CHẤT THẬT của thẻ (0.1.103):
     thẻ phẩm chất cao hơn bậc rương không vào bộ bốc: rương
     Thường chỉ có thẻ Thường, thẻ Hiếm (kể cả Khiên Năng
     Lượng, chuột nguyên tố, Cung Lâu Đài) chỉ từ rương Hiếm
     trở lên, Sử Thi từ rương Sử Thi trở lên... Rương cao vẫn
     chứa thẻ phẩm chất thấp hơn, bù bằng cấp cộng nhiều hơn */
  const eligible=c=>cardGateTier(c)<=chestTier&&
   (!c.exclusive||c.exclusive<=chestTier);
  T=T.filter(eligible);M=M.filter(eligible);P=P.filter(eligible);
  /* rương bậc cao phải thật sự có cơ hội chứa đơn vị/thẻ hiếm
     riêng cùng bậc, không chỉ là thẻ Thường cộng nhiều cấp:
     tăng trọng số thẻ đúng phân cấp của bậc rương. Thẻ sức
     mạnh Hiếm thường (không phải bẫy/Nam Châm) giữ nguyên
     trọng số cũ như trước 0.1.103, không nhân thêm x3 để
     rương Hiếm không ngập thẻ Hiếm */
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
  /* đóng dấu bậc rương lên thẻ đơn vị ngay từ bộ bốc: phẩm
     chất/viền/nhãn thẻ đơn vị theo bậc này (rollCardTier
     chốt lại sau, gồm trần bậc lượt khởi đầu) */
  T.forEach(c=>c.tier=chestTier);
  M.forEach(c=>c.tier=chestTier);
 }
 /* QUAY NHÓM ĐỀU NHAU (0.1.44): mỗi ô trong 3 ô chọn nhóm
    ngẫu nhiên đều nhau giữa tháp/Tướng/sức mạnh còn thẻ khả
    dụng, rồi bốc 1 thẻ trong nhóm theo trọng số. Không cố
    định tổ hợp: 3 tháp, 2 Tướng + 1 sức mạnh, 3 sức mạnh...
    đều có thể ra. Nhóm hết thẻ (pool rỗng sau lọc bậc rương,
    đầy ô, cấp tối đa) thì các nhóm còn lại chia đều 1/2
    hoặc nhóm duy nhất còn thẻ. */
 const pools={tower:T,minion:M,power:P};
 let startEpicPicked=false;
 for(let slot=0;slot<3;slot++){
  /* LƯỢT KHỞI ĐẦU TỐI ĐA MỘT ĐƠN VỊ SỬ THI TRỞ LÊN (giữ luật
     cũ): đã ra 1 tháp/Tướng Sử thi+ thì các ô đơn vị sau chỉ
     còn Thường/Hiếm: không bao giờ có 2 thẻ tím/vàng ngay
     lần đầu, nhất là khi May Mắn 0. Đây là trần bậc khởi đầu,
     không phải cố định tổ hợp nhóm. */
  const poolFor=kind=>{
   const pool=pools[kind];
   return (context==="start"&&startEpicPicked&&kind!=="power")
    ?pool.filter(c=>unitTier(c.def).minTier<3):pool;
  };
  const groups=Object.keys(pools).filter(kind=>
   poolFor(kind).some(c=>!exclude.has(c.kind+":"+c.def.id)));
  if(!groups.length)break;
  const kind=groups[Math.floor(Math.random()*groups.length)];
  const card=weightedPick(poolFor(kind),exclude);
  if(!card)break;
  add(card);
  if(context==="start"&&(card.kind==="tower"||card.kind==="minion")&&
   !card.level&&unitTier(card.def).minTier>=3)
   startEpicPicked=true;
 }
 /* BẢO ĐẢM THẺ ĐÚNG BẬC RƯƠNG (Ngài chốt 24/12/2026):
    rương bậc nào cũng có ÍT NHẤT 1 thẻ phẩm chất đúng bậc
    đó: thẻ đơn vị vốn đã theo bậc rương nên chỉ còn trường
    hợp cả 3 ô đều ra thẻ sức mạnh dưới bậc rương mới phải
    thay ô cuối bằng 1 thẻ đúng bậc bốc theo trọng số.
    Trước sửa harness đo rương Sử thi 95% không có thẻ Sử
    thi nào. Lượt khởi đầu không phải rương nên không bảo
    đảm. Không còn thẻ đúng bậc khả dụng thì lấy thẻ phẩm
    chất cao nhất còn khả dụng (từ Sử thi trở lên), không
    để rương cao ra toàn Thường/Hiếm. Thẻ khôi phục gắn sau
    đúng bậc rương nên không phá bảo đảm. */
 if(context!=="start"&&chestTier>=2&&out.length&&
  !out.some(c=>cardRarityTier(c)===chestTier)){
  const all=[...T,...M,...P];
  let candidates=all.filter(c=>cardRarityTier(c)===chestTier);
  if(!candidates.length&&chestTier>=3){
   const best=Math.max(0,...all.map(c=>cardRarityTier(c)));
   if(best>=3)candidates=all.filter(c=>cardRarityTier(c)===best);
  }
  const exact=weightedPick(candidates,exclude);
  if(exact)out[out.length-1]=exact;
 }
 if(context==="start"){
  const epicUnits=out.filter(c=>(c.kind==="tower"||c.kind==="minion")&&
   unitTier(c.def).minTier>=3);
  if(epicUnits.length===1)
   out.forEach(c=>{if(c!==epicUnits[0])c.maxTier=2});
 }
 if(chestTier){
  /* QUY CHUẨN CHUNG (0.1.36): MỌI thẻ trong rương đều tính
     cấp cộng theo CẤP RƯƠNG trừ cấp vật của chính thẻ đó,
     không riêng Rồng hay thẻ đạt bậc rương. Ví dụ rương Sử
     thi cấp 3: đồ Thường +2, đồ Hiếm +1, đồ Sử thi +1. */
  out.forEach(c=>{c.maxTier=chestTier;rollCardTier(c,chestTier)});
 }
 /* KHÔNG chèn thẻ khôi phục lúc bốc thẻ: rương để dành quay
    bình thường, thẻ khôi phục chỉ gắn vào rương ĐÚNG BẬC tháp
    mở đầu tiên sau khi tháp vỡ qua offerRestoreIfPending() */
 /* thẻ Nam Châm lọt vào bộ thẻ cuối cùng = tính 1 lần xuất
    hiện trong trận, trừ vào ngân sách 5 trừ cấp cây */
 if(G&&out.some(c=>c.kind==="power"&&c.def.key==="magnet"))
  G.magnetCardOffers=magnetCardOffers()+1;
 /* xáo vị trí thẻ */
 return out.sort(()=>Math.random()-0.5);
}
/* máu gốc theo phân cấp: Thường 420-520 · Hiếm 500-570 ·
   Sử thi 650-820, cộng dồn chuỗi cấp + cây kỹ năng + thẻ */
const SUB_TOWER_HP={archer:420,cannon:520,frost:540,tesla:520,venom:500,
 flame:570,quake:820,void:650,light:650,heal:760};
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
 /* Địa Chấn gom quái: tháp bất tử; Thiên Mệnh 4025: bất tử
    toàn đội 5 giây (0.2.5) */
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
 fxPool("explosions",t.x,t.y-24,{scale:1.2,layer:3});
 fxPool("smoke",t.x,t.y-14,{scale:1.3,layer:2});
 fx("impacts/ground-slam",t.x,t.y+10,{scale:1.3,layer:1});
 G.shake=Math.max(G.shake,save.settings.shake?6:0);
 sfx("boom");
}
function towerTransformFx(t){
 fx("ui/loot-beam",t.x,t.y-40,{scale:1.8,layer:3});
 fxPool("levelup",t.x,t.y-30,{scale:1.8,layer:3});
 logEvent("tower_transform",{detail:t.def.name+" biến hình thành "+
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
  if(oldLv<5&&existing.level>=5||oldLv<10&&existing.level>=10){
   existing.hiddenT=0.8;
   const st=existing.level>=10?2:1;
   fx("ui/loot-beam",existing.x,existing.y-40,{scale:st===2?2.1:1.6,layer:3});
   fxPool("levelup",existing.x,existing.y-30,{scale:st===2?2.1:1.6,layer:3});
   fxPool("build",existing.x,existing.y-20,{scale:st===2?1.7:1.3,layer:3});
   addText(existing.x,existing.y-96,
    tr("FLOAT_METAMORPH",{lv:st===2?10:5,
     name:st===2?(def.evo?def.evo.name:def.name):def.name}),
    st===2?"#ffd94d":unitElementColor(def),st===2?20:17);
   logEvent("tower_transform",{detail:def.name+" lột xác Lv"+
    (st===2?10:5)});
   G.shake=Math.max(G.shake,save.settings.shake?(st===2?6:4):0);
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
     đúng % máu tối đa tích lũy trong trận (4008, 0.2.5) */
  shield:percentOfInt(subTowerMaxHp(def,startLv),G.towerShieldPercent||0),
  maxShield:percentOfInt(subTowerMaxHp(def,startLv),G.towerShieldPercent||0)};
 G.towers[def.id]=t;
 /* dựng lại bằng bất kỳ đường nào cũng dọn trạng thái khôi
    phục của tháp này ngay (0.1.93), không để thẻ/cờ cũ sót */
 syncRestoreState(def.id);
 if(startLv>=5){t.hiddenT=0.8;
  addText(pos.x,pos.y-96,
   tr("FLOAT_METAMORPH",{lv:startLv>=10?10:5,
    name:startLv>=10?(def.evo?def.evo.name:def.name):def.name}),
   startLv>=10?"#ffd94d":unitElementColor(def),startLv>=10?20:17)}
 fx("arcane/magic-circle",pos.x,pos.y,{scale:1.2,layer:0});
 fxPool("build",pos.x,pos.y-24,{scale:1.3,layer:2});
 fxPool("crafting",pos.x,pos.y-14,{scale:1,layer:2});
 if(isEvolvedTower(t))towerTransformFx(t);
 if(G.balanceLog)G.balanceLog.builds.push({t:Math.ceil(G.time),
  action:"đặt",name:def.name,level:startLv,slotName:slotDef(slot).name});
 logEvent("build",{detail:def.name+" cấp "+startLv+" tại "+slotDef(slot).name});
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
 fxPool("heal",pos.x,pos.y-40,{scale:1.1,layer:3});
 logEvent("build",{detail:"khôi phục "+def.name+" cấp "+t.level+
  (restoreDeclines(broken)
   ?" (cấp lúc vỡ "+broken.level+", đã bỏ qua khôi phục "+
    restoreDeclines(broken)+" lần)":"")+
  " tại "+slotDef(slot).name});
 sfx("build");return t;
}
function summonMinion(def,gain){
 gain=Math.max(1,gain||1);
 const existing=G.minions[def.id];
 /* CHỐT CHẶN TRẦN TƯỚNG KHI TRIỆU HỒI (0.1.39): Tướng MỚI
    không bao giờ vượt trần slot Tướng hiện tại (khởi đầu
    2 slot tháp = tối đa 4 Tướng; mở thêm slot mới tăng trần).
    Thẻ trong rương chờ bốc từ trước lúc chưa đủ Tướng cũng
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
  fxPool("summon",existing.x,existing.y-16,{scale:1.2,layer:2});
  if(oldLv<5&&existing.level>=5||oldLv<10&&existing.level>=10){
   const st=existing.level>=10?2:1;
   fx("ui/loot-beam",existing.x,existing.y-40,{scale:st===2?2.1:1.6,layer:3});
   fxPool("levelup",existing.x,existing.y-30,{scale:st===2?2.1:1.6,layer:3});
   addText(existing.x,existing.y-104,
    "LỘT XÁC Lv"+(st===2?10:5)+" · "+def.name,
    st===2?"#ffd94d":unitElementColor(def),st===2?20:17);
   logEvent("minion_evolve",{detail:def.name+" lột xác Lv"+(st===2?10:5)});
   G.shake=Math.max(G.shake,save.settings.shake?(st===2?6:4):0);
  }
  if(!wasEvolved&&existing.level>=minionMaxLevel()){
   fx("ui/loot-beam",existing.x,existing.y-40,{scale:1.8,layer:3});
   fxPool("levelup",existing.x,existing.y-30,{scale:1.8,layer:3});
    logEvent("minion_evolve",{detail:def.name+" tiến hoá thành "+
    (def.evo?def.evo.name:def.name)});
   G.shake=Math.max(G.shake,save.settings.shake?5:0);
  }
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
 if(startLv>=5)addText(mn.x,mn.y-104,
  "LỘT XÁC Lv"+(startLv>=10?10:5)+" · "+def.name,
  startLv>=10?"#ffd94d":unitElementColor(def),startLv>=10?20:17);
 fxPool("summon",mn.x,mn.y-10,{scale:1.35,layer:2});
 fx("arcane/magic-circle",mn.x,mn.y,{scale:1.1,layer:0});
 sfx("summon");return mn;
}
function applyPowerCard(c,sector,gain){
 gain=Math.max(1,gain||1);
 /* đếm LƯỢT CHỌN (0.2.5): cộng nhiều cấp từ rương xịn vẫn
    chỉ tính 1 lượt; đã đủ maxPicks thì không áp thêm nữa */
 if(powerCardMaxed(c))return false;
 if(!G.powerCardPicks)G.powerCardPicks={};
 G.powerCardPicks[c.id]=powerCardPickCount(c)+1;
 const k=c.key,v=c.val;
 if(k==="mouseDmg")G.cardMul.mouseDmgPicks+=gain;
 else if(k==="mouseRadius")G.cardMul.mouseRadius+=v*gain;
 else if(k==="mouseSpeed")G.cardMul.mouseSpeedPicks+=gain;
 else if(k==="crit")G.cardMul.crit=Math.min(36,(G.cardMul.crit||0)+v*gain);
 /* 4004: +6%/lần chọn, tối đa 6 lần = 36% từ thẻ, trần cứng
    36 kể cả rương xịn cộng nhiều cấp trong 1 lượt */
 else if(k==="skillDmg")G.cardMul.skillDmgPicks+=gain;
 else if(k==="cdr")G.cardMul.cdrPicks+=gain;
 else if(k==="towerHp"){
  /* 4006 (0.2.5): máu Lâu Đài +15% và máu tháp +15% mỗi cấp
     thẻ, cộng điểm % (không cộng phẳng 60 như trước) */
  G.cardMul.castleHpPercent=(G.cardMul.castleHpPercent||0)+v*gain;
  G.cardMul.castleHpTowerPercent=(G.cardMul.castleHpTowerPercent||0)+v*gain;
  applyDerived(true);refreshTowerHp();refreshMinionHp();
  healTower(percentOfInt(G.maxHp,v*gain))}
 else if(k==="regen")G.cardMul.regen+=v*gain;
 else if(k==="shield"){
  /* Khiên Năng Lượng 4008 Hiếm (0.2.5, Ngài chốt): khiên bằng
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
   fxPool("shield",t.x,t.y-34,{scale:1.1,layer:2})}
  fxPool("shield",CX,CY-40,{scale:1.5,layer:2});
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
  fxPool("shield",CX,CY-50,{scale:1.3,layer:2})}
 else if(k==="minionDmg"){G.cardMul.minionDmgPicks+=gain;
  G.cardMul.minionHpBonusPicks+=gain;applyDerived(false);refreshMinionHp()}
 else if(k==="healNow"){healTower(percentOfInt(G.maxHp,Math.min(100,v*gain)));
  for(const id in G.minions){const m=G.minions[id];if(m.alive)m.hp=m.maxHp}
  for(let i=0;i<5;i++)fxPool("heal",CX+rand(-90,90),CY+rand(-70,30),{scale:1,layer:2});sfx("heal")}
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
  fxPool("shield",CX,CY-50,{scale:1.4,layer:2})}
 else if(k==="repair"){
  for(const id in G.towers){const t=G.towers[id];
   t.hp=Math.min(t.maxHp,t.hp+percentOfInt(t.maxHp,v*gain));
   fxPool("crafting",t.x,t.y-30,{scale:1,layer:2})}
  for(const id in G.minions){const m=G.minions[id];
   if(m.alive)m.hp=Math.min(m.maxHp,m.hp+percentOfInt(m.maxHp,100))}
  sfx("build")}
 else if(k==="minionHpCard"){G.cardMul.minionHpPicks+=gain;
  applyDerived(false);refreshMinionHp()}
 else if(k==="respawn"){G.respawnCut=(G.respawnCut||0)+v*gain;
  fxPool("heal",CX,CY-60,{scale:1.2,layer:3});sfx("summon")}
 else if(k==="castleBow"){G.castleBowLevel=(G.castleBowLevel||1)+gain;
  fxPool("card",CX,CY-110,{scale:1.1,layer:3});
 }
 else if(k==="nova")G.nova+=v*gain;
 else if(k==="magnet"){/* +cấp nam châm, trần tổng 5 cấp:
   cấp 1-5 kéo bị động toàn bộ vàng/EXP, xa nhất 8→4 giây */
  G.cardMul.magnetXpPicks+=
   Math.min(gain,Math.max(0,5-magnetLevel()))}
 else if(k==="aegis"){
  G.shieldBonusMax=(G.shieldBonusMax||0)+v*gain;
  G.shield=castleShieldMax();
  fxPool("shield",CX,CY-40,{scale:1.8,layer:3});sfx("heal");
 }
 else if(k==="fateHeal"){
  /* Thiên Mệnh 4025 (0.2.5): hồi đầy máu + BẤT TỬ TOÀN ĐỘI
     5 giây: Lâu Đài, toàn bộ tháp và Tướng không nhận sát
     thương trong 5 giây (G.teamInvulnT, trừ dần ở updateGame) */
  G.hp=G.maxHp;G.shield=castleShieldMax();
  G.teamInvulnT=Math.max(G.teamInvulnT||0,5);
  for(const id in G.towers){const t=G.towers[id];t.hp=t.maxHp;
   t.invulnT=Math.max(t.invulnT||0,5);
   fxPool("heal",t.x,t.y-40,{scale:1.2,layer:3})}
  for(const id in G.minions){const m=G.minions[id];
   if(m.alive){m.hp=m.maxHp;m.invulnT=Math.max(m.invulnT||0,5)}}
  for(let i=0;i<8;i++)fxPool("heal",CX+rand(-110,110),CY+rand(-80,30),{scale:1.2,layer:3});
  sfx("heal");
 }
 else if(k==="elementStorm"){
  G.nova+=gain;
  G.chainChancePercent=Math.min(90,(G.chainChancePercent||0)+25*gain);
  G.burn+=gain;
  G.freezeChancePercent=Math.min(60,(G.freezeChancePercent||0)+15*gain);
  fxPool("el_lightning",CX,CY-80,{scale:1.6,layer:3});sfx("zap");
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
 if(G.balanceLog)G.balanceLog.cards.push({t:Math.ceil(G.time),
  title:card.title,rarity:cardRarityKey(card),tier:card.tier||1,
  gain:card.gain||1,kind:card.kind});
 logEvent("card_pick",{detail:"chọn "+card.title+" ["+(RARITY_VN[cardRarityKey(card)]||cardRarityKey(card))+"]"});
 sfx("card");
}

