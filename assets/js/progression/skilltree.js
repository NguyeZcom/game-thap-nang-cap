/* ============================================================
   skilltree.js: Chơi Thua Vào Đây: cây kỹ năng 52 nút duy nhất
   Game Tháp Tháp Tháp · module classic script
   ============================================================ */
"use strict";
/* ---------------- CÂY KỸ NĂNG 62 NÚT (0.1.49, +4 nút chuột 0.1.72) ----------------
   Thay hẳn cây cũ; Xưởng / Nghiên Cứu / tab Thần Thông đã gộp
   hết vào cây này, không còn tab riêng. Số liệu lấy từ Google
   Sheet "Tháp Tháp Tháp - Cây kỹ năng": nút nào có hàng sửa
   màu xám (số xanh lá) thì dùng hàng xám làm thông số Lv1-10
   và giá nâng cấp; nút không có hàng xám (Tướng, Thần Thông
   401-410, Nam Châm, Nhân Phẩm, Mở Slot, Tháp Cung Khởi Đầu)
   dùng hàng trắng hiện tại.
   Nhóm: Chung 001-010 · Lâu Đài 101-107 · Tháp phụ 201-214 ·
   Tướng 301-312 · Thần Thông 401-415. Trung tâm gộp vào Lâu
   Đài: nút 107 Lâu Đài mở 50 vàng khai mở cây.
   Bố cục (0.1.89, Ngài chốt theo sơ đồ Untitled_Diagram.json
   Ngài gửi: 64 nút gồm 001 EXP Nhận Được Max Lv10 đầy đủ,
   đường treo nối thành 102 -> 104): TỌA ĐỘ MỌI NÚT lấy đúng
   từ file drawio chính thức cay-ky-nang-chinh-xac.drawio
   (lưới bước 270, tâm nút 107 làm gốc), áp tỉ lệ đồng nhất
   480/270 vào game (bước lưới 480), không tự xếp lại.
   Tháp phụ xa ra bên phải (3 hàng
   Thường/Hiếm/Sử thi), Tướng thân chung tỏa ba nhánh rồi
   hội về 311-313, Thần Thông
   chéo lên phải, Lâu Đài chéo xuống trái theo trục
   107 -> 101 -> 102 -> 104 và 3 cặp rẽ ngang 101 -> 103
   (Cung -> Tốc Độ Bắn), 102 -> 105 (Khiên -> Giáp),
   104 -> 106 (Máu -> Hồi Máu). Nhánh Chung từ trung tâm
   thẳng lên 480 rồi rẽ trái 960 (đoạn trái xa gấp đôi đoạn
   lên, đúng điểm rẽ trong drawio) rồi chia đôi chéo vào
   trên/dưới: trên Vàng 009 / EXP 001, dưới Sát Thương Chuột
   004 / Nam Châm 002; 4 nút tạo hình vuông cạnh 960 chĩa
   chéo vào Nhân Phẩm 003 đúng tâm hình vuông, đường chính
   không đâm thẳng vào 003. Cả 4 nút ngoài đạt Lv1 mới
   mở Nhân Phẩm để cộng điểm (0.2.12, Ngài chốt: mở nút là
   điều kiện 1 lần, không phải điều kiện lâu dài mỗi cấp);
   đã mở rồi thì nâng Nhân Phẩm thẳng tới Lv10, không cần
   nâng 4 nút góc theo từng cấp nữa.
   Ban đầu cây ẩn hết, chỉ thấy 107. Mở một nút thì line xanh
   đứt nét --- vẽ tới nút con rồi gradient thành trắng nét
   liền; line cũ giữ màu trắng. Mọi nút đều có tác dụng thật
   đúng tên nút (treeFx() là nguồn hiệu lực duy nhất).
   0.1.50 sửa 2 điểm Ngài chốt: nút 106 hồi theo % máu tối đa
   /giây (CASTLE_REGEN_PCT), không còn hồi phẳng 25->2200;
   nút 101 mỗi cấp +1 mũi tên, Lv8 +2, Lv9 +3, Lv10 +5
   (0.2.31, Ngài chốt), tổng 18 mũi tên ở Lv10. */
const TREE_P=[25,41,68,111,183,301,495,813,1338,2200];
/* CÂN BẰNG LẠI NHÁNH LÂU ĐÀI 0.2.41 (Ngài quở máu 1 cấp
   đã 75%): lỗi gốc là bảng TREE_P Lv1 đã +25% rồi Khiên,
   Máu, Giáp lại nhân 3 ở MỌI cấp theo 0.2.33, trong khi
   giá Lv1 chỉ 333 vàng và Lv2 chỉ 1.053 vàng. Nay giữ
   nguyên trần cuối Ngài đã chốt (Cung +2.200%, Khiên
   9.000, Máu +6.600%, Giáp 13.200, Cung Bậc 2 +1.100)
   nhưng đường cong dốc dần như nhánh Tướng 0.2.40: cấp
   đầu chỉ nhận phần nhỏ của trần, giá cấp đầu tăng lên.
   Máu Lv1 nay +10% (300 -> 330), Lv2 +25% (375), giá
   Lv1 999 vàng, Lv2 2.633 vàng. Số mũi tên nút 101 và
   hồi máu nút 106 giữ đúng số Ngài chốt riêng. */
const CASTLE_BOW_PCT=[
 5,11,20,32,48,70,100,140,195,270,
 370,500,660,860,1100,1380,1700,2060,2460,2900];
/* Nút 108 Sát Thương Cung Lâu Đài Bậc 2 (Lv20): cộng thẳng sát thương mỗi mũi tên */
const CASTLE_BOW_TIER2_FLAT=[
 8,16,28,44,66,95,132,178,235,305,
 390,490,605,735,880,1040,1210,1390,1580,1780];
const CASTLE_SHIELD_MAX=[
 20,45,85,145,230,350,520,750,1060,1480,
 2020,2700,3550,4600,5850,7300,8950,10800,12850,15000];
const CASTLE_HP_PCT=[
 10,22,38,60,90,130,185,260,360,490,
 660,880,1160,1520,1980,2560,3280,4160,5250,6600];
const CASTLE_ARMOR_PCT=[
 10,22,38,60,90,130,185,260,360,490,
 660,880,1160,1520,1980,2560,3280,4160,5250,6600];
/* Nút 106 Hồi Máu Lâu Đài (Lv20): hồi theo % máu tối đa mỗi giây (0,3% -> 3,0%) */
const CASTLE_REGEN_PCT=[
 0.3,0.4,0.5,0.6,0.75,0.9,1.05,1.2,1.35,1.5,
 1.65,1.8,1.95,2.1,2.25,2.4,2.55,2.7,2.85,3];
const TREE_PH=[13,21,34,56,92,151,248,407,669,1100];
/* MÁU % · GIÁP SỐ CỐ ĐỊNH (0.1.52, Ngài chốt): Máu mỗi tháp /
   Tướng khác nhau nên nút Máu ghi % (0% -> 25%); Giáp cố định
   như nhau cho mọi tháp cùng phân cấp nên nút Giáp ghi SỐ
   CỘNG THẲNG (0 -> 100), trong trận cộng đúng số đó, không
   còn Giáp = 2/3 Máu riêng từng tháp/Tướng nữa.
   - Giáp gốc chung: Tướng 150 (0.1.103; tăng theo chuỗi cấp của
     chính Tướng đó, mọi loại như nhau). Lâu Đài và tháp
     KHÔNG có Giáp gốc (0.1.75, Ngài chốt): mặc định không
     lớp Giáp, chỉ có Giáp khi nâng nút Giáp trong cây
     (105 Lâu Đài, 201 + 204/207/210 tháp) cộng thẳng.
   - Nút 201 Giáp toàn bộ tháp Lv1-10 theo Fibonacci chốt
     100-8.900 (0.1.54, Ngài chốt; scale này để thiết kế các
     màn chơi sau: 4 màn cơ bản, màn 5 boss rush):
     100/200/300/500/800/1.300/2.100/3.400/5.500/8.900.
   - Nút Giáp theo phân cấp 204/207/210 bằng một nửa nút 201:
     50/100/150/250/400/650/1.050/1.700/2.750/4.450.
     Cộng cả hai nút trần Giáp cộng thêm = 13.350 mọi tháp.
   - Nút 105 Giáp Lâu Đài: số cố định = % nút x2, đường
     cong dốc dần 0.2.41, trần x3 giữ nguyên
     (20/50/100/200/400/800/1.600/3.200/6.600/13.200) là TOÀN
     BỘ Giáp Lâu Đài (0.1.75 bỏ Giáp gốc 200): chưa nâng
     nút 105 thì Lâu Đài không có lớp Giáp.
   - Nút Tướng 301-310: Giáp cố định theo cấp nút, tổng tối
     đa 10.080, cộng thẳng cho mọi Tướng. */
const TOWER_BASE_ARMOR=0,MINION_BASE_ARMOR=150,
 CASTLE_BASE_ARMOR=0;
const TOWER_ARMOR_FLAT_ALL=
 [100,200,300,500,800,1300,2100,3400,5500,8900];
const TOWER_ARMOR_FLAT_TIER=
 [50,100,150,250,400,650,1050,1700,2750,4450];
const CASTLE_ARMOR_FLAT=CASTLE_ARMOR_PCT.map(v=>v*2);
/* Giáp cây Tướng: mỗi nút giáp tỉ lệ theo vals của nút đó.
   v0.2.55 vals toàn bộ 301-310 tăng theo luật 75% nút tháp
   tương ứng, tổng vals tối đa 10 nút là 9.900 (2 nút chính
   1.650 + 8 nút phụ 825), nên mẫu số đổi từ 4.320 thành
   9.900 để tổng Giáp cây Tướng giữ khoảng cũ: giáp tối đa
   301/302 là 1.680, 303-310 mỗi nút 840, tổng 10.080,
   không phình theo tổng vals mới. Sàn 10 giáp cho mọi cấp
   đã nâng, không đổi giáp tối đa của nút nào. */
const minionArmorFlatTable=vals=>
 vals.map(v=>Math.max(10,Math.round(v*10050/9900/10)*10));
/* Bảng 20 cấp cho các nút lõi Toàn Bộ Tháp (202/203) và Vàng Quái Rơi (009):
   Lv1-10 dàn mượt cho Map 1-2 (không lạm phát sớm), Lv11-20 cần Vàng + Linh Thạch + Đá Đỏ
   và yêu cầu đầu tư tổng cấp ở các nhánh khác (crossGate). */
const TREE_P20_TOWER=[
 15,28,45,68,98,140,195,265,355,460,
 580,720,870,1040,1220,1420,1640,1880,2130,2400];
const TREE_P20_GOLD=[
 15,30,50,75,105,140,180,225,275,330,
 390,455,525,600,680,765,855,950,1050,1160];
const TREE_P20_EXP=[
 15,30,50,75,105,140,180,225,275,330,
 390,455,525,600,680,765,855,950,1050,1150];
const TREE_COST_ECON20=[
 {coins:600},{coins:2000},{coins:6200},{coins:19000,gems:1200},{coins:55000,gems:3600},
 {coins:140000,gems:9200,shards:2},{coins:280000,gems:18500,shards:4},{coins:520000,gems:34000,shards:6},
 {coins:900000,gems:60000,shards:10},{coins:1500000,gems:100000,shards:15},
 {coins:2400000,gems:160000,shards:22},{coins:3700000,gems:245000,shards:32},
 {coins:5500000,gems:365000,shards:44},{coins:8000000,gems:530000,shards:58},
 {coins:11500000,gems:760000,shards:75},{coins:16200000,gems:1070000,shards:96},
 {coins:22400000,gems:1480000,shards:122},{coins:30500000,gems:2000000,shards:152},
 {coins:40500000,gems:2650000,shards:188},{coins:52500000,gems:3450000,shards:225}];
const TREE_COST_P20=[
 {coins:600},{coins:1800},{coins:5000},{coins:14000,gems:800},{coins:38000,gems:2400},
 {coins:68000,gems:4500},{coins:125000,gems:8200,shards:1},{coins:220000,gems:14500,shards:2},
 {coins:380000,gems:25000,shards:3},{coins:640000,gems:42000,shards:5},
 {coins:950000,gems:62000,shards:7},{coins:1350000,gems:88000,shards:10},
 {coins:1900000,gems:125000,shards:13},{coins:2650000,gems:175000,shards:17},
 {coins:3600000,gems:235000,shards:22},{coins:4900000,gems:320000,shards:28},
 {coins:6600000,gems:430000,shards:35},{coins:8800000,gems:580000,shards:42},
 {coins:11500000,gems:750000,shards:50},{coins:15000000,gems:980000,shards:60}];
const CRIT_RATE_20=[2,4,6,8,10,12,14,16,18,20,22,24,26,28,30,32,34,36,38,40];
const CRIT_DMG_20=[15,30,48,68,92,120,152,188,228,272,320,372,428,488,552,620,692,768,848,935];
const TREE_COST_P=[1200,3400,9200,24000,58000,115000,210000,360000,580000,900000];
/* Giá nhánh Lâu Đài Lv20 (v0.3.2): tăng cao dần theo cấp (Vàng + Linh Thạch + Đá Đỏ),
   giữ vai trò đóng góp quan trọng ngang 1–2 tháp mạnh nhưng không thể max quá sớm. */
const CASTLE_NODE_COSTS_20=[
 {coins:1500},{coins:4200},{coins:11000},{coins:26000,gems:1200},{coins:55000,gems:3200},
 {coins:105000,gems:6800},{coins:185000,gems:12000,shards:1},{coins:310000,gems:20000,shards:2},
 {coins:500000,gems:32000,shards:4},{coins:780000,gems:48000,shards:6},
 {coins:1180000,gems:74000,shards:9},{coins:1720000,gems:108000,shards:12},
 {coins:2450000,gems:155000,shards:16},{coins:3450000,gems:220000,shards:21},
 {coins:4750000,gems:300000,shards:27},{coins:6400000,gems:405000,shards:34},
 {coins:8500000,gems:540000,shards:42},{coins:11100000,gems:705000,shards:51},
 {coins:14200000,gems:905000,shards:60},{coins:18000000,gems:1150000,shards:70}];
const CASTLE_BOW_TIER2_COSTS_20=CASTLE_NODE_COSTS_20.map(c=>({
 coins:Math.round((c.coins||0)*1.6),
 gems:c.gems?Math.round(c.gems*1.6):0,
 shards:c.shards?Math.ceil(c.shards*1.5):0
}));
/* ----- SÁT THƯƠNG CHUỘT 3 BẬC (0.2.3, Ngài chốt rút từ 5 Bậc) -----
   Chỉ còn 3 nút: Bậc 1 Chung 004, Bậc 2 Tháp phụ 215,
   Bậc 3 Tướng 313. Bỏ hẳn nút 011 (Bậc 5 cũ) và 416
   (Bậc 4 cũ) khỏi cây; save cũ còn cấp ở n011/n416 chỉ
   nằm yên trong save, không nút nào đọc tới nên không lỗi
   và không cộng sát thương nữa.
   - Bậc 1 dùng đúng số Ngài vừa sửa ở tab Chung của Sheet
     (vals 29/31/37/53/71/91/119/151/181/222, giá riêng
     333/1.053/3.332/10.533/33.333/53.535/88.686/138.296/
     222.222/333.333): KHÁC bảng Bậc 1 ở tab "Sát thương
     chuột" (30/30/31/33/37/42/47/53/62/72); Ngài nói dựa
     004 vừa chỉnh sửa nên lấy tab Chung.
   - Bậc 2 giữ nguyên bảng cũ, giá x3 thang gốc TREE_COST_P,
     cổng 3 nút bất kỳ đạt Lv3.
   - Bậc 3 dùng bảng cũ của Bậc 5
     (4.508/4.508/4.673/5.016/5.613/6.259/7.005/7.967/
     9.249/10.765), giá x27 thang gốc, cổng 3 nút Lv7.
   Sát thương chuột thật = giá trị LỚN NHẤT trong các Bậc
   đã nâng (Bậc cao thay Bậc thấp, không cộng dồn).
   Tốc độ chuột nút 005 dùng chung mọi Bậc. */
/* ----- SÁT THƯƠNG CHUỘT (1 bậc duy nhất: nút 004, 30 cấp) -----
   Base 30, dàn đều 30 cấp: Lv1=45 -> Lv10=1.020 (ngang trụ Lv10 ở Map 2) -> Lv30=36.500. */
const MOUSE_BASE_DMG=30;
const MOUSE_DMG_VALS=[
 40,56,78,108,145,195,260,350,480,680,
 920,1220,1580,2020,2550,3200,3950,4800,5800,6900,
 8100,9400,10800,12300,13900,15600,17400,19200,21000,23000];
const MOUSE_DMG_COSTS=[
 333,950,2400,5600,12000,22000,36000,55000,78000,105000,
 145000,200000,275000,375000,500000,660000,860000,1120000,1450000,1850000,
 2350000,2950000,3700000,4600000,5700000,7000000,8500000,10200000,12200000,14500000]
 .map(coins=>({coins}));
const MOUSE_TIER_VALS=[MOUSE_DMG_VALS];
const MOUSE_TIER_COSTS=[MOUSE_DMG_COSTS];
const MOUSE_TIER_GATES=[null,null];
const MOUSE_TIER_CODES=["004"];
/* Giá chuẩn nút Thần Thông khi mở lại nhánh Thần Thông */
const ULT_NODE_BASE_COST={coins:6969,gems:300,shards:1};
/* ----- HIỆU ỨNG CHUỘT 014-016 (0.2.3, Ngài chốt) -----
   014 Tỉ lệ Hiệu Ứng Chuột: mỗi đòn chuột, Thiên Thủ và
   Thiên định Kiếm TỰ roll riêng tỉ lệ này (cộng dồn nếu
   cùng kích). Mở 014 (Lv1+) là mở cả 015 lẫn 016 để nâng.
   Size vùng hiệu ứng = size vòng chuột x hệ số theo cấp
   nút hiệu ứng: 1,0 -> 2,0 (1/1,25/1,5/1,75/2). */
const MOUSE_EFFECT_RATE_VALS=[2,4,6,8,10];
const MOUSE_EFFECT_RATE_COSTS=[358,5813,58132,132134,321134];
const MOUSE_EFFECT_SIZE_MUL=[1,1.25,1.5,1.75,2];
const THIEN_THU_DMG_PCT=[40,60,82,125,190];
const THIEN_THU_STUN_SEC=[0.1,0.15,0.2,0.25,0.33];
const THIEN_DINH_DMG_PCT=[60,82,125,190,285];
const THIEN_DINH_COSTS=[375,7508,75080,125189,518937];
/* tốc độ chuột dùng chung mọi Bậc: gốc 1,25 đòn/giây ở cấp
   đầu (0.1.89, Ngài chốt giảm lại từ 1,6 của 0.1.87), bảng
   10 cấp nhân tỉ lệ 1,25/1,6 như đợt giảm trước, tối đa
   3,125 đòn/giây, giá đắt bằng thang Nhân Phẩm */
const MOUSE_SPEED_BASE=1.25,MOUSE_SPEED_MAX=3.125;
const MOUSE_SPEED_VALS=[1.375,1.5,1.625,1.8125,2,2.1875,2.375,2.625,2.875,3.125];
const MOUSE_SPEED_COSTS=[1500,3300,7260,15972,35138,77304,
 170069,374152,823134,1810895].map(coins=>({coins}));
/* 0.1.102 (Ngài chốt): khoảng cách mọi nút rút còn 1/3 */
const TREE_LAYOUT_SCALE=1/3;
const TREE_BRANCHES={
 chung:{name:"CHUNG",color:"#4dd8ff",first:"n001",label:[-1920,-1200]},
 castle:{name:"LÂU ĐÀI",color:"#ffd94d",first:"n101",label:[-720,1440]},
 towers:{name:"THÁP PHỤ",color:"#ff9f2e",first:"n201",label:[1680,-300]},
 minions:{name:"TƯỚNG",color:"#57e389",first:"n301",label:[0,720]},
};
Object.values(TREE_BRANCHES).forEach(br=>{
 br.label=[br.label[0]*TREE_LAYOUT_SCALE,br.label[1]*TREE_LAYOUT_SCALE]});
const goldCosts=a=>a.map(coins=>({coins}));
const shardCosts=a=>a.map(shards=>({shards}));
const SKILL_NODES=[];const SKILL_LINKS=[];
function treeNode(code,branch,name,icon,x,y,o){
 o=o||{};
 const n={id:"n"+code,code,branch,name,icon,iconOrig:icon,
  x:x*TREE_LAYOUT_SCALE,y:y*TREE_LAYOUT_SCALE,
  color:TREE_BRANCHES[branch].color,
  vals:o.vals||[],max:o.max||(o.vals?o.vals.length:1),
  costs:o.costs||goldCosts(TREE_COST_P),
  kind:o.kind,ultSkill:o.ultSkill,important:!!o.important,
  center:!!o.center,fmt:o.fmt||"pct",baseVal:o.baseVal||0,
  armorFlat:o.armorFlat||null,minionKind:o.minionKind||null,
  mouseTier:o.mouseTier||0,crossGate:!!o.crossGate,refundable:!!o.refundable,
  effLabel:o.effLabel||name,lines:o.lines||[]};
 SKILL_NODES.push(n);return n;
}
function treeLink(a,b,via){SKILL_LINKS.push({a:"n"+a,b:"n"+b,
 via:via?via.map(([x,y])=>[x*TREE_LAYOUT_SCALE,y*TREE_LAYOUT_SCALE]):null})}
(function buildSkillTree58(){
 /* --- Chung 001-010: hình vuông Nhân Phẩm --- */
 treeNode("001","chung","EXP Nhận Được","icons/p_xp.svg",-1440,-960,
  {vals:TREE_P20_EXP,costs:TREE_COST_ECON20,max:20,effLabel:"EXP nhận được"});
 treeNode("009","chung","Vàng Quái Rơi","icons/p_gold.svg",-2400,-960,
  {vals:TREE_P20_GOLD,costs:TREE_COST_ECON20,max:20,effLabel:"Vàng quái rơi"});
 treeNode("004","chung","Sát Thương Chuột","icons/p_dmg.svg",-2400,0,
  {vals:MOUSE_DMG_VALS,costs:MOUSE_DMG_COSTS,mouseTier:1,
   important:true,fmt:"mouseDmg",effLabel:"Sát thương chuột"});
 treeNode("002","chung","Nam Châm Hút Đồ","icons/p_magnet.svg",-1440,0,
  {vals:[16,13,10,7,4],fmt:"magnet",max:5,effLabel:"Nam châm hút vàng + EXP",
   costs:[{coins:999},{coins:4999},{coins:24999,shards:1},
    {coins:99999,shards:5},{coins:666666,shards:9}]});
 treeNode("003","chung","Nhân Phẩm","icons/p_fate.svg",-1920,-480,
  {vals:[0.6,1.2,1.9,2.7,3.6,4.6,5.7,6.9,8.2,9.6,11.2,13.0,15.0],
   kind:"chestLuck",important:true,max:13,
   costs:[
    {coins:1500},
    {coins:6500},
    {coins:24000,gems:1500},
    {coins:85000,gems:5500,shards:2},
    {coins:240000,gems:16000,shards:5},
    {coins:600000,gems:40000,shards:10},
    {coins:1350000,gems:90000,shards:18},
    {coins:2800000,gems:185000,shards:28},
    {coins:5500000,gems:360000,shards:42},
    {coins:10000000,gems:660000,shards:58},
    {coins:17500000,gems:1150000,shards:76},
    {coins:28500000,gems:1900000,shards:96},
    {coins:45000000,gems:3000000,shards:120}
   ]});
 treeNode("005","chung","Tốc Độ Đánh Chuột","icons/p_speed.svg",-2880,0,
  {vals:MOUSE_SPEED_VALS,costs:MOUSE_SPEED_COSTS,baseVal:1.25,
   fmt:"mouseSpeed",effLabel:"Tốc độ đánh chuột"});
 treeNode("006","chung","Tỉ Lệ Chí Mạng Chuột","icons/p_crit.svg",-2400,480,
  {vals:[7,9,11,13,16,19,22,26,30,35],fmt:"critRate",baseVal:5,
   effLabel:"Tỉ lệ chí mạng chuột"});
 treeNode("007","chung","Sát Thương Chí Mạng Chuột","icons/p_nova.svg",-2400,960,
  {vals:TREE_P,fmt:"critDmg",effLabel:"Sát thương chí mạng chuột"});
 treeNode("008","chung","Phạm Vi Vòng Chuột","icons/p_radius.svg",-2880,480,
  {vals:[88,106,126,148,174,202,232,266,302,340],fmt:"abs",baseVal:72,
   effLabel:"Phạm vi vòng chuột"});
 treeNode("010","chung","Tăng Tốc Game","icons/p_speed.svg",-2400,-1440,
  {vals:[10,20,30,40,50],kind:"speedUnlock",important:true,max:5,
   costs:[
    {gems:300,shards:1},
    {gems:900,shards:3},
    {gems:2200,shards:5},
    {gems:4800,shards:8},
    {gems:9500,shards:13}
   ],
   lines:["Mở nút tăng tốc trong trận (x1,0 → x1,5)"]});
 /* CHUNG (0.2.3, Ngài chốt theo ảnh): 001 trên phải ->
    009 Vàng Quái Rơi -> 013 An Ủi; 001 -> 012 phía trên;
    010 Tăng Tốc trên 009; 4 góc 001/009/002/004 chĩa chéo
    vào 003 Nhân Phẩm đúng tâm, 003 -> 099 phía trái;
    đường chính từ phải (107) tách vào 001 (lên rồi trái)
    và 002 (thẳng trái); 002 -> 004 -> 005; từ 004 xuống
    tách hai nhánh: chéo xuống trái 008 Phạm Vi -> 014 ->
    016, 014 chéo lên trái 015; thẳng xuống 006 Chí Mạng
    -> 007. Bỏ các cạnh vuông 009-004, 004-002 (nay là
    002->004), 002-001 của bố cục cũ. */
 treeLink("107","001",[[0,-960]]);
 treeLink("107","002");
 treeLink("001","009");
 treeLink("009","003");treeLink("001","003");
 treeLink("004","003");treeLink("002","003");
 treeLink("002","004");treeLink("004","005");
 treeLink("004","008");treeLink("004","006");
 treeLink("006","007");
 treeLink("009","010");
 /* Thay Lòng Đổi Dạ (v0.3.1): chỉ mở sau khi nâng nút (0 lượt mặc định),
    5 cấp: Lv1-3 rẻ -> trung bình, Lv4-5 đắt. Mỗi cấp +1 lượt reroll/trận. */
 treeNode("012","chung","Thay Lòng Đổi Dạ","icons/p_reroll.svg",-1440,-1440,
  {vals:[1,2,3,4,5],kind:"reroll",important:true,max:5,
   costs:[
    {coins:1200},
    {coins:4500,gems:180},
    {coins:18000,gems:850},
    {coins:85000,gems:4500,shards:3},
    {coins:280000,gems:16000,shards:10}
   ],
   effLabel:"Số lượt chọn lại thẻ mỗi trận (tối đa 5)",
   lines:["Chỉ mở khóa khi nâng nút · Chọn lại phần thưởng trong trận"]});
 treeLink("001","012");
 /* Nút 025 — Cấm Thẻ ("Tao nghỉ chơi với mày", nối từ 012, 5 cấp: Lv1-3 rẻ->TB, Lv4-5 đắt) */
 treeNode("025","chung","Tao nghỉ chơi với mày","icons/p_reroll.svg",-1440,-1920,
  {vals:[1,2,3,4,5],kind:"cardBan",important:true,max:5,
   costs:[
    {coins:2000},
    {coins:7500,gems:320},
    {coins:28000,gems:1400},
    {coins:120000,gems:6800,shards:4},
    {coins:360000,gems:20000,shards:12}
   ],
   effLabel:"Số lượt cấm thẻ trong trận (tối đa 5)",
   lines:["Chỉ mở khóa khi nâng nút · Bấm nút Cấm lúc chọn thẻ để loại vĩnh viễn thẻ đó khỏi trận đấu"]});
 treeLink("012","025");
 /* An Ủi Vàng Bậc 1 (013) + nhánh lên trên An Ủi Linh Thạch Bậc 1 (019) */
 treeNode("013","chung","An Ủi Vàng Bậc 1","icons/tree/013-comfort-coin.svg",-2880,-960,
  {vals:[19,49,99,219,399],kind:"comfort",max:5,
   costs:goldCosts([400,1100,2600,5500,11000]),
   effLabel:"An Ủi Vàng Bậc 1"});
 treeNode("019","chung","An Ủi Linh Thạch Bậc 1","icons/p_gem.svg",-2880,-1440,
  {vals:[2,4,7,15,27],kind:"comfortGem",max:5,
   costs:goldCosts([600,1600,3800,8000,16000]),
   effLabel:"An Ủi Linh Thạch Bậc 1"});
 treeLink("009","013");treeLink("013","019");
 /* Bậc 2 mở tự nhiên theo nhánh cha & tài nguyên (không khóa cứng theo Map) */
 treeNode("020","chung","An Ủi Vàng Bậc 2","icons/tree/013-comfort-coin.svg",-3360,-960,
  {vals:[250,550,1100,2200,4200],kind:"comfort2",max:5,
   costs:goldCosts([12000,28000,62000,130000,260000]),
   effLabel:"An Ủi Vàng Bậc 2"});
 treeNode("021","chung","An Ủi Linh Thạch Bậc 2","icons/p_gem.svg",-3360,-1440,
  {vals:[18,38,75,145,280],kind:"comfortGem2",max:5,
   costs:goldCosts([15000,34000,74000,155000,310000]),
   effLabel:"An Ủi Linh Thạch Bậc 2"});
 treeNode("022","chung","Kháng Môi Trường Sa Mạc","icons/p_shield.svg",-2880,960,
  {vals:[4,8,12,16,20],kind:"desertResist",max:5,
   costs:[{coins:18000,gems:1200},{coins:42000,gems:2800},{coins:95000,gems:6200},
    {coins:210000,gems:13500},{coins:450000,gems:28000,shards:2}],
   effLabel:"Giảm phạt môi trường Map 2"});
 treeNode("023","chung","Thợ Săn Ụ Cát & Tinh Anh","icons/tree/202-crossed-swords.svg",-3360,960,
  {vals:[10,20,30,40,50],kind:"gateEliteDmg",max:5,
   costs:[{coins:20000,gems:1500},{coins:48000,gems:3400},{coins:110000,gems:7200},
    {coins:240000,gems:15000},{coins:520000,gems:32000,shards:2}],
   effLabel:"ST lên Ụ Cát & Tinh Anh"});
 treeLink("013","020");treeLink("019","021");treeLink("008","022");treeLink("014","023");
 /* 014-016 hiệu ứng chuột (0.2.3): 008 -> 014 -> 016,
    014 chéo lên trái 015; mở 014 là mở cả 015 và 016.
    Tên 015/016 đúng nguyên văn Ngài đặt trong Sheet. */
 treeNode("014","chung","Tỉ lệ Hiệu Ứng Chuột","icons/p_nova.svg",-3360,480,
  {vals:MOUSE_EFFECT_RATE_VALS,kind:"mouseEffectRate",max:5,
   important:true,fmt:"critRate",
   costs:goldCosts(MOUSE_EFFECT_RATE_COSTS),
   effLabel:"Tỉ lệ Hiệu Ứng Chuột"});
 treeNode("015","chung","Hiệu ứng chuột Thiên Thủ","icons/tree/011-hand-of-god.svg",-3840,0,
  {vals:THIEN_THU_DMG_PCT,kind:"thienThu",max:5,important:true,
   costs:goldCosts(MOUSE_EFFECT_RATE_COSTS),
   effLabel:"Hiệu ứng chuột Thiên Thủ"});
 treeNode("016","chung","Hiệu ứng Thiên định Kiếm","icons/tree/202-crossed-swords.svg",-3840,480,
  {vals:THIEN_DINH_DMG_PCT,kind:"thienDinh",max:5,important:true,
   costs:goldCosts(THIEN_DINH_COSTS),
   effLabel:"Hiệu ứng Thiên định Kiếm"});
 treeLink("008","014");treeLink("014","016");treeLink("014","015");
 /* Tạm ẩn nút chờ 099; từ Nhân Phẩm 003 (đạt Lv3) nối sang trái
    dài gấp 1,5 lần (-1920 -> -3360) tới Rương Khởi Đầu (017),
    lên Lv1 mở tiếp Phẩm Chất Rương Khởi Đầu (018) ở -3840. */
 const RED_TIER3_COSTS=[
  {coins:9999,gems:999,shards:2},
  {coins:49999,gems:4999,shards:9},
  {coins:259999,gems:29999,shards:49}];
 treeNode("017","chung","Rương Khởi Đầu","icons/p_fate.svg",-3360,-480,
  {vals:[1,2,3],kind:"startChestCount",important:true,max:3,
   costs:RED_TIER3_COSTS,effLabel:"Rương khởi đầu"});
 treeNode("018","chung","Phẩm Chất Rương Khởi Đầu","icons/tree/003-clover.svg",-3840,-480,
  {vals:[2,3,4,5],kind:"startChestTier",important:true,max:4,
   costs:[
    {coins:14999,gems:1499,shards:3},
    {coins:59999,gems:5999,shards:10},
    {coins:179999,gems:17999,shards:25},
    {coins:399999,gems:39999,shards:59}],
   effLabel:"Phẩm chất rương khởi đầu"});
 treeLink("003","017");treeLink("017","018");
 /* --- Lâu Đài 101-108 (0.2.26, Ngài chốt: chỉ sửa nút xéo
     ngay phần ảnh Ngài chụp, không cấm đường xéo, không sửa
     toàn bộ cây): 101 trên phải nối ngang trái tới 102 rồi
     105; 102 xuống 104 nối ngang trái tới 106; từ 101 thẳng
     xuống rồi nối ngang trái tới 103 dưới cùng. Mọi nhánh
     khác giữ nguyên thiết kế gốc, kể cả đường xéo. --- */
 treeNode("107","castle","Lâu Đài","towers/castle.webp",0,0,
  {vals:[1],kind:"centerOpen",center:true,important:true,max:1,
   costs:[{coins:50}],lines:["Khai mở cây kỹ năng","Lâu Đài bắt đầu bắn tên"]});
 treeNode("101","castle","Sát Thương Cung Lâu Đài Bậc 1","icons/p_castlebow.svg",-960,480,
  {vals:CASTLE_BOW_PCT,fmt:"bowDmg",max:20,
   costs:CASTLE_NODE_COSTS_20,
   effLabel:"Sát Thương Cung Lâu Đài Bậc 1"});
 /* 108 Cung Bậc 2: đặt thẳng ngay dưới 101 trên đúng ô lưới 480, chỉ mở sau khi 101 đạt MAX (Lv20) */
 treeNode("108","castle","Sát Thương Cung Lâu Đài Bậc 2",
  "icons/tree/412-split-arrows.svg",-960,960,
  {vals:CASTLE_BOW_TIER2_FLAT,fmt:"bowDmgFlat",important:true,max:20,
   costs:CASTLE_BOW_TIER2_COSTS_20,
   effLabel:"Sát Thương Cung Lâu Đài Bậc 2"});
 treeNode("102","castle","Khiên Lâu Đài","icons/p_aegis.svg",-1440,480,
  {vals:CASTLE_SHIELD_MAX,fmt:"shield",max:20,costs:CASTLE_NODE_COSTS_20,
   effLabel:"Khiên lâu đài"});
 treeNode("103","castle","Tốc Độ Bắn Cung","icons/p_speed.svg",-1440,1440,
  {vals:CASTLE_BOW_PCT,max:20,costs:CASTLE_NODE_COSTS_20,
   effLabel:"Tốc độ bắn cung lâu đài"});
 treeNode("104","castle","Máu Lâu Đài","icons/p_towerhp.svg",-1440,960,
  {vals:CASTLE_HP_PCT,max:20,costs:CASTLE_NODE_COSTS_20,
   effLabel:"Máu lâu đài"});
 treeNode("105","castle","Giáp Lâu Đài","icons/p_shield.svg",-1920,480,
  {vals:CASTLE_ARMOR_PCT,armorFlat:CASTLE_ARMOR_FLAT,max:20,
   costs:CASTLE_NODE_COSTS_20,
   effLabel:"Giáp lâu đài (lớp riêng)"});
 treeNode("106","castle","Hồi Máu Lâu Đài","icons/p_regen.svg",-1920,960,
  {vals:CASTLE_REGEN_PCT,fmt:"regenPct",max:20,costs:CASTLE_NODE_COSTS_20,
   effLabel:"Hồi máu lâu đài"});
 treeLink("107","101");treeLink("101","108");treeLink("101","102");treeLink("102","104");
 treeLink("104","103");
 treeLink("102","105");
 treeLink("104","106");
 /* --- Tháp phụ 201-221: xa ra bên phải --- */
 treeNode("201","towers","Phòng Thủ Toàn Bộ Tháp","icons/p_fortify.svg",960,0,
  {vals:TREE_P,armorFlat:TOWER_ARMOR_FLAT_ALL,
   effLabel:"Phòng thủ toàn bộ tháp"});
 treeNode("202","towers","Sát Thương Toàn Bộ Tháp","icons/p_towerdmg.svg",1440,0,
  {vals:TREE_P20_TOWER,costs:TREE_COST_P20,max:20,crossGate:true,
   effLabel:"Sát thương toàn bộ tháp"});
 treeNode("203","towers","Tốc Độ Bắn Toàn Bộ Tháp","icons/p_speed.svg",1920,0,
  {vals:TREE_P20_TOWER,costs:TREE_COST_P20,max:20,crossGate:true,
   effLabel:"Tốc độ bắn toàn bộ tháp"});
 const tierRows=[
  ["204","205","206","Thường (Cung, Pháo, Gió)",-480,1],
  ["207","208","209","Hiếm (Băng, Độc, Lửa, Sét, Thương, Doanh Trại)",0,1.5],
  ["210","211","212","Sử thi (Địa Chấn, Hố Đen, Ánh Sáng, Hồi Phục, Kỹ Thuật)",480,2.25]];
 tierRows.forEach(([hp,dmg,rate,label,y,costMul])=>{
  const tCosts=goldCosts(TREE_COST_P.map(c=>Math.round(c*costMul)));
  treeNode(hp,"towers","Phòng Thủ Tháp "+label,"icons/p_fortify.svg",2400,y,
   {vals:TREE_PH,armorFlat:TOWER_ARMOR_FLAT_TIER,costs:tCosts,
    effLabel:"Phòng thủ tháp "+label});
  treeNode(dmg,"towers","Sát Thương Tháp "+label,"icons/p_towerdmg.svg",2880,y,
   {vals:TREE_PH,costs:tCosts,
    effLabel:"Sát thương tháp "+label});
  treeNode(rate,"towers","Tốc Độ Bắn Tháp "+label,"icons/p_speed.svg",3360,y,
   {vals:TREE_PH,costs:tCosts,
    effLabel:"Tốc độ bắn tháp "+label});
  treeLink("203",hp);treeLink(hp,dmg);treeLink(dmg,rate);
 });
 treeNode("213","towers","Mở Slot Tháp","icons/p_fortify.svg",1440,480,
  {vals:[3,4,5,6,7,8],kind:"slot",important:true,max:6,
   costs:[
    {coins:12000,gems:1500,shards:3},
    {coins:85000,gems:9000,shards:12},
    {coins:350000,gems:35000,shards:32},
    {coins:1200000,gems:110000,shards:75},
    {coins:3800000,gems:320000,shards:150},
    {coins:9500000,gems:750000,shards:280}
   ],
   lines:["Mở thêm ô tháp (tối đa 8) và ô Tướng"]});
 treeNode("214","towers","Tháp Cung Khởi Đầu","towers/tower-archer.webp",1920,480,
  {vals:[1,2,3],kind:"startArcher",important:true,max:3,refundable:true,
   costs:[{coins:999,shards:1},{coins:4999,shards:3},{coins:14999,shards:5}],
   lines:["Đầu trận có sẵn 1 Tháp Cung"]});
 /* 2 nút tách từ Mở Slot Tháp (213):
    - 219 Tướng Tiên Phong (v0.3.1): 1/2/3 Tướng bạn chọn gọi đầu tiên mỗi Tướng +1 cấp sẵn + bất tử 3/4/5s khi ra sân (Trụ Tiên Phong chuyển sang Cổ Vật)
    - 220 Tự Phục Hồi Tháp: hồi 0.5% -> 5% HP/s, đầy máu hồi Giáp */
 treeNode("219","minions","Tướng Tiên Phong","icons/minion-swordsman.svg",1440,960,
  {vals:[1,2,3],kind:"heroStartBoost",important:true,max:3,
   costs:RED_TIER3_COSTS,effLabel:"Tướng Tiên Phong"});
 const TOWER_REGEN_COSTS=[
  {coins:4999,gems:499,shards:1},
  {coins:8999,gems:899,shards:2},
  {coins:14999,gems:1499,shards:4},
  {coins:24999,gems:2499,shards:7},
  {coins:39999,gems:4299,shards:11},
  {coins:64999,gems:6999,shards:16},
  {coins:99999,gems:10999,shards:23},
  {coins:144999,gems:15999,shards:31},
  {coins:199999,gems:21999,shards:40},
  {coins:259999,gems:29999,shards:49}];
 treeNode("220","towers","Tự Phục Hồi Tháp","icons/tree/106-regeneration.svg",1920,960,
  {vals:[0.5,1,1.5,2,2.5,3,3.5,4,4.5,5],kind:"towerRegen",important:true,max:10,
   costs:TOWER_REGEN_COSTS,effLabel:"Tự Phục Hồi Tháp"});
 treeLink("107","201");treeLink("201","202");treeLink("202","203");
 treeLink("201","213");treeLink("213","214");
 treeLink("213","219");treeLink("213","220");
 /* Bổ sung trụ Công (Chí mạng) và trụ Tốc (Tầm đánh) cho Tháp Phụ */
 treeNode("216","towers","Tỉ Lệ Chí Mạng Toàn Bộ Tháp","icons/tree/006-crosshair.svg",1440,-480,
  {vals:CRIT_RATE_20,costs:TREE_COST_P20,max:20,fmt:"critRate",baseVal:0,crossGate:true,
   effLabel:"Tỉ lệ chí mạng toàn bộ tháp"});
 treeNode("217","towers","Sát Thương Chí Mạng Toàn Bộ Tháp","icons/tree/007-bright-explosion.svg",1440,-960,
  {vals:CRIT_DMG_20,costs:TREE_COST_P20,max:20,fmt:"critDmg",crossGate:true,
   effLabel:"Sát thương chí mạng toàn bộ tháp"});
 treeNode("218","towers","Tầm Đánh Toàn Bộ Tháp","icons/tree/008-expand.svg",1920,-480,
  {vals:[5,10,15,20,25,30,35,40,45,50],fmt:"bonusPct",
   effLabel:"Tầm đánh toàn bộ tháp"});
 treeLink("202","216");treeLink("216","217");treeLink("203","218");
 /* Nút 221 (Tiến Hoá Sớm Tháp) đã tách sang Hệ Thống Cổ Vật (data/relics-data.js) */
 /* --- Tướng 301-313: thân chung tỏa ba nhánh ---
    107 -> 301 -> 302, từ 302 tỏa ba nhánh: trái 303 -> 304
    -> 305 (Cung Thủ, Pháp Sư), giữa 306 -> 310 (Sát Thủ,
    Rồng Chúa), phải 307 -> 308 -> 309 (Kỵ Sĩ, Golem), ba
    nhánh hội về 311 -> 312 -> 313. Không xếp thẳng hàng.
    SCALE + GIÁ TƯỚNG = KHOẢNG 75% THÁP (0.1.103, Ngài chốt,
    hủy mốc 25% trước đó):
    - Từng nút Tướng bằng 75% nút tháp tương ứng (chốt cuối
      v0.2.55 ở đoạn dưới): nút chính 301/302 trần 1.650%
      bằng 75% nút chính tháp 2.200%, nút phụ 303-310 trần
      825% bằng 75% nút phân cấp tháp 1.100%. Tổng cây tối
      đa: sát thương 5.775%, máu 5.568,75%. Nút sát thương
      cộng máu bằng 1/4 vals của nó (xem treeFx), nút máu
      cộng đủ vals.
    - Giáp cây tối đa 10.080.
    - Giá mỗi nút tổng 560.000 -> 760.000 vàng tăng dần theo
      thứ tự nút (63,5% -> 86,2% tổng giá một nút tháp
      882.067, trung bình đúng 75%), cấp sau đắt hơn cấp
      trước; nút 5 cấp mỗi cấp nhảy lớn nên giá từng cấp cao
      hơn nút 10 cấp kề bên. Tổng nhánh 301-310 = 6.500.000
      vàng. Trước đây tổng nhánh chỉ 1.347.281 và nút đầu
      max chỉ 17.227 vàng nên quá rẻ.
    CÂN BẰNG LẠI 0.2.40 (Ngài quở nhánh Tướng giá quá rẻ
    mà chỉ số cộng cực kỳ cao, ví dụ 304 Lv1 +72% sát
    thương +18% máu +170 Giáp chỉ 1.216 vàng): lỗi gốc là
    vals tăng THẲNG ĐỀU nên Lv1 đã nhận 10% (nút 10 cấp)
    tới 20% (nút 5 cấp) chỉ số tối đa, trong khi giá Lv1
    chỉ 213-1.452 vàng; các nhánh khác vals tăng dốc dần
    (TREE_P Lv1 chỉ 25/2.200 = 1,1% tối đa). Nay vals theo
    đường cong dốc dần: nút 10 cấp đạt 1/3/6/11/19/30/45/
    63/82/100% tối đa, nút 5 cấp đạt 2,5/7/17/42/100% tối
    đa; chỉ số tối đa từng nút khi đó giữ nguyên. Giá các
    cấp đầu nhân lên: nút 10 cấp
    x4/x3/x2/x1,5/x1,25/x1,1/x1,05 rồi giữ nguyên 3 cấp
    cuối; nút 5 cấp x4/x2,5/x1,8/x1,3/x1,1. Tổng nhánh
    301-310 từ 6.499.999 lên 7.465.425 vàng. Ví dụ 304 Lv1
    nay +9% sát thương +2,25% máu +20 Giáp, giá 4.864
    vàng (chỉ số đầu cấp còn 1/8, giá gấp 4). Giáp từng
    cấp suy từ vals qua minionArmorFlatTable nên tự giảm
    theo. Nút 311/312/313 giá Ngài chốt riêng, không đổi.
    TOÀN BỘ NÚT TƯỚNG 75% NÚT THÁP TƯƠNG ỨNG 0.2.55 (Ngài
    chốt: nút Tướng 30x là 301-302 và toàn bộ 301-310, không
    nút nào còn vài phần trăm): luật 75% áp dụng TỪNG nút,
    không chỉ tổng cây. Nút chính 301 Sát Thương và 302 Máu
    bằng 75% nút chính tháp TREE_P trần 2.200%: vals
    19/31/51/83/137/226/371/610/1.004/1.650, trần 1.650%.
    Nút phụ 10 cấp 303/306/309 bằng 75% nút phân cấp tháp
    TREE_PH trần 1.100%: vals 10/16/26/42/69/113/186/305/
    502/825, trần 825%. Nút phụ 5 cấp 304/305/307/308/310
    vals 16/42/113/305/825, trần 825%. Không nút 301-310
    nào Lv1 chỉ 1-7% hay trần vài chục/một trăm phần trăm.
    Tổng cây tối đa thật: sát thương 1.650 + 5x825 =
    5.775%; máu 1.650 + 3x825 + 5.775/4 = 5.568,75% (nút
    sát thương cộng máu bằng 1/4 vals); giáp 10.080 theo
    minionArmorFlatTable mẫu số 9.900. Giá, tên, icon, vị
    trí, đường nối, số cấp giữ nguyên; 311 Hồi Quang Phản
    Chiếu, 312 Tiến Hoá Sớm, 313 Sát Thương Chuột Bậc 3
    không phải nút phần trăm Tướng nên giữ nguyên.
    - Tầm đánh scale 75% tay dài / 50% cận chiến theo cấp
      (minionRangeFor), tốc độ giữ nguyên theo vai trò. */
 /* --- Tướng 301-312 theo đúng 3 trụ cơ bản (Thủ · Công · Tốc):
    - Thân chung: 301 Sát Thương Tướng (Công) -> 302 Máu + Giáp Tướng (Thủ)
    - Nhánh trái (Công): 303 Sát Thương Tướng + -> 304 Tỉ Lệ Chí Mạng Tướng -> 305 Sát Thương Chí Mạng Tướng
    - Nhánh giữa (Tốc & Tầm): 306 Tốc Độ Đánh Tướng -> 310 Tầm Đánh Tướng
    - Nhánh phải (Thủ): 307 Máu Tướng -> 308 Giáp Tướng -> 309 Máu + Giáp Tướng +
    - Hội tụ: 311 Hồi Quang Phản Chiếu -> 312 Tiến Hoá Sớm */
 const minionNodes=[
  ["301","Sát Thương Tướng","icons/minion-swordsman.svg","dmg",
   [30,52,85,138,225,365,585,930,1480,2350],
   [320,820,2100,5600,14500,24000,40000,66000,108000,170000]],
  ["302","Phòng Thủ Tướng","icons/minion-shieldbearer.svg","hpArmor",
   [30,52,85,138,225,365,585,930,1480,2350],
   [320,850,2200,5800,15000,25000,42000,68000,112000,175000]],
  ["303","Sát Thương Tướng +","icons/minion-archer.svg","dmg",
   [18,30,48,76,122,195,310,490,780,1250],
   [450,1200,3000,7800,19500,31000,50000,80000,130000,200000]],
  ["304","Tỉ Lệ Chí Mạng Tướng","icons/tree/006-crosshair.svg","critRate",
   [4,8,12,16,20],[3200,20000,78000,155000,320000]],
  ["305","Sát Thương Chí Mạng Tướng","icons/tree/007-bright-explosion.svg","critDmg",
   [30,65,110,160,220],[3400,21000,82000,160000,335000]],
  ["306","Tốc Độ Đánh Tướng","icons/tree/203-speedometer.svg","rate",
   [10,20,32,46,62,80,100,122,146,175],
   [450,1250,3200,8200,21000,33000,54000,86000,138000,215000]],
  ["307","Máu Tướng","icons/tree/104-heart-plus.svg","hp",
   [24,62,165,440,1200],[3600,22000,86000,170000,350000]],
  ["308","Giáp Tướng","icons/tree/105-chest-armor.svg","armor",
   [180,460,1000,2000,3500],[3800,23000,90000,175000,365000]],
  ["309","Phòng Thủ Tướng +","icons/minion-golem.svg","hpArmor",
   [18,30,48,76,122,195,310,490,780,1250],
   [480,1300,3400,8600,22000,35000,58000,92000,148000,225000]],
  ["310","Tầm Đánh Tướng","icons/tree/008-expand.svg","range",
   [10,20,30,40,50],[4000,24000,94000,185000,380000]]];
 const minionPos={
  "301":[0,960],"302":[0,1440],
  "303":[-960,1920],"304":[-960,2400],"305":[-960,2880],
  "306":[0,1920],"310":[0,2400],
  "307":[960,1920],"308":[960,2400],"309":[960,2880]};
 minionNodes.forEach(([code,name,icon,kind,vals,costs])=>{
  const opt={vals,costs:goldCosts(costs),minionKind:kind,effLabel:name};
  if(kind==="hpArmor")opt.armorFlat=minionArmorFlatTable(vals);
  if(kind==="armor")opt.armorFlat=vals;
  treeNode(code,"minions",name,icon,
   minionPos[code][0],minionPos[code][1],opt);
 });
 treeLink("107","301");treeLink("301","302");
 treeLink("302","303");treeLink("303","304");treeLink("304","305");
 treeLink("302","306");treeLink("306","310");
 treeLink("302","307");treeLink("307","308");treeLink("308","309");
 /* Regen Tướng (0.1.105, Ngài chốt "12s" + "2s tối thiểu"):
    mặc định 12 giây, nút 311 trong nhánh Tướng 5 cấp giá
    đúng nguyên văn 149/499/2999/9999/36963 vàng, giảm đều
    2 giây mỗi cấp (12 -> 10 -> 8 -> 6 -> 4 -> 2), nâng tối
    đa regen về tối thiểu 2 giây. */
 treeNode("311","minions","Hồi Quang Phản Chiếu","icons/p_respawn.svg",0,3360,
  {vals:[10,8,6,4,2],kind:"respawn",max:5,baseVal:12,
   costs:goldCosts([149,499,2999,9999,36963]),
   lines:["Tướng ngã hồi sinh nhanh hơn"]});
 /* Nút 312 (Tiến Hoá Sớm Tướng) đã tách sang Hệ Thống Cổ Vật (data/relics-data.js) */
 treeNode("314","minions","Tướng Khởi Đầu","icons/minion-swordsman.svg",480,1440,
  {vals:[1,2,3],kind:"startHero",important:true,max:3,refundable:true,
   costs:[{coins:999,shards:1},{coins:4999,shards:3},{coins:14999,shards:5}],
   lines:["Đầu trận có sẵn 1 Tướng Kiếm Sĩ (chuột phải để hoàn 100% tài nguyên)"]});
 treeLink("302","314");
 treeLink("305","311");treeLink("310","311");treeLink("309","311");
 /* Cân đối lại toàn bộ kinh tế Cây Kỹ Năng (v0.2.87 — Mục #7 & #12):
    - Cắt mạnh tường cày số ở 9 nút siêu đắt (giảm từ 93% tổng vàng xuống ~45%,
      cắt đoạn 85%->100% từ 372 triệu xuống mức hợp lý cho 9 màn).
    - Nâng đất đầu tư cho nhánh Lâu Đài & Tướng từ Lv5+ (từ 2.42% tổng cây
      lên ~26-30% tổng cây, vẫn giữ nguyên giá rất rẻ ở Lv1-4 cho Map 1).
    - Chuẩn hóa Linh Thạch (~1/15 Vàng) & Đá Đỏ (~500-580 toàn cây) khớp
      tổng thu thực từ Boss (Pha+Hạ) + Tinh Anh Map 2-3 + Nhiệm Vụ Phụ. */
 (function applyBalancedCurrencyCosts(){
  const roundNice=v=>{
   if(v>=1000000)return Math.round(v/50000)*50000;
   if(v>=100000)return Math.round(v/5000)*5000;
   if(v>=10000)return Math.round(v/500)*500;
   if(v>=1000)return Math.round(v/100)*100;
   if(v>=200)return Math.round(v/50)*50;
   return Math.max(20,Math.round(v/10)*10);
  };
  /* Nén mềm các cấp cao > 25k vàng để cắt tường cày số 15M-45M,
     giữ tổng 100% cây ~25-30 triệu vàng, đoạn 85%->100% chỉ ~8-10 triệu */
  const softCapGold=v=>{
   if(v<=25000)return v;
   return roundNice(25000+Math.pow(v-25000,0.52)*28);
  };
  const SHARD_TABLES={
   "004":{from:16,vals:[1,1,1,1,2,2,2,2,3,3,3,4,4,5]},
   "019":{from:2,vals:[1,1,2]},
   "108":{from:6,vals:[1,2,2,3]},
   "201":{from:6,vals:[1,1,2,2]},
   "218":{from:6,vals:[1,1,2,2]},
   "210":{from:5,vals:[1,1,2,2,3]},
   "211":{from:5,vals:[1,1,2,2,3]},
   "212":{from:5,vals:[1,1,2,2,3]},
   "301":{from:6,vals:[1,1,2,2]},
   "302":{from:6,vals:[1,1,2,2]},
   "303":{from:6,vals:[1,1,2,2]},
   "306":{from:6,vals:[1,1,2,2]},
   "309":{from:6,vals:[1,1,2,2]}
  };
  const SKIP_GEMS=new Set(["003","010","011","013","020","021","024","101","107","214","221","311","312","314"]);
  const HEAVY_NODES=new Set(["001","003","004","009","202","203","213","216","217"]);
  /* v0.3.1 (Ngài chốt): tăng giá nút "Toàn Bộ" ở Tháp & Tướng, đồng thời làm nhánh Tháp đắt hơn
     để người chơi không phụ thuộc quá nhiều vào Tháp mà ưu tiên phát triển đội hình Tướng */
  const ALL_TOWER_NODES=new Set(["201","202","203","216","217","218"]);
  const TIER_TOWER_NODES=new Set(["204","205","206","207","208","209","210","211","212"]);
  const ALL_HERO_NODES=new Set(["301","302","303","306","309"]);
  const SPECIAL_HERO_NODES=new Set(["304","305","307","308","310","314"]);
  const KEEP_EXACT_COSTS=new Set(["311"]); /* v0.3.1: giữ nguyên giá chốt nút 311 (149/499/2999/9999/36963) */
  SKILL_NODES.forEach(n=>{
   if(!Array.isArray(n.costs)||!n.costs.length)return;
   const code=String(n.code||"");
   if(KEEP_EXACT_COSTS.has(code))return;
   const branch=n.branch||"";
   const maxLv=n.max||n.costs.length;
   const gemFrom=maxLv<=5?2:3;
   const sTab=SHARD_TABLES[code];
   let prevCoins=0;
   n.costs=n.costs.map((c,idx)=>{
    const out=Object.assign({},c);
    const hadOrigGems=(c.gems||0)>0;
    if(out.coins>0){
     if(HEAVY_NODES.has(code)){
      out.coins=softCapGold(out.coins);
     }else if((branch==="castle"||branch==="minions")&&code!=="107"&&code!=="214"&&code!=="314"&&idx>=3){
      const t=(idx-2)/Math.max(1,maxLv-3);
      const boost=1+t*1.15;
      out.coins=softCapGold(roundNice(out.coins*boost));
     }else{
      out.coins=softCapGold(out.coins);
     }
     /* Hệ số định hướng kinh tế: Toàn Bộ Tháp x1,75 · Tháp bậc x1,40 · Toàn Bộ Tướng x1,25 · Tướng chuyên biệt x0,80 */
     if(ALL_TOWER_NODES.has(code))out.coins=roundNice(out.coins*1.75);
     else if(TIER_TOWER_NODES.has(code))out.coins=roundNice(out.coins*1.40);
     else if(ALL_HERO_NODES.has(code))out.coins=roundNice(out.coins*1.25);
     else if(SPECIAL_HERO_NODES.has(code))out.coins=roundNice(out.coins*0.80);
     /* Chốt đơn điệu tăng tuyệt đối: cấp sau LUÔN đắt hơn cấp trước */
     if(prevCoins>0&&out.coins<=prevCoins){
      out.coins=Math.max(prevCoins+50,roundNice(prevCoins*1.25));
     }
     prevCoins=out.coins;
    }
    /* Cân lại đá đỏ toàn cây (~500-600) khớp tổng thu Boss + Tinh Anh + Nhiệm vụ phụ */
    if(HEAVY_NODES.has(code)&&out.shards>0){
     out.shards=Math.max(1,Math.min(7,Math.round(Math.pow(out.shards,0.48))));
    }else if((code==="017"||code==="018"||code==="219"||code==="220")&&out.shards>0){
     out.shards=Math.max(1,Math.round(out.shards*0.25));
    }else if(out.shards>10){
     out.shards=Math.max(1,Math.round(Math.pow(out.shards,0.62)));
    }
    /* Chỉ gán/cập nhật Linh Thạch cho nút có dùng Linh Thạch, không tự thêm Linh Thạch vào nút thuần vàng */
    if(!SKIP_GEMS.has(code)&&idx>=gemFrom&&out.coins>0&&(hadOrigGems||HEAVY_NODES.has(code)||idx>=4)){
     out.gems=roundNice(out.coins/15);
    }else if(out.gems>0&&HEAVY_NODES.has(code)){
     out.gems=roundNice(out.coins/15);
    }
    if(sTab&&idx>=sTab.from){
     const sVal=sTab.vals[idx-sTab.from];
     if(sVal)out.shards=sVal;
    }
    return out;
   });
  });
 })();
})();

/* Icon nút cây (0.1.85, Ngài chốt): icon MỚI game-icons.net,
   đủ 52 nút, MỖI NÚT MỘT ICON RIÊNG đúng nghĩa của nút đó,
   không lặp icon khác nghĩa (bỏ cảnh p_speed/p_dmg/p_fortify
   dùng chung nhiều nút): EXP mũi tên lên cấp, vàng chồng xu,
   chuột Bậc 1-3 con trỏ -> click -> nắm đấm thép,
   Thiên Thủ bàn tay thần, Nhân Phẩm cỏ bốn lá, reroll xúc xắc,
   tháp Thường tường gạch/pháo/dây cung, Hiếm khối băng/vòng
   phép/nhịp sét, Sử thi tinh thể/hố đen/tia sáng, Tướng đúng
   hình từng loại, Thần Thông đúng chiêu, hồi chiêu đồng hồ
   cát -> báo thức -> máy đồng hồ -> vương miện Chúa Tể.
   File ở assets/icons/tree/<mã>-<tên>.svg, giấy phép CC BY
   3.0 ghi ở Credits. Godot: mỗi nút một Texture2D riêng. */
const TREE_NODE_ICONS={
 "001":"icons/tree/001-upgrade.svg",
 "009":"icons/tree/009-coins-pile.svg",
 "004":"icons/tree/004-arrow-cursor.svg",
 "002":"icons/tree/002-magnet.svg",
 "003":"icons/tree/003-clover.svg",
 "005":"icons/tree/005-sprint.svg",
 "006":"icons/tree/006-crosshair.svg",
 "007":"icons/tree/007-bright-explosion.svg",
 "008":"icons/tree/008-expand.svg",
 "010":"icons/tree/010-fast-forward-button.svg",
 "012":"icons/tree/012-dice-twenty-faces-twenty.svg",
 "013":"icons/tree/013-comfort-coin.svg",
 "014":"icons/tree/012-dice-twenty-faces-twenty.svg",
 "015":"icons/tree/011-hand-of-god.svg",
 "016":"icons/tree/202-crossed-swords.svg",
 "017":"icons/p_fate.svg",
 "018":"icons/tree/003-clover.svg",
 "019":"icons/p_gem.svg",
 "107":"icons/tree/107-castle.svg",
 "101":"icons/tree/101-bow-arrow.svg",
 "108":"icons/tree/412-split-arrows.svg",
 "102":"icons/tree/102-cross-shield.svg",
 "103":"icons/tree/103-arrow-wings.svg",
 "104":"icons/tree/104-heart-plus.svg",
 "105":"icons/tree/105-chest-armor.svg",
 "106":"icons/tree/106-regeneration.svg",
 "201":"icons/tree/201-stone-wall.svg",
 "202":"icons/tree/202-crossed-swords.svg",
 "203":"icons/tree/203-speedometer.svg",
 "204":"icons/tree/204-brick-wall.svg",
 "205":"icons/tree/205-cannon.svg",
 "206":"icons/tree/206-bow-string.svg",
 "207":"icons/tree/207-frozen-block.svg",
 "208":"icons/tree/208-magic-swirl.svg",
 "209":"icons/tree/209-lightning-frequency.svg",
 "210":"icons/tree/210-crystal-cluster.svg",
 "211":"icons/tree/211-vortex.svg",
 "212":"icons/tree/212-beams-aura.svg",
 "213":"icons/tree/213-divided-square.svg",
 "214":"icons/tree/214-watchtower.svg",
 "215":"icons/tree/215-click.svg",
 "216":"icons/tree/006-crosshair.svg",
 "217":"icons/tree/007-bright-explosion.svg",
 "218":"icons/tree/008-expand.svg",
 "219":"icons/tree/201-stone-wall.svg",
 "220":"icons/tree/106-regeneration.svg",
 "301":"icons/tree/301-biceps.svg",
 "302":"icons/tree/302-roman-shield.svg",
 "303":"icons/tree/202-crossed-swords.svg",
 "304":"icons/tree/006-crosshair.svg",
 "305":"icons/tree/007-bright-explosion.svg",
 "306":"icons/tree/203-speedometer.svg",
 "307":"icons/tree/104-heart-plus.svg",
 "308":"icons/tree/105-chest-armor.svg",
 "309":"icons/tree/309-rock-golem.svg",
 "310":"icons/tree/008-expand.svg",
 "311":"icons/tree/311-cycle.svg",
 "312":"icons/tree/312-butterfly.svg",
 "313":"icons/tree/313-mailed-fist.svg"};
/* 0.2.48: giữ iconOrig trước khi ghi đè icon cây mới, để bản
   đóng gói một file thiếu assets/icons/tree vẫn tra được icon
   nhúng theo icon gốc (107 towers/castle.webp có khóa nhúng). */
SKILL_NODES.forEach(n=>{if(TREE_NODE_ICONS[n.code]){
 if(!n.iconOrig)n.iconOrig=n.icon;
 n.icon=TREE_NODE_ICONS[n.code]}});
const TREE_NODE_MAP=new Map(SKILL_NODES.map(n=>[n.id,n]));
const treeNodeById=id=>TREE_NODE_MAP.get(id);
const treeNodeByCode=code=>treeNodeById("n"+code);
/* kẹp cấp theo trần nút: save cũ nút 311 từng 6 cấp nay trần
   5 cấp (0.1.105) thì hiển thị/hiệu lực đúng 5, không 6/5 */
const skillLv=id=>{const n=treeNodeById(id);
 const raw=(save.skilltree&&save.skilltree[id])||0;
 return n?Math.min(raw,n.max):raw};
const nodeLv=code=>skillLv("n"+code);
const TREE_PARENTS_MAP=new Map();
SKILL_LINKS.forEach(l=>{
 if(!TREE_PARENTS_MAP.has(l.b))TREE_PARENTS_MAP.set(l.b,[]);
 TREE_PARENTS_MAP.get(l.b).push(l.a);
});
function skillParents(id){
 return TREE_PARENTS_MAP.get(id)||[];
}
function skillParent(id){return skillParents(id)[0]||null}
/* nút mở ô Thần Thông đang tạm khóa: không mua được, nhưng
   đường cây đi xuyên qua để các nút phía sau vẫn nâng được */
const isTempLockedUltNode=n=>!!n&&n.kind==="ultUnlock"&&
 typeof thanThongTempLocked==="function"&&thanThongTempLocked(n.ultSkill);
const NHAN_PHAM_CORNERS=["n001","n009","n004","n002"];
function nhanPhamGateLv(){
 return Math.min(...NHAN_PHAM_CORNERS.map(id=>skillLv(id)));
}
/* Nhân Phẩm ban đầu chỉ hiện dấu ?, đủ cả 4 nút góc Lv1 mới
   hiển thị thông tin nút; sau đó tăng gì cũng không liên quan
   nữa (Ngài chốt 24/12/2026). Save đã nâng Nhân Phẩm thì luôn
   hiện thông tin. */
function nhanPhamRevealed(){
 return skillLv("n003")>0||nhanPhamGateLv()>=1;
}
const isMysteryNode=n=>!!n&&n.id==="n003"&&!nhanPhamRevealed();
/* cổng mở Bậc chuột 2-3: đếm nút bất kỳ đạt cấp yêu cầu,
   không tính chính nút Bậc đó (Bậc trước vẫn tính) */
function mouseTierGate(node){
 if(!node||node.mouseTier<2)return null;
 const g=MOUSE_TIER_GATES[node.mouseTier];
 const have=SKILL_NODES.filter(n=>n.id!==node.id&&!n.center&&
  skillLv(n.id)>=g.lv).length;
 return{count:g.count,lv:g.lv,have,met:have>=g.count};
}
function mouseTierGateForTier(tier){
 const n=treeNodeByCode(MOUSE_TIER_CODES[tier-1]);
 return n?mouseTierGate(n):null;
}
/* sát thương chuột thật: cộng dồn độc lập giữa các Bậc đã nâng
   (gốc 25 + phần cộng thêm của Bậc 1 + Bậc 2 + Bậc 3).
   Nâng Bậc nào tăng đúng Bậc đó, không đơ chỉ số, không làm
   nhảy số hiển thị của Bậc khác. */
const MOUSE_TIER_BONUS=MOUSE_TIER_VALS.map(arr=>
 arr.map(v=>Math.max(0,v-MOUSE_BASE_DMG)));
function mouseDamageTotal(extraCode,extraLv){
 let total=MOUSE_BASE_DMG;
 MOUSE_TIER_CODES.forEach((code,i)=>{
  let lv=nodeLv(code);
  if(code===extraCode)lv=Math.max(lv,extraLv||0);
  const arr=MOUSE_TIER_BONUS[i]||[];
  if(lv>0&&arr.length)total+=arr[Math.min(lv,arr.length)-1];
 });
 return total;
}
const MINION_EVO_PREREQS=["n301","n302","n303","n304","n305","n306","n307","n308","n309","n310","n311"];
function minionEvoReady(){
 return MINION_EVO_PREREQS.every(pid=>{
  const pn=treeNodeById(pid);
  return pn&&skillLv(pid)>=pn.max;
 });
}
const TOWER_EVO_PREREQS=["n201","n204","n205","n206","n207","n208","n209","n210","n211","n212","n218"];
function towerEvoReady(){
 return TOWER_EVO_PREREQS.every(pid=>{
  const pn=treeNodeById(pid);
  return pn&&skillLv(pid)>=pn.max;
 })&&["n202","n203","n216","n217"].every(pid=>skillLv(pid)>=10);
}
function skillUnlocked(id){
 if(id==="n107")return true;
 const wn=treeNodeById(id);
 if(wn&&wn.kind==="waiting")return false; /* 099 chờ cập nhật */
 if(skillLv(id)>0)return true;
 if(id==="n003")return skillLv(id)>0||nhanPhamGateLv()>=1;
 if(id==="n017")return skillLv("n003")>=3;
 /* Các nút Bậc 2 chỉ mở sau khi MAX Bậc 1 tương ứng */
 if(id==="n108")return skillLv("n101")>=20;
 if(id==="n020")return skillLv("n013")>=5;
 if(id==="n021")return skillLv("n019")>=5;
 if(id==="n314")return skillLv("n213")>=1&&skillLv("n302")>=1;
 const parents=skillParents(id);
 if(!parents.length)return true;
 return parents.some(pid=>{
  if(skillLv(pid)>=1)return true;
  const pn=treeNodeById(pid);
  return isTempLockedUltNode(pn)&&skillUnlocked(pid);
 });
}
/* ẨN HẾT BAN ĐẦU: chỉ nút 107 hiện sẵn. Nút chỉ hiện khi đã
   mua, hoặc nút cha đã mở (nút biên chờ mở); nút xa hơn ẩn
   hoàn toàn. Nhân Phẩm hiện khi cả 4 nút góc hình vuông đã
   hiện; cả 4 nút góc Lv1 là điều kiện mở 1 lần, đã mở thì
   nâng thẳng tới tối đa (0.2.12). Khôi phục nguyên gốc
   v0.2.35 ở 0.2.52, bỏ logic 0.2.50 hiện toàn bộ nút. */
function treeNodeVisible(node){
 if(!node)return false;
 if(node.center||skillLv(node.id)>0)return true;
 if(node.id==="n003")
  return NHAN_PHAM_CORNERS.every(id=>treeNodeVisible(treeNodeById(id)));
 if(node.id==="n017")return skillLv("n003")>=3;
 if(node.id==="n108")return skillLv("n101")>=20;
 if(node.id==="n020")return skillLv("n013")>=5;
 if(node.id==="n021")return skillLv("n019")>=5;
 if(node.id==="n314")return skillLv("n213")>=1&&skillLv("n302")>=1;
 return skillParents(node.id).some(pid=>{
  if(skillLv(pid)>=1)return true;
  const pn=treeNodeById(pid);
  return isTempLockedUltNode(pn)&&treeNodeVisible(pn)&&
   skillUnlocked(node.id);
 });
}
function skillRevealed(node){return treeNodeVisible(node)}
/* giá cấp tiếp theo: {coins?,gems?,shards?} đúng bảng Sheet */
function skillCostParts(node){
 const lv=skillLv(node.id);
 return node.costs[Math.min(lv,node.costs.length-1)]||{};
}
function skillCost(node){
 const p=skillCostParts(node);
 return p.coins||p.gems||p.shards||0;
}
const nodeCurrency=node=>{
 const p=skillCostParts(node);
 return p.coins?"coins":p.gems?"gems":"shards";
};
function skillShardCost(node){
 const p=skillCostParts(node);
 return p.coins||p.gems?(p.shards||0):0;
}
/* Điều kiện rẽ nhánh chéo cho các nút Toàn Bộ Tháp (202/203/216/217):
   vượt Lv10 cần >= 30 tổng cấp ở các nhánh khác (Lâu Đài, Tướng, Tháp phân cấp 204-212);
   vượt Lv15 cần >= 65 tổng cấp ở các nhánh khác. */
const CROSS_GATE_CORE=new Set(["n202","n203","n216","n217"]);
function otherBranchLevels(){
 return SKILL_NODES.reduce((sum,n)=>{
  if(n.center||CROSS_GATE_CORE.has(n.id))return sum;
  return sum+skillLv(n.id);
 },0);
}
function skillCrossGateStatus(node){
 if(!node||!node.crossGate)return null;
 const lv=skillLv(node.id);
 const need=lv>=15?65:lv>=10?30:0;
 if(!need)return null;
 const have=otherBranchLevels();
 return{need,have,met:have>=need};
}
function nodeCanAfford(node){
 const cg=skillCrossGateStatus(node);
 if(cg&&!cg.met)return false;
 const p=skillCostParts(node);
 return (save.coins||0)>=(p.coins||0)&&
  (save.gems||0)>=(p.gems||0)&&(save.shards||0)>=(p.shards||0);
}
function skillCostText(node){
 const p=skillCostParts(node),parts=[];
 if(p.coins)parts.push(tr("COST_GOLD",{n:fmtN(p.coins)}));
 if(p.gems)parts.push(tr("COST_GEMS",{n:fmtN(p.gems)}));
 if(p.shards)parts.push(tr("COST_SHARDS",{n:fmtN(p.shards)}));
 return parts.join(" + ")||tr("COST_GOLD",{n:0});
}
/* ----- HIỆU LỰC THẬT CỦA CÂY: nguồn duy nhất mọi chỉ số ----- */
let treeBonusCache=null;
/* Mũi tên cung lâu đài (0.2.31, Ngài chốt): mỗi cấp nút
   101 +1 mũi tên, riêng Lv8 +2, Lv9 +3, Lv10 +5.
   Tổng mũi theo cấp nút: Lv0: 1, Lv1: 2, Lv2: 3, Lv3: 4,
   Lv4: 5, Lv5: 6, Lv6: 7, Lv7: 8, Lv8: 10, Lv9: 13,
   Lv10: 18; hàm này trả số mũi cộng thêm trên mũi gốc 1. */
const BOW_ARROWS_EXTRA_BY_LV=[0,1,1,2,2,3,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17];
function bowArrowsExtra(lv){
 return BOW_ARROWS_EXTRA_BY_LV[Math.max(0,Math.min(20,lv||0))];
}
/* Giáp số cố định của một nút ở cấp hiện tại (0 nếu chưa nâng) */
function nodeArmorFlat(code){
 const n=treeNodeByCode(code),l=nodeLv(code);
 return n&&n.armorFlat&&l>0
  ?n.armorFlat[Math.min(l,n.armorFlat.length)-1]:0;
}
function treeFx(){
 if(treeBonusCache)return treeBonusCache;
 const lv=c=>nodeLv(c);
 const v=c=>{const n=treeNodeByCode(c),l=lv(c);
  return l>0?n.vals[Math.min(l,n.vals.length)-1]:0};
 const af=nodeArmorFlat;
 const minionDmgPct=v("301")+v("303");
 const fx={
  centerOpen:lv("107")>=1,
  xpPct:v("001"),magnetLv:lv("002"),luckLv:lv("003"),
  mouseDmg:mouseDamageTotal(),
  mouseTierLv:MOUSE_TIER_CODES.map(c=>lv(c)),
  mouseHitsPerSec:lv("005")?v("005"):MOUSE_SPEED_BASE,
  critRate:lv("006")?v("006"):5,critDmgPct:v("007"),
  mouseRange:lv("008")?v("008"):72,goldPct:v("009"),
  speedUnlock:lv("010")>=1,speedBoostPct:lv("010")>0?[10,20,30,40,50][Math.min(lv("010"),5)-1]:0,
  /* An Ủi Vàng (013 + 020) & An Ủi Linh Thạch (019 + 021) khi sống qua 30s */
  comfortGold:v("013")+v("020"),comfortLv:lv("013")+lv("020"),
  comfortGem:v("019")+v("021"),comfortGemLv:lv("019")+lv("021"),
  desertResistPct:v("022"),gateEliteDmgPct:v("023"),
  swarmMaxLv:0,
  /* Rương khởi đầu (017) & Phẩm chất tối thiểu (018) */
  startChestCount:lv("017"),
  startChestMinTier:v("018"),
  /* hiệu ứng chuột 014-016: tỉ lệ roll chung + cấp/tỉ lệ
     sát thương/size/choáng từng hiệu ứng (0.2.3) */
  mouseEffectRatePct:v("014"),mouseEffectRateLv:lv("014"),
  thienThuLv:lv("015"),thienThuDmgPct:v("015"),
  thienThuStunSec:lv("015")?THIEN_THU_STUN_SEC[lv("015")-1]:0,
  thienThuSizeMul:lv("015")?MOUSE_EFFECT_SIZE_MUL[lv("015")-1]:0,
  thienDinhLv:lv("016"),thienDinhDmgPct:v("016"),
  thienDinhSizeMul:lv("016")?MOUSE_EFFECT_SIZE_MUL[lv("016")-1]:0,
  /* Thay Lòng Đổi Dạ (012) & Cấm thẻ (025): chỉ mở sau khi nâng nút, tối đa 5 lượt/trận */
  rerollMax:Math.min(5,lv("012")),
  cardBanMax:Math.min(5,lv("025")),
  bowDmgPct:v("101"),bowDmgFlat:v("108"),
  bowArrowsExtra:bowArrowsExtra(lv("101")),
  shieldMax:v("102"),bowRatePct:v("103"),
  castleHpPct:v("104"),castleArmorFlat:af("105"),
  castleRegenPct:v("106"),
  towerHpPct:{common:v("201")+v("204"),rare:v("201")+v("207"),
   epic:v("201")+v("210")},
  towerArmorFlat:{common:af("201")+af("204"),
   rare:af("201")+af("207"),epic:af("201")+af("210")},
  towerDmgPct:{common:v("202")+v("205"),rare:v("202")+v("208"),
   epic:v("202")+v("211")},
  towerRatePct:{common:v("203")+v("206"),rare:v("203")+v("209"),
   epic:v("203")+v("212")},
  towerCritRate:v("216"),towerCritDmgPct:v("217"),
  towerRangePct:v("218"),
  slotLv:lv("213"),startArcherLv:lv("214"),
  vanguardHeroCount:lv("219")>0?v("219"):0,
  heroBuildInvulnSec:lv("219")>0?(2+lv("219")):0,
  vanguardTowerCount:0,
  towerBuildInvulnSec:0,
  towerRegenPct:v("220"),
  minionDmgPct,
  minionHpPct:v("302")+v("307")+v("309"),
  minionArmorFlat:af("302")+af("308")+af("309"),
  minionCritRate:v("304"),minionCritDmgPct:v("305"),
  minionRatePct:v("306"),minionRangePct:v("310"),
  respawnSec:lv("311")?v("311"):12,
  evoEarly:typeof relicLevel==="function"?relicLevel("relic_hero_evo"):0,
  /* nhánh Thần Thông đã xóa (0.2.27): không nút mở ô,
     không hồi chiêu, không sát thương Thần Thông từ cây */
  ultUnlock:{arrows:false,blizzard:false,meteor:false,thunder:false},
  cdrLv:0,chainCount:0,ultDurLv:0,
  ultDmgPct:{lightning:0,arrows:0,blizzard:0,meteor:0,thunder:0},
 };
 treeBonusCache=fx;return fx;
}
/* tương thích statLv(): tổng hiệu lực cây theo id chỉ số cũ */
function treeBonus(stat){
 const fx=treeFx();
 const map={dmg:fx.mouseDmg,speed:fx.mouseHitsPerSec,
  crit:fx.critRate,critDmg:fx.critDmgPct,range:fx.mouseRange,
  castleHp:fx.castleHpPct,regen:fx.castleRegenPct,
  armor:fx.castleArmorFlat,goldReward:fx.goldPct,xp:fx.xpPct,
  chain:fx.chainCount,
  towerDmg:treeNodeByCode("202").vals[nodeLv("202")-1]||0,
  subHp:treeNodeByCode("201").vals[nodeLv("201")-1]||0,
  minionDmg:fx.minionDmgPct,minionHp:fx.minionHpPct,
  cdr:fx.cdrLv,ultDur:fx.ultDurLv,magnet:fx.magnetLv,
  shield:fx.shieldMax,castleBowDmg:fx.bowDmgPct,
  castleBowDmgFlat:fx.bowDmgFlat,
  castleBowRate:fx.bowRatePct,castleBowArrows:fx.bowArrowsExtra};
 return map[stat]||0;
}
/* phần trăm tháp theo phân cấp + thẻ trong trận */
function towerTierKey(def){
 return def&&["common","rare","epic"].includes(def.tier)
  ?def.tier:"common";
}
function towerDmgPctFor(def){
 const picks=G&&G.cardMul?(G.cardMul.towerDmgPicks||0):0;
 return 100+treeFx().towerDmgPct[towerTierKey(def)]+20*picks;
}
function towerHpPctFor(def){
 const rc=G&&G.cardMul?G.cardMul:{};
 return 100+treeFx().towerHpPct[towerTierKey(def)]
  +15*(G?(G.subTowerHpPicks||0):0)
  +(rc.castleHpTowerPercent||0);
}
/* Giáp cộng thẳng cho mọi tháp cùng phân cấp, đúng số cố định
   ghi trong tooltip nút 201 + nút phân cấp 204/207/210 */
function towerArmorFlatFor(def){
 return treeFx().towerArmorFlat[towerTierKey(def)];
}
function towerRateMulFor(def){
 return (100+treeFx().towerRatePct[towerTierKey(def)])/100;
}
function minionRateMul(){
 return (100+(treeFx().minionRatePct||0))/100;
}
/* Hoàn 100% tài nguyên đã đầu tư (áp dụng cho 214 Tháp Cung Khởi Đầu & 314 Tướng Khởi Đầu) */
function refundSkillNode(node){
 if(!node||!node.refundable)return false;
 const lv=skillLv(node.id);
 if(lv<=0)return false;
 let refCoins=0,refGems=0,refShards=0;
 const costs=node.costs||[];
 for(let i=0;i<lv;i++){
  const p=costs[Math.min(i,costs.length-1)]||{};
  refCoins+=(p.coins||0);
  refGems+=(p.gems||0);
  refShards+=(p.shards||0);
 }
 save.coins=(save.coins||0)+refCoins;
 save.gems=(save.gems||0)+refGems;
 save.shards=(save.shards||0)+refShards;
 if(!save.skilltree)save.skilltree={};
 save.skilltree[node.id]=0;
 treeBonusCache=null;
 persist();
 if(typeof currencyPills==="function")currencyPills();
 if(typeof menuStats==="function")menuStats();
 if(typeof sfx==="function")sfx("buy");
 drawSkillTree();
 return true;
}
function buySkillNode(node){
 if(!node)return false;
 if(node.kind==="waiting")return false;
 if(isTempLockedUltNode(node))return false;
 const lv=skillLv(node.id);
 if(!skillUnlocked(node.id)||lv>=node.max||!nodeCanAfford(node))
  return false;
 const visibleBefore=new Set(
  SKILL_NODES.filter(n=>treeNodeVisible(n)).map(n=>n.id));
 const p=skillCostParts(node);
 save.coins=(save.coins||0)-(p.coins||0);
 save.gems=(save.gems||0)-(p.gems||0);
 save.shards=(save.shards||0)-(p.shards||0);
 if(!save.skilltree)save.skilltree={};
 save.skilltree[node.id]=lv+1;treeBonusCache=null;
 if(node.kind==="swarmProvoke"){
  if(lv===0){save.swarmEnabled=true;save.swarmLevel=1}
  else if(save.swarmEnabled&&Number(save.swarmLevel||0)===lv){save.swarmLevel=lv+1}
 }
 if(node.kind==="ultUnlock"){
  if(!save.uw)save.uw={unlocked:{},levels:{}};
  if(!save.uw.unlocked)save.uw.unlocked={};
  save.uw.unlocked[node.ultSkill]=true;
 }
 persist();
 audioInit();sfx("buy");currencyPills();
 if(typeof syncSwarmControls==="function")syncSwarmControls();
 if(typeof syncBanCardsButton==="function")syncBanCardsButton();
 const newlyVisible=SKILL_NODES.filter(
  n=>!visibleBefore.has(n.id)&&treeNodeVisible(n));
 if(newlyVisible.length)startTreeReveal(node,newlyVisible);
 drawSkillTree();
 if(typeof onboardOnSkillNodeBought==="function")onboardOnSkillNodeBought(node);
 return true;
}
/* ----- CHUYỂN SAVE CŨ SANG CÂY 58 NÚT (0.1.49) -----
   Không reset người chơi: tiến trình Xưởng / Nghiên Cứu /
   tab Thần Thông / cây cũ chuyển thành cấp nút tương đương
   theo tỉ lệ cấp đã đạt trên trần cũ. Save đã có tiến trình
   thì 107 coi như đã khai mở, không thu lại 50 vàng. Nhân
   Phẩm giữ nguyên cấp cũ nếu 4 nút góc đã mở (điều kiện mở
   1 lần, 0.2.12), chưa mở thì hoàn vàng để cộng lại sau. Thẻ sưu tập cũ hoàn 20 Linh Thạch/thẻ
   như trước. Chạy đúng một lần (cờ save.tree58). */
(function migrateTree58(){
 if(save.tree58)return;
 const oldTree=save.skilltree||{};
 const oldWs=save.workshop||{};
 const hasProgress=
  Object.values(oldTree).some(v=>(v||0)>0)||
  Object.values(oldWs).some(v=>(v||0)>0)||
  (save.labs&&save.labs.done&&Object.keys(save.labs.done).length>0)||
  (save.labs&&save.labs.queue)||
  (save.uw&&save.uw.levels&&
   Object.values(save.uw.levels).some(v=>(v||0)>0));
 const next={};
 const setLv=(code,lv)=>{
  const n=treeNodeByCode(code);if(!n)return;
  lv=clamp(Math.floor(lv||0),0,n.max);
  if(lv>0)next[n.id]=Math.max(next[n.id]||0,lv);
 };
 const fracLv=(code,oldLv,oldMax)=>{
  if(!oldLv)return;
  const n=treeNodeByCode(code);if(!n)return;
  setLv(code,Math.max(1,Math.round(oldLv/oldMax*n.max)));
 };
 if(hasProgress)setLv("107",1);
 /* Xưởng cũ -> Chung / Lâu Đài */
 fracLv("004",oldWs.dmg,40);fracLv("005",oldWs.speed,60);
 fracLv("006",oldWs.crit,50);fracLv("007",oldWs.critDmg,60);
 fracLv("008",oldWs.range,40);fracLv("009",oldWs.goldReward,60);
 fracLv("001",oldWs.xp,60);fracLv("104",oldWs.castleHp,60);
 fracLv("106",oldWs.regen,60);fracLv("105",oldWs.armor,40);
 /* cây cũ: cộng cấp hiệu lực từng chỉ số */
 const OLD_BRANCH={
  towers:[["towerDmg",3,10],["subHp",3,10],["towerDmg",4,10],
   ["towerDmg",4,5],["towerDmg",5,10],["towerDmg",6,5],
   ["towerDmg",7,10],["subHp",8,5]],
  minions:[["minionDmg",3,10],["minionHp",3,10],["minionDmg",4,10],
   ["minionDmg",4,5],["minionDmg",4,10],["minionHp",5,5],
   ["minionHp",7,10],["minionDmg",8,5]],
  castle:[["castleBowDmg",2,10],["shield",1,10],
   ["castleBowRate",2,10],["castleBowArrows",1,2],
   ["castleBowDmg",3,10],["shield",1,10],
   ["castleBowRate",3,10],["castleBowArrows",1,2]],
  ult:[["ult:arrows",0,1],["ult:blizzard",0,1],["cdr",1,1],
   ["ult:meteor",0,1],["chain",1,5],["ult:thunder",0,1],
   ["cdr",1,2],["cdr",1,1]]};
 const eff={};
 Object.entries(OLD_BRANCH).forEach(([branch,nodes])=>{
  nodes.forEach(([stat,per,max],i)=>{
   const prefix=branch==="ult"?"ult_":branch+"_";
   const lv=clamp(oldTree[prefix+i]||0,0,max);
   if(stat.indexOf("ult:")!==0&&per)
    eff[stat]=(eff[stat]||0)+per*lv;
   /* nút rẽ nhánh phụ cũ: cấp hiệu lực gấp đôi, trừ hồi chiêu */
   const flv=oldTree[prefix+i+"_f"]||0;
   if(flv&&stat.indexOf("ult:")!==0)
    eff[stat]=(eff[stat]||0)+(stat==="cdr"?1:per*2)*
     clamp(flv,0,stat==="cdr"?1:Math.min(5,max));
  });
 });
 const fracAll=(codes,oldEff,oldMax)=>{
  if(!oldEff)return;
  codes.forEach(code=>{
   const n=treeNodeByCode(code);if(!n)return;
   setLv(code,Math.max(1,Math.round(oldEff/oldMax*n.max)));
  });
 };
 fracAll(["201","204","207","210"],eff.subHp,60);
 fracAll(["202","205","208","211"],eff.towerDmg,60);
 fracAll(["203","206","209","212"],eff.towerDmg,60);
 fracAll(["301","303","304","305","306","310"],eff.minionDmg,60);
 fracAll(["302","307","308","309"],eff.minionHp,110);
 fracLv("101",eff.castleBowDmg,60);
 fracLv("102",eff.shield,40);
 fracLv("103",eff.castleBowRate,60);
 if(eff.castleBowArrows)
  setLv("101",[0,4,6,8,10][clamp(eff.castleBowArrows,0,4)]);
 /* Thần Thông: hồi chiêu tổng 5 cấp chia theo thứ tự nút */
 let cdrLeft=clamp(eff.cdr||0,0,5);
 [["403",1],["404",1],["408",2],["409",1]].forEach(([code,max])=>{
  const take=Math.min(max,cdrLeft);cdrLeft-=take;setLv(code,take);
 });
 setLv("406",oldTree.ult_4||0);
 setLv("410",oldTree.ult_duration||0);
 const uwUnlockedOld=(save.uw&&save.uw.unlocked)||{};
 if(uwUnlockedOld.arrows||oldTree.ult_0)setLv("401",1);
 if(uwUnlockedOld.blizzard||oldTree.ult_1)setLv("402",1);
 if(uwUnlockedOld.meteor||oldTree.ult_3)setLv("405",1);
 if(uwUnlockedOld.thunder||oldTree.ult_5)setLv("407",1);
 const uwLevels=(save.uw&&save.uw.levels)||{};
 setLv("411",uwLevels.lightning);setLv("412",uwLevels.arrows);
 setLv("413",uwLevels.blizzard);setLv("414",uwLevels.meteor);
 setLv("415",uwLevels.thunder);
 /* nút đặc biệt cũ giữ nguyên cấp */
 setLv("213",oldTree.slot_tower);
 setLv("214",oldTree.archer_start);
 setLv("311",oldTree.respawn_fast);
 setLv("312",oldTree.evo_early);
 setLv("002",oldTree.magnet_pickup);
 if(save.labs&&((save.labs.done&&save.labs.done.lab_speed)||
   (save.labs.queue&&save.labs.queue.id==="lab_speed")))
  setLv("010",1);
 /* Nhân Phẩm: điều kiện mở 1 lần (4 nút góc Lv1), đã mở
    giữ nguyên cấp cũ tới Lv10, chưa mở hoàn vàng (0.2.12) */
 const luckOld=clamp(oldTree.chest_luck||0,0,10);
 if(luckOld){
  const gate=Math.min(next.n001||0,next.n009||0,
   next.n004||0,next.n002||0);
  const keep=gate>=1?luckOld:0;
  setLv("003",keep);
  const luckCosts=treeNodeByCode("003").costs;
  let refund=0;
  for(let k=keep;k<luckOld;k++)refund+=luckCosts[k].coins||0;
  if(refund)save.coins=(save.coins||0)+refund;
 }
 /* thẻ sưu tập cũ: hoàn Linh Thạch như đợt gộp trước */
 if(save.cards&&save.cards.owned){
  const copies=Object.values(save.cards.owned)
   .reduce((a,v)=>a+(v||0),0);
  if(copies>0)save.gems=(save.gems||0)+copies*20;
  save.cards={owned:{},equipped:[]};
 }
 save.skilltree=next;
 save.workshop={};
 save.labs={done:{},queue:null};
 save.tree58=true;
 treeBonusCache=null;
 persist();
})();
/* ----- vẽ cây trên canvas, pan/zoom ----- */
let treeView={x:0,y:0,zoom:0.55},treeSel=null,treeDrag=null,treeHover=null,treeAnimOn=false,treeTouchSel=null;
let treeHoverAt=0,treeBgCache=null;
/* ----- HIỆU ỨNG LINE KHAI MỞ (giữ nguyên 0.1.48) -----
   Line mới màu XANH, mỏng, kiểu dấu - - - vẽ dần từ nút vừa
   mở tới nút con (theo đường gấp khúc nếu có điểm rẽ, như
   nhánh Chung lên rồi trái); khi line đến nút, các dấu ---
   giãn ra thành nét liền và gradient chuyển dần thành
   TRẮNG. Line cũ đã mở xong giữ nét liền màu trắng. */
const TREE_LINE_SPEED=620;
const TREE_LINE_SETTLE_MS=500;
const TREE_NODE_SIZE=96,TREE_CENTER_SIZE=128;
let treeRevealAnims=new Map(); /* "a>b" -> {from,to,start,dur} */
let treeCamAnim=null,treeFramed=false,treeUserMoved=false,treeLastSize=null;
const treeReducedMotion=()=>
 !!(window.matchMedia&&
  window.matchMedia("(prefers-reduced-motion: reduce)").matches);
function resetTreeRevealState(){
 treeRevealAnims=new Map();treeCamAnim=null;treeFramed=false;
 treeUserMoved=false;treeLastSize=null;
 treeView={x:0,y:0,zoom:0.55};treeSel=null;treeHover=null;
 treeTouchSel=null;
}
function treeLinkPoints(link){
 const a=treeNodeById(link.a),b=treeNodeById(link.b);
 if(!a||!b)return[];
 const pts=[{x:a.x,y:a.y}];
 (link.via||[]).forEach(([x,y])=>pts.push({x,y}));
 pts.push({x:b.x,y:b.y});
 return pts;
}
function treePolyLength(pts){
 let len=0;
 for(let i=1;i<pts.length;i++)
  len+=Math.hypot(pts[i].x-pts[i-1].x,pts[i].y-pts[i-1].y);
 return len;
}
/* trạng thái line vào một nút: gộp các line đang vẽ tới nó
   (Nhân Phẩm có 4 line chĩa chéo chạy cùng lúc) */
function treeRevealState(id,now){
 let best=null;
 treeRevealAnims.forEach((a,key)=>{
  if(a.to!==id)return;
  const t=now-a.start;
  let st;
  if(t<0)st={phase:"wait",p:0};
  else if(t<a.dur)st={phase:"draw",p:t/a.dur};
  else if(t<a.dur+TREE_LINE_SETTLE_MS)
   st={phase:"settle",p:(t-a.dur)/TREE_LINE_SETTLE_MS};
  else{treeRevealAnims.delete(key);return}
  if(!best||st.p>best.p||
   (best.phase==="wait"&&st.phase!=="wait"))best=st;
 });
 return best;
}
function treeLinkRevealState(link,now){
 const key=link.a+">"+link.b,a=treeRevealAnims.get(key);
 if(!a)return null;
 const t=now-a.start;
 if(t<0)return{phase:"wait",p:0};
 if(t<a.dur)return{phase:"draw",p:t/a.dur};
 if(t<a.dur+TREE_LINE_SETTLE_MS)
  return{phase:"settle",p:(t-a.dur)/TREE_LINE_SETTLE_MS};
 treeRevealAnims.delete(key);
 return null;
}
function treeRevealActive(){
 return treeRevealAnims.size>0||!!treeCamAnim;
}
/* vùng cây được phép chiếm trên màn hình (0.2.1): trừ
   băng rôn + hàng tài nguyên ở trên, nút Về Menu/Đốt Thời
   Gian ở dưới và cột nút phóng ở phải dưới, để nút cây
   không bao giờ bị giao diện che hay cắt ở mép */
function treeSafeRect(r){
 const wrap=$("treeWrap");
 const rel=el=>{
  if(!el)return null;
  const b=el.getBoundingClientRect(),w=wrap.getBoundingClientRect();
  return{left:b.left-w.left,right:b.right-w.left,
   top:b.top-w.top,bottom:b.bottom-w.top};
 };
 const banner=rel($("upTitle"));
 const cur=rel(document.querySelector(".up-currencies"));
 const foot=rel(document.querySelector("#upgrades .upfoot"));
 const zoomBox=rel(document.querySelector("#upgrades .treezoom"));
 let top=12;
 if(banner)top=Math.max(top,banner.bottom+8);
 if(cur&&cur.top<r.height*0.45)top=Math.max(top,cur.bottom+8);
 let bottom=r.height-12;
 if(foot)bottom=Math.min(bottom,foot.top-10);
 let right=r.width-12;
 if(zoomBox&&r.width>600&&r.width<=1100)right=Math.min(right,zoomBox.left-8);
 if(bottom-top<180){top=Math.min(top,r.height*0.3);bottom=r.height-76}
 return{left:12,right:Math.max(120,right),top,bottom};
}
function treeFrameFor(nodes){
 const wrap=$("treeWrap");if(!wrap)return null;
 const r=wrap.getBoundingClientRect();
 if(r.width<10||r.height<10||!nodes.length)return null;
 let minX=1e9,maxX=-1e9,minY=1e9,maxY=-1e9;
 nodes.forEach(n=>{
  minX=Math.min(minX,n.x);maxX=Math.max(maxX,n.x);
  minY=Math.min(minY,n.y);maxY=Math.max(maxY,n.y);
 });
 const safe=treeSafeRect(r);
 const pad=76; /* chừa nửa nút + nhãn cấp + hào quang */
 const zoom=clamp(Math.min(
  (safe.right-safe.left)/Math.max(1,maxX-minX+pad*2),
  (safe.bottom-safe.top)/Math.max(1,maxY-minY+pad*2)),0.07,0.85);
 const midX=(minX+maxX)/2,midY=(minY+maxY)/2;
 return{x:(safe.left+safe.right)/2-r.width/2-midX*zoom,
  y:(safe.top+safe.bottom)/2-r.height/2-midY*zoom,zoom};
}
function treeVisibleNodes(){
 return SKILL_NODES.filter(n=>treeNodeVisible(n));
}
function treeCamTo(target,durMs){
 if(!target)return;
 if(treeReducedMotion()||durMs<=0){
  treeView={x:target.x,y:target.y,zoom:target.zoom};
  treeCamAnim=null;return;
 }
 treeCamAnim={from:{x:treeView.x,y:treeView.y,zoom:treeView.zoom},
  to:target,start:performance.now(),dur:durMs};
}
function treeCamStep(now){
 if(!treeCamAnim)return;
 const p=clamp((now-treeCamAnim.start)/treeCamAnim.dur,0,1);
 const e=p<0.5?2*p*p:1-Math.pow(-2*p+2,2)/2;
 const f=treeCamAnim.from,t=treeCamAnim.to;
 treeView={x:f.x+(t.x-f.x)*e,y:f.y+(t.y-f.y)*e,
  zoom:f.zoom+(t.zoom-f.zoom)*e};
 if(p>=1)treeCamAnim=null;
}
/* mở nút: xếp line vẽ tới từng nút con vừa lộ; nút cháu xuyên
   qua nút tạm khóa chờ line trước chạy xong mới vẽ tiếp */
function startTreeReveal(source,newNodes){
 const direct=newNodes.filter(
  n=>skillParents(n.id).includes(source.id));
 const frameNodes=[source,...(direct.length?direct:newNodes)];
 if(treeReducedMotion()){
  treeRevealAnims=new Map();
  treeCamTo(treeFrameFor(frameNodes),0);
  return;
 }
 const now=performance.now();
 const fresh=new Set(newNodes.map(n=>n.id));
 const startOf=new Map();
 const depthOf=n=>{
  let d=0,cur=n,guard=0;
  while(cur&&fresh.has(cur.id)&&guard++<20){
   const pid=skillParents(cur.id).find(p=>fresh.has(p));
   if(!pid)break;
   d++;cur=treeNodeById(pid);
  }
  return d;
 };
 newNodes.slice().sort((a,b)=>depthOf(a)-depthOf(b)).forEach(n=>{
  SKILL_LINKS.filter(l=>l.b===n.id).forEach(link=>{
   const parent=treeNodeById(link.a);
   if(!parent)return;
   /* chỉ vẽ line từ nút cha đã mở / đang lộ trong đợt này;
      Nhân Phẩm vẽ cả 4 line từ 4 nút góc */
   if(!(skillLv(link.a)>=1||fresh.has(link.a)||
     link.a===source.id))return;
   const len=treePolyLength(treeLinkPoints(link));
   const dur=Math.max(280,len/TREE_LINE_SPEED*1000);
   let start=now;
   if(fresh.has(link.a)&&startOf.has(link.a)){
    const pa=[...treeRevealAnims.values()]
     .find(a=>a.to===link.a);
    start=startOf.get(link.a)+(pa?pa.dur:dur);
   }
   if(!startOf.has(n.id)||start<startOf.get(n.id))
    startOf.set(n.id,start);
   treeRevealAnims.set(link.a+">"+link.b,
    {from:link.a,to:link.b,start,dur});
  });
 });
 const longest=Math.max(0,...[...treeRevealAnims.values()]
  .map(a=>a.start+a.dur-now));
 treeCamTo(treeFrameFor(frameNodes),
  Math.min(1600,Math.max(700,longest)));
}
function isImportantNode(n){return !!(n&&n.important)}
function setTreeHover(id){
 if(treeHover!==id){treeHover=id;treeHoverAt=performance.now()}
}
/* Icon nút Chơi Thua Vào Đây NHÚNG THẲNG VÀO MÃ (0.1.19): bản xuất
   một file (GitHub Pages) không kèm thư mục assets/ nên icon tải
   từ file ngoài trống trơn. Nay mỗi nút vẽ icon vector nhúng sẵn
   (đường path lấy từ chính file SVG trong assets/icons), không
   cần mạng/file ngoài. Nút tháp/lâu đài vẫn phủ model webp đã
   duyệt lên trên khi file ảnh có mặt (bản Muse), thiếu file thì
   icon vector nhúng vẫn hiện rõ. */
/* Icon nút Chơi Thua Vào Đây: bộ icon tự vẽ cho Tháp Tháp Tháp
   (0.1.27), nhúng thẳng SVG vào mã để bản xuất một file không
   có thư mục assets/ vẫn hiện đủ. Nút lâu đài vẫn phủ model
   webp đã duyệt lên trên khi file ảnh có mặt. */
const TREE_ICON_EMBED={
 "icons/minion-archer.svg":"<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 64 64\"><g stroke=\"#33241a\" stroke-width=\"3\" stroke-linejoin=\"round\" stroke-linecap=\"round\"><path d=\"M14 58 C16 46 24 42 32 42 C40 42 48 46 50 58Z\" fill=\"#5b7fa6\" /><circle cx=\"32\" cy=\"30\" r=\"13\" fill=\"#f2c79b\" /><circle cx=\"27.5\" cy=\"31\" r=\"1.7\" fill=\"#33241a\" stroke=\"none\"/><circle cx=\"36.5\" cy=\"31\" r=\"1.7\" fill=\"#33241a\" stroke=\"none\"/><path d=\"M28 37 Q32 39.5 36 37\" fill=\"none\" stroke=\"#33241a\" stroke-width=\"2.4\"/><path d=\"M17 40 C14 22 22 12 32 12 C42 12 50 22 47 40 C44 31 40 24 32 24 C24 24 20 31 17 40Z\" fill=\"#4f9e3d\" /><path d=\"M41.75 21 Q61.25 36 41.75 51\" fill=\"none\" stroke=\"#9c6a3c\" stroke-width=\"4.6\"/><path d=\"M41.75 21L41.75 51\" fill=\"none\" stroke=\"#f3e5cf\" stroke-width=\"2\"/><path d=\"M37.25 36L62.0 36\" fill=\"none\" stroke=\"#6f4525\" stroke-width=\"3.4\"/><polygon points=\"62.0,36 56.75,33.3 56.75,38.7\" fill=\"#dfe7ef\" /><polygon points=\"37.25,36 42.5,32.7 40.7,36 42.5,39.3\" fill=\"#e05252\" /></g></svg>",
 "icons/minion-assassin.svg":"<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 64 64\"><g stroke=\"#33241a\" stroke-width=\"3\" stroke-linejoin=\"round\" stroke-linecap=\"round\"><path d=\"M14 58 C16 46 24 42 32 42 C40 42 48 46 50 58Z\" fill=\"#33304a\" /><path d=\"M17 40 C14 22 22 12 32 12 C42 12 50 22 47 40 C44 31 40 24 32 24 C24 24 20 31 17 40Z\" fill=\"#33304a\" /><circle cx=\"32\" cy=\"32\" r=\"11\" fill=\"#4a4668\" /><path d=\"M21 33 A11 11 0 0 0 43 33 L43 38 C38 41 26 41 21 38Z\" fill=\"#26233c\" /><circle cx=\"27.5\" cy=\"30\" r=\"1.8\" fill=\"#ffd23c\" stroke=\"none\"/><circle cx=\"36.5\" cy=\"30\" r=\"1.8\" fill=\"#ffd23c\" stroke=\"none\"/><g transform=\"rotate(-35 51 40)\"><polygon points=\"51,27 53.08,32.85 53.08,44.55 48.92,44.55 48.92,32.85\" fill=\"#cfd8e3\" /><rect x=\"45.54\" y=\"44.55\" width=\"10.92\" height=\"2.08\" rx=\"2\" fill=\"#f5b921\" /><rect x=\"49.57\" y=\"46.63\" width=\"2.86\" height=\"4.42\" rx=\"2\" fill=\"#26233c\" /><circle cx=\"51\" cy=\"51.96\" r=\"1.8200000000000003\" fill=\"#f5b921\" /></g></g></svg>",
 "icons/minion-dragon.svg":"<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 64 64\"><g stroke=\"#33241a\" stroke-width=\"3\" stroke-linejoin=\"round\" stroke-linecap=\"round\"><path d=\"M46 40 C56 34 58 22 54 12 C48 20 42 24 38 25Z\" fill=\"#c0392b\" /><path d=\"M18 40 C8 34 6 22 10 12 C16 20 22 24 26 25Z\" fill=\"#c0392b\" /><path d=\"M20 52 C18 34 24 20 32 20 C40 20 46 34 44 52 C40 57 24 57 20 52Z\" fill=\"#e05252\" /><polygon points=\"22,24 16,10 28,17\" fill=\"#f6ecd7\" /><polygon points=\"42,24 48,10 36,17\" fill=\"#f6ecd7\" /><circle cx=\"26.5\" cy=\"34\" r=\"2.4\" fill=\"#33241a\" stroke=\"none\"/><circle cx=\"37.5\" cy=\"34\" r=\"2.4\" fill=\"#33241a\" stroke=\"none\"/><path d=\"M25 46 Q32 50 39 46 L36 52 L32 48 L28 52Z\" fill=\"#ffffff\" /><path d=\"M32 5 C37.25 10.25 37.6 14.45 35.15 17.6 C33.4 19.35 30.6 19.35 28.85 17.6 C26.05 14.1 28.15 9.55 30.25 8.149999999999999 C30.95 10.6 32.35 11.65 33.05 9.9 C33.75 8.149999999999999 32.7 6.3999999999999995 32 5Z\" fill=\"#f4762b\" /><path d=\"M32 12.35 C34.8 14.8 34.45 17.95 32 18.65 C29.55 17.95 29.2 14.8 32 12.35Z\" fill=\"#ffc93c\" stroke=\"none\"/></g></svg>",
 "icons/minion-golem.svg":"<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 64 64\"><g stroke=\"#33241a\" stroke-width=\"3\" stroke-linejoin=\"round\" stroke-linecap=\"round\"><polygon points=\"8,47.2 15.200000000000003,23.2 29.6,13.600000000000001 47.6,22.0 56,41.2 45.2,53.2 21.2,53.2\" fill=\"#8d9dab\" /><polygon points=\"15.200000000000003,23.2 29.6,13.600000000000001 34.4,34 23.6,41.2\" fill=\"#ffffff\" opacity=\".3\" stroke=\"none\"/><circle cx=\"25\" cy=\"32\" r=\"2.6\" fill=\"#ffd23c\" stroke=\"none\"/><circle cx=\"39\" cy=\"32\" r=\"2.6\" fill=\"#ffd23c\" stroke=\"none\"/><path d=\"M24 44 L29 41 L34 44 L40 41\" fill=\"none\" stroke=\"#33241a\" stroke-width=\"3\"/><circle cx=\"18\" cy=\"20\" r=\"6\" fill=\"#58b368\" /><circle cx=\"46\" cy=\"24\" r=\"5\" fill=\"#58b368\" /><path d=\"M14 14 L22 24 L18 30\" fill=\"none\" stroke=\"#33241a\" stroke-width=\"2.4\"/></g></svg>",
 "icons/minion-knight.svg":"<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 64 64\"><g stroke=\"#33241a\" stroke-width=\"3\" stroke-linejoin=\"round\" stroke-linecap=\"round\"><path d=\"M14 58 C16 46 24 42 32 42 C40 42 48 46 50 58Z\" fill=\"#5b7fa6\" /><circle cx=\"32\" cy=\"30\" r=\"13\" fill=\"#f2c79b\" /><circle cx=\"27.5\" cy=\"31\" r=\"1.7\" fill=\"#33241a\" stroke=\"none\"/><circle cx=\"36.5\" cy=\"31\" r=\"1.7\" fill=\"#33241a\" stroke=\"none\"/><path d=\"M28 37 Q32 39.5 36 37\" fill=\"none\" stroke=\"#33241a\" stroke-width=\"2.4\"/><path d=\"M18.5 30 A13.5 13.5 0 0 1 45.5 30 L45.5 33 L18.5 33Z\" fill=\"#aebccb\" /><rect x=\"30.2\" y=\"24\" width=\"3.6\" height=\"12\" rx=\"1.6\" fill=\"#aebccb\" /><path d=\"M32 17 C38 8 47 8 50 12 C44 13 39 17 36 21Z\" fill=\"#e05252\" /><path d=\"M49 31 L59.4 34.64 L59.4 45.3 C59.4 51.8 54.2 55.44 49 57 C43.8 55.44 38.6 51.8 38.6 45.3 L38.6 34.64Z\" fill=\"#b03a3a\" /><path d=\"M49 33.86 L56.54 36.85 L56.54 45.04 C56.54 49.85 52.9 52.58 49 54.14 C45.1 52.58 41.46 49.85 41.46 45.04 L41.46 36.85Z\" fill=\"#ffffff\" opacity=\".28\" stroke=\"none\"/><polygon points=\"47.42752,38.982 50.57248,38.982 50.57248,41.77752 53.368,41.77752 53.368,44.92248 50.57248,44.92248 50.57248,47.718 47.42752,47.718 47.42752,44.92248 44.632,44.92248 44.632,41.77752 47.42752,41.77752\" fill=\"#ffffff\" /></g></svg>",
 "icons/minion-pyromancer.svg":"<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 64 64\"><g stroke=\"#33241a\" stroke-width=\"3\" stroke-linejoin=\"round\" stroke-linecap=\"round\"><path d=\"M14 58 C16 46 24 42 32 42 C40 42 48 46 50 58Z\" fill=\"#5b7fa6\" /><circle cx=\"32\" cy=\"30\" r=\"13\" fill=\"#f2c79b\" /><circle cx=\"27.5\" cy=\"31\" r=\"1.7\" fill=\"#33241a\" stroke=\"none\"/><circle cx=\"36.5\" cy=\"31\" r=\"1.7\" fill=\"#33241a\" stroke=\"none\"/><path d=\"M28 37 Q32 39.5 36 37\" fill=\"none\" stroke=\"#33241a\" stroke-width=\"2.4\"/><path d=\"M32 3 L44 27 L20 27Z\" fill=\"#c0392b\" /><rect x=\"15\" y=\"25\" width=\"34\" height=\"6\" rx=\"3\" fill=\"#c0392b\" /><rect x=\"24.5\" y=\"21.5\" width=\"15\" height=\"4.5\" rx=\"2\" fill=\"#f5b921\" /><polygon points=\"32.0,10.0 33.1,12.5 35.8,12.8 33.7,14.6 34.4,17.2 32.0,15.8 29.6,17.2 30.3,14.6 28.2,12.8 30.9,12.5\" fill=\"#f5b921\" /><path d=\"M51 30 C58.5 37.5 59.0 43.5 55.5 48.0 C53.0 50.5 49.0 50.5 46.5 48.0 C42.5 43.0 45.5 36.5 48.5 34.5 C49.5 38.0 51.5 39.5 52.5 37.0 C53.5 34.5 52.0 32.0 51 30Z\" fill=\"#f4762b\" /><path d=\"M51 40.5 C55.0 44.0 54.5 48.5 51 49.5 C47.5 48.5 47.0 44.0 51 40.5Z\" fill=\"#ffc93c\" stroke=\"none\"/></g></svg>",
 "icons/minion-shieldbearer.svg":"<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 64 64\"><g stroke=\"#33241a\" stroke-width=\"3\" stroke-linejoin=\"round\" stroke-linecap=\"round\"><path d=\"M32 9 L51.2 15.719999999999999 L51.2 35.4 C51.2 47.4 41.6 54.120000000000005 32 57 C22.4 54.120000000000005 12.799999999999997 47.4 12.799999999999997 35.4 L12.799999999999997 15.719999999999999Z\" fill=\"#4a7fb5\" /><path d=\"M32 14.280000000000001 L45.92 19.799999999999997 L45.92 34.92 C45.92 43.8 39.2 48.84 32 51.72 C24.8 48.84 18.080000000000002 43.8 18.080000000000002 34.92 L18.080000000000002 19.799999999999997Z\" fill=\"#ffffff\" opacity=\".28\" stroke=\"none\"/><polygon points=\"32.0,21.7 34.7,28.1 41.6,28.7 36.3,33.2 37.9,40.0 32.0,36.3 26.1,40.0 27.7,33.2 22.4,28.7 29.3,28.1\" fill=\"#ffd23c\" /><path d=\"M18.5 30 A13.5 13.5 0 0 1 45.5 30 L45.5 33 L18.5 33Z\" fill=\"#93a3b5\" /><rect x=\"30.2\" y=\"24\" width=\"3.6\" height=\"12\" rx=\"1.6\" fill=\"#93a3b5\" /></g></svg>",
 "icons/minion-swordsman.svg":"<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 64 64\"><g stroke=\"#33241a\" stroke-width=\"3\" stroke-linejoin=\"round\" stroke-linecap=\"round\"><path d=\"M14 58 C16 46 24 42 32 42 C40 42 48 46 50 58Z\" fill=\"#5b7fa6\" /><circle cx=\"32\" cy=\"30\" r=\"13\" fill=\"#f2c79b\" /><circle cx=\"27.5\" cy=\"31\" r=\"1.7\" fill=\"#33241a\" stroke=\"none\"/><circle cx=\"36.5\" cy=\"31\" r=\"1.7\" fill=\"#33241a\" stroke=\"none\"/><path d=\"M28 37 Q32 39.5 36 37\" fill=\"none\" stroke=\"#33241a\" stroke-width=\"2.4\"/><path d=\"M18.5 30 A13.5 13.5 0 0 1 45.5 30 L45.5 33 L18.5 33Z\" fill=\"#93a3b5\" /><rect x=\"30.2\" y=\"24\" width=\"3.6\" height=\"12\" rx=\"1.6\" fill=\"#93a3b5\" /><g transform=\"rotate(-30 50 38)\"><polygon points=\"50,23 52.4,29.75 52.4,43.25 47.6,43.25 47.6,29.75\" fill=\"#dfe7ef\" /><rect x=\"43.7\" y=\"43.25\" width=\"12.6\" height=\"2.4\" rx=\"2\" fill=\"#f5b921\" /><rect x=\"48.35\" y=\"45.65\" width=\"3.3\" height=\"5.1000000000000005\" rx=\"2\" fill=\"#6f4525\" /><circle cx=\"50\" cy=\"51.8\" r=\"2.1\" fill=\"#f5b921\" /></g></g></svg>",
 "icons/p_castlebow.svg":"<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 64 64\"><g stroke=\"#33241a\" stroke-width=\"3\" stroke-linejoin=\"round\" stroke-linecap=\"round\"><rect x=\"5.370000000000001\" y=\"38.75\" width=\"13.02\" height=\"16.15\" rx=\"3\" fill=\"#c9d2dc\" /><rect x=\"5.370000000000001\" y=\"30.75\" width=\"2.604\" height=\"12\" rx=\"2\" fill=\"#c9d2dc\" /><rect x=\"10.578000000000001\" y=\"30.75\" width=\"2.604\" height=\"12\" rx=\"2\" fill=\"#c9d2dc\" /><rect x=\"15.786000000000001\" y=\"30.75\" width=\"2.604\" height=\"12\" rx=\"2\" fill=\"#c9d2dc\" /><rect x=\"5.370000000000001\" y=\"38.75\" width=\"13.02\" height=\"7\" rx=\"2\" fill=\"#93a3b5\" /><path d=\"M8.370000000000001 40.893L15.39 40.893\" fill=\"none\" stroke=\"#93a3b5\" stroke-width=\"2.2\"/><path d=\"M8.370000000000001 46.689L15.39 46.689\" fill=\"none\" stroke=\"#93a3b5\" stroke-width=\"2.2\"/><path d=\"M9.015600000000001 40.893L9.015600000000001 46.689\" fill=\"none\" stroke=\"#93a3b5\" stroke-width=\"2.2\"/><path d=\"M14.7444 46.689L14.7444 52.001999999999995\" fill=\"none\" stroke=\"#93a3b5\" stroke-width=\"2.2\"/><rect x=\"7.380000000000001\" y=\"35.58\" width=\"9\" height=\"13\" rx=\"4\" fill=\"#3a4a63\" /><path d=\"M4.880000000000001 54.9 L4.880000000000001 39.9 A7 7 0 0 1 18.880000000000003 39.9 L18.880000000000003 54.9Z\" fill=\"#6f4525\" /><circle cx=\"15.280000000000001\" cy=\"47.9\" r=\"1.6\" fill=\"#f5b921\" stroke=\"none\"/><rect x=\"35.61\" y=\"38.75\" width=\"13.02\" height=\"16.15\" rx=\"3\" fill=\"#c9d2dc\" /><rect x=\"35.61\" y=\"30.75\" width=\"2.604\" height=\"12\" rx=\"2\" fill=\"#c9d2dc\" /><rect x=\"40.818\" y=\"30.75\" width=\"2.604\" height=\"12\" rx=\"2\" fill=\"#c9d2dc\" /><rect x=\"46.025999999999996\" y=\"30.75\" width=\"2.604\" height=\"12\" rx=\"2\" fill=\"#c9d2dc\" /><rect x=\"35.61\" y=\"38.75\" width=\"13.02\" height=\"7\" rx=\"2\" fill=\"#93a3b5\" /><path d=\"M38.61 40.893L45.629999999999995 40.893\" fill=\"none\" stroke=\"#93a3b5\" stroke-width=\"2.2\"/><path d=\"M38.61 46.689L45.629999999999995 46.689\" fill=\"none\" stroke=\"#93a3b5\" stroke-width=\"2.2\"/><path d=\"M39.2556 40.893L39.2556 46.689\" fill=\"none\" stroke=\"#93a3b5\" stroke-width=\"2.2\"/><path d=\"M44.984399999999994 46.689L44.984399999999994 52.001999999999995\" fill=\"none\" stroke=\"#93a3b5\" stroke-width=\"2.2\"/><rect x=\"37.62\" y=\"35.58\" width=\"9\" height=\"13\" rx=\"4\" fill=\"#3a4a63\" /><path d=\"M35.12 54.9 L35.12 39.9 A7 7 0 0 1 49.12 39.9 L49.12 54.9Z\" fill=\"#6f4525\" /><circle cx=\"45.519999999999996\" cy=\"47.9\" r=\"1.6\" fill=\"#f5b921\" stroke=\"none\"/><rect x=\"17.025\" y=\"24.05\" width=\"19.95\" height=\"30.85\" rx=\"3\" fill=\"#c9d2dc\" /><rect x=\"17.025\" y=\"16.05\" width=\"3.9899999999999998\" height=\"12\" rx=\"2\" fill=\"#c9d2dc\" /><rect x=\"25.005\" y=\"16.05\" width=\"3.9899999999999998\" height=\"12\" rx=\"2\" fill=\"#c9d2dc\" /><rect x=\"32.985\" y=\"16.05\" width=\"3.9899999999999998\" height=\"12\" rx=\"2\" fill=\"#c9d2dc\" /><rect x=\"17.025\" y=\"24.05\" width=\"19.95\" height=\"7\" rx=\"2\" fill=\"#93a3b5\" /><path d=\"M20.025 32.367000000000004L33.974999999999994 32.367000000000004\" fill=\"none\" stroke=\"#93a3b5\" stroke-width=\"2.2\"/><path d=\"M20.025 41.691L33.974999999999994 41.691\" fill=\"none\" stroke=\"#93a3b5\" stroke-width=\"2.2\"/><path d=\"M22.611 32.367000000000004L22.611 41.691\" fill=\"none\" stroke=\"#93a3b5\" stroke-width=\"2.2\"/><path d=\"M31.389 41.691L31.389 50.238\" fill=\"none\" stroke=\"#93a3b5\" stroke-width=\"2.2\"/><rect x=\"22.5\" y=\"23.82\" width=\"9\" height=\"13\" rx=\"4\" fill=\"#3a4a63\" /><path d=\"M20 54.900000000000006 L20 39.900000000000006 A7 7 0 0 1 34 39.900000000000006 L34 54.900000000000006Z\" fill=\"#6f4525\" /><circle cx=\"30.4\" cy=\"47.900000000000006\" r=\"1.6\" fill=\"#f5b921\" stroke=\"none\"/><path d=\"M27 14.05L27 3.0500000000000007\" fill=\"none\" stroke=\"#6f4525\" stroke-width=\"3\"/><path d=\"M27 3.0500000000000007 L40 6.550000000000001 L27 10.05Z\" fill=\"#e05252\" /><path d=\"M39.65 17 Q61.75 34 39.65 51\" fill=\"none\" stroke=\"#9c6a3c\" stroke-width=\"4.6\"/><path d=\"M39.65 17L39.65 51\" fill=\"none\" stroke=\"#f3e5cf\" stroke-width=\"2\"/><path d=\"M34.55 34L62.6 34\" fill=\"none\" stroke=\"#6f4525\" stroke-width=\"3.4\"/><polygon points=\"62.6,34 56.65,30.94 56.65,37.06\" fill=\"#dfe7ef\" /><polygon points=\"34.55,34 40.5,30.259999999999998 38.46,34 40.5,37.74\" fill=\"#e05252\" /></g></svg>",
 "icons/p_cdr.svg":"<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 64 64\"><g stroke=\"#33241a\" stroke-width=\"3\" stroke-linejoin=\"round\" stroke-linecap=\"round\"><rect x=\"14.600000000000001\" y=\"12\" width=\"28.799999999999997\" height=\"4.8\" rx=\"3\" fill=\"#9c6a3c\" /><rect x=\"14.600000000000001\" y=\"47.2\" width=\"28.799999999999997\" height=\"4.8\" rx=\"3\" fill=\"#9c6a3c\" /><path d=\"M18.0 16.8 L40.0 16.8 L31.8 32 L40.0 47.2 L18.0 47.2 L26.2 32Z\" fill=\"#eaf4ff\" /><polygon points=\"21.4,19.6 36.6,19.6 29,30.4\" fill=\"#f5b921\" stroke=\"none\"/><polygon points=\"21.0,44.4 37.0,44.4 29,35.6\" fill=\"#f5b921\" stroke=\"none\"/><path d=\"M52.5 13.5 A8.8 8.8 0 1 0 53.8 20.5\" fill=\"none\" stroke=\"#2ec4b6\" stroke-width=\"5\"/><polygon points=\"54.5,8.5 54.5,16.0 47.5,13.0\" fill=\"#2ec4b6\" /></g></svg>",
 "icons/p_chain.svg":"<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 64 64\"><g stroke=\"#33241a\" stroke-width=\"3\" stroke-linejoin=\"round\" stroke-linecap=\"round\"><polygon points=\"28.0,10 15.2,28.4 23.2,28.4 19.2,42 33.6,22.8 24.8,22.8\" fill=\"#ffd23c\" /><polygon points=\"45.5,26 34.3,42.1 41.3,42.1 37.8,54 50.4,37.2 42.7,37.2\" fill=\"#ffb02e\" /><path d=\"M30 34 Q38 30 40 34\" fill=\"none\" stroke=\"#7fd4f2\" stroke-width=\"3.4\"/></g></svg>",
 "icons/p_fortify.svg":"<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 64 64\"><g stroke=\"#33241a\" stroke-width=\"3\" stroke-linejoin=\"round\" stroke-linecap=\"round\"><rect x=\"9.200000000000003\" y=\"18.0\" width=\"14.879999999999999\" height=\"12.48\" rx=\"3\" fill=\"#c97b5a\" /><rect x=\"24.32\" y=\"18.0\" width=\"14.879999999999999\" height=\"12.48\" rx=\"3\" fill=\"#c97b5a\" /><rect x=\"39.68\" y=\"18.0\" width=\"14.879999999999999\" height=\"12.48\" rx=\"3\" fill=\"#c97b5a\" /><rect x=\"16.64\" y=\"31.68\" width=\"14.879999999999999\" height=\"12.48\" rx=\"3\" fill=\"#c97b5a\" /><rect x=\"32\" y=\"31.68\" width=\"14.879999999999999\" height=\"12.48\" rx=\"3\" fill=\"#c97b5a\" /><rect x=\"47.36\" y=\"31.68\" width=\"14.879999999999999\" height=\"12.48\" rx=\"3\" fill=\"#c97b5a\" /><rect x=\"9.200000000000003\" y=\"45.36\" width=\"14.879999999999999\" height=\"12.48\" rx=\"3\" fill=\"#c97b5a\" /><rect x=\"24.32\" y=\"45.36\" width=\"14.879999999999999\" height=\"12.48\" rx=\"3\" fill=\"#c97b5a\" /><rect x=\"39.68\" y=\"45.36\" width=\"14.879999999999999\" height=\"12.48\" rx=\"3\" fill=\"#c97b5a\" /><path d=\"M47 8 L56.6 11.36 L56.6 21.2 C56.6 27.2 51.8 30.560000000000002 47 32 C42.2 30.560000000000002 37.4 27.2 37.4 21.2 L37.4 11.36Z\" fill=\"#3d8bfd\" /><path d=\"M47 10.64 L53.96 13.399999999999999 L53.96 20.96 C53.96 25.4 50.6 27.92 47 29.36 C43.4 27.92 40.04 25.4 40.04 20.96 L40.04 13.399999999999999Z\" fill=\"#ffffff\" opacity=\".28\" stroke=\"none\"/><polygon points=\"47.0,14.4 48.3,17.6 51.8,17.8 49.2,20.1 50.0,23.5 47.0,21.7 44.0,23.5 44.8,20.1 42.2,17.8 45.7,17.6\" fill=\"#ffd23c\" /></g></svg>",
 "icons/p_gold.svg":"<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 64 64\"><g stroke=\"#33241a\" stroke-width=\"3\" stroke-linejoin=\"round\" stroke-linecap=\"round\"><circle cx=\"24\" cy=\"42\" r=\"15\" fill=\"#f5b921\" /><circle cx=\"24\" cy=\"42\" r=\"10.200000000000001\" fill=\"#ffd94d\" /><polygon points=\"24.0,35.7 25.7,39.7 30.0,40.1 26.7,42.9 27.7,47.1 24.0,44.8 20.3,47.1 21.3,42.9 18.0,40.1 22.3,39.7\" fill=\"#d98e04\" /><circle cx=\"41\" cy=\"42\" r=\"15\" fill=\"#f5b921\" /><circle cx=\"41\" cy=\"42\" r=\"10.200000000000001\" fill=\"#ffd94d\" /><polygon points=\"41.0,35.7 42.7,39.7 47.0,40.1 43.7,42.9 44.7,47.1 41.0,44.8 37.3,47.1 38.3,42.9 35.0,40.1 39.3,39.7\" fill=\"#d98e04\" /><circle cx=\"32\" cy=\"25\" r=\"16\" fill=\"#f5b921\" /><circle cx=\"32\" cy=\"25\" r=\"10.88\" fill=\"#ffd94d\" /><polygon points=\"32.0,18.3 33.8,22.6 38.4,22.9 34.9,25.9 35.9,30.4 32.0,28.0 28.1,30.4 29.1,25.9 25.6,22.9 30.2,22.6\" fill=\"#d98e04\" /></g></svg>",
 "icons/p_heal.svg":"<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 64 64\"><g stroke=\"#33241a\" stroke-width=\"3\" stroke-linejoin=\"round\" stroke-linecap=\"round\"><path d=\"M32 52.7 C8.899999999999999 36.2 14.399999999999999 17.5 23.64 17.5 C29.36 17.5 32 23.0 32 25.64 C32 23.0 34.64 17.5 40.36 17.5 C49.6 17.5 55.1 36.2 32 52.7Z\" fill=\"#ef5d7a\" /><polygon points=\"28.4,21 35.6,21 35.6,27.4 42,27.4 42,34.6 35.6,34.6 35.6,41 28.4,41 28.4,34.6 22,34.6 22,27.4 28.4,27.4\" fill=\"#ffffff\" /></g></svg>",
 "icons/p_magnet.svg":"<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 64 64\"><g stroke=\"#33241a\" stroke-width=\"3\" stroke-linejoin=\"round\" stroke-linecap=\"round\"><path d=\"M17.3 51.849999999999994 L17.3 29.8 A14.7 14.7 0 0 1 46.7 29.8 L46.7 51.849999999999994 L36.62 51.849999999999994 L36.62 30.22 A4.62 4.62 0 0 0 27.38 30.22 L27.38 51.849999999999994Z\" fill=\"#e05252\" /><rect x=\"17.3\" y=\"43.45\" width=\"10.08\" height=\"8.4\" rx=\"2\" fill=\"#f6f1e3\" /><rect x=\"36.62\" y=\"43.45\" width=\"10.08\" height=\"8.4\" rx=\"2\" fill=\"#f6f1e3\" /><circle cx=\"12\" cy=\"14\" r=\"7\" fill=\"#f5b921\" /><circle cx=\"12\" cy=\"14\" r=\"4.760000000000001\" fill=\"#ffd94d\" /><polygon points=\"12.0,11.1 12.8,12.9 14.8,13.1 13.3,14.4 13.7,16.4 12.0,15.3 10.3,16.4 10.7,14.4 9.2,13.1 11.2,12.9\" fill=\"#d98e04\" /><circle cx=\"52\" cy=\"14\" r=\"7\" fill=\"#f5b921\" /><circle cx=\"52\" cy=\"14\" r=\"4.760000000000001\" fill=\"#ffd94d\" /><polygon points=\"52.0,11.1 52.8,12.9 54.8,13.1 53.3,14.4 53.7,16.4 52.0,15.3 50.3,16.4 50.7,14.4 49.2,13.1 51.2,12.9\" fill=\"#d98e04\" /></g></svg>",
 "icons/p_nova.svg":"<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 64 64\"><g stroke=\"#33241a\" stroke-width=\"3\" stroke-linejoin=\"round\" stroke-linecap=\"round\"><polygon points=\"32.0,7.0 38.6,22.9 55.8,24.3 42.7,35.5 46.7,52.2 32.0,43.2 17.3,52.2 21.3,35.5 8.2,24.3 25.4,22.9\" fill=\"#ffb02e\" /><polygon points=\"32.0,18.0 35.7,26.9 45.3,27.7 38.0,33.9 40.2,43.3 32.0,38.3 23.8,43.3 26.0,33.9 18.7,27.7 28.3,26.9\" fill=\"#ffe27a\" /><circle cx=\"32\" cy=\"32\" r=\"5\" fill=\"#ffffff\" stroke=\"none\"/></g></svg>",
 "icons/p_repair.svg":"<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 64 64\"><g stroke=\"#33241a\" stroke-width=\"3\" stroke-linejoin=\"round\" stroke-linecap=\"round\"><g transform=\"rotate(35 28 30)\"><rect x=\"25.4\" y=\"28.0\" width=\"5.2\" height=\"21.0\" rx=\"3\" fill=\"#9c6a3c\" /><rect x=\"13.600000000000001\" y=\"14.399999999999999\" width=\"28.799999999999997\" height=\"12.4\" rx=\"4\" fill=\"#93a3b5\" /><rect x=\"13.600000000000001\" y=\"14.399999999999999\" width=\"6.800000000000001\" height=\"12.4\" rx=\"4\" fill=\"#e6edf4\" /></g><path d=\"M12 52 L52 52 L44 58 L20 58Z\" fill=\"#4a5568\" /><rect x=\"24\" y=\"44\" width=\"16\" height=\"8\" rx=\"2\" fill=\"#4a5568\" /></g></svg>",
 "icons/p_shield.svg":"<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 64 64\"><g stroke=\"#33241a\" stroke-width=\"3\" stroke-linejoin=\"round\" stroke-linecap=\"round\"><path d=\"M32 9 L51.2 15.719999999999999 L51.2 35.4 C51.2 47.4 41.6 54.120000000000005 32 57 C22.4 54.120000000000005 12.799999999999997 47.4 12.799999999999997 35.4 L12.799999999999997 15.719999999999999Z\" fill=\"#4a7fb5\" /><path d=\"M32 14.280000000000001 L45.92 19.799999999999997 L45.92 34.92 C45.92 43.8 39.2 48.84 32 51.72 C24.8 48.84 18.080000000000002 43.8 18.080000000000002 34.92 L18.080000000000002 19.799999999999997Z\" fill=\"#ffffff\" opacity=\".28\" stroke=\"none\"/><polygon points=\"28.91552,23.232 35.08448,23.232 35.08448,28.71552 40.568,28.71552 40.568,34.88448 35.08448,34.88448 35.08448,40.368 28.91552,40.368 28.91552,34.88448 23.432000000000002,34.88448 23.432000000000002,28.71552 28.91552,28.71552\" fill=\"#ffffff\" /></g></svg>",
 "icons/p_skill.svg":"<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 64 64\"><g stroke=\"#33241a\" stroke-width=\"3\" stroke-linejoin=\"round\" stroke-linecap=\"round\"><path d=\"M30 20.25 C20.549999999999997 15.0 12.150000000000002 17.099999999999998 10.05 19.2 L10.05 52.8 C17.4 49.019999999999996 24.75 49.65 30 53.849999999999994 C35.25 49.65 42.6 49.019999999999996 49.95 52.8 L49.95 19.2 C47.849999999999994 17.099999999999998 39.45 15.0 30 20.25Z\" fill=\"#7a4a8c\" /><path d=\"M30 24.45 C21.6 19.62 15.719999999999999 20.880000000000003 14.04 22.98 L14.04 48.18 C20.549999999999997 45.45 26.22 46.08 30 49.65 C33.78 46.08 39.45 45.45 45.96 48.18 L45.96 22.98 C44.28 20.880000000000003 38.4 19.62 30 24.45Z\" fill=\"#f6ecd7\" /><path d=\"M30 24.45L30 49.65\" fill=\"none\" stroke=\"#d8c9a8\" stroke-width=\"2.6\"/><path d=\"M34.5 36.75L50.25 21.0\" fill=\"none\" stroke=\"#6f4525\" stroke-width=\"5\"/><polygon points=\"51.8,9.0 53.9,14.2 59.6,14.7 55.3,18.4 56.6,23.9 51.8,21.0 46.9,23.9 48.2,18.4 43.9,14.7 49.6,14.2\" fill=\"#f5b921\" /><circle cx=\"36.75\" cy=\"15.75\" r=\"2.6\" fill=\"#9b5de5\" stroke=\"none\"/><circle cx=\"57.0\" cy=\"29.25\" r=\"2.6\" fill=\"#9b5de5\" stroke=\"none\"/></g></svg>",
 "icons/p_speed.svg":"<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 64 64\"><g stroke=\"#33241a\" stroke-width=\"3\" stroke-linejoin=\"round\" stroke-linecap=\"round\"><path d=\"M28.75 16.150000000000002 L41.35 16.150000000000002 L41.35 40.3 L53.95 45.55 L53.95 51.849999999999994 L28.75 51.849999999999994Z\" fill=\"#8a5a33\" /><rect x=\"28.75\" y=\"16.150000000000002\" width=\"12.6\" height=\"6.3\" rx=\"3\" fill=\"#e05252\" /><path d=\"M27.7 22.45 Q14.05 18.67 11.95 13.629999999999999 Q21.4 21.4 27.7 24.97Z\" fill=\"#7fd4f2\" /><path d=\"M27.7 30.85 Q14.05 27.07 11.95 22.03 Q21.4 29.8 27.7 33.37Z\" fill=\"#7fd4f2\" /><path d=\"M27.7 39.25 Q14.05 35.47 11.95 30.43 Q21.4 38.2 27.7 41.769999999999996Z\" fill=\"#7fd4f2\" /></g></svg>",
 "icons/skill-arrows.svg":"<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 64 64\"><g stroke=\"#33241a\" stroke-width=\"3\" stroke-linejoin=\"round\" stroke-linecap=\"round\"><path d=\"M10.1 16 Q33.5 34 10.1 52\" fill=\"none\" stroke=\"#9c6a3c\" stroke-width=\"4.6\"/><path d=\"M10.1 16L10.1 52\" fill=\"none\" stroke=\"#f3e5cf\" stroke-width=\"2\"/><path d=\"M4.700000000000001 34L34.4 34\" fill=\"none\" stroke=\"#6f4525\" stroke-width=\"3.4\"/><polygon points=\"34.4,34 28.1,30.76 28.1,37.24\" fill=\"#dfe7ef\" /><polygon points=\"4.700000000000001,34 11.0,30.04 8.84,34 11.0,37.96\" fill=\"#e05252\" /><path d=\"M40 12L33 34\" fill=\"none\" stroke=\"#6f4525\" stroke-width=\"3.2\"/><polygon points=\"33,36 27,27 38,28\" fill=\"#dfe7ef\" /><path d=\"M52 12L45 34\" fill=\"none\" stroke=\"#6f4525\" stroke-width=\"3.2\"/><polygon points=\"45,36 39,27 50,28\" fill=\"#dfe7ef\" /></g></svg>",
 "icons/skill-blizzard.svg":"<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 64 64\"><g stroke=\"#33241a\" stroke-width=\"3\" stroke-linejoin=\"round\" stroke-linecap=\"round\"><path d=\"M13 28.55 a8.55 8.55 0 0 1 5.7 -16.15 a10.450000000000001 10.450000000000001 0 0 1 19.95 -2.85 a7.9799999999999995 7.9799999999999995 0 0 1 12.35 10.450000000000001 a7.22 7.22 0 0 1 -3.8000000000000003 8.55Z\" fill=\"#bfe6f7\" /><path d=\"M20 44L30.0 44.0\" fill=\"none\" stroke=\"#7fd4f2\" stroke-width=\"4\"/><path d=\"M25.5 44.0L22.589031116147883 41.55740708319115\" fill=\"none\" stroke=\"#7fd4f2\" stroke-width=\"3.2\"/><path d=\"M25.5 44.0L22.589031116147883 46.44259291680885\" fill=\"none\" stroke=\"#7fd4f2\" stroke-width=\"3.2\"/><path d=\"M20 44L25.0 52.66025403784438\" fill=\"none\" stroke=\"#7fd4f2\" stroke-width=\"4\"/><path d=\"M22.75 48.763139720814415L23.409863075134332 45.020870259368024\" fill=\"none\" stroke=\"#7fd4f2\" stroke-width=\"3.2\"/><path d=\"M22.75 48.763139720814415L19.179168041013547 47.46346317617687\" fill=\"none\" stroke=\"#7fd4f2\" stroke-width=\"3.2\"/><path d=\"M20 44L15.000000000000002 52.66025403784439\" fill=\"none\" stroke=\"#7fd4f2\" stroke-width=\"4\"/><path d=\"M17.25 48.763139720814415L20.820831958986453 47.46346317617687\" fill=\"none\" stroke=\"#7fd4f2\" stroke-width=\"3.2\"/><path d=\"M17.25 48.763139720814415L16.590136924865664 45.020870259368024\" fill=\"none\" stroke=\"#7fd4f2\" stroke-width=\"3.2\"/><path d=\"M20 44L10.0 44.0\" fill=\"none\" stroke=\"#7fd4f2\" stroke-width=\"4\"/><path d=\"M14.5 44.0L17.410968883852117 46.44259291680885\" fill=\"none\" stroke=\"#7fd4f2\" stroke-width=\"3.2\"/><path d=\"M14.5 44.0L17.410968883852117 41.55740708319115\" fill=\"none\" stroke=\"#7fd4f2\" stroke-width=\"3.2\"/><path d=\"M20 44L14.999999999999996 35.33974596215562\" fill=\"none\" stroke=\"#7fd4f2\" stroke-width=\"4\"/><path d=\"M17.249999999999996 39.23686027918559L16.590136924865664 42.97912974063198\" fill=\"none\" stroke=\"#7fd4f2\" stroke-width=\"3.2\"/><path d=\"M17.249999999999996 39.23686027918559L20.82083195898645 40.536536823823134\" fill=\"none\" stroke=\"#7fd4f2\" stroke-width=\"3.2\"/><path d=\"M20 44L25.0 35.33974596215562\" fill=\"none\" stroke=\"#7fd4f2\" stroke-width=\"4\"/><path d=\"M22.75 39.236860279185585L19.179168041013547 40.53653682382313\" fill=\"none\" stroke=\"#7fd4f2\" stroke-width=\"3.2\"/><path d=\"M22.75 39.236860279185585L23.409863075134336 42.979129740631976\" fill=\"none\" stroke=\"#7fd4f2\" stroke-width=\"3.2\"/><circle cx=\"20\" cy=\"44\" r=\"1.7999999999999998\" fill=\"#eaf7ff\" /><path d=\"M42 46L54.0 46.0\" fill=\"none\" stroke=\"#7fd4f2\" stroke-width=\"4\"/><path d=\"M48.6 46.0L45.10683733937746 43.068888499829384\" fill=\"none\" stroke=\"#7fd4f2\" stroke-width=\"3.2\"/><path d=\"M48.6 46.0L45.10683733937746 48.93111150017062\" fill=\"none\" stroke=\"#7fd4f2\" stroke-width=\"3.2\"/><path d=\"M42 46L48.0 56.392304845413264\" fill=\"none\" stroke=\"#7fd4f2\" stroke-width=\"4\"/><path d=\"M45.300000000000004 51.71576766497729L46.091835690161204 47.225044311241625\" fill=\"none\" stroke=\"#7fd4f2\" stroke-width=\"3.2\"/><path d=\"M45.300000000000004 51.71576766497729L41.01500164921626 50.15615581141224\" fill=\"none\" stroke=\"#7fd4f2\" stroke-width=\"3.2\"/><path d=\"M42 46L36.0 56.392304845413264\" fill=\"none\" stroke=\"#7fd4f2\" stroke-width=\"4\"/><path d=\"M38.7 51.71576766497729L42.98499835078375 50.15615581141224\" fill=\"none\" stroke=\"#7fd4f2\" stroke-width=\"3.2\"/><path d=\"M38.7 51.71576766497729L37.9081643098388 47.225044311241625\" fill=\"none\" stroke=\"#7fd4f2\" stroke-width=\"3.2\"/><path d=\"M42 46L30.0 46.0\" fill=\"none\" stroke=\"#7fd4f2\" stroke-width=\"4\"/><path d=\"M35.4 46.0L38.89316266062254 48.931111500170616\" fill=\"none\" stroke=\"#7fd4f2\" stroke-width=\"3.2\"/><path d=\"M35.4 46.0L38.89316266062254 43.06888849982938\" fill=\"none\" stroke=\"#7fd4f2\" stroke-width=\"3.2\"/><path d=\"M42 46L35.99999999999999 35.607695154586736\" fill=\"none\" stroke=\"#7fd4f2\" stroke-width=\"4\"/><path d=\"M38.699999999999996 40.28423233502271L37.908164309838796 44.774955688758375\" fill=\"none\" stroke=\"#7fd4f2\" stroke-width=\"3.2\"/><path d=\"M38.699999999999996 40.28423233502271L42.98499835078374 41.84384418858776\" fill=\"none\" stroke=\"#7fd4f2\" stroke-width=\"3.2\"/><path d=\"M42 46L48.0 35.607695154586736\" fill=\"none\" stroke=\"#7fd4f2\" stroke-width=\"4\"/><path d=\"M45.300000000000004 40.28423233502271L41.01500164921626 41.84384418858776\" fill=\"none\" stroke=\"#7fd4f2\" stroke-width=\"3.2\"/><path d=\"M45.300000000000004 40.28423233502271L46.091835690161204 44.774955688758375\" fill=\"none\" stroke=\"#7fd4f2\" stroke-width=\"3.2\"/><circle cx=\"42\" cy=\"46\" r=\"2.16\" fill=\"#eaf7ff\" /></g></svg>",
 "icons/skill-meteor.svg":"<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 64 64\"><g stroke=\"#33241a\" stroke-width=\"3\" stroke-linejoin=\"round\" stroke-linecap=\"round\"><path d=\"M22 7 C31.75 16.75 32.4 24.55 27.85 30.4 C24.6 33.65 19.4 33.65 16.15 30.4 C10.950000000000001 23.9 14.85 15.45 18.75 12.85 C20.05 17.4 22.65 19.35 23.95 16.1 C25.25 12.85 23.3 9.6 22 7Z\" fill=\"#f4762b\" /><path d=\"M22 20.65 C27.2 25.2 26.55 31.049999999999997 22 32.35 C17.45 31.049999999999997 16.8 25.2 22 20.65Z\" fill=\"#ffc93c\" stroke=\"none\"/><polygon points=\"22,51.9 27.4,33.9 38.2,26.700000000000003 51.7,33.0 58,47.4 49.9,56.4 31.9,56.4\" fill=\"#8a6a45\" /><polygon points=\"27.4,33.9 38.2,26.700000000000003 41.8,42 33.7,47.4\" fill=\"#ffffff\" opacity=\".3\" stroke=\"none\"/><path d=\"M28 30 L36 38\" stroke=\"#f4762b\" stroke-width=\"5\"/></g></svg>",
 "icons/skill-thunder.svg":"<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 64 64\"><g stroke=\"#33241a\" stroke-width=\"3\" stroke-linejoin=\"round\" stroke-linecap=\"round\"><polygon points=\"38.0,8 18.799999999999997,35.6 30.8,35.6 24.8,56 46.4,27.2 33.2,27.2\" fill=\"#ffd23c\" /><circle cx=\"32\" cy=\"32\" r=\"27\" fill=\"none\" stroke=\"#ffd23c\" stroke-width=\"3\" stroke-dasharray=\"5 6\"/></g></svg>",
 "icons/minion-cryomancer.svg":"<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 64 64\"><g stroke=\"#33241a\" stroke-width=\"3\" stroke-linejoin=\"round\" stroke-linecap=\"round\"><path d=\"M14 58 C16 46 24 42 32 42 C40 42 48 46 50 58Z\" fill=\"#5b7fa6\" /><circle cx=\"32\" cy=\"30\" r=\"13\" fill=\"#f2c79b\" /><circle cx=\"27.5\" cy=\"31\" r=\"1.7\" fill=\"#33241a\" stroke=\"none\"/><circle cx=\"36.5\" cy=\"31\" r=\"1.7\" fill=\"#33241a\" stroke=\"none\"/><path d=\"M28 37 Q32 39.5 36 37\" fill=\"none\" stroke=\"#33241a\" stroke-width=\"2.4\"/><path d=\"M32 3 L44 27 L20 27Z\" fill=\"#3d7ab8\" /><rect x=\"15\" y=\"25\" width=\"34\" height=\"6\" rx=\"3\" fill=\"#3d7ab8\" /><rect x=\"24.5\" y=\"21.5\" width=\"15\" height=\"4.5\" rx=\"2\" fill=\"#7fd4f2\" /><polygon points=\"32.0,10.0 33.1,12.5 35.8,12.8 33.7,14.6 34.4,17.2 32.0,15.8 29.6,17.2 30.3,14.6 28.2,12.8 30.9,12.5\" fill=\"#f5b921\" /><path d=\"M51 40L61.0 40.0\" fill=\"none\" stroke=\"#7fd4f2\" stroke-width=\"4\"/><path d=\"M56.5 40.0L53.589031116147886 37.55740708319115\" fill=\"none\" stroke=\"#7fd4f2\" stroke-width=\"3.2\"/><path d=\"M56.5 40.0L53.589031116147886 42.44259291680885\" fill=\"none\" stroke=\"#7fd4f2\" stroke-width=\"3.2\"/><path d=\"M51 40L56.0 48.66025403784438\" fill=\"none\" stroke=\"#7fd4f2\" stroke-width=\"4\"/><path d=\"M53.75 44.763139720814415L54.40986307513433 41.020870259368024\" fill=\"none\" stroke=\"#7fd4f2\" stroke-width=\"3.2\"/><path d=\"M53.75 44.763139720814415L50.17916804101355 43.46346317617687\" fill=\"none\" stroke=\"#7fd4f2\" stroke-width=\"3.2\"/><path d=\"M51 40L46.0 48.66025403784439\" fill=\"none\" stroke=\"#7fd4f2\" stroke-width=\"4\"/><path d=\"M48.25 44.763139720814415L51.82083195898645 43.46346317617687\" fill=\"none\" stroke=\"#7fd4f2\" stroke-width=\"3.2\"/><path d=\"M48.25 44.763139720814415L47.59013692486567 41.020870259368024\" fill=\"none\" stroke=\"#7fd4f2\" stroke-width=\"3.2\"/><path d=\"M51 40L41.0 40.0\" fill=\"none\" stroke=\"#7fd4f2\" stroke-width=\"4\"/><path d=\"M45.5 40.0L48.410968883852114 42.44259291680885\" fill=\"none\" stroke=\"#7fd4f2\" stroke-width=\"3.2\"/><path d=\"M45.5 40.0L48.410968883852114 37.55740708319115\" fill=\"none\" stroke=\"#7fd4f2\" stroke-width=\"3.2\"/><path d=\"M51 40L45.99999999999999 31.339745962155618\" fill=\"none\" stroke=\"#7fd4f2\" stroke-width=\"4\"/><path d=\"M48.25 35.23686027918559L47.59013692486567 38.97912974063198\" fill=\"none\" stroke=\"#7fd4f2\" stroke-width=\"3.2\"/><path d=\"M48.25 35.23686027918559L51.82083195898645 36.536536823823134\" fill=\"none\" stroke=\"#7fd4f2\" stroke-width=\"3.2\"/><path d=\"M51 40L56.0 31.339745962155614\" fill=\"none\" stroke=\"#7fd4f2\" stroke-width=\"4\"/><path d=\"M53.75 35.236860279185585L50.17916804101355 36.53653682382313\" fill=\"none\" stroke=\"#7fd4f2\" stroke-width=\"3.2\"/><path d=\"M53.75 35.236860279185585L54.40986307513433 38.979129740631976\" fill=\"none\" stroke=\"#7fd4f2\" stroke-width=\"3.2\"/><circle cx=\"51\" cy=\"40\" r=\"1.7999999999999998\" fill=\"#eaf7ff\" /></g></svg>",
 "icons/minion-priest.svg":"<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 64 64\"><g stroke=\"#33241a\" stroke-width=\"3\" stroke-linejoin=\"round\" stroke-linecap=\"round\"><path d=\"M14 58 C16 46 24 42 32 42 C40 42 48 46 50 58Z\" fill=\"#5b7fa6\" /><circle cx=\"32\" cy=\"30\" r=\"13\" fill=\"#f2c79b\" /><circle cx=\"27.5\" cy=\"31\" r=\"1.7\" fill=\"#33241a\" stroke=\"none\"/><circle cx=\"36.5\" cy=\"31\" r=\"1.7\" fill=\"#33241a\" stroke=\"none\"/><path d=\"M28 37 Q32 39.5 36 37\" fill=\"none\" stroke=\"#33241a\" stroke-width=\"2.4\"/><path d=\"M20 28 L24 9 Q32 3 40 9 L44 28Z\" fill=\"#f6ecd7\" /><rect x=\"19\" y=\"26\" width=\"26\" height=\"5\" rx=\"2\" fill=\"#f5b921\" /><polygon points=\"30.2,11 33.8,11 33.8,14.2 37,14.2 37,17.8 33.8,17.8 33.8,21 30.2,21 30.2,17.8 27,17.8 27,14.2 30.2,14.2\" fill=\"#f5b921\" /><path d=\"M51 58L51 22\" fill=\"none\" stroke=\"#6f4525\" stroke-width=\"4\"/><polygon points=\"48.48,8 53.52,8 53.52,12.48 58,12.48 58,17.52 53.52,17.52 53.52,22 48.48,22 48.48,17.52 44,17.52 44,12.48 48.48,12.48\" fill=\"#f5b921\" /></g></svg>",
 "icons/p_aegis.svg":"<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 64 64\"><g stroke=\"#33241a\" stroke-width=\"3\" stroke-linejoin=\"round\" stroke-linecap=\"round\"><path d=\"M32 9 L52.0 16.0 L52.0 36.5 C52.0 49.0 42.0 56.0 32 59 C22.0 56.0 12.0 49.0 12.0 36.5 L12.0 16.0Z\" fill=\"#f5b921\" /><path d=\"M32 14.5 L46.5 20.25 L46.5 36.0 C46.5 45.25 39.5 50.5 32 53.5 C24.5 50.5 17.5 45.25 17.5 36.0 L17.5 20.25Z\" fill=\"#ffffff\" opacity=\".28\" stroke=\"none\"/><path d=\"M38.1845 32.75L41.975 32.75\" fill=\"none\" stroke=\"#f5a623\" stroke-width=\"4.2\"/><path d=\"M36.3731018882482 37.1231018882482L39.053390142335815 39.803390142335815\" fill=\"none\" stroke=\"#f5a623\" stroke-width=\"4.2\"/><path d=\"M32.0 38.9345L32.0 42.725\" fill=\"none\" stroke=\"#f5a623\" stroke-width=\"4.2\"/><path d=\"M27.626898111751796 37.1231018882482L24.94660985766419 39.803390142335815\" fill=\"none\" stroke=\"#f5a623\" stroke-width=\"4.2\"/><path d=\"M25.8155 32.75L22.025 32.75\" fill=\"none\" stroke=\"#f5a623\" stroke-width=\"4.2\"/><path d=\"M27.626898111751796 28.376898111751796L24.946609857664185 25.69660985766419\" fill=\"none\" stroke=\"#f5a623\" stroke-width=\"4.2\"/><path d=\"M32.0 26.5655L31.999999999999996 22.775\" fill=\"none\" stroke=\"#f5a623\" stroke-width=\"4.2\"/><path d=\"M36.3731018882482 28.376898111751796L39.05339014233581 25.696609857664185\" fill=\"none\" stroke=\"#f5a623\" stroke-width=\"4.2\"/><circle cx=\"32\" cy=\"32.75\" r=\"5.785499999999999\" fill=\"#ffd23c\" /><circle cx=\"30.2045\" cy=\"30.9545\" r=\"1.596\" fill=\"#fff3c4\" stroke=\"none\"/><path d=\"M9 26 C4 20 4 12 7 7 C11 13 14 16 17 18Z\" fill=\"#f6ecd7\" /><path d=\"M55 26 C60 20 60 12 57 7 C53 13 50 16 47 18Z\" fill=\"#f6ecd7\" /></g></svg>",
 "icons/p_burn.svg":"<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 64 64\"><g stroke=\"#33241a\" stroke-width=\"3\" stroke-linejoin=\"round\" stroke-linecap=\"round\"><path d=\"M32 9 C46.25 23.25 47.2 34.65 40.55 43.2 C35.8 47.95 28.2 47.95 23.45 43.2 C15.850000000000001 33.7 21.549999999999997 21.35 27.25 17.549999999999997 C29.15 24.2 32.95 27.05 34.85 22.3 C36.75 17.549999999999997 33.9 12.799999999999999 32 9Z\" fill=\"#f4762b\" /><path d=\"M32 28.95 C39.6 35.6 38.65 44.15 32 46.05 C25.35 44.15 24.4 35.6 32 28.95Z\" fill=\"#ffc93c\" stroke=\"none\"/><rect x=\"13\" y=\"47\" width=\"38\" height=\"8\" rx=\"4\" fill=\"#9c6a3c\" /><path d=\"M18 51L46 51\" fill=\"none\" stroke=\"#6f4525\" stroke-width=\"2.4\"/></g></svg>",
 "icons/p_crit.svg":"<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 64 64\"><g stroke=\"#33241a\" stroke-width=\"3\" stroke-linejoin=\"round\" stroke-linecap=\"round\"><circle cx=\"30\" cy=\"34\" r=\"21\" fill=\"#f6f1e3\" /><circle cx=\"30\" cy=\"34\" r=\"13.860000000000001\" fill=\"#e05252\" /><circle cx=\"30\" cy=\"34\" r=\"7.140000000000001\" fill=\"#f6f1e3\" /><circle cx=\"30\" cy=\"34\" r=\"3.15\" fill=\"#e05252\" stroke=\"none\"/><g transform=\"rotate(40 44 24)\"><polygon points=\"44,7 46.72,14.649999999999999 46.72,29.95 41.28,29.95 41.28,14.649999999999999\" fill=\"#dfe7ef\" /><rect x=\"36.86\" y=\"29.95\" width=\"14.28\" height=\"2.72\" rx=\"2\" fill=\"#f5b921\" /><rect x=\"42.13\" y=\"32.67\" width=\"3.74\" height=\"5.78\" rx=\"2\" fill=\"#6f4525\" /><circle cx=\"44\" cy=\"39.64\" r=\"2.3800000000000003\" fill=\"#f5b921\" /></g></g></svg>",
 "icons/p_dmg.svg":"<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 64 64\"><g stroke=\"#33241a\" stroke-width=\"3\" stroke-linejoin=\"round\" stroke-linecap=\"round\"><g transform=\"rotate(-38 26 32)\"><polygon points=\"26,9 29.68,19.35 29.68,40.05 22.32,40.05 22.32,19.35\" fill=\"#dfe7ef\" /><rect x=\"16.34\" y=\"40.05\" width=\"19.32\" height=\"3.68\" rx=\"2\" fill=\"#f5b921\" /><rect x=\"23.47\" y=\"43.730000000000004\" width=\"5.06\" height=\"7.82\" rx=\"2\" fill=\"#6f4525\" /><circle cx=\"26\" cy=\"53.16\" r=\"3.22\" fill=\"#f5b921\" /></g><g transform=\"rotate(38 38 32)\"><polygon points=\"38,9 41.68,19.35 41.68,40.05 34.32,40.05 34.32,19.35\" fill=\"#dfe7ef\" /><rect x=\"28.34\" y=\"40.05\" width=\"19.32\" height=\"3.68\" rx=\"2\" fill=\"#f5b921\" /><rect x=\"35.47\" y=\"43.730000000000004\" width=\"5.06\" height=\"7.82\" rx=\"2\" fill=\"#6f4525\" /><circle cx=\"38\" cy=\"53.16\" r=\"3.22\" fill=\"#f5b921\" /></g></g></svg>",
 "icons/p_fate.svg":"<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 64 64\"><g stroke=\"#33241a\" stroke-width=\"3\" stroke-linejoin=\"round\" stroke-linecap=\"round\"><rect x=\"11.55\" y=\"23.55\" width=\"28.9\" height=\"28.9\" rx=\"7\" fill=\"#f6f1e3\" /><circle cx=\"18.86\" cy=\"30.86\" r=\"2.72\" fill=\"#e05252\" stroke=\"none\"/><circle cx=\"33.14\" cy=\"30.86\" r=\"2.72\" fill=\"#e05252\" stroke=\"none\"/><circle cx=\"26\" cy=\"38\" r=\"2.72\" fill=\"#e05252\" stroke=\"none\"/><circle cx=\"18.86\" cy=\"45.14\" r=\"2.72\" fill=\"#e05252\" stroke=\"none\"/><circle cx=\"33.14\" cy=\"45.14\" r=\"2.72\" fill=\"#e05252\" stroke=\"none\"/><polygon points=\"46.0,7.0 48.9,14.0 56.5,14.6 50.7,19.5 52.5,26.9 46.0,22.9 39.5,26.9 41.3,19.5 35.5,14.6 43.1,14.0\" fill=\"#ffd23c\" /><path d=\"M48 46.5 Q49.0 51.0 46.5 54\" fill=\"none\" stroke=\"#3d8b4f\" stroke-width=\"3.6\"/><circle cx=\"48\" cy=\"39.2\" r=\"4.2\" fill=\"#58b368\" /><circle cx=\"43.2\" cy=\"44.5\" r=\"4.2\" fill=\"#58b368\" /><circle cx=\"52.8\" cy=\"44.5\" r=\"4.2\" fill=\"#58b368\" /><circle cx=\"48\" cy=\"42.8\" r=\"1.6\" fill=\"#b9e7a8\" stroke=\"none\"/></g></svg>",
 "icons/p_freeze.svg":"<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 64 64\"><g stroke=\"#33241a\" stroke-width=\"3\" stroke-linejoin=\"round\" stroke-linecap=\"round\"><rect x=\"14\" y=\"18\" width=\"36\" height=\"36\" rx=\"7\" fill=\"#bfe6f7\" /><path d=\"M32 36L47.0 36.0\" fill=\"none\" stroke=\"#4aa8d8\" stroke-width=\"4\"/><path d=\"M40.25 36.0L35.883546674221826 32.33611062478673\" fill=\"none\" stroke=\"#4aa8d8\" stroke-width=\"3.2\"/><path d=\"M40.25 36.0L35.883546674221826 39.66388937521327\" fill=\"none\" stroke=\"#4aa8d8\" stroke-width=\"3.2\"/><path d=\"M32 36L39.5 48.99038105676658\" fill=\"none\" stroke=\"#4aa8d8\" stroke-width=\"4\"/><path d=\"M36.125 43.14470958122162L37.1147946127015 37.53130538905204\" fill=\"none\" stroke=\"#4aa8d8\" stroke-width=\"3.2\"/><path d=\"M36.125 43.14470958122162L30.768752061520324 41.19519476426531\" fill=\"none\" stroke=\"#4aa8d8\" stroke-width=\"3.2\"/><path d=\"M32 36L24.500000000000004 48.99038105676658\" fill=\"none\" stroke=\"#4aa8d8\" stroke-width=\"4\"/><path d=\"M27.875 43.14470958122162L33.231247938479676 41.19519476426531\" fill=\"none\" stroke=\"#4aa8d8\" stroke-width=\"3.2\"/><path d=\"M27.875 43.14470958122162L26.885205387298498 37.53130538905204\" fill=\"none\" stroke=\"#4aa8d8\" stroke-width=\"3.2\"/><path d=\"M32 36L17.0 36.0\" fill=\"none\" stroke=\"#4aa8d8\" stroke-width=\"4\"/><path d=\"M23.75 36.0L28.116453325778174 39.66388937521327\" fill=\"none\" stroke=\"#4aa8d8\" stroke-width=\"3.2\"/><path d=\"M23.75 36.0L28.116453325778174 32.33611062478673\" fill=\"none\" stroke=\"#4aa8d8\" stroke-width=\"3.2\"/><path d=\"M32 36L24.499999999999993 23.009618943233423\" fill=\"none\" stroke=\"#4aa8d8\" stroke-width=\"4\"/><path d=\"M27.874999999999996 28.85529041877838L26.885205387298495 34.46869461094796\" fill=\"none\" stroke=\"#4aa8d8\" stroke-width=\"3.2\"/><path d=\"M27.874999999999996 28.85529041877838L33.231247938479676 30.804805235734694\" fill=\"none\" stroke=\"#4aa8d8\" stroke-width=\"3.2\"/><path d=\"M32 36L39.5 23.00961894323342\" fill=\"none\" stroke=\"#4aa8d8\" stroke-width=\"4\"/><path d=\"M36.125 28.85529041877838L30.768752061520324 30.804805235734694\" fill=\"none\" stroke=\"#4aa8d8\" stroke-width=\"3.2\"/><path d=\"M36.125 28.85529041877838L37.1147946127015 34.46869461094796\" fill=\"none\" stroke=\"#4aa8d8\" stroke-width=\"3.2\"/><circle cx=\"32\" cy=\"36\" r=\"2.6999999999999997\" fill=\"#eaf7ff\" /></g></svg>",
 "icons/p_gem.svg":"<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 64 64\"><g stroke=\"#33241a\" stroke-width=\"3\" stroke-linejoin=\"round\" stroke-linecap=\"round\"><polygon points=\"13.599999999999998,23.65 23.950000000000003,11 40.05,11 50.400000000000006,23.65 32,57\" fill=\"#2ec4b6\" /><polygon points=\"13.599999999999998,23.65 50.400000000000006,23.65 32,57\" fill=\"#ffffff\" opacity=\".25\" stroke=\"none\"/><path d=\"M23.950000000000003 11L32 57\" fill=\"none\" stroke=\"#ffffff\" stroke-width=\"2\"/><path d=\"M40.05 11L32 57\" fill=\"none\" stroke=\"#ffffff\" stroke-width=\"2\"/></g></svg>",
 "icons/p_miniondmg.svg":"<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 64 64\"><g stroke=\"#33241a\" stroke-width=\"3\" stroke-linejoin=\"round\" stroke-linecap=\"round\"><path d=\"M11.899999999999999 12L11.899999999999999 56\" fill=\"none\" stroke=\"#6f4525\" stroke-width=\"4.4\"/><circle cx=\"11.899999999999999\" cy=\"12\" r=\"3.08\" fill=\"#f5b921\" /><path d=\"M11.899999999999999 14.64 L42.7 20.36 L33.9 26.96 L42.7 32.9 L11.899999999999999 37.96Z\" fill=\"#e05252\" /><g transform=\"rotate(-30 45 38)\"><polygon points=\"45,21 47.72,28.65 47.72,43.95 42.28,43.95 42.28,28.65\" fill=\"#dfe7ef\" /><rect x=\"37.86\" y=\"43.95\" width=\"14.28\" height=\"2.72\" rx=\"2\" fill=\"#f5b921\" /><rect x=\"43.13\" y=\"46.67\" width=\"3.74\" height=\"5.78\" rx=\"2\" fill=\"#6f4525\" /><circle cx=\"45\" cy=\"53.64\" r=\"2.3800000000000003\" fill=\"#f5b921\" /></g></g></svg>",
 "icons/p_minionhp.svg":"<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 64 64\"><g stroke=\"#33241a\" stroke-width=\"3\" stroke-linejoin=\"round\" stroke-linecap=\"round\"><path d=\"M11.899999999999999 12L11.899999999999999 56\" fill=\"none\" stroke=\"#6f4525\" stroke-width=\"4.4\"/><circle cx=\"11.899999999999999\" cy=\"12\" r=\"3.08\" fill=\"#f5b921\" /><path d=\"M11.899999999999999 14.64 L42.7 20.36 L33.9 26.96 L42.7 32.9 L11.899999999999999 37.96Z\" fill=\"#58b368\" /><path d=\"M46 51.05 C32.35 41.3 35.6 30.25 41.06 30.25 C44.44 30.25 46 33.5 46 35.06 C46 33.5 47.56 30.25 50.94 30.25 C56.4 30.25 59.65 41.3 46 51.05Z\" fill=\"#ef5d7a\" /></g></svg>",
 "icons/p_moat_fire.svg":"<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 64 64\"><g stroke=\"#33241a\" stroke-width=\"3\" stroke-linejoin=\"round\" stroke-linecap=\"round\"><ellipse cx=\"32\" cy=\"40\" rx=\"25\" ry=\"13\" fill=\"#e07a3c\"/><ellipse cx=\"32\" cy=\"40\" rx=\"25\" ry=\"13\" fill=\"none\" stroke=\"#ffffff\" stroke-width=\"2.4\" stroke-dasharray=\"7 6\" opacity=\".7\"/><rect x=\"22.0\" y=\"22\" width=\"20\" height=\"22\" rx=\"3\" fill=\"#c9d2dc\" /><rect x=\"22.0\" y=\"14\" width=\"4.0\" height=\"12\" rx=\"2\" fill=\"#c9d2dc\" /><rect x=\"30.0\" y=\"14\" width=\"4.0\" height=\"12\" rx=\"2\" fill=\"#c9d2dc\" /><rect x=\"38.0\" y=\"14\" width=\"4.0\" height=\"12\" rx=\"2\" fill=\"#c9d2dc\" /><rect x=\"22.0\" y=\"22\" width=\"20\" height=\"7\" rx=\"2\" fill=\"#93a3b5\" /><path d=\"M25.0 26.6L39.0 26.6\" fill=\"none\" stroke=\"#93a3b5\" stroke-width=\"2.2\"/><path d=\"M25.0 33.8L39.0 33.8\" fill=\"none\" stroke=\"#93a3b5\" stroke-width=\"2.2\"/><path d=\"M27.6 26.6L27.6 33.8\" fill=\"none\" stroke=\"#93a3b5\" stroke-width=\"2.2\"/><path d=\"M36.4 33.8L36.4 40.4\" fill=\"none\" stroke=\"#93a3b5\" stroke-width=\"2.2\"/><rect x=\"27.5\" y=\"20.0\" width=\"9\" height=\"13\" rx=\"4\" fill=\"#3a4a63\" /><path d=\"M25 44 L25 29 A7 7 0 0 1 39 29 L39 44Z\" fill=\"#6f4525\" /><circle cx=\"35.4\" cy=\"37\" r=\"1.6\" fill=\"#f5b921\" stroke=\"none\"/><path d=\"M13 14 C19.0 20.0 19.4 24.8 16.6 28.4 C14.6 30.4 11.4 30.4 9.4 28.4 C6.2 24.4 8.6 19.2 11.0 17.6 C11.8 20.4 13.4 21.6 14.2 19.6 C15.0 17.6 13.8 15.6 13 14Z\" fill=\"#f4762b\" /><path d=\"M13 22.4 C16.2 25.2 15.8 28.8 13 29.6 C10.2 28.8 9.8 25.2 13 22.4Z\" fill=\"#ffc93c\" stroke=\"none\"/><path d=\"M51 14 C57.0 20.0 57.4 24.8 54.6 28.4 C52.6 30.4 49.4 30.4 47.4 28.4 C44.2 24.4 46.6 19.2 49.0 17.6 C49.8 20.4 51.4 21.6 52.2 19.6 C53.0 17.6 51.8 15.6 51 14Z\" fill=\"#f4762b\" /><path d=\"M51 22.4 C54.2 25.2 53.8 28.8 51 29.6 C48.2 28.8 47.8 25.2 51 22.4Z\" fill=\"#ffc93c\" stroke=\"none\"/></g></svg>",
 "icons/p_moat_ice.svg":"<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 64 64\"><g stroke=\"#33241a\" stroke-width=\"3\" stroke-linejoin=\"round\" stroke-linecap=\"round\"><ellipse cx=\"32\" cy=\"40\" rx=\"25\" ry=\"13\" fill=\"#7fd4f2\"/><ellipse cx=\"32\" cy=\"40\" rx=\"25\" ry=\"13\" fill=\"none\" stroke=\"#ffffff\" stroke-width=\"2.4\" stroke-dasharray=\"7 6\" opacity=\".7\"/><rect x=\"22.0\" y=\"22\" width=\"20\" height=\"22\" rx=\"3\" fill=\"#c9d2dc\" /><rect x=\"22.0\" y=\"14\" width=\"4.0\" height=\"12\" rx=\"2\" fill=\"#c9d2dc\" /><rect x=\"30.0\" y=\"14\" width=\"4.0\" height=\"12\" rx=\"2\" fill=\"#c9d2dc\" /><rect x=\"38.0\" y=\"14\" width=\"4.0\" height=\"12\" rx=\"2\" fill=\"#c9d2dc\" /><rect x=\"22.0\" y=\"22\" width=\"20\" height=\"7\" rx=\"2\" fill=\"#93a3b5\" /><path d=\"M25.0 26.6L39.0 26.6\" fill=\"none\" stroke=\"#93a3b5\" stroke-width=\"2.2\"/><path d=\"M25.0 33.8L39.0 33.8\" fill=\"none\" stroke=\"#93a3b5\" stroke-width=\"2.2\"/><path d=\"M27.6 26.6L27.6 33.8\" fill=\"none\" stroke=\"#93a3b5\" stroke-width=\"2.2\"/><path d=\"M36.4 33.8L36.4 40.4\" fill=\"none\" stroke=\"#93a3b5\" stroke-width=\"2.2\"/><rect x=\"27.5\" y=\"20.0\" width=\"9\" height=\"13\" rx=\"4\" fill=\"#3a4a63\" /><path d=\"M25 44 L25 29 A7 7 0 0 1 39 29 L39 44Z\" fill=\"#6f4525\" /><circle cx=\"35.4\" cy=\"37\" r=\"1.6\" fill=\"#f5b921\" stroke=\"none\"/><path d=\"M13 22L21.0 22.0\" fill=\"none\" stroke=\"#7fd4f2\" stroke-width=\"4\"/><path d=\"M17.4 22.0L15.071224892918305 20.04592566655292\" fill=\"none\" stroke=\"#7fd4f2\" stroke-width=\"3.2\"/><path d=\"M17.4 22.0L15.071224892918305 23.954074333447082\" fill=\"none\" stroke=\"#7fd4f2\" stroke-width=\"3.2\"/><path d=\"M13 22L17.0 28.928203230275507\" fill=\"none\" stroke=\"#7fd4f2\" stroke-width=\"4\"/><path d=\"M15.200000000000001 25.81051177665153L15.727890460107469 22.816696207494417\" fill=\"none\" stroke=\"#7fd4f2\" stroke-width=\"3.2\"/><path d=\"M15.200000000000001 25.81051177665153L12.343334432810838 24.7707705409415\" fill=\"none\" stroke=\"#7fd4f2\" stroke-width=\"3.2\"/><path d=\"M13 22L9.000000000000002 28.92820323027551\" fill=\"none\" stroke=\"#7fd4f2\" stroke-width=\"4\"/><path d=\"M10.8 25.81051177665153L13.656665567189162 24.7707705409415\" fill=\"none\" stroke=\"#7fd4f2\" stroke-width=\"3.2\"/><path d=\"M10.8 25.81051177665153L10.272109539892533 22.816696207494417\" fill=\"none\" stroke=\"#7fd4f2\" stroke-width=\"3.2\"/><path d=\"M13 22L5.0 22.0\" fill=\"none\" stroke=\"#7fd4f2\" stroke-width=\"4\"/><path d=\"M8.6 22.0L10.928775107081693 23.95407433344708\" fill=\"none\" stroke=\"#7fd4f2\" stroke-width=\"3.2\"/><path d=\"M8.6 22.0L10.928775107081693 20.045925666552918\" fill=\"none\" stroke=\"#7fd4f2\" stroke-width=\"3.2\"/><path d=\"M13 22L8.999999999999996 15.071796769724493\" fill=\"none\" stroke=\"#7fd4f2\" stroke-width=\"4\"/><path d=\"M10.799999999999997 18.18948822334847L10.272109539892531 21.183303792505583\" fill=\"none\" stroke=\"#7fd4f2\" stroke-width=\"3.2\"/><path d=\"M10.799999999999997 18.18948822334847L13.656665567189158 19.2292294590585\" fill=\"none\" stroke=\"#7fd4f2\" stroke-width=\"3.2\"/><path d=\"M13 22L17.0 15.071796769724491\" fill=\"none\" stroke=\"#7fd4f2\" stroke-width=\"4\"/><path d=\"M15.200000000000001 18.18948822334847L12.343334432810838 19.2292294590585\" fill=\"none\" stroke=\"#7fd4f2\" stroke-width=\"3.2\"/><path d=\"M15.200000000000001 18.18948822334847L15.727890460107469 21.183303792505583\" fill=\"none\" stroke=\"#7fd4f2\" stroke-width=\"3.2\"/><circle cx=\"13\" cy=\"22\" r=\"1.44\" fill=\"#eaf7ff\" /><path d=\"M51 22L59.0 22.0\" fill=\"none\" stroke=\"#7fd4f2\" stroke-width=\"4\"/><path d=\"M55.4 22.0L53.07122489291831 20.04592566655292\" fill=\"none\" stroke=\"#7fd4f2\" stroke-width=\"3.2\"/><path d=\"M55.4 22.0L53.07122489291831 23.954074333447082\" fill=\"none\" stroke=\"#7fd4f2\" stroke-width=\"3.2\"/><path d=\"M51 22L55.0 28.928203230275507\" fill=\"none\" stroke=\"#7fd4f2\" stroke-width=\"4\"/><path d=\"M53.2 25.81051177665153L53.72789046010747 22.816696207494417\" fill=\"none\" stroke=\"#7fd4f2\" stroke-width=\"3.2\"/><path d=\"M53.2 25.81051177665153L50.34333443281084 24.7707705409415\" fill=\"none\" stroke=\"#7fd4f2\" stroke-width=\"3.2\"/><path d=\"M51 22L47.0 28.92820323027551\" fill=\"none\" stroke=\"#7fd4f2\" stroke-width=\"4\"/><path d=\"M48.8 25.81051177665153L51.65666556718916 24.7707705409415\" fill=\"none\" stroke=\"#7fd4f2\" stroke-width=\"3.2\"/><path d=\"M48.8 25.81051177665153L48.272109539892526 22.816696207494417\" fill=\"none\" stroke=\"#7fd4f2\" stroke-width=\"3.2\"/><path d=\"M51 22L43.0 22.0\" fill=\"none\" stroke=\"#7fd4f2\" stroke-width=\"4\"/><path d=\"M46.6 22.0L48.9287751070817 23.95407433344708\" fill=\"none\" stroke=\"#7fd4f2\" stroke-width=\"3.2\"/><path d=\"M46.6 22.0L48.92877510708169 20.045925666552918\" fill=\"none\" stroke=\"#7fd4f2\" stroke-width=\"3.2\"/><path d=\"M51 22L47.0 15.071796769724493\" fill=\"none\" stroke=\"#7fd4f2\" stroke-width=\"4\"/><path d=\"M48.8 18.18948822334847L48.27210953989253 21.183303792505583\" fill=\"none\" stroke=\"#7fd4f2\" stroke-width=\"3.2\"/><path d=\"M48.8 18.18948822334847L51.65666556718916 19.2292294590585\" fill=\"none\" stroke=\"#7fd4f2\" stroke-width=\"3.2\"/><path d=\"M51 22L55.0 15.071796769724491\" fill=\"none\" stroke=\"#7fd4f2\" stroke-width=\"4\"/><path d=\"M53.2 18.18948822334847L50.34333443281084 19.2292294590585\" fill=\"none\" stroke=\"#7fd4f2\" stroke-width=\"3.2\"/><path d=\"M53.2 18.18948822334847L53.727890460107474 21.183303792505583\" fill=\"none\" stroke=\"#7fd4f2\" stroke-width=\"3.2\"/><circle cx=\"51\" cy=\"22\" r=\"1.44\" fill=\"#eaf7ff\" /></g></svg>",
 "icons/p_moat_light.svg":"<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 64 64\"><g stroke=\"#33241a\" stroke-width=\"3\" stroke-linejoin=\"round\" stroke-linecap=\"round\"><ellipse cx=\"32\" cy=\"40\" rx=\"25\" ry=\"13\" fill=\"#ffd94d\"/><ellipse cx=\"32\" cy=\"40\" rx=\"25\" ry=\"13\" fill=\"none\" stroke=\"#ffffff\" stroke-width=\"2.4\" stroke-dasharray=\"7 6\" opacity=\".7\"/><rect x=\"22.0\" y=\"22\" width=\"20\" height=\"22\" rx=\"3\" fill=\"#c9d2dc\" /><rect x=\"22.0\" y=\"14\" width=\"4.0\" height=\"12\" rx=\"2\" fill=\"#c9d2dc\" /><rect x=\"30.0\" y=\"14\" width=\"4.0\" height=\"12\" rx=\"2\" fill=\"#c9d2dc\" /><rect x=\"38.0\" y=\"14\" width=\"4.0\" height=\"12\" rx=\"2\" fill=\"#c9d2dc\" /><rect x=\"22.0\" y=\"22\" width=\"20\" height=\"7\" rx=\"2\" fill=\"#93a3b5\" /><path d=\"M25.0 26.6L39.0 26.6\" fill=\"none\" stroke=\"#93a3b5\" stroke-width=\"2.2\"/><path d=\"M25.0 33.8L39.0 33.8\" fill=\"none\" stroke=\"#93a3b5\" stroke-width=\"2.2\"/><path d=\"M27.6 26.6L27.6 33.8\" fill=\"none\" stroke=\"#93a3b5\" stroke-width=\"2.2\"/><path d=\"M36.4 33.8L36.4 40.4\" fill=\"none\" stroke=\"#93a3b5\" stroke-width=\"2.2\"/><rect x=\"27.5\" y=\"20.0\" width=\"9\" height=\"13\" rx=\"4\" fill=\"#3a4a63\" /><path d=\"M25 44 L25 29 A7 7 0 0 1 39 29 L39 44Z\" fill=\"#6f4525\" /><circle cx=\"35.4\" cy=\"37\" r=\"1.6\" fill=\"#f5b921\" stroke=\"none\"/><path d=\"M17.96 22.0L21.0 22.0\" fill=\"none\" stroke=\"#f5a623\" stroke-width=\"4.2\"/><path d=\"M16.507249634685277 25.507249634685277L18.65685424949238 27.65685424949238\" fill=\"none\" stroke=\"#f5a623\" stroke-width=\"4.2\"/><path d=\"M13.0 26.96L13.0 30.0\" fill=\"none\" stroke=\"#f5a623\" stroke-width=\"4.2\"/><path d=\"M9.492750365314725 25.507249634685277L7.34314575050762 27.65685424949238\" fill=\"none\" stroke=\"#f5a623\" stroke-width=\"4.2\"/><path d=\"M8.04 22.0L5.0 22.0\" fill=\"none\" stroke=\"#f5a623\" stroke-width=\"4.2\"/><path d=\"M9.492750365314723 18.492750365314723L7.3431457505076185 16.34314575050762\" fill=\"none\" stroke=\"#f5a623\" stroke-width=\"4.2\"/><path d=\"M12.999999999999998 17.04L12.999999999999998 14.0\" fill=\"none\" stroke=\"#f5a623\" stroke-width=\"4.2\"/><path d=\"M16.507249634685273 18.492750365314723L18.65685424949238 16.343145750507617\" fill=\"none\" stroke=\"#f5a623\" stroke-width=\"4.2\"/><circle cx=\"13\" cy=\"22\" r=\"4.64\" fill=\"#ffd23c\" /><circle cx=\"11.56\" cy=\"20.56\" r=\"1.28\" fill=\"#fff3c4\" stroke=\"none\"/><path d=\"M55.96 22.0L59.0 22.0\" fill=\"none\" stroke=\"#f5a623\" stroke-width=\"4.2\"/><path d=\"M54.50724963468527 25.507249634685277L56.65685424949238 27.65685424949238\" fill=\"none\" stroke=\"#f5a623\" stroke-width=\"4.2\"/><path d=\"M51.0 26.96L51.0 30.0\" fill=\"none\" stroke=\"#f5a623\" stroke-width=\"4.2\"/><path d=\"M47.49275036531473 25.507249634685277L45.34314575050762 27.65685424949238\" fill=\"none\" stroke=\"#f5a623\" stroke-width=\"4.2\"/><path d=\"M46.04 22.0L43.0 22.0\" fill=\"none\" stroke=\"#f5a623\" stroke-width=\"4.2\"/><path d=\"M47.49275036531472 18.492750365314723L45.34314575050762 16.34314575050762\" fill=\"none\" stroke=\"#f5a623\" stroke-width=\"4.2\"/><path d=\"M51.0 17.04L51.0 14.0\" fill=\"none\" stroke=\"#f5a623\" stroke-width=\"4.2\"/><path d=\"M54.50724963468527 18.492750365314723L56.656854249492376 16.343145750507617\" fill=\"none\" stroke=\"#f5a623\" stroke-width=\"4.2\"/><circle cx=\"51\" cy=\"22\" r=\"4.64\" fill=\"#ffd23c\" /><circle cx=\"49.56\" cy=\"20.56\" r=\"1.28\" fill=\"#fff3c4\" stroke=\"none\"/></g></svg>",
 "icons/p_moat_lightning.svg":"<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 64 64\"><g stroke=\"#33241a\" stroke-width=\"3\" stroke-linejoin=\"round\" stroke-linecap=\"round\"><ellipse cx=\"32\" cy=\"40\" rx=\"25\" ry=\"13\" fill=\"#7a5fd0\"/><ellipse cx=\"32\" cy=\"40\" rx=\"25\" ry=\"13\" fill=\"none\" stroke=\"#ffffff\" stroke-width=\"2.4\" stroke-dasharray=\"7 6\" opacity=\".7\"/><rect x=\"22.0\" y=\"22\" width=\"20\" height=\"22\" rx=\"3\" fill=\"#c9d2dc\" /><rect x=\"22.0\" y=\"14\" width=\"4.0\" height=\"12\" rx=\"2\" fill=\"#c9d2dc\" /><rect x=\"30.0\" y=\"14\" width=\"4.0\" height=\"12\" rx=\"2\" fill=\"#c9d2dc\" /><rect x=\"38.0\" y=\"14\" width=\"4.0\" height=\"12\" rx=\"2\" fill=\"#c9d2dc\" /><rect x=\"22.0\" y=\"22\" width=\"20\" height=\"7\" rx=\"2\" fill=\"#93a3b5\" /><path d=\"M25.0 26.6L39.0 26.6\" fill=\"none\" stroke=\"#93a3b5\" stroke-width=\"2.2\"/><path d=\"M25.0 33.8L39.0 33.8\" fill=\"none\" stroke=\"#93a3b5\" stroke-width=\"2.2\"/><path d=\"M27.6 26.6L27.6 33.8\" fill=\"none\" stroke=\"#93a3b5\" stroke-width=\"2.2\"/><path d=\"M36.4 33.8L36.4 40.4\" fill=\"none\" stroke=\"#93a3b5\" stroke-width=\"2.2\"/><rect x=\"27.5\" y=\"20.0\" width=\"9\" height=\"13\" rx=\"4\" fill=\"#3a4a63\" /><path d=\"M25 44 L25 29 A7 7 0 0 1 39 29 L39 44Z\" fill=\"#6f4525\" /><circle cx=\"35.4\" cy=\"37\" r=\"1.6\" fill=\"#f5b921\" stroke=\"none\"/><polygon points=\"15.0,14 8.6,23.2 12.6,23.2 10.6,30 17.8,20.4 13.4,20.4\" fill=\"#ffd23c\" /><polygon points=\"53.0,14 46.6,23.2 50.6,23.2 48.6,30 55.8,20.4 51.4,20.4\" fill=\"#ffd23c\" /></g></svg>",
 "icons/p_moat_poison.svg":"<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 64 64\"><g stroke=\"#33241a\" stroke-width=\"3\" stroke-linejoin=\"round\" stroke-linecap=\"round\"><ellipse cx=\"32\" cy=\"40\" rx=\"25\" ry=\"13\" fill=\"#58b368\"/><ellipse cx=\"32\" cy=\"40\" rx=\"25\" ry=\"13\" fill=\"none\" stroke=\"#ffffff\" stroke-width=\"2.4\" stroke-dasharray=\"7 6\" opacity=\".7\"/><rect x=\"22.0\" y=\"22\" width=\"20\" height=\"22\" rx=\"3\" fill=\"#c9d2dc\" /><rect x=\"22.0\" y=\"14\" width=\"4.0\" height=\"12\" rx=\"2\" fill=\"#c9d2dc\" /><rect x=\"30.0\" y=\"14\" width=\"4.0\" height=\"12\" rx=\"2\" fill=\"#c9d2dc\" /><rect x=\"38.0\" y=\"14\" width=\"4.0\" height=\"12\" rx=\"2\" fill=\"#c9d2dc\" /><rect x=\"22.0\" y=\"22\" width=\"20\" height=\"7\" rx=\"2\" fill=\"#93a3b5\" /><path d=\"M25.0 26.6L39.0 26.6\" fill=\"none\" stroke=\"#93a3b5\" stroke-width=\"2.2\"/><path d=\"M25.0 33.8L39.0 33.8\" fill=\"none\" stroke=\"#93a3b5\" stroke-width=\"2.2\"/><path d=\"M27.6 26.6L27.6 33.8\" fill=\"none\" stroke=\"#93a3b5\" stroke-width=\"2.2\"/><path d=\"M36.4 33.8L36.4 40.4\" fill=\"none\" stroke=\"#93a3b5\" stroke-width=\"2.2\"/><rect x=\"27.5\" y=\"20.0\" width=\"9\" height=\"13\" rx=\"4\" fill=\"#3a4a63\" /><path d=\"M25 44 L25 29 A7 7 0 0 1 39 29 L39 44Z\" fill=\"#6f4525\" /><circle cx=\"35.4\" cy=\"37\" r=\"1.6\" fill=\"#f5b921\" stroke=\"none\"/><path d=\"M13 14 C18.6 21.2 19.0 25.6 16.2 28.4 C14.2 30.16 11.8 30.16 9.8 28.4 C7.0 25.6 7.4 21.2 13 14Z\" fill=\"#7ac74f\" /><circle cx=\"10.76\" cy=\"25.36\" r=\"1.28\" fill=\"#ffffff\" stroke=\"none\" opacity=\".75\"/><path d=\"M51 14 C56.6 21.2 57.0 25.6 54.2 28.4 C52.2 30.16 49.8 30.16 47.8 28.4 C45.0 25.6 45.4 21.2 51 14Z\" fill=\"#7ac74f\" /><circle cx=\"48.76\" cy=\"25.36\" r=\"1.28\" fill=\"#ffffff\" stroke=\"none\" opacity=\".75\"/></g></svg>",
 "icons/p_radius.svg":"<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 64 64\"><g stroke=\"#33241a\" stroke-width=\"3\" stroke-linejoin=\"round\" stroke-linecap=\"round\"><circle cx=\"32\" cy=\"32\" r=\"27\" fill=\"rgba(77,163,255,.18)\" stroke=\"#4da3ff\" stroke-width=\"3.4\" stroke-dasharray=\"7 5\"/><circle cx=\"32\" cy=\"32\" r=\"18\" fill=\"rgba(77,163,255,.22)\" stroke=\"#4da3ff\" stroke-width=\"3\"/><path d=\"M32 32 L32 12 A20 20 0 0 1 46 18\" fill=\"none\" stroke=\"#e05252\" stroke-width=\"3.4\"/><polygon points=\"47,12 48,21 39,19\" fill=\"#e05252\"/><path d=\"M26 20 L42 34 L34 36 L38 46 L33 48 L29 38 L23 44Z\" fill=\"#ffffff\"/></g></svg>",
 "icons/p_regen.svg":"<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 64 64\"><g stroke=\"#33241a\" stroke-width=\"3\" stroke-linejoin=\"round\" stroke-linecap=\"round\"><path d=\"M47.75 24.549999999999997 A18.48 18.48 0 1 0 50.480000000000004 39.25\" fill=\"none\" stroke=\"#58b368\" stroke-width=\"5\"/><polygon points=\"51.95,14.05 51.95,29.8 37.25,23.5\" fill=\"#58b368\" /><path d=\"M32 44.2 C19.4 35.2 22.4 25.0 27.439999999999998 25.0 C30.56 25.0 32 28.0 32 29.439999999999998 C32 28.0 33.44 25.0 36.56 25.0 C41.6 25.0 44.6 35.2 32 44.2Z\" fill=\"#ef5d7a\" /></g></svg>",
 "icons/p_respawn.svg":"<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 64 64\"><g stroke=\"#33241a\" stroke-width=\"3\" stroke-linejoin=\"round\" stroke-linecap=\"round\"><path d=\"M47.0 27.0 A17.6 17.6 0 1 0 49.6 41.0\" fill=\"none\" stroke=\"#f28bb4\" stroke-width=\"5\"/><polygon points=\"51.0,17.0 51.0,32.0 37.0,26.0\" fill=\"#f28bb4\" /><path d=\"M42.5 18 C25.0 21.5 20.799999999999997 35.5 24.299999999999997 45.3 C36.9 42.5 43.9 32 42.5 18Z\" fill=\"#f28bb4\" /><path d=\"M41.8 19.4 Q32 32 25.0 44.6\" fill=\"none\" stroke=\"#ffffff\" stroke-width=\"3\"/></g></svg>",
 "icons/p_shard.svg":"<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 64 64\"><g stroke=\"#33241a\" stroke-width=\"3\" stroke-linejoin=\"round\" stroke-linecap=\"round\"><polygon points=\"32,11 44.65,28.25 40.05,57 25.1,51.25 18.200000000000003,27.1\" fill=\"#ef5d5d\" /><polygon points=\"32,11 44.65,28.25 32,38.6\" fill=\"#ffffff\" opacity=\".35\" stroke=\"none\"/><path d=\"M32 11L32 38.6\" fill=\"none\" stroke=\"#ffffff\" stroke-width=\"2\"/><polygon points=\"14,34 19.5,41.5 17.5,54 11.0,51.5 8.0,41.0\" fill=\"#f28b8b\" /><polygon points=\"14,34 19.5,41.5 14,46.0\" fill=\"#ffffff\" opacity=\".35\" stroke=\"none\"/><path d=\"M14 34L14 46.0\" fill=\"none\" stroke=\"#ffffff\" stroke-width=\"2\"/><polygon points=\"50,34 55.5,41.5 53.5,54 47.0,51.5 44.0,41.0\" fill=\"#f28b8b\" /><polygon points=\"50,34 55.5,41.5 50,46.0\" fill=\"#ffffff\" opacity=\".35\" stroke=\"none\"/><path d=\"M50 34L50 46.0\" fill=\"none\" stroke=\"#ffffff\" stroke-width=\"2\"/></g></svg>",
 "icons/p_storm.svg":"<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 64 64\"><g stroke=\"#33241a\" stroke-width=\"3\" stroke-linejoin=\"round\" stroke-linecap=\"round\"><path d=\"M12 33.0 a9.0 9.0 0 0 1 6.0 -17.0 a11.0 11.0 0 0 1 21.0 -3.0 a8.4 8.4 0 0 1 13.0 11.0 a7.6 7.6 0 0 1 -4.0 9.0Z\" fill=\"#dfe7ef\" /><polygon points=\"35.5,30 24.299999999999997,46.1 31.3,46.1 27.8,58 40.4,41.2 32.7,41.2\" fill=\"#ffd23c\" /></g></svg>",
 "icons/p_towerdmg.svg":"<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 64 64\"><g stroke=\"#33241a\" stroke-width=\"3\" stroke-linejoin=\"round\" stroke-linecap=\"round\"><rect x=\"13.0\" y=\"24\" width=\"26\" height=\"32\" rx=\"3\" fill=\"#c9d2dc\" /><rect x=\"13.0\" y=\"16\" width=\"5.2\" height=\"12\" rx=\"2\" fill=\"#c9d2dc\" /><rect x=\"23.4\" y=\"16\" width=\"5.2\" height=\"12\" rx=\"2\" fill=\"#c9d2dc\" /><rect x=\"33.8\" y=\"16\" width=\"5.2\" height=\"12\" rx=\"2\" fill=\"#c9d2dc\" /><rect x=\"13.0\" y=\"24\" width=\"26\" height=\"7\" rx=\"2\" fill=\"#93a3b5\" /><path d=\"M16.0 32.8L36.0 32.8\" fill=\"none\" stroke=\"#93a3b5\" stroke-width=\"2.2\"/><path d=\"M16.0 42.400000000000006L36.0 42.400000000000006\" fill=\"none\" stroke=\"#93a3b5\" stroke-width=\"2.2\"/><path d=\"M20.28 32.8L20.28 42.400000000000006\" fill=\"none\" stroke=\"#93a3b5\" stroke-width=\"2.2\"/><path d=\"M31.72 42.400000000000006L31.72 51.2\" fill=\"none\" stroke=\"#93a3b5\" stroke-width=\"2.2\"/><rect x=\"21.5\" y=\"24.0\" width=\"9\" height=\"13\" rx=\"4\" fill=\"#3a4a63\" /><path d=\"M19 56 L19 41 A7 7 0 0 1 33 41 L33 56Z\" fill=\"#6f4525\" /><circle cx=\"29.4\" cy=\"49\" r=\"1.6\" fill=\"#f5b921\" stroke=\"none\"/><path d=\"M26 14L26 3\" fill=\"none\" stroke=\"#6f4525\" stroke-width=\"3\"/><path d=\"M26 3 L39 6.5 L26 10Z\" fill=\"#e05252\" /><g transform=\"rotate(-30 47 36)\"><polygon points=\"47,19 49.72,26.65 49.72,41.95 44.28,41.95 44.28,26.65\" fill=\"#dfe7ef\" /><rect x=\"39.86\" y=\"41.95\" width=\"14.28\" height=\"2.72\" rx=\"2\" fill=\"#f5b921\" /><rect x=\"45.13\" y=\"44.67\" width=\"3.74\" height=\"5.78\" rx=\"2\" fill=\"#6f4525\" /><circle cx=\"47\" cy=\"51.64\" r=\"2.3800000000000003\" fill=\"#f5b921\" /></g></g></svg>",
 "icons/p_towerhp.svg":"<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 64 64\"><g stroke=\"#33241a\" stroke-width=\"3\" stroke-linejoin=\"round\" stroke-linecap=\"round\"><rect x=\"13.0\" y=\"24\" width=\"26\" height=\"32\" rx=\"3\" fill=\"#c9d2dc\" /><rect x=\"13.0\" y=\"16\" width=\"5.2\" height=\"12\" rx=\"2\" fill=\"#c9d2dc\" /><rect x=\"23.4\" y=\"16\" width=\"5.2\" height=\"12\" rx=\"2\" fill=\"#c9d2dc\" /><rect x=\"33.8\" y=\"16\" width=\"5.2\" height=\"12\" rx=\"2\" fill=\"#c9d2dc\" /><rect x=\"13.0\" y=\"24\" width=\"26\" height=\"7\" rx=\"2\" fill=\"#93a3b5\" /><path d=\"M16.0 32.8L36.0 32.8\" fill=\"none\" stroke=\"#93a3b5\" stroke-width=\"2.2\"/><path d=\"M16.0 42.400000000000006L36.0 42.400000000000006\" fill=\"none\" stroke=\"#93a3b5\" stroke-width=\"2.2\"/><path d=\"M20.28 32.8L20.28 42.400000000000006\" fill=\"none\" stroke=\"#93a3b5\" stroke-width=\"2.2\"/><path d=\"M31.72 42.400000000000006L31.72 51.2\" fill=\"none\" stroke=\"#93a3b5\" stroke-width=\"2.2\"/><rect x=\"21.5\" y=\"24.0\" width=\"9\" height=\"13\" rx=\"4\" fill=\"#3a4a63\" /><path d=\"M19 56 L19 41 A7 7 0 0 1 33 41 L33 56Z\" fill=\"#6f4525\" /><circle cx=\"29.4\" cy=\"49\" r=\"1.6\" fill=\"#f5b921\" stroke=\"none\"/><path d=\"M26 14L26 3\" fill=\"none\" stroke=\"#6f4525\" stroke-width=\"3\"/><path d=\"M26 3 L39 6.5 L26 10Z\" fill=\"#58b368\" /><path d=\"M47 51.05 C33.35 41.3 36.6 30.25 42.06 30.25 C45.44 30.25 47 33.5 47 35.06 C47 33.5 48.56 30.25 51.94 30.25 C57.4 30.25 60.65 41.3 47 51.05Z\" fill=\"#ef5d7a\" /></g></svg>",
 "icons/p_trap_fire.svg":"<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 64 64\"><g stroke=\"#33241a\" stroke-width=\"3\" stroke-linejoin=\"round\" stroke-linecap=\"round\"><path d=\"M32 6 C40.25 14.25 40.8 20.85 36.95 25.8 C34.2 28.55 29.8 28.55 27.05 25.8 C22.65 20.3 25.95 13.15 29.25 10.95 C30.35 14.8 32.55 16.45 33.65 13.7 C34.75 10.95 33.1 8.2 32 6Z\" fill=\"#f4762b\" /><path d=\"M32 17.55 C36.4 21.4 35.85 26.35 32 27.45 C28.15 26.35 27.6 21.4 32 17.55Z\" fill=\"#ffc93c\" stroke=\"none\"/><rect x=\"10\" y=\"54.1\" width=\"44\" height=\"8.8\" rx=\"3\" fill=\"#9c6a3c\" /><polygon points=\"10.879999999999997,55.2 17.479999999999997,23.3 24.08,55.2\" fill=\"#c9d2dc\" /><polygon points=\"25.4,55.2 32,23.3 38.6,55.2\" fill=\"#c9d2dc\" /><polygon points=\"39.92,55.2 46.52,23.3 53.120000000000005,55.2\" fill=\"#c9d2dc\" /></g></svg>",
 "icons/p_trap_ice.svg":"<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 64 64\"><g stroke=\"#33241a\" stroke-width=\"3\" stroke-linejoin=\"round\" stroke-linecap=\"round\"><path d=\"M32 17L43.0 17.0\" fill=\"none\" stroke=\"#7fd4f2\" stroke-width=\"4\"/><path d=\"M38.05 17.0L34.84793422776267 14.313147791510266\" fill=\"none\" stroke=\"#7fd4f2\" stroke-width=\"3.2\"/><path d=\"M38.05 17.0L34.84793422776267 19.686852208489736\" fill=\"none\" stroke=\"#7fd4f2\" stroke-width=\"3.2\"/><path d=\"M32 17L37.5 26.526279441628823\" fill=\"none\" stroke=\"#7fd4f2\" stroke-width=\"4\"/><path d=\"M35.025 22.239453692895854L35.750849382647765 18.122957285304825\" fill=\"none\" stroke=\"#7fd4f2\" stroke-width=\"3.2\"/><path d=\"M35.025 22.239453692895854L31.0970848451149 20.80980949379456\" fill=\"none\" stroke=\"#7fd4f2\" stroke-width=\"3.2\"/><path d=\"M32 17L26.500000000000004 26.526279441628827\" fill=\"none\" stroke=\"#7fd4f2\" stroke-width=\"4\"/><path d=\"M28.975 22.239453692895854L32.9029151548851 20.80980949379456\" fill=\"none\" stroke=\"#7fd4f2\" stroke-width=\"3.2\"/><path d=\"M28.975 22.239453692895854L28.24915061735223 18.122957285304825\" fill=\"none\" stroke=\"#7fd4f2\" stroke-width=\"3.2\"/><path d=\"M32 17L21.0 17.0\" fill=\"none\" stroke=\"#7fd4f2\" stroke-width=\"4\"/><path d=\"M25.95 17.0L29.15206577223733 19.686852208489732\" fill=\"none\" stroke=\"#7fd4f2\" stroke-width=\"3.2\"/><path d=\"M25.95 17.0L29.152065772237325 14.313147791510264\" fill=\"none\" stroke=\"#7fd4f2\" stroke-width=\"3.2\"/><path d=\"M32 17L26.499999999999993 7.473720558371177\" fill=\"none\" stroke=\"#7fd4f2\" stroke-width=\"4\"/><path d=\"M28.974999999999998 11.760546307104146L28.24915061735223 15.877042714695175\" fill=\"none\" stroke=\"#7fd4f2\" stroke-width=\"3.2\"/><path d=\"M28.974999999999998 11.760546307104146L32.90291515488509 13.190190506205443\" fill=\"none\" stroke=\"#7fd4f2\" stroke-width=\"3.2\"/><path d=\"M32 17L37.5 7.473720558371175\" fill=\"none\" stroke=\"#7fd4f2\" stroke-width=\"4\"/><path d=\"M35.025 11.760546307104146L31.0970848451149 13.190190506205441\" fill=\"none\" stroke=\"#7fd4f2\" stroke-width=\"3.2\"/><path d=\"M35.025 11.760546307104146L35.750849382647765 15.877042714695175\" fill=\"none\" stroke=\"#7fd4f2\" stroke-width=\"3.2\"/><circle cx=\"32\" cy=\"17\" r=\"1.98\" fill=\"#eaf7ff\" /><rect x=\"10\" y=\"54.1\" width=\"44\" height=\"8.8\" rx=\"3\" fill=\"#9c6a3c\" /><polygon points=\"10.879999999999997,55.2 17.479999999999997,23.3 24.08,55.2\" fill=\"#c9d2dc\" /><polygon points=\"25.4,55.2 32,23.3 38.6,55.2\" fill=\"#c9d2dc\" /><polygon points=\"39.92,55.2 46.52,23.3 53.120000000000005,55.2\" fill=\"#c9d2dc\" /></g></svg>",
 "icons/p_trap_poison.svg":"<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 64 64\"><g stroke=\"#33241a\" stroke-width=\"3\" stroke-linejoin=\"round\" stroke-linecap=\"round\"><path d=\"M32 6 C39.7 15.9 40.25 21.95 36.4 25.8 C33.65 28.22 30.35 28.22 27.6 25.8 C23.75 21.95 24.3 15.9 32 6Z\" fill=\"#7ac74f\" /><circle cx=\"28.92\" cy=\"21.62\" r=\"1.76\" fill=\"#ffffff\" stroke=\"none\" opacity=\".75\"/><rect x=\"10\" y=\"54.1\" width=\"44\" height=\"8.8\" rx=\"3\" fill=\"#9c6a3c\" /><polygon points=\"10.879999999999997,55.2 17.479999999999997,23.3 24.08,55.2\" fill=\"#c9d2dc\" /><polygon points=\"25.4,55.2 32,23.3 38.6,55.2\" fill=\"#c9d2dc\" /><polygon points=\"39.92,55.2 46.52,23.3 53.120000000000005,55.2\" fill=\"#c9d2dc\" /></g></svg>",
 "icons/p_trap_spike.svg":"<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 64 64\"><g stroke=\"#33241a\" stroke-width=\"3\" stroke-linejoin=\"round\" stroke-linecap=\"round\"><rect x=\"8\" y=\"47.2\" width=\"48\" height=\"9.600000000000001\" rx=\"3\" fill=\"#9c6a3c\" /><polygon points=\"8.96,48.4 16.16,13.600000000000001 23.36,48.4\" fill=\"#c9d2dc\" /><polygon points=\"24.8,48.4 32,13.600000000000001 39.2,48.4\" fill=\"#c9d2dc\" /><polygon points=\"40.64,48.4 47.84,13.600000000000001 55.040000000000006,48.4\" fill=\"#c9d2dc\" /><path d=\"M42.8 18.5 C41.5 10.5 45.5 6 50 6 C54.5 6 58.5 10.5 57.2 18.5 L54.5 20.5 L54.5 24.5 L45.5 24.5 L45.5 20.5Z\" fill=\"#f1ead9\" /><circle cx=\"46.6\" cy=\"16\" r=\"2.0\" fill=\"#33241a\" stroke=\"none\"/><circle cx=\"53.4\" cy=\"16\" r=\"2.0\" fill=\"#33241a\" stroke=\"none\"/><polygon points=\"50,17.8 48.7,20.2 51.3,20.2\" fill=\"#33241a\" stroke=\"none\"/><path d=\"M47.6 21.5L47.6 24.2\" fill=\"none\" stroke=\"#33241a\" stroke-width=\"2.4\"/><path d=\"M50 21.5L50 24.2\" fill=\"none\" stroke=\"#33241a\" stroke-width=\"2.4\"/><path d=\"M52.4 21.5L52.4 24.2\" fill=\"none\" stroke=\"#33241a\" stroke-width=\"2.4\"/></g></svg>",
 "icons/p_warlord.svg":"<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 64 64\"><g stroke=\"#33241a\" stroke-width=\"3\" stroke-linejoin=\"round\" stroke-linecap=\"round\"><path d=\"M7.899999999999999 12L7.899999999999999 56\" fill=\"none\" stroke=\"#6f4525\" stroke-width=\"4.4\"/><circle cx=\"7.899999999999999\" cy=\"12\" r=\"3.08\" fill=\"#f5b921\" /><path d=\"M7.899999999999999 14.64 L38.7 20.36 L29.9 26.96 L38.7 32.9 L7.899999999999999 37.96Z\" fill=\"#7a4a8c\" /><path d=\"M32 40 A14 14 0 0 1 58 40 L58 44 L32 44Z\" fill=\"#aebccb\" /><polygon points=\"34,32 24,20 38,26\" fill=\"#f6ecd7\" /><polygon points=\"56,32 66,20 52,26\" fill=\"#f6ecd7\" /><rect x=\"43\" y=\"30\" width=\"4\" height=\"14\" rx=\"2\" fill=\"#aebccb\" /></g></svg>",
 "icons/p_xp.svg":"<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 64 64\"><g stroke=\"#33241a\" stroke-width=\"3\" stroke-linejoin=\"round\" stroke-linecap=\"round\"><path d=\"M32 24 C24 17 13 16 7 19 L7 52 C13 49 24 50 32 56 C40 50 51 49 57 52 L57 19 C51 16 40 17 32 24Z\" fill=\"#3d8b4f\"/><path d=\"M32 27 C25 21 15 20 10 22 L10 48 C15 46 25 47 32 52 C39 47 49 46 54 48 L54 22 C49 20 39 21 32 27Z\" fill=\"#f6ecd7\"/><path d=\"M32 27 L32 52\" fill=\"none\" stroke=\"#d8c9a8\" stroke-width=\"2.6\"/><path d=\"M14 30 Q21 28 27 31 M14 38 Q21 36 27 39 M37 31 Q43 28 50 30 M37 39 Q43 36 50 38\" fill=\"none\" stroke=\"#b09a72\" stroke-width=\"2.4\"/><circle cx=\"21\" cy=\"17\" r=\"9.5\" fill=\"rgba(191,230,247,.55)\"/><circle cx=\"43\" cy=\"17\" r=\"9.5\" fill=\"rgba(191,230,247,.55)\"/><path d=\"M30.5 15 Q32 12.5 33.5 15 M11.5 14 L5 9 M52.5 14 L59 9\" fill=\"none\" stroke=\"#33241a\" stroke-width=\"3.2\"/><circle cx=\"21\" cy=\"18\" r=\"2.1\" fill=\"#33241a\" stroke=\"none\"/><circle cx=\"43\" cy=\"18\" r=\"2.1\" fill=\"#33241a\" stroke=\"none\"/></g></svg>",
 "icons/skill-lightning.svg":"<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 64 64\"><g stroke=\"#33241a\" stroke-width=\"3\" stroke-linejoin=\"round\" stroke-linecap=\"round\"><path d=\"M12 28.1 a8.1 8.1 0 0 1 5.3999999999999995 -15.299999999999999 a9.9 9.9 0 0 1 18.900000000000002 -2.6999999999999997 a7.56 7.56 0 0 1 11.700000000000001 9.9 a6.84 6.84 0 0 1 -3.6 8.1Z\" fill=\"#dfe7ef\" /><polygon points=\"40.0,26 27.2,44.4 35.2,44.4 31.2,58 45.6,38.8 36.8,38.8\" fill=\"#ffd23c\" /></g></svg>",
 "towers/castle.webp":"<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 64 64\"><g stroke=\"#33241a\" stroke-width=\"3\" stroke-linejoin=\"round\" stroke-linecap=\"round\"><rect x=\"9.200000000000003\" y=\"18.0\" width=\"14.879999999999999\" height=\"12.48\" rx=\"3\" fill=\"#c97b5a\" /><rect x=\"24.32\" y=\"18.0\" width=\"14.879999999999999\" height=\"12.48\" rx=\"3\" fill=\"#c97b5a\" /><rect x=\"39.68\" y=\"18.0\" width=\"14.879999999999999\" height=\"12.48\" rx=\"3\" fill=\"#c97b5a\" /><rect x=\"16.64\" y=\"31.68\" width=\"14.879999999999999\" height=\"12.48\" rx=\"3\" fill=\"#c97b5a\" /><rect x=\"32\" y=\"31.68\" width=\"14.879999999999999\" height=\"12.48\" rx=\"3\" fill=\"#c97b5a\" /><rect x=\"47.36\" y=\"31.68\" width=\"14.879999999999999\" height=\"12.48\" rx=\"3\" fill=\"#c97b5a\" /><rect x=\"9.200000000000003\" y=\"45.36\" width=\"14.879999999999999\" height=\"12.48\" rx=\"3\" fill=\"#c97b5a\" /><rect x=\"24.32\" y=\"45.36\" width=\"14.879999999999999\" height=\"12.48\" rx=\"3\" fill=\"#c97b5a\" /><rect x=\"39.68\" y=\"45.36\" width=\"14.879999999999999\" height=\"12.48\" rx=\"3\" fill=\"#c97b5a\" /><path d=\"M47 8 L56.6 11.36 L56.6 21.2 C56.6 27.2 51.8 30.560000000000002 47 32 C42.2 30.560000000000002 37.4 27.2 37.4 21.2 L37.4 11.36Z\" fill=\"#3d8bfd\" /><path d=\"M47 10.64 L53.96 13.399999999999999 L53.96 20.96 C53.96 25.4 50.6 27.92 47 29.36 C43.4 27.92 40.04 25.4 40.04 20.96 L40.04 13.399999999999999Z\" fill=\"#ffffff\" opacity=\".28\" stroke=\"none\"/><polygon points=\"47.0,14.4 48.3,17.6 51.8,17.8 49.2,20.1 50.0,23.5 47.0,21.7 44.0,23.5 44.8,20.1 42.2,17.8 45.7,17.6\" fill=\"#ffd23c\" /></g></svg>",
 "icons/tree/001-upgrade.svg":"<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 512 512\"><path fill=\"#fff8e6\" d=\"M256 29.816l-231 154v106.368l231-154 231 154V183.816zm0 128.043L105 259.783v90.283l151-101.925 151 101.925v-90.283zm0 112l-87 58.725v67.6l87-58 87 58v-67.6zm0 89.957l-87 58v64.368l87-58 87 58v-64.368z\"/></svg>",
 "icons/tree/002-magnet.svg":"<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 512 512\"><path fill=\"#fff8e6\" d=\"M146.063 25.656c-30.86.074-60.556 12.052-85.094 36.313C3.285 119 12.986 194.422 63.905 245.343c12.042 12.04 47.124 35.39 78.75 55.437l36.938-36.967c-23.064-18.33-46.265-37.235-54.375-45.344-38.193-38.193-42.604-75.96-13.44-105.126 29.167-29.166 66.482-24.61 105.126 14.03 8.09 8.09 26.932 31.048 45.22 53.907l37.03-37.03c-20.045-31.623-43.335-66.74-55.375-78.78-30.685-26.483-64.868-39.892-97.718-39.814zM309.375 160.47L273.845 196c13.103 16.54 24.525 31.2 29.5 37.656l31.53-31.53s-10.95-18.314-25.5-41.657zm54.125 33.124c-31.963 73.943-90.175 135.65-167.313 169.22 96.67-10.858 166.86-86.763 167.313-169.22zm58.438 0C378.812 293.36 300.23 376.616 196.155 421.906c130.426-14.648 225.167-117.06 225.78-228.312zm72.53 0C437.49 325.414 333.7 435.407 196.19 495.25c172.33-19.356 297.47-154.66 298.28-301.656zM194.345 275.5l-35.438 35.438c23.348 14.552 41.656 25.5 41.656 25.5l31.532-31.532c-6.443-4.963-21.143-16.33-37.75-29.406z\"/></svg>",
 "icons/tree/003-clover.svg":"<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 512 512\"><path fill=\"#fff8e6\" d=\"M105.186 26.426c-38.314.06-62.13 26.334-31.37 72.994C6.192 97.785-9.36 188.75 62.29 218.39c54.838 22.684 82.008-6.012 142.985 15.008-64.015-7.88-119.143 21.696-153.814 66.6-38.507 49.87-24.104 120.148 40.41 100.332-9.024 67.12 62.385 100.137 103.907 47.166 35.793-45.66 15.51-103.756 41.842-182.885 7.1 61.706-5.617 108.762 11.573 166.478 21.393 71.83 103.075 75.605 118.537 6.34 55.84 51.31 95.82-9.41 75.754-76.643-17.993-60.285-90.76-98.2-167.65-118.703 72.808-3.032 108.846 44.51 167.78 30.084 72.446-17.734 64.365-108.426-10.823-128.922 45.767-54.918-19.446-110.047-87.18-93.117-57.113 14.275-90.85 71.977-101.928 143.33-5.55-65.618-28.823-120.138-81.03-150.316-19.64-11.353-40.05-16.74-57.466-16.714z\"/></svg>",
 "icons/tree/004-arrow-cursor.svg":"<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 512 512\"><path fill=\"#fff8e6\" d=\"M123.193 29.635L121 406.18l84.31-82.836 65.87 159.02 67.5-27.96-65.87-159.02L391 294.342z\"/></svg>",
 "icons/tree/005-sprint.svg":"<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 512 512\"><path fill=\"#fff8e6\" d=\"M169.53 16.344L259.345 88 337 92.28l-1.03 18.657-161.376-8.906-118.78-4.905 227.28 68.03-197.72 246.75-14.53-17.655-49.22 96.625 248.69-202.78 51.81 11.592-38.78 40.594L270.5 329.5l-57.28 84.125L444.843 273.47 328 241.06l100.22-81.718c1.132.46 2.3.898 3.5 1.22 23.324 6.248 49.764-16.835 59.06-51.533 9.298-34.695-2.08-67.874-25.405-74.124-23.325-6.25-49.765 16.802-59.063 51.5-1.467 5.476-2.403 10.918-2.875 16.22L169.53 16.343z\"/></svg>",
 "icons/tree/006-crosshair.svg":"<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 512 512\"><path fill=\"#fff8e6\" d=\"M247 32v23.21C143.25 59.8 59.798 143.25 55.21 247H32v18h23.21C59.8 368.75 143.25 452.202 247 456.79V480h18v-23.21C368.75 452.2 452.202 368.75 456.79 265H480v-18h-23.21C452.2 143.25 368.75 59.798 265 55.21V32h-18zm0 41.223V128h18V73.223C359 77.76 434.24 153 438.777 247H384v18h54.777C434.24 359 359 434.24 265 438.777V384h-18v54.777C153 434.24 77.76 359 73.223 265H128v-18H73.223C77.76 153 153 77.76 247 73.223zM247 224v23h-23v18h23v23h18v-23h23v-18h-23v-23h-18z\"/></svg>",
 "icons/tree/007-bright-explosion.svg":"<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 512 512\"><path fill=\"#fff8e6\" d=\"M328.547 19.115c-30.61 99.22-47.583 151.205-86.88 156.778-18.626 2.642-42.988-19.225-70.16-50.29 15.47 30.702 21.275 55.265 10.845 61.348-15.787 9.21-51.095-6.94-106.815-30.837 31.653 20.827 83.667 50.18 77.358 58.63-8.074 10.81-77.23-4.706-130.866-13.163 89.224 25.398 137.61 55.572 137.61 82.387 0 18.423-48.845 62.18-71.888 83.928 19.558-11.397 64.736-24.44 76.777-2.99 13.335 23.758-6.577 61.6-28.5 128.027 31.39-46.19 73.363-108.122 90.734-106.49 12.248 1.15-4.805 60.692-10.47 98.71 21.547-80.082 46.534-132.5 90.153-131.015 29.665 1.01 58.022 30.762 88.99 52.047-16.188-19.81-45.975-47.99-39.55-53.243 8.9-7.276 56.48 12.547 94.224 25.726-24.982-17.962-68.644-43.88-61.653-50.852 10.417-10.387 72.436 1.332 117.49 7.178-87.746-30.728-136.846-44.187-147.33-78.533-5.283-17.31 10.853-40.3 40.89-68.038-31.377 17.197-54.588 28.694-63.737 12.392-11.576-20.622 11.374-65.883 35.238-126.06-21.135 32.47-48.532 83.487-55.254 77.174-8.972-8.425 5.598-77.597 12.795-132.813h-.003zM20.45 19.27v23.36c48.52 27.437 95.253 62.39 141.333 102.786-33.768-41.685-67.34-83.79-94.025-126.146H20.45zm175.79 0c18.465 37.356 34.503 76.96 48.475 117.97-5.007-39.79-9.898-79.367-12.264-117.97h-36.21zm160.022 0c-7.18 26.672-15.416 53.437-25.116 80.593 15.405-27.34 30.698-54.514 46.723-80.593H356.26zm105.123 0c-27.895 50.718-63.73 99.873-105.707 147.755 46.514-37.68 92.9-75.343 140.164-103.37V19.27h-34.457zm34.455 160.02c-36.077 17.98-74.843 34.036-115.635 47.89 38.908-6.17 77.882-12.105 115.635-15.77v-32.12zm-206.266 42.868c9.35 0 16.93 7.58 16.93 16.932 0 9.35-7.58 16.93-16.93 16.93s-16.93-7.58-16.93-16.93 7.58-16.932 16.93-16.932zm-52.06 1.598c15.508 0 28.082 12.57 28.082 28.08 0 9.718-4.938 18.28-12.44 23.322 3.614 3.843 5.842 9.002 5.842 14.694 0 11.86-9.613 21.474-21.473 21.474s-21.474-9.615-21.474-21.474c0-5.687 2.228-10.842 5.837-14.684-7.51-5.04-12.453-13.608-12.453-23.332 0-15.51 12.57-28.08 28.08-28.08zM20.45 235.078v38.547c31.87-4.584 64.46-5.693 97.532-4.09-33.727-10.19-67.407-20.35-97.53-34.457zm265.82 28.377c9.35 0 16.93 7.58 16.93 16.932 0 9.35-7.58 16.93-16.93 16.93s-16.932-7.58-16.932-16.93 7.58-16.932 16.932-16.932zM128.494 295.05c-36.153 11.99-72.24 20.293-108.043 24.313v51.393c30.994-28.64 69.426-52.264 108.044-75.703v-.002zm5.84 88.645c-37.923 30.72-75.607 61.482-113.885 87.02v23.943h29.784c24.02-37.76 52.365-74.765 84.1-110.963zm202.07 11.096c26.807 33.093 53.226 66.414 76.508 99.87h59.568c-46.586-27.078-91.877-61.12-136.074-99.87h-.002zm-52.562 9.93c-3.175 30.26-6.39 60.5-10.512 89.94h20.44c-4.51-29.083-7.904-59.17-9.926-89.94h-.002zm26.865 13.432c11.346 25.473 22.374 51.18 32.705 76.508h23.36c-19.395-23.9-38.105-49.64-56.065-76.508z\"/></svg>",
 "icons/tree/008-expand.svg":"<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 512 512\"><path fill=\"#fff8e6\" d=\"M64 64v128l48-48 48 48 32-32-48-48 48-48H64zm256 0l48 48-48 48 32 32 48-48 48 48V64H320zM64 320v128h128l-48-48 48-48-32-32-48 48-48-48zm288 0l-32 32 48 48-48 48h128V320l-48 48-48-48z\"/></svg>",
 "icons/tree/009-coins-pile.svg":"<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 512 512\"><path fill=\"#fff8e6\" d=\"M431.1 23.53c-9.5 17.34-25.4 23.34-49.6 14.15 17.9 10.24 28.5 24.99 24.6 48.64 12.4-21.29 29.2-24.49 49.4-14.11-18.3-11.28-33.4-24.22-24.4-48.68zM206 45.39c-3.4 27.17-10.8 51.2-46.9 52.1 27.4 3.11 44.3 19.11 46.9 52.21 2.3-26.1 14.6-45.7 46.8-52.21-34.1-4.65-48-23.18-46.8-52.1zM85.7 101.2c-5.5 22-19 32.5-43.2 27.8 20.4 12.6 24.5 30.3 20.4 50.6 9-24.3 24-32.3 43.4-28-24.4-9.4-24.2-29.2-20.6-50.4zm310.4.8c3.6 21.2 3.8 41-20.5 50.4 19.3-4.3 34.3 3.7 43.3 28-4.1-20.2 0-38 20.4-50.6-24.2 4.7-37.7-5.8-43.2-27.8zm-139.4 52c-9.6 0-18.1 2.4-23.7 5.8-5.5 3.4-7.3 6.7-7.3 9.3 0 2.6 1.8 5.9 7.3 9.3 5.6 3.3 14.1 5.7 23.7 5.7 3.9 0 7.7-.4 11.1-1.1 5.5-6.1 12.5-10.2 19.7-12.6.6-4.9-4.7-9.1-7.1-10.6-5.6-3.4-14.1-5.8-23.7-5.8zm-45.1 28.2c-6.2.9-9.1 3.1-10.2 5.4-1.9 12.5 13 22.2 22.1 26.5 8.7 3.9 17.5 5.2 23.9 4.5 6.4-.7 9.4-3.1 10.5-5.4 1.1-2.4.8-6.1-2.6-11.1-12-.2-22.8-3.1-31.5-8.3-4.9-3-9.3-6.9-12.2-11.6zm98.6 2.6c-9.6 0-18.1 2.4-23.7 5.7-5.5 3.4-7.3 6.7-7.3 9.3 0 2.6 1.8 5.9 7.3 9.3 5.6 3.3 14.1 5.7 23.7 5.7s18.1-2.4 23.7-5.7c5.5-3.4 7.3-6.7 7.3-9.3 0-2.6-1.8-5.9-7.3-9.3-5.6-3.3-14.1-5.7-23.7-5.7zm48.8 12.3c5.1 10.4-10.3 23.8-17.6 28.4 1.4.7 3.2 1.3 5.5 1.8 6.4 1.2 15.2.6 24.2-2.7 7.7-2.8 14.1-7 18.4-11.3.4-5.7 1.2-11 4.7-15-10.5-6.9-24.8-5.1-35.2-1.2zm-202-1.5c-9.6 0-18.1 2.4-23.7 5.7 4.6 6.3 5.7 13.2 4.5 20.8 5.2 2.1 11.9 3.5 19.2 3.5 9.6 0 18.1-2.4 23.7-5.7 5.5-3.4 7.3-6.7 7.3-9.3 0-2.6-1.8-5.9-7.3-9.3-5.6-3.3-14.1-5.7-23.7-5.7zm251.1 14.2c-2.7 12.2 11.8 23 20.5 27.7 8.5 4.4 17.1 6.2 23.6 5.9 6.4-.4 9.6-2.5 10.8-4.8 1.2-2.3 1.2-6.1-2.2-11.6-3.4-5.5-9.8-11.6-18.3-16.1-6.5-3.1-28.9-11.1-34.4-1.1zm-302.5-.9c-5.9-.1-13.1 1.2-20.3 4.2-8.8 3.7-15.7 9.2-19.5 14.4-3.8 5.3-4.2 9-3.2 11.4 1 2.4 4 4.8 10.4 5.8 6.3.9 15.1-.2 24-4 8.9-3.7 15.8-9.2 19.6-14.4 3.8-5.3 4.2-9 3.2-11.4-4.3-4.9-8.5-6-14.2-6zm168 13.1c-3.1 5.8-8.3 9.8-14.4 12.1 6.4 3.9 11.5 9.7 13.1 17.2 2.2 10.5-3 20.4-10.7 27.5-7.7 7.2-18.2 12.4-30.5 14.9-12.2 2.6-24 2.1-33.9-1.3-9.9-3.4-18.6-10.4-20.8-20.8-2.2-10.5 2.9-20.4 10.6-27.5 7.1-6.6 16.7-11.6 27.7-14.3-4.4-2-8.4-4.4-12-7.1-2.9 5.2-7.5 9.4-12.8 12.6-9 5.4-20.4 8.3-32.9 8.3-9.9 0-19.1-1.8-27-5.3-6.1 7.9-15.2 14.5-26 19-10.5 4.4-21 6.3-30.6 5.5-3.8 7.5-11.4 12.4-19.6 15-10.1 3.1-21.9 3.2-34 .2-.3-.1-.6-.1-.8-.2V324c2.8-1.5 5.9-2.6 9-3.3 3.4-.8 7-1.2 10.7-1.3v-.2c-2.9-10.3 1.7-20.5 8.9-28.1 7.2-7.6 17.4-13.5 29.5-16.8 11.56-3 23.1-3.7 33.9-.8 10.1 2.8 19.3 9.2 22.1 19.5 2.9 10.3-1.6 20.5-8.9 28.1-7.2 7.6-17.4 13.4-29.5 16.8-1.8.5-3.7.9-5.6 1.3 7.46 8.4 11.8 21.7 9.3 30.2-3.3 10.1-12.7 16.1-22.9 18.5-10.3 2.4-22 1.6-33.9-2.2-8.7-2.8-16.4-6.9-22.6-12.1v113.9h77.2c-4-10.7 3.9-11.4-7.2-16.1-11.6-4.7-21-11.8-27.3-20.2-6.3-8.4-9.5-19.1-5.5-29 4.1-9.8 13.9-15.1 24.3-16.7 10.4-1.5 22.1.1 33.6 4.9 11.6 4.7 21 11.8 27.3 20.2 2.3 3.1 4.2 6.4 5.5 9.9 8.4-.6 16.4.4 23.5 2.8 9.9 3.4 18.6 10.4 20.8 20.8 1.8 8.6-1.3 16.8-6.7 23.4h256.1c-6.3-7.3-10-16.6-7.4-26.2 2.8-10.3 11.9-16.7 22-19.6 10.1-2.9 21.9-2.7 33.9.6 1.7.5 3.3 1 4.9 1.6V342.7c-11 1.8-21.6 1.1-30.6-2-9.9-3.4-18.6-10.4-20.8-20.8-2.2-10.5 2.9-20.4 10.6-27.5 13.2-10.1 25.8-15.4 40.8-16.3V275c-15 .2-35.9-5.5-44.9-13.6-9.3-.2-19.2-2.9-28.9-8-10.7-5.6-19.1-13.1-24.6-21.7-5.3 4-11.5 7.3-18.3 9.8-11.8 4.3-23.5 5.5-33.8 3.5-8.6-1.7-16.7-5.9-21.3-13.1-3.8.6-7.9.9-12 .9-12.5 0-23.9-2.9-32.9-8.3-1.3-.8-2.5-1.6-3.7-2.5zm207 5.9c1.9 11.1.3 19.9-8 26.7 7.8 2.2 14.2 2.9 21.4 2.4v-29.6c-4.5-.3-9.3-.2-13.4.5zM18 229.7v28.9c9.44 3.2 21.18 4.7 30.4 2 3.3-1 5.5-2.2 7-3.6-7.21-5.3-11.24-12.3-11.3-20.7-3.7-2-8-3.7-12.8-4.9-4.6-1.1-9.2-1.7-13.3-1.7zm203.2 17.1c-9.4 2-17.2 6.1-22 10.4-4.7 4.5-5.7 8.1-5.2 10.7.5 2.5 3 5.4 9.1 7.5 6.1 2.1 14.9 2.7 24.3.7s17.2-6.1 22-10.4c4.7-4.5 5.8-8.1 5.3-10.6-.6-2.6-3-5.4-9.1-7.6-8.3-2.4-16.6-2.4-24.4-.7zM81.9 291.6c-9.3 2.6-16.9 7.2-21.3 11.8-4.4 4.8-5.3 8.4-4.6 11 .7 2.5 3.3 5.1 9.6 7 6.1 1.7 15 1.7 24.3-.9 9.2-2.5 16.9-7.1 21.3-11.8 4.4-4.7 5.3-8.4 4.6-10.9-.7-2.5-3.4-5.2-9.6-7-7.91-2-16.83-1.3-24.3.8zm261 .1c6.5.1 12.6 1.1 18.2 3 10 3.5 18.7 10.4 20.9 20.9 1 4.9.4 9.8-1.4 14.3 9.9 3.4 18.3 8.6 24.6 15 7.2 7.6 11.8 17.8 9 28.1-2.8 10.3-11.9 16.8-22 19.6-10.1 2.9-21.8 2.7-33.9-.6-12.1-3.2-22.3-9-29.6-16.6-4.4-4.6-7.9-10.1-9.2-16.1-4.4-.4-8.7-1.3-12.6-2.7-9.9-3.4-18.6-10.3-20.8-20.8-2.2-10.5 3-20.3 10.7-27.5 7.6-7.1 18.2-12.3 30.4-14.9 5.4-1.1 10.6-1.7 15.7-1.7zm151.1 2.4c-2.2.2-4.4.5-6.6 1-9.4 2-17.2 6.1-22 10.4-4.7 4.5-5.7 8.1-5.2 10.7.5 2.5 3 5.4 9 7.5 6.2 2.1 15 2.7 24.4.7.1 0 .3-.1.4-.1zM330.9 311c-9.3 2-17.2 6.1-22 10.5-4.6 4.4-5.7 8-5.2 10.6.5 2.5 3 5.4 9.1 7.6 6.1 2.1 14.9 2.7 24.3.7s17.3-6.1 22-10.5c4.7-4.5 5.8-8.1 5.3-10.6-.6-2.5-3-5.4-9.1-7.6-8.3-2.4-16.6-2.4-24.4-.7zm-133.4 5.7c12.2 2.6 22.7 7.9 30.4 15.1 7.6 7.2 12.8 17.1 10.5 27.5-2.3 10.5-11 17.4-21 20.8-9.9 3.3-21.7 3.8-33.9 1.1-12.2-2.6-22.7-7.9-30.4-15-7.6-7.2-12.8-17.1-10.5-27.6 2.3-10.5 11-17.4 21-20.7 11.5-3.6 23-3.4 33.9-1.2zm-28.2 18.2c-6.1 2.1-8.6 5-9.1 7.5-.6 2.6.5 6.2 5.2 10.6 4.7 4.5 12.5 8.6 21.9 10.6 9.4 2.1 18.2 1.5 24.4-.5 6.1-2.2 8.5-5 9.1-7.6.5-2.5-.5-6.1-5.2-10.6-4.8-4.4-12.6-8.6-21.9-10.6-8-1.5-16.7-1.8-24.4.6zM32 338.2c-6.2 1.5-9 4.1-9.8 6.6-.8 2.5-.1 6.1 4.1 11.1 4.3 4.8 11.7 9.7 20.8 12.7 9.2 2.9 18 3.3 24.3 1.8 6.3-1.5 9-4.1 9.8-6.6.8-2.4.1-6.1-4.1-11.1-4.3-4.8-11.6-9.7-20.8-12.7-8.27-2.3-16.36-3.4-24.3-1.8zm336.9 7c-10.3 6.9-20.1 11.5-30.6 13.3 5.3 8.5 16.8 14 24.7 16.2 9.3 2.5 18.1 2.4 24.4.7 6.2-1.9 8.8-4.6 9.5-7.1.6-2.5-.2-6.2-4.7-10.9-7.7-6.2-15.2-10.4-23.3-12.2zm-53.7 34.9c9.9 3.4 18.6 10.3 20.8 20.8 2.2 10.5-3 20.4-10.7 27.5-7.6 7.1-18.2 12.3-30.4 14.9-12.3 2.6-24 2.1-33.9-1.3-10-3.5-18.7-10.4-20.9-20.9-2.2-10.4 3-20.3 10.7-27.5 7.7-7.1 18.2-12.3 30.4-14.9 11.1-2.3 23.6-2.2 34 1.4zM285 396.3c-9.4 2-17.3 6.1-22 10.5-4.7 4.5-5.8 8.1-5.3 10.6.6 2.6 3 5.4 9.1 7.6 6.1 2.1 15 2.7 24.4.7 9.3-2 17.2-6.1 22-10.5 4.6-4.4 5.7-8 5.2-10.6-.5-2.5-3-5.4-9.1-7.6-8.1-2.3-16.3-2.3-24.3-.7zm-201.8 27c-6.4 1-9.3 3.4-10.3 5.8s-.6 6.1 3.2 11.4c3.9 5.2 10.9 10.6 19.7 14.3 9 3.6 17.7 4.6 24.2 3.7 6.3-1 9.3-3.4 10.3-5.8.9-2.4.5-6.1-3.3-11.4-3.9-5.2-10.8-10.6-19.7-14.3-8.15-2.8-16.13-4.7-24.1-3.7zm387.9 34.5c-6.5.1-18.5 1-20.5 8.2-.1 12.5 16 19.8 25.6 22.5H494v-25.3c-7.3-3.4-15.2-5.2-22.9-5.4zm-323.8.8c-4.3 9.9-16.3 16.3-24.7 17.7-3 .4-6.1.6-9.3.5-1.9 6.1 5.6 10.3 9.7 11.7h25.2c8.6-2 15.7-6 20.1-10 4.7-4.5 5.9-8.1 5.3-10.6-.5-2.6-3-5.4-9.1-7.6-6.2-1.6-11.4-2.4-17.2-1.7z\"/></svg>",
 "icons/tree/010-fast-forward-button.svg":"<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 512 512\"><path fill=\"#fff8e6\" d=\"M44.62 106a26 26 0 0 0-25.69 29.3c16 124 16 117.4 0 241.4A26 26 0 0 0 54.72 404l138.68-57.7c-1.2 9.5-2.4 18.9-3.9 30.4-2.5 19.8 17.3 35 35.8 27.3l252-124c9.7-4 16-13.5 16-24s-6.3-20-16-24l-252-124c-3.2-1.3-6.6-2-10.1-2-15.6.1-27.7 13.8-25.7 29.3 1.5 11.5 2.7 20.9 3.9 30.4L54.72 108a26 26 0 0 0-10.1-2z\"/></svg>",
 "icons/tree/011-hand-of-god.svg":"<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 512 512\"><path fill=\"#fff8e6\" d=\"M387.29 19.115c-.677 24.348-8.15 49.273-22.194 71.834-36.935 59.335-110.622 86.083-178.93 70.61 4.218-1.997 8.274-4.09 12.098-6.292 39.055-22.5 57.282-55.456 54.312-91.69-7.387 21.813-24.63 41.317-50.226 56.067-48.05 27.68-118.013 31.686-187.47 16.935v37.377c36.274 13.19 81.88 12.965 122.397 3.98 3.21 2.057 6.526 4.02 9.98 5.872 76.52 40.974 174.19 17.537 220.173-51.855 40.442 14.673 84.808 19.944 127.32 16.393v-39.13c-36.858 3.595-75.196.774-111.385-9.015 9.5-26.662 10.486-54.666 3.924-81.088zm30.265 159.975c-28.534 12.307-59.168 14.074-87.434 10.355-19.252 10.658-41.5 18.6-64.68 23.393-44.056 9.11-91.918 6.655-129.426-14.018l78.47 175.914c11.298 12.252 24.03 25.506 42.043 41.3l.168.15.162.154c1.618 1.562 2.678 1.823 5.122 1.555 2.442-.27 5.967-1.672 9.325-4.012 3.358-2.34 6.532-5.546 8.62-8.542 1.157-1.658 1.87-3.22 2.304-4.4l-39.67-38.292 12.98-13.445 45.558 43.978.002.002c.225.22.092.432 2.248.006 2.162-.428 5.725-2.03 9.26-4.557 6.005-4.294 11.807-11.445 14.244-16.282l-39.188-37.828 12.98-13.446 45.098 43.533c11.69-2.624 21.136-10.836 25.237-20.322l-50-48.264 12.98-13.446 105.813 102.143c5.053 4.877 9.384 6.113 13.122 5.99 3.737-.123 7.224-1.832 9.85-4.63 5.25-5.598 7.5-13.944-1.985-23.1l-146.72-141.63 12.98-13.445 23.177 22.373c25.815-2.733 47.54-9.893 60.996-18.345 7.11-4.466 11.78-9.26 13.92-13.186 2.14-3.923 2.322-6.51.795-10.078-1.122-2.613-3.768-5.992-8.353-9.576z\"/></svg>",
 "icons/tree/012-dice-twenty-faces-twenty.svg":"<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 512 512\"><path fill=\"#fff8e6\" d=\"M248 20.3L72.33 132.6 248 128.8zm16 0v108.5l175.7 3.8zm51.4 58.9c6.1 3.5 8.2 7.2 15.1 4.2 10.7.8 22.3 5.8 27.6 15.7 4.7 4.5 1.5 12.6-5.2 12.6-9.7.1-19.7-6.1-14.6-8.3 4.7-2 14.7.9 10-5.5-3.6-4.5-11-7.8-16.3-5.9-1.6 6.8-9.4 4-12-.7-2.3-5.8-9.1-8.2-15-7.9-6.1 2.7 1.6 8.8 5.3 9.9 7.9 2.2.2 7.5-4.1 5.1-4.2-2.4-15-9.6-13.5-18.3 5.8-7.39 15.8-4.62 22.7-.9zm-108.5-3.5c5.5.5 12.3 3 10.2 9.9-4.3 7-9.8 13.1-18.1 14.8-6.5 3.4-14.9 4.4-21.6 1.9-3.7-2.3-13.5-9.3-14.9-3.4-2.1 14.8.7 13.1-11.1 17.8V92.3c9.9-3.9 21.1-4.5 30.3 1.3 8 4.2 19.4 1.5 24.2-5.7 1.4-6.5-8.1-4.6-12.2-3.4-2.7-8.2 7.9-7.5 13.2-8.8zm35 69.2L55.39 149l71.21 192.9zm28.2 0l115.3 197L456.6 149zm-14.1 7.5L138.9 352.6h234.2zm133.3 21.1c13.9 8.3 21.5 26.2 22.1 43-1.3 13.6-.7 19.8-15.2 21.4-14.5 1.6-23.9-19.2-29.7-32.6-3.4-9.9-5.8-24 1.7-31.3 6.1-4.8 15-4.1 21.1-.5zm-223.7 16.1c2.1 4-.5 11.4-4.8 12.1-4.9.7-3.8-9.3-9.4-11.6-6.9-2.3-13.6 5.6-15 11.6 10.4-4 20.3 7.1 20.3 17-.4 11.7-7.9 24.8-19.7 28.1h-5.6c-12.7-.7-18.3-15.8-14.2-26.6 4.4-15.8 10.8-33.9 27.2-40.6 8.5-3.9 19 3.2 21.2 10zm213.9-8.4c-7.1-.1-4.4 10-3.3 14.5 3.5 11.5 7.3 26.6 18.9 30 6.8-1.2 4.4-12.8 3.7-16.5-4.7-10.9-7.1-23.3-19.3-28zM52 186v173.2l61.9-5.7zm408 0l-61.9 167.5 61.9 5.7zm-117.9.7l28.5 63.5-10 4.4-20-43.3c-6.1 3-13 8.9-14.6-1.4-1.3-3.9 8.5-5.1 8.1-11.9-.3-6.9 2.2-12.2 8-11.3zm-212 27.4c-2.4 5.1-4.1 10.3-2.7 15.9 1.7 8.8 13.5 6.4 15.6-.8 2.7-5 3.9-11.7-.5-15.7-4.1-3.4-8.9-2.8-12.4.6zm328.4 41.6c-.1 18.6 1.1 39.2-9.7 55.3-.9 1.2-2.2 1.9-3.7 2.5-5.8-4.1-3-11.3 1.2-15.5 1 7.3 5.5-2.9 6.6-5.6 1.3-3.2 3.6-17.7-1-10.2.7 4-6.8 13.1-9.3 8.1-5-14.4 0-30.5 7-43.5 5.7-6.2 9.9 4.4 8.9 8.9zM59.93 245.5c.59.1 1.34 1 2.48 3.6v61.1c-7.3-7-4.47-18-4.45-26.4 0-8.4 1.65-16.3-1.28-23.2-4.62-1.7-5.79-17-3.17-12.7 4.41 4.8 4.66-2.7 6.42-2.4zm178.77 7.6c8.1 4.5 13.8 14.4 10.8 23.6-2.1 15.2-27 21.1-30.4 29.7-1.2 3 25.4 1.6 30.2 1.6.5 4 1.5 10.7-3.8 11.7-14.5-1.2-29.9-.6-45.1-.6.4-11.2 7.4-21.3 17-26.8 6.9-4.9 15.4-9.3 18.1-17.9 1.8-4.5-.6-9.3-4.6-11.5-4.2-2.9-11-2.3-13.2 2.7-2 3.8-4.4 9.1-8.7 9.6-2.9.4-9 .5-7.2-4.9 1.4-5.6 3.4-11.5 8.2-15.2 8.8-6.3 19.9-6.7 28.7-2zm53.3-1.4c6.8 2.2 12 7.9 14.3 14.6 6.1 14.7 5.5 33.1-4.4 45.9-4.5 4.8-10.2 9.1-17 9.1-12.5-.1-22.4-11.1-24.8-22.8-3.1-13.4-1.8-28.7 6.9-39.8 6.8-7.6 16-10.3 25-7zm156.1 8.1c-1.6 5.9-3.3 13.4-.7 19.3 5.1-2 5.4-9.6 6.6-14.5.9-6.1-3.5-12.6-5.9-4.8zm-176.2 21.1c.6 10.5 1.7 22.8 9.7 28.2 4.9 1.8 9.7-2.2 11.1-6.7 1.9-6.3 2.3-12.9 2.4-19.4-.2-7.1-1.5-15-6.7-20.1-12.2-4.4-15.3 10.9-16.5 18zM434 266.8V328l-4.4 6.7v-42.3c-4.6 7.5-9.1 9.1-6.1-.9 6.1-7.1 4.8-17.4 10.5-24.7zM83.85 279c.8 3.6 5.12 17.8 2.04 14.8-1.97-1.3-3.62-4.9-3.41-6.1-1.55-3-2.96-6.1-4.21-9.2-2.95 4-3.96 8.3-3.14 13.4.2-1.6 1.18-2.3 3.39-.7 7.84 12.6 12.17 29.1 7.29 43.5l-2.22 1.1c-10.36-5.8-11.4-19.4-13.43-30-1.55-12.3-.79-24.7 2.3-36.7 5.2-3.8 9.16 5.4 11.39 9.9zm-7.05 20.2c-4.06 4.7-2.26 12.8-.38 18.4 1.11 5.5 6.92 10.2 6.06 1.6.69-11.1-2.33-12.7-5.68-20zm66.4 69.4L256 491.7l112.8-123.1zm-21.4.3l-53.84 4.9 64.24 41.1c-2.6-2.7-4.9-5.7-7.1-8.8-5.2-6.9-10.5-13.6-18.9-16.6-8.75-6.5-4.2-5.3 2.9-2.6-1-1.8-.7-2.6.1-2.6 2.2-.2 8.4 4.2 9.8 6.3l24.7 31.6 65.1 41.7zm268.4 0l-42.4 46.3c6.4-3.1 11.3-8.5 17-12.4 2.4-1.4 3.7-1.9 4.3-1.9 2.1 0-5.4 7.1-7.7 10.3-9.4 9.8-16 23-28.6 29.1l18.9-24.5c-2.3 1.3-6 3.2-8.2 4.1l-40.3 44 74.5-47.6c5.4-6.7 1.9-5.6-5.7-.9l-11.4 6c11.4-13.7 30.8-28.3 40-35.6 9.2-7.3 15.9-9.8 8.2-1.5l-12.6 16c10-7.6.9 3.9-4.5 5.5-.7 1-1.4 2-2.2 2.9l54.5-34.9zM236 385.8v43.4h-13.4v-30c-5-1.4-10.4 1.7-15.3-.3-3.8-2.9 1-6.8 4.5-5.9 3.3-.1 7.6.2 9.3-3.2 4.4-4.5 9.6-4.4 14.9-4zm29 .5c12.1 1.2 24.2.6 36.6.6 1.5 3 .8 7.8-3.3 7.9-7.7.3-21-1.6-25.9.6-8.2 10.5 5.7 3.8 11.4 5.2 7 1.1 15 2.9 19.1 9.2 2.1 3.1 2.7 7.3.7 10.7-5.8 6.8-17 11.5-25.3 10.9-7.3-.6-15.6-1.1-20.6-7.1-6.4-10.6 10.5-6.7 12.2-3.2 6 5.3 20.3 1.9 20.7-4.7.6-4.2-2.1-6.3-6.9-7.8-4.8-1.5-12.6 1-17.3 1.8-4.7.8-9.6.5-9-4.4.8-4.2 2.7-8.1 2.7-12.5.1-3 1.7-7 4.9-7.2zm133.5 5c-.2-.2-7 5.8-9.9 8.1l-15.8 13.1c10.6-6.5 19.3-12 25.7-21.2zm-247 14.2c2.4 0 7.5 4.6 9.4 7l26.1 31.1c-7.7-2.1-13.3-7.1-17.6-13.7-6.5-7.3-11.3-16.6-21.2-19.6-9-5-5.2-6.4 2.1-2.2-.3-1.9.2-2.6 1.2-2.6z\"/></svg>",
 "icons/tree/013-comfort-coin.svg":"<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 512 512\"><path fill=\"#fff8e6\" fill-rule=\"evenodd\" d=\"M256 24a232 232 0 1 0 0 464 232 232 0 0 0 0-464zm0 52a180 180 0 1 1 0 360 180 180 0 0 1 0-360zm74.5 92.5c-35.6 0-53.4 30.1-53.4 30.1s-17.8-30.1-53.4-30.1c-17 0-49.3 13.7-49.3 57.3 0 73.9 102.7 148.6 102.7 148.6s102.7-74.7 102.7-148.6c0-41.9-32.2-57.3-49.3-57.3z\"/></svg>",
 "icons/tree/101-bow-arrow.svg":"<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 512 512\"><path fill=\"#fff8e6\" d=\"M331.734 20.443a4.421 4.421 0 0 0-1.802.327c-27.736 11.543-47.295 57.495-29.899 76.671 33.52 38.946 72.835 55.573 90.147 128.434 2.607 20.15 1.218 40.094 0 60.25-17.312 72.861-56.627 89.488-90.147 128.434-17.396 19.176 2.163 65.128 29.899 76.671 9.038 3.762 28.025-26.165 21.752-25.209-16.34 2.491-37.8-20.941-28.387-28.93 38.47-32.65 105.49-100.055 100.277-135.552-2.211-15.057-9.35-30.36-15.574-45.539 6.225-15.18 13.363-30.482 15.574-45.54 5.214-35.496-61.806-102.901-100.277-135.552-9.412-7.988 12.047-31.42 28.387-28.93 5.881.897-10.44-25.35-19.95-25.535zM152 24.23l-21.441 53.602L152 99.273l21.441-21.441zm-9 91.497v296.546l9-9 9 9V115.727l-2.637 2.636-6.363 6.364zm160 9.847v260.824l18-17.53V143.104zM152 428.727l-23 23v38.546l23-23 23 23v-38.546z\"/></svg>",
 "icons/tree/102-cross-shield.svg":"<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 512 512\"><path fill=\"#fff8e6\" d=\"M256 20c-64 96-128 88-192 104 0 256 64 320 192 368 128-48 192-112 192-368-64-16-128-8-192-104zm0 32a9 9 0 1 1 0 18 9 9 0 0 1 0-18zm.291 30.152a269.17 269.17 0 0 0 13.84 14.15c34.949 35.385 82.966 45.887 130.685 56.428 2.732 1.184 6.62.508 8.864 1.958-2.683 64.84-5.522 131.649-32.315 191.746-12.685 31.46-36.26 57.602-64.37 76.144-15.452 10.864-32.847 18.227-49.884 26.115-6.586 4.573-13.697-.448-20.242-2.46-43.648-17.847-84.444-48.619-105.056-92.266-29.065-62.018-32.949-131.823-35.815-199.393 57.423-8.808 112.578-27.8 152.441-70.418zM256 124l-27.512 68.78C211.228 189.067 190.45 182.15 160 172c0 32-16 48-32 64 0 16 64 32 80 32 13.173-8.782 22.72-15.138 30.646-19.1C234.19 277.441 218.65 337.35 192 364c32 16 48 32 64 48 16-16 32-32 64-48-26.65-26.65-42.19-86.559-46.646-115.1 7.926 3.962 17.473 10.318 30.646 19.1 16 0 80-16 80-32-16-16-32-32-32-64-30.45 10.15-51.228 17.068-68.488 20.78zm-172 8a9 9 0 1 1 0 18 9 9 0 0 1 0-18zm344 0a9 9 0 1 1 0 18 9 9 0 0 1 0-18zM96 282a9 9 0 1 1 0 18 9 9 0 0 1 0-18zm320 0a9 9 0 1 1 0 18 9 9 0 0 1 0-18zM160 410a9 9 0 1 1 0 18 9 9 0 0 1 0-18zm192 0a9 9 0 1 1 0 18 9 9 0 0 1 0-18zm-96 50a9 9 0 1 1 0 18 9 9 0 0 1 0-18z\"/></svg>",
 "icons/tree/103-arrow-wings.svg":"<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 512 512\"><path fill=\"#fff8e6\" d=\"M352.5 29.01l89.7 40.72 40.7 89.77V29.01zM184.1 63.92c-43.8.15-84.93 7.61-117.57 12.12-1.32.19-2.21.42-3.18.66 1.08.97 2.41 2.06 4.08 3.25 12.49 8.9 39.77 21.65 75.47 33.95l32 11-33.2 6.3c-11.7 2.3-18.6 5.6-20.3 7.2l-.4.4c.1 0 .3.3.6.7 1.5 2.4 7.1 7.2 15.9 11.9s20.7 9.7 35.1 14.5l29 9.6-29.6 7.6c-10.5 2.7-18.3 6.2-22.4 9.3-4.1 3-3.8 3.9-3.7 4.3.1.4 2.2 4 9.8 7.9 7.7 3.9 20 8 37.1 11.4l28.5 5.6-26.6 11.5c-13.4 5.7-17.2 12.7-17.9 18.2-.7 5.4 2.3 9.9 4.2 11h.1c-1-.5 2.6.4 8.4-.2.8-.1 1.8-.2 2.7-.3L342 111.9c-47-35.76-99.5-46.92-149.1-47.91-2.9-.06-5.9-.08-8.8-.07zm222.1 9.25L55.52 424.1l40.65-8.2-8.1 40.6L438.8 105.8l-10.2-22.46zM400 170L250.2 319.8c-.1.9-.2 1.9-.3 2.7-.6 5.8.3 9.4-.2 8.4v.1c1.1 1.9 5.6 4.9 11 4.2 5.5-.7 12.5-4.5 18.2-17.9l11.5-26.6 5.6 28.5c3.4 17.1 7.5 29.4 11.4 37.1 3.9 7.6 7.5 9.7 7.9 9.8.4.1 1.3.4 4.3-3.7 3.1-4.1 6.6-11.9 9.3-22.4l7.6-29.6 9.6 29c4.8 14.4 9.8 26.3 14.5 35.1 4.7 8.8 9.5 14.4 11.9 15.9.4.3.7.5.7.6l.4-.4c1.6-1.7 4.9-8.6 7.2-20.3l6.3-33.2 11 32c12.3 35.7 25 63.1 33.9 75.5 1.2 1.7 2.3 3 3.2 4.1.3-.9.5-1.8.7-3.2C445.8 374 469.8 261.6 400 170zM29.08 359l32.99 33 28.3-28.3zm119.22 62.7L120 450l33 33z\"/></svg>",
 "icons/tree/104-heart-plus.svg":"<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 512 512\"><path fill=\"#fff8e6\" d=\"M372.48 31.215c-77.65 0-116.48 65.73-116.48 65.73s-38.83-65.72-116.48-65.72c-37.14 0-107.77 33.72-107.77 125.13 0 161.24 224.25 324.43 224.25 324.43s224.25-163.19 224.25-324.43c0-91.42-70.63-125.13-107.77-125.14zm-145.492 115.02h60.698v79.415h79.238v60.7h-79.238v79.884h-60.698V286.35h-80.064v-60.7h80.064z\"/></svg>",
 "icons/tree/105-chest-armor.svg":"<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 512 512\"><path fill=\"#fff8e6\" d=\"M156.7 25.83L89 39.38c-.1 58.57-1.74 119.32-43.49 167.22C104.4 246.5 189 260.7 247 248.8v-99L108.3 88.22l7.4-16.44L256 134.2l140.3-62.42 7.4 16.44L265 149.8v99c58 11.9 142.6-2.3 201.5-42.2-41.8-47.9-43.4-108.65-43.5-167.22l-67.7-13.55c-12.9 13.88-20.6 28.15-32.9 40.53C308.9 79.78 289.5 89 256 89c-33.5 0-52.9-9.22-66.4-22.64-12.3-12.38-20-26.65-32.9-40.53zM53.88 232.9C75.96 281 96.07 336.6 102.7 392.8l65 22.8c4.2-52.7 28.2-104 63.7-146.1-55.1 6.3-122.7-5.8-177.52-36.6zm404.22 0c-54.8 30.8-122.4 42.9-177.5 36.6 35.5 42.1 59.5 93.4 63.7 146.1l65.2-22.9c6.6-56.8 26.6-111.8 48.6-159.8zM256 269c-40.5 43.1-67.7 97.9-70.7 152.7l61.7 21.6V336h18v107.3l61.7-21.6c-3.1-54.8-30.2-109.6-70.7-152.7zm151.7 143.4L297 451.1v18.8l110.2-44.1c.1-4.5.3-8.9.5-13.4zm-303.3.1c.3 4.5.4 8.9.5 13.4l110.1 44v-18.7l-110.6-38.7zM279 457.4l-23 8.1-23-8v19.6l23 9.2 23-9.2v-19.7z\"/></svg>",
 "icons/tree/106-regeneration.svg":"<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 512 512\"><path fill=\"#fff8e6\" d=\"M229.594 16c-73.58 4.91-128.97 66.775-128.97 142.344 0 18.565 3.507 36.337 9.907 52.594 6.526 16.573 14.974 35.78 81.72 99.062l19.47-11.375c-1.224-3.453-1.876-7.155-1.876-11.03 0-15.672 10.893-28.772 25.437-32.033v-22.75c-56.316-3.484-101.03-50.67-101.03-108.437 0-56.834 40.318-103.563 95.344-108.375zm12.75 137.313c-29.654 0-57.053 9.766-79.22 26.28 6.817 9.665 15.288 18.155 24.907 24.938 15.6-10.34 34.262-16.374 54.314-16.374 21.142 0 40.753 6.698 56.844 18.094 14.128-3.45 28.403-6.214 42.875-7.75-24.47-27.71-60.07-45.188-99.72-45.188zM355 209.093c-17.672.308-46.292 5.044-106.53 23.438v22.69c3.57.656 7.083 1.967 10.405 3.905 13.433 7.834 19.226 23.895 14.75 38.25l19.5 11.375c31.146-47.53 93.95-63.04 143.47-34.156 48.717 28.416 68.605 87.043 45.217 137.594 32.582-66.832 7.25-146.247-57.53-184.032-15.916-9.282-32.896-15.096-50.032-17.625-5.46-.805-11.217-1.576-19.25-1.436zm-239.47 36.813c-11.52 35.264-8.7 75.154 11.126 109.844 14.828 25.944 36.886 45.05 62.125 56.188 4.878-10.796 7.934-22.474 8.94-34.282-16.666-8.476-31.163-21.767-41.19-39.312-10.57-18.498-14.63-39.005-12.905-58.78-10.022-10.637-19.54-21.764-28.094-33.658zM375.19 273.5c-11.693 1.13-23.22 4.29-33.844 9.313 1.066 18.82-3.1 38.174-13.125 55.718-10.573 18.5-26.094 32.307-43.908 40.69-4.105 14.085-8.893 27.944-14.812 41.374 35.99-7.553 68.768-29.967 88.594-64.656 14.827-25.946 20.167-54.788 17.094-82.438zM267.25 308.844c-2.35 2.796-5.24 5.218-8.563 7.156-13.432 7.834-30.12 4.875-40.187-6.22l-19.47 11.345c25.173 51.015 7.052 113.74-42.468 142.625C107.844 492.166 47.638 480.238 16 434.5c40.998 61.92 121.75 79.472 186.53 41.688 15.916-9.282 29.36-21.24 40.095-34.97 10.946-13.994 23.187-30.992 44.063-121.03l-19.438-11.344z\"/></svg>",
 "icons/tree/107-castle.svg":"<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 512 512\"><path fill=\"#fff8e6\" d=\"M255.95 27.11L180.6 107.614l150.7 1.168-75.35-81.674h-.003zM25 109.895v68.01l19.412 25.99h71.06l19.528-26v-68h-14v15.995h-18v-15.994H89v15.995H71v-15.994H57v15.995H39v-15.994H25zm352 0v68l19.527 26h71.06L487 177.906v-68.01h-14v15.995h-18v-15.994h-14v15.995h-18v-15.994h-14v15.995h-18v-15.994h-14zm-176 15.877V260.89h110V126.63l-110-.857zm55 20.118c8 0 16 4 16 12v32h-32v-32c0-8 8-12 16-12zM41 221.897V484.89h78V221.897H41zm352 0V484.89h78V221.897h-78zM56 241.89c4 0 8 4 8 12v32H48v-32c0-8 4-12 8-12zm400 0c4 0 8 4 8 12v32h-16v-32c0-8 4-12 8-12zm-303 37v23h-16v183h87v-55c0-24 16-36 32-36s32 12 32 36v55h87v-183h-16v-23h-14v23h-18v-23h-14v23h-18v-23h-14v23h-18v-23h-14v23h-18v-23h-14v23h-18v-23h-14v23h-18v-23h-14zm-49 43c4 0 8 4 8 12v32H96v-32c0-8 4-12 8-12zm72 0c8 0 16 4 16 12v32h-32v-32c0-8 8-12 16-12zm80 0c8 0 16 4 16 12v32h-32v-32c0-8 8-12 16-12zm80 0c8 0 16 4 16 12v32h-32v-32c0-8 8-12 16-12zm72 0c4 0 8 4 8 12v32h-16v-32c0-8 4-12 8-12zm-352 64c4 0 8 4 8 12v32H48v-32c0-8 4-12 8-12zm400 0c4 0 8 4 8 12v32h-16v-32c0-8 4-12 8-12z\"/></svg>",
 "icons/tree/201-stone-wall.svg":"<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 512 512\"><path fill=\"#fff8e6\" d=\"M18.08 23l.1 18H494V23H18.08zM254.3 54.93L133 61.6l30.1 68.5 98.1-3.6-6.9-71.57zm115.9.28l-92.9.53 3 71.96 96.8-.9-6.9-71.59zM18.23 56.43l.35 74.67 72.27-2.4 24.35-72.27H18.23zM393 64.24l-.5 47.16 15.7 21.5 85.8-6.3V64.93l-101-.69zM120.8 84.68l-17.6 49.82 41.1-1-8.2-34.02-15.3-14.8zm354.7 56.02l-4 75.5 22.5-.6v-74.9h-18.5zm-25.7 3.5l-97.3 10.7L346 219l110.7-3.2-6.9-71.6zm-243.8.7l-4 75.5 126.1-3.9 7-71.1-129.1-.5zm-145.33 2.7l-3.9 75.5 126.13-3.9-6.9-71.6H60.67zm-42 1.5l.33 72.4 24.77-.8-6.9-71.6h-18.2zm278.93 84.3L276 277.2l2.1 42 128.7-1.9-7.6-79.7-101.6-4.2zm-40.2 1.4l-127.2 6 8 69.5 124.7 6.6-5.5-82.1zm236.6 3.1l-66.5 2.9-7.5 75.8 74-5.2v-73.5zm-474.89 7l.31 65.8 100.78-3.1-6.9-62.7H19.11zm470.29 81.2l-115.9 10.5-3.3 65 121.5-3.5-2.3-72zm-422.36 4.1l-47.52 2 .34 72.9 51.1-1.3-3.92-73.6zm17.84 0l3.98 68.5 138.64 9.6-3-78.1H84.88zm161.22 4.3l-5.5 69 107.5 5.4-1-73.5-101-.9zm185.4 81.1l-4 75.5 66.5-.6v-73.8l-62.5-1.1zm-9.8 1.2l-39 3.6 27.4 28 11.6-31.6zm-399.46 1.8l-2.13 40.6.16 34.8H145.4v-68.9l-46.56-2.5-18.4 14L68.56 421l-46.32-2.4zm247.96.3l-111.3 1.5 3.5 72.5 114.7-2.4-6.9-71.6zm101.2 4.3l-72.2 5.9-8.9 62.1 125.6.6-6.2-27-38.3-41.6z\"/></svg>",
 "icons/tree/202-crossed-swords.svg":"<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 512 512\"><path fill=\"#fff8e6\" d=\"M19.75 14.438c59.538 112.29 142.51 202.35 232.28 292.718l3.626 3.75.063-.062c21.827 21.93 44.04 43.923 66.405 66.25-18.856 14.813-38.974 28.2-59.938 40.312l28.532 28.53 68.717-68.717c42.337 27.636 76.286 63.646 104.094 105.81l28.064-28.06c-42.47-27.493-79.74-60.206-106.03-103.876l68.936-68.938-28.53-28.53c-11.115 21.853-24.413 42.015-39.47 60.593-43.852-43.8-86.462-85.842-130.125-125.47-.224-.203-.432-.422-.656-.625C183.624 122.75 108.515 63.91 19.75 14.437zm471.875 0c-83.038 46.28-154.122 100.78-221.97 161.156l22.814 21.562 56.81-56.812 13.22 13.187-56.438 56.44 24.594 23.186c61.802-66.92 117.6-136.92 160.97-218.72zm-329.53 125.906l200.56 200.53c-4.36 4.443-8.84 8.793-13.405 13.032L148.875 153.53l13.22-13.186zm-76.69 113.28l-28.5 28.532 68.907 68.906c-26.29 43.673-63.53 76.414-106 103.907l28.063 28.06c27.807-42.164 61.758-78.174 104.094-105.81l68.718 68.717 28.53-28.53c-20.962-12.113-41.08-25.5-59.937-40.313 17.865-17.83 35.61-35.433 53.157-52.97l-24.843-25.655-55.47 55.467c-4.565-4.238-9.014-8.62-13.374-13.062l55.844-55.844-24.53-25.374c-18.28 17.856-36.602 36.06-55.158 54.594-15.068-18.587-28.38-38.758-39.5-60.625z\"/></svg>",
 "icons/tree/203-speedometer.svg":"<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 512 512\"><path fill=\"#fff8e6\" d=\"M256 54.28c-124.603 0-226 101.398-226 226 0 47.864 14.975 92.293 40.465 128.876l29.79-19.86c-17.188-24.545-28.708-53.362-32.696-84.577H96v-18H66.115c-.07-2.14-.115-4.284-.115-6.44 0-45.378 15.816-86.97 42.236-119.598l17.4 17.4 12.727-12.727-18.133-18.132C152.735 114.057 197.335 92.8 247 90.498v29.22h18V90.5c49.665 2.302 94.265 23.56 126.77 56.725l-18.133 18.132 12.726 12.727 17.4-17.4c26.42 32.63 42.237 74.22 42.237 119.6 0 2.154-.044 4.3-.115 6.437H416v18h28.44c-3.987 31.214-15.507 60.03-32.694 84.575l29.79 19.86C467.025 372.574 482 328.146 482 280.282c0-124.602-101.397-226-226-226zm15.83 66.23a144 160 0 0 1 74.608 100.062l49.966-17.568a160 160 0 0 0-4.3-7.012l-5.135 5.153-30.368-30.29-5.76-5.746 7.85-7.874a160 160 0 0 0-86.862-36.726zm156.15 89.844l-175.332 60.6C240.505 272.618 231 283.155 231 295.72c0 13.7 11.3 25 25 25 6.77 0 12.95-2.764 17.473-7.208L427.98 210.354zm-16.513 32.322l-60.713 40.72a144 160 0 0 1-56.6 108.323h76.057a160 160 0 0 0 39.763-68.572H398.48v-52.515h17.022a160 160 0 0 0-4.035-27.957zM128 421.72v36h256v-36H128z\"/></svg>",
 "icons/tree/204-brick-wall.svg":"<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 512 512\"><path fill=\"#fff8e6\" d=\"M494 18.02l-101 .103V119h101zm-119 .12l-238 .247V119h238zm-256 .266L18 18.51V119h101zM18 137v110h229V137zm247 0v110h229V137zM18 265v110h101V265zm119 0v110h238V265zm256 0v110h101V265zM18 393v100.98l229-.236V393zm247 0v100.727l229-.237V393z\"/></svg>",
 "icons/tree/205-cannon.svg":"<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 512 512\"><path fill=\"#fff8e6\" d=\"M142.373 116.285l-15.92 9.79 19.223 31.257c-17.208 13.06-28.326 33.725-28.326 56.994 0 21.555 9.55 40.866 24.632 53.977l-71.76 92.16L20.66 379.69v17.828h71.834l73.588-95.78h8.22c-5.383 42.56 21.434 83.807 63.995 95.21 46.448 12.447 94.437-15.26 106.883-61.708 3.015-11.253 3.667-22.595 2.273-33.502h35.3v-30.61l109.858-7.968v-96.365l-286.655-21.91c-5.48-1.345-11.2-2.072-17.094-2.072-9.53 0-18.62 1.88-26.934 5.265l-19.553-31.793zM260.637 244.04c5.936-.01 11.978.757 17.998 2.37 36.692 9.832 58.323 47.3 48.492 83.992-9.832 36.692-47.3 58.326-83.992 48.494-36.692-9.83-58.326-47.3-48.494-83.992 7.99-29.812 34.222-49.684 63.46-50.814.843-.033 1.69-.05 2.537-.05zm3.633 19.747l-8.225 30.697-22.47-22.47-13.216 13.215 22.47 22.47-30.695 8.226 4.838 18.053 30.695-8.226-8.225 30.695 18.053 4.835 8.225-30.693 22.47 22.47 13.214-13.216-22.468-22.47 30.695-8.226-4.837-18.052-30.695 8.224 8.224-30.697-18.052-4.838z\"/></svg>",
 "icons/tree/206-bow-string.svg":"<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 512 512\"><path fill=\"#fff8e6\" d=\"M114.4 35.99l36.8 85.91c4 2.4 7.9 4.9 11.8 7.5V66.55c-16-11.07-32.2-21.32-48.6-30.56zM181 50.56V160c0 .2.7 2.4 3.4 4.9 2.7 2.5 6.9 5.1 10.9 6.7 3.2 1.3 5.9 1.7 7.7 1.8V64c0-.25-.7-2.39-3.4-4.92s-6.9-5.11-10.9-6.72c-3.2-1.26-5.9-1.69-7.7-1.8zm40 60.54v63.2c48.3 43.4 88.2 95.2 118.7 145 22.3 36.5 39.5 71.9 51.2 102.5 9.9 25.8 16 47.9 17.6 65.2h93.1c-3.4-15.2-13.9-41.6-31-72.9-21.2-38.8-52-85.9-89.7-134.6C336 221.7 281.2 161.7 221 111.1zm-38 74.7V486h18V191.5c-4.2-.3-8.3-1.5-12.3-3.1-1.9-.8-3.8-1.7-5.7-2.6z\"/></svg>",
 "icons/tree/207-frozen-block.svg":"<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 512 512\"><path fill=\"#fff8e6\" d=\"M258.625 30.75L25.345 126.5l.968.406v104.188l5.78 2.375 6.938 2.843 15.407 186.812 14.438-174.563 17.813 7.313v233.53h18.687v-198.25l13.063 120.095 13.5-123.813 22.312 201.125 21.22-196.218.093.03 11.125 115.22 10.25-106.438 57.968 23.78 3.53 1.44.377-.157 14.656 156.155 15.81-168.594 37.564-15.405v191.438h18.687V312.75l2.314-22.97 41.687-17.06 4.126 50.53v166.563h18.688V263.375l1.25-.5 11.78 105.97 12.938-116.095 8.688-3.563 20.97 188.157 22.967-206.125.282-.126V126.78l.686-.28-233.28-95.75zM472.53 134.47v84.06l-27.56 11.282h-.126v.063l-4.156 1.688L450.5 143.5l22.03-9.03zM77.19 147.78l13.187 5.407 9.406 86.688h-2.874L70.47 229.03l6.718-81.25zm304.125 24.126l6.625 81.25L350 268.72l8.875-87.626 22.438-9.188zm-237.188 3.344l20.97 8.625 8.436 87.438-38.155-15.657 8.75-80.406zm174.063 22.563l8.187 80.562-35.125 14.375 8.188-87.25 18.75-7.688zm-111.594 3.093l42.062 17.25 8.22 87.375-58.063-23.842 7.78-80.782z\"/></svg>",
 "icons/tree/208-magic-swirl.svg":"<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 512 512\"><path fill=\"#fff8e6\" d=\"M247.79 18.734C137.967 17.596 19.874 96.94 19.73 244.53l21.403-51.395c-9.485 72.28-7.75 147.236 38.79 202.502L38.2 377.355c39.24 69.774 126.333 90.976 200.855 92.51C124.11 429.9 67.87 342.277 63.912 246.492c-6.722-211.78 260.658-217.694 340.78-75.77-3.417-19.492-8.623-38.426-15.618-56.11 77.406 89.155 59.293 214.875-21.29 253.036-24.25 3.95-48.93 12.06-60.954 19-58.548 33.802-6.27 126.536 53.225 92.188 9.44-5.45 23.404-17.303 36.494-31.352 64.36-59.52 98.1-118.24 93.108-188.94-6.52 29.1-19.175 57.904-35.623 84.683 63.158-146.822 7.956-263.89-144.838-301.354 12.097 5.835 23.503 13.63 33.873 23.36-57.415-23.752-131.123-22.62-186.884 3.505 28.066-26.2 64.776-43.73 102.2-49.642-3.52-.205-7.054-.325-10.597-.362zm-19.74 160.202l-19.843 100.566c-2.958 3.81-5.64 6.852-9.033 9.94l-25.688-49.096-22.705 11.93 31.37 60.945c4.48 11.474 10.02 20.68 15.162 28.524 28.063 42.803 64.547 35.252 95.303 9.555l87.28-48.452-12.71-22.498-66.136 36.94c-1.517-3.154-3.266-6.552-5.056-9.51l67.818-64.96-17.54-18.695-66.47 63.762c-2.356-2.318-4.238-4.527-6.765-6.54l45.084-78.085-22.733-13.127-45.864 78.297c-3.79-1.31-7.72-2.2-11.595-2.745l15.656-81.896-25.533-4.854z\"/></svg>",
 "icons/tree/209-lightning-frequency.svg":"<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 512 512\"><path fill=\"#fff8e6\" d=\"M33.125 19.406L135.5 128.22l81-23.157 18.72-5.344-7.564 17.936-46.125 109.78 134.282-70 26.157-13.655L328.436 170 256.5 309.25l91.25-57.125 22.97-14.375-9.22 25.47-34.625 95.624 71-36.375 21.188-10.845L410.906 334l-33.937 93.063 45.124-6.688 4.53-.656 3.313 3.155 64.313 61.47-30.5-80.5 23.313-46.908-72.5 39.532 51.062-141.158-91.188 47.47 72.344-142.813-128.217 82.81L421.875 70.063 239.03 168.69l30.44-99.563-103.845 25.25-132.5-74.97zM18.155 30.78l77.876 108.25-31.124 75.532 94.125-46.78-98.905 166.812 190.25-99.656-101.03 185.406 140.25-79.063-46.94 102.22 106.5-53-45.655 92.28 86.5-14.467 93.47 31.562-63.158-60.344-56.125 8.314-15.53 2.312 5.374-14.75 31.158-85.437-70.907 36.31-21.124 10.814 8.094-22.313 33.47-92.436-97.22 60.875-28.938 18.092L224.22 331l74.06-143.344-131.06 68.313-22.97 12 10.03-23.908 48.626-115.687-67.75 19.375-5.5 1.563-3.875-4.157L18.157 30.78z\"/></svg>",
 "icons/tree/210-crystal-cluster.svg":"<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 512 512\"><path fill=\"#fff8e6\" d=\"M263.563 19.063l-53.875 59.562v90.063l-34.75-60.188-35.563-17.594-9.344 43.53 48.376 83.783-19.97-5.345-28.75 10.5 19.658 23.5 30.28 8.125-59.155 15.844-23.407 27.97 34.25 12.498 66.875-17.937-27.875 48.28 5.562 62.72 33.813-15.72v33.126l46.812 66.626 46.78-66.625v-72.81l21.626 68.092 35.875 27.344 13.564-43.03-32.688-102.97 42.875 11.5 26.876-13.78-17.78-20.22-64.595-17.312-.092-.25 82.25-22.03 21.125-24.064-31.97-16.406-73.656 19.75 39-67.594-3.562-55.25-58.844 18.97V78.624l-39.717-59.563zm-5.72 109.562l22.438 115.03 39.876 12.032-39.875 12.032-22.436 115.03-22.375-114.53-41.595-12.533 41.594-12.53 22.374-114.532z\"/></svg>",
 "icons/tree/211-vortex.svg":"<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 512 512\"><path fill=\"#fff8e6\" d=\"M19.188 17.5v152.063C66.86 258.63 151.98 320.656 248.28 341.092c7.287 2.303 15.034 3.563 23.064 3.563 6.747 0 13.288-.884 19.53-2.53-47.547 33.525-105.556 53.155-168.187 53.155-36.77 0-71.258-7.8-103.5-20.342v35.625c39.863 9.25 78.667 13.034 114.188 10.812 22.572-1.413 43.213-4.7 63.063-10.53-45.634 33.337-107.435 50.03-177.25 49.686v29.44c6.82.457 13.417.874 20.343.874 132.277 0 245.515-77.08 300.283-188.28.174-.357.357-.708.53-1.064.236-.48.463-.953.688-1.438-.046.417-.076.835-.124 1.25-7.255 62.57-34.964 122.59-82.937 170.563-7.697 7.696-15.647 14.944-23.94 21.594h104.595c28.33-57.514 37.687-120.485 29.125-180.72-3.284-23.093-8.64-45.25-16.938-67.188 53.172 71.838 78.54 160.38 71.47 247.907h73.374C492.68 363.235 416.173 252.043 305.406 199c-.273-.13-.538-.276-.812-.406-1.12-.54-2.227-1.045-3.375-1.53-.6-.278-1.183-.573-1.783-.845.102.086.21.16.313.25-4.324-1.73-8.834-3.08-13.5-4 61.317-7.77 125.604 3.935 183.25 37.218 8.896 5.135 17.562 10.86 25.656 16.78v-94.655c-22.682-5.175-45.22-7.668-68.125-7.97-66.77-.874-133.078 18.29-189.186 54.876-9.19 4.476-17.36 10.758-24.063 18.343 24.015-56.973 66.21-107.004 123.69-140.188 49.576-28.623 104.276-41.016 157.686-39V17.5h-118.78c-41.383 17.778-79.457 43.683-111.282 75.656 16.34-27.53 36.19-52.736 58.594-75.656h-42.032c-60.804 67.31-91.872 156.46-87 245.656-.093 1.544-.156 3.09-.156 4.656 0 14.815 4.25 28.65 11.563 40.407-47.44-37.913-83.766-90.83-100.625-153.75-12.45-46.46-12.248-92.975-2.657-136.97H19.188zm252.156 192.188c32.223 0 58.156 25.902 58.156 58.125 0 32.222-25.933 58.156-58.156 58.156-11.938 0-23.007-3.57-32.22-9.69 6.202 3.168 13.23 4.97 20.72 4.97 25.67 0 46.438-20.802 46.437-46.47.003-23.096-16.51-42.202-38.592-45.81 10.03 6.777 17 18.396 17 31.405 0 20.813-17.123 37.313-37.938 37.313-13.864 0-25.89-7.378-32.438-18.532-.72-3.67-1.125-7.457-1.125-11.344 0-32.223 25.934-58.125 58.157-58.125z\"/></svg>",
 "icons/tree/212-beams-aura.svg":"<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 512 512\"><path fill=\"#fff8e6\" d=\"M263.594 20.625c-13.394 0-25.824 7.217-35.47 20.188-9.644 12.97-15.968 31.547-15.968 52.25 0 20.702 6.324 39.248 15.97 52.218 9.644 12.972 22.074 20.19 35.468 20.19 13.393 0 25.855-7.218 35.5-20.19 9.645-12.97 15.97-31.516 15.97-52.218-.002-20.702-6.325-39.28-15.97-52.25-9.645-12.97-22.107-20.187-35.5-20.187zM153.188 25l-16.563 8.625 60.5 116.063c2.778-1.51 5.673-2.87 8.72-4.032-7.715-13.314-12.578-29.542-13.845-46.187L153.187 25zM374 25l-39.313 75.438c-1.316 15.668-5.802 31.003-12.843 43.78 3.2 1.052 6.26 2.264 9.187 3.657l59.564-114.25L374 25zM102.687 64.844l-13.874 12.53 84.124 93.19c3.88-4.996 8.217-9.51 13.063-13.44l-83.313-92.28zm321.844 0l-81.467 90.22c4.357 3.202 8.283 6.853 11.78 10.874.59.677 1.185 1.366 1.75 2.062l81.813-90.625-13.875-12.53zM63.064 117.688L53 133.438l103.875 66.406c2.283-5.967 4.938-11.697 7.97-17.063L63.062 117.688zm401.093 0l-98.875 63.25c3.01 5.416 5.56 11.208 7.72 17.25l101.22-64.75-10.064-15.75zm-153.28 42.78c-12.165 14.36-28.78 23.688-47.282 23.688-18.056 0-34.3-8.885-46.375-22.656-25.124 6.894-38.6 27.533-46.94 57.344-8.19 29.287-9.914 66.253-10.155 101.562h26l-3.5-67.72 18.688-.936 4.125 80 11.218 163.78h38V362.97h18.688v132.56h40.812l9.97-164.467 4.093-79.313 18.655.938-3.5 67.718h23.813c-.02-35.714-.425-73.276-7.844-102.812-4.032-16.05-10.072-29.544-18.625-39.375-7.528-8.652-16.887-14.755-29.845-17.75zM36.968 180.032l-5.314 17.907 116.28 34.532c1.187-6.24 2.613-12.345 4.25-18.25L36.97 180.03zm453.28 0l-112.688 33.44c1.485 5.964 2.715 12.113 3.72 18.405l114.28-33.938-5.312-17.906zM26.22 247.688v18.688h117.218c.54-6.298 1.224-12.532 2.062-18.688H26.22zm357.124 0c.645 6.16 1.106 12.402 1.47 18.688h116.155v-18.688H383.343zm-241.03 35.594L31.654 316.126l5.313 17.938 104.593-31.032c.148-6.562.41-13.16.75-19.75zm243.217.19c.185 6.568.27 13.104.314 19.624l104.406 30.97 5.313-17.94L385.53 283.47zm-244.186 40.686L53 380.656l10.063 15.72 89.562-57.282h-11.313v-9.344c0-1.844.026-3.733.032-5.594zm244.562.03v14.908h-11.312l89.562 57.28 10.063-15.718-88.314-56.47zm-208.97 14.908L88.814 436.72l13.876 12.53 85.562-94.78-1.063-15.376h-10.25zm165.44 0l-1.095 17.937 83.25 92.22 13.876-12.53-88.125-97.626h-7.905zm-152.5 39.156l-53.25 102.188 16.56 8.656 39.158-75.125-2.47-35.72zm149.843 4.594l-2.19 36.25 36.47 70 16.594-8.656-50.875-97.594z\"/></svg>",
 "icons/tree/213-divided-square.svg":"<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 512 512\"><path fill=\"#fff8e6\" d=\"M247.196 26l-104.38 104.358 104.38 104.391V26zm17.608 0v208.75l104.39-104.392L264.805 26zm116.838 116.805L277.25 247.196H486l-104.358-104.39zm-251.284.011L26 247.196h208.75l-104.392-104.38zM26 264.804l104.358 104.39 104.391-104.39H26zm251.25 0l104.392 104.38L486 264.804H277.25zm-30.054 12.447L142.782 381.64 247.196 486V277.25zm17.608 0V486l104.358-104.358L264.804 277.25z\"/></svg>",
 "icons/tree/214-watchtower.svg":"<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 512 512\"><path fill=\"#fff8e6\" d=\"M256 32l-96 48h23v71h-32v50h30.945L155.36 440.244l-.653.477.522.72-4.175 37.566-.994 8.945 17.89 1.99.995-8.946L171.61 457h168.78l2.665 23.994.994 8.945 17.89-1.99-.995-8.944-4.174-37.567.523-.72-.654-.476L330.054 201H361v-50h-32V80h23l-96-48zm-48 64h32v48h-32V96zm64 0h32v48h-32V96zm-103 73h14v14h-14v-14zm32 0h14v14h-14v-14zm32 0h14v14h-14v-14zm32 0h14v14h-14v-14zm32 0h14v14h-14v-14zm32 0h14v14h-14v-14zm-113.328 32h80.656L256 236.848 215.672 201zm-16.65 9.283L240.33 247h-45.385l4.08-36.717zm113.955 0l4.08 36.717h-45.385l41.305-36.717zM192.945 265h31.383l-34.822 30.953 3.44-30.953zm58.477 0h9.156l51.75 46H199.672l51.75-46zm36.25 0h31.383l3.44 30.953L287.67 265zm-83.994 64h104.644L256 367.053 203.678 329zm-18.8 8.586L236.323 375h-55.6l4.157-37.414zm142.243 0L331.278 375h-55.6l51.444-37.414zM178.724 393h41.6l-45.26 32.914 3.66-32.914zm72.205 0h10.144l63.25 46H187.678l63.25-46zm40.75 0h41.6l3.658 32.914L291.678 393z\"/></svg>",
 "icons/tree/215-click.svg":"<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 512 512\"><path fill=\"#fff8e6\" d=\"M459.15 269.75a133.197 133.197 0 0 1-55.862 179.975l-42.782 22.541-10.52 5.533a71.277 71.277 0 0 1-62.966 1.685l-167.077-71.38 15.733-46.676 99.363 19.194-51.458-97.78-82.843-157.411 40.357-21.232 82.844 157.457 19.934-10.485-36.521-69.445 40.335-21.22 36.52 69.445 19.935-10.485-28.2-53.598 40.358-21.232 28.2 53.598 19.945-10.576-19.354-36.886 40.346-21.174 19.354 36.885 54.348 103.301zM73.268 146.674a60.03 60.03 0 0 1 42.361-102.459 60.098 60.098 0 0 1 56.58 80.169l10.588 20.013A78.29 78.29 0 0 0 115.708 26a78.233 78.233 0 0 0-5.635 156.262L99.428 162.02a59.688 59.688 0 0 1-26.16-15.346z\"/></svg>",
 "icons/tree/301-biceps.svg":"<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 512 512\"><path fill=\"#fff8e6\" d=\"M211.832 39.06c-15.022 15.31-15.894 22.83-23.473 43.903 2.69 9.14 5.154 16.927 9.148 25.117 5.158.283 10.765.47 15.342.43-6.11-10.208-8.276-19.32-4.733-35.274 4.3 19.05 12.847 29.993 21.203 34.332 3.032-.334 5.957-.714 8.776-1.146-6.255-10.337-8.494-19.47-4.914-35.588 3.897 17.27 11.287 27.876 18.86 32.94 4.658-1.043 9.283-2.243 13.927-3.534-5.517-9.69-7.36-18.692-3.97-33.957 3.357 14.876 9.307 24.81 15.732 30.516 5.095-1.57 9.296-2.898 13.852-4.347-.685-5.782-.416-12.187 1.064-19.115l1.883-8.8 17.603 3.76-1.88 8.804c-3.636 17.008 1.324 24.42 7.306 28.666 5.98 4.244 14.69 3.46 16.03 2.6l7.576-4.86 9.72 15.15c-3.857 2.34-7.9 5.44-11.822 7.06 18.65 27.678 32.183 61.465 24.756 93.55-2.365 9.474-6.03 18.243-11.715 24.986 12.725 12.13 21.215 22.026 31.032 34.5-3.713-2.387-7.586-4.844-11.692-7.37-11.397-7.01-23.832-14.214-34.98-19.802-16.012-7.8-31.367-18.205-47.73-20.523-22.552-2.967-46.27 4.797-73.32 21.06 7.872 8.72 13.282 15.474 20.312 24.288-6.98-4.338-14.652-9.07-23.16-14.23-32.554-17.48-65.39-48.227-100.438-49.99-30.56-1.092-59.952 14.955-89.677 38.568L18 254.293V494h31.963c45.184-17.437 80.287-57.654 97.03-94.52l.25-.564.325-.52c9.463-15.252 11.148-29.688 16.79-44.732 5.645-15.044 16.907-29.718 41.884-38.756 4.353-2.16 5.07-1.415 8.633 1.395 30.468 24.01 57.29 32.02 83.24 32.35 32.61-1.557 58.442-9.882 85.682-19.38-3.966 3.528-8.77 7.21-13.986 10.762-15.323 10.436-34.217 19.928-46.304 24.8-14.716 2.006-28.36 2.416-41.967.616-9.96 12.09-25.574 20.358-37.35 26.673 63.92 14.023 115.88.91 167.386-22.896-9.522-1.817-19.008-3.692-27.994-5.42 31.634-4.422 64.984-3.766 94.705-3.53 4.084-.02 7.213-.453 8.7-.886 14.167-51.072-4.095-97.893-34.294-145.216-30.263-47.425-72.18-94.107-101.896-143.04-21.1-17.257-48.6-31.455-77.522-46.175-20.386 4.25-41.026 9.336-61.443 14.1zm85.385 70.49c-11.678 3.6-23.71 7.425-33.852 10.012 2.527 4.93 3.735 10.664 3.395 16.202 11.028.877 21.082-2.018 28.965-6.356 4.845-2.666 8.74-6.048 11.414-8.96-3.854-2.735-7.26-6.41-9.923-10.9zm-54.213 14.698c-11.76 1.143-24.59 2.362-35.06 2.236 2.39 4.772 3.78 12.067 8.51 14.84 11.18 1.164 20.6 1.997 29.91-1.746 5.435-3.214 1.818-15.058-3.36-15.33zm-34.98 209.332c-17.593 7.233-22.586 15.14-26.813 26.406-3.998 10.66-6.227 25.076-14.48 41.014 32.29-6.38 69.625-21.23 93.852-40.088-17.017-5.098-34.553-13.852-52.557-27.332zm9.318 71.385c-18.723 7.237-40.836 16.144-59.696 14.062C143.774 446.68 124.012 474.03 91.762 494h84.68c21.564-29.798 38.067-56.575 40.9-89.035z\"/></svg>",
 "icons/tree/302-roman-shield.svg":"<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 512 512\"><path fill=\"#fff8e6\" d=\"M256 20c-52 0-104 4-160 12-16.432 224-16 224 0 448 112 16 208 16 320 0 16-224 16-224 0-448-56-8-108-12-160-12zm0 12l16 16h-7v151h18.184l25.234-37.854L275.27 128l32.003-32-32.002-32L297.6 41.676l-5.143-5.143h22.627V59.16l-4.758-4.758L300.727 64l32.002 32-32.003 32 30.855 30.854-25.873 38.808c44.373-18.947 68.128-73.205 53.56-131.478l-6.61-26.432 21.053 17.293c21.43 17.606 36.194 44.522 42.748 72.883 6.555 28.36 4.962 58.503-8.628 82.506-9.45 16.688-24.175 26.49-41.7 31.257-5.4 1.47-11.08 2.536-17.058 3.31H416v18h-66.926c5.978.774 11.657 1.84 17.057 3.31 17.527 4.766 32.253 14.568 41.702 31.256 13.59 24.003 15.183 54.145 8.63 82.506-6.555 28.36-21.318 55.277-42.75 72.883l-21.052 17.293 6.61-26.432c14.568-58.273-9.187-112.53-53.56-131.478l25.872 38.808L300.727 384l32.002 32-32.003 32 9.597 9.598 4.758-4.758v22.627h-22.627l5.143-5.143L275.27 448l32.003-32-32.002-32 33.148-33.146L283.184 313H265v151h7l-16 16-16-16h7V313h-18.184l-25.234 37.854L236.73 384l-32.003 32 32.002 32-22.328 22.324 5.143 5.143h-22.627V452.84l4.758 4.758 9.597-9.598-32.002-32 32.003-32-30.855-30.854 25.873-38.808c-44.373 18.947-68.128 73.205-53.56 131.478l6.61 26.432-21.053-17.293c-21.43-17.606-36.194-44.522-42.748-72.883-6.555-28.36-4.962-58.503 8.628-82.506 9.45-16.688 24.175-26.49 41.7-31.257 5.4-1.47 11.08-2.536 17.058-3.31H96v-18h66.926c-5.978-.774-11.657-1.84-17.057-3.31-17.527-4.766-32.253-14.568-41.702-31.256-13.59-24.003-15.183-54.145-8.63-82.506 6.555-28.36 21.318-55.277 42.75-72.883l21.052-17.293-6.61 26.432c-14.568 58.273 9.187 112.53 53.56 131.478l-25.872-38.808L211.273 128 179.27 96l32.003-32-9.597-9.598-4.758 4.758V36.533h22.627l-5.143 5.143L236.73 64l-32.003 32 32.002 32-33.148 33.146L228.816 199H247V48h-7l16-16zM130.822 92.42c-8.118 12.284-14.306 26.675-17.746 41.56-5.764 24.943-3.88 50.8 6.756 69.586 7.17 12.664 16.443 18.86 30.762 22.756 12.425 3.38 28.78 4.365 48.406 4.58v-16.94c-44.835-19.294-70.83-67.72-68.178-121.542zm250.356 0c2.652 53.823-23.343 102.248-68.178 121.543v16.94c19.625-.216 35.98-1.2 48.406-4.58 14.32-3.896 23.592-10.093 30.762-22.757 10.636-18.785 12.52-44.643 6.756-69.586-3.44-14.885-9.628-29.276-17.746-41.56zM217 217v26.412c4.057-12.462 13.95-22.355 26.412-26.412H217zm51.588 0c12.462 4.057 22.355 13.95 26.412 26.412V217h-26.412zM256 233c-12.81 0-23 10.19-23 23s10.19 23 23 23 23-10.19 23-23-10.19-23-23-23zm-39 35.588V295h26.412c-12.462-4.057-22.355-13.95-26.412-26.412zm78 0c-4.057 12.462-13.95 22.355-26.412 26.412H295v-26.412zm-96 12.51c-19.625.215-35.98 1.2-48.406 4.58-14.32 3.895-23.592 10.092-30.762 22.756-10.636 18.785-12.52 44.643-6.756 69.586 3.44 14.885 9.628 29.276 17.746 41.56-2.652-53.823 23.343-102.248 68.178-121.543v-16.94zm114 0v16.94c44.835 19.294 70.83 67.72 68.178 121.542 8.118-12.284 14.306-26.675 17.746-41.56 5.764-24.943 3.88-50.8-6.756-69.586-7.17-12.664-16.443-18.86-30.762-22.756-12.425-3.38-28.78-4.365-48.406-4.58z\"/></svg>",
 "icons/tree/303-archer.svg":"<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 512 512\"><path fill=\"#fff8e6\" d=\"M341 25.97c-25.5 42.42-21.2 82.13-10.9 117.13 10.3 35.1 25.6 66.5 25.6 95.5h.1c6.3-1.4 12.1-1.9 17.9-.9-.3-34.7-16.8-67-26.4-99.6-9.7-33-13.4-65.29 9.1-102.87zm-33.3 36.27L154.2 227.7c7.6 0 15.6.9 23.2 2.9 7.2-2.9 13.8-8 19.3-15.1 4.1-5.3 7.5-11.6 10-18.7L304 91.96c.1-9.68 1.2-19.6 3.7-29.72zM164.2 107.1c-12.3 0-23.7 6.3-32.5 17.6s-14.5 27.4-14.5 45.4 5.7 34.1 14.5 45.4c1.4 1.8 2.9 3.5 4.4 5l70.9-76.3c-2.5-7.4-6.1-14-10.3-19.5-8.8-11.3-20.2-17.6-32.5-17.6zm264.5 119.5v19h-34c5.9 4.9 9 11.3 10.2 18h23.8v19l64-28zm-225.2 19c1.4 2 2.5 4.3 3.3 6.8.8 2.4.5 5.1-.2 6.7-.7 1.9-1.8 3.1-3.2 4.5h131.5c.1-.2.1-.4.1-.6 1.9-8.2 2.5-12.6 8-17.4zm-58.3.5c-8.5 1.3-14.4 4.5-21 6.7l-74.48-1c-23.01-.1-31.67 34.4-7.93 35.4 16.14.3 27.69-2 39.55-4 11.86-2 24.16-3.8 39.56-1.3 9.3 2.2 18.1 7.4 25.3 12 8.7 2.2 17.5 2 23.8.2 5.7-1.6 8.7-4.1 9.9-6.1-5-7.6-12.3-14.2-9.6-22.3 3-6.4 9.5-9.1 15-12.1.1 0 .2-.1.3-.1-2.6-1.9-6.4-3.8-11.3-5.1-10.2-2.3-19.5-3.2-29.1-2.3zm209 13.7c.9-1-.8 1.7-1.3 5.7-.6 4-.8 9.2-.4 14.4 1.3 6.9.7 16.2 6.2 21.4 6.5 4.1 24.2 5.1 27.2-1.2 1.3-12.3 4.1-23.5.8-35.2-.8-3-1.9-4.3-2.2-4.5-8.6-4.6-22.7-8.8-30.3-.6zm-19.7 21.1c-51 .9-87.9.2-137.8.6 5.7 15.3-9.3 26.3-21.9 29.9-.1 0-.2 0-.3.1l130.8 171c-1.4-9.8-1.5-19.3-.9-28.6l-84.2-110.1c.7-14.3 0-25.5-.9-39.3 40.6 2.7 82.7 1.5 119.6-1.7-2.5-7-3.9-15-4.4-21.6zM112.9 299c-12.5 41.7-2.7 92.3-7.3 138v-.2L101 494h121.1l-16.7-63.3c3.5-12.9 6.8-26.4 8.9-37.6l-61.1-79.9c-17.7-.3-25.6-12.5-40.3-14.2zm242.8 21.2c-.6 28.6-15.5 59.4-25.6 93.9-7.2 24.5-11.5 51.4-4.6 79.9h18.4c-7.7-26.2-3.8-50.4 3.4-74.9 9.3-31.5 25-62.8 26.3-96.1-6 .3-12.2-.5-17.9-2.8z\"/></svg>",
 "icons/tree/304-archery-target.svg":"<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 512 512\"><path fill=\"#fff8e6\" d=\"M226.063 24.22l-9.782 32.624c12.992-2.652 26.423-4.032 40.19-4.032 10.475 0 20.766.82 30.81 2.376l-9.405-30.97h-51.813zm30.406 48.843c-99.627 0-180.19 80.53-180.19 180.156 0 99.624 80.563 180.155 180.19 180.155 99.624 0 180.155-80.53 180.155-180.156 0-99.627-80.53-180.157-180.156-180.157zm0 41.687c76.482 0 138.467 61.985 138.467 138.47 0 76.482-61.985 138.5-138.468 138.5-76.485 0-138.5-62.018-138.5-138.5 0-76.485 62.015-138.47 138.5-138.47zm-.033 38.938c-54.96 0-99.53 44.54-99.53 99.5s44.57 99.5 99.53 99.5 99.5-44.54 99.5-99.5-44.54-99.5-99.5-99.5zm.032 39.687c33.052 0 59.842 26.79 59.842 59.844 0 33.052-26.79 59.843-59.843 59.843-33.055 0-59.845-26.79-59.845-59.844 0-33.055 26.79-59.845 59.844-59.845zm0 30.906c-15.993 0-28.97 12.947-28.97 28.94 0 15.99 12.977 28.968 28.97 28.968 15.99 0 28.936-12.977 28.936-28.97 0-15.99-12.945-28.937-28.937-28.937zM114.905 395l-27.844 92.875h46.876l20.28-62.313c-14.35-8.54-27.56-18.833-39.312-30.562zm277.188 5.688c-11.982 11.026-25.324 20.595-39.72 28.468l19.25 58.72h46.907l-26.436-87.188zm-165.03 50.78v36.407h52.092v-35.53c-7.45.84-15.015 1.28-22.687 1.28-9.99 0-19.81-.74-29.408-2.156z\"/></svg>",
 "icons/tree/305-wizard-staff.svg":"<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 512 512\"><path fill=\"#fff8e6\" d=\"M335.656 19.53c-24.51.093-48.993 5.235-71.062 15.626-22.46 10.577-43.112 34.202-58.375 62.563-15.264 28.36-25.182 61.262-27.69 88.75-7.487 82.112-51.926 155.352-159.78 252.56l-.188 21.44C89.216 403.443 139.915 346.632 176.313 290l.063.03c-9.293 32.473-22.623 63.18-43.594 87.97-31.47 35.584-69.222 71.1-114.468 106.53l-.062 8.25 25 .064h.47l1.28-1.156c24.405-16.498 48.607-31.488 72.594-41.5l.187.187-46.436 42.5 28.937.063c48.372-41.685 94.714-90.58 129.626-137 33.587-44.658 56.02-87.312 60.688-116.844-1.268-2.32-2.552-4.628-3.656-7.094-18.833-42.06-4.273-96.424 40.218-116.063 32.73-14.45 74.854-3.165 90.438 31.344.15.333.324.634.47.97 13.302 24.062 6.175 49.48-9.345 61.97-7.866 6.328-18.442 9.528-28.75 6.56-10.31-2.966-19.043-11.772-24.5-25.124l17.28-7.062c3.992 9.764 8.667 13.15 12.375 14.22 3.708 1.066 7.767.148 11.875-3.158 8.216-6.61 14.282-21.91 4.406-39.03l-.28-.47-.22-.5c-10.7-24.82-41.96-33.333-66.22-22.625-34.063 15.037-45.594 58.052-30.686 91.345 20.527 45.846 77.97 61.177 122.375 40.875 60.157-27.5 80.13-103.328 53.094-161.813-24.737-53.503-81.41-82.484-138.908-83.843-1.633-.04-3.272-.07-4.906-.063zm-25.75 26.72c3.238.035 6.363.348 9.406.906 10.343 1.898 19.946 6.753 29.032 13.25-30.623-5.437-58.324 4.612-80.78 24.782-22.44 20.152-39.16 50.59-45.783 84.718-4.655-11.358-7.166-21.462-6.686-31.72.296-6.343 1.715-12.956 4.78-20.217 9.094-18.016 21.032-33.946 35.22-46.69 7.824-7.026 16.39-13.07 25.53-17.905 10.932-5.212 20.522-7.22 29.282-7.125zm122.938 62.313c22.583 13.167 34.365 41.86 32.937 70.656-.564 11.395-3.466 22.975-8.905 33.624-12.48 18.937-35.53 25.51-49.97 20.875l-.092-.25c27.943-10.365 39.18-32.377 40.312-55.19.124-2.5.115-4.994-.03-7.468 1.447-13.31-.412-28.793-5.47-43.437-2.244-6.496-5.15-12.89-8.844-18.72l.064-.093zm-135.563 1.312c-20.97 19.342-29.406 35.252-33.25 51.25-3.848 16.023-2.788 32.84-2.905 52.875-.14 23.79-2.56 51.542-18.438 85.688-.005.012-.025.018-.03.03-21.095 26.753-45.276 52.25-68.907 67.376l-.063-.03c64.195-71.545 68.527-114.792 68.75-153.19.112-19.197-1.253-37.594 3.438-57.124.57-2.37 1.233-4.742 2-7.125h.03c8.098-17.036 16.572-26.058 25.47-31.563 7.18-4.44 15.035-6.697 23.906-8.187z\"/></svg>",
 "icons/tree/306-hooded-assassin.svg":"<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 512 512\"><path fill=\"#fff8e6\" d=\"M332.031 66.13c-28.807-.01-55.439 14.149-67.88 40.65 20.79 1.744 16 55.07 16 55.07-11.814 16.687-24.73 33.186-36.589 50.146 0 0-99.046 132.283-178.378 168.025-28.049 22.593-33.305 36.532-44.137 52.649-4.877 9.54 9.257 14.324 11.701 13.2 22.726-10.461 25.176-20.866 47.07-35.675 12.805-5.026 23.839-15.9 31.854-11.049 34.962 20.86 107.556 44.28 118.271 38.706 17.857-9.263-5.78-43.585 16.174-89.057 31.97-3.352 58.916-.885 88.332-12.094 3.483 50.279 10.106 54.59 6.766 107.092l71.2 1.045.698-14.61-41.814-11.105c11.528-56.054 11.816-78.996 4.672-127.996-.956-6.622-53.746-8.275-81.012-3.79 24.449-24.202 40.274-45.24 47.506-68.44l.027.189c7.637 15.923 30.083 33.958 35.336 37.125 27.704 11.048 38.214 7.982 62.955 3.887 4.907-.784 27.47 24.537 44.807 9.597 2.642-20.238 16.522-20.369-4.938-32.71-4.847-2.73-27.063 7.462-31.418 6.898-20.21-2.481-30.954-5.211-58.45-12.703-10.23-13.187-32.676-56.136-55.43-59.744 6.535-14.15 28.226-53.108 73.664-66.237-20.943-26.54-49.925-39.057-76.987-39.068zm82.405 46.722c-46.658 19.516-58.266 50.4-58.266 50.4l9.916 7.644s9.646-4.765 48.35-58.044zm23.04 160.005l-4.658 11.418c5.233-.083 10.425.47 15.328 1.608-12.774 30.856-23.938 59.635-28.181 93.094l-.908 7.558 4.863-5.889c20.805-25.671 32.303-55.25 44.95-85.78 4.203 2.656 8.24 5.885 12.071 9.35l4.78-11.374-20.518-8.526-31.767 66.579 24.062-69.713-20.021-8.325z\"/></svg>",
 "icons/tree/307-mounted-knight.svg":"<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 512 512\"><path fill=\"#fff8e6\" d=\"M222.776 64.76a16.1 16.1 0 0 1 4.22.56c8.45 2.29 13.88 11.15 14.57 22l-25.78 6 21.89 13.86c-4.93 10.47-13.67 17.3-22.34 17.3a16.1 16.1 0 0 1-4.22-.56c-11.68-3.16-17.59-18.85-13.2-35 3.87-14.26 14.43-24.16 24.86-24.16zm-20.29-9.44a38.78 38.78 0 0 1 9.18-4.65c-5.47-4.23-12.06-8.82-15.9-9.73-27.8-6.55-28.34 34.41-49.08 15.35 16.77 30.56 35.36-12.18 55.8-.96zm54 115.56c-6.437-14.24-23.208-20.557-37.44-14.1l23.34 51.55c14.246-6.438 20.57-23.21 14.12-37.45zm-69.52 35l-21.72-6.66-60.94 31 7.16 14.07zm29.88-65.41h-1.53c-2.836.002-5.66-.37-8.4-1.11a32.64 32.64 0 0 1-14.27-8.23l-19.49 53.78 47.69 14.63-10.68-23.59-14-2.64 9.69-7-8.01-17.51s17.52-7.83 19-8.33zm-132.65 143c-64.72-46.18 42-97.32-47.05-105.87 59.27 26.57-49.43 44.81-10.25 97.71 7.49 10.11 34.76 24.95 49.64 32.56a78.51 78.51 0 0 1 7.7-24.38zm132.79-63.26l2.31-4.42-10.29-3.15-49.91 25.39 68.65 26.47-48.34 40.09 40.63 26.55-6.5-23.93 45.41-49zm13.73-82c4.898.003 9.76.82 14.39 2.42l41.79-21.22a184.67 184.67 0 0 0-35.66-3.51c-5.68 11-14.35 19-24.17 22.51 1.21-.09 2.43-.16 3.65-.16zm182 124.37h-4.15c-5.37 0-11.36-.21-17.77-.63l12.66 18 25-7.33s-1.13-4.55-2.74-11.23a82.78 82.78 0 0 1-13.04 1.23zm-138.97-46.37c13.84-22.89 46.76-66.73 96-66.73 16.79 0 35.49 5.1 56 17.86l-11 19.83.21 21.93c-.43 3.25 3.4 21 7.08 36.9-6.65 1.15-23 1-43.18-1l-5.68-8.1c-16.16-9.55-28.75-15.76-28.75-15.76s.91 7.77 1.22 19.23c-23.06-4.18-46.85-10.67-64.84-20.13a81.992 81.992 0 0 1-7.06-4.03zm120.1-18.38c0 4.678 5.655 7.02 8.963 3.712 3.306-3.307.964-8.962-3.714-8.962a5.25 5.25 0 0 0-5.25 5.25zm-132.64-47.42a44.15 44.15 0 0 1 9.43 12.91l223.21-123.4v-9.4zm76.17 154.12c5.64-14.72 7.68-32.58 8.2-48a325.89 325.89 0 0 1-49-12.25 151.31 151.31 0 0 1-30.12-13.81l13.78 96.66-129 17.14-10.39-87.05c-4.26 1.77-8.45 3.64-12.54 5.64-58.81 28.68-29.46 96.18-29.46 96.18l-25 49.21 30.11 54.35v18.81h33.9l-15.74-22.83-14.48-52.57 48.87-46.4c27.89 1.26 102.44-11.49 134.52-17l83 4.55 22.88 29.29-16.85 12.55 29.55 13.9 9.37-18.45-19.23-49.28zm-51.22-131.12l-11.31 5.72a44.08 44.08 0 0 1-.07 7.38c3.46-4.32 7.23-8.75 11.38-13.1zm31.69 231.92l-5-45.44-20.89-1.14c-6.2 1.06-13.11 2.22-20.44 3.43l21.46 47.74 17.68 54.56-.63 17h31.67l-9.65-17.83zm-140.38 19.45l36.79-53.82c-21.33 2.95-51.31 5.07-51.47 5.07l2.93 7.61-19.1 41.87 47 44.07v11.75h28.65l-11.35-12.92z\"/></svg>",
 "icons/tree/308-black-knight-helm.svg":"<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 512 512\"><path fill=\"#fff8e6\" d=\"M256 16c-36.446 0-73.264 13.433-139.97 40h279.94C329.263 29.433 292.445 16 256 16zM95.344 72L64 448c56 28 112 31.5 168 31.938V240H112v-48h288v48H280v239.938C336 479.5 392 476 448 448L416.656 72H95.344zm64.875 88a8 8 0 0 1 7.78 8 8 8 0 0 1-16 0 8 8 0 0 1 8.22-8zm48 0a8 8 0 0 1 7.78 8 8 8 0 0 1-16 0 8 8 0 0 1 8.22-8zm48 0a8 8 0 0 1 7.78 8 8 8 0 0 1-16 0 8 8 0 0 1 8.22-8zm48 0a8 8 0 0 1 7.78 8 8 8 0 0 1-16 0 8 8 0 0 1 8.22-8zm48 0a8 8 0 0 1 7.78 8 8 8 0 0 1-16 0 8 8 0 0 1 8.22-8zM248 240v240c2.667.002 5.333 0 8 0s5.333.002 8 0V240h-16zm-120 48h16v16h-16v-16zm32 0h16v16h-16v-16zm32 0h16v16h-16v-16zm112 0h16v16h-16v-16zm32 0h16v16h-16v-16zm32 0h16v16h-16v-16zm-240 32h16v16h-16v-16zm32 0h16v16h-16v-16zm32 0h16v16h-16v-16zm112 0h16v16h-16v-16zm32 0h16v16h-16v-16zm32 0h16v16h-16v-16zm-240 32h16v16h-16v-16zm32 0h16v16h-16v-16zm32 0h16v16h-16v-16zm112 0h16v16h-16v-16zm32 0h16v16h-16v-16zm32 0h16v16h-16v-16z\"/></svg>",
 "icons/tree/309-rock-golem.svg":"<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 512 512\"><path fill=\"#fff8e6\" d=\"M227.7 25l-57.9 57.96L183.4 151h145.2l13.6-68.04-32.8-32.84L282.5 64l16.3-24.53L284.3 25h-56.6zM195 88.44L240 111l-4 17h-41V88.44zm122 0V128h-41l-4-17 32-16.05 13-6.51zM154 109.1l-22 11 10.6 17.1-24.1-10.4L73 149.6v16l91.8-13.1-10.8-43.4zm204 0l-10.8 43.4 91.8 13.1v-16l-81-40.5zm-152.4 60.1l-63.3 4.7-6.6 1-9.2 62.3 50.2 25.1 44.5-14.8 5.6 17-51.5 17.2-44.4-22.2 20.4 84.5 95.7 13.6V196.8l-41.4-27.6zm100.8 0L265 196.8v160.8l95.7-13.6 20.4-84.5-23.8 11.9-19.6 38.6-18.8-34.2-33.7-11.3 5.6-17 44.5 14.8 50.2-25.1-9.2-62.3-6.6-1-63.3-4.7zm-189.6 8.4l-61.32 8.7-30.04 40.1 3.64 25.5 25.38 10.4L33.09 280l6.47 45.3L103 312.7v-57.4l13.8-77.7zm278.4 0l13.8 77.6v57.4l52 10.4 13.7-13.7 11.9-82.9-30.1-40.1-28-4-4.2 17.9-9.9-19.9-19.2-2.7zM104.1 330.8L42.78 343l28 126 47.42-11.8-14.1-126.4zm303.8 0l-14.1 126.4 22.6 5.6 7.9-25.8 17.8 28.1L469.2 343l-61.3-12.2zm-256 31.4L138.1 487h80.3l37.6-75.1 37.6 75.1h30.8l11.6-23 11.5 23h26.4l-13.8-124.8L256 377.1l-41.9-6-6.1 34.4-15.3-37.5-40.8-5.8z\"/></svg>",
 "icons/tree/310-dragon-head.svg":"<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 512 512\"><path fill=\"#fff8e6\" d=\"M200.947 18.686c-6.98.087-14.64.774-22.85 1.9 27.57 20.468 51.098 45.25 67.594 70.527 1.66 0 3.312.012 4.958.047 18.066.39 35.487 2.906 53.217 7.2-15.695-28.457-29.935-50.19-47.45-63.22-13.817-10.278-30.063-16.168-52.52-16.454-.967-.013-1.95-.013-2.948 0zm-91.66 22.96c-.73-.002-1.46.006-2.195.022-14.045.31-29.36 3.92-46.86 11.13 56.18 18.807 106.985 50.468 133.907 83.585 18.377-5.13 29.44-14.72 36.454-28.817C195.84 78.18 168.118 56.19 140.65 46.96c-10.168-3.418-20.433-5.306-31.363-5.315zm-.203 52.786c-39.42 6.758-74.73 31.854-87.822 74.19v322.345h212.73C100.352 442.58 61.19 206.49 187.115 230.104c5.838-14.164 9.92-28.027 11.018-41.465l18.627 1.522c-1.684 20.592-8.828 40.49-18.033 59.943-.732 2.035-1.472 4.12-2.186 6.063 32.842 85.24 113.77 160.69 169.495 168.197.915.033 1.905-.002 2.953-.09 17.016 1.035 35.86-4.222 52.21-22.304l7.984-8.83-10.473-5.658c-6.507-3.515-14.29-7.094-18.167-10.925-1.938-1.916-2.793-3.47-3.074-5.194-.282-1.725-.13-4.227 2.23-8.578l10.673-19.656-21.484 6.222c-6.304 1.825-17.305-3.032-23.224-10.71-2.96-3.84-4.408-7.907-4.387-10.843.02-2.938.72-5.125 4.747-8.05l19.453-14.125-23.884-2.72c-9.974-1.137-16.37-6.658-19.17-12.294-2.802-5.634-2.312-10.084 1.375-13.31l12.204-10.677-15.358-5.205c-6.717-2.276-10.296-7.555-10.357-10.633-.028-1.373.238-2.666 1.843-4.476 10.93-2.39 21.258-.45 28.088 6.374 6.154 6.146 8.35 15.128 6.977 24.832 8.55-2.254 16.985-1.616 24.112 2.494 9.34 5.387 14.647 15.692 15.67 27.965 15.212-10.132 32.152-12.725 45.262-5.164 15.467 8.92 21.36 29.513 16.805 51.75 23.992-33.355 34.588-75.717 5.617-120.43-46.726-4.442-81.693-30.676-93.293-67.64-5.026-16.016-21.284-28.67-42-37.904l-.08.217c-29.74-10.823-55.575-17.35-82.604-18.733l.08.155c-2.294-.093-4.56-.16-6.762-.172-9.537 22.874-28.662 39.9-57.436 46.054l-5.906 1.262-3.576-4.864c-14.216-19.33-41.23-40.452-74.002-58.074zm156.215 65.26c27.927-.073 44.874 11.617 42.09 44.45-35.844 3.39-51.933-16.683-63.074-42.632 7.507-1.155 14.538-1.8 20.983-1.817zm48.407 66.363c3.708.07 7.14.994 10.014 2.812-1.51 1.102-2.898 2.28-4.16 3.543-5.246 5.24-8.087 12.122-7.956 18.742.183 9.322 5.27 17.184 12.68 22.56-3.14 8.103-2.452 17.455 1.407 25.22 3.813 7.668 10.54 14.273 19.302 18.398-1.445 3.366-2.375 6.862-2.4 10.33-.062 8.407 3.38 16.042 8.273 22.39 6.792 8.81 16.862 15.936 28.026 17.91-.183 2.18-.204 4.333.133 6.407 1.05 6.444 4.515 11.66 8.38 15.48 3.41 3.37 7.19 5.892 10.798 7.993-6.345 4.792-12.414 7.056-18.618 7.79-6.515-7.937-9.71-19.084-9.41-31.454-11.767 6.177-24.21 7.156-34.12 1.44-14.668-8.46-19.393-29.036-13.187-50.33-11.336 2.77-22.13.92-29.187-6.132-8.875-8.865-9.535-23.626-3.094-37.95-3.676-.615-6.963-2.166-9.525-4.725-8.808-8.798-5.773-26.09 6.776-38.626 7.843-7.835 17.546-11.957 25.87-11.8z\"/></svg>",
 "icons/tree/311-cycle.svg":"<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 512 512\"><path fill=\"#fff8e6\" d=\"M252.314 19.957c-72.036.363-142.99 33.534-189.18 95.97-69.83 94.39-59.125 223.32 19.85 304.993l-37.238 50.332 151.22-22.613L174.35 297.42l-43.137 58.308c-44.08-54.382-47.723-133.646-4.16-192.53 30.676-41.466 77.863-63.504 125.758-63.753 16.344-.085 32.766 2.382 48.645 7.467l-6.963-46.55c-23.858-4.86-47.908-5.026-71.017-.997-59.232 7.322-113.994 39.918-148.157 91.215 35.65-65.89 103.774-105.918 176.043-107.744 1.673-.042 3.347-.063 5.023-.065 14.8-.01 29.748 1.596 44.597 4.905l48.608-7.268c-31.14-13.906-64.32-20.62-97.274-20.453zm212.93 22.055l-151.217 22.61 22.614 151.22 41.126-55.588c42.204 54.29 45.092 132.048 2.187 190.043-40.22 54.367-108.82 75.32-170.19 57.566l6.522 43.598c28.726 5.533 58.236 4.414 86.203-3.07 37.448-5.957 73.34-22.05 103.16-47.728-49.196 54.65-122.615 77.514-191.744 64.34l-55.8 8.344c99.03 43.7 218.402 14.77 285.51-75.938 69.13-93.445 59.34-220.743-17.483-302.53l39.114-52.866z\"/></svg>",
 "icons/tree/312-butterfly.svg":"<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 512 512\"><path fill=\"#fff8e6\" d=\"M222.97 43.094l-17.72 5.937c18.246 54.362 27.075 112.164 24.406 174.47l-.875 20.5 16.032-12.78c47.213-37.597 81.827-86.216 102.282-146.095l-17.688-6.063c-17.04 49.88-44.08 90.906-80.656 124.22.156-56.652-8.915-109.937-25.78-160.188zM53.812 51.22C51.09 160.79 110.03 244.245 208.75 273c2.573-110.1-55.144-193.608-154.938-221.78zm335.156 150.374c-58.436-.03-115.656 25.943-163.5 76.094 90.775 49.848 192.148 32.407 268.217-47.563-34.172-19.135-69.658-28.513-104.718-28.53zM136.936 277.03c-52.45.582-94.1 32.36-116.687 91.25 82.336 33.03 151.56 4.26 182.72-77.374-23.333-9.574-45.51-14.102-66.032-13.875zm81.97 19.47c-37.76 80.056-8.793 149.03 75.343 183.094 37.786-80.46 9.994-149.316-75.344-183.094z\"/></svg>",
 "icons/tree/313-mailed-fist.svg":"<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 512 512\"><path fill=\"#fff8e6\" d=\"M215.75 21.063c-1.306 0-2.582.045-3.813.125-1.964.127-3.778.385-5.5.718L171.47 82.5c4.257-1.103 8.72-1.688 13.31-1.688 21.424 0 39.93 12.778 48.407 31.094l39.188-67.844c-4.546-5.766-14.702-13.066-26.97-17.53-9.74-3.546-20.516-5.473-29.655-5.47zm85.72 17.53c-1.583-.03-3.07.047-4.47.188l-44.53 77.157c4.825-1.446 9.935-2.25 15.218-2.25 20.817 0 38.924 12.05 47.718 29.532l43.156-74.782c-4.125-6.924-13.916-15.663-25.78-21.532-10.44-5.163-22.204-8.138-31.313-8.312zm-162.5 29.344c-10.902.22-21.355 4.083-32.5 12.22C96.044 87.766 85.3 99.3 74.187 114.5L122 130.78l34.656-60.03c-5.398-1.782-10.563-2.693-15.5-2.813-.73-.017-1.46-.014-2.187 0zM370.312 85.5L325.5 163.156c5.325-1.817 11.015-2.844 16.938-2.844 20.334 0 38.045 11.61 46.906 28.532l36.97-64c-3.564-8.5-12.897-19.255-24.19-27.03C391.22 90.3 378.678 85.84 370.313 85.5zm-185.532 14c-19.27 0-34.718 15.448-34.718 34.75s15.45 34.75 34.72 34.75 34.687-15.445 34.687-34.75c0-19.302-15.418-34.75-34.69-34.75zM58.53 128.938C48.27 179.428 49.268 231.032 64.595 275c.186.536.372 1.06.562 1.594l.188-.22 7.125 10.22c.872 1.25 1.81 2.52 2.78 3.78-.837-41.212 10.51-89.245 37.438-143L58.53 128.94zm209.157 3.437c-19.27 0-34.687 15.416-34.687 34.72 0 19.3 15.417 34.75 34.688 34.75 19.27 0 34.718-15.446 34.718-34.75 0-19.304-15.448-34.72-34.72-34.72zm169.282 12.688l-41.783 72.375c-.048.614-.087 1.235-.156 1.843 4.283-1.206 8.784-1.874 13.44-1.874 21.296 0 39.572 13.55 46.717 32.438l36.532-63.25c-3.43-8.86-12.62-20.092-23.783-28.313-10.62-7.82-22.842-12.6-30.968-13.218zm-303.72 3.218C99.888 212.04 89.896 266.26 95.344 308.876c.133 1.044.286 2.063.437 3.094 20.05 17.924 47.18 35.918 76.25 51.717 40.17 21.83 84.096 39.88 118.064 50.125 42.028-15.246 84.304-46.497 119.156-96.468-.26.004-.52.03-.78.03-27.474 0-49.94-22.483-49.94-49.968 0-1.24.068-2.468.158-3.687-5.125 1.664-10.587 2.592-16.25 2.592-28.306 0-51.592-22.493-52.907-50.5-6.677 3.02-14.068 4.72-21.842 4.72-25.675 0-47.22-18.35-52.25-42.595-8.685 6.134-19.27 9.75-30.657 9.75-24.53 0-45.332-16.764-51.53-39.406zM342.438 179c-19.033 0-34.282 15.25-34.282 34.313 0 19.063 15.25 34.312 34.28 34.312 19.034 0 34.252-15.246 34.252-34.313 0-19.063-15.218-34.312-34.25-34.312zm66.03 57.125c-17.362 0-31.25 13.888-31.25 31.28 0 17.394 13.888 31.283 31.25 31.283 17.364 0 31.25-13.886 31.25-31.282 0-17.393-13.886-31.28-31.25-31.28zM64.907 307.25c-7.423 9.67-14.177 19.17-20.344 28.47 3.222 9.158 10.11 19.44 20.657 29.967 13.9 13.877 33.814 28.027 57.81 41.063 41.59 22.59 95.45 41.855 152.032 52.53 3.07-8.944 5.834-18.35 8.22-28.25-35.365-10.748-79.208-28.665-120.188-50.936-39.39-21.407-75.667-46.16-98.188-72.844zM32.72 354.563c-4.446 7.515-8.483 14.866-12.126 22.093 1.467 9.07 7.963 20.19 19.593 31.72 12.248 12.14 29.84 24.596 51.094 36.062 41.084 22.16 95.78 40.72 152.22 49.187h17.375c2.59-5.32 5.097-10.844 7.47-16.563-57.277-11.12-111.46-30.63-154.25-53.875-25.16-13.666-46.376-28.622-62.064-44.28-7.912-7.9-14.49-16.006-19.31-24.344zm-14.47 57.53v34.094c1.047 2.302 3.192 5.48 6.875 8.97 5.26 4.982 13.178 10.427 22.844 15.53 18.88 9.97 44.434 18.675 70.624 22.938H161c-28.807-9.095-55.546-20.318-78.594-32.75-22.413-12.09-41.336-25.303-55.375-39.22-3.173-3.145-6.107-6.326-8.78-9.56zm0 61.782v19.75h34.344c-4.66-2.048-9.133-4.183-13.344-6.406-7.93-4.19-15.012-8.627-21-13.345z\"/></svg>",
 "icons/tree/412-split-arrows.svg":"<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 512 512\"><path fill=\"#fff8e6\" d=\"M135.3 38.88L25.22 73.93l74.73 87.97 12.75-44.5c44.9 15 73.8 35.5 91.6 58.3 20.6 26.2 27.5 56.2 25.7 88.9-3.6 65.4-45.7 139.7-83.8 185.5l27.6 23c31.7-37.9 65.6-91.6 82.2-149.5 16.6 57.9 50.5 111.6 82.2 149.5l27.6-23C327.7 404.3 285.6 330 282 264.6c-1.8-32.7 5.1-62.7 25.7-88.9 17.8-22.8 46.7-43.3 91.5-58.3l12.8 44.5 74.8-87.97-110.1-35.05 12.6 43.94c-50.8 16.8-86.7 40.98-110 70.68-10.3 13.2-17.9 27.2-23.3 41.9-5.4-14.7-13-28.7-23.3-41.9-23.3-29.7-59.2-53.88-110-70.68z\"/></svg>"

};
const treeSvgCache={};
function treeIconImg(src){
 const svg=TREE_ICON_EMBED[src];if(!svg)return null;
 if(!treeSvgCache[src]){
  const img=new Image();
  img.onload=()=>{treeNodeSpriteCache.clear();
   if(!$("upgrades").classList.contains("hidden"))
   drawSkillTree()};
  img.src="data:image/svg+xml;utf8,"+encodeURIComponent(svg);
  treeSvgCache[src]=img;
 }
 return treeSvgCache[src];
}
/* Nền bảng kỹ năng (0.1.85, Ngài chốt): ảnh giả giấy hoa văn
   góc HÌNH HỌC không cong tròn Ngài duyệt, mặt giấy rõ sợi/
   vân, tối ưu 1920x1080 WebP, vẽ 9-SLICE/NINE-PATCH phủ kín
   full khung: 4 góc giữ nguyên tỉ lệ không biến dạng khi co
   giãn màn hình, chỉ cạnh và giữa giãn (Godot: NinePatchRect,
   patch margins trái/phải 20.5%, trên/dưới 36.5% ảnh)
   viền để khung giấy + 4 hoa văn góc luôn trọn trong màn hình
   mọi tỉ lệ. 0.1.86 (Ngài chốt): lớp phủ đen giảm từ 45%
   xuống 22% để mặt giấy kem ấm sáng và sợi/vân giấy hiện rõ,
   không còn tông ô-liu xám đục; hoa văn góc giữ nguyên kích
   thước đã giảm một nửa, nút/icon/banner không đổi.
   Nút/đường nối là đúng nút game hiện tại vẽ trên canvas,
   không chế nút giả. Godot: TextureRect anchors full rect,
   stretch scale + ColorRect đen alpha 0.22. */
const TREE_BG_SOURCES=["assets/tree-bg-parchment-geo.webp"];
const TREE_BG_DARKEN=0.22;
const treeBgImages=TREE_BG_SOURCES.map(src=>{
 const img=new Image();img.src=assetURL(src);
 img.onload=()=>{treeBgKey="";if(!$("upgrades").classList.contains("hidden"))
  drawSkillTree()};
 return img;
});
/* Nút/nhãn cây (0.1.85, Ngài chốt): CHỈ tài nguyên Tiny Swords
   có sẵn trong assets/ui, không tự chế khung nút: nút thường
   btn-square-blue (đã mở/đã mua), btn-square-red (mua được),
   btn-square-blue-pressed (chưa đủ điều kiện/tiền), nút quan
   trọng + Lâu Đài btn-round-blue/red, nhãn cấp
   ribbon-small-blue. Godot: TextureButton/TextureRect cùng
   các texture này. */
/* 0.2.50: khung nút btn-round/btn-square nhúng thẳng vào mã
   (5 ảnh Tiny Swords gốc, mỗi ảnh khoảng 1-2 KB) để bản
   đóng gói một file thiếu assets/ui vẫn hiện đúng khung
   nút game thật, không thành ô đỏ trơn. */
const TREE_UI_EMBED={
 "btn-round-blue.png":"data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAIAAAACACAYAAADDPmHLAAAAAXNSR0IArs4c6QAAB7pJREFUeJztnT9oXEcQxj+FFFIRDCkMQi5UpBBYOBAuhVtXIWAwiYu4tSGtC+PCSRFSxCmCirSGuFUKOwgMxpVbFT4MMQqocJHCIuDCIFwonVKEOe3N2793tzu7e/MDweksv7e737cz8/7tAxRFURRFURRFURRFURRFURRFURRFURRFUZSuWJFuQE6uXLt5Ou82nu897HqMuurcIgQP0ZshuuhMjPB7D+4lbfPatz8H/6YHMzTdAZfwqWLH4jJFy0ZoruGpor949hQA8PkXX869b3NbvZihmcbOMttJMODMAOZ3MZjGsW2vdSM00UgufqzoueFRhZuhBRNU3cBY4UOi7+wfAwBOtjai9rt2eAQAuHP5XPBvbamlJSNU27AY8V3Ck+BErPAcMgLhMkTLJqiyUab4scJz0YHZhedwIwB2M4SMUKMJqmpQaNaXFp4zqxFqjgbVNCRF/Bvf/QYAGF29PthOLvEJmwnGTx4BAHbv35p814oJqmiEL+TbhAdkxCd8JgDijVCDCcQbECN+SHignPgmsUao2QSiO29ZfBNuhJZMILbjXsQnWjXBBxI7NZlX/I8+Pp36keJka2PKjGabqS/8KCbXRasURAzgOq/vE5/PdBKfI2kCAMkmIErcy2CjuAFCJ3nmEb8WzGhgM4GJOQYSJiiad85fuHS6PRoBsIv/yWdfTz67xAfCs/z9O/GDG29N8Prl48HfUz1wMB7j7ZtXxTogkgJSxOe5vUXxgelIYPaVkKoHihng/IVLTuV84qdQg/gcVzqwmYDwjdWiKWIA6tD2aOR1ui/sA/7ZX5P4JLrZD5sJOHsP7oFSZCkTFBk16owt99FM4OKbYpO4LgPUJD7HTAcnWxuT36km8I1JiVogewSICf0X794ezJhYahYfmI5ma4dHk35evHsbgHwqKFYD2JwOYDIQnPfvViY/gPzx/Ty4jO3qu2usciB2JtDn/Fhqn/0mvgi3iLGYlawGCIUwX0EUoiXxfYTGIHcaKBIBeEgjx6fkfDMl9CI+cDYGPAqUSgPZDJBz9veGZBTIHgFcs18ZIhEFRIpAnf1DpMYkiwF8ISt0tm8ZiTlLmCsNZI0APIR988Nuzt11AR+j3GlA/I4gRRY1wJKzcAPE5irbNfNlJqYmylEHFIsAtvyvJrBTslbKZoCSFzR6J+dYfphtyxb00M+NVDQsWgRqyK+P4kcBaoIhkmNS3ACaBqaRnhBFawBlCJ8QpQ2hJ4KWHDXAklPMAOajUYqfkmOlRwEVITE2mgKEkF7PgMhmAKmbHFsgJHzJ2+iKRgCtA8KUHqPiKWD85FH3dYDtkfZQyF87PBKZIOI1QG9mSMnrNTzfkNUAsXVAbyYA/OL6Hm4pfRu9SASwpYFeTMAfaI2JCFLhH6ggBfDHp3uhhkO8GLIbwJUGXI7vyQSxuBaLKPEUlWgE+OuXXwH0d4k4ZSUTGgMpFm4A27Imy3RSaNbQHzP7cywZI14D9BoFODXOfkDwhpDXLx9PXE55v2UTpMx8XudIRsRiEcBX0FAR1GMByI/5+SphNko+Qp/FALG5ynR+j9cJXCd7QsvG2si1ZFzRGsDmbD4Aa4dHTUYCvoQNF9/WL98agaUoXgT6XvJozowWTeDC7Isv0pV86ymR9WqE62HGkPPNhRJaLAxpQUj6TIRCv2v251wxVOQw0OZ0Vz3QWiQw25sivsTsBwqsFeyKArv3b1nftNlyJHCZNUZ828skgPzrBYueCEqJBLXBi7p5xJdEzAC+d+jYTFBTKoi9lB0rvmv2lyC7AXwhrEUTxLZhEeJ3sVy8DXopAuAfAG4C6fsJ+b7N9f8JaifhO9Fj9t0ck5IUMYDNydwErlzIB7CWuoCKUvPtILxtLvF50WcTv9SLo4q/NQyY7vDBeDz57DoyIPhxsmu9/Vy4Llrxq3q+We8Tn8ai5FvDRAwADF1PnU81AVDeCITtcm6s+K7+Ax0bAIg3ATB8166JpBFmER5AdeIDQi+PtqUCIsUEgPv06aLN4Lp5I3Q1LyQ+IBP6CbEnE8gEo6vX8e8/fw/+/WA8npgAmN0IRKohQnfrxAoP/C++TfjV9c2pwnEpDbA9GmF1fdNqAgD4/qtPp34PGQHId0mVi/7i2dNBe/jRzE9//GndFvVZcvYDggYAhiYAMDDC6vom7lw+N/i/MUYgZjVETF4328HF39k/tvYHQBXiA8IGAKZTAWEOGg0YgLmNsChMoWn/5nc7+8eTz66+UOiXFB+owADA2VvFzQFyIW2C0MUbU3wXNPulxQcqWSbu7ZtXKwfA6fYIQRPQANuMQNjC8yLwiR8jPFCX+EAlEYC4cu3m5BxBTDQAzozgy8VErCFSLtGmCE8833tYzbhX0xBiFhMQv/94A0D+a+yxohO1ig9UaABgPhOY+NJECqmCm9QsPlCpAYBpEwB+I5R8xDx2X/zwr0bxgYoNQHAjAEMz2O4XXNTjZr7tcAPYTmbVKjxRdeNMQkZwLbqcywCm+C0KTzTRSBObEYD4FJFCSognWhGeaKqxhMsERKhwdBkiVD+4RAfaE55ostEmITMQqUcTPrFNWhWeaLrxnFgzzEPrgnO66gxnEYboTXBFURRFURRFURRFURRFURRFURRFURRFURSlc/4DMfWsieoNF4wAAAAASUVORK5CYII=",
 "btn-round-red.png":"data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAIAAAACACAYAAADDPmHLAAAAAXNSR0IArs4c6QAAB5JJREFUeJztnT1rXUcQhl8lIZWJwUWMIQFVMgYptQ3qQoQhXZQq+FfEBrVqDXZ+hXEVpTMYBXcCp44EwqoEDginECSoMgSlEHM1d85+nXvv7uzunQcE+rDP2d333Zk5e+7ZAxiGYRiGYRiGYRiGYRiGYRiGYRiGYRiGYRhdsaLdgJw8f/jkct5jPH79rOsx6qpzixA8Rm+G6KIzKcL//Nv7Ucf85Yevo/+mBzM03QGf8GPFTsVnipaN0FzDx4p+9PImAGD9p3/mPjc/Vi9maKaxs8x2Egy4NgD/XQrcOK7jtW6EJhopxU8VPTcyqkgztGCCqhuYKnxM9LO9cwDA5o207h5cXJ32zvat6L91pZaWjFBtw1LE9wlPghOpwkvICITPEC2boMpGcfFThZeiA7MLL5FGANxmiBmhRhNU1aDYrC8tvGRWI9QcDappyBjxv939AwDwYmNtcJxc4hMuEzw6PAEAvNm9P/ldKyaoohGhkO8SHtARnwiZAEg3Qg0mUG9Aivgx4YFy4nNSjVCzCVRP3rL4HGmElkygduJexCdaNcEnGiflzCv+59/fm/rSYvPGypQZeZupL/IqJtdNqzGoGMC3rh8SX850El+iaQIAo01AlPgsg4viBogt8swjfi3waOAyAYePgYYJihrgy6++mUt8GtiaxSd4TTDGBHyMSqCSAlzi3147nnzPxZe5PSb+x1fHwb+XwHV5yE3A+0po1QPFDBBydkj8MdQgvsSXDlwmIEpGgSIGoA7trG8Fne7L+UTIEDWJT6LL9AX4r2iAqyiws74FoJwJilx7Umc+nAwFpJkgxedik7g+A9QkvoSng80bK5OfaZ0gNCZ///Vndn2yR4CU0H/64O5gxqRSs/jAdDQ7uLic9PP0wV0A+qmgWA3gcjqAyUBIPr46nnwB+tf38+Aztq/vvrHKgdpKYMj5qdQ++zmhCLeIsZiVrAaIhbBQQRSjJfFDxMYgdxrIWmT4ij+e+w1g9e07AP5xylkMZosAOWd/b2hGgew1gM/VxhA5NiWKQZUi0Gb/EK0xyWKAUMiKrfYtIymrhLnSQNYIIEPY79v/5TxdF8gxyp0G1D8RZOhiBlhyFm6A1Fzlume+zKTURDnqgGIRwJX/zQRuStZK2QxQ8oZG7+Qcy8+yHdmBXfr50YqGRYtAC/n1UfwqwEwwRHNMihvA0sA02hOiaA1gDJETorQhbCFoyTEDLDnFDMAflzbClBwruwqoCI2xsRSghPZ+BkQ2A2h8vKkVYsKX/Bhd0QhgdUCc0mNUPAU8Ojzpvg5wPdIeC/kHF5cqE0S9BujNDGPyeg0Pt2Q1QGod0JsJgLC4/JlHSemP0atEAFca6MUE8oHWlIigFf6BClKAfHy6F2q4xEshuwF8acDn+J5MkIpvs4gST1GpRgB6KLK3W8RjdjKhMdBi4QZwPcm6TItCs4b+lNmf4ylh9Rqg1yggqXH2A4ofCPlwcm/icsr7LZtgzMyXdY5mRCwWAUIFDRVBPRaA8ppf7hLmouQj9FkMkJqruPN7vE/gW+zhfU2d/bl2CSmaAm6vHQ86zFMB0G46iC3ruqJbaI/AUhQvAkMveeQzo6d0wPsSinQl33pKFNkkShJzPt8oobVIAFxvCEnfE7HQ75v9TW4SFcLldF890Fok4O0dI77G7AcK7BXsiwJvdu8737TZciTwmTVFfNd7BID8+wWrLgSNiQS1cXBx6Z3tnFpnPqFmgNA7dFwmqCkVpN7KThXfN/tLkN0AoRDWoglS27AI8bvYLt4FvRQBCA+ANIH25wnlufn+/wS1kwgt9PC+8zEpSREDuJwsTeDLhXIAa6kLqCjlbweRbfOJL4s+l/glZj9QMALMawI+mKtv36neSZNXJLI9sr2cmsQHCr86ll8Syo4/PdoH4L88JFyLJVq7jrtMGAr5XHxf/4GODQCkmwAYvmuXo2mEWYQHUJ34gNLLo/lbxCRjTAD4l08XbQZfyondzYuJD1z3ubT4gOLbw8kELzbWcHi5Ovj706P9iQmA2Y1AjDVErMZIFR64Et8l/MbK6VThuJQG2FnfwsbKqdMEALD1479TP8eMAOS7pSpFP3p5c9AeWcju//qF81jUZ83ZDygaABiaAMDACBsrp7izfWvwf1OMQMxqiJS8ztshxT/bO3f2B0AV4gPKBgCmUwHBB40GDMDcRlgUXGg6P//d2d755HtfXyj0a4oPVGAA4MoEPAqE0DZB7OYNF98HzX5t8YFKDACMMwEwbQRfHl60MULipwgP1CU+UJEBAOD5wyeTNYKxRgjlYiLVEGNu0Y4Rnnj8+lk1415NQ4hZTEB8t/cpgPz32FNFJ2oVH6jQAMB8JuC46oVZGCs4p2bxgUoNAEybAAgboeQj5qnnkpd/NYoPVGwAQhoBGJrB9XnBRT1fEDqONIBrMatW4YmqG8eJGcG36XIuA3DxWxSeaKKRHJcRgPQUMYYxIZ5oRXiiqcYSPhMQscLRZ4hY/eATHWhPeKLJRnNiZiDGXk2ExOa0KjzRdOMlqWaYh9YFl3TVGckiDNGb4IZhGIZhGIZhGIZhGIZhGIZhGIZhGIZhGEbn/A97B430ijmzBwAAAABJRU5ErkJggg==",
 "btn-square-blue.png":"data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAIAAAACACAYAAADDPmHLAAAAAXNSR0IArs4c6QAABUVJREFUeJztnTFrFEEUx9+JRVLYWAghFilSCIpFSL5AqhAQArFJmwNbKwvzAc7CylaI7TURAoFlK7/AHRYSIYWFhUGwSJMidrGQSeYmM7N7u/PezO78f3BFbjczO+/9583b2Zk9IgAAAAAAAAAAAAAAAAAAAAAAAAAA0CsGUhVt7uxfS9WVOl+OPw2I/DZR53DDXgkc3w5uIbAWbjr/+ONbzuqSZ+fVu5m/XfYwz+MUAVvBuvP74PhJWRAR0cbWduMylGPr2kMXApcIWArtm/OJbgVA1E4E88ItguAF1nW+blDgFxWnCO6FLEzH5fxJWcD5Fnx24Yyi90MWVpXxqwbuHRyGrPaG9Rcv73x39WSZpS4iou/vPwQtbzwa0qQsvNFgc2f/OmQUCBpOlABsip2URSPH25yqYzp48ezcezw0Zn0m05Ojucscj4ZWEaihIKQAgkYAFzbnuxxrOuyqRb3czrfVYQri6ZvX3uMKXSh7B4c0JplkU0QAOlJhWsL5rnp9UUG/Lv08ZZcmEaMNbEmgjiv0Xz1ZDu4ojjK5rsF3HleeZBJcAKfTqfOY3vvNhj94eD3zMb/vInWFqJ/ny3l8tm1K0CGg6QW6HNxVx1eht+vyYr58LrQIRIYAE13xNidfXgx663wT1c5Yw5Z4Eqjjcn6d73JidW2XrWzxCKCUXuX8y4vBzadvuNpUJwr8+fWtG1PB89JHR/tIpb3JCCBH6ka4H18/s11DEgJIpTekjBLBo8fPg2bHogKwjXFw/izSdwPR7gLg+DRIYggA8YAAMgcCyBwIIHMggMyBADIHAsgcCCBzIIDMERNA1fJucIukrRABEqNqn0FoIICEkHY+EQSQDLrzJfcGiAgA47+fWM4nirwoFNwN+9KdBQKIjG0BiGQuIJoDLJ6dR0l0gBskgZkTbV8AcCNpI9EcAM730+t5ADg/TZADJESMTiImAGT/9ZAWASJA5kAAmSMiAOn57T4gZTNEgMwRnwoGaSEeASACP1msCIII7PR6JhD4idUpxJ4FTE+O7rw3F9yiTwCFfgu5D0SAzIEAMgcCyBwIIHMggMxhEcDq2i7r+21BOBABMieoAEK/yBjwgwiQOUEFoL/HlvMFxyAcLBEAzu8OGAIyBwLIHAggc0S3hi2enWe3Q0h/zu/61VD9WBYrghR93y7ualtKbU5iCEjJIFzE6uFV4A0hjFT9srjrPEmiRgDfmNg3Um1fUsvCUzVSW3w9P3YniL4sPLe7AkXd4YEbUQHo+91MEZi9IQW47lJ8zpfeRykiANezga6E/LbXqQu8bs+Xep4ifhegFK5eiJjj5JAiZs9XBF3AoR4Hu9QbY5mY2owiudmiLVX2C7nwhkUARETj0ZA2trat52G9oB2X4ydlQXsHhzd/hxQA6xAwKQurCLjHt0lZEBHNGK2raxRUW7hgSwKV8ds2oM3/j0fDVnVzMykLb/tsQg4N2xCgMJ3gGhZcKCPM838+o85bPwfm9enXZB6zOb8TOYBO6j0xVVw9v3MCUEAI9agK+Z0RwLP1dTqdTkNW4UT6hxak7tttNuzMXQDR/wYQUWshpPazM1XX01Ygym7cBN/Jo0eBqkYsLK00qsO2uEJ6NtFWd9Mp47+/f3qP650n9O4r1mcBTR3sw+boGFPJUtfBYUOd4ALQFTo9OWJvQJ9ZWFqZGUo49l6yRABOEdjCbIynitzXIeF8IoYcQMe8K0gtkUsVM4Hk3HXNvp27am7AhVQWLEXTuyDuLfdi+/lzFUKqjgcAAAAAAAAAAAAAAAAAAAAAAAAAAD3lH5tCNLOx0v5MAAAAAElFTkSuQmCC",
 "btn-square-red.png":"data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAIAAAACACAYAAADDPmHLAAAAAXNSR0IArs4c6QAABTBJREFUeJztnbFr3DAUxt+V0ilwW7O0kCkhcOmcQLZAKHTrGPJXpIWstwba/hXlxmyBEsgWSOaeIeSmg3RJt0CmLNchqNHpJNln6z3J1veDDLF9lqXv05MsSzYRAAAAAAAAAAAAAAAAAAAAAAAAAADoFD2phL5//DqTSit1vvz61iPyl4k6hhv2RCB8M7iNwHpyU/yj0zvO5JLnx+f3c/+7ysM8jtMEbCfWxe+C8MWoT0REg4OH2udQwlYtD90IXCZgOWnXxCd6MQBRMxMsC7cJgp+wqvh6gQK/qThN8CrkyXRc4hejPsS34CsXziga1E1ltV9lcG94HTLZ//zcWl/YtrvC189du7oNer6L4TYR2aMBVxR4HepEOi7x6whvE1XHFPjyUe6uc7qzUZre4XhS+XyqfC5oe8EER6d3C3cHIWAxgIlNfJewIWssZ+13pWEaYrqz4d2v0I2yN7y2moADEQPoSIVpCfFd6fqign5d+nGqXJaJGCFg6wTquEL/7kovuFAc5+S6Bt9xXP0kk+AGOCnOnfv02m9m/M2nzbk/c3sbqWpE/Thfn8dXtnUJ2gTUvUCXwG0Vvgw9X09nN0v9NrQJRJoAE93xNpGfzm46K76JymesZku8E6jjEr/KtpxYXefLv7gBlNPLxO+y6K4IV3YHQUT098/vdgwFL0uXBbeRSn6jNgG5U9UE95NNtmYgiQiQSm1ImfvJc5Px9t2HoGPdogaw9XQh/jzSdwPRmgAInwZJNAEgHjBA5sAAmQMDZA4MkDkwQObAAJkDA2QODJA5YgYom94NXpAsK0SAxJBc10AEAySFtPhEMEAy6OJLrg0QMQDafz+xxCfCjKDomGFfurLAAJGxTQCR7AuI9gEuH2dROjrADTqBmSNugNgLN9uAZBmJ9gEgvp9OjwNA/DRBHyAhYlQSMQOg918NaRMgAmQODJA5IgaQHt/uAlJlhgiQOeJDwSAtxCMATOAnixlBMIGdTo8EAj+xKoXYs4DD8WThvbngBX0AKPRbyH0gAmQODJA5MEDmwACZAwNkDosBVtdvWN9vC8KBCJA5QQ0Q+kXGgB9EgMwJagD9Pbbq3bYgbVgiAMRvD2gCMgcGyBwYIHNEl4ZdPs6yWyGkP+d3fTVU35fFjCBF15eLu/KWUp6TaAJSKhAuYtXwMvCGEEaqfto+ZrMYNQL42sSukWr+kpoWnmohNcVX82NXgujTwnO7K1BUbR64ETWAvt7NNIFZG1KA6y7FJ770OkoRA7ieDbQl5De9Tt3gVWu+1PMU8bsA5XD1QsQcB4cUMWu+QswA5vdvpTKsFqNILrZoiuTTVLY5gcWov7D9frIp/qh47eq2NeK7yqcY9dnmWLJGgGLUp8HBw8J2bhMo8+0Nr8XS5MJWkULC1glUhd80A01+fzHcbpQ2N8Wo782fzcihCdr7sn3a3BTBFhF8qEJY5ne+Ql02fQ7M69OvydxnEz/k5Ft2AxClXxNTxVXzW2cABYxQjbKQ3xoDHA/26aQ4D5mEE+kPLUjdxtrKMKQB2McBjgf7RESNjZDaZ2fKrqepQVS5cRN8CE6PAmWZ2OpNa6Vhm1whPZpoS7vukPF4tubdr1ee0KuvWJ8F1BXYh03oGEPJUtfBUYY6wQ2gO/RwPGHPQJfZ6k3nmhKOtZcsEYDTBLYwG+OpIvd1SIhPxNAH0DHvClLryKWK2YHkXHXN3niWjQ24kOoFS1H3Loh7yb1Y7ylXI6QqPAAAAAAAAAAAAAAAAAAAAAAAAAAA6Cj/AEhvJ3R5d7SGAAAAAElFTkSuQmCC",
 "btn-square-blue-pressed.png":"data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAIAAAACACAYAAADDPmHLAAAAAXNSR0IArs4c6QAABMtJREFUeJzt3T9rFEEYx/FRLMwbEESLNIKgaHOvwNQBkTQhXXwXEVIEzLuIXbAREazjK9hGyUHgmi0MAd+AdrGQkbm929nZ+fPM3M73AxYml72dfX777N3t7J5SAAAAAAAAAAAAAAAAAAAAAAAAAABgk9xJsdBXrw9vUyx3qr59+fC/DrZtZz4ulqgLpPAyYgYh2oK6xX/35mWsRU/W+8/fV37Wt926j40VgigLMYtP4d3poo7ZZmYQYoQgeAEUX17MEAT9cW3FX8xbpZRST55tZ10PpeKF4G6Mlamh+CYdhJxibfN7vn/o84q/hA0XS8qxjO0wr14f3vp2geAO4JLExbydVPFTc91eMbqAdwdwpQdyfH6R9Hmez2YrP7v/cDvpcyqlVPP1U5LlnhzsqMW8Tf56I2kAFvPWu/DrCtrVLfCfm9bruULMdvecnveyaUYtV2+3k4OdpCFIFoB1xbcVNfbeKrH3256rG4rZ7p719yYzLMfnF0lDEBSAy6ZRyuE41Ff4VEWSLL5tHWxFtnUvvb1cusZl0zh1yz7eARhaub7WP6Y4v58+Wvr/1tW19fElFN6k18flEGF77PH5hfp4+rb3b8ceXkxRPgewMdO5rkC/nz5a+mf+fCpsweyO23xsyJ7tKvm7gD62Ak+p+DbdwA91ONP+0VmUdUjeATQz2X0F3rq6tv5u6vTYxx7Kfv38kfej4DF8ClxD8TXp7icSAJ1oir/MNrahLmB7UTiGeAcYYm6UKRdf27q69h6nDsGDxy+8Z2KJBWDM3h+yUTZVrvFmexegVB17+Bg5tkfyDlDahzObRGLbZXsNwN5fhiwBoPjlKO5dAGSJvQhkry8THaByBKByBKByBKByBKBwqSeFEICCScxyThoAiSlNUyU1xZ0OUCCz+CETPl0QgMJIFl+pzKeDsco8Azjb/XdtQcog0AEqRwAqRwAqRwAqRwAqRwAqRwAqRwAqlzwAOW7bAnciHYAQ+Nn4s4EmQjAOZwMrJrmzJD0ZdNk0K3fHwjDzhFCq+xBqdIDKEYDKEYDKEYDKEYDKEYDKEYDKBQdg/+gs2l0rIY8OUDnvAITcnhTloANUzjsA5t0pY922FPKCTwZRfHf6LJ/Ldx1J3V9R9NIwc6C13UCy7xRv7nkS2aaE5R64JN+xTmpG0Do1hWCdEsYvGgCXr1ebOpcvkpI8PBZxefifm3bSrwnGfMGl9HYQPwT0DbCWTlDaOJkWLmhozzd3jsnNCu6+BZxyyw81mVnBSi1/tWn3WL8JIej78CYW2+sDiXsEJesAfZ8QburhIMZ6685n/nN5jpSftoq8C9BJNjuBUpvRAaRI7/la0gB8PH27NFlkdWBpB6ovSol3cYVcYbTU51qSdwA9gByzhlJfVZOS1Em2aAFYzFv15Nl27++lBrSYt0qp5a+v54xlvyhzAvVGz81cj5ODnXwrImAxb6N01SI+Co5hXQinGoKYO1zQvD5zVpDe2LbDgAtzcK7LGtogoeskSY+lb53XHeJC5mdG6wDH5xfq5GDHq4CaT7JLOfyEGBpD9/dm8UMFz+ztfnP1VNtuKbrFD52dHT0AGkGIq2+vzx4ApcK+vx7+YlybEfXiDoIgg4tyAAAAAAAAAAAAAAAD/gLV3O+nHHRxZgAAAABJRU5ErkJggg=="};
const treeUiCache={};
function treeUiImg(name){
 if(!treeUiCache[name]){
  const img=new Image();img.src=TREE_UI_EMBED[name]||assetURL("assets/ui/"+name);
  img.onload=()=>{treeNodeSpriteCache.clear();
   if(!$("upgrades").classList.contains("hidden"))
   drawSkillTree()};
  treeUiCache[name]=img;
 }
 return treeUiCache[name];
}
let treeBgIndex=Math.floor(Math.random()*TREE_BG_SOURCES.length);
function pickTreeBackground(){
 treeBgIndex=Math.floor(Math.random()*TREE_BG_SOURCES.length);
}
/* 9-slice: góc nguồn vuông ~20.5% chiều ngang / 36.5% chiều
   dọc ảnh (trọn hoa văn góc), vẽ ra ô vuông cạnh cd nên góc
   không méo ở mọi tỉ lệ màn hình; cạnh giãn một chiều, giữa
   giãn hai chiều. */
function drawTreeBackground(c,img,w,h){
 const iw=img.naturalWidth,ih=img.naturalHeight;
 const sx=Math.round(iw*0.205),sy=Math.round(ih*0.365);
 let cd=Math.round(Math.min(w,h)*0.15); /* hoa văn góc nhỏ lại một nửa (Ngài chốt) */
 cd=Math.max(40,Math.min(160,cd,Math.floor(w/2)-30,
  Math.floor(h/2)-30));
 const srcX=[0,sx,iw-sx,iw],srcY=[0,sy,ih-sy,ih];
 const dstX=[0,cd,w-cd,w],dstY=[0,cd,h-cd,h];
 c.imageSmoothingEnabled=true;
 for(let j=0;j<3;j++)for(let i=0;i<3;i++){
  const sw=srcX[i+1]-srcX[i],sh=srcY[j+1]-srcY[j];
  const dw=dstX[i+1]-dstX[i],dh=dstY[j+1]-dstY[j];
  if(sw>0&&sh>0&&dw>0&&dh>0)
   c.drawImage(img,srcX[i],srcY[j],sw,sh,dstX[i],dstY[j],dw,dh);
 }
}
const treeIconCache={};
function treeIcon(src){
 if(!treeIconCache[src]){
  const img=new Image();img.src=assetURL("assets/"+src);
  img.onload=()=>{treeNodeSpriteCache.clear();
   if(!$("upgrades").classList.contains("hidden"))
   drawSkillTree()};
  treeIconCache[src]=img;
 }
 return treeIconCache[src];
}
/* ----- VẼ CÂY NHẸ (0.2.10, Ngài chốt: cây chỉ bấm cộng điểm,
   không được lag treo máy): nền giấy + mặt nút + icon + huy
   hiệu dựng sẵn MỘT LẦN thành ảnh đệm, mỗi khung chỉ dán ảnh.
   Không còn shadowBlur / filter / gradient / đo chữ / đo bố
   cục trang trong vòng vẽ. Ba trạng thái nút nhìn là biết:
   đủ tài nguyên cộng được = viền vàng nhẹ đủ nhận ra,
   không chói; chưa đủ tài nguyên (hoặc chưa mở điều kiện)
   = nút xanh nhấn, mặt xám mờ; đã cộng tối đa = nút xanh.
   Dưới nút chỉ là nhãn cấp hiện tại bớt nổi bật, nút có
   bậc ghi bậc và cấp, tối đa ghi Max, chưa tăng không ghi
   gì (0.2.11, Ngài chốt). */
let treeDrawQueued=false,treeBgCanvas=null,treeBgKey="";
const treeNodeSpriteCache=new Map();
let treeGlowSprite=null,treeSafeCache=null,treeSafeKey="";
function treeGlowImg(){
 if(treeGlowSprite)return treeGlowSprite;
 const cv=document.createElement("canvas");cv.width=cv.height=192;
 const c=cv.getContext("2d");
 const grad=c.createRadialGradient(96,96,30,96,96,96);
 grad.addColorStop(0,"rgba(255,217,77,.20)");
 grad.addColorStop(0.65,"rgba(255,185,33,.10)");
 grad.addColorStop(1,"rgba(255,185,33,0)");
 c.fillStyle=grad;c.fillRect(0,0,192,192);
 c.strokeStyle="rgba(232,199,102,.85)";c.lineWidth=3.5;
 c.shadowColor="rgba(255,185,33,.5)";c.shadowBlur=8;
 c.beginPath();c.arc(96,96,68,0,6.29);c.stroke();
 treeGlowSprite=cv;return cv;
}
function treeNodeState(n,lv,unlocked){
 if(lv>=n.max)return"max";
 if(unlocked&&!isTempLockedUltNode(n)&&nodeCanAfford(n))return"buy";
 return"poor";
}
function treeNodeBadge(n,lv){
 if(lv<=0)return null;
 if(n.kind==="chestLuck"){
  const t=LUCK_TITLES[Math.min(lv,LUCK_TITLES.length-1)]||"";
  return t.length>18?t.slice(0,17)+"…":t;
 }
 const m=/Bậc (\d+)/.exec(n.name||"");
 const tier=m?"Bậc "+m[1]+" · ":"";
 return lv>=n.max?tier+"Max":tier+"Lv "+lv;
}
/* 0.2.48 (Ngài gửi ảnh cây trống chỉ nhãn LÂU ĐÀI): bản đóng
   gói một file có thể thiếu assets/ui/btn-*.png và
   assets/icons/tree/*.svg, sprite cũ chỉ vẽ hai ảnh ngoài đó
   nên nút trong suốt hoàn toàn. Nay nút KHÔNG BAO GIỜ vô hình:
   thiếu ảnh khung thì vẽ khung dự phòng trực tiếp trên canvas
   đúng hình tròn (Lâu Đài/nút quan trọng) hoặc vuông, đúng màu
   trạng thái buy đỏ viền vàng, max xanh ngọc viền kem, poor
   xanh đá viền nâu nhạt như bộ btn Tiny Swords gốc; thiếu icon
   ngoài thì dùng icon nhúng theo icon gốc trước khi ghi đè.
   Có đủ file ngoài thì vẫn vẽ đúng asset đã duyệt như cũ. */
const TREE_EMBED_FALLBACK={
 "012":"icons/p_fate.svg","013":"icons/p_gold.svg",
 "015":"icons/p_skill.svg","016":"icons/p_dmg.svg",
 "108":"icons/skill-arrows.svg","214":"icons/p_towerdmg.svg"};
function treeEmbeddedIcon(n){
 const candidates=[n.icon,n.iconOrig,TREE_EMBED_FALLBACK[n.code]];
 for(const src of candidates){
  if(src&&TREE_ICON_EMBED[src])return treeIconImg(src);
 }
 return null;
}
/* 0.2.50: icon cây game-icons là một path duy nhất viewBox
   512, vẽ thẳng bằng Path2D từ SVG nhúng trong mã. Cách này
   không phụ thuộc file assets/icons/tree, không phụ thuộc
   ảnh data URI, nên bản đóng gói Muse không bao giờ mất
   icon thành ô đỏ trơn. */
const treePathCache={};
function treeEmbeddedPathItem(n){
 const candidates=[n.icon,n.iconOrig,TREE_EMBED_FALLBACK[n.code]];
 for(const src of candidates){
  const svg=src&&TREE_ICON_EMBED[src];
  if(!svg||!/viewBox="0 0 512 512"/.test(svg))continue;
  if(!treePathCache[src]){
   const dm=/<path[^>]*\sd="([^"]+)"/.exec(svg);
   if(!dm)continue;
   const fm=/<path[^>]*\sfill="([^"]+)"/.exec(svg);
   try{treePathCache[src]={path:new Path2D(dm[1]),
    fill:fm?fm[1]:"#fff8e6"}}catch(e){continue}
  }
  return treePathCache[src];
 }
 return null;
}
function drawTreeEmbeddedPath(c,n,cx,cy,isz){
 const item=treeEmbeddedPathItem(n);
 if(!item)return false;
 c.save();
 c.translate(cx-isz/2,cy-isz/2);
 c.scale(isz/512,isz/512);
 c.fillStyle=item.fill;
 c.shadowColor="rgba(0,30,45,.55)";c.shadowOffsetY=18;
 c.fill(item.path);
 c.restore();
 return true;
}
function drawTreeNodeFrameFallback(c,n,state,cx,cy,size){
 const round=!!(n.center||isImportantNode(n));
 const half=size/2;
 const palette=state==="buy"
  ?{face:"#e84a4a",face2:"#c23333",rim:"#ffd23c",edge:"#33241a"}
  :state==="max"
  ?{face:"#2e8b9a",face2:"#1f6b7a",rim:"#f3e5cf",edge:"#33241a"}
  :{face:"#46617d",face2:"#33485e",rim:"#c9a689",edge:"#33241a"};
 const shape=(inset)=>{
  c.beginPath();
  if(round)c.arc(cx,cy,half-inset,0,6.29);
  else if(c.roundRect)
   c.roundRect(cx-half+inset,cy-half+inset,
    size-inset*2,size-inset*2,Math.max(6,16-inset));
  else c.rect(cx-half+inset,cy-half+inset,
   size-inset*2,size-inset*2);
 };
 const grad=c.createLinearGradient(cx,cy-half,cx,cy+half);
 grad.addColorStop(0,palette.face);
 grad.addColorStop(1,palette.face2);
 shape(2);c.fillStyle=grad;c.fill();
 c.lineWidth=5;c.strokeStyle=palette.edge;c.stroke();
 shape(9);c.lineWidth=5;c.strokeStyle=palette.rim;c.stroke();
 shape(15);c.lineWidth=2;
 c.strokeStyle="rgba(255,255,255,.28)";c.stroke();
 c.save();
 shape(12);c.clip();
 c.fillStyle="rgba(255,255,255,.16)";
 c.beginPath();
 c.ellipse(cx-half*0.34,cy-half*0.52,half*0.42,half*0.18,
  -0.5,0,6.29);
 c.fill();
 c.restore();
}
function treeNodeSprite(n,state,badge){
 const btnName=(n.center||isImportantNode(n))
  ?(state==="buy"?"btn-round-red.png":"btn-round-blue.png")
  :state==="buy"?"btn-square-red.png"
  :state==="max"?"btn-square-blue.png"
  :"btn-square-blue-pressed.png";
 const btnImg=treeUiImg(btnName);
 const btnReady=!!(btnImg.complete&&btnImg.naturalWidth);
 const iconImg=treeIcon(n.icon);
 const iconReady=iconImg.complete&&iconImg.naturalWidth;
 /* icon nhúng tra theo icon hiện tại, rồi icon gốc trước khi
    ghi đè (107 towers/castle.webp), không loại towers/ nữa */
 const emb=treeEmbeddedIcon(n);
 const embReady=emb&&emb.complete&&emb.naturalWidth;
 const mystery=isMysteryNode(n);
 /* 0.2.52: icon nhúng Path2D là nguồn chính, vẽ thật ngay
    lần đầu; khóa đệm gồm trạng thái vẽ Path2D thành công,
    không đệm sprite trống khi icon chưa sẵn */
 const hasPath=!mystery&&!!treeEmbeddedPathItem(n);
 const key=n.id+"|"+state+"|"+(badge||"")+"|"+(mystery?"?":"")+"|"+
  (btnReady?1:0)+
  (hasPath?3:iconReady?2:embReady?1:0);
 let sp=treeNodeSpriteCache.get(key);
 if(sp)return sp;
 const S=192,cv=document.createElement("canvas");
 cv.width=cv.height=S;
 const c=cv.getContext("2d");
 const size=128,cx=S/2,cy=S/2-8;
 c.save();
 c.shadowColor=state==="buy"?"rgba(255,185,33,.45)":"rgba(0,0,0,.5)";
 c.shadowBlur=state==="buy"?10:10;c.shadowOffsetY=4;
 if(state==="buy")c.filter="brightness(1.06) saturate(1.05)";
 else if(state==="poor")c.filter="grayscale(.45) brightness(.82)";
 if(btnReady){
  c.imageSmoothingEnabled=false;
  c.drawImage(btnImg,cx-size/2,cy-size/2,size,size);
 }else{
  /* thiếu ảnh khung ngoài: khung vẽ tay trên canvas, nút
     không bao giờ trong suốt trong bản đóng gói một file */
  drawTreeNodeFrameFallback(c,n,state,cx,cy,size);
 }
 c.restore();
 c.save();
 if(state==="poor")c.globalAlpha=.88;
 if(state==="buy")c.filter="brightness(1.05) saturate(1.04)";
 else if(state==="poor")c.filter="grayscale(.35) brightness(.92)";
 const isz=size*(n.center?0.66:isImportantNode(n)?0.62:0.66);
 let iconDrawn=mystery;
 if(mystery){
  c.font='800 64px "Philosopher",sans-serif';
  c.textAlign="center";c.textBaseline="middle";
  c.fillStyle="#e8ddc9";
  c.shadowColor="rgba(0,0,0,.55)";c.shadowOffsetY=3;
  c.fillText("?",cx,cy+2);
 }else if(drawTreeEmbeddedPath(c,n,cx,cy,isz)){
  /* icon cây vẽ thẳng Path2D từ SVG nhúng ngay lần đầu,
     không chờ file ngoài, không phụ thuộc ảnh SVG tải */
  iconDrawn=true;
 }else if(iconReady){
  c.imageSmoothingEnabled=true;
  c.shadowColor="rgba(0,30,45,.55)";c.shadowOffsetY=3;
  c.drawImage(iconImg,cx-isz/2,cy-isz/2,isz,isz);
  iconDrawn=true;
 }else if(embReady){
  c.imageSmoothingEnabled=true;
  c.drawImage(emb,cx-isz/2,cy-isz/2,isz,isz);
  iconDrawn=true;
 }
 /* không thoi vàng dự phòng, không ô trống đệm vĩnh viễn:
    chưa vẽ được icon thì không đệm sprite, icon nạp xong
    xóa đệm và vẽ lại */
 c.restore();
 if(badge){
  c.save();
  c.font='700 21px "Philosopher",sans-serif';
  const tw=c.measureText(badge).width;
  const ribH=30,ribW=tw+22,ribY=cy+size/2-ribH*0.42;
  c.fillStyle="rgba(62,50,41,.88)";
  c.strokeStyle="rgba(232,221,201,.35)";
  c.lineWidth=1.5;
  c.shadowColor="rgba(0,0,0,.35)";c.shadowBlur=3;c.shadowOffsetY=1.5;
  c.beginPath();
  if(c.roundRect)c.roundRect(cx-ribW/2,ribY,ribW,ribH,ribH/2);
  else c.rect(cx-ribW/2,ribY,ribW,ribH);
  c.fill();c.stroke();
  c.shadowBlur=0;c.shadowOffsetY=0;
  c.fillStyle=state==="max"?"#d9c58f":"#e8ddc9";
  c.textAlign="center";c.textBaseline="middle";
  c.shadowColor="rgba(0,0,0,.55)";c.shadowOffsetY=1;
  c.fillText(badge,cx,ribY+ribH/2+1);
  c.restore();
 }
 sp=cv;
 if(iconDrawn)treeNodeSpriteCache.set(key,sp);
 if(treeNodeSpriteCache.size>400)treeNodeSpriteCache.clear();
 return sp;
}
function treeBackgroundCanvas(w,h,dpr){
 const bgImg=treeBgImages[treeBgIndex];
 const ready=bgImg&&bgImg.complete&&bgImg.naturalWidth>0;
 const key=Math.round(w)+"x"+Math.round(h)+"@"+dpr+"|"+
  treeBgIndex+"|"+(ready?1:0);
 if(treeBgCanvas&&treeBgKey===key)return treeBgCanvas;
 const cv=document.createElement("canvas");
 cv.width=Math.max(1,Math.round(w*dpr));
 cv.height=Math.max(1,Math.round(h*dpr));
 const c=cv.getContext("2d");
 c.setTransform(dpr,0,0,dpr,0,0);
 if(ready)drawTreeBackground(c,bgImg,w,h);
 else{
  const grad=c.createRadialGradient(w/2,h/2,60,w/2,h/2,w*0.75);
  grad.addColorStop(0,"#f3e7cb");grad.addColorStop(1,"#e3d2ae");
  c.fillStyle=grad;c.fillRect(0,0,w,h);
 }
 c.fillStyle="rgba(0,0,0,"+TREE_BG_DARKEN+")";
 c.fillRect(0,0,w,h);
 treeBgCanvas=cv;treeBgKey=key;
 return cv;
}
function drawSkillTree(){
 if(treeDrawQueued)return;
 treeDrawQueued=true;
 requestAnimationFrame(()=>{treeDrawQueued=false;drawTreeNow()});
}
function drawTreeNow(){
 const cv=$("treeCanvas");if(!cv)return;
 const wrap=$("treeWrap"),r=wrap.getBoundingClientRect();
 if(r.width<10||r.height<10)return;
 const sizeKey=Math.round(r.width)+"x"+Math.round(r.height);
 if(!treeFramed||(treeLastSize&&treeLastSize!==sizeKey&&
   !treeUserMoved)){
  treeFramed=true;
  const visAll=treeVisibleNodes();
  if(visAll.length){
   /* khung nhìn ban đầu chỉ theo nút ĐANG LỘ như gốc
      v0.2.35: save mới chỉ có 107 nên camera quanh 107,
      không bao quát toàn bộ 52 nút chưa lộ */
   const bw2=Math.max(...visAll.map(n=>n.x))-
    Math.min(...visAll.map(n=>n.x));
   const bh2=Math.max(...visAll.map(n=>n.y))-
    Math.min(...visAll.map(n=>n.y));
   const core=(bw2<=1700&&bh2<=1200)?visAll:visAll.filter(n=>
    skillLv(n.id)>0||Math.hypot(n.x,n.y)<=620);
   const frame=treeFrameFor(core.length?core:visAll);
   if(frame)treeView=frame;
  }
 }
 treeLastSize=sizeKey;
 treeCamStep(performance.now());
 /* 0.2.60: canvas cây trần DPR 1,25 mobile/tablet,
    1,5 máy tính như cũ */
 const dpr=Math.min(
  (typeof isMobileLayout==="function"&&isMobileLayout())?1.25:1.5,
  window.devicePixelRatio||1);
 const cw=Math.round(r.width*dpr),ch=Math.round(r.height*dpr);
 if(cv.width!==cw||cv.height!==ch){cv.width=cw;cv.height=ch}
 const c=cv.getContext("2d");
 c.setTransform(1,0,0,1,0,0);
 c.drawImage(treeBackgroundCanvas(r.width,r.height,dpr),0,0);
 c.setTransform(dpr,0,0,dpr,0,0);
 const ox=r.width/2+treeView.x,oy=r.height/2+treeView.y,z=treeView.zoom;
 if(typeof positionSkillBaucuaBtn==="function")positionSkillBaucuaBtn(ox,oy,z,r);
 const nowMs=performance.now();
 const vis=treeVisibleNodes();
 const visIds=new Set(vis.map(n=>n.id));
 /* nhãn nhánh: neo trọng tâm cụm nút đã lộ, đẩy ra xa tâm,
    kẹp trong vùng an toàn; vùng an toàn đệm theo cỡ màn hình */
 if(treeSafeKey!==sizeKey){
  treeSafeCache=treeSafeRect(r);treeSafeKey=sizeKey;
 }
 const safe=treeSafeCache;
 const labelFont=Math.max(10,Math.min(17,17*z*1.7));
 c.font='800 '+labelFont+
  'px "Vollkorn","Philosopher",serif';
 c.textAlign="center";c.textBaseline="middle";
 Object.entries(TREE_BRANCHES).forEach(([key,br])=>{
  /* nhãn nhánh chỉ hiện khi nhánh đã lộ (nút đầu nhánh đã
     hiện); nút tâm 107 không tính là nhánh LÂU ĐÀI đã lộ,
     save mới chỉ thấy 107 và không nhãn nhánh nào */
  const first=treeNodeById(br.first);
  if(!first||!visIds.has(first.id))return;
  {
   const st=treeRevealState(first.id,nowMs);
   if(st&&st.phase==="wait")return;
  }
  let sx=0,sy=0,cnt=0;
  vis.forEach(n=>{if(n.branch===key&&!n.center){
   sx+=n.x;sy+=n.y;cnt++}});
  if(!cnt)return;
  const cxw=sx/cnt,cyw=sy/cnt;
  let dx=cxw,dy=cyw;
  if(Math.hypot(dx,dy)<40){dx=first?first.x:0;dy=first?first.y:-1}
  const dl=Math.max(1,Math.hypot(dx,dy));
  const tw=c.measureText(br.name).width;
  const bw=tw+24,bh=labelFont+13;
  let lx=ox+cxw*z+(dx/dl)*(bw/2+52*z+18);
  let ly=oy+cyw*z+(dy/dl)*(bh/2+52*z+18);
  lx=clamp(lx,safe.left+bw/2,Math.max(safe.left+bw/2,safe.right-bw/2));
  ly=clamp(ly,safe.top+bh/2,Math.max(safe.top+bh/2,safe.bottom-bh/2));
  if(lx+bw/2<0||lx-bw/2>r.width||ly+bh/2<0||ly-bh/2>r.height)return;
  /* nhãn nhánh không nằm đè/dưới nút nào đang lộ: thử đẩy
     tiếp hướng ra xa tâm rồi các hướng quanh, không chỗ
     trống thì ẩn nhãn thay vì đè nút */
  const labelHitsNode=(x,y)=>vis.some(n=>{
   const half=(n.center?TREE_CENTER_SIZE:TREE_NODE_SIZE)*z/2+4;
   return Math.abs(ox+n.x*z-x)<bw/2+half&&
    Math.abs(oy+n.y*z-y)<bh/2+half;});
  if(labelHitsNode(lx,ly)){
   const ux=dx/dl,uy=dy/dl;
   const tries=[[ux,uy,1],[ux,uy,2],[-uy,ux,1],[uy,-ux,1],
    [-uy,ux,2],[uy,-ux,2],[ux-uy,uy+ux,1],[ux+uy,uy-ux,1]];
   let placed=false;
   for(const [vx,vy,mul] of tries){
    const vl=Math.max(1,Math.hypot(vx,vy));
    const tx=clamp(lx+vx/vl*(bw/2+56*z)*mul,
     safe.left+bw/2,Math.max(safe.left+bw/2,safe.right-bw/2));
    const ty=clamp(ly+vy/vl*(bh/2+56*z)*mul,
     safe.top+bh/2,Math.max(safe.top+bh/2,safe.bottom-bh/2));
    if(!labelHitsNode(tx,ty)){lx=tx;ly=ty;placed=true;break}
   }
   if(!placed)return;
  }
  c.globalAlpha=.96;
  c.fillStyle="rgba(43,33,25,.94)";
  c.beginPath();
  if(c.roundRect)c.roundRect(lx-bw/2,ly-bh/2,bw,bh,9);
  else c.rect(lx-bw/2,ly-bh/2,bw,bh);
  c.fill();
  c.strokeStyle="rgba(255,217,77,.55)";c.lineWidth=1.5;c.stroke();
  c.fillStyle=br.color;
  c.fillText(br.name,lx,ly+1);
  c.globalAlpha=1;
 });
 c.textBaseline="alphabetic";
 /* dây nối: line cũ trắng liền, line mới xanh đứt nét vẽ dần.
    0.2.48: thêm nét lót nâu sẫm dưới mọi line, nét trắng cũ
    trên giấy kem gần như vô hình trong bản đóng gói; bố cục
    đường nối giữ nguyên, chỉ tăng tương phản vừa phải. */
 const mixBlueWhite=t=>{
  const b=[53,182,255],w=[255,255,255];
  return "rgb("+b.map((v,i)=>Math.round(v+(w[i]-v)*t)).join(",")+")";
 };
 c.lineCap="round";c.lineJoin="round";
 SKILL_LINKS.forEach(link=>{
  if(!visIds.has(link.b))return;
  const pts=treeLinkPoints(link).map(q=>({x:ox+q.x*z,y:oy+q.y*z}));
  if(pts.length<2)return;
  const pa=pts[0],pb=pts[pts.length-1];
  if(Math.max(pa.x,pb.x)<-60||Math.min(pa.x,pb.x)>r.width+60||
     Math.max(pa.y,pb.y)<-60||Math.min(pa.y,pb.y)>r.height+60)return;
  const st=treeLinkRevealState(link,nowMs);
  const trace=(frac)=>{
   const total=treePolyLength(pts);
   let remain=total*frac;
   c.beginPath();c.moveTo(pa.x,pa.y);
   for(let i=1;i<pts.length;i++){
    const seg=Math.hypot(pts[i].x-pts[i-1].x,pts[i].y-pts[i-1].y);
    if(remain>=seg){c.lineTo(pts[i].x,pts[i].y);remain-=seg}
    else{
     const t=seg?remain/seg:0;
     const ex=pts[i-1].x+(pts[i].x-pts[i-1].x)*t;
     const ey=pts[i-1].y+(pts[i].y-pts[i-1].y)*t;
     c.lineTo(ex,ey);return{x:ex,y:ey};
    }
   }
   return{x:pb.x,y:pb.y};
  };
  const strokeUnderlay=(frac,coreWidth)=>{
   c.strokeStyle="rgba(74,52,32,.55)";
   c.lineWidth=coreWidth+Math.max(1.6,2*z);
   c.setLineDash([]);
   trace(frac);c.stroke();
  };
  if(!st){
   const coreWidth=Math.max(1.4,2.4*z);
   strokeUnderlay(1,coreWidth);
   c.strokeStyle="rgba(255,255,255,.92)";
   c.lineWidth=coreWidth;
   c.setLineDash([]);
   trace(1);c.stroke();
  }else if(st.phase==="draw"){
   const p=clamp(st.p,0,1);
   const coreWidth=Math.max(1.3,2.1*z);
   strokeUnderlay(p,coreWidth);
   c.strokeStyle="#35b6ff";
   c.lineWidth=coreWidth;
   c.setLineDash([14,10]);
   const end=trace(p);c.stroke();
   c.setLineDash([]);
   c.fillStyle="#bfe9ff";
   c.strokeStyle="rgba(74,52,32,.55)";c.lineWidth=1.2;
   c.beginPath();c.arc(end.x,end.y,Math.max(2.2,3.4*z),0,6.29);
   c.fill();c.stroke();
  }else if(st.phase==="settle"){
   const q=clamp(st.p,0,1),e=1-Math.pow(1-q,2);
   const segLen=treePolyLength(pts);
   const grad=c.createLinearGradient(pa.x,pa.y,pb.x,pb.y);
   grad.addColorStop(0,mixBlueWhite(clamp(e*1.5,0,1)));
   grad.addColorStop(0.55,mixBlueWhite(clamp(e*1.5-0.35,0,1)));
   grad.addColorStop(1,mixBlueWhite(clamp(e*1.5-0.7,0,1)));
   const coreWidth=Math.max(1.3,(2.1+0.3*e)*z);
   strokeUnderlay(1,coreWidth);
   c.strokeStyle=grad;
   c.lineWidth=coreWidth;
   c.setLineDash([14+(segLen-14)*e,10*(1-e)]);
   trace(1);c.stroke();
   c.setLineDash([]);
  }
 });
 /* nút: dán ảnh đệm theo trạng thái, nhãn cấp hiện tại dưới nút */
 const now=performance.now()/1000;
 vis.forEach(n=>{
  const reveal=treeRevealState(n.id,nowMs);
  let revealAlpha=1,revealScale=1;
  if(reveal){
   if(reveal.phase==="wait")return;
   if(reveal.phase==="draw"){
    if(reveal.p<0.82)return;
    const t=(reveal.p-0.82)/0.18;
    revealAlpha=t;revealScale=0.72+0.28*t;
   }
  }
  const px=ox+n.x*z,py=oy+n.y*z;
  const lv=skillLv(n.id);
  const unlocked=skillUnlocked(n.id);
  const state=treeNodeState(n,lv,unlocked);
  let scale=1;
  if(treeHover===n.id){
   const t=Math.min(1,(performance.now()-treeHoverAt)/160);
   scale=1+0.09*(1-Math.pow(1-t,3));
  }
  if(isImportantNode(n))
   scale*=1+Math.sin(now*2.8+n.x*0.01+n.y*0.013)*0.018;
  scale*=revealScale;
  const size=(n.center?TREE_CENTER_SIZE:TREE_NODE_SIZE)*z*scale;
  if(px<-size||px>r.width+size||py<-size||py>r.height+size)return;
  if(state==="buy"){
   const gs=size*1.30;
   c.globalAlpha=revealAlpha*0.8;
   c.drawImage(treeGlowImg(),px-gs/2,py-gs/2-8*size/128,gs,gs);
   c.globalAlpha=1;
  }
  const badge=treeNodeBadge(n,lv);
  const sp=treeNodeSprite(n,state,badge);
  const ds=size*192/128;
  c.globalAlpha=revealAlpha;
  c.drawImage(sp,px-ds/2,py-ds/2-8*size/128,ds,ds);
  if(n.refundable&&lv>0){
   const rr=Math.max(9,size*0.21);
   const rx=px+size*0.42,ry=py-size*0.42;
   c.save();
   c.beginPath();c.arc(rx,ry,rr,0,Math.PI*2);
   c.fillStyle="#c92a2a";c.fill();
   c.lineWidth=Math.max(1.5,rr*0.16);c.strokeStyle="#fff5d6";c.stroke();
   c.strokeStyle="#ffffff";c.lineWidth=Math.max(2,rr*0.26);c.lineCap="round";
   c.beginPath();c.moveTo(rx-rr*0.46,ry);c.lineTo(rx+rr*0.46,ry);c.stroke();
   c.restore();
  }
  c.globalAlpha=1;
 });
}
function treeRefundAt(clientX,clientY){
 const cv=$("treeCanvas");if(!cv)return null;
 const r=cv.getBoundingClientRect(),z=treeView.zoom;
 const ox=r.width/2+treeView.x,oy=r.height/2+treeView.y;
 const mx=clientX-r.left,my=clientY-r.top;
 for(const n of treeVisibleNodes()){
  if(!n.refundable||skillLv(n.id)<=0)continue;
  const size=(n.center?TREE_CENTER_SIZE:TREE_NODE_SIZE)*z;
  const rr=Math.max(12,size*0.24);
  const rx=ox+n.x*z+size*0.42,ry=oy+n.y*z-size*0.42;
  if(Math.hypot(mx-rx,my-ry)<=rr+4)return n;
 }
 return null;
}
function startTreeAnimation(){
 if(treeAnimOn)return;treeAnimOn=true;
 /* vẽ lại tối đa 30 khung/giây cho nút quan trọng thở nhẹ;
    riêng lúc line khai mở đang chạy thì vẽ mọi khung */
 let lastDraw=0;
 const tick=now=>{
  if(wsTab!=="tree"||$("upgrades").classList.contains("hidden")){
   treeAnimOn=false;return;
  }
  /* 0.2.60: cây đứng yên chỉ vẽ lại 15 khung/giây trên
     mobile/tablet cho nút quan trọng thở nhẹ, kéo/phóng
     và khai mở đường vẫn vẽ mọi khung qua drawSkillTree */
  const idleGap=(typeof isMobileLayout==="function"&&
   isMobileLayout())?66:33;
  if(treeRevealActive()||now-lastDraw>=idleGap){
   lastDraw=now;drawTreeNow();
  }
  requestAnimationFrame(tick);
 };
 requestAnimationFrame(tick);
}
/* Danh hiệu Nhân Phẩm theo cấp (Sheet nút 003): cấp 0 là
   "Dưới Đáy Xã Hội" như trước, Lv1-10 đúng danh hiệu Sheet */
const LUCK_TITLES=[
 "Dưới Đáy Xã Hội",
 "Nghèo Cực Nghèo",
 "Được Donate 40k từ người ẩn danh",
 "Rơi điện thoại không vỡ màn",
 "Mất Ví tiền nhưng tìm lại nguyên vẹn",
 "Vừa kịp Refund game này dưới 2h",
 "Được tăng lương dù chả làm gì",
 "Trúng số nhưng không để ai biết",
 "Đến 40 tuổi chưa thấy bệnh gì nặng",
 "Làm game AI Slop vẫn bán được 666 bản",
 "Phí 1 triệu Vàng với niềm tin là tiền có thể mua được May Mắn",
 "Thần Tài Gõ Cửa Lúc 3 Giờ Sáng",
 "Sở Hữu Cổ Phần Nhà Cái Mèo NguyeZ",
 "Đấng Tạo Hóa Của Nhân Phẩm"];
/* Tooltip cây (0.1.51, tách Máu/Giáp 0.1.52): ngắn gọn, xuống
   dòng, KHÔNG lặp tên chỉ số lần hai, KHÔNG "điểm %". Nút
   Máu + Giáp tách 2 dòng riêng: Máu ghi % (0% -> 25%) vì Máu
   mỗi tháp/Tướng khác nhau, Giáp ghi số cố định cộng thẳng
   (0 -> 100) như nhau cho mọi tháp/Tướng/Lâu Đài. Chỉ số phần
   trăm còn lại biểu thị bằng số gốc kèm dấu % (100% -> 125%,
   0.1.57 Ngài chốt). Mọi dòng
   chỉ số dạng BẢNG: cột nhãn | cột số hiện tại TRẮNG | cột mũi
   tên | cột số cấp sau XANH LÁ, các cột thẳng hàng, bề rộng
   cột tính theo dòng dài nhất, cách đều vừa phải. Máu/Giáp tô
   màu qua kwHTML. */
const numCurHTML=v=>'<span class="num-cur">'+kwHTML(v)+"</span>";
const numNextHTML=v=>'<span class="num-next">'+kwHTML(v)+"</span>";
const numArrowHTML='<span class="num-arrow">→</span>';
function treeFmtVal(n,v){
 switch(n.fmt){
  case "pct":case "bowDmg":return fmtN(100+v)+"%";
  case "bonusPct":return "+"+fmtN(v)+"%";
  case "bowDmgFlat":return "+"+fmtN(v);
  case "abs":return fmtN(v);
  case "sec":return fmtN(v);
  case "mouseDmg":return fmtN(v);
  case "mouseSpeed":return fmtDecimal(v,2);
  case "critRate":return fmtN(v)+"%";
  case "critDmg":return fmtN(220+v)+"%";
  case "magnet":return v>0?tr("STAT_FMT_SECONDS",{n:fmtN(v)})
   :tr("TREE_NOT_PULLING");
  case "shield":return fmtN(v);
  case "regenPct":
   return (v>0?fmtDecimal(v,2):"0")+"%";
  default:return fmtN(v);
 }
}
/* nhãn ngắn cột 1 cho dòng chỉ số chính của nút */
function treeStatLabel(n){
 const byCode={"001":"EXP","009":"STAT_GOLD",
  "004":"STAT_DAMAGE","215":"STAT_DAMAGE",
  "313":"STAT_DAMAGE",
  "005":"STAT_ATTACK_SPEED","006":"STAT_CRIT",
  "007":"STAT_CRIT_DAMAGE","008":"STAT_RANGE",
  "216":"STAT_CRIT","217":"STAT_CRIT_DAMAGE","218":"STAT_ATTACK_RANGE",
  "101":"STAT_DAMAGE","108":"STAT_DAMAGE",
  "102":"STAT_SHIELD_MAX",
  "103":"STAT_FIRE_RATE","104":"STAT_HP","105":"STAT_ARMOR",
  "106":"STAT_REGEN","410":"STAT_DURATION"};
 if(byCode[n.code])return tr(byCode[n.code]);
 if(n.branch==="towers")
  return tr(["202","205","208","211"].includes(n.code)
   ?"STAT_DAMAGE":"STAT_FIRE_RATE");
 if(n.branch==="minions")return tr("STAT_HP");
 if(n.branch==="skills")return tr("STAT_DAMAGE");
 return n.effLabel;
}
/* Dòng tooltip: {row:[nhãn, hiện tại, cấp sau|null, hậu tố]}
   hoặc {text:html} cho dòng chữ thường. */
function treeNodeLines(n){
 const lv=skillLv(n.id),maxed=lv>=n.max;
 const cur=lv>0?n.vals[Math.min(lv,n.vals.length)-1]:n.baseVal;
 const next=maxed?cur:n.vals[lv];
 const row=(label,a,b,suffix)=>({row:[label,a,
  maxed||b==null?null:b,suffix||""]});
 if(n.kind==="ultUnlock"){
  const sk=SKILLS.find(x=>x.id===n.ultSkill);
  return[row(tr("TREE_KEY"),sk?sk.key:"-",null),
   row(tr("TREE_FULLSCREEN"),
    (typeof ultDuration==="function"?ultDuration():5),null,
    tr("UNIT_SECONDS")),
   row(tr("TREE_COOLDOWN"),
    (typeof ultCooldown==="function"?ultCooldown():60),null,
    tr("UNIT_SECONDS"))];
 }
 if(n.kind==="slot"){
  const count=Math.min(8,2+lv);
  return[row(tr("TREE_TOWER_SLOTS"),fmtN(count),
    fmtN(Math.min(8,count+1))),
   row(tr("TREE_HERO_SLOTS"),fmtN(count*2),
    fmtN(Math.min(8,count+1)*2))];
 }
 if(n.kind==="evoEarly"||n.kind==="evoEarlyTower"){
  const unit=n.kind==="evoEarlyTower"?"Tháp":"Tướng";
  const tiers=[
   {lv:1,name:"Thường",color:"#d1d5db"},
   {lv:2,name:"Hiếm",color:"#4ade80"},
   {lv:3,name:"Sử Thi",color:"#c084fc"}
  ];
  const lines=[{text:kwHTML(trSource("Giảm 1 cấp tiến hoá "+unit+" (Lv10 → Lv9):"))}];
  tiers.forEach(t=>{
   const on=lv>=t.lv,isNext=lv+1===t.lv;
   const mark=on?"✓":isNext?"→":"○";
   const op=on?"1":isNext?"0.95":"0.48";
   lines.push({text:
    '<div style="display:flex;align-items:center;gap:6px;opacity:'+op+'">'+
    '<b style="color:'+(on?"#7bf19a":isNext?"#ffd94d":"#8fa39b")+'">'+mark+'</b>'+
    '<span>Lv'+t.lv+':</span>'+
    '<b style="color:'+t.color+'">'+t.name+'</b>'+
    (on?'<span style="color:#7bf19a;font-size:12px">(Đã mở)</span>':
     isNext?'<span style="color:#ffd94d;font-size:12px">(Cấp tiếp)</span>':"")+
    '</div>'});
  });
  return lines;
 }
 if(n.kind==="chestLuck")return[];
 if(n.kind==="respawn"){
  return[row(tr("TREE_RESPAWN"),fmtDecimal(lv>0?cur:12),
   fmtDecimal(next),tr("UNIT_SECONDS"))];
 }
 if(n.kind==="startArcher"||n.kind==="startHero"){
  const uName=n.kind==="startHero"?"Kiếm Sĩ":"Tháp Cung";
  const out=[row(tr("TREE_START"),
   lv===0?tr("TREE_NOT_YET"):trSource(uName)+" Lv"+lv,
   lv===0?trSource(uName)+" Lv1":"Lv"+(lv+1))];
  if(lv>0)out.push({text:'<span style="color:#7bf19a">'+kwHTML(trSource("Bấm dấu − góc trên phải để hoàn 100% tài nguyên"))+"</span>"});
  return out;
 }
 if(n.kind==="cdr"){
  const total=treeFx().cdrLv;
  return[row(tr("TREE_COOLDOWN"),fmtN(60-3*total),
   fmtN(60-3*(total+1)),tr("UNIT_SECONDS"))];
 }
 if(n.kind==="chain"){
  return[row(tr("TREE_CHAIN_EXTRA"),fmtN(cur),fmtN(next))];
 }
 if(n.kind==="speedUnlock"){
  return[{text:kwHTML(tr("TREE_SHOW_SPEED_BTN"))},
   row(tr("STAT_ATTACK_SPEED"),"+"+fmtN(lv>0?cur:0)+"%",
    maxed?null:"+"+fmtN(next)+"%")];
 }
 if(n.kind==="waiting"){
  return[{text:kwHTML(tr("TREE_WAITING"))}];
 }
 if(n.kind==="mouseEffectRate"){
  return[row(tr("TREE_EFFECT_RATE"),fmtN(cur)+"%",fmtN(next)+"%")];
 }
 if(n.kind==="thienThu"){
  const stunCur=lv>0?THIEN_THU_STUN_SEC[lv-1]:0;
  const stunNext=THIEN_THU_STUN_SEC[Math.min(lv,4)];
  return[row(tr("STAT_DAMAGE"),fmtN(cur)+"%",fmtN(next)+"%"),
   row(tr("TREE_STUN"),fmtDecimal(stunCur,2),
    fmtDecimal(stunNext,2),tr("UNIT_SECONDS"))];
 }
 if(n.kind==="thienDinh"){
  return[row(tr("STAT_DAMAGE"),fmtN(cur)+"%",fmtN(next)+"%")];
 }
 if(n.kind==="comfort"||n.kind==="comfort2"){
  return[row(tr("TREE_COMFORT_GOLD"),fmtN(cur),fmtN(next),
    tr("STAT_GOLD").toLowerCase()),
   {text:kwHTML(trSource("Thua trận sau 30 giây nhận ngay phần vàng an ủi này (cộng dồn Bậc 1 + Bậc 2)"))}];
 }
 if(n.kind==="comfortGem"||n.kind==="comfortGem2"){
  return[row(trSource("Linh Thạch an ủi"),fmtN(cur),fmtN(next),
    trSource("Linh Thạch")),
   {text:kwHTML(trSource("Thua trận sau 30 giây nhận ngay Linh Thạch an ủi này (cộng dồn Bậc 1 + Bậc 2)"))}];
 }
 if(n.kind==="desertResist"){
  return[row(trSource("Giảm phạt Sa Mạc"),fmtN(cur)+"%",fmtN(next)+"%"),
   {text:kwHTML(trSource("Giảm trực tiếp mức trừ sát thương, tốc đánh và tầm đánh của môi trường Sa Mạc"))}];
 }
 if(n.kind==="gateEliteDmg"){
  return[row(trSource("ST lên Ụ Cát & Tinh Anh"),"+"+fmtN(cur)+"%","+"+fmtN(next)+"%"),
   {text:kwHTML(trSource("Tăng sát thương đánh vào Ụ Cát, Rương thưởng và Quái Tinh Anh"))}];
 }
 if(n.kind==="startChestCount"){
  return[row(trSource("Rương đầu trận"),fmtN(lv),fmtN(Math.min(n.max,lv+1)))];
 }
 if(n.kind==="startChestTier"){
  const tName=t=>({0:"-",2:"Hiếm",3:"Sử Thi",4:"Huyền Thoại",5:"Thần Thoại"}[t]||"-");
  return[row(trSource("Phẩm chất bảo đảm"),trSource(tName(cur)),
   maxed?null:trSource(tName(next)))];
 }
 if(n.kind==="heroStartBoost"||n.kind==="towerStartBoost"){
  const cntCur=lv>0?cur:0,cntNext=maxed?cntCur:next;
  const invCur=lv>0?(2+lv):0,invNext=maxed?invCur:(2+lv+1);
  return[row(trSource("Tướng gọi đầu (+1 cấp)"),fmtN(cntCur),fmtN(cntNext),trSource("tướng")),
   row(trSource("Bất tử khi ra sân"),fmtN(invCur),fmtN(invNext),tr("UNIT_SECONDS")),
   {text:kwHTML(trSource("Áp dụng cho các Tướng bạn chọn gọi đầu tiên trong trận (không tốn slot Cổ Vật)"))}];
 }
 if(n.kind==="towerRegen"){
  return[row(tr("STAT_REGEN"),fmtDecimal(cur,1)+"%",fmtDecimal(next,1)+"%",tr("UNIT_PER_SEC")),
   {text:kwHTML(trSource("Đầy máu sẽ hồi Giáp"))}];
 }
 if(n.kind==="reroll"){
  return[row(tr("TREE_REROLLS_PER_RUN"),fmtN(Math.min(5,lv)),
   fmtN(Math.min(5,lv+1)))];
 }
 if(n.kind==="cardBan"){
  return[row(trSource("Lượt cấm thẻ / màn"),fmtN(Math.min(5,lv)),
   fmtN(Math.min(5,lv+1)))];
 }
 if(n.center){
  return[{text:kwHTML(tr("TREE_UNLOCK_TREE"))}];
 }
 if(n.code==="002"){
  return[{text:kwHTML(tr("TREE_MAGNET_AUTO"))},
   row(tr("TREE_MAGNET_FARTHEST"),treeFmtVal(n,cur),
    treeFmtVal(n,next))];
 }
 /* Máu % · Giáp số cố định tách 2 dòng (0.1.52): toàn bộ tháp
    201, Thường/Hiếm/Sử thi 204/207/210, Tướng 301-310,
    Lâu Đài 104 (Máu %) và 105 (Giáp số cố định) */
 const pctRow=(label,a,b)=>row(label,fmtN(a)+"%",fmtN(b)+"%");
 const armorCur=n.armorFlat&&lv>0
  ?n.armorFlat[Math.min(lv,n.armorFlat.length)-1]:0;
 const armorNext=n.armorFlat
  ?n.armorFlat[Math.min(lv,n.armorFlat.length-1)]:0;
 const armorRow=()=>row(tr("STAT_ARMOR"),fmtN(armorCur),
  fmtN(armorNext));
 if(["201","204","207","210"].includes(n.code))
  return[pctRow(tr("STAT_HP"),cur,next),armorRow()];
 if(n.code==="104")return[pctRow(tr("STAT_HP"),cur,next)];
 if(n.code==="105")return[armorRow()];
 if(n.branch==="minions"&&n.minionKind){
  switch(n.minionKind){
   case "dmg":return[pctRow(tr("STAT_DAMAGE"),cur,next)];
   case "hp":return[pctRow(tr("STAT_HP"),cur,next)];
   case "armor":return[armorRow()];
   case "hpArmor":return[pctRow(tr("STAT_HP"),cur,next),armorRow()];
   case "critRate":return[row(tr("STAT_CRIT"),fmtN(cur)+"%",fmtN(next)+"%")];
   case "critDmg":return[row(tr("STAT_CRIT_DAMAGE"),fmtN(220+cur)+"%",fmtN(220+next)+"%")];
   case "rate":return[row(tr("STAT_ATTACK_SPEED"),"+"+fmtN(cur)+"%","+"+fmtN(next)+"%")];
   case "range":return[row(tr("STAT_ATTACK_RANGE"),"+"+fmtN(cur)+"%","+"+fmtN(next)+"%")];
  }
 }
 if(n.mouseTier){
  const ti=n.mouseTier-1;
  if(ti===0){
   const arr=MOUSE_TIER_VALS[0];
   const curV=lv>0?arr[Math.min(lv,arr.length)-1]:MOUSE_BASE_DMG;
   const nextV=maxed?curV:arr[Math.min(lv+1,arr.length)-1];
   return[row(tr("STAT_DAMAGE"),fmtN(curV),fmtN(nextV),tr("UNIT_PER_HIT"))];
  }
  const addTable=MOUSE_TIER_BONUS[ti]||[];
  const curAdd=lv>0?(addTable[Math.min(lv,addTable.length)-1]||0):0;
  const nextAdd=maxed?curAdd:(addTable[Math.min(lv+1,addTable.length)-1]||0);
  return[row(tr("STAT_DAMAGE"),"+"+fmtN(curAdd),"+"+fmtN(nextAdd),tr("UNIT_PER_HIT"))];
 }
 if(n.code==="103"){
  /* tốc bắn cung hiển thị đòn/giây (0.1.87): gốc 1,5, mỗi
     cấp nút cộng điểm % lên nhịp gốc đó */
  const hps=p=>fmtDecimal(1.5*(100+p)/100,2);
  return[row(tr("STAT_FIRE_RATE"),hps(cur),hps(next),
   tr("UNIT_HITS_PER_SEC"))];
 }
 const suffix={mouseDmg:tr("UNIT_PER_HIT"),
  mouseSpeed:tr("UNIT_HITS_PER_SEC"),sec:tr("UNIT_SECONDS"),
  regenPct:tr("UNIT_PER_SEC"),
  bowDmgFlat:tr("UNIT_PER_ARROW")}[n.fmt]||"";
 const lines=[row(treeStatLabel(n),
  treeFmtVal(n,cur),treeFmtVal(n,next),suffix)];
 if(n.code==="101"){
  const arrows=1+bowArrowsExtra(lv);
  const arrowsNext=1+bowArrowsExtra(Math.min(n.max,lv+1));
  lines.push(row(tr("STAT_ARROW_COUNT"),fmtN(arrows),
   fmtN(arrowsNext)));
 }
 return lines;
}
/* Bảng chỉ số: cột tính theo dòng dài nhất (max-content),
   cách đều 14px, số hiện tại căn phải thẳng hàng, mũi tên một
   cột riêng, số cấp sau căn trái thẳng hàng. */
function treeLinesHTML(items){
 let html="",group=[];
 const flush=()=>{
  if(!group.length)return;
  html+='<div class="tdtable">'+group.map(it=>{
   const[label,a,b,suffix,noArrow]=it.row;
   return '<span class="tdlab">'+kwHTML(label)+":</span>"+
    '<span class="tdcur num-cur">'+kwHTML(a)+
    (b==null&&suffix?' <span class="tdsuffix">'+kwHTML(suffix)+
     "</span>":"")+"</span>"+
    '<span class="tdarr">'+(b==null||noArrow?"":numArrowHTML)+"</span>"+
    '<span class="tdnext">'+(b==null?"":numNextHTML(b))+
    (b!=null&&suffix?' <span class="tdsuffix">'+kwHTML(suffix)+
     "</span>":"")+"</span>";
  }).join("")+"</div>";
  group=[];
 };
 items.forEach(it=>{
  if(it.row)group.push(it);
  else{flush();html+='<div class="tdline">'+it.text+"</div>"}
 });
 flush();
 return html;
}
/* Khối chi phí mọi nút (0.1.51): dòng hành động mờ phía trên,
   line mờ ngăn cách, ngay dưới line là số chi phí to hơn chữ
   tooltip thường 33%. Đủ tiền tệ nào thì số tiền tệ đó hiện
   màu của tiền tệ; từ 0.1.86 tooltip giấy kem sáng nên dùng
   bản sáng cùng tông trên nền tối (0.1.87, Ngài chốt cấm
   nền sáng viết chữ), chưa đủ vẫn màu cam hơi tối
   (0.1.58, Ngài chốt: xanh lá quá nổi bật).
   Mỗi tiền tệ một dòng cùng kiểu. */
function treeCostHTML(n,action,maxed){
 if(maxed)return '<div class="tdcostwrap">'+
  '<div class="tdcost" style="color:#ffd94d">'+
  kwHTML(tr("TREE_MAXED"))+"</div></div>";
 const p=skillCostParts(n),parts=[];
 if(p.coins)parts.push({text:tr("COST_GOLD",{n:fmtN(p.coins)}),
  color:"#ffd94d",enough:(save.coins||0)>=p.coins});
 if(p.gems)parts.push({text:tr("COST_GEMS",{n:fmtN(p.gems)}),
  color:"#4dd8ff",enough:(save.gems||0)>=p.gems});
 if(p.shards)parts.push({text:tr("COST_SHARDS",{n:fmtN(p.shards)}),
  color:"#ff8a7a",enough:(save.shards||0)>=p.shards});
 if(!parts.length)parts.push({text:tr("COST_GOLD",{n:0}),
  color:"#ffd94d",enough:true});
 return (action?'<div class="tdaction">'+kwHTML(action)+"</div>":"")+
  '<div class="tdcostwrap">'+
  parts.map(x=>'<div class="tdcost" style="color:'+
   (x.enough?x.color:"#e08a2e")+'">'+kwHTML(x.text)+
   "</div>").join("")+
  "</div>";
}
/* Nút có Bậc ghi trực tiếp Bậc N ngay trong tên nút (nowrap để
   chữ Bậc và số không bao giờ bị tách sang hai dòng). */
function treeNameHTML(name){
 const m=String(name).match(/^(.*?)\s+(Bậc \d+)$/);
 if(!m)return '<div class="tdname">'+kwHTML(name)+"</div>";
 return '<div class="tdname">'+kwHTML(m[1])+
  ' <span style="white-space:nowrap">'+kwHTML(m[2])+"</span></div>";
}
function treeTooltipHTML(n){
 if(!treeNodeVisible(n))return "";
 const lv=skillLv(n.id),unlocked=skillUnlocked(n.id),maxed=lv>=n.max;
 const buyable=unlocked&&!maxed&&!isTempLockedUltNode(n)&&
  nodeCanAfford(n);
 if(n.center){
  return '<div class="tdname">'+kwHTML(n.name)+"</div>"+
   '<div class="tdline">'+kwHTML(tr("TREE_UNLOCK_TREE"))+"</div>"+
   (maxed?'<div class="tdcostwrap"><div class="tdcost" '+
     'style="color:#ffd94d">'+kwHTML(tr("TREE_TREE_UNLOCKED"))+
     "</div></div>"
    :treeCostHTML(n,buyable?tr("TREE_TAP_TO_OPEN")
     :tr("TREE_NOT_ENOUGH_GOLD"),false));
 }
 const levelRow={row:[tr("TREE_LEVEL"),String(lv),null,""]};
 if(n.kind==="chestLuck"){
  if(isMysteryNode(n))
   return '<div class="tdname">?</div>';
  const curTitle=LUCK_TITLES[Math.min(lv,LUCK_TITLES.length-1)];
  const nextTitle=maxed?null:LUCK_TITLES[Math.min(lv+1,LUCK_TITLES.length-1)];
  return '<div class="tdname">'+kwHTML(curTitle)+"</div>"+
   (nextTitle?'<div class="tdline" style="color:#7bf19a">Tiếp theo: '+kwHTML(nextTitle)+"</div>":"")+
   treeCostHTML(n,maxed?"":buyable?tr("TREE_TAP_TO_UPGRADE"):
    unlocked?tr("TREE_NOT_ENOUGH"):tr("TREE_NOT_ELIGIBLE"),maxed);
 }
 const cg=skillCrossGateStatus(n);
 const action=n.kind==="waiting"
  ?tr("TREE_WAITING")
  :isTempLockedUltNode(n)
  ?tr("TREE_TEMP_LOCKED")
  :cg&&!cg.met
  ?("Cần tổng "+cg.need+" cấp ở các nhánh khác ("+cg.have+"/"+cg.need+")")
  :buyable?tr("TREE_TAP_TO_UPGRADE")
  :unlocked?tr("TREE_NOT_ENOUGH"):n.mouseTier>1
   ?tr("TREE_TIER_GATE",{n:n.mouseTier})
   :tr("TREE_PREV_NODE");
 if(n.kind==="waiting")
  return treeNameHTML(n.name)+
   treeLinesHTML(treeNodeLines(n));
 return treeNameHTML(n.name)+
  treeLinesHTML([levelRow].concat(treeNodeLines(n)))+
  treeCostHTML(n,action,maxed);
}
let treeTipNodeId=null,treeTipHideTimer=null,treeTipStamp="";
function showTreeTooltip(n,clientX,clientY){
 const tip=$("treeTip"),wrap=$("treeWrap");
 if(!n){hideTreeTooltip();return}
 if(treeTipHideTimer){clearTimeout(treeTipHideTimer);treeTipHideTimer=null}
 const isNew=treeTipNodeId!==n.id;
 const stamp=n.id+"|"+skillLv(n.id)+"|"+save.coins+"|"+save.gems+"|"+save.shards+"|"+skillUnlocked(n.id);
 if(!isNew&&stamp===treeTipStamp&&!tip.classList.contains("hidden"))return;
 if(isNew||stamp!==treeTipStamp){
  tip.innerHTML=treeTooltipHTML(n);
  tip.style.borderColor=isImportantNode(n)?"#ffd94d":n.color;
  tip.classList.toggle("important",isImportantNode(n));
  treeTipNodeId=n.id;treeTipStamp=stamp;
 }
 tip.classList.remove("hidden");
 const wr=wrap.getBoundingClientRect(),z=treeView.zoom;
 const nx=wr.width/2+treeView.x+n.x*z,ny=wr.height/2+treeView.y+n.y*z;
 const half=(n.center?TREE_CENTER_SIZE:TREE_NODE_SIZE)*z/2;
 const tw=tip.offsetWidth,th=tip.offsetHeight;
 let side="right",x=nx+half+16;
 if(x+tw>wr.width-10){side="left";x=nx-half-16-tw}
 if(x<8){side="right";x=Math.max(8,Math.min(nx+half+16,wr.width-tw-8))}
 const y=Math.max(8,Math.min(ny-th/2,wr.height-th-8));
 tip.style.left=x+"px";
 tip.style.top=y+"px";
 tip.classList.toggle("tip-left",side==="left");
 tip.classList.toggle("tip-right",side==="right");
 if(isNew){
  tip.classList.remove("show");
  void tip.offsetWidth;
  tip.classList.add("show");
 }
}
function hideTreeTooltip(){
 const tip=$("treeTip");
 treeTipNodeId=null;treeTipStamp="";
 tip.classList.remove("show");
 if(treeTipHideTimer)clearTimeout(treeTipHideTimer);
 treeTipHideTimer=setTimeout(()=>{tip.classList.add("hidden");treeTipHideTimer=null},170);
}
function renderTreeDetail(){
 const box=$("treeDetail");if(box)box.classList.add("hidden");
}
function treeNodeClientRect(nodeId){
 const cv=$("treeCanvas");
 if(!cv||typeof SKILL_NODES==="undefined")return null;
 const n=SKILL_NODES.find(x=>nodeId?x.id===nodeId:x.center);
 if(!n)return null;
 const r=cv.getBoundingClientRect();
 if(r.width<=0||r.height<=0)return null;
 const ox=r.width/2+treeView.x,oy=r.height/2+treeView.y,z=treeView.zoom||1;
 const sz=(n.center?TREE_CENTER_SIZE:TREE_NODE_SIZE)*z;
 const cx=r.left+ox+n.x*z,cy=r.top+oy+n.y*z;
 return {left:cx-sz/2,top:cy-sz/2,right:cx+sz/2,bottom:cy+sz/2,width:sz,height:sz};
}
function treeNodeAt(clientX,clientY){
 const cv=$("treeCanvas"),r=cv.getBoundingClientRect();
 const mx=clientX-r.left,my=clientY-r.top;
 const ox=r.width/2+treeView.x,oy=r.height/2+treeView.y,z=treeView.zoom;
 const nowMs=performance.now();
 let best=null,bd=1e9;
 SKILL_NODES.forEach(n=>{
  /* nút ẩn hoặc line chưa vẽ tới thì không bấm/rê được */
  if(!treeNodeVisible(n))return;
  const st=treeRevealState(n.id,nowMs);
  if(st&&(st.phase==="wait"||
   (st.phase==="draw"&&st.p<0.82)))return;
  const d=Math.hypot(ox+n.x*z-mx,oy+n.y*z-my);
  if(d<bd){bd=d;best=n}
 });
 if(!best)return null;
 const half=(best.center?TREE_CENTER_SIZE:TREE_NODE_SIZE)*z/2;
 return bd<half+16?best:null;
}
/* kéo cây không để toàn bộ nút trôi khỏi màn hình: luôn
   giữ ít nhất một phần cụm nút đã lộ trong khung */
function clampTreeView(){
 const cv=$("treeCanvas");if(!cv)return;
 const r=cv.getBoundingClientRect(),z=treeView.zoom;
 const vis=treeVisibleNodes();if(!vis.length)return;
 let minX=1e9,maxX=-1e9,minY=1e9,maxY=-1e9;
 vis.forEach(n=>{
  minX=Math.min(minX,n.x);maxX=Math.max(maxX,n.x);
  minY=Math.min(minY,n.y);maxY=Math.max(maxY,n.y);
 });
 const m=70;
 treeView.x=clamp(treeView.x,
  m-r.width/2-maxX*z,r.width-m-r.width/2-minX*z);
 treeView.y=clamp(treeView.y,
  m-r.height/2-maxY*z,r.height-m-r.height/2-minY*z);
}
function bindSkillTree(){
 const cv=$("treeCanvas");if(!cv||cv.dataset.bound)return;cv.dataset.bound="1";
 const pointers=new Map();
 let pinch=null;
 const zoomAt=(clientX,clientY,newZ)=>{
  const r=cv.getBoundingClientRect();
  const mx=clientX-r.left-r.width/2,my=clientY-r.top-r.height/2;
  const oldZ=treeView.zoom;
  treeCamAnim=null; /* người chơi tự phóng: camera nhường */
  newZ=clamp(newZ,0.07,2.3);treeUserMoved=true;
  treeView.x=mx-(mx-treeView.x)*(newZ/oldZ);
  treeView.y=my-(my-treeView.y)*(newZ/oldZ);
  treeView.zoom=newZ;
  drawSkillTree();
 };
 cv.addEventListener("pointerdown",e=>{
  if(e.pointerType==="mouse"&&e.button!==0)return;
  pointers.set(e.pointerId,{x:e.clientX,y:e.clientY});
  try{cv.setPointerCapture(e.pointerId)}catch(err){}
  if(pointers.size===2){
   const pts=[...pointers.values()];
   pinch={dist:Math.hypot(pts[0].x-pts[1].x,pts[0].y-pts[1].y),
    zoom:treeView.zoom};
   treeDrag=null;hideTreeTooltip();
  }else if(pointers.size===1){
   treeDrag={x:e.clientX,y:e.clientY,moved:false};
   treeCamAnim=null; /* chạm kéo tay: camera nhường ngay */
  }
 });
 cv.addEventListener("pointermove",e=>{
  if(pointers.has(e.pointerId))
   pointers.set(e.pointerId,{x:e.clientX,y:e.clientY});
  if(pinch&&pointers.size>=2){
   const pts=[...pointers.values()];
   const dist=Math.hypot(pts[0].x-pts[1].x,pts[0].y-pts[1].y);
   if(pinch.dist>0)
    zoomAt((pts[0].x+pts[1].x)/2,(pts[0].y+pts[1].y)/2,
     pinch.zoom*dist/pinch.dist);
   return;
  }
  if(treeDrag){
   const dx=e.clientX-treeDrag.x,dy=e.clientY-treeDrag.y;
   if(Math.abs(dx)+Math.abs(dy)>4){treeDrag.moved=true;hideTreeTooltip()}
   if(treeDrag.moved){treeUserMoved=true;
    treeView.x+=dx;treeView.y+=dy;clampTreeView();
    treeDrag.x=e.clientX;treeDrag.y=e.clientY;drawSkillTree()}
   return;
  }
  if(e.pointerType==="mouse"){
   const n=treeNodeAt(e.clientX,e.clientY);
   setTreeHover(n?n.id:null);
   cv.style.cursor=n?"pointer":"grab";
   if(n)showTreeTooltip(n,e.clientX,e.clientY);else hideTreeTooltip();
  }
 });
 let pinchGuardUntil=0;
 const endPointer=e=>{
  const wasPinch=!!pinch;
  pointers.delete(e.pointerId);
  if(pointers.size<2)pinch=null;
  if(wasPinch){treeDrag=null;pinchGuardUntil=Date.now()+450;return true}
  return false;
 };
 cv.addEventListener("pointercancel",e=>{endPointer(e);treeDrag=null});
 cv.addEventListener("pointerleave",e=>{
  if(e.pointerType==="mouse"){setTreeHover(null);hideTreeTooltip()}
 });
 cv.addEventListener("pointerup",e=>{
  if(e.pointerType==="mouse"&&e.button!==0)return;
  if(endPointer(e))return;
  /* ngón thứ hai của cú pinch nhấc lên sau: không tính là chạm,
     tránh mua nhầm nút khi vừa phóng to/thu nhỏ cây */
  if(Date.now()<pinchGuardUntil){treeDrag=null;return}
  const wasDrag=treeDrag&&treeDrag.moved;treeDrag=null;
  if(wasDrag)return;
  const refHit=treeRefundAt(e.clientX,e.clientY);
  if(refHit){
   if(refundSkillNode(refHit))showTreeTooltip(refHit,e.clientX,e.clientY);
   return;
  }
  const best=treeNodeAt(e.clientX,e.clientY);
  if(!best){hideTreeTooltip();treeTouchSel=null;return}
  treeSel=best.id;setTreeHover(best.id);
  /* Chạm trên điện thoại: chạm lần đầu xem tooltip, chạm lại mới nâng.
     Chuột: rê đã xem tooltip nên bấm là nâng ngay. */
  if(e.pointerType!=="mouse"&&treeTouchSel!==best.id){
   treeTouchSel=best.id;showTreeTooltip(best,e.clientX,e.clientY);
   sfx("click");drawSkillTree();return;
  }
  treeTouchSel=null;
  if(buySkillNode(best)){
   /* line đang vẽ lộ nút con + camera đang trượt: ẩn tooltip
      để xem hiệu ứng, rê/chạm lại mới hiện */
   if(treeRevealActive())hideTreeTooltip();
   else showTreeTooltip(best,e.clientX,e.clientY);
  }
  else{showTreeTooltip(best,e.clientX,e.clientY);sfx("click");drawSkillTree()}
 });
 cv.addEventListener("contextmenu",e=>{
  e.preventDefault();
  const n=treeNodeAt(e.clientX,e.clientY);
  if(n&&n.refundable&&skillLv(n.id)>0){
   if(refundSkillNode(n))showTreeTooltip(n,e.clientX,e.clientY);
  }
 });
 cv.addEventListener("wheel",e=>{
  e.preventDefault();
  zoomAt(e.clientX,e.clientY,treeView.zoom*(e.deltaY<0?1.14:0.88));
 },{passive:false});
 $("treeZoomIn").onclick=()=>{hideTreeTooltip();
  const r=cv.getBoundingClientRect();
  zoomAt(r.left+r.width/2,r.top+r.height/2,treeView.zoom*1.3)};
 $("treeZoomOut").onclick=()=>{hideTreeTooltip();
  const r=cv.getBoundingClientRect();
  zoomAt(r.left+r.width/2,r.top+r.height/2,treeView.zoom/1.3)};
 window.addEventListener("resize",()=>{
  if(wsTab==="tree"&&!$("upgrades").classList.contains("hidden"))drawSkillTree();
 });
}
