/* ============================================================
   baucua.js: Mini-game Bầu Cua ngay trong Cây Kỹ Năng
   Nút "99% người chơi dừng lại trước khi chiến thắng" phía trên Lâu Đài (n107)
   ============================================================ */
"use strict";

/* 6 mặt xúc xắc (khớp góc Euler lập phương 3D) */
const BAUCUA_FACES=[
 {id:"rong",         name:"Rồng",          img:"assets/baucua/rong.webp",         rx:0,   ry:0},
 {id:"lau-dai",      name:"Lâu Đài",       img:"assets/baucua/lau-dai.webp",      rx:0,   ry:180},
 {id:"golem",        name:"Golem",         img:"assets/baucua/golem.webp",        rx:0,   ry:-90},
 {id:"thap-anh-sang",name:"Tháp Ánh Sáng", img:"assets/baucua/thap-anh-sang.webp",rx:0,   ry:90},
 {id:"meo-nguyez",   name:"Mèo NguyeZ",    img:"assets/baucua/meo-nguyez.webp",   rx:-90, ry:0},
 {id:"thap-ho-den",  name:"Tháp Hố Đen",   img:"assets/baucua/thap-ho-den.webp",  rx:90,  ry:0}
];

/* DANH SÁCH CÂU CÀ KHỊA CỦA Ô MÈO NGUYEZ (mỗi dòng 1 câu, dễ bổ sung) */
const BAUCUA_MEO_TAUNTS=[
 "Bạn không tin tôi à?",
 "Tôi lừa bạn bao giờ chưa?",
 "Trust me Bro",
 "Đã bảo rồi mà không nghe",
 "99% người chơi đều...",
 "Liệu bạn có là 1% còn lại",
 "Làm giàu không khó, khó thì cày tiếp",
 "Thắng làm Vua - Thua đi cày",
 "Đặt vào tôi đây này, đã bảo đặt tôi cơ mà",
 "Chơi thua cay cú Refund",
 "Bạn sợ à?",
 "Sao phải xoắn?!?!"
];

const BAUCUA_MIN_FLOOR_GOLD=100;
const BAUCUA_MIN_FLOOR_GEM=10;

const BC={
 inited:false,
 currency:"gold", // "gold" | "gem"
 minRounds:3,
 minBetCached:100,
 bowlMode:false,
 chipMul:1,
 bets:[0,0,0,0,0,0],
 lastBets:[0,0,0,0,0,0],
 sessionLocked:false,
 rounds:0,
 wins:0,
 losses:0,
 wagered:0,
 net:0,
 history:[],
 rolling:false,
 awaitingOpen:false,
 pendingResults:null,
 roundsSinceTaunt:0,
 lastTauntIdx:-1,
 catBubbleTimer:null,
 dice:[0,1,2].map(()=>({rx:-12,ry:16,rz:0,faceIdx:0,cubeEl:null,moverEl:null,shadowEl:null,slotEl:null}))
};

function bcUnit(){return BC.currency==="gold"?"Vàng":"Linh Thạch"}
function bcFloorMin(){return BC.currency==="gold"?BAUCUA_MIN_FLOOR_GOLD:BAUCUA_MIN_FLOOR_GEM}
function bcCalcDynamicMinBet(){
 const floor=bcFloorMin();
 const total=bcBal()+bcTotalBet();
 if(total<floor)return floor;
 const raw=Math.floor(total/10);
 let step=10;
 if(raw>=1000000)step=100000;
 else if(raw>=100000)step=10000;
 else if(raw>=10000)step=1000;
 else if(raw>=1000)step=100;
 else if(raw>=100)step=50;
 else step=10;
 const rounded=Math.floor(raw/step)*step;
 return Math.max(floor,Math.min(total,rounded||raw));
}
function bcRefreshMinBet(){
 BC.minBetCached=bcCalcDynamicMinBet();
 return BC.minBetCached;
}
function bcMinBet(){
 return Math.max(bcFloorMin(),BC.minBetCached||bcCalcDynamicMinBet());
}
function bcBal(){return BC.currency==="gold"?Math.floor(save.coins||0):Math.floor(save.gems||0)}
function bcSetBal(v){
 const clean=Math.max(0,Math.floor(Number(v)||0));
 if(BC.currency==="gold")save.coins=clean;
 else save.gems=clean;
}
function bcTotalBet(){return BC.bets.reduce((a,b)=>a+b,0)}
function bcLastBetSum(){return BC.lastBets.reduce((a,b)=>a+b,0)}
function bcSyncGameCurrencies(){
 persist();
 if(typeof currencyPills==="function")currencyPills();
 if(typeof menuStats==="function")menuStats();
 if(typeof drawSkillTree==="function")drawSkillTree();
}

function bcPlayTone(freq,dur,type,vol,slide){
 if(!save||!save.settings||!save.settings.sfx)return;
 try{
  if(typeof audioInit==="function")audioInit();
  const ctx=typeof AC!=="undefined"?AC:null;
  if(!ctx)return;
  const o=ctx.createOscillator(),g=ctx.createGain();
  o.type=type||"triangle";
  o.frequency.setValueAtTime(freq,ctx.currentTime);
  if(slide)o.frequency.exponentialRampToValueAtTime(Math.max(40,freq+slide),ctx.currentTime+dur);
  const v=(vol||0.06)*(typeof sfxVolGain==="function"?sfxVolGain():0.5);
  g.gain.setValueAtTime(Math.max(0.001,v),ctx.currentTime);
  g.gain.exponentialRampToValueAtTime(0.0008,ctx.currentTime+dur);
  o.connect(g);g.connect(ctx.destination);
  o.start();o.stop(ctx.currentTime+dur);
 }catch(e){}
}
function bcSfxClack(){bcPlayTone(560+Math.random()*360,0.045,"square",0.04,-220)}
function bcSfxLand(){bcPlayTone(290+Math.random()*90,0.09,"triangle",0.085,-110)}

function bcHideCatTaunt(){
 if(BC.catBubbleTimer){clearTimeout(BC.catBubbleTimer);BC.catBubbleTimer=null}
 const b=$("bcCatBubble");
 const cell=document.querySelector("#bcBoard .bc-cell.cat-cell");
 if(b)b.classList.remove("show");
 if(cell)cell.classList.remove("sassy");
}
function bcTriggerCatTaunt(forceLine){
 const b=$("bcCatBubble");
 const cell=document.querySelector("#bcBoard .bc-cell.cat-cell");
 if(!b||!cell)return;
 bcHideCatTaunt();
 let line=forceLine;
 if(!line){
  let idx=Math.floor(Math.random()*BAUCUA_MEO_TAUNTS.length);
  if(idx===BC.lastTauntIdx&&BAUCUA_MEO_TAUNTS.length>1)
   idx=(idx+1)%BAUCUA_MEO_TAUNTS.length;
  BC.lastTauntIdx=idx;
  line=BAUCUA_MEO_TAUNTS[idx];
 }
 b.textContent=line;
 void cell.offsetWidth;
 cell.classList.add("sassy");
 b.classList.add("show");
 bcPlayTone(540,0.06,"triangle",0.06,190);
 setTimeout(()=>bcPlayTone(680,0.07,"triangle",0.05,-120),85);
 BC.catBubbleTimer=setTimeout(bcHideCatTaunt,4000);
}

function bcShowPoorKick(){
 const sub=$("bcPoorSub");
 if(sub)sub.textContent="Bạn cần tối thiểu "+fmtN(bcMinBet())+" "+bcUnit()+" để tiếp tục chơi ở sới này.";
 show("bcPoorModal",true);
}

function bcBuildDice(){
 const stage=$("bcDiceStage");if(!stage)return;
 stage.innerHTML="";
 const initFaces=[0,4,1];
 BC.dice.forEach((d,idx)=>{
  const slot=document.createElement("div");slot.className="bc-die-slot";
  const shadow=document.createElement("div");shadow.className="bc-die-shadow";
  const mover=document.createElement("div");mover.className="bc-die-mover";
  const cube=document.createElement("div");cube.className="bc-die-cube";
  BAUCUA_FACES.forEach((f,fi)=>{
   const face=document.createElement("div");face.className="bc-die-face f"+fi;
   const img=document.createElement("img");
   img.src=typeof assetURL==="function"?assetURL(f.img):f.img;
   img.alt=f.name;
   face.appendChild(img);
   cube.appendChild(face);
  });
  mover.appendChild(cube);
  slot.appendChild(shadow);slot.appendChild(mover);
  stage.appendChild(slot);
  d.slotEl=slot;d.cubeEl=cube;d.moverEl=mover;d.shadowEl=shadow;
  d.faceIdx=initFaces[idx];
  const f=BAUCUA_FACES[d.faceIdx];
  d.rx=f.rx-10;d.ry=f.ry+(idx-1)*14;d.rz=0;
  cube.style.transform=`rotateX(${d.rx}deg) rotateY(${d.ry}deg) rotateZ(0deg)`;
 });
}

function bcBuildBoard(){
 const board=$("bcBoard");if(!board)return;
 board.innerHTML="";
 BAUCUA_FACES.forEach((f,idx)=>{
  const cell=document.createElement("div");
  cell.className="bc-cell"+(f.id==="meo-nguyez"?" cat-cell":"");
  cell.dataset.idx=idx;
  const imgSrc=typeof assetURL==="function"?assetURL(f.img):f.img;
  cell.innerHTML=
   '<img src="'+imgSrc+'" alt="'+f.name+'">'+
   '<div class="bc-cell-name">'+f.name+'</div>'+
   '<div class="bc-cell-bet" id="bcBet'+idx+'">0</div>'+
   '<div class="bc-cell-mult" id="bcMult'+idx+'"></div>'+
   (f.id==="meo-nguyez"?'<div class="bc-cat-bubble" id="bcCatBubble"></div>':"");
  cell.addEventListener("click",()=>bcAddBet(idx,1));
  cell.addEventListener("contextmenu",e=>{e.preventDefault();bcAddBet(idx,-1)});
  board.appendChild(cell);
 });
}

function bcClearHits(){
 document.querySelectorAll("#bcBoard .bc-cell").forEach(c=>c.classList.remove("hit"));
 for(let i=0;i<6;i++){const el=$("bcMult"+i);if(el)el.textContent="";}
}

function bcChipStep(){
 const m=bcMinBet();
 return BC.chipMul==="all"?bcBal():m*BC.chipMul;
}

function bcAddBet(idx,dir){
 if(BC.rolling||BC.awaitingOpen)return;
 audioInit();
 const step=bcChipStep();
 if(dir>0){
  const avail=bcBal();
  if(avail<=0){
   if(bcTotalBet()<bcMinBet())bcShowPoorKick();
   return;
  }
  const amt=Math.min(avail,Math.max(1,step));
  bcSetBal(avail-amt);
  BC.bets[idx]+=amt;
  sfx("click");
 }else{
  if(BC.bets[idx]<=0)return;
  const dec=BC.chipMul==="all"?BC.bets[idx]:Math.min(BC.bets[idx],Math.max(1,step));
  BC.bets[idx]-=dec;
  bcSetBal(bcBal()+dec);
  sfx("click");
 }
 bcClearHits();
 bcSyncGameCurrencies();
 bcRender();
}

function bcClearBets(){
 if(BC.rolling||BC.awaitingOpen)return;
 const sum=bcTotalBet();
 if(sum>0){
  bcSetBal(bcBal()+sum);
  BC.bets.fill(0);
  sfx("click");
  bcSyncGameCurrencies();
  bcRender();
 }
}

function bcContinueSameBet(){
 if(BC.rolling||BC.awaitingOpen)return;
 audioInit();
 const prevSum=bcLastBetSum();
 if(prevSum<=0||prevSum<bcMinBet()){
  const b=$("bcResultBanner");
  if(b){b.textContent="Mức cược ván trước ("+fmtN(prevSum)+") thấp hơn cược tối thiểu hiện tại ("+fmtN(bcMinBet())+" "+bcUnit()+")!";b.className="bc-res show neutral"}
  return;
 }
 // Hoàn cược đang đặt tạm trên bàn (nếu có) trước khi nạp lại cược ván trước
 const curSum=bcTotalBet();
 if(curSum>0){bcSetBal(bcBal()+curSum);BC.bets.fill(0)}
 if(bcBal()<prevSum){
  if(bcBal()<bcMinBet()){bcShowPoorKick();bcSyncGameCurrencies();bcRender();return}
  const b=$("bcResultBanner");
  if(b){b.textContent="Không đủ "+fmtN(prevSum)+" "+bcUnit()+" để giữ nguyên mức cược ván trước!";b.className="bc-res show lose"}
  bcSyncGameCurrencies();bcRender();return;
 }
 BC.lastBets.forEach((v,i)=>{BC.bets[i]=v});
 bcSetBal(bcBal()-prevSum);
 bcSyncGameCurrencies();
 bcRender();
 bcStartRoll();
}

/* Gieo 3 viên xí ngầu 3D: xoay 3-5 giây random & KHÔNG dừng cùng lúc */
function bcAnimateDiceRoll(targetFaces,onDone){
 const startTime=performance.now();
 // 3 thời điểm dừng lệch nhau rõ rệt trong khoảng 3.0s - 5.0s, đảo thứ tự ngẫu nhiên
 const t1=3000+Math.random()*450;
 const t2=t1+480+Math.random()*480;
 const t3=Math.min(5000,t2+480+Math.random()*520);
 const order=[0,1,2].sort(()=>Math.random()-0.5);
 const durations=[0,0,0];
 durations[order[0]]=t1;
 durations[order[1]]=t2;
 durations[order[2]]=t3;

 const params=BC.dice.map((d,i)=>{
  const target=BAUCUA_FACES[targetFaces[i]];
  const dur=durations[i];
  // 6 đến 10 vòng xoay mượt theo thời gian dừng từng viên
  const spinsX=(6+Math.floor(Math.random()*4))*360*(Math.random()<.5?1:-1);
  const spinsY=(6+Math.floor(Math.random()*4))*360*(Math.random()<.5?1:-1);
  const curX=d.rx,curY=d.ry;
  const baseTargetX=target.rx+Math.round((curX-target.rx)/360)*360;
  const baseTargetY=target.ry+Math.round((curY-target.ry)/360)*360;
  const endZ=(Math.random()-0.5)*14;
  return{
   dur,landed:false,
   startX:curX,startY:curY,startZ:d.rz||0,
   endX:baseTargetX+spinsX,endY:baseTargetY+spinsY,endZ,
   peakY:86+i*8+Math.random()*18,
   driftX:(Math.random()-0.5)*28
  };
 });

 let lastClack=0;
 const easeOutQuart=t=>1-Math.pow(1-t,4);
 function bounceH(t){
  if(t<0.42)return Math.sin((t/0.42)*Math.PI);
  if(t<0.68)return 0.44*Math.sin(((t-0.42)/0.26)*Math.PI);
  if(t<0.86)return 0.20*Math.sin(((t-0.68)/0.18)*Math.PI);
  if(t<0.96)return 0.07*Math.sin(((t-0.86)/0.10)*Math.PI);
  return 0;
 }

 function frame(now){
  const elapsed=now-startTime;
  let allDone=true;
  const anySpinning=params.some(p=>!p.landed);
  if(anySpinning&&now-lastClack>95+Math.min(140,elapsed*0.03)){
   bcSfxClack();lastClack=now;
  }

  BC.dice.forEach((d,i)=>{
   const p=params[i];
   const t=Math.max(0,Math.min(1,elapsed/p.dur));
   if(t<1){
    allDone=false;
    const e=easeOutQuart(t);
    const rx=p.startX+(p.endX-p.startX)*e;
    const ry=p.startY+(p.endY-p.startY)*e;
    const rz=p.startZ+(p.endZ-p.startZ)*e;
    const h=bounceH(t)*p.peakY;
    const dx=Math.sin(t*Math.PI)*p.driftX;
    d.rx=rx;d.ry=ry;d.rz=rz;d.faceIdx=targetFaces[i];
    d.moverEl.style.transform=`translate3d(${dx.toFixed(1)}px,${(-h).toFixed(1)}px,${(h*0.45).toFixed(1)}px)`;
    d.cubeEl.style.transform=`rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg) rotateZ(${rz.toFixed(2)}deg)`;
    const shScale=Math.max(0.45,1-h/160);
    d.shadowEl.style.transform=`translateX(${dx.toFixed(1)}px) scale(${shScale.toFixed(2)})`;
    d.shadowEl.style.opacity=(0.35+shScale*0.65).toFixed(2);
   }else if(!p.landed){
    p.landed=true;
    const f=BAUCUA_FACES[targetFaces[i]];
    d.rx=f.rx;d.ry=f.ry;d.rz=p.endZ;d.faceIdx=targetFaces[i];
    d.moverEl.style.transform="translate3d(0,0,0)";
    d.cubeEl.style.transform=`rotateX(${f.rx}deg) rotateY(${f.ry}deg) rotateZ(${d.rz.toFixed(2)}deg)`;
    d.shadowEl.style.transform="scale(1)";
    d.shadowEl.style.opacity="1";
    bcSfxLand();
    if(d.slotEl){
     d.slotEl.classList.remove("landed");
     void d.slotEl.offsetWidth;
     d.slotEl.classList.add("landed");
    }
   }
  });

  if(!allDone)requestAnimationFrame(frame);
  else if(onDone)onDone();
 }
 requestAnimationFrame(frame);
}

function bcCalcRollNet(bets,results){
 const counts=[0,0,0,0,0,0];
 results.forEach(fi=>counts[fi]++);
 let betSum=0,payout=0;
 for(let i=0;i<6;i++){
  const amt=bets[i]||0;
  betSum+=amt;
  if(amt>0&&counts[i]>0)payout+=amt*(1+counts[i]);
 }
 return payout-betSum;
}

function bcRollWeightedTriple(bets,betSum,bias){
 const weights=bets.map(b=>{
  if(b<=0||betSum<=0)return 1.0;
  const share=b/betSum;
  return Math.max(0.24,1.0-bias*(0.52+0.48*share));
 });
 const totalW=weights.reduce((a,b)=>a+b,0);
 const res=[];
 for(let d=0;d<3;d++){
  let r=Math.random()*totalW;
  let pick=5;
  for(let i=0;i<6;i++){
   r-=weights[i];
   if(r<=0){pick=i;break}
  }
  res.push(pick);
 }
 return res;
}

/* Sới Xí Ngầu (v0.3.3r2): trừng phạt con bạc, tỉ lệ thua thực tế luôn >= 60% mọi kiểu đặt (nặng hơn khi All-in >= 40% vốn) */
function bcRollDiceForBets(bets,availBal){
 const betSum=bets.reduce((a,b)=>a+(b||0),0);
 const totalBal=Math.max(0,availBal)+betSum;
 const heavy=totalBal>0&&(betSum/totalBal)>=0.40;
 const bias=heavy?0.34:0.25;
 const pWinReroll=heavy?0.26:0.16;
 const pDrawReroll=heavy?0.90:0.88;
 let res=bcRollWeightedTriple(bets,betSum,bias);
 let net=bcCalcRollNet(bets,res);
 for(let k=0;k<6&&net===0;k++){
  if(Math.random()<pDrawReroll){
   res=bcRollWeightedTriple(bets,betSum,bias);
   net=bcCalcRollNet(bets,res);
  }else break;
 }
 if(net>0&&Math.random()<pWinReroll){
  res=bcRollWeightedTriple(bets,betSum,bias);
  net=bcCalcRollNet(bets,res);
  for(let k=0;k<3&&net===0;k++){
   if(Math.random()<pDrawReroll){
    res=bcRollWeightedTriple(bets,betSum,bias);
    net=bcCalcRollNet(bets,res);
   }else break;
  }
 }
 return res;
}

function bcStartRoll(){
 if(BC.rolling||BC.awaitingOpen)return;
 audioInit();
 const betSum=bcTotalBet();
 if(betSum<=0){
  if(bcBal()<bcMinBet()){bcShowPoorKick();return}
  const b=$("bcResultBanner");
  if(b){b.textContent="Hãy đặt ít nhất "+fmtN(bcMinBet())+" "+bcUnit()+" vào ô bạn chọn!";b.className="bc-res show neutral"}
  return;
 }
 if(betSum<bcMinBet()){
  const b=$("bcResultBanner");
  if(b){b.textContent="Sới này yêu cầu tổng cược tối thiểu "+fmtN(bcMinBet())+" "+bcUnit()+"!";b.className="bc-res show neutral"}
  return;
 }

 BC.lastBets=BC.bets.slice();
 BC.sessionLocked=true;
 BC.rolling=true;
 bcClearHits();
 bcHideCatTaunt();
 const b=$("bcResultBanner");
 if(b)b.className="bc-res";
 BC.dice.forEach(d=>{if(d.slotEl)d.slotEl.classList.remove("landed")});
 bcRender();

 const results=bcRollDiceForBets(BC.bets,bcBal());

 if(BC.bowlMode){
  const lid=$("bcBowlLid"),plate=$("bcPlate"),hint=$("bcBowlHint");
  if(lid)lid.classList.add("closed","shaking");
  if(plate)plate.classList.add("shake");
  if(hint)hint.textContent="Đang lắc bát...";
  let c=0;
  const iv=setInterval(()=>{bcSfxClack();if(++c>=12)clearInterval(iv)},105);
  results.forEach((fi,i)=>{
   const f=BAUCUA_FACES[fi],d=BC.dice[i];
   d.rx=f.rx;d.ry=f.ry;d.rz=(Math.random()-0.5)*16;d.faceIdx=fi;
   d.cubeEl.style.transform=`rotateX(${f.rx}deg) rotateY(${f.ry}deg) rotateZ(${d.rz.toFixed(1)}deg)`;
  });
  setTimeout(()=>{
   if(lid)lid.classList.remove("shaking");
   if(plate)plate.classList.remove("shake");
   if(hint)hint.textContent="Bấm vào bát để mở!";
   BC.rolling=false;BC.awaitingOpen=true;BC.pendingResults=results;
   bcRender();
  },1350);
 }else{
  const plate=$("bcPlate");
  if(plate){plate.classList.add("shake");setTimeout(()=>plate.classList.remove("shake"),480)}
  bcAnimateDiceRoll(results,()=>{
   BC.rolling=false;
   bcResolveRound(results);
  });
 }
}

function bcOpenBowl(){
 if(!BC.awaitingOpen||!BC.pendingResults)return;
 const results=BC.pendingResults;
 BC.awaitingOpen=false;BC.pendingResults=null;
 const lid=$("bcBowlLid");if(lid)lid.classList.remove("closed");
 sfx("click");
 bcResolveRound(results);
}

function bcResolveRound(results){
 const counts=[0,0,0,0,0,0];
 results.forEach(fi=>counts[fi]++);
 counts.forEach((cnt,idx)=>{
  if(cnt>0){
   const cell=document.querySelector('#bcBoard .bc-cell[data-idx="'+idx+'"]');
   if(cell)cell.classList.add("hit");
   const mEl=$("bcMult"+idx);
   if(mEl)mEl.textContent="x"+cnt;
  }
 });

 const betSum=bcTotalBet();
 const betOnCat=BC.bets[4]>0;
 let payout=0;
 BC.bets.forEach((amt,idx)=>{
  if(amt>0&&counts[idx]>0)payout+=amt*(1+counts[idx]);
 });
 const net=payout-betSum;
 if(payout>0)bcSetBal(bcBal()+payout);
 BC.bets.fill(0);

 BC.rounds++;
 BC.roundsSinceTaunt++;
 BC.wagered+=betSum;
 BC.net+=net;
 if(net>0)BC.wins++;
 else if(net<0)BC.losses++;

 BC.histSeq=(BC.histSeq||0)+1;
 BC.history.unshift({round:BC.histSeq,results:results.slice(),net,unit:bcUnit()});
 if(BC.history.length>25)BC.history.pop();

 bcSyncGameCurrencies();
 bcRefreshMinBet();

 const b=$("bcResultBanner");
 if(b){
  if(net>0){
   b.textContent="THẮNG +"+fmtN(net)+" "+bcUnit()+"!";
   b.className="bc-res show win";
   sfx("coin");
  }else if(net<0){
   b.textContent="THUA "+fmtN(net)+" "+bcUnit();
   b.className="bc-res show lose";
   bcPlayTone(220,0.22,"sawtooth",0.05,-80);
  }else{
   b.textContent="HÒA VỐN (0 "+bcUnit()+")";
   b.className="bc-res show neutral";
  }
 }

 const shouldTaunt=(net<0&&BC.roundsSinceTaunt>=1&&Math.random()<0.80)
  ||(counts[4]>0&&!betOnCat&&Math.random()<0.85)
  ||BC.roundsSinceTaunt>=3;
 if(shouldTaunt){
  BC.roundsSinceTaunt=0;
  const custom=(counts[4]>0&&!betOnCat)?"Đặt vào tôi đây này, đã bảo đặt tôi cơ mà":null;
  setTimeout(()=>bcTriggerCatTaunt(custom),240);
 }

 if(bcBal()<bcMinBet()){
  setTimeout(bcShowPoorKick,480);
 }
 bcRender();
}

function bcCanClose(){
 if(BC.rolling||BC.awaitingOpen)return false;
 if(!BC.sessionLocked)return true;
 if(BC.rounds>=BC.minRounds)return true;
 if(bcBal()+bcTotalBet()<bcMinBet())return true;
 return false;
}

function bcCloseModal(){
 if(!bcCanClose()){
  const b=$("bcResultBanner");
  if(b){b.textContent="Cần chơi đủ tối thiểu "+BC.minRounds+" ván ("+BC.rounds+"/"+BC.minRounds+") mới được rời sới!";b.className="bc-res show neutral"}
  sfx("click");return;
 }
 bcClearBets();
 bcHideCatTaunt();
 BC.sessionLocked=false;
 BC.rounds=0;
 show("baucuaModal",false);
 if(!baucuaUnlocked()&&$("btnSkillBaucua"))$("btnSkillBaucua").classList.add("hidden");
 if(typeof drawTree==="function")drawTree();
 sfx("click");
}

function bcRenderChips(){
 const bar=$("bcChips");if(!bar)return;
 const m=bcMinBet();
 const defs=[
  {mul:1,label:"+"+fmtBig(m)},
  {mul:2,label:"+"+fmtBig(m*2)},
  {mul:5,label:"+"+fmtBig(m*5)},
  {mul:10,label:"+"+fmtBig(m*10)},
  {mul:"all",label:"Tất tay"}
 ];
 bar.innerHTML="";
 defs.forEach(d=>{
  const btn=document.createElement("button");
  btn.type="button";
  btn.className="bc-chip"+(BC.chipMul===d.mul?" on":"");
  btn.textContent=d.label;
  btn.onclick=()=>{BC.chipMul=d.mul;sfx("click");bcRenderChips()};
  bar.appendChild(btn);
 });
}

function bcRender(){
 const unit=bcUnit();
 if(bcTotalBet()===0&&!BC.rolling&&!BC.awaitingOpen)bcRefreshMinBet();
 if($("bcBalGold"))$("bcBalGold").textContent=fmtBig(save.coins||0);
 if($("bcBalGem"))$("bcBalGem").textContent=fmtBig(save.gems||0);
 if($("bcCurBet"))$("bcCurBet").textContent=fmtN(bcTotalBet())+" / "+fmtBig(bcMinBet())+" "+unit;

 const locked=BC.sessionLocked&&BC.rounds<BC.minRounds&&bcBal()+bcTotalBet()>=bcMinBet();
 if($("bcCurrGold")){
  $("bcCurrGold").classList.toggle("on",BC.currency==="gold");
  $("bcCurrGold").disabled=locked||BC.rolling||BC.awaitingOpen;
 }
 if($("bcCurrGem")){
  $("bcCurrGem").classList.toggle("on",BC.currency==="gem");
  $("bcCurrGem").disabled=locked||BC.rolling||BC.awaitingOpen;
 }

 BC.mode="open";
 const leaveBtn=$("btnBcClose");
 const leaveLbl=$("bcCloseLbl");
 if(leaveBtn){
  const ok=bcCanClose();
  leaveBtn.disabled=!ok;
  const txt=BC.rounds>=BC.minRounds
   ?"Bạn sợ à? · Thoát"
   :("Bạn sợ à? · Chơi tối thiểu "+BC.minRounds+" ván ("+BC.rounds+"/"+BC.minRounds+")");
  if(leaveLbl)leaveLbl.textContent=txt;
  else leaveBtn.textContent="🚪 "+txt;
 }

 BAUCUA_FACES.forEach((f,idx)=>{
  const cell=document.querySelector('#bcBoard .bc-cell[data-idx="'+idx+'"]');
  const betEl=$("bcBet"+idx);
  if(!cell||!betEl)return;
  cell.classList.toggle("has-bet",BC.bets[idx]>0);
  betEl.textContent=fmtBig(BC.bets[idx]);
 });

 if($("bcStRounds"))$("bcStRounds").textContent=BC.rounds+" / "+BC.minRounds;
 if($("bcStWins"))$("bcStWins").textContent=String(BC.wins);
 if($("bcStLosses"))$("bcStLosses").textContent=String(BC.losses);
 if($("bcStWagered"))$("bcStWagered").textContent=fmtBig(BC.wagered);
 const netEl=$("bcStNet");
 if(netEl){
  netEl.textContent=(BC.net>0?"+":"")+fmtBig(BC.net);
  netEl.className="bc-sv"+(BC.net>0?" win":BC.net<0?" lose":"");
 }
 const hl=$("bcHistList");
 if(hl){
  if(!BC.history.length){
   hl.innerHTML='<div class="bc-hist-empty">Chưa có ván nào. Chọn ô rồi bấm Lắc Xí Ngầu!</div>';
  }else{
   hl.innerHTML=BC.history.map(h=>{
    const imgs=h.results.map(i=>{
     const src=typeof assetURL==="function"?assetURL(BAUCUA_FACES[i].img):BAUCUA_FACES[i].img;
     return '<img src="'+src+'" alt="'+BAUCUA_FACES[i].name+'">';
    }).join("");
    const cls=h.net>0?"win":h.net<0?"lose":"";
    return '<div class="bc-hist-row"><b>#'+h.round+'</b><span class="bc-hdice">'+imgs+
     '</span><span class="bc-hnet '+cls+'">'+(h.net>0?"+":"")+fmtBig(h.net)+' '+(h.unit||"")+'</span></div>';
   }).join("");
  }
 }

 const rollBtn=$("btnBcRoll");
 const contBtn=$("btnBcContinue");
 const prevSum=bcLastBetSum();
 if(rollBtn)rollBtn.disabled=BC.rolling||BC.awaitingOpen;
 if(contBtn){
  const canCont=!BC.rolling&&!BC.awaitingOpen&&prevSum>=bcMinBet()&&bcTotalBet()===0;
  contBtn.classList.toggle("hidden",!canCont);
  if(canCont)contBtn.textContent="Lắc tiếp ("+fmtBig(prevSum)+" "+unit+")";
 }
 bcRenderChips();
}

function initBaucua(){
 if(BC.inited)return;
 BC.inited=true;
 bcBuildDice();
 bcBuildBoard();

 if($("btnBcClose"))$("btnBcClose").onclick=bcCloseModal;
 if($("baucuaModal"))$("baucuaModal").addEventListener("click",e=>{
  if(e.target===$("baucuaModal"))bcCloseModal();
 });
 if($("btnBcGuide"))$("btnBcGuide").onclick=()=>{
  sfx("click");
  if(typeof startBaucuaTutorial==="function")startBaucuaTutorial();
  else show("bcGuideModal",true);
 };
 if($("btnBcGuideClose"))$("btnBcGuideClose").onclick=()=>{sfx("click");show("bcGuideModal",false)};
 if($("btnBcPoorClose"))$("btnBcPoorClose").onclick=()=>{sfx("click");show("bcPoorModal",false)};

 if($("bcCurrGold"))$("bcCurrGold").onclick=()=>{
  if(BC.rolling||BC.awaitingOpen)return;
  bcClearBets();BC.lastBets.fill(0);BC.currency="gold";bcRefreshMinBet();sfx("click");bcRender();
 };
 if($("bcCurrGem"))$("bcCurrGem").onclick=()=>{
  if(BC.rolling||BC.awaitingOpen)return;
  bcClearBets();BC.lastBets.fill(0);BC.currency="gem";bcRefreshMinBet();sfx("click");bcRender();
 };
 if($("bcModeOpen"))$("bcModeOpen").onclick=()=>{
  if(BC.rolling||BC.awaitingOpen)return;
  BC.bowlMode=false;
  $("bcModeOpen").classList.add("on");$("bcModeBowl").classList.remove("on");sfx("click");
 };
 if($("bcModeBowl"))$("bcModeBowl").onclick=()=>{
  if(BC.rolling||BC.awaitingOpen)return;
  BC.bowlMode=true;
  $("bcModeBowl").classList.add("on");$("bcModeOpen").classList.remove("on");sfx("click");
 };
 if($("btnBcClear"))$("btnBcClear").onclick=bcClearBets;
 if($("btnBcRoll"))$("btnBcRoll").onclick=bcStartRoll;
 if($("btnBcContinue"))$("btnBcContinue").onclick=bcContinueSameBet;
 if($("bcBowlLid"))$("bcBowlLid").onclick=bcOpenBowl;
 if($("btnSkillBaucua"))$("btnSkillBaucua").onclick=()=>{
  audioInit();sfx("click");openBaucuaModal();
 };
}

function openBaucuaModal(){
 if(!baucuaUnlocked()){
  if(typeof toast==="function")toast("Cần tối thiểu 10.000 Vàng để vào gặp Mèo NguyeZ!");
  if($("btnSkillBaucua"))$("btnSkillBaucua").classList.add("hidden");
  return;
 }
 initBaucua();
 bcClearHits();
 bcHideCatTaunt();
 bcRefreshMinBet();
 const b=$("bcResultBanner");if(b)b.className="bc-res";
 show("baucuaModal",true);
 bcRender();
 if(typeof save!=="undefined"&&save&&!save.seenBaucuaGuide&&typeof startBaucuaTutorial==="function"){
  setTimeout(()=>{
   const m=$("baucuaModal");
   if(m&&!m.classList.contains("hidden"))startBaucuaTutorial();
  },220);
 }
 if(bcBal()<bcMinBet()&&bcTotalBet()<bcMinBet()){
  setTimeout(bcShowPoorKick,280);
 }
}

/* Chỉ xuất hiện và cho vào khi vàng HIỆN CÓ >= 10.000 (trong ?debug=1 luôn mở sẵn) */
function baucuaUnlocked(){
 if(typeof DEBUG_MODE!=="undefined"&&DEBUG_MODE)return true;
 return Math.floor(Number(save&&save.coins)||0)>=10000;
}
function positionSkillBaucuaBtn(ox,oy,z,r){
 const btn=$("btnSkillBaucua");if(!btn)return;
 if(!baucuaUnlocked()){btn.classList.add("hidden");return}
 const sx=ox;
 const sy=oy-470*z;
 const sc=Math.max(0.45,Math.min(1.35,z));
 const off=(sx<-160||sx>r.width+160||sy<-160||sy>r.height+160);
 btn.classList.toggle("hidden",off);
 if(!off){
  btn.style.left=sx.toFixed(1)+"px";
  btn.style.top=sy.toFixed(1)+"px";
  btn.style.transform=`translate(-50%,-50%) scale(${sc.toFixed(3)})`;
 }
}
