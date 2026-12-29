import { STRIDE, type Builder, type Part } from './geometry';
import { add, lookAt, mix, mul, multiply, norm, ortho, perspective, sub, type V3 } from './math';
import type { Camera } from './scenes';

const VS = `#version 300 es
layout(location=0) in vec3 p; layout(location=1) in vec3 n; layout(location=2) in vec3 c; layout(location=3) in vec3 m;
uniform mat4 VP, LVP; uniform vec3 off; out vec3 wp, wn, col, mt; out vec4 lp;
void main(){ wp=p; wn=n; col=c; mt=m; lp=LVP*vec4(p+off+n*.012,1.); gl_Position=VP*vec4(p+off,1.); wp=p; }`;
const FS = `#version 300 es
precision highp float; precision highp sampler2DShadow;
in vec3 wp, wn, col, mt; in vec4 lp; out vec4 o;
uniform vec3 eye, sun; uniform vec3 off; uniform float alpha, glow, dim, open; uniform sampler2DShadow sh;
float h(vec3 p){ p=fract(p*.3183099+.1); p*=17.; return fract(p.x*p.y*p.z*(p.x+p.y+p.z)); }
float ns(vec3 x){ vec3 i=floor(x), f=fract(x); f=f*f*(3.-2.*f);
 return mix(mix(mix(h(i),h(i+vec3(1,0,0)),f.x),mix(h(i+vec3(0,1,0)),h(i+vec3(1,1,0)),f.x),f.y),mix(mix(h(i+vec3(0,0,1)),h(i+vec3(1,0,1)),f.x),mix(h(i+vec3(0,1,1)),h(i+1.),f.x),f.y),f.z); }
float fbm(vec3 p){ return ns(p)*.5+ns(p*2.1)*.27+ns(p*4.3)*.15+ns(p*9.1)*.08; }
vec3 env(vec3 d, float r){ // soft studio: floor bounce, wall band, ceiling panels
 float t=d.y*.5+.5; vec3 e=mix(vec3(.42,.43,.45),vec3(.74,.77,.81),smoothstep(.1,.9,t));
 float w=mix(.03,.45,r); float k=smoothstep(.55-w,.55+w,sin(d.x*3.+d.z*2.)*.5+.5); return e*(.42+.75*k); }
void main(){
 vec3 N=normalize(wn), V=normalize(eye-wp-off); if(dot(N,V)<0.) N=-N;
 vec3 a=col; float metal=mt.x, r=mt.y; int pt=int(mt.z+.5); vec3 q=wp;
 vec2 uv=abs(N.x)>.7?q.zy:(abs(N.y)>.7?q.xz:q.xy);
 if(pt==1){ float f=fbm(q*3.); a*=.84+.32*f; float holes=smoothstep(.84,.88,ns(q*30.)); a*=1.-.12*holes; vec2 bd=abs(fract(uv/vec2(1.2,.6))-.5); a*=1.-.1*smoothstep(.494,.499,max(bd.x,bd.y)); }
 else if(pt==2){ float s=ns(q*26.)+.5*ns(q*61.); a*=.86+.2*s; r+=.12*(s-.7); vec2 x=abs(fract(uv/vec2(1.2,.4))-.5); a*=1.-.05*smoothstep(.3,.5,x.x); }
 else if(pt==3){ float s=ns(q*vec3(38.,38.,38.)); N=normalize(N+.10*vec3(s-.5,ns(q*31.+7.)-.5,ns(q*35.+3.)-.5)); vec2 g=abs(fract(uv*28.)-.5); a*=.93+.08*s-.05*smoothstep(.42,.5,max(g.x,g.y)); }
 else if(pt==4){ vec2 b=uv/vec2(.4,.2); b.x+=.5*mod(floor(b.y),2.); vec2 f=fract(b); vec2 e2=min(f,1.-f)*vec2(.4,.2); float j=1.-smoothstep(.004,.009,min(e2.x,e2.y)); a*=.82+.3*fbm(vec3(floor(b)*3.1,1.)+q*9.); a=mix(a,vec3(.62,.61,.59),j*.7); }
 else if(pt==5){ vec2 f=abs(fract((uv-vec2(.3,.1))/.6)-.5); float g=smoothstep(.478,.482,max(f.x,f.y)); a*=1.-.10*smoothstep(.62,.7,ns(q*90.))*(1.-g); a=mix(a,vec3(.72),g*.55); }
 else if(pt==6){ a*=.9+.25*ns(q*vec3(8.,60.,60.)); }
 r=clamp(r,.12,1.); a*=1.-.45*dim; a=mix(a,vec3(dot(a,vec3(.33))),dim*.6);
 vec3 L=normalize(sun), H=normalize(L+V); float nl=max(dot(N,L),0.), nh=max(dot(N,H),0.), nv=max(dot(N,V),.02), vh=max(dot(V,H),0.);
 float a2=r*r*r*r, dd=nh*nh*(a2-1.)+1.; float D=a2/(3.1416*dd*dd); float k=(r+1.)*(r+1.)/8.; float G=(nl/(nl*(1.-k)+k+1e-4))*(nv/(nv*(1.-k)+k));
 vec3 F0=mix(vec3(.04),a,metal); vec3 F=F0+(1.-F0)*pow(1.-vh,5.); vec3 sp=D*G*F/(4.*nl*nv+1e-3);
 float s=0.; vec3 l=lp.xyz/lp.w*.5+.5; if(all(greaterThan(l,vec3(0.)))&&all(lessThan(l,vec3(1.)))){ for(int x=-1;x<=1;x++)for(int y=-1;y<=1;y++) s+=texture(sh,vec3(l.xy+vec2(x,y)*.0007,l.z-.0012)); s/=9.; } else s=1.;
 vec3 lit=((1.-F)*(1.-metal)*a/3.1416+sp)*nl*s*vec3(2.55,2.45,2.3);
 float up=N.y*.5+.5; float occ=max(open,mix(.62,1.,smoothstep(4.05,2.7,wp.y+max(-N.y,0.)*.2))); 
 lit+=a*(1.-metal)*mix(vec3(.27,.275,.29),vec3(.33,.35,.385),up)*occ;
 vec3 R=reflect(-V,N); vec3 Fr=F0+(max(vec3(1.-r),F0)-F0)*pow(1.-nv,5.); lit+=env(R,r)*Fr*mix(1.,.75,r)*occ;
 vec3 f2=normalize(vec3(-L.x,.2,L.z)); lit+=a*(1.-metal)*max(dot(N,f2),0.)*.18;
 lit=lit*(2.51*lit+.03)/(lit*(2.43*lit+.59)+.14); lit=pow(clamp(lit,0.,1.),vec3(1./2.2));
 float rim=pow(1.-nv,2.); lit=mix(lit,vec3(.79,.54,.10),glow*(.22+.5*rim));
 o=vec4(lit,alpha); }`;
const DEPTH_FS = `#version 300 es
precision mediump float; void main(){}`;
const PICK_FS = `#version 300 es
precision highp float; uniform float id; out vec4 o; void main(){ o=vec4(id/255.,0.,0.,1.); }`;

export interface ViewState { visible: (p: Part) => boolean; focus: string[]; selected: string | null; explode: number }
interface Prog { p: WebGLProgram; u: (n: string) => WebGLUniformLocation | null }

/** Small WebGL2 renderer: shadow map, physically based shading and element picking. */
export class Engine {
  private gl: WebGL2RenderingContext;
  private main: Prog; private depth: Prog; private pick: Prog;
  private vao: WebGLVertexArrayObject; private vbo: WebGLBuffer;
  private shadowTex: WebGLTexture; private shadowFb: WebGLFramebuffer;
  private alpha = new Map<string, number>();
  private now: Camera; private goal: Camera;
  private raf = 0; private last = 0; private dead = false; private shadowKey = '';
  private vp: Float32Array = new Float32Array(16); private eye: V3 = [0, 0, 0];
  private sun: V3; private lvp: Float32Array;
  state: ViewState = { visible: (p) => !p.hiddenByDefault, focus: [], selected: null, explode: 0 };
  private ex = 0; private studio = false;
  parts: Part[]; onFrame: () => void = () => {};
  still = matchMedia('(prefers-reduced-motion: reduce)').matches;

  constructor(private canvas: HTMLCanvasElement, scene: Builder, camera: Camera) {
    const gl = canvas.getContext('webgl2', { antialias: true, alpha: true, premultipliedAlpha: false, preserveDrawingBuffer: false });
    if (!gl) throw new Error('WebGL2 is not available');
    this.gl = gl; this.parts = scene.parts; this.now = { ...camera }; this.goal = { ...camera };
    this.main = this.program(VS, FS); this.depth = this.program(VS, DEPTH_FS); this.pick = this.program(VS, PICK_FS);
    this.vao = gl.createVertexArray()!; gl.bindVertexArray(this.vao);
    this.vbo = gl.createBuffer()!; gl.bindBuffer(gl.ARRAY_BUFFER, this.vbo); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(scene.data), gl.STATIC_DRAW);
    for (let i = 0; i < 4; i++) { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, 3, gl.FLOAT, false, STRIDE * 4, i * 12); }
    const tall = this.parts.some((p) => p.id.startsWith('riser'));
    this.studio = this.parts.some((p) => p.id.startsWith('el-'));
    this.sun = norm(this.studio ? [-0.55, 0.6, 1] : tall ? [-0.5, 0.45, 1] : [-0.55, -0.12, 1]);
    const mid: V3 = tall ? [0, 3.4, 0] : [0, 2.4, 0];
    this.lvp = multiply(ortho(tall ? 5.4 : 5.2, 0.1, 24), lookAt(add(mid, mul(this.sun, 12)), mid));
    this.shadowTex = gl.createTexture()!; gl.bindTexture(gl.TEXTURE_2D, this.shadowTex);
    gl.texStorage2D(gl.TEXTURE_2D, 1, gl.DEPTH_COMPONENT24, 2048, 2048);
    for (const [k, v] of [[gl.TEXTURE_COMPARE_MODE, gl.COMPARE_REF_TO_TEXTURE], [gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
    this.shadowFb = gl.createFramebuffer()!; gl.bindFramebuffer(gl.FRAMEBUFFER, this.shadowFb);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, this.shadowTex, 0); gl.drawBuffers([gl.NONE]);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
  }
  private program(vs: string, fs: string): Prog {
    const gl = this.gl, p = gl.createProgram()!;
    for (const [t, src] of [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]] as const) {
      const s = gl.createShader(t)!; gl.shaderSource(s, src); gl.compileShader(s);
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s) || 'Shader error');
      gl.attachShader(p, s);
    }
    gl.linkProgram(p);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p) || 'Link error');
    const cache = new Map<string, WebGLUniformLocation | null>();
    return { p, u: (n) => { if (!cache.has(n)) cache.set(n, gl.getUniformLocation(p, n)); return cache.get(n)!; } };
  }
  /** Replace the geometry and keep the camera where it is. */
  swap(scene: Builder) {
    const gl = this.gl; gl.bindVertexArray(this.vao); gl.bindBuffer(gl.ARRAY_BUFFER, this.vbo);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(scene.data), gl.STATIC_DRAW); this.parts = scene.parts; this.shadowKey = 'stale'; this.wake();
  }
  /** Move the camera. Animated unless the person prefers reduced motion. */
  flyTo(c: Camera) { this.goal = { ...c }; if (this.still) this.now = { ...c }; this.wake(); }
  orbit(dx: number, dy: number) { this.goal.yaw -= dx * 0.3; this.goal.pitch = Math.max(-60, Math.min(70, this.goal.pitch + dy * 0.3)); this.wake(); }
  zoom(f: number) { this.goal.dist = Math.max(1, Math.min(18, this.goal.dist * f)); this.wake(); }
  pan(dx: number, dy: number) {
    const y = (this.goal.yaw * Math.PI) / 180, right: V3 = [Math.cos(y), 0, -Math.sin(y)], k = this.goal.dist * 0.0012;
    this.goal.target = add(this.goal.target, add(mul(right, -dx * k), [0, dy * k, 0])); this.wake();
  }
  set(s: Partial<ViewState>) { Object.assign(this.state, s); this.wake(); }
  wake() { if (!this.raf && !this.dead) { this.last = performance.now(); this.raf = requestAnimationFrame(this.frame); } }
  private frame = (t: number) => {
    this.raf = 0; if (this.dead) return;
    const dt = Math.min(0.1, Math.max(0.001, (t - this.last) / 1000)); this.last = t;
    const k = this.still ? 1 : 1 - Math.exp(-dt * 7), n = this.now, g = this.goal;
    n.target = mix(n.target, g.target, k); n.yaw += (g.yaw - n.yaw) * k; n.pitch += (g.pitch - n.pitch) * k; n.dist += (g.dist - n.dist) * k;
    let busy = Math.abs(g.yaw - n.yaw) + Math.abs(g.pitch - n.pitch) > 0.02 || Math.abs(g.dist - n.dist) > 0.002 || Math.hypot(...sub(g.target, n.target)) > 0.002;
    for (const p of this.parts) {
      const goal = this.state.visible(p) ? 1 : 0, a = this.alpha.get(p.id) ?? goal, step = this.still ? 1 : dt * 3.2;
      const v = a < goal ? Math.min(goal, a + step) : Math.max(goal, a - step);
      this.alpha.set(p.id, v); if (v !== goal) busy = true;
    }
    const xg = this.state.explode, xs = this.still ? 1 : 1 - Math.exp(-dt * 4);
    this.ex += (xg - this.ex) * xs; if (Math.abs(xg - this.ex) > 0.002) busy = true; else this.ex = xg;
    this.draw(); this.onFrame();
    if (busy) this.raf = requestAnimationFrame(this.frame);
  };
  private camera() {
    const { canvas, now } = this, y = (now.yaw * Math.PI) / 180, p = (now.pitch * Math.PI) / 180;
    const aspect = canvas.width / Math.max(1, canvas.height), fov = 0.72, d = now.dist * Math.max(1, 1.45 / aspect);
    this.eye = add(now.target, [Math.sin(y) * Math.cos(p) * d, Math.sin(p) * d, Math.cos(y) * Math.cos(p) * d]);
    this.vp = multiply(perspective(fov, aspect, 0.08, 60), lookAt(this.eye, now.target));
  }
  private draw() {
    const gl = this.gl, c = this.canvas, dpr = Math.min(devicePixelRatio || 1, 2);
    const w = Math.max(1, Math.round(c.clientWidth * dpr)), h = Math.max(1, Math.round(c.clientHeight * dpr));
    if (c.width !== w || c.height !== h) { c.width = w; c.height = h; }
    this.camera(); gl.bindVertexArray(this.vao); gl.enable(gl.DEPTH_TEST); gl.disable(gl.BLEND);
    const solid = this.parts.filter((p) => (this.alpha.get(p.id) ?? 0) > 0.5), key = solid.map((p) => p.index).join() + this.ex.toFixed(3);
    if (key !== this.shadowKey) {
      this.shadowKey = key;
      gl.bindFramebuffer(gl.FRAMEBUFFER, this.shadowFb); gl.viewport(0, 0, 2048, 2048); gl.clear(gl.DEPTH_BUFFER_BIT);
      gl.useProgram(this.depth.p); gl.uniformMatrix4fv(this.depth.u('VP'), false, this.lvp);
      gl.enable(gl.POLYGON_OFFSET_FILL); gl.polygonOffset(1.5, 3); solid.forEach((p) => { gl.uniform3fv(this.depth.u('off'), mul(p.ex, this.ex)); gl.drawArrays(gl.TRIANGLES, p.start, p.count); }); gl.disable(gl.POLYGON_OFFSET_FILL);
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    }
    gl.viewport(0, 0, w, h); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    const m = this.main; gl.useProgram(m.p);
    gl.uniformMatrix4fv(m.u('VP'), false, this.vp); gl.uniformMatrix4fv(m.u('LVP'), false, this.lvp);
    gl.uniform3fv(m.u('eye'), this.eye); gl.uniform3fv(m.u('sun'), this.sun);
    gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, this.shadowTex); gl.uniform1i(m.u('sh'), 0);
    gl.uniform1f(m.u('open'), this.studio ? 1 : 0);
    const { focus, selected } = this.state;
    const one = (p: Part, a: number) => {
      gl.uniform3fv(m.u('off'), mul(p.ex, this.ex)); gl.uniform1f(m.u('alpha'), a); gl.uniform1f(m.u('glow'), p.id === selected ? 1 : 0);
      gl.uniform1f(m.u('dim'), focus.length && !focus.includes(p.id) && p.id !== selected ? 0.55 : 0); gl.drawArrays(gl.TRIANGLES, p.start, p.count);
    };
    const soft: [Part, number][] = [];
    for (const p of this.parts) { const a = this.alpha.get(p.id) ?? 0; if (a >= 1) one(p, 1); else if (a > 0.01) soft.push([p, a]); }
    if (soft.length) {
      gl.enable(gl.BLEND); gl.blendFuncSeparate(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA, gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
      soft.forEach(([p, a]) => one(p, a)); gl.disable(gl.BLEND);
    }
  }
  /** Element under a point given in CSS pixels. */
  hit(x: number, y: number): Part | null {
    const gl = this.gl, c = this.canvas, w = c.width, h = c.height, k = w / Math.max(1, c.clientWidth);
    const fb = gl.createFramebuffer()!, tex = gl.createTexture()!, rb = gl.createRenderbuffer()!;
    gl.bindTexture(gl.TEXTURE_2D, tex); gl.texStorage2D(gl.TEXTURE_2D, 1, gl.RGBA8, w, h); gl.bindRenderbuffer(gl.RENDERBUFFER, rb); gl.renderbufferStorage(gl.RENDERBUFFER, gl.DEPTH_COMPONENT16, w, h);
    gl.bindFramebuffer(gl.FRAMEBUFFER, fb); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tex, 0); gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, rb);
    gl.viewport(0, 0, w, h); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); gl.enable(gl.DEPTH_TEST); gl.disable(gl.BLEND); gl.bindVertexArray(this.vao);
    gl.useProgram(this.pick.p); gl.uniformMatrix4fv(this.pick.u('VP'), false, this.vp);
    for (const p of this.parts) if (this.state.visible(p)) { gl.uniform3fv(this.pick.u('off'), mul(p.ex, this.ex)); gl.uniform1f(this.pick.u('id'), p.index); gl.drawArrays(gl.TRIANGLES, p.start, p.count); }
    const px = new Uint8Array(4); gl.readPixels(Math.round(x * k), Math.round(h - y * k), 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.deleteFramebuffer(fb); gl.deleteTexture(tex); gl.deleteRenderbuffer(rb); this.wake();
    return this.parts.find((p) => p.index === px[0]) ?? null;
  }
  /** Anchor of a part, including its exploded offset. */
  anchor(p: Part): V3 { return add(p.anchor, mul(p.ex, this.ex)); }
  /** Screen position of a world point as fractions of the canvas, or null when behind the camera. */
  project(p: V3): [number, number] | null {
    const v = this.vp, w = v[3] * p[0] + v[7] * p[1] + v[11] * p[2] + v[15]; if (w <= 0) return null;
    return [((v[0] * p[0] + v[4] * p[1] + v[8] * p[2] + v[12]) / w) * 0.5 + 0.5, 0.5 - ((v[1] * p[0] + v[5] * p[1] + v[9] * p[2] + v[13]) / w) * 0.5];
  }
  dispose() { this.dead = true; cancelAnimationFrame(this.raf); this.gl.deleteBuffer(this.vbo);
    // React may reuse the canvas straight away in development, so free the context only once it has left the page.
    setTimeout(() => { if (!this.canvas.isConnected) this.gl.getExtension('WEBGL_lose_context')?.loseContext(); }, 50); }
}
