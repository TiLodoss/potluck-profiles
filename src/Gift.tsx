type GiftProps = {
  /** shaking: en préparation, open: le couvercle s'envole */
  state?: 'closed' | 'shaking' | 'open';
};

export function Gift({ state = 'closed' }: GiftProps) {
  return (
    <svg className={`gift gift--${state}`} viewBox="0 0 200 200" aria-hidden="true">
      <ellipse cx="100" cy="186" rx="72" ry="8" fill="#000" opacity="0.35" />
      <rect x="38" y="88" width="124" height="96" rx="6" fill="#f6efe0" />
      <rect x="38" y="88" width="124" height="12" fill="#000" opacity="0.12" />
      <rect x="86" y="88" width="28" height="96" fill="#b3263a" />
      <g className="gift__lid">
        <rect x="28" y="60" width="144" height="32" rx="6" fill="#fffaf0" />
        <rect x="86" y="60" width="28" height="32" fill="#cf3a4e" />
        <path d="M100 60C84 18 40 22 48 44c5 13 34 16 52 16Z" fill="#e3b95b" />
        <path d="M100 60c16-42 60-38 52-16-5 13-34 16-52 16Z" fill="#e3b95b" />
        <circle cx="100" cy="56" r="10" fill="#c99a38" />
      </g>
    </svg>
  );
}
