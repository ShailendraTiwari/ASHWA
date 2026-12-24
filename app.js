/**
 * ASHWA Stud — Royal Ivory, Antique Gold & Espresso Brown Theme Engine
 * Interactive Studbook, Top News, 3-Gen Horizontal Pedigree, Breeding Pairing Lab & Booking
 */

const CURRENCY_RATES = {
  INR: { symbol: '₹', rate: 1, locale: 'en-IN' },
  USD: { symbol: '$', rate: 0.012, locale: 'en-US' },
  EUR: { symbol: '€', rate: 0.011, locale: 'de-DE' }
};

let currentCurrency = 'INR';
let shortlistedIds = new Set(['rudra']);
let currentGalleryIndex = 0;

const USER_HORSES_STORAGE_KEY = 'ashwa_user_sale_horses_v1';

async function saveRecordToExcel(record) {
  try {
    await fetch('/api/records', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(record)
    });
  } catch {
    // Offline/file:// mode: localStorage still retains the record
  }
}

async function deleteRecordFromExcel(uid) {
  try {
    const token = sessionStorage.getItem('ashwa_admin_token_v1') || '';
    if (!token) return;
    await fetch(`/api/records/${encodeURIComponent(uid)}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${token}` }
    });
  } catch {
    // Ignore when offline
  }
}

function escapeHtml(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function safeImageSrc(src) {
  const s = String(src ?? '').trim();
  if (s.startsWith('assets/images/') || s.startsWith('data:image/')) {
    return s;
  }
  return 'assets/images/marwari-rudra.jpg';
}

function loadUserHorses() {
  try {
    const raw = localStorage.getItem(USER_HORSES_STORAGE_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

let userSaleHorses = loadUserHorses();

function saveUserHorses() {
  try {
    localStorage.setItem(USER_HORSES_STORAGE_KEY, JSON.stringify(userSaleHorses));
  } catch {
    showToast('Storage full — try uploading a smaller photo.');
  }
}

function getAllHorses() {
  return [...userSaleHorses, ...HORSES_DB];
}

function matchesCategory(horse, filter) {
  if (!filter || filter === 'all') return true;
  return horse.category === filter;
}

function updateCategoryCounts() {
  const all = getAllHorses();
  const labels = {
    all: 'All Genders',
    stallion: 'Stallions',
    mare: 'Mares',
    filly: 'Fillies',
    colt: 'Colts'
  };
  document.querySelectorAll('.filter-pill').forEach((pill) => {
    const key = pill.dataset.filter;
    if (key && labels[key] !== undefined) {
      const count = all.filter((h) => matchesCategory(h, key)).length;
      pill.textContent = `${labels[key]} (${count})`;
    }
  });
  document.querySelectorAll('.nav-dropdown-item[data-nav-filter]').forEach((item) => {
    item.classList.toggle('active-item', item.dataset.navFilter === activeCategoryFilter);
  });
  const saleCounter = document.getElementById('user-sale-count');
  if (saleCounter) saleCounter.textContent = String(userSaleHorses.length);
}

function resizeImageToDataUrl(file, maxWidth = 960, quality = 0.82) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Could not read file'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('Invalid image file'));
      img.onload = () => {
        const scale = img.width > maxWidth ? maxWidth / img.width : 1;
        const canvas = document.createElement('canvas');
        canvas.width = Math.round(img.width * scale);
        canvas.height = Math.round(img.height * scale);
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL('image/jpeg', quality));
      };
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
  });
}

const ORNAMENT_SVG = `
  <div class="ornamental-divider" aria-hidden="true">
    <svg viewBox="0 0 260 22" fill="none" xmlns="http://www.w3.org/2000/svg">
      <line x1="0" y1="11" x2="96" y2="11" stroke="#C5A03F" stroke-width="1"/>
      <path d="M98 11C104 4 114 4 118 11C122 18 128 18 130 6C132 18 138 18 142 11C146 4 156 4 162 11" stroke="#B69A62" stroke-width="1.2" fill="none" stroke-linecap="round"/>
      <circle cx="130" cy="11" r="2.2" fill="#C5A03F"/>
      <line x1="164" y1="11" x2="260" y2="11" stroke="#C5A03F" stroke-width="1"/>
    </svg>
  </div>
`;

// ============================================================================
// OFFICIAL 2026 ASHWA STUD DATABASE (with full 3-generation pedigree brackets)
// ============================================================================
let HORSES_DB = [
  {
    id: 'rudra',
    name: 'Maharaja Rudra VII',
    genderLabel: 'Stallion',
    breeder: 'ASHWA Stud',
    sanskritTitle: 'रुद्र • Sovereign of Mewar',
    category: 'stallion',
    statusLabel: 'Champion Sire',
    breed: 'Marwari',
    breedFull: 'Purebred Indigenous Royal Marwari',
    regNo: 'IHSI-MW-2019-088',
    coat: 'Jet Black Stallion',
    coatKey: 'black',
    heightHh: 16.1,
    heightCm: 165,
    birthYear: 2019,
    conformationScore: 9.6,
    fertilityRate: '94.8%',
    studFeeInr: 450000,
    feeType: '2026 Stud Fee (LFG)',
    image: 'assets/images/marwari-rudra.jpg',
    gallery: [
      'assets/images/hero-stallion.jpg',
      'assets/images/marwari-rudra.jpg',
      'assets/images/estate-sanctuary.jpg'
    ],
    lineageShort: 'Sultan of Jodhpur × Maharani Padmini',
    summary:
      'Undefeated 3-time National Indigenous Horse Society Supreme Champion. Renowned for his 180° inward-touching lyre ears, natural Rewal lateral gait, and fearless royal war-horse presence.',
    dnaPanel: ['WFFS: N/N (Clear)', 'SCID: Clear', 'CA: Clear', 'ISAG DNA Verified', 'X-Ray Class I'],
    traits: {
      conformation: 98,
      movement: 95,
      temperament: 96,
      stamina: 97,
      boneDensity: 96,
      collection: 94
    },
    bracket: {
      parents: ['SULTAN OF JODHPUR IV', 'MAHARANI PADMINI'],
      grandparents: ['RANA CHETAK GOLD', 'RAJKUMARI KESAR', 'NAWAB OF DUNDLOD', 'BANI THANI II'],
      greatGrandparents: [
        'PRATAP SINGH II',
        'KESAR DEVI',
        'UDAIPUR CROWN',
        'PADMAVATI',
        'SHEKHAWATI PRIDE',
        'CHANDRIKA',
        'KISHANGARH STAR',
        'ROOPMATI'
      ]
    },
    achievements: [
      '2024 & 2025 All-India Marwari Horse Show Supreme Champion Stallion',
      'Sire of 14 National Ribbon Winners from his first two foal crops',
      'Certified 94.8% first-cycle conception rate via chilled semen'
    ]
  },
  {
    id: 'surya',
    name: 'Al-Surya Ashwa',
    genderLabel: 'Stallion',
    breeder: 'ASHWA Stud',
    sanskritTitle: 'सूर्य • Crown of the Desert',
    category: 'stallion',
    statusLabel: 'WAHO Platinum',
    breed: 'Arabian',
    breedFull: 'Straight Egyptian Purebred Arabian',
    regNo: 'WAHO-EG-2020-412',
    coat: 'Grey Stallion',
    coatKey: 'grey',
    heightHh: 15.3,
    heightCm: 160,
    birthYear: 2020,
    conformationScore: 9.8,
    fertilityRate: '93.2%',
    studFeeInr: 620000,
    feeType: '2026 Stud Fee (LFG)',
    image: 'assets/images/marwari-black-hero.jpg',
    gallery: [
      'assets/images/estate-sanctuary.jpg',
      'assets/images/marwari-black-hero.jpg',
      'assets/images/marwari-indira.jpg'
    ],
    lineageShort: 'Imperial Mishaal × Bint Halima Al-Badia',
    summary:
      'An aristocratic Straight Egyptian stallion exhibiting extreme dished profile, large obsidian eyes, high tail carriage, and effortless floating suspension across grass and sand.',
    dnaPanel: ['SCID: N/N (Clear)', 'CA: N/N (Clear)', 'LFS: N/N (Clear)', 'OAAM: Clear', 'WAHO Passport'],
    traits: {
      conformation: 99,
      movement: 97,
      temperament: 95,
      stamina: 98,
      boneDensity: 93,
      collection: 95
    },
    bracket: {
      parents: ['IMPERIAL MISHAAL', 'BINT HALIMA AL-BADIA'],
      grandparents: ['ANSATA HEJAZI', 'MONISA HALIMA', 'AL ADEED AL SHAQAB', 'IMPERIAL NAFISA'],
      greatGrandparents: [
        'ANSATA HALIM SHAH',
        'ANSATA SUDAN',
        'SHAIKH AL BADI',
        'BINT MONIET',
        'ANSATA SINAN',
        'SUNDAR ALISAYYAH',
        'IMPERIAL IMDAL',
        'HALA EL NAFISA'
      ]
    },
    achievements: [
      '2025 Middle East & South Asia Title Show Gold Champion Senior Stallion',
      'Awarded 20/20 for Type and Head & Neck at Aachen International Preview',
      'Exported frozen semen with 68% post-thaw progressive motility'
    ]
  },
  {
    id: 'agni',
    name: 'Agni von Ashwa',
    genderLabel: 'Stallion',
    breeder: 'ASHWA Stud',
    sanskritTitle: 'अग्नि • Grand Prix Fire',
    category: 'stallion',
    statusLabel: 'FEI Sport Sire',
    breed: 'Warmblood',
    breedFull: 'Hanoverian × Thoroughbred Sport Stallion',
    regNo: 'DE-HAN-2018-904',
    coat: 'Chestnut Stallion',
    coatKey: 'chestnut',
    heightHh: 17.0,
    heightCm: 173,
    birthYear: 2018,
    conformationScore: 9.5,
    fertilityRate: '91.5%',
    studFeeInr: 580000,
    feeType: '2026 Stud Fee (LFG)',
    image: 'assets/images/stallion-agni.jpg',
    gallery: [
      'assets/images/mare-tara-foal.jpg',
      'assets/images/stallion-agni.jpg',
      'assets/images/estate-sanctuary.jpg'
    ],
    lineageShort: 'Donnerhall Royale × Valencia XX',
    summary:
      'Licensed Hanoverian & WBFSH-ranked performance sire combining uphill Grand Prix dressage cadence, elastic hindquarter engagement, and 54% high-blood Thoroughbred stamina.',
    dnaPanel: ['WFFS: N/N (Negative)', 'PSSM1: Clear', 'OCD Radiographs: 100% Clean', 'FEI Passport'],
    traits: {
      conformation: 95,
      movement: 99,
      temperament: 94,
      stamina: 95,
      boneDensity: 97,
      collection: 99
    },
    bracket: {
      parents: ['DONNERHALL ROYALE', 'VALENCIA XX'],
      grandparents: ['DE NIRO (HAN)', 'ST.PR.ST. ROSENFEE', 'SADLER’S WELLS XX', 'HIGHLAND ROSE XX'],
      greatGrandparents: [
        'DONNERHALL',
        'ALICANTE',
        'RUBINSTEIN I',
        'RONJA',
        'NORTHERN DANCER',
        'FAIRY BRIDGE',
        'MILL REEF XX',
        'SILVER ROSE XX'
      ]
    },
    achievements: [
      'Winner of the 70-Day Adelheidsdorf Stallion Performance Test (Dressage Index 144)',
      'Competed to FEI Prix St. Georges / Intermédiaire I with scores above 76%',
      'Proven improver of topline, canter bascule, and rideability'
    ]
  },
  {
    id: 'vayuvega',
    name: 'Vayuvega Gold',
    genderLabel: 'Stallion',
    breeder: 'ASHWA Stud',
    sanskritTitle: 'वायुवेग • Golden Celestial Wind',
    category: 'stallion',
    statusLabel: 'Rare Dilution',
    breed: 'Akhal-Teke',
    breedFull: 'Imperial Golden Buckskin Akhal-Teke Warmblood',
    regNo: 'AT-INT-2021-119',
    coat: 'Golden Buckskin',
    coatKey: 'cream',
    heightHh: 16.2,
    heightCm: 168,
    birthYear: 2021,
    conformationScore: 9.7,
    fertilityRate: '95.0%',
    studFeeInr: 750000,
    feeType: '2026 Stud Fee (LFG)',
    image: 'assets/images/stallion-vayuvega.jpg',
    gallery: [
      'assets/images/hero-stallion.jpg',
      'assets/images/stallion-vayuvega.jpg',
      'assets/images/marwari-black-hero.jpg'
    ],
    lineageShort: 'Zlatan Khan × Golden Sovereign',
    summary:
      'Possessing the legendary metallic hair shaft structure of the Turkmen Akhal-Teke paired with 50% Cream gene transmission (Buckskin/Palomino/Smoky Black offspring probability).',
    dnaPanel: ['Cream: Cr/n (50% Dilution)', 'NFS: Clear', 'WFFS: Clear', 'Metallic Coat Marker +'],
    traits: {
      conformation: 97,
      movement: 96,
      temperament: 95,
      stamina: 99,
      boneDensity: 95,
      collection: 96
    },
    bracket: {
      parents: ['ZLATAN KHAN', 'GOLDEN SOVEREIGN'],
      grandparents: ['GELIISHIKLI VII', 'ALTYN GÜL', 'PALOMINO ROYALE', 'DUCHESS OF AMBER'],
      greatGrandparents: [
        'AK SAKAL',
        'MELEGUSH',
        'PEREN',
        'GYZYL GUL',
        'AMBER CROWN',
        'SOLAR LADY',
        'KOPETDAG',
        'SUNLIGHT II'
      ]
    },
    achievements: [
      'Awarded 9.9/10 for Coat Luminosity & Athletic Conformation at 2025 International Grading',
      '50% statistical transmission of the Cream (Cr) gene to all progeny',
      'Exceptional heart-recovery metrics (44 bpm within 4 minutes post-gallop)'
    ]
  },
  {
    id: 'indira',
    name: 'Maharani Indira',
    genderLabel: 'Mare',
    breeder: 'ASHWA Stud',
    sanskritTitle: 'इंदिरा • Ivory Lotus Donor Mare',
    category: 'mare',
    statusLabel: 'Foundation Mare',
    breed: 'Marwari',
    breedFull: 'Royal Nukra / Ivory Foundation Broodmare',
    regNo: 'IHSI-MW-2020-301',
    coat: 'Ivory White Mare',
    coatKey: 'grey',
    heightHh: 15.3,
    heightCm: 160,
    birthYear: 2020,
    conformationScore: 9.6,
    fertilityRate: '4.2 Embryos',
    studFeeInr: 380000,
    feeType: 'Embryo Flush Fee',
    image: 'assets/images/marwari-indira.jpg',
    gallery: [
      'assets/images/marwari-black-hero.jpg',
      'assets/images/marwari-indira.jpg',
      'assets/images/estate-sanctuary.jpg'
    ],
    lineageShort: 'Safed Maharaja II × Rani Roopmati',
    summary:
      'An ethereal, spotless ivory-white foundation mare with dark pigmented skin around the eyes and muzzle. Available exclusively for bespoke Embryo Transfer Pairings with any ASHWA standing sire.',
    dnaPanel: ['LWO (Lethal White): Negative', '6-Panel Clear', 'Proven Multiparous Donor'],
    traits: {
      conformation: 97,
      movement: 94,
      temperament: 99,
      stamina: 94,
      boneDensity: 94,
      collection: 93
    },
    bracket: {
      parents: ['SAFED MAHARAJA II', 'RANI ROOPMATI'],
      grandparents: ['CHANDRA PRABHA', 'SHWET KAMAL', 'RAO JODHA PRIDE', 'RAJMATA TARA'],
      greatGrandparents: [
        'HIMALAYA II',
        'CHANDNI',
        'SURAJ PRABHA',
        'SHWET RANI',
        'MARWAR KING',
        'DURGA DEVI',
        'SURYA DEV',
        'GAYATRI'
      ]
    },
    achievements: [
      'Best Broodmare in Show — 2025 Rajasthan Equestrian Heritage Conclave',
      'Dam of 3 consecutive Champion Futurity Foals via Embryo Transfer',
      'Includes full recipient surrogate mare lease option at ASHWA Sanctuary'
    ]
  },
  {
    id: 'tara',
    name: 'Rajveer of Ashwa',
    genderLabel: 'Colt',
    breeder: 'ASHWA Stud',
    sanskritTitle: 'राजवीर • 2026 Futurity Colt Prospect',
    category: 'colt',
    statusLabel: '2026 Colt',
    breed: 'Warmblood',
    breedFull: 'Anglo-Marwari / Warmblood Sport Prospect (2026 Colt)',
    regNo: 'ASH-COLT-2026-01',
    coat: 'Mahogany Bay Colt',
    coatKey: 'bay',
    heightHh: 16.3,
    heightCm: 170,
    birthYear: 2026,
    conformationScore: 9.7,
    fertilityRate: 'Oct 2026 Wean',
    studFeeInr: 1200000,
    feeType: 'Private Acquisition',
    image: 'assets/images/mare-tara-foal.jpg',
    gallery: [
      'assets/images/stallion-agni.jpg',
      'assets/images/mare-tara-foal.jpg',
      'assets/images/estate-sanctuary.jpg'
    ],
    lineageShort: 'Agni von Ashwa × St.Pr. Tara Devi',
    summary:
      'Born February 2026 at ASHWA Stud. Rajveer combines his sire Agni’s uphill Olympic dressage suspension with his dam Tara Devi’s noble bone density and calm temperament.',
    dnaPanel: ['ISAG Parentage Verified', 'WFFS Negative', 'Microchipped & Passported'],
    traits: {
      conformation: 97,
      movement: 98,
      temperament: 98,
      stamina: 96,
      boneDensity: 97,
      collection: 97
    },
    bracket: {
      parents: ['AGNI VON ASHWA', 'ST.PR. TARA DEVI'],
      grandparents: ['DONNERHALL ROYALE', 'VALENCIA XX', 'SOVEREIGN CROWN XX', 'MAHARANI GAYATRI'],
      greatGrandparents: [
        'DE NIRO',
        'ROSENFEE',
        'SADLER’S WELLS',
        'HIGHLAND ROSE',
        'ROYAL BANNER',
        'VICTORIA XX',
        'PRATAP SINGH',
        'RANI DEVI'
      ]
    },
    achievements: [
      'Awarded Gold Premium Ribbon (9.7 Movement) at 2026 Spring Inspection',
      'Halter-trained, daily farrier handling, and raised on limestone mineral pastures',
      'Available for private reservation with full veterinary pre-purchase dossier'
    ]
  }
];

const PRESET_MARES = [
  {
    id: 'indira-mare',
    name: 'Maharani Indira',
    breed: 'Marwari',
    coat: 'grey',
    coatLabel: 'Ivory White / Grey',
    height: 15.3,
    goal: 'conformation',
    image: 'assets/images/marwari-indira.jpg'
  },
  {
    id: 'tara-mare',
    name: 'St.Pr. Tara Devi',
    breed: 'Warmblood',
    coat: 'bay',
    coatLabel: 'Mahogany Bay (E/e A/a)',
    height: 16.1,
    goal: 'dressage',
    image: 'assets/images/mare-tara-foal.jpg'
  }
];

const PROTOCOL_STEPS = {
  1: {
    tag: 'STAGE 01 • PRE-BREEDING BIOSECURITY',
    title: 'Genomic Compatibility & Mare Uterine Audit',
    desc: 'Before contract execution, our theriogenologists review your mare’s pedigree to confirm an Inbreeding Coefficient (COI) below 2.0%, verify WFFS/SCID carrier status, and review a clean CEM/EVA & uterine cytology swab.'
  },
  2: {
    tag: 'STAGE 02 • CONTRACT & SLOT RESERVATION',
    title: 'Sovereign Stud Contract & Live Foal Guarantee',
    desc: 'Each ASHWA stallion is capped at 35 mares per season. A 25% booking retainer reserves your mare’s priority dispatch slot, backed by our 48-hour stand-and-nurse Live Foal Guarantee.'
  },
  3: {
    tag: 'STAGE 03 • PRECISION TIMING & DISPATCH',
    title: 'Follicle Ultrasound Sync & Cryo/Chilled Dispatch',
    desc: 'Once your veterinarian reports a 35mm+ pre-ovulatory follicle and uterine edema, CASA-verified semen (>800M motile sperm) is dispatched via 24-hour Equitainer II or liquid nitrogen dry-shipper.'
  },
  4: {
    tag: 'STAGE 04 • GESTATION CONFIRMATION',
    title: 'Day 14 & Day 45 Embryonic Heartbeat Ultrasound',
    desc: 'Pregnancy is confirmed via transrectal ultrasound at Day 14 (twin reduction check) and Day 45 fetal heartbeat check. Tailored trimester mineral nutrition guidelines are issued to your stable.'
  },
  5: {
    tag: 'STAGE 05 • REGISTRATION & PASSPORT',
    title: 'Foaling, DNA Hair-Root Verification & Studbook Issue',
    desc: 'Upon birth, ASHWA issues the official Service Certificate and processes ISAG DNA hair-root parentage verification for IHSI, WAHO, or European Warmblood passport registration.'
  }
};

const SANCTUARY_HOTSPOTS = {
  stables: {
    zone: 'ZONE 01 • ARCHITECTURAL HERITAGE',
    title: 'Jodhpur Sandstone Colonnade Stables',
    desc: 'Hand-carved pink sandstone arches naturally regulate summer temperatures 9°C below ambient levels, paired with dust-free vulcanized rubber flooring, automatic Nelson waterers, and cross-ventilated 5m × 5m stallion suites.'
  },
  lab: {
    zone: 'ZONE 02 • EQUINE REPRODUCTIVE SCIENCE',
    title: 'ISO-7 Cryo-Genetics, ICSI & Hydrotherapy Wing',
    desc: 'Equipped with Hamilton-Thorne CASA sperm analyzers, micromanipulators for oocyte ICSI, a liquid nitrogen genetic vault storing 4,000+ doses, and a 2°C saltwater equine cold-spa.'
  },
  pastures: {
    zone: 'ZONE 03 • BIOMECHANICAL DEVELOPMENT',
    title: '450-Acre Limestone & Organic Lucerne Pastures',
    desc: 'Rolling Aravalli foothills rich in natural calcium carbonate build dense cortical cannon bone in growing foals, enclosed with horse-safe Horserail polymer fencing and shaded by ancient neem groves.'
  },
  manor: {
    zone: 'ZONE 04 • PATRON HOSPITALITY',
    title: 'The Patrons’ Sandstone Manor & Private Helipad',
    desc: 'Visiting breeders and international studbook inspectors enjoy private suites overlooking the floodlit Olympic fibre arena, complete with private helipad (ICAO: VAAW) arrival.'
  }
};

// ============================================================================
// UTILITIES
// ============================================================================
function showToast(message) {
  const toast = document.getElementById('toast');
  if (!toast) return;
  toast.textContent = message;
  toast.classList.remove('hidden');
  clearTimeout(window.__toastTimer);
  window.__toastTimer = setTimeout(() => toast.classList.add('hidden'), 2800);
}

function formatPrice(inrAmount) {
  const cfg = CURRENCY_RATES[currentCurrency];
  const converted = Math.round(inrAmount * cfg.rate);
  return `${cfg.symbol}${converted.toLocaleString(cfg.locale)}`;
}

function updateAllDisplayedPrices() {
  document.querySelectorAll('[data-price-inr]').forEach((el) => {
    const rawInr = Number(el.getAttribute('data-price-inr'));
    if (!Number.isNaN(rawInr)) {
      el.textContent = formatPrice(rawInr);
    }
  });
  renderRoster();
  runGeneticSimulation();
  updateShortlistBadge();
}

// ============================================================================
// LATEST HORSES ROSTER (Al Khashab-inspired clean centered cards)
// ============================================================================
let activeCategoryFilter = 'all';
let activeBreedFilter = 'all';
let activeSort = 'featured';
let searchQuery = '';

function renderRoster() {
  const grid = document.getElementById('roster-grid');
  if (!grid) return;

  updateCategoryCounts();

  let filtered = getAllHorses().filter((horse) => {
    const matchesCat = matchesCategory(horse, activeCategoryFilter);
    const matchesBreed = activeBreedFilter === 'all' || horse.breed === activeBreedFilter;
    const q = searchQuery.trim().toLowerCase();
    const matchesSearch =
      !q ||
      (horse.name || '').toLowerCase().includes(q) ||
      (horse.breedFull || '').toLowerCase().includes(q) ||
      (horse.coat || '').toLowerCase().includes(q) ||
      (horse.lineageShort || '').toLowerCase().includes(q) ||
      (horse.summary || '').toLowerCase().includes(q) ||
      (horse.sellerName || '').toLowerCase().includes(q) ||
      (horse.location || '').toLowerCase().includes(q);
    return matchesCat && matchesBreed && matchesSearch;
  });

  if (activeSort === 'score-desc') {
    filtered.sort((a, b) => (b.conformationScore || 0) - (a.conformationScore || 0));
  } else if (activeSort === 'fee-asc') {
    filtered.sort((a, b) => (a.studFeeInr || 0) - (b.studFeeInr || 0));
  } else if (activeSort === 'fee-desc') {
    filtered.sort((a, b) => (b.studFeeInr || 0) - (a.studFeeInr || 0));
  } else if (activeSort === 'height-desc') {
    filtered.sort((a, b) => (b.heightCm || 0) - (a.heightCm || 0));
  }

  if (filtered.length === 0) {
    grid.innerHTML = `
      <div style="grid-column: 1 / -1; text-align: center; padding: 48px; background: #FFFFFF; border: 1.5px solid var(--gold-border); border-radius: 10px;">
        <h3 style="font-family: var(--font-serif); font-size: 1.8rem; color: var(--espresso-dark); margin-bottom: 8px;">No Matching Bloodlines Found</h3>
        <p style="color: var(--text-muted); margin-bottom: 16px;">Try clearing your search query or switching filters.</p>
        <div style="display: flex; gap: 10px; justify-content: center; flex-wrap: wrap;">
          <button type="button" class="btn btn-outline-gold btn-sm" onclick="window.resetRosterFilters()">Reset All Filters</button>
          <a href="#sale-section" class="btn btn-gold btn-sm">+ List a Horse for Sale</a>
        </div>
      </div>
    `;
    return;
  }

  grid.innerHTML = filtered
    .map((horse) => {
      const isSaved = shortlistedIds.has(horse.id);
      const safeName = escapeHtml(horse.name);
      const safeLineage = escapeHtml(horse.lineageShort);
      const safeBreed = escapeHtml(horse.breed);
      const safeBreedFull = escapeHtml(horse.breedFull);
      const isBuy = horse.listingType === 'buy';
      const safeBadge = escapeHtml(
        horse.isUserSale ? (isBuy ? 'Wanted to Buy' : 'Available for Sale') : horse.statusLabel
      );
      const badgeClass = horse.isUserSale ? (isBuy ? 'buy-badge' : 'sale-badge') : '';
      const safeFeeType = escapeHtml(horse.feeType);
      const safeImg = safeImageSrc(horse.image);
      const safeId = escapeHtml(horse.id);
      return `
      <article class="horse-card" data-horse-id="${safeId}">
        <div class="horse-card-media" onclick="window.openHorseModal('${safeId}')">
          <img src="${safeImg}" alt="${safeName} — ${safeBreedFull}" loading="lazy" />
          <div class="card-badges-top">
            <span class="status-badge ${badgeClass}">${safeBadge}</span>
            <button type="button" class="shortlist-icon-btn ${isSaved ? 'saved' : ''}"
                    onclick="event.stopPropagation(); window.toggleShortlist('${safeId}')"
                    title="${isSaved ? 'Remove from Studbook' : 'Save to Studbook'}"
                    aria-label="Bookmark ${safeName}">
              ${isSaved ? '★' : '☆'}
            </button>
          </div>
        </div>

        <div class="horse-card-body">
          <h3 class="horse-name" onclick="window.openHorseModal('${safeId}')">${safeName}</h3>
          <div class="horse-lineage-line">(${safeLineage})</div>

          <div class="horse-meta-row">
            <span>${safeBreed}</span>
            <span>•</span>
            <span>${escapeHtml(horse.heightHh)} hh</span>
            <span>•</span>
            <span>${escapeHtml(horse.birthYear)}</span>
          </div>

          <div class="horse-card-footer">
            <div class="fee-block">
              <span class="fee-label">${safeFeeType}</span>
              <span class="fee-amount">${formatPrice(horse.studFeeInr)}</span>
            </div>
            <div class="card-action-btns">
              ${
                horse.isUserSale
                  ? `<button type="button" class="btn btn-danger-ghost btn-xs" onclick="window.deleteUserHorse('${safeId}')" title="Remove listing">Remove</button>`
                  : horse.category === 'stallion'
                  ? `<button type="button" class="btn btn-outline-gold btn-xs" onclick="window.selectSireInMatchmaker('${safeId}')">Pair Lab</button>`
                  : ''
              }
              <button type="button" class="btn btn-gold btn-xs" onclick="window.openHorseModal('${safeId}')">
                ${horse.isUserSale ? 'Details' : 'Pedigree'}
              </button>
            </div>
          </div>
        </div>
      </article>
    `;
    })
    .join('');
}

window.deleteUserHorse = function (horseId) {
  const target = userSaleHorses.find((h) => h.id === horseId);
  if (!target) return;
  userSaleHorses = userSaleHorses.filter((h) => h.id !== horseId);
  shortlistedIds.delete(horseId);
  saveUserHorses();
  deleteRecordFromExcel(`horse:${horseId}`);
  updateShortlistBadge();
  document.getElementById('horse-modal')?.classList.add('hidden');
  renderRoster();
  renderSaleBuyResults();
  showToast(`Removed "${target.name}".`);
};

window.resetRosterFilters = function () {
  activeCategoryFilter = 'all';
  activeBreedFilter = 'all';
  activeSort = 'featured';
  searchQuery = '';
  document.getElementById('roster-search').value = '';
  document.getElementById('breed-filter').value = 'all';
  document.getElementById('sort-select').value = 'featured';
  document.querySelectorAll('.filter-pill').forEach((btn) => {
    btn.classList.toggle('active', btn.dataset.filter === 'all');
  });
  renderRoster();
};

// ============================================================================
// INTERACTIVE BREEDING PAIRING LAB
// ============================================================================
let selectedSireId = 'rudra';
let mareMode = 'preset';
let selectedPresetMareId = 'indira-mare';

function renderMatchmakerSires() {
  const sireListEl = document.getElementById('matchmaker-sire-list');
  if (!sireListEl) return;
  const stallions = HORSES_DB.filter((h) => h.category === 'stallion');
  if (stallions.length > 0 && !stallions.some((s) => s.id === selectedSireId)) {
    selectedSireId = stallions[0].id;
  }

  sireListEl.innerHTML = stallions
    .map(
      (sire) => `
    <button type="button" class="sire-option-btn ${sire.id === selectedSireId ? 'active' : ''}" data-sire-id="${sire.id}">
      <img src="${sire.image}" alt="${sire.name}" />
      <div>
        <span class="sire-opt-title">${sire.name}</span>
        <span class="sire-opt-sub">${sire.breed} • ${sire.heightHh} hh • ${sire.conformationScore}/10</span>
      </div>
    </button>
  `
    )
    .join('');

  sireListEl.querySelectorAll('.sire-option-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      selectedSireId = btn.dataset.sireId;
      sireListEl.querySelectorAll('.sire-option-btn').forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      runGeneticSimulation();
    });
  });
}

function initMatchmakerUI() {
  renderMatchmakerSires();

  const presetMareListEl = document.getElementById('preset-mare-list');
  presetMareListEl.innerHTML = PRESET_MARES.map(
    (mare) => `
    <button type="button" class="sire-option-btn ${mare.id === selectedPresetMareId ? 'active' : ''}" data-mare-id="${mare.id}">
      <img src="${mare.image}" alt="${mare.name}" />
      <div>
        <span class="sire-opt-title">${mare.name}</span>
        <span class="sire-opt-sub">${mare.breed} • ${mare.height} hh • ${mare.coatLabel}</span>
      </div>
    </button>
  `
  ).join('');

  presetMareListEl.querySelectorAll('.sire-option-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      selectedPresetMareId = btn.dataset.mareId;
      presetMareListEl.querySelectorAll('.sire-option-btn').forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      runGeneticSimulation();
    });
  });

  document.querySelectorAll('.mare-tab').forEach((tab) => {
    tab.addEventListener('click', () => {
      mareMode = tab.dataset.mareMode;
      document.querySelectorAll('.mare-tab').forEach((t) => t.classList.remove('active'));
      tab.classList.add('active');
      document.getElementById('preset-mare-panel').classList.toggle('hidden', mareMode !== 'preset');
      document.getElementById('custom-mare-panel').classList.toggle('hidden', mareMode !== 'custom');
      runGeneticSimulation();
    });
  });

  ['custom-mare-name', 'custom-mare-breed', 'custom-mare-coat', 'custom-mare-height', 'custom-mare-goal'].forEach(
    (id) => {
      const el = document.getElementById(id);
      if (el) {
        el.addEventListener('input', runGeneticSimulation);
        el.addEventListener('change', runGeneticSimulation);
      }
    }
  );

  runGeneticSimulation();
}

function calculateCoatProbabilities(sireCoat, damCoat) {
  if (sireCoat === 'grey' || damCoat === 'grey') {
    return [
      { label: 'Silver / Dapple Grey (G/g)', pct: 50 },
      { label: 'Jet Black / Dark Bay Base', pct: 32 },
      { label: 'Mahogany Bay / Chestnut', pct: 18 }
    ];
  }
  if (sireCoat === 'cream' || damCoat === 'cream') {
    return [
      { label: 'Golden Buckskin / Palomino', pct: 50 },
      { label: 'Mahogany Bay / Black Base', pct: 35 },
      { label: 'Smoky Cream / Chestnut', pct: 15 }
    ];
  }
  if (sireCoat === 'black' && damCoat === 'black') {
    return [
      { label: 'Homozygous Jet Black', pct: 88 },
      { label: 'Dark Seal Bay', pct: 12 }
    ];
  }
  if (sireCoat === 'chestnut' && damCoat === 'chestnut') {
    return [{ label: 'Copper Chestnut (e/e)', pct: 100 }];
  }
  return [
    { label: 'Royal Bay / Seal Brown', pct: 52 },
    { label: 'Jet Black (E/- a/a)', pct: 30 },
    { label: 'Copper Chestnut (e/e)', pct: 18 }
  ];
}

function runGeneticSimulation() {
  const sire = HORSES_DB.find((h) => h.id === selectedSireId) || HORSES_DB[0];
  let dam;

  if (mareMode === 'preset') {
    const pm = PRESET_MARES.find((m) => m.id === selectedPresetMareId) || PRESET_MARES[0];
    dam = {
      name: pm.name,
      breed: pm.breed,
      coat: pm.coat,
      height: pm.height,
      goal: pm.goal
    };
  } else {
    dam = {
      name: document.getElementById('custom-mare-name')?.value || 'Client Broodmare',
      breed: document.getElementById('custom-mare-breed')?.value || 'Marwari',
      coat: document.getElementById('custom-mare-coat')?.value || 'bay',
      height: parseFloat(document.getElementById('custom-mare-height')?.value || '16.0'),
      goal: document.getElementById('custom-mare-goal')?.value || 'conformation'
    };
  }

  const avgHeight = ((sire.heightHh + dam.height) / 2).toFixed(1);
  const minH = (parseFloat(avgHeight) - 0.1).toFixed(1);
  const maxH = (parseFloat(avgHeight) + 0.1).toFixed(1);

  const isCrossbreed = sire.breed !== dam.breed;
  const coi = isCrossbreed ? '0.00% (Outcross)' : '0.84% (<2%)';
  const foalBreedLabel =
    sire.breed === dam.breed ? `Purebred ${sire.breed}` : `${sire.breed} × ${dam.breed}`;

  const coatProbs = calculateCoatProbabilities(sire.coatKey, dam.coat);
  const goalBonus = dam.goal === 'dressage' ? 2 : dam.goal === 'endurance' ? 2 : 1;
  const projConformation = Math.min(99, Math.round(sire.traits.conformation * 0.99));
  const projMovement = Math.min(99, Math.round((sire.traits.movement + goalBonus) * 0.98));
  const projStamina = Math.min(99, Math.round(sire.traits.stamina * 0.98));
  const projTemperament = Math.min(99, Math.round(sire.traits.temperament * 0.99));

  const outEl = document.getElementById('matchmaker-results');
  if (!outEl) return;

  outEl.innerHTML = `
    <div class="sim-header">
      <div>
        <span class="mono-tag">PROJECTED 2027 FOAL REPORT</span>
        <h3 class="sim-pairing-names">${sire.name} × ${dam.name}</h3>
      </div>
      <span class="coi-badge">COI: ${coi}</span>
    </div>

    <div class="sim-kpi-grid">
      <div class="sim-kpi-box">
        <span>Registry</span>
        <strong>${foalBreedLabel}</strong>
      </div>
      <div class="sim-kpi-box">
        <span>Mature Height</span>
        <strong>${minH} – ${maxH} hh</strong>
      </div>
      <div class="sim-kpi-box">
        <span>Genetic Risk</span>
        <strong class="text-emerald">0.0% Clear</strong>
      </div>
    </div>

    <div class="coat-prob-section">
      <span class="sub-heading-mono">Coat Phenotype Inheritance Probability</span>
      <div class="coat-bars">
        ${coatProbs
          .map(
            (c) => `
          <div class="coat-bar-row">
            <span>${c.label}</span>
            <div class="bar-track">
              <div class="bar-fill" style="width: ${c.pct}%"></div>
            </div>
            <strong style="font-family: var(--font-mono); text-align: right; color: var(--gold-deep);">${c.pct}%</strong>
          </div>
        `
          )
          .join('')}
      </div>
    </div>

    <div class="trait-proj-section">
      <span class="sub-heading-mono">Projected Foal Conformation &amp; Athletic Index</span>
      <div class="trait-grid-bars">
        <div class="trait-mini-item">
          <div class="trait-mini-top"><span>Breed Type &amp; Frame</span><strong>${projConformation}/100</strong></div>
          <div class="bar-track"><div class="bar-fill" style="width: ${projConformation}%"></div></div>
        </div>
        <div class="trait-mini-item">
          <div class="trait-mini-top"><span>Gait &amp; Elasticity</span><strong>${projMovement}/100</strong></div>
          <div class="bar-track"><div class="bar-fill" style="width: ${projMovement}%"></div></div>
        </div>
        <div class="trait-mini-item">
          <div class="trait-mini-top"><span>Stamina &amp; Recovery</span><strong>${projStamina}/100</strong></div>
          <div class="bar-track"><div class="bar-fill" style="width: ${projStamina}%"></div></div>
        </div>
        <div class="trait-mini-item">
          <div class="trait-mini-top"><span>Trainability &amp; Mind</span><strong>${projTemperament}/100</strong></div>
          <div class="bar-track"><div class="bar-fill" style="width: ${projTemperament}%"></div></div>
        </div>
      </div>
    </div>

    <div style="display: flex; align-items: center; justify-content: space-between; gap: 14px; flex-wrap: wrap; padding-top: 16px; border-top: 1px solid var(--gold-border);">
      <div>
        <span style="font-size: 0.7rem; text-transform: uppercase; color: var(--text-muted); display: block;">Estimated Stud Contract (incl. LFG)</span>
        <strong style="font-family: var(--font-serif); font-size: 1.6rem; color: var(--espresso-dark);">${formatPrice(sire.studFeeInr)}</strong>
      </div>
      <button type="button" class="btn btn-gold btn-sm" onclick="window.prefillBookingFromMatch('${sire.id}', '${dam.name.replace(/'/g, "\\'")}')">
        Reserve This Pairing →
      </button>
    </div>
  `;
}

window.selectSireInMatchmaker = function (sireId) {
  selectedSireId = sireId;
  document.querySelectorAll('#matchmaker-sire-list .sire-option-btn').forEach((btn) => {
    btn.classList.toggle('active', btn.dataset.sireId === sireId);
  });
  runGeneticSimulation();
  document.getElementById('matchmaker-section')?.scrollIntoView({ behavior: 'smooth' });
};

window.prefillBookingFromMatch = function (sireId, damName) {
  const sire = HORSES_DB.find((h) => h.id === sireId);
  const horseInput = document.getElementById('booking-horse');
  const notesEl = document.getElementById('booking-notes');

  if (sire && horseInput) {
    horseInput.value = `${sire.name} (${sire.breed} ${sire.genderLabel || 'Horse'})`;
  }
  if (notesEl && sire) {
    notesEl.value = `Breeding Pairing Lab Selection: Sire ${sire.name} (${sire.regNo}) × Dam "${damName}". Requesting veterinary breeding contract & semen dispatch schedule.`;
  }
  document.getElementById('booking-section')?.scrollIntoView({ behavior: 'smooth' });
};

// ============================================================================
// AL KHASHAB-STYLE HORSE PROFILE MODAL & 3-GEN HORIZONTAL PEDIGREE BRACKET
// ============================================================================
function renderGalleryStrip(horse) {
  const imgs = (horse.gallery && horse.gallery.length ? horse.gallery : [horse.image]).map(safeImageSrc);
  const len = imgs.length;
  const prevIdx = (currentGalleryIndex - 1 + len) % len;
  const nextIdx = (currentGalleryIndex + 1) % len;
  const safeName = escapeHtml(horse.name);
  const safeId = escapeHtml(horse.id);

  return `
    <div class="gallery-slide side-dim"><img src="${imgs[prevIdx]}" alt="${safeName} view" /></div>
    <div class="gallery-slide"><img src="${imgs[currentGalleryIndex]}" alt="${safeName} featured portrait" /></div>
    <div class="gallery-slide side-dim"><img src="${imgs[nextIdx]}" alt="${safeName} view" /></div>
    <button type="button" class="gallery-arrow-btn prev" onclick="window.stepModalGallery('${safeId}', -1)" aria-label="Previous image">‹</button>
    <button type="button" class="gallery-arrow-btn next" onclick="window.stepModalGallery('${safeId}', 1)" aria-label="Next image">›</button>
  `;
}

window.stepModalGallery = function (horseId, delta) {
  const horse = getAllHorses().find((h) => h.id === horseId);
  if (!horse) return;
  const len = (horse.gallery || [horse.image]).length;
  currentGalleryIndex = (currentGalleryIndex + delta + len) % len;
  const strip = document.getElementById('modal-gallery-strip');
  if (strip) strip.innerHTML = renderGalleryStrip(horse);
};

window.openHorseModal = function (horseId) {
  const horse = getAllHorses().find((h) => h.id === horseId);
  if (!horse) return;

  currentGalleryIndex = 1 < (horse.gallery || []).length ? 1 : 0;
  const modal = document.getElementById('horse-modal');
  const body = document.getElementById('horse-modal-body');

  const safeName = escapeHtml(horse.name);
  const safeLineage = escapeHtml(horse.lineageShort);
  const safeBreeder = escapeHtml(horse.breeder);
  const safeGender = escapeHtml(horse.genderLabel);
  const safeCoat = escapeHtml(horse.coat);
  const safeSummary = escapeHtml(horse.summary);
  const safeFeeType = escapeHtml(horse.feeType);
  const safeId = escapeHtml(horse.id);
  const telHref = horse.sellerPhone ? 'tel:' + String(horse.sellerPhone).replace(/[^+\d]/g, '') : '';

  body.innerHTML = `
    <!-- Solid Gold Banner Header -->
    <div class="gold-banner-header">
      <h2 id="modal-horse-title">${safeName}</h2>
      <p>( ${safeLineage} )</p>
    </div>

    <!-- 3-Panel Gallery Strip -->
    <div class="profile-gallery-strip" id="modal-gallery-strip">
      ${renderGalleryStrip(horse)}
    </div>

    <!-- Thin Maroon Accent Bar -->
    <div class="maroon-hairline"></div>

    <!-- Centered About Horse + 2-Col Specs + Horizontal Gold Pedigree Tree -->
    <div class="profile-body-inner">
      <div class="section-heading-royal" style="margin-bottom: 22px;">
        <h3 class="heading-main" style="font-size: 1.7rem;">About ${safeName}</h3>
        ${ORNAMENT_SVG}
      </div>

      <div class="about-specs-grid">
        <div class="about-spec-row">
          <span class="about-spec-label">${horse.isUserSale ? (horse.listingType === 'buy' ? 'Buyer Name:' : 'Seller / Owner:') : 'Breeder:'}</span>
          <span class="about-spec-val">${horse.isUserSale ? escapeHtml(horse.sellerName || horse.breeder) : safeBreeder}</span>
        </div>
        <div class="about-spec-row">
          <span class="about-spec-label">Gender:</span>
          <span class="about-spec-val">${safeGender}</span>
        </div>
        <div class="about-spec-row">
          <span class="about-spec-label">Color:</span>
          <span class="about-spec-val">${safeCoat}</span>
        </div>
        <div class="about-spec-row">
          <span class="about-spec-label">Year Foaled:</span>
          <span class="about-spec-val">${escapeHtml(horse.birthYear)}</span>
        </div>
        <div class="about-spec-row">
          <span class="about-spec-label">Height:</span>
          <span class="about-spec-val">${escapeHtml(horse.heightHh)} hh (${escapeHtml(horse.heightCm)} cm)</span>
        </div>
        <div class="about-spec-row">
          <span class="about-spec-label">${safeFeeType}:</span>
          <span class="about-spec-val" style="color: var(--gold-deep);">${formatPrice(horse.studFeeInr)}</span>
        </div>
      </div>

      ${
        horse.isUserSale
          ? `<div class="sale-seller-box">
              <span class="mono-tag">${horse.listingType === 'buy' ? 'BUYER REQUIREMENT REQUEST' : 'DIRECT OWNER SALE LISTING'}</span>
              <p style="margin-top: 6px; font-size: 0.9rem; color: var(--text-body);">
                Listed by <strong>${escapeHtml(horse.sellerName)}</strong>${horse.location ? ` • ${escapeHtml(horse.location)}` : ''} • Contact: <strong>${escapeHtml(horse.sellerPhone)}</strong>
              </p>
            </div>`
          : ''
      }

      <p class="profile-summary-text">${safeSummary}</p>

      <div class="dna-panel-pills">
        ${(horse.dnaPanel || []).map((p) => `<span class="dna-pill">✓ ${escapeHtml(p)}</span>`).join('')}
      </div>

      <!-- Classic Al-Khashab Horizontal 3-Generation Gold Bracket Pedigree -->
      <div class="section-heading-royal" style="margin-bottom: 18px;">
        <h3 class="heading-main" style="font-size: 1.7rem;">${safeName} Pedigree</h3>
        ${ORNAMENT_SVG}
      </div>

      <div class="pedigree-bracket-wrap">
        <div class="pedigree-bracket">
          <div class="ped-gen-col has-connector">
            ${(horse.bracket?.parents || []).map((p) => `<div class="ped-box">${escapeHtml(p)}</div>`).join('')}
          </div>
          <div class="ped-gen-col has-connector">
            ${(horse.bracket?.grandparents || []).map((g) => `<div class="ped-box">${escapeHtml(g)}</div>`).join('')}
          </div>
          <div class="ped-gen-col">
            ${(horse.bracket?.greatGrandparents || []).map((gg) => `<div class="ped-box">${escapeHtml(gg)}</div>`).join('')}
          </div>
        </div>
      </div>

      <div style="max-width: 720px; margin: 0 auto 24px; text-align: center;">
        <span class="sub-heading-mono">${horse.isUserSale ? 'Listing Highlights' : 'Championship &amp; Progeny Honors'}</span>
        <ul style="list-style: none; color: var(--text-body); font-size: 0.88rem; display: flex; flex-direction: column; gap: 6px;">
          ${(horse.achievements || []).map((a) => `<li>• ${escapeHtml(a)}</li>`).join('')}
        </ul>
      </div>

      <div class="profile-modal-actions">
        <button type="button" class="btn btn-outline-gold btn-sm" onclick="window.toggleShortlist('${safeId}'); window.openHorseModal('${safeId}');">
          ${shortlistedIds.has(horse.id) ? '★ Saved in Studbook' : '☆ Save to Studbook'}
        </button>
        ${
          horse.isUserSale
            ? `${telHref ? `<a href="${telHref}" class="btn btn-gold btn-sm">${horse.listingType === 'buy' ? 'Call Buyer' : 'Call Seller'} (${escapeHtml(horse.sellerPhone)})</a>` : ''}
               <button type="button" class="btn btn-danger-ghost btn-sm" onclick="window.deleteUserHorse('${safeId}')">${horse.listingType === 'buy' ? 'Remove Request' : 'Remove Listing'}</button>`
            : `<button type="button" class="btn btn-gold btn-sm" onclick="window.bookDirectHorse('${safeId}')">Reserve Contract / Inquire →</button>`
        }
      </div>
    </div>
  `;

  modal.classList.remove('hidden');
};

window.bookDirectHorse = function (horseId) {
  document.getElementById('horse-modal')?.classList.add('hidden');
  window.prefillBookingFromMatch(horseId, 'Approved Client Mare');
};

// ============================================================================
// SHORTLIST / STUD DOSSIER MANAGEMENT
// ============================================================================
window.toggleShortlist = function (horseId) {
  if (shortlistedIds.has(horseId)) {
    shortlistedIds.delete(horseId);
    showToast('Removed from Studbook.');
  } else {
    shortlistedIds.add(horseId);
    showToast('Added to Studbook.');
  }
  updateShortlistBadge();
  renderRoster();
};

function updateShortlistBadge() {
  const badge = document.getElementById('shortlist-count');
  if (badge) badge.textContent = shortlistedIds.size;
}

function openDossierModal() {
  const modal = document.getElementById('dossier-modal');
  const body = document.getElementById('dossier-modal-body');
  const savedHorses = getAllHorses().filter((h) => shortlistedIds.has(h.id));

  body.innerHTML = `
    <span class="mono-tag">ASHWA STUD PATRON PORTFOLIO</span>
    <h2 id="dossier-modal-title" style="font-family: var(--font-serif); font-size: 2rem; color: var(--espresso-dark); margin: 4px 0 14px;">Your Shortlisted Studbook (${savedHorses.length})</h2>
    ${
      savedHorses.length === 0
        ? `<p style="color: var(--text-muted); padding: 20px 0;">You have not bookmarked any horses yet. Click the ★ icon on any horse card to build your studbook.</p>`
        : `<div style="display: flex; flex-direction: column; gap: 12px; margin-bottom: 22px;">
            ${savedHorses
              .map(
                (h) => `
              <div style="display: flex; align-items: center; justify-content: space-between; gap: 14px; background: var(--bg-cream); padding: 12px 16px; border: 1px solid var(--gold-border); border-radius: 8px;">
                <div style="display: flex; align-items: center; gap: 12px;">
                  <img src="${safeImageSrc(h.image)}" alt="${escapeHtml(h.name)}" style="width: 56px; height: 56px; border-radius: 6px; object-fit: cover; border: 1px solid var(--gold);" />
                  <div>
                    <strong style="font-family: var(--font-serif); font-size: 1.2rem; color: var(--espresso-dark); display: block;">${escapeHtml(h.name)}</strong>
                    <span style="font-size: 0.78rem; color: var(--text-muted);">${escapeHtml(h.breedFull)} • ${escapeHtml(h.regNo)}</span>
                  </div>
                </div>
                <div style="text-align: right;">
                  <strong style="color: var(--gold-deep); font-family: var(--font-mono); display: block;">${formatPrice(h.studFeeInr)}</strong>
                  <button type="button" style="background: none; border: none; color: #9E3232; font-size: 0.75rem; font-weight: 600; cursor: pointer;" onclick="window.toggleShortlist('${escapeHtml(h.id)}'); openDossierModal();">Remove</button>
                </div>
              </div>
            `
              )
              .join('')}
          </div>
          <button type="button" class="btn btn-gold btn-sm full-width" onclick="document.getElementById('dossier-modal').classList.add('hidden'); document.getElementById('booking-section').scrollIntoView({behavior:'smooth'});">
            Proceed to Official Stud Reservation →
          </button>`
    }
  `;
  modal.classList.remove('hidden');
}

// ============================================================================
// HORSE SALE LISTING SUBMISSION (saves locally & appears in All Genders + Category)
// ============================================================================
// ============================================================================
// SALE / BUY RADIO MODE & LISTING SUBMISSION (Default: Sale)
// ============================================================================
let activeSaleBuyMode = 'sale';

function getEntryListingType(horse) {
  return horse && horse.listingType === 'buy' ? 'buy' : 'sale';
}

function renderSaleBuyResults() {
  const grid = document.getElementById('sale-buy-results-grid');
  const tagEl = document.getElementById('sale-results-tag');
  const titleEl = document.getElementById('sale-results-title');
  const salePill = document.getElementById('sale-count-pill');
  const buyPill = document.getElementById('buy-count-pill');
  const sidebarCount = document.getElementById('user-sale-count');
  const sidebarLabel = document.getElementById('sale-counter-label');

  const saleItems = userSaleHorses.filter((h) => getEntryListingType(h) === 'sale');
  const buyItems = userSaleHorses.filter((h) => getEntryListingType(h) === 'buy');
  const isBuy = activeSaleBuyMode === 'buy';
  const visible = isBuy ? buyItems : saleItems;

  if (salePill) salePill.textContent = `Sale: ${saleItems.length}`;
  if (buyPill) buyPill.textContent = `Buy: ${buyItems.length}`;
  if (sidebarCount) sidebarCount.textContent = String(visible.length);
  if (sidebarLabel) sidebarLabel.textContent = isBuy ? 'Active Buy Requests' : 'Active Sale Listings';
  if (tagEl) tagEl.textContent = isBuy ? 'CURRENTLY SHOWING: BUY' : 'CURRENTLY SHOWING: SALE';
  if (titleEl) {
    titleEl.textContent = isBuy
      ? `Buyer Horse Requirements (${visible.length})`
      : `Horses Available for Sale (${visible.length})`;
  }

  if (!grid) return;

  if (visible.length === 0) {
    grid.innerHTML = `
      <div style="grid-column: 1 / -1; text-align: center; padding: 36px 20px; background: #FFFFFF; border: 1.5px solid var(--gold-border); border-radius: 10px;">
        <h4 style="font-family: var(--font-serif); font-size: 1.55rem; color: var(--espresso-dark); margin-bottom: 6px;">
          ${isBuy ? 'No Buy Requests Added Yet' : 'No Sale Listings Added Yet'}
        </h4>
        <p style="color: var(--text-muted); font-size: 0.88rem;">
          ${isBuy ? 'Fill out the Buy form above to post your horse requirement and budget.' : 'Fill out the Sale form above to publish a horse with its asking price.'}
        </p>
      </div>
    `;
    return;
  }

  grid.innerHTML = visible
    .map((horse) => {
      const safeId = escapeHtml(horse.id);
      const safeName = escapeHtml(horse.name);
      const safeLineage = escapeHtml(horse.lineageShort);
      const safeBreed = escapeHtml(horse.breed);
      const safeImg = safeImageSrc(horse.image);
      const safePhone = escapeHtml(horse.sellerPhone || '');
      const telHref = horse.sellerPhone ? 'tel:' + String(horse.sellerPhone).replace(/[^+\d]/g, '') : '';
      const badgeLabel = isBuy ? 'Wanted to Buy' : 'Available for Sale';
      const badgeClass = isBuy ? 'buy-badge' : 'sale-badge';
      const priceLabel = isBuy ? 'Max Budget' : 'Asking Price';

      return `
      <article class="horse-card" data-horse-id="${safeId}">
        <div class="horse-card-media" onclick="window.openHorseModal('${safeId}')">
          <img src="${safeImg}" alt="${safeName}" loading="lazy" />
          <div class="card-badges-top">
            <span class="status-badge ${badgeClass}">${badgeLabel}</span>
            <span class="status-badge">${escapeHtml(horse.genderLabel || horse.category)}</span>
          </div>
        </div>
        <div class="horse-card-body">
          <h3 class="horse-name" onclick="window.openHorseModal('${safeId}')">${safeName}</h3>
          <div class="horse-lineage-line">(${safeLineage})</div>
          <div class="horse-meta-row">
            <span>${safeBreed}</span>
            <span>•</span>
            <span>${escapeHtml(horse.heightHh)} hh</span>
            <span>•</span>
            <span>${escapeHtml(horse.location || 'India')}</span>
          </div>
          <div class="horse-card-footer">
            <div class="fee-block">
              <span class="fee-label">${priceLabel}</span>
              <span class="fee-amount">${formatPrice(horse.studFeeInr)}</span>
            </div>
            <div class="card-action-btns">
              <button type="button" class="btn btn-danger-ghost btn-xs" onclick="window.deleteUserHorse('${safeId}')">Remove</button>
              ${telHref ? `<a href="${telHref}" class="btn btn-outline-gold btn-xs" title="${safePhone}">Call</a>` : ''}
              <button type="button" class="btn btn-gold btn-xs" onclick="window.openHorseModal('${safeId}')">Details</button>
            </div>
          </div>
        </div>
      </article>
      `;
    })
    .join('');
}

function applySaleBuyModeUI(mode) {
  activeSaleBuyMode = mode === 'buy' ? 'buy' : 'sale';
  const isBuy = activeSaleBuyMode === 'buy';

  document.getElementById('sale-radio-label')?.classList.toggle('active', !isBuy);
  document.getElementById('buy-radio-label')?.classList.toggle('active', isBuy);

  const formHeading = document.getElementById('sale-form-heading');
  const nameLabel = document.getElementById('sale-name-label');
  const nameInput = document.getElementById('sale-name');
  const priceLabel = document.getElementById('sale-price-label');
  const priceInput = document.getElementById('sale-price');
  const coatLabel = document.getElementById('sale-coat-label');
  const heightLabel = document.getElementById('sale-height-label');
  const yearLabel = document.getElementById('sale-year-label');
  const sellerLabel = document.getElementById('sale-seller-label');
  const sellerInput = document.getElementById('sale-seller');
  const photoGroup = document.getElementById('sale-photo-group');
  const photoLabel = document.getElementById('sale-photo-label');
  const summaryLabel = document.getElementById('sale-summary-label');
  const summaryInput = document.getElementById('sale-summary');
  const submitBtn = document.getElementById('sale-submit-btn');
  const infoTag = document.getElementById('sale-info-tag');
  const infoHeading = document.getElementById('sale-info-heading');
  const infoDesc = document.getElementById('sale-info-desc');

  if (formHeading) formHeading.textContent = isBuy ? 'Add Horse Requirement & Budget (Buy)' : 'Add Horse Detail & Asking Price (Sale)';
  if (nameLabel) nameLabel.textContent = isBuy ? 'Requirement Title / Preferred Name *' : 'Horse Name *';
  if (nameInput) nameInput.placeholder = isBuy ? 'e.g., Looking for Black Marwari Stallion' : 'e.g., Chetak Pratap';
  if (priceLabel) priceLabel.textContent = isBuy ? 'Budget (₹ INR) *' : 'Asking Price (₹ INR) *';
  if (priceInput) priceInput.placeholder = isBuy ? 'e.g., 600000' : 'e.g., 850000';
  if (coatLabel) coatLabel.textContent = isBuy ? 'Preferred Coat Color *' : 'Coat Color *';
  if (heightLabel) heightLabel.textContent = isBuy ? 'Preferred Height (hh) *' : 'Height (hh) *';
  if (yearLabel) yearLabel.textContent = isBuy ? 'Preferred Foal Year *' : 'Year Foaled *';
  if (sellerLabel) sellerLabel.textContent = isBuy ? 'Buyer Name *' : 'Owner / Seller Name *';
  if (sellerInput) sellerInput.placeholder = isBuy ? 'e.g., Rajeshwar Patel' : 'e.g., Thakur Vikram Singh';
  if (photoGroup) photoGroup.classList.toggle('hidden', isBuy);
  if (photoLabel) photoLabel.textContent = 'Horse Photo (Upload or Choose Default Portrait)';
  if (summaryLabel) summaryLabel.textContent = isBuy ? 'Required Traits, Purpose & Notes' : 'Horse Details, Training & Achievements';
  if (summaryInput) {
    summaryInput.placeholder = isBuy
      ? 'Describe desired ear curve, temperament, riding/breeding purpose, or preferred timeline...'
      : 'Share temperament, gait, show ring achievements, vaccination/DNA status, or transport availability...';
  }
  if (submitBtn) submitBtn.textContent = isBuy ? 'Publish Buy Request to ASHWA →' : 'Publish Sale Listing to ASHWA →';
  if (infoTag) infoTag.textContent = isBuy ? 'BUYER REQUIREMENTS' : 'DIRECT OWNER SALE LISTINGS';
  if (infoHeading) infoHeading.textContent = isBuy ? 'Post What Horse You Want to Buy' : 'Publish Your Horse for Sale';
  if (infoDesc) {
    infoDesc.innerHTML = isBuy
      ? 'Looking for a Royal Marwari stallion, broodmare, filly, or colt? Choose <strong>Buy</strong> to share your budget and preferred traits so owners can contact you.'
      : 'Offering a Royal Marwari stallion, foundation broodmare, filly, or colt? Choose <strong>Sale</strong> to add your horse detail and asking price so buyers can view and call you directly.';
  }

  renderSaleBuyResults();
}

function initSaleForm() {
  const form = document.getElementById('sale-horse-form');
  if (!form) return;

  const photoInput = document.getElementById('sale-photo-input');
  const presetSelect = document.getElementById('sale-preset-photo');
  const previewImg = document.getElementById('sale-photo-preview');
  const photoStatus = document.getElementById('sale-photo-status');
  const categorySelect = document.getElementById('sale-category');

  // Wire Sale / Buy radio buttons (default: Sale)
  document.querySelectorAll('input[name="saleBuyMode"]').forEach((radio) => {
    radio.addEventListener('change', (e) => {
      applySaleBuyModeUI(e.target.value);
    });
  });

  // Apply initial default Sale UI & render visible Sale listings
  applySaleBuyModeUI('sale');

  let uploadedPhotoDataUrl = '';

  const DEFAULT_PHOTO_BY_CATEGORY = {
    stallion: 'assets/images/marwari-rudra.jpg',
    mare: 'assets/images/marwari-indira.jpg',
    filly: 'assets/images/marwari-indira.jpg',
    colt: 'assets/images/mare-tara-foal.jpg'
  };

  categorySelect?.addEventListener('change', () => {
    if (!uploadedPhotoDataUrl && presetSelect) {
      const next = DEFAULT_PHOTO_BY_CATEGORY[categorySelect.value] || 'assets/images/marwari-rudra.jpg';
      presetSelect.value = next;
      if (previewImg) previewImg.src = next;
    }
  });

  presetSelect?.addEventListener('change', () => {
    uploadedPhotoDataUrl = '';
    if (previewImg) previewImg.src = presetSelect.value;
    if (photoStatus) photoStatus.textContent = 'Using selected default portrait.';
  });

  photoInput?.addEventListener('change', async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      uploadedPhotoDataUrl = await resizeImageToDataUrl(file);
      if (previewImg) previewImg.src = uploadedPhotoDataUrl;
      if (photoStatus) photoStatus.textContent = `Uploaded photo: ${file.name}`;
    } catch {
      showToast('Could not read that image. Please try a JPG, PNG, or WebP.');
    }
  });

  form.addEventListener('submit', (e) => {
    e.preventDefault();

    const listingType =
      form.querySelector('input[name="saleBuyMode"]:checked')?.value === 'buy' ? 'buy' : 'sale';
    const isBuy = listingType === 'buy';

    const name = document.getElementById('sale-name').value.trim();
    const category = document.getElementById('sale-category').value;
    const breed = document.getElementById('sale-breed').value;
    const priceInr = Number(document.getElementById('sale-price').value);
    const coat = document.getElementById('sale-coat').value.trim();
    const heightHh = parseFloat(document.getElementById('sale-height').value) || 15.3;
    const birthYear = parseInt(document.getElementById('sale-year').value, 10) || 2022;
    const location = document.getElementById('sale-location').value.trim();
    const sire = document.getElementById('sale-sire').value.trim() || 'Any / Open Lineage';
    const dam = document.getElementById('sale-dam').value.trim() || 'Any / Open Lineage';
    const sellerName = document.getElementById('sale-seller').value.trim();
    const sellerPhone = document.getElementById('sale-phone').value.trim();
    const summaryInput = document.getElementById('sale-summary').value.trim();

    if (!name || !priceInr || priceInr <= 0 || !coat || !sellerName || !sellerPhone) {
      showToast(`Please complete all required ${isBuy ? 'buy requirement' : 'sale listing'} fields.`);
      return;
    }

    const genderLabelMap = {
      stallion: 'Stallion',
      mare: 'Mare',
      filly: 'Filly',
      colt: 'Colt'
    };
    const categoryPluralMap = {
      stallion: 'Stallions',
      mare: 'Mares',
      filly: 'Fillies',
      colt: 'Colts'
    };
    const chosenImg = uploadedPhotoDataUrl || presetSelect?.value || DEFAULT_PHOTO_BY_CATEGORY[category] || 'assets/images/marwari-rudra.jpg';
    const id = (isBuy ? 'buy-' : 'sale-') + Date.now();
    const regNo = (isBuy ? 'BUY-' : 'SALE-') + new Date().getFullYear() + '-' + String(Math.floor(100 + Math.random() * 900));

    const newHorse = {
      id,
      name,
      listingType,
      genderLabel: genderLabelMap[category] || 'Stallion',
      breeder: sellerName,
      sellerName,
      sellerPhone,
      location,
      isUserSale: true,
      category,
      statusLabel: isBuy ? 'Wanted to Buy' : 'Available for Sale',
      breed,
      breedFull: `${breed} (${genderLabelMap[category] || 'Horse'}) — ${isBuy ? 'Wanted to Buy' : 'Available for Sale'}`,
      regNo,
      coat,
      coatKey: coat.toLowerCase().includes('grey') || coat.toLowerCase().includes('white')
        ? 'grey'
        : coat.toLowerCase().includes('chestnut')
        ? 'chestnut'
        : coat.toLowerCase().includes('buckskin') || coat.toLowerCase().includes('cream')
        ? 'cream'
        : coat.toLowerCase().includes('bay')
        ? 'bay'
        : 'black',
      heightHh: Number(heightHh.toFixed(1)),
      heightCm: Math.round((Math.floor(heightHh) * 4 + Math.round((heightHh - Math.floor(heightHh)) * 10)) * 2.54),
      birthYear,
      conformationScore: 9.0,
      fertilityRate: isBuy ? 'Wanted' : 'Available for Sale',
      studFeeInr: Math.round(priceInr),
      feeType: isBuy ? 'Max Budget' : 'Asking Price',
      image: chosenImg,
      gallery: [chosenImg, 'assets/images/estate-sanctuary.jpg', chosenImg],
      lineageShort: `${sire} × ${dam}`,
      summary:
        summaryInput ||
        (isBuy
          ? `${sellerName}${location ? ` (${location})` : ''} is looking to buy a ${coat.toLowerCase()} ${breed} ${genderLabelMap[category].toLowerCase()}, ~${heightHh} hh, around ${birthYear}.`
          : `Available for direct sale by ${sellerName}${location ? ` in ${location}` : ''}. Well-handled ${coat.toLowerCase()} ${breed} ${genderLabelMap[category].toLowerCase()}, ${heightHh} hh, foaled ${birthYear}.`),
      dnaPanel: [
        isBuy ? 'Buyer Requirement' : 'Direct Owner Listing',
        location ? `Location: ${location}` : 'India',
        isBuy ? 'Contact Buyer with Matches' : 'Contact Seller to Verify Papers'
      ],
      bracket: {
        parents: [sire.toUpperCase(), dam.toUpperCase()],
        grandparents: ['LINEAGE ON REQUEST', 'LINEAGE ON REQUEST', 'LINEAGE ON REQUEST', 'LINEAGE ON REQUEST'],
        greatGrandparents: ['CONTACT', isBuy ? 'BUYER' : 'SELLER', 'FOR FULL', 'PEDIGREE', 'RECORDS', 'AND', 'DNA', 'PAPERS']
      },
      achievements: [
        `${isBuy ? 'Buy request' : 'Sale listing'} posted by ${sellerName} (${sellerPhone})`,
        location ? `Location: ${location}` : 'Contact directly for location & viewing details',
        `Category: ${categoryPluralMap[category]} • ${isBuy ? 'Max Budget' : 'Asking Price'}: ${formatPrice(Math.round(priceInr))}`
      ]
    };

    userSaleHorses.unshift(newHorse);
    saveUserHorses();

    // Persist to data/records.xlsx via server API
    saveRecordToExcel({
      uid: `horse:${newHorse.id}`,
      type: isBuy ? 'buy' : 'sale',
      typeLabel: isBuy ? 'Buy Horse' : 'Sale Horse',
      name: newHorse.name,
      subtitle: `(${newHorse.lineageShort})`,
      category: `${newHorse.breed} • ${newHorse.genderLabel}`,
      categorySub: `${newHorse.coat} • ${newHorse.heightHh} hh`,
      price: formatPrice(newHorse.studFeeInr),
      contact: newHorse.sellerPhone,
      contactSub: newHorse.sellerName,
      details: [newHorse.location, newHorse.summary].filter(Boolean).join(' • '),
      date: `Foaled ${newHorse.birthYear}`,
      ref: newHorse.regNo
    });

    // Reset form fields while keeping chosen radio mode active
    form.reset();
    const keepRadio = form.querySelector(`input[name="saleBuyMode"][value="${listingType}"]`);
    if (keepRadio) keepRadio.checked = true;
    uploadedPhotoDataUrl = '';
    if (presetSelect) presetSelect.value = 'assets/images/marwari-rudra.jpg';
    if (previewImg) previewImg.src = 'assets/images/marwari-rudra.jpg';
    if (photoStatus) photoStatus.textContent = 'Using default portrait (upload JPG/PNG/WebP to replace).';

    applySaleBuyModeUI(listingType);
    renderRoster();
    showToast(
      isBuy
        ? `Posted buy request "${name}" — visible under Buy & ${categoryPluralMap[category]}!`
        : `Listed "${name}" for sale — visible under Sale, All Genders & ${categoryPluralMap[category]}!`
    );
    document.getElementById('sale-buy-results-panel')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  });
}

// ============================================================================
// PROTOCOL STEPPER & SANCTUARY HOTSPOTS
// ============================================================================
function renderProtocolStep(stepNum) {
  const data = PROTOCOL_STEPS[stepNum] || PROTOCOL_STEPS[1];
  const box = document.getElementById('protocol-detail-box');
  if (!box) return;
  box.innerHTML = `
    <div style="max-width: 760px;">
      <span class="mono-tag">${data.tag}</span>
      <h4 style="font-family: var(--font-serif); font-size: 1.45rem; margin: 4px 0 6px; color: var(--espresso-dark);">${data.title}</h4>
      <p style="font-size: 0.9rem; color: var(--text-body);">${data.desc}</p>
    </div>
    <a href="#booking-section" class="btn btn-outline-gold btn-sm">Request Checklist →</a>
  `;
}

function selectHotspot(key) {
  const data = SANCTUARY_HOTSPOTS[key];
  if (!data) return;
  document.querySelectorAll('.estate-hotspot').forEach((btn) => {
    btn.classList.toggle('active', btn.dataset.hotspot === key);
  });
  document.getElementById('hotspot-Zone').textContent = data.zone;
  document.getElementById('hotspot-title').textContent = data.title;
  document.getElementById('hotspot-desc').textContent = data.desc;
}

// ============================================================================
// HELPER / EQUINE RIDER & CARETAKER DIRECTORY (persisted in localStorage)
// ============================================================================
const HELPERS_STORAGE_KEY = 'ashwa_helpers_v1';

const DEFAULT_HELPERS = [
  {
    id: 'helper-sample-1',
    name: 'Ramesh Singh Rathore',
    gender: 'Male',
    role: 'Horse Rider & Trainer',
    experienceYears: 9,
    availability: 'Full-Time',
    phone: '(+91) 98290 44120',
    location: 'Jodhpur, RJ',
    salaryInr: 22000,
    breeds: 'Marwari, Kathiawari, Arabian',
    skills: ['Horse Riding', 'Grooming & Daily Care', 'Training Young Stock', 'Show Ring Handling'],
    bio: 'Experienced rider specializing in Marwari Rewal gait training, daily stallion exercise, grooming, and show-ring presentation.',
    photo: '',
    isSample: true
  },
  {
    id: 'helper-sample-2',
    name: 'Kavita Choudhary',
    gender: 'Female',
    role: 'Foaling & Breeding Caretaker',
    experienceYears: 6,
    availability: 'Live-In Stable Hand',
    phone: '(+91) 98291 67810',
    location: 'Udaipur, RJ',
    salaryInr: 19500,
    breeds: 'Marwari, Warmblood, Thoroughbred',
    skills: ['Grooming & Daily Care', 'Feeding & Nutrition', 'Basic First Aid', 'Foaling & Mare Care', 'Stable Hygiene'],
    bio: 'Dedicated equine caretaker skilled in broodmare monitoring, foal handling, balanced feeding routines, and recognizing early health concerns.',
    photo: '',
    isSample: true
  }
];

function loadHelpers() {
  try {
    const raw = localStorage.getItem(HELPERS_STORAGE_KEY);
    if (!raw) return [...DEFAULT_HELPERS];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [...DEFAULT_HELPERS];
  } catch {
    return [...DEFAULT_HELPERS];
  }
}

let helpersList = loadHelpers();
let activeHelperFilter = 'all';
let helperSearchQuery = '';

function saveHelpers() {
  try {
    localStorage.setItem(HELPERS_STORAGE_KEY, JSON.stringify(helpersList));
  } catch {
    showToast('Storage full — try uploading a smaller helper photo.');
  }
}

function getInitials(name) {
  const parts = String(name || 'A').trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'A';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

function isAdminLoggedIn() {
  try {
    return sessionStorage.getItem('ashwa_admin_auth_v1') === '1';
  } catch {
    return false;
  }
}

function renderHelpers() {
  const grid = document.getElementById('helper-grid');
  const countEl = document.getElementById('helper-total-count');
  if (countEl) countEl.textContent = String(helpersList.length);
  if (!grid) return;

  const adminMode = isAdminLoggedIn();

  const q = helperSearchQuery.trim().toLowerCase();
  const filtered = helpersList.filter((h) => {
    const matchesSkill =
      activeHelperFilter === 'all' ||
      (Array.isArray(h.skills) && h.skills.includes(activeHelperFilter));
    const matchesSearch =
      !q ||
      (h.name || '').toLowerCase().includes(q) ||
      (h.role || '').toLowerCase().includes(q) ||
      (h.location || '').toLowerCase().includes(q) ||
      (h.breeds || '').toLowerCase().includes(q) ||
      (h.bio || '').toLowerCase().includes(q) ||
      (Array.isArray(h.skills) && h.skills.some((s) => s.toLowerCase().includes(q)));
    return matchesSkill && matchesSearch;
  });

  if (filtered.length === 0) {
    grid.innerHTML = `
      <div style="grid-column: 1 / -1; text-align: center; padding: 36px; background: #FFFFFF; border: 1.5px solid var(--gold-border); border-radius: 10px;">
        <h3 style="font-family: var(--font-serif); font-size: 1.65rem; color: var(--espresso-dark); margin-bottom: 6px;">No Matching Helpers Found</h3>
        <p style="color: var(--text-muted); margin-bottom: 14px;">Clear the filter or add a new rider/caretaker using the form above.</p>
        <button type="button" class="btn btn-outline-gold btn-sm" onclick="window.resetHelperFilters()">Show All Helpers</button>
      </div>
    `;
    return;
  }

  grid.innerHTML = filtered
    .map((h) => {
      const safeId = escapeHtml(h.id);
      const safeName = escapeHtml(h.name);
      const safeRole = escapeHtml(h.role);
      const safeGender = escapeHtml(h.gender);
      const safeLoc = escapeHtml(h.location || 'India');
      const safeAvail = escapeHtml(h.availability || 'Full-Time');
      const safePhone = escapeHtml(h.phone || '');
      const telHref = h.phone ? 'tel:' + String(h.phone).replace(/[^+\d]/g, '') : '';
      const safeBreeds = escapeHtml(h.breeds || 'All Indian & Sport Breeds');
      const safeBio = escapeHtml(h.bio || 'Experienced with horse riding, grooming, and attentive daily equine care.');
      const expLabel = `${escapeHtml(h.experienceYears)} yr${Number(h.experienceYears) === 1 ? '' : 's'} exp`;
      const avatarHtml = h.photo
        ? `<img src="${safeImageSrc(h.photo)}" alt="${safeName}" />`
        : escapeHtml(getInitials(h.name));
      const skillsHtml = (Array.isArray(h.skills) ? h.skills : [])
        .map((s) => `<span class="helper-tag">${escapeHtml(s)}</span>`)
        .join('');
      const payHtml = h.salaryInr && Number(h.salaryInr) > 0
        ? `<span class="helper-pay">${formatPrice(Number(h.salaryInr))} <small>/ month</small></span>`
        : `<span class="helper-pay" style="font-size:0.9rem;color:var(--text-muted);">Rate on Call</span>`;

      return `
      <article class="helper-card" data-helper-id="${safeId}">
        <div class="helper-card-top">
          <div class="helper-avatar">${avatarHtml}</div>
          <div class="helper-card-head">
            <h3 class="helper-card-name">${safeName}</h3>
            <div class="helper-card-role">${safeRole}</div>
            <div class="helper-card-meta-line">${safeGender} • ${expLabel} • ${safeLoc}</div>
          </div>
        </div>

        <div class="helper-badge-row">
          <span class="helper-tag emerald">${safeAvail}</span>
          ${h.isSample ? `<span class="helper-tag">Sample Profile</span>` : `<span class="helper-tag" style="border-color:var(--gold);color:var(--gold-deep);">Verified Entry</span>`}
          ${skillsHtml}
        </div>

        <p class="helper-bio-text">${safeBio}</p>

        <div class="helper-breeds-line"><strong>Breeds Known:</strong> ${safeBreeds}</div>

        ${
          adminMode && safePhone
            ? `<div class="helper-breeds-line" style="color:var(--espresso-dark);"><strong>Contact (Admin):</strong> ${safePhone}</div>`
            : `<div class="helper-breeds-line" style="color:var(--text-muted);"><strong>Contact:</strong> Hidden — <a href="admin.html" style="color:var(--gold-deep);font-weight:600;text-decoration:none;">Admin Login Required</a></div>`
        }

        <div class="helper-card-footer">
          ${payHtml}
          <div class="card-action-btns">
            ${
              adminMode
                ? `<button type="button" class="btn btn-danger-ghost btn-xs" onclick="window.deleteHelper('${safeId}')">Remove</button>
                   ${telHref ? `<a href="${telHref}" class="btn btn-gold btn-xs" title="${safePhone}">Call</a>` : ''}`
                : `<a href="admin.html" class="btn btn-outline-gold btn-xs" title="Sign in as Admin to view contact details">🔒 Contact</a>`
            }
          </div>
        </div>
      </article>
    `;
    })
    .join('');
}

window.deleteHelper = function (helperId) {
  const target = helpersList.find((h) => h.id === helperId);
  if (!target) return;
  helpersList = helpersList.filter((h) => h.id !== helperId);
  saveHelpers();
  deleteRecordFromExcel(`helper:${helperId}`);
  renderHelpers();
  showToast(`Removed helper "${target.name}".`);
};

window.resetHelperFilters = function () {
  activeHelperFilter = 'all';
  helperSearchQuery = '';
  const searchEl = document.getElementById('helper-search');
  if (searchEl) searchEl.value = '';
  document.querySelectorAll('.helper-filter-pill').forEach((p) => {
    p.classList.toggle('active', p.dataset.helperFilter === 'all');
  });
  renderHelpers();
};

function applyStaffTypeUI(type) {
  const isTrainer = type === 'trainer';
  const helperLabelEl = document.getElementById('staff-helper-radio-label');
  const trainerLabelEl = document.getElementById('staff-trainer-radio-label');
  const formHeading = document.getElementById('helper-form-heading');
  const infoTag = document.getElementById('helper-info-tag');
  const infoHeading = document.getElementById('helper-info-heading');
  const infoDesc = document.getElementById('helper-info-desc');
  const roleSelect = document.getElementById('helper-role');
  const photoLabel = document.getElementById('helper-photo-label');
  const nameInput = document.getElementById('helper-name');
  const bioInput = document.getElementById('helper-bio');
  const submitBtn = document.getElementById('helper-submit-btn');

  helperLabelEl?.classList.toggle('active', !isTrainer);
  trainerLabelEl?.classList.toggle('active', isTrainer);

  if (formHeading) formHeading.textContent = isTrainer ? 'Add Trainer Profile & Skills' : 'Add Helper Profile & Skills';
  if (infoTag) infoTag.textContent = isTrainer ? 'CERTIFIED RIDERS & TRAINERS' : 'TRUSTED STABLE STAFF';
  if (infoHeading) infoHeading.textContent = isTrainer ? 'Add a Skilled Horse Trainer' : 'Add a Skilled Horse Helper';
  if (infoDesc) {
    infoDesc.textContent = isTrainer
      ? 'Register an experienced horse rider, gait trainer, or show-ring handler specializing in schooling young stock, stallion exercise, and ring preparation.'
      : 'Whether you need a caring groom for daily brushing and nutrition, or a knowledgeable caretaker for breeding and stable hygiene, add their profile here.';
  }
  if (roleSelect) {
    roleSelect.value = isTrainer ? 'Horse Rider & Trainer' : 'Daily Care & Groom';
  }
  if (photoLabel) photoLabel.textContent = isTrainer ? 'Trainer Photo (Optional)' : 'Helper Photo (Optional)';
  if (nameInput) nameInput.placeholder = isTrainer ? 'e.g., Vikram Singh Rathore' : 'e.g., Ramesh Singh / Kavita Devi';
  if (bioInput) {
    bioInput.placeholder = isTrainer
      ? 'Describe training methods, gait/Rewal schooling, show-ring experience, and past stud farms trained at...'
      : 'Describe daily horse care routine, feeding, grooming, past stud farms worked at, or special strengths...';
  }
  if (submitBtn) submitBtn.textContent = isTrainer ? 'Add Trainer to ASHWA Directory →' : 'Add Helper to ASHWA Directory →';
}

function initHelperSection() {
  renderHelpers();

  const form = document.getElementById('helper-form');
  const nameInput = document.getElementById('helper-name');
  const photoInput = document.getElementById('helper-photo-input');
  const previewBox = document.getElementById('helper-photo-preview');
  const photoStatus = document.getElementById('helper-photo-status');
  const searchInput = document.getElementById('helper-search');

  // Wire Helper / Trainer radio toggle (default: Helper)
  document.querySelectorAll('input[name="staffType"]').forEach((radio) => {
    radio.addEventListener('change', (e) => {
      applyStaffTypeUI(e.target.value);
    });
  });
  applyStaffTypeUI('helper');

  let uploadedPhoto = '';

  nameInput?.addEventListener('input', () => {
    if (!uploadedPhoto && previewBox) {
      previewBox.textContent = getInitials(nameInput.value || 'A');
    }
  });

  photoInput?.addEventListener('change', async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      uploadedPhoto = await resizeImageToDataUrl(file, 480, 0.8);
      if (previewBox) {
        previewBox.innerHTML = `<img src="${safeImageSrc(uploadedPhoto)}" alt="Helper preview" />`;
      }
      if (photoStatus) photoStatus.textContent = file.name;
    } catch {
      showToast('Could not read that photo. Please try a JPG, PNG, or WebP.');
    }
  });

  document.querySelectorAll('.helper-filter-pill').forEach((pill) => {
    pill.addEventListener('click', () => {
      activeHelperFilter = pill.dataset.helperFilter || 'all';
      document.querySelectorAll('.helper-filter-pill').forEach((p) => p.classList.remove('active'));
      pill.classList.add('active');
      renderHelpers();
    });
  });

  searchInput?.addEventListener('input', (e) => {
    helperSearchQuery = e.target.value;
    renderHelpers();
  });

  form?.addEventListener('submit', (e) => {
    e.preventDefault();
    const staffType = form.querySelector('input[name="staffType"]:checked')?.value === 'trainer' ? 'trainer' : 'helper';
    const isTrainer = staffType === 'trainer';
    const name = document.getElementById('helper-name').value.trim();
    const gender = document.getElementById('helper-gender').value;
    const experienceYears = parseInt(document.getElementById('helper-experience').value, 10) || 0;
    const role = document.getElementById('helper-role').value;
    const availability = document.getElementById('helper-availability').value;
    const phone = document.getElementById('helper-phone').value.trim();
    const location = document.getElementById('helper-location').value.trim();
    const salaryInr = Number(document.getElementById('helper-salary').value) || 0;
    const breeds = document.getElementById('helper-breeds').value.trim();
    const bio = document.getElementById('helper-bio').value.trim();
    const skills = Array.from(
      document.querySelectorAll('#helper-skills-checklist input[type="checkbox"]:checked')
    ).map((cb) => cb.value);

    if (!name || !phone) {
      showToast(`Please enter the ${isTrainer ? 'trainer' : 'helper'}’s name and contact phone.`);
      return;
    }

    const newHelper = {
      id: (isTrainer ? 'trainer-' : 'helper-') + Date.now(),
      profileType: staffType,
      name,
      gender,
      role,
      experienceYears,
      availability,
      phone,
      location,
      salaryInr,
      breeds,
      skills: skills.length ? skills : [isTrainer ? 'Horse Riding' : 'Grooming & Daily Care'],
      bio:
        bio ||
        `Knowledgeable ${gender.toLowerCase()} ${role.toLowerCase()} with ${experienceYears} year(s) of experience riding, grooming, and caring for horses.`,
      photo: uploadedPhoto,
      isSample: false
    };

    helpersList.unshift(newHelper);
    saveHelpers();

    // Persist Helper / Trainer to data/records.xlsx via server API
    saveRecordToExcel({
      uid: `helper:${newHelper.id}`,
      type: staffType,
      typeLabel: isTrainer ? 'Trainer' : 'Helper',
      name: newHelper.name,
      subtitle: `${newHelper.gender} • ${newHelper.experienceYears} yr(s) exp`,
      category: newHelper.role,
      categorySub: newHelper.availability,
      price: newHelper.salaryInr ? `${formatPrice(newHelper.salaryInr)}/mo` : 'Rate on call',
      contact: newHelper.phone,
      contactSub: newHelper.location || 'India',
      details: [
        newHelper.breeds ? `Breeds: ${newHelper.breeds}` : '',
        newHelper.skills.join(', '),
        newHelper.bio
      ].filter(Boolean).join(' • '),
      date: new Date().toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }),
      ref: newHelper.id
    });

    form.reset();
    applyStaffTypeUI('helper');
    uploadedPhoto = '';
    if (previewBox) previewBox.textContent = 'A';
    if (photoStatus) photoStatus.textContent = 'Optional portrait';

    activeHelperFilter = 'all';
    helperSearchQuery = '';
    if (searchInput) searchInput.value = '';
    document.querySelectorAll('.helper-filter-pill').forEach((p) => {
      p.classList.toggle('active', p.dataset.helperFilter === 'all');
    });

    renderHelpers();
    showToast(`Added ${isTrainer ? 'trainer' : 'helper'} "${name}" — contact details visible to Admin only.`);
    document.getElementById('helper-grid')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  });
}

// ============================================================================
// HORSE STORE (Live reader for store/store.xlsx + store/images/)
// ============================================================================
let storeItems = [];
let activeStoreCategory = 'all';
let storeSearchQuery = '';

function renderStoreFilters() {
  const wrap = document.getElementById('store-filter-pills');
  if (!wrap) return;
  const categories = [...new Set(storeItems.map((it) => it.category).filter(Boolean))];
  const buttons = [
    { key: 'all', label: `All Items (${storeItems.length})` },
    ...categories.map((cat) => ({
      key: cat,
      label: `${cat} (${storeItems.filter((it) => it.category === cat).length})`
    }))
  ];
  wrap.innerHTML = buttons
    .map(
      (b) =>
        `<button type="button" class="filter-pill store-filter-pill ${activeStoreCategory === b.key ? 'active' : ''}" data-store-filter="${escapeHtml(b.key)}">${escapeHtml(b.label)}</button>`
    )
    .join('');

  wrap.querySelectorAll('.store-filter-pill').forEach((btn) => {
    btn.addEventListener('click', () => {
      activeStoreCategory = btn.dataset.storeFilter || 'all';
      renderStoreFilters();
      renderStoreItems();
    });
  });
}

function renderStoreItems() {
  const grid = document.getElementById('store-grid');
  if (!grid) return;

  const q = storeSearchQuery.trim().toLowerCase();
  const filtered = storeItems.filter((item) => {
    const matchCat = activeStoreCategory === 'all' || item.category === activeStoreCategory;
    const matchQ =
      !q ||
      (item.name || '').toLowerCase().includes(q) ||
      (item.category || '').toLowerCase().includes(q) ||
      (item.description || '').toLowerCase().includes(q) ||
      (item.id || '').toLowerCase().includes(q);
    return matchCat && matchQ;
  });

  if (filtered.length === 0) {
    grid.innerHTML = `
      <div style="grid-column: 1 / -1; text-align: center; padding: 38px 20px; background: #FFFFFF; border: 1.5px solid var(--gold-border); border-radius: 10px;">
        <h3 style="font-family: var(--font-serif); font-size: 1.6rem; color: var(--espresso-dark); margin-bottom: 6px;">No Store Items Found</h3>
        <p style="color: var(--text-muted); font-size: 0.88rem;">Add products in <code>store/store.xlsx</code> and matching photos in <code>store/images/</code>, then click <strong>Refresh from Excel</strong>.</p>
      </div>
    `;
    return;
  }

  grid.innerHTML = filtered
    .map((item) => {
      const safeName = escapeHtml(item.name);
      const safeCat = escapeHtml(item.category);
      const safeStock = escapeHtml(item.stock || 'In Stock');
      const safeDesc = escapeHtml(item.description || 'Quality equestrian product available via ASHWA Horse Store.');
      const safeId = escapeHtml(item.id);
      const safeImgName = escapeHtml(item.image || 'add image in store/images');
      const stockClass = /out/i.test(item.stock || '')
        ? 'sale-badge'
        : /low/i.test(item.stock || '')
        ? ''
        : 'buy-badge';
      const waMsg = encodeURIComponent(`Hello ASHWA, I would like to order: ${item.name} (${item.id}) - ${formatPrice(item.price)}`);
      const normalizedImgUrl = String(item.imageUrl || '').replace(/^\/+/, '');
      const validStoreImg = Boolean(item.hasImage && normalizedImgUrl.startsWith('store/images/'));
      const mediaHtml = validStoreImg
        ? `<img src="${escapeHtml(normalizedImgUrl)}" alt="${safeName}" loading="lazy" />`
        : `<div class="store-img-placeholder">
             <svg width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="8.5" cy="8.5" r="1.5"/><path d="M21 15l-5-5L5 21"/></svg>
             <strong>Add Photo</strong>
             <span>store/images/${safeImgName}</span>
           </div>`;

      return `
        <article class="store-card" data-store-id="${safeId}">
          <div class="store-card-media">
            ${mediaHtml}
            <div class="card-badges-top">
              <span class="status-badge">${safeCat}</span>
              <span class="status-badge ${stockClass}">${safeStock}</span>
            </div>
          </div>
          <div class="store-card-body">
            <span class="store-card-id">${safeId}</span>
            <h3 class="store-card-title">${safeName}</h3>
            <p class="store-card-desc">${safeDesc}</p>
            <div class="store-card-footer">
              <span class="store-price">${formatPrice(item.price)}</span>
              <a href="https://wa.me/918118874220?text=${waMsg}" target="_blank" rel="noopener noreferrer" class="btn btn-gold btn-xs">Order on WhatsApp</a>
            </div>
          </div>
        </article>
      `;
    })
    .join('');
}

async function loadHorseStore(notify = false) {
  const statusEl = document.getElementById('store-status-line');
  let data = null;
  let loadedFromStatic = false;

  // 1. Try live local Excel API (when running serve.js locally or on a Node host)
  try {
    const res = await fetch('/api/store', { cache: 'no-store' });
    const ct = res.headers.get('content-type') || '';
    if (!res.ok || !ct.includes('application/json')) throw new Error('HTTP ' + res.status);
    data = await res.json();
  } catch {
    // 2. Fallback to static store/store.json (for GitHub Pages and static hosting)
    try {
      const staticRes = await fetch('store/store.json', { cache: 'no-store' });
      if (!staticRes.ok) throw new Error('HTTP ' + staticRes.status);
      data = await staticRes.json();
      loadedFromStatic = true;
    } catch {
      data = null;
    }
  }

  if (data && Array.isArray(data.items)) {
    storeItems = data.items;
    if (statusEl) statusEl.textContent = '';
    if (activeStoreCategory !== 'all' && !storeItems.some((i) => i.category === activeStoreCategory)) {
      activeStoreCategory = 'all';
    }
    renderStoreFilters();
    renderStoreItems();
    if (notify) {
      showToast(
        loadedFromStatic
          ? `Reloaded ${storeItems.length} items from store/store.json (synced from Excel).`
          : `Reloaded ${storeItems.length} items from store/store.xlsx.`
      );
    }
  } else {
    if (statusEl) {
      statusEl.textContent = 'Could not load Horse Store catalog. Ensure store/store.json exists or run serve.js locally.';
    }
    renderStoreItems();
  }
}

function initHorseStore() {
  loadHorseStore(false);
  document.getElementById('store-search')?.addEventListener('input', (e) => {
    storeSearchQuery = e.target.value;
    renderStoreItems();
  });
  document.getElementById('store-refresh-btn')?.addEventListener('click', () => {
    loadHorseStore(true);
  });
}

// ============================================================================
// INITIALIZATION & EVENT LISTENERS
// ============================================================================
async function loadHorsesCatalog() {
  let data = null;
  // 1. Live Excel API when running serve.js locally
  try {
    const res = await fetch('/api/horses', { cache: 'no-store' });
    const ct = res.headers.get('content-type') || '';
    if (!res.ok || !ct.includes('application/json')) throw new Error('HTTP ' + res.status);
    data = await res.json();
  } catch {
    // 2. Fallback to static horse/horses.json on GitHub Pages / static hosts
    try {
      const staticRes = await fetch('horse/horses.json', { cache: 'no-store' });
      if (!staticRes.ok) throw new Error('HTTP ' + staticRes.status);
      data = await staticRes.json();
    } catch {
      data = null;
    }
  }

  if (data && Array.isArray(data.horses) && data.horses.length > 0) {
    HORSES_DB = data.horses;
    renderRoster();
    renderMatchmakerSires();
    runGeneticSimulation();
    updateShortlistBadge();
  }
}

function initVaccinatorModal() {
  const VACC_KEY = 'ashwa_vaccinators_v1';
  const modal = document.getElementById('vaccinator-modal');
  const form = document.getElementById('vaccinator-form');
  const openBtn = document.getElementById('open-vaccinator-modal-btn');
  const openBtn2 = document.getElementById('open-vaccinator-modal-btn-2');
  const closeBtn = document.getElementById('close-vaccinator-modal');
  const cancelBtn = document.getElementById('cancel-vaccinator-modal');
  const photoInput = document.getElementById('vacc-photo-input');
  const photoPreview = document.getElementById('vacc-photo-preview');
  const photoStatus = document.getElementById('vacc-photo-status');
  const docsInput = document.getElementById('vacc-docs-input');
  const docsListEl = document.getElementById('vacc-docs-list');
  const nameInput = document.getElementById('vacc-name');

  if (!modal || !form) return;

  let uploadedPhoto = '';
  let attachedDocs = [];

  const loadVaccinators = () => {
    try {
      const raw = JSON.parse(localStorage.getItem(VACC_KEY) || '[]');
      return Array.isArray(raw) ? raw : [];
    } catch {
      return [];
    }
  };

  let vaccinators = loadVaccinators();

  const saveVaccinators = () => {
    try {
      localStorage.setItem(VACC_KEY, JSON.stringify(vaccinators));
    } catch {
      showToast('Browser storage is full — try attaching smaller documents or photos.');
    }
  };

  const renderDocsChips = () => {
    if (!docsListEl) return;
    docsListEl.innerHTML = attachedDocs
      .map(
        (doc, idx) => `
      <span class="vacc-doc-chip" title="${escapeHtml(doc.name)}">
        <span>${escapeHtml(doc.name)} (${Math.max(1, Math.round(doc.size / 1024))} KB)</span>
        <button type="button" class="vacc-doc-remove" data-doc-idx="${idx}" aria-label="Remove ${escapeHtml(doc.name)}">×</button>
      </span>
    `
      )
      .join('');
    docsListEl.querySelectorAll('.vacc-doc-remove').forEach((btn) => {
      btn.addEventListener('click', () => {
        const i = Number(btn.dataset.docIdx);
        attachedDocs.splice(i, 1);
        renderDocsChips();
      });
    });
  };

  const renderVaccinators = () => {
    const wrap = document.getElementById('vaccinator-directory-wrap');
    const grid = document.getElementById('vaccinator-directory-grid');
    const countEl = document.getElementById('vaccinator-count');
    if (!wrap || !grid) return;

    if (vaccinators.length === 0) {
      wrap.classList.add('hidden');
      return;
    }

    const adminActive = isAdminLoggedIn();
    wrap.classList.remove('hidden');
    if (countEl) countEl.textContent = String(vaccinators.length);

    grid.innerHTML = vaccinators
      .map((v) => {
        const avatarHtml = v.photo
          ? `<img src="${safeImageSrc(v.photo)}" alt="${escapeHtml(v.name)}" />`
          : escapeHtml(getInitials(v.name));
        const contactHtml = adminActive
          ? `<div class="vacc-dir-meta" style="color: var(--maroon-accent);">Admin Contact: ${escapeHtml(v.phone)}${v.email ? ` • ${escapeHtml(v.email)}` : ''}</div>`
          : `<div class="helper-contact-locked" style="margin-top:6px;">Contact &amp; certificates visible to Admin after login</div>`;
        const docsHtml =
          adminActive && Array.isArray(v.docs) && v.docs.length > 0
            ? `<div class="vacc-dir-docs">
                ${v.docs
                  .map(
                    (d) =>
                      `<a class="vacc-dir-doc-link" href="${escapeHtml(d.dataUrl)}" download="${escapeHtml(d.name)}" target="_blank" rel="noopener">📄 ${escapeHtml(d.name)}</a>`
                  )
                  .join('')}
              </div>`
            : `<span class="vacc-dir-meta" style="display:inline-block;margin-top:4px;">${(v.docs || []).length} certificate/degree document(s) uploaded</span>`;

        const maskRegNo = (reg) => {
          const s = String(reg || '').trim();
          if (!s) return '';
          if (s.length <= 4) return '*'.repeat(s.length);
          return s.slice(0, -4) + '****';
        };
        const displayLicense = v.license ? (adminActive ? v.license : maskRegNo(v.license)) : '';

        return `
          <article class="vacc-dir-card">
            <div class="vacc-dir-avatar">${avatarHtml}</div>
            <div class="vacc-dir-info">
              <h4>${escapeHtml(v.name)}</h4>
              <div class="vacc-dir-meta">${escapeHtml(v.role)} • ${escapeHtml(String(v.experienceYears))} yr(s) exp • ${escapeHtml(v.location)}</div>
              <div class="vacc-dir-details">
                <strong>Qualification:</strong> ${escapeHtml(v.degree)}${displayLicense ? ` • <strong>Reg:</strong> ${escapeHtml(displayLicense)}` : ''}
                ${v.notes ? `<br/>${escapeHtml(v.notes)}` : ''}
              </div>
              ${docsHtml}
              ${contactHtml}
              ${
                adminActive
                  ? `<div style="margin-top:8px;"><button type="button" class="btn btn-outline-gold btn-xs vacc-remove-btn" data-vacc-id="${escapeHtml(v.id)}">Remove</button></div>`
                  : ''
              }
            </div>
          </article>
        `;
      })
      .join('');

    grid.querySelectorAll('.vacc-remove-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const id = btn.dataset.vaccId;
        vaccinators = vaccinators.filter((x) => x.id !== id);
        saveVaccinators();
        deleteRecordFromExcel(`vaccinator:${id}`);
        renderVaccinators();
        showToast('Vaccinator registration removed.');
      });
    });
  };

  const openModal = () => {
    modal.classList.remove('hidden');
    document.body.style.overflow = 'hidden';
  };
  const closeModal = () => {
    modal.classList.add('hidden');
    document.body.style.overflow = '';
  };

  openBtn?.addEventListener('click', openModal);
  openBtn2?.addEventListener('click', openModal);
  closeBtn?.addEventListener('click', closeModal);
  cancelBtn?.addEventListener('click', closeModal);
  modal.addEventListener('click', (e) => {
    if (e.target === modal) closeModal();
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !modal.classList.contains('hidden')) closeModal();
  });

  nameInput?.addEventListener('input', () => {
    if (!uploadedPhoto && photoPreview) {
      photoPreview.textContent = getInitials(nameInput.value || 'V');
    }
  });

  photoInput?.addEventListener('change', async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      uploadedPhoto = await resizeImageToDataUrl(file, 480, 0.8);
      if (photoPreview) {
        photoPreview.innerHTML = `<img src="${safeImageSrc(uploadedPhoto)}" alt="Vaccinator preview" />`;
      }
      if (photoStatus) photoStatus.textContent = file.name;
    } catch {
      showToast('Could not read that photo. Please try a JPG, PNG, or WebP.');
    }
  });

  docsInput?.addEventListener('change', async (e) => {
    const files = Array.from(e.target.files || []);
    for (const file of files) {
      if (file.size > 2 * 1024 * 1024) {
        showToast(`"${file.name}" exceeds 2 MB — please upload a smaller file.`);
        continue;
      }
      try {
        const dataUrl = await new Promise((resolve, reject) => {
          const reader = new FileReader();
          reader.onload = () => resolve(String(reader.result || ''));
          reader.onerror = reject;
          reader.readAsDataURL(file);
        });
        attachedDocs.push({ name: file.name, type: file.type, size: file.size, dataUrl });
      } catch {
        showToast(`Could not read "${file.name}".`);
      }
    }
    docsInput.value = '';
    renderDocsChips();
  });

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const name = document.getElementById('vacc-name').value.trim();
    const role = document.getElementById('vacc-role').value;
    const experienceYears = parseInt(document.getElementById('vacc-experience').value, 10) || 0;
    const phone = document.getElementById('vacc-phone').value.trim();
    const email = document.getElementById('vacc-email').value.trim();
    const location = document.getElementById('vacc-location').value.trim();
    const degree = document.getElementById('vacc-degree').value.trim();
    const license = document.getElementById('vacc-license').value.trim();
    const notes = document.getElementById('vacc-notes').value.trim();

    if (!name || !phone || !location || !degree) {
      showToast('Please fill all required fields.');
      return;
    }

    const entry = {
      id: 'vacc-' + Date.now(),
      name,
      role,
      experienceYears,
      phone,
      email,
      location,
      degree,
      license,
      notes,
      photo: uploadedPhoto,
      docs: attachedDocs.slice(),
      createdAt: new Date().toISOString()
    };

    vaccinators.unshift(entry);
    saveVaccinators();

    // Save registration summary to data/records.xlsx via server API
    saveRecordToExcel({
      uid: `vaccinator:${entry.id}`,
      type: 'vaccinator',
      typeLabel: 'Vaccinator',
      name: entry.name,
      subtitle: `${entry.experienceYears} yr(s) exp • ${entry.degree}`,
      category: entry.role,
      categorySub: entry.license ? `Reg: ${entry.license}` : 'Qualification submitted',
      price: `${entry.docs.length} doc(s)`,
      contact: entry.phone,
      contactSub: [entry.location, entry.email].filter(Boolean).join(' • '),
      details: [
        `Degree: ${entry.degree}`,
        entry.license ? `License: ${entry.license}` : '',
        entry.docs.length ? `Documents: ${entry.docs.map((d) => d.name).join(', ')}` : 'No documents attached',
        entry.notes
      ].filter(Boolean).join(' • '),
      date: new Date().toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }),
      ref: entry.id
    });

    form.reset();
    uploadedPhoto = '';
    attachedDocs = [];
    if (photoPreview) photoPreview.textContent = 'V';
    if (photoStatus) photoStatus.textContent = 'Optional portrait';
    renderDocsChips();
    renderVaccinators();
    closeModal();
    showToast(`Vaccinator "${name}" registered — details synced to Admin Portal.`);
    document.getElementById('vaccinator-directory-wrap')?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  });

  renderVaccinators();
}

function initAskMeChat() {
  const QUESTIONS_KEY = 'ashwa_questions_v1';
  const fab = document.getElementById('ask-me-fab');
  const panel = document.getElementById('ask-me-panel');
  const closeBtn = document.getElementById('ask-me-close');
  const form = document.getElementById('ask-me-form');
  const messagesEl = document.getElementById('ask-me-messages');
  if (!fab || !panel || !form || !messagesEl) return;

  const setOpen = (isOpen) => {
    panel.classList.toggle('hidden', !isOpen);
    fab.setAttribute('aria-expanded', String(isOpen));
    if (isOpen) {
      document.getElementById('ask-name')?.focus();
    }
  };

  fab.addEventListener('click', () => {
    setOpen(panel.classList.contains('hidden'));
  });
  closeBtn?.addEventListener('click', () => setOpen(false));
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !panel.classList.contains('hidden')) setOpen(false);
  });

  const appendBubble = (role, metaText, bodyText) => {
    const div = document.createElement('div');
    div.className = `ask-msg ${role === 'user' ? 'ask-msg-user' : 'ask-msg-bot'}`;
    if (metaText) {
      const meta = document.createElement('span');
      meta.className = 'ask-msg-meta';
      meta.textContent = metaText;
      div.appendChild(meta);
    }
    const p = document.createElement('span');
    p.textContent = bodyText;
    div.appendChild(p);
    messagesEl.appendChild(div);
    messagesEl.scrollTop = messagesEl.scrollHeight;
  };

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const name = document.getElementById('ask-name').value.trim();
    const phone = document.getElementById('ask-phone').value.trim();
    const topic = document.getElementById('ask-topic').value;
    const question = document.getElementById('ask-question').value.trim();
    if (!name || !phone || !question) {
      showToast('Please enter your name, phone, and question.');
      return;
    }

    const id = 'Q-' + Math.floor(10000 + Math.random() * 90000);
    const entry = {
      id,
      name,
      phone,
      topic,
      question,
      status: 'New',
      date: new Date().toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })
    };

    appendBubble('user', `${name} • ${topic}`, question);

    // Backup locally
    try {
      const list = JSON.parse(localStorage.getItem(QUESTIONS_KEY) || '[]');
      const next = Array.isArray(list) ? [entry, ...list] : [entry];
      localStorage.setItem(QUESTIONS_KEY, JSON.stringify(next));
    } catch {}

    // Persist directly to data/questions.xlsx via server API
    let savedToExcel = false;
    try {
      const res = await fetch('/api/questions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(entry)
      });
      if (res.ok) savedToExcel = true;
    } catch {}

    appendBubble(
      'bot',
      `ASHWA • Ref ${id}`,
      savedToExcel
        ? `Thank you, ${name}! Your question has been saved to our Excel inbox for Admin review. For urgent help, WhatsApp (+91) 81188 74220.`
        : `Thank you, ${name}! Your question (${id}) was saved locally. On static hosting, please also message WhatsApp (+91) 81188 74220 for a fast reply.`
    );

    form.reset();
    setOpen(false);
    showToast(
      savedToExcel
        ? `Thank you, ${name}! Question (${id}) sent successfully.`
        : `Thank you, ${name}! Question (${id}) saved successfully.`
    );
  });
}

document.addEventListener('DOMContentLoaded', () => {
  renderRoster();
  initMatchmakerUI();
  initSaleForm();
  initHelperSection();
  initHorseStore();
  initVaccinatorModal();
  initAskMeChat();
  loadHorsesCatalog();
  renderProtocolStep(1);
  updateShortlistBadge();

  // Horses dropdown toggle (works on both hover via CSS and click via JS)
  const horsesDropdown = document.getElementById('horses-nav-dropdown');
  const horsesTrigger = document.getElementById('horses-nav-trigger');
  const mobileHorsesToggle = document.getElementById('mobile-horses-toggle');
  const mobileHorsesSubmenu = document.getElementById('mobile-horses-submenu');

  function closeHorsesDropdown() {
    horsesDropdown?.classList.remove('open');
    horsesTrigger?.setAttribute('aria-expanded', 'false');
  }

  horsesTrigger?.addEventListener('click', (e) => {
    e.stopPropagation();
    const isOpen = horsesDropdown?.classList.toggle('open');
    horsesTrigger.setAttribute('aria-expanded', String(Boolean(isOpen)));
  });

  document.addEventListener('click', (e) => {
    if (horsesDropdown && !horsesDropdown.contains(e.target)) {
      closeHorsesDropdown();
    }
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeHorsesDropdown();
  });

  mobileHorsesToggle?.addEventListener('click', () => {
    const isHidden = mobileHorsesSubmenu?.classList.toggle('hidden');
    mobileHorsesToggle.setAttribute('aria-expanded', String(!isHidden));
  });

  // Support dropdown toggle (Veterinarian / Vaccinator, Nutrition / Supplements)
  const supportDropdown = document.getElementById('support-nav-dropdown');
  const supportTrigger = document.getElementById('support-nav-trigger');
  const mobileSupportToggle = document.getElementById('mobile-support-toggle');
  const mobileSupportSubmenu = document.getElementById('mobile-support-submenu');

  function closeSupportDropdown() {
    supportDropdown?.classList.remove('open');
    supportTrigger?.setAttribute('aria-expanded', 'false');
  }

  supportTrigger?.addEventListener('click', (e) => {
    e.stopPropagation();
    const isOpen = supportDropdown?.classList.toggle('open');
    supportTrigger.setAttribute('aria-expanded', String(Boolean(isOpen)));
    closeHorsesDropdown();
  });

  document.addEventListener('click', (e) => {
    if (supportDropdown && !supportDropdown.contains(e.target)) {
      closeSupportDropdown();
    }
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeSupportDropdown();
  });

  mobileSupportToggle?.addEventListener('click', () => {
    const isHidden = mobileSupportSubmenu?.classList.toggle('hidden');
    mobileSupportToggle.setAttribute('aria-expanded', String(!isHidden));
  });

  // Active gold pill state on desktop icon navigation bar
  const setActiveNavEl = (targetEl) => {
    document.querySelectorAll('.main-nav .nav-link').forEach((el) => {
      el.classList.toggle('active', el === targetEl);
    });
  };
  document.querySelectorAll('.main-nav > a.nav-link').forEach((link) => {
    link.addEventListener('click', () => setActiveNavEl(link));
  });

  document.querySelectorAll('[data-support-target]').forEach((link) => {
    link.addEventListener('click', () => {
      const targetKey = link.dataset.supportTarget;
      setActiveNavEl(document.getElementById('support-nav-trigger'));
      closeSupportDropdown();
      mobileSupportSubmenu?.classList.add('hidden');
      mobileSupportToggle?.setAttribute('aria-expanded', 'false');
      document.getElementById('mobile-nav-drawer')?.classList.remove('open');

      document.querySelectorAll('[data-support-card]').forEach((card) => {
        card.classList.toggle('highlighted', card.dataset.supportCard === targetKey);
      });
    });
  });

  // Top nav & mobile submenu filter shortcuts (All Horses, Stallions, Mares, Filly, Colt)
  document.querySelectorAll('[data-nav-filter]').forEach((link) => {
    link.addEventListener('click', () => {
      const targetFilter = link.dataset.navFilter;
      setActiveNavEl(document.getElementById('horses-nav-trigger'));
      activeCategoryFilter = targetFilter;
      document.querySelectorAll('.filter-pill').forEach((p) => {
        p.classList.toggle('active', p.dataset.filter === targetFilter);
      });
      closeHorsesDropdown();
      mobileHorsesSubmenu?.classList.add('hidden');
      mobileHorsesToggle?.setAttribute('aria-expanded', 'false');
      document.getElementById('mobile-nav-drawer')?.classList.remove('open');
      renderRoster();
    });
  });

  // Roster Category Filter Pills
  document.querySelectorAll('.filter-pill').forEach((pill) => {
    pill.addEventListener('click', () => {
      activeCategoryFilter = pill.dataset.filter;
      document.querySelectorAll('.filter-pill').forEach((p) => p.classList.remove('active'));
      pill.classList.add('active');
      renderRoster();
    });
  });

  // Breed & Sort Selects + Search Input
  document.getElementById('breed-filter')?.addEventListener('change', (e) => {
    activeBreedFilter = e.target.value;
    renderRoster();
  });

  document.getElementById('sort-select')?.addEventListener('change', (e) => {
    activeSort = e.target.value;
    renderRoster();
  });

  document.getElementById('roster-search')?.addEventListener('input', (e) => {
    searchQuery = e.target.value;
    renderRoster();
  });

  // Protocol Stepper Tabs
  document.querySelectorAll('.stepper-tab').forEach((tab) => {
    tab.addEventListener('click', () => {
      document.querySelectorAll('.stepper-tab').forEach((t) => t.classList.remove('active'));
      tab.classList.add('active');
      renderProtocolStep(tab.dataset.step);
    });
  });

  // Sanctuary Hotspots
  document.querySelectorAll('.estate-hotspot').forEach((hs) => {
    hs.addEventListener('click', () => selectHotspot(hs.dataset.hotspot));
  });
  document.querySelectorAll('[data-hotspot-trigger]').forEach((item) => {
    item.addEventListener('click', () => selectHotspot(item.dataset.hotspotTrigger));
  });

  // Inquiry Type Radio Pills
  document.querySelectorAll('.radio-pill').forEach((pill) => {
    pill.addEventListener('click', () => {
      document.querySelectorAll('.radio-pill').forEach((p) => p.classList.remove('active'));
      pill.classList.add('active');
      const radio = pill.querySelector('input[type="radio"]');
      if (radio) radio.checked = true;
    });
  });

  // Modals Open & Close
  document.getElementById('close-horse-modal')?.addEventListener('click', () => {
    document.getElementById('horse-modal').classList.add('hidden');
  });
  document.getElementById('close-dossier-modal')?.addEventListener('click', () => {
    document.getElementById('dossier-modal').classList.add('hidden');
  });
  document.getElementById('open-shortlist-btn')?.addEventListener('click', openDossierModal);

  // Showcase Video Player (local MP4/WebM auto-detect, file picker & YouTube embed)
  const showcaseBtn = document.getElementById('open-showcase-video');
  const showcaseModal = document.getElementById('showcase-modal');
  const bannerVideo = document.getElementById('stallion-banner-video');
  const bannerReel = document.getElementById('banner-cinematic-reel');
  const modalVideo = document.getElementById('modal-stallion-video');
  const modalYoutube = document.getElementById('modal-youtube-frame');
  const modalReel = document.getElementById('modal-cinematic-reel');
  const videoFileInput = document.getElementById('video-file-input');
  const youtubeUrlInput = document.getElementById('youtube-url-input');
  const loadYoutubeBtn = document.getElementById('load-youtube-btn');

  let activeYoutubeEmbedUrl = '';
  let hasLocalVideo = false;
  let activeObjectUrl = '';

  function activateLocalVideo(srcUrl) {
    hasLocalVideo = true;
    activeYoutubeEmbedUrl = '';
    if (modalYoutube) {
      modalYoutube.src = '';
      modalYoutube.classList.add('hidden');
    }
    if (bannerVideo) {
      if (srcUrl) bannerVideo.src = srcUrl;
      bannerVideo.classList.remove('hidden');
      bannerVideo.play().catch(() => {});
    }
    bannerReel?.classList.add('hidden');
    if (modalVideo) {
      if (srcUrl) modalVideo.src = srcUrl;
      modalVideo.classList.remove('hidden');
    }
    modalReel?.classList.add('hidden');
  }

  function extractYouTubeId(url) {
    try {
      const parsed = new URL(url.trim());
      if (parsed.hostname.includes('youtu.be')) {
        return parsed.pathname.slice(1).split('/')[0];
      }
      if (parsed.pathname.startsWith('/shorts/')) {
        return parsed.pathname.split('/shorts/')[1].split('/')[0];
      }
      if (parsed.pathname.startsWith('/embed/')) {
        return parsed.pathname.split('/embed/')[1].split('/')[0];
      }
      return parsed.searchParams.get('v') || '';
    } catch {
      return '';
    }
  }

  function openShowcaseModal() {
    showcaseModal?.classList.remove('hidden');
    if (activeYoutubeEmbedUrl && modalYoutube) {
      modalYoutube.src = activeYoutubeEmbedUrl;
      modalYoutube.classList.remove('hidden');
      modalVideo?.classList.add('hidden');
      modalReel?.classList.add('hidden');
    } else if (hasLocalVideo && modalVideo) {
      modalVideo.classList.remove('hidden');
      modalVideo.play().catch(() => {});
      modalYoutube?.classList.add('hidden');
      modalReel?.classList.add('hidden');
    } else {
      modalReel?.classList.remove('hidden');
      modalVideo?.classList.add('hidden');
      modalYoutube?.classList.add('hidden');
    }
  }

  function closeShowcaseModal() {
    showcaseModal?.classList.add('hidden');
    if (modalVideo) modalVideo.pause();
    if (modalYoutube) modalYoutube.src = '';
  }

  // Auto-detect assets/videos/marwari-running.mp4 if user drops a video file there
  bannerVideo?.addEventListener('loadeddata', () => {
    activateLocalVideo('');
  });

  videoFileInput?.addEventListener('change', (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (activeObjectUrl) URL.revokeObjectURL(activeObjectUrl);
    activeObjectUrl = URL.createObjectURL(file);
    activateLocalVideo(activeObjectUrl);
    modalVideo?.play().catch(() => {});
    showToast(`Loaded "${file.name}" into banner & player.`);
  });

  loadYoutubeBtn?.addEventListener('click', () => {
    const videoId = extractYouTubeId(youtubeUrlInput?.value || '');
    if (!videoId || !/^[a-zA-Z0-9_-]{6,15}$/.test(videoId)) {
      showToast('Please paste a valid YouTube video URL.');
      return;
    }
    activeYoutubeEmbedUrl = `https://www.youtube.com/embed/${videoId}?autoplay=1&rel=0`;
    if (modalVideo) {
      modalVideo.pause();
      modalVideo.classList.add('hidden');
    }
    modalReel?.classList.add('hidden');
    if (modalYoutube) {
      modalYoutube.src = activeYoutubeEmbedUrl;
      modalYoutube.classList.remove('hidden');
    }
    showToast('Embedded YouTube video loaded.');
  });

  showcaseBtn?.addEventListener('click', openShowcaseModal);
  showcaseBtn?.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      openShowcaseModal();
    }
  });
  document.getElementById('close-showcase-modal')?.addEventListener('click', closeShowcaseModal);

  // Backdrop click closes modals
  ['horse-modal', 'dossier-modal'].forEach((id) => {
    const el = document.getElementById(id);
    el?.addEventListener('click', (e) => {
      if (e.target === el) el.classList.add('hidden');
    });
  });
  showcaseModal?.addEventListener('click', (e) => {
    if (e.target === showcaseModal) closeShowcaseModal();
  });

  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      document.getElementById('horse-modal')?.classList.add('hidden');
      document.getElementById('dossier-modal')?.classList.add('hidden');
      closeShowcaseModal();
    }
  });

  // Mobile Menu Toggle
  const mobileBtn = document.getElementById('mobile-menu-toggle');
  const mobileDrawer = document.getElementById('mobile-nav-drawer');
  mobileBtn?.addEventListener('click', () => {
    mobileDrawer.classList.toggle('open');
  });
  mobileDrawer?.querySelectorAll('a').forEach((link) => {
    link.addEventListener('click', () => mobileDrawer.classList.remove('open'));
  });

  // Stud Booking Form Submission -> Official Provisional Dossier
  const bookingForm = document.getElementById('stud-booking-form');
  bookingForm?.addEventListener('submit', (e) => {
    e.preventDefault();
    const patronName = document.getElementById('booking-name').value.trim() || 'Valued Patron';
    const studFarm = document.getElementById('booking-stud-farm').value.trim() || 'Private Equestrian Estate';
    const email = document.getElementById('booking-email').value.trim() || 'patron@estate.com';
    const phone = document.getElementById('booking-phone').value.trim() || '(+91) 81188 74220';
    const horse = document.getElementById('booking-horse').value.trim() || 'Not specified';
    const protocol = document.getElementById('booking-protocol').value;
    const inquiryType =
      bookingForm.querySelector('input[name="inquiryType"]:checked')?.value || 'Stud Contract Reservation';
    const notes = document.getElementById('booking-notes')?.value.trim() || '';
    const dossierId = 'ASH-2026-' + Math.floor(100000 + Math.random() * 900000);

    // Save enquiry into localStorage so Admin Portal can inspect and manage it
    try {
      const existing = JSON.parse(localStorage.getItem('ashwa_enquiries_v1') || '[]');
      const list = Array.isArray(existing) ? existing : [];
      list.unshift({
        id: dossierId,
        patronName,
        studFarm,
        email,
        phone,
        horse,
        protocol,
        inquiryType,
        notes,
        createdAt: new Date().toISOString()
      });
      localStorage.setItem('ashwa_enquiries_v1', JSON.stringify(list));
    } catch {
      // Ignore storage quota errors in confirmation flow
    }

    // Persist Enquiry to data/records.xlsx via server API
    saveRecordToExcel({
      uid: `enquiry:${dossierId}`,
      type: 'enquiry',
      typeLabel: 'Enquiry',
      name: patronName,
      subtitle: studFarm,
      category: inquiryType,
      categorySub: horse,
      price: '—',
      contact: phone,
      contactSub: email,
      details: [protocol, notes].filter(Boolean).join(' • ') || '—',
      date: new Date().toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }),
      ref: dossierId
    });

    const modal = document.getElementById('dossier-modal');
    const body = document.getElementById('dossier-modal-body');

    body.innerHTML = `
      <div style="border: 1.5px solid var(--gold); padding: 24px; border-radius: 8px; background: var(--bg-cream);">
        <div style="display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 8px; border-bottom: 1px solid var(--gold-border); padding-bottom: 12px; margin-bottom: 16px;">
          <span class="mono-tag">PROVISIONAL STUDBOOK #${escapeHtml(dossierId)}</span>
          <span class="coi-badge">PRIORITY SLOT RESERVED</span>
        </div>
        <h2 style="font-family: var(--font-serif); font-size: 2rem; color: var(--espresso-dark); margin-bottom: 8px;">
          Thank You, ${escapeHtml(patronName)}
        </h2>
        <p style="font-size: 0.9rem; color: var(--text-body); margin-bottom: 18px;">
          Your <strong>${escapeHtml(inquiryType)}</strong> has been registered with the ASHWA Stud Veterinary Desk (<strong>(+91) 81188 74220</strong>). Dr. Vikramaditya Rathore’s office will dispatch the formal Veterinary Semen &amp; LFG Contract within 4 business hours.
        </p>

        <div style="background: #FFFFFF; border: 1px solid var(--gold-border); padding: 16px; border-radius: 6px; font-family: var(--font-mono); font-size: 0.78rem; color: var(--espresso); display: flex; flex-direction: column; gap: 8px; margin-bottom: 20px;">
          <div><span style="color: var(--text-muted);">PATRON / STABLE:</span> ${escapeHtml(patronName)} (${escapeHtml(studFarm)})</div>
          <div><span style="color: var(--text-muted);">SELECTED EQUINE:</span> <strong style="color: var(--gold-deep);">${escapeHtml(horse)}</strong></div>
          <div><span style="color: var(--text-muted);">PROTOCOL:</span> ${escapeHtml(protocol)}</div>
          <div><span style="color: var(--text-muted);">CONTACT:</span> ${escapeHtml(email)} • ${escapeHtml(phone)}</div>
          <div><span style="color: var(--text-muted);">GUARANTEE:</span> 48-Hour Stand &amp; Nurse Live Foal Guarantee Included</div>
        </div>

        <div style="display: flex; gap: 12px;">
          <button type="button" class="btn btn-gold btn-sm full-width" onclick="window.print()">
            Print / Save Official PDF Certificate
          </button>
          <button type="button" class="btn btn-outline-gold btn-sm" onclick="document.getElementById('dossier-modal').classList.add('hidden')">
            Done
          </button>
        </div>
      </div>
    `;
    modal.classList.remove('hidden');
    bookingForm.reset();
  });
});
