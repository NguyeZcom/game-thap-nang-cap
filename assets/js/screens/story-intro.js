/* ============================================================
   screens/story-intro.js — Chương 0: Mở Đầu (6 Khung Truyện Tranh Xéo + Visual Novel gặp Nhà Vua)
   - Tự chạy 1 lần đầu cho người chơi mới (chưa lưu ttt_intro_seen_v1)
   - Xem lại bất cứ lúc nào tại Chiến Tích -> Cốt Truyện (window.openStoryIntro())
   - Khi bấm "Bắt Đầu Hành Trình" (hoặc "Bỏ Qua") -> vào thẳng Menu Game chơi bình thường!
   - Responsive đầy đủ cho cả PC lẫn Mobile (dọc & ngang nhỏ).
   ============================================================ */
"use strict";

(function initStoryIntroModule(){
  const SEEN_KEY = "ttt_intro_seen_v1";
  const u = (p) => typeof assetURL === "function" ? assetURL(p) : p;

  function getPlayerName(){
    if(window.STEAM_PLAYER_NAME && String(window.STEAM_PLAYER_NAME).trim()) return String(window.STEAM_PLAYER_NAME).trim();
    return "Người Chơi";
  }

  const COMIC_PANELS = [
    {
      id: 1,
      poly: "polygon(37% 0%, 100% 0%, 100% 25.5%, 42% 25.5%)",
      pts: "37,0 100,0 100,25.5 42,25.5",
      bx: 37, by: 0, bw: 63, bh: 25.5, focus: "50% 42%",
      img: "assets/story/1-1-2-end.webp",
      video: "assets/story/1-1-1.mp4",
      loopVideo: "assets/story/1-1-2.mp4",
      speaker: "Hệ Thống",
      text: "~ Ngày xửa ngày xưa ~~\nChuyện xảy ra vào <span class=\"hl-time\">Lúc Đó</span>.\nTại một thế giới <span class=\"hl-world\">Nào Đó</span>.\nCó một Vương quốc tên <span class=\"hl-nation\">Gì Đó</span>."
    },
    {
      id: 2,
      poly: "polygon(0% 0%, 34.5% 0%, 39.5% 25.5%, 0% 25.5%)",
      pts: "0,0 34.5,0 39.5,25.5 0,25.5",
      bx: 0, by: 0, bw: 39.5, bh: 25.5, focus: "52% 46%",
      img: "assets/story/1-2-demon-wake.webp",
      speaker: "Hệ Thống",
      text: "Quỷ Vương <span class=\"demon-name-wrap\">Nguyễn高ชัย서आर慕наΚαλنفرОлеאבי\nԱնნიသီສຸសុខᠪᠣབསआरतফাනිමመሰ陈พิม藤김欧SérMat</span>\n...đã thức tỉnh sau giấc ngủ dài tận 18h trong chăn ấm nệm êm"
    },
    {
      id: 3,
      poly: "polygon(58% 28%, 100% 28%, 100% 57%, 65% 63.5%)",
      pts: "58,28 100,28 100,57 65,63.5",
      bx: 58, by: 28, bw: 42, bh: 35.5, focus: "52% 56%",
      img: "assets/story/1-3-chill-town.webp",
      speaker: "Hệ Thống",
      text: "Người dân của Vương quốc <span class=\"hl-nation\">Gì Đó</span> bắt đầu hoảng loạn và phải sống trong sợ hãi trước sự trở lại của <span class=\"hl-demon-sm\">Quỷ Vương</span> và một chút xíu <span class=\"hl-inflation\">lạm phát</span>"
    },
    {
      id: 4,
      poly: "polygon(0% 28%, 55.5% 28%, 62.5% 64%, 0% 74.5%)",
      pts: "0,28 55.5,28 62.5,64 0,74.5",
      bx: 0, by: 28, bw: 62.5, bh: 46.5, focus: "52% 36%",
      img: "assets/story/1-4-king-jojo.webp",
      speaker: "Hệ Thống",
      text: "Trước tình hình bất ổn này...\nVị vua <span class=\"hl-king\">Ngèo Cực Ngèo</span> đã quyết định dùng số tài sản ít ỏi còn lại của bản thân để cứu lấy vận mệnh của quốc gia <span class=\"hl-nation\">Gì Đó</span>"
    },
    {
      id: 5,
      poly: "polygon(43.5% 69.5%, 100% 59.5%, 100% 100%, 49% 100%)",
      pts: "43.5,69.5 100,59.5 100,100 49,100",
      bx: 43.5, by: 59.5, bw: 56.5, bh: 40.5, focus: "48% 48%",
      img: "assets/story/1-5-hero-poster.webp",
      speaker: "Nhà Vua - Ngèo Cực Ngèo",
      text: "Nhà vua ra lệnh!\nTriệu hồi đến đây cho ta một vị anh hùng trợ giúp cho cuộc thảo phạt quỷ vương"
    },
    {
      id: 6,
      poly: "polygon(0% 77%, 41% 70%, 46.5% 100%, 0% 100%)",
      pts: "0,77 41,70 46.5,100 0,100",
      bx: 0, by: 70, bw: 46.5, bh: 30, focus: "50% 52%",
      img: "assets/story/1-6-demon-throne.webp",
      speaker: "Quỷ Vương",
      text: "Ta đã làm gì đâu?!"
    }
  ];

  const VN_PALACE_LINES = [
    { side:"right", name:"Nhà Vua - Ngèo Cực Ngèo", mood:"neutral",
      text:"Chào Người anh hùng trẻ tuổi! Đúng như ta mong đợi, ngươi toát lên một thần thái mà không ai có thể sánh bằng, đúng là vị cứu tinh của Vương quốc <span class=\"hl-nation\">Gì Đó</span> chúng ta rồi." },
    { side:"left", name:() => getPlayerName(), mood:"neutral",
      text:"Ờ!..." },
    { side:"right", name:"Nhà Vua - Ngèo Cực Ngèo", mood:"sweat",
      text:"Như ngươi thấy đấy, Vương quốc của ta không giàu có gì mấy, đây <span class=\"hl-gan-nhu\">GẦN NHƯ</span> là toàn bộ tài sản mà ta dành cho ngươi cho chuyến hành trình này." },
    { side:"none", name:"Hệ Thống", mood:"deadpan", event:"goldTransfer",
      text:() => `${getPlayerName()} <span class="hl-gold">+49 Vàng</span>` },
    { side:"right", name:"Nhà Vua - Ngèo Cực Ngèo", mood:"sweat",
      text:"Ta nay cũng đã tuổi cao sức yếu, chỉ còn có thể trông cậy vào giới trẻ nhà ngươi.\nNhớ đấy vị anh hùng trẻ tuổi, Vương quốc <span class=\"hl-nation\">Gì Đó</span> phụ thuộc vào ngươi, nếu cảm thấy không thể vượt qua thử thách này thì cứ <span class=\"hl-refund\">Refund Game</span>." },
    { side:"left", name:() => getPlayerName(), mood:"shock",
      text:"Ờ!..." },
    { side:"right", name:"Nhà Vua - Ngèo Cực Ngèo", mood:"neutral",
      text:"Chúc chuyến hành trình bình an, mang về vinh quang cho vương quốc." },
    { side:"right", name:"Nhà Vua - Ngèo Cực Ngèo", mood:"deadpan", event:"throwMascot",
      text:"À quên! Mang theo linh vật này, nhìn mặt nó hơi ngu ngu vậy thôi, chứ thực ra nó ngu thật đấy, cũng chả có tác dụng gì cả, thích thì nghe nó lảm nhảm, không thì skip." },
    { side:"none", name:"Hệ Thống", mood:"deadpan", event:"mascotGet", showStartBtn:true,
      text:() => `${getPlayerName()} <span class="hl-mascot">+1 Lizg Zật Zô Zụng</span>` }
  ];

  const SFX_MAP = {
    cloudDive:    { src:"assets/audio/sfx/story-cloud-dive.mp3",    vol:0.62 },
    castleReveal: { src:"assets/audio/sfx/story-castle-reveal.mp3", vol:0.58 },
    shrink:       { src:"assets/audio/sfx/story-shrink.mp3",        vol:0.56 },
    panelSnap:    { src:"assets/audio/sfx/story-panel-snap.mp3",    vol:0.70 },
    zoomOut:      { src:"assets/audio/sfx/story-zoom-out.mp3",      vol:0.56 },
    pageTurn:     { src:"assets/audio/sfx/story-page-turn.mp3",     vol:0.58 },
    contHint:     { src:"assets/audio/sfx/story-continue.mp3",      vol:0.42 },
    bankDing:     { src:"assets/audio/sfx/story-bank-ding.mp3",     vol:0.72 },
    coinsPour:    { src:"assets/audio/sfx/story-coins-pour.mp3",    vol:0.64 },
    coinTick:     { src:"assets/audio/sfx/story-coin-tick.mp3",     vol:0.62 },
    mascotPop:    { src:"assets/audio/sfx/story-mascot-pop.mp3",    vol:0.75 },
    itemGet:      { src:"assets/audio/sfx/story-item-get.mp3",      vol:0.68 }
  };

  let bgmAudio = null;
  const sfxBank = {};

  const ST = {
    mounted: false,
    open: false,
    mode: "comic", // "comic" | "vn"
    idx: 0,
    phase: "idle",
    auto: true,
    muted: false,
    panelStartMs: 0,
    flyMs: 660,
    typingTimer: null,
    autoTimer: null,
    sfxTimers: [],
    fullText: "",
    typedLen: 0,
    vnIdx: 0
  };

  function getSfxMul(){
    try{
      if(typeof save === "object" && save && save.settings){
        if(save.settings.sfx === false) return 0;
        const v = Number(save.settings.sfxVol);
        if(Number.isFinite(v)) return Math.max(0, Math.min(1, v / 10));
      }
    }catch(_){}
    return 0.7;
  }

  function getBgmMul(){
    try{
      if(typeof save === "object" && save && save.settings){
        if(save.settings.music === false) return 0;
        const v = Number(save.settings.musicVol);
        if(Number.isFinite(v)) return Math.max(0, Math.min(1, v / 10));
      }
    }catch(_){}
    return 0.5;
  }

  function playSfx(key){
    if(ST.muted || !ST.open) return;
    const mul = getSfxMul();
    if(mul <= 0) return;
    const cfg = SFX_MAP[key];
    if(!cfg) return;
    try{
      if(!sfxBank[key]){
        const a = new Audio(u(cfg.src));
        a.preload = "auto";
        sfxBank[key] = a;
      }
      const inst = sfxBank[key].cloneNode();
      inst.volume = Math.min(1, cfg.vol * (mul / 0.5));
      inst.play().catch(()=>{});
    }catch(_){}
  }

  function ensureBgm(){
    if(!bgmAudio){
      bgmAudio = new Audio(u("assets/audio/before-the-siege.mp3"));
      bgmAudio.loop = true;
    }
    const mul = getBgmMul();
    if(ST.muted || !ST.open || mul <= 0){
      bgmAudio.pause();
      return;
    }
    bgmAudio.volume = Math.min(0.65, 0.34 * (mul / 0.5));
    if(bgmAudio.paused) bgmAudio.play().catch(()=>{});
  }

  function clearTimers(){
    if(ST.typingTimer){ clearTimeout(ST.typingTimer); ST.typingTimer = null; }
    if(ST.autoTimer){ clearTimeout(ST.autoTimer); ST.autoTimer = null; }
    if(ST.sfxTimers.length){
      ST.sfxTimers.forEach(t => clearTimeout(t));
      ST.sfxTimers = [];
    }
  }

  function injectStyles(){
    if(document.getElementById("storyIntroStyle")) return;
    const css = `
#storyIntroOverlay{
  position:fixed;inset:0;z-index:950;display:none;overflow:hidden;
  background:#090e15;user-select:none;-webkit-user-select:none;
  font-family:var(--font-body,"Philosopher","DemonLordName",sans-serif);
}
#storyIntroOverlay.open{display:block}
#siBackdrop{
  position:absolute;inset:0;z-index:0;
  background:radial-gradient(ellipse at 50% 42%,rgba(28,44,62,.35) 0%,rgba(6,10,16,.92) 78%),
             url("${u("assets/story/1-1-2-end.webp")}") center/cover no-repeat;
  filter:blur(3px) brightness(.55) saturate(.82);transform:scale(1.05);
}
.si-comic-wrap{
  position:absolute;inset:0;display:flex;align-items:center;justify-content:center;
  padding:clamp(14px,3vh,34px);z-index:2;box-sizing:border-box;
}
#siComicPage{
  position:relative;aspect-ratio:4/5;height:min(86dvh,760px);max-width:94vw;
  background:#12100d;border:4px solid #2b241c;
  box-shadow:0 24px 68px rgba(0,0,0,.88),0 0 0 1px rgba(255,217,102,.32);
  overflow:hidden;
}
.si-slot{position:absolute;inset:0;opacity:0;transition:opacity .38s ease,filter .3s ease;pointer-events:none}
.si-slot.previewing{opacity:.42;filter:brightness(.88)}
.si-slot.filled{opacity:1}
.si-slot.dimmed{opacity:.82;filter:brightness(.88)}
#siComicPage.interactive .si-slot.filled{pointer-events:auto;cursor:pointer}
#siComicPage.interactive .si-slot.filled:hover{filter:brightness(1.16) contrast(1.05)}
.si-slot-img{position:absolute;background-size:cover;background-repeat:no-repeat}
.si-ink-svg{position:absolute;inset:0;width:100%;height:100%;pointer-events:none;z-index:5}
.si-ink-poly{fill:none;stroke:#0d0b09;stroke-width:1.15;vector-effect:non-scaling-stroke;transition:stroke .25s ease,stroke-width .25s ease}
.si-ink-poly.active-glow{stroke:#ffd966;stroke-width:2.6;filter:drop-shadow(0 0 8px rgba(255,217,102,.92))}
#siReviewTip{
  position:absolute;left:50%;bottom:18px;transform:translateX(-50%);z-index:12;display:none;
  padding:8px 18px;border-radius:999px;background:rgba(10,19,30,.88);border:1.5px solid rgba(255,217,102,.55);
  color:#ffe89e;font-size:clamp(12px,1.5vw,15px);white-space:nowrap;max-width:92vw;overflow:hidden;text-overflow:ellipsis;
}
#siBtnComicNext{
  position:absolute;right:20px;bottom:20px;z-index:14;display:none;cursor:pointer;
  background:transparent;border-style:solid;border-color:transparent;border-width:12px 24px;
  border-image:url("${u("assets/ui/dialogue-frame-wood.webp")}") 130 140 130 140 fill / 20px 26px stretch;
  padding:4px 16px;font-family:var(--font-title,"Vollkorn",serif);font-size:clamp(16px,2vw,22px);
  font-weight:900;color:#ffe69e;text-shadow:0 2px 6px #000;filter:drop-shadow(0 10px 24px rgba(0,0,0,.85));
}
#siComicFull{position:absolute;inset:0;z-index:10;display:none;background:#080b10;overflow:hidden}
#siComicFullImg{position:absolute;inset:0;background-size:cover;background-repeat:no-repeat;will-change:transform,background-position}
#siComicFullImg.kenburns{animation:siKenBurns 11s ease-out forwards}
#siComicFullImg.pan-rl{animation:siPanRL 9.5s ease-in-out forwards}
#siComicFullImg.pan-lr{animation:siPanLR 9.5s ease-in-out forwards}
@keyframes siKenBurns{0%{transform:scale(1.02)}100%{transform:scale(1.11)}}
@keyframes siPanRL{0%{background-position:88% 48%}100%{background-position:14% 48%}}
@keyframes siPanLR{0%{background-position:14% 48%}100%{background-position:86% 48%}}
#siFlyClone{
  position:absolute;z-index:24;display:none;pointer-events:none;
  background-size:cover;background-repeat:no-repeat;box-shadow:0 16px 48px rgba(0,0,0,.78);
  will-change:left,top,width,height,clip-path;
}
/* Nút góc trên phải (Âm thanh / Auto / Bỏ qua) */
.si-top-pills{
  position:fixed;top:max(12px,env(safe-area-inset-top));right:max(14px,env(safe-area-inset-right));
  z-index:35;display:inline-flex;align-items:center;gap:8px;flex-wrap:wrap;justify-content:flex-end;
}
.si-pill{
  display:inline-flex;align-items:center;gap:7px;padding:7px 13px;border-radius:999px;
  background:rgba(10,19,30,.84);border:1.5px solid rgba(255,217,102,.65);
  color:#ffe89e;font-family:var(--font-body,"Philosopher",sans-serif);font-size:13.5px;font-weight:700;
  cursor:pointer;backdrop-filter:blur(6px);box-shadow:0 6px 20px rgba(0,0,0,.55);transition:all .16s ease;
}
.si-pill:hover{background:rgba(20,36,54,.95);border-color:#ffd966}
.si-pill.off{border-color:rgba(148,163,184,.45);color:#94a3b8}
.si-pill .si-ring{
  width:15px;height:15px;border-radius:50%;flex:0 0 15px;
  border:2.5px solid rgba(255,217,102,.28);border-top-color:#ffd966;border-right-color:#ffd966;
  animation:siSpin 1.1s linear infinite;
}
.si-pill.off .si-ring{animation:none;border-color:rgba(148,163,184,.45)}
@keyframes siSpin{from{transform:rotate(0deg)}to{transform:rotate(360deg)}}

/* Khung thoại gỗ mộc trung cổ 9-slice THỐNG NHẤT 100% cho cả Comic & VN */
.si-sub-box,.si-vn-box{
  position:absolute;left:50%;bottom:max(16px,env(safe-area-inset-bottom));transform:translateX(-50%);
  width:min(980px,92vw);z-index:16;background:transparent;
  border-style:solid;border-color:transparent;border-width:32px 36px 30px 36px;
  border-image:url("${u("assets/ui/dialogue-frame-wood.webp")}") 130 140 130 140 fill / 40px 44px 38px 44px stretch;
  padding:10px 14px 4px;filter:drop-shadow(0 18px 36px rgba(0,0,0,.84));box-sizing:border-box;
}
.si-sub-tag,.si-vn-name{
  position:absolute;top:-70px;left:16px;
  display:inline-flex;align-items:center;width:fit-content;max-width:calc(100% - 32px);
  background:transparent;border-style:solid;border-color:transparent;border-width:12px 20px;
  border-image:url("${u("assets/ui/dialogue-frame-wood.webp")}") 130 140 130 140 fill / 20px 24px stretch;
  padding:2px 10px;font-family:var(--font-title,"Vollkorn","DemonLordName",serif);
  font-weight:800;font-size:clamp(20px,2.5vw,31px);line-height:1.15;color:#ffe69e;
  letter-spacing:.4px;text-shadow:0 2px 5px rgba(0,0,0,.92);white-space:nowrap;
  filter:drop-shadow(0 6px 14px rgba(0,0,0,.74));
}
.si-sub-text,.si-vn-text{
  font-family:var(--font-body,"Philosopher","DemonLordName",sans-serif);
  font-size:clamp(18px,2.2vw,29px);line-height:1.44;color:#f6f1e3;
  min-height:76px;white-space:pre-line;overflow-wrap:anywhere;text-shadow:0 2px 6px rgba(0,0,0,.84);margin:0;
}
.si-sub-text .hl-time,.si-vn-text .hl-time{font-weight:800;color:#7dd3fc}
.si-sub-text .hl-world,.si-vn-text .hl-world{font-weight:800;color:#86efac}
.si-sub-text .hl-nation,.si-vn-text .hl-nation{font-weight:800;color:#ffd966}
.si-sub-text .hl-king,.si-vn-text .hl-king{font-weight:800;color:#fbbf24}
.si-sub-text .hl-demon-sm,.si-vn-text .hl-demon-sm{font-size:0.5em;opacity:.88}
.si-sub-text .hl-inflation,.si-vn-text .hl-inflation{font-size:1.48em;font-weight:800;color:#f87171}
.si-sub-text .demon-name-wrap{
  display:inline;font-family:"DemonLordName","Segoe UI","Noto Sans",sans-serif;
  font-weight:700;font-size:clamp(14px,1.9vw,24px);letter-spacing:.15px;color:#f5d0fe;
}
.si-vn-text .hl-gan-nhu{font-size:1.5em;font-weight:900;color:#fde047;text-shadow:0 3px 14px rgba(250,204,21,.75),0 2px 4px #000}
.si-vn-text .hl-refund{font-weight:800;color:#fb7185}
.si-vn-text .hl-mascot{font-weight:800;color:#5eead4}
.si-vn-text .hl-gold{font-weight:800;color:#ffd966}
.si-hint{
  display:none;align-items:center;gap:6px;margin-top:6px;justify-content:flex-end;
  font-family:var(--font-body,"Philosopher",sans-serif);font-size:clamp(14px,1.5vw,18px);
  font-style:italic;font-weight:700;color:#ffd966;text-shadow:0 2px 6px rgba(0,0,0,.85);
  animation:siBlink 1.25s infinite;
}
.si-hint.show,.si-vn-box .si-hint{display:flex}
@keyframes siBlink{0%,100%{opacity:.95}50%{opacity:.28}}

/* VISUAL NOVEL: ĐẠI SẢNH HOÀNG CUNG */
#siVnOverlay{
  position:absolute;inset:0;display:none;z-index:18;overflow:hidden;
  background:url("${u("assets/story/vn-palace-hall.webp")}") center/cover no-repeat;
}
#siVnOverlay::before{
  content:"";position:absolute;inset:0;
  background:linear-gradient(180deg,rgba(16,12,8,.08) 0%,rgba(10,8,6,.20) 60%,rgba(6,5,4,.58) 100%);
}
.si-vn-chars{
  position:absolute;left:50%;transform:translateX(-50%);
  width:min(1260px,96vw);bottom:112px;height:min(620px,78dvh);
  display:flex;align-items:flex-end;justify-content:space-between;
  padding:0 10px;box-sizing:border-box;pointer-events:none;z-index:3;
}
.si-vn-char{
  object-fit:contain;object-position:bottom center;display:flex;align-items:flex-end;justify-content:center;
  filter:brightness(.66) drop-shadow(0 12px 22px rgba(0,0,0,.78));
  transition:transform .28s cubic-bezier(.22,1,.36,1),filter .28s ease;
}
.si-vn-char.left{width:min(265px,27vw);height:74%;transform:scale(.96) translateY(16px)}
.si-vn-char.right{width:min(460px,45vw);height:106%;transform:scale(.97) translateY(18px)}
.si-vn-char.left.speaking{filter:brightness(1.04) drop-shadow(0 14px 28px rgba(0,0,0,.84));transform:scale(1.04) translateY(6px)}
.si-vn-char.right.speaking{filter:brightness(1.06) drop-shadow(0 20px 40px rgba(0,0,0,.9));transform:scale(1.05) translateY(6px)}
.si-player-svg{width:auto;height:100%;max-width:100%;overflow:visible}
@keyframes siBlinkEye{0%,92%,100%{transform:scaleY(1)}96%{transform:scaleY(0.06)}}
.si-rm-blink{transform-origin:317px 288px;animation:siBlinkEye 4.6s ease-in-out infinite}
.si-pmood{display:none}
.si-player-svg[data-mood="neutral"] .si-pmood-neutral,
.si-player-svg[data-mood="shock"]   .si-pmood-shock,
.si-player-svg[data-mood="sweat"]   .si-pmood-sweat,
.si-player-svg[data-mood="happy"]   .si-pmood-happy,
.si-player-svg[data-mood="angry"]   .si-pmood-angry,
.si-player-svg[data-mood="deadpan"] .si-pmood-deadpan{display:block}

/* Hoạt ảnh linh hồn Mẫu 5: chỉ viền trắng phần đầu mèo, thân ma trong suốt phát sáng + 5 đốm linh hồn xoay bay quanh */
@keyframes siGhostFloat{0%,100%{transform:translateY(0) rotate(0deg)}50%{transform:translateY(-14px) rotate(-1.5deg)}}
@keyframes siGhostTail{
  0%,100%{transform:skewX(0deg) scaleX(1) scaleY(1) rotate(0deg)}
  25%{transform:skewX(6.5deg) scaleX(.96) scaleY(1.04) rotate(2.6deg)}
  50%{transform:skewX(0deg) scaleX(1.03) scaleY(.97) rotate(0deg)}
  75%{transform:skewX(-6.5deg) scaleX(.96) scaleY(1.04) rotate(-2.6deg)}
}
@keyframes siGhostHead{0%,100%{transform:translateY(0) rotate(0deg)}50%{transform:translateY(-5px) rotate(1.4deg)}}
@keyframes siSoulOrbitA{
  0%{transform:translate(0px,0px) scale(.82);opacity:.45}
  25%{transform:translate(92px,-28px) scale(1.15);opacity:1}
  50%{transform:translate(16px,-56px) scale(.92);opacity:.68}
  75%{transform:translate(-84px,-20px) scale(1.1);opacity:.96}
  100%{transform:translate(0px,0px) scale(.82);opacity:.45}
}
@keyframes siSoulOrbitB{
  0%{transform:translate(0px,0px) scale(1.05);opacity:.92}
  25%{transform:translate(-88px,-34px) scale(.78);opacity:.5}
  50%{transform:translate(-10px,-72px) scale(1.18);opacity:1}
  75%{transform:translate(86px,-30px) scale(.86);opacity:.62}
  100%{transform:translate(0px,0px) scale(1.05);opacity:.92}
}
@keyframes siSoulRise{
  0%{transform:translateY(14px) scale(.55);opacity:0}
  35%{opacity:.95}
  100%{transform:translateY(-68px) scale(1.1);opacity:0}
}
.si-ghost-wrap{animation:siGhostFloat 2.8s ease-in-out infinite;transform-origin:center}
.si-ghost-body{
  transform-origin:230px 305px;animation:siGhostTail 1.85s ease-in-out infinite;
  filter:drop-shadow(0 0 14px rgba(94,234,212,.75)) drop-shadow(0 0 28px rgba(45,212,191,.35));
}
.si-ghost-head{transform-origin:230px 260px;animation:siGhostHead 2.2s ease-in-out infinite}
.si-soul-orb-1{animation:siSoulOrbitA 3.6s ease-in-out infinite}
.si-soul-orb-2{animation:siSoulOrbitB 4.2s ease-in-out infinite}
.si-soul-orb-3{animation:siSoulOrbitA 4.9s ease-in-out -1.8s infinite}
.si-soul-rise-1{animation:siSoulRise 2.4s ease-out infinite}
.si-soul-rise-2{animation:siSoulRise 2.9s ease-out -1.2s infinite}

/* Cụm phần thưởng Người Chơi (trái trên nhân vật): +49 Vàng & +1 Linh Vật xếp chung 1 cột chuẩn UI gỗ-vàng của game */
.si-player-rewards{
  position:absolute;
  left:calc(50% - min(630px,48vw) + 12px);
  top:max(78px,10dvh);
  z-index:14;display:flex;flex-direction:column;align-items:flex-start;gap:12px;
  pointer-events:none;
}
.si-wealth-card{
  position:relative;display:none;align-items:center;gap:14px;
  padding:12px 18px;border-radius:14px;min-width:270px;max-width:min(430px,44vw);
  background:linear-gradient(180deg,#3d2615 0%,#26160b 100%);
  border:3px solid #d4a13b;
  box-shadow:inset 0 1px 0 rgba(255,235,170,.38),inset 0 0 0 1.5px rgba(26,14,6,.85),0 14px 34px rgba(0,0,0,.84);
  font-family:var(--font-title,"Vollkorn",serif);color:#fff6dc;
  animation:siPopIn .38s cubic-bezier(.22,1,.36,1) both;
}
.si-wealth-card.show{display:flex}
.si-wealth-card.player-card{border-color:#57c97a}
.si-wealth-card.king-card{
  position:absolute;z-index:14;
  right:calc(50% - min(630px,48vw) + 12px);
  top:max(78px,10dvh);
  border-color:#e5a93b;
}
.si-wealth-ic{width:46px;height:46px;flex:0 0 46px;filter:drop-shadow(0 3px 6px rgba(0,0,0,.65))}
.si-wealth-meta{display:flex;flex-direction:column;gap:4px;min-width:0;flex:1}
.si-wealth-top{display:flex;align-items:center;justify-content:space-between;gap:12px}
.si-wealth-label{
  font-family:var(--font-body,"Philosopher",sans-serif);
  font-size:clamp(13.5px,1.2vw,16px);font-weight:700;color:#ead9b3;white-space:nowrap;
}
.si-wealth-num{
  font-size:clamp(22px,2.3vw,30px);font-weight:900;color:#ffe680;line-height:1.1;
  font-variant-numeric:tabular-nums;text-shadow:0 2px 6px rgba(0,0,0,.82);white-space:nowrap;
}
.si-delta{
  flex:0 0 auto;padding:3px 11px;border-radius:999px;
  font-family:var(--font-body,"Philosopher",sans-serif);font-size:clamp(13px,1.15vw,15px);font-weight:900;
  white-space:nowrap;box-shadow:0 3px 10px rgba(0,0,0,.55);
  animation:siDeltaPop .52s cubic-bezier(.22,1,.36,1) both;
}
.si-delta.plus{background:linear-gradient(180deg,#1f9d4c,#146c33);color:#ecfdf5;border:1.5px solid #86efac}
.si-delta.minus{background:linear-gradient(180deg,#dc2626,#991b1b);color:#fef2f2;border:1.5px solid #fca5a5}
#siMascotToast{
  position:relative;display:none;align-items:center;gap:14px;
  padding:11px 18px;border-radius:14px;min-width:270px;max-width:min(430px,44vw);
  background:linear-gradient(180deg,#1a4046 0%,#0f272c 100%);
  border:3px solid #5eead4;
  box-shadow:inset 0 1px 0 rgba(167,243,208,.35),inset 0 0 0 1.5px rgba(8,22,26,.85),0 14px 34px rgba(0,0,0,.84);
  font-family:var(--font-title,"Vollkorn",serif);font-size:clamp(17px,1.6vw,22px);font-weight:800;color:#d6fff8;
  text-shadow:0 2px 6px rgba(0,0,0,.82);white-space:nowrap;
  animation:siPopIn .42s cubic-bezier(.22,1,.36,1) both;
}
#siMascotToast.show{display:flex}
#siMascotToast img{width:48px;height:48px;flex:0 0 48px;object-fit:contain;filter:drop-shadow(0 3px 8px rgba(0,0,0,.65))}

/* Linh Vật đứng nổi gọn gàng bên phải Người Chơi (KHÔNG che mặt/thân Người Chơi trên mọi màn PC) */
#siSideMascot{
  position:absolute;
  left:calc(50% - min(630px,48vw) + 286px);
  bottom:256px;width:146px;height:190px;z-index:5;
  display:none;pointer-events:none;
}
#siSideMascot.throwing{display:block;animation:siMascotArc 1.05s cubic-bezier(.22,.9,.32,1) forwards}
#siSideMascot.settled{display:block}
@keyframes siMascotArc{
  0%{left:62%;bottom:380px;transform:scale(.45) rotate(22deg);opacity:.3}
  45%{left:48%;bottom:510px;transform:scale(1.12) rotate(-16deg);opacity:1}
  82%{left:calc(50% - min(630px,48vw) + 276px);bottom:244px;transform:scale(.96) rotate(7deg);opacity:1}
  100%{left:calc(50% - min(630px,48vw) + 286px);bottom:256px;transform:scale(1) rotate(0deg);opacity:1}
}

/* Nút Bắt Đầu Hành Trình: đặt góc phải dưới chuẩn nút Chơi game, khung rộng vừa khít chữ */
#siBtnStart{
  position:fixed;
  right:max(24px,env(safe-area-inset-right));
  bottom:max(22px,env(safe-area-inset-bottom));
  z-index:26;
  display:none;align-items:center;justify-content:center;gap:10px;cursor:pointer;
  padding:15px 30px;border-radius:14px;min-height:58px;white-space:nowrap;
  background:linear-gradient(180deg,#ffd44d 0%,#e39b18 55%,#b86d08 100%);
  border:3.5px solid #3d2108;
  box-shadow:inset 0 2px 0 rgba(255,250,210,.78),inset 0 -3px 0 rgba(110,56,4,.55),0 14px 32px rgba(0,0,0,.85),0 0 24px rgba(255,204,51,.55);
  font-family:var(--font-title,"Vollkorn",serif);font-size:clamp(19px,1.8vw,25px);
  font-weight:900;color:#2b1404;letter-spacing:.4px;
  text-shadow:0 1px 0 rgba(255,244,195,.75);
  animation:siBtnPop .42s cubic-bezier(.22,1,.36,1) both;
  transition:transform .16s ease,filter .16s ease;
}
#siBtnStart.show{display:inline-flex}
#siBtnStart:hover{transform:translateY(-3px) scale(1.04);filter:brightness(1.08)}
#siBtnStart:active{transform:translateY(0) scale(.98)}
@keyframes siBtnPop{0%{opacity:0;transform:translateY(16px) scale(.9)}100%{opacity:1;transform:translateY(0) scale(1)}}
@keyframes siPopIn{0%{opacity:0;transform:translateY(-14px) scale(.9)}100%{opacity:1;transform:translateY(0) scale(1)}}
@keyframes siDeltaPop{0%{opacity:0;transform:scale(.65)}65%{opacity:1;transform:scale(1.1)}100%{opacity:1;transform:scale(1)}}

/* RESPONSIVE MOBILE (Dọc & Ngang nhỏ — tối ưu mượt máy yếu, bỏ blur/shadow nặng, nút bấm lớn dễ chạm) */
@media (max-width:768px){
  #siBackdrop{filter:brightness(.48)!important;transform:none!important}
  .si-top-pills{top:10px;right:10px;gap:6px}
  .si-pill{padding:8px 13px;font-size:13px;min-height:36px;backdrop-filter:none!important}
  .si-sub-box,.si-vn-box{
    width:96vw;bottom:max(10px,env(safe-area-inset-bottom));
    border-width:22px 20px 20px 20px;border-image-width:28px 30px 26px 30px;padding:6px 8px 2px;
    filter:none!important;
  }
  .si-sub-tag,.si-vn-name{
    top:-48px;left:10px;border-width:8px 14px;border-image-width:14px 18px;
    padding:1px 8px;font-size:clamp(16px,4.2vw,21px);filter:none!important;
  }
  .si-sub-text,.si-vn-text{font-size:clamp(15px,3.9vw,20px);line-height:1.38;min-height:60px}
  .si-sub-text .demon-name-wrap{font-size:clamp(12px,3.2vw,15.5px)}
  .si-vn-chars{width:98vw;bottom:104px;height:min(440px,56dvh);padding:0 4px}
  .si-vn-char.left{width:34vw;height:74%}
  .si-vn-char.right{width:52vw;height:102%}
  .si-player-rewards{left:8px;top:54px;gap:8px}
  .si-wealth-card{padding:8px 12px;gap:8px;border-radius:11px;min-width:0;max-width:calc(100vw - 16px)}
  .si-wealth-card.king-card{right:8px;top:148px}
  .si-wealth-ic{width:32px;height:32px;flex:0 0 32px}
  .si-wealth-label{font-size:12px}
  .si-wealth-num{font-size:17px}
  .si-delta{font-size:11.5px;padding:2px 8px}
  #siSideMascot{left:36vw;bottom:205px;width:96px;height:126px}
  #siBtnStart{right:12px;bottom:max(14px,env(safe-area-inset-bottom));padding:11px 20px;min-height:48px;font-size:17px}
  #siMascotToast{padding:8px 12px;font-size:14.5px;min-width:0;max-width:calc(100vw - 16px)}
  #siMascotToast img{width:34px;height:34px;flex:0 0 34px}
}
@media (max-height:520px){
  .si-sub-box,.si-vn-box{border-width:18px 22px;border-image-width:24px 28px;padding:4px 8px 2px}
  .si-sub-tag,.si-vn-name{top:-42px;font-size:17px}
  .si-sub-text,.si-vn-text{font-size:16px;min-height:46px}
  .si-vn-chars{bottom:84px;height:72dvh}
  #siSideMascot{bottom:168px;width:92px;height:118px}
  #siBtnStart{right:14px;bottom:12px;padding:10px 20px;min-height:44px;font-size:17px}
}`;
    const st = document.createElement("style");
    st.id = "storyIntroStyle";
    st.textContent = css;
    document.head.appendChild(st);
  }

  function mountDOM(){
    if(ST.mounted) return;
    ST.mounted = true;
    injectStyles();
    const root = document.createElement("div");
    root.id = "storyIntroOverlay";
    root.innerHTML = `
      <div id="siBackdrop"></div>
      <div class="si-top-pills">
        <button id="siMutePill" class="si-pill" type="button" title="Bật / tắt âm thanh">🔊 Âm thanh</button>
        <button id="siAutoPill" class="si-pill" type="button" title="Bật / tắt tự chuyển cảnh"><span class="si-ring"></span><span id="siAutoTxt">Auto: BẬT</span></button>
        <button id="siSkipPill" class="si-pill" type="button" title="Vào thẳng Menu Game">Bỏ Qua ⏭</button>
      </div>
      <div class="si-comic-wrap">
        <div id="siComicPage">
          <div id="siSlotsLayer"></div>
          <svg class="si-ink-svg" id="siInkSvg" viewBox="0 0 100 100" preserveAspectRatio="none"></svg>
        </div>
      </div>
      <div id="siReviewTip">Nhấp vào bất kỳ ô truyện nào để xem lại · Bấm nền ngoài hoặc nút Tiếp Tục để tiếp diễn</div>
      <button id="siBtnComicNext" type="button">Tiếp Tục ▶</button>
      <div id="siComicFull">
        <div id="siComicFullImg"></div>
        <video id="siVid1" muted playsinline preload="auto" style="position:absolute;inset:0;width:100%;height:100%;object-fit:cover;display:none;z-index:1"></video>
        <video id="siVidLoop" muted playsinline loop preload="auto" style="position:absolute;inset:0;width:100%;height:100%;object-fit:cover;display:none;z-index:2"></video>
        <div class="si-sub-box">
          <div class="si-sub-tag" id="siComicSpeaker">Hệ Thống</div>
          <div class="si-sub-text" id="siComicText"></div>
          <div class="si-hint" id="siComicHint">Nhấp để tiếp tục ▶</div>
        </div>
      </div>
      <div id="siFlyClone"></div>
      <div id="siVnOverlay">
        <div class="si-player-rewards">
          <div id="siPlayerGoldCard" class="si-wealth-card player-card">
            <svg class="si-wealth-ic" viewBox="0 0 64 64"><circle cx="32" cy="32" r="26" fill="#f59e0b" stroke="#fef08a" stroke-width="4"/><circle cx="32" cy="32" r="18" fill="#fbbf24" stroke="#b45309" stroke-width="3"/><text x="32" y="40" text-anchor="middle" font-size="24" font-weight="900" fill="#78350f">V</text></svg>
            <div class="si-wealth-meta">
              <div class="si-wealth-top">
                <span class="si-wealth-label" id="siPlayerGoldLab">Tài sản Người Chơi</span>
                <span class="si-delta plus">+49 Vàng</span>
              </div>
              <span class="si-wealth-num" id="siPlayerGoldNum">0 Vàng</span>
            </div>
          </div>
          <div id="siMascotToast">
            <img src="${u("assets/story/vn-mascot-ghost.webp")}" alt="">
            <span id="siMascotToastTxt">Người Chơi +1 Lizg Zật Zô Zụng</span>
          </div>
        </div>
        <div id="siKingGoldCard" class="si-wealth-card king-card">
          <svg class="si-wealth-ic" viewBox="0 0 64 64"><path d="M10 46L14 20l12 10 6-16 6 16 12-10 4 26z" fill="#fbbf24" stroke="#fef08a" stroke-width="3" stroke-linejoin="round"/><rect x="12" y="46" width="40" height="8" rx="3" fill="#b45309" stroke="#fef08a" stroke-width="2.5"/></svg>
          <div class="si-wealth-meta">
            <div class="si-wealth-top">
              <span class="si-wealth-label">Tài sản Nhà Vua - Ngèo Cực Ngèo</span>
              <span class="si-delta minus">-49 Vàng</span>
            </div>
            <span class="si-wealth-num" id="siKingGoldNum">335.039.435.111 Vàng</span>
          </div>
        </div>
        <div id="siSideMascot">
          <img class="si-ghost-wrap" src="${u("assets/story/vn-mascot-ghost-anim.webp?r=9")}" alt="Lizg Zật Zô Zụng" style="width:100%;height:100%;object-fit:contain;display:block;filter:drop-shadow(0 12px 22px rgba(0,0,0,.72))">
        </div>
        <button id="siBtnStart" type="button">⚔ Bắt Đầu Hành Trình</button>
        <div class="si-vn-chars">
          <div id="siCharL" class="si-vn-char left">
            <svg id="siPlayerSvg" class="si-player-svg" data-mood="neutral" viewBox="0 0 514 1060" xmlns="http://www.w3.org/2000/svg">
              <image href="${u("assets/story/vn-player-base.webp")}" x="0" y="0" width="514" height="1060"/>
              <g class="si-rm-blink">
                <circle id="siPupilL" cx="252" cy="286" r="6.5" fill="#181210"/>
                <circle id="siPupilR" cx="382" cy="289" r="6.5" fill="#181210"/>
              </g>
              <g class="si-pmood si-pmood-neutral">
                <path d="M214 202 Q244 188 272 195" fill="none" stroke="#3b2618" stroke-width="4.5" stroke-linecap="round"/>
                <path d="M349 196 Q374 192 396 205" fill="none" stroke="#3b2618" stroke-width="4.5" stroke-linecap="round"/>
                <path d="M273 405 Q306 401 335 405" fill="none" stroke="#3b2618" stroke-width="5" stroke-linecap="round"/>
              </g>
              <g class="si-pmood si-pmood-shock">
                <path d="M212 186 Q244 170 274 184" fill="none" stroke="#3b2618" stroke-width="5" stroke-linecap="round"/>
                <path d="M346 184 Q374 172 398 190" fill="none" stroke="#3b2618" stroke-width="5" stroke-linecap="round"/>
                <ellipse cx="305" cy="414" rx="22" ry="28" fill="#7f2b2b" stroke="#2c1b12" stroke-width="5"/>
                <path d="M291 428 Q305 418 319 428 Q305 442 291 428 Z" fill="#e57373"/>
                <path d="M168 232 Q180 264 168 274 Q156 264 168 232 Z" fill="#7dd3fc" stroke="#2c1b12" stroke-width="4"/>
              </g>
              <g class="si-pmood si-pmood-sweat">
                <path d="M214 205 Q242 200 270 190" fill="none" stroke="#3b2618" stroke-width="4.5" stroke-linecap="round"/>
                <path d="M350 192 Q376 202 396 208" fill="none" stroke="#3b2618" stroke-width="4.5" stroke-linecap="round"/>
                <path d="M272 408 Q284 398 296 408 Q308 418 320 408 Q330 400 338 408" fill="none" stroke="#3b2618" stroke-width="5" stroke-linecap="round"/>
                <path d="M174 222 Q188 256 174 268 Q160 256 174 222 Z" fill="#7dd3fc" stroke="#2c1b12" stroke-width="4"/>
              </g>
              <g class="si-pmood si-pmood-happy">
                <path d="M214 192 Q244 176 272 190" fill="none" stroke="#3b2618" stroke-width="4.5" stroke-linecap="round"/>
                <path d="M348 192 Q374 178 396 196" fill="none" stroke="#3b2618" stroke-width="4.5" stroke-linecap="round"/>
                <path d="M268 398 Q305 436 342 398 Z" fill="#8b2e2e" stroke="#2c1b12" stroke-width="5" stroke-linejoin="round"/>
              </g>
              <g class="si-pmood si-pmood-angry">
                <path d="M216 192 L286 226" fill="none" stroke="#2c1b12" stroke-width="6.5" stroke-linecap="round"/>
                <path d="M396 196 L336 228" fill="none" stroke="#2c1b12" stroke-width="6.5" stroke-linecap="round"/>
                <path d="M270 416 Q305 390 340 416 Q305 428 270 416 Z" fill="#7f1d1d" stroke="#2c1b12" stroke-width="5" stroke-linejoin="round"/>
              </g>
              <g class="si-pmood si-pmood-deadpan">
                <path d="M214 198 L272 198" stroke="#3b2618" stroke-width="5" stroke-linecap="round"/>
                <path d="M348 200 L396 200" stroke="#3b2618" stroke-width="5" stroke-linecap="round"/>
                <path d="M274 408 L336 408" stroke="#3b2618" stroke-width="5.5" stroke-linecap="round"/>
                <path d="M174 226 Q185 252 174 262 Q163 252 174 226 Z" fill="#7dd3fc" stroke="#2c1b12" stroke-width="3.5"/>
              </g>
            </svg>
          </div>
          <img id="siCharR" class="si-vn-char right" src="${u("assets/story/vn-king-jojo.webp")}" alt="Nhà Vua - Ngèo Cực Ngèo">
        </div>
        <div class="si-vn-box">
          <div class="si-vn-name" id="siVnSpeaker">Nhà Vua - Ngèo Cực Ngèo</div>
          <div class="si-vn-text" id="siVnText"></div>
          <div class="si-hint">Nhấp để tiếp tục ▶</div>
        </div>
      </div>
    `;
    document.body.appendChild(root);

    /* Dựng 6 ô truyện xéo */
    const layer = document.getElementById("siSlotsLayer");
    const svg = document.getElementById("siInkSvg");
    COMIC_PANELS.forEach((p, i) => {
      const slot = document.createElement("div");
      slot.className = "si-slot";
      slot.id = "siSlot_" + i;
      slot.style.clipPath = p.poly;
      const imgDiv = document.createElement("div");
      imgDiv.className = "si-slot-img";
      imgDiv.style.left = p.bx + "%";
      imgDiv.style.top = p.by + "%";
      imgDiv.style.width = p.bw + "%";
      imgDiv.style.height = p.bh + "%";
      imgDiv.style.backgroundImage = `url('${u(p.img)}')`;
      imgDiv.style.backgroundPosition = p.focus || "50% 50%";
      slot.appendChild(imgDiv);
      slot.addEventListener("click", (ev) => {
        if(ST.mode === "comic" && ST.phase === "done"){
          ev.stopPropagation();
          revealAndZoomOutFromSlot(i, true);
        }
      });
      layer.appendChild(slot);
      const polyEl = document.createElementNS("http://www.w3.org/2000/svg", "polygon");
      polyEl.setAttribute("points", p.pts);
      polyEl.setAttribute("class", "si-ink-poly");
      svg.appendChild(polyEl);
    });

    /* Events */
    document.getElementById("siAutoPill").onclick = (ev) => {
      ev.stopPropagation();
      ST.auto = !ST.auto;
      syncTopUI();
      if(!ST.auto){ if(ST.autoTimer){ clearTimeout(ST.autoTimer); ST.autoTimer = null; } }
      else if(!ST.typingTimer){
        if(ST.mode === "comic" && ST.phase === "full") scheduleComicAuto(false);
        else if(ST.mode === "vn") ST.autoTimer = setTimeout(() => advance(), 1800);
      }
    };
    document.getElementById("siMutePill").onclick = (ev) => {
      ev.stopPropagation();
      ST.muted = !ST.muted;
      syncTopUI();
      ensureBgm();
    };
    document.getElementById("siSkipPill").onclick = (ev) => {
      ev.stopPropagation();
      closeStoryIntro();
    };
    document.getElementById("siBtnComicNext").onclick = (ev) => {
      ev.stopPropagation();
      playSfx("pageTurn");
      startVN();
    };
    document.getElementById("siBtnStart").onclick = (ev) => {
      ev.stopPropagation();
      playSfx("itemGet");
      setTimeout(() => closeStoryIntro(), 220);
    };
    root.addEventListener("click", (ev) => {
      if(!ST.open) return;
      ensureBgm();
      if(ST.mode === "comic" && ST.phase === "done"){
        if(!ev.target.closest("#siComicPage")){ playSfx("pageTurn"); startVN(); }
        return;
      }
      advance();
    });
    window.addEventListener("keydown", (e) => {
      if(!ST.open) return;
      if(e.code === "Escape"){ e.preventDefault(); closeStoryIntro(); return; }
      if(e.code === "Space" || e.code === "Enter"){
        e.preventDefault();
        ensureBgm();
        if(ST.mode === "comic" && ST.phase === "done"){ playSfx("pageTurn"); startVN(); }
        else advance();
      }
    });
    window.addEventListener("pointermove", (ev) => {
      if(!ST.open || ST.mode !== "vn") return;
      const svgEl = document.getElementById("siPlayerSvg");
      const pL = document.getElementById("siPupilL");
      const pR = document.getElementById("siPupilR");
      if(!svgEl || !pL || !pR) return;
      const rect = svgEl.getBoundingClientRect();
      if(!rect.width || !rect.height) return;
      const mx = ((ev.clientX - rect.left) / rect.width) * 514;
      const my = ((ev.clientY - rect.top) / rect.height) * 1060;
      [{ el:pL, cx:252, cy:286, rx:24, ry:22 }, { el:pR, cx:382, cy:289, rx:22, ry:20 }].forEach(e => {
        const dx = mx - e.cx, dy = my - e.cy;
        const dist = Math.hypot(dx, dy) || 1;
        const k = Math.min(1, dist / 160);
        e.el.setAttribute("cx", (e.cx + (dx / dist) * e.rx * k).toFixed(1));
        e.el.setAttribute("cy", (e.cy + (dy / dist) * e.ry * k).toFixed(1));
      });
    });
  }

  function syncTopUI(){
    const ap = document.getElementById("siAutoPill");
    const at = document.getElementById("siAutoTxt");
    const mp = document.getElementById("siMutePill");
    if(ap) ap.classList.toggle("off", !ST.auto);
    if(at) at.textContent = ST.auto ? "Auto: BẬT" : "Auto: TẮT";
    if(mp){
      mp.classList.toggle("off", ST.muted);
      mp.textContent = ST.muted ? "🔇 Tắt tiếng" : "🔊 Âm thanh";
    }
  }

  function buildRichSlice(htmlStr, maxChars){
    let out = "", count = 0, i = 0;
    const openTags = [];
    while(i < htmlStr.length && count < maxChars){
      if(htmlStr[i] === "<"){
        const closeIdx = htmlStr.indexOf(">", i);
        if(closeIdx === -1) break;
        const tag = htmlStr.slice(i, closeIdx + 1);
        out += tag;
        if(tag.startsWith("</")) openTags.pop();
        else if(!tag.endsWith("/>")){
          const m = tag.match(/^<([a-zA-Z0-9]+)/);
          if(m) openTags.push(m[1]);
        }
        i = closeIdx + 1;
      } else {
        const cp = htmlStr.codePointAt(i);
        const ch = String.fromCodePoint(cp);
        out += ch;
        count += 1;
        i += ch.length;
      }
    }
    for(let k = openTags.length - 1; k >= 0; k--) out += "</" + openTags[k] + ">";
    return out;
  }

  function stripPlain(h){ return h.replace(/<[^>]+>/g, ""); }

  function isCjkChar(ch){
    return !!ch && /[\u3040-\u30ff\u3400-\u4dbf\u4e00-\u9fff\uac00-\ud7af]/.test(ch);
  }

  function isCjkLanguage(){
    try{
      const lang = (typeof save === "object" && save && save.settings && save.settings.lang)
        || (typeof document !== "undefined" && document.documentElement && document.documentElement.lang)
        || "";
      return /^(zh|ja|ko)/i.test(String(lang));
    }catch(_){ return false; }
  }

  function typeText(el, fullHtml, onDone){
    clearTimers();
    ST.fullText = fullHtml;
    const plain = Array.from(stripPlain(fullHtml));
    ST.typedLen = 0;
    el.innerHTML = "";
    const isMobile = window.innerWidth <= 768;
    const cjkLang = isCjkLanguage();
    /* x2 tốc độ chạy chữ (PC 32ms, Mobile 38ms); riêng tiếng Trung/Nhật/Hàn chậm hơn chút để dễ đọc */
    const stepSize = (isMobile && !cjkLang) ? 2 : 1;
    function step(){
      ST.typedLen = Math.min(plain.length, ST.typedLen + stepSize);
      if(ST.typedLen >= plain.length){
        el.innerHTML = ST.fullText;
        ST.typingTimer = null;
        if(onDone) onDone();
        return;
      }
      const ch = plain[ST.typedLen - 1];
      el.innerHTML = buildRichSlice(ST.fullText, ST.typedLen);
      const cjkNow = cjkLang || isCjkChar(ch);
      /* Tốc độ chạy chữ nhanh sắc nét (PC 14ms, Mobile 18ms; tiếng Trung/CJK 26ms) */
      let delay = cjkNow ? 26 : (isMobile ? 18 : 14);
      if(ch === "\n") delay = cjkNow ? 95 : 65;
      else if(ch === "." || ch === "!" || ch === "?" || ch === "。" || ch === "！" || ch === "？") delay = cjkNow ? 70 : 45;
      else if(ch === "," || ch === "，" || ch === "、") delay = cjkNow ? 40 : 25;
      ST.typingTimer = setTimeout(step, delay);
    }
    ST.typingTimer = setTimeout(step, 40);
  }

  function finishTyping(el){
    if(ST.typingTimer){
      clearTimeout(ST.typingTimer);
      ST.typingTimer = null;
      ST.typedLen = Array.from(stripPlain(ST.fullText)).length;
      el.innerHTML = ST.fullText;
      const hint = document.getElementById("siComicHint");
      if(hint && ST.mode === "comic") hint.classList.add("show");
      return true;
    }
    return false;
  }

  function setGlowPoly(idx){
    document.querySelectorAll(".si-ink-poly").forEach((el, k) => el.classList.toggle("active-glow", k === idx));
  }

  function scheduleComicAuto(isReview){
    if(ST.autoTimer){ clearTimeout(ST.autoTimer); ST.autoTimer = null; }
    if(isReview || !ST.auto || ST.mode !== "comic" || ST.phase !== "full") return;
    const elapsed = performance.now() - ST.panelStartMs;
    const isLastPanel = ST.idx === COMIC_PANELS.length - 1;
    /* Giữ nguyên tổng thời lượng khung 1-5 (13s / 10s); riêng khung cuối thứ 6 rút ngắn còn 6.5s */
    const targetMs = ST.idx === 0 ? 13000 : (isLastPanel ? 6500 : 10000);
    const minHoldMs = isLastPanel ? 1800 : 2400;
    ST.autoTimer = setTimeout(() => {
      if(ST.auto && ST.mode === "comic" && ST.phase === "full") shrinkIntoSlot(false);
    }, Math.max(targetMs - elapsed, minHoldMs));
  }

  function openComicFull(i, isReview){
    const p = COMIC_PANELS[i];
    ST.idx = i;
    ST.phase = isReview ? "review" : "full";
    ST.panelStartMs = performance.now();
    const ov = document.getElementById("siComicFull");
    const img = document.getElementById("siComicFullImg");
    const v1 = document.getElementById("siVid1");
    const vL = document.getElementById("siVidLoop");
    const hint = document.getElementById("siComicHint");
    if(hint) hint.classList.remove("show");
    img.classList.remove("kenburns","pan-rl","pan-lr");
    img.style.backgroundImage = `url('${u(p.img)}')`;
    img.style.backgroundPosition = p.focus || "50% 50%";
    v1.onended = null;
    vL.pause(); vL.style.display = "none";
    if(p.video){
      v1.style.display = "block";
      const s1 = u(p.video);
      if(v1.getAttribute("src") !== s1) v1.src = s1;
      v1.currentTime = 0;
      if(p.loopVideo){
        const sL = u(p.loopVideo);
        if(vL.getAttribute("src") !== sL){ vL.src = sL; vL.load(); }
        vL.currentTime = 0;
        v1.onended = () => {
          if(!ST.open || ST.idx !== i || (ST.phase !== "full" && ST.phase !== "review")) return;
          vL.currentTime = 0;
          vL.style.display = "block";
          vL.play().catch(()=>{});
          if(hint && !hint.classList.contains("show")){
            hint.classList.add("show");
            playSfx("contHint");
          }
        };
      }
      v1.play().catch(()=>{});
    } else {
      v1.pause(); v1.style.display = "none";
    }
    ov.style.display = "block";
    void img.offsetWidth;
    if(!p.video){
      /* v0.3.1 (STT 23 mục 6): trên mobile dọc, cho ảnh cắt cảnh pan ngang mượt
         (đặc biệt Ô 5: bắt đầu ở Quốc Vương chỉ tay bên phải -> trượt dần sang trái chỗ lính canh dán bảng!) */
      if(window.innerWidth <= 768 && (i === 2 || i === 4)){
        img.classList.add(i === 4 ? "pan-rl" : "pan-lr");
      } else {
        img.classList.add("kenburns");
      }
    }
    document.getElementById("siComicSpeaker").textContent = p.speaker;
    typeText(document.getElementById("siComicText"), p.text, () => {
      if(hint && !hint.classList.contains("show")){
        hint.classList.add("show");
        playSfx("contHint");
      }
      scheduleComicAuto(isReview);
    });
    if(p.video && i === 0){
      ST.sfxTimers.push(setTimeout(() => { if(ST.open && ST.idx === 0) playSfx("cloudDive"); }, 2100));
      ST.sfxTimers.push(setTimeout(() => { if(ST.open && ST.idx === 0) playSfx("castleReveal"); }, 3400));
    }
  }

  function revealAndZoomOutFromSlot(i, isReview){
    clearTimers();
    ST.idx = i;
    ST.phase = "flying";
    const p = COMIC_PANELS[i];
    const slot = document.getElementById("siSlot_" + i);
    const root = document.getElementById("storyIntroOverlay");
    const page = document.getElementById("siComicPage");
    const fly = document.getElementById("siFlyClone");
    setGlowPoly(i);
    if(slot && !isReview) slot.classList.add("previewing");
    playSfx("pageTurn");
    ST.autoTimer = setTimeout(() => {
      playSfx("zoomOut");
      const stRect = root.getBoundingClientRect();
      const pgRect = page.getBoundingClientRect();
      fly.style.transition = "none";
      fly.style.display = "block";
      fly.style.backgroundImage = `url('${u(p.img)}')`;
      fly.style.backgroundPosition = p.focus || "50% 50%";
      fly.style.left = (pgRect.left - stRect.left) + "px";
      fly.style.top = (pgRect.top - stRect.top) + "px";
      fly.style.width = pgRect.width + "px";
      fly.style.height = pgRect.height + "px";
      fly.style.clipPath = p.poly;
      requestAnimationFrame(() => requestAnimationFrame(() => {
        const ms = Math.round(ST.flyMs * 0.92);
        fly.style.transition = `left ${ms}ms cubic-bezier(.22,1,.36,1),top ${ms}ms cubic-bezier(.22,1,.36,1),width ${ms}ms cubic-bezier(.22,1,.36,1),height ${ms}ms cubic-bezier(.22,1,.36,1),clip-path ${ms}ms cubic-bezier(.22,1,.36,1)`;
        fly.style.left = "0px"; fly.style.top = "0px";
        fly.style.width = stRect.width + "px"; fly.style.height = stRect.height + "px";
        fly.style.clipPath = "polygon(0% 0%,100% 0%,100% 100%,0% 100%)";
        ST.autoTimer = setTimeout(() => {
          fly.style.display = "none";
          setGlowPoly(-1);
          openComicFull(i, isReview);
        }, ms + 20);
      }));
    }, isReview ? 40 : 320);
  }

  function shrinkIntoSlot(isReview){
    if(ST.phase !== "full" && ST.phase !== "review") return;
    clearTimers();
    ST.phase = "flying";
    const i = ST.idx;
    const p = COMIC_PANELS[i];
    const root = document.getElementById("storyIntroOverlay");
    const page = document.getElementById("siComicPage");
    const ov = document.getElementById("siComicFull");
    const fly = document.getElementById("siFlyClone");
    const stRect = root.getBoundingClientRect();
    const pgRect = page.getBoundingClientRect();
    fly.style.transition = "none";
    fly.style.display = "block";
    fly.style.backgroundImage = `url('${u(p.img)}')`;
    fly.style.backgroundPosition = p.focus || "50% 50%";
    fly.style.left = "0px"; fly.style.top = "0px";
    fly.style.width = stRect.width + "px"; fly.style.height = stRect.height + "px";
    fly.style.clipPath = "polygon(0% 0%,100% 0%,100% 100%,0% 100%)";
    ov.style.display = "none";
    const v1 = document.getElementById("siVid1");
    const vL = document.getElementById("siVidLoop");
    v1.onended = null; v1.pause(); v1.style.display = "none";
    vL.pause(); vL.style.display = "none";
    playSfx("shrink");
    requestAnimationFrame(() => requestAnimationFrame(() => {
      const ms = ST.flyMs;
      fly.style.transition = `left ${ms}ms cubic-bezier(.22,1,.36,1),top ${ms}ms cubic-bezier(.22,1,.36,1),width ${ms}ms cubic-bezier(.22,1,.36,1),height ${ms}ms cubic-bezier(.22,1,.36,1),clip-path ${ms}ms cubic-bezier(.22,1,.36,1)`;
      fly.style.left = (pgRect.left - stRect.left) + "px";
      fly.style.top = (pgRect.top - stRect.top) + "px";
      fly.style.width = pgRect.width + "px";
      fly.style.height = pgRect.height + "px";
      fly.style.clipPath = p.poly;
      ST.autoTimer = setTimeout(() => {
        fly.style.display = "none";
        playSfx("panelSnap");
        if(isReview){ ST.phase = "done"; return; }
        const sl = document.getElementById("siSlot_" + i);
        if(sl){ sl.classList.remove("previewing"); sl.classList.add("filled"); }
        if(i + 1 < COMIC_PANELS.length){
          if(sl) sl.classList.add("dimmed");
          ST.autoTimer = setTimeout(() => revealAndZoomOutFromSlot(i + 1, false), 420);
        } else {
          ST.phase = "done";
          COMIC_PANELS.forEach((_, k) => {
            const s = document.getElementById("siSlot_" + k);
            if(s) s.classList.remove("dimmed");
          });
          page.classList.add("interactive");
          document.getElementById("siBtnComicNext").style.display = "inline-flex";
          document.getElementById("siReviewTip").style.display = "block";
        }
      }, ms + 25);
    }));
  }

  function startComic(){
    clearTimers();
    ST.mode = "comic";
    document.getElementById("siVnOverlay").style.display = "none";
    document.getElementById("siBtnComicNext").style.display = "none";
    document.getElementById("siReviewTip").style.display = "none";
    document.getElementById("siComicPage").classList.remove("interactive");
    setGlowPoly(-1);
    COMIC_PANELS.forEach((_, k) => {
      const s = document.getElementById("siSlot_" + k);
      if(s) s.classList.remove("previewing","filled","dimmed");
    });
    openComicFull(0, false);
  }

  function fmtVN(n){ return String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, "."); }
  function animNum(el, from, to, ms, suf, cb){
    const t0 = performance.now();
    function tick(now){
      const p = Math.min(1, (now - t0) / ms);
      const e = 1 - Math.pow(1 - p, 3);
      el.textContent = fmtVN(from + (to - from) * e) + suf;
      if(p < 1) requestAnimationFrame(tick);
      else { el.textContent = fmtVN(to) + suf; if(cb) cb(); }
    }
    requestAnimationFrame(tick);
  }

  function runVNEvent(evName){
    if(evName === "goldTransfer"){
      const pCard = document.getElementById("siPlayerGoldCard");
      const pNum  = document.getElementById("siPlayerGoldNum");
      const pLab  = document.getElementById("siPlayerGoldLab");
      const kCard = document.getElementById("siKingGoldCard");
      const kNum  = document.getElementById("siKingGoldNum");
      pLab.textContent = "Tài sản " + getPlayerName();
      pNum.textContent = "0 Vàng";
      pCard.classList.add("show");
      playSfx("bankDing");
      ST.sfxTimers.push(setTimeout(() => playSfx("coinsPour"), 140));
      animNum(pNum, 0, 49, 1050, " Vàng");
      ST.sfxTimers.push(setTimeout(() => {
        if(!ST.open || ST.mode !== "vn") return;
        kNum.textContent = "335.039.435.111 Vàng";
        kCard.classList.add("show");
        playSfx("coinsPour");
        animNum(kNum, 335039435111, 335039435062, 1350, " Vàng", () => playSfx("coinTick"));
      }, 650));
    } else if(evName === "throwMascot"){
      const sm = document.getElementById("siSideMascot");
      sm.classList.remove("throwing","settled");
      void sm.offsetWidth;
      playSfx("shrink");
      sm.classList.add("throwing");
      ST.sfxTimers.push(setTimeout(() => {
        playSfx("mascotPop");
        sm.classList.remove("throwing");
        sm.classList.add("settled");
      }, 1050));
    } else if(evName === "mascotGet"){
      const t = document.getElementById("siMascotToast");
      document.getElementById("siMascotToastTxt").textContent = getPlayerName() + " +1 Lizg Zật Zô Zụng";
      t.classList.add("show");
      playSfx("itemGet");
    }
  }

  function showVNLine(i){
    clearTimers();
    ST.vnIdx = i;
    const line = VN_PALACE_LINES[i];
    const cL = document.getElementById("siCharL");
    const cR = document.getElementById("siCharR");
    const sp = document.getElementById("siVnSpeaker");
    const tx = document.getElementById("siVnText");
    const btn = document.getElementById("siBtnStart");
    btn.classList.remove("show");
    /* Giữ nguyên 2 popup +49 Vàng & tài sản Nhà Vua nằm đó xuyên suốt tới khi bấm Bắt Đầu Hành Trình! */
    if(line.event !== "mascotGet") document.getElementById("siMascotToast").classList.remove("show");
    if(line.mood) document.getElementById("siPlayerSvg").setAttribute("data-mood", line.mood);
    cL.classList.toggle("speaking", line.side === "left");
    cR.classList.toggle("speaking", line.side === "right");
    sp.textContent = typeof line.name === "function" ? line.name() : line.name;
    const html = typeof line.text === "function" ? line.text() : line.text;
    typeText(tx, html, () => {
      if(line.showStartBtn){
        ST.autoTimer = setTimeout(() => { btn.classList.add("show"); playSfx("contHint"); }, 450);
        return;
      }
      if(ST.auto && ST.mode === "vn"){
        ST.autoTimer = setTimeout(() => advance(), line.event === "goldTransfer" ? 3600 : 2300);
      }
    });
    if(line.event) runVNEvent(line.event);
  }

  function startVN(){
    clearTimers();
    ST.mode = "vn";
    document.getElementById("siComicFull").style.display = "none";
    document.getElementById("siBtnComicNext").style.display = "none";
    document.getElementById("siReviewTip").style.display = "none";
    document.getElementById("siPlayerGoldCard").classList.remove("show");
    document.getElementById("siKingGoldCard").classList.remove("show");
    document.getElementById("siMascotToast").classList.remove("show");
    document.getElementById("siSideMascot").classList.remove("throwing","settled");
    document.getElementById("siBtnStart").classList.remove("show");
    document.getElementById("siVnOverlay").style.display = "block";
    showVNLine(0);
  }

  function advance(){
    if(!ST.open) return;
    if(ST.mode === "comic"){
      if(ST.phase === "full"){
        if(finishTyping(document.getElementById("siComicText"))) return;
        shrinkIntoSlot(false);
      } else if(ST.phase === "review"){
        if(finishTyping(document.getElementById("siComicText"))) return;
        shrinkIntoSlot(true);
      }
    } else {
      const cur = VN_PALACE_LINES[ST.vnIdx];
      if(finishTyping(document.getElementById("siVnText"))) return;
      if(cur && cur.showStartBtn){
        document.getElementById("siBtnStart").classList.add("show");
        return;
      }
      if(ST.vnIdx + 1 < VN_PALACE_LINES.length) showVNLine(ST.vnIdx + 1);
    }
  }

  function openStoryIntro(startMode){
    mountDOM();
    ST.open = true;
    if(typeof updateBgmContext === "function"){
      try{ updateBgmContext(true); }catch(_){}
    }
    /* Tạm đóng modal Chiến Tích nếu đang mở từ tab Cốt Truyện */
    const helpEl = document.getElementById("help");
    if(helpEl) helpEl.classList.add("hidden");
    const root = document.getElementById("storyIntroOverlay");
    root.classList.add("open");
    syncTopUI();
    ensureBgm();
    if(startMode === "vn") startVN();
    else startComic();
  }

  function closeStoryIntro(){
    clearTimers();
    ST.open = false;
    try{ localStorage.setItem(SEEN_KEY, "1"); }catch(_){}
    const v1 = document.getElementById("siVid1");
    const vL = document.getElementById("siVidLoop");
    const fly = document.getElementById("siFlyClone");
    if(fly) fly.style.display = "none";
    if(v1){ v1.onended = null; v1.pause(); }
    if(vL) vL.pause();
    if(bgmAudio) bgmAudio.pause();
    const root = document.getElementById("storyIntroOverlay");
    if(root) root.classList.remove("open");
    /* Chuyển mượt về nhạc menu game nếu người dùng đã bật nhạc */
    if(typeof updateBgmContext === "function"){
      try{ updateBgmContext(true); }catch(_){}
    }
    /* Chạy hướng dẫn đầu game của Mèo NguyeZ đúng 1 lần sau đoạn đối thoại với Lão Vua */
    if(typeof startOnboardingTutorial === "function"){
      setTimeout(() => {
        try{ startOnboardingTutorial(false); }catch(_){}
      }, 320);
    }
  }

  window.isStoryIntroOpen = () => !!ST.open;
  window.openStoryIntro = openStoryIntro;
  window.closeStoryIntro = closeStoryIntro;

  /* Tự động chạy 1 lần đầu cho người chơi mới ngay khi màn hình loading khởi động vừa tắt */
  function maybeAutoStartFirstTime(){
    let seen = false;
    try{ seen = localStorage.getItem(SEEN_KEY) === "1"; }catch(_){}
    if(seen) return;
    if(typeof save === "object" && save && save.stats && (save.stats.wins > 0 || save.stats.playSeconds > 60)){
      try{ localStorage.setItem(SEEN_KEY, "1"); }catch(_){}
      return;
    }
    const loader = document.getElementById("bootLoader");
    const launch = () => {
      if(ST.open) return;
      openStoryIntro("comic");
    };
    if(!loader || loader.classList.contains("done") || loader.classList.contains("bl-hide") || loader.style.display === "none"){
      setTimeout(launch, 120);
    } else {
      const onBootDone = () => {
        window.removeEventListener("ttt-boot-done", onBootDone);
        obs.disconnect();
        setTimeout(launch, 120);
      };
      window.addEventListener("ttt-boot-done", onBootDone);
      const obs = new MutationObserver(() => {
        if(loader.classList.contains("done") || loader.classList.contains("bl-hide") || loader.style.display === "none"){
          onBootDone();
        }
      });
      obs.observe(loader, { attributes:true, attributeFilter:["class","style"] });
      setTimeout(() => { onBootDone(); }, 6500);
    }
  }

  if(document.readyState === "loading"){
    document.addEventListener("DOMContentLoaded", () => setTimeout(maybeAutoStartFirstTime, 300));
  } else {
    setTimeout(maybeAutoStartFirstTime, 300);
  }
})();
