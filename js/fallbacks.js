// Space Trader // Dark Dossier — Procedural SVG Fallbacks for unloaded art slots

const svgCache = new Map();

function svgToDataUri(svg) {
  return `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(svg.trim())}`;
}

function cached(key, builder) {
  if (svgCache.has(key)) return svgCache.get(key);
  const uri = svgToDataUri(builder());
  svgCache.set(key, uri);
  return uri;
}

function hashStr(str) {
  let h = 2166136261;
  const s = String(str || 'seed');
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

const RACE_PALETTES = {
  human: { bg1: '#152030', bg2: '#0b1018', skin: '#c89e84', accent: '#38bdf8', visor: '#7dd3fc' },
  synthome: { bg1: '#13262e', bg2: '#091116', skin: '#94a3b8', accent: '#22d3ee', visor: '#a5f3fc' },
  mental: { bg1: '#231634', bg2: '#0f0918', skin: '#b9a6d4', accent: '#c084fc', visor: '#f0abfc' },
  cyber: { bg1: '#2b131d', bg2: '#11080c', skin: '#8d99ae', accent: '#f43f5e', visor: '#fb7185' },
  physical: { bg1: '#2a1d12', bg2: '#120c07', skin: '#a9714b', accent: '#f59e0b', visor: '#fcd34d' }
};

export function getRedactedAvatarUrl(seed = 'node') {
  const h = hashStr(seed);
  return cached(`redacted:${h % 7}`, () => {
    const y1 = 44 + (h % 25);
    const y2 = 120 + (h % 35);
    return `
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 256 256">
  <defs>
    <linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#170d14"/>
      <stop offset="100%" stop-color="#07090e"/>
    </linearGradient>
  </defs>
  <rect width="256" height="256" fill="url(#g)"/>
  <g opacity="0.22" stroke="#f43f5e" stroke-width="1">
    <line x1="0" y1="32" x2="256" y2="32"/><line x1="0" y1="64" x2="256" y2="64"/>
    <line x1="0" y1="96" x2="256" y2="96"/><line x1="0" y1="128" x2="256" y2="128"/>
    <line x1="0" y1="160" x2="256" y2="160"/><line x1="0" y1="192" x2="256" y2="192"/>
  </g>
  <path d="M56 248 C56 184 86 168 128 168 C170 168 200 184 200 248 Z" fill="#1e1b26" stroke="#f43f5e" stroke-opacity="0.45" stroke-width="2"/>
  <circle cx="128" cy="106" r="44" fill="#1a1722" stroke="#f43f5e" stroke-opacity="0.5" stroke-width="2"/>
  <rect x="24" y="${y1}" width="208" height="14" fill="#f43f5e" opacity="0.35"/>
  <rect x="40" y="${y2}" width="176" height="18" fill="#090a0f" stroke="#f43f5e" stroke-width="1.5"/>
  <text x="128" y="${y2 + 13}" text-anchor="middle" font-family="monospace" font-size="11" font-weight="bold" fill="#fb7185" letter-spacing="2">REDACTED</text>
  <path d="M18 18 L44 18 M18 18 L18 44 M238 18 L212 18 M238 18 L238 44 M18 238 L44 238 M18 238 L18 212 M238 238 L212 238 M238 238 L238 212" stroke="#f43f5e" stroke-width="3" fill="none"/>
</svg>`;
  });
}

export function getPortraitUrl(raceId = 'human', seed = 'npc', customUrl = '') {
  if (customUrl) return customUrl;
  const pal = RACE_PALETTES[raceId] || RACE_PALETTES.human;
  const h = hashStr(`${raceId}:${seed}`);
  const variant = h % 4;
  return cached(`portrait:${raceId}:${variant}`, () => {
    const collar = variant % 2 === 0
      ? `<path d="M44 256 L66 176 L104 166 L128 194 L152 166 L190 176 L212 256 Z" fill="#151b26" stroke="${pal.accent}" stroke-width="2"/>`
      : `<path d="M52 256 C56 184 82 166 128 166 C174 166 200 184 204 256 Z" fill="#18202c" stroke="${pal.accent}" stroke-width="2"/>`;

    let feature = '';
    if (raceId === 'synthome') {
      feature = `<rect x="88" y="88" width="80" height="16" rx="4" fill="#09131c" stroke="${pal.visor}" stroke-width="2"/>
                 <line x1="98" y1="96" x2="158" y2="96" stroke="${pal.visor}" stroke-width="3"/>`;
    } else if (raceId === 'cyber') {
      feature = `<path d="M84 94 L118 94 L118 110 L84 110 Z" fill="${pal.visor}" opacity="0.85"/>
                 <circle cx="152" cy="100" r="8" fill="#0b0f17" stroke="${pal.visor}" stroke-width="2.5"/>
                 <path d="M164 118 L184 134 L184 162" stroke="${pal.accent}" stroke-width="2.5" fill="none"/>`;
    } else if (raceId === 'mental') {
      feature = `<circle cx="128" cy="64" r="7" fill="${pal.visor}"/>
                 <circle cx="128" cy="64" r="16" fill="none" stroke="${pal.accent}" stroke-opacity="0.6" stroke-width="1.5"/>
                 <ellipse cx="108" cy="102" rx="9" ry="5" fill="${pal.visor}"/>
                 <ellipse cx="148" cy="102" rx="9" ry="5" fill="${pal.visor}"/>`;
    } else if (raceId === 'physical') {
      feature = `<path d="M84 86 L116 94 M172 86 L140 94" stroke="#111" stroke-width="5" stroke-linecap="round"/>
                 <rect x="96" y="128" width="64" height="10" rx="2" fill="#2a1e17" stroke="${pal.accent}" stroke-width="1.5"/>
                 <path d="M80 78 L92 52 L164 52 L176 78" fill="none" stroke="${pal.accent}" stroke-width="2.5"/>`;
    } else {
      feature = `<circle cx="108" cy="100" r="5" fill="#0e141f"/><circle cx="148" cy="100" r="5" fill="#0e141f"/>
                 <path d="M112 128 Q128 134 144 126" stroke="#472d24" stroke-width="3" fill="none"/>
                 <path d="M82 88 C82 48 174 48 174 88" fill="#1e293b" stroke="${pal.accent}" stroke-width="1.5"/>`;
    }

    return `
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 256 256">
  <defs>
    <radialGradient id="bg" cx="50%" cy="35%" r="70%">
      <stop offset="0%" stop-color="${pal.bg1}"/>
      <stop offset="100%" stop-color="${pal.bg2}"/>
    </radialGradient>
  </defs>
  <rect width="256" height="256" fill="url(#bg)"/>
  <circle cx="128" cy="104" r="76" fill="${pal.accent}" opacity="0.08"/>
  <g stroke="${pal.accent}" stroke-opacity="0.18" stroke-width="1">
    <line x1="16" y1="224" x2="240" y2="224"/><line x1="16" y1="32" x2="240" y2="32"/>
  </g>
  ${collar}
  <rect x="112" y="138" width="32" height="34" rx="8" fill="${pal.skin}" opacity="0.9"/>
  <path d="M84 96 C84 62 172 62 172 96 L168 132 C164 150 146 156 128 156 C110 156 92 150 88 132 Z" fill="${pal.skin}" stroke="#090d14" stroke-width="2.5"/>
  ${feature}
  <text x="20" y="24" font-family="monospace" font-size="11" fill="${pal.accent}" opacity="0.8">${raceId.toUpperCase()} // 0${variant + 1}</text>
</svg>`;
  });
}

const CAT_COLORS = {
  raw: '#f59e0b',
  semifinished: '#94a3b8',
  chemicals: '#10b981',
  electronics: '#38bdf8',
  pharma: '#34d399',
  food: '#eab308',
  animals: '#fb923c',
  machinery: '#60a5fa',
  gems: '#a78bfa',
  antiques: '#fbbf24',
  ai_legal: '#22d3ee',
  narco: '#f43f5e',
  entheogens: '#e879f9',
  slaves: '#ef4444',
  ai_banned: '#fb7185',
  hackware: '#f97316'
};

export function getItemIconUrl(categoryId = 'raw', itemId = 'item', customUrl = '', illegal = false) {
  if (customUrl) return customUrl;
  const col = CAT_COLORS[categoryId] || '#38bdf8';
  const h = hashStr(`${categoryId}:${itemId}`);
  const tag = (categoryId || 'ITEM').slice(0, 4).toUpperCase();
  return cached(`item:${categoryId}:${h % 5}:${illegal ? 1 : 0}`, () => {
    let glyph = '';
    switch (categoryId) {
      case 'raw':
        glyph = `<polygon points="128,48 188,88 172,172 84,172 68,88" fill="${col}" fill-opacity="0.22" stroke="${col}" stroke-width="4"/>`;
        break;
      case 'electronics':
      case 'ai_legal':
      case 'ai_banned':
      case 'hackware':
        glyph = `<rect x="74" y="74" width="108" height="108" rx="12" fill="${col}" fill-opacity="0.16" stroke="${col}" stroke-width="4"/>
                 <circle cx="128" cy="128" r="24" fill="none" stroke="${col}" stroke-width="3"/>
                 <path d="M128 48 V74 M128 182 V208 M48 128 H74 M182 128 H208 M96 48 V74 M160 48 V74 M96 182 V208 M160 182 V208" stroke="${col}" stroke-width="3"/>`;
        break;
      case 'chemicals':
      case 'pharma':
      case 'narco':
      case 'entheogens':
        glyph = `<path d="M106 54 H150 V94 L184 178 C188 188 180 198 168 198 H88 C76 198 68 188 72 178 L106 94 Z" fill="${col}" fill-opacity="0.2" stroke="${col}" stroke-width="4"/>
                 <line x1="88" y1="152" x2="168" y2="152" stroke="${col}" stroke-width="3"/>`;
        break;
      case 'gems':
      case 'antiques':
        glyph = `<polygon points="128,46 188,104 128,204 68,104" fill="${col}" fill-opacity="0.22" stroke="${col}" stroke-width="4"/>
                 <polyline points="68,104 188,104" stroke="${col}" stroke-width="2.5"/>`;
        break;
      default:
        glyph = `<rect x="64" y="74" width="128" height="108" rx="10" fill="${col}" fill-opacity="0.18" stroke="${col}" stroke-width="4"/>
                 <line x1="64" y1="108" x2="192" y2="108" stroke="${col}" stroke-width="3"/>
                 <circle cx="128" cy="144" r="16" fill="none" stroke="${col}" stroke-width="3"/>`;
    }
    const badge = illegal
      ? `<rect x="156" y="18" width="82" height="22" rx="4" fill="#7f1d1d" stroke="#f43f5e" stroke-width="1.5"/>
         <text x="197" y="33" text-anchor="middle" font-family="monospace" font-size="11" font-weight="bold" fill="#fecdd3">ILLICIT</text>`
      : '';
    return `
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 256 256">
  <rect width="256" height="256" fill="#0b1019"/>
  <rect x="10" y="10" width="236" height="236" rx="12" fill="none" stroke="${col}" stroke-opacity="0.35" stroke-width="2"/>
  ${glyph}
  ${badge}
  <text x="22" y="232" font-family="monospace" font-size="14" font-weight="bold" fill="${col}">${tag}</text>
</svg>`;
  });
}

export function getSystemBgUrl(systemId = 'directorate', customUrl = '', accent = '#38bdf8') {
  if (customUrl) return customUrl;
  return cached(`sys:${systemId}:${accent}`, () => `
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 360">
  <defs>
    <linearGradient id="sg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#090d16"/>
      <stop offset="55%" stop-color="#111927"/>
      <stop offset="100%" stop-color="#070a10"/>
    </linearGradient>
    <radialGradient id="orb" cx="72%" cy="32%" r="48%">
      <stop offset="0%" stop-color="${accent}" stop-opacity="0.38"/>
      <stop offset="100%" stop-color="${accent}" stop-opacity="0"/>
    </radialGradient>
  </defs>
  <rect width="640" height="360" fill="url(#sg)"/>
  <rect width="640" height="360" fill="url(#orb)"/>
  <circle cx="465" cy="115" r="78" fill="none" stroke="${accent}" stroke-opacity="0.35" stroke-width="2"/>
  <ellipse cx="465" cy="115" rx="135" ry="26" transform="rotate(-14 465 115)" fill="none" stroke="${accent}" stroke-opacity="0.45" stroke-width="1.5"/>
  <g stroke="${accent}" stroke-opacity="0.16" stroke-width="1">
    <path d="M0 280 L180 280 L220 240 L640 240"/>
    <path d="M0 315 L240 315 L280 275 L640 275"/>
  </g>
  <text x="28" y="330" font-family="monospace" font-size="16" font-weight="bold" fill="${accent}" opacity="0.55" letter-spacing="3">${String(systemId).toUpperCase()}</text>
</svg>`);
}

export function getGuildEmblemUrl(guildId = 'guild', customUrl = '', accent = '#f59e0b') {
  if (customUrl) return customUrl;
  const h = hashStr(guildId);
  const mode = h % 3;
  return cached(`guild:${guildId}:${accent}`, () => {
    const inner = mode === 0
      ? `<polygon points="128,44 192,128 128,212 64,128" fill="${accent}" fill-opacity="0.22" stroke="${accent}" stroke-width="5"/>`
      : mode === 1
        ? `<circle cx="128" cy="128" r="68" fill="${accent}" fill-opacity="0.16" stroke="${accent}" stroke-width="5"/>
           <polygon points="128,74 174,162 82,162" fill="none" stroke="${accent}" stroke-width="4"/>`
        : `<path d="M62 62 H194 V142 C194 186 128 214 128 214 C128 214 62 186 62 142 Z" fill="${accent}" fill-opacity="0.18" stroke="${accent}" stroke-width="5"/>`;
    return `
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 256 256">
  <rect width="256" height="256" rx="24" fill="#0d131d"/>
  ${inner}
  <circle cx="128" cy="128" r="14" fill="${accent}"/>
</svg>`;
  });
}

export function getAssetImgUrl(kind = 'estate', assetId = 'asset', customUrl = '', accent = '#f59e0b') {
  if (customUrl) return customUrl;
  return cached(`asset:${kind}:${assetId}:${accent}`, () => {
    let art = '';
    if (kind === 'yacht') {
      art = `<polygon points="90,210 530,150 470,226 140,242" fill="${accent}" fill-opacity="0.25" stroke="${accent}" stroke-width="4"/>
             <polygon points="210,165 390,132 430,162 240,185" fill="#1e293b" stroke="#e2e8f0" stroke-width="2.5"/>
             <line x1="40" y1="216" x2="135" y2="216" stroke="#38bdf8" stroke-width="4"/>
             <line x1="65" y1="228" x2="150" y2="228" stroke="${accent}" stroke-width="3"/>`;
    } else if (kind === 'estate') {
      art = `<polygon points="150,290 210,110 290,110 340,290" fill="#172030" stroke="${accent}" stroke-width="3.5"/>
             <polygon points="310,290 360,72 450,72 495,290" fill="#1e293b" stroke="${accent}" stroke-width="3.5"/>
             <circle cx="405" cy="135" r="24" fill="${accent}" fill-opacity="0.3" stroke="${accent}" stroke-width="2"/>`;
    } else {
      art = `<circle cx="320" cy="175" r="76" fill="${accent}" fill-opacity="0.16" stroke="${accent}" stroke-width="4"/>
             <path d="M286 175 H354 M320 141 V209" stroke="${accent}" stroke-width="8" stroke-linecap="round"/>`;
    }
    return `
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 360">
  <defs>
    <linearGradient id="ag" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#101827"/>
      <stop offset="100%" stop-color="#070b12"/>
    </linearGradient>
  </defs>
  <rect width="640" height="360" fill="url(#ag)"/>
  <circle cx="140" cy="90" r="140" fill="${accent}" opacity="0.08"/>
  ${art}
  <text x="24" y="334" font-family="monospace" font-size="14" font-weight="bold" fill="${accent}" opacity="0.75">${kind.toUpperCase()} // ${String(assetId).toUpperCase()}</text>
</svg>`;
  });
}

export function getBackingUrl(kind = 'default', customUrl = '') {
  if (customUrl) return customUrl;
  return '';
}