/* Motor do case 11. A letra tem volume: cresce, aperta e volta a crescer. Tudo aqui e funcao pura de u (0 a 1 na largura) e t (segundos). */
const COR = { preto: '#0A0A0A', laranja: '#FE5000', violeta: '#6633FF', lima: '#CCFF00', rosa: '#FF6BD6', ceu: '#35B7FF', gelo: '#F1F0EC' }, PI2 = Math.PI * 2;
// letras do nome da casa, desenhadas para esticar: E de tres barras e A sem travessa, como no logotipo de 2023
const CASA = { E: [78, [[0, 0, 78, 0, 78, 24, 0, 24], [0, 38, 68, 38, 68, 62, 0, 62], [0, 76, 78, 76, 78, 100, 0, 100]]], X: [98, [[0, 0, 32, 0, 49, 30, 66, 0, 98, 0, 66, 50, 98, 100, 66, 100, 49, 70, 32, 100, 0, 100, 32, 50]]], T: [84, [[0, 0, 84, 0, 84, 24, 55, 24, 55, 100, 29, 100, 29, 24, 0, 24]]],
  R: [87, [[0, 0, 68, 0, 84, 14, 84, 46, 70, 60, 87, 100, 58, 100, 43, 64, 26, 64, 26, 100, 0, 100], [26, 23, 26, 42, 53, 42, 58, 37, 58, 28, 53, 23]]], N: [88, [[0, 0, 27, 0, 62, 54, 62, 0, 88, 0, 88, 100, 61, 100, 26, 46, 26, 100, 0, 100]]], A: [98, [[34, 0, 64, 0, 98, 100, 69, 100, 49, 36, 29, 100, 0, 100]]] };
const quebra = (p, m) => { const o = []; for (let i = 0; i < p.length; i += 2) { const a = [p[i], p[i + 1]], j = (i + 2) % p.length, b = [p[j], p[j + 1]], n = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / m)); for (let k = 0; k < n; k++) o.push(a[0] + (b[0] - a[0]) * k / n, a[1] + (b[1] - a[1]) * k / n); } return o; };
const memo = {};
// uma linha de texto em unidades de altura de caixa alta. Letra com acento encolhe para caber na mesma altura
function linha(s, f = 'C', tr = 0, solto = false) { // solto: acento e cedilha ficam fora da altura da caixa alta
  const id = s + f + tr + solto; if (memo[id]) return memo[id]; const cs = [], faixas = []; let x = 0;
  if (f === 'casa') { for (const ch of s) { const [w, ps] = CASA[ch]; ps.forEach(p => cs.push(quebra(p, 3).map((v, i) => i % 2 ? v / 100 : x + v / 100))); faixas.push([x, x + w / 100]); x += w / 100 + .09; } x -= .09; return memo[id] = { w: x, cs, faixas }; }
  const F = LETRAS[f]; let ini = null, fim = 0;
  [...s].forEach((ch, i) => { if (ch === ' ') { x += F.esp * .8; faixas.push(null); return; } const [w, ps] = F.g[ch]; let a = 0, b = 1, x0 = 9, x1 = -9; const letra = !solto && /[A-ZÀ-Ú0-9!?]/.test(ch); if (letra) { a = Infinity; b = -Infinity; } ps.forEach(p => { for (let k = 0; k < p.length; k += 2) { x0 = Math.min(x0, p[k]); x1 = Math.max(x1, p[k]); if (letra) { a = Math.min(a, p[k + 1]); b = Math.max(b, p[k + 1]); } } });
    if (ini === null) { ini = x0; } ps.forEach(p => cs.push(p.map((v, k) => k % 2 ? (v - a) / (b - a) : x + v))); faixas.push([x + x0, x + x1]); fim = x + x1; x += w + (F.k[ch + (s[i + 1] || '')] || 0) + tr; });
  cs.forEach(c => { for (let k = 0; k < c.length; k += 2) c[k] -= ini; }); faixas.forEach(q => { if (q) { q[0] -= ini; q[1] -= ini; } }); return memo[id] = { w: fim - ini, cs, faixas };
}
// mapa de largura: onde ha mais volume a letra tambem fica mais larga
function mapa(d, n = 160) { const c = [0]; for (let i = 0; i < n; i++) c.push(c[i] + d((i + .5) / n)); return u => { const p = Math.min(Math.max(u, 0), 1) * n, i = Math.min(Math.floor(p), n - 1); return (c[i] + (c[i + 1] - c[i]) * (p - i)) / c[n]; }; }
// deforma: l = linha(), topo e base = funcoes de U ja na tela
function molda(l, { x0, x1, topo, base, dens, giro }) { const m = dens ? mapa(dens) : u => u; let d = ''; for (const c of l.cs) { for (let k = 0; k < c.length; k += 2) { const U = m(c[k] / l.w), a = topo(U), b = base(U); let X = x0 + (x1 - x0) * U, Y = a + (b - a) * c[k + 1]; if (giro) [X, Y] = giro(X, Y, U, c[k + 1]); d += (k ? 'L' : 'M') + X.toFixed(1) + ' ' + Y.toFixed(1); } d += 'Z'; } return d; }
/* pilha de linhas que divide uma altura fixa. linhas: [{s, f, h, a, fr, fa, cor}]  h peso, a forca da onda, fr voltas, fa fase */
function pilha(ls, { x0 = 0, x1 = 1080, y0, y1, vao = 10, t = 0, larg = .45 }) {
  const H = y1 - y0 - vao * (ls.length - 1), g = ls.map(l => u => l.h * Math.exp((l.a ?? .7) * Math.cos(PI2 * ((l.fr ?? 1) * u - (l.fa ?? 0) - (l.v ?? 0) * t)))), soma = u => g.reduce((s, q) => s + q(u), 0);
  const topo = i => u => { const S = soma(u); let s = 0; for (let j = 0; j < i; j++) s += g[j](u); return y0 + s / S * H + i * vao; };
  return ls.map((l, i) => { const a = topo(i), b = u => a(u) + g[i](u) / soma(u) * H, li = linha(l.s, l.f, l.tr); return { d: molda(li, { x0, x1, topo: a, base: b, dens: u => Math.pow(g[i](u) / soma(u), larg) }), topo: a, base: b, cor: l.cor }; });
}
/* o nome da casa. O aperto fica no X. min = altura no aperto */
function nome({ x, y, l, a, min = .34, eixo = .5, t = null }) { const L = linha('EXTERNA', 'casa'), cx = (L.faixas[1][0] + L.faixas[1][1]) / 2 / L.w; const s = v => v * v * (3 - 2 * v), amp = U => { const d = U < cx ? 1 - U / cx : (U - cx) / (1 - cx); const m = t === null ? min : min + (1 - min) * .5 * (1 - Math.cos(t)); return m + (1 - m) * Math.pow(s(d), .8); };
  return molda(L, { x0: x, x1: x + l, topo: U => y + a * eixo * (1 - amp(U)), base: U => y + a - a * (1 - eixo) * (1 - amp(U)), dens: u => .55 + .9 * amp(u) }); }
// simbolo de 2023, doze barras. vol = [dentro, meio, fora] engrossa a barra
const BARRAS = [[151.22, 53.32, 217.53, 0], [185.78, 63.88, 252.1, 10.56], [226.37, 63.88, 282.2, 18.98]];
function simbolo({ cx, cy, l, vol = [1, 1, 1] }) { const k = l / 282.2; let d = ''; for (const sx of [1, -1]) for (const sy of [1, -1]) BARRAS.forEach(([a, b, c, e], i) => { const h = 24.65, o = h * (vol[i] - 1) / 2, P = [[a, b - o], [a, b + h + o], [c, e + h + o], [c, e - o]]; d += 'M' + P.map(([x, y]) => `${(cx + sx * (x - 141.1) * k).toFixed(2)} ${(cy + sy * (y - 91.745) * k).toFixed(2)}`).join('L') + 'Z'; }); return d; }
// o simbolo passa pela mesma onda do nome: a barra abre como corneta. k0 = altura no centro, k1 = altura na ponta
function simboloVol({ cx, cy, l, k0 = .7, k1 = 1.55 }) { const k = l / 282.2; let d = ''; for (const sx of [1, -1]) for (const sy of [1, -1]) BARRAS.forEach(([a, b, c, e]) => { const h = 24.65, q = quebra([a, b, a, b + h, c, e + h, c, e], 3); for (let i = 0; i < q.length; i += 2) { const x = q[i] - 141.1, u = x / 141.1, m = k0 + (k1 - k0) * u * u; d += (i ? 'L' : 'M') + (cx + sx * x * k).toFixed(2) + ' ' + (cy + sy * (q[i + 1] - 91.745) * m * k).toFixed(2); } d += 'Z'; }); return d; }
// campo de setas: a barra do simbolo repetida, e o tamanho segue a mesma onda
function setas({ x0, y0, x1, y1, p, forca = (u, v) => .5 }) { let d = ''; const nx = Math.round((x1 - x0) / p), ny = Math.round((y1 - y0) / p); for (let i = 0; i < nx; i++) for (let j = 0; j < ny; j++) { const u = (i + .5) / nx, v = (j + .5) / ny, q = forca(u, v), cx = x0 + (i + .5) * p, cy = y0 + (j + .5) * p, w = p * .42, h = p * q * .5, sx = Math.sign(u - .5) || 1, sy = Math.sign(v - .5) || 1; for (const o of [-1]) d += `M${(cx - w * sx).toFixed(1)} ${(cy - w * sy * .5 - h / 2 + 0).toFixed(1)}L${(cx - w * sx).toFixed(1)} ${(cy - w * sy * .5 + h / 2).toFixed(1)}L${(cx + w * sx).toFixed(1)} ${(cy + w * sy * .5 + h / 2).toFixed(1)}L${(cx + w * sx).toFixed(1)} ${(cy + w * sy * .5 - h / 2).toFixed(1)}Z`; } return d; }
const P = (d, c, o = '') => `<path d="${d}" fill="${c}" fill-rule="nonzero" ${o}/>`, RET = (x, y, l, a, c) => `<rect x="${x}" y="${y}" width="${l}" height="${a}" fill="${c}"/>`;
const T = (s, x, y, px, c, o = {}) => `<text x="${x}" y="${y}" font-size="${px}" fill="${c}" font-weight="${o.p || 650}" text-anchor="${o.al || 'start'}" style="font-stretch:${o.w || 100}%;letter-spacing:${o.ls ?? -.01}em">${s}</text>`;

/* Motor do case 12. Uma peca so: a barra inclinada do simbolo de 2023. Usa linha(), molda(), P, T e RET de volume.js. Tudo e funcao pura de t (segundos). */
const C = { preto: '#0A0A0A', laranja: '#FE5000', amarelo: '#FFD303', anil: '#1B4DB1', branco: '#FFFFFF' }, INC = .804; // INC = inclinacao da barra no desenho original
// o X do nome abre no meio, como o simbolo e como os nomes aprovados do Concreto e do Pulso
CASA.X = [98, [1, 0].flatMap(e => [1, 0].map(c => { const m = (x, y) => [e ? x : 98 - x, c ? y : 100 - y]; return [...m(0, 0), ...m(31, 0), ...m(45.3, 25), ...m(45.3, 46), ...m(28, 46)]; }))]; CASA._ = [0, []];
const reto = (s, f, x0, x1, y0, y1, c, o = {}) => P(molda(linha(s, f, 0, o.solto), { x0, x1, topo: () => y0, base: () => y1 }), c, o.x || '');
const largo = (s, f, h) => linha(s, f, 0, f !== 'casa').w * h, marca = (x, y, h, c) => reto('EXTERNA', 'casa', x, x + largo('EXTERNA', 'casa', h), y, y + h, c);
const tit = (s, x, y, h, c, al = 'start', f = 'C') => { const w = largo(s, f, h), a = al === 'end' ? x - w : al === 'middle' ? x - w / 2 : x; return reto(s, f, a, a + w, y, y + h, c, { solto: f !== 'casa' }); };
const pilhaNome = (x, y, l, c, g = .1) => { const h = l * .5, v = h * g; return ['EX', 'TER', 'NA'].map((w, i) => reto(w, 'casa', x, x + l, y + i * (h + v), y + i * (h + v) + h, c)).join(''); };
/* simbolo de doze barras. q = 0 a 3, quantas barras de cada braco estao cheias, de dentro para fora. O resto fica em contorno */
function X12(cx, cy, l, c, q = 3, o = {}) { const k = l / 282.2, h = 24.65, tr = o.tr || 2.2; let cheio = '', fio = '';
  for (const sx of [1, -1]) for (const sy of [1, -1]) BARRAS.forEach(([a, b, X, e], i) => { const f = Math.min(1, Math.max(0, q - i)), pt = (x, y) => `${(cx + sx * (x - 141.1) * k).toFixed(2)} ${(cy + sy * (y - 91.745) * k).toFixed(2)}`, para = (u, m) => { const x1 = a + m, x2 = a + (X - a) * u - (u === 1 ? m : 0), y = x => b + (e - b) * (x - a) / (X - a); return 'M' + [[x1, y(x1) + m * 1.28], [x1, y(x1) + h - m * 1.28], [x2, y(x2) + h - m * 1.28], [x2, y(x2) + m * 1.28]].map(p => pt(...p)).join('L') + 'Z'; };
    if (f > 0) cheio += para(f, 0); if (f < 1 && !o.semFio) fio += para(1, tr / 2); });
  return (fio ? `<path d="${fio}" fill="none" stroke="${c}" stroke-width="${tr * k}"/>` : '') + (cheio ? P(cheio, c) : ''); }
// versao pequena, oito barras
const X8D = 'M135.6 91.25L210 31L210 0L135.6 60.25ZM194.9 91.25L252 45.01L252 14.01L194.9 60.25ZM116.4 91.25L42 31L42 0L116.4 60.25ZM57.1 91.25L0 45.01L0 14.01L57.1 60.25ZM116.4 110.45L42 170.7L42 201.7L116.4 141.45ZM57.1 110.45L0 156.69L0 187.69L57.1 141.45ZM135.6 110.45L210 170.7L210 201.7L135.6 141.45ZM194.9 110.45L252 156.69L252 187.69L194.9 141.45Z';
const X8 = (cx, cy, l, c) => `<g transform="translate(${cx - l / 2} ${cy - l * .4}) scale(${l / 252})">${P(X8D, c)}</g>`;
/* campo de barras: a imagem nasce da espessura. f(x, y) devolve [tom 0 a 1, centro x, centro y] */
function campo({ x0, y0, x1, y1, p, f, corte = 9, min = .07 }) { let a = '', b = ''; const nx = Math.round((x1 - x0) / p), ny = Math.round((y1 - y0) / p); p = (x1 - x0) / nx;
  for (let i = 0; i < nx; i++) for (let j = 0; j < ny; j++) { const x = x0 + (i + .5) * p, y = y0 + (j + .5) * p, [v, cx, cy] = f(x, y); if (v < 0) continue; const h = p * Math.max(min, Math.min(1, v) * .74), w = p * .43, z = w * INC * (x < cx ? -1 : 1) * (y < cy ? -1 : 1); const d = `M${(x - w).toFixed(1)} ${(y - z - h / 2).toFixed(1)}L${(x + w).toFixed(1)} ${(y + z - h / 2).toFixed(1)}V${(y + z + h / 2).toFixed(1)}L${(x - w).toFixed(1)} ${(y - z + h / 2).toFixed(1)}Z`; v > corte ? b += d : a += d; } return [a, b]; }
/* titulo dobrado: a linha dobra no meio, como o X. modo 'x' aperta todas no centro, modo 'z' alterna */
const tri = u => 2 * Math.abs(2 * u - 1) - 1;
function dobra(ls, { x0, x1, y0, y1, vao = 12, a = .3, modo = 'z', larg = .4 }) { const n = ls.length, tot = ls.reduce((s, l) => s + (l.h || 1), 0), H = y1 - y0; let ac = 0; const B = [0]; ls.forEach(l => { ac += (l.h || 1) / tot; B.push(ac); });
  const fr = i => u => { const b = y0 + B[i] * H; if (modo === 'x') return b + (.5 - B[i]) * H * a * (1 - tri(u)); if (i === 0 || i === n) return b; return b + (i % 2 ? 1 : -1) * a * H / n * tri(u); };
  return ls.map((l, i) => { const t = u => fr(i)(u) + (i ? vao / 2 : 0), b = u => fr(i + 1)(u) - (i < n - 1 ? vao / 2 : 0); return { d: molda(linha(l.s, l.f || 'C'), { x0, x1, topo: t, base: b, dens: u => Math.pow(b(u) - t(u), larg) }), topo: t, base: b, cor: l.cor, fio: l.fio, dentro: l.dentro }; }); }
const pinta = p => p.map(q => q.fio ? P(q.d, q.cor, `stroke="${q.cor}" stroke-width="${q.fio * 2}" stroke-linejoin="round"`) + P(q.d, q.dentro) : P(q.d, q.cor)).join('');
/* linha da noite: dia, X e hora sempre no mesmo lugar. q = 1 anunciou, 2 e nesta semana, 3 e hoje */
const FX = 236; function noite(L, A, dia, hora, q = 1, o = {}) { const y = A - FX - (o.sobe || 0), c = o.c || C.branco, m = o.x || C.laranja; return RET(0, y, L, FX + (o.sobe || 0), o.f || C.preto) + tit(dia, 36, y + 48, 68, c) + tit(hora, L - 36, y + 48, 68, c, 'end') + X12(L / 2, y + 82, 184, m, q, { tr: 2.8 }) + marca(36, y + 178, 30, c) + T(o.meio || '18 anos', L / 2, y + 205, 30, c, { al: 'middle', p: 600 }) + T(o.fim || 'Ingressos na Sympla', L - 36, y + 205, 30, c, { al: 'end', p: 600 }); }
let CT = 0; const corta = (x, y, l, a, d) => { const i = 'k' + (++CT); return `<clipPath id="${i}"><rect x="${x}" y="${y}" width="${l}" height="${a}"/></clipPath><g clip-path="url(#${i})">${d}</g>`; };
// letra vazada na barra: a letra e o furo, com ponte onde ela tem miolo
function vaza(s, f, { x0, x1, topo, base, furo, barra, ponte = 9 }) { const l = linha(s, f); let r = P(molda(l, { x0, x1, topo, base }), furo, ''), d = ''; [...s].forEach((ch, i) => { if (!'ABDOPQR04689'.includes(ch) || !l.faixas[i]) return; const m = (l.faixas[i][0] + l.faixas[i][1]) / 2 / l.w + (ch === 'R' ? -.004 : 0), w = ponte / 2 / (x1 - x0), X = u => (x0 + (x1 - x0) * u).toFixed(1); d += `M${X(m - w)} ${topo(m - w) - 2}L${X(m + w)} ${topo(m + w) - 2}V${base(m + w) + 2}L${X(m - w)} ${base(m - w) + 2}Z`; }); return r + P(d, barra); }
// caminhos puros, para pintar em canvas nas cenas 3D
const dDe = svg => [...svg.matchAll(/ d="([^"]+)"/g)].map(m => m[1]).join('');
const BARD = { marca: (x, y, h) => dDe(marca(x, y, h, '')), nomeBloco: (x, y, l) => dDe(pilhaNome(x, y, l, '')), tit: (s, x, y, h, al, f) => dDe(tit(s, x, y, h, '', al, f)), x: (cx, cy, l) => dDe(X12(cx, cy, l, '', 3)), xq: (cx, cy, l, q) => { const s = X12(cx, cy, l, '#1', q), fio = /<path d="([^"]+)" fill="none"[^>]*stroke-width="([\d.]+)"/.exec(s), ch = /<path d="([^"]+)" fill="#1"/.exec(s); return { fio: fio && fio[1], esp: fio && +fio[2], cheio: ch && ch[1] }; } };

/* Elementos, selos e patterns. Tudo sai da barra: ponta vertical, inclinacao .804 e um canto cortado, como na letra. Cada elemento vive em 240 x 240. */
const nn = v => +v.toFixed(2), pl = p => 'M' + p.map(([x, y]) => `${nn(x)} ${nn(y)}`).join('L') + 'Z';
const bar = (x, y, l, t, d = 1) => pl([[x, y], [x + l, y + d * l * INC], [x + l, y + d * l * INC + t], [x, y + t]]); // y e o topo na ponta esquerda, d = 1 desce
const cv = (cx, y, w, t, d = 1) => pl([[cx - w, y + d * w * INC], [cx, y], [cx + w, y + d * w * INC], [cx + w, y + d * w * INC + t], [cx, y + t], [cx - w, y + d * w * INC + t]]); // d = 1 ponta para cima
const cl = (x, cy, h, e, d = 1) => pl([[x, cy - h], [x + e, cy - h], [x + e + d * h / INC, cy], [x + e, cy + h], [x, cy + h], [x + d * h / INC, cy]]); // ponta para o lado
const rc = (x, y, l, a) => `M${nn(x)} ${nn(y)}h${nn(l)}v${nn(a)}h${nn(-l)}Z`, co = (x, y, l, a, c) => pl([[x, y], [x + l - c, y], [x + l, y + c * INC], [x + l, y + a], [x, y + a]]); // retangulo de canto cortado
const cor_ = (x, y, l, a, c, e) => co(x, y, l, a, c) + co(x + e, y + e, l - 2 * e, a - 2 * e, Math.max(c - e * .55, 0)), circ = (x, y, r) => `M${x - r} ${y}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0Z`;
const PE = (d, c) => `<path d="${d}" fill="${c}" fill-rule="evenodd"/>`;
const EL = {
  'X': d => X8D.replace(/(-?[\d.]+) (-?[\d.]+)/g, (_, x, y) => `${nn(120 + (x - 126) * .9)} ${nn(120 + (y - 100.85) * .9)}`),
  'Uma barra': () => bar(40, 156, 160, 56, -1),
  'Contagem': () => [0, 1, 2].map(i => bar(22 + i * 68, 150 + i * 0 - (i === 0 ? -20 : i === 1 ? 0 : 20) * 1.2, 58, 36 + i * 24, -1)).join(''),
  'Sobe': () => [0, 1, 2].map(i => cv(120, 14 + i * 58, 100, 44 - i * 13)).join(''),
  'Desce': () => [0, 1, 2].map(i => cv(120, 184 - i * 58 + i * 13, 100, 44 - i * 13, -1)).join(''),
  'Vai': () => [0, 1, 2].map(i => cl(6 + i * 48 - i * (i - 1) * -3, 120, 78, 12 + i * 12)).join(''),
  'Vai e volta': () => cl(18, 64, 48, 38) + cl(100, 64, 48, 38) + cl(102, 176, 48, 38, -1) + cl(184, 176, 48, 38, -1),
  'Entrada': () => 'M20 20H168V60H60V180H168V220H20Z' + pl([[232, 100], [152, 100], [152, 66], [92, 120], [152, 174], [152, 140], [232, 140]]),
  'Porta': () => 'M30 16H210V224H170V56H70V224H30Z' + pl([[84, 70], [140, 70 + 56 * INC], [140, 224 + 10], [84, 224 - 20]]),
  'Casa': () => cv(120, 14, 106, 52) + pl([[46, 142], [120, 142 - 74 * INC], [194, 142 - 74 * INC + 74 * INC], [194, 224], [146, 224], [146, 160], [94, 160], [94, 224], [46, 224]]),
  'Ingresso': () => pl([[12, 60], [190, 60], [228, 60 + 38 * INC], [228, 180], [12, 180], [12, 142], [32, 120], [12, 98]]) + [0, 1, 2, 3].map(i => rc(64 + i * 34, 86 + (i > 2 ? 16 : 0), [18, 8, 22, 10][i], 68 - (i > 2 ? 16 : 0))).join(''),
  'Data': () => cor_(22, 34, 196, 190, 54, 26) + rc(62, 10, 24, 24) + rc(126, 10, 24, 24) + rc(48, 84, 144, 14) + bar(84, 108, 30, 22, 1) + bar(126, 108 + 30 * INC, 30, 22, -1) + bar(84, 148 + 30 * INC, 30, 22, -1) + bar(126, 148, 30, 22, 1),
  'Hora': () => 'M120 14C56 14 14 56 14 120S56 226 120 226 226 184 226 120V96L128 14ZM120 46L116 46L194 110V120C194 166 166 194 120 194S46 166 46 120 74 46 120 46Z' + pl([[104, 70], [130, 70], [130, 118], [166, 118 + 36 * INC], [166, 148 + 36 * INC], [104, 148 - 26 * INC]]),
  'Onde': () => 'M120 12C66 12 30 48 30 98C30 150 84 190 120 232C156 190 210 150 210 98V84L128 12ZM120 62A38 38 0 1 0 120 138A38 38 0 1 0 120 62Z',
  'Aviso': () => pl([[16, 20], [178, 20], [224, 20 + 46 * INC], [224, 172], [112, 172], [60, 172 + 52 * INC + 10], [60, 172], [16, 172]]) + pl([[104, 46], [136, 46], [132, 108], [108, 108]]) + rc(106, 120, 28, 28),
  'Som': () => pl([[4, 88], [40, 88], [94, 88 - 54 * INC], [94, 152 + 54 * INC], [40, 152], [4, 152]]) + [0, 1, 2].map(i => cl(106 + i * 22, 120, 26 + i * 20, 13)).join(''),
  'Volume': () => [60, 120, 190, 150, 90].map((a, i) => { const x = 14 + i * 44, d = i < 2 ? -1 : 1; return pl([[x, 226 - a + (d < 0 ? 32 * INC : 0)], [x + 36, 226 - a + (d > 0 ? 32 * INC : 0)], [x + 36, 226], [x, 226]]); }).join(''),
  'Disco': () => circ(120, 120, 108) + circ(120, 120, 30) + bar(142, 66, 46, 14, 1) + bar(152, 44, 48, 12, 1) + bar(52, 130 + 14, 46, 14, 1) + bar(40, 154, 48, 12, 1),
  'Fita': () => co(10, 44, 220, 152, 44) + rc(44, 78, 152, 58) + circ(82, 107, 18) + circ(158, 107, 18) + rc(108, 98, 24, 18) + pl([[64, 196], [80, 158], [160, 158], [176, 196]]),
  'Fone': () => 'M120 18C58 18 22 58 22 118V150H54V118C54 76 78 50 120 50S186 76 186 118V150H218V92L132 18Z' + pl([[14, 146], [74, 146 + 24], [74, 226], [14, 226 - 24]]) + pl([[166, 170], [226, 146], [226, 202], [166, 226]]),
  'Lua': () => 'M150 16C86 16 34 62 34 122S86 226 148 226C178 226 200 214 216 196C160 200 120 166 120 118C120 74 146 42 190 28C178 20 164 16 150 16Z',
  'Raio': () => pl([[150, 8], [40, 8 + 118], [40, 146], [104, 146 - 10], [84, 232], [200, 104], [200, 84], [132, 96]]),
  'Gosto': () => pl([[120, 222], [12, 222 - 108 * INC], [12, 66], [62, 26], [120, 26 + 58 * INC], [178, 26], [228, 66], [228, 222 - 108 * INC]]),
  'Guarda': () => 'M58 104V78C58 38 84 14 120 14H132L182 54V104H146V74L122 50H118C102 50 94 60 94 78V104Z' + co(24, 104, 192, 122, 0) + rc(106, 136, 28, 58),
  'Estrela': () => [0, 1, 2, 3].map(i => { const a = i * 45, r = a % 90 ? 96 : 110; const q = [[-17, -r], [17, -r + 26], [17, r], [-17, r - 26]].map(([x, y]) => { const t = a * Math.PI / 180; return [120 + x * Math.cos(t) - y * Math.sin(t), 120 + x * Math.sin(t) + y * Math.cos(t)]; }); return pl(q); }).join(''),
  'Olho': () => pl([[8, 120], [120, 120 - 112 * INC], [232, 120], [120, 120 + 112 * INC]]) + pl([[60, 120], [120, 120 - 60 * INC], [180, 120], [120, 120 + 60 * INC]]) + circ(120, 120, 26),
  'Moldura': () => 'M14 14H98V44H44V98H14ZM142 14H176L226 54V98H196V68L166 44H142ZM14 142H44V196H98V226H14ZM196 142H226V226H142V196H196Z',
  'Degrau': () => [0, 1, 2, 3].map(i => pl([[14 + i * 53, 226], [14 + i * 53, 178 - i * 43], [14 + i * 53 + 45, 178 - i * 43 - 45 * INC * .6], [14 + i * 53 + 45, 226]])).join(''),
};
const inteiro = ['Entrada', 'Fone', 'Estrela', 'Contagem', 'X', 'Sobe', 'Desce', 'Vai', 'Vai e volta', 'Uma barra', 'Casa', 'Degrau', 'Som']; // estes somam pecas, os outros furam
const el = (n, x, y, l, c) => `<g transform="translate(${nn(x)} ${nn(y)}) scale(${nn(l / 240 * 1000) / 1000})">${inteiro.includes(n) ? P(EL[n](), c) : PE(EL[n](), c)}</g>`;
/* selos: palavra curta dentro de uma forma da barra. f = fundo, c = letra. Caixa de 480 x 300 */
const naBarra = (s, f, x0, x1, y, h, m, d, c) => P(molda(linha(s, f), { x0: x0 + m, x1: x1 - m, topo: u => y + d * (m + (x1 - x0 - 2 * m) * u) * INC + m * .9, base: u => y + d * (m + (x1 - x0 - 2 * m) * u) * INC + h - m * .9 }), c);
const SELO = {
  'É hoje': (f, c) => P(bar(110, 204, 260, 110, -1), f) + naBarra('É HOJE', 'C', 110, 370, 204, 110, 18, -1, c) ,
  'Abriu': (f, c) => P(cl(4, 150, 90, 356), f) + tit('ABRIU', 142, 104, 92, c),
  'Esgotou': (f, c) => P(co(20, 70, 440, 160, 70), f) + reto('ESGOTOU', 'C', 46, 390, 100, 200, c) + '',
  'Nova data': (f, c) => pinta(dobra([{ s: 'NOVA', f: 'L', cor: f }, { s: 'DATA', f: 'L', cor: f }], { x0: 50, x1: 430, y0: 20, y1: 280, a: .16, modo: 'x', vao: 14 })),
  '18 anos': (f, c) => `<g transform="translate(90 0) scale(1.25)">${PE('M120 14C56 14 14 56 14 120S56 226 120 226 226 184 226 120V96L128 14Z', f)}</g>` + tit('18', 240, 74, 106, c, 'middle', 'L') + tit('ANOS', 240, 194, 40, c, 'middle', 'L'),
  'Asa Sul': (f, c) => P(bar(60, 30, 180, 92, 1) + bar(240, 30 + 180 * INC, 180, 92, -1), f) + naBarra('ASA', 'L', 60, 240, 30, 92, 18, 1, c) + naBarra('SUL', 'L', 240, 420, 30 + 180 * INC, 92, 18, -1, c),
  'Só sexta': (f, c) => P(pl([[60, 20], [340, 20], [420, 20 + 80 * INC], [420, 280], [60, 280]]), f) + tit('SÓ', 90, 62, 74, c, 'start', 'L') + reto('SEXTA', 'C', 90, 390, 156, 254, c),
  'Vem': (f, c) => [0, 1, 2].map(i => P(bar(90 + i * 104, 138 + (i - 1) * -16, 92, 104, -1), f) + naBarra('VEM'[i], 'L', 90 + i * 104, 182 + i * 104, 138 + (i - 1) * -16, 104, 13, -1, c)).join(''),
};
/* patterns: cada um devolve um azulejo que encosta em si mesmo. a = fundo, b = desenho, c = segunda cor */
const mov = (d, dx, dy) => `<g transform="translate(${nn(dx)} ${nn(dy)})">${d}</g>`;
const PAD = {
  'Zigue': (a, b, c) => { const w = 120, h = w * INC; return [2 * w, 3 * 40, RET(0, 0, 2 * w, 120, a) + [-3, -2, -1, 0, 1, 2].map(i => P(cv(w, i * 60 - 0, w, 30, 1), i % 2 ? b : c)).join('')]; },
  'Vai e volta': (a, b, c) => { let s = RET(0, 0, 128, 216, a); for (let i = -2; i < 3; i++) s += P(cl(i * 128, 54, 47, 50), b) + P(cl(i * 128 + 100, 162, 47, 50, -1), c); return [128, 216, s]; },
  'Espinha': (a, b, c) => { const p = 60, h = p * INC; let s = RET(0, 0, 240, 4 * 50, a); for (let i = 0; i < 4; i++) for (let j = -2; j < 6; j++) s += P(bar(i * p + 4, j * 50 + (i % 2 ? h : 0), p - 8, 24, i % 2 ? -1 : 1), (i + (j + 8) * 3) % 4 === 0 ? c : b); return [240, 200, s]; },
  'Muitos X': (a, b, c) => [360, 260, RET(0, 0, 360, 260, a) + X12(90, 65, 150, b) + X12(270, 65, 150, b, 1, { tr: 5 }) + X12(90, 195, 150, b, 2, { tr: 5 }) + X12(270, 195, 150, c)],
  'Cubos': (a, b, c) => { const w = 90, h = w * INC, t = 96, cubo = (x, y) => P(pl([[x, y], [x + w, y - h], [x + 2 * w, y], [x + w, y + h]]), a) + P(pl([[x, y], [x + w, y + h], [x + w, y + h + t], [x, y + t]]), b) + P(pl([[x + 2 * w, y], [x + w, y + h], [x + w, y + h + t], [x + 2 * w, y + t]]), c); const H = 2 * (h + t); let s = ''; for (const [x, y] of [[0, 0], [0, H], [-w, h + t], [w, h + t], [-w, -h - t], [w, -h - t]]) s += cubo(x, y); return [2 * w, H, s]; },
  'Grossa e fina': (a, b, c) => { let s = RET(0, 0, 480, 240, a); for (let i = 0; i < 16; i++) for (let j = -1; j < 9; j++) { const k = i % 8, v = 1 - Math.abs(k - 3.5) / 4, d = i < 8 ? 1 : -1; s += P(bar(i * 30 + 2, j * 30, 26, 3 + 20 * v, d), i < 8 ? b : c); } return [480, 240, s]; },
  'Zebra': (a, b, c) => { const w = 260, h = w * INC, n = 8, l = (x, y) => Array.from({ length: n }, (_, i) => { const k = 1 - i / n; return P(pl([[x - w * k, y], [x, y - h * k], [x + w * k, y], [x, y + h * k]]), i % 2 ? b : a); }).join(''); return [2 * w, 2 * h, RET(0, 0, 2 * w, 2 * h, a) + l(w, h) + [[0, 0], [2 * w, 0], [0, 2 * h], [2 * w, 2 * h]].map(([x, y]) => `<g>${Array.from({ length: n }, (_, i) => { const k = 1 - i / n; return P(pl([[x - w * k, y], [x, y - h * k], [x + w * k, y], [x, y + h * k]]), i % 2 ? c : a); }).join('')}</g>`).join('')]; },
  'Nome': (a, b, c) => { const h = 74, L = largo('EXTERNA', 'casa', h) + 60; let s = RET(0, 0, L, 208, a); [0, 1].forEach(i => { const y = 15 + i * 104, x = i ? -L / 2 : 0; for (const k of [0, 1]) s += marca(x + k * L + 30, y, h, i ? c : b); }); return [L, 208, s]; },
  'Letras': (a, b, c) => { let s = RET(0, 0, 640, 480, a); 'EXTERNABARRA'.split('').forEach((q, i) => { const x = (i % 4) * 160, y = Math.floor(i / 4) * 160; s += (i + Math.floor(i / 4)) % 2 ? RET(x, y, 160, 160, b) : ''; s += reto(q, 'X', x + 18, x + 142, y + 18, y + 142, (i + Math.floor(i / 4)) % 2 ? a : c); }); return [640, 480, s]; },
  'Cantos': (a, b, c) => { let s = RET(0, 0, 320, 320, a); for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) { const x = i * 160, y = j * 160; s += PE([0, 1, 2].map(k => co(x + 10 + k * 24, y + 10 + k * 24, 140 - k * 48, 140 - k * 48, 60 - k * 12)).join(''), (i + j) % 2 ? b : c); } return [320, 320, s]; },
  'Setas': (a, b, c) => { let s = RET(0, 0, 320, 320, a); [[0, 0, 0], [1, 0, 1], [1, 1, 2], [0, 1, 3]].forEach(([i, j, r]) => s += `<g transform="translate(${i * 160 + 80} ${j * 160 + 80}) rotate(${r * 90})">${[0, 1, 2].map(k => P(cv(0, -66 + k * 42, 62, 30 - k * 9), r % 2 ? c : b)).join('')}</g>`); return [320, 320, s]; },
  'Tudo junto': (a, b, c) => { const N = ['X', 'Ingresso', 'Som', 'Lua', 'Raio', 'Fita', 'Estrela', 'Hora', 'Disco', 'Porta', 'Gosto', 'Sobe', 'Fone', 'Olho', 'Vai', 'Casa']; let s = RET(0, 0, 720, 720, a); N.forEach((n, i) => { const x = (i % 4) * 180, y = Math.floor(i / 4) * 180, k = (i + Math.floor(i / 4)) % 2; s += (k ? RET(x, y, 180, 180, b) : '') + el(n, x + 36, y + 36, 108, k ? a : c); }); return [720, 720, s]; },
};
const VERS = { 'Zigue': ['laranja', 'preto', 'amarelo'], 'Vai e volta': ['laranja', 'preto', 'branco'], 'Espinha': ['preto', 'laranja', 'branco'], 'Muitos X': ['anil', 'branco', 'amarelo'], 'Cubos': ['amarelo', 'laranja', 'preto'], 'Grossa e fina': ['preto', 'laranja', 'laranja'], 'Zebra': ['amarelo', 'preto', 'preto'], 'Nome': ['laranja', 'preto', 'branco'], 'Letras': ['preto', 'laranja', 'branco'], 'Cantos': ['anil', 'amarelo', 'branco'], 'Setas': ['branco', 'preto', 'laranja'], 'Tudo junto': ['preto', 'laranja', 'branco'] };
let NP = 0; const forra = (n, x, y, l, a, esc = 1, v = VERS[n], dx = 0, dy = 0) => { const [w, h, s] = PAD[n](...v.map(q => C[q] || q)), id = 'pd' + (++NP); return `<pattern id="${id}" width="${nn(w)}" height="${nn(h)}" patternUnits="userSpaceOnUse" patternTransform="translate(${x + dx} ${y + dy}) scale(${esc})">${s}</pattern><rect x="${x}" y="${y}" width="${l}" height="${a}" fill="url(#${id})"/>`; };
