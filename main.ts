// THE WORLD IN ONE IMAGE — Friday 4 December 2026
// A front-page infographic drawn from verified reports published on 4 Dec 2026.
// Pure Node 22 stdlib: a hand-rolled RGB canvas, a 5x7 bitmap font and a
// minimal PNG encoder. No network, no randomness, no clock: both runs write
// byte-identical output.
//
// Stories (all first reported on Friday 4 December 2026):
//  1. Kim Jong Un returns home after his first state visit to China (Reuters, Dec 4)
//  2. India's Parliament passes the women's reservation and delimitation bills
//  3. Nvidia chief Jensen Huang grilled in the US Senate
//  4. The UAE withdraws from the Quad on Sudan
//  5. The UN appeals for $2.8bn to fight hunger in the Horn of Africa
//  6. At least 38 dead in unrest in Indonesia's Papua region
// Also: a 5.5 quake in Turkey's Corum province; Gukesh draws game 7 of the
// World Chess Championship in Geneva.

import { mkdirSync, writeFileSync } from "node:fs";
import { deflateSync } from "node:zlib";

export const W = 1024;
export const H = 1024;

// ---------------------------------------------------------------------------
// 5x7 bitmap font. Each glyph is 7 rows of 5 cells; '#' is ink, '.' is blank.
// Only capitals, digits and common punctuation: all text is upper-cased first.
// ---------------------------------------------------------------------------
const GLYPHS: Record<string, string[]> = {
  A: ["01110", "10001", "10001", "11111", "10001", "10001", "10001"],
  B: ["11110", "10001", "10001", "11110", "10001", "10001", "11110"],
  C: ["01110", "10001", "10000", "10000", "10000", "10001", "01110"],
  D: ["11110", "10001", "10001", "10001", "10001", "10001", "11110"],
  E: ["11111", "10000", "10000", "11110", "10000", "10000", "11111"],
  F: ["11111", "10000", "10000", "11110", "10000", "10000", "10000"],
  G: ["01110", "10001", "10000", "10111", "10001", "10001", "01111"],
  H: ["10001", "10001", "10001", "11111", "10001", "10001", "10001"],
  I: ["01110", "00100", "00100", "00100", "00100", "00100", "01110"],
  J: ["00111", "00010", "00010", "00010", "00010", "10010", "01100"],
  K: ["10001", "10010", "10100", "11000", "10100", "10010", "10001"],
  L: ["10000", "10000", "10000", "10000", "10000", "10000", "11111"],
  M: ["10001", "11011", "10101", "10101", "10001", "10001", "10001"],
  N: ["10001", "11001", "10101", "10011", "10001", "10001", "10001"],
  O: ["01110", "10001", "10001", "10001", "10001", "10001", "01110"],
  P: ["11110", "10001", "10001", "11110", "10000", "10000", "10000"],
  Q: ["01110", "10001", "10001", "10001", "10101", "10010", "01101"],
  R: ["11110", "10001", "10001", "11110", "10100", "10010", "10001"],
  S: ["01111", "10000", "10000", "01110", "00001", "00001", "11110"],
  T: ["11111", "00100", "00100", "00100", "00100", "00100", "00100"],
  U: ["10001", "10001", "10001", "10001", "10001", "10001", "01110"],
  V: ["10001", "10001", "10001", "10001", "10001", "01010", "00100"],
  W: ["10001", "10001", "10001", "10101", "10101", "10101", "01010"],
  X: ["10001", "10001", "01010", "00100", "01010", "10001", "10001"],
  Y: ["10001", "10001", "01010", "00100", "00100", "00100", "00100"],
  Z: ["11111", "00001", "00010", "00100", "01000", "10000", "11111"],
  "0": ["01110", "10001", "10011", "10101", "11001", "10001", "01110"],
  "1": ["00100", "01100", "00100", "00100", "00100", "00100", "01110"],
  "2": ["01110", "10001", "00001", "00110", "01000", "10000", "11111"],
  "3": ["11111", "00010", "00100", "00010", "00001", "10001", "01110"],
  "4": ["00010", "00110", "01010", "10010", "11111", "00010", "00010"],
  "5": ["11111", "10000", "11110", "00001", "00001", "10001", "01110"],
  "6": ["00110", "01000", "10000", "11110", "10001", "10001", "01110"],
  "7": ["11111", "00001", "00010", "00100", "01000", "01000", "01000"],
  "8": ["01110", "10001", "10001", "01110", "10001", "10001", "01110"],
  "9": ["01110", "10001", "10001", "01111", "00001", "00010", "01100"],
  " ": ["00000", "00000", "00000", "00000", "00000", "00000", "00000"],
  ".": ["00000", "00000", "00000", "00000", "00000", "01100", "01100"],
  ",": ["00000", "00000", "00000", "00000", "01100", "00100", "01000"],
  ":": ["00000", "01100", "01100", "00000", "01100", "01100", "00000"],
  ";": ["00000", "01100", "01100", "00000", "01100", "00100", "01000"],
  "'": ["00100", "00100", "01000", "00000", "00000", "00000", "00000"],
  "-": ["00000", "00000", "00000", "01110", "00000", "00000", "00000"],
  "!": ["00100", "00100", "00100", "00100", "00100", "00000", "00100"],
  "?": ["01110", "10001", "00001", "00110", "00100", "00000", "00100"],
  "(": ["00010", "00100", "01000", "01000", "01000", "00100", "00010"],
  ")": ["01000", "00100", "00010", "00010", "00010", "00100", "01000"],
  "/": ["00001", "00010", "00010", "00100", "01000", "01000", "10000"],
  "%": ["11001", "11010", "00010", "00100", "01000", "01011", "10011"],
  $: ["00100", "01111", "10100", "01110", "00101", "11110", "00100"],
  "&": ["01100", "10010", "10100", "01000", "10101", "10010", "01101"],
  "+": ["00000", "00100", "00100", "11111", "00100", "00100", "00000"],
  "=": ["00000", "00000", "11111", "00000", "11111", "00000", "00000"],
  "•": ["00000", "00000", "01100", "01100", "01100", "00000", "00000"],
};

// ---------------------------------------------------------------------------
// Canvas: a plain RGB buffer with rect / circle / line / text primitives.
// ---------------------------------------------------------------------------
export type RGB = [number, number, number];

export class Canvas {
  readonly w: number;
  readonly h: number;
  readonly px: Buffer;
  constructor(w: number, h: number, bg: RGB) {
    this.w = w;
    this.h = h;
    this.px = Buffer.alloc(w * h * 3);
    this.fill(bg);
  }
  fill(c: RGB): void {
    for (let i = 0; i < this.px.length; i += 3) {
      this.px[i] = c[0];
      this.px[i + 1] = c[1];
      this.px[i + 2] = c[2];
    }
  }
  set(x: number, y: number, c: RGB): void {
    if (x < 0 || y < 0 || x >= this.w || y >= this.h) return;
    const i = (y * this.w + x) * 3;
    this.px[i] = c[0];
    this.px[i + 1] = c[1];
    this.px[i + 2] = c[2];
  }
  rect(x: number, y: number, w: number, h: number, c: RGB): void {
    for (let yy = y; yy < y + h; yy++) {
      for (let xx = x; xx < x + w; xx++) this.set(xx, yy, c);
    }
  }
  circle(cx: number, cy: number, r: number, c: RGB): void {
    for (let yy = cy - r; yy <= cy + r; yy++) {
      for (let xx = cx - r; xx <= cx + r; xx++) {
        const dx = xx - cx;
        const dy = yy - cy;
        if (dx * dx + dy * dy <= r * r) this.set(xx, yy, c);
      }
    }
  }
  // Bresenham line with a square brush of `thick` pixels.
  line(x0: number, y0: number, x1: number, y1: number, c: RGB, thick = 1): void {
    const dx = Math.abs(x1 - x0);
    const dy = -Math.abs(y1 - y0);
    const sx = x0 < x1 ? 1 : -1;
    const sy = y0 < y1 ? 1 : -1;
    let err = dx + dy;
    let x = x0;
    let y = y0;
    for (;;) {
      const half = Math.floor(thick / 2);
      this.rect(x - half, y - half, thick, thick, c);
      if (x === x1 && y === y1) break;
      const e2 = 2 * err;
      if (e2 >= dy) {
        err += dy;
        x += sx;
      }
      if (e2 <= dx) {
        err += dx;
        y += sy;
      }
    }
  }
  // Filled triangle (scanline fill).
  triangle(x0: number, y0: number, x1: number, y1: number, x2: number, y2: number, c: RGB): void {
    const minY = Math.min(y0, y1, y2);
    const maxY = Math.max(y0, y1, y2);
    for (let y = minY; y <= maxY; y++) {
      const xs: number[] = [];
      const edges: Array<[number, number, number, number]> = [
        [x0, y0, x1, y1],
        [x1, y1, x2, y2],
        [x2, y2, x0, y0],
      ];
      for (const [ax, ay, bx, by] of edges) {
        if ((ay <= y && by > y) || (by <= y && ay > y)) {
          xs.push(ax + ((y - ay) * (bx - ax)) / (by - ay));
        }
      }
      if (xs.length >= 2) {
        const lo = Math.ceil(Math.min(...xs));
        const hi = Math.floor(Math.max(...xs));
        for (let x = lo; x <= hi; x++) this.set(x, y, c);
      }
    }
  }
  text(str: string, x: number, y: number, scale: number, c: RGB): number {
    const s = str.toUpperCase();
    let cx = x;
    for (const ch of s) {
      const g = GLYPHS[ch] ?? GLYPHS["?"];
      for (let row = 0; row < 7; row++) {
        for (let col = 0; col < 5; col++) {
          if (g[row][col] === "1") {
            this.rect(cx + col * scale, y + row * scale, scale, scale, c);
          }
        }
      }
      cx += 6 * scale;
    }
    return cx - x;
  }
  textWidth(str: string, scale: number): number {
    return str.length * 6 * scale - scale;
  }
  // Word-wrap `str` to lines no wider than maxW px at the given scale.
  wrap(str: string, scale: number, maxW: number): string[] {
    const words = str.toUpperCase().split(" ");
    const lines: string[] = [];
    let cur = "";
    for (const w of words) {
      const trial = cur ? cur + " " + w : w;
      if (this.textWidth(trial, scale) <= maxW || !cur) {
        cur = trial;
      } else {
        lines.push(cur);
        cur = w;
      }
    }
    if (cur) lines.push(cur);
    return lines;
  }
  // Draw wrapped text, return the y just below the last line.
  paragraph(str: string, x: number, y: number, scale: number, maxW: number, c: RGB, leading?: number): number {
    const lh = 7 * scale + (leading ?? Math.max(2, scale));
    const lines = this.wrap(str, scale, maxW);
    for (const ln of lines) {
      this.text(ln, x, y, scale, c);
      y += lh;
    }
    return y;
  }
}

// ---------------------------------------------------------------------------
// Minimal deterministic PNG encoder (colour type 2, filter 0 per scanline).
// ---------------------------------------------------------------------------
const CRC_TABLE: number[] = (() => {
  const t: number[] = [];
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    t[n] = c >>> 0;
  }
  return t;
})();

function crc32(buf: Buffer): number {
  let c = 0xffffffff;
  for (let i = 0; i < buf.length; i++) c = CRC_TABLE[(c ^ buf[i]) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}

function chunk(type: string, data: Buffer): Buffer {
  const len = Buffer.alloc(4);
  len.writeUInt32BE(data.length, 0);
  const td = Buffer.concat([Buffer.from(type, "ascii"), data]);
  const crc = Buffer.alloc(4);
  crc.writeUInt32BE(crc32(td), 0);
  return Buffer.concat([len, td, crc]);
}

export function encodePNG(cv: Canvas): Buffer {
  const raw = Buffer.alloc(cv.h * (1 + cv.w * 3));
  for (let y = 0; y < cv.h; y++) {
    raw[y * (1 + cv.w * 3)] = 0;
    cv.px.copy(raw, y * (1 + cv.w * 3) + 1, y * cv.w * 3, (y + 1) * cv.w * 3);
  }
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(cv.w, 0);
  ihdr.writeUInt32BE(cv.h, 4);
  ihdr[8] = 8; // bit depth
  ihdr[9] = 2; // colour type RGB
  ihdr[10] = 0;
  ihdr[11] = 0;
  ihdr[12] = 0;
  const idat = deflateSync(raw, { level: 9 });
  return Buffer.concat([
    Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    chunk("IHDR", ihdr),
    chunk("IDAT", idat),
    chunk("IEND", Buffer.alloc(0)),
  ]);
}

// ---------------------------------------------------------------------------
// Palette and story data
// ---------------------------------------------------------------------------
const PAPER: RGB = [247, 242, 231];
const INK: RGB = [26, 42, 74];
const NAVY: RGB = [22, 34, 64];
const RED: RGB = [178, 39, 30];
const GOLD: RGB = [201, 162, 39];
const WHITE: RGB = [255, 255, 255];
const PANEL: RGB = [255, 255, 255];
const MUTED: RGB = [90, 96, 110];
const RULE: RGB = [200, 192, 172];

const STORIES = [
  {
    kicker: "ASIA  •  DIPLOMACY",
    accent: [178, 39, 30] as RGB,
    headline: "KIM GOES HOME AFTER FIRST STATE VISIT TO CHINA",
    body: "NORTH KOREA'S KIM JONG UN CROSSED HOME AT DAWN ON FRIDAY AFTER THREE DAYS IN CHINA, CALLING THE TRIP A STEP TO A NEW HIGHER STAGE IN TIES WITH XI JINPING.",
    art: "train",
  },
  {
    kicker: "INDIA  •  PARLIAMENT",
    accent: [31, 105, 68] as RGB,
    headline: "INDIA PASSES WOMEN'S RESERVATION BILLS",
    body: "PARLIAMENT PASSED THREE BILLS LINKED TO WOMEN'S RESERVATION AND DELIMITATION, CLEARING THE WAY FOR RESERVED SEATS IN LEGISLATURES.",
    art: "parliament",
  },
  {
    kicker: "USA  •  TECHNOLOGY",
    accent: [18, 110, 130] as RGB,
    headline: "NVIDIA CHIEF GRILLED IN THE US SENATE",
    body: "JENSEN HUANG FACED A PUBLIC GRILLING FROM SENATORS OVER ALLEGATIONS THAT NVIDIA CHIPS WERE DIVERTED TO CHINA.",
    art: "chip",
  },
  {
    kicker: "MIDDLE EAST  •  SUDAN",
    accent: [150, 92, 20] as RGB,
    headline: "UAE QUITS THE QUAD ON SUDAN",
    body: "THE UNITED ARAB EMIRATES LEFT THE INTERNATIONAL GROUP WORKING ON THE SUDAN CONFLICT, CITING DIFFERENCES OVER HOW TO REACH PEACE.",
    art: "sun",
  },
  {
    kicker: "AFRICA  •  AID",
    accent: [140, 60, 120] as RGB,
    headline: "UN SEEKS $2.8BN TO FIGHT HUNGER",
    body: "SECRETARY-GENERAL GUTERRES APPEALED FOR $2.8 BILLION TO TACKLE FAMINE AND MALNUTRITION IN THE HORN OF AFRICA.",
    art: "wheat",
  },
  {
    kicker: "INDONESIA  •  PAPUA",
    accent: [30, 90, 140] as RGB,
    headline: "38 DEAD IN PAPUA",
    body: "AT LEAST 38 PEOPLE DIED IN UNREST IN INDONESIA'S PAPUA REGION AS PROTESTS MARKED AN INDEPENDENCE ANNIVERSARY.",
    art: "peaks",
  },
];

// ---------------------------------------------------------------------------
// Small pictograms, drawn with the canvas primitives.
// ---------------------------------------------------------------------------
function drawArt(cv: Canvas, kind: string, x: number, y: number, s: number, c: RGB): void {
  const u = s; // unit
  if (kind === "train") {
    // A locomotive seen side-on: body, cabin, chimney, wheels, rails.
    cv.rect(x, y + 2 * u, 14 * u, 6 * u, c);
    cv.rect(x + 9 * u, y, 5 * u, 4 * u, c);
    cv.rect(x + 2 * u, y, 2 * u, 2 * u, c);
    cv.rect(x + 1 * u, y + 3 * u, 3 * u, 2 * u, PAPER);
    cv.rect(x + 6 * u, y + 3 * u, 2 * u, 2 * u, PAPER);
    cv.circle(x + 3 * u, y + 9 * u, u, c);
    cv.circle(x + 8 * u, y + 9 * u, u, c);
    cv.circle(x + 12 * u, y + 9 * u, u, c);
    cv.rect(x - u, y + 11 * u, 17 * u, u, c);
  } else if (kind === "parliament") {
    // A domed hall: steps, columns, pediment and dome.
    cv.rect(x, y + 10 * u, 16 * u, u, c);
    cv.rect(x + u, y + 9 * u, 14 * u, u, c);
    for (let i = 0; i < 5; i++) cv.rect(x + (1 + i * 3) * u, y + 4 * u, u, 5 * u, c);
    cv.triangle(x, y + 4 * u, x + 8 * u, y, x + 16 * u, y + 4 * u, c);
    cv.circle(x + 8 * u, y + u, u, c);
  } else if (kind === "chip") {
    // A microchip: square body, inner die, pins on four sides.
    cv.rect(x + 2 * u, y + 2 * u, 10 * u, 10 * u, c);
    cv.rect(x + 5 * u, y + 5 * u, 4 * u, 4 * u, PAPER);
    cv.rect(x + 6 * u, y + 6 * u, 2 * u, 2 * u, c);
    for (let i = 0; i < 4; i++) {
      cv.rect(x + (3 + i * 3) * u, y, u, 2 * u, c);
      cv.rect(x + (3 + i * 3) * u, y + 12 * u, u, 2 * u, c);
      cv.rect(x, y + (3 + i * 3) * u, 2 * u, u, c);
      cv.rect(x + 12 * u, y + (3 + i * 3) * u, 2 * u, u, c);
    }
  } else if (kind === "sun") {
    // Sun over dunes: disc, rays, two dune curves as stacked triangles.
    cv.circle(x + 7 * u, y + 5 * u, 3 * u, c);
    for (let i = 0; i < 8; i++) {
      const a = (i * Math.PI) / 4;
      const x0 = x + 7 * u + Math.round(Math.cos(a) * 4 * u);
      const y0 = y + 5 * u + Math.round(Math.sin(a) * 4 * u);
      const x1 = x + 7 * u + Math.round(Math.cos(a) * 6 * u);
      const y1 = y + 5 * u + Math.round(Math.sin(a) * 6 * u);
      cv.line(x0, y0, x1, y1, c, Math.max(1, Math.floor(u / 2)));
    }
    cv.triangle(x, y + 13 * u, x + 7 * u, y + 9 * u, x + 14 * u, y + 13 * u, c);
  } else if (kind === "wheat") {
    // A wheat stalk: stem with paired grains.
    cv.line(x + 7 * u, y + 13 * u, x + 7 * u, y + u, c, Math.max(1, Math.floor(u / 2)));
    for (let i = 0; i < 5; i++) {
      const gy = y + (1 + i * 2) * u;
      cv.circle(x + 5 * u, gy, u, c);
      cv.circle(x + 9 * u, gy, u, c);
    }
    cv.circle(x + 7 * u, y, u, c);
  } else if (kind === "peaks") {
    // Mountain peaks under a small sun.
    cv.circle(x + 11 * u, y + 2 * u, u, c);
    cv.triangle(x, y + 13 * u, x + 5 * u, y + 4 * u, x + 9 * u, y + 13 * u, c);
    cv.triangle(x + 6 * u, y + 13 * u, x + 10 * u, y + 7 * u, x + 14 * u, y + 13 * u, c);
  }
}

// ---------------------------------------------------------------------------
// Layout: a front page. Masthead, one lead story, four panels, one bottom row.
// ---------------------------------------------------------------------------
function drawPage(): Canvas {
  const cv = new Canvas(W, H, PAPER);
  const M = 24; // margin
  const CW = W - 2 * M; // content width

  // Masthead band.
  cv.rect(0, 0, W, 118, NAVY);
  cv.rect(0, 118, W, 4, GOLD);
  const title = "THE WORLD IN ONE IMAGE";
  const ts = 5;
  const tw = cv.textWidth(title, ts);
  cv.text(title, Math.floor((W - tw) / 2), 22, ts, WHITE);
  const date = "FRIDAY 4 DECEMBER 2026";
  const ds = 3;
  const dw = cv.textWidth(date, ds);
  cv.text(date, Math.floor((W - dw) / 2), 76, ds, GOLD);
  cv.text("SIX STORIES", M, 76, 2, WHITE);
  const tag = "ONE DAY IN THE WORLD";
  cv.text(tag, W - M - cv.textWidth(tag, 2), 76, 2, WHITE);

  // Lead story: full-width panel.
  const lead = STORIES[0];
  const ly = 138;
  const lh = 236;
  cv.rect(M, ly, CW, lh, PANEL);
  cv.rect(M, ly, CW, 4, lead.accent);
  cv.rect(M, ly + lh - 1, CW, 1, RULE);
  const artX = M + CW - 190;
  drawArt(cv, lead.art, artX, ly + 58, 11, lead.accent);
  cv.text(lead.kicker, M + 18, ly + 20, 2, lead.accent);
  const leadHead = cv.wrap(lead.headline, 3, CW - 260);
  let y = ly + 48;
  for (const ln of leadHead) {
    cv.text(ln, M + 18, y, 3, INK);
    y += 30;
  }
  cv.paragraph(lead.body, M + 18, y + 8, 2, CW - 260, MUTED);

  // Two rows of two panels.
  const rows: Array<[number, number]> = [
    [1, 2],
    [3, 4],
  ];
  const pw = Math.floor((CW - 16) / 2);
  const ph = 196;
  let ry = ly + lh + 16;
  for (const [a, b] of rows) {
    for (const [idx, px] of [
      [a, M],
      [b, M + pw + 16],
    ]) {
      const s = STORIES[idx];
      cv.rect(px, ry, pw, ph, PANEL);
      cv.rect(px, ry, pw, 4, s.accent);
      cv.rect(px, ry + ph - 1, pw, 1, RULE);
      drawArt(cv, s.art, px + pw - 96, ry + 96, 6, s.accent);
      cv.text(s.kicker, px + 16, ry + 16, 2, s.accent);
      const head = cv.wrap(s.headline, 3, pw - 32);
      let hy = ry + 40;
      for (const ln of head.slice(0, 2)) {
        cv.text(ln, px + 16, hy, 3, INK);
        hy += 30;
      }
      cv.paragraph(s.body, px + 16, hy + 4, 2, pw - 118, MUTED);
    }
    ry += ph + 16;
  }

  // Bottom row: Papua panel (left) + "also today" ticker (right).
  const by = ry;
  const bh = 128;
  const s = STORIES[5];
  cv.rect(M, by, pw, bh, PANEL);
  cv.rect(M, by, pw, 4, s.accent);
  cv.rect(M, by + bh - 1, pw, 1, RULE);
  drawArt(cv, s.art, M + pw - 92, by + 34, 6, s.accent);
  cv.text(s.kicker, M + 16, by + 14, 2, s.accent);
  const papuaHead = cv.wrap(s.headline, 3, pw - 128);
  let py = by + 38;
  for (const ln of papuaHead.slice(0, 2)) {
    cv.text(ln, M + 16, py, 3, INK);
    py += 30;
  }
  cv.paragraph(s.body, M + 16, by + 72, 2, pw - 112, MUTED);

  const tx = M + pw + 16;
  cv.rect(tx, by, pw, bh, NAVY);
  cv.text("ALSO TODAY", tx + 16, by + 14, 2, GOLD);
  cv.paragraph(
    "5.5 QUAKE HITS TURKEY'S CORUM PROVINCE. GUKESH DRAWS GAME 7 OF THE WORLD CHESS CHAMPIONSHIP IN GENEVA.",
    tx + 16,
    by + 42,
    2,
    pw - 32,
    WHITE,
  );

  // Footer.
  const foot = "DRAWN FROM REPORTS PUBLISHED ON FRIDAY 4 DECEMBER 2026";
  cv.text(foot, Math.floor((W - cv.textWidth(foot, 2)) / 2), H - 22, 2, MUTED);
  return cv;
}

function main(): void {
  const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
  mkdirSync(outDir, { recursive: true });
  const png = encodePNG(drawPage());
  writeFileSync(`${outDir}/entry.png`, png);
}

main();
