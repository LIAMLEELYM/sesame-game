/* ============ 26. 日夜循環關鍵幀與環境光影（M2：動態色調分級、夜晚無縫月光陰影與曝光補償） ============ */
const KEYS = [
 {t:0.00, top:0x090d2b, mid:0x161c4b, hor:0x2b2d66, sun:0xffffff, sunI:0,    moonI:0.6,  hemiS:0x5662b0, hemiG:0x2b2b4d, hemiI:0.6,  stars:1,   glow:1,    bloom:0.48},
 {t:0.20, top:0x10163f, mid:0x25296a, hor:0x4a4380, sun:0xffffff, sunI:0,    moonI:0.5,  hemiS:0x5662b0, hemiG:0x2f2f52, hemiI:0.6,  stars:1,   glow:1,    bloom:0.48},
 {t:0.26, top:0x35487f, mid:0xc98fae, hor:0xf5b082, sun:0xffb98a, sunI:0.52, moonI:0.12, hemiS:0x9ea8d6, hemiG:0x7c6e7c, hemiI:0.55, stars:0.2, glow:0.5,  bloom:0.20},
 {t:0.33, top:0x4e8fd4, mid:0x92c2e6, hor:0xf2dac0, sun:0xffe8c2, sunI:0.76, moonI:0,    hemiS:0xb5d0eb, hemiG:0x829958, hemiI:0.58, stars:0,   glow:0.05, bloom:0.04},
 {t:0.50, top:0x387ec8, mid:0x74b2e3, hor:0xc2e0f5, sun:0xffeed2, sunI:0.84, moonI:0,    hemiS:0xb8d6f0, hemiG:0x849e5c, hemiI:0.62, stars:0,   glow:0,    bloom:0.02},
 {t:0.65, top:0x4482cc, mid:0x8bbbe0, hor:0xf0dcc2, sun:0xffdfa8, sunI:0.78, moonI:0,    hemiS:0xb5cce6, hemiG:0x869458, hemiI:0.58, stars:0,   glow:0,    bloom:0.04},
 {t:0.72, top:0x4b5aa8, mid:0xd88fb4, hor:0xffb374, sun:0xffa862, sunI:0.88, moonI:0,    hemiS:0x9488c8, hemiG:0x6e5c70, hemiI:0.65, stars:0,   glow:0.45, bloom:0.24},
 {t:0.76, top:0x2a2f78, mid:0x9a62a8, hor:0xff8f6e, sun:0xff9355, sunI:0.75, moonI:0.1,  hemiS:0x7f84c8, hemiG:0x5c4b6e, hemiI:0.7,  stars:0.15,glow:0.85, bloom:0.38},
 {t:0.82, top:0x181c58, mid:0x4a3f8c, hor:0xb4547e, sun:0xc0607a, sunI:0.12, moonI:0.4,  hemiS:0x6670bc, hemiG:0x413e66, hemiI:0.62, stars:0.6, glow:1,    bloom:0.45},
 {t:0.90, top:0x0c1034, mid:0x1a2054, hor:0x34336f, sun:0xffffff, sunI:0,    moonI:0.55, hemiS:0x5662b0, hemiG:0x2b2b4d, hemiI:0.6,  stars:1,   glow:1,    bloom:0.48},
 {t:1.00, top:0x090d2b, mid:0x161c4b, hor:0x2b2d66, sun:0xffffff, sunI:0,    moonI:0.6,  hemiS:0x5662b0, hemiG:0x2b2b4d, hemiI:0.6,  stars:1,   glow:1,    bloom:0.48}
];
const COLS = ['top','mid','hor','sun','hemiS','hemiG'], NUMS = ['sunI','moonI','hemiI','stars','glow','bloom'];
KEYS.forEach(k=>COLS.forEach(f=>k[f]=C(k[f])));
const env = {fog:new THREE.Color()}; COLS.forEach(f=>env[f]=new THREE.Color()); NUMS.forEach(f=>env[f]=0);
function sampleEnv(h){
  let i=0; while(i<KEYS.length-2 && h>KEYS[i+1].t) i++;
  const a=KEYS[i], b=KEYS[i+1]; let f = clamp((h-a.t)/(b.t-a.t),0,1); f = f*f*(3-2*f);
  COLS.forEach(k=>env[k].copy(a[k]).lerp(b[k],f));
  NUMS.forEach(k=>env[k]=lerp(a[k],b[k],f));
  env.fog.copy(env.hor).lerp(env.mid,0.15);
}

const sunDir = new THREE.Vector3(), moonDir = new THREE.Vector3();
const dayWin = C(0xa8c8e0), nightWin = C(0xffc766), tmpC = new THREE.Color(), white = new THREE.Color(1,1,1);
const seaDay = C(0x6cc4e8), moonKeyCol = C(0xa9bcff);

function applyEnvironment(){
  sampleEnv(state.h);
  const ang = (state.h-0.25)*Math.PI*2;
  sunDir.set(Math.cos(ang)*0.9, Math.sin(ang), 0.45).normalize();
  moonDir.copy(sunDir).multiplyScalar(-1);
  skyMat.uniforms.top.value.copy(env.top); skyMat.uniforms.mid.value.copy(env.mid); skyMat.uniforms.hor.value.copy(env.hor);
  skyMat.uniforms.sunDir.value.copy(sunDir); skyMat.uniforms.sunColor.value.copy(env.sun);
  skyMat.uniforms.sunAmt.value = clamp(env.sunI/1.2,0,1);
  scene.fog.color.copy(env.fog); scene.fog.near = 48-20*env.stars; scene.fog.far = 330-110*env.stars;
  renderer.setClearColor(env.fog);
  hemi.color.copy(env.hemiS); hemi.groundColor.copy(env.hemiG); hemi.intensity = env.hemiI*Math.PI;

  const ld = sunDir.clone(); ld.y = Math.max(ld.y, 0.16); ld.normalize();
  const md = moonDir.clone(); md.y = Math.max(md.y, 0.28); md.normalize();

  // 無縫日夜陰影切換：深夜 (sunI == 0, stars > 0.92) 將陰影主燈平滑轉為月光方向，零額外陰影開銷即可擁有月夜樹影！
  if(env.sunI <= 0.001 && env.stars > 0.92){
    const moonShadowShare = sstep(0.92, 1.0, env.stars) * 0.72;
    _activeShadowDir.copy(md);
    sunLight.color.copy(moonKeyCol);
    sunLight.intensity = env.moonI * moonShadowShare * Math.PI;
    moonLight.intensity = env.moonI * (1 - moonShadowShare) * Math.PI;
    moonLight.position.copy(md).multiplyScalar(100);
  } else {
    _activeShadowDir.copy(ld);
    sunLight.color.copy(env.sun);
    sunLight.intensity = env.sunI * Math.PI;
    moonLight.intensity = env.moonI * Math.PI;
    moonLight.position.copy(md).multiplyScalar(100);
  }
  updateSunShadowFrustum();

  sunMesh.visible = sunDir.y>-0.12; moonMesh.visible = moonDir.y>-0.12;
  stars.material.opacity = env.stars;
  const dayF = 1-env.stars*0.62;
  grassUniforms.uDayFactor.value = dayF;
  grassUniforms.uSunCol.value.copy(env.sun);

  // 更新角色絨毛卡通材質的光照方向、輪廓暖光與描邊深淺
  charLightDir.copy(env.sunI > 0.15 ? ld : md);
  updateCharMaterials(1 - env.stars, env.sunI > 0.15 ? env.sun : moonKeyCol);

  const rayVis = clamp(env.sunI * 1.15, 0, 1);
  sunRayGroup.visible = rayVis > 0.08;
  sunRayMat.uniforms.uColor.value.copy(env.sun);
  sunRayMat.uniforms.uOpacity.value = rayVis * 0.22;

  tmpC.copy(env.hor).lerp(white,0.5).multiplyScalar(0.55+0.45*dayF);
  cloudMat.color.copy(tmpC); cloudMat.emissive.copy(tmpC);
  floorMat.color.copy(env.hor).multiplyScalar(0.92);
  waterUniforms.uBase.value.copy(seaDay).lerp(env.hor,0.3).multiplyScalar(0.5+0.5*dayF);
  waterUniforms.uSkyCol.value.copy(env.mid).lerp(env.hor, 0.45);
  waterUniforms.uSunDir.value.copy(env.sunI > 0.12 ? ld : md);
  waterUniforms.uSunCol.value.copy(env.sunI > 0.12 ? env.sun : moonKeyCol).multiplyScalar(env.sunI > 0.12 ? 0.95 : 0.45);
  windowMat.color.copy(dayWin).lerp(nightWin, env.glow).multiplyScalar(1+env.glow*1.3);
  glowCapMat.emissiveIntensity = 0.18+env.glow*1.65;
  gatherRimMat.emissiveIntensity = 0.08+env.glow*0.42;
  ffMat.opacity = env.glow*0.95;
  bloom.strength = env.bloom;

  // Khronos Neutral 色調映射曝光與日夜電影感調色
  const noonFactor = clamp((env.sunI - 0.55) / 0.30, 0, 1);
  renderer.toneMappingExposure = lerp(1.06, 0.90, noonFactor);
  const sunsetF = clamp(1 - Math.abs(state.h - 0.73) / 0.10, 0, 1) + clamp(1 - Math.abs(state.h - 0.26) / 0.08, 0, 1);
  pipeline.setMood(clamp(1 - env.stars, 0, 1), clamp(sunsetF, 0, 1), clamp(env.stars, 0, 1));

  lamps.forEach(l=>{ if(l && l!==fireLight.l) l.intensity = env.glow*16; });
}
