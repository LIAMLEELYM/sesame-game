/* ============ 12. 繪本肌理平滑地形（M4：無縫手繪微肌理凹凸貼圖 + SDF 圓潤鵝卵踏步石 + 精緻路標提燈） ============ */
const colliders = [];
const addCol = (x,z,r,h=2.5)=>colliders.push({x,z,r,h});
let terrainMesh = null;

function makeSeamlessGroundDetailTex(){
  const sz = 512;
  const c = document.createElement('canvas'); c.width = c.height = sz;
  const x = c.getContext('2d');
  x.fillStyle = '#f2f2ef';
  x.fillRect(0, 0, sz, sz);

  // 無縫平鋪 (Wrap-safe) 水粉土壤／草地微筆觸斑點：四角鏡像繪製確保邊界 100% 無接縫
  const drawTiledOval = (px, py, rx, ry, rot, fill) => {
    for(let ox = -sz; ox <= sz; ox += sz){
      for(let oy = -sz; oy <= sz; oy += sz){
        if(px + ox + rx < 0 || px + ox - rx > sz || py + oy + ry < 0 || py + oy - ry > sz) continue;
        x.save();
        x.translate(px + ox, py + oy);
        x.rotate(rot);
        x.fillStyle = fill;
        x.beginPath();
        x.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
        x.fill();
        x.restore();
      }
    }
  };

  let seed = 1337;
  const nr = () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };
  // 大尺度柔和明暗水彩暈染
  for(let i = 0; i < 140; i++){
    const v = nr() > 0.5 ? 250 : 228;
    drawTiledOval(nr()*sz, nr()*sz, 18 + nr()*34, 14 + nr()*26, nr()*3.14, `rgba(${v},${v},${v-3},0.22)`);
  }
  // 細膩砂礫與草根微粒肌理
  for(let i = 0; i < 620; i++){
    const v = Math.round(208 + nr()*46);
    drawTiledOval(nr()*sz, nr()*sz, 2.2 + nr()*5.5, 1.8 + nr()*4.2, nr()*3.14, `rgba(${v},${v-1},${v-4},0.28)`);
  }

  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

function buildTerrain(){
  const rings=140, segs=240, pos=[], col=[], uvs=[];
  const g1=C(0x6ba83e), g2=C(0x528f30), hill=C(0x84b044), pathBorder=C(0x93a355), pathSoil=C(0xc5ad84), sand=C(0xd2bc90), dirt=C(0xa9895e), rock=C(0x847b71), t=new THREE.Color();
  for(let i=0;i<=rings;i++){
    const r=ISLAND_R*i/rings;
    for(let j=0;j<segs;j++){
      const a=j/segs*Math.PI*2, x=Math.cos(a)*r, z=Math.sin(a)*r, y=groundH(x,z);
      pos.push(x,y,z);
      uvs.push(x * 0.22, z * 0.22);
      t.copy(g1).lerp(g2, vnoise(x*0.12+40,z*0.12)*0.5+0.5);
      t.lerp(hill, sstep(1.3,3.2,y)*0.55);
      const pd = pathDist(x,z);
      t.lerp(pathBorder, (1 - sstep(1.45, 2.35, pd)) * 0.45);
      t.lerp(pathSoil, (1 - sstep(0.88, 1.72, pd))*0.93);
      t.lerp(sand, (1-sstep(2.1,3.7,riverDist(x,z)))*0.88);
      t.lerp(dirt, sstep(54.5,59.5,r));
      t.lerp(rock, sstep(59.0,63.2,r));
      t.multiplyScalar(0.95+0.08*vnoise(x*0.38,z*0.38));
      col.push(t.r, t.g, t.b);
    }
  }
  const idx=[];
  for(let i=0;i<rings;i++) for(let j=0;j<segs;j++){
    const j2=(j+1)%segs, a=i*segs+j, b=i*segs+j2, c=(i+1)*segs+j, d=(i+1)*segs+j2;
    idx.push(a,b,c, b,d,c);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos,3));
  g.setAttribute('color', new THREE.Float32BufferAttribute(col,3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uvs,2));
  g.setIndex(idx);
  g.computeVertexNormals();
  const detailTex = makeSeamlessGroundDetailTex();
  terrainMesh = new THREE.Mesh(g, new THREE.MeshToonMaterial({
    vertexColors: true,
    map: detailTex,
    bumpMap: detailTex,
    bumpScale: 0.06,
    gradientMap: grad
  }));
  terrainMesh.receiveShadow = true; terrainMesh.castShadow = true; scene.add(terrainMesh);
}

function buildUnderside(){
  const g0 = new THREE.ConeGeometry(64.6,48,36,10,true); g0.rotateX(Math.PI);
  const p = g0.attributes.position;
  for(let i=0;i<p.count;i++){
    const x=p.getX(i), y=p.getY(i), z=p.getZ(i), tt=(y+24)/48, f = tt<0.97?1:0;
    const n1 = vnoise(x*0.16+3, z*0.16+y*0.16), n2 = vnoise(x*0.22+9, z*0.22-y*0.22);
    const s = 1 + n1*0.14*f;
    p.setXYZ(i, x*s, y + n2*2.2*f, z*s);
  }
  g0.computeVertexNormals();
  const q = g0.attributes.position, col = new Float32Array(q.count*3);
  const top=C(0xa07c55), mid=C(0x7b6a7c), bot=C(0x5e6488), t=new THREE.Color();
  for(let i=0;i<q.count;i++){
    const cy=q.getY(i), tt=clamp((cy+24)/48,0,1);
    t.copy(bot).lerp(mid, sstep(0,0.55,tt)).lerp(top, sstep(0.6,0.95,tt));
    t.multiplyScalar(0.93+0.14*vnoise(q.getX(i)*0.25, q.getZ(i)*0.25));
    col[i*3]=t.r; col[i*3+1]=t.g; col[i*3+2]=t.b;
  }
  g0.setAttribute('color', new THREE.BufferAttribute(col,3));
  const m = new THREE.Mesh(g0, new THREE.MeshToonMaterial({vertexColors:true, gradientMap:grad}));
  m.position.y = -26.5; m.castShadow = true; m.receiveShadow = true; scene.add(m);
}
buildTerrain(); buildUnderside();

// 鋪設全島鄉村石頭小路上的 SDF 圓潤鵝卵石板踏步石（取代舊版八角硬邊圓柱！）
{
  const stoneGeo = sculptGeometry(
    (x, y, z) => {
      const main = sdEllipsoid(x, y, z, 0, -0.01, 0, 0.49, 0.085, 0.44);
      const lobe = sdEllipsoid(x, y, z, 0.14, -0.015, 0.08, 0.36, 0.078, 0.33);
      return smax(smin(main, lobe, 0.14), -(y + 0.055), 0.025);
    },
    { min: [-0.58, -0.10, -0.52], max: [0.60, 0.11, 0.52], res: [18, 10, 18] }
  );
  const stoneCols = [0xc5b8a4, 0xb2a490, 0xcfc2ae, 0xa49785, 0xbdb19f, 0xd4c7b2];
  const cobblePositions = [];

  for(let i=0;i<18;i++){
    const a = (i/18)*Math.PI*2;
    cobblePositions.push({x:-1+Math.cos(a)*1.6, z:4+Math.sin(a)*1.6, s:0.95});
    if(i%2===0) cobblePositions.push({x:-1+Math.cos(a)*0.75, z:4+Math.sin(a)*0.75, s:0.85});
  }
  PATH_CURVES.forEach(curve => {
    const pts = curve.getSpacedPoints(58);
    pts.forEach((p, idx) => {
      if(riverDist(p.x, p.z) < RIVER_W*1.05) return;
      const offX = (rand()-0.5)*0.55, offZ = (rand()-0.5)*0.55;
      cobblePositions.push({x:p.x+offX, z:p.z+offZ, s:0.68+rand()*0.52});
      if(idx%2===0){
        const side = (idx%4===0 ? 1 : -1) * (0.58 + rand()*0.25);
        cobblePositions.push({x:p.x+side, z:p.z-side*0.5, s:0.46+rand()*0.34});
      }
    });
  });

  const cobbleMesh = new THREE.InstancedMesh(stoneGeo, toon(0xffffff), cobblePositions.length);
  const dummy = new THREE.Object3D();
  cobblePositions.forEach((cp, i) => {
    const y = groundH(cp.x, cp.z);
    dummy.position.set(cp.x, y + 0.012, cp.z);
    dummy.rotation.set((rand()-0.5)*0.06, rand()*6.28, (rand()-0.5)*0.06);
    dummy.scale.set(cp.s*(0.86+rand()*0.32), 1, cp.s*(0.82+rand()*0.32));
    dummy.updateMatrix();
    cobbleMesh.setMatrixAt(i, dummy.matrix);
    cobbleMesh.setColorAt(i, C(stoneCols[i % stoneCols.length]));
  });
  cobbleMesh.receiveShadow = true;
  cobbleMesh.castShadow = true;
  scene.add(cobbleMesh);

  // 中央路口工藝木製路標牌 + 懸掛暖光小鐵藝提燈
  const signG = new THREE.Group();
  const sy = groundH(1.2, 2.8);
  signG.position.set(1.2, sy, 2.8);
  mk(new THREE.CylinderGeometry(0.18, 0.24, 0.16, 12), toon(0x9d9488), 0, 0.08, 0, signG);
  mk(new THREE.CylinderGeometry(0.075, 0.098, 1.72, 12), toon(0x845736), 0, 0.88, 0, signG);
  mk(new THREE.SphereGeometry(0.095, 12, 10), toon(0xa67046), 0, 1.76, 0, signG);

  const arrowShape = new THREE.Shape();
  arrowShape.moveTo(-0.46, -0.11);
  arrowShape.lineTo(0.36, -0.11);
  arrowShape.lineTo(0.50, 0);
  arrowShape.lineTo(0.36, 0.11);
  arrowShape.lineTo(-0.46, 0.11);
  arrowShape.closePath();
  const signBoardGeo = new THREE.ExtrudeGeometry(arrowShape, { depth: 0.045, bevelEnabled: true, bevelThickness: 0.014, bevelSize: 0.014, bevelSegments: 2 });
  const b1 = mk(signBoardGeo, toon(0xdca96c), 0.24, 1.40, -0.02, signG); b1.rotation.y = -0.32;
  const b2 = mk(signBoardGeo, toon(0xe8bf88), -0.22, 1.12, -0.02, signG); b2.rotation.y = Math.PI + 0.38;

  // 懸掛小風燈
  mk(new THREE.BoxGeometry(0.34, 0.04, 0.04), toon(0x523928), 0.18, 1.62, 0, signG);
  mk(new THREE.CylinderGeometry(0.06, 0.08, 0.05, 8), toon(0x3f3747), 0.32, 1.56, 0, signG);
  mk(new THREE.CylinderGeometry(0.052, 0.044, 0.11, 8), windowMat, 0.32, 1.48, 0, signG, false);
  scene.add(signG);
}
