// The second Instagram profile-grid panorama (grid5.html): all five regions in one dawn scene, three posts that read
// as one picture.   NODE_PATH=$(npm root -g) node tools/marketing/reels/grid5.js <out dir>
// Writes <out>/en/1-left.png, 2-middle.png, 3-right.png (1080x1080), the same with -3x4 (1080x1440, for the 3:4
// profile grid) and preview.png / preview-3x4.png (the three posts side by side with the grid's thin gap).
const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');
const out = path.resolve(process.argv[2] || '.');
(async () => {
  const br = await chromium.launch();
  for (const lang of ['en']) {
    const p = await br.newPage({ viewport: { width: 3240, height: 1920 } });
    const errs = []; p.on('pageerror', e => errs.push(e.message));
    await p.goto('file://' + path.join(__dirname, 'grid5.html'));
    const url = await p.evaluate(l => draw(l), lang);
    const dir = path.join(out, lang); fs.mkdirSync(dir, { recursive: true });
    const full = path.join(dir, 'panorama-full.png'); fs.writeFileSync(full, Buffer.from(url.split(',')[1], 'base64'));
    const miss = await p.evaluate(() => [...MISSING]);
    console.log(lang, errs.length ? errs : 'ok', miss.length ? 'UNTRANSLATED ' + miss : '');
    await p.close();
    execFileSync('python3', ['-I', '-c', `
import sys
from PIL import Image
full, d = sys.argv[1], sys.argv[2]
im = Image.open(full).convert('RGB')
for name, y0, h in (('', 520, 1080), ('-3x4', 340, 1440)):
    gap = 4; P = Image.new('RGB', (3240 + 2 * gap, h), (250, 250, 250))
    for i, n in enumerate(('1-left', '2-middle', '3-right')):
        t = im.crop((1080 * i, y0, 1080 * (i + 1), y0 + h)); t.save(f'{d}/{n}{name}.png'); P.paste(t, ((1080 + gap) * i, 0))
    P.save(f'{d}/preview{name}.png')
`, full, dir]);
    fs.unlinkSync(full);
  }
  await br.close();
})();
