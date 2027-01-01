/* ============================================================
   effects/boss-vfx-cinematic.js: Hệ Thống Hiệu Ứng Boss Cinematic 6 Tầng (Canvas 2D)
   Port & tối ưu 60 FPS từ kho VFX 5 tầng:
   1. Domain Shift (Thay đổi thiên địa 3-5s)
   2. Screen Slash / Screen Tear (Xé màn hình mực tàu / nguyên tố)
   3. Screen Shatter (Vụn vỡ mảnh kính đa giác)
   4. Sky Pillar (Cột sáng trời giáng)
   5. Rune Circle (Vòng Bát Quái / Phù Chú / Long Ấn xoay)
   6. Space Warp (Xoắn vặn không gian nhiều lớp)
   Tự động phóng to theo boss.phaseScale để Boss càng to chiêu càng bá đạo.
   ============================================================ */
"use strict";

(function(global){
 const STATE={
  domain:null,
  slashes:[],
  shatters:[],
  pillars:[],
  runes:[],
  warps:[],
  motes:[]
 };

 function clamp01(v){return v<0?0:v>1?1:v}
 function rnd(a,b){return a+Math.random()*(b-a)}

 const BOSS_PALETTES={
  boss:    {tier:1,main:"#f59e0b",glow:"#fde68a",dark:"#291a0a",ink:"#1c1208",style:"earth",   name:"Hộ Vệ Cổng Cổ"},
  boss_1_2:{tier:2,main:"#ef4444",glow:"#fca5a5",dark:"#3b0a0a",ink:"#1f0505",style:"crimson", name:"Chiến Tướng Giáp Đỏ"},
  boss_1_3:{tier:3,main:"#f97316",glow:"#fde047",dark:"#3d0c02",ink:"#1c0502",style:"inferno", name:"Quỷ Vương Thuốc Nổ"},
  boss_2_1:{tier:1,main:"#a855f7",glow:"#86efac",dark:"#1e0b2e",ink:"#0e0517",style:"venom",   name:"Bọ Cạp Chúa Cát Độc"},
  boss_2_2:{tier:2,main:"#eab308",glow:"#fef08a",dark:"#332104",ink:"#1a1002",style:"pharaoh", name:"Pharaoh Bão Cát"},
  boss_2_3:{tier:3,main:"#d97706",glow:"#fdba74",dark:"#2e1605",ink:"#170a02",style:"sandwarp",name:"Leviathan Cát"},
  boss_3_1:{tier:2,main:"#38bdf8",glow:"#e0f9ff",dark:"#071526",ink:"#060b14",style:"ink_ice", name:"Băng Kiếm Tiên"},
  boss_3_2:{tier:2,main:"#60a5fa",glow:"#ddd6fe",dark:"#0d112b",ink:"#070a1c",style:"ink_rune",name:"Phù Thủy Băng Giá"},
  boss_3_3:{tier:3,main:"#22d3ee",glow:"#f0fdff",dark:"#041322",ink:"#030812",style:"ink_dragon",name:"Băng Long Cổ Đại"}
 };

 function clearBossCinematicVfx(){
  STATE.domain=null;
  STATE.slashes.length=0;
  STATE.shatters.length=0;
  STATE.pillars.length=0;
  STATE.runes.length=0;
  STATE.warps.length=0;
  STATE.motes.length=0;
 }

 /* 1. THAY ĐỔI THIÊN ĐỊA (3 - 5 giây: vào mượt 0.45s -> giữ 2.8-3.8s -> tan 0.65s) */
 function playDomainShift(opts){
  opts=opts||{};
  const dur=Math.max(3.0,Math.min(5.2,Number(opts.dur)||4.0));
  const style=opts.style||"ink_ice";
  const main=opts.main||"#38bdf8";
  const glow=opts.glow||"#e0f9ff";
  const dark=opts.dark||"#071526";
  const ink=opts.ink||"#060b14";
  const intensity=Math.max(0.45,Math.min(1.4,Number(opts.intensity)||1));
  const scale=Math.max(0.8,Number(opts.scale)||1);
  STATE.domain={
   t:0,dur,style,main,glow,dark,ink,intensity,scale,
   label:opts.label||"",
   seed:Math.random()*100
  };
  /* Sinh hạt thiên địa bay xéo (tuyết mực / tàn lửa / cát xoáy) */
  const n=Math.min(72,Math.round(42*intensity));
  for(let i=0;i<n;i++){
   STATE.motes.push({
    x:Math.random(),y:Math.random(),
    vx:style==="sandwarp"?rnd(-0.38,-0.16):style==="inferno"?rnd(-0.08,0.08):rnd(-0.24,-0.08),
    vy:style==="inferno"?rnd(-0.28,-0.10):rnd(0.14,0.34),
    r:rnd(2.2,6.5)*Math.min(1.5,scale),
    ink:Math.random()<0.42,
    col:Math.random()<0.5?main:glow,
    darkCol:ink,
    rot:rnd(0,Math.PI*2),
    vr:rnd(-3,3),
    life:dur*rnd(0.75,1.05),
    maxLife:dur
   });
  }
 }

 /* 2. VẾT CẮT XẺ MÀN HÌNH (Screen Slash / Screen Tear) */
 function playScreenSlash(x,y,opts){
  opts=opts||{};
  const sc=Math.max(0.7,Number(opts.scale)||1);
  const dur=Number(opts.dur)||0.58;
  const heavy=!!opts.heavy;
  const len=(Number(opts.len)||(heavy?520:280))*sc;
  const ang=opts.ang!=null?opts.ang:rnd(-0.85,0.85);
  const sparks=[];
  const sn=heavy?16:9;
  for(let i=0;i<sn;i++){
   const f=rnd(-0.48,0.48);
   const perp=ang+Math.PI/2+(Math.random()<0.5?0:Math.PI);
   sparks.push({
    f,dist:rnd(14,heavy?78:42)*sc,
    ang:perp+rnd(-0.4,0.4),
    sz:rnd(3,heavy?9:6)*sc,
    isInk:Math.random()<0.45
   });
  }
  STATE.slashes.push({
   x,y,ang,len,sc,dur,t:0,heavy,
   main:opts.main||"#38bdf8",
   glow:opts.glow||"#ffffff",
   ink:opts.ink||"#060b14",
   sparks
  });
 }

 /* 3. VỤN VỠ MẢNH KÍNH ĐA GIÁC (Shatter Glass) */
 function playScreenShatter(cx,cy,opts){
  opts=opts||{};
  const sc=Math.max(0.7,Number(opts.scale)||1);
  const dur=Number(opts.dur)||1.15;
  const count=Math.min(34,Math.round((Number(opts.count)||20)*Math.min(1.45,sc)));
  const rad=(Number(opts.radius)||155)*sc;
  const shards=[];
  for(let i=0;i<count;i++){
   const a=(i/count)*Math.PI*2+rnd(-0.22,0.22);
   const r0=rnd(8,rad*0.42);
   const spd=rnd(120,340)*sc;
   const sz=rnd(10,26)*sc;
   const pts=[];
   const sides=Math.random()<0.5?3:4;
   for(let k=0;k<sides;k++){
    const pa=(k/sides)*Math.PI*2+rnd(-0.35,0.35);
    pts.push({x:Math.cos(pa)*sz*rnd(0.65,1.15),y:Math.sin(pa)*sz*rnd(0.55,1.05)});
   }
   shards.push({
    x:cx+Math.cos(a)*r0,y:cy+Math.sin(a)*r0,
    vx:Math.cos(a)*spd,vy:Math.sin(a)*spd-rnd(20,90),
    rot:rnd(0,Math.PI*2),vr:rnd(-7,7),
    pts,flipSpd:rnd(4,10),phase:rnd(0,6.28)
   });
  }
  const cracks=[];
  const cn=Math.min(12,Math.round(7*sc));
  for(let i=0;i<cn;i++){
   const a=(i/cn)*Math.PI*2+rnd(-0.18,0.18);
   const segs=[{x:cx,y:cy}];
   let px=cx,py=cy,ca=a;
   for(let k=0;k<4;k++){
    ca+=rnd(-0.32,0.32);
    const step=(rad*0.32)*rnd(0.65,1.2);
    px+=Math.cos(ca)*step;py+=Math.sin(ca)*step;
    segs.push({x:px,y:py});
   }
   cracks.push(segs);
  }
  STATE.shatters.push({
   cx,cy,sc,dur,t:0,
   main:opts.main||"#38bdf8",
   glow:opts.glow||"#ffffff",
   ink:opts.ink||"#060b14",
   shards,cracks
  });
 }

 /* 4. CỘT SÁNG TRỜI GIÁNG (Sky Pillar) */
 function playSkyPillar(x,y,opts){
  opts=opts||{};
  const sc=Math.max(0.7,Number(opts.scale)||1);
  const dur=Number(opts.dur)||1.05;
  const width=(Number(opts.width)||68)*sc;
  STATE.pillars.push({
   x,y,width,sc,dur,t:0,
   main:opts.main||"#38bdf8",
   glow:opts.glow||"#ffffff",
   ink:opts.ink||"#060b14"
  });
 }

 /* 5. VÒNG BÁT QUÁI / PHÙ CHÚ / LONG ẤN XOAY (Rune Circle) */
 function playRuneCircle(x,y,opts){
  opts=opts||{};
  const sc=Math.max(0.7,Number(opts.scale)||1);
  const dur=Number(opts.dur)||1.85;
  const r=(Number(opts.radius)||115)*sc;
  STATE.runes.push({
   x,y,r,sc,dur,t:0,
   style:opts.style||"bagua",
   main:opts.main||"#38bdf8",
   glow:opts.glow||"#e0f9ff",
   ink:opts.ink||"#060b14"
  });
 }

 /* 6. XOẮN VẶN KHÔNG GIAN NHIỀU LỚP (Space Warp) */
 function playSpaceWarp(x,y,opts){
  opts=opts||{};
  const sc=Math.max(0.7,Number(opts.scale)||1);
  const dur=Number(opts.dur)||1.25;
  const r=(Number(opts.radius)||145)*sc;
  STATE.warps.push({
   x,y,r,sc,dur,t:0,
   main:opts.main||"#d97706",
   glow:opts.glow||"#fef08a",
   ink:opts.ink||"#170a02"
  });
 }

 /* BỘ ĐIỀU PHỐI 9 BOSS: -1 nhẹ · -2 vừa · -3 nhiều + Đổi Thiên Địa 3-5s
    mode: "skill" | "phase" | "ult" */
 function triggerBossCinematic(bossId,mode,opts){
  opts=opts||{};
  const pal=BOSS_PALETTES[bossId]||BOSS_PALETTES.boss_3_1;
  const x=opts.x!=null?opts.x:(typeof CX==="number"?CX:640);
  const y=opts.y!=null?opts.y:(typeof CY==="number"?CY:360);
  const tx=opts.tx!=null?opts.tx:x;
  const ty=opts.ty!=null?opts.ty:y;
  const phase=Math.max(1,Number(opts.phase)||1);
  const sc=Math.max(0.85,Number(opts.scale)||(1+(phase-1)*0.28));

  /* BOSS -1 (NHẸ): 1 lớp chủ đạo, không đổi thiên địa toàn sân */
  if(bossId==="boss"){
   playRuneCircle(x,y,{radius:88,scale:sc,dur:1.15,style:"stone",main:pal.main,glow:pal.glow,ink:pal.ink});
   if(mode==="phase")playSkyPillar(x,y,{width:44,scale:sc*0.85,dur:0.75,main:pal.main,glow:pal.glow,ink:pal.ink});
   return;
  }
  if(bossId==="boss_2_1"){
   playScreenSlash(tx,ty,{len:240,scale:sc,dur:0.46,heavy:false,main:pal.main,glow:pal.glow,ink:pal.ink});
   if(mode==="phase")playSpaceWarp(x,y,{radius:105,scale:sc*0.9,dur:0.95,main:pal.main,glow:pal.glow,ink:pal.ink});
   return;
  }

  /* BOSS -2 (VỪA): 2 lớp kết hợp rõ nét */
  if(bossId==="boss_1_2"){
   playScreenSlash(tx,ty,{len:300,scale:sc,dur:0.52,heavy:mode!=="skill",main:pal.main,glow:pal.glow,ink:pal.ink});
   if(mode==="phase"||mode==="ult"){
    playScreenSlash(tx,ty,{len:280,ang:-0.65,scale:sc,dur:0.58,heavy:true,main:pal.main,glow:pal.glow,ink:pal.ink});
    playRuneCircle(x,y,{radius:105,scale:sc,dur:1.4,style:"crimson",main:pal.main,glow:pal.glow,ink:pal.ink});
   }
   return;
  }
  if(bossId==="boss_2_2"){
   playRuneCircle(tx,ty,{radius:115,scale:sc,dur:1.7,style:"pharaoh",main:pal.main,glow:pal.glow,ink:pal.ink});
   playSkyPillar(tx,ty,{width:62,scale:sc,dur:1.05,main:pal.main,glow:pal.glow,ink:pal.ink});
   if(mode==="phase"){
    playDomainShift({dur:3.2,style:"sandwarp",main:pal.main,glow:pal.glow,dark:pal.dark,ink:pal.ink,intensity:0.65,scale:sc});
   }
   return;
  }
  if(bossId==="boss_3_1"){
   /* Băng Kiếm Tiên: Xé màn hình thủy mặc + Cột sáng Cự Kiếm + Đổi Thiên Địa khi Ulti lớn/lên Phase */
   const cuts=mode==="skill"?1:(phase>=4?3:2);
   for(let i=0;i<cuts;i++){
    playScreenSlash(tx+rnd(-60,60)*sc,ty+rnd(-40,40)*sc,{
     len:(mode==="skill"?320:520),scale:sc,dur:0.58+i*0.09,
     heavy:mode!=="skill"||phase>=3,
     ang:i===0?-0.42:i===1?0.58:-0.12,
     main:pal.main,glow:pal.glow,ink:pal.ink
    });
   }
   playSkyPillar(tx,ty,{width:56,scale:sc,dur:0.95,main:pal.main,glow:pal.glow,ink:pal.ink});
   if(mode==="phase"||mode==="ult"){
    playRuneCircle(x,y,{radius:125,scale:sc,dur:1.9,style:"bagua",main:pal.main,glow:pal.glow,ink:pal.ink});
    playScreenShatter(tx,ty,{count:16,radius:135,scale:sc,dur:1.05,main:pal.main,glow:pal.glow,ink:pal.ink});
    playDomainShift({dur:3.6,style:"ink_ice",main:pal.main,glow:pal.glow,dark:pal.dark,ink:pal.ink,intensity:0.85,scale:sc,label:"BĂNG KIẾM PHÁ THIÊN"});
   }
   return;
  }
  if(bossId==="boss_3_2"){
   playRuneCircle(tx,ty,{radius:130,scale:sc,dur:2.0,style:"bagua",main:pal.main,glow:pal.glow,ink:pal.ink});
   playSpaceWarp(tx,ty,{radius:135,scale:sc,dur:1.15,main:pal.main,glow:pal.glow,ink:pal.ink});
   if(mode==="phase"||mode==="ult"){
    playScreenShatter(tx,ty,{count:18,radius:140,scale:sc,dur:1.1,main:pal.main,glow:pal.glow,ink:pal.ink});
    playDomainShift({dur:3.5,style:"ink_rune",main:pal.main,glow:pal.glow,dark:pal.dark,ink:pal.ink,intensity:0.8,scale:sc,label:"HÀN BĂNG TRẬN PHÁP"});
   }
   return;
  }

  /* BOSS -3 (CUỐI MAP — ĐƯA NHIỀU + ĐỔI THIÊN ĐỊA 3.5-5 GIÂY!) */
  if(bossId==="boss_1_3"){
   playDomainShift({dur:4.0,style:"inferno",main:pal.main,glow:pal.glow,dark:pal.dark,ink:pal.ink,intensity:1.05,scale:sc,label:"HOÀNG KIM ĐỊA NGỤC"});
   playSkyPillar(tx,ty,{width:86,scale:sc,dur:1.2,main:pal.main,glow:pal.glow,ink:pal.ink});
   playScreenShatter(tx,ty,{count:24,radius:175,scale:sc,dur:1.25,main:pal.main,glow:pal.glow,ink:pal.ink});
   playRuneCircle(tx,ty,{radius:140,scale:sc,dur:2.1,style:"crimson",main:pal.main,glow:pal.glow,ink:pal.ink});
   return;
  }
  if(bossId==="boss_2_3"){
   playDomainShift({dur:4.4,style:"sandwarp",main:pal.main,glow:pal.glow,dark:pal.dark,ink:pal.ink,intensity:1.15,scale:sc,label:"BÃO CÁT NUỐT TRỜI"});
   playSpaceWarp(tx,ty,{radius:175,scale:sc,dur:1.45,main:pal.main,glow:pal.glow,ink:pal.ink});
   playScreenSlash(tx,ty,{len:580,ang:Math.PI/2+rnd(-0.18,0.18),scale:sc,dur:0.68,heavy:true,main:pal.main,glow:pal.glow,ink:pal.ink});
   playRuneCircle(x,y,{radius:150,scale:sc,dur:2.2,style:"pharaoh",main:pal.main,glow:pal.glow,ink:pal.ink});
   return;
  }
  /* 3-3 BĂNG LONG CỔ ĐẠI (TRÙM CUỐI — TỐI ĐA TOÀN BỘ 6 LỚP, 4.8 GIÂY ĐỔI THIÊN ĐỊA!) */
  playDomainShift({dur:4.8,style:"ink_dragon",main:pal.main,glow:pal.glow,dark:pal.dark,ink:pal.ink,intensity:1.3,scale:sc,label:"BĂNG LONG PHÁ THIÊN ĐỊA"});
  playRuneCircle(x,y,{radius:175,scale:sc,dur:2.5,style:"dragon",main:pal.main,glow:pal.glow,ink:pal.ink});
  playSkyPillar(tx,ty,{width:96,scale:sc,dur:1.3,main:pal.main,glow:pal.glow,ink:pal.ink});
  playSpaceWarp(tx,ty,{radius:165,scale:sc,dur:1.3,main:pal.main,glow:pal.glow,ink:pal.ink});
  playScreenSlash(tx,ty,{len:680,ang:-0.48,scale:sc,dur:0.72,heavy:true,main:pal.main,glow:pal.glow,ink:pal.ink});
  playScreenSlash(tx,ty,{len:640,ang:0.52,scale:sc,dur:0.78,heavy:true,main:pal.main,glow:pal.glow,ink:pal.ink});
  playScreenShatter(tx,ty,{count:28,radius:210,scale:sc,dur:1.35,main:pal.main,glow:pal.glow,ink:pal.ink});
 }

 function updateBossCinematicVfx(dt){
  if(!dt||dt<=0)return;
  if(STATE.domain){
   STATE.domain.t+=dt;
   if(STATE.domain.t>=STATE.domain.dur)STATE.domain=null;
  }
  for(let i=STATE.motes.length-1;i>=0;i--){
   const p=STATE.motes[i];
   p.life-=dt;
   if(p.life<=0){STATE.motes.splice(i,1);continue;}
   p.x=(p.x+p.vx*dt+1)%1;
   p.y=(p.y+p.vy*dt+1)%1;
   p.rot+=p.vr*dt;
  }
  const tickArr=arr=>{
   for(let i=arr.length-1;i>=0;i--){
    arr[i].t+=dt;
    if(arr[i].t>=arr[i].dur)arr.splice(i,1);
   }
  };
  tickArr(STATE.slashes);
  tickArr(STATE.shatters);
  tickArr(STATE.pillars);
  tickArr(STATE.runes);
  tickArr(STATE.warps);
 }

 /* VẼ TẦNG DƯỚI (Domain Shift + Vòng Phù Chú / Bát Quái dưới đất) */
 function drawBossCinematicBack(c,w,h,tsec){
  if(!c)return;
  if(STATE.domain){
   const d=STATE.domain;
   const fadeIn=clamp01(d.t/0.45);
   const fadeOut=clamp01((d.dur-d.t)/0.65);
   const alpha=fadeIn*fadeOut;
   c.save();
   /* Phủ bầu trời đổi tông thiên địa (giữ trung tâm đủ sáng để thấy rõ trụ/tướng) */
   const rad=Math.hypot(w,h)*0.55;
   const grd=c.createRadialGradient(w*0.5,h*0.5,rad*0.14,w*0.5,h*0.5,rad);
   grd.addColorStop(0,"rgba(0,0,0,0)");
   grd.addColorStop(0.55,d.dark);
   grd.addColorStop(1,d.ink);
   c.globalAlpha=0.52*alpha*d.intensity;
   c.fillStyle=grd;
   c.fillRect(0,0,w,h);

   /* Đại Bát Quái / Ấn Chú khổng lồ xoay mờ giữa chiến trường */
   const bigR=Math.min(w,h)*0.34*Math.min(1.25,0.85+d.scale*0.18);
   c.translate(w*0.5,h*0.5);
   c.rotate(tsec*0.28);
   c.globalAlpha=0.22*alpha*d.intensity;
   c.strokeStyle=d.main;c.lineWidth=3;
   c.beginPath();c.arc(0,0,bigR,0,Math.PI*2);c.stroke();
   c.beginPath();c.arc(0,0,bigR*0.78,0,Math.PI*2);c.stroke();
   for(let i=0;i<8;i++){
    const a=(i/8)*Math.PI*2;
    c.save();c.rotate(a);
    c.fillStyle=d.glow;
    c.fillRect(bigR*0.81,-14,4,28);
    c.fillRect(bigR*0.87,-10,3,20);
    c.restore();
   }
   c.restore();
  }

  /* Vòng Phù Chú / Bát Quái / Long Ấn dưới chân mục tiêu */
  for(let i=0;i<STATE.runes.length;i++){
   const rn=STATE.runes[i];
   const p=clamp01(rn.t/rn.dur);
   const fade=clamp01(rn.t/0.18)*clamp01((rn.dur-rn.t)/0.4);
   const r=rn.r*(0.75+0.25*Math.min(1,rn.t/0.22));
   c.save();
   c.translate(rn.x,rn.y);
   c.scale(1,0.58);
   c.globalAlpha=0.88*fade;
   c.rotate(tsec*1.15);
   c.strokeStyle=rn.ink;c.lineWidth=9*rn.sc;
   c.beginPath();c.arc(0,0,r,0,Math.PI*2);c.stroke();
   c.strokeStyle=rn.main;c.lineWidth=3.5*rn.sc;
   c.beginPath();c.arc(0,0,r,0,Math.PI*2);c.stroke();
   c.strokeStyle=rn.glow;c.lineWidth=2*rn.sc;
   c.beginPath();c.arc(0,0,r*0.74,0,Math.PI*2);c.stroke();
   /* Sao 6 cánh / 8 tia cổ xoay ngược chiều */
   c.rotate(-tsec*2.3);
   const pts=rn.style==="dragon"?8:6;
   c.strokeStyle=rn.glow;c.lineWidth=2.4*rn.sc;
   c.beginPath();
   for(let k=0;k<pts;k++){
    const a1=(k/pts)*Math.PI*2,a2=((k+2)%pts/pts)*Math.PI*2;
    c.moveTo(Math.cos(a1)*r*0.92,Math.sin(a1)*r*0.92);
    c.lineTo(Math.cos(a2)*r*0.92,Math.sin(a2)*r*0.92);
   }
   c.stroke();
   c.restore();
  }
 }

 /* VẼ TẦNG TRÊN (Cột sáng, Xoắn không gian, Xé màn hình, Mảnh kính vỡ, Tuyết mực) */
 function drawBossCinematicFront(c,w,h,tsec){
  if(!c)return;

  /* 1. Hạt thiên địa bay xéo (Tuyết mực / Cát / Tàn lửa) */
  if(STATE.motes.length){
   c.save();
   for(let i=0;i<STATE.motes.length;i++){
    const p=STATE.motes[i];
    const a=clamp01(p.life/0.6);
    c.save();
    c.translate(p.x*w,p.y*h);
    c.rotate(p.rot);
    c.globalAlpha=0.72*a;
    c.fillStyle=p.ink?p.darkCol:p.col;
    c.beginPath();
    c.ellipse(0,0,p.r*1.6,p.r*0.55,0,0,Math.PI*2);
    c.fill();
    c.restore();
   }
   c.restore();
  }

  /* 2. Cột sáng trời giáng (Sky Pillar) */
  for(let i=0;i<STATE.pillars.length;i++){
   const pl=STATE.pillars[i];
   const p=clamp01(pl.t/pl.dur);
   const fade=clamp01(pl.t/0.08)*clamp01((pl.dur-pl.t)/0.38);
   const bw=pl.width*(p<0.25?(0.5+p*2):(1-p*0.42));
   c.save();
   c.globalAlpha=0.9*fade;
   /* Viền mực / hào quang ngoài */
   const gOut=c.createLinearGradient(pl.x-bw,0,pl.x+bw,0);
   gOut.addColorStop(0,"rgba(0,0,0,0)");
   gOut.addColorStop(0.25,pl.main);
   gOut.addColorStop(0.5,pl.glow);
   gOut.addColorStop(0.75,pl.main);
   gOut.addColorStop(1,"rgba(0,0,0,0)");
   c.fillStyle=gOut;
   c.fillRect(pl.x-bw,0,bw*2,pl.y+18);
   /* Lõi trắng chói */
   c.fillStyle="#ffffff";
   c.fillRect(pl.x-bw*0.24,0,bw*0.48,pl.y+10);
   /* Sóng bung chân cột */
   const ringR=bw*(1.1+p*2.6);
   c.strokeStyle=pl.glow;c.lineWidth=4*pl.sc*(1-p*0.6);
   c.beginPath();c.ellipse(pl.x,pl.y+4,ringR,ringR*0.42,0,0,Math.PI*2);c.stroke();
   c.restore();
  }

  /* 3. Xoắn vặn không gian nhiều lớp (Space Warp) */
  for(let i=0;i<STATE.warps.length;i++){
   const wp=STATE.warps[i];
   const p=clamp01(wp.t/wp.dur);
   const fade=clamp01(wp.t/0.12)*clamp01((wp.dur-wp.t)/0.35);
   c.save();
   c.translate(wp.x,wp.y);
   c.globalAlpha=0.88*fade;
   for(let ring=0;ring<4;ring++){
    const rr=wp.r*(0.35+ring*0.22)*(1-p*0.35+Math.sin(p*12+ring)*0.06);
    c.save();
    c.rotate(tsec*(ring%2?3.2:-2.6)+ring);
    c.strokeStyle=ring%2?wp.glow:wp.main;
    c.lineWidth=(4.5-ring*0.8)*wp.sc;
    c.beginPath();
    c.ellipse(0,0,rr,rr*(0.55+ring*0.09),0,0,Math.PI*1.65);
    c.stroke();
    c.restore();
   }
   c.restore();
  }

  /* 4. Vết Cắt Xé Rách Đứt Đôi Màn Hình (Full-Screen Split Tear) */
  for(let i=0;i<STATE.slashes.length;i++){
   const sl=STATE.slashes[i];
   const p=clamp01(sl.t/sl.dur);
   const fade=clamp01((1-p)*1.35);
   const fullSpan=Math.hypot(w,h)*1.28;
   const targetLen=sl.heavy?Math.max(sl.len,fullSpan):sl.len;
   const growK=Math.min(1,p*5.5);
   const halfL=targetLen*0.5*(0.22+0.78*growK);
   /* Khe rách mở bung mạnh ở đầu rồi khép chậm lại như màn hình bị chém đứt đôi */
   const splitOpen=p<0.18?(p/0.18):Math.pow(1-(p-0.18)/0.82,1.15);
   const gap=(sl.heavy?26:11)*Math.min(1.65,0.75+sl.sc*0.45)*splitOpen;
   c.save();
   c.translate(sl.x,sl.y);
   c.rotate(sl.ang);
   c.globalAlpha=fade;

   if(sl.heavy){
    /* Hiệu ứng lệch nhẹ 2 nửa dọc đường chém (dải phản chiếu dịch chuyển đối nghịch) */
    const shift=gap*0.55;
    c.save();
    c.globalAlpha=fade*0.24;
    c.fillStyle=sl.main;
    c.fillRect(-halfL,-gap-shift*1.6,halfL*2,shift*1.4);
    c.fillStyle=sl.ink;
    c.fillRect(-halfL,gap+shift*0.2,halfL*2,shift*1.4);
    c.restore();

    /* Khe rách đen sâu xé đôi không gian (có răng cưa mực tàu dọc 2 mép) */
    const segs=14;
    c.fillStyle=sl.ink;
    c.beginPath();
    c.moveTo(-halfL,0);
    for(let s=1;s<segs;s++){
     const u=s/segs;
     const px=-halfL+u*(halfL*2);
     const env=Math.sin(u*Math.PI);
     const jag=((s%2===0)?1:-0.45)*5.5*env;
     c.lineTo(px,-(gap*env+jag));
    }
    c.lineTo(halfL,0);
    for(let s=segs-1;s>=1;s--){
     const u=s/segs;
     const px=-halfL+u*(halfL*2);
     const env=Math.sin(u*Math.PI);
     const jag=((s%2===0)?-0.45:1)*5.5*env;
     c.lineTo(px,(gap*env+jag));
    }
    c.closePath();c.fill();

    /* Viền năng lượng sáng rực chạy dọc 2 mép vết rách (trên & dưới) */
    c.strokeStyle=sl.main;c.lineWidth=Math.max(2.5,5.5*splitOpen);
    c.beginPath();
    c.moveTo(-halfL,0);
    for(let s=1;s<segs;s++){
     const u=s/segs,env=Math.sin(u*Math.PI);
     c.lineTo(-halfL+u*halfL*2,-gap*env);
    }
    c.lineTo(halfL,0);
    c.stroke();
    c.beginPath();
    c.moveTo(-halfL,0);
    for(let s=1;s<segs;s++){
     const u=s/segs,env=Math.sin(u*Math.PI);
     c.lineTo(-halfL+u*halfL*2,gap*env);
    }
    c.lineTo(halfL,0);
    c.stroke();

    /* Đường lõi trắng sắc lẹm cắt xuyên suốt giữa khe rách */
    c.fillStyle=sl.glow;
    c.beginPath();
    c.moveTo(-halfL*0.98,0);
    c.quadraticCurveTo(0,-Math.max(2,gap*0.32),halfL*0.98,0);
    c.quadraticCurveTo(0,Math.max(2,gap*0.32),-halfL*0.98,0);
    c.closePath();c.fill();
   }else{
    /* Nhát chém thường mảnh sắc nét */
    c.fillStyle=sl.ink;
    c.beginPath();
    c.moveTo(-halfL*1.08,0);
    c.quadraticCurveTo(0,-gap*1.9,halfL*1.08,0);
    c.quadraticCurveTo(0,gap*1.9,-halfL*1.08,0);
    c.closePath();c.fill();
    c.fillStyle=sl.main;
    c.beginPath();
    c.moveTo(-halfL,0);
    c.quadraticCurveTo(0,-gap*1.1,halfL,0);
    c.quadraticCurveTo(0,gap*1.1,-halfL,0);
    c.closePath();c.fill();
    c.fillStyle=sl.glow;
    c.beginPath();
    c.moveTo(-halfL*0.86,0);
    c.quadraticCurveTo(0,-Math.max(1.5,gap*0.38),halfL*0.86,0);
    c.quadraticCurveTo(0,Math.max(1.5,gap*0.38),-halfL*0.86,0);
    c.closePath();c.fill();
   }
   /* Tia mực / băng bắn dọc vết cắt */
   for(let k=0;k<sl.sparks.length;k++){
    const sp=sl.sparks[k];
    const sx=sp.f*targetLen*0.75+Math.cos(sp.ang)*sp.dist*p;
    const sy=Math.sin(sp.ang)*sp.dist*p;
    c.fillStyle=sp.isInk?sl.ink:sl.glow;
    c.beginPath();c.arc(sx,sy,sp.sz*(1-p*0.7),0,Math.PI*2);c.fill();
   }
   c.restore();
  }

  /* 5. Vụn Vỡ Mảnh Kính Đa Giác (Shatter Glass) */
  for(let i=0;i<STATE.shatters.length;i++){
   const sh=STATE.shatters[i];
   const p=clamp01(sh.t/sh.dur);
   const fade=clamp01((1-p)*1.35);
   c.save();
   /* Vết nứt kính tỏa ra ban đầu */
   if(p<0.55){
    c.globalAlpha=(1-p/0.55)*0.9;
    c.strokeStyle=sh.glow;c.lineWidth=2.2*sh.sc;
    for(let k=0;k<sh.cracks.length;k++){
     const seg=sh.cracks[k];
     c.beginPath();c.moveTo(seg[0].x,seg[0].y);
     for(let j=1;j<seg.length;j++)c.lineTo(seg[j].x,seg[j].y);
     c.stroke();
    }
   }
   /* Mảnh kính văng xoay 3D */
   c.globalAlpha=0.92*fade;
   for(let k=0;k<sh.shards.length;k++){
    const s=sh.shards[k];
    const sx=s.x+s.vx*sh.t;
    const sy=s.y+s.vy*sh.t+220*sh.t*sh.t;
    const flip=Math.cos(s.phase+sh.t*s.flipSpd);
    c.save();
    c.translate(sx,sy);
    c.rotate(s.rot+s.vr*sh.t);
    c.scale(1,Math.max(0.18,Math.abs(flip)));
    c.fillStyle=flip>0?sh.glow:sh.main;
    c.strokeStyle=sh.ink;c.lineWidth=1.8;
    c.beginPath();
    c.moveTo(s.pts[0].x,s.pts[0].y);
    for(let j=1;j<s.pts.length;j++)c.lineTo(s.pts[j].x,s.pts[j].y);
    c.closePath();c.fill();c.stroke();
    c.restore();
   }
   c.restore();
  }

  /* 6. Nhãn Thiên Địa (chữ thư pháp chìm thoáng góc trên khi đổi thiên địa) */
  if(STATE.domain&&STATE.domain.label){
   const d=STATE.domain;
   const a=clamp01(d.t/0.35)*clamp01((d.dur-d.t)/0.55);
   c.save();
   c.globalAlpha=0.88*a;
   c.font='900 '+Math.round(28*Math.min(1.25,0.9+d.scale*0.12))+'px "Vollkorn",Georgia,serif';
   c.textAlign="center";
   c.lineWidth=6;c.strokeStyle=d.ink;
   c.strokeText("【 "+d.label+" 】",w*0.5,82);
   c.fillStyle=d.glow;
   c.fillText("【 "+d.label+" 】",w*0.5,82);
   c.restore();
  }
 }

 global.BOSS_CINEMATIC_PALETTES=BOSS_PALETTES;
 global.clearBossCinematicVfx=clearBossCinematicVfx;
 global.playDomainShift=playDomainShift;
 global.playScreenSlash=playScreenSlash;
 global.playScreenShatter=playScreenShatter;
 global.playSkyPillar=playSkyPillar;
 global.playRuneCircle=playRuneCircle;
 global.playSpaceWarp=playSpaceWarp;
 global.triggerBossCinematic=triggerBossCinematic;
 global.updateBossCinematicVfx=updateBossCinematicVfx;
 global.drawBossCinematicBack=drawBossCinematicBack;
 global.drawBossCinematicFront=drawBossCinematicFront;
})(typeof window!=="undefined"?window:globalThis);
