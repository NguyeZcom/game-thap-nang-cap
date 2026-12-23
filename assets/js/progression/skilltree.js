/* ============================================================
   skilltree.js — Chơi Thua Vào Đây: cây kỹ năng 64 nút duy nhất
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
   Thường/Hiếm/Sử thi), Tướng thẳng xuống dưới, Thần Thông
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
   mở Nhân Phẩm Lv1 để cộng điểm; Nhân Phẩm Lv2 phải nâng cả
   4 nút ngoài lên Lv2, tương tự các cấp sau.
   Ban đầu cây ẩn hết, chỉ thấy 107. Mở một nút thì line xanh
   đứt nét --- vẽ tới nút con rồi gradient thành trắng nét
   liền; line cũ giữ màu trắng. Mọi nút đều có tác dụng thật
   đúng tên nút (treeFx() là nguồn hiệu lực duy nhất).
   0.1.50 sửa 2 điểm Ngài chốt: nút 106 hồi theo % máu tối đa
   /giây (CASTLE_REGEN_PCT), không còn hồi phẳng 25->2200;
   nút 101 các mốc +1/+2/+3/+5 cộng dồn, trần tổng 11 mũi tên. */
const TREE_P=[25,41,68,111,183,301,495,813,1338,2200];
/* Nút 106 Hồi Máu Lâu Đài (0.1.50): hồi theo % máu tối đa
   mỗi giây, Lv1-10. Máu tối đa trần 6.900 (300 +2200% nút 104)
   thì hồi 28 -> 138 máu/giây; trần 2%/giây = đầy máu trong
   50 giây, ngang tốc độ hồi Giáp/Khiên nhưng vào thẳng Máu và
   hồi cả khi đang bị đánh — thấy rõ, boss đánh theo % máu
   (3-6%/đòn) vẫn vượt qua được, không bất tử. */
const CASTLE_REGEN_PCT=[0.4,0.55,0.7,0.85,1,1.2,1.4,1.6,1.8,2];
const TREE_PH=[13,21,34,56,92,151,248,407,669,1100];
/* MÁU % · GIÁP SỐ CỐ ĐỊNH (0.1.52, Ngài chốt): Máu mỗi tháp /
   Tướng khác nhau nên nút Máu ghi % (0% -> 25%); Giáp cố định
   như nhau cho mọi tháp cùng phân cấp nên nút Giáp ghi SỐ
   CỘNG THẲNG (0 -> 100), trong trận cộng đúng số đó, không
   còn Giáp = 2/3 Máu riêng từng tháp/Tướng nữa.
   - Giáp gốc chung: Tướng 200 (tăng theo chuỗi cấp của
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
   - Nút 105 Giáp Lâu Đài: số cố định = % Sheet x2
     (50/82/136/222/366/602/990/1.626/2.676/4.400) là TOÀN
     BỘ Giáp Lâu Đài (0.1.75 bỏ Giáp gốc 200): chưa nâng
     nút 105 thì Lâu Đài không có lớp Giáp.
   - Nút Tướng 301-310: Giáp cố định theo cấp nút =
     làm tròn chục (vals^2/100)x10, cộng thẳng cho mọi Tướng. */
const TOWER_BASE_ARMOR=0,MINION_BASE_ARMOR=200,
 CASTLE_BASE_ARMOR=0;
const TOWER_ARMOR_FLAT_ALL=
 [100,200,300,500,800,1300,2100,3400,5500,8900];
const TOWER_ARMOR_FLAT_TIER=
 [50,100,150,250,400,650,1050,1700,2750,4450];
const CASTLE_ARMOR_FLAT=TREE_P.map(v=>v*2);
const minionArmorFlatTable=vals=>
 vals.map(v=>Math.round(v*v/100)*10);
const TREE_COST_P=[333,1053,3332,10538,33333,53561,86066,138296,222222,333333];
/* ----- SÁT THƯƠNG CHUỘT 5 BẬC (0.1.72, Ngài chốt) -----
   Làm lại toàn bộ: tách 5 nút theo 5 Bậc ứng 5 màn, đặt ở
   5 vị trí khác nhau (Bậc 1 Chung 004, Bậc 2 Tháp phụ 215,
   Bậc 3 Tướng 313, Bậc 4 Thần Thông 416, Bậc 5 Chung 011).
   Gốc chưa nâng 25/đòn ở nhịp gốc 2 đòn/giây (0.1.72
   Ngài chỉnh: giảm sát thương mỗi đòn, tốc độ càng về sau
   càng nhanh tạo cảm giác hành động); bảng Bậc 1
   30/30/31/33/37/42/47/53/62/72 (DPS mục tiêu chia cho
   tốc độ tương ứng từng cấp, giữ DPS khoảng 20% tổng).
   Mỗi Bậc sau khoảng x3,5 Bậc trước, giá x3 mỗi Bậc,
   để chuột theo kịp các nâng cấp khác từng màn và giữ
   khoảng 20% tổng sát thương. Tốc độ chuột nút 005 dùng
   chung mọi Bậc, 10 cấp đắt (1.500 -> 1.810.895 vàng), nhịp
   2,0 -> 5,0 đòn/giây; chí mạng/phạm vi nút 006-008
   nhân thêm ngoài bảng này.
   Sát thương chuột thật = giá trị LỚN NHẤT trong các Bậc
   đã nâng (Bậc cao thay Bậc thấp, không cộng dồn, không
   bao giờ tụt khi mở Bậc mới).
   Cổng mở: Bậc 2 cần 3 nút bất kỳ đạt Lv3, Bậc 3 cần 3 nút
   Lv5, Bậc 4 cần 3 nút Lv7, Bậc 5 cần 3 nút Lv9 (nút Bậc
   trước cũng tính; Ngài sẽ chỉnh điều kiện/vị trí sau).
   Bảng số đồng bộ tab "Sát thương chuột" trong Sheet. */
const MOUSE_BASE_DMG=25;
const MOUSE_TIER_VALS=[
 [30,30,31,33,37,42,47,53,62,72],
 [105,105,109,117,131,146,163,186,215,251],
 [368,368,381,409,458,511,572,650,755,879],
 [1288,1288,1336,1433,1604,1789,2002,2276,2643,3076],
 [4508,4508,4673,5016,5613,6259,7005,7967,9249,10765]];
const MOUSE_TIER_COSTS=[0,1,2,3,4].map(t=>
 TREE_COST_P.map(c=>({coins:c*Math.pow(3,t)})));
const MOUSE_TIER_GATES=[null,null,{count:3,lv:3},{count:3,lv:5},
 {count:3,lv:7},{count:3,lv:9}]; /* index theo Bậc 1-5 */
const MOUSE_TIER_CODES=["004","215","313","416","011"];
/* tốc độ chuột dùng chung mọi Bậc: gốc 1,25 đòn/giây ở cấp
   đầu (0.1.89, Ngài chốt giảm lại từ 1,6 của 0.1.87), bảng
   10 cấp nhân tỉ lệ 1,25/1,6 như đợt giảm trước, tối đa
   3,125 đòn/giây, giá đắt bằng thang Nhân Phẩm */
const MOUSE_SPEED_BASE=1.25,MOUSE_SPEED_MAX=3.125;
const MOUSE_SPEED_VALS=[1.375,1.5,1.625,1.8125,2,2.1875,2.375,2.625,2.875,3.125];
const MOUSE_SPEED_COSTS=[1500,3300,7260,15972,35138,77304,
 170069,374152,823134,1810895].map(coins=>({coins}));
const TREE_BRANCHES={
 chung:{name:"CHUNG",color:"#4dd8ff",first:"n001",label:[-1920,-1200]},
 castle:{name:"LÂU ĐÀI",color:"#ffd94d",first:"n101",label:[-720,1440]},
 towers:{name:"THÁP PHỤ",color:"#ff9f2e",first:"n201",label:[1680,-300]},
 minions:{name:"TƯỚNG",color:"#57e389",first:"n301",label:[340,1250]},
 skills:{name:"THẦN THÔNG",color:"#c77dff",first:"n401",label:[1850,-1100]},
};
const goldCosts=a=>a.map(coins=>({coins}));
const shardCosts=a=>a.map(shards=>({shards}));
const SKILL_NODES=[];const SKILL_LINKS=[];
function treeNode(code,branch,name,icon,x,y,o){
 o=o||{};
 const n={id:"n"+code,code,branch,name,icon,x,y,
  color:TREE_BRANCHES[branch].color,
  vals:o.vals||[],max:o.max||(o.vals?o.vals.length:1),
  costs:o.costs||goldCosts(TREE_COST_P),
  kind:o.kind,ultSkill:o.ultSkill,important:!!o.important,
  center:!!o.center,fmt:o.fmt||"pct",baseVal:o.baseVal||0,
  armorFlat:o.armorFlat||null,minionKind:o.minionKind||null,
  mouseTier:o.mouseTier||0,
  effLabel:o.effLabel||name,lines:o.lines||[]};
 SKILL_NODES.push(n);return n;
}
function treeLink(a,b,via){SKILL_LINKS.push({a:"n"+a,b:"n"+b,via:via||null})}
(function buildSkillTree58(){
 /* --- Chung 001-010: hình vuông Nhân Phẩm --- */
 treeNode("001","chung","EXP Nhận Được","icons/p_xp.svg",-1440,-960,
  {vals:TREE_P,effLabel:"EXP nhận được"});
 treeNode("009","chung","Vàng Quái Rơi","icons/p_gold.svg",-2400,-960,
  {vals:TREE_P,effLabel:"Vàng quái rơi"});
 treeNode("004","chung","Sát Thương Chuột Bậc 1","icons/p_dmg.svg",-2400,0,
  {vals:MOUSE_TIER_VALS[0],costs:MOUSE_TIER_COSTS[0],mouseTier:1,
   important:true,fmt:"mouseDmg",effLabel:"Sát thương chuột"});
 treeNode("002","chung","Nam Châm Hút Đồ","icons/p_magnet.svg",-1440,0,
  {vals:[8,7,6,5,4],fmt:"magnet",max:5,effLabel:"Nam châm hút vàng + EXP",
   costs:[{coins:999},{coins:4999},{coins:24999,shards:1},
    {coins:99999,shards:5},{coins:666666,shards:9}]});
 treeNode("003","chung","Nhân Phẩm","icons/p_fate.svg",-1920,-480,
  {vals:[1,2,3,4,5,6,7,8,9,10],kind:"chestLuck",important:true,
   costs:goldCosts([999,3160,9995,31615,99999,160684,258197,414887,666666,999999])});
 treeNode("005","chung","Tốc Độ Đánh Chuột","icons/p_speed.svg",-2880,0,
  {vals:MOUSE_SPEED_VALS,costs:MOUSE_SPEED_COSTS,baseVal:1.25,
   fmt:"mouseSpeed",effLabel:"Tốc độ đánh chuột"});
 treeNode("006","chung","Tỉ Lệ Chí Mạng Chuột","icons/p_crit.svg",-3360,0,
  {vals:[7,9,11,13,16,19,22,26,30,35],fmt:"critRate",baseVal:5,
   effLabel:"Tỉ lệ chí mạng chuột"});
 treeNode("007","chung","Sát Thương Chí Mạng Chuột","icons/p_nova.svg",-3840,0,
  {vals:TREE_P,fmt:"critDmg",effLabel:"Sát thương chí mạng chuột"});
 treeNode("008","chung","Phạm Vi Vòng Chuột","icons/p_radius.svg",-4320,0,
  {vals:[75,80,85,92,100,110,122,136,152,170],fmt:"abs",baseVal:72,
   effLabel:"Phạm vi vòng chuột"});
 treeNode("010","chung","Tăng Tốc Game x2","icons/p_speed.svg",-2400,-1440,
  {vals:[1],kind:"speedUnlock",important:true,max:1,
   costs:[{gems:60}],lines:["Mở nút tăng tốc x2 trong trận"]});
 /* đường chính Chung đúng điểm rẽ drawio: lên (480) rồi
    trái (960, gấp đôi), chia đôi chéo vào EXP 001 / Nam
    Châm 002, không đâm thẳng vào Nhân Phẩm */
 const chungVia=[[0,-480],[-960,-480]];
 treeLink("107","001",chungVia);treeLink("107","002",chungVia);
 treeLink("001","009");treeLink("002","004");
 treeLink("009","003");treeLink("001","003");
 treeLink("004","003");treeLink("002","003");
 treeLink("004","005");treeLink("005","006");
 treeLink("006","007");treeLink("007","008");
 treeLink("009","010");
 /* Thay Lòng Đổi Dạ (0.1.75, Ngài chốt): reroll chọn lại
    phần thưởng, mặc định sẵn 2 lượt/trận, nút 10 cấp mỗi
    cấp +1 lượt, tổng tối đa 12 lượt/trận; giá thang cao
    đúng như EXP (001)/vàng (009) TREE_COST_P. Đặt trên nút
    EXP đối xứng nút Tăng Tốc trên nút Vàng. */
 treeNode("012","chung","Thay Lòng Đổi Dạ","icons/p_reroll.svg",-1440,-1440,
  {vals:[3,4,5,6,7,8,9,10,11,12],kind:"reroll",important:true,
   baseVal:2,effLabel:"Thay Lòng Đổi Dạ",
   lines:["Chọn lại phần thưởng"]});
 treeLink("001","012");
 /* An Ủi Bậc 1 (0.1.87, Ngài chốt): nút đi ra từ nhánh tăng
    tỉ lệ vàng 009, tạm thời chỉ Bậc 1 như chuột có các Bậc ở
    nút khác; 5 nâng cấp giá 99/299/599/999/1999 vàng, sống
    qua 30 giây mỗi lần chơi nhận 19/49/99/219/399 vàng. */
 treeNode("013","chung","An Ủi Bậc 1","icons/tree/013-comfort-coin.svg",-2880,-960,
  {vals:[19,49,99,219,399],kind:"comfort",max:5,
   costs:goldCosts([99,299,599,999,1999]),
   effLabel:"An Ủi Bậc 1"});
 treeLink("009","013");
 /* Bậc 5 ở cuối nhánh Chung, sau Phạm Vi Vòng Chuột 008 */
 treeNode("011","chung","Sát Thương Chuột Bậc 5","icons/p_dmg.svg",-4800,0,
  {vals:MOUSE_TIER_VALS[4],costs:MOUSE_TIER_COSTS[4],mouseTier:5,
   important:true,fmt:"mouseDmg",effLabel:"Sát thương chuột"});
 treeLink("008","011");
 /* --- Lâu Đài 101-107: trục chéo xuống trái 107->101->102->104,
     3 cặp rẽ ngang trái 101->103, 102->105, 104->106 (0.1.89) --- */
 treeNode("107","castle","Lâu Đài","towers/castle.webp",0,0,
  {vals:[1],kind:"centerOpen",center:true,important:true,max:1,
   costs:[{coins:50}],lines:["Khai mở cây kỹ năng"]});
 treeNode("101","castle","Sát thương Lâu Đài (Cung)","icons/p_castlebow.svg",-480,480,
  {vals:TREE_P,fmt:"bowDmg",effLabel:"Sát thương Lâu Đài (Cung)"});
 treeNode("102","castle","Khiên Lâu Đài","icons/p_aegis.svg",-960,960,
  {vals:[16,29,51,92,164,293,524,938,1677,3000],fmt:"shield",
   effLabel:"Khiên lâu đài"});
 treeNode("103","castle","Tốc Độ Bắn Cung","icons/p_speed.svg",-1440,1440,
  {vals:TREE_P,effLabel:"Tốc độ bắn cung lâu đài"});
 treeNode("104","castle","Máu Lâu Đài","icons/p_towerhp.svg",-1920,1920,
  {vals:TREE_P,effLabel:"Máu lâu đài"});
 treeNode("105","castle","Giáp Lâu Đài","icons/p_shield.svg",-2400,2400,
  {vals:TREE_P,armorFlat:CASTLE_ARMOR_FLAT,
   effLabel:"Giáp lâu đài (lớp riêng)"});
 treeNode("106","castle","Hồi Máu Lâu Đài","icons/p_regen.svg",-2880,2880,
  {vals:CASTLE_REGEN_PCT,fmt:"regenPct",effLabel:"Hồi máu lâu đài"});
 treeLink("107","101");treeLink("101","102");treeLink("102","104");
 /* 3 cặp rẽ cong nhẹ sang phải trục chéo để phân biệt với
    trục chính (6 nút Lâu Đài thẳng hàng đúng tọa độ drawio) */
 treeLink("101","103",[[-768,1152]]);
 treeLink("102","105",[[-1440,1920]]);
 treeLink("104","106",[[-2208,2592]]);
 /* --- Tháp phụ 201-214: xa ra bên phải --- */
 treeNode("201","towers","Máu + Giáp Toàn Bộ Tháp","icons/p_fortify.svg",960,0,
  {vals:TREE_P,armorFlat:TOWER_ARMOR_FLAT_ALL,
   effLabel:"Máu + Giáp toàn bộ tháp"});
 treeNode("202","towers","Sát Thương Toàn Bộ Tháp","icons/p_towerdmg.svg",1440,0,
  {vals:TREE_P,effLabel:"Sát thương toàn bộ tháp"});
 treeNode("203","towers","Tốc Độ Bắn Toàn Bộ Tháp","icons/p_speed.svg",1920,0,
  {vals:TREE_P,effLabel:"Tốc độ bắn toàn bộ tháp"});
 const tierRows=[
  ["204","205","206","Thường (Cung, Pháo)",-480],
  ["207","208","209","Hiếm (Băng, Độc, Lửa, Sét)",0],
  ["210","211","212","Sử thi (Địa Chấn, Hố Đen, Ánh Sáng, Hồi Phục)",480]];
 tierRows.forEach(([hp,dmg,rate,label,y])=>{
  treeNode(hp,"towers","Máu + Giáp Tháp "+label,"icons/p_fortify.svg",2400,y,
   {vals:TREE_PH,armorFlat:TOWER_ARMOR_FLAT_TIER,
    effLabel:"Máu + Giáp tháp "+label});
  treeNode(dmg,"towers","Sát Thương Tháp "+label,"icons/p_towerdmg.svg",2880,y,
   {vals:TREE_PH,effLabel:"Sát thương tháp "+label});
  treeNode(rate,"towers","Tốc Độ Bắn Tháp "+label,"icons/p_speed.svg",3360,y,
   {vals:TREE_PH,effLabel:"Tốc độ bắn tháp "+label});
  treeLink("203",hp);treeLink(hp,dmg);treeLink(dmg,rate);
 });
 treeNode("213","towers","Mở Slot Tháp","icons/p_fortify.svg",1440,480,
  {vals:[3,4,5,6,7,8,9,10,11,12],kind:"slot",important:true,
   costs:[{coins:15000}].concat(shardCosts([2,3,4,5,6,7,8,9,10])),
   lines:["Mở thêm ô tháp và ô Tướng"]});
 treeNode("214","towers","Tháp Cung Khởi Đầu","towers/tower-archer.webp",1920,480,
  {vals:[1,2,3],kind:"startArcher",important:true,max:3,
   costs:[{coins:999,shards:1},{coins:4999,shards:3},{coins:14999,shards:5}],
   lines:["Đầu trận có sẵn 1 Tháp Cung"]});
 treeLink("107","201");treeLink("201","202");treeLink("202","203");
 treeLink("201","213");treeLink("213","214");
 /* Bậc 2 ở đầu hàng Hiếm phía phải nhánh Tháp phụ */
 treeNode("215","towers","Sát Thương Chuột Bậc 2","icons/p_dmg.svg",3840,0,
  {vals:MOUSE_TIER_VALS[1],costs:MOUSE_TIER_COSTS[1],mouseTier:2,
   important:true,fmt:"mouseDmg",effLabel:"Sát thương chuột"});
 treeLink("209","215");
 /* --- Tướng 301-312: thẳng xuống dưới --- */
 const minionNodes=[
  ["301","Tướng Mạnh Hơn","icons/minion-swordsman.svg","dmg",
   [18,36,54,72,90,108,126,144,162,180],
   [150,232,355,537,806,1202,1782,2631,3868,5664]],
  ["302","Tướng Cứng Cáp","icons/minion-shieldbearer.svg","hp",
   [18,36,54,72,90,108,126,144,162,180],
   [210,325,496,751,1128,1682,2495,3683,5414,7929]],
  ["303","Cung Thủ Thiện Xạ","icons/minion-archer.svg","dmg",
   [24,48,72,96,120,144,168,192,216,240],
   [480,742,1134,1716,2577,3844,5703,8419,12375,18123]],
  ["304","Cung Thủ Thiện Xạ +","icons/minion-archer.svg","dmg",
   [48,96,144,192,240],[1440,2226,3401,5147,7730]],
  ["305","Pháp Sư Bậc Thầy","icons/minion-pyromancer.svg","dmg",
   [24,48,72,96,120],[960,1484,2267,3432,5153]],
  ["306","Sát Thủ Bóng Đêm","icons/minion-assassin.svg","dmg",
   [24,48,72,96,120,144,168,192,216,240],
   [1650,2551,3897,5898,8857,13213,19602,28938,42538,62296]],
  ["307","Kỵ Sĩ Xung Phong","icons/minion-knight.svg","hp",
   [30,60,90,120,150],[3000,4637,7085,10723,16103]],
  ["308","Kỵ Sĩ Xung Phong +","icons/minion-knight.svg","hp",
   [60,120,180,240,300],[9000,13911,21254,32168,48309]],
  ["309","Golem Bất Hoại","icons/minion-golem.svg","hp",
   [42,84,126,168,210,252,294,336,378,420],
   [6000,9274,14169,21446,32206,48048,71278,105226,154683,226531]],
  ["310","Rồng Chúa","icons/minion-dragon.svg","dmg",
   [48,96,144,192,240],[12000,18548,28338,42891,64411]]];
 minionNodes.forEach(([code,name,icon,kind,vals,costs],i)=>{
  treeNode(code,"minions",name,icon,
   0,960+i*480,
   {vals,costs:goldCosts(costs),minionKind:kind,
    armorFlat:minionArmorFlatTable(vals),
    effLabel:(kind==="dmg"
     ?"Sát thương + Máu + Giáp mọi Tướng"
     :"Máu + Giáp mọi Tướng")});
  treeLink(i===0?"107":minionNodes[i-1][0],code);
 });
 treeNode("311","minions","Tướng Hồi Sinh Nhanh","icons/p_respawn.svg",0,5760,
  {vals:[17.5,15,12.5,10,7.5,5],kind:"respawn",max:6,
   costs:goldCosts([300,471,730,1120,1706,2582]),
   lines:["Tướng ngã hồi sinh nhanh hơn"]});
 treeNode("312","minions","Tiến Hoá Sớm","icons/p_nova.svg",0,6240,
  {vals:[9,8,7],kind:"evoEarly",important:true,max:3,
   costs:shardCosts([2,3,4]),lines:["Tướng tiến hoá sớm hơn"]});
 treeLink("310","311");treeLink("311","312");
 /* Bậc 3 ở cuối nhánh Tướng */
 treeNode("313","minions","Sát Thương Chuột Bậc 3","icons/p_dmg.svg",0,6720,
  {vals:MOUSE_TIER_VALS[2],costs:MOUSE_TIER_COSTS[2],mouseTier:3,
   important:true,fmt:"mouseDmg",effLabel:"Sát thương chuột"});
 treeLink("312","313");
 /* --- Thần Thông 401-415: chéo lên phải --- */
 const ultPos=i=>[480*(i+1),-480*(i+1)];
 const ultNodes=[
  ["401","Mở Ô Mưa Tên","icons/skill-arrows.svg",
   {kind:"ultUnlock",ultSkill:"arrows",vals:[1],max:1,important:true,
    costs:shardCosts([1]),lines:["Thần Thông Mưa Tên, phím 2 — tạm khóa"]}],
  ["402","Mở Ô Bão Tuyết","icons/skill-blizzard.svg",
   {kind:"ultUnlock",ultSkill:"blizzard",vals:[1],max:1,important:true,
    costs:shardCosts([2]),lines:["Thần Thông Bão Tuyết, phím 3 — tạm khóa"]}],
  ["403","Hồi Chiêu Thần Thông","icons/p_cdr.svg",
   {kind:"cdr",vals:[1],max:1,costs:goldCosts([900]),
    lines:["Giảm hồi chiêu Thần Thông"]}],
  ["404","Hồi Chiêu Thần Thông +","icons/p_cdr.svg",
   {kind:"cdr",vals:[1],max:1,costs:goldCosts([2700]),
    lines:["Giảm hồi chiêu Thần Thông"]}],
  ["405","Mở Ô Thiên Thạch","icons/skill-meteor.svg",
   {kind:"ultUnlock",ultSkill:"meteor",vals:[1],max:1,important:true,
    costs:shardCosts([3]),lines:["Thần Thông Thiên Thạch, phím 4 — tạm khóa"]}],
  ["406","Sét Giật Chuỗi","icons/p_chain.svg",
   {kind:"chain",vals:[0,0,0,0,1],max:5,
    costs:goldCosts([1200,1855,2834,4290,6442]),
    lines:["Chiêu chuột sét lan thêm quái"]}],
  ["407","Mở Ô Thiên Lôi","icons/skill-thunder.svg",
   {kind:"ultUnlock",ultSkill:"thunder",vals:[1],max:1,important:true,
    costs:shardCosts([5]),lines:["Thần Thông Thiên Lôi, phím 5 — tạm khóa"]}],
  ["408","Hồi Chiêu Thần Thông","icons/p_cdr.svg",
   {kind:"cdr",vals:[1,2],max:2,costs:goldCosts([4500,6956]),
    lines:["Giảm hồi chiêu Thần Thông"]}],
  ["409","Chúa Tể Bầu Trời","icons/p_nova.svg",
   {kind:"cdr",vals:[1],max:1,costs:goldCosts([13500]),
    lines:["Giảm hồi chiêu Thần Thông"]}],
  ["410","Thời Lượng Thần Thông","icons/p_nova.svg",
   {kind:"ultDur",vals:[6,7,8,9,10],max:5,baseVal:5,fmt:"sec",
    costs:goldCosts([600,1076,1905,3343,5820]),
    effLabel:"Thời lượng Thần Thông"}],
  ["411","Sát Thương Thiên Kiếp","icons/skill-lightning.svg",
   {vals:TREE_P,effLabel:"Sát thương Thiên Kiếp"}],
  ["412","Sát Thương Mưa Tên","icons/skill-arrows.svg",
   {vals:TREE_P,effLabel:"Sát thương Mưa Tên"}],
  ["413","Sát Thương Bão Tuyết","icons/skill-blizzard.svg",
   {vals:TREE_P,effLabel:"Sát thương Bão Tuyết"}],
  ["414","Sát Thương Thiên Thạch","icons/skill-meteor.svg",
   {vals:TREE_P,effLabel:"Sát thương Thiên Thạch"}],
  ["415","Sát Thương Thiên Lôi","icons/skill-thunder.svg",
   {vals:TREE_P,effLabel:"Sát thương Thiên Lôi"}]];
 ultNodes.forEach(([code,name,icon,o],i)=>{
  const[x,y]=ultPos(i);
  treeNode(code,"skills",name,icon,x,y,o);
  treeLink(i===0?"107":ultNodes[i-1][0],code);
 });
 /* Bậc 4 ở cuối nhánh Thần Thông */
 treeNode("416","skills","Sát Thương Chuột Bậc 4","icons/p_dmg.svg",7680,-7680,
  {vals:MOUSE_TIER_VALS[3],costs:MOUSE_TIER_COSTS[3],mouseTier:4,
   important:true,fmt:"mouseDmg",effLabel:"Sát thương chuột"});
 treeLink("415","416");
})();

/* Icon nút cây (0.1.85, Ngài chốt): icon MỚI game-icons.net,
   đủ 64 nút, MỖI NÚT MỘT ICON RIÊNG đúng nghĩa của nút đó,
   không lặp icon khác nghĩa (bỏ cảnh p_speed/p_dmg/p_fortify
   dùng chung nhiều nút): EXP mũi tên lên cấp, vàng chồng xu,
   chuột Bậc 1-5 con trỏ -> click -> nắm đấm thép -> nắm đấm
   Thor -> bàn tay thần, Nhân Phẩm cỏ bốn lá, reroll xúc xắc,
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
 "011":"icons/tree/011-hand-of-god.svg",
 "107":"icons/tree/107-castle.svg",
 "101":"icons/tree/101-bow-arrow.svg",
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
 "301":"icons/tree/301-biceps.svg",
 "302":"icons/tree/302-roman-shield.svg",
 "303":"icons/tree/303-archer.svg",
 "304":"icons/tree/304-archery-target.svg",
 "305":"icons/tree/305-wizard-staff.svg",
 "306":"icons/tree/306-hooded-assassin.svg",
 "307":"icons/tree/307-mounted-knight.svg",
 "308":"icons/tree/308-black-knight-helm.svg",
 "309":"icons/tree/309-rock-golem.svg",
 "310":"icons/tree/310-dragon-head.svg",
 "311":"icons/tree/311-cycle.svg",
 "312":"icons/tree/312-butterfly.svg",
 "313":"icons/tree/313-mailed-fist.svg",
 "401":"icons/tree/401-arrow-cluster.svg",
 "402":"icons/tree/402-snowflake-1.svg",
 "403":"icons/tree/403-hourglass.svg",
 "404":"icons/tree/404-alarm-clock.svg",
 "405":"icons/tree/405-burning-meteor.svg",
 "406":"icons/tree/406-chain-lightning.svg",
 "407":"icons/tree/407-heavy-lightning.svg",
 "408":"icons/tree/408-clockwork.svg",
 "409":"icons/tree/409-imperial-crown.svg",
 "410":"icons/tree/410-duration.svg",
 "411":"icons/tree/411-thunder-struck.svg",
 "412":"icons/tree/412-split-arrows.svg",
 "413":"icons/tree/413-snowflake-2.svg",
 "414":"icons/tree/414-meteor-impact.svg",
 "415":"icons/tree/415-lightning-storm.svg",
 "416":"icons/tree/416-thor-fist.svg"};
SKILL_NODES.forEach(n=>{if(TREE_NODE_ICONS[n.code])
 n.icon=TREE_NODE_ICONS[n.code]});
const treeNodeById=id=>SKILL_NODES.find(n=>n.id===id);
const treeNodeByCode=code=>treeNodeById("n"+code);
const skillLv=id=>((save.skilltree&&save.skilltree[id])||0);
const nodeLv=code=>skillLv("n"+code);
function skillParents(id){
 return SKILL_LINKS.filter(l=>l.b===id).map(l=>l.a);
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
/* cổng mở Bậc chuột 2-5: đếm nút bất kỳ đạt cấp yêu cầu,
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
/* sát thương chuột thật: lớn nhất trong các Bậc đã nâng */
function mouseDamageTotal(extraCode,extraLv){
 let best=MOUSE_BASE_DMG;
 MOUSE_TIER_CODES.forEach((code,i)=>{
  let lv=nodeLv(code);
  if(code===extraCode)lv=Math.max(lv,extraLv||0);
  if(lv>0)best=Math.max(best,
   MOUSE_TIER_VALS[i][Math.min(lv,10)-1]);
 });
 return best;
}
function skillUnlocked(id){
 if(id==="n107")return true;
 const mn=treeNodeById(id);
 if(mn&&mn.mouseTier>1)return mouseTierGate(mn).met;
 if(id==="n003")return nhanPhamGateLv()>=skillLv(id)+1;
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
   hiện, nhưng chỉ cộng điểm khi cả 4 nút ngoài đủ cấp. */
function treeNodeVisible(node){
 if(!node)return false;
 if(node.center||skillLv(node.id)>0)return true;
 /* nút Bậc chuột 2-5 chỉ lộ khi đủ điều kiện mở Bậc đó */
 if(node.mouseTier>1)return mouseTierGate(node).met;
 if(node.id==="n003")
  return NHAN_PHAM_CORNERS.every(id=>treeNodeVisible(treeNodeById(id)));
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
function nodeCanAfford(node){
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
/* Mũi tên cung lâu đài (0.1.50, Ngài chốt): các mốc
   Lv4 +1, Lv6 +2, Lv8 +3, Lv10 +5 CỘNG DỒN với nhau
   (1+2+3+5=11), trần tổng 11 mũi tên ở Lv10 — không phải
   lấy mốc cao nhất làm trần như bản 0.1.49 (tối đa 6 mũi).
   Tổng mũi theo cấp: Lv0-3: 1, Lv4-5: 2, Lv6-7: 4,
   Lv8-9: 7, Lv10: 11; hàm này trả số mũi cộng thêm trên
   mũi tên gốc 1. */
function bowArrowsExtra(lv){
 return lv>=10?10:lv>=8?6:lv>=6?3:lv>=4?1:0;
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
 const minionDmgPct=v("301")+v("303")+v("304")+v("305")+v("306")+v("310");
 const fx={
  centerOpen:lv("107")>=1,
  xpPct:v("001"),magnetLv:lv("002"),luckLv:lv("003"),
  mouseDmg:mouseDamageTotal(),
  mouseTierLv:MOUSE_TIER_CODES.map(c=>lv(c)),
  mouseHitsPerSec:lv("005")?v("005"):MOUSE_SPEED_BASE,
  critRate:lv("006")?v("006"):5,critDmgPct:v("007"),
  mouseRange:lv("008")?v("008"):72,goldPct:v("009"),
  speedUnlock:lv("010")>=1,
  /* An Ủi Bậc 1: vàng nhận khi sống qua 30 giây mỗi lần chơi */
  comfortGold:v("013"),comfortLv:lv("013"),
  /* Thay Lòng Đổi Dạ: mặc định 2 lượt/trận + cấp nút 012,
     tối đa 12 (0.1.75) */
  rerollMax:Math.min(12,2+lv("012")),
  bowDmgPct:v("101"),bowArrowsExtra:bowArrowsExtra(lv("101")),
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
  slotLv:lv("213"),startArcherLv:lv("214"),
  minionDmgPct,
  minionHpPct:minionDmgPct+v("302")+v("307")+v("308")+v("309"),
  minionArmorFlat:["301","302","303","304","305","306","307",
   "308","309","310"].reduce((s,c)=>s+af(c),0),
  respawnSec:lv("311")?v("311"):20,evoEarly:lv("312"),
  ultUnlock:{arrows:lv("401")>=1,blizzard:lv("402")>=1,
   meteor:lv("405")>=1,thunder:lv("407")>=1},
  cdrLv:lv("403")+lv("404")+lv("408")+lv("409"),
  chainCount:v("406"),ultDurLv:lv("410"),
  ultDmgPct:{lightning:v("411"),arrows:v("412"),blizzard:v("413"),
   meteor:v("414"),thunder:v("415")},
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
  +30*(G?(G.subTowerHpPicks||0):0)+20*(rc.towerDmgPicks||0)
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
function buySkillNode(node){
 if(!node)return false;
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
 if(node.kind==="ultUnlock"){
  if(!save.uw)save.uw={unlocked:{},levels:{}};
  if(!save.uw.unlocked)save.uw.unlocked={};
  save.uw.unlocked[node.ultSkill]=true;
 }
 persist();
 audioInit();sfx("coin");currencyPills();
 const newlyVisible=SKILL_NODES.filter(
  n=>!visibleBefore.has(n.id)&&treeNodeVisible(n));
 if(newlyVisible.length)startTreeReveal(node,newlyVisible);
 drawSkillTree();
 return true;
}
/* ----- CHUYỂN SAVE CŨ SANG CÂY 58 NÚT (0.1.49) -----
   Không reset người chơi: tiến trình Xưởng / Nghiên Cứu /
   tab Thần Thông / cây cũ chuyển thành cấp nút tương đương
   theo tỉ lệ cấp đã đạt trên trần cũ. Save đã có tiến trình
   thì 107 coi như đã khai mở, không thu lại 50 vàng. Phần
   Nhân Phẩm vượt cổng 4 nút góc được hoàn vàng theo giá nút
   003 để cộng lại sau. Thẻ sưu tập cũ hoàn 20 Linh Thạch/thẻ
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
  const n=treeNodeByCode(code);
  lv=clamp(Math.floor(lv||0),0,n.max);
  if(lv>0)next[n.id]=Math.max(next[n.id]||0,lv);
 };
 const fracLv=(code,oldLv,oldMax)=>{
  if(!oldLv)return;
  const n=treeNodeByCode(code);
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
   const n=treeNodeByCode(code);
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
 /* Nhân Phẩm: kẹp theo cổng 4 nút góc, hoàn vàng phần vượt */
 const luckOld=clamp(oldTree.chest_luck||0,0,10);
 if(luckOld){
  const gate=Math.min(next.n001||0,next.n009||0,
   next.n004||0,next.n002||0);
  const keep=Math.min(luckOld,gate);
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
let treeCamAnim=null,treeFramed=false;
const treeReducedMotion=()=>
 !!(window.matchMedia&&
  window.matchMedia("(prefers-reduced-motion: reduce)").matches);
function resetTreeRevealState(){
 treeRevealAnims=new Map();treeCamAnim=null;treeFramed=false;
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
function treeFrameFor(nodes){
 const wrap=$("treeWrap");if(!wrap)return null;
 const r=wrap.getBoundingClientRect();
 if(r.width<10||r.height<10)return null;
 let minX=1e9,maxX=-1e9,minY=1e9,maxY=-1e9;
 nodes.forEach(n=>{
  minX=Math.min(minX,n.x);maxX=Math.max(maxX,n.x);
  minY=Math.min(minY,n.y);maxY=Math.max(maxY,n.y);
 });
 const pad=300;
 const zoom=clamp(Math.min(
  r.width/Math.max(1,maxX-minX+pad),
  r.height/Math.max(1,maxY-minY+pad)),0.2,0.85);
 return{x:-(minX+maxX)/2*zoom,y:-(minY+maxY)/2*zoom,zoom};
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
 "icons/tower-archer.svg":"<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 64 64\"><g stroke=\"#33241a\" stroke-width=\"3\" stroke-linejoin=\"round\" stroke-linecap=\"round\"><path d=\"M8 56 Q32 49 56 56 L56 61 Q32 57 8 61Z\" fill=\"#58b368\" /><rect x=\"17.0\" y=\"34\" width=\"30\" height=\"24\" rx=\"3\" fill=\"#c9d2dc\" /><rect x=\"17.0\" y=\"26\" width=\"6.0\" height=\"12\" rx=\"2\" fill=\"#c9d2dc\" /><rect x=\"29.0\" y=\"26\" width=\"6.0\" height=\"12\" rx=\"2\" fill=\"#c9d2dc\" /><rect x=\"41.0\" y=\"26\" width=\"6.0\" height=\"12\" rx=\"2\" fill=\"#c9d2dc\" /><rect x=\"17.0\" y=\"34\" width=\"30\" height=\"7\" rx=\"2\" fill=\"#93a3b5\" /><path d=\"M20.0 39.44L44.0 39.44\" fill=\"none\" stroke=\"#93a3b5\" stroke-width=\"2.2\"/><path d=\"M20.0 47.120000000000005L44.0 47.120000000000005\" fill=\"none\" stroke=\"#93a3b5\" stroke-width=\"2.2\"/><path d=\"M25.4 39.44L25.4 47.120000000000005\" fill=\"none\" stroke=\"#93a3b5\" stroke-width=\"2.2\"/><path d=\"M38.6 47.120000000000005L38.6 54.16\" fill=\"none\" stroke=\"#93a3b5\" stroke-width=\"2.2\"/><rect x=\"27.5\" y=\"32.4\" width=\"9\" height=\"13\" rx=\"4\" fill=\"#3a4a63\" /><path d=\"M25 58 L25 43 A7 7 0 0 1 39 43 L39 58Z\" fill=\"#6f4525\" /><circle cx=\"35.4\" cy=\"51\" r=\"1.6\" fill=\"#f5b921\" stroke=\"none\"/><path d=\"M24.85 4 Q41.75 17 24.85 30\" fill=\"none\" stroke=\"#9c6a3c\" stroke-width=\"4.6\"/><path d=\"M24.85 4L24.85 30\" fill=\"none\" stroke=\"#f3e5cf\" stroke-width=\"2\"/><path d=\"M20.950000000000003 17L42.4 17\" fill=\"none\" stroke=\"#6f4525\" stroke-width=\"3.4\"/><polygon points=\"42.4,17 37.85,14.66 37.85,19.34\" fill=\"#dfe7ef\" /><polygon points=\"20.950000000000003,17 25.5,14.14 23.939999999999998,17 25.5,19.86\" fill=\"#e05252\" /><path d=\"M17 30 L47 30 L47 36 L17 36Z\" fill=\"#58b368\" opacity=\".9\"/></g></svg>",
 "icons/tower-cannon.svg":"<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 64 64\"><g stroke=\"#33241a\" stroke-width=\"3\" stroke-linejoin=\"round\" stroke-linecap=\"round\"><path d=\"M8 56 Q32 49 56 56 L56 61 Q32 57 8 61Z\" fill=\"#58b368\" /><rect x=\"17.0\" y=\"34\" width=\"30\" height=\"24\" rx=\"3\" fill=\"#c9d2dc\" /><rect x=\"17.0\" y=\"26\" width=\"6.0\" height=\"12\" rx=\"2\" fill=\"#c9d2dc\" /><rect x=\"29.0\" y=\"26\" width=\"6.0\" height=\"12\" rx=\"2\" fill=\"#c9d2dc\" /><rect x=\"41.0\" y=\"26\" width=\"6.0\" height=\"12\" rx=\"2\" fill=\"#c9d2dc\" /><rect x=\"17.0\" y=\"34\" width=\"30\" height=\"7\" rx=\"2\" fill=\"#93a3b5\" /><path d=\"M20.0 39.44L44.0 39.44\" fill=\"none\" stroke=\"#93a3b5\" stroke-width=\"2.2\"/><path d=\"M20.0 47.120000000000005L44.0 47.120000000000005\" fill=\"none\" stroke=\"#93a3b5\" stroke-width=\"2.2\"/><path d=\"M25.4 39.44L25.4 47.120000000000005\" fill=\"none\" stroke=\"#93a3b5\" stroke-width=\"2.2\"/><path d=\"M38.6 47.120000000000005L38.6 54.16\" fill=\"none\" stroke=\"#93a3b5\" stroke-width=\"2.2\"/><rect x=\"27.5\" y=\"32.4\" width=\"9\" height=\"13\" rx=\"4\" fill=\"#3a4a63\" /><path d=\"M25 58 L25 43 A7 7 0 0 1 39 43 L39 58Z\" fill=\"#6f4525\" /><circle cx=\"35.4\" cy=\"51\" r=\"1.6\" fill=\"#f5b921\" stroke=\"none\"/><g transform=\"rotate(-28 32 17)\"><rect x=\"20.950000000000003\" y=\"12.58\" width=\"20.150000000000002\" height=\"8.84\" rx=\"5\" fill=\"#4a5568\" /><rect x=\"37.85\" y=\"11.280000000000001\" width=\"3.9\" height=\"11.44\" rx=\"4\" fill=\"#2f3745\" /></g><circle cx=\"41.36\" cy=\"6.859999999999999\" r=\"4.42\" fill=\"#2f3745\" /><path d=\"M17 30 L47 30 L47 36 L17 36Z\" fill=\"#8a5a33\" opacity=\".9\"/></g></svg>",
 "icons/tower-flame.svg":"<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 64 64\"><g stroke=\"#33241a\" stroke-width=\"3\" stroke-linejoin=\"round\" stroke-linecap=\"round\"><path d=\"M8 56 Q32 49 56 56 L56 61 Q32 57 8 61Z\" fill=\"#58b368\" /><rect x=\"17.0\" y=\"34\" width=\"30\" height=\"24\" rx=\"3\" fill=\"#c9d2dc\" /><rect x=\"17.0\" y=\"26\" width=\"6.0\" height=\"12\" rx=\"2\" fill=\"#c9d2dc\" /><rect x=\"29.0\" y=\"26\" width=\"6.0\" height=\"12\" rx=\"2\" fill=\"#c9d2dc\" /><rect x=\"41.0\" y=\"26\" width=\"6.0\" height=\"12\" rx=\"2\" fill=\"#c9d2dc\" /><rect x=\"17.0\" y=\"34\" width=\"30\" height=\"7\" rx=\"2\" fill=\"#93a3b5\" /><path d=\"M20.0 39.44L44.0 39.44\" fill=\"none\" stroke=\"#93a3b5\" stroke-width=\"2.2\"/><path d=\"M20.0 47.120000000000005L44.0 47.120000000000005\" fill=\"none\" stroke=\"#93a3b5\" stroke-width=\"2.2\"/><path d=\"M25.4 39.44L25.4 47.120000000000005\" fill=\"none\" stroke=\"#93a3b5\" stroke-width=\"2.2\"/><path d=\"M38.6 47.120000000000005L38.6 54.16\" fill=\"none\" stroke=\"#93a3b5\" stroke-width=\"2.2\"/><rect x=\"27.5\" y=\"32.4\" width=\"9\" height=\"13\" rx=\"4\" fill=\"#3a4a63\" /><path d=\"M25 58 L25 43 A7 7 0 0 1 39 43 L39 58Z\" fill=\"#6f4525\" /><circle cx=\"35.4\" cy=\"51\" r=\"1.6\" fill=\"#f5b921\" stroke=\"none\"/><path d=\"M32 4 C41.75 13.75 42.4 21.55 37.85 27.4 C34.6 30.65 29.4 30.65 26.15 27.4 C20.950000000000003 20.9 24.85 12.45 28.75 9.85 C30.05 14.4 32.65 16.35 33.95 13.1 C35.25 9.85 33.3 6.6 32 4Z\" fill=\"#f4762b\" /><path d=\"M32 17.65 C37.2 22.2 36.55 28.049999999999997 32 29.35 C27.45 28.049999999999997 26.8 22.2 32 17.65Z\" fill=\"#ffc93c\" stroke=\"none\"/><path d=\"M17 30 L47 30 L47 36 L17 36Z\" fill=\"#e05a2b\" opacity=\".9\"/></g></svg>",
 "icons/tower-frost.svg":"<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 64 64\"><g stroke=\"#33241a\" stroke-width=\"3\" stroke-linejoin=\"round\" stroke-linecap=\"round\"><path d=\"M8 56 Q32 49 56 56 L56 61 Q32 57 8 61Z\" fill=\"#58b368\" /><rect x=\"17.0\" y=\"34\" width=\"30\" height=\"24\" rx=\"3\" fill=\"#c9d2dc\" /><rect x=\"17.0\" y=\"26\" width=\"6.0\" height=\"12\" rx=\"2\" fill=\"#c9d2dc\" /><rect x=\"29.0\" y=\"26\" width=\"6.0\" height=\"12\" rx=\"2\" fill=\"#c9d2dc\" /><rect x=\"41.0\" y=\"26\" width=\"6.0\" height=\"12\" rx=\"2\" fill=\"#c9d2dc\" /><rect x=\"17.0\" y=\"34\" width=\"30\" height=\"7\" rx=\"2\" fill=\"#93a3b5\" /><path d=\"M20.0 39.44L44.0 39.44\" fill=\"none\" stroke=\"#93a3b5\" stroke-width=\"2.2\"/><path d=\"M20.0 47.120000000000005L44.0 47.120000000000005\" fill=\"none\" stroke=\"#93a3b5\" stroke-width=\"2.2\"/><path d=\"M25.4 39.44L25.4 47.120000000000005\" fill=\"none\" stroke=\"#93a3b5\" stroke-width=\"2.2\"/><path d=\"M38.6 47.120000000000005L38.6 54.16\" fill=\"none\" stroke=\"#93a3b5\" stroke-width=\"2.2\"/><rect x=\"27.5\" y=\"32.4\" width=\"9\" height=\"13\" rx=\"4\" fill=\"#3a4a63\" /><path d=\"M25 58 L25 43 A7 7 0 0 1 39 43 L39 58Z\" fill=\"#6f4525\" /><circle cx=\"35.4\" cy=\"51\" r=\"1.6\" fill=\"#f5b921\" stroke=\"none\"/><path d=\"M32 17L45.0 17.0\" fill=\"none\" stroke=\"#7fd4f2\" stroke-width=\"4\"/><path d=\"M39.15 17.0L35.36574045099225 13.824629208148496\" fill=\"none\" stroke=\"#7fd4f2\" stroke-width=\"3.2\"/><path d=\"M39.15 17.0L35.36574045099225 20.175370791851506\" fill=\"none\" stroke=\"#7fd4f2\" stroke-width=\"3.2\"/><path d=\"M32 17L38.5 28.2583302491977\" fill=\"none\" stroke=\"#7fd4f2\" stroke-width=\"4\"/><path d=\"M35.575 23.192081637058735L36.43282199767464 18.327131337178425\" fill=\"none\" stroke=\"#7fd4f2\" stroke-width=\"3.2\"/><path d=\"M35.575 23.192081637058735L30.932918453317615 21.50250212902993\" fill=\"none\" stroke=\"#7fd4f2\" stroke-width=\"3.2\"/><path d=\"M32 17L25.500000000000004 28.258330249197705\" fill=\"none\" stroke=\"#7fd4f2\" stroke-width=\"4\"/><path d=\"M28.425 23.192081637058738L33.06708154668239 21.502502129029935\" fill=\"none\" stroke=\"#7fd4f2\" stroke-width=\"3.2\"/><path d=\"M28.425 23.192081637058738L27.567178002325363 18.32713133717843\" fill=\"none\" stroke=\"#7fd4f2\" stroke-width=\"3.2\"/><path d=\"M32 17L19.0 17.0\" fill=\"none\" stroke=\"#7fd4f2\" stroke-width=\"4\"/><path d=\"M24.85 17.0L28.63425954900775 20.175370791851503\" fill=\"none\" stroke=\"#7fd4f2\" stroke-width=\"3.2\"/><path d=\"M24.85 17.0L28.63425954900775 13.824629208148494\" fill=\"none\" stroke=\"#7fd4f2\" stroke-width=\"3.2\"/><path d=\"M32 17L25.499999999999993 5.741669750802302\" fill=\"none\" stroke=\"#7fd4f2\" stroke-width=\"4\"/><path d=\"M28.424999999999997 10.807918362941265L27.567178002325363 15.672868662821575\" fill=\"none\" stroke=\"#7fd4f2\" stroke-width=\"3.2\"/><path d=\"M28.424999999999997 10.807918362941265L33.06708154668239 12.49749787097007\" fill=\"none\" stroke=\"#7fd4f2\" stroke-width=\"3.2\"/><path d=\"M32 17L38.5 5.7416697508022985\" fill=\"none\" stroke=\"#7fd4f2\" stroke-width=\"4\"/><path d=\"M35.575 10.807918362941264L30.932918453317615 12.497497870970067\" fill=\"none\" stroke=\"#7fd4f2\" stroke-width=\"3.2\"/><path d=\"M35.575 10.807918362941264L36.43282199767464 15.672868662821571\" fill=\"none\" stroke=\"#7fd4f2\" stroke-width=\"3.2\"/><circle cx=\"32\" cy=\"17\" r=\"2.34\" fill=\"#eaf7ff\" /><path d=\"M17 30 L47 30 L47 36 L17 36Z\" fill=\"#4aa8d8\" opacity=\".9\"/></g></svg>",
 "icons/tower-heal.svg":"<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 64 64\"><g stroke=\"#33241a\" stroke-width=\"3\" stroke-linejoin=\"round\" stroke-linecap=\"round\"><path d=\"M8 56 Q32 49 56 56 L56 61 Q32 57 8 61Z\" fill=\"#58b368\" /><rect x=\"17.0\" y=\"34\" width=\"30\" height=\"24\" rx=\"3\" fill=\"#c9d2dc\" /><rect x=\"17.0\" y=\"26\" width=\"6.0\" height=\"12\" rx=\"2\" fill=\"#c9d2dc\" /><rect x=\"29.0\" y=\"26\" width=\"6.0\" height=\"12\" rx=\"2\" fill=\"#c9d2dc\" /><rect x=\"41.0\" y=\"26\" width=\"6.0\" height=\"12\" rx=\"2\" fill=\"#c9d2dc\" /><rect x=\"17.0\" y=\"34\" width=\"30\" height=\"7\" rx=\"2\" fill=\"#93a3b5\" /><path d=\"M20.0 39.44L44.0 39.44\" fill=\"none\" stroke=\"#93a3b5\" stroke-width=\"2.2\"/><path d=\"M20.0 47.120000000000005L44.0 47.120000000000005\" fill=\"none\" stroke=\"#93a3b5\" stroke-width=\"2.2\"/><path d=\"M25.4 39.44L25.4 47.120000000000005\" fill=\"none\" stroke=\"#93a3b5\" stroke-width=\"2.2\"/><path d=\"M38.6 47.120000000000005L38.6 54.16\" fill=\"none\" stroke=\"#93a3b5\" stroke-width=\"2.2\"/><rect x=\"27.5\" y=\"32.4\" width=\"9\" height=\"13\" rx=\"4\" fill=\"#3a4a63\" /><path d=\"M25 58 L25 43 A7 7 0 0 1 39 43 L39 58Z\" fill=\"#6f4525\" /><circle cx=\"35.4\" cy=\"51\" r=\"1.6\" fill=\"#f5b921\" stroke=\"none\"/><path d=\"M32 28.049999999999997 C18.35 18.3 21.6 7.25 27.06 7.25 C30.44 7.25 32 10.5 32 12.059999999999999 C32 10.5 33.56 7.25 36.94 7.25 C42.4 7.25 45.65 18.3 32 28.049999999999997Z\" fill=\"#ef5d7a\" /><polygon points=\"30.0344,10.89 33.9656,10.89 33.9656,14.384400000000001 37.46,14.384400000000001 37.46,18.3156 33.9656,18.3156 33.9656,21.810000000000002 30.0344,21.810000000000002 30.0344,18.3156 26.54,18.3156 26.54,14.384400000000001 30.0344,14.384400000000001\" fill=\"#ffffff\" /><path d=\"M17 30 L47 30 L47 36 L17 36Z\" fill=\"#58b368\" opacity=\".9\"/></g></svg>",
 "icons/tower-light.svg":"<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 64 64\"><g stroke=\"#33241a\" stroke-width=\"3\" stroke-linejoin=\"round\" stroke-linecap=\"round\"><path d=\"M8 56 Q32 49 56 56 L56 61 Q32 57 8 61Z\" fill=\"#58b368\" /><rect x=\"17.0\" y=\"34\" width=\"30\" height=\"24\" rx=\"3\" fill=\"#c9d2dc\" /><rect x=\"17.0\" y=\"26\" width=\"6.0\" height=\"12\" rx=\"2\" fill=\"#c9d2dc\" /><rect x=\"29.0\" y=\"26\" width=\"6.0\" height=\"12\" rx=\"2\" fill=\"#c9d2dc\" /><rect x=\"41.0\" y=\"26\" width=\"6.0\" height=\"12\" rx=\"2\" fill=\"#c9d2dc\" /><rect x=\"17.0\" y=\"34\" width=\"30\" height=\"7\" rx=\"2\" fill=\"#93a3b5\" /><path d=\"M20.0 39.44L44.0 39.44\" fill=\"none\" stroke=\"#93a3b5\" stroke-width=\"2.2\"/><path d=\"M20.0 47.120000000000005L44.0 47.120000000000005\" fill=\"none\" stroke=\"#93a3b5\" stroke-width=\"2.2\"/><path d=\"M25.4 39.44L25.4 47.120000000000005\" fill=\"none\" stroke=\"#93a3b5\" stroke-width=\"2.2\"/><path d=\"M38.6 47.120000000000005L38.6 54.16\" fill=\"none\" stroke=\"#93a3b5\" stroke-width=\"2.2\"/><rect x=\"27.5\" y=\"32.4\" width=\"9\" height=\"13\" rx=\"4\" fill=\"#3a4a63\" /><path d=\"M25 58 L25 43 A7 7 0 0 1 39 43 L39 58Z\" fill=\"#6f4525\" /><circle cx=\"35.4\" cy=\"51\" r=\"1.6\" fill=\"#f5b921\" stroke=\"none\"/><path d=\"M40.06 17.0L45.0 17.0\" fill=\"none\" stroke=\"#f5a623\" stroke-width=\"4.2\"/><path d=\"M37.69928065636358 22.699280656363573L41.19238815542512 26.192388155425117\" fill=\"none\" stroke=\"#f5a623\" stroke-width=\"4.2\"/><path d=\"M32.0 25.060000000000002L32.0 30.0\" fill=\"none\" stroke=\"#f5a623\" stroke-width=\"4.2\"/><path d=\"M26.300719343636427 22.699280656363573L22.807611844574883 26.19238815542512\" fill=\"none\" stroke=\"#f5a623\" stroke-width=\"4.2\"/><path d=\"M23.939999999999998 17.0L19.0 17.0\" fill=\"none\" stroke=\"#f5a623\" stroke-width=\"4.2\"/><path d=\"M26.300719343636427 11.300719343636427L22.80761184457488 7.8076118445748826\" fill=\"none\" stroke=\"#f5a623\" stroke-width=\"4.2\"/><path d=\"M32.0 8.94L31.999999999999996 4.0\" fill=\"none\" stroke=\"#f5a623\" stroke-width=\"4.2\"/><path d=\"M37.69928065636357 11.300719343636427L41.192388155425114 7.807611844574881\" fill=\"none\" stroke=\"#f5a623\" stroke-width=\"4.2\"/><circle cx=\"32\" cy=\"17\" r=\"7.539999999999999\" fill=\"#ffd23c\" /><circle cx=\"29.66\" cy=\"14.66\" r=\"2.08\" fill=\"#fff3c4\" stroke=\"none\"/><path d=\"M17 30 L47 30 L47 36 L17 36Z\" fill=\"#f5b921\" opacity=\".9\"/></g></svg>",
 "icons/tower-quake.svg":"<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 64 64\"><g stroke=\"#33241a\" stroke-width=\"3\" stroke-linejoin=\"round\" stroke-linecap=\"round\"><path d=\"M8 56 Q32 49 56 56 L56 61 Q32 57 8 61Z\" fill=\"#58b368\" /><rect x=\"17.0\" y=\"34\" width=\"30\" height=\"24\" rx=\"3\" fill=\"#c9d2dc\" /><rect x=\"17.0\" y=\"26\" width=\"6.0\" height=\"12\" rx=\"2\" fill=\"#c9d2dc\" /><rect x=\"29.0\" y=\"26\" width=\"6.0\" height=\"12\" rx=\"2\" fill=\"#c9d2dc\" /><rect x=\"41.0\" y=\"26\" width=\"6.0\" height=\"12\" rx=\"2\" fill=\"#c9d2dc\" /><rect x=\"17.0\" y=\"34\" width=\"30\" height=\"7\" rx=\"2\" fill=\"#93a3b5\" /><path d=\"M20.0 39.44L44.0 39.44\" fill=\"none\" stroke=\"#93a3b5\" stroke-width=\"2.2\"/><path d=\"M20.0 47.120000000000005L44.0 47.120000000000005\" fill=\"none\" stroke=\"#93a3b5\" stroke-width=\"2.2\"/><path d=\"M25.4 39.44L25.4 47.120000000000005\" fill=\"none\" stroke=\"#93a3b5\" stroke-width=\"2.2\"/><path d=\"M38.6 47.120000000000005L38.6 54.16\" fill=\"none\" stroke=\"#93a3b5\" stroke-width=\"2.2\"/><rect x=\"27.5\" y=\"32.4\" width=\"9\" height=\"13\" rx=\"4\" fill=\"#3a4a63\" /><path d=\"M25 58 L25 43 A7 7 0 0 1 39 43 L39 58Z\" fill=\"#6f4525\" /><circle cx=\"35.4\" cy=\"51\" r=\"1.6\" fill=\"#f5b921\" stroke=\"none\"/><polygon points=\"19,24.15 22.9,11.149999999999999 30.7,5.950000000000001 40.45,10.5 45,20.9 39.15,27.4 26.15,27.4\" fill=\"#b08968\" /><polygon points=\"22.9,11.149999999999999 30.7,5.950000000000001 33.3,17 27.45,20.9\" fill=\"#ffffff\" opacity=\".3\" stroke=\"none\"/><path d=\"M32 10.5 L28.75 17 L34.6 20.9 L30.7 26.75\" fill=\"none\" stroke=\"#33241a\" stroke-width=\"2.6\"/><path d=\"M17 30 L47 30 L47 36 L17 36Z\" fill=\"#8a6a45\" opacity=\".9\"/></g></svg>",
 "icons/tower-tesla.svg":"<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 64 64\"><g stroke=\"#33241a\" stroke-width=\"3\" stroke-linejoin=\"round\" stroke-linecap=\"round\"><path d=\"M8 56 Q32 49 56 56 L56 61 Q32 57 8 61Z\" fill=\"#58b368\" /><rect x=\"17.0\" y=\"34\" width=\"30\" height=\"24\" rx=\"3\" fill=\"#c9d2dc\" /><rect x=\"17.0\" y=\"26\" width=\"6.0\" height=\"12\" rx=\"2\" fill=\"#c9d2dc\" /><rect x=\"29.0\" y=\"26\" width=\"6.0\" height=\"12\" rx=\"2\" fill=\"#c9d2dc\" /><rect x=\"41.0\" y=\"26\" width=\"6.0\" height=\"12\" rx=\"2\" fill=\"#c9d2dc\" /><rect x=\"17.0\" y=\"34\" width=\"30\" height=\"7\" rx=\"2\" fill=\"#93a3b5\" /><path d=\"M20.0 39.44L44.0 39.44\" fill=\"none\" stroke=\"#93a3b5\" stroke-width=\"2.2\"/><path d=\"M20.0 47.120000000000005L44.0 47.120000000000005\" fill=\"none\" stroke=\"#93a3b5\" stroke-width=\"2.2\"/><path d=\"M25.4 39.44L25.4 47.120000000000005\" fill=\"none\" stroke=\"#93a3b5\" stroke-width=\"2.2\"/><path d=\"M38.6 47.120000000000005L38.6 54.16\" fill=\"none\" stroke=\"#93a3b5\" stroke-width=\"2.2\"/><rect x=\"27.5\" y=\"32.4\" width=\"9\" height=\"13\" rx=\"4\" fill=\"#3a4a63\" /><path d=\"M25 58 L25 43 A7 7 0 0 1 39 43 L39 58Z\" fill=\"#6f4525\" /><circle cx=\"35.4\" cy=\"51\" r=\"1.6\" fill=\"#f5b921\" stroke=\"none\"/><polygon points=\"35.25,4 24.85,18.95 31.35,18.95 28.1,30 39.8,14.4 32.65,14.4\" fill=\"#ffd23c\" /><circle cx=\"20.950000000000003\" cy=\"24.15\" r=\"3\" fill=\"#7fd4f2\" stroke=\"none\"/><circle cx=\"43.05\" cy=\"24.15\" r=\"3\" fill=\"#7fd4f2\" stroke=\"none\"/><path d=\"M17 30 L47 30 L47 36 L17 36Z\" fill=\"#7a5fd0\" opacity=\".9\"/></g></svg>",
 "icons/tower-venom.svg":"<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 64 64\"><g stroke=\"#33241a\" stroke-width=\"3\" stroke-linejoin=\"round\" stroke-linecap=\"round\"><path d=\"M8 56 Q32 49 56 56 L56 61 Q32 57 8 61Z\" fill=\"#58b368\" /><rect x=\"17.0\" y=\"34\" width=\"30\" height=\"24\" rx=\"3\" fill=\"#c9d2dc\" /><rect x=\"17.0\" y=\"26\" width=\"6.0\" height=\"12\" rx=\"2\" fill=\"#c9d2dc\" /><rect x=\"29.0\" y=\"26\" width=\"6.0\" height=\"12\" rx=\"2\" fill=\"#c9d2dc\" /><rect x=\"41.0\" y=\"26\" width=\"6.0\" height=\"12\" rx=\"2\" fill=\"#c9d2dc\" /><rect x=\"17.0\" y=\"34\" width=\"30\" height=\"7\" rx=\"2\" fill=\"#93a3b5\" /><path d=\"M20.0 39.44L44.0 39.44\" fill=\"none\" stroke=\"#93a3b5\" stroke-width=\"2.2\"/><path d=\"M20.0 47.120000000000005L44.0 47.120000000000005\" fill=\"none\" stroke=\"#93a3b5\" stroke-width=\"2.2\"/><path d=\"M25.4 39.44L25.4 47.120000000000005\" fill=\"none\" stroke=\"#93a3b5\" stroke-width=\"2.2\"/><path d=\"M38.6 47.120000000000005L38.6 54.16\" fill=\"none\" stroke=\"#93a3b5\" stroke-width=\"2.2\"/><rect x=\"27.5\" y=\"32.4\" width=\"9\" height=\"13\" rx=\"4\" fill=\"#3a4a63\" /><path d=\"M25 58 L25 43 A7 7 0 0 1 39 43 L39 58Z\" fill=\"#6f4525\" /><circle cx=\"35.4\" cy=\"51\" r=\"1.6\" fill=\"#f5b921\" stroke=\"none\"/><path d=\"M32 4 C41.1 15.7 41.75 22.85 37.2 27.4 C33.95 30.259999999999998 30.05 30.259999999999998 26.8 27.4 C22.25 22.85 22.9 15.7 32 4Z\" fill=\"#7ac74f\" /><circle cx=\"28.36\" cy=\"22.46\" r=\"2.08\" fill=\"#ffffff\" stroke=\"none\" opacity=\".75\"/><circle cx=\"42.4\" cy=\"24.8\" r=\"3.4\" fill=\"#b9e7a8\" /><path d=\"M17 30 L47 30 L47 36 L17 36Z\" fill=\"#4f9e3d\" opacity=\".9\"/></g></svg>",
 "icons/tower-void.svg":"<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 64 64\"><g stroke=\"#33241a\" stroke-width=\"3\" stroke-linejoin=\"round\" stroke-linecap=\"round\"><path d=\"M8 56 Q32 49 56 56 L56 61 Q32 57 8 61Z\" fill=\"#58b368\" /><rect x=\"17.0\" y=\"34\" width=\"30\" height=\"24\" rx=\"3\" fill=\"#c9d2dc\" /><rect x=\"17.0\" y=\"26\" width=\"6.0\" height=\"12\" rx=\"2\" fill=\"#c9d2dc\" /><rect x=\"29.0\" y=\"26\" width=\"6.0\" height=\"12\" rx=\"2\" fill=\"#c9d2dc\" /><rect x=\"41.0\" y=\"26\" width=\"6.0\" height=\"12\" rx=\"2\" fill=\"#c9d2dc\" /><rect x=\"17.0\" y=\"34\" width=\"30\" height=\"7\" rx=\"2\" fill=\"#93a3b5\" /><path d=\"M20.0 39.44L44.0 39.44\" fill=\"none\" stroke=\"#93a3b5\" stroke-width=\"2.2\"/><path d=\"M20.0 47.120000000000005L44.0 47.120000000000005\" fill=\"none\" stroke=\"#93a3b5\" stroke-width=\"2.2\"/><path d=\"M25.4 39.44L25.4 47.120000000000005\" fill=\"none\" stroke=\"#93a3b5\" stroke-width=\"2.2\"/><path d=\"M38.6 47.120000000000005L38.6 54.16\" fill=\"none\" stroke=\"#93a3b5\" stroke-width=\"2.2\"/><rect x=\"27.5\" y=\"32.4\" width=\"9\" height=\"13\" rx=\"4\" fill=\"#3a4a63\" /><path d=\"M25 58 L25 43 A7 7 0 0 1 39 43 L39 58Z\" fill=\"#6f4525\" /><circle cx=\"35.4\" cy=\"51\" r=\"1.6\" fill=\"#f5b921\" stroke=\"none\"/><circle cx=\"32\" cy=\"17\" r=\"13\" fill=\"#3b2a63\" /><polyline points=\"42.1,17.0 40.7,21.2 37.7,24.1 33.9,25.4 30.2,24.9 27.2,22.9 25.6,20.0 25.4,16.9 26.5,14.3\" fill=\"none\" stroke=\"#9b5de5\" stroke-width=\"3.6\"/><polyline points=\"28.4,23.2 26.4,20.8 25.6,17.9 26.2,15.2 27.8,13.1 30.1,12.0 32.4,12.0 34.4,13.0 35.6,14.6\" fill=\"none\" stroke=\"#9b5de5\" stroke-width=\"3.6\"/><polyline points=\"29.9,13.3 31.7,12.9 33.5,13.4 34.7,14.6 35.3,16.0 35.2,17.5 34.4,18.7 33.3,19.4 32.1,19.6\" fill=\"none\" stroke=\"#9b5de5\" stroke-width=\"3.6\"/><circle cx=\"32\" cy=\"17\" r=\"1.8200000000000003\" fill=\"#e6d9ff\" stroke=\"none\"/><path d=\"M17 30 L47 30 L47 36 L17 36Z\" fill=\"#9b5de5\" opacity=\".9\"/></g></svg>",
 "towers/castle.webp":"<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 64 64\"><g stroke=\"#33241a\" stroke-width=\"3\" stroke-linejoin=\"round\" stroke-linecap=\"round\"><rect x=\"9.200000000000003\" y=\"18.0\" width=\"14.879999999999999\" height=\"12.48\" rx=\"3\" fill=\"#c97b5a\" /><rect x=\"24.32\" y=\"18.0\" width=\"14.879999999999999\" height=\"12.48\" rx=\"3\" fill=\"#c97b5a\" /><rect x=\"39.68\" y=\"18.0\" width=\"14.879999999999999\" height=\"12.48\" rx=\"3\" fill=\"#c97b5a\" /><rect x=\"16.64\" y=\"31.68\" width=\"14.879999999999999\" height=\"12.48\" rx=\"3\" fill=\"#c97b5a\" /><rect x=\"32\" y=\"31.68\" width=\"14.879999999999999\" height=\"12.48\" rx=\"3\" fill=\"#c97b5a\" /><rect x=\"47.36\" y=\"31.68\" width=\"14.879999999999999\" height=\"12.48\" rx=\"3\" fill=\"#c97b5a\" /><rect x=\"9.200000000000003\" y=\"45.36\" width=\"14.879999999999999\" height=\"12.48\" rx=\"3\" fill=\"#c97b5a\" /><rect x=\"24.32\" y=\"45.36\" width=\"14.879999999999999\" height=\"12.48\" rx=\"3\" fill=\"#c97b5a\" /><rect x=\"39.68\" y=\"45.36\" width=\"14.879999999999999\" height=\"12.48\" rx=\"3\" fill=\"#c97b5a\" /><path d=\"M47 8 L56.6 11.36 L56.6 21.2 C56.6 27.2 51.8 30.560000000000002 47 32 C42.2 30.560000000000002 37.4 27.2 37.4 21.2 L37.4 11.36Z\" fill=\"#3d8bfd\" /><path d=\"M47 10.64 L53.96 13.399999999999999 L53.96 20.96 C53.96 25.4 50.6 27.92 47 29.36 C43.4 27.92 40.04 25.4 40.04 20.96 L40.04 13.399999999999999Z\" fill=\"#ffffff\" opacity=\".28\" stroke=\"none\"/><polygon points=\"47.0,14.4 48.3,17.6 51.8,17.8 49.2,20.1 50.0,23.5 47.0,21.7 44.0,23.5 44.8,20.1 42.2,17.8 45.7,17.6\" fill=\"#ffd23c\" /></g></svg>",
 "towers/tower-archer.webp":"<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 64 64\"><g stroke=\"#33241a\" stroke-width=\"3\" stroke-linejoin=\"round\" stroke-linecap=\"round\"><path d=\"M8 56 Q32 49 56 56 L56 61 Q32 57 8 61Z\" fill=\"#58b368\" /><rect x=\"17.0\" y=\"34\" width=\"30\" height=\"24\" rx=\"3\" fill=\"#c9d2dc\" /><rect x=\"17.0\" y=\"26\" width=\"6.0\" height=\"12\" rx=\"2\" fill=\"#c9d2dc\" /><rect x=\"29.0\" y=\"26\" width=\"6.0\" height=\"12\" rx=\"2\" fill=\"#c9d2dc\" /><rect x=\"41.0\" y=\"26\" width=\"6.0\" height=\"12\" rx=\"2\" fill=\"#c9d2dc\" /><rect x=\"17.0\" y=\"34\" width=\"30\" height=\"7\" rx=\"2\" fill=\"#93a3b5\" /><path d=\"M20.0 39.44L44.0 39.44\" fill=\"none\" stroke=\"#93a3b5\" stroke-width=\"2.2\"/><path d=\"M20.0 47.120000000000005L44.0 47.120000000000005\" fill=\"none\" stroke=\"#93a3b5\" stroke-width=\"2.2\"/><path d=\"M25.4 39.44L25.4 47.120000000000005\" fill=\"none\" stroke=\"#93a3b5\" stroke-width=\"2.2\"/><path d=\"M38.6 47.120000000000005L38.6 54.16\" fill=\"none\" stroke=\"#93a3b5\" stroke-width=\"2.2\"/><rect x=\"27.5\" y=\"32.4\" width=\"9\" height=\"13\" rx=\"4\" fill=\"#3a4a63\" /><path d=\"M25 58 L25 43 A7 7 0 0 1 39 43 L39 58Z\" fill=\"#6f4525\" /><circle cx=\"35.4\" cy=\"51\" r=\"1.6\" fill=\"#f5b921\" stroke=\"none\"/><path d=\"M24.85 4 Q41.75 17 24.85 30\" fill=\"none\" stroke=\"#9c6a3c\" stroke-width=\"4.6\"/><path d=\"M24.85 4L24.85 30\" fill=\"none\" stroke=\"#f3e5cf\" stroke-width=\"2\"/><path d=\"M20.950000000000003 17L42.4 17\" fill=\"none\" stroke=\"#6f4525\" stroke-width=\"3.4\"/><polygon points=\"42.4,17 37.85,14.66 37.85,19.34\" fill=\"#dfe7ef\" /><polygon points=\"20.950000000000003,17 25.5,14.14 23.939999999999998,17 25.5,19.86\" fill=\"#e05252\" /><path d=\"M17 30 L47 30 L47 36 L17 36Z\" fill=\"#58b368\" opacity=\".9\"/></g></svg>",
 "towers/tower-cannon.webp":"<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 64 64\"><g stroke=\"#33241a\" stroke-width=\"3\" stroke-linejoin=\"round\" stroke-linecap=\"round\"><path d=\"M8 56 Q32 49 56 56 L56 61 Q32 57 8 61Z\" fill=\"#58b368\" /><rect x=\"17.0\" y=\"34\" width=\"30\" height=\"24\" rx=\"3\" fill=\"#c9d2dc\" /><rect x=\"17.0\" y=\"26\" width=\"6.0\" height=\"12\" rx=\"2\" fill=\"#c9d2dc\" /><rect x=\"29.0\" y=\"26\" width=\"6.0\" height=\"12\" rx=\"2\" fill=\"#c9d2dc\" /><rect x=\"41.0\" y=\"26\" width=\"6.0\" height=\"12\" rx=\"2\" fill=\"#c9d2dc\" /><rect x=\"17.0\" y=\"34\" width=\"30\" height=\"7\" rx=\"2\" fill=\"#93a3b5\" /><path d=\"M20.0 39.44L44.0 39.44\" fill=\"none\" stroke=\"#93a3b5\" stroke-width=\"2.2\"/><path d=\"M20.0 47.120000000000005L44.0 47.120000000000005\" fill=\"none\" stroke=\"#93a3b5\" stroke-width=\"2.2\"/><path d=\"M25.4 39.44L25.4 47.120000000000005\" fill=\"none\" stroke=\"#93a3b5\" stroke-width=\"2.2\"/><path d=\"M38.6 47.120000000000005L38.6 54.16\" fill=\"none\" stroke=\"#93a3b5\" stroke-width=\"2.2\"/><rect x=\"27.5\" y=\"32.4\" width=\"9\" height=\"13\" rx=\"4\" fill=\"#3a4a63\" /><path d=\"M25 58 L25 43 A7 7 0 0 1 39 43 L39 58Z\" fill=\"#6f4525\" /><circle cx=\"35.4\" cy=\"51\" r=\"1.6\" fill=\"#f5b921\" stroke=\"none\"/><g transform=\"rotate(-28 32 17)\"><rect x=\"20.950000000000003\" y=\"12.58\" width=\"20.150000000000002\" height=\"8.84\" rx=\"5\" fill=\"#4a5568\" /><rect x=\"37.85\" y=\"11.280000000000001\" width=\"3.9\" height=\"11.44\" rx=\"4\" fill=\"#2f3745\" /></g><circle cx=\"41.36\" cy=\"6.859999999999999\" r=\"4.42\" fill=\"#2f3745\" /><path d=\"M17 30 L47 30 L47 36 L17 36Z\" fill=\"#8a5a33\" opacity=\".9\"/></g></svg>",
 "towers/tower-frost.webp":"<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 64 64\"><g stroke=\"#33241a\" stroke-width=\"3\" stroke-linejoin=\"round\" stroke-linecap=\"round\"><path d=\"M8 56 Q32 49 56 56 L56 61 Q32 57 8 61Z\" fill=\"#58b368\" /><rect x=\"17.0\" y=\"34\" width=\"30\" height=\"24\" rx=\"3\" fill=\"#c9d2dc\" /><rect x=\"17.0\" y=\"26\" width=\"6.0\" height=\"12\" rx=\"2\" fill=\"#c9d2dc\" /><rect x=\"29.0\" y=\"26\" width=\"6.0\" height=\"12\" rx=\"2\" fill=\"#c9d2dc\" /><rect x=\"41.0\" y=\"26\" width=\"6.0\" height=\"12\" rx=\"2\" fill=\"#c9d2dc\" /><rect x=\"17.0\" y=\"34\" width=\"30\" height=\"7\" rx=\"2\" fill=\"#93a3b5\" /><path d=\"M20.0 39.44L44.0 39.44\" fill=\"none\" stroke=\"#93a3b5\" stroke-width=\"2.2\"/><path d=\"M20.0 47.120000000000005L44.0 47.120000000000005\" fill=\"none\" stroke=\"#93a3b5\" stroke-width=\"2.2\"/><path d=\"M25.4 39.44L25.4 47.120000000000005\" fill=\"none\" stroke=\"#93a3b5\" stroke-width=\"2.2\"/><path d=\"M38.6 47.120000000000005L38.6 54.16\" fill=\"none\" stroke=\"#93a3b5\" stroke-width=\"2.2\"/><rect x=\"27.5\" y=\"32.4\" width=\"9\" height=\"13\" rx=\"4\" fill=\"#3a4a63\" /><path d=\"M25 58 L25 43 A7 7 0 0 1 39 43 L39 58Z\" fill=\"#6f4525\" /><circle cx=\"35.4\" cy=\"51\" r=\"1.6\" fill=\"#f5b921\" stroke=\"none\"/><path d=\"M32 17L45.0 17.0\" fill=\"none\" stroke=\"#7fd4f2\" stroke-width=\"4\"/><path d=\"M39.15 17.0L35.36574045099225 13.824629208148496\" fill=\"none\" stroke=\"#7fd4f2\" stroke-width=\"3.2\"/><path d=\"M39.15 17.0L35.36574045099225 20.175370791851506\" fill=\"none\" stroke=\"#7fd4f2\" stroke-width=\"3.2\"/><path d=\"M32 17L38.5 28.2583302491977\" fill=\"none\" stroke=\"#7fd4f2\" stroke-width=\"4\"/><path d=\"M35.575 23.192081637058735L36.43282199767464 18.327131337178425\" fill=\"none\" stroke=\"#7fd4f2\" stroke-width=\"3.2\"/><path d=\"M35.575 23.192081637058735L30.932918453317615 21.50250212902993\" fill=\"none\" stroke=\"#7fd4f2\" stroke-width=\"3.2\"/><path d=\"M32 17L25.500000000000004 28.258330249197705\" fill=\"none\" stroke=\"#7fd4f2\" stroke-width=\"4\"/><path d=\"M28.425 23.192081637058738L33.06708154668239 21.502502129029935\" fill=\"none\" stroke=\"#7fd4f2\" stroke-width=\"3.2\"/><path d=\"M28.425 23.192081637058738L27.567178002325363 18.32713133717843\" fill=\"none\" stroke=\"#7fd4f2\" stroke-width=\"3.2\"/><path d=\"M32 17L19.0 17.0\" fill=\"none\" stroke=\"#7fd4f2\" stroke-width=\"4\"/><path d=\"M24.85 17.0L28.63425954900775 20.175370791851503\" fill=\"none\" stroke=\"#7fd4f2\" stroke-width=\"3.2\"/><path d=\"M24.85 17.0L28.63425954900775 13.824629208148494\" fill=\"none\" stroke=\"#7fd4f2\" stroke-width=\"3.2\"/><path d=\"M32 17L25.499999999999993 5.741669750802302\" fill=\"none\" stroke=\"#7fd4f2\" stroke-width=\"4\"/><path d=\"M28.424999999999997 10.807918362941265L27.567178002325363 15.672868662821575\" fill=\"none\" stroke=\"#7fd4f2\" stroke-width=\"3.2\"/><path d=\"M28.424999999999997 10.807918362941265L33.06708154668239 12.49749787097007\" fill=\"none\" stroke=\"#7fd4f2\" stroke-width=\"3.2\"/><path d=\"M32 17L38.5 5.7416697508022985\" fill=\"none\" stroke=\"#7fd4f2\" stroke-width=\"4\"/><path d=\"M35.575 10.807918362941264L30.932918453317615 12.497497870970067\" fill=\"none\" stroke=\"#7fd4f2\" stroke-width=\"3.2\"/><path d=\"M35.575 10.807918362941264L36.43282199767464 15.672868662821571\" fill=\"none\" stroke=\"#7fd4f2\" stroke-width=\"3.2\"/><circle cx=\"32\" cy=\"17\" r=\"2.34\" fill=\"#eaf7ff\" /><path d=\"M17 30 L47 30 L47 36 L17 36Z\" fill=\"#4aa8d8\" opacity=\".9\"/></g></svg>",
 "towers/tower-tesla.webp":"<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 64 64\"><g stroke=\"#33241a\" stroke-width=\"3\" stroke-linejoin=\"round\" stroke-linecap=\"round\"><path d=\"M8 56 Q32 49 56 56 L56 61 Q32 57 8 61Z\" fill=\"#58b368\" /><rect x=\"17.0\" y=\"34\" width=\"30\" height=\"24\" rx=\"3\" fill=\"#c9d2dc\" /><rect x=\"17.0\" y=\"26\" width=\"6.0\" height=\"12\" rx=\"2\" fill=\"#c9d2dc\" /><rect x=\"29.0\" y=\"26\" width=\"6.0\" height=\"12\" rx=\"2\" fill=\"#c9d2dc\" /><rect x=\"41.0\" y=\"26\" width=\"6.0\" height=\"12\" rx=\"2\" fill=\"#c9d2dc\" /><rect x=\"17.0\" y=\"34\" width=\"30\" height=\"7\" rx=\"2\" fill=\"#93a3b5\" /><path d=\"M20.0 39.44L44.0 39.44\" fill=\"none\" stroke=\"#93a3b5\" stroke-width=\"2.2\"/><path d=\"M20.0 47.120000000000005L44.0 47.120000000000005\" fill=\"none\" stroke=\"#93a3b5\" stroke-width=\"2.2\"/><path d=\"M25.4 39.44L25.4 47.120000000000005\" fill=\"none\" stroke=\"#93a3b5\" stroke-width=\"2.2\"/><path d=\"M38.6 47.120000000000005L38.6 54.16\" fill=\"none\" stroke=\"#93a3b5\" stroke-width=\"2.2\"/><rect x=\"27.5\" y=\"32.4\" width=\"9\" height=\"13\" rx=\"4\" fill=\"#3a4a63\" /><path d=\"M25 58 L25 43 A7 7 0 0 1 39 43 L39 58Z\" fill=\"#6f4525\" /><circle cx=\"35.4\" cy=\"51\" r=\"1.6\" fill=\"#f5b921\" stroke=\"none\"/><polygon points=\"35.25,4 24.85,18.95 31.35,18.95 28.1,30 39.8,14.4 32.65,14.4\" fill=\"#ffd23c\" /><circle cx=\"20.950000000000003\" cy=\"24.15\" r=\"3\" fill=\"#7fd4f2\" stroke=\"none\"/><circle cx=\"43.05\" cy=\"24.15\" r=\"3\" fill=\"#7fd4f2\" stroke=\"none\"/><path d=\"M17 30 L47 30 L47 36 L17 36Z\" fill=\"#7a5fd0\" opacity=\".9\"/></g></svg>",
 "towers/tower-light.webp":"<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 64 64\"><g stroke=\"#33241a\" stroke-width=\"3\" stroke-linejoin=\"round\" stroke-linecap=\"round\"><path d=\"M8 56 Q32 49 56 56 L56 61 Q32 57 8 61Z\" fill=\"#58b368\" /><rect x=\"17.0\" y=\"34\" width=\"30\" height=\"24\" rx=\"3\" fill=\"#c9d2dc\" /><rect x=\"17.0\" y=\"26\" width=\"6.0\" height=\"12\" rx=\"2\" fill=\"#c9d2dc\" /><rect x=\"29.0\" y=\"26\" width=\"6.0\" height=\"12\" rx=\"2\" fill=\"#c9d2dc\" /><rect x=\"41.0\" y=\"26\" width=\"6.0\" height=\"12\" rx=\"2\" fill=\"#c9d2dc\" /><rect x=\"17.0\" y=\"34\" width=\"30\" height=\"7\" rx=\"2\" fill=\"#93a3b5\" /><path d=\"M20.0 39.44L44.0 39.44\" fill=\"none\" stroke=\"#93a3b5\" stroke-width=\"2.2\"/><path d=\"M20.0 47.120000000000005L44.0 47.120000000000005\" fill=\"none\" stroke=\"#93a3b5\" stroke-width=\"2.2\"/><path d=\"M25.4 39.44L25.4 47.120000000000005\" fill=\"none\" stroke=\"#93a3b5\" stroke-width=\"2.2\"/><path d=\"M38.6 47.120000000000005L38.6 54.16\" fill=\"none\" stroke=\"#93a3b5\" stroke-width=\"2.2\"/><rect x=\"27.5\" y=\"32.4\" width=\"9\" height=\"13\" rx=\"4\" fill=\"#3a4a63\" /><path d=\"M25 58 L25 43 A7 7 0 0 1 39 43 L39 58Z\" fill=\"#6f4525\" /><circle cx=\"35.4\" cy=\"51\" r=\"1.6\" fill=\"#f5b921\" stroke=\"none\"/><path d=\"M40.06 17.0L45.0 17.0\" fill=\"none\" stroke=\"#f5a623\" stroke-width=\"4.2\"/><path d=\"M37.69928065636358 22.699280656363573L41.19238815542512 26.192388155425117\" fill=\"none\" stroke=\"#f5a623\" stroke-width=\"4.2\"/><path d=\"M32.0 25.060000000000002L32.0 30.0\" fill=\"none\" stroke=\"#f5a623\" stroke-width=\"4.2\"/><path d=\"M26.300719343636427 22.699280656363573L22.807611844574883 26.19238815542512\" fill=\"none\" stroke=\"#f5a623\" stroke-width=\"4.2\"/><path d=\"M23.939999999999998 17.0L19.0 17.0\" fill=\"none\" stroke=\"#f5a623\" stroke-width=\"4.2\"/><path d=\"M26.300719343636427 11.300719343636427L22.80761184457488 7.8076118445748826\" fill=\"none\" stroke=\"#f5a623\" stroke-width=\"4.2\"/><path d=\"M32.0 8.94L31.999999999999996 4.0\" fill=\"none\" stroke=\"#f5a623\" stroke-width=\"4.2\"/><path d=\"M37.69928065636357 11.300719343636427L41.192388155425114 7.807611844574881\" fill=\"none\" stroke=\"#f5a623\" stroke-width=\"4.2\"/><circle cx=\"32\" cy=\"17\" r=\"7.539999999999999\" fill=\"#ffd23c\" /><circle cx=\"29.66\" cy=\"14.66\" r=\"2.08\" fill=\"#fff3c4\" stroke=\"none\"/><path d=\"M17 30 L47 30 L47 36 L17 36Z\" fill=\"#f5b921\" opacity=\".9\"/></g></svg>",
 "towers/tower-void.webp":"<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 64 64\"><g stroke=\"#33241a\" stroke-width=\"3\" stroke-linejoin=\"round\" stroke-linecap=\"round\"><path d=\"M8 56 Q32 49 56 56 L56 61 Q32 57 8 61Z\" fill=\"#58b368\" /><rect x=\"17.0\" y=\"34\" width=\"30\" height=\"24\" rx=\"3\" fill=\"#c9d2dc\" /><rect x=\"17.0\" y=\"26\" width=\"6.0\" height=\"12\" rx=\"2\" fill=\"#c9d2dc\" /><rect x=\"29.0\" y=\"26\" width=\"6.0\" height=\"12\" rx=\"2\" fill=\"#c9d2dc\" /><rect x=\"41.0\" y=\"26\" width=\"6.0\" height=\"12\" rx=\"2\" fill=\"#c9d2dc\" /><rect x=\"17.0\" y=\"34\" width=\"30\" height=\"7\" rx=\"2\" fill=\"#93a3b5\" /><path d=\"M20.0 39.44L44.0 39.44\" fill=\"none\" stroke=\"#93a3b5\" stroke-width=\"2.2\"/><path d=\"M20.0 47.120000000000005L44.0 47.120000000000005\" fill=\"none\" stroke=\"#93a3b5\" stroke-width=\"2.2\"/><path d=\"M25.4 39.44L25.4 47.120000000000005\" fill=\"none\" stroke=\"#93a3b5\" stroke-width=\"2.2\"/><path d=\"M38.6 47.120000000000005L38.6 54.16\" fill=\"none\" stroke=\"#93a3b5\" stroke-width=\"2.2\"/><rect x=\"27.5\" y=\"32.4\" width=\"9\" height=\"13\" rx=\"4\" fill=\"#3a4a63\" /><path d=\"M25 58 L25 43 A7 7 0 0 1 39 43 L39 58Z\" fill=\"#6f4525\" /><circle cx=\"35.4\" cy=\"51\" r=\"1.6\" fill=\"#f5b921\" stroke=\"none\"/><circle cx=\"32\" cy=\"17\" r=\"13\" fill=\"#3b2a63\" /><polyline points=\"42.1,17.0 40.7,21.2 37.7,24.1 33.9,25.4 30.2,24.9 27.2,22.9 25.6,20.0 25.4,16.9 26.5,14.3\" fill=\"none\" stroke=\"#9b5de5\" stroke-width=\"3.6\"/><polyline points=\"28.4,23.2 26.4,20.8 25.6,17.9 26.2,15.2 27.8,13.1 30.1,12.0 32.4,12.0 34.4,13.0 35.6,14.6\" fill=\"none\" stroke=\"#9b5de5\" stroke-width=\"3.6\"/><polyline points=\"29.9,13.3 31.7,12.9 33.5,13.4 34.7,14.6 35.3,16.0 35.2,17.5 34.4,18.7 33.3,19.4 32.1,19.6\" fill=\"none\" stroke=\"#9b5de5\" stroke-width=\"3.6\"/><circle cx=\"32\" cy=\"17\" r=\"1.8200000000000003\" fill=\"#e6d9ff\" stroke=\"none\"/><path d=\"M17 30 L47 30 L47 36 L17 36Z\" fill=\"#9b5de5\" opacity=\".9\"/></g></svg>"
};
const treeSvgCache={};
function treeIconImg(src){
 const svg=TREE_ICON_EMBED[src];if(!svg)return null;
 if(!treeSvgCache[src]){
  const img=new Image();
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
 img.onload=()=>{if(!$("upgrades").classList.contains("hidden"))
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
const treeUiCache={};
function treeUiImg(name){
 if(!treeUiCache[name]){
  const img=new Image();img.src=assetURL("assets/ui/"+name);
  img.onload=()=>{if(!$("upgrades").classList.contains("hidden"))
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
  img.onload=()=>{if(!$("upgrades").classList.contains("hidden"))
   drawSkillTree()};
  treeIconCache[src]=img;
 }
 return treeIconCache[src];
}
function drawSkillTree(){
 const cv=$("treeCanvas");if(!cv)return;
 const wrap=$("treeWrap"),r=wrap.getBoundingClientRect();
 /* lần đầu mở cây trong phiên: khung quanh Lâu Đài (chưa mở
    thì chỉ mình nó trong tối; đã mở thì thấy vòng nút đầu) */
 if(!treeFramed&&r.width>10&&r.height>10){
  treeFramed=true;
  const radius=skillLv("n107")>=1?820:380;
  const zoom=clamp(Math.min(r.width,r.height)/(2*radius),0.2,0.8);
  treeView={x:0,y:0,zoom};
 }
 treeCamStep(performance.now());
 const dpr=Math.min(2,window.devicePixelRatio||1);
 const cw=Math.round(r.width*dpr),ch=Math.round(r.height*dpr);
 if(cv.width!==cw||cv.height!==ch){cv.width=cw;cv.height=ch}
 const c=cv.getContext("2d");
 c.setTransform(dpr,0,0,dpr,0,0);
 /* nền giả giấy 9-slice phủ kín full khung viền (góc không
    biến dạng) + phủ đen 22% (0.1.86); ảnh chưa tải xong thì
    đệm gradient giấy kem cùng tông, tải xong tự vẽ lại */
 const bgImg=treeBgImages[treeBgIndex];
 if(bgImg&&bgImg.complete&&bgImg.naturalWidth>0){
  drawTreeBackground(c,bgImg,r.width,r.height);
 }else{
  if(!treeBgCache||treeBgCache.w!==r.width||treeBgCache.h!==r.height){
   const grad=c.createRadialGradient(r.width/2,r.height/2,60,r.width/2,r.height/2,r.width*0.75);
   grad.addColorStop(0,"#f3e7cb");grad.addColorStop(1,"#e3d2ae");
   treeBgCache={w:r.width,h:r.height,grad:grad};
  }
  c.fillStyle=treeBgCache.grad;c.fillRect(0,0,r.width,r.height);
 }
 c.fillStyle="rgba(0,0,0,"+TREE_BG_DARKEN+")";
 c.fillRect(0,0,r.width,r.height);
 const ox=r.width/2+treeView.x,oy=r.height/2+treeView.y,z=treeView.zoom;
 const pos=n=>({x:ox+n.x*z,y:oy+n.y*z});
 const nowMs=performance.now();
 /* nhãn nhánh: chỉ hiện khi nút đầu nhánh đã lộ (chưa mở
    Lâu Đài thì ẩn hết, kể cả nhãn) */
 c.font='800 17px "UVNChimBienNguyeZ0171","Libertinus Sans",serif';c.textAlign="center";
 if(r.width>=600)Object.values(TREE_BRANCHES).forEach(br=>{
  const first=treeNodeById(br.first);
  if(!first||!treeNodeVisible(first))return;
  const st=treeRevealState(first.id,nowMs);
  if(st&&st.phase==="wait")return;
  const tw=c.measureText(br.name).width;
  const lx=clamp(ox+br.label[0]*z,tw/2+34,
   Math.max(tw/2+34,r.width-tw/2-34));
  const ly=clamp(oy+br.label[1]*z,30,Math.max(30,r.height-16));
  /* nhãn nhánh: nền tối chữ sáng (0.1.87, cấm nền sáng viết
     chữ) — pill xám nâu đậm sau tên nhánh trên giấy sáng */
  c.globalAlpha=.96*(st&&st.phase==="draw"?st.p:1);
  c.fillStyle="rgba(43,33,25,.94)";
  const bw=tw+34,bh=30;
  c.beginPath();
  if(c.roundRect)c.roundRect(lx-bw/2,ly-bh/2-6,bw,bh,9);
  else c.rect(lx-bw/2,ly-bh/2-6,bw,bh);
  c.fill();
  c.strokeStyle="rgba(255,217,77,.55)";c.lineWidth=1.5;c.stroke();
  c.fillStyle=br.color;
  c.fillText(br.name,lx,ly);c.globalAlpha=1;
 });
 /* dây nối: chỉ vẽ line tới nút đã lộ, theo đường gấp khúc
    nếu có điểm rẽ (nhánh Chung lên rồi trái). Line cũ nét
    liền MÀU TRẮNG mỏng; line mới màu XANH đứt nét --- vẽ
    dần, đến nút thì dấu giãn thành nét liền và gradient
    xanh -> trắng. */
 const mixBlueWhite=t=>{
  const b=[53,182,255],w=[255,255,255];
  return "rgb("+b.map((v,i)=>Math.round(v+(w[i]-v)*t)).join(",")+")";
 };
 SKILL_LINKS.forEach(link=>{
  const nb=treeNodeById(link.b);
  if(!nb||!treeNodeVisible(nb))return;
  const pts=treeLinkPoints(link).map(q=>({x:ox+q.x*z,y:oy+q.y*z}));
  if(pts.length<2)return;
  const pa=pts[0],pb=pts[pts.length-1];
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
  c.save();
  c.lineCap="round";c.lineJoin="round";
  if(!st){
   c.strokeStyle="rgba(255,255,255,.92)";
   c.lineWidth=Math.max(1.4,2.4*z);
   c.setLineDash([]);
   trace(1);c.stroke();
  }else if(st.phase==="draw"){
   const p=clamp(st.p,0,1);
   c.strokeStyle="#35b6ff";
   c.shadowColor="#35b6ff";c.shadowBlur=7;
   c.lineWidth=Math.max(1.3,2.1*z);
   c.setLineDash([14,10]);
   const end=trace(p);c.stroke();
   c.setLineDash([]);
   c.fillStyle="#bfe9ff";
   c.beginPath();c.arc(end.x,end.y,Math.max(2.2,3.4*z),0,6.29);c.fill();
  }else if(st.phase==="settle"){
   const q=clamp(st.p,0,1),e=1-Math.pow(1-q,2);
   const segLen=treePolyLength(pts);
   const grad=c.createLinearGradient(pa.x,pa.y,pb.x,pb.y);
   grad.addColorStop(0,mixBlueWhite(clamp(e*1.5,0,1)));
   grad.addColorStop(0.55,mixBlueWhite(clamp(e*1.5-0.35,0,1)));
   grad.addColorStop(1,mixBlueWhite(clamp(e*1.5-0.7,0,1)));
   c.strokeStyle=grad;
   c.shadowColor="#35b6ff";c.shadowBlur=7*(1-q);
   c.lineWidth=Math.max(1.3,(2.1+0.3*e)*z);
   c.setLineDash([14+(segLen-14)*e,10*(1-e)]);
   trace(1);c.stroke();
  }
  c.restore();
 });
 /* nút: nút chưa lộ ẩn hoàn toàn; nút đang được line vẽ tới
    chỉ hiện khi line gần chạm, mờ dần + phóng nhẹ vào */
 const now=performance.now()/1000;
 SKILL_NODES.forEach(n=>{
  if(!treeNodeVisible(n))return;
  const reveal=treeRevealState(n.id,nowMs);
  let revealAlpha=1,revealScale=1;
  if(reveal){
   if(reveal.phase==="wait")return;
   if(reveal.phase==="draw"){
    if(reveal.p<0.82)return;
    const t=(reveal.p-0.82)/0.18;
    revealAlpha=t;revealScale=0.72+0.28*t;
   }else{
    revealAlpha=1;revealScale=1;
   }
  }
  const p=pos(n),lv=skillLv(n.id);
  const unlocked=skillUnlocked(n.id),owned=lv>0,maxed=lv>=n.max;
  const buyable=unlocked&&!maxed&&!isTempLockedUltNode(n)&&
   nodeCanAfford(n);
  const hovered=treeHover===n.id;
  const important=isImportantNode(n);
  /* rê chuột: nút phóng nhẹ mượt trong ~160ms rồi đứng yên */
  let scale=1;
  if(hovered){
   const t=Math.min(1,(performance.now()-treeHoverAt)/160);
   scale=1+0.09*(1-Math.pow(1-t,3));
  }
  /* chỉ nút quan trọng mới thở nhẹ liên tục */
  const pulse=0.5+Math.sin(now*1.1+n.x*0.01+n.y*0.013)*0.28; /* thở êm chậm, không nhấp nháy */
  if(important)scale*=1+Math.sin(now*2.8+n.x*0.01+n.y*0.013)*0.018;
  scale*=revealScale;
  const size=(n.center?TREE_CENTER_SIZE:TREE_NODE_SIZE)*z*scale;
  /* khung nút = ảnh Tiny Swords có sẵn, không vẽ khung tự chế:
     mua được -> đỏ, đã mua/đã mở -> xanh, chưa mua được ->
     xanh nhấn tối; nút quan trọng/Lâu Đài dùng nút tròn */
  const btnName=(n.center||important)
   ?(buyable?"btn-round-red.png":"btn-round-blue.png")
   :buyable?"btn-square-red.png"
   :(owned||maxed)?"btn-square-blue.png"
   :"btn-square-blue-pressed.png";
  const btnImg=treeUiImg(btnName);
  /* đủ tài nguyên nâng thì SÁNG LÊN (0.1.87, Ngài chốt): hào
     quang vàng + viền sáng + mặt nút sáng hơn hẳn; chưa đủ
     để bình thường, không mờ đi */
  if(buyable){
   c.save();c.globalAlpha=revealAlpha;
   const glowR=size*0.78;
   const grad=c.createRadialGradient(p.x,p.y,size*0.2,p.x,p.y,glowR);
   grad.addColorStop(0,"rgba(255,217,77,.55)");
   grad.addColorStop(0.65,"rgba(255,185,33,.28)");
   grad.addColorStop(1,"rgba(255,185,33,0)");
   c.fillStyle=grad;
   c.beginPath();c.arc(p.x,p.y,glowR,0,6.29);c.fill();
   c.strokeStyle="#ffd94d";c.lineWidth=Math.max(2.5,4*z);
   c.shadowColor="rgba(255,185,33,.95)";
   c.shadowBlur=Math.max(10,22*z);
   c.beginPath();c.arc(p.x,p.y,size*0.56,0,6.29);c.stroke();
   c.restore();
  }
  c.save();c.globalAlpha=revealAlpha;
  c.shadowColor=buyable?"rgba(255,185,33,.9)":"rgba(0,0,0,.5)";
  c.shadowBlur=buyable?Math.max(14,26*z):10;c.shadowOffsetY=4;
  if(buyable)c.filter="brightness(1.16) saturate(1.18)";
  if(btnImg.complete&&btnImg.naturalWidth){
   c.imageSmoothingEnabled=false;
   c.drawImage(btnImg,p.x-size/2,p.y-size/2,size,size);
  }
  c.restore();
  {
   c.save();
   if(!unlocked&&!owned)c.globalAlpha=revealAlpha*.45;
   else c.globalAlpha=revealAlpha;
   if(buyable)c.filter="brightness(1.14) saturate(1.12)";
   const isz=size*(n.center?0.66:important?0.62:0.66);
   /* icon vector nhúng sẵn trong mã: luôn hiện, kể cả bản xuất
      một file không có thư mục assets/ */
   /* icon mới riêng của nút (assets/icons/tree/*.svg) vẽ trên
      mặt nút Tiny Swords; chưa tải xong thì icon nhúng cũ đỡ */
   const img=treeIcon(n.icon);
   if(img.complete&&img.naturalWidth){
    c.imageSmoothingEnabled=true;
    c.shadowColor="rgba(0,30,45,.55)";c.shadowBlur=0;
    c.shadowOffsetY=Math.max(1.5,isz*0.035);
    c.drawImage(img,p.x-isz/2,p.y-isz/2,isz,isz);
   }else{
    const emb=treeIconImg(n.icon);
    if(emb&&emb.complete&&emb.naturalWidth){
     c.imageSmoothingEnabled=true;
     c.drawImage(emb,p.x-isz/2,p.y-isz/2,isz,isz);
    }
   }
   c.restore();
  }
  /* Không đánh số STT vào nút (0.1.51). Nhãn cấp A lên B: số
     hiện tại TRẮNG, mũi tên giãn cách hai bên, số cấp sau
     XANH LÁ; khung nhãn hạ thấp hơn, không dính mép dưới nút.
     Nút Nhân Phẩm không hiện cấp; Lâu Đài chưa mở ghi 50 vàng. */
  const labelParts=n.center?[{t:owned?"★":tr("COST_GOLD",{n:50}),
    c:owned?"#ffd94d":(save.coins||0)>=50?"#ffffff":"#ffb37a"}]:
   isTempLockedUltNode(n)?[{t:tr("TREE_LOCKED_BADGE"),c:"#d8c9a3"}]:
   n.kind==="chestLuck"?[{t:"★",c:"#ffd94d"}]:
   lv>=n.max?[{t:String(lv),c:"#ffffff"}]:
   [{t:String(lv),c:"#ffffff"},{t:" → ",c:"#cfe8dc"},
    {t:String(lv+1),c:"#57e389"}];
  c.save();c.globalAlpha=revealAlpha;
  c.font='800 '+Math.max(12,16*z)+'px "Libertinus Sans",sans-serif';
  const labelW=labelParts.reduce(
   (a,q)=>a+c.measureText(q.t).width,0);
  /* nhãn nút thường (0.1.87, Ngài chốt): bỏ hẳn banner/ribbon
     dưới nút, nhãn xám nâu bo góc chữ trắng/xanh lá dễ đọc,
     đặt SÁT icon nút, đè nhẹ lên mép dưới nút */
  const ribH=Math.max(20,Math.min(34,36*z)),ribW=labelW+22;
  const ribY=p.y+size/2-ribH*0.42;
  const ribGrad=c.createLinearGradient(0,ribY,0,ribY+ribH);
  ribGrad.addColorStop(0,"#5d4c3c");ribGrad.addColorStop(1,"#3e3229");
  c.fillStyle=ribGrad;
  c.strokeStyle=buyable?"#ffd94d":"#2b2119";
  c.lineWidth=buyable?2.2:1.6;
  c.shadowColor="rgba(0,0,0,.45)";c.shadowBlur=5;c.shadowOffsetY=2;
  c.beginPath();
  if(c.roundRect)c.roundRect(p.x-ribW/2,ribY,ribW,ribH,ribH/2);
  else c.rect(p.x-ribW/2,ribY,ribW,ribH);
  c.fill();c.stroke();
  c.shadowBlur=0;c.shadowOffsetY=0;
  c.textAlign="left";c.textBaseline="middle";
  c.shadowColor="rgba(0,0,0,.7)";c.shadowOffsetY=1.5;
  let labelX=p.x-labelW/2;
  labelParts.forEach(q=>{
   c.fillStyle=q.c==="#57e389"?"#8dffab":q.c;
   c.fillText(q.t,labelX,ribY+ribH/2+1);
   labelX+=c.measureText(q.t).width;
  });
  c.textAlign="center";c.textBaseline="alphabetic";
  c.restore();
 });
}
function startTreeAnimation(){
 if(treeAnimOn)return;treeAnimOn=true;
 /* vẽ lại tối đa 30 khung/giây: nút quan trọng vẫn thở mượt mà
    không đốt pin/CPU như vẽ 60 khung toàn cây (0.1.19); riêng
    lúc line khai mở đang chạy thì vẽ mọi khung cho mượt */
 let lastDraw=0;
 const tick=now=>{
  if(wsTab!=="tree"||$("upgrades").classList.contains("hidden")){
   treeAnimOn=false;return;
  }
  if(treeRevealActive()||now-lastDraw>=33){
   lastDraw=now;drawSkillTree();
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
 "Nhặt được của rơi đem trả lại",
 "Quay số trúng giải an ủi",
 "Mua game giảm giá 90% chơi hơn 100h",
 "Sếp khen Làm tốt lắm dù méo làm gì",
 "Trúng số 100k",
 "Rơi điện thoại không vỡ màn",
 "Đến 40 tuổi chưa thấy bệnh gì nặng",
 "Làm game AI Slop bán được 1000 bản",
 "Bỏ 1 triệu vàng mua May Mắn tối thượng"];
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
  "004":"STAT_DAMAGE","011":"STAT_DAMAGE","215":"STAT_DAMAGE",
  "313":"STAT_DAMAGE","416":"STAT_DAMAGE",
  "005":"STAT_ATTACK_SPEED","006":"STAT_CRIT",
  "007":"STAT_CRIT_DAMAGE","008":"STAT_RANGE",
  "101":"STAT_DAMAGE","102":"STAT_SHIELD_MAX",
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
  return[row(tr("TREE_KEY"),sk?sk.key:"—",null),
   row(tr("TREE_FULLSCREEN"),
    (typeof ultDuration==="function"?ultDuration():5),null,
    tr("UNIT_SECONDS")),
   row(tr("TREE_COOLDOWN"),
    (typeof ultCooldown==="function"?ultCooldown():60),null,
    tr("UNIT_SECONDS"))];
 }
 if(n.kind==="slot"){
  const count=Math.min(12,2+lv);
  return[row(tr("TREE_TOWER_SLOTS"),fmtN(count),
    fmtN(Math.min(12,count+1))),
   row(tr("TREE_HERO_SLOTS"),fmtN(count*2),
    fmtN(Math.min(12,count+1)*2))];
 }
 if(n.kind==="evoEarly"){
  return[row(tr("TREE_EVO_MILESTONE"),fmtN(10-lv),fmtN(9-lv),
   tr("UNIT_UPGRADES"))];
 }
 if(n.kind==="chestLuck")return[];
 if(n.kind==="respawn"){
  return[row(tr("TREE_RESPAWN"),fmtDecimal(lv>0?cur:20),
   fmtDecimal(next),tr("UNIT_SECONDS"))];
 }
 if(n.kind==="startArcher"){
  return[row(tr("TREE_START"),
   lv===0?tr("TREE_NOT_YET"):trSource("Tháp Cung")+" Lv"+lv,
   lv===0?trSource("Tháp Cung")+" Lv1":"Lv"+(lv+1))];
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
  return[{text:kwHTML(tr("TREE_SHOW_SPEED_BTN"))}];
 }
 if(n.kind==="comfort"){
  return[row(tr("TREE_COMFORT_GOLD"),fmtN(cur),fmtN(next),
    tr("STAT_GOLD").toLowerCase()),
   {text:kwHTML(tr("TREE_COMFORT_DESC"))}];
 }
 if(n.kind==="reroll"){
  return[row(tr("TREE_REROLLS_PER_RUN"),fmtN(Math.min(12,2+lv)),
   fmtN(Math.min(12,3+lv))),
   {text:kwHTML(tr("TREE_REROLL_DESC"))}];
 }
 if(n.center){
  return[{text:kwHTML(tr("TREE_UNLOCK_TREE"))}];
 }
 if(n.code==="002"){
  return[{text:kwHTML(tr("TREE_MAGNET_GOLD"))},
   {text:kwHTML(tr("TREE_MAGNET_EXP"))},
   row(tr("TREE_MAGNET_FARTHEST"),treeFmtVal(n,cur),
    treeFmtVal(n,next)),
   {text:kwHTML(tr("TREE_MAGNET_NEAR"))},
   row(tr("TREE_RARE_CARD"),tr("TREE_RARE_CARD_MAX",{n:fmtN(5-lv)}),
    null,tr("UNIT_PER_RUN"))];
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
 if(n.code==="105")return[armorRow(),
  {text:kwHTML(tr("TREE_ARMOR_LAYER"))},
  {text:kwHTML(tr("TREE_MAGIC_BREAKS_ARMOR"))},
  {text:kwHTML(tr("TREE_PHYS_BREAKS_HP"))}];
 if(n.branch==="minions"&&n.minionKind){
  const lines=[];
  if(n.minionKind==="dmg")
   lines.push(pctRow(tr("STAT_DAMAGE"),cur,next));
  lines.push(pctRow(tr("STAT_HP"),cur,next),armorRow());
  return lines;
 }
 if(n.mouseTier){
  const total=mouseDamageTotal();
  const totalNext=maxed?total:mouseDamageTotal(n.code,lv+1);
  const lines=[row(tr("STAT_DAMAGE"),fmtN(total),fmtN(totalNext),
   tr("UNIT_PER_HIT"))];
  if(!maxed&&totalNext<=total)
   lines.push({text:kwHTML(tr("TREE_MOUSE_NOT_STRONGER"))});
  const g=mouseTierGate(n);
  if(g)lines.push({text:kwHTML(tr("TREE_TIER_UNLOCK",
    {tier:n.mouseTier,count:g.count,lv:g.lv}))},
   {text:kwHTML(tr("TREE_TIER_HAVE",
    {have:Math.min(g.have,g.count),count:g.count}))});
  if(n.mouseTier<5){
   const ng=mouseTierGateForTier(n.mouseTier+1);
   if(ng)lines.push({text:kwHTML(tr("TREE_TIER_NEXT",
     {tier:n.mouseTier+1,count:ng.count,lv:ng.lv}))},
    {text:kwHTML(tr("TREE_TIER_HAVE",
     {have:Math.min(ng.have,ng.count),count:ng.count}))});
  }
  return lines;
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
  regenPct:tr("UNIT_PER_SEC")}[n.fmt]||"";
 const lines=[row(treeStatLabel(n),
  treeFmtVal(n,cur),treeFmtVal(n,next),suffix)];
 if(n.code==="106")
  lines.push({text:kwHTML(tr("TREE_BY_MAX_HP"))});
 if(n.code==="101"){
  const arrows=1+bowArrowsExtra(lv);
  const arrowsNext=1+bowArrowsExtra(Math.min(n.max,lv+1));
  lines.push(row(tr("STAT_ARROW_COUNT"),fmtN(arrows),
   fmtN(arrowsNext)));
  /* mỗi mốc mũi tên một dòng riêng, thẳng cột với bảng chỉ số
     (0.1.59, Ngài chốt: viết nhiều dòng, không dồn một hàng);
     ẩn thông tin mốc tương lai: đạt tới mốc nào mới hiện dòng
     mốc đó, cấp 0-3 không hiện dòng mốc nào */
  [[4,"2"],[6,"4"],[8,"7"],[10,"11"]].forEach(m=>{
   if(lv>=m[0])lines.push({row:["Lv"+m[0],"",m[1],"",true]});
  });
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
 const levelRow={row:[tr("TREE_LEVEL"),String(lv),
  maxed?null:String(lv+1),""]};
 if(n.kind==="chestLuck"){
  const gate=nhanPhamGateLv();
  return '<div class="tdname">'+
   kwHTML(maxed?LUCK_TITLES[10]:LUCK_TITLES[lv+1])+"</div>"+
   treeLinesHTML([levelRow])+
   (!maxed&&!unlocked
    ?'<div class="tdline">'+
     kwHTML(tr("TREE_FATE_NEED",{n:""})).replace("Lv ",
      "Lv"+numNextHTML(lv+1))+"</div>"+
     '<div class="tdline">'+
     kwHTML(tr("TREE_FATE_GOLD",{n:""})).replace("Lv ",
      "Lv"+numNextHTML(lv+1))+"</div>"+
     '<div class="tdline">'+
     kwHTML(tr("TREE_FATE_EXP",{n:""})).replace("Lv ",
      "Lv"+numNextHTML(lv+1))+"</div>"+
     '<div class="tdline">'+
     kwHTML(tr("TREE_FATE_MOUSE",{n:""})).replace("Lv ",
      "Lv"+numNextHTML(lv+1))+"</div>"+
     '<div class="tdline">'+
     kwHTML(tr("TREE_FATE_MAGNET",{n:""})).replace("Lv ",
      "Lv"+numNextHTML(lv+1))+"</div>"+
     '<div class="tdline">'+
     kwHTML(tr("TREE_FATE_LOWEST",{n:""})).replace("Lv ",
      "Lv"+numCurHTML(gate))+"</div>":"")+
   treeCostHTML(n,maxed?"":buyable?tr("TREE_TAP_TO_UPGRADE"):
    unlocked?tr("TREE_NOT_ENOUGH"):tr("TREE_NOT_ELIGIBLE"),maxed);
 }
 const action=isTempLockedUltNode(n)
  ?tr("TREE_TEMP_LOCKED")
  :buyable?tr("TREE_TAP_TO_UPGRADE")
  :unlocked?tr("TREE_NOT_ENOUGH"):n.mouseTier>1
   ?tr("TREE_TIER_GATE",{n:n.mouseTier})
   :tr("TREE_PREV_NODE");
 return '<div class="tdname">'+kwHTML(n.name)+"</div>"+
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
function bindSkillTree(){
 const cv=$("treeCanvas");if(!cv||cv.dataset.bound)return;cv.dataset.bound="1";
 const pointers=new Map();
 let pinch=null;
 const zoomAt=(clientX,clientY,newZ)=>{
  const r=cv.getBoundingClientRect();
  const mx=clientX-r.left-r.width/2,my=clientY-r.top-r.height/2;
  const oldZ=treeView.zoom;
  treeCamAnim=null; /* người chơi tự phóng: camera nhường */
  newZ=clamp(newZ,0.2,2.3);
  treeView.x=mx-(mx-treeView.x)*(newZ/oldZ);
  treeView.y=my-(my-treeView.y)*(newZ/oldZ);
  treeView.zoom=newZ;
  drawSkillTree();
 };
 cv.addEventListener("pointerdown",e=>{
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
   if(treeDrag.moved){treeView.x+=dx;treeView.y+=dy;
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
  if(endPointer(e))return;
  /* ngón thứ hai của cú pinch nhấc lên sau: không tính là chạm,
     tránh mua nhầm nút khi vừa phóng to/thu nhỏ cây */
  if(Date.now()<pinchGuardUntil){treeDrag=null;return}
  const wasDrag=treeDrag&&treeDrag.moved;treeDrag=null;
  if(wasDrag)return;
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
