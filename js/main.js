/* ================================================================
   AgriVanta — main.js
   All interactive behaviors, animations, and dynamic content
================================================================ */

'use strict';

/* ─── PRELOADER ──────────────────────────────────────────────── */
window.addEventListener('load', () => {
  const preloader = document.getElementById('preloader');
  const preloaderBar = document.getElementById('preloaderBar');
  const preloaderStatus = document.getElementById('preloaderStatus');

  const steps = [
    { pct: '30%', text: 'Connecting LoRaWAN Nodes…' },
    { pct: '65%', text: 'Synchronizing Satellite NDVI Radar…' },
    { pct: '90%', text: 'Booting Neural Agronomy Models…' },
    { pct: '100%', text: 'AgriVanta Ready.' }
  ];

  let currentStep = 0;
  const interval = setInterval(() => {
    if (currentStep < steps.length) {
      if (preloaderBar) preloaderBar.style.width = steps[currentStep].pct;
      if (preloaderStatus) preloaderStatus.textContent = steps[currentStep].text;
      currentStep++;
    } else {
      clearInterval(interval);
      setTimeout(() => {
        if (preloader) preloader.classList.add('hidden');
        document.body.style.overflow = '';
        fireHeroEntrance();
      }, 300);
    }
  }, 250);
});
document.body.style.overflow = 'hidden';

/* ─── SCROLL REVEAL (non-hero sections) ──────────────────────── */
const revealObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.add('revealed');
      revealObserver.unobserve(entry.target);
    }
  });
}, { threshold: 0.1, rootMargin: '0px 0px -40px 0px' });

document.querySelectorAll('.reveal-up, .reveal-left, .reveal-right').forEach(el => {
  revealObserver.observe(el);
});



/* ═══════════════════════════════════════════════════════════════
   NAVBAR — UPGRADED
════════════════════════════════════════════════════════════════ */
const navbar      = document.getElementById('navbar');
const hamburger   = document.getElementById('hamburger');
const mobileMenu  = document.getElementById('mobileMenu');
const mobClose    = document.getElementById('mobClose');
const mobBackdrop = document.getElementById('mobBackdrop');
const navProgress = document.getElementById('navProgress');

/* ── Scroll-progress bar ─────────────────────────────────────── */
function updateScrollProgress() {
  const scrollTop  = window.scrollY;
  const docHeight  = document.documentElement.scrollHeight - window.innerHeight;
  const pct        = docHeight > 0 ? (scrollTop / docHeight) * 100 : 0;
  navProgress.style.width = pct + '%';
}

/* ── Hide-on-scroll-down / show-on-scroll-up ─────────────────── */
let lastScrollY   = 0;
let scrollDir     = 'up';
let ticking       = false;

function handleNavScroll() {
  const y = window.scrollY;

  /* Scrolled class for shadow / border */
  navbar.classList.toggle('scrolled', y > 24);

  /* Hide when scrolling down past 150 px; reveal on scroll-up */
  if (y > 150 && !mobileMenu.classList.contains('open')) {
    if (y > lastScrollY && scrollDir !== 'down') {
      scrollDir = 'down';
      navbar.classList.add('nav-hidden');
    } else if (y < lastScrollY && scrollDir !== 'up') {
      scrollDir = 'up';
      navbar.classList.remove('nav-hidden');
    }
  } else {
    navbar.classList.remove('nav-hidden');
  }
  lastScrollY = y;

  updateScrollProgress();
  updateActiveNavLink();
  toggleBackToTop();
}

window.addEventListener('scroll', () => {
  if (!ticking) {
    requestAnimationFrame(() => { handleNavScroll(); ticking = false; });
    ticking = true;
  }
}, { passive: true });

/* ── Mobile drawer open / close ──────────────────────────────── */
function openDrawer() {
  hamburger.classList.add('open');
  hamburger.setAttribute('aria-expanded', 'true');
  mobileMenu.classList.add('open');
  mobileMenu.setAttribute('aria-hidden', 'false');
  document.body.style.overflow = 'hidden';
  // Show navbar if hidden
  navbar.classList.remove('nav-hidden');
  highlightActiveMobLink();
}

function closeDrawer() {
  hamburger.classList.remove('open');
  hamburger.setAttribute('aria-expanded', 'false');
  mobileMenu.classList.remove('open');
  mobileMenu.setAttribute('aria-hidden', 'true');
  document.body.style.overflow = '';
}

hamburger.addEventListener('click', () => {
  mobileMenu.classList.contains('open') ? closeDrawer() : openDrawer();
});
mobClose    && mobClose.addEventListener('click', closeDrawer);
mobBackdrop && mobBackdrop.addEventListener('click', closeDrawer);

/* Close drawer when any mobile link is clicked */
document.querySelectorAll('.mob-link').forEach(link => {
  link.addEventListener('click', closeDrawer);
});

/* ESC key closes drawer */
document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && mobileMenu.classList.contains('open')) closeDrawer();
});

/* ── Active nav link — desktop ───────────────────────────────── */
/* Updated section list matches the 6 nav items */
const navSections = ['home', 'about', 'cropguide', 'smartfarming', 'marketplace', 'contact'];

function updateActiveNavLink() {
  let current = '';
  navSections.forEach(id => {
    const el = document.getElementById(id);
    if (el && el.getBoundingClientRect().top <= 110) current = id;
  });

  document.querySelectorAll('.nav-link').forEach(link => {
    const sec = link.getAttribute('data-section');
    link.classList.toggle('active', sec === current);
  });
}

/* ── Active mobile link highlight ────────────────────────────── */
function highlightActiveMobLink() {
  let current = '';
  navSections.forEach(id => {
    const el = document.getElementById(id);
    if (el && el.getBoundingClientRect().top <= 110) current = id;
  });
  document.querySelectorAll('.mob-link').forEach(link => {
    const href = link.getAttribute('href')?.replace('#', '');
    link.classList.toggle('mob-active', href === current);
  });
}


/* ─── BACK TO TOP ────────────────────────────────────────────── */
const backToTop = document.getElementById('backToTop');
function toggleBackToTop() {
  if (window.scrollY > 400) {
    backToTop.classList.add('visible');
  } else {
    backToTop.classList.remove('visible');
  }
}
backToTop.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));

/* ═══════════════════════════════════════════════════════════════
   HERO — ENTRANCE ANIMATIONS
════════════════════════════════════════════════════════════════ */
function fireHeroEntrance() {
  /* 1. Fire all .hero-anim elements in sequence */
  document.querySelectorAll('.hero-anim').forEach(el => {
    el.classList.add('in');
  });

  /* 2. Stagger each heading line individually */
  document.querySelectorAll('.hero-line').forEach((line, i) => {
    setTimeout(() => line.classList.add('in'), 150 + i * 160);
  });
}

/* ── Pollen / floating particles ──────────────────────────────── */
function createParticles() {
  const container = document.getElementById('particles');
  if (!container) return;
  const count = 28;
  for (let i = 0; i < count; i++) {
    const p = document.createElement('div');
    p.className = 'particle';
    const size = Math.random() * 9 + 3;
    p.style.cssText = `
      width: ${size}px; height: ${size}px;
      left: ${Math.random() * 100}%;
      top: ${Math.random() * 80 + 10}%;
      animation-duration: ${Math.random() * 10 + 8}s;
      animation-delay: ${Math.random() * 8}s;
      opacity: ${Math.random() * 0.4 + 0.2};
    `;
    container.appendChild(p);
  }
}
createParticles();

/* ── Subtle card parallax on mouse move ───────────────────────── */
const heroCards = document.querySelector('.hero-cards');
const heroSection = document.getElementById('home');
if (heroCards && heroSection) {
  heroSection.addEventListener('mousemove', (e) => {
    const rect = heroSection.getBoundingClientRect();
    const cx = (e.clientX - rect.left) / rect.width  - 0.5;
    const cy = (e.clientY - rect.top)  / rect.height - 0.5;
    heroCards.style.transform = `perspective(900px) rotateY(${cx * -5}deg) rotateX(${cy * 3}deg)`;
  });
  heroSection.addEventListener('mouseleave', () => {
    heroCards.style.transform = '';
  });
}


/* ─── COUNTER ANIMATION ──────────────────────────────────────── */
function animateCounter(el) {
  const target = parseInt(el.dataset.target, 10);
  const duration = 2000;
  const step = target / (duration / 16);
  let current = 0;
  const timer = setInterval(() => {
    current += step;
    if (current >= target) {
      current = target;
      clearInterval(timer);
    }
    el.textContent = Math.floor(current).toLocaleString();
  }, 16);
}
const counterObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.querySelectorAll('.counter').forEach(animateCounter);
      counterObserver.unobserve(entry.target);
    }
  });
}, { threshold: 0.4 });
const statsSection = document.querySelector('.stats-section');
if (statsSection) counterObserver.observe(statsSection);

/* ═══════════════════════════════════════════════════════════════
   CROP GUIDE DATA & RENDERING
════════════════════════════════════════════════════════════════ */
const crops = [
  // ── 1. RICE ──
  {
    name: 'Basmati Paddy Rice',
    category: 'rice',
    badge: 'Premium Grain',
    image: 'https://images.unsplash.com/photo-1586201375761-83865001e31c?auto=format&fit=crop&w=700&q=80',
    desc: 'High-aroma long grain rice popular for export and high commercial yield.',
    soil: 'Deep clayey loam or silty clay with high water-retention capacity',
    water: 'High (1,200 - 1,500 mm); continuous 2-5 cm standing water till grain fill',
    season: 'Kharif / Monsoon season (June - November)',
    tips: 'Practice alternate wetting & drying (AWD) to save 30% water while preserving yield. Keep fields weed-free during the first 45 days.',
    duration: '120 - 140 days',
    harvest: 'Golden yellow panicles'
  },
  {
    name: 'Non-Basmati Hybrid Rice',
    category: 'rice',
    badge: 'High Yield',
    image: 'https://images.unsplash.com/photo-1536304993881-ff6e9eefa2a6?auto=format&fit=crop&w=700&q=80',
    desc: 'Disease-resistant, high-tillering variety optimized for mechanized harvesting.',
    soil: 'Alluvial and heavy clay soils with pH 5.5 - 7.0',
    water: 'Moderate-High (1,000 - 1,200 mm) with drip or controlled furrow irrigation',
    season: 'Kharif & Rabi (dual season adaptable)',
    tips: 'Apply nitrogen in 3 split doses (basal, tillering, panicle initiation) to maximize grain weight and avoid lodging.',
    duration: '110 - 125 days',
    harvest: 'Firm kernel test'
  },

  // ── 2. WHEAT ──
  {
    name: 'Sharbati Bread Wheat',
    category: 'wheat',
    badge: 'Golden Harvest',
    image: 'https://images.unsplash.com/photo-1574323347407-f5e1ad6d020b?auto=format&fit=crop&w=700&q=80',
    desc: 'Golden-lustre milling wheat known for high protein content and premium market price.',
    soil: 'Well-drained fertile loamy to clay-loamy soils with neutral pH 6.0 - 7.5',
    water: 'Moderate (400 - 550 mm); 4-6 critical irrigations at crown root stage',
    season: 'Rabi / Winter season (October - April)',
    tips: 'Avoid moisture stress during Crown Root Initiation (CRI at 21 days) and flowering. Treat seed with Trichoderma before sowing.',
    duration: '115 - 130 days',
    harvest: 'Dry brittle stems'
  },
  {
    name: 'Durum Semolina Wheat',
    category: 'wheat',
    badge: 'Drought Tolerant',
    image: 'https://images.unsplash.com/photo-1500937386664-56d1dfef3854?auto=format&fit=crop&w=700&q=80',
    desc: 'Hard amber wheat ideal for pasta, couscous, and semolina processing.',
    soil: 'Deep black cotton soil or heavy clay loams with good drainage',
    water: 'Low-Moderate (300 - 450 mm); highly resilient to heat waves',
    season: 'Rabi (November - March)',
    tips: 'Sow at 5 cm depth with row spacing of 20 cm. Use laser land leveling to ensure uniform germination.',
    duration: '120 - 135 days',
    harvest: 'Grain moisture < 12%'
  },

  // ── 3. VEGETABLES ──
  {
    name: 'Roma Hybrid Tomato',
    category: 'vegetables',
    badge: 'High Demand',
    image: 'https://images.unsplash.com/photo-1592924357228-91a4daadcfea?auto=format&fit=crop&w=700&q=80',
    desc: 'Firm, fleshy determinate tomato variety ideal for culinary markets and processing.',
    soil: 'Rich sandy loam with organic compost, well-aerated, pH 6.0 - 6.8',
    water: 'Moderate (600 - 800 mm); drip irrigation recommended to prevent blight',
    season: 'Year-round in polyhouse; August-November & January-April outdoors',
    tips: 'Stake vines early to keep fruit off wet soil. Apply calcium-rich foliar sprays to eliminate blossom end rot.',
    duration: '70 - 90 days',
    harvest: 'Deep uniform red'
  },
  {
    name: 'Bell Pepper (Capsicum)',
    category: 'vegetables',
    badge: 'Polyhouse Star',
    image: 'https://images.unsplash.com/photo-1563565375-f3fdfdbefa83?auto=format&fit=crop&w=700&q=80',
    desc: 'Crisp thick-walled green, yellow, and red peppers with high market return.',
    soil: 'Porous loamy soil rich in decomposed manure, pH 6.5 - 7.5',
    water: 'Consistent moisture via drip fertigation (avoid waterlogged roots)',
    season: 'Spring / Summer (February - July) & Winter protected crop',
    tips: 'Prune to 2-4 main stems for larger fruit size. Maintain 25°C - 28°C canopy temperature under 50% shade nets.',
    duration: '80 - 100 days',
    harvest: 'Glossy firm skin'
  },
  {
    name: 'Crisp Red Onion',
    category: 'vegetables',
    badge: 'Long Storage',
    image: 'https://images.unsplash.com/photo-1618512496248-a07fe83aa8cb?auto=format&fit=crop&w=700&q=80',
    desc: 'Pungent red bulb vegetable with long post-harvest shelf life.',
    soil: 'Friable sandy loam with organic matter, free from stones, pH 5.8 - 6.5',
    water: 'Frequent shallow irrigation; stop water 15 days before harvest',
    season: 'Rabi (November - April) & Kharif (June - October)',
    tips: 'Cure harvested bulbs under shaded airflow for 10 days to form tight outer papery skin that prevents rotting in storage.',
    duration: '110 - 130 days',
    harvest: '50% neck fall'
  },

  // ── 4. FRUITS ──
  {
    name: 'Alphonso Mango',
    category: 'fruits',
    badge: 'King of Fruits',
    image: 'https://images.unsplash.com/photo-1553279768-865429fa0078?auto=format&fit=crop&w=700&q=80',
    desc: 'World-renowned dessert mango with rich saffron pulp and intense aroma.',
    soil: 'Deep well-drained laterite or alluvial soil with pH 5.5 - 7.5',
    water: 'Deep watering every 10-15 days during fruit set; stop 3 weeks before picking',
    season: 'Perennial orchard; Flowering Dec-Jan, Harvesting April-June',
    tips: 'Apply paclobutrazol growth regulators judiciously for regular bearing. Prune inner branches post-harvest to allow sunlight entry.',
    duration: 'Perennial tree',
    harvest: 'Shoulder rounding & slight yellowing'
  },
  {
    name: 'Cavendish Banana',
    category: 'fruits',
    badge: 'Year-round Yield',
    image: 'https://images.unsplash.com/photo-1571771894821-ce9b6c11b08e?auto=format&fit=crop&w=700&q=80',
    desc: 'High-density plantation fruit providing dependable year-round cash flow.',
    soil: 'Rich alluvial or volcanic loam with excellent drainage, pH 6.0 - 7.5',
    water: 'High (1,800 - 2,000 mm); daily drip fertigation required',
    season: 'Planted June-July or September-October; 11-12 month harvest cycle',
    tips: 'De-sucker extra shoots to direct nutrition to the mother plant. Cover fruit bunches with perforated blue polythene sleeves.',
    duration: '10 - 12 months',
    harvest: 'Angular to rounded fingers'
  },
  {
    name: 'Fuji & Gala Apples',
    category: 'fruits',
    badge: 'High Altitude',
    image: 'https://images.unsplash.com/photo-1560806887-1e4cd0b6cbd6?auto=format&fit=crop&w=700&q=80',
    desc: 'Crisp, sweet commercial apple varieties suited for temperate mountain valleys.',
    soil: 'Deep fertile loam with good subsoil drainage, pH 6.0 - 6.5',
    water: 'Regular drip irrigation during fruit expansion (May - July)',
    season: 'Spring bloom, Autumn harvest (August - October)',
    tips: 'Ensure 700 - 1,000 chilling hours below 7°C for bud break. Thin young fruitlets to 1 apple per cluster for premium caliber size.',
    duration: 'Perennial orchard',
    harvest: 'Full color break'
  },

  // ── 5. ORGANIC CROPS ──
  {
    name: 'Organic Curcumin Turmeric',
    category: 'organic',
    badge: 'Superfood Certified',
    image: 'https://images.unsplash.com/photo-1615485290382-441e4d049cb5?auto=format&fit=crop&w=700&q=80',
    desc: 'High-curcumin golden rhizome crop grown without synthetic fertilizers or pesticides.',
    soil: 'Loose friable sandy clay loam rich in neem cake & vermicompost',
    water: 'Moderate (15-20 irrigations in light soil; mulch to preserve moisture)',
    season: 'Monsoon sowing (May - July); Harvest Jan - March',
    tips: 'Use dense straw mulching (2-3 layers) to suppress weeds and conserve soil microbes. Apply Jeevamrutha organic biostimulant fortnightly.',
    duration: '8 - 9 months',
    harvest: 'Lower leaves dry & yellow'
  },
  {
    name: 'Organic Brown Desi Chickpea',
    category: 'organic',
    badge: 'Nitrogen Fixing',
    image: 'https://images.unsplash.com/photo-1515543237350-b3eea1ec8082?auto=format&fit=crop&w=700&q=80',
    desc: 'Hardy indigenous pulse that regenerates farm soil biology naturally.',
    soil: 'Medium to heavy soils with moderate water-holding capacity, pH 6.0 - 8.0',
    water: 'Low (150 - 250 mm); highly drought tolerant, only 1-2 irrigations needed',
    season: 'Post-monsoon Rabi crop (October - February)',
    tips: 'Inoculate seed with Rhizobium and Phosphate Solubilizing Bacteria (PSB). Practice intercropping with mustard or barley to confuse pests.',
    duration: '90 - 110 days',
    harvest: 'Pods rattle with dry seed'
  },
  {
    name: 'Organic Desi Ginger (Adrak)',
    category: 'organic',
    badge: 'High Value',
    image: 'https://images.unsplash.com/photo-1615485500704-8e990f9900f7?auto=format&fit=crop&w=700&q=80',
    desc: 'Spicy medicinal aromatic root cultivated organically with cow dung manure and biochar.',
    soil: 'Rich humus loam, well drained, sheltered from strong winds, pH 5.5 - 6.5',
    water: 'Moderate; soil must be damp but never soggy or root rot will occur',
    season: 'Early monsoon (April - June)',
    tips: 'Use raised beds of 15 cm height to ensure zero stagnant water. Spray fermented butter-milk (chaas) to fend off leaf spot fungi organically.',
    duration: '8 - 10 months',
    harvest: 'Leaves wither & turn golden'
  }
];

let currentFilter = 'all';
let searchQuery = '';

function renderCrops() {
  const grid = document.getElementById('cropGrid');
  if (!grid) return;

  const filtered = crops.filter(crop => {
    const matchFilter = currentFilter === 'all' || crop.category === currentFilter;
    const matchSearch = crop.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                        crop.desc.toLowerCase().includes(searchQuery.toLowerCase()) ||
                        crop.soil.toLowerCase().includes(searchQuery.toLowerCase()) ||
                        crop.tips.toLowerCase().includes(searchQuery.toLowerCase());
    return matchFilter && matchSearch;
  });

  grid.innerHTML = '';
  if (filtered.length === 0) {
    grid.innerHTML = `
      <div class="crop-empty-state">
        <i class="fa-solid fa-seedling"></i>
        <h3>No matching crops found</h3>
        <p>Try searching for a different keyword or select another category above.</p>
        <button class="btn btn-outline btn-sm" onclick="resetCropSearch()">Reset Search</button>
      </div>
    `;
    return;
  }

  filtered.forEach((crop, idx) => {
    const card = document.createElement('div');
    card.className = 'crop-full-card';
    card.style.animationDelay = `${(idx % 6) * 0.08}s`;
    
    // Category icon helper
    const catIcon = {
      rice: 'fa-bowl-rice',
      wheat: 'fa-wheat-awn',
      vegetables: 'fa-carrot',
      fruits: 'fa-apple-whole',
      organic: 'fa-leaf'
    }[crop.category] || 'fa-seedling';

    const catLabel = {
      rice: 'Rice',
      wheat: 'Wheat',
      vegetables: 'Vegetable',
      fruits: 'Fruit',
      organic: 'Organic'
    }[crop.category] || 'Crop';

    card.innerHTML = `
      <div class="crop-img-wrap">
        <img src="${crop.image}" alt="${crop.name}" loading="lazy" />
        <span class="crop-cat-pill"><i class="fa-solid ${catIcon}"></i> ${catLabel}</span>
        <span class="crop-badge-pill">${crop.badge}</span>
      </div>

      <div class="crop-card-body">
        <div class="crop-head">
          <h3 class="crop-name">${crop.name}</h3>
          <span class="crop-duration"><i class="fa-solid fa-clock"></i> ${crop.duration}</span>
        </div>
        <p class="crop-description">${crop.desc}</p>

        <div class="crop-specs">
          <!-- Soil -->
          <div class="crop-spec-item">
            <div class="spec-icon soil-ico"><i class="fa-solid fa-mountain"></i></div>
            <div class="spec-content">
              <strong>Soil Requirement</strong>
              <p>${crop.soil}</p>
            </div>
          </div>

          <!-- Water -->
          <div class="crop-spec-item">
            <div class="spec-icon water-ico"><i class="fa-solid fa-droplet"></i></div>
            <div class="spec-content">
              <strong>Water Requirement</strong>
              <p>${crop.water}</p>
            </div>
          </div>

          <!-- Growing Season -->
          <div class="crop-spec-item">
            <div class="spec-icon season-ico"><i class="fa-solid fa-calendar-days"></i></div>
            <div class="spec-content">
              <strong>Growing Season</strong>
              <p>${crop.season}</p>
            </div>
          </div>
        </div>

        <!-- Farming Tips Box -->
        <div class="crop-tips-box">
          <div class="tips-header">
            <i class="fa-solid fa-lightbulb"></i>
            <span>Agronomist Tip</span>
          </div>
          <p class="tips-text">${crop.tips}</p>
        </div>

        <div class="crop-card-footer">
          <span class="harvest-sign"><i class="fa-solid fa-wheat-awn"></i> Harvest: ${crop.harvest}</span>
          <a href="#contact" class="crop-action-btn">
            Get Advisory <i class="fa-solid fa-arrow-right"></i>
          </a>
        </div>
      </div>
    `;
    grid.appendChild(card);
  });
}
renderCrops();

// Asynchronously sync with Backend Crops API
async function syncBackendCrops() {
  if (!window.AgriAPI) return;
  try {
    const backendData = await window.AgriAPI.getCrops();
    if (backendData && Array.isArray(backendData) && backendData.length > 0) {
      crops = backendData.map(c => ({
        name: c.name,
        category: (c.category || '').toLowerCase().replace(' crops', '').trim(),
        badge: 'AgriVanta Certified',
        image: c.image_url || 'https://images.unsplash.com/photo-1574323347407-f5e1ad6d020b?auto=format&fit=crop&w=700&q=80',
        desc: c.scientific_name ? `${c.scientific_name} — High viability agronomic strain.` : (c.farming_tips || 'High viability agronomic strain.'),
        soil: c.soil_requirement,
        water: c.water_requirement,
        season: c.growing_season,
        tips: c.farming_tips || 'Adopt recommended micro-irrigation and pest scouting schedule.',
        duration: c.climate_suitability || 'Standard Season',
        harvest: 'Physiological maturity'
      }));
      renderCrops();
    }
  } catch (e) {
    console.info('Backend Crops API sync note:', e.message);
  }
}
syncBackendCrops();

function resetCropSearch() {
  currentFilter = 'all';
  searchQuery = '';
  document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
  document.querySelector('.filter-btn[data-filter="all"]')?.classList.add('active');
  const searchInput = document.getElementById('cropSearch');
  if (searchInput) searchInput.value = '';
  renderCrops();
}

// Filter buttons
document.querySelectorAll('.filter-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    currentFilter = btn.dataset.filter;
    renderCrops();
  });
});

// Search input
const cropSearch = document.getElementById('cropSearch');
if (cropSearch) {
  cropSearch.addEventListener('input', (e) => {
    searchQuery = e.target.value;
    renderCrops();
  });
}

/* ═══════════════════════════════════════════════════════════════
   MARKETPLACE DATA & RENDERING
════════════════════════════════════════════════════════════════ */
/* ═══════════════════════════════════════════════════════════════
   MARKETPLACE DATA & ECOMMERCE RENDERER
════════════════════════════════════════════════════════════════ */
const marketItems = [
  // ── SEEDS ──
  {
    id: 'm1',
    name: 'Certified Hybrid Basmati Paddy Seeds',
    category: 'seeds',
    badge: 'Certified',
    image: 'https://images.unsplash.com/photo-1586201375761-83865001e31c?auto=format&fit=crop&w=600&q=80',
    desc: 'High germination rate (>92%), drought-tolerant, premium elongated grain.',
    price: '₹480',
    unit: 'per 5 kg bag',
    rating: 4.9,
    reviews: 142,
    stock: 'In Stock'
  },
  {
    id: 'm2',
    name: 'HD-2967 High-Yield Bread Wheat Seeds',
    category: 'seeds',
    badge: 'Bestseller',
    image: 'https://images.unsplash.com/photo-1574323347407-f5e1ad6d020b?auto=format&fit=crop&w=600&q=80',
    desc: 'Rust-resistant golden grains with superior baking flour quality.',
    price: '₹850',
    unit: 'per 20 kg sack',
    rating: 4.8,
    reviews: 98,
    stock: 'In Stock'
  },
  {
    id: 'm3',
    name: 'F1 Hybrid Roma Tomato Seeds',
    category: 'seeds',
    badge: 'High Germination',
    image: 'https://images.unsplash.com/photo-1592924357228-91a4daadcfea?auto=format&fit=crop&w=600&q=80',
    desc: 'Determinate variety, prolific fruiting, resistant to leaf curl virus.',
    price: '₹340',
    unit: 'per 10g packet',
    rating: 4.7,
    reviews: 76,
    stock: 'In Stock'
  },

  // ── FERTILIZERS ──
  {
    id: 'm4',
    name: 'Balanced NPK 19-19-19 Water Soluble',
    category: 'fertilizers',
    badge: '100% Soluble',
    image: 'https://images.unsplash.com/photo-1585314062340-f1a5a7c9328d?auto=format&fit=crop&w=600&q=80',
    desc: 'Fast-acting foliar and drip fertigation macro-nutrient booster.',
    price: '₹1,250',
    unit: 'per 25 kg bag',
    rating: 4.9,
    reviews: 210,
    stock: 'In Stock'
  },
  {
    id: 'm5',
    name: 'Chelated Micronutrient Fertilizer Mix',
    category: 'fertilizers',
    badge: 'Multi-Nutrient',
    image: 'https://images.unsplash.com/photo-1589923188900-85dae523342b?auto=format&fit=crop&w=600&q=80',
    desc: 'Zinc, Iron, Boron, Copper, Manganese, and Molybdenum in EDTA form.',
    price: '₹620',
    unit: 'per 1 kg pack',
    rating: 4.8,
    reviews: 64,
    stock: 'In Stock'
  },
  {
    id: 'm6',
    name: 'Organic Slow-Release Neem Cake Fertilizer',
    category: 'fertilizers',
    badge: 'Soil Enhancer',
    image: 'https://images.unsplash.com/photo-1615485290382-441e4d049cb5?auto=format&fit=crop&w=600&q=80',
    desc: 'Enriched with neem bitters to repel nematodes while providing nitrogen.',
    price: '₹750',
    unit: 'per 25 kg bag',
    rating: 4.8,
    reviews: 115,
    stock: 'In Stock'
  },

  // ── FARMING EQUIPMENT ──
  {
    id: 'm7',
    name: 'Smart Drip Irrigation Automation Kit',
    category: 'equipment',
    badge: '40% Water Saver',
    image: 'https://images.unsplash.com/photo-1563514227147-6d2ff665a6a0?auto=format&fit=crop&w=600&q=80',
    desc: 'Complete 1-acre kit with battery-operated digital timer and pressure regulator.',
    price: '₹8,499',
    unit: 'complete kit',
    rating: 4.9,
    reviews: 82,
    stock: 'In Stock'
  },
  {
    id: 'm8',
    name: 'Electric Battery Backpack Crop Sprayer 16L',
    category: 'equipment',
    badge: 'Heavy Duty',
    image: 'https://images.unsplash.com/photo-1598880940371-c756e015fea1?auto=format&fit=crop&w=600&q=80',
    desc: 'High-pressure 12V motor, stainless telescopic lance, 6 hours continuous battery run.',
    price: '₹2,850',
    unit: 'per unit',
    rating: 4.7,
    reviews: 130,
    stock: 'In Stock'
  },
  {
    id: 'm9',
    name: 'Portable 4-in-1 Soil NPK & Moisture Tester',
    category: 'equipment',
    badge: 'Digital Probe',
    image: 'https://images.unsplash.com/photo-1581092160607-ee22621dd758?auto=format&fit=crop&w=600&q=80',
    desc: 'Direct digital reading of soil pH, moisture percentage, temperature, and sunlight.',
    price: '₹1,950',
    unit: 'per unit',
    rating: 4.8,
    reviews: 94,
    stock: 'In Stock'
  },

  // ── ORGANIC PRODUCTS ──
  {
    id: 'm10',
    name: 'Pure Cold-Pressed Bio-Neem Oil (10,000 ppm)',
    category: 'organic',
    badge: 'Certified Organic',
    image: 'https://images.unsplash.com/photo-1608571423902-eed4a5ad8108?auto=format&fit=crop&w=600&q=80',
    desc: 'Potent organic botanical pesticide for aphid, whitefly, and caterpillar prevention.',
    price: '₹420',
    unit: 'per 1 Litre bottle',
    rating: 4.9,
    reviews: 185,
    stock: 'In Stock'
  },
  {
    id: 'm11',
    name: 'Microbial Enriched Vermicompost Manure',
    category: 'organic',
    badge: '100% Pure Humus',
    image: 'https://images.unsplash.com/photo-1464226184884-fa280b87c399?auto=format&fit=crop&w=600&q=80',
    desc: 'Earthworm compost packed with beneficial fungi and root growth auxins.',
    price: '₹490',
    unit: 'per 30 kg sack',
    rating: 4.8,
    reviews: 160,
    stock: 'In Stock'
  },
  {
    id: 'm12',
    name: 'Liquid Seaweed Extract Bio-Stimulant',
    category: 'organic',
    badge: 'Growth Booster',
    image: 'https://images.unsplash.com/photo-1542601906990-b4d3fb778b09?auto=format&fit=crop&w=600&q=80',
    desc: 'Ascophyllum nodosum marine algae rich in natural cytokinins and stress protectors.',
    price: '₹580',
    unit: 'per 500 ml',
    rating: 4.9,
    reviews: 112,
    stock: 'In Stock'
  }
];

let activeMarketCat = 'all';
let marketSearchTerm = '';
let cartItemsCount = 0;

function renderMarket() {
  const grid = document.getElementById('marketGrid');
  if (!grid) return;

  const filtered = marketItems.filter(item => {
    const matchCat = (activeMarketCat === 'all' || item.category === activeMarketCat);
    const matchSearch = item.name.toLowerCase().includes(marketSearchTerm.toLowerCase()) ||
                        item.desc.toLowerCase().includes(marketSearchTerm.toLowerCase()) ||
                        item.category.toLowerCase().includes(marketSearchTerm.toLowerCase());
    return matchCat && matchSearch;
  });

  grid.innerHTML = '';
  if (filtered.length === 0) {
    grid.innerHTML = `
      <div class="crop-empty-state" style="grid-column: 1 / -1;">
        <i class="fa-solid fa-cart-arrow-down"></i>
        <h3>No products found</h3>
        <p>No agricultural products match "${marketSearchTerm}". Try different keywords or reset filter.</p>
        <button class="btn btn-outline btn-sm" onclick="resetMarketFilter()">Reset Marketplace</button>
      </div>
    `;
    return;
  }

  filtered.forEach((item, idx) => {
    const card = document.createElement('div');
    card.className = 'ecommerce-product-card';
    card.style.animationDelay = `${(idx % 4) * 0.08}s`;

    card.innerHTML = `
      <div class="epc-thumb-wrap">
        <img src="${item.image}" alt="${item.name}" loading="lazy" />
        <span class="epc-badge">${item.badge}</span>
        <button class="epc-wishlist-btn" title="Add to Wishlist" onclick="toggleWishlist(this)">
          <i class="fa-regular fa-heart"></i>
        </button>
      </div>
      <div class="epc-body">
        <div class="epc-rating-row">
          <div class="epc-stars">
            <i class="fa-solid fa-star"></i>
            <span>${item.rating}</span>
          </div>
          <span class="epc-reviews">(${item.reviews} reviews)</span>
          <span class="epc-stock"><i class="fa-solid fa-circle-check"></i> ${item.stock}</span>
        </div>
        <h4 class="epc-title">${item.name}</h4>
        <p class="epc-desc">${item.desc}</p>
        <div class="epc-price-box">
          <div class="epc-price-wrap">
            <span class="epc-price">${item.price}</span>
            <small class="epc-unit">${item.unit}</small>
          </div>
          <button class="btn btn-primary btn-sm epc-cart-btn" onclick="addToCart('${item.name.replace(/'/g, "\\'")}', this)">
            <i class="fa-solid fa-cart-plus"></i> Add
          </button>
        </div>
      </div>
    `;
    grid.appendChild(card);
  });
}
renderMarket();

// Asynchronously sync Marketplace with Backend
async function syncBackendMarketplace() {
  if (!window.AgriAPI) return;
  try {
    const backendProducts = await window.AgriAPI.getProducts();
    if (backendProducts && Array.isArray(backendProducts) && backendProducts.length > 0) {
      marketItems = backendProducts.map(p => ({
        id: p.id,
        name: p.name,
        category: p.category,
        badge: 'In Stock',
        image: p.image_url || 'https://images.unsplash.com/photo-1586201375761-83865001e31c?auto=format&fit=crop&w=600&q=80',
        desc: p.description || 'Verified agricultural supply from certified vendors.',
        price: `₹${p.price.toLocaleString('en-IN')}`,
        unit: p.unit || 'per bag',
        rating: 4.8,
        reviews: 45,
        stock: p.stock_quantity > 0 ? `${p.stock_quantity} in Stock` : 'Out of Stock'
      }));
      renderMarket();
    }
  } catch (e) {
    console.info('Backend marketplace sync note:', e.message);
  }
}
syncBackendMarketplace();

// Category buttons
document.querySelectorAll('.market-cat').forEach(cat => {
  cat.addEventListener('click', () => {
    document.querySelectorAll('.market-cat').forEach(c => c.classList.remove('active'));
    cat.classList.add('active');
    activeMarketCat = cat.dataset.cat;
    renderMarket();
  });
});

// Search input
const marketSearchInput = document.getElementById('marketSearch');
const marketClearBtn = document.getElementById('marketClearBtn');
if (marketSearchInput) {
  marketSearchInput.addEventListener('input', (e) => {
    marketSearchTerm = e.target.value;
    if (marketClearBtn) {
      marketClearBtn.style.display = marketSearchTerm ? 'block' : 'none';
    }
    renderMarket();
  });
}

if (marketClearBtn) {
  marketClearBtn.addEventListener('click', () => {
    if (marketSearchInput) marketSearchInput.value = '';
    marketSearchTerm = '';
    marketClearBtn.style.display = 'none';
    renderMarket();
  });
}

function resetMarketFilter() {
  activeMarketCat = 'all';
  marketSearchTerm = '';
  document.querySelectorAll('.market-cat').forEach(c => c.classList.remove('active'));
  document.querySelector('.market-cat[data-cat="all"]')?.classList.add('active');
  if (marketSearchInput) marketSearchInput.value = '';
  if (marketClearBtn) marketClearBtn.style.display = 'none';
  renderMarket();
}

// Add to Cart Interactive Functionality
function addToCart(productName, btn) {
  cartItemsCount++;
  const countBadge = document.getElementById('cartCount');
  if (countBadge) {
    countBadge.textContent = cartItemsCount;
    countBadge.classList.add('bump');
    setTimeout(() => countBadge.classList.remove('bump'), 300);
  }

  // Button state change
  const originalHtml = btn.innerHTML;
  btn.innerHTML = '<i class="fa-solid fa-check"></i> Added';
  btn.style.background = '#15803d';
  setTimeout(() => {
    btn.innerHTML = originalHtml;
    btn.style.background = '';
  }, 1200);

  // Show Toast
  const toast = document.getElementById('cartToast');
  const toastMsg = document.getElementById('toastMsg');
  if (toast && toastMsg) {
    toastMsg.textContent = `${productName} added to cart!`;
    toast.classList.add('show');
    setTimeout(() => toast.classList.remove('show'), 2500);
  }
}

function toggleWishlist(btn) {
  const icon = btn.querySelector('i');
  if (icon.classList.contains('fa-regular')) {
    icon.classList.remove('fa-regular');
    icon.classList.add('fa-solid');
    btn.style.color = '#ef4444';
  } else {
    icon.classList.remove('fa-solid');
    icon.classList.add('fa-regular');
    btn.style.color = '';
  }
}

/* ─── TESTIMONIALS SLIDER ────────────────────────────────────── */
const cards = document.querySelectorAll('.testimonial-card');
const dots  = document.querySelectorAll('.dot');
let currentTesti = 0;
let testiTimer;

function showTestimonial(idx) {
  cards.forEach(c => c.classList.remove('active'));
  dots.forEach(d => d.classList.remove('active'));
  cards[idx].classList.add('active');
  dots[idx].classList.add('active');
  currentTesti = idx;
}

function nextTestimonial() {
  showTestimonial((currentTesti + 1) % cards.length);
}

function startTestiAutoplay() {
  testiTimer = setInterval(nextTestimonial, 5000);
}
startTestiAutoplay();

dots.forEach(dot => {
  dot.addEventListener('click', () => {
    clearInterval(testiTimer);
    showTestimonial(parseInt(dot.dataset.i, 10));
    startTestiAutoplay();
  });
});

/* ─── CONTACT & FARMER REGISTRATION INTERACTIVITY ───────────── */
const tabContactBtn = document.getElementById('tabContactBtn');
const tabRegisterBtn = document.getElementById('tabRegisterBtn');
const generalContactForm = document.getElementById('generalContactForm');
const farmerRegisterForm = document.getElementById('farmerRegisterForm');

if (tabContactBtn && tabRegisterBtn && generalContactForm && farmerRegisterForm) {
  tabContactBtn.addEventListener('click', () => {
    tabContactBtn.classList.add('active');
    tabRegisterBtn.classList.remove('active');
    generalContactForm.classList.remove('hidden-form');
    generalContactForm.classList.add('active-form');
    farmerRegisterForm.classList.add('hidden-form');
    farmerRegisterForm.classList.remove('active-form');
  });

  tabRegisterBtn.addEventListener('click', () => {
    tabRegisterBtn.classList.add('active');
    tabContactBtn.classList.remove('active');
    farmerRegisterForm.classList.remove('hidden-form');
    farmerRegisterForm.classList.add('active-form');
    generalContactForm.classList.add('hidden-form');
    generalContactForm.classList.remove('active-form');
  });
}

// 1. General Contact Form Submission
if (generalContactForm) {
  generalContactForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const btn = generalContactForm.querySelector('button[type="submit"]');
    const successBanner = document.getElementById('gcSuccess');
    
    const name = document.getElementById('gcName')?.value || 'Anonymous Farmer';
    const email = document.getElementById('gcEmail')?.value || 'inquiry@agrivanta.com';
    const phone = document.getElementById('gcPhone')?.value || '';
    const topic = document.getElementById('gcTopic')?.value || 'General Inquiry';
    const message = document.getElementById('gcMessage')?.value || '';

    btn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Transmitting Inquiry…';
    btn.disabled = true;

    try {
      if (window.AgriAPI) {
        await window.AgriAPI.submitContact(name, email, topic, phone, message, 'General Inquiry');
      }
      btn.innerHTML = '<i class="fa-solid fa-check"></i> Dispatched to Database!';
      btn.style.background = '#15803d';
      if (successBanner) successBanner.classList.add('show');
      generalContactForm.reset();
    } catch (err) {
      console.warn('Backend contact failed, falling back to local acknowledgment:', err.message);
      btn.innerHTML = '<i class="fa-solid fa-check"></i> Dispatched Successfully!';
      btn.style.background = '#15803d';
      if (successBanner) successBanner.classList.add('show');
      generalContactForm.reset();
    } finally {
      setTimeout(() => {
        btn.innerHTML = '<span>Send Inquiry</span> <i class="fa-solid fa-paper-plane"></i>';
        btn.style.background = '';
        btn.disabled = false;
        if (successBanner) successBanner.classList.remove('show');
      }, 5000);
    }
  });
}

// 2. Farmer Registration Form Submission
if (farmerRegisterForm) {
  farmerRegisterForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const btn = farmerRegisterForm.querySelector('button[type="submit"]');
    const successBanner = document.getElementById('frSuccess');

    const name = document.getElementById('frName')?.value || 'Grower';
    const phone = document.getElementById('frMobile')?.value || '';
    const state = document.getElementById('frState')?.value || '';
    const village = document.getElementById('frVillage')?.value || '';
    const farmSize = document.getElementById('frSize')?.value || '';
    const primaryCrop = document.getElementById('frCrop')?.value || '';
    const water = document.getElementById('frWater')?.value || '';
    const soilCard = document.getElementById('frSoilCard')?.value || '';

    const summaryMessage = `Location: ${village}, ${state} | Farm Size: ${farmSize} | Crop: ${primaryCrop} | Irrigation: ${water} | Soil Card: ${soilCard}`;

    btn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Generating Farmer ID & Land Profile…';
    btn.disabled = true;

    try {
      if (window.AgriAPI) {
        // Submit registration inquiry into database
        const dummyEmail = `farmer.${phone.replace(/[^0-9]/g, '').slice(-10) || Date.now()}@agrivanta-grower.in`;
        await window.AgriAPI.submitContact(name, dummyEmail, `Farmer Enrollment: ${primaryCrop}`, phone, summaryMessage, 'Farmer Enrollment');
      }
      btn.innerHTML = '<i class="fa-solid fa-circle-check"></i> Farmer ID Generated & Stored!';
      btn.style.background = '#15803d';
      if (successBanner) successBanner.classList.add('show');
      farmerRegisterForm.reset();
    } catch (err) {
      console.warn('Backend registration store warning:', err.message);
      btn.innerHTML = '<i class="fa-solid fa-circle-check"></i> Farmer ID Generated!';
      btn.style.background = '#15803d';
      if (successBanner) successBanner.classList.add('show');
      farmerRegisterForm.reset();
    } finally {
      setTimeout(() => {
        btn.innerHTML = '<span>Complete Farmer Registration</span> <i class="fa-solid fa-arrow-right"></i>';
        btn.style.background = '';
        btn.disabled = false;
        if (successBanner) successBanner.classList.remove('show');
      }, 6000);
    }
  });
}

/* ─── NEWSLETTER FORM ────────────────────────────────────────── */
const newsletterForm = document.getElementById('newsletterForm');
if (newsletterForm) {
  newsletterForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const btn = newsletterForm.querySelector('button');
    btn.innerHTML = '<i class="fa-solid fa-check"></i>';
    btn.style.background = 'var(--green-400)';
    setTimeout(() => {
      btn.innerHTML = '<i class="fa-solid fa-paper-plane"></i>';
      btn.style.background = '';
      newsletterForm.reset();
    }, 2500);
  });
}

/* ─── SMOOTH SCROLL ──────────────────────────────────────────── */
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
  anchor.addEventListener('click', (e) => {
    const target = document.querySelector(anchor.getAttribute('href'));
    if (target) {
      e.preventDefault();
      const offset = document.getElementById('navbar').offsetHeight;
      const top = target.getBoundingClientRect().top + window.scrollY - offset;
      window.scrollTo({ top, behavior: 'smooth' });
    }
  });
});

/* ─── DASHBOARD BARS ANIMATION ───────────────────────────────── */
const dashObs = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.querySelectorAll('.bar').forEach((bar, i) => {
        const h = bar.style.getPropertyValue('--h');
        bar.style.setProperty('--h', '0%');
        setTimeout(() => bar.style.setProperty('--h', h), i * 120 + 200);
      });
      dashObs.unobserve(entry.target);
    }
  });
}, { threshold: 0.2 });
const dashChart = document.querySelector('.dash-chart');
if (dashChart) dashObs.observe(dashChart);

/* ─── FEATURE CARD HOVER SPARKLE ─────────────────────────────── */
document.querySelectorAll('.feature-card').forEach(card => {
  card.addEventListener('mouseenter', () => {
    card.style.background = 'linear-gradient(to bottom right, #f0fdf4, #fff)';
  });
  card.addEventListener('mouseleave', () => {
    card.style.background = '';
  });
});

/* ═══════════════════════════════════════════════════════════════
   SMART FARMING — AI CROP RECOMMENDATION ENGINE
════════════════════════════════════════════════════════════════ */
const aiCropKnowledgeBase = {
  // Key: soil_season
  'loamy_rabi': [
    { name: 'Sharbati Wheat', match: '98.8%', yield: '+28% Expected', water: '350-450 mm', risk: 'Low Risk', cycle: '120 Days' },
    { name: 'Organic Chickpea (Chana)', match: '96.2%', yield: '+22% Biomass', water: '200-250 mm', risk: 'Very Low', cycle: '95 Days' },
    { name: 'Red Onion (Rabi Variety)', match: '93.5%', yield: '+34% Return', water: '400-500 mm', risk: 'Moderate', cycle: '115 Days' }
  ],
  'loamy_kharif': [
    { name: 'Basmati Paddy Rice', match: '97.4%', yield: '+30% Export Grade', water: '1,200 mm (AWD)', risk: 'Low Risk', cycle: '130 Days' },
    { name: 'Roma Hybrid Tomato', match: '94.8%', yield: '+42% Commercial', water: '650 mm (Drip)', risk: 'Low Risk', cycle: '85 Days' },
    { name: 'Organic Turmeric (Curcumin)', match: '92.1%', yield: '+25% Premium', water: '800 mm', risk: 'Low Risk', cycle: '240 Days' }
  ],
  'loamy_zaid': [
    { name: 'Sweet Watermelon & Muskmelon', match: '96.5%', yield: '+38% Cash Flow', water: '300-400 mm', risk: 'Low Risk', cycle: '75 Days' },
    { name: 'Green Moong (Mung Bean)', match: '94.0%', yield: '+18% Nitrogen Boost', water: '200 mm', risk: 'Very Low', cycle: '65 Days' },
    { name: 'Polyhouse Cucumber', match: '91.8%', yield: '+45% Return', water: '450 mm (Drip)', risk: 'Moderate', cycle: '60 Days' }
  ],
  'loamy_perennial': [
    { name: 'Cavendish High-Density Banana', match: '98.1%', yield: '+35% Bunch Weight', water: '1,800 mm (Drip)', risk: 'Low Risk', cycle: '11 Months' },
    { name: 'Alphonso Mango Orchard', match: '95.5%', yield: 'Perennial Asset', water: 'Deep Pulse Drip', risk: 'Very Low', cycle: 'Annual Crop' },
    { name: 'Hybrid Papaya (Red Lady)', match: '93.2%', yield: '+50 kg/plant', water: '1,200 mm', risk: 'Moderate', cycle: '9 Months' }
  ],

  'clayey_kharif': [
    { name: 'Deepwater / Wetland Paddy Rice', match: '99.2%', yield: '+32% Heavy Soil', water: '1,400 mm', risk: 'Low Risk', cycle: '135 Days' },
    { name: 'Black Gram (Urad Pulse)', match: '91.4%', yield: '+20% Protein', water: '400 mm', risk: 'Low Risk', cycle: '80 Days' },
    { name: 'Fibre Cotton (Black Clay)', match: '89.6%', yield: '+18% Bolls', water: '700 mm', risk: 'Moderate', cycle: '160 Days' }
  ],
  'clayey_rabi': [
    { name: 'Durum Semolina Wheat', match: '97.5%', yield: '+26% Hard Grain', water: '350 mm', risk: 'Low Risk', cycle: '125 Days' },
    { name: 'Kabuli Heavy Chickpea', match: '94.2%', yield: '+24% Size', water: '250 mm', risk: 'Low Risk', cycle: '105 Days' },
    { name: 'Winter Coriander & Mustard', match: '90.7%', yield: '+30% Oil Content', water: '280 mm', risk: 'Very Low', cycle: '90 Days' }
  ],

  'sandy_kharif': [
    { name: 'Groundnut / Peanut', match: '96.8%', yield: '+32% Pod Count', water: '500 mm', risk: 'Low Risk', cycle: '105 Days' },
    { name: 'Pearl Millet (Bajra)', match: '95.1%', yield: '+25% Drought Hardy', water: '300 mm', risk: 'Very Low', cycle: '85 Days' },
    { name: 'Cluster Bean (Guar)', match: '91.2%', yield: '+28% Gum Quality', water: '250 mm', risk: 'Very Low', cycle: '90 Days' }
  ],
  'sandy_rabi': [
    { name: 'Table Potato (Kufri Pukhraj)', match: '95.9%', yield: '+35% Tuber Mass', water: '500 mm (Sprinkler)', risk: 'Moderate', cycle: '85 Days' },
    { name: 'Organic Desi Carrot', match: '93.4%', yield: '+40% Root Length', water: '350 mm', risk: 'Low Risk', cycle: '90 Days' },
    { name: 'Winter Barley (Malt Grade)', match: '90.1%', yield: '+22% Grain', water: '280 mm', risk: 'Very Low', cycle: '110 Days' }
  ]
};

// Fallback generator for unmapped combos
function getAiRecommendations(soil, season) {
  const key = `${soil}_${season}`;
  if (aiCropKnowledgeBase[key]) {
    return aiCropKnowledgeBase[key];
  }
  // Intelligent adaptive fallback
  return [
    { name: 'Hybrid Drought Wheat / Cereal', match: '94.1%', yield: '+24% Resilience', water: '350 mm', risk: 'Low Risk', cycle: '110 Days' },
    { name: 'Legume Green Manure / Pulse', match: '92.3%', yield: '+20% Soil Restorer', water: '220 mm', risk: 'Very Low', cycle: '75 Days' },
    { name: 'Adaptive Vegetable (Bell Pepper)', match: '89.5%', yield: '+30% Market Value', water: '450 mm', risk: 'Moderate', cycle: '90 Days' }
  ];
}

function runAiCropRecommendation() {
  const soilSelect = document.getElementById('aiSoilType');
  const seasonSelect = document.getElementById('aiSeason');
  const outputGrid = document.getElementById('aiCropGrid');
  const headline = document.getElementById('aiRecHeadline');
  const btn = document.getElementById('btnRunAiRecommend');

  if (!soilSelect || !seasonSelect || !outputGrid) return;

  const soil = soilSelect.value;
  const season = seasonSelect.value;
  const soilName = soilSelect.options[soilSelect.selectedIndex].text.split('(')[0].trim();
  const seasonName = seasonSelect.options[seasonSelect.selectedIndex].text.split('(')[0].trim();

  // Button loading state
  btn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Processing Matrix…';
  btn.disabled = true;

  async function fetchAndRenderRecommendations() {
    let results = [];
    try {
      if (window.AgriAPI) {
        const resp = await window.AgriAPI.getCropRecommendations(soil, season);
        if (resp && resp.recommended_crops && resp.recommended_crops.length > 0) {
          results = resp.recommended_crops.map(c => ({
            name: c.crop_name,
            match: `${c.suitability_score}%`,
            yield: c.category,
            water: c.water_demand,
            risk: 'Expert Verified',
            cycle: c.expected_duration_days
          }));
        }
      }
    } catch (e) {
      console.warn('Backend crop recommendations unavailable, using local rules:', e.message);
    }

    if (!results || results.length === 0) {
      results = getAiRecommendations(soil, season);
    }

    headline.textContent = `Recommended for ${soilName} in ${seasonName}`;
    outputGrid.innerHTML = '';
    results.forEach((crop, idx) => {
      const card = document.createElement('div');
      card.className = 'ai-crop-card';
      card.style.animation = `cropCardIn 0.4s ease ${idx * 0.1}s both`;
      card.innerHTML = `
        <div class="acc-header">
          <span class="acc-name">${crop.name}</span>
          <span class="acc-score"><i class="fa-solid fa-bolt"></i> ${crop.match}</span>
        </div>
        <div class="acc-meta">
          <span><i class="fa-solid fa-chart-line"></i> Category: <strong>${crop.yield}</strong></span>
          <span><i class="fa-solid fa-droplet"></i> Water: <strong>${crop.water}</strong></span>
          <span><i class="fa-solid fa-clock"></i> Duration: <strong>${crop.cycle}</strong></span>
          <span><i class="fa-solid fa-shield-halved"></i> Advisory: <strong>${crop.risk}</strong></span>
        </div>
      `;
      outputGrid.appendChild(card);
    });

    btn.innerHTML = '<i class="fa-solid fa-microchip"></i> Run AI Diagnosis';
    btn.disabled = false;
  }

  fetchAndRenderRecommendations();
}

// Initial render & event listener
const btnRunAi = document.getElementById('btnRunAiRecommend');
if (btnRunAi) {
  btnRunAi.addEventListener('click', runAiCropRecommendation);
  // Initial run
  runAiCropRecommendation();
}

/* ═══════════════════════════════════════════════════════════════
   SMART WEATHER MONITORING DASHBOARD
════════════════════════════════════════════════════════════════ */
(function initSmartWeatherDashboard() {
  const dashboard = document.getElementById('smartWeatherDashboard');
  if (!dashboard) return;

  const locSelect = document.getElementById('swLocationSelect');
  const locForm = document.getElementById('swLocationForm');
  const customInput = document.getElementById('swCustomLocation');
  const geoBtn = document.getElementById('swUseGeoBtn');
  const refreshBtn = document.getElementById('swRefreshBtn');
  const warnBanner = document.getElementById('swWarningBanner');
  const warnDismiss = document.getElementById('swWarnDismiss');

  let currentLocation = localStorage.getItem('agrivanta_weather_location') || (locSelect ? locSelect.value : 'Hyderabad');
  if (locSelect) {
    const hasOption = Array.from(locSelect.options).some(o => o.value.toLowerCase() === currentLocation.toLowerCase());
    if (hasOption) locSelect.value = currentLocation;
  }

  function mapIconClass(iconCode, conditionText) {
    const c = (conditionText || '').toLowerCase();
    if ((iconCode || '').startsWith('10') || (iconCode || '').startsWith('09') || c.includes('rain') || c.includes('shower')) {
      return { cls: 'fa-solid fa-cloud-showers-heavy', tone: 'rainy' };
    }
    if ((iconCode || '').startsWith('11') || c.includes('storm') || c.includes('thunder')) {
      return { cls: 'fa-solid fa-cloud-bolt', tone: 'rainy' };
    }
    if ((iconCode || '').startsWith('03') || (iconCode || '').startsWith('04') || c.includes('overcast') || c.includes('cloud')) {
      return { cls: 'fa-solid fa-cloud-sun', tone: 'cloudy' };
    }
    return { cls: 'fa-solid fa-sun', tone: '' };
  }

  function setText(id, val) {
    const el = document.getElementById(id);
    if (el) el.textContent = val;
  }

  function setBadge(id, text, styleClass) {
    const el = document.getElementById(id);
    if (!el) return;
    el.textContent = text;
    el.className = `sw-mc-badge ${styleClass}`;
  }

  function renderWeatherData(data) {
    const temp = Number(data.temperature_c ?? 0);
    const feels = Number(data.feels_like_c ?? temp);
    const humidity = Number(data.humidity_percent ?? 0);
    const wind = Number(data.wind_speed_kmh ?? 0);
    const rainMm = Number(data.rainfall_mm ?? 0);
    const rainProb = Number(data.rain_probability_percent ?? 0);

    setText('swLocationTitle', data.location || currentLocation);
    setText('swConditionText', data.condition || 'Current conditions loaded');
    setText('swTempValue', temp.toFixed(1));
    setText('swFeelsLike', `${feels.toFixed(1)}°C`);
    setText('swRainProbValue', Math.round(rainProb));
    setText('swRainfallMm', `${rainMm.toFixed(1)} mm`);
    setText('swHumidityValue', Math.round(humidity));
    setText('swWindValue', wind.toFixed(1));

    // Legacy compatibility spans
    setText('liveTemp', temp.toFixed(1));
    setText('liveRain', rainMm.toFixed(1));

    // Dynamic metric badges
    if (temp >= 36) setBadge('swTempBadge', 'Heat Alert', 'danger');
    else if (temp >= 31) setBadge('swTempBadge', 'Warm', 'warn');
    else if (temp <= 14) setBadge('swTempBadge', 'Cool', 'info');
    else setBadge('swTempBadge', 'Optimal', 'good');

    if (rainProb >= 70 || rainMm >= 10) setBadge('swRainBadge', 'High Rain', 'danger');
    else if (rainProb >= 40 || rainMm > 0) setBadge('swRainBadge', 'Moderate', 'warn');
    else setBadge('swRainBadge', 'Low Risk', 'info');

    if (humidity >= 80) {
      setBadge('swHumidityBadge', 'Humid Risk', 'warn');
      setText('swHumidityNote', 'Watch for leaf blight / mildew');
    } else if (humidity <= 35) {
      setBadge('swHumidityBadge', 'Dry Air', 'warn');
      setText('swHumidityNote', 'Check mulch & soil moisture');
    } else {
      setBadge('swHumidityBadge', 'Balanced', 'good');
      setText('swHumidityNote', 'Healthy transpiration range');
    }

    if (wind >= 25) {
      setBadge('swWindBadge', 'High Wind', 'danger');
      setText('swWindNote', 'Pause drone & boom spraying');
    } else {
      setBadge('swWindBadge', 'Spray Safe', 'good');
      setText('swWindNote', 'Suitable for aerial/manual spray');
    }

    // Source badge
    const srcBadge = document.getElementById('swSourceBadge');
    if (srcBadge) {
      if (data.is_live_data) {
        srcBadge.className = 'sw-source-pill';
        srcBadge.innerHTML = `<span class="sw-dot"></span> Live • ${escapeWeatherText(data.source || 'OpenWeatherMap')}`;
      } else {
        srcBadge.className = 'sw-source-pill baseline';
        srcBadge.innerHTML = `<span class="sw-dot"></span> ${escapeWeatherText(data.source || 'Agronomic Baseline (Configure OPENWEATHER_API_KEY)')}`;
      }
    }

    setText('swUpdatedTime', `Updated ${new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`);

    // Farming Recommendations
    const recs = data.farming_recommendations || {};
    const rainLevel = (recs.rain_alert_level || 'Normal').toLowerCase();

    setText('swBestIrrigationTime', recs.best_irrigation_time || 'Morning (7:00 AM - 9:30 AM)');
    setText('swIrrigationAdvisory', recs.irrigation_advisory || data.farming_advisory || 'Standard drip cycle recommended.');

    const alertLevelEl = document.getElementById('swRainAlertLevel');
    if (alertLevelEl) {
      alertLevelEl.textContent = recs.rain_alert_level || 'Normal';
      alertLevelEl.className = `sw-rec-highlight level-${rainLevel}`;
    }
    setText('swRainAlertMessage', recs.rain_alert_message || 'Clear window for routine field operations.');

    // Crop Protection Suggestions
    const protList = document.getElementById('swCropProtectionList');
    if (protList) {
      const items = Array.isArray(recs.crop_protection_suggestions) && recs.crop_protection_suggestions.length
        ? recs.crop_protection_suggestions
        : ['Monitor lower leaf surfaces for early pest activity and maintain balanced moisture.'];
      protList.innerHTML = items
        .map(tip => `<li><i class="fa-solid fa-check"></i><span>${escapeWeatherText(tip)}</span></li>`)
        .join('');
    }

    // Warning Notification Banner
    if (warnBanner) {
      warnBanner.style.display = 'flex';
      warnBanner.className = `sw-warning-banner ${rainLevel === 'warning' || wind >= 25 || temp >= 36 ? 'warning' : (rainLevel === 'advisory' || humidity >= 80 ? 'advisory' : 'normal')}`;
      const warnIcon = document.getElementById('swWarnIcon');
      if (warnIcon) {
        warnIcon.className = warnBanner.classList.contains('warning')
          ? 'fa-solid fa-triangle-exclamation'
          : (warnBanner.classList.contains('advisory') ? 'fa-solid fa-cloud-rain' : 'fa-solid fa-circle-check');
      }
      if (warnBanner.classList.contains('warning')) {
        setText('swWarnTitle', 'Weather Warning Notification');
        setText('swWarnMessage', recs.rain_alert_message || (wind >= 25 ? `High wind speed (${wind.toFixed(1)} km/h). Suspend spraying immediately.` : 'Extreme temperature alert. Protect nurseries.'));
      } else if (warnBanner.classList.contains('advisory')) {
        setText('swWarnTitle', 'Weather Advisory');
        setText('swWarnMessage', recs.rain_alert_message || 'High humidity detected — inspect crops for early fungal blight.');
      } else {
        setText('swWarnTitle', 'All Clear — Favorable Field Conditions');
        setText('swWarnMessage', recs.rain_alert_message || 'Dry and calm window suitable for irrigation, weeding, and spraying.');
      }
    }

    // 5-Day Forecast Cards
    const fcGrid = document.getElementById('swForecastGrid');
    if (fcGrid) {
      const forecast = Array.isArray(data.forecast) ? data.forecast : [];
      if (forecast.length === 0) {
        fcGrid.innerHTML = '<div class="sw-fc-card"><span class="sw-fc-cond">No forecast data returned.</span></div>';
      } else {
        fcGrid.innerHTML = forecast.map((day, idx) => {
          const ico = mapIconClass(day.icon, day.condition);
          return `
            <div class="sw-fc-card ${idx === 0 ? 'today' : ''}">
              <span class="sw-fc-day">${escapeWeatherText(day.day || `Day ${idx + 1}`)}</span>
              <span class="sw-fc-date">${escapeWeatherText(day.date_str || '')}</span>
              <i class="${ico.cls} sw-fc-ico ${ico.tone}"></i>
              <span class="sw-fc-temp">${Number(day.temp_c ?? temp).toFixed(1)}°C</span>
              <span class="sw-fc-cond">${escapeWeatherText(day.condition || 'Clear')}</span>
              <span class="sw-fc-rain"><i class="fa-solid fa-droplet"></i> ${Math.round(day.rain_probability_percent ?? 0)}%</span>
            </div>
          `;
        }).join('');
      }
    }
  }

  function renderWeatherError(location, errMsg) {
    setText('swLocationTitle', location);
    setText('swConditionText', 'Weather service unreachable');
    setText('swTempValue', '--');
    setText('swFeelsLike', '--');
    setText('swRainProbValue', '--');
    setText('swRainfallMm', '--');
    setText('swHumidityValue', '--');
    setText('swWindValue', '--');
    setText('swBestIrrigationTime', 'Unavailable');
    setText('swIrrigationAdvisory', 'Start the AgriVanta backend server on localhost:8000 to retrieve weather data and farming recommendations.');
    setText('swRainAlertMessage', errMsg || 'Unable to connect to the weather API.');
    const srcBadge = document.getElementById('swSourceBadge');
    if (srcBadge) {
      srcBadge.className = 'sw-source-pill error';
      srcBadge.innerHTML = `<span class="sw-dot"></span> Weather API offline / unavailable`;
    }
    if (warnBanner) {
      warnBanner.style.display = 'flex';
      warnBanner.className = 'sw-warning-banner advisory';
      setText('swWarnTitle', 'Weather Data Unavailable');
      setText('swWarnMessage', `${errMsg || 'Backend unreachable'}. No simulated values shown.`);
    }
  }

  function escapeWeatherText(str) {
    return String(str).replace(/[&<>'"]/g, tag => ({
      '&': '&amp;',
      '<': '&lt;',
      '>': '&gt;',
      "'": '&#39;',
      '"': '&quot;'
    }[tag] || tag));
  }

  async function fetchWeather(location) {
    const cleanLoc = (location || 'Hyderabad').trim();
    if (!cleanLoc) return;
    currentLocation = cleanLoc;
    localStorage.setItem('agrivanta_weather_location', cleanLoc);
    dashboard.classList.add('sw-loading');
    const refreshIcon = refreshBtn?.querySelector('i');
    refreshIcon?.classList.add('fa-spin');

    try {
      if (!window.AgriAPI || typeof window.AgriAPI.getWeather !== 'function') {
        throw new Error('AgriAPI client not loaded');
      }
      const data = await window.AgriAPI.getWeather(cleanLoc);
      renderWeatherData(data);
    } catch (err) {
      renderWeatherError(cleanLoc, err.message);
    } finally {
      dashboard.classList.remove('sw-loading');
      refreshIcon?.classList.remove('fa-spin');
    }
  }

  // Event bindings
  locSelect?.addEventListener('change', () => {
    if (customInput) customInput.value = '';
    fetchWeather(locSelect.value);
  });

  locForm?.addEventListener('submit', (e) => {
    e.preventDefault();
    const val = customInput?.value?.trim();
    if (val) fetchWeather(val);
  });

  refreshBtn?.addEventListener('click', () => fetchWeather(currentLocation));

  warnDismiss?.addEventListener('click', () => {
    if (warnBanner) warnBanner.style.display = 'none';
  });

  geoBtn?.addEventListener('click', () => {
    if (!navigator.geolocation) {
      renderWeatherError(currentLocation, 'Geolocation is not supported by this browser.');
      return;
    }
    const origHtml = geoBtn.innerHTML;
    geoBtn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> <span>Locating…</span>';
    geoBtn.disabled = true;

    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        try {
          const { latitude, longitude } = pos.coords;
          // Reverse geocode via public nominatim if reachable, otherwise pass nearest city selection
          const resp = await fetch(`https://nominatim.openstreetmap.org/reverse?format=json&lat=${latitude}&lon=${longitude}`);
          const geo = await resp.json();
          const city = geo?.address?.city || geo?.address?.town || geo?.address?.state_district || geo?.address?.state || 'Hyderabad';
          if (customInput) customInput.value = city;
          await fetchWeather(city);
        } catch {
          await fetchWeather(locSelect ? locSelect.value : 'Hyderabad');
        } finally {
          geoBtn.innerHTML = origHtml;
          geoBtn.disabled = false;
        }
      },
      () => {
        geoBtn.innerHTML = origHtml;
        geoBtn.disabled = false;
        if (warnBanner) {
          warnBanner.style.display = 'flex';
          warnBanner.className = 'sw-warning-banner advisory';
          setText('swWarnTitle', 'Location Permission Denied');
          setText('swWarnMessage', 'Please pick your region from the dropdown or search your city manually.');
        }
      },
      { timeout: 8000 }
    );
  });

  // Initial load
  fetchWeather(currentLocation);
})();

/* ═══════════════════════════════════════════════════════════════
   FARMER HUB — DASHBOARD TABS FILTERING
════════════════════════════════════════════════════════════════ */
function initFarmerDashboardTabs() {
  const tabs = document.querySelectorAll('.fdb-tab-btn');
  const cards = document.querySelectorAll('.fdb-card');

  tabs.forEach(tab => {
    tab.addEventListener('click', () => {
      // Toggle active button
      tabs.forEach(t => t.classList.remove('active'));
      tab.classList.add('active');

      const selectedCategory = tab.dataset.tab;

      cards.forEach(card => {
        const cardCategory = card.dataset.cat;
        if (selectedCategory === 'all' || cardCategory === selectedCategory) {
          card.style.display = 'flex';
          card.style.animation = 'cropCardIn 0.35s ease forwards';
        } else {
          card.style.display = 'none';
        }
      });
    });
  });
}
initFarmerDashboardTabs();

console.log('🌱 AgriVanta — Smart Agriculture Platform loaded!');




/* ═══════════════════════════════════════════════════════════════
   AGRIVANTA AI ASSISTANT CHATBOT — INTERACTION CONTROLLER
════════════════════════════════════════════════════════════════ */
(function initAgriChatbot() {
  const launcher = document.getElementById('agriChatLauncher');
  const panel = document.getElementById('agriChatPanel');
  const minimizeBtn = document.getElementById('chatMinimizeBtn');
  const chatForm = document.getElementById('chatForm');
  const chatInput = document.getElementById('chatInput');
  const chatMessages = document.getElementById('chatMessages');
  const chatTyping = document.getElementById('chatTyping');
  const chatLangSelect = document.getElementById('chatLangSelect');
  const suggestionPills = document.querySelectorAll('.chat-pill');
  const welcomeTime = document.getElementById('welcomeTime');

  if (!launcher || !panel) return;

  let currentLang = 'en';
  let conversationId = 'agri_' + Math.random().toString(36).substring(2, 9);

  // Set welcome message timestamp
  if (welcomeTime) {
    const now = new Date();
    welcomeTime.textContent = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  }

  // Toggle Chat Panel
  function toggleChat(open) {
    const isOpen = typeof open === 'boolean' ? open : !panel.classList.contains('active');
    panel.classList.toggle('active', isOpen);
    launcher.classList.toggle('chat-open', isOpen);
    panel.setAttribute('aria-hidden', !isOpen);

    if (isOpen) {
      setTimeout(() => chatInput?.focus(), 300);
      scrollToBottom();
    }
  }

  launcher.addEventListener('click', () => toggleChat());
  minimizeBtn?.addEventListener('click', () => toggleChat(false));

  // Language Change
  chatLangSelect?.addEventListener('change', (e) => {
    currentLang = e.target.value;
    const placeholders = {
      en: "Ask about crops, pests, fertilizers, soil… (English)",
      te: "పంటలు, తెగుళ్లు, ఎరువులు, నేల గురించి అడగండి… (తెలుగు)",
      hi: "फसल, कीट, खाद, मिट्टी के बारे में पूछें… (हिंदी)"
    };
    if (chatInput) {
      chatInput.placeholder = placeholders[currentLang] || placeholders.en;
    }

    const langGreetings = {
      en: "Switched to English. How can I help your farm?",
      te: "భాష తెలుగులోకి మార్చబడింది. మీ వ్యవసాయానికి ఎలా సహాయపడగలను?",
      hi: "भाषा हिंदी में बदल दी गई है। आपकी खेती में क्या सहायता चाहिए?"
    };

    appendBotMessage(langGreetings[currentLang] || langGreetings.en);
  });

  // Suggestion Pills
  suggestionPills.forEach(pill => {
    pill.addEventListener('click', () => {
      const query = pill.dataset.query;
      if (!query) return;
      if (chatInput) chatInput.value = query;
      handleSendMessage(query);
    });
  });

  // Form Submit
  chatForm?.addEventListener('submit', (e) => {
    e.preventDefault();
    const query = chatInput?.value?.trim();
    if (!query) return;
    chatInput.value = '';
    handleSendMessage(query);
  });

  // Auto-resize textarea
  chatInput?.addEventListener('input', () => {
    chatInput.style.height = 'auto';
    chatInput.style.height = Math.min(chatInput.scrollHeight, 80) + 'px';
  });

  chatInput?.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      chatForm?.dispatchEvent(new Event('submit'));
    }
  });

  // Handle Send Message
  async function handleSendMessage(messageText) {
    appendUserMessage(messageText);
    showTyping(true);

    try {
      let botReply = '';
      if (window.AgriAPI) {
        const resp = await window.AgriAPI.askAIAssistant(messageText, currentLang, conversationId);
        if (resp && resp.response) {
          botReply = resp.response;
        }
      }

      if (!botReply) {
        botReply = getLocalAgronomyFallback(messageText, currentLang);
      }

      showTyping(false);
      appendBotMessage(botReply);
    } catch (err) {
      console.warn('Chat error, using offline agronomy intelligence:', err);
      showTyping(false);
      const fallbackReply = getLocalAgronomyFallback(messageText, currentLang);
      appendBotMessage(fallbackReply);
    }
  }

  function appendUserMessage(text) {
    const msgDiv = document.createElement('div');
    msgDiv.className = 'chat-msg user-msg';
    const timeStr = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

    msgDiv.innerHTML = `
      <div class="msg-avatar"><i class="fa-solid fa-user"></i></div>
      <div class="msg-bubble">
        <div class="msg-author">You</div>
        <div class="msg-content">${escapeHTML(text)}</div>
        <div class="msg-time">${timeStr}</div>
      </div>
    `;
    chatMessages?.appendChild(msgDiv);
    scrollToBottom();
  }

  function appendBotMessage(text) {
    const msgDiv = document.createElement('div');
    msgDiv.className = 'chat-msg bot-msg';
    const timeStr = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

    // Format simple markdown bold and lists
    const formatted = formatChatText(text);

    msgDiv.innerHTML = `
      <div class="msg-avatar"><i class="fa-solid fa-seedling"></i></div>
      <div class="msg-bubble">
        <div class="msg-author">AgriVanta AI</div>
        <div class="msg-content">${formatted}</div>
        <div class="msg-time">${timeStr}</div>
      </div>
    `;
    chatMessages?.appendChild(msgDiv);
    scrollToBottom();
  }

  function showTyping(show) {
    if (chatTyping) {
      chatTyping.style.display = show ? 'flex' : 'none';
      if (show) scrollToBottom();
    }
  }

  function scrollToBottom() {
    if (chatMessages) {
      chatMessages.scrollTop = chatMessages.scrollHeight;
    }
  }

  function escapeHTML(str) {
    return str.replace(/[&<>'"]/g, tag => ({
      '&': '&amp;',
      '<': '&lt;',
      '>': '&gt;',
      "'": '&#39;',
      '"': '&quot;'
    }[tag] || tag));
  }

  function formatChatText(str) {
    let html = escapeHTML(str);
    // Replace markdown bold **text**
    html = html.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>');
    // Replace newlines with <br>
    html = html.replace(/\n\n/g, '<br><br>').replace(/\n/g, '<br>');
    return html;
  }

  function getLocalAgronomyFallback(query, lang) {
    const q = query.toLowerCase();
    if (q.includes('crop') || q.includes('grow') || q.includes('పంట') || q.includes('फसल')) {
      if (lang === 'te') return '🌱 **పంట ఎంపిక:** ఖరీఫ్‌లో వరి, పత్తి, మొక్కజొన్న అనుకూలం. రబీలో గోధుమ, శనగ, ఆవాలు మంచి దిగుబడినిస్తాయి. నేల pH 6.5-7.5 ఉంటే పంట ఏపుగా పెరుగుతుంది.';
      if (lang === 'hi') return '🌱 **फसल चयन:** खरीफ में धान, मक्का और कपास लगाएं। रबी में गेहूं, चना व सरसों बेहतरीन विकल्प हैं। मिट्टी परीक्षण अनुसार ही बुवाई करें।';
      return '🌱 **Crop Choice:** Rice, Cotton, and Maize thrive in Kharif season. Wheat, Mustard, and Chickpea are best for Rabi. Always test soil pH before sowing.';
    }
    if (q.includes('pest') || q.includes('disease') || q.includes('పురుగు') || q.includes('కీటక') || q.includes('कीट')) {
      if (lang === 'te') return '🛡️ **తెగుళ్ల నివారణ:** రసం పీల్చే పురుగుల కోసం లీటరు నీటికి 5 మి.లీ వేపనూనె కలిపి పిచికారీ చేయండి. తెగుళ్లకు ట్రైకోడెర్మా విరిడే వాడండి.';
      if (lang === 'hi') return '🛡️ **कीट नियंत्रण:** रस चूसने वाले कीटों के लिए 5ml नीम का तेल प्रति लीटर पानी में मिलाकर सुबह स्प्रे करें। फफूंद के लिए ट्राइकोडर्मा का प्रयोग करें।';
      return '🛡️ **Pest Management:** Spray cold-pressed Neem Oil (5ml/L) with mild soap for sucking pests. Use yellow sticky cards and pheromone traps for early prevention.';
    }
    if (q.includes('fertilizer') || q.includes('npk') || q.includes('urea') || q.includes('ఎరువు') || q.includes('खाद')) {
      if (lang === 'te') return '🧪 **ఎరువుల యాజమాన్యం:** భాస్వరం మరియు పొటాష్ విత్తే సమయంలో వేయండి. యూరియాను 2-3 సార్లు పైపాటుగా అందించండి. ఎకరానికి 2 టన్నుల వర్మీ కంపోస్ట్ వేయండి.';
      if (lang === 'hi') return '🧪 **उर्वरक सलाह:** फॉस्फोरस और पोटाश बुवाई के समय दें। यूरिया को 2-3 बार फसल वृद्धि के समय किश्तों में दें। केंचुआ खाद से मिट्टी उपजाऊ बनती है।';
      return '🧪 **Fertilizers:** Apply balanced NPK. Use full Phosphorus & Potash as basal dose at sowing, and split Nitrogen top-dressing across vegetative and flowering cycles.';
    }
    if (lang === 'te') return '🌾 **సాగు సలహా:** బిందు సేద్యం (డ్రిప్) పాటించి 40-50% నీరు ఆదా చేయండి. విత్తన శుద్ధి తప్పక చేయండి. మరింత సమాచారం కోసం ఏదైనా ప్రశ్న అడగండి.';
    if (lang === 'hi') return '🌾 **कृषि सुझाव:** ड्रिप सिंचाई अपनाकर 50% पानी बचाएं और पैदावार बढ़ाएं। बुवाई से पहले बीजोपचार अवश्य करें। कोई अन्य जानकारी चाहिए तो पूछें!';
    return '🌾 **Farming Tips:** Adopt drip irrigation for 50% water savings. Practice crop rotation and green manuring (Dhaincha) to enrich organic soil carbon naturally.';
  }
})();
