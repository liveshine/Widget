/**
 * Crisp inline vector marks, dot-matrix weather/moon glyphs, illustrated avatars,
 * and Nothing-style mascots for the 91 exact replica widgets.
 * Zero external image dependencies — never breaks offline or in sandboxes.
 */

export function BrandGlyph({
  brand,
  className = 'h-4 w-4',
}: {
  brand: string;
  className?: string;
}) {
  switch (brand) {
    case 'youtube':
      return (
        <svg viewBox="0 0 24 24" className={className} fill="currentColor" aria-hidden="true">
          <rect x="2" y="5" width="20" height="14" rx="4" />
          <polygon points="10,9 16,12 10,15" fill="#D71921" />
        </svg>
      );
    case 'chrome':
      return (
        <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="2.2" aria-hidden="true">
          <circle cx="12" cy="12" r="9" />
          <circle cx="12" cy="12" r="3.4" />
          <path d="M12 8.6h8.2M9.1 13.7L5 6.6M14.9 13.7l-4.1 7.1" strokeLinecap="round" />
        </svg>
      );
    case 'google':
      return (
        <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="3.2" aria-hidden="true">
          <path d="M19.5 12.3c0-0.6-.1-1.1-.2-1.6H12v3.1h4.2a3.6 3.6 0 0 1-1.6 2.4c-1 .7-2.2 1-3.6 1a6.2 6.2 0 1 1 4.1-10.8" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );
    case 'playstore':
      return (
        <svg viewBox="0 0 24 24" className={className} fill="currentColor" aria-hidden="true">
          <path d="M5 3.6c0-.8.9-1.3 1.6-.9l13 7.5c.7.4.7 1.4 0 1.8l-13 7.5c-.7.4-1.6-.1-1.6-.9V3.6z" />
          <path d="M5.4 3.4l10.2 10.2M5.4 20.6l10.2-10.2" stroke="#D71921" strokeWidth="1.4" />
        </svg>
      );
    case 'gmail':
      return (
        <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="2.4" aria-hidden="true">
          <rect x="3" y="5" width="18" height="14" rx="2" />
          <path d="M3.5 6.5L12 13l8.5-6.5" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );
    case 'photos':
      return (
        <svg viewBox="0 0 24 24" className={className} fill="currentColor" aria-hidden="true">
          <path d="M12 12V3.5a4.25 4.25 0 0 1 0 8.5z" />
          <path d="M12 12h8.5a4.25 4.25 0 0 1-8.5 0z" />
          <path d="M12 12v8.5a4.25 4.25 0 0 1 0-8.5z" />
          <path d="M12 12H3.5a4.25 4.25 0 0 1 8.5 0z" />
        </svg>
      );
    case 'gemini':
      return (
        <svg viewBox="0 0 24 24" className={className} fill="currentColor" aria-hidden="true">
          <path d="M12 2.5C12.8 8.3 15.7 11.2 21.5 12C15.7 12.8 12.8 15.7 12 21.5C11.2 15.7 8.3 12.8 2.5 12C8.3 11.2 11.2 8.3 12 2.5Z" />
        </svg>
      );
    case 'sheets':
    case 'docs':
      return (
        <svg viewBox="0 0 24 24" className={className} fill="currentColor" aria-hidden="true">
          <path d="M6 3h8l5 5v13a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1z" />
          <path d="M8.5 12h7M8.5 15.5h7M8.5 19h4.5" stroke="#D71921" strokeWidth="1.6" strokeLinecap="round" />
        </svg>
      );
    case 'maps':
      return (
        <svg viewBox="0 0 24 24" className={className} fill="currentColor" aria-hidden="true">
          <path d="M12 2.5a7 7 0 0 0-7 7c0 5 7 12 7 12s7-7 7-12a7 7 0 0 0-7-7zm0 9.5a2.5 2.5 0 1 1 0-5 2.5 2.5 0 0 1 0 5z" />
        </svg>
      );
    case 'gpay':
      return (
        <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" aria-hidden="true">
          <path d="M6 15.5l4-7.5c.8-1.5 3-1.5 3.6 0l1.2 3" />
          <path d="M18 8.5l-4 7.5c-.8 1.5-3 1.5-3.6 0l-1.2-3" />
        </svg>
      );
    case 'claude':
      return (
        <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" aria-hidden="true">
          <path d="M12 4v16M4 12h16M6.3 6.3l11.4 11.4M17.7 6.3L6.3 17.7" />
        </svg>
      );
    case 'openai':
      return (
        <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <circle cx="12" cy="12" r="8.2" strokeDasharray="3 2" />
          <path d="M9.5 7.8l5 2.9v5.6l-5-2.9V7.8z" />
          <path d="M14.5 7.8l-5 2.9v5.6l5-2.9V7.8z" />
        </svg>
      );
    case 'perplexity':
      return (
        <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M12 3v18M6.5 8.5L12 3l5.5 5.5M5 9.5h14v7H5z" />
          <path d="M7.5 16.5L12 12l4.5 4.5" />
        </svg>
      );
    case 'copilot':
      return (
        <svg viewBox="0 0 24 24" className={className} fill="currentColor" aria-hidden="true">
          <path d="M5 10.5C5 7 7.8 5 11.2 5h1.6c1.8 0 3.2 1.4 3.2 3.2V10h2c1.1 0 2 .9 2 2v1.5C20 17 17.2 19 13.8 19h-1.6C10.4 19 9 17.6 9 15.8V14H7c-1.1 0-2-.9-2-2v-1.5z" />
        </svg>
      );
    case 'grok':
      return (
        <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" aria-hidden="true">
          <circle cx="12" cy="12" r="6.8" />
          <path d="M6 18L18 6" />
        </svg>
      );
    case 'lens':
      return (
        <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden="true">
          <path d="M4 9V6.5A2.5 2.5 0 0 1 6.5 4H9M15 4h2.5A2.5 2.5 0 0 1 20 6.5V9M20 15v2.5a2.5 2.5 0 0 1-2.5 2.5H15M9 20H6.5A2.5 2.5 0 0 1 4 17.5V15" />
          <circle cx="12" cy="12" r="2.6" fill="currentColor" />
        </svg>
      );
    case 'facebook':
      return (
        <svg viewBox="0 0 24 24" className={className} fill="currentColor" aria-hidden="true">
          <path d="M13.6 20v-7.2h2.4l.4-2.8h-2.8V8.2c0-.8.2-1.4 1.4-1.4h1.5V4.3c-.3 0-1.2-.1-2.2-.1-2.2 0-3.7 1.3-3.7 3.8V10H8.1v2.8h2.5V20h3z" />
        </svg>
      );
    case 'snapchat':
      return (
        <svg viewBox="0 0 24 24" className={className} fill="currentColor" aria-hidden="true">
          <path d="M12 4.5c2.7 0 4.5 2 4.5 4.8v2.2c0 .6.4 1 1 1.2.4.1.6.5.4.8-.3.5-1 .8-1.8 1 .1.6.6 1 1.5 1.3.4.1.5.6.2.9-.7.6-1.9.9-2.8 1-.3 0-.6.3-.8.6-.4.7-1.1 1.2-2.2 1.2s-1.8-.5-2.2-1.2c-.2-.3-.5-.6-.8-.6-.9-.1-2.1-.4-2.8-1-.3-.3-.2-.8.2-.9.9-.3 1.4-.7 1.5-1.3-.8-.2-1.5-.5-1.8-1-.2-.3 0-.7.4-.8.6-.2 1-.6 1-1.2V9.3c0-2.8 1.8-4.8 4.5-4.8z" />
        </svg>
      );
    case 'netflix':
      return (
        <svg viewBox="0 0 24 24" className={className} fill="currentColor" aria-hidden="true">
          <path d="M6.5 4h3.2l4.6 10.5V4h3.2v16h-3.1L9.7 9.5V20H6.5V4z" />
        </svg>
      );
    case 'discord':
      return (
        <svg viewBox="0 0 24 24" className={className} fill="currentColor" aria-hidden="true">
          <path d="M18.9 7.2a14 14 0 0 0-3.5-1.1l-.4.9a12.5 12.5 0 0 0-6 0l-.4-.9a14 14 0 0 0-3.5 1.1C3.2 10 2.7 12.8 3 15.6a14.4 14.4 0 0 0 4.3 2.2l.9-1.4a9.2 9.2 0 0 1-1.4-.7l.3-.2a10.4 10.4 0 0 0 9.8 0l.3.2c-.4.3-.9.5-1.4.7l.9 1.4a14.4 14.4 0 0 0 4.3-2.2c.3-3.2-.5-6-2.1-8.4zM9.2 13.9c-.8 0-1.4-.7-1.4-1.6s.6-1.6 1.4-1.6 1.4.7 1.4 1.6-.6 1.6-1.4 1.6zm5.6 0c-.8 0-1.4-.7-1.4-1.6s.6-1.6 1.4-1.6 1.4.7 1.4 1.6-.6 1.6-1.4 1.6z" />
        </svg>
      );
    case 'whatsapp':
      return (
        <svg viewBox="0 0 24 24" className={className} fill="currentColor" aria-hidden="true">
          <path d="M6.6 10.8c1.4 2.8 3.8 5.1 6.6 6.6l2.2-2.2c.3-.3.7-.4 1-.2 1.1.4 2.3.6 3.6.6.6 0 1 .4 1 1V20c0 .6-.4 1-1 1-9.4 0-17-7.6-17-17 0-.6.4-1 1-1h3.5c.6 0 1 .4 1 1 0 1.2.2 2.4.6 3.6.1.3 0 .7-.2 1l-2.3 2.2z" />
        </svg>
      );
    case 'telegram':
      return (
        <svg viewBox="0 0 24 24" className={className} fill="currentColor" aria-hidden="true">
          <path d="M21 4L3 11.2l6.2 2.2L17.8 7l-6.4 7.7L17.4 20 21 4z" />
        </svg>
      );
    case 'message':
      return (
        <svg viewBox="0 0 24 24" className={className} fill="currentColor" aria-hidden="true">
          <path d="M4 5a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H9l-5 4V5z" />
          <circle cx="9" cy="10" r="1.3" fill="#1C1C1E" />
          <circle cx="12" cy="10" r="1.3" fill="#1C1C1E" />
          <circle cx="15" cy="10" r="1.3" fill="#1C1C1E" />
        </svg>
      );
    case 'alarm':
      return (
        <svg viewBox="0 0 24 24" className={className} fill="currentColor" aria-hidden="true">
          <path d="M4.2 5.4l2.8-2.3 1.3 1.5-2.8 2.3-1.3-1.5zm15.6 0l-1.3 1.5-2.8-2.3 1.3-1.5 2.8 2.3zM12 6a7 7 0 1 0 0 14 7 7 0 0 0 0-14zm.8 3.5v4l3.1 1.8-.8 1.3-3.9-2.3V9.5h1.6z" />
        </svg>
      );
    case 'earbuds':
      return (
        <svg viewBox="0 0 24 24" className={className} fill="currentColor" aria-hidden="true">
          <path d="M6.5 6.5a3 3 0 0 1 3 3V19a1.2 1.2 0 1 1-2.4 0v-5.5a3 3 0 0 1-.6-7zm11 0a3 3 0 0 1-.6 7V19a1.2 1.2 0 1 1-2.4 0V9.5a3 3 0 0 1 3-3z" />
        </svg>
      );
    case 'runner':
      return (
        <svg viewBox="0 0 24 24" className={className} fill="currentColor" aria-hidden="true">
          <circle cx="14.5" cy="4.5" r="2" />
          <path d="M12.2 8.2l-3.3 2.1.8 1.7 2.2-1.1 1 2.2-3.4 3.4-3.3-.6-.4 2 4.3.8 3.4-3.4 1.6 2.9 1.9-1-2.1-4.1-.8-2 2.4 1.4 1-1.7-4.5-2.8z" />
        </svg>
      );
    default:
      return null;
  }
}

export function DotSunIcon({ className = 'h-7 w-7', color = '#FFFFFF' }: { className?: string; color?: string }) {
  const dots: [number, number][] = [
    [12, 2], [12, 22], [2, 12], [22, 12],
    [5, 5], [19, 5], [5, 19], [19, 19],
    [9, 7], [12, 7], [15, 7],
    [7, 9], [9.5, 9.5], [12, 9.5], [14.5, 9.5], [17, 9],
    [7, 12], [9.5, 12], [12, 12], [14.5, 12], [17, 12],
    [7, 15], [9.5, 14.5], [12, 14.5], [14.5, 14.5], [17, 15],
    [9, 17], [12, 17], [15, 17],
  ];
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
      {dots.map(([cx, cy], i) => (
        <circle key={i} cx={cx} cy={cy} r={i < 8 ? 1.05 : 1.08} fill={color} />
      ))}
    </svg>
  );
}

export function DotMoonIcon({ className = 'h-7 w-7', color = '#FFFFFF' }: { className?: string; color?: string }) {
  const pts: [number, number, number][] = [];
  for (let r = 2; r <= 22; r += 3) {
    for (let c = 2; c <= 22; c += 3) {
      const dx1 = c - 12;
      const dy1 = r - 12;
      const inOuter = dx1 * dx1 + dy1 * dy1 <= 78;
      const dx2 = c - 15.6;
      const dy2 = r - 10.6;
      const inInner = dx2 * dx2 + dy2 * dy2 <= 46;
      if (inOuter && !inInner) pts.push([c, r, 1.15]);
    }
  }
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
      {pts.map(([cx, cy, rad], i) => (
        <circle key={i} cx={cx} cy={cy} r={rad} fill={color} />
      ))}
    </svg>
  );
}

export function RedMascot({ className = 'h-12 w-10' }: { className?: string }) {
  return (
    <svg viewBox="0 0 48 58" className={className} aria-hidden="true">
      <path d="M18 45v10M28 45v10M15 55h5M25 55h5" stroke="#FFFFFF" strokeWidth="2.2" strokeLinecap="round" />
      <rect x="11" y="16" width="26" height="30" rx="5" fill="#D71921" />
      <path d="M13 18c-3-6 2-12 10-10 4 1 6 5 4 8" fill="none" stroke="#FFFFFF" strokeWidth="2.2" strokeLinecap="round" />
      <circle cx="20" cy="28" r="2.2" fill="#FFFFFF" />
      <circle cx="30" cy="28" r="2.2" fill="#FFFFFF" />
      <path d="M21 35c2 2 5 2 7 0" fill="none" stroke="#FFFFFF" strokeWidth="2" strokeLinecap="round" />
      <path d="M11 31L4 27M37 31l7-6" stroke="#FFFFFF" strokeWidth="2.1" strokeLinecap="round" />
    </svg>
  );
}

export function BatAccent({ className = 'h-14 w-24' }: { className?: string }) {
  return (
    <svg viewBox="0 0 120 56" className={className} fill="#D71921" aria-hidden="true">
      <path d="M60 12l4-8 4 8c18 2 34-4 48-10-4 14-12 24-24 28-6 2-12 6-14 14-6-6-12-4-18 6-6-10-12-12-18-6-2-8-8-12-14-14C16 26 8 16 4 2c14 6 30 12 48 10l4-8 4 8z" />
    </svg>
  );
}

export function RedFootprints({ className = 'h-14 w-12' }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 76" className={className} fill="#D71921" aria-hidden="true">
      <ellipse cx="22" cy="20" rx="8" ry="13" transform="rotate(-14 22 20)" />
      <ellipse cx="26" cy="39" rx="5.5" ry="7" transform="rotate(-14 26 39)" />
      <ellipse cx="44" cy="40" rx="8" ry="13" transform="rotate(14 44 40)" />
      <ellipse cx="40" cy="59" rx="5.5" ry="7" transform="rotate(14 40 59)" />
    </svg>
  );
}

export function EarbudsGraphic({ className = 'h-14 w-20' }: { className?: string }) {
  return (
    <svg viewBox="0 0 100 68" className={className} aria-hidden="true">
      {/* Left bud */}
      <g transform="translate(10,6)">
        <rect x="14" y="16" width="11" height="42" rx="5.5" fill="#E8E8EC" />
        <ellipse cx="14" cy="18" rx="11" ry="12" fill="#D2D2D8" />
        <circle cx="19" cy="23" r="2.2" fill="#D71921" />
        <ellipse cx="9" cy="18" rx="5.5" ry="7" fill="#FFFFFF" opacity="0.65" />
      </g>
      {/* Right bud */}
      <g transform="translate(46,6)">
        <rect x="15" y="16" width="11" height="42" rx="5.5" fill="#E8E8EC" />
        <ellipse cx="26" cy="18" rx="11" ry="12" fill="#D2D2D8" />
        <circle cx="21" cy="23" r="2.2" fill="#D71921" />
        <ellipse cx="31" cy="18" rx="5.5" ry="7" fill="#FFFFFF" opacity="0.65" />
      </g>
    </svg>
  );
}

export function IllustratedAvatar({
  variant = 0,
  bg = '#D71921',
  shirtColor = '#D71921',
  className = 'h-full w-full',
}: {
  variant?: 0 | 1 | 2 | 3;
  bg?: string;
  shirtColor?: string;
  className?: string;
}) {
  return (
    <svg viewBox="0 0 80 80" className={className} aria-hidden="true">
      <rect width="80" height="80" fill={bg} />
      {variant === 0 && (
        <>
          <path d="M14 80c2-18 14-26 26-26s24 8 26 26H14z" fill={shirtColor} />
          <rect x="35" y="45" width="10" height="12" rx="4" fill="#F2CFC2" />
          <circle cx="40" cy="34" r="14" fill="#F8DDD2" />
          <path d="M25 32c0-11 7-17 16-17 8 0 15 4 14 14-2-4-7-6-12-5-7 1-13 5-18 8z" fill="#141416" />
          <circle cx="35" cy="34" r="1.6" fill="#141416" />
          <circle cx="45" cy="34" r="1.6" fill="#141416" />
          <path d="M36 40c2 2 6 2 8 0" fill="none" stroke="#141416" strokeWidth="1.6" strokeLinecap="round" />
        </>
      )}
      {variant === 1 && (
        <>
          <path d="M18 38c0-16 10-24 22-24s22 8 22 24v20H18V38z" fill="#141416" />
          <path d="M14 80c3-18 14-26 26-26s23 8 26 26H14z" fill={shirtColor} />
          <rect x="35" y="46" width="10" height="12" rx="4" fill="#F2CFC2" />
          <circle cx="40" cy="34" r="13.5" fill="#F8DDD2" />
          <path d="M27 31c4-7 12-9 26-2-2-7-7-11-13-11-7 0-12 5-13 13z" fill="#141416" />
          <circle cx="35" cy="35" r="1.5" fill="#141416" />
          <circle cx="45" cy="35" r="1.5" fill="#141416" />
          <path d="M37 40c2 1.8 4.5 1.8 6 0" fill="none" stroke="#141416" strokeWidth="1.5" strokeLinecap="round" />
        </>
      )}
      {variant === 2 && (
        <>
          <path d="M14 80c2-18 14-26 26-26s24 8 26 26H14z" fill={shirtColor} />
          <rect x="35" y="46" width="10" height="12" rx="4" fill="#E8C2B0" />
          <circle cx="40" cy="33" r="14" fill="#F4D3C3" />
          <path d="M26 28c2-10 8-14 14-14s13 4 14 14H26z" fill="#141416" />
          <path d="M27 37c2 8 7 12 13 12s11-4 13-12c-3 2-7 3-13 3s-10-1-13-3z" fill="#141416" />
          <rect x="31" y="30" width="7" height="5" rx="2" fill="none" stroke="#141416" strokeWidth="1.6" />
          <rect x="42" y="30" width="7" height="5" rx="2" fill="none" stroke="#141416" strokeWidth="1.6" />
          <path d="M38 32.5h4" stroke="#141416" strokeWidth="1.5" />
        </>
      )}
      {variant === 3 && (
        <>
          <ellipse cx="55" cy="30" rx="8" ry="11" fill="#141416" />
          <path d="M14 80c3-18 14-26 26-26s23 8 26 26H14z" fill={shirtColor} />
          <rect x="35" y="46" width="10" height="12" rx="4" fill="#F2CFC2" />
          <circle cx="40" cy="34" r="13" fill="#F8DDD2" />
          <path d="M27 30c3-8 10-12 22-7-2-7-8-9-13-8-6 1-10 6-9 15z" fill="#141416" />
          <circle cx="35" cy="35" r="1.5" fill="#141416" />
          <circle cx="45" cy="35" r="1.5" fill="#141416" />
          <path d="M37 40.5c1.8 1.6 4.2 1.6 6 0" fill="none" stroke="#141416" strokeWidth="1.5" strokeLinecap="round" />
        </>
      )}
    </svg>
  );
}

export function DotSpinnerGraphic({ className = 'h-32 w-32' }: { className?: string }) {
  const dots: { x: number; y: number; color: string; r: number }[] = [];
  // Tri-lobe spinner outlines in red dots
  for (let arm = 0; arm < 3; arm++) {
    const angle = (arm * 2 * Math.PI) / 3 - Math.PI / 2;
    const cx = 60 + Math.cos(angle) * 28;
    const cy = 60 + Math.sin(angle) * 28;
    for (let i = 0; i < 16; i++) {
      const a = (i * 2 * Math.PI) / 16;
      dots.push({ x: cx + Math.cos(a) * 16, y: cy + Math.sin(a) * 16, color: '#D71921', r: 1.8 });
      dots.push({ x: cx + Math.cos(a) * 9, y: cy + Math.sin(a) * 9, color: '#D71921', r: 1.25 });
    }
    // Bridge dots
    for (let k = 1; k <= 4; k++) {
      const px = 60 + Math.cos(angle) * (k * 6.5);
      const py = 60 + Math.sin(angle) * (k * 6.5);
      dots.push({ x: px + Math.cos(angle + Math.PI / 2) * 10, y: py + Math.sin(angle + Math.PI / 2) * 10, color: '#D71921', r: 1.5 });
      dots.push({ x: px - Math.cos(angle + Math.PI / 2) * 10, y: py - Math.sin(angle + Math.PI / 2) * 10, color: '#D71921', r: 1.5 });
    }
  }
  // Center white dot bearing
  for (let i = 0; i < 10; i++) {
    const a = (i * 2 * Math.PI) / 10;
    dots.push({ x: 60 + Math.cos(a) * 8, y: 60 + Math.sin(a) * 8, color: '#FFFFFF', r: 1.45 });
  }
  dots.push({ x: 60, y: 60, color: '#FFFFFF', r: 1.8 });

  return (
    <svg viewBox="0 0 120 120" className={className} aria-hidden="true">
      {dots.map((d, i) => (
        <circle key={i} cx={d.x} cy={d.y} r={d.r} fill={d.color} />
      ))}
    </svg>
  );
}

export function DotBottleGraphic({ className = 'h-32 w-28' }: { className?: string }) {
  const dots: { x: number; y: number; color: string }[] = [];
  const inBottle = (x: number, y: number) => {
    if (y >= 16 && y <= 22 && Math.abs(x - 50) <= 6) return true;
    if (y > 22 && y <= 38 && Math.abs(x - 50) <= 5.5) return true;
    if (y > 38 && y <= 50 && Math.abs(x - 50) <= 5.5 + ((y - 38) / 12) * 10) return true;
    if (y > 50 && y <= 104 && Math.abs(x - 50) <= 16) return true;
    return false;
  };
  for (let y = 16; y <= 104; y += 5) {
    for (let x = 26; x <= 74; x += 5) {
      if (inBottle(x, y)) {
        const edge =
          !inBottle(x - 5, y) ||
          !inBottle(x + 5, y) ||
          !inBottle(x, y - 5) ||
          !inBottle(x, y + 5);
        dots.push({
          x,
          y,
          color: edge ? '#FFFFFF' : y > 54 && y < 86 && ((x + y) % 10 === 0) ? '#FFFFFF' : '#71717A',
        });
      }
    }
  }
  return (
    <svg viewBox="0 0 100 120" className={className} aria-hidden="true">
      {/* Subtle side arrows */}
      {[34, 42, 50, 58, 66, 74, 82].map((y) => (
        <g key={y}>
          <circle cx="16" cy={y} r="1.5" fill="#3F3F46" />
          <circle cx="21" cy={y} r="1.5" fill="#3F3F46" />
          <circle cx="79" cy={y} r="1.5" fill="#3F3F46" />
          <circle cx="84" cy={y} r="1.5" fill="#3F3F46" />
        </g>
      ))}
      <circle cx="18.5" cy="29" r="1.5" fill="#3F3F46" />
      <circle cx="81.5" cy="87" r="1.5" fill="#3F3F46" />
      {dots.map((d, i) => (
        <circle key={i} cx={d.x} cy={d.y} r="1.8" fill={d.color} />
      ))}
    </svg>
  );
}
