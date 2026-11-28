// One-day front page: a single picture that sums up the world news of
// Saturday 28 November 2026. Pure Node standard library, no network,
// no clock, no randomness, so every run draws the exact same pixels.

import { deflateSync } from 'node:zlib';
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const W = 1024;
const H = 1024;
const img = new Uint8Array(W * H * 3);

function rgb(r, g, b) {
  return [r, g, b];
}

function fillRect(x0, y0, w, h, c) {
  const x1 = Math.max(0, x0);
  const y1 = Math.max(0, y0);
  const x2 = Math.min(W, x0 + w);
  const y2 = Math.min(H, y0 + h);
  for (let y = y1; y < y2; y++) {
    for (let x = x1; x < x2; x++) {
      const i = (y * W + x) * 3;
      img[i] = c[0];
      img[i + 1] = c[1];
      img[i + 2] = c[2];
    }
  }
}

function setPx(x, y, c) {
  if (x < 0 || y < 0 || x >= W || y >= H) return;
  const i = (y * W + x) * 3;
  img[i] = c[0];
  img[i + 1] = c[1];
  img[i + 2] = c[2];
}

// A small 5 by 7 bitmap alphabet, drawn by hand for this page.
const GLYPHS = {
  A: ['01110', '10001', '10001', '11111', '10001', '10001', '10001'],
  B: ['11110', '10001', '10001', '11110', '10001', '10001', '11110'],
  C: ['01110', '10001', '10000', '10000', '10000', '10001', '01110'],
  D: ['11110', '10001', '10001', '10001', '10001', '10001', '11110'],
  E: ['11111', '10000', '10000', '11110', '10000', '10000', '11111'],
  F: ['11111', '10000', '10000', '11110', '10000', '10000', '10000'],
  G: ['01110', '10001', '10000', '10111', '10001', '10001', '01111'],
  H: ['10001', '10001', '10001', '11111', '10001', '10001', '10001'],
  I: ['01110', '00100', '00100', '00100', '00100', '00100', '01110'],
  J: ['00111', '00010', '00010', '00010', '00010', '10010', '01100'],
  K: ['10001', '10010', '10100', '11000', '10100', '10010', '10001'],
  L: ['10000', '10000', '10000', '10000', '10000', '10000', '11111'],
  M: ['10001', '11011', '10101', '10101', '10001', '10001', '10001'],
  N: ['10001', '11001', '10101', '10011', '10001', '10001', '10001'],
  O: ['01110', '10001', '10001', '10001', '10001', '10001', '01110'],
  P: ['11110', '10001', '10001', '11110', '10000', '10000', '10000'],
  Q: ['01110', '10001', '10001', '10001', '10101', '10010', '01101'],
  R: ['11110', '10001', '10001', '11110', '10100', '10010', '10001'],
  S: ['01111', '10000', '10000', '01110', '00001', '00001', '11110'],
  T: ['11111', '00100', '00100', '00100', '00100', '00100', '00100'],
  U: ['10001', '10001', '10001', '10001', '10001', '10001', '01110'],
  V: ['10001', '10001', '10001', '10001', '10001', '01010', '00100'],
  W: ['10001', '10001', '10001', '10101', '10101', '11011', '10001'],
  X: ['10001', '10001', '01010', '00100', '01010', '10001', '10001'],
  Y: ['10001', '10001', '01010', '00100', '00100', '00100', '00100'],
  Z: ['11111', '00001', '00010', '00100', '01000', '10000', '11111'],
  '0': ['01110', '10001', '10011', '10101', '11001', '10001', '01110'],
  '1': ['00100', '01100', '00100', '00100', '00100', '00100', '01110'],
  '2': ['01110', '10001', '00001', '00110', '01000', '10000', '11111'],
  '3': ['11111', '00010', '00100', '00010', '00001', '10001', '01110'],
  '4': ['00010', '00110', '01010', '10010', '11111', '00010', '00010'],
  '5': ['11111', '10000', '11110', '00001', '00001', '10001', '01110'],
  '6': ['00110', '01000', '10000', '11110', '10001', '10001', '01110'],
  '7': ['11111', '00001', '00010', '00100', '01000', '01000', '01000'],
  '8': ['01110', '10001', '10001', '01110', '10001', '10001', '01110'],
  '9': ['01110', '10001', '10001', '01111', '00001', '00010', '01100'],
  ' ': ['00000', '00000', '00000', '00000', '00000', '00000', '00000'],
  '.': ['00000', '00000', '00000', '00000', '00000', '01100', '01100'],
  ',': ['00000', '00000', '00000', '00000', '01100', '00100', '01000'],
  "'": ['00100', '00100', '01000', '00000', '00000', '00000', '00000'],
  '-': ['00000', '00000', '00000', '01110', '00000', '00000', '00000'],
  ':': ['00000', '01100', '01100', '00000', '01100', '01100', '00000'],
  ';': ['00000', '01100', '01100', '00000', '01100', '00100', '01000'],
  '!': ['00100', '00100', '00100', '00100', '00100', '00000', '00100'],
  '?': ['01110', '10001', '00001', '00110', '00100', '00000', '00100'],
  '%': ['11001', '11010', '00010', '00100', '01000', '01011', '10011'],
  '$': ['00100', '01111', '10100', '01110', '00101', '11110', '00100'],
  '&': ['01100', '10010', '10100', '01000', '10101', '10010', '01101'],
  '/': ['00001', '00010', '00010', '00100', '01000', '01000', '10000'],
  '(': ['00010', '00100', '01000', '01000', '01000', '00100', '00010'],
  ')': ['01000', '00100', '00010', '00010', '00010', '00100', '01000'],
  '+': ['00000', '00100', '00100', '11111', '00100', '00100', '00000'],
  '=': ['00000', '00000', '11111', '00000', '11111', '00000', '00000'],
  '*': ['00000', '10101', '01110', '10101', '00000', '00000', '00000'],
  '#': ['01010', '01010', '11111', '01010', '11111', '01010', '01010'],
};

function drawGlyph(ch, x, y, s, c) {
  const g = GLYPHS[ch];
  if (!g) return;
  for (let r = 0; r < 7; r++) {
    for (let col = 0; col < 5; col++) {
      if (g[r][col] === '1') {
        fillRect(x + col * s, y + r * s, s, s, c);
      }
    }
  }
}

function textWidth(text, s) {
  return text.length * 6 * s - s;
}

function drawText(text, x, y, s, c) {
  const upper = text.toUpperCase();
  for (let i = 0; i < upper.length; i++) {
    drawGlyph(upper[i], x + i * 6 * s, y, s, c);
  }
}

function drawCentered(text, cx, y, s, c) {
  drawText(text, cx - Math.floor(textWidth(text, s) / 2), y, s, c);
}

function wrapWords(text, maxChars) {
  const words = text.split(' ');
  const lines = [];
  let cur = '';
  for (const w of words) {
    if (cur === '') {
      cur = w;
    } else if (cur.length + 1 + w.length <= maxChars) {
      cur += ' ' + w;
    } else {
      lines.push(cur);
      cur = w;
    }
  }
  if (cur !== '') lines.push(cur);
  return lines;
}

// Map band: rough continent outlines from my own approximate
// longitude and latitude points, projected flat onto the band.
function project(lon, lat) {
  const x = 20 + ((lon + 170) / 360) * 984;
  const y = 84 + ((75 - lat) / 130) * 128;
  return [Math.round(x), Math.round(y)];
}

function fillPoly(points, c) {
  const pts = points.map((p) => project(p[0], p[1]));
  let minY = H;
  let maxY = 0;
  for (const p of pts) {
    if (p[1] < minY) minY = p[1];
    if (p[1] > maxY) maxY = p[1];
  }
  for (let y = minY; y <= maxY; y++) {
    const xs = [];
    for (let i = 0; i < pts.length; i++) {
      const a = pts[i];
      const b = pts[(i + 1) % pts.length];
      if ((a[1] <= y && b[1] > y) || (b[1] <= y && a[1] > y)) {
        const t = (y - a[1]) / (b[1] - a[1]);
        xs.push(a[0] + t * (b[0] - a[0]));
      }
    }
    xs.sort((p, q) => p - q);
    for (let k = 0; k + 1 < xs.length; k += 2) {
      const x0 = Math.max(0, Math.ceil(xs[k]));
      const x1 = Math.min(W - 1, Math.floor(xs[k + 1]));
      for (let x = x0; x <= x1; x++) setPx(x, y, c);
    }
  }
}

const PAPER = rgb(247, 243, 232);
const INK = rgb(26, 26, 26);
const NAVY = rgb(20, 36, 61);
const GOLD = rgb(201, 162, 39);
const SKY = rgb(205, 226, 238);
const LAND = rgb(63, 122, 78);
const WHITE = rgb(255, 255, 255);
const TILE = rgb(255, 255, 255);
const BORDER = rgb(150, 150, 150);
const LABEL = rgb(255, 255, 255);

const TAG_COLORS = {
  ASIA: rgb(179, 84, 30),
  EUROPE: rgb(31, 78, 121),
  MIDEAST: rgb(122, 31, 43),
  OCEANIA: rgb(46, 107, 52),
  AMERICAS: rgb(107, 79, 161),
  ECONOMY: rgb(138, 109, 0),
  MARKETS: rgb(15, 118, 110),
  ENERGY: rgb(146, 64, 14),
  HEALTH: rgb(14, 116, 144),
  AFRICA: rgb(154, 52, 18),
  WORLD: rgb(51, 65, 85),
  SCIENCE: rgb(77, 124, 15),
  TECH: rgb(29, 78, 216),
  SPORT: rgb(190, 24, 93),
};

// Thirty two stories, each rewritten in short plain wording.
const STORIES = [
  ['ASIA', 'BLAST BY AFGHAN SCHOOL KILLS 10, WOUNDS 110'],
  ['EUROPE', 'SPAIN HEADS TO SNAP VOTE AS RIGHT LEADS POLLS'],
  ['MIDEAST', 'US SHIP STRIKE BLOCKS IRAN OIL RUN IN GULF'],
  ['EUROPE', 'RUSSIA CLAIMS 1246 DRONES DOWNED IN ONE NIGHT'],
  ['ASIA', 'TAIWAN VOTE KEEPS TAIPEI WITH OPPOSITION PARTY'],
  ['OCEANIA', 'VICTORIA SWINGS RIGHT AFTER 12 YEARS OF LABOR'],
  ['ASIA', 'STRIKE ON MYANMAR WEDDING HALL KILLS ABOUT 20'],
  ['AMERICAS', 'TRIBUNAL REJECTS ARGENTINA FALKLANDS OIL PLEA'],
  ['MIDEAST', 'NETANYAHU OFFERS RIVAL FIRST TURN AS PREMIER'],
  ['MIDEAST', 'STRIKE KILLS TWO AID CLINIC GUARDS IN GAZA'],
  ['MIDEAST', 'SAUDI JETS HIT BACK AS HOUTHIS FIRE AT RIYADH'],
  ['EUROPE', 'DRONE BLAMED IN DEATH OF TWO ITALIANS IN KUWAIT'],
  ['EUROPE', 'ZELENSKY CALLS TRUMP PUTIN FRIENDSHIP STRANGE'],
  ['EUROPE', 'EU LEADERS FAIL TO AGREE SEVEN YEAR BUDGET'],
  ['ECONOMY', 'UK ENERGY BILLS TO JUMP 26 PERCENT IN JANUARY'],
  ['ECONOMY', 'AIRLINE NORSE FAILS AS FUEL COSTS SOAR'],
  ['MARKETS', 'WALL STREET REBOUNDS AS AI FEARS EASE'],
  ['ENERGY', 'OIL NEAR 91 DOLLARS AS RED SEA RAIDS TIGHTEN FLOW'],
  ['MIDEAST', 'BAGHDAD MOVES TO TAKE OVER KURD OIL EXPORTS'],
  ['HEALTH', 'UGANDA STARTS AFRICA FIRST MRNA EBOLA TRIAL'],
  ['HEALTH', 'WHO SAYS MEASLES GAINS HAVE STALLED WORLDWIDE'],
  ['AFRICA', 'KENYA CULT CHIEF GUILTY OVER 123 MORE DEATHS'],
  ['WORLD', 'UN WARNS HUNGER TO DEEPEN IN 16 COUNTRIES'],
  ['EUROPE', 'TIRANA PROTESTS TURN VIOLENT, PM TOLD TO QUIT'],
  ['AMERICAS', 'CANADA COURT KEEPS QUEBEC FAITH SYMBOL BAN'],
  ['SCIENCE', 'ANCIENT HUMAN KIN FOUND IN SOUTHERN CHINA'],
  ['AMERICAS', 'STORMS LEAVE 700,000 IN US WITHOUT POWER'],
  ['TECH', 'UK BENEFITS SYSTEM HIT BY CYBER ATTACK'],
  ['TECH', 'OPENAI SUES APPLE IN TRADE SECRETS FIGHT'],
  ['AMERICAS', 'BRAZIL PICKS BANKER TRABUCO AS FINANCE CHIEF'],
  ['SPORT', 'US WOMEN BOOK WORLD CUP WITH 8-0 WIN'],
  ['SCIENCE', 'BLACK HOLE JET SEEN IN SHARPEST DETAIL YET'],
];

function drawMap() {
  fillRect(0, 79, W, 141, SKY);
  const northAmerica = [
    [-168, 66], [-160, 70], [-150, 71], [-140, 70], [-130, 71],
    [-120, 72], [-110, 72], [-100, 74], [-90, 73], [-85, 68],
    [-80, 62], [-78, 68], [-65, 60], [-55, 52],
    [-60, 46], [-70, 42], [-75, 35], [-80, 26], [-85, 30],
    [-90, 21], [-95, 19], [-105, 20], [-110, 23], [-120, 34],
    [-125, 40], [-130, 48], [-140, 60], [-155, 58], [-165, 60],
  ];
  const southAmerica = [
    [-80, 10], [-75, 11], [-62, 10], [-52, 5], [-50, 0],
    [-44, -3], [-35, -8], [-40, -20], [-48, -27], [-58, -35],
    [-65, -45], [-70, -54], [-73, -37], [-72, -20], [-78, -5],
  ];
  const asia = [
    [30, 70], [40, 68], [55, 72], [70, 73], [90, 75],
    [110, 76], [130, 72], [160, 70], [178, 66], [170, 60],
    [162, 56], [158, 52], [142, 45], [140, 38], [130, 33],
    [122, 30], [120, 22], [108, 18], [105, 10], [100, 8],
    [95, 16], [90, 22], [80, 15], [76, 8], [72, 20],
    [66, 25], [60, 25], [52, 26], [48, 30], [44, 29],
    [36, 36], [30, 36], [28, 41], [30, 45],
  ];
  const africa = [
    [-17, 15], [-10, 31], [0, 36], [10, 37], [20, 32],
    [32, 31], [35, 28], [40, 15], [43, 11], [48, 10],
    [51, 12], [44, 0], [40, -10], [35, -18], [32, -26],
    [26, -34], [18, -35], [14, -25], [12, -18], [9, -1],
    [9, 4], [-8, 4], [-13, 8],
  ];
  const europe = [
    [-10, 36], [-9, 43], [-2, 48], [0, 50], [5, 53],
    [8, 57], [10, 59], [18, 56], [21, 55], [24, 59],
    [28, 60], [30, 70], [25, 71], [18, 69], [12, 65],
    [5, 60], [5, 58], [-5, 50], [-10, 43],
  ];
  const australia = [
    [113, -22], [114, -30], [115, -34], [124, -33], [130, -32],
    [137, -35], [140, -38], [147, -39], [150, -37], [153, -32],
    [153, -27], [150, -22], [146, -19], [142, -15], [142, -11],
    [136, -12], [132, -11], [126, -14], [122, -17], [118, -20],
  ];
  const greenland = [
    [-45, 60], [-40, 65], [-30, 68], [-22, 70], [-25, 76],
    [-40, 80], [-55, 76], [-58, 70], [-53, 64],
  ];
  const japan = [
    [130, 31], [133, 34], [137, 35], [140, 38], [141, 42],
    [143, 44], [141, 45], [139, 41], [136, 37], [132, 33],
  ];
  fillPoly(asia, LAND);
  fillPoly(northAmerica, LAND);
  fillPoly(southAmerica, LAND);
  fillPoly(africa, LAND);
  fillPoly(europe, LAND);
  fillPoly(australia, LAND);
  fillPoly(greenland, LAND);
  fillPoly(japan, LAND);
  const label = (text, lon, lat) => {
    const p = project(lon, lat);
    const lx = p[0] - Math.floor(textWidth(text, 1) / 2);
    drawText(text, lx - 1, p[1], 1, NAVY);
    drawText(text, lx + 1, p[1], 1, NAVY);
    drawText(text, lx, p[1] - 1, 1, NAVY);
    drawText(text, lx, p[1] + 1, 1, NAVY);
    drawText(text, lx, p[1], 1, LABEL);
  };
  label('NORTH AMERICA', -100, 52);
  label('SOUTH AMERICA', -60, -12);
  label('EUROPE', 14, 55);
  label('AFRICA', 20, 2);
  label('ASIA', 100, 55);
  label('AUSTRALIA', 134, -22);
}

function drawPage() {
  fillRect(0, 0, W, H, PAPER);
  fillRect(0, 0, W, 76, NAVY);
  drawCentered('THE WORLD', 512, 8, 4, WHITE);
  drawCentered('SATURDAY 28 NOVEMBER 2026', 512, 46, 2, GOLD);
  fillRect(0, 76, W, 3, GOLD);
  drawMap();
  const cols = 4;
  const rows = 8;
  const tileW = 244;
  const tileH = 90;
  const gap = 8;
  const gridX = 12;
  const gridY = 228;
  for (let i = 0; i < STORIES.length; i++) {
    const col = i % cols;
    const row = Math.floor(i / cols);
    const x = gridX + col * (tileW + gap);
    const y = gridY + row * (tileH + gap);
    const tag = STORIES[i][0];
    const head = STORIES[i][1];
    fillRect(x, y, tileW, tileH, TILE);
    fillRect(x, y, tileW, tileH, TILE);
    for (let px = x; px < x + tileW; px++) {
      setPx(px, y, BORDER);
      setPx(px, y + tileH - 1, BORDER);
    }
    for (let py = y; py < y + tileH; py++) {
      setPx(x, py, BORDER);
      setPx(x + tileW - 1, py, BORDER);
    }
    const tagColor = TAG_COLORS[tag] || TAG_COLORS.WORLD;
    fillRect(x + 1, y + 1, tileW - 2, 18, tagColor);
    drawText(tag, x + 8, y + 6, 1, WHITE);
    const lines = wrapWords(head, 19).slice(0, 3);
    for (let li = 0; li < lines.length; li++) {
      drawText(lines[li], x + 8, y + 26 + li * 16, 2, INK);
    }
  }
  drawCentered('32 STORIES FROM FIVE CONTINENTS, ALL REPORTED ON 28 NOVEMBER 2026', 512, 1006, 1, INK);
}

// Minimal PNG writer: 8 bit RGB, no filter, zlib deflate.
const CRC_TABLE = [];
for (let n = 0; n < 256; n++) {
  let c = n;
  for (let k = 0; k < 8; k++) {
    c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
  }
  CRC_TABLE[n] = c >>> 0;
}

function crc32(buf) {
  let c = 0xffffffff;
  for (let i = 0; i < buf.length; i++) {
    c = CRC_TABLE[(c ^ buf[i]) & 0xff] ^ (c >>> 8);
  }
  return (c ^ 0xffffffff) >>> 0;
}

function chunk(type, data) {
  const out = Buffer.alloc(12 + data.length);
  out.writeUInt32BE(data.length, 0);
  out.write(type, 4, 'ascii');
  data.copy(out, 8);
  out.writeUInt32BE(crc32(Buffer.concat([Buffer.from(type, 'ascii'), data])), 8 + data.length);
  return out;
}

function encodePng() {
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(W, 0);
  ihdr.writeUInt32BE(H, 4);
  ihdr[8] = 8;
  ihdr[9] = 2;
  ihdr[10] = 0;
  ihdr[11] = 0;
  ihdr[12] = 0;
  const raw = Buffer.alloc(H * (1 + W * 3));
  for (let y = 0; y < H; y++) {
    raw[y * (1 + W * 3)] = 0;
    raw.set(img.subarray(y * W * 3, (y + 1) * W * 3), y * (1 + W * 3) + 1);
  }
  const idat = deflateSync(raw, { level: 9 });
  const sig = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
  return Buffer.concat([
    sig,
    chunk('IHDR', ihdr),
    chunk('IDAT', idat),
    chunk('IEND', Buffer.alloc(0)),
  ]);
}

const outDir = process.env.MAKEFUN_OUTPUT_DIR || '/output';
drawPage();
const png = encodePng();
mkdirSync(outDir, { recursive: true });
writeFileSync(join(outDir, 'entry.png'), png);
console.log('wrote ' + join(outDir, 'entry.png') + ' (' + png.length + ' bytes, 1024x1024, 32 stories)');
