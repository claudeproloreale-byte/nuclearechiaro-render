// Dalla puntata 20 — palco: resa fotografica (ACES), antialiasing 4×, bagliore, grana e vignettatura, filtro «videocassetta anni '80»;
// il primo piano (scritte, mascotte nell'angolo) si disegna DOPO, nitido e con i colori esatti.
import { THREE, W, H } from '/comune/base.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';
export function creaPalco(hud, hudCam, livelli = []) {
  const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true }); renderer.setPixelRatio(1); renderer.setSize(W, H); renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFShadowMap;
  const rt = new THREE.WebGLRenderTarget(W, H, { type: THREE.HalfFloatType, samples: 4 }); const comp = new EffectComposer(renderer, rt); comp.setSize(W, H);
  const dummy = new THREE.Scene(), mondo = new RenderPass(dummy, new THREE.PerspectiveCamera()); comp.addPass(mondo);
  const pulisci = new ShaderPass({ uniforms: { tDiffuse: { value: null } }, vertexShader: 'varying vec2 u; void main(){ u = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }', fragmentShader: 'varying vec2 u; uniform sampler2D tDiffuse; void main(){ vec4 c = texture2D(tDiffuse, u); bvec3 ok = lessThan(abs(c.rgb), vec3(1000.0)); gl_FragColor = vec4(ok.r ? clamp(c.r, 0.0, 5.0) : 5.0, ok.g ? clamp(c.g, 0.0, 5.0) : 5.0, ok.b ? clamp(c.b, 0.0, 5.0) : 5.0, 1.0); }' }); comp.addPass(pulisci);
  const bloom = new UnrealBloomPass(new THREE.Vector2(W / 2, H / 2), 0.2, 0.5, 1.0); bloom.highPassUniforms.smoothWidth.value = 0.55; comp.addPass(bloom); comp.addPass(new OutputPass());
  const film = new ShaderPass({ uniforms: { tDiffuse: { value: null }, t: { value: 0 }, vhs: { value: 0 }, buio: { value: 0 }, vig: { value: 0.3 }, res: { value: new THREE.Vector2(W, H) } },
    vertexShader: 'varying vec2 u; void main(){ u = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }',
    fragmentShader: `varying vec2 u; uniform sampler2D tDiffuse; uniform float t, vhs, buio, vig; uniform vec2 res;
      float h(vec2 p){ return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
      void main(){ vec2 q = u;
        float riga = floor(u.y * 240.0); q.x += vhs * (0.0025 * sin(u.y * 38.0 + t * 7.0) + 0.0022 * (h(vec2(riga, floor(t * 24.0))) - 0.5));
        float banda = smoothstep(0.035, 0.0, abs(fract(u.y + t * 0.22) - 0.5)); q.x += vhs * banda * 0.022 * (h(vec2(riga, floor(t * 30.0) + 3.0)) - 0.3);
        float c = vhs * 0.0055; vec3 col = vec3(texture2D(tDiffuse, q + vec2(c, 0.0)).r, texture2D(tDiffuse, q).g, texture2D(tDiffuse, q - vec2(c, 0.0)).b);
        vec3 v = mix(vec3(dot(col, vec3(0.3, 0.59, 0.11))), col, 0.78) * vec3(1.06, 1.0, 0.88) + vec3(0.035, 0.018, 0.035);
        v *= 0.90 + 0.10 * sin(u.y * res.y * 3.14159 / 2.0 * (960.0 / res.y)); v += banda * 0.10; v += 0.07 * (h(vec2(floor(u.x * 270.0), riga) + floor(t * 30.0)) - 0.5); col = mix(col, v, vhs);
        vec2 d = (u - vec2(0.5, 0.52)) * vec2(0.85, 1.0); col *= 1.0 - (vig + 0.25 * vhs) * smoothstep(0.28, 0.75, length(d));
        col += (h(u * res + fract(t) * 91.7) - 0.5) * 0.0; col = mix(col, vec3(0.012, 0.02, 0.045), buio); gl_FragColor = vec4(col, 1.0); }` });
  comp.addPass(film); const out = document.createElement('canvas'); out.width = W; out.height = H; document.body.appendChild(out); const g = out.getContext('2d');
  return { renderer, film: film.uniforms, bloom,
    // disegna n sottofotogrammi e li media: mosso di camera vero nei passaggi veloci
    render(prepara, n) { for (let i = 0; i < n; i++) { const { scene, camera, exp } = prepara(i / n);
        mondo.scene = scene; mondo.camera = camera; renderer.toneMapping = THREE.NeutralToneMapping; renderer.toneMappingExposure = exp; comp.render();
        renderer.toneMapping = THREE.NoToneMapping; renderer.autoClear = false; renderer.setRenderTarget(null); renderer.clearDepth(); renderer.render(hud, hudCam); for (const [a, b] of livelli) { renderer.clearDepth(); renderer.render(a, b); } renderer.autoClear = true;
        g.globalAlpha = 1 / (i + 1); g.drawImage(renderer.domElement, 0, 0); } g.globalAlpha = 1; } };
}
