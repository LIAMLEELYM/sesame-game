/* ============ 15. 高精度複刻圖三 (bee5eef5-db06-4bdb-87c4-43ceb6bcb5b0.jpg) 建築群與料理廚房亭 ============ */
const interactables = [];
const poiMarkers = [];
const indoorZones = [];
const animatedProps = { waterwheel: null, starLanterns: [], smokePuffs: [] };

// 為建築精細度建立專用程序化手繪紋理 (木紋、灰泥牆、彩繪玻璃花窗、溫室磨砂反光玻璃)
const honeyWoodTex = canvasTex((g, w, h) => {
  g.fillStyle = '#d89e63';
  g.fillRect(0, 0, w, h);
  for(let i=0;i<36;i++){
    g.strokeStyle = `rgba(115, 68, 30, ${0.14 + (i%4)*0.05})`;
    g.lineWidth = 1.5 + (i%3);
    g.beginPath();
    const x = (i*19)%w;
    g.moveTo(x, 0);
    for(let y=0;y<=h;y+=16) g.lineTo(x + Math.sin(y*0.06+i)*3, y);
    g.stroke();
  }
});
honeyWoodTex.wrapS = honeyWoodTex.wrapT = THREE.RepeatWrapping;

const creamStuccoTex = canvasTex((g, w, h) => {
  g.fillStyle = '#f5ebd6';
  g.fillRect(0, 0, w, h);
  for(let i=0;i<180;i++){
    g.fillStyle = i%2===0 ? 'rgba(215,198,170,0.22)' : 'rgba(255,252,245,0.25)';
    g.beginPath();
    g.arc((i*73)%w, (i*41)%h, 2 + (i%6), 0, Math.PI*2);
    g.fill();
  }
});

// 圖三左棟二樓：手繪鉛條圓形彩繪玻璃花窗貼圖
const stainedRoseTex = canvasTex((g, w, h) => {
  const cx = w/2, cy = h/2, R = 116;
  g.fillStyle = '#3d2b22';
  g.beginPath(); g.arc(cx, cy, R+6, 0, Math.PI*2); g.fill();
  const bg = g.createRadialGradient(cx, cy, 10, cx, cy, R);
  bg.addColorStop(0, '#fff7b8');
  bg.addColorStop(0.5, '#d8b4f8');
  bg.addColorStop(1, '#8ecae6');
  g.fillStyle = bg;
  g.beginPath(); g.arc(cx, cy, R, 0, Math.PI*2); g.fill();

  const pCols = ['#c084fc', '#f472b6', '#60a5fa', '#fbbf24', '#a78bfa', '#f9a8d4', '#38bdf8', '#fde047'];
  for(let i=0;i<8;i++){
    const a = (i/8)*Math.PI*2;
    g.save();
    g.translate(cx + Math.cos(a)*58, cy + Math.sin(a)*58);
    g.rotate(a);
    g.fillStyle = pCols[i];
    g.strokeStyle = '#33221a';
    g.lineWidth = 5;
    g.beginPath();
    g.ellipse(0, 0, 34, 22, 0, 0, Math.PI*2);
    g.fill(); g.stroke();
    g.restore();
  }
  g.fillStyle = '#fef08a';
  g.strokeStyle = '#33221a';
  g.lineWidth = 6;
  g.beginPath(); g.arc(cx, cy, 34, 0, Math.PI*2); g.fill(); g.stroke();
});

// 圖三右棟：溫室淡青奶油磨砂反光玻璃貼圖
const conservatoryGlassTex = canvasTex((g, w, h) => {
  const grd = g.createLinearGradient(0, 0, w, h);
  grd.addColorStop(0, 'rgba(225, 245, 232, 0.62)');
  grd.addColorStop(0.45, 'rgba(245, 252, 240, 0.48)');
  grd.addColorStop(1, 'rgba(205, 235, 222, 0.58)');
  g.fillStyle = grd;
  g.fillRect(0, 0, w, h);
  // 斜向玻璃高光條紋與細窗框邊線
  g.strokeStyle = 'rgba(255,255,255,0.55)';
  g.lineWidth = 10;
  g.beginPath(); g.moveTo(30, h-20); g.lineTo(w-20, 30); g.stroke();
  g.lineWidth = 4;
  g.beginPath(); g.moveTo(70, h-10); g.lineTo(w-10, 70); g.stroke();
  g.strokeStyle = 'rgba(140, 110, 75, 0.45)';
  g.lineWidth = 6;
  g.strokeRect(3, 3, w-6, h-6);
});

// 建立真正的立體五角星幾何體 (True 5-Pointed Star Lantern Geometry)
function createFivePointStarGeo(outerR=0.26, innerR=0.11, depth=0.09){
  const shape = new THREE.Shape();
  for(let i=0;i<10;i++){
    const r = i%2===0 ? outerR : innerR;
    const a = (i/10)*Math.PI*2 - Math.PI/2;
    const x = Math.cos(a)*r, y = -Math.sin(a)*r;
    if(i===0) shape.moveTo(x,y); else shape.lineTo(x,y);
  }
  shape.closePath();
  const geo = new THREE.ExtrudeGeometry(shape, {depth, bevelEnabled:true, bevelThickness:0.02, bevelSize:0.015, bevelSegments:2});
  geo.center();
  return geo;
}
const fiveStarGeo = createFivePointStarGeo();

// 在任意斜屋頂平面上鋪設錯落交疊的獨立木瓦片 (Staggered Individual Shingles Helper)
function populateRoofShingles(parent, width, length, rows, cols){
  const shingleGeo = new THREE.BoxGeometry((width/cols)*0.96, 0.055, (length/rows)*1.08);
  const sMat = new THREE.MeshToonMaterial({color:0xffffff, map:honeyWoodTex, gradientMap:grad});
  const count = rows * cols;
  const im = new THREE.InstancedMesh(shingleGeo, sMat, count);
  const dummy = new THREE.Object3D();
  const palette = [0xc88d58, 0xb57946, 0xa36838, 0xd69f6a, 0x945c30];
  let idx = 0;
  for(let r=0; r<rows; r++){
    const z = -length/2 + (r + 0.5)*(length/rows);
    const stagger = (r%2)*((width/cols)*0.35);
    for(let c=0; c<cols; c++){
      const x = -width/2 + (c + 0.5)*(width/cols) + (c===cols-1 ? 0 : (stagger - (width/cols)*0.17));
      dummy.position.set(x, 0.08 + (rows-r)*0.008, z + (rand()-0.5)*0.03);
      dummy.rotation.set(0.08 + (rand()-0.5)*0.05, (rand()-0.5)*0.04, (rand()-0.5)*0.04);
      dummy.scale.set(0.95+rand()*0.1, 1, 0.95+rand()*0.12);
      dummy.updateMatrix();
      im.setMatrixAt(idx, dummy.matrix);
      im.setColorAt(idx, C(palette[(r*3 + c + Math.floor(rand()*2)) % palette.length]));
      idx++;
    }
  }
  im.instanceMatrix.needsUpdate = true;
  if(im.instanceColor) im.instanceColor.needsUpdate = true;
  im.castShadow = true; im.receiveShadow = true;
  parent.add(im);
}

function registerPOI(pos, keyStr, onClick){
  const el = document.createElement('div');
  el.className = 'poi-tag';
  el.addEventListener('click', (e)=>{ e.stopPropagation(); ctx(); onClick(); });
  $('npcTags').appendChild(el);
  poiMarkers.push({pos, keyStr, el});
}

// 1. 放大版童話蘑菇小屋（M4：40 段飽滿傘蓋 + 奶油菌褶裙邊 + 橡木鑲鐵門板 + 圓窗小花台）
function mushroomHouse(x,z){
  const g = new THREE.Group(); const y = groundH(x,z); g.position.set(x,y,z); g.rotation.y = Math.atan2(-x,-z);
  const bodyG = new THREE.Group(); bodyG.scale.setScalar(1.58); g.add(bodyG);
  mk(new THREE.CylinderGeometry(1.98, 2.22, 0.92, 24), toon(0xa89d91), 0, -0.06, 0, bodyG);
  mk(new THREE.CylinderGeometry(2.04, 2.12, 0.12, 24), toon(0xbab0a3), 0, 0.40, 0, bodyG);
  mk(new THREE.CylinderGeometry(1.58, 1.82, 2.02, 28), toon(0xf6e8cb), 0, 1.05, 0, bodyG);

  // 飽滿微捲邊紅傘蓋與下方立體菌褶圈
  const capGeo = new THREE.SphereGeometry(2.74, 38, 20, 0, Math.PI*2, 0, Math.PI*0.54);
  {
    const p = capGeo.attributes.position;
    for(let i = 0; i < p.count; i++){
      const py = p.getY(i), pr = Math.hypot(p.getX(i), p.getZ(i));
      const rim = Math.max(0, 1 - py / 1.1);
      p.setY(i, py * 0.76 + rim * rim * 0.10);
      if(pr > 0.01){
        const flare = 1 + rim * rim * 0.045;
        p.setX(i, p.getX(i) * flare);
        p.setZ(i, p.getZ(i) * flare);
      }
    }
    capGeo.computeVertexNormals();
  }
  mk(capGeo, toon(0xdf5458, {side:THREE.DoubleSide}), 0, 2.02, 0, bodyG);
  const under = mk(new THREE.CircleGeometry(2.82, 36), toon(0xf3d8ad), 0, 1.94, 0, bodyG); under.rotation.x = Math.PI/2;
  mk(new THREE.TorusGeometry(1.66, 0.085, 10, 28), toon(0xedd1a4), 0, 1.96, 0, bodyG).rotation.x = Math.PI/2;

  const spots = [[0.24,0.5],[0.54,2.2],[0.58,3.9],[0.60,5.6],[0.88,1.0],[0.91,3.2],[0.92,5.0],[0.40,4.7]];
  spots.forEach(([th,ph], idx)=>{
    const nx=Math.sin(th)*Math.cos(ph), ny=Math.cos(th), nz=Math.sin(th)*Math.sin(ph);
    const sx = nx * 2.66, sy = 2.02 + ny * 2.74 * 0.74, sz = nz * 2.66;
    const s = mk(new THREE.SphereGeometry(idx%3===0 ? 0.34 : 0.27, 16, 12), toon(0xfffcf5), sx, sy, sz, bodyG, false);
    s.lookAt(sx + nx * 2, sy + (ny / 0.76) * 2, sz + nz * 2);
    s.scale.set(1, 1, 0.22);
  });

  // 圓拱橡木門與石階
  mk(new THREE.CylinderGeometry(0.68, 0.76, 0.14, 16), toon(0xb7ada0), 0, 0.44, 1.88, bodyG);
  mk(new THREE.BoxGeometry(0.96, 1.38, 0.18), toon(0x9c6b43), 0, 1.02, 1.72, bodyG);
  mk(new THREE.CylinderGeometry(0.48, 0.48, 0.18, 18, 1, false, 0, Math.PI), toon(0x9c6b43), 0, 1.71, 1.72, bodyG).rotation.set(Math.PI/2, 0, Math.PI/2);
  mk(new THREE.TorusGeometry(0.50, 0.055, 8, 18, Math.PI), toon(0x6e4728), 0, 1.71, 1.78, bodyG);
  [-0.22, 0.22].forEach(hy => mk(new THREE.BoxGeometry(0.32, 0.045, 0.03), toon(0x473c4a), -0.30, 1.05+hy, 1.82, bodyG, false));
  mk(new THREE.SphereGeometry(0.072, 12, 10), toon(0xf2ca58), 0.30, 1.02, 1.85, bodyG, false);

  [-1,1].forEach(s=>{
    const a = s*0.78, wx=Math.sin(a)*1.72, wz=Math.cos(a)*1.72;
    const wg = new THREE.Group();
    wg.position.set(wx, 1.32, wz);
    wg.rotation.y = a;
    bodyG.add(wg);
    mk(new THREE.CircleGeometry(0.34, 20), windowMat, 0, 0, 0, wg, false);
    mk(new THREE.TorusGeometry(0.36, 0.055, 10, 22), toon(0x8c5d38), 0, 0, 0.01, wg, false);
    mk(new THREE.BoxGeometry(0.66, 0.04, 0.04), toon(0x8c5d38), 0, 0, 0.02, wg, false);
    mk(new THREE.BoxGeometry(0.04, 0.66, 0.04), toon(0x8c5d38), 0, 0, 0.02, wg, false);
    // 窗台迷你花槽
    mk(new THREE.BoxGeometry(0.62, 0.12, 0.16), toon(0x7c5030), 0, -0.40, 0.07, wg);
    [-0.18, 0, 0.18].forEach((fx, fi) => {
      mk(new THREE.SphereGeometry(0.085, 10, 8), toon(0x65b548), fx, -0.31, 0.08, wg, false);
      mk(new THREE.SphereGeometry(0.055, 8, 8), toon(fi===1 ? 0xffe066 : 0xff9ebb), fx, -0.25, 0.10, wg, false);
    });
  });
  addContactShadow(g, 4.5, 0.04);
  addLamp(g, 0,2.4,3.8);
  scene.add(g); addCol(x,z,3.6,6.2);
  const door = new THREE.Vector3(0,0,3.8); g.updateMatrixWorld(); g.localToWorld(door);
  interactables.push({pos:door, radius:3.0, getText:()=>tStr('doorText'), act:()=>toast(tStr('doorToast'))});
  return g;
}

// 2. 放大版鄉村茅草屋
function hut(x,z,withLamp=false){
  const g = new THREE.Group();
  const gy = Math.max(groundH(x,z),groundH(x+2.0,z),groundH(x-2.0,z),groundH(x,z+1.8),groundH(x,z-1.8));
  g.position.set(x,gy,z); g.rotation.y = Math.atan2(-x,-z);
  const bodyG = new THREE.Group(); bodyG.scale.setScalar(1.52); g.add(bodyG);
  mk(flat(new THREE.BoxGeometry(3.6,1.4,3.2)), toon(0xa59a8f), 0,-0.2,0, bodyG);
  mk(new THREE.BoxGeometry(3.4,1.9,3.0), toon(0xeacf9d), 0,1.35,0, bodyG);
  [[-1.7,-1.5],[1.7,-1.5],[-1.7,1.5],[1.7,1.5]].forEach(([px,pz])=> mk(new THREE.BoxGeometry(0.22,1.95,0.22), toon(0x8a5e3b), px,1.35,pz, bodyG));
  const roofGeo = new THREE.ConeGeometry(1,1.9,4); roofGeo.rotateY(Math.PI/4);
  const roof = mk(flat(roofGeo), toon(0xd9b75a), 0,3.25,0, bodyG); roof.scale.set(2.97,1,2.69);
  mk(new THREE.BoxGeometry(0.85,1.48,0.12), toon(0x9c6b43), -0.7,1.1,1.52, bodyG);
  mk(new THREE.BoxGeometry(1.0,0.7,0.06), toon(0x8a5e3b), 0.9,1.55,1.51, bodyG);
  mk(new THREE.PlaneGeometry(0.8,0.55), windowMat, 0.9,1.55,1.55, bodyG, false);
  mk(new THREE.BoxGeometry(0.5,1.3,0.5), toon(0x9a9aa6), -1.0,3.6,-0.6, bodyG);
  addContactShadow(g, 4.2, 0.04);
  if(withLamp) addLamp(g, 1.2,2.2,3.8);
  scene.add(g); addCol(x,z,3.6,6.2);
  return g;
}

// 3. 浮島料理廚房與野餐亭
const fireLight = {l:null};
const stoveObj = {pos:new THREE.Vector3(), lid:null, steam:[]};
function buildKitchenPavilion(wx, wz){
  const g = new THREE.Group();
  const gy = groundH(wx, wz);
  g.position.set(wx, gy, wz);
  stoveObj.pos.copy(g.position);

  mk(new THREE.CylinderGeometry(3.5, 3.7, 0.24, 16), toon(0xd8c6a8), 0, 0.12, 0, g);
  mk(new THREE.CylinderGeometry(3.2, 3.2, 0.06, 16), toon(0xe8d9be), 0, 0.25, 0, g);

  [[-2.4,-2.0],[2.4,-2.0],[-2.4,2.0],[2.4,2.0]].forEach(([px,pz])=>{
    mk(new THREE.CylinderGeometry(0.14, 0.16, 3.6, 8), toon(0x8a5c3a), px, 1.8, pz, g);
  });
  const pergolaRoof = mk(new THREE.BoxGeometry(5.4, 0.22, 4.6), toon(0xf08c4b), 0, 3.65, 0, g);
  pergolaRoof.rotation.x = 0.06;
  mk(new THREE.BoxGeometry(5.6, 0.12, 4.8), toon(0xfff3e0), 0, 3.52, 0, g);

  const hearth = new THREE.Group(); hearth.position.set(-0.8, 0.25, -0.6); g.add(hearth);
  mk(flat(new THREE.CylinderGeometry(1.15, 1.28, 1.25, 10)), toon(0xb86b52), 0, 0.62, 0, hearth);
  mk(new THREE.BoxGeometry(0.75, 0.55, 0.28), toon(0x2c2834), 0, 0.48, 1.08, hearth, false);
  mk(new THREE.ConeGeometry(0.26, 0.58, 7), new THREE.MeshBasicMaterial({color:new THREE.Color(2.8,1.3,0.35)}), 0, 0.48, 0.98, hearth, false);
  mk(flat(new THREE.CylinderGeometry(0.68, 0.54, 0.58, 14)), toon(0x3b4859), 0, 1.48, 0, hearth);
  mk(new THREE.TorusGeometry(0.68, 0.06, 6, 16), toon(0x283240), 0, 1.76, 0, hearth, false).rotation.x = Math.PI/2;
  const lid = new THREE.Group(); lid.position.set(0, 1.78, 0); hearth.add(lid);
  mk(new THREE.CylinderGeometry(0.62, 0.66, 0.12, 12), toon(0xc98a55), 0, 0.06, 0, lid, false);
  mk(new THREE.SphereGeometry(0.11, 8, 6), toon(0x8a5c3a), 0, 0.16, 0, lid, false);
  stoveObj.lid = lid;

  const steamMat = new THREE.MeshBasicMaterial({color:0xffffff, transparent:true, opacity:0.68, depthWrite:false});
  for(let i=0;i<8;i++){
    const sp = new THREE.Mesh(G.ball, steamMat.clone());
    sp.visible = false;
    hearth.add(sp);
    stoveObj.steam.push({m:sp, t:i/8, active:false});
  }

  const counter = new THREE.Group(); counter.position.set(1.3, 0.25, -0.6); g.add(counter);
  mk(new THREE.BoxGeometry(1.8, 1.05, 1.1), toon(0xc89662), 0, 0.52, 0, counter);
  mk(new THREE.BoxGeometry(1.95, 0.12, 1.22), toon(0xeed4b0), 0, 1.08, 0, counter);
  mk(new THREE.BoxGeometry(0.65, 0.05, 0.45), toon(0xfff5e4), -0.35, 1.16, 0, counter);
  mk(G.cap, toon(0xe0575b), -0.4, 1.24, 0.05, counter).scale.setScalar(0.16);
  mk(G.ball, toon(0x78c850), 0.45, 1.22, -0.1, counter).scale.set(0.22,0.12,0.22);

  const tableG = new THREE.Group(); tableG.position.set(0.6, 0.25, 1.45); g.add(tableG);
  mk(new THREE.CylinderGeometry(0.95, 0.95, 0.08, 14), toon(0xfff0db), 0, 0.82, 0, tableG);
  mk(new THREE.CylinderGeometry(0.12, 0.16, 0.8, 8), toon(0x8a5c3a), 0, 0.4, 0, tableG);
  [-1.1, 1.1].forEach(sx=>{
    mk(new THREE.CylinderGeometry(0.32, 0.28, 0.46, 10), toon(0xd99b52), sx, 0.23, 0, tableG);
  });

  fireLight.l = addLamp(g, -0.8, 1.8, 0.8, 0xff9a40);
  addContactShadow(g, 3.8, 0.03);
  scene.add(g);
  addCol(wx - 0.8, wz - 0.6, 1.25, 2.2);
  addCol(wx + 1.3, wz - 0.6, 0.95, 1.8);

  const actPos = new THREE.Vector3(wx, gy, wz + 0.6);
  interactables.push({pos:actPos, radius:4.2, getText:()=>tStr('stoveText'), act:()=>openCookPanel()});
  registerPOI(new THREE.Vector3(wx, gy + 4.3, wz), 'poiKitchen', ()=>openCookPanel());
}

// 4. 高精度複刻圖三右棟：「🍵 暖陽玻璃花房茶屋 (Arched Honey-Wood Vine Greenhouse & Waterwheel Tea House)」
function buildGlassTeaHouse(wx, wz){
  const g = new THREE.Group();
  const gy = groundH(wx, wz);
  g.position.set(wx, gy, wz);
  const yaw = Math.atan2(-1 - wx, 4 - wz);
  g.rotation.y = yaw;

  // 圖三右棟專屬溫暖蜂蜜橡木色調與磨砂反光玻璃材質
  const honeyWood = new THREE.MeshToonMaterial({color:0xd89e63, map:honeyWoodTex, gradientMap:grad});
  const warmTrim  = new THREE.MeshToonMaterial({color:0xe8b882, map:honeyWoodTex, gradientMap:grad});
  const darkOak   = toon(0x8c5832);
  const stoneMat  = toon(0x9a9288);
  const glassMat  = new THREE.MeshBasicMaterial({map:conservatoryGlassTex, transparent:true, opacity:0.52, side:THREE.DoubleSide, depthWrite:false});

  // 寬敞石砌與淺蜂蜜木地板地基 (寬 8.2 x 深 7.8)
  mk(new THREE.BoxGeometry(8.4, 0.34, 8.0), stoneMat, 0, 0.17, 0, g);
  mk(new THREE.BoxGeometry(7.8, 0.08, 7.4), warmTrim, 0, 0.36, 0, g);
  mk(new THREE.CylinderGeometry(2.6, 2.6, 0.03, 22), toon(0xb8e6a8), 0, 0.41, 0.1, g, false);

  // 左右與後方矮石磚護牆与蜜糖木窗台
  [-3.85, 3.85].forEach(sx=>{
    mk(new THREE.BoxGeometry(0.42, 1.15, 7.4), stoneMat, sx, 0.85, 0, g);
    mk(new THREE.BoxGeometry(0.52, 0.16, 7.6), honeyWood, sx, 1.46, 0, g);
  });
  mk(new THREE.BoxGeometry(7.7, 1.15, 0.42), stoneMat, 0, 0.85, -3.6, g);
  [-2.65, 2.65].forEach(fx=>{
    mk(new THREE.BoxGeometry(2.35, 1.15, 0.42), stoneMat, fx, 0.85, 3.6, g);
    mk(new THREE.BoxGeometry(2.45, 0.16, 0.52), honeyWood, fx, 1.46, 3.6, g);
  });

  // 5 道厚實的圓弧形雙層曲木大拱樑 (對應圖三右棟醒目的蜂蜜木拱肋！)
  const archR = 3.88;
  [-3.5, -1.75, 0, 1.75, 3.5].forEach((zPos, idx)=>{
    const ribW = (idx===0 || idx===4) ? 0.24 : 0.19;
    [-archR, archR].forEach(sx=>{
      mk(new THREE.BoxGeometry(0.32, 2.35, ribW*1.6), honeyWood, sx, 1.48, zPos, g);
    });
    const arch = mk(new THREE.TorusGeometry(archR, ribW, 10, 32, Math.PI), honeyWood, 0, 2.58, zPos, g);
    arch.scale.y = 0.88;
  });

  // 頂部中央厚屋脊木樑與兩側橫向窗櫺木條
  mk(new THREE.BoxGeometry(0.48, 0.34, 7.5), honeyWood, 0, 6.02, 0, g);
  [-0.52, 0.52, -1.02, 1.02].forEach(ang=>{
    const rx = Math.sin(ang)*archR, ry = 2.58 + Math.cos(ang)*archR*0.88;
    mk(new THREE.BoxGeometry(0.16, 0.16, 7.3), warmTrim, rx, ry, 0, g);
  });

  // 弧形磨砂反光溫室玻璃罩 + 前後山牆半圓玻璃
  const vaultGeo = new THREE.CylinderGeometry(archR-0.05, archR-0.05, 7.0, 28, 1, true, -Math.PI/2, Math.PI);
  vaultGeo.rotateX(Math.PI/2);
  const vault = new THREE.Mesh(vaultGeo, glassMat);
  vault.position.set(0, 2.58, 0);
  vault.scale.y = 0.88;
  g.add(vault);

  // 正面山牆：圖三標誌性的「同心雙圓拱＋放射狀太陽木窗格 (Sunburst Arched Mullions)」！
  const innerArchR = 2.45;
  const midArch = mk(new THREE.TorusGeometry(innerArchR, 0.12, 8, 24, Math.PI), honeyWood, 0, 2.58, 3.55, g);
  midArch.scale.y = 0.88;
  // 放射狀窗格木條（連接內拱與外拱）
  [-1.15, -0.68, -0.25, 0.25, 0.68, 1.15].forEach(ang=>{
    const midR = (innerArchR + archR) * 0.5;
    const mx = Math.sin(ang)*midR, my = 2.58 + Math.cos(ang)*midR*0.88;
    const bar = mk(new THREE.BoxGeometry(0.12, 1.45, 0.14), honeyWood, mx, my, 3.55, g);
    bar.rotation.z = -ang;
  });

  // 正面圓拱迎賓木門框（寬 2.9，高 3.8，無門扇阻擋，鏡頭可直接滑入室內）
  [-1.45, 1.45].forEach(dx=>{
    mk(new THREE.BoxGeometry(0.28, 2.75, 0.42), honeyWood, dx, 1.72, 3.62, g);
  });
  const doorArch = mk(new THREE.TorusGeometry(1.45, 0.18, 8, 22, Math.PI), honeyWood, 0, 3.02, 3.62, g);
  doorArch.scale.y = 0.72;

  // 核心升級：以 2,100 片 `treeLeafMat` 動態葉片與 820 朵 `vineBlossomMat` 五瓣粉白花朵構成隨風搖曳的繁茂攀爬花藤！（徹底取代原本的綠扁球）
  {
    const vineLeafCount = 2100, vineFlowerCount = 820;
    const vLeaves = new THREE.InstancedMesh(treeLeafGeo, treeLeafMat, vineLeafCount);
    const vFlowers = new THREE.InstancedMesh(treeBlossomGeo, vineBlossomMat, vineFlowerCount);
    vLeaves.frustumCulled = false; vFlowers.frustumCulled = false;
    const dummy = new THREE.Object3D();
    const col = new THREE.Color();

    // 沿著第 1 道、第 2 道與最後一道拱架及屋脊生成繁茂藤蔓帶
    const vineRibsZ = [3.58, 1.75, -0.2, -2.8];
    for(let i=0; i<vineLeafCount; i++){
      const bandZ = vineRibsZ[i % vineRibsZ.length] + (rand()-0.5)*0.85;
      const ang = (rand() - 0.5) * Math.PI * 0.96;
      const rOff = archR + 0.08 + (rand()-0.5)*0.28;
      const vx = Math.sin(ang)*rOff;
      const vy = 2.58 + Math.cos(ang)*rOff*0.88 + (rand()-0.5)*0.2;
      dummy.position.set(vx, Math.max(0.8, vy), bandZ);
      dummy.lookAt(vx*1.5, vy+0.5, bandZ + (bandZ>0?2:-2));
      dummy.rotateZ(rand()*Math.PI*2);
      dummy.rotateX((rand()-0.5)*1.4);
      const sc = 0.34 + rand()*0.42;
      dummy.scale.set(sc, sc, 1);
      dummy.updateMatrix();
      vLeaves.setMatrixAt(i, dummy.matrix);
      const sh = 0.72 + rand()*0.38;
      col.setRGB(sh*0.75, sh, sh*0.72);
      vLeaves.setColorAt(i, col);
    }
    for(let i=0; i<vineFlowerCount; i++){
      const bandZ = vineRibsZ[i % 3] + (rand()-0.5)*0.75;
      const ang = (rand() - 0.5) * Math.PI * 0.92;
      const rOff = archR + 0.16 + rand()*0.18;
      const vx = Math.sin(ang)*rOff;
      const vy = 2.58 + Math.cos(ang)*rOff*0.88;
      dummy.position.set(vx, Math.max(1.0, vy), bandZ);
      dummy.lookAt(vx*1.6, vy+0.6, bandZ + 2);
      dummy.rotateZ(rand()*Math.PI*2);
      const sc = 0.38 + rand()*0.45;
      dummy.scale.set(sc, sc, 1);
      dummy.updateMatrix();
      vFlowers.setMatrixAt(i, dummy.matrix);
      const isWhite = (i%3===0);
      col.setRGB(1.0, isWhite?0.98:0.82, isWhite?0.92:0.88);
      vFlowers.setColorAt(i, col);
    }
    vLeaves.instanceMatrix.needsUpdate = true;
    vFlowers.instanceMatrix.needsUpdate = true;
    if(vLeaves.instanceColor) vLeaves.instanceColor.needsUpdate = true;
    if(vFlowers.instanceColor) vFlowers.instanceColor.needsUpdate = true;
    vLeaves.userData.fullCount = vineLeafCount;
    vFlowers.userData.fullCount = vineFlowerCount;
    allCanopyMeshes.push(vLeaves, vFlowers);
    g.add(vLeaves, vFlowers);
  }

  // 右側外牆：圖三標誌性的「石砌水道基座＋高架木引水槽＋12 葉淺橡木大水車＋藍白溪流瀑布」
  mk(new THREE.BoxGeometry(1.1, 1.35, 3.2), stoneMat, 4.35, 0.68, -0.2, g);
  // 高架引水木槽與支撐木門架
  mk(new THREE.BoxGeometry(0.68, 0.28, 3.2), warmTrim, 4.38, 3.38, -1.1, g).rotation.x = 0.10;
  mk(new THREE.BoxGeometry(0.22, 3.4, 0.22), honeyWood, 4.1, 1.7, -2.4, g);
  mk(new THREE.BoxGeometry(0.22, 3.4, 0.22), honeyWood, 4.65, 1.7, -2.4, g);
  mk(new THREE.BoxGeometry(0.85, 0.22, 0.26), honeyWood, 4.38, 3.35, -2.4, g);
  // 傾瀉而下的水瀑與底部藍白小溪流
  const streamMat = new THREE.MeshBasicMaterial({color:0x96e2ff, transparent:true, opacity:0.78});
  mk(new THREE.CylinderGeometry(0.16, 0.24, 2.5, 8), streamMat, 4.38, 2.0, 0.38, g, false);
  mk(new THREE.BoxGeometry(0.95, 0.12, 3.8), streamMat, 4.38, 0.18, 2.1, g, false);

  const wheelGroup = new THREE.Group();
  wheelGroup.position.set(4.38, 1.85, -0.25);
  g.add(wheelGroup);
  [-0.26, 0.26].forEach(wxOff=>{
    const rim = mk(new THREE.TorusGeometry(1.38, 0.10, 8, 24), honeyWood, wxOff, 0, 0, wheelGroup);
    rim.rotation.y = Math.PI/2;
  });
  mk(new THREE.CylinderGeometry(0.22, 0.22, 0.78, 10), darkOak, 0, 0, 0, wheelGroup).rotation.z = Math.PI/2;
  for(let k=0;k<12;k++){
    const ka = (k/12)*Math.PI*2;
    const spoke = mk(new THREE.BoxGeometry(0.48, 2.72, 0.08), warmTrim, 0, 0, 0, wheelGroup);
    spoke.rotation.x = ka;
    const paddle = mk(new THREE.BoxGeometry(0.52, 0.32, 0.09), honeyWood, 0, Math.sin(ka)*1.34, Math.cos(ka)*1.34, wheelGroup);
    paddle.rotation.x = ka;
  }
  animatedProps.waterwheel = wheelGroup;

  // 正門左右兩側：圖三的箍鐵橡木花桶群與原木矮長凳
  [
    [-2.35, 4.2, 0.46, 0.75], [-3.05, 4.0, 0.38, 0.58], [-2.65, 4.75, 0.34, 0.48],
    [ 2.15, 4.2, 0.42, 0.65], [ 3.25, 4.0, 0.36, 0.52]
  ].forEach(([bx,bz,br,bh])=>{
    mk(new THREE.CylinderGeometry(br, br*0.86, bh, 12), honeyWood, bx, bh/2, bz, g);
    mk(new THREE.TorusGeometry(br*0.96, 0.025, 6, 12), darkOak, bx, bh*0.7, bz, g).rotation.x = Math.PI/2;
    const bushLeaves = fillCanopy(treeLeafGeo, treeLeafMat, 28, rand, br*1.2, 0.4, 0);
    bushLeaves.position.set(bx, bh+0.15, bz);
    const bushFl = fillCanopy(treeBlossomGeo, vineBlossomMat, 18, rand, br*1.15, 0.3, 1);
    bushFl.position.set(bx, bh+0.2, bz);
    g.add(bushLeaves, bushFl);
  });
  // 左右兩張戶外原木長凳
  [[-2.7, 5.4, 0.15], [2.7, 5.1, -0.2]].forEach(([lx,lz,rotY])=>{
    const bench = new THREE.Group(); bench.position.set(lx, 0, lz); bench.rotation.y = rotY; g.add(bench);
    mk(new THREE.BoxGeometry(1.45, 0.09, 0.46), warmTrim, 0, 0.48, 0, bench);
    mk(new THREE.BoxGeometry(0.12, 0.45, 0.42), darkOak, -0.55, 0.24, 0, bench);
    mk(new THREE.BoxGeometry(0.12, 0.45, 0.42), darkOak,  0.55, 0.24, 0, bench);
  });

  // 挑高室內陳設：垂吊藤籃、暖光吊燈、甜點吧台與下午茶圓桌
  [-1.25, 1.25].forEach(hx=>{
    mk(new THREE.CylinderGeometry(0.02, 0.02, 1.4, 4), darkOak, hx, 4.5, -0.3, g, false);
    mk(new THREE.CylinderGeometry(0.32, 0.18, 0.32, 10), warmTrim, hx, 3.8, -0.3, g);
    const hFoliage = fillCanopy(treeLeafGeo, treeLeafMat, 32, rand, 0.55, 0.4, 0);
    hFoliage.position.set(hx, 3.7, -0.3);
    g.add(hFoliage);
  });
  mk(new THREE.CylinderGeometry(0.025, 0.025, 1.3, 4), darkOak, 0, 4.7, 0.2, g, false);
  mk(new THREE.SphereGeometry(0.34, 12, 10), new THREE.MeshBasicMaterial({color:0xffe49e}), 0, 4.0, 0.2, g, false);

  // 將吧台靠後 (-2.45)、下午茶圓桌移至右側 (1.65, 0.1)，留出中央與左側寬敞走道，並為所有室內家具註冊精準碰撞體！
  mk(new THREE.BoxGeometry(3.2, 1.15, 0.88), warmTrim, 0, 0.9, -2.45, g);
  mk(new THREE.BoxGeometry(3.4, 0.12, 1.02), toon(0xfff5e4), 0, 1.5, -2.45, g);
  mk(new THREE.SphereGeometry(0.24, 10, 8), toon(0xff9ebb), -0.7, 1.72, -2.45, g);
  mk(new THREE.CylinderGeometry(0.28, 0.28, 0.24, 12), toon(0xfff0c8), 0.6, 1.68, -2.45, g);
  mk(new THREE.CylinderGeometry(0.95, 0.95, 0.09, 18), toon(0xfff5e4), 1.65, 1.0, 0.1, g);
  mk(new THREE.CylinderGeometry(0.15, 0.19, 0.72, 8), darkOak, 1.65, 0.62, 0.1, g);
  [[0.55,0.1],[2.75,0.1],[1.65,-0.95],[1.65,1.15]].forEach(([cx,cz], idx)=>{
    mk(new THREE.CylinderGeometry(0.36, 0.38, 0.26, 12), toon(idx%2===0?0xff9eb8:0x98dba8), cx, 0.48, cz, g);
  });

  // 溫室外牆碰撞體 + 室內吧台與圓桌碰撞體（徹底杜絕主角或 NPC 穿過桌子與吧台！）
  [
    [-2.6,-3.6,0.92],[0,-3.6,0.92],[2.6,-3.6,0.92],
    [-3.85,-2.2,0.92],[-3.85,0,0.92],[-3.85,2.2,0.92],
    [3.85,-2.2,0.92],[3.85,0,0.92],[3.85,2.2,0.92],
    [-2.7,3.6,0.92],[2.7,3.6,0.92],
    [-1.1,-2.45,0.62],[0,-2.45,0.62],[1.1,-2.45,0.62],
    [1.65,0.1,1.02]
  ].forEach(([lx,lz,rad])=>{
    const wp = new THREE.Vector3(lx, 0, lz);
    wp.applyAxisAngle(new THREE.Vector3(0,1,0), yaw).add(new THREE.Vector3(wx,0,wz));
    addCol(wp.x, wp.z, rad, 4.5);
  });

  addContactShadow(g, 5.5, 0.03);
  scene.add(g);
  indoorZones.push({x:wx, z:wz, r:4.1, floorY: gy + 0.43, ceilingY:5.2});

  const insideActPos = new THREE.Vector3(wx, gy, wz);
  interactables.push({
    pos: insideActPos,
    radius: 3.5,
    getText: ()=>tStr('teaHouseText'),
    act: ()=>{
      happyFaceTimer = 3.0;
      sfx.ding();
      toast(tStr('teaHouseToast'));
    }
  });
  registerPOI(new THREE.Vector3(wx, gy + 6.3, wz), 'poiTeaHouse', ()=>{
    toast(tStr('teaHouseToast'));
  });
}

// 5. 高精度複刻圖三左棟：「📚 星光圖書交誼廳 (Three-Volume Ghibli Tree-Root Library with Staggered Shingles & Curved Stairway)」
function buildStarlightLibrary(wx, wz){
  const g = new THREE.Group();
  const gy = groundH(wx, wz);
  g.position.set(wx, gy, wz);
  const yaw = Math.atan2(-1 - wx, 4 - wz);
  g.rotation.y = yaw;

  const creamWall = new THREE.MeshToonMaterial({color:0xf6ecd8, map:creamStuccoTex, gradientMap:grad});
  const sageTrim  = toon(0x88ab75); // 圖三標誌性的鼠尾草綠木柱與橫樑
  const honeyTrim = new THREE.MeshToonMaterial({color:0xe2b680, map:honeyWoodTex, gradientMap:grad});
  const darkWood  = toon(0x6e472b);
  const ironMat   = toon(0x5a6270);
  const starMat   = new THREE.MeshBasicMaterial({color:0xfff29e});

  // 寬敞複合地基与室內木地板
  mk(new THREE.BoxGeometry(8.8, 0.34, 7.6), toon(0x988e84), 0, 0.17, 0, g);
  mk(new THREE.BoxGeometry(8.0, 0.09, 6.8), honeyTrim, 0, 0.36, 0, g);
  mk(new THREE.CylinderGeometry(2.5, 2.5, 0.03, 20), toon(0x7c8cc9), 0.3, 0.41, 0.1, g, false);

  // ========= 體塊 (1)：後方挑高主堂 (Main Upper Gable Hall) =========
  mk(new THREE.BoxGeometry(7.6, 4.6, 0.34), creamWall, 0, 2.6, -3.2, g); // 後牆
  mk(new THREE.BoxGeometry(0.34, 4.6, 6.4), creamWall, -3.7, 2.6, 0, g);  // 左牆
  mk(new THREE.BoxGeometry(0.34, 4.6, 6.4), creamWall,  3.7, 2.6, 0, g);  // 右牆
  mk(new THREE.BoxGeometry(2.3, 4.6, 0.34), creamWall, -2.65, 2.6, 3.2, g); // 前左牆
  mk(new THREE.BoxGeometry(2.3, 4.6, 0.34), creamWall,  2.65, 2.6, 3.2, g); // 前右牆

  // 鼠尾草綠立柱與橫向木樑裝飾 (對應圖三左棟的淡綠木構架！)
  [[-3.7,3.2],[3.7,3.2],[-1.55,3.2],[1.55,3.2],[-3.7,-3.2],[3.7,-3.2]].forEach(([px,pz])=>{
    mk(new THREE.BoxGeometry(0.38, 4.7, 0.38), sageTrim, px, 2.6, pz, g);
  });
  mk(new THREE.BoxGeometry(7.9, 0.38, 0.42), sageTrim, 0, 4.75, 3.22, g);
  mk(new THREE.BoxGeometry(7.9, 0.24, 0.44), honeyTrim, 0, 5.02, 3.24, g);

  // 二樓正面高聳山牆與手繪紋理「圓形彩繪玻璃花窗 (Stained-Glass Rose Window)」
  const gableGeo = new THREE.ConeGeometry(4.3, 3.1, 4); gableGeo.rotateY(Math.PI/4);
  const frontGable = mk(flat(gableGeo), creamWall, 0, 6.35, 0, g);
  frontGable.scale.set(1.26, 1.0, 1.04);
  // 圓形彩繪玻璃花窗 + 厚木圓框
  const roseGroup = new THREE.Group(); roseGroup.position.set(0, 5.95, 3.26); g.add(roseGroup);
  mk(new THREE.TorusGeometry(0.84, 0.11, 10, 24), honeyTrim, 0, 0, 0, roseGroup);
  mk(new THREE.CircleGeometry(0.82, 24), new THREE.MeshBasicMaterial({map:stainedRoseTex}), 0, 0, 0.02, roseGroup, false);

  // 主屋頂：雙側斜坡 + 280 片錯落獨立木瓦 + 厚實淺木色山牆封簷板 (Bargeboards) + 微凹翹角鞍形屋脊！
  const mainRoofG = new THREE.Group(); mainRoofG.position.set(0, 6.05, 0); g.add(mainRoofG);
  [-1, 1].forEach(side=>{
    const slope = new THREE.Group();
    slope.position.set(side*2.18, 0.35, 0);
    slope.rotation.z = -side*0.62;
    mainRoofG.add(slope);
    mk(new THREE.BoxGeometry(5.1, 0.16, 7.6), darkWood, 0, 0, 0, slope);
    populateRoofShingles(slope, 4.9, 7.4, 11, 12);
    // 前後兩端厚實的淺木色山牆封簷板 (對應圖三醒目的寬邊淺木封簷條！)
    [-3.78, 3.78].forEach(bz=>{
      mk(new THREE.BoxGeometry(5.25, 0.28, 0.22), honeyTrim, 0, 0.12, bz, slope);
    });
  });
  // 微凹弧形木屋脊與前後翹起的吉卜力屋脊角 (Saddle Ridge & Upturned Horns)
  const ridgeCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 2.38, -4.05),
    new THREE.Vector3(0, 1.98, -1.5),
    new THREE.Vector3(0, 1.98,  1.5),
    new THREE.Vector3(0, 2.38,  4.05)
  ]);
  mk(new THREE.TubeGeometry(ridgeCurve, 16, 0.22, 8, false), honeyTrim, 0, 0, 0, mainRoofG);
  [-4.05, 4.05].forEach(rz=>{
    const horn = mk(new THREE.BoxGeometry(0.38, 0.62, 0.42), honeyTrim, 0, 2.48, rz, mainRoofG);
    horn.rotation.x = rz > 0 ? -0.32 : 0.32;
  });

  // ========= 體塊 (2)：右前方凸出的山牆門廊小屋 (Front-Right Protruding Entrance Gable Porch) =========
  const porchG = new THREE.Group(); porchG.position.set(0.55, 0, 3.95); g.add(porchG);
  // 門廊立柱、木欄杆與右側拱窗小牆
  [-1.85, 1.85].forEach(px=>{
    mk(new THREE.BoxGeometry(0.32, 3.2, 0.32), sageTrim, px, 1.8, 0.85, porchG);
  });
  // 門廊左右兩扇發光圓拱小格子窗 + 前側木欄杆
  [-1.35, 1.35].forEach(wxOff=>{
    mk(new THREE.BoxGeometry(0.75, 1.0, 0.14), honeyTrim, wxOff, 1.85, 0.1, porchG);
    mk(new THREE.PlaneGeometry(0.56, 0.82), new THREE.MeshBasicMaterial({color:0xffe8a0}), wxOff, 1.85, 0.18, porchG, false);
    mk(new THREE.BoxGeometry(0.85, 0.85, 0.18), honeyTrim, wxOff, 0.75, 0.85, porchG);
  });
  // 門廊獨立雙坡木瓦小山牆屋頂 + 小圓十字窗 (⊕) + 翹脊角
  const pRoof = new THREE.Group(); pRoof.position.set(0, 3.45, 0.15); porchG.add(pRoof);
  const pGable = mk(flat(new THREE.ConeGeometry(2.1, 1.5, 4).rotateY(Math.PI/4)), creamWall, 0, 0.45, 0.25, pRoof);
  pGable.scale.set(1.15, 1.0, 0.8);
  // 小山牆上的圓形十字窗 (⊕)
  mk(new THREE.TorusGeometry(0.32, 0.06, 8, 16), honeyTrim, 0, 0.48, 0.92, pRoof);
  mk(new THREE.CircleGeometry(0.30, 16), new THREE.MeshBasicMaterial({color:0xffeaa8}), 0, 0.48, 0.90, pRoof, false);
  mk(new THREE.BoxGeometry(0.58, 0.06, 0.06), honeyTrim, 0, 0.48, 0.93, pRoof);
  mk(new THREE.BoxGeometry(0.06, 0.58, 0.06), honeyTrim, 0, 0.48, 0.93, pRoof);
  [-1, 1].forEach(side=>{
    const sl = new THREE.Group(); sl.position.set(side*1.12, 0.35, 0); sl.rotation.z = -side*0.58; pRoof.add(sl);
    mk(new THREE.BoxGeometry(2.6, 0.14, 2.2), darkWood, 0, 0, 0, sl);
    populateRoofShingles(sl, 2.45, 2.1, 5, 6);
    mk(new THREE.BoxGeometry(2.7, 0.22, 0.18), honeyTrim, 0, 0.1, 1.08, sl);
  });
  mk(new THREE.BoxGeometry(0.32, 0.45, 0.36), honeyTrim, 0, 1.28, 1.12, pRoof).rotation.x = -0.3;
  // 門前 3 級圓弧形石階與右側木酒桶
  for(let st=0; st<3; st++){
    mk(new THREE.CylinderGeometry(1.1 + st*0.25, 1.2 + st*0.25, 0.16, 14), toon(0xc8bfb2), 0, 0.36 - st*0.12, 1.05 + st*0.32, porchG);
  }
  mk(new THREE.CylinderGeometry(0.42, 0.38, 0.72, 10), honeyTrim, 2.35, 0.55, 0.45, porchG);

  // ========= 體塊 (3)：左前方半開放式書廊與弧形木階梯露台 (Front-Left Open Reading Wing & Curved Staircase) =========
  const leftWing = new THREE.Group(); leftWing.position.set(-2.95, 0, 2.85); g.add(leftWing);
  // 左翼單坡木瓦屋頂
  const lwRoof = new THREE.Group(); lwRoof.position.set(0, 3.65, 0); lwRoof.rotation.z = 0.42; lwRoof.rotation.x = 0.18; leftWing.add(lwRoof);
  mk(new THREE.BoxGeometry(2.8, 0.14, 2.8), darkWood, 0, 0, 0, lwRoof);
  populateRoofShingles(lwRoof, 2.65, 2.65, 6, 6);
  mk(new THREE.BoxGeometry(2.9, 0.22, 0.18), honeyTrim, 0, 0.1, 1.38, lwRoof);
  // 左翼半開放式書櫃與小圓木凳
  mk(new THREE.BoxGeometry(1.6, 2.1, 0.45), darkWood, 0.2, 1.4, -0.4, leftWing);
  mk(new THREE.CylinderGeometry(0.28, 0.24, 0.42, 10), honeyTrim, 0.1, 0.55, 0.35, leftWing);
  // 圖三左下角標誌性的「弧形木造露台＋弧形階梯與彎曲木扶手欄杆」！
  for(let st=0; st<6; st++){
    const a = 0.2 + st*0.22;
    const sx = -0.3 - Math.cos(a)*1.35, sz = 0.5 + Math.sin(a)*1.45;
    const step = mk(new THREE.BoxGeometry(0.85, 0.12, 0.38), honeyTrim, sx, 0.65 - st*0.10, sz, leftWing);
    step.rotation.y = -a;
    // 欄杆立柱
    mk(new THREE.CylinderGeometry(0.05, 0.05, 0.75, 6), honeyTrim, sx - Math.cos(a)*0.35, 0.98 - st*0.10, sz + Math.sin(a)*0.35, leftWing);
  }
  const railCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-1.85, 1.42, 0.6),
    new THREE.Vector3(-1.75, 1.18, 1.45),
    new THREE.Vector3(-1.15, 0.92, 2.15),
    new THREE.Vector3(-0.35, 0.72, 2.35)
  ]);
  mk(new THREE.TubeGeometry(railCurve, 12, 0.06, 6, false), honeyTrim, 0, 0, 0, leftWing);

  // ========= 盤根錯節的古樹根（套用 barkMap 真實樹皮紋理）與繁茂青苔葉叢 =========
  const rootCurves = [
    [[-3.5, 3.4, -1.2], [-4.6, 2.2, -0.2], [-5.4, 1.1, 1.5], [-4.8, 0.2, 3.8], [-3.5, -0.2, 5.2]],
    [[-3.2, 3.9, -2.8], [-4.6, 2.5, -3.1], [-5.7, 0.9, -1.8], [-6.2, -0.1, 0.2]],
    [[ 3.5, 3.0, -0.8], [ 4.7, 1.9,  0.5], [ 5.5, 0.7,  1.9], [ 6.1, -0.1,  3.2]],
    [[ 2.9, 3.6, -3.0], [ 4.3, 2.2, -3.5], [ 5.3, 0.8, -2.5], [ 5.9, -0.1, -1.2]]
  ];
  rootCurves.forEach((pts, ri)=>{
    const curve = new THREE.CatmullRomCurve3(pts.map(p=>new THREE.Vector3(p[0],p[1],p[2])));
    const tube = new THREE.TubeGeometry(curve, 16, 0.56 - ri*0.04, 10, false);
    mk(tube, treeBarkMat, 0, 0, 0, g);
    // 在樹根與左翼屋頂交界處鋪設動態 `treeLeafMat` 青苔葉簇
    const mossCluster = fillCanopy(treeLeafGeo, treeLeafMat, 65, rand, 1.15, 0.45, 0);
    mossCluster.position.set(pts[1][0], pts[1][1]+0.35, pts[1][2]);
    g.add(mossCluster);
  });
  // 右側樹根旁的大灰石塊（對應圖三左棟右側的灰白岩石）
  mk(G.rock, toon(0xc2bdb6), 4.1, 0.85, 2.6, g).scale.set(1.1, 0.95, 0.95);

  // ========= 屋頂雙側彎曲鐵管煙囪（附金屬底座法蘭＋防雨錐帽＋動態飄升白煙雲團！） =========
  const smokeMat = new THREE.MeshBasicMaterial({color:0xf4f6f8, transparent:true, opacity:0.65, depthWrite:false});
  [[-2.35, 7.1, -0.6, 1], [2.45, 6.6, 0.4, -1]].forEach(([cx,cy,cz,dir], ci)=>{
    const pipeG = new THREE.Group(); pipeG.position.set(cx, cy, cz); g.add(pipeG);
    // 屋頂方形鐵皮底座法蘭
    const plate = mk(new THREE.BoxGeometry(0.85, 0.08, 0.85), ironMat, 0, -0.1, 0, pipeG);
    plate.rotation.z = dir * 0.55;
    // 彎折鐵管
    const pCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, -0.1, 0),
      new THREE.Vector3(dir*0.35, 0.45, 0),
      new THREE.Vector3(dir*0.42, 1.45, 0)
    ]);
    mk(new THREE.TubeGeometry(pCurve, 10, 0.22, 10, false), ironMat, 0, 0, 0, pipeG);
    mk(new THREE.ConeGeometry(0.42, 0.32, 10), ironMat, dir*0.42, 1.68, 0, pipeG);
    // 3 團動態飄升白煙
    for(let sp=0; sp<3; sp++){
      const puff = new THREE.Mesh(G.ball, smokeMat.clone());
      puff.position.set(dir*0.42, 1.9, 0);
      pipeG.add(puff);
      animatedProps.smokePuffs.push({m:puff, baseX:dir*0.42, t:(sp/3 + ci*0.5)%1});
    }
  });

  // ========= 4 顆真正的「立體五角星 (5-Pointed Star)」發光吊燈 =========
  [
    [0, 7.15, 3.55],     // 主山牆圓窗正上方
    [2.35, 5.15, 3.55],  // 右側屋簷下
    [-4.15, 3.25, 3.45], // 左翼書廊屋簷下
    [2.55, 3.25, 4.45]   // 右門廊屋簷下
  ].forEach(([sx,sy,sz], si)=>{
    const sg = new THREE.Group(); sg.position.set(sx, sy, sz); g.add(sg);
    mk(new THREE.CylinderGeometry(0.015, 0.015, 0.55, 4), darkWood, 0, 0.28, 0, sg, false);
    const star = mk(fiveStarGeo, starMat, 0, -0.05, 0, sg, false);
    animatedProps.starLanterns.push({m:star, ph:si*1.7});
  });

  // ========= 挑高室內陳設（模式 3 鑽入室內時抬頭可見原木橫樑與和紙圓燈籠） =========
  [-1.6, 0.8].forEach(bz=>{
    mk(new THREE.BoxGeometry(7.2, 0.24, 0.26), darkWood, 0, 4.55, bz, g);
    [-1, 1].forEach(s=>{
      const strut = mk(new THREE.BoxGeometry(2.2, 0.18, 0.22), darkWood, s*1.8, 5.25, bz, g);
      strut.rotation.z = -s*0.55;
    });
  });
  [[1.4, 4.1, 0.6], [1.9, 3.7, -0.5]].forEach(([lx,ly,lz])=>{
    mk(new THREE.CylinderGeometry(0.018, 0.018, 1.2, 4), darkWood, lx, ly+0.7, lz, g, false);
    const lantern = mk(new THREE.SphereGeometry(0.34, 14, 10), new THREE.MeshBasicMaterial({color:0xffe8a8}), lx, ly, lz, g, false);
    lantern.scale.y = 1.28;
  });

  mk(new THREE.BoxGeometry(1.9, 3.8, 0.85), toon(0xb56b52), 0, 2.2, -2.6, g);
  mk(new THREE.BoxGeometry(1.05, 0.95, 0.32), toon(0x282430), 0, 0.85, -2.2, g);
  mk(new THREE.ConeGeometry(0.30, 0.60, 6), new THREE.MeshBasicMaterial({color:new THREE.Color(2.6,1.2,0.3)}), 0, 0.70, -2.15, g, false);

  [-2.25, 2.25].forEach(bx=>{
    mk(new THREE.BoxGeometry(1.9, 3.2, 0.58), darkWood, bx, 1.9, -2.7, g);
    const bookCols = [0xe86868, 0x68b0e8, 0x78c868, 0xf2c85b, 0xc488e8];
    for(let row=0; row<4; row++){
      for(let k=0; k<5; k++){
        mk(new THREE.BoxGeometry(0.24, 0.48, 0.40), toon(bookCols[(row+k)%5]), bx - 0.62 + k*0.31, 0.75 + row*0.72, -2.65, g);
      }
    }
  });
  // 將閱讀書桌與沙發分別靠左右牆擺放 (-2.15 與 +2.15)，中央留出寬敞閱讀地毯區，並加上家具碰撞體！
  mk(new THREE.BoxGeometry(1.75, 0.84, 1.05), darkWood, -2.15, 0.82, 0.2, g);
  mk(new THREE.BoxGeometry(0.58, 0.09, 0.44), toon(0xfff8e8), -2.15, 1.28, 0.2, g);
  mk(new THREE.BoxGeometry(1.75, 0.58, 1.05), toon(0xe88a78), 2.15, 0.68, 0.2, g);
  mk(new THREE.BoxGeometry(1.75, 1.1, 0.34), toon(0xd97462), 2.15, 0.96, -0.22, g);

  // 圖書館外牆碰撞體 + 室內書桌、沙發、壁爐與書架碰撞體（徹底防止穿模！）
  [
    [-2.5,-3.2,0.95],[0,-3.2,0.95],[2.5,-3.2,0.95],
    [-3.7,-1.8,0.95],[-3.7,0,0.95],[-3.7,1.8,0.95],
    [3.7,-1.8,0.95],[3.7,0,0.95],[3.7,1.8,0.95],
    [-2.65,3.2,0.95],[2.65,3.2,0.95],
    [-2.15,0.2,0.88],[2.15,0.2,0.88],
    [0,-2.45,0.82],[-2.2,-2.55,0.78],[2.2,-2.55,0.78]
  ].forEach(([lx,lz,rad])=>{
    const wp = new THREE.Vector3(lx, 0, lz);
    wp.applyAxisAngle(new THREE.Vector3(0,1,0), yaw).add(new THREE.Vector3(wx,0,wz));
    addCol(wp.x, wp.z, rad, 4.8);
  });

  addContactShadow(g, 6.2, 0.03);
  scene.add(g);
  indoorZones.push({x:wx, z:wz, r:4.2, floorY: gy + 0.43, ceilingY:5.0});

  const libActPos = new THREE.Vector3(wx, gy, wz);
  interactables.push({
    pos: libActPos,
    radius: 3.6,
    getText: ()=>tStr('libraryText'),
    act: ()=>{
      happyFaceTimer = 2.8;
      sfx.ding();
      toast(tStr('libraryToast'));
    }
  });
  registerPOI(new THREE.Vector3(wx, gy + 7.4, wz), 'poiLibrary', ()=>{
    toast(tStr('libraryToast'));
  });
}

// 高精細 3D 料理菜品模型產生器 (makeDishModel)：每道食譜煮出後都有專屬的立體擺盤模型！
const dishShowcases = [];
let activeCookedDishGroup = null;

function makeDishModel(dishId){
  const g = new THREE.Group();
  // 精緻白瓷木托底盤
  mk(new THREE.CylinderGeometry(0.38, 0.34, 0.04, 18), toon(0xc9935b), 0, 0.02, 0, g, false);
  mk(new THREE.CylinderGeometry(0.35, 0.30, 0.05, 20), toon(0xfffaf0), 0, 0.05, 0, g, false);

  if(dishId === 'dish_mush_fish'){
    // 🍲 鮮菇燉魚湯：雙耳陶鍋 + 濃白魚湯 + 整尾鮮魚 + 紅傘菇片 + 香草葉
    mk(new THREE.CylinderGeometry(0.28, 0.24, 0.16, 18), toon(0xd96b43), 0, 0.13, 0, g, false);
    mk(new THREE.TorusGeometry(0.28, 0.025, 6, 18), toon(0x8c3b20), 0, 0.20, 0, g, false).rotation.x = Math.PI/2;
    [-0.31, 0.31].forEach(hx => mk(new THREE.TorusGeometry(0.05, 0.016, 6, 10), toon(0x8c3b20), hx, 0.16, 0, g, false));
    mk(new THREE.CylinderGeometry(0.26, 0.26, 0.02, 18), toon(0xffeab3), 0, 0.19, 0, g, false);
    // 燉魚身與魚尾
    const fBody = mk(new THREE.SphereGeometry(0.11, 10, 8), toon(0x9bc0de), -0.03, 0.21, 0.02, g, false);
    fBody.scale.set(1.5, 0.55, 0.85);
    const fTail = mk(new THREE.ConeGeometry(0.08, 0.12, 4), toon(0x7aa2c4), 0.14, 0.24, 0.02, g, false);
    fTail.rotation.z = -1.1;
    // 紅傘菇與褐菇配料
    const m1 = mk(G.cap, toon(0xe0575b), -0.10, 0.22, -0.08, g, false); m1.scale.setScalar(0.09);
    const m2 = mk(G.cap, toon(0xb87e4c), 0.06, 0.22, -0.09, g, false); m2.scale.setScalar(0.08);
    mk(G.ball, toon(0x68c954), 0.0, 0.23, 0.10, g, false).scale.set(0.08, 0.03, 0.05);
  } else if(dishId === 'dish_mush_veg'){
    // 🥗 野菇炒時蔬：彩繪橢圓深盤 + 翠綠野菜葉 + 雙色炒蘑菇 + 金黃蒜粒
    const rim = mk(new THREE.TorusGeometry(0.32, 0.025, 6, 20), toon(0xe6a85c), 0, 0.08, 0, g, false);
    rim.rotation.x = Math.PI/2;
    for(let i=0;i<6;i++){
      const a = (i/6)*Math.PI*2;
      const lf = mk(G.ball, toon(i%2===0 ? 0x68c954 : 0x88df68), Math.cos(a)*0.16, 0.09, Math.sin(a)*0.16, g, false);
      lf.scale.set(0.13, 0.04, 0.09); lf.rotation.y = a;
    }
    [[-0.08, 0.05, 0xe0575b], [0.09, -0.04, 0xb87e4c], [0.0, 0.08, 0xb87e4c], [-0.05, -0.08, 0xe0575b]].forEach(([mx,mz,mc])=>{
      const mcCap = mk(G.cap, toon(mc), mx, 0.12, mz, g, false);
      mcCap.scale.setScalar(0.095);
      mk(new THREE.CylinderGeometry(0.03, 0.03, 0.06, 6), toon(0xf6e7c8), mx, 0.09, mz, g, false);
    });
    mk(G.ball, toon(0xffd84d), 0.02, 0.14, 0.0, g, false).scale.setScalar(0.045);
  } else if(dishId === 'dish_fish_veg'){
    // 🍱 清蒸鮮魚佐野菜：青花瓷長盤 + 翠綠野菜鋪底 + 整條清蒸鮮魚 + 蔥絲紅椒絲
    for(let i=0;i<5;i++){
      const lf = mk(G.ball, toon(0x5ec24e), (i-2)*0.09, 0.08, (i%2===0?0.05:-0.05), g, false);
      lf.scale.set(0.12, 0.03, 0.10);
    }
    const fishB = mk(new THREE.SphereGeometry(0.13, 12, 10), toon(0xb8d4ea), -0.02, 0.12, 0, g, false);
    fishB.scale.set(1.85, 0.52, 0.82);
    const tail = mk(new THREE.ConeGeometry(0.09, 0.14, 4), toon(0x8bb2d1), 0.22, 0.13, 0, g, false);
    tail.rotation.z = -Math.PI/2;
    [-0.08, 0.0, 0.08].forEach(gx=>{
      mk(new THREE.BoxGeometry(0.02, 0.015, 0.12), toon(0xf5b041), gx, 0.185, 0, g, false);
      mk(new THREE.BoxGeometry(0.018, 0.015, 0.09), toon(0xe6484d), gx+0.02, 0.19, 0.02, g, false);
    });
  } else if(dishId === 'dish_moon_soup'){
    // 🥣 月光金鯉濃湯（傳說隱藏料理）：星光藍金邊瓷碗 + 發光月光湯底 + 躍動金鯉 + 發光菇 + 五角星浮routons
    mk(new THREE.CylinderGeometry(0.30, 0.22, 0.18, 20), toon(0x3a4e8c), 0, 0.14, 0, g, false);
    mk(new THREE.TorusGeometry(0.30, 0.022, 6, 20), toon(0xf5d061), 0, 0.22, 0, g, false).rotation.x = Math.PI/2;
    const glowSoupMat = new THREE.MeshToonMaterial({color:0x70f5e2, emissive:0x38e8c8, emissiveIntensity:0.55, gradientMap:grad});
    mk(new THREE.CylinderGeometry(0.28, 0.28, 0.02, 18), glowSoupMat, 0, 0.21, 0, g, false);
    const koiB = mk(new THREE.SphereGeometry(0.10, 10, 8), toon(0xff7b3d), 0.02, 0.24, 0, g, false);
    koiB.scale.set(1.5, 0.65, 0.8);
    const glCap = mk(G.cap, glowSoupMat, -0.11, 0.24, 0.06, g, false); glCap.scale.setScalar(0.085);
    const starCrouton = new THREE.Mesh(fiveStarGeo, new THREE.MeshBasicMaterial({color:0xfff08a}));
    starCrouton.scale.setScalar(0.28); starCrouton.rotation.x = Math.PI/2;
    starCrouton.position.set(0.08, 0.24, -0.09); g.add(starCrouton);
  } else if(dishId === 'dish_berry_tart'){
    // 🥧 雲島星果花蜜塔：金黃酥皮派底 + 香草卡士達 + 5 顆紅寶石星果與花蜜金澤
    mk(new THREE.CylinderGeometry(0.30, 0.26, 0.08, 18), toon(0xe6a856), 0, 0.09, 0, g, false);
    mk(new THREE.CylinderGeometry(0.26, 0.26, 0.03, 16), toon(0xfff3c4), 0, 0.13, 0, g, false);
    for(let i=0;i<5;i++){
      const a = (i/5)*Math.PI*2;
      mk(new THREE.OctahedronGeometry(0.065, 0), toon(0xff3b6b), Math.cos(a)*0.12, 0.18, Math.sin(a)*0.12, g, false);
    }
    mk(new THREE.OctahedronGeometry(0.075, 0), toon(0xffd84d), 0, 0.20, 0, g, false);
  } else if(dishId === 'dish_chestnut_stew'){
    // 🥘 栗香松果煨野菇：暖褐砂煲 + 飽滿甜栗 + 金冠菇與松子
    mk(new THREE.CylinderGeometry(0.29, 0.24, 0.15, 18), toon(0x8c4f2b), 0, 0.13, 0, g, false);
    mk(new THREE.CylinderGeometry(0.27, 0.27, 0.02, 16), toon(0xd99152), 0, 0.19, 0, g, false);
    [[-0.09,0.04],[0.09,0.05],[0,-0.09]].forEach(([cx,cz])=>{
      mk(new THREE.SphereGeometry(0.065, 8, 6), toon(0x783f1d), cx, 0.22, cz, g, false);
    });
    mk(G.cap, toon(0xffb72b), -0.02, 0.23, 0.02, g, false).scale.setScalar(0.09);
  } else if(dishId === 'dish_sakura_tea'){
    // 🍵 晨露櫻花鮮魚茶泡飯：日式青瓷碗 + 翡翠綠茶湯 + 炙燒櫻花鮭魚片與珍珠貝
    mk(new THREE.CylinderGeometry(0.28, 0.20, 0.18, 18), toon(0xc8ebd8), 0, 0.14, 0, g, false);
    mk(new THREE.CylinderGeometry(0.26, 0.26, 0.02, 16), toon(0x88db9c), 0, 0.21, 0, g, false);
    mk(new THREE.BoxGeometry(0.18, 0.05, 0.10), toon(0xff94b2), -0.03, 0.23, 0, g, false);
    mk(new THREE.SphereGeometry(0.06, 8, 6), toon(0xfff5fa), 0.10, 0.23, 0.05, g, false).scale.set(1.2,0.5,1.0);
  } else if(dishId === 'dish_rainbow_feast'){
    // 🍛 浮島百味豐收盛典：雙層豪華金邊雕花大圓盤 + 烤魚 + 星果 + 甜栗 + 發光菇
    mk(new THREE.CylinderGeometry(0.34, 0.30, 0.06, 20), toon(0xf5cf5b), 0, 0.09, 0, g, false);
    const f = mk(new THREE.SphereGeometry(0.12, 10, 8), toon(0xff8da8), 0, 0.16, 0, g, false); f.scale.set(1.7,0.55,0.85);
    mk(G.cap, toon(0xe6484d), -0.14, 0.17, 0.10, g, false).scale.setScalar(0.085);
    mk(G.cap, toon(0x64f5dc), 0.14, 0.17, 0.10, g, false).scale.setScalar(0.085);
    mk(new THREE.OctahedronGeometry(0.065, 0), toon(0xff3b6b), 0, 0.19, -0.13, g, false);
  } else {
    // 🍛 浮島田園雜燴鍋：鑄鐵小燉鍋 + 濃郁琥珀咖哩湯 + 滿滿蔬果蘑菇花瓣
    mk(new THREE.CylinderGeometry(0.28, 0.25, 0.16, 16), toon(0x3b4454), 0, 0.13, 0, g, false);
    mk(new THREE.CylinderGeometry(0.26, 0.26, 0.02, 16), toon(0xe8924a), 0, 0.19, 0, g, false);
    mk(G.cap, toon(0xb87e4c), -0.08, 0.22, 0.05, g, false).scale.setScalar(0.09);
    mk(G.ball, toon(0x78c850), 0.08, 0.21, 0.04, g, false).scale.setScalar(0.065);
    mk(G.ball, toon(0xff9ebb), 0.0, 0.22, -0.08, g, false).scale.setScalar(0.06);
    mk(G.ball, toon(0xffd84d), -0.07, 0.22, -0.06, g, false).scale.setScalar(0.055);
  }
  return g;
}

// 在料理廚房亭的備餐檯與野餐圓桌上陳列精緻 3D 料理模型，並支援玩家按 E 品嚐互動！
const kitchenDishSpots = [
  {x: 1.8 + 0.6, z: -4.5 + 1.45, yOff: 1.07, dishId: 'dish_mush_fish'},
  {x: 1.8 + 0.25, z: -4.5 + 1.25, yOff: 1.07, dishId: 'dish_mush_veg'},
  {x: 1.8 + 0.95, z: -4.5 + 1.25, yOff: 1.07, dishId: 'dish_fish_veg'},
  {x: 1.8 + 1.65, z: -4.5 - 0.6,  yOff: 1.38, dishId: 'dish_moon_soup'}
];
const kitchenBaseY = groundH(1.8, -4.5);
kitchenDishSpots.forEach((sp, idx) => {
  const dm = makeDishModel(sp.dishId);
  dm.position.set(sp.x, kitchenBaseY + sp.yOff, sp.z);
  dm.scale.setScalar(0.88);
  scene.add(dm);
  dishShowcases.push({mesh:dm, dishId:sp.dishId, baseY:kitchenBaseY + sp.yOff, ph:idx*1.5});
});
// 剛煮好的主菜展示台（位於料理亭備餐檯正中央，煮完任何菜品都會即時替換為該道 3D 菜品並冒熱氣！）
activeCookedDishGroup = new THREE.Group();
activeCookedDishGroup.position.set(1.8 + 1.05, kitchenBaseY + 1.38, -4.5 - 0.55);
activeCookedDishGroup.add(makeDishModel('dish_stew'));
scene.add(activeCookedDishGroup);
let lastCookedDishId = 'dish_stew';

function spawnCookedDish3D(dishId){
  lastCookedDishId = dishId;
  while(activeCookedDishGroup.children.length > 0){
    activeCookedDishGroup.remove(activeCookedDishGroup.children[0]);
  }
  const freshModel = makeDishModel(dishId);
  freshModel.scale.setScalar(1.12);
  activeCookedDishGroup.add(freshModel);
}

interactables.push({
  pos: new THREE.Vector3(1.8 + 0.6, kitchenBaseY, -4.5 + 1.45),
  radius: 2.3,
  getText: ()=>tStr('dishTableText', itemName(lastCookedDishId)),
  act: ()=>{
    happyFaceTimer = 3.0;
    sfx.ding();
    if(player.grounded){ player.vy = 4.8; player.grounded = false; }
    toast(tStr('dishTableToast', itemName(lastCookedDishId)));
  }
});

// 料理亭野餐桌碰撞體（防止穿過野餐圓桌）
addCol(1.8 + 0.6, -4.5 + 1.45, 0.96, 1.5);

// 平台高度區域清單（許願亭、古樹遺跡、料理亭等戶外抬升底座，主角與 NPC 走上去時自動貼合台面高度！）
const platformZones = [
  {x: 1.8,   z: -4.5, r: 3.6,  floorY: groundH(1.8, -4.5) + 0.28},
  {x: -35.0, z: 26.0, r: 3.7,  floorY: groundH(-35.0, 26.0) + 0.45},
  {x: -34.0, z: -32.0,r: 3.55, floorY: groundH(-34.0, -32.0) + 0.24}
];

// 統一計算主角與 NPC 腳下真實可行走高度（包含室內建築木地板、戶外石造亭台、雙木拱橋與釣魚棧道！）
function getWalkableFloorY(x, z){
  let gy = groundH(x, z);
  for(const iz of indoorZones){
    if(Math.hypot(x - iz.x, z - iz.z) < iz.r){
      gy = Math.max(gy, iz.floorY !== undefined ? iz.floorY : (groundH(iz.x, iz.z) + 0.42));
    }
  }
  for(const pz of platformZones){
    if(Math.hypot(x - pz.x, z - pz.z) < pz.r){
      gy = Math.max(gy, pz.floorY);
    }
  }
  const dBridge = Math.hypot(x - 29, z - 14);
  if(dBridge < 3.5){
    gy = Math.max(gy, WATER_Y + 0.22 + Math.cos((dBridge/3.5)*1.2)*0.48);
  }
  const dNorthBridge = Math.hypot(x - 12.8, z + 8.5);
  if(dNorthBridge < 3.4){
    gy = Math.max(gy, WATER_Y + 0.20 + Math.cos((dNorthBridge/3.4)*1.2)*0.45);
  }
  if(Math.hypot(x - 45, z - 27) < 2.6){
    gy = Math.max(gy, WATER_Y + 0.34);
  }
  return gy;
}

// ============ 建造「🏠 主角貓咪溫馨收納小屋 (Protagonist Cat Storage Cottage - 方案 A 貓耳木瓦繪本小屋 + 1:1 實體分格儲物櫃)」 ============
const storageCubbyGroups = {};

function makeItemMini3D(itemId){
  if(ITEMS[itemId]?.isDish){
    const dm = makeDishModel(itemId);
    dm.scale.setScalar(0.45);
    return dm;
  }
  const g = new THREE.Group();
  if(itemId.startsWith('mush_')){
    const colMap = {mush_red:0xe6484d, mush_brown:0xb87e4c, mush_glow:0x64f5dc, mush_gold:0xffb72b, mush_purple:0x9b66e8};
    mk(new THREE.CylinderGeometry(0.035, 0.045, 0.12, 7), toon(0xf6e7c8), 0, 0.06, 0, g, false);
    const capMat = itemId==='mush_glow'
      ? new THREE.MeshToonMaterial({color:0x64f5dc, emissive:0x2fd8b8, emissiveIntensity:0.5, gradientMap:grad})
      : toon(colMap[itemId]||0xe6484d);
    const cap = mk(G.cap, capMat, 0, 0.12, 0, g, false);
    cap.scale.set(0.095, 0.08, 0.095);
    if(itemId === 'mush_red'){
      mk(G.ball, toon(0xffffff), 0.03, 0.17, 0.03, g, false).scale.setScalar(0.022);
      mk(G.ball, toon(0xffffff), -0.03, 0.16, -0.02, g, false).scale.setScalar(0.02);
    }
  } else if(itemId === 'veg_wild' || itemId === 'veg_fiddle'){
    const col = itemId==='veg_fiddle' ? 0x3ea848 : 0x68c954;
    mk(new THREE.CylinderGeometry(0.03, 0.025, 0.06, 6), toon(0xeaf7d4), 0, 0.03, 0, g, false);
    for(let i=0;i<4;i++){
      const a = (i/4)*Math.PI*2;
      const lf = mk(G.ball, toon(col), Math.cos(a)*0.04, 0.09, Math.sin(a)*0.04, g, false);
      lf.scale.set(0.045, 0.07, 0.03);
    }
  } else if(itemId === 'veg_radish'){
    mk(new THREE.SphereGeometry(0.075, 8, 6), toon(0xff5470), 0, 0.075, 0, g, false);
    mk(new THREE.ConeGeometry(0.04, 0.09, 5), toon(0x58b846), 0, 0.16, 0, g, false);
  } else if(itemId === 'herb' || itemId === 'flower'){
    mk(new THREE.CylinderGeometry(0.015, 0.02, 0.14, 5), toon(0x58a846), 0, 0.07, 0, g, false);
    mk(G.ball, toon(itemId==='herb'?0xb48cf2:0xff9ebb), 0, 0.15, 0, g, false).scale.setScalar(0.065);
  } else if(itemId.startsWith('fish_')){
    const fCols = {fish_crucian:0xa8cbe6, fish_perch:0x7bc96f, fish_koi:0xff7b3d, fish_sakura:0xff94b2, fish_moon:0x78b0ff};
    const fb = mk(new THREE.SphereGeometry(0.065, 8, 6), toon(fCols[itemId]||0xa8cbe6), 0, 0.07, 0, g, false);
    fb.scale.set(1.45, 0.65, 0.55);
  } else {
    // NPC 特產（雲島星果、花蜜罐、甜栗、松果、茶葉罐、珍珠貝）
    const spCols = {sp_skyberry:0xff3b6b, sp_nectar:0xffc83d, sp_chestnut:0x8c4a27, sp_pine:0xc49a52, sp_tealeaf:0x5ec26a, sp_clam:0xd8f0ff};
    mk(new THREE.OctahedronGeometry(0.075, 1), toon(spCols[itemId]||0xffc83d), 0, 0.08, 0, g, false);
  }
  return g;
}

function syncCabinet3DModels(){
  for(const id of ITEM_IDS){
    const slotGrp = storageCubbyGroups[id];
    if(!slotGrp) continue;
    while(slotGrp.children.length > 0){
      slotGrp.remove(slotGrp.children[0]);
    }
    const count = Math.min(12, state.homeStorage[id] || 0);
    if(count <= 0) continue;
    // 在該物品專屬的木櫃格子內，精準擺出 count 個 1:1 對應形狀與數量的 3D 模型！
    // 例如存入 5 個紅傘菇，櫃子裡就會整整齊齊出現 5 朵立體紅傘菇！
    const cols = count <= 3 ? count : (count <= 6 ? 3 : 4);
    const rows = Math.ceil(count / cols);
    for(let i=0; i<count; i++){
      const c = i % cols;
      const r = Math.floor(i / cols);
      const ox = (cols === 1) ? 0 : (c / (cols - 1) - 0.5) * 0.44;
      const oz = (rows === 1) ? 0 : (r / (rows - 1) - 0.5) * 0.24;
      const mini = makeItemMini3D(id);
      mini.position.set(ox, 0, oz);
      const sc = count > 6 ? 0.78 : (count > 3 ? 0.90 : 1.05);
      mini.scale.multiplyScalar(sc);
      slotGrp.add(mini);
    }
  }
}

function buildCatStorageHouse(wx, wz){
  const g = new THREE.Group();
  const gy = groundH(wx, wz);
  g.position.set(wx, gy, wz);
  // 面向中央廣場 (-1, 4)
  const yaw = Math.atan2(-1 - wx, 4 - wz);
  g.rotation.y = yaw;

  const plasterWall = new THREE.MeshToonMaterial({color:0xf6ead4, map:creamStuccoTex, gradientMap:grad});
  const alcoveBack  = toon(0xd9be9c);
  const honeyTrim   = new THREE.MeshToonMaterial({color:0xc98a4e, map:honeyWoodTex, gradientMap:grad});
  const warmOak     = new THREE.MeshToonMaterial({color:0xb07238, map:honeyWoodTex, gradientMap:grad});
  const darkWood    = toon(0x5e3a1e);
  const turfGreen   = toon(0x68b545);
  const turfLight   = toon(0x82c952);
  const stoneMat    = toon(0xa69b8e);
  const rattanMat   = toon(0xc89254);
  const rattanRim   = toon(0x946232);
  const brassMat    = toon(0xf5ca48);

  // ========= 1. 與地面平順銜接的鵝卵石矮基座與溫潤原木地板 (頂面 gy + 0.16，進出絕不卡腳或陷地！) =========
  mk(new THREE.CylinderGeometry(4.35, 4.65, 0.16, 32), stoneMat, 0, 0.08, 0, g);
  mk(new THREE.CylinderGeometry(3.95, 4.05, 0.06, 32), honeyTrim, 0, 0.16, 0, g);
  // 室內中央編織軟地毯
  mk(new THREE.CylinderGeometry(2.25, 2.25, 0.025, 24), toon(0xedd2ac), 0, 0.195, 0.1, g, false);
  mk(new THREE.TorusGeometry(2.15, 0.055, 6, 24), toon(0xc97a63), 0, 0.20, 0.1, g, false).rotation.x = Math.PI/2;

  // ========= 2. 開放式圓弧室內灰泥牆與「不遮擋正面的半圓筒＋後半球覆土草皮屋頂」 =========
  // 室內三面環形暖白灰泥牆（僅包覆左、後、右側，前方 z = +2.85 完全留給霍比特正面木構拱牆！）
  const innerWallGeo = new THREE.CylinderGeometry(3.82, 3.82, 3.35, 28, 1, true, Math.PI*0.22, Math.PI*1.56);
  const innerWall = new THREE.Mesh(innerWallGeo, plasterWall);
  innerWall.position.set(0, 1.82, 0);
  innerWall.material.side = THREE.DoubleSide;
  g.add(innerWall);

  // 關鍵修正：屋頂採用「上半部圓拱草皮拱頂 (Vault) ＋ 後方半圓球山丘 (Rear Mound)」，正面 z > 0 絕不向下封閉！
  // (A) 橫跨屋頂上方的厚草皮圓拱頂（僅在上半部 -PI/2 ~ +PI/2）
  const roofVaultGeo = new THREE.CylinderGeometry(4.15, 4.15, 5.8, 32, 1, false, -Math.PI*0.52, Math.PI*1.04);
  roofVaultGeo.rotateX(Math.PI/2);
  const roofVault = new THREE.Mesh(roofVaultGeo, turfGreen);
  roofVault.position.set(0, 1.72, 0.05);
  roofVault.scale.set(1.04, 0.78, 1.0);
  roofVault.castShadow = true; roofVault.receiveShadow = true;
  g.add(roofVault);

  // (B) 屋後自然隆起的半圓草皮山丘（僅位於 z < 0 後方，絕不延伸到前門！）
  const rearMoundGeo = new THREE.SphereGeometry(4.25, 24, 16, Math.PI, Math.PI, 0, Math.PI*0.55);
  const rearMound = new THREE.Mesh(rearMoundGeo, turfGreen);
  rearMound.position.set(0, 1.65, -1.85);
  rearMound.scale.set(1.02, 0.80, 0.75);
  rearMound.castShadow = true; rearMound.receiveShadow = true;
  g.add(rearMound);

  // (C) 沿著正面曲木拱簷上方的圓潤苔蘚草皮層與屋頂小花簇（消除舊版低多邊形方塊稜角）
  for(let i=-10; i<=10; i++){
    const ang = (i / 10) * (Math.PI * 0.49);
    const tx = Math.sin(ang) * 4.16;
    const ty = 1.72 + Math.cos(ang) * 4.16 * 0.78;
    const clod = mk(G.ball, i%2===0 ? turfLight : turfGreen, tx, ty + 0.11, 2.66 + (rand()-0.5)*0.22, g);
    clod.scale.set(0.76 + rand()*0.28, 0.36 + rand()*0.14, 0.78 + rand()*0.26);
    clod.rotation.z = -ang * 0.74;
    if(Math.abs(i) % 3 === 1){
      const flCol = [0xffe066, 0xffa6c9, 0xffffff][(Math.abs(i)) % 3];
      mk(new THREE.SphereGeometry(0.075, 10, 8), toon(flCol), tx + (rand()-0.5)*0.2, ty + 0.32, 2.74, g, false);
    }
  }

  // (D) 屋頂左右兩側坡腳的鵝卵石矮護牆与側面霍比特圓窗
  [-1, 1].forEach(side=>{
    for(let k=0; k<6; k++){
      mk(G.rock, stoneMat, side*(4.05 + (k%2)*0.15), 0.38 + (k%2)*0.12, -1.8 + k*0.85, g).scale.set(0.55, 0.42, 0.55);
    }
  });
  const sideWin = new THREE.Group();
  sideWin.position.set(3.92, 2.35, 0.65);
  sideWin.rotation.y = Math.PI/2;
  sideWin.rotation.x = -0.22;
  g.add(sideWin);
  mk(new THREE.TorusGeometry(0.42, 0.08, 10, 22), darkWood, 0, 0, 0, sideWin);
  mk(new THREE.CircleGeometry(0.40, 20), windowMat, 0, 0, 0.01, sideWin, false);
  mk(new THREE.BoxGeometry(0.76, 0.05, 0.05), darkWood, 0, 0, 0.03, sideWin);
  mk(new THREE.BoxGeometry(0.05, 0.76, 0.05), darkWood, 0, 0, 0.03, sideWin);

  // ========= 3. 高精細霍比特正面立面：雙層弧形曲木拱樑 ＋ 貼合拱頂的新月灰泥山牆（徹底修正舊版懸浮長方灰板！） =========
  const outerFascia = mk(new THREE.TorusGeometry(4.08, 0.22, 14, 44, Math.PI), darkWood, 0, 1.68, 2.88, g);
  outerFascia.scale.y = 0.78;
  const innerFascia = mk(new THREE.TorusGeometry(3.86, 0.18, 14, 44, Math.PI), honeyTrim, 0, 1.65, 2.94, g);
  innerFascia.scale.y = 0.78;

  [-2.38, 2.38].forEach(wxOff=>{
    mk(new THREE.BoxGeometry(2.05, 2.45, 0.28), plasterWall, wxOff, 1.42, 2.82, g);
    mk(new THREE.BoxGeometry(2.12, 0.45, 0.34), stoneMat, wxOff, 0.28, 2.84, g);
    const winY = 1.78, winZ = 2.98;
    mk(new THREE.TorusGeometry(0.48, 0.09, 12, 24), darkWood, wxOff, winY, winZ, g);
    mk(new THREE.TorusGeometry(0.41, 0.04, 10, 22), honeyTrim, wxOff, winY, winZ+0.02, g);
    mk(new THREE.CircleGeometry(0.42, 22), windowMat, wxOff, winY, winZ-0.01, g, false);
    mk(new THREE.BoxGeometry(0.82, 0.06, 0.06), darkWood, wxOff, winY, winZ+0.03, g);
    mk(new THREE.BoxGeometry(0.06, 0.82, 0.06), darkWood, wxOff, winY, winZ+0.03, g);
  });

  // 精準貼合外拱與內圓門之間的新月形灰泥拱眉山牆（以 ShapeGeometry 曲線嚴密收在木拱簷內側，不突兀外露！）
  {
    const spShape = new THREE.Shape();
    for(let i = 0; i <= 28; i++){
      const a = Math.PI * (0.18 + 0.64 * (i / 28));
      const x = Math.cos(a) * 3.78, y = 1.65 + Math.sin(a) * 3.78 * 0.77;
      if(i === 0) spShape.moveTo(x, y); else spShape.lineTo(x, y);
    }
    for(let i = 20; i >= 0; i--){
      const a = Math.PI * (i / 20);
      const x = Math.cos(a) * 1.44, y = Math.max(2.64, 1.72 + Math.sin(a) * 1.44);
      spShape.lineTo(x, y);
    }
    spShape.closePath();
    const spGeo = new THREE.ExtrudeGeometry(spShape, { depth: 0.24, bevelEnabled: false });
    mk(spGeo, plasterWall, 0, 0, 2.70, g);
  }
  // 門框上方可愛貓爪木雕徽章
  mk(new THREE.CylinderGeometry(0.28, 0.28, 0.06, 18), honeyTrim, 0, 3.68, 2.98, g).rotation.x = Math.PI/2;
  mk(new THREE.SphereGeometry(0.09, 10, 8), darkWood, 0, 3.64, 3.02, g, false).scale.z = 0.4;
  [-0.09, 0, 0.09].forEach((tx, ti) => mk(new THREE.SphereGeometry(0.042, 8, 8), darkWood, tx, 3.75 + (ti===1?0.025:0), 3.02, g, false).scale.z = 0.4);

  [-1.42, 1.42].forEach(px=>{
    mk(new THREE.BoxGeometry(0.26, 2.85, 0.36), warmOak, px, 1.60, 2.92, g);
  });

  // 中央霍比特圓形大門拱框（完全鏤空無遮擋，玩家可直接從圓拱門走進室內！）
  const doorArchOuter = mk(new THREE.TorusGeometry(1.42, 0.16, 10, 28, Math.PI*1.18), darkWood, 0, 1.72, 2.98, g);
  doorArchOuter.rotation.z = -0.09 * Math.PI;
  const doorArchInner = mk(new THREE.TorusGeometry(1.28, 0.10, 8, 26, Math.PI*1.18), honeyTrim, 0, 1.72, 3.02, g);
  doorArchInner.rotation.z = -0.09 * Math.PI;

  // 向左外側敞開 125 度的「霍比特圓形拼木大門（附直向木紋拼縫、鍛鐵門鉸與中央黃銅圓門環）」
  const doorPivot = new THREE.Group();
  doorPivot.position.set(-1.36, 1.62, 3.06);
  doorPivot.rotation.y = -2.05; // 敞開貼近左側外牆，既清楚展示圓門細節，又讓門洞 100% 暢通！
  g.add(doorPivot);
  const doorDisc = mk(new THREE.CylinderGeometry(1.22, 1.22, 0.12, 26), honeyTrim, 1.22, 0, 0, doorPivot);
  doorDisc.rotation.x = Math.PI/2;
  mk(new THREE.TorusGeometry(1.20, 0.075, 8, 26), darkWood, 1.22, 0, 0, doorPivot);
  // 圓門上的 5 道直向木板拼縫條与鍛鐵橫鉸鏈
  [-0.75, -0.38, 0, 0.38, 0.75].forEach(dx=>{
    const hBar = Math.sqrt(Math.max(0.1, 1.15*1.15 - dx*dx))*1.92;
    mk(new THREE.BoxGeometry(0.035, hBar, 0.14), darkWood, 1.22 + dx, 0, 0, doorPivot);
  });
  [-0.42, 0.42].forEach(hy=>{
    mk(new THREE.BoxGeometry(0.95, 0.09, 0.15), toon(0x3d352e), 0.52, hy, 0, doorPivot);
  });
  // 正中央閃亮的霍比特黃銅圓門把與門環
  mk(new THREE.CylinderGeometry(0.15, 0.15, 0.16, 14), brassMat, 1.22, 0, 0.03, doorPivot).rotation.x = Math.PI/2;
  mk(new THREE.TorusGeometry(0.12, 0.032, 6, 14), brassMat, 1.22, -0.06, 0.11, doorPivot);

  // ========= 4. 屋頂繁茂動態植被、花簇與立體紅傘菇群 ＋ 門前矮花叢與鵝卵石踏階 =========
  {
    // 在屋頂圓拱曲面上精準分佈 950 簇動態搖曳綠葉與 380 朵粉紫小花（貼合拱頂弧度，絕不懸空或掉入室內！）
    const roofLeafCount = 950, roofFlowerCount = 380;
    const rLeaves = new THREE.InstancedMesh(treeLeafGeo, treeLeafMat, roofLeafCount);
    const rFlowers = new THREE.InstancedMesh(treeBlossomGeo, vineBlossomMat, roofFlowerCount);
    rLeaves.frustumCulled = false; rFlowers.frustumCulled = false;
    const dummy = new THREE.Object3D();
    const col = new THREE.Color();

    for(let i=0; i<roofLeafCount; i++){
      const ang = (rand() - 0.5) * Math.PI * 0.96;
      const zPos = -2.9 + rand() * 5.6;
      const rSurf = 4.22 + rand()*0.18;
      const vx = Math.sin(ang) * rSurf * 1.04;
      const vy = 1.72 + Math.cos(ang) * rSurf * 0.78;
      dummy.position.set(vx, Math.max(1.2, vy), zPos);
      dummy.lookAt(vx*1.5, vy+1.0, zPos);
      dummy.rotateZ(rand()*6.28);
      const sc = 0.36 + rand()*0.42;
      dummy.scale.set(sc, sc, 1);
      dummy.updateMatrix();
      rLeaves.setMatrixAt(i, dummy.matrix);
      const sh = 0.76 + rand()*0.32;
      col.setRGB(sh*0.72, sh, sh*0.68);
      rLeaves.setColorAt(i, col);
    }
    for(let i=0; i<roofFlowerCount; i++){
      const ang = (rand() - 0.5) * Math.PI * 0.90;
      const zPos = -2.6 + rand() * 5.2;
      const rSurf = 4.30 + rand()*0.16;
      const vx = Math.sin(ang) * rSurf * 1.04;
      const vy = 1.72 + Math.cos(ang) * rSurf * 0.78;
      dummy.position.set(vx, Math.max(1.4, vy), zPos);
      dummy.lookAt(vx*1.5, vy+1.0, zPos);
      dummy.rotateZ(rand()*6.28);
      const sc = 0.38 + rand()*0.44;
      dummy.scale.set(sc, sc, 1);
      dummy.updateMatrix();
      rFlowers.setMatrixAt(i, dummy.matrix);
      const pickC = i%3===0 ? [1.0,0.96,0.75] : (i%3===1 ? [1.0,0.82,0.88] : [0.85,0.76,1.0]);
      col.setRGB(pickC[0], pickC[1], pickC[2]);
      rFlowers.setColorAt(i, col);
    }
    rLeaves.instanceMatrix.needsUpdate = true;
    rFlowers.instanceMatrix.needsUpdate = true;
    if(rLeaves.instanceColor) rLeaves.instanceColor.needsUpdate = true;
    if(rFlowers.instanceColor) rFlowers.instanceColor.needsUpdate = true;
    rLeaves.userData.fullCount = roofLeafCount;
    rFlowers.userData.fullCount = roofFlowerCount;
    allCanopyMeshes.push(rLeaves, rFlowers);
    g.add(rLeaves, rFlowers);
  }

  // 專用高精細屋頂與門邊斑點蘑菇產生器（含菌柄、菌環裙、傘下菌褶與立體圓白斑點，完全復刻方案 B 參考圖！）
  function makeHobbitMushroom3D(mType, sc=1.0){
    const mg = new THREE.Group();
    const isRed = mType === 'mush_red';
    const isGold = mType === 'mush_gold';
    const cHex = isRed ? 0xe34b50 : (isGold ? 0xffb72b : 0xb57b4c);
    mk(new THREE.CylinderGeometry(0.11, 0.15, 0.42, 10), toon(0xf6e7c8), 0, 0.21, 0, mg);
    mk(new THREE.CylinderGeometry(0.28, 0.12, 0.05, 12), toon(0xe6d0a8), 0, 0.40, 0, mg);
    const cp = mk(G.cap, toon(cHex, {side:THREE.DoubleSide}), 0, 0.42, 0, mg);
    cp.scale.set(0.32, 0.27, 0.32);
    if(isRed){
      [[0,0.26,0],[0.16,0.18,0.12],[-0.16,0.19,0.10],[0.12,0.18,-0.16],[-0.14,0.17,-0.14]].forEach(([sx,sy,sz])=>{
        mk(G.ball, toon(0xfffdf6), sx, 0.42+sy, sz, mg, false).scale.set(0.058, 0.032, 0.058);
      });
    }
    mg.scale.setScalar(sc);
    return mg;
  }

  // 屋頂上錯落生長的高精細立體紅傘菇與金冠菇（完美重現方案 B 屋頂上的大朵斑點蘑菇與黃菇！）
  [
    [-0.95, 4.68, 0.85, 1.05,  0.14, 'mush_red'],
    [ 1.05, 4.65, 0.65, 1.25, -0.16, 'mush_red'],
    [ 1.65, 4.42, 1.15, 0.78, -0.28, 'mush_red'],
    [-0.35, 4.78,-0.45, 0.95,  0.06, 'mush_gold'],
    [-2.35, 3.92, 1.45, 0.85,  0.38, 'mush_brown'],
    [ 2.55, 3.82, 1.35, 0.88, -0.35, 'mush_red']
  ].forEach(([mx, my, mz, sc, tilt, mType])=>{
    const mObj = makeHobbitMushroom3D(mType, sc);
    mObj.position.set(mx, my, mz);
    mObj.rotation.z = tilt;
    g.add(mObj);
  });

  // 門前左右兩側豐滿的灌木花叢與門邊伴生小紅傘菇 + 5 塊扁平鵝卵石迎賓踏階
  [[-3.05, 3.35], [3.05, 3.35]].forEach(([bx, bz], bi)=>{
    const bL = fillCanopy(treeLeafGeo, treeLeafMat, 85, rand, 1.15, 0.48, 0);
    bL.position.set(bx, 0.65, bz);
    const bF = fillCanopy(treeBlossomGeo, vineBlossomMat, 36, rand, 1.10, 0.38, 1);
    bF.position.set(bx, 0.72, bz);
    g.add(bL, bF);
    const sideMush = makeHobbitMushroom3D('mush_red', 0.78);
    sideMush.position.set(bx + (bi===0 ? 0.95 : -0.95), 0.12, bz + 0.35);
    g.add(sideMush);
  });
  [[0, 3.55, 0.62], [-0.32, 4.25, 0.48], [0.38, 4.55, 0.42], [-0.12, 5.10, 0.50], [0.22, 5.65, 0.44]].forEach(([sx, sz, sr])=>{
    const st = mk(new THREE.CylinderGeometry(sr, sr*1.08, 0.06, 12), toon(0xc2b6a4), sx, 0.03, sz, g);
    st.scale.z = 0.72;
  });

  // ========= 5. 方案 B 室內陳設：拱形灰泥壁龕 ＋ 雙層弧形原木架 ＋ 24 個 1:1 藤編竹籃 ＋ 晾掛香草繩 =========
  // 頂部鍛鐵玻璃暖光吊燈與橫向香草布巾晾掛繩（對應方案 B 室內剖面圖！）
  mk(new THREE.CylinderGeometry(0.02, 0.02, 0.95, 4), darkWood, 0, 3.65, 0.1, g, false);
  mk(new THREE.CylinderGeometry(0.24, 0.18, 0.42, 8), brassMat, 0, 3.12, 0.1, g, false);
  mk(new THREE.SphereGeometry(0.19, 10, 8), new THREE.MeshBasicMaterial({color:0xffe89e}), 0, 3.12, 0.1, g, false);
  // 室內右上方晾掛香草束與藍色小布巾
  const ropeCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0.4, 2.95, -2.1),
    new THREE.Vector3(1.4, 2.78, -1.6),
    new THREE.Vector3(2.3, 2.92, -0.8)
  ]);
  mk(new THREE.TubeGeometry(ropeCurve, 10, 0.018, 5, false), darkWood, 0, 0, 0, g, false);
  mk(new THREE.BoxGeometry(0.32, 0.38, 0.04), toon(0x7ab8c9), 1.25, 2.62, -1.7, g, false).rotation.y = -0.5;
  mk(new THREE.ConeGeometry(0.12, 0.36, 6), toon(0x5ca84e), 1.75, 2.62, -1.35, g, false);

  // 嵌入牆面的 4 座圓拱形灰泥壁龕 (Arched Plaster Wall Alcoves)
  [[-2.65, 2.05, -1.1, 0.85], [-1.35, 2.05, -2.45, 0.35], [1.35, 2.05, -2.45, -0.35], [2.65, 2.05, -1.1, -0.85]].forEach(([nx, ny, nz, nRot])=>{
    const niche = new THREE.Group();
    niche.position.set(nx, ny, nz);
    niche.rotation.y = nRot;
    g.add(niche);
    mk(new THREE.BoxGeometry(0.96, 0.88, 0.16), alcoveBack, 0, 0, -0.08, niche);
    mk(new THREE.CylinderGeometry(0.48, 0.48, 0.16, 16), alcoveBack, 0, 0.44, -0.08, niche).rotation.x = Math.PI/2;
    mk(new THREE.BoxGeometry(1.06, 0.09, 0.38), honeyTrim, 0, -0.44, 0.04, niche);
    // 壁龕內的小陶罐與果醬瓶
    mk(new THREE.CylinderGeometry(0.11, 0.13, 0.28, 10), toon(0xd98a5f), -0.22, -0.26, 0.04, niche);
    mk(new THREE.CylinderGeometry(0.09, 0.10, 0.22, 10), toon(0xa8d8e6),  0.20, -0.29, 0.04, niche);
  });

  // 三面環繞雙層弧邊原木儲物架與 24 個手工藤編竹籃（1:1 呈現玩家存入的所有蘑菇、野菜、河魚與料理！）
  function createHobbitBasketShelf(cabX, cabZ, rotY, itemKeys){
    const cab = new THREE.Group();
    cab.position.set(cabX, 0.18, cabZ);
    cab.rotation.y = rotY;
    g.add(cab);
    [0.12, 0.96, 1.78].forEach(sy=>{
      mk(new THREE.BoxGeometry(3.28, 0.08, 0.62), honeyTrim, 0, sy, 0, cab);
    });
    [-1.54, -0.52, 0.52, 1.54].forEach(px=>{
      mk(new THREE.CylinderGeometry(0.05, 0.06, 1.72, 8), darkWood, px, 0.94, -0.22, cab);
    });

    itemKeys.forEach((k, idx)=>{
      if(!k) return;
      const col = idx % 4;
      const row = Math.floor(idx / 4);
      const slotX = -1.14 + col * 0.76;
      const slotY = (row === 0 ? 0.16 : 1.00);

      const basket = new THREE.Group();
      basket.position.set(slotX, slotY, 0.04);
      cab.add(basket);
      mk(new THREE.CylinderGeometry(0.28, 0.22, 0.16, 12), rattanMat, 0, 0.08, 0, basket);
      mk(new THREE.TorusGeometry(0.28, 0.026, 6, 14), rattanRim, 0, 0.16, 0, basket).rotation.x = Math.PI/2;
      const linerCol = ITEMS[k]?.bg ? new THREE.Color(ITEMS[k].bg) : new THREE.Color(0xfff0d4);
      mk(new THREE.CylinderGeometry(0.25, 0.20, 0.03, 12), new THREE.MeshBasicMaterial({color:linerCol}), 0, 0.14, 0, basket, false);

      const slotGrp = new THREE.Group();
      slotGrp.position.set(slotX, slotY + 0.14, 0.04);
      cab.add(slotGrp);
      storageCubbyGroups[k] = slotGrp;
    });
  }

  createHobbitBasketShelf(-2.58, -0.05, Math.PI/2, [
    'mush_red', 'mush_brown', 'mush_glow', 'mush_gold',
    'mush_purple', 'veg_wild', 'veg_fiddle', 'veg_radish'
  ]);
  createHobbitBasketShelf(0, -2.52, 0, [
    'herb', 'flower', 'fish_crucian', 'fish_perch',
    'fish_koi', 'fish_sakura', 'fish_moon', 'sp_skyberry'
  ]);
  createHobbitBasketShelf(2.58, -0.05, -Math.PI/2, [
    'sp_nectar', 'sp_chestnut', 'sp_pine', 'sp_tealeaf',
    'sp_clam', 'dish_mush_fish', 'dish_berry_tart', 'dish_moon_soup'
  ]);

  syncCabinet3DModels();

  // 精準防穿模碰撞體：左、後、右三側藤籃木架與前門左右牆板（中央門洞 x = -1.35 ~ +1.35 完全暢通！）
  [
    [-2.1,-2.85,0.78],[0,-2.75,0.78],[2.1,-2.85,0.78],
    [-2.95,-1.4,0.74],[-2.95,0,0.74],[-2.95,1.4,0.74],
    [2.95,-1.4,0.74],[2.95,0,0.74],[2.95,1.4,0.74],
    [-2.45,2.85,0.82],[2.45,2.85,0.82]
  ].forEach(([lx,lz,rad])=>{
    const wp = new THREE.Vector3(lx, 0, lz);
    wp.applyAxisAngle(new THREE.Vector3(0,1,0), yaw).add(new THREE.Vector3(wx,0,wz));
    addCol(wp.x, wp.z, rad, 4.2);
  });

  addContactShadow(g, 5.2, 0.03);
  scene.add(g);
  indoorZones.push({x:wx, z:wz, r:3.75, floorY: gy + 0.19, ceilingY:4.2});

  interactables.push({
    pos: new THREE.Vector3(wx, gy, wz),
    radius: 3.6,
    getText: ()=>tStr('catHouseText'),
    act: ()=>openStoragePanel()
  });
  registerPOI(new THREE.Vector3(wx, gy + 5.3, wz), 'poiCatHouse', ()=>openStoragePanel());
}
buildCatStorageHouse(-27.0, 2.0);

// ============ 建造外環四大全新探索秘境地標（擴大版浮島專屬） ============
let windmillBlades = null;

// 5. 🎡 東北暮色大風車觀景台 (38, -26)
function buildSunsetWindmill(wx, wz){
  const g = new THREE.Group();
  const gy = groundH(wx, wz);
  g.position.set(wx, gy, wz);
  g.rotation.y = Math.atan2(-wx, -wz);

  const stoneBase = toon(0xa89f94);
  const woodWall = new THREE.MeshToonMaterial({color:0xd89e63, map:honeyWoodTex, gradientMap:grad});
  const creamWall = new THREE.MeshToonMaterial({color:0xf5ebd6, map:creamStuccoTex, gradientMap:grad});
  const darkTimber = toon(0x6e472b);

  // 八角石砌基座與木造塔身
  mk(flat(new THREE.CylinderGeometry(2.8, 3.3, 2.2, 10)), stoneBase, 0, 1.0, 0, g);
  mk(new THREE.CylinderGeometry(2.1, 2.7, 4.6, 10), creamWall, 0, 4.3, 0, g);
  // 木造環形觀景陽台與欄杆
  mk(new THREE.CylinderGeometry(3.4, 3.4, 0.16, 14), woodWall, 0, 2.15, 0, g);
  for(let i=0;i<12;i++){
    const a = (i/12)*Math.PI*2;
    mk(new THREE.CylinderGeometry(0.06, 0.06, 0.85, 6), darkTimber, Math.cos(a)*3.2, 2.6, Math.sin(a)*3.2, g);
  }
  mk(new THREE.TorusGeometry(3.2, 0.06, 6, 20), darkTimber, 0, 3.0, 0, g).rotation.x = Math.PI/2;

  // 圓錐木瓦穹頂
  const dome = mk(new THREE.ConeGeometry(2.35, 2.4, 12), toon(0xb56345), 0, 7.7, 0, g);
  dome.castShadow = true;

  // 巨型四葉帆布風車翼 (Rotating Windmill Sails)
  const hub = new THREE.Group();
  hub.position.set(0, 5.8, 2.35);
  g.add(hub);
  mk(new THREE.CylinderGeometry(0.28, 0.28, 0.8, 10), darkTimber, 0, 0, 0, hub).rotation.x = Math.PI/2;
  const sailMat = toon(0xfff6e6, {side:THREE.DoubleSide});
  for(let i=0;i<4;i++){
    const arm = new THREE.Group();
    arm.rotation.z = (i/4)*Math.PI*2;
    hub.add(arm);
    mk(new THREE.CylinderGeometry(0.07, 0.09, 4.8, 6), darkTimber, 0, 2.4, 0, arm);
    const sail = mk(new THREE.BoxGeometry(1.15, 3.6, 0.03), sailMat, 0.48, 2.7, 0.04, arm);
    sail.rotation.y = 0.18;
    // 木格條
    for(let r=0;r<5;r++){
      mk(new THREE.BoxGeometry(1.18, 0.04, 0.05), darkTimber, 0.48, 1.1 + r*0.78, 0.04, arm);
    }
  }
  windmillBlades = hub;

  addContactShadow(g, 5.2, 0.03);
  scene.add(g);
  addCol(wx, wz, 3.3, 8.5);
  interactables.push({
    pos: new THREE.Vector3(wx, gy, wz),
    radius: 4.8,
    getText: ()=>tStr('windmillText'),
    act: ()=>{
      happyFaceTimer = 2.8;
      triggerGust(wx, wz, 2.2);
      sfx.ding();
      toast(tStr('windmillToast'));
    }
  });
  registerPOI(new THREE.Vector3(wx, gy + 9.2, wz), 'poiWindmill', ()=>toast(tStr('windmillToast')));
}

// 6. 🌸 西南秘境櫻花許願亭與清泉池 (-35, 26)
function buildBlossomPavilion(wx, wz){
  const g = new THREE.Group();
  const gy = groundH(wx, wz);
  g.position.set(wx, gy, wz);

  const stoneMat = toon(0xd8cfc2);
  const woodMat = toon(0x9e583c);
  const roofMat = toon(0xd96b78);

  // 雙層六角石造基座
  mk(new THREE.CylinderGeometry(3.6, 3.9, 0.28, 6), stoneMat, 0, 0.14, 0, g);
  mk(new THREE.CylinderGeometry(3.2, 3.4, 0.18, 6), toon(0xeae2d6), 0, 0.34, 0, g);

  // 中央發光清泉許願池
  mk(new THREE.TorusGeometry(1.15, 0.18, 8, 18), stoneMat, 0, 0.52, 0, g).rotation.x = Math.PI/2;
  const poolMat = new THREE.MeshToonMaterial({color:0x78f0e6, emissive:0x3ad8cc, emissiveIntensity:0.45, gradientMap:grad});
  mk(new THREE.CylinderGeometry(1.08, 1.08, 0.12, 18), poolMat, 0, 0.48, 0, g);
  const fountainPillar = mk(new THREE.CylinderGeometry(0.18, 0.26, 0.95, 8), stoneMat, 0, 0.85, 0, g);
  const starTop = new THREE.Mesh(fiveStarGeo, new THREE.MeshBasicMaterial({color:0xfff2a6}));
  starTop.position.set(0, 1.52, 0); g.add(starTop);
  animatedProps.starLanterns.push({m:starTop, ph:1.2});

  // 六根朱紅木柱與飛簷六角攢尖頂
  for(let i=0;i<6;i++){
    const a = (i/6)*Math.PI*2;
    mk(new THREE.CylinderGeometry(0.13, 0.15, 3.2, 8), woodMat, Math.cos(a)*2.75, 1.95, Math.sin(a)*2.75, g);
  }
  const roof1 = mk(new THREE.ConeGeometry(3.8, 1.35, 6), roofMat, 0, 4.1, 0, g);
  const roof2 = mk(new THREE.ConeGeometry(2.6, 1.15, 6), roofMat, 0, 5.0, 0, g);
  mk(new THREE.SphereGeometry(0.24, 10, 8), toon(0xf5cf62), 0, 5.65, 0, g);

  // 亭頂與周圍環繞動態櫻花花簇 (使用 trees.js 的 fillCanopy!)
  const pavilionLeaves = fillCanopy(treeLeafGeo, treeLeafMat, 180, rand, 2.8, 0.4, 0);
  pavilionLeaves.position.set(0, 4.5, 0);
  const blossomCluster = fillCanopy(treeBlossomGeo, treeBlossomMat, 320, rand, 2.9, 0.3, 1);
  blossomCluster.position.set(0, 4.6, 0);
  g.add(pavilionLeaves, blossomCluster);

  addContactShadow(g, 4.4, 0.03);
  scene.add(g);
  addCol(wx, wz, 1.35, 3.0);
  interactables.push({
    pos: new THREE.Vector3(wx, gy, wz),
    radius: 4.2,
    getText: ()=>tStr('pavilionText'),
    act: ()=>{
      happyFaceTimer = 3.0;
      spawnShootingStar(null, false);
      triggerGust(wx, wz, 1.8);
      sfx.star();
      toast(tStr('pavilionToast'));
    }
  });
  registerPOI(new THREE.Vector3(wx, gy + 6.4, wz), 'poiPavilion', ()=>toast(tStr('pavilionToast')));
}

// 7. ⛩️ 西北螢光古樹遺跡菇林 (-34, -32)
function buildAncientGlowRuins(wx, wz){
  const g = new THREE.Group();
  const gy = groundH(wx, wz);
  g.position.set(wx, gy, wz);

  const ruinStone = toon(0x88918a);
  const mossMat = toon(0x5ca84e);
  const runeGlow = new THREE.MeshToonMaterial({color:0x64f5dc, emissive:0x2fd8b8, emissiveIntensity:0.75, gradientMap:grad});

  // 苔蘚石陣圓盤與古老石拱門
  mk(new THREE.CylinderGeometry(3.4, 3.7, 0.22, 12), ruinStone, 0, 0.11, 0, g);
  [-1.8, 1.8].forEach(px=>{
    mk(flat(new THREE.BoxGeometry(0.75, 3.6, 0.75)), ruinStone, px, 1.9, -0.8, g);
    mk(G.ball, mossMat, px, 3.7, -0.8, g).scale.set(0.55, 0.25, 0.55);
  });
  const lintel = mk(flat(new THREE.BoxGeometry(4.8, 0.68, 0.92)), ruinStone, 0, 3.9, -0.8, g);
  lintel.rotation.z = 0.03;

  // 中央發光符文方尖碑與巨型發光傘菇群
  mk(new THREE.CylinderGeometry(0.32, 0.48, 2.2, 6), ruinStone, 0, 1.2, 0, g);
  const crystal = mk(new THREE.OctahedronGeometry(0.45, 0), runeGlow, 0, 2.65, 0, g);
  animatedProps.starLanterns.push({m:crystal, ph:2.5});

  [[-1.2, 0.9, 1.45], [1.3, 0.7, 1.25], [-0.8, -1.5, 1.15]].forEach(([mx, mz, sc])=>{
    const bigGlow = new THREE.Group();
    bigGlow.position.set(mx, 0.2, mz);
    bigGlow.scale.setScalar(sc);
    mk(new THREE.CylinderGeometry(0.12, 0.18, 0.85, 8), toon(0xdffaf4), 0, 0.42, 0, bigGlow);
    const cap = mk(G.cap, runeGlow, 0, 0.85, 0, bigGlow);
    cap.scale.set(0.52, 0.42, 0.52);
    g.add(bigGlow);
  });

  addContactShadow(g, 4.2, 0.03);
  scene.add(g);
  addCol(wx, wz, 1.1, 3.2);
  interactables.push({
    pos: new THREE.Vector3(wx, gy, wz),
    radius: 4.2,
    getText: ()=>tStr('ruinsText'),
    act: ()=>{
      happyFaceTimer = 2.8;
      spawnForageBreezeParticles(wx, wz);
      sfx.star();
      toast(tStr('ruinsToast'));
    }
  });
  registerPOI(new THREE.Vector3(wx, gy + 5.2, wz), 'poiRuins', ()=>toast(tStr('ruinsToast')));
}

// 8. 🌉 溪畔木拱橋 (29, 14) 與瀑布釣魚木棧道 (45, 27)
function buildBridgeAndFishingPier(){
  // 北段鄉村木拱橋 (12.8, -8.5)：連接中央料理廚房亭與東側茅草屋／東北大風車
  const nbx = 12.8, nbz = -8.5;
  const nbg = new THREE.Group();
  nbg.position.set(nbx, WATER_Y + 0.05, nbz);
  nbg.rotation.y = -1.32;
  const nbWood = new THREE.MeshToonMaterial({color:0xc98a55, map:honeyWoodTex, gradientMap:grad});
  const nbRail = toon(0x8a5834);
  for(let i=-7;i<=7;i++){
    const u = i / 7;
    const archY = Math.cos(u * 1.25) * 0.68 - 0.14;
    const plank = mk(new THREE.BoxGeometry(2.3, 0.10, 0.42), nbWood, 0, archY, i*0.45, nbg);
    plank.rotation.x = Math.sin(u * 1.25) * 0.17;
    if(i%2===0){
      [-1.05, 1.05].forEach(rx=>{
        mk(new THREE.CylinderGeometry(0.055, 0.055, 0.75, 6), nbRail, rx, archY + 0.40, i*0.45, nbg);
      });
    }
  }
  [-1.05, 1.05].forEach(rx=>{
    mk(new THREE.BoxGeometry(0.08, 0.08, 6.6), nbRail, rx, 0.88, 0, nbg);
  });
  scene.add(nbg);

  // 跨越東南河段的溫暖鄉村木拱橋 (29, 14)
  const bx = 29, bz = 14;
  const bg = new THREE.Group();
  bg.position.set(bx, WATER_Y + 0.05, bz);
  bg.rotation.y = -0.58; // 垂直跨越河流切線
  const bridgeWood = new THREE.MeshToonMaterial({color:0xc98a55, map:honeyWoodTex, gradientMap:grad});
  const railWood = toon(0x8a5834);

  for(let i=-7;i<=7;i++){
    const u = i / 7;
    const archY = Math.cos(u * 1.25) * 0.72 - 0.15;
    const plank = mk(new THREE.BoxGeometry(2.4, 0.10, 0.42), bridgeWood, 0, archY, i*0.46, bg);
    plank.rotation.x = Math.sin(u * 1.25) * 0.18;
    if(i%2===0){
      [-1.1, 1.1].forEach(rx=>{
        mk(new THREE.CylinderGeometry(0.06, 0.06, 0.78, 6), railWood, rx, archY + 0.42, i*0.46, bg);
      });
    }
  }
  [-1.1, 1.1].forEach(rx=>{
    const beam = mk(new THREE.BoxGeometry(0.08, 0.08, 6.8), railWood, rx, 0.92, 0, bg);
  });
  scene.add(bg);

  // 靠近瀑布上游的釣魚木棧道 (45, 27)
  const px = 45, pz = 27;
  const pg = new THREE.Group();
  pg.position.set(px, WATER_Y + 0.28, pz);
  pg.rotation.y = 0.62;
  for(let i=0;i<8;i++){
    mk(new THREE.BoxGeometry(2.2, 0.10, 0.44), bridgeWood, 0, 0, i*0.50 - 1.5, pg);
  }
  [[-0.95,-1.4],[0.95,-1.4],[-0.95,1.8],[0.95,1.8]].forEach(([lx,lz])=>{
    mk(new THREE.CylinderGeometry(0.09, 0.10, 1.4, 8), railWood, lx, -0.45, lz, pg);
  });
  // 棧道尾端釣魚竹簍與暖光小燈籠
  mk(new THREE.CylinderGeometry(0.24, 0.20, 0.36, 10), toon(0xd9a86c), 0.75, 0.22, 1.6, pg);
  mk(new THREE.CylinderGeometry(0.05, 0.06, 1.35, 6), railWood, -0.85, 0.68, 1.6, pg);
  const pierStar = new THREE.Mesh(fiveStarGeo, new THREE.MeshBasicMaterial({color:0xffe680}));
  pierStar.position.set(-0.85, 1.32, 1.6); pierStar.scale.setScalar(0.65); pg.add(pierStar);
  animatedProps.starLanterns.push({m:pierStar, ph:3.8});
  scene.add(pg);
  registerPOI(new THREE.Vector3(px, WATER_Y + 2.8, pz), 'poiPier', ()=>toast(tStr('fishAction')));
}

// 建造全島建築群與四大外環新地標
mushroomHouse(-18, -9);
hut(24, -12, true);
hut(7, 19, false);
buildKitchenPavilion(1.8, -4.5);
buildGlassTeaHouse(-14, 14);
buildStarlightLibrary(-2, -17);
buildSunsetWindmill(38, -26);
buildBlossomPavilion(-35, 26);
buildAncientGlowRuins(-34, -32);
buildBridgeAndFishingPier();

function updateIndoorCutaway(dt){
  const t = clock ? clock.elapsedTime : 0;
  if(windmillBlades) windmillBlades.rotation.z -= dt * 0.55;
  for(const ds of dishShowcases){
    ds.mesh.rotation.y = Math.sin(t*0.8 + ds.ph)*0.18;
  }
  if(activeCookedDishGroup){
    activeCookedDishGroup.rotation.y += dt * 0.45;
  }
  updateDynamicTreesAndBirds(dt, t);
  if(animatedProps.waterwheel){
    animatedProps.waterwheel.rotation.x += dt * 1.25;
  }
  for(const sl of animatedProps.starLanterns){
    sl.m.rotation.y = Math.sin(t*1.8 + sl.ph) * 0.45;
  }
  for(const sp of animatedProps.smokePuffs){
    sp.t = (sp.t + dt * 0.38) % 1;
    const u = sp.t;
    sp.m.position.set(sp.baseX + Math.sin(t*2 + u*5)*0.22, 1.9 + u*2.1, Math.cos(t*1.5 + u*4)*0.18);
    sp.m.scale.setScalar(0.16 + u*0.36);
    sp.m.material.opacity = Math.sin(u * Math.PI) * 0.58;
  }
}

