/**
 * 渲染管線 (Render pipeline) — M2
 *
 * Replaces the legacy EffectComposer/UnrealBloom chain, which silently disabled MSAA
 * (jaggies) and ran without tone mapping (washed-out, clipped colours).
 *
 *   RenderPass (HalfFloat, MSAA x4)  →  N8AO ambient occlusion  →
 *   EffectPass[ Bloom(mipmap) → ToneMapping(Neutral) → ColorGrade → Vignette ]  (→ SMAA when no MSAA)
 */
import * as THREE from 'three';
import {
  EffectComposer, RenderPass, EffectPass, Effect, BlendFunction,
  BloomEffect, ToneMappingEffect, ToneMappingMode, SMAAEffect, SMAAPreset, VignetteEffect,
} from 'postprocessing';
import { N8AOPostPass } from 'n8ao';

/**
 * 風格化調色：在感知空間 (gamma ~2.2) 進行冷暖分離、柔和 S 對比與飽和度微調，
 * 避免在線性空間對 0.5 做對比度導致暗部細節被壓黑，最後再轉回線性交由 EffectPass 輸出。
 */
const gradeFrag = /* glsl */`
uniform vec3 uLift;
uniform vec3 uGamma;
uniform vec3 uGain;
uniform float uSaturation;
uniform float uContrast;
uniform vec3 uShadowTint;
uniform vec3 uHighlightTint;

void mainImage(const in vec4 inputColor, const in vec2 uv, out vec4 outputColor){
  vec3 lin = max(inputColor.rgb, vec3(0.0));
  // 轉至感知空間，讓 0.5 對應視覺中灰
  vec3 c = pow(clamp(lin, 0.0, 1.0), vec3(1.0 / 2.2));
  float l = dot(c, vec3(0.2126, 0.7152, 0.0722));

  // 冷暖分離（陰影柔和冷紫藍、高光溫暖奶油金）
  c *= mix(uShadowTint, vec3(1.0), smoothstep(0.04, 0.52, l));
  c *= mix(vec3(1.0), uHighlightTint, smoothstep(0.45, 0.98, l));

  // Lift / Gamma / Gain
  c = uGain * (c + uLift * (1.0 - c));
  c = pow(max(c, 0.0), 1.0 / uGamma);

  // 柔和對比（保留暗部層次）
  c = clamp((c - 0.48) * uContrast + 0.48, 0.0, 1.0);

  // 自然飽和度（高飽和處自動收斂，防止螢光過飽和）
  float l2 = dot(c, vec3(0.2126, 0.7152, 0.0722));
  float chroma = length(c - vec3(l2));
  float satBoost = mix(uSaturation, 1.0 + (uSaturation - 1.0) * 0.45, smoothstep(0.25, 0.65, chroma));
  c = clamp(mix(vec3(l2), c, satBoost), 0.0, 1.0);

  outputColor = vec4(pow(c, vec3(2.2)), inputColor.a);
}`;

export class ColorGradeEffect extends Effect {
  constructor() {
    super('ColorGradeEffect', gradeFrag, {
      blendFunction: BlendFunction.NORMAL,
      uniforms: new Map([
        ['uLift', new THREE.Uniform(new THREE.Vector3(0.008, 0.006, 0.012))],
        ['uGamma', new THREE.Uniform(new THREE.Vector3(1.01, 1.01, 1.0))],
        ['uGain', new THREE.Uniform(new THREE.Vector3(1.0, 1.0, 1.0))],
        ['uSaturation', new THREE.Uniform(1.10)],
        ['uContrast', new THREE.Uniform(1.045)],
        ['uShadowTint', new THREE.Uniform(new THREE.Vector3(0.95, 0.96, 1.04))],
        ['uHighlightTint', new THREE.Uniform(new THREE.Vector3(1.03, 1.005, 0.96))],
      ]),
    });
  }
  setMood(dayF, sunsetF, nightF) {
    const sh = this.uniforms.get('uShadowTint').value;
    const hi = this.uniforms.get('uHighlightTint').value;
    // 白天清爽通透、黃昏溫暖琥珀金、夜晚靜謐星藍
    sh.set(
      0.95 - nightF * 0.03 + sunsetF * 0.02,
      0.96 - sunsetF * 0.02,
      1.04 + nightF * 0.04
    );
    hi.set(
      1.025 + sunsetF * 0.045 - nightF * 0.03,
      1.005 + sunsetF * 0.005,
      0.965 - sunsetF * 0.035 + nightF * 0.05
    );
    this.uniforms.get('uSaturation').value = 1.09 + dayF * 0.03 + sunsetF * 0.04;
    this.uniforms.get('uContrast').value = 1.04 + sunsetF * 0.02 + nightF * 0.02;
  }
}

/**
 * @param {THREE.WebGLRenderer} renderer
 * @param {{mobile:boolean}} env
 */
export function createPipeline(renderer, scene, camera, env) {
  const maxSamples = renderer.capabilities.maxSamples || 0;
  const composer = new EffectComposer(renderer, {
    frameBufferType: THREE.HalfFloatType,
    multisampling: Math.min(4, maxSamples),
  });
  const renderPass = new RenderPass(scene, camera);
  composer.addPass(renderPass);

  const ao = new N8AOPostPass(scene, camera, innerWidth, innerHeight);
  Object.assign(ao.configuration, {
    aoRadius: 1.45,
    distanceFalloff: 0.85,
    intensity: 2.1,
    color: new THREE.Color(0x2d213d),
    halfRes: env.mobile,
    depthAwareUpsampling: true,
    gammaCorrection: false,
    screenSpaceRadius: false,
  });
  ao.setQualityMode(env.mobile ? 'Performance' : 'Medium');
  composer.addPass(ao);

  const bloom = new BloomEffect({
    mipmapBlur: true,
    luminanceThreshold: 0.90,
    luminanceSmoothing: 0.22,
    intensity: 0.52,
    radius: 0.70,
  });
  const tone = new ToneMappingEffect({ mode: ToneMappingMode.NEUTRAL });
  const grade = new ColorGradeEffect();
  const vignette = new VignetteEffect({ offset: 0.36, darkness: 0.34 });
  const smaa = new SMAAEffect({ preset: SMAAPreset.HIGH });

  const effects = [bloom, tone, grade, vignette];
  if (composer.multisampling === 0) effects.push(smaa);
  const effectPass = new EffectPass(camera, ...effects);
  composer.addPass(effectPass);

  const api = {
    composer, ao, bloom, tone, grade, vignette, effectPass,
    /** 'high' | 'medium' | 'low' */
    setQuality(q) {
      ao.enabled = q !== 'low';
      ao.configuration.halfRes = env.mobile || q === 'medium';
      ao.setQualityMode(q === 'high' && !env.mobile ? 'Medium' : 'Performance');
      composer.multisampling = Math.min(
        q === 'high' ? 4 : q === 'medium' ? (env.mobile ? 2 : 4) : 2,
        maxSamples
      );
    },
    setMood(dayF, sunsetF, nightF) {
      grade.setMood(dayF, sunsetF, nightF);
    },
    setSize(w, h) { composer.setSize(w, h); },
    render(dt) { composer.render(dt); },
  };
  return api;
}
