/* sheet2.js: model sheet for the Part 2 cast (render.js --model with ?sheet=2): Hezarfen (wings folded, open,
   in flight) and Mira, with expressions. */
function modelSheet2(t) {
  screenSpace(); g.fillStyle = lin(0, 0, 0, H, [[0, '#f7ecd8'], [1, '#ead6b8']]); g.fillRect(0, 0, W, H);
  const F = (name, o = {}) => ({ ...FACE0, ...EMO[name], ...o });
  person(HEZ, { t, x: 200, y: 760, s: .8, turn: .45, F: F('warm'), wings: { open: 0 } });
  person(HEZ, { t, x: 560, y: 760, s: .8, turn: .2, F: F('proud'), wings: { open: 1 }, armN: { a: 1.2, b: .3 }, handN: 'open', armF: { a: 1.4, b: .3 }, handF: 'open' });
  person(MIRA, { t, x: 880, y: 760, s: .8, turn: .5, flip: true, F: F('happy'), armN: { a: 2.6, b: 1.9 }, handN: 'open' });
  [[HEZ, 'warm', .3], [MIRA, 'warm', -.3], [MIRA, 'torn', .35]].forEach(([D, e, ht], i) => {
    g.save(); g.beginPath(); g.rect(i * 360, 800, 360, 520); g.clip();
    person(D, { t, x: 180 + i * 360, y: 1130 + (D.thigh + D.shin + D.ankle + D.torso + D.neckL + D.ry * .78) * 1.5, s: 1.5, turn: .3, headTurn: ht, F: F(e), legs: false, flip: i === 1, wings: { open: 0 } });
    g.restore();
  });
  const ex = [[HEZ, 'proud'], [HEZ, 'laugh'], [HEZ, 'worried'], [MIRA, 'proud'], [MIRA, 'shock'], [MIRA, 'sorry'], [HEZ, 'smug'], [MIRA, 'determined']];
  ex.forEach(([d, emo], i) => {
    const x = 135 + (i % 4) * 270, y = 1340 + Math.floor(i / 4) * 280;
    g.save(); g.beginPath(); g.rect(x - 135, y, 270, 280); g.clip();
    person(d, { t, x, y: y + 170 + (d.thigh + d.shin + d.ankle + d.torso + d.neckL + d.ry * .8) * .8, s: .8, turn: .3, headTurn: i % 2 ? .3 : -.2, F: F(emo), legs: false, wings: { open: 0 } });
    g.restore();
  });
  paper(.5);
}
