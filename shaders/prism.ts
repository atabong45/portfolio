/**
 * Shaders du prisme de verre hexagonal (conception 5.2).
 * Réfraction simulée : la direction de vue est réfractée trois fois (un indice par canal R, G, B) puis
 * échantillonne un environnement procédural (pas de texture à charger). Fresnel sur les bords, arêtes accentuées.
 * Les shaders sont gardés en chaînes TypeScript : aucun chargeur supplémentaire au build.
 */

export const prismVertex = /* glsl */ `
varying vec3 vViewPos;
varying vec3 vWorld;
varying vec2 vUv;
void main() {
  vUv = uv;
  vWorld = (modelMatrix * vec4(position, 1.0)).xyz;
  vec4 mv = modelViewMatrix * vec4(position, 1.0);
  vViewPos = mv.xyz;
  gl_Position = projectionMatrix * mv;
}
`;

const common = /* glsl */ `
uniform vec3 uAccent;
uniform vec3 uPaper;
uniform float uGlow;
uniform float uBeamY;
varying vec3 vViewPos;
varying vec3 vWorld;
varying vec2 vUv;

// Environnement procédural en espace vue : faisceau blanc venant de la gauche, halo teinté à droite.
vec3 env(vec3 d) {
  float base = 0.012 + 0.05 * (d.y * 0.5 + 0.5);
  float beam = pow(max(-d.x, 0.0), 14.0) * 1.6;
  float halo = pow(max(d.x, 0.0), 22.0) * 0.55;
  float sky = pow(max(d.y, 0.0), 6.0) * 0.12;
  return vec3(base + sky) + uPaper * beam + uAccent * halo * uGlow;
}

vec3 shadeGlass(out float alpha, float edge) {
  vec3 N = normalize(cross(dFdx(vViewPos), dFdy(vViewPos)));
  vec3 V = normalize(-vViewPos);
  float facing = clamp(dot(N, V), 0.0, 1.0);
  float fresnel = pow(1.0 - facing, 3.0);

  vec3 I = -V;
  vec3 rR = refract(I, N, 1.0 / 1.43);
  vec3 rG = refract(I, N, 1.0 / 1.50);
  vec3 rB = refract(I, N, 1.0 / 1.58);
  vec3 refr = vec3(env(rR).r, env(rG).g, env(rB).b);
  vec3 refl = env(reflect(I, N));

  vec3 edgeColor = mix(uPaper, uAccent, 0.45);
  // Trace du faisceau dans le verre : blanc à l'entrée, teinté par la facette à la sortie.
  float dy = (vWorld.y - uBeamY) / 0.07;
  float streak = exp(-dy * dy) * smoothstep(-1.2, -0.6, vWorld.x);
  float halo = exp(-dy * dy * 0.04) * 0.18;
  vec3 streakColor = mix(uPaper, uAccent, smoothstep(-0.7, 0.8, vWorld.x));
  vec3 col = refr * 0.9 + refl * fresnel * 0.8 + edgeColor * edge * 0.95 + streakColor * (streak * 0.9 + halo * uGlow);
  col += uPaper * 0.025;
  float lum = dot(refr, vec3(0.333));
  alpha = clamp(0.09 + fresnel * 0.5 + edge * 0.85 + lum * 0.55 + streak * 0.6 + halo * 0.4, 0.0, 1.0);
  return col;
}
`;

/** Faces latérales : arêtes repérées par les coordonnées UV du cylindre à 6 segments. */
export const prismSideFragment = /* glsl */ `
${common}
void main() {
  float u = fract(vUv.x * 6.0);
  float du = min(u, 1.0 - u) / fwidth(vUv.x * 6.0);
  float dv = min(vUv.y, 1.0 - vUv.y) / fwidth(vUv.y);
  float edge = 1.0 - smoothstep(0.6, 1.8, min(du, dv));
  float alpha;
  vec3 col = shadeGlass(alpha, edge);
  gl_FragColor = vec4(col, alpha);
}
`;

/** Bouchons : contour hexagonal calculé en coordonnées polaires (sommets à 30° + k·60°). */
export const prismCapFragment = /* glsl */ `
${common}
const float PI = 3.141592653589793;
void main() {
  vec2 p = vUv - 0.5;
  float r = length(p);
  float a = atan(p.y, p.x);
  float sector = mod(a - PI / 6.0, PI / 3.0) - PI / 6.0;
  float rEdge = 0.5 * cos(PI / 6.0) / cos(sector);
  float d = (rEdge - r) / max(fwidth(r), 1e-4);
  float edge = 1.0 - smoothstep(0.6, 1.8, d);
  float alpha;
  vec3 col = shadeGlass(alpha, edge);
  gl_FragColor = vec4(col, alpha * 0.85);
}
`;

/** Faisceau : quadrilatère additif, cœur gaussien qui s'élargit avec la distance. */
export const beamVertex = /* glsl */ `
varying vec2 vUv;
void main() {
  vUv = uv;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}
`;

export const beamFragment = /* glsl */ `
uniform vec3 uColor;
uniform float uIntensity;
uniform float uSpread;
uniform float uFadeIn;
uniform float uFadeOut;
varying vec2 vUv;
void main() {
  float x = vUv.x;
  float sigma = mix(0.10, uSpread, x);
  float y = (vUv.y - 0.5) / sigma;
  float core = exp(-y * y * 2.2);
  float along = smoothstep(0.0, uFadeIn, x) * (1.0 - smoothstep(1.0 - uFadeOut, 1.0, x));
  float a = core * along * uIntensity;
  gl_FragColor = vec4(uColor * a, a);
}
`;
