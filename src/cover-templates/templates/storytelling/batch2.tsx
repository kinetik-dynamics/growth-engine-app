import React from 'react';
import type { TemplateDefinition, TemplateRenderProps } from '../types';
import {
  EditorialArtworkCanvas,
  buildStoryFields,
  storyDefaults,
} from './editorialFrame';

/* ============================================================================
   111. A DAY IN THE LIFE
   Continuous sweeping panoramic illustration following one business owner
   from sunrise coffee -> midday site walk -> client handshake -> dusk desk
   lamp -> starry midnight calm across a seamless sky gradient.
============================================================================ */
const ADayInTheLife: React.FC<TemplateRenderProps> = ({ format, width, height, content }) => {
  const bg = content.bgColor || '#f5dfbf';
  const accent = content.accentColor || '#d96b43';

  return (
    <EditorialArtworkCanvas
      format={format}
      width={width}
      height={height}
      bgColor={bg}
      inkColor="#1c1917"
      headline={content.headline}
      headlineFont="tpl-font-instrument"
      headlineAlign="left"
      headlinePosition="top"
      headlineScrim
      logoUrl={content.logoUrl}
      artworkUrl={content.artworkUrl}
      grainOpacity={0.14}
    >
      <svg viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice" className="w-full h-full">
        <defs>
          <linearGradient id="s111-sky" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#f6c794" />
            <stop offset="28%" stopColor="#a9d4e6" />
            <stop offset="56%" stopColor="#f2c480" />
            <stop offset="78%" stopColor="#6c5988" />
            <stop offset="100%" stopColor="#161f38" />
          </linearGradient>
        </defs>

        {/* Seamless Dawn -> Noon -> Golden Hour -> Twilight -> Night Sky */}
        <rect width="1600" height="900" fill="url(#s111-sky)" />

        {/* Celestial Sun-to-Moon Arc crossing the entire day */}
        <path d="M 110 380 Q 640 40 1180 350" fill="none" stroke="#fffdf5" strokeWidth="2.5" strokeDasharray="8 10" opacity="0.55" />
        {/* Sunrise orb */}
        <circle cx="145" cy="355" r="56" fill="#fff6d6" opacity="0.92" />
        {/* High Noon sun */}
        <circle cx="565" cy="170" r="44" fill="#fffef5" />
        {/* Warm Setting Sun */}
        <circle cx="1010" cy="275" r="52" fill="#f59e0b" opacity="0.85" />
        {/* Crescent Moon & Twinkling Stars */}
        <path d="M 1420 148 A 38 38 0 1 0 1465 205 A 30 30 0 1 1 1420 148 Z" fill="#fef3c7" />
        {[
          [1280, 120], [1345, 195], [1495, 115], [1530, 235], [1235, 225], [1390, 285],
        ].map(([sx, sy], i) => (
          <circle key={i} cx={sx} cy={sy} r={i % 2 === 0 ? 3.5 : 2.2} fill="#fef9c3" />
        ))}

        {/* Continuous Rolling Silhouette Skyline & Hills spanning the full day */}
        <path
          d="M 0 600 Q 220 510 440 570 T 920 545 T 1360 585 L 1600 560 L 1600 900 L 0 900 Z"
          fill="#2d4a53"
          opacity="0.35"
        />
        {/* Distant architectural silhouettes along the skyline */}
        <g fill="#1f3340" opacity="0.42">
          <rect x="340" y="455" width="64" height="145" />
          <rect x="422" y="410" width="84" height="190" />
          <line x1="560" y1="365" x2="560" y2="570" stroke="#1f3340" strokeWidth="8" />
          <line x1="485" y1="382" x2="650" y2="362" stroke="#1f3340" strokeWidth="7" />
          <rect x="920" y="445" width="76" height="155" />
          <rect x="1015" y="485" width="90" height="115" />
          <rect x="1310" y="435" width="110" height="165" />
        </g>

        {/* Continuous Foreground Ground & Winding Path connecting all 5 moments */}
        <path d="M 0 650 Q 400 615 800 648 T 1600 638 L 1600 900 L 0 900 Z" fill="#efe4d2" />
        <path d="M 0 742 Q 420 695 820 746 T 1600 726" fill="none" stroke={accent} strokeWidth="14" opacity="0.36" />

        {/* MOMENT 1 (Dawn): Founder sipping morning coffee & checking notebook */}
        <g transform="translate(175 695)">
          <rect x="-46" y="-22" width="92" height="10" fill="#78350f" />
          <rect x="-36" y="-12" width="8" height="44" fill="#1c1917" />
          <rect x="28" y="-12" width="8" height="44" fill="#1c1917" />
          {/* Coffee mug + steam */}
          <rect x="12" y="-40" width="16" height="18" rx="2" fill="#ffffff" stroke="#1c1917" strokeWidth="2" />
          <path d="M 18 -46 Q 22 -56 18 -64" fill="none" stroke="#ffffff" strokeWidth="2.5" strokeLinecap="round" />
          {/* Seated figure */}
          <circle cx="-18" cy="-84" r="16" fill="#e4ae89" stroke="#1c1917" strokeWidth="2.2" />
          <path d="M -34 -66 L -2 -66 L 2 -8 L -38 -8 Z" fill={accent} stroke="#1c1917" strokeWidth="2.2" />
          <line x1="-26" y1="-8" x2="-28" y2="34" stroke="#1e293b" strokeWidth="8" strokeLinecap="round" />
        </g>

        {/* MOMENT 2 (Morning/Midday): Founder wearing yellow hard hat reviewing blueprints on site */}
        <g transform="translate(495 692)">
          <circle cx="0" cy="-102" r="16" fill="#e4ae89" stroke="#1c1917" strokeWidth="2.2" />
          <path d="M -20 -106 A 20 18 0 0 1 20 -106 Z" fill="#facc15" stroke="#1c1917" strokeWidth="2.2" />
          <path d="M -18 -84 L 18 -84 L 22 -18 L -22 -18 Z" fill="#1d4ed8" stroke="#1c1917" strokeWidth="2.2" />
          {/* Open blue architectural blueprint */}
          <polygon points="10,-66 64,-78 72,-40 18,-28" fill="#dbeafe" stroke="#1d4ed8" strokeWidth="2.5" />
          <line x1="-10" y1="-18" x2="-14" y2="36" stroke="#1e293b" strokeWidth="8" strokeLinecap="round" />
          <line x1="10" y1="-18" x2="18" y2="36" stroke="#1e293b" strokeWidth="8" strokeLinecap="round" />
        </g>

        {/* MOMENT 3 (Afternoon): Founder shaking hands with a client under golden sun */}
        <g transform="translate(830 698)">
          {/* Owner */}
          <circle cx="-36" cy="-102" r="16" fill="#e4ae89" stroke="#1c1917" strokeWidth="2.2" />
          <path d="M -52 -84 L -20 -84 L -16 -18 L -56 -18 Z" fill={accent} stroke="#1c1917" strokeWidth="2.2" />
          <line x1="-44" y1="-18" x2="-48" y2="34" stroke="#1e293b" strokeWidth="8" strokeLinecap="round" />
          <line x1="-28" y1="-18" x2="-22" y2="34" stroke="#1e293b" strokeWidth="8" strokeLinecap="round" />
          {/* Client */}
          <circle cx="42" cy="-100" r="16" fill="#c98e6b" stroke="#1c1917" strokeWidth="2.2" />
          <path d="M 24 -82 L 58 -82 L 62 -18 L 20 -18 Z" fill="#0f766e" stroke="#1c1917" strokeWidth="2.2" />
          <line x1="32" y1="-18" x2="26" y2="34" stroke="#1e293b" strokeWidth="8" strokeLinecap="round" />
          <line x1="50" y1="-18" x2="54" y2="34" stroke="#1e293b" strokeWidth="8" strokeLinecap="round" />
          {/* Central handshake bridge */}
          <line x1="-22" y1="-56" x2="26" y2="-56" stroke="#1c1917" strokeWidth="8" strokeLinecap="round" />
        </g>

        {/* MOMENT 4 (Dusk): Focused studio desk with glowing amber lamp */}
        <g transform="translate(1155 696)">
          {/* Warm lamp cone glow */}
          <polygon points="36,-96 -28,-16 88,-16" fill="#fde047" opacity="0.28" />
          <rect x="-56" y="-20" width="118" height="10" fill="#334155" />
          <rect x="-46" y="-10" width="8" height="44" fill="#1c1917" />
          <rect x="46" y="-10" width="8" height="44" fill="#1c1917" />
          {/* Desk lamp */}
          <path d="M 46 -20 L 46 -98 L 24 -98" fill="none" stroke="#1c1917" strokeWidth="4" />
          <polygon points="14,-104 42,-104 48,-88 20,-88" fill="#f59e0b" stroke="#1c1917" strokeWidth="2" />
          {/* Laptop */}
          <polygon points="-16,-20 18,-20 26,-48 -8,-48" fill="#e2e8f0" stroke="#1c1917" strokeWidth="2" />
          {/* Owner seated typing */}
          <circle cx="-32" cy="-84" r="15" fill="#e4ae89" stroke="#1c1917" strokeWidth="2.2" />
          <path d="M -48 -66 L -18 -66 L -14 -10 L -50 -10 Z" fill="#1e293b" stroke="#1c1917" strokeWidth="2.2" />
        </g>

        {/* MOMENT 5 (Night): Founder walking home peacefully under starry moonlit sky */}
        <g transform="translate(1435 694)">
          <circle cx="0" cy="-102" r="15" fill="#e4ae89" stroke="#1c1917" strokeWidth="2.2" />
          <path d="M -18 -84 L 18 -84 L 24 -12 L -22 -12 Z" fill="#1e293b" stroke="#fef3c7" strokeWidth="1.5" />
          <line x1="-8" y1="-12" x2="-20" y2="34" stroke="#0f172a" strokeWidth="8" strokeLinecap="round" />
          <line x1="8" y1="-12" x2="22" y2="34" stroke="#0f172a" strokeWidth="8" strokeLinecap="round" />
          <rect x="18" y="-32" width="26" height="20" rx="2" fill="#b45309" stroke="#fef3c7" strokeWidth="1.5" />
        </g>
      </svg>
    </EditorialArtworkCanvas>
  );
};

/* ============================================================================
   112. WEARING TOO MANY HATS
   Playful New Yorker editorial portrait of a poised owner balancing a
   hilarious, towering 7-hat stack representing every business role.
============================================================================ */
const WearingTooManyHats: React.FC<TemplateRenderProps> = ({ format, width, height, content }) => {
  const bg = content.bgColor || '#f5eee0';
  const accent = content.accentColor || '#d14932';

  return (
    <EditorialArtworkCanvas
      format={format}
      width={width}
      height={height}
      bgColor={bg}
      inkColor="#1c1917"
      headline={content.headline}
      headlineFont="tpl-font-fraunces"
      headlineAlign="left"
      headlinePosition="top"
      logoUrl={content.logoUrl}
      artworkUrl={content.artworkUrl}
      grainOpacity={0.16}
    >
      <svg viewBox="0 0 1000 1000" preserveAspectRatio="xMidYMid meet" className="w-full h-full overflow-visible">
        {/* Warm editorial circular studio halo behind portrait */}
        <rect x="-800" y="-400" width="2600" height="1800" fill={bg} />
        <circle cx="500" cy="540" r="375" fill="#eadec8" />

        {/* Expressive motion wobble lines near top of hat tower */}
        <path d="M 335 165 Q 315 205 330 245" fill="none" stroke="#1c1917" strokeWidth="3" strokeLinecap="round" opacity="0.5" />
        <path d="M 670 155 Q 692 195 676 235" fill="none" stroke="#1c1917" strokeWidth="3" strokeLinecap="round" opacity="0.5" />

        {/* CHARACTER HALF-PORTRAIT (BOTTOM CENTER) */}
        <g transform="translate(500 845)">
          {/* Shoulders & warm tailored tweed jacket */}
          <path d="M -175 165 C -165 40, -105 8, 0 8 C 105 8, 165 40, 175 165 Z" fill="#2c4a52" stroke="#1c1917" strokeWidth="4" />
          {/* Crisp collar & terracotta tie */}
          <polygon points="-38,8 0,68 38,8" fill="#fffdf8" stroke="#1c1917" strokeWidth="3" />
          <polygon points="-10,32 10,32 16,135 0,152 -16,135" fill={accent} stroke="#1c1917" strokeWidth="2.5" />
          {/* Neck */}
          <rect x="-24" y="-38" width="48" height="52" rx="14" fill="#e2a884" stroke="#1c1917" strokeWidth="3.5" />
          {/* Expressive Head & Glasses glancing upward nervously at the hat tower */}
          <ellipse cx="0" cy="-98" rx="66" ry="74" fill="#e8b492" stroke="#1c1917" strokeWidth="4" />
          {/* Ears */}
          <circle cx="-66" cy="-94" r="14" fill="#e8b492" stroke="#1c1917" strokeWidth="3.2" />
          <circle cx="66" cy="-94" r="14" fill="#e8b492" stroke="#1c1917" strokeWidth="3.2" />
          {/* Round tortoiseshell glasses */}
          <circle cx="-26" cy="-102" r="20" fill="#ffffff" fillOpacity="0.45" stroke="#1c1917" strokeWidth="3.8" />
          <circle cx="26" cy="-102" r="20" fill="#ffffff" fillOpacity="0.45" stroke="#1c1917" strokeWidth="3.8" />
          <line x1="-6" y1="-102" x2="6" y2="-102" stroke="#1c1917" strokeWidth="3.8" />
          {/* Eyes looking UP toward the swaying tower */}
          <circle cx="-26" cy="-110" r="5" fill="#1c1917" />
          <circle cx="26" cy="-110" r="5" fill="#1c1917" />
          {/* Warm wry mouth & little sweat drop */}
          <path d="M -18 -58 Q 2 -50 20 -62" fill="none" stroke="#1c1917" strokeWidth="3.8" strokeLinecap="round" />
          <path d="M 86 -125 Q 98 -108 86 -98 Q 74 -108 86 -125 Z" fill="#60a5fa" stroke="#1c1917" strokeWidth="2.2" />
          {/* Hands raised slightly as if ready to catch the stack */}
          <ellipse cx="-142" cy="-22" rx="22" ry="26" fill="#e8b492" stroke="#1c1917" strokeWidth="3.5" />
          <ellipse cx="144" cy="-34" rx="22" ry="26" fill="#e8b492" stroke="#1c1917" strokeWidth="3.5" />
        </g>

        {/* EXAGGERATED TOWER OF 7 DISTINCT ROLE HATS BALANCING ON THE OWNER'S HEAD */}
        <g>
          {/* Hat 1 (Bottom): Bright Yellow Construction Hard Hat */}
          <g transform="translate(500 676) rotate(-2)">
            <path d="M -92 0 A 92 74 0 0 1 92 0 Z" fill="#f5c034" stroke="#1c1917" strokeWidth="4" />
            <rect x="-108" y="-4" width="216" height="16" rx="8" fill="#eab308" stroke="#1c1917" strokeWidth="4" />
            <rect x="-18" y="-72" width="36" height="68" rx="10" fill="#fde047" stroke="#1c1917" strokeWidth="3" />
          </g>

          {/* Hat 2: Green Accountant Sun Visor */}
          <g transform="translate(495 596) rotate(4)">
            <rect x="-82" y="-14" width="164" height="24" rx="6" fill="#ffffff" stroke="#1c1917" strokeWidth="3.5" />
            <path d="M -86 6 Q 0 42 106 8 L 82 -6 L -82 -6 Z" fill="#16a34a" fillOpacity="0.82" stroke="#1c1917" strokeWidth="3.5" />
          </g>

          {/* Hat 3: Navy Captain / CEO Peaked Cap with Brass Emblem */}
          <g transform="translate(506 535) rotate(-5)">
            <path d="M -98 -28 L 98 -28 L 82 26 L -82 26 Z" fill="#1e3a5f" stroke="#1c1917" strokeWidth="4" />
            <rect x="-84" y="18" width="168" height="18" fill="#0f172a" stroke="#1c1917" strokeWidth="3.5" />
            <path d="M -86 34 Q 0 58 86 34 Z" fill="#111827" stroke="#1c1917" strokeWidth="3.5" />
            <circle cx="0" cy="-2" r="14" fill="#f5c034" stroke="#1c1917" strokeWidth="2.5" />
          </g>

          {/* Hat 4: Puffy White Chef / Operations Toque */}
          <g transform="translate(492 430) rotate(6)">
            <circle cx="-46" cy="-22" r="38" fill="#fffdf8" stroke="#1c1917" strokeWidth="4" />
            <circle cx="0" cy="-38" r="42" fill="#fffdf8" stroke="#1c1917" strokeWidth="4" />
            <circle cx="46" cy="-22" r="38" fill="#fffdf8" stroke="#1c1917" strokeWidth="4" />
            <rect x="-66" y="-8" width="132" height="58" fill="#fffdf8" stroke="#1c1917" strokeWidth="4" />
            <line x1="-26" y1="2" x2="-26" y2="42" stroke="#1c1917" strokeWidth="2.2" opacity="0.35" />
            <line x1="26" y1="2" x2="26" y2="42" stroke="#1c1917" strokeWidth="2.2" opacity="0.35" />
          </g>

          {/* Hat 5: Crimson Creative Beret */}
          <g transform="translate(514 330) rotate(-9)">
            <ellipse cx="0" cy="0" rx="92" ry="34" fill={accent} stroke="#1c1917" strokeWidth="4" />
            <path d="M 0 -32 L 10 -50" stroke="#1c1917" strokeWidth="5" strokeLinecap="round" />
          </g>

          {/* Hat 6: Tall Charcoal Magritte Bowler Hat */}
          <g transform="translate(486 242) rotate(8)">
            <path d="M -62 18 C -62 -52, 62 -52, 62 18 Z" fill="#27272a" stroke="#1c1917" strokeWidth="4" />
            <rect x="-62" y="2" width="124" height="16" fill="#0f766e" stroke="#1c1917" strokeWidth="3" />
            <ellipse cx="0" cy="20" rx="88" ry="14" fill="#18181b" stroke="#1c1917" strokeWidth="3.5" />
          </g>

          {/* Hat 7 (Pinnacle): Tiny Tilted Gold Paper Crown */}
          <g transform="translate(504 148) rotate(-12)">
            <polygon points="-44,32 -54,-22 -18,4 0,-32 18,4 54,-22 44,32" fill="#f5b82e" stroke="#1c1917" strokeWidth="3.8" strokeLinejoin="round" />
            <circle cx="0" cy="14" r="6" fill={accent} />
          </g>
        </g>
      </svg>
    </EditorialArtworkCanvas>
  );
};

/* ============================================================================
   113. THE DECISION
   Painterly editorial gouache: a lone character standing at a dramatic road
   fork — stormy tangled scaffolding chaos on the left vs. sunlit terraced
   flourishing city on the right.
============================================================================ */
const TheDecision: React.FC<TemplateRenderProps> = ({ format, width, height, content }) => {
  const bg = content.bgColor || '#f2e6d0';
  const accent = content.accentColor || '#d97736';

  return (
    <EditorialArtworkCanvas
      format={format}
      width={width}
      height={height}
      bgColor={bg}
      inkColor="#1c1917"
      headline={content.headline}
      headlineFont="tpl-font-playfair"
      headlineAlign="center"
      headlinePosition="top"
      headlineScrim
      logoUrl={content.logoUrl}
      artworkUrl={content.artworkUrl}
      grainOpacity={0.14}
    >
      <svg viewBox="0 0 1200 760" preserveAspectRatio="xMidYMid slice" className="w-full h-full">
        <defs>
          <linearGradient id="s113-leftSky" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#1f2937" />
            <stop offset="100%" stopColor="#4b5563" />
          </linearGradient>
          <linearGradient id="s113-rightSky" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#fde68a" />
            <stop offset="100%" stopColor="#f59e0b" />
          </linearGradient>
        </defs>

        {/* Split Atmospheric Sky: Stormy Left vs Sunlit Golden Right */}
        <rect x="0" y="0" width="600" height="460" fill="url(#s113-leftSky)" />
        <rect x="600" y="0" width="600" height="460" fill="url(#s113-rightSky)" />
        {/* Soft painterly sky blend cloud along seam */}
        <ellipse cx="600" cy="210" rx="135" ry="260" fill="#cbd5e1" opacity="0.24" />

        {/* LEFT WORLD: Storm clouds, jagged lightning, crooked grey labyrinth towers & wind-blown papers */}
        <g>
          <path d="M 60 140 Q 120 70 210 115 Q 290 65 375 118 Q 445 100 475 160 L 50 160 Z" fill="#111827" opacity="0.82" />
          <polygon points="245,155 215,245 255,245 225,330 295,222 255,222" fill="#facc15" opacity="0.85" />
          {/* Crooked congested industrial towers */}
          <polygon points="90,460 120,240 205,255 185,460" fill="#334155" stroke="#0f172a" strokeWidth="3" />
          <polygon points="245,460 225,215 335,195 345,460" fill="#1e293b" stroke="#0f172a" strokeWidth="3" />
          <polygon points="365,460 390,290 468,308 445,460" fill="#475569" stroke="#0f172a" strokeWidth="3" />
          {/* Swirling dark ground */}
          <path d="M 0 435 Q 280 410 600 460 L 600 760 L 0 760 Z" fill="#374151" />
        </g>

        {/* RIGHT WORLD: Radiant Sun, Calm Terraced Green Hills & Flourishing Sunlit Architecture */}
        <g>
          <circle cx="965" cy="185" r="92" fill="#fffdf2" opacity="0.92" />
          <path d="M 600 460 Q 860 350 1200 410 L 1200 760 L 600 760 Z" fill="#2d7a69" />
          <path d="M 600 505 Q 920 435 1200 485 L 1200 760 L 600 760 Z" fill="#1f6153" />
          {/* Crisp sunlit architectural skyline on the bright horizon */}
          <rect x="820" y="295" width="66" height="125" fill="#fffdf5" stroke="#1f6153" strokeWidth="2.5" />
          <rect x="900" y="248" width="76" height="162" fill="#fef3c7" stroke="#1f6153" strokeWidth="2.5" />
          <rect x="990" y="315" width="64" height="105" fill="#fffdf5" stroke="#1f6153" strokeWidth="2.5" />
          {/* Cypress trees along sunlit ridge */}
          {[755, 785, 1085, 1125].map(tx => (
            <ellipse key={tx} cx={tx} cy="395" rx="14" ry="44" fill="#14532d" />
          ))}
        </g>

        {/* DRAMATIC Y-FORKED ROAD SPLITTING INTO BOTH WORLDS */}
        <path
          d="M 520 760 Q 570 615 565 555 Q 555 505 260 455 L 335 445 Q 578 485 600 520 Q 625 482 885 435 L 955 445 Q 655 508 640 558 Q 635 618 685 760 Z"
          fill="#f4e6cc"
          stroke="#1c1917"
          strokeWidth="3.5"
        />

        {/* Wooden Direction Signpost at the Exact Fork */}
        <g transform="translate(600 515)">
          <rect x="-5" y="-92" width="10" height="96" fill="#5c3a21" stroke="#1c1917" strokeWidth="2.5" />
          <polygon points="-5,-82 -76,-82 -90,-68 -76,-54 -5,-54" fill="#64748b" stroke="#1c1917" strokeWidth="2.5" />
          <polygon points="5,-66 84,-66 98,-52 84,-38 5,-38" fill="#f5b82e" stroke="#1c1917" strokeWidth="2.5" />
        </g>

        {/* LONE CHARACTER SEEN FROM BEHIND STANDING AT THE FORK IN A CRISP COAT */}
        <g transform="translate(600 668)">
          <ellipse cx="0" cy="54" rx="46" ry="12" fill="#1c1917" opacity="0.24" />
          <line x1="-12" y1="-2" x2="-15" y2="52" stroke="#18181b" strokeWidth="12" strokeLinecap="round" />
          <line x1="12" y1="-2" x2="15" y2="52" stroke="#18181b" strokeWidth="12" strokeLinecap="round" />
          <path d="M -28 -88 L 28 -88 L 38 8 L -38 8 Z" fill={accent} stroke="#1c1917" strokeWidth="3.5" />
          <circle cx="0" cy="-114" r="22" fill="#1c1917" />
          <rect x="34" y="-26" width="32" height="24" rx="3" fill="#451a03" stroke="#1c1917" strokeWidth="2.5" />
        </g>
      </svg>
    </EditorialArtworkCanvas>
  );
};

/* ============================================================================
   114. THE INVISIBLE TEAM
   Warm mid-century flat gouache: a calm central entrepreneur buoyed effortlessly
   by 8 expressive illustrated hands emerging from all sides holding tools of
   craft, strategy, and delegation.
============================================================================ */
const TheInvisibleTeam: React.FC<TemplateRenderProps> = ({ format, width, height, content }) => {
  const bg = content.bgColor || '#f4e7da';
  const accent = content.accentColor || '#c8553d';

  const sleeves = [
    { angle: -155, color: '#2a6f68', tool: 'pen' },
    { angle: -115, color: '#1d4ed8', tool: 'compass' },
    { angle: -65, color: '#d97706', tool: 'key' },
    { angle: -25, color: '#7c2d12', tool: 'coffee' },
    { angle: 25, color: '#0f766e', tool: 'clock' },
    { angle: 65, color: accent, tool: 'leaf' },
    { angle: 115, color: '#334155', tool: 'scroll' },
    { angle: 155, color: '#b45309', tool: 'star' },
  ];

  return (
    <EditorialArtworkCanvas
      format={format}
      width={width}
      height={height}
      bgColor={bg}
      inkColor="#1c1917"
      headline={content.headline}
      headlineFont="tpl-font-instrument"
      headlineAlign="center"
      headlinePosition="top"
      logoUrl={content.logoUrl}
      artworkUrl={content.artworkUrl}
      grainOpacity={0.15}
    >
      <svg viewBox="0 0 1000 1000" preserveAspectRatio="xMidYMid meet" className="w-full h-full overflow-visible">
        <rect x="-800" y="-400" width="2600" height="1800" fill={bg} />

        {/* Soft concentric editorial aura rings around central founder */}
        <circle cx="500" cy="515" r="245" fill="#ead5c2" opacity="0.6" />
        <circle cx="500" cy="515" r="172" fill="#fbf4eb" stroke="#1c1917" strokeWidth="2.5" strokeDasharray="8 8" opacity="0.65" />

        {/* 8 ILLUSTRATED ARMS & SUPPORTIVE HANDS EMERGING RADIAL-STYLE FROM EVERY EDGE */}
        {sleeves.map((s, idx) => (
          <g key={idx} transform={`translate(500 515) rotate(${s.angle})`}>
            {/* Tailored Sleeve reaching inward from edge */}
            <rect x="235" y="-26" width="380" height="52" rx="8" fill={s.color} stroke="#1c1917" strokeWidth="3.5" />
            {/* Crisp white shirt cuff */}
            <rect x="220" y="-28" width="24" height="56" rx="4" fill="#fffdf8" stroke="#1c1917" strokeWidth="3" />
            {/* Expressive open hand cradling/offering support */}
            <path
              d="M 220 -20 L 178 -22 C 166 -22, 166 -6, 178 -6 L 164 -4 C 154 -4, 154 12, 166 12 L 176 16 C 170 24, 182 28, 198 22 L 220 20 Z"
              fill={idx % 2 === 0 ? '#e5b08a' : '#c68663'}
              stroke="#1c1917"
              strokeWidth="3"
            />
            {/* Small symbolic object held neatly at fingertip */}
            <circle cx="136" cy="0" r="18" fill="#fffdf8" stroke={s.color} strokeWidth="3.5" />
            <circle cx="136" cy="0" r="7" fill={s.color} />
          </g>
        ))}

        {/* POISED CENTRAL ENTREPRENEUR SUPPORTED EFFORTLESSLY AT THE CORE */}
        <g transform="translate(500 525)">
          <circle cx="0" cy="-76" r="44" fill="#e5b08a" stroke="#1c1917" strokeWidth="3.8" />
          <path d="M -44 -82 C -42 -128, 44 -128, 44 -82 C 26 -96, -24 -96, -44 -82 Z" fill="#1c1917" />
          {/* Serene smiling expression */}
          <path d="M -18 -76 Q -12 -82 -6 -76" fill="none" stroke="#1c1917" strokeWidth="3.2" strokeLinecap="round" />
          <path d="M 6 -76 Q 12 -82 18 -76" fill="none" stroke="#1c1917" strokeWidth="3.2" strokeLinecap="round" />
          <path d="M -12 -56 Q 0 -46 12 -56" fill="none" stroke="#1c1917" strokeWidth="3.2" strokeLinecap="round" />
          {/* Tailored mustard-cream blazer */}
          <path d="M -68 74 C -64 -16, -42 -30, 0 -30 C 42 -30, 64 -16, 68 74 Z" fill="#1e293b" stroke="#1c1917" strokeWidth="3.8" />
          <polygon points="-18,-30 0,24 18,-30" fill="#fffdf8" stroke="#1c1917" strokeWidth="2.5" />
          <polygon points="-6,-12 6,-12 8,54 0,66 -8,54" fill={accent} />
        </g>
      </svg>
    </EditorialArtworkCanvas>
  );
};

/* ============================================================================
   115. THE OVERWHELMED OWNER
   Expressive ink-and-gouache visual chaos: a seated founder in the eye of an
   orbiting vortex of scarlet envelopes, ringing phones, bells, and notes.
============================================================================ */
const TheOverwhelmedOwner: React.FC<TemplateRenderProps> = ({ format, width, height, content }) => {
  const bg = content.bgColor || '#f5eee3';
  const accent = content.accentColor || '#dc2626';

  return (
    <EditorialArtworkCanvas
      format={format}
      width={width}
      height={height}
      bgColor={bg}
      inkColor="#1c1917"
      headline={content.headline}
      headlineFont="tpl-font-oswald"
      headlineAlign="left"
      headlinePosition="top"
      logoUrl={content.logoUrl}
      artworkUrl={content.artworkUrl}
      grainOpacity={0.16}
    >
      <svg viewBox="0 0 1000 1000" preserveAspectRatio="xMidYMid meet" className="w-full h-full overflow-visible">
        <rect x="-800" y="-400" width="2600" height="1800" fill={bg} />

        {/* Swirling Kinetic Ink Vortex Rings */}
        <g fill="none" stroke="#1c1917" strokeLinecap="round">
          <ellipse cx="500" cy="485" rx="375" ry="265" transform="rotate(-14 500 485)" strokeWidth="3" strokeDasharray="24 16" opacity="0.38" />
          <ellipse cx="500" cy="485" rx="290" ry="195" transform="rotate(11 500 485)" strokeWidth="3.5" strokeDasharray="18 14" opacity="0.48" />
          <ellipse cx="500" cy="485" rx="430" ry="335" transform="rotate(5 500 485)" strokeWidth="2.2" strokeDasharray="10 18" opacity="0.25" />
        </g>

        {/* ORBITING SWARM OF NOTIFICATIONS, RINGING PHONES, ENVELOPES & REQUESTS */}
        {/* 1. Ringing Red Vintage Phone (Top-Left) */}
        <g transform="translate(210 280) rotate(-18)">
          <path d="M -38 22 C -48 -14, 48 -14, 38 22 Z" fill={accent} stroke="#1c1917" strokeWidth="3.5" />
          <path d="M -48 -10 C -26 -34, 26 -34, 48 -10" fill="none" stroke="#1c1917" strokeWidth="14" strokeLinecap="round" />
          <path d="M -56 -28 Q -40 -48 -18 -46" fill="none" stroke={accent} strokeWidth="4" strokeLinecap="round" />
          <path d="M 56 -28 Q 40 -48 18 -46" fill="none" stroke={accent} strokeWidth="4" strokeLinecap="round" />
        </g>

        {/* 2. Vibrating Notification Bell (Top-Center) */}
        <g transform="translate(495 168) rotate(12)">
          <path d="M -36 28 C -34 -18, 34 -18, 36 28 Z" fill="#f59e0b" stroke="#1c1917" strokeWidth="3.5" />
          <circle cx="0" cy="36" r="10" fill="#1c1917" />
          <circle cx="28" cy="-14" r="16" fill={accent} stroke="#1c1917" strokeWidth="2.8" />
          <text x="28" y="-8" textAnchor="middle" fill="#ffffff" fontSize="18" fontWeight="900">9+</text>
        </g>

        {/* 3. Flying Urgent Envelope (Top-Right) */}
        <g transform="translate(785 265) rotate(16)">
          <rect x="-52" y="-34" width="104" height="68" rx="4" fill="#fffdf8" stroke="#1c1917" strokeWidth="3.5" />
          <polyline points="-52,-34 0,8 52,-34" fill="none" stroke={accent} strokeWidth="3.5" />
          <circle cx="48" cy="-30" r="14" fill={accent} stroke="#1c1917" strokeWidth="2.5" />
        </g>

        {/* 4. Floating Mobile Alert (Mid-Left) */}
        <g transform="translate(158 535) rotate(-12)">
          <rect x="-32" y="-56" width="64" height="112" rx="10" fill="#1e293b" stroke="#1c1917" strokeWidth="3.5" />
          <rect x="-24" y="-42" width="48" height="80" rx="4" fill="#e0f2fe" />
          <rect x="-18" y="-26" width="36" height="14" rx="3" fill={accent} />
          <rect x="-18" y="-4" width="36" height="14" rx="3" fill="#f59e0b" />
          <rect x="-18" y="18" width="36" height="14" rx="3" fill="#2563eb" />
        </g>

        {/* 5. Speech Bubble Clamoring Request (Mid-Right) */}
        <g transform="translate(835 515) rotate(-8)">
          <path d="M -56 -36 L 56 -36 L 56 26 L 12 26 L -12 52 L -12 26 L -56 26 Z" fill="#fef08a" stroke="#1c1917" strokeWidth="3.5" />
          <text x="0" y="8" textAnchor="middle" fill="#1c1917" fontSize="34" fontWeight="900">? ! ?</text>
        </g>

        {/* 6. Fluttering Paper Invoices & Sticky Notes (Lower Left & Right) */}
        <g transform="translate(238 765) rotate(20)">
          <rect x="-40" y="-48" width="80" height="96" fill="#ffffff" stroke="#1c1917" strokeWidth="3" />
          <line x1="-24" y1="-22" x2="24" y2="-22" stroke={accent} strokeWidth="5" />
          <line x1="-24" y1="0" x2="20" y2="0" stroke="#9ca3af" strokeWidth="4" />
          <line x1="-24" y1="20" x2="14" y2="20" stroke="#9ca3af" strokeWidth="4" />
        </g>
        <g transform="translate(762 745) rotate(-22)">
          <rect x="-42" y="-42" width="84" height="84" fill="#fda4af" stroke="#1c1917" strokeWidth="3" />
          <line x1="-24" y1="-10" x2="24" y2="-10" stroke="#1c1917" strokeWidth="3.5" />
          <line x1="-24" y1="12" x2="14" y2="12" stroke="#1c1917" strokeWidth="3.5" />
        </g>

        {/* CENTRAL OWNER SITTING AT SMALL DESK HOLDING HEAD IN THE EYE OF THE STORM */}
        <g transform="translate(500 570)">
          {/* Small wooden desk */}
          <rect x="-145" y="135" width="290" height="20" rx="3" fill="#78350f" stroke="#1c1917" strokeWidth="3.8" />
          <rect x="-125" y="155" width="16" height="140" fill="#451a03" stroke="#1c1917" strokeWidth="3" />
          <rect x="109" y="155" width="16" height="140" fill="#451a03" stroke="#1c1917" strokeWidth="3" />
          {/* Tilted steaming coffee cup on desk */}
          <rect x="62" y="102" width="32" height="33" rx="3" fill="#ffffff" stroke="#1c1917" strokeWidth="3" />

          {/* Sweating Overwhelmed Owner */}
          <path d="M -86 135 C -82 32, -52 10, 0 10 C 52 10, 82 32, 86 135 Z" fill="#2563eb" stroke="#1c1917" strokeWidth="4" />
          <circle cx="0" cy="-42" r="52" fill="#e6b08a" stroke="#1c1917" strokeWidth="4" />
          {/* Wild ruffled hair */}
          <path d="M -52 -54 C -48 -112, 48 -112, 52 -54 L 38 -76 L 14 -64 L 0 -86 L -22 -64 L -40 -76 Z" fill="#1c1917" />
          {/* Wide startled eyes & stressed grimace */}
          <circle cx="-18" cy="-44" r="9" fill="#ffffff" stroke="#1c1917" strokeWidth="2.8" />
          <circle cx="-18" cy="-44" r="3.5" fill="#1c1917" />
          <circle cx="18" cy="-44" r="9" fill="#ffffff" stroke="#1c1917" strokeWidth="2.8" />
          <circle cx="18" cy="-44" r="3.5" fill="#1c1917" />
          <path d="M -18 -14 Q -8 -22 0 -14 T 18 -14" fill="none" stroke="#1c1917" strokeWidth="3.5" strokeLinecap="round" />
          {/* Hands raised clutching sides of head */}
          <path d="M -78 72 L -74 -34 L -50 -34 L -52 68 Z" fill="#2563eb" stroke="#1c1917" strokeWidth="3.5" />
          <path d="M 78 72 L 74 -34 L 50 -34 L 52 68 Z" fill="#2563eb" stroke="#1c1917" strokeWidth="3.5" />
          <circle cx="-58" cy="-42" r="16" fill="#e6b08a" stroke="#1c1917" strokeWidth="3" />
          <circle cx="58" cy="-42" r="16" fill="#e6b08a" stroke="#1c1917" strokeWidth="3" />
        </g>
      </svg>
    </EditorialArtworkCanvas>
  );
};

/* ============================================================================
   116. THE QUIET WORKSPACE
   Serene Kinfolk/Japanese-editorial timber studio bathed in morning window
   light while graceful origami paper-birds quietly file routine tasks behind.
============================================================================ */
const TheQuietWorkspace: React.FC<TemplateRenderProps> = ({ format, width, height, content }) => {
  const bg = content.bgColor || '#f7f3ea';
  const accent = content.accentColor || '#2f6f5e';

  return (
    <EditorialArtworkCanvas
      format={format}
      width={width}
      height={height}
      bgColor={bg}
      inkColor="#1f2933"
      headline={content.headline}
      headlineFont="tpl-font-instrument"
      headlineAlign="left"
      headlinePosition="top"
      logoUrl={content.logoUrl}
      artworkUrl={content.artworkUrl}
      grainOpacity={0.14}
    >
      <svg viewBox="0 0 1200 760" preserveAspectRatio="xMidYMid slice" className="w-full h-full">
        {/* Serene sunlit plaster wall & warm oak floor */}
        <rect width="1200" height="545" fill={bg} />
        <rect y="545" width="1200" height="215" fill="#e5d5bc" />

        {/* Large Architectural Timber Window on Right pouring gentle sunlight across the studio */}
        <g>
          <rect x="740" y="74" width="350" height="390" fill="#d9edf2" stroke="#8b6b4a" strokeWidth="14" />
          <line x1="915" y1="74" x2="915" y2="464" stroke="#8b6b4a" strokeWidth="8" />
          <line x1="740" y1="268" x2="1090" y2="268" stroke="#8b6b4a" strokeWidth="8" />
          {/* Soft green tree canopy visible outside */}
          <circle cx="835" cy="365" r="78" fill="#6b9e84" opacity="0.6" />
          <circle cx="1005" cy="330" r="95" fill="#4f856d" opacity="0.55" />
          {/* Diagonal Sunbeam Wash streaming onto desk & floor */}
          <polygon points="740,74 1090,74 620,760 220,760" fill="#fff7d6" opacity="0.34" />
        </g>

        {/* Quiet Background Shelf & Delicate Origami Paper-Birds Filing Routine Tasks Effortlessly */}
        <rect x="115" y="255" width="485" height="12" rx="3" fill="#a47c56" />
        {/* Neat organized archive binders on shelf */}
        {[145, 175, 205, 245, 275].map((bx, i) => (
          <rect key={bx} x={bx} y="185" width="24" height="70" rx="2" fill={i % 2 === 0 ? accent : '#c89b6e'} opacity="0.88" />
        ))}
        {/* Delicate dotted breeze path of origami paper-birds carrying tiny envelopes into tidy file tray */}
        <path d="M 960 190 Q 755 120 560 195 T 340 218" fill="none" stroke={accent} strokeWidth="2.5" strokeDasharray="6 9" opacity="0.55" />
        {[
          { x: 675, y: 158, rot: -12 },
          { x: 515, y: 196, rot: 8 },
          { x: 378, y: 215, rot: -6 },
        ].map((b, i) => (
          <g key={i} transform={`translate(${b.x} ${b.y}) rotate(${b.rot})`}>
            <polygon points="-24,0 24,-10 0,14" fill="#ffffff" stroke="#1f2933" strokeWidth="2" />
            <polygon points="-4,2 14,-24 6,6" fill="#eef2f6" stroke="#1f2933" strokeWidth="2" />
          </g>
        ))}

        {/* Lush Potted Monstera Plant in Ceramic Planter */}
        <g transform="translate(155 480)">
          <polygon points="-38,0 38,0 28,88 -28,88" fill="#d97757" stroke="#1f2933" strokeWidth="3" />
          <ellipse cx="-26" cy="-42" rx="28" ry="44" transform="rotate(-24 -26 -42)" fill={accent} />
          <ellipse cx="22" cy="-54" rx="30" ry="48" transform="rotate(20 22 -54)" fill="#3b8873" />
          <ellipse cx="-4" cy="-82" rx="24" ry="38" fill="#235749" />
        </g>

        {/* WARM OAK STUDIO DESK & CALM OWNER FOCUSED ON MEANINGFUL WORK */}
        <g transform="translate(545 505)">
          {/* Oak desk */}
          <rect x="-250" y="0" width="500" height="22" rx="4" fill="#b08256" stroke="#1f2933" strokeWidth="3.2" />
          <rect x="-220" y="22" width="16" height="165" fill="#8b633e" stroke="#1f2933" strokeWidth="2.8" />
          <rect x="204" y="22" width="16" height="165" fill="#8b633e" stroke="#1f2933" strokeWidth="2.8" />
          {/* Open Sketchbook & Steaming Ceramic Mug */}
          <polygon points="-48,0 56,0 74,-22 -30,-22" fill="#fffdf8" stroke="#1f2933" strokeWidth="2.5" />
          <rect x="115" y="-34" width="28" height="34" rx="5" fill="#fffdf8" stroke="#1f2933" strokeWidth="2.5" />
          <path d="M 128 -44 Q 134 -58 128 -70" fill="none" stroke="#9ca3af" strokeWidth="2.5" strokeLinecap="round" />

          {/* Calm Owner Seated in Peaceful Focus */}
          <g transform="translate(-8 -65)">
            <circle cx="0" cy="-64" r="34" fill="#e5b18f" stroke="#1f2933" strokeWidth="3.2" />
            <path d="M -34 -72 C -32 -106, 32 -106, 34 -72 C 18 -82, -16 -82, -34 -72 Z" fill="#1f2933" />
            {/* Peaceful downcast eyes focused on sketchbook */}
            <path d="M -14 -60 Q -8 -54 -2 -60" fill="none" stroke="#1f2933" strokeWidth="2.8" strokeLinecap="round" />
            <path d="M 6 -60 Q 12 -54 18 -60" fill="none" stroke="#1f2933" strokeWidth="2.8" strokeLinecap="round" />
            {/* Cozy sage linen shirt */}
            <path d="M -56 65 C -52 -16, -34 -28, 0 -28 C 34 -28, 52 -16, 56 65 Z" fill={accent} stroke="#1f2933" strokeWidth="3.2" />
            {/* Relaxed hand holding pen on sketchbook */}
            <path d="M 38 14 L 18 52" stroke="#1f2933" strokeWidth="14" strokeLinecap="round" />
            <line x1="12" y1="54" x2="36" y2="34" stroke="#f5b82e" strokeWidth="4.5" strokeLinecap="round" />
          </g>
        </g>
      </svg>
    </EditorialArtworkCanvas>
  );
};

/* ============================================================================
   117. THE HUMAN CONNECTION
   Warm organic editorial gouache: two large figures reaching across a vibrant
   illustrated valley of homes, bridges, workshops & technology to shake hands.
============================================================================ */
const TheHumanConnection: React.FC<TemplateRenderProps> = ({ format, width, height, content }) => {
  const bg = content.bgColor || '#f5ede0';
  const accent = content.accentColor || '#cf5c36';

  return (
    <EditorialArtworkCanvas
      format={format}
      width={width}
      height={height}
      bgColor={bg}
      inkColor="#1c1917"
      headline={content.headline}
      headlineFont="tpl-font-fraunces"
      headlineAlign="center"
      headlinePosition="top"
      logoUrl={content.logoUrl}
      artworkUrl={content.artworkUrl}
      grainOpacity={0.15}
    >
      <svg viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice" className="w-full h-full">
        <rect width="1600" height="900" fill={bg} />

        {/* Radiant Warm Amber Sun Halo behind the central handshake */}
        <circle cx="800" cy="360" r="240" fill="#f5c678" opacity="0.52" />
        <circle cx="800" cy="360" r="158" fill="#fbe2b0" opacity="0.72" />

        {/* Painterly Rolling Valley Landscape dotted with homes, studios, bridges & cypress trees */}
        <path d="M 0 615 Q 420 500 800 580 T 1600 545 L 1600 900 L 0 900 Z" fill="#89a894" />
        <path d="M 0 695 Q 460 605 820 675 T 1600 635 L 1600 900 L 0 900 Z" fill="#2f6659" />

        {/* Miniature Illustrated Businesses, Stone Arch Bridge & Homes nestled in the valley */}
        <g stroke="#1c1917" strokeWidth="2.5">
          {/* Stone arch bridge across winding river */}
          <path d="M 650 675 Q 800 615 950 675 L 950 720 L 650 720 Z" fill="#e6d6bc" />
          <path d="M 745 720 A 55 48 0 0 1 855 720 Z" fill="#60a5fa" />
          {/* Left hillside workshop & homes */}
          <rect x="465" y="540" width="68" height="62" fill="#fffaf0" />
          <polygon points="455,540 499,502 543,540" fill={accent} />
          <rect x="558" y="562" width="54" height="52" fill="#fde68a" />
          <polygon points="550,562 585,532 620,562" fill="#1e3a5f" />
          {/* Right hillside studio & architectural tower */}
          <rect x="985" y="535" width="76" height="72" fill="#fffaf0" />
          <rect x="1078" y="492" width="64" height="115" fill="#e2e8f0" />
          <rect x="1092" y="514" width="14" height="18" fill="#f59e0b" />
          <rect x="1116" y="514" width="14" height="18" fill="#f59e0b" />
        </g>

        {/* TWO LARGE EXPRESSIVE FIGURES REACHING ACROSS THE VALLEY TO SHAKE HANDS */}
        {/* Left Figure (Terracotta Blazer) */}
        <g>
          <path d="M 70 900 L 125 460 C 145 365, 255 340, 325 385 L 405 900 Z" fill={accent} stroke="#1c1917" strokeWidth="4.5" />
          <circle cx="242" cy="272" r="76" fill="#e4ae89" stroke="#1c1917" strokeWidth="4.5" />
          <path d="M 168 258 C 176 178, 312 180, 318 258 C 282 232, 206 232, 168 258 Z" fill="#1c1917" />
          {/* Warm outstretched arm reaching gracefully to center */}
          <path d="M 310 420 Q 535 445 765 372 L 775 436 Q 535 516 285 496 Z" fill={accent} stroke="#1c1917" strokeWidth="4.5" />
        </g>

        {/* Right Figure (Deep Indigo Coat) */}
        <g>
          <path d="M 1530 900 L 1475 460 C 1455 365, 1345 340, 1275 385 L 1195 900 Z" fill="#1f3c5c" stroke="#1c1917" strokeWidth="4.5" />
          <circle cx="1358" cy="272" r="76" fill="#c68663" stroke="#1c1917" strokeWidth="4.5" />
          <path d="M 1282 258 C 1288 178, 1424 180, 1432 258 C 1394 232, 1318 232, 1282 258 Z" fill="#1c1917" />
          {/* Outstretched arm meeting at center */}
          <path d="M 1290 420 Q 1065 445 835 372 L 825 436 Q 1065 516 1315 496 Z" fill="#1f3c5c" stroke="#1c1917" strokeWidth="4.5" />
        </g>

        {/* CENTRAL WARM HANDSHAKE FOCAL POINT */}
        <g transform="translate(800 402)">
          <rect x="-56" y="-32" width="112" height="64" rx="28" fill="#e4ae89" stroke="#1c1917" strokeWidth="4.5" />
          <path d="M -20 -32 C 12 -32, 34 -12, 34 24 L -12 32 C -32 28, -42 10, -34 -14 Z" fill="#c68663" stroke="#1c1917" strokeWidth="3.8" />
          {/* Gentle golden radiating warmth lines */}
          <line x1="0" y1="-64" x2="0" y2="-92" stroke="#1c1917" strokeWidth="3.5" strokeLinecap="round" opacity="0.5" />
          <line x1="-42" y1="-54" x2="-60" y2="-76" stroke="#1c1917" strokeWidth="3.5" strokeLinecap="round" opacity="0.5" />
          <line x1="42" y1="-54" x2="60" y2="-76" stroke="#1c1917" strokeWidth="3.5" strokeLinecap="round" opacity="0.5" />
        </g>
      </svg>
    </EditorialArtworkCanvas>
  );
};

/* ============================================================================
   118. THE GROWING TEAM
   Modernist editorial: 5 collaborative team members using ladders & pulleys to
   assemble a radiant multi-arched pavilion, each adding a unique colored piece.
============================================================================ */
const TheGrowingTeam: React.FC<TemplateRenderProps> = ({ format, width, height, content }) => {
  const bg = content.bgColor || '#ebf0ec';
  const accent = content.accentColor || '#d45d3b';

  return (
    <EditorialArtworkCanvas
      format={format}
      width={width}
      height={height}
      bgColor={bg}
      inkColor="#1c242b"
      headline={content.headline}
      headlineFont="tpl-font-grotesk"
      headlineAlign="left"
      headlinePosition="top"
      logoUrl={content.logoUrl}
      artworkUrl={content.artworkUrl}
      grainOpacity={0.15}
    >
      <svg viewBox="0 0 1000 1000" preserveAspectRatio="xMidYMid meet" className="w-full h-full overflow-visible">
        <rect x="-800" y="-400" width="2600" height="1800" fill={bg} />
        <rect x="-800" y="815" width="2600" height="600" fill="#d7dfd9" />
        <line x1="-800" y1="815" x2="1800" y2="815" stroke="#1c242b" strokeWidth="2.5" strokeOpacity="0.32" />

        {/* COLLABORATIVELY ASSEMBLED MULTI-ARCHED ARCHITECTURAL PAVILION */}
        <g stroke="#1c242b" strokeWidth="3.5">
          {/* Base Foundation Terrace */}
          <rect x="235" y="745" width="530" height="70" fill="#1f3547" />
          {/* Left Cobalt Column Block */}
          <rect x="265" y="535" width="125" height="210" fill="#2b5f8c" />
          <path d="M 295 745 L 295 625 A 32 32 0 0 1 360 625 L 360 745 Z" fill="#ebf0ec" />
          {/* Center Warm Cream Archway */}
          <rect x="390" y="495" width="220" height="250" fill="#faf5eb" />
          <path d="M 435 745 L 435 605 A 65 65 0 0 1 565 605 L 565 745 Z" fill="#e2b04a" />
          {/* Right Sage Timber Block */}
          <rect x="610" y="535" width="125" height="210" fill="#3a7d6c" />
          <circle cx="672" cy="615" r="30" fill="#faf5eb" />

          {/* Second Story Terracotta Gallery (already placed on left/center) */}
          <rect x="305" y="345" width="285" height="150" fill={accent} />
          <rect x="345" y="382" width="52" height="76" rx="26" fill="#fef3c7" />
          <rect x="422" y="382" width="52" height="76" rx="26" fill="#fef3c7" />
          <rect x="499" y="382" width="52" height="76" rx="26" fill="#fef3c7" />

          {/* Golden Keystone Roof Crown being lowered into place at top center! */}
          <g transform="translate(500 225) rotate(-5)">
            <polygon points="-135,58 0,-42 135,58" fill="#f2b84b" />
            <circle cx="0" cy="18" r="22" fill="#faf5eb" />
          </g>
        </g>

        {/* Pulley Rope & Timber Crane Arm guiding the Golden Roof Piece */}
        <line x1="500" y1="75" x2="500" y2="184" stroke="#1c242b" strokeWidth="4" strokeDasharray="8 6" />
        <line x1="340" y1="75" x2="660" y2="75" stroke="#1c242b" strokeWidth="6" />

        {/* Wooden Ladder leaned on right wing */}
        <g stroke="#78350f" strokeWidth="5">
          <line x1="785" y1="815" x2="715" y2="475" />
          <line x1="815" y1="815" x2="745" y2="475" />
          {[0, 1, 2, 3, 4, 5, 6].map(r => (
            <line key={r} x1={776 - r * 10} y1={775 - r * 46} x2={806 - r * 10} y2={775 - r * 46} strokeWidth="3.5" />
          ))}
        </g>

        {/* 5 DIVERSE TEAM MEMBERS EACH CONTRIBUTING A UNIQUE PIECE */}
        {/* Person 1 (Ground Left): Carrying a vibrant coral arch piece */}
        <g transform="translate(155 745)">
          <circle cx="0" cy="-64" r="16" fill="#c68663" stroke="#1c242b" strokeWidth="2.8" />
          <path d="M -18 -46 L 18 -46 L 22 18 L -22 18 Z" fill="#1d4ed8" stroke="#1c242b" strokeWidth="2.8" />
          <line x1="-8" y1="18" x2="-16" y2="70" stroke="#1c242b" strokeWidth="8" strokeLinecap="round" />
          <line x1="10" y1="18" x2="18" y2="70" stroke="#1c242b" strokeWidth="8" strokeLinecap="round" />
          <path d="M -38 -84 A 42 42 0 0 1 46 -84 Z" fill={accent} stroke="#1c242b" strokeWidth="3" />
        </g>

        {/* Person 2 (Standing on Second Story Roof): Reaching up to guide the golden crown */}
        <g transform="translate(362 292)">
          <circle cx="0" cy="-42" r="14" fill="#e5b08a" stroke="#1c242b" strokeWidth="2.5" />
          <path d="M -14 -26 L 14 -26 L 18 22 L -18 22 Z" fill="#0f766e" stroke="#1c242b" strokeWidth="2.5" />
          <line x1="12" y1="-16" x2="42" y2="-48" stroke="#0f766e" strokeWidth="8" strokeLinecap="round" />
          <line x1="-6" y1="22" x2="-10" y2="54" stroke="#1c242b" strokeWidth="7" strokeLinecap="round" />
          <line x1="8" y1="22" x2="14" y2="54" stroke="#1c242b" strokeWidth="7" strokeLinecap="round" />
        </g>

        {/* Person 3 (Right Balcony): Holding a bright teal window module ready to slot in */}
        <g transform="translate(658 468)">
          <circle cx="0" cy="-42" r="14" fill="#e5b08a" stroke="#1c242b" strokeWidth="2.5" />
          <path d="M -15 -26 L 15 -26 L 18 24 L -18 24 Z" fill="#f59e0b" stroke="#1c242b" strokeWidth="2.5" />
          <rect x="-54" y="-36" width="44" height="44" rx="4" fill="#38bdf8" stroke="#1c242b" strokeWidth="2.8" />
          <line x1="-6" y1="24" x2="-8" y2="66" stroke="#1c242b" strokeWidth="7" strokeLinecap="round" />
          <line x1="8" y1="24" x2="10" y2="66" stroke="#1c242b" strokeWidth="7" strokeLinecap="round" />
        </g>

        {/* Person 4 (Climbing Right Ladder): Carrying a green leafy roof tree */}
        <g transform="translate(768 625)">
          <circle cx="0" cy="-38" r="14" fill="#c68663" stroke="#1c242b" strokeWidth="2.5" />
          <path d="M -14 -22 L 14 -22 L 16 24 L -16 24 Z" fill={accent} stroke="#1c242b" strokeWidth="2.5" />
          <circle cx="28" cy="-32" r="24" fill="#2d7a5b" stroke="#1c242b" strokeWidth="2.8" />
        </g>

        {/* Person 5 (Ground Right): Pulling the pulley rope steadily */}
        <g transform="translate(868 745)">
          <circle cx="0" cy="-64" r="16" fill="#e5b08a" stroke="#1c242b" strokeWidth="2.8" />
          <path d="M -18 -46 L 18 -46 L 22 18 L -22 18 Z" fill="#1e293b" stroke="#1c242b" strokeWidth="2.8" />
          <line x1="-10" y1="18" x2="-22" y2="70" stroke="#1c242b" strokeWidth="8" strokeLinecap="round" />
          <line x1="10" y1="18" x2="18" y2="70" stroke="#1c242b" strokeWidth="8" strokeLinecap="round" />
          <line x1="-18" y1="-26" x2="-208" y2="-670" stroke="#1c242b" strokeWidth="3.5" opacity="0.55" />
        </g>
      </svg>
    </EditorialArtworkCanvas>
  );
};

/* ============================================================================
   119. THE LEARNING CURVE
   Continuous ascending hillside narrative: one character evolving from
   stumbling beginner -> steady builder -> poised visionary atop a sunlit ridge.
============================================================================ */
const TheLearningCurve: React.FC<TemplateRenderProps> = ({ format, width, height, content }) => {
  const bg = content.bgColor || '#f2ece1';
  const accent = content.accentColor || '#d96b43';

  return (
    <EditorialArtworkCanvas
      format={format}
      width={width}
      height={height}
      bgColor={bg}
      inkColor="#1c1917"
      headline={content.headline}
      headlineFont="tpl-font-instrument"
      headlineAlign="left"
      headlinePosition="top"
      logoUrl={content.logoUrl}
      artworkUrl={content.artworkUrl}
      grainOpacity={0.14}
    >
      <svg viewBox="0 0 1200 760" preserveAspectRatio="xMidYMid slice" className="w-full h-full">
        <defs>
          <linearGradient id="s119-sky" x1="0" y1="1" x2="1" y2="0">
            <stop offset="0%" stopColor="#d8dfe5" />
            <stop offset="55%" stopColor={bg} />
            <stop offset="100%" stopColor="#f9d89c" />
          </linearGradient>
        </defs>

        <rect width="1200" height="760" fill="url(#s119-sky)" />
        {/* Warm rising sun behind the peak */}
        <circle cx="995" cy="195" r="115" fill="#fff7dc" opacity="0.9" />

        {/* Distant layered mountain silhouettes */}
        <path d="M 0 650 Q 260 540 520 575 T 1200 320 L 1200 760 L 0 760 Z" fill="#8ea39f" opacity="0.4" />

        {/* THE CONTINUOUS SWEEPING S-CURVE LEARNING HILLSIDE */}
        <path
          d="M 0 660 C 210 665, 315 585, 515 475 C 715 365, 815 265, 1200 248 L 1200 760 L 0 760 Z"
          fill="#2d5b54"
          stroke="#1c1917"
          strokeWidth="3.5"
        />
        {/* Golden winding trail tracing the exact ascent curve */}
        <path
          d="M 45 660 C 225 660, 330 582, 520 475 C 715 365, 825 270, 1135 252"
          fill="none"
          stroke="#f5c663"
          strokeWidth="12"
          strokeLinecap="round"
        />

        {/* STAGE 1 (Lower Left — Beginner): Stumbling & juggling scattered sheets/books */}
        <g transform="translate(185 602)">
          {/* Dropped loose papers & books on slope */}
          <rect x="-78" y="28" width="32" height="22" transform="rotate(-18 -62 39)" fill="#ffffff" stroke="#1c1917" strokeWidth="2.2" />
          <rect x="38" y="18" width="34" height="24" transform="rotate(14 55 30)" fill="#fef08a" stroke="#1c1917" strokeWidth="2.2" />
          {/* Figure leaning awkwardly with wobbly stack */}
          <circle cx="0" cy="-64" r="16" fill="#e5b08a" stroke="#1c1917" strokeWidth="2.5" />
          <path d="M -18 -46 L 16 -46 L 24 10 L -14 10 Z" fill="#64748b" stroke="#1c1917" strokeWidth="2.5" />
          <line x1="-6" y1="10" x2="-22" y2="52" stroke="#1c1917" strokeWidth="7" strokeLinecap="round" />
          <line x1="12" y1="10" x2="26" y2="48" stroke="#1c1917" strokeWidth="7" strokeLinecap="round" />
          <rect x="16" y="-42" width="34" height="26" transform="rotate(24 33 -29)" fill="#ffffff" stroke="#1c1917" strokeWidth="2.2" />
        </g>

        {/* STAGE 2 (Mid-Slope — Practitioner): Striding confidently upward with rolled blueprint */}
        <g transform="translate(555 415)">
          <circle cx="0" cy="-68" r="16" fill="#e5b08a" stroke="#1c1917" strokeWidth="2.5" />
          <path d="M -18 -50 L 18 -50 L 22 10 L -18 10 Z" fill="#1d4ed8" stroke="#1c1917" strokeWidth="2.5" />
          <line x1="-8" y1="10" x2="-24" y2="54" stroke="#1c1917" strokeWidth="7.5" strokeLinecap="round" />
          <line x1="10" y1="10" x2="24" y2="48" stroke="#1c1917" strokeWidth="7.5" strokeLinecap="round" />
          {/* Rolled blueprint tucked confidently under arm */}
          <rect x="-12" y="-32" width="58" height="14" rx="6" transform="rotate(-18 17 -25)" fill="#fef3c7" stroke="#1c1917" strokeWidth="2.2" />
        </g>

        {/* STAGE 3 (Summit Ridge — Master/Strategist): Poised, upright & holding golden compass/telescope */}
        <g transform="translate(975 196)">
          <circle cx="0" cy="-76" r="18" fill="#e5b08a" stroke="#1c1917" strokeWidth="2.8" />
          <path d="M -22 -56 L 22 -56 L 28 16 L -26 16 Z" fill={accent} stroke="#1c1917" strokeWidth="2.8" />
          <line x1="-10" y1="16" x2="-12" y2="62" stroke="#1c1917" strokeWidth="8" strokeLinecap="round" />
          <line x1="10" y1="16" x2="14" y2="62" stroke="#1c1917" strokeWidth="8" strokeLinecap="round" />
          {/* Raised arm pointing toward bright horizon */}
          <line x1="18" y1="-40" x2="64" y2="-66" stroke={accent} strokeWidth="10" strokeLinecap="round" />
          {/* Crisp flag planted on summit */}
          <line x1="-58" y1="-88" x2="-58" y2="62" stroke="#1c1917" strokeWidth="4" />
          <polygon points="-58,-88 8,-66 -58,-44" fill="#f5c663" stroke="#1c1917" strokeWidth="2.5" />
        </g>
      </svg>
    </EditorialArtworkCanvas>
  );
};

/* ============================================================================
   120. ONE STEP FORWARD
   Minimalist, emotionally resonant composition: generous negative space with a
   lone silhouette mid-stride stepping across a dark chasm from grey stone onto
   a glowing golden-terracotta plateau.
============================================================================ */
const OneStepForward: React.FC<TemplateRenderProps> = ({ format, width, height, content }) => {
  const bg = content.bgColor || '#141a24';
  const accent = content.accentColor || '#f2a649';

  return (
    <EditorialArtworkCanvas
      format={format}
      width={width}
      height={height}
      bgColor={bg}
      inkColor="#fbf6eb"
      dark
      headline={content.headline}
      headlineFont="tpl-font-instrument"
      headlineAlign="left"
      headlinePosition="top"
      logoUrl={content.logoUrl}
      artworkUrl={content.artworkUrl}
      grainOpacity={0.14}
    >
      <svg viewBox="0 0 1000 1000" preserveAspectRatio="xMidYMid meet" className="w-full h-full overflow-visible">
        <defs>
          <linearGradient id="s120-sky" x1="0" y1="0.5" x2="1" y2="0.4">
            <stop offset="0%" stopColor={bg} />
            <stop offset="52%" stopColor="#1e293b" />
            <stop offset="82%" stopColor="#b4532a" />
            <stop offset="100%" stopColor={accent} />
          </linearGradient>
          <radialGradient id="s120-glow" cx="84%" cy="56%" r="48%">
            <stop offset="0%" stopColor="#fff3c4" stopOpacity="0.92" />
            <stop offset="45%" stopColor={accent} stopOpacity="0.48" />
            <stop offset="100%" stopColor={accent} stopOpacity="0" />
          </radialGradient>
        </defs>

        {/* Minimalist Dual-Tone Emotional Horizon (edge-to-edge bleed) */}
        <rect x="-800" y="-450" width="2600" height="1900" fill="url(#s120-sky)" />
        <circle cx="840" cy="540" r="390" fill="url(#s120-glow)" />
        <circle cx="835" cy="535" r="96" fill="#fff8de" opacity="0.92" />

        {/* Left Muted Monochrome Cliff Ledge (where the traveler leaves behind) */}
        <polygon points="-800,665 422,665 392,1450 -800,1450" fill="#222b38" stroke="#334155" strokeWidth="2.5" />
        <polygon points="-800,665 422,665 414,688 -800,688" fill="#475569" />

        {/* Right Glowing Warm Sunlit Plateau (destination) */}
        <polygon points="598,645 1800,645 1800,1450 628,1450" fill="#9a3412" />
        <polygon points="598,645 1800,645 1800,676 606,676" fill={accent} />
        <line x1="598" y1="645" x2="1800" y2="645" stroke="#fff7d6" strokeWidth="4" />

        {/* LONE CRISP SILHOUETTE TAKING ONE BRAVE STEP ACROSS THE GAP */}
        <g transform="translate(502 585)">
          {/* Trailing leg pushing off grey stone */}
          <path d="M -18 -2 L -86 80 L -68 82 L -2 8 Z" fill="#090d14" />
          {/* Leading leg landing decisively onto the sunlit golden plateau */}
          <path d="M 6 -4 L 106 62 L 116 48 L 22 -14 Z" fill="#090d14" />
          {/* Flowing coat & poised torso leaning forward into the light */}
          <path d="M -28 -88 L 16 -84 L 22 4 L -48 22 Z" fill="#090d14" />
          {/* Subtle golden rim-light along front silhouette edge */}
          <path d="M 16 -84 L 22 4" stroke="#fff3c4" strokeWidth="3.5" strokeLinecap="round" />
          {/* Head looking straight toward the bright horizon */}
          <circle cx="0" cy="-112" r="20" fill="#090d14" />
          <path d="M 12 -128 A 20 20 0 0 1 16 -98" fill="none" stroke="#fff3c4" strokeWidth="3" strokeLinecap="round" />
        </g>
      </svg>
    </EditorialArtworkCanvas>
  );
};

/* ============================================================================
   BATCH 2 REGISTRY EXPORT (Templates 111–120: Human-Centered Storytelling)
============================================================================ */
export const STORYTELLING_BATCH_2: TemplateDefinition[] = [
  {
    id: 'story-111-day-in-the-life',
    name: 'A Day in the Life',
    category: 'Personal branding',
    tags: ['human-storytelling', 'editorial-illustration', 'text-free', 'panoramic', 'founder', 'routine'],
    supportedFormats: ['blog', 'landscape', 'square', 'portrait'],
    defaultFormat: 'blog',
    defaultContent: storyDefaults({ bgColor: '#f5dfbf', accentColor: '#d96b43' }),
    fields: buildStoryFields({
      bgSwatches: ['#f5dfbf', '#e8dfd1', '#dbe7ee', '#f2dfd7'],
      accentSwatches: ['#d96b43', '#2563eb', '#0f766e', '#b45309'],
    }),
    component: ADayInTheLife,
  },
  {
    id: 'story-112-wearing-too-many-hats',
    name: 'Wearing Too Many Hats',
    category: 'Conceptual illustrations',
    tags: ['human-storytelling', 'editorial-illustration', 'text-free', 'entrepreneur', 'multitasking'],
    supportedFormats: ['portrait', 'square', 'landscape', 'blog'],
    defaultFormat: 'portrait',
    defaultContent: storyDefaults({ bgColor: '#f5eee0', accentColor: '#d14932' }),
    fields: buildStoryFields({
      bgSwatches: ['#f5eee0', '#ebeef2', '#f2e8e4', '#e8efe9'],
      accentSwatches: ['#d14932', '#1d4ed8', '#0f766e', '#b45309'],
    }),
    component: WearingTooManyHats,
  },
  {
    id: 'story-113-the-decision',
    name: 'The Decision',
    category: 'Problem vs. solution',
    tags: ['human-storytelling', 'editorial-illustration', 'text-free', 'crossroads', 'strategy', 'choice'],
    supportedFormats: ['landscape', 'blog', 'square', 'portrait'],
    defaultFormat: 'landscape',
    defaultContent: storyDefaults({ bgColor: '#f2e6d0', accentColor: '#d97736' }),
    fields: buildStoryFields({
      bgSwatches: ['#f2e6d0', '#e8edf2', '#f3e5d8'],
      accentSwatches: ['#d97736', '#dc2626', '#2563eb', '#0f766e'],
    }),
    component: TheDecision,
  },
  {
    id: 'story-114-invisible-team',
    name: 'The Invisible Team',
    category: 'Conceptual illustrations',
    tags: ['human-storytelling', 'editorial-illustration', 'text-free', 'delegation', 'support', 'teamwork'],
    supportedFormats: ['square', 'portrait', 'landscape', 'blog'],
    defaultFormat: 'square',
    defaultContent: storyDefaults({ bgColor: '#f4e7da', accentColor: '#c8553d' }),
    fields: buildStoryFields({
      bgSwatches: ['#f4e7da', '#eef2ee', '#e9eef4', '#f6efe2'],
      accentSwatches: ['#c8553d', '#0f766e', '#1d4ed8', '#b45309'],
    }),
    component: TheInvisibleTeam,
  },
  {
    id: 'story-115-overwhelmed-owner',
    name: 'The Overwhelmed Owner',
    category: 'Problem vs. solution',
    tags: ['human-storytelling', 'editorial-illustration', 'text-free', 'notifications', 'burnout', 'chaos'],
    supportedFormats: ['square', 'portrait', 'landscape', 'blog'],
    defaultFormat: 'square',
    defaultContent: storyDefaults({ bgColor: '#f5eee3', accentColor: '#dc2626' }),
    fields: buildStoryFields({
      bgSwatches: ['#f5eee3', '#f1f3f5', '#f5e9e4', '#ecefe9'],
      accentSwatches: ['#dc2626', '#d97706', '#7c3aed', '#0f766e'],
    }),
    component: TheOverwhelmedOwner,
  },
  {
    id: 'story-116-quiet-workspace',
    name: 'The Quiet Workspace',
    category: 'Editorial and magazine-style',
    tags: ['human-storytelling', 'editorial-illustration', 'calm', 'automation', 'focus', 'studio'],
    supportedFormats: ['landscape', 'blog', 'square', 'portrait'],
    defaultFormat: 'landscape',
    defaultContent: storyDefaults({
      headline: 'Space for real work.',
      bgColor: '#f7f3ea',
      accentColor: '#2f6f5e',
    }),
    fields: buildStoryFields({
      bgSwatches: ['#f7f3ea', '#f2ece1', '#edf2f0', '#f6efe9'],
      accentSwatches: ['#2f6f5e', '#1d4ed8', '#b45309', '#9f1239'],
    }),
    component: TheQuietWorkspace,
  },
  {
    id: 'story-117-human-connection',
    name: 'The Human Connection',
    category: 'Personal branding',
    tags: ['human-storytelling', 'editorial-illustration', 'text-free', 'partnership', 'trust', 'handshake'],
    supportedFormats: ['blog', 'landscape', 'square', 'portrait'],
    defaultFormat: 'blog',
    defaultContent: storyDefaults({ bgColor: '#f5ede0', accentColor: '#cf5c36' }),
    fields: buildStoryFields({
      bgSwatches: ['#f5ede0', '#eef3ef', '#f2e8df', '#e9eef4'],
      accentSwatches: ['#cf5c36', '#b45309', '#0f766e', '#7c3aed'],
    }),
    component: TheHumanConnection,
  },
  {
    id: 'story-118-growing-team',
    name: 'The Growing Team',
    category: 'Conceptual illustrations',
    tags: ['human-storytelling', 'editorial-illustration', 'text-free', 'collaboration', 'building', 'culture'],
    supportedFormats: ['square', 'portrait', 'landscape', 'blog'],
    defaultFormat: 'square',
    defaultContent: storyDefaults({ bgColor: '#ebf0ec', accentColor: '#d45d3b' }),
    fields: buildStoryFields({
      bgSwatches: ['#ebf0ec', '#f3ede2', '#e9eff5', '#f3e9e6'],
      accentSwatches: ['#d45d3b', '#1d4ed8', '#0f766e', '#b45309'],
    }),
    component: TheGrowingTeam,
  },
  {
    id: 'story-119-learning-curve',
    name: 'The Learning Curve',
    category: 'Educational and informational',
    tags: ['human-storytelling', 'editorial-illustration', 'growth', 'mastery', 'journey', 'progression'],
    supportedFormats: ['landscape', 'blog', 'square', 'portrait'],
    defaultFormat: 'landscape',
    defaultContent: storyDefaults({
      headline: 'Mastery takes elevation.',
      bgColor: '#f2ece1',
      accentColor: '#d96b43',
    }),
    fields: buildStoryFields({
      bgSwatches: ['#f2ece1', '#edf1f5', '#f4ebe4', '#eaf0ec'],
      accentSwatches: ['#d96b43', '#2563eb', '#0f766e', '#b45309'],
    }),
    component: TheLearningCurve,
  },
  {
    id: 'story-120-one-step-forward',
    name: 'One Step Forward',
    category: 'Editorial and magazine-style',
    tags: ['human-storytelling', 'editorial-illustration', 'text-free', 'courage', 'leap', 'minimal'],
    supportedFormats: ['portrait', 'square', 'landscape', 'blog'],
    defaultFormat: 'portrait',
    defaultContent: storyDefaults({ bgColor: '#141a24', accentColor: '#f2a649' }),
    fields: buildStoryFields({
      bgSwatches: ['#141a24', '#181421', '#111e1d', '#1c1917'],
      accentSwatches: ['#f2a649', '#e76f51', '#38bdf8', '#34d399'],
    }),
    component: OneStepForward,
  },
];
