/* ============ 18. afield 風格：柔弧立體草海（M4：5 段弧尖細草葉 + 葉脈立體法線與逆光金邊）+ 蒲公英小傘絨毛 ============ */
function createGrassTuftGeo(){
  const segs = 4;
  const pos = [], nrm = [], uv = [], idx = [];
  let vertOffset = 0;

  // 每簇 3 片不同高度與自然垂弧的纖細草葉（24 三角面/簇，兼顧柔弧尖端與 60FPS 高效能）
  const blades = [
    { angle: -0.15, w0: 0.118, h: 0.85, lean: 0.22 },
    { angle:  1.15, w0: 0.125, h: 1.03, lean: 0.27 },
    { angle:  2.22, w0: 0.114, h: 0.82, lean: 0.21 },
  ];

  for(let b = 0; b < blades.length; b++){
    const { angle, w0, h, lean } = blades[b];
    const cosA = Math.cos(angle), sinA = Math.sin(angle);
    const fnx = -sinA, fnz = cosA;

    for(let i = 0; i <= segs; i++){
      const v = i / segs;
      // 柔和弧形收尖至葉頂，消除舊版方頭寬紙條感
      const w = w0 * Math.pow(1.0 - v * 0.94, 0.78);
      const y = v * h * (1.0 - v * v * 0.06);
      const curve = Math.pow(v, 1.85) * lean;

      const lx1 = -w * cosA - curve * sinA;
      const lz1 = -w * sinA + curve * cosA;
      const lx2 =  w * cosA - curve * sinA;
      const lz2 =  w * sinA + curve * cosA;

      pos.push(lx1, y, lz1,  lx2, y, lz2);
      // 左右葉緣法線微向外拱，讓單片草葉擁有圓潤立體光澤
      const n1x = fnx - cosA * 0.42, n1z = fnz - sinA * 0.42;
      const n2x = fnx + cosA * 0.42, n2z = fnz + sinA * 0.42;
      const l1 = Math.hypot(n1x, 0.55, n1z), l2 = Math.hypot(n2x, 0.55, n2z);
      nrm.push(n1x/l1, 0.55/l1, n1z/l1,  n2x/l2, 0.55/l2, n2z/l2);
      uv.push(0, v,  1, v);

      if(i < segs){
        const k = vertOffset + i*2;
        idx.push(k, k+1, k+2,  k+1, k+3, k+2);
      }
    }
    vertOffset += (segs + 1) * 2;
  }

  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos,3));
  g.setAttribute('normal', new THREE.Float32BufferAttribute(nrm,3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv,2));
  g.setIndex(idx);
  return g;
}

const grassUniforms = {
  uTime: {value: 0},
  uPlayer: {value: new THREE.Vector3(-1,0,5)},
  uPlayerPrev: {value: new THREE.Vector3(-1,0,5)},
  uPointer: {value: new THREE.Vector3(999,0,999)},
  uPointerPrev: {value: new THREE.Vector3(999,0,999)},
  uGust: {value: new THREE.Vector4(0, 0, -20, 1.0)},
  uBaseCol: {value: new THREE.Color(0x2f6827)},
  uMidCol: {value: new THREE.Color(0x5eb03f)},
  uTipCol: {value: new THREE.Color(0xb8dc58)},
  uSunCol: {value: new THREE.Color(0xffe8a0)},
  uDayFactor: {value: 1.0}
};

const grassMat = new THREE.ShaderMaterial({
  side: THREE.DoubleSide,
  uniforms: grassUniforms,
  vertexShader: `
    uniform float uTime;
    uniform vec3 uPlayer;
    uniform vec3 uPlayerPrev;
    uniform vec3 uPointer;
    uniform vec3 uPointerPrev;
    uniform vec4 uGust;
    varying float vH;
    varying float vU;
    varying float vWave;
    varying float vShade;
    varying float vRib;

    void main(){
      vH = uv.y;
      vU = uv.x;
      vec4 worldBase = instanceMatrix * vec4(0.0, 0.0, 0.0, 1.0);
      vec2 wp = worldBase.xz;

      vShade = fract(sin(dot(wp, vec2(12.9898, 78.233))) * 43758.5453);
      vec3 worldN = normalize(mat3(instanceMatrix) * normal);
      vRib = clamp(dot(worldN, normalize(vec3(0.42, 0.82, 0.38))) * 0.5 + 0.5, 0.0, 1.0);

      float w1 = sin(wp.x*0.20 + wp.y*0.15 - uTime*2.3);
      float w2 = cos(wp.x*0.12 - wp.y*0.24 - uTime*1.6);
      float breeze = sin(wp.x*0.35 + wp.y*0.35 - uTime*3.2) * 0.5 + 0.5;
      float gustWave = smoothstep(-0.2, 0.95, w1*0.6 + w2*0.4);
      vec2 windOffset = vec2(w1*0.26 + gustWave*0.22, w2*0.18 + gustWave*0.14);

      float gAge = uTime - uGust.z;
      if(gAge > 0.0 && gAge < 3.2){
        vec2 gd = wp - uGust.xy;
        float dist = length(gd);
        float radius = gAge * 11.0;
        float ring = exp(-pow(dist - radius, 2.0) * 0.22) * (1.0 - gAge/3.2) * uGust.w;
        vec2 dir = dist > 0.01 ? gd/dist : vec2(1.0, 0.0);
        windOffset += dir * ring * 0.78;
        gustWave += ring * 1.25;
      }

      vec2 push = vec2(0.0);
      vec2 dp = wp - uPlayer.xz;
      float dPlayer = length(dp);
      if(dPlayer < 2.35 && dPlayer > 0.001){
        float f = pow(1.0 - dPlayer/2.35, 1.5);
        push += (dp / dPlayer) * f * 0.92;
      }
      vec2 dp2 = wp - uPlayerPrev.xz;
      float dPlayer2 = length(dp2);
      if(dPlayer2 < 2.0 && dPlayer2 > 0.001){
        float f = pow(1.0 - dPlayer2/2.0, 1.6);
        push += (dp2 / dPlayer2) * f * 0.48;
      }
      vec2 dm = wp - uPointer.xz;
      float dMouse = length(dm);
      if(dMouse < 2.75 && dMouse > 0.001){
        float f = pow(1.0 - dMouse/2.75, 1.4);
        push += (dm / dMouse) * f * 0.88;
      }
      vec2 dm2 = wp - uPointerPrev.xz;
      float dMouse2 = length(dm2);
      if(dMouse2 < 2.2 && dMouse2 > 0.001){
        float f = pow(1.0 - dMouse2/2.2, 1.5);
        push += (dm2 / dMouse2) * f * 0.45;
      }

      float pushLen = length(push);
      if(pushLen > 1.05) push = (push / pushLen) * 1.05;

      vWave = clamp(gustWave + breeze*0.25, 0.0, 1.6);

      vec4 wpVert = instanceMatrix * vec4(position, 1.0);
      float bend = vH * vH;
      wpVert.xz += (windOffset + push) * bend;
      wpVert.y -= clamp(length(windOffset + push) * 0.34, 0.0, 0.52) * bend;

      gl_Position = projectionMatrix * viewMatrix * wpVert;
    }
  `,
  fragmentShader: `
    uniform vec3 uBaseCol;
    uniform vec3 uMidCol;
    uniform vec3 uTipCol;
    uniform vec3 uSunCol;
    uniform float uDayFactor;
    varying float vH;
    varying float vU;
    varying float vWave;
    varying float vShade;
    varying float vRib;

    void main(){
      vec3 coolVar = mix(uMidCol, vec3(0.31, 0.65, 0.30), (1.0 - vShade) * 0.30);
      vec3 mid = mix(coolVar, uTipCol, vShade * 0.38);
      vec3 c = mix(uBaseCol * 0.84, mid, smoothstep(0.0, 0.52, vH));
      c = mix(c, uTipCol, smoothstep(0.42, 1.0, vH));
      // 葉脈中心微亮立體感與風浪陽光透射金邊
      float centerLine = 1.0 - abs(vU - 0.5) * 2.0;
      c *= (0.91 + 0.13 * vRib + 0.05 * centerLine * vH);
      c += uSunCol * ((vWave * 0.12 + 0.04 * vRib) * vH * vH);
      c *= (0.45 + 0.48 * uDayFactor);
      gl_FragColor = vec4(c, 1.0);
      #include <colorspace_fragment>
    }
  `
});

// 30,000 簇長草（共 90,000 片草葉）：覆蓋擴大後的整座浮島，並嚴格排除石頭小路與室內建築地板！
const NG_HIGH = 30000, NG_LOW = isMobileDevice ? 8000 : 12000;
const grassMesh = new THREE.InstancedMesh(createGrassTuftGeo(), grassMat, NG_HIGH);
grassMesh.frustumCulled = false;
{
  const dummy = new THREE.Object3D();
  for(let i=0;i<NG_HIGH;i++){
    let x,z,tr=0;
    do{
      const maxR = (i < 11000) ? 26.0 : 56.5;
      [x,z] = randPoint(maxR);
      tr++;
    }while(
      (riverDist(x,z) < RIVER_W*1.42 ||
       pathDist(x,z) < 1.45 ||
       Math.hypot(x+18, z+9) < 3.8 ||
       Math.hypot(x-24, z+12) < 3.8 ||
       Math.hypot(x-7, z-19) < 3.6) && tr < 25
    );
    const y = groundH(x,z);
    dummy.position.set(x, y-0.03, z);
    dummy.rotation.set(0, rand()*Math.PI*2, 0);
    const sc = 0.84 + rand()*0.72;
    dummy.scale.set(sc, sc*(0.88+rand()*0.48), sc);
    dummy.updateMatrix();
    grassMesh.setMatrixAt(i, dummy.matrix);
  }
  grassMesh.instanceMatrix.needsUpdate = true;
  scene.add(grassMesh);
}

function triggerGust(x, z, strength=1.2){
  const tNow = clock ? clock.elapsedTime : 0;
  grassUniforms.uGust.value.set(x, z, tNow, strength);
  windRingMesh.position.set(x, groundH(x,z)+0.15, z);
  windRingAge = 0;
}

// 立體多瓣野花簇（擴增至 180 簇遍佈全島）
{
  const fCols = [0xffa6c9, 0xffe47a, 0xffffff, 0xcab8ff, 0xffb878];
  const stemMat = toon(0x5fa045);
  const centerMat = toon(0xffcf3d);
  for(let i=0;i<180;i++){
    let x,z,tr=0; do{ [x,z]=randPoint(54.5); tr++; }while(!free(x,z,-0.2) && tr<20);
    const g = new THREE.Group();
    const y = groundH(x,z);
    g.position.set(x,y,z);
    const h = 0.34 + rand()*0.18;
    mk(new THREE.CylinderGeometry(0.018,0.022,h,5), stemMat, 0,h/2,0, g, false);
    const pMat = toon(fCols[i%5]);
    for(let p=0;p<5;p++){
      const a = (p/5)*Math.PI*2;
      const pm = mk(G.ball, pMat, Math.cos(a)*0.095, h, Math.sin(a)*0.095, g, false);
      pm.scale.set(0.075, 0.032, 0.075);
    }
    mk(G.ball, centerMat, 0, h+0.015, 0, g, false).scale.setScalar(0.055);
    g.rotation.set((rand()-0.5)*0.2, rand()*6.28, (rand()-0.5)*0.2);
    scene.add(g);
  }
}

// 立體毛絨蒲公英絨球與 3D 小傘絨毛種子粒子
const dandelions = [];
const dandelionSeeds = [];
{
  const puffCoreMat = toon(0xc8a86b);
  const puffHaloMat = new THREE.MeshBasicMaterial({color:0xffffff, transparent:true, opacity:0.58, depthWrite:false});
  const puffTipMat  = new THREE.MeshBasicMaterial({color:0xffffff});
  const stemMat = toon(0x6eb854);

  function makeDandelionHead(){
    const hg = new THREE.Group();
    mk(new THREE.SphereGeometry(0.06, 8, 6), puffCoreMat, 0,0,0, hg, false);
    const halo = new THREE.Mesh(new THREE.IcosahedronGeometry(0.24, 2), puffHaloMat);
    hg.add(halo);
    const dirs = [
      [1,0,0],[-1,0,0],[0,1,0],[0,-1,0],[0,0,1],[0,0,-1],
      [0.7,0.7,0],[-0.7,0.7,0],[0.7,-0.7,0],[-0.7,-0.7,0],
      [0.7,0,0.7],[-0.7,0,0.7],[0.7,0,-0.7],[-0.7,0,-0.7],
      [0,0.7,0.7],[0,-0.7,0.7],[0,0.7,-0.7],[0,-0.7,-0.7],
      [0.57,0.57,0.57],[-0.57,0.57,-0.57]
    ];
    dirs.forEach(([dx,dy,dz])=>{
      const tip = new THREE.Mesh(new THREE.OctahedronGeometry(0.042, 0), puffTipMat);
      tip.position.set(dx*0.23, dy*0.23, dz*0.23);
      hg.add(tip);
    });
    return hg;
  }

  function makeParachuteSeed(){
    const sg = new THREE.Group();
    const stalk = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.012, 0.18, 4), puffTipMat);
    stalk.position.y = -0.06;
    const umbrella = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.08, 6, 1, true), puffHaloMat.clone());
    umbrella.rotation.x = Math.PI;
    umbrella.position.y = 0.04;
    const dot = new THREE.Mesh(new THREE.SphereGeometry(0.032, 6, 6), puffTipMat);
    dot.position.y = 0.06;
    sg.add(stalk, umbrella, dot);
    return sg;
  }

  for(let i=0;i<56;i++){
    let x,z,tr=0;
    do{
      const r = (i < 22) ? 22 : 52;
      [x,z]=randPoint(r); tr++;
    }while(!free(x,z,0.3) && tr<25);
    const g = new THREE.Group();
    const y = groundH(x,z);
    g.position.set(x,y,z);
    mk(new THREE.CylinderGeometry(0.022,0.03,0.68,6), stemMat, 0,0.34,0, g, false);
    const head = makeDandelionHead();
    head.position.set(0,0.70,0);
    g.add(head);
    scene.add(g);
    dandelions.push({g, head, x, z, y, cooldown:0});
  }

  for(let i=0;i<75;i++){
    const m = makeParachuteSeed();
    m.visible = false;
    scene.add(m);
    dandelionSeeds.push({m, active:false, t:0, pos:new THREE.Vector3(), vel:new THREE.Vector3()});
  }
}

function burstDandelion(d, playSfx=true){
  if(d.cooldown > 0) return;
  d.cooldown = 6.5;
  d.head.scale.setScalar(0.28);
  if(playSfx) sfx.dandelion();
  let spawned = 0;
  for(const s of dandelionSeeds){
    if(s.active) continue;
    s.active = true; s.t = 0; s.m.visible = true;
    s.m.scale.setScalar(1.1 + Math.random()*0.4);
    s.pos.set(d.x + (Math.random()-0.5)*0.35, d.y + 0.72, d.z + (Math.random()-0.5)*0.35);
    s.vel.set(0.9 + Math.random()*1.4, 0.55 + Math.random()*0.85, (Math.random()-0.5)*1.3);
    if(++spawned >= 12) break;
  }
}

let ambientSeedTimer = 1.5;
function updateDandelions(dt, t){
  const px = grassUniforms.uPointer.value.x, pz = grassUniforms.uPointer.value.z;
  const gustX = grassUniforms.uGust.value.x, gustZ = grassUniforms.uGust.value.y;
  const gAge = t - grassUniforms.uGust.value.z;
  const gustR = (gAge > 0 && gAge < 2.8) ? gAge * 11.0 : -10;

  ambientSeedTimer -= dt;
  if(ambientSeedTimer <= 0){
    ambientSeedTimer = 2.8 + Math.random()*2.5;
    const nearD = dandelions.filter(d => d.cooldown <= 0 && Math.hypot(d.x - player.pos.x, d.z - player.pos.z) < 18);
    if(nearD.length > 0){
      burstDandelion(nearD[Math.floor(Math.random()*nearD.length)], false);
    }
  }

  for(const d of dandelions){
    if(d.cooldown > 0){
      d.cooldown -= dt;
      const recover = clamp(1.0 - d.cooldown/6.5, 0.28, 1.0);
      d.head.scale.setScalar(recover);
    }
    d.g.rotation.z = Math.sin(t*2.2 + d.x)*0.11;
    const distCat = Math.hypot(player.pos.x - d.x, player.pos.z - d.z);
    const distPtr = Math.hypot(px - d.x, pz - d.z);
    const distGust = Math.abs(Math.hypot(gustX - d.x, gustZ - d.z) - gustR);
    if(distCat < 1.85 || distPtr < 2.1 || (gustR > 0 && distGust < 1.8)){
      burstDandelion(d, distCat < 1.85 || distPtr < 2.1);
    }
  }
  for(const s of dandelionSeeds){
    if(!s.active) continue;
    s.t += dt / 4.2;
    if(s.t >= 1){ s.active = false; s.m.visible = false; continue; }
    s.pos.x += (s.vel.x + Math.sin(t*2.4 + s.t*5)*0.45)*dt;
    s.pos.y += (s.vel.y + Math.sin(t*3.1 + s.t*6)*0.18)*dt;
    s.pos.z += (s.vel.z + Math.cos(t*2.0 + s.t*4)*0.35)*dt;
    s.m.position.copy(s.pos);
    s.m.rotation.z = Math.sin(t*3.0 + s.t*8)*0.28;
    s.m.rotation.y += dt*2.2;
  }
}

const PETAL_N = 65;
const petals = [];
{
  const pCols = [0xffcad8, 0xffe4b5, 0xffffff, 0xd4f5b0];
  for(let i=0;i<PETAL_N;i++){
    const m = new THREE.Mesh(new THREE.PlaneGeometry(0.16,0.10), new THREE.MeshBasicMaterial({color:pCols[i%4], side:THREE.DoubleSide, transparent:true, opacity:0.86}));
    const [x,z] = randPoint(46);
    m.position.set(x, 1.2 + rand()*5.5, z);
    scene.add(m);
    petals.push({m, sp:0.55+rand()*0.65, ph:rand()*6.28});
  }
}
function updatePetals(dt, t){
  const maxP = state.quality==='high' ? PETAL_N : 24;
  petals.forEach((p, idx)=>{
    if(idx >= maxP){ p.m.visible = false; return; }
    p.m.visible = true;
    p.m.position.x += (0.65 + Math.sin(t + p.ph)*0.35)*dt;
    p.m.position.y -= p.sp * 0.42 * dt;
    p.m.position.z += Math.cos(t*0.8 + p.ph)*0.28*dt;
    p.m.rotation.x += dt*1.8;
    p.m.rotation.y += dt*2.2;
    if(p.m.position.y < groundH(p.m.position.x, p.m.position.z) + 0.1 || p.m.position.x > 52){
      const [nx,nz] = randPoint(44);
      p.m.position.set(nx - 5, 4.8 + Math.random()*3.2, nz);
    }
  });
}

function rockAt(x,z,s,hex){
  const r = mk(G.rock, toon(hex), x,groundH(x,z)+s*0.35,z);
  r.scale.set(s*(0.9+rand()*0.6), s*(0.6+rand()*0.5), s*(0.9+rand()*0.6)); r.rotation.y = rand()*6.28; return r;
}
for(let i=0;i<9;i++) rockAt(8+(rand()-0.5)*6, -48+(rand()-0.5)*4, 0.9+rand()*1.0, 0x8f8a9c);
for(let i=0;i<68;i++){
  const a = i/68*Math.PI*2 + (rand()-0.5)*0.08, r = 59.5+rand()*1.1;
  const x = Math.cos(a)*r, z = Math.sin(a)*r;
  if(riverDist(x,z) < 4.5) continue;
  rockAt(x,z,1.0+rand()*1.0,[0x8f8a9c,0x9c94a8,0x857f90][i%3]);
}
for(let i=0;i<14;i++){
  const a = rand()*6.283, r = 10+rand()*42; const x=Math.cos(a)*r, z=Math.sin(a)*r;
  if(free(x,z,0.6)){ rockAt(x,z,0.5+rand()*0.65,0x9a96a6); }
}
const pebbles = [];
for(let i=0;i<12;i++){
  const a = rand()*6.283, r = 28+rand()*28;
  const m = mk(G.rock, toon(0x7c7a92), Math.cos(a)*r, -28-rand()*14, Math.sin(a)*r);
  m.scale.setScalar(0.9+rand()*1.8); m.userData.by = m.position.y; m.userData.ph = rand()*6; pebbles.push(m);
}
