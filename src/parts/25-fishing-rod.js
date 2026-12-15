/* ============ 25. 釣竿與浮標 ============ */
const rod = new THREE.Group(); rod.position.set(0.42,0.9,0.45); rod.rotation.x = 1.0; rod.visible = false; cat.add(rod);
mk(new THREE.CylinderGeometry(0.014,0.03,1.8,6), toon(0x8a5c3a), 0,0.9,0, rod, false);
mk(new THREE.SphereGeometry(0.06,8,6), toon(0xc9a45a), 0,0.02,0, rod, false);
const rodTip = new THREE.Object3D(); rodTip.position.set(0,1.8,0); rod.add(rodTip);
const bobber = new THREE.Group(); bobber.visible = false; scene.add(bobber);
mk(new THREE.SphereGeometry(0.1,10,8), toon(0xffffff), 0,0,0, bobber, false);
mk(G.cap, toon(0xe84a4a,{side:THREE.DoubleSide}), 0,0.02,0, bobber, false).scale.setScalar(0.1);
const LINE_N = 12;
const lineGeo = new THREE.BufferGeometry(); lineGeo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(LINE_N*3),3));
const line = new THREE.Line(lineGeo, new THREE.LineBasicMaterial({color:0xffffff,transparent:true,opacity:0.85}));
line.frustumCulled = false; line.visible = false; scene.add(line);
const ripples = [];
for(let i=0;i<4;i++){
  const m = new THREE.Mesh(new THREE.RingGeometry(0.15,0.2,28), new THREE.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:0,depthWrite:false,side:THREE.DoubleSide}));
  m.rotation.x = -Math.PI/2; m.visible=false; m.renderOrder=4; scene.add(m); ripples.push({m, t:1, life:1, size:1});
}
let rippleIdx = 0;
function spawnRipple(pos, big){
  const r = ripples[rippleIdx++ % ripples.length];
  r.m.position.set(pos.x, WATER_Y+0.04, pos.z); r.t = 0; r.life = big?1.1:1.6; r.size = big?2.4:1.4; r.m.visible = true;
}
function updateRipples(dt){
  for(const r of ripples){
    if(!r.m.visible) continue;
    r.t += dt/r.life;
    if(r.t>=1){ r.m.visible=false; continue; }
    r.m.scale.setScalar(1+r.t*r.size*4); r.m.material.opacity = (1-r.t)*0.7;
  }
}

