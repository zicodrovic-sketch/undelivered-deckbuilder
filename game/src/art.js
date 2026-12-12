// Hand-drawn SVG portraits for UNDELIVERED: the courier and every creature
// that guards the misfiled tomorrows. Flat shapes, thick ink outlines, one
// shared palette of navy ink, brass, vermilion stamp-red and parcel paper.

const INK = '#16233f';
const PAPER = '#f4ead5';
const BRASS = '#e0a81c';
const RED = '#e4572e';
const TEAL = '#2ec4b6';
const PLUM = '#7b5ea7';
const SKY = '#8ecae6';

function svg(inner, cls = '') {
  return `<svg class="art ${cls}" viewBox="0 0 200 200" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">${inner}</svg>`;
}
const o = `stroke="${INK}" stroke-width="5" stroke-linejoin="round" stroke-linecap="round"`;

export function courierArt() {
  return svg(`
    <ellipse cx="100" cy="186" rx="52" ry="9" fill="#000" opacity="0.25"/>
    <path d="M62 178 L74 118 L96 118 L92 178 Z" fill="${INK}" ${o}/>
    <path d="M138 178 L126 118 L104 118 L108 178 Z" fill="${INK}" ${o}/>
    <path d="M52 182 h44 v-10 h-44 Z" fill="${RED}" ${o}/>
    <path d="M104 182 h44 v-10 h-44 Z" fill="${RED}" ${o}/>
    <path d="M64 122 L70 66 Q100 54 130 66 L136 122 Q100 134 64 122Z" fill="${TEAL}" ${o}/>
    <path d="M70 70 L132 118 L124 132 L62 84Z" fill="#8a5a2b" ${o}/>
    <rect x="112" y="104" width="52" height="42" rx="7" fill="#a9713a" ${o}/>
    <path d="M112 118 h52 M138 104 v42" stroke="${INK}" stroke-width="4"/>
    <rect x="128" y="112" width="20" height="14" fill="${PAPER}" ${o}/>
    <path d="M66 78 Q44 96 48 122" fill="none" stroke="${TEAL}" stroke-width="15" stroke-linecap="round"/>
    <circle cx="48" cy="126" r="10" fill="#f2c49b" ${o}/>
    <circle cx="100" cy="44" r="27" fill="#f2c49b" ${o}/>
    <path d="M72 40 Q74 12 100 12 Q126 12 128 40 L142 44 Q100 54 58 44Z" fill="${RED}" ${o}/>
    <rect x="90" y="16" width="20" height="15" fill="${PAPER}" ${o}/>
    <circle cx="100" cy="23" r="4" fill="${BRASS}"/>
    <circle cx="90" cy="46" r="3.4" fill="${INK}"/><circle cx="111" cy="46" r="3.4" fill="${INK}"/>
    <path d="M92 58 Q100 63 109 58" fill="none" stroke="${INK}" stroke-width="4" stroke-linecap="round"/>
    <path d="M126 66 Q152 52 158 30" fill="none" stroke="${TEAL}" stroke-width="15" stroke-linecap="round"/>
    <g transform="rotate(14 160 26)"><rect x="140" y="12" width="42" height="28" rx="3" fill="${PAPER}" ${o}/>
    <path d="M140 14 L161 30 L182 14" fill="none" stroke="${RED}" stroke-width="4"/></g>`);
}

const ENEMY_ART = {
  imp: () => svg(`
    <ellipse cx="100" cy="184" rx="46" ry="8" fill="#000" opacity="0.25"/>
    <path d="M100 26 Q152 40 150 104 Q148 164 100 168 Q52 164 50 104 Q48 40 100 26Z" fill="#243b6b" ${o}/>
    <path d="M64 44 Q48 16 30 22 Q44 44 56 56Z" fill="${BRASS}" ${o}/>
    <path d="M136 44 Q152 16 170 22 Q156 44 144 56Z" fill="${BRASS}" ${o}/>
    <circle cx="78" cy="92" r="13" fill="#fff" ${o}/><circle cx="122" cy="92" r="13" fill="#fff" ${o}/>
    <circle cx="80" cy="95" r="5.5" fill="${INK}"/><circle cx="120" cy="95" r="5.5" fill="${INK}"/>
    <path d="M72 132 Q100 116 128 132 Q116 152 100 150 Q84 152 72 132Z" fill="#0d1730" ${o}/>
    <path d="M82 128 l6 12 l6 -11 M106 129 l6 11 l6 -12" fill="#fff" stroke="${INK}" stroke-width="3"/>
    <circle cx="58" cy="70" r="6" fill="${SKY}"/><circle cx="146" cy="126" r="7" fill="${SKY}"/>
    <circle cx="100" cy="52" r="5" fill="${SKY}"/>
    <path d="M52 128 Q26 138 22 160 M148 128 Q174 138 178 160" fill="none" stroke="#243b6b" stroke-width="14" stroke-linecap="round"/>`),
  mimic: () => svg(`
    <ellipse cx="100" cy="186" rx="56" ry="8" fill="#000" opacity="0.25"/>
    <path d="M70 168 l-8 16 M130 168 l8 16" stroke="${INK}" stroke-width="10" stroke-linecap="round"/>
    <rect x="38" y="58" width="124" height="112" rx="8" fill="#c98d4b" ${o}/>
    <path d="M38 58 L100 22 L162 58 L100 84Z" fill="#e0aa63" ${o}/>
    <path d="M100 22 v62 M38 58 h124" stroke="${INK}" stroke-width="4"/>
    <path d="M44 118 Q100 96 156 118 L156 140 Q100 162 44 140Z" fill="#5b3413" ${o}/>
    <path d="M56 112 l8 16 l8 -14 l8 15 l8 -14 l8 15 l8 -14 l8 15 l8 -14 l8 14 l8 -13" fill="#fff" stroke="${INK}" stroke-width="3"/>
    <circle cx="74" cy="96" r="9" fill="#fff" ${o}/><circle cx="126" cy="96" r="9" fill="#fff" ${o}/>
    <circle cx="76" cy="98" r="4" fill="${INK}"/><circle cx="124" cy="98" r="4" fill="${INK}"/>
    <rect x="118" y="128" width="34" height="24" fill="${PAPER}" ${o} transform="rotate(-6 135 140)"/>
    <path d="M124 138 h22 M124 146 h15" stroke="${RED}" stroke-width="3.4"/>`),
  wraith: () => svg(`
    <ellipse cx="100" cy="188" rx="44" ry="7" fill="#000" opacity="0.2"/>
    <path d="M100 18 Q146 26 144 84 L150 172 L126 150 L106 176 L88 150 L66 174 L58 146 L52 84 Q54 26 100 18Z" fill="#dfe9f5" ${o}/>
    <circle cx="80" cy="78" r="10" fill="${INK}"/><circle cx="120" cy="78" r="10" fill="${INK}"/>
    <ellipse cx="100" cy="112" rx="13" ry="19" fill="${INK}"/>
    <rect x="66" y="126" width="68" height="34" rx="4" fill="${PAPER}" ${o}/>
    <text x="100" y="150" text-anchor="middle" font-family="monospace" font-size="21" font-weight="bold" fill="${RED}">000</text>
    <path d="M56 104 Q28 112 24 136 M144 104 Q172 112 176 136" fill="none" stroke="#dfe9f5" stroke-width="14" stroke-linecap="round"/>`),
  pigeon: () => svg(`
    <ellipse cx="100" cy="186" rx="48" ry="8" fill="#000" opacity="0.25"/>
    <path d="M84 168 v14 M116 168 v14 M74 184 h20 M106 184 h20" stroke="${RED}" stroke-width="6" stroke-linecap="round"/>
    <path d="M40 128 Q30 76 88 60 Q150 48 158 104 Q164 156 104 168 Q52 174 40 128Z" fill="#7d8ca3" ${o}/>
    <path d="M58 116 Q96 84 140 104 Q118 146 74 144 Q52 134 58 116Z" fill="#5b6b84" ${o}/>
    <circle cx="142" cy="56" r="27" fill="#93a5bd" ${o}/>
    <path d="M122 74 Q142 88 162 74 L156 94 Q140 102 128 92Z" fill="${TEAL}" ${o}/>
    <path d="M166 52 L192 60 L166 70Z" fill="${BRASS}" ${o}/>
    <circle cx="148" cy="50" r="6" fill="${RED}" ${o}/><circle cx="148" cy="50" r="2.4" fill="#fff"/>
    <path d="M44 120 L8 150 L38 152 L16 172 L58 158Z" fill="#5b6b84" ${o}/>
    <rect x="86" y="128" width="40" height="27" rx="3" fill="${PAPER}" ${o} transform="rotate(-8 106 141)"/>
    <path d="M90 132 l16 12 l16 -13" fill="none" stroke="${RED}" stroke-width="3.4"/>`),
  golem: () => svg(`
    <ellipse cx="100" cy="188" rx="56" ry="8" fill="#000" opacity="0.25"/>
    <path d="M66 170 v14 M134 170 v14" stroke="#3d4a63" stroke-width="18" stroke-linecap="round"/>
    <rect x="52" y="34" width="96" height="140" rx="9" fill="#54657f" ${o}/>
    ${[0, 1, 2, 3].map((i) => `
      <rect x="62" y="${46 + i * 32}" width="76" height="25" rx="4" fill="#6d7f9c" ${o}/>
      <rect x="86" y="${54 + i * 32}" width="28" height="9" rx="4" fill="${BRASS}" ${o}/>`).join('')}
    <circle cx="80" cy="58" r="6" fill="#ffd166"/><circle cx="120" cy="58" r="6" fill="#ffd166"/>
    <path d="M52 66 Q22 84 26 128 M148 66 Q178 84 174 128" fill="none" stroke="#54657f" stroke-width="19" stroke-linecap="round"/>
    <circle cx="27" cy="134" r="14" fill="#3d4a63" ${o}/><circle cx="173" cy="134" r="14" fill="#3d4a63" ${o}/>
    <rect x="78" y="8" width="44" height="28" fill="${PAPER}" ${o} transform="rotate(-4 100 22)"/>
    <path d="M84 18 h32 M84 26 h22" stroke="${RED}" stroke-width="3.4"/>`),
  serpent: () => svg(`
    <ellipse cx="100" cy="186" rx="60" ry="8" fill="#000" opacity="0.25"/>
    <path d="M34 172 Q100 140 166 172 Q176 188 100 188 Q24 188 34 172Z" fill="${RED}" ${o}/>
    <path d="M52 146 Q100 118 148 146 Q156 162 100 164 Q44 162 52 146Z" fill="#f0714a" ${o}/>
    <path d="M84 132 Q78 76 104 48 Q126 26 150 40 Q172 54 158 78 Q146 98 118 92" fill="none" stroke="${RED}" stroke-width="27" stroke-linecap="round"/>
    <path d="M84 132 Q78 76 104 48" fill="none" stroke="#f7a072" stroke-width="8" stroke-linecap="round" stroke-dasharray="3 17"/>
    <circle cx="148" cy="56" r="24" fill="#f0714a" ${o}/>
    <circle cx="140" cy="48" r="5.5" fill="${INK}"/><circle cx="160" cy="48" r="5.5" fill="${INK}"/>
    <path d="M134 70 Q148 78 164 68" fill="none" stroke="${INK}" stroke-width="4.4" stroke-linecap="round"/>
    <path d="M164 72 l16 4 l-13 7 M180 76 l10 -5 M180 76 l9 6" fill="none" stroke="${PLUM}" stroke-width="4" stroke-linecap="round"/>
    <rect x="58" y="96" width="34" height="24" fill="${PAPER}" ${o} transform="rotate(-12 75 108)"/>
    <path d="M64 106 h22 M64 113 h14" stroke="${INK}" stroke-width="3"/>`),
  brute: () => svg(`
    <ellipse cx="100" cy="188" rx="54" ry="8" fill="#000" opacity="0.25"/>
    <path d="M70 158 l-6 26 M130 158 l6 26" stroke="${INK}" stroke-width="15" stroke-linecap="round"/>
    <path d="M56 160 L64 84 Q100 70 136 84 L144 160 Q100 174 56 160Z" fill="#8a5a2b" ${o}/>
    <rect x="74" y="104" width="52" height="34" rx="4" fill="${PAPER}" ${o} transform="rotate(-5 100 121)"/>
    <text x="100" y="128" text-anchor="middle" font-family="monospace" font-size="16" font-weight="bold" fill="${RED}" transform="rotate(-5 100 121)">DENIED</text>
    <circle cx="100" cy="56" r="28" fill="#c98d4b" ${o}/>
    <path d="M74 50 h52" stroke="${INK}" stroke-width="7" stroke-linecap="round"/>
    <circle cx="88" cy="62" r="4" fill="${INK}"/><circle cx="112" cy="62" r="4" fill="${INK}"/>
    <path d="M88 76 Q100 70 112 76" fill="none" stroke="${INK}" stroke-width="4.4" stroke-linecap="round"/>
    <path d="M62 92 Q34 104 38 134" fill="none" stroke="#8a5a2b" stroke-width="17" stroke-linecap="round"/>
    <path d="M138 90 Q166 66 158 34" fill="none" stroke="#8a5a2b" stroke-width="17" stroke-linecap="round"/>
    <g transform="rotate(16 158 26)"><rect x="146" y="4" width="24" height="30" rx="8" fill="#5b3413" ${o}/>
    <rect x="134" y="32" width="48" height="17" rx="3" fill="${RED}" ${o}/></g>`),
  luggage: () => svg(`
    <ellipse cx="100" cy="188" rx="54" ry="8" fill="#000" opacity="0.25"/>
    <path d="M72 162 l-10 22 M128 162 l10 22" stroke="${INK}" stroke-width="11" stroke-linecap="round"/>
    <rect x="40" y="58" width="120" height="108" rx="15" fill="${PLUM}" ${o}/>
    <path d="M40 96 h120 M40 132 h120" stroke="${INK}" stroke-width="4"/>
    <rect x="62" y="58" width="15" height="108" fill="#5f4784" ${o}/>
    <rect x="123" y="58" width="15" height="108" fill="#5f4784" ${o}/>
    <path d="M76 58 Q76 34 100 34 Q124 34 124 58" fill="none" stroke="${INK}" stroke-width="9"/>
    <circle cx="86" cy="114" r="9" fill="#fff" ${o}/><circle cx="114" cy="114" r="9" fill="#fff" ${o}/>
    <circle cx="88" cy="116" r="4" fill="${INK}"/><circle cx="112" cy="116" r="4" fill="${INK}"/>
    <path d="M84 146 Q100 138 116 146" fill="none" stroke="#fff" stroke-width="4.4" stroke-linecap="round"/>
    <rect x="132" y="70" width="36" height="25" fill="${PAPER}" ${o} transform="rotate(10 150 82)"/>
    <path d="M138 80 h24 M138 88 h15" stroke="${RED}" stroke-width="3.2"/>
    <circle cx="56" cy="78" r="9" fill="${TEAL}" ${o}/><circle cx="146" cy="150" r="8" fill="${BRASS}" ${o}/>`),
  auditor: () => svg(`
    <ellipse cx="100" cy="188" rx="48" ry="8" fill="#000" opacity="0.25"/>
    <path d="M64 184 L74 92 L96 92 L92 184Z M136 184 L126 92 L104 92 L108 184Z" fill="#232c42" ${o}/>
    <path d="M60 98 L68 44 Q100 34 132 44 L140 98 Q100 110 60 98Z" fill="#2e3a57" ${o}/>
    <path d="M92 42 h16 l-8 34Z" fill="${PAPER}" ${o}/><path d="M100 46 l6 16 l-6 22 l-6 -22Z" fill="${RED}" ${o}/>
    <circle cx="100" cy="24" r="19" fill="#e8e2d4" ${o}/>
    <circle cx="92" cy="24" r="8" fill="none" stroke="${BRASS}" stroke-width="3.6"/>
    <circle cx="109" cy="24" r="8" fill="none" stroke="${BRASS}" stroke-width="3.6"/>
    <circle cx="92" cy="24" r="2.6" fill="${INK}"/><circle cx="109" cy="24" r="2.6" fill="${INK}"/>
    <path d="M66 58 Q40 78 44 108" fill="none" stroke="#2e3a57" stroke-width="15" stroke-linecap="round"/>
    <g transform="rotate(-8 52 122)"><rect x="28" y="104" width="48" height="40" rx="4" fill="#8a5a2b" ${o}/>
    ${[0, 1, 2].map((r) => `<path d="M34 ${114 + r * 11} h36" stroke="${INK}" stroke-width="3"/>
    <circle cx="${42 + r * 9}" cy="${114 + r * 11}" r="4.4" fill="${BRASS}" ${o}/>
    <circle cx="${58 + r * 5}" cy="${114 + r * 11}" r="4.4" fill="${RED}" ${o}/>`).join('')}</g>
    <path d="M134 58 Q160 44 166 18" fill="none" stroke="#2e3a57" stroke-width="15" stroke-linecap="round"/>
    <path d="M166 18 l14 -12 M180 6 l-4 12 l-11 -3Z" fill="${BRASS}" ${o}/>`),
  hound: () => svg(`
    <ellipse cx="100" cy="188" rx="60" ry="8" fill="#000" opacity="0.25"/>
    <path d="M58 138 l-6 42 M86 148 l-2 34 M126 148 l4 34 M148 136 l10 42" stroke="#6b4a2f" stroke-width="14" stroke-linecap="round"/>
    <path d="M38 108 Q44 70 104 66 Q158 64 162 104 Q164 142 104 148 Q44 150 38 108Z" fill="#8a5f3a" ${o}/>
    <path d="M42 96 Q14 84 12 54 Q38 58 48 82Z" fill="#6b4a2f" ${o}/>
    <circle cx="158" cy="72" r="30" fill="#9c6f42" ${o}/>
    <path d="M136 48 Q128 16 148 10 Q160 30 154 52Z" fill="#6b4a2f" ${o}/>
    <path d="M176 84 Q198 88 194 104 Q182 116 164 106Z" fill="#9c6f42" ${o}/>
    <circle cx="192" cy="96" r="6" fill="${INK}"/>
    <circle cx="162" cy="64" r="5" fill="${RED}" ${o}/>
    <path d="M168 104 l4 12 l6 -11 M182 106 l3 10 l6 -9" fill="#fff" stroke="${INK}" stroke-width="2.6"/>
    <path d="M128 84 Q142 96 140 112 L116 108 Q114 90 128 84Z" fill="${RED}" ${o}/>
    <circle cx="128" cy="114" r="8" fill="${BRASS}" ${o}/>
    <rect x="66" y="88" width="42" height="30" rx="3" fill="${PAPER}" ${o} transform="rotate(-7 87 103)"/>
    <path d="M72 98 h30 M72 107 h20" stroke="${INK}" stroke-width="3.2"/>`),
  engine: () => svg(`
    <ellipse cx="100" cy="190" rx="66" ry="8" fill="#000" opacity="0.3"/>
    <path d="M52 176 l-14 12 M148 176 l14 12 M100 182 v10" stroke="#3d4a63" stroke-width="13" stroke-linecap="round"/>
    <rect x="34" y="52" width="132" height="128" rx="14" fill="#3d4a63" ${o}/>
    <rect x="46" y="64" width="108" height="104" rx="10" fill="#54657f" ${o}/>
    <circle cx="100" cy="104" r="37" fill="${PAPER}" ${o}/>
    <circle cx="100" cy="104" r="29" fill="none" stroke="${INK}" stroke-width="3"/>
    ${[0, 60, 120, 180, 240, 300].map((a) => {
      const r = (a * Math.PI) / 180;
      return `<circle cx="${100 + 23 * Math.cos(r)}" cy="${104 + 23 * Math.sin(r)}" r="3.4" fill="${INK}"/>`;
    }).join('')}
    <path d="M100 104 L118 86" stroke="${RED}" stroke-width="6" stroke-linecap="round"/>
    <circle cx="100" cy="104" r="7" fill="${BRASS}" ${o}/>
    <circle cx="62" cy="76" r="10" fill="${TEAL}" ${o}/><circle cx="138" cy="76" r="10" fill="${RED}" ${o}/>
    <rect x="58" y="146" width="84" height="15" rx="4" fill="#0d1730" ${o}/>
    <text x="100" y="158" text-anchor="middle" font-family="monospace" font-size="12" font-weight="bold" fill="#ffd166">COUNT: YOU</text>
    <path d="M66 52 Q60 22 84 14 M134 52 Q140 22 116 14" fill="none" stroke="${BRASS}" stroke-width="11" stroke-linecap="round"/>
    <rect x="72" y="2" width="56" height="20" rx="4" fill="${PAPER}" ${o}/>
    <text x="100" y="17" text-anchor="middle" font-family="monospace" font-size="13" font-weight="bold" fill="${RED}">CENSUS</text>
    <path d="M34 96 Q8 108 14 140 M166 96 Q192 108 186 140" fill="none" stroke="#3d4a63" stroke-width="17" stroke-linecap="round"/>
    <circle cx="15" cy="146" r="13" fill="${BRASS}" ${o}/><circle cx="185" cy="146" r="13" fill="${BRASS}" ${o}/>`),
};

export function enemyArt(artKey) {
  return (ENEMY_ART[artKey] || ENEMY_ART.imp)();
}

// Small line icons stamped onto cards and relics.
const ICONS = {
  parcel: '<rect x="14" y="30" width="72" height="58" rx="6"/><path d="M14 30 L50 12 L86 30 L50 44Z M50 12 v32"/>',
  shield: '<path d="M50 10 L84 22 V52 Q84 80 50 92 Q16 80 16 52 V22Z"/><path d="M50 24 V78 M32 36 Q50 44 68 36"/>',
  sort: '<path d="M18 26 h44 M18 50 h64 M18 74 h34"/><path d="M70 66 l14 12 l-14 12"/>',
  stamp: '<rect x="34" y="12" width="32" height="34" rx="12"/><rect x="18" y="48" width="64" height="18" rx="4"/><path d="M14 82 h72"/>',
  tape: '<path d="M16 78 Q40 30 62 58 Q80 80 86 26"/><circle cx="20" cy="80" r="9"/><circle cx="86" cy="22" r="8"/>',
  crate: '<rect x="16" y="24" width="68" height="58" rx="4"/><path d="M16 24 L84 82 M84 24 L16 82"/>',
  return: '<path d="M78 24 Q40 14 28 48 Q20 76 52 80"/><path d="M28 26 L24 50 L48 44"/>',
  envelope: '<rect x="12" y="26" width="76" height="52" rx="5"/><path d="M14 30 L50 58 L86 30"/>',
  ink: '<path d="M50 10 Q78 44 78 64 Q78 88 50 88 Q22 88 22 64 Q22 44 50 10Z"/><circle cx="40" cy="64" r="6"/>',
  pen: '<path d="M24 82 L30 58 L70 16 Q84 8 88 22 Q90 34 78 42 L40 76Z"/><path d="M30 58 L44 72"/>',
  clock: '<circle cx="50" cy="50" r="38"/><path d="M50 28 V50 L68 62"/>',
  bolt: '<path d="M56 8 L24 56 H46 L40 92 L78 40 H54Z"/>',
  tea: '<path d="M22 38 h52 v22 Q74 82 48 82 Q22 82 22 60Z"/><path d="M74 44 Q92 48 86 62 Q80 72 72 68 M38 26 q4 -8 0 -14 M56 26 q4 -8 0 -14"/>',
  card: '<rect x="24" y="14" width="52" height="72" rx="7"/><circle cx="50" cy="40" r="11"/><path d="M34 68 h32 M38 78 h24"/>',
  moon: '<path d="M68 12 Q34 26 34 52 Q34 80 70 90 Q44 96 28 74 Q14 50 30 28 Q44 10 68 12Z"/>',
  gear: '<circle cx="50" cy="50" r="16"/><path d="M50 12 v14 M50 74 v14 M12 50 h14 M74 50 h14 M23 23 l10 10 M67 67 l10 10 M77 23 L67 33 M33 67 L23 77"/>',
  boot: '<path d="M32 12 h26 v38 l26 14 q8 5 4 14 H32Z"/><path d="M32 78 h58 v10 H32Z"/>',
  key: '<circle cx="36" cy="36" r="20"/><path d="M50 50 L84 84 M70 70 l12 -12 M58 58 l10 -10"/>',
  eye: '<path d="M8 50 Q50 14 92 50 Q50 86 8 50Z"/><circle cx="50" cy="50" r="15"/>',
};

export function iconArt(icon, color = INK) {
  const body = ICONS[icon] || ICONS.envelope;
  return `<svg class="icon" viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg" aria-hidden="true"><g fill="none" stroke="${color}" stroke-width="6" stroke-linejoin="round" stroke-linecap="round">${body}</g></svg>`;
}
