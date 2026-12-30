// Bản wow: lụa vàng (WebGL) và kính soi da theo thanh cuộn
const it = matchMedia("(prefers-reduced-motion: reduce)").matches;
const dau = document.querySelector(".dau"), soi = document.querySelector(".soi"), muc = soi ? [...soi.querySelectorAll("li")] : [];
const kinhDv = document.querySelector(".vong-dv"), man = document.querySelector(".man");
const vong = document.querySelector(".vong i"), kep = (x) => Math.min(1, Math.max(0, x));
// Màn hình quá thấp hoặc máy tắt hiệu ứng: xếp 4 dịch vụ lần lượt, không ghim kính
const tinh = it || !soi || innerHeight < 600;
if (!tinh) document.documentElement.classList.add("dong");

function cuon() {
  dau.classList.toggle("cuon", scrollY > 30);
  if (kinhDv && !it) kinhDv.style.setProperty("--xoay", `${scrollY / innerHeight * 260}deg`);
  if (tinh) return;
  const o = soi.getBoundingClientRect();
  const p = kep((dau.offsetHeight - o.top) / (o.height - innerHeight + dau.offsetHeight));
  const s = p * 4, dang = Math.min(3, Math.floor(s + .12));
  vong.style.setProperty("--xoay", `${p * 540}deg`);
  muc.forEach((m, i) => {
    if (i) m.style.setProperty("--mo", kep((s - i + .5) / .5).toFixed(3));
    m.classList.toggle("dang", i === dang);
    m.classList.toggle("qua", s >= i + 1 && i < 3);
  });
}
addEventListener("scroll", cuon, { passive: true });
addEventListener("resize", cuon);
cuon();

// Nút đặt lịch trong kính: chọn sẵn dịch vụ rồi cuộn tới form
soi?.addEventListener("click", (e) => {
  const a = e.target.closest("[data-dv]");
  if (!a) return;
  e.preventDefault();
  document.querySelector(`#dich-vu [data-slug="${a.dataset.dv}"]`).selected = true;
  document.querySelector("#dat-lich").scrollIntoView();
});

const cv = document.querySelector("#lua"), gl = cv.getContext("webgl", { antialias: false, alpha: false, powerPreference: "low-power" });
if (gl) {
  const FS = `precision highp float;
uniform vec2 R; uniform float T, S, V; uniform vec3 M;
vec3 lua(vec3 nen, vec2 p, float k, float y0, float rong, float dam) {
  float x = p.x, t = T * .22 + k * 9.;
  float c = y0 + .15 * sin(x * 1.5 + t + k * 2.) + .06 * sin(x * 3.3 - t * 1.4 + k);
  c += exp(-pow((x - M.x) * 2.2, 2.)) * (M.y - c) * .32 * M.z;
  float xoan = sin(x * 1.15 - t * .7 + k * 1.9);
  float w = rong * (.3 + .7 * sqrt(xoan * xoan + .02)) ;
  float v = (p.y - c) / w;
  float a = smoothstep(1., .97, abs(v));
  float g = v * 2.6 + x * 2.4 * (1. + k * .2) + sin(x * 2.1 + t) * 1.3;
  float n = .5 + .5 * sin(g + sin(g * 1.7 - t) * .55);
  float sang = pow(n, 9.) + .5 * pow(.5 + .5 * sin(g * 2.3 + 1.2 + t * .6), 16.);
  vec3 toi = mix(vec3(.82, .58, .19), vec3(.88, .66, .25), smoothstep(-.5, .5, xoan));
  vec3 m = mix(toi, vec3(.99, .87, .56), smoothstep(.05, .85, n));
  m = mix(m, vec3(1., .965, .85), min(sang, 1.) * .8);
  float vien = smoothstep(.93, .985, abs(v));
  m = mix(m, vec3(1., .93, .68), vien * .8);
  float bong = smoothstep(1.7, .7, length(vec2(0., (p.y - c + .035) / w))) * (1. - a);
  nen = mix(nen, nen * vec3(.95, .89, .76), bong * .5 * dam);
  float ve = smoothstep(0., .5, V * 3.4 - 1.2 * k * .3 - (x + 1.1) );
  return mix(nen, m, a * dam * ve);
}
void main() {
  vec2 p = (gl_FragCoord.xy * 2. - R) / R.y;
  float tl = R.x / R.y;
  p.x *= mix(1.45, 1., smoothstep(.6, 1.4, tl));
  p.x = p.x / max(tl, 1.) * 1.3;
  vec3 m = mix(vec3(1., .985, .95), vec3(.985, .945, .84), .5 + .5 * p.x * .6 - p.y * .2);
  float l = S * .5;
  m = lua(m, p, 1., .42 + l * .5, .30, .42);
  m = lua(m, p, 2., -.12 + l * .28, .27, .62);
  m = lua(m, p, 3., -.60 + l * .1, .32, .86);
  gl_FragColor = vec4(m, 1.);
}`;
  const dich = (l, s) => { const o = gl.createShader(l); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) console.error(gl.getShaderInfoLog(o)); return o; };
  const ct = gl.createProgram();
  gl.attachShader(ct, dich(gl.VERTEX_SHADER, "attribute vec2 a; void main(){ gl_Position = vec4(a, 0., 1.); }"));
  gl.attachShader(ct, dich(gl.FRAGMENT_SHADER, FS));
  gl.linkProgram(ct); gl.useProgram(ct);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0); gl.bindAttribLocation(ct, 0, "a"); gl.vertexAttribPointer(gl.getAttribLocation(ct, "a"), 2, gl.FLOAT, false, 0, 0);
  const u = Object.fromEntries(["R", "T", "S", "V", "M"].map((k) => [k, gl.getUniformLocation(ct, k)]));
  const chuot = { x: 0, y: 0, z: 0, tx: 0, ty: 0, tz: 0 };
  addEventListener("pointermove", (e) => { if (e.pointerType !== "mouse") return; chuot.tx = (e.clientX / innerWidth * 2 - 1) * 1.3; chuot.ty = 1 - e.clientY / innerHeight * 2; chuot.tz = 1; }, { passive: true });
  document.addEventListener("pointerleave", () => { chuot.tz = 0; });
  const co = () => { const d = Math.min(devicePixelRatio || 1, 1.5); cv.width = Math.min(1920, innerWidth * d); cv.height = cv.width * innerHeight / innerWidth; gl.viewport(0, 0, cv.width, cv.height); };
  let cu = 0, t0 = 0, S = 0;
  const ve = (t) => {
    t0 ||= t;
    for (const k of ["x", "y", "z"]) chuot[k] += (chuot["t" + k] - chuot[k]) * .06;
    if (kinhDv && !it) { kinhDv.style.setProperty("--ngang", `${(chuot.x * 6).toFixed(2)}deg`); kinhDv.style.setProperty("--ngua", `${(-chuot.y * 6).toFixed(2)}deg`); }
    S += (scrollY / innerHeight - S) * .1;
    gl.uniform2f(u.R, cv.width, cv.height);
    gl.uniform1f(u.T, it ? 6 : t / 1000);
    gl.uniform1f(u.S, it ? 0 : Math.sin(S * .9));
    gl.uniform1f(u.V, it ? 9 : (t - t0) / 1800);
    gl.uniform3f(u.M, chuot.x, chuot.y, it ? 0 : chuot.z);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  };
  co();
  addEventListener("resize", () => { co(); if (it) ve(0); });
  if (it) ve(0);
  else {
    // Ngừng vẽ khi đã cuộn qua phần có lụa, để đỡ tốn pin
    const lap = (t) => { cu = 0; if ((soi || man).getBoundingClientRect().bottom > 0) { ve(t); cu = requestAnimationFrame(lap); } };
    const chay = () => { if (!cu) cu = requestAnimationFrame(lap); };
    addEventListener("scroll", chay, { passive: true });
    chay();
  }
}