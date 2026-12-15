/* ============ 21. 5 位可愛動物夥伴（M3：SDF 一體成形雕塑 + 毛色漸層 + 專屬配件 + 踏步小腳與視線互動） ============ */
function createNpcEyeTex(irisHex = '#3a2b46'){
  const c = document.createElement('canvas'); c.width = c.height = 256;
  const x = c.getContext('2d');
  x.clearRect(0, 0, 256, 256);

  x.fillStyle = '#241b2e';
  x.beginPath(); x.ellipse(128, 128, 96, 104, 0, 0, Math.PI*2); x.fill();

  const g = x.createRadialGradient(128, 154, 14, 128, 124, 90);
  g.addColorStop(0, irisHex);
  g.addColorStop(0.75, '#2b1f38');
  g.addColorStop(1, '#1b1324');
  x.fillStyle = g;
  x.beginPath(); x.ellipse(128, 130, 84, 90, 0, 0, Math.PI*2); x.fill();

  x.fillStyle = '#ffffff';
  x.beginPath(); x.ellipse(92, 88, 25, 28, -0.2, 0, Math.PI*2); x.fill();
  x.fillStyle = 'rgba(255,255,255,0.88)';
  x.beginPath(); x.arc(160, 162, 12, 0, Math.PI*2); x.fill();

  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  return t;
}

const npcEyeTexDefault = createNpcEyeTex('#5e446e');
const npcEyeTexAmber   = createNpcEyeTex('#d68b28');
const npcEyeTexForest  = createNpcEyeTex('#4e8a4a');

// 共用圓潤小動物腳掌幾何
const sharedFootGeo = sculptGeometry(
  (x, y, z) => smin(
    sdTaperedCapsule(x, y, z, 0, 0.04, 0, 0, -0.15, 0.01, 0.11, 0.095),
    sdEllipsoid(x, y, z, 0, -0.17, 0.045, 0.12, 0.068, 0.145),
    0.045
  ),
  { min: [-0.19, -0.27, -0.16], max: [0.19, 0.18, 0.23], res: [16, 18, 16] }
);

function makeNpcMesh(npc){
  const root = new THREE.Group();
  const body = new THREE.Group(); root.add(body);
  const head = new THREE.Group(); body.add(head);

  const vcMat = charToon(0xffffff, { vertexColors: true });
  const dark = charToon(0x282334), white = charToon(0xfffaf2), pink = charToon(0xff9eb5);
  const cMainHex = npc.colors.main;
  const cSubHex  = npc.colors.sub || 0xfff5e6;
  const cMain = charToon(cMainHex), cSub = charToon(cSubHex);
  const cMainLin = rgbLin(cMainHex), cSubLin = rgbLin(cSubHex), cBlushLin = rgbLin(0xff9bb4);

  const eyes = [], legs = [], wings = [], ears = [];
  let tailPivot = null;

  // 為每位動物夥伴加上會踏步的小短腿／小蹼腳
  const footMat = npc.species === 'bird'
    ? charToon(npc.colors.beak || 0xff944d)
    : npc.species === 'hedgehog'
      ? charToon(0xd9b088)
      : cMain;
  [[-0.20, 0.04], [0.20, 0.04]].forEach(([fx, fz]) => {
    const fg = new THREE.Group();
    fg.position.set(fx, 0.23, fz);
    body.add(fg);
    const fm = mk(sharedFootGeo, footMat, 0, 0, 0, fg, true, true);
    if(npc.species === 'bird') fm.scale.set(0.78, 0.92, 1.12);
    if(npc.species === 'frog') fm.scale.set(1.18, 0.78, 1.32);
    legs.push(fg);
  });

  if(npc.species === 'bird'){
    // 🐦 啾啾：一體雕塑圓滾滾青鳥軀幹 + 暖鵝黃胸羽漸層 + 飛羽小翅膀 + 郵差帽與斜背信差包
    const birdBodyGeo = sculptGeometry(
      (x, y, z) => {
        const core = sdEllipsoid(x, y, z, 0, 0.50, -0.02, 0.48, 0.41, 0.50);
        const tailFeathers = sdTaperedCapsule(x, y, z, 0, 0.46, -0.36, 0, 0.58, -0.66, 0.18, 0.055);
        return smin(core, tailFeathers, 0.11);
      },
      {
        min: [-0.60, 0.04, -0.78], max: [0.60, 1.00, 0.58], res: [30, 28, 32],
        colorFn: (x, y, z) => {
          const breast = smooth01(0.08, 0.36, z) * (1 - smooth01(0.18, 0.38, Math.abs(x))) * smooth01(0.18, 0.45, y);
          return mixRgb(cMainLin, cSubLin, breast * 0.94);
        }
      }
    );
    mk(birdBodyGeo, vcMat, 0, 0, 0, body, true, true);

    head.position.set(0, 0.92, 0.11);
    const birdHeadGeo = sculptGeometry(
      (x, y, z) => {
        const h = sdEllipsoid(x, y, z, 0, 0, 0, 0.39, 0.36, 0.38);
        const cheek = sdEllipsoid(Math.abs(x), y, z, 0.18, -0.08, 0.08, 0.24, 0.18, 0.22);
        const tuft = sdTaperedCapsule(x, y, z, 0, 0.28, -0.02, 0, 0.44, -0.12, 0.08, 0.025);
        return smin(smin(h, cheek, 0.10), tuft, 0.06);
      },
      {
        min: [-0.50, -0.42, -0.46], max: [0.50, 0.52, 0.48], res: [28, 28, 28],
        colorFn: (x, y, z) => {
          const throat = smooth01(0.18, 0.35, z) * (1 - smooth01(-0.04, 0.10, y)) * (1 - smooth01(0.14, 0.28, Math.abs(x)));
          const blush = (1 - smooth01(0, 0.11, Math.hypot(Math.abs(x) - 0.23, y + 0.07))) * smooth01(0.18, 0.32, z) * 0.55;
          return mixRgb(mixRgb(cMainLin, cSubLin, throat * 0.85), cBlushLin, blush);
        }
      }
    );
    mk(birdHeadGeo, vcMat, 0, 0, 0, head, true, true);

    // 圓潤立體上下鳥喙
    const beakGeo = sculptGeometry(
      (x, y, z) => sdTaperedCapsule(x, y * 1.35, z, 0, -0.02, 0.30, 0, -0.035, 0.52, 0.105, 0.028),
      { min: [-0.16, -0.16, 0.18], max: [0.16, 0.12, 0.58], res: [16, 16, 18] }
    );
    mk(beakGeo, charToon(npc.colors.beak || 0xff944d), 0, 0, 0, head, true, true);

    // 飛行郵差小圓帽與金色徽章
    const capG = new THREE.Group();
    capG.position.set(0.03, 0.31, 0.02);
    capG.rotation.z = -0.10;
    capG.rotation.x = -0.08;
    head.add(capG);
    mk(new THREE.CylinderGeometry(0.23, 0.26, 0.13, 20), charToon(0x456ba1), 0, 0.04, 0, capG, true, true);
    mk(new THREE.SphereGeometry(0.23, 18, 10, 0, Math.PI*2, 0, Math.PI*0.5), charToon(0x527cb5), 0, 0.10, 0, capG, true, false).scale.y = 0.42;
    const visor = mk(new THREE.CylinderGeometry(0.24, 0.24, 0.035, 18, 1, false, -Math.PI*0.42, Math.PI*0.84), charToon(0x2f4b75), 0, -0.015, 0.08, capG, true, false);
    visor.scale.set(0.95, 1, 0.72);
    mk(new THREE.SphereGeometry(0.035, 10, 8), charToon(0xf6c94c), 0, 0.055, 0.255, capG, false, false);

    // 雙側可拍動羽翼
    const wingGeo = sculptGeometry(
      (x, y, z) => smin(
        sdEllipsoid(x, y, z, 0, -0.06, -0.04, 0.095, 0.23, 0.28),
        sdTaperedCapsule(x, y, z, 0, -0.14, -0.10, 0, -0.22, -0.36, 0.075, 0.028),
        0.06
      ),
      { min: [-0.16, -0.34, -0.44], max: [0.16, 0.22, 0.30], res: [14, 20, 22] }
    );
    [-1, 1].forEach(s => {
      const wg = new THREE.Group();
      wg.position.set(s * 0.44, 0.62, 0.02);
      wg.rotation.z = -s * 0.14;
      body.add(wg);
      mk(wingGeo, cMain, 0, 0, 0, wg, true, true);
      wings.push(wg);
    });

    // 斜背皮革郵差包與封蠟信封
    const strap = mk(new THREE.TorusGeometry(0.46, 0.024, 8, 24), charToon(0x7c4c29), 0, 0.56, 0.02, body, false, false);
    strap.rotation.y = 0.52; strap.rotation.x = 0.68;
    const satchel = mk(new THREE.BoxGeometry(0.24, 0.21, 0.12), charToon(0xd6934a), 0.39, 0.40, 0.12, body, true, true);
    satchel.rotation.y = 0.35; satchel.rotation.z = -0.12;
    mk(new THREE.BoxGeometry(0.16, 0.11, 0.03), white, 0.40, 0.49, 0.12, body, false, false).rotation.y = 0.35;

  } else if(npc.species === 'rabbit'){
    // 🐰 團團：奶白圓潤兔身 + 鼠尾草綠茶藝圍裙背心 + 粉紅內耳窩長垂立耳 + 蓬鬆棉花尾
    const cApron = rgbLin(0x7cb574), cCreamRibbon = rgbLin(0xfff8ec);
    const bunBodyGeo = sculptGeometry(
      (x, y, z) => {
        const lower = sdEllipsoid(x, y, z, 0, 0.48, -0.03, 0.48, 0.39, 0.47);
        const upper = sdEllipsoid(x, y, z, 0, 0.72,  0.04, 0.38, 0.28, 0.37);
        return smin(lower, upper, 0.18);
      },
      {
        min: [-0.60, 0.04, -0.60], max: [0.60, 1.06, 0.56], res: [30, 30, 30],
        colorFn: (x, y, z) => {
          // 溫室園丁鼠尾草綠小圍裙與胸前淺奶色衣領
          const apron = smooth01(0.22, 0.28, y) * (1 - smooth01(0.76, 0.84, y)) * smooth01(-0.18, 0.08, z);
          const trim = smooth01(0.20, 0.26, y) * (1 - smooth01(0.27, 0.32, y)) * smooth01(-0.15, 0.10, z);
          let c = mixRgb(cMainLin, cApron, apron * 0.92);
          return mixRgb(c, cCreamRibbon, trim * 0.65);
        }
      }
    );
    mk(bunBodyGeo, vcMat, 0, 0, 0, body, true, true);

    // 兔兔圓滾滾小短手
    [-1, 1].forEach(s => {
      const arm = mk(new THREE.CapsuleGeometry(0.085, 0.16, 8, 12), cMain, s*0.41, 0.60, 0.12, body, true, true);
      arm.rotation.z = -s * 0.42; arm.rotation.x = 0.35;
    });

    head.position.set(0, 1.01, 0.12);
    const bunHeadGeo = sculptGeometry(
      (x, y, z) => {
        const ax = Math.abs(x);
        const skull = sdEllipsoid(x, y, z, 0, 0.01, 0, 0.42, 0.37, 0.39);
        const cheek = sdEllipsoid(ax, y, z, 0.19, -0.09, 0.10, 0.26, 0.20, 0.23);
        const muzzle = sdEllipsoid(ax, y, z, 0.06, -0.08, 0.34, 0.09, 0.075, 0.09);
        return smin(smin(skull, cheek, 0.13), muzzle, 0.06);
      },
      {
        min: [-0.54, -0.38, -0.46], max: [0.54, 0.46, 0.50], res: [30, 28, 28],
        colorFn: (x, y, z) => {
          const blush = (1 - smooth01(0, 0.13, Math.hypot(Math.abs(x) - 0.24, y + 0.08))) * smooth01(0.18, 0.34, z) * 0.62;
          return mixRgb(cMainLin, cBlushLin, blush);
        }
      }
    );
    mk(bunHeadGeo, vcMat, 0, 0, 0, head, true, true);
    mk(new THREE.SphereGeometry(0.036, 12, 10), pink, 0, -0.035, 0.425, head, false, false).scale.set(1.15, 0.85, 0.75);

    // 雙耳獨立樞紐（走路跳躍時長耳朵會一彈一彈！）+ 雕塑粉紅內耳凹槽
    const cEarIn = rgbLin(npc.colors.ear || 0xff9ebb);
    const bunEarGeo = sculptGeometry(
      (x, y, z) => {
        const outer = sdTaperedCapsule(x, y, z, 0, 0, 0, 0, 0.56, -0.04, 0.105, 0.078);
        const tip   = sdEllipsoid(x, y, z, 0, 0.56, -0.04, 0.095, 0.09, 0.065);
        const cup   = sdTaperedCapsule(x, y, z, 0, 0.08, 0.055, 0, 0.49, 0.02, 0.055, 0.040);
        return smax(smin(outer, tip, 0.06), -cup, 0.028);
      },
      {
        min: [-0.18, -0.12, -0.18], max: [0.18, 0.70, 0.16], res: [16, 26, 16],
        colorFn: (x, y, z, nx, ny, nz) => {
          const inCup = smooth01(0.15, 0.55, nz) * smooth01(0.05, 0.14, y) * (1 - smooth01(0.04, 0.085, Math.abs(x)));
          return mixRgb(cMainLin, cEarIn, inCup * 0.92);
        }
      }
    );
    [-1, 1].forEach((s, idx) => {
      const eg = new THREE.Group();
      eg.position.set(s * 0.16, 0.30, -0.03);
      eg.rotation.z = -s * (idx === 0 ? 0.16 : 0.24);
      eg.rotation.x = idx === 0 ? -0.06 : 0.08;
      head.add(eg);
      mk(bunEarGeo, vcMat, 0, 0, 0, eg, true, true);
      ears.push(eg);
    });

    // 蓬鬆棉花球兔尾
    mk(new THREE.SphereGeometry(0.145, 16, 14), white, 0, 0.38, -0.48, body, true, true);

  } else if(npc.species === 'squirrel'){
    // 🐿️ 果果：肉桂紅棕圓潤松鼠 + 奶油白肚肚 + 毛簇尖耳 + 招牌巨大 S 捲曲蓬鬆松鼠大尾巴！
    const sqBodyGeo = sculptGeometry(
      (x, y, z) => smin(
        sdEllipsoid(x, y, z, 0, 0.47, -0.02, 0.45, 0.38, 0.45),
        sdEllipsoid(x, y, z, 0, 0.70,  0.04, 0.36, 0.26, 0.35),
        0.16
      ),
      {
        min: [-0.56, 0.04, -0.56], max: [0.56, 1.04, 0.52], res: [28, 28, 28],
        colorFn: (x, y, z) => {
          const belly = smooth01(0.08, 0.32, z) * (1 - smooth01(0.15, 0.32, Math.abs(x))) * smooth01(0.18, 0.46, y);
          return mixRgb(cMainLin, cSubLin, belly * 0.95);
        }
      }
    );
    mk(sqBodyGeo, vcMat, 0, 0, 0, body, true, true);

    [-1, 1].forEach(s => {
      const arm = mk(new THREE.CapsuleGeometry(0.078, 0.15, 8, 12), cMain, s*0.36, 0.62, 0.16, body, true, true);
      arm.rotation.z = s * 0.35; arm.rotation.x = -0.45;
    });

    head.position.set(0, 0.96, 0.13);
    const sqHeadGeo = sculptGeometry(
      (x, y, z) => {
        const ax = Math.abs(x);
        const skull = sdEllipsoid(x, y, z, 0, 0.01, 0, 0.39, 0.35, 0.37);
        const pouch = sdEllipsoid(ax, y, z, 0.20, -0.09, 0.11, 0.23, 0.18, 0.20); // 藏堅果的鼓鼓腮幫子！
        const snout = sdEllipsoid(x, y, z, 0, -0.07, 0.33, 0.13, 0.10, 0.12);
        const ear   = sdTaperedCapsule(ax, y, z, 0.22, 0.24, -0.03, 0.29, 0.44, -0.02, 0.11, 0.032);
        return smin(smin(smin(skull, pouch, 0.12), snout, 0.08), ear, 0.055);
      },
      {
        min: [-0.50, -0.36, -0.45], max: [0.50, 0.54, 0.50], res: [30, 28, 28],
        colorFn: (x, y, z) => {
          const muzzle = smooth01(0.24, 0.38, z) * (1 - smooth01(0.10, 0.24, Math.abs(x))) * (1 - smooth01(-0.01, 0.10, y));
          const blush = (1 - smooth01(0, 0.12, Math.hypot(Math.abs(x) - 0.25, y + 0.08))) * smooth01(0.16, 0.32, z) * 0.50;
          return mixRgb(mixRgb(cMainLin, cSubLin, muzzle * 0.90), cBlushLin, blush);
        }
      }
    );
    mk(sqHeadGeo, vcMat, 0, 0, 0, head, true, true);
    mk(new THREE.SphereGeometry(0.038, 12, 10), charToon(0x4a2c1d), 0, -0.03, 0.43, head, false, false);

    // 巨大蓬鬆 S 捲雲形松鼠大尾巴（尾尖帶暖奶油色漸層）
    tailPivot = new THREE.Group();
    tailPivot.position.set(0, 0.42, -0.38);
    body.add(tailPivot);
    const cTailLin = rgbLin(npc.colors.tail || 0xb8622a);
    const sqTailGeo = sculptGeometry(
      (x, y, z) => {
        const s1 = sdTaperedCapsule(x, y, z, 0, 0.02, 0, 0, 0.38, -0.28, 0.21, 0.31);
        const s2 = sdTaperedCapsule(x, y, z, 0, 0.38, -0.28, 0, 0.78, -0.14, 0.31, 0.27);
        const curl = sdEllipsoid(x, y, z, 0, 0.86, 0.02, 0.24, 0.22, 0.24);
        return smin(smin(s1, s2, 0.14), curl, 0.14);
      },
      {
        min: [-0.42, -0.22, -0.68], max: [0.42, 1.16, 0.34], res: [24, 32, 26],
        colorFn: (x, y, z) => {
          const creamTip = smooth01(0.68, 0.98, y) * smooth01(-0.08, 0.16, z);
          return mixRgb(cTailLin, cSubLin, creamTip * 0.78);
        }
      }
    );
    mk(sqTailGeo, vcMat, 0, 0, 0, tailPivot, true, true);

  } else if(npc.species === 'hedgehog'){
    // 🦔 栗子：修復舊版刺針顏色缺失 Bug！餅乾奶霜圓肚 + 層疊栗棕蓬鬆刺針披風 + 紅領巾與蓬蓬主廚高帽！
    const cQuillDark = rgbLin(npc.colors.sub || 0x785238);
    const cQuillTip  = rgbLin(0xa87956);

    // 圓潤奶霜小肚肚軀幹
    const hhBodyGeo = sculptGeometry(
      (x, y, z) => sdEllipsoid(x, y, z, 0, 0.50, 0.08, 0.47, 0.39, 0.44),
      { min: [-0.56, 0.05, -0.44], max: [0.56, 0.96, 0.58], res: [26, 26, 26] }
    );
    mk(hhBodyGeo, cMain, 0, 0.0, 0, body, true, true);

    // 雕塑層疊栗子刺針斗篷（包覆後背與後腦勺，帶柔和焦糖刺尖漸層）
    const quillCloakGeo = sculptGeometry(
      (x, y, z) => {
        let d = sdEllipsoid(x, y, z, 0, 0.58, -0.12, 0.53, 0.45, 0.46);
        // 切開前側露出溫暖餅乾色肚肚
        d = smax(d, -(z - 0.10), 0.08);
        // 疊加圓潤可愛的刺球簇凸起
        const bumps = [
          [0, 0.88, -0.22], [-0.26, 0.80, -0.24], [0.26, 0.80, -0.24],
          [-0.42, 0.58, -0.18], [0.42, 0.58, -0.18], [0, 0.66, -0.50],
          [-0.24, 0.48, -0.46], [0.24, 0.48, -0.46], [0, 0.36, -0.46]
        ];
        for(let i = 0; i < bumps.length; i++){
          const b = bumps[i];
          d = smin(d, sdTaperedCapsule(x, y, z, b[0]*0.7, b[1]*0.92, b[2]*0.7, b[0]*1.08, b[1]*1.02, b[2]*1.14, 0.16, 0.065), 0.09);
        }
        return d;
      },
      {
        min: [-0.66, 0.06, -0.72], max: [0.66, 1.10, 0.24], res: [30, 30, 28],
        colorFn: (x, y, z) => {
          const r = Math.hypot(x, y - 0.56, z + 0.06);
          return mixRgb(cQuillDark, cQuillTip, smooth01(0.46, 0.62, r));
        }
      }
    );
    mk(quillCloakGeo, vcMat, 0, 0, 0, body, true, true);

    // 主廚紅領巾
    const scarf = mk(new THREE.TorusGeometry(0.33, 0.052, 10, 24), charToon(0xe65349), 0, 0.77, 0.19, body, true, false);
    scarf.rotation.x = Math.PI/2 + 0.16;
    mk(new THREE.ConeGeometry(0.065, 0.16, 10), charToon(0xe65349), 0.08, 0.68, 0.50, body, false, false).rotation.z = 0.25;

    head.position.set(0, 0.91, 0.23);
    const hhHeadGeo = sculptGeometry(
      (x, y, z) => {
        const ax = Math.abs(x);
        const face = sdEllipsoid(x, y, z, 0, 0, 0, 0.37, 0.33, 0.35);
        const snout = sdTaperedCapsule(x, y, z, 0, -0.03, 0.18, 0, -0.04, 0.38, 0.18, 0.075);
        const ear = sdEllipsoid(ax, y, z, 0.30, 0.16, -0.02, 0.10, 0.11, 0.06);
        const hood = smax(sdEllipsoid(x, y, z, 0, 0.06, -0.08, 0.41, 0.37, 0.36), -(z - 0.06), 0.06);
        return smin(smin(smin(face, snout, 0.10), ear, 0.05), hood, 0.05);
      },
      {
        min: [-0.48, -0.38, -0.50], max: [0.48, 0.48, 0.50], res: [28, 26, 28],
        colorFn: (x, y, z) => {
          const isHood = 1 - smooth01(-0.04, 0.10, z);
          const blush = (1 - smooth01(0, 0.11, Math.hypot(Math.abs(x) - 0.21, y + 0.08))) * smooth01(0.14, 0.30, z) * 0.55;
          return mixRgb(mixRgb(rgbLin(cMainHex), blush ? cBlushLin : rgbLin(cMainHex), blush), cQuillDark, isHood * 0.94);
        }
      }
    );
    mk(hhHeadGeo, vcMat, 0, 0, 0, head, true, true);
    mk(new THREE.SphereGeometry(0.052, 14, 12), charToon(npc.colors.nose || 0x3d2820), 0, -0.038, 0.455, head, false, false);

    // 料理主廚招牌白色蓬蓬高帽 (Chef Toque)
    const toque = new THREE.Group();
    toque.position.set(0, 0.31, -0.03);
    toque.rotation.x = -0.10;
    head.add(toque);
    mk(new THREE.CylinderGeometry(0.19, 0.21, 0.14, 18), white, 0, 0.05, 0, toque, true, true);
    const puffGeo = sculptGeometry(
      (x, y, z) => {
        let d = sdEllipsoid(x, y, z, 0, 0.18, 0, 0.24, 0.14, 0.24);
        for(let a = 0; a < 5; a++){
          const ang = (a / 5) * Math.PI * 2;
          d = smin(d, sdSphere(x, y, z, Math.cos(ang)*0.11, 0.20, Math.sin(ang)*0.11, 0.125), 0.07);
        }
        return d;
      },
      { min: [-0.32, 0.02, -0.32], max: [0.32, 0.38, 0.32], res: [20, 18, 20] }
    );
    mk(puffGeo, white, 0, 0, 0, toque, true, true);

  } else if(npc.species === 'frog'){
    // 🐸 呱呱：修復舊版肚皮顏色缺失 Bug！吉卜力風圓潤翡翠樹蛙 + 檸檬奶霜肚皮 + 凸起圓眼窩 + 荷葉編織草帽！
    const frogBodyGeo = sculptGeometry(
      (x, y, z) => smin(
        sdEllipsoid(x, y, z, 0, 0.45, 0, 0.53, 0.38, 0.48),
        sdEllipsoid(x, y, z, 0, 0.68, 0.04, 0.43, 0.24, 0.39),
        0.16
      ),
      {
        min: [-0.64, 0.04, -0.58], max: [0.64, 0.98, 0.58], res: [28, 26, 28],
        colorFn: (x, y, z) => {
          const belly = smooth01(0.04, 0.32, z) * (1 - smooth01(0.22, 0.44, Math.abs(x))) * smooth01(0.14, 0.42, y);
          return mixRgb(cMainLin, cSubLin, belly * 0.95);
        }
      }
    );
    mk(frogBodyGeo, vcMat, 0, 0, 0, body, true, true);

    [-1, 1].forEach(s => {
      const arm = mk(new THREE.CapsuleGeometry(0.082, 0.18, 8, 12), cMain, s*0.46, 0.52, 0.14, body, true, true);
      arm.rotation.z = -s * 0.36; arm.rotation.x = 0.42;
    });

    head.position.set(0, 0.86, 0.12);
    const cCheek = rgbLin(npc.colors.cheek || 0xff9494);
    const frogHeadGeo = sculptGeometry(
      (x, y, z) => {
        const ax = Math.abs(x);
        const wideHead = sdEllipsoid(x, y, z, 0, -0.02, 0.02, 0.47, 0.30, 0.39);
        const eyeDome  = sdSphere(ax, y, z, 0.21, 0.21, 0.12, 0.155);
        const jaw      = sdEllipsoid(x, y, z, 0, -0.12, 0.14, 0.40, 0.16, 0.32);
        return smin(smin(wideHead, eyeDome, 0.09), jaw, 0.10);
      },
      {
        min: [-0.58, -0.34, -0.45], max: [0.58, 0.44, 0.50], res: [30, 26, 28],
        colorFn: (x, y, z) => {
          const throat = smooth01(0.12, 0.34, z) * (1 - smooth01(-0.04, 0.06, y));
          const cheek = (1 - smooth01(0, 0.13, Math.hypot(Math.abs(x) - 0.31, y + 0.06))) * smooth01(0.14, 0.32, z) * 0.65;
          return mixRgb(mixRgb(cMainLin, cSubLin, throat * 0.92), cCheek, cheek);
        }
      }
    );
    mk(frogHeadGeo, vcMat, 0, 0, 0, head, true, true);

    // 呱呱寬幅微笑嘴線
    const smile = mk(new THREE.TorusGeometry(0.20, 0.013, 8, 22, Math.PI * 0.68), dark, 0, -0.03, 0.25, head, false, false);
    smile.rotation.x = Math.PI * 0.52;
    smile.rotation.z = Math.PI * 0.16;

    // 溪谷編織小草帽 + 水藍緞帶
    const hat = new THREE.Group();
    hat.position.set(0, 0.28, -0.05);
    hat.rotation.x = -0.16;
    head.add(hat);
    mk(new THREE.CylinderGeometry(0.39, 0.42, 0.038, 24), charToon(0xe8c972), 0, 0, 0, hat, true, true);
    mk(new THREE.CylinderGeometry(0.20, 0.24, 0.13, 20), charToon(0xe8c972), 0, 0.075, 0, hat, true, true);
    mk(new THREE.CylinderGeometry(0.232, 0.245, 0.036, 20), charToon(0x4ea3d8), 0, 0.032, 0, hat, false, false);
  }

  // 高解析清透雙眼貼合臉部曲面
  const eyeTex = npc.species === 'squirrel' ? npcEyeTexAmber : npc.species === 'frog' ? npcEyeTexForest : npcEyeTexDefault;
  const npcEyeMat = new THREE.MeshBasicMaterial({ map: eyeTex, transparent: true, depthWrite: false });
  const npcEyeGeo = new THREE.PlaneGeometry(0.175, 0.185, 6, 6);
  {
    const p = npcEyeGeo.attributes.position;
    for(let i = 0; i < p.count; i++){
      const ex = p.getX(i), ey = p.getY(i);
      p.setZ(i, -(ex*ex + ey*ey) * 0.7);
    }
    npcEyeGeo.computeVertexNormals();
  }

  [-1, 1].forEach(s => {
    const eg = new THREE.Group();
    const ex = npc.species === 'frog' ? 0.21 : npc.species === 'hedgehog' ? 0.165 : 0.18;
    const ey = npc.species === 'frog' ? 0.215 : 0.035;
    const ez = npc.species === 'frog' ? 0.268 : npc.species === 'rabbit' ? 0.382 : npc.species === 'bird' ? 0.365 : 0.355;
    eg.position.set(s * ex, ey, ez);
    eg.rotation.y = s * (npc.species === 'frog' ? 0.18 : 0.28);
    head.add(eg);
    const em = new THREE.Mesh(npcEyeGeo, npcEyeMat);
    if(s === 1) em.scale.x = -1;
    eg.add(em);
    eyes.push(eg);
  });

  addContactShadow(root, 0.76, 0.04);
  root.userData = {body, head, eyes, legs, wings, ears, tailPivot};
  return root;
}

const npcInstances = [];
const npcTagsContainer = $('npcTags');

NPCS.forEach((n)=>{
  const mesh = makeNpcMesh(n);
  const startX = n.home.x, startZ = n.home.z;
  mesh.position.set(startX, groundH(startX,startZ), startZ);
  scene.add(mesh);

  const tagEl = document.createElement('div');
  tagEl.className = 'npc-tag';
  npcTagsContainer.appendChild(tagEl);

  npcInstances.push({
    data: n,
    mesh,
    tagEl,
    pos: new THREE.Vector3(startX, groundH(startX,startZ), startZ),
    targetPos: new THREE.Vector3(startX, 0, startZ),
    yaw: rand()*6.28,
    headYaw: 0,
    state: 'wander',
    timer: 2 + rand()*4,
    phase: rand()*6.28
  });
});

let activeNpc = null;
let twTimer = null;
let twFullText = '';

function updateNpcs(dt, t){
  const isLateNight = (state.h < 0.21 || state.h >= 0.88);
  const lowQ = state.quality === 'low';

  for(const inst of npcInstances){
    const n = inst.data;
    const u = inst.mesh.userData;
    const distToPlayer = Math.hypot(player.pos.x - inst.pos.x, player.pos.z - inst.pos.z);

    if(activeNpc && activeNpc.data.id === n.id){
      inst.state = 'talk';
    } else if(isLateNight && n.id !== 'frog'){
      const dx = n.sleepSpot.x - inst.pos.x, dz = n.sleepSpot.z - inst.pos.z;
      if(Math.hypot(dx, dz) > 0.6){
        inst.state = 'wander';
        inst.targetPos.set(n.sleepSpot.x, 0, n.sleepSpot.z);
      } else {
        inst.state = 'sleep';
      }
    } else {
      if(inst.state === 'talk' || inst.state === 'sleep'){
        inst.state = 'sit';
        inst.timer = 2 + rand()*3;
      }
      inst.timer -= dt;
      if(inst.timer <= 0){
        if(inst.state === 'wander'){
          inst.state = 'sit';
          inst.timer = 3.5 + rand()*4.5;
        } else {
          inst.state = 'wander';
          inst.timer = 4.5 + rand()*5.0;
          if(n.indoorSpot && rand() < 0.45){
            inst.targetPos.set(
              n.indoorSpot.x + (rand()-0.5)*1.6,
              0,
              n.indoorSpot.z + (rand()-0.5)*1.6
            );
          } else {
            for(let tr=0; tr<8; tr++){
              const a = rand()*Math.PI*2, r = rand()*n.roamRadius;
              const tx = n.home.x + Math.cos(a)*r, tz = n.home.z + Math.sin(a)*r;
              if(Math.hypot(tx,tz)<32){
                inst.targetPos.set(tx, 0, tz);
                break;
              }
            }
          }
        }
      }
    }

    let walkAmt = 0;
    if(inst.state === 'wander'){
      const dx = inst.targetPos.x - inst.pos.x, dz = inst.targetPos.z - inst.pos.z;
      const d = Math.hypot(dx, dz);
      if(d > 0.25){
        const sp = 1.75;
        inst.pos.x += (dx/d)*sp*dt;
        inst.pos.z += (dz/d)*sp*dt;
        for(const c of colliders){
          const cdx = inst.pos.x - c.x, cdz = inst.pos.z - c.z, cd = Math.hypot(cdx, cdz), cm = c.r + 0.36;
          if(cd < cm && cd > 0.0001){ inst.pos.x = c.x + (cdx/cd)*cm; inst.pos.z = c.z + (cdz/cd)*cm; }
        }
        const ty = Math.atan2(dx, dz);
        let df = ty - inst.yaw; df = Math.atan2(Math.sin(df), Math.cos(df));
        inst.yaw += df * Math.min(1, dt*7);
        inst.phase += dt*7.8;
        walkAmt = 1;
        u.body.position.y = Math.abs(Math.sin(inst.phase))*0.075;
        u.body.rotation.z = Math.sin(inst.phase)*0.07;
      } else {
        inst.state = 'sit';
        inst.timer = 3 + rand()*3;
      }
      u.eyes.forEach(e=>e.scale.y = (t + inst.phase)%3.8 < 0.12 ? 0.12 : 1);
    } else if(inst.state === 'sit'){
      u.body.position.y = -0.04 + Math.sin(t*2 + inst.phase)*0.015;
      u.body.rotation.z = Math.sin(t*1.2 + inst.phase)*0.025;
      u.eyes.forEach(e=>e.scale.y = (t + inst.phase)%3.8 < 0.12 ? 0.12 : 1);
    } else if(inst.state === 'sleep'){
      u.body.position.y = -0.09 + Math.sin(t*1.4 + inst.phase)*0.02;
      u.body.rotation.z = 0.08;
      u.eyes.forEach(e=>e.scale.y = 0.10);
    } else if(inst.state === 'talk'){
      const ty = Math.atan2(player.pos.x - inst.pos.x, player.pos.z - inst.pos.z);
      let df = ty - inst.yaw; df = Math.atan2(Math.sin(df), Math.cos(df));
      inst.yaw += df * Math.min(1, dt*10);
      u.body.position.y = Math.abs(Math.sin(t*5))*0.038;
      u.body.rotation.z = Math.sin(t*3)*0.038;
      u.eyes.forEach(e=>e.scale.y = 1);
    }

    // 踏步小短腿、拍動翅膀、晃動長耳與蓬鬆松鼠尾巴次級動態
    if(u.legs){
      u.legs.forEach((fg, li) => {
        fg.rotation.x = walkAmt > 0
          ? Math.sin(inst.phase + (li ? Math.PI : 0)) * 0.58
          : (inst.state === 'sit' || inst.state === 'sleep' ? -0.35 : 0);
      });
    }
    if(u.wings && u.wings.length === 2){
      const flap = inst.state === 'talk' ? Math.abs(Math.sin(t*9))*0.38 : Math.sin(t*3.2 + inst.phase)*0.08 + walkAmt*Math.abs(Math.sin(inst.phase))*0.18;
      u.wings[0].rotation.z =  0.14 + flap;
      u.wings[1].rotation.z = -0.14 - flap;
    }
    if(u.ears && u.ears.length === 2){
      const bounce = walkAmt * Math.sin(inst.phase * 2) * 0.10 + Math.sin(t*1.8 + inst.phase) * 0.035;
      u.ears[0].rotation.x = -0.06 + bounce;
      u.ears[1].rotation.x =  0.08 - bounce;
    }
    if(u.tailPivot){
      u.tailPivot.rotation.y = Math.sin(t*2.4 + inst.phase) * 0.16 + walkAmt * Math.sin(inst.phase) * 0.14;
      u.tailPivot.rotation.x = Math.sin(t*1.9 + inst.phase) * 0.06;
    }

    // 主角靠近時（< 5.2m 且未睡覺），夥伴會自然轉頭望向芝麻微笑打招呼！
    let targetHeadYaw = 0;
    if(distToPlayer < 5.2 && inst.state !== 'sleep'){
      const lookYaw = Math.atan2(player.pos.x - inst.pos.x, player.pos.z - inst.pos.z);
      let rel = lookYaw - inst.yaw;
      rel = Math.atan2(Math.sin(rel), Math.cos(rel));
      if(Math.abs(rel) < 1.35) targetHeadYaw = clamp(rel * 0.65, -0.62, 0.62);
    }
    inst.headYaw += (targetHeadYaw - inst.headYaw) * Math.min(1, dt * 6);
    u.head.rotation.y = inst.headYaw;
    u.head.rotation.z = Math.sin(t*1.4 + inst.phase) * 0.035;

    inst.pos.y = getWalkableFloorY(inst.pos.x, inst.pos.z);
    inst.mesh.position.copy(inst.pos);
    inst.mesh.rotation.y = inst.yaw;

    const maxTagDist = lowQ ? 15 : 22;
    if(distToPlayer < maxTagDist && (!activeNpc || activeNpc.data.id !== n.id)){
      const v = inst.pos.clone(); v.y += 1.68; v.project(camera);
      if(v.z < 1 && v.z > -1){
        const loc = npcLocale(n);
        const st = state.npcData[n.id];
        const hasQuestItem = !st.questDone && inv[n.quest.want] > 0;
        let label = `${n.icon} ${loc.name}`;
        if(n.id === 'hedgehog') label += state.lang==='en' ? ' (Chef)' : ' (料理主廚)';
        if(inst.state === 'sleep') label += ` ${tStr('sleepTag')}`;
        else if(hasQuestItem) label += ` 🌟`;
        inst.tagEl.textContent = label;
        inst.tagEl.style.left = ((v.x*0.5+0.5)*innerWidth)+'px';
        inst.tagEl.style.top = ((-v.y*0.5+0.5)*innerHeight)+'px';
        inst.tagEl.style.display = 'block';
      } else {
        inst.tagEl.style.display = 'none';
      }
    } else {
      inst.tagEl.style.display = 'none';
    }
  }

  for(const pm of poiMarkers){
    const d = Math.hypot(player.pos.x - pm.pos.x, player.pos.z - pm.pos.z);
    if(d < 34 && !anyPanelOpen()){
      const v = pm.pos.clone().project(camera);
      if(v.z < 1 && v.z > -1){
        const rawLabel = tStr(pm.keyStr);
        if(pm.lastLabel !== rawLabel){
          pm.lastLabel = rawLabel;
          const spIdx = rawLabel.indexOf(' ');
          if(spIdx > 0){
            const ico = rawLabel.slice(0, spIdx);
            const nm  = rawLabel.slice(spIdx + 1);
            pm.el.innerHTML = `<span class="poi-ico">${ico}</span><span>${nm}</span>`;
          } else {
            pm.el.innerHTML = `<span>${rawLabel}</span>`;
          }
        }
        pm.el.style.left = ((v.x*0.5+0.5)*innerWidth)+'px';
        pm.el.style.top = ((-v.y*0.5+0.5)*innerHeight)+'px';
        pm.el.style.display = 'inline-flex';
      } else {
        pm.el.style.display = 'none';
      }
    } else {
      pm.el.style.display = 'none';
    }
  }
}
