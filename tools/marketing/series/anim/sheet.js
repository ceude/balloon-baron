/* sheet.js: the cast's model sheet (render.js --model): views, expressions, mouth shapes and props, drawn with the
   real rig, to check the designs before shooting and to keep them on model across episodes. */
function modelSheet(t) {
  screenSpace();
  g.fillStyle = lin(0, 0, 0, H, [[0, '#f7ecd8'], [1, '#ead6b8']]); g.fillRect(0, 0, W, H);
  const F = (name, o = {}) => ({ ...FACE0, ...EMO[name], ...o });
  const lab = (s, x, y) => { g.fillStyle = 'rgba(60,30,20,.85)'; g.font = '700 26px BC'; g.textAlign = 'center'; g.fillText(s, x, y); };
  /* row 1: full bodies */
  person(LEO, { t, x: 130, y: 520, s: .78, turn: 0, F: F('warm'), headTurn: 0, armN: { a: .1, b: .35 }, armF: { a: .15, b: .3 } });
  person(LEO, { t, x: 380, y: 520, s: .78, turn: .55, F: F('happy'), armN: { a: 2.4, b: .5 }, handN: 'open', armF: { a: .5, b: .9 } });
  person(CHLOE, { t, x: 630, y: 520, s: .78, turn: .55, flip: true, F: F('warm', { lookX: .3 }), armN: { a: .3, b: 1.6 }, handN: 'rest' });
  person(VICTOR, { t, x: 890, y: 520, s: .78, turn: .5, flip: true, F: F('smug'), armN: { a: 1.2, b: .6 }, handN: 'point', talk: VIS.E });
  /* row 2: big heads */
  [[LEO, 'warm', .25], [CHLOE, 'warm', -.3], [VICTOR, 'charming', .3]].forEach(([D, e, ht], i) => {
    g.save(); g.beginPath(); g.rect(i * 360, 540, 360, 420); g.clip();
    person(D, { t, x: 180 + i * 360, y: 760 + (D.thigh + D.shin + D.ankle + D.torso + D.neckL + D.ry * .78) * 1.6, s: 1.6, turn: .3, headTurn: ht, F: F(e), legs: false, flip: i === 1 });
    g.restore();
  });
  /* rows 3-4: expressions */
  const heads = [['leo', 'hurt'], ['leo', 'determined'], ['leo', 'shock'], ['leo', 'sad'], ['chloe', 'sorry'], ['chloe', 'impressed'], ['chloe', 'torn'], ['chloe', 'happy'], ['victor', 'smug'], ['victor', 'laugh'], ['victor', 'impressed'], ['victor', 'proud']];
  const D = { leo: LEO, chloe: CHLOE, victor: VICTOR };
  heads.forEach(([who, emo], i) => {
    const x = 135 + (i % 4) * 270, y = 1000 + Math.floor(i / 3 / 1.34) * 0 + Math.floor(i / 4) * 230, d = D[who];
    g.save(); g.beginPath(); g.rect(x - 135, y, 270, 230); g.clip();
    person(d, { t, x, y: y + 120 + (d.thigh + d.shin + d.ankle + d.torso + d.neckL + d.ry * .8) * .85 - 0, s: .85, turn: .3, headTurn: i % 2 ? .3 : -.2, F: F(emo, { lookX: i % 2 ? .4 : -.3 }), flip: i % 3 === 2, legs: false });
    g.restore(); lab(`${who} · ${emo}`, x, y + 222);
  });
  /* row 5: mouth shapes */
  ['rest', 'M', 'A', 'AH', 'E', 'I', 'O', 'U', 'F', 'S'].forEach((v, i) => {
    const x = 60 + i * 106, y = 1720;
    g.save(); g.translate(x, y); g.scale(1.3, 1.3); g.fillStyle = LEO.c.skin; g.beginPath(); g.ellipse(0, -2, 40, 40, 0, 0, TAU); g.fill(); mouth(LEO, 0, -12, { ...FACE0, smile: .1 }, v === 'rest' ? null : VIS[v], 0); g.restore();
    lab(v, x, y + 70);
  });
  paper(.5);
}
