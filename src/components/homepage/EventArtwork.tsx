'use client';

export interface CardPalette {
  accent: string;
  ink: string;
  secondary: string;
  bgTop: string;
  bgBottom: string;
  shadow: string;
}

export function getEventPalette(title: string, category?: string): CardPalette {
  if (
    category?.startsWith('01') ||
    ['HACKATHON', 'PAPER PRESENTATION', 'PROMPT CHALLENGE', 'QUIZ'].includes(
      title
    )
  ) {
    // Technical competitions share one dark teal palette.
    return {
      accent: '#67f4de',
      ink: '#022d36',
      secondary: '#b8fff1',
      bgTop: '#022d36',
      bgBottom: '#022d36',
      shadow: 'rgba(103, 244, 222, 0.22)',
    };
  }

  if (
    category?.startsWith('02') ||
    ['TREASURE HUNT', 'ESCAPE ROOM', 'MINI MILITIA', 'eFOOTBALL', 'PUBG', 'GAME CENTER'].includes(title)
  ) {
    // Gaming cards share the crimson and ember palette from the Treasure Hunt art.
    return {
      accent: '#ff4b35',
      ink: '#28070d',
      secondary: '#ffad3d',
      bgTop: '#26050c',
      bgBottom: '#26050c',
      shadow: 'rgba(255, 75, 53, 0.28)',
    };
  }

  // Create, learn and explore cards share the green swatch palette.
  return {
    accent: '#8bd12f',
    ink: '#142307',
    secondary: '#c6f57a',
    bgTop: '#243b0b',
    bgBottom: '#142307',
    shadow: 'rgba(139, 209, 47, 0.28)',
  };
}

const EVENT_PHOTOS: Record<string, string> = {
  HACKATHON: '/images/events/hackathon-poster.jpeg',
  'PAPER PRESENTATION': '/images/events/paper-presentation.jpg',
  'PROMPT CHALLENGE': '/images/events/prompt-challenge.jpg',
  QUIZ: '/images/events/quiz.jpg',
  'TREASURE HUNT': '/images/events/treasure-hunt.jpg',
  'ESCAPE ROOM': '/images/events/escape-room.jpg',
  'MINI MILITIA': '/images/events/mini-militia.jpg',
  eFOOTBALL: '/images/events/efootball.jpg',
  PUBG: '/images/events/pubg.jpg',
  'GAME CENTER': '/images/events/game-center.jpg',
  'SPOT VIDEO & VIDEOGRAPHY': '/images/events/spot-video.jpg',
  'QUANTUM COMPUTING': '/images/events/quantum-computing.jpg',
  'AI DIGITAL MARKETING': '/images/events/ai-digital-marketing.jpg',
  'STOCK MARKET & TRADING': '/images/events/stock-market.jpg',
  'TECH STALLS & EXPO': '/images/events/tech-stalls.jpg',
  'CULTURAL & CLOSING': '/images/events/cultural-closing.jpg',
};

const RIGHT_ALIGNED_PHOTOS = new Set([
  'SPOT VIDEO & VIDEOGRAPHY',
  'QUANTUM COMPUTING',
  'AI DIGITAL MARKETING',
  'STOCK MARKET & TRADING',
  'TECH STALLS & EXPO',
  'CULTURAL & CLOSING',
]);

/**
 * Colorful retro-comic / sci-fi trading-card illustrations for all 16 Technora 4.0 events.
 */
export function EventArtwork({ title }: { title: string }) {
  const photoSrc = EVENT_PHOTOS[title];
  if (photoSrc) {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={photoSrc}
        alt={title}
        className="h-full w-full object-cover object-center"
        style={{ objectPosition: RIGHT_ALIGNED_PHOTOS.has(title) ? 'left center' : 'center center' }}
        loading="lazy"
      />
    );
  }

  const pal = getEventPalette(title);

  const scene = (children: React.ReactNode) => (
    <svg
      viewBox="0 0 160 112"
      preserveAspectRatio="xMidYMid slice"
      className="h-full w-full"
      fill="none"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={`sky-${title.replace(/\W+/g, '')}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={pal.bgTop} />
          <stop offset="68%" stopColor={pal.bgBottom} />
          <stop offset="100%" stopColor="#090218" />
        </linearGradient>
      </defs>
      {/* Colorful Sky + Ground Horizon */}
      <rect width="160" height="112" fill={`url(#sky-${title.replace(/\W+/g, '')})`} />
      <circle cx="132" cy="22" r="14" fill={pal.accent} fillOpacity="0.16" />
      <circle cx="28" cy="24" r="1.5" fill="#ffffff" fillOpacity="0.8" />
      <circle cx="110" cy="14" r="1.5" fill={pal.accent} fillOpacity="0.9" />
      <circle cx="142" cy="36" r="1.2" fill="#ffffff" fillOpacity="0.65" />
      {/* Ground plane */}
      <path d="M0 84 Q80 78 160 84 L160 112 L0 112 Z" fill="#0d0321" fillOpacity="0.85" />
      <path d="M0 84 Q80 78 160 84" stroke={pal.accent} strokeOpacity="0.5" strokeWidth="1.2" />
      {children}
    </svg>
  );

  switch (title) {
    case 'PROMPT CHALLENGE':
      return scene(
        <>
          {/* Neural Brain Glow */}
          <circle cx="80" cy="28" r="16" fill="#a855f7" fillOpacity="0.35" stroke="#f472b6" strokeWidth="2" />
          <circle cx="74" cy="25" r="5" fill="#38bdf8" />
          <circle cx="86" cy="25" r="5" fill="#cbf838" />
          <circle cx="80" cy="33" r="4" fill="#fbbf24" />
          <line x1="80" y1="44" x2="80" y2="52" stroke="#cbf838" strokeWidth="2.5" />
          {/* Terminal */}
          <rect x="34" y="52" width="92" height="42" rx="5" fill="#17003a" stroke="#f472b6" strokeWidth="2" />
          <rect x="36" y="54" width="88" height="9" rx="3" fill="#581c87" />
          <circle cx="44" cy="58.5" r="2" fill="#fb7185" />
          <circle cx="51" cy="58.5" r="2" fill="#fbbf24" />
          <circle cx="58" cy="58.5" r="2" fill="#34d399" />
          <path d="M44 71 L50 75 L44 79" stroke="#cbf838" strokeWidth="2.5" strokeLinecap="round" />
          <rect x="56" y="74" width="44" height="4" rx="2" fill="#ffffff" />
          <rect x="104" y="74" width="6" height="4" rx="1" fill="#38bdf8" />
        </>
      );

    case 'QUIZ':
      return scene(
        <>
          {/* Shield */}
          <path
            d="M54 14 L106 14 L106 44 Q80 64 54 44 Z"
            fill="#1e1b4b"
            stroke="#fbbf24"
            strokeWidth="2.5"
          />
          <text x="80" y="45" textAnchor="middle" fill="#ffffff" fontSize="28" fontWeight="900">
            ?
          </text>
          {/* Buzzers */}
          <rect x="28" y="72" width="34" height="16" rx="3" fill="#312e81" stroke="#38bdf8" strokeWidth="1.5" />
          <rect x="34" y="64" width="22" height="9" rx="3" fill="#fb7185" stroke="#090218" strokeWidth="1.5" />
          <rect x="98" y="72" width="34" height="16" rx="3" fill="#312e81" stroke="#38bdf8" strokeWidth="1.5" />
          <rect x="104" y="64" width="22" height="9" rx="3" fill="#cbf838" stroke="#090218" strokeWidth="1.5" />
        </>
      );

    case 'TREASURE HUNT':
      return scene(
        <>
          {/* Compass */}
          <circle cx="122" cy="28" r="14" fill="#1e1b4b" stroke="#fbbf24" strokeWidth="2" />
          <polygon points="122,17 125,28 122,39 119,28" fill="#fb7185" />
          <polygon points="111,28 122,25 133,28 122,31" fill="#38bdf8" />
          {/* Treasure Chest */}
          <rect x="34" y="44" width="72" height="46" rx="5" fill="#78350f" stroke="#fbbf24" strokeWidth="2" />
          <rect x="34" y="44" width="72" height="16" rx="4" fill="#b45309" stroke="#fbbf24" strokeWidth="2" />
          <rect x="64" y="54" width="12" height="14" rx="2" fill="#cbf838" stroke="#090218" strokeWidth="1.5" />
          <circle cx="52" cy="40" r="5" fill="#38bdf8" />
          <circle cx="70" cy="38" r="6" fill="#fbbf24" />
          <circle cx="88" cy="40" r="5" fill="#f472b6" />
        </>
      );

    case 'ESCAPE ROOM':
      return scene(
        <>
          {/* Vault Door */}
          <rect x="42" y="14" width="76" height="76" rx="8" fill="#1e293b" stroke="#fb7185" strokeWidth="2.5" />
          <circle cx="80" cy="52" r="24" fill="#0f172a" stroke="#fbbf24" strokeWidth="2.5" />
          <circle cx="80" cy="52" r="8" fill="#fb7185" stroke="#ffffff" strokeWidth="1.5" />
          <line x1="80" y1="28" x2="80" y2="44" stroke="#cbf838" strokeWidth="3" />
          <line x1="80" y1="60" x2="80" y2="76" stroke="#cbf838" strokeWidth="3" />
          <line x1="56" y1="52" x2="72" y2="52" stroke="#cbf838" strokeWidth="3" />
          <line x1="88" y1="52" x2="104" y2="52" stroke="#cbf838" strokeWidth="3" />
          {/* Padlock */}
          <rect x="16" y="64" width="20" height="22" rx="3" fill="#fbbf24" stroke="#090218" strokeWidth="1.5" />
          <path d="M20 64 V57 A6 6 0 0 1 32 57 V64" stroke="#38bdf8" strokeWidth="2.5" />
        </>
      );

    case 'MINI MILITIA':
      return scene(
        <>
          {/* Tactical Shield */}
          <path
            d="M48 16 L112 16 L112 52 Q80 84 48 52 Z"
            fill="#1e293b"
            stroke="#fb7185"
            strokeWidth="2.5"
          />
          <circle cx="80" cy="44" r="16" stroke="#38bdf8" strokeWidth="2" />
          <line x1="80" y1="22" x2="80" y2="66" stroke="#cbf838" strokeWidth="2" />
          <line x1="58" y1="44" x2="102" y2="44" stroke="#cbf838" strokeWidth="2" />
          <circle cx="80" cy="44" r="4.5" fill="#fb7185" />
          {/* Wings */}
          <path d="M46 30 L24 22 L32 38 L22 44 L46 46 Z" fill="#fbbf24" stroke="#090218" strokeWidth="1.5" />
          <path d="M114 30 L136 22 L128 38 L138 44 L114 46 Z" fill="#fbbf24" stroke="#090218" strokeWidth="1.5" />
        </>
      );

    case 'eFOOTBALL':
      return scene(
        <>
          {/* Pitch */}
          <rect x="26" y="20" width="108" height="68" rx="4" fill="#065f46" stroke="#34d399" strokeWidth="2" />
          <line x1="80" y1="20" x2="80" y2="88" stroke="#ffffff" strokeOpacity="0.65" strokeWidth="1.8" />
          <circle cx="80" cy="54" r="14" stroke="#ffffff" strokeOpacity="0.65" strokeWidth="1.8" />
          {/* Football */}
          <circle cx="80" cy="54" r="10" fill="#ffffff" stroke="#090218" strokeWidth="2" />
          <polygon points="80,47 86,51 84,58 76,58 74,51" fill="#090218" />
          <circle cx="80" cy="54" r="2.5" fill="#cbf838" />
        </>
      );

    case 'PUBG':
      return scene(
        <>
          {/* Airdrop Parachute */}
          <path d="M104 28 Q122 8 140 28 Z" fill="#fbbf24" stroke="#090218" strokeWidth="1.5" />
          <line x1="108" y1="28" x2="118" y2="44" stroke="#ffffff" strokeWidth="1.2" />
          <line x1="136" y1="28" x2="126" y2="44" stroke="#ffffff" strokeWidth="1.2" />
          <rect x="114" y="44" width="16" height="14" rx="2" fill="#fb7185" stroke="#38bdf8" strokeWidth="1.5" />
          {/* Level 3 Helmet */}
          <path d="M44 48 A26 26 0 0 1 96 48 V78 H44 Z" fill="#334155" stroke="#fbbf24" strokeWidth="2.5" />
          <rect x="48" y="48" width="44" height="18" rx="3" fill="#0f172a" stroke="#38bdf8" strokeWidth="1.5" />
          <rect x="54" y="55" width="32" height="4" rx="1.5" fill="#cbf838" />
        </>
      );

    case 'GAME CENTER':
      return scene(
        <>
          {/* Retro Gamepad */}
          <rect x="30" y="28" width="100" height="56" rx="16" fill="#1e1b4b" stroke="#2dd4bf" strokeWidth="2.5" />
          <rect x="50" y="44" width="6" height="22" rx="1.5" fill="#ffffff" />
          <rect x="42" y="52" width="22" height="6" rx="1.5" fill="#ffffff" />
          <circle cx="104" cy="48" r="5" fill="#f472b6" />
          <circle cx="116" cy="56" r="5" fill="#cbf838" />
          <circle cx="104" cy="64" r="5" fill="#38bdf8" />
          <circle cx="92" cy="56" r="5" fill="#fbbf24" />
        </>
      );

    case 'SPOT VIDEO & VIDEOGRAPHY':
      return scene(
        <>
          <rect x="32" y="30" width="66" height="48" rx="6" fill="#1e1b4b" stroke="#fb7185" strokeWidth="2.5" />
          <polygon points="98,42 128,28 128,80 98,66" fill="#f97316" stroke="#fbbf24" strokeWidth="2" />
          <circle cx="64" cy="54" r="15" fill="#090218" stroke="#38bdf8" strokeWidth="2.5" />
          <circle cx="64" cy="54" r="6" fill="#cbf838" />
          <circle cx="44" cy="40" r="3.5" fill="#ef4444" />
        </>
      );

    case 'QUANTUM COMPUTING':
      return scene(
        <>
          <ellipse cx="80" cy="52" rx="44" ry="16" transform="rotate(28 80 52)" stroke="#38bdf8" strokeWidth="2.5" />
          <ellipse cx="80" cy="52" rx="44" ry="16" transform="rotate(-28 80 52)" stroke="#cbf838" strokeWidth="2.5" />
          <ellipse cx="80" cy="52" rx="44" ry="16" transform="rotate(90 80 52)" stroke="#f472b6" strokeWidth="2.2" />
          <circle cx="80" cy="52" r="9" fill="#fbbf24" stroke="#ffffff" strokeWidth="2" />
        </>
      );

    case 'AI DIGITAL MARKETING':
      return scene(
        <>
          <polygon points="36,48 86,24 86,78 36,56" fill="#4c1d95" stroke="#f472b6" strokeWidth="2.5" />
          <rect x="44" y="56" width="12" height="24" rx="2" fill="#fbbf24" stroke="#090218" strokeWidth="1.5" />
          <path d="M98 34 Q114 51 98 68" stroke="#38bdf8" strokeWidth="3" strokeLinecap="round" />
          <path d="M110 24 Q132 51 110 78" stroke="#cbf838" strokeWidth="3" strokeLinecap="round" />
        </>
      );

    case 'STOCK MARKET & TRADING':
      return scene(
        <>
          <rect x="34" y="56" width="12" height="28" rx="2" fill="#fb7185" />
          <rect x="56" y="44" width="12" height="40" rx="2" fill="#38bdf8" />
          <rect x="78" y="34" width="12" height="50" rx="2" fill="#fbbf24" />
          <rect x="100" y="20" width="12" height="64" rx="2" fill="#34d399" />
          <polyline
            points="28,54 62,40 84,32 118,16"
            stroke="#cbf838"
            strokeWidth="3"
            strokeLinecap="round"
          />
          <polygon points="122,12 110,16 118,24" fill="#cbf838" />
        </>
      );

    default:
      // TECH STALLS & EXPO / CULTURAL & CLOSING
      return scene(
        <>
          {/* Colorful Stage / Expo Mascot */}
          <rect x="28" y="76" width="104" height="12" rx="3" fill="#4c1d95" stroke={pal.accent} strokeWidth="2" />
          <circle cx="80" cy="48" r="24" fill={pal.secondary} fillOpacity="0.25" />
          {/* Pixel Mascot in vibrant dual-tone */}
          <rect x="56" y="24" width="6" height="6" fill={pal.accent} />
          <rect x="98" y="24" width="6" height="6" fill={pal.accent} />
          <rect x="62" y="30" width="6" height="6" fill={pal.accent} />
          <rect x="92" y="30" width="6" height="6" fill={pal.accent} />
          <rect x="56" y="36" width="48" height="6" fill="#ffffff" />
          <rect x="50" y="42" width="12" height="6" fill="#ffffff" />
          <rect x="70" y="42" width="20" height="6" fill="#ffffff" />
          <rect x="98" y="42" width="12" height="6" fill="#ffffff" />
          <rect x="62" y="42" width="8" height="6" fill="#38bdf8" />
          <rect x="90" y="42" width="8" height="6" fill="#38bdf8" />
          <rect x="44" y="48" width="72" height="6" fill={pal.accent} />
          <rect x="44" y="54" width="6" height="12" fill={pal.accent} />
          <rect x="56" y="54" width="48" height="8" fill={pal.accent} />
          <rect x="110" y="54" width="6" height="12" fill={pal.accent} />
          <rect x="62" y="64" width="12" height="6" fill="#fbbf24" />
          <rect x="86" y="64" width="12" height="6" fill="#fbbf24" />
        </>
      );
  }
}
