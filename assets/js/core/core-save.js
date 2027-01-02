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
   trong ảnh + hào quang Tiến hoá trong trận; mỗi bậc sprite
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
   0.1.100 (Ngài chốt): Tướng Lv10 chắc chắn Tiến hoá +
   nội tại ẩn x2 vàng/EXP khi kết liễu quái, không hiển thị
   trong game; tính theo đòn kết liễu, dưới Lv10 không có.
   0.1.101 (Ngài chốt): bộ skill Tướng Lv5/Lv10 đủ 10 Tướng
   (Sát Thủ phân bóng giả đỡ 2 đòn 50%/65%, chí mạng
   250%/350%, Lv10 né 25% + 4 ảnh chém chữ thập, mục tiêu
   1 trong 10 quái máu cao nhất) + thay toàn bộ 30 asset tháp
   bằng bộ Ngài tự cắt (towers_processed.zip), cân đối kích
   thước/neo đế theo bậc, WebP tối ưu. Không push GitHub. */
/* v0.2.42 (Ngài chốt 24/12/2026): bỏ mốc đổi hình Tướng/tháp ở Lv5;
   Lv1-9 dạng thường, Lv10 là Tiến hoá. Skill Lv5 giữ nguyên. */
/* v0.2.58 (Ngài chốt 25/12/2026): VFX đúng từng loại trong trận
   và màn hình chờ: Kiếm greatsword-sweep, Kỵ Sĩ heavy-cleave,
   Sát Thủ x-slash, Mục Sư ngẫu nhiên healing-circle/heal-plus/
   hp-restore-flash, Khiên Binh plasma-impact, Pháp Sư Băng đạn
   water-bolt-flight, Pháp Sư Lửa fireball-flight, Rồng
   fire-breath + vệt cháy fire-wall, Tháp Độc toxic-explosion +
   bãi độc fire-nova xanh, Tháp Lửa fire-nova, Hố Đen
   gravity-well khi đánh + shadow-cast/void-implosion khi nổ
   kết thúc, Ánh Sáng laser-beam kéo dài đúng tới mục tiêu,
   Cung arrow-impact theo đường đạn đạo + holy-lance-impact
   khi va chạm. */
/* v0.2.59 (Ngài chốt 25/12/2026): đổi chiêu Rồng Con thành
   thiên thạch fire/meteor-strike rơi ngay chân mục tiêu, nổ
   diện rộng nhỏ bán kính 48, sát thương gốc 32 lên 96, nhịp
   0,55 lên 1,6 giây; skill Lv5 gọi 3 viên, Lv10 gọi 5 viên.
   Áp dụng cả trong trận và màn hình chờ, bỏ phun lửa hình
   quạt, vệt cháy fire-wall và vòng lửa Lv10. */
/* v0.2.64: sửa đúng quy định rương/thẻ Ngài chốt. Rương có
   rank thật hiển thị từ lúc xuất hiện, thẻ chỉ bốc lúc mở từ
   pool Thường tới rank rương, gán ít nhất 1 thẻ đúng rank,
   2 thẻ còn lại ngẫu nhiên theo tỉ lệ/May Mắn, cấp cộng theo
   bậc gán. Lượt khởi đầu/trước Boss không phải rương nên
   không quay rank ẩn, không gán bậc, Tháp Pháo giữ Thường. */
/* v0.2.66: sửa cụm lỗi chiến đấu (trần tinh anh 1-3=16, bẫy
   Boss nhân hệ số màn, Bẫy Băng chậm đúng 1s, tách chí mạng
   chuột 006), cụm Tháp/Thẻ (Ánh Sáng <Lv5 đơn mục tiêu, Hồi
   Phục không tự mở khiên, Hố Đen giữ khoảng cách & tăng thời
   lượng Lv5-10, chặn thẻ Thần Thông 4005/4138 và bỏ hệ số
   Thần Thông ở Bẫy/Sóng, thẻ sát thương tháp không cộng máu
   tháp), cụm Tiến trình/Bản đồ/Debug (continueStage đúng tháp
   & reset goldRun, nút quay lại Bản Đồ đúng ngữ cảnh, mây
   che trên tàu/cá, tắt hạt khi reducedMotion, ẩn debugApi ở
   bản thường), và UI (HUD hiện đúng mã tháp, màu sát thương
   Tháp Sét xanh-cam đúng luật, dòng gợi ý mobile ngang).
   0.2.67: sửa click/double-click tháp trên Bản Đồ, nút quay lại
   và thống kê cộng dồn bằng icon + dấu check hoàn thành; giữ
   con trỏ khi tạm dừng/mở Cài Đặt; hỗ trợ nhạc nền & PVFX khi
   mở file://; chuẩn hóa thẻ chọn (bỏ Lv lẻ và dòng thừa);
   cân chỉnh kích cỡ Tướng, cân bằng sát thương Tháp Băng/Chấn,
   đường đi quái thẳng hơn, AI Tướng cơ động hơn, máu rương
   bản đồ theo bậc, sửa banner rương khổng lồ {tier}.
   0.2.68: thêm 2 Boss Tiny Swords cho màn 1-2 (Chiến Tướng
   Giáp Đỏ) & 1-3 (Quỷ Vương Thuốc Nổ) kèm kỹ năng riêng,
   tách 48 sprite riêng cho 12 quái màn 1-2/1-3; sửa lỗi đứng
   sát thương chuột Lv1->Lv2 nút 215 (105->112) & 313
   (4508->4760) và bỏ +20% máu tháp thừa ở towerHpPctFor;
   tối ưu FPS (gộp orb Nam Châm, bỏ shadowBlur, gom font text,
   hạn chế ctx.filter PVFX); thanh icon nâng cấp #permBar gọn
   5 icon/hàng.
   0.2.69: sửa cardGainForTier theo chênh lệch bậc gốc
   (Thường lên Hiếm +2 cấp, Sử Thi +3, Huyền Thoại +4, Thần
   Thoại +5); sửa mất nền thẻ Thần Thoại (.card.r-mythic dùng
   paper.png) và tách màu nắp rương Thần Thoại; Tháp Ánh Sáng
   đánh đa mục tiêu tăng theo cấp từ 3 (Lv1) lên 20 (Lv10).
   0.2.70: content Đá Đỏ (Boss 1-1/1-2/1-3 cho 1/1/2 đá, tinh
   anh màn 2+ tỉ lệ rớt), giá mở slot 213 Lv1 4999v/999lt/1đ;
   thêm 219 Khởi Công Kiên Cố, 220 Tự Phục Hồi Tháp (đầy máu
   hồi Giáp), 017 Rương Khởi Đầu (từ Nhân Phẩm Lv3) & 018 Phẩm
   Chất Rương Khởi Đầu, 019 An Ủi Linh Thạch Bậc 1; nhánh Tướng
   & Tháp chuẩn 3 trụ Thủ/Công/Tốc, giá Tháp theo tier 1x/1.5x/
   2.25x; Sát Thương Chuột 004 lên 30 cấp (Lv30=11.000); xóa
   sạch chữ cơ chế nội bộ khỏi UI; giftcode nguyez100k; cập
   nhật skill-preview.html xem Skill Chuột + Tướng/Tháp Lv5-10.
   0.2.71: nâng kích thước Tướng (Lv5 to hơn quái, Lv10 ≈ 3/4
   tháp kèm hào quang tiến hóa); sửa lỗi #permBar đè Cây Kỹ
   Năng sau trận; tăng +30% tổng thể vàng & chia bậc 1-1/1-2/
   1-3; Linh Thạch chuẩn tỉ lệ 15:1; ghi Bậc vào tên nút.
   0.2.72: sửa hướng bay & sprite mũi tên; căn giữa intro Boss,
   Tiến hoá Lv10 & thêm intro Quái Tinh Anh Đặc Cấp; tăng máu
   Lâu Đài 450 & độ bền Tháp phụ; buff Kiếm Sĩ/Kỵ Sĩ; tài nguyên
   1-3 > 1-2 > 1-1; AI Tướng cover tháp bị đánh; viền 7 màu thẻ
   Thần Thoại; HUD Tướng 0/4; thanh máu Boss đỏ x4 vạch 25%;
   AI Boss năng động & cân đối AOE dậm.
   0.2.73: Lịch Sử Cập Nhật khi bấm nút phiên bản; cân bằng giá
   Mở Slot Tháp (3->4 gap 4 đá đỏ + vàng + linh thạch); VFX
   Thiên định Kiếm đường chém liền mạch toàn map & Thiên Thủ có
   cú lực chậm; tách nền sạch 14/30 ảnh Tướng & tăng cỡ Tướng;
   tối ưu bảng DPS; máu gốc Lâu Đài 1.000; sửa đạn AOE Boss văng
   xuyên trụ; Boss 1-2/1-3 5 phase & thưởng Đá Đỏ từng phase.
   0.2.74: sửa dứt điểm máu gốc Lâu Đài 1.000 trong statValueAt;
   tăng cỡ chữ bảng Lịch Sử Cập Nhật, làm dạng click xổ ra và
   sửa lỗi nút COMMON_BACK.
   0.2.75: hệ thống 3 Slot Save góc trên phải Menu (chuyển save
   cũ vào Slot 3, tự đặt tên hoặc dùng mốc thời gian); bán tháp
   khi tạm dừng tính theo % máu & chữ chạy tip/trick; sửa & đổi
   tên Trụ Tiên Phong (tách khỏi Tháp Cung mở đầu); buff các
   tháp Sử Thi; cân bằng độ khó Map 1 (~1h phá đảo); thống kê
   Chiến Tích theo từng màn/tháp; sửa chớp ảnh cũ intro quái;
   tối ưu nén WebP bản đồ & tải trước; thêm demo skill Tháp
   Ánh Sáng vào skill-preview.html.
   0.2.76: đưa mini-game Bầu Cua nhà cái Mèo NguyeZ vào Cây Kỹ
   Năng (nút vuông đồng bộ cao hơn Lâu Đài 2 tầng, mở khi tổng
   vàng tích lũy >= 30.000); 3 viên xí ngầu 3D 6 mặt xoay 3-5s
   ngẫu nhiên dừng lệch nhịp; hỗ trợ Vàng & Linh Thạch, nút
   Lắc tiếp giữ nguyên mức cược, nút thoát "Bạn sợ à?" & bấm
   ngoài nền; 2 icon Chibi tròn Rồng/Golem + cắt sạch viền lem
   6 sprite Rồng/Golem trong game; sửa 3 Slot Save thành 1 icon
   đĩa lưu mở popup và sửa triệt để lỗi dính dữ liệu khi chuyển
   giữa Slot cũ và Slot mới.
   0.2.77: ra mắt Map 2 — Sa Mạc Gió Cát (2-1, 2-2, 2-3): 10 ảnh
   nền trận Sa Mạc, 18 quái mới (có quái chui cát & 5 quái đánh
   xa), 3 Boss mới 5 Phase (Bọ Cạp Chúa Cát Độc, Pharaoh Bão Cát,
   Leviathan Cát), 8 cơ chế môi trường (Bão Cát, Chui Cát, Cát
   Lún, Sương Mù Cát, Ốc Đảo Ảo Ảnh, Gió Đổi Hướng, Giáp Cát,
   tài nguyên 1.3-1.8x) + Ụ Cát/Cổng Cát buff Giáp Cát càng về
   sau càng trâu; reset toàn bộ save cũ 1 lần (giữ cài đặt).
   0.2.78: môi trường Map 2 Sa Mạc ảnh hưởng trực tiếp chỉ số
   Tháp & Tướng (Băng/Cung/Pháo -20% dmg & tốc đánh; Địa Chấn
   +20% phạm vi; Lửa & Rồng +20% dmg; Golem/Rồng/Ánh Sáng/Hồi
   Phục miễn nhiễm; các đơn vị khác -20% phạm vi cộng dồn -20%
   trong Bão Cát); giảm tỉ lệ hiệu ứng chuột về max 10% (+2%/cấp)
   & bù x2 sát thương hiệu ứng; sửa triệt để lỗi rách hình VFX
   Thiên Thủ; nâng thang sát thương chuột 30 cấp (base 30, Lv10
   1.020 ngang trụ Lv10 ở Map 2) và x2 Phạm Vi Vòng Chuột. */
const GAME_VERSION="0.3.3";
/* Lịch sử cập nhật hiển thị khi bấm nút phiên bản (Menu / Cài Đặt).
   Mỗi lần push phiên bản mới luôn thêm 1 mục mới lên đầu kèm ngày giờ. */
const VERSION_CHANGELOG=[
 {version:"0.3.3",time:"01/01/2027 19:35",items:[
  "Tối ưu hệ thống gửi log về Drive (bỏ gửi lặp 10 phút; chỉ gửi sau khi kết thúc trận có dữ liệu mới, khử trùng theo mã thiết bị + nội dung, cooldown 3 phút, giới hạn 120KB/file và ghi đè đúng 1 file duy nhất mỗi thiết bị)",
  "Làm lại Sách Chiến Tích gọn bằng icon chỉ số (Quái, Tháp, Tướng chưa gặp hiện dấu ?; riêng Boss chỉ hiện Boss đã gặp) và thiết kế lại 17 Thành Tựu gắt hơn gắn với Nhiệm Vụ Phụ, tiến trình lâu dài và sự kiện đơn lẻ đáng nhớ",
  "Tăng độ trâu, sát thương và tốc đánh Boss Màn 1 (1-1, 1-2, 1-3) thêm ~12–14%; thêm màn hình Thắng Boss Lần Đầu + Rương Thưởng Phá Đảo riêng (mở rương xong mới qua tổng kết) và hướng dẫn Linh Vật Mèo chỉ vào nút Bản Đồ sau khi qua 1-1",
  "Sửa triệt để các lỗi từ báo cáo kiểm định: khóa vòng đời overlay Tiến hoá chống kẹt khi ảnh tải chậm, siết trường hợp biên Reroll / Cấm thẻ / Rương bản đồ giữ đúng rank, đổi tên Tháp Kỹ Thuật, thống nhất nguồn Đá Đỏ Map 2–3, giới hạn trần gọi quái Boss, giữ tầm nảy Tháp Ánh Sáng, chống đổi dấu kite Tướng và bảo vệ save hỏng khi chuyển slot",
  "Ghi nhận đợt cân bằng kinh tế, mật độ bầy quái (320→620) và đường cong Boss 9 màn, nâng nhánh Lâu Đài lên Lv20, chuẩn hóa chỉ số Cổ Vật (10%→35%) cùng luật Tam Hoa (+1★ / +2★) và tỉ lệ 3d6 (74,1%→16,2%)"
 ]},
 {version:"0.3.2",time:"01/01/2027 12:05",items:[
  "Ra mắt trọn bộ 3 Boss Map 3 phong cách Thủy Mặc Chibi: Băng Kiếm Tiên (3-1), Phù Thủy Băng Giá & Tượng Ma Nữ Tuyết triệu hồi Khôi Lỗi (3-2), Băng Long Cổ Đại hóa hình Băng Long Tuyết Nữ 2 pha phá trận (3-3) kèm kho hiệu ứng xé màn hình & thay đổi thiên địa 3–5 giây",
  "Tối ưu chiêu Thiên Định Kiếm gọn nét dễ nhìn, mượt FPS; bổ sung sprite thật cho Sói Thợ Săn, Lính Doanh Trại & Lính Xương; rương chiến đấu tự mở sau 10 giây nếu chưa mở; ẩn nguồn tìm Cổ Vật để giữ trải nghiệm khám phá ngẫu nhiên",
  "Thiết kế lại HUD chiến đấu 1 hàng gọn đồng nhất (khóa rộng ô DPS không nhấp nhô), Menu full màn hình chuẩn Mobile/Tablet, Chọn Thẻ 3 cột không cắt nửa, bảng Cộng Hưởng bỏ chữ dài sang thẻ chip trực quan, bảng Tổng Kết DPS co giãn gọn và đưa Nhiệm Vụ 3 block xuống cuối bảng",
  "Nâng nhánh Lâu Đài lên trần Lv20 kèm tăng đều giá các nút Cây Kỹ Năng đang quá rẻ; làm lại Khế Ước Mèo NguyeZ, toàn bộ bảng dạng list trên PC/Tablet thành lưới đa cột gọn và tối ưu tab Nâng Cấp Cổ Vật (bỏ lặp chữ, giảm nhẹ đều xác suất gieo 3 xí ngầu theo sao)",
  "Khắc phục triệt để lỗi mất dữ liệu lưu khi chuyển tab hoặc đầy bộ nhớ trình duyệt (tự dọn nhật ký cũ, đồng bộ đa tab tức thì và lưu tự động khi rời trang)"
 ]},
 {version:"0.3.1",time:"01/01/2027 02:05",items:[
  "Đại tu Hệ thống Cổ Vật Cổ Đại với giao diện 2 tab cố định (Trang Bị 4 Bệ Đá & Nâng Cấp 3 Xí Ngầu kiểu 777 có linh vật dẫn trò), kéo thả trực tiếp từng bệ, hiển thị đầy đủ chỉ số theo cấp sao và chuyển Cổ Vật Tiến Hoá Tháp/Tướng sang cộng +1 cấp khởi điểm (giữ trần Lv10)",
  "Sửa triệt để các lỗi chiến đấu quan trọng: vá lỗi 2 Chòi Băng chồng nhau buff quái vô hạn ở Map 3, kích hoạt lại hệ số vàng phút đầu màn 1-1, sửa 15 Khế Ước Mèo NguyeZ không bị mất hiệu lực khi chọn thẻ, kích hoạt đầy đủ Cổ Vật Lò Luyện Cộng Hưởng & Đồng Hồ Cát Ngược theo cấp sao",
  "Nâng cấp Tháp Doanh Trại (mỗi đợt xen kẽ đồng đều lính khiên, cung, kiếm theo đúng chỉ số 10% Tướng), sửa Tháp Giáo nhắm & phá chuẩn Ụ Cát Map 2 và Rãnh Băng / Chòi Băng Map 3, mở đủ trần 13 cấp cho nút Nhân Phẩm",
  "Cải thiện toàn diện HUD chiến đấu PC/Mobile (gộp thanh Máu/Khiên/EXP, bảng DPS ghi cấp, menu Tạm Dừng gọn thoáng, thanh nút Cây Kỹ Năng phủ ngang, xoay vòng ngẫu nhiên toàn bộ 18 bản nhạc nền) và làm mới dữ liệu lưu 1 lần (giữ nguyên cài đặt)"
 ]},
 {version:"0.2.89",time:"29/12/2026 19:33",items:[
  "Ra mắt Boss 2-1: Bọ Cạp Chúa Cát Độc theo phong cách Anime Cel-Shaded Chibi độ phân giải cao 256px (32 khung hoạt ảnh: Đứng / Đi bộ / Kẹp Càng Độc / Quất Đuôi Tia Độc, bật làm mịn nét anime sắc nét)",
  "Áp dụng bộ giao diện nút & banner True 3-Slice Pixel Art (hệ Teal) đồng bộ cho 100% nút bấm và 19 tiêu đề modal trên toàn game (Cài Đặt, HUD, Cây Kỹ Năng, Sới Xí Ngầu, Sách Chiến Tích, Cổ Vật, Nhiệm Vụ, Lên Cấp, Tổng Kết...)",
  "Đổi tên tùy chọn 'Chỉnh xa gần' thành 'Tầm nhìn' và reset sạch save cũ 1 lần để trải nghiệm bản cân bằng & giao diện mới"
 ]},
 {version:"0.2.88",time:"29/12/2026 13:47",items:[
  "Áp dụng bộ giao diện nút True 3-Slice Pixel Art đồng bộ hệ màu Teal (tự động nâng từ bộ Cơ Bản lên bộ Nâng Cao ở Menu chính sau khi qua 1-1; thay banner lá cờ cũ bằng Banner Thành Trì & Cuộn Giấy co giãn ngang; lớp phủ Grunge 10–20% & Vết Nứt 10–30% thở mượt 30 giây)",
  "Gom 3 mục Ô Lưu Dữ Liệu, Báo cáo trận đấu (kèm 1-Click Upload) và Reset lần chơi thành cụm 3 thẻ cân đối trong Cài Đặt",
  "Trụ Hố Đen: cầu hố đen vừa hút quái vừa di chuyển chậm rãi ngược hướng ra xa Lâu Đài để tránh tự bóp",
  "Nâng cấp màn hình chờ: Lâu Đài thăng đủ 5 hình thái & lớn dần tới 2x theo tiền/EXP hút vào trong ~30s rồi BÙM reset lặp vòng (vòng sáng đặt dưới chân theo tỉ lệ), quái đi lướt nhẹ lên HUD menu, Tướng tự tuần tra phạm vi gần",
  "Tối ưu CPU trong trận bằng AI LOD giãn nhịp cập nhật mục tiêu cho quái ở xa (>380px) và bỏ tạo mảng rác trong vòng lặp quái"
 ]},
 {version:"0.2.87",time:"29/12/2026 12:45",items:[
  "Cân bằng lại toàn bộ kinh tế Cây Kỹ Năng 63 nút & thưởng Đá Đỏ Boss (nâng đất đầu tư Lâu Đài & Tướng lên 15,3%)",
  "Chỉnh độ khó Map 3 mượt hơn (+20% từ 2-3 sang 3-1: 2.35 → 2.82 → 3.38 → 4.10) và cố định phá băng 5–7 đòn cho Trụ/Tướng, Rãnh Băng, Chòi Băng và Rương Đóng Băng",
  "Thêm nút cấm thẻ 'Tao nghỉ chơi với mày' (025, nối từ 012, tối đa 3 cấm/màn) lọc khỏi mọi lượt chọn thẻ (khởi đầu, rương, reroll, trước Boss)",
  "Ra mắt Hệ thống Nhiệm Vụ Phụ từng màn (35 nhiệm vụ, đủ 10 loại thử thách) kiểm chứng trực tiếp bằng log trận",
  "Khoá Hệ thống Cổ Vật chỉ mở khi sang Map 3; dời nút 3 Slot Save vào Cài Đặt và đổi tỉ lệ UI sang thanh trượt 5 mốc"
 ]},
 {version:"0.2.86",time:"28/12/2026 21:06",items:[
  "Hoàn thiện bộ 3 Boss Map 1 phong cách pixel siêu chibi 8 khung/động tác: Boss 1-2 Chiến Tướng Giáp Đỏ (Song Rìu + VFX cầu lửa đỏ) và Boss 1-3 Quỷ Vương Thuốc Nổ (2 Hình thái: Phase 1 Bom Đen → vỡ giáp lập tức thức tỉnh Phase 2 Hoàng Kim sừng dài sọc vàng & bom vàng)",
  "Nâng cấp AI & bộ chiêu Boss 1-3: giữ tầm xa ném bom parabol từ tay ném, chiêu Rải Bom AOE (3–4 quả) và Ulti Siêu Bom Địa Ngục kiểu Ziggs khóa cụm Tháp (không dính sát thương Lâu Đài chính)"
 ]},
 {version:"0.2.85",time:"28/12/2026 19:20",items:[
  "Sửa bầy quái màn hình chờ dồn nửa dưới (chọn ngẫu nhiên khi giảm bầy thay vì xóa nửa trên + cân bằng spawn 2 nửa màn hình)",
  "Màn hình chờ tự đổi ngẫu nhiên đội hình Tháp/Tướng và bản đồ nền (theo đúng map người chơi đã tới) ngay khi tải trang và mỗi 20 giây",
  "Tăng cỡ chữ & độ tương phản popup Khế Ước Mèo NguyeZ, thay dấu ✓/✕ thành +/- kèm icon hợp lý và nút 'Bỏ qua, chơi an toàn (nhát gan)'",
  "Làm mới hệ thống Gift Code và reset save cũ 1 lần trên toàn bộ 3 slot"
 ]},
 {version:"0.2.84",time:"28/12/2026 16:04",items:[
  "Cập nhật bộ nhận diện chính thức (Favicon, Icon, Logo Tháp Tháp Tháp) và làm mới dữ liệu lưu (reset save 1 lần trên toàn bộ 3 slot, giữ nguyên cài đặt âm thanh/đồ họa)"
 ]},
 {version:"0.2.83",time:"28/12/2026 13:36",items:[
  "Vẽ lại hoàn toàn Boss 1-1 (Hộ Vệ Cổng Cổ) phong cách pixel siêu chibi chuẩn nb3-pixel-craft với 4 dải 8 khung sắc nét (Đứng 8f, Đi 8f, Đánh thường 1 tay 8f, Skill 2 tụ lực 2 tay đập nổ đất 8f) + ảnh chân dung pixel mới đồng bộ toàn game",
  "Vá khẩn cấp lỗi đứng trận ở v0.2.82 (lỗi khởi tạo lưới không gian trong giao tranh)",
  "Chuẩn hoá màu phẩm chất Cổ Vật (Thường trắng/xám, Hiếm xanh lá) và bảo toàn chính xác tổng bể Máu/Giáp trong Đồng Cam Cộng Khổ (không trôi máu khi còn 1 HP, không cộng giáp ảo cho tháp 0 giáp)"
 ]},
 {version:"0.2.82",time:"28/12/2026 01:32",items:[
  "Thay mới toàn diện Boss 1-1 thành Hộ Vệ Cổng Cổ với 4 dải hoạt ảnh WebP thật (Đứng / Đi / Đập Phía Trước / Skill 2 Tụ Lực Búa Sấm 2 Tay) + ảnh chân dung mới sạch nền & sạch logo Gemini, đồng thời sửa triệt để lỗi Boss đi lùi",
  "Tính năng Khiêu Khích Quái (nút 024 nhánh Chung, 5 cấp): mở rộng trần tăng tốc độ & số lượng quái +20%..+100% (không tăng HP/DMG từng con) kèm bảng Bật/Tắt & chỉnh −/+ trực tiếp trên Bản Đồ và Cây Kỹ Năng",
  "Sách Chiến Tích thành nguồn buff vĩnh viễn: mỗi mốc Chiến Tích đã đạt cộng +1% Sát thương toàn đội (Chuột + Tháp + Tướng) và +1% Vàng thu được, hiển thị tổng buff ngay đầu sách",
  "Map 3 Đỉnh Tuyết Vĩnh Cửu — Rương Đóng Băng: rương bản đồ xuất hiện trong khối băng (5–8 đòn chuột phá băng tùy màn 3-1→3-3), giữ nguyên 100% màu bậc rương thật đã chốt từ đầu",
  "Khởi tạo Hệ thống Cổ Vật ngoài map với 3 Cổ Vật đầu tiên: Đồng Cam Cộng Khổ (sau 60s liên kết 2 Tháp +10% Máu/Giáp & dùng chung bể máu/giáp) và 2 Cổ Vật Tiến Hoá Sớm Tháp / Tướng",
  "Hoàn tất tối ưu Pha 1–3: thêm ngưỡng teleport-snap 160px + reset prevX/prevY chống vệt trượt 1 frame và gỡ toàn bộ 111 lệnh Math.hypot trong vòng lặp chiến đấu nóng"
 ]},
 {version:"0.2.81",time:"27/12/2026 23:50",items:[
  "4 cơ chế tương tác mới cho Map 3 (Đỉnh Tuyết): Đóng băng Tháp/Tướng (tối đa 3 đồng minh, chuột phá 5–10 hit), Đường Rãnh Băng 2 trụ rộng (buff giáp băng, còn 1 trụ tự tái tạo), Chòi Băng tiếp viện quái và Hố Suối Nước Nóng phun 10–15s bào giáp",
  "Hệ thống 19 bản nhạc nền đã master chuẩn -17 LUFS nối vòng mượt 8s: giữ Cobblestone Sun (Menu) & Before the Siege (Cây kỹ năng), xoay vòng không trùng lặp riêng cho Map 1 (6 bài), Map 2 (6 bài) và Map 3 (5 bài)",
  "Kích thước Boss tăng dần theo từng màn & đủ 5 Pha (Giã Gạo Vương 1.00x→2.15x tới Băng Long Cổ Đại 1.65x→3.55x kèm hào quang Pha 5), cân bằng mượt goldMul Map 2–3 (1.65→3.00) và Boss 2-1 (412.5K)",
  "Cải tổ nút Tăng Tốc Game (010) thành 5 cấp (1.0x → 1.5x, tốn Linh Thạch + 1/3/5/8/13 Đá Đỏ), sửa thanh cuộn Lịch sử cập nhật và reset sạch save cũ"
 ]},
 {version:"0.2.80",time:"27/12/2026 22:22",items:[
  "Tối ưu hiệu năng Pha 1 (Spatial Hash Grid 64x64px, Zero-Allocation): thay toàn bộ vòng quét quái ở Tháp, Tướng, đạn nổ, vùng AOE, chiêu chuột và tách quái (separateMonsters), tăng tốc truy vấn x2,5 lần và cắt rác bộ nhớ",
  "Tối ưu hiệu năng Pha 2 (Fixed-Step 30Hz + Nội suy vị trí): tách nhịp logic cố định 30Hz (giảm 50% tải CPU, chống xoắn ốc khi bật tốc x2/x4) kết hợp nội suy vị trí mượt ở 60/120/144 FPS",
  "Tối ưu hiệu năng Pha 3 (Render & GPU): thay Y-sort bằng 36 dải Bucket Y-Sort O(N) không tạo object rác mỗi frame, nén mảng xác chết tại chỗ và gỡ hoàn toàn ctx.filter gây đứng hình GPU 1–3s trên trình duyệt Windows",
  "Sửa triệt để lỗi ảnh vỡ khi giới thiệu Quái Tinh Anh Đặc Cấp và trong Chiến Tích → Quái đối với toàn bộ 30 chủng quái Map 2 Sa Mạc (d_*) & Map 3 Băng Tuyết (f_*)"
 ]},
 {version:"0.2.79",time:"27/12/2026 21:50",items:[
  "Ra mắt Map 3 — Đỉnh Tuyết Vĩnh Cửu (3-1, 3-2, 3-3) với 10 ảnh nền tuyết, 12 quái băng mới, 3 Boss 5 Phase (Yeti Băng Chúa, Phù Thủy Băng Giá, Băng Long Cổ Đại), ngược hệ Map 2 (Băng/Sét +20%, Lửa -20%) và Bão Tuyết đóng băng trụ (rê chuột phá băng)",
  "Kích hoạt hệ thống Thần Thông 3 ô (6 chiêu chủ động, phím 1–3, mở theo Map 1/2/3) với hiệu ứng đa đợt kéo dài 4–4,5 giây mãn nhãn và chặn 1-hit quét sạch bản đồ",
  "Thêm 4 Cộng Hưởng Đội Hình (Hỏa Ngục, Băng Sét, Tường Đồng, Thần Quang) và sự kiện Khế Ước Mèo NguyeZ ở Wave 4 & 8 (+25% Vàng/EXP, +18% ST Tháp, Săn Kho Báu)",
  "Cân bằng toàn diện Cây Kỹ Năng: giãn EXP (001), Vàng (009) và 4 nút lõi Toàn Bộ Tháp lên Lv20 (có điều kiện nhánh chéo & Đá Đỏ); bổ sung Linh Thạch từ Lv4+ cho mọi nút quan trọng (tỉ lệ toàn cây 15:1); thêm 4 nút Bậc 2 (020–023) chỉ mở sau khi max Bậc 1",
  "Cải tổ Nhân Phẩm (13 cấp danh hiệu không hiện số Lv), tách Tiến Hoá Sớm thành 2 nhánh Tháp (221) & Tướng (312) theo phẩm chất (Lv1 Thường, Lv2 Hiếm, Lv3 Sử Thi), thêm nút Tướng Khởi Đầu (314) + dấu − hoàn 100% tài nguyên cho 214 & 314, căn chỉnh toàn bộ 63 nút chuẩn ô lưới và đổi tên thành Phòng Thủ",
  "Cân bằng chiến đấu & hiệu năng: chặn lạm phát vàng Map 2, giảm gap Boss 1-3, tăng độ khó & số lượng đợt Quái Tinh Anh (rơi 1 rương/đợt), giảm -20% tầm đánh trụ, giảm -5% làm chậm Trụ Băng và vá đứng hình sóng băng, giảm âm lượng & spam SFX Tháp Hồi Phục, thêm log phát hiện giật khung hình (perfSpikes)",
  "Tối ưu giao diện: sửa tính năng Phá Huỷ Tháp (+10 vàng an ủi), gọn bảng DPS (chỉ Tên & DPS/s %), gọn Sới Xí Ngầu (~ Meo ~, cược tối thiểu linh hoạt 1/10 tiền, mặc định 3 ván) và sửa ảnh nền Map 2 bị lật ngược"
 ]},
 {version:"0.2.78",time:"27/12/2026 12:41",items:[
  "Môi trường Map 2 Sa Mạc ảnh hưởng chỉ số Tháp & Tướng: Băng / Cung / Pháo giảm 20% sát thương & tốc đánh; Tháp Địa Chấn tăng +20% phạm vi; Lửa & Rồng tăng +20% sát thương; Golem / Rồng / Ánh Sáng / Hồi Phục miễn nhiễm; các đơn vị khác giảm 20% phạm vi (cộng dồn thêm -20% khi Bão Cát nổi lên)",
  "Giảm tỉ lệ kích hoạt hiệu ứng chuột tối đa còn 10% (+2% mỗi cấp) và bù lại tăng x2 sát thương cho Thiên Thủ & Thiên định Kiếm",
  "Sửa triệt để lỗi rách hình VFX Thiên Thủ (vẽ liền khối mượt mà, bỏ phóng đại pixel vỡ hình)",
  "Nâng thang Sát Thương Chuột 30 cấp (gốc 30, Lv10 đạt 1.020 ngang sức trụ Lv10 ở Map 2, max Lv30 đạt 36.500) và tăng x2 Phạm Vi Vòng Chuột"
 ]},
 {version:"0.2.77",time:"27/12/2026 12:25",items:[
  "Ra mắt Map 2 — Sa Mạc Gió Cát (2-1, 2-2, 2-3) với 10 ảnh nền trận Sa Mạc mới và tỉ lệ tài nguyên gấp 1,3–1,8 lần Map 1",
  "Thêm 18 chủng quái Sa Mạc mới (chui cát, 5 chủng đánh xa, né đòn, phản gai, nổ lửa, tách đôi Golem Cát, Bọ Hung Vàng) và Tinh Anh Map 2 có tỉ lệ rơi Đá Đỏ",
  "Thêm hệ thống môi trường Sa Mạc: Bão Cát giảm tầm bắn, Quái Chui Dưới Cát, Cát Lún làm chậm Tướng, Sương Mù Cát, Ốc Đảo Ảo Ảnh, Gió Đổi Hướng, Giáp Cát và Ụ Cát / Cổng Cát (buff Giáp Cát cho quái đi qua, máu tăng dần theo thời gian)",
  "Thêm 3 Boss mới 5 Phase cho Map 2: Bọ Cạp Chúa Cát Độc (2-1), Pharaoh Bão Cát (2-2), Leviathan Cát (2-3) với bộ kỹ năng riêng từng phase",
  "Reset toàn bộ save cũ người chơi đúng 1 lần (giữ nguyên cài đặt âm thanh/đồ họa) để trải nghiệm trọn vẹn lộ trình Map 1 → Map 2"
 ]},
 {version:"0.2.76",time:"27/12/2026 00:29",items:[
  "Sửa hệ thống 3 Slot Save: góc trên phải Menu thu gọn thành 1 icon đĩa lưu cổ điển mở popup chọn 3 slot; sửa triệt để lỗi dính dữ liệu cũ khi chuyển từ Slot 3 sang Slot trống mới",
  "Thêm mini-game Sới Xí Ngầu Mèo NguyeZ ngay trên Cây Kỹ Năng (xuất hiện khi đủ vàng tích lũy)",
  "Xí ngầu 3D 6 mặt xoay 3–5 giây ngẫu nhiên và dừng lệch nhịp từng viên; hỗ trợ đặt cược bằng Vàng hoặc Linh Thạch (tỉ lệ 15:1), tối thiểu 3 hoặc 7 ván, nút Lắc tiếp giữ nguyên mức cược và nút thoát 'Bạn sợ à?'",
  "Ô Mèo NguyeZ có animation thái độ mồm mép + bong bóng thoại cà khịa sau kết quả; tạo 2 icon Chibi tròn cho Rồng & Golem đồng bộ phong cách avatar",
  "Cắt sạch viền nền trắng lem cho toàn bộ sprite Rồng và Golem (Lv1 / Lv5 / Lv10) trong game"
 ]},
 {version:"0.2.75",time:"26/12/2026 23:55",items:[
  "Thêm hệ thống 3 Slot Save ở góc trên bên phải Menu (tự đặt tên hoặc dùng mốc thời gian; toàn bộ save hiện tại được giữ nguyên ở Slot 3)",
  "Thêm chức năng Bán Tháp khi tạm dừng (giá bán tính theo cấp & tỉ lệ máu còn lại); thanh chữ chạy ngang mẹo chơi khi tạm dừng",
  "Sửa lỗi và đổi tên nút Trụ Tiên Phong: +1 cấp cho 1 / 2 / 3 tháp đầu tiên người chơi tự xây (tách biệt khỏi Tháp Cung mở đầu)",
  "Nâng sức mạnh các Tháp Sử Thi (Địa Chấn, Hố Đen, Ánh Sáng, Hồi Phục) và cân bằng lại độ khó Map 1 (mục tiêu ~1 giờ phá đảo)",
  "Cập nhật Chiến Tích → Thành Tựu: thống kê chi tiết theo từng màn và từng tháp (1-1, 1-2, 1-3)",
  "Sửa lỗi chớp hình quái cũ khi hiện thông báo Quái Tinh Anh / Boss; nén tối ưu ảnh bản đồ & tải trước để vào màn nhanh hơn",
  "Cập nhật bộ skill bị động & chủ động cho Tháp Ánh Sáng Lv5/Lv10"
 ]},
 {version:"0.2.74",time:"26/12/2026 23:22",items:[
  "Sửa dứt điểm công thức máu gốc Lâu Đài về chuẩn 1.000 HP (trước đó vẫn bị ghi đè 300)",
  "Nâng cấp bảng Lịch Sử Cập Nhật: cỡ chữ lớn dễ đọc, dạng click vào từng phiên bản mới xổ chi tiết, sửa lỗi hiển thị nút Đóng"
 ]},
 {version:"0.2.73",time:"26/12/2026 23:07",items:[
  "Click vào nút phiên bản ở Menu / Cài Đặt để xem Lịch Sử Cập Nhật kèm ngày giờ",
  "Cân bằng lại giá Mở Slot Tháp (từ 3 lên 4 là bước gap 4 Đá Đỏ + 29.999 Vàng + 2.999 Linh Thạch)",
  "Nâng cấp VFX Thiên định Kiếm (đường kiếm quang liền mạch toàn bản đồ) và Thiên Thủ (ấn chưởng giáng chậm có cú lực)",
  "Tách nền sạch toàn bộ ảnh Tướng Lv5 / Lv10 bị lem nền và nâng kích thước Tướng cân đối hơn",
  "Tối ưu bảng DPS trong trận và Tổng Kết (gọn mắt, ẩn số 0 thừa)",
  "Nâng máu gốc Lâu Đài lên 1.000 và sửa lỗi đạn AOE Boss văng xuyên trụ vào Lâu Đài",
  "Boss màn 1-2 & 1-3 nâng lên 5 phase (Máu x5, vạch 20%); phá phase Boss nhận Đá Đỏ (+0,5/phase; màn 1-1 phá 2 phase nhận +1)"
 ]},
 {version:"0.2.72",time:"26/12/2026 22:32",items:[
  "Sửa mũi tên Tháp Cung / Cung Thủ / Cung Lâu Đài bay đúng hướng và ghim thẳng vào quái",
  "Dời thông báo Boss & Tiến Hoá Lv10 vào chính giữa màn hình; thêm thông báo Quái Tinh Anh Đặc Cấp",
  "Tăng máu Lâu Đài (450) và độ bền Tháp phụ; buff sát thương & chém lan cho Kiếm Sĩ, Kỵ Sĩ",
  "Tài nguyên phân bậc rõ 1-3 > 1-2 > 1-1; AI Tướng chủ động chạy sang cover tháp đang bị đánh",
  "Viền & nhãn thẻ Thần Thoại 7 màu cầu vồng; HUD Tướng dạng hiện có/tối đa; thanh máu Boss đỏ x4 có vạch 25%",
  "AI Boss năng động hơn, đổi góc & ra đòn thường xuyên hơn, cân đối sát thương và tầm dậm AOE"
 ]},
 {version:"0.2.71",time:"26/12/2026 21:55",items:[
  "Tăng kích thước Tướng (Lv5 to hơn quái, Lv10 bằng 3/4 tháp kèm hào quang tiến hoá)",
  "Sửa lỗi thanh icon nâng cấp trong trận đè lên Cây Kỹ Năng sau khi kết thúc trận",
  "Tăng +30% tổng thể lượng vàng mỗi trận và chia thưởng theo màn 1-1 / 1-2 / 1-3",
  "Chuẩn hoá tỉ lệ Linh Thạch cuối trận về 15:1 so với Vàng; ghi Bậc trực tiếp vào tên nút"
 ]},
 {version:"0.2.70",time:"26/12/2026 15:52",items:[
  "Mở rộng nội dung Đá Đỏ (Boss 1-1/1-2/1-3 cho 1/1/2 đá, tinh anh màn 2+ có tỉ lệ rớt)",
  "Thêm nút Khởi Công Kiên Cố, Tự Phục Hồi Tháp, Rương Khởi Đầu, Phẩm Chất Rương Khởi Đầu, An Ủi Linh Thạch Bậc 1",
  "Chuẩn hoá nhánh Tướng & Tháp 3 trụ Thủ / Công / Tốc; gom Sát Thương Chuột thành 1 nút 30 cấp"
 ]},
 {version:"0.2.69",time:"26/12/2026 11:30",items:[
  "Tháp Ánh Sáng tăng số mục tiêu theo cấp (Lv1: 3 → Lv10: 20 mục tiêu)",
  "Sửa nền thẻ Thần Thoại và hiển thị phẩm chất rương 7 màu"
 ]},
 {version:"0.2.68",time:"25/12/2026 20:15",items:[
  "Thêm 2 Boss mới cho màn 1-2 (Chiến Tướng Giáp Đỏ) và 1-3 (Quỷ Vương Thuốc Nổ) cùng 12 chủng quái mới",
  "Tối ưu hiệu năng FPS trận đông quái; xếp gọn thanh icon nâng cấp 5 icon mỗi hàng"
 ]}
];
function renderChangelog(){
 const list=$("changelogList");if(!list)return;
 list.innerHTML="";
 VERSION_CHANGELOG.forEach((entry,idx)=>{
  const item=document.createElement("div");
  item.className="cl-item"+(idx===0?" latest open":"");
  const head=document.createElement("button");
  head.type="button";
  head.className="cl-head";
  head.setAttribute("aria-expanded",idx===0?"true":"false");
  const left=document.createElement("span");
  left.className="cl-left";
  const arrow=document.createElement("span");
  arrow.className="cl-arrow";
  arrow.textContent="▸";
  const ver=document.createElement("span");
  ver.className="cl-ver";
  ver.textContent="v"+entry.version+(idx===0?" · Mới nhất":"");
  left.appendChild(arrow);left.appendChild(ver);
  const tm=document.createElement("span");
  tm.className="cl-time";
  tm.textContent=entry.time;
  head.appendChild(left);head.appendChild(tm);
  head.onclick=()=>{
   const open=item.classList.toggle("open");
   head.setAttribute("aria-expanded",open?"true":"false");
   if(typeof sfx==="function")sfx("click");
  };
  item.appendChild(head);
  const ul=document.createElement("ul");
  ul.className="cl-list";
  (entry.items||[]).forEach(txt=>{
   const li=document.createElement("li");
   li.textContent=txt;
   ul.appendChild(li);
  });
  item.appendChild(ul);
  list.appendChild(item);
 });
}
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
 /* v0.3.1 chống cache toàn diện (STT 23): chỉ gắn ?v= cho đường dẫn có đuôi file thực
    để KHÔNG làm hỏng các lời gọi truyền tiền tố (như pixel-ui-skin basePath + "_L.webp"). */
 if(/^assets\/.+\.(webp|png|jpg|jpeg|svg|mp4|mp3|wav|woff2)$/i.test(path))
  return path+(path.indexOf("?")>=0?"&":"?")+"v="+GAME_VERSION;
 return path;
}
/* đường dẫn ảnh tháp Ngài duyệt theo hình thái:
   Lv1-9 dạng thường, Lv10 Tiến hoá. Mọi thẻ/sổ tay/báo cáo
   dùng chung hàm này, không icon tháp cũ. */
function towerAssetPath(id,level){
 const lv=(level||1)>=10?"-lv10":"";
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
{if(document.fonts&&document.fonts.load){document.fonts.load('400 32px "Vollkorn"','Đốt Thời Gian Chiến Tích');document.fonts.load('800 32px "Vollkorn"','Đốt Thời Gian Chiến Tích');document.fonts.load('400 16px "Philosopher"');document.fonts.load('700 16px "Philosopher"');document.fonts.load('700 28px "Vollkorn"');}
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
const SAVE_SLOTS_META_KEY=SAVE_KEY+"-slots-meta";
function saveSlotKey(slotId){return SAVE_KEY+"-slot-"+slotId}
function fmtSlotTimestamp(ts){
 const d=ts?new Date(ts):new Date();
 const p=n=>String(n).padStart(2,"0");
 return p(d.getDate())+"/"+p(d.getMonth()+1)+"/"+d.getFullYear()+" "+p(d.getHours())+":"+p(d.getMinutes());
}
function freshSaveTemplate(keepSettings){
 const baseSet={music:true,sfx:true,shake:true,chestInstant:false,chestAuto:false,
  mobileView:"balanced",graphics:"ram8",musicVol:3,sfxVol:5,
  uiScale:"default",language:"vi"};
 return{version:SAVE_VERSION,coins:49,starterGold49:true,starterGold50:true,lifetimeGoldEarned:0,gems:0,shards:0,recordWave:0,recordStage:0,runs:0,stats:null,
  swarmEnabled:false,swarmLevel:0,
  meta:{},tree:{},workshop:{},labs:{done:{},queue:null},
  cards:{owned:{},equipped:[]},uw:{unlocked:{},levels:{}},tier:1,maxTier:1,skilltree:{},tree58:true,
  relics:{},equippedRelics:[],relicPity:{},relicCopies:{},
  thanThongEquipped:[],discoveredResonances:{},seenBaucuaGuide:false,
  bannedCards:[],stageMissions:{},
  giftCodes:{},worldMap:null,book:null,
  _savedAt:0,_rev:0,
  goldReset0138:true,fullReset0138:true,fullReset0141:true,
  moneyReset092:true,moneyReset094:true,fullReset095:true,fullReset027:true,
  settings:Object.assign(baseSet,keepSettings||{})};
}
let saveSlotsMeta={active:3,names:{1:"",2:"",3:""},updatedAt:{1:null,2:null,3:null}};
function persistSlotsMeta(){
 try{localStorage.setItem(SAVE_SLOTS_META_KEY,JSON.stringify(saveSlotsMeta))}catch(e){}
}
/* RESET SAVE TOÀN DIỆN ĐÚNG 1 LẦN (v0.3.3r4, 02/01/2027):
   Xóa toàn bộ save cũ ở cả 3 slot + save legacy + nhật ký trận cũ + cờ cắt cảnh & hướng dẫn đầu game,
   chỉ giữ lại cài đặt (âm thanh, đồ họa, tỉ lệ UI, ngôn ngữ) để người chơi bắt đầu lại như mới tinh. */
const WIPE_033_FRESH_KEY=SAVE_KEY+"-wipe-033-fresh-270102";
try{
 if(!localStorage.getItem(WIPE_033_FRESH_KEY)){
  try{
   const logBase=DEBUG_MODE?"thap-nang-cap-run-logs-debug":"thap-nang-cap-run-logs";
   localStorage.removeItem(logBase);
   [1,2,3].forEach(id=>localStorage.removeItem(logBase+"-slot-"+id));
  }catch(e1){}
  let keptSettings=null;
  try{
   const curMetaRaw=localStorage.getItem(SAVE_SLOTS_META_KEY);
   const curSlot=curMetaRaw&&JSON.parse(curMetaRaw).active||3;
   const prevRaw=localStorage.getItem(saveSlotKey(curSlot))||localStorage.getItem(SAVE_KEY);
   if(prevRaw){
    const ps=JSON.parse(prevRaw);
    if(ps&&ps.settings)keptSettings=ps.settings;
   }
  }catch(e0){}
  try{localStorage.removeItem("ttt_intro_seen_v1")}catch(e2){}
  try{localStorage.removeItem("ttt_onboard_tut_done_v1")}catch(e3){}
  try{if(typeof sessionStorage!=="undefined")sessionStorage.removeItem(SAVE_KEY+"-bak")}catch(e4){}
  const fresh=freshSaveTemplate(keptSettings);
  fresh.seenOnboardGuide=false;
  fresh.seenMap11Guide=false;
  fresh.seenBaucuaGuide=false;
  fresh._savedAt=Date.now();fresh._rev=1;
  const str=JSON.stringify(fresh);
  localStorage.setItem(saveSlotKey(3),str);
  localStorage.setItem(SAVE_KEY,str);
  [1,2].forEach(id=>{try{localStorage.removeItem(saveSlotKey(id))}catch(e1){}});
  saveSlotsMeta={active:3,names:{1:"",2:"",3:""},updatedAt:{1:null,2:null,3:fresh._savedAt}};
  persistSlotsMeta();
  localStorage.setItem(WIPE_033_FRESH_KEY,"1");
 }
}catch(e){}
try{
 const rawMeta=localStorage.getItem(SAVE_SLOTS_META_KEY);
 if(rawMeta){
  const m=JSON.parse(rawMeta);
  if(m&&typeof m==="object"){
   saveSlotsMeta.active=[1,2,3].includes(Number(m.active))?Number(m.active):3;
   saveSlotsMeta.names=Object.assign({1:"",2:"",3:""},m.names||{});
   saveSlotsMeta.updatedAt=Object.assign({1:null,2:null,3:null},m.updatedAt||{});
  }
 }else{
  /* Lần đầu lên hệ thống 3 Slot: chuyển toàn bộ save hiện tại của người chơi sang Slot 3 */
  const legacyRaw=localStorage.getItem(SAVE_KEY);
  if(legacyRaw){
   localStorage.setItem(saveSlotKey(3),legacyRaw);
   saveSlotsMeta.updatedAt[3]=Date.now();
  }
  saveSlotsMeta.active=3;
  persistSlotsMeta();
 }
}catch(e){}
let activeSaveSlot=saveSlotsMeta.active||3;
let save=freshSaveTemplate();
let saveMigrated=false,moneyJustReset=false;
function sanitizeSaveNumbers(obj){
 const cleanNum=v=>Math.max(0,Math.ceil(Number(v)||0));
 obj.coins=cleanNum(obj.coins);
 obj.gems=cleanNum(obj.gems);
 obj.shards=Math.max(0,Math.round((Number(obj.shards)||0)*10)/10);
 obj.lifetimeGoldEarned=cleanNum(obj.lifetimeGoldEarned);
 obj.recordWave=cleanNum(obj.recordWave);
 obj.recordStage=cleanNum(obj.recordStage);
 obj.runs=cleanNum(obj.runs);
 obj.tier=Math.max(1,cleanNum(obj.tier));
 obj.maxTier=Math.max(obj.tier,cleanNum(obj.maxTier));
 obj.swarmEnabled=!!obj.swarmEnabled;
 obj.swarmLevel=cleanNum(obj.swarmLevel);
 obj.relics=(obj.relics&&typeof obj.relics==="object"&&!Array.isArray(obj.relics))?obj.relics:{};
 obj.bannedCards=Array.isArray(obj.bannedCards)?obj.bannedCards:[];
 obj.stageMissions=(obj.stageMissions&&typeof obj.stageMissions==="object"&&!Array.isArray(obj.stageMissions))?obj.stageMissions:{};
 if(!["vi","en"].includes(obj.settings.language))obj.settings.language="vi";
 if(!["near","balanced","far"].includes(obj.settings.mobileView))obj.settings.mobileView="balanced";
 if(!["potato","ram8","nasa"].includes(obj.settings.graphics))obj.settings.graphics="ram8";
 ["musicVol","sfxVol"].forEach(k=>{
  const v=Math.round(Number(obj.settings[k]));
  obj.settings[k]=Number.isFinite(v)?clamp(v,0,10):(k==="musicVol"?3:5);
 });
 if(!["small","s125","default","s175","large"].includes(obj.settings.uiScale))obj.settings.uiScale="default";
 return obj;
}
try{
 const raw=localStorage.getItem(saveSlotKey(activeSaveSlot))||
  (activeSaveSlot===3?localStorage.getItem(SAVE_KEY):null);
 if(raw){const s=JSON.parse(raw);
  if(s&&typeof s==="object"){save=Object.assign(save,s);save.settings=Object.assign({music:true,sfx:true,shake:true,chestInstant:false,chestAuto:false,mobileView:"balanced",graphics:"ram8",musicVol:3,sfxVol:5,uiScale:"default",language:"vi"},s.settings||{});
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
    save.settings[k]=Number.isFinite(v)?clamp(v,0,10):(k==="musicVol"?3:5);});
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
   if(s.shards!=null)save.shards=Math.max(0,Math.round((Number(s.shards)||0)*10)/10);
   else if(s.stones!=null){save.shards=Math.max(0,Math.round((Number(s.stones)||0)*10)/10);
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
    save.recordWave=0;save.recordStage=0;save.runs=0;save.stats=null;save.worldMap=null;save.book=null;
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
    if(save.giftCodes&&save.giftCodes.nguyez11)
     seed=Math.max(seed,15000);
   }
   const before=save.lifetimeGoldEarned;
   save.lifetimeGoldEarned=justReset?0:Math.max(
    cleanNum(save.lifetimeGoldEarned),seed);
   if(save.lifetimeGoldEarned!==before)saveMigrated=true;}
  save.gems=cleanNum(save.gems);
  save.shards=Math.max(0,Math.round((Number(save.shards)||0)*10)/10);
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
function freeLocalStorageForSave(){
 try{
  const logBase=DEBUG_MODE?"thap-nang-cap-run-logs-debug":"thap-nang-cap-run-logs";
  localStorage.removeItem(logBase);
  [1,2,3].forEach(id=>{try{localStorage.removeItem(logBase+"-slot-"+id)}catch(_){}});
 }catch(_){}
}
function persist(){
 if(!save||typeof save!=="object")return false;
 const now=Date.now();
 save._savedAt=now;
 save._rev=(Number(save._rev)||0)+1;
 let str="";
 try{str=JSON.stringify(save)}catch(e){return false;}
 const writeNow=()=>{
  localStorage.setItem(saveSlotKey(activeSaveSlot),str);
  if(activeSaveSlot===3)localStorage.setItem(SAVE_KEY,str);
  saveSlotsMeta.active=activeSaveSlot;
  saveSlotsMeta.updatedAt[activeSaveSlot]=now;
  persistSlotsMeta();
  try{sessionStorage.setItem(saveSlotKey(activeSaveSlot),str)}catch(_){}
 };
 try{
  writeNow();
  return true;
 }catch(e){
  /* Tự giải phóng nhật ký trận nếu kho localStorage đầy (QuotaExceededError) và ghi lại ngay */
  freeLocalStorageForSave();
  try{writeNow();return true;}catch(e2){return false;}
 }
}
function syncSaveFromStorageIfNewer(){
 /* Không ghi đè save khi đang trong trận chưa kết thúc */
 if(typeof G!=="undefined"&&G&&!G.over&&typeof screen!=="undefined"&&screen==="game")return false;
 try{
  const rawMeta=localStorage.getItem(SAVE_SLOTS_META_KEY);
  if(rawMeta){
   const m=JSON.parse(rawMeta);
   if(m&&[1,2,3].includes(Number(m.active)))activeSaveSlot=Number(m.active);
  }
  const raw=localStorage.getItem(saveSlotKey(activeSaveSlot))||
   (activeSaveSlot===3?localStorage.getItem(SAVE_KEY):null);
  if(!raw)return false;
  const parsed=JSON.parse(raw);
  if(!parsed||typeof parsed!=="object")return false;
  const extAt=Number(parsed._savedAt||0),curAt=Number((save&&save._savedAt)||0);
  const extRev=Number(parsed._rev||0),curRev=Number((save&&save._rev)||0);
  if(extAt>curAt||(extAt===curAt&&extRev>curRev)){
   applyLoadedSaveObject(parsed);
   if(typeof currencyPills==="function")currencyPills();
   if(typeof drawSkillTree==="function"&&typeof screen!=="undefined"&&screen==="upgrades")drawSkillTree();
   return true;
  }
 }catch(e){}
 return false;
}
if(typeof document!=="undefined"){
 document.addEventListener("visibilitychange",()=>{
  if(document.visibilityState==="hidden"){
   persist();
  }else{
   syncSaveFromStorageIfNewer();
  }
 });
}
if(typeof window!=="undefined"){
 window.addEventListener("pagehide",()=>{persist()});
 window.addEventListener("beforeunload",()=>{persist()});
 window.addEventListener("focus",()=>{syncSaveFromStorageIfNewer()});
 window.addEventListener("storage",e=>{
  if(!e||!e.key)return;
  if(e.key===saveSlotKey(activeSaveSlot)||e.key===SAVE_KEY||e.key===SAVE_SLOTS_META_KEY){
   syncSaveFromStorageIfNewer();
  }
 });
}
function readSaveSlotInfo(slotId){
 let data=null;
 try{
  const raw=localStorage.getItem(saveSlotKey(slotId))||
   (slotId===3?localStorage.getItem(SAVE_KEY):null);
  if(raw)data=JSON.parse(raw);
 }catch(e){}
 const customName=String((saveSlotsMeta.names&&saveSlotsMeta.names[slotId])||"").trim();
 const ts=(saveSlotsMeta.updatedAt&&saveSlotsMeta.updatedAt[slotId])||null;
 const exists=!!(data&&typeof data==="object");
 const label=customName||(ts?fmtSlotTimestamp(ts):(exists?"Save hiện tại":"Trống"));
 return{
  id:slotId,active:activeSaveSlot===slotId,exists,customName,updatedAt:ts,label,
  coins:exists?Math.floor(Number(data.coins)||0):0,
  gems:exists?Math.floor(Number(data.gems)||0):0,
  shards:exists?Math.round((Number(data.shards)||0)*10)/10:0,
  runs:exists?Math.floor(Number(data.runs)||0):0
 };
}
function applyLoadedSaveObject(s){
 const base=freshSaveTemplate(save&&save.settings);
 const merged=Object.assign(base,s||{});
 merged.settings=Object.assign(base.settings,(s&&s.settings)||{});
 merged.meta=merged.meta||{};merged.tree=merged.tree||{};merged.workshop=merged.workshop||{};
 merged.labs=merged.labs||{done:{},queue:null};
 merged.cards=merged.cards||{owned:{},equipped:[]};
 merged.uw=merged.uw||{unlocked:{},levels:{}};
 merged.skilltree=merged.skilltree||{};
 merged.giftCodes=(merged.giftCodes&&typeof merged.giftCodes==="object"&&!Array.isArray(merged.giftCodes))?merged.giftCodes:{};
 merged.version=SAVE_VERSION;
 sanitizeSaveNumbers(merged);
 save=merged;
 if(typeof ensurePlayerStats==="function")ensurePlayerStats(false);
 if(typeof treeBonusCache!=="undefined")treeBonusCache=null;
 if(typeof resetTreeRevealState==="function")resetTreeRevealState();
 if(typeof seedWorldMapProgress==="function")seedWorldMapProgress();
 if(typeof syncSettings==="function")syncSettings();
 if(typeof menuStats==="function")menuStats();
 if(typeof syncWorldMapButtons==="function")syncWorldMapButtons();
 if(typeof renderSaveSlots==="function")renderSaveSlots();
}
function makeCleanFreshSlotSave(){
 const fresh=freshSaveTemplate(save&&save.settings);
 if(typeof defaultPlayerStats==="function")fresh.stats=defaultPlayerStats();
 if(typeof defaultBookProgress==="function"){
  fresh.book=defaultBookProgress();
  fresh.book.seeded=true;
 }
 if(typeof defaultWorldMapProgress==="function"){
  fresh.worldMap=defaultWorldMapProgress();
  fresh.worldMap.seeded=true;
 }
 return fresh;
}
function switchSaveSlot(slotId){
 if(![1,2,3].includes(slotId))return false;
 if(typeof G!=="undefined"&&G&&!G.over&&typeof screen!=="undefined"&&screen==="game")return false;
 if(slotId===activeSaveSlot)return true;
 persist();
 activeSaveSlot=slotId;
 saveSlotsMeta.active=slotId;
 persistSlotsMeta();
 let loaded=null,rawFound=null;
 try{
  rawFound=localStorage.getItem(saveSlotKey(slotId))||
   (slotId===3?localStorage.getItem(SAVE_KEY):null);
  if(rawFound)loaded=JSON.parse(rawFound);
 }catch(e){
  /* Save hỏng JSON: sao lưu bản gốc để không mất dữ liệu, không tự ghi đè sạch */
  if(rawFound){
   try{localStorage.setItem(saveSlotKey(slotId)+"-corrupt-bak",rawFound)}catch(_){}
  }
  loaded=null;
 }
 if(loaded&&typeof loaded==="object"){
  applyLoadedSaveObject(loaded);
 }else if(!rawFound){
  const fresh=makeCleanFreshSlotSave();
  applyLoadedSaveObject(fresh);
  persist();
 }else{
  const fresh=makeCleanFreshSlotSave();
  applyLoadedSaveObject(fresh);
 }
 if(typeof renderSaveSlots==="function")renderSaveSlots();
 return true;
}
function saveCurrentIntoSlot(slotId,customName){
 if(![1,2,3].includes(slotId))return false;
 const snap=JSON.stringify(save);
 try{
  localStorage.setItem(saveSlotKey(slotId),snap);
  if(slotId===3)localStorage.setItem(SAVE_KEY,snap);
  if(customName!=null)saveSlotsMeta.names[slotId]=String(customName).trim();
  saveSlotsMeta.updatedAt[slotId]=Date.now();
  persistSlotsMeta();
 }catch(e){return false;}
 if(typeof renderSaveSlots==="function")renderSaveSlots();
 return true;
}
function renameSaveSlot(slotId,newName){
 if(![1,2,3].includes(slotId))return false;
 saveSlotsMeta.names[slotId]=String(newName||"").trim();
 if(!saveSlotsMeta.updatedAt[slotId]&&readSaveSlotInfo(slotId).exists)
  saveSlotsMeta.updatedAt[slotId]=Date.now();
 persistSlotsMeta();
 if(typeof renderSaveSlots==="function")renderSaveSlots();
 return true;
}
function clearSaveSlot(slotId){
 if(![1,2,3].includes(slotId))return false;
 if(typeof G!=="undefined"&&G&&!G.over&&typeof screen!=="undefined"&&screen==="game")return false;
 try{
  localStorage.removeItem(saveSlotKey(slotId));
  if(slotId===3)localStorage.removeItem(SAVE_KEY);
  saveSlotsMeta.names[slotId]="";
  saveSlotsMeta.updatedAt[slotId]=null;
  persistSlotsMeta();
 }catch(e){return false;}
 if(activeSaveSlot===slotId){
  const fresh=makeCleanFreshSlotSave();
  applyLoadedSaveObject(fresh);
  persist();
 }else if(typeof renderSaveSlots==="function"){
  renderSaveSlots();
 }
 return true;
}
/* cộng vàng mới nhận vào tổng tích lũy toàn bộ các lần chơi
   (0.1.91): chỉ gọi ở nguồn vàng MỚI (thưởng cuối trận, Gift
   Code), không gọi khi hoàn tiền nâng cấp vì vàng đó đã được
   đếm lúc nhận lần đầu. Không tự persist: nơi gọi đã lưu. */
function addLifetimeGold(amount){
 const n=Math.max(0,Math.ceil(Number(amount)||0));
 save.lifetimeGoldEarned=Math.max(0,
  Math.ceil(Number(save.lifetimeGoldEarned)||0))+n;
 if(save.stats&&save.stats.resourcesEarned){
  save.stats.resourcesEarned.gold=Math.max(
   Math.floor(cleanStatNum(save.stats.resourcesEarned.gold))+n,
   save.lifetimeGoldEarned);
  refreshPlayerAchievements(true);
 }
 return save.lifetimeGoldEarned;
}
function lifetimeGoldTotal(){
 return Math.max(0,Math.ceil(Number(save.lifetimeGoldEarned)||0));
}
/* ----- THỐNG KÊ BỀN + THÀNH TỰU (0.2.38, Ngài chốt) -----
   Save cũ chưa có save.stats: gieo số tối thiểu từ nhật ký
   trận còn lưu, kỷ lục, số trận và tổng vàng tích lũy. Phần
   quá khứ không còn dữ liệu được ghi rõ là số tối thiểu,
   không bịa thành số chính xác. Từ bản này thời gian chơi,
   số trận, thắng/thua/thoát, quái/Boss đã hạ, rương/thẻ và
   tổng tài nguyên kiếm được cộng bền đúng một lần theo sự
   kiện thật. Thành tựu dùng cùng dữ liệu này ở Chiến Tích
   và JSON xuất ra. */
function defaultPlayerStats(){
 return{trackingSince:new Date().toISOString(),
  seededFromRunLogs:0,historyIsLowerBound:false,
  playSeconds:0,runsStarted:0,runsFinished:0,
  victories:0,defeats:0,abandoned:0,unknownOutcomes:0,
  kills:0,bossKills:0,chestsOpened:0,cardsPicked:0,
  mapChestsOpened:0,
  resourcesEarned:{gold:0,gems:0,shards:0},
  achievements:{}};
}
function cleanStatNum(v){return Math.max(0,Number(v)||0)}
function normalizePlayerStats(raw){
 const base=defaultPlayerStats();
 if(!raw||typeof raw!=="object"||Array.isArray(raw))return null;
 const out=Object.assign(base,raw);
 out.trackingSince=typeof raw.trackingSince==="string"
  ?raw.trackingSince:base.trackingSince;
 out.seededFromRunLogs=Math.floor(cleanStatNum(raw.seededFromRunLogs));
 out.historyIsLowerBound=!!raw.historyIsLowerBound;
 ["playSeconds","runsStarted","runsFinished","victories",
  "defeats","abandoned","unknownOutcomes","kills","bossKills",
  "chestsOpened","cardsPicked","mapChestsOpened"].forEach(k=>{
   out[k]=k==="playSeconds"?cleanStatNum(raw[k])
    :Math.floor(cleanStatNum(raw[k]));});
 const res=raw.resourcesEarned&&typeof raw.resourcesEarned==="object"
  ?raw.resourcesEarned:{};
 out.resourcesEarned={gold:Math.floor(cleanStatNum(res.gold)),
  gems:Math.floor(cleanStatNum(res.gems)),
  shards:Math.floor(cleanStatNum(res.shards))};
 out.achievements=raw.achievements&&typeof raw.achievements==="object"&&
  !Array.isArray(raw.achievements)?raw.achievements:{};
 return out;
}
function ensurePlayerStats(forceFresh){
 const existing=forceFresh?null:normalizePlayerStats(save.stats);
 if(existing){
  save.stats=existing;
  existing.resourcesEarned.gold=Math.max(
   existing.resourcesEarned.gold,lifetimeGoldTotal());
  refreshPlayerAchievements(false);
  return existing;
 }
 const stats=defaultPlayerStats();
 let logs=[];
 if(!forceFresh){
  try{const parsed=JSON.parse(localStorage.getItem(
   DEBUG_MODE?"thap-nang-cap-run-logs-debug"
    :"thap-nang-cap-run-logs")||"[]");
   if(Array.isArray(parsed))logs=parsed;}catch(e){}
 }
 const sum=pick=>logs.reduce((a,l)=>a+cleanStatNum(pick(l||{})),0);
 stats.seededFromRunLogs=logs.length;
 stats.playSeconds=sum(l=>l.timeSeconds);
 stats.victories=logs.filter(l=>l&&l.result==="thắng boss").length;
 stats.defeats=logs.filter(l=>l&&(l.result==="lâu đài sụp đổ"||
  l.result==="tháp sụp đổ")).length;
 stats.abandoned=logs.filter(l=>l&&l.result==="thoát giữa trận").length;
 const knownOutcomes=stats.victories+stats.defeats+stats.abandoned;
 stats.runsFinished=Math.max(Math.floor(cleanStatNum(save.runs)),
  knownOutcomes);
 stats.unknownOutcomes=Math.max(0,stats.runsFinished-knownOutcomes);
 stats.runsStarted=stats.runsFinished;
 stats.kills=Math.floor(sum(l=>l.kills));
 stats.bossKills=Math.floor(sum(l=>l.bossKills));
 stats.cardsPicked=Math.floor(sum(l=>l.picksDone));
 stats.chestsOpened=logs.reduce((a,l)=>a+
  (l&&Array.isArray(l.chests)?l.chests.length:0),0);
 stats.mapChestsOpened=Math.floor(sum(l=>l.mapChestsOpened));
 const giftGems=((save.giftCodes&&save.giftCodes.nguyez)?1000:0)+
  ((save.giftCodes&&save.giftCodes.nguyez11)?1000:0);
 const giftShards=((save.giftCodes&&save.giftCodes.nguyez)?10:0)+
  ((save.giftCodes&&save.giftCodes.nguyez11)?10:0);
 stats.resourcesEarned={
  gold:forceFresh?0:lifetimeGoldTotal(),
  gems:forceFresh?0:Math.max(Math.floor(cleanStatNum(save.gems)),
   Math.floor(sum(l=>l.gemsEarned))+giftGems),
  shards:forceFresh?0:Math.max(Math.floor(cleanStatNum(save.shards)),
   Math.floor(sum(l=>l.shardsEarned))+giftShards)};
 stats.historyIsLowerBound=!forceFresh&&(
  stats.runsFinished>logs.length||
  stats.resourcesEarned.gold>sum(l=>l.coinsEarned));
 save.stats=stats;saveMigrated=true;
 refreshPlayerAchievements(false);
 return stats;
}
function playerStats(){
 return save.stats&&typeof save.stats==="object"
  ?save.stats:ensurePlayerStats(false);
}
/* Hệ Thành Tựu v0.3.3 (khung nền gắt & liên kết Nhiệm Vụ — Ngài sẽ bổ sung thêm sau):
   Bỏ các mốc quá dễ (1 trận, 10 phút, 1 thắng...); tập trung vào Nhiệm Vụ Phụ,
   hành trình cày lâu dài và các sự kiện đơn lẻ đáng nhớ. */
const PLAYER_ACHIEVEMENTS=[
 {id:"missions_9",ic:"📋",name:"Người Thực Thi",desc:"Hoàn thành 9 Nhiệm Vụ Phụ",metric:"missionsDone",target:9,unit:"nhiệm vụ"},
 {id:"missions_18",ic:"📜",name:"Chinh Phạt Kỷ Luật",desc:"Hoàn thành 18 Nhiệm Vụ Phụ",metric:"missionsDone",target:18,unit:"nhiệm vụ"},
 {id:"missions_27",ic:"👑",name:"Tuyệt Đối Hoàn Hảo",desc:"Hoàn thành toàn bộ 27 Nhiệm Vụ Phụ",metric:"missionsDone",target:27,unit:"nhiệm vụ"},
 {id:"kills_10000",ic:"💀",name:"Đồ Sát Vạn Quái",desc:"Hạ 10.000 quái",metric:"kills",target:10000,unit:"quái"},
 {id:"kills_100000",ic:"☠️",name:"Biển Quái Không Qua",desc:"Hạ 100.000 quái",metric:"kills",target:100000,unit:"quái"},
 {id:"boss_15",ic:"⚔️",name:"Thợ Săn Quỷ Vương",desc:"Hạ 15 Boss",metric:"bossKills",target:15,unit:"Boss"},
 {id:"boss_50",ic:"🔥",name:"Ác Mộng Của Boss",desc:"Hạ 50 Boss",metric:"bossKills",target:50,unit:"Boss"},
 {id:"gold_1m",ic:"🪙",name:"Kho Báu Vương Quốc",desc:"Tích lũy 1.000.000 Vàng",metric:"goldEarned",target:1000000,unit:"vàng"},
 {id:"gold_20m",ic:"💰",name:"Đế Chế Hoàng Kim",desc:"Tích lũy 20.000.000 Vàng",metric:"goldEarned",target:20000000,unit:"vàng"},
 {id:"gems_50000",ic:"💎",name:"Kho Mỏ Linh Thạch",desc:"Tích lũy 50.000 Linh Thạch",metric:"gemsEarned",target:50000,unit:"Linh Thạch"},
 {id:"shards_200",ic:"🔴",name:"Thợ Rèn Đá Đỏ",desc:"Tích lũy 200 Đá Đỏ",metric:"shardsEarned",target:200,unit:"Đá Đỏ"},
 {id:"play_5h",ic:"⏳",name:"Chiến Binh Trường Chinh",desc:"Chơi tổng cộng 5 giờ",metric:"playSeconds",target:18000,unit:"giây"},
 {id:"evt_flawless_boss",ic:"🛡️",name:"Bất Bại Trước Vương",desc:"Thắng Boss không vỡ Tháp nào",metric:"evtFlawlessBoss",target:1,unit:"lần"},
 {id:"evt_speed_boss",ic:"⚡",name:"Nhất Kích Đoạt Mệnh",desc:"Hạ Boss trong 45 giây",metric:"evtSpeedBoss",target:1,unit:"lần"},
 {id:"evt_clear_2_3",ic:"🏜️",name:"Chinh Phục Sa Mạc",desc:"Đánh bại Boss 2-3",metric:"evtClear23",target:1,unit:"lần"},
 {id:"evt_clear_3_3",ic:"🐉",name:"Đồ Long Tuyết Đỉnh",desc:"Đánh bại Boss 3-3 Băng Long",metric:"evtClear33",target:1,unit:"lần"},
 {id:"evt_resonance_2",ic:"✨",name:"Bậc Thầy Cộng Hưởng",desc:"Kích hoạt ≥ 2 Cộng Hưởng cùng lúc",metric:"evtResonance2",target:1,unit:"lần"}
];
function playerMetricValue(metric){
 const stats=playerStats();
 if(metric==="goldEarned")return Math.max(
  stats.resourcesEarned.gold,lifetimeGoldTotal());
 if(metric==="gemsEarned")return stats.resourcesEarned.gems;
 if(metric==="shardsEarned")return stats.resourcesEarned.shards;
 if(metric==="recordStage")return Math.floor(cleanStatNum(save.recordStage));
 if(metric==="recordWave")return Math.floor(cleanStatNum(save.recordWave));
 if(metric==="missionsDone"){
  const sm=(save&&save.stageMissions)||{};
  return Object.keys(sm).filter(k=>!!sm[k]).length;
 }
 if(metric==="evtClear23")return (typeof worldStageCompleted==="function"&&worldStageCompleted("2-3"))?1:0;
 if(metric==="evtClear33")return (typeof worldStageCompleted==="function"&&worldStageCompleted("3-3"))?1:0;
 if(metric==="evtFlawlessBoss")return cleanStatNum(stats.evtFlawlessBoss);
 if(metric==="evtSpeedBoss")return cleanStatNum(stats.evtSpeedBoss);
 if(metric==="evtResonance2")return cleanStatNum(stats.evtResonance2);
 return cleanStatNum(stats[metric]);
}
function refreshPlayerAchievements(markNew){
 const stats=playerStats();
 if(!stats.achievements||typeof stats.achievements!=="object")
  stats.achievements={};
 PLAYER_ACHIEVEMENTS.forEach(def=>{
  const current=playerMetricValue(def.metric);
  if(current>=def.target&&!stats.achievements[def.id]){
   stats.achievements[def.id]=markNew
    ?{unlockedAt:new Date().toISOString(),seeded:false}
    :{unlockedAt:null,seeded:true};
  }
 });
 return stats.achievements;
}
function playerAchievementRows(){
 const stats=playerStats();
 refreshPlayerAchievements(true);
 return PLAYER_ACHIEVEMENTS.map(def=>{
  const current=playerMetricValue(def.metric);
  const saved=stats.achievements[def.id]||null;
  const unlocked=current>=def.target||!!saved;
  return{id:def.id,ic:def.ic||"🏆",name:def.name,description:def.desc,
   metric:def.metric,unit:def.unit,
   current:def.metric==="playSeconds"
    ?Math.floor(current):Math.floor(current),
   target:def.target,
   progressPercent:Math.min(100,Math.round(
    current/def.target*10000)/100),
   unlocked:unlocked,
   unlockedAt:saved&&saved.unlockedAt?saved.unlockedAt:null,
   unlockedAtKnown:!!(saved&&saved.unlockedAt),
   seeded:!!(saved&&saved.seeded)};
 });
}
/* Buff vĩnh viễn từ Sách Chiến Tích (v0.2.82):
   Mỗi mốc Chiến Tích đã hoàn thành thật cộng +1% Sát thương toàn đội
   (Chuột + Tháp + Tướng) và +1% Vàng thu được trong trận. */
function achievementBonusInfo(){
 const rows=playerAchievementRows();
 let unlocked=0;
 for(let i=0;i<rows.length;i++)if(rows[i].unlocked)unlocked++;
 return{unlocked,total:rows.length,dmgPct:unlocked,goldPct:unlocked,
  dmgMul:1+unlocked/100,goldMul:1+unlocked/100};
}
function achievementDmgMul(){
 const stats=playerStats();
 const n=Object.keys(stats.achievements||{}).length;
 return 1+n/100;
}
function achievementGoldMul(){
 const stats=playerStats();
 const n=Object.keys(stats.achievements||{}).length;
 return 1+n/100;
}
function addPlayerStat(key,amount){
 const stats=playerStats();
 if(!(key in stats)||key==="resourcesEarned"||
  key==="achievements")return stats;
 stats[key]=cleanStatNum(stats[key])+cleanStatNum(amount);
 refreshPlayerAchievements(true);
 return stats;
}
function addPlayerPlaySeconds(seconds){
 const stats=playerStats();
 stats.playSeconds=cleanStatNum(stats.playSeconds)+
  cleanStatNum(seconds);
 return stats.playSeconds;
}
function recordPlayerRunStarted(){
 const stats=playerStats();
 stats.runsStarted=Math.floor(cleanStatNum(stats.runsStarted))+1;
 refreshPlayerAchievements(true);
 persist();
 return stats;
}
function recordPlayerRunFinished(outcome){
 const stats=playerStats();
 stats.runsFinished=Math.floor(cleanStatNum(stats.runsFinished))+1;
 if(outcome==="victory")stats.victories++;
 else if(outcome==="defeat")stats.defeats++;
 else stats.abandoned++;
 refreshPlayerAchievements(true);
 return stats;
}
function addEarnedResources(resources){
 const stats=playerStats();
 resources=resources||{};
 stats.resourcesEarned.gems+=Math.floor(cleanStatNum(resources.gems));
 stats.resourcesEarned.shards+=Math.floor(cleanStatNum(resources.shards));
 refreshPlayerAchievements(true);
 return stats.resourcesEarned;
}
function formatPlayDuration(seconds){
 let total=Math.max(0,Math.floor(Number(seconds)||0));
 const hours=Math.floor(total/3600);
 const minutes=Math.floor(total%3600/60);
 const secs=total%60;
 if(hours>0)return hours+" giờ "+minutes+" phút "+secs+" giây";
 if(minutes>0)return minutes+" phút "+secs+" giây";
 return secs+" giây";
}

/* CHIẾN TÍCH CHỈ HIỆN MỤC ĐÃ MỞ (0.2.44, Ngài chốt):
   save.book ghi cấp cao nhất từng đạt của Tướng/Tháp và
   quái/Boss từng gặp trong trận thật. Chưa mở thì Chiến
   Tích không hiện tên, hình hay ô trống của mục đó; hình
   Tiến hoá Lv10 chỉ hiện khi đơn vị đó đã đạt Lv10.
   Save cũ gieo từ nhật ký trận còn lưu (tháp/Tướng cuối
   trận, nguồn sát thương, Boss đã hạ, wave cao nhất);
   phần quá khứ không còn dữ liệu không bịa thêm. */
function defaultBookProgress(){
 return{heroes:{},towers:{},monsters:{},bosses:{},seeded:false};
}
function normalizeBookProgress(raw){
 const out=defaultBookProgress();
 if(!raw||typeof raw!=="object"||Array.isArray(raw))return out;
 ["heroes","towers","monsters","bosses"].forEach(k=>{
  const src=raw[k]&&typeof raw[k]==="object"&&!Array.isArray(raw[k])
   ?raw[k]:{};
  Object.keys(src).forEach(id=>{
   const lv=Math.floor(cleanStatNum(src[id]));
   if(id&&lv>0)out[k][id]=lv;
  });
 });
 out.seeded=!!raw.seeded;
 return out;
}
function bookProgress(){
 if(!save.book||typeof save.book!=="object")
  save.book=normalizeBookProgress(save.book);
 return save.book;
}
function markBookOpened(kind,id,level){
 if(!id||!["heroes","towers","monsters","bosses"].includes(kind))
  return false;
 const book=bookProgress();
 const lv=Math.max(1,Math.floor(Number(level)||1));
 if((book[kind][id]||0)>=lv)return false;
 book[kind][id]=lv;persist();return true;
}
function bookOpenedLevel(kind,id){
 const book=bookProgress();
 return Math.floor(cleanStatNum(book[kind]&&book[kind][id]));
}
function seedBookProgressFromLogs(){
 const book=bookProgress();
 if(book.seeded)return book;
 let logs=[];
 try{const parsed=JSON.parse(localStorage.getItem(
   DEBUG_MODE?"thap-nang-cap-run-logs-debug"
    :"thap-nang-cap-run-logs")||"[]");
  if(Array.isArray(parsed))logs=parsed;}catch(e){}
 const put=(kind,id,level)=>{
  if(!id)return;
  const lv=Math.max(1,Math.floor(Number(level)||1));
  if((book[kind][id]||0)<lv)book[kind][id]=lv;
 };
 logs.forEach(l=>{
  if(!l||typeof l!=="object")return;
  (Array.isArray(l.towers)?l.towers:[]).forEach(t=>put("towers",t&&t.id,t&&t.level));
  (Array.isArray(l.minions)?l.minions:[]).forEach(m=>put("heroes",m&&m.id,m&&m.level));
  (Array.isArray(l.builds)?l.builds:[]).forEach(b=>{
   /* builds chỉ ghi tên tháp: đối chiếu tên thật trong TOWERS
      nếu bảng đã nạp; core-save nạp trước units-data nên
      phần này chỉ chạy khi hàm được gọi lại sau khởi động */
   if(declaredValue(()=>TOWERS)&&b&&b.name){
    const def=TOWERS.find(t=>t.name===b.name);
    if(def)put("towers",def.id,b.level);
   }
  });
  if((Number(l.bossKills)||0)>0||(Number(l.wave)||0)>=10)
   put("bosses","boss",1);
 });
 if((save.stats&&save.stats.bossKills>0)||(save.recordWave||0)>=10)
  put("bosses","boss",1);
 /* quái mở dần theo wave: chủng có fromWave không vượt
    wave cao nhất từng tới trong nhật ký/kỷ lục thì đã mở.
    Bảng MONSTERS nạp sau core-save nên lần gọi đầu chưa
    chốt seeded, mở Chiến Tích sẽ gieo nốt phần này. */
 if(!declaredValue(()=>MONSTERS))return book;
 let maxWave=Math.floor(cleanStatNum(save.recordWave))%10;
 if((save.recordWave||0)>=10)maxWave=10;
 logs.forEach(l=>{maxWave=Math.max(maxWave,
  Math.min(10,Math.floor(Number(l&&l.wave)||0)))});
 MONSTERS.forEach(m=>{if(m.fromWave<=maxWave)put("monsters",m.id,1)});
 book.seeded=true;saveMigrated=true;
 return book;
}
ensurePlayerStats(moneyJustReset);
seedBookProgressFromLogs();
if(saveMigrated)persist();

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
 const raw=uiScaleFactor();
 const hudZ=mobile?raw/1.5:raw;
 const uiMap={1:0.80,1.25:0.90,1.5:1.0,1.75:1.12,2:1.25};
 const uiZ=uiMap[raw]||clamp(raw/1.5,0.78,1.28);
 document.documentElement.style.setProperty("--hud-zoom",String(hudZ));
 document.documentElement.style.setProperty("--ui-zoom",String(uiZ));
}
