/**
 * 腳步煙塵、跳躍落地球雲與涉水漣漪回饋系統 (Tactile Paw Feedback FX) — M5
 *
 * 單一 InstancedMesh 物件池（零 GC 配置、僅 1 次 Draw Call），
 * 根據主角移動速度、地面材質（草地／石頭小路／木地板／淺溪）與起跳落地瞬間，
 * 自動釋放圓潤奶油色小煙塵、跳躍氣流圈與輕柔貓掌踏步音效。
 */
import * as THREE from 'three';

const POOL = 32;
const _dummy = new THREE.Object3D();
const _col = new THREE.Color();

export function createFootstepFX(scene) {
  const geo = new THREE.SphereGeometry(0.11, 12, 10);
  const mat = new THREE.MeshBasicMaterial({
    color: 0xffffff,
    transparent: true,
    opacity: 0.72,
    depthWrite: false,
  });
  const mesh = new THREE.InstancedMesh(geo, mat, POOL);
  mesh.frustumCulled = false;
  mesh.renderOrder = 4;

  const slots = [];
  for (let i = 0; i < POOL; i++) {
    slots.push({
      active: false,
      age: 0,
      life: 0.55,
      x: 0, y: -999, z: 0,
      vx: 0, vy: 0, vz: 0,
      r0: 0.5, r1: 1.35,
      col: new THREE.Color(0xf6ede0),
    });
    _dummy.position.set(0, -999, 0);
    _dummy.scale.setScalar(0.001);
    _dummy.updateMatrix();
    mesh.setMatrixAt(i, _dummy.matrix);
    mesh.setColorAt(i, _col.setHex(0xf6ede0));
  }
  mesh.instanceMatrix.needsUpdate = true;
  if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
  scene.add(mesh);

  let cursor = 0;
  function spawnPuff(x, y, z, vx, vy, vz, r0 = 0.55, r1 = 1.4, life = 0.52, hex = 0xf5ebd9) {
    const s = slots[cursor];
    cursor = (cursor + 1) % POOL;
    s.active = true;
    s.age = 0;
    s.life = life;
    s.x = x; s.y = y; s.z = z;
    s.vx = vx; s.vy = vy; s.vz = vz;
    s.r0 = r0; s.r1 = r1;
    s.col.setHex(hex);
  }

  let stepDist = 0;
  let stepSide = 1;
  let wasGrounded = true;
  let prevX = null, prevZ = null;

  return {
    mesh,
    spawnBurst(x, y, z, count = 6, hex = 0xf6eee0) {
      for (let i = 0; i < count; i++) {
        const a = (i / count) * Math.PI * 2 + Math.random() * 0.4;
        const sp = 0.85 + Math.random() * 0.65;
        spawnPuff(
          x + Math.cos(a) * 0.16,
          y + 0.06,
          z + Math.sin(a) * 0.16,
          Math.cos(a) * sp,
          0.42 + Math.random() * 0.35,
          Math.sin(a) * sp,
          0.62,
          1.55,
          0.48 + Math.random() * 0.14,
          hex
        );
      }
    },
    /**
     * @param {number} dt
     * @param {{
     *   pos:THREE.Vector3, yaw:number, grounded:boolean, vy:number,
     *   wet:boolean, onPath:boolean, indoor:boolean,
     *   onStepSfx?:(kind:'grass'|'stone'|'water'|'land'|'jump')=>void,
     *   onRipple?:(pos:THREE.Vector3, big:boolean)=>void
     * }} st
     */
    update(dt, st) {
      const { pos, yaw, grounded, wet, onPath, indoor } = st;
      if (prevX === null) { prevX = pos.x; prevZ = pos.z; wasGrounded = grounded; }

      const moved = Math.hypot(pos.x - prevX, pos.z - prevZ);
      prevX = pos.x; prevZ = pos.z;

      // 起跳與落地瞬間粒子與音效回饋
      if (wasGrounded && !grounded && st.vy > 3.0) {
        if (wet && st.onRipple) st.onRipple(pos, true);
        else this.spawnBurst(pos.x, pos.y, pos.z, 5, onPath ? 0xf2e4ce : 0xeaf5d8);
        if (st.onStepSfx) st.onStepSfx('jump');
      } else if (!wasGrounded && grounded) {
        if (wet && st.onRipple) st.onRipple(pos, true);
        else this.spawnBurst(pos.x, pos.y, pos.z, 7, onPath || indoor ? 0xf5ead8 : 0xe6f3d4);
        if (st.onStepSfx) st.onStepSfx('land');
      }
      wasGrounded = grounded;

      // 奔跑與行走踏步煙塵／水波
      if (grounded && moved > 0.001) {
        stepDist += moved;
        const stride = moved / Math.max(dt, 0.001) > 5.8 ? 0.92 : 1.18;
        if (stepDist >= stride) {
          stepDist = 0;
          stepSide = -stepSide;
          const rx = Math.cos(yaw) * 0.20 * stepSide - Math.sin(yaw) * 0.16;
          const rz = -Math.sin(yaw) * 0.20 * stepSide - Math.cos(yaw) * 0.16;
          if (wet) {
            if (st.onRipple) st.onRipple(new THREE.Vector3(pos.x + rx, pos.y, pos.z + rz), false);
            if (st.onStepSfx) st.onStepSfx('water');
          } else {
            const backX = -Math.sin(yaw) * (0.4 + Math.random() * 0.35) + (Math.random() - 0.5) * 0.3;
            const backZ = -Math.cos(yaw) * (0.4 + Math.random() * 0.35) + (Math.random() - 0.5) * 0.3;
            const colHex = (onPath || indoor) ? 0xf2e5cf : 0xe5f2d3;
            spawnPuff(pos.x + rx, pos.y + 0.06, pos.z + rz, backX, 0.38 + Math.random() * 0.22, backZ, 0.45, 1.18, 0.42, colHex);
            if (st.onStepSfx) st.onStepSfx((onPath || indoor) ? 'stone' : 'grass');
          }
        }
      }

      // 更新粒子矩陣與淡出縮放
      let dirty = false;
      for (let i = 0; i < POOL; i++) {
        const s = slots[i];
        if (!s.active) continue;
        dirty = true;
        s.age += dt;
        if (s.age >= s.life) {
          s.active = false;
          _dummy.position.set(0, -999, 0);
          _dummy.scale.setScalar(0.001);
          _dummy.updateMatrix();
          mesh.setMatrixAt(i, _dummy.matrix);
          continue;
        }
        const k = s.age / s.life;
        s.x += s.vx * dt * (1 - k * 0.65);
        s.y += s.vy * dt * (1 - k * 0.5);
        s.z += s.vz * dt * (1 - k * 0.65);
        const envScale = Math.sin(Math.min(1, k * 1.15) * Math.PI);
        const sc = (s.r0 + (s.r1 - s.r0) * Math.sqrt(k)) * (0.35 + 0.75 * envScale) * (1 - k * 0.55);
        _dummy.position.set(s.x, s.y, s.z);
        _dummy.scale.set(sc, sc * 0.78, sc);
        _dummy.updateMatrix();
        mesh.setMatrixAt(i, _dummy.matrix);
        mesh.setColorAt(i, s.col);
      }
      if (dirty) {
        mesh.instanceMatrix.needsUpdate = true;
        if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
      }
    }
  };
}
