/* ============================================================
   screens/tutorial-vn.js: Engine Hướng Dẫn Visual Novel + Mũi Tên Chỉ Nút
   Định vị động bằng getBoundingClientRect() -> chính xác 100% trên PC, Tablet & Mobile.
   Tái sử dụng chung cho Bầu Cua, Cổ Vật, Cây Kỹ Năng, Màn 1-1...
   ============================================================ */
"use strict";

const VN_TUT={
 active:false,
 steps:[],
 idx:0,
 onDone:null,
 rafId:0,
 rootEl:null
};

function vnTutEnsureDOM(){
 if(VN_TUT.rootEl)return VN_TUT.rootEl;
 const root=document.createElement("div");
 root.id="vnTutOverlay";
 root.className="vntut-overlay hidden";
 root.innerHTML=
  '<div class="vntut-spots" id="vnTutSpots"></div>'+
  '<div class="vntut-arrows" id="vnTutArrows"></div>'+
  '<div class="vntut-dialog pos-bottom" id="vnTutDialog">'+
   '<img class="vntut-char left" id="vnTutCharLeft" src="'+(typeof assetURL==="function"?assetURL("assets/story/vn-player-base.webp"):"assets/story/vn-player-base.webp")+'" alt="Người Chơi">'+
   '<img class="vntut-char right" id="vnTutCharRight" src="'+(typeof assetURL==="function"?assetURL("assets/story/vn-mascot-ghost.webp"):"assets/story/vn-mascot-ghost.webp")+'" alt="Lizg Zật Zô Zụng">'+
   '<div class="vntut-box">'+
    '<div class="vntut-namebar">'+
     '<span class="vntut-speaker" id="vnTutSpeaker">Lizg Zật Zô Zụng</span>'+
     '<span class="vntut-step" id="vnTutStep">1 / 5</span>'+
     '<button type="button" class="vntut-skip" id="vnTutSkip">Bỏ qua ✕</button>'+
    '</div>'+
    '<div class="vntut-text" id="vnTutText">...</div>'+
    '<div class="vntut-hint">Nhấp để tiếp tục ▶</div>'+
   '</div>'+
  '</div>';
 document.body.appendChild(root);
 root.addEventListener("click",e=>{
  if(!VN_TUT.active)return;
  if(e.target&&e.target.closest("#vnTutSkip")){
   e.stopPropagation();
   stopVnTutorial();
   return;
  }
  e.stopPropagation();
  vnTutNext();
 });
 VN_TUT.rootEl=root;
 return root;
}

function vnTutMeasureRect(selectorSpec){
 if(!selectorSpec)return null;
 if(Array.isArray(selectorSpec)){
  /* Union bounding box cho nhóm phần tử (VD: Vàng + Linh Thạch, hoặc Bàn cược + Chip) */
  let l=Infinity,t=Infinity,r=-Infinity,b=-Infinity,found=false;
  for(const sel of selectorSpec){
   const el=document.querySelector(sel);
   if(!el)continue;
   const rc=el.getBoundingClientRect();
   if(rc.width<=0&&rc.height<=0)continue;
   found=true;
   if(rc.left<l)l=rc.left;
   if(rc.top<t)t=rc.top;
   if(rc.right>r)r=rc.right;
   if(rc.bottom>b)b=rc.bottom;
  }
  if(!found)return null;
  return {left:l,top:t,right:r,bottom:b,width:r-l,height:b-t};
 }
 const el=document.querySelector(selectorSpec);
 if(!el)return null;
 const rc=el.getBoundingClientRect();
 if(rc.width<=0&&rc.height<=0)return null;
 return {left:rc.left,top:rc.top,right:rc.right,bottom:rc.bottom,width:rc.width,height:rc.height};
}

function vnTutArrowSVG(dir){
 /* Mũi tên vàng viền nâu đậm kiểu game, hướng chỉ vào mục tiêu */
 const rot={down:0,up:180,left:90,right:-90}[dir]||0;
 return '<svg viewBox="0 0 64 64" width="48" height="48" style="transform:rotate('+rot+'deg);filter:drop-shadow(0 4px 8px rgba(0,0,0,.75))">'+
  '<path d="M32 58 L10 30 L23 30 L23 6 L41 6 L41 30 L54 30 Z" fill="#ffd94d" stroke="#3b200c" stroke-width="4.5" stroke-linejoin="round"/>'+
  '<path d="M32 50 L18 33 L27 33 L27 12 L37 12 L37 33 L46 33 Z" fill="#fff3a6" opacity="0.55"/>'+
 '</svg>';
}

function vnTutUpdateGeometry(){
 if(!VN_TUT.active)return;
 const step=VN_TUT.steps[VN_TUT.idx];
 if(!step)return;
 const spotsEl=$("vnTutSpots");
 const arrowsEl=$("vnTutArrows");
 const dlgEl=$("vnTutDialog");
 if(!spotsEl||!arrowsEl||!dlgEl)return;

 const vw=window.innerWidth||1280;
 const vh=window.innerHeight||720;
 const rects=[];
 if(step.multi&&Array.isArray(step.multi)){
  step.multi.forEach(sel=>{
   const rc=vnTutMeasureRect(sel);
   if(rc)rects.push(rc);
  });
 }else if(step.group){
  const rc=vnTutMeasureRect(step.group);
  if(rc)rects.push(rc);
 }else if(step.target){
  const rc=vnTutMeasureRect(step.target);
  if(rc)rects.push(rc);
 }

 spotsEl.innerHTML="";
 arrowsEl.innerHTML="";
 const pad=6;

 rects.forEach(rc=>{
  const x=Math.max(4,rc.left-pad);
  const y=Math.max(4,rc.top-pad);
  const w=Math.min(vw-x-4,rc.width+pad*2);
  const h=Math.min(vh-y-4,rc.height+pad*2);

  const sp=document.createElement("div");
  sp.className="vntut-spot";
  sp.style.left=x.toFixed(1)+"px";
  sp.style.top=y.toFixed(1)+"px";
  sp.style.width=w.toFixed(1)+"px";
  sp.style.height=h.toFixed(1)+"px";
  /* Chỉ spotlight đầu tiên tạo nền tối xung quanh nếu có 1 spotlight;
     nếu nhiều spotlight dùng lớp nền mờ chung ở overlay */
  if(rects.length===1)sp.classList.add("solo");
  spotsEl.appendChild(sp);

  /* Chọn hướng mũi tên thông minh không tràn màn hình (Mobile/Tablet/PC) */
  let dir="down",ax=x+w/2,ay=y-30;
  const spaceTop=y;
  const spaceBottom=vh-(y+h);
  const spaceLeft=x;
  const spaceRight=vw-(x+w);
  if(step.arrowDir){
   dir=step.arrowDir;
  }else if(spaceBottom>=68&&(y+h)<vh*0.62){
   dir="up"; /* mũi tên nằm dưới nút, chĩa lên vào nút */
  }else if(spaceTop>=68){
   dir="down"; /* mũi tên nằm trên nút, chĩa xuống vào nút */
  }else if(spaceLeft>=68){
   dir="right"; /* mũi tên nằm bên trái nút, chĩa sang phải */
  }else if(spaceRight>=68){
   dir="left";
  }else{
   dir="down";
  }
  if(dir==="down"){ax=clamp(x+w/2,32,vw-32);ay=Math.max(26,y-28);}
  else if(dir==="up"){ax=clamp(x+w/2,32,vw-32);ay=Math.min(vh-26,y+h+28);}
  else if(dir==="right"){ax=Math.max(26,x-28);ay=clamp(y+h/2,32,vh-32);}
  else{ax=Math.min(vw-26,x+w+28);ay=clamp(y+h/2,32,vh-32);}

  const ar=document.createElement("div");
  ar.className="vntut-arrow dir-"+dir;
  ar.style.left=ax.toFixed(1)+"px";
  ar.style.top=ay.toFixed(1)+"px";
  ar.innerHTML=vnTutArrowSVG(dir);
  arrowsEl.appendChild(ar);
 });

 /* Nếu có nhiều spotlight (VD: Hướng Dẫn + Bạn Sợ À), bật nền mờ chung trên overlay */
 if(VN_TUT.rootEl)VN_TUT.rootEl.classList.toggle("multi-dim",rects.length!==1);

 /* Tự động đặt khung thoại né vùng spotlight để không bao giờ che nút */
 dlgEl.classList.remove("pos-top","pos-bottom");
 if(step.dialogPos==="top"){
  dlgEl.classList.add("pos-top");
 }else if(step.dialogPos==="bottom"){
  dlgEl.classList.add("pos-bottom");
 }else if(rects.length){
  const avgCy=rects.reduce((s,r)=>s+(r.top+r.bottom)/2,0)/rects.length;
  dlgEl.classList.add(avgCy>vh*0.52?"pos-top":"pos-bottom");
 }else{
  dlgEl.classList.add("pos-bottom");
 }
}

function vnTutRenderStep(){
 const step=VN_TUT.steps[VN_TUT.idx];
 if(!step){stopVnTutorial();return}
 /* Cuộn phần tử mục tiêu vào khung nhìn nếu đang bị khuất trên Mobile */
 const firstSel=step.multi?step.multi[0]:step.group?step.group[0]:step.target;
 if(firstSel){
  const el=document.querySelector(firstSel);
  if(el&&typeof el.scrollIntoView==="function"){
   try{el.scrollIntoView({block:"nearest",inline:"nearest",behavior:"instant"})}catch(e){}
  }
 }
 const spkEl=$("vnTutSpeaker"),txtEl=$("vnTutText"),stEl=$("vnTutStep");
 const leftEl=$("vnTutCharLeft"),rightEl=$("vnTutCharRight");
 const isPlayer=(step.speaker==="player");
 if(spkEl)spkEl.textContent=step.speakerName||(isPlayer?"Người Chơi":"Lizg Zật Zô Zụng");
 if(txtEl)txtEl.textContent=step.text||"...";
 if(stEl)stEl.textContent=(VN_TUT.idx+1)+" / "+VN_TUT.steps.length;
 if(leftEl)leftEl.classList.toggle("speaking",isPlayer);
 if(rightEl)rightEl.classList.toggle("speaking",!isPlayer);
 vnTutUpdateGeometry();
 /* Cập nhật thêm 1 nhịp sau khi trình duyệt hoàn tất layout/scroll */
 requestAnimationFrame(vnTutUpdateGeometry);
}

function vnTutNext(){
 if(!VN_TUT.active)return;
 if(typeof sfx==="function")sfx("click");
 VN_TUT.idx++;
 if(VN_TUT.idx>=VN_TUT.steps.length){
  stopVnTutorial();
  return;
 }
 vnTutRenderStep();
}

function stopVnTutorial(){
 if(!VN_TUT.active)return;
 VN_TUT.active=false;
 if(VN_TUT.rootEl)VN_TUT.rootEl.classList.add("hidden");
 window.removeEventListener("resize",vnTutUpdateGeometry);
 window.removeEventListener("scroll",vnTutUpdateGeometry,true);
 const cb=VN_TUT.onDone;VN_TUT.onDone=null;
 if(typeof cb==="function")cb();
}

function startVnTutorial(steps,onDone){
 if(!Array.isArray(steps)||!steps.length)return;
 const root=vnTutEnsureDOM();
 VN_TUT.steps=steps;
 VN_TUT.idx=0;
 VN_TUT.onDone=onDone||null;
 VN_TUT.active=true;
 root.classList.remove("hidden");
 window.addEventListener("resize",vnTutUpdateGeometry);
 window.addEventListener("scroll",vnTutUpdateGeometry,true);
 vnTutRenderStep();
}

/* ==================== KỊCH BẢN HƯỚNG DẪN BẦU CUA (5 BƯỚC — THOẠI TẠM "...") ==================== */
function startBaucuaTutorial(){
 const steps=[
  {
   speaker:"mascot",
   text:"...",
   group:["#bcCurrGold","#bcCurrGem"],
   dialogPos:"bottom"
  },
  {
   speaker:"player",
   text:"...",
   group:["#bcBoard",".bc-ctrl"],
   dialogPos:"top"
  },
  {
   speaker:"mascot",
   text:"...",
   target:".bc-arena",
   dialogPos:"bottom"
  },
  {
   speaker:"mascot",
   text:"...",
   target:".bc-ledger",
   dialogPos:"bottom"
  },
  {
   speaker:"player",
   text:"...",
   multi:["#btnBcGuide","#btnBcClose"],
   dialogPos:"bottom"
  }
 ];
 startVnTutorial(steps,()=>{
  if(typeof save!=="undefined"&&save){
   save.seenBaucuaGuide=true;
   if(typeof persist==="function")persist();
  }
 });
}

/* ==================== HƯỚNG DẪN LINH VẬT MÈO SAU MÀN 1-1 (CHỈ VÀO NÚT BẢN ĐỒ — THOẠI TẠM "...") ==================== */
function startMap11WorldMapTutorial(){
 const steps=[
  {
   speaker:"mascot",
   text:"...",
   target:"#btnUpWorldMap",
   dialogPos:"top"
  }
 ];
 startVnTutorial(steps,()=>{
  if(typeof save!=="undefined"&&save){
   save.seenMap11Guide=true;
   if(typeof persist==="function")persist();
  }
 });
}
