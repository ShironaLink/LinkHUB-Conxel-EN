'use strict';

const fs = require('node:fs');
const { gzipSync, gunzipSync } = require('node:zlib');
const { createHash } = require('node:crypto');

const sha = bytes => createHash('sha256').update(bytes).digest('hex');
const format = 'dokodoko-concept-rgba-v1';

function readConxel(dir) {
  const read = name => fs.readFileSync(dir + '/' + name);
  const manifest = JSON.parse(read('manifest.json').toString('utf8'));
  const { width: W, height: H, appearance: a } = manifest;
  if (manifest.version !== 1 || manifest.format !== format ||
      ![W, H].every(n => Number.isSafeInteger(n) && n > 0) ||
      manifest.layers.length > 256) throw Error('Invalid Conxel manifest');
  const packed = read('appearance.bin.gz');
  const raw = gunzipSync(packed);
  const owner = gunzipSync(read('owner.u8.gz'));
  if (raw.length !== a.rawBytes || sha(raw) !== a.rawSHA256 ||
      packed.length !== a.packedBytes || sha(packed) !== a.sha256 ||
      owner.length !== W * H) throw Error('Invalid appearance or owner data');

  const layers = manifest.layers.map(meta => {
    const { x, y, width, height, offset, count } = meta;
    if (![offset, count].every(n => Number.isSafeInteger(n) && n >= 0) ||
        offset + count > raw.length / 4 ||
        (count && (![x, y, width, height].every(n => Number.isSafeInteger(n) && n >= 0) ||
          count !== width * height || x + width > W || y + height > H))) {
      throw Error('Invalid rectangle: ' + meta.id);
    }
    const pixels = raw.subarray(offset * 4, (offset + count) * 4);
    if (sha(pixels) !== meta.sha256) throw Error('Invalid layer SHA-256: ' + meta.id);
    return { meta, pixels };
  }).sort((a, b) => a.meta.z - b.meta.z);
  return { manifest, layers };
}

// Example AI edit: a small golden four-point star in the top-right sky.
function addStar({ manifest, layers }) {
  if (layers.length >= 256) throw Error('owner.u8 supports up to 256 layers');
  const { width: W, height: H } = manifest;
  const size = 2 * Math.floor(Math.min(W, H) / 20) + 1;
  const x = Math.round((W - size) * 0.86);
  const y = Math.round((H - size) * 0.14);
  const pixels = Buffer.alloc(size * size * 4);
  const r = (size - 1) / 2;
  for (let v = 0; v < size; v++) {
    for (let u = 0; u < size; u++) {
      const dx = Math.abs(u - r), dy = Math.abs(v - r);
      const d = Math.max(dx, dy) + 2.8 * Math.min(dx, dy);
      if (d <= r) pixels.set(d < r * 0.52 ? [255, 255, 229, 255] : [255, 194, 64, 255],
                             4 * (v * size + u));
    }
  }
  let n = layers.length;
  while (layers.some(l => l.meta.id === 'layer-' + n)) n++;
  const meta = {
    id: 'layer-' + n, concept: 'ai:star-' + n, name: 'star-' + n, label: 'AI Star',
    x, y, width: size, height: size, opacity: 1, visible: true
  };
  layers.push({ meta, pixels });
}

function writeConxel(dir, { manifest, layers }) {
  const { width: W, height: H } = manifest;
  if (layers.length > 256) throw Error('Too many layers');
  const owner = Buffer.alloc(W * H);
  const chunks = [];
  let offset = 0;
  const records = layers.map(({ meta, pixels }, z) => {
    if (!pixels.length) {
      meta = { ...meta, x: 0, y: 0, width: 1, height: 1 };
      pixels = Buffer.alloc(4);
    }
    const { x, y, width, height } = meta;
    const count = width * height;
    if (pixels.length !== 4 * count) throw Error('Invalid pixel count');
    for (let j = 0; j < count; j++) {
      if (pixels[4 * j + 3] > 25) owner[(y + Math.floor(j / width)) * W + x + j % width] = z;
    }
    chunks.push(pixels);
    const record = { ...meta, z, offset, count, support: [x, y, x + width, y + height],
      sourceBBox: [0, 0, W, H], sha256: sha(pixels) };
    offset += count;
    return record;
  });
  const raw = Buffer.concat(chunks);
  const packed = gzipSync(raw);
  const appearance = { ...manifest.appearance, file: 'appearance.bin.gz',
    rawBytes: raw.length, rawSHA256: sha(raw), sha256: sha(packed), packedBytes: packed.length };

  // Refuse to replace any existing file, including in the input directory.
  fs.mkdirSync(dir, { recursive: true });
  const files = {
    'manifest.json': JSON.stringify({ ...manifest, layers: records, appearance }, null, 2),
    'appearance.bin.gz': packed,
    'owner.u8.gz': gzipSync(owner)
  };
  for (const name of Object.keys(files)) {
    if (fs.existsSync(dir + '/' + name)) throw Error('File already exists: ' + dir + '/' + name);
  }
  for (const [name, bytes] of Object.entries(files)) {
    fs.writeFileSync(dir + '/' + name, bytes, { flag: 'wx' });
  }
}

module.exports = { readConxel, addStar, writeConxel };
if (require.main === module) {
  const [, , input, output] = process.argv;
  if (!input || !output) throw Error('Usage: node ai-draw.js <input> <output>');
  const doc = readConxel(input);
  const before = doc.layers.length;
  addStar(doc);
  writeConxel(output, doc);
  const result = readConxel(output);
  if (result.layers.length !== before + 1) throw Error('Layer count mismatch');
  console.log(before + ' -> ' + result.layers.length + ' layers, all layer SHA-256 and gzip SHA-256 OK');
  console.log('rawSHA256 OK ' + result.manifest.appearance.rawSHA256);
}
