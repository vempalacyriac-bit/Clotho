// ============================================================
// CLOTHO INDEX — YOUTH TREND STORIES
// Summarised from: VisioNxt (NIFT), "Prana Yuva — Envisioning
// Young India 25/26", Vol 2, Issue 2. All story text below is
// paraphrased editorial summary; palettes and indices are data
// points from the report. Full credit: VisioNxt Insights Lab,
// NIFT Chennai — www.visionxt.in
// ============================================================

export const YOUTH_REPORT = {
  title: 'Envisioning Young India 25/26',
  source: 'VisioNxt · NIFT — Prana Yuva, Vol 2 Issue 2',
  sourceUrl: 'https://www.visionxt.in',
  method: 'DeepVision AI model trained on 370,000+ data points, with 850+ trained trendspotters across 19 Indian locations. 130+ product categories, India-specific fashion taxonomy.',
  macroSignals: [
    { label: 'Colour', note: 'Reds rising steadily since 2023; blue and black consistently strong; greens spike intermittently.' },
    { label: 'Fit', note: 'Relaxed fits lead all years and keep rising in 2025; regular fits decline; fitted niches return.' },
    { label: 'Necklines', note: 'Collared necklines hold sustained interest; décolleté necklines trend upward with younger wearers.' },
  ],
};

export const YOUTH_THEMES = [
  {
    id: 'neo-node',
    name: 'Neo Node',
    number: '01',
    essence: 'Belonging is now chosen, not inherited. Youth gather around purpose and values — hybrid spaces where play, productivity, connection and wellbeing coexist.',
    palette: ['#A5C8CC', '#B8BDBA', '#74AA5E', '#FFD2CE', '#873C40', '#FBF6E6', '#7F6F6C'],
    stories: [
      {
        name: 'Gu(i)lded',
        keywords: ['Community', 'Activity', 'Purpose-driven'],
        segment: 'Athleisure · 21–29',
        ageIndex: 'Strongest with 15–20 (index 18)',
        direction: 'Co-creation and communal energy translated into movement-first dressing: knits, jerseys and moisture-wicking fabrics; stripes, checks and colour-blocking with quiet typographic accents. Sporty silhouettes that stay relevant off the field.',
        signals: ['Comfortable silhouettes (16)', 'Minimal prints (15)', 'Bright accents (12)', 'Panelled construction (15)'],
        citedBrands: ['CAVA Athleisure', 'Startup Mahakumbh', 'Golden Frog Inn'],
        indexBrands: ['no-nasties', 'brown-boy', 'okhai'],
      },
      {
        name: 'Soft Refuge',
        keywords: ['Inclusion', 'Psychological equilibrium', 'Resilience'],
        segment: 'Elevated lounge · 18–28',
        ageIndex: 'Powder tones lead (index 16)',
        direction: 'Vulnerability as social glue. Oversized, comfort-led silhouettes with edgier pattern drafting, unexpected trims and subtle palettes — garments as quiet statements of allegiance and support.',
        signals: ['Powder tones (16)', 'Oversized comfort', 'Unconventional accents', 'Pattern mixing, subtle palette'],
        citedBrands: ['Westside', 'Code Brwn'],
        indexBrands: ['the-summer-house', 'buna', 'chola-the-label'],
      },
    ],
  },
  {
    id: 'tech-tatva',
    name: 'Tech Tatva',
    number: '02',
    essence: 'Negotiating the machine: awe at technology\'s reach on one side, a rebellion defending privacy and inner life on the other.',
    palette: ['#4557A1', '#745666', '#868686', '#EA5736', '#08152C', '#EE1A39', '#8E5C88'],
    stories: [
      {
        name: 'Digital Prosthetics',
        keywords: ['Innovation', 'Tech allure', 'Unfettered curiosity'],
        segment: 'Experimental street · 15–25',
        ageIndex: 'Innovative textiles (index 18)',
        direction: 'Physical and digital collapse into one continuum: architectural silhouettes with ethereal drapes; lenticular surfaces, pearlescent vinyls, chameleon satins; circuit-inspired embroidery, spectral gradients and pixel fragmentation.',
        signals: ['Innovative textiles (18)', 'Structured silhouettes (17)', 'Metallic accents (13)', 'Surreal metallics in print'],
        citedBrands: ['Bloni', 'Outbreak Lab'],
        indexBrands: ['rkive-city', 'doodlage', 'rastah'],
      },
      {
        name: 'https://human:/?',
        keywords: ['Tech rebellion', 'Skeptic', 'Anti-surveillance'],
        segment: 'Occasion wear · 25–29',
        ageIndex: 'Soft drapes (index 17)',
        direction: 'Privacy as a design brief. Simple silhouettes counterbalanced by bold, hyperbolic typography; graphics referencing data voyeurism and surveillance; deliberately flat prints across stitched garments for controlled anonymity.',
        signals: ['Soft drapes (17)', 'Typographic gradients', 'Flat placement prints', 'Loud prints niche (6)'],
        citedBrands: ['Almost Gods'],
        indexBrands: ['rastah', 'doh-tak-keh', 'sifr'],
      },
    ],
  },
  {
    id: 'sukh-2',
    name: 'Sukh 2.0',
    number: '03',
    essence: 'Happiness reconfigured: contentment through surrender, not striving — the absurd, the unplanned and the purposefully purposeless.',
    palette: ['#950B11', '#027B7E', '#E9C424', '#6F725A', '#E18202', '#D0C7AE', '#2C2625'],
    stories: [
      {
        name: 'Thoughtless Thigmajigs',
        keywords: ['Absurdism', 'Social liberation', 'Cringe-core'],
        segment: 'Experimental street · 15–25',
        ageIndex: 'Strongest with 15–20 (index 19)',
        direction: 'The absurd made everyday. Deceptively simple garments as canvases for loud, convention-defying prints; trompe l\'oeil, pattern mixing and mixed media; hyper-individual accents and niche allegiances worn openly.',
        signals: ['Contrasting colours (20)', 'Quirky accents (17)', 'Surreal elements (14)', 'Bold prints (10)'],
        citedBrands: ['Doh Tak Keh', 'Huemn', 'Khanijo', 'Jaywalking'],
        indexBrands: ['doh-tak-keh', 'garuda'],
      },
      {
        name: 'Bachpan Brigade',
        keywords: ['Innocence', 'Inner-child consumerism', 'Unadulterated joy'],
        segment: 'Playful street · 15–29',
        ageIndex: 'Vibrant palette leads',
        direction: 'Fashion becomes toy, toy becomes fashion: wearable collectibles, charms, beads and trinkets; pastel palettes, glossy finishes and squishy textures; childlike motifs with strange, subversive twists.',
        signals: ['Vibrant palette', 'Oversized accents', 'Distorted proportions', 'Surreal detailing'],
        citedBrands: ['Doodlage Play Staples', 'Daily Objects', 'Darwaza'],
        indexBrands: ['doodlage', 'ka-sha', 'the-jodi-life'],
      },
    ],
  },
  {
    id: 'ctrl-alt-soul',
    name: 'Ctrl + Alt. Soul',
    number: '04',
    essence: 'Meaning sought through sincerity, not inherited dogma. Spiritual renewal on one path; folded time and nowstalgia on the other.',
    palette: ['#CB7999', '#C2B2D3', '#33617E', '#63B28C', '#FF6E62', '#FFFFF7', '#FFFDD5'],
    stories: [
      {
        name: 'Mystic Call',
        keywords: ['Alternative spiritualism', 'Conscious', 'Neo reclamation'],
        segment: 'Resort casual · 15–29',
        ageIndex: 'Earthy palettes (index 16)',
        direction: 'Modern mystic minimalism: fluid, cocooning, adaptable silhouettes; draped layers, asymmetric hems and modular garments; self-patterned florals and organic fabrics in soft-focus hues — prints like meditative waveforms.',
        signals: ['Retro aesthetics (17)', 'Earthy palettes (16)', 'Breathable fabrics (15)', 'Resist & block prints'],
        citedBrands: ['Eka Co', 'Nico Journal'],
        indexBrands: ['anavila', 'injiri', 'eleven-eleven', 'upasana'],
      },
      {
        name: '2000s Mixtape',
        keywords: ['Desi Y2K', 'New-age tradition', 'Aesthetic fusion'],
        segment: 'Everyday wear · 18–28',
        ageIndex: 'Strongest with 15–20 (index 19)',
        direction: 'Nowstalgia via thrift: Y2K glamour re-read through desi pop culture. Sheer shimmery fabrics, sequined tops, low-rise and layered styling — fused with block-printed polos, Kalamkari halters, hand-dyed carpenter cuts and Kolhapuri mules.',
        signals: ['Thrift-led revival', 'Block print × Y2K fusion', 'South Asian surface embellishment', 'Print-dominated looks (8)'],
        citedBrands: ['Gully Labs', 'Maachis', 'Back Alley Bodega'],
        indexBrands: ['nambi-kai', 'anokhi', 'hindostan-archive', 'rkive-city'],
      },
    ],
  },
];
