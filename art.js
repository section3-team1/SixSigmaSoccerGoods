// Product illustrations drawn in SVG (original art, no image files needed).
let uid = 0;

const ball = (x, y, r, accent) => {
  const id = 'bc' + uid++;
  const pent = (cx, cy, rr, rot) => Array.from({ length: 5 }, (_, i) => {
    const a = ((rot + i * 72) * Math.PI) / 180;
    return `${(cx + rr * Math.cos(a)).toFixed(1)},${(cy + rr * Math.sin(a)).toFixed(1)}`;
  }).join(' ');
  const outer = Array.from({ length: 5 }, (_, i) => {
    const a = ((-90 + 36 + i * 72) * Math.PI) / 180;
    const cx = x + r * 0.86 * Math.cos(a), cy = y + r * 0.86 * Math.sin(a);
    return `<polygon points="${pent(cx, cy, r * 0.26, -90 + 36 + i * 72)}" fill="${accent}"/>`;
  }).join('');
  const seams = Array.from({ length: 5 }, (_, i) => {
    const a = ((-90 + i * 72) * Math.PI) / 180;
    return `<line x1="${x + r * 0.3 * Math.cos(a)}" y1="${y + r * 0.3 * Math.sin(a)}" x2="${x + r * 0.62 * Math.cos(a)}" y2="${y + r * 0.62 * Math.sin(a)}"/>`;
  }).join('');
  return `<defs><clipPath id="${id}"><circle cx="${x}" cy="${y}" r="${r}"/></clipPath></defs>
    <ellipse cx="${x}" cy="${y + r + 4}" rx="${r * 0.8}" ry="${r * 0.12}" fill="#0f172a" opacity=".12"/>
    <circle cx="${x}" cy="${y}" r="${r}" fill="#fff" stroke="#cbd5e1" stroke-width="1.5"/>
    <g clip-path="url(#${id})">${outer}<g stroke="#94a3b8" stroke-width="1.3">${seams}</g></g>
    <polygon points="${pent(x, y, r * 0.3, -90)}" fill="${accent}"/>
    <circle cx="${x - r * 0.35}" cy="${y - r * 0.4}" r="${r * 0.18}" fill="#fff" opacity=".55"/>`;
};

const glove = (c, palm, trim) => `
  <ellipse cx="100" cy="146" rx="42" ry="5" fill="#0f172a" opacity=".1"/>
  <rect x="74" y="110" width="52" height="32" rx="6" fill="${trim}"/>
  <rect x="74" y="122" width="52" height="6" fill="#fff" opacity=".35"/>
  <rect x="68" y="62" width="64" height="56" rx="16" fill="${c}"/>
  ${[0, 1, 2, 3].map((i) => `<rect x="${70 + i * 15.5}" y="${20 + Math.abs(1.5 - i) * 7}" width="14" height="58" rx="7" fill="${c}"/>
    <rect x="${72.5 + i * 15.5}" y="${24 + Math.abs(1.5 - i) * 7}" width="9" height="28" rx="4.5" fill="${palm}" opacity=".9"/>`).join('')}
  <rect x="44" y="70" width="16" height="44" rx="8" fill="${c}" transform="rotate(-32 52 92)"/>
  <rect x="78" y="80" width="44" height="26" rx="10" fill="${palm}" opacity=".9"/>`;

const jersey = (c, trim, num, padded) => `
  <ellipse cx="100" cy="148" rx="48" ry="5" fill="#0f172a" opacity=".1"/>
  <path d="M74 22 L88 16 Q100 28 112 16 L126 22 L158 44 L146 66 L130 56 L130 142 L70 142 L70 56 L54 66 L42 44 Z"
    fill="${c}" stroke="${c === '#f8fafc' ? '#cbd5e1' : 'none'}" stroke-width="1.5"/>
  <path d="M88 16 Q100 28 112 16" fill="none" stroke="${trim}" stroke-width="5"/>
  <path d="M42 44 L54 66 M158 44 L146 66" stroke="${trim}" stroke-width="5"/>
  ${padded ? `<rect x="46" y="40" width="10" height="16" rx="4" fill="${trim}" opacity=".5" transform="rotate(-36 51 48)"/>
    <rect x="144" y="40" width="10" height="16" rx="4" fill="${trim}" opacity=".5" transform="rotate(36 149 48)"/>` : ''}
  ${num ? `<text x="100" y="112" text-anchor="middle" font-family="Inter,Arial,sans-serif" font-weight="800" font-size="46" fill="${trim}">${num}</text>
    <circle cx="116" cy="44" r="7" fill="${trim}" opacity=".9"/>` : `<circle cx="116" cy="44" r="7" fill="${trim}" opacity=".35"/>`}`;

const cleat = (c, accent, studs, s = 1, dx = 0, dy = 0) => `<g transform="translate(${dx} ${dy}) scale(${s})">
  <ellipse cx="100" cy="132" rx="70" ry="5" fill="#0f172a" opacity=".1"/>
  <path d="M28 112 Q30 84 56 80 L92 58 Q110 50 120 66 L128 80 Q164 84 172 106 L172 116 L28 116 Z"
    fill="${c}" stroke="${c === '#f8fafc' ? '#cbd5e1' : 'none'}" stroke-width="1.5"/>
  <path d="M40 106 Q100 92 168 104" fill="none" stroke="${accent}" stroke-width="7" stroke-linecap="round"/>
  ${[0, 1, 2, 3].map((i) => `<line x1="${84 + i * 8}" y1="${70 - i * 3}" x2="${96 + i * 8}" y2="${78 - i * 3}" stroke="#fff" stroke-width="2.5" stroke-linecap="round"/>`).join('')}
  <rect x="26" y="114" width="148" height="8" rx="4" fill="#334155"/>
  ${studs === 'turf' ? Array.from({ length: 14 }, (_, i) => `<rect x="${32 + i * 10}" y="122" width="5" height="4" rx="1.5" fill="#475569"/>`).join('')
    : [40, 62, 84, 130, 150, 164].map((x) => `<rect x="${x}" y="121" width="${studs === 'youth' ? 6 : 8}" height="${studs === 'youth' ? 6 : 9}" rx="2" fill="#475569"/>`).join('')}
  </g>`;

const shin = (c, accent, ankle, carbon, s = 1, dx = 0, dy = 0) => `<g transform="translate(${dx} ${dy}) scale(${s})">
  <ellipse cx="100" cy="148" rx="34" ry="5" fill="#0f172a" opacity=".1"/>
  ${ankle ? `<path d="M76 108 Q100 150 124 108 L124 130 Q100 148 76 130 Z" fill="#334155"/>` : ''}
  <path d="M70 22 Q100 10 130 22 L134 100 Q100 134 66 100 Z" fill="${c}"/>
  ${carbon ? Array.from({ length: 9 }, (_, i) => `<line x1="${70 + i * 8}" y1="20" x2="${62 + i * 8}" y2="110" stroke="#fff" stroke-width="1" opacity=".12"/>`).join('') : ''}
  <path d="M100 18 L100 112" stroke="${accent}" stroke-width="6" stroke-linecap="round"/>
  <path d="M78 34 Q100 26 122 34" fill="none" stroke="#fff" stroke-width="3" opacity=".5"/>
  </g>`;

const sock = (c, stripe, grip, s = 1, dx = 0, dy = 0) => `<g transform="translate(${dx} ${dy}) scale(${s})">
  <ellipse cx="104" cy="150" rx="40" ry="4" fill="#0f172a" opacity=".1"/>
  <path d="M82 14 L118 14 L118 104 Q118 116 132 118 L146 120 Q160 124 156 138 Q152 146 140 146 L94 146 Q78 146 80 126 Z"
    fill="${c}" stroke="${c === '#f8fafc' ? '#cbd5e1' : 'none'}" stroke-width="1.5"/>
  ${grip ? Array.from({ length: 10 }, (_, i) => `<circle cx="${96 + (i % 5) * 12}" cy="${130 + Math.floor(i / 5) * 9}" r="2.6" fill="#fff" opacity=".85"/>`).join('')
    : `<rect x="82" y="22" width="36" height="7" fill="${stripe}"/><rect x="82" y="34" width="36" height="7" fill="${stripe}"/>`}
  <rect x="82" y="14" width="36" height="6" fill="#000" opacity=".08"/>
  </g>`;

const bag = (c, mesh) => `
  <path d="M60 50 Q100 30 140 50 L150 138 Q100 150 50 138 Z" fill="${c}" opacity="${mesh ? '.25' : '1'}" stroke="${mesh ? '#334155' : 'none'}" stroke-width="1.5"/>
  ${mesh ? Array.from({ length: 8 }, (_, i) => `<line x1="${56 + i * 13}" y1="46" x2="${70 + i * 13}" y2="140" stroke="#334155" stroke-width=".8" opacity=".5"/><line x1="${150 - i * 13}" y1="46" x2="${136 - i * 13}" y2="140" stroke="#334155" stroke-width=".8" opacity=".5"/>`).join('') : ''}
  <path d="M62 48 Q100 64 138 48" fill="none" stroke="#f8fafc" stroke-width="3"/>
  ${mesh ? '' : '<circle cx="100" cy="96" r="12" fill="#fff" opacity=".9"/><text x="100" y="101" text-anchor="middle" font-family="Inter,Arial" font-weight="800" font-size="14" fill="' + c + '">σ</text>'}`;

const box = () => `
  <ellipse cx="100" cy="146" rx="60" ry="5" fill="#0f172a" opacity=".1"/>
  <rect x="44" y="82" width="112" height="60" rx="4" fill="#0f172a"/>
  <rect x="38" y="72" width="124" height="16" rx="3" fill="#1e293b"/>
  <rect x="94" y="72" width="12" height="70" fill="#16a34a"/>
  <text x="70" y="120" font-family="Inter,Arial" font-weight="800" font-size="13" fill="#fff" opacity=".85">GAME DAY</text>`;

const pump = (dx, dy) => `<g transform="translate(${dx} ${dy})"><rect x="0" y="0" width="12" height="44" rx="5" fill="#334155"/><rect x="-6" y="-6" width="24" height="8" rx="3" fill="#64748b"/><rect x="4" y="44" width="4" height="10" fill="#94a3b8"/></g>`;

const BG = {
  'Soccer Balls': ['#e0f2fe', '#f0f9ff'], 'Goalie Gloves': ['#ecfccb', '#f7fee7'], Jerseys: ['#e0e7ff', '#eef2ff'],
  Cleats: ['#fee2e2', '#fff1f2'], 'Shin Guards': ['#ffedd5', '#fff7ed'], 'Soccer Socks': ['#f1f5f9', '#f8fafc'],
  'Kits & Bundles': ['#dcfce7', '#f0fdf4'], Components: ['#f1f5f9', '#f8fafc'],
};

function drawing(it) {
  switch (it.sku) {
    case 'BAL-MTC5': return ball(100, 78, 54, '#1d4ed8');
    case 'BAL-TRN5': return ball(100, 80, 52, '#f97316');
    case 'BAL-YTH4': return ball(100, 84, 46, '#16a34a');
    case 'BAL-MIN3': return ball(100, 90, 38, '#7c3aed');
    case 'GLV-PRO': return glove('#111827', '#e5e7eb', '#22c55e');
    case 'GLV-YTH': return glove('#2563eb', '#e0f2fe', '#facc15');
    case 'JSY-HOME': return jersey('#1d4ed8', '#f8fafc');
    case 'JSY-AWAY': return jersey('#f8fafc', '#1d4ed8');
    case 'JSY-GK': return jersey('#84cc16', '#111827', '', true);
    case 'KIT-CJH': return jersey('#1d4ed8', '#f8fafc', '10');
    case 'KIT-CGK': return jersey('#84cc16', '#111827', '1', true);
    case 'CLT-FG': return cleat('#111827', '#ef4444', 'fg');
    case 'CLT-YTH': return cleat('#2563eb', '#facc15', 'youth');
    case 'CLT-TURF': return cleat('#f8fafc', '#16a34a', 'turf');
    case 'SHN-SLIP': return shin('#0ea5e9', '#f8fafc');
    case 'SHN-YTH': return shin('#f97316', '#f8fafc', true);
    case 'SHN-PRO': return shin('#1f2937', '#ef4444', false, true);
    case 'SCK-WHT': return sock('#f8fafc', '#1d4ed8');
    case 'SCK-BLK': return sock('#111827', '#e5e7eb');
    case 'SCK-GRP': return sock('#e11d48', '', true);
    case 'KIT-YSK': return `${bag('#16a34a')}${shin('#f97316', '#fff', true, false, 0.5, 20, 56)}${sock('#f8fafc', '#1d4ed8', false, 0.5, 86, 60)}${ball(150, 120, 24, '#16a34a')}`;
    case 'KIT-GKB': return `<g transform="translate(-14 4) scale(.75)">${jersey('#84cc16', '#111827', '', true)}</g><g transform="translate(70 50) scale(.6)">${glove('#111827', '#e5e7eb', '#22c55e')}</g>${sock('#111827', '#e5e7eb', false, 0.45, 112, 74)}`;
    case 'KIT-TBP': return `${bag('#64748b', true)}${ball(78, 104, 22, '#f97316')}${ball(118, 98, 22, '#f97316')}${ball(98, 70, 22, '#f97316')}${pump(158, 90)}`;
    case 'KIT-GDB': return `${box()}${cleat('#111827', '#ef4444', 'fg', 0.55, 46, -8)}`;
  }
  const c = it.category || '';
  if (/ball/i.test(c)) return ball(100, 80, 50, '#0f766e');
  if (/glove/i.test(c)) return glove('#374151', '#e5e7eb', '#16a34a');
  if (/jersey/i.test(c)) return jersey('#0f766e', '#fff');
  if (/cleat/i.test(c)) return cleat('#374151', '#16a34a', 'fg');
  if (/shin/i.test(c)) return shin('#0f766e', '#fff');
  if (/sock/i.test(c)) return sock('#0f766e', '#fff');
  return box();
}

export function productArt(it) {
  const [a, b] = BG[it.category] || ['#f1f5f9', '#f8fafc'];
  const g = 'g' + uid++;
  return `<svg viewBox="0 0 200 160" role="img" aria-label="${(it.name || '').replace(/"/g, '')}" preserveAspectRatio="xMidYMid meet">
    <defs><radialGradient id="${g}" cx="50%" cy="40%" r="75%"><stop offset="0" stop-color="${b}"/><stop offset="1" stop-color="${a}"/></radialGradient></defs>
    <rect width="200" height="160" fill="url(#${g})"/>${drawing(it)}</svg>`;
}
