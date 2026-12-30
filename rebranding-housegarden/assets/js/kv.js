/* Enquadramento do KV para qualquer proporcao de tela. Medidas em px do canvas. */
window.HGkv = function (W, H, base, topo) {
  base = base === undefined ? H * .07 : base; topo = topo || 0;
  var r = W / H, s, x, y, h, cx, cy;
  if (r < 1.05) { s = W * .933 / 1008; x = W * .0333; y = H - base - 520 * s; h = Math.max(1450 * s, (y - topo) * 1.72); cx = W * .5; cy = y - 150 * s; if (r < .62) cy = y - 210 * s; }
  else { s = Math.min(W * .62 / 1008, (H - base - topo) * .53 / 520); x = W * .032; y = H - base - 520 * s; h = Math.max(H * 1.5, 1500 * s); cx = x + 1008 * s * .66; cy = y - 60 * s; }
  return { s: s, x: x, y: y, flor: [cx - h * .4, cy - h * .46, h * .8, h] };
};
window.HGcol = function (k) { // colunas do logo encaixe viram as fatias de raio-x
  var a = [0, 160.2, 455.7, 615.9, 776.1, 936.3], c = []; var q = (1008 - 72) / (1.03 * 4 + 1.9), l = [1.03, 1.9, 1.03, 1.03, 1.03], p = 0;
  for (var i = 0; i < 5; i++) { c.push([k.x + (p - 9) * k.s, k.x + (p + l[i] * q + 9) * k.s]); p += l[i] * q + 18; } return c;
};
