/* ============ 9. 河流、鄉村石頭小路路網與地形高度（擴大版浮島地圖 R=64） ============ */
const riverCurve = new THREE.CatmullRomCurve3([
  new THREE.Vector3(8,0,-48),
  new THREE.Vector3(10,0,-32),
  new THREE.Vector3(11,0,-17),
  new THREE.Vector3(14,0,-5),
  new THREE.Vector3(17,0,3),
  new THREE.Vector3(23,0,9),
  new THREE.Vector3(29,0,14),
  new THREE.Vector3(41,0,22),
  new THREE.Vector3(52,0,30),
  new THREE.Vector3(60,0,36)
]);
const RP = riverCurve.getSpacedPoints(260);
const RX = RP.map(p=>p.x), RZ = RP.map(p=>p.z);
function riverDist(x,z){
  let m = 1e9;
  for(let i=0;i<RX.length;i++){ const dx=x-RX[i], dz=z-RZ[i], d=dx*dx+dz*dz; if(d<m) m=d; }
  return Math.sqrt(m);
}
const RIVER_W = 2.25, BED = -0.68, WATER_Y = -0.12, ISLAND_R = 64;
const fishPts = RP.filter(p=>Math.hypot(p.x,p.z)<=56.5 && p.z>-44);
function fishSpot(x,z){
  let m=1e9, bi=-1;
  for(let i=0;i<fishPts.length;i++){ const dx=x-fishPts[i].x, dz=z-fishPts[i].z, d=dx*dx+dz*dz; if(d<m){ m=d; bi=i; } }
  return bi<0 ? null : {x:fishPts[bi].x, z:fishPts[bi].z, d:Math.sqrt(m)};
}

// 擴大版鄉村石頭小路系統：連接中央廣場與所有核心建築 + 四大外環探索秘境！
const PATH_CURVES = [
  // 1. 中央廣場 -> 蘑菇小屋 (-18, -9) -> 西北螢光古樹遺跡菇林 (-34, -32)
  new THREE.CatmullRomCurve3([
    new THREE.Vector3(-1,0,4), new THREE.Vector3(-7,0,1), new THREE.Vector3(-12,0,-3),
    new THREE.Vector3(-16,0,-7.5), new THREE.Vector3(-24,0,-18), new THREE.Vector3(-33,0,-30)
  ]),
  // 2. 中央廣場 -> 暖陽玻璃花房茶屋 (-14, 14) -> 西南秘境櫻花許願亭 (-35, 26)
  new THREE.CatmullRomCurve3([
    new THREE.Vector3(-1,0,4), new THREE.Vector3(-6,0,7), new THREE.Vector3(-11,0,11),
    new THREE.Vector3(-21,0,18), new THREE.Vector3(-33,0,25)
  ]),
  // 3. 中央廣場 -> 星光木屋圖書交誼廳 (-2, -17) -> 北側溪流源頭步道 (-10, -35)
  new THREE.CatmullRomCurve3([
    new THREE.Vector3(-1,0,4), new THREE.Vector3(-2,0,-2), new THREE.Vector3(-2.5,0,-8),
    new THREE.Vector3(-2.0,0,-13.5), new THREE.Vector3(-5,0,-24), new THREE.Vector3(-9,0,-35)
  ]),
  // 4. 中央廣場 -> 浮島料理廚房亭 (1.8, -4.5) -> 北側小木橋 (12.8, -8.5) -> 東側茅草屋 (24, -12) -> 東北暮色大風車觀景台 (38, -26)
  new THREE.CatmullRomCurve3([
    new THREE.Vector3(-1,0,4), new THREE.Vector3(0.5,0,-0.5), new THREE.Vector3(1.8,0,-4.5),
    new THREE.Vector3(12.8,0,-8.5), new THREE.Vector3(23.5,0,-11.8), new THREE.Vector3(31,0,-19), new THREE.Vector3(36.5,0,-25)
  ]),
  // 5. 中央廣場 -> 南側茅草屋 (7, 19) -> 溪畔木拱橋 (29, 14) -> 瀑布釣魚木棧道 (45, 27)
  new THREE.CatmullRomCurve3([
    new THREE.Vector3(-1,0,4), new THREE.Vector3(2.5,0,9.5), new THREE.Vector3(5.5,0,16),
    new THREE.Vector3(17,0,15), new THREE.Vector3(29,0,14), new THREE.Vector3(38,0,20), new THREE.Vector3(45,0,26)
  ]),
  // 6. 玻璃茶屋 -> 蘑菇小屋西側環島支線
  new THREE.CatmullRomCurve3([
    new THREE.Vector3(-11.5,0,10), new THREE.Vector3(-15,0,3), new THREE.Vector3(-15.5,0,-5.5)
  ]),
  // 7. 中央廣場 (-1, 4) -> 西側向陽草坡「🏠 霍比特貓咪花屋」(-27, 2) 專屬鄉村石板小路
  new THREE.CatmullRomCurve3([
    new THREE.Vector3(-1,0,4), new THREE.Vector3(-8,0,3.2), new THREE.Vector3(-15,0,2.4), new THREE.Vector3(-22.2,0,2.0)
  ]),
  // 8b. 櫻花許願亭 (-35, 26) -> 南側花海步道 -> 南側茅草屋 (7, 19)
  new THREE.CatmullRomCurve3([
    new THREE.Vector3(-33,0,25), new THREE.Vector3(-20,0,28), new THREE.Vector3(-6,0,24), new THREE.Vector3(5,0,19.5)
  ]),
  // 8. 暮色大風車 (38, -26) -> 東側河岸木拱橋 (29, 14)
  new THREE.CatmullRomCurve3([
    new THREE.Vector3(36.5,0,-24), new THREE.Vector3(39,0,-8), new THREE.Vector3(34,0,6), new THREE.Vector3(29,0,14)
  ])
];
const PATH_PTS = [];
PATH_CURVES.forEach(c => {
  c.getSpacedPoints(65).forEach(p => PATH_PTS.push({x:p.x, z:p.z}));
});
// 廣場與地基無草區
const PLAZA_CENTERS = [
  {x:-1, z:4, r:3.0},      // 中央出生小廣場
  {x:-27.0, z:2.0,  r:5.4}, // 主角霍比特草皮圓門花屋地基（西側獨立向陽草坡，視野開闊）
  {x:1.8, z:-4.5, r:3.8},  // 料理廚房與野餐廣場
  {x:-14, z:14, r:4.8},    // 玻璃花房茶屋地基
  {x:-2, z:-17, r:5.0},    // 星光木屋圖書交誼廳地基
  {x:38, z:-26, r:4.5},    // 東北暮色大風車觀景台地基
  {x:-35, z:26, r:4.5},    // 西南秘境櫻花許願亭地基
  {x:-34, z:-32, r:4.5},   // 西北螢光古樹遺跡地基
  {x:46, z:27, r:3.6}      // 東南瀑布觀景棧道地基
];

function pathDist(x, z){
  let minD = 1e9;
  for(let i=0;i<PATH_PTS.length;i++){
    const d = Math.hypot(x - PATH_PTS[i].x, z - PATH_PTS[i].z);
    if(d < minD) minD = d;
  }
  for(const c of PLAZA_CENTERS){
    const d = Math.hypot(x - c.x, z - c.z) - (c.r - 1.2);
    if(d < minD) minD = d;
  }
  return minD;
}

function rawH(x,z){
  let h = vnoise(x*0.055+10,z*0.055)*0.95 + vnoise(x*0.16,z*0.16+5)*0.22 + 0.52;
  h += 2.1*Math.exp(-((x+18)**2+(z+11)**2)/130);
  h += 0.9*Math.exp(-((x-17)**2+(z+13)**2)/75);
  // 外環探索高地起伏：東北風車小山丘、西北古樹遺跡丘陵、西南櫻花台地
  h += 2.4*Math.exp(-((x-38)**2+(z+26)**2)/180);
  h += 1.6*Math.exp(-((x+34)**2+(z+32)**2)/170);
  h += 1.4*Math.exp(-((x+35)**2+(z-26)**2)/160);
  return h;
}
function groundH(x,z){
  let h = rawH(x,z);
  const d = riverDist(x,z);
  h = lerp(h, BED, 1 - sstep(RIVER_W*0.55, RIVER_W*1.95, d));
  const r = Math.hypot(x,z);
  return lerp(h, -3.2, sstep(57.5, ISLAND_R, r));
}
