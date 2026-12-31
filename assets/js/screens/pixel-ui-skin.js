/* ============================================================
   screens/pixel-ui-skin.js: Giao diện True 3-Slice Pixel Art (Teal) TOÀN GAME
   - Menu chính (#menu .panel > .mbtn):
     + Chưa qua 1-1: bộ Cơ Bản (1 co ban)
     + Đã qua 1-1: tự động đổi sang bộ Nâng Cao (2 nang cao)
     + Lớp phủ thở mượt chu kỳ 30s (Grunge 10–20%, Vết nứt/chém 10–30%)
   - TOÀN BỘ nút còn lại trong game (Cài Đặt, HUD, Cây Kỹ Năng, Tạm Dừng,
     Tổng Kết, Bầu Cua, Sách Chiến Tích, Cổ Vật, Nhiệm Vụ, Ô Lưu, Lên Cấp,
     Khế Ước Mèo NguyeZ, Hộp thoại xác nhận...):
     + Dùng bộ Cơ Bản (1 co ban) True 3-Slice đồng bộ hệ Teal / Gold / Red
     + Tự động đổi màu khi toggle .on / .active / .primary / .danger / disabled
   - TOÀN BỘ banner & tiêu đề modal (.modal h2, #wavebanner, #upTitle, .bc-ribbon):
     + Dùng bộ Tuỳ Biến 98 (Cuộn Giấy) & 99 (Thành Trì 2 tháp) True 3-Slice
     + Co giãn ngang tự động vừa khít mọi dòng chữ, không méo 2 đầu.
   - Dùng isolation:isolate + z-index âm cho .px3-bg + MutationObserver tự khôi phục
     khi JS cập nhật textContent / innerHTML / toggle class.
   ============================================================ */
"use strict";

(function initPixelUiSkin(){
 const MENU_BTN_STYLES={
  btnPlay:     {styleIdx:1,tone:"gold"},
  btnWorldMap: {styleIdx:2,tone:"teal"},
  btnUpgrades: {styleIdx:3,tone:"teal"},
  btnHelp:     {styleIdx:4,tone:"teal"},
  btnSettings: {styleIdx:5,tone:"teal"},
  btnCredits:  {styleIdx:6,tone:"teal"},
  btnExit:     {styleIdx:1,tone:"red"}
 };

 const EXCLUDE_BTN_SELECTOR=[
  "#debugPanel button",
  ".world-hotspot",
  ".statseg",
  ".iconbtn",
  ".book-close-x",
  "#rewardBtn",
  "#dpsToggle",
  "#treeZoomIn",
  "#treeZoomOut",
  ".sw-toggle",
  ".sw-step",
  ".skill",
  ".card",
  ".tt-card",
  ".tt-btn",
  ".pact-card",
  ".perm",
  ".ptclose",
  ".ss-edit",
  ".cl-head",
  ".bc-chip",
  "[data-no-px3]"
 ].join(",");

 const CASTLE_BANNER_IDS=new Set(["wavebanner","lvTitle","sumTitle"]);

 const menuWearMeta=new Map();
 let isApplying=false;
 let rafScheduled=false;

 function getMenuButtonTier(){
  if(typeof worldStageCompleted==="function"&&worldStageCompleted("1-1"))return "adv";
  return "basic";
 }

 function ensurePx3Bg(el,basePath){
  if(!el)return null;
  let bg=el.querySelector(":scope > .px3-bg");
  if(!bg){
   bg=document.createElement("span");
   bg.className="px3-bg";
   bg.setAttribute("aria-hidden","true");
   bg.innerHTML='<img class="px3-l" alt=""><span class="px3-m"></span><img class="px3-r" alt="">';
   el.insertBefore(bg,el.firstChild);
  }
  if(bg.dataset.base===basePath)return bg;
  bg.dataset.base=basePath;
  const l=bg.querySelector(".px3-l");
  const m=bg.querySelector(".px3-m");
  const r=bg.querySelector(".px3-r");
  const u=p=>typeof assetURL==="function"?assetURL(p):p;
  const srcL=u(basePath+"_L.webp"),srcM=u(basePath+"_M.webp"),srcR=u(basePath+"_R.webp");
  if(l&&l.dataset.src!==srcL){l.src=srcL;l.dataset.src=srcL}
  if(m&&m.dataset.src!==srcM){m.style.backgroundImage="url('"+srcM+"')";m.dataset.src=srcM}
  if(r&&r.dataset.src!==srcR){r.src=srcR;r.dataset.src=srcR}
  return bg;
 }

 function ensureMenuWearLayers(btn,idx){
  if(!btn||btn.querySelector(":scope > .g-wear"))return;
  const wL=((idx*3)%15)+1;
  const wM=((idx*3+1)%15)+1;
  const wR=((idx*3+2)%15)+1;
  const gL=((idx*2)%8)+1;
  const gR=((idx*2+1)%8)+1;
  const topL=idx%2===0?"0%":"100%";
  const topR=idx%2===0?"100%":"0%";
  const midY=idx%3===0?"0%":"100%";
  const u=p=>typeof assetURL==="function"?assetURL(p):p;
  const pad=n=>String(n).padStart(2,"0");

  const gr=document.createElement("span");
  gr.className="g-grunge";
  gr.setAttribute("aria-hidden","true");
  gr.style.backgroundImage="url('"+u("assets/ui/buttons_demo/grunge_btn_"+pad(gL)+".webp")+"'),url('"+u("assets/ui/buttons_demo/grunge_btn_"+pad(gR)+".webp")+"')";
  gr.style.backgroundPosition="0% "+topR+",100% "+topL;
  gr.style.backgroundSize="48% auto,48% auto";

  const wr=document.createElement("span");
  wr.className="g-wear";
  wr.setAttribute("aria-hidden","true");
  wr.style.backgroundImage="url('"+u("assets/ui/buttons_demo/wear_"+pad(wL)+".webp")+"'),url('"+u("assets/ui/buttons_demo/wear_"+pad(wM)+".webp")+"'),url('"+u("assets/ui/buttons_demo/wear_"+pad(wR)+".webp")+"')";
  wr.style.backgroundPosition="0% "+topL+",50% "+midY+",100% "+topR;
  wr.style.backgroundSize="38% auto,42% auto,38% auto";

  const bg=btn.querySelector(":scope > .px3-bg");
  if(bg&&bg.nextSibling){
   btn.insertBefore(gr,bg.nextSibling);
   btn.insertBefore(wr,gr.nextSibling);
  }else{
   btn.appendChild(gr);
   btn.appendChild(wr);
  }
  menuWearMeta.set(btn,{
   gr,wr,
   phaseG:idx*0.95+Math.random()*1.6,
   phaseW:idx*1.25+Math.random()*1.6
  });
 }

 function ensureMenuPanelCorners(){
  const panel=document.querySelector("#menu .panel");
  if(!panel||panel.querySelector(":scope > .panel-corner"))return;
  panel.classList.add("px-menu-panel");
  ["tl","tr","bl","br"].forEach(pos=>{
   const sp=document.createElement("span");
   sp.className="panel-corner "+pos;
   sp.setAttribute("aria-hidden","true");
   panel.appendChild(sp);
  });
 }

 function resolveButtonTone(btn){
  const cl=btn.classList;
  const id=btn.id||"";
  if(cl.contains("danger")||cl.contains("dangerbtn")||cl.contains("red")||
     id==="btnBanCard"||id==="btnPlaceCancel"||id==="btnPauseExit"||
     id==="btnResetHold"||id==="btnExitYes"||id==="btnSlotDelete"||id==="btnBcClose"){
   return "red";
  }
  if(cl.contains("primary")||cl.contains("on")||cl.contains("active")||
     cl.contains("bc-roll")||cl.contains("bc-cont")||
     id==="btnSkillBaucua"||id==="btnLogUpload"||id==="btnSettingsLogUpload"){
   return "gold";
  }
  if((cl.contains("sbuy")||cl.contains("tdbuy")||cl.contains("packbtn"))&&!btn.disabled){
   return "gold";
  }
  return "teal";
 }

 function resolveButtonStyleIdx(btn,fallbackIdx){
  if(btn.closest(".toggle")||btn.closest(".settings-data-group"))return 2;
  if(btn.classList.contains("booktab"))return 4;
  if(btn.classList.contains("logexport"))return 3;
  if(btn.classList.contains("bc-ui-btn")||btn.classList.contains("bc-sbtn")||btn.classList.contains("bc-roll")||btn.classList.contains("bc-cont")||btn.classList.contains("rl-ui-btn"))return 5;
  if(btn.classList.contains("sbuy")||btn.classList.contains("tdbuy")||btn.classList.contains("packbtn"))return 1;
  return (fallbackIdx%6)+1;
 }

 function applyAllBanners(){
  /* 1. #wavebanner — True 3-Slice Thành Trì 2 tháp (99 - tuy bien 2) */
  const wb=typeof $==="function"?$("wavebanner"):document.getElementById("wavebanner");
  if(wb){
   wb.classList.add("px3-wavebanner");
   ensurePx3Bg(wb,"assets/ui/buttons_pixel3/custom2_1_teal");
   if(!wb.querySelector(":scope > .wb-txt")){
    const t=document.createElement("span");
    t.className="wb-txt";
    wb.appendChild(t);
   }
  }
  /* 2. #upTitle (.tree-banner) — True 3-Slice Cuộn Giấy (98 - tuy bien) */
  const tb=typeof $==="function"?$("upTitle"):document.getElementById("upTitle");
  if(tb){
   tb.classList.add("px3-treebanner");
   ensurePx3Bg(tb,"assets/ui/buttons_pixel3/custom1_1_teal");
  }
  /* 3. Toàn bộ .modal h2 và .bc-ribbon trên mọi màn hình (Cài Đặt, Chiến Tích, Cổ Vật, Lưu Slot, Tạm Dừng, Lên Cấp, Tổng Kết, Bầu Cua...) */
  const headers=document.querySelectorAll(".modal h2, .bc-ribbon");
  headers.forEach(h=>{
   if(h.id==="upTitle"||h.closest("#debugPanel")||h.closest("#pauseHead"))return;
   const isCastle=CASTLE_BANNER_IDS.has(h.id)||h.classList.contains("bc-ribbon")||h.classList.contains("rl-ribbon")||!!h.closest("#meoPactModal");
   h.classList.add("px3-modal-banner");
   if(isCastle)h.classList.add("px3-castle-banner");
   ensurePx3Bg(h,isCastle?"assets/ui/buttons_pixel3/custom2_1_teal":"assets/ui/buttons_pixel3/custom1_1_teal");
  });
 }

 function applyAllButtons(){
  const tier=getMenuButtonTier();
  /* 1. Nút Menu chính (#menu .panel > .mbtn): đổi basic -> adv sau khi qua 1-1 + lớp phủ thở 30s */
  const menuBtns=document.querySelectorAll("#menu .panel > .mbtn");
  menuBtns.forEach((btn,i)=>{
   const cfg=MENU_BTN_STYLES[btn.id]||{styleIdx:(i%6)+1,tone:resolveButtonTone(btn)};
   btn.classList.add("px3-mbtn");
   ensurePx3Bg(btn,"assets/ui/buttons_pixel3/"+tier+"_"+cfg.styleIdx+"_"+cfg.tone);
   ensureMenuWearLayers(btn,i);
  });

  /* 2. TOÀN BỘ nút còn lại trong game (Cài Đặt, HUD, Modal, Bầu Cua, Sách, Lên Cấp, Tổng Kết, Cây Kỹ Năng, Động JS...) */
  const allBtns=document.querySelectorAll("button");
  let idx=0;
  allBtns.forEach(btn=>{
   if(btn.closest("#menu .panel")&&btn.classList.contains("mbtn"))return;
   if(btn.id==="btnSkillBaucua"||btn.id==="btnSkillRelics"||btn.id==="vnTutSkip"||btn.id==="btnRelicDiceClose")return;
   if(btn.matches(EXCLUDE_BTN_SELECTOR))return;
   const tone=resolveButtonTone(btn);
   const styleIdx=resolveButtonStyleIdx(btn,idx++);
   if(btn.classList.contains("mbtn")){
    btn.classList.add("px3-mbtn","px3-sub");
   }else{
    btn.classList.add("px3-ui-btn");
   }
   btn.dataset.px3Tone=tone;
   ensurePx3Bg(btn,"assets/ui/buttons_pixel3/basic_"+styleIdx+"_"+tone);
  });
 }

 function syncMenuPixelUiTier(){
  if(isApplying)return;
  isApplying=true;
  try{
   ensureMenuPanelCorners();
   applyAllBanners();
   applyAllButtons();
  }finally{
   isApplying=false;
  }
 }

 function scheduleSync(){
  if(rafScheduled)return;
  rafScheduled=true;
  requestAnimationFrame(()=>{
   rafScheduled=false;
   syncMenuPixelUiTier();
  });
 }

 /* Cập nhật chữ cho #wavebanner mà không xóa lớp nền .px3-bg */
 function setWaveBannerText(txt){
  const wb=typeof $==="function"?$("wavebanner"):document.getElementById("wavebanner");
  if(!wb)return;
  wb.classList.add("px3-wavebanner");
  ensurePx3Bg(wb,"assets/ui/buttons_pixel3/custom2_1_teal");
  let sp=wb.querySelector(":scope > .wb-txt");
  if(!sp){
   sp=document.createElement("span");
   sp.className="wb-txt";
   wb.appendChild(sp);
  }
  sp.textContent=txt;
  wb.style.opacity=1;
 }

 /* Hiệu ứng thở mượt chu kỳ 30s cho lớp phủ Menu (Grunge 10-20%, Vết nứt 10-30%) */
 function breathLoop(now){
  requestAnimationFrame(breathLoop);
  const menuEl=document.getElementById("menu");
  if(!menuEl||menuEl.classList.contains("hidden"))return;
  const t=now/1000;
  const omega=(Math.PI*2)/30;
  menuWearMeta.forEach(m=>{
   const opG=0.15+0.05*Math.sin(t*omega+m.phaseG); // 10% .. 20%
   const opW=0.20+0.10*Math.sin(t*omega+m.phaseW); // 10% .. 30%
   m.gr.style.opacity=opG.toFixed(3);
   m.wr.style.opacity=opW.toFixed(3);
  });
 }

 function startObserver(){
  if(typeof MutationObserver!=="function"||!document.body)return;
  const obs=new MutationObserver(muts=>{
   if(isApplying)return;
   let dirty=false;
   for(let i=0;i<muts.length;i++){
    const m=muts[i];
    const t=m.target;
    if(t&&t.nodeType===1&&(t.classList.contains("px3-bg")||t.classList.contains("g-wear")||t.classList.contains("g-grunge")))continue;
    if(m.type==="attributes"){
     if(t&&t.tagName==="BUTTON"&&!t.matches(EXCLUDE_BTN_SELECTOR)){dirty=true;break}
    }else if(m.type==="childList"){
     if(t&&(t.tagName==="BUTTON"||t.tagName==="H2"||t.id==="wavebanner")){dirty=true;break}
     for(let j=0;j<m.addedNodes.length;j++){
      const n=m.addedNodes[j];
      if(n.nodeType===1&&(n.tagName==="BUTTON"||n.tagName==="H2"||n.querySelector&&n.querySelector("button,h2"))){
       dirty=true;break;
      }
     }
     if(dirty)break;
    }
   }
   if(dirty)scheduleSync();
  });
  obs.observe(document.body,{
   childList:true,
   subtree:true,
   attributes:true,
   attributeFilter:["class","disabled"]
  });
 }

 window.syncMenuPixelUiTier=syncMenuPixelUiTier;
 window.setWaveBannerText=setWaveBannerText;

 function preloadCoreUiSlices(){
  const u=p=>typeof assetURL==="function"?assetURL(p):p;
  const bases=[
   "assets/ui/buttons_pixel3/basic_1_gold","assets/ui/buttons_pixel3/basic_1_red","assets/ui/buttons_pixel3/basic_1_teal",
   "assets/ui/buttons_pixel3/basic_2_gold","assets/ui/buttons_pixel3/basic_2_red","assets/ui/buttons_pixel3/basic_2_teal",
   "assets/ui/buttons_pixel3/basic_3_teal","assets/ui/buttons_pixel3/basic_4_teal","assets/ui/buttons_pixel3/basic_4_gold",
   "assets/ui/buttons_pixel3/custom1_1_teal","assets/ui/buttons_pixel3/custom2_1_teal"
  ];
  bases.forEach(b=>["_L.webp","_M.webp","_R.webp"].forEach(s=>{const im=new Image();im.decoding="async";im.src=u(b+s)}));
 }

 function boot(){
  preloadCoreUiSlices();
  syncMenuPixelUiTier();
  startObserver();
  requestAnimationFrame(breathLoop);
 }
 if(document.readyState==="loading"){
  document.addEventListener("DOMContentLoaded",boot);
 }else{
  boot();
 }
})();
