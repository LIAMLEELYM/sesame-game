/* ============ 19. 吉卜力積層雲海（M4：單一 InstancedMesh 取代 550 個獨立雲球，大幅降低 Draw Calls）與雕塑遠景浮島 ============ */
const cloudMat = new THREE.MeshToonMaterial({
  color: 0xffffff,
  emissive: 0xffffff,
  emissiveIntensity: 0.34,
  gradientMap: grad
});
const cloudPuffGeo = new THREE.SphereGeometry(1, 20, 16);

// 將 ~560 顆圓潤積層雲團合併進 2 個緩慢反向公轉的 InstancedMesh 雲環（減少逾 540 次 Draw Calls！）
const clouds = [];
{
  const rings = [
    { group: new THREE.Group(), angSp:  0.0085, list: [] },
    { group: new THREE.Group(), angSp: -0.0068, list: [] }
  ];
  const addBank = (ring, cx, cy, cz, sc) => {
    const n = 5 + Math.floor(rand() * 4);
    for(let i = 0; i < n; i++){
      const u = (i - (n - 1) * 0.5);
      const arch = Math.max(0.35, 1.0 - Math.abs(u / (n * 0.55)) * 0.55);
      ring.list.push({
        x: cx + u * 1.05 * sc + (rand()-0.5)*0.35*sc,
        y: cy + (arch * 0.42 + rand()*0.22) * sc,
        z: cz + (rand()-0.5) * 0.95 * sc,
        sx: (1.35 + rand()*0.65) * sc,
        sy: (0.78 + arch*0.52 + rand()*0.25) * sc,
        sz: (1.15 + rand()*0.55) * sc,
      });
    }
  };

  for(let i = 0; i < 78; i++){
    const a = rand() * Math.PI * 2, r = 96 + rand() * 115;
    const cy = -25 - rand() * 13;
    const sc = 4.2 + rand() * 6.5;
    addBank(rings[i % 2], Math.cos(a) * r, cy, Math.sin(a) * r, sc);
  }
  for(let i = 0; i < 14; i++){
    const a = rand() * Math.PI * 2, r = 132 + rand() * 80;
    const cy = 4 + rand() * 14;
    const sc = 4.8 + rand() * 5.2;
    addBank(rings[i % 2], Math.cos(a) * r, cy, Math.sin(a) * r, sc);
  }

  const dummy = new THREE.Object3D();
  const cCol = new THREE.Color();
  rings.forEach(ring => {
    const im = new THREE.InstancedMesh(cloudPuffGeo, cloudMat, ring.list.length);
    im.castShadow = false;
    im.receiveShadow = false;
    ring.list.forEach((p, idx) => {
      dummy.position.set(p.x, p.y, p.z);
      dummy.rotation.set(0, rand()*3.14, 0);
      dummy.scale.set(p.sx, p.sy, p.sz);
      dummy.updateMatrix();
      im.setMatrixAt(idx, dummy.matrix);
      const tint = 0.94 + rand() * 0.08;
      cCol.setRGB(tint, tint * 0.99, Math.min(1.02, tint * 1.01));
      im.setColorAt(idx, cCol);
    });
    im.instanceMatrix.needsUpdate = true;
    if(im.instanceColor) im.instanceColor.needsUpdate = true;
    ring.group.add(im);
    scene.add(ring.group);
    // 相容主迴圈公轉介面（透過 radius=0 搭配自訂轉動鉤子）
    ring.group.userData = { angle: 0, radius: 0, angSp: ring.angSp, isRing: true };
    clouds.push(ring.group);
  });
}

const floorMat = new THREE.MeshBasicMaterial({color:0xffb374});
const cloudFloor = new THREE.Mesh(new THREE.PlaneGeometry(3000,3000), floorMat);
cloudFloor.rotation.x = -Math.PI/2; cloudFloor.position.y = -42; scene.add(cloudFloor);

// 一體成形雕塑遠景浮島（取代舊版突兀倒插在天空正上方的灰色九角圓錐！）
const miniRockGeo = sculptGeometry(
  (x, y, z) => {
    const spire = sdTaperedCapsule(x, y, z, 0, 0.1, 0, 0.2, -5.8, -0.1, 4.4, 0.45);
    const ledge1 = sdTaperedCapsule(x, y, z, 1.8, -0.3, 0.9, 0.8, -3.4, 0.4, 2.1, 0.4);
    const ledge2 = sdTaperedCapsule(x, y, z, -1.9, -0.4, -0.8, -0.9, -3.8, -0.3, 2.0, 0.4);
    return smax(smin(smin(spire, ledge1, 0.65), ledge2, 0.65), y - 0.15, 0.25);
  },
  {
    min: [-5.4, -6.8, -5.2], max: [5.4, 0.5, 5.2], res: [22, 24, 22],
    colorFn: (x, y) => mixRgb(rgbLin(0x695e75), rgbLin(0x9e7d5a), smooth01(-4.8, -0.4, y))
  }
);
const miniTurfGeo = sculptGeometry(
  (x, y, z) => {
    const cap = sdEllipsoid(x, y, z, 0, 0.25, 0, 4.85, 0.95, 4.65);
    const hill = sdEllipsoid(x, y, z, -1.1, 0.72, -0.5, 2.6, 0.85, 2.4);
    return smax(smin(cap, hill, 0.55), -(y + 0.15), 0.2);
  },
  { min: [-5.5, -0.5, -5.3], max: [5.5, 1.9, 5.3], res: [22, 14, 22] }
);

const minis = [];
const miniRockMat = new THREE.MeshToonMaterial({ vertexColors: true, gradientMap: grad });
function miniIsland(s){
  const g = new THREE.Group();
  mk(miniRockGeo, miniRockMat, 0, 0, 0, g, false);
  mk(miniTurfGeo, toon(0x7cc04b), 0, 0.05, 0, g, false);
  const t = pine(1.15, false); t.position.set(1.1, 0.65, 0.5); g.add(t);
  const t2 = roundTree(0.88, true, false); t2.position.set(-1.6, 0.82, -0.6); g.add(t2);
  g.scale.setScalar(s);
  return g;
}
// 遠景浮島環繞在開闊地平線下方 (-18 ~ -8)，完整呈現翠綠島頂與林木，絕不在俯視鏡頭頂端只露出灰尖角
[[-122, -14, -92, 1.35], [130, -10, -68, 1.65], [98, -16, 118, 1.1], [-108, -15, 104, 1.4], [32, -14, -168, 1.80], [-148, -12, 18, 1.25]].forEach(([x,y,z,s],i)=>{
  const m = miniIsland(s); m.position.set(x,y,z); m.userData.by=y; m.userData.ph=i*1.7; scene.add(m); minis.push(m);
});

const FF = 100, ffBase = [], ffPos = new Float32Array(FF*3);
for(let i=0;i<FF;i++){
  let x,z; if(i<55){ const a=rand()*6.283,r=Math.sqrt(rand())*14; x=-17+Math.cos(a)*r; z=-11+Math.sin(a)*r; } else [x,z]=randPoint(30);
  ffBase.push({x,z,y:groundH(x,z)+0.6+rand()*1.6,ph:rand()*6.28,sp:0.4+rand()*0.6});
}
const ffGeo = new THREE.BufferGeometry(); ffGeo.setAttribute('position', new THREE.BufferAttribute(ffPos,3));
const ffMat = new THREE.PointsMaterial({color:0xfff0a0,size:0.55,map:sprite,transparent:true,opacity:0,depthWrite:false,blending:THREE.AdditiveBlending});
const fireflies = new THREE.Points(ffGeo,ffMat); fireflies.frustumCulled=false; scene.add(fireflies);
