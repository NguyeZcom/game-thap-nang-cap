/* ============================================================
   07-data.js: Bảng dữ liệu: skill 1-5, 10 tháp phụ, 10 tướng, quái, boss, thẻ sức mạnh
   Game Tháp Nâng Cấp · module classic script, nạp theo thứ tự số
   ============================================================ */
"use strict";
/* ---------------- BẢNG DỮ LIỆU GAMEPLAY ----------------
   Thêm tháp phụ/tướng/skill/quái/thẻ mới = thêm 1 mục vào bảng tương
   ứng. behavior dùng lại các hành vi có sẵn; hành vi mới thì thêm
   1 nhánh trong hàm update tương ứng. */
/* 5 ô kỹ năng toàn màn hình gọi là THẦN THÔNG (0.1.38).
   Tạm thời khóa ô 2-5, chỉ mở duy nhất ô 1 Thiên Kiếp. */
const SKILLS=[
 {id:"lightning",key:"1",name:"Thiên Kiếp",cd:60,dur:5,tick:0.5,icon:"lightning/lightning-strike",kind:"global",dmgType:"magic",
  desc:"Thần Thông ⚡ toàn màn hình: sét giáng mọi quái, choáng ngắn"},
 {id:"arrows",key:"2",name:"Mưa Tên",cd:60,dur:5,tick:0.5,icon:"projectiles/arrow-flight",kind:"global",dmgType:"physical",
  desc:"Toàn màn hình: mưa tên trút xuống mọi quái"},
 {id:"blizzard",key:"3",name:"Bão Tuyết",cd:60,dur:5,tick:1,icon:"ice/blizzard",kind:"global",dmgType:"magic",
  desc:"Toàn màn hình: sát thương, làm chậm và đóng băng"},
 {id:"meteor",key:"4",name:"Thiên Thạch",cd:60,dur:5,tick:0.7,icon:"fire/meteor-strike",kind:"global",dmgType:"magic",
  desc:"Toàn màn hình: thiên thạch rơi khắp bản đồ, thiêu đốt"},
 {id:"thunder",key:"5",name:"Thiên Lôi",cd:60,dur:5,tick:0.5,icon:"lightning/thunderclap",kind:"global",dmgType:"magic",
  desc:"Toàn màn hình: thiên lôi đánh mọi quái, choáng"},
];
/* Phân cấp tháp: Cung/Pháo = Thường · Băng/Sét/Độc/Lửa = Hiếm ·
   Địa Chấn/Hố Đen/Ánh Sáng/Hồi Phục = Sử thi. Tháp Sét là Hiếm,
   tuyệt đối không phải Thường (sửa 0.1.28). */
const TOWERS=[
 {id:"archer",name:"Tháp Cung",desc:"Bắn nhanh, mũi tên nảy sang nhiều mục tiêu kế cận ngay từ Lv1",tier:"common",range:270,rate:0.45,dmg:22,el:"nature",dmgType:"physical",behavior:"single",proj:"projectiles/arrow-flight",hit:"projectiles/holy-lance-impact",icon:"projectiles/arrow-flight",hidden5:"Lv5 ẩn: bắn 3 mũi tên (mũi phụ 38% ST), 68% nảy sang 2 mục tiêu kế cận",hidden10:"Lv10: bắn 5 mũi tên (mũi phụ 48% ST), 85% nảy tối đa 3 mục tiêu liên tiếp",evo:{name:"Cung Thần Tháp",color:"#57e389",desc:"Bắn 5 mũi tên kèm 85% nảy tối đa 3 mục tiêu liên tiếp"}},
 {id:"cannon",name:"Tháp Pháo",desc:"Nổ lan, trị quái đông",tier:"common",range:255,rate:1.6,dmg:31,el:"fire",dmgType:"physical",behavior:"splash",splash:86,proj:"smoke/gunpowder-smoke",hit:"explosions/small-explosion",icon:"explosions/small-explosion",hidden5:"Lv5 ẩn: loạt pháo nổ lan diện rộng, 15% choáng 3 giây",hidden10:"Lv10: loạt pháo diện rộng lớn, 30% choáng 5 giây, vùng nổ lan 130",evo:{name:"Pháo Đài Hủy Diệt",color:"#ff7a3c",desc:"Loạt pháo diện rộng lớn, 30% choáng 5 giây"}},
 {id:"frost",name:"Tháp Băng",desc:"Làm chậm quanh tháp",tier:"rare",range:232,rate:0.8,dmg:10,el:"ice",dmgType:"magic",behavior:"slowAura",icon:"ice/frost-nova",hidden5:"Lv5 ẩn: Hào Quang Băng sóng tròn khắp bản đồ, chậm đánh/di chuyển 15% trong 3 giây, hồi 18 giây",hidden10:"Lv10: hào quang hồi 14 giây, chậm 30%, sóng chạm mép quay về 1 lần",evo:{name:"Băng Cung Vĩnh Cửu",color:"#6fd3ff",desc:"Hào Quang Băng hồi 14 giây, chậm 30%, sóng quay về"}},
 {id:"tesla",name:"Tháp Sét",desc:"Sét nhảy chuỗi nhiều quái",tier:"rare",range:262,rate:1.1,dmg:64,el:"lightning",dmgType:"mixed",behavior:"chain",chain:4,icon:"lightning/chain-lightning",hidden5:"Lv5 ẩn: sét trời đánh quái máu to nhất, vùng tĩnh điện 5 giây, nhiễm điện nhận thêm 20% sát thương",hidden10:"Lv10: 3 tia sét trời, vùng tĩnh điện 10 giây, nhiễm điện nhận thêm 40% sát thương",evo:{name:"Lôi Thần Tháp",color:"#c77dff",desc:"3 tia sét trời, vùng tĩnh điện 10 giây, nhiễm điện +40% sát thương nhận"}},
 {id:"venom",name:"Tháp Độc",desc:"Độc rút máu, trị quái trâu",tier:"rare",range:252,rate:0.9,dmg:68,el:"nature",dmgType:"magic",behavior:"poison",proj:"projectiles/acid-glob-flight",hit:"explosions/toxic-explosion",icon:"explosions/toxic-explosion",hidden5:"Lv5 ẩn: độc lan sang quái kề bên, rút 1,5% máu tối đa/giây trong 5 giây",hidden10:"Lv10: độc lan diện rộng xuyên giáp, rút 2,5% máu tối đa/giây trong 8 giây",evo:{name:"Độc Cung Vạn Cổ",color:"#57e389",desc:"Độc lan diện rộng xuyên giáp, rút 2,5% máu tối đa/giây trong 8 giây"}},
 {id:"flame",name:"Tháp Lửa",desc:"Vùng cháy rút máu quái đi qua",tier:"rare",range:256,rate:1.4,dmg:18,el:"fire",dmgType:"magic",behavior:"fireZone",proj:"projectiles/fireball-flight",hit:"explosions/fire-nova",icon:"explosions/fire-nova",hidden5:"Lv5 ẩn: vòng lửa biên tròn quanh tháp, thiêu đốt mạnh dần theo cấp",hidden10:"Lv10: thêm vòng lửa cho tháp đồng minh đối xứng, 2 vòng tự co giãn chậm lệch nhịp quét rộng",evo:{name:"Hỏa Diệm Tháp",color:"#ff7a3c",desc:"2 vòng lửa co giãn chậm lệch nhịp (ưu tiên tháp đối xứng), thiêu đốt cực mạnh"}},
 {id:"quake",name:"Tháp Địa Chấn",desc:"Chấn động diện rộng quanh tháp",tier:"epic",range:245,rate:1.75,dmg:62,el:"nature",dmgType:"physical",behavior:"quake",icon:"impacts/ground-slam",hidden5:"Lv5 ẩn: mỗi 15 giây đẩy văng quái quanh tháp một lần, 15% choáng 3 giây",hidden10:"Lv10: mỗi 15 giây đẩy văng quái quanh tháp xa hơn một lần, 30% choáng 5 giây",evo:{name:"Địa Chấn Thiên Tháp",color:"#ffb52e",desc:"Mỗi 15 giây đẩy văng quái quanh tháp xa hơn một lần, 30% choáng 5 giây"}},
 {id:"void",name:"Tháp Hố Đen",desc:"Bắn hố đen ra ngoài, kéo quái ra xa",tier:"epic",range:330,rate:2.4,dmg:78,el:"shadow",dmgType:"physical",behavior:"void",icon:"arcane/gravity-well",hidden5:"Lv5 ẩn: ném bóng trọng lực tạo 1 hố đen siêu to, sau 5 giây vỡ thành hố nhỏ",hidden10:"Lv10: 2 hố đen siêu to, 50% nổ 2 lần, hố tồn tại lâu hơn mỗi cấp",evo:{name:"Hố Đen Vũ Tháp",color:"#b45cff",desc:"2 hố đen siêu to, 50% nổ 2 lần"}},
 {id:"light",name:"Tháp Ánh Sáng",desc:"Tia laze tăng dần, nảy chuỗi sang nhiều quái và giảm dần theo lượt nảy",tier:"epic",range:335,rate:0.25,dmg:26,el:"holy",dmgType:"magic",behavior:"beam",icon:"scifi/laser-beam",hidden5:"Lv5 ẩn: tia laze nảy chuỗi 10 mục tiêu (giảm dần mỗi lượt nảy) + laze quét toàn bản đồ hồi 22 giây",hidden10:"Lv10: tia laze nảy chuỗi tới 20 mục tiêu liên hoàn + laze quét hồi 18 giây (50% chữ thập xoay 2 vòng)",evo:{name:"Thánh Quang Tháp",color:"#ffe27a",desc:"Tia laze nảy chuỗi 20 mục tiêu giảm dần + laze quét toàn bản đồ"}},
 {id:"heal",name:"Tháp Hồi Phục",desc:"x2 Máu/Giáp, bơm Khiên toàn bản đồ, 5s bất tử cho tháp mới/khôi phục & Thần Thánh Hóa Tháp (x2 chỉ số)",tier:"epic",range:999,rate:1.0,dmg:0,el:"holy",dmgType:"magic",behavior:"heal",icon:"holy/healing-circle",hidden5:"Lv5 ẩn: mỗi 15s hồi đầy tháp yếu nhất + Thần Thánh Hóa 1 tháp hoá vàng x2 mọi chỉ số (5→15s, hồi 20→10s)",hidden10:"Lv10: hồi phục tháp vỡ mỗi 20s + Thần Thánh Hóa hoá vàng 15s (hồi 10s) + mọi tháp mới/hồi sinh bất tử 5s",evo:{name:"Thần Y Tháp",color:"#7dffb0",desc:"x2 Máu/Giáp, Khiên toàn sân, Thần Thánh Hóa x2 chỉ số 15s (CD 10s) & 5s bất tử tháp mới"}},
 /* 4 Tháp mới (STT 14-17) */
 {id:"wind",name:"Tháp Gió",desc:"Tạo lốc xoáy quanh tháp kèm phóng lưỡi gió xuyên tầm xa, gây sát thương & đẩy nhẹ quái",tier:"common",range:265,rate:0.38,dmg:13,el:"wind",dmgType:"magic",behavior:"wind",proj:"wind/wind-blade",hit:"wind/air-burst",icon:"wind/tornado",hidden5:"Lv5 ẩn: thêm 1 cơn lốc (tổng 2 lốc quay đối xứng) + lưỡi gió xuyên tầm xa",hidden10:"Lv10: tổng 4 lốc xoáy quay đều quanh tháp + phóng 2 lưỡi gió xuyên 2 mục tiêu",evo:{name:"Cuồng Phong Tháp",color:"#7dd3fc",desc:"4 cơn lốc xoáy + 2 lưỡi gió xuyên tầm xa, đẩy nhẹ & rút máu ổn định"}},
 {id:"spear",name:"Tháp Thương",desc:"Phóng thương xuyên hàng, càng xuyên nhiều quái càng mạnh",tier:"rare",range:295,rate:1.25,dmg:16,el:"nature",dmgType:"physical",behavior:"spear",proj:"projectiles/holy-lance-flight",hit:"melee/lance-charge-cone",icon:"melee/spear-thrust",hidden5:"Lv5 ẩn: bắn 4 mũi thương thông minh (1 mũi Top 5 HP cao nhất, 1 mũi Công trình/Rương, 1 mũi xuyên đông nhất, 1 mũi quét phụ)",hidden10:"Lv10: bắn 6 mũi thương bay Zíc-Zắc góc rộng 4 khúc xuyên cụm quái; bay qua Bẫy Chông tăng +50% sát thương",evo:{name:"Thần Thương Tháp",color:"#fbbf24",desc:"6 mũi thương Zíc-Zắc góc rộng 4 khúc, tự khóa Top HP, Công trình & cụm đông nhất"}},
 {id:"barracks",name:"Tháp Doanh Trại",desc:"Gọi xen kẽ lính khiên, lính cung, lính kiếm; lính còn sống được cộng dồn nhiều đạo quân",tier:"rare",range:245,rate:14.0,dmg:24,el:"holy",dmgType:"physical",behavior:"barracks",icon:"holy/paladin-aura",hidden5:"Lv5 ẩn: mỗi cấp thêm +2 lính và cho phép cộng dồn tối đa 2 đạo quân sống song song",hidden10:"Lv10: cho phép cộng dồn tối đa 3 đạo quân sống song song cùng lúc trong tầm tháp",evo:{name:"Hoàng Gia Doanh Trại",color:"#f59e0b",desc:"Cộng dồn tới 3 đạo quân tinh nhuệ chiến đấu cùng lúc (tối đa 48 lính)"}},
 {id:"tech",name:"Tháp Kỹ Thuật",desc:"3 vũ khí cùng lúc: Súng liên thanh đa mục tiêu, Bom hạng nặng nổ siêu rộng & rải Bãi Mìn quanh tháp",tier:"epic",range:265,rate:0.35,dmg:78,el:"lightning",dmgType:"mixed",behavior:"tech",proj:"projectiles/arrow-flight",hit:"explosions/cluster-bomb",icon:"explosions/cluster-bomb",hidden5:"Lv5 ẩn: Súng bắn 3 mục tiêu cùng lúc, rải 3 quả Mìn mỗi đợt",hidden10:"Lv10: Súng bắn 4 mục tiêu, Bom nổ rộng 165 để lại vệt cháy 2s, rải 4 Mìn mỗi 6s",evo:{name:"Pháo Đài Kỹ Thuật",color:"#38bdf8",desc:"Súng 4 mục tiêu + Bom nổ siêu rộng để lại cháy + Bãi Mìn dày đặc"}},
];
/* hp dưới đây là máu gốc trước buff x2 (0.1.43); máu tối đa
   thật qua minionMaxHp() và không bao giờ thấp hơn sàn 75%
   máu tháp phụ dày nhất cùng cấp (0.1.103) */
const MINIONS=[
 {id:"swordsman",name:"Kiếm Sĩ",desc:"Chém cận chiến trước mặt, công thủ cân bằng",tier:"common",hp:220,armor:135,dmg:11,rate:0.68,speed:116,range:64,behavior:"melee",el:"arcane",dmgType:"physical",fx:"melee/greatsword-sweep",icon:"melee/greatsword-sweep",skill:{name:"Chém Vòng Xoáy",cd:9,desc:"Lv5 chém vòng tròn quanh người; Lv10 chém 2 lớp, lớp ngoài to hơn và đẩy lùi quái"},evo:{name:"Kiếm Thánh",desc:"Chém vòng tròn 2 lớp, đẩy lùi quái trúng đòn"}},
 {id:"shieldbearer",name:"Khiên Binh",desc:"Cận chiến AOE quét khiên, máu giáp dày, đứng trước che chắn cực tốt cho đồng đội",tier:"common",hp:520,armor:260,dmg:14,rate:0.92,speed:78,range:54,behavior:"tank",el:"holy",dmgType:"physical",fx:"scifi/plasma-impact",icon:"scifi/plasma-impact",skill:{name:"Khiêu Khích + Khiên",cd:12,desc:"Lv5 dựng khiên chặn quái và phản sát thương; Lv10 khiên lớn che Tướng phía sau (185px), phản mạnh hơn và làm choáng quái đánh khiên"},retreatAt:0.22,evo:{name:"Thần Thuẫn",desc:"Khiên lớn che Tướng phía sau, cận chiến AOE đẩy nhẹ, phản sát thương và làm choáng"}},
 {id:"archer",name:"Cung Thủ",desc:"Bắn cực nhanh, mũi tên xuyên 1 mục tiêu sẵn từ Lv1, di chuyển linh hoạt nhưng máu giáp mỏng",tier:"common",hp:95,armor:45,dmg:10,rate:0.66,speed:134,range:255,behavior:"ranged",el:"nature",dmgType:"physical",proj:"projectiles/arrow-flight",hit:"projectiles/holy-lance-impact",icon:"projectiles/arrow-flight",skill:{name:"Loạt Tên",cd:0,desc:"Lv5 bắn 3 mũi tên xuyên cùng lúc; Lv10 bắn 5 mũi xuyên cùng lúc"},evo:{name:"Xạ Thần",desc:"Bắn 5 mũi tên xuyên cùng lúc"}},
 {id:"pyromancer",name:"Pháp Sư Lửa",desc:"Nổ phép diện rộng sát thương cao, máu giáp mỏng",tier:"rare",hp:112,armor:55,dmg:26,rate:1.55,speed:92,range:230,behavior:"aoe",splash:72,el:"fire",dmgType:"magic",proj:"projectiles/fireball-flight",hit:"explosions/fire-nova",icon:"projectiles/fireball-flight",skill:{name:"Bùng Nổ Phép",cd:12,desc:"Lv5 cầu lửa nổ lan để lại vùng cháy; Lv10 mưa lửa nhiều cầu quanh mục tiêu, vùng cháy to và lâu hơn"},evo:{name:"Hỏa Thần",desc:"Mưa lửa quanh mục tiêu, vùng cháy to và lâu hơn"}},
 {id:"cryomancer",name:"Pháp Sư Băng",desc:"Đạn băng làm chậm một vùng, giáp băng bền bỉ hơn Pháp Sư Lửa",tier:"rare",hp:132,armor:85,dmg:24,rate:1.08,speed:96,range:225,behavior:"slowShot",splash:66,el:"ice",dmgType:"magic",proj:"projectiles/water-bolt-flight",hit:"projectiles/ice-shard-impact",icon:"projectiles/water-bolt-flight",skill:{name:"Bão Băng",cd:12,desc:"Lv5 băng diện rộng làm chậm tốc chạy và tốc đánh; Lv10 đóng băng cứng, tan băng nhận thêm sát thương"},evo:{name:"Băng Thần",desc:"Đóng băng cứng diện rộng, tan băng nhận thêm sát thương"}},
 {id:"assassin",name:"Sát Thủ",desc:"Ám sát quái máu cao nhất, tốc chạy nhanh nhất đội, giáp mỏng",tier:"rare",hp:165,armor:65,dmg:90,rate:1.85,speed:176,range:50,behavior:"assassin",el:"shadow",dmgType:"physical",fx:"melee/x-slash",icon:"melee/x-slash",skill:{name:"Phân Bóng Ám Sát",cd:0,desc:"Lv5 phân bóng giả trước mặt địch đỡ 2 đòn, bóng gây 50% sát thương, ảnh thật phía sau chí mạng 250% đòn đầu; Lv10 né đòn 25%, phân 4 ảnh 4 góc chém chữ thập, chí mạng 350% ở 2 đòn đầu, bóng gây 65% sát thương"},evo:{name:"Ảnh Thần",desc:"Né đòn 25%, phân 4 ảnh chém chữ thập, chí mạng 350% ở 2 đòn đầu"}},
 {id:"knight",name:"Kỵ Sĩ",desc:"Lao thẳng tốc độ cao, húc văng quái, sức bền bán-tank tốt",tier:"rare",hp:380,armor:195,dmg:58,rate:2.25,speed:144,range:200,behavior:"charger",el:"wind",dmgType:"physical",fx:"melee/heavy-cleave",icon:"melee/heavy-cleave",skill:{name:"Xung Phong",cd:12,desc:"Lv5 lao xuyên hàng quái, hất quái sang hai bên; Lv10 lao kèm cờ trận tăng tốc đánh cho Tướng đồng minh gần đường lao"},evo:{name:"Thánh Kỵ Sĩ",desc:"Lao kèm cờ trận, Tướng gần đường lao đánh nhanh hơn"}},
 {id:"priest",name:"Mục Sư",desc:"Hồi máu, Hồi sinh Tướng tức thì (15s→5s) & Thần Thánh Hóa 1 Tướng hoá vàng x2 mọi chỉ số",tier:"epic",hp:340,armor:185,dmg:0,rate:1.18,speed:108,range:270,behavior:"healer",el:"holy",dmgType:"magic",icon:"holy/healing-circle",skill:{name:"Thần Thánh Hóa & Hồi Sinh",cd:11,desc:"Hồi sinh ngay Tướng ngã mỗi 15→5s; Thần Thánh Hóa 1 Tướng hoá vàng x2 mọi chỉ số trong 5→15s (CD 20→10s)"},evo:{name:"Đại Giáo Chủ",desc:"Hồi sinh Tướng tức thì mỗi 5s + Thần Thánh Hóa x2 mọi chỉ số 15s (CD 10s)"}},
 {id:"golem",name:"Golem",desc:"Siêu Tank Sử Thi (x1,5 Máu & Giáp so với Tank thường), dậm đất choáng diện rộng",tier:"epic",hp:780,armor:390,dmg:58,rate:2.35,speed:58,range:78,behavior:"golem",el:"nature",dmgType:"physical",fx:"melee/hammer-smash",icon:"melee/hammer-smash",skill:{name:"Đập Đất",cd:13,desc:"Lv5 nện đất choáng diện rộng; Lv10 nện nứt sân, quái trong vùng bị chậm và nhận thêm sát thương"},retreatAt:0.20,evo:{name:"Golem Titan",desc:"Siêu Tank bất tử tiền tuyến: nện nứt sân, làm chậm & tăng sát thương quái nhận"}},
 {id:"dragon",name:"Rồng Con",desc:"Thiên thạch rơi ngay chân mục tiêu, bay nhanh & vảy rồng bền bỉ",tier:"epic",hp:430,armor:215,dmg:145,rate:1.58,speed:148,range:160,behavior:"dragon",splash:48,el:"fire",dmgType:"magic",fx:"fire/meteor-strike",icon:"fire/meteor-strike",skill:{name:"Thiên Thạch Giáng Thế",cd:11,desc:"Lv5 gọi 3 thiên thạch rơi ngay chân mục tiêu; Lv10 gọi 5 thiên thạch sát thương cao hơn"},rare:true,evo:{name:"Cổ Long",desc:"Gọi 5 thiên thạch rơi ngay chân mục tiêu, nổ nhỏ sát thương cao"}},
 /* 5 Tướng mới (STT 14-15: Thợ Săn, Nhà Giả Kim, Thi Sĩ, Kỹ Sư, Tử Linh Sư) */
 {id:"hunter",name:"Thợ Săn",desc:"Bắn tầm xa cơ động và triệu hồi Sói săn đuổi quái",tier:"common",hp:125,armor:70,dmg:16,rate:0.78,speed:126,range:235,behavior:"hunter",el:"nature",dmgType:"physical",proj:"projectiles/arrow-flight",hit:"impacts/hit-spark",icon:"melee/dual-claw-rend",skill:{name:"Bầy Sói Săn Mồi",cd:11,desc:"Lv5 gọi 2 Sói chiến đấu cắn xé quái; Lv10 gọi 3 Sói Đầu Đàn tốc độ cao vồ AOE"},evo:{name:"Săn Thần",desc:"Gọi 3 Sói Đầu Đàn vồ diện rộng kèm loạt tên xuyên"}},
 {id:"alchemist",name:"Nhà Giả Kim",desc:"Ném bình lửa, băng, độc, axit phá giáp diện rộng",tier:"rare",hp:148,armor:95,dmg:18,rate:1.32,speed:102,range:215,behavior:"alchemist",splash:74,el:"nature",dmgType:"magic",proj:"projectiles/acid-glob-flight",hit:"explosions/toxic-explosion",icon:"nature/acid-splash",skill:{name:"Mưa Bình Nguyên Tố",cd:11,desc:"Lv5 ném cùng lúc 2 bình lửa/băng/độc/axit phá giáp; Lv10 ném 3 bình để lại vũng phản ứng nổ"},evo:{name:"Đại Giả Kim",desc:"Ném 3 bình nguyên tố phá giáp mạnh & để lại vũng phản ứng"}},
 {id:"bard",name:"Thi Sĩ",desc:"Gảy đàn buff tốc đánh, sát thương cho Tướng quanh mình",tier:"rare",hp:192,armor:115,dmg:38,rate:1.04,speed:112,range:245,behavior:"bard",el:"wind",dmgType:"magic",proj:"projectiles/arcane-bolt-flight",hit:"holy/sacred-bell-ring",icon:"holy/sacred-bell-ring",skill:{name:"Khúc Khải Hoàn",cd:10,desc:"Lv5 buff Tướng quanh mình +25% tốc đánh & +15% ST; Lv10 buff +35% tốc đánh, +25% ST & tạo giáp ảo"},evo:{name:"Nhạc Thánh",desc:"Khúc Khải Hoàn buff mạnh toàn bộ Tướng xung quanh kèm giáp ảo"}},
 {id:"engineer",name:"Kỹ Sư",desc:"Sửa chữa Tháp bị hư hại và đặt Ụ Súng tự động bắn quái",tier:"epic",hp:265,armor:165,dmg:136,rate:1.22,speed:104,range:220,behavior:"engineer",el:"lightning",dmgType:"physical",proj:"projectiles/arrow-flight",hit:"crafting/forge-sparks",icon:"crafting/forge-sparks",skill:{name:"Đặt Ụ Súng Tự Động",cd:12,desc:"Lv5 đặt tối đa 2 Ụ Súng tự bắn quái & sửa Tháp; Lv10 đặt 3 Ụ Súng bắn đạn xuyên siêu tốc"},evo:{name:"Đại Công Trình Sư",desc:"Triển khai 3 Ụ Súng tự động bắn đạn xuyên & sửa Tháp liên tục"}},
 {id:"necromancer",name:"Tử Linh Sư",desc:"Gọi Binh Đoàn Lính Xương vượt trội từ xác quái chết; bản thân mỏng máu, dựa vào đàn xương che chắn",tier:"epic",hp:178,armor:80,dmg:120,rate:1.18,speed:94,range:250,behavior:"necromancer",el:"shadow",dmgType:"magic",proj:"projectiles/shadow-bolt-flight",hit:"shadow/shadow-burst",icon:"shadow/necro-summon-circle",skill:{name:"Triệu Hồi Binh Đoàn Xương",cd:11,desc:"Lv5 gọi tối đa 10 Lính Xương từ xác quái chết; Lv10 gọi tối đa 14 Lính Xương kèm Kỵ Sĩ Xương nổ bóng tối"},rare:true,evo:{name:"Chúa Tể Tử Linh",desc:"Binh đoàn 14 Lính Xương + Kỵ Sĩ Xương bùng nổ bóng tối vượt trội"}},
];
/* 18 CHỦNG QUÁI MÀN 1 (0.1.55, Ngài chốt): toàn bộ phe quái
   dùng Pixel Grove 16-bit đồng dạng (assets/chars/pg/, atlas
   animation 12 fps xuất sẵn; quái thường không viền, chỉ
   tinh anh thật viền xanh lá và khổng lồ viền vàng -
   0.1.75), phe
   tháp/Tướng giữ hệ hình riêng. 8 quái gốc 3001-3008 giữ ID
   cũ (bomber = Quái Nổ lavaimp, ogre = Quỷ Trâu minotaur),
   thêm 10 quái mới 3009-3018. Mở dần wave 1-5, từ wave 5
   (khoảng giây 67 màn 1) đủ cả 18 chủng trong vòng spawn.
   size = chiều cao thân vẽ trong trận (px); scale giữ cho
   công thức vàng theo kích thước + vòng chuột. goldChance
   là tỉ lệ rơi vàng gốc từng chủng, nhân hệ số bầy đàn ở
   killMonster; màn 1 tối thiểu 25% mọi quái thường (0.1.87). */
const MONSTERS=[
 {id:"slime",name:"Slime",code:3001,hp:16,speed:42,dmg:4,xp:1,gold:1,scale:3.2,size:46,fromWave:1,weight:10,goldChance:0.18},
 {id:"goblin",name:"Yêu Tinh",code:3002,hp:26,speed:56,dmg:6,xp:1.4,gold:2,scale:3.4,size:54,fromWave:1,weight:8,goldChance:0.22},
 {id:"wolf",name:"Sói Nhanh",code:3003,hp:20,speed:96,dmg:5,xp:1.6,gold:2,scale:3.2,size:50,fromWave:2,weight:6,goldChance:0.24},
 {id:"bat",name:"Dơi",code:3004,hp:18,speed:78,dmg:5,xp:1.8,gold:2,scale:3.0,size:46,fromWave:2,weight:5,goldChance:0.24},
 {id:"skeleton",name:"Xương Giáp",code:3005,hp:52,speed:46,dmg:8,xp:2.4,gold:3,scale:3.4,size:58,armorPercent:45,fromWave:3,weight:5,goldChance:0.34},
 {id:"bomber",name:"Quái Nổ",code:3006,hp:30,speed:64,dmg:26,xp:2.2,gold:3,scale:3.2,size:56,behavior:"explode",fromWave:4,weight:4,goldChance:0.30},
 {id:"shaman",name:"Pháp Sư Quái",code:3007,hp:44,speed:48,dmg:7,xp:3,gold:4,scale:3.4,size:62,behavior:"ranged",fromWave:4,weight:4,goldChance:0.36},
 {id:"ogre",name:"Quỷ Trâu",code:3008,hp:190,speed:34,dmg:15,xp:5,gold:7,scale:4.2,size:68,fromWave:5,weight:3,goldChance:0.60},
 {id:"orc",name:"Orc Cận Chiến",code:3009,hp:58,speed:44,dmg:10,xp:2.8,gold:4,scale:3.6,size:62,fromWave:2,weight:5,goldChance:0.34},
 {id:"zombie",name:"Xác Sống",code:3010,hp:46,speed:38,dmg:8,xp:2.2,gold:3,scale:3.4,size:58,fromWave:2,weight:6,goldChance:0.26},
 {id:"scorpion",name:"Bọ Cạp Cát",code:3011,hp:34,speed:62,dmg:9,xp:2.6,gold:4,scale:3.3,size:50,armorPercent:10,fromWave:3,weight:4,goldChance:0.30},
 {id:"stonegolem",name:"Golem Đá",code:3012,hp:210,speed:30,dmg:16,xp:6,gold:8,scale:4.3,size:68,armorPercent:35,fromWave:5,weight:2,goldChance:0.60},
 {id:"ghost",name:"Ma Trắng",code:3013,hp:38,speed:58,dmg:8,xp:3,gold:4,scale:3.3,size:57,armorPercent:25,fromWave:3,weight:3,goldChance:0.32},
 {id:"starspider",name:"Nhện Sao",code:3014,hp:40,speed:70,dmg:8,xp:2.8,gold:4,scale:3.3,size:54,fromWave:4,weight:4,goldChance:0.30},
 {id:"treant",name:"Thụ Yêu",code:3015,hp:150,speed:32,dmg:13,xp:5,gold:7,scale:4.1,size:64,armorPercent:20,fromWave:4,weight:2.5,goldChance:0.50},
 {id:"wyvern",name:"Ấu Long",code:3016,hp:72,speed:76,dmg:12,xp:4.5,gold:6,scale:3.7,size:58,behavior:"ranged",fromWave:5,weight:2,goldChance:0.42},
 {id:"wisp",name:"Ma Trơi",code:3017,hp:26,speed:88,dmg:7,xp:3,gold:5,scale:3.1,size:52,behavior:"ranged",fromWave:5,weight:3,goldChance:0.36},
 {id:"chestling",name:"Rương Quái",code:3018,hp:95,speed:66,dmg:6,xp:6,gold:16,scale:3.5,size:52,fromWave:5,weight:1.2,goldChance:0.95},
 /* 0.2.46 (Ngài chốt): màn 1-2 thêm 5 chủng 3019-3023,
    màn 1-3 thêm tiếp 7 chủng 3024-3030 (tổng 30 chủng).
    sprite = hình tạm dùng chung chủng gần nhất trong lúc chờ
    xuất sprite riêng từng chủng từ kho tài nguyên. */
 {id:"kobold",name:"Kobold",code:3019,hp:34,speed:62,dmg:7,xp:2,gold:3,scale:3.3,size:50,fromWave:2,weight:5,goldChance:0.28,worldFrom:"1-2",sprite:"goblin"},
 {id:"lizardman",name:"Người Thằn Lằn",code:3020,hp:66,speed:50,dmg:11,xp:3.2,gold:4,scale:3.6,size:60,armorPercent:15,fromWave:3,weight:4,goldChance:0.36,worldFrom:"1-2",sprite:"orc"},
 {id:"troll",name:"Troll",code:3021,hp:230,speed:32,dmg:17,xp:6.5,gold:8,scale:4.3,size:70,armorPercent:15,fromWave:5,weight:2,goldChance:0.60,worldFrom:"1-2",sprite:"ogre"},
 {id:"imp",name:"Tiểu Quỷ",code:3022,hp:36,speed:82,dmg:9,xp:3,gold:4,scale:3.2,size:50,behavior:"ranged",fromWave:4,weight:3.5,goldChance:0.36,worldFrom:"1-2",sprite:"bomber"},
 {id:"ghoul",name:"Quỷ Ăn Xác",code:3023,hp:58,speed:68,dmg:12,xp:3.4,gold:5,scale:3.5,size:58,fromWave:4,weight:3.5,goldChance:0.40,worldFrom:"1-2",sprite:"zombie"},
 {id:"skeletonarcher",name:"Xương Cung Thủ",code:3024,hp:48,speed:52,dmg:11,xp:3.6,gold:5,scale:3.4,size:58,armorPercent:20,behavior:"ranged",fromWave:3,weight:3.5,goldChance:0.40,worldFrom:"1-3",sprite:"skeleton"},
 {id:"orcwarrior",name:"Orc Chiến Binh",code:3025,hp:92,speed:46,dmg:14,xp:4.2,gold:6,scale:3.8,size:64,armorPercent:25,fromWave:4,weight:3,goldChance:0.46,worldFrom:"1-3",sprite:"orc"},
 {id:"hellhound",name:"Chó Địa Ngục",code:3026,hp:54,speed:98,dmg:13,xp:4,gold:5,scale:3.4,size:54,fromWave:4,weight:3,goldChance:0.42,worldFrom:"1-3",sprite:"wolf"},
 {id:"carnivorousplant",name:"Cây Ăn Thịt",code:3027,hp:170,speed:30,dmg:16,xp:6,gold:8,scale:4.1,size:66,armorPercent:20,fromWave:5,weight:2,goldChance:0.55,worldFrom:"1-3",sprite:"treant"},
 {id:"fireslime",name:"Slime Lửa",code:3028,hp:44,speed:58,dmg:12,xp:3.6,gold:5,scale:3.3,size:52,behavior:"explode",fromWave:4,weight:3,goldChance:0.40,worldFrom:"1-3",sprite:"slime"},
 {id:"iceslime",name:"Slime Băng",code:3029,hp:52,speed:52,dmg:10,xp:3.6,gold:5,scale:3.3,size:52,armorPercent:15,fromWave:4,weight:3,goldChance:0.40,worldFrom:"1-3",sprite:"slime"},
 {id:"poisonslime",name:"Slime Độc",code:3030,hp:48,speed:56,dmg:11,xp:3.8,gold:5,scale:3.3,size:52,fromWave:5,weight:2.5,goldChance:0.42,worldFrom:"1-3",sprite:"slime"},
 /* Map 2 — 18 Quái Sa Mạc Gió Cát (2-1, 2-2, 2-3): gold gốc cân ngang Map 1 để tổng vàng Map 2 đúng 1,3–1,8× Map 1 */
 {id:"d_scorpion",name:"Bọ Cạp Cát",code:3031,map:2,worldFrom:"2-1",hp:42,speed:64,dmg:10,xp:3.2,gold:2.2,scale:3.3,size:52,fromWave:1,weight:7,goldChance:0.32,burrow:true},
 {id:"d_windlizard",name:"Thằn Lằn Gió",code:3032,map:2,worldFrom:"2-1",hp:38,speed:94,dmg:9,xp:3.0,gold:2.0,scale:3.4,size:54,fromWave:1,weight:6,goldChance:0.28,dodgeFirst:true},
 {id:"d_mummyarcher",name:"Cung Thủ Xác Ướp",code:3033,map:2,worldFrom:"2-1",hp:52,speed:50,dmg:11,xp:3.8,gold:2.6,scale:3.4,size:58,armorPercent:15,behavior:"ranged",atkRange:230,fromWave:2,weight:5,goldChance:0.34},
 {id:"d_cactusroll",name:"Xương Rồng Lăn",code:3034,map:2,worldFrom:"2-1",hp:88,speed:54,dmg:11,xp:4.0,gold:2.8,scale:3.6,size:58,thorns:0.15,fromWave:2,weight:4.5,goldChance:0.36},
 {id:"d_mummy",name:"Xác Ướp Quấn Băng",code:3035,map:2,worldFrom:"2-1",hp:115,speed:38,dmg:12,xp:4.2,gold:3.0,scale:3.6,size:60,dustCloud:true,fromWave:3,weight:5,goldChance:0.38},
 {id:"d_goldscarab",name:"Bọ Hung Vàng",code:3036,map:2,worldFrom:"2-1",hp:130,speed:62,dmg:8,xp:8.5,gold:6,scale:3.5,size:54,armorPercent:35,bonusGoldMul:1.5,fromWave:4,weight:1.4,goldChance:0.95},
 {id:"d_sandworm",name:"Giun Cát Khổng Lồ",code:3037,map:2,worldFrom:"2-2",hp:165,speed:56,dmg:15,xp:5.8,gold:4.2,scale:4.0,size:64,burrow:true,fromWave:2,weight:4,goldChance:0.44},
 {id:"d_miragemage",name:"Pháp Sư Ảo Ảnh",code:3038,map:2,worldFrom:"2-2",hp:64,speed:48,dmg:13,xp:4.6,gold:3.2,scale:3.5,size:60,behavior:"ranged",atkRange:260,sandArmor:0.25,fromWave:3,weight:4,goldChance:0.40},
 {id:"d_anubis",name:"Chiến Binh Anubis",code:3039,map:2,worldFrom:"2-2",hp:128,speed:52,dmg:15,xp:5.2,gold:3.8,scale:3.8,size:64,armorPercent:20,sandArmor:0.25,fromWave:3,weight:4,goldChance:0.42},
 {id:"d_vulture",name:"Kền Kền Sa Mạc",code:3040,map:2,worldFrom:"2-2",hp:68,speed:88,dmg:13,xp:4.5,gold:3.0,scale:3.6,size:58,fly:true,fromWave:2,weight:4.5,goldChance:0.36},
 {id:"d_oilbomber",name:"Cảm Tử Bình Dầu",code:3041,map:2,worldFrom:"2-2",hp:56,speed:72,dmg:28,xp:4.2,gold:3.0,scale:3.3,size:56,behavior:"explode",suicideFire:true,fromWave:4,weight:3.8,goldChance:0.38},
 {id:"d_minisphinxx",name:"Tượng Đá Nhân Sư Nhỏ",code:3042,map:2,worldFrom:"2-2",hp:245,speed:32,dmg:18,xp:7.0,gold:5.5,scale:4.2,size:68,armorPercent:30,slowImmune:true,fromWave:5,weight:2.5,goldChance:0.55},
 {id:"d_sandsniper",name:"Xạ Thủ Nỏ Cát",code:3043,map:2,worldFrom:"2-3",hp:72,speed:52,dmg:16,xp:5.2,gold:3.5,scale:3.4,size:56,behavior:"ranged",atkRange:300,fromWave:2,weight:4.2,goldChance:0.40},
 {id:"d_djinn",name:"Thần Đèn Bão Tố",code:3044,map:2,worldFrom:"2-3",hp:96,speed:64,dmg:15,xp:6.0,gold:4.2,scale:3.6,size:60,behavior:"ranged",atkRange:250,fly:true,sandArmor:0.25,fromWave:3,weight:3.5,goldChance:0.45},
 {id:"d_pyramidguard",name:"Hộ Vệ Kim Tự Tháp",code:3045,map:2,worldFrom:"2-3",hp:290,speed:34,dmg:20,xp:7.8,gold:6.0,scale:4.3,size:70,armorPercent:35,sandArmor:0.30,fromWave:4,weight:2.5,goldChance:0.58},
 {id:"d_darkassassin",name:"Sát Thủ Cát Đen",code:3046,map:2,worldFrom:"2-3",hp:84,speed:86,dmg:18,xp:5.4,gold:3.6,scale:3.5,size:58,stealthSand:true,fromWave:3,weight:4,goldChance:0.42},
 {id:"d_kingcobra",name:"Rắn Hổ Mang Chúa",code:3047,map:2,worldFrom:"2-3",hp:78,speed:62,dmg:15,xp:5.0,gold:3.5,scale:3.5,size:56,behavior:"ranged",atkRange:215,fromWave:3,weight:4,goldChance:0.40},
 {id:"d_sandgolem",name:"Golem Cát Chảy",code:3048,map:2,worldFrom:"2-3",hp:210,speed:38,dmg:17,xp:6.8,gold:4.8,scale:4.1,size:66,splitOnDeath:true,fromWave:4,weight:3,goldChance:0.50},
 /* Map 3 — 12 Quái Băng Tuyết Đỉnh Tuyết Vĩnh Cửu (3-1, 3-2, 3-3) */
 {id:"f_snowwolf",name:"Sói Tuyết",code:3049,map:3,worldFrom:"3-1",hp:56,speed:94,dmg:13,xp:4.0,gold:2.8,scale:3.3,size:52,fromWave:1,weight:7,goldChance:0.34},
 {id:"f_icearcher",name:"Xạ Thủ Băng",code:3050,map:3,worldFrom:"3-1",hp:68,speed:50,dmg:14,xp:4.5,gold:3.2,scale:3.4,size:58,armorPercent:18,behavior:"ranged",atkRange:250,fromWave:1,weight:6,goldChance:0.36},
 {id:"f_frostslime",name:"Slime Tuyết",code:3051,map:3,worldFrom:"3-1",hp:80,speed:54,dmg:12,xp:4.2,gold:3.0,scale:3.4,size:54,armorPercent:15,fromWave:2,weight:6,goldChance:0.36},
 {id:"f_snowimp",name:"Tiểu Yêu Tuyết",code:3052,map:3,worldFrom:"3-1",hp:64,speed:82,dmg:14,xp:4.4,gold:3.2,scale:3.2,size:52,behavior:"ranged",atkRange:220,fromWave:2,weight:5,goldChance:0.38},
 {id:"f_yeti",name:"Người Tuyết Yeti",code:3053,map:3,worldFrom:"3-2",hp:280,speed:34,dmg:21,xp:7.5,gold:5.8,scale:4.3,size:70,armorPercent:28,slowImmune:true,fromWave:2,weight:3.5,goldChance:0.56},
 {id:"f_icewitch",name:"Phù Thủy Băng",code:3054,map:3,worldFrom:"3-2",hp:92,speed:50,dmg:16,xp:5.6,gold:4.0,scale:3.5,size:60,behavior:"ranged",atkRange:275,fromWave:2,weight:4.5,goldChance:0.44},
 {id:"f_frostknight",name:"Kỵ Sĩ Băng Giá",code:3055,map:3,worldFrom:"3-2",hp:185,speed:48,dmg:18,xp:6.2,gold:4.6,scale:3.9,size:64,armorPercent:32,fromWave:3,weight:4,goldChance:0.48},
 {id:"f_icebomber",name:"Băng Thạch Tự Nổ",code:3056,map:3,worldFrom:"3-2",hp:78,speed:72,dmg:32,xp:5.2,gold:3.8,scale:3.4,size:56,behavior:"explode",fromWave:4,weight:3.8,goldChance:0.42},
 {id:"f_frostgolem",name:"Golem Băng Cứng",code:3057,map:3,worldFrom:"3-3",hp:340,speed:32,dmg:23,xp:8.5,gold:6.5,scale:4.4,size:72,armorPercent:38,slowImmune:true,fromWave:3,weight:2.8,goldChance:0.62},
 {id:"f_snowwraith",name:"Linh Hồn Bão Tuyết",code:3058,map:3,worldFrom:"3-3",hp:115,speed:86,dmg:19,xp:6.4,gold:4.6,scale:3.5,size:58,fly:true,fromWave:2,weight:4.2,goldChance:0.46},
 {id:"f_icedrake",name:"Băng Long Nhỏ",code:3059,map:3,worldFrom:"3-3",hp:155,speed:74,dmg:20,xp:7.2,gold:5.4,scale:3.8,size:62,behavior:"ranged",atkRange:265,fly:true,fromWave:3,weight:3.6,goldChance:0.52},
 {id:"f_glaciertroll",name:"Quỷ Băng Hà",code:3060,map:3,worldFrom:"3-3",hp:310,speed:36,dmg:22,xp:8.0,gold:6.0,scale:4.2,size:68,armorPercent:25,fromWave:4,weight:3.0,goldChance:0.58},
];
/* Boss chỉ số CỐ ĐỊNH theo màn/độ khó (Ngài chốt vĩnh viễn
   24/12/2026): pool = tổng sức bền cố định màn 1 bậc 1,
   giáp 40% + máu 60%. Tuyệt đối không cân theo sức mạnh
   hay DPS người chơi. */
const BOSSES=[
 /* vàng gốc Boss 130 -> 85 ở v0.2.42 cùng tối ưu tổng vàng
    trận: rơi thực tế còn nhân 1,6 lúc spawn, hệ số kích
    thước, % vàng người chơi và hệ số vàng pha Boss x0,68 */
 {id:"boss",stageId:"1-1",name:"HỘ VỆ CỔNG CỔ",titleName:"Hộ Vệ Cổng Cổ",
  pool:136000,speed:42,dmg:23,atkRate:0.75,xp:80,gold:85,scale:7.5,baseSize:1.00,lockDur:6,phases:4,
  img:"assets/ts/boss_1_1-portrait.png"},
 {id:"boss_1_2",stageId:"1-2",name:"CHIẾN TƯỚNG GIÁP ĐỎ",titleName:"Chiến Tướng Giáp Đỏ",
  pool:165000,speed:46,dmg:25,atkRate:0.75,xp:100,gold:100,scale:7.8,baseSize:1.08,lockDur:5,phases:5,
  img:"assets/ts/boss_1_2-portrait.png",special:"thorns"},
 {id:"boss_1_3",stageId:"1-3",name:"QUỶ VƯƠNG THUỐC NỔ",titleName:"Quỷ Vương Thuốc Nổ",
  pool:278000,speed:50,dmg:28,atkRate:0.75,xp:125,gold:120,scale:8.0,baseSize:1.16,lockDur:6,phases:5,
  img:"assets/ts/boss_1_3-portrait.png",special:"barrage"},
 {id:"boss_2_1",stageId:"2-1",name:"BỌ CẠP CHÚA CÁT ĐỘC",titleName:"Bọ Cạp Chúa Cát Độc",
  pool:405000,speed:48,dmg:28,xp:165,gold:145,scale:8.0,baseSize:1.24,lockDur:6,phases:5,
  img:"assets/ts/boss_2_1-portrait.png",special:"scorpion_empress"},
 {id:"boss_2_2",stageId:"2-2",name:"PHARAOH BÃO CÁT",titleName:"Pharaoh Bão Cát",
  pool:555000,speed:44,dmg:32,xp:205,gold:175,scale:8.2,baseSize:1.32,lockDur:6,phases:5,
  img:"assets/ts/boss_2_2-portrait.png",special:"pharaoh_sand"},
 {id:"boss_2_3",stageId:"2-3",name:"LEVIATHAN CÁT",titleName:"Leviathan Cát",
  pool:920000,speed:46,dmg:36,xp:260,gold:210,scale:8.6,baseSize:1.45,lockDur:7,phases:5,
  img:"assets/ts/boss_2_3-portrait.png",special:"dune_leviathan"},
 {id:"boss_3_1",stageId:"3-1",name:"BĂNG KIẾM TIÊN",titleName:"Băng Kiếm Tiên",
  pool:1740000,speed:54,dmg:50,xp:360,gold:280,scale:7.4,baseSize:1.02,lockDur:6,phases:5,
  img:"assets/ts/boss_3_1-portrait.png",special:"frost_swordsman"},
 {id:"boss_3_2",stageId:"3-2",name:"PHÙ THỦY BĂNG GIÁ",titleName:"Phù Thủy Băng Giá",
  pool:2500000,speed:46,dmg:54,xp:430,gold:320,scale:8.5,baseSize:1.38,lockDur:7,phases:5,
  img:"assets/ts/boss_3_2-portrait.png",special:"frost_witch"},
 {id:"boss_3_3",stageId:"3-3",name:"BĂNG LONG CỔ ĐẠI",titleName:"Băng Long Cổ Đại",
  pool:4350000,speed:50,dmg:60,xp:520,gold:380,scale:8.8,baseSize:1.60,lockDur:7,phases:5,
  img:"assets/ts/boss_3_3-portrait.png",special:"frost_dragon"},
];
/* Thẻ sức mạnh: key = khóa áp dụng trong applyPowerCard().
   code = mã thẻ Sheet tab 4001 - Thẻ (4001-4032, thẻ cơ bản 4134-4158).
   LUẬT 0.2.5 (Ngài chốt): thẻ 4001-4023 nâng lên Hiếm (thẻ đã
   Hiếm/Sử thi giữ nguyên) và chỉ CHỌN tối đa maxPicks lần
   trong 1 trận (mặc định 3); chọn từ rương xịn cộng nhiều cấp
   vẫn chỉ tính 1 lượt. Ngoại lệ: 4004 chí mạng +6%/lần, tối
   đa 6 lần = 36%; 4005 chỉ xuất hiện khi đã mở ít nhất 1 Thần
   Thông; 4006 máu Lâu Đài + tháp +15%/lần, tối đa 4; 4008
   khiên 20% máu tối đa, tối đa 5, Hiếm; 4014/4016 sát thương
   +20%, tối đa 4; 4020 máu tháp phụ +15%, tối đa 4. 4025 kèm
   bất tử toàn đội 5 giây. Bẫy 4028-4032: thời gian ảnh hưởng
   mặc định 3 giây, mỗi cấp bẫy +1 giây. */
const POWER_CARDS=[
 {id:"p_dmg",code:4001,name:"Sát Thương Chuột +20%",desc:"Rê chuột gây sát thương mạnh hơn",icon:"lightning/arc-discharge",key:"mouseDmg",val:20,rarity:"rare",maxPicks:3},
 {id:"p_radius",code:4002,name:"Vòng Chuột Rộng Hơn",desc:"Vòng chuột rộng hơn",icon:"telegraphs/aoe-circle-loop",key:"mouseRadius",val:16,rarity:"rare",maxPicks:3},
 {id:"p_speed",code:4003,name:"Đánh Nhanh Hơn",desc:"Chuột đánh nhanh hơn",icon:"status/haste",key:"mouseSpeed",val:15,rarity:"rare",maxPicks:3},
 {id:"p_crit",code:4004,name:"Chí Mạng +6%",desc:"Tỉ lệ chí mạng +6%",icon:"impacts/crit-hit",key:"crit",val:6,rarity:"rare",maxPicks:6},
 {id:"p_skill",code:4005,name:"Thần Thông Mạnh Hơn",desc:"Thần Thông mạnh hơn",icon:"explosions/arcane-burst",key:"skillDmg",val:25,rarity:"rare",maxPicks:3},
 /* thẻ hồi chiêu đã bỏ (0.1.30): hồi chiêu Thần Thông chỉ giảm
    bằng đúng 5 cấp nâng ở Chơi Thua Vào Đây, mỗi cấp -3 giây */
 {id:"p_towerhp",code:4006,name:"Tháp Cứng Cáp +15%",desc:"Máu Lâu Đài và tháp +15%",icon:"holy/aegis-ward",key:"towerHp",val:15,rarity:"rare",maxPicks:4},
 {id:"p_regen",code:4007,name:"Hồi Phục Lâu Đài",desc:"Lâu đài tự hồi máu",icon:"holy/regen-aura",key:"regen",val:4,rarity:"rare",maxPicks:3},
 {id:"p_shield",code:4008,name:"Khiên Năng Lượng +20%",desc:"Khiên bằng 20% máu tối đa Lâu Đài và tháp",icon:"holy/aegis-ward",key:"shield",val:20,rarity:"rare",maxPicks:5},
 {id:"p_xp",code:4009,name:"Mọt Sách",desc:"Nhận EXP nhiều hơn",icon:"ui/xp-orb-absorb",key:"xpGain",val:15,rarity:"rare",maxPicks:3},
 {id:"p_gold",code:4010,name:"Săn Vàng",desc:"Quái rơi vàng nhiều hơn",icon:"ui/coin-pickup",key:"goldGain",val:25,rarity:"rare",maxPicks:3},
 {id:"p_chain",code:4011,name:"Sét Lan",desc:"Chuột giật lan quái gần",icon:"lightning/chain-lightning",key:"chain",val:25,rarity:"rare",maxPicks:3},
 {id:"p_burn",code:4012,name:"Chuột Lửa",desc:"Chuột đốt cháy quái",icon:"status/burning-aura",key:"burn",val:1,rarity:"rare",maxPicks:3},
 {id:"p_freeze",code:4013,name:"Chuột Băng",desc:"Chuột đóng băng quái",icon:"status/frozen-chill",key:"freeze",val:15,rarity:"rare",maxPicks:3},
 {id:"p_towerdmg",code:4014,name:"Tất Cả Tháp Phụ Mạnh Hơn +20%",desc:"Sát thương tháp phụ +20%",icon:"crafting/forge-sparks",key:"towerDmg",val:20,rarity:"rare",maxPicks:4},
 {id:"p_castlebow",code:4015,name:"Cung Lâu Đài",desc:"Cung lâu đài mạnh hơn",icon:"projectiles/arrow-flight",key:"castleBow",val:1,rarity:"rare",maxPicks:3},
 {id:"p_miniondmg",code:4016,name:"Tướng Mạnh Hơn +20%",desc:"Sát thương Tướng +20%",icon:"status/power-up-aura",key:"minionDmg",val:20,rarity:"rare",maxPicks:4},
 {id:"p_heal",code:4017,name:"Hồi Máu Lớn",desc:"Hồi máu lâu đài và Tướng",icon:"holy/healing-rain",key:"healNow",val:80,rarity:"rare",maxPicks:3},
 {id:"p_nova",code:4018,name:"Sóng Xung Kích",desc:"Sóng đẩy lùi quanh tháp",icon:"impacts/shockwave-ring",key:"nova",val:1,rarity:"epic",maxPicks:3},
 {id:"p_magnet",code:4019,name:"Nam Châm Hút Đồ",desc:"Hút vàng và EXP về lâu đài",icon:"arcane/gravity-well",key:"magnet",val:130,rarity:"rare",maxPicks:3},
 {id:"p_fortify",code:4020,name:"Gia Cố Tất Cả Tháp Phụ +15%",desc:"Máu tháp phụ +15%",icon:"holy/aegis-ward",key:"subTowerHp",val:15,rarity:"rare",maxPicks:4},
 {id:"p_repair",code:4021,name:"Sửa Chữa Khẩn Cấp",desc:"Sửa tháp, hồi máu Tướng",icon:"crafting/forge-sparks",key:"repair",val:130,rarity:"rare",maxPicks:3},
 {id:"p_minionhp",code:4022,name:"Tướng Cứng Cáp",desc:"Tướng máu dày hơn",icon:"status/power-up-aura",key:"minionHpCard",val:30,rarity:"rare",maxPicks:3},
 {id:"p_respawn",code:4023,name:"Hồi Quang Phản Chiếu",desc:"Tướng hồi sinh nhanh hơn",icon:"holy/revive-pillar",key:"respawn",val:3,rarity:"rare",maxPicks:3},
 /* thẻ hiếm riêng từng bậc cao: chỉ xuất hiện ở đúng bậc của nó,
    song song với thẻ bậc thấp cộng nhiều cấp */
 {id:"p_aegis",code:4024,name:"Khiên Bất Hoại",desc:"Khiên lâu đài lớn, hồi đầy",icon:"holy/aegis-ward",key:"aegis",val:150,rarity:"epic",exclusive:3},
 {id:"p_fate",code:4025,name:"Thiên Mệnh",desc:"Hồi đầy máu và bất tử toàn đội 5 giây",icon:"holy/healing-rain",key:"fateHeal",val:100,rarity:"legend",exclusive:4},
 {id:"p_storm",code:4026,name:"Bão Nguyên Tố",desc:"Sóng xung kích, chuột nguyên tố",icon:"lightning/chain-lightning",key:"elementStorm",val:1,rarity:"legend",exclusive:4},
 {id:"p_warlord",code:4027,name:"Chúa Tể Chiến Trường",desc:"Toàn đội lên cấp",icon:"status/power-up-aura",key:"warlord",val:1,rarity:"mythic",exclusive:5},
 {id:"p_moat_ice",code:4028,name:"Bẫy Băng",desc:"Bẫy băng rút máu, chậm nhẹ quái qua",icon:"hazards/frost-jet-vent",key:"trap",val:"ice",rarity:"rare"},
 {id:"p_moat_fire",code:4029,name:"Bẫy Lửa",desc:"Bẫy thiêu đốt quái qua",icon:"hazards/flame-jet-vent",key:"trap",val:"fire",rarity:"rare"},
 {id:"p_moat_poison",code:4030,name:"Bẫy Độc",desc:"Bẫy độc rút máu và Giáp",icon:"hazards/acid-pool-bubble",key:"trap",val:"poison",rarity:"rare"},
 {id:"p_moat_lightning",code:4031,name:"Bẫy Sét",desc:"Bẫy sét giật chuỗi, đốt điện",icon:"lightning/chain-lightning",key:"trap",val:"lightning",rarity:"rare"},
 {id:"p_moat_light",code:4032,name:"Bẫy Ánh Sáng",desc:"Bẫy xóa buff quái, tăng +50% ST Tháp Ánh Sáng (≥5s)",icon:"holy/divine-beam",key:"trap",val:"light",rarity:"rare"},
 {id:"p_moat_wind",code:4033,name:"Bẫy Gió",desc:"Bẫy gió đẩy lùi nhẹ, tăng +50% ST Tháp Gió (≥5s)",icon:"wind/tornado",iconId:"p_moat_ice",key:"trap",val:"wind",rarity:"rare"},
 {id:"p_moat_earth",code:4034,name:"Bẫy Tường Đất",desc:"Tường đất chặn quái (½ HP Địa Chấn), phá giáp cao, tự hồi 30→20s",icon:"impacts/ground-slam",iconId:"p_moat_fire",key:"trap",val:"earth",rarity:"rare"},
 {id:"p_moat_spikes",code:4035,name:"Bẫy Chông",desc:"Gây Chảy Máu (mạnh hơn khi dính Độc/Gió/STVL); Thương bay qua +50% ST",icon:"melee/spear-thrust",iconId:"p_moat_poison",key:"trap",val:"spikes",rarity:"rare"},
 /* THẺ CƠ BẢN THƯỜNG 4134-4158 (0.2.38, Ngài chốt): đúng
    25 thẻ Thường, cùng loại hiệu ứng với thẻ Hiếm/Sử Thi/
    Huyền Thoại tương ứng nhưng powerScale 0,5 nên mỗi cấp
    cộng chỉ bằng 1/2. Rương Hiếm cộng 2 cấp cho thẻ Thường
    thì hiệu lực bằng đúng 1 cấp thẻ Hiếm. iconId dùng lại
    đúng icon thẻ gốc, không để ô trống. */
 {id:"p_c_dmg",code:4134,name:"Sát Thương Chuột Cơ Bản +10%",desc:"Rê chuột gây sát thương mạnh hơn",icon:"lightning/arc-discharge",iconId:"p_dmg",key:"mouseDmg",val:20,rarity:"common",powerScale:0.5,maxPicks:6},
 {id:"p_c_radius",code:4135,name:"Vòng Chuột Cơ Bản Rộng Hơn",desc:"Vòng chuột rộng hơn",icon:"telegraphs/aoe-circle-loop",iconId:"p_radius",key:"mouseRadius",val:16,rarity:"common",powerScale:0.5,maxPicks:6},
 {id:"p_c_speed",code:4136,name:"Đánh Nhanh Cơ Bản +7,5%",desc:"Chuột đánh nhanh hơn",icon:"status/haste",iconId:"p_speed",key:"mouseSpeed",val:15,rarity:"common",powerScale:0.5,maxPicks:6},
 {id:"p_c_crit",code:4137,name:"Chí Mạng Cơ Bản +3%",desc:"Tỉ lệ chí mạng +3%",icon:"impacts/crit-hit",iconId:"p_crit",key:"crit",val:6,rarity:"common",powerScale:0.5,maxPicks:12},
 {id:"p_c_skill",code:4138,name:"Thần Thông Cơ Bản Mạnh Hơn",desc:"Thần Thông mạnh hơn",icon:"explosions/arcane-burst",iconId:"p_skill",key:"skillDmg",val:25,rarity:"common",powerScale:0.5,maxPicks:6},
 {id:"p_c_towerhp",code:4139,name:"Tháp Cứng Cáp Cơ Bản +7,5%",desc:"Máu Lâu Đài và tháp +7,5%",icon:"holy/aegis-ward",iconId:"p_towerhp",key:"towerHp",val:15,rarity:"common",powerScale:0.5,maxPicks:8},
 {id:"p_c_regen",code:4140,name:"Hồi Phục Lâu Đài Cơ Bản",desc:"Lâu đài tự hồi máu",icon:"holy/regen-aura",iconId:"p_regen",key:"regen",val:4,rarity:"common",powerScale:0.5,maxPicks:6},
 {id:"p_c_shield",code:4141,name:"Khiên Năng Lượng Cơ Bản +10%",desc:"Khiên bằng 10% máu tối đa Lâu Đài và tháp",icon:"holy/aegis-ward",iconId:"p_shield",key:"shield",val:20,rarity:"common",powerScale:0.5,maxPicks:10},
 {id:"p_c_xp",code:4142,name:"Mọt Sách Cơ Bản",desc:"Nhận EXP nhiều hơn",icon:"ui/xp-orb-absorb",iconId:"p_xp",key:"xpGain",val:15,rarity:"common",powerScale:0.5,maxPicks:6},
 {id:"p_c_gold",code:4143,name:"Săn Vàng Cơ Bản",desc:"Quái rơi vàng nhiều hơn",icon:"ui/coin-pickup",iconId:"p_gold",key:"goldGain",val:25,rarity:"common",powerScale:0.5,maxPicks:6},
 {id:"p_c_chain",code:4144,name:"Sét Lan Cơ Bản",desc:"Chuột giật lan quái gần",icon:"lightning/chain-lightning",iconId:"p_chain",key:"chain",val:25,rarity:"common",powerScale:0.5,maxPicks:6},
 {id:"p_c_burn",code:4145,name:"Chuột Lửa Cơ Bản",desc:"Chuột đốt cháy quái",icon:"status/burning-aura",iconId:"p_burn",key:"burn",val:1,rarity:"common",powerScale:0.5,maxPicks:6},
 {id:"p_c_freeze",code:4146,name:"Chuột Băng Cơ Bản",desc:"Chuột đóng băng quái",icon:"status/frozen-chill",iconId:"p_freeze",key:"freeze",val:15,rarity:"common",powerScale:0.5,maxPicks:6},
 {id:"p_c_towerdmg",code:4147,name:"Tháp Phụ Cơ Bản Mạnh Hơn +10%",desc:"Sát thương tháp phụ +10%",icon:"crafting/forge-sparks",iconId:"p_towerdmg",key:"towerDmg",val:20,rarity:"common",powerScale:0.5,maxPicks:8},
 {id:"p_c_castlebow",code:4148,name:"Cung Lâu Đài Cơ Bản",desc:"Cung lâu đài mạnh hơn",icon:"projectiles/arrow-flight",iconId:"p_castlebow",key:"castleBow",val:1,rarity:"common",powerScale:0.5,maxPicks:6},
 {id:"p_c_miniondmg",code:4149,name:"Tướng Cơ Bản Mạnh Hơn +10%",desc:"Sát thương Tướng +10%",icon:"status/power-up-aura",iconId:"p_miniondmg",key:"minionDmg",val:20,rarity:"common",powerScale:0.5,maxPicks:8},
 {id:"p_c_heal",code:4150,name:"Hồi Máu Cơ Bản",desc:"Hồi máu lâu đài và Tướng",icon:"holy/healing-rain",iconId:"p_heal",key:"healNow",val:80,rarity:"common",powerScale:0.5,maxPicks:6},
 {id:"p_c_nova",code:4151,name:"Sóng Xung Kích Cơ Bản",desc:"Sóng đẩy lùi quanh tháp",icon:"impacts/shockwave-ring",iconId:"p_nova",key:"nova",val:1,rarity:"common",powerScale:0.5,maxPicks:6},
 {id:"p_c_magnet",code:4152,name:"Nam Châm Cơ Bản Hút Đồ",desc:"Hút vàng và EXP về lâu đài",icon:"arcane/gravity-well",iconId:"p_magnet",key:"magnet",val:130,rarity:"common",powerScale:0.5,maxPicks:6},
 {id:"p_c_fortify",code:4153,name:"Gia Cố Tháp Phụ Cơ Bản +7,5%",desc:"Máu tháp phụ +7,5%",icon:"holy/aegis-ward",iconId:"p_fortify",key:"subTowerHp",val:15,rarity:"common",powerScale:0.5,maxPicks:8},
 {id:"p_c_repair",code:4154,name:"Sửa Chữa Cơ Bản",desc:"Sửa tháp, hồi máu Tướng",icon:"crafting/forge-sparks",iconId:"p_repair",key:"repair",val:130,rarity:"common",powerScale:0.5,maxPicks:6},
 {id:"p_c_minionhp",code:4155,name:"Tướng Cơ Bản Cứng Cáp",desc:"Tướng máu dày hơn",icon:"status/power-up-aura",iconId:"p_minionhp",key:"minionHpCard",val:30,rarity:"common",powerScale:0.5,maxPicks:6},
 {id:"p_c_respawn",code:4156,name:"Hồi Quang Cơ Bản",desc:"Tướng hồi sinh nhanh hơn",icon:"holy/revive-pillar",iconId:"p_respawn",key:"respawn",val:3,rarity:"common",powerScale:0.5,maxPicks:6},
 {id:"p_c_aegis",code:4157,name:"Khiên Cơ Bản Bất Hoại",desc:"Khiên lâu đài, hồi đầy",icon:"holy/aegis-ward",iconId:"p_aegis",key:"aegis",val:150,rarity:"common",powerScale:0.5,maxPicks:3},
 {id:"p_c_storm",code:4158,name:"Bão Nguyên Tố Cơ Bản",desc:"Sóng xung kích, chuột nguyên tố",icon:"lightning/chain-lightning",iconId:"p_storm",key:"elementStorm",val:1,rarity:"common",powerScale:0.5,maxPicks:3},
];
/* Khung cây kỹ năng riêng từng loại Tướng: chờ thiết kế chi tiết.
   Mỗi loại có sẵn nhánh Tiến Hoá Sớm (giảm mốc tiến hoá 10 xuống
   9/8/7 lần nâng, tốn Mảnh Vỡ Tinh Thể: nút chung trong Tàng
   Thư Viện); các nhánh còn lại để trống, chưa tự bịa chi tiết. */
const MINION_SKILL_TREES={};
MINIONS.forEach(m=>{MINION_SKILL_TREES[m.id]={minionId:m.id,branches:[
 {id:"evo_early",name:"Tiến Hoá Sớm",currency:"shards",maxLevel:3,
  desc:"Giảm mốc tiến hoá từ 10 xuống 9, 8 hoặc 7 lần nâng"},
 {id:"custom",name:"Nhánh riêng của "+m.name,status:"chờ thiết kế",nodes:[]},
]}});
/* Phân cấp tháp/Tướng: MÀU CỐ ĐỊNH, không bao giờ lẫn:
   Thường = trắng/xám (bậc 1) · Hiếm = xanh lá (bậc 2) ·
   Sử thi = tím (bậc 3) · Huyền thoại = vàng (bậc 4) ·
   Thần thoại = 7 màu gradient xoay liên tục (bậc 5, trên
   Huyền thoại): ĐÃ ĐỂ SẴN trong hệ thống (viền thẻ, nhãn
   phân cấp, dòng Phân cấp, tooltip, trọng số/May Mắn) nhưng
   CHƯA gán cho tháp/Tướng nào; khi cần chỉ việc đặt
   tier:"mythic" cho đơn vị đó là gọi ra dùng ngay.
   minTier là bậc phẩm chất của đơn vị đó và là bậc rương
   tối thiểu chứa được thẻ: thẻ Sử thi luôn tím, thẻ Thường
   luôn trắng/xám kể cả trong rương cao (0.1.103: rương cao
   chỉ cộng nhiều cấp hơn, không nhuộm phẩm chất thẻ).
   Trọng số thẻ đơn vị MỚI còn nhân hệ số May Mắn trong
   roguelite-cards.js. Tổng loại sát thương tháp: 4,5 vật lý /
   5,5 phép (Sét 50/50, Hố Đen + Địa Chấn vật lý). */
const UNIT_TIER={common:{name:"Thường",weight:1,minTier:1},
 rare:{name:"Hiếm",weight:0.55,minTier:2},
 epic:{name:"Sử thi",weight:0.3,minTier:3},
 legend:{name:"Huyền thoại",weight:0.16,minTier:4},
 mythic:{name:"Thần thoại",weight:0.08,minTier:5}};
function unitTierKey(def){
 return def&&UNIT_TIER[def.tier]?def.tier:"common";}
function unitTier(def){return UNIT_TIER[unitTierKey(def)]}
const RARITY_VN={common:"Thường",rare:"Hiếm",epic:"Sử thi",legend:"Huyền thoại",mythic:"Thần thoại"};
/* ----- BẪY 4 ĐOẠN CUNG quanh lâu đài (0.1.37) -----
   Mỗi bẫy chỉ chiếm phần cung giữa hai đường chữ thập, dừng
   trước mép đường và chừa một khoảng trống, không chiếm trọn
   1/4 vòng tròn; hình dạng thay đổi theo từng cấp. Không có
   vòng bẫy hiện sẵn, chỉ khi chọn thẻ bẫy mới hiện 4 hướng
   12h-3h, 3h-6h, 6h-9h, 9h-12h. Tối đa 4 bẫy một trận. Chọn
   lại thẻ cùng loại: đặt thêm góc mới khi chưa đủ 4, hoặc bấm
   vào đoạn cùng loại đã đặt để nâng cấp đoạn đó +25% sát
   thương/hiệu ứng mỗi cấp; bấm vào đoạn bẫy khác loại thì thay
   bằng bẫy mới cấp 1.
   Nguyên tắc (0.1.78, Ngài chốt): bẫy gây sát thương lâu dài
   khi quái đi qua, KHÔNG giữ quái kẹt tại bẫy: không choáng,
   không chậm nặng kéo dài. Số gốc cấp 1 (trước hệ số skill):
   Thời gian ảnh hưởng mọi bẫy (0.2.5, Ngài chốt): mặc định
   3 giây ở cấp 1, mỗi cấp bẫy +1 giây (cấp 5 = 7 giây).
   Băng 3 + rút máu băng 5/giây + chậm nhẹ 20%; Lửa 3 + đốt
   6/giây; Độc 3 + độc 5/giây + đốt 4 điểm giáp/lần (tối đa
   24); Sét 6 + giật lan 2 quái gần ở 60% + đốt điện 4/giây
   (không choáng); Ánh Sáng 4 + xóa buff (bùng 14 sát
   thương khi xóa được buff), nhịp 0,5 giây/lần khi đứng trong
   dải bẫy, hiệu ứng rút máu còn chạy tiếp sau khi quái qua.
   Bẫy hỗ trợ phòng thủ, không thay thế tháp/Tướng/chuột làm
   nguồn sát thương chính. Boss chịu chậm một nửa, đốt giáp tối
   đa 12 điểm. Bẫy đánh mọi quái như nhau. */
/* 0.1.102 (Ngài chốt): bẫy là hàng Hiếm: sát thương trực
   tiếp và đốt cố định tăng x3 so với 0.1.78; đốt theo thời
   gian mỗi giây lấy giá trị CAO HƠN giữa đốt cố định (dot)
   và đốt theo % máu tối đa của quái (pct, nhân trapMul theo
   cấp bẫy): quái máu thấp ăn đốt cố định, quái máu cao ăn
   đốt % máu. */
const TRAP_TYPES=[
 {id:"light",name:"Ánh Sáng",color:"#ffe27a",dark:"#b8860b",el:"holy",dmgType:"magic",dmg:10,dot:13,pct:0.0045,towerId:"light"},
 {id:"lightning",name:"Sét",color:"#c77dff",dark:"#6d28d9",el:"lightning",dmgType:"magic",dmg:15,dot:11,pct:0.0045,towerId:"tesla"},
 {id:"fire",name:"Lửa",color:"#ff7a3c",dark:"#c2410c",el:"fire",dmgType:"magic",dmg:8,dot:15,pct:0.0055,towerId:"flame"},
 {id:"poison",name:"Độc",color:"#57e389",dark:"#15803d",el:"nature",dmgType:"magic",dmg:8,dot:13,pct:0.0055,towerId:"venom"},
 {id:"ice",name:"Băng",color:"#6fd3ff",dark:"#0369a1",el:"ice",dmgType:"magic",dmg:8,dot:13,pct:0.0045,towerId:"frost"},
 {id:"wind",name:"Gió",color:"#7dd3fc",dark:"#0284c7",el:"wind",dmgType:"magic",dmg:9,dot:10,pct:0.004,towerId:"wind"},
 {id:"earth",name:"Tường Đất",color:"#f59e0b",dark:"#92400e",el:"nature",dmgType:"physical",dmg:6,dot:0,pct:0,towerId:"quake"},
 {id:"spikes",name:"Chông",color:"#fb7185",dark:"#9f1239",el:"nature",dmgType:"physical",dmg:11,dot:14,pct:0.005,towerId:"spear"},
];
const TRAP_TICK=0.5;
const TRAP_SECTORS=4; /* 4 hướng giữa hai đường, mỗi hướng một đoạn cung */
const TRAP_MAX_PLACED=4; /* tối đa 4 bẫy trong một trận */

