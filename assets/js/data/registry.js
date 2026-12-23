/* ============================================================
   data/registry.js — Đăng ký đơn vị qua registry chung
   QUY TẮC THÊM ĐƠN VỊ MỚI: chỉ thêm MỘT mục dữ liệu vào bảng
   tương ứng trong data/units-data.js (hoặc gọi registerUnit ở
   cuối file đó) gồm tên, chỉ số, sprite/icon, hiệu ứng, giá.
   Hệ thống tự nhận: thẻ roguelite tự ra thẻ xây/gọi, quái tự vào
   pool thả theo wave, skill tự lên thanh skill, nút cây/xưởng tự
   hiện trong giao diện. Không sửa logic lõi, không sửa module khác.
   Ví dụ thêm một tướng mới (chỉ 1 mục dữ liệu):
     registerUnit("minions",{id:"lancer2",name:"Thương Binh",
       desc:"Đâm thương tầm trung",hp:170,dmg:17,rate:0.8,
       range:64,speed:112,scale:1,role:"melee",rarity:"rare"});
   Tướng mới tự xuất hiện trong thẻ gọi tướng, tự đánh quái, tự có máu/
   thanh máu/hồi sinh và hoạt ảnh theo sprite cùng id.
   ============================================================ */
"use strict";
const REGISTRY={
 monsters:MONSTERS,bosses:BOSSES,towers:TOWERS,minions:MINIONS,
 skills:SKILLS,powerCards:POWER_CARDS,workshopStats:STATS,
 labs:LABS,
};
function registerUnit(kind,def){
 if(!REGISTRY[kind])throw new Error("Loại đơn vị không hợp lệ: "+kind);
 if(REGISTRY[kind].some(d=>d.id===def.id))
  throw new Error("Trùng id đơn vị: "+def.id);
 REGISTRY[kind].push(def);
 return def;
}
function unitDef(kind,id){return REGISTRY[kind].find(d=>d.id===id)}
