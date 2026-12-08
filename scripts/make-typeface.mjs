// Converts the Young Serif woff into a three.js typeface JSON (only the glyphs we need).
import opentype from 'opentype.js';
import { readFileSync, writeFileSync } from 'node:fs';

const src = 'node_modules/@fontsource/young-serif/files/young-serif-latin-400-normal.woff';
const buf = readFileSync(src);
const font = opentype.parse(buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.byteLength));
const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789 .,-·!?&\'';
const scale = 1000 / font.unitsPerEm;
const r = (v) => Math.round(v * scale);
const glyphs = {};
for (const ch of chars) {
  const g = font.charToGlyph(ch);
  if (!g) continue;
  const o = [];
  g.path.commands.forEach((c) => {
    // three's FontLoader expects y-up font units; opentype paths are y-up in font units already
    if (c.type === 'M') o.push('m', r(c.x), r(c.y));
    else if (c.type === 'L') o.push('l', r(c.x), r(c.y));
    else if (c.type === 'Q') o.push('q', r(c.x), r(c.y), r(c.x1), r(c.y1));
    else if (c.type === 'C') o.push('b', r(c.x), r(c.y), r(c.x1), r(c.y1), r(c.x2), r(c.y2));
  });
  glyphs[ch] = { ha: r(g.advanceWidth), x_min: r(g.xMin || 0), x_max: r(g.xMax || 0), o: o.join(' ') };
}
const json = {
  glyphs, familyName: 'Young Serif', ascender: r(font.ascender), descender: r(font.descender),
  underlinePosition: -100, underlineThickness: 50,
  boundingBox: { yMin: r(font.tables.head.yMin), xMin: r(font.tables.head.xMin), yMax: r(font.tables.head.yMax), xMax: r(font.tables.head.xMax) },
  resolution: 1000, original_font_information: { format: 0, fontFamily: 'Young Serif', license: 'SIL Open Font License 1.1' },
  cssFontWeight: 'normal', cssFontStyle: 'normal',
};
writeFileSync('public/fonts/young-serif.typeface.json', JSON.stringify(json));
console.log('glyphs', Object.keys(glyphs).length);
