// Stillwood: four small picture engines (no library)
//  Tablet photos moving on a tablet, and the way in through its screen
//  Rooms  one room gives way to the next behind a sweeping pane of reeded glass
//  Slats  the next photo opens out of the middle of the last one, slat by slat
//  Book   pages that bend as they turn

// upright, or close to square: asked of the window itself, exactly as the stylesheet does, so pictures and page always agree
export const UP = matchMedia('(max-aspect-ratio:1/1)'), SQ = matchMedia('(max-aspect-ratio:5/4)'), PHONE = matchMedia('(max-aspect-ratio:1/1) and (max-width:600px)');

// how sharply the effects are drawn; the page lowers this by itself on a phone that cannot keep up
export const SHARP = { max: 1.75 };

const VS = 'attribute vec2 p;varying vec2 v;void main(){v=vec2(p.x*.5+.5,.5-p.y*.5);gl_Position=vec4(p,0.,1.);}';
const COVER = 'vec2 cov(vec2 u,float ia,float z,float f){float ca=res.x/res.y;vec2 s=(ca>ia?vec2(1.,ia/ca):vec2(ca/ia,1.))/z;return (u-.5)*s+vec2(clamp(f,s.x*.5,1.-s.x*.5),.5);}';

function context(canvas, o) {
  const opt = Object.assign({ alpha: false, antialias: false, depth: false, premultipliedAlpha: true, powerPreference: 'high-performance' }, o);
  return canvas.getContext('webgl2', opt) || canvas.getContext('webgl', opt);
}
function program(gl, vs, fs) {
  const p = gl.createProgram();
  for (const [t, s] of [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]]) {
    const h = gl.createShader(t); gl.shaderSource(h, s); gl.compileShader(h);
    if (!gl.getShaderParameter(h, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(h));
    gl.attachShader(p, h);
  }
  gl.linkProgram(p);
  if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p));
  const u = {}, n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS);
  for (let i = 0; i < n; i++) { const a = gl.getActiveUniform(p, i); u[a.name] = gl.getUniformLocation(p, a.name); }
  return { p, u };
}
async function picture(src) {
  const small = Math.min(innerWidth, innerHeight) < 700; // phones get lighter pictures
  try {
    const b = await (await fetch(src)).blob(), o = { premultiplyAlpha: 'none', colorSpaceConversion: 'none' };
    if (small) { o.resizeWidth = src.startsWith('book') ? 760 : 1500; o.resizeQuality = 'high'; }
    return await createImageBitmap(b, o);
  } catch (e) {
    const i = new Image(); i.src = src; await i.decode(); return i;
  }
}
function texture(gl, img, mip) {
  const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t);
  gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL, gl.NONE);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  const two = typeof WebGL2RenderingContext !== 'undefined' && gl instanceof WebGL2RenderingContext;
  if (mip && two) {
    gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
    const x = gl.getExtension('EXT_texture_filter_anisotropic'); if (x) gl.texParameterf(gl.TEXTURE_2D, x.TEXTURE_MAX_ANISOTROPY_EXT, Math.min(8, gl.getParameter(x.MAX_TEXTURE_MAX_ANISOTROPY_EXT)));
  } else gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  return { t, r: img.width / img.height };
}

// ---- one full-size picture surface with two pictures at a time
class Screen {
  constructor(canvas, fs, sources, focus) {
    this.focus = focus || []; this.c = canvas; this.src = sources; this.tex = []; this.ready = false; this.dirty = true;
    const gl = this.gl = context(canvas); if (!gl) throw new Error('no webgl');
    const q = this.q = program(gl, VS, fs); gl.useProgram(q.p);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const a = gl.getAttribLocation(q.p, 'p'); gl.enableVertexAttribArray(a); gl.vertexAttribPointer(a, 2, gl.FLOAT, false, 0, 0);
    gl.uniform1i(q.u.A, 0); gl.uniform1i(q.u.B, 1);
    canvas.addEventListener('webglcontextlost', e => { e.preventDefault(); this.ready = false; canvas.classList.remove('on'); });
  }
  async load() {
    if (this.loading) return this.loading;
    return this.loading = (async () => {
      const pics = await Promise.all(this.src.map(picture));
      // one upload per frame, so nothing stutters while the visitor scrolls
      for (const p of pics) { await new Promise(r => requestAnimationFrame(r)); this.tex.push(texture(this.gl, p)); p.close && p.close(); }
      this.size(); this.ready = true; this.dirty = true; this.c.classList.add('on');
    })();
  }
  size() {
    const d = Math.min(window.devicePixelRatio || 1, SHARP.max), w = Math.round(this.c.clientWidth * d), h = Math.round(this.c.clientHeight * d);
    if (w && h && (this.c.width !== w || this.c.height !== h)) { this.c.width = w; this.c.height = h; this.gl.viewport(0, 0, w, h); this.dirty = true; }
  }
  pair(a, b) {
    const { gl, tex } = this;
    gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, tex[a].t); gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, tex[b].t);
    gl.uniform1f(this.q.u.ra, tex[a].r); gl.uniform1f(this.q.u.rb, tex[b].r); gl.uniform2f(this.q.u.res, this.c.width, this.c.height); gl.uniform1f(this.q.u.fa, this.focus[a] ?? .5); gl.uniform1f(this.q.u.fb, this.focus[b] ?? .5);
  }
  paint() { this.gl.drawArrays(this.gl.TRIANGLES, 0, 3); }
}

export class Rooms extends Screen {
  constructor(canvas, sources, glass, focus) {
    super(canvas, `precision highp float;varying vec2 v;uniform sampler2D A,B;uniform vec2 res,m;uniform float ra,rb,t,ga,gb,fa,fb;${COVER}
    vec3 at(vec2 u,float e){vec2 d=u+m*.0065;d.y-=.035;return u.x<e?texture2D(B,cov(d,rb,1.045+.12*(1.-t),fb)).rgb:texture2D(A,cov(d,ra,1.045,fa)).rgb;}
    void main(){
      vec2 u=v;float W=.40,e=mix(-W*.5-.03,1.+W*.5+.03,t);
      float band=smoothstep(e-W*.5,e-W*.5+.0015,u.x)*(1.-smoothstep(e+W*.5-.0015,e+W*.5,u.x))*step(.0001,t)*step(t,.9999);
      float still=(1.-smoothstep(.2795,.281,u.x))*(u.x<e?gb:ga);
      float g=max(band,still);
      vec3 c;
      if(g<.001)c=at(u,e);
      else{
        float N=floor(res.x/res.y*44.),r=fract(u.x*N)-.5;
        vec2 q=vec2(u.x-r*.062,u.y);
        c=at(q,e)*.34+at(q+vec2(.007,.004),e)*.22+at(q-vec2(.007,.004),e)*.22+at(q+vec2(-.004,.011),e)*.11+at(q+vec2(.004,-.011),e)*.11;
        float s=cos(r*3.14159);c*=.60+.46*s*s;c+=vec3(.075,.058,.042)*smoothstep(.36,.5,r);c*=mix(1.,.86,still);
        c=mix(at(u,e),c,g);
      }
      gl_FragColor=vec4(c,1.);
    }`, sources, focus);
    this.glass = glass; this.a = 0; this.b = 0; this.t = 1; this.mx = 0; this.my = 0;
  }
  draw(mx, my) {
    if (!this.ready) return;
    if (Math.abs(mx - this.mx) + Math.abs(my - this.my) > .0004) { this.mx = mx; this.my = my; this.dirty = true; }
    if (!this.dirty) return; this.dirty = false;
    this.pair(this.a, this.b); const { gl, q: { u } } = this;
    gl.uniform1f(u.t, this.t); gl.uniform1f(u.ga, this.glass[this.a]); gl.uniform1f(u.gb, this.glass[this.b]); gl.uniform2f(u.m, this.mx, this.my); this.paint();
  }
}

export class Slats extends Screen {
  constructor(canvas, sources, focus) {
    super(canvas, `precision highp float;varying vec2 v;uniform sampler2D A,B;uniform vec2 res;uniform float ra,rb,t,z,fa,fb;${COVER}
    float ez(float x){x=clamp(x,0.,1.);return x<.5?4.*x*x*x:1.-pow(2.-2.*x,3.)*.5;}
    void main(){
      vec2 u=v;float N=res.x>res.y?11.:7.;float k=floor(u.x*N),d=abs(k-(N-1.)*.5)/((N-1.)*.5);
      float o=ez(t*1.5-d*.5),h=o*.503,y=u.y-.5,on=step(.0005,t);
      float w=1.5/res.y,ins=on*(1.-smoothstep(h-w,h+w,abs(y)));
      vec3 a=texture2D(A,cov(u,ra,1.03+z*.05+t*.07,fa)).rgb*(1.-.62*t);
      vec2 ub=u;ub.y-=sign(y)*(1.-o)*.085;
      vec3 b=texture2D(B,cov(ub,rb,1.03+.17*(1.-o),fb)).rgb*(.72+.28*o);
      vec3 c=mix(a,b,ins);
      c+=on*vec3(.36,.27,.18)*(1.-smoothstep(0.,w*2.5,abs(abs(y)-h)))*(1.-o)*.8;
      float j=abs(fract(u.x*N)-.5);c*=1.-on*.55*smoothstep(.488,.5,j)*(1.-smoothstep(.55,1.,o));
      gl_FragColor=vec4(c,1.);
    }`, sources, focus);
    this.pos = -1;
  }
  draw(pos) {
    if (!this.ready || (!this.dirty && Math.abs(pos - this.pos) < .0004)) return;
    this.pos = pos; this.dirty = false; const n = this.tex.length, i = Math.min(Math.floor(pos), n - 2), t = pos - i;
    this.pair(i, i + 1); this.gl.uniform1f(this.q.u.t, t); this.gl.uniform1f(this.q.u.z, i > 0 ? 0 : 1 - t); this.paint();
  }
}

// ---- the book
const mul = (a, b) => { const o = new Float32Array(16); for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) o[c * 4 + r] = a[r] * b[c * 4] + a[4 + r] * b[c * 4 + 1] + a[8 + r] * b[c * 4 + 2] + a[12 + r] * b[c * 4 + 3]; return o; };
const PH = 1440 / 1100;
export class Book {
  constructor(canvas, sources) {
    this.c = canvas; this.src = sources; this.tex = []; this.ready = false; this.q = -1; this.dirty = true;
    const gl = this.gl = context(canvas, { alpha: true, antialias: true, depth: true }); if (!gl) throw new Error('no webgl');
    this.pg = program(gl, `attribute vec2 p;uniform mat4 M;uniform float hinge,curl,lift,sx;varying vec2 v;varying vec3 n;varying vec3 w;
      void main(){float u=p.x,a=hinge+curl*u,x,z;
        if(abs(curl)<.001){x=u*cos(hinge);z=u*sin(hinge);}else{x=(sin(a)-sin(hinge))/curl;z=(cos(hinge)-cos(a))/curl;}
        v=p;n=vec3(-sin(a),0.,cos(a));w=vec3(x+sx,(p.y-.5)*${PH.toFixed(5)},z+lift);gl_Position=M*vec4(w,1.);}`,
      `precision highp float;varying vec2 v;varying vec3 n;varying vec3 w;uniform sampler2D F,B;uniform vec3 eye,flat3;uniform float blank,sh,se,mir;
      void main(){vec3 N=normalize(n);float f=dot(N,eye-w);vec2 u=vec2(f>0.?v.x:1.-v.x,1.-v.y);
        vec3 c=blank>.5?flat3:(f>0.?texture2D(F,u).rgb:texture2D(B,u).rgb);
        vec3 L=normalize(vec3(.42,.36,.92));float d=abs(dot(N,L));float lt=smoothstep(0.,.98,d);c*=mix(vec3(.66,.58,.50),vec3(1.07,1.065,1.05),lt);
        c*=mix(vec3(1.),vec3(.52,.42,.34),.72*exp(-v.x*13.)*(1.-blank));
        float s=mir>0.?w.x:-w.x;c*=mix(vec3(1.),vec3(.40,.29,.21),sh*(1.-smoothstep(se-.10,se+.36,s)));
        gl_FragColor=vec4(c,1.);}`);
    this.sd = program(gl, 'attribute vec2 p;uniform mat4 M;uniform vec4 box;varying vec2 v;void main(){v=(p-.5)*2.;gl_Position=M*vec4(box.x+v.x*(box.z+.42),box.y+v.y*(box.w+.42),-.03,1.);}',
      'precision highp float;varying vec2 v;uniform vec4 box;uniform float a;void main(){vec2 d=abs(v)*(box.zw+.42)-box.zw+.13;float r=length(max(d,0.))+min(max(d.x,d.y),0.);float s=1.-smoothstep(-.12,.40,r);gl_FragColor=vec4(vec3(.16,.075,.03)*s*s*a,s*s*a);}');
    const K = 44, d = []; for (let i = 0; i <= K; i++) d.push(i / K, 0, i / K, 1);
    this.N = d.length / 2; this.vb = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, this.vb); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(d), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0); gl.bindAttribLocation(this.pg.p, 0, 'p'); gl.bindAttribLocation(this.sd.p, 0, 'p'); gl.linkProgram(this.pg.p); gl.linkProgram(this.sd.p);
    for (const q of [this.pg, this.sd]) for (const k in q.u) q.u[k] = gl.getUniformLocation(q.p, k);
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.clearColor(0, 0, 0, 0);
    canvas.addEventListener('webglcontextlost', e => { e.preventDefault(); this.ready = false; canvas.classList.remove('on'); });
  }
  async load() {
    if (this.loading) return this.loading;
    return this.loading = (async () => {
      const pics = await Promise.all(this.src.map(picture));
      for (const p of pics) { await new Promise(r => requestAnimationFrame(r)); this.tex.push(texture(this.gl, p, true)); p.close && p.close(); }
      this.size(); this.ready = true; this.dirty = true; this.c.classList.add('on');
    })();
  }
  size() {
    const d = Math.min(window.devicePixelRatio || 1, SHARP.max + .25), w = Math.round(this.c.clientWidth * d), h = Math.round(this.c.clientHeight * d);
    if (w && h && (this.c.width !== w || this.c.height !== h)) { this.c.width = w; this.c.height = h; this.gl.viewport(0, 0, w, h); this.dirty = true; }
  }
  // q: how many leaves have been turned (0 closed .. leaves-1), mx/my: pointer, rise: 0 lying down .. 1 standing towards you
  // at: null for the whole book, or the point the camera looks at from close by (-.5 the left page, .5 the right one)
  draw(q, mx, my, rise, at = null) {
    if (!this.ready) return; const near = at !== null, key = q + mx * .37 + my * .73 + rise * 3.1 + (near ? at * 7.7 + 40 : 0);
    if (!this.dirty && Math.abs(key - this.key) < .0005) return; this.key = key; this.dirty = false;
    const { gl, pg, sd, c } = this, leaves = this.tex.length / 2, asp = c.width / c.height, f = 3.1, tight = asp < 1.2, low = c.clientHeight < 460;
    // camera far enough back for the open book to fit
    const open = Math.min(1, q), sx = -.5 * (1 - open), need = Math.max(PH * .5 / (low ? .610 + .060 * open : .735 + .085 * open), (asp < 1.1 ? .5 + .5 * open : 1) / asp / .93), cx = near ? at : 0;
    let dist = need * f + .15, cy = (low ? -.020 : -.018 + .010 * open) * need;
    // on small screens: exactly between the title (or, once open, the top bar) and the buttons
    if ((near || tight) && this.box) {
      const H = c.clientHeight, [a, b, z] = this.box, up = a + (b - a) * open, y = PH * .5 * Math.cos(.30), d = PH * .5 * Math.sin(.30), q = (z - up) / H, k = f * y;
      dist = Math.max((k + Math.sqrt(k * k + 4 * d * d * q * q)) / (2 * q), (near ? .5 : .5 + .5 * open) * f / asp / .94 + d); const s = 1 / (dist + d), t = 1 / (dist - d); cy = (2 * (1 - (up + z) / H) / f - y * (s - t)) / (s + t);
    }
    const n0 = dist * .4, f0 = dist * 2.2, P = new Float32Array([f / asp, 0, 0, 0, 0, f, 0, 0, 0, 0, -(f0 + n0) / (f0 - n0), -1, 0, 0, -2 * f0 * n0 / (f0 - n0), 0]);
    const ax = -.30 + my * .07 + (1 - rise) * -.5, ay = mx * .10, X = new Float32Array([1, 0, 0, 0, 0, Math.cos(ax), Math.sin(ax), 0, 0, -Math.sin(ax), Math.cos(ax), 0, 0, 0, 0, 1]), Y = new Float32Array([Math.cos(ay), 0, -Math.sin(ay), 0, 0, 1, 0, 0, Math.sin(ay), 0, Math.cos(ay), 0, 0, 0, 0, 1]), T = new Float32Array([1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, -cx, cy, -dist, 1]);
    const R = mul(X, Y), M = mul(P, mul(T, R)), eye = [R[0] * cx + R[2] * dist, R[4] * cx + R[6] * dist, R[8] * cx + R[10] * dist];
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.disable(gl.DEPTH_TEST); gl.useProgram(sd.p); gl.uniformMatrix4fv(sd.u.M, false, M);
    const hw = .5 + .5 * open; gl.uniform4f(sd.u.box, sx + .5 * (1 - open) + .03, -.05, hw, PH / 2); gl.uniform1f(sd.u.a, .62); this.quad(sd);
    gl.enable(gl.DEPTH_TEST); gl.depthFunc(gl.LEQUAL); gl.useProgram(pg.p); gl.uniformMatrix4fv(pg.u.M, false, M); gl.uniform3fv(pg.u.eye, eye); gl.uniform1i(pg.u.F, 0); gl.uniform1i(pg.u.B, 1); gl.uniform1f(pg.u.sx, sx);
    const cur = Math.min(Math.floor(q), leaves - 1), t = q - cur, st = .0055, turning = t > .0005 && cur < leaves - 1;
    const leaf = (i, h, k, z, s, e, m) => {
      gl.uniform1f(pg.u.hinge, h); gl.uniform1f(pg.u.curl, k); gl.uniform1f(pg.u.lift, z); gl.uniform1f(pg.u.sh, s); gl.uniform1f(pg.u.se, e); gl.uniform1f(pg.u.mir, m);
      if (i < 0) gl.uniform1f(pg.u.blank, 1);
      else { gl.uniform1f(pg.u.blank, 0); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, this.tex[i * 2].t); gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, this.tex[i * 2 + 1].t); }
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, this.N);
    };
    // the turning leaf
    const e = t * t * (3 - 2 * t), hard = cur === 0, lead = Math.min(1, t * 1.22), ee = lead * lead * (3 - 2 * lead), h = Math.PI * (hard ? e : ee), lag = Math.PI * (hard ? 0 : (Math.max(0, t * 1.22 - .22) ** 2 * (3 - 2 * Math.max(0, t * 1.22 - .22)) - ee)), edge = Math.abs(lag) < .001 ? Math.cos(h) : (Math.sin(h + lag) - Math.sin(h)) / lag;
    const amt = turning ? Math.sin(Math.PI * t) * .55 : 0;
    // page block edges, then the leaves still to come (right) and already read (left)
    gl.uniform3f(pg.u.flat3, .80, .71, .60);
    const rest = leaves - 1 - cur;
    for (let i = 0; i < 4; i++) { if (rest > 0 || cur > 0) { gl.uniform1f(pg.u.sx, sx + .010 - i * .0026); leaf(-1, 0, 0, -.022 + i * .004, 0, 0, 1); } if (q > .97) { gl.uniform1f(pg.u.sx, sx - .010 + i * .0026); leaf(-1, Math.PI, 0, -.022 + i * .004, 0, 0, -1); } }
    gl.uniform1f(pg.u.sx, sx);
    for (let i = leaves - 1; i > cur; i--) leaf(i, 0, 0, (leaves - i) * st * .5, i === cur + 1 && edge > 0 ? amt : 0, edge, 1);
    for (let i = 0; i < cur; i++) leaf(i, Math.PI, 0, (i + 1) * st * .5, i === cur - 1 && edge < 0 ? amt : 0, -edge, -1);
    leaf(cur, turning ? h : 0, turning ? lag : 0, (leaves - cur) * st * .5 * (1 - e) + (cur + 1) * st * .5 * e, 0, 0, 1);
  }
  quad(sd) {
    const { gl } = this; if (!this.qb) { this.qb = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, this.qb); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([0, 0, 1, 0, 0, 1, 1, 1]), gl.STATIC_DRAW); }
    gl.bindBuffer(gl.ARRAY_BUFFER, this.qb); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); gl.bindBuffer(gl.ARRAY_BUFFER, this.vb); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  }
}

// ---- the tablet: photos that keep moving on its screen, and the way into the page behind it
const SZ = [1600, 1200], TL = [497, 558], GP = [25, 28], MG = [29, 28], PITCH = TL[1] + GP[1], DIR = [1, -1, 1];
const quart = t => t < .5 ? 8 * t ** 4 : 1 - (2 - 2 * t) ** 4 / 2, lin = (a, b, t) => a + (b - a) * t, lim = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
// a square seen at an angle: unit square to four corners, and back
function quad(q) {
  const [[a, b], [c, d], [e, f], [g, h]] = q, x1 = c - e, x2 = g - e, x3 = a - c + e - g, y1 = d - f, y2 = h - f, y3 = b - d + f - h, D = x1 * y2 - x2 * y1, u = (x3 * y2 - x2 * y3) / D, v = (x1 * y3 - x3 * y1) / D;
  return [c - a + u * c, d - b + u * d, u, g - a + v * g, h - b + v * h, v, a, b, 1];
}
function back(m) {
  const [a, b, c, d, e, f, g, h, i] = m, A = e * i - f * h, B = f * g - d * i, C = d * h - e * g, D = a * A + b * B + c * C;
  return [A, c * h - b * i, b * f - c * e, B, a * i - c * g, c * d - a * f, C, b * g - a * h, a * e - b * d].map(x => x / D);
}
const through = (m, x, y) => { const w = m[2] * x + m[5] * y + m[8]; return [(m[0] * x + m[3] * y + m[6]) / w, (m[1] * x + m[4] * y + m[7]) / w]; };
export class Tablet {
  // pics: { wide:{src,w,h,q}, tall:{src,w,h,q,x,y} } where q is the screen's four corners as shares of the picture
  constructor(canvas, pics, files) {
    Object.assign(this, { c: canvas, pics, files, tex: {}, ready: false, pos: [0, 0, 0], go: [null, null, null], due: [1.5, .4, 2.6], clock: 0, spin: 0, lit: new Float32Array(12), any: 0, over: -1, t: 0 });
    const gl = this.gl = canvas.getContext('webgl2', { alpha: false, antialias: false, depth: false, powerPreference: 'high-performance' }); if (!gl) throw new Error('no webgl2');
    const v = '#version 300 es\nin vec2 p;out vec2 v;void main(){v=vec2(p.x*.5+.5,.5-p.y*.5);gl_Position=vec4(p,0.,1.);}';
    const f = `#version 300 es
    precision highp float;precision highp sampler2DArray;in vec2 v;out vec4 o;
    uniform sampler2D P,M,G,R;uniform sampler2DArray T;uniform mat3 Hi,Hp;uniform vec4 Mm,Rm;uniform vec2 par,gs;uniform vec3 pos,k;uniform float blur,gap,tm,glo,any,lit[12];
    const vec2 SZ=vec2(1600.,1200.),TL=vec2(497.,558.),GP=vec2(25.,28.),MG=vec2(29.,28.);const float PT=586.;
    float rb(vec2 p,vec2 h,float r){vec2 q=abs(p)-h+r;return length(max(q,0.))+min(max(q.x,q.y),0.)-r;}
    // a smooth, wide blur out of the smaller copies of the picture
    vec3 soft(vec2 uv,float l){vec2 z=vec2(textureSize(P,int(l))),p=uv*z-.5,i=floor(p),f=p-i,k0=(1.-f)*(1.-f)*(1.-f)/6.,k1=(4.-6.*f*f+3.*f*f*f)/6.,k3=f*f*f/6.,k2=1.-k0-k1-k3,g0=k0+k1,g1=k2+k3,a=(i-.5+k1/g0)/z,b=(i+1.5+k3/g1)/z;
      return g0.y*(g0.x*textureLod(P,a,l).rgb+g1.x*textureLod(P,vec2(b.x,a.y),l).rgb)+g1.y*(g0.x*textureLod(P,vec2(a.x,b.y),l).rgb+g1.x*textureLod(P,b,l).rgb);}
    vec3 scene(vec2 p){
      vec3 m=texture(M,p*Mm.zw+Mm.xy).rgb;vec2 q=p+(m.r-.62)*par;m=texture(M,q*Mm.zw+Mm.xy).rgb;q=p+(m.r-.62)*par;
      q+=m.g*vec2(sin(tm*.9+p.y*15.)+.5*sin(tm*1.63+p.x*24.),cos(tm*.71+p.x*12.))*vec2(.0014,.0011);
      vec3 c=texture(P,q).rgb;if(blur>.004){float l=blur*4.2,a=floor(l);vec2 h=.25*exp2(a)/vec2(textureSize(P,0));c=mix(c,mix(soft(q+h,a)+soft(q-h,a),soft(q+2.*h,a+1.)+soft(q-2.*h,a+1.),l-a)*.5,smoothstep(0.,.14,blur));}
      return c*(1.+m.b*(.038*sin(tm*.33)+.018*sin(tm*.87+1.)));
    }
    void main(){
      vec3 s=Hi*vec3(v,1.);vec2 u=s.xy/s.z,X=u*SZ,dx=dFdx(X),dy=dFdy(X);float e=.62*max(length(dx),length(dy));
      vec3 h=Hp*vec3(u,1.);vec2 p=h.xy/h.z;float ms=smoothstep(e,-e,rb(X-SZ*.5,SZ*.5,46.*(1.-gap)));
      vec3 c=ms>.998?vec3(0.):scene(p);
      if(ms>.002){
        vec3 b=vec3(.113,.104,.0885)*(1.07-.12*u.x);int ci=int(clamp(floor((X.x-MG.x+GP.x*.5)/(TL.x+GP.x)),0.,2.));float cf=float(ci),dir=ci==1?-1.:1.,kk=k[ci],lx=X.x-MG.x-cf*(TL.x+GP.x)-TL.x*.5,Y=X.y-MG.y+dir*kk*2.*PT;
        if(kk>0.&&(dir>0.?Y>2.*PT-GP.y*.5-gap*MG.y:Y<-GP.y*.5+gap*MG.y)){
          float Yr=Y-2.*dir*PT,r=clamp(floor((Yr+GP.y*.5)/PT),0.,1.);vec2 z=vec2(lx,Yr-r*PT-TL.y*.5),in_=gap*(GP*.5+1.),out_=gap*(MG+3.);
          vec2 lo=-TL*.5-vec2(ci==0?out_.x:in_.x,r<.5?out_.y:in_.y),hi=TL*.5+vec2(ci==2?out_.x:in_.x,r>.5?out_.y:in_.y);float m=smoothstep(e,-e,rb(z-(lo+hi)*.5,(hi-lo)*.5,26.*(1.-gap)));
          vec2 ru=vec2(X.x,Yr+MG.y)/SZ;b=mix(b,textureGrad(R,Rm.xy+ru*Rm.zw,dx/SZ*Rm.zw,dy/SZ*Rm.zw).rgb,m);
        }else{
          float ps=pos[ci],Yc=Y+ps*PT,r=floor((Yc+GP.y*.5)/PT),ly=Yc-r*PT-TL.y*.5,mv=sin(3.14159*fract(ps));int L=ci*4+int(mod(r+.5,4.));
          float d=rb(vec2(lx,ly),TL*.5,26.),m=smoothstep(e,-e,d),q=lit[L],zm=1./(1.+.075*q+.085*mv);vec2 w=vec2(lx,ly)/TL*zm;w.y+=.030*mv*dir*zm;
          vec3 t=textureGrad(T,vec3(w+.5,float(L)),dx/TL*zm*.85,dy/TL*zm*.85).rgb;t*=1.+.10*q-.34*any*(1.-q);b=mix(b,t,m);
        }
        float g=texture(G,u+gs).r*glo;b+=g*(1.-b)*vec3(1.,.93,.84);c=mix(c,b,ms);
      }
      o=vec4(c,1.);
    }`;
    const q = this.q = program(gl, v, f); gl.useProgram(q.p);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const a = gl.getAttribLocation(q.p, 'p'); gl.enableVertexAttribArray(a); gl.vertexAttribPointer(a, 2, gl.FLOAT, false, 0, 0);
    ['P', 'M', 'G', 'R', 'T'].forEach((n, i) => gl.uniform1i(q.u[n], i));
    canvas.addEventListener('webglcontextlost', e => { e.preventDefault(); this.ready = false; canvas.classList.remove('on'); });
  }
  get tall() { return UP.matches; }
  async load() {
    if (this.loading) return this.loading;
    return this.loading = (async () => {
      const { gl } = this, nx = () => new Promise(r => requestAnimationFrame(r)), F = this.files, small = Math.min(innerWidth, innerHeight) < 700, key = this.tall ? 'tall' : 'wide';
      const [p, m, g, t] = await Promise.all([picture(this.pics[key].src), picture(F.map), picture(F.gloss), fetch(small ? F.small : F.tiles).then(r => r.blob())]);
      const sheet = await createImageBitmap(t), w = sheet.width / 4, h = sheet.height / 3, cells = [];
      for (let i = 0; i < 12; i++) cells.push(await createImageBitmap(sheet, (i % 4) * w, (i / 4 | 0) * h, w, h, { premultiplyAlpha: 'none', colorSpaceConversion: 'none' }));
      await nx(); this.tex[key] = texture(gl, p, true); this.tex.m = texture(gl, m); this.tex.g = texture(gl, g); await nx();
      const T = this.tex.t = { t: gl.createTexture() }; gl.bindTexture(gl.TEXTURE_2D_ARRAY, T.t); gl.texStorage3D(gl.TEXTURE_2D_ARRAY, Math.floor(Math.log2(Math.max(w, h))) + 1, gl.RGBA8, w, h, 12);
      for (let i = 0; i < 12; i++) { gl.bindTexture(gl.TEXTURE_2D_ARRAY, T.t); gl.texSubImage3D(gl.TEXTURE_2D_ARRAY, 0, 0, 0, i, w, h, 1, gl.RGBA, gl.UNSIGNED_BYTE, cells[i]); cells[i].close(); if (i % 4 === 3) await nx(); }
      gl.bindTexture(gl.TEXTURE_2D_ARRAY, T.t); gl.generateMipmap(gl.TEXTURE_2D_ARRAY); for (const [a, b] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D_ARRAY, a, b);
      const x = gl.getExtension('EXT_texture_filter_anisotropic'); if (x) gl.texParameterf(gl.TEXTURE_2D_ARRAY, x.TEXTURE_MAX_ANISOTROPY_EXT, Math.min(4, gl.getParameter(x.MAX_TEXTURE_MAX_ANISOTROPY_EXT)));
      this.size(); this.ready = true; this.room();
    })();
  }
  // the living room comes a moment later, well before anyone gets there
  async room() { if (this.tex.r || this.rl) return; this.rl = true; try { this.tex.r = texture(this.gl, await picture(this.files.room), true); } catch (e) { this.rl = false; } }
  async other(key) { if (this.ol) return; this.ol = true; try { this.tex[key] = texture(this.gl, await picture(this.pics[key].src), true); } catch (e) {} this.ol = false; }
  size() {
    const d = Math.min(window.devicePixelRatio || 1, SHARP.max), w = Math.round(this.c.clientWidth * d), h = Math.round(this.c.clientHeight * d);
    if (w && h && (this.c.width !== w || this.c.height !== h)) { this.c.width = w; this.c.height = h; this.gl.viewport(0, 0, w, h); }
  }
  // where the picture sits in the window (the same sums as the still picture in the stylesheet)
  place(W, H) {
    const tall = UP.matches, p = tall ? this.pics.tall : this.pics.wide; let s, x, y;
    if (tall) { s = 1.02 * Math.max(Math.min(W / 750, H / 1004), H / p.h); x = W / 2 - p.w * s / 2; y = H * 1.012 - p.h * s; }
    else { s = 1.03 * Math.max(W / p.w, H / p.h); x = (W - p.w * s) * (SQ.matches ? .84 : .70); y = (H - p.h * s) * .60; }
    return { p, x, y, w: p.w * s, h: p.h * s, tall };
  }
  // photos step on by themselves, one column after another
  move(dt, hold) {
    this.t += dt; this.clock += dt;
    for (let c = 0; c < 3; c++) {
      const g = this.go[c]; if (g) { g.t = Math.min(1, g.t + dt / 1.55); this.pos[c] = lin(g.a, g.b, quart(g.t)); if (g.t >= 1) this.go[c] = null; continue; }
      if (hold) { this.due[c] = this.clock + [1.5, .4, 2.6][c]; continue; } if (this.over >= 0 && (this.over / 4 | 0) === c) { this.due[c] = Math.max(this.due[c], this.clock + .35); continue; }
      if (this.clock >= this.due[c]) { this.go[c] = { a: this.pos[c], b: Math.round(this.pos[c]) + DIR[c], t: 0 }; this.due[c] = Math.max(this.due[c] + 3.45, this.clock + 2.4); }
    }
    const k = 1 - Math.exp(-dt * 7); let top = 0; for (let i = 0; i < 12; i++) { this.lit[i] += ((i === this.over ? 1 : 0) - this.lit[i]) * k; top = Math.max(top, this.lit[i]); } this.any = top;
  }
  // which photo is under a point of the window, or -1
  hit(x, y) {
    if (!this.inv) return -1; const u = through(this.inv, x / this.W, y / this.H), X = u[0] * SZ[0] - MG[0], Y = u[1] * SZ[1]; if (u[0] < 0 || u[0] > 1 || u[1] < 0 || u[1] > 1) return -1;
    const c = Math.floor(X / (TL[0] + GP[0])); if (c < 0 || c > 2 || X - c * (TL[0] + GP[0]) > TL[0]) return -1; const Yc = Y - MG[1] + (this.pos[c] - DIR[c] * this.spin) * PITCH, r = Math.floor(Yc / PITCH); if (Yc - r * PITCH > TL[1]) return -1;
    return c * 4 + (((r % 4) + 4) % 4);
  }
  // the screen's four corners in the window at any moment of the way in, and the room picture on the glass:
  // r0 cropped to the tablet, r1 exactly where the page has it, most = how far it may already be towards r1 without showing its edge
  shape(W, H, f, cam, ax, ay, sx, sy, stage) {
    const n = (1 - cam) ** 2, q0 = f.p.q.map(([a, b]) => [f.x + a * f.w - ax * .40 * n, f.y + b * f.h - ay * .40 * n]), mid = q => [0, 1].map(i => (q[0][i] + q[1][i] + q[2][i] + q[3][i]) / 4), wide = q => (Math.hypot(q[1][0] - q[0][0], q[1][1] - q[0][1]) + Math.hypot(q[2][0] - q[3][0], q[2][1] - q[3][1])) / 2;
    const w1 = Math.max(W * 1.02, H * 1.02 * 4 / 3), h1 = w1 * .75, X0 = (W - w1) / 2, Y0 = (H - h1) / 2, m0 = mid(q0), s0 = wide(q0), big = Math.pow(w1 / s0, cam), g = w1 / s0 > 1.001 ? (big - 1) / (w1 / s0 - 1) : cam, turn = cam * cam * (3 - 2 * cam);
    const m = [lin(m0[0], W / 2, g), lin(m0[1], H / 2, g)], R1 = [[-.5, -.375], [.5, -.375], [.5, .375], [-.5, .375]], qz = q0.map((p, i) => [0, 1].map(j => m[j] + lin((p[j] - m0[j]) / s0, R1[i][j], turn) * s0 * big));
    const inv = back(quad(qz.map(p => [p[0] / W, p[1] / H]))), sw = 4 / 3 / (2560 / 1441), fx = lim((W / 2 - stage.x) / stage.w, sw / 2, 1 - sw / 2);
    const r0 = [fx - sw / 2, 0, sw, 1], r1 = [(X0 - stage.x - sx) / stage.w, (Y0 - stage.y - sy) / stage.h, w1 / stage.w, h1 / stage.h], seen = [[0, 0], [1, 0], [1, 1], [0, 1]].map(p => through(inv, ...p)), tiny = .003;
    let most = 1; for (const i of [0, 1]) for (const e of [lim(Math.min(...seen.map(p => p[i]))), lim(Math.max(...seen.map(p => p[i])))]) { const A = r0[i] + e * r0[i + 2], B = r1[i] + e * r1[i + 2] - A; if (A + B < -tiny) most = Math.min(most, (A + tiny) / -B); if (A + B > 1 + tiny) most = Math.min(most, (1 + tiny - A) / B); }
    return { inv, r0, r1, most: lim(most) };
  }
  // the latest start that still lets the room picture settle smoothly; worked out once for each window size
  begin(W, H, f, stage) {
    const key = W + 'x' + H; if (this.bk === key) return this.b0; this.bk = key; const M = []; for (let i = 0; i <= 60; i++) M.push(this.shape(W, H, f, i / 60, 0, 0, 0, 0, stage).most);
    for (this.b0 = 0; this.b0 < .94; this.b0 += .02) { let ok = true; for (let i = 0; i <= 60 && ok; i++) { const x = lim((i / 60 - this.b0) / (1 - this.b0)); if (x * x * (3 - 2 * x) > M[i] + .004) ok = false; } if (ok) break; }
    return this.b0;
  }
  // cam 0 the scene .. 1 inside the screen, k how far the room has pushed each column of photos out, gap 1 = no more gaps
  draw({ cam, k, gap, mx, my, stage }) {
    if (!this.ready) return; const { gl, q: { u }, c } = this, W = this.W = c.clientWidth, H = this.H = c.clientHeight, f = this.place(W, H), key = f.tall ? 'tall' : 'wide', base = this.tex[key];
    if (!base) { this.other(key); if (this.on) { this.on = false; c.classList.remove('on'); } return; }
    const n = (1 - cam) ** 2, ax = mx * W * .0165, ay = my * H * .013, S = this.shape(W, H, f, cam, ax, ay, -mx * W * .007, -my * H * .006, stage), inv = this.inv = S.inv, b0 = this.begin(W, H, f, stage), x = lim((cam - b0) / (1 - b0)), t = x * x * (3 - 2 * x), rm = S.r0.map((a, i) => lin(a, S.r1[i], t));
    const o = f.tall ? [f.p.x / 1672, f.p.y / 941, f.p.w / 1672, f.p.h / 941] : [0, 0, 1, 1];
    gl.uniformMatrix3fv(u.Hi, false, inv); gl.uniformMatrix3fv(u.Hp, false, quad(f.p.q)); gl.uniform4fv(u.Mm, o); gl.uniform4fv(u.Rm, rm); gl.uniform2f(u.par, ax / f.w * n, ay / f.h * n); gl.uniform2f(u.gs, mx * .022, my * .016);
    gl.uniform3f(u.pos, ...this.pos.map((p, i) => p - DIR[i] * this.spin)); gl.uniform3f(u.k, ...(this.tex.r ? k : [0, 0, 0])); gl.uniform1f(u.gap, gap); gl.uniform1f(u.tm, this.t % 2000); gl.uniform1f(u.blur, lim((cam - .05) / .6)); gl.uniform1f(u.glo, .12 * lim(1 - cam * 1.6)); gl.uniform1f(u.any, this.any); gl.uniform1fv(u['lit[0]'], this.lit);
    [base.t, this.tex.m.t, this.tex.g.t, (this.tex.r || base).t].forEach((x, i) => { gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, x); }); gl.activeTexture(gl.TEXTURE4); gl.bindTexture(gl.TEXTURE_2D_ARRAY, this.tex.t.t);
    gl.drawArrays(gl.TRIANGLES, 0, 3); if (!this.on) { this.on = true; c.classList.add('on'); }
  }
}
