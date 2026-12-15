/* ============ 29. UI 事件與 afield 風格底部控制列 ============ */
let toastTimer;
function toast(msg){ const t=$('toast'); t.textContent=msg; t.style.display='block'; clearTimeout(toastTimer); toastTimer=setTimeout(()=>t.style.display='none',3400); }

// 分類折疊式膠囊收納塢點擊展開／收合邏輯
document.querySelectorAll('.dock-tab[data-dock-target]').forEach(tab=>{
  tab.addEventListener('click', e=>{
    e.stopPropagation();
    ctx();
    const targetId = tab.getAttribute('data-dock-target');
    const pop = $(targetId);
    if(!pop) return;
    const isOpen = pop.classList.contains('open');
    closeDockPopovers();
    if(!isOpen){
      pop.classList.add('open');
      tab.classList.add('open');
      if(document.body) document.body.classList.add('dock-open');
      sfx.talk();
    }
  });
});

// 存檔管理與雙端排版切換按鈕事件
if($('btnManualSave')) $('btnManualSave').addEventListener('click', ()=>{ ctx(); save(true); closeDockPopovers(); });
if($('saveStatusBadge')) $('saveStatusBadge').addEventListener('click', ()=>{ ctx(); save(true); });

if($('btnExportSave')) $('btnExportSave').addEventListener('click', ()=>{
  ctx();
  save(false);
  const dataStr = JSON.stringify(buildSavePayload(), null, 2);
  const blob = new Blob([dataStr], {type: 'application/json'});
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `floating-island-cat-save-${new Date().toISOString().slice(0,10)}.json`;
  document.body.appendChild(a);
  a.click();
  setTimeout(()=>{ a.remove(); URL.revokeObjectURL(url); }, 200);
  sfx.ding();
  toast(state.lang==='en' ? '📤 Save file exported (.json)!' : '📤 已匯出遊戲存檔備份檔 (.json)！');
});

if($('btnImportSave') && $('inpImportSave')){
  $('btnImportSave').addEventListener('click', ()=>{ ctx(); $('inpImportSave').click(); });
  $('inpImportSave').addEventListener('change', e=>{
    const file = e.target.files && e.target.files[0];
    if(!file) return;
    const reader = new FileReader();
    reader.onload = ev=>{
      try{
        const parsed = JSON.parse(ev.target.result);
        if(applyLoadedSaveObject(parsed)){
          player.pos.set(state.playerPos.x, getWalkableFloorY(state.playerPos.x, state.playerPos.z), state.playerPos.z);
          player.yaw = state.playerPos.yaw || 0;
          if(typeof state.savedCamYaw === 'number') cam.yaw = state.savedCamYaw;
          syncCabinet3DModels();
          syncBackpackVisuals();
          applyI18nUI();
          applyEnvironment();
          save(false);
          closeDockPopovers();
          sfx.ding();
          toast(state.lang==='en' ? '📥 Save file loaded! Welcome back!' : '📥 成功讀取存檔檔！已恢復您的全部進度！');
        }
      }catch(err){
        sfx.miss();
        toast(state.lang==='en' ? '⚠️ Invalid save file.' : '⚠️ 存檔檔案格式不正確。');
      }
      e.target.value = '';
    };
    reader.readAsText(file);
  });
}

if($('btnToggleLayoutMode')) $('btnToggleLayoutMode').addEventListener('click', ()=>{
  ctx();
  const order = ['auto', 'mobile', 'desktop'];
  const idx = (order.indexOf(state.layoutMode) + 1) % order.length;
  state.layoutMode = order[idx];
  applyLayoutMode();
  save(false);
  sfx.talk();
});

// 關閉網頁、重新整理或手機切換 App 時自動即時存檔，確保進度 100% 不遺失！
addEventListener('beforeunload', ()=>save(false));
document.addEventListener('visibilitychange', ()=>{
  if(document.visibilityState === 'hidden'){
    save(false);
    if(actx && actx.state === 'running') actx.suspend().catch(()=>{});
  } else if(document.visibilityState === 'visible'){
    clock.getDelta();
    if(actx && actx.state === 'suspended' && !state.muted) actx.resume().catch(()=>{});
  }
});

$('btnSettings').addEventListener('click', togglePanel);
$('btnClose').addEventListener('click', ()=>closePanels());
$('btnCookOpen').addEventListener('click', ()=>openCookPanel());
$('btnBag').addEventListener('click', toggleBag);
$('btnBagClose').addEventListener('click', ()=>closePanels());
$('btnRecipes').addEventListener('click', toggleRecipes);
$('btnRecipeClose').addEventListener('click', ()=>closePanels());
$('btnCookClose').addEventListener('click', ()=>closePanels());
$('btnHelp').addEventListener('click', ()=>{ const h=$('help'); h.style.display = h.style.display==='block'?'none':'block'; });

$('btnSoundscape').addEventListener('click', ()=>{
  ctx();
  state.soundscape = !state.soundscape;
  $('lblBtnSound').textContent = state.soundscape ? tStr('btnSoundOn') : tStr('btnSoundOff');
  save();
});

document.querySelectorAll('#lightDial .dial-btn').forEach(btn=>{
  btn.addEventListener('click', ()=>{
    ctx();
    state.targetH = parseFloat(btn.getAttribute('data-time'));
    document.querySelectorAll('#lightDial .dial-btn').forEach(b=>b.classList.remove('active'));
    btn.classList.add('active');
    sfx.breeze();
  });
});

$('btnSit').addEventListener('click', ()=>{ ctx(); setSitting(!state.sitting); });
$('btnStandUp').addEventListener('click', ()=>{ ctx(); setSitting(false); });
$('btnBreeze').addEventListener('click', ()=>{
  ctx();
  triggerGust(player.pos.x, player.pos.z, 1.8);
  spawnForageBreezeParticles(player.pos.x, player.pos.z);
  sfx.breeze();
});
$('btnStarWish').addEventListener('click', ()=>{
  ctx();
  spawnShootingStar(null, true);
});

$('selLang').addEventListener('change', e=>{
  state.lang = e.target.value;
  applyI18nUI();
  save();
});
$('rngVolume').addEventListener('input', e=>{
  state.volume = +e.target.value;
  $('valVolume').textContent = Math.round(state.volume*100)+'%';
  save();
});
$('selQuality').addEventListener('change', e=>{ setQuality(e.target.value); save(); });
$('selCycle').addEventListener('change', e=>{ state.cycleMin = +e.target.value; save(); });
$('chkPause').addEventListener('change', e=>{ state.paused = e.target.checked; });
$('chkMute').addEventListener('change', e=>{ state.muted = e.target.checked; save(); });
$('rngTime').addEventListener('input', e=>{ state.h = +e.target.value; state.targetH = null; updateHUD(); });

$('btnReset').addEventListener('click', ()=>{
  $('btnResetConfirm').style.display = 'inline-flex';
});
$('btnResetConfirm').addEventListener('click', ()=>{
  ITEM_IDS.forEach(id=>inv[id]=0);
  state.unlockedRecipes = [];
  state.h = 0.74;
  state.targetH = null;
  NPCS.forEach(n=>{ state.npcData[n.id] = {affection:0, gifted:false, questDone:false, lastTopics:[]}; });
  state.hasBackpack = false;
  state.bagDropPos = {x: -21.6, z: 2.2};
  state.homeStorage = { mush_red: 2, veg_wild: 1 };
  player.pos.set(-20.2, getWalkableFloorY(-20.2, 1.8), 1.8);
  player.yaw = -1.52;
  try{ ALL_SAVE_KEYS.forEach(k => localStorage.removeItem(k)); }catch(e){}
  syncCabinet3DModels();
  syncBackpackVisuals();
  renderQuestTracker();
  save();
  updateDockTabLabels();
  applyLayoutMode();
  updateSaveUI();
  renderBag();
  renderRecipes();
  $('btnResetConfirm').style.display = 'none';
  toast(tStr('resetDone'));
});

$('btnDlgTalk').addEventListener('click', async ()=>{
  if(!activeNpc) return;
  const n = activeNpc.data;
  const st = state.npcData[n.id];
  const reply = await generateNpcReply(n.id, '', {
    h: state.h,
    periodIdx: periodIndex(state.h),
    affection: st.affection,
    gifted: st.gifted
  });
  startTypewriter(reply);
});
$('btnDlgQuest').addEventListener('click', completeNpcQuest);
$('btnDlgTrade').addEventListener('click', ()=>{
  const open = $('dlgTradeRow').style.display==='block';
  $('dlgTradeRow').style.display = open ? 'none' : 'block';
  $('dlgGiftRow').style.display = 'none';
  $('dlgAskRow').style.display = 'none';
  if(!open) renderTradeList();
});
$('btnDlgGift').addEventListener('click', ()=>{
  const open = $('dlgGiftRow').style.display==='block';
  $('dlgGiftRow').style.display = open ? 'none' : 'block';
  $('dlgTradeRow').style.display = 'none';
  $('dlgAskRow').style.display = 'none';
  if(!open) renderGiftList();
});
$('btnTogglePack').addEventListener('click', ()=>toggleBackpackState());
$('btnBagDropToggle').addEventListener('click', ()=>toggleBackpackState());
$('btnStorageClose').addEventListener('click', ()=>closePanels());
$('btnStoreAllIng').addEventListener('click', ()=>{
  let moved = 0;
  ITEM_IDS.forEach(id=>{
    if((inv[id]||0) > 0){
      state.homeStorage[id] = (state.homeStorage[id]||0) + inv[id];
      moved += inv[id];
      inv[id] = 0;
    }
  });
  if(moved > 0){
    sfx.ding();
    syncCabinet3DModels();
    renderStoragePanel();
    renderBag();
    save();
    toast(tStr('catHouseToast'));
  }
});
$('btnDlgAsk').addEventListener('click', ()=>{
  const row = $('dlgAskRow');
  const open = row.style.display === 'block';
  $('dlgGiftRow').style.display = 'none';
  if(!open){ row.style.display = 'block'; $('inpNpcAsk').focus(); }
  else row.style.display = 'none';
});
async function sendFreeChat(){
  if(!activeNpc) return;
  const inp = $('inpNpcAsk');
  const txt = inp.value.trim();
  if(!txt) return;
  inp.value = '';
  const n = activeNpc.data;
  const st = state.npcData[n.id];
  const reply = await generateNpcReply(n.id, txt, {
    h: state.h,
    periodIdx: periodIndex(state.h),
    affection: st.affection,
    gifted: st.gifted
  });
  startTypewriter(reply);
}
$('btnSendAsk').addEventListener('click', sendFreeChat);
$('btnDlgBye').addEventListener('click', ()=>closePanels(true));

if($('btnQuickLang')){
  $('btnQuickLang').addEventListener('click', ()=>{
    state.lang = state.lang === 'en' ? 'zh' : 'en';
    applyI18nUI();
    save();
  });
}

function applyI18nUI(){
  const isEn = state.lang === 'en';
  document.documentElement.lang = isEn ? 'en' : 'zh-Hant';
  document.title = isEn ? "Sesame's Adventure · 芝麻歷險記" : "芝麻歷險記 Sesame's Adventure";
  if($('btnQuickLang')) $('btnQuickLang').textContent = isEn ? '🌐 中文' : '🌐 EN';
  if(typeof updateDockTabLabels === 'function') updateDockTabLabels();
  if($('popTitleBag'))  $('popTitleBag').textContent  = isEn ? '🎒 Backpack & Island Cooking' : '🎒 隨身行囊與島嶼料理';
  if($('popTitleAct'))  $('popTitleAct').textContent  = isEn ? '🌿 Relaxing Island Actions' : '🌿 浮島放鬆與自然微互動';
  if($('popTitleLight'))$('popTitleLight').textContent= isEn ? '🌤️ Time of Day & Lighting' : '🌤️ 切換浮島日夜光影與互動提示';
  if($('popTitleSys'))  $('popTitleSys').textContent  = isEn ? '🎹 Soundscape, Guide & Settings' : '🎹 療癒配樂、操作說明與系統設定';
  if($('titleStorage')) $('titleStorage').textContent = isEn ? '📦 Cat Burrow Basket Storage (1:1 3D)' : '📦 貓咪花屋藤籃儲物櫃（1:1 實體展示）';
  if($('storageSub'))   $('storageSub').textContent   = isEn
    ? 'Items placed into the burrow baskets are displayed 1:1 in 3D inside your Hobbit flower burrow!'
    : '將小書包裡的物品放入花屋藤籃後，室內壁龕藤籃上會 1:1 同步擺出對應數量與形狀的 3D 模型！';
  if($('btnStoreAllIng')) $('btnStoreAllIng').textContent = isEn ? '📥 Store All Items' : '📥 一鍵存入全部物品';
  if($('btnDlgTrade'))    $('btnDlgTrade').textContent    = tStr('dlgTrade');
  if($('lblSelectTrade')) $('lblSelectTrade').textContent = isEn ? '🐾 Trade your harvest for island friends’ special goodies:' : '🐾 拿手邊的收穫跟夥伴換私房好物吧：';
  if($('btnClose'))       $('btnClose').textContent       = isEn ? 'Close' : '關閉';
  $('lblBtnSound').textContent = state.soundscape ? tStr('btnSoundOn') : tStr('btnSoundOff');
  $('lblBtnCook').textContent = tStr('btnCook');
  $('lblBtnBag').textContent = tStr('btnBag');
  $('lblBtnRecipes').textContent = tStr('btnRecipes');
  $('lblBtnHelp').textContent = tStr('btnHelp');
  $('lblBtnSettings').textContent = tStr('btnSettings');
  $('btnAct').textContent = tStr('btnActShort');
  $('btnJump').textContent = tStr('btnJumpShort');
  $('lblDial').textContent = tStr('lblDial');
  $('dialDawn').textContent = tStr('dialDawn');
  if($('dialDay')) $('dialDay').textContent = tStr('dialDay');
  $('dialNoon').textContent = tStr('dialNoon');
  $('dialDusk').textContent = tStr('dialDusk');
  $('dialNight').textContent = tStr('dialNight');
  $('btnSit').textContent = tStr('btnSit');
  $('btnStandUp').textContent = tStr('btnStandUp');
  $('btnBreeze').textContent = tStr('btnBreeze');
  $('btnStarWish').textContent = tStr('btnStarWish');
  $('sitQuote').textContent = tStr('sitQuote');
  $('hintMove').innerHTML = tStr('hintMove');
  $('hintClick').innerHTML = tStr('hintClick');
  $('hintDandelion').innerHTML = tStr('hintDandelion');
  $('hintStar').innerHTML = tStr('hintStar');
  $('help').innerHTML = tStr('helpHtml');
  $('titleBag').textContent = tStr('titleBag');
  $('bagSub').textContent = tStr('bagSub');
  $('titleCook').textContent = tStr('titleCook');
  $('btnStartCook').textContent = tStr('cookStart');
  $('btnClearCook').textContent = tStr('cookClear');
  $('lblPickIng').textContent = tStr('cookPickIng');
  $('titleRecipe').textContent = tStr('titleRecipe');
  $('titleSettings').textContent = tStr('titleSettings');
  $('lblLang').textContent = tStr('lblLang');
  $('lblVolume').textContent = tStr('lblVolume');
  $('lblQuality').textContent = tStr('lblQuality');
  $('optHigh').textContent = tStr('optHigh');
  $('optMed').textContent = tStr('optMed');
  $('optLow').textContent = tStr('optLow');
  $('lblCycle').textContent = tStr('lblCycle');
  $('lblTime').textContent = tStr('lblTime');
  $('lblPause').textContent = tStr('lblPause');
  $('lblMute').textContent = tStr('lblMute');
  $('btnReset').textContent = tStr('btnReset');
  $('btnResetConfirm').textContent = tStr('btnResetConfirm');
  $('alert').textContent = tStr('fishAlert');
  $('btnDlgTalk').textContent = tStr('dlgTalk');
  $('btnDlgGift').textContent = tStr('dlgGift');
  $('btnDlgAsk').textContent = tStr('dlgAsk');
  $('btnDlgBye').textContent = tStr('dlgBye');
  $('lblSelectGift').textContent = tStr('lblSelectGift');
  $('inpNpcAsk').placeholder = tStr('askPlaceholder');
  $('btnSendAsk').textContent = tStr('btnSendAsk');
  $('selLang').value = state.lang;
  if(typeof syncBackpackVisuals === 'function') syncBackpackVisuals();
  if(typeof renderQuestTracker === 'function') renderQuestTracker();
  if(typeof poiMarkers !== 'undefined' && Array.isArray(poiMarkers)){
    poiMarkers.forEach(pm => { pm.lastLabel = ''; });
  }
  renderBag();
  renderRecipes();
  if($('cookPanel').style.display==='block') renderCookPanel();
  if($('storagePanel') && $('storagePanel').style.display==='block') renderStoragePanel();
  updateQuestButton();
  updateHUD();
}

const ICONS = ['🌙','🌅','🌤','☀️','🌤','🌇','🌃'];
function periodIndex(h){ return (h<0.2||h>=0.88)?0 : h<0.3?1 : h<0.42?2 : h<0.58?3 : h<0.68?4 : h<0.80?5 : 6; }

// 遊戲內五大時間分類（清晨、白晝、正午、黃昏、星夜），完全移除 HH:MM 數字時鐘，避免與現實時間混淆
const FIVE_PERIODS_ZH = [
  { name:'清晨', sub:'晨露 · 薄霧', icon:'🌅', btnId:'dialDawn' },
  { name:'白晝', sub:'晴空 · 微風', icon:'🌤️', btnId:'dialDay'  },
  { name:'正午', sub:'暖陽 · 晴日', icon:'☀️', btnId:'dialNoon' },
  { name:'黃昏', sub:'暮色 · 柔雲', icon:'🌇', btnId:'dialDusk' },
  { name:'星夜', sub:'繁星 · 螢火', icon:'🌙', btnId:'dialNight'}
];
const FIVE_PERIODS_EN = [
  { name:'Dawn',    sub:'Morning Mist',  icon:'🌅', btnId:'dialDawn' },
  { name:'Daytime', sub:'Clear Breeze',  icon:'🌤️', btnId:'dialDay'  },
  { name:'Noon',    sub:'Warm Sun',      icon:'☀️', btnId:'dialNoon' },
  { name:'Dusk',    sub:'Sunset Clouds', icon:'🌇', btnId:'dialDusk' },
  { name:'Night',   sub:'Starry Sky',    icon:'🌙', btnId:'dialNight'}
];
function fivePeriodIndex(h){
  if(h >= 0.22 && h < 0.34) return 0; // 清晨
  if(h >= 0.34 && h < 0.46) return 1; // 白晝
  if(h >= 0.46 && h < 0.66) return 2; // 正午
  if(h >= 0.66 && h < 0.82) return 3; // 黃昏
  return 4;                           // 星夜
}

function updateHUD(){
  const fIdx = fivePeriodIndex(state.h);
  const pList = state.lang==='en' ? FIVE_PERIODS_EN : FIVE_PERIODS_ZH;
  const cur = pList[fIdx];
  $('clockText').textContent = cur.name;
  $('periodText').textContent = cur.sub;
  $('clockIcon').textContent = cur.icon;
  $('rngTime').value = state.h;
  $('valTime').textContent = `${cur.icon} ${cur.name}`;
  document.querySelectorAll('#lightDial .dial-btn').forEach(b=>{
    b.classList.toggle('active', b.id === cur.btnId);
  });
}

