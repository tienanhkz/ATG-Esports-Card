// Gói thư viện cho màn mở thẻ (site/open.js). Dựng lại:
//   npm i three@0.188.0 gsap@3.15.1 && npx esbuild tools/fx-lib.js --bundle --minify --format=esm --outfile=site/lib/fx.js
export { gsap } from 'gsap';
export {
  WebGLRenderer, Scene, PerspectiveCamera, Group, Mesh, Points, LineSegments, MeshBasicMaterial, ShaderMaterial,
  BufferGeometry, Float32BufferAttribute, PlaneGeometry, BoxGeometry, CylinderGeometry, CircleGeometry, RingGeometry,
  CanvasTexture, SRGBColorSpace, NeutralToneMapping, LinearFilter, Color, Vector2, Vector3, AdditiveBlending, DoubleSide, BackSide, RepeatWrapping, WebGLRenderTarget, HalfFloatType,
} from 'three';
export { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
export { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
export { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
export { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
