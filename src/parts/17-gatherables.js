/* ============ 17. 高精細 3D 可採集物（紅傘雙子菇、叢生褐松茸、半透明晶簇發光菇、葉脈野菜、薰衣草香草） ============ */
const glowCapMat = new THREE.MeshToonMaterial({color:0x68f7e0, emissive:0x2fd8b8, emissiveIntensity:0.55, transparent:true, opacity:0.9, gradientMap:grad, side:THREE.DoubleSide});
const glowCoreMat = new THREE.MeshBasicMaterial({color:0xd8fff8});
const gatherRimMat = new THREE.MeshToonMaterial({color:0xf6e7c8, emissive:0x4a3860, emissiveIntensity:0.15, gradientMap:grad});
const gillMat = toon(0xe6d0a8, {side:THREE.DoubleSide});

function makeMushroom(id){
  const g = new THREE.Group();

  if(id === 'mush_red'){
    // 🍄 紅傘菇：飽滿母子雙菇 + 傘下放射菌褶 + 白色波浪菌環裙 + 立體圓點與底部小草苔蘚
    const h = 0.42 + rand()*0.14, r = 0.34 + rand()*0.10;
    const capMat = toon(0xe34b50, {side:THREE.DoubleSide});
    // 主菇胖菌柄與菌環裙 (Skirt Ring)
    mk(new THREE.CylinderGeometry(r*0.36, r*0.48, h, 10), gatherRimMat, 0, h*0.5, 0, g, false);
    const ring = mk(new THREE.ConeGeometry(r*0.54, h*0.26, 10, 1, true), gatherRimMat, 0, h*0.68, 0, g, false);
    // 傘下菌褶盤
    const gill = mk(new THREE.CylinderGeometry(r*0.92, r*0.38, 0.06, 14), gillMat, 0, h*0.96, 0, g, false);
    // 飽滿紅傘帽與 8 顆立體奶白斑點
    const cap = mk(G.cap, capMat, 0, h, 0, g, false);
    cap.scale.set(r, r*0.85, r);
    const spotAngles = [[0.25, 0], [0.58, 0.8], [0.62, 2.1], [0.55, 3.4], [0.64, 4.6], [0.58, 5.5], [0.85, 1.4], [0.85, 4.0]];
    spotAngles.forEach(([th, ph], idx)=>{
      const sx = Math.sin(th)*Math.cos(ph)*r*0.96;
      const sy = h + Math.cos(th)*r*0.84;
      const sz = Math.sin(th)*Math.sin(ph)*r*0.96;
      const sp = mk(G.ball, toon(0xfffdf6), sx, sy, sz, g, false);
      sp.scale.set(r*0.18, r*0.09, r*0.18);
    });
    // 旁邊依偎的小紅傘子菇
    const subG = new THREE.Group();
    subG.position.set(r*0.68, 0, r*0.25);
    subG.rotation.z = -0.28;
    mk(new THREE.CylinderGeometry(r*0.20, r*0.26, h*0.58, 8), gatherRimMat, 0, h*0.29, 0, subG, false);
    const subCap = mk(G.cap, capMat, 0, h*0.58, 0, subG, false);
    subCap.scale.set(r*0.56, r*0.50, r*0.56);
    mk(G.ball, toon(0xfffdf6), 0, h*0.58 + r*0.48, 0, subG, false).scale.set(r*0.12, r*0.06, r*0.12);
    g.add(subG);
  } else if(id === 'mush_brown'){
    // 🍄 褐菇：三株高低錯落的叢生森林松茸／鴻喜菇簇 (Clustered Forest Boletus/Shimeji)
    const capMat1 = toon(0xb57b4c, {side:THREE.DoubleSide});
    const capMat2 = toon(0x966038, {side:THREE.DoubleSide});
    // 底部苔蘚腐木基座
    mk(G.ball, toon(0x639c44), 0, 0.04, 0, g, false).scale.set(0.28, 0.08, 0.26);
    const specs = [
      {x:0, z:0, h:0.48, r:0.32, tiltX:0.05, tiltZ:-0.06, mat:capMat1},
      {x:-0.20, z:0.12, h:0.34, r:0.23, tiltX:0.14, tiltZ:0.24, mat:capMat2},
      {x:0.19, z:-0.10, h:0.28, r:0.20, tiltX:-0.16, tiltZ:-0.26, mat:capMat2}
    ];
    specs.forEach(sp=>{
      const sg = new THREE.Group();
      sg.position.set(sp.x, 0, sp.z);
      sg.rotation.set(sp.tiltX, 0, sp.tiltZ);
      // 圓潤胖肚菌柄
      const st = mk(new THREE.SphereGeometry(sp.r*0.46, 10, 8), gatherRimMat, 0, sp.h*0.48, 0, sg, false);
      st.scale.set(1.0, sp.h*1.35 / (sp.r*0.46), 1.0);
      mk(new THREE.CylinderGeometry(sp.r*0.88, sp.r*0.40, 0.05, 12), gillMat, 0, sp.h*0.92, 0, sg, false);
      const cp = mk(G.cap, sp.mat, 0, sp.h*0.95, 0, sg, false);
      cp.scale.set(sp.r, sp.r*0.78, sp.r);
      g.add(sg);
    });
  } else {
    // ✨ 發光菇：三朵高低錯落的半透明波浪鐘形夜光菇 + 發光內核與漂浮螢光孢子微粒！
    const specs = [
      {x:0, z:0, h:0.50, r:0.30, tiltZ:0.05},
      {x:-0.19, z:0.10, h:0.35, r:0.21, tiltZ:0.26},
      {x:0.18, z:-0.09, h:0.29, r:0.18, tiltZ:-0.24}
    ];
    specs.forEach(sp=>{
      const sg = new THREE.Group();
      sg.position.set(sp.x, 0, sp.z);
      sg.rotation.z = sp.tiltZ;
      mk(new THREE.CylinderGeometry(sp.r*0.18, sp.r*0.26, sp.h, 8), glowCoreMat, 0, sp.h*0.5, 0, sg, false);
      mk(new THREE.SphereGeometry(sp.r*0.42, 8, 6), glowCoreMat, 0, sp.h*0.92, 0, sg, false);
      const cp = mk(G.cap, glowCapMat, 0, sp.h*0.88, 0, sg, false);
      cp.scale.set(sp.r*1.08, sp.r*0.95, sp.r*1.08);
      g.add(sg);
    });
    // 環繞傘頂的 4 顆懸浮發光孢子光點
    [[-0.22, 0.56, 0.14], [0.24, 0.62, -0.10], [0.05, 0.72, 0.18], [-0.12, 0.44, -0.22]].forEach(([px,py,pz])=>{
      mk(new THREE.SphereGeometry(0.036, 6, 6), glowCoreMat, px, py, pz, g, false);
    });
  }
  if(id === 'mush_gold'){
    // 🌼 金冠雞油菌：波浪喇叭漏斗狀黃金傘帽對菇
    while(g.children.length) g.remove(g.children[0]);
    const goldMat = toon(0xffb72b, {side:THREE.DoubleSide});
    const stemGold = toon(0xffda75);
    [[0,0,0.44,0.34,0], [0.22,0.08,0.30,0.22,-0.22]].forEach(([ox,oz,h,r,tilt])=>{
      const sg = new THREE.Group(); sg.position.set(ox,0,oz); sg.rotation.z = tilt;
      mk(new THREE.CylinderGeometry(r*0.48, r*0.24, h, 10), stemGold, 0, h*0.5, 0, sg, false);
      const funnel = mk(new THREE.ConeGeometry(r, h*0.55, 12, 1, true), goldMat, 0, h*0.85, 0, sg, false);
      funnel.rotation.x = Math.PI;
      mk(new THREE.TorusGeometry(r*0.92, 0.035, 6, 14), goldMat, 0, h*1.10, 0, sg, false).rotation.x = Math.PI/2;
      g.add(sg);
    });
  } else if(id === 'mush_purple'){
    // 🔮 紫晶星傘菇：高挑紫水晶傘帽 + 金色星點
    while(g.children.length) g.remove(g.children[0]);
    const purpMat = new THREE.MeshToonMaterial({color:0x9b66e8, emissive:0x4c1d95, emissiveIntensity:0.25, gradientMap:grad, side:THREE.DoubleSide});
    const h = 0.48, r = 0.33;
    mk(new THREE.CylinderGeometry(0.06, 0.09, h, 8), toon(0xede0ff), 0, h*0.5, 0, g, false);
    const cap = mk(G.cap, purpMat, 0, h, 0, g, false); cap.scale.set(r, r*0.92, r);
    for(let i=0;i<6;i++){
      const a = (i/6)*Math.PI*2;
      mk(G.ball, new THREE.MeshBasicMaterial({color:0xfff59e}), Math.cos(a)*r*0.62, h+r*0.55, Math.sin(a)*r*0.62, g, false).scale.setScalar(0.038);
    }
  }
  return g;
}

function makeFiddlehead(){
  // 🌱 翡翠蕨菜：3 枝螺旋卷曲嫩綠蕨芽
  const g = new THREE.Group();
  const fernMat = toon(0x42b549);
  const coilMat = toon(0x74db60);
  [[0,0,0.48,0.1], [-0.14,0.08,0.36,-0.22], [0.14,-0.07,0.32,0.25]].forEach(([ox,oz,h,tilt])=>{
    const fg = new THREE.Group(); fg.position.set(ox,0,oz); fg.rotation.z = tilt;
    mk(new THREE.CylinderGeometry(0.025, 0.038, h, 6), fernMat, 0, h*0.5, 0, fg, false);
    mk(new THREE.TorusGeometry(0.075, 0.028, 6, 12), coilMat, 0.04, h, 0, fg, false);
    g.add(fg);
  });
  return g;
}

function makeRadish(){
  // 🥕 櫻桃小水蘿蔔：露出土面的紅粉圓球根與羽狀綠葉簇
  const g = new THREE.Group();
  const radMat = toon(0xff4d6d);
  const leafM = new THREE.MeshToonMaterial({color:0x66c952, map:leafMap, alphaTest:0.42, side:THREE.DoubleSide, gradientMap:grad});
  [[0,0,0.16], [0.19,0.09,0.11]].forEach(([ox,oz,r])=>{
    const rg = new THREE.Group(); rg.position.set(ox,0,oz);
    mk(new THREE.SphereGeometry(r, 10, 8), radMat, 0, r*0.75, 0, rg, false);
    for(let i=0;i<5;i++){
      const a = (i/5)*Math.PI*2;
      const lf = new THREE.Mesh(new THREE.PlaneGeometry(0.18, 0.28), leafM);
      lf.position.set(Math.cos(a)*0.05, r*1.35 + 0.08, Math.sin(a)*0.05);
      lf.rotation.y = -a + Math.PI/2; lf.rotation.x = -0.45;
      rg.add(lf);
    }
    g.add(rg);
  });
  return g;
}

function makeGreens(){
  // 🥬 野菜：雙層 14 片帶真實葉脈紋理 (leafMap) 的脆嫩蓮座青江菜／野萵苣 + 奶白葉柄與晨露水珠
  const g = new THREE.Group();
  const vegLeafMatOuter = new THREE.MeshToonMaterial({color:0x66c952, map:leafMap, alphaTest:0.42, side:THREE.DoubleSide, gradientMap:grad});
  const vegLeafMatInner = new THREE.MeshToonMaterial({color:0x98eb6a, map:leafMap, alphaTest:0.42, side:THREE.DoubleSide, gradientMap:grad});
  const stemMat = toon(0xeaf7d4);

  // 脆嫩白色菜梗基座
  mk(new THREE.CylinderGeometry(0.14, 0.10, 0.16, 10), stemMat, 0, 0.08, 0, g, false);

  // 外圈 8 片展開大菜葉
  for(let i=0;i<8;i++){
    const piv = new THREE.Group();
    piv.rotation.y = (i/8)*Math.PI*2 + (rand()-0.5)*0.15;
    g.add(piv);
    mk(new THREE.CylinderGeometry(0.025, 0.035, 0.22, 5), stemMat, 0, 0.12, 0.08, piv, false).rotation.x = 0.65;
    const lf = new THREE.Mesh(new THREE.PlaneGeometry(0.32, 0.44), vegLeafMatOuter);
    lf.position.set(0, 0.22, 0.18);
    lf.rotation.x = -0.68;
    piv.add(lf);
  }
  // 內圈 6 片嫩黃綠菜心葉
  for(let i=0;i<6;i++){
    const piv = new THREE.Group();
    piv.rotation.y = (i/6)*Math.PI*2 + 0.35;
    g.add(piv);
    const lf = new THREE.Mesh(new THREE.PlaneGeometry(0.24, 0.34), vegLeafMatInner);
    lf.position.set(0, 0.25, 0.10);
    lf.rotation.x = -0.35;
    piv.add(lf);
  }
  // 菜葉上的晶瑩晨露水珠
  mk(new THREE.SphereGeometry(0.035, 8, 6), new THREE.MeshBasicMaterial({color:0xe8ffff}), 0.12, 0.30, 0.12, g, false);
  return g;
}

function makeHerb(){
  // 🌿 香草：底部帶葉脈綠葉簇 + 6 枝分層盛開的紫花薰衣草花穗 (Blooming Lavender Sprigs)
  const g = new THREE.Group();
  const herbLeafMat = new THREE.MeshToonMaterial({color:0x68bf58, map:leafMap, alphaTest:0.42, side:THREE.DoubleSide, gradientMap:grad});
  for(let i=0;i<6;i++){
    const a = (i/6)*Math.PI*2;
    const baseLf = new THREE.Mesh(new THREE.PlaneGeometry(0.22, 0.32), herbLeafMat);
    baseLf.position.set(Math.cos(a)*0.12, 0.12, Math.sin(a)*0.12);
    baseLf.rotation.y = -a + Math.PI/2;
    baseLf.rotation.x = -0.75;
    g.add(baseLf);
  }
  const floretCols = [0x9f7ae8, 0xb896f7, 0xd2b8ff];
  for(let i=0;i<6;i++){
    const a = (i/6)*Math.PI*2 + (rand()-0.5)*0.2;
    const lean = 0.14 + (i%2)*0.10;
    const piv = new THREE.Group();
    piv.rotation.set(Math.sin(a)*lean, 0, Math.cos(a)*lean);
    g.add(piv);
    mk(new THREE.CylinderGeometry(0.015, 0.022, 0.56, 5), toon(0x529940), 0, 0.28, 0, piv, false);
    // 每枝花穗有 3 層輪生紫色小花苞
    for(let tier=0; tier<3; tier++){
      const ty = 0.36 + tier*0.095;
      const tr = 0.058 - tier*0.008;
      const fl = mk(G.ball, toon(floretCols[tier%3]), 0, ty, 0, piv, false);
      fl.scale.set(tr*1.2, tr*0.95, tr*1.2);
    }
  }
  return g;
}

function makeFlower(){
  // 🌸 野花：雙莖高低錯落的立體多瓣花束 + 帶葉脈襯葉与金黃花蕊
  const g = new THREE.Group();
  const col = [0xff9ec4, 0xffe27a, 0xc9a8ff, 0xffffff][Math.floor(rand()*4)];
  const petalMat = toon(col);
  const stemMat = toon(0x5fa045);
  const flLeafMat = new THREE.MeshToonMaterial({color:0x74c95b, map:leafMap, alphaTest:0.42, side:THREE.DoubleSide, gradientMap:grad});

  for(let k=0;k<3;k++){
    const la = (k/3)*Math.PI*2;
    const lf = new THREE.Mesh(new THREE.PlaneGeometry(0.22, 0.30), flLeafMat);
    lf.position.set(Math.cos(la)*0.11, 0.12, Math.sin(la)*0.11);
    lf.rotation.y = -la + Math.PI/2;
    lf.rotation.x = -0.7;
    g.add(lf);
  }

  [[0, 0, 0.54, 1.0, 0], [0.14, 0.08, 0.38, 0.76, -0.22]].forEach(([ox, oz, h, sc, tilt])=>{
    const fg = new THREE.Group();
    fg.position.set(ox, 0, oz);
    fg.rotation.z = tilt;
    mk(new THREE.CylinderGeometry(0.018*sc, 0.024*sc, h, 5), stemMat, 0, h/2, 0, fg, false);
    for(let i=0;i<6;i++){
      const a = (i/6)*Math.PI*2;
      const p = mk(G.ball, petalMat, Math.cos(a)*0.125*sc, h, Math.sin(a)*0.125*sc, fg, false);
      p.scale.set(0.095*sc, 0.038*sc, 0.095*sc);
    }
    mk(G.ball, toon(0xffcf3d), 0, h+0.02*sc, 0, fg, false).scale.setScalar(0.068*sc);
    g.add(fg);
  });
  return g;
}

const gatherables = [];
function addGatherable(id, x, z){
  const g = id.startsWith('mush') ? makeMushroom(id) : id==='veg_wild' ? makeGreens() : id==='veg_fiddle' ? makeFiddlehead() : id==='veg_radish' ? makeRadish() : id==='herb' ? makeHerb() : makeFlower();
  const base = 0.95+rand()*0.42; g.rotation.y = rand()*6.28; g.scale.setScalar(base);
  placeOnGround(g,x,z);
  gatherables.push({g, id, x, z, base, mode:'ready', p:0, wait:0});
}
function scatter(count, idFn, pointFn, margin){
  for(let n=0,tries=0; n<count && tries<count*30; tries++){
    const [x,z] = pointFn();
    if(Math.hypot(x,z)>55 || !free(x,z,margin)) continue;
    addGatherable(idFn(), x, z); n++;
  }
}
const groveP = ()=>{ const a=rand()*6.283, r=Math.sqrt(rand())*18; return [-24+Math.cos(a)*r, -18+Math.sin(a)*r]; };
scatter(95, ()=>{ const k=rand(); return k<0.28?'mush_red':k<0.54?'mush_brown':k<0.74?'mush_gold':k<0.88?'mush_purple':'mush_glow'; }, ()=>rand()<0.60?groveP():randPoint(52), 0.22);
scatter(64, ()=>{ const k=rand(); return k<0.45?'veg_wild':k<0.74?'veg_fiddle':'veg_radish'; }, ()=>randPoint(52), 0.22);
scatter(32, ()=>'herb', ()=>randPoint(52), 0.22);
scatter(42, ()=>'flower', ()=>randPoint(52), 0.22);

const windRingMesh = new THREE.Mesh(
  new THREE.RingGeometry(0.35, 0.65, 36),
  new THREE.MeshBasicMaterial({color:0xfff6d6, transparent:true, opacity:0, side:THREE.DoubleSide, depthWrite:false, blending:THREE.AdditiveBlending})
);
windRingMesh.rotation.x = -Math.PI/2;
windRingMesh.visible = false;
scene.add(windRingMesh);
let windRingAge = 99;

const forageLeaves = [];
{
  const lfGeo = new THREE.PlaneGeometry(0.18, 0.09);
  const lfCols = [0xa8e668, 0xffe48a, 0xffffff, 0x7cd458];
  for(let i=0;i<20;i++){
    const m = new THREE.Mesh(lfGeo, new THREE.MeshBasicMaterial({color:lfCols[i%4], side:THREE.DoubleSide, transparent:true, opacity:0}));
    m.visible = false;
    scene.add(m);
    forageLeaves.push({m, active:false, t:0, center:new THREE.Vector3(), radius:0, angle:0, vy:0});
  }
}

function spawnForageBreezeParticles(x, z){
  const gy = groundH(x,z);
  for(let i=0;i<20;i++){
    const f = forageLeaves[i];
    f.active = true; f.t = 0; f.m.visible = true;
    f.center.set(x, gy + 0.15, z);
    f.radius = 0.2 + (i%5)*0.15;
    f.angle = (i/20)*Math.PI*2;
    f.vy = 0.9 + Math.random()*1.1;
  }
}

function updateForageParticles(dt, t){
  if(windRingAge < 1.6){
    windRingAge += dt;
    const u = windRingAge / 1.6;
    windRingMesh.visible = true;
    windRingMesh.scale.setScalar(1.0 + u * 8.5);
    windRingMesh.material.opacity = (1.0 - u) * 0.55;
  } else {
    windRingMesh.visible = false;
  }

  for(const f of forageLeaves){
    if(!f.active) continue;
    f.t += dt / 1.35;
    if(f.t >= 1){ f.active = false; f.m.visible = false; continue; }
    const u = f.t;
    const r = f.radius + u * 2.2;
    const a = f.angle + u * 5.5;
    f.m.position.set(f.center.x + Math.cos(a)*r, f.center.y + u*f.vy, f.center.z + Math.sin(a)*r);
    f.m.rotation.set(t*4 + a, t*3, a);
    f.m.material.opacity = Math.sin(u * Math.PI) * 0.92;
  }
}

const easeBack = x=>{ const c1=1.70158, c3=c1+1; return 1+c3*Math.pow(x-1,3)+c1*Math.pow(x-1,2); };
let forageCamTimer = 0;
let happyFaceTimer = 0;

function updateGatherables(dt){
  for(const o of gatherables){
    if(o.mode==='ready') continue;
    if(o.mode==='pick'){
      o.p += dt/0.28; const p=o.p;
      const s = p<0.4 ? 1+0.35*(p/0.4) : 1.35*(1-(p-0.4)/0.6);
      o.g.scale.setScalar(Math.max(o.base*s,0.0001));
      if(p>=1){ o.g.visible=false; o.mode='gone'; }
    } else if(o.mode==='gone'){
      o.wait -= dt; if(o.wait<=0){ o.g.visible=true; o.mode='grow'; o.p=0; o.g.scale.setScalar(0.0001); }
    } else if(o.mode==='grow'){
      o.p += dt/0.8; const s = easeBack(Math.min(o.p,1));
      o.g.scale.setScalar(Math.max(o.base*s,0.0001));
      if(o.p>=1){ o.g.scale.setScalar(o.base); o.mode='ready'; }
    }
  }
}

function pickGatherable(o){
  if(getBagTotal() >= getMaxBagCap()){
    sfx.miss();
    toast(tStr('bagFullToast', getBagTotal(), getMaxBagCap()));
    return;
  }
  o.mode='pick'; o.p=0; o.wait = 140+Math.random()*40;
  const wp = o.g.position.clone(); wp.y += 0.8;
  addItem(o.id, 1, wp); sfx.pick();
  forageCamTimer = 2.0;
  happyFaceTimer = 2.4;
  triggerGust(o.x, o.z, 1.8);
  spawnForageBreezeParticles(o.x, o.z);
  if(player.grounded){ player.vy = 4.0; player.grounded = false; }
}

