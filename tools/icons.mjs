// Custom geometric icon for fr-depot-garantie: sage ground (#345747) with warm paper document & 10% seal (#f5f3ec).
import { deflateSync, crc32 } from 'node:zlib';
import { mkdirSync, writeFileSync } from 'node:fs';

function number(n) {
  const b = Buffer.alloc(4);
  b.writeUInt32BE(n);
  return b;
}
function chunk(type, data) {
  const input = Buffer.concat([Buffer.from(type), data]);
  return Buffer.concat([number(data.length), input, number(crc32(input))]);
}

mkdirSync('icons', { recursive: true });
for (const n of [180, 192, 512]) {
  const data = Buffer.alloc((n * 3 + 1) * n);
  const pad = n * 0.22;
  const left = pad;
  const right = n - pad;
  const top = n * 0.16;
  const bottom = n * 0.84;
  const fold = n * 0.16;
  const stroke = Math.max(2, n * 0.045);

  for (let y = 0; y < n; y++) {
    for (let x = 0; x < n; x++) {
      const px = x + 0.5;
      const py = y + 0.5;
      let ink = false;

      // Document silhouette with top-right corner fold
      const inDoc = px >= left && px <= right && py >= top && py <= bottom && (px + py <= right + top + (right - left) - fold + (bottom - top) * 0.0001 ? true : true);
      const cutCorner = (px > right - fold) && (py < top + fold) && ((px - (right - fold)) + ((top + fold) - py) > fold);
      if (inDoc && !cutCorner) {
        const onBorder =
          px < left + stroke ||
          px > right - stroke ||
          py < top + stroke ||
          py > bottom - stroke ||
          (px >= right - fold - stroke && py <= top + fold + stroke &&
            Math.abs((px - (right - fold)) - (py - top)) < stroke * 0.95);
        // Three crisp lines inside the letter + small bottom-right seal circle
        const line1 = py >= top + n * 0.18 && py <= top + n * 0.22 && px >= left + n * 0.10 && px <= right - n * 0.18;
        const line2 = py >= top + n * 0.29 && py <= top + n * 0.33 && px >= left + n * 0.10 && px <= right - n * 0.12;
        const line3 = py >= top + n * 0.40 && py <= top + n * 0.44 && px >= left + n * 0.10 && px <= right - n * 0.24;
        const cx = right - n * 0.16;
        const cy = bottom - n * 0.16;
        const dist = Math.hypot(px - cx, py - cy);
        const seal = dist <= n * 0.085 && dist >= n * 0.042;
        ink = onBorder || line1 || line2 || line3 || seal;
      }

      data.writeUIntBE(ink ? 0xf5f3ec : 0x345747, y * (n * 3 + 1) + 1 + x * 3, 3);
    }
  }

  const png = Buffer.concat([
    Buffer.from('89504e470d0a1a0a', 'hex'),
    chunk('IHDR', Buffer.concat([number(n), number(n), Buffer.from([8, 2, 0, 0, 0])])),
    chunk('IDAT', deflateSync(data)),
    chunk('IEND', Buffer.alloc(0))
  ]);
  writeFileSync('icons/app-' + n + '.png', png);
}
