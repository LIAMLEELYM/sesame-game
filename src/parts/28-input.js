/* ============ 28. 輸入、Raycast 撥草/點擊微風/點擊流星與面板管理 ============ */
const keys = new Set(); const joy = {x:0,y:0}; let jumpReq = false, actReq = false;
const cam = {yaw:0.6, pitch:0.38, dist:8.5, curDist:8.5, curPitch:0.38, target:new THREE.Vector3()};
const raycaster = new THREE.Raycaster();
const pointerNDC = new THREE.Vector2();

function updatePointerGrass(clientX, clientY){
  if(!terrainMesh) return;
  pointerNDC.x = (clientX / innerWidth) * 2 - 1;
  pointerNDC.y = -(clientY / innerHeight) * 2 + 1;
  raycaster.setFromCamera(pointerNDC, camera);
  const hits = raycaster.intersectObject(terrainMesh, false);
  if(hits.length > 0){
    const p = hits[0].point;
    grassUniforms.uPointerPrev.value.lerp(grassUniforms.uPointer.value, 0.45);
    grassUniforms.uPointer.value.copy(p);
    return {type:'ground', point:p};
  }
  grassUniforms.uPointer.value.set(999,0,999);
  return {type:'sky', dir:raycaster.ray.direction.clone()};
}

function anyPanelOpen(){
  return $('panel').style.display==='block' ||
         $('bag').style.display==='block' ||
         $('storagePanel').style.display==='block' ||
         $('cookPanel').style.display==='block' ||
         $('recipePanel').style.display==='block' ||
         $('dialogueBox').style.display==='block';
}

function setSitting(sit){
  state.sitting = sit;
  $('sitBanner').style.display = sit ? 'flex' : 'none';
  $('btnSit').classList.toggle('active-pill', sit);
  if(sit){
    happyFaceTimer = 9999;
    triggerGust(player.pos.x, player.pos.z, 1.4);
    spawnForageBreezeParticles(player.pos.x, player.pos.z);
    sfx.breeze();
  } else {
    happyFaceTimer = 0.5;
  }
}

function closeDockPopovers(){
  document.querySelectorAll('.dock-popover.open').forEach(p=>p.classList.remove('open'));
  document.querySelectorAll('.dock-tab.open').forEach(t=>t.classList.remove('open'));
  if(document.body) document.body.classList.remove('dock-open');
}

function updateDockTabLabels(){
  const isEn = state.lang === 'en';
  const mob = isMobileLayout || window.innerWidth <= 760;
  if($('tabBagCraft')) $('tabBagCraft').innerHTML = `<span>${isEn ? (mob?'🎒 Bag':'🎒 Bag & Craft') : (mob?'🎒 行囊':'🎒 行囊與料理')}</span><span class="dock-caret">▴</span>`;
  if($('tabCozyAct'))  $('tabCozyAct').innerHTML  = `<span>${isEn ? (mob?'🌿 Cozy':'🌿 Cozy Actions') : (mob?'🌿 療癒':'🌿 療癒互動')}</span><span class="dock-caret">▴</span>`;
  if($('tabLightDial'))$('tabLightDial').innerHTML= `<span>${isEn ? (mob?'🌤️ Light':'🌤️ Time & Light') : (mob?'🌤️ 光影':'🌤️ 光影時段')}</span><span class="dock-caret">▴</span>`;
  if($('tabSysAudio')) $('tabSysAudio').innerHTML = `<span>${isEn ? (mob?'🎹 Menu':'🎹 Audio & Menu') : (mob?'🎹 設定':'🎹 音景與設定')}</span><span class="dock-caret">▴</span>`;
}

function closePanels(closeDlg=true){
  closeDockPopovers();
  const was = anyPanelOpen();
  $('panel').style.display='none';
  $('bag').style.display='none';
  $('storagePanel').style.display='none';
  $('cookPanel').style.display='none';
  $('recipePanel').style.display='none';
  $('btnResetConfirm').style.display='none';
  if(closeDlg){
    $('dialogueBox').style.display='none';
    activeNpc = null;
  }
  return was;
}
function togglePanel(){ const open = $('panel').style.display==='block'; closePanels(); if(!open) $('panel').style.display='block'; }
function toggleBag(){ const open = $('bag').style.display==='block'; closePanels(); if(!open){ renderBag(); $('bag').style.display='block'; } }
function toggleRecipes(){ const open = $('recipePanel').style.display==='block'; closePanels(); if(!open){ renderRecipes(); $('recipePanel').style.display='block'; } }

let isCtrlDown = false;
addEventListener('blur', ()=>{ keys.clear(); isCtrlDown = false; });
addEventListener('keydown', e=>{
  ctx();
  isCtrlDown = e.ctrlKey || e.code==='ControlLeft' || e.code==='ControlRight';
  if(e.code==='Escape'){ if(!closePanels()) togglePanel(); return; }
  if(['INPUT','SELECT','TEXTAREA'].includes(e.target.tagName)){
    if(e.code==='Enter' && e.target.id==='inpNpcAsk') sendFreeChat();
    return;
  }
  if(e.code.startsWith('Arrow') || (isCtrlDown && ['KeyW','KeyA','KeyS','KeyD'].includes(e.code))){
    e.preventDefault();
  }
  keys.add(e.code);
  if(e.code==='Space'){ jumpReq = true; e.preventDefault(); }
  if(e.code==='KeyE') actReq = true;
  if(e.code==='KeyB') toggleBackpackState();
  if(e.code==='KeyX') setSitting(!state.sitting);
  if(e.code==='KeyT') togglePanel();
  if(e.code==='KeyI') toggleBag();
  if(e.code==='KeyC') toggleRecipes();
  if(e.code==='KeyH') $('btnHelp').click();
});
addEventListener('keyup', e=>{ keys.delete(e.code); isCtrlDown = e.ctrlKey || keys.has('ControlLeft') || keys.has('ControlRight'); });

let dragging=false, lx=0, ly=0, downX=0, downY=0;
canvas.addEventListener('pointerdown', e=>{
  ctx();
  closeDockPopovers();
  if(e.pointerType==='touch') return;
  dragging=true; lx=downX=e.clientX; ly=downY=e.clientY;
  canvas.setPointerCapture(e.pointerId);
});
canvas.addEventListener('pointermove', e=>{
  if(e.pointerType==='touch') return;
  updatePointerGrass(e.clientX, e.clientY);
  if(!dragging) return;
  cam.yaw -= (e.clientX-lx)*0.005; cam.pitch = clamp(cam.pitch+(e.clientY-ly)*0.004,-0.08,1.25); lx=e.clientX; ly=e.clientY;
});
canvas.addEventListener('pointerup', e=>{
  if(e.pointerType==='touch') return;
  dragging=false;
  if(Math.hypot(e.clientX - downX, e.clientY - downY) < 6 && !anyPanelOpen()){
    const res = updatePointerGrass(e.clientX, e.clientY);
    if(res && res.type === 'ground'){
      triggerGust(res.point.x, res.point.z, 1.5);
      spawnForageBreezeParticles(res.point.x, res.point.z);
      sfx.breeze();
    } else if(res && res.type === 'sky' && res.dir.y > 0.02){
      spawnShootingStar(res.dir, true);
    }
  }
});
canvas.addEventListener('wheel', e=>{ cam.dist = clamp(cam.dist+e.deltaY*0.01,3.0,18); e.preventDefault(); }, {passive:false});

const touches = {};
let pinchDist0 = 0;
const joyBase = $('joyBase'), joyKnob = $('joyKnob');
canvas.addEventListener('touchstart', e=>{
  ctx();
  e.preventDefault();
  for(const t of e.changedTouches){
    const mode = t.clientX < innerWidth*0.48 ? 'joy' : 'look';
    touches[t.identifier] = {mode, x:t.clientX, y:t.clientY, sx:t.clientX, sy:t.clientY};
    if(mode==='joy'){ joyBase.style.display='block'; joyBase.style.left=t.clientX+'px'; joyBase.style.top=t.clientY+'px'; joyKnob.style.transform='translate(0,0)'; }
    updatePointerGrass(t.clientX, t.clientY);
  }
  const lookTouches = Object.values(touches).filter(o=>o.mode==='look');
  if(lookTouches.length >= 2){
    pinchDist0 = Math.hypot(lookTouches[0].x - lookTouches[1].x, lookTouches[0].y - lookTouches[1].y);
  }
}, {passive:false});

canvas.addEventListener('touchmove', e=>{
  e.preventDefault();
  for(const t of e.changedTouches){
    const o = touches[t.identifier]; if(!o) continue;
    updatePointerGrass(t.clientX, t.clientY);
    if(o.mode==='joy'){
      const dx=t.clientX-o.sx, dy=t.clientY-o.sy, l=Math.hypot(dx,dy), k=l>50?50/l:1;
      joy.x=dx*k/50; joy.y=dy*k/50; joyKnob.style.transform=`translate(${dx*k}px,${dy*k}px)`;
    } else {
      const lookTouches = Object.values(touches).filter(u=>u.mode==='look');
      if(lookTouches.length >= 2){
        o.x = t.clientX; o.y = t.clientY;
        const d = Math.hypot(lookTouches[0].x - lookTouches[1].x, lookTouches[0].y - lookTouches[1].y);
        if(pinchDist0 > 10){
          cam.dist = clamp(cam.dist - (d - pinchDist0)*0.025, 3.0, 18);
        }
        pinchDist0 = d;
      } else {
        cam.yaw -= (t.clientX-o.x)*0.006; cam.pitch = clamp(cam.pitch+(t.clientY-o.y)*0.005,-0.08,1.25); o.x=t.clientX; o.y=t.clientY;
      }
    }
  }
}, {passive:false});

function endTouch(e){
  for(const t of e.changedTouches){
    const o = touches[t.identifier]; if(!o) continue;
    if(Math.hypot(t.clientX - o.sx, t.clientY - o.sy) < 10 && !anyPanelOpen()){
      const res = updatePointerGrass(t.clientX, t.clientY);
      if(res && res.type === 'ground'){ triggerGust(res.point.x, res.point.z, 1.5); spawnForageBreezeParticles(res.point.x, res.point.z); sfx.breeze(); }
      else if(res && res.type === 'sky' && res.dir.y > 0.02){ spawnShootingStar(res.dir, true); }
    }
    if(o.mode==='joy'){
      joy.x=joy.y=0;
      if(isMobileLayout){
        joyBase.style.display='block';
        joyBase.style.left='60px';
        joyBase.style.top=(window.innerHeight - 118)+'px';
        joyKnob.style.transform='translate(0,0)';
      } else {
        joyBase.style.display='none';
      }
    }
    delete touches[t.identifier];
  }
}
canvas.addEventListener('touchend', endTouch); canvas.addEventListener('touchcancel', endTouch);
let isMobileLayout = false;
function detectShouldUseMobile(){
  if(state.layoutMode === 'mobile') return true;
  if(state.layoutMode === 'desktop') return false;
  const coarsePtr = matchMedia('(pointer:coarse)').matches;
  const mobileUA  = /Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent || '');
  return mobileUA || (coarsePtr && window.innerWidth <= 1024) || window.innerWidth <= 520;
}

function applyLayoutMode(){
  isMobileLayout = detectShouldUseMobile();
  if(document.body){
    document.body.classList.toggle('layout-mobile', isMobileLayout);
    document.body.classList.toggle('layout-desktop', !isMobileLayout);
  }
  // 在手機版排版下，若未處於觸控拖曳中，將虛擬搖桿復位至左下角常駐位置
  if(isMobileLayout && Object.values(touches).filter(o=>o.mode==='joy').length === 0){
    joyBase.style.display = 'block';
    joyBase.style.left = '60px';
    joyBase.style.top  = (window.innerHeight - 118) + 'px';
    joyKnob.style.transform = 'translate(0,0)';
  } else if(!isMobileLayout){
    joyBase.style.display = 'none';
  }
  const btnMode = $('btnToggleLayoutMode');
  if(btnMode){
    const modeName = state.layoutMode === 'auto'
      ? (state.lang==='en' ? `Auto (${isMobileLayout?'Mobile':'Desktop'})` : `自動偵測（目前：${isMobileLayout?'📱手機版':'💻網頁版'}）`)
      : (state.layoutMode === 'mobile' ? (state.lang==='en'?'📱 Mobile Layout':'📱 強制手機版排版') : (state.lang==='en'?'💻 Desktop Layout':'💻 強制網頁版排版'));
    btnMode.textContent = (state.lang==='en' ? '📱 Layout: ' : '📱 排版模式：') + modeName;
  }
  if(typeof updateDockTabLabels === 'function') updateDockTabLabels();
}
addEventListener('resize', applyLayoutMode);
addEventListener('orientationchange', ()=>setTimeout(applyLayoutMode, 120));

$('btnJump').addEventListener('pointerdown', e=>{ ctx(); jumpReq=true; e.preventDefault(); e.stopPropagation(); });
$('btnAct').addEventListener('pointerdown', e=>{ ctx(); actReq=true; e.preventDefault(); e.stopPropagation(); });
$('btnCookQuick').addEventListener('pointerdown', e=>{ ctx(); openCookPanel(); e.preventDefault(); e.stopPropagation(); });
if($('btnPackMobile')){
  $('btnPackMobile').addEventListener('pointerdown', e=>{ ctx(); toggleBackpackState(); e.preventDefault(); e.stopPropagation(); });
}

