/* The fourth explainer (REELS[16]): "what happens if a balloon's burner goes out?", cinematic this time. The pictures
   are a three.js balloon at blue hour 1,000 m over a valley of lights (howto4-3d.js: depth of field, bloom, heat
   shimmer, chromatic aberration, a teal/orange grade, grain), shot with dolly pushes, orbits, whip pans, handheld shake
   on the danger beats and speed ramps on the flame going out and coming back. Over it, on this 2D canvas: a telemetry
   HUD (altitude, vertical speed, envelope temperature, burner status), callouts that track the 3D parts, titles,
   word-synced captions with coloured keywords, light leaks on some cuts, and at the end real gameplay graded to match,
   the store card and the end card (howto3.js's). The narrator's script is howto4-script.txt (the user's Gemini TTS).
     cd tools/marketing/reels && npm install        (three.js, for howto4-3d.js)
     HOLD="out!=0.55,Silence.=1.0" MINPAUSE=0.45 TEMPO=1.04 python3 howto_prep.py <vo.wav> <raw> howto4-words.js howto4-script.txt HOWTO4
     PAGE=howto4.html node render.js <raw> <out> 16      (<raw>/clips: the gameplay captured for howto2/howto3)
     sound: the earshot takes listed in SAMPLES4 below, rendered into <raw>/sfx (earshot make --sound <id> -o <name>.wav),
       then SAMPLES=<raw>/sfx REELS_JS=noads.js,howto-words.js,howto.js,howto2-words.js,howto2.js,howto3-words.js,howto3.js,howto4-words.js,howto4.js node sfx.js <silent dir> <out dir> 16
     tiktok_mix.py <silent.mp4> <raw>/voice.wav <out dir>/reel16-sfx.wav <out.mp4> 0.35
   Only what the narrator says is claimed. The HUD's numbers are illustration: 1,000 m (said), a slow sink to 980 m, an
   envelope temperature that falls by a few degrees, and the imagined "stone" fall, which rewinds on "No!". */
const W4 = (w, after = 0) => { w = w.toLowerCase().replace(/[^a-z0-9']/g, ''); const x = HOWTO4_WORDS.find(v => v[0].toLowerCase().replace(/[^a-z0-9']/g, '') === w && v[1] >= after - .01); if (!x) throw new Error('word ' + w); return x[1]; };
const W4E = (w, after = 0) => { const s = W4(w, after); return HOWTO4_WORDS.find(v => v[1] === s)[2]; };
const E4 = HOWTO4_VO_END + .1, TOT4 = E4 + 2.1;
const CARD4 = { from: W4('balloon', 47) - .1, to: E4 - .1 };
/* the earshot takes sfx.js mixes in (SAMPLES dir): name -> earshot design id */
const SAMPLES4 = { roar_jet: 'rocket/launch', roar_fire: 'fire/large --dur 8', fire_whoosh: 'fire/whoosh', fall_sub: 'fall/sub', boom_wide: 'boom/wide', wind: 'wind/open --dur 8', wind_mtn: 'wind/mountain --dur 6',
  creak: 'swing/creak', heart: 'heartbeat/pulse --dur 12', lighter: 'lighter/flick', push: 'switch/push', riser_dark: 'riser/dark', riser_snatch: 'riser/snatch', riser_swell: 'riser/swell', whoosh_big: 'pro_whoosh_big/windy',
  pass_air: 'pass/air', whoosh_fast: 'whoosh/fast', scratch: 'record/scratch', whoosh_long: 'whoosh/long', typing: 'pro_typing_key/crackle', slam: 'slam/title', crit: 'hit/crit', sting: 'sting/reveal', power_down: 'power_down/synth', stopwatch: 'stopwatch/tick' };

/* the cuts, each on a spoken word */
const T4 = {
  goes: W4('goes'), out: W4E('out'), out0: W4('out'), silence: W4('silence'), drop: W4('drop'), no: W4('no', 11.5), minutes: W4('minutes'), sink: W4('sink'), two: W4('two'), burners: W4('burners'),
  fails: W4('fails'), takes: W4('takes'), blown: W4('blown'), bout: W4E('out', 33.5), pilotw: W4('pilot', 34.5), spark: W4('spark'), click: W4('click'), burning: W4('burning') - .15, boring2: W4('boring', 43), safe: W4('safe'),
};
const S4 = [
  ['hook', 0], ['people', W4('your')], ['out', W4('and')], ['silence', T4.silence], ['noflame', W4('no', 7)], ['noheat', W4('no', 8)], ['drop', W4('are')], ['twist', W4('but')],
  ['no', T4.no], ['air', W4('the', 12.8)], ['still', W4('still')], ['minutes', W4('that', 15.5)], ['notsec', W4('not', 17.5)], ['fall', W4('so', 18.5)], ['sink', W4('you', 20)],
  ['pilot', W4('and', 22)], ['already', W4('already')], ['two', W4('every')], ['burners', W4('two') - .05], ['notone', W4('not', 27)], ['lines', W4('each')], ['tanks', W4('several')],
  ['fails', W4('one', 31)], ['takes', W4('the', 32)], ['blown', W4('flame', 33)], ['pilotl', W4("there's", 34)], ['spark', W4('and', 35.7)], ['basket', W4('right')], ['click', W4('one', 37.5)],
  ['again', T4.burning], ['drill', W4('pilots')], ['boring', W4('until')], ['safe', W4('because')], ['safe2', T4.boring2], ['game', W4('think')], ['game2', W4('try')], ['game3', W4('balloon', 47)], ['end', E4],
];
const seg4 = t => { let i = 0; while (i + 1 < S4.length && t >= S4[i + 1][1]) i++; return [S4[i][0], S4[i][1], i + 1 < S4.length ? S4[i + 1][1] : TOT4, i]; };
const at4 = id => S4.find(s => s[0] === id)[1];
/* cuts that whip (the camera swings into the new shot, smeared) and cuts that get a light leak */
const WHIP = { people: 1, noflame: -1, drop: 1, air: -1, notsec: 1, fall: -1, pilot: 1, two: -1, lines: 1, fails: -1, blown: 1, pilotl: -1, basket: 1, drill: -1, safe: 1 };
const LEAK = { people: 1, air: 1, pilot: 1, again: 1, safe: 1, game: 1 };
const CY = '#5ae0ff', AMB = '#ffb347', RD = '#ff4a3d', GR = '#7dffb0';

/* ---------- motion helpers ---------- */
const LV = (a, b, k) => [lerp(a[0], b[0], k), lerp(a[1], b[1], k), lerp(a[2], b[2], k)];
const sm = k => k * k * (3 - 2 * k);
/* handheld: a slow drift plus a tremor, amp in metres */
const hh = (t, amp, seed = 0) => [amp * (Math.sin(t * 1.3 + seed) + .5 * Math.sin(t * 3.7 + 2 + seed) + .25 * Math.sin(t * 11 + seed)), amp * (Math.sin(t * 1.1 + 4 + seed) + .5 * Math.sin(t * 4.1 + seed) + .25 * Math.sin(t * 13 + 1)), amp * .6 * Math.sin(t * 1.7 + 1 + seed)];
/* impacts: decaying shakes after each time in hits */
const kick = (t, hits, amp) => { let x = 0, y = 0; for (const h of hits) { const d = t - h; if (d < 0 || d > .8) continue; const e = amp * Math.exp(-d * 7); x += e * Math.sin(d * 71); y += e * Math.cos(d * 59); } return [x, y]; };
/* the flame's clock: slow motion as it dies and as it comes back */
function flameClock(t) {
  const ramps = [[T4.goes + .15, T4.out + .3, .3], [T4.burning, T4.burning + .7, .35]];
  let ft = t; for (const [a, b, r] of ramps) { if (t > a) ft -= (Math.min(t, b) - a) * (1 - r); }
  return ft;
}
/* burner states over the reel: [burner 1, burner 2] amplitude */
function burnerAmp(t) {
  const pulse = (x, ph) => .82 + .18 * Math.sin(x * 2.3 + ph) * Math.sin(x * 5.1);
  if (t < T4.goes) return [pulse(t, 0), pulse(t, 1)];
  if (t < T4.out + .12) { /* sputtering, in slow motion */ const ft = flameClock(t), n = Math.sin(ft * 47) * Math.sin(ft * 29 + 1) > -.2 ? 1 : .15, k = 1 - prog(t, T4.goes, T4.out + .12); const a = n * (.25 + .75 * k); return [a, a * (Math.sin(ft * 31) > 0 ? 1 : .4)]; }
  if (t < T4.two) return [0, 0];
  if (t < T4.fails) return [t > T4.two ? eOut(prog(t, T4.two, T4.two + .25)) : 0, t > T4.burners ? eOut(prog(t, T4.burners, T4.burners + .25)) : 0];
  const b1 = t < T4.fails + .25 ? 1 - prog(t, T4.fails, T4.fails + .25) : 0;
  if (t < T4.takes) return [b1, 1];
  if (t < T4.blown + .3) return [0, 1 + .4 * eOut(prog(t, T4.takes, T4.takes + .4))];
  if (t < T4.bout + .05) return [0, 1.4 * (1 - eIn(prog(t, T4.blown + .3, T4.bout + .05)))];
  if (t < T4.burning) return [0, 0];
  if (t < T4.burning + 1.2) return [0, 1.6 * eOut(prog(t, T4.burning, T4.burning + .25)) - .5 * prog(t, T4.burning + .4, T4.burning + 1.2)];
  return [pulse(t, 0) * prog(t, at4('drill'), at4('drill') + .4), pulse(t, 2)];
}

/* ---------- the shots: each returns the 3D state for time t (u = time into the shot) ---------- */
function shot4(id, t, a, b) {
  const u = t - a, k = clamp(u / Math.max(.01, b - a), 0, 1), s = { t, ft: flameClock(t), burners: burnerAmp(t), ap: 6 };
  const orbit = (r, y, ang, tgt) => [tgt[0] + Math.sin(ang) * r, y, tgt[2] + Math.cos(ang) * r];
  switch (id) {
    case 'hook': Object.assign(s, { cam: LV([17, -9, 25], [10.5, -6.5, 16], sm(k)), tgt: [0, 6.5, 0], fov: 52, focus: 22, ap: 5 }); break;
    case 'people': { const ang = lerp(.25, 1.05, sm(k)); Object.assign(s, { cam: orbit(4.4, -3.7, ang, [0, -5, 0]), tgt: [0, -4.9, 0], fov: 46, focus: 4.3, ap: 9 }); break; }
    case 'out': Object.assign(s, { cam: LV([2.8, -4.7, 2.9], [1.05, -3.45, 1.15], eOut(k)), tgt: [0, -2.05, 0], fov: lerp(46, 38, k), focus: lerp(4, 1.6, k), ap: 10, shimmer: 1.4 }); break;
    case 'silence': Object.assign(s, { cam: LV([25, -3, 31], [23, -2.4, 28.5], k), tgt: [0, 6, 0], fov: 48, focus: 30, ap: 4, glow: 0, exp: .75, fleet: .6 }); break;
    case 'noflame': Object.assign(s, { cam: LV([1.1, -3.0, 1.25], [.85, -2.85, .95], k), tgt: [0, -2.45, 0], fov: 40, focus: 1.3, ap: 12, glow: 0, exp: .9, pilot: 0, fill: 1.8 }); break;
    case 'noheat': Object.assign(s, { cam: LV([.4, -.6, .6], [.3, .4, .45], k), tgt: [0, 16, 0], fov: 70, focus: 12, ap: 3, glow: 0, exp: 1.25, pilot: 0, roll: u * .15 }); break;
    case 'drop': case 'twist': {
      const tf = t - at4('drop'), fall = 4 * tf * tf * 6;
      Object.assign(s, { cam: [2.6, -4.9, 1.7], tgt: [-.2, -40, -6], fov: 64, focus: 60, ap: 3, glow: 0, pilot: 0, groundY: -1000 + Math.min(620, fall), streaks: Math.min(.8, tf * .6), stone: [.45, -5.7 - tf * 1.1, .25], near: .05 });
      break;
    }
    case 'no': {
      const tf = T4.no - at4('drop'), fall = Math.min(620, 4 * tf * tf * 6), back = eOut(prog(t, T4.no + .1, T4.no + .5));
      Object.assign(s, { cam: LV([2.6, -4.9, 1.7], [12, -4, 16], eOut(prog(t, T4.no + .35, b))), tgt: LV([-.2, -40, -6], [0, 6, 0], eOut(prog(t, T4.no + .3, T4.no + .7))), fov: lerp(64, 52, back), focus: lerp(60, 20, back), ap: 4, glow: 0, pilot: 0,
        groundY: -1000 + fall * (1 - back), streaks: .8 * (1 - back), stone: back < .9 ? [.45, -5.7 - tf * 1.1 * (1 - back), .25] : null, ca: .006 + .05 * Math.sin(Math.PI * clamp(back, 0, 1)), smear: [0, .03 * Math.sin(Math.PI * clamp(back, 0, 1))] });
      if (t < T4.no + .1) s.ft = flameClock(T4.no);   /* the freeze */
      break;
    }
    case 'air': case 'still': case 'minutes': case 'notsec': {
      const T = t - at4('air'), cool = prog(t, at4('minutes'), at4('fall'));
      Object.assign(s, { cam: orbit(lerp(30, 24, sm(prog(t, at4('air'), at4('fall')))), lerp(2, 6, k), .5 + T * .12, [0, 9, 0]), tgt: [0, 9.5, 0], fov: 50, focus: 27, ap: 3, glow: .08, envA: .2, hot: 1, cool: 1, cooling: cool * .5, pilot: 0, burners: [0, 0], exp: 1.05, sat: .9 });
      break;
    }
    case 'fall': Object.assign(s, { cam: LV([-14, -7, 21], [-13, -6.5, 19.5], k), tgt: [0, 5, 0], fov: 50, focus: 23, ap: 5, glow: 0, pilot: 0 }); break;
    case 'sink': Object.assign(s, { cam: [11, -4 + u * .25, 19], tgt: [0, 4.5 + u * .2, 0], fov: 48, focus: 22, ap: 5, glow: 0, pilot: 0, heroY: -u * .9, groundY: -1000 }); break;
    case 'pilot': case 'already': { const ang = lerp(1.0, .55, sm(prog(t, at4('pilot'), at4('two')))); Object.assign(s, { cam: orbit(id === 'already' ? 3.0 : 3.6, -3.75, ang, [0, -4.8, .1]), tgt: [0, -4.15, .1], fov: id === 'already' ? 34 : 40, focus: id === 'already' ? 3.2 : 3.8, ap: 8, glow: 0, pilot: 1, fill: 5, exp: 1.5 }); break; }
    case 'two': case 'burners': case 'notone': {
      const T = t - at4('two'), xr = prog(t, at4('two'), at4('two') + .6);
      Object.assign(s, { cam: orbit(3.9, -1.6, -.6 + T * .16, [0, -2.8, 0]), tgt: [0, -2.7, 0], fov: 44, focus: 3.9, ap: 4, xray: xr, glow: 0, pilot: 0, exp: .9, shimmer: .5, flameI: .45 });
      if (id === 'notone') s.fov = 40;
      break;
    }
    case 'lines': Object.assign(s, { cam: LV([4.2, -3.0, 5.2], [3.6, -3.6, 4.5], sm(k)), tgt: [0, -4.0, 0], fov: 46, focus: 5.6, ap: 3, xray: 1, lines: [prog(t, a + .05, a + 1.1), prog(t, a + .35, a + 1.4)], glow: 0, pilot: 0, exp: .9 }); break;
    case 'tanks': Object.assign(s, { cam: LV([2.6, -3.6, 3.3], [2.1, -4.0, 2.7], sm(k)), tgt: [0, -5.55, 0], fov: 46, focus: 3.6, ap: 5, xray: 1, lines: [1, 1], tanks: 1, tankHi: [0, 1, 2, 3].map(i => eOut(prog(t, a + .25 + i * .18, a + .45 + i * .18))), glow: 0, pilot: 0, exp: .9 }); break;
    case 'fails': case 'takes': {
      const T = t - at4('fails');
      Object.assign(s, { cam: orbit(3.3, -1.9, .35 + T * .1, [0, -2.6, 0]), tgt: [0, -2.4, 0], fov: 44, focus: 3.3, ap: 5, xray: 1 - prog(t, at4('takes'), at4('blown')) * .6, lines: [1, 1], tanks: 1, fail: [t > T4.fails, false], glow: s.burners[1] * .7, pilot: 1, shimmer: 1.2, flameI: .55 });
      break;
    }
    case 'blown': Object.assign(s, { cam: LV([1.6, -2.9, 1.9], [1.3, -2.6, 1.5], k), tgt: [.1, -1.6, 0], fov: 46, focus: 2.2, ap: 9, bend: 1.4 * eIn(prog(t, T4.blown + .2, T4.bout)), fail: [true, false], glow: s.burners[1] * .6, pilot: 1, pilotOn: [0, 1], shimmer: 1, flameI: .4, exp: .85 }); break;
    case 'pilotl': Object.assign(s, { cam: LV([.78, -2.2, .62], [.68, -2.24, .5], sm(k)), tgt: [.42, -2.2, .08], fov: 34, focus: .62, ap: 22, glow: 0, pilot: 1, pilotOn: [0, 1], near: .02 }); break;
    case 'spark': Object.assign(s, { cam: LV([1.2, -2.75, 1.15], [1.05, -2.85, .95], sm(k)), tgt: [.62, -3.02, .35], fov: 36, focus: .75, ap: 18, glow: 0, pilot: 1, pilotOn: [0, 1], near: .02, fill: 2.5 }); break;
    case 'basket': Object.assign(s, { cam: LV([1.3, -2.9, 1.4], [3.6, -3.4, 4.5], eOut(k)), tgt: [.2, -3.6, .2], fov: 46, focus: lerp(1, 5, k), ap: 6, glow: 0, pilot: 1, pilotOn: [0, 1] }); break;
    case 'click': Object.assign(s, { cam: LV([1.15, -2.15, 1.05], [.98, -2.2, .9], k), tgt: [.36, -2.2, .05], fov: 38, focus: 1.05, ap: 14, glow: 0, pilot: 1 + .6 * Math.exp(-Math.max(0, t - T4.click - .05) * 6) * (t > T4.click ? 1 : 0), pilotOn: [0, 1], press: t > T4.click - .05 && t < T4.click + .12 ? 1 : 0, spark: t > T4.click && t < T4.click + .45 ? 1 - prog(t, T4.click, T4.click + .45) : 0, sparkAge: prog(t, T4.click, T4.click + .3) + .1, near: .02 }); break;
    case 'again': { const q = eOut(prog(t, T4.burning + .15, b)); Object.assign(s, { cam: LV([1.0, -2.25, .95], [7.5, -5.5, 10], q), tgt: LV([.3, -1.6, 0], [0, 4, 0], q), fov: lerp(40, 50, q), focus: lerp(1.2, 12, q), ap: 8, glow: eOut(prog(t, T4.burning, T4.burning + 1)), pilot: 1, shimmer: 1.5, bloom: 1.3, flash: .35 * Math.exp(-Math.max(0, t - T4.burning) * 5) * (t > T4.burning ? 1 : 0) }); break; }
    case 'drill': case 'boring': { const T = t - at4('drill'); Object.assign(s, { cam: orbit(23, -2 + T * .3, 2.4 + T * .09, [0, 7, 0]), tgt: [0, 7, 0], fov: 50, focus: 23, ap: 4, glow: .9 }); break; }
    case 'safe': case 'safe2': { const T = t - at4('safe'); Object.assign(s, { cam: LV([-6, -10, 30], [-4, -8.5, 26], sm(prog(t, at4('safe'), at4('game')))), tgt: [0, 7, 0], fov: 52, focus: 27, ap: 4, glow: .9, dawn: .25 + .6 * sm(prog(t, at4('safe'), at4('game'))) }); break; }
    default: Object.assign(s, { cam: [14, -6, 22], tgt: [0, 6, 0], fov: 50, focus: 22 });
  }
  /* handheld everywhere, harder on the danger beats */
  const hand = { out: .06, drop: .14, twist: .16, fails: .05, blown: .06, silence: .02, pilotl: .004, spark: .006, click: .006 }[id] ?? (s.fov < 40 ? .01 : .035);
  const hv = hh(t, hand, a);
  const [kx, ky] = kick(t, [T4.out + .05, T4.fails + .05, T4.bout, T4.burning + .05, T4.no], { out: .25, fails: .12, blown: .1, again: .08, no: .12 }[id] || 0);
  s.cam = [s.cam[0] + hv[0] + kx, s.cam[1] + hv[1] + ky, s.cam[2] + hv[2]];
  s.tgt = [s.tgt[0] + hv[0] * .5, s.tgt[1] + hv[1] * .5, s.tgt[2]];
  /* whip into this shot: the camera swings from a yaw offset, smeared */
  const wd = WHIP[id];
  if (wd && u < .22) {
    const w = (1 - eOut(u / .22)) * .55 * wd, dx = s.tgt[0] - s.cam[0], dz = s.tgt[2] - s.cam[2];
    s.tgt = [s.cam[0] + dx * Math.cos(w) - dz * Math.sin(w), s.tgt[1], s.cam[2] + dx * Math.sin(w) + dz * Math.cos(w)];
    s.smear = [w * .09, 0]; s.ca = .02;
  }
  /* the alert after "goes out" */
  if (t > T4.out && t < T4.silence + .2) { const p = Math.exp(-(t - T4.out) * 2.2); s.alertGrade = .55 * p * (.6 + .4 * Math.sin((t - T4.out) * 18)); s.exp = (s.exp ?? 1) * (1 - .45 * prog(t, T4.out, T4.out + .25)); }
  if (t > T4.fails && t < T4.fails + .6) s.alertGrade = .4 * (1 - prog(t, T4.fails, T4.fails + .6));
  /* the danger beats get a little more aberration */
  if (['out', 'drop', 'twist', 'fails', 'blown'].includes(id)) s.ca = Math.max(s.ca || 0, .012);
  return s;
}

/* ---------- the 2D layer: HUD, callouts, titles, captions ---------- */
const fmt0 = v => Math.round(v).toLocaleString('en-US');
function hudValues(t) {
  let alt = 1000, vs = .4, env = 99;
  if (t < 1.3) alt = 1000;
  if (t > T4.out) vs = -.2 * prog(t, T4.out, T4.drop);
  if (t > at4('drop') && t < T4.no + .5) { const tf = Math.min(t, T4.no) - at4('drop'), back = eOut(prog(t, T4.no + .1, T4.no + .5)); alt = 1000 - Math.min(620, 4 * tf * tf * 6) * (1 - back); vs = lerp(-8 * tf * 6, -.3, back); }
  if (t > T4.out) env = 99 - 4 * prog(t, T4.out, at4('pilot'));
  if (t > at4('sink')) { alt = 1000 - 20 * sm(prog(t, at4('sink'), at4('pilot'))); vs = -1.0; }
  if (t > at4('pilot')) { alt = 980; vs = -1.0 + 1.0 * prog(t, T4.burning, T4.burning + 2); }
  if (t > T4.burning) env = 95 + 4 * prog(t, T4.burning, T4.burning + 3);
  return { alt, vs, env };
}
function panel(x, y, w, h, a = 1) {
  ctx.save(); ctx.globalAlpha = a; const g = ctx.createLinearGradient(x, y, x + w, y); g.addColorStop(0, 'rgba(4,12,24,.62)'); g.addColorStop(1, 'rgba(4,12,24,.12)');
  ctx.fillStyle = g; rrect(x, y, w, h, 10); ctx.fill(); ctx.fillStyle = CY; ctx.fillRect(x, y + 10, 3, h - 20); ctx.restore();
}
function hud(t, id) {
  const show = !['hook', 'silence', 'game', 'game2', 'game3', 'end'].includes(id) ? 1 : 0;
  if (!show) return;
  const v = hudValues(t), x = 64, y = 200, danger = t > T4.out && t < at4('air') || (t > T4.fails && t < T4.burning);
  ctx.save(); panel(x, y, 360, 268, .95);
  ctx.textAlign = 'left';
  const row = (lab, val, yy, col = '#ffffff') => { ctx.font = '700 25px BC'; ctx.letterSpacing = '5px'; ctx.fillStyle = 'rgba(190,220,255,.7)'; ctx.fillText(lab, x + 26, yy); ctx.letterSpacing = '0px'; ctx.font = '800 46px Inter'; ctx.fillStyle = col; ctx.fillText(val, x + 26, yy + 46); };
  row('ALTITUDE', fmt0(v.alt) + ' m', y + 44, v.vs < -3 ? RD : '#ffffff');
  ctx.font = '700 25px BC'; ctx.letterSpacing = '5px'; ctx.fillStyle = 'rgba(190,220,255,.7)'; ctx.fillText('V/S', x + 220, y + 44); ctx.letterSpacing = '0px';
  ctx.font = '800 34px Inter'; ctx.fillStyle = v.vs < -3 ? RD : v.vs < 0 ? AMB : GR; ctx.fillText((v.vs >= 0 ? '+' : '') + v.vs.toFixed(1), x + 220, y + 88);
  row('ENVELOPE', Math.round(v.env) + '°C', y + 140, v.env < 97 ? AMB : '#ffffff');
  /* burner status: one light, or two once the reel shows two */
  const b = burnerAmp(t), two = t > at4('two');
  ctx.font = '700 25px BC'; ctx.letterSpacing = '5px'; ctx.fillStyle = 'rgba(190,220,255,.7)'; ctx.fillText(two ? 'BURNERS' : 'BURNER', x + 26, y + 236); ctx.letterSpacing = '0px';
  (two ? [0, 1] : [0]).forEach((i, j) => { const on = two ? b[i] > .2 : Math.max(b[0], b[1]) > .2; ctx.fillStyle = on ? AMB : 'rgba(255,90,70,.9)'; ctx.beginPath(); ctx.arc(x + 196 + j * 52, y + 228, 12, 0, 7); ctx.fill(); if (on) { ctx.save(); ctx.globalAlpha = .35; ctx.beginPath(); ctx.arc(x + 196 + j * 52, y + 228, 22, 0, 7); ctx.fill(); ctx.restore(); } });
  ctx.restore();
  /* the alert pill */
  if (danger && Math.sin(t * 9) > -.3) {
    const txt = t < at4('air') ? 'BURNER OUT' : t < T4.blown ? 'BURNER 1 FAIL' : 'FLAME OUT';
    ctx.save(); ctx.font = '800 30px Inter'; ctx.letterSpacing = '3px'; const w = ctx.measureText(txt).width + 50; ctx.fillStyle = 'rgba(230,40,30,.88)'; rrect(x + 380, y + 10, w, 54, 27); ctx.fill(); ctx.fillStyle = '#fff'; ctx.textAlign = 'left'; ctx.fillText(txt, x + 405, y + 48); ctx.restore();
  }
}
/* a callout: a ring on the 3D point, a leader and a label that types on */
function callout(p, text, a, t, o = {}) {
  if (!p || t < a) return;
  const k = eOut(prog(t, a, a + .35)), px = p[0] * W, py = p[1] * H, dx = o.dx ?? 140, dy = o.dy ?? -120, col = o.col || CY;
  const lx = px + dx * k, ly = py + dy * k;
  ctx.save(); ctx.strokeStyle = col; ctx.fillStyle = col; ctx.lineWidth = 3; ctx.shadowColor = col; ctx.shadowBlur = 14;
  ctx.beginPath(); ctx.arc(px, py, 16 + 10 * (1 - k), 0, 7); ctx.stroke(); ctx.beginPath(); ctx.arc(px, py, 5, 0, 7); ctx.fill();
  ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(lx, ly); ctx.lineTo(lx + (dx > 0 ? 40 : -40) * k, ly); ctx.stroke();
  const n = Math.ceil(text.length * prog(t, a + .12, a + .45)); ctx.shadowBlur = 0;
  ctx.font = '800 40px Inter'; ctx.letterSpacing = '2px'; const s = text.slice(0, n), w = ctx.measureText(text).width;
  const bx = clamp(dx > 0 ? lx + 48 * k : lx - 48 * k - w - 28, 40, 900 - w);   /* kept clear of the app's buttons on the right */ ctx.fillStyle = 'rgba(4,12,24,.72)'; rrect(bx, ly - 32, w + 28, 62, 8); ctx.fill();
  ctx.fillStyle = col; ctx.textAlign = 'left'; ctx.fillText(s, bx + 14, ly + 13); ctx.restore();
}
/* a title: heavy type that pops in; parts in {braces} are coloured */
function title(text, y, a, t, o = {}) {
  if (t < a || (o.until && t > o.until)) return;
  const k = eOut(prog(t, a, a + .18)), sc = lerp(1.18, 1, k) * (o.scale || 1), size = o.size || 110;
  ctx.save(); ctx.translate(o.x || 520, y + 90); ctx.scale(sc, sc); ctx.globalAlpha = Math.min(1, (t - a) / .06) * (o.a ?? 1);
  ctx.font = `${o.weight || 900} ${size}px Inter`; ctx.letterSpacing = `${o.track ?? -size * .03}px`; ctx.textAlign = 'left';
  const parts = text.split(/(\{[^}]+\})/).filter(Boolean).map(p => p[0] === '{' ? [p.slice(1, -1), o.col || AMB] : [p, '#ffffff']);
  const tw = parts.reduce((s, [p]) => s + ctx.measureText(p).width, 0), f = Math.min(1, 900 / tw); ctx.scale(f, f);
  let x = -tw / 2; ctx.shadowColor = 'rgba(0,0,0,.65)'; ctx.shadowBlur = 40;
  ctx.lineJoin = 'round'; ctx.strokeStyle = 'rgba(0,6,16,.6)'; ctx.lineWidth = size * .09;
  for (const [p, c] of parts) { ctx.strokeText(p, x, size * .35); ctx.fillStyle = c; ctx.fillText(p, x, size * .35); x += ctx.measureText(p).width; }
  if (o.bar) { ctx.shadowBlur = 0; ctx.fillStyle = o.col || AMB; ctx.fillRect(-tw / 2, size * .55, tw * eOut(prog(t, a + .05, a + .4)), 8); }
  ctx.restore();
}
function lightLeak(t, a, side = 1) {
  const d = t - a; if (d < 0 || d > .7) return;
  const al = Math.sin(Math.PI * d / .7) * .55, x = side > 0 ? W * (.9 - d * .6) : W * (.1 + d * .6);
  ctx.save(); ctx.globalCompositeOperation = 'screen';
  const g = ctx.createRadialGradient(x, H * .35, 0, x, H * .4, 900); g.addColorStop(0, `rgba(255,170,90,${al})`); g.addColorStop(.4, `rgba(255,80,60,${al * .5})`); g.addColorStop(1, 'rgba(255,60,40,0)');
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); ctx.restore();
}
function hookReadout(t) {
  /* the altimeter locking on: digits scramble, then settle on 1,000 m as the narrator says it */
  if (t > 2.3) return;
  const lock = W4E('1,000'), a = Math.min(1, t / .2) * (1 - prog(t, 1.9, 2.3)), R = mulberry32(Math.floor(t * 24) + 3);
  const val = t < lock ? String(Math.floor(R() * 9000) + 1000).replace(/(\d)(\d{3})$/, '$1,$2') : '1,000';
  ctx.save(); ctx.globalAlpha = a; ctx.textAlign = 'center';
  ctx.font = '700 34px BC'; ctx.letterSpacing = '14px'; ctx.fillStyle = 'rgba(190,230,255,.85)'; ctx.fillText('ALTITUDE', 540, 590);
  const p = 1 + .06 * Math.exp(-Math.max(0, t - lock) * 8) * (t > lock ? 1 : 0);
  ctx.translate(540, 760); ctx.scale(p, p); ctx.letterSpacing = '-6px'; ctx.font = '900 210px Inter'; ctx.shadowColor = 'rgba(0,0,0,.6)'; ctx.shadowBlur = 40;
  const w = ctx.measureText(val).width; ctx.fillStyle = t < lock ? 'rgba(255,255,255,.75)' : '#ffffff'; ctx.fillText(val, -40, 0);
  ctx.font = '800 90px Inter'; ctx.letterSpacing = '0px'; ctx.fillStyle = CY; ctx.fillText('m', w / 2 + 30, 0);
  ctx.restore();
  /* thin scale ticks under it */
  ctx.save(); ctx.globalAlpha = a * .7; ctx.strokeStyle = CY; ctx.lineWidth = 2; for (let i = -12; i <= 12; i++) { const x = 540 + i * 30 - ((t * 60) % 30); ctx.beginPath(); ctx.moveTo(x, 830); ctx.lineTo(x, i % 4 ? 846 : 862); ctx.stroke(); } ctx.restore();
}
/* the drill checklist */
function checklist(t, a) {
  const items = ['BURNER FAILS', 'SWITCH BURNER', 'FLAME OUT', 'RELIGHT'], x = 150, y = 700, k = eOut(prog(t, a, a + .3));
  ctx.save(); ctx.globalAlpha = k; ctx.translate((1 - k) * -60, 0);
  ctx.fillStyle = 'rgba(4,12,24,.7)'; rrect(x, y, 780, 470, 18); ctx.fill(); ctx.fillStyle = CY; ctx.fillRect(x, y + 18, 4, 434);
  const tb = at4('boring'), runs = t < tb ? 1 : 1 + Math.floor(Math.pow(Math.max(0, t - tb), 1.6) * 9);
  ctx.font = '700 30px BC'; ctx.letterSpacing = '8px'; ctx.fillStyle = 'rgba(190,230,255,.8)'; ctx.textAlign = 'left'; ctx.fillText('EMERGENCY DRILL', x + 40, y + 62);
  ctx.textAlign = 'right'; ctx.fillStyle = AMB; ctx.font = '800 38px Inter'; ctx.letterSpacing = '0px'; ctx.fillText('RUN ' + String(runs).padStart(2, '0'), x + 740, y + 64);
  ctx.textAlign = 'left';
  const cyc = t < tb ? (t - a) / 1.3 : ((t - tb) * (1.5 + (t - tb) * 2)) % 1;
  items.forEach((it, i) => {
    const yy = y + 150 + i * 82, on = t < tb ? cyc > (i + .5) / 4.6 : cyc > i / 4.4;
    ctx.font = '800 44px Inter'; ctx.fillStyle = on ? '#ffffff' : 'rgba(255,255,255,.45)'; ctx.fillText(it, x + 130, yy + 14);
    ctx.strokeStyle = on ? GR : 'rgba(255,255,255,.35)'; ctx.lineWidth = 4; rrect(x + 46, yy - 26, 52, 52, 10); ctx.stroke();
    if (on) { ctx.strokeStyle = GR; ctx.lineWidth = 8; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(x + 58, yy); ctx.lineTo(x + 70, yy + 12); ctx.lineTo(x + 90, yy - 14); ctx.stroke(); }
  });
  ctx.restore();
}
/* the captions: two or three words, the current one popping, keywords in colour */
const KEY4 = { '1,000': CY, 'out!': RD, 'silence.': RD, 'flame.': AMB, 'heat.': AMB, 'drop': RD, 'stone?': RD, 'twist.': AMB, 'no!': GR, 'hot.': AMB, 'hot': AMB, 'minutes': CY, 'seconds.': CY, 'fall.': GR, 'sink,': CY, 'slowly.': CY,
  'pilot?': CY, 'already': GR, 'two': CY, 'burners,': CY, 'one!': CY, 'fuel': CY, 'line,': CY, 'propane': CY, 'tanks.': CY, 'fails?': RD, 'over.': GR, 'blown': RD, 'out?': RD, 'pilot': CY, 'light': CY, 'spark': CY, 'lighter': CY,
  'click,': AMB, 'burning': AMB, 'again!': AMB, 'drill': CY, 'boring.': GR, 'boring': GR, 'safe.': GR, 'cool?': CY, 'yourself!': AMB, 'balloon': AMB, 'baron:': AMB, 'cappadocia.': AMB, 'free': GR };
function captions4(t) {
  if (t >= E4) return;
  const L = HOWTO4_WORDS, i = L.findIndex((w, k) => t >= w[1] - .04 && (k === L.length - 1 ? t < w[2] + .3 : t < L[k + 1][1] - .04) && t < w[2] + .5);
  if (i < 0) return;
  const chunks = []; let cur = [];
  L.forEach((w, k) => { cur.push(k); if (/[.,!?:]$/.test(w[0]) || cur.length === 3) { chunks.push(cur); cur = []; } });
  if (cur.length) chunks.push(cur);
  const c = chunks.find(ch => ch.includes(i)), size = 70, y = t >= CARD4.from - .1 && t < CARD4.to + .5 ? 1180 : 1360;
  ctx.save(); ctx.font = `900 ${size}px Inter`; ctx.letterSpacing = '-1px'; ctx.textAlign = 'left'; ctx.lineJoin = 'round';
  const words = c.map(k => L[k][0].toUpperCase()), sp = size * .28, ws = words.map(w => ctx.measureText(w).width), tot = ws.reduce((a, b) => a + b, 0) + sp * (words.length - 1), sc = Math.min(1, 800 / tot);
  ctx.translate(500, y); ctx.scale(sc, sc);
  let x = -tot / 2;
  words.forEach((w, j) => {
    const k = c[j], cur2 = k === i, key = KEY4[L[k][0].toLowerCase()], pop = cur2 ? 1 + .07 * Math.exp(-(t - L[k][1]) * 12) : 1;
    ctx.save(); ctx.translate(x + ws[j] / 2, 0); ctx.scale(pop, pop); ctx.translate(-ws[j] / 2, 0);
    ctx.shadowColor = 'rgba(0,0,0,.7)'; ctx.shadowBlur = 18; ctx.strokeStyle = 'rgba(0,0,0,.85)'; ctx.lineWidth = size * .16; ctx.strokeText(w, 0, size * .35); ctx.shadowBlur = 0;
    ctx.fillStyle = key && (cur2 || k < i) ? key : cur2 ? '#ffffff' : k < i ? '#ffffff' : 'rgba(255,255,255,.55)'; ctx.fillText(w, 0, size * .35); ctx.restore();
    x += ws[j] + sp;
  });
  ctx.restore();
}

/* ---------- the gameplay, graded to match ---------- */
async function gameShot(t, f, id, a) {
  const clipId = id === 'game' ? 'climb' : id === 'game2' ? 'flight' : 'land';
  const zoom = id === 'game' ? [[HT(a), 1.5, .8, .9], [HT(a) + 14, 1.18, .62, .55]] : id === 'game2' ? [[HT(a), 1.3, .4, .8], [HT(a) + 20, 1.12, .45, .7]] : [[HT(a), 1.2, .35, .7], [HT(a) + 18, 1.32, .32, .78]];
  await shot(clipId, f, HT(a), { start: id === 'game' ? 0 : id === 'game2' ? 20 : 8, zoom, filter: 'contrast(1.12) saturate(1.12) brightness(.92)' });
  ctx.save(); ctx.globalCompositeOperation = 'soft-light'; ctx.fillStyle = 'rgba(20,70,110,.45)'; ctx.fillRect(0, 0, W, H); ctx.restore();
  ctx.save(); const g = ctx.createRadialGradient(540, 900, 300, 540, 960, 1250); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,4,12,.6)'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); ctx.restore();
  /* thin frame corners, like the HUD */
  ctx.save(); ctx.strokeStyle = 'rgba(90,224,255,.8)'; ctx.lineWidth = 4; for (const [x, y, sx, sy] of [[60, 180, 1, 1], [1020, 180, -1, 1], [60, 1560, 1, -1], [1020, 1560, -1, -1]]) { ctx.beginPath(); ctx.moveTo(x, y + sy * 60); ctx.lineTo(x, y); ctx.lineTo(x + sx * 60, y); ctx.stroke(); } ctx.restore();
}

/* ---------- the frame ---------- */
async function scene4(t, f) {
  const [id, a, b] = seg4(t);
  if (id.startsWith('game') || id === 'end') {
    if (id === 'end') { const dd = t - E4; await shot('land', f, HT(E4), { start: 60, speed: .6, hand: 0, zoom: [[HT(E4), 1.3, .5, .5]], filter: `blur(${Math.min(14, dd * 60)}px) brightness(${1 - Math.min(.5, dd * 2)}) saturate(1.1)` }); ctx.fillStyle = 'rgba(4,12,24,.25)'; ctx.fillRect(0, 0, W, H); endCard3(t, E4 + .1); }
    else await gameShot(t, f, id, a);
    return id;
  }
  const s = shot4(id, t, a, b);
  /* a short dip to black into the silence and out of the "no" rewind */
  if (id === 'silence') s.fade = .6 * (1 - prog(t, a, a + .5)) + .2;
  const c = G3.frame(s);
  ctx.drawImage(c, 0, 0, W, H);
  return id;
}
function overlays4(t, id) {
  const A = G3.anchors || {}, ia = at4(id);
  if (id === 'hook') hookReadout(t);
  if (id === 'people') title('FULL OF {PEOPLE}.', 560, ia + .1, t, { size: 100, col: AMB });
  if (id === 'out') { title('THE BURNER', 500, ia, t, { size: 100 }); title('{GOES OUT!}', 660, T4.goes, t, { size: 130, col: RD }); }
  if (id === 'silence') { const k = prog(t, ia + .1, ia + .9); ctx.save(); ctx.globalAlpha = k * (1 - prog(t, at4('noflame') - .2, at4('noflame'))); ctx.font = '300 74px Inter'; ctx.letterSpacing = `${30 + k * 14}px`; ctx.textAlign = 'center'; ctx.fillStyle = '#e8f2ff'; ctx.fillText('SILENCE.', 560, 900); ctx.restore(); }
  if (id === 'noflame') title('NO {FLAME.}', 560, ia, t, { size: 130, col: AMB });
  if (id === 'noheat') title('NO {HEAT.}', 560, ia, t, { size: 130, col: AMB });
  if (id === 'drop') { title('DROP', 560, T4.drop - .05, t, { size: 150, col: RD }); title('LIKE A {STONE?}', 700, W4('stone') - .05, t, { size: 104, col: RD }); }
  if (id === 'twist') { title("BUT HERE'S", 560, ia, t, { size: 100 }); title('THE {TWIST.}', 690, W4('twist') - .05, t, { size: 120, col: AMB }); }
  if (id === 'no') title('{NO.}', 820, ia, t, { size: 300, col: GR });
  if (id === 'air') { title('THE AIR INSIDE', 560, ia, t, { size: 96 }); callout(A.env, 'HOT AIR', ia + .4, t, { dx: -120, dy: 260, col: AMB }); }
  if (id === 'still') title('IS STILL {HOT.}', 560, ia, t, { size: 110, col: AMB });
  if (id === 'minutes') { title('{MINUTES}', 560, T4.minutes - .05, t, { size: 140, col: CY }); timer(t, ia); }
  if (id === 'notsec') { title('NOT {SECONDS.}', 560, ia, t, { size: 120, col: CY }); timer(t, at4('minutes')); }
  if (id === 'fall') title("YOU DON'T {FALL.}", 560, ia, t, { size: 110, col: GR });
  if (id === 'sink') { title('YOU {SINK.}', 560, ia + .1, t, { size: 120, col: CY }); title('SLOWLY.', 690, W4('slowly') - .05, t, { size: 90, weight: 300, track: 18 }); chevrons(t, ia); }
  if (id === 'pilot') { title('THE {PILOT?}', 560, ia, t, { size: 120, col: CY }); lockOn(A.pilot, t, ia + .1); }
  if (id === 'already') { title('{ALREADY ON IT.}', 560, ia, t, { size: 110, col: GR }); lockOn(A.pilot, t, ia - 1, true); }
  if (id === 'two') title('EVERY PASSENGER BALLOON', 560, ia + .05, t, { size: 76 });
  if (id === 'burners' || id === 'notone') {
    title('{TWO} BURNERS', 560, ia, t, { size: 110, col: CY });
    if (id === 'notone') title('{NOT ONE!}', 690, at4('notone'), t, { size: 110, col: AMB });
    callout(A.burner1, 'BURNER 1', T4.two, t, { dx: -150, dy: 230 }); callout(A.burner2, 'BURNER 2', T4.burners, t, { dx: 150, dy: 330, col: AMB });
  }
  if (id === 'lines') { title('ITS OWN {FUEL LINE}', 560, ia, t, { size: 96, col: CY }); callout(A.lineA, 'FUEL LINE 1', ia + .6, t, { dx: -150, dy: -130 }); callout(A.lineB, 'FUEL LINE 2', ia + .9, t, { dx: 150, dy: -40, col: AMB }); }
  if (id === 'tanks') { title('{PROPANE TANKS}', 560, W4('propane') - .05, t, { size: 104, col: CY }); callout(A.tanks, 'SEVERAL TANKS', ia + .6, t, { dx: 120, dy: -170 }); }
  if (id === 'fails') { title('ONE {FAILS?}', 560, ia, t, { size: 120, col: RD }); callout(A.burner1, 'BURNER 1: OUT', T4.fails, t, { dx: -150, dy: 260, col: RD }); }
  if (id === 'takes') { title('THE OTHER', 540, ia, t, { size: 96 }); title('{TAKES OVER.}', 660, W4('takes') - .05, t, { size: 110, col: GR }); callout(A.burner2, 'BURNER 2: ON', ia + .1, t, { dx: 150, dy: 330, col: GR }); }
  if (id === 'blown') title('FLAME {BLOWN OUT?}', 560, ia, t, { size: 104, col: RD });
  if (id === 'pilotl') { title('A TINY {PILOT LIGHT}', 560, ia + .1, t, { size: 96, col: CY }); callout(A.pilotLight, 'PILOT LIGHT', T4.pilotw, t, { dx: -160, dy: 300 }); }
  if (id === 'spark') { title('A {SPARK LIGHTER}', 560, ia, t, { size: 100, col: CY }); callout(A.lighter, 'SPARK LIGHTER', T4.spark, t, { dx: -160, dy: 300, col: AMB }); }
  if (id === 'basket') { title('RIGHT IN THE {BASKET.}', 560, ia, t, { size: 96, col: AMB }); callout(A.lighter, 'SPARK LIGHTER', ia - 2, t, { dx: -160, dy: 300, col: AMB }); }
  if (id === 'click') { title('ONE {CLICK,}', 560, ia, t, { size: 130, col: AMB }); if (t > T4.click && t < T4.click + .12) { ctx.save(); ctx.fillStyle = 'rgba(190,225,255,.25)'; ctx.fillRect(0, 0, W, H); ctx.restore(); } }
  if (id === 'again') title("{IT'S BURNING AGAIN!}", 560, T4.burning + .35, t, { size: 104, col: AMB });
  if (id === 'drill' || id === 'boring') { checklist(t, at4('drill')); title('PILOTS {DRILL} THIS', 520, at4('drill'), t, { size: 90, col: CY }); if (id === 'boring') title("UNTIL IT'S {BORING.}", 1130, ia, t, { size: 80, col: GR }); }
  if (id === 'safe') title('UP THERE,', 560, ia + .1, t, { size: 110 });
  if (id === 'safe2') { title('{BORING}', 560, T4.boring2 - .05, t, { size: 150, col: GR }); title('MEANS {SAFE.}', 720, T4.safe - .05, t, { size: 120, col: GR, bar: 1 }); }
  if (id === 'game') title('KEEP YOUR {COOL?}', 520, ia + .05, t, { size: 100, col: CY });
  if (id === 'game2') title('TRY IT {YOURSELF!}', 520, ia, t, { size: 100, col: AMB });
  if (LEAK[id]) lightLeak(t, ia, id === 'air' || id === 'safe' ? -1 : 1);
  hud(t, id);
}
function timer(t, a) {
  /* a dial sweeping slowly: minutes, not seconds */
  const x = 540, y = 960, r = 150, k = eOut(prog(t, a, a + .4)), sweep = (t - a) * .25;
  ctx.save(); ctx.globalAlpha = k; ctx.strokeStyle = 'rgba(90,224,255,.35)'; ctx.lineWidth = 10; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.stroke();
  ctx.strokeStyle = CY; ctx.lineCap = 'round'; ctx.shadowColor = CY; ctx.shadowBlur = 20; ctx.beginPath(); ctx.arc(x, y, r, -Math.PI / 2, -Math.PI / 2 + sweep); ctx.stroke(); ctx.shadowBlur = 0;
  for (let i = 0; i < 60; i++) { const an = i / 60 * Math.PI * 2; ctx.strokeStyle = i % 5 ? 'rgba(255,255,255,.35)' : '#fff'; ctx.lineWidth = i % 5 ? 2 : 4; ctx.beginPath(); ctx.moveTo(x + Math.cos(an) * (r - 22), y + Math.sin(an) * (r - 22)); ctx.lineTo(x + Math.cos(an) * (r - (i % 5 ? 32 : 42)), y + Math.sin(an) * (r - (i % 5 ? 32 : 42))); ctx.stroke(); }
  ctx.font = '700 30px BC'; ctx.letterSpacing = '8px'; ctx.textAlign = 'center'; ctx.fillStyle = '#e8f2ff'; ctx.fillText('COOLING', x + 4, y + 12);
  ctx.restore();
}
function chevrons(t, a) {
  const k = prog(t, a + .2, a + .6);
  ctx.save(); ctx.globalAlpha = k; ctx.strokeStyle = CY; ctx.lineWidth = 7; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  for (let i = 0; i < 3; i++) { const ph = ((t * .8 + i / 3) % 1), y = 860 + ph * 160; ctx.globalAlpha = k * Math.sin(ph * Math.PI); ctx.beginPath(); ctx.moveTo(870, y); ctx.lineTo(910, y + 30); ctx.lineTo(950, y); ctx.stroke(); }
  ctx.restore();
}
function lockOn(p, t, a, locked) {
  if (!p || t < a) return;
  const k = locked ? 1 : eOut(prog(t, a, a + .4)), px = p[0] * W, py = p[1] * H, s = lerp(220, 90, k), col = locked ? GR : CY;
  ctx.save(); ctx.strokeStyle = col; ctx.lineWidth = 5; ctx.shadowColor = col; ctx.shadowBlur = 16;
  for (const [sx, sy] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { ctx.beginPath(); ctx.moveTo(px + sx * s, py + sy * (s - 30)); ctx.lineTo(px + sx * s, py + sy * s); ctx.lineTo(px + sx * (s - 30), py + sy * s); ctx.stroke(); }
  ctx.shadowBlur = 0; ctx.font = '800 36px Inter'; ctx.letterSpacing = '4px'; ctx.textAlign = 'left'; ctx.fillStyle = col; ctx.fillText(locked ? 'PILOT: ON IT' : 'PILOT', px - s, py - s - 18);
  ctx.restore();
}

REELS[16] = {
  frames: HT(TOT4),
  grain: .025,
  async init() { await G3.init(720, 1280); },
  async draw(f) {
    const t = f / FPS;
    const id = await scene4(t, f);
    overlays4(t, id);
    storeCard3(t, CARD4);
    captions4(t);
  },
};

/* ======================= sound (sfx.js) ======================= */
{
  const s = [], smp = (time, name, o = {}) => s.push([HT(time), 'smp', Object.assign({ f: name }, o)]);
  /* the burner's roar: a rocket's low roar under a big fire, sputtering out on "goes out" (cut on its last flicker) */
  smp(0, 'roar_jet', { g: .55, len: HT(T4.out + .12), fin: .05, fout: .08, rate: .8 }); smp(0, 'roar_fire', { g: .9, len: HT(T4.out + .12), fout: .08, loop: 1 });
  for (let k = 0; k < 6; k++) smp(T4.goes + .1 + k * .14, 'whoosh_fast', { g: .25, rate: .6 });
  smp(T4.out - .9, 'riser_dark', { g: .55 });
  smp(T4.out + .05, 'fall_sub', { g: 1.2, len: 21, fout: .4 }); smp(T4.out + .05, 'boom_wide', { g: .7, len: 18, fout: .35 });
  /* silence: only a faint wind and the basket creaking */
  smp(T4.out + .4, 'wind', { g: .22, len: HT(at4('drop') - T4.out), fin: .8, fout: .6 }); smp(T4.silence + .3, 'creak', { g: .2, off: 2.6, len: 40, fout: .3 });
  /* a low pad from the thermal view to the game, so the explainer never drops into dead air */
  s.push([HT(at4('air')), 'amb', { len: HT(at4('game') - at4('air')), g: .9 }]);
  /* the tension: a heartbeat under the "no flame / drop" beats */
  smp(at4('noflame') - .1, 'heart', { g: .7, len: HT(T4.no - at4('noflame') + .1), fout: .05 });
  smp(at4('noflame'), 'slam', { g: .5 }); smp(at4('noheat'), 'slam', { g: .5 });
  /* the imagined fall, and the record scratch and rewind on "No!" */
  smp(at4('drop'), 'whoosh_long', { g: .8 }); smp(at4('drop') + 1.2, 'pass_air', { g: .6 }); smp(W4('stone') - .1, 'crit', { g: .5 });
  smp(T4.no - .62, 'riser_snatch', { g: .6 }); smp(T4.no - .05, 'scratch', { g: .9, off: .55 }); smp(T4.no + .1, 'pass_air', { g: .5, rate: 1.4 }); smp(T4.no + .05, 'slam', { g: .8 });
  /* the cooling clock */
  for (let x = at4('minutes'); x < at4('fall') - .1; x += .5) smp(x, 'stopwatch', { g: .45 });
  s.push([HT(at4('air') + .1), 'shimmer', { g: .35 }], [HT(at4('fall') + .05), 'ding', { g: .4 }]);
  /* the explainer: the burners light one after the other, the lines, the tanks */
  smp(T4.two, 'fire_whoosh', { g: .45, off: .5 }); smp(T4.burners, 'fire_whoosh', { g: .45, off: .5 });
  smp(T4.two + .3, 'roar_fire', { g: .5, len: HT(T4.bout - T4.two), fout: .1, loop: 1 }); smp(T4.takes, 'roar_jet', { g: .45, len: HT(T4.bout - T4.takes), fout: .1, rate: .85, off: 1 });
  for (let k = 0; k < 10; k++) smp(at4('lines') + .1 + k * .12, 'typing', { g: 1.2 });
  for (let k = 0; k < 4; k++) smp(at4('tanks') + .3 + k * .18, 'typing', { g: 1.6 }); s.push([HT(at4('tanks') + .3), 'pop', { g: .5 }]);
  smp(T4.fails - .02, 'power_down', { g: .6 }); smp(T4.fails, 'crit', { g: .6 }); s.push([HT(T4.fails), 'buzz', { g: .4 }]);
  smp(T4.takes + .05, 'fire_whoosh', { g: .7 });
  smp(T4.blown, 'wind_mtn', { g: .7, len: 40, fin: .2, fout: .3 }); smp(T4.bout - .2, 'whoosh_big', { g: .7 }); smp(T4.bout, 'power_down', { g: .4 });
  /* pilot light and lighter, one click, the relight */
  s.push([HT(at4('pilotl') + .1), 'shimmer', { g: .25 }]);
  for (let k = 0; k < 6; k++) smp(at4('spark') + .15 + k * .08, 'typing', { g: 1.3 });
  smp(T4.click - .02, 'push', { g: 1.2 }); smp(T4.click + .02, 'lighter', { g: .8 });
  smp(T4.burning - 1.6, 'riser_swell', { g: .5 });
  smp(T4.burning, 'fire_whoosh', { g: 1.3 }); smp(T4.burning, 'boom_wide', { g: .9, len: 60, fout: 1 }); smp(T4.burning + .1, 'roar_jet', { g: .55, len: HT(at4('game') - T4.burning), fin: .3, fout: .8, rate: .8 });
  smp(T4.burning + .2, 'roar_fire', { g: .6, len: HT(at4('game') - T4.burning), fout: .8, loop: 1 });
  /* the drill: each tick a click, faster and faster */
  for (let x = at4('drill') + .3; x < at4('boring'); x += .32) s.push([HT(x), 'uiclick', { g: .6 }]);
  for (let x = at4('boring'), d = .25; x < at4('safe'); x += d, d *= .86) s.push([HT(x), 'uiclick', { g: .55 }]);
  smp(T4.boring2 - .05, 'slam', { g: .7 }); smp(T4.safe - .3, 'sting', { g: .7 }); s.push([HT(T4.safe), 'ding', { g: .5 }], [HT(T4.safe + .1), 'uicoin', { g: .5 }]);
  /* whooshes on the cuts, a riser into the game */
  S4.slice(1).forEach(([id, a], i) => { if (id === 'end' || id === 'silence' || id === 'noflame' || id === 'no') return; smp(a - .05, i % 2 ? 'whoosh_fast' : 'whoosh_big', { g: WHIP[id] ? .55 : .3 }); });
  smp(at4('game') - .9, 'riser_dark', { g: .45 }); smp(at4('game'), 'slam', { g: .6 });
  s.push([HT(CARD4.from), 'whoosh', { short: 1, g: .3 }], [HT(CARD4.from + .3), 'pop', { g: .5 }]);
  s.push([HT(E4 + .1), 'boom', { g: .8 }], [HT(E4 + .1), 'pop'], [HT(E4 + .1) + 3, 'shimmer', { g: .5 }], [HT(E4 + .55), 'uicoin', { g: .6 }]);
  REELS[16].sfx = s;
}
