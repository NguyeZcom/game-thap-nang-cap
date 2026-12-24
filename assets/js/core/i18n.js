/* ============================================================
   i18n.js — ĐA NGÔN NGỮ TẬP TRUNG (0.1.84, Ngài chốt)
   Game Tháp Tháp Tháp · module classic script, nạp ĐẦU TIÊN

   TƯ DUY GODOT (bản web chỉ là tạm, game đích là Godot):
   - Toàn bộ text hiển thị của game nằm trong MỘT bảng duy
     nhất TRANSLATION_ROWS ở file này, đúng định dạng bảng
     dịch CSV của Godot: mỗi hàng [keys, vi, en]. Sang
     Godot xuất thẳng thành translations.csv (hàm
     exportTranslationsCSV() ở cuối file) rồi import ở
     Project Settings > Localization > Translations, không
     phải sửa lại text ở bất kỳ màn hình nào.
   - tr("KEY", {name: ...}) = tr() của Godot +
     String.format(): khóa viết HOA_GẠCH_DƯỚI cho text giao
     diện; chỗ trống ghi {name} hoặc {0}, KHÔNG nối chuỗi
     bằng dấu + (thứ tự chữ mỗi ngôn ngữ khác nhau).
   - TranslationServer.set_locale()/get_locale() mô phỏng
     đúng API Godot; đổi ngôn ngữ áp dụng ngay toàn game.
   - Text tĩnh trong index.html gắn data-i18n="KEY" (tương
     đương Control tự dịch của Godot: text của Control là
     khóa, bật auto-translate). Thuộc tính dùng
     data-i18n-aria-label / data-i18n-title /
     data-i18n-placeholder.
   - Text trong bảng dữ liệu (tên/mô tả tháp, Tướng, quái,
     thẻ, nút cây kỹ năng...) giữ nguyên tiếng Việt trong
     file dữ liệu làm ngôn ngữ gốc; bản dịch nằm ở phần
     SOURCE_TEXT trong bảng này (khóa = chính câu gốc, kiểu
     gettext) và localizeCatalogs() tráo tại chỗ lúc khởi
     động/đổi ngôn ngữ. Thêm đơn vị mới: thêm 1 hàng dịch
     vào đây, không rải text dịch khắp code.
   - TUYỆT ĐỐI không ghi chữ cứng vào ảnh/banner/icon:
     chữ luôn là text thật để dịch được (banner Chơi Thua
     Vào Đây vẽ hình riêng, chữ nằm trên mặt qua data-i18n).
   - Số liệu định dạng theo locale: vi 1.000 / 0,5 ·
     en 1,000 / 0.5 (fmtN/fmtBig/fmtDecimal).
   ============================================================ */
"use strict";
const TRANSLATION_LOCALES=["vi","en"];
/* [keys, vi, en] — đúng 3 cột CSV dịch của Godot.
   Thiếu bản dịch cột nào thì tự rơi về tiếng Việt. */
const TRANSLATION_ROWS=[
 /* ---------- tên game / menu chính ---------- */
 ["GAME_TITLE","Tháp Tháp Tháp","Tower Tower Tower"],
 ["MENU_PLAY","Đốt Thời Gian","Burn Time"],
 ["MENU_UPGRADES","Chơi Thua Vào Đây","Lost? Come Here"],
 ["MENU_BOOK","Chiến Tích","War Records"],
 ["MENU_BOOK_TIP","không ai quan tâm","nobody cares"],
 ["MENU_SETTINGS","Cài Đặt","Settings"],
 ["MENU_CREDITS","Credits","Credits"],
 ["MENU_EXIT","Bạn Sợ À?","Scared?"],
 ["MENU_BACK_MAIN","Về Menu Chính","Back to Main Menu"],
 ["MENU_BACK","Về Menu","Back to Menu"],
 /* ---------- tiền tệ ---------- */
 ["CURRENCY_GOLD","Vàng","Gold"],
 ["CURRENCY_GEMS","Linh Thạch","Spirit Stones"],
 ["CURRENCY_SHARDS","Mảnh Vỡ Tinh Thể","Crystal Shards"],
 ["CURRENCY_GOLD_UPPER","VÀNG","GOLD"],
 ["CURRENCY_GEMS_UPPER","LINH THẠCH","SPIRIT STONES"],
 ["CURRENCY_SHARDS_UPPER","MẢNH VỠ TINH THỂ","CRYSTAL SHARDS"],
 ["COST_GOLD","{n} vàng","{n} gold"],
 ["COST_GEMS","{n} Linh Thạch","{n} Spirit Stones"],
 ["COST_SHARDS","{n} đá đỏ (Mảnh Vỡ Tinh Thể)","{n} red stones (Crystal Shards)"],
 /* ---------- HUD trong trận ---------- */
 ["HUD_CASTLE_HP","Máu lâu đài","Castle health"],
 ["HUD_LEVEL_XP","Cấp độ và EXP","Level and EXP"],
 ["HUD_STAGE_WAVE","Màn và wave","Stage and wave"],
 ["HUD_TIME","Thời gian trong trận","Battle time"],
 ["HUD_TIME_VALUE","Thời gian trong trận: {t}","Battle time: {t}"],
 ["HUD_GOLD","Vàng nhặt trong trận","Gold collected this battle"],
 ["HUD_GOLD_VALUE","Vàng nhặt trong trận: {n}","Gold collected this battle: {n}"],
 ["HUD_KILLS","Quái đã hạ","Monsters slain"],
 ["HUD_KILLS_VALUE","Quái đã hạ: {n}","Monsters slain: {n}"],
 ["HUD_MINIONS","Số Tướng hiện có / tối đa","Heroes owned / max"],
 ["HUD_MINIONS_VALUE","Tướng hiện có: {n}","Heroes owned: {n}"],
 ["HUD_TOWERS","Số tháp phụ hiện có / tối đa","Towers owned / max"],
 ["HUD_TOWERS_VALUE","Tháp phụ hiện có: {n}","Towers owned: {n}"],
 ["HUD_LUCK","Chỉ số May Mắn","Luck stat"],
 ["HUD_LUCK_VALUE","May Mắn {n}","Luck {n}"],
 ["HUD_SPEED","Tăng tốc game","Game speed"],
 ["HUD_REWARD_CHEST","Mở rương phần thưởng lên cấp","Open level-up reward chest"],
 ["HUD_DPS_TOGGLE","Thu gọn hoặc mở bảng DPS","Collapse or expand DPS panel"],
 ["HUD_NO_DAMAGE","Chưa gây sát thương.","No damage dealt yet."],
 ["PLACE_CHOOSE_SLOT","Chọn ô cho tháp","Choose a slot for the tower"],
 ["PLACE_CHOOSE_TOWER","Chọn ô đặt {name}","Choose a slot for {name}"],
 ["PLACE_CHOOSE_TRAP","Chọn hướng đặt {name}","Choose a direction for {name}"],
 ["COMMON_CANCEL","Hủy","Cancel"],
 ["BOSS_PHASE","Pha {n}","Phase {n}"],
 ["BOSS_INTRO_ARIA","Boss xuất hiện","Boss appears"],
 ["BOSS_INTRO_STAGE","BOSS MÀN {n}","STAGE {n} BOSS"],
 ["BOSS_INTRO_LINE","Khóa tháp 10 giây · Dậm diện rộng · Biến hình 4 pha","Locks towers 10s · Area stomp · 4-phase transformation"],
 ["CHEST_TIER_NAME","Rương {tier}","{tier} Chest"],
 /* ---------- cây kỹ năng Chơi Thua Vào Đây ---------- */
 ["UPGRADES_TITLE","Chơi Thua Vào Đây","Lost? Come Here"],
 ["TREE_ZOOM_IN","Phóng to cây kỹ năng","Zoom in skill tree"],
 ["TREE_ZOOM_OUT","Thu nhỏ cây kỹ năng","Zoom out skill tree"],
 ["TREE_LOCKED_BADGE","TẠM KHÓA","LOCKED"],
 ["TREE_LEVEL","Cấp độ","Level"],
 ["TREE_MAXED","Đã đạt mức cao nhất","Max level reached"],
 ["TREE_UNLOCK_TREE","Khai mở cây kỹ năng","Unlock the skill tree"],
 ["TREE_TREE_UNLOCKED","Đã khai mở cây kỹ năng","Skill tree unlocked"],
 ["TREE_TAP_TO_OPEN","Bấm vào nút để mở","Tap the node to unlock"],
 ["TREE_TAP_TO_UPGRADE","Bấm vào nút để nâng","Tap the node to upgrade"],
 ["TREE_NOT_ENOUGH_GOLD","Chưa đủ vàng","Not enough gold"],
 ["TREE_NOT_ENOUGH","Chưa đủ","Not enough"],
 ["TREE_NOT_ELIGIBLE","Chưa đủ điều kiện","Requirements not met"],
 ["TREE_TEMP_LOCKED","Tạm khóa — chỉ mở Thiên Kiếp","Temporarily locked — only Heavenly Tribulation is open"],
 ["TREE_TIER_GATE","Chưa mở: chưa đủ điều kiện Bậc {n}","Locked: Tier {n} requirements not met"],
 ["TREE_PREV_NODE","Chưa mở: nâng nút trước nó","Locked: upgrade the previous node"],
 ["TREE_FATE_NEED","Nhân Phẩm Lv{n} cần cả 4 nút:","Fate Lv{n} needs all 4 nodes:"],
 ["TREE_FATE_GOLD","Vàng đạt Lv{n}","Gold reaches Lv{n}"],
 ["TREE_FATE_EXP","EXP đạt Lv{n}","EXP reaches Lv{n}"],
 ["TREE_FATE_MOUSE","Sát Thương Chuột đạt Lv{n}","Mouse Damage reaches Lv{n}"],
 ["TREE_FATE_MAGNET","Nam Châm đạt Lv{n}","Magnet reaches Lv{n}"],
 ["TREE_FATE_LOWEST","Thấp nhất hiện tại Lv{n}","Lowest right now Lv{n}"],
 ["STAT_DAMAGE","Sát thương","Damage"],
 ["STAT_ATTACK_SPEED","Tốc độ đánh","Attack speed"],
 ["STAT_CRIT","Tỉ lệ chí mạng","Crit chance"],
 ["STAT_CRIT_DAMAGE","Sát thương chí mạng","Crit damage"],
 ["STAT_RANGE","Phạm vi vòng chuột","Mouse ring range"],
 ["STAT_SHIELD_MAX","Khiên tối đa","Max shield"],
 ["STAT_FIRE_RATE","Tốc độ bắn","Fire rate"],
 ["STAT_HP","Máu","Health"],
 ["STAT_ARMOR","Giáp","Armor"],
 ["STAT_REGEN","Hồi Máu","Health regen"],
 ["STAT_DURATION","Thời lượng","Duration"],
 ["STAT_GOLD","Vàng","Gold"],
 ["UNIT_PER_HIT","/ đòn","/ hit"],
 ["UNIT_HITS_PER_SEC","đòn/giây","hits/sec"],
 ["UNIT_SECONDS","giây","sec"],
 ["UNIT_PER_SEC","/giây","/sec"],
 ["UNIT_MONSTERS","quái","monsters"],
 ["STAT_ARROW_COUNT","Số mũi tên","Number of arrows"],
 ["TREE_KEY","Phím","Key"],
 ["TREE_FULLSCREEN","Toàn màn hình","Full screen"],
 ["TREE_COOLDOWN","Hồi chiêu","Cooldown"],
 ["TREE_TOWER_SLOTS","Số ô tháp","Tower slots"],
 ["TREE_HERO_SLOTS","Số ô Tướng","Hero slots"],
 ["TREE_EVO_MILESTONE","Mốc tiến hoá Tướng","Hero evolution milestone"],
 ["UNIT_UPGRADES","lần nâng","upgrades"],
 ["TREE_RESPAWN","Thời gian hồi sinh Tướng","Hero respawn time"],
 ["TREE_START","Đầu trận","Battle start"],
 ["TREE_NOT_YET","chưa có","none yet"],
 ["TREE_CHAIN_EXTRA","Số quái lan thêm","Extra monsters chained"],
 ["TREE_SHOW_SPEED_BTN","Hiện nút x2 trong trận","Show the x2 button in battle"],
 ["TREE_REROLLS_PER_RUN","Số lượt chọn lại mỗi trận","Rerolls per battle"],
 ["TREE_REROLL_DESC","Chọn lại phần thưởng","Reroll the reward"],
 ["TREE_MAGNET_GOLD","Vàng về lâu đài","Gold flies to the castle"],
 ["TREE_MAGNET_EXP","EXP về lâu đài","EXP flies to the castle"],
 ["TREE_MAGNET_FARTHEST","Món xa nhất về trong","Farthest loot arrives in"],
 ["TREE_MAGNET_NEAR","Món gần về nhanh hơn","Nearer loot arrives faster"],
 ["TREE_RARE_CARD","Thẻ Hiếm","Rare cards"],
 ["TREE_RARE_CARD_MAX","tối đa {n}","max {n}"],
 ["UNIT_PER_RUN","lần mỗi trận","times per battle"],
 ["TREE_ARMOR_LAYER","Giáp là lớp riêng trước Máu","Armor is a separate layer before Health"],
 ["TREE_MAGIC_BREAKS_ARMOR","Sát thương Phép phá Giáp nhanh","Magic damage breaks Armor fast"],
 ["TREE_PHYS_BREAKS_HP","Sát thương Vật Lý phá Máu nhanh","Physical damage breaks Health fast"],
 ["TREE_MOUSE_NOT_STRONGER","Chưa vượt Bậc đang dùng","Not stronger than the current Tier yet"],
 ["TREE_TIER_UNLOCK","Mở Bậc {tier}: {count} nút đạt Lv{lv}","Unlock Tier {tier}: {count} nodes at Lv{lv}"],
 ["TREE_TIER_NEXT","Bậc {tier} mở khi {count} nút đạt Lv{lv}","Tier {tier} unlocks when {count} nodes reach Lv{lv}"],
 ["TREE_TIER_HAVE","Hiện có {have}/{count} nút","Currently {have}/{count} nodes"],
 ["TREE_BY_MAX_HP","Theo Máu tối đa","Based on max Health"],
 ["TREE_COMFORT_GOLD","Vàng an ủi","Comfort gold"],
 ["TREE_COMFORT_DESC","Cộng thẳng vào vàng khi sống qua 30 giây mỗi trận, không rơi ra đất, không cần nhặt","Added straight to your gold when you survive past 30 seconds each battle; it does not drop and needs no pickup"],
 ["TREE_EFFECT_RATE","Tỉ lệ kích hoạt","Trigger chance"],
 ["TREE_EFFECT_RATE_DESC","Mỗi đòn chuột, mỗi hiệu ứng tự roll tỉ lệ này","Each mouse hit, each effect rolls this chance on its own"],
 ["TREE_THIEN_THU_DESC","Có cơ hội bàn tay khổng lồ giáng xuống quanh vòng chuột","May call down a giant hand around the mouse ring"],
 ["TREE_THIEN_DINH_DESC","Có cơ hội đại kiếm giáng xuống quanh vòng chuột","May call down a great sword around the mouse ring"],
 ["TREE_STUN","Choáng","Stun"],
 ["TREE_WAITING","Chờ cập nhật","Coming in a later update"],
 ["TREE_NOT_PULLING","chưa hút","not pulling yet"],
 /* ---------- Chiến Tích ---------- */
 ["BOOK_TITLE","Chiến Tích","War Records"],
 ["BOOK_SUB","Thành Tựu của bạn nhưng không ai quan tâm.","Your achievements, but nobody cares."],
 ["BOOK_FOOT","Xây Tháp. Triệu hồi Tướng. Thủ thành. Nâng cấp tăng sức mạnh và qua màn.","Build towers. Summon heroes. Defend the castle. Upgrade, grow stronger, clear stages."],
 ["BOOK_TABS_ARIA","Dấu thẻ Chiến Tích","War Records tabs"],
 ["BOOK_TAB_ACHIEVEMENTS","Thành Tựu","Achievements"],
 ["BOOK_TAB_HEROES","Tướng","Heroes"],
 ["BOOK_TAB_TOWERS","Tháp","Towers"],
 ["BOOK_TAB_MONSTERS","Quái","Monsters"],
 ["BOOK_TAB_BOSS","Boss","Boss"],
 ["BOOK_TAB_UPGRADES","Nâng Cấp","Upgrades"],
 ["COMMON_CLOSE","Đóng Lại","Close"],
 ["BOOK_HINT_HEROES","10 Tướng · Lv1 dạng thường · Lv5 Lột xác I · Lv10 Lột xác II.","10 heroes · Lv1 normal form · Lv5 Metamorphosis I · Lv10 Metamorphosis II."],
 ["BOOK_HINT_TOWERS","Các loại tháp đã ghi vào sách.","Tower types recorded in the book."],
 ["BOOK_HINT_MONSTERS","18 chủng quái màn 1 · mở dần wave 1-5.","18 stage-1 monster species · unlock over waves 1-5."],
 ["BOOK_HINT_BOSS","Boss đã ghi vào sách.","Bosses recorded in the book."],
 ["BOOK_HINT_UPGRADES","Các hệ nâng cấp đã ghi vào sách.","Upgrade systems recorded in the book."],
 ["BOOK_RECORD","Kỷ lục","Record"],
 ["BOOK_RECORD_VALUE","Màn {stage} · Wave {wave}","Stage {stage} · Wave {wave}"],
 ["BOOK_NO_RECORD","Chưa có","None yet"],
 ["BOOK_RUNS_PLAYED","Số trận đã chơi","Battles played"],
 ["BOOK_LUCK","May Mắn","Luck"],
 ["BOOK_ACH_SLOT","Ô thành tựu","Achievement slot"],
 ["BOOK_EVO_1"," · Lột xác I"," · Metamorphosis I"],
 ["BOOK_EVO_2"," · Lột xác II"," · Metamorphosis II"],
 /* ---------- Cài đặt ---------- */
 ["SETTINGS_TITLE","Cài Đặt","Settings"],
 ["SETTINGS_LANGUAGE","Ngôn ngữ","Language"],
 ["SETTINGS_MUSIC","Nhạc nền","Background music"],
 ["SETTINGS_MUSIC_VOL","Âm lượng nhạc","Music volume"],
 ["SETTINGS_SFX","Hiệu ứng tiếng (SFX)","Sound effects (SFX)"],
 ["SETTINGS_SFX_VOL","Âm lượng SFX","SFX volume"],
 ["SETTINGS_SHAKE","Rung màn hình khi nổ lớn","Screen shake on big explosions"],
 ["SETTINGS_CHEST_INSTANT","Mở rương ngay lập tức","Open chests instantly"],
 ["SETTINGS_CHEST_AUTO","Tự mở rương khi lên cấp","Auto-open chest on level up"],
 ["SETTINGS_REPLAY_INTRO","Phát lại cắt cảnh khi mở game","Replay cutscene when opening the game"],
 ["SETTINGS_STORY","Giới thiệu & Quốc Vương, Chúa Quỷ","Intro & the King and Demon Lord"],
 ["SETTINGS_WATCH_INTRO","Xem giới thiệu","Watch intro"],
 ["SETTINGS_MEET_KING_DEMON","Gặp hai vị","Meet them"],
 ["INTRO_TITLE","Tháp Tháp Tháp","Tower Tower Tower"],
 ["INTRO_SKIP","Bỏ qua toàn bộ","Skip all"],
 ["INTRO_NEXT","Tiếp","Next"],
 ["INTRO_HINT","Space: khung thoại tiếp theo","Space: next panel"],
 ["INTRO_SPEAKER_NARRATOR","Người kể chuyện","Narrator"],
 ["INTRO_SPEAKER_DEMON","Chúa Quỷ","Demon Lord"],
 ["INTRO_SPEAKER_KING","Quốc Vương","The King"],
 ["INTRO_1","Ngày xửa ngày xưa... à không, mới sáng nay thôi. Lâu Đài Tháp Tháp Tháp vừa mở cổng đã thấy quái xếp hàng ngoài đồng.","Once upon a time... actually, just this morning. The Tower Tower Tower castle opened its gate and found monsters already queuing in the field."],
 ["INTRO_2","Chúa Quỷ gửi thư thách đấu: “Ta không cướp Lâu Đài. Ta chỉ đến đốt thời gian của các ngươi.”","The Demon Lord sent a challenge: “I am not here to steal your castle. I am only here to burn your time.”"],
 ["INTRO_3","Quốc Vương đáp lễ bằng một Tháp Cung, vài Tướng gan dạ và đúng 49 vàng tiền lẻ trong túi.","The King answered with an Archer Tower, a few brave heroes, and exactly 49 gold in loose change."],
 ["INTRO_4","Xây Tháp. Triệu hồi Tướng. Thủ thành. Thua thì vào Chơi Thua Vào Đây nâng cấp rồi quay lại.","Build towers. Summon heroes. Defend the castle. Lose, then step into Lost? Come Here, upgrade, and return."],
 ["INTRO_5","Mỗi trận là một lần đốt thời gian có chủ đích. Lâu Đài còn đứng, câu chuyện còn tiếp.","Every battle is time burned on purpose. While the castle stands, the story goes on."],
 ["VN_TITLE","Quốc Vương & Chúa Quỷ","The King & the Demon Lord"],
 ["VN_SKIP","Bỏ qua","Skip"],
 ["VN_HINT","Space / chạm ô thoại: tiếp theo","Space / tap dialogue: next"],
 ["VN_KING","Quốc Vương","The King"],
 ["VN_DEMON","Chúa Quỷ","Demon Lord"],
 ["VN_1","Chúa Quỷ, ngươi lại đến gạ kèo gì nữa?","Demon Lord, what bargain are you peddling this time?"],
 ["VN_2","Một kèo rất hời: ngươi Đốt Thời Gian thủ thành, ta cử quái tới phá Tháp trước. Tháp vỡ mới tới Lâu Đài, công bằng chưa?","A fine bargain: you Burn Time defending, my monsters break your towers first. Only when the towers fall do they reach the castle. Fair, no?"],
 ["VN_3","Công bằng cái nỗi gì. Nhưng được, thua thì ta vào Chơi Thua Vào Đây nâng cấp rồi quay lại.","Fair my crown. But very well — if I lose, I will upgrade in Lost? Come Here and return."],
 ["VN_4","Đó mới là tinh thần. Chọn đi, Quốc Vương.","That is the spirit. Choose, Your Majesty."],
 ["VN_CHOICE_PLAY","Đốt Thời Gian ngay","Burn Time now"],
 ["VN_CHOICE_UPGRADES","Chơi Thua Vào Đây","Lost? Come Here"],
 ["VN_CHOICE_LATER","Để sau","Later"],
 ["SETTINGS_GRAPHICS","Đồ họa","Graphics"],
 ["SETTINGS_VIEW","Chỉnh xa gần","Camera distance"],
 ["VIEW_NEAR","Gần","Near"],
 ["VIEW_BALANCED","Cân bằng","Balanced"],
 ["VIEW_FAR","Xa","Far"],
 ["SETTINGS_UI_SCALE","Tỉ lệ UI trong trận","In-battle UI scale"],
 ["SETTINGS_GIFT_CODE","Gift Code","Gift Code"],
 ["SETTINGS_GIFT_PLACEHOLDER","Nhập Gift Code","Enter Gift Code"],
 ["SETTINGS_GIFT_CLAIM","Nhận","Claim"],
 ["SETTINGS_REPORT","Báo cáo trận đấu","Battle report"],
 ["SETTINGS_REPORT_EXPORT","Xuất (.json)","Export (.json)"],
 ["SETTINGS_RESET_RUN","Reset lần chơi","Reset playthrough"],
 ["SETTINGS_RESET_BTN","Reset…","Reset…"],
 ["COMMON_DONE","Xong","Done"],
 ["COMMON_ON","Bật","On"],
 ["COMMON_OFF","Tắt","Off"],
 ["GIFT_ENTER","Hãy nhập Gift Code.","Please enter a Gift Code."],
 ["GIFT_WRONG","Gift Code không đúng.","Invalid Gift Code."],
 ["GIFT_CLAIMED","Gift Code này đã được nhận rồi.","This Gift Code was already claimed."],
 ["GIFT_REWARD","Đã nhận +{coins} Vàng · +{gems} Linh Thạch · +{shards} Mảnh Vỡ Tinh Thể","Claimed +{coins} Gold · +{gems} Spirit Stones · +{shards} Crystal Shards"],
 /* ---------- Reset lần chơi ---------- */
 ["RESET_TITLE","Reset lần chơi?","Reset playthrough?"],
 ["RESET_INTRO","Toàn bộ tiến trình sẽ bị xóa và chơi lại từ đầu:","All progress will be erased and you start over:"],
 ["RESET_ITEM_CURRENCY","Vàng về 49, Linh Thạch và Mảnh Vỡ Tinh Thể về 0","Gold back to 49, Spirit Stones and Crystal Shards back to 0"],
 ["RESET_ITEM_TREE","Cây kỹ năng Chơi Thua Vào Đây về ban đầu, ẩn hết chờ mở Lâu Đài 50 vàng","The Lost? Come Here skill tree resets, fully hidden until the Castle is unlocked for 50 gold"],
 ["RESET_ITEM_RECORDS","Kỷ lục, số trận và lịch sử trận đấu bị xóa","Records, battle count and battle history are erased"],
 ["RESET_ITEM_RUN","Trận đang chơi (nếu có) bị hủy, không nhận thưởng","The current battle (if any) is cancelled with no rewards"],
 ["RESET_KEEP_SETTINGS_HTML","Cài đặt nhạc, tiếng, rung và đồ họa được giữ nguyên. Việc này <b>không thể hoàn lại</b>.","Music, sound, shake and graphics settings are kept. This <b>cannot be undone</b>."],
 ["RESET_HOLD_HTML","Giữ nút đỏ trong <b>2 giây</b> để xác thực, thả tay ra là hủy.","Hold the red button for <b>2 seconds</b> to confirm; release to cancel."],
 ["RESET_KEEP","Không, giữ lại","No, keep it"],
 ["RESET_HOLD_BTN","Giữ 2 giây để Reset","Hold 2 seconds to Reset"],
 ["RESET_HOLDING","Đang giữ… {n} giây","Holding… {n} sec"],
 /* ---------- Tạm dừng ---------- */
 ["PAUSE_TITLE","Đã Tạm Dừng","Paused"],
 ["PAUSE_HINT","Vòng tròn trên bản đồ là tầm bắn của tháp và Tướng · rê chuột / chạm vào từng đơn vị để xem thống kê đầy đủ · bấm Space hoặc Tiếp Tục để chơi tiếp","Circles on the map are tower and hero ranges · hover / tap a unit for full stats · press Space or Resume to keep playing"],
 ["PAUSE_RESUME","Tiếp Tục","Resume"],
 ["PAUSE_ARIA","Tạm dừng","Pause"],
 ["PAUSE_TAP_AGAIN","Bấm nữa để dừng","Tap again to pause"],
 ["PAUSE_TAP_AGAIN_BANNER","Bấm nữa để dừng!","Tap again to pause!"],
 /* ---------- chọn thẻ / rương ---------- */
 ["LEVELUP_TITLE","Lên Cấp!","Level Up!"],
 ["LEVELUP_HINT","Chọn 1 thẻ nâng cấp","Choose 1 upgrade card"],
 ["LEVELUP_REROLL","Thay Lòng Đổi Dạ · còn {n} lượt","Change of Heart · {n} left"],
 ["LEVELUP_DEFER","Ẩn xuống, chọn phần thưởng sau","Hide it, choose the reward later"],
 ["CARD_START_TITLE","Chọn Thẻ Khởi Đầu","Choose a Starting Card"],
 ["CARD_BOSS_TITLE","Chuẩn Bị Đánh Boss — Chọn 1 Thẻ","Prepare for the Boss — Choose 1 Card"],
 ["CARD_LEVELUP_TITLE","Phần Thưởng Lên Cấp {n}","Level {n} Reward"],
 ["CARD_CHOOSE_TITLE","Chọn Phần Thưởng","Choose a Reward"],
 ["CARD_CHEST_TITLE","Rương {tier} — Chọn 1 Thẻ","{tier} Chest — Choose 1 Card"],
 ["CARD_WAITING_CHESTS"," · Còn {n} rương đang chờ"," · {n} chests waiting"],
 ["CARD_HERO_CAP","Đã đủ Tướng tối đa {n}/{n} — chọn thẻ khác","Hero cap reached {n}/{n} — choose another card"],
 ["REWARD_BTN_ARIA","Mở rương {tier} phần thưởng, đang chờ {n} rương","Open {tier} reward chest, {n} chests waiting"],
 /* ---------- tổng kết ---------- */
 ["SUMMARY_DEFEAT","Lâu Đài Đã Sụp Đổ","The Castle Has Fallen"],
 ["SUMMARY_VICTORY","Thắng Boss Màn {n}!","Stage {n} Boss Defeated!"],
 ["SUMMARY_REPORT","Báo cáo trận đấu","Battle report"],
 ["SUMMARY_DETAIL_SHOW","Xem thống kê chi tiết","Show detailed stats"],
 ["SUMMARY_DETAIL_HIDE","Ẩn thống kê chi tiết","Hide detailed stats"],
 ["SUMMARY_EXPORT","Xuất báo cáo (.json)","Export report (.json)"],
 ["SUMMARY_CONTINUE","Đánh Tiếp Màn Sau","Fight the Next Stage"],
 ["SUMMARY_PLAY_AGAIN","Chơi Lại","Play Again"],
 /* ---------- Credits ---------- */
 ["CREDITS_TITLE","Credits","Credits"],
 ["CREDITS_INTRO","Giấy phép của các asset và thư viện thật sự đang dùng trong game:","Licenses of the assets and libraries actually used in the game:"],
 ["CREDITS_TESTERS_TITLE","Tester tâm huyết hơn 100 giờ chơi","Dedicated testers with over 100 hours played"],
 ["CREDITS_BACK","Quay Lại Menu","Back to Menu"],
 /* ---------- thoát game ---------- */
 ["EXIT_CONFIRM_TEXT","Thoát thật không? Tiến trình nâng cấp vĩnh viễn và kỷ lục đã được lưu.","Really quit? Permanent upgrades and records are saved."],
 ["EXIT_YES","Thoát Thật","Really Quit"],
 ["EXIT_NO","Ở Lại Chơi","Stay and Play"],
 ["EXIT_THANKS","Cảm Ơn Ngài Đã Chơi!","Thank You for Playing!"],
 ["EXIT_BROWSER_TEXT","Trình duyệt không cho đóng tab bằng code nên game dừng tại đây. Tiến trình nâng cấp vĩnh viễn đã lưu an toàn.","The browser does not allow closing the tab by code, so the game stops here. Permanent upgrades are saved safely."],
 ["EXIT_PLAY_AGAIN","Chơi Lại","Play Again"],
];

/* ---------- SOURCE_TEXT: text bảng dữ liệu ----------
   Khóa = câu tiếng Việt gốc trong file dữ liệu (kiểu
   gettext), cột vi lặp lại câu gốc, cột en là bản dịch.
   localizeCatalogs() dùng các hàng này tráo tên/mô tả
   trong SKILLS/TOWERS/MINIONS/MONSTERS/POWER_CARDS/
   SKILL_NODES... tại chỗ. Nhãn chỉ số ngắn dùng chung
   cũng nằm đây để mọi màn hình dịch giống nhau. */
TRANSLATION_ROWS.push(
 /* nhánh cây kỹ năng + phân cấp */
 ["CHUNG","CHUNG","GENERAL"],
 ["LÂU ĐÀI","LÂU ĐÀI","CASTLE"],
 ["THÁP PHỤ","THÁP PHỤ","TOWERS"],
 ["TƯỚNG","TƯỚNG","HEROES"],
 ["THẦN THÔNG","THẦN THÔNG","ULTIMATES"],
 ["Chung","Chung","General"],
 ["Lâu Đài","Lâu Đài","Castle"],
 ["Tháp Phụ","Tháp Phụ","Towers"],
 ["Tướng","Tướng","Heroes"],
 ["Thần Thông","Thần Thông","Ultimates"],
 ["Thường","Thường","Common"],
 ["Hiếm","Hiếm","Rare"],
 ["Sử thi","Sử thi","Epic"],
 ["Huyền thoại","Huyền thoại","Legendary"],
 ["Thần thoại","Thần thoại","Mythic"],
 ["Nhân Phẩm","Nhân Phẩm","Fate"],
 /* tiền tệ / đồ họa (bảng dữ liệu core-save) */
 ["vàng","vàng","gold"],
 ["VÀNG","VÀNG","GOLD"],
 ["Linh Thạch","Linh Thạch","Spirit Stones"],
 ["LINH THẠCH","LINH THẠCH","SPIRIT STONES"],
 ["Mảnh Vỡ Tinh Thể","Mảnh Vỡ Tinh Thể","Crystal Shards"],
 ["MẢNH VỠ TINH THỂ","MẢNH VỠ TINH THỂ","CRYSTAL SHARDS"],
 ["Củ Khoai Tây","Củ Khoai Tây","Potato"],
 ["Máy tính RAM 8Gb","Máy tính RAM 8Gb","8GB RAM PC"],
 ["Siêu Máy Tính Nasa","Siêu Máy Tính Nasa","NASA Supercomputer"],
 /* nút cây kỹ năng: tên */
 ["EXP Nhận Được","EXP Nhận Được","EXP Gained"],
 ["Vàng Quái Rơi","Vàng Quái Rơi","Monster Gold Drop"],
 ["An Ủi Bậc 1","An Ủi Bậc 1","Comfort Tier 1"],
 ["Sát Thương Chuột Bậc 1","Sát Thương Chuột Bậc 1","Mouse Damage Tier 1"],
 ["Sát Thương Chuột Bậc 2","Sát Thương Chuột Bậc 2","Mouse Damage Tier 2"],
 ["Sát Thương Chuột Bậc 3","Sát Thương Chuột Bậc 3","Mouse Damage Tier 3"],
 ["Sát Thương Chuột Bậc 4","Sát Thương Chuột Bậc 4","Mouse Damage Tier 4"],
 ["Sát Thương Chuột Bậc 5","Sát Thương Chuột Bậc 5","Mouse Damage Tier 5"],
 ["Nam Châm Hút Đồ","Nam Châm Hút Đồ","Loot Magnet"],
 ["Tốc Độ Đánh Chuột","Tốc Độ Đánh Chuột","Mouse Attack Speed"],
 ["Tỉ Lệ Chí Mạng Chuột","Tỉ Lệ Chí Mạng Chuột","Mouse Crit Chance"],
 ["Sát Thương Chí Mạng Chuột","Sát Thương Chí Mạng Chuột","Mouse Crit Damage"],
 ["Phạm Vi Vòng Chuột","Phạm Vi Vòng Chuột","Mouse Ring Range"],
 ["Tăng Tốc Game x2","Tăng Tốc Game x2","Game Speed x2"],
 ["Thay Lòng Đổi Dạ","Thay Lòng Đổi Dạ","Change of Heart"],
 ["Sát thương Lâu Đài (Cung)","Sát thương Lâu Đài (Cung)","Castle Damage (Bow)"],
 ["Khiên Lâu Đài","Khiên Lâu Đài","Castle Shield"],
 ["Tốc Độ Bắn Cung","Tốc Độ Bắn Cung","Bow Fire Rate"],
 ["Máu Lâu Đài","Máu Lâu Đài","Castle Health"],
 ["Giáp Lâu Đài","Giáp Lâu Đài","Castle Armor"],
 ["Hồi Máu Lâu Đài","Hồi Máu Lâu Đài","Castle Health Regen"],
 ["Máu + Giáp Toàn Bộ Tháp","Máu + Giáp Toàn Bộ Tháp","All Towers Health + Armor"],
 ["Sát Thương Toàn Bộ Tháp","Sát Thương Toàn Bộ Tháp","All Towers Damage"],
 ["Tốc Độ Bắn Toàn Bộ Tháp","Tốc Độ Bắn Toàn Bộ Tháp","All Towers Fire Rate"],
 ["Máu + Giáp Tháp Thường (Cung, Pháo)","Máu + Giáp Tháp Thường (Cung, Pháo)","Common Towers Health + Armor (Archer, Cannon)"],
 ["Sát Thương Tháp Thường (Cung, Pháo)","Sát Thương Tháp Thường (Cung, Pháo)","Common Towers Damage (Archer, Cannon)"],
 ["Tốc Độ Bắn Tháp Thường (Cung, Pháo)","Tốc Độ Bắn Tháp Thường (Cung, Pháo)","Common Towers Fire Rate (Archer, Cannon)"],
 ["Máu + Giáp Tháp Hiếm (Băng, Độc, Lửa, Sét)","Máu + Giáp Tháp Hiếm (Băng, Độc, Lửa, Sét)","Rare Towers Health + Armor (Frost, Venom, Flame, Tesla)"],
 ["Sát Thương Tháp Hiếm (Băng, Độc, Lửa, Sét)","Sát Thương Tháp Hiếm (Băng, Độc, Lửa, Sét)","Rare Towers Damage (Frost, Venom, Flame, Tesla)"],
 ["Tốc Độ Bắn Tháp Hiếm (Băng, Độc, Lửa, Sét)","Tốc Độ Bắn Tháp Hiếm (Băng, Độc, Lửa, Sét)","Rare Towers Fire Rate (Frost, Venom, Flame, Tesla)"],
 ["Máu + Giáp Tháp Sử thi (Địa Chấn, Hố Đen, Ánh Sáng, Hồi Phục)","Máu + Giáp Tháp Sử thi (Địa Chấn, Hố Đen, Ánh Sáng, Hồi Phục)","Epic Towers Health + Armor (Quake, Void, Light, Heal)"],
 ["Sát Thương Tháp Sử thi (Địa Chấn, Hố Đen, Ánh Sáng, Hồi Phục)","Sát Thương Tháp Sử thi (Địa Chấn, Hố Đen, Ánh Sáng, Hồi Phục)","Epic Towers Damage (Quake, Void, Light, Heal)"],
 ["Tốc Độ Bắn Tháp Sử thi (Địa Chấn, Hố Đen, Ánh Sáng, Hồi Phục)","Tốc Độ Bắn Tháp Sử thi (Địa Chấn, Hố Đen, Ánh Sáng, Hồi Phục)","Epic Towers Fire Rate (Quake, Void, Light, Heal)"],
 ["Mở Slot Tháp","Mở Slot Tháp","Unlock Tower Slot"],
 ["Tháp Cung Khởi Đầu","Tháp Cung Khởi Đầu","Starting Archer Tower"],
 ["Tướng Mạnh Hơn","Tướng Mạnh Hơn","Stronger Heroes"],
 ["Tướng Cứng Cáp","Tướng Cứng Cáp","Tougher Heroes"],
 ["Cung Thủ Thiện Xạ","Cung Thủ Thiện Xạ","Sharpshooter"],
 ["Cung Thủ Thiện Xạ +","Cung Thủ Thiện Xạ +","Sharpshooter +"],
 ["Pháp Sư Bậc Thầy","Pháp Sư Bậc Thầy","Master Mage"],
 ["Sát Thủ Bóng Đêm","Sát Thủ Bóng Đêm","Night Assassin"],
 ["Kỵ Sĩ Xung Phong","Kỵ Sĩ Xung Phong","Charging Knight"],
 ["Kỵ Sĩ Xung Phong +","Kỵ Sĩ Xung Phong +","Charging Knight +"],
 ["Golem Bất Hoại","Golem Bất Hoại","Undying Golem"],
 ["Rồng Chúa","Rồng Chúa","Dragon Lord"],
 ["Hồi Quang Phản Chiếu","Hồi Quang Phản Chiếu","Faster Hero Respawn"],
 ["Tiến Hoá Sớm","Tiến Hoá Sớm","Early Evolution"],
 ["Mở Ô Mưa Tên","Mở Ô Mưa Tên","Unlock Arrow Rain Slot"],
 ["Mở Ô Bão Tuyết","Mở Ô Bão Tuyết","Unlock Blizzard Slot"],
 ["Mở Ô Thiên Thạch","Mở Ô Thiên Thạch","Unlock Meteor Slot"],
 ["Mở Ô Thiên Lôi","Mở Ô Thiên Lôi","Unlock Thunder Slot"],
 ["Hồi Chiêu Thần Thông","Hồi Chiêu Thần Thông","Ultimate Cooldown"],
 ["Hồi Chiêu Thần Thông +","Hồi Chiêu Thần Thông +","Ultimate Cooldown +"],
 ["Sét Giật Chuỗi","Sét Giật Chuỗi","Chain Lightning"],
 ["Chúa Tể Bầu Trời","Chúa Tể Bầu Trời","Lord of the Skies"],
 ["Thời Lượng Thần Thông","Thời Lượng Thần Thông","Ultimate Duration"],
 ["Sát Thương Thiên Kiếp","Sát Thương Thiên Kiếp","Heavenly Tribulation Damage"],
 ["Sát Thương Mưa Tên","Sát Thương Mưa Tên","Arrow Rain Damage"],
 ["Sát Thương Bão Tuyết","Sát Thương Bão Tuyết","Blizzard Damage"],
 ["Sát Thương Thiên Thạch","Sát Thương Thiên Thạch","Meteor Damage"],
 ["Sát Thương Thiên Lôi","Sát Thương Thiên Lôi","Thunder Damage"],
 /* nút cây kỹ năng: nhãn hiệu lực + dòng mô tả */
 ["EXP nhận được","EXP nhận được","EXP gained"],
 ["Vàng quái rơi","Vàng quái rơi","Monster gold drop"],
 ["Sát thương chuột","Sát thương chuột","Mouse damage"],
 ["Nam châm hút vàng + EXP","Nam châm hút vàng + EXP","Magnet pulls gold + EXP"],
 ["Tốc độ đánh chuột","Tốc độ đánh chuột","Mouse attack speed"],
 ["Tỉ lệ chí mạng chuột","Tỉ lệ chí mạng chuột","Mouse crit chance"],
 ["Sát thương chí mạng chuột","Sát thương chí mạng chuột","Mouse crit damage"],
 ["Phạm vi vòng chuột","Phạm vi vòng chuột","Mouse ring range"],
 ["Mở nút tăng tốc x2 trong trận","Mở nút tăng tốc x2 trong trận","Unlock the x2 speed button in battle"],
 ["Chọn lại phần thưởng","Chọn lại phần thưởng","Reroll the reward"],
 ["Khai mở cây kỹ năng","Khai mở cây kỹ năng","Unlock the skill tree"],
 ["Khiên lâu đài","Khiên lâu đài","Castle shield"],
 ["Tốc độ bắn cung lâu đài","Tốc độ bắn cung lâu đài","Castle bow fire rate"],
 ["Máu lâu đài","Máu lâu đài","Castle health"],
 ["Giáp lâu đài (lớp riêng)","Giáp lâu đài (lớp riêng)","Castle armor (separate layer)"],
 ["Hồi máu lâu đài","Hồi máu lâu đài","Castle health regen"],
 ["Máu + Giáp toàn bộ tháp","Máu + Giáp toàn bộ tháp","All towers health + armor"],
 ["Sát thương toàn bộ tháp","Sát thương toàn bộ tháp","All towers damage"],
 ["Tốc độ bắn toàn bộ tháp","Tốc độ bắn toàn bộ tháp","All towers fire rate"],
 ["Máu + Giáp tháp Thường (Cung, Pháo)","Máu + Giáp tháp Thường (Cung, Pháo)","Common towers health + armor (Archer, Cannon)"],
 ["Sát thương tháp Thường (Cung, Pháo)","Sát thương tháp Thường (Cung, Pháo)","Common towers damage (Archer, Cannon)"],
 ["Tốc độ bắn tháp Thường (Cung, Pháo)","Tốc độ bắn tháp Thường (Cung, Pháo)","Common towers fire rate (Archer, Cannon)"],
 ["Máu + Giáp tháp Hiếm (Băng, Độc, Lửa, Sét)","Máu + Giáp tháp Hiếm (Băng, Độc, Lửa, Sét)","Rare towers health + armor (Frost, Venom, Flame, Tesla)"],
 ["Sát thương tháp Hiếm (Băng, Độc, Lửa, Sét)","Sát thương tháp Hiếm (Băng, Độc, Lửa, Sét)","Rare towers damage (Frost, Venom, Flame, Tesla)"],
 ["Tốc độ bắn tháp Hiếm (Băng, Độc, Lửa, Sét)","Tốc độ bắn tháp Hiếm (Băng, Độc, Lửa, Sét)","Rare towers fire rate (Frost, Venom, Flame, Tesla)"],
 ["Máu + Giáp tháp Sử thi (Địa Chấn, Hố Đen, Ánh Sáng, Hồi Phục)","Máu + Giáp tháp Sử thi (Địa Chấn, Hố Đen, Ánh Sáng, Hồi Phục)","Epic towers health + armor (Quake, Void, Light, Heal)"],
 ["Sát thương tháp Sử thi (Địa Chấn, Hố Đen, Ánh Sáng, Hồi Phục)","Sát thương tháp Sử thi (Địa Chấn, Hố Đen, Ánh Sáng, Hồi Phục)","Epic towers damage (Quake, Void, Light, Heal)"],
 ["Tốc độ bắn tháp Sử thi (Địa Chấn, Hố Đen, Ánh Sáng, Hồi Phục)","Tốc độ bắn tháp Sử thi (Địa Chấn, Hố Đen, Ánh Sáng, Hồi Phục)","Epic towers fire rate (Quake, Void, Light, Heal)"],
 ["Mở thêm ô tháp và ô Tướng","Mở thêm ô tháp và ô Tướng","Unlock more tower and hero slots"],
 ["Đầu trận có sẵn 1 Tháp Cung","Đầu trận có sẵn 1 Tháp Cung","Start each battle with 1 Archer Tower"],
 ["Sát thương + Máu + Giáp mọi Tướng","Sát thương + Máu + Giáp mọi Tướng","Damage + Health + Armor for all heroes"],
 ["Máu + Giáp mọi Tướng","Máu + Giáp mọi Tướng","Health + Armor for all heroes"],
 ["Tướng ngã hồi sinh nhanh hơn","Tướng ngã hồi sinh nhanh hơn","Fallen heroes respawn faster"],
 ["Tướng tiến hoá sớm hơn","Tướng tiến hoá sớm hơn","Heroes evolve earlier"],
 ["Thần Thông Mưa Tên, phím 2 — tạm khóa","Thần Thông Mưa Tên, phím 2 — tạm khóa","Arrow Rain ultimate, key 2 — temporarily locked"],
 ["Thần Thông Bão Tuyết, phím 3 — tạm khóa","Thần Thông Bão Tuyết, phím 3 — tạm khóa","Blizzard ultimate, key 3 — temporarily locked"],
 ["Thần Thông Thiên Thạch, phím 4 — tạm khóa","Thần Thông Thiên Thạch, phím 4 — tạm khóa","Meteor ultimate, key 4 — temporarily locked"],
 ["Thần Thông Thiên Lôi, phím 5 — tạm khóa","Thần Thông Thiên Lôi, phím 5 — tạm khóa","Thunder ultimate, key 5 — temporarily locked"],
 ["Giảm hồi chiêu Thần Thông","Giảm hồi chiêu Thần Thông","Reduce ultimate cooldown"],
 ["Chiêu chuột sét lan thêm quái","Chiêu chuột sét lan thêm quái","Mouse strikes chain lightning to more monsters"],
 ["Thời lượng Thần Thông","Thời lượng Thần Thông","Ultimate duration"],
 ["Sát thương Thiên Kiếp","Sát thương Thiên Kiếp","Heavenly Tribulation damage"],
 ["Sát thương Mưa Tên","Sát thương Mưa Tên","Arrow Rain damage"],
 ["Sát thương Bão Tuyết","Sát thương Bão Tuyết","Blizzard damage"],
 ["Sát thương Thiên Thạch","Sát thương Thiên Thạch","Meteor damage"],
 ["Sát thương Thiên Lôi","Sát thương Thiên Lôi","Thunder damage"],
 /* danh hiệu Nhân Phẩm theo cấp */
 ["Dưới Đáy Xã Hội","Dưới Đáy Xã Hội","Bottom of Society"],
 ["Nghèo Cực Nghèo","Nghèo Cực Nghèo","Extremely Poor"],
 ["Được Donate 40k từ người ẩn danh","Được Donate 40k từ người ẩn danh","Gets a 40k donation from an anonymous person"],
 ["Rơi điện thoại không vỡ màn","Rơi điện thoại không vỡ màn","Drops phone, screen survives"],
 ["Mất Ví tiền nhưng tìm lại nguyên vẹn","Mất Ví tiền nhưng tìm lại nguyên vẹn","Loses wallet, finds it intact"],
 ["Vừa kịp Refund game này dưới 2h","Vừa kịp Refund game này dưới 2h","Refunds this game just in time, under 2 hours"],
 ["Được tăng lương dù chả làm gì","Được tăng lương dù chả làm gì","Gets a raise despite doing nothing"],
 ["Trúng số nhưng không để ai biết","Trúng số nhưng không để ai biết","Wins the lottery and tells no one"],
 ["Đến 40 tuổi chưa thấy bệnh gì nặng","Đến 40 tuổi chưa thấy bệnh gì nặng","No serious illness by age 40"],
 ["Làm game AI Slop vẫn bán được 666 bản","Làm game AI Slop vẫn bán được 666 bản","AI slop game still sells 666 copies"],
 ["Phí 1 triệu Vàng với niềm tin là tiền có thể mua được May Mắn","Phí 1 triệu Vàng với niềm tin là tiền có thể mua được May Mắn","Wastes 1 million Gold believing money can buy Luck"],
 /* Thần Thông 1-5 */
 ["Thiên Kiếp","Thiên Kiếp","Heavenly Tribulation"],
 ["Thần Thông ⚡ toàn màn hình: sét giáng mọi quái, choáng ngắn","Thần Thông ⚡ toàn màn hình: sét giáng mọi quái, choáng ngắn","Full-screen ultimate ⚡: lightning strikes all monsters, brief stun"],
 ["Mưa Tên","Mưa Tên","Arrow Rain"],
 ["Toàn màn hình: mưa tên trút xuống mọi quái","Toàn màn hình: mưa tên trút xuống mọi quái","Full screen: arrows rain down on all monsters"],
 ["Bão Tuyết","Bão Tuyết","Blizzard"],
 ["Toàn màn hình: sát thương, làm chậm và đóng băng","Toàn màn hình: sát thương, làm chậm và đóng băng","Full screen: damage, slow and freeze"],
 ["Thiên Thạch","Thiên Thạch","Meteor"],
 ["Toàn màn hình: thiên thạch rơi khắp bản đồ, thiêu đốt","Toàn màn hình: thiên thạch rơi khắp bản đồ, thiêu đốt","Full screen: meteors fall across the map, burning"],
 ["Thiên Lôi","Thiên Lôi","Thunder"],
 ["Toàn màn hình: thiên lôi đánh mọi quái, choáng","Toàn màn hình: thiên lôi đánh mọi quái, choáng","Full screen: thunder strikes all monsters, stuns"],
);
TRANSLATION_ROWS.push(
 /* tháp phụ */
 ["Tháp Cung","Tháp Cung","Archer Tower"],
 ["Bắn nhanh","Bắn nhanh","Fast shots"],
 ["Lv5 ẩn: bắn 3 mũi tên, mũi tên phụ 30% sát thương","Lv5 ẩn: bắn 3 mũi tên, mũi tên phụ 30% sát thương","Lv5 hidden: fires 3 arrows, side arrows deal 30% damage"],
 ["Lv10: bắn 5 mũi tên, mũi tên phụ 50% sát thương","Lv10: bắn 5 mũi tên, mũi tên phụ 50% sát thương","Lv10: fires 5 arrows, side arrows deal 50% damage"],
 ["Cung Thần Tháp","Cung Thần Tháp","Divine Archer Tower"],
 ["Bắn 5 mũi tên mỗi lượt, mũi tên phụ 50% sát thương","Bắn 5 mũi tên mỗi lượt, mũi tên phụ 50% sát thương","Fires 5 arrows per volley, side arrows deal 50% damage"],
 ["Tháp Pháo","Tháp Pháo","Cannon Tower"],
 ["Nổ lan, trị quái đông","Nổ lan, trị quái đông","Splash explosions, great vs crowds"],
 ["Lv5 ẩn: loạt pháo nổ lan diện rộng, 15% choáng 3 giây","Lv5 ẩn: loạt pháo nổ lan diện rộng, 15% choáng 3 giây","Lv5 hidden: AoE cannon volley, 15% stun for 3 sec"],
 ["Lv10: loạt pháo diện rộng lớn, 30% choáng 5 giây, vùng nổ lan 130","Lv10: loạt pháo diện rộng lớn, 30% choáng 5 giây, vùng nổ lan 130","Lv10: huge AoE volley, 30% stun for 5 sec, splash 130"],
 ["Pháo Đài Hủy Diệt","Pháo Đài Hủy Diệt","Destruction Fortress"],
 ["Loạt pháo diện rộng lớn, 30% choáng 5 giây","Loạt pháo diện rộng lớn, 30% choáng 5 giây","Huge AoE volley, 30% stun for 5 sec"],
 ["Tháp Băng","Tháp Băng","Frost Tower"],
 ["Làm chậm quanh tháp","Làm chậm quanh tháp","Slows monsters around the tower"],
 ["Lv5 ẩn: Hào Quang Băng sóng tròn khắp bản đồ, chậm đánh/di chuyển 15% trong 3 giây, hồi 18 giây","Lv5 ẩn: Hào Quang Băng sóng tròn khắp bản đồ, chậm đánh/di chuyển 15% trong 3 giây, hồi 18 giây","Lv5 hidden: Frost Aura ring wave across the map, 15% attack/move slow for 3 sec, 18 sec cooldown"],
 ["Lv10: hào quang hồi 14 giây, chậm 30%, sóng chạm mép quay về 1 lần","Lv10: hào quang hồi 14 giây, chậm 30%, sóng chạm mép quay về 1 lần","Lv10: aura cooldown 14 sec, 30% slow, wave bounces back once at the edge"],
 ["Băng Cung Vĩnh Cửu","Băng Cung Vĩnh Cửu","Eternal Frost Palace"],
 ["Hào Quang Băng hồi 14 giây, chậm 30%, sóng quay về","Hào Quang Băng hồi 14 giây, chậm 30%, sóng quay về","Frost Aura 14 sec cooldown, 30% slow, returning wave"],
 ["Tháp Sét","Tháp Sét","Tesla Tower"],
 ["Sét nhảy chuỗi nhiều quái","Sét nhảy chuỗi nhiều quái","Lightning chains between monsters"],
 ["Lv5 ẩn: sét trời đánh quái máu to nhất, vùng tĩnh điện 5 giây, nhiễm điện nhận thêm 20% sát thương","Lv5 ẩn: sét trời đánh quái máu to nhất, vùng tĩnh điện 5 giây, nhiễm điện nhận thêm 20% sát thương","Lv5 hidden: sky lightning hits the toughest monster, static field 5 sec, shocked monsters take +20% damage"],
 ["Lv10: 3 tia sét trời, vùng tĩnh điện 10 giây, nhiễm điện nhận thêm 40% sát thương","Lv10: 3 tia sét trời, vùng tĩnh điện 10 giây, nhiễm điện nhận thêm 40% sát thương","Lv10: 3 sky lightning bolts, static field 10 sec, shocked monsters take +40% damage"],
 ["Lôi Thần Tháp","Lôi Thần Tháp","Thunder God Tower"],
 ["3 tia sét trời, vùng tĩnh điện 10 giây, nhiễm điện +40% sát thương nhận","3 tia sét trời, vùng tĩnh điện 10 giây, nhiễm điện +40% sát thương nhận","3 sky lightning bolts, static field 10 sec, shocked monsters take +40% damage"],
 ["Tháp Độc","Tháp Độc","Venom Tower"],
 ["Độc rút máu, trị quái trâu","Độc rút máu, trị quái trâu","Poison drains health, melts tanky monsters"],
 ["Lv5 ẩn: độc lan sang quái kề bên, rút 1,5% máu tối đa/giây trong 5 giây","Lv5 ẩn: độc lan sang quái kề bên, rút 1,5% máu tối đa/giây trong 5 giây","Lv5 hidden: poison spreads to nearby monsters, drains 1.5% max health/sec for 5 sec"],
 ["Lv10: độc lan diện rộng xuyên giáp, rút 2,5% máu tối đa/giây trong 8 giây","Lv10: độc lan diện rộng xuyên giáp, rút 2,5% máu tối đa/giây trong 8 giây","Lv10: wide armor-piercing poison spread, drains 2.5% max health/sec for 8 sec"],
 ["Độc Cung Vạn Cổ","Độc Cung Vạn Cổ","Eternal Venom Palace"],
 ["Độc lan diện rộng xuyên giáp, rút 2,5% máu tối đa/giây trong 8 giây","Độc lan diện rộng xuyên giáp, rút 2,5% máu tối đa/giây trong 8 giây","Wide armor-piercing poison spread, drains 2.5% max health/sec for 8 sec"],
 ["Tháp Lửa","Tháp Lửa","Flame Tower"],
 ["Vùng cháy rút máu quái qua","Vùng cháy rút máu quái qua","Burning zone drains passing monsters"],
 ["Lv5 ẩn: vòng lửa biên tròn quanh tháp, thiêu đốt mạnh dần theo cấp","Lv5 ẩn: vòng lửa biên tròn quanh tháp, thiêu đốt mạnh dần theo cấp","Lv5 hidden: ring of fire around the tower, burn grows with level"],
 ["Lv10: thêm 1 tháp ngẫu nhiên có vòng lửa, vùng cháy rộng 130","Lv10: thêm 1 tháp ngẫu nhiên có vòng lửa, vùng cháy rộng 130","Lv10: 1 extra random tower gains a fire ring, burn zone radius 130"],
 ["Hỏa Diệm Tháp","Hỏa Diệm Tháp","Blaze Tower"],
 ["Vòng lửa cho thêm 1 tháp ngẫu nhiên, thiêu đốt cực mạnh","Vòng lửa cho thêm 1 tháp ngẫu nhiên, thiêu đốt cực mạnh","Fire ring for 1 extra random tower, extreme burn"],
 ["Tháp Địa Chấn","Tháp Địa Chấn","Quake Tower"],
 ["Đẩy lùi, choáng quái","Đẩy lùi, choáng quái","Knocks back and stuns monsters"],
 ["Lv5 ẩn: gom quái vào tháp, tháp bất tử 3 giây rồi đẩy văng xa, 15% choáng 3 giây","Lv5 ẩn: gom quái vào tháp, tháp bất tử 3 giây rồi đẩy văng xa, 15% choáng 3 giây","Lv5 hidden: pulls monsters in, tower invulnerable 3 sec then blasts them away, 15% stun for 3 sec"],
 ["Lv10: gom quái, bất tử 5 giây, đẩy văng xa hơn, 30% choáng 5 giây","Lv10: gom quái, bất tử 5 giây, đẩy văng xa hơn, 30% choáng 5 giây","Lv10: pulls monsters in, invulnerable 5 sec, bigger blast, 30% stun for 5 sec"],
 ["Địa Chấn Thiên Tháp","Địa Chấn Thiên Tháp","Heavenly Quake Tower"],
 ["Gom quái bất tử 5 giây rồi đẩy văng, 30% choáng 5 giây","Gom quái bất tử 5 giây rồi đẩy văng, 30% choáng 5 giây","Pulls monsters in, invulnerable 5 sec, then blasts them away, 30% stun for 5 sec"],
 ["Tháp Hố Đen","Tháp Hố Đen","Void Tower"],
 ["Hút gom quái về một điểm","Hút gom quái về một điểm","Pulls monsters into one point"],
 ["Lv5 ẩn: ném bóng trọng lực tạo 1 hố đen siêu to, sau 5 giây vỡ thành hố nhỏ","Lv5 ẩn: ném bóng trọng lực tạo 1 hố đen siêu to, sau 5 giây vỡ thành hố nhỏ","Lv5 hidden: gravity orb creates 1 huge black hole, splits into small holes after 5 sec"],
 ["Lv10: 2 hố đen siêu to, 50% nổ 2 lần, hố tồn tại lâu hơn mỗi cấp","Lv10: 2 hố đen siêu to, 50% nổ 2 lần, hố tồn tại lâu hơn mỗi cấp","Lv10: 2 huge black holes, 50% double explosion, holes last longer per level"],
 ["Hố Đen Vũ Tháp","Hố Đen Vũ Tháp","Cosmic Void Tower"],
 ["2 hố đen siêu to, 50% nổ 2 lần","2 hố đen siêu to, 50% nổ 2 lần","2 huge black holes, 50% double explosion"],
 ["Tháp Ánh Sáng","Tháp Ánh Sáng","Light Tower"],
 ["Tia sáng tăng dần, trị Boss","Tia sáng tăng dần, trị Boss","Ramping beam, melts bosses"],
 ["Lv5 ẩn: tia sáng ngang hoặc dọc quét cố định toàn bản đồ, hồi 22 giây; đánh lan 5 mục tiêu giảm dần","Lv5 ẩn: tia sáng ngang hoặc dọc quét cố định toàn bản đồ, hồi 22 giây; đánh lan 5 mục tiêu giảm dần","Lv5 hidden: fixed horizontal or vertical beam sweeping the whole map, 22 sec cooldown; chains to 5 targets with falloff"],
 ["Lv10: laze hồi 18 giây, quét chạm mép quay lại; 50% biến thành chữ thập ánh sáng xoay 2 vòng theo chiều kim đồng hồ","Lv10: laze hồi 18 giây, quét chạm mép quay lại; 50% biến thành chữ thập ánh sáng xoay 2 vòng theo chiều kim đồng hồ","Lv10: laser 18 sec cooldown, bounces back at the edge; 50% becomes a light cross rotating 2 clockwise turns"],
 ["Thánh Quang Tháp","Thánh Quang Tháp","Holy Light Tower"],
 ["Laze quét toàn bản đồ hồi 18 giây, chạm mép quay lại hoặc chữ thập xoay 2 vòng","Laze quét toàn bản đồ hồi 18 giây, chạm mép quay lại hoặc chữ thập xoay 2 vòng","Map-wide laser, 18 sec cooldown, bounces back or becomes a 2-turn rotating cross"],
 ["Tháp Hồi Phục","Tháp Hồi Phục","Heal Tower"],
 ["Hồi máu, tạo giáp đồng đội","Hồi máu, tạo giáp đồng đội","Heals and armors allies"],
 ["Lv5 ẩn: mỗi 20 giây hồi đầy máu tháp thấp máu nhất","Lv5 ẩn: mỗi 20 giây hồi đầy máu tháp thấp máu nhất","Lv5 hidden: every 20 sec fully heals the lowest-health tower"],
 ["Lv10: mỗi 30 giây hồi phục 1 tháp vỡ gần đây","Lv10: mỗi 30 giây hồi phục 1 tháp vỡ gần đây","Lv10: every 30 sec revives 1 recently broken tower"],
 ["Thần Y Tháp","Thần Y Tháp","Divine Healer Tower"],
 ["Hồi đầy tháp thấp máu nhất và hồi phục tháp vỡ","Hồi đầy tháp thấp máu nhất và hồi phục tháp vỡ","Fully heals the lowest tower and revives broken towers"],
 /* Tướng */
 ["Kiếm Sĩ","Kiếm Sĩ","Swordsman"],
 ["Chém cận chiến trước mặt","Chém cận chiến trước mặt","Melee slashes in front"],
 ["Chém Vòng Xoáy","Chém Vòng Xoáy","Whirlwind Slash"],
 ["Chém vòng quanh người, trúng mọi quái sát bên","Chém vòng quanh người, trúng mọi quái sát bên","Spins and hits every monster beside him"],
 ["Kiếm Thánh","Kiếm Thánh","Sword Saint"],
 ["Chém lan vòng rộng hơn, +25% chí mạng","Chém lan vòng rộng hơn, +25% chí mạng","Wider spin, +25% crit"],
 ["Khiên Binh","Khiên Binh","Shieldbearer"],
 ["Máu dày, đứng trước chịu đòn cho đồng đội","Máu dày, đứng trước chịu đòn cho đồng đội","Tanky, stands in front taking hits for allies"],
 ["Khiêu Khích + Khiên","Khiêu Khích + Khiên","Taunt + Shield"],
 ["Hét khiêu khích quái đuổi theo mình và dựng khiên giảm sát thương","Hét khiêu khích quái đuổi theo mình và dựng khiên giảm sát thương","Taunts monsters to chase him and raises a damage-reducing shield"],
 ["Thần Thuẫn","Thần Thuẫn","Divine Aegis"],
 ["Giảm 50% sát thương nhận, khiêu khích toàn vùng rộng","Giảm 50% sát thương nhận, khiêu khích toàn vùng rộng","50% damage reduction, wide-area taunt"],
 ["Cung Thủ","Cung Thủ","Archer"],
 ["Loạt Tên","Loạt Tên","Arrow Volley"],
 ["Bắn loạt 5 mũi tên vào các quái gần nhất","Bắn loạt 5 mũi tên vào các quái gần nhất","Fires a volley of 5 arrows at the nearest monsters"],
 ["Xạ Thần","Xạ Thần","Arrow God"],
 ["Bắn 2 mũi tên mỗi đòn, loạt tên 8 mũi tên","Bắn 2 mũi tên mỗi đòn, loạt tên 8 mũi tên","2 arrows per shot, 8-arrow volley"],
 ["Pháp Sư Lửa","Pháp Sư Lửa","Pyromancer"],
 ["Nổ phép diện rộng","Nổ phép diện rộng","Wide-area magic explosions"],
 ["Bùng Nổ Phép","Bùng Nổ Phép","Arcane Blast"],
 ["Nổ phép diện rộng vào cụm quái đông nhất, thiêu đốt","Nổ phép diện rộng vào cụm quái đông nhất, thiêu đốt","Blasts the densest monster cluster, burning"],
 ["Hỏa Thần","Hỏa Thần","Fire God"],
 ["Nổ phép diện rộng hơn, mọi đòn thiêu đốt","Nổ phép diện rộng hơn, mọi đòn thiêu đốt","Bigger blasts, every hit burns"],
 ["Pháp Sư Băng","Pháp Sư Băng","Cryomancer"],
 ["Đạn băng làm chậm một vùng","Đạn băng làm chậm một vùng","Ice bolts slow an area"],
 ["Bão Băng","Bão Băng","Ice Storm"],
 ["Bão băng làm chậm và đóng băng cụm quái","Bão băng làm chậm và đóng băng cụm quái","Ice storm slows and freezes a monster cluster"],
 ["Băng Thần","Băng Thần","Frost God"],
 ["Đạn băng đóng băng quái thường xuyên hơn","Đạn băng đóng băng quái thường xuyên hơn","Ice bolts freeze monsters more often"],
 ["Sát Thủ","Sát Thủ","Assassin"],
 ["Ám sát quái máu cao nhất","Ám sát quái máu cao nhất","Assassinates the toughest monster"],
 ["Tàng Hình Ám Sát","Tàng Hình Ám Sát","Stealth Assassination"],
 ["Tàng hình ra sau lưng quái máu cao nhất, đòn chí mạng 300% sát thương","Tàng hình ra sau lưng quái máu cao nhất, đòn chí mạng 300% sát thương","Vanishes behind the toughest monster, 300% crit strike"],
 ["Ảnh Thần","Ảnh Thần","Shadow God"],
 ["Ám sát chí mạng gần như chắc chắn, tàng hình lâu hơn","Ám sát chí mạng gần như chắc chắn, tàng hình lâu hơn","Near-guaranteed assassination crits, longer stealth"],
 ["Kỵ Sĩ","Kỵ Sĩ","Knight"],
 ["Lao thẳng, húc văng quái","Lao thẳng, húc văng quái","Charges straight, ramming monsters away"],
 ["Xung Phong","Xung Phong","Charge"],
 ["Lao dài xuyên đội hình quái, húc văng và làm choáng","Lao dài xuyên đội hình quái, húc văng và làm choáng","Long charge through the monster ranks, ramming and stunning"],
 ["Thánh Kỵ Sĩ","Thánh Kỵ Sĩ","Holy Knight"],
 ["Lao húc xa và mạnh hơn, choáng lâu hơn","Lao húc xa và mạnh hơn, choáng lâu hơn","Longer, stronger charge, longer stun"],
 ["Mục Sư","Mục Sư","Priest"],
 ["Hồi máu Tướng và lâu đài","Hồi máu Tướng và lâu đài","Heals heroes and the castle"],
 ["Hồi Máu Diện Rộng","Hồi Máu Diện Rộng","Mass Heal"],
 ["Hồi máu cho mọi tướng và lâu đài","Hồi máu cho mọi tướng và lâu đài","Heals all heroes and the castle"],
 ["Đại Giáo Chủ","Đại Giáo Chủ","High Priest"],
 ["Hồi máu gấp đôi, hào quang hồi máu cho mọi Tướng","Hồi máu gấp đôi, hào quang hồi máu cho mọi Tướng","Double healing, healing aura for all heroes"],
 ["Golem","Golem","Golem"],
 ["Máu dày, dậm đất choáng rộng","Máu dày, dậm đất choáng rộng","Tanky, ground slam stuns wide"],
 ["Đập Đất","Đập Đất","Ground Slam"],
 ["Đập đất choáng và đẩy lùi quái quanh người","Đập đất choáng và đẩy lùi quái quanh người","Slams the ground, stunning and knocking back nearby monsters"],
 ["Golem Titan","Golem Titan","Titan Golem"],
 ["Giảm 40% sát thương nhận, đập đất diện rộng hơn","Giảm 40% sát thương nhận, đập đất diện rộng hơn","40% damage reduction, wider ground slam"],
 ["Rồng Con","Rồng Con","Baby Dragon"],
 ["Bay phun lửa hình quạt","Bay phun lửa hình quạt","Flies and breathes cone fire"],
 ["Phun Lửa Hình Quạt","Phun Lửa Hình Quạt","Cone Fire Breath"],
 ["Phun lửa hình quạt thiêu quái phía trước","Phun lửa hình quạt thiêu quái phía trước","Breathes cone fire at monsters ahead"],
 ["Cổ Long","Cổ Long","Ancient Dragon"],
 ["Phun lửa hình quạt rộng và xa hơn, thiêu đốt mạnh","Phun lửa hình quạt rộng và xa hơn, thiêu đốt mạnh","Wider, longer cone fire, heavy burn"],
 /* quái + Boss */
 ["Slime","Slime","Slime"],
 ["Yêu Tinh","Yêu Tinh","Goblin"],
 ["Sói Nhanh","Sói Nhanh","Swift Wolf"],
 ["Dơi","Dơi","Cave Bat"],
 ["Xương Giáp","Xương Giáp","Armored Skeleton"],
 ["Quái Nổ","Quái Nổ","Bomber"],
 ["Pháp Sư Quái","Pháp Sư Quái","Monster Shaman"],
 ["Quỷ Trâu","Quỷ Trâu","Buffalo Ogre"],
 ["Orc Cận Chiến","Orc Cận Chiến","Orc Brawler"],
 ["Xác Sống","Xác Sống","Zombie"],
 ["Bọ Cạp Cát","Bọ Cạp Cát","Sand Scorpion"],
 ["Golem Đá","Golem Đá","Stone Golem"],
 ["Ma Trắng","Ma Trắng","White Ghost"],
 ["Nhện Sao","Nhện Sao","Star Spider"],
 ["Thụ Yêu","Thụ Yêu","Treant"],
 ["Ấu Long","Ấu Long","Young Wyvern"],
 ["Ma Trơi","Ma Trơi","Will-o'-Wisp"],
 ["Rương Quái","Rương Quái","Chestling"],
 ["GIÃ GẠO VƯƠNG","GIÃ GẠO VƯƠNG","RICE-POUNDING KING"],
 ["Giã Gạo Vương","Giã Gạo Vương","Rice-Pounding King"],
 /* thẻ sức mạnh */
 ["Sát Thương Chuột +20%","Sát Thương Chuột +20%","Mouse Damage +20%"],
 ["Rê chuột gây sát thương mạnh hơn","Rê chuột gây sát thương mạnh hơn","Mouse hover deals more damage"],
 ["Vòng Chuột Rộng Hơn","Vòng Chuột Rộng Hơn","Wider Mouse Ring"],
 ["Vòng chuột rộng hơn","Vòng chuột rộng hơn","Wider mouse ring"],
 ["Đánh Nhanh Hơn","Đánh Nhanh Hơn","Faster Strikes"],
 ["Chuột đánh nhanh hơn","Chuột đánh nhanh hơn","Mouse strikes faster"],
 ["Chí Mạng","Chí Mạng","Critical"],
 ["Chí mạng thường xuyên hơn","Chí mạng thường xuyên hơn","Crit more often"],
 ["Thần Thông Mạnh Hơn","Thần Thông Mạnh Hơn","Stronger Ultimates"],
 ["Thần Thông mạnh hơn","Thần Thông mạnh hơn","Ultimates are stronger"],
 ["Tháp Cứng Cáp","Tháp Cứng Cáp","Tougher Towers"],
 ["Lâu đài và tháp cứng hơn","Lâu đài và tháp cứng hơn","Castle and towers are tougher"],
 ["Hồi Phục Lâu Đài","Hồi Phục Lâu Đài","Castle Regeneration"],
 ["Lâu đài tự hồi máu","Lâu đài tự hồi máu","Castle regenerates health"],
 ["Khiên Năng Lượng","Khiên Năng Lượng","Energy Shield"],
 ["Khiên Lâu Đài + toàn bộ tháp","Khiên Lâu Đài + toàn bộ tháp","Shield for the castle and all towers"],
 ["Mọt Sách","Mọt Sách","Bookworm"],
 ["Nhận EXP nhiều hơn","Nhận EXP nhiều hơn","Gain more EXP"],
 ["Săn Vàng","Săn Vàng","Gold Hunter"],
 ["Quái rơi vàng nhiều hơn","Quái rơi vàng nhiều hơn","Monsters drop more gold"],
 ["Sét Lan","Sét Lan","Chain Lightning"],
 ["Chuột giật lan quái gần","Chuột giật lan quái gần","Mouse zaps chain to nearby monsters"],
 ["Chuột Lửa","Chuột Lửa","Fire Mouse"],
 ["Chuột đốt cháy quái","Chuột đốt cháy quái","Mouse burns monsters"],
 ["Chuột Băng","Chuột Băng","Frost Mouse"],
 ["Chuột đóng băng quái","Chuột đóng băng quái","Mouse freezes monsters"],
 ["Tất Cả Tháp Phụ Mạnh Hơn","Tất Cả Tháp Phụ Mạnh Hơn","All Towers Stronger"],
 ["Tháp phụ mạnh và cứng hơn","Tháp phụ mạnh và cứng hơn","Towers are stronger and tougher"],
 ["Cung Lâu Đài","Cung Lâu Đài","Castle Bow"],
 ["Cung lâu đài mạnh hơn","Cung lâu đài mạnh hơn","Castle bow is stronger"],
 ["Tướng mạnh và cứng hơn","Tướng mạnh và cứng hơn","Heroes are stronger and tougher"],
 ["Hồi Máu Lớn","Hồi Máu Lớn","Greater Heal"],
 ["Hồi máu lâu đài và Tướng","Hồi máu lâu đài và Tướng","Heal the castle and heroes"],
 ["Bẫy Băng","Bẫy Băng","Frost Trap"],
 ["Bẫy băng rút máu lâu dài, chậm nhẹ quái qua","Bẫy băng rút máu lâu dài, chậm nhẹ quái qua","Frost trap drains health over time, lightly slows passing monsters"],
 ["Bẫy Lửa","Bẫy Lửa","Fire Trap"],
 ["Bẫy thiêu đốt quái qua","Bẫy thiêu đốt quái qua","Trap burns passing monsters"],
 ["Bẫy Độc","Bẫy Độc","Poison Trap"],
 ["Bẫy độc rút máu và Giáp","Bẫy độc rút máu và Giáp","Poison trap drains health and armor"],
 ["Bẫy Sét","Bẫy Sét","Lightning Trap"],
 ["Bẫy sét giật chuỗi, đốt điện lâu dài","Bẫy sét giật chuỗi, đốt điện lâu dài","Lightning trap chains and electrocutes over time"],
 ["Bẫy Ánh Sáng","Bẫy Ánh Sáng","Light Trap"],
 ["Bẫy xóa buff quái","Bẫy xóa buff quái","Trap strips monster buffs"],
 ["Sóng Xung Kích","Sóng Xung Kích","Shockwave"],
 ["Sóng đẩy lùi quanh tháp","Sóng đẩy lùi quanh tháp","Knockback wave around towers"],
 ["Hút vàng và EXP về lâu đài","Hút vàng và EXP về lâu đài","Pull gold and EXP to the castle"],
 ["Gia Cố Tất Cả Tháp Phụ","Gia Cố Tất Cả Tháp Phụ","Fortify All Towers"],
 ["Tháp phụ máu dày hơn","Tháp phụ máu dày hơn","Towers have more health"],
 ["Sửa Chữa Khẩn Cấp","Sửa Chữa Khẩn Cấp","Emergency Repair"],
 ["Sửa tháp, hồi máu Tướng","Sửa tháp, hồi máu Tướng","Repair towers, heal heroes"],
 ["Tướng máu dày hơn","Tướng máu dày hơn","Heroes have more health"],
 ["Tướng hồi sinh nhanh hơn","Tướng hồi sinh nhanh hơn","Heroes respawn faster"],
 ["Khiên Bất Hoại","Khiên Bất Hoại","Undying Shield"],
 ["Khiên lâu đài lớn, hồi đầy","Khiên lâu đài lớn, hồi đầy","Huge castle shield, fully restored"],
 ["Thiên Mệnh","Thiên Mệnh","Heavenly Fate"],
 ["Hồi đầy máu toàn đội","Hồi đầy máu toàn đội","Fully heal the whole team"],
 ["Chí Mạng +6%","Chí Mạng +6%","Critical +6%"],
 ["Tỉ lệ chí mạng +6%","Tỉ lệ chí mạng +6%","Crit chance +6%"],
 ["Thần Thông mạnh hơn · cần mở ít nhất 1 Thần Thông","Thần Thông mạnh hơn · cần mở ít nhất 1 Thần Thông","Ultimates are stronger · requires at least 1 Ultimate unlocked"],
 ["Tháp Cứng Cáp +15%","Tháp Cứng Cáp +15%","Tougher Towers +15%"],
 ["Máu Lâu Đài và tháp +15%","Máu Lâu Đài và tháp +15%","Castle and tower health +15%"],
 ["Khiên Năng Lượng +20%","Khiên Năng Lượng +20%","Energy Shield +20%"],
 ["Khiên bằng 20% máu tối đa Lâu Đài và tháp","Khiên bằng 20% máu tối đa Lâu Đài và tháp","Shield equal to 20% of castle and tower max health"],
 ["Tất Cả Tháp Phụ Mạnh Hơn +20%","Tất Cả Tháp Phụ Mạnh Hơn +20%","All Towers Stronger +20%"],
 ["Sát thương tháp phụ +20%","Sát thương tháp phụ +20%","Tower damage +20%"],
 ["Tướng Mạnh Hơn +20%","Tướng Mạnh Hơn +20%","Heroes Stronger +20%"],
 ["Sát thương Tướng +20%","Sát thương Tướng +20%","Hero damage +20%"],
 ["Gia Cố Tất Cả Tháp Phụ +15%","Gia Cố Tất Cả Tháp Phụ +15%","Fortify All Towers +15%"],
 ["Máu tháp phụ +15%","Máu tháp phụ +15%","Tower health +15%"],
 ["Hồi đầy máu và bất tử toàn đội 5 giây","Hồi đầy máu và bất tử toàn đội 5 giây","Fully heal and make the whole team invulnerable for 5 seconds"],
 ["Bẫy băng rút máu, chậm nhẹ quái qua · ảnh hưởng 3 giây, +1 giây/cấp bẫy","Bẫy băng rút máu, chậm nhẹ quái qua · ảnh hưởng 3 giây, +1 giây/cấp bẫy","Frost trap drains health and lightly slows passing monsters · lasts 3 sec, +1 sec/trap level"],
 ["Bẫy thiêu đốt quái qua · ảnh hưởng 3 giây, +1 giây/cấp bẫy","Bẫy thiêu đốt quái qua · ảnh hưởng 3 giây, +1 giây/cấp bẫy","Trap burns passing monsters · lasts 3 sec, +1 sec/trap level"],
 ["Bẫy độc rút máu và Giáp · ảnh hưởng 3 giây, +1 giây/cấp bẫy","Bẫy độc rút máu và Giáp · ảnh hưởng 3 giây, +1 giây/cấp bẫy","Poison trap drains health and armor · lasts 3 sec, +1 sec/trap level"],
 ["Bẫy sét giật chuỗi, đốt điện · ảnh hưởng 3 giây, +1 giây/cấp bẫy","Bẫy sét giật chuỗi, đốt điện · ảnh hưởng 3 giây, +1 giây/cấp bẫy","Lightning trap chains and electrocutes · lasts 3 sec, +1 sec/trap level"],
 ["Bẫy xóa buff quái · ảnh hưởng 3 giây, +1 giây/cấp bẫy","Bẫy xóa buff quái · ảnh hưởng 3 giây, +1 giây/cấp bẫy","Trap strips monster buffs · lasts 3 sec, +1 sec/trap level"],
 ["Thời gian ảnh hưởng","Thời gian ảnh hưởng","Effect duration"],
 ["Bất tử toàn đội","Bất tử toàn đội","Team invulnerability"],
 ["máu tối đa","máu tối đa","max health"],
 ["Bão Nguyên Tố","Bão Nguyên Tố","Elemental Storm"],
 ["Sóng xung kích, chuột nguyên tố","Sóng xung kích, chuột nguyên tố","Shockwave, elemental mouse"],
 ["Chúa Tể Chiến Trường","Chúa Tể Chiến Trường","Warlord"],
 ["Toàn đội lên cấp","Toàn đội lên cấp","Whole team levels up"],
 /* bẫy */
 ["Ánh Sáng","Ánh Sáng","Light"],
 ["Sét","Sét","Lightning"],
 ["Lửa","Lửa","Fire"],
 ["Độc","Độc","Poison"],
 ["Băng","Băng","Frost"],
 /* chỉ số vĩnh viễn (STATS) */
 ["Sát Thương Chuột","Sát Thương Chuột","Mouse Damage"],
 ["Sát Thương Của Tướng","Sát Thương Của Tướng","Hero Damage"],
 ["Máu Của Tướng","Máu Của Tướng","Hero Health"],
 ["Máu Toàn Bộ Tháp","Máu Toàn Bộ Tháp","All Towers Health"],
 ["Số Mũi Tên Cung","Số Mũi Tên Cung","Bow Arrows"],
);
TRANSLATION_ROWS.push(
 /* nhãn chỉ số dùng chung mọi màn hình */
 ["Cấp","Cấp","Level"],
 ["Sát thương","Sát thương","Damage"],
 ["Tầm bắn","Tầm bắn","Range"],
 ["Tầm đánh","Tầm đánh","Attack range"],
 ["Tốc độ","Tốc độ","Speed"],
 ["Sử Thi","Sử Thi","Epic"],
 ["Huyền Thoại","Huyền Thoại","Legendary"],
 ["Thần Thoại","Thần Thoại","Mythic"],
 ["Tốc độ bắn","Tốc độ bắn","Fire rate"],
 ["Tốc độ đánh","Tốc độ đánh","Attack speed"],
 ["Máu","Máu","Health"],
 ["Giáp","Giáp","Armor"],
 ["Phân cấp","Phân cấp","Rarity"],
 ["Có","Có","Yes"],
 ["Không","Không","No"],
 ["Tính năng ẩn","Tính năng ẩn","Hidden feature"],
 ["Cấp 10","Cấp 10","Level 10"],
 ["Hỗ trợ","Hỗ trợ","Support"],
 ["Hồi máu","Hồi máu","Heal"],
 ["Hồi chiêu skill","Hồi chiêu skill","Skill cooldown"],
 ["Tiến hoá","Tiến hoá","Evolution"],
 ["Lột xác","Lột xác","Metamorphosis"],
 ["Tiến hoá cuối","Tiến hoá cuối","Final evolution"],
 ["Rất nhanh","Rất nhanh","Very fast"],
 ["Nhanh","Nhanh","Fast"],
 ["Vừa","Vừa","Medium"],
 ["Chậm","Chậm","Slow"],
 ["Rất chậm","Rất chậm","Very slow"],
 ["sẵn sàng","sẵn sàng","ready"],
 ["Khiên","Khiên","Shield"],
 ["Tốc độ bắn cung","Tốc độ bắn cung","Bow fire rate"],
 ["Tầm bắn cung","Tầm bắn cung","Bow range"],
 ["DPS lý thuyết","DPS lý thuyết","Theoretical DPS"],
 ["DPS thực 10 giây","DPS thực 10 giây","Real DPS (10 sec)"],
 ["DPS cung lý thuyết","DPS cung lý thuyết","Bow theoretical DPS"],
 ["DPS cung thực 10 giây","DPS cung thực 10 giây","Bow real DPS (10 sec)"],
 ["DPS chuột thực 10 giây","DPS chuột thực 10 giây","Mouse real DPS (10 sec)"],
 ["Tổng sát thương","Tổng sát thương","Total damage"],
 ["Số quái đã hạ","Số quái đã hạ","Monsters slain"],
 ["Tổng số quái đã hạ","Tổng số quái đã hạ","Total monsters slain"],
 ["Quái cung đã hạ","Quái cung đã hạ","Monsters slain by the bow"],
 ["Quái chuột đã hạ","Quái chuột đã hạ","Monsters slain by the mouse"],
 ["Chiêu chuột","Chiêu chuột","Mouse strike"],
 ["Sóng xung kích","Sóng xung kích","Shockwave"],
 ["Lâu đài · Cung","Lâu đài · Cung","Castle · Bow"],
 ["Lâu đài","Lâu đài","Castle"],
 ["Bẫy","Bẫy","Trap"],
 ["Khác","Khác","Other"],
 ["Vật lý","Vật lý","Physical"],
 ["Phép","Phép","Magic"],
 ["50% Vật lý · 50% Phép","50% Vật lý · 50% Phép","50% Physical · 50% Magic"],
 ["Rương Bản Đồ","Rương Bản Đồ","Map Chest"],
 ["Chưa hồi","Chưa hồi","No regen yet"],
 ["Chưa có Giáp","Chưa có Giáp","No armor yet"],
 ["Chưa mở","Chưa mở","Not unlocked"],
 ["Chưa hút","Chưa hút","Not pulling yet"],
 ["Chưa mở khiên","Chưa mở khiên","Shield not unlocked"],
 ["Đã mở","Đã mở","Unlocked"],
 ["Mở mới","Mở mới","New unlock"],
 ["Khiên tối đa","Khiên tối đa","Max shield"],
 ["Khiên hiện tại","Khiên hiện tại","Current shield"],
 ["Trạng thái khiên","Trạng thái khiên","Shield status"],
 ["hồi đầy ngay","hồi đầy ngay","fully restored"],
 ["hồi đầy","hồi đầy","fully restored"],
 ["đầy","đầy","full"],
 ["chưa mở","chưa mở","not unlocked"],
 ["Máu tháp phụ","Máu tháp phụ","Tower health"],
 ["Máu Tướng","Máu Tướng","Hero health"],
 ["≥ 75% tháp cùng cấp","≥ 75% tháp cùng cấp","≥ 75% of same-level tower"],
 ["Hồi máu ngay","Hồi máu ngay","Instant heal"],
 ["Tỉ lệ chí mạng","Tỉ lệ chí mạng","Crit chance"],
 ["Sát thương chí mạng","Sát thương chí mạng","Crit damage"],
 ["Sát thương skill 1–5","Sát thương skill 1–5","Skill 1–5 damage"],
 ["Nhận ngay","Nhận ngay","Gain now"],
 ["Sét lan từ chuột","Sét lan từ chuột","Mouse chain lightning"],
 ["Đốt cháy quái","Đốt cháy quái","Burn monsters"],
 ["Đóng băng quái","Đóng băng quái","Freeze monsters"],
 ["Sát thương tháp phụ","Sát thương tháp phụ","Tower damage"],
 ["Sát thương cung","Sát thương cung","Bow damage"],
 ["Số mũi tên","Số mũi tên","Arrows"],
 ["Sát thương tướng","Sát thương tướng","Hero damage"],
 ["Máu của tướng","Máu của tướng","Hero health"],
 ["Hồi máu cho Tướng","Hồi máu cho Tướng","Heal heroes"],
 ["Hồi máu cho tướng","Hồi máu cho tướng","Heal heroes"],
 ["Đã đặt","Đã đặt","Placed"],
 ["chưa đặt","chưa đặt","not placed"],
 ["Tổng bẫy","Tổng bẫy","Total traps"],
 ["Nâng cấp","Nâng cấp","Upgrade"],
 ["Cấp cộng","Cấp cộng","Levels gained"],
 ["Rút máu băng","Rút máu băng","Frost drain"],
 ["Thời gian rút máu","Thời gian rút máu","Drain duration"],
 ["Làm chậm nhẹ","Làm chậm nhẹ","Light slow"],
 ["Thời gian chậm","Thời gian chậm","Slow duration"],
 ["Làm chậm tối đa","Làm chậm tối đa","Max slow"],
 ["Đốt máu","Đốt máu","Burn"],
 ["Thời gian đốt","Thời gian đốt","Burn duration"],
 ["Độc rút máu","Độc rút máu","Poison drain"],
 ["Thời gian độc","Thời gian độc","Poison duration"],
 ["Đốt giáp","Đốt giáp","Armor burn"],
 ["Đốt giáp tối đa","Đốt giáp tối đa","Max armor burn"],
 ["Giật lan","Giật lan","Chain zap"],
 ["Sát thương giật lan","Sát thương giật lan","Chain zap damage"],
 ["Đốt điện","Đốt điện","Electrocute"],
 ["Thời gian đốt điện","Thời gian đốt điện","Electrocute duration"],
 ["Xóa buff","Xóa buff","Strip buffs"],
 ["Cấp nam châm","Cấp nam châm","Magnet level"],
 ["Món xa nhất","Món xa nhất","Farthest loot"],
 ["Sửa tháp phụ","Sửa tháp phụ","Repair towers"],
 ["Hồi sinh của tướng","Hồi sinh của tướng","Hero respawn"],
 ["Thiêu đốt từ chuột","Thiêu đốt từ chuột","Mouse burn"],
 ["Đóng băng từ chuột","Đóng băng từ chuột","Mouse freeze"],
 ["Tháp phụ","Tháp phụ","Towers"],
 ["Trần tháp","Trần tháp","Tower cap"],
 ["Cung lâu đài","Cung lâu đài","Castle bow"],
 ["Dựng lại tháp, máu đầy","Dựng lại tháp, máu đầy","Rebuild the tower at full health"],
 ["Dựng lại mọi tháp vỡ, máu đầy","Dựng lại mọi tháp vỡ, máu đầy","Rebuild all broken towers at full health"],
 ["Sóng xung kích + sét lan","Sóng xung kích + sét lan","Shockwave + chain lightning"],
 ["Lâu đài + tháp cứng hơn","Lâu đài + tháp cứng hơn","Tougher castle + towers"],
 ["Bẫy băng rút máu, chậm nhẹ","Bẫy băng rút máu, chậm nhẹ","Frost trap drains health, light slow"],
 ["Bẫy sét: giật chuỗi, đốt điện","Bẫy sét: giật chuỗi, đốt điện","Lightning trap: chain zap, electrocute"],
 ["Bẫy ánh sáng: xóa buff","Bẫy ánh sáng: xóa buff","Light trap: strips buffs"],
 ["Hồi máu Tướng + lâu đài","Hồi máu Tướng + lâu đài","Heal heroes + castle"],
 ["Phun lửa hình quạt","Phun lửa hình quạt","Cone fire breath"],
 ["Dậm đất choáng diện rộng","Dậm đất choáng diện rộng","Ground slam stuns wide"],
 ["Tăng sức mạnh","Tăng sức mạnh","Power up"],
 /* mô tả hiệu ứng bẫy (tooltip tạm dừng) */
 ["Rút máu băng theo giây trong 8 giây sau khi quái qua bẫy + chậm nhẹ 20% đúng 1 giây (tối đa 28%; boss một nửa), không giữ quái tại bẫy","Rút máu băng theo giây trong 8 giây sau khi quái qua bẫy + chậm nhẹ 20% đúng 1 giây (tối đa 28%; boss một nửa), không giữ quái tại bẫy","Frost drains health per second for 8 sec after monsters cross the trap + 20% light slow for exactly 1 sec (max 28%; half on bosses), never holds monsters at the trap"],
 ["Đốt máu theo giây trong 8 giây (cấp cao lâu hơn)","Đốt máu theo giây trong 8 giây (cấp cao lâu hơn)","Burns health per second for 8 sec (longer at higher levels)"],
 ["Độc rút máu 10 giây + đốt giáp của quái (tối đa 24 điểm, boss 12)","Độc rút máu 10 giây + đốt giáp của quái (tối đa 24 điểm, boss 12)","Poison drains health for 10 sec + burns monster armor (max 24, bosses 12)"],
 ["Sét giật lan 2 quái gần ở 60% sát thương + đốt điện theo giây trong 8 giây, không choáng giữ quái","Sét giật lan 2 quái gần ở 60% sát thương + đốt điện theo giây trong 8 giây, không choáng giữ quái","Lightning chains to 2 nearby monsters at 60% damage + electrocutes per second for 8 sec, no stun-hold"],
 ["Xóa buff tốc độ/giáp của quái, bùng sát thương xuyên giáp khi xóa được buff","Xóa buff tốc độ/giáp của quái, bùng sát thương xuyên giáp khi xóa được buff","Strips monster speed/armor buffs, bursts armor-piercing damage when a buff is removed"],
 /* banner / chữ bay trong trận */
 ["Quái khổng lồ xuất hiện!","Quái khổng lồ xuất hiện!","A giant monster appears!"],
 ["Bầy tinh anh bao vây!","Bầy tinh anh bao vây!","An elite pack surrounds you!"],
 ["Giã Gạo Vương khóa tháp 10 giây!","Giã Gạo Vương khóa tháp 10 giây!","The Rice-Pounding King locks towers for 10 sec!"],
 ["KHÓA THÁP 10s","KHÓA THÁP 10s","TOWERS LOCKED 10s"],
 ["DẬM!","DẬM!","STOMP!"],
 ["Thiêu đốt","Thiêu đốt","Burning"],
 ["hồi sinh","hồi sinh","respawned"],
 ["Hồi đầy máu","Hồi đầy máu","Fully healed"],
 ["Vùng hiệu ứng","Vùng hiệu ứng","Effect zone"],
 ["Đạn","Đạn","Projectile"],
 ["ngã","ngã","fallen"],
);
TRANSLATION_ROWS.push(
 /* ---------- mẫu câu có tham số (không nối chuỗi) ---------- */
 ["CARD_NEW_LEVEL","mới Lv{n}","new Lv{n}"],
 ["CARD_PER_HIT","{n} / đòn","{n} / hit"],
 ["CARD_PER_SEC","{n} / giây","{n} / sec"],
 ["CARD_EVERY_SEC","mỗi {n} giây","every {n} sec"],
 ["CARD_CHANCE","{n}% cơ hội","{n}% chance"],
 ["CARD_SECONDS","{n} giây","{n} sec"],
 ["CARD_MAX_PICKS_RUN"," · tối đa {n} lần/trận ({cur}/{n})"," · max {n} picks/battle ({cur}/{n})"],
 ["CARD_GOLD_GAIN","{n} vàng","{n} gold"],
 ["CARD_SEGMENTS","{n} đoạn","{n} segments"],
 ["CARD_SEGMENT_N","Đoạn {n}","Segment {n}"],
 ["CARD_LEVELS_GAIN","+{n} cấp","+{n} levels"],
 ["CARD_PER_HALF_SEC","{n} / 0,5 giây","{n} / 0.5 sec"],
 ["CARD_PER_SEC_SHORT","{n} /giây","{n} /sec"],
 ["CARD_BURST_DAMAGE","bùng {n} sát thương","bursts {n} damage"],
 ["CARD_EVERY_8_SEC","mỗi 8 giây","every 8 sec"],
 ["CARD_PER_CAST","{n} / lần","{n} / cast"],
 ["CARD_REPAIR_PCT","hồi {n}% máu","restores {n}% health"],
 ["CARD_ARROWS_PER_VOLLEY","{n} mũi tên","{n} arrows"],
 ["CARD_BOW_LEVEL","cấp {a} → {b}","level {a} → {b}"],
 ["CARD_BOW_RATE","{a} → {b} đòn/giây","{a} → {b} hits/sec"],
 ["CARD_HITS_PER_SEC","{n} đòn/giây","{n} hits/sec"],
 ["CARD_CASTLE_LEVEL","Lâu Đài · Cấp {n}","Castle · Level {n}"],
 ["CARD_BOW_ARROWS","{dmg}/mũi tên · {n} mũi tên","{dmg}/arrow · {n} arrows"],
 ["CARD_MOUSE_RING","{dmg} / đòn · vòng {r}","{dmg} / hit · ring {r}"],
 ["CARD_REGEN_PCT"," ({n}% máu tối đa)"," ({n}% max health)"],
 ["TRAP_TITLE","Bẫy {name} · Lv{n}","{name} Trap · Lv{n}"],
 ["TRAP_DAMAGE_PER_TICK","{n} / {tick} giây","{n} / {tick} sec"],
 ["TRAP_DPS","{n} / quái / giây","{n} / monster / sec"],
 ["SKILL_TOOLTIP","Thần Thông {name} — {desc}(phím {key})","{name} ultimate — {desc}(key {key})"],
 ["SKILL_TOOLTIP_LOCKED","Tạm khóa. ","Temporarily locked. "],
 ["BANNER_GIANT_CHEST","Rương {tier} từ quái khổng lồ!","{tier} Chest from the giant monster!"],
 ["BANNER_GATES","{n} cổng dịch chuyển mở!","{n} teleport gates open!"],
 ["FLOAT_TOWER_LOCKED","KHÓA {n}s","LOCKED {n}s"],
 ["SOURCE_HERO","Tướng · {name}","Hero · {name}"],
 ["SOURCE_TOWER","Tháp · {name}","Tower · {name}"],
 ["SOURCE_TRAP","Bẫy {name}","{name} Trap"],
 ["SOURCE_ULTIMATE","Thần Thông · {name}","Ultimate · {name}"],
 ["MINION_CUSTOM_BRANCH","Nhánh riêng của {name}","{name}'s own branch"],
 ["MINION_BRANCH_STATUS","chờ thiết kế","awaiting design"],
 ["MINION_EVO_EARLY_DESC","Giảm mốc tiến hoá từ 10 xuống 9, 8 hoặc 7 lần nâng","Lowers the evolution milestone from 10 to 9, 8 or 7 upgrades"],
 ["STAT_FMT_PER_HIT","{n} / đòn","{n} / hit"],
 ["STAT_FMT_HITS_PER_SEC","{n} đòn/giây","{n} hits/sec"],
 ["STAT_FMT_REGEN_PCT","{n}% máu tối đa/giây","{n}% max health/sec"],
 ["STAT_FMT_MONSTERS","{n} quái","{n} monsters"],
 ["STAT_FMT_SECONDS","{n} giây","{n} sec"],
 ["STAT_FMT_MAGNET","xa nhất {n} giây","farthest {n} sec"],
 ["STAT_FMT_SHIELD","khiên tối đa {n}","max shield {n}"],
 ["STAT_FMT_ARROWS","{n} mũi tên","{n} arrows"],
 /* thẻ roguelite: tiêu đề / nhãn / mô tả mẫu */
 ["CARD_TOWER_EVO_TITLE","Lột Xác Lv{lv} {name} Lv{cur} → Lv{next}","Metamorphosis Lv{lv} {name} Lv{cur} → Lv{next}"],
 ["CARD_TOWER_UP_TITLE","{name} Lv{cur} → Lv{next}","{name} Lv{cur} → Lv{next}"],
 ["CARD_TOWER_NEW_TITLE","{name} Lv1","{name} Lv1"],
 ["CARD_TAG_TOWER_EVO","Tháp phụ · lột xác Lv{lv} · {tier}","Tower · metamorphosis Lv{lv} · {tier}"],
 ["CARD_TAG_TOWER_UP","Tháp phụ · nâng cấp · {tier}","Tower · upgrade · {tier}"],
 ["CARD_TAG_TOWER_NEW","Tháp phụ · {tier}","Tower · {tier}"],
 ["CARD_DESC_EVO5",". Lột xác Lv5: hình thái to hơn, hào quang nguyên tố, mở kỹ năng ẩn — {hidden}",". Metamorphosis Lv5: bigger form, elemental aura, unlocks hidden skill — {hidden}"],
 ["CARD_DESC_EVO10",". Lột xác Lv10 thành {name}: {desc}",". Metamorphosis Lv10 into {name}: {desc}"],
 ["CARD_HERO_EVO_TITLE","Tiến Hóa {name} Lv{cur} → Lv{next}","Evolution {name} Lv{cur} → Lv{next}"],
 ["CARD_HERO_CALL_TITLE","Gọi {name} Lv1","Summon {name} Lv1"],
 ["CARD_TAG_HERO_EVO","Tướng · tiến hoá · {tier}","Hero · evolution · {tier}"],
 ["CARD_TAG_HERO_METAMORPH","Tướng · lột xác Lv{lv} · {tier}","Hero · metamorphosis Lv{lv} · {tier}"],
 ["CARD_TAG_HERO_UP","Tướng · nâng cấp · {tier}","Hero · upgrade · {tier}"],
 ["CARD_TAG_HERO_NEW","Tướng · {tier}","Hero · {tier}"],
 ["CARD_DESC_HERO_EVO",". Lột xác Lv{lv}: hình thái to hơn, hào quang và trang trí nguyên tố riêng.",". Metamorphosis Lv{lv}: bigger form, own elemental aura and ornaments."],
 ["CARD_RESTORE_TITLE","Khôi Phục {name}","Restore {name}"],
 ["CARD_TAG_RESTORE","Tháp phụ · khôi phục · {tier}","Tower · restore · {tier}"],
 ["CARD_RESTORE_ALL_TITLE","Khôi Phục Toàn Bộ Tháp","Restore All Towers"],
 ["CARD_RESTORE_N_TITLE","Khôi Phục {n} Tháp {tier}","Restore {n} {tier} Towers"],
 ["CARD_TAG_RESTORE_ALL","Tháp phụ · khôi phục toàn bộ · {tier}","Tower · restore all · {tier}"],
 ["CARD_TAG_TRAP_UP","Bẫy · nâng cấp trực tiếp","Trap · direct upgrade"],
 ["CARD_TAG_TRAP_FULL","Bẫy · đã đủ bẫy · thay thế","Trap · traps full · replace"],
 ["CARD_TAG_TRAP_PLACE","Bẫy · đặt đoạn cung giữa hai đường","Trap · place an arc segment between two roads"],
 ["CARD_TAG_POWER","Tăng sức mạnh","Power up"],
 ["CARD_TAG_POWER_RARE","Tăng sức mạnh · Hiếm · {note}","Power up · Rare · {note}"],
 ["CARD_RARE_LAST","lần xuất hiện cuối trong trận","last appearance this battle"],
 ["CARD_RARE_LEFT","còn {n} lần xuất hiện trong trận","{n} appearances left this battle"],
 ["CARD_LEVEL_TAG","Cấp {n}","Level {n}"],
 ["CARD_RARE_TIER_TAG","Thẻ hiếm bậc {n}","Rare card tier {n}"],
 /* báo cáo trận đấu (tổng kết) */
 ["REPORT_RESULT","Kết quả / nguyên nhân","Result / cause"],
 ["REPORT_TIME","Thời gian trận","Battle time"],
 ["REPORT_REACHED","Đạt tới","Reached"],
 ["REPORT_STAGE_WAVE","Màn {stage} · Wave {wave}","Stage {stage} · Wave {wave}"],
 ["REPORT_LEVEL","Cấp","Level"],
 ["REPORT_CARDS_PICKED","{n} thẻ đã chọn","{n} cards chosen"],
 ["REPORT_KILLS","Quái đã giết","Monsters slain"],
 ["REPORT_CASTLE_HP_LEFT","Máu lâu đài còn","Castle health left"],
 ["REPORT_LEVEL_TIMES","Mốc lên cấp","Level-up times"],
 ["REPORT_NO_LEVEL","Chưa lên cấp","No level up yet"],
 ["REPORT_CASTLE_TAKEN","Lâu đài nhận","Castle took"],
 ["REPORT_SHIELD_ABSORBED","Khiên hấp thụ","Shield absorbed"],
 ["REPORT_TOWERS_TAKEN","Tháp phụ nhận","Towers took"],
 ["REPORT_HEROES_TAKEN","Tướng nhận","Heroes took"],
 ["REPORT_GOLD_DROP_PICK","Vàng rơi / nhặt","Gold dropped / collected"],
 ["REPORT_GOLD_MISSED","Vàng bỏ sót / còn trên đất","Gold missed / left on ground"],
 ["REPORT_GOLD_PICKED","Vàng nhặt trong trận","Gold collected in battle"],
 ["REPORT_EXP_DROP_PICK","EXP rơi / nhặt","EXP dropped / collected"],
 ["REPORT_EXP_MISSED","EXP bỏ sót / còn trên đất","EXP missed / left on ground"],
 ["REPORT_MAP_CHESTS","Rương bản đồ mở / bỏ lỡ","Map chests opened / missed"],
 ["REPORT_END_REWARD","Thưởng cuối trận","End-of-battle reward"],
 ["REPORT_END_REWARD_VALUE","{total} vàng (gồm {picked} vàng nhặt + {bonus} thưởng wave/boss)","{total} gold (incl. {picked} collected + {bonus} wave/boss bonus)"],
 ["REPORT_GEMS_GOT","Linh Thạch nhận","Spirit Stones gained"],
 ["REPORT_SHARDS_GOT","Mảnh Vỡ Tinh Thể nhận","Crystal Shards gained"],
 ["REPORT_SHARDS_VALUE","{n} mảnh (xong màn {stage})","{n} shards (cleared stage {stage})"],
 ["REPORT_SHARDS_ZERO","0 (chỉ nhận khi xong một màn chơi)","0 (only from clearing a stage)"],
 ["REPORT_GOLD_GOT","Vàng nhận","Gold gained"],
 ["REPORT_GOLD_GOT_VALUE","nhặt {picked} + thưởng {bonus}","collected {picked} + bonus {bonus}"],
 ["REPORT_TOTAL_VALUE","tổng {n}","total {n}"],
 ["REPORT_TOP_DAMAGE","Sát thương cao nhất","Top damage"],
 ["REPORT_SUMMARY","Tóm tắt trận","Battle summary"],
 ["REPORT_NO_DATA","Chưa có dữ liệu trận.","No battle data yet."],
 ["REPORT_DAMAGE_BY_SOURCE","Sát thương theo nguồn (toàn bộ)","Damage by source (all)"],
 ["REPORT_DAMAGE_TAKEN","Sát thương nhận","Damage taken"],
 ["REPORT_NO_DAMAGE_TAKEN","Chưa nhận sát thương.","No damage taken yet."],
 ["REPORT_ECONOMY","Vàng / EXP","Gold / EXP"],
 ["REPORT_NO_ECONOMY","Chưa có dữ liệu kinh tế.","No economy data yet."],
 ["REPORT_SKILLS_CAST","Skill đã tung","Skills cast"],
 ["REPORT_NO_SKILLS","Chưa tung skill nào.","No skills cast yet."],
 ["REPORT_TIMELINE","Dòng thời gian trận đấu","Battle timeline"],
 ["REPORT_NO_EVENTS","Chưa có sự kiện.","No events yet."],
 ["REPORT_EVENT","Sự kiện","Event"],
 ["REPORT_TIMES","{n} lần","{n} times"],
 /* Credits: mô tả dài */
 ["CREDITS_TINY_SWORDS","Đồ họa nhân vật, lâu đài, tháp, terrain và UI Elements (nút, ribbon, giấy, bảng gỗ, thanh bar, icon, con trỏ). Dùng cá nhân/thương mại, được sửa đổi, không phát tán lại asset gốc.","Character, castle, tower and terrain art plus UI Elements (buttons, ribbons, paper, wood boards, bars, icons, cursor). Personal/commercial use, modifications allowed, no redistribution of the original assets."],
 ["CREDITS_TINY_SWORDS_LIC","Giấy phép Pixel Frog","Pixel Frog license"],
 ["CREDITS_LPC","Nhân vật bổ sung ghép từ các lớp LPC, giấy phép theo từng lớp. Tác giả gồm bluecarrot16, Johannes Sjölund (wulax), Stephen Challener (Redshrike), ElizaWy, Benjamin K. Smith và cộng đồng LPC.","Extra characters assembled from LPC layers, licensed per layer. Authors include bluecarrot16, Johannes Sjölund (wulax), Stephen Challener (Redshrike), ElizaWy, Benjamin K. Smith and the LPC community."],
 ["CREDITS_PIXEL_GROVE","18 chủng quái 16-bit đồng dạng của phe quái, xuất sẵn thành atlas animation cho game; chỉ tinh anh thật và quái khổng lồ có viền hào quang.","18 matching 16-bit monster species for the monster faction, pre-exported as animation atlases; only true elites and giant monsters have aura outlines."],
 ["CREDITS_PVFX","Hiệu ứng hình ảnh: chọn lọc theo ngữ cảnh từ thư viện 453 hiệu ứng / 23 nhóm.","Visual effects: context-picked from a library of 453 effects / 23 groups."],
 ["CREDITS_GAME_ICONS","63 icon nút cây kỹ năng, mỗi nút một icon riêng đúng nghĩa. Tác giả: Lorc, Delapouite, Skoll, Darkzaitzev, Willdabeast, Sbed và Zeromancer.","63 skill-tree node icons, one distinct icon per node. Authors: Lorc, Delapouite, Skoll, Darkzaitzev, Willdabeast, Sbed and Zeromancer."],
 ["CREDITS_OWN_ICONS_TITLE","Icon Tháp Tháp Tháp tự vẽ","Hand-drawn Tower Tower Tower icons"],
 ["CREDITS_OWN_ICONS","Toàn bộ icon tháp, Tướng, kỹ năng, nâng cấp và nút bấm vẽ riêng cho game: tháp đá, cờ, rương, đồng hồ cát cháy, cửa thoát.","All tower, hero, skill, upgrade and button icons drawn for this game: stone towers, flags, chests, burning hourglass, exit door."],
 ["CREDITS_KENNEY","Hạt hiệu ứng bổ sung.","Extra effect particles."],
 ["CREDITS_MUSIC_TITLE","Nhạc nền & âm thanh","Music & sound"],
 ["CREDITS_MUSIC","“Cobblestone Sun” cho menu chính, “Before the Siege” cho đầu trận, “Call to the Ramparts” cho trận đấu chính. SFX, nhạc Boss và jingle thắng trận sinh bằng code theo chủ đề game: gỗ, đá, kim loại, dây cung, chuông, đàn hạc, kính băng và trống trầm.","“Cobblestone Sun” for the main menu, “Before the Siege” for battle start, “Call to the Ramparts” for the main battle. SFX, boss music and victory jingle are code-generated around the game theme: wood, stone, metal, bowstrings, bells, harp, ice glass and deep drums."],
 ["CREDITS_FONT_TITLE_DESC","Phông tiêu đề và giao diện của game.","The game's title and UI font."],
 ["CREDITS_FONT_BODY_DESC","Phông mô tả dễ đọc của game.","The game's readable description font."],
 ["CREDITS_OWN_ART_TITLE","Sprite & tranh nền vẽ riêng cho game","Sprites & backgrounds drawn for the game"],
 ["CREDITS_OWN_ART","Toàn bộ 10 Tướng, tranh nền sân cỏ, sân đá và model tháp được vẽ riêng cho game này.","All 10 heroes, the grass-field and stone-plaza backgrounds and tower models were drawn for this game."],
);

TRANSLATION_ROWS.push(
 ["Hồi máu tháp phụ","Hồi máu tháp phụ","Tower heal"],
 ["2 quái gần","2 quái gần","2 nearby monsters"],
 ["-4 / lần","-4 / lần","-4 / hit"],
 ["CARD_PER_ARROW","{n}/mũi tên","{n}/arrow"],
);
TRANSLATION_ROWS.push(
 ["CARD_RESTORE_DECLINE","Bỏ qua lần này: rương đúng bậc sau chỉ còn {chance}% cơ hội hiện thẻ xây lại Lv{lv}, bỏ qua tiếp tục giảm cấp và tỉ lệ (tối thiểu Lv1, 20%).","Skip this time: the next matching-tier chest has only a {chance}% chance to offer the rebuild card at Lv{lv}; skipping again keeps lowering the level and chance (minimum Lv1, 20%)."],
 ["CARD_RESTORE_TITLE_LV","Khôi Phục {name} Lv{lv}","Restore {name} Lv{lv}"],
 ["CARD_RESTORE_DESC_DECLINED","Đã bỏ qua khôi phục {n} lần: dựng lại {name} Lv{lv} thay vì Lv{broken} lúc vỡ (-{n} cấp), máu đầy. ","Restore skipped {n} times: rebuild {name} at Lv{lv} instead of Lv{broken} when it broke (-{n} levels), full health. "],
 ["CARD_RESTORE_DESC_FRESH","Dựng lại {name} cấp {lv} đúng nguyên trạng chỉ số đã nâng, máu đầy. ","Rebuild {name} at level {lv} with all upgraded stats intact, full health. "],
 ["CARD_RESTORE_ONLY_TIER"," Chỉ rương {tier} mới khôi phục được tháp {tier}."," Only {tier} chests can restore {tier} towers."],
 ["CARD_RESTORE_ALL_DESC","Dựng lại cả {n} tháp {tier} đã vỡ ({list}), máu đầy. Bỏ qua lần này: từng tháp giảm thêm 1 cấp xây lại và rương đúng bậc sau chỉ còn tỉ lệ xuất hiện thẻ (tối thiểu Lv1, 20%). Chỉ rương {tier} mới khôi phục được tháp {tier}.","Rebuild all {n} broken {tier} towers ({list}) at full health. Skip this time: each tower loses 1 more rebuild level and the next matching-tier chest only has a chance to offer the card (minimum Lv1, 20%). Only {tier} chests can restore {tier} towers."],
 ["CARD_TRAP_PLACED","Đã đặt {n} đoạn · tổng {total} bẫy · cấp {levels}","Placed {n} segments · {total} traps total · levels {levels}"],
 ["CARD_TRAP_UP_DESC",". Nâng cấp trực tiếp đoạn đã đặt, không cần chọn hướng.",". Directly upgrades a placed segment, no direction needed."],
 ["CARD_TRAP_FULL_DESC",". Đã đủ bẫy: bấm đoạn cũ để thay thế.",". Traps are full: tap an old segment to replace it."],
);
TRANSLATION_ROWS.push(
 ["CARD_GAIN_TITLE","{name} +{g} cấp","{name} +{g} levels"],
 ["CARD_GAIN_LVTEXT","Cấp {a} → {b}","Level {a} → {b}"],
 ["CARD_PLACE_NEW_LV","Đặt mới cấp {n}","Place new at level {n}"],
 ["CARD_CALL_NEW_LV","Gọi mới cấp {n}","Summon new at level {n}"],
 ["CARD_EVO_REACH10"," Đạt cấp 10 lột xác thành {name}: {desc}."," Reach level 10 to metamorphose into {name}: {desc}."],
 ["CARD_EVO_REACH5"," Đạt cấp 5 lột xác, mở kỹ năng ẩn: {hidden}."," Reach level 5 to metamorphose and unlock the hidden skill: {hidden}."],
 ["CARD_TRAP_UP_MORE_DESC",". Nâng cấp trực tiếp đoạn đã đặt thêm {g} cấp, không cần chọn hướng.",". Directly upgrades a placed segment by {g} more levels, no direction needed."],
 ["CARD_TRAP_HIGH_TIER_DESC"," Thẻ bậc cao: đoạn đặt mới bắt đầu cấp {g}."," High-tier card: a newly placed segment starts at level {g}."],
 ["FLOAT_METAMORPH","LỘT XÁC Lv{lv} · {name}","METAMORPHOSIS Lv{lv} · {name}"],
 ["BANNER_GIANT_MONSTER","Quái khổng lồ xuất hiện!","A giant monster appears!"],
 ["BANNER_ELITE_PACK","Bầy tinh anh bao vây!","An elite pack surrounds you!"],
 ["BANNER_BOSS_LOCK_TOWERS","Giã Gạo Vương khóa tháp 10 giây!","Rice-Pounding King locks your towers for 10 seconds!"],
 ["FLOAT_STOMP","DẬM!","STOMP!"],
 ["Thành Tựu","Thành Tựu","Achievements"],
 ["Tháp","Tháp","Towers"],
 ["Quái","Quái","Monsters"],
 ["Nâng Cấp","Nâng Cấp","Upgrades"],
 ["10 Tướng · Lv1 dạng thường · Lv5 Lột xác I · Lv10 Lột xác II.","10 Tướng · Lv1 dạng thường · Lv5 Lột xác I · Lv10 Lột xác II.","10 heroes · Lv1 normal form · Lv5 Metamorphosis I · Lv10 Metamorphosis II."],
 ["Các loại tháp đã ghi vào sách.","Các loại tháp đã ghi vào sách.","Tower types recorded in the book."],
 ["18 chủng quái màn 1 · mở dần wave 1-5.","18 chủng quái màn 1 · mở dần wave 1-5.","18 stage-1 monster species · unlock over waves 1-5."],
 ["Boss đã ghi vào sách.","Boss đã ghi vào sách.","Bosses recorded in the book."],
 ["Các hệ nâng cấp đã ghi vào sách.","Các hệ nâng cấp đã ghi vào sách.","Upgrade systems recorded in the book."],
 ["Lột xác Lv10","Lột xác Lv10","Metamorphosis Lv10"],
 ["Lột xác Lv5","Lột xác Lv5","Metamorphosis Lv5"],
 ["Chưa lột xác","Chưa lột xác","Not metamorphosed"],
);
TRANSLATION_ROWS.push(
 ["FLOAT_RESTORED","Hồi phục {name}","{name} restored"],
 ["CARD_METAMORPH_NAME","Lột Xác Lv{lv} {name}","Metamorphosis Lv{lv} {name}"],
 ["CARD_METAMORPH_BADGE","LỘT XÁC Lv{lv}","METAMORPHOSIS Lv{lv}"],
 ["CARD_EVO_BADGE","TIẾN HÓA","EVOLUTION"],
 ["CARD_EVO_NAME","Tiến Hóa {name}","Evolve {name}"],
);
TRANSLATION_ROWS.push(
 ["FLOAT_TOWERS_LOCKED","KHÓA THÁP {n}s","TOWERS LOCKED {n}s"],
);
TRANSLATION_ROWS.push(
 ["REPORT_CAUSE_WIN","Thắng boss màn {n}","Beat the stage {n} boss"],
 ["REPORT_CAUSE_LOSE","Lâu đài bị phá ở wave {n}","Castle destroyed at wave {n}"],
 ["REPORT_CAUSE_NONE","Trận chưa kết thúc","Battle not finished"],
 ["REPORT_TIME_VALUE","{t} ({n} giây)","{t} ({n} seconds)"],
 ["REPORT_GEMS_VALUE","+{n} Linh Thạch","+{n} Spirit Stones"],
 ["REPORT_NO_DAMAGE","Chưa gây sát thương.","No damage dealt yet."],
 ["DPS_AVG","DPS TB {n}","Avg DPS {n}"],
 ["Bắt đầu trận","Bắt đầu trận","Battle start"],
 ["Đánh tiếp","Đánh tiếp","Continue"],
 ["Wave mới","Wave mới","New wave"],
 ["Lên cấp","Lên cấp","Level up"],
 ["Rương xuất hiện","Rương xuất hiện","Chest appeared"],
 ["Mở rương","Mở rương","Chest opened"],
 ["Chọn thẻ","Chọn thẻ","Card chosen"],
 ["Rương bản đồ xuất hiện","Rương bản đồ xuất hiện","Map chest appeared"],
 ["Đánh vỡ rương bản đồ","Đánh vỡ rương bản đồ","Map chest broken"],
 ["Rương bản đồ biến mất","Rương bản đồ biến mất","Map chest vanished"],
 ["Xây / nâng tháp","Xây / nâng tháp","Build / upgrade tower"],
 ["Tung Thần Thông","Tung Thần Thông","Ultimate cast"],
 ["Tướng ngã","Tướng ngã","Hero down"],
 ["Tướng hồi sinh","Tướng hồi sinh","Hero revived"],
 ["Tướng tiến hoá","Tướng tiến hoá","Hero evolved"],
 ["Boss chuyển giai đoạn","Boss chuyển giai đoạn","Boss phase change"],
 ["Boss biến thân","Boss biến thân","Boss transformed"],
 ["Boss khóa tháp","Boss khóa tháp","Boss locked towers"],
 ["Boss dậm diện rộng","Boss dậm diện rộng","Boss area stomp"],
 ["Kết thúc trận","Kết thúc trận","Battle end"],
);
TRANSLATION_ROWS.push(
 ["Hồi máu Tướng","Hồi máu Tướng","Hero heal"],
);
/* ================= API dịch thuật (chuẩn Godot) ================= */
const TRANSLATION_MAP=new Map();
TRANSLATION_ROWS.forEach(row=>{
 if(row&&row[0]!=null)TRANSLATION_MAP.set(row[0],row);
});
let currentLocale="vi";
function localeIndex(locale){
 const i=TRANSLATION_LOCALES.indexOf(locale);
 return i<0?0:i;
}
/* tr() của Godot + String.format(): tr("KEY",{name:x})
   hoặc tr("KEY",[x]) cho chỗ trống {0}. Khóa chưa có
   trong bảng thì trả chính khóa (Godot cũng vậy) để lộ
   ngay chỗ thiếu dịch khi kiểm tra. */
function tr(key,params){
 const row=TRANSLATION_MAP.get(key);
 let text=row?(row[1+localeIndex(currentLocale)]||row[1]||key):key;
 if(params!=null){
  text=String(text).replace(/\{([^{}]+)\}/g,(m,name)=>{
   const v=Array.isArray(params)?params[Number(name)]:params[name];
   return v==null?m:String(v);
  });
 }
 return text;
}
/* dịch text gốc tiếng Việt trong bảng dữ liệu */
function trSource(viText){
 if(viText==null)return viText;
 const row=TRANSLATION_MAP.get(viText);
 return row?(row[1+localeIndex(currentLocale)]||row[1]||viText):viText;
}
function getLocale(){return currentLocale}
function numberLocale(){return currentLocale==="en"?"en-US":"vi-VN"}
/* số thập phân theo locale: vi 0,5 · en 0.5 */
function fmtDecimal(v,digits){
 let s=Number(v).toFixed(digits==null?1:digits);
 if(s.includes("."))s=s.replace(/0+$/,"").replace(/\.$/,"");
 return currentLocale==="en"?s:s.replace(".",",");
}
/* áp dụng cho text tĩnh gắn data-i18n* trong index.html
   (tương đương Control tự dịch của Godot) */
function applyTranslations(root){
 const scope=root||document;
 scope.querySelectorAll("[data-i18n]").forEach(el=>{
  el.textContent=tr(el.getAttribute("data-i18n"));
 });
 scope.querySelectorAll("[data-i18n-html]").forEach(el=>{
  el.innerHTML=tr(el.getAttribute("data-i18n-html"));
 });
 [["data-i18n-aria-label","aria-label"],
  ["data-i18n-title","title"],
  ["data-i18n-placeholder","placeholder"]].forEach(([attr,name])=>{
  scope.querySelectorAll("["+attr+"]").forEach(el=>{
   el.setAttribute(name,tr(el.getAttribute(attr)));
  });
 });
}
/* tráo text bảng dữ liệu tại chỗ: giữ câu gốc tiếng Việt
   trong Map riêng để đổi ngôn ngữ qua lại không mất gốc.
   Chỉ tráo các trường hiển thị (name/desc/...), không đụng
   id/khóa logic. */
const catalogSourceText=new Map();
const CATALOG_TEXT_FIELDS=["name","desc","hidden5","hidden10",
 "effLabel","label","title","hint","status"];
function localizeObjectText(obj){
 if(!obj||typeof obj!=="object")return;
 CATALOG_TEXT_FIELDS.forEach(field=>{
  if(typeof obj[field]!=="string"||!obj[field])return;
  let src=catalogSourceText.get(obj);
  if(!src){src={};catalogSourceText.set(obj,src)}
  if(src[field]==null)src[field]=obj[field];
  obj[field]=trSource(src[field]);
 });
 if(Array.isArray(obj.lines)){
  let src=catalogSourceText.get(obj);
  if(!src){src={};catalogSourceText.set(obj,src)}
  if(!src.lines)src.lines=obj.lines.slice();
  obj.lines=src.lines.map(s=>trSource(s));
 }
 ["evo","skill"].forEach(field=>{
  if(obj[field]&&typeof obj[field]==="object")
   localizeObjectText(obj[field]);
 });
 if(Array.isArray(obj.branches))
  obj.branches.forEach(localizeObjectText);
}
function localizeCatalogs(){
 /* bảng dữ liệu khai báo bằng const nên không nằm trên
    window: tham chiếu thẳng tên, typeof chặn file chưa nạp */
 const lists=[
  typeof SKILLS!=="undefined"?SKILLS:null,
  typeof TOWERS!=="undefined"?TOWERS:null,
  typeof MINIONS!=="undefined"?MINIONS:null,
  typeof MONSTERS!=="undefined"?MONSTERS:null,
  typeof BOSSES!=="undefined"?BOSSES:null,
  typeof POWER_CARDS!=="undefined"?POWER_CARDS:null,
  typeof TRAP_TYPES!=="undefined"?TRAP_TYPES:null,
  typeof STATS!=="undefined"?STATS:null,
  typeof SKILL_NODES!=="undefined"?SKILL_NODES:null];
 lists.forEach(list=>{
  if(Array.isArray(list))list.forEach(localizeObjectText);
 });
 const dicts=[
  typeof UNIT_TIER!=="undefined"?UNIT_TIER:null,
  typeof CURRENCIES!=="undefined"?CURRENCIES:null,
  typeof GRAPHICS_LEVELS!=="undefined"?GRAPHICS_LEVELS:null,
  typeof TREE_BRANCHES!=="undefined"?TREE_BRANCHES:null,
  typeof BOOK_PAGES!=="undefined"?BOOK_PAGES:null];
 dicts.forEach(dict=>{
  if(dict&&typeof dict==="object")
   Object.values(dict).forEach(v=>{
    if(typeof v==="string")return;
    localizeObjectText(v);
   });
 });
 /* dict chuỗi thuần: phân cấp, bậc rương, mô tả bẫy */
 [typeof RARITY_VN!=="undefined"?RARITY_VN:null,
  typeof CHEST_TIERS!=="undefined"?CHEST_TIERS:null,
  typeof TRAP_EFFECT_TEXT!=="undefined"?TRAP_EFFECT_TEXT:null
 ].forEach(dict=>{
  if(!dict||typeof dict!=="object")return;
  let src=catalogSourceText.get(dict);
  if(!src){src={};catalogSourceText.set(dict,src)}
  Object.keys(dict).forEach(k=>{
   if(src[k]==null)src[k]=dict[k];
   dict[k]=trSource(src[k]);
  });
 });
 /* LUCK_TITLES: mảng chuỗi thuần */
 if(typeof LUCK_TITLES!=="undefined"&&Array.isArray(LUCK_TITLES)){
  let src=catalogSourceText.get(LUCK_TITLES);
  if(!src){src={items:LUCK_TITLES.slice()};
   catalogSourceText.set(LUCK_TITLES,src)}
  src.items.forEach((s,i)=>{LUCK_TITLES[i]=trSource(s)});
 }
 /* cây kỹ năng riêng từng Tướng: tên nhánh ghép từ tên
    Tướng nên dịch theo mẫu câu, không khớp khóa gốc */
 if(typeof MINION_SKILL_TREES!=="undefined"&&MINION_SKILL_TREES){
  Object.values(MINION_SKILL_TREES).forEach(tree=>{
   (tree.branches||[]).forEach(branch=>{
    localizeObjectText(branch);
    if(branch.id==="custom"){
     const def=(typeof MINIONS!=="undefined"?MINIONS:[])
      .find(m=>m.id===tree.minionId);
     if(def)branch.name=tr("MINION_CUSTOM_BRANCH",
      {name:def.name});
    }
   });
  });
 }
}
/* đổi ngôn ngữ: áp dụng ngay toàn game, lưu vào save.
   Mô phỏng TranslationServer.set_locale() của Godot. */
function setLocale(locale){
 if(!TRANSLATION_LOCALES.includes(locale))locale="vi";
 currentLocale=locale;
 if(typeof document!=="undefined")
  document.documentElement.lang=locale;
 if(typeof save!=="undefined"&&save&&save.settings){
  save.settings.language=locale;
  if(typeof persist==="function")persist();
 }
 applyTranslations();
 localizeCatalogs();
 /* vẽ lại các màn hình đang hiện bằng ngôn ngữ mới */
 if(typeof syncSettings==="function")syncSettings();
 if(typeof menuStats==="function")menuStats();
 if(typeof currencyPills==="function")currencyPills();
 if(typeof buildSkillBar==="function")buildSkillBar();
 if(typeof updateHud==="function"&&typeof G!=="undefined"&&G)
  updateHud();
 if(typeof updateRerollBtn==="function")updateRerollBtn();
 if(typeof renderBook==="function"&&
    typeof bookTab!=="undefined"&&
    !$("help").classList.contains("hidden"))
  renderBook(bookTab);
 if(typeof drawSkillTree==="function"&&
    !$("upgrades").classList.contains("hidden")){
  if(typeof renderTreeDetail==="function")renderTreeDetail();
  drawSkillTree();
 }
}
const TranslationServer={
 set_locale:setLocale,
 get_locale:getLocale,
 translate:key=>tr(key),
};
function initLocaleFromSave(){
 const saved=(typeof save!=="undefined"&&save&&save.settings)
  ?save.settings.language:null;
 setLocale(TRANSLATION_LOCALES.includes(saved)?saved:"vi");
}
/* xuất bảng dịch đúng định dạng CSV của Godot
   (keys,vi,en) để import thẳng vào project Godot */
function exportTranslationsCSV(){
 const esc=v=>'"'+String(v==null?"":v).replace(/"/g,'""')+'"';
 const lines=["keys,"+TRANSLATION_LOCALES.join(",")];
 TRANSLATION_ROWS.forEach(row=>{
  lines.push([row[0],row[1],row[2]].map(esc).join(","));
 });
 return lines.join("\n");
}
