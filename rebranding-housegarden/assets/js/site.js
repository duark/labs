(function () {
  'use strict';
  var $ = function (s, r) { return (r || document).querySelector(s); }, $$ = function (s, r) { return [].slice.call((r || document).querySelectorAll(s)); };
  var calmo = matchMedia('(prefers-reduced-motion: reduce)').matches, local = location.protocol === 'file:';
  var lim = function (t) { return Math.min(1, Math.max(0, t)); }, sai = function (t) { return t >= 1 ? 1 : 1 - Math.pow(2, -10 * lim(t)); };

  /* ---------- navegacao */
  var nav = $('.nav'), abre = $('.abre');
  new IntersectionObserver(function (e) { nav.classList.toggle('on', e[0].intersectionRatio < .25); }, { threshold: [0, .25, .5] }).observe(abre);
  var links = $$('.nav-l a');
  var ob = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) links.forEach(function (a) { var on = a.getAttribute('href') === '#' + e.target.id; a.classList.toggle('aqui', on); if (on) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current'); }); }); }, { rootMargin: '-45% 0px -50% 0px' });
  $$('main>section').forEach(function (s) { ob.observe(s); });

  /* ---------- abertura: a flor ao vivo */
  function abertura() {
    var cv = $('#abre-tela'), F;
    try { F = new Flor(cv); } catch (e) { return; }
    var v = document.createElement('video'); v.muted = true; v.loop = true; v.playsInline = true; v.setAttribute('playsinline', ''); v.setAttribute('muted', ''); v.preload = 'auto';
    var W, H, k, col, t0 = 0, visivel = true, pronto = false, alvo = -1, x0 = 0, x1 = 0, y0 = 0, larg = 0, ult = 0, sujo = true, uq = -1;
    var ORD = [0, 1, 2, 3, 4, 0, 1, 1, 2, 3, 4];
    function mede() {
      var r = abre.getBoundingClientRect(), d = Math.min(window.devicePixelRatio || 1, 1.6); d = Math.min(d, Math.sqrt(2.4e6 / (r.width * r.height)));
      W = Math.round(r.width * d); H = Math.round(r.height * d); F.tam(W, H);
      k = HGkv(W, H, W < H * 1.05 ? Math.max(H * .085, W * .13) : H * .075, 0); col = HGcol(k);
      if (W >= H * 1.05) { var p = col[4][1], n = Math.max(1, Math.round((W - p) / (170 * k.s))), l = (W - p) / n; for (var i = 0; i < n; i++) col.push([p + i * l, p + (i + 1) * l]); }
      col[0][0] = 0; col[col.length - 1][1] = W; sujo = true;
    }
    function mascara(q) {
      var P = W < H * 1.05, m = W * (P ? .0333 : .032);
      F.mascara(function (g) {
        HGd.logo(g, 'encaixe', k.x, k.y, k.s, { entra: function (i) { var e = q - ORD[i] * .11; return e < 0 ? null : (1 - sai(e * 1.5)) * 760; } });
        HGd.vinha(g, k.x, k.y, k.s, lim((q - .5) / 1.3)); if (q < .8) return;
        if (P) {
          var f = W * .058, y = k.y + 520 * k.s + W * .082, t = Math.max(m, W * .045); g.font = f + 'px "HG Reta"'; g.textBaseline = 'alphabetic';
          g.textAlign = 'left'; g.fillText('20.03.27', m, t + f * .74); g.textAlign = 'right'; g.fillText('sábado', W - m, t + f * .74);
          g.font = W * .05 + 'px "HG Reta"'; g.textAlign = 'left'; g.fillText('Bruno Be', m, y); g.textAlign = 'center'; g.fillText('Curol', W / 2, y); g.textAlign = 'right'; g.fillText('Victor Lou', W - m, y);
        } else {
          var f2 = Math.min(H * .062, (W - k.x - 1008 * k.s) * .15); g.textAlign = 'right'; g.textBaseline = 'alphabetic'; g.font = f2 * 1.75 + 'px "HG Reta"'; g.fillText('20.03.27', W - m, H * .06 + f2 * 1.24); g.font = f2 + 'px "HG Reta"'; g.fillText('sábado', W - m, H * .06 + f2 * 2.3);
          ['Bruno Be', 'Curol', 'Victor Lou'].forEach(function (n, i) { g.fillText(n, W - m, H - H * .075 - (2 - i) * f2 * .95); });
        }
      });
    }
    function qual(px) { for (var i = 0; i < col.length; i++) if (px >= col[i][0] && px < col[i][1]) return i; return col.length - 1; }
    function mexe(e) { var r = cv.getBoundingClientRect(); alvo = qual((e.clientX - r.left) / r.width * W); ult = performance.now(); }
    cv.addEventListener('webglcontextlost', function () { visivel = false; abre.classList.remove('viva'); }); // volta para a imagem parada
    abre.addEventListener('pointermove', mexe); abre.addEventListener('pointerdown', mexe);
    abre.addEventListener('pointerleave', function () { ult = performance.now() - 2600; });
    function passo(t) {
      if (!visivel || document.hidden) { requestAnimationFrame(passo); return; }
      if (v.readyState < 2) { requestAnimationFrame(passo); return; }
      try { F.quadro(v); } catch (e) { v.pause(); abre.classList.remove('viva'); return; }
      if (!t0) t0 = t; var q = calmo ? 9 : 3 + (t - t0) / 1000; // comeca montado, igual a imagem de espera
      if (sujo) { mascara(q); sujo = false; }
      // sem ninguem mexendo, a janela de raio-x passeia sozinha, uma coluna a cada 2 batidas
      if (!calmo && q > 3 && t - ult > 3000) { var b = Math.floor((q - 3) / 1), pq = [1, 3, 2, 4, 1, 0, 3, 2]; if (b !== uq) { uq = b; alvo = b % 4 === 3 ? -1 : Math.min(col.length - 1, pq[b % 8]); } }
      if (alvo >= 0) { var c = col[alvo]; if (!larg) { x0 = x1 = (c[0] + c[1]) / 2; } x0 += (c[0] - x0) * .32; x1 += (c[1] - x1) * .32; larg = 1; }
      else if (larg) { var mm = (x0 + x1) / 2; x0 += (mm - x0) * .35; x1 += (mm - x1) * .35; if (x1 - x0 < 2) larg = 0; }
      F.pinta({ t: q, flor: k.flor, ang: .35, desl: Math.sin(q * .8) * .22, fatias: larg ? [[Math.round(x0), Math.round(x1), 0, (alvo % 2 ? -46 : 46) * k.s]] : [], grad: [k.y, k.y + k.s * 330] });
      if (!pronto) { pronto = true; abre.classList.add('viva'); }
      if (!calmo) requestAnimationFrame(passo);
    }
    mede(); var tr; addEventListener('resize', function () { clearTimeout(tr); tr = setTimeout(function () { mede(); if (calmo) requestAnimationFrame(passo); }, 120); });
    new IntersectionObserver(function (e) { visivel = e[0].isIntersecting; if (visivel && !calmo) v.play().catch(function () {}); else v.pause(); }).observe(abre);
    var vai = function () { document.fonts.load('40px "HG Reta"', 'ABCá').then(function () { sujo = true; }); if (!calmo) v.play().catch(function () { /* sem autoplay: fica o primeiro quadro */ }); requestAnimationFrame(passo); };
    v.addEventListener('loadeddata', vai, { once: true });
    if (local) { // aberto direto do computador: o navegador so aceita o video embutido
      var s = document.createElement('script'); s.src = 'assets/js/flor-local.js';
      s.onload = function () { var b = atob(HG_FLOR), a = new Uint8Array(b.length); for (var i = 0; i < b.length; i++) a[i] = b.charCodeAt(i); v.src = URL.createObjectURL(new Blob([a], { type: 'video/mp4' })); }; document.head.appendChild(s);
    } else v.src = 'assets/video/flor.mp4';
  }
  if (window.Flor && window.HG) abertura();

  /* ---------- filme */
  var filme = $('#filme'), pe = matchMedia('(max-width:700px)');
  function fonte() { var p = pe.matches ? 'v' : 'h'; if (filme.dataset.p === p) return; filme.dataset.p = p; filme.poster = 'assets/img/filme-' + p + '.webp'; filme.src = 'assets/video/filme-' + p + '.mp4'; }
  fonte(); pe.addEventListener('change', fonte);
  var pausou = false; filme.addEventListener('pause', function () { if (filme.dataset.v === '1' && !filme.ended) pausou = true; }); filme.addEventListener('play', function () { pausou = false; });
  if (!calmo) new IntersectionObserver(function (e) { var on = e[0].intersectionRatio > .35; if (on && !pausou) { filme.dataset.v = '1'; filme.play().catch(function () {}); } else if (!on) { filme.dataset.v = '0'; filme.pause(); } }, { threshold: [0, .35, .7] }).observe(filme);

  /* ---------- logo: um formato vira o outro */
  var FU = [['#FF35C4', '#0A0030', 'Rosa'], ['#0A3BFF', '#FFFFFF', 'Azul'], ['#D8F53A', '#0A0030', 'Lima'], ['#0B0B10', '#FFFFFF', 'Preto'], ['#ECEAE8', '#0B0B10', 'Névoa'], ['#FFFFFF', '#0B0B10', 'Branco']];
  var USO = { encaixe: 'O principal. As letras de cima e de baixo dividem o espaço como peças. Use no KV, nos posts e no cartaz.', reta: 'Leitura rápida. Linhas niveladas, para anúncio, banner e tamanhos pequenos.', empilhada: 'Assinatura. Mantém a leitura em colunas do logo oficial. Use em rodapé, camiseta e copo.', quadrada: 'A empilhada em proporção quase quadrada. Use em avatar e selo.' };
  var ARQ = { encaixe: 'hg_1_encaixe', reta: 'hg_2_reta', empilhada: 'hg_3_empilhada-horizontal', quadrada: 'hg_3_empilhada-quadrada' }, NOME = { encaixe: 'Encaixe', reta: 'Reta', empilhada: 'Empilhada', quadrada: 'Quadrada' };
  var L = HG.logo, pg = $('#palco-g'), ps = $('#palco-svg'), palco = $('#palco'), atual = 'encaixe', de = L.f.encaixe.n, hAt = 520, anim, claro = false;
  L.e.forEach(function () { pg.appendChild(document.createElementNS('http://www.w3.org/2000/svg', 'path')); });
  function desenha(ns, h) {
    L.e.forEach(function (e, i) { pg.children[i].setAttribute('d', HGd.svg(e, ns[i])); });
    ps.setAttribute('viewBox', '-60 -60 1128 ' + (h + 120)); var r = $('#respiro'), a = 58; r.setAttribute('x', -a); r.setAttribute('y', -a); r.setAttribute('width', 1008 + 2 * a); r.setAttribute('height', h + 2 * a);
  }
  function formato(f) {
    var A = de, B = L.f[f], h0 = hAt, t0 = performance.now(); atual = f; cancelAnimationFrame(anim); marca('#formatos', 'f', f); ps.setAttribute('aria-label', 'Logo House Garden, formato ' + NOME[f]); $('#logo-uso').textContent = USO[f]; baixaLogo();
    (function q(t) { var p = calmo ? 1 : sai((t - t0) / 620); de = A.map(function (l, i) { return l.map(function (n, j) { return n + (B.n[i][j] - n) * p; }); }); hAt = h0 + (B.h - h0) * p; desenha(de, hAt); if (p < 1) anim = requestAnimationFrame(q); })(t0);
  }
  function marca(s, d, v) { $$('button', $(s)).forEach(function (b) { b.setAttribute('aria-pressed', String(b.dataset[d] === String(v))); }); }
  function baixaLogo() { var c = claro ? 'branco' : 'preto'; $('#logo-links').innerHTML = ['svg', 'pdf', 'png'].map(function (x) { return '<a download href="downloads/logo/' + x + '/' + ARQ[atual] + '_' + c + '.' + x + '">' + x.toUpperCase() + '</a>'; }).join('') + '<span>' + NOME[atual] + ', ' + c + '</span>'; }
  function fundo(i) { palco.style.setProperty('--fundo', FU[i][0]); palco.style.setProperty('--tinta', FU[i][1]); claro = FU[i][1] === '#FFFFFF'; marca('#fundos', 'i', i); baixaLogo(); }
  $('#fundos').innerHTML = FU.map(function (f, i) { return '<button type="button" data-i="' + i + '" aria-label="' + f[2] + '" title="' + f[2] + '" style="background:' + f[0] + ';--p:' + f[1] + '"></button>'; }).join('');
  $('#fundos').addEventListener('click', function (e) { var b = e.target.closest('button'); if (b) fundo(+b.dataset.i); });
  $('#formatos').addEventListener('click', function (e) { var b = e.target.closest('button'); if (b) formato(b.dataset.f); });
  $('#ver-respiro').addEventListener('click', function () { var on = this.getAttribute('aria-pressed') !== 'true'; this.setAttribute('aria-pressed', on); $('#respiro').classList.toggle('on', on); });
  desenha(de, 520); $('#logo-uso').textContent = USO.encaixe; fundo(0);

  /* ---------- letra: monta o encaixe sozinho */
  var FORA = /[^A-Z0-9ÁÀÂÃÄÉÈÊËÍÌÎÏÓÒÔÕÖÚÙÛÜÇÑ \-]/g, ed = 0, saida = $('#encx');
  var esc = function (c) { return c === ' ' ? '\u00a0' : c; };
  function larguras(s, extra) { // todas as formas de alargar "extra" letras
    var idx = []; s.forEach(function (c, i) { if (!/[MW \-]/.test(c)) idx.push(i); }); extra = Math.min(extra, idx.length); var o = [];
    (function vai(p, sel) { if (o.length > 500) return; if (sel.length === extra) { o.push(sel); return; } for (var i = p; i < idx.length; i++) vai(i + 1, sel.concat(idx[i])); })(0, []); return o;
  }
  var cel = function (s, sel) { return s.map(function (c, i) { return /[MW]/.test(c) || sel.indexOf(i) >= 0 ? 2 : 1; }); }, soma = function (a) { return a.reduce(function (x, y) { return x + y; }, 0); };
  function encaixa(a, b, n) {
    var A = a.split(''), B = b.split(''), na = soma(cel(A, [])), nb = soma(cel(B, [])), ca = na < nb ? larguras(A, nb - na) : [[]], cb = nb < na ? larguras(B, na - nb) : [[]], op = [];
    if (na === nb && na < 5) { ca = larguras(A, 1); cb = larguras(B, 1); }
    ca.forEach(function (x) { cb.forEach(function (y) {
      var wa = cel(A, x), wb = cel(B, y), fa = {}, s = 0, com = [0]; wa.forEach(function (w) { s += w; fa[s] = 1; }); var ta = s; s = 0; wb.forEach(function (w) { s += w; if (fa[s]) com.push(s); }); op.push({ wa: wa, wb: wb, com: com, tot: Math.max(ta, s) });
    }); });
    op.sort(function (p, q) { return q.com.length - p.com.length; }); var bons = op.filter(function (o) { return o.com.length >= op[0].com.length - (op.length > 8 ? 1 : 0); }), o = bons[(n * 5) % bons.length], K = o.com.slice(); if (K[K.length - 1] < o.tot) K.push(o.tot);
    var pad = ['cln', 'lcn', 'clc', 'ncl', 'lnc'][n % 5], passo = 0, est = [];
    for (var i = 0; i < K.length - 1; i++) { // numero embaixo so tem altura normal
      var trav = false, p = 0; B.forEach(function (c, j) { if (p >= K[i] && p < K[i + 1] && /[0-9\-]/.test(c)) trav = true; p += o.wb[j]; });
      var e = trav ? 'n' : pad[passo++ % 3]; if (!trav && i && e === est[i - 1]) e = e === 'c' ? 'l' : 'c'; est.push(e);
    }
    var acha = function (p) { for (var i = 0; i < K.length - 1; i++) if (p < K[i + 1]) return est[i]; return 'n'; };
    var linha = function (S, w, baixo) { var p = 0; return S.map(function (c, i) { var e = acha(p), d = w[i] > 1 && !/[MW]/.test(c); p += w[i]; if (baixo) e = e === 'c' ? 'l' : e === 'l' ? 'c' : 'n'; var k = (e === 'c' ? '1' : e === 'l' ? '2' : '') + (d ? '3' : ''); return '<i' + (k ? ' class="s' + k + '"' : '') + '>' + esc(baixo ? c.toLowerCase() : c) + '</i>'; }).join(''); };
    return { h: [linha(A, o.wa), linha(B, o.wb, true)], n: o.tot };
  }
  function escreve() {
    var a = $('#l1').value.toUpperCase().replace(FORA, ''), b = $('#l2').value.toUpperCase().replace(FORA, ''); if (!a && !b) { saida.innerHTML = ''; return; }
    if (!a) { a = b; b = ''; } var r = encaixa(a, b, ed), w = saida.clientWidth, h = Math.min(innerHeight * .72, w * (w < 640 ? .8 : .46));
    saida.innerHTML = '<span>' + r.h[0] + (b ? '<br>' + r.h[1] : '') + '</span>'; saida.style.fontSize = Math.max(18, Math.min(w / (r.n * .475 + .1), h / (b ? 1.62 : .95))) + 'px'; saida.setAttribute('aria-label', (a + ' ' + b).trim());
  }
  ['#l1', '#l2'].forEach(function (s) { $(s).addEventListener('input', escreve); }); $('#outro').addEventListener('click', function () { ed++; escreve(); });
  escreve(); var rw = innerWidth; addEventListener('resize', function () { if (innerWidth !== rw) { rw = innerWidth; escreve(); } });

  /* ---------- cor */
  var REG = [['Quente', 'liq'], ['Fria', 'fri'], ['Raio-x', 'rx']], rgb = HGd.hex, reg = $('#reguas');
  var naRampa = function (p, v) { for (var i = 1; i < p.length; i++) if (v <= p[i][0]) { var a = p[i - 1], b = p[i], t = (v - a[0]) / (b[0] - a[0]), x = rgb(a[1]), y = rgb(b[1]); return '#' + x.map(function (c, j) { return ('0' + Math.round((c + (y[j] - c) * t) * 255).toString(16)).slice(-2); }).join('').toUpperCase(); } return p[p.length - 1][1]; };
  REG.forEach(function (r) {
    var p = HG.pal[r[1]], d = document.createElement('div'); d.className = 'regua'; d.innerHTML = '<h3>' + r[0] + '</h3><button type="button" class="faixa" aria-label="Régua ' + r[0] + ', copiar cor. Use as setas para andar." style="background:linear-gradient(90deg,' + p.map(function (q) { return q[1] + ' ' + q[0] * 100 + '%'; }).join(',') + ')"><span><b></b></span></button>'; reg.appendChild(d);
    var f = $('.faixa', d), v = .5, vai = function (x) { v = lim(x); f.classList.add('on'); f.style.setProperty('--x', v * 100 + '%'); f.style.setProperty('--d', v > .8 ? 'calc(-100% + 3px)' : '0'); $('b', f).textContent = naRampa(p, v); };
    f.addEventListener('pointermove', function (e) { var q = f.getBoundingClientRect(); vai((e.clientX - q.left) / q.width); });
    f.addEventListener('pointerleave', function () { if (document.activeElement !== f) f.classList.remove('on'); });
    f.addEventListener('focus', function () { if (!f.classList.contains('on')) vai(v); }); f.addEventListener('blur', function () { f.classList.remove('on'); });
    f.addEventListener('keydown', function (e) { if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { e.preventDefault(); vai(v + (e.key === 'ArrowRight' ? .02 : -.02)); } });
    f.addEventListener('click', function (e) { if (e.detail) { var q = f.getBoundingClientRect(); vai((e.clientX - q.left) / q.width); } copia(naRampa(p, v)); });
  });
  var AM = [['.62fr .38fr', [['Rosa', '#FF35C4', '#0A0030'], ['Magenta', '#FF1F86', '#0A0030']]], ['.36fr .64fr', [['Laranja', '#FF7A14', '#0A0030'], ['Azul', '#0A3BFF', '#FFFFFF']]], ['.6fr .4fr', [['Lima', '#D8F53A', '#0A0030'], ['Verde', '#25DE7E', '#0A0030']]], ['.42fr .58fr', [['Ciano', '#3DF2FF', '#0A0030'], ['Noite', '#0A0030', '#FFFFFF']]], ['.55fr .45fr', [['Névoa', '#ECEAE8', '#0B0B10'], ['Preto', '#0B0B10', '#FFFFFF']]]];
  $('#amostras').innerHTML = AM.map(function (c) { return '<div class="am" style="grid-template-rows:' + c[0] + '">' + c[1].map(function (q) { return '<button type="button" data-c="' + q[1] + '" style="background:' + q[1] + ';color:' + q[2] + (q[0] === 'Névoa' ? ';box-shadow:inset 0 0 0 2px #0B0B10' : '') + '"><strong>' + q[0] + '</strong><small>' + q[1] + '<br>' + rgb(q[1]).map(function (n) { return Math.round(n * 255); }).join(' ') + '</small></button>'; }).join('') + '</div>'; }).join('');
  $('#amostras').addEventListener('click', function (e) { var b = e.target.closest('button'); if (b) copia(b.dataset.c); });
  var tc, av = $('#copiado');
  function copia(c) {
    var ok = function () { av.textContent = c + ' copiado'; av.classList.add('on'); clearTimeout(tc); tc = setTimeout(function () { av.classList.remove('on'); }, 1600); };
    var velho = function () { var t = document.createElement('textarea'); t.value = c; t.style.position = 'fixed'; t.style.opacity = 0; document.body.appendChild(t); t.select(); try { document.execCommand('copy'); ok(); } catch (e) { av.textContent = c; av.classList.add('on'); } t.remove(); };
    if (navigator.clipboard && isSecureContext) navigator.clipboard.writeText(c).then(ok, velho); else velho();
  }

  /* ---------- artes */
  var AR = [['original', 'Original', 'KV principal'], ['cara-a-cara', 'Cara a cara', 'Teaser'], ['raio-x', 'Raio-x', 'Line-up, com um post por artista'], ['fria', 'Fria', 'Virada de lote e avisos']], qd = $('#quatro');
  qd.innerHTML = AR.map(function (a) { return '<a target="_blank" rel="noopener"><img alt="Arte ' + a[1] + '" loading="lazy" width="864" height="1080"><h3>' + a[1] + '</h3><p>' + a[2] + '</p></a>'; }).join('');
  function artes(f) { marca('#arte-f', 'f', f); $$('a', qd).forEach(function (a, i) { a.href = 'downloads/artes/' + f + '_' + AR[i][0] + '.jpg'; $('img', a).src = 'assets/img/arte_' + f + '_' + AR[i][0] + '.webp'; }); }
  $('#arte-f').addEventListener('click', function (e) { var b = e.target.closest('button'); if (b) artes(b.dataset.f); }); artes('encaixe');
})();
