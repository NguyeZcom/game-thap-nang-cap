/* ============================================================
   balance-workshop.js: Số lớn + bảng chỉ số vĩnh viễn
   Game Tháp Tháp Tháp · module classic script
   ============================================================ */
"use strict";
/* ---------------- CHỈ SỐ VĨNH VIỄN (0.1.49) ----------------
   Mọi chỉ số vĩnh viễn chỉ còn MỘT nguồn duy nhất: cây kỹ
   năng 66 nút trong Chơi Thua Vào Đây (skilltree.js, treeFx).
   Xưởng, Nghiên Cứu và tab Thần Thông đã gộp hết vào cây.
   Bảng STATS dưới đây chỉ còn vai trò định nghĩa giá trị
   hiển thị/tính trận theo tổng hiệu lực cây (statLv trả tổng
   điểm %/giá trị từ treeBonus), cộng thẻ roguelite trong
   trận ở statValueAt() (labs-cards-uw-tier.js).
   Trong trận chỉ có VÀNG và EXP; ngoài trận thêm LINH THẠCH
   và MẢNH VỠ TINH THỂ (đá đỏ). */
/* Số lớn rút gọn bằng hậu tố nguyên làm tròn lên, không bao giờ có
   phần thập phân: 12.345 -> 13K, 1.234.567 -> 2M. */
function fmtBig(n){
 const suffix=["","K","M","B","T","Qa","Qi","Sx","Sp","Oc","No","Dc",
  "UDc","DDc","TDc","QaDc","QiDc","SxDc","SpDc","OcDc","NoDc","Vg"];
 if(typeof n==="bigint"){
  let v=n<0n?-n:n;
  if(v<10000n)return (n<0n?"-":"")+v.toLocaleString(numberLocale());
  let i=0,div=1n;
  while(i<suffix.length-1&&v>=div*1000000n){div*=1000n;i++}
  div*=1000n;i++;
  let q=(v+div-1n)/div;
  if(q>=1000n&&i<suffix.length-1){q=(q+999n)/1000n;i++}
  return (n<0n?"-":"")+q.toLocaleString(numberLocale())+suffix[i];
 }
 let v=Math.ceil(Math.abs(Number(n)||0));
 if(v<10000)return (Number(n)<0?"-":"")+v.toLocaleString(numberLocale());
 let i=0,div=1;
 while(i<suffix.length-1&&v>=div*1000000){div*=1000;i++}
 div*=1000;i++;
 let q=Math.ceil(v/div);
 if(q>=1000&&i<suffix.length-1){q=Math.ceil(q/1000);i++}
 return (Number(n)<0?"-":"")+q.toLocaleString(numberLocale())+suffix[i];
}
/* Chỉ số phần trăm hiển thị bằng số gốc kèm dấu % (0.1.57,
   Ngài chốt): gốc 100%, nâng lên 125%: không ghi "+0%",
   không ghi "điểm %". Dùng chung cho bảng chỉ số và các
   dòng phần trăm trong tooltip thẻ trong trận. */
const fmtBaseTotal=v=>fmtDecimal(v)+"%";
function fmtDmgVal(v){return tr("STAT_FMT_PER_HIT",{n:fmtN(v)})}
/* val(eff): eff = tổng hiệu lực cây cho chỉ số đó
   (điểm % cộng thêm, hoặc giá trị tuyệt đối ghi rõ từng dòng) */
const STATS=[
 /* eff = sát thương chuột tuyệt đối từ 5 nút Bậc (0.1.72),
    thẻ trong trận cộng % trên số này ở statValueAt */
 {id:"dmg",source:"tree",icon:"p_dmg",color:"#ff6b6b",name:"Sát Thương Chuột",
  val:eff=>Math.max(25,eff||0),fmt:fmtDmgVal},
 /* eff = đòn/giây từ nút 005 dùng chung mọi Bậc (1,25 -> 3,125) */
 {id:"speed",source:"tree",icon:"p_speed",color:"#ff9f2e",name:"Tốc Độ Đánh Chuột",
  val:eff=>eff||1.25,fmt:v=>tr("STAT_FMT_HITS_PER_SEC",
   {n:fmtDecimal(v,2)})},
 {id:"crit",source:"tree",icon:"p_crit",color:"#ffd94d",name:"Tỉ Lệ Chí Mạng Chuột",
  val:eff=>eff,fmt:v=>fmtN(v)+"%"},
 {id:"critDmg",source:"tree",icon:"p_nova",color:"#ff7ac4",name:"Sát Thương Chí Mạng Chuột",
  val:eff=>220+eff,fmt:v=>fmtN(v)+"%"},
 {id:"range",source:"tree",icon:"p_radius",color:"#4da3ff",name:"Phạm Vi Vòng Chuột",
  val:eff=>eff,fmt:v=>fmtN(v)},
 {id:"castleHp",source:"tree",icon:"p_towerhp",color:"#4da3ff",name:"Máu Lâu Đài",
  val:eff=>percentOfInt(1000,100+eff),fmt:v=>fmtBig(v)},
 /* Hồi máu nút 106: eff là % máu tối đa/giây (0,5 -> 3),
    statValueAt đổi ra máu/giây theo máu tối đa hiện tại */
 {id:"regen",source:"tree",icon:"p_regen",color:"#57e389",name:"Hồi Máu Lâu Đài",
  val:eff=>eff,
  fmt:v=>v>0?tr("STAT_FMT_REGEN_PCT",{n:fmtDecimal(v,2)})
   :trSource("Chưa hồi")},
 /* Giáp lâu đài là LỚP RIÊNG trước Máu, KHÔNG có Giáp gốc
    (0.1.75, Ngài chốt): eff là số Giáp cố định nút 105 cộng
    thẳng (0 -> 20 -> ... -> 13.200), chưa nâng nút 105 thì
    không có lớp Giáp; ST Phép phá Giáp x1,5, ST Vật Lý vào
    Giáp x0,5 / vào Máu x1,25 / ST Phép vào Máu x0,8 */
 {id:"armor",source:"tree",icon:"p_shield",color:"#9adcff",name:"Giáp Lâu Đài",
  val:eff=>eff,fmt:v=>v>0?fmtBig(v):trSource("Chưa có Giáp")},
 {id:"goldReward",source:"tree",icon:"p_gold",color:"#ffc93c",name:"Vàng Quái Rơi",
  val:eff=>100+eff,fmt:fmtBaseTotal},
 {id:"xp",source:"tree",icon:"p_xp",color:"#57e389",name:"EXP Nhận Được",
  val:eff=>100+eff,fmt:fmtBaseTotal},
 {id:"chain",source:"tree",icon:"p_chain",color:"#c77dff",name:"Sét Giật Chuỗi",
  val:eff=>eff,fmt:v=>v>0?tr("STAT_FMT_MONSTERS",{n:v})
   :trSource("Chưa mở")},
 {id:"towerDmg",source:"tree",icon:"p_towerdmg",color:"#ff9f2e",name:"Sát Thương Toàn Bộ Tháp",
  val:eff=>100+eff,fmt:fmtBaseTotal},
 {id:"subHp",source:"tree",icon:"p_fortify",color:"#ff9f2e",name:"Máu Toàn Bộ Tháp",
  val:eff=>100+eff,fmt:fmtBaseTotal},
 {id:"minionDmg",source:"tree",icon:"p_miniondmg",color:"#57e389",name:"Sát Thương Của Tướng",
  val:eff=>100+eff,fmt:fmtBaseTotal},
 {id:"minionHp",source:"tree",icon:"p_minionhp",color:"#57e389",name:"Máu Của Tướng",
  val:eff=>100+eff,fmt:fmtBaseTotal},
 /* Hồi chiêu Thần Thông: tổng 5 cấp (403+404+408+409), mỗi
    cấp -3 giây, 60 -> 45 giây */
 {id:"cdr",source:"tree",icon:"p_cdr",color:"#9adcff",name:"Hồi Chiêu Thần Thông",
  val:eff=>100-5*clamp(Math.floor(eff||0),0,5),
  fmt:v=>tr("STAT_FMT_SECONDS",{n:fmtN(Math.round(60*v/100))})},
 {id:"ultDur",source:"tree",icon:"p_nova",color:"#c77dff",name:"Thời Lượng Thần Thông",
  val:eff=>5+clamp(Math.floor(eff||0),0,5),
  fmt:v=>tr("STAT_FMT_SECONDS",{n:fmtN(v)})},
 {id:"magnet",source:"tree",icon:"p_magnet",color:"#4dd8ff",name:"Nam Châm Hút Đồ",
  val:eff=>eff<=0?0:[0,16,13,10,7,4][clamp(Math.floor(eff),1,5)],
  fmt:v=>v<=0?trSource("Chưa hút")
   :tr("STAT_FMT_MAGNET",{n:fmtN(v)})},
 {id:"shield",source:"tree",icon:"p_aegis",color:"#4dd8ff",name:"Khiên Lâu Đài",
  val:eff=>eff,fmt:v=>v>0?tr("STAT_FMT_SHIELD",{n:fmtN(v)})
   :trSource("Chưa mở khiên")},
 {id:"castleBowDmg",source:"tree",icon:"p_castlebow",color:"#ffd94d",name:"Sát Thương Cung Lâu Đài Bậc 1",
  val:eff=>100+eff,fmt:fmtBaseTotal},
 {id:"castleBowRate",source:"tree",icon:"p_speed",color:"#ff9f2e",name:"Tốc Độ Bắn Cung",
  val:eff=>1.5*(100+eff)/100,
  fmt:v=>tr("STAT_FMT_HITS_PER_SEC",{n:fmtDecimal(v,2)})},
 {id:"castleBowArrows",source:"tree",icon:"skill-arrows",color:"#ffe27a",name:"Số Mũi Tên Cung",
  val:eff=>1+eff,fmt:v=>tr("STAT_FMT_ARROWS",{n:fmtN(v)})},
];
const statDef=id=>STATS.find(s=>s.id===id);
