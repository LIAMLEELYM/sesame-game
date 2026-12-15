/* ============ 14. 吉卜力風蓬鬆雲團樹冠／繁花林木系統與飛鳥（M4：512px 水粉葉簇 + 球面法線轉移 + 分枝葉團） ============ */
// 基礎共用幾何全面升級細分度與圓潤度（供全島岩石、蘑菇傘、果實與建築共用）
const sculptedRockGeo = sculptGeometry(
  (x, y, z) => {
    let d = sdEllipsoid(x, y, z, 0, 0, 0, 0.96, 0.76, 0.92);
    d = smin(d, sdEllipsoid(x, y, z, 0.34, -0.14, 0.24, 0.62, 0.50, 0.58), 0.18);
    d = smin(d, sdEllipsoid(x, y, z, -0.32, -0.10, -0.22, 0.58, 0.52, 0.60), 0.18);
    d = smax(d, -(y + 0.62), 0.10); // 底部自然微平貼地
    return d;
  },
  { min: [-1.18, -0.78, -1.15], max: [1.18, 0.92, 1.15], res: [20, 18, 20] }
);

const G = {
  pTrunk: new THREE.CylinderGeometry(0.14, 0.24, 1.15, 14),
  pCone: [0,1,2,3].map(i => new THREE.ConeGeometry(1.38 - i*0.26, 1.25, 18)),
  rTrunk: new THREE.CylinderGeometry(0.16, 0.26, 1.45, 14),
  leaf: new THREE.IcosahedronGeometry(1, 2),
  stem: new THREE.CylinderGeometry(0.07, 0.1, 1, 12),
  cap: new THREE.SphereGeometry(1, 24, 14, 0, Math.PI*2, 0, Math.PI/2),
  rock: sculptedRockGeo,
  ball: new THREE.SphereGeometry(1, 20, 16)
};

const treeWindUniforms = {
  uTime: { value: 0 },
  uAmp: { value: 0.085 },
  uSunDir: { value: new THREE.Vector3(0.4, 0.85, 0.35) }
};

function canvasTex(draw, w=512, h=512) {
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  const g = c.getContext('2d');
  g.clearRect(0, 0, w, h);
  draw(g, w, h);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  tex.needsUpdate = true;
  return tex;
}

// 繪製飽滿圓潤的水粉葉片（取代舊版細碎稀疏的 12 根細針，覆蓋率提升至 ~74% 形成蓬鬆葉團！）
function drawGouacheLeaf(g, x, y, rot, len, wid, lightVal) {
  g.save();
  g.translate(x, y);
  g.rotate(rot);
  const hi = Math.min(255, Math.round(lightVal * 1.07));
  const lo = Math.max(90, Math.round(lightVal * 0.78));
  const grd = g.createLinearGradient(0, 0, 0, -len);
  grd.addColorStop(0, `rgb(${lo},${Math.min(255, lo+6)},${Math.max(70, lo-10)})`);
  grd.addColorStop(0.55, `rgb(${Math.round(lightVal)},${Math.min(255, Math.round(lightVal)+4)},${Math.round(lightVal*0.95)})`);
  grd.addColorStop(1, `rgb(${hi},${hi},${Math.round(hi*0.92)})`);
  g.fillStyle = grd;
  g.beginPath();
  g.moveTo(0, len * 0.10);
  g.bezierCurveTo(wid * 1.15, -len * 0.18, wid * 1.05, -len * 0.76, 0, -len);
  g.bezierCurveTo(-wid * 1.05, -len * 0.76, -wid * 1.15, -len * 0.18, 0, len * 0.10);
  g.fill();

  g.strokeStyle = `rgba(${Math.round(lo*0.72)},${Math.round(lo*0.75)},${Math.round(lo*0.68)},0.35)`;
  g.lineWidth = 2.0;
  g.beginPath();
  g.moveTo(0, -len * 0.05);
  g.lineTo(0, -len * 0.82);
  g.stroke();
  g.restore();
}

// 512×512 雙層水粉葉簇花環貼圖：內圈深翠襯底、外圈陽光嫩葉放射簇擁，遠近觀看皆飽滿厚實無噪點
const leafMap = canvasTex((g, w, h) => {
  const cx = w * 0.5, cy = h * 0.52;
  // 底層柔和團塊陰影襯底，封住枝幹空隙
  for (let i = 0; i < 11; i++) {
    const a = (i / 11) * Math.PI * 2 + 0.2;
    const r = 46 + (i % 3) * 26;
    drawGouacheLeaf(g, cx + Math.cos(a)*r*0.55, cy + Math.sin(a)*r*0.55 + 28, a + Math.PI*0.5, 138 + (i%3)*18, 56 + (i%2)*10, 172 + (i%3)*10);
  }
  // 中層飽滿葉簇
  for (let i = 0; i < 14; i++) {
    const a = (i / 14) * Math.PI * 2 + 0.45;
    const r = 74 + (i % 4) * 20;
    drawGouacheLeaf(g, cx + Math.cos(a)*r*0.68, cy + Math.sin(a)*r*0.68 + 16, a + Math.PI*0.5 + ((i%3)-1)*0.22, 126 + (i%3)*16, 48 + (i%3)*7, 206 + (i%4)*8);
  }
  // 表層受光嫩葉高光簇
  for (let i = 0; i < 9; i++) {
    const a = (i / 9) * Math.PI * 2 + 0.1;
    const r = 34 + (i % 3) * 24;
    drawGouacheLeaf(g, cx + Math.cos(a)*r*0.6, cy + Math.sin(a)*r*0.6 + 6, a + Math.PI*0.5, 108 + (i%2)*16, 44 + (i%2)*6, 236 + (i%3)*6);
  }
}, 512, 512);

function drawFlower2D(g, x, y, r, warmTint=0) {
  g.save();
  g.translate(x, y);
  g.rotate(warmTint * 1.7);
  for (let i = 0; i < 5; i++) {
    g.rotate((Math.PI * 2) / 5);
    const pg = g.createRadialGradient(0, r * 0.2, 2, 0, r * 0.6, r * 0.7);
    pg.addColorStop(0, 'rgba(255,226,238,0.98)');
    pg.addColorStop(0.65, 'rgba(255,246,251,0.98)');
    pg.addColorStop(1, 'rgba(255,255,255,0.95)');
    g.fillStyle = pg;
    g.beginPath();
    g.ellipse(0, r * 0.54, r * 0.40, r * 0.60, 0, 0, Math.PI * 2);
    g.fill();
  }
  g.fillStyle = '#ffd56b';
  g.beginPath();
  g.arc(0, 0, r * 0.25, 0, Math.PI * 2);
  g.fill();
  g.restore();
}

const blossomMap = canvasTex((g) => {
  const spots = [
    [150, 148, 54], [326, 134, 48], [248, 246, 64], [372, 286, 46],
    [130, 314, 48], [324, 376, 52], [216, 386, 44], [246, 118, 42], [116, 224, 40]
  ];
  spots.forEach(([x, y, r], idx) => drawFlower2D(g, x, y, r, idx));
}, 512, 512);

const barkMap = canvasTex((g) => {
  g.fillStyle = '#c8b29b';
  g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 72; i++) {
    const x = (i * 23) % 512;
    g.strokeStyle = `rgba(68, 46, 30, ${0.15 + (i % 5) * 0.05})`;
    g.lineWidth = 2.0 + (i % 4) * 1.4;
    g.beginPath();
    g.moveTo(x, 0);
    for (let y = 0; y <= 512; y += 24) {
      g.lineTo(x + Math.sin(y * 0.045 + i) * 8, y);
    }
    g.stroke();
  }
  for (let k = 0; k < 44; k++) {
    g.fillStyle = `rgba(92,68,46,${0.07 + (k % 4) * 0.035})`;
    g.fillRect((k * 67) % 496, (k * 97) % 490, 14, 32 + (k % 5) * 12);
  }
}, 512, 512);
barkMap.wrapS = THREE.RepeatWrapping;
barkMap.wrapT = THREE.RepeatWrapping;
barkMap.repeat.set(1, 3);

// 吉卜力球面法線轉移 + 微風搖曳 + 陽光透射：讓每片葉簇繼承樹冠雲團的平滑球面法線，徹底消除紙片雜訊感！
function addSway(material) {
  material.onBeforeCompile = (shader) => {
    shader.uniforms.uTime = treeWindUniforms.uTime;
    shader.uniforms.uAmp = treeWindUniforms.uAmp;
    shader.vertexShader = `uniform float uTime;\nuniform float uAmp;\n` + shader.vertexShader
      .replace(
        '#include <defaultnormal_vertex>',
        `vec3 transformedNormal = objectNormal;
        #ifdef USE_INSTANCING
          vec3 canopyOut = normalize(vec3(instanceMatrix[3][0], instanceMatrix[3][1] + 0.65, instanceMatrix[3][2]) + vec3(0.0, 0.001, 0.0));
          transformedNormal = normalize(normalMatrix * canopyOut);
        #else
          transformedNormal = normalMatrix * transformedNormal;
        #endif
        #ifdef FLIP_SIDED
          transformedNormal = - transformedNormal;
        #endif
        #ifdef USE_TANGENT
          vec3 transformedTangent = ( modelViewMatrix * vec4( objectTangent, 0.0 ) ).xyz;
          #ifdef FLIP_SIDED
            transformedTangent = - transformedTangent;
          #endif
        #endif`
      )
      .replace(
        '#include <begin_vertex>',
        `#include <begin_vertex>
        #ifdef USE_INSTANCING
          vec3 swayP = (instanceMatrix * vec4(transformed, 1.0)).xyz;
        #else
          vec3 swayP = transformed;
        #endif
        float gust = sin(uTime * 1.25 + swayP.x * 0.45 + swayP.z * 0.36) * uAmp;
        float flutter = sin(uTime * 2.7 + swayP.y * 2.8 + swayP.x) * uAmp * 0.38;
        float tip = clamp(transformed.y + 0.6, 0.0, 1.45);
        transformed.x += (gust + flutter) * tip;
        transformed.z += gust * 0.65 * tip;
        transformed.y += flutter * 0.05;`
      );
  };
  material.customProgramCacheKey = () => 'ghibli-canopy-v2';
}

const treeLeafMat = new THREE.MeshToonMaterial({
  color: new THREE.Color('#64ba46'),
  emissive: new THREE.Color('#274f1d'),
  emissiveIntensity: 0.18,
  map: leafMap,
  gradientMap: grad,
  side: THREE.DoubleSide,
  alphaTest: 0.42
});
const treeBlossomMat = new THREE.MeshToonMaterial({
  color: new THREE.Color('#f9bed7'),
  emissive: new THREE.Color('#6b3853'),
  emissiveIntensity: 0.22,
  map: blossomMap,
  gradientMap: grad,
  side: THREE.DoubleSide,
  alphaTest: 0.36
});
const vineBlossomMat = new THREE.MeshToonMaterial({
  color: new THREE.Color('#ffc8d9'),
  emissive: new THREE.Color('#754255'),
  emissiveIntensity: 0.24,
  map: blossomMap,
  gradientMap: grad,
  side: THREE.DoubleSide,
  alphaTest: 0.35
});
addSway(treeLeafMat);
addSway(treeBlossomMat);
addSway(vineBlossomMat);

const treeBarkMat = new THREE.MeshToonMaterial({
  color: new THREE.Color('#785842'),
  emissive: new THREE.Color('#21160f'),
  emissiveIntensity: 0.12,
  map: barkMap,
  gradientMap: grad
});

// 葉簇面片適度放大並微弧彎曲，形成層次飽滿的雲朵樹冠
function makeCurvedFoliageCard(size) {
  const geo = new THREE.PlaneGeometry(size, size, 2, 2);
  const p = geo.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), y = p.getY(i);
    p.setZ(i, (0.25 - (x*x + y*y) / (size*size)) * size * 0.22);
  }
  geo.computeVertexNormals();
  return geo;
}
const treeLeafGeo = makeCurvedFoliageCard(1.16);
const treeBlossomGeo = makeCurvedFoliageCard(0.92);

function treeHash2(a, b) {
  const s = Math.sin(a * 127.1 + b * 311.7) * 43758.5453;
  return s - Math.floor(s);
}

function displacedTrunk(rTop, rBot, height) {
  const geo = new THREE.CylinderGeometry(rTop, rBot, height, 18, 14, true);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i), y = pos.getY(i), z = pos.getZ(i);
    const ang = Math.atan2(z, x);
    const n = treeHash2(x * 3.1, y * 0.7 + z);
    const rootButtress = (Math.sin(ang * 5.0) * 0.5 + 0.5);
    const flare = Math.max(0, 1 - (y + height / 2) / (height * 0.34));
    const radial = Math.hypot(x, z) || 1;
    const sc = 1 + n * 0.04 + flare * flare * (0.38 + rootButtress * 0.34);
    pos.setX(i, (x / radial) * (radial * sc));
    pos.setZ(i, (z / radial) * (radial * sc));
  }
  geo.computeVertexNormals();
  return geo;
}

function limbCurve(y0, yaw, pitch, length, lift) {
  const dir = new THREE.Vector3(Math.sin(yaw) * Math.cos(pitch), Math.sin(pitch), Math.cos(yaw) * Math.cos(pitch));
  const start = new THREE.Vector3(0, y0, 0);
  const mid = start.clone().addScaledVector(dir, length * 0.5);
  mid.y += lift;
  const end = start.clone().addScaledVector(dir, length);
  end.y += lift * 0.35;
  return new THREE.QuadraticBezierCurve3(start, mid, end);
}

function branchTube(curve, r0, r1) {
  const tubular = 9, radial = 7;
  const frames = curve.computeFrenetFrames(tubular, false);
  const positions = [], uvs = [], indices = [];
  for (let i = 0; i <= tubular; i++) {
    const t = i / tubular;
    const P = curve.getPointAt(t);
    const N = frames.normals[i], B = frames.binormals[i];
    const radius = r0 + (r1 - r0) * t;
    for (let j = 0; j <= radial; j++) {
      const v = (j / radial) * Math.PI * 2;
      const cx = Math.cos(v), sx = Math.sin(v);
      positions.push(
        P.x + radius * (cx * N.x + sx * B.x),
        P.y + radius * (cx * N.y + sx * B.y),
        P.z + radius * (cx * N.z + sx * B.z)
      );
      uvs.push(j / radial, t);
    }
  }
  const row = radial + 1;
  for (let i = 0; i < tubular; i++) {
    for (let j = 0; j < radial; j++) {
      const a = i * row + j, b = (i + 1) * row + j, c = (i + 1) * row + (j + 1), d = i * row + (j + 1);
      indices.push(a, b, d, b, c, d);
    }
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

// 多團雲朵式樹冠取樣（將樹葉聚集於 7 個飽滿副樹冠球團，呈現吉卜力大樹蓬鬆層次感）
const CANOPY_LOBES = [
  [ 0.00,  0.44,  0.00, 0.62],
  [ 0.56,  0.10,  0.22, 0.54],
  [-0.54,  0.14,  0.26, 0.52],
  [ 0.24,  0.12, -0.54, 0.53],
  [-0.28,  0.08, -0.50, 0.50],
  [ 0.42, -0.10, -0.18, 0.46],
  [-0.40, -0.08,  0.42, 0.46],
];

function canopyPoint(rng, spread, bias, conical=false) {
  const theta = rng() * Math.PI * 2;
  if(conical){
    // 針葉松樹分 4 層傘裙蓬鬆層疊
    const tier = Math.floor(rng() * 4);
    const tierH = tier / 3.4 + rng() * 0.24;
    const maxR = (1.02 - tierH * 0.76) * spread * 0.88;
    const r = (0.28 + 0.72 * Math.pow(rng(), 0.5)) * maxR;
    return new THREE.Vector3(Math.cos(theta)*r, (tierH - 0.22)*spread*1.42, Math.sin(theta)*r);
  }
  const lobe = CANOPY_LOBES[Math.floor(rng() * CANOPY_LOBES.length)];
  const u = rng() * 2 - 1;
  const ring = Math.sqrt(Math.max(0, 1 - u * u));
  const rad = (0.36 + 0.64 * Math.pow(rng(), bias)) * lobe[3] * spread;
  return new THREE.Vector3(
    lobe[0] * spread + Math.cos(theta) * ring * rad * 1.08,
    lobe[1] * spread + u * rad * 0.76 + spread * 0.16,
    lobe[2] * spread + Math.sin(theta) * ring * rad * 1.04
  );
}

const allCanopyMeshes = [];
function fillCanopy(geo, mat, count, rng, spread, bias, tint, conical=false, castShadow=true) {
  const mesh = new THREE.InstancedMesh(geo, mat, count);
  mesh.frustumCulled = false;
  mesh.castShadow = castShadow;
  mesh.receiveShadow = true;
  const dummy = new THREE.Object3D();
  const color = new THREE.Color();
  for (let i = 0; i < count; i++) {
    const p = canopyPoint(rng, spread, bias, conical);
    dummy.position.copy(p);
    dummy.lookAt(p.x * 1.35, p.y * 0.55 + 0.4, p.z * 1.35);
    dummy.rotateZ(rng() * Math.PI * 2);
    dummy.rotateX((rng() - 0.5) * 0.75);
    dummy.rotateY((rng() - 0.5) * 0.75);
    const s = 0.62 + rng() * 0.62;
    dummy.scale.set(s * (0.9 + rng() * 0.28), s, 1);
    dummy.updateMatrix();
    mesh.setMatrixAt(i, dummy.matrix);

    // 樹冠頂部溫暖受光嫩黃綠、底部深邃翠綠自遮蔽漸層
    const topLight = clamp((p.y / (spread * 0.95)) * 0.5 + 0.55, 0, 1);
    const outer = clamp(p.length() / (spread * 1.05), 0.25, 1.0);
    const shade = (0.64 + 0.36 * topLight) * (0.78 + 0.26 * outer) * (0.93 + rng() * 0.14);
    if (tint > 0.5) {
      color.setRGB(shade * 1.03, shade * (0.94 + topLight * 0.08), shade * 0.99);
    } else {
      color.setRGB(shade * (0.86 + topLight * 0.22), shade * 1.02, shade * (0.82 + (1 - topLight) * 0.14));
    }
    mesh.setColorAt(i, color);
  }
  mesh.instanceMatrix.needsUpdate = true;
  if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
  mesh.userData.fullCount = count;
  allCanopyMeshes.push(mesh);
  return mesh;
}

function createProceduralTree(opts) {
  const group = new THREE.Group();
  const cast = opts.castShadow !== false;
  const height = opts.height || 4.8;
  const trunkH = height * 0.46;
  const trunk = new THREE.Mesh(displacedTrunk(opts.rTop || 0.14, opts.rBot || 0.48, trunkH), treeBarkMat);
  trunk.position.y = trunkH / 2;
  trunk.castShadow = cast;
  trunk.receiveShadow = true;
  group.add(trunk);

  const limbs = opts.limbs || [
    [trunkH * 0.74, 0.4, 0.85, height * 0.46, 0.52],
    [trunkH * 0.80, 2.2, 0.95, height * 0.44, 0.44],
    [trunkH * 0.72, 3.6, 0.82, height * 0.45, 0.48],
    [trunkH * 0.88, 5.1, 1.00, height * 0.38, 0.36],
    [trunkH * 0.68, 1.2, 0.75, height * 0.36, 0.32]
  ];
  for (const [y, yaw, pitch, length, lift] of limbs) {
    const curve = limbCurve(y, yaw, pitch, length, lift);
    const branch = new THREE.Mesh(branchTube(curve, 0.072 + lift * 0.02, 0.026), treeBarkMat);
    branch.castShadow = cast;
    group.add(branch);
  }

  const spread = opts.spread || 2.55;
  const leafCount = Math.round((opts.leaves || 850) * 0.52);
  const leaves = fillCanopy(treeLeafGeo, treeLeafMat, leafCount, rand, spread, 0.38, 0, !!opts.conical, cast);
  leaves.position.y = height * 0.58;
  group.add(leaves);

  if (opts.blossoms && opts.blossoms > 0) {
    const blCount = Math.round(opts.blossoms * 0.56);
    const blossoms = fillCanopy(treeBlossomGeo, treeBlossomMat, blCount, rand, spread * 0.98, 0.25, 1, !!opts.conical, false);
    blossoms.position.y = height * 0.62;
    group.add(blossoms);
  }

  if (cast) addContactShadow(group, spread * 0.72);
  group.scale.setScalar(opts.scale || 1);
  return group;
}

function pine(s=1, castShadow=true){
  return createProceduralTree({
    scale: s * 0.94,
    height: 4.6,
    rTop: 0.12,
    rBot: 0.44,
    spread: 2.30,
    leaves: 700,
    blossoms: 0,
    conical: true,
    castShadow
  });
}
function roundTree(s=1, blossom=false, castShadow=true){
  return createProceduralTree({
    scale: s * 0.96,
    height: 4.75,
    rTop: 0.14,
    rBot: 0.48,
    spread: 2.62,
    leaves: blossom ? 820 : 900,
    blossoms: blossom ? 420 : 80,
    conical: false,
    castShadow
  });
}
function makeBush(s=1){
  const g = new THREE.Group();
  const leaves = fillCanopy(treeLeafGeo, treeLeafMat, 52, rand, 0.82, 0.42, 0, false, false);
  leaves.position.y = 0.40;
  g.add(leaves);
  if(rand() > 0.35){
    const fl = fillCanopy(treeBlossomGeo, vineBlossomMat, 18, rand, 0.80, 0.30, 1, false, false);
    fl.position.y = 0.45;
    g.add(fl);
  }
  addContactShadow(g, 0.88, 0.02);
  g.scale.setScalar(s);
  return g;
}

// 天空盤旋燕子飛鳥（流線弧翼造型）
const skyBirds = [];
{
  const birdMat = toon(0xf5f7fc);
  const wingTipMat = toon(0x5c739c);
  const wShape = new THREE.Shape();
  wShape.moveTo(0, 0.08);
  wShape.quadraticCurveTo(0.24, 0.12, 0.52, -0.04);
  wShape.quadraticCurveTo(0.26, -0.08, 0, -0.06);
  const wGeo = new THREE.ShapeGeometry(wShape, 8);
  wGeo.rotateX(-Math.PI / 2);

  for(let i=0;i<6;i++){
    const bg = new THREE.Group();
    mk(new THREE.CapsuleGeometry(0.065, 0.22, 6, 10), birdMat, 0, 0, 0, bg, false).rotation.x = Math.PI/2;
    const wL = new THREE.Mesh(wGeo, wingTipMat); wL.position.set(0.04, 0.02, 0.02);
    const wR = new THREE.Mesh(wGeo, wingTipMat); wR.position.set(-0.04, 0.02, 0.02); wR.scale.x = -1;
    bg.add(wL, wR);
    scene.add(bg);
    skyBirds.push({
      g: bg, wings: [wL, wR],
      phase: rand()*Math.PI*2,
      speed: 0.22 + rand()*0.16,
      radius: 11 + rand()*9,
      cx: (rand()-0.5)*16,
      cz: (rand()-0.5)*16,
      baseY: 9.5 + rand()*4.5
    });
  }
}

function updateDynamicTreesAndBirds(dt, elapsed){
  treeWindUniforms.uTime.value = elapsed;
  const gustActive = (elapsed - grassUniforms.uGust.value.z < 2.8) ? 1.55 : 1.0;
  treeWindUniforms.uAmp.value = (state.quality==='low' ? 0.045 : 0.088) * gustActive;

  const dayF = 1.0 - env.stars * 0.55;
  treeLeafMat.color.setRGB(0.40 * dayF, 0.74 * dayF, 0.29 * dayF);
  treeBlossomMat.color.setRGB(0.97 * dayF, 0.73 * dayF, 0.84 * dayF);
  vineBlossomMat.color.setRGB(1.0 * dayF, 0.77 * dayF, 0.86 * dayF);

  const showFly = env.stars < 0.65;
  for(const b of skyBirds){
    b.g.visible = showFly;
    if(!showFly) continue;
    const a = elapsed * b.speed + b.phase;
    const x = b.cx + Math.cos(a) * b.radius;
    const z = b.cz + Math.sin(a * 0.8) * b.radius * 0.68;
    const y = b.baseY + Math.sin(a * 2.0) * 0.65;
    const nx = b.cx + Math.cos(a + 0.05) * b.radius;
    const nz = b.cz + Math.sin((a + 0.05) * 0.8) * b.radius * 0.68;
    b.g.position.set(x, y, z);
    b.g.lookAt(nx, y, nz);
    const flap = Math.sin(elapsed * 8.0 + b.phase);
    b.wings[0].rotation.z = -0.18 - flap * 0.62;
    b.wings[1].rotation.z =  0.18 + flap * 0.62;
  }
}

function placeOnGround(obj,x,z,yOff=0){ obj.position.set(x,groundH(x,z)+yOff,z); scene.add(obj); }
function randPoint(maxR=52){ const a=rand()*Math.PI*2, r=Math.sqrt(rand())*maxR; return [Math.cos(a)*r, Math.sin(a)*r]; }
function free(x,z,margin=0){
  if(riverDist(x,z) < RIVER_W*1.9+margin) return false;
  if(pathDist(x,z) < 1.65 + margin) return false;
  if(Math.hypot(x+1,z-4) < 3.6) return false;
  for(const c of colliders) if(Math.hypot(x-c.x,z-c.z) < c.r+margin+0.4) return false;
  return true;
}
