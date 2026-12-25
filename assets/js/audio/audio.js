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
 /* trạng thái nhạc nền theo khúc (0.1.67) */
 bgmContext:null,bgmSource:null,bgmGain:null,bgmTrackKey:null,
 bgmHtml:null,bgmHtmlTrack:null,
 bgmStartedAt:0,bgmStartOffset:0,bgmLoopDur:0,bgmGainTarget:0,
 bgmBuffers:{},bgmLoading:{},bgmPositions:{},bgmToken:0,
 victoryUntil:0};
function audioInit(){
 if(AU.ctx){if(AU.ctx.state==="suspended")AU.ctx.resume();
  /* tương tác đầu tiên (hoặc lần chạm sau) mới phát nhạc nền */
  if(typeof updateBgmContext==="function")updateBgmContext(true);
  return}
 try{
  AU.ctx=new (window.AudioContext||window.webkitAudioContext)();
  const comp=AU.ctx.createDynamicsCompressor();
  comp.threshold.value=-18;comp.ratio.value=6;
  comp.connect(AU.ctx.destination);
  AU.master=AU.ctx.createGain();AU.master.gain.value=0.55;
  AU.master.connect(comp);
  AU.sfxBus=AU.ctx.createGain();
  AU.sfxBus.connect(AU.master);
  AU.musicBus=AU.ctx.createGain();
  AU.musicBus.connect(AU.master);
  applyAudioVolumes(true);
  /* đệm nhiễu dùng chung 1 giây, tránh cấp phát mỗi tiếng */
  const n=AU.ctx.sampleRate;
  AU.noiseBuf=AU.ctx.createBuffer(1,n,AU.ctx.sampleRate);
  const d=AU.noiseBuf.getChannelData(0);
  for(let i=0;i<n;i++)d[i]=Math.random()*2-1;
  updateBgmContext(true);
 }catch(e){}
}
/* ÂM LƯỢNG NHẠC / SFX (0.1.47, Ngài chốt): thanh kéo 0-10
   trong Cài đặt, mặc định 5 = đúng âm lượng trước đây
   (SFX bus 1, nhạc bus 0,8). Kéo lên 10 gấp đôi, kéo về 0
   câm hẳn; đổi mức là áp dụng ngay, vuốt gain êm 60ms
   không bụp tiếng. Bật/tắt riêng vẫn giữ như cũ. */
function musicVolLevel(){
 const v=Math.round(Number(save&&save.settings&&save.settings.musicVol));
 return Number.isFinite(v)?clamp(v,0,10):5;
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
 set(AU.musicBus,0.8*musicVolLevel()/5);
 if(typeof syncHtmlBgmVolume==="function")syncHtmlBgmVolume();
}
function busFor(bus){
 if(bus==="music")return save.settings.music?AU.musicBus:null;
 return save.settings.sfx?AU.sfxBus:null;
}
/* một dao động có bao hình mềm: tấn công nhanh, tắt dần mũ */
function voice(f0,f1,dur,type,vol,delay,bus,attack){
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
 o.connect(g);g.connect(out);o.start(t);o.stop(t+dur+0.03);
}
function tone(f0,f1,dur,type,vol,delay){voice(f0,f1,dur,type,vol,delay,"sfx")}
/* nhiễu qua bộ lọc quét tần số: whoosh cung tên, gió phép, nổ */
function noiseSweep(dur,f0,f1,vol,delay,type,q,bus){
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
 src.connect(f);f.connect(g);g.connect(out);
 src.start(t,Math.random()*0.5);src.stop(t+dur+0.03);
}
function noiseHit(dur,freq,vol,delay){
 noiseSweep(dur,freq||1200,(freq||1200)*0.35,vol||0.15,delay,"lowpass",0.7);
}
/* gảy dây đàn lute/hạc: sóng tam giác + hài bậc 2 tắt nhanh */
function pluck(freq,vol,delay,bus,dur){
 dur=dur||0.55;
 voice(freq,freq*0.995,dur,"triangle",vol,delay,bus,0.004);
 voice(freq*2,freq*1.99,dur*0.4,"sine",vol*0.35,delay,bus,0.003);
 voice(freq*3,freq*2.98,dur*0.18,"sine",vol*0.12,delay,bus,0.002);
}
/* chuông kim loại: các hài không nguyên rung lâu */
function bell(freq,vol,delay,bus,dur){
 dur=dur||0.9;
 [1,2.76,5.4,8.9].forEach((m,i)=>
  voice(freq*m,freq*m*0.999,dur/(1+i*0.9),"sine",
   vol/[1,2.4,5,9][i],delay,bus,0.003));
}
/* trống trầm / đá rơi: sine tụt tần + nhiễu trầm */
function thump(f0,f1,dur,vol,delay,bus){
 voice(f0,f1,dur,"sine",vol,delay,bus,0.005);
 noiseSweep(dur*0.7,420,90,vol*0.5,delay,"lowpass",0.6,bus);
}
/* gõ gỗ: xung tam giác ngắn + nhiễu dải hẹp */
function woodKnock(freq,vol,delay){
 voice(freq,freq*0.72,0.09,"triangle",vol,delay,"sfx",0.002);
 noiseSweep(0.05,freq*3,freq*1.6,vol*0.5,delay,"bandpass",2.2);
}
/* sét lách tách: nhiều xung nhiễu cao tần ngẫu nhiên */
function crackle(count,span,vol,delay){
 for(let i=0;i<count;i++)
  noiseSweep(0.02+Math.random()*0.05,5200+Math.random()*3800,1800,
   vol*(0.5+Math.random()*0.7),(delay||0)+Math.random()*span,
   "highpass",0.8);
}
/* hợp âm hạc rải lên: rương, thẻ, lên cấp */
function harpArp(notes,vol,step,delay){
 notes.forEach((f,i)=>pluck(f,vol,(delay||0)+i*(step||0.07),"sfx",0.8));
}
let lastSfx={};
function sfx(name){
 if(!AU.ctx||!save.settings.sfx)return;
 const now=performance.now();
 /* chống chồng tiếng khi hàng trăm quái/tháp cùng kêu */
 const gap=name==="hit"||name==="shoot"?95:70;
 if(lastSfx[name]&&now-lastSfx[name]<gap)return;
 lastSfx[name]=now;
 switch(name){
  case "hit": /* kiếm/gậy chạm giáp: kim loại ngắn + gỗ */
   noiseSweep(0.07,3400,900,0.06,0,"bandpass",1.6);
   voice(rand(620,840),rand(300,420),0.07,"triangle",0.05);
   break;
  case "crit": /* chí mạng: chém gió + chuông nhỏ sáng */
   noiseSweep(0.16,900,4200,0.11,0,"bandpass",1.4);
   bell(rand(1560,1880),0.09,0.02,"sfx",0.5);
   thump(210,80,0.16,0.12,0.01);
   break;
  case "die": /* quái ngã: thud trầm + hơi thở tắt */
   thump(rand(150,190),52,0.28,0.13);
   noiseSweep(0.24,1100,240,0.05,0.02,"bandpass",0.8);
   break;
  case "zap": /* sét giật: crackle + thân sét tụt tần */
   crackle(7,0.14,0.10);
   voice(1900,240,0.18,"sawtooth",0.045);
   voice(950,180,0.2,"triangle",0.06,0.01);
   break;
  case "arrow": /* dây cung bật + mũi tên xé gió */
   pluck(rand(180,220),0.10,0,"sfx",0.22);
   noiseSweep(0.18,700,3200,0.07,0.01,"bandpass",1.8);
   break;
  case "boom": /* nổ pháo/hố đen: trống trầm lớn + đá vỡ */
   thump(130,32,0.65,0.34);
   noiseSweep(0.55,900,110,0.24,0,"lowpass",0.6);
   crackle(5,0.3,0.05,0.05);
   break;
  case "freeze": /* kính băng: chuông cao + tinh thể lách tách */
   bell(rand(2093,2349),0.08,0,"sfx",0.8);
   crackle(6,0.22,0.035,0.02);
   noiseSweep(0.3,6800,4200,0.03,0,"highpass",0.7);
   break;
  case "heal": /* hồi phục: hợp âm ấm + chuông nhẹ */
   [523,659,784].forEach((f,i)=>{
    voice(f,f,0.55,"sine",0.055,i*0.07,"sfx",0.05);
    voice(f*1.005,f*1.005,0.55,"sine",0.03,i*0.07,"sfx",0.05);});
   bell(1047,0.05,0.16,"sfx",0.9);
   break;
  case "level": /* lên cấp: hạc rải + chuông ngân */
   harpArp([523,659,784,1047,1319],0.11,0.075);
   bell(1568,0.06,0.34,"sfx",1.1);
   break;
  case "card": /* thẻ phép hiện: hạc hai nốt + gió nhẹ */
   harpArp([784,1175],0.10,0.06);
   noiseSweep(0.22,1200,3400,0.035,0,"bandpass",1.2);
   break;
  case "chest": /* rương gỗ mở: bản lề kẽo kẹt + vàng leng keng */
   voice(140,320,0.34,"sawtooth",0.028,0,"sfx",0.08);
   woodKnock(190,0.14,0.3);
   [2093,2637,3136].forEach((f,i)=>bell(f,0.045,0.34+i*0.07,"sfx",0.45));
   break;
  case "coin": /* đồng vàng kim loại thật */
   bell(rand(2349,2794),0.055,0,"sfx",0.32);
   bell(rand(3136,3729),0.035,0.035,"sfx",0.26);
   break;
  case "build": /* xây tháp: búa gõ gỗ/đá ba nhịp */
   woodKnock(150,0.18,0);woodKnock(175,0.16,0.13);
   thump(120,55,0.24,0.16,0.26);
   noiseSweep(0.18,700,220,0.07,0.26,"lowpass",0.8);
   break;
  case "summon": /* triệu hồi Tướng: cổng phép mở + hạc */
   noiseSweep(0.5,500,2600,0.08,0,"bandpass",1.5);
   voice(392,784,0.5,"sine",0.07,0,"sfx",0.12);
   harpArp([587,880,1175],0.08,0.09,0.08);
   break;
  case "hurt": /* lâu đài trúng đòn: đá nứt + trống cảnh báo */
   thump(170,48,0.4,0.24);
   crackle(6,0.18,0.07,0.02);
   noiseSweep(0.3,800,180,0.14,0,"lowpass",0.7);
   break;
  case "roar": /* boss gầm: hai lớp saw trầm rung + hơi */
   voice(82,48,1.05,"sawtooth",0.20,0,"sfx",0.09);
   voice(123,71,1.0,"sawtooth",0.11,0.04,"sfx",0.09);
   voice(55,36,1.1,"triangle",0.22,0,"sfx",0.06);
   noiseSweep(0.95,620,160,0.13,0.05,"bandpass",0.7);
   break;
  case "click": /* nút gỗ trong lâu đài */
   woodKnock(rand(520,600),0.09,0);
   break;
  case "thunder": /* sấm trời: crack đầu + rền trầm dài */
   crackle(10,0.1,0.16);
   thump(96,28,1.0,0.32,0.03);
   noiseSweep(0.9,1100,90,0.22,0.03,"lowpass",0.55);
   break;
  case "shoot": /* tháp bắn: bật dây/nỏ ngắn, nhẹ để không chói */
   pluck(rand(300,380),0.045,0,"sfx",0.16);
   noiseSweep(0.09,900,2600,0.03,0,"bandpass",1.7);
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
 intro:{src:"assets/audio/before-the-siege.mp3",
  loopStart:0,loopEnd:105,crossfade:4.375,gain:0.36,loop:true},
 battle:{src:"assets/audio/call-to-the-ramparts.mp3",
  loopStart:0,loopEnd:168,crossfade:8,gain:0.40,loop:true},
 boss:{src:null,synth:"boss",
  loopStart:0,loopEnd:0,crossfade:2,gain:0.45,loop:true},
 victory:{src:null,synth:"victory",
  loopStart:0,loopEnd:0,crossfade:0,gain:0.5,loop:false}};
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
 AU.bgmHtml.volume=on?clamp(AU.bgmHtmlTrack.gain*bgmDuckFactor()*0.8*musicVolLevel()/5,0,1):0;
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
 if(typeof screen==="undefined"||screen!=="game"||
  typeof G==="undefined"||!G)return "menu";
 if(G.over){
  if(G.victory&&AU.ctx&&AU.ctx.currentTime<AU.victoryUntil)
   return "victory";
  return "menu";
 }
 if(G.boss&&!G.boss.dead)return "boss";
 /* đầu trận wave 1-2 giữ Before the Siege, wave 3 trở đi
    sang Call to the Ramparts (0.1.69); qua màn mới wave về
    1 lại thở nhẹ bằng bài đầu rồi mới vào trận chính */
 return (G.wave||1)<=2?"intro":"battle";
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
