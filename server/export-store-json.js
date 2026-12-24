/**
 * Exports store/store.xlsx + store/images/ inventory into store/store.json
 * so static hosts like GitHub Pages can display Horse Store items directly.
 * Zero external dependencies — runs with plain Node.js locally or in CI.
 */
const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const STORE_DIR = path.join(ROOT, 'store');
const STORE_IMAGES_DIR = path.join(STORE_DIR, 'images');
const STORE_EXCEL_FILE = path.join(STORE_DIR, 'store.xlsx');
const STORE_JSON_FILE = path.join(STORE_DIR, 'store.json');

const { readSheetFromXlsx } = require(path.join(__dirname, 'xlsx-store.js'));

const STORE_COLUMNS = [
  { key: 'id', header: 'ID', width: 14 },
  { key: 'name', header: 'Product Name', width: 28 },
  { key: 'category', header: 'Category', width: 20 },
  { key: 'price', header: 'Price (INR)', width: 14 },
  { key: 'stock', header: 'Stock / Status', width: 16 },
  { key: 'image', header: 'Image Filename', width: 24 },
  { key: 'description', header: 'Description', width: 46 }
];

function exportStoreJson() {
  if (!fs.existsSync(STORE_EXCEL_FILE)) {
    throw new Error(`Missing ${STORE_EXCEL_FILE}`);
  }
  const rows = readSheetFromXlsx(STORE_EXCEL_FILE, STORE_COLUMNS);
  const items = rows
    .filter((r) => String(r.name || '').trim() !== '')
    .map((r, idx) => {
      const rawImg = path.basename(String(r.image || '').trim());
      const validExt = /\.(jpe?g|png|webp|gif)$/i.test(rawImg);
      const diskPath = rawImg && validExt ? path.join(STORE_IMAGES_DIR, rawImg) : '';
      const hasImage = Boolean(diskPath && fs.existsSync(diskPath) && fs.statSync(diskPath).isFile());
      return {
        id: String(r.id || '').trim() || `ST-${String(idx + 1).padStart(3, '0')}`,
        name: String(r.name || '').trim(),
        category: String(r.category || 'Accessories').trim(),
        price: Number(String(r.price || '0').replace(/[^\d.]/g, '')) || 0,
        stock: String(r.stock || 'In Stock').trim(),
        image: rawImg,
        imageUrl: hasImage ? `store/images/${encodeURIComponent(rawImg)}` : '',
        hasImage,
        description: String(r.description || '').trim()
      };
    });

  const payload = {
    ok: true,
    source: 'store/store.xlsx',
    imagesDir: 'store/images/',
    generatedAt: new Date().toISOString(),
    count: items.length,
    items
  };

  fs.mkdirSync(STORE_DIR, { recursive: true });
  fs.writeFileSync(STORE_JSON_FILE, JSON.stringify(payload, null, 2) + '\n', 'utf8');
  return payload;
}

if (require.main === module) {
  const payload = exportStoreJson();
  console.log(`Exported ${payload.count} Horse Store item(s) to ${path.relative(ROOT, STORE_JSON_FILE)}`);
}

module.exports = { exportStoreJson, STORE_COLUMNS };
