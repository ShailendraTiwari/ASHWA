/**
 * Zero-dependency Horse catalog initializer & exporter.
 * Manages horse/horses.xlsx + horse/images/ and exports horse/horses.json
 * so both local Node server (serve.js) and GitHub Pages load horses from the horse/ folder.
 */
const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const HORSE_DIR = path.join(ROOT, 'horse');
const HORSE_IMAGES_DIR = path.join(HORSE_DIR, 'images');
const HORSE_EXCEL_FILE = path.join(HORSE_DIR, 'horses.xlsx');
const HORSE_JSON_FILE = path.join(HORSE_DIR, 'horses.json');

const { writeSheetToXlsx, readSheetFromXlsx } = require(path.join(__dirname, 'xlsx-store.js'));

const HORSE_COLUMNS = [
  { key: 'id', header: 'ID', width: 12 },
  { key: 'name', header: 'Horse Name', width: 24 },
  { key: 'genderLabel', header: 'Gender Label', width: 14 },
  { key: 'category', header: 'Category', width: 12 },
  { key: 'statusLabel', header: 'Status Badge', width: 18 },
  { key: 'breeder', header: 'Breeder', width: 16 },
  { key: 'sanskritTitle', header: 'Title / Subtitle', width: 28 },
  { key: 'breed', header: 'Breed', width: 14 },
  { key: 'breedFull', header: 'Breed Full', width: 34 },
  { key: 'regNo', header: 'Reg No', width: 20 },
  { key: 'coat', header: 'Coat', width: 20 },
  { key: 'coatKey', header: 'Coat Key', width: 12 },
  { key: 'heightHh', header: 'Height (hh)', width: 12 },
  { key: 'heightCm', header: 'Height (cm)', width: 12 },
  { key: 'birthYear', header: 'Birth Year', width: 12 },
  { key: 'conformationScore', header: 'Score', width: 10 },
  { key: 'fertilityRate', header: 'Fertility / Note', width: 16 },
  { key: 'studFeeInr', header: 'Fee / Price (INR)', width: 16 },
  { key: 'feeType', header: 'Fee Type', width: 22 },
  { key: 'image', header: 'Main Image', width: 24 },
  { key: 'gallery', header: 'Gallery Images', width: 46 },
  { key: 'lineageShort', header: 'Lineage Short', width: 34 },
  { key: 'summary', header: 'Summary', width: 52 },
  { key: 'dnaPanel', header: 'DNA Panel (;)', width: 40 },
  { key: 'parents', header: 'Parents (;)', width: 32 },
  { key: 'grandparents', header: 'Grandparents (;)', width: 44 },
  { key: 'greatGrandparents', header: 'Great-Grandparents (;)', width: 52 },
  { key: 'traits', header: 'Traits (k:v;)', width: 44 },
  { key: 'achievements', header: 'Achievements (;)', width: 56 }
];

const SEED_HORSES = [
  {
    id: 'rudra',
    name: 'Maharaja Rudra VII',
    genderLabel: 'Stallion',
    category: 'stallion',
    statusLabel: 'Champion Sire',
    breeder: 'ASHWA Stud',
    sanskritTitle: 'रुद्र • Sovereign of Mewar',
    breed: 'Marwari',
    breedFull: 'Purebred Indigenous Royal Marwari',
    regNo: 'IHSI-MW-2019-088',
    coat: 'Jet Black Stallion',
    coatKey: 'black',
    heightHh: '16.1',
    heightCm: '165',
    birthYear: '2019',
    conformationScore: '9.6',
    fertilityRate: '94.8%',
    studFeeInr: '450000',
    feeType: '2026 Stud Fee (LFG)',
    image: 'marwari-rudra.jpg',
    gallery: 'hero-stallion.jpg, marwari-rudra.jpg, estate-sanctuary.jpg',
    lineageShort: 'Sultan of Jodhpur × Maharani Padmini',
    summary: 'Undefeated 3-time National Indigenous Horse Society Supreme Champion. Renowned for his 180° inward-touching lyre ears, natural Rewal lateral gait, and fearless royal war-horse presence.',
    dnaPanel: 'WFFS: N/N (Clear); SCID: Clear; CA: Clear; ISAG DNA Verified; X-Ray Class I',
    parents: 'SULTAN OF JODHPUR IV; MAHARANI PADMINI',
    grandparents: 'RANA CHETAK GOLD; RAJKUMARI KESAR; NAWAB OF DUNDLOD; BANI THANI II',
    greatGrandparents: 'PRATAP SINGH II; KESAR DEVI; UDAIPUR CROWN; PADMAVATI; SHEKHAWATI PRIDE; CHANDRIKA; KISHANGARH STAR; ROOPMATI',
    traits: 'conformation:98; movement:95; temperament:96; stamina:97; boneDensity:96; collection:94',
    achievements: '2024 & 2025 All-India Marwari Horse Show Supreme Champion Stallion; Sire of 14 National Ribbon Winners from his first two foal crops; Certified 94.8% first-cycle conception rate via chilled semen'
  },
  {
    id: 'surya',
    name: 'Al-Surya Ashwa',
    genderLabel: 'Stallion',
    category: 'stallion',
    statusLabel: 'WAHO Platinum',
    breeder: 'ASHWA Stud',
    sanskritTitle: 'सूर्य • Crown of the Desert',
    breed: 'Arabian',
    breedFull: 'Straight Egyptian Purebred Arabian',
    regNo: 'WAHO-EG-2020-412',
    coat: 'Grey Stallion',
    coatKey: 'grey',
    heightHh: '15.3',
    heightCm: '160',
    birthYear: '2020',
    conformationScore: '9.8',
    fertilityRate: '93.2%',
    studFeeInr: '620000',
    feeType: '2026 Stud Fee (LFG)',
    image: 'marwari-black-hero.jpg',
    gallery: 'estate-sanctuary.jpg, marwari-black-hero.jpg, marwari-indira.jpg',
    lineageShort: 'Imperial Mishaal × Bint Halima Al-Badia',
    summary: 'An aristocratic Straight Egyptian stallion exhibiting extreme dished profile, large obsidian eyes, high tail carriage, and effortless floating suspension across grass and sand.',
    dnaPanel: 'SCID: N/N (Clear); CA: N/N (Clear); LFS: N/N (Clear); OAAM: Clear; WAHO Passport',
    parents: 'IMPERIAL MISHAAL; BINT HALIMA AL-BADIA',
    grandparents: 'ANSATA HEJAZI; MONISA HALIMA; AL ADEED AL SHAQAB; IMPERIAL NAFISA',
    greatGrandparents: 'ANSATA HALIM SHAH; ANSATA SUDAN; SHAIKH AL BADI; BINT MONIET; ANSATA SINAN; SUNDAR ALISAYYAH; IMPERIAL IMDAL; HALA EL NAFISA',
    traits: 'conformation:99; movement:97; temperament:95; stamina:98; boneDensity:93; collection:95',
    achievements: '2025 Middle East & South Asia Title Show Gold Champion Senior Stallion; Awarded 20/20 for Type and Head & Neck at Aachen International Preview; Exported frozen semen with 68% post-thaw progressive motility'
  },
  {
    id: 'agni',
    name: 'Agni von Ashwa',
    genderLabel: 'Stallion',
    category: 'stallion',
    statusLabel: 'FEI Sport Sire',
    breeder: 'ASHWA Stud',
    sanskritTitle: 'अग्नि • Grand Prix Fire',
    breed: 'Warmblood',
    breedFull: 'Hanoverian × Thoroughbred Sport Stallion',
    regNo: 'DE-HAN-2018-904',
    coat: 'Chestnut Stallion',
    coatKey: 'chestnut',
    heightHh: '17.0',
    heightCm: '173',
    birthYear: '2018',
    conformationScore: '9.5',
    fertilityRate: '91.5%',
    studFeeInr: '580000',
    feeType: '2026 Stud Fee (LFG)',
    image: 'stallion-agni.jpg',
    gallery: 'mare-tara-foal.jpg, stallion-agni.jpg, estate-sanctuary.jpg',
    lineageShort: 'Donnerhall Royale × Valencia XX',
    summary: 'Licensed Hanoverian & WBFSH-ranked performance sire combining uphill Grand Prix dressage cadence, elastic hindquarter engagement, and 54% high-blood Thoroughbred stamina.',
    dnaPanel: 'WFFS: N/N (Negative); PSSM1: Clear; OCD Radiographs: 100% Clean; FEI Passport',
    parents: 'DONNERHALL ROYALE; VALENCIA XX',
    grandparents: 'DE NIRO (HAN); ST.PR.ST. ROSENFEE; SADLER’S WELLS XX; HIGHLAND ROSE XX',
    greatGrandparents: 'DONNERHALL; ALICANTE; RUBINSTEIN I; RONJA; NORTHERN DANCER; FAIRY BRIDGE; MILL REEF XX; SILVER ROSE XX',
    traits: 'conformation:95; movement:99; temperament:94; stamina:95; boneDensity:97; collection:99',
    achievements: 'Winner of the 70-Day Adelheidsdorf Stallion Performance Test (Dressage Index 144); Competed to FEI Prix St. Georges / Intermédiaire I with scores above 76%; Proven improver of topline, canter bascule, and rideability'
  },
  {
    id: 'vayuvega',
    name: 'Vayuvega Gold',
    genderLabel: 'Stallion',
    category: 'stallion',
    statusLabel: 'Rare Dilution',
    breeder: 'ASHWA Stud',
    sanskritTitle: 'वायुवेग • Golden Celestial Wind',
    breed: 'Akhal-Teke',
    breedFull: 'Imperial Golden Buckskin Akhal-Teke Warmblood',
    regNo: 'AT-INT-2021-119',
    coat: 'Golden Buckskin',
    coatKey: 'cream',
    heightHh: '16.2',
    heightCm: '168',
    birthYear: '2021',
    conformationScore: '9.7',
    fertilityRate: '95.0%',
    studFeeInr: '750000',
    feeType: '2026 Stud Fee (LFG)',
    image: 'stallion-vayuvega.jpg',
    gallery: 'hero-stallion.jpg, stallion-vayuvega.jpg, marwari-black-hero.jpg',
    lineageShort: 'Zlatan Khan × Golden Sovereign',
    summary: 'Possessing the legendary metallic hair shaft structure of the Turkmen Akhal-Teke paired with 50% Cream gene transmission (Buckskin/Palomino/Smoky Black offspring probability).',
    dnaPanel: 'Cream: Cr/n (50% Dilution); NFS: Clear; WFFS: Clear; Metallic Coat Marker +',
    parents: 'ZLATAN KHAN; GOLDEN SOVEREIGN',
    grandparents: 'GELIISHIKLI VII; ALTYN GÜL; PALOMINO ROYALE; DUCHESS OF AMBER',
    greatGrandparents: 'AK SAKAL; MELEGUSH; PEREN; GYZYL GUL; AMBER CROWN; SOLAR LADY; KOPETDAG; SUNLIGHT II',
    traits: 'conformation:97; movement:96; temperament:95; stamina:99; boneDensity:95; collection:96',
    achievements: 'Awarded 9.9/10 for Coat Luminosity & Athletic Conformation at 2025 International Grading; 50% statistical transmission of the Cream (Cr) gene to all progeny; Exceptional heart-recovery metrics (44 bpm within 4 minutes post-gallop)'
  },
  {
    id: 'indira',
    name: 'Maharani Indira',
    genderLabel: 'Mare',
    category: 'mare',
    statusLabel: 'Foundation Mare',
    breeder: 'ASHWA Stud',
    sanskritTitle: 'इंदिरा • Ivory Lotus Donor Mare',
    breed: 'Marwari',
    breedFull: 'Royal Nukra / Ivory Foundation Broodmare',
    regNo: 'IHSI-MW-2020-301',
    coat: 'Ivory White Mare',
    coatKey: 'grey',
    heightHh: '15.3',
    heightCm: '160',
    birthYear: '2020',
    conformationScore: '9.6',
    fertilityRate: '4.2 Embryos',
    studFeeInr: '380000',
    feeType: 'Embryo Flush Fee',
    image: 'marwari-indira.jpg',
    gallery: 'marwari-black-hero.jpg, marwari-indira.jpg, estate-sanctuary.jpg',
    lineageShort: 'Safed Maharaja II × Rani Roopmati',
    summary: 'An ethereal, spotless ivory-white foundation mare with dark pigmented skin around the eyes and muzzle. Available exclusively for bespoke Embryo Transfer Pairings with any ASHWA standing sire.',
    dnaPanel: 'LWO (Lethal White): Negative; 6-Panel Clear; Proven Multiparous Donor',
    parents: 'SAFED MAHARAJA II; RANI ROOPMATI',
    grandparents: 'CHANDRA PRABHA; SHWET KAMAL; RAO JODHA PRIDE; RAJMATA TARA',
    greatGrandparents: 'HIMALAYA II; CHANDNI; SURAJ PRABHA; SHWET RANI; MARWAR KING; DURGA DEVI; SURYA DEV; GAYATRI',
    traits: 'conformation:97; movement:94; temperament:99; stamina:94; boneDensity:94; collection:93',
    achievements: 'Best Broodmare in Show — 2025 Rajasthan Equestrian Heritage Conclave; Dam of 3 consecutive Champion Futurity Foals via Embryo Transfer; Includes full recipient surrogate mare lease option at ASHWA Sanctuary'
  },
  {
    id: 'tara',
    name: 'Rajveer of Ashwa',
    genderLabel: 'Colt',
    category: 'colt',
    statusLabel: '2026 Colt',
    breeder: 'ASHWA Stud',
    sanskritTitle: 'राजवीर • 2026 Futurity Colt Prospect',
    breed: 'Warmblood',
    breedFull: 'Anglo-Marwari / Warmblood Sport Prospect (2026 Colt)',
    regNo: 'ASH-COLT-2026-01',
    coat: 'Mahogany Bay Colt',
    coatKey: 'bay',
    heightHh: '16.3',
    heightCm: '170',
    birthYear: '2026',
    conformationScore: '9.7',
    fertilityRate: 'Oct 2026 Wean',
    studFeeInr: '1200000',
    feeType: 'Private Acquisition',
    image: 'mare-tara-foal.jpg',
    gallery: 'stallion-agni.jpg, mare-tara-foal.jpg, estate-sanctuary.jpg',
    lineageShort: 'Agni von Ashwa × St.Pr. Tara Devi',
    summary: 'Born February 2026 at ASHWA Stud. Rajveer combines his sire Agni’s uphill Olympic dressage suspension with his dam Tara Devi’s noble bone density and calm temperament.',
    dnaPanel: 'ISAG Parentage Verified; WFFS Negative; Microchipped & Passported',
    parents: 'AGNI VON ASHWA; ST.PR. TARA DEVI',
    grandparents: 'DONNERHALL ROYALE; VALENCIA XX; SOVEREIGN CROWN XX; MAHARANI GAYATRI',
    greatGrandparents: 'DE NIRO; ROSENFEE; SADLER’S WELLS; HIGHLAND ROSE; ROYAL BANNER; VICTORIA XX; PRATAP SINGH; RANI DEVI',
    traits: 'conformation:97; movement:98; temperament:98; stamina:96; boneDensity:97; collection:97',
    achievements: 'Awarded Gold Premium Ribbon (9.7 Movement) at 2026 Spring Inspection; Halter-trained, daily farrier handling, and raised on limestone mineral pastures; Available for private reservation with full veterinary pre-purchase dossier'
  }
];

function splitList(str, sep = ';') {
  return String(str || '')
    .split(sep)
    .map((s) => s.trim())
    .filter(Boolean);
}

function resolveHorseImage(rawFilename) {
  const clean = path.basename(String(rawFilename || '').trim());
  if (!clean || !/\.(jpe?g|png|webp|gif)$/i.test(clean)) return '';
  const diskPath = path.join(HORSE_IMAGES_DIR, clean);
  if (fs.existsSync(diskPath) && fs.statSync(diskPath).isFile()) {
    return `horse/images/${encodeURIComponent(clean)}`;
  }
  return '';
}

function parseTraits(rawTraits) {
  const defaults = { conformation: 95, movement: 95, temperament: 95, stamina: 95, boneDensity: 95, collection: 95 };
  splitList(rawTraits, ';').forEach((pair) => {
    const idx = pair.indexOf(':');
    if (idx === -1) return;
    const key = pair.slice(0, idx).trim();
    const val = Number(pair.slice(idx + 1).trim());
    if (key && Number.isFinite(val)) defaults[key] = val;
  });
  return defaults;
}

function ensureHorsesExcelInitialized() {
  fs.mkdirSync(HORSE_IMAGES_DIR, { recursive: true });
  if (!fs.existsSync(HORSE_EXCEL_FILE)) {
    writeSheetToXlsx(HORSE_EXCEL_FILE, 'Horses', HORSE_COLUMNS, SEED_HORSES);
  }
}

function readHorsesWithImages() {
  ensureHorsesExcelInitialized();
  const rows = readSheetFromXlsx(HORSE_EXCEL_FILE, HORSE_COLUMNS);
  return rows
    .filter((r) => String(r.name || '').trim() !== '')
    .map((r, idx) => {
      const id = String(r.id || '').trim() || `horse-${idx + 1}`;
      const mainImg = resolveHorseImage(r.image) || 'horse/images/marwari-rudra.jpg';
      const galleryRaw = splitList(r.gallery, ',').map(resolveHorseImage).filter(Boolean);
      const gallery = galleryRaw.length > 0 ? galleryRaw : [mainImg, mainImg, mainImg];
      const heightHh = parseFloat(r.heightHh) || 16.0;
      const heightCm =
        parseInt(r.heightCm, 10) ||
        Math.round((Math.floor(heightHh) * 4 + Math.round((heightHh - Math.floor(heightHh)) * 10)) * 2.54);

      const category = String(r.category || 'stallion').trim().toLowerCase();
      return {
        id,
        name: String(r.name || '').trim(),
        genderLabel: String(r.genderLabel || (category === 'mare' ? 'Mare' : category === 'filly' ? 'Filly' : category === 'colt' ? 'Colt' : 'Stallion')).trim(),
        breeder: String(r.breeder || 'ASHWA Stud').trim(),
        sanskritTitle: String(r.sanskritTitle || '').trim(),
        category,
        statusLabel: String(r.statusLabel || 'Featured').trim(),
        breed: String(r.breed || 'Marwari').trim(),
        breedFull: String(r.breedFull || r.breed || 'Marwari').trim(),
        regNo: String(r.regNo || `ASH-${idx + 1}`).trim(),
        coat: String(r.coat || '').trim(),
        coatKey: String(r.coatKey || 'black').trim().toLowerCase(),
        heightHh: Number(heightHh.toFixed(1)),
        heightCm,
        birthYear: parseInt(r.birthYear, 10) || 2022,
        conformationScore: parseFloat(r.conformationScore) || 9.0,
        fertilityRate: String(r.fertilityRate || '').trim(),
        studFeeInr: Number(String(r.studFeeInr || '0').replace(/[^\d.]/g, '')) || 0,
        feeType: String(r.feeType || '2026 Stud Fee (LFG)').trim(),
        image: mainImg,
        gallery,
        lineageShort: String(r.lineageShort || '').trim(),
        summary: String(r.summary || '').trim(),
        dnaPanel: splitList(r.dnaPanel, ';'),
        traits: parseTraits(r.traits),
        bracket: {
          parents: splitList(r.parents, ';'),
          grandparents: splitList(r.grandparents, ';'),
          greatGrandparents: splitList(r.greatGrandparents, ';')
        },
        achievements: splitList(r.achievements, ';')
      };
    });
}

function exportHorsesJson() {
  const horses = readHorsesWithImages();
  const payload = {
    ok: true,
    source: 'horse/horses.xlsx',
    imagesDir: 'horse/images/',
    generatedAt: new Date().toISOString(),
    count: horses.length,
    horses
  };
  fs.mkdirSync(HORSE_DIR, { recursive: true });
  fs.writeFileSync(HORSE_JSON_FILE, JSON.stringify(payload, null, 2) + '\n', 'utf8');
  return payload;
}

if (require.main === module) {
  const payload = exportHorsesJson();
  console.log(`Exported ${payload.count} horse(s) to ${path.relative(ROOT, HORSE_JSON_FILE)}`);
}

module.exports = {
  HORSE_DIR,
  HORSE_IMAGES_DIR,
  HORSE_EXCEL_FILE,
  HORSE_JSON_FILE,
  HORSE_COLUMNS,
  SEED_HORSES,
  ensureHorsesExcelInitialized,
  readHorsesWithImages,
  exportHorsesJson
};
