/* ============ 11. 光源與跟隨式像素對齊高解析陰影（嚴格限制動態光源 ≤ 6 個） ============ */
const hemi = new THREE.HemisphereLight(0xffffff, 0x888888, 1);
scene.add(hemi);

const sunLight = new THREE.DirectionalLight(0xffffff, 1);
sunLight.castShadow = true;
sunLight.shadow.camera.left = -34;
sunLight.shadow.camera.right = 34;
sunLight.shadow.camera.top = 34;
sunLight.shadow.camera.bottom = -34;
sunLight.shadow.camera.near = 1;
sunLight.shadow.camera.far = 220;
sunLight.shadow.bias = -0.00035;
sunLight.shadow.normalBias = 0.032;
sunLight.shadow.radius = 2.0;
scene.add(sunLight, sunLight.target);

const moonLight = new THREE.DirectionalLight(0xa9bcff, 0);
scene.add(moonLight, moonLight.target);

const lamps = [];
function addLamp(parent, x, y, z, color=0xffb86b){
  if(lamps.length >= 3) return null;
  const l = new THREE.PointLight(color, 0, 24, 2);
  l.position.set(x, y, z);
  parent.add(l);
  lamps.push(l);
  return l;
}

// 跟隨鏡頭焦點並對齊陰影貼圖像素網格 (Texel-Snapped Following Shadow Frustum)：
// 讓 4096/2048 陰影貼圖集中在玩家與視線周圍 30~34m 內（精度提升逾 5 倍），且移動時陰影邊緣零閃爍！
const _shDir = new THREE.Vector3(0, 1, 0);
const _shRight = new THREE.Vector3(1, 0, 0);
const _shUp = new THREE.Vector3(0, 0, 1);
const _shCenter = new THREE.Vector3();
const _worldUp = new THREE.Vector3(0, 1, 0);
let shadowRadius = 34;
let _activeShadowDir = new THREE.Vector3(0.3, 0.85, 0.3).normalize();

function updateSunShadowFrustum(){
  const dist = (typeof cam !== 'undefined' && cam) ? cam.curDist : 8.5;
  const r = Math.max(22, Math.min(54, Math.max(shadowRadius, dist * 1.35 + 14)));
  const sc = sunLight.shadow.camera;
  if(Math.abs(sc.right - r) > 0.25){
    sc.left = -r; sc.right = r; sc.top = r; sc.bottom = -r;
    sc.updateProjectionMatrix();
  }
  _shDir.copy(_activeShadowDir).normalize();
  _shRight.crossVectors(_worldUp, _shDir);
  if(_shRight.lengthSq() < 1e-5) _shRight.set(1, 0, 0); else _shRight.normalize();
  _shUp.crossVectors(_shDir, _shRight).normalize();

  if(typeof cam !== 'undefined' && cam) _shCenter.copy(cam.target); else _shCenter.set(0, 0, 0);
  _shCenter.x = clamp(_shCenter.x, -42, 42);
  _shCenter.z = clamp(_shCenter.z, -42, 42);

  const mapW = sunLight.shadow.mapSize.x || 2048;
  const texel = (2 * r) / mapW;
  const rx = Math.round(_shCenter.dot(_shRight) / texel) * texel;
  const ry = Math.round(_shCenter.dot(_shUp) / texel) * texel;
  const rz = _shCenter.dot(_shDir);

  sunLight.target.position.set(0, 0, 0)
    .addScaledVector(_shRight, rx)
    .addScaledVector(_shUp, ry)
    .addScaledVector(_shDir, rz);
  sunLight.position.copy(sunLight.target.position).addScaledVector(_shDir, 95);
  sunLight.target.updateMatrixWorld();
}
