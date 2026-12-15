/* ============ 20. 主角英短藍貓「芝麻」（M3：SDF 一體成形有機雕塑 + 柔和毛色頂點漸層 + 問號弧度蓬鬆尾巴 + 圓潤皮革小書包） ============ */
function createStorybookEyeTex(isHappy=false){
  const c = document.createElement('canvas'); c.width = c.height = 512;
  const x = c.getContext('2d');
  x.clearRect(0,0,512,512);
  x.scale(2, 2);

  if(isHappy){
    x.strokeStyle = '#2b2033';
    x.lineWidth = 22;
    x.lineCap = 'round';
    x.beginPath();
    x.arc(128, 154, 72, Math.PI*1.14, Math.PI*1.86);
    x.stroke();
    x.lineWidth = 12;
    x.beginPath();
    x.moveTo(192, 118); x.lineTo(215, 103);
    x.stroke();
  } else {
    // 外眼眶柔深梅紫線條
    x.fillStyle = '#291f32';
    x.beginPath();
    x.ellipse(128, 128, 99, 105, 0, 0, Math.PI*2);
    x.fill();

    // 英短經典琥珀金漸層虹膜
    const g = x.createRadialGradient(128, 152, 16, 128, 126, 94);
    g.addColorStop(0, '#ffe37e');
    g.addColorStop(0.45, '#f6ae2d');
    g.addColorStop(0.82, '#d87a16');
    g.addColorStop(1, '#9e4f0c');
    x.fillStyle = g;
    x.beginPath();
    x.ellipse(128, 130, 88, 92, 0, 0, Math.PI*2);
    x.fill();

    // 虹膜底部柔和月牙反光
    const rim = x.createRadialGradient(128, 176, 4, 128, 176, 56);
    rim.addColorStop(0, 'rgba(255,244,185,0.65)');
    rim.addColorStop(1, 'rgba(255,244,185,0)');
    x.fillStyle = rim;
    x.beginPath();
    x.ellipse(128, 166, 62, 36, 0, 0, Math.PI*2);
    x.fill();

    // 圓潤大瞳孔
    const pg = x.createLinearGradient(128, 56, 128, 198);
    pg.addColorStop(0, '#1c1524');
    pg.addColorStop(1, '#31233d');
    x.fillStyle = pg;
    x.beginPath();
    x.ellipse(128, 128, 63, 69, 0, 0, Math.PI*2);
    x.fill();

    // 雙層清透高光點
    x.fillStyle = '#ffffff';
    x.beginPath();
    x.ellipse(92, 90, 24, 27, -0.22, 0, Math.PI*2);
    x.fill();

    x.fillStyle = 'rgba(255,255,255,0.92)';
    x.beginPath();
    x.arc(160, 162, 12.5, 0, Math.PI*2);
    x.fill();

    x.fillStyle = 'rgba(255,235,190,0.55)';
    x.beginPath();
    x.arc(102, 166, 6.5, 0, Math.PI*2);
    x.fill();

    // 上眼瞼濃密睫毛弧線
    x.strokeStyle = '#211829';
    x.lineWidth = 15;
    x.lineCap = 'round';
    x.beginPath();
    x.arc(128, 132, 95, Math.PI*1.10, Math.PI*1.90);
    x.stroke();
  }
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  return t;
}

function createCatMouthTex(){
  const c = document.createElement('canvas'); c.width = 512; c.height = 256;
  const x = c.getContext('2d');
  x.clearRect(0,0,512,256);

  // 柔和腮紅暈染
  const drawBlush = (cx, cy)=>{
    const g = x.createRadialGradient(cx, cy, 4, cx, cy, 72);
    g.addColorStop(0, 'rgba(255, 132, 160, 0.58)');
    g.addColorStop(0.55, 'rgba(255, 145, 170, 0.24)');
    g.addColorStop(1, 'rgba(255, 145, 170, 0)');
    x.fillStyle = g;
    x.beginPath();
    x.ellipse(cx, cy, 72, 44, 0, 0, Math.PI*2);
    x.fill();
  };
  drawBlush(88, 130);
  drawBlush(424, 130);

  // 精緻 ω 貓咪微笑嘴線（鼻頭已升級為真實 3D 立體粉紅小鼻！）
  x.strokeStyle = '#3a2a42';
  x.lineWidth = 9.5;
  x.lineCap = 'round';
  x.lineJoin = 'round';
  x.beginPath();
  x.moveTo(256, 108);
  x.lineTo(256, 130);
  x.moveTo(208, 134);
  x.quadraticCurveTo(232, 164, 256, 130);
  x.quadraticCurveTo(280, 164, 304, 134);
  x.stroke();

  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  return t;
}

const catEyeNormalTex = createStorybookEyeTex(false);
const catEyeHappyTex  = createStorybookEyeTex(true);
const catMuzzleTex    = createCatMouthTex();

function makeCat(){
  const root = new THREE.Group();
  const vcFurMat = charToon(0xffffff, { vertexColors: true });
  const fur = charToon(0x869ab8), bellyFur = charToon(0xdce5f2), pink = charToon(0xf49ab2);
  const collarRed = charToon(0xd9534f), bellGold = charToon(0xf7ca52, { roughRim: 1.35 });

  const cCoat   = rgbLin(0x879bb9);
  const cDorsal = rgbLin(0x7387a6);
  const cCream  = rgbLin(0xe2eaf6);
  const cEarIn  = rgbLin(0xf59eb6);
  const cBlush  = rgbLin(0xd99ab4);
  const cSlate  = rgbLin(0x667a99);

  const body = new THREE.Group();
  root.add(body);

  // 1. 一體成形梨形圓潤英短軀幹（臀腿豐滿、胸口蓬鬆、無任何球體接縫）
  const torsoGeo = sculptGeometry(
    (x, y, z) => {
      const haunch = sdEllipsoid(x, y, z, 0, 0.47, -0.10, 0.56, 0.39, 0.51);
      const chest  = sdEllipsoid(x, y, z, 0, 0.64,  0.14, 0.48, 0.36, 0.43);
      const neck   = sdEllipsoid(x, y, z, 0, 0.90,  0.22, 0.33, 0.18, 0.29);
      return smin(smin(haunch, chest, 0.22), neck, 0.14);
    },
    {
      min: [-0.72, 0.02, -0.74],
      max: [ 0.72, 1.14,  0.70],
      res: [34, 34, 34],
      colorFn: (x, y, z, nx, ny, nz) => {
        // 胸前與肚肚柔軟銀白奶霜毛色漸層
        const bib = smooth01(0.10, 0.36, z) * (1 - smooth01(0.22, 0.44, Math.abs(x))) * smooth01(0.22, 0.52, y);
        const under = smooth01(-0.1, -0.55, ny) * 0.45;
        const backShade = smooth01(0.05, -0.35, z) * smooth01(0.50, 0.88, y) * (1 - smooth01(0.14, 0.38, Math.abs(x)));
        let c = mixRgb(cCoat, cDorsal, backShade * 0.65);
        c = mixRgb(c, cCream, Math.min(1, bib * 0.92 + under));
        return c;
      }
    }
  );
  mk(torsoGeo, vcFurMat, 0, 0, 0, body, true, true);

  // 精緻莓紅小項圈與金色貓鈴鐺
  const collar = mk(new THREE.TorusGeometry(0.315, 0.036, 12, 28), collarRed, 0, 0.90, 0.23, body, false, false);
  collar.rotation.x = Math.PI * 0.5 + 0.20;
  mk(new THREE.SphereGeometry(0.068, 16, 14), bellGold, 0, 0.82, 0.53, body, true, false);
  mk(new THREE.BoxGeometry(0.055, 0.016, 0.03), charToon(0x6e4726), 0, 0.80, 0.585, body, false, false);

  // 2. 一體成形英短蘋果臉大頭（含蓬鬆雙頰、3D 立體 ω 嘴套軟墊、圓潤貓耳與粉紅內耳窩凹槽！）
  const head = new THREE.Group();
  head.position.set(0, 1.09, 0.28);
  body.add(head);

  const headGeo = sculptGeometry(
    (x, y, z) => {
      const ax = Math.abs(x);
      const skull  = sdEllipsoid(x, y, z, 0, 0.03, -0.02, 0.58, 0.49, 0.50);
      const cheek  = sdEllipsoid(ax, y, z, 0.26, -0.10, 0.11, 0.36, 0.26, 0.31);
      const pad    = sdEllipsoid(ax, y, z, 0.095, -0.10, 0.435, 0.13, 0.095, 0.12);
      const chin   = sdEllipsoid(x, y, z, 0, -0.195, 0.38, 0.115, 0.075, 0.10);
      const earOut = sdTaperedCapsule(ax, y, z, 0.26, 0.26, -0.03, 0.43, 0.59, -0.01, 0.205, 0.056);
      const earCup = sdTaperedCapsule(ax, y, z, 0.29, 0.30,  0.08, 0.42, 0.53,  0.07, 0.095, 0.030);
      let d = smin(skull, cheek, 0.16);
      d = smin(d, pad, 0.07);
      d = smin(d, chin, 0.055);
      d = smin(d, earOut, 0.095);
      d = smax(d, -earCup, 0.038);
      return d;
    },
    {
      min: [-0.74, -0.44, -0.62],
      max: [ 0.74,  0.72,  0.64],
      res: [38, 36, 36],
      colorFn: (x, y, z, nx, ny, nz) => {
        const ax = Math.abs(x);
        // 耳窩內部柔和櫻花粉與耳緣奶白絨毛
        const inEarDist = sdTaperedCapsule(ax, y, z, 0.29, 0.30, 0.06, 0.42, 0.53, 0.05, 0.105, 0.036);
        const earPinkMask = (1 - smooth01(-0.01, 0.055, inEarDist)) * smooth01(0.24, 0.34, y) * smooth01(0.05, 0.45, nz);
        const earFluffMask = (1 - smooth01(0.02, 0.09, inEarDist)) * smooth01(0.22, 0.33, y) * (1 - earPinkMask);
        // 3D 嘴套與下巴銀白奶霜毛色
        const muzzleMask = smooth01(0.33, 0.46, z) * (1 - smooth01(0.15, 0.30, ax)) * (1 - smooth01(-0.01, 0.10, y));
        // 臉頰微粉紅氣色
        const blushMask = (1 - smooth01(0.0, 0.15, Math.hypot(ax - 0.31, y + 0.09))) * smooth01(0.24, 0.40, z) * 0.45;
        // 頭頂與後腦柔和灰藍深淺
        const crownMask = smooth01(0.18, 0.48, y) * smooth01(0.18, -0.25, z) * 0.55;

        let c = mixRgb(cCoat, cDorsal, crownMask);
        c = mixRgb(c, cCream, Math.min(1, muzzleMask * 0.92 + earFluffMask * 0.55));
        c = mixRgb(c, cBlush, blushMask);
        c = mixRgb(c, cEarIn, earPinkMask * 0.94);
        return c;
      }
    }
  );
  mk(headGeo, vcFurMat, 0, 0, 0, head, true, true);

  // 立體愛心型粉紅小鼻頭
  const nose = mk(new THREE.SphereGeometry(0.047, 14, 12), pink, 0, -0.046, 0.556, head, false, false);
  nose.scale.set(1.24, 0.88, 0.74);

  // 貼合臉部曲面的高解析琥珀大眼 + 立體弧形奶白鬍鬚
  const eyes = [];
  const eyeMat = new THREE.MeshBasicMaterial({map:catEyeNormalTex, transparent:true, depthWrite:false});
  const eyePlaneGeo = new THREE.PlaneGeometry(0.295, 0.295, 8, 8);
  {
    const p = eyePlaneGeo.attributes.position;
    for(let i=0;i<p.count;i++){
      const ex = p.getX(i), ey = p.getY(i);
      p.setZ(i, -(ex*ex*0.72 + ey*ey*0.62));
    }
    eyePlaneGeo.computeVertexNormals();
  }
  [-1,1].forEach(s=>{
    const eg = new THREE.Group();
    eg.position.set(s*0.23, 0.035, 0.494);
    eg.rotation.y = s*0.33;
    eg.rotation.x = -0.05;
    head.add(eg);
    const em = new THREE.Mesh(eyePlaneGeo, eyeMat);
    if(s === 1) em.scale.x = -1;
    eg.add(em);
    eyes.push(eg);

    // 雙側柔弧漸細貓鬍鬚
    [-0.028, 0.026].forEach((wy, wi)=>{
      const w = mk(new THREE.CylinderGeometry(0.003, 0.008, 0.21, 6), bellyFur, s*0.54, -0.085+wy, 0.32, head, false, false);
      w.rotation.z = Math.PI/2 + s*(wi===0 ? 0.15 : -0.07);
      w.rotation.y = s*0.40;
    });
  });

  const muzzleGeo = new THREE.PlaneGeometry(0.64, 0.30, 10, 5);
  {
    const p = muzzleGeo.attributes.position;
    for(let i=0;i<p.count;i++){
      const mx = p.getX(i), my = p.getY(i);
      p.setZ(i, -(mx*mx*0.82 + my*my*0.52));
    }
    muzzleGeo.computeVertexNormals();
  }
  const muzzleMat = new THREE.MeshBasicMaterial({map:catMuzzleTex, transparent:true, depthWrite:false});
  const muzzleMesh = new THREE.Mesh(muzzleGeo, muzzleMat);
  muzzleMesh.position.set(0, -0.095, 0.564);
  muzzleMesh.rotation.x = 0.05;
  head.add(muzzleMesh);

  // 3. 四隻一體雕塑白襪肉球小短腿（共用單一幾何體，含三瓣可愛腳趾輪廓）
  const pawLimbGeo = sculptGeometry(
    (x, y, z) => {
      const leg = sdTaperedCapsule(x, y, z, 0, 0.04, -0.01, 0, -0.22, 0.01, 0.145, 0.125);
      const paw = sdEllipsoid(x, y, z, 0, -0.245, 0.045, 0.155, 0.085, 0.175);
      const toeC = sdSphere(x, y, z, 0, -0.255, 0.16, 0.058);
      const toeS = sdSphere(Math.abs(x), y, z, 0.075, -0.255, 0.135, 0.052);
      return smin(smin(leg, paw, 0.06), Math.min(toeC, toeS), 0.035);
    },
    {
      min: [-0.24, -0.36, -0.22],
      max: [ 0.24,  0.22,  0.28],
      res: [22, 24, 22],
      colorFn: (x, y, z) => mixRgb(cCoat, cCream, smooth01(-0.11, -0.23, y))
    }
  );
  const legs = [];
  [[-0.28, 0.29], [0.28, 0.29], [-0.29, -0.27], [0.29, -0.27]].forEach(([lx, lz]) => {
    const lg = new THREE.Group();
    lg.position.set(lx, 0.32, lz);
    body.add(lg);
    mk(pawLimbGeo, vcFurMat, 0, 0, 0, lg, true, true);
    legs.push(lg);
  });

  // 4. 優雅上揚問號弧度蓬鬆貓尾巴（從尾椎自然向後上方彎起並微帶俏皮弧度，避開小書包！）
  const tail = new THREE.Group();
  tail.position.set(0, 0.42, -0.48);
  body.add(tail);
  const tailOffsets = [
    [0.01, 0.05, -0.17, 0.135, 0.130, 0x879bb9],
    [0.03, 0.13, -0.15, 0.130, 0.122, 0x879bb9],
    [0.05, 0.17, -0.09, 0.122, 0.115, 0x768aa9],
    [0.06, 0.17, -0.02, 0.115, 0.110, 0x677b9b],
    [0.04, 0.14,  0.05, 0.110, 0.096, 0x5c7090],
  ];
  const segs = [];
  let tParent = tail;
  tailOffsets.forEach(([dx, dy, dz, r0, r1, colHex], i) => {
    const sg = new THREE.Group();
    if(i > 0) sg.position.set(tailOffsets[i-1][0], tailOffsets[i-1][1], tailOffsets[i-1][2]);
    const segGeo = sculptGeometry(
      (x, y, z) => sdTaperedCapsule(x, y, z, 0, 0, 0, dx, dy, dz, r0, r1),
      {
        min: [-0.22, -0.18, Math.min(0, dz) - 0.18],
        max: [ 0.26,  Math.max(0, dy) + 0.18, Math.max(0, dz) + 0.18],
        res: [16, 16, 16],
        colorFn: (x, y, z) => {
          const base = rgbLin(colHex);
          return i === 4 ? mixRgb(base, cCream, smooth01(0.08, 0.16, y) * 0.35) : base;
        }
      }
    );
    mk(segGeo, vcFurMat, 0, 0, 0, sg, true, true);
    tParent.add(sg);
    segs.push(sg);
    tParent = sg;
  });

  // 5. 雕塑圓角皮革探險小書包（共用幾何體：主袋圓潤飽滿 + 頂部捲毯 + 奶油翻蓋金貓爪扣 + 紅菇吊飾）
  const packBodyGeo = sculptGeometry(
    (x, y, z) => {
      const main = sdRoundBox(x, y, z, 0, 0, 0, 0.24, 0.21, 0.135, 0.065);
      const pouch = sdRoundBox(x, y, z, 0, -0.07, 0.05, 0.18, 0.11, 0.11, 0.045);
      return smin(main, pouch, 0.04);
    },
    { min: [-0.30, -0.26, -0.19], max: [0.30, 0.26, 0.22], res: [22, 22, 18] }
  );
  const packFlapGeo = sculptGeometry(
    (x, y, z) => sdRoundBox(x, y + x*x*0.22, z, 0, 0.13, 0.02, 0.248, 0.095, 0.148, 0.042),
    { min: [-0.30, -0.02, -0.18], max: [0.30, 0.27, 0.22], res: [22, 16, 16] }
  );

  function makeCatBackpackMesh(){
    const bg = new THREE.Group();
    const packMain = charToon(0xd96b4b);
    const packFlap = charToon(0xfff0d8);
    const strapMat = charToon(0x7a4928);
    const goldMat  = charToon(0xf5c84c, { roughRim: 1.3 });
    const rollMat  = charToon(0x7eb568);

    mk(packBodyGeo, packMain, 0, 0, 0, bg, true, true);
    mk(packFlapGeo, packFlap, 0, 0, 0, bg, true, true);

    // 頂部露營野餐小捲毯與皮帶扣
    const roll = mk(new THREE.CylinderGeometry(0.058, 0.058, 0.42, 14), rollMat, 0, 0.24, -0.02, bg, true, false);
    roll.rotation.z = Math.PI / 2;
    [-0.12, 0.12].forEach(rx => {
      const band = mk(new THREE.TorusGeometry(0.061, 0.012, 8, 16), strapMat, rx, 0.24, -0.02, bg, false, false);
      band.rotation.y = Math.PI / 2;
    });

    // 金色圓潤徽章扣環
    mk(new THREE.CylinderGeometry(0.045, 0.045, 0.028, 14), goldMat, 0, 0.045, 0.155, bg, false, false).rotation.x = Math.PI/2;

    // 雙肩皮革背帶
    [-0.15, 0.15].forEach(sx=>{
      const st = mk(new THREE.TorusGeometry(0.19, 0.028, 8, 16, Math.PI*1.15), strapMat, sx, 0.03, -0.13, bg, false, false);
      st.rotation.y = Math.PI/2;
    });

    // 側邊小水壺與紅傘菇小吊飾
    mk(new THREE.CapsuleGeometry(0.055, 0.10, 8, 12), packFlap, 0.265, -0.05, 0.01, bg, false, false);
    mk(new THREE.CylinderGeometry(0.032, 0.035, 0.04, 10), strapMat, 0.265, 0.06, 0.01, bg, false, false);
    const charm = new THREE.Group();
    charm.position.set(-0.265, 0.02, 0.02);
    charm.rotation.z = 0.22;
    bg.add(charm);
    mk(new THREE.CapsuleGeometry(0.024, 0.04, 6, 8), packFlap, 0, -0.03, 0, charm, false, false);
    mk(G.cap, charToon(0xe6484d), 0, 0.01, 0, charm, false, false).scale.setScalar(0.072);
    return bg;
  }

  const backpackOnCat = makeCatBackpackMesh();
  backpackOnCat.position.set(0, 0.72, -0.29);
  backpackOnCat.rotation.x = 0.20;
  backpackOnCat.visible = state.hasBackpack;
  body.add(backpackOnCat);

  addContactShadow(root, 0.94, 0.04);
  root.userData = {body, head, legs, segs, eyes, eyeMat, backpack: backpackOnCat, makeCatBackpackMesh};
  return root;
}
const cat = makeCat(); scene.add(cat);

// 地面上的可拾取／暫放 3D 小書包實體 (World Dropped Backpack)
const worldBackpack = cat.userData.makeCatBackpackMesh();
worldBackpack.scale.setScalar(1.12);
scene.add(worldBackpack);

function syncBackpackVisuals(){
  if(cat.userData.backpack){
    cat.userData.backpack.visible = !!state.hasBackpack;
  }
  worldBackpack.visible = !state.hasBackpack;
  if(!state.hasBackpack){
    const bx = state.bagDropPos.x, bz = state.bagDropPos.z;
    const by = getWalkableFloorY(bx, bz);
    worldBackpack.position.set(bx, by + 0.24, bz);
  }
  const btnLbl = state.hasBackpack
    ? (state.lang==='en' ? '🎒 Set Down Pack (B)' : '🎒 放下書包 (B)')
    : (state.lang==='en' ? '🎒 Pick Up Pack (B)' : '🎒 背起書包 (B)');
  if($('btnTogglePack')) $('btnTogglePack').textContent = btnLbl;
  if($('btnBagDropToggle')) $('btnBagDropToggle').textContent = btnLbl;
  if($('bagCapBadge')) $('bagCapBadge').textContent = `${getBagTotal()} / ${getMaxBagCap()}`;
}

function toggleBackpackState(){
  if(state.hasBackpack){
    const fwdX = Math.sin(player.yaw)*0.75, fwdZ = Math.cos(player.yaw)*0.75;
    state.hasBackpack = false;
    state.bagDropPos = {x: +(player.pos.x + fwdX).toFixed(2), z: +(player.pos.z + fwdZ).toFixed(2)};
    sfx.pick();
    toast(tStr('packDroppedToast'));
  } else {
    state.hasBackpack = true;
    happyFaceTimer = 2.4;
    if(player.grounded){ player.vy = 4.5; player.grounded = false; }
    sfx.ding();
    toast(tStr('packPickedToast'));
  }
  syncBackpackVisuals();
  renderBag();
  save();
}
