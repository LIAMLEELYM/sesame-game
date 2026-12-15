/* ============ 10. 天空 / 日月星 / 許願流星 / 溫暖斜射陽光光束 ============ */
const skyMat = new THREE.ShaderMaterial({
  side: THREE.BackSide, depthWrite:false, fog:false,
  uniforms:{ top:{value:new THREE.Color()}, mid:{value:new THREE.Color()}, hor:{value:new THREE.Color()},
             sunDir:{value:new THREE.Vector3(0,1,0)}, sunColor:{value:new THREE.Color()}, sunAmt:{value:1} },
  vertexShader:`varying vec3 vDir; void main(){ vDir=normalize(position); gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0); }`,
  fragmentShader:`
    uniform vec3 top; uniform vec3 mid; uniform vec3 hor; uniform vec3 sunDir; uniform vec3 sunColor; uniform float sunAmt;
    varying vec3 vDir;
    void main(){
      float h = vDir.y;
      vec3 c = mix(hor, mid, smoothstep(0.0,0.28,h));
      c = mix(c, top, smoothstep(0.2,0.85,h));
      if(h<0.0) c = hor;
      float s = max(dot(normalize(vDir), sunDir), 0.0);
      c += sunColor*(pow(s,5.0)*0.25 + pow(s,42.0)*0.38)*sunAmt;
      gl_FragColor = vec4(c,1.0);
      #include <colorspace_fragment>
    }`
});
const sky = new THREE.Mesh(new THREE.SphereGeometry(900,32,16), skyMat);
sky.renderOrder = -1000; sky.frustumCulled = false; scene.add(sky);

function spriteTex(){
  const c = document.createElement('canvas'); c.width=c.height=64;
  const x = c.getContext('2d'); const g = x.createRadialGradient(32,32,0,32,32,32);
  g.addColorStop(0,'rgba(255,255,255,1)'); g.addColorStop(.35,'rgba(255,255,255,.6)'); g.addColorStop(1,'rgba(255,255,255,0)');
  x.fillStyle=g; x.fillRect(0,0,64,64);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}
const sprite = spriteTex();

const sunMesh = new THREE.Mesh(new THREE.SphereGeometry(22,16,12), new THREE.MeshBasicMaterial({color:new THREE.Color(3,2.5,1.6), fog:false, toneMapped:false}));
const moonMesh = new THREE.Mesh(new THREE.SphereGeometry(16,16,12), new THREE.MeshBasicMaterial({color:new THREE.Color(1.6,1.8,2.4), fog:false, toneMapped:false}));
sunMesh.frustumCulled = moonMesh.frustumCulled = false;
scene.add(sunMesh, moonMesh);

const starCount = 750, starPos = new Float32Array(starCount*3);
for(let i=0;i<starCount;i++){
  let y; do{ y = rand(); }while(y<0.04);
  const a = rand()*Math.PI*2, r = Math.sqrt(1-y*y);
  starPos[i*3]=Math.cos(a)*r*800; starPos[i*3+1]=y*800; starPos[i*3+2]=Math.sin(a)*r*800;
}
const starGeo = new THREE.BufferGeometry(); starGeo.setAttribute('position', new THREE.BufferAttribute(starPos,3));
const stars = new THREE.Points(starGeo, new THREE.PointsMaterial({color:0xffffff,size:3.2,sizeAttenuation:false,map:sprite,transparent:true,depthWrite:false,fog:false,opacity:0}));
stars.frustumCulled = false; scene.add(stars);

const shootingStars = [];
{
  const tailMat = new THREE.MeshBasicMaterial({color:0xfff6d0, transparent:true, opacity:0, depthWrite:false, fog:false, blending:THREE.AdditiveBlending});
  const headMat = new THREE.MeshBasicMaterial({color:0xffffff, transparent:true, opacity:0, depthWrite:false, fog:false, blending:THREE.AdditiveBlending});
  for(let i=0;i<4;i++){
    const grp = new THREE.Group();
    const tailGeo = new THREE.CylinderGeometry(0.02, 0.95, 28, 8);
    tailGeo.translate(0, -14, 0);
    tailGeo.rotateX(Math.PI/2);
    const tail = new THREE.Mesh(tailGeo, tailMat.clone());
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.95, 10, 8), headMat.clone());
    grp.add(tail, head);
    grp.visible = false; grp.frustumCulled = false;
    scene.add(grp);
    shootingStars.push({grp, tail, head, active:false, t:0, start:new THREE.Vector3(), vel:new THREE.Vector3()});
  }
}
let autoStarTimer = 6;
function spawnShootingStar(dirHint=null, withToast=false){
  const slot = shootingStars.find(s=>!s.active) || shootingStars[0];
  slot.active = true; slot.t = 0; slot.grp.visible = true;
  if(dirHint && dirHint.y > 0.02){
    slot.start.copy(camera.position).addScaledVector(dirHint, 160);
    slot.start.y = Math.max(slot.start.y, 35);
  } else {
    const fwd = new THREE.Vector3();
    camera.getWorldDirection(fwd);
    fwd.y = Math.max(0.28, fwd.y + 0.25);
    fwd.normalize();
    slot.start.copy(camera.position).addScaledVector(fwd, 150);
    slot.start.x += (Math.random()-0.5)*50;
    slot.start.y = Math.max(38, slot.start.y + 15);
  }
  slot.vel.set(-55 + (Math.random()-0.5)*30, -28 - Math.random()*12, (Math.random()-0.5)*40);
  const endPos = slot.start.clone().add(slot.vel);
  slot.grp.position.copy(slot.start);
  slot.grp.lookAt(endPos);
  if(withToast){ sfx.star(); toast(tStr('starWishToast')); }
}
function updateShootingStars(dt){
  if(env.stars > 0.1 || state.h >= 0.70 || state.h <= 0.25){
    autoStarTimer -= dt;
    if(autoStarTimer <= 0){
      autoStarTimer = 7 + Math.random()*9;
      spawnShootingStar(null, false);
    }
  }
  for(const s of shootingStars){
    if(!s.active) continue;
    s.t += dt / 1.25;
    if(s.t >= 1){ s.active = false; s.grp.visible = false; continue; }
    s.grp.position.copy(s.start).addScaledVector(s.vel, s.t);
    const op = Math.sin(s.t * Math.PI);
    s.tail.material.opacity = op * 0.88;
    s.head.material.opacity = op;
  }
}

const sunRayGroup = new THREE.Group();
const sunRayMat = new THREE.ShaderMaterial({
  transparent:true, depthWrite:false, side:THREE.DoubleSide, blending:THREE.AdditiveBlending,
  uniforms:{ uColor:{value:new THREE.Color(0xffdfa0)}, uOpacity:{value:0.28}, uTime:{value:0} },
  vertexShader:`varying vec2 vUv; void main(){ vUv=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0); }`,
  fragmentShader:`
    uniform vec3 uColor; uniform float uOpacity; uniform float uTime; varying vec2 vUv;
    void main(){
      float fadeY = smoothstep(0.0,0.22,vUv.y)*smoothstep(1.0,0.08,vUv.y);
      float fadeX = smoothstep(0.0,0.48,vUv.x)*smoothstep(1.0,0.48,vUv.x);
      float shimmer = 0.85 + 0.15*sin(vUv.x*18.0 + uTime*1.4);
      gl_FragColor = vec4(uColor, fadeY*fadeX*uOpacity*shimmer);
    }`
});
{
  const rayPositions = [
    [-6,4.5,4, 4.2,13], [2,4.8,6, 4.8,14], [-12,5.2,-5, 5.0,15],
    [9,4.6,-2, 4.5,14], [-2,4.5,-8, 4.6,14], [14,5.0,8, 4.8,14],
    [-16,5.5,6, 5.2,15], [5,4.5,14, 4.4,13], [-8,4.8,15, 4.6,14]
  ];
  rayPositions.forEach(([x,y,z,w,h],i)=>{
    const g = new THREE.Group();
    g.position.set(x,y,z);
    g.rotation.z = -0.38;
    g.rotation.x = 0.18;
    const p1 = new THREE.Mesh(new THREE.PlaneGeometry(w,h), sunRayMat);
    const p2 = new THREE.Mesh(new THREE.PlaneGeometry(w,h), sunRayMat);
    p2.rotation.y = Math.PI/2;
    g.add(p1, p2);
    g.userData = {baseX:x, baseZ:z, ph:i*1.1};
    sunRayGroup.add(g);
  });
}
scene.add(sunRayGroup);

const windRibbons = [];
{
  const ribMat = new THREE.MeshBasicMaterial({color:0xffffff, transparent:true, opacity:0.32, side:THREE.DoubleSide, depthWrite:false});
  for(let i=0;i<10;i++){
    const geo = new THREE.PlaneGeometry(3.8, 0.07, 16, 1);
    const m = new THREE.Mesh(geo, ribMat.clone());
    m.rotation.x = -Math.PI/2;
    scene.add(m);
    const [rx,rz] = randPoint(26);
    windRibbons.push({m, geo, basePos:new THREE.Vector3(rx, groundH(rx,rz)+0.9+rand()*1.8, rz), t:rand(), sp:0.35+rand()*0.25, ph:rand()*6.28});
  }
}
function updateWindRibbons(dt, t){
  for(const r of windRibbons){
    r.t += dt * r.sp;
    if(r.t >= 1){
      r.t = 0;
      const [nx,nz] = randPoint(25);
      r.basePos.set(nx - 4, groundH(nx,nz)+0.85+Math.random()*1.6, nz);
    }
    r.m.position.set(r.basePos.x + r.t*9.0, r.basePos.y + Math.sin(t*2+r.ph)*0.2, r.basePos.z + r.t*4.0);
    const posAttr = r.geo.attributes.position;
    for(let i=0;i<posAttr.count;i++){
      const px = posAttr.getX(i);
      posAttr.setZ(i, Math.sin(px*1.8 - t*6.0 + r.ph)*0.18);
    }
    posAttr.needsUpdate = true;
    r.m.material.opacity = Math.sin(r.t * Math.PI) * 0.35;
  }
}

