// ─────────────────────────────────────────────────────────────
//  첫 화면 뒤 밤바다 (WebGL)
//  영상 파일 없이 화면에서 바로 그리는 바다. 달빛이 물결에 부서지는 장면.
//  · 해상도를 낮춰 그리고 필름 입자(CSS)를 얹어 영상처럼 보이게 한다. 초당 30장.
//  · 화면 밖이거나 탭이 숨으면 멈춘다. '동작 줄이기'면 멈춘 한 장면만 그린다.
//  · WebGL 이 안 되는 기기에서는 아무것도 하지 않는다 (CSS 배경이 대신 보인다).
//  site.js 가 시네마 스타일 첫 화면에서만 불러온다:  HeroSea.mount(요소, { still })
// ─────────────────────────────────────────────────────────────
(function () {
  const VERT = "attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}";

  const FRAG = `
#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif
uniform vec2 uRes;
uniform float uTime;
uniform vec3 uMoon;     // 달: x 위치, 수평선 위 높이, 크기 배율
uniform float uHorizon; // 수평선 높이 (화면 가운데 = 0)

const float CAM_H = 2.1;
const float FOCAL = 1.55;
const vec3 MOON = vec3(1.0, 0.9, 0.76);

float hash(vec2 p) {
  vec3 q = fract(vec3(p.xyx) * 0.1031);
  q += dot(q, q.yzx + 33.33);
  return fract((q.x + q.y) * q.z);
}

float noise(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  float a = hash(i), b = hash(i + vec2(1.0, 0.0));
  float c = hash(i + vec2(0.0, 1.0)), d = hash(i + vec2(1.0, 1.0));
  return mix(mix(a, b, u.x), mix(c, d, u.x), u.y) * 2.0 - 1.0;
}

float fbm(vec2 p) {
  float s = 0.0, a = 0.5;
  for (int i = 0; i < 4; i++) { s += a * noise(p); p = p * 2.03 + 17.1; a *= 0.5; }
  return s * 0.5 + 0.5;
}

// 파도 높이: 방향을 조금씩 튼 물결을 겹친다. 마루는 뾰족하게, 골은 넓게.
float sea(vec2 p, float t, int detail) {
  vec2 d = p.yx;                 // 첫 물결은 수평선과 나란히, 보는 쪽으로 밀려온다
  float h = 0.0, a = 0.30, f = 0.36;
  for (int i = 0; i < 5; i++) {
    if (i >= detail) break;
    vec2 q = d * f;
    float w = 0.5 + 0.5 * sin(q.x + t * (0.55 + 0.22 * float(i)) + 1.6 * noise(q * 0.45 + float(i) * 3.7));
    h += a * (pow(w, 2.4) - 0.3);
    d = mat2(0.8, 0.6, -0.6, 0.8) * d + vec2(5.3, -2.1);
    a *= 0.5;
    f *= 2.07;
  }
  return h;
}

vec3 moonDir() {
  return normalize(vec3(uMoon.x, uMoon.y, FOCAL));
}

vec3 sky(vec3 rd, bool clouds) {
  vec3 L = moonDir();
  float y = max(rd.y, 0.0);
  vec3 col = mix(vec3(0.020, 0.031, 0.035), vec3(0.0016, 0.0032, 0.0046), pow(y, 0.38));
  float m = max(dot(rd, L), 0.0);
  float size = uMoon.z;
  col += MOON * (pow(m, 9000.0 / size) * 0.5 + pow(m, 260.0) * 0.05 + pow(m, 14.0) * 0.012);
  col += MOON * smoothstep(1.0 - 0.000085 * size, 1.0 - 0.00006 * size, m) * 2.2;
  if (clouds && rd.y > 0.0) {
    vec2 uv = rd.xz / (rd.y + 0.11) + vec2(uTime * 0.012, 0.0);
    float c = smoothstep(0.42, 0.86, fbm(uv * vec2(0.55, 1.1)));
    vec3 lit = mix(vec3(0.006, 0.010, 0.012), MOON * 0.16, pow(m, 24.0));
    col = mix(col, lit, c * 0.85 * smoothstep(0.0, 0.09, rd.y));
  }
  return col;
}

void main() {
  vec2 uv = (gl_FragCoord.xy - 0.5 * uRes) / uRes.y;
  vec3 rd = normalize(vec3(uv.x, uv.y - uHorizon, FOCAL));
  vec3 col;

  if (rd.y >= -0.002) {
    col = sky(rd, true);
  } else {
    float dist = CAM_H / -rd.y;
    vec2 p = rd.xz * dist;
    float t = uTime;
    // 멀리 있는 물결은 잘게 반짝이지 않도록 덜 그리고, 더 넓게 본다
    int detail = dist < 18.0 ? 5 : (dist < 45.0 ? 4 : 3);
    float e = 0.012 + dist * 0.0045;
    float h = sea(p, t, detail);
    vec3 n = normalize(vec3(h - sea(p + vec2(e, 0.0), t, detail), e, h - sea(p + vec2(0.0, e), t, detail)));
    n = normalize(mix(n, vec3(0.0, 1.0, 0.0), smoothstep(30.0, 160.0, dist) * 0.55));

    vec3 L = moonDir();
    float fres = 0.02 + 0.98 * pow(1.0 - max(dot(n, -rd), 0.0), 5.0);
    vec3 r = reflect(rd, n);
    r.y = abs(r.y);
    vec3 water = vec3(0.0012, 0.0045, 0.0060) + vec3(0.004, 0.018, 0.020) * smoothstep(-0.05, 0.25, h);
    col = mix(water, sky(r, false), fres);
    float g = max(dot(r, L), 0.0);
    col += MOON * (pow(g, 600.0) * 3.2 + pow(g, 60.0) * 0.06);
    col = mix(col, sky(vec3(rd.x, 0.0, rd.z), false), 1.0 - exp(-dist * 0.012));
  }

  col = 1.0 - exp(-col * 1.6);          // 필름처럼 밝은 곳을 부드럽게
  col = pow(col, vec3(1.0 / 2.2));
  col = col * vec3(0.95, 1.0, 1.0) + 0.012; // 살짝 청록, 검정을 살짝 띄운다
  // 필름 입자: 장면마다 바뀌는 고운 노이즈 (어두운 곳에서 조금 더 보이게)
  float grain = hash(gl_FragCoord.xy + fract(uTime * 7.3) * 517.0) - 0.5;
  col += grain * mix(0.05, 0.025, col.g);
  gl_FragColor = vec4(col, 1.0);
}`;

  function mount(host, opts) {
    opts = opts || {};
    const canvas = document.createElement("canvas");
    canvas.className = "cine-canvas";
    canvas.setAttribute("aria-hidden", "true");
    const gl = canvas.getContext("webgl", { alpha: false, antialias: false, depth: false, powerPreference: "low-power", preserveDrawingBuffer: false });
    if (!gl) return null;

    function shader(type, src) {
      const s = gl.createShader(type);
      gl.shaderSource(s, src);
      gl.compileShader(s);
      return gl.getShaderParameter(s, gl.COMPILE_STATUS) ? s : null;
    }
    const vs = shader(gl.VERTEX_SHADER, VERT);
    const fs = shader(gl.FRAGMENT_SHADER, FRAG);
    if (!vs || !fs) return null;
    const prog = gl.createProgram();
    gl.attachShader(prog, vs);
    gl.attachShader(prog, fs);
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return null;
    gl.useProgram(prog);

    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const loc = gl.getAttribLocation(prog, "a");
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
    const U = {};
    ["uRes", "uTime", "uMoon", "uHorizon"].forEach((n) => (U[n] = gl.getUniformLocation(prog, n)));

    host.appendChild(canvas);

    // 그리는 해상도: 화면보다 낮게 (필름 입자가 덮어 준다). 느리면 더 낮춘다.
    let scale = 1, w = 0, h = 0;
    const MAX_PIXELS = 520000;
    function resize() {
      const cw = host.clientWidth, ch = host.clientHeight;
      if (!cw || !ch) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      let k = dpr * scale;
      if (cw * ch * k * k > MAX_PIXELS) k = Math.sqrt(MAX_PIXELS / (cw * ch));
      w = Math.max(2, Math.round(cw * k));
      h = Math.max(2, Math.round(ch * k));
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w;
        canvas.height = h;
        gl.viewport(0, 0, w, h);
      }
      // 달은 화면 오른쪽 위. 세로 화면은 수평선을 내리고 달을 올려, 가운데 제목 뒤가 어두운 하늘이 되게
      const aspect = cw / ch;
      const wide = aspect > 1;
      gl.uniform2f(U.uRes, w, h);
      gl.uniform3f(U.uMoon, wide ? Math.min(0.36 * aspect, 0.62) : 0.3 * aspect, wide ? 0.17 : 0.3, wide ? 1 : 0.8);
      gl.uniform1f(U.uHorizon, wide ? -0.02 : -0.15);
    }

    const T0 = 40; // 처음부터 자연스러운 물결이 보이도록 시간을 조금 앞당겨 시작
    let time = T0, last = 0, raf = 0, running = false, shown = false;
    let frames = 0, slowFrames = 0;
    const still = !!opts.still;

    function draw() {
      gl.uniform1f(U.uTime, time);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      if (!shown) {
        shown = true;
        canvas.classList.add("is-ready");
      }
    }

    function tick(now) {
      raf = requestAnimationFrame(tick);
      if (!last) last = now;
      const dt = now - last;
      if (dt < 1000 / 31) return; // 초당 30장
      last = now;
      time += Math.min(dt, 100) / 1000;
      const t0 = performance.now();
      draw();
      // 처음 60장 동안 너무 느리면 해상도를 낮춘다
      if (frames < 60) {
        frames++;
        if (performance.now() - t0 > 12 || dt > 50) slowFrames++;
        if (frames === 60 && slowFrames > 20 && scale > 0.5) {
          scale *= 0.7;
          frames = 0;
          slowFrames = 0;
          resize();
        }
      }
    }

    function play() {
      if (running || still) return;
      running = true;
      last = 0;
      raf = requestAnimationFrame(tick);
    }
    function pause() {
      running = false;
      cancelAnimationFrame(raf);
    }

    resize();
    draw();
    if ("ResizeObserver" in window) {
      new ResizeObserver(() => { resize(); if (!running) draw(); }).observe(host);
    } else {
      addEventListener("resize", () => { resize(); if (!running) draw(); });
    }
    canvas.addEventListener("webglcontextlost", (e) => { e.preventDefault(); pause(); canvas.remove(); });

    return { play, pause, canvas };
  }

  window.HeroSea = { mount };
})();
