/* ============ 6. 渲染器 / 場景 / 相機（M2：抗鋸齒交由後處理 MSAA 管線；色調映射於後處理中進行） ============ */
const isMobileDevice = isTouch || /Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent || '');
const renderer = new THREE.WebGLRenderer({
  // 抗鋸齒由 postprocessing 的 MSAA 幀緩衝負責（舊版 EffectComposer 會讓原生 antialias 失效，造成鋸齒）
  antialias: false,
  stencil: false,
  depth: true,
  powerPreference: 'high-performance'
});
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFShadowMap;
renderer.toneMapping = THREE.NoToneMapping; // 交給 ToneMappingEffect（Khronos Neutral）
renderer.outputColorSpace = THREE.SRGBColorSpace;
document.body.appendChild(renderer.domElement);
const canvas = renderer.domElement;
const scene = new THREE.Scene();
scene.fog = new THREE.Fog(0xffb374, 45, 320);
const camera = new THREE.PerspectiveCamera(52, innerWidth/innerHeight, 0.1, 2000);

