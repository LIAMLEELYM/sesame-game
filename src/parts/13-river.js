/* ============ 13. 晶透波光河流 Shader（M4：菲涅爾天空倒影 + 陽光碎鑽高光 + 雙層焦散 + 綿密瀑布水霧）與 3D 魚群 ============ */
const waterUniforms = {
  uTime: {value:0},
  uBase: {value:new THREE.Color(0x46b3de)},
  uShallow: {value:new THREE.Color(0x88ebdf)},
  uSkyCol: {value:new THREE.Color(0x9ec9eb)},
  uSunCol: {value:new THREE.Color(0xfff0cc)},
  uSunDir: {value:new THREE.Vector3(0.4, 0.8, 0.3)}
};
let fallInfo = null;
const riverFishList = [];
const waterWeeds = [];

function buildRiver(){
  const pts = RP.filter(p=>Math.hypot(p.x,p.z)<=60.6);
  const n = pts.length, pos=[], uv=[], idx=[]; let len=0;
  for(let i=0;i<n;i++){
    const a = pts[Math.max(i-1,0)], b = pts[Math.min(i+1,n-1)];
    let tx=b.x-a.x, tz=b.z-a.z; const l=Math.hypot(tx,tz)||1; tx/=l; tz/=l;
    const nx=-tz, nz=tx, hw=2.68;
    if(i>0) len += Math.hypot(pts[i].x-pts[i-1].x, pts[i].z-pts[i-1].z);
    pos.push(pts[i].x+nx*hw, WATER_Y, pts[i].z+nz*hw,  pts[i].x-nx*hw, WATER_Y, pts[i].z-nz*hw);
    uv.push(len,0, len,1);
    if(i<n-1){ const k=i*2; idx.push(k,k+1,k+2, k+1,k+3,k+2); }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos,3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv,2));
  g.setIndex(idx);

  const m = new THREE.ShaderMaterial({
    transparent:true, depthWrite:false, side:THREE.DoubleSide, uniforms:waterUniforms,
    vertexShader:`
      uniform float uTime;
      varying vec2 vUv;
      varying vec3 vWorldPos;
      void main(){
        vUv = uv;
        vec3 p = position;
        float wave = sin(uv.x * 1.9 - uTime * 2.6 + uv.y * 4.2) * 0.018 + cos(uv.x * 3.3 - uTime * 3.4 - uv.y * 5.0) * 0.009;
        p.y += wave;
        vec4 wp = modelMatrix * vec4(p, 1.0);
        vWorldPos = wp.xyz;
        gl_Position = projectionMatrix * viewMatrix * wp;
      }
    `,
    fragmentShader:`
      uniform float uTime;
      uniform vec3 uBase;
      uniform vec3 uShallow;
      uniform vec3 uSkyCol;
      uniform vec3 uSunCol;
      uniform vec3 uSunDir;
      varying vec2 vUv;
      varying vec3 vWorldPos;

      float causticPattern(vec2 uv){
        vec2 p = mod(uv * 6.28318, 6.28318) - 250.0;
        vec2 i = p;
        float c = 1.0;
        float inten = 0.005;
        for(int n=0; n<3; n++){
          float t = uTime * (1.0 - (3.0 / float(n+1)));
          i = p + vec2(cos(t - i.x) + sin(t + i.y), sin(t - i.y) + cos(t + i.x));
          c += 1.0 / length(vec2(p.x / (sin(i.x+t)/inten), p.y / (cos(i.y+t)/inten)));
        }
        c /= 3.0;
        c = 1.17 - pow(c, 1.4);
        return pow(abs(c), 8.0);
      }

      void main(){
        float across = abs(vUv.y - 0.5) * 2.0;
        vec2 flowUv1 = vec2(vUv.x * 0.22 - uTime * 0.38, vUv.y * 1.4 + sin(vUv.x * 0.5 - uTime)*0.08);
        vec2 flowUv2 = vec2(vUv.x * 0.34 - uTime * 0.55 + 0.37, vUv.y * 1.9 - cos(vUv.x * 0.4 - uTime*0.8)*0.06);

        float caust = clamp(causticPattern(flowUv1) * 0.65 + causticPattern(flowUv2) * 0.55, 0.0, 1.25);
        float streamLine = sin(vUv.y * 26.0 + sin(vUv.x * 1.2 - uTime * 3.2) * 2.2) * 0.5 + 0.5;
        float streamBand = smoothstep(0.78, 0.98, streamLine) * (1.0 - across * 0.7);

        // 程序化雙層漣漪微法線，產生真實天空菲涅爾反射與陽光碎鑽波光！
        float nX = sin(vUv.x * 5.2 - uTime * 3.6 + vUv.y * 11.0) * 0.11 + cos(vUv.x * 9.4 - uTime * 4.8 - vUv.y * 15.0) * 0.07;
        float nZ = cos(vUv.x * 4.6 - uTime * 3.1 - vUv.y * 9.5) * 0.11 + sin(vUv.x * 8.7 + uTime * 4.2 + vUv.y * 13.0) * 0.07;
        vec3 N = normalize(vec3(nX, 1.0, nZ));
        vec3 V = normalize(cameraPosition - vWorldPos);
        float fresnel = pow(1.0 - max(dot(N, V), 0.0), 3.2);
        vec3 H = normalize(normalize(uSunDir) + V);
        float spec = pow(max(dot(N, H), 0.0), 72.0) * 0.95 + pow(max(dot(N, H), 0.0), 18.0) * 0.14;

        float bankFoamNoise = sin(vUv.x * 3.8 - uTime * 2.8) * 0.055 + cos(vUv.x * 7.6 - uTime * 4.1) * 0.038;
        float shoreFoam = smoothstep(0.76 + bankFoamNoise, 0.96, across);
        float shallowMix = smoothstep(0.22, 0.88, across);

        vec3 deepEmerald = uBase * vec3(0.78, 0.96, 1.04);
        vec3 waterCol = mix(deepEmerald, uShallow, shallowMix * 0.68);
        waterCol = mix(waterCol, uSkyCol, clamp(fresnel * 0.55, 0.0, 0.52));
        waterCol += vec3(0.55, 0.90, 0.98) * caust * 0.38;
        waterCol += vec3(0.92, 0.97, 1.0) * streamBand * 0.22;
        waterCol += uSunCol * spec;
        waterCol = mix(waterCol, vec3(0.97, 0.99, 1.0), shoreFoam * 0.85);

        float alpha = mix(0.74, 0.93, max(shoreFoam, fresnel * 0.65)) * smoothstep(1.0, 0.93, across);
        gl_FragColor = vec4(waterCol, alpha);
        #include <colorspace_fragment>
      }`
  });
  const mesh = new THREE.Mesh(g,m); mesh.renderOrder = 2; scene.add(mesh);

  // 河床圓潤彩色鵝卵石
  const pebbleGeo = new THREE.SphereGeometry(0.18, 12, 10);
  const pebbleColors = [0x8b9eb0, 0xa89f91, 0x768c8e, 0xc4b8a6, 0x697a8c];
  const pebbleIM = new THREE.InstancedMesh(pebbleGeo, toon(0xffffff), 240);
  const pDummy = new THREE.Object3D();
  for(let i=0;i<240;i++){
    const pt = pts[Math.floor(rand() * (pts.length-4)) + 2];
    const ang = rand()*6.28;
    const off = (rand()-0.5)*3.4;
    const px = pt.x + Math.cos(ang)*off, pz = pt.z + Math.sin(ang)*off;
    const py = groundH(px, pz) + 0.02;
    pDummy.position.set(px, Math.min(py, WATER_Y - 0.18), pz);
    pDummy.rotation.set(rand()*3, rand()*6, rand()*3);
    pDummy.scale.set(0.7+rand()*1.1, 0.35+rand()*0.3, 0.6+rand()*0.9);
    pDummy.updateMatrix();
    pebbleIM.setMatrixAt(i, pDummy.matrix);
    pebbleIM.setColorAt(i, C(pebbleColors[i % pebbleColors.length]));
  }
  pebbleIM.instanceMatrix.needsUpdate = true;
  if(pebbleIM.instanceColor) pebbleIM.instanceColor.needsUpdate = true;
  scene.add(pebbleIM);

  // 水下隨水流擺動的翠綠水草簇
  const weedMat = toon(0x3ca370, {side:THREE.DoubleSide});
  for(let i=0;i<42;i++){
    const pt = pts[Math.floor(rand() * (pts.length-8)) + 4];
    const wg = new THREE.Group();
    const ox = (rand()-0.5)*2.4, oz = (rand()-0.5)*2.4;
    wg.position.set(pt.x + ox, BED + 0.05, pt.z + oz);
    for(let b=0;b<3;b++){
      const blade = new THREE.Mesh(new THREE.ConeGeometry(0.06, 0.42 + rand()*0.18, 7), weedMat);
      blade.position.set((b-1)*0.07, 0.2, 0);
      blade.rotation.z = (b-1)*0.18;
      wg.add(blade);
    }
    scene.add(wg);
    waterWeeds.push({g:wg, ph:rand()*6.28});
  }

  // 瀑布與綿密水霧（弧形飛瀑頂端水冠 + 多層白沫流絲）
  const E = pts[n-1], P = pts[n-2];
  let fx=E.x-P.x, fz=E.z-P.z; const fl=Math.hypot(fx,fz)||1; fx/=fl; fz/=fl;
  const fm = new THREE.ShaderMaterial({
    transparent:true, depthWrite:false, side:THREE.DoubleSide, uniforms:waterUniforms,
    vertexShader:`
      varying vec2 vUv;
      void main(){
        vUv = uv;
        vec3 p = position;
        // 瀑布頂端圓弧越過崖邊自然垂落
        float topCurve = smoothstep(0.86, 1.0, uv.y);
        p.z -= topCurve * topCurve * 0.65;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
      }`,
    fragmentShader:`
      uniform float uTime; uniform vec3 uBase; uniform vec3 uShallow; varying vec2 vUv;
      void main(){
        float s1 = sin(vUv.x*36.0 + sin(vUv.y*9.0 + uTime*3.2)*0.9)*0.5+0.5;
        float s2 = sin(vUv.x*64.0 - cos(vUv.y*14.0 + uTime*4.6)*0.7)*0.5+0.5;
        float streak = s1 * 0.62 + s2 * 0.38;
        float flow = fract(vUv.y*5.5 + uTime*2.3);
        float crestFoam = smoothstep(0.84, 0.99, vUv.y);
        float baseMist = smoothstep(0.24, 0.02, vUv.y);
        float edge = smoothstep(0.0, 0.14, vUv.x) * smoothstep(1.0, 0.86, vUv.x);
        float a = edge * smoothstep(0.0, 0.26, vUv.y) * (0.58 + 0.40 * streak);
        vec3 c = mix(uBase, uShallow, 0.45);
        c = mix(c, vec3(0.98, 0.99, 1.0), clamp(0.36 + 0.48 * streak * (0.5 + 0.5*sin(flow*6.283)) + crestFoam * 0.65 + baseMist * 0.5, 0.0, 1.0));
        gl_FragColor = vec4(c, a);
        #include <colorspace_fragment>
      }`
  });
  const fall = new THREE.Mesh(new THREE.PlaneGeometry(5.3, 28.5, 8, 18), fm);
  fall.position.set(E.x+fx*0.32, WATER_Y-14.1, E.z+fz*0.32);
  fall.rotation.y = Math.atan2(fx,fz); fall.renderOrder = 3; scene.add(fall);
  const mistMat = new THREE.MeshBasicMaterial({color:0xffffff, transparent:true, opacity:0.55, depthWrite:false});
  const mist = [];
  for(let i=0;i<10;i++){
    const s = new THREE.Mesh(new THREE.SphereGeometry(1.2, 16, 12), mistMat);
    const isTop = i >= 8;
    s.position.set(
      E.x + fx*(isTop ? 0.15 : 0.65) + (rand()-0.5)*2.8,
      isTop ? WATER_Y - 0.3 : (-27 + rand()*2.0),
      E.z + fz*(isTop ? 0.15 : 0.65) + (rand()-0.5)*2.8
    );
    s.userData.ph = rand()*6; s.userData.base = isTop ? (0.85 + rand()*0.45) : (1.7 + rand()*1.3);
    scene.add(s); mist.push(s);
  }
  fallInfo = {mist, E, fx, fz};
}
buildRiver();

// 建立 3D 河中游動小魚模型與游動 AI（支援鯽魚、河鱸魚、紅白金鯉魚，釣魚時會主動游向浮標咬鉤！）
function makeSwimmingFishMesh(speciesId){
  const g = new THREE.Group();
  const isKoi = speciesId === 'fish_koi';
  const isPerch = speciesId === 'fish_perch';
  const isSakura = speciesId === 'fish_sakura';
  const isMoon = speciesId === 'fish_moon';
  const bodyCol = isKoi ? 0xfff5e6 : isPerch ? 0x7bc96f : isSakura ? 0xffd6e6 : isMoon ? 0x82b4ff : 0xa8cbe6;
  const finCol  = isKoi ? 0xff6238 : isPerch ? 0xe0783c : isSakura ? 0xff7098 : isMoon ? 0xffe680 : 0x7ba3c4;
  const bodyMat = (isKoi || isMoon)
    ? new THREE.MeshToonMaterial({color:bodyCol, emissive:isMoon?0x3b82f6:0xff944d, emissiveIntensity:0.32, gradientMap:grad})
    : toon(bodyCol);
  const finMat = toon(finCol, {side:THREE.DoubleSide});

  // 流線型魚身
  const body = mk(new THREE.SphereGeometry(0.16, 12, 10), bodyMat, 0, 0, 0, g, false);
  body.scale.set(0.65, 0.78, 1.85);

  // 錦鯉紅斑或河鱸條紋
  if(isKoi){
    const spot1 = mk(new THREE.SphereGeometry(0.11, 8, 6), toon(0xff4d2e), 0, 0.05, 0.08, g, false);
    spot1.scale.set(0.7, 0.65, 1.1);
    const spot2 = mk(new THREE.SphereGeometry(0.09, 8, 6), toon(0xff9f2e), 0, 0.04, -0.14, g, false);
    spot2.scale.set(0.65, 0.6, 0.9);
  } else if(isPerch){
    [-0.1, 0.02, 0.14].forEach(zOff=>{
      const stripe = mk(new THREE.CylinderGeometry(0.09, 0.08, 0.18, 6), toon(0x3a7036), 0, 0.02, zOff, g, false);
      stripe.scale.set(1.12, 1.0, 0.28);
    });
  }

  // 背鰭與兩側胸鰭
  const dorsal = mk(new THREE.ConeGeometry(0.06, 0.22, 4), finMat, 0, 0.13, -0.04, g, false);
  dorsal.rotation.x = -0.55; dorsal.scale.x = 0.25;
  const pecL = mk(new THREE.ConeGeometry(0.05, 0.16, 4), finMat, 0.10, -0.03, 0.08, g, false);
  pecL.rotation.set(0.3, 0, -1.1); pecL.scale.z = 0.35;
  const pecR = mk(new THREE.ConeGeometry(0.05, 0.16, 4), finMat, -0.10, -0.03, 0.08, g, false);
  pecR.rotation.set(0.3, 0, 1.1); pecR.scale.z = 0.35;

  // 魚眼
  [-1, 1].forEach(s=>{
    mk(new THREE.SphereGeometry(0.026, 6, 6), new THREE.MeshBasicMaterial({color:0x1a1e24}), s*0.09, 0.03, 0.21, g, false);
  });

  // 可左右擺動的後段魚尾樞軸 (Tail Pivot)
  const tailPivot = new THREE.Group();
  tailPivot.position.set(0, 0, -0.25);
  g.add(tailPivot);
  const tailFin = mk(new THREE.ConeGeometry(0.14, 0.26, 4), finMat, 0, 0, -0.11, tailPivot, false);
  tailFin.rotation.x = -Math.PI/2;
  tailFin.scale.set(0.22, 1.0, 1.15);

  const sc = isKoi ? 1.28 : (isPerch ? 1.08 : 0.94);
  g.scale.setScalar(sc);
  g.userData = { tailPivot, pecL, pecR, speciesId, baseScale:sc };
  return g;
}

{
  const speciesPool = ['fish_crucian', 'fish_perch', 'fish_sakura', 'fish_koi', 'fish_moon'];
  for(let i=0;i<26;i++){
    const spId = speciesPool[i % speciesPool.length];
    const mesh = makeSwimmingFishMesh(spId);
    const u = 0.08 + (i / 26) * 0.82;
    scene.add(mesh);
    riverFishList.push({
      mesh,
      speciesId: spId,
      u,
      dir: (i%2===0 ? 1 : -1),
      speed: 0.012 + rand()*0.010,
      latPhase: rand()*6.28,
      latAmp: 0.35 + rand()*0.65,
      wagPhase: rand()*6.28,
      rippleTimer: 1.5 + rand()*4.0,
      chasingBobber: false
    });
  }
}

function updateRiverFish(dt, t){
  // 水草隨水流柔和搖擺
  for(const w of waterWeeds){
    w.g.rotation.z = Math.sin(t*2.4 + w.ph) * 0.22;
    w.g.rotation.x = Math.cos(t*1.8 + w.ph) * 0.14;
  }

  const isFishingWait = (typeof fish !== 'undefined') && (fish.state === 'wait' || fish.state === 'bite');
  const isFishingReel = (typeof fish !== 'undefined') && (fish.state === 'reel');

  // 當玩家拋竿等待時，挑選距離浮標最近的魚作為咬鉤主角魚
  if(isFishingWait && !fish.activeSwimmer){
    let bestF = null, bestD = 1e9;
    for(const rf of riverFishList){
      const d = rf.mesh.position.distanceTo(fish.target);
      if(d < bestD){ bestD = d; bestF = rf; }
    }
    fish.activeSwimmer = bestF;
  } else if(!isFishingWait && !isFishingReel && typeof fish !== 'undefined'){
    fish.activeSwimmer = null;
  }

  for(const rf of riverFishList){
    const ud = rf.mesh.userData;
    // 若此魚正在被釣起收竿 (Reel)，讓牠跟著釣線與浮標躍出水面畫出拋物線！
    if(isFishingReel && fish.activeSwimmer === rf){
      rf.mesh.position.copy(bobber.position);
      rf.mesh.position.y += 0.12;
      rf.mesh.rotation.x = -0.6 + Math.sin(t*22)*0.35;
      rf.mesh.rotation.y += dt * 8.0;
      ud.tailPivot.rotation.y = Math.sin(t * 32) * 0.65;
      continue;
    }

    // 若玩家正在等待咬鉤，吸引附近的 2~3 條魚朝浮標游過去試探！
    const distToBobber = isFishingWait ? Math.hypot(rf.mesh.position.x - fish.target.x, rf.mesh.position.z - fish.target.z) : 999;
    if(isFishingWait && (fish.activeSwimmer === rf || distToBobber < 5.2)){
      const isMainBiter = (fish.activeSwimmer === rf);
      const stopRadius = isMainBiter ? (fish.state === 'bite' ? 0.08 : 0.42) : 0.95;
      const dx = fish.target.x - rf.mesh.position.x;
      const dz = fish.target.z - rf.mesh.position.z;
      const dist = Math.hypot(dx, dz);
      const targetYaw = Math.atan2(dx, dz);
      let dyaw = targetYaw - rf.mesh.rotation.y;
      dyaw = Math.atan2(Math.sin(dyaw), Math.cos(dyaw));
      rf.mesh.rotation.y += dyaw * Math.min(1, dt * 6.5);

      if(dist > stopRadius){
        const moveSpd = (isMainBiter ? 1.85 : 1.05) * dt;
        rf.mesh.position.x += (dx / dist) * Math.min(moveSpd, dist - stopRadius);
        rf.mesh.position.z += (dz / dist) * Math.min(moveSpd, dist - stopRadius);
      } else if(isMainBiter && fish.state === 'wait'){
        // 繞著浮標輕輕試探啄食
        rf.mesh.position.x = fish.target.x + Math.cos(t*2.4 + rf.wagPhase)*0.38;
        rf.mesh.position.z = fish.target.z + Math.sin(t*2.4 + rf.wagPhase)*0.38;
        rf.mesh.rotation.y = Math.atan2(fish.target.x - rf.mesh.position.x, fish.target.z - rf.mesh.position.z);
      }
      rf.mesh.position.y = WATER_Y - (isMainBiter && fish.state === 'bite' ? 0.06 : 0.16) + Math.sin(t*5 + rf.wagPhase)*0.02;
      rf.mesh.rotation.x = (isMainBiter && fish.state === 'bite') ? -0.35 : 0;
      const wagSpd = (isMainBiter && fish.state === 'bite') ? 26.0 : 14.0;
      ud.tailPivot.rotation.y = Math.sin(t * wagSpd + rf.wagPhase) * 0.48;
      continue;
    }

    // 平常沿著蜿蜒河道自在游動
    rf.u += rf.dir * rf.speed * dt;
    if(rf.u > 0.91){ rf.u = 0.91; rf.dir = -1; }
    if(rf.u < 0.06){ rf.u = 0.06; rf.dir = 1; }

    const pt = riverCurve.getPointAt(rf.u);
    const tangent = riverCurve.getTangentAt(rf.u);
    const nx = -tangent.z, nz = tangent.x;
    const lat = Math.sin(t * 0.95 + rf.latPhase) * rf.latAmp;
    const tx = pt.x + nx * lat;
    const tz = pt.z + nz * lat;

    const prevX = rf.mesh.position.x, prevZ = rf.mesh.position.z;
    rf.mesh.position.x = lerp(prevX || tx, tx, Math.min(1, dt * 6));
    rf.mesh.position.z = lerp(prevZ || tz, tz, Math.min(1, dt * 6));
    rf.mesh.position.y = WATER_Y - 0.19 + Math.sin(t * 2.2 + rf.wagPhase) * 0.03;
    rf.mesh.rotation.x = 0;

    const vx = rf.mesh.position.x - prevX, vz = rf.mesh.position.z - prevZ;
    if(Math.hypot(vx, vz) > 0.0005){
      const targetYaw = Math.atan2(vx, vz);
      let dyaw = targetYaw - rf.mesh.rotation.y;
      dyaw = Math.atan2(Math.sin(dyaw), Math.cos(dyaw));
      rf.mesh.rotation.y += dyaw * Math.min(1, dt * 8);
    }

    // 魚尾與胸鰭自然擺動
    ud.tailPivot.rotation.y = Math.sin(t * 11.5 + rf.wagPhase) * 0.38;
    ud.pecL.rotation.z = -1.1 + Math.sin(t * 7.0 + rf.wagPhase) * 0.18;
    ud.pecR.rotation.z =  1.1 - Math.sin(t * 7.0 + rf.wagPhase) * 0.18;

    // 偶爾躍近水面激起一圈小水紋
    rf.rippleTimer -= dt;
    if(rf.rippleTimer <= 0){
      rf.rippleTimer = 5.0 + Math.random()*7.0;
      if(Math.hypot(rf.mesh.position.x - player.pos.x, rf.mesh.position.z - player.pos.z) < 22){
        spawnRipple(rf.mesh.position, false);
      }
    }
  }
}
