import * as THREE from 'three';

// Procedural textile textures painted on a canvas. Stylised, not copies of any real design.
const make = (w: number, h: number, paint: (c: CanvasRenderingContext2D, w: number, h: number) => void) => {
  const cv = document.createElement('canvas');
  cv.width = w; cv.height = h;
  const c = cv.getContext('2d')!;
  paint(c, w, h);
  const t = new THREE.CanvasTexture(cv);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  return t;
};

let seed = 7;
const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;

const zari = (c: CanvasRenderingContext2D, x: number, y: number, w: number, h: number) => {
  const g = c.createLinearGradient(0, y, 0, y + h);
  g.addColorStop(0, '#8A6A1E'); g.addColorStop(0.5, '#F2D27A'); g.addColorStop(1, '#8A6A1E');
  c.fillStyle = g; c.fillRect(x, y, w, h);
};

// Pochampally-style ikat: diamond lattice whose edges are "feathered", because the yarn was dyed before weaving.
export const ikat = () => make(1024, 1536, (c, w, h) => {
  seed = 11;
  c.fillStyle = '#7A1E2C'; c.fillRect(0, 0, w, h);
  const s = 128;
  for (let y = 0; y < h + s; y += s) for (let x = 0; x < w + s; x += s) {
    const ox = (y / s) % 2 ? s / 2 : 0;
    for (let row = -s / 2; row < s / 2; row += 4) {
      const half = (s / 2 - Math.abs(row)) * 0.9;
      const jitter = (rnd() - 0.5) * 14; // the ikat blur
      c.fillStyle = '#1F2E6B';
      c.fillRect(x + ox - half + jitter, y + row, half * 2, 4);
      const inner = Math.max(0, half - 22);
      c.fillStyle = '#F1E4C8';
      c.fillRect(x + ox - inner + jitter * 0.6, y + row, inner * 2, 4);
    }
  }
  zari(c, 0, h - 110, w, 26);
  c.fillStyle = '#1F2E6B'; c.fillRect(0, h - 84, w, 84);
});

// Gadwal: plain cotton/silk body with small buttas; contrasting silk border with zari.
export const gadwalBody = () => make(1024, 1024, (c, w, h) => {
  c.fillStyle = '#E9D8B4'; c.fillRect(0, 0, w, h);
  c.fillStyle = 'rgba(120,80,40,.08)';
  for (let y = 0; y < h; y += 6) c.fillRect(0, y, w, 2);
  c.fillStyle = '#B5892E';
  for (let y = 40; y < h; y += 110) for (let x = (y / 110) % 2 ? 40 : 95; x < w; x += 110) {
    c.beginPath(); c.arc(x, y, 9, 0, Math.PI * 2); c.fill();
  }
});
export const gadwalBorder = () => make(512, 1024, (c, w, h) => {
  c.fillStyle = '#8E1630'; c.fillRect(0, 0, w, h);
  zari(c, 40, 0, 50, h); zari(c, w - 90, 0, 50, h);
  c.fillStyle = '#F2D27A';
  for (let y = 30; y < h; y += 90) { // temple-like triangles in zari
    c.beginPath(); c.moveTo(150, y + 60); c.lineTo(w / 2, y); c.lineTo(w - 150, y + 60); c.closePath(); c.fill();
  }
});

// Narayanpet: checks body with a contrast zari border.
export const narayanpet = () => make(1024, 1536, (c, w, h) => {
  c.fillStyle = '#B3122E'; c.fillRect(0, 0, w, h);
  c.fillStyle = 'rgba(20,10,40,.55)';
  for (let x = 0; x < w; x += 96) c.fillRect(x, 0, 30, h);
  for (let y = 0; y < h - 220; y += 96) c.fillRect(0, y, w, 30);
  c.fillStyle = '#2A1446'; c.fillRect(0, h - 220, w, 220);
  zari(c, 0, h - 220, w, 40); zari(c, 0, h - 90, w, 24);
  c.fillStyle = '#F2D27A';
  for (let x = 20; x < w; x += 80) c.fillRect(x, h - 160, 40, 40);
});

// Siddipet Gollabhama: cotton body; border woven with a milkmaid-with-pot figure.
const milkmaid = (c: CanvasRenderingContext2D, x: number, y: number, s: number, col: string) => {
  c.fillStyle = col;
  c.beginPath(); c.arc(x, y - 1.9 * s, 0.28 * s, 0, Math.PI * 2); c.fill();              // head
  c.beginPath(); c.ellipse(x, y - 2.45 * s, 0.32 * s, 0.22 * s, 0, 0, Math.PI * 2); c.fill(); // pot on head
  c.beginPath(); c.moveTo(x - 0.25 * s, y - 1.6 * s); c.lineTo(x + 0.25 * s, y - 1.6 * s);
  c.lineTo(x + 0.75 * s, y); c.lineTo(x - 0.75 * s, y); c.closePath(); c.fill();           // skirt
  c.fillRect(x + 0.2 * s, y - 2.4 * s, 0.1 * s, 0.8 * s);                                    // arm up to pot
  c.beginPath(); c.arc(x - 0.55 * s, y - 1.05 * s, 0.22 * s, 0, Math.PI * 2); c.fill();     // small pot at hip
};
export const gollabhama = () => make(1024, 1536, (c, w, h) => {
  c.fillStyle = '#F3EBDD'; c.fillRect(0, 0, w, h);
  c.fillStyle = 'rgba(0,0,0,.05)';
  for (let y = 0; y < h; y += 5) c.fillRect(0, y, w, 2);
  c.fillStyle = '#E07A2E';
  for (let y = 60; y < h - 420; y += 140) for (let x = (y / 140) % 2 ? 60 : 130; x < w; x += 140) c.fillRect(x, y, 14, 14);
  c.fillStyle = '#6E1B2A'; c.fillRect(0, h - 420, w, 420);
  zari(c, 0, h - 420, w, 18);
  for (let x = 90; x < w; x += 170) milkmaid(c, x, h - 70, 100, '#F3EBDD');
});

export const plainFake = () => make(512, 768, (c, w, h) => {
  c.fillStyle = '#9A3B4A'; c.fillRect(0, 0, w, h);
  c.fillStyle = '#C9A9A0';
  for (let y = 0; y < h; y += 64) for (let x = (y / 64) % 2 ? 0 : 32; x < w; x += 64) c.fillRect(x, y, 30, 30); // printed, crisp, flat
});

// Thread with tie-dye bands (ikat yarn before weaving).
export const tiedThread = (i: number) => make(64, 512, (c, w, h) => {
  c.fillStyle = '#F1E4C8'; c.fillRect(0, 0, w, h);
  const cols = ['#7A1E2C', '#1F2E6B'];
  for (let y = (i * 37) % 60; y < h; y += 120) { c.fillStyle = cols[(y / 120 + i) % 2 | 0]; c.fillRect(0, y, w, 50); }
});

// GI tag face.
export const tagFace = (title: string, sub: string) => make(512, 768, (c, w, h) => {
  c.fillStyle = '#FFD23F'; c.fillRect(0, 0, w, h);
  c.fillStyle = '#0B1020';
  c.beginPath(); c.arc(w / 2, 90, 34, 0, Math.PI * 2); c.fill();
  c.fillStyle = '#FFD23F'; c.beginPath(); c.arc(w / 2, 90, 20, 0, Math.PI * 2); c.fill();
  c.fillStyle = '#0B1020'; c.textAlign = 'center';
  c.font = '900 210px "Inter Display", Inter, sans-serif'; c.fillText('GI', w / 2, 380);
  const lines = title.split('\n');
  c.font = '800 52px "Inter Display", Inter, sans-serif';
  lines.forEach((l, i) => c.fillText(l, w / 2, 490 + i * 60));
  c.font = '600 34px Inter, sans-serif'; c.fillText(sub, w / 2, 490 + lines.length * 60 + 30);
});

// Document with seal area (registry scene).
export const docFace = () => make(512, 700, (c, w, h) => {
  c.fillStyle = '#FBF6EA'; c.fillRect(0, 0, w, h);
  c.fillStyle = '#0B1020'; c.textAlign = 'center';
  c.font = '800 40px "Inter Display", Inter, sans-serif'; c.fillText('Certificate of', w / 2, 90);
  c.fillText('Registration', w / 2, 140);
  c.fillStyle = 'rgba(11,16,32,.25)';
  for (let y = 210; y < 470; y += 36) c.fillRect(60, y, w - 120 - ((y * 7) % 90), 12);
});
