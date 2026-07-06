// ============================================================
// CLOTHO INDEX — APP (state, router, renderers)
// ============================================================
import './styles/main.css';
import { BRANDS, CATEGORIES, CATEGORIES_ALL } from './data/brands.js';
import { YOUTH_THEMES, YOUTH_REPORT } from './data/youth-trends.js';

// ============================================================
// STATE
// ============================================================
let state = {
  page: 'home',
  user: null,         // { role: 'brand'|'admin', name, email, brandId }
  currentBrand: null,
  scoreFilter: 'all',
  brandSubpage: 'overview',
  adminSubpage: 'overview',
};

// ============================================================
// ROUTER
// ============================================================
function navigate(page, brandId) {
  // Clear typewriter timer when leaving brand page
  if (window._kudosTimer) { clearTimeout(window._kudosTimer); window._kudosTimer = null; }
  // Hide all pages
  document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
  state.page = page;
  if (brandId) state.currentBrand = BRANDS.find(b => b.id === brandId);

  if (page === 'home')             { renderHome();         document.getElementById('page-home').classList.add('active'); }
  if (page === 'directory')        { renderDirectory();    document.getElementById('page-directory').classList.add('active'); }
  if (page === 'brand')            { renderBrandProfile(); document.getElementById('page-brand').classList.add('active'); }
  if (page === 'about')            { renderAbout();        document.getElementById('page-about').classList.add('active'); }
  if (page === 'forecast')         { renderForecast();     document.getElementById('page-forecast').classList.add('active'); }
  if (page === 'brand-dashboard')  { renderBrandDashboard(); document.getElementById('page-brand-dashboard').classList.add('active'); }
  if (page === 'admin-dashboard')  { renderAdminDashboard(); document.getElementById('page-admin-dashboard').classList.add('active'); }

  window.scrollTo(0, 0);
  updateNav();
}

function updateNav() {
  const publicNav = document.getElementById('public-nav');
  const navActions = document.getElementById('nav-actions');
  const isDash = ['brand-dashboard','admin-dashboard'].includes(state.page);

  if (state.user) {
    navActions.innerHTML = `
      <span class="fs-sm color-mid fw-700">${state.user.name}</span>
      <button class="btn btn-ghost btn-sm" onclick="logout()">Sign Out</button>
    `;
    publicNav.style.display = isDash ? 'none' : '';
  } else {
    navActions.innerHTML = `
      <button class="btn btn-ghost btn-sm" onclick="showLoginModal('brand')">Brand Login</button>
      <button class="btn btn-primary btn-sm" onclick="showLoginModal('admin')">Admin</button>
    `;
  }
}

// ============================================================
// AUTH
// ============================================================
let loginTarget = 'brand';
function showLoginModal(role) {
  loginTarget = role;
  document.getElementById('login-modal-title').textContent = role === 'admin' ? 'Admin Login' : 'Brand Login';
  document.getElementById('login-modal').classList.remove('hidden');
  document.getElementById('register-panel').classList.add('hidden');
}
function closeLoginModal() { document.getElementById('login-modal').classList.add('hidden'); }
function showRegisterPanel() { document.getElementById('register-panel').classList.remove('hidden'); }

function doLogin() {
  const email = document.getElementById('login-email').value;
  const pass  = document.getElementById('login-pass').value;
  if (!email || pass !== 'demo123') { showToast('Use any email and password: demo123'); return; }
  if (loginTarget === 'admin') {
    state.user = { role: 'admin', name: 'Admin', email };
    closeLoginModal();
    navigate('admin-dashboard');
  } else {
    // Demo brand account: match email domain to a brand where possible, else default
    const handle = (email.split('@')[1] || '').split('.')[0].toLowerCase();
    const brand = (handle.length > 3 && BRANDS.find(b => b.name.toLowerCase().replace(/[^a-z]/g, '').includes(handle)))
      || BRANDS.find(b => b.id === 'eleven-eleven') || BRANDS[0];
    state.user = { role: 'brand', name: brand.name, email, brandId: brand.id };
    closeLoginModal();
    navigate('brand-dashboard');
  }
  showToast('Welcome back! ✓');
}

function doRegister() {
  const name = document.getElementById('reg-brand').value;
  if (!name) { showToast('Please enter your brand name'); return; }
  showToast(`Account created for ${name}! ✓`);
  closeLoginModal();
}

function logout() {
  state.user = null;
  navigate('home');
  showToast('Signed out.');
}

// ============================================================
// TOAST
// ============================================================
function showToast(msg) {
  const t = document.getElementById('toast');
  t.textContent = msg;
  t.classList.remove('hidden');
  setTimeout(() => t.classList.add('hidden'), 2800);
}

// ============================================================
// SCORE HELPERS
// ============================================================
function scoreClass(s) {
  if (s >= 88) return 'score-a';
  if (s >= 70) return 'score-b';
  if (s >= 50) return 'score-c';
  return 'score-d';
}
function scoreLabel(s) {
  if (s >= 88) return 'Excellent';
  if (s >= 70) return 'Good';
  if (s >= 50) return 'Fair';
  return 'Needs Improvement';
}
function progressColor(s) {
  if (s >= 70) return 'progress-fill-green';
  if (s >= 50) return '';
  return 'progress-fill-red';
}
function scoreRingColor(s) {
  if (s >= 88) return '#1d1d1f';
  if (s >= 70) return '#515154';
  if (s >= 50) return '#86868b';
  return '#b0b0b5';
}
const SCORE_DIMS = [
  { key:'materials',      label:'Materials & Sourcing',          icon:'◻', max:25 },
  { key:'techniques_dyes',label:'Techniques & Dyes',             icon:'◻', max:25 },
  { key:'production',     label:'Production',                    icon:'◻', max:25 },
  { key:'circularity',    label:'Circularity & Care',            icon:'◻', max:10 },
  { key:'social',         label:'Social Impact & Community',     icon:'◻', max:15 },
];

function renderScoreRing(score, size=80, id='') {
  const r = (size/2) - 8;
  const circ = 2 * Math.PI * r;
  const fill = (score / 100) * circ;
  const color = scoreRingColor(score);
  return `
    <svg width="${size}" height="${size}" viewBox="0 0 ${size} ${size}" style="transform:rotate(-90deg)">
      <circle cx="${size/2}" cy="${size/2}" r="${r}" fill="none" stroke="#e0d8cc" stroke-width="7"/>
      <circle cx="${size/2}" cy="${size/2}" r="${r}" fill="none" stroke="${color}" stroke-width="7"
        stroke-dasharray="${fill} ${circ}" stroke-linecap="round"/>
    </svg>`;
}

// ============================================================
// BRAND CARD
// ============================================================
function brandCardHTML(brand) {
  const certs = brand.certifications.slice(0,2).map(c=>`<span class="tag tag-grey">${c}</span>`).join('');
  const sc = scoreClass(brand.score);
  return `
    <div class="card cursor-pointer" onclick="navigate('brand','${brand.id}')"
      style="transition:transform 0.18s ease, box-shadow 0.18s ease; overflow:hidden;"
      onmouseenter="this.style.transform='translateY(-4px)';this.style.boxShadow='0 12px 32px rgba(0,0,0,0.12)'"
      onmouseleave="this.style.transform='';this.style.boxShadow=''">
      <!-- Editorial image -->
      <div style="height:200px;overflow:hidden;position:relative;background:#ece6dd;">
        <img loading="lazy" decoding="async" src="${brand.img}" alt="${brand.name}"
          style="width:100%;height:100%;object-fit:cover;display:block;"
          onerror="this.style.display='none'">
        <!-- Score badge top-right -->
        <div style="position:absolute;top:14px;right:14px;background:rgba(255,255,255,0.92);backdrop-filter:blur(6px);border-radius:10px;padding:8px 12px;text-align:center;min-width:54px;box-shadow:0 2px 12px rgba(26,18,8,0.14);">
          <div style="font-size:1.1rem;font-weight:900;color:${scoreRingColor(brand.score)};line-height:1;">${brand.score}</div>
          <div style="font-size:0.52rem;font-weight:700;letter-spacing:0.1em;text-transform:uppercase;color:var(--text-light);margin-top:1px;">/100</div>
        </div>
        <!-- Category label bottom-left -->
        <div style="position:absolute;bottom:12px;left:12px;font-size:0.6rem;letter-spacing:0.18em;text-transform:uppercase;color:rgba(255,255,255,0.85);background:rgba(26,18,8,0.3);padding:4px 10px;backdrop-filter:blur(4px);border-radius:4px;">${brand.category}</div>
      </div>
      <div style="padding:20px 20px 0;">
        <div class="label mb-4" style="font-size:0.65rem;">${brand.country} · Est. ${brand.founded||'—'}</div>
        <h3 style="margin-bottom:6px;font-size:1.05rem;">${brand.name}</h3>
        <p class="fs-sm" style="margin-bottom:14px;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;color:var(--text-mid);">${brand.tagline}</p>
      </div>
      <div style="padding:14px 20px;border-top:1px solid var(--border);display:flex;gap:6px;flex-wrap:wrap;align-items:center;">
        ${certs}
        <span class="tag ${sc==='score-a'?'tag-accent':sc==='score-d'?'tag-red':'tag-grey'}">${scoreLabel(brand.score)}</span>
      </div>
    </div>`;
}

// ============================================================
// HOME PAGE
// ============================================================
function renderHome() {


  // Category pills
  const pillsEl = document.getElementById('category-pills');
  if(pillsEl) pillsEl.innerHTML = CATEGORIES.map(c =>
    `<button class="btn btn-outline btn-sm" onclick="navigate('directory');setTimeout(()=>{document.getElementById('dir-category').value='${c}';renderDirectory();},100)">${c}</button>`
  ).join('');

  // Featured brands (top 3 by score)
  const featured = [...BRANDS].sort((a,b) => b.score - a.score).slice(0,3);
  const grid = document.getElementById('featured-brands-grid');
  if(grid) grid.innerHTML = featured.map(brandCardHTML).join('');

  // Passport dimensions (real Clotho scoring categories)
  const dims = [
    { label: 'Materials & Sourcing', pts:'25 pts', desc: 'Fibre composition, organic certifications, textile source type, and regional traceability.' },
    { label: 'Techniques & Dyes',    pts:'25 pts', desc: 'Heritage craft techniques, dye systems, artisan tier, cluster depth, and manual skill intensity.' },
    { label: 'Production',           pts:'25 pts', desc: 'Scale, energy source, team structure, worker benefits, certifications, and locality.' },
    { label: 'Circularity & Care',   pts:'10 pts', desc: 'Repair support, take-back, biodegradability, longevity systems, and responsible packaging.' },
    { label: 'Social Impact',        pts:'15 pts', desc: 'Pay model, income benchmark, artisan inclusion, community investment, and grievance systems.' },
  ];
  const dimsEl = document.getElementById('passport-dims');
  if(dimsEl) {
    dimsEl.style.gridTemplateColumns = '';
    dimsEl.innerHTML = dims.map((d,i) => `
      <div style="display:flex;align-items:baseline;gap:20px;padding:16px 0;border-bottom:1px solid var(--border);${i===0?'border-top:1px solid var(--border)':''}">
        <div style="font-size:0.68rem;font-weight:700;letter-spacing:0.1em;color:var(--accent);min-width:46px;flex-shrink:0;">${d.pts}</div>
        <div>
          <div style="font-size:0.88rem;font-weight:700;color:var(--text);margin-bottom:2px;">${d.label}</div>
          <div style="font-size:0.75rem;color:var(--text-mid);line-height:1.55;">${d.desc}</div>
        </div>
      </div>`).join('');
  }
}

// ============================================================
// DIRECTORY
// ============================================================
let activeScoreFilter = 'all';
function setScoreFilter(f, el) {
  activeScoreFilter = f;
  document.querySelectorAll('#score-filter-tabs .tab-btn').forEach(b => b.classList.remove('active'));
  el.classList.add('active');
  renderDirectory();
}

function filterBrandsLive(q) {
  if(q.length > 1) { navigate('directory'); setTimeout(()=>{ document.getElementById('dir-search').value=q; renderDirectory(); },80); }
}
function doHeroSearch() {
  const q = document.getElementById('hero-search-input').value;
  navigate('directory');
  setTimeout(() => { document.getElementById('dir-search').value = q; renderDirectory(); }, 80);
}

function renderDirectory() {
  const q   = (document.getElementById('dir-search')?.value || '').toLowerCase();
  const cat = document.getElementById('dir-category')?.value || '';
  const sort= document.getElementById('dir-sort')?.value || 'score-desc';

  // Populate category dropdown
  const catSel = document.getElementById('dir-category');
  if(catSel && catSel.options.length <= 1) {
    CATEGORIES_ALL.forEach(c => { const o = new Option(c,c); catSel.appendChild(o); });
  }

  let list = BRANDS.filter(b => {
    if(q && !b.name.toLowerCase().includes(q) && !b.category.toLowerCase().includes(q)) return false;
    if(cat && b.category !== cat) return false;
    if(activeScoreFilter==='excellent' && b.score < 80) return false;
    if(activeScoreFilter==='good'      && (b.score < 60 || b.score >= 80)) return false;
    if(activeScoreFilter==='fair'      && (b.score < 40 || b.score >= 60)) return false;
    if(activeScoreFilter==='poor'      && b.score >= 40) return false;
    return true;
  });

  if(sort==='score-desc') list.sort((a,b)=>b.score-a.score);
  if(sort==='score-asc')  list.sort((a,b)=>a.score-b.score);
  if(sort==='az')         list.sort((a,b)=>a.name.localeCompare(b.name));
  if(sort==='za')         list.sort((a,b)=>b.name.localeCompare(a.name));

  const grid  = document.getElementById('directory-grid');
  const empty = document.getElementById('dir-empty');
  const label = document.getElementById('dir-count-label');
  if(label) label.textContent = `Showing ${list.length} brand${list.length!==1?'s':''}`;

  if(list.length === 0) {
    if(grid)  grid.innerHTML = '';
    if(empty) empty.classList.remove('hidden');
  } else {
    if(empty) empty.classList.add('hidden');
    if(grid)  grid.innerHTML = list.map(brandCardHTML).join('');
  }
}

// ============================================================
// BRAND PROFILE PAGE
// ============================================================
function renderBrandProfile() {
  const b = state.currentBrand;
  if(!b) return;
  const initials = b.name.split(' ').map(w=>w[0]).join('').slice(0,2).toUpperCase();

  const CERT_URLS = {
    'GOTS': 'https://global-standard.org',
    'GOTS (select fabrics)': 'https://global-standard.org',
    'GOTS (select)': 'https://global-standard.org',
    'GOTS (Core Range)': 'https://global-standard.org',
    'OEKO-TEX®': 'https://www.oeko-tex.com',
    'OEKO-TEX® Standard 100': 'https://www.oeko-tex.com/en/our-standards/oeko-tex-standard-100',
    'Fair Trade': 'https://www.fairtrade.net',
    'Fair Trade (select)': 'https://www.fairtrade.net',
    'PETA Vegan': 'https://www.peta.org/living/personal-care-fashion/peta-approved-vegan/',
    'Carbon Negative': 'https://sciencebasedtargets.org',
    'Handloom Mark': 'https://www.handloommark.gov.in',
    'GI Tag (select fabrics)': 'https://ipindia.gov.in/gi.htm',
    'GI Tag (select)': 'https://ipindia.gov.in/gi.htm',
    'Tata Sustainability Group Certified': 'https://www.tatasustainability.com',
    'FDCI Member': 'https://fdciindia.com',
    'Lakme Fashion Week': 'https://www.lakmefashionweek.co.in',
    'Circular Design Challenge Finalist 2019': 'https://ellenmacarthurfoundation.org',
    'British Council Young Creative Fashion Entrepreneur 2011': 'https://www.britishcouncil.in',
    'Vogue India Fashion Fund 2012': 'https://www.vogue.in',
    'Ministry of Textiles — Threads of Excellence': 'https://texmin.nic.in',
    'ELLE India Most Sustainable 2013': 'https://elle.in',
    'ELLE India Feature': 'https://elle.in',
  };

  const certs = b.certifications.map(c => {
    const url = CERT_URLS[c];
    return url
      ? `<a href="${url}" target="_blank" rel="noopener" class="tag tag-navy" style="text-decoration:none;cursor:pointer;" title="View certification body">${c} ↗</a>`
      : `<span class="tag tag-navy">${c}</span>`;
  }).join('');

  const dims = [
    { key:'materials',       label:'Materials & Sourcing',       detail: b.materials_detail,     score: b.materials,       max:25 },
    { key:'techniques_dyes', label:'Techniques & Dyes',          detail: b.techniques_detail,    score: b.techniques_dyes, max:25 },
    { key:'production',      label:'Production',                 detail: b.production_detail,    score: b.production,      max:25 },
    { key:'circularity',     label:'Circularity & Care',         detail: b.circularity_detail,   score: b.circularity,     max:10 },
    { key:'social',          label:'Social Impact & Community',  detail: b.social_detail,        score: b.social,          max:15 },
  ];

  document.getElementById('brand-profile-content').innerHTML = `
    <!-- Back -->
    <div style="background:var(--surface);border-bottom:1px solid var(--border);padding:14px 0;">
      <div class="container">
        <button class="btn btn-ghost btn-sm" onclick="navigate('directory')" style="padding-left:0;">← Back to Index</button>
      </div>
    </div>

    <!-- Hero with editorial image — cream/white split -->
    <div style="background:#fff;border-bottom:1px solid var(--border);overflow:hidden;">
      <div style="display:grid;grid-template-columns:55fr 45fr;min-height:380px;">
        <!-- Left: brand info -->
        <div style="display:flex;flex-direction:column;justify-content:center;padding:56px 48px 56px 6vw;">
          <div class="label mb-12">${b.category} · ${b.country} · Est. ${b.founded}</div>
          <h1 style="font-size:clamp(2rem,4vw,3.2rem);margin-bottom:12px;">${b.name}</h1>
          <p style="font-size:1rem;line-height:1.65;max-width:440px;margin-bottom:20px;">${b.tagline}</p>
          <div style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:28px;">
            ${certs}
            ${b.verified?'<span class="tag tag-accent">✓ Verified</span>':''}
          </div>
          <div style="display:flex;align-items:center;gap:24px;">
            <div style="position:relative;display:inline-flex;align-items:center;justify-content:center;">
              ${renderScoreRing(b.score,100)}
              <div style="position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;">
                <span style="font-size:1.6rem;font-weight:800;color:var(--text);line-height:1;">${b.score}</span>
                <span style="font-size:0.55rem;font-weight:700;letter-spacing:0.1em;color:var(--text-light);text-transform:uppercase;">/ 100</span>
              </div>
            </div>
            <div>
              <div style="font-size:1.2rem;font-weight:800;color:var(--accent);">${scoreLabel(b.score)}</div>
              <div style="font-size:0.72rem;letter-spacing:0.1em;text-transform:uppercase;color:var(--text-light);">Clotho Rating</div>
            </div>
          </div>
        </div>
        <!-- Right: full-bleed editorial image -->
        <div style="position:relative;overflow:hidden;background:#ece6dd;">
          <img loading="lazy" decoding="async" src="${b.img}" alt="${b.name}"
            style="width:100%;height:100%;object-fit:cover;display:block;"
            onerror="this.style.display='none'">
          <div style="position:absolute;bottom:20px;left:20px;font-size:0.62rem;letter-spacing:0.2em;text-transform:uppercase;color:rgba(255,255,255,0.82);background:rgba(26,18,8,0.35);padding:6px 12px;backdrop-filter:blur(4px);">${b.category}</div>
        </div>
      </div>
    <!-- Stats bar -->
    <div style="background:var(--surface);border-bottom:1px solid var(--border);">
      <div class="container">
        <div style="display:flex;gap:0;overflow-x:auto;">
          ${[
            {label:'Clotho Score',    val: b.score+'/100'},
            {label:'Products Listed', val: b.products.toLocaleString()},
            {label:'Passport Views',  val: b.views.toLocaleString()},
            {label:'Certifications',  val: b.certifications.length||'None'},
          ].map(s=>`
            <div style="padding:18px 32px;border-right:1px solid var(--border);white-space:nowrap;">
              <div style="font-size:1.5rem;font-weight:800;color:var(--navy);letter-spacing:-0.02em;">${s.val}</div>
              <div class="label mt-4">${s.label}</div>
            </div>`).join('')}
        </div>
      </div>
    </div>

    <!-- Body -->
    <div style="padding:48px 0;">
      <div class="container">
        <div class="grid-2" style="align-items:start;gap:40px;">

          <!-- Left col -->
          <div>
            <div class="label mb-10">About</div>
            <p style="font-size:1rem;margin-bottom:36px;line-height:1.7;">${b.description}</p>

            <div class="label mb-16">Score Breakdown</div>
            <div style="display:flex;flex-direction:column;gap:18px;margin-bottom:36px;">
              ${dims.map(d => {
                const pct = Math.round((d.score/d.max)*100);
                return `
                <div>
                  <div class="flex-between mb-6">
                    <span class="fs-sm fw-700">${d.label}</span>
                    <span class="fs-sm fw-700">${d.score}<span style="color:var(--text-light);font-weight:400;">/${d.max}</span></span>
                  </div>
                  <div class="progress-track">
                    <div class="progress-fill ${progressColor(pct)}" style="width:${pct}%;background:${pct>=70?'#B5541A':pct>=50?'#888':'#b91c1c'};"></div>
                  </div>
                </div>`;
              }).join('')}
            </div>

            <!-- Kudos / Message card -->
            <div style="background:var(--surface);border:1px solid var(--border);border-radius:10px;padding:24px 26px;">
              <!-- Animated prompt -->
              <div style="min-height:1.8rem;margin-bottom:14px;display:flex;align-items:center;">
                <span id="kudos-anim" style="font-size:1rem;font-weight:800;color:var(--navy);letter-spacing:-0.01em;"></span><span id="kudos-cursor" style="display:inline-block;width:2px;height:1em;background:var(--accent);margin-left:2px;vertical-align:middle;animation:kudos-blink 0.9s step-end infinite;"></span>
              </div>
              <!-- Form -->
              <div id="kudos-form">
                <textarea id="kudos-text" placeholder="Write something…"
                  style="width:100%;box-sizing:border-box;min-height:88px;padding:12px 14px;background:#F4EFE8;border:1px solid var(--border);border-radius:6px;color:var(--text);font-family:var(--font);font-size:0.84rem;line-height:1.6;resize:none;outline:none;transition:border-color 0.2s;"
                  onfocus="this.style.borderColor='#999'"
                  onblur="this.style.borderColor='var(--border)'"
                  oninput="document.getElementById('kudos-count').textContent=this.value.length"></textarea>
                <div style="display:flex;justify-content:space-between;align-items:center;margin-top:10px;">
                  <span id="kudos-count" style="font-size:0.68rem;color:var(--text-light);">0</span>
                  <button onclick="submitKudos('${b.id}')"
                    style="padding:9px 22px;background:#111;color:#fff;border:none;border-radius:5px;font-family:var(--font);font-size:0.78rem;font-weight:700;cursor:pointer;letter-spacing:0.04em;transition:opacity 0.2s;"
                    onmouseover="this.style.opacity='0.75'" onmouseout="this.style.opacity='1'">Send →</button>
                </div>
              </div>
              <!-- Success state -->
              <div id="kudos-success" style="display:none;text-align:center;padding:16px 0 8px;">
                <div style="font-size:1.4rem;margin-bottom:8px;color:var(--accent);">✦</div>
                <div style="font-weight:700;font-size:0.9rem;color:var(--navy);margin-bottom:4px;">Message sent</div>
                <div style="font-size:0.76rem;color:var(--text-light);">${b.name} will love hearing from you.</div>
              </div>
            </div>

          </div>

          <!-- Right col: dimension detail cards -->
          <div style="display:flex;flex-direction:column;gap:14px;">
            ${dims.map(d => {
              const pct = Math.round((d.score/d.max)*100);
              return `
              <div class="card card-pad" style="padding:20px;">
                <div class="flex-between mb-8">
                  <h4 style="font-size:0.88rem;">${d.label}</h4>
                  <span class="tag tag-grey" style="font-size:0.65rem;">${d.score}/${d.max}</span>
                </div>
                <p class="fs-sm" style="color:var(--text-mid);line-height:1.6;">${d.detail||'Not yet disclosed.'}</p>
              </div>`;
            }).join('')}
          </div>

        </div>

        ${b.refs && b.refs.length ? `
        <!-- Sources & References -->
        <div style="margin-top:48px;padding-top:32px;border-top:1px solid var(--border);">
          <div class="label mb-16">Sources &amp; References</div>
          <div style="display:flex;flex-wrap:wrap;gap:10px;">
            ${b.refs.map(r => `
              <a href="${r.url}" target="_blank" rel="noopener"
                style="display:inline-flex;align-items:center;gap:6px;padding:8px 14px;background:var(--surface);border:1px solid var(--border);border-radius:6px;font-size:0.78rem;color:var(--navy);text-decoration:none;transition:border-color 0.15s,background 0.15s;"
                onmouseover="this.style.borderColor='var(--accent)';this.style.background='#fff';"
                onmouseout="this.style.borderColor='var(--border)';this.style.background='var(--surface)';">
                <span style="font-size:0.7rem;opacity:0.5;">↗</span>
                ${r.label}
              </a>`).join('')}
          </div>
          <p style="font-size:0.72rem;color:var(--text-light);margin-top:14px;">All scores are based on publicly available information. Claims are verified against official brand communications, certifications, and press sources.</p>
        </div>` : ''}

      </div>
    </div>

  `;

  // Start typewriter animation after DOM is set
  (function startKudosAnim() {
    const el = document.getElementById('kudos-anim');
    if (!el) return;
    const name = b.name;
    const phrases = [
      'Send kudos to ' + name,
      'Ask ' + name + ' a question',
      'Share your ' + name + ' experience',
      'Tell ' + name + ' what you love',
      'Request more info from ' + name,
      'Support ' + name + "'s craft",
    ];
    let pi = 0, ci = 0, deleting = false;
    if (window._kudosTimer) clearTimeout(window._kudosTimer);
    function tick() {
      const elNow = document.getElementById('kudos-anim');
      if (!elNow) return;
      const phrase = phrases[pi];
      if (!deleting) {
        ci++;
        elNow.textContent = phrase.slice(0, ci);
        if (ci === phrase.length) {
          deleting = true;
          window._kudosTimer = setTimeout(tick, 2200);
        } else {
          window._kudosTimer = setTimeout(tick, 55);
        }
      } else {
        ci--;
        elNow.textContent = phrase.slice(0, ci);
        if (ci === 0) {
          deleting = false;
          pi = (pi + 1) % phrases.length;
          window._kudosTimer = setTimeout(tick, 300);
        } else {
          window._kudosTimer = setTimeout(tick, 28);
        }
      }
    }
    tick();
  })();
}

function submitKudos(brandId) {
  const txt = document.getElementById('kudos-text');
  if (!txt || !txt.value.trim()) {
    txt.style.borderColor = 'rgba(193,99,42,0.8)';
    txt.focus();
    return;
  }
  document.getElementById('kudos-form').style.display = 'none';
  document.getElementById('kudos-success').style.display = 'block';
  if (window._kudosTimer) clearTimeout(window._kudosTimer);
  const el = document.getElementById('kudos-anim');
  const cursor = document.getElementById('kudos-cursor');
  if (el) el.textContent = 'Message sent ✦';
  if (cursor) cursor.style.display = 'none';
}

// ============================================================
// BRAND DASHBOARD
// ============================================================
function renderBrandDashboard() {
  const brand = BRANDS.find(b => b.id === (state.user?.brandId || 'eleven-eleven'));

  // Sidebar
  const sidebarLinks = [
    { id:'overview',   icon:'◼', label:'Overview' },
    { id:'passport',   icon:'📄', label:'Passport Editor' },
    { id:'certs',      icon:'📎', label:'Certifications' },
    { id:'analytics',  icon:'📊', label:'Analytics' },
    { id:'settings',   icon:'⚙', label:'Settings' },
  ];
  document.getElementById('brand-sidebar').innerHTML = `
    <div style="padding:8px 12px 20px; border-bottom:1px solid rgba(255,255,255,0.1); margin-bottom:8px;">
      <div style="font-size:0.65rem;font-weight:700;letter-spacing:0.15em;color:rgba(255,255,255,0.35);text-transform:uppercase;margin-bottom:6px;">Brand Dashboard</div>
      <div style="font-size:0.95rem;font-weight:800;color:#fff;">${brand.name}</div>
    </div>
    ${sidebarLinks.map(l => `
      <button class="sidebar-link ${state.brandSubpage===l.id?'active':''}" onclick="setBrandSubpage('${l.id}')">
        <span style="font-size:1rem;">${l.icon}</span> ${l.label}
      </button>`).join('')}
    <div style="margin-top:auto; padding-top:24px;">
      <button class="sidebar-link" onclick="navigate('brand','${brand.id}')">
        <span>👁</span> View Public Profile
      </button>
    </div>`;

  setBrandSubpage(state.brandSubpage || 'overview');
}

function setBrandSubpage(sub) {
  state.brandSubpage = sub;
  const brand = BRANDS.find(b => b.id === (state.user?.brandId || 'eleven-eleven'));

  // Update sidebar active state
  document.querySelectorAll('#brand-sidebar .sidebar-link').forEach(l => {
    l.classList.toggle('active', l.textContent.trim().toLowerCase().includes(sub) || l.onclick?.toString().includes(`'${sub}'`));
  });
  document.querySelectorAll('#brand-sidebar .sidebar-link').forEach(l => l.classList.remove('active'));
  const btns = document.querySelectorAll('#brand-sidebar .sidebar-link');
  const idx = ['overview','passport','certs','analytics','settings'].indexOf(sub);
  if(idx >= 0 && btns[idx]) btns[idx].classList.add('active');

  const main = document.getElementById('brand-main');
  if(sub === 'overview')  main.innerHTML = brandOverviewHTML(brand);
  if(sub === 'passport')  main.innerHTML = brandPassportEditorHTML(brand);
  if(sub === 'certs')     main.innerHTML = brandCertsHTML(brand);
  if(sub === 'analytics') main.innerHTML = brandAnalyticsHTML(brand);
  if(sub === 'settings')  main.innerHTML = brandSettingsHTML(brand);
}

function brandOverviewHTML(b) {
  const dims = SCORE_DIMS.map(d => ({ label:d.label, score:b[d.key], max:d.max }));
  return `
    <div class="flex-between mb-24">
      <div>
        <div class="label mb-4">Brand Dashboard</div>
        <h2>${b.name}</h2>
      </div>
      <span class="tag ${b.status==='approved'?'tag-green':b.status==='pending'?'tag-amber':'tag-red'}">${b.status==='approved'?'✓ Passport Live':b.status==='pending'?'⏳ Pending Review':'✗ Rejected'}</span>
    </div>

    <!-- Score hero -->
    <div class="card" style="background:var(--navy); border:none; padding:32px; margin-bottom:24px; display:flex; align-items:center; gap:32px; flex-wrap:wrap;">
      <div style="position:relative; display:inline-flex;">
        ${renderScoreRing(b.score, 110)}
        <div style="position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;">
          <span style="font-size:2rem;font-weight:800;color:#fff;line-height:1;">${b.score}</span>
          <span style="font-size:0.6rem;font-weight:700;letter-spacing:0.1em;color:rgba(255,255,255,0.45);text-transform:uppercase;">/ 100</span>
        </div>
      </div>
      <div style="flex:1;">
        <div class="label mb-6" style="color:rgba(255,255,255,0.4);">Overall Clotho Score</div>
        <h2 style="color:#fff; margin-bottom:4px;">${scoreLabel(b.score)}</h2>
        <p style="color:rgba(255,255,255,0.6); font-size:0.88rem;">Your passport is verified and publicly listed on the Clotho Index.</p>
        <div style="margin-top:16px; display:flex; gap:8px; flex-wrap:wrap;">
          ${b.certifications.map(c=>`<span class="tag" style="background:rgba(255,255,255,0.12);color:rgba(255,255,255,0.8);">${c}</span>`).join('')}
        </div>
      </div>
    </div>

    <!-- Stats row -->
    <div class="grid-4 mb-24">
      ${[
        {label:'Passport Views',  val: b.views.toLocaleString(),   delta:'+12% this month', up:true},
        {label:'Products Listed', val: b.products.toLocaleString(), delta:'Last updated 3d ago', up:true},
        {label:'Certifications',  val: b.certifications.length,    delta:'All verified', up:true},
        {label:'Score Rank',      val: '#'+([...BRANDS].sort((a,z)=>z.score-a.score).findIndex(x=>x.id===b.id)+1), delta:'of '+BRANDS.length+' brands', up:false},
      ].map(s=>`
        <div class="stat-card">
          <div class="stat-value">${s.val}</div>
          <div class="stat-label">${s.label}</div>
          <div class="stat-delta ${s.up?'up':''}">${s.delta}</div>
        </div>`).join('')}
    </div>

    <!-- Dimension breakdown -->
    <div class="card card-pad mb-24">
      <div class="label mb-16">Score Breakdown</div>
      <div style="display:flex; flex-direction:column; gap:18px;">
        ${dims.map(d=>{
          const pct=Math.round((d.score/d.max)*100);
          return `
          <div>
            <div class="flex-between mb-6">
              <span class="fs-sm fw-700">${d.label}</span>
              <div class="flex gap-8">
                <span class="fs-sm fw-700">${d.score}<span style="color:var(--text-light);font-weight:400;">/${d.max}</span></span>
                <button class="btn btn-ghost btn-sm" style="padding:2px 10px;font-size:0.7rem;" onclick="setBrandSubpage('passport')">Edit →</button>
              </div>
            </div>
            <div class="progress-track">
              <div class="progress-fill" style="width:${pct}%;background:${pct>=70?'#B5541A':pct>=50?'#888':'#b91c1c'};"></div>
            </div>
          </div>`;}).join('')}
      </div>
    </div>

    <!-- Improvement tips -->
    <div class="card card-pad">
      <div class="label mb-16">Improvement Suggestions</div>
      <div style="display:flex; flex-direction:column; gap:12px;">
        ${[
          {tip:'Publish your full supplier list to improve Supply Chain score by up to +8 points.', easy:true},
          {tip:'Add science-based carbon targets to boost your Carbon dimension score.', easy:false},
          {tip:'Launch or document a take-back/repair programme to improve Circularity score.', easy:false},
        ].map(t=>`
          <div style="display:flex; gap:12px; align-items:flex-start; padding:14px; background:var(--bg); border-radius:var(--radius-sm);">
            <span style="font-size:1rem; flex-shrink:0;">${t.easy?'💡':'🎯'}</span>
            <div style="flex:1;">
              <p class="fs-sm" style="margin:0;">${t.tip}</p>
            </div>
            <span class="tag ${t.easy?'tag-green':'tag-amber'}">${t.easy?'Quick win':'Medium effort'}</span>
          </div>`).join('')}
      </div>
    </div>`;
}

function brandPassportEditorHTML(b) {
  return `
    <div class="flex-between mb-24">
      <div>
        <div class="label mb-4">Passport Editor</div>
        <h2>Edit Your Passport</h2>
      </div>
      <button class="btn btn-primary" onclick="savePassport()">Save Changes →</button>
    </div>

    <div class="tabs" id="passport-tabs">
      <button class="tab-btn active" onclick="showPassportTab('materials',this)">Materials</button>
      <button class="tab-btn" onclick="showPassportTab('techniques',this)">Techniques & Dyes</button>
      <button class="tab-btn" onclick="showPassportTab('production',this)">Production</button>
      <button class="tab-btn" onclick="showPassportTab('circularity',this)">Circularity</button>
      <button class="tab-btn" onclick="showPassportTab('social',this)">Social Impact</button>
    </div>

    <div id="passport-tab-content">

      <!-- Tab: Materials & Sourcing -->
      <div id="ptab-materials" class="card card-pad">
        <div class="label mb-4">Materials & Sourcing — max 25 pts</div>
        <p class="fs-sm mb-20" style="color:var(--text-light);">Fibre blend, textile source type, and supply chain traceability. Percentages must total 100%.</p>
        <div style="display:flex;flex-direction:column;gap:18px;">
          <div>
            <div class="label mb-10">Primary Fibre Blend</div>
            <div style="display:flex;flex-direction:column;gap:10px;" id="fibre-rows">
              ${[['Organic Cotton','70'],['Natural Indigo Dye (mordant)','30']].map(([f,p])=>`
                <div style="display:grid;grid-template-columns:1fr 80px 36px;gap:8px;align-items:center;">
                  <select class="select" style="font-size:0.82rem;">
                    ${['Organic Hemp','Organic Linen','Organic Cotton','Recycled Cotton','TENCEL™ Lyocell','Fair Trade Cotton','Modal','Bamboo Viscose','Recycled Polyester','Recycled Nylon','Polyester','Nylon','Acrylic','Conventional Cotton'].map(opt=>`<option ${opt===f?'selected':''}>${opt}</option>`).join('')}
                  </select>
                  <input type="number" class="input" value="${p}" placeholder="%" min="0" max="100" style="font-size:0.82rem;">
                  <button onclick="this.parentElement.remove()" style="border:none;background:var(--border);border-radius:4px;cursor:pointer;font-size:0.9rem;padding:6px;">✕</button>
                </div>`).join('')}
            </div>
            <button class="btn btn-ghost btn-sm mt-8" onclick="document.getElementById('fibre-rows').insertAdjacentHTML('beforeend','<div style=\\'display:grid;grid-template-columns:1fr 80px 36px;gap:8px;align-items:center;\\'><select class=\\'select\\' style=\\'font-size:0.82rem;\\'><option>Organic Cotton</option></select><input type=\\'number\\' class=\\'input\\' placeholder=\\\'%\\\' min=\\'0\\' max=\\'100\\' style=\\'font-size:0.82rem;\\'><button onclick=\\'this.parentElement.remove()\\' style=\\'border:none;background:var(--border);border-radius:4px;cursor:pointer;font-size:0.9rem;padding:6px;\\'>✕</button></div>')">+ Add Fibre</button>
          </div>
          <div class="field">
            <label>Textile Source Type</label>
            <select class="select">
              <option>Handspun &amp; Handwoven (highest)</option>
              <option>Handwoven</option>
              <option>Powerloom</option>
              <option>Knitted</option>
              <option>Mill-woven</option>
              <option>Industrial Systems</option>
            </select>
          </div>
          <div class="field">
            <label>Fibre Origin Region</label>
            <input type="text" class="input" value="${b.id==='anokhi'?'Kutch, Gujarat, India':'India'}" placeholder="e.g. Kutch, Gujarat, India">
            <span class="field-hint">Specific regions score higher than country-level disclosure.</span>
          </div>
          <div class="field">
            <label>Weaving Cluster / Vendor Name</label>
            <input type="text" class="input" value="${b.id==='anokhi'?'Sanganer and Bagru block printing clusters, Jaipur':''}" placeholder="e.g. Sanganer block printing cluster">
          </div>
          <div class="field">
            <label>Traceability Notes</label>
            <textarea class="textarea" placeholder="Describe sourcing transparency — named artisan groups, cooperatives, specific clusters…">${b.materials_detail||''}</textarea>
          </div>
        </div>
      </div>

      <!-- Tab: Techniques & Dyes -->
      <div id="ptab-techniques" class="card card-pad hidden">
        <div class="label mb-4">Techniques & Dyes — max 25 pts</div>
        <p class="fs-sm mb-20" style="color:var(--text-light);">Tier A heritage techniques score highest. Dye systems scored proportionally by percentage.</p>
        <div style="display:flex;flex-direction:column;gap:18px;">
          <div>
            <div class="label mb-10">Craft Techniques Used</div>
            <div style="display:flex;flex-wrap:wrap;gap:10px;">
              ${['Ajrakh','Kalamkari (hand)','Hand Block Printing','Dabu Printing','Bagru Printing','Bandhani','Shibori','Hand Painting','Ikat','Jamdani','Handloom Brocade','Hand Embroidery','Kantha','Chikankari','Phulkari','Khadi','Manual Screen Printing','Digital Printing','Rotary Printing'].map(t=>`
                <label style="display:flex;align-items:center;gap:6px;cursor:pointer;font-size:0.8rem;font-weight:600;background:var(--bg);padding:6px 10px;border-radius:20px;border:1px solid var(--border);">
                  <input type="checkbox" ${(b.techniques_detail||'').includes(t.split(' ')[0])?'checked':''} style="accent-color:#111;">
                  ${t}
                </label>`).join('')}
            </div>
          </div>
          <div>
            <div class="label mb-10">Dye Composition</div>
            <div style="display:flex;flex-direction:column;gap:10px;" id="dye-rows">
              ${[['Natural Dyes','60'],['AZO-free Dyes','40']].map(([d,p])=>`
                <div style="display:grid;grid-template-columns:1fr 80px 36px;gap:8px;align-items:center;">
                  <select class="select" style="font-size:0.82rem;">
                    ${['Natural Dyes','AZO-free Dyes','Low-impact Dyes','Conventional / Chemical Dyes'].map(opt=>`<option ${opt===d?'selected':''}>${opt}</option>`).join('')}
                  </select>
                  <input type="number" class="input" value="${p}" placeholder="%" min="0" max="100" style="font-size:0.82rem;">
                  <button onclick="this.parentElement.remove()" style="border:none;background:var(--border);border-radius:4px;cursor:pointer;font-size:0.9rem;padding:6px;">✕</button>
                </div>`).join('')}
            </div>
          </div>
          <div class="field">
            <label>Natural Dye Sources (if used)</label>
            <input type="text" class="input" placeholder="e.g. Indigo, Madder root, Turmeric, Iron vat, Pomegranate rind, Lac">
          </div>
          <div class="field">
            <label>Number of Artisans Supported</label>
            <input type="number" class="input" value="${b.id==='anokhi'?'200':''}" placeholder="e.g. 45">
          </div>
          <div class="field">
            <label>Cluster / Community Description</label>
            <textarea class="textarea" placeholder="Describe artisan engagement — clusters, communities, apprenticeship programmes…">${b.techniques_detail||''}</textarea>
          </div>
        </div>
      </div>

      <!-- Tab: Production -->
      <div id="ptab-production" class="card card-pad hidden">
        <div class="label mb-4">Production — max 25 pts</div>
        <p class="fs-sm mb-20" style="color:var(--text-light);">Scale, energy, team, structure, worker benefits, certifications, and locality all contribute.</p>
        <div style="display:flex;flex-direction:column;gap:18px;">
          <div class="grid-2 gap-16">
            <div class="field">
              <label>Production Scale</label>
              <select class="select">
                <option>One of a Kind</option>
                <option selected>Made to Order</option>
                <option>Limited Edition</option>
                <option>Small Batch</option>
                <option>Large Batch</option>
              </select>
            </div>
            <div class="field">
              <label>Energy Source</label>
              <select class="select">
                <option>Renewable (Solar / Wind)</option>
                <option selected>Manual / Non-electric (Handloom)</option>
                <option>Mixed (Partial Renewable)</option>
                <option>Grid Electricity</option>
                <option>Fossil Fuel Heavy</option>
              </select>
            </div>
          </div>
          <div class="grid-2 gap-16">
            <div class="field">
              <label>Team Size</label>
              <select class="select">
                <option>Sole artisan</option>
                <option selected>2–10 artisans</option>
                <option>11–50 artisans</option>
                <option>50+ artisans</option>
              </select>
            </div>
            <div class="field">
              <label>Cutting & Sewing Structure</label>
              <select class="select">
                <option selected>Own studio / workshop</option>
                <option>Artisan cluster</option>
                <option>Local small manufacturer</option>
                <option>Regional factory</option>
              </select>
            </div>
          </div>
          <div class="field">
            <label>Production Location</label>
            <input type="text" class="input" value="${b.id==='anokhi'?'Jaipur, Rajasthan, India':''}" placeholder="e.g. Jaipur, Rajasthan, India">
          </div>
          <div class="field">
            <label>Worker Benefits</label>
            <div style="display:flex;flex-wrap:wrap;gap:10px;margin-top:4px;">
              ${['Fair wages (required)','Health & safety training','Social security benefits','Apprenticeship / training programmes'].map(s=>`
                <label style="display:flex;align-items:center;gap:6px;cursor:pointer;font-size:0.85rem;font-weight:600;">
                  <input type="checkbox" checked style="accent-color:#111;">
                  ${s}
                </label>`).join('')}
            </div>
          </div>
          <div class="field">
            <label>Certifications</label>
            <div style="display:flex;flex-wrap:wrap;gap:10px;margin-top:4px;">
              ${['Fair Trade Certified','SA8000','WFTO Member','Handloom Mark','GI Tag'].map(c=>`
                <label style="display:flex;align-items:center;gap:6px;cursor:pointer;font-size:0.85rem;font-weight:600;">
                  <input type="checkbox" ${(b.certifications||[]).includes(c)?'checked':''} style="accent-color:#111;">
                  ${c}
                </label>`).join('')}
            </div>
          </div>
        </div>
      </div>

      <!-- Tab: Circularity & Care -->
      <div id="ptab-circularity" class="card card-pad hidden">
        <div class="label mb-4">Circularity & Care — max 10 pts</div>
        <p class="fs-sm mb-20" style="color:var(--text-light);">Repair, take-back, biodegradability, longevity systems, and packaging.</p>
        <div style="display:flex;flex-direction:column;gap:18px;">
          <div class="field">
            <label>Repair Support</label>
            <select class="select">
              <option>Lifetime repair programme</option>
              <option>1-year repair warranty</option>
              <option>Paid repair partner referral</option>
              <option>Care &amp; repair instructions only</option>
              <option>None</option>
            </select>
          </div>
          <div class="field">
            <label>Take-back / Resell</label>
            <div style="display:flex;flex-wrap:wrap;gap:10px;margin-top:4px;">
              ${['Resale programme','Refurbishment service','Product return / take-back','Textile recovery partner'].map(s=>`
                <label style="display:flex;align-items:center;gap:6px;cursor:pointer;font-size:0.85rem;font-weight:600;">
                  <input type="checkbox" style="accent-color:#111;">
                  ${s}
                </label>`).join('')}
            </div>
          </div>
          <div class="field">
            <label>% Biodegradable Fibres in Blend</label>
            <input type="number" class="input" value="95" placeholder="0–100" min="0" max="100">
            <span class="field-hint">Calculated from fibre blend above where possible.</span>
          </div>
          <div class="field">
            <label>Longevity Tools</label>
            <div style="display:flex;flex-wrap:wrap;gap:10px;margin-top:4px;">
              ${['Mending kit included','Spare buttons / thread','Detailed low-impact care guide'].map(s=>`
                <label style="display:flex;align-items:center;gap:6px;cursor:pointer;font-size:0.85rem;font-weight:600;">
                  <input type="checkbox" style="accent-color:#111;">
                  ${s}
                </label>`).join('')}
            </div>
          </div>
          <div class="field">
            <label>Packaging</label>
            <select class="select">
              <option>Compostable packaging</option>
              <option>Recycled content packaging</option>
              <option>Standard cardboard</option>
              <option>Plastic packaging</option>
            </select>
          </div>
        </div>
      </div>

      <!-- Tab: Social Impact -->
      <div id="ptab-social" class="card card-pad hidden">
        <div class="label mb-4">Social Impact & Community — max 15 pts</div>
        <p class="fs-sm mb-20" style="color:var(--text-light);">Pay model, income benchmarks, inclusion, community investment, and grievance systems.</p>
        <div style="display:flex;flex-direction:column;gap:18px;">
          <div class="grid-2 gap-16">
            <div class="field">
              <label>Pay Model</label>
              <select class="select">
                <option>Cooperative / Profit Share</option>
                <option>Monthly Salary</option>
                <option>Mixed</option>
                <option>Daily Wage</option>
                <option>Per Piece</option>
                <option>Not Disclosed</option>
              </select>
            </div>
            <div class="field">
              <label>Income vs Living Wage</label>
              <select class="select">
                <option>Above living wage</option>
                <option>At living wage</option>
                <option>Below living wage</option>
                <option>Unknown</option>
              </select>
            </div>
          </div>
          <div class="field">
            <label>Inclusion</label>
            <div style="display:flex;flex-wrap:wrap;gap:10px;margin-top:4px;">
              ${['Majority women-led','Disability inclusion','Intergenerational (multi-generation families)','Marginalized community inclusion'].map(s=>`
                <label style="display:flex;align-items:center;gap:6px;cursor:pointer;font-size:0.85rem;font-weight:600;">
                  <input type="checkbox" style="accent-color:#111;">
                  ${s}
                </label>`).join('')}
            </div>
          </div>
          <div class="field">
            <label>Community Support Initiatives</label>
            <div style="display:flex;flex-wrap:wrap;gap:10px;margin-top:4px;">
              ${['Training programmes','Scholarships','Health camps','Infrastructure support','Profit sharing'].map(s=>`
                <label style="display:flex;align-items:center;gap:6px;cursor:pointer;font-size:0.85rem;font-weight:600;">
                  <input type="checkbox" style="accent-color:#111;">
                  ${s}
                </label>`).join('')}
          </div>
          </div>
          <div class="field">
            <label>Worker Safeguards</label>
            <div style="display:flex;flex-wrap:wrap;gap:10px;margin-top:4px;">
              ${['Anonymous complaint system','Worker council','Grievance hotline'].map(s=>`
                <label style="display:flex;align-items:center;gap:6px;cursor:pointer;font-size:0.85rem;font-weight:600;">
                  <input type="checkbox" style="accent-color:#111;">
                  ${s}
                </label>`).join('')}
            </div>
          </div>
          <div class="field">
            <label>Artisan Transparency Notes</label>
            <textarea class="textarea" placeholder="Named team roles, artisan profiles, cluster documentation, co-op membership…">${b.social_detail||''}</textarea>
          </div>
        </div>
      </div>

    </div>
    <div style="margin-top:20px; display:flex; justify-content:flex-end; gap:12px;">
      <button class="btn btn-outline" onclick="setBrandSubpage('overview')">Cancel</button>
      <button class="btn btn-primary" onclick="savePassport()">Save & Submit for Review →</button>
    </div>`;
}

function showPassportTab(tab, el) {
  ['materials','techniques','production','circularity','social'].forEach(t => {
    const el2 = document.getElementById('ptab-'+t);
    if(el2) el2.classList.add('hidden');
  });
  const target = document.getElementById('ptab-'+tab);
  if(target) target.classList.remove('hidden');
  document.querySelectorAll('#passport-tabs .tab-btn').forEach(b => b.classList.remove('active'));
  el.classList.add('active');
}

function savePassport() { showToast('Passport saved and submitted for review ✓'); setBrandSubpage('overview'); }

function brandCertsHTML(b) {
  const uploadedCerts = [
    { name:'GOTS Certificate 2024.pdf', type:'GOTS', date:'Jan 2024', verified:true },
    { name:'Fair Trade Audit Report.pdf', type:'Fair Trade', date:'Mar 2024', verified:true },
    { name:'Supply Chain Map Q1 2024.pdf', type:'Internal', date:'Apr 2024', verified:false },
  ];
  return `
    <div class="flex-between mb-24">
      <div>
        <div class="label mb-4">Evidence & Certifications</div>
        <h2>Upload Documents</h2>
      </div>
    </div>

    <div class="card card-pad mb-20" style="border:2px dashed var(--border); background:var(--bg); text-align:center; padding:48px;">
      <div style="font-size:2.5rem; margin-bottom:12px;">📎</div>
      <h3 style="margin-bottom:8px;">Drop files here or click to upload</h3>
      <p class="fs-sm color-mid mb-16">Accepted: PDF, JPG, PNG — Max 10MB per file</p>
      <button class="btn btn-outline btn-sm" onclick="showToast('File upload ready — connect storage in production')">Browse Files</button>
    </div>

    <div class="card">
      <div style="padding:20px 24px; border-bottom:1px solid var(--border);">
        <div class="label">Uploaded Documents (${uploadedCerts.length})</div>
      </div>
      <div class="table-wrap">
        <table>
          <thead><tr><th>Document</th><th>Type</th><th>Uploaded</th><th>Status</th><th></th></tr></thead>
          <tbody>
            ${uploadedCerts.map(c=>`
              <tr>
                <td><span class="fw-700">📄 ${c.name}</span></td>
                <td>${c.type}</td>
                <td class="color-mid">${c.date}</td>
                <td><span class="tag ${c.verified?'tag-green':'tag-amber'}">${c.verified?'✓ Verified':'Pending'}</span></td>
                <td style="text-align:right;">
                  <button class="btn btn-ghost btn-sm" onclick="showToast('Opening '+`+"`"+`'${c.name}'`+"`"+`)">View</button>
                </td>
              </tr>`).join('')}
          </tbody>
        </table>
      </div>
    </div>`;
}

function brandAnalyticsHTML(b) {
  const months = ['Jan','Feb','Mar','Apr','May','Jun'];
  const views  = [820,940,1100,1340,1580,1760];
  const maxV   = Math.max(...views);
  const barH   = 120;
  return `
    <div class="flex-between mb-24">
      <div>
        <div class="label mb-4">Performance</div>
        <h2>Analytics</h2>
      </div>
      <span class="tag tag-navy">Last 6 months</span>
    </div>

    <div class="grid-4 mb-24">
      ${[
        {label:'Total Views',     val:b.views.toLocaleString(),   delta:'↑ 12% vs last month'},
        {label:'Avg. Session',    val:'1m 42s',                   delta:'↑ 8s vs last month'},
        {label:'Cert Downloads',  val:'384',                      delta:'↑ 6 this week'},
        {label:'Score Trend',     val:'+4 pts',                   delta:'Since last quarter'},
      ].map(s=>`
        <div class="stat-card">
          <div class="stat-value">${s.val}</div>
          <div class="stat-label">${s.label}</div>
          <div class="stat-delta up" style="font-size:0.75rem;">${s.delta}</div>
        </div>`).join('')}
    </div>

    <div class="card card-pad mb-24">
      <div class="label mb-16">Monthly Passport Views</div>
      <div style="display:flex; align-items:flex-end; gap:12px; height:${barH+40}px; padding-top:20px;">
        ${months.map((m,i)=>`
          <div style="flex:1; display:flex; flex-direction:column; align-items:center; gap:6px;">
            <span style="font-size:0.72rem; font-weight:700; color:var(--navy);">${views[i].toLocaleString()}</span>
            <div style="width:100%; background:var(--navy); border-radius:6px 6px 0 0;
              height:${Math.round((views[i]/maxV)*barH)}px; transition:height 0.5s ease;"></div>
            <span class="label" style="font-size:0.65rem;">${m}</span>
          </div>`).join('')}
      </div>
    </div>

    <div class="card card-pad">
      <div class="label mb-16">Top Visitor Searches</div>
      <div style="display:flex; flex-direction:column; gap:12px;">
        ${[
          {term:'handspun cotton organic', count:1240},
          {term:'natural dye repair programme', count:980},
          {term:'organic denim brand', count:760},
          {term:'sustainable jeans', count:640},
          {term:'zero waste weaving', count:410},
        ].map(t=>`
          <div>
            <div class="flex-between mb-4">
              <span class="fs-sm fw-700">${t.term}</span>
              <span class="fs-sm color-mid">${t.count.toLocaleString()}</span>
            </div>
            <div class="progress-track"><div class="progress-fill" style="width:${Math.round((t.count/1240)*100)}%"></div></div>
          </div>`).join('')}
      </div>
    </div>`;
}

function brandSettingsHTML(b) {
  return `
    <div class="mb-24">
      <div class="label mb-4">Account Settings</div>
      <h2>Brand Settings</h2>
    </div>

    <div style="display:flex; flex-direction:column; gap:20px;">
      <div class="card card-pad">
        <h3 style="margin-bottom:20px;">Brand Profile</h3>
        <div style="display:flex; flex-direction:column; gap:16px;">
          <div class="grid-2 gap-16">
            <div class="field"><label>Brand Name</label><input type="text" class="input" value="${b.name}"></div>
            <div class="field"><label>Category</label>
              <select class="select">${CATEGORIES.map(c=>`<option ${c===b.category?'selected':''}>${c}</option>`).join('')}</select>
            </div>
          </div>
          <div class="grid-2 gap-16">
            <div class="field"><label>Country</label><input type="text" class="input" value="${b.country}"></div>
            <div class="field"><label>Founded Year</label><input type="number" class="input" value="${b.founded}"></div>
          </div>
          <div class="field"><label>Brand Tagline</label><input type="text" class="input" value="${b.tagline}"></div>
          <div class="field"><label>Brand Description</label><textarea class="textarea">${b.description}</textarea></div>
          <div style="display:flex; justify-content:flex-end;">
            <button class="btn btn-primary" onclick="showToast('Profile saved ✓')">Save Profile</button>
          </div>
        </div>
      </div>

      <div class="card card-pad">
        <h3 style="margin-bottom:20px;">Account Security</h3>
        <div style="display:flex; flex-direction:column; gap:16px;">
          <div class="field"><label>Email Address</label><input type="email" class="input" value="${state.user?.email||'brand@example.com'}"></div>
          <div class="field"><label>New Password</label><input type="password" class="input" placeholder="Leave blank to keep current"></div>
          <div class="field"><label>Confirm Password</label><input type="password" class="input" placeholder="Confirm new password"></div>
          <div style="display:flex; justify-content:flex-end;">
            <button class="btn btn-primary" onclick="showToast('Password updated ✓')">Update Password</button>
          </div>
        </div>
      </div>

      <div class="card card-pad" style="border-color:var(--red-bg);">
        <h3 style="margin-bottom:8px; color:var(--red);">Danger Zone</h3>
        <p class="fs-sm mb-16">Permanently delete your brand account and all passport data. This cannot be undone.</p>
        <button class="btn btn-danger btn-sm" onclick="showToast('Contact support to delete account')">Delete Account</button>
      </div>
    </div>`;
}

// ============================================================
// FORECAST PAGE — SS 2027 + FW 2027
// ============================================================
function switchForecastSeason(season) {
  state.forecastSeason = season;
  renderForecast();
  document.getElementById('page-forecast').scrollTop = 0;
  window.scrollTo(0,0);
}

function renderForecast() {
  if (!state.forecastSeason) state.forecastSeason = 'ss2027';

  const MOMENTUM = {
    surge:   { label: 'Surge',    icon: '↑↑↑', color: '#2A6B3C', bg: '#E8F5ED' },
    rising:  { label: 'Rising',   icon: '↑↑',  color: '#1A5C7A', bg: '#E6F2F8' },
    emerging:{ label: 'Emerging', icon: '↑',   color: '#7A5C1A', bg: '#F8F2E6' },
    stable:  { label: 'Stable',   icon: '↔',   color: '#555',    bg: '#F2F2F2' },
  };

  function momentumTag(key) {
    const m = MOMENTUM[key] || MOMENTUM.stable;
    return `<span style="display:inline-flex;align-items:center;gap:4px;padding:3px 10px;background:${m.bg};color:${m.color};border-radius:20px;font-size:0.7rem;font-weight:700;letter-spacing:0.05em;">${m.icon} ${m.label}</span>`;
  }

  function brandPills(ids) {
    return ids.map(id => {
      const b = BRANDS.find(x => x.id === id);
      if (!b) return '';
      return `<button onclick="navigate('brand','${id}')" style="display:inline-flex;align-items:center;gap:5px;padding:4px 10px;background:var(--surface);border:1px solid var(--border);border-radius:4px;font-size:0.72rem;color:var(--navy);cursor:pointer;font-family:var(--font);font-weight:600;transition:border-color 0.15s;"
        onmouseover="this.style.borderColor='var(--accent)'"
        onmouseout="this.style.borderColor='var(--border)'">${b.name} <span style="font-size:0.68rem;color:var(--text-light);font-weight:400;">${b.score}</span></button>`;
    }).join('');
  }

  function colourSwatch(hex, name) {
    return `<div style="display:flex;flex-direction:column;align-items:center;gap:6px;min-width:56px;">
      <div style="width:48px;height:48px;border-radius:50%;background:${hex};border:2px solid rgba(0,0,0,0.06);"></div>
      <span style="font-size:0.62rem;color:var(--text-mid);text-align:center;max-width:52px;line-height:1.3;">${name}</span>
    </div>`;
  }


  // ── YOUTH 25/26 (Prana Yuva — VisioNxt/NIFT) ──
  if (state.forecastSeason === 'youth2526') {
    const toggleBtn = (key, label, active) => `
      <button onclick="switchForecastSeason('${key}')"
        style="padding:9px 18px;font-family:var(--font);font-size:0.78rem;font-weight:700;border:none;cursor:pointer;letter-spacing:0.04em;
        background:${active?'rgba(255,255,255,0.15)':'transparent'};
        color:${active?'#fff':'rgba(255,255,255,0.45)'};">${label}</button>`;

    document.getElementById('forecast-content').innerHTML = `
      <div style="background:var(--navy);color:#fff;padding:56px 0 48px;">
        <div class="container">
          <div style="display:flex;align-items:flex-end;justify-content:space-between;flex-wrap:wrap;gap:24px;">
            <div>
              <div style="font-size:0.68rem;letter-spacing:0.2em;text-transform:uppercase;color:rgba(255,255,255,0.45);margin-bottom:12px;">Clotho Forecast × ${YOUTH_REPORT.source}</div>
              <h1 style="font-size:clamp(2rem,4.6vw,3.4rem);font-weight:900;margin-bottom:10px;letter-spacing:-0.03em;">${YOUTH_REPORT.title}</h1>
              <p style="font-size:1rem;color:rgba(255,255,255,0.65);max-width:620px;line-height:1.6;">Four macro themes and eight trend stories mapping how young India dresses, gathers and consumes — matched to Clotho Index brands. ${YOUTH_REPORT.method}</p>
            </div>
            <div style="text-align:right;">
              <div style="display:inline-flex;border:1px solid rgba(255,255,255,0.2);border-radius:8px;overflow:hidden;margin-bottom:16px;">
                ${toggleBtn('ss2027','SS 2027',false)}${toggleBtn('fw2027','FW 2027',false)}${toggleBtn('youth2526','Youth 25/26',true)}
              </div>
              <div style="font-size:0.72rem;color:rgba(255,255,255,0.4);">Source</div>
              <a href="${YOUTH_REPORT.sourceUrl}" target="_blank" rel="noopener" style="font-size:0.95rem;font-weight:700;color:rgba(255,255,255,0.85);text-decoration:none;">visionxt.in ↗</a>
            </div>
          </div>
          <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:14px;margin-top:36px;">
            ${YOUTH_REPORT.macroSignals.map(s => `
              <div style="background:rgba(255,255,255,0.07);border-radius:12px;padding:16px 18px;">
                <div style="font-size:0.66rem;letter-spacing:0.14em;text-transform:uppercase;color:rgba(255,255,255,0.45);margin-bottom:6px;">${s.label} signal</div>
                <div style="font-size:0.8rem;line-height:1.55;color:rgba(255,255,255,0.8);">${s.note}</div>
              </div>`).join('')}
          </div>
        </div>
      </div>

      <div style="background:var(--surface);border-bottom:1px solid var(--border);position:sticky;top:0;z-index:10;">
        <div class="container">
          <div style="display:flex;gap:0;overflow-x:auto;">
            ${YOUTH_THEMES.map(t => `
              <a href="#yt-${t.id}" style="padding:14px 20px;font-size:0.78rem;font-weight:700;color:var(--text-mid);text-decoration:none;border-bottom:2px solid transparent;white-space:nowrap;"
                onmouseover="this.style.color='var(--navy)';this.style.borderBottomColor='var(--accent)'"
                onmouseout="this.style.color='var(--text-mid)';this.style.borderBottomColor='transparent'"
              >${t.number} ${t.name}</a>`).join('')}
          </div>
        </div>
      </div>

      ${YOUTH_THEMES.map((t, i) => `
      <div id="yt-${t.id}" style="padding:60px 0;background:${i % 2 ? 'var(--bg)' : '#fff'};">
        <div class="container">
          <div style="margin-bottom:12px;" class="label">${t.number} — Macro Theme</div>
          <h2 style="font-size:clamp(1.6rem,3vw,2.2rem);margin-bottom:12px;">${t.name}</h2>
          <p style="color:var(--text-mid);max-width:680px;line-height:1.65;margin-bottom:20px;">${t.essence}</p>
          <div style="display:flex;gap:8px;margin-bottom:32px;flex-wrap:wrap;" aria-label="${t.name} colour palette">
            ${t.palette.map(hex => `<div title="${hex}" style="width:40px;height:40px;border-radius:50%;background:${hex};border:2px solid rgba(0,0,0,0.06);"></div>`).join('')}
          </div>
          <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(320px,1fr));gap:24px;">
            ${t.stories.map(s => `
            <div class="card" style="padding:28px;display:flex;flex-direction:column;gap:16px;">
              <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:12px;flex-wrap:wrap;">
                <div>
                  <h3 style="font-size:1.1rem;margin-bottom:6px;">${s.name}</h3>
                  <div style="display:flex;gap:6px;flex-wrap:wrap;">
                    ${s.keywords.map(k => `<span class="tag tag-grey">${k}</span>`).join('')}
                  </div>
                </div>
                <div style="text-align:right;">
                  <div style="font-size:0.72rem;font-weight:700;color:var(--text);">${s.segment}</div>
                  <div style="font-size:0.68rem;color:var(--text-light);">${s.ageIndex}</div>
                </div>
              </div>
              <p style="font-size:0.84rem;line-height:1.7;color:var(--text-mid);">${s.direction}</p>
              <div>
                <div style="font-size:0.68rem;font-weight:700;letter-spacing:0.1em;text-transform:uppercase;color:var(--text-light);margin-bottom:8px;">DeepVision signals</div>
                <ul style="list-style:none;display:flex;flex-direction:column;gap:5px;">
                  ${s.signals.map(x => `<li style="font-size:0.76rem;color:var(--text-mid);display:flex;gap:6px;"><span style="flex-shrink:0;">—</span>${x}</li>`).join('')}
                </ul>
              </div>
              <div>
                <div style="font-size:0.68rem;font-weight:700;letter-spacing:0.1em;text-transform:uppercase;color:var(--text-light);margin-bottom:8px;">Clotho Index brands</div>
                <div style="display:flex;flex-wrap:wrap;gap:6px;">${brandPills(s.indexBrands)}</div>
              </div>
              <div>
                <div style="font-size:0.68rem;font-weight:700;letter-spacing:0.1em;text-transform:uppercase;color:var(--text-light);margin-bottom:8px;">Cited in report</div>
                <div style="font-size:0.76rem;color:var(--text-mid);">${s.citedBrands.join(' · ')}</div>
              </div>
            </div>`).join('')}
          </div>
        </div>
      </div>`).join('')}

      <div style="padding:36px 0 56px;background:var(--surface);border-top:1px solid var(--border);">
        <div class="container">
          <p style="font-size:0.74rem;color:var(--text-light);line-height:1.7;max-width:760px;">Trend stories summarised and editorially adapted from <em>${YOUTH_REPORT.title}</em> (${YOUTH_REPORT.source}). Palettes and popularity indices are report data points. Brand mappings to the Clotho Index are Clotho editorial judgements, not endorsements by VisioNxt or NIFT. Full report: <a href="${YOUTH_REPORT.sourceUrl}" target="_blank" rel="noopener" style="color:var(--text);font-weight:600;">visionxt.in</a></p>
        </div>
      </div>`;
    return;
  }

  // ── SS 2027 DATA ──
  const SS27 = {};
  SS27.MACRO_TRENDS = [
    {
      id: 'new-handloom',
      name: 'New Handloom',
      subtitle: 'The premium default',
      momentum: 'rising',
      desc: 'Handwoven textiles are shedding their heritage-museum framing and repositioning as the aspirational everyday. For the conscious Indian consumer, handloom is no longer a special occasion choice — it is the default quality signal, replacing mass-produced fabrics the way denim replaced formal trousers a generation ago. Brands leading this shift combine rigorous weave quality with clean, modern silhouettes.',
      signals: ['Weaver-forward storytelling in brand marketing', 'Handloom Monday movement on social media', 'Luxury hotels adopting handloom-gifting for guests', 'Direct-to-consumer weavers gaining Instagram followings'],
      brands: ['injiri', 'eleven-eleven', 'the-loom-art', 'anavila'],
    },
    {
      id: 'slow-colour',
      name: 'Slow Colour',
      subtitle: 'The natural dye renaissance',
      momentum: 'rising',
      desc: 'Natural dye literacy is moving from specialist knowledge to mainstream consumer language. Indian buyers in urban centres can now name specific dye sources — indigo, madder, harda, myrobalan — and actively seek them. India\'s unparalleled botanical dye traditions position the country as the global authority. For SS 2027, colour provenance becomes as important as fibre provenance.',
      signals: ['Dye source labelling appearing on swing tags', 'Natural dye workshops selling out months in advance', 'Editorials featuring "colour from the earth" as lead story', 'International buyers specifying natural dye minimum for sourcing'],
      brands: ['iro-iro', 'nambi-kai', 'erode', 'upasana'],
    },
    {
      id: 'quiet-desi-luxury',
      name: 'Quiet Desi Luxury',
      subtitle: 'Craft as the new status signal',
      momentum: 'emerging',
      desc: 'A counter-movement to maximalist festive wear. Urban Indian professionals — and the diaspora — are gravitating toward understated quality markers: weave density, natural dye depth, artisan provenance. The comparison benchmark shifts from European luxury labels to India\'s own finest craft traditions. A handwoven Benarasi or a naturally dyed handspun kurta outranks a logo bag in this aesthetic register.',
      signals: ['Muted palettes dominating festive collections', 'Sari re-emergence as everyday wear among 25–40 cohort', '"No print, no embellishment" as editorial direction', 'Craft-provenance certificates included with purchase'],
      brands: ['raw-mango', 'pero', 'anavila', 'the-summer-house'],
    },
    {
      id: 'circular-craft',
      name: 'Circular Craft',
      subtitle: 'Zero-waste as design intelligence',
      momentum: 'emerging',
      desc: 'Circular design principles — zero-waste cutting, textile upcycling, closed-loop dye systems — are moving from marketing footnotes to centrepiece design propositions. The narrative shifts from "we reduce harm" to "our constraints produce better design." Textile waste becomes raw material; the creative tension of limitation produces distinctive aesthetics that mass production cannot replicate.',
      signals: ['Upcycled collections named as hero ranges, not sub-lines', 'Waste-fabric weaving gaining critical attention', 'Packaging audits becoming standard brand communications', 'Repair programme uptake growing year-on-year'],
      brands: ['doodlage', 'iro-iro', 'upasana', 'no-nasties'],
    },
  ];

  SS27.COLOUR_STORIES = [
    {
      name: 'Terracotta Gradient',
      season: 'Dominant',
      momentum: 'rising',
      desc: 'The dominant anchor of SS 2027. This spectrum runs from pale sun-bleached clay through burnished rust to deep iron-red. It references India\'s laterite landscape, temple sandstone, and the warmth of unglazed pottery — entirely synthetic-free when achieved through madder and harda dyeing.',
      swatches: [
        { hex: '#E8CDB5', name: 'Sun Clay' },
        { hex: '#D4956A', name: 'Burnished Copper' },
        { hex: '#C1632A', name: 'Madder Red' },
        { hex: '#8B3A1A', name: 'Iron Earth' },
      ],
    },
    {
      name: 'Botanical Greens',
      season: 'Key accent',
      momentum: 'emerging',
      desc: 'Cool-warm green tension anchored in India\'s living botanical world — watercress, vetiver root, and turmeric leaf. These greens read as genuinely natural, distinct from the saturated "eco-green" of greenwashing aesthetics. Achieved through pomegranate rind and indigo over-dye combinations.',
      swatches: [
        { hex: '#C8D8B0', name: 'Watercress' },
        { hex: '#8FB876', name: 'Vetiver' },
        { hex: '#4A7C4E', name: 'Turmeric Leaf' },
        { hex: '#2A4A2E', name: 'Forest Floor' },
      ],
    },
    {
      name: 'Indigo Spectrum',
      season: 'Perennial peak',
      momentum: 'stable',
      desc: 'Natural indigo\'s tonal range — from palest woad sky through slate to near-black resist-dyed cloth — is reaching a connoisseur-signal peak. The ability to read depth variation in a natural indigo piece (vs. synthetic vat blue) is increasingly a marker of customer sophistication. Ajrakh and shibori both draw from this spectrum.',
      swatches: [
        { hex: '#B8C8D8', name: 'Woad Sky' },
        { hex: '#6B8FB5', name: 'Slate Blue' },
        { hex: '#2A4B7C', name: 'Deep Indigo' },
        { hex: '#0D1F3C', name: 'Resist Night' },
      ],
    },
    {
      name: 'Raw Naturals',
      season: 'Rising base',
      momentum: 'rising',
      desc: 'Undyed and minimally processed cloth as an intentional aesthetic statement. Ecru cotton, raw tussar, unbleached handspun — the visible character of the fibre becomes the design. This is the extreme quiet end of the Quiet Desi Luxury macro trend. Wearers signal they understand the material itself, without embellishment.',
      swatches: [
        { hex: '#F5EFE0', name: 'Unbleached' },
        { hex: '#E8DCC8', name: 'Raw Cotton' },
        { hex: '#D4C4A8', name: 'Ecru Tussar' },
        { hex: '#B8A080', name: 'Aged Linen' },
      ],
    },
  ];

  SS27.SILHOUETTES = [
    {
      name: 'Relaxed Angrakha',
      momentum: 'rising',
      desc: 'The angrakha\'s asymmetric wrap body becomes SS 2027\'s defining silhouette. Lightweight kota doria, mul muslin, or handspun cotton versions move it from festive to everyday. The overlap front reads as effortlessly sculptural from any angle — a sartorial argument for Indian dress forms on the global stage.',
      fabrics: ['Kota Doria', 'Mul Muslin', 'Handspun Cotton', 'Chanderi Silk-Cotton'],
      brands: ['pero', 'the-summer-house', 'khara-kapas', 'tritva'],
    },
    {
      name: 'Wide-Leg High Waist',
      momentum: 'emerging',
      desc: 'Palazzo-width legs with a high-waisted structure that reads simultaneously as Indian (salwar precedent) and globally contemporary. Pairs as a complete set with the angrakha or with a fitted kameez. Handloom cotton and organic khadi give the volume necessary weight.',
      fabrics: ['Handloom Cotton', 'Organic Khadi', 'Natural Linen', 'Kota Cotton'],
      brands: ['pero', 'the-summer-house', 'samaaj', 'khara-kapas'],
    },
    {
      name: 'Concept Pre-Drape Sari',
      momentum: 'emerging',
      desc: 'Pre-draped and designed-drape saris remove the six-yard expertise barrier for younger consumers. Designers are building the drape into the construction — structured pleats, attached petticoat, or one-shoulder wrap. The traditional sari is reframed as forward-thinking design, not archive item.',
      fabrics: ['Mul Cotton', 'Tussar Silk', 'Chanderi', 'Handloom Cotton'],
      brands: ['anavila', 'raw-mango', 'khara-kapas', 'the-loom-art'],
    },
    {
      name: 'Cutwork Voile',
      momentum: 'rising',
      desc: 'Fine cotton voile with intricate cutwork — chikankari-adjacent in technique, but reinterpreted in contemporary geometric and botanical forms. The lightness is essential for genuine Indian summer wearability. Kerala\'s kasavu gold-border weave is also being reframed in new non-traditional colourways.',
      fabrics: ['Cotton Voile', 'Kota', 'Chanderi Silk-Cotton', 'Chikankari Cotton'],
      brands: ['injiri', 'upasana', 'ahmev', 'nambi-kai'],
    },
  ];

  SS27.CRAFTS = [
    {
      name: 'Ajrakh Block Print',
      region: 'Kutch, Gujarat & Sindh',
      momentum: 'surge',
      desc: 'The Kutch and Sindh block-printing tradition is experiencing a mainstream surge extending well beyond its heritage audience. Geometric botanical compositions in indigo, madder, and harda — the signature Ajrakh palette — are appearing in international editorial and runway references at a rate unseen before. The craft\'s appeal lies in its visual complexity achieved through fully natural, fully artisanal process.',
      keyMaterials: ['Natural Indigo', 'Madder Root', 'Harda (Terminalia)'],
      brands: ['the-summer-house', 'bakr', 'aomi', 'anokhi'],
    },
    {
      name: 'Dabu Resist Printing',
      region: 'Akola, Rajasthan',
      momentum: 'rising',
      desc: 'Mud resist technique from Rajasthan where a paste of clay, gum, and lime is applied before dyeing, producing distinctive soft-edged, slightly irregular patterns. Where Ajrakh is precise and geometric, Dabu is earthy and impressionistic. The imprecision of the resist is its point — evidence of hand and material, impossible to fake at scale.',
      keyMaterials: ['Clay Resist Paste', 'Natural Indigo', 'Pomegranate Rind'],
      brands: ['iro-iro', 'anokhi', 'erode', 'johargram'],
    },
    {
      name: 'Natural Indigo Shibori',
      region: 'Emerging studios, pan-India',
      momentum: 'emerging',
      desc: 'Japan\'s shibori tradition (stitch-resist and pole-wrap) meeting India\'s deep indigo heritage. The combination produces unique tonal gradients that reference both traditions without being reducible to either. Urban natural-dye studios are leading, partnering with traditional indigo vat operators for authentic colour depth.',
      keyMaterials: ['Natural Indigo Vat', 'Handspun Cotton', 'Silk'],
      brands: ['iro-iro', 'the-disobedience', 'nambi-kai', 'kartik-research'],
    },
    {
      name: 'Bagh Block Print',
      region: 'Bagh, Madhya Pradesh',
      momentum: 'emerging',
      desc: 'Madhya Pradesh\'s Bagh block print — natural dyes on cotton, predominantly in earthy red-black palette using ferrous mud and pomegranate — is gaining international curatorial attention. Distinct from Ajrakh in its warmth and roughness, Bagh print benefits from increased interest in hyper-regional Indian craft beyond the established centres.',
      keyMaterials: ['Ferrous Mud (Kasim)', 'Pomegranate Rind', 'Natural Indigo'],
      brands: ['anokhi', 'johargram', 'serai', 'erode'],
    },
  ];

  // ── FW 2027 DATA ──
  const FW27 = {};
  FW27.MACRO_TRENDS = [
    {
      id: 'craft-warmth',
      name: 'Craft Warmth',
      subtitle: 'Handwoven weight as luxury signal',
      momentum: 'rising',
      desc: 'As global temperatures force a reckoning with seasonal dressing, artisan textiles are redefining warmth. Handwoven wool, pashmina, and shawl-weight fabrics — once confined to specific regional markets — move into mainline cold-weather wardrobes. The warmth is literal and metaphorical: the craft provenance of a Kashmiri kani shawl or a Himalayan loom-woven wool carries a relational warmth that synthetic insulation cannot compete with.',
      signals: ['Pashmina brands reporting 3× growth in non-India markets', 'Styling editorials foregrounding "made warm by hand"', 'Knitwear designers sourcing handspun yarns from India and Nepal', 'Hotel gifting switching from branded merchandise to artisan shawls'],
      brands: ['kartik-research', 'studio-rigu', 'hindostan-archive', 'the-loom-art'],
    },
    {
      id: 'deep-dye',
      name: 'Deep Dye',
      subtitle: 'Saturated botanical darks dominate',
      momentum: 'rising',
      desc: 'If SS 2027 was about the pale end of the natural dye spectrum — ecru, undyed, pale botanical — FW 2027 swings to the saturated deep end. Indigo vat blacks, iron-tannin darks, madder deeps, and pomegranate charcoals are the palette. Darkness achieved through natural process carries a different visual quality than synthetic black — depth, warmth, and subtle variation that reads as intentional sophistication.',
      signals: ['Natural black (iron + tannin) appearing in premium ready-to-wear', 'Deep indigo sari revival among 30–45 urban professional women', 'Resist-dye workshops for deep colour trending in Indian cities', '"Depth of dye" emerging as a product description criterion'],
      brands: ['iro-iro', 'the-disobedience', 'nambi-kai', 'erode'],
    },
    {
      id: 'new-festive',
      name: 'New Festive',
      subtitle: 'Quiet ceremony over maximalist volume',
      momentum: 'emerging',
      desc: 'The dominant festive aesthetic of the past decade — heavily embellished, high-volume, colour-saturated — is losing ground among a specific but influential cohort: urban professionals aged 28–45 who want festive dressing that is distinguished rather than loud. The emerging direction is characterised by exceptional fabric quality, restrained embellishment, and colour drawn from nature rather than a dye factory. One extraordinary weave instead of many ordinary embellishments.',
      signals: ['Single-look festive buying replacing multi-outfit wedding purchases', 'Natural dye festive collections selling out before embellished equivalents', 'Bridal market splits between maximalist and minimalist with no middle', '"Investment piece" framing replacing "statement look" in festive marketing'],
      brands: ['raw-mango', 'anavila', 'pero', 'the-summer-house'],
    },
    {
      id: 'structural-wrap',
      name: 'Structural Wrap',
      subtitle: 'No closures — only construction',
      momentum: 'emerging',
      desc: 'Zips, buttons, and hooks are disappearing from the leading edge of South Asian fashion. The wrap, the tie, and the drape — construction methods with thousands of years of history in Indian dress — are being reclaimed as a sophisticated alternative to Western closure systems. The angarkha tie, the sari wrap, the shawl knot: these are not ethnic references but genuine structural innovations that produce silhouettes no button-front garment can achieve.',
      signals: ['Zero-closure capsule collections from independent Indian labels', 'Drape tutorials outperforming styling tutorials on social platforms', 'Global fashion press noting "Indian anti-fastening" as a distinct movement', 'Wrap construction adopted by non-South-Asian designers as reference'],
      brands: ['injiri', 'eleven-eleven', 'the-summer-house', 'tritva'],
    },
  ];

  FW27.COLOUR_STORIES = [
    {
      name: 'Iron & Indigo',
      season: 'Dominant',
      momentum: 'rising',
      desc: 'The deep end of the indigo spectrum — from slate blue through iron-influenced near-black — becomes the dominant FW 2027 direction. Natural iron mordanting over indigo produces a blue-black of extraordinary depth that intensifies with wear. The palette references both Japanese katazome tradition and Indian block-print histories simultaneously.',
      swatches: [
        { hex: '#B8C8D8', name: 'Woad Slate' },
        { hex: '#3A5A78', name: 'Vat Indigo' },
        { hex: '#1A2F4A', name: 'Iron Indigo' },
        { hex: '#0A1220', name: 'Natural Black' },
      ],
    },
    {
      name: 'Saffron Depth',
      season: 'Key accent',
      momentum: 'emerging',
      desc: 'Turmeric and harda dyes in their deepest expressions — from pale gold through to a near-ochre burnt warmth. These are not bright yellows; they are the colours of aged spice, of dried marigold, of autumn light on stone. Rich and warm without being festive. A palette that carries the associations of Indian ceremony but translates entirely to everyday dressing.',
      swatches: [
        { hex: '#F5D78E', name: 'Harda Gold' },
        { hex: '#E8A830', name: 'Turmeric' },
        { hex: '#C8720A', name: 'Burnt Saffron' },
        { hex: '#8B4A0A', name: 'Deep Spice' },
      ],
    },
    {
      name: 'Winter Forest',
      season: 'Rising accent',
      momentum: 'emerging',
      desc: 'Deep forest greens, dried herb and eucalyptus tones, lichen grey-greens. The botanical green of SS 2027 darkens and deepens for FW 2027. Achievable through pomegranate rind over-dyed with indigo, or through sustained myrobalan mordanting. The palette references the landscape of the Western Ghats and the forests of Northeast India in winter.',
      swatches: [
        { hex: '#8FB876', name: 'Eucalyptus' },
        { hex: '#4A7C4E', name: 'Forest Green' },
        { hex: '#2A4A2E', name: 'Deep Moss' },
        { hex: '#1A2E1A', name: 'Dried Herb' },
      ],
    },
    {
      name: 'Warm Charcoal',
      season: 'Perennial base',
      momentum: 'stable',
      desc: 'Tannin-dyed charcoals and natural greys — not the cold grey of synthetic dye but warm, slightly brown-inflected neutrals. These are the colours of aged cotton, of smoked wood, of ash. Walnut hull, myrobalan, and iron mordanting together produce a range of warm darks that work as a sophisticated neutral base across all other FW 2027 accents.',
      swatches: [
        { hex: '#D4C4A8', name: 'Warm Ash' },
        { hex: '#8A7A68', name: 'Tannin Grey' },
        { hex: '#4A3C30', name: 'Walnut' },
        { hex: '#1E1610', name: 'Iron Char' },
      ],
    },
  ];

  FW27.SILHOUETTES = [
    {
      name: 'Long-line Kurta Coat',
      momentum: 'surge',
      desc: 'The kurta extended to coat length — knee to floor — becomes the defining FW 2027 outerwear silhouette. Neither purely Western coat nor traditional kurta, it occupies a new category. Worn open over lighter layers or closed with a single tie. In handwoven wool or heavy khadi, it achieves the warmth of a coat with the drape of Indian dress. The most commercially significant silhouette shift of the season.',
      fabrics: ['Handwoven Wool', 'Heavy Khadi', 'Felted Cotton', 'Shawl-weight Pashmina'],
      brands: ['pero', 'samaaj', 'the-summer-house', 'the-loom-art'],
    },
    {
      name: 'Layered Shawl Drape',
      momentum: 'rising',
      desc: 'The shawl — India\'s oldest layering tool — returns as a designed garment rather than an afterthought. Structured enough to hold its drape, lightweight enough not to overwhelm. Worn over a fitted base layer or draped across a wide-leg silhouette. The most versatile piece in the FW 2027 wardrobe: it can be a top, a wrap, a scarf, or a jacket depending on the moment.',
      fabrics: ['Pashmina', 'Kani-woven Wool', 'Lightweight Cashmere', 'Handloom Cotton Shawl'],
      brands: ['studio-rigu', 'kartik-research', 'anavila', 'eleven-eleven'],
    },
    {
      name: 'Structured Wide Shoulder',
      momentum: 'emerging',
      desc: 'A natural-padded shoulder returns — not the power-dressing exaggeration of the 1980s but a clean structural line that comes from cloth construction rather than synthetic padding. South Asian tailoring traditions (particularly Lucknow and Lahore heritage cuts) provide the reference. Paired with relaxed-leg trousers or draped skirts.',
      fabrics: ['Structured Handloom', 'Wool Suiting', 'Natural Canvas', 'Heavy Cotton'],
      brands: ['raw-mango', 'the-loom-art', 'rastah', 'sifr'],
    },
    {
      name: 'Close-wrap Trouser',
      momentum: 'emerging',
      desc: 'The dhoti pant and churidar — Indian close-leg trouser forms — reinterpreted in heavier winter-weight fabrics. Neither tight nor wide: a precise taper that reads as contemporary tailoring to a global eye while being entirely South Asian in origin. The wrap waistband (no zip, no hook) is the signature construction detail.',
      fabrics: ['Wool Blend', 'Handloom Cotton', 'Natural Linen-Cotton', 'Heavy Khadi'],
      brands: ['pero', 'samaaj', 'rastah', 'sifr'],
    },
  ];

  FW27.CRAFTS = [
    {
      name: 'Kani Weave',
      region: 'Kashmir Valley',
      momentum: 'surge',
      desc: 'Kani weaving — the intricate tapestry technique of the Kashmir Valley, where individual wooden tojis (needles) interlace coloured threads in a process so complex a single shawl can take 18 months — is experiencing a surge of international attention. What was a specialist collector\'s item is now entering the vocabulary of global luxury fashion. The craft\'s combination of extreme slowness, irreplaceable hand skill, and visual complexity positions it perfectly for the post-logo luxury moment.',
      keyMaterials: ['Pashmina (Changthangi Goat)', 'Mulberry Silk (select)', 'Fine Merino'],
      brands: ['kartik-research', 'studio-rigu', 'hindostan-archive'],
    },
    {
      name: 'Wool Natural Dye',
      region: 'Rajasthan & Himachal Pradesh',
      momentum: 'rising',
      desc: 'Natural dyeing on wool — madder, indigo, pomegranate, walnut — is a practice distinct from cotton dyeing in both technique and result. Wool\'s protein fibre absorbs botanical dyes with a depth and warmth that cotton cannot match. The emerging wool natural-dye movement in Rajasthan and Himachal Pradesh is producing blankets, shawls, and woven accessories of extraordinary colour quality, now entering the clothing market.',
      keyMaterials: ['Local Wool', 'Madder Root', 'Natural Indigo Vat', 'Walnut Hull'],
      brands: ['iro-iro', 'the-disobedience', 'erode', 'kartik-research'],
    },
    {
      name: 'Phulkari Embroidery',
      region: 'Punjab',
      momentum: 'emerging',
      desc: 'The Punjabi phulkari tradition — dense surface embroidery in silk on cotton, covering the ground fabric entirely in geometric floral patterns — is being recontextualised for contemporary outerwear. The embroidery, originally worked on shawls and dupattas by women for household use, is now appearing on coats, jackets, and structured outerwear. The density of stitch means every piece is unique: no two phulkari works are identical.',
      keyMaterials: ['Floss Silk', 'Hand-spun Khaddar Ground', 'Cotton Canvas'],
      brands: ['pero', 'hindostan-archive', 'the-loom-art', 'okhai'],
    },
    {
      name: 'Bagh Print on Wool',
      region: 'Bagh, Madhya Pradesh',
      momentum: 'emerging',
      desc: 'Madhya Pradesh\'s Bagh block print — typically applied to cotton — is being extended to light wool and shawl-weight fabrics for the first time. The ferrous mud and pomegranate palette (characteristically earthy red-black) translates particularly well onto wool\'s slightly rough surface texture, creating a softer impression than the same print on cotton. Seasonal extension of an established craft tradition.',
      keyMaterials: ['Ferrous Mud Resist', 'Pomegranate Rind', 'Light Wool Ground'],
      brands: ['anokhi', 'johargram', 'serai', 'the-summer-house'],
    },
  ];

  // ── ACTIVE SEASON ──
  const isFW = state.forecastSeason === 'fw2027';
  const SEASON = isFW ? FW27 : SS27;
  const MACRO_TRENDS   = SEASON.MACRO_TRENDS;
  const COLOUR_STORIES = SEASON.COLOUR_STORIES;
  const SILHOUETTES    = SEASON.SILHOUETTES;
  const CRAFTS         = SEASON.CRAFTS;
  const seasonLabel    = isFW ? 'Fall / Winter 2027' : 'Spring / Summer 2027';
  const seasonCode     = isFW ? 'FW 2027' : 'SS 2027';
  const pubDate        = isFW ? 'FW 2027 · Published Oct 2026' : 'SS 2027 · Published May 2026';
  const sectionSuffix  = isFW ? 'FW 2027' : 'SS 2027';

  document.getElementById('forecast-content').innerHTML = `
    <!-- Hero -->
    <div style="background:var(--navy);color:#fff;padding:56px 0 48px;">
      <div class="container">
        <div style="display:flex;align-items:flex-end;justify-content:space-between;flex-wrap:wrap;gap:24px;">
          <div>
            <div style="font-size:0.68rem;letter-spacing:0.2em;text-transform:uppercase;color:rgba(255,255,255,0.45);margin-bottom:12px;">Clotho Forecast</div>
            <h1 style="font-size:clamp(2.2rem,5vw,3.8rem);font-weight:900;margin-bottom:10px;letter-spacing:-0.03em;">${seasonLabel}</h1>
            <p style="font-size:1.05rem;color:rgba(255,255,255,0.65);max-width:560px;line-height:1.6;">Indian fashion trend intelligence — macro narratives, colour direction, silhouettes, and craft techniques shaping the season. Brand-linked throughout.</p>
          </div>
          <div style="text-align:right;">
            <!-- Season toggle -->
            <div style="display:inline-flex;border:1px solid rgba(255,255,255,0.2);border-radius:8px;overflow:hidden;margin-bottom:16px;">
              <button onclick="switchForecastSeason('ss2027')"
                style="padding:9px 20px;font-family:var(--font);font-size:0.78rem;font-weight:700;border:none;cursor:pointer;letter-spacing:0.04em;transition:background 0.15s,color 0.15s;
                background:${!isFW?'rgba(255,255,255,0.15)':'transparent'};
                color:${!isFW?'#fff':'rgba(255,255,255,0.45)'};">SS 2027</button>
              <button onclick="switchForecastSeason('fw2027')"
                style="padding:9px 20px;font-family:var(--font);font-size:0.78rem;font-weight:700;border:none;cursor:pointer;letter-spacing:0.04em;transition:background 0.15s,color 0.15s;border-left:1px solid rgba(255,255,255,0.2);
                background:${isFW?'rgba(255,255,255,0.15)':'transparent'};
                color:${isFW?'#fff':'rgba(255,255,255,0.45)'};">FW 2027</button>
              <button onclick="switchForecastSeason('youth2526')"
                style="padding:9px 20px;font-family:var(--font);font-size:0.78rem;font-weight:700;border:none;cursor:pointer;letter-spacing:0.04em;border-left:1px solid rgba(255,255,255,0.2);background:transparent;color:rgba(255,255,255,0.45);">Youth 25/26</button>
            </div>
            <div style="font-size:0.72rem;color:rgba(255,255,255,0.4);margin-bottom:4px;">Report window</div>
            <div style="font-size:1rem;font-weight:700;color:rgba(255,255,255,0.8);">${pubDate}</div>
            <div style="margin-top:12px;display:flex;gap:8px;justify-content:flex-end;flex-wrap:wrap;">
              ${Object.entries(MOMENTUM).map(([k,v])=>`<span style="padding:3px 10px;background:rgba(255,255,255,0.08);border-radius:20px;font-size:0.66rem;color:rgba(255,255,255,0.55);font-weight:600;">${v.icon} ${v.label}</span>`).join('')}
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Nav anchors -->
    <div style="background:var(--surface);border-bottom:1px solid var(--border);position:sticky;top:0;z-index:10;">
      <div class="container">
        <div style="display:flex;gap:0;overflow-x:auto;">
          ${[
            ['macro','Macro Trends'],
            ['colour','Colour Stories'],
            ['silhouettes','Silhouettes & Fabrics'],
            ['craft','Craft & Technique'],
          ].map(([id,label])=>`
            <a href="#fc-${id}" style="padding:14px 20px;font-size:0.78rem;font-weight:700;color:var(--text-mid);text-decoration:none;border-bottom:2px solid transparent;white-space:nowrap;transition:color 0.15s,border-color 0.15s;"
              onmouseover="this.style.color='var(--navy)';this.style.borderBottomColor='var(--accent)'"
              onmouseout="this.style.color='var(--text-mid)';this.style.borderBottomColor='transparent'"
            >${label}</a>`).join('')}
        </div>
      </div>
    </div>

    <!-- MACRO TRENDS -->
    <div id="fc-macro" style="padding:60px 0;background:#fff;">
      <div class="container">
        <div style="margin-bottom:36px;">
          <div class="label mb-8">01 — Macro Trends</div>
          <h2 style="font-size:1.8rem;margin-bottom:10px;">Cultural forces shaping Indian fashion</h2>
          <p style="color:var(--text-mid);max-width:600px;line-height:1.6;">Four overarching narratives converging on the ${sectionSuffix} season. Each represents a shift in consumer values, not just aesthetic direction.</p>
        </div>
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(300px,1fr));gap:24px;">
          ${MACRO_TRENDS.map(t => `
          <div class="card" style="padding:28px;display:flex;flex-direction:column;gap:16px;">
            <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:12px;">
              <div>
                <h3 style="font-size:1.05rem;margin-bottom:4px;">${t.name}</h3>
                <div style="font-size:0.75rem;color:var(--text-light);">${t.subtitle}</div>
              </div>
              ${momentumTag(t.momentum)}
            </div>
            <p style="font-size:0.82rem;line-height:1.7;color:var(--text-mid);">${t.desc}</p>
            <div>
              <div style="font-size:0.68rem;font-weight:700;letter-spacing:0.1em;text-transform:uppercase;color:var(--text-light);margin-bottom:8px;">Market Signals</div>
              <ul style="padding-left:0;list-style:none;display:flex;flex-direction:column;gap:5px;">
                ${t.signals.map(s=>`<li style="font-size:0.76rem;color:var(--text-mid);display:flex;gap:6px;"><span style="color:var(--accent);flex-shrink:0;">—</span>${s}</li>`).join('')}
              </ul>
            </div>
            <div>
              <div style="font-size:0.68rem;font-weight:700;letter-spacing:0.1em;text-transform:uppercase;color:var(--text-light);margin-bottom:8px;">Index Brands</div>
              <div style="display:flex;flex-wrap:wrap;gap:6px;">${brandPills(t.brands)}</div>
            </div>
          </div>`).join('')}
        </div>
      </div>
    </div>

    <!-- COLOUR STORIES -->
    <div id="fc-colour" style="padding:60px 0;background:var(--bg);">
      <div class="container">
        <div style="margin-bottom:36px;">
          <div class="label mb-8">02 — Colour Stories</div>
          <h2 style="font-size:1.8rem;margin-bottom:10px;">Seasonal palette direction</h2>
          <p style="color:var(--text-mid);max-width:600px;line-height:1.6;">All palettes achievable through India's natural dye traditions. No synthetic references.</p>
        </div>
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(280px,1fr));gap:20px;">
          ${COLOUR_STORIES.map(story => `
          <div class="card" style="padding:24px;">
            <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:18px;">
              <div>
                <h3 style="font-size:0.95rem;margin-bottom:4px;">${story.name}</h3>
                <div style="font-size:0.72rem;color:var(--text-light);">${story.season}</div>
              </div>
              ${momentumTag(story.momentum)}
            </div>
            <div style="display:flex;gap:12px;justify-content:center;margin-bottom:18px;padding:16px;background:var(--surface);border-radius:8px;">
              ${story.swatches.map(s=>colourSwatch(s.hex,s.name)).join('')}
            </div>
            <p style="font-size:0.78rem;line-height:1.7;color:var(--text-mid);">${story.desc}</p>
          </div>`).join('')}
        </div>
      </div>
    </div>

    <!-- SILHOUETTES -->
    <div id="fc-silhouettes" style="padding:60px 0;background:#fff;">
      <div class="container">
        <div style="margin-bottom:36px;">
          <div class="label mb-8">03 — Silhouettes &amp; Fabrics</div>
          <h2 style="font-size:1.8rem;margin-bottom:10px;">Form and material direction</h2>
          <p style="color:var(--text-mid);max-width:600px;line-height:1.6;">Structural directions rooted in Indian dress traditions, reframed for contemporary contexts.</p>
        </div>
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(280px,1fr));gap:20px;">
          ${SILHOUETTES.map(s => `
          <div class="card" style="padding:24px;display:flex;flex-direction:column;gap:14px;">
            <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:8px;">
              <h3 style="font-size:0.95rem;">${s.name}</h3>
              ${momentumTag(s.momentum)}
            </div>
            <p style="font-size:0.78rem;line-height:1.7;color:var(--text-mid);">${s.desc}</p>
            <div>
              <div style="font-size:0.68rem;font-weight:700;letter-spacing:0.1em;text-transform:uppercase;color:var(--text-light);margin-bottom:7px;">Key Fabrics</div>
              <div style="display:flex;flex-wrap:wrap;gap:5px;">
                ${s.fabrics.map(f=>`<span style="padding:3px 9px;background:var(--surface);border:1px solid var(--border);border-radius:4px;font-size:0.7rem;color:var(--text-mid);">${f}</span>`).join('')}
              </div>
            </div>
            <div>
              <div style="font-size:0.68rem;font-weight:700;letter-spacing:0.1em;text-transform:uppercase;color:var(--text-light);margin-bottom:7px;">Index Brands</div>
              <div style="display:flex;flex-wrap:wrap;gap:6px;">${brandPills(s.brands)}</div>
            </div>
          </div>`).join('')}
        </div>
      </div>
    </div>

    <!-- CRAFT SPOTLIGHTS -->
    <div id="fc-craft" style="padding:60px 0;background:var(--bg);">
      <div class="container">
        <div style="margin-bottom:36px;">
          <div class="label mb-8">04 — Craft &amp; Technique</div>
          <h2 style="font-size:1.8rem;margin-bottom:10px;">Techniques gaining momentum</h2>
          <p style="color:var(--text-mid);max-width:600px;line-height:1.6;">Four craft traditions whose trajectory accelerates into ${sectionSuffix}. Regional specificity is their advantage.</p>
        </div>
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(300px,1fr));gap:24px;">
          ${CRAFTS.map(c => `
          <div class="card" style="padding:28px;display:flex;flex-direction:column;gap:16px;">
            <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:12px;">
              <div>
                <h3 style="font-size:1.05rem;margin-bottom:4px;">${c.name}</h3>
                <div style="font-size:0.72rem;color:var(--text-light);">${c.region}</div>
              </div>
              ${momentumTag(c.momentum)}
            </div>
            <p style="font-size:0.82rem;line-height:1.7;color:var(--text-mid);">${c.desc}</p>
            <div>
              <div style="font-size:0.68rem;font-weight:700;letter-spacing:0.1em;text-transform:uppercase;color:var(--text-light);margin-bottom:7px;">Core Materials</div>
              <div style="display:flex;flex-wrap:wrap;gap:5px;">
                ${c.keyMaterials.map(m=>`<span style="padding:3px 9px;background:var(--surface);border:1px solid var(--border);border-radius:4px;font-size:0.7rem;color:var(--text-mid);">${m}</span>`).join('')}
              </div>
            </div>
            <div>
              <div style="font-size:0.68rem;font-weight:700;letter-spacing:0.1em;text-transform:uppercase;color:var(--text-light);margin-bottom:7px;">Index Brands</div>
              <div style="display:flex;flex-wrap:wrap;gap:6px;">${brandPills(c.brands)}</div>
            </div>
          </div>`).join('')}
        </div>
      </div>
    </div>

    <!-- Footer note -->
    <div style="padding:40px 0;background:var(--surface);border-top:1px solid var(--border);">
      <div class="container">
        <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:16px;">
          <div>
            <div style="font-size:0.72rem;color:var(--text-light);max-width:520px;line-height:1.6;">Clotho Forecast is produced from primary brand research, artisan community reporting, and editorial analysis. Momentum indicators reflect observed trajectory at time of publication. All brand links connect to live profiles in the Clotho Index.</div>
          </div>
          <button class="btn btn-outline btn-sm" onclick="navigate('directory')">Browse Index Brands →</button>
        </div>
      </div>
    </div>
  `;
}

// ============================================================
// ABOUT PAGE
// ============================================================
function renderAbout() {
  const dims = [
    { label:'Materials & Sourcing', pts:25, desc:'Fibre composition is scored with a weighted blend calculation — organic hemp, linen, and GOTS cotton score highest; virgin synthetics score lowest. Textile source type rewards handspun and handwoven systems above industrial processes. Transparency depth — named clusters, specific regions, artisan groups — earns maximum traceability points.' },
    { label:'Techniques & Dyes',    pts:25, desc:'The most distinctive category in the Clotho system. Heritage craft techniques — Ajrakh, Kalamkari, hand block printing, Ikat, Jamdani, Kantha, Chikankari — are Tier A and receive the strongest weighting. Dyes are scored proportionally: natural and AZO-free systems rank highest. Artisan cluster depth, apprenticeships, and community engagement add further weight.' },
    { label:'Production',           pts:25, desc:'Made-to-order and one-of-a-kind production score highest; large batch systems score lowest. Energy source, team size, cutting and sewing structure, worker benefits, certified wages (Fair Trade, SA8000, WFTO), and geographic locality — the distance between fibre origin and studio — all contribute. Shorter, more regional supply chains score better.' },
    { label:'Circularity & Care',   pts:10, desc:'Lifetime repair programmes score highest; no repair support scores zero. Take-back and resale systems, fibre biodegradability (calculated proportionally from blend composition), longevity tools like mending kits and detailed care guides, and responsible or compostable packaging all contribute to this dimension.' },
    { label:'Social Impact & Community', pts:15, desc:'Pay model transparency is assessed — cooperative and profit-share models rank highest, undisclosed pay ranks zero. We verify income against living wage benchmarks, assess inclusion of women, marginalized communities, and intergenerational participation, evaluate community investment initiatives, and check for grievance and worker safeguard systems.' },
  ];

  const el = document.getElementById('about-scoring-breakdown');
  if(el) el.innerHTML = dims.map((d,i) => `
    <div style="display:grid;grid-template-columns:48px 1fr;gap:20px;padding:28px 0;border-bottom:${i<dims.length-1?'1px solid var(--border)':'none'};">
      <div style="font-size:1.4rem;font-weight:900;color:var(--text-light);font-variant-numeric:tabular-nums;letter-spacing:-0.02em;padding-top:2px;">${String(i+1).padStart(2,'0')}</div>
      <div>
        <div class="flex-between mb-8">
          <h3 style="font-size:1rem;">${d.label}</h3>
          <span class="tag tag-grey">${d.pts} pts</span>
        </div>
        <p class="fs-sm" style="line-height:1.7;">${d.desc}</p>
      </div>
    </div>`).join('');

  // Rating bands
  const bandsEl = document.getElementById('about-scoring-breakdown');
  if(bandsEl) {
    bandsEl.innerHTML += `
      <div style="margin-top:32px;">
        <div class="label mb-16">Rating Bands</div>
        <div style="display:grid;grid-template-columns:repeat(4,1fr);gap:12px;">
          ${[
            {range:'88–100',label:'Excellent',bg:'#B5541A',color:'#fff'},
            {range:'70–87', label:'Good',     bg:'#444',color:'#fff'},
            {range:'50–69', label:'Fair',     bg:'#e8e8e4',color:'#333'},
            {range:'0–49',  label:'Needs Improvement',bg:'#fee2e2',color:'#b91c1c'},
          ].map(b=>`
            <div style="background:${b.bg};border-radius:var(--radius-sm);padding:16px;text-align:center;">
              <div style="font-size:1.1rem;font-weight:800;color:${b.color};margin-bottom:4px;">${b.label}</div>
              <div style="font-size:0.72rem;font-weight:700;letter-spacing:0.08em;color:${b.color};opacity:0.6;">${b.range}</div>
            </div>`).join('')}
        </div>
      </div>`;
  }

  const steps = [
    { n:'01', title:'Public data scoring', desc:'Every brand on the Clotho Index is first rated using only publicly available information — what the brand publishes on its website, press coverage, certifications listed publicly, and observable supply chain claims. This is the baseline score anyone can see.' },
    { n:'02', title:'Brand verification', desc:'When a brand is ready, they can submit supporting documents and additional information directly to Clotho — certifications, audit reports, artisan cluster details, supply chain records, and any evidence not visible publicly.' },
    { n:'03', title:'Verified scoring', desc:'Once submitted, our team reviews all materials against our scoring framework and cross-references them with available third-party data. The score is updated to reflect the full picture, and the brand receives a Verified mark on their profile.' },
  ];

  const stepsEl = document.getElementById('about-process-steps');
  if(stepsEl) stepsEl.innerHTML = steps.map((s,i) => `
    <div style="display:flex;gap:24px;padding:24px 0;border-bottom:${i<steps.length-1?'1px solid var(--border)':'none'};">
      <div style="width:36px;height:36px;border-radius:50%;background:var(--navy);color:#fff;
        display:flex;align-items:center;justify-content:center;font-size:0.72rem;font-weight:800;
        flex-shrink:0;letter-spacing:0.05em;">${s.n}</div>
      <div>
        <h4 style="margin-bottom:6px;font-size:0.95rem;">${s.title}</h4>
        <p class="fs-sm">${s.desc}</p>
      </div>
    </div>`).join('');
}

// ============================================================
// ADMIN DASHBOARD
// ============================================================
function renderAdminDashboard() {
  const sidebarLinks = [
    { id:'overview',  icon:'◼',  label:'Overview' },
    { id:'review',    icon:'📋', label:'Review Queue' },
    { id:'brands',    icon:'🏷', label:'Brand Accounts' },
    { id:'scoring',   icon:'⚖',  label:'Scoring Rules' },
    { id:'analytics', icon:'📊', label:'Analytics' },
  ];
  document.getElementById('admin-sidebar').innerHTML = `
    <div style="padding:8px 12px 20px; border-bottom:1px solid rgba(255,255,255,0.1); margin-bottom:8px;">
      <div style="font-size:0.65rem;font-weight:700;letter-spacing:0.15em;color:rgba(255,255,255,0.35);text-transform:uppercase;margin-bottom:6px;">Admin</div>
      <div style="font-size:0.95rem;font-weight:800;color:#fff;">Clotho Index</div>
    </div>
    ${sidebarLinks.map(l => `
      <button class="sidebar-link ${state.adminSubpage===l.id?'active':''}" onclick="setAdminSubpage('${l.id}')">
        <span style="font-size:1rem;">${l.icon}</span> ${l.label}
      </button>`).join('')}`;
  setAdminSubpage(state.adminSubpage || 'overview');
}

function setAdminSubpage(sub) {
  state.adminSubpage = sub;
  const btns = document.querySelectorAll('#admin-sidebar .sidebar-link');
  btns.forEach(b => b.classList.remove('active'));
  const idx = ['overview','review','brands','scoring','analytics'].indexOf(sub);
  if(idx >= 0 && btns[idx]) btns[idx].classList.add('active');
  const main = document.getElementById('admin-main');
  if(sub === 'overview')  main.innerHTML = adminOverviewHTML();
  if(sub === 'review')    main.innerHTML = adminReviewHTML();
  if(sub === 'brands')    main.innerHTML = adminBrandsHTML();
  if(sub === 'scoring')   main.innerHTML = adminScoringHTML();
  if(sub === 'analytics') main.innerHTML = adminAnalyticsHTML();
}

function adminOverviewHTML() {
  const approved = BRANDS.filter(b=>b.status==='approved').length;
  const avgScore = Math.round(BRANDS.reduce((s,b)=>s+b.score,0)/BRANDS.length);
  return `
    <div class="mb-24">
      <div class="label mb-4">Admin Dashboard</div>
      <h2>Platform Overview</h2>
    </div>

    <div class="grid-4 mb-24">
      ${[
        {label:'Total Brands',    val: BRANDS.length,   delta:'+3 this week',       up:true},
        {label:'Live Passports',  val: approved,         delta:approved+' approved', up:true},
        {label:'Pending Review',  val: 2,                delta:'Needs attention',     up:false},
        {label:'Avg Score',       val: avgScore+'/100',  delta:'↑ 2pts from last qtr',up:true},
      ].map(s=>`
        <div class="stat-card">
          <div class="stat-value">${s.val}</div>
          <div class="stat-label">${s.label}</div>
          <div class="stat-delta ${s.up?'up':''}" style="font-size:0.75rem;">${s.delta}</div>
        </div>`).join('')}
    </div>

    <!-- Score distribution -->
    <div class="card card-pad mb-24">
      <div class="label mb-16">Score Distribution</div>
      <div style="display:flex; gap:8px; align-items:flex-end; height:160px; padding-bottom:24px;">
        ${[
          {range:'0–19',  count: BRANDS.filter(b=>b.score<20).length,  color:'#dc2626'},
          {range:'20–39', count: BRANDS.filter(b=>b.score>=20&&b.score<40).length, color:'#f97316'},
          {range:'40–59', count: BRANDS.filter(b=>b.score>=40&&b.score<60).length, color:'#d97706'},
          {range:'60–79', count: BRANDS.filter(b=>b.score>=60&&b.score<80).length, color:'#111111'},
          {range:'80–100',count: BRANDS.filter(b=>b.score>=80).length, color:'#16a34a'},
        ].map(bar=>`
          <div style="flex:1; display:flex; flex-direction:column; align-items:center; gap:6px; height:100%; justify-content:flex-end;">
            <span style="font-size:0.8rem; font-weight:800; color:var(--navy);">${bar.count}</span>
            <div style="width:100%; border-radius:6px 6px 0 0; background:${bar.color};
              height:${Math.max(bar.count*22,4)}px;"></div>
            <span style="font-size:0.65rem; font-weight:700; letter-spacing:0.06em; color:var(--text-light);">${bar.range}</span>
          </div>`).join('')}
      </div>
    </div>

    <!-- Recent activity -->
    <div class="card">
      <div style="padding:20px 24px; border-bottom:1px solid var(--border); display:flex; align-items:center; justify-content:space-between;">
        <div class="label">Recent Activity</div>
        <button class="btn btn-ghost btn-sm" onclick="setAdminSubpage('review')">View Review Queue →</button>
      </div>
      <div class="table-wrap">
        <table>
          <thead><tr><th>Brand</th><th>Action</th><th>Score</th><th>Status</th><th>Time</th></tr></thead>
          <tbody>
            ${[
              {brand:'Patagonia',     action:'Passport Updated',  score:88, status:'approved', time:'2h ago'},
              {brand:'New Earth Co.', action:'Passport Submitted', score:'—', status:'pending',  time:'5h ago'},
              {brand:'ThreadCraft',   action:'Account Created',    score:'—', status:'pending',  time:'1d ago'},
              {brand:'H&M',           action:'Score Recalculated', score:38, status:'approved', time:'2d ago'},
              {brand:'Nudie Jeans',   action:'Cert Uploaded',      score:86, status:'approved', time:'3d ago'},
            ].map(r=>`
              <tr>
                <td class="fw-700">${r.brand}</td>
                <td class="color-mid">${r.action}</td>
                <td>${r.score !== '—' ? `<span style="font-weight:800;color:${scoreRingColor(r.score)}">${r.score}</span>` : '—'}</td>
                <td><span class="tag ${r.status==='approved'?'tag-green':'tag-amber'}">${r.status==='approved'?'Live':'Pending'}</span></td>
                <td class="color-light fs-sm">${r.time}</td>
              </tr>`).join('')}
          </tbody>
        </table>
      </div>
    </div>`;
}

function adminReviewHTML() {
  const pending = [
    {id:'new-earth', name:'New Earth Co.', category:'Knitwear', submitted:'2 May 2026', completeness:78},
    {id:'threadcraft',name:'ThreadCraft',  category:'Basics',   submitted:'4 May 2026', completeness:91},
  ];
  return `
    <div class="flex-between mb-24">
      <div>
        <div class="label mb-4">Admin · Review</div>
        <h2>Passport Review Queue</h2>
      </div>
      <span class="tag tag-amber">⏳ ${pending.length} Pending</span>
    </div>

    <div style="display:flex; flex-direction:column; gap:16px; margin-bottom:40px;">
      ${pending.map(p=>`
        <div class="card card-pad">
          <div class="flex-between mb-16">
            <div>
              <h3 style="margin-bottom:4px;">${p.name}</h3>
              <div class="label">${p.category} · Submitted ${p.submitted}</div>
            </div>
            <span class="tag tag-amber">Awaiting Review</span>
          </div>
          <div class="mb-16">
            <div class="flex-between mb-6">
              <span class="fs-sm fw-700">Passport Completeness</span>
              <span class="fs-sm fw-700">${p.completeness}%</span>
            </div>
            <div class="progress-track"><div class="progress-fill ${progressColor(p.completeness)}" style="width:${p.completeness}%"></div></div>
          </div>
          <div style="display:flex; gap:10px; flex-wrap:wrap;">
            <button class="btn btn-success btn-sm" onclick="approveBrand('${p.id}','${p.name}')">✓ Approve & Publish</button>
            <button class="btn btn-outline btn-sm" onclick="showToast('Review notes saved for ${p.name}')">📝 Request Changes</button>
            <button class="btn btn-danger btn-sm" onclick="showToast('${p.name} rejected — brand notified')">✕ Reject</button>
          </div>
        </div>`).join('')}
    </div>

    <div class="card">
      <div style="padding:20px 24px; border-bottom:1px solid var(--border);">
        <div class="label">Recently Approved</div>
      </div>
      <div class="table-wrap">
        <table>
          <thead><tr><th>Brand</th><th>Category</th><th>Score</th><th>Approved By</th><th>Date</th></tr></thead>
          <tbody>
            ${BRANDS.filter(b=>b.status==='approved').slice(0,6).map(b=>`
              <tr>
                <td class="fw-700">${b.name}</td>
                <td>${b.category}</td>
                <td><span style="font-weight:800;color:${scoreRingColor(b.score)}">${b.score}</span></td>
                <td class="color-mid">Admin</td>
                <td class="color-light fs-sm">May 2026</td>
              </tr>`).join('')}
          </tbody>
        </table>
      </div>
    </div>`;
}

function approveBrand(id, name) {
  const brand = BRANDS.find(b => b.id === id);
  if(brand) brand.status = 'approved';
  showToast(`${name} approved and published ✓`);
  setAdminSubpage('review');
}

function adminBrandsHTML() {
  return `
    <div class="flex-between mb-24">
      <div>
        <div class="label mb-4">Admin · Brands</div>
        <h2>Brand Accounts</h2>
      </div>
      <div style="display:flex; gap:10px;">
        <input type="text" class="input" id="admin-brand-search" placeholder="Search brands…" style="width:200px;" oninput="filterAdminBrands()">
        <button class="btn btn-primary btn-sm" onclick="showToast('Invite sent to brand ✓')">+ Invite Brand</button>
      </div>
    </div>
    <div class="card">
      <div class="table-wrap">
        <table id="admin-brands-table">
          <thead><tr><th>Brand</th><th>Category</th><th>Country</th><th>Score</th><th>Status</th><th>Actions</th></tr></thead>
          <tbody>
            ${BRANDS.map(b=>`
              <tr>
                <td>
                  <div class="fw-700">${b.name}</div>
                  <div class="fs-xs color-light">${b.products.toLocaleString()} products</div>
                </td>
                <td>${b.category}</td>
                <td>${b.country}</td>
                <td><span style="font-weight:800;color:${scoreRingColor(b.score)}">${b.score}</span></td>
                <td><span class="tag ${b.status==='approved'?'tag-green':b.status==='pending'?'tag-amber':'tag-red'}">${b.status}</span></td>
                <td>
                  <div style="display:flex; gap:6px;">
                    <button class="btn btn-ghost btn-sm" onclick="navigate('brand','${b.id}')">View</button>
                    <button class="btn btn-outline btn-sm" onclick="showToast('Editing ${b.name}')">Edit</button>
                    <button class="btn btn-danger btn-sm" onclick="showToast('${b.name} suspended')">Suspend</button>
                  </div>
                </td>
              </tr>`).join('')}
          </tbody>
        </table>
      </div>
    </div>`;
}

function filterAdminBrands() {
  const q = document.getElementById('admin-brand-search')?.value.toLowerCase() || '';
  document.querySelectorAll('#admin-brands-table tbody tr').forEach(row => {
    row.style.display = row.textContent.toLowerCase().includes(q) ? '' : 'none';
  });
}

function adminScoringHTML() {
  const dims = [
    { key:'materials',       label:'Materials & Sourcing',         weight:25, desc:'Primary fibre blend (weighted avg, /15), textile source type (/5), transparency & traceability (/5).' },
    { key:'techniques_dyes', label:'Techniques & Dyes',            weight:25, desc:'Dyes proportional score (/7), craft technique tier weighting — Tier A heritage, B semi-hand, C industrial (/18).' },
    { key:'production',      label:'Production',                   weight:25, desc:'Scale (/6), energy source (/5), team size (/3), cut & sew structure (/3), worker benefits (/4), certifications (/2), locality (/2).' },
    { key:'circularity',     label:'Circularity & Care',           weight:10, desc:'Repair support (/3), take-back/resell (/2), biodegradability (/2), care & longevity (/2), packaging (/1).' },
    { key:'social',          label:'Social Impact & Community',    weight:15, desc:'Transparency & docs (/4), pay model (/3), income benchmark (/2), inclusion (/2), community support (/3), grievance systems (/1).' },
  ];
  return `
    <div class="flex-between mb-24">
      <div>
        <div class="label mb-4">Admin · Scoring</div>
        <h2>Scoring Rules</h2>
      </div>
      <button class="btn btn-primary" onclick="showToast('Scoring rules saved ✓')">Save Rules →</button>
    </div>

    <div class="card card-pad mb-20">
      <div class="label mb-12">Clotho Score Formula</div>
      <p class="fs-sm mb-16">The Clotho Score sums five independently calculated categories. Each category uses weighted proportional scoring internally — fiber blends, dye percentages, and biodegradability are all calculated proportionally before normalization. Vague claims cannot substitute for structured disclosure.</p>
      <div style="background:#111; border-radius:var(--radius-sm); padding:16px 20px; font-family:monospace; font-size:0.82rem; color:#d4d4d4; line-height:1.8;">
        score = materials(/25) + techniques_dyes(/25) + production(/25) + circularity(/10) + social(/15)<br>
        <span style="color:#888;">// Max total = 100</span><br>
        <span style="color:#888;">// 88–100 Excellent · 70–87 Good · 50–69 Fair · &lt;50 Needs Improvement</span>
      </div>
    </div>

    <div style="display:flex; flex-direction:column; gap:16px; margin-bottom:24px;">
      ${dims.map(d=>`
        <div class="card card-pad">
          <div class="flex gap-16" style="align-items:flex-start;">
            <span style="font-size:1.4rem;">${d.icon}</span>
            <div style="flex:1;">
              <div class="flex-between mb-6">
                <h3>${d.label}</h3>
                <div class="flex gap-8 align-center">
                  <span class="tag tag-navy">${d.weight}% weight</span>
                </div>
              </div>
              <p class="fs-sm mb-16">${d.desc}</p>
              <div class="field">
                <label>Weight (must total 100%)</label>
                <input type="range" min="0" max="50" value="${d.weight}" step="5"
                  style="width:100%; accent-color:var(--navy);"
                  oninput="this.previousElementSibling?.previousElementSibling && null; this.parentElement.querySelector('span') && (this.parentElement.querySelector('span').textContent=this.value+'%')">
              </div>
            </div>
          </div>
        </div>`).join('')}
    </div>

    <div class="card card-pad" style="background:var(--navy-faint);">
      <div class="label mb-12">Score Thresholds</div>
      <div class="grid-4" style="gap:12px;">
        ${[
          {label:'Excellent',color:'#16a34a',range:'80–100'},
          {label:'Good',     color:'#111111',range:'60–79'},
          {label:'Fair',     color:'#d97706',range:'40–59'},
          {label:'Poor',     color:'#dc2626',range:'0–39'},
        ].map(t=>`
          <div style="background:var(--surface); border-radius:var(--radius-sm); padding:16px; text-align:center;">
            <div style="font-size:1.1rem; font-weight:800; color:${t.color}; margin-bottom:4px;">${t.label}</div>
            <div class="label">${t.range}</div>
          </div>`).join('')}
      </div>
    </div>`;
}

function adminAnalyticsHTML() {
  const totalViews = BRANDS.reduce((s,b)=>s+b.views,0);
  const avgScore   = Math.round(BRANDS.reduce((s,b)=>s+b.score,0)/BRANDS.length);
  const topBrands  = [...BRANDS].sort((a,b)=>b.views-a.views).slice(0,5);
  return `
    <div class="mb-24">
      <div class="label mb-4">Admin · Analytics</div>
      <h2>Platform Analytics</h2>
    </div>

    <div class="grid-4 mb-24">
      ${[
        {label:'Total Passport Views',  val: totalViews.toLocaleString(),  delta:'↑ 18% year-to-date'},
        {label:'Brands Indexed',        val: BRANDS.length,                delta:BRANDS.filter(b=>b.status==='approved').length+' live'},
        {label:'Platform Avg Score',    val: avgScore+'/100',              delta:'↑ 3pts since Q1'},
        {label:'Certifications Filed',  val: BRANDS.reduce((s,b)=>s+b.certifications.length,0), delta:'Across all brands'},
      ].map(s=>`
        <div class="stat-card">
          <div class="stat-value">${s.val}</div>
          <div class="stat-label">${s.label}</div>
          <div class="stat-delta up" style="font-size:0.75rem;">${s.delta}</div>
        </div>`).join('')}
    </div>

    <div class="grid-2 mb-24" style="align-items:start;">
      <div class="card card-pad">
        <div class="label mb-16">Most Viewed Brands</div>
        <div style="display:flex; flex-direction:column; gap:14px;">
          ${topBrands.map((b,i)=>`
            <div>
              <div class="flex-between mb-4">
                <div class="flex gap-10">
                  <span style="font-size:0.8rem; font-weight:700; color:var(--text-light); width:16px;">${i+1}</span>
                  <span class="fs-sm fw-700">${b.name}</span>
                </div>
                <span class="fs-sm color-mid">${b.views.toLocaleString()}</span>
              </div>
              <div class="progress-track">
                <div class="progress-fill" style="width:${Math.round((b.views/topBrands[0].views)*100)}%"></div>
              </div>
            </div>`).join('')}
        </div>
      </div>

      <div class="card card-pad">
        <div class="label mb-16">Brands by Category</div>
        <div style="display:flex; flex-direction:column; gap:12px;">
          ${CATEGORIES_ALL.map(cat => {
            const count = BRANDS.filter(b=>b.category===cat).length;
            return count > 0 ? `
              <div class="flex-between">
                <span class="fs-sm fw-700">${cat}</span>
                <div class="flex gap-10 align-center">
                  <div style="width:100px; height:6px; background:var(--border); border-radius:99px; overflow:hidden;">
                    <div style="height:100%; background:var(--navy); border-radius:99px; width:${Math.round((count/BRANDS.length)*100)}%;"></div>
                  </div>
                  <span class="fs-xs color-mid" style="width:16px;">${count}</span>
                </div>
              </div>` : '';
          }).join('')}
        </div>
      </div>
    </div>

    <div class="card card-pad">
      <div class="label mb-16">Score Leaderboard</div>
      <div class="table-wrap">
        <table>
          <thead><tr><th>Rank</th><th>Brand</th><th>Category</th><th>Score</th><th>Views</th></tr></thead>
          <tbody>
            ${[...BRANDS].sort((a,b)=>b.score-a.score).map((b,i)=>`
              <tr>
                <td style="font-weight:800; color:${i<3?scoreRingColor(b.score):'var(--text-light)'};">#${i+1}</td>
                <td><button class="fw-700" style="background:none;border:none;cursor:pointer;color:var(--navy);font-family:var(--font);font-size:inherit;" onclick="navigate('brand','${b.id}')">${b.name}</button></td>
                <td class="color-mid">${b.category}</td>
                <td><span style="font-size:1.1rem;font-weight:800;color:${scoreRingColor(b.score)}">${b.score}</span></td>
                <td class="color-mid">${b.views.toLocaleString()}</td>
              </tr>`).join('')}
          </tbody>
        </table>
      </div>
    </div>`;
}

// ============================================================
// INIT
// ============================================================
function init() {
  renderHome();
  renderDirectory();
  renderAbout();
  updateNav();
}

// Close modal on overlay click
document.getElementById('login-modal').addEventListener('click', function(e) {
  if(e.target === this) closeLoginModal();
});



// ============================================================
// GLOBAL BINDINGS — inline handlers in templates resolve on window
// ============================================================
function goYouthForecast() {
  state.forecastSeason = 'youth2526';
  navigate('forecast');
}

function toggleMobileNav(btn) {
  const nav = document.getElementById('nav');
  const open = nav.classList.toggle('nav-open');
  if (btn) btn.setAttribute('aria-expanded', open ? 'true' : 'false');
}

// Close mobile menu whenever we navigate
const _origNavigate = navigate;

Object.assign(window, {
  goYouthForecast,
  toggleMobileNav,
  navigate: function (page, brandId) { document.getElementById('nav').classList.remove('nav-open'); return _origNavigate(page, brandId); },
  updateNav, showLoginModal, closeLoginModal, showRegisterPanel,
  doLogin, doRegister, logout, doHeroSearch, filterBrandsLive, setScoreFilter,
  renderDirectory, filterAdminBrands, approveBrand, savePassport,
  setAdminSubpage, setBrandSubpage, showPassportTab, showToast, submitKudos,
  switchForecastSeason,
});

init();
