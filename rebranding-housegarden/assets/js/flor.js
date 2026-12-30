/* House Garden: a orquidea lida como mapa de calor.
   Fonte: video em 3 paineis lado a lado (valor | recorte | raio-x). A cor nasce aqui, no shader. */
(function () {
  'use strict';
  var FILAS = ['liq', 'li2', 'fri', 'fr2', 'inf', 'rx'];
  var hex = function (c) { return [1, 3, 5].map(function (i) { return parseInt(c.substr(i, 2), 16) / 255; }); };

  var VS = '#version 300 es\nin vec2 a;void main(){gl_Position=vec4(a,0.,1.);}';
  var FS = `#version 300 es
precision highp float;
uniform vec2 uRes;uniform float uT;
uniform sampler2D uV,uS,uM,uP;
uniform vec4 uF;uniform vec4 uC[5];
uniform vec3 uB1,uB2,uLn,uInk,uK1,uK2;
uniform vec4 uCor;   // fila A, fila B, angulo, deslocamento
uniform vec4 uAj;    // luz na tinta, forca do halo, modo, linhas
uniform vec2 uG;     // inicio e fim do degrade da tinta no raio-x
out vec4 o;
float h2(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*f*(f*(f*6.-15.)+10.);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}
vec3 ra(float r,float v){return texture(uP,vec2(clamp(v,.002,.998),(r+.5)/6.)).rgb;}
float pn(sampler2D s,float k,vec2 u,float m){if(u.x<0.||u.x>1.||u.y<0.||u.y>1.)return 0.;return texture(s,vec2((k+clamp(u.x,m,1.-m))/3.,u.y)).r;}
float sf(float k,vec2 u){float t=0.;for(int i=-1;i<=1;i++)for(int j=-1;j<=1;j++)t+=pn(uS,k,u+vec2(float(i),float(j))*.045,.02)*(i==0&&j==0?2.:1.);vec2 b=smoothstep(vec2(-.02),vec2(.14),u)*smoothstep(vec2(-.02),vec2(.14),1.-u);return t/10.*b.x*b.y;}
void main(){
  vec2 p=vec2(gl_FragCoord.x,uRes.y-gl_FragCoord.y);
  float un=min(uRes.x,uRes.y);
  float cx=0.,dy=0.;
  for(int i=0;i<5;i++){if(p.x>=uC[i].x&&p.x<uC[i].y&&p.y>=uC[i].z){cx=1.;dy=uC[i].w;}}
  vec2 q=vec2(p.x,p.y-dy);
  vec2 u=(q-uF.xy)/uF.zw;
  float v=pn(uV,0.,u,.002),A=smoothstep(.06,.94,pn(uV,1.,u,.002));
  float gr=(h2(p+fract(uT)*61.)-.5);
  float dir=dot(p/uRes-.5,vec2(cos(uCor.z),sin(uCor.z)))+.5;
  float m=smoothstep(.2,.95,dir+uCor.w);
  float vv=v+gr*.05*(.35+.65*clamp(4.*v*(1.-v),0.,1.));
  vec3 fl=mix(ra(uCor.x,vv),ra(uCor.y,vv),m);
  // chao com curvas de nivel
  float n=vn(p/un*2.3+vec2(uT*.03,-uT*.02))*.7+vn(p/un*4.9+9.)*.3;
  float f=n*9.,w=fwidth(f);
  float ln=1.-smoothstep(.0,1.,abs(fract(f+.5)-.5)/max(w,1e-4)-.35*uRes.y/900.);
  vec3 bg=mix(uB1,uB2,clamp(p.y/uRes.y+.4*(n-.5),0.,1.));
  bg=mix(bg,uLn,ln*uAj.w);
  float sa=sf(1.,u),sv=sf(0.,u)/max(sa,.08);
  vec3 hc=mix(ra(uCor.x,sv),ra(uCor.y,sv),m);
  bg=mix(bg,hc,clamp(sa*uAj.y*1.3,0.,1.)*(1.-A));
  vec3 im=mix(bg,fl,A);
  float k=texture(uM,p/uRes).r;
  vec3 ink;
  if(cx>.5){
    float x=pn(uV,2.,u,.002),e=1.-exp(-(pow(x,1.6)*3.1+pow(sf(2.,u),2.)*.55));
    im=ra(5.,e+gr*.03);
    ink=mix(uK1,uK2,clamp((p.y-uG.x)/max(uG.y-uG.x,1.),0.,1.));
  }else{
    vec3 g=hc*uAj.x*clamp(sa*1.2,0.,1.);
    ink=1.-(1.-uInk)*(1.-g);
    ink=mix(ink,ra(4.,vv),step(.5,A));
  }
  if(uAj.z>.5){im=mix(uB1,cx>.5?im:mix(uB2,fl,A),k);}   // a flor so aparece dentro da letra
  else im=mix(im,ink,k);
  o=vec4(im+gr*.018,1.);
}`;

  function Flor(cv) {
    var gl = this.gl = cv.getContext('webgl2', { antialias: false, alpha: false, preserveDrawingBuffer: !!window.HG_FILME, powerPreference: 'low-power' });
    if (!gl) throw new Error('sem webgl2');
    this.cv = cv;
    var sh = function (t, s) { var x = gl.createShader(t); gl.shaderSource(x, s); gl.compileShader(x); if (!gl.getShaderParameter(x, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(x)); return x; };
    var p = this.p = gl.createProgram();
    gl.attachShader(p, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(p, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(p);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p));
    gl.useProgram(p);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    var a = gl.getAttribLocation(p, 'a'); gl.enableVertexAttribArray(a); gl.vertexAttribPointer(a, 2, gl.FLOAT, false, 0, 0);
    this.u = {}; var self = this;
    ['uRes', 'uT', 'uV', 'uS', 'uM', 'uP', 'uF', 'uC', 'uB1', 'uB2', 'uLn', 'uInk', 'uK1', 'uK2', 'uCor', 'uAj', 'uG'].forEach(function (n) { self.u[n] = gl.getUniformLocation(p, n); });
    this.tx = ['uV', 'uS', 'uM', 'uP'].map(function (n, i) {
      var t = gl.createTexture(); gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, t);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      gl.uniform1i(self.u[n], i); return t;
    });
    // paletas: uma fila por rampa
    var c = document.createElement('canvas'); c.width = 256; c.height = FILAS.length; var x = c.getContext('2d');
    FILAS.forEach(function (n, i) { var g = x.createLinearGradient(0, 0, 256, 0); HG.pal[n].forEach(function (q) { g.addColorStop(q[0], q[1]); }); x.fillStyle = g; x.fillRect(0, i, 256, 1); });
    this.sobe(3, c);
    this.sc = document.createElement('canvas'); this.sc.width = 108; this.sc.height = 45; this.sx = this.sc.getContext('2d', { willReadFrequently: true });
    this.mc = document.createElement('canvas'); this.mx = this.mc.getContext('2d');
  }
  Flor.prototype.sobe = function (i, s) { var gl = this.gl; gl.activeTexture(gl.TEXTURE0 + i); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, s); };
  Flor.prototype.quadro = function (s) { this.sobe(0, s); this.sx.imageSmoothingQuality = 'high'; this.sx.drawImage(s, 0, 0, 108, 45); this.sobe(1, this.sc); };
  Flor.prototype.tam = function (w, h) { if (this.cv.width !== w || this.cv.height !== h) { this.cv.width = w; this.cv.height = h; } this.mc.width = w; this.mc.height = h; };
  Flor.prototype.mascara = function (fn) { var x = this.mx; x.setTransform(1, 0, 0, 1, 0, 0); x.fillStyle = '#000'; x.fillRect(0, 0, this.mc.width, this.mc.height); x.fillStyle = '#fff'; fn(x); this.sobe(2, this.mc); };
  Flor.prototype.pinta = function (o) {
    var gl = this.gl, u = this.u, W = this.cv.width, H = this.cv.height, c = new Float32Array(20);
    (o.fatias || []).slice(0, 5).forEach(function (f, i) { c.set(f, i * 4); });
    gl.viewport(0, 0, W, H); gl.uniform2f(u.uRes, W, H); gl.uniform1f(u.uT, o.t || 0);
    gl.uniform4fv(u.uF, o.flor); gl.uniform4fv(u.uC, c);
    gl.uniform3fv(u.uB1, hex(o.b1 || '#ECEAE8')); gl.uniform3fv(u.uB2, hex(o.b2 || '#DCD6E6')); gl.uniform3fv(u.uLn, hex(o.linha || '#FFFFFF'));
    gl.uniform3fv(u.uInk, hex(o.tinta || '#0B0B10')); gl.uniform3fv(u.uK1, hex(o.k1 || '#FF35C4')); gl.uniform3fv(u.uK2, hex(o.k2 || '#FFFFFF'));
    gl.uniform4f(u.uCor, FILAS.indexOf(o.a || 'liq'), FILAS.indexOf(o.b || 'li2'), o.ang === undefined ? .7 : o.ang, o.desl || 0);
    gl.uniform4f(u.uAj, o.luz === undefined ? .45 : o.luz, o.halo === undefined ? .55 : o.halo, o.modo || 0, o.linhas === undefined ? .95 : o.linhas);
    gl.uniform2f(u.uG, (o.grad || [0, 1])[0], (o.grad || [0, 1])[1]);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  };

  /* desenho dos vetores */
  function traca(x, e, n, tx, ty, s, m, t) { // m,t: segundo desenho e quanto andar ate ele
    var i = 0, g = m && t ? function () { var a = n[i], b = m[i]; i++; return a + (b - a) * t; } : function () { return n[i++]; };
    for (var k = 0; k < e.length; k++) {
      var c = e.charCodeAt(k);
      if (c === 77) x.moveTo(tx + g() * s, ty + g() * s);
      else if (c === 76) x.lineTo(tx + g() * s, ty + g() * s);
      else if (c === 67) x.bezierCurveTo(tx + g() * s, ty + g() * s, tx + g() * s, ty + g() * s, tx + g() * s, ty + g() * s);
      else x.closePath();
    }
  }
  function svg(e, n, m, t) {
    var d = '', i = 0, g = function () { var a = n[i], b = m ? m[i] : a; i++; return (a + (b - a) * (t || 0)).toFixed(1); };
    for (var k = 0; k < e.length; k++) { var c = e[k]; d += c; if (c === 'M' || c === 'L') d += g() + ' ' + g(); else if (c === 'C') d += g() + ' ' + g() + ' ' + g() + ' ' + g() + ' ' + g() + ' ' + g(); }
    return d;
  }
  /* entra: 0..1 por letra (sobe da linha de base) */
  function logo(x, f, tx, ty, s, o) {
    o = o || {}; var a = HG.logo.f[f], b = o.para ? HG.logo.f[o.para] : null;
    HG.logo.e.forEach(function (e, i) {
      var q = o.entra ? o.entra(i) : 0; if (q === null) return;
      x.beginPath(); traca(x, e, a.n[i], tx, ty + q * s, s, b && b.n[i], o.t); x.fill('evenodd');
    });
  }
  var AB = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz-_', CE = null;
  function vinha(x, tx, ty, s, q) {
    var v = HG.vinha; if (!CE) { CE = []; v.l.forEach(function (r, j) { for (var i = 0; i < r.length; i++) if (r[i] !== ' ') CE.push([i, j, AB.indexOf(r[i]) / 63]); }); }
    var c = v.cel * s; x.beginPath();
    CE.forEach(function (k) { if (k[2] <= q) { var a = Math.round(tx + v.x * s + k[0] * c), b = Math.round(ty + v.y * s + k[1] * c); x.rect(a, b, Math.round(tx + v.x * s + (k[0] + 1) * c) - a, Math.round(ty + v.y * s + (k[1] + 1) * c) - b); } });
    x.fill();
  }
  window.Flor = Flor; window.HGd = { traca: traca, svg: svg, logo: logo, vinha: vinha, hex: hex };
})();
