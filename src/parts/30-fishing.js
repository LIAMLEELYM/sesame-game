/* ============ 30. 玩家初始化與釣魚系統 ============ */
const player = {pos:new THREE.Vector3(-20.2,0,1.8), vx:0, vz:0, vy:0, grounded:true, yaw:-1.52, phase:0};
loadSave();
player.pos.set(state.playerPos.x, getWalkableFloorY(state.playerPos.x, state.playerPos.z), state.playerPos.z);
player.yaw = state.playerPos.yaw || 0;
if(typeof state.savedCamYaw === 'number'){
  cam.yaw = state.savedCamYaw;
} else {
  cam.yaw = player.yaw - Math.PI;
}
if(state.savedNpcPositions && typeof npcInstances !== 'undefined'){
  npcInstances.forEach(inst=>{
    const sp = state.savedNpcPositions[inst.data.id];
    if(sp && typeof sp.x === 'number' && typeof sp.z === 'number'){
      inst.pos.set(sp.x, getWalkableFloorY(sp.x, sp.z), sp.z);
      inst.yaw = sp.yaw || 0;
    }
  });
}
// 讀取存檔後立即同步霍比特貓咪花屋內的 1:1 藤籃 3D 模型、背上/地上的 3D 小書包與雙端排版！
syncCabinet3DModels();
syncBackpackVisuals();
applyLayoutMode();
updateSaveUI();
cam.target.set(player.pos.x, player.pos.y+1.1, player.pos.z);
// 靜默自動恢復上次存檔進度

const fish = {state:'idle', t:0, wait:0, rt:0, input:false, catchId:null, target:new THREE.Vector3(), start:new THREE.Vector3()};
const tip = new THREE.Vector3();
function rollFish(){
  const night = env.stars>0.5 || env.glow>0.8;
  const w = {fish_crucian:42, fish_perch:26, fish_sakura:20, fish_koi: night ? 16 : 8, fish_moon: night ? 15 : 5};
  let sum = 0; for(const k in w) sum += w[k];
  let r = Math.random()*sum;
  for(const k in w){ r -= w[k]; if(r<=0) return k; }
  return 'fish_crucian';
}
function startFishing(){
  const sp = fishSpot(player.pos.x, player.pos.z);
  if(!sp || sp.d>3.8){ toast(tStr('fishTooFar')); return; }
  if(state.sitting) setSitting(false);
  fish.target.set(sp.x, WATER_Y+0.03, sp.z);
  cat.updateMatrixWorld(true); rod.visible = true; rodTip.getWorldPosition(fish.start);
  fish.state='cast'; fish.t=0; fish.input=false; bobber.visible=true; line.visible=true; sfx.cast();
}
function cancelFishing(msg){
  fish.state='idle'; rod.visible=false; bobber.visible=false; line.visible=false; $('alert').style.display='none';
  if(msg) toast(msg);
}
function updateFishing(dt,t){
  if(fish.state==='idle') return;
  cat.updateMatrixWorld(true); rodTip.getWorldPosition(tip);
  fish.t += dt;
  const ty = Math.atan2(fish.target.x-player.pos.x, fish.target.z-player.pos.z);
  let df = ty-player.yaw; df = Math.atan2(Math.sin(df),Math.cos(df)); player.yaw += df*Math.min(1,dt*8);
  cat.rotation.y = player.yaw;
  let sag = 0.35;
  if(fish.state==='cast'){
    const u = Math.min(fish.t/0.8,1);
    bobber.position.lerpVectors(fish.start, fish.target, u); bobber.position.y += Math.sin(u*Math.PI)*2.2;
    rod.rotation.x = 1.0 - Math.sin(u*Math.PI)*0.5;
    if(u>=1){ fish.state='wait'; fish.t=0; fish.rt=0; fish.wait=2+Math.random()*4.2; fish.catchId=rollFish(); spawnRipple(fish.target,false); sfx.splash(); }
  } else if(fish.state==='wait'){
    bobber.position.copy(fish.target); bobber.position.y += Math.sin(t*2.2)*0.025;
    rod.rotation.x = 1.0;
    fish.rt += dt; if(fish.rt>1.7){ fish.rt=0; spawnRipple(fish.target,false); }
    if(fish.input){ cancelFishing(tStr('fishEarly')); return; }
    if(fish.t>=fish.wait){ fish.state='bite'; fish.t=0; $('alert').style.display='block'; spawnRipple(fish.target,true); sfx.bite(); sfx.splash(); }
  } else if(fish.state==='bite'){
    bobber.position.copy(fish.target); bobber.position.y += -0.13 + Math.sin(t*28)*0.04;
    rod.rotation.x = 1.0 + Math.sin(t*30)*0.05; sag = 0.12;
    if(Math.floor(fish.t*4)!==Math.floor((fish.t-dt)*4)) spawnRipple(fish.target,true);
    if(fish.input){ fish.state='reel'; fish.t=0; fish.start.copy(bobber.position); $('alert').style.display='none'; sfx.splash(); }
    else if(fish.t>2.2){ sfx.miss(); cancelFishing(tStr('fishMiss')); return; }
  } else if(fish.state==='reel'){
    const u = Math.min(fish.t/0.7,1);
    bobber.position.lerpVectors(fish.start, tip, u*u); bobber.position.y += Math.sin(u*Math.PI)*1.2;
    rod.rotation.x = 1.0 - 0.6*Math.sin(Math.min(u*1.5,1)*Math.PI); sag = 0.1;
    if(u>=1){
      const id = (fish.activeSwimmer && fish.activeSwimmer.speciesId) ? fish.activeSwimmer.speciesId : fish.catchId;
      const wp = player.pos.clone(); wp.y += 2.0;
      addItem(id, 1, wp); sfx.catch();
      happyFaceTimer = 2.4;
      toast(tStr('fishCatch', `${ITEMS[id].icon} ${itemName(id)}`));
      if(player.grounded){ player.vy = 5; player.grounded=false; }
      cancelFishing(); return;
    }
  }
  fish.input = false;
  const arr = lineGeo.attributes.position.array;
  for(let k=0;k<LINE_N;k++){
    const u = k/(LINE_N-1);
    arr[k*3]   = lerp(tip.x, bobber.position.x, u);
    arr[k*3+1] = lerp(tip.y, bobber.position.y, u) - sag*4*u*(1-u);
    arr[k*3+2] = lerp(tip.z, bobber.position.z, u);
  }
  lineGeo.attributes.position.needsUpdate = true;
}

