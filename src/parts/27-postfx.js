/* ============ 27. 後處理與畫質模式（M2：MSAA + N8AO + Bloom + Neutral Tone Mapping + 調色；三檔畫質） ============ */
const pipeline = createPipeline(renderer, scene, camera, {mobile: isMobileDevice});
// 舊程式碼介面相容：bloom.strength 由日夜系統驅動
const bloom = {
  set strength(v){ pipeline.bloom.intensity = 0.32 + v * 1.1; },
  get strength(){ return pipeline.bloom.intensity; }
};
let useBloom = true;

const QUALITY_PRESETS = {
  //          像素比上限(桌機/手機)  陰影貼圖(桌機/手機)  陰影範圍  草量             樹冠比例(桌機/手機)
  high:   { pr:[2.0, 2.0],  shadow:[4096, 2048], shadowR:34, grass:'high', canopy:[1.0, 0.8] },
  medium: { pr:[1.5, 1.5],  shadow:[2048, 2048], shadowR:30, grass:'mid',  canopy:[0.8, 0.6] },
  low:    { pr:[1.0, 1.25], shadow:[1024, 1024], shadowR:26, grass:'low',  canopy:[0.45, 0.4] },
};
let dynResScale = 1.0; // 動態解析度（依實際幀率自動微調，維持清晰與流暢的平衡）

function currentPixelRatio(){
  const p = QUALITY_PRESETS[state.quality] || QUALITY_PRESETS.high;
  return Math.max(0.75, Math.min(devicePixelRatio, p.pr[isMobileDevice ? 1 : 0]) * dynResScale);
}

function setQuality(q){
  if(!QUALITY_PRESETS[q]) q = 'high';
  state.quality = q;
  const p = QUALITY_PRESETS[q];
  const mi = isMobileDevice ? 1 : 0;
  dynResScale = 1.0;
  renderer.setPixelRatio(currentPixelRatio());
  pipeline.setQuality(q);
  const ms = p.shadow[mi];
  sunLight.shadow.mapSize.set(ms, ms);
  shadowRadius = p.shadowR;
  if(sunLight.shadow.map){ sunLight.shadow.map.dispose(); sunLight.shadow.map = null; }
  renderer.shadowMap.autoUpdate = (q !== 'low' && !isMobileDevice);
  renderer.shadowMap.needsUpdate = true;
  ffGeo.setDrawRange(0, q === 'low' ? 32 : FF);
  grassMesh.count = p.grass === 'high' ? NG_HIGH : p.grass === 'mid' ? Math.round((NG_HIGH + NG_LOW) / 2) : NG_LOW;
  const canopyRatio = p.canopy[mi];
  allCanopyMeshes.forEach(m => { if(m.userData.fullCount) m.count = Math.ceil(m.userData.fullCount * canopyRatio); });
  outlineMat.visible = (q !== 'low');
  resize();
  $('selQuality').value = q;
}

// 動態解析度：每 2 秒評估一次平均幀時間，偏慢就小幅降低渲染解析度，有餘裕再升回來
const dynRes = { acc:0, n:0, t:0 };
function updateDynamicResolution(dt){
  dynRes.acc += dt; dynRes.n++; dynRes.t += dt;
  if(dynRes.t < 2.0) return;
  const avg = dynRes.acc / dynRes.n;
  dynRes.acc = dynRes.n = dynRes.t = 0;
  const target = (isMobileDevice || state.quality === 'low') ? 1/40 : 1/55;
  let next = dynResScale;
  if(avg > target * 1.15) next = Math.max(0.6, dynResScale - 0.1);
  else if(avg < target * 0.8) next = Math.min(1.0, dynResScale + 0.05);
  if(Math.abs(next - dynResScale) > 0.001){
    dynResScale = next;
    renderer.setPixelRatio(currentPixelRatio());
    resize();
  }
}

function resize(){
  camera.aspect = innerWidth/innerHeight; camera.updateProjectionMatrix();
  renderer.setSize(innerWidth, innerHeight);
  pipeline.setSize(innerWidth, innerHeight);
}
addEventListener('resize', resize);

