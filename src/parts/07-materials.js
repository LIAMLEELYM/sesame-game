/* ============ 7. 材質與角色恆色系統（M2：64 階柔繪卡通漸層 + 吃真實陰影與絨毛輪廓光的角色材質 + 法線等距描邊） ============ */
// 64 階柔繪風格化 Cel Ramp：保留繪本色塊層次，同時消除球面與屋頂的生硬色階斷層
const gradSize = 64;
const gradData = new Uint8Array(gradSize);
for(let i = 0; i < gradSize; i++){
  const u = i / (gradSize - 1);
  const s1 = 1 / (1 + Math.exp(-(u - 0.28) * 26));
  const s2 = 1 / (1 + Math.exp(-(u - 0.58) * 24));
  const s3 = 1 / (1 + Math.exp(-(u - 0.86) * 28));
  const v = 0.54 + 0.21 * s1 + 0.17 * s2 + 0.08 * s3;
  gradData[i] = Math.round(Math.min(1, Math.max(0, v)) * 255);
}
const grad = new THREE.DataTexture(gradData, gradSize, 1, THREE.RedFormat);
grad.minFilter = grad.magFilter = THREE.LinearFilter;
grad.wrapS = grad.wrapT = THREE.ClampToEdgeWrapping;
grad.needsUpdate = true;

const matCache = {};
function toon(hex, opts={}){
  const key = hex + JSON.stringify(opts);
  if(!matCache[key]) matCache[key] = new THREE.MeshToonMaterial({color:hex, gradientMap:grad, ...opts});
  return matCache[key];
}
const windowMat = new THREE.MeshBasicMaterial({color:0xa8c8e0});

// 專屬角色絨毛卡通材質 (charToon)：
// 1. 基於 MeshToonMaterial 擴充，完整支援真實 4K 場景陰影接收、頂點漸層色 (vertexColors) 與 N8AO 深度法線！
// 2. 保留 82%+ 恆定固有色相（黃昏與夜晚不發紫發髒），同時疊加細膩三階光影、柔和樹蔭投影、暖燈反光與動物森友會風絨毛輪廓光 (Peach-Fuzz Fresnel Rim)！
const charLightDir = new THREE.Vector3(0.4, 0.85, 0.35).normalize();
const charRimColor = new THREE.Color(0xfff1dc);
const charLightShade = { value: 1.0 };
const charSharedUniforms = {
  uCharLightDir: { value: charLightDir },
  uCharBrightness: { value: 1.0 },
  uCharRimColor: { value: charRimColor },
  uCharRimStrength: { value: 0.26 }
};
const charMatCache = {};
function charToon(hex, opts={}){
  const key = String(hex) + (opts.vertexColors ? ':vc' : '') + (opts.roughRim !== undefined ? ':' + opts.roughRim : '');
  if(charMatCache[key]) return charMatCache[key];
  const rimMul = opts.roughRim !== undefined ? opts.roughRim : 1.0;
  const m = new THREE.MeshToonMaterial({
    color: hex,
    gradientMap: grad,
    ...opts
  });
  m.onBeforeCompile = (shader) => {
    shader.uniforms.uCharLightDir = charSharedUniforms.uCharLightDir;
    shader.uniforms.uCharBrightness = charSharedUniforms.uCharBrightness;
    shader.uniforms.uCharRimColor = charSharedUniforms.uCharRimColor;
    shader.uniforms.uCharRimStrength = { value: 0.24 * rimMul };
    shader.fragmentShader = shader.fragmentShader
      .replace(
        '#include <common>',
        `#include <common>
        uniform vec3 uCharLightDir;
        uniform float uCharBrightness;
        uniform vec3 uCharRimColor;
        uniform float uCharRimStrength;`
      )
      .replace(
        'vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;',
        `vec3 lDirV = normalize((viewMatrix * vec4(uCharLightDir, 0.0)).xyz);
        vec3 upV = normalize((viewMatrix * vec4(0.0, 1.0, 0.0, 0.0)).xyz);
        float ndl = dot(geometryNormal, lDirV) * 0.5 + 0.5;
        float cel = 0.83 + smoothstep(0.24, 0.40, ndl) * 0.12 + smoothstep(0.60, 0.78, ndl) * 0.10;

        // 從實際燈光解出真實陰影遮蔽與營火／提燈近距離暖光，讓角色真正融入樹蔭與燈火之中
        vec3 safeBase = max(diffuseColor.rgb, vec3(0.025));
        vec3 rawDirect = reflectedLight.directDiffuse * 3.14159265 / safeBase;
        float directLuma = dot(rawDirect, vec3(0.299, 0.587, 0.114));
        float shadowMod = mix(0.84, 1.03, smoothstep(0.04, 0.65, directLuma));
        vec3 warmLocalGlow = max(rawDirect - vec3(0.95), vec3(0.0)) * 0.16;

        // 天地微幅冷暖反光：下巴與肚肚帶一點暖奶色反光，頭頂帶清透天空光
        float upFactor = dot(geometryNormal, upV) * 0.5 + 0.5;
        vec3 hemiTint = mix(vec3(0.97, 0.94, 0.93), vec3(1.01, 1.015, 1.035), upFactor);

        // 絨毛輪廓邊緣光 (Velvet Fresnel Rim)
        float fres = pow(1.0 - saturate(dot(geometryNormal, geometryViewDir)), 2.75);
        float rimMask = smoothstep(-0.15, 0.75, dot(geometryNormal, upV)) * (0.35 + 0.65 * smoothstep(0.1, 0.85, ndl));
        vec3 velvetRim = uCharRimColor * (fres * rimMask * uCharRimStrength) * mix(vec3(0.55), vec3(1.0), shadowMod);

        vec3 outgoingLight = diffuseColor.rgb * (cel * shadowMod * uCharBrightness) * hemiTint
                           + diffuseColor.rgb * warmLocalGlow
                           + velvetRim
                           + totalEmissiveRadiance;`
      );
  };
  m.customProgramCacheKey = () => 'sesame-chartoon-v2-' + rimMul;
  charMatCache[key] = m;
  return m;
}

// 法線外推自適應描邊材質 (Normal-Extruded Adaptive Outline)：取代舊版單純放大 1.042 倍導致偏心穿模的描邊
const outlineUniforms = {
  uOutlineColor: { value: new THREE.Color(0x493850) },
  uOutlineWidth: { value: 0.022 }
};
const outlineMat = new THREE.ShaderMaterial({
  side: THREE.BackSide,
  uniforms: outlineUniforms,
  vertexShader: `
    uniform float uOutlineWidth;
    void main(){
      vec3 radDir = length(position) > 1e-4 ? normalize(position) : normal;
      vec3 dir = normalize(normal * 0.84 + radDir * 0.16);
      vec4 mvCenter = modelViewMatrix * vec4(position, 1.0);
      float distScale = clamp((-mvCenter.z) * 0.105, 0.62, 1.40);
      vec3 extruded = position + dir * (uOutlineWidth * distScale);
      vec4 mvPos = modelViewMatrix * vec4(extruded, 1.0);
      mvPos.z -= 0.026 * distScale;
      gl_Position = projectionMatrix * mvPos;
    }
  `,
  fragmentShader: `
    uniform vec3 uOutlineColor;
    void main(){
      gl_FragColor = vec4(uOutlineColor, 1.0);
      #include <colorspace_fragment>
    }
  `
});

function updateCharMaterials(dayF, sunCol){
  charSharedUniforms.uCharBrightness.value = 0.89 + 0.13 * dayF;
  if(sunCol){
    charRimColor.setRGB(1, 0.96, 0.90).lerp(sunCol, 0.38);
  }
  outlineUniforms.uOutlineColor.value.setRGB(0.28, 0.22, 0.32).multiplyScalar(0.72 + 0.34 * dayF);
}

function flat(geo){ const g = geo.index ? geo.toNonIndexed() : geo; g.computeVertexNormals(); return g; }
function mk(geo, material, x=0,y=0,z=0, parent=scene, cast=true, withOutline=false){
  const m = new THREE.Mesh(geo, material); m.position.set(x,y,z);
  m.castShadow = cast; m.receiveShadow = true; parent.add(m);
  if(withOutline){
    const ol = new THREE.Mesh(geo, outlineMat);
    ol.castShadow = false;
    ol.receiveShadow = false;
    m.add(ol);
  }
  return m;
}
function makeContactShadowTex(){
  const c = document.createElement('canvas'); c.width = c.height = 128;
  const x = c.getContext('2d');
  const g = x.createRadialGradient(64,64,4,64,64,60);
  g.addColorStop(0,'rgba(34,22,48,0.40)');
  g.addColorStop(0.52,'rgba(34,22,48,0.17)');
  g.addColorStop(1,'rgba(34,22,48,0)');
  x.fillStyle=g; x.fillRect(0,0,128,128);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}
const contactShadowMat = new THREE.MeshBasicMaterial({map:makeContactShadowTex(), transparent:true, depthWrite:false, polygonOffset:true, polygonOffsetFactor:-1});
function addContactShadow(parent, radius, yOff=0.03){
  const m = new THREE.Mesh(new THREE.PlaneGeometry(radius*2, radius*2), contactShadowMat);
  m.rotation.x = -Math.PI/2;
  m.position.y = yOff;
  parent.add(m);
  return m;
}
