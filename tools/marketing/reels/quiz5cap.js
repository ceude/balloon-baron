// The gameplay for the five-places quiz reel (quiz5.js, REELS[17]), from the HTML prototype in English: grid6cap.js's
// harness (fake clock at sunrise, every text node and canvas fillText through the app's catalog) with scenes of its
// own: each of the five regions (Cappadocia, Albuquerque, Luxor, Bristol, the Maasai Mara) with its town at its
// fullest and its festival on (the Fiesta, the Nile ships, the Bristol festival, the Great Migration), shot clean
// (the money bar, the wind card, the side buttons and the day's cards hidden), the same in flight (the burner, vent
// and cancel buttons hidden), plus the world map, the founder's first balloon, a big fleet and the Balloon Show.
//   NODE_PATH=$(npm root -g) node tools/appstore/v2/shots.js <raw> iphone        (writes <raw>/saves.json)
//   NODE_PATH=$(npm root -g) node tools/marketing/reels/quiz5cap.js <raw> [scene…] (writes <raw>/clips/<scene>/0000.jpg…)
// PROBE=1 takes one frame per scene. It lists the texts that stayed Turkish and were on screen.
const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');
const ROOT = path.resolve(__dirname, '../../..');
const GAME = 'file://' + ROOT + '/prototype/balloon-baron.html';
const raw = path.resolve(process.argv[2] || '.'), only = process.argv.slice(3);
const saves = JSON.parse(fs.readFileSync(path.join(raw, 'saves.json'), 'utf8'));
require('child_process').execFileSync('python3', [path.join(__dirname, 'tr2en.py'), raw], { stdio: 'inherit' });
const DICT = JSON.parse(fs.readFileSync(path.join(raw, 'tr2en.json'), 'utf8'));
const FPS = 30, STEP = 1000 / FPS, PROBE = !!process.env.PROBE;
/* texts the catalog words differently (the prototype builds them itself) */
Object.assign(DICT, {
  'Kapadokya': 'Cappadocia', 'Luksor': 'Luxor', 'Kenya': 'Kenya', 'Türkiye': 'Türkiye', 'ABD': 'USA', 'Mısır': 'Egypt', 'İngiltere': 'England',
  'Kapadokya, Türkiye': 'Cappadocia, Türkiye', 'Luksor, Mısır': 'Luxor, Egypt', 'Albuquerque, ABD': 'Albuquerque, USA', 'Bristol, İngiltere': 'Bristol, England', 'Maasai Mara, Kenya': 'Maasai Mara, Kenya',
  'Dünya haritası': 'World map', 'Otomatik': 'Autopilot', 'Otomatik mod': 'Autopilot', 'Buradasın': 'You are here', 'Kilitli': 'Locked', 'Yakında': 'Soon', 'Baron': 'Baron', 'Bölgeye git': 'Go there', 'Kapat': 'Close',
  'Brülör': 'Burner', 'BRÜLÖR': 'BURNER', 'VALF': 'VENT', 'İrtifa': 'Altitude', 'Dikey': 'Vertical', 'Yakıt': 'Fuel', 'Panorama fotoğrafı': 'Panorama photo',
  'Hedef': 'Goals', 'Holding': 'Holding', 'Pazar': 'Market', 'Banka': 'Bank', 'Ekip': 'Crew', 'Filo': 'Fleet', 'Pas geç': 'Skip', 'İlerlet': 'Advance', 'Sigorta': 'Insurance', 'Bilet': 'Ticket', 'Ayarla': 'Set',
  'Balonlarının pilotu yok. Birini kendin uçur ya da pilot al.': 'No pilot for your balloons. Fly one yourself or hire a pilot.', 'SON DAKİKA': 'BREAKING NEWS', 'BALON': 'BALLOON', 'SERVİSİ': 'SHUTTLE', 'İlerliyor': 'In progress', 'Rekor projesi': 'Record project',
  'Amirali sen uçuruyorsun': 'You fly the flagship', 'Amirali pilot uçuruyor': 'A pilot flies the flagship', 'Turistlere göre': 'By tourists',
  'Hedef: sağdaki iniş alanı.': 'Goal: the landing field on the right.', 'Yer ekibinin tam yanına, 40 m içine in.': 'Land right by the ground crew, within 40 m.',
  'Bugün uçuş yasak': 'No flying today', 'Kusursuz iniş!': 'Perfect landing!', 'İniş alanının tam ortası.': 'Right in the middle of the landing field.', 'Fransa': 'France', 'Almanya': 'Germany', 'Hollanda': 'Netherlands', 'Birleşik Krallık': 'United Kingdom', 'İtalya': 'Italy', 'İspanya': 'Spain', 'Japonya': 'Japan', 'Çin': 'China', 'Kore': 'Korea', 'Rusya': 'Russia', 'Brezilya': 'Brazil',
  'HANGAR': 'HANGAR', 'EKİP': 'CREW', 'FİNANS': 'FINANCE', 'ŞİRKETLER': 'COMPANIES', 'AJANS': 'AGENCY', 'SATIŞ': 'SALES', 'OTEL': 'HOTEL', 'OTELLER': 'HOTELS',
});
Object.assign(DICT, { 'Yeşil': 'Green', 'Sarı': 'Yellow', 'Kırmızı': 'Red' });
const PAT = { 'Bilet (\\S+), (\\d+) (?:balon|balloons)': 'Ticket $1, $2 balloons', 'Bilet (.+)': 'Ticket $1', '(\\d+) koltuk': '$1 seats', '(\\d+) dışarıda': '$1 grounded',
  '(\\d+) pilot bekliyor': '$1 pilots waiting', '(\\d+) onarımda': '$1 in repair', '(\\d+) pilotu uyuyakaldı': '$1 pilot overslept', '(\\d+) yolcu sepette\\.': '$1 passengers in the basket.',
  'Amirali sen uçuruyorsun: yolcuları %25 fazla öder \\((.+)\\)\\.': 'You fly the flagship: its passengers pay 25% more ($1).', 'Pazar payın: %(\\d+)\\.': 'Your market share: $1%.', 'Pazar payın: %(\\d+)': 'Your market share: $1%',
  'Sarı bayrak −%(\\d+)': 'Yellow flag −$1%', 'Holding yatırımları \\+%(\\d+)': 'Holding investments +$1%', '(.+), gün (\\d+)': '$1, day $2', 'amiral balonundaki yolcular %25 fazla öder\\.': 'passengers in the flagship pay 25% more.', 'Bugünkü görev: ([^(]+?)( \\(\\+.+\\))?': "Today's mission: $1$2", '(\\+?[\\d.,]+) yolcu': '$1 passengers', 'Yolcu topla \\(1 balon\\)': 'Collect passengers (1 balloon)', '✓ ?Sigorta': '✓ Insurance', 'Kurucuyla uçuş:?': "Founder's flight", 'Tahmini': 'Expected', 'yolcu ·': 'passengers ·', 'Gün (\\d+) sabahına geç': 'On to the morning of day $1', 'Gün (\\d+)': 'Day $1', 'Yolcu topla \\((\\d+) balon\\)': 'Collect passengers ($1 balloons)', 'Tahmini (\\S+) yolcu · (.+)': 'Expected $1 passengers · $2',
  'Yerde rüzgâr (\\d+) km/sa': 'Surface wind $1 km/h', '(\\d+) km/sa': '$1 km/h', 'İniş alanı (.+) km': 'Landing field $1 km', 'Gün (\\d+) gecesi': 'Night of day $1',
  'Balon Şöleni · (\\d+) balon': 'Balloon Show · $1 balloons', '(.+) Holding': '$1 Holding', 'Holding kasası (.+)': 'Holding cash $1', '(\\d+)\\. gün': 'Day $1',
  'Yarın: (.+)': 'Tomorrow: $1', 'Görev başarıldı! \\+(.+)': 'Mission complete! +$1', 'Evlilik teklifi  ([\\d,.]+)/8 sn': 'Marriage proposal  $1/8 s' };

/* Turkish reels: the prototype's own words, nothing translated */
const TR = process.env.REEL_LANG === 'tr';
if (TR) { for (const k in DICT) delete DICT[k]; for (const k in PAT) delete PAT[k]; }
const COMPANY = TR ? 'Şafak Balon' : 'Daybreak Balloons';
const clean = `S.hezQ = []; S.paper = null; S.paperNext = null; S.eventDue = false; S.nextEvent = 99999; S.chapterNews = null; S.late = null; S.newPost = []; S.tutorialDone = true; S.tips = new Proxy({}, { get: () => 1 }); S.iap = Object.fromEntries(Object.keys(SHOP).map(k => [k, 1])); S.ach = Object.fromEntries(ACHS.map(a => [a[0], 1])); S.tut = { done: 1 }; S.ventTip = 1; S.selfFlights = Math.max(S.selfFlights || 0, 60); S.company = '${COMPANY}';`;
const fleet = n => `S.barons = Object.assign({}, S.barons, { cap: 120 }); S.holding = 8760000; S.bld = Object.assign({}, S.bld, { hangar: 6 }); const sz = ['M','L','M','S','L']; while (S.balloons.length < ${n}) addBalloon(sz[S.balloons.length % 5]); while (S.pilots.length < ${n}) S.pilots.push({ id: S.nextId++, name: P_NAMES[S.pilots.length % P_NAMES.length] + ' ' + pilotInitial(S.pilots.length) + '.', lvl: 2, xp: 0, trait: null }); S.cash = ${Math.round(n * 18500)}; assignPilots();`;
const green = "S.weather.flag = 'green'; const nw = newWeather; newWeather = () => { const w = nw(); w.flag = 'green'; return w; };";
const noUI = "document.getElementById('sheet').style.visibility = 'hidden';";
/* an autopilot for the flight clips (the no-ads reels): it holds the layer that blows hardest toward the landing field,
   and vents down when a descent started now would end on the field (it integrates the layer winds on the way down) */
const AP = `(() => { const uf = updateFlight;
  const predict = f => { let x = f.x, a = f.alt, vx = f.vx; while (a > 0) { const w = windBase(a); vx += (w - vx) * (1 - Math.exp(-1 / 6)); x += vx; a -= a > 50 ? 2.3 : 1.1; } return x; };
  updateFlight = dt => { const f = FL;
    if (f && !f.done) { const W = S.weather, dir = Math.sign(W.target - f.x) || 1;
      let bi = 1; for (const i of [1, 2, 3]) if (W.layers[i] * dir > W.layers[bi] * dir) bi = i;
      let goal = CENTERS[bi];
      if (!f.landing && f.alt > CENTERS[bi] - 40 && (W.target - predict(f)) * dir <= 0) f.landing = 1;
      if (f.landing) goal = -60;
      let vyg = Math.max(-2.3, Math.min(2.4, (goal - f.alt) / 25)); if (f.alt < 50 && goal < 0) vyg = Math.max(vyg, -1.1);
      setBurn(f.vy < vyg - .05 && f.heat < .98); if (f.air) setVent(f.vy > vyg + .5); }
    uf(dt); }; })();`;

/* each scene loads a company, sets the moment up and records `frames` frames (`step` game frames apart) */
const fullTown = (n, cap) => fleet(n).replace('hangar: 6', 'hangar: 8') + ` S.bld = Object.assign({}, S.bld, { mast: 3, office: 3, mine: 3 }); S.workshop = Object.assign({ day: 1 }, S.workshop || {}, { lv: 3 }); S.school = true;
  ${cap ? 'S.ownHotels = HOTELS.map(x => x.id); S.hotels = HOTELS.map(x => x.id);' : ''} S.influUntil = S.day + 6; S.guideUntil = S.day + 6; S.decorOff = [];`;
/* the festival of the region (the Fiesta, the Nile ships, Bristol's festival, the Great Migration): the sky fills */
const fest = "S.fiesta = { start: S.day, end: S.day + 3 }; S.winter = null;";
/* into a region of the world save (the Mara opens once Bristol has its baron) */
const go = r => r === 'bri' ? '' : `S.barons = Object.assign({}, S.barons, { bri: S.day }); switchRegion('${r}'); document.querySelectorAll('.travel').forEach(e => e.remove());`;
/* clean frames: no money bar, wind card, side buttons, day's cards; in flight no burner, vent or cancel button */
const CLEAN_CSS = '#hud, #sheet, #chirp, #toast, #hez, #tip, #burn, #vent, #abort, #testEnd, #tClose, .travel { visibility: hidden !important; }';
/* the prototype patched for the shots (its own drawing, with knobs): window.__skyK scales the home sky's distant
   balloons (0: an empty dawn sky, for the quiz before the reveal) and window.__noHud leaves the flight's instruments
   off (the wind layers, the altitude card, the landing-field pill, the wind tag over the envelope) */
const PATCH = `window.__skyK = window.__skyK ?? 1;
  townBackdrop = eval('(' + townBackdrop.toString().replace('n = layer ? 8 : 20', 'n = Math.round((layer ? 8 : 20) * window.__skyK)') + ')');
  townSky = eval('(' + townSky.toString().replace('list.forEach(', 'if (!window.__skyK) return out; list.forEach(') + ')');
  { let src = draw.toString(); const R = [['for (let i = 0; i < 4; i++) {\\n      const v = S.weather.layers[i]', 'for (let i = 0; i < (window.__noHud ? 0 : 4); i++) {\\n      const v = S.weather.layers[i]'],
      ['const iw = 132, ix = W - iw - 12', 'const iw = 132, ix = window.__noHud ? -9999 : W - iw - 12'], ['if (tsx > W - 20 || tsx < 20) {', 'if (!window.__noHud && (tsx > W - 20 || tsx < 20)) {'],
      ['if (f.alt > 3 && !f.done) {', 'if (!window.__noHud && f.alt > 3 && !f.done) {']];
    for (const [a, b] of R) { if (!src.includes(a)) throw new Error('patch: ' + a); src = src.replace(a, b); } draw = eval('(' + src + ')'); }`;
const SCENES = [];
for (const r of ['cap', 'abq', 'lux', 'bri', 'mara']) {
  const save = r === 'cap' ? 'cap' : 'world', pre = (r === 'cap' ? '' : go(r) + ' ') + green + fest;
  /* the town at its fullest at sunrise, the sky busy with balloons as the game draws it */
  SCENES.push({ id: 'q' + r, save, prep: pre + fullTown(r === 'cap' ? 380 : 200, r === 'cap'), frames: 60, step: 3, warm: 2600, clean: 1 });
  /* the same dawn with the sky's balloons left out (the quiz, before the answer) */
  SCENES.push({ id: 'qe' + r, save, prep: pre + fullTown(r === 'cap' ? 380 : 200, r === 'cap') + ' window.__skyK = 0;', frames: 60, step: 3, warm: 2600, clean: 1 });
  /* in flight over the region's own land, the festival's balloons around (the autopilot climbs), no instruments */
  SCENES.push({ id: 'qf' + r, save, dpr: 4, prep: pre + fullTown(60, r === 'cap') + AP + ' window.__noHud = 1;', frames: 90, step: 3, warm: 7000, clean: 1, go: () => { S.weather.mission = null; FL = null; startFlight(16); FL.mom = null; } });
}
SCENES.push(
  { id: 'qworld', save: 'world', prep: "S.barons = Object.assign({}, S.barons, { bri: S.day }); switchRegion('mara'); S.barons.mara = S.day; switchRegion('bri'); document.querySelectorAll('.travel').forEach(e => e.remove());", frames: 20, warm: 3000, go: () => showWorldMap() },
  { id: 'qearly', save: 'early', prep: green + "S.tut = { done: 1 };", frames: 60, step: 2, warm: 400, clean: 1, go: () => { TUTA = null; $('tut').hidden = true; } },
  { id: 'qtown10', save: 'cap', prep: green + fleet(10).replace('cap: 120', 'cap: 0').replace('S.holding = 8760000;', ''), frames: 45, step: 2, warm: 300, clean: 1 },
  { id: 'qtown40', save: 'cap', prep: green + fleet(40), frames: 45, step: 2, warm: 300, clean: 1 },
  { id: 'qshow', save: 'cap', noStart: true, frames: 150, step: 2, warm: 16500, clean: 1, at: { 0: () => { NIGHT.wait = 999; } },
    prep: "const sz = ['M','L','M','S','L']; while (S.balloons.length < 120) addBalloon(sz[S.balloons.length % 5]); S.bld = Object.assign({}, S.bld, { hangar: 6 }); S.showIds = S.balloons.map(b => b.id); S.showN = S.showIds.length; S.showTonight = S.day - 1;",
    go: () => startNight() },
);

(async () => {
  const br = await chromium.launch();
  const missing = new Set();
  for (const sc of SCENES) {
    if (only.length && !only.includes(sc.id)) continue;
    const dir = path.join(raw, 'clips', sc.id); fs.rmSync(dir, { recursive: true, force: true }); fs.mkdirSync(dir, { recursive: true });
    const ctxB = await br.newContext({ viewport: { width: 443, height: 960 }, deviceScaleFactor: sc.dpr || 3, hasTouch: true }); /* 1329x2880: sharp even when the reels zoom in */
    await ctxB.addInitScript(([dict, pat, TRMODE]) => {
      try { localStorage.clear(); } catch (e) {}
      const P = Object.entries(pat).map(([k, v]) => [new RegExp('^' + k + '$'), v]);
      /* catalog entries with placeholders become patterns too */
      for (const [tr, en] of Object.entries(dict)) if (/%(\d\$)?@/.test(tr)) {
        let i = 0; const re = tr.replace(/[.*+?^${}()|[\]\\]/g, '\\$&').replace(/%(\d)\\\$@|%@/g, (m, n) => '(.+?)');
        let j = 0; const out = en.replace(/%(\d)\$@|%@/g, (m, n) => '$' + (n || ++j));
        P.push([new RegExp('^' + re + '$'), out]);
      }
      window.__miss = new Set();
      const fix = v => v.replace(/Luksor/g, 'Luxor').replace(/Kapadokya/g, 'Cappadocia');
      const turkish = t => !TRMODE && /[çğıöşüÇĞİÖŞÜâ]|\b(ve|bir|gün|balon|yolcu|koltuk|bilet)\b/i.test(t);
      /* English for t, or null. Exact entries first, then patterns (whose captured pieces are translated too, as in
         "Today's mission: <mission>"), then a line of " · "-separated parts piece by piece. */
      const en = (t, depth = 0) => {
        if (dict[t] !== undefined) return fix(dict[t]);
        if (depth > 3) return null;
        for (const [re, out] of P) if (re.test(t)) return fix(t.replace(re, (m, ...g) => out.replace(/\$(\d)/g, (q, i) => { const v = g[i - 1]; if (typeof v !== 'string') return v ?? ''; const w = v.trim(); return turkish(w) ? (en(w, depth + 1) ?? v) : v; })));
        if (t.includes(' · ')) { const parts = t.split(' · ').map(x => turkish(x) ? en(x.trim(), depth + 1) : x); if (parts.every(x => x != null)) return parts.join(' · '); }
        return null;
      };
      const tl = s => {
        if (typeof s !== 'string') return s;
        const t = s.trim(); if (!t || !/[a-zçğıöşüâîû]/i.test(t)) return s;
        const e = en(t); return e != null ? s.replace(t, e) : s;
      };
      window.__tl = tl;
      /* what stays Turkish and is actually on screen: canvas text drawn this frame, and visible DOM text */
      window.__cmiss = new Set();
      const C = CanvasRenderingContext2D.prototype;
      for (const f of ['fillText', 'strokeText']) { const o = C[f]; C[f] = function (t, ...a) { const v = tl(t); if (typeof v === 'string' && turkish(v)) window.__cmiss.add(v.trim()); return o.call(this, v, ...a); }; }
      { const o = C.measureText; C.measureText = function (t, ...a) { return o.call(this, tl(t), ...a); }; }
      window.__translateDOM = () => {
        const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
        for (let n; (n = w.nextNode());) { if (n.parentNode && /SCRIPT|STYLE/.test(n.parentNode.nodeName)) continue; const v = tl(n.nodeValue); if (v !== n.nodeValue) n.nodeValue = v; }
      };
      window.__visibleMiss = () => {
        const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
        for (let n; (n = w.nextNode());) {
          const el = n.parentElement, t = n.nodeValue.trim(); if (!el || !t || !turkish(t) || /SCRIPT|STYLE/.test(el.nodeName)) continue;
          if (el.checkVisibility && !el.checkVisibility({ checkOpacity: true, checkVisibilityCSS: true })) continue;
          const r = document.createRange(); r.selectNodeContents(n); const b = r.getBoundingClientRect();
          if (b.width < 1 || b.bottom < 0 || b.top > innerHeight || b.right < 0 || b.left > innerWidth) continue;
          window.__miss.add(t);
        }
        for (const t of window.__cmiss) window.__miss.add('[canvas] ' + t); window.__cmiss.clear();
      };
    }, [DICT, PAT, TR]);
    const p = await ctxB.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message));
    await p.clock.install({ time: new Date('2026-06-01T05:30:00') }); await p.clock.pauseAt(new Date('2026-06-01T05:30:01'));
    await p.goto(GAME);
    await p.evaluate(() => { const r = window.requestAnimationFrame.bind(window); window.requestAnimationFrame = cb => r(() => cb(performance.now())); });
    await p.clock.runFor(800);
    await p.evaluate(([j, prep, clean, start, patch]) => {
      sfx = () => {}; save = () => {};
      let sd = 4242; Math.random = () => { sd = (sd * 9301 + 49297) % 233280; return sd / 233280; };
      S = JSON.parse(j); eval(clean); applyRegionTheme(); eval(patch); eval(prep || '');
      if (start) startDay();
    }, [saves[sc.save], sc.prep || '', clean, !sc.noStart, PATCH]);
    await p.clock.runFor(1300);
    await p.evaluate(css => { $('menu').hidden = true; $('hez').hidden = true; const st = document.createElement('style'); st.textContent = css; document.head.appendChild(st); }, sc.clean ? CLEAN_CSS : '#chirp { visibility: hidden !important; }');
    if (sc.go) await p.evaluate(sc.go);
    await p.clock.runFor(sc.warm);
    if (sc.until) for (let i = 0; i < 400 && !(await p.evaluate(sc.until)); i++) await p.clock.runFor(500);
    const n = PROBE ? 1 : sc.frames;
    for (let f = 0; f < n; f++) {
      if (sc.at && sc.at[f]) await p.evaluate(sc.at[f]);
      await p.evaluate(() => { $('hez').hidden = true; $('toast') && ($('toast').style.display = 'none'); __translateDOM(); });
      await p.clock.runFor(STEP * (sc.step || 1));
      await p.evaluate(() => { __translateDOM(); __visibleMiss(); });
      await p.screenshot({ path: path.join(dir, String(f).padStart(4, '0') + '.jpg'), type: 'jpeg', quality: 93 });
    }
    const miss = await p.evaluate(() => [...__miss]); miss.forEach(m => missing.add(sc.id + ': ' + m));
    console.log(sc.id, n, 'frames', errs.length ? errs : '');
    await ctxB.close();
  }
  if (missing.size) console.log('still Turkish on screen:\n' + [...missing].join('\n'));
  await br.close();
})();
