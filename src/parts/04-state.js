/* ============ 4. 全域狀態與存檔系統 ============ */
const SAVE_KEY = 'catIsland_stage8_v1';
const ALL_SAVE_KEYS = ['catIsland_stage8_v1', 'catIsland_stage7_v1', 'catIsland_stage3_v1', 'catIsland_v1'];
const LEGACY_KEY = 'catIsland_v1';
const $ = id => document.getElementById(id);
const C = h => new THREE.Color(h);
const lerp = THREE.MathUtils.lerp, clamp = THREE.MathUtils.clamp;
const sstep = (a,b,x)=>{ const t = clamp((x-a)/(b-a),0,1); return t*t*(3-2*t); };
const isTouch = matchMedia('(pointer:coarse)').matches;

const inv = {};
ITEM_IDS.forEach(id => inv[id] = 0);

const MAX_BAG_WITH_PACK = 20;
const MAX_BAG_NO_PACK   = 4;

function detectDefaultLang(){
  try{
    const urlLang = new URLSearchParams(window.location.search).get('lang');
    if(urlLang === 'en' || urlLang === 'zh') return urlLang;
    const langs = (navigator.languages && navigator.languages.length) ? navigator.languages : [navigator.language || 'zh'];
    for(const l of langs){
      const low = String(l || '').toLowerCase();
      if(low.startsWith('zh')) return 'zh';
      if(low.startsWith('en')) return 'en';
    }
    const primary = String(langs[0] || '').toLowerCase();
    return primary.startsWith('zh') ? 'zh' : 'en';
  }catch(e){
    return 'zh';
  }
}

const state = {
  lang: detectDefaultLang(),
  h: 0.74,
  targetH: null,
  cycleMin: 30,
  paused: false,
  quality: isTouch ? 'medium' : 'high',
  volume: 0.8,
  muted: false,
  soundscape: true,
  sitting: false,
  layoutMode: 'auto', // 'auto' | 'desktop' | 'mobile'
  lastSavedTime: '',
  hasLoadedSave: false,
  hasBackpack: false, // 開局誕生於西側向陽草坡的霍比特貓咪花屋門口，可撿起門口小書包背在身上（或隨時按 B 放下）
  bagDropPos: {x: -21.6, z: 2.2},
  playerPos: {x: -20.2, z: 1.8, yaw: -1.52},
  unlockedRecipes: [],
  homeStorage: { mush_red: 2, veg_wild: 1 },
  npcData: {}
};
NPCS.forEach(n => {
  state.npcData[n.id] = {affection:0, gifted:false, questDone:false, questAccepted:(n.id==='bird'), lastTopics:[]};
});

function tStr(key, ...args){
  const dict = I18N[state.lang] || I18N.zh;
  let s = dict[key] !== undefined ? dict[key] : I18N.zh[key] || key;
  args.forEach((a,i)=>{ s = s.replace(`{${i}}`, a); });
  return s;
}
function itemName(id){ return ITEMS[id]?.[state.lang]?.name || ITEMS[id]?.zh?.name || id; }
function itemDesc(id){ return ITEMS[id]?.[state.lang]?.desc || ITEMS[id]?.zh?.desc || ''; }
function npcLocale(npc){ return npc[state.lang] || npc.zh; }

function formatTimeHMS(dateObj){
  const hh = String(dateObj.getHours()).padStart(2,'0');
  const mm = String(dateObj.getMinutes()).padStart(2,'0');
  const ss = String(dateObj.getSeconds()).padStart(2,'0');
  return `${hh}:${mm}:${ss}`;
}

function updateSaveUI(){
  const badge = $('saveStatusBadge');
  const info  = $('lblLastSaveInfo');
  const tLabel = state.lastSavedTime || formatTimeHMS(new Date());
  if(badge){
    badge.textContent = state.lang==='en' ? `💾 Saved ${tLabel.slice(0,5)}` : `💾 已存檔 ${tLabel.slice(0,5)}`;
  }
  if(info){
    info.textContent = state.lang==='en'
      ? `💾 Auto-Saved at ${tLabel} (Progress resumes automatically)`
      : `💾 上次存檔：${tLabel}（下次打開網頁會自動從此進度繼續）`;
  }
}

function buildSavePayload(){
  const npcPositions = {};
  if(typeof npcInstances !== 'undefined' && Array.isArray(npcInstances)){
    npcInstances.forEach(inst=>{
      npcPositions[inst.data.id] = {
        x: Number(inst.pos.x.toFixed(2)),
        z: Number(inst.pos.z.toFixed(2)),
        yaw: Number((inst.yaw||0).toFixed(2))
      };
    });
  }
  const nowStr = formatTimeHMS(new Date());
  state.lastSavedTime = nowStr;
  return {
    version: 10,
    savedAt: nowStr,
    inv,
    h: state.h,
    cycleMin: state.cycleMin,
    quality: state.quality,
    volume: state.volume,
    muted: state.muted,
    soundscape: state.soundscape,
    lang: state.lang,
    layoutMode: state.layoutMode,
    unlockedRecipes: state.unlockedRecipes,
    hasBackpack: state.hasBackpack,
    bagDropPos: state.bagDropPos,
    homeStorage: state.homeStorage,
    npcData: state.npcData,
    npcPositions,
    camYaw: (typeof cam !== 'undefined') ? Number(cam.yaw.toFixed(3)) : 0.6,
    playerPos: {
      x: Number(player.pos.x.toFixed(2)),
      z: Number(player.pos.z.toFixed(2)),
      yaw: Number(player.yaw.toFixed(2))
    }
  };
}

function save(showManualToast=false){
  try{
    const payload = buildSavePayload();
    localStorage.setItem(SAVE_KEY, JSON.stringify(payload));
    updateSaveUI();
    if(showManualToast && typeof toast === 'function'){
      if(typeof sfx !== 'undefined') sfx.ding();
      toast(state.lang==='en'
        ? `💾 Game progress saved at ${payload.savedAt}!`
        : `💾 遊戲進度已儲存 (${payload.savedAt})！下次打開將直接繼續進度。`);
    }
  }catch(e){}
}

function getBagTotal(){ let sum=0; for(const k of ITEM_IDS) sum+=(inv[k]||0); return sum; }
function getMaxBagCap(){ return state.hasBackpack ? MAX_BAG_WITH_PACK : MAX_BAG_NO_PACK; }

function applyLoadedSaveObject(s){
  if(!s || typeof s !== 'object') return false;
  if(s.inv){
    ITEM_IDS.forEach(k => { inv[k] = Math.max(0, (s.inv[k]|0)); });
  }
  if(typeof s.h === 'number' && !isNaN(s.h)) state.h = clamp(s.h, 0, 0.999);
  if(s.cycleMin) state.cycleMin = +s.cycleMin || 30;
  if(s.quality === 'high' || s.quality === 'medium' || s.quality === 'low') state.quality = s.quality;
  if(typeof s.volume === 'number') state.volume = clamp(s.volume, 0, 1);
  if(typeof s.muted === 'boolean') state.muted = s.muted;
  if(typeof s.soundscape === 'boolean') state.soundscape = s.soundscape;
  const urlLangOverride = new URLSearchParams(window.location.search).get('lang');
  if(urlLangOverride === 'zh' || urlLangOverride === 'en') state.lang = urlLangOverride;
  else if(s.lang === 'zh' || s.lang === 'en') state.lang = s.lang;
  if(s.layoutMode === 'auto' || s.layoutMode === 'desktop' || s.layoutMode === 'mobile') state.layoutMode = s.layoutMode;
  if(typeof s.savedAt === 'string') state.lastSavedTime = s.savedAt;
  if(Array.isArray(s.unlockedRecipes)) state.unlockedRecipes = s.unlockedRecipes.filter(r=>ITEMS[r]);
  if(typeof s.hasBackpack === 'boolean') state.hasBackpack = s.hasBackpack;
  if(s.bagDropPos && typeof s.bagDropPos.x === 'number') state.bagDropPos = s.bagDropPos;
  if(s.homeStorage && typeof s.homeStorage === 'object'){
    ITEM_IDS.forEach(k=>{
      if(typeof s.homeStorage[k]==='number') state.homeStorage[k] = Math.max(0, Math.floor(s.homeStorage[k]));
    });
  }
  if(s.npcData){
    for(const id in s.npcData){
      if(state.npcData[id]){
        state.npcData[id] = {
          affection: s.npcData[id].affection|0,
          gifted: !!s.npcData[id].gifted,
          questDone: !!s.npcData[id].questDone,
          questAccepted: s.npcData[id].questAccepted !== undefined ? !!s.npcData[id].questAccepted : (id==='bird'),
          lastTopics: Array.isArray(s.npcData[id].lastTopics) ? s.npcData[id].lastTopics.slice(-4) : []
        };
      }
    }
  }
  if(s.playerPos && typeof s.playerPos.x === 'number' && typeof s.playerPos.z === 'number'){
    const px = s.playerPos.x, pz = s.playerPos.z;
    if(Math.hypot(px, pz) < 58.0){
      state.playerPos = {x: px, z: pz, yaw: s.playerPos.yaw || 0};
    }
  }
  if(typeof s.camYaw === 'number' && !isNaN(s.camYaw)){
    state.savedCamYaw = s.camYaw;
  }
  if(s.npcPositions && typeof s.npcPositions === 'object'){
    state.savedNpcPositions = s.npcPositions;
  }
  state.hasLoadedSave = true;
  return true;
}

function loadSave(){
  try{
    let raw = null;
    for(const k of ALL_SAVE_KEYS){
      raw = localStorage.getItem(k);
      if(raw) break;
    }
    if(!raw) return;
    const s = JSON.parse(raw);
    applyLoadedSaveObject(s);
  }catch(e){}
}
