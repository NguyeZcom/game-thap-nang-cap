# Cấu trúc module — Game Tháp Nâng Cấp

`index.html` chỉ chứa HTML/CSS và nạp module. Logic chia theo hệ thống:

- `core/` vòng lặp game, trạng thái, lưu dữ liệu, tiền tệ
  - `core-save.js`, `balance-log.js` DPS/log cân bằng, `loop-boot.js`
- `data/` bảng dữ liệu thuần, không lẫn logic
  - `units-data.js` quái/tháp phụ/Tướng/skill/thẻ, `balance-workshop.js` cân bằng xưởng,
    `registry.js` đăng ký đơn vị qua registry chung
- `units/` vòng đời từng nhóm: `enemies.js`, `towers.js`, `minions.js`
- `combat/` sát thương, trạng thái, mục tiêu: `state-combat.js`, `update-game-enemies.js`
- `skills/` chiêu chuột + skill 1-5: `skills.js`
- `cards/` thẻ roguelite 1/3 + rương phần thưởng theo bậc: `roguelite-cards.js`
- `progression/` Chơi Thua Vào Đây pan/zoom/tooltip, xưởng, nghiên cứu, Thần Thông:
  `skilltree.js`, `workshop-ui.js`, `labs-cards-uw-tier.js`
- `screens/` menu, màn chơi, tạm dừng, tổng kết, nâng cấp:
  `screens.js`, `hud-card-ui.js`, `settings-events.js`
- `render/` vẽ map/nhân vật/tháp/HUD: `graphics.js`, `render.js`
- `effects/` PVFX 453 hiệu ứng: `pvfx.js`
- `audio/` SFX + nhạc: `audio.js`

## Thêm đơn vị mới chỉ bằng một mục dữ liệu
Thêm một mục vào bảng trong `data/units-data.js` hoặc gọi
`registerUnit("minions",{id,name,desc,hp,dmg,rate,range,speed,scale,role,rarity})`.
Hệ thống tự nhận: thẻ gọi Tướng tự xuất hiện, Tướng tự đánh quái, có máu/thanh máu/
hồi sinh/hoạt ảnh. Không sửa logic lõi, không sửa module khác.
Tương tự `registerUnit("monsters"|"towers"|"skills"|"powerCards", {...})`.

Tài nguyên: `assets/ts/` Tiny Swords, `assets/chars/` LPC+pixelfx,
`assets/icons/` icon tu ve cho Thap Thap Thap, `assets/particles/` Kenney, `assets/pvfx/` PVFX.
Đặc tả: `~/workspace/game-thap-nang-cap/docs/DAC-TA-GAME.md`.
