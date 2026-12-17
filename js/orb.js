/* Kota Cikgu — the hero object: a copper disc that glows from within (raw WebGL, raymarched) */
{
const VS = 'attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}';
const FS = `precision highp float;
uniform vec2 R;uniform float T;uniform vec3 A;
mat3 rx(float a){float c=cos(a),s=sin(a);return mat3(1.,0.,0.,0.,c,s,0.,-s,c);}
mat3 ry(float a){float c=cos(a),s=sin(a);return mat3(c,0.,-s,0.,1.,0.,s,0.,c);}
mat3 rz(float a){float c=cos(a),s=sin(a);return mat3(c,s,0.,-s,c,0.,0.,0.,1.);}
mat3 M;
float cyl(vec3 p,float r,float h,float e){vec2 d=vec2(length(p.xz)-r+e,abs(p.y)-h+e);return min(max(d.x,d.y),0.)+length(max(d,0.))-e;}
float tor(vec3 p,vec2 t){vec2 q=vec2(length(p.xz)-t.x,p.y);return length(q)-t.y;}
float map(vec3 p){p=M*p;
 float d=cyl(p,1.,.15,.07);
 d=max(d,-cyl(p-vec3(0.,.19,0.),.8,.09,.025));
 d=max(d,-tor(p-vec3(0.,.15,0.),vec2(.9,.022)));
 d=max(d,-tor(p-vec3(0.,-.15,0.),vec2(.9,.022)));
 return d;}
vec3 nor(vec3 p){vec2 e=vec2(.0015,0.);return normalize(vec3(map(p+e.xyy)-map(p-e.xyy),map(p+e.yxy)-map(p-e.yxy),map(p+e.yyx)-map(p-e.yyx)));}
float h21(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){float v=0.,a=.5;for(int i=0;i<4;i++){v+=a*vn(p);p*=2.1;a*=.5;}return v;}
void main(){
 vec2 uv=(gl_FragCoord.xy*2.-R)/min(R.x,R.y);
 M=rz(A.z)*rx(A.x)*ry(A.y);
 vec3 ro=vec3(0.,0.,3.4),rd=normalize(vec3(uv*.78,-1.6));
 float t=0.,g=0.;bool hit=false;
 for(int i=0;i<90;i++){vec3 p=ro+rd*t;float d=map(p);g+=.012/(.02+d*d*30.);if(d<.001){hit=true;break;}t+=d*.9;if(t>7.)break;}
 vec3 col=vec3(0.);float a=0.;
 vec3 orange=vec3(1.,.6,.45),hot=vec3(1.,.9,.78),pink=vec3(.95,.58,.78);
 if(hit){
  vec3 p=ro+rd*t,n=nor(p),lp=M*p,ln=M*n;
  vec3 L=normalize(vec3(-.6,.8,.7)),L2=normalize(vec3(.8,-.3,.5));
  float dif=max(dot(n,L),0.),dif2=max(dot(n,L2),0.);
  float fre=pow(1.-max(dot(n,-rd),0.),3.);
  float spec=pow(max(dot(reflect(rd,n),L),0.),40.);
  vec3 base=vec3(.95,.66,.58);
  float r=length(lp.xz);
  float face=step(.06,abs(lp.y))*step(r,.82)*step(.5,abs(ln.y));
  float tex=fbm(lp.xz*5.+vec2(T*.05,0.));
  vec3 cork=mix(vec3(.7,.4,.35),vec3(1.,.72,.6),tex);
  float inner=smoothstep(.82,.0,r);
  vec3 em=mix(orange,hot,inner*inner)*(.55+.9*inner)*(.85+.3*sin(T*1.3));
  col=base*(.38+dif*.75+dif2*.3)+spec*vec3(1.,.8,.65)*.9+fre*mix(orange,pink,.6)*1.4;
  col=mix(col,cork*.5+em*.95*(.6+.4*tex),face);
  col+=orange*.08;
  a=1.;
 }
 col+=mix(orange,pink,.45)*g*.05;a=max(a,clamp(g*.05,0.,1.));
 col=col/(1.+col*.35);
 col=pow(col,vec3(.92));
 gl_FragColor=vec4(col*a,a);
}`;
KC.orb = host => {
  const cv = document.createElement('canvas'); host.appendChild(cv);
  const gl = cv.getContext('webgl', { premultipliedAlpha: true, alpha: true, antialias: false });
  if (!gl) { host.classList.add('noorb'); return { stop() {} }; }
  const sh = (t, s) => { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) console.warn(gl.getShaderInfoLog(o)); return o; };
  const pr = gl.createProgram(); gl.attachShader(pr, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(pr); gl.useProgram(pr);
  const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const loc = gl.getAttribLocation(pr, 'p'); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
  const uR = gl.getUniformLocation(pr, 'R'), uT = gl.getUniformLocation(pr, 'T'), uA = gl.getUniformLocation(pr, 'A');
  let raf = 0, on = true, vis = true, mx = 0, my = 0, sx = 0, sy = 0, t0 = performance.now();
  const size = () => { const d = Math.min(devicePixelRatio || 1, 1.5), w = Math.round(host.clientWidth * d), h = Math.round(host.clientHeight * d); if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; gl.viewport(0, 0, w, h); } };
  const pm = e => { mx = e.clientX / innerWidth - .5; my = e.clientY / innerHeight - .5; };
  addEventListener('pointermove', pm, { passive: true });
  const io = new IntersectionObserver(es => { vis = es[0].isIntersecting; if (vis && on && !raf) raf = requestAnimationFrame(frame); }, { threshold: 0 }); io.observe(host);
  function frame(now) {
    raf = 0; if (!on || !vis || document.hidden) return;
    size();
    const t = KC.reduce ? 2 : (now - t0) / 1000, sc = Math.min(2.5, scrollY / Math.max(1, innerHeight));
    sx += (mx - sx) * .05; sy += (my - sy) * .05;
    gl.uniform2f(uR, cv.width, cv.height); gl.uniform1f(uT, t);
    gl.uniform3f(uA, 1.05 - sc * .55 + sy * .5 + Math.sin(t * .4) * .08, t * .35 + sc * 2.2 + sx * .8, -.35 + Math.sin(t * .3) * .06 + sc * .25);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    if (!KC.reduce) raf = requestAnimationFrame(frame);
  }
  const vc = () => { if (!document.hidden && on && vis && !raf) raf = requestAnimationFrame(frame); };
  document.addEventListener('visibilitychange', vc);
  raf = requestAnimationFrame(frame);
  return { stop() { on = false; cancelAnimationFrame(raf); raf = 0; io.disconnect(); removeEventListener('pointermove', pm); document.removeEventListener('visibilitychange', vc); const ext = gl.getExtension('WEBGL_lose_context'); ext && ext.loseContext(); } };
};
}
