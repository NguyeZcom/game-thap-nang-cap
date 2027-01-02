/* ============================================================
   workshop-ui.js: Giao diện Chơi Thua Vào Đây (cây 66 nút)
   Game Tháp Tháp Tháp · module classic script
   ============================================================ */
"use strict";
/* ---------------- CHƠI THUA VÀO ĐÂY (0.1.49) ----------------
   Không còn tab Xưởng / Nghiên Cứu / Thần Thông: mọi nâng
   cấp vĩnh viễn nằm trong một cây kỹ năng 66 nút duy nhất.
   Mỗi lần bấm một nút chỉ mua đúng 1 cấp. */
let wsTab="tree";
function currencyPills(){
 /* số tài nguyên hiện ĐỦ chữ số (dấu chấm ngăn nghìn) tới
    dưới 1 triệu, lớn hơn mới viết tắt để không tràn bảng */
 const full=v=>Math.abs(v||0)<1000000
  ?Math.round(v||0).toLocaleString("vi-VN"):fmtBig(v);
 $("curCoins").textContent=full(save.coins);
 if($("curGems"))$("curGems").textContent=full(save.gems||0);
 if($("curShards"))$("curShards").textContent=(save.shards||0)%1?fmtDecimal(save.shards||0):full(save.shards||0);
}
function renderWorkshop(){
 menuStats();currencyPills();
 wsTab="tree";
 const treeWrap=$("treeWrap");
 if(treeWrap)treeWrap.classList.remove("hidden");
 bindSkillTree();renderTreeDetail();startTreeAnimation();
 requestAnimationFrame(drawSkillTree);
 setTimeout(drawSkillTree,350);
}
function openUpgrades(){
 /* nền giả giấy full khung (pickTreeBackground giữ để sau này
    thêm ảnh nền vào danh sách là random như cũ) */
 screen="upgrades";
 pickTreeBackground();
 show("menu",false);show("summary",false);show("worldMap",false);
 show("hud",false);show("pause",false);show("levelup",false);
 show("permBar",false);show("permTip",false);show("pauseTip",false);
 show("bosswrap",false);show("dpsBox",false);show("chestOpen",false);
 if($("placeBar"))$("placeBar").classList.add("hidden");
 if(typeof hidePermTip==="function")hidePermTip();
 document.body.classList.remove("playing","paused","placing","place-hover");
 show("upgrades",true);
 if(window.__worldMapFx)window.__worldMapFx.stop();
 if(typeof syncWorldMapButtons==="function")syncWorldMapButtons();
 if(typeof syncThanThongButtons==="function")syncThanThongButtons();
 if(typeof pickUpgradesBgm==="function")pickUpgradesBgm(true);
 if(typeof updateBgmContext==="function")updateBgmContext(true);
 renderWorkshop();
 if(typeof onboardEnterUpgrades==="function")onboardEnterUpgrades();
}
