/* ============ 31. 玩家移動、撥草軌跡、腳步煙塵漣漪、採集近景鏡頭與坐下深呼吸 ============ */
const footstepFX = createFootstepFX(scene);
let camLeadX = 0, camLeadZ = 0;

function updatePlayer(dt, t){
  const uiLocked = anyPanelOpen() || isCookingAnim;
  const rawX = (keys.has('KeyD')||keys.has('ArrowRight')?1:0) - (keys.has('KeyA')||keys.has('ArrowLeft')?1:0);
  const rawY = (keys.has('KeyW')||keys.has('ArrowUp')?1:0) - (keys.has('KeyS')||keys.has('ArrowDown')?1:0);
  const ctrlHeld = !uiLocked && (isCtrlDown || keys.has('ControlLeft') || keys.has('ControlRight'));
  let isTurningInPlace = false;

  // 按住 Ctrl + 方向鍵（或 WASD）：原地旋轉視角，且主角貓咪身體同步跟著鏡頭方向旋轉！
  if(ctrlHeld && (rawX !== 0 || rawY !== 0)){
    isTurningInPlace = true;
    cam.yaw -= rawX * 2.25 * dt;
    cam.pitch = clamp(cam.pitch - rawY * 1.35 * dt, -0.08, 1.25);
    const targetCatYaw = cam.yaw + Math.PI;
    let df = targetCatYaw - player.yaw;
    df = Math.atan2(Math.sin(df), Math.cos(df));
    player.yaw += df * Math.min(1, dt * 18);
    player.phase += Math.hypot(rawX, rawY) * dt * 5.5;
  } else if(ctrlHeld){
    // 單純按住 Ctrl 時也將貓咪正面對齊鏡頭前方，方便隨時對準探索方向
    const targetCatYaw = cam.yaw + Math.PI;
    let df = targetCatYaw - player.yaw;
    df = Math.atan2(Math.sin(df), Math.cos(df));
    player.yaw += df * Math.min(1, dt * 14);
  }

  let ix = uiLocked ? 0 : ((ctrlHeld ? 0 : rawX) + joy.x);
  let iy = uiLocked ? 0 : ((ctrlHeld ? 0 : rawY) - joy.y);
  if(fish.state!=='idle'){
    fish.input = fish.input || actReq || jumpReq; actReq=false; jumpReq=false;
    if(Math.hypot(ix,iy)>0.35) cancelFishing();
    ix = 0; iy = 0;
  }
  if(uiLocked){ jumpReq = false; }

  const il = Math.hypot(ix,iy); if(il>1){ ix/=il; iy/=il; }
  if(state.sitting && (il > 0.25 || jumpReq)){
    setSitting(false);
  }

  const run = keys.has('ShiftLeft')||keys.has('ShiftRight') || (il>0.88&&isTouch);
  const wet = riverDist(player.pos.x,player.pos.z) < 1.8;
  const speed = (run?8:4.5)*(wet?0.7:1);
  const fx=-Math.sin(cam.yaw), fz=-Math.cos(cam.yaw), rx=Math.cos(cam.yaw), rz=-Math.sin(cam.yaw);
  const tvx=(fx*iy+rx*ix)*speed, tvz=(fz*iy+rz*ix)*speed, k=Math.min(1,dt*10);
  player.vx += (tvx-player.vx)*k; player.vz += (tvz-player.vz)*k;
  player.pos.x += player.vx*dt; player.pos.z += player.vz*dt;
  for(const c of colliders){
    const dx=player.pos.x-c.x, dz=player.pos.z-c.z, d=Math.hypot(dx,dz), m=c.r+0.42;
    if(d<m && d>0.0001){ player.pos.x = c.x+dx/d*m; player.pos.z = c.z+dz/d*m; }
  }
  const r = Math.hypot(player.pos.x,player.pos.z);
  if(r>58.5){ player.pos.x *= 58.5/r; player.pos.z *= 58.5/r; }
  if(jumpReq && player.grounded){ player.vy=8.2; player.grounded=false; }
  jumpReq=false;
  player.vy -= 24*dt; player.pos.y += player.vy*dt;
  let gy = getWalkableFloorY(player.pos.x, player.pos.z);

  if(player.pos.y<=gy){ player.pos.y=gy; player.vy=0; player.grounded=true; }
  else if(player.grounded && player.pos.y-gy<0.32){ player.pos.y=gy; player.vy=0; }
  else player.grounded=false;

  const sp = Math.hypot(player.vx,player.vz);
  if(sp>0.3 && fish.state==='idle'){
    const ty = Math.atan2(player.vx,player.vz); let df = ty-player.yaw;
    df = Math.atan2(Math.sin(df),Math.cos(df)); player.yaw += df*Math.min(1,dt*12);
  }
  player.phase += sp*dt*2.4;

  grassUniforms.uPlayerPrev.value.lerp(grassUniforms.uPlayer.value, Math.min(1, dt*3.5));
  grassUniforms.uPlayer.value.copy(player.pos);

  footstepFX.update(dt, {
    pos: player.pos,
    yaw: player.yaw,
    grounded: player.grounded,
    vy: player.vy,
    wet: wet && player.pos.y <= WATER_Y + 0.18,
    onPath: pathDist(player.pos.x, player.pos.z) < 1.55,
    indoor: gy > groundH(player.pos.x, player.pos.z) + 0.05,
    onStepSfx: started ? (k) => sfx.step(k) : null,
    onRipple: (p, big) => spawnRipple(p, big)
  });

  const u = cat.userData, moving = clamp(isTurningInPlace ? 0.55 : sp/4, 0, 1);
  cat.position.copy(player.pos); cat.rotation.y = player.yaw;

  if(state.sitting){
    u.body.position.y = -0.15 + Math.sin(t*1.8)*0.022;
    u.body.rotation.x = -0.16;
    u.body.rotation.z = Math.sin(t*1.1)*0.028;
    u.legs[0].rotation.x = 0.24; u.legs[1].rotation.x = 0.24;
    u.legs[2].rotation.x = -0.76; u.legs[3].rotation.x = -0.76;
    u.head.rotation.x = -0.12 + Math.sin(t*1.5)*0.045;
  } else {
    const dip = forageCamTimer > 0 ? Math.sin(Math.min(1, forageCamTimer/2.0)*Math.PI)*0.32 : 0;
    u.body.position.y = Math.abs(Math.sin(player.phase))*0.072*moving - dip*0.45;
    u.body.rotation.x = dip + (player.grounded ? 0 : clamp(-player.vy * 0.025, -0.18, 0.20));
    u.body.rotation.z = Math.sin(player.phase)*0.075*moving;
    const stretchY = player.grounded ? 1 + Math.sin(t*2.1)*0.014 : 1 + clamp(player.vy * 0.012, -0.08, 0.10);
    const squashXZ = 1 / Math.sqrt(stretchY);
    u.body.scale.set(squashXZ, stretchY, squashXZ);
    u.legs.forEach((lg,i)=>{ lg.rotation.x = Math.sin(player.phase+(i%2?Math.PI:0)+(i>1?Math.PI*0.5:0))*0.64*moving + (player.grounded?0:-0.36); });
    u.head.rotation.x = -dip * 0.35;
  }

  // 自然行波擺尾（從尾根到問號尾尖柔順傳遞相位）
  u.segs.forEach((sg,i)=>{
    const w = Math.sin(t*2.4 - i*0.55) * (0.11 + 0.09*moving);
    sg.rotation.y = w;
    sg.rotation.z = w * 0.42;
  });
  u.head.rotation.z = Math.sin(t*1.15)*0.038 - Math.sin(player.phase)*0.035*moving;

  if(happyFaceTimer > 0 && !state.sitting) happyFaceTimer -= dt;
  const showHappy = happyFaceTimer > 0 || state.sitting;
  u.eyeMat.map = showHappy ? catEyeHappyTex : catEyeNormalTex;
  const blink = (!showHappy && (t%3.7)<0.13) ? 0.12 : 1;
  u.eyes.forEach(e=>e.scale.y=blink);

  let target = null;
  if(fish.state==='idle' && !uiLocked){
    let bestNpc = 2.5;
    for(const inst of npcInstances){
      const d = Math.hypot(player.pos.x - inst.pos.x, player.pos.z - inst.pos.z);
      if(d < bestNpc){
        bestNpc = d;
        const loc = npcLocale(inst.data);
        target = {text: tStr('talkTo', `${inst.data.icon} ${loc.name}`), act:()=>openNpcDialogue(inst)};
      }
    }
    if(!target && !state.hasBackpack){
      const dPack = Math.hypot(player.pos.x - state.bagDropPos.x, player.pos.z - state.bagDropPos.z);
      if(dPack < 2.3){
        target = {text: tStr('packPickText'), act: ()=>toggleBackpackState()};
      }
    }
    if(!target){
      let best = 1.85;
      for(const o of gatherables){
        if(o.mode!=='ready') continue;
        const d = Math.hypot(player.pos.x-o.x, player.pos.z-o.z);
        if(d<best){ best=d; target = {text: tStr('gatherAction', itemName(o.id)), act:()=>pickGatherable(o)}; }
      }
    }
    if(!target){
      let bd = 1e9;
      for(const it of interactables){
        const d = Math.hypot(player.pos.x-it.pos.x, player.pos.z-it.pos.z);
        if(d<it.radius && d<bd){ bd=d; target = {text: it.getText(), act: it.act}; }
      }
    }
    if(!target && player.grounded){
      const fs = fishSpot(player.pos.x, player.pos.z);
      if(fs && fs.d<3.6) target = {text: tStr('fishAction'), act:startFishing};
    }
  }
  const pr = $('prompt');
  const actBtn = $('btnAct');
  const hasInteract = (fish.state !== 'idle') || !!target;
  if(actBtn){
    actBtn.classList.toggle('has-target', hasInteract);
    if(target){
      actBtn.textContent = `🐾 ${target.text}`;
    } else if(fish.state === 'bite'){
      actBtn.textContent = state.lang==='en' ? '🎣 Reel In!' : '🎣 拉竿！';
    }
  }
  if(fish.state!=='idle'){
    const msg = {cast:tStr('fishCast'), wait:tStr('fishWait'), bite:'', reel:tStr('fishReel')}[fish.state];
    if(msg){ pr.style.display='block'; pr.textContent = msg; } else pr.style.display='none';
  } else if(target){ pr.style.display='block'; pr.textContent = (isMobileLayout?tStr('actTouch'):tStr('act'))+target.text; }
  else pr.style.display='none';
  if(actReq && target) target.act();
  actReq=false;
}

function updateCamera(dt, t){
  if(forageCamTimer > 0) forageCamTimer = Math.max(0, forageCamTimer - dt);
  const forageRatio = Math.sin(clamp(forageCamTimer / 2.0, 0, 1) * Math.PI);
  const sitBlend = state.sitting ? 1.0 : 0.0;
  if(state.sitting && !dragging){
    cam.yaw += dt * 0.12;
  }

  // 檢測玩家是否走進「🍵 水車藤蔓溫室」或「📚 吉卜力古樹根書屋」室內（模式 3：鏡頭直接鑽入室內挑高空間過肩跟隨！）
  let activeIndoor = null;
  for(const z of indoorZones){
    const d = Math.hypot(player.pos.x - z.x, player.pos.z - z.z);
    if(d < z.r){
      activeIndoor = z;
      break;
    }
  }
  const indoorBlend = activeIndoor ? 1.0 : 0.0;

  // 在室內時，平滑擴大視野 FOV 至 62 度，讓挑高橫樑、吊燈、書架與吧台一覽無遺；走出室外平滑恢復 52 度
  const targetFov = activeIndoor ? 62 : 52;
  if(Math.abs(camera.fov - targetFov) > 0.05){
    camera.fov = lerp(camera.fov, targetFov, Math.min(1, dt*8));
    camera.updateProjectionMatrix();
  }

  // 戶外奔跑時鏡頭焦點柔順微幅前導 (Look-Ahead Framing)，讓前方風景視野更開闊舒展
  const leadScale = (activeIndoor || state.sitting || forageRatio > 0.1) ? 0 : 0.048;
  const lk = 1 - Math.exp(-dt * 4.5);
  camLeadX += (player.vx * leadScale - camLeadX) * lk;
  camLeadZ += (player.vz * leadScale - camLeadZ) * lk;

  const targetOffsetY = activeIndoor
    ? 1.18
    : (1.05 - forageRatio * 0.52 - sitBlend * 0.48);
  const tx = player.pos.x + camLeadX, ty = player.pos.y + targetOffsetY, tz = player.pos.z + camLeadZ, k = 1 - Math.exp(-dt * 11);
  cam.target.x += (tx-cam.target.x)*k; cam.target.y += (ty-cam.target.y)*k; cam.target.z += (tz-cam.target.z)*k;

  // 模式 3：進入室內時，相機仰角平滑收斂至舒適的室內平視／微仰角 (0.06 ~ 0.16 rad)，確保鏡頭在門楣與挑高天花板下方！
  let targetPitch = cam.pitch;
  if(activeIndoor){
    targetPitch = clamp(cam.pitch, -0.05, 0.16);
  } else if(forageRatio > 0.05 || sitBlend > 0.05){
    targetPitch = lerp(cam.pitch, 0.04, Math.max(forageRatio*0.88, sitBlend*0.92));
  }
  cam.curPitch += (targetPitch - cam.curPitch) * Math.min(1, dt*10);

  const cp=Math.cos(cam.curPitch), sp=Math.sin(cam.curPitch);
  const dirX = Math.sin(cam.yaw)*cp, dirY = sp, dirZ = Math.cos(cam.yaw)*cp;

  // 模式 3：進入室內時，跟隨距離自動從戶外拉近至 2.85 單位的過肩視角（完全鑽入室內牆內，不穿出屋頂！）
  let desiredDist = activeIndoor
    ? Math.min(cam.dist, 2.85)
    : cam.dist * (1.0 - forageRatio*0.48 - sitBlend*0.52);

  if(!activeIndoor){
    for(const c of colliders){
      if(c.r < 1.35) continue;
      const ox = c.x - cam.target.x, oz = c.z - cam.target.z;
      const proj = ox*dirX + oz*dirZ;
      if(proj > 0.5 && proj < desiredDist){
        const perpSq = (ox*ox + oz*oz) - proj*proj;
        const rad = c.r + 0.55;
        if(perpSq < rad*rad && cam.target.y + dirY*proj < groundH(c.x,c.z) + (c.h||3.5)){
          desiredDist = Math.max(2.3, Math.min(desiredDist, proj - Math.sqrt(rad*rad - perpSq)));
        }
      }
    }
  }
  cam.curDist += (desiredDist - cam.curDist) * Math.min(1, dt*11);

  let px = cam.target.x + dirX*cam.curDist;
  let py = cam.target.y + dirY*cam.curDist + (activeIndoor ? 0.15 : (forageRatio>0.1 || state.sitting ? 0.12 : 0.35));
  let pz = cam.target.z + dirZ*cam.curDist;

  // 若在室內旋轉視角，將相機位置約束在室內牆體內側與挑高天花板下方，100% 防止穿牆
  if(activeIndoor){
    const dx = px - activeIndoor.x, dz = pz - activeIndoor.z;
    const distFromCenter = Math.hypot(dx, dz);
    const maxRoomR = activeIndoor.r - 0.55;
    if(distFromCenter > maxRoomR && distFromCenter > 0.001){
      px = activeIndoor.x + (dx / distFromCenter) * maxRoomR;
      pz = activeIndoor.z + (dz / distFromCenter) * maxRoomR;
    }
    const maxCeilY = groundH(activeIndoor.x, activeIndoor.z) + activeIndoor.ceilingY;
    if(py > maxCeilY) py = maxCeilY;
  }

  const minY = groundH(px,pz) + (activeIndoor || state.sitting || forageCamTimer>0 ? 0.45 : 0.68);
  if(py<minY) py=minY;
  camera.position.set(px,py,pz); camera.lookAt(cam.target);
}

