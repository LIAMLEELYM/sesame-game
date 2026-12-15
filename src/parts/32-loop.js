/* ============ 32. 主迴圈（含手機端智慧溫控鎖幀與省電渲染排程） ============ */
const clock = {
  elapsedTime: 0,
  _last: performance.now(),
  getDelta(){
    const now = performance.now();
    const dt = Math.max(0, (now - this._last) * 0.001);
    this._last = now;
    this.elapsedTime += dt;
    return dt;
  }
};
let hudT=0, saveT=0, fpsT=0, fpsN=0, envT=0, started=false;
let lastFrameMs = 0, idleTimer = 0, frameTick = 0;

function frame(nowMs=0){
  if(document.hidden) return;

  // 手機端或低畫質模式智慧溫控鎖幀：操作移動時鎖定約 45 FPS，靜止發呆或打開面板超過 3 秒時自動降至 28 FPS 大幅降溫！
  const useThermalCap = isMobileDevice || isMobileLayout || state.quality === 'low';
  if(useThermalCap && started && nowMs > 0){
    const isUserActive = keys.size > 0 || Math.hypot(joy.x, joy.y) > 0.05 || Object.keys(touches).length > 0 || state.targetH !== null || fish.state !== 'idle' || isCookingAnim;
    const targetFps = (anyPanelOpen() || idleTimer > 3.5) ? 28 : 45;
    const minInterval = 1000 / targetFps;
    if(nowMs - lastFrameMs < minInterval - 0.5) return;
    lastFrameMs = nowMs;
    if(isUserActive) idleTimer = 0;
  }

  const dt = Math.min(clock.getDelta(), 0.05), t = clock.elapsedTime;
  frameTick++;
  idleTimer += dt;

  if(state.targetH !== null){
    let diff = state.targetH - state.h;
    if(diff > 0.5) diff -= 1;
    if(diff < -0.5) diff += 1;
    if(Math.abs(diff) < 0.003){
      state.h = state.targetH;
      state.targetH = null;
      applyEnvironment();
    } else {
      state.h = (state.h + diff * Math.min(1, dt*4.5) + 1) % 1;
    }
  } else if(!state.paused){
    state.h = (state.h + dt/(state.cycleMin*60)) % 1;
  }

  grassUniforms.uTime.value = t;
  sunRayMat.uniforms.uTime.value = t;
  updatePlayer(dt,t);
  updateIndoorCutaway(dt);
  updateNpcs(dt,t);
  updateFishing(dt,t);
  updateRiverFish(dt,t);
  updateGatherables(dt);
  updateForageParticles(dt,t);
  updateDandelions(dt,t);
  updatePetals(dt,t);
  if(!useThermalCap || frameTick % 2 === 0) updateWindRibbons(dt * (useThermalCap ? 2 : 1), t);
  updateShootingStars(dt);
  updateStoveAnim(dt,t);
  updateRipples(dt);
  updateSoundscape(dt);
  updateCamera(dt,t);

  // 非快轉時段下每 0.20 秒更新一次全域環境光影，減少 90% 重複 Color/Shader Uniform 運算
  envT += dt;
  if(state.targetH !== null || envT >= 0.20){
    envT = 0;
    applyEnvironment();
  }

  sky.position.copy(camera.position); stars.position.copy(camera.position);
  sunMesh.position.copy(camera.position).addScaledVector(sunDir,700);
  moonMesh.position.copy(camera.position).addScaledVector(moonDir,700);
  waterUniforms.uTime.value = t;
  if(fireLight.l) fireLight.l.intensity = 11 + Math.sin(t*13)*1.8 + Math.sin(t*7.3)*1.4;
  clouds.forEach(c=>{
    c.userData.angle += c.userData.angSp * dt;
    if(c.userData.isRing){
      c.rotation.y = c.userData.angle;
    } else {
      c.position.x = Math.cos(c.userData.angle) * c.userData.radius;
      c.position.z = Math.sin(c.userData.angle) * c.userData.radius;
    }
  });
  pebbles.forEach(m=>{ m.position.y = m.userData.by+Math.sin(t*0.6+m.userData.ph)*0.8; m.rotation.y += dt*0.1; });
  minis.forEach(m=>{ m.position.y = m.userData.by+Math.sin(t*0.4+m.userData.ph)*1.2; });
  if(fallInfo) fallInfo.mist.forEach((s, idx)=>{
    if(state.quality==='low' && idx>=3){ s.visible=false; return; }
    s.visible=true;
    const k=1+0.2*Math.sin(t*1.5+s.userData.ph); s.scale.set(s.userData.base*k, s.userData.base*0.7*k, s.userData.base*k);
  });
  const activeFF = state.quality==='high' ? FF : 32;
  for(let i=0;i<activeFF;i++){
    const b=ffBase[i], a=t*b.sp+b.ph;
    ffPos[i*3]=b.x+Math.cos(a)*1.2; ffPos[i*3+1]=b.y+Math.sin(a*1.7)*0.5; ffPos[i*3+2]=b.z+Math.sin(a*0.8)*1.2;
  }
  ffGeo.attributes.position.needsUpdate = true;

  // 手機端與低畫質模式下每 2 幀更新一次陰影貼圖，降低 50% 陰影頂點渲染負載
  if(!renderer.shadowMap.autoUpdate && frameTick % 2 === 0){
    renderer.shadowMap.needsUpdate = true;
  }

  hudT+=dt; if(hudT>0.25){ hudT=0; updateHUD(); }
  saveT+=dt; if(saveT>5){ saveT=0; save(false); }
  fpsT+=dt; fpsN++; if(fpsT>1){ $('fps').textContent = `FPS: ${Math.round(fpsN/fpsT)} (${state.quality.toUpperCase()})`; fpsT=0; fpsN=0; }
  updateSunShadowFrustum();
  if(started) updateDynamicResolution(dt);
  pipeline.render(dt);
  if(!started){
    started = true;
    const ldEl = $('loading');
    if(ldEl){
      ldEl.classList.add('fade-out');
      setTimeout(()=>{ ldEl.style.display = 'none'; }, 600);
    }
  }
}

$('selCycle').value = String(state.cycleMin);
$('rngVolume').value = String(state.volume);
$('valVolume').textContent = Math.round(state.volume*100)+'%';
$('chkMute').checked = state.muted;
setQuality(state.quality);
applyI18nUI();
syncBackpackVisuals();
applyEnvironment();
renderer.setAnimationLoop(frame);
