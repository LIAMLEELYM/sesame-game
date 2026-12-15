/* ============ 16. 樹木與灌木分佈（擴大版浮島：4 棵 1001.jpg 主視覺大花樹 + 58 棵動態搖曳林木） ============ */
[[-5.5, 6.2, 1.18], [4.2, 7.8, 1.08], [-29.5, 21.0, 1.22], [31.0, -19.5, 1.12]].forEach(([hx, hz, hScale])=>{
  if(free(hx, hz, 0.8)){
    const heroTree = createProceduralTree({
      scale: hScale,
      height: 5.15,
      rTop: 0.12,
      rBot: 0.56,
      spread: 3.15,
      leaves: 2400,
      blossoms: 1050,
      limbs: [
        [2.05, 0.2, 0.95, 3.3, 0.82],
        [2.15, 1.3, 0.82, 3.0, 0.68],
        [1.90, 2.4, 0.90, 3.2, 0.76],
        [2.20, 3.5, 0.78, 2.9, 0.58],
        [1.85, 4.5, 0.88, 3.1, 0.72],
        [2.30, 5.5, 1.05, 2.6, 0.48],
        [1.70, 0.8, 0.60, 2.3, 0.34],
        [1.75, 3.9, 0.55, 2.1, 0.28]
      ]
    });
    placeOnGround(heroTree, hx, hz);
    addCol(hx, hz, 0.62, 3.8);
  }
});

for(let n=0,tries=0; n<56 && tries<1400; tries++){
  const grove = rand()<0.38;
  let x,z;
  if(grove){
    const a=rand()*6.283, r=Math.sqrt(rand())*18;
    x=-24+Math.cos(a)*r; z=-18+Math.sin(a)*r;
  } else {
    [x,z] = randPoint(53.5);
  }
  if(Math.hypot(x,z)>54 || !free(x,z,1.25)) continue;
  const k = rand();
  const t = k<0.36 ? pine(0.92+rand()*0.68) : roundTree(0.92+rand()*0.58, k>0.66);
  t.rotation.y = rand()*6.28; placeOnGround(t,x,z); addCol(x,z,0.55,3.2); n++;
}
for(let n=0,tries=0; n<64 && tries<900; tries++){
  const [x,z] = randPoint(54.5);
  if(!free(x,z,0.45)) continue;
  const b = makeBush(0.75 + rand()*0.68);
  b.rotation.y = rand()*6.28;
  placeOnGround(b,x,z);
  n++;
}

