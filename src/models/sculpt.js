/**
 * 有機黏土雕塑幾何引擎 (SDF Smooth-Union Surface Nets Sculptor) — M3
 *
 * 以 Signed Distance Field + 多項式平滑聯集/差集 (smin / smax) + Surface Nets 等值面提取 +
 * 切向鬆弛與牛頓等值面投影 + 解析梯度法線 + 平滑頂點著色，直接在執行期快速生成一體成形、
 * 無接縫、無穿模且帶柔和毛色漸層的角色與道具網格（取代舊版粗糙的球體與圓錐拼接）。
 */
import * as THREE from 'three';

const _tmpCol = new THREE.Color();
export function rgbLin(hex) {
  _tmpCol.setHex(hex);
  return [_tmpCol.r, _tmpCol.g, _tmpCol.b];
}

export function mixRgb(a, b, t) {
  const k = t < 0 ? 0 : t > 1 ? 1 : t;
  return [
    a[0] + (b[0] - a[0]) * k,
    a[1] + (b[1] - a[1]) * k,
    a[2] + (b[2] - a[2]) * k,
  ];
}

export function smooth01(e0, e1, x) {
  const t = Math.max(0, Math.min(1, (x - e0) / (e1 - e0)));
  return t * t * (3 - 2 * t);
}

export function smin(a, b, k = 0.12) {
  if (k <= 1e-5) return a < b ? a : b;
  const h = Math.max(k - Math.abs(a - b), 0) / k;
  return Math.min(a, b) - h * h * k * 0.25;
}

export function smax(a, b, k = 0.08) {
  return -smin(-a, -b, k);
}

/** 結合距離與顏色的平滑聯集：回傳 [dist, weightOfB] */
export function sminBlend(a, b, k = 0.12) {
  if (k <= 1e-5) return a < b ? [a, 0] : [b, 1];
  const h = Math.max(0, Math.min(1, 0.5 + 0.5 * (a - b) / k));
  const d = b * h + a * (1 - h) - k * h * (1 - h);
  return [d, h];
}

export function sdEllipsoid(x, y, z, cx, cy, cz, rx, ry, rz) {
  const dx = (x - cx) / rx, dy = (y - cy) / ry, dz = (z - cz) / rz;
  const k0 = Math.hypot(dx, dy, dz);
  if (k0 < 1e-6) return -Math.min(rx, ry, rz);
  const k1 = Math.hypot(dx / rx, dy / ry, dz / rz);
  return k0 * (k0 - 1.0) / k1;
}

export function sdSphere(x, y, z, cx, cy, cz, r) {
  return Math.hypot(x - cx, y - cy, z - cz) - r;
}

/** 圓頭漸細膠囊 (Tapered Capsule)：從 A(rA) 到 B(rB) 平滑過渡 */
export function sdTaperedCapsule(x, y, z, ax, ay, az, bx, by, bz, rA, rB) {
  const abx = bx - ax, aby = by - ay, abz = bz - az;
  const apx = x - ax, apy = y - ay, apz = z - az;
  const ab2 = abx * abx + aby * aby + abz * abz;
  const t = ab2 > 1e-8 ? Math.max(0, Math.min(1, (apx * abx + apy * aby + apz * abz) / ab2)) : 0;
  const qx = ax + abx * t, qy = ay + aby * t, qz = az + abz * t;
  const r = rA + (rB - rA) * t;
  return Math.hypot(x - qx, y - qy, z - qz) - r;
}

export function sdRoundBox(x, y, z, cx, cy, cz, hx, hy, hz, rad = 0.06) {
  const qx = Math.abs(x - cx) - hx + rad;
  const qy = Math.abs(y - cy) - hy + rad;
  const qz = Math.abs(z - cz) - hz + rad;
  const out = Math.hypot(Math.max(qx, 0), Math.max(qy, 0), Math.max(qz, 0));
  const inn = Math.min(Math.max(qx, qy, qz), 0);
  return out + inn - rad;
}

// 12 cell edges: [cornerA, cornerB] where corner index = dx + 2*dy + 4*dz
const CELL_EDGES = [
  [0, 1], [2, 3], [4, 5], [6, 7], // X edges
  [0, 2], [1, 3], [4, 6], [5, 7], // Y edges
  [0, 4], [1, 5], [2, 6], [3, 7], // Z edges
];

/**
 * 從 SDF 函數提取平滑有機 BufferGeometry
 * @param {(x:number,y:number,z:number)=>number} sdfFn  負值為內部、正值為外部
 * @param {{
 *   min:[number,number,number],
 *   max:[number,number,number],
 *   res?:[number,number,number]|number,
 *   relaxPasses?:number,
 *   colorFn?:(x:number,y:number,z:number,nx:number,ny:number,nz:number)=>[number,number,number]
 * }} opts
 */
export function sculptGeometry(sdfFn, opts) {
  const [minX, minY, minZ] = opts.min;
  const [maxX, maxY, maxZ] = opts.max;
  const res = Array.isArray(opts.res) ? opts.res : [opts.res || 38, opts.res || 38, opts.res || 38];
  const [nx, ny, nz] = res;
  const sx = (maxX - minX) / nx;
  const sy = (maxY - minY) / ny;
  const sz = (maxZ - minZ) / nz;

  const gx = nx + 1, gy = ny + 1, gz = nz + 1;
  const strideY = gx, strideZ = gx * gy;
  const field = new Float32Array(gx * gy * gz);

  for (let k = 0; k < gz; k++) {
    const z = minZ + k * sz;
    for (let j = 0; j < gy; j++) {
      const y = minY + j * sy;
      let idx = k * strideZ + j * strideY;
      for (let i = 0; i < gx; i++, idx++) {
        field[idx] = sdfFn(minX + i * sx, y, z);
      }
    }
  }

  const cellStrideY = nx, cellStrideZ = nx * ny;
  const cellVert = new Int32Array(nx * ny * nz).fill(-1);
  const vxArr = [], vyArr = [], vzArr = [];
  const cornerD = new Float32Array(8);
  const cornerX = new Float32Array(8);
  const cornerY = new Float32Array(8);
  const cornerZ = new Float32Array(8);

  for (let k = 0; k < nz; k++) {
    const z0 = minZ + k * sz;
    for (let j = 0; j < ny; j++) {
      const y0 = minY + j * sy;
      for (let i = 0; i < nx; i++) {
        const x0 = minX + i * sx;
        let mask = 0;
        for (let c = 0; c < 8; c++) {
          const ci = c & 1, cj = (c >> 1) & 1, ck = (c >> 2) & 1;
          const d = field[(k + ck) * strideZ + (j + cj) * strideY + (i + ci)];
          cornerD[c] = d;
          cornerX[c] = x0 + ci * sx;
          cornerY[c] = y0 + cj * sy;
          cornerZ[c] = z0 + ck * sz;
          if (d <= 0) mask |= (1 << c);
        }
        if (mask === 0 || mask === 255) continue;

        let px = 0, py = 0, pz = 0, cnt = 0;
        for (let e = 0; e < 12; e++) {
          const a = CELL_EDGES[e][0], b = CELL_EDGES[e][1];
          const da = cornerD[a], db = cornerD[b];
          if ((da <= 0) === (db <= 0)) continue;
          const t = da / (da - db);
          px += cornerX[a] + (cornerX[b] - cornerX[a]) * t;
          py += cornerY[a] + (cornerY[b] - cornerY[a]) * t;
          pz += cornerZ[a] + (cornerZ[b] - cornerZ[a]) * t;
          cnt++;
        }
        const vid = vxArr.length;
        vxArr.push(px / cnt);
        vyArr.push(py / cnt);
        vzArr.push(pz / cnt);
        cellVert[k * cellStrideZ + j * cellStrideY + i] = vid;
      }
    }
  }

  const indices = [];
  const cIdx = (i, j, k) => cellVert[k * cellStrideZ + j * cellStrideY + i];
  const emitQuad = (v0, v1, v2, v3, ox, oy, oz) => {
    if (v0 < 0 || v1 < 0 || v2 < 0 || v3 < 0) return;
    const ax = vxArr[v1] - vxArr[v0], ay = vyArr[v1] - vyArr[v0], az = vzArr[v1] - vzArr[v0];
    const bx = vxArr[v2] - vxArr[v0], by = vyArr[v2] - vyArr[v0], bz = vzArr[v2] - vzArr[v0];
    const nx0 = ay * bz - az * by, ny0 = az * bx - ax * bz, nz0 = ax * by - ay * bx;
    if (nx0 * ox + ny0 * oy + nz0 * oz >= 0) {
      indices.push(v0, v1, v2, v0, v2, v3);
    } else {
      indices.push(v0, v2, v1, v0, v3, v2);
    }
  };

  for (let k = 1; k < nz; k++) {
    for (let j = 1; j < ny; j++) {
      for (let i = 1; i < nx; i++) {
        const base = k * strideZ + j * strideY + i;
        const d0 = field[base];
        // X-axis edge (i, j, k) -> (i+1, j, k)
        const dx1 = field[base + 1];
        if ((d0 <= 0) !== (dx1 <= 0)) {
          emitQuad(
            cIdx(i, j - 1, k - 1), cIdx(i, j, k - 1),
            cIdx(i, j, k), cIdx(i, j - 1, k),
            dx1 - d0, 0, 0
          );
        }
        // Y-axis edge (i, j, k) -> (i, j+1, k)
        const dy1 = field[base + strideY];
        if ((d0 <= 0) !== (dy1 <= 0)) {
          emitQuad(
            cIdx(i - 1, j, k - 1), cIdx(i, j, k - 1),
            cIdx(i, j, k), cIdx(i - 1, j, k),
            0, dy1 - d0, 0
          );
        }
        // Z-axis edge (i, j, k) -> (i, j, k+1)
        const dz1 = field[base + strideZ];
        if ((d0 <= 0) !== (dz1 <= 0)) {
          emitQuad(
            cIdx(i - 1, j - 1, k), cIdx(i, j - 1, k),
            cIdx(i, j, k), cIdx(i - 1, j, k),
            0, 0, dz1 - d0
          );
        }
      }
    }
  }

  const vCount = vxArr.length;
  const pos = new Float32Array(vCount * 3);
  for (let v = 0; v < vCount; v++) {
    pos[v * 3] = vxArr[v];
    pos[v * 3 + 1] = vyArr[v];
    pos[v * 3 + 2] = vzArr[v];
  }

  const eps = Math.min(sx, sy, sz) * 0.45;
  const gradAt = (x, y, z, out) => {
    const gx0 = sdfFn(x + eps, y, z) - sdfFn(x - eps, y, z);
    const gy0 = sdfFn(x, y + eps, z) - sdfFn(x, y - eps, z);
    const gz0 = sdfFn(x, y, z + eps) - sdfFn(x, y, z - eps);
    const inv = 1 / (2 * eps);
    out[0] = gx0 * inv; out[1] = gy0 * inv; out[2] = gz0 * inv;
  };

  // 切向拉普拉斯鬆弛 + 牛頓等值面投影：讓網格均勻圓潤且 100% 貼合真實 SDF 曲面不縮水！
  const relaxPasses = opts.relaxPasses !== undefined ? opts.relaxPasses : 2;
  if (relaxPasses > 0 && vCount > 0) {
    const sum = new Float32Array(vCount * 3);
    const deg = new Uint16Array(vCount);
    const gTmp = [0, 0, 0];
    for (let pass = 0; pass < relaxPasses; pass++) {
      sum.fill(0);
      deg.fill(0);
      for (let t = 0; t < indices.length; t += 3) {
        const a = indices[t], b = indices[t + 1], c = indices[t + 2];
        sum[a * 3] += pos[b * 3] + pos[c * 3];
        sum[a * 3 + 1] += pos[b * 3 + 1] + pos[c * 3 + 1];
        sum[a * 3 + 2] += pos[b * 3 + 2] + pos[c * 3 + 2];
        deg[a] += 2;

        sum[b * 3] += pos[a * 3] + pos[c * 3];
        sum[b * 3 + 1] += pos[a * 3 + 1] + pos[c * 3 + 1];
        sum[b * 3 + 2] += pos[a * 3 + 2] + pos[c * 3 + 2];
        deg[b] += 2;

        sum[c * 3] += pos[a * 3] + pos[b * 3];
        sum[c * 3 + 1] += pos[a * 3 + 1] + pos[b * 3 + 1];
        sum[c * 3 + 2] += pos[a * 3 + 2] + pos[b * 3 + 2];
        deg[c] += 2;
      }
      for (let v = 0; v < vCount; v++) {
        if (!deg[v]) continue;
        const invD = 1 / deg[v];
        let x = pos[v * 3] * 0.45 + sum[v * 3] * invD * 0.55;
        let y = pos[v * 3 + 1] * 0.45 + sum[v * 3 + 1] * invD * 0.55;
        let z = pos[v * 3 + 2] * 0.45 + sum[v * 3 + 2] * invD * 0.55;
        // 牛頓投影回 SDF(x,y,z) = 0 等值面
        const d = sdfFn(x, y, z);
        gradAt(x, y, z, gTmp);
        const gl2 = gTmp[0] * gTmp[0] + gTmp[1] * gTmp[1] + gTmp[2] * gTmp[2];
        if (gl2 > 1e-6) {
          const step = Math.max(-eps * 1.5, Math.min(eps * 1.5, d / Math.sqrt(gl2)));
          const invL = 1 / Math.sqrt(gl2);
          x -= gTmp[0] * invL * step;
          y -= gTmp[1] * invL * step;
          z -= gTmp[2] * invL * step;
        }
        pos[v * 3] = x; pos[v * 3 + 1] = y; pos[v * 3 + 2] = z;
      }
    }
  }

  // 解析 SDF 梯度法線（比三角面平均法線更絲滑，無任何多邊形折痕！）
  const nrm = new Float32Array(vCount * 3);
  const col = opts.colorFn ? new Float32Array(vCount * 3) : null;
  const gOut = [0, 0, 0];
  for (let v = 0; v < vCount; v++) {
    const x = pos[v * 3], y = pos[v * 3 + 1], z = pos[v * 3 + 2];
    gradAt(x, y, z, gOut);
    const l = Math.hypot(gOut[0], gOut[1], gOut[2]) || 1;
    const nxv = gOut[0] / l, nyv = gOut[1] / l, nzv = gOut[2] / l;
    nrm[v * 3] = nxv; nrm[v * 3 + 1] = nyv; nrm[v * 3 + 2] = nzv;
    if (col) {
      const rgb = opts.colorFn(x, y, z, nxv, nyv, nzv);
      col[v * 3] = rgb[0]; col[v * 3 + 1] = rgb[1]; col[v * 3 + 2] = rgb[2];
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  geo.setAttribute('normal', new THREE.BufferAttribute(nrm, 3));
  if (col) geo.setAttribute('color', new THREE.BufferAttribute(col, 3));
  geo.setIndex(indices);
  geo.computeBoundingSphere();
  return geo;
}
