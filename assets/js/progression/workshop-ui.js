/* ============================================================
   workshop-ui.js — Giao diện Chơi Thua Vào Đây (cây 63 nút)
   Game Tháp Tháp Tháp · module classic script
   ============================================================ */
"use strict";
/* ---------------- CHƠI THUA VÀO ĐÂY (0.1.49) ----------------
   Không còn tab Xưởng / Nghiên Cứu / Thần Thông: mọi nâng
   cấp vĩnh viễn nằm trong một cây kỹ năng 63 nút duy nhất.
   Mỗi lần bấm một nút chỉ mua đúng 1 cấp. */
let wsTab="tree";
function currencyPills(){
 $("curCoins").textContent=fmtBig(save.coins);
 if($("curGems"))$("curGems").textContent=fmtBig(save.gems||0);
 if($("curShards"))$("curShards").textContent=fmtBig(save.shards||0);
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
 pickTreeBackground();
 show("menu",false);show("summary",false);show("upgrades",true);
 renderWorkshop();
}
