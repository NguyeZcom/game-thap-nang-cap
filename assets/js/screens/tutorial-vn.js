/* ============================================================
   screens/tutorial-vn.js: Engine Hướng Dẫn Visual Novel + Mũi Tên Chỉ Nút
   Định vị động bằng getBoundingClientRect() -> chính xác 100% trên PC, Tablet & Mobile.
   Hỗ trợ:
   - Mèo NguyeZ (trái) & Người Chơi (phải) hoặc cặp nhân vật tuỳ chỉnh
   - allowClickTarget: cho phép người chơi bấm trực tiếp vào nút/canvas đang spotlight
   - rectFn: đo vùng động (nút trên Canvas Cây Kỹ Năng, nửa phải Menu...)
   - appendAfterMs / autoNextMs: ngưng nhịp 2s giữa câu hoặc tự chuyển sau 3s
   - Chuỗi Hướng Dẫn Đầu Game 5 Chặng (chỉ chạy 1 lần sau cắt cảnh Lão Vua,
     có nút Hướng Dẫn Lại trong Chiến Tích -> Cốt Truyện)
   ============================================================ */
"use strict";

const ONBOARD_DONE_KEY="ttt_onboard_tut_done_v1";

const VN_TUT={
 active:false,
 steps:[],
 idx:0,
 onDone:null,
 onSkip:null,
 rootEl:null,
 appendTimer:null,
 autoTimer:null,
 appended:false,
 lastPortraitKey:""
};

/* Trạng thái chuỗi hướng dẫn đầu game 5 chặng */
const ONBOARD_TUT={
 active:false,
 replay:false,
 phase:0 /* 0:idle, 1:menu, 2:tree1, 3:cards, 4:summary, 5:tree2 */
};

function vnTutAsset(p){
 return typeof assetURL==="function"?assetURL(p):p;
}

function vnTutClearTimers(){
 if(VN_TUT.appendTimer){clearTimeout(VN_TUT.appendTimer);VN_TUT.appendTimer=null;}
 if(VN_TUT.autoTimer){clearTimeout(VN_TUT.autoTimer);VN_TUT.autoTimer=null;}
}

function vnTutEnsureDOM(){
 if(VN_TUT.rootEl)return VN_TUT.rootEl;
 const root=document.createElement("div");
 root.id="vnTutOverlay";
 root.className="vntut-overlay hidden";
 root.innerHTML=
  '<div class="vntut-spots" id="vnTutSpots"></div>'+
  '<div class="vntut-arrows" id="vnTutArrows"></div>'+
  '<div class="vntut-dialog pos-bottom" id="vnTutDialog">'+
   '<img class="vntut-char left" id="vnTutCharLeft" src="'+vnTutAsset("assets/baucua/meo-nguyez.webp")+'" alt="Mèo NguyeZ">'+
   '<img class="vntut-char right" id="vnTutCharRight" src="'+vnTutAsset("assets/story/vn-player-base.webp")+'" alt="Người Chơi">'+
   '<div class="vntut-box">'+
    '<div class="vntut-namebar">'+
     '<span class="vntut-speaker" id="vnTutSpeaker">Mèo NguyeZ</span>'+
     '<span class="vntut-step" id="vnTutStep">1 / 5</span>'+
     '<button type="button" class="vntut-skip" id="vnTutSkip">Bỏ qua ✕</button>'+
    '</div>'+
    '<div class="vntut-text" id="vnTutText">...</div>'+
    '<div class="vntut-hint" id="vnTutHint">Nhấp để tiếp tục ▶</div>'+
   '</div>'+
  '</div>';
 document.body.appendChild(root);
 root.addEventListener("click",e=>{
  if(!VN_TUT.active)return;
  if(e.target&&e.target.closest("#vnTutSkip")){
   e.stopPropagation();
   stopVnTutorial(true);
   return;
  }
  const step=VN_TUT.steps[VN_TUT.idx];
  if(step&&step.allowClickTarget){
   /* Khi bước yêu cầu người chơi bấm đúng nút/vùng đang spotlight:
      bấm vào hộp thoại chỉ hiện tiếp phần append (nếu đang chờ) chứ không bỏ qua bước */
   if(step.appendText&&!VN_TUT.appended){
    e.stopPropagation();
    vnTutRevealAppend();
   }
   return;
  }
  e.stopPropagation();
  if(step&&step.appendText&&!VN_TUT.appended){
   vnTutRevealAppend();
   return;
  }
  vnTutNext();
 });
 VN_TUT.rootEl=root;
 return root;
}

function vnTutSetPortraits(mode){
 const leftEl=$("vnTutCharLeft"),rightEl=$("vnTutCharRight");
 if(!leftEl||!rightEl)return;
 if(mode==="cat-left"){
  leftEl.src=vnTutAsset("assets/baucua/meo-nguyez.webp");
  leftEl.alt="Mèo NguyeZ";
  rightEl.src=vnTutAsset("assets/story/vn-player-base.webp");
  rightEl.alt="Người Chơi";
 }else{
  leftEl.src=vnTutAsset("assets/story/vn-player-base.webp");
  leftEl.alt="Người Chơi";
  rightEl.src=vnTutAsset("assets/story/vn-mascot-ghost.webp");
  rightEl.alt="Lizg Zật Zô Zụng";
 }
}

function vnTutMeasureRect(selectorSpec){
 if(!selectorSpec)return null;
 if(typeof selectorSpec==="function"){
  try{
   const rc=selectorSpec();
   if(!rc||((rc.width||0)<=0&&(rc.height||0)<=0))return null;
   return rc;
  }catch(_){return null;}
 }
 if(Array.isArray(selectorSpec)){
  let l=Infinity,t=Infinity,r=-Infinity,b=-Infinity,found=false;
  for(const sel of selectorSpec){
   const rc=vnTutMeasureRect(sel);
   if(!rc)continue;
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
 if(step.rectFn){
  const rc=vnTutMeasureRect(step.rectFn);
  if(rc)rects.push(rc);
 }else if(step.multi&&Array.isArray(step.multi)){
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
 const pad=step.spotPad!=null?step.spotPad:6;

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
  if(rects.length===1&&!step.noDim)sp.classList.add("solo");
  spotsEl.appendChild(sp);

  if(!step.noArrow){
   let dir="down",ax=x+w/2,ay=y-30;
   const spaceTop=y;
   const spaceBottom=vh-(y+h);
   const spaceLeft=x;
   const spaceRight=vw-(x+w);
   if(step.arrowDir){
    dir=step.arrowDir;
   }else if(spaceBottom>=68&&(y+h)<vh*0.62){
    dir="up";
   }else if(spaceTop>=68){
    dir="down";
   }else if(spaceLeft>=68){
    dir="right";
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
  }
 });

 if(VN_TUT.rootEl){
  VN_TUT.rootEl.classList.toggle("multi-dim",!step.noDim&&rects.length!==1);
  VN_TUT.rootEl.classList.toggle("pass-through",!!step.allowClickTarget);
 }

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

function vnTutRevealAppend(){
 const step=VN_TUT.steps[VN_TUT.idx];
 if(!step||!step.appendText||VN_TUT.appended)return;
 VN_TUT.appended=true;
 if(VN_TUT.appendTimer){clearTimeout(VN_TUT.appendTimer);VN_TUT.appendTimer=null;}
 const txtEl=$("vnTutText"),hintEl=$("vnTutHint");
 if(txtEl)txtEl.textContent=(step.text||"")+"\n"+step.appendText;
 if(hintEl)hintEl.textContent=step.allowClickTarget
  ?(step.hint||"👆 Bấm vào mục được chỉ định để tiếp tục")
  :(step.hint||"Nhấp để tiếp tục ▶");
}

function vnTutRenderStep(){
 vnTutClearTimers();
 VN_TUT.appended=false;
 while(VN_TUT.idx<VN_TUT.steps.length){
  const cand=VN_TUT.steps[VN_TUT.idx];
  if(cand&&typeof cand.skipIf==="function"&&cand.skipIf()){
   VN_TUT.idx++;
   continue;
  }
  break;
 }
 const step=VN_TUT.steps[VN_TUT.idx];
 if(!step){stopVnTutorial(false);return;}

 const firstSel=step.multi?step.multi[0]:step.group?step.group[0]:step.target;
 if(typeof firstSel==="string"){
  const el=document.querySelector(firstSel);
  if(el&&typeof el.scrollIntoView==="function"){
   try{el.scrollIntoView({block:"nearest",inline:"nearest",behavior:"instant"});}catch(_){}
  }
 }

 const portraitMode=step.portraitMode||"default";
 vnTutSetPortraits(portraitMode);

 const spkEl=$("vnTutSpeaker"),txtEl=$("vnTutText"),stEl=$("vnTutStep"),hintEl=$("vnTutHint");
 const leftEl=$("vnTutCharLeft"),rightEl=$("vnTutCharRight");
 const isCatLeft=(portraitMode==="cat-left");
 const isPlayer=(step.speaker==="player");

 if(spkEl){
  spkEl.textContent=step.speakerName||(isCatLeft
   ?(isPlayer?"Người Chơi":"Mèo NguyeZ")
   :(isPlayer?"Người Chơi":"Lizg Zật Zô Zụng"));
 }
 if(txtEl)txtEl.textContent=step.text||"...";
 if(stEl)stEl.textContent=(VN_TUT.idx+1)+" / "+VN_TUT.steps.length;
 if(hintEl){
  if(step.appendText){
   hintEl.textContent="...";
  }else if(step.allowClickTarget){
   hintEl.textContent=step.hint||"👆 Bấm vào mục được chỉ định để tiếp tục";
  }else{
   hintEl.textContent=step.hint||"Nhấp để tiếp tục ▶";
  }
 }

 if(isCatLeft){
  if(leftEl)leftEl.classList.toggle("speaking",!isPlayer);
  if(rightEl)rightEl.classList.toggle("speaking",isPlayer);
 }else{
  if(leftEl)leftEl.classList.toggle("speaking",isPlayer);
  if(rightEl)rightEl.classList.toggle("speaking",!isPlayer);
 }

 if(typeof step.onEnter==="function"){
  try{step.onEnter();}catch(_){}
 }

 vnTutUpdateGeometry();
 requestAnimationFrame(vnTutUpdateGeometry);

 if(step.appendText&&step.appendAfterMs>0){
  VN_TUT.appendTimer=setTimeout(()=>vnTutRevealAppend(),step.appendAfterMs);
 }
 if(step.autoNextMs>0){
  VN_TUT.autoTimer=setTimeout(()=>{
   if(VN_TUT.active&&VN_TUT.steps[VN_TUT.idx]===step)vnTutNext();
  },step.autoNextMs);
 }
}

function vnTutNext(){
 if(!VN_TUT.active)return;
 vnTutClearTimers();
 if(typeof sfx==="function")sfx("click");
 VN_TUT.idx++;
 if(VN_TUT.idx>=VN_TUT.steps.length){
  stopVnTutorial(false);
  return;
 }
 vnTutRenderStep();
}

function stopVnTutorial(wasSkipped){
 vnTutClearTimers();
 if(!VN_TUT.active)return;
 VN_TUT.active=false;
 if(VN_TUT.rootEl){
  VN_TUT.rootEl.classList.add("hidden");
  VN_TUT.rootEl.classList.remove("pass-through","multi-dim");
 }
 window.removeEventListener("resize",vnTutUpdateGeometry);
 window.removeEventListener("scroll",vnTutUpdateGeometry,true);
 const cb=wasSkipped?VN_TUT.onSkip:VN_TUT.onDone;
 VN_TUT.onDone=null;
 VN_TUT.onSkip=null;
 if(typeof cb==="function")cb();
}

function startVnTutorial(steps,onDone,onSkip){
 if(!Array.isArray(steps)||!steps.length)return;
 const root=vnTutEnsureDOM();
 VN_TUT.steps=steps;
 VN_TUT.idx=0;
 VN_TUT.onDone=onDone||null;
 VN_TUT.onSkip=onSkip||null;
 VN_TUT.active=true;
 root.classList.remove("hidden");
 window.addEventListener("resize",vnTutUpdateGeometry);
 window.addEventListener("scroll",vnTutUpdateGeometry,true);
 vnTutRenderStep();
}

/* ==================== HỖ TRỢ ĐO TOẠ ĐỘ CHO HƯỚNG DẪN ĐẦU GAME ==================== */
function onboardCenterNodeRect(){
 if(typeof treeNodeClientRect==="function"){
  const rc=treeNodeClientRect();
  if(rc)return rc;
 }
 const cv=$("treeCanvas");
 if(!cv)return null;
 const r=cv.getBoundingClientRect();
 const sz=86;
 return {
  left:r.left+r.width/2-sz/2,top:r.top+r.height/2-sz/2,
  right:r.left+r.width/2+sz/2,bottom:r.top+r.height/2+sz/2,
  width:sz,height:sz
 };
}

function onboardTreeLeftZoneRect(){
 const cv=$("treeCanvas");
 if(!cv)return null;
 const r=cv.getBoundingClientRect();
 const w=Math.min(340,r.width*0.36);
 const h=Math.min(300,r.height*0.44);
 const x=r.left+Math.max(24,r.width*0.12);
 const y=r.top+r.height/2-h/2;
 return {left:x,top:y,right:x+w,bottom:y+h,width:w,height:h};
}

function onboardMenuRightRect(){
 const vw=window.innerWidth||1280,vh=window.innerHeight||720;
 const panel=document.querySelector("#menu .panel");
 const leftEdge=panel?Math.min(vw-120,panel.getBoundingClientRect().right+18):vw*0.45;
 const w=Math.max(100,vw-leftEdge-18);
 const top=Math.max(24,vh*0.10);
 const h=Math.max(160,vh*0.76);
 return {left:leftEdge,top:top,right:leftEdge+w,bottom:top+h,width:w,height:h};
}

function isOnboardTutCompleted(){
 try{if(localStorage.getItem(ONBOARD_DONE_KEY)==="1")return true;}catch(_){}
 if(typeof save==="object"&&save&&save.seenOnboardGuide)return true;
 return false;
}

function markOnboardTutCompleted(){
 ONBOARD_TUT.active=false;
 ONBOARD_TUT.replay=false;
 ONBOARD_TUT.phase=0;
 try{localStorage.setItem(ONBOARD_DONE_KEY,"1");}catch(_){}
 if(typeof save==="object"&&save){
  save.seenOnboardGuide=true;
  if(typeof persist==="function")persist();
 }
}

function cancelOnboardTut(){
 if(ONBOARD_TUT.replay){
  ONBOARD_TUT.active=false;
  ONBOARD_TUT.replay=false;
  ONBOARD_TUT.phase=0;
 }else{
  markOnboardTutCompleted();
 }
}

/* ==================== CHẶNG 1: MENU CHÍNH (SAU ĐỐI THOẠI LÃO VUA) ==================== */
function startOnboardingTutorial(isReplay){
 if(!isReplay&&isOnboardTutCompleted())return;
 if(!isReplay&&typeof save==="object"&&save&&save.stats&&((save.stats.wins||0)>0||(save.stats.runs||0)>0)){
  markOnboardTutCompleted();
  return;
 }
 ONBOARD_TUT.active=true;
 ONBOARD_TUT.replay=!!isReplay;
 ONBOARD_TUT.phase=1;

 const cat={speaker:"mascot",speakerName:"Mèo NguyeZ",portraitMode:"cat-left"};
 const steps=[
  Object.assign({},cat,{
   text:"Nghe cho kỹ đây tên nhân loại kia.\nTa không muốn nói nhiều đâu.\nCũng méo rảnh mà nhắc đi nhắc lại nhiều lần.\nNên vểnh cái tai lên mà nghe cho rõ đây!",
   dialogPos:"bottom"
  }),
  Object.assign({},cat,{
   skipIf:()=>(window.innerWidth||1280)<760,
   rectFn:onboardMenuRightRect,
   arrowDir:"left",
   text:"Thấy cái đống hỗn loạn bên phải này không?\nMặc kệ nó, méo cần quan tâm đâu.\nNhưng ta vẫn thích chỉ cho ngươi xem, để đỡ phải hỏi nhảm.",
   dialogPos:"bottom"
  }),
  Object.assign({},cat,{
   target:"#menu .panel",
   arrowDir:"left",
   text:"Giờ nhìn sang thanh bên trái này.\nCái đống này nhìn vào là biết, ta cũng không rảnh mà lải nhải.",
   dialogPos:"bottom"
  }),
  Object.assign({},cat,{
   target:"#btnHelp",
   text:"Nhà ngươi chỉ cần quan tâm 3 điều sau là đủ.\nĐầu tiên là cái Chiến Tích này, nó ghi lại những thành tích của ngươi, để mà Flex vì chẳng ai quan tâm con game cỏ này đâu.\nNhưng thi thoảng nó sẽ có những ghi chú cực kỳ hữu dụng trong đấy, rảnh rỗi thì nhớ vào mà đọc, không đọc mà cắm đầu chơi thì cũng chả sao, tùy chú mày thôi.",
   dialogPos:"bottom"
  }),
  Object.assign({},cat,{
   target:"#btnPlay",
   text:"Tiếp theo là cái nút Đốt Thời Gian này. Bấm vào là chơi, chơi có chừng mực, điều độ.\nNhớ để ý chơi gần đủ 2h thì còn refund cho kịp.",
   appendAfterMs:2000,
   appendText:"Mà con game này ngắn tẹo như cái chiều cao của ta này, có khi 2h là xong mẹ rồi.",
   dialogPos:"bottom"
  }),
  Object.assign({},cat,{
   target:"#btnUpgrades",
   allowClickTarget:true,
   hint:"👆 Bấm vào nút «Chơi Thua Vào Đây» để tiếp tục!",
   text:"Cuối cùng là cái này. Thắng hay thua gì ngươi cũng nên vào.\nBấm vào đi, nhanh cái tay lên coi!",
   dialogPos:"bottom"
  })
 ];
 startVnTutorial(steps,null,cancelOnboardTut);
}

/* ==================== CHẶNG 2: CÂY KỸ NĂNG LẦN 1 (NGHÈO CHƯA MUA ĐƯỢC) ==================== */
function onboardEnterUpgrades(){
 if(!ONBOARD_TUT.active)return;
 if(ONBOARD_TUT.phase===1){
  stopVnTutorial(false);
  ONBOARD_TUT.phase=2;
  setTimeout(()=>{
   if(!ONBOARD_TUT.active||ONBOARD_TUT.phase!==2||screen!=="upgrades")return;
   const cat={speaker:"mascot",speakerName:"Mèo NguyeZ",portraitMode:"cat-left"};
   const steps=[
    Object.assign({},cat,{
     text:"Đây là nơi mà nhà ngươi sẽ phải săm soi cân đo đong đếm từng li từng tí một.\nCó tài sản gì thì dâng lên cho ta, ta sẽ cho ngươi mạnh lên từng tí một.",
     dialogPos:"bottom"
    }),
    Object.assign({},cat,{
     rectFn:onboardCenterNodeRect,
     allowClickTarget:true,
     autoNextMs:3200,
     hint:"👆 Thử bấm vào nút Lâu Đài ở giữa xem nào...",
     text:"Giờ thì khai trương cái nút ở giữa ta xem.",
     dialogPos:"bottom"
    }),
    Object.assign({},cat,{
     rectFn:onboardCenterNodeRect,
     text:"Ơ! Thằng nghèo kiết xác này! Thôi nhà ngươi lết cái thân đi cày cuốc tiếp đi.",
     dialogPos:"bottom"
    }),
    Object.assign({},cat,{
     target:"#btnUpPlay",
     allowClickTarget:true,
     hint:"👆 Bấm nút «Đốt Thời Gian» bên dưới để bắt đầu màn chơi đầu tiên!",
     text:"Bấm vào Đốt Thời Gian bên dưới để bắt đầu màn chơi đầu tiên đi!",
     dialogPos:"top"
    })
   ];
   startVnTutorial(steps,null,cancelOnboardTut);
  },1200);
 }else if(ONBOARD_TUT.phase===4){
  stopVnTutorial(false);
  ONBOARD_TUT.phase=5;
  setTimeout(()=>{
   if(!ONBOARD_TUT.active||ONBOARD_TUT.phase!==5||screen!=="upgrades")return;
   const cat={speaker:"mascot",speakerName:"Mèo NguyeZ",portraitMode:"cat-left"};
   const centerNode=typeof SKILL_NODES!=="undefined"?SKILL_NODES.find(n=>n.center):null;
   const canBuyCenter=!!(centerNode&&typeof nodeCanAfford==="function"&&nodeCanAfford(centerNode)&&typeof skillLv==="function"&&skillLv(centerNode.id)<centerNode.max);
   const steps=[
    Object.assign({},cat,{
     rectFn:onboardCenterNodeRect,
     allowClickTarget:canBuyCenter,
     hint:canBuyCenter?"👆 Bấm vào nút Lâu Đài ở giữa để khai trương nâng cấp đầu tiên!":"Nhấp để tiếp tục ▶",
     text:"Giờ thì đủ vàng khai trương cái nút rồi đấy, nhấn đi.",
     dialogPos:"bottom"
    }),
    Object.assign({},cat,{
     rectFn:onboardTreeLeftZoneRect,
     arrowDir:"right",
     text:"Giờ thì nhà ngươi thích gì tăng nấy, chơi sao chơi, nhưng đừng để thằng DEV nó lừa vì nhiều nút trời ơi đất hỡi lắm mà nó giấu rất kín.\nKhuyên chú em nên tăng cái khu bên trái trước mà tìm cách đẩy Nhân Phẩm lên tầm cao mới, chứ đã chơi game rác rồi mà còn số đen nữa thì bao giờ mới xong.",
     dialogPos:"bottom"
    }),
    Object.assign({},cat,{
     text:"Giờ thì tự lo, cần gì thì gọi, tất nhiên ta không rảnh mà trả lời.",
     dialogPos:"bottom"
    })
   ];
   startVnTutorial(steps,()=>{
    markOnboardTutCompleted();
   },cancelOnboardTut);
  },1200);
 }
}

/* Hook khi người chơi bấm mua nút trên cây kỹ năng */
function onboardOnSkillNodeBought(node){
 if(!ONBOARD_TUT.active||!VN_TUT.active)return;
 if(ONBOARD_TUT.phase===5&&VN_TUT.idx===0){
  vnTutNext();
 }
}

/* ==================== CHẶNG 3: MÀN HÌNH CHỌN 3 THẺ ĐẦU TRẬN ĐẦU TIÊN ==================== */
function onboardOnStartCardsOpened(){
 if(!ONBOARD_TUT.active||ONBOARD_TUT.phase!==2)return;
 stopVnTutorial(false);
 ONBOARD_TUT.phase=3;
 setTimeout(()=>{
  if(!ONBOARD_TUT.active||ONBOARD_TUT.phase!==3)return;
  const lvEl=$("levelup");
  if(!lvEl||lvEl.classList.contains("hidden"))return;
  const cat={speaker:"mascot",speakerName:"Mèo NguyeZ",portraitMode:"cat-left"};
  const steps=[
   Object.assign({},cat,{
    text:"Nhìn cho kỹ vào, lấy giấy bút ra mà ghi lại.",
    dialogPos:"bottom"
   }),
   Object.assign({},cat,{
    target:"#cards",
    text:"Lên cấp thì mở rương chọn 1 trong 3 thẻ phần thưởng.\nTháp: nó mạnh, trâu, nhưng dễ bị đập trước, sập là phải xây lại, có giới hạn vị trí xây.\nTướng: cơ động, yếu hơn tí nhưng bị đấm nằm đất tí là bò dậy được, tha hồ mà bóc lột.\nMấy cái thẻ linh tinh gì đó cũng có trong này, sao cũng được, tự mò đi.",
    dialogPos:"bottom"
   }),
   Object.assign({},cat,{
    target:"#cards",
    text:"Nó cũng có cấp bậc các thứ, phụ thuộc vào Nhân Phẩm của nhà ngươi, nên ăn hành ngập mặt cứ đổ thừa do xui chứ đừng tự nhận chơi gà.\nCái quan trọng bậc nhất là cố mà up một cái gì đó lên cấp 10 cho sớm, đừng có ham hàng Hiếm xịn xò.",
    dialogPos:"bottom"
   }),
   Object.assign({},cat,{
    target:"#cards",
    allowClickTarget:true,
    noDim:true,
    hint:"👆 Chọn bừa 1 trong 3 thẻ ở trên để bắt đầu chiến đấu!",
    text:"Giờ thì chọn bừa 1 cái đi.",
    dialogPos:"bottom"
   })
  ];
  startVnTutorial(steps,null,cancelOnboardTut);
 },180);
}

function onboardOnStartCardChosen(){
 if(!ONBOARD_TUT.active||ONBOARD_TUT.phase!==3)return;
 if(VN_TUT.active)stopVnTutorial(false);
}

/* ==================== CHẶNG 4: THUA TRẬN ĐẦU -> BẢNG TỔNG KẾT CUỐI TRẬN ==================== */
function onboardOnSummaryOpened(victory){
 if(!ONBOARD_TUT.active||ONBOARD_TUT.phase!==3)return;
 /* Kích hoạt ngay khi xong trận đầu (đặc biệt khi thua trận đầu) */
 ONBOARD_TUT.phase=4;
 setTimeout(()=>{
  if(!ONBOARD_TUT.active||ONBOARD_TUT.phase!==4)return;
  const sumEl=$("summary");
  if(!sumEl||sumEl.classList.contains("hidden"))return;
  const cat={speaker:"mascot",speakerName:"Mèo NguyeZ",portraitMode:"cat-left"};
  const hasMissionToggle=!!$("btnSumMissionsToggle");
  const steps=[
   Object.assign({},cat,{
    group:["#sumStats","#sumLog"],
    text:"Đây là cái thống kê trận đấu, thực sự chả mấy ai quan tâm đâu.",
    dialogPos:"bottom"
   }),
   Object.assign({},cat,{
    skipIf:()=>!hasMissionToggle,
    target:"#btnSumMissionsToggle",
    text:"Mấy cái nhiệm vụ vớ va vớ vẩn, tí rồi đọc sau.",
    dialogPos:"top"
   }),
   Object.assign({},cat,{
    target:"#btnSumUp",
    allowClickTarget:true,
    hint:"👆 Nhấn vào «Chơi Thua Vào Đây» để vào Cây Kỹ Năng!",
    text:"Chơi thua thì nhấn vào đây.",
    dialogPos:"top"
   })
  ];
  startVnTutorial(steps,null,cancelOnboardTut);
 },220);
}

/* Nút "Hướng Dẫn Lại" trong Chiến Tích -> Cốt Truyện */
function replayOnboardingTutorial(){
 const helpEl=$("help");
 if(helpEl)helpEl.classList.add("hidden");
 if(typeof toMenu==="function")toMenu();
 setTimeout(()=>startOnboardingTutorial(true),220);
}

/* ==================== KỊCH BẢN HƯỚNG DẪN SỚI XÍ NGẦU ==================== */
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
   speakerName:"Mèo NguyeZ",
   portraitMode:"cat-left",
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
