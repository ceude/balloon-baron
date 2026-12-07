/* The reviews reel (REELS[5]) in three languages, REEL_LANG=en | tr | ja: the game's own passenger review cards fly in and
   pile up over the busy town until they fill the screen, blow away, then three lines hit over the screens they name
   (the influencer agency, the hotel deals, a rival gone bust), the challenge, and the end card in that language.
   Loaded by reviews.html after noads.js (shot, cap, endNative, CAPFONT, END_TXT).
     NODE_PATH=$(npm root -g) REEL_LANG=tr node capture.js <raw_tr> empire agency hotels bust   (Turkish screens)
     NODE_PATH=$(npm root -g) node capture.js <raw> empire agency hotels bust show               (English, also for ja)
     PAGE=reviews.html REEL_LANG=<lang> node render.js <raw or raw_tr> <out> 5
     REELS_JS=noads.js,reviews.js node sfx.js <silent dir> <out> 5
   The Japanese reel needs a Japanese font on the rendering machine (apt-get install fonts-noto-cjk: Noto Sans CJK JP).
   Its gameplay is the English capture, blurred behind the lines so no English UI text competes with the Japanese.
   The cards copy the prototype's review card (.chirp) and the app's ReviewChirpView: name, "<place>, <day N>" with the
   place from country.<code> and the day from review.day, five gold stars, two lines; the lines are the app's own
   review catalog (tools/strings/s4_reviews.py) in en, tr and ja; names stay in Latin letters, as the app shows them. */

const RV_LANG = {
  en: {
    day: d => `day ${d}`,
    places: { gb: 'United Kingdom', jp: 'Japan', es: 'Spain', kr: 'South Korea', us: 'USA', it: 'Italy', fr: 'France', de: 'Germany', br: 'Brazil', in: 'India' },
    lines: [
      'The captain literally reads the wind. I\'d fly again in a heartbeat.',
      'Sunrise, fairy chimneys and a flawless landing. The morning of my life.',
      'The pilot set us down in the middle of the field like a feather. Not even our tea spilled!',
      'Worth getting up at 4 a.m. The sky was full of hundreds of balloons.',
      'The photos came out incredible; the pilot knew all the best angles.',
      'We glided through Pigeon Valley; it felt like we could touch the rocks!',
      'A landing like that in this wind… Masterful.',
      'The pilot stopped right at 300 meters and my partner got down on one knee. The morning of my life!',
    ],
    hits: ['Partner with\ninfluencers.', 'Buy the\nhotels.', 'Crush your\nrivals.'],
    challenge: 'Can you\ndo it?',
    end: { name: 'Balloon Baron', sub: 'Cappadocia', promise: 'No ads. No energy timers.', search: 'Balloon Baron', store: 'on the App Store' },
  },
  tr: {
    day: d => `gün ${d}`,
    places: { gb: 'Birleşik Krallık', jp: 'Japonya', es: 'İspanya', kr: 'Güney Kore', us: 'ABD', it: 'İtalya', fr: 'Fransa', de: 'Almanya', br: 'Brezilya', in: 'Hindistan' },
    lines: [
      'Kaptan rüzgârı okuyor resmen. Kesinlikle tekrar uçarım.',
      'Gün doğumu, peribacaları ve kusursuz bir iniş. Hayatımın en güzel sabahıydı.',
      'Pilot bizi tarlanın tam ortasına kuş tüyü gibi indirdi. Çayımız bile dökülmedi!',
      'Sabah 4\'te kalkmaya değdi. Gökyüzü yüzlerce balonla doluydu.',
      'Fotoğraflar inanılmaz çıktı, pilot en güzel açıları biliyordu.',
      'Güvercinlik Vadisi\'nin içinden süzüldük, kayalara dokunacak gibiydik!',
      'Rüzgârlı havada bu iniş… Usta işi.',
      'Pilot tam 300 metrede durdu, sevgilim diz çöktü. Hayatımın en güzel sabahıydı!',
    ],
    hits: ['Influencer\'larla\nanlaş.', 'Otelleri\nsatın al.', 'Rakiplerini\nbatır.'],
    challenge: 'Sen yapabilir\nmisin?',
    end: { name: 'Balloon Baron', sub: 'Cappadocia', promise: 'Reklam yok. Enerji beklemesi yok.', search: 'Balloon Baron', store: 'App Store\'da' }, /* the name is the same in Turkey */
  },
  ja: {
    day: d => `${d}日目`,
    places: { gb: 'イギリス', jp: '日本', es: 'スペイン', kr: '韓国', us: 'アメリカ', it: 'イタリア', fr: 'フランス', de: 'ドイツ', br: 'ブラジル', in: 'インド' },
    lines: [
      'パイロットはまさに風を読んでいる。絶対にまた乗る。',
      '日の出、妖精の煙突、そして完璧な着陸。人生最高の朝。',
      'パイロットは野原の真ん中に羽のように降ろしてくれた。お茶すら一滴もこぼれなかった！',
      '朝4時起きの価値あり。空は何百もの気球でいっぱいだった。',
      '写真が信じられないほど綺麗。パイロットは最高のアングルを知っていた。',
      '鳩の谷を滑るように飛んだ。岩に触れそうだった！',
      'この風でこの着陸…まさに職人技。',
      'パイロットがちょうど300メートルで止まり、恋人がひざまずいた。人生最高の朝！',
    ],
    hits: ['インフルエンサーと\n組め。', 'ホテルを\n買収しろ。', 'ライバルを\n蹴散らせ。'],
    challenge: '君に\nできるか？',
    end: { name: 'バルーンバロン', sub: '気球会社経営', promise: '広告なし。スタミナ待ちもなし。', search: 'バルーンバロン', store: 'App Storeで配信中' },
  },
};
/* who wrote each card: the app's reviewers (Reviews.swift) and the day */
const RV_WHO = [['Emily', 'gb', 12], ['Kenji', 'jp', 31], ['Lucía', 'es', 47], ['Ji-woo', 'kr', 63], ['Tom', 'us', 88], ['Marco', 'it', 104], ['Chloé', 'fr', 117], ['Lukas', 'de', 131]];
/* where each card lands (centre x, top y, angle) and when (beats, faster as they pile up) */
const RV_POS = [[480, 270, -.04], [560, 425, .035], [470, 580, -.03], [570, 735, .04], [465, 890, -.035], [560, 1045, .03], [475, 1200, -.04], [550, 1355, .025]];
const RV_AT = [0, 1, 2, 3, 3.75, 4.5, 5, 5.5].map(B);
const RV_OUT = B(7.5);
const rvL = () => RV_LANG[LANG] || RV_LANG.en;
const rvFont = (w, s) => LANG === 'ja' ? `${w >= 600 ? 700 : 400} ${s}px "Noto Sans CJK JP"` : `${w} ${s}px B`;

/* lines of text that fit width w: words for en/tr, characters for ja (no line may start with 。、！？…) */
function wrapText(text, w) {
  const out = []; let cur = '';
  const units = LANG === 'ja' ? [...text] : text.split(' '), sep = LANG === 'ja' ? '' : ' ';
  for (const u of units) {
    const t = cur ? cur + sep + u : u;
    if (ctx.measureText(t).width > w && cur && !(LANG === 'ja' && /[。、！？…）]/.test(u))) { out.push(cur); cur = u; } else cur = t;
  }
  out.push(cur); return out;
}
const avatarHue = n => { let h = 0; for (const ch of n) h = (h * 31 + ch.charCodeAt(0)) % 360; return `hsl(${h},55%,52%)`; };
/* one card at the footage's scale (css px x S), top-left at (x, y) */
function reviewCard(i, x, y, w) {
  const L = rvL(), [n, pc, day] = RV_WHO[i], S = 1.95, pad = 11 * S, av = 34 * S, tw = w - pad * 2 - av - 10 * S;
  ctx.font = rvFont(400, 14 * S); ctx.letterSpacing = '0px';
  let lines = wrapText(L.lines[i], tw);
  if (lines.length > 2) { lines = lines.slice(0, 2); while (ctx.measureText(lines[1] + '…').width > tw) lines[1] = [...lines[1]].slice(0, -1).join(''); lines[1] = lines[1].trimEnd() + '…'; }
  const h = pad * 2 + 50 * S + (lines.length - 1) * 14 * 1.4 * S;
  ctx.shadowColor = 'rgba(20,10,40,.35)'; ctx.shadowBlur = 18 * S; ctx.shadowOffsetY = 5 * S;
  ctx.fillStyle = 'rgba(255,255,255,.97)'; rrect(x, y, w, h, 16 * S); ctx.fill(); ctx.shadowColor = 'transparent';
  ctx.fillStyle = avatarHue(n); ctx.beginPath(); ctx.arc(x + pad + av / 2, y + pad + av / 2, av / 2, 0, 7); ctx.fill();
  ctx.fillStyle = '#fff'; ctx.font = `800 ${15 * S}px BC`; ctx.textAlign = 'center'; ctx.fillText(n[0], x + pad + av / 2, y + pad + av / 2 + 5.5 * S);
  const x0 = x + pad + av + 10 * S; ctx.textAlign = 'left';
  ctx.font = `700 ${14 * S}px B`; ctx.fillStyle = '#2b2350'; ctx.fillText(n, x0, y + pad + 14 * S);
  const nw = ctx.measureText(n).width + 7 * S;
  ctx.font = rvFont(500, 12.5 * S); ctx.fillStyle = '#6c6488'; ctx.fillText(`${L.places[pc]}, ${L.day(day)}`, x0 + nw, y + pad + 14 * S);
  ctx.font = `400 ${13 * S}px B`; ctx.letterSpacing = `${S}px`; ctx.fillStyle = '#f0a000'; ctx.fillText('★★★★★', x0, y + pad + 32 * S); ctx.letterSpacing = '0px';
  ctx.font = rvFont(400, 14 * S); ctx.fillStyle = '#2b2350';
  lines.forEach((l, k) => ctx.fillText(l, x0, y + pad + 50 * S + k * 14 * 1.4 * S));
  return h;
}
/* the pile: each card flies in from alternating sides and lands with a bounce; at RV_OUT they all blow away */
function reviewPile(f) {
  const w = 800;
  RV_AT.forEach((a, i) => {
    if (f < a) return;
    const [cx, y, rot] = RV_POS[i], side = i % 2 ? 1 : -1, k = prog(f, a, a + 6), land = eBack(k, 1.6);
    let x = cx + side * (1 - eOut(k)) * 1100, yy = y + (1 - eOut(k)) * 120, r = rot + side * (1 - eOut(k)) * .5, s = 1 + (1 - Math.min(1, land)) * .15 + Math.max(0, land - 1) * .3;
    if (f >= RV_OUT) {
      /* blown away: outward from the centre, spinning */
      const q = eIn(prog(f, RV_OUT, RV_OUT + 7)), dir = cx < 520 ? -1 : 1;
      x += dir * q * 1300; yy += (y - 800) * q * .8 - q * 200; r += dir * q * 1.2; s *= 1 - q * .2;
    }
    ctx.save(); ctx.translate(x, yy + 90); ctx.rotate(r); ctx.scale(s, s); ctx.translate(-w / 2, -90);
    reviewCard(i, 0, 0, w);
    ctx.restore();
  });
}
/* a big outlined line slammed in (a meme caption at headline size) */
function hitLine(f, a, text, y, size) {
  if (f < a) return;
  const k = eOut(prog(f, a, a + 5)), s = lerp(2.4, 1, k) * (1 + beatPulse(f, a + B(1)) * .03);
  ctx.save(); ctx.translate(540, y); ctx.scale(s, s); ctx.rotate((1 - k) * -.07 - .02); ctx.globalAlpha = clamp((f - a) / 2, 0, 1);
  const ja = LANG === 'ja', lines = text.split('\n');
  ctx.font = ja ? `700 ${size * .82}px "Noto Sans CJK JP"` : `900 ${size}px Inter`; ctx.letterSpacing = ja ? '0px' : `${-size * .01}px`;
  const fit = Math.min(1, 820 / Math.max(...lines.map(l => ctx.measureText(l).width))); ctx.scale(fit, fit);
  ctx.textAlign = 'center'; ctx.lineJoin = 'round';
  const lh = size * (ja ? 1.08 : 1.0);
  lines.forEach((l, i) => {
    const yy = (i - (lines.length - 1) / 2) * lh + size * .35;
    ctx.strokeStyle = '#000'; ctx.lineWidth = size * .17; ctx.strokeText(l, 0, yy);
    ctx.fillStyle = '#fff'; ctx.fillText(l, 0, yy);
  });
  ctx.restore();
}

/* ======================= 5. Reviews pile up, then: influencers, hotels, rivals ======================= */
REELS[5] = {
  frames: B(27),
  async draw(f) {
    const L = rvL(), ja = LANG === 'ja', blur = ja ? 'blur(9px) brightness(.62) saturate(1.15)' : null;
    CAPFONT = ja ? '"Noto Sans CJK JP", Inter' : 'Inter'; END_TXT = L.end;
    const [sx, sy] = shakeAt(f, [B(8), B(11), B(14), B(17)], 14);
    ctx.save(); ctx.translate(sx, sy);
    if (f < B(8)) {
      /* the busy town, dimmed, and the cards piling up */
      await shot('empire', f, 0, { speed: .8, zoom: [[0, 1.45, .5, .42], [B(6), 1.55, .5, .42]], filter: 'brightness(.62) saturate(1.1)' }); /* the town only: the bottom sheet's text stays out of frame */
      reviewPile(f);
    } else if (f < B(17)) {
      const segs = [[B(8), 'agency', L.hits[0], [[B(8), 1.25, .5, .45], [B(9.5), 1.45, .3, .45]]],
        [B(11), 'hotels', L.hits[1], [[B(11), 1.2, .5, .35], [B(12.5), 1.45, .75, .45]]],
        [B(14), 'bust', L.hits[2], [[B(14), 1.25, .5, .3], [B(15.5), 1.4, .5, .38]]]];
      const [f0, id, text, zoom] = segs.filter(s => f >= s[0]).pop();
      await shot(id, f, f0, { zoom, filter: blur || 'brightness(.6)' });
      blink(f, f0);
      hitLine(f, f0, text, 560, 150);
    } else if (f < B(19)) {
      await shot('show', f, B(17), { start: 40, zoom: [[B(17), 1.3, .5, .5], [B(17) + 5, 1.1, .5, .5]], filter: 'brightness(1.1) saturate(1.2)' });
      blink(f, B(17));
      hitLine(f, B(17), L.challenge, 760, 170);
    } else {
      await endNative(f, B(19), {});
    }
    ctx.restore();
  },
};
REELS[5].grain = .025;

/* ======================= sound (sfx.js) ======================= */
REELS[5].sfx = [
  ...RV_AT.flatMap((a, i) => [[a, 'whoosh', { short: 1, g: .45 }], [a + 5, i % 2 ? 'pop' : 'ding', { g: .6 + i * .05, p: 1 + i * .06 }], [a + 5, 'kick', { g: .35 + i * .06 }]]),
  [B(6), 'riser', { len: B(1.5) }],                                                               /* the pile at full */
  [RV_OUT, 'whoosh', { g: 1 }], [RV_OUT, 'glitch', { len: 5, g: .5 }],                            /* blown away */
  [B(8), 'boom', { g: 1.2 }], [B(8), 'notif'],                                                    /* influencers */
  [B(11), 'boom', { g: 1.15 }], [B(11), 'kaching'],                                               /* hotels */
  [B(14), 'boom', { g: 1.2 }], [B(14), 'scratch', { g: .6 }], [B(14) + 6, 'bwomp', { g: .5 }],   /* rivals */
  ...[9, 10, 12, 13, 15, 16].map(b => [B(b), 'clap', { g: .45 }]),
  [B(16), 'riser', { len: B(1) }], [B(17), 'boom', { g: 1.3 }], [B(17), 'shimmer'],               /* the challenge */
  ...endNoAds(B(19)),
];
