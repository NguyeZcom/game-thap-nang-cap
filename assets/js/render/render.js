/* ============================================================
   14-render.js — Vẽ scene màn chơi: nền, thực thể sort chiều sâu, HUD canvas, banner
   Game Tháp Nâng Cấp · module classic script, nạp theo thứ tự số
   ============================================================ */
"use strict";
/* ---------------- VẼ SCENE ---------------- */
let ringFx=null,menuFxTimer=0,sunOverlayCache=null;
function hpBar(x,y,w,frac,color){
 ctx.fillStyle="rgba(0,0,0,.55)";ctx.fillRect(x-w/2,y,w,6);
 ctx.fillStyle=color;ctx.fillRect(x-w/2+1,y+1,(w-2)*clamp(frac,0,1),4);
}
/* VÒNG TRÒN DƯỚI CHÂN THEO ĐỘ HIẾM (0.1.55, chốt lại
   0.1.98): đây là dấu phân bậc DUY NHẤT của Tướng — thân
   Tướng luôn viền trắng, vòng chân màu phân cấp (Thường
   trắng bạc, Hiếm xanh lá, Sử thi tím, Huyền thoại vàng,
   Thần thoại xoay màu); quái tinh anh vòng xanh lá, khổng
   lồ vòng vàng kép. Vòng đứt xoay êm, không nhấp nháy. */
function drawAuraRing(x,y,rx,color,tsec,strong){
 const pulse=1+Math.sin(tsec*2.6+x*0.02)*0.04;
 ctx.save();
 ctx.globalAlpha=1;
 ctx.strokeStyle=color;ctx.lineWidth=strong?3.6:3.1;
 ctx.setLineDash([13,8]);ctx.lineDashOffset=-tsec*34;
 ctx.beginPath();ctx.ellipse(x,y,rx*pulse,rx*0.30*pulse,0,0,7);
 ctx.stroke();ctx.setLineDash([]);
 ctx.globalAlpha*=0.45;ctx.lineWidth=1.8;
 ctx.beginPath();ctx.ellipse(x,y,rx*0.80*pulse,rx*0.24*pulse,0,0,7);
 ctx.stroke();
 ctx.restore();
}
/* Kích thước Tướng: cấp 1 nhỏ ngang creep, cứ 2 cấp to lên một
   chút; LỘT XÁC Lv5 nhân thêm x1,22 và Lv10 x1,45 (nhảy kích
   thước rõ rệt đúng mốc), tiến hoá cuối hoá hình siêu to x2,7. */
function minionScale(id,level){
 /* 0.1.94 chuẩn hoá thân thật trong khung 256: trước đây mọi
    Tướng cùng hệ số khung nên Kỵ Sĩ (người+ngựa chỉ chiếm
    ~135px chiều cao khung) bé tẹo cạnh Khiên Binh/Golem
    (~195px). Hệ số riêng từng Tướng đưa chiều cao thân Lv1
    về cùng dải 86-96px: Kỵ Sĩ x0,66, Kiếm Sĩ/Mục Sư/Pháp Sư
    Lửa nhích lên, Khiên Binh/Golem/Rồng hạ xuống; Sát Thủ vẫn
    nhỏ nhất, Golem vẫn to nhất đúng vai. Bậc 2/3 nhân cùng
    hệ số tăng cấp nên tỉ lệ đồng đều giữ ở mọi bậc. */
 const base={swordsman:0.50,shieldbearer:0.45,archer:0.46,
  pyromancer:0.48,cryomancer:0.46,assassin:0.44,knight:0.66,
  priest:0.49,golem:0.49,dragon:0.49}[id]||0.46;
 level=Math.max(1,level||1);
 const maxLv=typeof minionMaxLevel==="function"?minionMaxLevel():11;
 if(level>=maxLv)return base*2.7; /* hình thái tiến hoá siêu to */
 const growth=1+Math.floor((Math.min(level,9)-1)/2)*0.16;
 const stageMul=level>=10?1.45:level>=5?1.22:1;
 return base*growth*stageMul;
}
function drawCorpse(c,now){
 const p=(now-c.t0)/750;if(p>=1)return false;
 const mul=c.giant?3.5:c.elite?1.22:c.eliteLight?1.15:1;
 const s=c.boss?1.45*(c.bossScale||1):c.minion?minionScale(c.id,c.level)
  :typeof pgScale==="function"?pgScale({id:c.id,size:c.size},mul)
  :(c.scale||3.2)*0.19;
 shadow(c.x,c.y+2,(c.giant?64:24)*(c.boss?2:1),0.22*(1-p));
 drawChar(c.id,c.x,c.y,{scale:s,anim:"idle",flip:c.flip,fall:p,
  /* xác Tướng giữ đúng bậc hình theo cấp lúc chết (0.1.92):
     Lv5 bậc 2, Lv10+ bậc 3 hào quang, không tụt về Lv1 */
  level:c.level,
  alpha:c.minion?undefined:1-p*0.55,t:now/1000,
  /* viền chỉ cho tinh anh thật/khổng lồ (0.1.75) */
  variant:c.giant?"giant":c.elite?"elite":undefined});
 return true;
}
/* Rương bản đồ 5 cấp bậc (0.1.30, tên cấp bậc 0.1.36): cùng
   ngôn ngữ hình với rương phần thưởng — Thường gỗ bạc đai sắt,
   Hiếm dây leo lá mầm, Sử thi pha lê vòng rune, Huyền thoại
   vương miện đôi cánh, Thần thoại hào quang mảnh vỡ cầu vồng. Bậc càng cao rương càng to, hào
   quang càng mạnh, chuyển động càng rõ. Thanh máu trên đầu,
   đếm ngược đỏ nhấp nháy 10 giây cuối. */
const MAP_CHEST_COLORS={1:["#f2ecdd","#c9bfa8","#8a7f68","#6e7680"],
 2:["#8fe3a0","#2f8f46","#14532d","#b07d2b"],
 3:["#e9c6ff","#7c3aed","#3b1470","#c4b5fd"],
 4:["#fff0a3","#f5b921","#9a6200","#8a4b12"],
 5:["#ffffff","#ff4fd8","#7c3aed","#ffd23c"]};
const MAP_CHEST_GLOW={1:"rgba(255,255,255,.5)",2:"rgba(60,255,130,.75)",
 3:"rgba(190,90,255,.85)",4:"rgba(255,190,30,.9)",5:"rgba(255,80,220,.9)"};
function drawMapChest(chest,tsec){
 const tier=clamp(chest.tier||1,1,5);
 const bobAmp=[2.5,4,6,4.5,7][tier-1];
 const bob=Math.sin(tsec*(2.4+tier*0.35)+chest.wob)*bobAmp;
 const x=chest.x,y=chest.y+bob;
 const cols=MAP_CHEST_COLORS[tier];
 const urgent=chest.life<=10;
 /* 0.1.47 cấm nhấp nháy: rương sắp hết hạn không chớp tắt/
    bật, chỉ hào quang đỏ tĩnh + nảy êm; bị đánh không chớp
    trắng, màu rương giữ nguyên theo bậc */
 const blink=1;
 const s=[0.9,1,1.08,1.16,1.26][tier-1];
 const flash=false;
 ctx.save();ctx.globalAlpha=blink;
 const glowR=(58+tier*9)+Math.sin(tsec*4+chest.wob)*(5+tier*1.6);
 drawGlow(x,y-24*s,glowR,glowR,urgent
  ?["rgba(255,90,80,.8)","rgba(255,255,255,0)"]
  :[MAP_CHEST_GLOW[tier],"rgba(255,255,255,0)"]);
 shadow(chest.x,chest.y+10,40*s,0.3);
 ctx.translate(x,y);ctx.scale(s,s);
 ctx.lineJoin="round";ctx.lineCap="round";
 const ink="#2b1a00";
 const bodyFill=flash?"#ffffff":cols[1];
 const lidFill=flash?"#ffffff":cols[1];
 /* trang trí phía sau theo bậc */
 if(tier===2){
  ctx.strokeStyle="#1d6b34";ctx.lineWidth=4.5;
  ctx.beginPath();ctx.moveTo(-34,4);ctx.quadraticCurveTo(-52,-16,-42,-40);ctx.stroke();
  ctx.beginPath();ctx.moveTo(34,4);ctx.quadraticCurveTo(52,-16,42,-40);ctx.stroke();
  ctx.fillStyle="#3fae54";ctx.strokeStyle=ink;ctx.lineWidth=2.6;
  for(const[ lx,ly,rot]of[[-46,-34,-0.7],[46,-34,0.7],[-48,-8,-1.1],[48,-8,1.1]]){
   ctx.save();ctx.translate(lx,ly);ctx.rotate(rot+Math.sin(tsec*2.4+lx)*0.12);
   ctx.beginPath();ctx.ellipse(0,0,11,5.5,0,0,7);ctx.fill();ctx.stroke();ctx.restore();
  }
  ctx.fillStyle="#eaff9a";
  for(let i=0;i<3;i++){
   const fx=Math.sin(tsec*1.7+i*2.2+chest.wob)*46;
   const fy=-34+Math.cos(tsec*2.1+i*1.7)*20;
   ctx.globalAlpha=blink*(0.45+0.55*Math.abs(Math.sin(tsec*2.6+i)));
   ctx.beginPath();ctx.arc(fx,fy,2.6,0,7);ctx.fill();
  }
  ctx.globalAlpha=blink;
 }else if(tier===3){
  ctx.strokeStyle="rgba(192,132,252,.8)";ctx.lineWidth=2.6;
  ctx.setLineDash([3,7]);ctx.lineDashOffset=-tsec*22;
  ctx.beginPath();ctx.arc(0,-24,58,0,7);ctx.stroke();ctx.setLineDash([]);
  for(const dir of[-1,1]){
   ctx.fillStyle=flash?"#fff":"#8b5cf6";ctx.strokeStyle=ink;ctx.lineWidth=2.8;
   ctx.beginPath();
   ctx.moveTo(dir*30,8);ctx.lineTo(dir*42,-44);ctx.lineTo(dir*52,8);
   ctx.closePath();ctx.fill();ctx.stroke();
   ctx.fillStyle="rgba(233,198,255,.85)";
   ctx.beginPath();
   ctx.moveTo(dir*42,-44);ctx.lineTo(dir*52,8);ctx.lineTo(dir*42,8);
   ctx.closePath();ctx.fill();
  }
 }else if(tier===4){
  ctx.fillStyle="#fff3c4";ctx.strokeStyle=ink;ctx.lineWidth=2.8;
  for(const dir of[-1,1]){
   const flap=Math.sin(tsec*3.2+chest.wob)*3;
   ctx.beginPath();
   ctx.moveTo(dir*34,-6);
   ctx.quadraticCurveTo(dir*62,-2+flap,dir*64,-26+flap);
   ctx.quadraticCurveTo(dir*54,-24,dir*50,-32+flap);
   ctx.quadraticCurveTo(dir*52,-48+flap,dir*38,-54);
   ctx.quadraticCurveTo(dir*36,-30,dir*34,-6);
   ctx.closePath();ctx.fill();ctx.stroke();
  }
 }else if(tier===5){
  ctx.strokeStyle="#ffd23c";ctx.lineWidth=3.6;
  ctx.setLineDash([9,6]);ctx.lineDashOffset=-tsec*30;
  ctx.beginPath();ctx.ellipse(0,-62,36,11,0,0,7);ctx.stroke();ctx.setLineDash([]);
  const shardCols=["#ff595e","#38bdf8","#8ac926","#ffca3a"];
  for(let i=0;i<4;i++){
   const dir=i%2?1:-1,row=i<2?0:1;
   const sx=dir*(48+row*4),sy=-34+row*38+Math.sin(tsec*2.6+i*1.6+chest.wob)*4;
   ctx.fillStyle=flash?"#fff":shardCols[i];ctx.strokeStyle=ink;ctx.lineWidth=2.6;
   ctx.beginPath();
   ctx.moveTo(sx,sy-13);ctx.lineTo(sx+8,sy);ctx.lineTo(sx,sy+13);ctx.lineTo(sx-8,sy);
   ctx.closePath();ctx.fill();ctx.stroke();
  }
 }
 /* thân rương */
 ctx.lineWidth=3.4;ctx.strokeStyle=ink;
 let grad=null;
 if(tier===5&&!flash){
  grad=ctx.createLinearGradient(-40,0,40,0);
  const hues=[0,60,130,200,280,340];
  hues.forEach((h,i)=>grad.addColorStop(i/(hues.length-1),
   "hsl("+((h+tsec*70)%360)+",92%,62%)"));
 }
 ctx.fillStyle=grad||bodyFill;
 ctx.beginPath();
 ctx.moveTo(-38,-26);ctx.lineTo(38,-26);ctx.lineTo(34,8);
 ctx.quadraticCurveTo(33,14,26,14);ctx.lineTo(-26,14);
 ctx.quadraticCurveTo(-33,14,-34,8);ctx.closePath();
 ctx.fill();ctx.stroke();
 ctx.fillStyle="rgba(255,255,255,.20)";
 ctx.fillRect(-38,-26,15,40);
 ctx.fillStyle="rgba(0,0,0,.16)";
 ctx.fillRect(24,-26,14,40);
 ctx.strokeStyle="rgba(43,26,0,.4)";ctx.lineWidth=2.2;
 ctx.beginPath();ctx.moveTo(-15,-24);ctx.lineTo(-14,12);
 ctx.moveTo(15,-24);ctx.lineTo(14,12);ctx.stroke();
 /* đá quý trên thân từ bậc Lá trở lên */
 if(tier>=2){
  const gemCols={2:"#19d67c",3:"#d946ef",4:"#e11d48",5:"#22d3ee"};
  ctx.fillStyle=flash?"#fff":gemCols[tier];ctx.strokeStyle=ink;ctx.lineWidth=2.4;
  for(const gx of[-22,22]){
   ctx.beginPath();
   ctx.moveTo(gx,-12);ctx.lineTo(gx+6,-4);ctx.lineTo(gx,4);ctx.lineTo(gx-6,-4);
   ctx.closePath();ctx.fill();ctx.stroke();
  }
 }
 /* nắp rương */
 ctx.fillStyle=grad||lidFill;ctx.strokeStyle=ink;ctx.lineWidth=3.4;
 ctx.beginPath();
 ctx.moveTo(-38,-26);ctx.quadraticCurveTo(-36,-54,0,-56);
 ctx.quadraticCurveTo(36,-54,38,-26);ctx.closePath();
 ctx.fill();ctx.stroke();
 ctx.fillStyle="rgba(255,255,255,.30)";
 ctx.beginPath();
 ctx.moveTo(-32,-30);ctx.quadraticCurveTo(-28,-48,-8,-52);
 ctx.quadraticCurveTo(-22,-44,-24,-30);ctx.closePath();ctx.fill();
 /* đai giữa + đai nắp */
 ctx.fillStyle=flash?"#fff":cols[3];ctx.strokeStyle=ink;ctx.lineWidth=2.8;
 ctx.fillRect(-7,-56,14,70);ctx.strokeRect(-7,-56,14,70);
 ctx.fillStyle=flash?"#fff":cols[2];
 ctx.beginPath();ctx.roundRect(-40,-32,80,9,4);ctx.fill();ctx.stroke();
 /* vương miện / pha lê / lá mầm / lăng kính trên nắp */
 if(tier===2){
  ctx.strokeStyle="#1d6b34";ctx.lineWidth=3.6;
  ctx.beginPath();ctx.moveTo(0,-56);ctx.quadraticCurveTo(0,-66,0,-70);ctx.stroke();
  ctx.fillStyle="#3fae54";ctx.strokeStyle=ink;ctx.lineWidth=2.4;
  for(const dir of[-1,1]){
   ctx.save();ctx.translate(dir*9,-68);ctx.rotate(dir*0.65+Math.sin(tsec*2.4)*0.1);
   ctx.beginPath();ctx.ellipse(0,0,11,5,0,0,7);ctx.fill();ctx.stroke();ctx.restore();
  }
 }else if(tier===3){
  ctx.fillStyle=flash?"#fff":"#d946ef";ctx.strokeStyle=ink;ctx.lineWidth=2.8;
  const pulse=1+Math.sin(tsec*3.4+chest.wob)*0.07;
  ctx.save();ctx.translate(0,-56);ctx.scale(pulse,pulse);
  ctx.beginPath();ctx.moveTo(0,-24);ctx.lineTo(9,0);ctx.lineTo(-9,0);
  ctx.closePath();ctx.fill();ctx.stroke();ctx.restore();
 }else if(tier===4){
  ctx.fillStyle=flash?"#fff":"#ffd23c";ctx.strokeStyle=ink;ctx.lineWidth=2.8;
  ctx.beginPath();
  ctx.moveTo(-17,-54);ctx.lineTo(-20,-72);ctx.lineTo(-8,-62);
  ctx.lineTo(0,-76);ctx.lineTo(8,-62);ctx.lineTo(20,-72);ctx.lineTo(17,-54);
  ctx.closePath();ctx.fill();ctx.stroke();
  ctx.fillStyle="#e11d48";
  ctx.beginPath();ctx.moveTo(0,-68);ctx.lineTo(5,-60);ctx.lineTo(0,-54);
  ctx.lineTo(-5,-60);ctx.closePath();ctx.fill();
 }else if(tier===5){
  ctx.fillStyle=flash?"#fff":"#ff4fd8";ctx.strokeStyle=ink;ctx.lineWidth=2.8;
  const fy=-70+Math.sin(tsec*2.8+chest.wob)*3;
  ctx.beginPath();
  ctx.moveTo(0,fy-14);ctx.lineTo(9,fy);ctx.lineTo(0,fy+14);ctx.lineTo(-9,fy);
  ctx.closePath();ctx.fill();ctx.stroke();
  ctx.fillStyle="rgba(255,255,255,.8)";
  ctx.beginPath();ctx.moveTo(0,fy-14);ctx.lineTo(9,fy);ctx.lineTo(0,fy);
  ctx.closePath();ctx.fill();
 }else if(tier===1){
  ctx.strokeStyle="#5b6470";ctx.lineWidth=4;
  ctx.beginPath();ctx.arc(0,-52,13,Math.PI*1.08,Math.PI*1.92);ctx.stroke();
  ctx.strokeStyle="rgba(43,26,0,.5)";ctx.lineWidth=2.2;
  ctx.beginPath();ctx.moveTo(20,-48);ctx.lineTo(26,-40);ctx.lineTo(21,-34);ctx.stroke();
 }
 /* khóa theo bậc */
 ctx.strokeStyle=ink;ctx.lineWidth=3;
 if(tier===1){
  ctx.fillStyle=flash?"#fff":"#8b95a1";
  ctx.beginPath();ctx.roundRect(-10,-34,20,20,5);ctx.fill();ctx.stroke();
  ctx.fillStyle=ink;ctx.beginPath();ctx.arc(0,-27,3.4,0,7);ctx.fill();
  ctx.fillRect(-1.8,-27,3.6,7);
 }else if(tier===2){
  ctx.fillStyle=flash?"#fff":"#19d67c";
  ctx.beginPath();
  ctx.moveTo(0,-38);ctx.quadraticCurveTo(14,-30,10,-18);
  ctx.quadraticCurveTo(6,-10,0,-10);ctx.quadraticCurveTo(-6,-10,-10,-18);
  ctx.quadraticCurveTo(-14,-30,0,-38);ctx.closePath();ctx.fill();ctx.stroke();
  ctx.fillStyle="#08351b";ctx.beginPath();ctx.arc(0,-25,3.2,0,7);ctx.fill();
 }else if(tier===3){
  ctx.fillStyle=flash?"#fff":"#d946ef";
  ctx.beginPath();ctx.moveTo(0,-40);ctx.lineTo(13,-24);ctx.lineTo(0,-8);
  ctx.lineTo(-13,-24);ctx.closePath();ctx.fill();ctx.stroke();
  ctx.fillStyle="#2e1065";ctx.beginPath();ctx.arc(0,-25,3.4,0,7);ctx.fill();
 }else if(tier===4){
  ctx.fillStyle=flash?"#fff":"#ffd23c";
  ctx.beginPath();
  ctx.moveTo(0,-40);ctx.lineTo(13,-35);ctx.lineTo(13,-22);
  ctx.quadraticCurveTo(13,-12,0,-7);ctx.quadraticCurveTo(-13,-12,-13,-22);
  ctx.lineTo(-13,-35);ctx.closePath();ctx.fill();ctx.stroke();
  ctx.fillStyle="#e11d48";
  ctx.beginPath();ctx.moveTo(0,-34);ctx.lineTo(6,-25);ctx.lineTo(0,-15);
  ctx.lineTo(-6,-25);ctx.closePath();ctx.fill();
 }else{
  ctx.fillStyle=flash?"#fff":"#ff4fd8";
  ctx.beginPath();
  for(let i=0;i<16;i++){
   const a=i*Math.PI/8-Math.PI/2,r=i%2?8.5:16;
   const px=Math.cos(a)*r,py=-24+Math.sin(a)*r;
   if(i===0)ctx.moveTo(px,py);else ctx.lineTo(px,py);
  }
  ctx.closePath();ctx.fill();ctx.stroke();
  ctx.fillStyle="#ffffff";ctx.beginPath();ctx.arc(0,-24,6,0,7);ctx.fill();ctx.stroke();
  ctx.fillStyle="#7c3aed";ctx.beginPath();ctx.arc(0,-25,2.8,0,7);ctx.fill();
 }
 ctx.restore();
 /* nhãn CẤP BẬC dưới rương bản đồ (0.1.36): Thường/Hiếm/Sử thi/
    Huyền thoại/Thần thoại, màu chữ + hào quang theo bậc, bậc
    Thần thoại chữ đổi màu cầu vồng liên tục */
 {
  const label=tr("CHEST_TIER_NAME",
   {tier:chest.tierName||trSource("Thường")});
  const labelCols=["#e8e2d4","#b6ffc4","#e9c6ff","#ffe27a",null];
  const borderCols=["rgba(255,255,255,.65)","#35c759","#c084fc","#ffc93c","#ff4fd8"];
  const bgCols=["rgba(20,26,24,.72)","rgba(8,54,28,.78)","rgba(59,20,112,.82)",
   "rgba(92,56,0,.85)","rgba(24,10,44,.88)"];
  ctx.save();ctx.globalAlpha=blink;
  ctx.font="800 "+Math.round(16*s)+"px 'UVNChimBienNguyeZ0171','Libertinus Sans',serif";
  ctx.textAlign="center";ctx.textBaseline="middle";
  const tw=ctx.measureText(label).width+22*s,ly=y+36*s;
  ctx.shadowColor=MAP_CHEST_GLOW[tier];ctx.shadowBlur=tier===1?0:6+tier*3;
  ctx.fillStyle=bgCols[tier-1];ctx.strokeStyle=borderCols[tier-1];ctx.lineWidth=2;
  ctx.beginPath();ctx.roundRect(x-tw/2,ly-12*s,tw,24*s,12*s);ctx.fill();ctx.stroke();
  ctx.shadowBlur=0;
  ctx.fillStyle=labelCols[tier-1]||
   "hsl("+Math.round((tsec*140)%360)+",95%,72%)";
  ctx.fillText(label,x,ly+1);
  ctx.restore();
 }
 hpBar(x,Math.max(92,y-(86+tier*7)*s),104*s,chest.hp/chest.maxHp,
  ["#cfd6dd","#35c759","#c084fc","#ffb400","#ff4fd8"][tier-1]);
 if(urgent){
  ctx.save();ctx.globalAlpha=blink;
  ctx.font="900 19px 'UVNChimBienNguyeZ0171','Libertinus Sans',serif";ctx.textAlign="center";
  ctx.lineWidth=4;ctx.strokeStyle="rgba(0,0,0,.65)";
  const cd=Math.ceil(chest.life)+"s";
  ctx.strokeText(cd,x,y+64*s);ctx.fillStyle="#ff8a7a";ctx.fillText(cd,x,y+64*s);
  ctx.restore();
 }
}

/* ---------------- CẢNH MENU CHỜ (0.1.97) ----------------
   Ngài chốt 0.1.97: cả THÁP lẫn TƯỚNG màn hình chờ đều
   bắn/đánh thật vào bầy quái lang thang ngẫu nhiên; quái
   chờ YẾU, chết trong 1-3 hit (đa số 1-2 hit, trâu nhất
   khổng lồ đúng 3 hit) để quái chết liên tục, rớt EXP/vàng
   thật, vàng bay vào Lâu Đài thật, nhịp giết nhanh đã mắt.
   Lượng quái giữ nguyên mức đã giảm 30% ở 0.1.96, spawn bù
   liên tục; không cộng tài nguyên thật, không đụng cân
   bằng trận thật.
   Ngài chốt: màn hình chờ spawn quái CỰC ĐÔNG và LIÊN TỤC.
   Mỗi lần tải trang vẫn ngẫu nhiên 4 tháp + 6 Tướng quanh
   lâu đài, nhưng thay con slime đơn độc cũ bằng cả bầy đủ
   18 chủng quái lang thang ngẫu nhiên khắp màn hình chờ,
   tự đổi hướng/tốc độ liên tục, không chạy vào rồi chạy ra
   theo mép; tháp chờ bắn thật, quái chết rớt vàng + EXP rồi
   vật phẩm tự bay theo đường cong vào Lâu Đài (chỉ hiển thị
   cảnh chờ, không cộng tài nguyên thật).
   Bầy vẽ trên canvas phủ riêng (#menuSwarm) nên điện thoại
   panel che kín canvas chính vẫn thấy quái khắp màn hình;
   canvas không nhận chạm, nút menu bấm bình thường.
   Spawn chia theo khung hình như 0.1.94, trần số quái theo
   diện tích màn hình + cấp đồ họa, khung hình chậm thì tự
   hạ trần. Không chữ, không thanh máu, không đụng trận
   thật/save/cân bằng. */
function shuffledIds(list,n){
 const a=list.map(x=>x.id);
 for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}
 return a.slice(0,n);
}
const MENU_TOWERS=shuffledIds(TOWERS,4);
const MENU_MINIONS=shuffledIds(MINIONS,6);
/* CẢNH MENU TIẾN HOÁ THEO VÀNG TÍCH LŨY (0.1.91, Ngài chốt):
   tổng vàng đã nhận toàn bộ các lần chơi kể cả đã tiêu
   (save.lifetimeGoldEarned, core-save.js) quyết định bậc
   tháp + Tướng đứng chờ quanh Lâu Đài:
   - chưa đủ 9.999: tháp 3 bậc 1 + 1 bậc 2;
     Tướng 5 bậc 1 + 1 bậc 2.
   - đủ 9.999: tháp 2 bậc 1 + 1 bậc 2 + 1 bậc 3;
     Tướng 3 bậc 1 + 2 bậc 2 + 1 bậc 3.
   - đủ 100.000: 4 tháp bậc 3 + 6 Tướng bậc 3.
   Bậc quy về cấp thật (bậc 1 = cấp 1, bậc 2 = cấp 5, bậc 3 =
   cấp 10) để dùng đúng ảnh/kích thước/hào quang trong trận.
   Danh tính tháp/Tướng vẫn ngẫu nhiên mỗi lần tải trang như
   cũ; chỉ bậc thay đổi, và đọc lại tổng mỗi khung hình nên
   vừa nhận thưởng xong quay về menu là cảnh đổi ngay. */
const MENU_GOLD_TIER2=9999,MENU_GOLD_TIER3=100000;
function menuGoldStage(){
 const total=typeof lifetimeGoldTotal==="function"
  ?lifetimeGoldTotal():0;
 return total>=MENU_GOLD_TIER3?2:total>=MENU_GOLD_TIER2?1:0;
}
const MENU_TOWER_LEVELS=[[1,5,1,1],[1,5,10,1],[10,10,10,10]];
const MENU_MINION_LEVELS=[[1,1,1,1,1,5],[1,1,1,5,5,10],
 [10,10,10,10,10,10]];
function menuTowerLevels(){return MENU_TOWER_LEVELS[menuGoldStage()]}
function menuMinionLevels(){return MENU_MINION_LEVELS[menuGoldStage()]}
/* trạng thái animation tấn công của 4 tháp menu: giữ nguyên
   object qua các khung hình để nhịp đánh chạy êm, tháp bắn
   bầy quái chờ là tháp thật sự chuyển động theo loại */
const MENU_TOWER_STATE=MENU_TOWERS.map((id,i)=>({
 def:TOWERS.find(t=>t.id===id)||TOWERS[0],x:0,y:0,level:1,
 flash:0,menuScene:true,atkT:0,atkDur:0.42,atkDx:0,atkDy:-1,
 beamTarget:null,beamTargets:null,beamX:0,beamY:0,
 menuShotT:0.25+i*0.22,menuTarget:null,menuBeamT:0}));
/* trạng thái tấn công của 6 Tướng menu (0.1.97): Tướng chờ
   không còn đứng idle, mỗi Tướng tự chọn quái gần nhất,
   quay mặt về mục tiêu, chạy animation attack, lao người
   theo đòn và phóng đạn/lưỡi chém thật vào quái */
const MENU_MINION_STATE=MENU_MINIONS.map((id,i)=>({
 def:MINIONS.find(m=>m.id===id)||MINIONS[0],id:id,x:0,y:0,
 level:1,ph:i*1.7,flip:false,atkT:0,atkDur:0.38,
 atkDx:1,atkDy:0,menuShotT:0.35+i*0.17,menuTarget:null}));
const menuSwarm={monsters:[],shots:[],drops:[],impacts:[],
 deck:[],deckAt:0,burstT:2.2,surgeUntil:0,frameEma:16.7,
 lastNow:0,adaptT:0,dynamicCap:0,graphics:"",target:0,
 spawned:0,killed:0,exited:0,shotsFired:0,hits:0,
 towerShotsFired:0,heroShotsFired:0,towerHits:0,heroHits:0,
 killHits:0,hitHistogram:[0,0,0,0],startNow:0,
 droppedGold:0,droppedXp:0,collectedGold:0,collectedXp:0,
 castleX:0,castleY:0,canvas:null,ctx:null,vw:0,vh:0,dpr:0};
/* 0.1.96 (Ngài chốt): giảm đúng 30% lượng quái màn hình chờ
   so với 0.1.95. Máy tính 1440x900 cấp RAM 8Gb: trần gốc
   136 -> 95 con, đợt dâng 152 -> khoảng 106 con; điện thoại
   dọc khoảng 73 -> khoảng 51 con lúc dâng. Củ Khoai Tây và
   Siêu Máy Tính Nasa cũng giảm cùng tỉ lệ 30%. */
function menuSwarmTargetCount(vw,vh){
 const key=graphicsKey();
 const base=key==="potato"?53:key==="nasa"?120:95;
 const area=Math.sqrt(Math.max(1,vw*vh)/(1440*900));
 return clamp(Math.round(base*area),key==="potato"?31:41,129);
}
function menuSwarmStats(){
 const types=new Set();let alive=0;
 for(const m of menuSwarm.monsters){
  types.add(m.def.id);if(m.deadT<=0&&!m.retiring)alive++;
 }
 return{count:menuSwarm.monsters.length,alive:alive,
  target:menuSwarm.target,cap:menuSwarm.dynamicCap,
  types:Array.from(types),typeCount:types.size,
  shots:menuSwarm.shots.length,shotsFired:menuSwarm.shotsFired,
  hits:menuSwarm.hits,drops:menuSwarm.drops.length,
  goldDrops:menuSwarm.drops.filter(d=>d.kind==="gold").length,
  xpDrops:menuSwarm.drops.filter(d=>d.kind==="xp").length,
  flyingDrops:menuSwarm.drops.filter(d=>d.state==="fly").length,
  droppedGold:menuSwarm.droppedGold,droppedXp:menuSwarm.droppedXp,
  collectedGold:menuSwarm.collectedGold,
  collectedXp:menuSwarm.collectedXp,
  spawned:menuSwarm.spawned,
  killed:menuSwarm.killed,exited:menuSwarm.exited,
  towerShotsFired:menuSwarm.towerShotsFired,
  heroShotsFired:menuSwarm.heroShotsFired,
  towerHits:menuSwarm.towerHits,heroHits:menuSwarm.heroHits,
  avgHitsPerKill:menuSwarm.killed>0?
   menuSwarm.killHits/menuSwarm.killed:0,
  hitHistogram:menuSwarm.hitHistogram.slice(),
  elapsedSec:menuSwarm.startNow>0?
   Math.max(0,(performance.now()-menuSwarm.startNow)/1000):0,
  killsPerMinute:menuSwarm.startNow>0&&
   performance.now()>menuSwarm.startNow?
   menuSwarm.killed*60000/
    (performance.now()-menuSwarm.startNow):0,
  frameEma:menuSwarm.frameEma,
  fps:menuSwarm.frameEma>0?1000/menuSwarm.frameEma:0};
}
/* bốc chủng quái theo bộ bài xáo trộn đủ 18 chủng: chủng
   nào cũng xuất hiện đều, không chủng hiếm bị mất hút */
function nextMenuMonsterDef(){
 if(menuSwarm.deckAt>=menuSwarm.deck.length){
  menuSwarm.deck=MONSTERS.slice();
  for(let i=menuSwarm.deck.length-1;i>0;i--){
   const j=Math.floor(Math.random()*(i+1));
   [menuSwarm.deck[i],menuSwarm.deck[j]]=
    [menuSwarm.deck[j],menuSwarm.deck[i]];
  }
  menuSwarm.deckAt=0;
 }
 return menuSwarm.deck[menuSwarm.deckAt++];
}
function menuSwarmPoint(vw,vh,cx,cy){
 if(Math.random()<0.2)return{
  x:clamp(cx+rand(-210,210),26,vw-26),
  y:clamp(cy+rand(-170,190),58,vh-18)};
 return{x:rand(26,Math.max(27,vw-26)),
  y:rand(58,Math.max(59,vh-18))};
}
function spawnMenuMonster(vw,vh,cx,cy,initial){
 const def=nextMenuMonsterDef();
 const roll=Math.random();
 const variant=roll<0.014?"giant":roll<0.084?"elite":undefined;
 const sizeMul=clamp(Math.min(vw,vh)/780,0.66,1);
 const variantMul=variant==="giant"?1.6:variant==="elite"?1.12:1;
 /* 0.1.96: quái xuất hiện rải khắp màn hình chờ rồi lang
    thang ngẫu nhiên; tuyệt đối không tràn vào từ mép và
    không chạy ra mép theo vòng đời như bản cũ. */
 const p=menuSwarmPoint(vw,vh,cx,cy);
 menuSwarm.monsters.push({def:def,variant:variant,x:p.x,y:p.y,
  heading:rand(0,Math.PI*2),turnRate:rand(-1.4,1.4),
  turnT:rand(0.35,1.8),speedMul:rand(0.55,1.25),
  flip:Math.random()<0.5,age:initial?rand(0,0.3):0,
  retiring:false,fadeT:0,hitT:0,deadT:0,hitsTaken:0,
  /* 0.1.97 (Ngài chốt "1-3 hit chết"): quái thường 1 hit
     (55%) hoặc 2 hit (45%), tinh anh 2 hit (70%) hoặc
     3 hit (30%), khổng lồ đúng 3 hit. Đa số chết 1-2 hit,
     không con nào quá 3 hit. */
  hp:variant==="giant"?3:
   variant==="elite"?(Math.random()<0.7?2:3):
   (Math.random()<0.55?1:2),
  speed:def.speed*rand(0.9,1.35)*(variant==="giant"?0.72:1),
  scale:pgScale(def,sizeMul*variantMul*rand(0.9,1.07)),
  shadowW:def.size*sizeMul*
   (variant==="giant"?1.7:variant==="elite"?1.12:1)*0.52,
  phase:rand(0,20)});
 menuSwarm.spawned++;
}
function spawnMenuDrops(m){
 /* Quái chết trên màn hình chờ rớt vàng + EXP thật tại đúng
    vị trí chết. Đây là cảnh chờ trình diễn nên vàng/EXP chỉ
    bay vào Lâu Đài để hiển thị, không cộng tài nguyên thật,
    không phá save và không phá cân bằng trận thật. */
 const mul=m.variant==="giant"?5:m.variant==="elite"?2.5:1;
 const goldTotal=Math.max(1,Math.round((m.def.gold||1)*mul));
 const xpTotal=Math.max(1,Math.round((m.def.xp||1)*mul));
 const goldParts=m.variant==="giant"?5:m.variant==="elite"?3:1;
 const xpParts=m.variant==="giant"?3:m.variant==="elite"?2:1;
 const add=(kind,total,parts)=>{
  let left=total;
  for(let i=0;i<parts;i++){
   const val=i===parts-1?left:
    Math.max(1,Math.round(total/parts));
   left-=val;
   const a=rand(0,Math.PI*2),r=rand(8,30);
   const gx=clamp(m.x+Math.cos(a)*r,18,menuSwarm.vw-18);
   const gy=clamp(m.y+Math.sin(a)*r*0.45+rand(2,14),
    52,menuSwarm.vh-16);
   menuSwarm.drops.push({kind:kind,val:val,
    x:m.x+rand(-8,8),y:m.y-18+rand(-6,6),
    groundX:gx,groundY:gy,vx:(gx-m.x)*rand(1.6,2.4),
    vy:rand(-150,-95),age:0,wait:rand(0.42,0.82),
    state:"ground",t:0,dur:1,sx:0,sy:0,cx:0,cy:0,
    tx:0,ty:0,trail:[],phase:rand(0,20)});
  }
 };
 add("gold",goldTotal,goldParts);
 add("xp",xpTotal,xpParts);
 menuSwarm.droppedGold+=goldTotal;
 menuSwarm.droppedXp+=xpTotal;
 /* trần vật phẩm để cảnh chờ luôn mượt: quá đông thì món cũ
    nhất bắt đầu bay về Lâu Đài ngay, không xóa mất giữa chừng */
 for(const d of menuSwarm.drops)
  if(menuSwarm.drops.length>170&&d.state==="ground")
   d.wait=Math.min(d.wait,d.age);
}
function damageMenuMonster(m,source){
 if(!m||m.deadT>0||m.retiring)return;
 m.hp--;m.hitsTaken++;m.hitT=0.22;menuSwarm.hits++;
 if(source==="hero")menuSwarm.heroHits++;
 else menuSwarm.towerHits++;
 menuSwarm.impacts.push({x:m.x,y:m.y-18,t:0,dur:0.28,
  color:"#fff3c4",r:m.variant==="giant"?34:24});
 if(menuSwarm.impacts.length>48)menuSwarm.impacts.shift();
 if(m.hp<=0){
  m.deadT=0.55;menuSwarm.killed++;
  menuSwarm.killHits+=m.hitsTaken;
  menuSwarm.hitHistogram[Math.min(3,m.hitsTaken-1)]++;
  spawnMenuDrops(m);
 }
}
/* Chọn mục tiêu cho tháp/Tướng chờ (0.1.97): quái gần nhất
   nhưng trừ điểm theo số đạn đang bay tới nó; quái đã đủ
   đạn bay tới để chết thì gần như không ai bắn thêm, đòn
   tản ra khắp bầy, quái pop chết ở nhiều chỗ cùng lúc
   thay vì 10 xạ thủ dồn một con rồi phí đạn. */
function menuPickTarget(tx,ty,range){
 let best=null,bestScore=range;
 for(const m of menuSwarm.monsters){
  if(m.deadT>0||m.retiring)continue;
  const d=Math.hypot(m.x-tx,m.y-ty);
  if(d>range)continue;
  let incoming=0;
  for(const sh of menuSwarm.shots)
   if(sh.target===m)incoming++;
  if(incoming>=m.hp)continue;
  const score=d+incoming*300;
  if(score<bestScore){bestScore=score;best=m}
 }
 return best;
}
function menuTowerPos(cx,cy,i){
 const a=-Math.PI*0.75+i*(Math.PI/2),r=clamp(Math.min(W,H)*0.235,84,190);
 return{x:cx+Math.cos(a)*r,y:cy+Math.sin(a)*r};
}
function updateMenuSwarm(dt,cx,cy,now){
 const canvas=$("menuSwarm");if(!canvas)return;
 if(menuSwarm.canvas!==canvas){
  menuSwarm.canvas=canvas;
  menuSwarm.ctx=canvas.getContext("2d");
 }
 const vw=window.innerWidth,vh=window.innerHeight;
 const dpr=Math.min(2,window.devicePixelRatio||1,
  graphicsLevel().dprCap);
 if(menuSwarm.vw!==vw||menuSwarm.vh!==vh||menuSwarm.dpr!==dpr){
  const resized=menuSwarm.vw>0;
  menuSwarm.vw=vw;menuSwarm.vh=vh;menuSwarm.dpr=dpr;
  canvas.width=Math.round(vw*dpr);
  canvas.height=Math.round(vh*dpr);
  menuSwarm.ctx.setTransform(dpr,0,0,dpr,0,0);
  menuSwarm.ctx.imageSmoothingEnabled=false;
  if(resized)for(const m of menuSwarm.monsters){
   m.x=clamp(m.x,26,vw-26);m.y=clamp(m.y,58,vh-18);
  }
 }
 dt=Math.min(dt,0.05);
 if(!menuSwarm.startNow)menuSwarm.startNow=now;
 /* tự hạ trần khi khung hình chậm, hồi lại khi máy khỏe */
 if(menuSwarm.lastNow&&now>menuSwarm.lastNow){
  const frame=now-menuSwarm.lastNow;
  /* kẹp khung dài lẻ ở 34ms: một khung khựng do tải ảnh/GC
     không kéo trần xuống oan, chỉ chậm đều mới tự hạ trần */
  if(frame<250)menuSwarm.frameEma=
   menuSwarm.frameEma*0.92+Math.min(frame,34)*0.08;
 }
 menuSwarm.lastNow=now;
 const desired=menuSwarmTargetCount(vw,vh);
 menuSwarm.target=desired;
 if(menuSwarm.graphics!==graphicsKey()||!menuSwarm.dynamicCap){
  menuSwarm.graphics=graphicsKey();
  menuSwarm.dynamicCap=desired;
 }
 menuSwarm.dynamicCap=Math.min(menuSwarm.dynamicCap,desired);
 menuSwarm.adaptT-=dt;
 if(menuSwarm.adaptT<=0){
  menuSwarm.adaptT=2;
  if(menuSwarm.frameEma>24)
   menuSwarm.dynamicCap=Math.max(
    graphicsKey()==="potato"?25:34,
    Math.floor(menuSwarm.dynamicCap*0.85));
  else if(menuSwarm.frameEma<13.5)
   menuSwarm.dynamicCap=Math.min(desired,
    Math.ceil(menuSwarm.dynamicCap*1.12)+1);
 }
 /* vài giây một đợt dâng: trần tạm tăng 12% rồi rút xuống,
    quái bị bắn hạ luôn có quái mới xuất hiện rải khắp màn thay */
 menuSwarm.burstT-=dt;
 if(menuSwarm.burstT<=0){
  menuSwarm.burstT=rand(2.4,3.8);
  menuSwarm.surgeUntil=now+2600;
 }
 const surge=now<menuSwarm.surgeUntil?1.12:1;
 const cap=Math.round(menuSwarm.dynamicCap*surge);
 let alive=0;
 for(const m of menuSwarm.monsters)
  if(m.deadT<=0&&!m.retiring)alive++;
 /* Trần hạ xuống (máy chậm/xoay màn nhỏ lại) thì quái thừa
    mờ dần ngay tại chỗ theo đợt nhỏ; không chạy ra mép,
    không biến mất đồng loạt một khung hình. */
 if(alive>cap){
  let retire=Math.min(alive-cap,
   menuSwarm.frameEma>34?8:4);
  for(const m of menuSwarm.monsters){
   if(retire<=0)break;
   if(m.deadT>0||m.retiring)continue;
   m.retiring=true;m.fadeT=0.45;retire--;alive--;
  }
 }
 /* chia spawn theo khung hình: tối đa 12 con/khung lúc lấp
    đầy, khung hình chậm còn 5 con/khung, không đứng hình */
 let budget=menuSwarm.frameEma>24?5:
  graphicsKey()==="potato"?7:12;
 const castleX=cx*VIEW,castleY=cy*VIEW;
 menuSwarm.castleX=castleX;menuSwarm.castleY=castleY;
 while(budget-->0&&alive<cap){
  spawnMenuMonster(vw,vh,castleX,castleY,
   menuSwarm.spawned<desired&&alive<desired*0.85);
  alive++;
 }
 /* Lang thang ngẫu nhiên thật: mỗi con có hướng riêng, tự
    đổi tốc độ và độ cong đường chạy sau từng khoảng ngắn.
    Chỉ khi sát mép màn hình mới bẻ hướng dần vào trong để
    không kẹt ngoài màn; không có điểm đến cố định, không
    vòng đời chạy vào/chạy ra. */
 let write=0;
 for(let i=0;i<menuSwarm.monsters.length;i++){
  const m=menuSwarm.monsters[i];
  m.age+=dt;m.hitT=Math.max(0,m.hitT-dt);
  if(m.deadT>0){
   m.deadT-=dt;
   if(m.deadT>0)menuSwarm.monsters[write++]=m;
   continue;
  }
  if(m.retiring){
   m.fadeT-=dt;
   if(m.fadeT>0)menuSwarm.monsters[write++]=m;
   continue;
  }
  m.turnT-=dt;
  if(m.turnT<=0){
   m.turnT=rand(0.45,1.9);
   /* phần lớn là cong nhẹ, thỉnh thoảng mới đổi hướng rõ */
   m.turnRate=Math.random()<0.18?rand(-2.4,2.4):rand(-1.15,1.15);
   m.speedMul=rand(0.5,1.3);
  }
  m.heading+=m.turnRate*dt;
  const margin=54;
  if(m.x<margin||m.x>vw-margin||m.y<76||m.y>vh-margin){
   const want=Math.atan2(vh*0.52-m.y,vw*0.5-m.x)+rand(-0.45,0.45);
   let diff=want-m.heading;
   while(diff>Math.PI)diff-=Math.PI*2;
   while(diff<-Math.PI)diff+=Math.PI*2;
   m.heading+=clamp(diff,-2.8*dt,2.8*dt);
  }
  const step=m.speed*m.speedMul*(m.hitT>0?0.45:1)*dt;
  m.x=clamp(m.x+Math.cos(m.heading)*step,22,vw-22);
  m.y=clamp(m.y+Math.sin(m.heading)*step,54,vh-16);
  if(Math.cos(m.heading)<-0.18)m.flip=true;
  else if(Math.cos(m.heading)>0.18)m.flip=false;
  menuSwarm.monsters[write++]=m;
 }
 menuSwarm.monsters.length=write;
 /* 4 tháp chờ bắn vào bầy quái: đạn đuổi theo mục tiêu,
    tháp Ánh Sáng chiếu tia liên tục như trong trận */
 for(const tw of MENU_TOWER_STATE){
  tw.atkT=Math.max(0,(tw.atkT||0)-dt);
  tw.menuShotT-=dt;
  const tx=tw.x*VIEW,ty=tw.y*VIEW;
  let target=tw.menuTarget;
  if(target&&(target.deadT>0||target.retiring))target=null;
  if(target&&tw.def.behavior==="beam"){
   tw.beamTarget={x:target.x/VIEW,y:target.y/VIEW,dead:false};
   tw.beamTargets=[tw.beamTarget];
   tw.beamX=target.x/VIEW;tw.beamY=(target.y-16)/VIEW;
   const ddx=target.x-tx,ddy=(target.y-16)-(ty-64*VIEW);
   const dd=Math.hypot(ddx,ddy)||1;
   tw.atkDx=ddx/dd;tw.atkDy=ddy/dd;
   tw.menuBeamT-=dt;
   if(tw.menuBeamT<=0){
    tw.menuBeamT=0.55;menuSwarm.shotsFired++;
    menuSwarm.towerShotsFired++;
    damageMenuMonster(target,"tower");
   }
  }
  if(tw.menuShotT>0){tw.menuTarget=target;continue}
  const range=Math.max(620,Math.hypot(vw,vh)*0.62);
  const best=menuPickTarget(tx,ty,range);
  const bestD=best?Math.hypot(best.x-tx,best.y-ty):range;
  if(!best){
   tw.menuTarget=null;tw.beamTarget=null;
   tw.beamTargets=null;tw.menuShotT=0.25;continue;
  }
  tw.menuTarget=best;
  tw.menuShotT=rand(0.55,0.95)*
   (graphicsKey()==="potato"?1.35:1);
  const ddx=best.x-tx,ddy=(best.y-16)-(ty-64*VIEW);
  const dd=Math.hypot(ddx,ddy)||1;
  tw.atkDx=ddx/dd;tw.atkDy=ddy/dd;
  tw.atkDur=tw.def.id==="quake"||tw.def.id==="cannon"?0.5:0.42;
  tw.atkT=tw.atkDur;
  if(tw.def.behavior==="beam"){
   tw.beamTarget={x:best.x/VIEW,y:best.y/VIEW,dead:false};
   tw.beamTargets=[tw.beamTarget];
   tw.beamX=best.x/VIEW;tw.beamY=(best.y-16)/VIEW;
   tw.menuBeamT=0.35;
  }else{
   menuSwarm.shotsFired++;menuSwarm.towerShotsFired++;
   menuSwarm.shots.push({x:tx,y:ty-64*VIEW,sx:tx,
    sy:ty-64*VIEW,t:0,target:best,def:tw.def,source:"tower",
    dur:clamp(bestD/540,0.22,0.95)});
  }
 }
 /* 6 Tướng chờ đánh thật (0.1.97): mỗi Tướng tự chọn quái
    gần nhất trong tầm, quay mặt + animation attack + lao
    người theo đòn; cận chiến phóng lưỡi chém, còn lại
    phóng đạn theo nguyên tố, chạm quái mới trừ máu */
 for(const mn of MENU_MINION_STATE){
  mn.atkT=Math.max(0,(mn.atkT||0)-dt);
  mn.menuShotT-=dt;
  if(mn.menuShotT>0)continue;
  const tx=mn.x*VIEW,ty=mn.y*VIEW;
  const range=Math.max(540,Math.hypot(vw,vh)*0.5);
  const best=menuPickTarget(tx,ty,range);
  if(!best){mn.menuTarget=null;mn.menuShotT=0.22;continue}
  mn.menuTarget=best;
  const melee=mn.def.behavior==="melee"||
   mn.def.behavior==="tank"||mn.def.behavior==="assassin"||
   mn.def.behavior==="golem"||mn.def.behavior==="charger";
  const baseCd=mn.def.behavior==="dragon"?rand(0.55,0.8):
   mn.def.behavior==="ranged"?rand(0.65,0.95):
   mn.def.behavior==="healer"?rand(0.9,1.2):
   mn.def.behavior==="golem"?rand(1.05,1.35):
   melee?rand(0.8,1.1):rand(0.85,1.15);
  mn.menuShotT=baseCd*(graphicsKey()==="potato"?1.35:1);
  mn.flip=best.x<tx;
  const ddx=best.x-tx,ddy=(best.y-16)-(ty-52*VIEW);
  const dd=Math.hypot(ddx,ddy)||1;
  mn.atkDx=ddx/dd;mn.atkDy=ddy/dd;
  mn.atkDur=0.38;mn.atkT=mn.atkDur;
  menuSwarm.shotsFired++;menuSwarm.heroShotsFired++;
  menuSwarm.shots.push({x:tx+mn.atkDx*26,y:ty-52*VIEW,
   sx:tx+mn.atkDx*26,sy:ty-52*VIEW,t:0,target:best,
   def:mn.def,source:"hero",melee:melee,
   dur:clamp(dd/(melee?640:580),0.2,0.85)});
 }
 write=0;
 for(let i=0;i<menuSwarm.shots.length;i++){
  const sh=menuSwarm.shots[i],target=sh.target;
  if(!target||target.deadT>0)continue;
  sh.t+=dt;
  const k=clamp(sh.t/sh.dur,0,1);
  sh.x=lerp(sh.sx,target.x,k);
  sh.y=lerp(sh.sy,target.y-16,k)-Math.sin(k*Math.PI)*34;
  if(k>=1){damageMenuMonster(target,sh.source);continue}
  menuSwarm.shots[write++]=sh;
 }
 menuSwarm.shots.length=write;
 /* Vàng/EXP rớt tại chỗ chết, nảy trên mặt đất một nhịp rồi
    tự bay theo đường cong vào Lâu Đài. Chỉ khi tới nơi mới
    biến mất và ghi nhận ở bộ đếm hiển thị của cảnh chờ. */
 write=0;
 /* vàng/EXP bay vào đúng cổng chính của hình thái Lâu Đài
    hiện tại (0.1.99), không neo cứng một mốc cho mọi cấp */
 const dropTx=menuSwarm.castleX,
  dropTy=menuSwarm.castleY+castleDrawSize().dropOff*VIEW;
 for(let i=0;i<menuSwarm.drops.length;i++){
  const d=menuSwarm.drops[i];d.age+=dt;
  if(d.state==="ground"){
   if(d.age<0.34){
    d.vy+=620*dt;d.x+=d.vx*dt;d.y+=d.vy*dt;
    if(d.y>d.groundY-10){d.y=d.groundY-10;d.vy*=-0.32;d.vx*=0.55}
   }else{
    d.x=lerp(d.x,d.groundX,Math.min(1,dt*9));
    d.y=lerp(d.y,d.groundY-10,Math.min(1,dt*9));
   }
   if(d.age>=d.wait){
    d.state="fly";d.t=0;d.sx=d.x;d.sy=d.y;d.tx=dropTx;d.ty=dropTy;
    const dist=Math.hypot(dropTx-d.x,dropTy-d.y);
    d.dur=clamp(dist/560,0.55,1.55);
    const bend=clamp(dist*0.24,42,170)*(Math.random()<0.5?-1:1);
    const nx=dist>0?-(dropTy-d.y)/dist:0;
    const ny=dist>0?(dropTx-d.x)/dist:0;
    d.cx=(d.sx+dropTx)/2+nx*bend;
    d.cy=Math.min(d.sy,dropTy)-rand(46,104)+ny*bend*0.25;
    d.trail=[];
   }
   menuSwarm.drops[write++]=d;continue;
  }
  d.t+=dt;
  const raw=clamp(d.t/d.dur,0,1);
  const k=raw<0.5?2*raw*raw:1-Math.pow(-2*raw+2,2)/2;
  const inv=1-k;
  d.x=inv*inv*d.sx+2*inv*k*d.cx+k*k*d.tx;
  d.y=inv*inv*d.sy+2*inv*k*d.cy+k*k*d.ty;
  d.trail.push({x:d.x,y:d.y});
  if(d.trail.length>9)d.trail.shift();
  if(raw>=1){
   if(d.kind==="gold")menuSwarm.collectedGold+=d.val;
   else menuSwarm.collectedXp+=d.val;
   menuSwarm.impacts.push({x:dropTx,y:dropTy,t:0,dur:0.34,
    color:d.kind==="gold"?"#ffd94d":"#67e8f9",r:30});
   continue;
  }
  menuSwarm.drops[write++]=d;
 }
 menuSwarm.drops.length=write;
 write=0;
 for(const im of menuSwarm.impacts){
  im.t+=dt;
  if(im.t<im.dur)menuSwarm.impacts[write++]=im;
 }
 menuSwarm.impacts.length=write;
}
function drawMenuSwarm(tsec){
 const octx=menuSwarm.ctx;
 if(!octx)return;
 octx.clearRect(0,0,menuSwarm.vw,menuSwarm.vh);
 menuSwarm.monsters.sort((a,b)=>a.y-b.y);
 for(const m of menuSwarm.monsters){
  const dead=m.deadT>0;
  const alpha=clamp(m.age/0.35,0,1)*
   (dead?clamp(m.deadT/0.55,0,1):
    m.retiring?clamp(m.fadeT/0.45,0,1)*0.97:0.97);
  const bob=Math.sin(tsec*7+m.phase)*1.5;
  const x=m.x+Math.sin(tsec*2.2+m.phase)*3,y=m.y+bob;
  /* bóng một lớp cho bầy đông: nhẹ hơn bóng hai lớp trong
     trận, vẫn neo đúng chân từng con */
  shadowEllipse(x,m.y+2,m.shadowW,m.shadowW*0.28,
   0.24*alpha,octx);
  const squash=dead?0.45:
   1+(m.hitT>0?-0.18:0)+Math.sin(tsec*7+m.phase)*0.02;
  octx.save();
  octx.translate(x,y);
  octx.scale(1+(1-squash)*0.35,squash);
  octx.translate(-x,-y);
  drawChar(m.def.id,x,y,{ctx:octx,scale:m.scale,anim:"run",
   flip:m.flip,phase:m.phase,t:tsec,variant:m.variant,
   alpha:alpha,fall:dead?1-m.deadT/0.55:0});
  octx.restore();
 }
 /* vật phẩm rớt vẽ trên quái: vàng là đồng xu, EXP là tinh
    thể xanh, cùng ngôn ngữ hình với vàng/EXP trong trận */
 for(const d of menuSwarm.drops){
  if(d.trail&&d.trail.length){
   octx.save();
   d.trail.forEach((t,i)=>{
    const f=(i+1)/d.trail.length;
    octx.globalAlpha=0.10+0.34*f;
    octx.fillStyle=d.kind==="gold"?"#ffd94d":"#67e8f9";
    octx.beginPath();octx.arc(t.x,t.y,2+5*f,0,7);octx.fill();
   });
   octx.restore();
  }
  const bob=d.state==="ground"&&d.age>=0.34?
   Math.sin(tsec*5+d.phase)*2.5:0;
  const x=d.x,y=d.y+bob;
  octx.save();
  const glow=octx.createRadialGradient(x,y,1,x,y,24);
  glow.addColorStop(0,d.kind==="gold"?
   "rgba(255,220,80,.78)":"rgba(90,230,255,.78)");
  glow.addColorStop(1,"rgba(255,255,255,0)");
  octx.fillStyle=glow;octx.beginPath();
  octx.arc(x,y,24,0,7);octx.fill();
  if(d.state==="ground"){
   octx.fillStyle="rgba(0,0,0,.24)";
   octx.beginPath();
   octx.ellipse(d.groundX,d.groundY+2,12,3.6,0,0,7);octx.fill();
  }
  if(d.kind==="gold"){
   octx.fillStyle="#ffc93c";octx.strokeStyle="#8a5a00";
   octx.lineWidth=2.4;octx.beginPath();
   octx.arc(x,y,10.5,0,7);octx.fill();octx.stroke();
   octx.fillStyle="#ffe27a";octx.beginPath();
   octx.arc(x-3,y-4,3.8,0,7);octx.fill();
   octx.strokeStyle="rgba(138,90,0,.72)";octx.lineWidth=1.5;
   octx.beginPath();octx.arc(x,y,6.2,0,7);octx.stroke();
  }else{
   octx.fillStyle="#35d6ff";octx.strokeStyle="#075985";
   octx.lineWidth=2.4;octx.beginPath();
   octx.moveTo(x,y-14);octx.lineTo(x+9.5,y);
   octx.lineTo(x,y+13);octx.lineTo(x-9.5,y);
   octx.closePath();octx.fill();octx.stroke();
   octx.fillStyle="rgba(255,255,255,.88)";octx.beginPath();
   octx.moveTo(x,y-14);octx.lineTo(x+4.5,y-1);
   octx.lineTo(x-4,y-1);octx.closePath();octx.fill();
  }
  octx.font="800 11px 'Libertinus Sans',sans-serif";
  octx.textAlign="center";octx.textBaseline="middle";
  octx.lineWidth=3;octx.strokeStyle="rgba(0,0,0,.62)";
  const label="+"+d.val;
  octx.strokeText(label,x,y-20);
  octx.fillStyle=d.kind==="gold"?"#ffe27a":"#a5f3fc";
  octx.fillText(label,x,y-20);
  octx.restore();
 }
 for(const im of menuSwarm.impacts){
  const k=clamp(im.t/im.dur,0,1);
  octx.save();octx.globalAlpha=1-k;
  octx.strokeStyle=im.color;octx.lineWidth=3-k*1.6;
  octx.beginPath();octx.arc(im.x,im.y,6+im.r*k,0,7);octx.stroke();
  octx.fillStyle=im.color;
  for(let i=0;i<6;i++){
   const a=i*Math.PI/3+im.r;
   octx.beginPath();
   octx.arc(im.x+Math.cos(a)*(8+im.r*k),
    im.y+Math.sin(a)*(8+im.r*k),2.2,0,7);octx.fill();
  }
  octx.restore();
 }
 /* đạn thật của từng tháp: màu theo nguyên tố tháp, vệt bay
    hướng về mục tiêu, chạm quái mới gây sát thương ở trên */
 const shotColors={fire:"#ff7a3c",ice:"#7dd3fc",
  lightning:"#c77dff",nature:"#7ee787",shadow:"#b45cff",
  holy:"#ffe27a",arcane:"#f0abfc",wind:"#a5f3fc"};
 for(const sh of menuSwarm.shots){
  const color=(sh.def&&sh.def.evo&&sh.def.evo.color)||
   shotColors[sh.def&&sh.def.el]||"#ffd94d";
  const dx=sh.target.x-sh.x,dy=(sh.target.y-16)-sh.y;
  const dd=Math.hypot(dx,dy)||1,ux=dx/dd,uy=dy/dd;
  if(sh.melee){
   /* lưỡi chém cận chiến của Tướng: vòng cung sáng quay
      theo hướng bay, vệt mờ phía sau */
   const a=Math.atan2(uy,ux);
   octx.save();octx.lineCap="round";
   octx.globalAlpha=0.35;octx.strokeStyle=color;
   octx.lineWidth=9;octx.beginPath();
   octx.arc(sh.x-ux*14,sh.y-uy*14,17,a-1.15,a+1.15);
   octx.stroke();
   octx.globalAlpha=0.97;octx.strokeStyle="#ffffff";
   octx.lineWidth=4.5;octx.beginPath();
   octx.arc(sh.x,sh.y,18,a-1.2,a+1.2);octx.stroke();
   octx.strokeStyle=color;octx.lineWidth=2.2;
   octx.beginPath();
   octx.arc(sh.x,sh.y,21.5,a-1.05,a+1.05);octx.stroke();
   octx.restore();continue;
  }
  octx.save();octx.lineCap="round";
  octx.strokeStyle=color;octx.globalAlpha=0.42;octx.lineWidth=7;
  octx.beginPath();octx.moveTo(sh.x-ux*24,sh.y-uy*24);
  octx.lineTo(sh.x,sh.y);octx.stroke();
  octx.globalAlpha=0.96;octx.lineWidth=3;
  octx.beginPath();octx.moveTo(sh.x-ux*17,sh.y-uy*17);
  octx.lineTo(sh.x+ux*5,sh.y+uy*5);octx.stroke();
  octx.fillStyle="#fff7d6";octx.beginPath();
  octx.arc(sh.x,sh.y,sh.def&&sh.def.id==="cannon"?6.5:5,0,7);
  octx.fill();octx.strokeStyle=color;octx.lineWidth=2;octx.stroke();
  octx.restore();
 }
}
/* ----- VÒNG TẦM BẮN KHI TẠM DỪNG (0.1.32) -----
   Pause để xem thông tin là thấy ngay tầm bắn của MỌI tháp phụ
   (vòng xanh dương, bán kính đúng towerRange theo cấp) và MỌI
   Tướng còn sống (vòng xanh lá, bán kính đúng def.range).
   Rê chuột / chạm vào đơn vị nào thì vòng của đơn vị đó nổi
   bật: viền trắng + màu dày, nền đậm hơn, các vòng còn lại mờ
   đi. Lâu đài chỉ hiện vòng cung khi đang xem lâu đài.
   Tháp Hồi Phục tầm toàn bản đồ: không vẽ vòng khổng lồ che
   màn hình, đang xem nó thì viền sáng quanh mép bản đồ. */
function drawPauseRanges(tsec){
 if(!G||G.state!=="paused")return;
 const hover=(typeof pauseRangeHover!=="undefined")?pauseRangeHover:null;
 const rings=[];
 for(const id in G.towers){
  const t=G.towers[id],r=towerRange(t);
  if(r<900)rings.push({kind:"tower",id:id,x:t.x,y:t.y,r:r});
 }
 for(const id in G.minions){
  const mn=G.minions[id];
  if(mn.alive)rings.push({kind:"minion",id:id,x:mn.x,y:mn.y,r:minionRange(mn)});
 }
 if(hover&&hover.kind==="castle")
  rings.push({kind:"castle",id:"castle",x:CX,y:CY,r:hover.r});
 const isHover=ring=>!!hover&&hover.kind===ring.kind&&hover.id===ring.id;
 const paint=(ring,hot)=>{
  const rgb=ring.kind==="minion"?"74,222,128":
   ring.kind==="castle"?"255,201,60":"56,189,248";
  ctx.save();
  ctx.fillStyle="rgba("+rgb+","+(hot?0.14:hover?0.028:0.07)+")";
  ctx.beginPath();ctx.arc(ring.x,ring.y,ring.r,0,7);ctx.fill();
  if(hot){
   ctx.strokeStyle="rgba(255,255,255,.95)";ctx.lineWidth=5.5;
   ctx.setLineDash([16,9]);ctx.lineDashOffset=-tsec*36;
   ctx.beginPath();ctx.arc(ring.x,ring.y,ring.r,0,7);ctx.stroke();
   ctx.strokeStyle="rgba("+rgb+",1)";ctx.lineWidth=2.6;
   ctx.beginPath();ctx.arc(ring.x,ring.y,ring.r,0,7);ctx.stroke();
   ctx.setLineDash([]);
   ctx.fillStyle="rgba(255,255,255,.95)";
   ctx.beginPath();ctx.arc(ring.x,ring.y,4,0,7);ctx.fill();
  }else{
   ctx.strokeStyle="rgba("+rgb+","+(hover?0.34:0.82)+")";
   ctx.lineWidth=2.4;ctx.setLineDash([10,7]);
   ctx.lineDashOffset=-tsec*22;
   ctx.beginPath();ctx.arc(ring.x,ring.y,ring.r,0,7);ctx.stroke();
   ctx.setLineDash([]);
  }
  ctx.restore();
 };
 rings.forEach(ring=>{if(!isHover(ring))paint(ring,false)});
 rings.forEach(ring=>{if(isHover(ring))paint(ring,true)});
 /* tháp tầm toàn bản đồ đang được xem: viền quanh mép màn hình */
 if(hover&&hover.r>=900){
  ctx.save();
  ctx.fillStyle="rgba(74,222,128,.05)";ctx.fillRect(0,0,W,H);
  ctx.strokeStyle="rgba(255,255,255,.95)";ctx.lineWidth=5.5;
  ctx.setLineDash([18,10]);ctx.lineDashOffset=-tsec*36;
  ctx.strokeRect(7,7,W-14,H-14);
  ctx.strokeStyle="rgba(74,222,128,1)";ctx.lineWidth=2.6;
  ctx.strokeRect(7,7,W-14,H-14);
  ctx.restore();
 }
}

/* ----- TRANG KIỂM CHỨNG LỘT XÁC / RƯƠNG (0.1.36) -----
   Mở game với ?lotxac=tru (tháp) · ?lotxac=tuong (Tướng) ·
   ?lotxac=ruong (rương 5 cấp bậc) · ?lotxac=bay (bẫy 5 cấp)
   · ?lotxac=tuong1/tuong5/tuong10 (3 ảnh riêng đủ 10 Tướng)
   để chụp ảnh trước/sau:
   mỗi đơn vị một hàng, ba cột Lv4 (trước) · Lv5 lột xác ·
   Lv10 lột xác, vẽ bằng đúng hàm vẽ trong trận. */
const EVO_GALLERY=(()=>{try{
 return new URLSearchParams(location.search).get("lotxac")||"";
}catch(e){return ""}})();
if(EVO_GALLERY&&document.body)document.body.classList.add("evo-gallery");
function drawEvoGallery(tsec){
 const g=ctx.createLinearGradient(0,0,0,H);
 g.addColorStop(0,"#17301f");g.addColorStop(1,"#0d1f14");
 ctx.fillStyle=g;ctx.fillRect(0,0,W,H);
 ctx.textAlign="center";ctx.textBaseline="middle";
 if(EVO_GALLERY==="bay"){
  /* kiểm chứng bẫy 0.1.37: 5 cấp 5 hình dạng, cung dừng trước
     hai vạch mép đường, chừa khoảng trống rõ ở hai đầu */
  ctx.fillStyle="#ffe9a8";
  ctx.font="800 34px 'UVNChimBienNguyeZ0171','Libertinus Sans',serif";
  ctx.fillText("Bẫy giữa hai đường — hình dạng theo cấp",W/2,46);
  ctx.font="700 19px 'Libertinus Sans',sans-serif";
  ctx.fillStyle="#cfe8d4";
  ctx.fillText("Hai đầu cung dừng trước mép đường, chừa khoảng trống",W/2,78);
  const rows=[["Lv1 · dải đơn","ice"],["Lv2 · hai ray + thanh nối","fire"],
   ["Lv3 · răng cưa","poison"],["Lv4 · phiến ghép có khe","lightning"],
   ["Lv5 · vương miện + ngọc","light"]];
  const top=104,rowH=(H-top-12)/5;
  rows.forEach((row,i)=>{
   const lv=i+1,def=trapTypeDef(row[1]);
   const cy=top+rowH*i+rowH*0.94,cx=W/2;
   const r=Math.min(210,W*0.34,rowH*1.55);
   const band=trapBandFor(lv);
   const span={a0:-Math.PI*0.80,a1:-Math.PI*0.20,band:band,r:r,
    innerR:r-band/2,outerR:r+band/2};
   /* vạch mép đường hai bên + vùng khoảng trống */
   ctx.save();
   ctx.strokeStyle="rgba(255,255,255,.75)";ctx.lineWidth=2.5;
   ctx.setLineDash([8,7]);
   [span.a0,span.a1].forEach(a=>{
    const ex=cx+Math.cos(a)*(r+34);
    ctx.beginPath();ctx.moveTo(ex,top+rowH*i+8);
    ctx.lineTo(ex,top+rowH*(i+1)-6);ctx.stroke();
   });
   ctx.setLineDash([]);
   ctx.strokeStyle="rgba(255,255,255,.14)";ctx.lineWidth=1;
   ctx.beginPath();ctx.moveTo(12,top+rowH*(i+1));
   ctx.lineTo(W-12,top+rowH*(i+1));ctx.stroke();
   ctx.restore();
   ctx.save();ctx.lineCap="butt";
   drawTrapShapeAt(cx,cy,def,lv,span,0.94,10,1);
   ctx.restore();
   ctx.textAlign="left";ctx.fillStyle="#ffffff";
   ctx.font="800 23px 'UVNChimBienNguyeZ0171','Libertinus Sans',serif";
   ctx.fillText(row[0],22,top+rowH*i+30);
   ctx.fillStyle=def.color;
   ctx.font="700 18px 'Libertinus Sans',sans-serif";
   ctx.fillText("Bẫy "+def.name,22,top+rowH*i+56);
   ctx.textAlign="center";
  });
  return;
 }
 if(EVO_GALLERY==="ruong"){
  ctx.fillStyle="#ffe9a8";
  ctx.font="800 40px 'UVNChimBienNguyeZ0171','Libertinus Sans',serif";
  ctx.fillText("Rương ghi cấp bậc — hiệu ứng riêng từng bậc",W/2,58);
  const names=["Thường","Hiếm","Sử thi","Huyền thoại","Thần thoại"];
  names.forEach((name,i)=>{
   const cx=W*(i+0.5)/5,cy=H*0.52;
   ctx.save();ctx.translate(cx,cy);ctx.scale(1.5,1.5);
   ctx.translate(-cx,-cy);
   drawMapChest({tier:i+1,tierName:name,x:cx,y:cy,hp:100,maxHp:100,
    life:50,wob:i*1.3,flash:0},tsec);
   ctx.restore();
  });
  return;
 }
 /* 3 ảnh riêng từng mốc Tướng (0.1.40): ?lotxac=tuong1 ·
    tuong5 · tuong10 — đủ 10 Tướng một ảnh, lưới 5x2, vẽ bằng
    đúng drawChar + drawMinionStageFx trong trận, kích thước
    theo đúng minionScale từng cấp (Lv1 nhỏ, Lv5 lột xác I to
    hơn, Lv10 lột xác II to vượt trội), tên từng Tướng dưới
    chân; Lv10 ghi thêm tên tiến hoá. */
 const soloLv=EVO_GALLERY==="tuong1"?1:EVO_GALLERY==="tuong5"?5:
  EVO_GALLERY==="tuong10"?10:0;
 if(soloLv){
  ctx.fillStyle=soloLv===10?"#ffd94d":soloLv===5?"#7dffb0":"#ffe9a8";
  ctx.font="800 54px 'UVNChimBienNguyeZ0171','Libertinus Sans',serif";
  ctx.fillText("10 Tướng · Lv"+soloLv+
   (soloLv===5?" — Lột xác I":soloLv===10?" — Lột xác II":""),W/2,58);
  const top=100,cellW=W/5,cellH=(H-top-10)/2;
  MINIONS.forEach((def,i)=>{
   const cx=cellW*((i%5)+0.5),row=Math.floor(i/5);
   const y0=top+row*cellH,baseY=y0+cellH-104;
   ctx.strokeStyle="rgba(255,255,255,.13)";ctx.lineWidth=1;
   ctx.beginPath();ctx.moveTo(cellW*(i%5)+14,y0+cellH);
   ctx.lineTo(cellW*(i%5+1)-14,y0+cellH);ctx.stroke();
   const zoom=cellW/235;
   const sc=minionScale(def.id,soloLv)*zoom;
   const bob=def.behavior==="dragon"?Math.sin(tsec*3.2+i)*5*zoom-16*zoom:0;
   const mn={def:def,level:soloLv,x:cx,y:baseY};
   drawMinionStageFx(mn,cx,baseY+bob,sc,tsec,null);
   shadow(cx,baseY+2,20*(sc/0.44),0.28);
   drawAuraRing(cx,baseY+4,38*(sc/0.46),
    rarityAuraColor(def,tsec),tsec,soloLv>=5);
   drawChar(def.id,cx,baseY+bob,{scale:sc,anim:"idle",t:tsec,phase:i,level:soloLv});
   ctx.fillStyle="#ffffff";
   ctx.font="800 34px 'UVNChimBienNguyeZ0171','Libertinus Sans',serif";
   ctx.fillText(def.name,cx,baseY+58);
   ctx.fillStyle=unitElementColor(def);
   ctx.font="700 23px 'Libertinus Sans',sans-serif";
   ctx.fillText(unitTier(def).name+
    (soloLv===10&&def.evo?" · "+def.evo.name:"")+" · Lv"+soloLv,
    cx,baseY+90);
  });
  return;
 }
 const isTower=EVO_GALLERY!=="tuong";
 const defs=isTower?TOWERS:MINIONS;
 ctx.fillStyle="#ffe9a8";
 ctx.font="800 38px 'UVNChimBienNguyeZ0171','Libertinus Sans',serif";
 ctx.fillText(isTower?"Tháp lột xác Lv5 / Lv10 — trước và sau"
  :"Tướng lột xác Lv5 / Lv10 — trước và sau",W/2,44);
 const nameW=Math.min(300,W*0.19),cellW=(W-nameW-30)/3;
 const top=124,rowH=(H-top-16)/defs.length;
 const cols=[["Lv4 · trước",4],["Lv5 · LỘT XÁC",5],["Lv10 · LỘT XÁC",10]];
 ctx.font="800 24px 'UVNChimBienNguyeZ0171','Libertinus Sans',serif";
 cols.forEach((c,i)=>{
  ctx.fillStyle=i===0?"#cfd6dd":i===1?"#7dffb0":"#ffd94d";
  ctx.fillText(c[0],nameW+cellW*(i+0.5),top-24);
 });
 defs.forEach((def,r)=>{
  const y0=top+r*rowH,baseY=y0+rowH-26;
  ctx.strokeStyle="rgba(255,255,255,.14)";ctx.lineWidth=1;
  ctx.beginPath();ctx.moveTo(12,y0+rowH);ctx.lineTo(W-12,y0+rowH);ctx.stroke();
  ctx.textAlign="left";
  ctx.fillStyle="#ffffff";
  ctx.font="800 25px 'UVNChimBienNguyeZ0171','Libertinus Sans',serif";
  ctx.fillText(def.name,22,y0+rowH/2-16);
  ctx.fillStyle=unitElementColor(def);
  ctx.font="700 19px 'Libertinus Sans',sans-serif";
  ctx.fillText(unitTier(def).name+(def.evo?" · "+def.evo.name:""),
   22,y0+rowH/2+18);
  ctx.textAlign="center";
  cols.forEach((c,i)=>{
   const cx=nameW+cellW*(i+0.5),lv=c[1];
   if(isTower){
    drawTower({def:def,level:lv,flash:0,hp:100,maxHp:100,shield:0,
     x:cx,y:baseY-40},cx,baseY-40,tsec);
   }else{
    const mn={def:def,level:lv,x:cx,y:baseY};
    const s=minionScale(def.id,lv)*0.94;
    const bob=def.behavior==="dragon"?Math.sin(tsec*3.2)*5-16:0;
    drawMinionStageFx(mn,cx,baseY+bob,s,tsec,null);
    shadow(cx,baseY+2,20*(s/0.44),0.28);
    drawAuraRing(cx,baseY+4,38*(s/0.46),
     rarityAuraColor(def,tsec),tsec,lv>=5);
    drawChar(def.id,cx,baseY+bob,{scale:s,anim:"idle",t:tsec,phase:r,level:lv});
   }
  });
 });
}

/* ----- HÌNH DẠNG BẪY THEO CẤP (0.1.37) -----
   Hàm vẽ dùng chung cho trận thật và trang kiểm chứng
   ?lotxac=bay: mỗi cấp một dáng khác hẳn, nằm trong đúng cung
   span giữa hai đường, hai đầu dừng trước khoảng trống mép
   đường. cx,cy là tâm vòng sân. */
function trapArcBand(cx,cy,r,width,color,alpha,a0,a1,blur){
 ctx.beginPath();ctx.ellipse(cx,cy,r,r,0,a0,a1);
 ctx.strokeStyle=color;ctx.globalAlpha=alpha;ctx.lineWidth=width;
 ctx.shadowColor=blur?color:"transparent";ctx.shadowBlur=blur||0;
 ctx.stroke();ctx.shadowBlur=0;ctx.globalAlpha=1;
}
/* răng tam giác dọc cung, mũi hướng ra mép sân */
function trapArcTeeth(cx,cy,count,rBase,rTip,span,color,dark,alpha){
 const slice=(span.a1-span.a0)/count;
 ctx.save();ctx.globalAlpha=alpha;
 ctx.fillStyle=color;ctx.strokeStyle=dark;ctx.lineWidth=2;
 ctx.lineJoin="round";
 for(let k=0;k<count;k++){
  const a=span.a0+slice*(k+0.5),da=slice*0.36;
  ctx.beginPath();
  ctx.moveTo(cx+Math.cos(a-da)*rBase,cy+Math.sin(a-da)*rBase);
  ctx.lineTo(cx+Math.cos(a)*rTip,cy+Math.sin(a)*rTip);
  ctx.lineTo(cx+Math.cos(a+da)*rBase,cy+Math.sin(a+da)*rBase);
  ctx.closePath();ctx.fill();ctx.stroke();
 }
 ctx.restore();
}
/* phiến ghép: cung cắt thành từng đoạn có khe hở đều nhau */
function trapArcPlates(cx,cy,count,r,width,span,color,alpha,blur){
 const slice=(span.a1-span.a0)/count;
 for(let k=0;k<count;k++)
  trapArcBand(cx,cy,r,width,color,alpha,
   span.a0+slice*k+slice*0.09,
   span.a0+slice*(k+1)-slice*0.09,blur);
}
function trapDiamondAt(cx,cy,a,r,size,fill,dark,alpha){
 ctx.save();ctx.globalAlpha=alpha;
 ctx.translate(cx+Math.cos(a)*r,cy+Math.sin(a)*r);
 ctx.rotate(Math.PI/4);
 ctx.fillStyle=fill;ctx.strokeStyle=dark;ctx.lineWidth=1.6;
 const q=size/1.42;
 ctx.fillRect(-q,-q,size*1.42,size*1.42);
 ctx.strokeRect(-q,-q,size*1.42,size*1.42);
 ctx.restore();
}
/* HÌNH DẠNG BẪY THEO CẤP: mỗi cấp một dáng khác hẳn, không
   chỉ dày thêm. Mọi dáng đều nằm trong đúng cung span giữa
   hai đường, hai đầu phẳng dừng trước khoảng trống mép đường. */
function drawTrapShapeAt(cx,cy,def,lv,span,pulse,glow,alpha){
 const arcBand=(r,w,c,a,a0,a1,bl)=>trapArcBand(cx,cy,r,w,c,a,a0,a1,bl);
 const band=span.band,r=span.r;
 const A=v=>Math.min(1,v*alpha);
 if(lv<=1){
  /* cấp 1: một dải đơn mỏng, lõi sáng mảnh */
  arcBand(r,band+4,def.dark,A(0.92),span.a0,span.a1,0);
  arcBand(r,band-3,def.color,A(pulse),span.a0,span.a1,glow);
  arcBand(r,3,"rgba(255,255,255,.85)",A(0.4),span.a0,span.a1,0);
 }else if(lv===2){
  /* cấp 2: hai ray song song, khe hở giữa, thanh nối ngang */
  const rOut=r+band*0.28,rIn=r-band*0.28;
  arcBand(rOut,11,def.dark,A(0.92),span.a0,span.a1,0);
  arcBand(rIn,10,def.dark,A(0.92),span.a0,span.a1,0);
  arcBand(rOut,7.5,def.color,A(pulse),span.a0,span.a1,glow);
  arcBand(rIn,6.5,def.color,A(pulse),span.a0,span.a1,glow);
  ctx.save();ctx.globalAlpha=A(0.95);
  ctx.strokeStyle=def.dark;ctx.lineWidth=4.5;ctx.lineCap="butt";
  const rungs=9;
  for(let k=0;k<rungs;k++){
   const a=span.a0+(span.a1-span.a0)*(k+0.5)/rungs;
   ctx.beginPath();
   ctx.moveTo(cx+Math.cos(a)*rIn,cy+Math.sin(a)*rIn);
   ctx.lineTo(cx+Math.cos(a)*rOut,cy+Math.sin(a)*rOut);
   ctx.stroke();
  }
  ctx.restore();
 }else if(lv===3){
  /* cấp 3: thân cung lùi vào trong + răng cưa ra mép sân */
  arcBand(r-4,band-4,def.dark,A(0.92),span.a0,span.a1,0);
  arcBand(r-4,band-8,def.color,A(pulse),span.a0,span.a1,glow);
  trapArcTeeth(cx,cy,13,r+1,span.outerR+1,span,def.color,def.dark,A(0.97));
  arcBand(span.innerR+3.5,4,"rgba(255,255,255,.85)",
   A(0.55),span.a0,span.a1,0);
 }else if(lv===4){
  /* cấp 4: phiến ghép từng đoạn có khe + ray trong liền */
  trapArcPlates(cx,cy,7,r,band+5,span,def.dark,A(0.92),0);
  trapArcPlates(cx,cy,7,r,band,span,def.color,A(pulse),glow);
  arcBand(span.innerR+3.5,5,def.dark,A(0.9),span.a0,span.a1,0);
  arcBand(span.innerR+3.5,2.6,"rgba(255,255,255,.9)",
   A(0.7),span.a0,span.a1,0);
  for(let k=0;k<7;k++){
   const a=span.a0+(span.a1-span.a0)*(k+0.5)/7;
   trapDiamondAt(cx,cy,a,r,5.2,"#ffe9a8",def.dark,A(1));
  }
 }else{
  /* cấp 5: vương miện răng lớn + lõi sáng + ngọc kim cương */
  arcBand(r-2,band+3,def.dark,A(0.94),span.a0,span.a1,0);
  arcBand(r-2,band-3,def.color,A(pulse),span.a0,span.a1,glow);
  trapArcTeeth(cx,cy,11,r+3,span.outerR+4,span,def.color,def.dark,A(0.98));
  arcBand(r-2,Math.max(5,band*0.34),"rgba(255,255,255,.9)",
   A(0.72),span.a0,span.a1,0);
  arcBand(span.innerR+3,4,"#ffe9a8",A(0.95),span.a0,span.a1,0);
  for(let k=0;k<6;k++){
   const a=span.a0+(span.a1-span.a0)*(k+0.5)/6;
   trapDiamondAt(cx,cy,a,r-2,7.4,"#fff3c4",def.dark,A(1));
  }
 }
}

function render(dt){
 ctx.clearRect(0,0,W,H);
 const now=performance.now(),tsec=now/1000;
 if(EVO_GALLERY){drawEvoGallery(tsec);return}
 let shakeX=0,shakeY=0;
 if(G&&G.shake>0){if(graphicsLevel().shake){shakeX=rand(-G.shake,G.shake);shakeY=rand(-G.shake,G.shake)}G.shake*=Math.pow(0.001,dt);if(G.shake<0.2)G.shake=0}
 ctx.save();ctx.translate(shakeX,shakeY);
 if(screen==="menu"||!G){
  const cx=W>820?CX+215:CX,cy=CY;
  if(fieldMenu)ctx.drawImage(fieldMenu.canvas,0,0,W,H);
  drawFx(ctx,0);
  const ents=[];
  decorMenu.forEach(d=>ents.push({y:d.y,kind:"decor",o:d}));
  ents.push({y:cy+castleDrawSize().baseOff,kind:"main"});
  const towerLevels=menuTowerLevels(),minionLevels=menuMinionLevels();
  MENU_TOWERS.forEach((id,i)=>{
   const p=menuTowerPos(cx,cy,i),tw=MENU_TOWER_STATE[i];
   tw.x=p.x;tw.y=p.y;tw.level=towerLevels[i];
   ents.push({y:p.y+34,kind:"tower",o:tw});
  });
  MENU_MINIONS.forEach((id,i)=>{
   const a=0.5+i*(Math.PI*2/6),r=clamp(Math.min(W,H)*0.235,84,190)+62;
   const mn=MENU_MINION_STATE[i];
   mn.x=cx+Math.cos(a)*r;mn.y=cy+Math.sin(a)*r*0.85;
   mn.level=minionLevels[i];
   if(!mn.menuTarget)mn.flip=Math.cos(a)<0;
   ents.push({y:mn.y,kind:"demo",o:mn});
  });
  ents.sort((a,b)=>a.y-b.y);
  for(const e of ents){
   if(e.kind==="decor")drawDecor(e.o);
   else if(e.kind==="main")drawCastle(cx,cy,0);
   else if(e.kind==="tower")drawTower(e.o,e.o.x,e.o.y,tsec);
   else{const d=e.o,bob=d.id==="dragon"?Math.sin(tsec*3+d.ph)*6-14:0;
    const dDef=MINIONS.find(m=>m.id===d.id);
    const aura=typeof rarityAuraColor==="function"?
     rarityAuraColor(dDef,tsec):"#f1f5f9";
    /* Tướng menu đúng bậc theo vàng tích lũy: kích thước +
       hào quang lột xác cấp 5/10 như trong trận */
    /* menu thu nhẹ bậc 2/3 (x0,92/x0,74) để 6 Tướng không
       đè kín 4 tháp quanh Lâu Đài; trong trận giữ nguyên
       kích thước lột xác thật */
    const dScale=minionScale(d.id,d.level)*
     (d.level>=10?0.74:d.level>=5?0.92:1);
    drawMinionStageFx({def:dDef,level:d.level},d.x,d.y+bob,
     dScale,tsec,null);
    shadow(d.x,d.y+2,(d.id==="dragon"?20:17)*(dScale/0.46),0.26);
    drawAuraRing(d.x,d.y+4,38*(dScale/0.46),aura,tsec,d.level>=5);
    /* Tướng chờ đánh thật (0.1.97): đang ra đòn thì chạy
       animation attack đúng tiến trình và lao người về
       phía mục tiêu, hết đòn mới về idle */
    const atkProg=d.atkT>0?1-d.atkT/d.atkDur:-1;
    const lunge=atkProg>=0?Math.sin(atkProg*Math.PI)*13:0;
    drawChar(d.id,d.x+(d.atkDx||0)*lunge,
     d.y+bob+(d.atkDy||0)*lunge*0.45,
     {scale:dScale,outline:"#ffffff",level:d.level,
     anim:atkProg>=0?"attack":"idle",
     prog:atkProg>=0?atkProg:0,
     flip:d.flip,t:tsec,phase:d.ph,dir:d.flip?1:3,
     angle:d.flip?Math.PI:0});}
  }
  updateMenuSwarm(dt,cx,cy,now);drawMenuSwarm(tsec);
  /* vết chém chữ thập Sát Thủ Lv10 + vòng skill Tướng */
 if(G&&G.slashFx)for(const f of G.slashFx){
  const pr=clamp(f.t/f.dur,0,1),fade=1-pr;
  ctx.save();ctx.lineCap="round";
  if(f.kind==="cross"){
   const grow=0.55+0.45*Math.min(1,pr*2.2);
   const cx=(f.x+f.x2)/2,cy=(f.y+f.y2)/2;
   const line=(x1,y1,x2,y2,w,col)=>{
    ctx.strokeStyle=col;ctx.lineWidth=w;ctx.beginPath();
    ctx.moveTo(cx+(x1-cx)*grow,cy+(y1-cy)*grow);
    ctx.lineTo(cx+(x2-cx)*grow,cy+(y2-cy)*grow);ctx.stroke();
   };
   ctx.globalAlpha=0.95*fade+0.05;
   line(f.x,f.y,f.x2,f.y2,17,"rgba(150,60,255,.55)");
   line(f.x3,f.y3,f.x4,f.y4,17,"rgba(150,60,255,.55)");
   line(f.x,f.y,f.x2,f.y2,8,"rgba(230,200,255,.95)");
   line(f.x3,f.y3,f.x4,f.y4,8,"rgba(230,200,255,.95)");
   line(f.x,f.y,f.x2,f.y2,3,"#ffffff");
   line(f.x3,f.y3,f.x4,f.y4,3,"#ffffff");
  }else if(f.kind==="ring"){
   ctx.globalAlpha=0.85*fade;
   ctx.strokeStyle=f.color||"#ffffff";ctx.lineWidth=6-3*pr;
   ctx.beginPath();
   ctx.ellipse(f.x,f.y,f.r*(0.35+0.65*pr),
    f.r*(0.35+0.65*pr)*0.62,0,0,7);ctx.stroke();
   ctx.strokeStyle="rgba(255,255,255,.8)";ctx.lineWidth=2.2;
   ctx.beginPath();
   ctx.ellipse(f.x,f.y,f.r*(0.30+0.65*pr),
    f.r*(0.30+0.65*pr)*0.62,0,0,7);ctx.stroke();
  }
  ctx.restore();
 }
 drawFx(ctx,1);drawFx(ctx,2);drawFx(ctx,3);
  menuFxTimer-=dt;
  if(menuFxTimer<=0&&PV.ready){
   menuFxTimer=graphicsKey()==="potato"?1.8:0.85;
   const pools=["ambient","ambient","nature","emotes","holy"];
   fxPool(pick(pools),cx+rand(-W*0.34,W*0.34),cy+rand(-H*0.36,H*0.36),
    {scale:rand(0.7,1.25),layer:pick([0,1,2]),alpha:0.8,life:rand(2,3.6)});
   if(Math.random()<0.4)fx("ambient/portal-idle",pick([46,W-46,cx]),pick([52,H-52]),{scale:1.1,layer:0,life:2.4,alpha:0.9});
  }
  ctx.restore();return;
 }
 if(fieldGame)ctx.drawImage(fieldGame.canvas,0,0,W,H);
 /* BẪY ĐÃ ĐẶT (0.1.37): đoạn cung giữa hai đường, dừng trước
    mép đường và chừa một khoảng trống, KHÔNG chiếm trọn 1/4
    vòng tròn. Hình dạng thay đổi rõ theo từng cấp: cấp 1 một
    dải đơn mỏng, cấp 2 hai ray song song có thanh nối, cấp 3
    răng cưa hướng ra ngoài, cấp 4 phiến ghép từng đoạn có khe,
    cấp 5 vương miện răng lớn + lõi sáng + ngọc kim cương.
    Họa tiết động riêng từng loại vẫn chạy trên đoạn bẫy: Lửa
    lưỡi lửa, Độc bong bóng, Băng tinh thể, Sét tia điện, Ánh
    Sáng tia sao. Không chữ, không nhãn cấp trên bản đồ.
    Cung xem trước CHỈ hiện khi đang chọn hướng đặt bẫy. */
 if(G.trapSectors&&typeof trapGeom==="function"){
  const g=trapGeom();
  const placingTrap=G.state==="placing"&&G.placing&&G.placing.trap;
  const hoverSector=placingTrap?trapSectorPick(mouse.x,mouse.y):null;
  const trapHash=n=>{const v=Math.sin(n*127.1+311.7)*43758.5453;return v-Math.floor(v)};
  const arcBand=(r,w,c,a,a0,a1,bl)=>
   trapArcBand(CX,CY,r,w,c,a,a0,a1,bl);
  const drawTrapShape=(def,lv,span,pulse,glow,alpha)=>
   drawTrapShapeAt(CX,CY,def,lv,span,pulse,glow,alpha);
  ctx.save();ctx.lineCap="butt";
  if(placingTrap){
   const def=trapTypeDef(G.placing.card.def.val);
   const gain=Math.max(1,G.placing.card.gain||1);
   for(let i=0;i<TRAP_SECTORS;i++){
    const placed=G.trapSectors[i];
    const hover=hoverSector===i;
    /* xem trước đúng cung sẽ đặt: giữa hai đường, chừa trống
       ở mép đường; hướng đang rê hiện đúng hình dạng theo cấp */
    const lv=placed&&placed.type===def.id
     ?Math.min(5,placed.level+gain):Math.min(5,gain);
    const span=trapSpan(i,lv);
    if(hover){
     drawTrapShape(def,lv,span,0.96,18,1);
     ctx.strokeStyle="rgba(255,255,255,.95)";ctx.lineWidth=2.5;
     ctx.beginPath();
     ctx.ellipse(CX,CY,span.outerR+3,span.outerR+3,0,span.a0,span.a1);
     ctx.stroke();
     ctx.beginPath();
     ctx.ellipse(CX,CY,span.innerR-3,span.innerR-3,0,span.a0,span.a1);
     ctx.stroke();
    }else if(placed){
     drawTrapShape(trapTypeDef(placed.type),placed.level,
      trapSpan(i,placed.level),0.8,0,0.55);
    }else{
     arcBand(span.r,span.band,"#ffffff",0.26,span.a0,span.a1,0);
    }
    /* vạch đầu cung: hai đầu bẫy dừng trước khoảng trống đường */
    ctx.save();
    ctx.strokeStyle=hover?"rgba(255,255,255,.95)"
     :"rgba(255,255,255,.45)";
    ctx.lineWidth=hover?3:2;
    [span.a0,span.a1].forEach(a=>{
     ctx.beginPath();
     ctx.moveTo(CX+Math.cos(a)*(span.innerR-4),
      CY+Math.sin(a)*(span.innerR-4));
     ctx.lineTo(CX+Math.cos(a)*(span.outerR+2),
      CY+Math.sin(a)*(span.outerR+2));
     ctx.stroke();
    });
    ctx.restore();
   }
  }else{
   G.trapSectors.forEach((placed,i)=>{
    if(!placed)return;
    const def=trapTypeDef(placed.type);
    const lv=clamp(placed.level||1,1,5);
    const span=trapSpan(i,lv);
    const a0=span.a0,a1=span.a1;
    const band=span.band;
    const r=span.r;
    const pulse=0.88+Math.sin(tsec*2.2+i*1.3)*0.08;
    const glow=graphicsKey()==="potato"?0:4+lv*3.5;
    /* hình dạng riêng theo cấp, nằm trong cung giữa hai đường */
    drawTrapShape(def,lv,span,pulse,glow,1);
    /* họa tiết động riêng từng loại, to/dày dần theo cấp */
    const n=Math.round(8+lv*3);
    for(let k=0;k<n;k++){
     const fr=(k+0.5)/n;
     const a=a0+(a1-a0)*fr;
     const h1=trapHash(i*97+k*13+lv),h2=trapHash(i*57+k*29);
     const rr=r+(h1-0.5)*Math.max(0,band-13);
     const px=CX+Math.cos(a)*rr,py=CY+Math.sin(a)*rr;
     if(placed.type==="fire"){
      /* lưỡi lửa cháy rõ: cao/dày theo cấp, nhấp nháy nhanh */
      const fh=(13+lv*4.5)*(0.72+0.5*Math.abs(Math.sin(tsec*9+k*1.7+i)));
      const fw=5+lv*1.7;
      ctx.save();ctx.translate(px,py);ctx.rotate(a+Math.PI/2);
      ctx.fillStyle="rgba(255,90,20,.92)";
      ctx.beginPath();
      ctx.moveTo(-fw,3);ctx.quadraticCurveTo(-fw*0.7,-fh*0.55,0,-fh);
      ctx.quadraticCurveTo(fw*0.7,-fh*0.55,fw,3);
      ctx.quadraticCurveTo(0,fh*0.16,-fw,3);ctx.fill();
      ctx.fillStyle="rgba(255,214,90,.95)";
      ctx.beginPath();
      ctx.moveTo(-fw*0.52,2);ctx.quadraticCurveTo(0,-fh*0.72,fw*0.52,2);
      ctx.quadraticCurveTo(0,fh*0.1,-fw*0.52,2);ctx.fill();
      ctx.restore();
      if(k%3===0){
       const rise=((tsec*(26+lv*7)+h2*40)%42);
       ctx.globalAlpha=Math.max(0,0.9-rise/46);
       ctx.fillStyle="#ffb02e";
       ctx.beginPath();ctx.arc(px+Math.sin(tsec*6+k)*3,py-rise,
        1.8+lv*0.45,0,7);ctx.fill();ctx.globalAlpha=1;
      }
     }else if(placed.type==="poison"){
      /* bong bóng độc sôi ùng ục: phồng lên rồi vỡ, to theo cấp */
      const cyc=(tsec*(0.55+lv*0.13)+h2)%1;
      const br=(2.6+lv*1.15)*(0.45+cyc*0.95);
      const by=py-cyc*(7+lv*2.2);
      ctx.globalAlpha=0.92-cyc*0.45;
      ctx.fillStyle="rgba(87,227,137,.55)";
      ctx.strokeStyle="#14532d";ctx.lineWidth=1.6;
      ctx.beginPath();ctx.arc(px,by,br,0,7);ctx.fill();ctx.stroke();
      ctx.fillStyle="rgba(255,255,255,.9)";
      ctx.beginPath();ctx.arc(px-br*0.34,by-br*0.36,Math.max(1,br*0.28),0,7);
      ctx.fill();ctx.globalAlpha=1;
      if(cyc>0.86){
       ctx.strokeStyle="rgba(190,255,205,.9)";ctx.lineWidth=1.8;
       ctx.beginPath();ctx.arc(px,by,br*1.5,0,7);ctx.stroke();
      }
     }else if(placed.type==="ice"){
      const sh=8+lv*3.2,sw=3.4+lv*1.1;
      ctx.save();ctx.translate(px,py);ctx.rotate(a+Math.PI/2);
      ctx.fillStyle="rgba(191,230,247,.94)";ctx.strokeStyle="#0369a1";
      ctx.lineWidth=1.5;
      ctx.beginPath();
      ctx.moveTo(-sw,3);ctx.lineTo(0,-sh);ctx.lineTo(sw,3);
      ctx.closePath();ctx.fill();ctx.stroke();
      ctx.fillStyle="rgba(255,255,255,.85)";
      ctx.beginPath();ctx.moveTo(0,-sh);ctx.lineTo(sw*0.55,3);ctx.lineTo(0,3);
      ctx.closePath();ctx.fill();ctx.restore();
     }else if(placed.type==="lightning"){
      if(k>=n-1)continue;
      const aNext=a0+(a1-a0)*(k+1.5)/n;
      const qx=CX+Math.cos(aNext)*rr,qy=CY+Math.sin(aNext)*rr;
      const jit=Math.sin(tsec*2.3+k*1.9+i*2.7)*2; /* uốn êm, không giật nhấp nháy */
      const mx=(px+qx)/2+Math.cos(a)*(jit*3.4+lv*1.6),
       my=(py+qy)/2+Math.sin(a)*(jit*3.4+lv*1.6);
      ctx.strokeStyle="rgba(255,255,255,.98)";
      ctx.lineWidth=2+lv*0.7;ctx.lineJoin="round";
      ctx.shadowColor="#c77dff";ctx.shadowBlur=glow;
      ctx.beginPath();ctx.moveTo(px,py);ctx.lineTo(mx,my);
      ctx.lineTo(qx,qy);ctx.stroke();ctx.shadowBlur=0;
     }else if(placed.type==="light"){
      const sr=(4.5+lv*1.5)*(0.8+0.35*Math.sin(tsec*4+k*2.1));
      ctx.save();ctx.translate(px,py);ctx.rotate(tsec*1.4+k);
      ctx.fillStyle="rgba(255,243,196,.96)";
      ctx.shadowColor="#ffd94d";ctx.shadowBlur=glow;
      ctx.beginPath();
      for(let q=0;q<8;q++){
       const aa=q*Math.PI/4,rad=q%2?sr*0.42:sr;
       const vx=Math.cos(aa)*rad,vy=Math.sin(aa)*rad;
       if(q===0)ctx.moveTo(vx,vy);else ctx.lineTo(vx,vy);
      }
      ctx.closePath();ctx.fill();ctx.restore();ctx.shadowBlur=0;
     }
    }
    ctx.globalAlpha=1;
   });
  }
  ctx.restore();
 }
 /* cổng dịch chuyển đợt 30 giây: 4-8 vòng xoáy tím chia
    đều các phương, chỉ vòng xoáy, không chữ không nhãn */
 const portalList=G.portals&&G.portals.length?G.portals:
  (G.portal?[G.portal]:[]);
 for(const p of portalList){
  ctx.save();
  const pr=54+Math.sin(tsec*2.2+p.x*0.01)*5;
  drawGlow(p.x,p.y,pr+28,pr+28,
   ["rgba(216,140,255,.85)","rgba(139,47,201,.45)","rgba(139,47,201,0)"]);
  ctx.strokeStyle="#e9c6ff";ctx.lineWidth=4;ctx.setLineDash([14,9]);
  ctx.lineDashOffset=-tsec*60;
  ctx.beginPath();ctx.ellipse(p.x,p.y,pr,pr*0.72,0,0,7);ctx.stroke();
  ctx.strokeStyle="rgba(168,85,247,.8)";ctx.lineWidth=3;
  ctx.setLineDash([8,7]);ctx.lineDashOffset=tsec*44;
  ctx.beginPath();ctx.ellipse(p.x,p.y,pr*0.68,pr*0.49,0,0,7);ctx.stroke();
  ctx.setLineDash([]);
  ctx.restore();
 }
 for(const z of G.zones){
  if(z.kind==="flameRing"){
   /* vòng lửa biên tròn ruột rỗng, cháy rõ quanh tháp Lv5+ */
   const flick=0.75+0.25*Math.sin(tsec*9+z.x);
   ctx.strokeStyle="rgba(255,80,20,"+(0.55*flick)+")";ctx.lineWidth=34;
   ctx.beginPath();ctx.arc(z.x,z.y,z.r,0,7);ctx.stroke();
   ctx.strokeStyle="rgba(255,110,30,.95)";ctx.lineWidth=18;
   ctx.beginPath();ctx.arc(z.x,z.y,z.r,0,7);ctx.stroke();
   ctx.strokeStyle="rgba(255,220,90,.98)";ctx.lineWidth=7;
   ctx.beginPath();ctx.arc(z.x,z.y,z.r,0,7);ctx.stroke();
   continue;
  }
  if(z.kind==="static"){
   ctx.fillStyle="rgba(190,130,255,.30)";
   ctx.beginPath();ctx.arc(z.x,z.y,z.r,0,7);ctx.fill();
   ctx.strokeStyle="rgba(220,180,255,.75)";ctx.lineWidth=2.5;
   ctx.setLineDash([10,8]);ctx.lineDashOffset=-tsec*46;
   ctx.beginPath();ctx.arc(z.x,z.y,z.r,0,7);ctx.stroke();ctx.setLineDash([]);
   continue;
  }
  if(z.kind==="crack"){
   /* sân nứt Golem Lv10: vòng nứt nâu cam + vệt nứt tỏa tâm */
   ctx.fillStyle="rgba(160,90,40,.20)";
   ctx.beginPath();ctx.arc(z.x,z.y,z.r,0,7);ctx.fill();
   ctx.strokeStyle="rgba(255,150,60,.85)";ctx.lineWidth=3;
   ctx.beginPath();ctx.arc(z.x,z.y,z.r,0,7);ctx.stroke();
   ctx.strokeStyle="rgba(90,50,25,.9)";ctx.lineWidth=3.4;
   ctx.lineCap="round";
   for(let i=0;i<9;i++){
    const a=i/9*Math.PI*2+z.x*0.01;
    ctx.beginPath();ctx.moveTo(z.x,z.y);
    ctx.lineTo(z.x+Math.cos(a+0.24)*z.r*0.45,
     z.y+Math.sin(a+0.24)*z.r*0.45);
    ctx.lineTo(z.x+Math.cos(a)*z.r*0.92,
     z.y+Math.sin(a)*z.r*0.92);ctx.stroke();
   }
   continue;
  }
  if(z.kind==="dragonRing"){
   /* vòng lửa Rồng Con Lv10 quanh thân rồng */
   const flick=0.8+0.2*Math.sin(tsec*9+z.x);
   ctx.strokeStyle="rgba(255,80,20,"+(0.5*flick)+")";ctx.lineWidth=30;
   ctx.beginPath();ctx.arc(z.x,z.y,z.r,0,7);ctx.stroke();
   ctx.strokeStyle="rgba(255,120,30,.95)";ctx.lineWidth=15;
   ctx.beginPath();ctx.arc(z.x,z.y,z.r,0,7);ctx.stroke();
   ctx.strokeStyle="rgba(255,225,100,.98)";ctx.lineWidth=6;
   ctx.beginPath();ctx.arc(z.x,z.y,z.r,0,7);ctx.stroke();
   ctx.fillStyle="rgba(255,120,40,.10)";
   ctx.beginPath();ctx.arc(z.x,z.y,z.r,0,7);ctx.fill();
   continue;
  }
  ctx.fillStyle=z.kind==="bossHazard"?"rgba(150,60,200,.20)":
   (z.kind==="void"||z.kind==="voidBig")?"rgba(90,40,160,.26)":"rgba(255,120,40,.16)";
  ctx.beginPath();ctx.arc(z.x,z.y,z.r,0,7);ctx.fill();
  if(z.kind==="voidBig"){
   ctx.strokeStyle="rgba(205,150,255,.85)";ctx.lineWidth=4;
   ctx.setLineDash([16,10]);ctx.lineDashOffset=tsec*70;
   ctx.beginPath();ctx.arc(z.x,z.y,z.r,0,7);ctx.stroke();ctx.setLineDash([]);
  }
 }
 /* vòng cảnh báo Boss dậm AOE (0.1.38): vòng đỏ đúng bán
    kính dậm, vòng trong co dần theo thời gian gồng */
 if(G.boss&&!G.boss.dead&&G.boss.stompWindup>0){
  const b=G.boss,prog=1-clamp(b.stompWindup/0.85,0,1);
  ctx.save();
  ctx.fillStyle="rgba(255,60,30,"+(0.10+0.16*prog)+")";
  ctx.beginPath();ctx.arc(b.x,b.y,b.stompR,0,7);ctx.fill();
  ctx.strokeStyle="rgba(255,70,40,.95)";ctx.lineWidth=4;
  ctx.setLineDash([16,10]);ctx.lineDashOffset=-tsec*70;
  ctx.beginPath();ctx.arc(b.x,b.y,b.stompR,0,7);ctx.stroke();
  ctx.setLineDash([]);
  ctx.strokeStyle="rgba(255,210,90,.95)";ctx.lineWidth=3;
  ctx.beginPath();
  ctx.arc(b.x,b.y,Math.max(18,b.stompR*(1-prog)),0,7);ctx.stroke();
  ctx.restore();
 }
 /* sóng hào quang Băng / laze Ánh Sáng / bóng hố đen vòng cung */
 if(G.fxWaves)for(const w of G.fxWaves){
  if(w.kind==="frostWave"){
   ctx.fillStyle="rgba(120,200,255,.13)";
   ctx.beginPath();ctx.arc(w.x,w.y,w.r,0,7);ctx.fill();
   ctx.strokeStyle="rgba(110,205,255,.95)";ctx.lineWidth=22;
   ctx.beginPath();ctx.arc(w.x,w.y,w.r,0,7);ctx.stroke();
   ctx.strokeStyle="rgba(255,255,255,.98)";ctx.lineWidth=8;
   ctx.beginPath();ctx.arc(w.x,w.y,w.r,0,7);ctx.stroke();
  }else if(w.kind==="laserSweep"){
   /* tia sáng ngang/dọc cố định quét toàn bản đồ: dải sáng dài
      hết màn hình chạy đều, mép dẫn đầu sáng nhất */
   const lim=w.axis==="h"?H:W;
   const prog=clamp(w.dir>0?w.pos/lim:1-w.pos/lim,0,1);
   const a=0.35+0.65*Math.min(1,Math.min(prog,1-prog)*8+0.25);
   ctx.save();ctx.globalAlpha=a;
   ctx.lineCap="round";
   const line=(off,width,color)=>{
    ctx.strokeStyle=color;ctx.lineWidth=width;
    ctx.beginPath();
    if(w.axis==="h"){ctx.moveTo(-10,w.pos+off);ctx.lineTo(W+10,w.pos+off)}
    else{ctx.moveTo(w.pos+off,-10);ctx.lineTo(w.pos+off,H+10)}
    ctx.stroke();
   };
   line(0,86,"rgba(255,205,60,.34)");
   line(0,52,"rgba(255,225,110,.62)");
   line(0,20,"rgba(255,252,230,.98)");
   line(w.dir*34,7,"rgba(255,255,255,.95)");
   ctx.restore();
  }else if(w.kind==="laserCross"){
   /* chữ thập ánh sáng 4 cánh từ tháp xoay theo chiều kim đồng
      hồ, cánh dài chạm mép bản đồ, tâm sáng tại tháp */
   const fade=Math.min(1,Math.min(w.turned,w.total-w.turned)/0.5+0.2);
   const len=Math.hypot(W,H);
   ctx.save();ctx.globalAlpha=0.35+0.65*fade;
   ctx.lineCap="round";
   for(let k=0;k<4;k++){
    const a=w.angle+k*Math.PI/2;
    const ex=w.x+Math.cos(a)*len,ey=w.y+Math.sin(a)*len;
    ctx.strokeStyle="rgba(255,205,60,.34)";ctx.lineWidth=64;
    ctx.beginPath();ctx.moveTo(w.x,w.y);ctx.lineTo(ex,ey);ctx.stroke();
    ctx.strokeStyle="rgba(255,225,110,.62)";ctx.lineWidth=38;
    ctx.beginPath();ctx.moveTo(w.x,w.y);ctx.lineTo(ex,ey);ctx.stroke();
    ctx.strokeStyle="rgba(255,252,230,.98)";ctx.lineWidth=15;
    ctx.beginPath();ctx.moveTo(w.x,w.y);ctx.lineTo(ex,ey);ctx.stroke();
   }
   ctx.restore();
   drawGlow(w.x,w.y,74,74,
    ["rgba(255,240,180,.95)","rgba(255,205,60,.45)","rgba(255,205,60,0)"]);
  }else if(w.kind==="quakeRing"){
   const pr=1-(w.t/w.dur);
   for(let k=0;k<3;k++){
    const rr=w.r*((pr+k/3)%1);
    ctx.strokeStyle="rgba(255,181,46,"+(0.85-rr/w.r*0.55)+")";
    ctx.lineWidth=9-k*2;
    ctx.beginPath();ctx.arc(w.x,w.y,Math.max(24,rr),0,7);ctx.stroke();
   }
   ctx.fillStyle="rgba(255,160,60,.10)";
   ctx.beginPath();ctx.arc(w.x,w.y,w.r,0,7);ctx.fill();
  }else if(w.kind==="voidBall"&&w.t>0){
   const pr=Math.min(1,w.t/w.dur);
   const bx=w.fromX+(w.x-w.fromX)*pr,by=w.fromY+(w.y-w.fromY)*pr;
   const arc=Math.sin(pr*Math.PI)*130;
   shadow(bx,w.y+6,16+pr*30,0.35); /* bóng lún dần khi chạm đất */
   drawGlow(bx,by-arc,34,34,
    ["rgba(220,170,255,.95)","rgba(120,50,200,.75)","rgba(60,20,110,0)"]);
   ctx.fillStyle="#1c0b33";ctx.beginPath();
   ctx.arc(bx,by-arc,17,0,7);ctx.fill();
   ctx.strokeStyle="#c77dff";ctx.lineWidth=3;ctx.stroke();
  }
 }
 drawFx(ctx,0);
 /* vàng + EXP rơi trên đất: phát sáng, nảy nhẹ, nhấp nháy khi sắp hết hạn */
 for(const o of G.orbs){
  if(o.done)continue;
  /* vệt sáng sau món đồ đang bị nam châm hút bay về lâu đài:
     chấm mờ dần theo đúng đường cong đã bay qua */
  if(o.state==="fly"&&o.trail&&o.trail.length){
   ctx.save();
   o.trail.forEach((t,i)=>{
    const f=(i+1)/o.trail.length;
    ctx.globalAlpha=0.10+0.30*f;
    ctx.fillStyle=o.kind==="gold"?"#ffd94d":"#67e8f9";
    ctx.beginPath();
    ctx.arc(t.x,t.y-10,2+5*f,0,7);ctx.fill();
   });
   ctx.restore();
  }
  const bob=o.state==="fly"?0:Math.sin(tsec*5+o.phase)*3;
  /* đồ sắp hết hạn mờ dần êm một chiều, không nhấp nháy */
  const blink=o.state==="ground"&&o.life<6
   ?0.35+0.65*clamp(o.life/6,0,1):1;
  ctx.save();ctx.globalAlpha=blink;
  const glowR=o.kind==="gold"?24:22;
  drawGlow(o.x,o.y-10+bob,glowR,glowR,o.kind==="gold"
   ?["rgba(255,220,80,.85)","rgba(255,255,255,0)"]
   :["rgba(90,230,255,.85)","rgba(255,255,255,0)"]);
  shadow(o.x,o.y+3,13,0.25);
  if(o.kind==="gold"){
   ctx.fillStyle="#ffc93c";ctx.strokeStyle="#8a5a00";ctx.lineWidth=2.5;
   ctx.beginPath();ctx.arc(o.x,o.y-11+bob,11,0,7);ctx.fill();ctx.stroke();
   ctx.fillStyle="#ffe27a";ctx.beginPath();ctx.arc(o.x-3,o.y-15+bob,4,0,7);ctx.fill();
  }else{
   ctx.fillStyle="#35d6ff";ctx.strokeStyle="#075985";ctx.lineWidth=2.5;
   ctx.beginPath();ctx.moveTo(o.x,o.y-25+bob);ctx.lineTo(o.x+10,o.y-11+bob);
   ctx.lineTo(o.x,o.y+1+bob);ctx.lineTo(o.x-10,o.y-11+bob);ctx.closePath();
   ctx.fill();ctx.stroke();
   ctx.fillStyle="rgba(255,255,255,.85)";
   ctx.beginPath();ctx.moveTo(o.x,o.y-25+bob);ctx.lineTo(o.x+5,o.y-12+bob);
   ctx.lineTo(o.x-4,o.y-12+bob);ctx.closePath();ctx.fill();
  }
  if(o.val>=5){
   ctx.font="800 11px 'Libertinus Sans',sans-serif";ctx.textAlign="center";
   ctx.lineWidth=3;ctx.strokeStyle="rgba(0,0,0,.6)";
   const label="+"+fmtN(o.val);
   ctx.strokeText(label,o.x,o.y-30+bob);
   ctx.fillStyle=o.kind==="gold"?"#ffe27a":"#a5f3fc";
   ctx.fillText(label,o.x,o.y-30+bob);
  }
  ctx.restore();
 }
 /* ô xây trống: chỉ hiện slot đã mở (đầu trận 2 slot trên/dưới) */
 const placing=G.state==="placing"&&G.placing&&!G.placing.trap;
 const hoverSlot=placing?nearestFreeSlot(mouse.x,mouse.y):null;
 for(const i of freeSlots()){
  const p=slotPos(i),center=slotCenter(i);
  const hover=!!hoverSlot&&hoverSlot.slot===i;
  ctx.save();
  if(placing){
   const pulse=0.7+Math.sin(tsec*2.4)*0.22;
   const slotR=hover?50:42;
   if(hover){
    /* Vòng ngoài sáng rõ đúng vùng sẽ nhận cú bấm. */
    ctx.shadowColor="rgba(255,190,40,.95)";ctx.shadowBlur=18;
    ctx.strokeStyle="#fff3c4";ctx.lineWidth=4;
    ctx.beginPath();ctx.arc(center.x,center.y,SLOT_HIT_RADIUS-4,0,7);ctx.stroke();
    ctx.shadowBlur=0;
   }
   ctx.fillStyle=hover?"rgba(255,190,40,.68)":"rgba(255,170,0,"+(0.3*pulse+0.14)+")";
   ctx.beginPath();ctx.arc(center.x,center.y,slotR,0,7);ctx.fill();
   ctx.strokeStyle=hover?"#ffffff":"rgba(255,140,0,"+(0.55+pulse*0.45)+")";
   ctx.lineWidth=hover?6:4;ctx.setLineDash(hover?[]:[8,6]);ctx.lineDashOffset=-tsec*26;
   ctx.beginPath();ctx.arc(center.x,center.y,slotR,0,7);ctx.stroke();ctx.setLineDash([]);
   if(hover){ctx.globalAlpha=0.72;
    drawTower({def:G.placing.card.def,level:1,flash:0},p.x,p.y,tsec);
    ctx.globalAlpha=1}
   ctx.font="800 38px 'UVNChimBienNguyeZ0171','Libertinus Sans',serif";ctx.textAlign="center";
   ctx.lineWidth=5;ctx.strokeStyle="rgba(90,45,0,.85)";
   ctx.strokeText("+",center.x,center.y+14);
   ctx.fillStyle="#fff3c4";ctx.fillText("+",center.x,center.y+14);
  }else{
   ctx.fillStyle="rgba(255,255,255,.14)";
   ctx.beginPath();ctx.arc(p.x,p.y+16,34,0,7);ctx.fill();
   ctx.strokeStyle="rgba(255,255,255,.55)";ctx.lineWidth=2;ctx.setLineDash([6,6]);
   ctx.beginPath();ctx.arc(p.x,p.y+16,34,0,7);ctx.stroke();ctx.setLineDash([]);
  }
  ctx.restore();
 }
 /* tạm dừng: vòng tầm bắn tháp + Tướng nằm trên mặt đất, dưới
    thân đơn vị để không che mất tháp/Tướng/quái */
 drawPauseRanges(tsec);
 /* thực thể + trang trí xếp theo chiều sâu y */
 const ents=[];
 decorGame.forEach(d=>ents.push({y:d.y,kind:"decor",o:d}));
 ents.push({y:CY+castleDrawSize().baseOff,kind:"main"});
 for(const id in G.towers)ents.push({y:G.towers[id].y+34,kind:"tower",o:G.towers[id]});
 for(const id in G.minions){const m=G.minions[id];if(m.alive||m.respawnT>0)ents.push({y:m.y,kind:"minion",o:m})}
 if(G.assassinClones)for(const c of G.assassinClones)
  if(c.alive)ents.push({y:c.y,kind:"clone",o:c});
 for(const m of G.monsters)ents.push({y:m.y,kind:"monster",o:m});
 if(G.mapChest&&!G.mapChest.dead)ents.push({y:G.mapChest.y+6,kind:"mapchest",o:G.mapChest});
 if(G.corpses)G.corpses=G.corpses.filter(c=>now-c.t0<750);
 if(G.corpses)for(const c of G.corpses)ents.push({y:c.y-1,kind:"corpse",o:c});
 ents.sort((a,b)=>a.y-b.y);
 for(const e of ents){
  if(e.kind==="decor"){drawDecor(e.o);continue}
  if(e.kind==="mapchest"){drawMapChest(e.o,tsec);continue}
  if(e.kind==="corpse"){drawCorpse(e.o,now);continue}
  if(e.kind==="main"){
   const cs=castleDrawSize();
   drawCastle(CX,CY,0);
   if(G.shield>0){ctx.strokeStyle="rgba(120,220,255,.75)";ctx.lineWidth=3;
    ctx.beginPath();ctx.arc(CX,CY+2,cs.w*0.60,0,7);ctx.stroke()}
   /* thanh khiên + thanh máu gọn ngay trên đỉnh mái lâu đài
      nhỏ, không chồng slot tháp hướng 12 giờ;
      số máu/khiên ghi rõ ngay trên thanh */
   const barW=clamp(cs.w*0.94,104,146),barX=CX-barW/2;
   /* chưa mở khiên (chưa nâng cây/chưa chọn thẻ) thì KHÔNG hiện
      thanh khiên; chưa nâng Giáp nút 105 thì KHÔNG hiện thanh
      Giáp (0.1.75: Lâu Đài mặc định không lớp Giáp); thanh
      máu đứng một mình trên mái lâu đài */
   const shieldMax=castleShieldMax(),hasShield=shieldMax>0;
   const armorMax=G.maxArmor||0,hasArmor=armorMax>0;
   const rows=(hasShield?1:0)+(hasArmor?1:0);
   const hpY=CY+cs.topOff-6;
   const armorY=hpY-(hasArmor?12:0);
   const shieldY=armorY-(hasShield?12:0);
   ctx.fillStyle="rgba(0,0,0,.62)";
   ctx.beginPath();ctx.roundRect(barX-2,shieldY-2,
    barW+4,14+rows*12,7);ctx.fill();
   if(hasShield){
    ctx.fillStyle="rgba(77,216,255,.28)";
    ctx.fillRect(barX,shieldY,barW,7);
    ctx.fillStyle="#4dd8ff";
    ctx.fillRect(barX,shieldY,barW*clamp(G.shield/shieldMax,0,1),7);
   }
   /* Giáp lớp riêng: thanh thép xanh trên thanh máu */
   if(hasArmor){
    ctx.fillStyle="rgba(127,184,216,.30)";
    ctx.fillRect(barX,armorY,barW,7);
    ctx.fillStyle="#7fb8d8";
    ctx.fillRect(barX,armorY,
     barW*clamp((G.armor||0)/armorMax,0,1),7);
   }
   ctx.fillStyle="rgba(227,63,46,.30)";
   ctx.fillRect(barX,hpY,barW,9);
   ctx.fillStyle="#e33f2e";
   ctx.fillRect(barX,hpY,barW*clamp(G.hp/G.maxHp,0,1),9);
   ctx.font="800 12px 'Libertinus Sans',sans-serif";ctx.textAlign="center";
   ctx.lineWidth=3.5;ctx.strokeStyle="rgba(0,0,0,.75)";
   const hpTxt=Math.ceil(G.hp)+"/"+fmtN(G.maxHp);
   ctx.strokeText(hpTxt,CX,hpY+8.5);
   ctx.fillStyle="#ffffff";ctx.fillText(hpTxt,CX,hpY+8.5);
   ctx.font="800 11px 'Libertinus Sans',sans-serif";
   if(hasArmor){
    const arTxt=Math.ceil(G.armor||0)+"/"+fmtN(armorMax);
    ctx.strokeText(arTxt,CX,armorY-5);
    ctx.fillStyle="#cfe8f7";ctx.fillText(arTxt,CX,armorY-5);
   }
   if(hasShield){
    const shTxt=Math.ceil(G.shield)+"/"+fmtN(shieldMax);
    ctx.strokeText(shTxt,CX,shieldY-5);
    ctx.fillStyle="#a5f3fc";ctx.fillText(shTxt,CX,shieldY-5);
   }
  }else if(e.kind==="tower"){
   drawTower(e.o,e.o.x,e.o.y,tsec);
   /* khiên tháp từ thẻ Khiên Năng Lượng (0.1.103): thanh
      xanh dương trên đỉnh tháp, trừ trước máu/giáp */
   if(e.o.shield>0&&e.o.maxShield>0)
    hpBar(e.o.x,e.o.y-122,54,e.o.shield/e.o.maxShield,"#4dd8ff");
   /* tháp bị Boss khóa (0.1.38): xích tím quanh thân + ổ khóa
      + đếm ngược giây còn bị khóa ngay trên tháp */
   if(e.o.lockT>0){
    const t=e.o;
    ctx.save();
    ctx.strokeStyle="rgba(200,110,255,.95)";ctx.lineWidth=3.5;
    ctx.setLineDash([10,7]);ctx.lineDashOffset=tsec*36;
    ctx.beginPath();ctx.ellipse(t.x,t.y-34,46,58,0,0,7);ctx.stroke();
    ctx.setLineDash([]);
    ctx.strokeStyle="rgba(120,50,200,.8)";ctx.lineWidth=2.5;
    ctx.beginPath();ctx.ellipse(t.x,t.y-34,38,50,0,0,7);ctx.stroke();
    /* ổ khóa vẽ tay giữa thân tháp */
    ctx.fillStyle="#f5b921";ctx.strokeStyle="#33241a";ctx.lineWidth=2.5;
    ctx.beginPath();ctx.roundRect(t.x-13,t.y-46,26,22,4);
    ctx.fill();ctx.stroke();
    ctx.strokeStyle="#93a3b5";ctx.lineWidth=5;
    ctx.beginPath();ctx.arc(t.x,t.y-46,9,Math.PI,0);ctx.stroke();
    ctx.fillStyle="#33241a";
    ctx.beginPath();ctx.arc(t.x,t.y-37,3.4,0,7);ctx.fill();
    ctx.fillRect(t.x-1.6,t.y-37,3.2,7);
    ctx.font="800 14px 'Libertinus Sans',sans-serif";
    ctx.textAlign="center";ctx.lineWidth=4;
    ctx.strokeStyle="rgba(0,0,0,.7)";
    const lockTxt=tr("FLOAT_TOWER_LOCKED",
     {n:Math.ceil(t.lockT)});
    ctx.strokeText(lockTxt,t.x,t.y-100);
    ctx.fillStyle="#e9c6ff";ctx.fillText(lockTxt,t.x,t.y-100);
    ctx.restore();
   }
  }else if(e.kind==="clone"){
   const c=e.o,s=minionScale("assassin",c.level);
   shadow(c.x,c.y+2,17*(s/0.44),0.22);
   drawAuraRing(c.x,c.y+4,Math.min(90,36*(s/0.46)),"#b45cff",tsec,true);
   drawChar("assassin",c.x,c.y,{scale:s,anim:"attack",
    prog:1-clamp(c.atkT/1.9,0,1),alpha:0.55,outline:false,
    flip:c.face<0,t:tsec,level:c.level});
   /* số đòn bóng còn đỡ được: chấm tím trên đầu, không chữ */
   for(let i=0;i<c.hitsLeft;i++){
    ctx.fillStyle="#d8b4fe";ctx.strokeStyle="rgba(60,20,90,.8)";
    ctx.lineWidth=1.6;ctx.beginPath();
    ctx.arc(c.x+(i-(c.hitsLeft-1)/2)*13,c.y-118*s,4.6,0,7);
    ctx.fill();ctx.stroke();
   }
  }else if(e.kind==="minion"&&!e.o.alive){
   /* Tướng chết đang regen ở quảng trường Lâu Đài (0.1.103):
      hiện rõ thân mờ, vòng hồi phục, thanh máu hồi dần và
      đếm ngược giây tới lúc ra lại đầy máu */
   const m=e.o,s=minionScale(m.def.id,m.level);
   shadow(m.x,m.y+2,17*(s/0.44),0.22);
   drawAuraRing(m.x,m.y+4,Math.min(90,40*(s/0.46)),"#57b52e",tsec,true);
   drawChar(m.def.id,m.x,m.y,{scale:s,anim:"idle",prog:0,
    alpha:0.55,t:tsec,outline:"#ffffff",level:m.level});
   const barY=m.y-190*s-14;
   hpBar(m.x,barY,52,m.maxHp?m.hp/m.maxHp:0,"#57b52e");
   ctx.font="800 15px 'Libertinus Sans',sans-serif";
   ctx.textAlign="center";ctx.lineWidth=3.5;
   ctx.strokeStyle="rgba(0,0,0,.75)";
   const regenTxt=Math.ceil(Math.max(0,m.respawnT))+"s";
   ctx.strokeText(regenTxt,m.x,barY-7);
   ctx.fillStyle="#b7f7c2";ctx.fillText(regenTxt,m.x,barY-7);
  }else if(e.kind==="minion"){
   const m=e.o,rate=m.def.rate;
   const attacking=G.state==="playing"&&m.timer>rate-0.42;
   const a=entityAnim(m,dt,attacking,attacking?1-(m.timer-(rate-0.42))/0.42:0);
   /* trúng đòn (0.1.92): nghiêng người theo flash 0,09 giây,
      không chớp trắng (cấm nhấp nháy); đang đánh thì giữ
      animation đánh, chạy thì giữ animation chạy */
   if(m.flash>0&&a.anim==="idle"){
    a.anim="hurt";a.prog=1-Math.min(1,m.flash/0.09);}
   const fly=m.def.behavior==="dragon";
   const bob=fly?Math.sin(tsec*3.2)*5-16:0;
   const s=minionScale(m.def.id,m.level);
   const evolved=isEvolvedMinion(m);
   /* lột xác Lv5/Lv10 (tiến hoá cuối = hình Lv10 siêu to) */
   drawMinionStageFx(m,m.x,m.y+bob,s,tsec,a);
   shadow(m.x,m.y+2,(fly?20:17)*(s/0.44),fly?0.18:0.28);
   /* 0.1.98: thân viền trắng, vòng chân màu độ hiếm phân bậc */
   const aura=typeof rarityAuraColor==="function"?
    rarityAuraColor(m.def,tsec):"#f1f5f9";
   drawAuraRing(m.x,m.y+4,Math.min(100,40*(s/0.46)),aura,tsec,
    m.def.tier==="epic"||m.def.tier==="legend"||m.def.tier==="mythic");
   drawChar(m.def.id,m.x,m.y+bob,Object.assign(a,
    {scale:s,flash:m.flash,t:tsec,outline:"#ffffff",level:m.level}));
   const barY=m.y-(m.def.behavior==="dragon"?150:190)*s-14;
   if(m.maxArmor&&m.armor<m.maxArmor)
    hpBar(m.x,barY,evolved?76:44,m.armor/m.maxArmor,"#7fb8d8");
   if(m.hp<m.maxHp)hpBar(m.x,barY+7,evolved?76:44,m.hp/m.maxHp,m.retreat?"#ff9f2e":"#57b52e");
   if(m.shield>0)hpBar(m.x,barY+14,evolved?76:44,Math.min(1,m.shield/(m.maxHp*0.3)),"#7dd3fc");
   if(m.shieldT>0){ctx.strokeStyle="rgba(120,220,255,.85)";ctx.lineWidth=2.5;
    ctx.beginPath();ctx.arc(m.x,m.y-22,30,0,7);ctx.stroke();
    if(m.def.id==="shieldbearer"&&heroSkillTier(m)>=2){
     /* khiên lớn Lv10 che cả vùng phía sau */
     ctx.strokeStyle="rgba(160,230,255,.75)";ctx.lineWidth=5;
     ctx.beginPath();ctx.arc(m.x,m.y-18,86,0,7);ctx.stroke();
     ctx.strokeStyle="rgba(255,255,255,.55)";ctx.lineWidth=2.4;
     ctx.beginPath();ctx.arc(m.x,m.y-18,74,0,7);ctx.stroke();
    }}
   if(m.bannerT>0){
    /* cờ trận Kỵ Sĩ Lv10 */
    const bx=m.x-26,by=m.y-118*s+Math.sin(tsec*5)*3;
    ctx.strokeStyle="#7c4a21";ctx.lineWidth=3.4;ctx.lineCap="round";
    ctx.beginPath();ctx.moveTo(bx,by+52);ctx.lineTo(bx,by-26);ctx.stroke();
    ctx.fillStyle="#e33f2e";ctx.strokeStyle="rgba(90,20,10,.8)";
    ctx.lineWidth=2;ctx.beginPath();
    ctx.moveTo(bx,by-26);
    ctx.quadraticCurveTo(bx+26,by-20+Math.sin(tsec*7)*3,bx+44,by-13);
    ctx.quadraticCurveTo(bx+24,by-6,bx,by-2);
    ctx.closePath();ctx.fill();ctx.stroke();
    ctx.fillStyle="#ffd94d";ctx.beginPath();
    ctx.arc(bx+17,by-14,5,0,7);ctx.fill();
   }
   /* icon cooldown skill riêng của tướng */
   if(m.def.skill&&m.def.skill.cd>0&&heroSkillTier(m)>=1){
    const frac=1-clamp((m.skillCdT||0)/m.def.skill.cd,0,1);
    const ix=m.x+Math.max(24,46*s),iy=m.y-118*s+bob;
    ctx.fillStyle="rgba(10,18,14,.72)";
    ctx.beginPath();ctx.arc(ix,iy,9,0,7);ctx.fill();
    ctx.strokeStyle=frac>=1?"#ffd94d":"rgba(255,255,255,.45)";ctx.lineWidth=2.4;
    ctx.beginPath();ctx.arc(ix,iy,7.5,-Math.PI/2,-Math.PI/2+frac*Math.PI*2);ctx.stroke();
    if(frac>=1){ctx.fillStyle="#ffd94d";
     ctx.beginPath();ctx.arc(ix,iy,2.6,0,7);ctx.fill()}
   }
   const mStage=evolved?2:unitStage(m.level);
   for(let i=0;i<Math.min(11,m.level);i++){
    ctx.fillStyle=mStage===2?"#ffd94d":mStage===1?unitElementColor(m.def):"#ffd94d";
    ctx.fillRect(m.x-22+i*4,m.y+5,3,4)}
  }else{
   const m=e.o;
   const attacking=G.state==="playing"&&(m.atkAnimT||0)>0;
   const a=entityAnim(m,dt,attacking,attacking?1-(m.atkAnimT||0)/0.43:0);
   const bob=0;
   /* boss biến hình to vượt trội mỗi pha: hệ số vẽ nhân đúng
      phaseScale (pha 1/2/3/4 = 1 / 1,45 / 2 / 2,65) */
   const bs=m.boss?(m.phaseScale||1):1;
   /* quái Pixel Grove: kích thước theo def.size, tinh anh
      nhẹ x1,15, tinh anh thật x1,22, khổng lồ x3,5 */
   const sizeMul=m.giant?3.5:m.elite?1.22:m.eliteLight?1.15:1;
   const s=m.boss?1.45*bs:
    (typeof pgScale==="function"?pgScale(m.def,sizeMul):
     m.def.scale*0.19*sizeMul);
   const bodyH=m.boss?170*bs:(m.def.size||56)*sizeMul;
   shadow(m.x,m.y+2,m.boss?78*bs:m.giant?72:m.elite?28:21,0.28);
   if(m.boss&&(m.phase||1)>=2){
    /* hào quang biến hình quanh thân, đổi màu và phình êm theo pha:
       pha 2 tím, pha 3 hồng tím, pha 4 cam đỏ */
    const ph=m.phase||1;
    const pulse=1+Math.sin(tsec*2.4)*0.05;
    const cols=ph>=4
     ?["rgba(255,110,45,.55)","rgba(230,50,30,.26)","rgba(230,50,30,0)"]
     :ph>=3
     ?["rgba(235,80,215,.50)","rgba(170,45,200,.24)","rgba(170,45,200,0)"]
     :["rgba(160,95,255,.46)","rgba(110,55,220,.22)","rgba(110,55,220,0)"];
    drawGlow(m.x,m.y-95*bs,98*bs*pulse,128*bs*pulse,cols);
    ctx.strokeStyle=ph>=4?"rgba(255,140,60,.9)":
     ph>=3?"rgba(240,120,230,.85)":"rgba(185,140,255,.8)";
    ctx.lineWidth=3;
    ctx.beginPath();
    ctx.ellipse(m.x,m.y+4,62*bs*pulse,17*bs,0,0,7);ctx.stroke();
   }
   if(m.giant){
    /* hào quang vàng riêng + cột sáng + vòng chân kép cho
       quái khổng lồ, nhìn phát biết ngay giữa bầy */
    const auraR=bodyH*0.95+Math.sin(tsec*2.4)*8;
    drawGlow(m.x,m.y-bodyH*0.45+bob,auraR,auraR*1.08,
     ["rgba(255,220,90,.62)","rgba(245,185,33,.30)","rgba(245,185,33,0)"]);
    const beam=ctx.createLinearGradient(0,m.y-bodyH*1.85,0,m.y);
    beam.addColorStop(0,"rgba(255,240,170,0)");
    beam.addColorStop(0.8,"rgba(255,240,170,.20)");
    beam.addColorStop(1,"rgba(255,240,170,0)");
    ctx.fillStyle=beam;
    ctx.fillRect(m.x-bodyH*0.30,m.y-bodyH*1.85,bodyH*0.60,bodyH*1.85);
    drawAuraRing(m.x,m.y+5,bodyH*0.52,"#f5b921",tsec,true);
   }else if(m.elite&&!m.boss){
    /* hào quang xanh lá + vòng chân quanh tinh anh thật;
       tinh anh nhẹ của bầy không viền, không quầng sáng
       từng con kẻo rối màn hình (0.1.75) */
    const auraR=54+Math.sin(tsec*2.2+m.x*0.05)*4;
    drawGlow(m.x,m.y-bodyH*0.5+bob,auraR,auraR,
     ["rgba(110,255,140,.50)","rgba(60,220,110,.22)","rgba(60,220,110,0)"]);
    drawAuraRing(m.x,m.y+4,38,"#22c55e",tsec,true);
   }
   /* viền chỉ cho tinh anh thật (xanh lá) và khổng lồ
      (vàng); quái thường + tinh anh nhẹ của bầy không viền
      (0.1.75, Ngài chốt) */
   drawChar(m.def.id,m.x,m.y+bob,Object.assign(a,{scale:s,
    flash:m.flash,t:tsec,
    variant:m.giant?"giant":m.elite?"elite":undefined}));
   /* đóng băng hiện bằng sprite PVFX ice/freeze-encase phát
      trong updateMonsters (0.1.59), bỏ khung chữ nhật vẽ tay */
   if(m.boss){
    /* boss: hai thanh giáp/máu riêng kèm số cả hai lớp, thanh
       nằm trên đầu và rộng dần theo thân hình từng pha; boss
       khổng lồ ở phía Bắc thì thanh kẹp lại dưới HUD, không
       mất khỏi mép trên màn hình */
    const barW=Math.min(270,150*bs),barY=Math.max(122,m.y-228*bs);
    hpBar(m.x,barY-12,barW,m.maxArmor?m.armor/m.maxArmor:0,"#7fb8d8");
    hpBar(m.x,barY-4,barW,m.hp/m.maxHp,"#b45cff");
    ctx.font="800 12px 'Libertinus Sans',sans-serif";
    ctx.textAlign="center";ctx.lineWidth=4;
    ctx.strokeStyle="rgba(0,0,0,.65)";
    const layerTxt=fmtN(Math.ceil(m.armor||0))+"/"+fmtN(m.maxArmor||0)+
     " · "+fmtN(Math.ceil(m.hp))+"/"+fmtN(m.maxHp);
    ctx.strokeText(layerTxt,m.x,barY+12);
    ctx.fillStyle="#d8f2ff";ctx.fillText(layerTxt,m.x,barY+12);
   }else if(m.giant){
    /* khổng lồ: hai ống giáp/máu + số cả hai lớp như Boss */
    const barW=150,barY=Math.max(112,m.y-bodyH-26+bob);
    hpBar(m.x,barY-10,barW,m.maxArmor?m.armor/m.maxArmor:0,"#7fb8d8");
    hpBar(m.x,barY-2,barW,m.hp/m.maxHp,"#e33f2e");
    ctx.font="800 12px 'Libertinus Sans',sans-serif";
    ctx.textAlign="center";ctx.lineWidth=4;
    ctx.strokeStyle="rgba(0,0,0,.65)";
    const gTxt=fmtN(Math.ceil(m.armor||0))+"/"+fmtN(m.maxArmor||0)+
     " · "+fmtN(Math.ceil(m.hp))+"/"+fmtN(m.maxHp);
    ctx.strokeText(gTxt,m.x,barY+14);
    ctx.fillStyle="#fff3c4";ctx.fillText(gTxt,m.x,barY+14);
   }else if(m.elite){
    /* tinh anh: KHÔNG số máu/giáp, chỉ một ống duy nhất —
       còn giáp hiện ống giáp xanh thép, phá hết giáp ống
       chuyển thành ống máu đỏ */
    if(m.armor>0)hpBar(m.x,m.y-bodyH-14+bob,62,m.maxArmor?m.armor/m.maxArmor:0,"#7fb8d8");
    else if(m.hp<m.maxHp)hpBar(m.x,m.y-bodyH-14+bob,62,m.hp/m.maxHp,"#e33f2e");
   }
   else if(m.hp<m.maxHp)hpBar(m.x,m.y-bodyH-10+bob,44,m.hp/m.maxHp,"#e33f2e");
  }
 }
 /* tướng đã ngã: đếm ngược hồi sinh tại vị trí ngã */
 for(const id in G.minions){
  const m=G.minions[id];if(m.alive)continue;
  const dx=m.deathX!=null?m.deathX:m.x,dy=m.deathY!=null?m.deathY:m.y;
  const s=minionScale(m.def.id,m.level);
  shadow(dx,dy+2,17,0.18);
  drawChar(m.def.id,dx,dy,{scale:s,anim:"idle",alpha:0.32,t:tsec,dir:3,level:m.level});
  const frac=1-clamp(m.respawnT/(m.respawnTotal||12),0,1);
  ctx.fillStyle="rgba(10,18,14,.72)";
  ctx.beginPath();ctx.arc(dx,dy-66,17,0,7);ctx.fill();
  ctx.strokeStyle="rgba(255,255,255,.4)";ctx.lineWidth=4;
  ctx.beginPath();ctx.arc(dx,dy-66,14,0,7);ctx.stroke();
  ctx.strokeStyle="#57e389";
  ctx.beginPath();ctx.arc(dx,dy-66,14,-Math.PI/2,-Math.PI/2+frac*Math.PI*2);ctx.stroke();
  ctx.fillStyle="#fff";ctx.font="800 15px 'UVNChimBienNguyeZ0171','Libertinus Sans',serif";ctx.textAlign="center";
  ctx.fillText(Math.ceil(m.respawnT)+"s",dx,dy-61);
 }
 drawFx(ctx,1);drawFx(ctx,2);
 /* phủ màu chu kỳ một ngày: sáng sớm vàng dịu từ phía Đông
    (phải), trưa trong sáng, chiều tà ấm cam từ phía Tây (trái)
    rồi dịu tối rất nhẹ ở wave cuối, không tối khó nhìn */
 if(typeof sunState==="function"){
  /* lớp nắng đệm sẵn thành sprite nhỏ theo mốc thời gian trong
     ngày (0.1.19): trước đây gradient radial toàn màn hình tạo
     và tô lại mỗi khung. Sprite co giãn toàn màn cho cùng vệt
     nắng, đổi mốc mới vẽ lại sprite một lần. */
  const sun=sunState();
  const bucket=Math.round(sun.t/0.03);
  if(!sunOverlayCache||sunOverlayCache.bucket!==bucket||
     sunOverlayCache.w!==W||sunOverlayCache.h!==H){
   const c=document.createElement("canvas");c.width=384;c.height=384;
   const x=c.getContext("2d");
   const sx=(sun.t<0.5?0.92:0.08)*384,sy=0.16*384;
   const glow=x.createRadialGradient(sx,sy,16,sx,sy,384*0.85);
   const warmA=0.05+sun.warm*0.10;
   glow.addColorStop(0,"rgba(255,"+Math.round(214-sun.warm*40)+
    ",150,"+warmA+")");
   glow.addColorStop(1,"rgba(255,200,130,0)");
   x.fillStyle=glow;x.fillRect(0,0,384,384);
   if(sun.dusk>0){
    x.fillStyle="rgba(70,50,90,"+(sun.dusk*0.10)+")";
    x.fillRect(0,0,384,384);
   }
   if(sun.elev>0.85){
    x.fillStyle="rgba(255,252,235,0.05)";x.fillRect(0,0,384,384);
   }
   sunOverlayCache={bucket:bucket,w:W,h:H,canvas:c};
  }
  ctx.save();ctx.imageSmoothingEnabled=true;
  ctx.drawImage(sunOverlayCache.canvas,0,0,W,H);
  ctx.restore();
 }
 /* chữ sát thương */
 ctx.textAlign="center";
 for(const t of G.texts){
  ctx.globalAlpha=1-t.t/1.15;
  ctx.font="800 "+t.size+"px 'UVNChimBienNguyeZ0171','Libertinus Sans',serif";
  ctx.lineWidth=4;ctx.strokeStyle="rgba(0,0,0,.55)";
  ctx.strokeText(t.txt,t.x,t.y);ctx.fillStyle=t.color;ctx.fillText(t.txt,t.x,t.y);
 }
 ctx.globalAlpha=1;
 drawFx(ctx,3);
 /* con trỏ: MỘT vòng tròn phạm vi duy nhất.
    Cooldown = hình tròn mờ ĐẦY DẦN TỪ TÂM RA VIỀN: chấm nhỏ ở tâm to dần,
    chạm viền vòng phạm vi là đầy. Không vòng cung xoay, không vành khuyên.
    Cooldown tự chạy kể cả khi không có quái; đầy mà chưa có quái thì
    đĩa mờ đứng đầy chờ, có quái trong vòng mới ra chiêu. */
 const placingTrapCursor=G.state==="placing"&&G.placing&&G.placing.trap;
 if(placingTrapCursor){
  ctx.fillStyle="#ffffff";ctx.strokeStyle="rgba(43,26,0,.9)";ctx.lineWidth=2;
  ctx.beginPath();ctx.arc(mouse.x,mouse.y,4.5,0,7);ctx.fill();ctx.stroke();
 }
 if(!placingTrapCursor&&(G.state==="playing"||G.state==="placing"||G.state==="pick"||G.state==="levelup")){
  const frac=1-clamp(G.mouseCd/G.mouseRate,0,1),ready=frac>=1;
  /* đĩa mờ đầy từ tâm ra: bán kính = frac x bán kính phạm vi */
  ctx.fillStyle=ready?"rgba(255,205,40,.40)":"rgba(255,205,40,.32)";
  ctx.beginPath();
  ctx.arc(mouse.x,mouse.y,Math.max(2,G.mouseRadius*frac),0,7);
  ctx.fill();
  /* viền vòng phạm vi */
  ctx.strokeStyle=ready?"rgba(255,230,120,.98)":"rgba(255,230,120,.6)";
  ctx.lineWidth=ready?3:2.5;
  ctx.beginPath();ctx.arc(mouse.x,mouse.y,G.mouseRadius,0,7);ctx.stroke();
  if(G.state==="placing"){
   /* Chấm tâm đúng vị trí con trỏ hệ thống, để không mất dấu chuột
      khi đang chọn slot xây. */
   ctx.fillStyle="#ffffff";ctx.strokeStyle="rgba(43,26,0,.9)";ctx.lineWidth=2;
   ctx.beginPath();ctx.arc(mouse.x,mouse.y,4.5,0,7);ctx.fill();ctx.stroke();
  }
 }
 ctx.restore();
}

