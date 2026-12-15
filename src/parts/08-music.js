/* ============ 8. 療癒系多樂器背景配樂（八音盒拇指琴＋溫暖毛氈鋼琴＋木吉他豎琴＋空間殘響）與精緻特效音 ============ */
let actx = null;
let masterBus = null;
let windGainNode = null;
let birdTimer = 2.5, bgmStepTimer = 0.25;
let bgmStep = 0;

function ctx(){
  if(!actx){
    try{
      actx = new (window.AudioContext||window.webkitAudioContext)();
      setupMasterBus(actx);
      setupContinuousWind(actx);
    }catch(e){}
  }
  if(actx && actx.state==='suspended') actx.resume().catch(()=>{});
  return actx;
}

// 建立溫暖空間殘響匯流排 (Warm Stereo Echo & Lowpass Bus)，讓八音盒與鋼琴擁有空氣感尾韻
function setupMasterBus(a){
  try{
    masterBus = a.createGain();
    masterBus.gain.value = 1.0;
    masterBus.connect(a.destination);

    const delay = a.createDelay(1.0);
    delay.delayTime.value = 0.27;
    const fb = a.createGain();
    fb.gain.value = 0.24;
    const lp = a.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.value = 1450;
    const wet = a.createGain();
    wet.gain.value = 0.22;

    masterBus.connect(delay);
    delay.connect(lp);
    lp.connect(fb);
    fb.connect(delay);
    lp.connect(wet);
    wet.connect(a.destination);
  }catch(e){
    masterBus = a ? a.destination : null;
  }
}

function outNode(a){
  return masterBus || a.destination;
}

function setupContinuousWind(a){
  try{
    const dur = 5;
    const len = a.sampleRate * dur;
    const buf = a.createBuffer(1, len, a.sampleRate);
    const data = buf.getChannelData(0);
    let b0 = 0, b1 = 0, b2 = 0;
    for(let i=0;i<len;i++){
      const w = Math.random()*2-1;
      b0 = 0.997 * b0 + w * 0.028;
      b1 = 0.985 * b1 + w * 0.045;
      b2 = 0.950 * b2 + w * 0.065;
      const fade = Math.sin((i/len)*Math.PI);
      data[i] = (b0 + b1 + b2) * 0.45 * (0.65 + 0.35*fade);
    }
    const src = a.createBufferSource();
    src.buffer = buf; src.loop = true;
    const filter = a.createBiquadFilter();
    filter.type = 'bandpass'; filter.frequency.value = 340; filter.Q.value = 1.4;
    windGainNode = a.createGain();
    windGainNode.gain.value = 0.0001;
    src.connect(filter); filter.connect(windGainNode); windGainNode.connect(a.destination);
    src.start();
  }catch(e){}
}

// 基礎合成器：支援柔和包絡與低通濾波修飾
function tone(f1,f2,dur,type='sine',vol=0.08,delay=0){
  const a = ctx(); if(!a || state.muted || state.volume<=0.01) return;
  const v = vol * state.volume;
  const o = a.createOscillator(), g = a.createGain(), lp = a.createBiquadFilter(), t0 = a.currentTime + delay;
  o.type = type;
  o.frequency.setValueAtTime(Math.max(f1, 20), t0);
  o.frequency.exponentialRampToValueAtTime(Math.max(f2, 20), t0 + dur);
  lp.type = 'lowpass';
  lp.frequency.setValueAtTime(Math.min(4800, Math.max(f1, f2)*3.2), t0);
  g.gain.setValueAtTime(0.0001, t0);
  g.gain.linearRampToValueAtTime(v, t0 + Math.min(0.018, dur*0.18));
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  o.connect(lp); lp.connect(g); g.connect(outNode(a));
  o.start(t0); o.stop(t0 + dur + 0.04);
}

// 樂器 1：溫暖毛氈鋼琴 (Warm Felt Piano) — 用於和弦伴奏與低音根音
function pianoNote(freq, dur=2.6, vol=0.036, delay=0){
  const a = ctx(); if(!a || state.muted || !state.soundscape || state.volume<=0.01) return;
  const v = vol * state.volume;
  const t0 = a.currentTime + delay;
  const o1 = a.createOscillator(), o2 = a.createOscillator();
  const lp = a.createBiquadFilter(), g1 = a.createGain(), g2 = a.createGain();
  o1.type = 'sine'; o1.frequency.setValueAtTime(freq, t0);
  o2.type = 'triangle'; o2.frequency.setValueAtTime(freq * 2.0, t0);
  lp.type = 'lowpass';
  lp.frequency.setValueAtTime(freq * 3.6, t0);
  lp.frequency.exponentialRampToValueAtTime(Math.max(260, freq * 1.3), t0 + dur * 0.8);

  g1.gain.setValueAtTime(0.0001, t0);
  g1.gain.linearRampToValueAtTime(v, t0 + 0.045);
  g1.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);

  g2.gain.setValueAtTime(0.0001, t0);
  g2.gain.linearRampToValueAtTime(v * 0.16, t0 + 0.02);
  g2.gain.exponentialRampToValueAtTime(0.0001, t0 + dur * 0.42);

  o1.connect(lp); o2.connect(g2); g2.connect(lp);
  lp.connect(g1); g1.connect(outNode(a));
  o1.start(t0); o1.stop(t0 + dur + 0.05);
  o2.start(t0); o2.stop(t0 + dur * 0.45);
}

// 樂器 2：清脆八音盒／拇指琴 (Kalimba / Celesta Music Box) — 用於輕快療癒主旋律
function kalimbaNote(freq, dur=1.45, vol=0.042, delay=0){
  const a = ctx(); if(!a || state.muted || !state.soundscape || state.volume<=0.01) return;
  const v = vol * state.volume;
  const t0 = a.currentTime + delay;
  const oMain = a.createOscillator(), oChime = a.createOscillator();
  const gMain = a.createGain(), gChime = a.createGain();
  oMain.type = 'sine';
  oMain.frequency.setValueAtTime(freq, t0);
  // 拇指琴金屬撥片特有的瞬態泛音 (3 倍頻微幅亮音)
  oChime.type = 'sine';
  oChime.frequency.setValueAtTime(freq * 3.0, t0);

  gMain.gain.setValueAtTime(0.0001, t0);
  gMain.gain.linearRampToValueAtTime(v, t0 + 0.012);
  gMain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);

  gChime.gain.setValueAtTime(0.0001, t0);
  gChime.gain.linearRampToValueAtTime(v * 0.14, t0 + 0.006);
  gChime.gain.exponentialRampToValueAtTime(0.0001, t0 + Math.min(0.18, dur * 0.22));

  oMain.connect(gMain); gMain.connect(outNode(a));
  oChime.connect(gChime); gChime.connect(outNode(a));
  oMain.start(t0); oMain.stop(t0 + dur + 0.04);
  oChime.start(t0); oChime.stop(t0 + 0.22);
}

// 樂器 3：木吉他／小豎琴撥弦 (Acoustic Guitar / Harp Pluck) — 用於輕快分解和弦節奏
function harpPluck(freq, dur=1.15, vol=0.028, delay=0){
  const a = ctx(); if(!a || state.muted || !state.soundscape || state.volume<=0.01) return;
  const v = vol * state.volume;
  const t0 = a.currentTime + delay;
  const o = a.createOscillator(), lp = a.createBiquadFilter(), g = a.createGain();
  o.type = 'triangle';
  o.frequency.setValueAtTime(freq, t0);
  lp.type = 'lowpass';
  lp.frequency.setValueAtTime(freq * 4.5, t0);
  lp.frequency.exponentialRampToValueAtTime(freq * 1.1, t0 + dur * 0.65);
  g.gain.setValueAtTime(0.0001, t0);
  g.gain.linearRampToValueAtTime(v, t0 + 0.015);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  o.connect(lp); lp.connect(g); g.connect(outNode(a));
  o.start(t0); o.stop(t0 + dur + 0.04);
}

function noiseBurst(dur,vol,freq=1000){
  const a = ctx(); if(!a || state.muted || state.volume<=0.01) return;
  const v = vol * state.volume;
  const n=Math.floor(a.sampleRate*dur), b=a.createBuffer(1,n,a.sampleRate), d=b.getChannelData(0);
  for(let i=0;i<n;i++) d[i]=(Math.random()*2-1)*Math.sin((i/n)*Math.PI);
  const s=a.createBufferSource(); s.buffer=b;
  const f=a.createBiquadFilter(); f.type='lowpass'; f.frequency.value=freq;
  const g=a.createGain(); g.gain.value=v; s.connect(f); f.connect(g); g.connect(outNode(a)); s.start();
}

// 全面重製的療癒系精緻互動音效 (Therapeutic & Musical Cozy SFX)
const sfx = {
  // 採集蘑菇與野菜：輕快上行拇指琴三和弦 (C5 -> E5 -> G5 -> C6) ＋ 柔和葉片摩挲聲
  pick:()=>{
    [523.25, 659.25, 783.99, 1046.50].forEach((f, i)=> tone(f, f*1.01, 0.22, 'sine', 0.065 - i*0.01, i*0.048));
    noiseBurst(0.22, 0.025, 720);
  },
  // 吹陣微風：溫暖風聲 ＋ 五聲調式日式風鈴叮咚 (Wind Chimes)
  breeze:()=>{
    noiseBurst(0.75, 0.036, 480);
    [1318.5, 1567.98, 1760.0, 2093.0, 2349.3].forEach((f, i)=>{
      if(Math.random() < 0.8) tone(f, f*1.005, 0.55, 'sine', 0.028, 0.06 + i*0.085 + Math.random()*0.04);
    });
  },
  // 蒲公英絨毛飄散：精靈般的水晶音樂盒上行琶音
  dandelion:()=>{
    [783.99, 987.77, 1174.66, 1567.98, 1975.53].forEach((f, i)=> tone(f, f*1.02, 0.34, 'sine', 0.032, i*0.055));
  },
  // 許願流星劃過：夢幻星塵豎琴滑音 (Celestial Harp Glissando)
  star:()=>{
    [1046.50, 1174.66, 1318.51, 1567.98, 1975.53, 2093.00, 2637.02].forEach((f, i)=>{
      tone(f, f*1.01, 0.55, 'sine', 0.038, i*0.055);
    });
  },
  // 拋竿：柔和竹竿破風聲 ＋ 水滴入水清脆啵聲
  cast:()=>{
    noiseBurst(0.20, 0.032, 680);
    tone(320, 680, 0.14, 'sine', 0.045, 0.08);
  },
  // 水花：雙重圓潤水泡音 (Liquid Plop)
  splash:()=>{
    tone(280, 640, 0.16, 'sine', 0.055, 0);
    tone(380, 820, 0.14, 'sine', 0.042, 0.06);
    noiseBurst(0.26, 0.038, 620);
  },
  // 魚咬鉤：溫潤木琴雙連擊 (Wood Marimba Double-Tap，移除刺耳方波！)
  bite:()=>{
    tone(587.33, 587.33, 0.12, 'triangle', 0.065, 0);
    tone(880.00, 880.00, 0.16, 'triangle', 0.075, 0.09);
    tone(360, 740, 0.12, 'sine', 0.045, 0.04);
  },
  // 釣起小魚：歡快《動森》風格五音慶祝旋律 (C5-D5-E5-G5-C6)
  catch:()=>{
    const notes = [523.25, 587.33, 659.25, 783.99, 1046.50];
    notes.forEach((f, i)=> tone(f, f, i===4 ? 0.48 : 0.20, 'triangle', 0.072, i*0.075));
    tone(523.25, 523.25, 0.45, 'sine', 0.045, 0.30);
    tone(659.25, 659.25, 0.45, 'sine', 0.045, 0.30);
  },
  // 提早拉竿或小提醒：柔和雙降木笛音
  miss:()=>{
    tone(440, 392, 0.18, 'sine', 0.048, 0);
    tone(392, 329.63, 0.26, 'sine', 0.042, 0.14);
  },
  // 烹飪滾沸：溫暖濃湯咕嘟氣泡聲
  boil:()=>{
    tone(240, 480, 0.13, 'sine', 0.048, 0);
    tone(310, 560, 0.12, 'sine', 0.040, 0.09);
    noiseBurst(0.15, 0.022, 520);
  },
  // 料理出爐／完成互動：豐滿大九和弦音樂盒琶音 (C5-E5-G5-B5-D6-G6)
  ding:()=>{
    [523.25, 659.25, 783.99, 987.77, 1174.66, 1567.98].forEach((f, i)=>{
      tone(f, f, 0.52, 'sine', 0.068 - i*0.005, i*0.065);
    });
  },
  // NPC 對話打字音：可愛溫潤的《動森》風木琴陶笛氣泡音
  talk:()=>{
    const scale = [440, 493.88, 523.25, 587.33, 659.25, 783.99, 880];
    const f = scale[Math.floor(Math.random()*scale.length)];
    tone(f*0.94, f*1.06, 0.068, 'sine', 0.032);
  },
  // 送禮與特產交換：溫暖療癒的 F 大七和弦豎琴滑音
  gift:()=>{
    [587.33, 698.46, 880.00, 1046.50, 1396.91].forEach((f, i)=>{
      tone(f, f*1.01, 0.38, 'sine', 0.062, i*0.068);
    });
  },
  // 林間雙聲部婉轉鳥鳴
  birdChirp:()=>{
    const notes = [1567.98, 1760.00, 1975.53, 2093.00, 2349.32];
    const f1 = notes[Math.floor(Math.random()*notes.length)];
    const f2 = notes[Math.floor(Math.random()*notes.length)];
    tone(f1, f1*1.12, 0.11, 'sine', 0.022, 0);
    tone(f2, f2*1.15, 0.13, 'sine', 0.020, 0.12);
    if(Math.random() > 0.35) tone(f1*1.25, f2, 0.16, 'sine', 0.018, 0.25);
  },
  cricket:()=>{
    const f0 = 3600 + Math.random()*240;
    for(let i=0;i<3;i++) tone(f0, f0, 0.035, 'sine', 0.009, i*0.055);
  },
  owl:()=>{
    tone(329.63, 293.66, 0.38, 'sine', 0.024, 0);
    tone(293.66, 261.63, 0.52, 'sine', 0.020, 0.46);
  },
  // 地面材質感知貓掌踏步與跳躍落地輕柔音效
  step:(kind)=>{
    const j = (Math.random() - 0.5) * 28;
    if(kind === 'water'){
      tone(520 + j*2, 860 + j*2, 0.075, 'sine', 0.022, 0);
      noiseBurst(0.08, 0.012, 880);
    } else if(kind === 'stone'){
      tone(310 + j, 185, 0.055, 'triangle', 0.020, 0);
    } else if(kind === 'jump'){
      tone(235, 455, 0.13, 'sine', 0.032, 0);
      noiseBurst(0.09, 0.012, 640);
    } else if(kind === 'land'){
      tone(175, 92, 0.11, 'sine', 0.035, 0);
      noiseBurst(0.10, 0.016, 480);
    } else {
      noiseBurst(0.075, 0.011, 960);
      tone(195 + j*0.6, 130, 0.048, 'sine', 0.012, 0);
    }
  }
};

// 久石讓／《動物森友會》風格 8 小節療癒和弦與輕快八音盒主旋律譜表 (C 大調 / F Lydian 溫暖牧歌進行)
// 每個小節包含：底層毛氈鋼琴和弦 (chord)、木吉他分解伴奏音 (arp)，以及 4 拍輕快八音盒主旋律 (melodyDay / melodyNight)
const HEALING_PROGRESSION = [
  // Bar 1: Fmaj7 (溫暖晨光)
  { chord:[174.61, 261.63, 349.23, 440.00, 523.25], arp:[349.23, 440.00, 523.25, 659.25],
    day:[659.25, 783.99, 880.00, 1046.50], night:[659.25, 0, 523.25, 587.33] },
  // Bar 2: G6 (微風漫步)
  { chord:[196.00, 293.66, 392.00, 493.88, 587.33], arp:[392.00, 493.88, 587.33, 659.25],
    day:[987.77, 880.00, 783.99, 659.25],  night:[783.99, 0, 659.25, 587.33] },
  // Bar 3: Em7 (樹影搖曳)
  { chord:[164.81, 246.94, 329.63, 392.00, 493.88], arp:[329.63, 392.00, 493.88, 587.33],
    day:[587.33, 659.25, 783.99, 659.25],  night:[523.25, 0, 493.88, 392.00] },
  // Bar 4: Am9 (花香茶屋)
  { chord:[220.00, 329.63, 440.00, 523.25, 587.33], arp:[329.63, 440.00, 523.25, 659.25],
    day:[523.25, 587.33, 659.25, 880.00],  night:[440.00, 523.25, 659.25, 0] },
  // Bar 5: Dm9 (溪水潺潺)
  { chord:[146.83, 293.66, 349.23, 440.00, 523.25], arp:[293.66, 349.23, 440.00, 587.33],
    day:[783.99, 659.25, 587.33, 659.25],  night:[587.33, 0, 523.25, 440.00] },
  // Bar 6: G13 (大風車遠眺)
  { chord:[196.00, 293.66, 349.23, 440.00, 493.88], arp:[349.23, 392.00, 493.88, 659.25],
    day:[783.99, 880.00, 987.77, 783.99],  night:[493.88, 0, 587.33, 659.25] },
  // Bar 7: Cmaj9 (浮島晴空)
  { chord:[130.81, 261.63, 329.63, 392.00, 493.88], arp:[261.63, 329.63, 392.00, 587.33],
    day:[1046.50, 987.77, 783.99, 659.25], night:[523.25, 659.25, 783.99, 0] },
  // Bar 8: C6/9 (溫暖歸途)
  { chord:[130.81, 261.63, 329.63, 440.00, 587.33], arp:[329.63, 392.00, 440.00, 523.25],
    day:[587.33, 659.25, 783.99, 0],       night:[659.25, 0, 523.25, 0] }
];

function updateSoundscape(dt){
  if(windGainNode && actx){
    const targetGain = (!state.muted && state.soundscape) ? (0.014 * state.volume * (state.sitting ? 1.35 : 1.0)) : 0.0001;
    windGainNode.gain.setTargetAtTime(targetGain, actx.currentTime, 0.25);
  }
  if(!actx || state.muted || !state.soundscape) return;

  // 輕快愉悅的多樂器節拍序列器（每拍約 0.44 秒，夜晚或坐下休息時略微放慢更顯靜謐）
  const isNight = (state.h < 0.22 || state.h > 0.82);
  const stepDur = isNight ? 0.56 : (state.sitting ? 0.48 : 0.42);
  bgmStepTimer -= dt;
  if(bgmStepTimer <= 0){
    bgmStepTimer = stepDur;
    const barIdx = Math.floor(bgmStep / 4) % HEALING_PROGRESSION.length;
    const beat   = bgmStep % 4;
    const bar    = HEALING_PROGRESSION[barIdx];
    bgmStep = (bgmStep + 1) % (HEALING_PROGRESSION.length * 4);

    // 第 0 拍：毛氈鋼琴彈奏溫暖和弦琶音
    if(beat === 0){
      bar.chord.forEach((f, idx)=>{
        pianoNote(f, stepDur * 4.2, idx === 0 ? 0.026 : 0.022, idx * 0.055);
      });
    }
    // 每一拍：木吉他／小豎琴輕柔分解伴奏
    const arpFreq = bar.arp[beat];
    if(arpFreq){
      harpPluck(arpFreq, stepDur * 2.1, isNight ? 0.018 : 0.024, 0.02);
    }
    // 八音盒／拇指琴演奏輕快主旋律
    const melArr = isNight ? bar.night : bar.day;
    const melFreq = melArr[beat];
    if(melFreq > 0){
      kalimbaNote(melFreq, stepDur * 2.6, isNight ? 0.028 : 0.036, 0.01);
      // 偶爾加上八度高音星光泛音點綴
      if(beat === 2 && Math.random() < 0.45){
        kalimbaNote(melFreq * 1.5, stepDur * 1.8, 0.016, stepDur * 0.5);
      }
    }
  }

  birdTimer -= dt;
  if(birdTimer <= 0){
    if(isNight){
      birdTimer = 3.8 + Math.random()*4.2;
      if(Math.random() < 0.72) sfx.cricket();
      else sfx.owl();
    } else {
      birdTimer = 4.2 + Math.random()*5.0;
      sfx.birdChirp();
    }
  }
}
