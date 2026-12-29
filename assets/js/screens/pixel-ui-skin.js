/* ============================================================
   screens/pixel-ui-skin.js: Giao diện True 3-Slice Pixel Art (Teal)
   - Menu chính: chưa qua 1-1 dùng bộ Cơ Bản (1 co ban);
     đã qua 1-1 tự động đổi sang bộ Nâng Cao (2 nang cao).
   - Các nút HUD / chân màn: giữ bộ Cơ Bản (1 co ban).
   - Banner thông báo (#wavebanner) & tiêu đề Cây Kỹ Năng (.tree-banner):
     dùng bộ Tuỳ Biến 99 (Thành Trì 2 tháp) & 98 (Cuộn Giấy) True 3-Slice,
     co giãn ngang vừa khít mọi chữ, không méo 2 đầu.
   - Lớp phủ thở mượt chu kỳ 30s trên nút Menu:
     Grunge Fantasy 10–20% · Vết Nứt/Chém 10–30%.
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

 let lastAppliedMenuTier="";
 const menuWearMeta=new Map();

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
  const l=bg.querySelector(".px3-l");
  const m=bg.querySelector(".px3-m");
  const r=bg.querySelector(".px3-r");
  const p=typeof assetURL==="function"?assetURL(basePath):basePath;
  const srcL=p+"_L.png",srcM=p+"_M.png",srcR=p+"_R.png";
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
  gr.style.backgroundImage="url('"+u("assets/ui/buttons_demo/grunge_btn_"+pad(gL)+".png")+"'),url('"+u("assets/ui/buttons_demo/grunge_btn_"+pad(gR)+".png")+"')";
  gr.style.backgroundPosition="0% "+topR+",100% "+topL;
  gr.style.backgroundSize="48% auto,48% auto";

  const wr=document.createElement("span");
  wr.className="g-wear";
  wr.setAttribute("aria-hidden","true");
  wr.style.backgroundImage="url('"+u("assets/ui/buttons_demo/wear_"+pad(wL)+".png")+"'),url('"+u("assets/ui/buttons_demo/wear_"+pad(wM)+".png")+"'),url('"+u("assets/ui/buttons_demo/wear_"+pad(wR)+".png")+"')";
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

 function applyWaveAndTreeBanners(){
  /* Thay banner lá cờ cũ (#wavebanner) bằng True 3-Slice Thành Trì (99 - tuy bien 2) */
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
  /* Tiêu đề Chơi Thua Vào Đây (.tree-banner) dùng True 3-Slice Tuỳ Biến 98 (Cuộn Giấy) */
  const tb=typeof $==="function"?$("upTitle"):document.getElementById("upTitle");
  if(tb){
   tb.classList.add("px3-treebanner");
   ensurePx3Bg(tb,"assets/ui/buttons_pixel3/custom1_1_teal");
  }
 }

 function applyHudFootButtons(){
  /* Các nút chân màn Cây Kỹ Năng / Tạm Dừng / Tổng Kết dùng bộ Cơ Bản (basic) đồng bộ Teal */
  const list=document.querySelectorAll(".upfoot .mbtn, #pauseBtns .mbtn, #summary .rowbtns .mbtn");
  list.forEach((btn,i)=>{
   btn.classList.add("px3-mbtn","px3-sub");
   const tone=btn.classList.contains("primary")?"gold":btn.classList.contains("danger")?"red":"teal";
   const styleIdx=(i%6)+1;
   ensurePx3Bg(btn,"assets/ui/buttons_pixel3/basic_"+styleIdx+"_"+tone);
  });
 }

 function syncMenuPixelUiTier(){
  ensureMenuPanelCorners();
  applyWaveAndTreeBanners();
  applyHudFootButtons();
  const tier=getMenuButtonTier();
  const btns=document.querySelectorAll("#menu .panel > .mbtn");
  btns.forEach((btn,i)=>{
   const cfg=MENU_BTN_STYLES[btn.id]||{styleIdx:(i%6)+1,tone:btn.classList.contains("primary")?"gold":btn.classList.contains("danger")?"red":"teal"};
   btn.classList.add("px3-mbtn");
   ensurePx3Bg(btn,"assets/ui/buttons_pixel3/"+tier+"_"+cfg.styleIdx+"_"+cfg.tone);
   ensureMenuWearLayers(btn,i);
  });
  lastAppliedMenuTier=tier;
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

 window.syncMenuPixelUiTier=syncMenuPixelUiTier;
 window.setWaveBannerText=setWaveBannerText;

 if(document.readyState==="loading"){
  document.addEventListener("DOMContentLoaded",()=>{syncMenuPixelUiTier();requestAnimationFrame(breathLoop)});
 }else{
  syncMenuPixelUiTier();
  requestAnimationFrame(breathLoop);
 }
})();
