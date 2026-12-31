/* ============================================================
   05-audio.js: SFX + nhạc nền synth theo chủ đề lâu đài/phép thuật
   Game Tháp Nâng Cấp · module classic script, nạp theo thứ tự số
   ============================================================ */
"use strict";
/* ---------------- ÂM THANH THEO CHỦ ĐỀ (0.1.21) ----------------
   Bỏ hẳn tiếng 8-bit cũ. Toàn bộ SFX vẽ lại bằng synth nhiều lớp
   theo chất liệu của game thủ tháp fantasy: gỗ, đá, kim loại,
   dây cung, chuông, đàn hạc, kính băng, sét nổ lách tách, trống
   trầm. Không file âm thanh, không thư viện ngoài.
   Hai bus riêng: SFX và nhạc nền, tôn trọng đúng hai tùy chọn
   bật/tắt trong Cài đặt. AudioContext chỉ tạo/resume khi người
   chơi chạm/bấm (audioInit) để iOS không câm. */
const AU={ctx:null,master:null,sfxBus:null,musicBus:null,
 musicTimer:0,step:0,noiseBuf:null,
 /* Master Bus chống vỡ + Ducking + PumpCoins + Voice Buckets (v0.3.1) */
 duckGain:null,coinQ:[],coinStep:0,coinLastAt:0,coinTimer:null,
 buyStep:0,buyLastAt:0,activeVoices:{},
 /* trạng thái nhạc nền theo khúc (0.1.67) */
 bgmContext:null,bgmSource:null,bgmGain:null,bgmTrackKey:null,
 bgmHtml:null,bgmHtmlTrack:null,
 bgmStartedAt:0,bgmStartOffset:0,bgmLoopDur:0,bgmGainTarget:0,
 bgmBuffers:{},bgmLoading:{},bgmPositions:{},bgmToken:0,
 victoryUntil:0};
function makeSoftClipCurve(amount){
 const n=1024,curve=new Float32Array(n),k=amount||1.8;
 for(let i=0;i<n;i++){
  const x=(i*2)/n-1;
  curve[i]=Math.tanh(x*k)/Math.tanh(k);
 }
 return curve;
}
function audioInit(){
 if(AU.ctx){if(AU.ctx.state==="suspended")AU.ctx.resume();
  /* tương tác đầu tiên (hoặc lần chạm sau) mới phát nhạc nền */
  if(typeof updateBgmContext==="function")updateBgmContext(true);
  return}
 try{
  AU.ctx=new (window.AudioContext||window.webkitAudioContext)();
  /* Master Bus: DynamicsCompressor (-14dB, ratio 6, 3ms/120ms) + Soft Clipper tanh
     giữ âm dày, ấm, tuyệt đối không rè/vỡ loa khi đông quái hoặc nổ hàng trăm đồng vàng */
  const comp=AU.ctx.createDynamicsCompressor();
  comp.threshold.value=-14;comp.knee.value=12;comp.ratio.value=6;
  comp.attack.value=0.003;comp.release.value=0.12;
  const shaper=AU.ctx.createWaveShaper();
  shaper.curve=makeSoftClipCurve(1.65);
  shaper.oversample="2x";
  comp.connect(shaper);
  shaper.connect(AU.ctx.destination);
  AU.master=AU.ctx.createGain();AU.master.gain.value=0.58;
  AU.master.connect(comp);
  AU.sfxBus=AU.ctx.createGain();
  AU.sfxBus.connect(AU.master);
  AU.musicBus=AU.ctx.createGain();
  AU.duckGain=AU.ctx.createGain();
  AU.duckGain.gain.value=1;
  AU.musicBus.connect(AU.duckGain);
  AU.duckGain.connect(AU.master);
  applyAudioVolumes(true);
  /* đệm nhiễu dùng chung 1 giây, tránh cấp phát mỗi tiếng */
  const n=AU.ctx.sampleRate;
  AU.noiseBuf=AU.ctx.createBuffer(1,n,AU.ctx.sampleRate);
  const d=AU.noiseBuf.getChannelData(0);
  for(let i=0;i<n;i++)d[i]=Math.random()*2-1;
  updateBgmContext(true);
 }catch(e){}
}
/* Hạ mượt nhạc nền (ducking) trong khoảnh khắc cao trào (mở rương lớn, Boss gầm) */
function duckBgm(depth,holdSec,releaseSec){
 if(!AU.ctx||!AU.duckGain)return;
 const t=AU.ctx.currentTime;
 const d=clamp(depth==null?0.55:depth,0.2,1);
 const hold=Math.max(0.15,holdSec==null?0.45:holdSec);
 const rel=Math.max(0.3,releaseSec==null?1.15:releaseSec);
 try{
  AU.duckGain.gain.cancelScheduledValues(t);
  AU.duckGain.gain.setValueAtTime(AU.duckGain.gain.value,t);
  AU.duckGain.gain.linearRampToValueAtTime(d,t+0.12);
  AU.duckGain.gain.setValueAtTime(d,t+hold);
  AU.duckGain.gain.linearRampToValueAtTime(1,t+hold+rel);
 }catch(e){}
}
/* ÂM LƯỢNG NHẠC / SFX (0.1.47, Ngài chốt): thanh kéo 0-10
   trong Cài đặt, mặc định 5 = đúng âm lượng trước đây
   (SFX bus 1, nhạc bus 0,8). Kéo lên 10 gấp đôi, kéo về 0
   câm hẳn; đổi mức là áp dụng ngay, vuốt gain êm 60ms
   không bụp tiếng. Bật/tắt riêng vẫn giữ như cũ. */
function musicVolLevel(){
 const v=Math.round(Number(save&&save.settings&&save.settings.musicVol));
 return Number.isFinite(v)?clamp(v,0,10):3;
}
function sfxVolLevel(){
 const v=Math.round(Number(save&&save.settings&&save.settings.sfxVol));
 return Number.isFinite(v)?clamp(v,0,10):5;
}
function applyAudioVolumes(instant){
 if(!AU.ctx)return;
 const t=AU.ctx.currentTime;
 const set=(bus,val)=>{if(!bus)return;
  if(instant)bus.gain.value=val;
  else bus.gain.setTargetAtTime(val,t,0.06);};
 set(AU.sfxBus,sfxVolLevel()/5);
 set(AU.musicBus,0.64*musicVolLevel()/5);
 if(typeof syncHtmlBgmVolume==="function")syncHtmlBgmVolume();
}
function busFor(bus){
 if(bus==="music")return save.settings.music?AU.musicBus:null;
 return save.settings.sfx?AU.sfxBus:null;
}
/* Tính Stereo Pan (-0.62 .. +0.62) theo tọa độ X trên canvas */
function panForX(x){
 if(x==null||!Number.isFinite(x))return 0;
 const w=(typeof W==="number"&&W>0)?W:1280;
 return clamp(((x/w)*2-1)*0.62,-0.62,0.62);
}
function connectOut(node,bus,panVal){
 const out=busFor(bus);if(!AU.ctx||!out)return false;
 if(panVal&&Math.abs(panVal)>0.03&&typeof AU.ctx.createStereoPanner==="function"){
  const p=AU.ctx.createStereoPanner();
  p.pan.value=clamp(panVal,-0.7,0.7);
  node.connect(p);p.connect(out);
 }else{
  node.connect(out);
 }
 return true;
}
/* một dao động có bao hình mềm: tấn công nhanh, tắt dần mũ */
function voice(f0,f1,dur,type,vol,delay,bus,attack,panVal){
 const out=busFor(bus);if(!AU.ctx||!out)return;
 const t=AU.ctx.currentTime+(delay||0);
 const o=AU.ctx.createOscillator(),g=AU.ctx.createGain();
 o.type=type||"sine";
 o.frequency.setValueAtTime(Math.max(20,f0),t);
 o.frequency.exponentialRampToValueAtTime(Math.max(20,f1),t+dur);
 const a=Math.min(attack==null?0.008:attack,dur*0.4);
 g.gain.setValueAtTime(0.0001,t);
 g.gain.exponentialRampToValueAtTime(Math.max(0.0002,vol||0.1),t+a);
 g.gain.exponentialRampToValueAtTime(0.0001,t+dur);
 o.connect(g);
 if(!connectOut(g,bus,panVal))return;
 o.start(t);o.stop(t+dur+0.03);
}
function tone(f0,f1,dur,type,vol,delay,panVal){voice(f0,f1,dur,type,vol,delay,"sfx",null,panVal)}
/* nhiễu qua bộ lọc quét tần số: whoosh cung tên, gió phép, nổ */
function noiseSweep(dur,f0,f1,vol,delay,type,q,bus,panVal){
 const out=busFor(bus);if(!AU.ctx||!out)return;
 const t=AU.ctx.currentTime+(delay||0);
 const src=AU.ctx.createBufferSource();src.buffer=AU.noiseBuf;
 src.loop=true;src.playbackRate.value=0.7+Math.random()*0.6;
 const f=AU.ctx.createBiquadFilter();f.type=type||"bandpass";
 f.Q.value=q||0.9;
 f.frequency.setValueAtTime(f0,t);
 f.frequency.exponentialRampToValueAtTime(Math.max(30,f1),t+dur);
 const g=AU.ctx.createGain();
 g.gain.setValueAtTime(0.0001,t);
 g.gain.exponentialRampToValueAtTime(Math.max(0.0002,vol),t+dur*0.25);
 g.gain.exponentialRampToValueAtTime(0.0001,t+dur);
 src.connect(f);f.connect(g);
 if(!connectOut(g,bus,panVal))return;
 src.start(t,Math.random()*0.5);src.stop(t+dur+0.03);
}
function noiseHit(dur,freq,vol,delay,panVal){
 noiseSweep(dur,freq||1200,(freq||1200)*0.35,vol||0.15,delay,"lowpass",0.7,"sfx",panVal);
}
/* gảy dây đàn lute/hạc: sóng tam giác + hài bậc 2 tắt nhanh */
function pluck(freq,vol,delay,bus,dur,panVal){
 dur=dur||0.55;
 voice(freq,freq*0.995,dur,"triangle",vol,delay,bus,0.004,panVal);
 voice(freq*2,freq*1.99,dur*0.4,"sine",vol*0.35,delay,bus,0.003,panVal);
 voice(freq*3,freq*2.98,dur*0.18,"sine",vol*0.12,delay,bus,0.002,panVal);
}
/* chuông kim loại: các hài không nguyên rung lâu */
function bell(freq,vol,delay,bus,dur,panVal){
 dur=dur||0.9;
 [1,2.76,5.4,8.9].forEach((m,i)=>
  voice(freq*m,freq*m*0.999,dur/(1+i*0.9),"sine",
   vol/[1,2.4,5,9][i],delay,bus,0.003,panVal));
}
/* lớp lấp lánh cao tần (Shimmer) & tụ lực kéo căng (Riser) cho mở Rương / Huyền Thoại */
function shimmer(baseFreq,vol,delay,dur,panVal){
 dur=dur||0.65;
 voice(baseFreq*2,baseFreq*2.02,dur,"sine",vol*0.45,delay,"sfx",0.02,panVal);
 voice(baseFreq*3,baseFreq*3.03,dur*0.75,"sine",vol*0.24,(delay||0)+0.03,"sfx",0.02,panVal);
 noiseSweep(dur*0.7,4800,8200,vol*0.18,delay,"highpass",1.2,"sfx",panVal);
}
function riser(f0,f1,dur,vol,delay){
 voice(f0,f1,dur,"triangle",vol*0.65,delay,"sfx",dur*0.55);
 voice(f0*1.5,f1*1.5,dur,"sine",vol*0.35,delay,"sfx",dur*0.65);
 noiseSweep(dur,600,4800,vol*0.38,delay,"bandpass",1.8,"sfx");
}
/* trống trầm / đá rơi: sine tụt tần + nhiễu trầm */
function thump(f0,f1,dur,vol,delay,bus,panVal){
 voice(f0,f1,dur,"sine",vol,delay,bus,0.005,panVal);
 noiseSweep(dur*0.7,420,90,vol*0.5,delay,"lowpass",0.6,bus,panVal);
}
/* gõ gỗ: xung tam giác ngắn + nhiễu dải hẹp */
function woodKnock(freq,vol,delay,panVal){
 voice(freq,freq*0.72,0.09,"triangle",vol,delay,"sfx",0.002,panVal);
 noiseSweep(0.05,freq*3,freq*1.6,vol*0.5,delay,"bandpass",2.2,"sfx",panVal);
}
/* sét lách tách: nhiều xung nhiễu cao tần ngẫu nhiên */
function crackle(count,span,vol,delay,panVal){
 for(let i=0;i<count;i++)
  noiseSweep(0.02+Math.random()*0.05,5200+Math.random()*3800,1800,
   vol*(0.5+Math.random()*0.7),(delay||0)+Math.random()*span,
   "highpass",0.8,"sfx",panVal);
}
/* hợp âm hạc rải lên: rương, thẻ, lên cấp */
function harpArp(notes,vol,step,delay,panVal){
 notes.forEach((f,i)=>pluck(f,vol,(delay||0)+i*(step||0.07),"sfx",0.8,panVal));
}
/* THANG NGŨ CUNG ĐÔ TRƯỞNG (C Major Pentatonic: C5->C7) cho PumpCoins & mua Cây Kỹ Năng */
const COIN_PENTATONIC=[523.25,587.33,659.25,783.99,880.00,1046.50,1174.66,1318.51,1567.98,1760.00,2093.00];
const BUY_ARP_NOTES=[523.25,659.25,783.99,1046.50,1318.51,1567.98];
function enqueueCoinChime(kind,panVal){
 if(!AU.ctx||!save.settings.sfx)return;
 if(AU.coinQ.length>=16)AU.coinQ.shift();
 AU.coinQ.push({kind:kind||"coin",pan:panVal||0});
 if(!AU.coinTimer)pumpCoinQueue();
}
function pumpCoinQueue(){
 if(!AU.coinQ.length){AU.coinTimer=null;return}
 const item=AU.coinQ.shift();
 const now=performance.now();
 /* Ngưng nhặt > 600ms thì reset chuỗi về bậc 0 */
 if(now-(AU.coinLastAt||0)>600)AU.coinStep=0;
 AU.coinLastAt=now;
 const idx=Math.min(AU.coinStep,COIN_PENTATONIC.length-1);
 const f=COIN_PENTATONIC[idx];
 AU.coinStep=Math.min(AU.coinStep+1,COIN_PENTATONIC.length-1);
 if(item.kind==="xp"){
  voice(f*1.5,f*1.505,0.16,"sine",0.032,0,"sfx",0.004,item.pan);
  voice(f*3,f*3.01,0.09,"triangle",0.014,0.015,"sfx",0.003,item.pan);
 }else{
  /* Vàng: nốt ngũ cung chính + hài chuông kim loại sáng, càng leo bậc càng lấp lánh */
  const boost=1+idx*0.03;
  voice(f*2,f*2.004,0.22,"triangle",0.048*boost,0,"sfx",0.003,item.pan);
  bell(f*2,0.034*boost,0.012,"sfx",0.26,item.pan);
  if(idx>=5)voice(f*4,f*4.01,0.18,"sine",0.022,0.02,"sfx",0.003,item.pan);
 }
 AU.coinTimer=setTimeout(pumpCoinQueue,50);
}
/* HÒA ÂM MỞ RƯƠNG 5 BẬC PHẨM CHẤT (chung giọng Đô Trưởng, không chỏi nốt) */
function sfxChestOpen(tier,durSec){
 if(!AU.ctx||!save.settings.sfx)return;
 const t=clamp(Math.floor(tier||1),1,5);
 const d=Math.max(0.45,Number(durSec)||0.9);
 /* Bậc 3+ nén nhẹ nhạc nền để nổi bật khoảnh khắc vỡ rương */
 if(t>=3)duckBgm(t>=4?0.45:0.62,d*0.95,1.15);
 /* Tiếng bản lề / lắc rương ban đầu */
 woodKnock(175+t*14,0.13,0);
 if(t>=3){
  /* Riser kéo căng tới đúng nhịp bật nắp */
  riser(220+t*22,523.25*(t>=5?1.5:1),d*0.72,t>=4?0.12:0.075,0.04);
 }else{
  voice(150,310,Math.min(0.32,d*0.55),"triangle",0.035,0.02,"sfx",0.06);
 }
 /* Nhịp bật nắp chính (~78% thời lượng animation) */
 const pop=d*0.78;
 if(t===1){
  /* Thường: 2 nốt sáng gọn */
  woodKnock(210,0.12,pop*0.9);
  harpArp([523.25,783.99],0.095,0.065,pop);
 }else if(t===2){
  /* Hiếm: arpeggio 3 nốt + chuông nhỏ */
  woodKnock(230,0.13,pop*0.9);
  harpArp([523.25,659.25,783.99],0.105,0.06,pop);
  bell(1567.98,0.045,pop+0.14,"sfx",0.55);
 }else if(t===3){
  /* Sử Thi: arpeggio 4 nốt + shimmer lấp lánh */
  thump(145,52,0.32,0.16,pop);
  harpArp([523.25,659.25,783.99,1046.50],0.115,0.055,pop);
  shimmer(783.99,0.09,pop+0.12,0.75);
  bell(2093.00,0.055,pop+0.20,"sfx",0.8);
 }else if(t===4){
  /* Huyền Thoại: Sub-bass boom + hợp âm 5 nốt + shimmer dày */
  thump(120,34,0.52,0.24,pop);
  harpArp([523.25,659.25,783.99,987.77,1046.50,1318.51],0.125,0.052,pop);
  shimmer(1046.50,0.11,pop+0.10,1.0);
  bell(2093.00,0.07,pop+0.22,"sfx",1.1);
  bell(2637.02,0.05,pop+0.30,"sfx",1.15);
 }else{
  /* Thần Thoại (7 Màu): Sub-bass sâu + cascade 7 nốt lên C7 + chuông thiên thần */
  thump(108,28,0.68,0.28,pop);
  harpArp([523.25,659.25,783.99,1046.50,1318.51,1567.98,2093.00],0.13,0.048,pop);
  shimmer(1046.50,0.13,pop+0.08,1.25,-0.35);
  shimmer(1318.51,0.13,pop+0.16,1.25,0.35);
  bell(2093.00,0.075,pop+0.24,"sfx",1.35,-0.25);
  bell(2637.02,0.065,pop+0.32,"sfx",1.4,0.25);
  bell(3135.96,0.055,pop+0.42,"sfx",1.5,0);
 }
}
/* Voice Bucket Limiter: chống quá tải số voice đồng thời mỗi nhóm khi đông quái */
const SFX_BUCKET_MAP={shoot:"proj",arrow:"proj",hit:"imp",die:"imp",crit:"imp",boom:"heavy",thunder:"heavy",zap:"elem",freeze:"elem"};
const SFX_BUCKET_LIMITS={proj:5,imp:5,heavy:3,elem:4};
const SFX_BUCKET_TTL={proj:180,imp:220,heavy:420,elem:260};
function claimSfxBucket(name,now){
 const bk=SFX_BUCKET_MAP[name];if(!bk)return true;
 const arr=AU.activeVoices[bk]||(AU.activeVoices[bk]=[]);
 const ttl=SFX_BUCKET_TTL[bk]||200;
 while(arr.length&&now-arr[0]>ttl)arr.shift();
 if(arr.length>=(SFX_BUCKET_LIMITS[bk]||5))return false;
 arr.push(now);
 return true;
}
let lastSfx={};
const SFX_GAPS={
 heal:650,freeze:240,zap:200,arrow:140,boom:150,
 hit:110,shoot:110,die:130,crit:120,coin:0,xp:0,buy:55
};
function sfx(name,opts){
 if(!AU.ctx||!save.settings.sfx)return;
 const pan=(opts&&typeof opts==="object")?(opts.pan!=null?opts.pan:panForX(opts.x)):0;
 /* Hàng đợi vàng / EXP leo thang ngũ cung (PumpCoins) không bị cắt gap cứng */
 if(name==="coin"){enqueueCoinChime("coin",pan);return}
 if(name==="xp"){enqueueCoinChime("xp",pan);return}
 const now=performance.now();
 /* chống chồng tiếng & giới hạn voice khi đông quái */
 const gap=SFX_GAPS[name]!=null?SFX_GAPS[name]:85;
 if(gap>0&&lastSfx[name]&&now-lastSfx[name]<gap)return;
 if(!claimSfxBucket(name,now))return;
 lastSfx[name]=now;
 switch(name){
  case "hit": /* kiếm/gậy chạm giáp: kim loại ngắn + gỗ */
   noiseSweep(0.06,3200,900,0.042,0,"bandpass",1.6,"sfx",pan);
   voice(rand(620,840),rand(300,420),0.06,"triangle",0.036,0,"sfx",null,pan);
   break;
  case "crit": /* chí mạng: chém gió + chuông nhỏ sáng */
   noiseSweep(0.14,900,4200,0.085,0,"bandpass",1.4,"sfx",pan);
   bell(rand(1560,1880),0.07,0.02,"sfx",0.45,pan);
   thump(210,80,0.14,0.09,0.01,"sfx",pan);
   break;
  case "die": /* quái ngã: thud trầm + hơi thở tắt */
   thump(rand(150,190),52,0.24,0.095,0,"sfx",pan);
   noiseSweep(0.20,1100,240,0.038,0.02,"bandpass",0.8,"sfx",pan);
   break;
  case "zap": /* sét giật: dịu hơn tránh chói tai */
   crackle(5,0.12,0.065,0,pan);
   voice(1700,240,0.15,"sawtooth",0.028,0,"sfx",null,pan);
   voice(900,180,0.17,"triangle",0.042,0.01,"sfx",null,pan);
   break;
  case "arrow": /* dây cung bật nhẹ */
   pluck(rand(180,220),0.065,0,"sfx",0.18,pan);
   noiseSweep(0.14,700,2800,0.042,0.01,"bandpass",1.8,"sfx",pan);
   break;
  case "boom": /* nổ pháo/hố đen */
   thump(130,32,0.55,0.26,0,"sfx",pan);
   noiseSweep(0.45,850,110,0.18,0,"lowpass",0.6,"sfx",pan);
   crackle(4,0.24,0.035,0.05,pan);
   break;
  case "freeze": /* kính băng dịu tai */
   bell(rand(1900,2200),0.048,0,"sfx",0.65,pan);
   crackle(4,0.16,0.022,0.02,pan);
   break;
  case "heal": /* hồi phục: dịu nhẹ, 2 nốt mềm không ồn ào */
   voice(523,523,0.34,"sine",0.024,0,"sfx",0.04,pan);
   voice(659,659,0.34,"sine",0.018,0.06,"sfx",0.04,pan);
   bell(1047,0.024,0.12,"sfx",0.55,pan);
   break;
  case "level": /* lên cấp: hạc rải + chuông ngân */
   harpArp([523.25,659.25,783.99,1046.50,1318.51],0.11,0.072);
   bell(1567.98,0.06,0.32,"sfx",1.1);
   break;
  case "card": /* thẻ phép hiện: hạc hai nốt + gió nhẹ */
   harpArp([783.99,1174.66],0.10,0.06,0,pan);
   noiseSweep(0.22,1200,3400,0.035,0,"bandpass",1.2,"sfx",pan);
   break;
  case "buy": { /* mua nâng cấp Cây Kỹ Năng: gỗ chắc tay + hợp âm leo thang khi mua liên tiếp */
   if(now-(AU.buyLastAt||0)>1400)AU.buyStep=0;
   AU.buyLastAt=now;
   const bi=Math.min(AU.buyStep,BUY_ARP_NOTES.length-1);
   AU.buyStep=Math.min(AU.buyStep+1,BUY_ARP_NOTES.length-1);
   const root=BUY_ARP_NOTES[bi];
   woodKnock(240+bi*24,0.11,0);
   pluck(root,0.095,0.01,"sfx",0.45);
   pluck(root*1.25,0.085,0.065,"sfx",0.5);
   bell(root*2,0.045,0.11,"sfx",0.55);
   break;
  }
  case "chest": /* rương gỗ mở: gọi hòa âm 5 bậc nếu có opts.tier */
   if(opts&&opts.tier){sfxChestOpen(opts.tier,opts.dur);break}
   voice(140,320,0.34,"sawtooth",0.028,0,"sfx",0.08,pan);
   woodKnock(190,0.14,0.3,pan);
   [2093,2637,3136].forEach((f,i)=>bell(f,0.045,0.34+i*0.07,"sfx",0.45,pan));
   break;
  case "build": /* xây tháp: búa gõ gỗ/đá ba nhịp */
   woodKnock(150,0.18,0,pan);woodKnock(175,0.16,0.13,pan);
   thump(120,55,0.24,0.16,0.26,"sfx",pan);
   noiseSweep(0.18,700,220,0.07,0.26,"lowpass",0.8,"sfx",pan);
   break;
  case "summon": /* triệu hồi Tướng: cổng phép mở + hạc */
   noiseSweep(0.5,500,2600,0.08,0,"bandpass",1.5,"sfx",pan);
   voice(392,784,0.5,"sine",0.07,0,"sfx",0.12,pan);
   harpArp([587.33,880,1174.66],0.08,0.09,0.08,pan);
   break;
  case "hurt": /* lâu đài trúng đòn: đá nứt + trống cảnh báo */
   thump(170,48,0.4,0.24);
   crackle(6,0.18,0.07,0.02);
   noiseSweep(0.3,800,180,0.14,0,"lowpass",0.7);
   break;
  case "roar": /* boss gầm: hai lớp saw trầm rung + hơi + ducking nhạc nền */
   duckBgm(0.52,0.85,1.1);
   voice(82,48,1.05,"sawtooth",0.20,0,"sfx",0.09,pan);
   voice(123,71,1.0,"sawtooth",0.11,0.04,"sfx",0.09,pan);
   voice(55,36,1.1,"triangle",0.22,0,"sfx",0.06,pan);
   noiseSweep(0.95,620,160,0.13,0.05,"bandpass",0.7,"sfx",pan);
   break;
  case "click": /* nút gỗ trong lâu đài */
   woodKnock(rand(520,600),0.09,0);
   break;
  case "thunder": /* sấm trời: crack đầu + rền trầm dài */
   crackle(10,0.1,0.16,0,pan);
   thump(96,28,1.0,0.32,0.03,"sfx",pan);
   noiseSweep(0.9,1100,90,0.22,0.03,"lowpass",0.55,"sfx",pan);
   break;
  case "shoot": /* tháp bắn: bật dây/nỏ ngắn, nhẹ để không chói */
   pluck(rand(300,380),0.045,0,"sfx",0.16,pan);
   noiseSweep(0.09,900,2600,0.03,0,"bandpass",1.7,"sfx",pan);
   break;
  case "whoosh": /* lướt gió / đạn bay nhanh */
   noiseSweep(0.16,650,2400,0.055,0,"bandpass",1.4,"sfx",pan);
   break;
 }
}
/* ============================================================
   NHẠC NỀN TÁCH KHÚC (0.1.67, Ngài chốt): menu / đầu trận /
   trận chính / Boss / thắng trận là các khe riêng trong
   BGM_TRACKS, thay file từng khúc độc lập, không dùng một
   bài cho mọi khúc.
   - Menu chính (0.1.70): "Cobblestone Sun" (file Ngài gửi),
     nhẹ thanh mượt dài. Đầu trận (wave 1-2): "Before the
     Siege". Chuyển menu -> đầu trận chồng mờ êm, vị trí từng
     bài nhớ riêng; menu nhỏ hơn đầu trận.
   - Trận chính (wave 3 trở đi, 0.1.69): "Call to the
     Ramparts" (file thứ hai Ngài gửi), loop nhẹ thanh mượt
     dài cho game indie chơi lâu, không căng kiểu Souls-like.
     Chuyển khúc chồng mờ êm, vị trí từng bài được nhớ riêng
     (Boss chen vào xong quay lại đúng chỗ đang phát).
   - Boss: khe riêng, chưa có file nên tạm dùng synth Boss
     riêng (trống chiến + ostinato trầm nhanh). Có file thì
     điền src + loopStart/loopEnd/crossfade vào khe boss.
   - Thắng trận: khe jingle riêng, chưa có file nên tạm dùng
     jingle synth riêng; phát một lần rồi về nhạc menu.
   Mọi khe đều đi qua musicBus nên tuân thủ đúng nút Nhạc nền
   và thanh âm lượng nhạc 0-10 (mặc định 5) trong Cài đặt.
   Nhạc chỉ phát sau tương tác đầu tiên (audioInit). */
/* 0.1.68 (Ngài chốt "nhạc quá căng làm nhẹ thôi"): hạ gain
   mọi khúc khoảng 5 dB so với 0.1.67: ở thanh nhạc mặc
   định 5 nhạc nghe thư giãn, không át SFX. Kéo thanh lên
   10 vẫn gấp đôi nếu Ngài muốn to hơn. 0.1.69 giữ mức nhẹ
   đó: menu 0,30 / đầu trận 0,36 / trận chính 0,40. */
const BGM_TRACKS={
 menu:{src:"assets/audio/cobblestone-sun.mp3",
  loopStart:0,loopEnd:110,crossfade:8,gain:0.30,loop:true},
 upgrades:{src:"assets/audio/before-the-siege.mp3",
  loopStart:0,loopEnd:105,crossfade:4.375,gain:0.32,loop:true},
 intro:{src:"assets/audio/before-the-siege.mp3",
  loopStart:0,loopEnd:105,crossfade:4.375,gain:0.36,loop:true},
 battle:{src:"assets/audio/call-to-the-ramparts.mp3",
  loopStart:0,loopEnd:168,crossfade:8,gain:0.38,loop:true},
 /* Map 1 — Thảo Nguyên (6 bài xoay vòng mỗi trận) */
 m1_0:{src:"assets/audio/call-to-the-ramparts.mp3",loopStart:0,loopEnd:168,crossfade:8,gain:0.38,loop:true},
 m1_1:{src:"assets/audio/before-the-hearth.mp3",loopStart:0,loopEnd:156,crossfade:8,gain:0.36,loop:true},
 m1_2:{src:"assets/audio/path-to-the-hearth.mp3",loopStart:0,loopEnd:170,crossfade:8,gain:0.36,loop:true},
 m1_3:{src:"assets/audio/where-the-current-bends.mp3",loopStart:0,loopEnd:168,crossfade:8,gain:0.36,loop:true},
 m1_4:{src:"assets/audio/where-the-river-widens.mp3",loopStart:0,loopEnd:162,crossfade:8,gain:0.36,loop:true},
 m1_5:{src:"assets/audio/lanterns-in-the-twilight.mp3",loopStart:0,loopEnd:170,crossfade:8,gain:0.36,loop:true},
 /* Map 2 — Sa Mạc Gió Cát (6 bài xoay vòng mỗi trận) */
 m2_0:{src:"assets/audio/blade-of-the-setting-sun.mp3",loopStart:0,loopEnd:163,crossfade:8,gain:0.36,loop:true},
 m2_1:{src:"assets/audio/oud-under-a-copper-sun.mp3",loopStart:0,loopEnd:170,crossfade:8,gain:0.36,loop:true},
 m2_2:{src:"assets/audio/sunrise-over-the-winding-sands.mp3",loopStart:0,loopEnd:164,crossfade:8,gain:0.36,loop:true},
 m2_3:{src:"assets/audio/the-nomads-golden-hour.mp3",loopStart:0,loopEnd:168,crossfade:8,gain:0.36,loop:true},
 m2_4:{src:"assets/audio/amber-currents.mp3",loopStart:0,loopEnd:168,crossfade:8,gain:0.36,loop:true},
 m2_5:{src:"assets/audio/shadows-over-ancient-stone.mp3",loopStart:0,loopEnd:167,crossfade:8,gain:0.36,loop:true},
 /* Map 3 — Đỉnh Tuyết Vĩnh Cửu (5 bài xoay vòng mỗi trận) */
 m3_0:{src:"assets/audio/crowned-in-rain.mp3",loopStart:0,loopEnd:164,crossfade:8,gain:0.36,loop:true},
 m3_1:{src:"assets/audio/boots-on-frozen-ground.mp3",loopStart:0,loopEnd:164,crossfade:8,gain:0.36,loop:true},
 m3_2:{src:"assets/audio/candlelight-on-ice.mp3",loopStart:0,loopEnd:165,crossfade:8,gain:0.36,loop:true},
 m3_3:{src:"assets/audio/the-frozen-hearth.mp3",loopStart:0,loopEnd:169,crossfade:8,gain:0.36,loop:true},
 m3_4:{src:"assets/audio/the-hearth-at-winters-edge.mp3",loopStart:0,loopEnd:150,crossfade:8,gain:0.36,loop:true},
 boss:{src:null,synth:"boss",
  loopStart:0,loopEnd:0,crossfade:2,gain:0.45,loop:true},
 victory:{src:null,synth:"victory",
  loopStart:0,loopEnd:0,crossfade:0,gain:0.5,loop:false}};
const BGM_MAP_POOLS={
 map1:["m1_0","m1_1","m1_2","m1_3","m1_4","m1_5"],
 map2:["m2_0","m2_1","m2_2","m2_3","m2_4","m2_5"],
 map3:["m3_0","m3_1","m3_2","m3_3","m3_4"]
};
const BGM_UPGRADES_POOL=[
 "upgrades",
 "m1_0","m1_1","m1_2","m1_3","m1_4","m1_5",
 "m2_0","m2_1","m2_2","m2_3","m2_4","m2_5",
 "m3_0","m3_1","m3_2","m3_3","m3_4"
];
function pickUpgradesBgm(forceNew){
 if(!forceNew&&AU._upTrack&&BGM_TRACKS[AU._upTrack])return AU._upTrack;
 const prev=AU._upTrack;
 const cands=BGM_UPGRADES_POOL.filter(k=>k!==prev&&BGM_TRACKS[k]);
 const chosen=cands[Math.floor(Math.random()*cands.length)]||"upgrades";
 AU._upTrack=chosen;
 return chosen;
}
function pickRunMapBgm(mapKey){
 if(!G)return "battle";
 if(G._bgmRunKey&&G._bgmRunMap===mapKey&&BGM_TRACKS[G._bgmRunKey])return G._bgmRunKey;
 const pool=BGM_MAP_POOLS[mapKey]||BGM_MAP_POOLS.map1;
 if(!AU._lastMapTrack)AU._lastMapTrack={};
 const prev=AU._lastMapTrack[mapKey];
 const cands=pool.length>1?pool.filter(k=>k!==prev):pool;
 const chosen=cands[Math.floor(Math.random()*cands.length)]||pool[0];
 AU._lastMapTrack[mapKey]=chosen;
 G._bgmRunMap=mapKey;
 G._bgmRunKey=chosen;
 return chosen;
}
/* Before the Siege gốc 126,17 giây, -12 LUFS, true peak
   +0,57 dB (vỡ đỉnh), cuối bài lặng 2,1 giây. Bản trong game
   đã cân xuống -16,8 LUFS, true peak -3,8 dB, cắt còn 110
   giây. Bài lặp chu kỳ 52,5 giây nên loop 105 giây (2 chu
   kỳ): điểm nối chồng mờ equal-power 4,375 giây bằng đoạn
   nhạc ngay sau loopEnd trộn dần vào đầu bài, dựng thẳng
   trên mẫu PCM đã giải mã nên vòng lặp không khựng, không
   hụt khoảng lặng của MP3.
   Call to the Ramparts gốc 179,85 giây, -11,72 LUFS, true
   peak +0,23 dB, cuối bài lặng 2,24 giây. Bản trong game cân
   xuống -17,2 LUFS, true peak -4,8 dB, cắt còn 176,2 giây.
   Loop dài 168 giây (gần trọn bài cho phiên chơi dài đỡ lặp
   tai): 8 giây cuối vòng (168-176, đoạn đầy) chồng mờ
   equal-power vào 8 giây mở đầu nhẹ, thành một nhịp thở êm
   trước khi bài dựng lại, không khựng, không lặng.
   Cobblestone Sun gốc 120,37 giây, -11,78 LUFS, cuối bài
   lặng 2,36 giây. Bản trong game cân xuống khoảng -17,3
   LUFS, cắt còn 118 giây; loop 110 giây, 8 giây cuối chồng
   mờ equal-power vào đầu bài, gain menu 0,30 nhẹ thanh. */
function bgmTrackKey(track){
 return track.src?track.src+"|"+track.loopStart+"|"+
  track.loopEnd+"|"+track.crossfade:"synth:"+track.synth;
}
function buildLoopBuffer(decoded,track){
 const sr=decoded.sampleRate;
 const start=Math.floor(track.loopStart*sr);
 const end=Math.min(decoded.length,Math.floor(track.loopEnd*sr));
 const xf=Math.min(Math.floor(track.crossfade*sr),
  end-start,decoded.length-end);
 const len=end-start;
 const out=AU.ctx.createBuffer(decoded.numberOfChannels,len,sr);
 for(let ch=0;ch<decoded.numberOfChannels;ch++){
  const src=decoded.getChannelData(ch),dst=out.getChannelData(ch);
  dst.set(src.subarray(start,end));
  /* đầu vòng lặp = nhạc tiếp nối sau loopEnd mờ dần sang
     đầu bài: mẫu đầu tiên nối đúng mẫu cuối vòng lặp */
  for(let i=0;i<xf;i++){
   const t=i/xf;
   dst[i]=src[end+i]*Math.cos(t*Math.PI/2)+
    src[start+i]*Math.sin(t*Math.PI/2);
  }
 }
 return out;
}
function loadBgmBuffer(track){
 const key=bgmTrackKey(track);
 if(AU.bgmBuffers[key])return Promise.resolve(AU.bgmBuffers[key]);
 if(AU.bgmLoading[key])return AU.bgmLoading[key];
 const url=(typeof assetURL==="function")?assetURL(track.src):track.src;
 AU.bgmLoading[key]=fetch(url)
  .then(r=>{if(!r.ok)throw new Error("bgm "+r.status);
   return r.arrayBuffer()})
  .then(ab=>new Promise((resolve,reject)=>{
   const p=AU.ctx.decodeAudioData(ab,resolve,reject);
   if(p&&p.catch)p.catch(()=>{});
  }))
  .then(decoded=>{
   const buf=track.loop?buildLoopBuffer(decoded,track):decoded;
   AU.bgmBuffers[key]=buf;
   delete AU.bgmLoading[key];
   return buf;
  })
  .catch(err=>{delete AU.bgmLoading[key];throw err});
 return AU.bgmLoading[key];
}
function syncHtmlBgmVolume(){
 if(!AU.bgmHtml||!AU.bgmHtmlTrack)return;
 const on=!!(save&&save.settings&&save.settings.music);
 AU.bgmHtml.volume=on?clamp(AU.bgmHtmlTrack.gain*bgmDuckFactor()*0.64*musicVolLevel()/5,0,1):0;
}
function stopHtmlBgm(){
 if(!AU.bgmHtml)return;
 try{
  if(AU.bgmTrackKey&&Number.isFinite(AU.bgmHtml.currentTime))
   AU.bgmPositions[AU.bgmTrackKey]=AU.bgmHtml.currentTime;
  AU.bgmHtml.pause();
 }catch(e){}
 AU.bgmHtml=null;AU.bgmHtmlTrack=null;
}
function startHtmlBgm(contextName,track){
 stopHtmlBgm();
 const key=bgmTrackKey(track);
 const url=(typeof assetURL==="function")?assetURL(track.src):track.src;
 const el=new Audio(url);
 el.loop=!!track.loop;
 AU.bgmHtml=el;AU.bgmHtmlTrack=track;AU.bgmTrackKey=key;
 syncHtmlBgmVolume();
 const savedPos=track.loop?(AU.bgmPositions[key]||0):0;
 if(savedPos>0){
  el.addEventListener("loadedmetadata",()=>{
   try{if(el.duration&&savedPos<el.duration)el.currentTime=savedPos}catch(e){}
  },{once:true});
 }
 const p=el.play();
 if(p&&p.catch)p.catch(()=>{});
}
function bgmPosition(){
 if(AU.bgmHtml)return AU.bgmHtml.currentTime||0;
 if(!AU.bgmSource||!AU.ctx)return AU.bgmPositions[AU.bgmTrackKey]||0;
 const pos=AU.bgmStartOffset+(AU.ctx.currentTime-AU.bgmStartedAt);
 return AU.bgmLoopDur>0?pos%AU.bgmLoopDur:pos;
}
function stopBgmSource(fade){
 stopHtmlBgm();
 if(!AU.bgmSource)return;
 const src=AU.bgmSource,gain=AU.bgmGain;
 if(AU.bgmTrackKey)AU.bgmPositions[AU.bgmTrackKey]=bgmPosition();
 AU.bgmSource=null;AU.bgmGain=null;AU.bgmTrackKey=null;
 AU.bgmGainTarget=0;
 try{
  const t=AU.ctx.currentTime;
  gain.gain.cancelScheduledValues(t);
  gain.gain.setValueAtTime(gain.gain.value,t);
  gain.gain.linearRampToValueAtTime(0.0001,t+Math.max(0.05,fade||0));
  src.stop(t+Math.max(0.05,fade||0)+0.05);
 }catch(e){try{src.stop()}catch(_){}}
}
function startBgmSource(contextName,track,buffer){
 const key=bgmTrackKey(track);
 const src=AU.ctx.createBufferSource();src.buffer=buffer;
 src.loop=!!track.loop;
 const gain=AU.ctx.createGain();
 const t=AU.ctx.currentTime;
 const target=track.gain*bgmDuckFactor();
 gain.gain.setValueAtTime(0.0001,t);
 gain.gain.linearRampToValueAtTime(target,t+1.2);
 src.connect(gain);gain.connect(AU.musicBus);
 const offset=track.loop?(AU.bgmPositions[key]||0)%buffer.duration:0;
 src.start(t,offset);
 AU.bgmSource=src;AU.bgmGain=gain;AU.bgmTrackKey=key;
 AU.bgmStartedAt=t;AU.bgmStartOffset=offset;
 AU.bgmLoopDur=track.loop?buffer.duration:0;
 AU.bgmGainTarget=target;
 if(!track.loop){
  AU.victoryUntil=t+buffer.duration;
  src.onended=()=>{if(AU.bgmSource===src){
   AU.bgmSource=null;AU.bgmGain=null;AU.bgmTrackKey=null;
   AU.bgmGainTarget=0;updateBgmContext(true)}};
 }
}
/* tạm dừng thì nhạc nhỏ lại, không tắt hẳn */
function bgmDuckFactor(){
 return (typeof G!=="undefined"&&G&&G.state==="paused")?0.45:1;
}
function desiredBgmContext(){
 if(typeof isStoryIntroOpen==="function"&&isStoryIntroOpen())return null;
 const upEl=typeof $==="function"?$("upgrades"):null;
 const inUpgrades=!!(upEl&&!upEl.classList.contains("hidden"));
 if(typeof screen==="undefined"||screen!=="game"||
  typeof G==="undefined"||!G)return inUpgrades?pickUpgradesBgm(false):"menu";
 if(G.over){
  if(G.victory&&AU.ctx&&AU.ctx.currentTime<AU.victoryUntil)
   return "victory";
  return inUpgrades?pickUpgradesBgm(false):"menu";
 }
 if(G.boss&&!G.boss.dead)return "boss";
 /* Nhạc riêng xoay vòng theo từng Map (không lặp lại bài vừa chơi) */
 if(G.isFrost)return pickRunMapBgm("map3");
 if(G.isDesert)return pickRunMapBgm("map2");
 return pickRunMapBgm("map1");
}
function setBgmContext(contextName){
 if(!AU.ctx)return;
 if(!contextName||!save.settings.music){
  if(AU.bgmContext!==null||AU.bgmSource){
   AU.bgmToken++;AU.bgmContext=null;stopBgmSource(0.4);
  }
  return;
 }
 const track=BGM_TRACKS[contextName];
 const key=bgmTrackKey(track);
 if(AU.bgmContext===contextName){
  /* cùng khúc: chỉ chỉnh gain (menu<->đầu trận cùng bản nhạc,
     tạm dừng nhỏ lại), không khởi động lại bài */
  if(AU.bgmHtml){syncHtmlBgmVolume();return}
  if(AU.bgmGain){
   const target=track.gain*bgmDuckFactor();
   if(Math.abs(target-AU.bgmGainTarget)>0.001){
    AU.bgmGainTarget=target;
    AU.bgmGain.gain.setTargetAtTime(target,AU.ctx.currentTime,0.35);
   }
  }
  return;
 }
 AU.bgmContext=contextName;
 const token=++AU.bgmToken;
 const isFileProto=typeof location!=="undefined"&&location.protocol==="file:";
 /* nạp sẵn bài trận chính ngay từ menu/đầu trận để tới
    wave 3 chuyển khúc liền mạch, không hụt chờ tải file */
 if(!isFileProto&&(contextName==="menu"||contextName==="intro"))
  loadBgmBuffer(BGM_TRACKS.battle).catch(()=>{});
 if(AU.bgmHtml&&AU.bgmTrackKey===key){
  AU.bgmHtmlTrack=track;syncHtmlBgmVolume();return;
 }
 if(AU.bgmSource&&AU.bgmTrackKey===key){
  /* menu <-> đầu trận cùng một bản: giữ nguyên vị trí đang phát */
  const target=track.gain*bgmDuckFactor();
  AU.bgmGainTarget=target;
  AU.bgmGain.gain.setTargetAtTime(target,AU.ctx.currentTime,0.5);
  return;
 }
 stopBgmSource(contextName==="victory"?0.8:1.5);
 if(!track.src){
  AU.bgmTrackKey=key;AU.step=0;AU.musicTimer=0;
  if(track.synth==="victory")playVictoryJingle();
  return;
 }
 if(isFileProto){
  startHtmlBgm(contextName,track);
  return;
 }
 loadBgmBuffer(track).then(buffer=>{
  if(token!==AU.bgmToken||AU.bgmContext!==contextName||
   !save.settings.music)return;
  startBgmSource(contextName,track,buffer);
 }).catch(()=>{
  if(token!==AU.bgmToken||AU.bgmContext!==contextName||
   !save.settings.music)return;
  startHtmlBgm(contextName,track);
 });
}
function updateBgmContext(force){
 if(!AU.ctx)return;
 const want=save.settings.music?desiredBgmContext():null;
 if(force||want!==AU.bgmContext||AU.bgmGain||AU.bgmHtml)
  setBgmContext(want);
}
/* synth Boss riêng (tạm, chờ file Boss): ostinato trầm nhanh
   + trống chiến, khác hẳn nhạc wave thường */
const BOSS_MELODY=[220,0,220,261,0,220,196,0,
 220,0,220,329,311,261,246,0];
const BOSS_BASS=[55,0,55,0,65,0,55,0,49,0,49,0,55,0,82,0];
function updateBossSynth(dt){
 AU.musicTimer-=dt;
 if(AU.musicTimer>0)return;
 AU.musicTimer=0.21;
 const step=AU.step%BOSS_MELODY.length;
 const note=BOSS_MELODY[step],bass=BOSS_BASS[step];
 if(note)voice(note,note*0.99,0.34,"sawtooth",0.015,0,"music",0.01);
 if(bass)voice(bass,bass*0.99,0.42,"triangle",0.06,0,"music",0.01);
 if(step%4===0)thump(98,46,0.34,0.055,0,"music");
 if(step===12)bell(466,0.017,0,"music",1.1);
 AU.step++;
}
/* jingle thắng trận riêng (tạm synth, chờ file jingle):
   hạc rải lên + chuông + trống mừng, khoảng 3 giây */
function playVictoryJingle(){
 if(!AU.ctx||!save.settings.music)return;
 AU.victoryUntil=AU.ctx.currentTime+3.2;
 [523,659,784,1047,1319,1568].forEach((f,i)=>
  pluck(f,0.05,i*0.13,"music",1.1));
 [784,1047,1319].forEach(f=>
  voice(f,f,1.6,"triangle",0.025,0.85,"music",0.03));
 bell(2093,0.028,0.9,"music",1.8);
 thump(130,65,0.5,0.055,0,"music");
 thump(130,65,0.6,0.055,0.42,"music");
}
/* gọi từ gameOver(true): chuyển sang khe thắng trận ngay */
function onVictoryMusic(){
 if(!AU.ctx)return;
 AU.victoryUntil=AU.ctx.currentTime+3.2;
 AU.bgmContext=null; /* ép setBgmContext chạy lại */
 setBgmContext("victory");
}
function updateMusic(dt){
 if(!AU.ctx)return;
 updateBgmContext(false);
 if(!save.settings.music)return;
 if(AU.bgmContext==="boss"&&!BGM_TRACKS.boss.src)
  updateBossSynth(dt);
}
/* móc kiểm chứng: khúc nhạc đang phát, vị trí, gain */
function bgmState(){
 return{context:AU.bgmContext,track:AU.bgmTrackKey,
  playing:!!(AU.bgmSource||(AU.bgmHtml&&!AU.bgmHtml.paused)),position:bgmPosition(),
  loopDur:AU.bgmLoopDur,gain:AU.bgmGain?AU.bgmGain.gain.value:(AU.bgmHtml?AU.bgmHtml.volume:0),
  musicVol:musicVolLevel(),musicOn:!!save.settings.music};
}
