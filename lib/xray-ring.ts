/**
 * Anneau de la lentille au niveau « complet » : un petit canevas WebGL2 limité à la zone de la lentille,
 * sans three.js. Il dessine le bord de la lentille avec une aberration chromatique (teintes froides : le rouge
 * est réservé à l'anomalie), un grain et une ligne de balayage. Le contenu révélé reste du HTML (masque CSS).
 */

const VERT = `#version 300 es
in vec2 aPos;
out vec2 vUv;
void main() { vUv = aPos * 0.5 + 0.5; gl_Position = vec4(aPos, 0.0, 1.0); }`;

const FRAG = `#version 300 es
precision mediump float;
in vec2 vUv;
out vec4 outColor;
uniform float uR;      // rayon en pixels CSS
uniform float uSize;   // taille du canevas en pixels CSS
uniform float uTime;
uniform float uOver;   // 0 = réticule réduit, 1 = au-dessus d'un élément radiographiable

float hash(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }

float ring(float d, float r, float w) { return exp(-pow((d - r) / w, 2.0)); }

void main() {
  vec2 p = (vUv - 0.5) * uSize;
  float d = length(p);
  float r = mix(10.0, uR, uOver);
  vec3 col = vec3(0.0);
  // Trois anneaux légèrement décalés : cyan, bleu, violet.
  col += vec3(0.35, 0.95, 1.0) * ring(d, r - 1.4, 1.1);
  col += vec3(0.50, 0.66, 1.0) * ring(d, r, 1.3);
  col += vec3(0.70, 0.55, 1.0) * ring(d, r + 1.4, 1.1);
  // Halo intérieur et grain, seulement dans la lentille.
  float inside = 1.0 - smoothstep(r - 2.0, r, d);
  float halo = smoothstep(r * 0.55, r, d) * inside * 0.18 * uOver;
  float grain = (hash(floor(p) + floor(uTime * 24.0)) - 0.5) * 0.10 * inside * uOver;
  float scanY = mod(uTime * 0.35, 1.0) * 2.0 - 1.0;
  float scan = exp(-pow((p.y / max(r, 1.0) - scanY) * 18.0, 2.0)) * inside * 0.22 * uOver;
  vec3 tint = vec3(0.50, 0.66, 1.0);
  col += tint * (halo + scan) + vec3(grain);
  // Graduations sur le bord (cotes).
  float a = atan(p.y, p.x);
  float tick = step(0.985, abs(cos(a * 12.0))) * ring(d, r + 6.0, 2.5) * uOver;
  col += tint * tick * 0.8;
  float alpha = clamp(max(max(col.r, col.g), col.b), 0.0, 1.0);
  outColor = vec4(col, alpha);
}`;

export function createRing(initialR: number) {
  const canvas = document.createElement('canvas');
  canvas.className = 'xray-ring';
  canvas.setAttribute('aria-hidden', 'true');
  document.body.appendChild(canvas);
  const gl = canvas.getContext('webgl2', { premultipliedAlpha: false, alpha: true, antialias: false });
  if (!gl) {
    canvas.remove();
    return { move() {}, resize() {}, destroy() {} };
  }

  const compile = (type: number, src: string) => {
    const s = gl.createShader(type)!;
    gl.shaderSource(s, src);
    gl.compileShader(s);
    return s;
  };
  const prog = gl.createProgram()!;
  gl.attachShader(prog, compile(gl.VERTEX_SHADER, VERT));
  gl.attachShader(prog, compile(gl.FRAGMENT_SHADER, FRAG));
  gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
    canvas.remove();
    return { move() {}, resize() {}, destroy() {} };
  }
  gl.useProgram(prog);
  const buf = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buf);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
  const loc = gl.getAttribLocation(prog, 'aPos');
  gl.enableVertexAttribArray(loc);
  gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
  gl.enable(gl.BLEND);
  gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
  const u = {
    r: gl.getUniformLocation(prog, 'uR'),
    size: gl.getUniformLocation(prog, 'uSize'),
    time: gl.getUniformLocation(prog, 'uTime'),
    over: gl.getUniformLocation(prog, 'uOver'),
  };

  let r = initialR;
  let size = 0;
  let x = -9999;
  let y = -9999;
  let over = 0;
  let overTarget = 0;
  let raf = 0;
  let last = performance.now();
  const start = last;

  const setSize = () => {
    size = Math.ceil(r * 2 + 40);
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = size * dpr;
    canvas.height = size * dpr;
    canvas.style.width = `${size}px`;
    canvas.style.height = `${size}px`;
    gl.viewport(0, 0, canvas.width, canvas.height);
  };
  setSize();

  const draw = (now: number) => {
    const dt = Math.min((now - last) / 1000, 0.1);
    last = now;
    over += (overTarget - over) * (1 - Math.exp(-dt * 10));
    canvas.style.transform = `translate3d(${x - size / 2}px, ${y - size / 2}px, 0)`;
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.uniform1f(u.r, r);
    gl.uniform1f(u.size, size);
    gl.uniform1f(u.time, (now - start) / 1000);
    gl.uniform1f(u.over, over);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    raf = document.hidden ? 0 : requestAnimationFrame(draw);
  };
  const onVisibility = () => {
    if (!document.hidden && !raf) raf = requestAnimationFrame(draw);
  };
  document.addEventListener('visibilitychange', onVisibility);
  raf = requestAnimationFrame(draw);
  document.documentElement.classList.add('xray-ring-on');

  return {
    move(nx: number, ny: number, isOver: boolean) {
      x = nx;
      y = ny;
      overTarget = isOver ? 1 : 0;
    },
    resize(nr: number) {
      r = nr;
      setSize();
    },
    destroy() {
      cancelAnimationFrame(raf);
      document.removeEventListener('visibilitychange', onVisibility);
      document.documentElement.classList.remove('xray-ring-on');
      canvas.remove();
      gl.getExtension('WEBGL_lose_context')?.loseContext();
    },
  };
}
