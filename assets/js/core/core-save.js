/* ============================================================
   01-core-save.js: Lõi: tiện ích dùng chung + lưu dữ liệu localStorage có phiên bản
   Game Tháp Nâng Cấp · module classic script, nạp theo thứ tự số
   ============================================================ */
"use strict";
/* Phiên bản game: đánh số từ 0.1.0, bản hiện tại 0.1.59.
   Bản sau tăng dần 0.1.60, 0.1.61... chỉ sửa đúng hằng số này,
   menu chính và Cài đặt tự hiện theo.
   0.1.51: nút cây bỏ số STT; Máu đỏ tươi pha trắng, Giáp xanh
   dương tươi pha trắng mọi vị trí; số hiện tại trắng, số cấp
   sau xanh lá; tooltip ngắn theo số gốc (100 -> 125), không
   còn "điểm %"; line mờ dưới tiêu đề và trên chi phí, chi phí
   vàng to hơn chữ tooltip thường 33%.
   0.1.52: gọi tháp phụ là "Tháp", lâu đài là "Lâu Đài"
   (tách biệt Tháp phụ và Lâu Đài); tooltip nút
   Máu + Giáp tách 2 dòng: Máu ghi % (0% -> 25%), Giáp ghi số
   cố định cộng thẳng (0 -> 100) cho toàn bộ tháp, Thường /
   Hiếm / Sử thi, Tướng và Lâu Đài; Giáp trong trận cộng đúng
   số cố định đó trên Giáp gốc chung, bỏ Giáp = 2/3 Máu riêng
   từng tháp/Tướng.
   0.1.53: scale Giáp cố định nút Toàn Bộ Tháp bỏ gấp đôi mỗi
   cấp (Lv10 51.200 quá lớn), đổi theo cùng đường cong % của
   nút Máu: 100/164/272/444/732/1.204/1.980/3.252/5.352/8.800;
   nút phân cấp Thường/Hiếm/Sử thi bằng một nửa:
   50/82/136/222/366/602/990/1.626/2.676/4.400. Tooltip và
   Giáp thật trong trận cùng đọc một bảng số này.
   0.1.54: Giáp cố định nút Toàn Bộ Tháp chốt Fibonacci
   100-8.900 (Ngài chốt, để thiết kế các màn chơi sau: 4 màn
   cơ bản, màn 5 boss rush mỗi 30 giây 1 boss từ màn 1-4,
   phút thứ 3 boss cuối Quỷ Vương): Lv1-10 là
   100/200/300/500/800/1.300/2.100/3.400/5.500/8.900; nút
   phân cấp Thường/Hiếm/Sử thi bằng một nửa:
   50/100/150/250/400/650/1.050/1.700/2.750/4.450. Tooltip
   và Giáp thật trong trận cùng đọc một bảng số này.
   0.1.55: 18 chủng quái Pixel Grove 16-bit đồng dạng vào
   màn 1 (mở dần wave 1-5), số lượng quái x3, máu từng con
   24%, sát thương 20%, vàng/EXP tổng thể giữ như cũ (không
   phải con nào cũng rơi vàng). Đợt 30 giây: bầy tinh anh
   nhẹ 32/64/128 vòng vây hoặc 4-8 cổng dịch chuyển chia
   đều phương, có đội trưởng tinh anh thật. Thi thoảng quái
   khổng lồ hào quang vàng x3,5 rơi nhiều vàng/EXP + 1
   rương Hiếm trở lên. Quái viền hào quang đỏ/xanh lá/vàng
   theo loại; Tướng viền hào quang + vòng chân theo độ
   hiếm. Giữ nguyên 10 Tướng, chỉ sửa nhẹ Kiếm Sĩ/Khiên
   Binh/Kỵ Sĩ khác silhouette + tăng viền tối/tương phản.
   0.1.56: căn lại tâm Mục Sư: thân lệch phải 13px trong
   khung sprite (quyền trượng bên trái) làm vòng chân trông
   lệch trái; dịch neo sprite để vòng/bóng đúng dưới chân.
   0.1.57: tooltip nút phần trăm ghi đủ dấu % theo số gốc
   (100% -> 125%, Ngài chốt), thống nhất mọi nút phần trăm
   trong cây, bảng chỉ số và dòng phần trăm tooltip thẻ
   trong trận; vẫn không ghi "điểm %".
   0.1.58: giá nâng cấp chưa đủ tiền để màu cam hơi tối
   (Ngài chốt: xanh lá quá nổi bật): tooltip cây mọi tiền
   tệ và nhãn 50 vàng nút Lâu Đài; đủ tiền giữ nguyên màu.
   0.1.59: chỉ số/mốc viết nhiều dòng, mỗi cái một dòng riêng
   (Ngài chốt): mốc mũi tên nút 101 tách Lv4/Lv6/Lv8/Lv10
   thẳng cột tooltip và chỉ hiện mốc đã đạt (cấp 0-3 ẩn hết
   dòng mốc), rà tooltip cây + dòng chỉ số trên thẻ không còn
   dồn nhiều chỉ số một hàng; nút 101 đổi tên
   "Sát thương Lâu Đài (Cung)" mọi chỗ hiển thị. VFX: bỏ bốc
   ngẫu nhiên cả nhóm PVFX (nguồn vệt đất/khói nâu lem trên
   cỏ), mọi pool chọn lọc đúng ngữ cảnh từ PVFX Foundry CC0;
   cảnh nền bỏ khói/nước; vùng lửa/tĩnh điện/hố đen/bẫy băng
   và trạng thái chậm/điện/đóng băng dùng sprite PVFX thật;
   sửa 3 ID hiệu ứng sai tên nhóm trước đây không hiện.
   UI dùng element Tiny Swords thật (nút xanh/đỏ, ribbon,
   giấy cuộn, giấy tối viền vàng, bảng gỗ, thanh bar, con
   trỏ) cho menu/HUD/tooltip/thẻ/panel.
   0.1.67: nhạc nền tách khúc menu/trận/Boss/thắng trận.
   "Before the Siege" (Ngài gửi) cho menu chính + đầu
   trận/wave thường, cân -16,8 LUFS, loop 105 giây chồng mờ
   4,375 giây không khựng, menu nhỏ hơn trận, vào trận chạy
   tiếp cùng vị trí. Boss và jingle thắng trận khe riêng
   (tạm synth riêng, chờ file thay độc lập). Tuân thủ nút
   Nhạc nền + thanh âm lượng nhạc 0-10 mặc định 5, chỉ phát
   sau tương tác đầu tiên.
   0.1.68: Ngài chốt nhạc quá căng, hạ gain mọi khúc khoảng
   5 dB (menu 0,30 / trận 0,42 / Boss 0,45 / thắng 0,5),
   synth Boss + jingle thắng cũng nhẹ theo; mặc định thanh
   nhạc 5 nghe thư giãn, không át SFX.
   0.1.69: "Call to the Ramparts" (file thứ hai Ngài gửi,
   179,85 giây) làm nhạc trận chính wave 3 trở đi, cân
   -17,2 LUFS, loop 168 giây chồng mờ 8 giây, gain 0,40 nhẹ
   thanh mượt dài cho game indie chơi lâu; "Before the
   Siege" giữ menu + đầu trận wave 1-2 (gain 0,30/0,36),
   Boss/thắng trận vẫn khe riêng. Nạp sẵn bài trận từ menu
   để chuyển khúc wave 3 liền mạch.
   0.1.70: sửa dứt điểm font không đổi trên máy Ngài (khôi
   phục tên file font cũ 056-UVNChimBien-R-NguyeZ.* cho HTML
   trong cache, tên mới uvn-chim-bien-0170.*, áp Chim Biển
   toàn bộ chữ UI, JS kiểm chứng + nạp lại font dự phòng);
   "Cobblestone Sun" (Ngài gửi, 120,37 giây) làm nhạc menu
   chính nhẹ thanh mượt, cân khoảng -17,3 LUFS, cắt 118
   giây, loop 110 giây chồng mờ 8 giây, gain 0,30; "Before
   the Siege" giữ đầu trận wave 1-2, "Call to the Ramparts"
   trận chính wave 3+.
   0.1.71: Ngài vẫn thấy font menu không đổi -> nhúng thẳng
   UVN Chim Biển base64 vào CSS index.html, family duy nhất
   UVNChimBienNguyeZ0171, bỏ hoàn toàn file font ngoài/cache;
   menu chỉ định thẳng family nhúng; canvas/skilltree dùng
   cùng family mới.
   0.1.72: sát thương chuột làm lại 5 nút Bậc 1-5 ứng 5 màn
   (004/215/313/416/011, cổng 3 nút Lv3/5/7/9, bảng số trong
   skilltree.js + tab Sheet "Sát thương chuột"); giảm sát
   thương/đòn (gốc 15), tốc độ chuột nút 005 dùng chung mọi
   Bậc 10 cấp đắt, nhịp 2,0 -> 5,0 đòn/giây; nhãn phiên
   bản gọn "v0.1.72" canh giữa banner mọi nơi hiện phiên bản.
   0.1.73: giảm đúng 20% lượng quái thường trước giây 30
   (khoảng thả dài 1/0,8 lần, nhịp đầu 0,4 -> 0,5 giây);
   từ giây 30 trở đi mọi nhịp/số lượng giữ nguyên như cũ;
   banner phiên bản canh giữa menu, chữ canh giữa trục dọc.
   0.1.74: vẽ lại map trận: bỏ tranh nền cây to/đá lớn che
   tầm nhìn, nền cỏ sáng sạch vẽ sẵn, trang trí thấp (ao nhỏ,
   bụi, đá nhỏ) chỉ ở góc/rìa, sân/đường đối xứng và Lâu Đài
   giữa vòng gạch giữ nguyên; menu giữ tranh nền cũ.
   0.1.75: BẢN VÁ ĐỘ KHÓ (Ngài chốt, trận thật v0.1.74 thua
   103 giây wave 7, giết 769, vàng 839, Lâu Đài đầy máu tới
   giây 101 rồi sụp): máu quái thường x2,3, sát thương x2,2
   (trước x1,3/x1,25); Lâu Đài + tháp bỏ Giáp gốc (200/300),
   mặc định không lớp Giáp, chỉ có Giáp khi nâng nút Giáp
   trong cây (105, 201+204/207/210), thanh/dòng Giáp ẩn khi
   Giáp = 0 mọi số liệu. Mục tiêu lần chơi đầu thua 30-45
   giây, cố lắm 75 giây đợt càn quét 2 ở giây 60: mô phỏng
   bot tươi 18 lượt chết 19,8-59 giây, trung vị 39 giây,
   12/18 lượt trong 30-45 giây, vàng 5-143/trận.
   Bỏ viền quái thường + tinh anh nhẹ (gỡ viền đỏ khỏi
   sprite + portrait), chỉ tinh anh thật viền xanh lá và
   khổng lồ viền vàng. Mobile bật tự mở rương khi lên cấp:
   rương tự mở khóa tương tác 2 giây tránh bấm nhầm.
   Tháp hết răng cưa máy tính bảng: vẽ tháp/Lâu Đài làm mịn
   chất lượng cao, canvas trận bỏ image-rendering pixelated.
   Nút mới 012 Thay Lòng Đổi Dạ (Chung, trên nút EXP):
   reroll chọn lại phần thưởng, mặc định 2 lượt/trận, 10
   cấp mỗi cấp +1, tối đa 12 lượt/trận, giá thang EXP/vàng
   333 -> 333.333 vàng; nút reroll + đếm lượt còn lại ngay
   màn chọn thẻ, rương giữ nguyên bậc khi reroll.
   0.1.76: quái x2 máu và x2 sát thương so với 0.1.75 (Ngài
   chốt): hệ số máu quái 2,3 -> 4,6, sát thương 2,2 -> 4,4
   tại spawnMonster, gồm quái thường/tinh anh nhẹ/tinh anh
   thật/khổng lồ/portal/bao vây/quái Boss gọi ra; kẹp sức
   bền khổng lồ 850-2.400 -> 1.700-4.800. Boss, tốc độ,
   EXP/vàng giữ nguyên.
   0.1.77: giảm máu quái 20% (hệ số 4,6 -> 3,68, kẹp
   khổng lồ 1.700-4.800 -> 1.360-3.840) và giảm sát
   thương quái 20% (hệ số 4,4 -> 3,52); Boss giữ nguyên.
   Số lượng quái trước phút 1
   giảm thêm 20% so với 0.1.76 (giây 0-30 còn 64% lượng
   gốc, giây 30-60 còn 80%, từ giây 60 giữ nguyên; đợt
   bầy giây 30: 32 -> 26 con, đợt giây 60 giữ 64);
   TẮT HẲN Thần Thông trong trận (ẩn thanh, phím
   1-5 không tung) chờ làm lại đúng chốt 23/12/2026: 3
   slot trang bị trước trận, màn 2 mở slot đầu, màn 4 tối
   đa 3, tầm 6 skill chọn 3. Nhánh cây 401-415 và cấp đã
   nâng giữ nguyên.
   0.1.78: SỬA THIẾT KẾ BẪY (Ngài chốt): bẫy gây sát thương
   lâu dài khi quái đi qua, không giữ quái kẹt vĩnh viễn tại
   bẫy. Bẫy Sét bỏ hẳn choáng (lỗi cũ choáng 0,5 giây mỗi
   nhịp bẫy 0,5 giây = quái đứng yên vĩnh viễn trong dải
   bẫy), đốt điện kéo dài 5-9 -> 8-12 giây. Bẫy Băng bỏ
   chậm nặng 40-60% trong 6-10 giây + chậm tốc độ đánh,
   chỉ còn chậm nhẹ 20-28% đúng 1 giây và thêm rút máu băng
   5/giây (theo hệ số) trong 8-12 giây còn chạy sau khi
   quái qua bẫy. Lửa/Độc/Ánh Sáng giữ nguyên số. Map trận:
   giảm mạnh mật độ cây/bụi/cỏ trang trí (vệt cỏ 240->60,
   đốm cỏ 1500->300, tuft cỏ 340->60, hoa 110->20, bụi rìa
   6->2, đá rìa 4->2); tranh nền menu cũng tỉa thưa mạnh
   cây/bụi/đá/rào ở rìa (bg-field-sparse.webp, tranh gốc giữ
   nguyên), giữ nguyên phong cách/màu cỏ/sân đá/ao góc hiện
   tại, tầm nhìn thoáng; không vẽ lại cảnh nền.
   0.1.79: giảm 20% số lượng quái, sát thương quái và tốc
   độ di chuyển quái (Ngài chốt). Sát thương: hệ số
   3,52 -> 2,816 tại spawnMonster, gồm quái thường/tinh
   anh nhẹ/tinh anh thật/khổng lồ/portal/bao vây/quái
   Boss gọi ra. Tốc độ di chuyển: hệ số mới 0,8 tại
   spawnMonster, mọi loại quái trên chậm đúng 20%.
   Số lượng: khoảng thả quái thường kéo dài 1/0,8 ở mọi
   mốc (giây 0-30 còn 51,2% lượng gốc, 30-60 còn 64%,
   từ 60 còn 80%); đợt bầy 30 giây 26/64/128 ->
   21/51/102 con (đội trưởng 1/1/3); nhịp quái thường
   pha Boss kéo dài 1/0,8; đàn Boss gọi ra và vòng quái
   biến hình giảm 20% làm tròn. Máu quái, Boss, EXP/vàng
   giữ nguyên như các lần vá trước.
   0.1.80: THU NHỎ cây/bụi trên map (Ngài chốt giảm mật độ
   cây hoặc thu nhỏ cây): bụi rìa map trận bán kính 32 -> 20
   và ép sát góc, cây trang trí hệ số 0,62 -> 0,42, bụi
   trang trí 0,85 -> 0,58. Mật độ cỏ/hoa, đá, ao góc, màu
   cỏ/sân đá và phong cách map giữ nguyên; không hoàn lại
   mật độ cây cỏ cũ, không vẽ lại cảnh nền.
   0.1.81: MAP TRẬN THEO MAP 4 (Ngài chọn Map 4, chốt như
   ảnh đó giảm size cây là ổn; dẹp toàn bộ cây to, đá to
   khỏi vùng chơi; cây chỉ ở các góc, gần trung tâm cây
   nhỏ): mặt cỏ là vùng giữa trống của Map 4
   (bg-map4-grass.webp, cắt bỏ mọi cây/đá/ao nướng sẵn),
   ao nhỏ góc trên-trái/dưới-phải như Map 4, mỗi góc một
   cây to nhất nhưng đã giảm size (bán kính tán tối đa 64,
   điện thoại 38), dọc chéo về tâm cây còn 52% rồi 30%
   ngoài sân/ngoài đường, giữa trống; bỏ hẳn đá trang trí
   khỏi map trận. Sân/đường/Lâu Đài, mật độ cỏ/hoa vụn và
   mọi chỉ số giữ nguyên.
   0.1.82: OPTION CHỈNH XA GẦN CHO CẢ MÁY TÍNH (Ngài hỏi tại
   sao không có): trước đây hàng Gần/Cân bằng/Xa chỉ hiện
   trên điện thoại, máy tính bị ẩn hẳn và góc nhìn khóa 1:1.
   Nay Cài đặt luôn có hàng "Chỉnh xa gần" ở cả hai bản,
   áp dụng ngay kể cả giữa trận, và lăn chuột trong trận
   cũng chỉnh được (lên gần, xuống xa). Mặc định Cân bằng
   giữ nguyên góc nhìn cũ ở cả máy tính lẫn điện thoại.
   0.1.83: 10 ẢNH NỀN MAP TRẬN RANDOM MỖI TRẬN (Ngài chốt):
   10 ảnh Ngài duyệt tối ưu 1600x900 WebP q72, tổng
   1.793.396 byte (gốc 10.056.138 byte, giảm 82%), nằm ở
   assets/maps/map-01..10.webp. Bắt đầu trận random đúng
   1 ảnh và chỉ tải ảnh được chọn, 9 ảnh còn lại không tải.
   Bỏ lớp cây/ao/hoa vẽ chồng của 0.1.81 vì ảnh đã có sẵn
   cây nhỏ ở góc, hoa, cỏ nhỏ, sông/ngòi/ao; sân đá, đường
   chữ thập, Lâu Đài và mọi chỉ số giữ nguyên.
   0.1.84: CÂY KỸ NĂNG FULL MÀN HÌNH + BANNER VẼ LẠI + ĐA
   NGÔN NGỮ TẬP TRUNG CHUẨN GODOT (Ngài chốt): nguyên phần
   cây kỹ năng phủ kín màn hình, nền cây là ảnh giả giấy
   trung cổ (assets/tree-bg-parchment.webp, tối ưu 1600x900,
   hoa văn góc đơn giản, rõ sợi giấy) hiển thị full khung
   viền và phủ đen 45% cho sáng, banner
   Chơi Thua Vào Đây vẽ lại thành banner vải treo thanh gỗ,
   tiền tệ/nút bấm nổi trên nền. Toàn bộ text hiển thị tập
   trung một bảng dịch duy nhất assets/js/core/i18n.js đúng
   định dạng CSV dịch của Godot (keys,vi,en), tr() + khóa
   dịch, chọn Tiếng Việt/English trong Cài đặt áp dụng ngay
   và lưu lại; chữ không ghi vào hình.
   0.1.85: THAY NỀN GIẢ GIẤY HOA VĂN GÓC HÌNH HỌC (Ngài chốt):
   bỏ ảnh hoa văn cong/mảnh trước đó, dùng đúng ảnh Ngài duyệt
   (assets/tree-bg-parchment-geo.webp, 1920x1080) phủ kín full
   màn hình cây kỹ năng kiểu 9-slice/nine-patch: góc giữ
   nguyên tỉ lệ không biến dạng khi co giãn màn hình, chỉ
   cạnh/giữa giãn, phủ đen 45%. Banner/nút cây làm
   lại CHỈ bằng tài nguyên Tiny Swords có sẵn trong assets/ui
   (ribbon-blue, btn-square/round blue/red/pressed,
   ribbon-small-blue, icon-back/icon-play), bỏ banner vải tự
   vẽ SVG và khung nút tự chế trên canvas.
   0.1.86: NỀN CÂY GIẤY KEM ẤM SÁNG (Ngài chốt): lớp phủ đen
   trên ảnh giấy giảm 45% xuống 22%, mặt giấy kem ấm và
   sợi/vân giấy hiện rõ, hết tông ô-liu xám đục; tooltip cây
   dùng giấy kem sáng cùng tông nền, chữ/chi phí bản đậm
   tương phản rõ. Hoa văn góc, nút, icon, banner giữ nguyên.
   0.1.87 (Ngài chốt, gom một đợt): (1) tỉ lệ rơi vàng màn 1
   tối thiểu 25% mọi quái thường + bù vàng đầu trận theo mốc
   giây 8/16/24/29 để sống tới giây 29 là đã nhận tối thiểu
   100 vàng trước giây 30; (2) quái màn 1 máu/sát thương/tốc
   độ giảm tiếp 20% (Boss giữ nguyên), tốc đánh chuột gốc
   2,0 -> 1,6 đòn/giây, bảng nút 005 nhân 0,8 (tối đa 4,0);
   (3) cung Lâu Đài gốc sát thương 12 -> 60 (1 hit chết quái
   nhỏ 30 giây đầu chưa nâng cây), tốc bắn cấp 0 đúng
   1,5 đòn/giây, mọi hiển thị tốc đánh tính đòn/giây;
   (4) nút mới 013 An Ủi Bậc 1 ra từ 009 Vàng Quái Rơi, 5 cấp
   giá 99/299/599/999/1999 vàng, sống qua 30 giây mỗi lần
   chơi nhận 19/49/99/219/399 vàng; (6) bỏ banner/ribbon dưới
   nút cây, nhãn xám nâu chữ trắng/xanh lá sát icon nút;
   (7) nút đủ tài nguyên nâng sáng rực viền vàng, chưa đủ để
   bình thường; CẤM nền sáng viết chữ: mọi bề mặt chứa chữ
   (tooltip cây, thẻ, bảng chỉ số, hộp thoại, nhãn) nền tối
   chữ sáng tương phản rõ, nền cây phía sau nút giữ nguyên.
   0.1.88 (Ngài chốt phạm vi): cấm nền sáng viết chữ CHỈ ở
   cây kỹ năng: tooltip/nhãn trong cây giữ nền tối chữ
   sáng; ngoài cây khôi phục nguyên trạng trước 0.1.87, thẻ
   card sáng như Ngài đã chốt, tuyệt đối không sửa card.
   Cân bằng 0.1.87 giữ nguyên toàn bộ.
   0.1.89 (Ngài chốt): (1) nhãn tooltip "Mũi/lượt" đổi thành
   "Số mũi tên", rà toàn bộ text viết tắt tương tự viết rõ
   nghĩa (ST -> Sát thương, Slot -> Số ô, Lượt/trận -> Số
   lượt chọn lại mỗi trận, AOE -> diện rộng, kill -> quái đã
   hạ...), thẻ card giữ nguyên; (2) vị trí 64 nút cây kỹ năng
   xếp lại theo sơ đồ Ngài gửi (Untitled_Diagram.json), nút 001 EXP Nhận Được Max
   Lv10 đầy đủ, đường treo nối 102 -> 104, trục Lâu Đài
   107 -> 101 -> 102 -> 104, 3 cặp 101 -> 103, 102 -> 105,
   104 -> 106; tọa độ mọi nút đúng file drawio chính thức
   cay-ky-nang-chinh-xac.drawio áp tỉ lệ đồng nhất 480/270,
   không tự xếp lại; khu Vàng/EXP/Sát Thương Chuột/Nam Châm
   hình vuông cạnh 960, Nhân Phẩm đúng tâm, đường chính lên
   480 rồi rẽ trái 960 không đâm thẳng Nhân Phẩm; (3) tốc đánh
   chuột giảm lại: cấp đầu 1,25 đòn/giây (từ 1,6), bảng nút
   005 nhân tỉ lệ 1,25/1,6, tối đa 3,125 đòn/giây.
   0.1.90 (Ngài chốt): đưa 10 tháp bậc 1 (cấp 1-4), 10 tháp
   bậc 2 (cấp 5-9, cao to hơn bậc 1) và 10 tháp bậc 3 (cấp
   10, cao hơn bậc 2, hào quang) vào game, cắt từ đúng 3 bảng
   ảnh Ngài duyệt, tách nền trong suốt, WebP tối ưu.
   0.1.91 (Ngài chốt): cảnh menu/màn hình chờ tiến hoá theo
   TỔNG vàng tích lũy toàn bộ các lần chơi, kể cả vàng đã
   tiêu, lưu bền trong save (lifetimeGoldEarned). Chưa đủ
   9.999 vàng: 3 tháp bậc 1 + 1 tháp bậc 2, Tướng 5 bậc 1 +
   1 bậc 2. Đủ 9.999: 2 tháp bậc 1 + 1 bậc 2 + 1 bậc 3,
   Tướng 3 bậc 1 + 2 bậc 2 + 1 bậc 3. Đủ 100.000: 4 tháp
   bậc 3 và 6 Tướng bậc 3. Vàng thưởng cuối trận và vàng
   Gift Code cộng vào tổng tích lũy đúng một lần; tiền hoàn
   nâng cấp không đếm lại; Reset lần chơi đưa tổng về 0.
   0.1.92 (Ngài chốt): đưa 10 Tướng 3 bậc vào game: bậc 1
   Lv1-4 đơn giản, bậc 2 Lv5-9, bậc 3 Lv10+ hào quang rõ
   trong ảnh + hào quang lột xác trong trận; mỗi bậc sprite
   sheet animation đầy đủ idle/chạy/đánh/trúng đòn/chết ngã,
   kích thước tăng theo cấp đúng minionScale. RESET TIỀN CŨ:
   save cũ nạp bản này bị xóa sạch vàng, Linh Thạch, Mảnh Vỡ
   Tinh Thể và tổng vàng tích lũy về 0 đúng một lần, Gift
   Code nhận lại được; nâng cấp/cây kỹ năng/kỷ lục giữ nguyên.
   Animation tấn công riêng rõ ràng từng loại tháp ở cả
   bậc 1/2/3 (bậc cao biên độ và hạt nguyên tố mạnh hơn):
   Cung lao tới, Pháo giật lùi, Băng dâng tinh thể, Sét rung
   điện, Độc phồng sôi, Lửa bùng cao, Địa Chấn nhấc rồi
   nện, Hố Đen co xoáy, Ánh Sáng nghiêng chiếu tia, Hồi
   Phục bay lên tỏa dấu cộng; mọi chuyển động êm, tuyệt đối
   không nhấp nháy trắng.
   0.1.93: sửa lỗi nặng khôi phục tháp Ngài báo: tháp vỡ
   không còn ra thẻ tháp thường xây mới Lv1-2 ở bất kỳ
   rương/lượt chọn nào (kể cả thẻ cũ trong rương xếp hàng,
   thẻ nâng cấp bốc trước khi tháp vỡ, hủy đặt tháp hiện lại
   bộ thẻ cũ), chỉ dựng lại bằng thẻ khôi phục đúng bậc
   rương/Tháp Hồi Phục Lv10 đúng cấp xây lại; khôi phục
   xong dọn ngay danh sách vỡ, cờ chờ và gắn kết rương ở
   mọi đường dựng lại nên không còn hiện thẻ khôi phục của
   chính tháp đó; hết ô trống không hiện thẻ khôi phục,
   thẻ khôi phục nhiều tháp không vượt số ô trống; thẻ cũ
   gắn lần vỡ trước bị thay đúng bậc rương, hết thẻ thay
   thì bỏ thẻ chết, chọn thẻ khác khi thẻ khôi phục không
   hiện không bị tính bỏ qua; Tháp Hồi Phục Lv10 khôi phục
   đúng 30 giây như mô tả. Luật 0.1.46 giữ nguyên: đúng bậc
   rương mới khôi phục, bỏ qua giảm cấp + tỉ lệ xuất hiện. */
/* 0.1.94: rà soát toàn diện: chống cache JS/asset tháp+Tướng
   theo phiên bản (hết ảnh tháp cũ do cache), thẻ/sổ tay/báo cáo
   dùng đúng 30 ảnh tháp mới, chuẩn hoá kích thước/đế tháp và
   Tướng (Kỵ Sĩ không còn bé tẹo), chia spawn bầy đông theo
   khung hình hết đứng hình, RESET TIỀN đợt mới cho MỌI save
   chưa có cờ moneyReset094 kể cả save version 6.
   0.1.95 (Ngài chốt): màn hình chờ spawn quái cực đông và
   liên tục: đủ 18 chủng chạy khắp menu, đợt dâng thêm theo
   chu kỳ, tháp chờ bắn hạ rồi quái mới tràn vào thay thế;
   spawn chia theo khung hình, trần theo diện tích màn hình
   + cấp đồ họa và tự hạ khi khung hình chậm, không thêm chữ.
   RESET TOÀN BỘ TÀI NGUYÊN + CÂY KỸ NĂNG đúng một lần cho
   mọi save cũ (cờ fullReset095, SAVE_VERSION 8): vàng/Linh
   Thạch/Mảnh/tổng vàng tích lũy/Gift Code và mọi nâng cấp
   vĩnh viễn về 0/trống; chỉ giữ cài đặt, kỷ lục, số trận và
   lịch sử trận. Cảnh chờ không đụng trận thật/cân bằng.
   Lâu Đài càng nâng càng to và cao rõ rệt từng cấp (tổng cấp
   nhánh 101-107: khung 88x127 ở cấp 0 lên 155x239 ở cấp 61),
   đế neo tâm quảng trường, thanh máu/điểm bắn cung theo cỡ.
   Quét sạch alpha 30 ảnh Tướng + 30 ảnh tháp: xóa mảnh hàng
   bên dính, vệt đen/nền thừa chân đế, vá lỗ áo trắng Mục Sư,
   viền độ hiếm không rách; giữ nguyên kim cương tím Hố Đen và
   mọi chi tiết thiết kế/hào quang đã duyệt. Tướng bậc 1 thay
   bộ ảnh mới Ngài duyệt, cắt từng pixel, animation đủ 8 khung,
   thân đồng đều 86-96px, Kỵ Sĩ không bé. Credits dọn thừa:
   chỉ assets GitHub thật dùng (Pixel Grove), thêm tester
   Nguyễn Vũ Lam / Tạ Anh Kiệt hơn 100 giờ chơi.
   0.1.100 (Ngài chốt): Tướng Lv10 chắc chắn lột xác bậc 3 +
   nội tại ẩn x2 vàng/EXP khi kết liễu quái, không hiển thị
   trong game; tính theo đòn kết liễu, dưới Lv10 không có.
   0.1.101 (Ngài chốt): bộ skill Tướng Lv5/Lv10 đủ 10 Tướng
   (Sát Thủ phân bóng giả đỡ 2 đòn 50%/65%, chí mạng
   250%/350%, Lv10 né 25% + 4 ảnh chém chữ thập, mục tiêu
   1 trong 10 quái máu cao nhất) + thay toàn bộ 30 asset tháp
   bằng bộ Ngài tự cắt (towers_processed.zip), cân đối kích
   thước/neo đế theo bậc, WebP tối ưu. Không push GitHub. */
const GAME_VERSION="0.2.35";
/* 0.1.105 (Ngài chốt "12s" + "2s tối thiểu"): Tướng chết
   về Lâu Đài regen mặc định 12 giây (bỏ mức 20 giây); nút
   311 nhánh Tướng 5 cấp giá 149/499/2999/9999/36963 vàng,
   giảm đều 2 giây/cấp (10/8/6/4/2), nâng tối đa regen về
   tối thiểu 2 giây, sàn tuyệt đối 2 giây kể cả thẻ trận.
   v0.2.21: phẩm chất thẻ đơn vị mới theo đúng phân cấp,
   Mục Sư/Golem/Rồng Con Sử thi, không ép Thường.
   0.1.103 (Ngài chốt): phẩm chất thẻ thuộc về từng thẻ, rương
   chỉ quyết định phân phối + mức tăng cấp, không nhuộm mọi thẻ
   theo bậc rương; tiêu đề rương chữ trắng dời lên, chữ phẩm
   chất đúng màu to hơn 25%; nhãn góc thẻ chỉ chữ đơn giản,
   Huyền Thoại/Thần Thoại 2 dòng; Khiên Năng Lượng Hiếm tạo
   khiên Lâu Đài + toàn bộ tháp; scale cấp + scale cây + giá
   Tướng khoảng 75% tháp, tầm đánh scale 75% tay dài / 50%
   cận chiến; quái
   đánh Tướng chắn đường, Tướng chết về Lâu Đài regen đầy máu
   rồi ra lại; bỏ hẳn khái niệm quái bay/quái bộ. */
/* Phân giải đường dẫn ảnh (0.1.20): MỌI ảnh trong game đi qua
   assetURL. Bản Muse có thư mục assets/ nên trả nguyên đường dẫn.
   Bản xuất một file (GitHub Pages) không có thư mục assets/, trình
   đóng gói nhúng sẵn window.__ASSET_DATA__ (data URI của đủ 185
   ảnh game vẽ) và assetURL trả data URI tương ứng: thiếu bước này
   thì toàn bộ ảnh bản một file trống trơn (lỗi 0.1.19). */
function assetURL(path){
 const d=window.__ASSET_DATA__;
 if(d&&d[path])return d[path];
 /* 0.1.94 chống cache: ảnh tháp/Tướng từng bị trình duyệt giữ
    bản cũ cùng tên file nên tháp cũ vẫn hiện dù file đã thay;
    gắn phiên bản game vào URL để luôn nạp đúng bộ ảnh mới.
    Bản một file đi qua __ASSET_DATA__ ở trên, không dính query. */
 if(/^assets\/(towers|chars\/(hero|evo))\//.test(path))
  return path+(path.indexOf("?")>=0?"&":"?")+"v="+GAME_VERSION;
 return path;
}
/* đường dẫn đúng 30 ảnh tháp mới Ngài duyệt theo bậc cấp:
   Lv1-4 bậc 1, Lv5-9 bậc 2, Lv10+ bậc 3. Mọi thẻ/sổ tay/báo
   cáo dùng chung hàm này, không icon tháp cũ. */
function towerAssetPath(id,level){
 const lv=(level||1)>=10?"-lv10":(level||1)>=5?"-lv5":"";
 return "assets/towers/tower-"+id+lv+".webp";
}
/* =====================================================================
   GAME THÁP NÂNG CẤP: bản mẫu trình duyệt
   Kiến trúc data-driven: tháp phụ / tướng / skill / thẻ / quái / boss /
   nâng cấp vĩnh viễn / hiệu ứng đều khai báo dạng bảng dữ liệu.
   Thêm loại mới = thêm 1 mục dữ liệu (+ behavior nếu cần), không viết
   lại hệ thống. Save localStorage có số phiên bản (SAVE_VERSION).
   VFX: PVFX Foundry 1.4.0 (CC0): đủ 453 hiệu ứng, 23 nhóm, Lit+Strict,
   đóng gói atlas theo nhóm, tải lười theo nhóm + tải nền.
   ===================================================================== */
const $=id=>document.getElementById(id);
{if(document.fonts&&document.fonts.load){document.fonts.load('400 32px "UVNChimBienNguyeZ0171"','Đốt Thời Gian Chiến Tích');document.fonts.load('800 32px "UVNChimBienNguyeZ0171"','Đốt Thời Gian Chiến Tích');document.fonts.load('700 16px "Libertinus Sans"');}
 const mv=$("menuVersion");if(mv)mv.textContent="v"+GAME_VERSION;
 const sv=$("settingsVersion");if(sv)sv.textContent="v"+GAME_VERSION;}
const clamp=(v,a,b)=>v<a?a:v>b?b:v, lerp=(a,b,t)=>a+(b-a)*t;
const rand=(a,b)=>a+Math.random()*(b-a), irand=(a,b)=>Math.floor(rand(a,b+1));
const pick=a=>a[Math.floor(Math.random()*a.length)];
const dist2=(x1,y1,x2,y2)=>{const dx=x2-x1,dy=y2-y1;return dx*dx+dy*dy};
/* Mọi số người chơi nhìn thấy đều là số nguyên làm tròn LÊN.
   Công thức nâng cấp tính từng cấp trên giá trị nguyên đã cộng của
   cấp trước, không giữ phần lẻ để cộng dồn ở cấp sau. */
const ceilInt=n=>typeof n==="bigint"?n:Math.ceil(Number(n)||0);
const fmtT=s=>{s=Math.max(0,Math.ceil(Number(s)||0));
 return Math.floor(s/60)+":"+String(s%60).padStart(2,"0")};
/* định dạng số theo ngôn ngữ đang chọn (0.1.84):
   vi 1.000 · en 1,000: numberLocale() ở i18n.js */
const fmtN=n=>typeof n==="bigint"?n.toLocaleString(numberLocale())
 :Math.ceil(Number(n)||0).toLocaleString(numberLocale());
/* Chữ Máu/Giáp đồng nhất mọi vị trí hiển thị (0.1.51): Máu đỏ
   tươi pha trắng, Giáp xanh dương tươi pha trắng trên nền tối
   (.kw-hp/.kw-armor trong index.html, thẻ nền sáng có bản đậm).
   kwHTML() escape trước rồi mới bọc span, dùng cho mọi chuỗi
   chữ đưa vào innerHTML. */
const escHTML=s=>String(s).replace(/[&<>"']/g,
 c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const kwHTML=s=>escHTML(s)
 .replace(/Máu|máu|MÁU|\bHealth\b|\bhealth\b/g,
  m=>'<span class="kw-hp">'+m+"</span>")
 .replace(/Giáp|giáp|GIÁP|\bArmor\b|\barmor\b/g,
  m=>'<span class="kw-armor">'+m+"</span>");
/* cộng p% vào một số nguyên rồi làm tròn lên, bằng số học nguyên */
function addPercentInt(v,p){
 if(typeof v==="bigint"){
  const num=v*BigInt(100+p);
  return (num+99n)/100n;
 }
 return Math.floor((v*(100+p)+99)/100);
}
/* lấy percent% của một số nguyên, làm tròn lên */
function percentOfInt(v,percent){
 if(typeof v==="bigint"){
  const num=v*BigInt(Math.ceil(Number(percent)));
  return (num+99n)/100n;
 }
 if(typeof percent==="bigint"){
  const num=BigInt(Math.ceil(v))*percent;
  return Number((num+99n)/100n);
 }
 return Math.floor((v*percent+99)/100);
}
/* Sát thương chuột 0.1.72: 5 nút Bậc trong skilltree.js
   (MOUSE_TIER_VALS, gốc 25/đòn ở 2 đòn/giây, bảng giảm theo tốc độ rồi
   +25%/cấp, mỗi Bậc x3,5). Hàm +10% phẳng trần 40 cấp cũ
   đã bỏ hẳn, không còn nguồn sát thương chuột nào khác. */

/* ---------------- SAVE (có phiên bản) ----------------
   0.1.6: KHÔI PHỤC Linh Thạch (trước 0.1.40 gọi là Ngọc) và Đá Sức Mạnh (đổi tên thành Mảnh Vỡ
   Tinh Thể): hai tài nguyên NGOÀI trận. Trong trận chỉ có vàng
   (nâng cấp ngoài trận) và EXP (mở rương), tiền mặt bỏ vĩnh viễn.
   - Save trước 0.1.5 còn trường gems/stones: khôi phục nguyên
     số, stones đổi tên thành shards, không quy đổi, không mất.
   - Save 0.1.5 (version 4) đã quy đổi Linh Thạch/đá sang vàng và xóa
     hai trường: giữ nguyên số vàng đã quy đổi (giá trị không mất,
     không nhân đôi bằng cách cấp lại Linh Thạch/đá), gems/shards bắt
     đầu từ 0 và kiếm lại theo luật mới. Mọi nâng cấp đã mua bằng
     vàng ở 0.1.5 giữ nguyên. */
const CURRENCIES={
 coins:{name:"vàng",label:"VÀNG"},
 gems:{name:"Linh Thạch",label:"LINH THẠCH"},
 shards:{name:"Mảnh Vỡ Tinh Thể",label:"MẢNH VỠ TINH THỂ"},
};
const currencyName=c=>(CURRENCIES[c]||CURRENCIES.coins).name;
/* DEBUG 0.2.2: chỉ bật bằng ?debug=1, save test tách riêng
   hoàn toàn khỏi save người chơi thường. */
const DEBUG_MODE=typeof location!=="undefined"&&
 new URLSearchParams(location.search).get("debug")==="1";
const SAVE_KEY=DEBUG_MODE?"thap-nang-cap-save-debug"
 :"thap-nang-cap-save", SAVE_VERSION=9;
let save={version:SAVE_VERSION,coins:0,lifetimeGoldEarned:0,gems:0,shards:0,recordWave:0,recordStage:0,runs:0,
 meta:{},tree:{},workshop:{},labs:{done:{},queue:null},
 cards:{owned:{},equipped:[]},uw:{unlocked:{},levels:{}},tier:1,maxTier:1,skilltree:{},
 giftCodes:{},
 settings:{music:true,sfx:true,shake:true,chestInstant:false,chestAuto:false,
  mobileView:"balanced",graphics:"ram8",musicVol:5,sfxVol:5,
  uiScale:"default",language:"vi"}};
let saveMigrated=false,moneyJustReset=false;
try{const raw=localStorage.getItem(SAVE_KEY);if(raw){const s=JSON.parse(raw);
  if(s&&typeof s==="object"){save=Object.assign(save,s);save.settings=Object.assign({music:true,sfx:true,shake:true,chestInstant:false,chestAuto:false,mobileView:"balanced",graphics:"ram8",musicVol:5,sfxVol:5,uiScale:"default",language:"vi"},s.settings||{});
   /* cờ phần mở đầu cũ: xóa khỏi save cũ, phần còn lại giữ nguyên */
   if("introSeen" in save||"replayIntro" in save.settings)saveMigrated=true;
   delete save.introSeen;delete save.settings.replayIntro;
   /* ngôn ngữ (0.1.84): save cũ chưa có thì tiếng Việt,
      giá trị lạ quay về tiếng Việt */
   if(!["vi","en"].includes(save.settings.language))
    save.settings.language="vi";
   /* tầm nhìn mobile: save cũ chưa có trường này thì mặc định
      Cân bằng; giá trị lạ cũng quay về Cân bằng */
   if(!["near","balanced","far"].includes(save.settings.mobileView))
    save.settings.mobileView="balanced";
   if(!["potato","ram8","nasa"].includes(save.settings.graphics))
    save.settings.graphics="ram8";
   /* âm lượng nhạc/SFX 0-10 (0.1.47): save cũ chưa có thì
      mặc định 5 đúng âm lượng trước đây; giá trị lạ kẹp 0-10 */
   ["musicVol","sfxVol"].forEach(k=>{
    const v=Math.round(Number(save.settings[k]));
    save.settings[k]=Number.isFinite(v)?clamp(v,0,10):5;});
   if(!["small","s125","default","s175","large"].includes(save.settings.uiScale))
    save.settings.uiScale="default";
   save.meta=s.meta||{};save.tree=s.tree||{};save.workshop=s.workshop||{};
   save.labs=s.labs||{done:{},queue:null};save.cards=s.cards||{owned:{},equipped:[]};
   save.uw=s.uw||{unlocked:{},levels:{}};save.skilltree=s.skilltree||{};
   /* Gift Code đã nhận (mỗi mã 1 lần cho mỗi lần chơi);
      save cũ chưa có trường này thì chưa nhận mã nào */
   save.giftCodes=(s.giftCodes&&typeof s.giftCodes==="object"&&
    !Array.isArray(s.giftCodes))?s.giftCodes:{};
   if((s.version||1)<3){ /* save cũ: hoàn tiền cây/cộng điểm sang tiền vàng Xưởng */
    let refund=0;Object.values(save.meta).forEach(v=>refund+=(Number(v)||0)*30);
    Object.keys(save.tree).forEach(()=>refund+=200);
    save.coins=(save.coins||0)+refund;save.meta={};save.tree={};
   }
   /* khôi phục Linh Thạch + đá cũ (đổi tên Mảnh Vỡ Tinh Thể) nếu save
      còn hai trường này; save 0.1.5 không còn thì bắt đầu từ 0,
      vàng đã quy đổi ở 0.1.5 giữ nguyên, không cấp lại hai lần */
   if(s.gems!=null)save.gems=Math.max(0,Math.ceil(Number(s.gems)||0));
   else if(s.version==null||s.version<4)save.gems=0;
   else save.gems=Math.max(0,Math.ceil(Number(s.gems)||0));
   if(s.shards!=null)save.shards=Math.max(0,Math.ceil(Number(s.shards)||0));
   else if(s.stones!=null){save.shards=Math.max(0,Math.ceil(Number(s.stones)||0));
    saveMigrated=true}
   else save.shards=0;
   delete save.stones;
   /* RESET TOÀN BỘ 0.1.95 (Ngài chốt: "reset vàng là phải
      reset toàn bộ tài nguyên lẫn cây kỹ năng"): MỌI save
      chưa có cờ fullReset095: bất kể version và bất kể đã
      qua các đợt reset 0.1.92/0.1.94 hay chưa: đều bị xóa
      sạch đúng một lần ngay lúc nạp, trước mọi chuyển đổi
      cây cũ có thể hoàn tiền cộng ngược lại:
      - tài nguyên: vàng, Linh Thạch, Mảnh Vỡ Tinh Thể, tổng
        vàng tích lũy về 0; Gift Code trống, nhận lại được;
      - cây kỹ năng/nâng cấp vĩnh viễn: skilltree, meta,
        tree, workshop, labs, cards, uw về trống, tier và
        maxTier về 1; tree58=true để chuyển đổi cây 58 nút
        không dựng lại cấp/hoàn tiền từ tiến trình cũ.
      Chỉ giữ cài đặt, kỷ lục (recordWave/recordStage), số
      trận (runs) và lịch sử trận. Cờ ghi ngay xuống save
      nên nạp lại lần hai không reset phần mới kiếm được. */
   /* RESET TOÀN BỘ THÔNG SỐ NGƯỜI CHƠI 0.2.27 (Ngài chốt
      24/12/2026): mọi save chưa có cờ fullReset027 bị xóa
      sạch đúng một lần: vàng, Linh Thạch, Mảnh, tổng vàng
      tích lũy, Gift Code, cây kỹ năng và mọi nâng cấp vĩnh
      viễn, kỷ lục, số trận, bậc độ khó về 0/trống/1; lịch
      sử trận cũng xóa. Chỉ giữ cài đặt. Sau reset cấp lại
      49 vàng ban đầu như save mới. */
   if(!s.fullReset027){
    save.coins=0;save.gems=0;save.shards=0;
    save.lifetimeGoldEarned=0;save.giftCodes={};
    save.meta={};save.tree={};save.workshop={};
    save.labs={done:{},queue:null};
    save.cards={owned:{},equipped:[]};
    save.uw={unlocked:{},levels:{}};
    save.skilltree={};save.tier=1;save.maxTier=1;
    save.recordWave=0;save.recordStage=0;save.runs=0;
    save.tree58=true;
    save.moneyReset092=true;save.moneyReset094=true;
    save.fullReset0141=true;save.fullReset095=true;
    save.fullReset027=true;
    delete save.starterGold49;delete save.starterGold50;
    try{localStorage.removeItem(DEBUG_MODE
     ?"thap-nang-cap-run-logs-debug":"thap-nang-cap-run-logs")}catch(e3){}
    saveMigrated=true;moneyJustReset=true;
   }
   if(!s.fullReset095){
    save.coins=0;save.gems=0;save.shards=0;
    save.lifetimeGoldEarned=0;save.giftCodes={};
    save.meta={};save.tree={};save.workshop={};
    save.labs={done:{},queue:null};
    save.cards={owned:{},equipped:[]};
    save.uw={unlocked:{},levels:{}};
    save.skilltree={};save.tier=1;save.maxTier=1;
    save.tree58=true;
    save.moneyReset092=true;save.moneyReset094=true;
    save.fullReset0141=true;save.fullReset095=true;
    saveMigrated=true;moneyJustReset=true;
   }
  }
  save.version=SAVE_VERSION;
  /* tiền tệ/kỷ lục hỏng kiểu (chuỗi, object, NaN) phải về 0,
     không để NaN lan ra giao diện và lưu ngược vào save */
  const cleanNum=v=>Math.max(0,Math.ceil(Number(v)||0));
  save.coins=cleanNum(save.coins);
  /* TỔNG VÀNG TÍCH LŨY TOÀN BỘ CÁC LẦN CHƠI (0.1.91, Ngài
     chốt): đếm mọi vàng đã nhận kể cả đã tiêu hết, lưu bền
     để cảnh menu tiến hoá bậc 1 -> 2 -> 3 theo mốc 9.999 /
     100.000. Save cũ chưa có trường này: gieo mốc khởi đầu
     bằng số lớn nhất trong (vàng đang giữ, tổng vàng thưởng
     các trận còn lưu trong nhật ký trận, 10.000 nếu đã nhận
     Gift Code NguyeZ): không bịa số chính xác cho quá khứ
     không còn dữ liệu, nhưng người đã giàu không bị coi là
     người chơi lần đầu. Từ bản này mọi vàng nhận thêm đều
     cộng thẳng vào tổng, tiêu vàng không làm tổng giảm. */
  {const justReset=moneyJustReset;
   /* chỉ gieo mốc cho save thật cũ chưa từng có trường tổng
      vàng tích lũy; save đã có trường này (kể cả vừa reset
      0.1.95 về 0 rồi kiếm lại ít) giữ nguyên số đã lưu,
      tuyệt đối không gieo lại từ lịch sử trận/Gift Code cũ */
   const seedAllowed=!justReset&&s.lifetimeGoldEarned==null;
   let seed=seedAllowed?save.coins:0;
   if(seedAllowed){
    try{const logs=JSON.parse(
      localStorage.getItem(DEBUG_MODE?"thap-nang-cap-run-logs-debug":"thap-nang-cap-run-logs")||"[]");
     if(Array.isArray(logs))seed=Math.max(seed,
      logs.reduce((a,l)=>a+cleanNum(l&&l.coinsEarned),0));
    }catch(e2){}
    if(save.giftCodes&&save.giftCodes.nguyez)
     seed=Math.max(seed,10000);
   }
   const before=save.lifetimeGoldEarned;
   save.lifetimeGoldEarned=justReset?0:Math.max(
    cleanNum(save.lifetimeGoldEarned),seed);
   if(save.lifetimeGoldEarned!==before)saveMigrated=true;}
  save.gems=cleanNum(save.gems);
  save.shards=cleanNum(save.shards);
  save.recordWave=cleanNum(save.recordWave);
  save.recordStage=cleanNum(save.recordStage);
  save.runs=cleanNum(save.runs);
  save.tier=Math.max(1,cleanNum(save.tier));
  save.maxTier=Math.max(save.tier,cleanNum(save.maxTier));
}}catch(e){}
/* 0.2.2 (Ngài chốt qua Mú): save mới được cho sẵn 49 vàng
   đúng một lần (đổi từ 50; giá mở nút Lâu Đài 107 vẫn 50).
   Save cũ đã nhận 50 / đã mở 107 không bị trừ, không cấp lại;
   nạp lại không cộng lặp. */
if(!save.starterGold50&&!save.starterGold49){
 if(!((save.skilltree||{}).n107>=1))save.coins=(save.coins||0)+49;
 save.starterGold49=true;save.starterGold50=true;saveMigrated=true;
}
/* ghi ngay save đã đổi tên đá -> mảnh để lần nạp sau không xử lý lại */
if(saveMigrated)persist();
function persist(){try{localStorage.setItem(SAVE_KEY,JSON.stringify(save))}catch(e){}}
/* cộng vàng mới nhận vào tổng tích lũy toàn bộ các lần chơi
   (0.1.91): chỉ gọi ở nguồn vàng MỚI (thưởng cuối trận, Gift
   Code), không gọi khi hoàn tiền nâng cấp vì vàng đó đã được
   đếm lúc nhận lần đầu. Không tự persist: nơi gọi đã lưu. */
function addLifetimeGold(amount){
 const n=Math.max(0,Math.ceil(Number(amount)||0));
 save.lifetimeGoldEarned=Math.max(0,
  Math.ceil(Number(save.lifetimeGoldEarned)||0))+n;
 return save.lifetimeGoldEarned;
}
function lifetimeGoldTotal(){
 return Math.max(0,Math.ceil(Number(save.lifetimeGoldEarned)||0));
}
/* Đồ họa 3 cấp (0.1.26): Củ Khoai Tây nhẹ nhất (DPR trần 1,
   ít hiệu ứng, không rung màn hình) · Máy tính RAM 8Gb cân bằng
   như cũ (DPR trần 2, tự hạ khi FPS thấp) · Siêu Máy Tính Nasa
   nét tối đa (DPR trần 3, nhiều hiệu ứng, không tự hạ DPR). */
const GRAPHICS_LEVELS={
 potato:{name:"Củ Khoai Tây",dprCap:1,fxMax:60,shake:false,adapt:true},
 ram8:{name:"Máy tính RAM 8Gb",dprCap:2,fxMax:200,shake:true,adapt:true},
 nasa:{name:"Siêu Máy Tính Nasa",dprCap:3,fxMax:320,shake:true,adapt:false}};
function graphicsKey(){
 const k=save&&save.settings&&save.settings.graphics;
 return GRAPHICS_LEVELS[k]?k:"ram8";
}
function graphicsLevel(){return GRAPHICS_LEVELS[graphicsKey()]}



/* TỈ LỆ UI TRONG TRẬN BẢN PC (0.1.47, Ngài chốt): mặc định
   150% kích cỡ cũ cho thanh trên, DPS, nút pause và mọi bảng
   trong trận; Cài đặt chọn 100/125/150/175/200% như tầm nhìn
   Gần/Cân bằng/Xa của mobile. Chỉ bản PC: layout mobile luôn
   về 1 để HUD điện thoại giữ nguyên. Màn chọn thẻ phóng cùng
   --hud-zoom trong CSS (0.2.29) để chữ thẻ/bảng thông số
   cùng tỉ lệ chữ HUD; menu ngoài trận không phóng. */
const UI_SCALE_FACTOR={small:1,s125:1.25,default:1.5,s175:1.75,large:2};
function uiScaleKey(){
 const k=save&&save.settings&&save.settings.uiScale;
 return UI_SCALE_FACTOR[k]?k:"default";
}
function uiScaleFactor(){return UI_SCALE_FACTOR[uiScaleKey()]}
function applyUiScale(){
 const mobile=typeof isMobileLayout==="function"&&isMobileLayout();
 document.documentElement.style.setProperty("--hud-zoom",
  String(mobile?uiScaleFactor()/1.5:uiScaleFactor()));
}
