/* ============ 99. 開發 / 驗收除錯鉤子（僅在帶 URL 參數或開發環境時啟用） ============ */
{
  const qs = new URLSearchParams(location.search);
  if(qs.has('q')) setQuality(qs.get('q'));
  if(qs.has('h')){ state.h = parseFloat(qs.get('h')); state.targetH = null; state.paused = true; applyEnvironment(); }
  if(qs.has('pos')){
    const [px, pz] = qs.get('pos').split(',').map(Number);
    player.pos.set(px, getWalkableFloorY(px, pz), pz);
  }
  if(qs.has('yaw')) player.yaw = parseFloat(qs.get('yaw'));
  if(qs.has('cam')){
    const [cy, cp, cd] = qs.get('cam').split(',').map(Number);
    cam.yaw = cy; cam.pitch = cam.curPitch = cp; cam.dist = cam.curDist = cd;
  }
  if(qs.has('hideui')) document.body.classList.add('hide-ui');
  if(import.meta.env.DEV || qs.size > 0){
    let framesRendered = 0;
    const origRender = renderer.render.bind(renderer);
    renderer.render = (...a)=>{ const r = origRender(...a); if(a[1] === camera) framesRendered++; return r; };
    window.__game = {
      THREE, scene, camera, renderer, state, cam, player, cat,
      get frames(){ return framesRendered; },
      setQuality, applyEnvironment,
    };
  }
}
