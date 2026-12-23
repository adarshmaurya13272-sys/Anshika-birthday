interface BlossomProps {
  className?: string;
  color?: string;
  centerColor?: string;
}

export function PastelBlossom({
  className = 'w-16 h-16',
  color = '#f6c5d5',
  centerColor = '#f4d99e',
}: BlossomProps) {
  return (
    <svg viewBox="0 0 100 100" fill="none" aria-hidden="true" className={className}>
      <g transform="translate(50 50)">
        {[0, 72, 144, 216, 288].map((deg) => (
          <path
            key={deg}
            transform={`rotate(${deg})`}
            d="M0 0 C-14 -12 -18 -34 0 -42 C18 -34 14 -12 0 0Z"
            fill={color}
            opacity="0.88"
          />
        ))}
        {[36, 108, 180, 252, 324].map((deg) => (
          <path
            key={deg}
            transform={`rotate(${deg}) scale(0.62)`}
            d="M0 0 C-14 -12 -18 -34 0 -42 C18 -34 14 -12 0 0Z"
            fill="#fff6f9"
            opacity="0.7"
          />
        ))}
        <circle r="8.5" fill={centerColor} />
        <circle r="4" fill="#fffdf6" opacity="0.9" />
      </g>
    </svg>
  );
}

export function CornerSprig({ className = '' }: { className?: string }) {
  return (
    <svg viewBox="0 0 120 120" fill="none" aria-hidden="true" className={className}>
      <path
        d="M12 108 C22 72 48 42 98 18"
        stroke="#c99bb0"
        strokeWidth="1.2"
        strokeLinecap="round"
        opacity="0.6"
      />
      <ellipse cx="42" cy="60" rx="14" ry="5.5" transform="rotate(-38 42 60)" fill="#d6e2d5" opacity="0.75" />
      <ellipse cx="64" cy="40" rx="12" ry="4.5" transform="rotate(-24 64 40)" fill="#e2d9f2" opacity="0.72" />
      <ellipse cx="56" cy="62" rx="11" ry="4.2" transform="rotate(14 56 62)" fill="#f3ceda" opacity="0.72" />
      <circle cx="96" cy="19" r="5" fill="#f3c4d4" />
      <circle cx="96" cy="19" r="2.2" fill="#f6dfab" />
      <circle cx="78" cy="28" r="3.4" fill="#dcd0f2" opacity="0.9" />
    </svg>
  );
}

export function PastelButterfly({
  className = '',
  primary = '#f1b6cb',
  secondary = '#d8c6f2',
}: {
  className?: string;
  primary?: string;
  secondary?: string;
}) {
  return (
    <svg viewBox="0 0 64 48" fill="none" aria-hidden="true" className={className}>
      <g className="anim-wing-l">
        <path
          d="M31 24 C20 6 4 6 7 22 C8 28 20 29 31 25Z"
          fill={primary}
          opacity="0.88"
        />
        <path
          d="M31 25 C21 26 11 32 16 40 C22 44 29 34 31 26Z"
          fill={secondary}
          opacity="0.86"
        />
        <circle cx="17" cy="18" r="2.4" fill="#fffaf7" opacity="0.65" />
      </g>
      <g className="anim-wing-r">
        <path
          d="M33 24 C44 6 60 6 57 22 C56 28 44 29 33 25Z"
          fill={primary}
          opacity="0.88"
        />
        <path
          d="M33 25 C43 26 53 32 48 40 C42 44 35 34 33 26Z"
          fill={secondary}
          opacity="0.86"
        />
        <circle cx="47" cy="18" r="2.4" fill="#fffaf7" opacity="0.65" />
      </g>
      <ellipse cx="32" cy="25" rx="1.6" ry="8" fill="#8b6279" opacity="0.8" />
    </svg>
  );
}

export function ChapterDivider() {
  return (
    <div aria-hidden="true" className="chapter-rule my-2 py-2">
      <svg viewBox="0 0 24 24" className="h-4 w-4 text-rose-accent/65" fill="currentColor">
        <path d="M12 2 C13.5 7.5 16.5 10.5 22 12 C16.5 13.5 13.5 16.5 12 22 C10.5 16.5 7.5 13.5 2 12 C7.5 10.5 10.5 7.5 12 2Z" />
      </svg>
    </div>
  );
}

export function EndingGardenHorizon() {
  const stems = [
    { x: 4, h: 126, delay: '0s', c: '#f4c0d2', s: 1.02 },
    { x: 10, h: 92, delay: '0.6s', c: '#ded0f5', s: 0.78 },
    { x: 16, h: 158, delay: '1.1s', c: '#fde0ea', s: 1.18 },
    { x: 23, h: 108, delay: '0.3s', c: '#f0b6cb', s: 0.88 },
    { x: 31, h: 138, delay: '1.5s', c: '#e5d8f9', s: 0.98 },
    { x: 39, h: 96, delay: '0.9s', c: '#ffdce6', s: 0.82 },
    { x: 47, h: 118, delay: '0.4s', c: '#f4c0d2', s: 0.92 },
    { x: 54, h: 90, delay: '1.8s', c: '#fff0f5', s: 0.76 },
    { x: 61, h: 146, delay: '1.2s', c: '#d8c5f2', s: 1.08 },
    { x: 69, h: 100, delay: '0.7s', c: '#fde2ec', s: 0.85 },
    { x: 76, h: 154, delay: '0.2s', c: '#f2b8cb', s: 1.16 },
    { x: 84, h: 108, delay: '1.4s', c: '#e4d6f8', s: 0.88 },
    { x: 91, h: 136, delay: '0.5s', c: '#ffdce6', s: 1.02 },
    { x: 96, h: 96, delay: '1.0s', c: '#f0c2d6', s: 0.78 },
  ];

  const fireflies = [
    { left: '14%', bottom: '42%', delay: '0.3s' },
    { left: '28%', bottom: '58%', delay: '1.2s' },
    { left: '44%', bottom: '48%', delay: '0.7s' },
    { left: '62%', bottom: '54%', delay: '1.9s' },
    { left: '78%', bottom: '44%', delay: '0.5s' },
    { left: '89%', bottom: '62%', delay: '1.5s' },
  ];

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-x-0 bottom-0 h-60 overflow-hidden sm:h-72"
    >
      {/* Glowing warm meadow fireflies */}
      {fireflies.map((ff, i) => (
        <span
          key={i}
          className="anim-twinkle absolute h-2 w-2 rounded-full bg-[#fff8dc] shadow-[0_0_12px_5px_rgba(255,226,158,0.8)]"
          style={{ left: ff.left, bottom: ff.bottom, animationDelay: ff.delay }}
        />
      ))}

      {/* Soft misty layered garden mounds */}
      <svg
        viewBox="0 0 1440 240"
        preserveAspectRatio="none"
        className="absolute inset-x-0 bottom-0 h-full w-full"
      >
        <path
          d="M0 168 Q260 112 560 156 T1140 142 Q1310 120 1440 158 L1440 240 L0 240Z"
          fill="#e7d9f5"
          opacity="0.52"
        />
        <path
          d="M0 186 Q340 140 700 176 T1440 166 L1440 240 L0 240Z"
          fill="#f6dbe4"
          opacity="0.72"
        />
        <path
          d="M0 206 Q420 176 860 202 T1440 192 L1440 240 L0 240Z"
          fill="#edf2e8"
          opacity="0.78"
        />
      </svg>

      {/* Swaying pastel blossoms along the meadow edge */}
      {stems.map((stem, i) => (
        <div
          key={i}
          className="anim-sway absolute bottom-0 flex flex-col items-center"
          style={{
            left: `${stem.x}%`,
            transform: 'translateX(-50%)',
            animationDelay: stem.delay,
          }}
        >
          <div style={{ transform: `scale(${stem.s})` }} className="-mb-2 z-10">
            <PastelBlossom
              className="h-12 w-12 sm:h-14 sm:w-14"
              color={stem.c}
              centerColor="#f4d896"
            />
          </div>
          <div
            className="relative w-[2px] rounded-full bg-gradient-to-t from-[#a8baa5] to-[#c4d4be]"
            style={{ height: `${stem.h}px` }}
          >
            <span
              className="absolute left-[2px] h-2.5 w-5 rounded-full bg-[#c6d6c0]/80"
              style={{ top: '42%', transform: 'rotate(-24deg)' }}
            />
            <span
              className="absolute right-[2px] h-2.5 w-4 rounded-full bg-[#d3e0cd]/80"
              style={{ top: '62%', transform: 'rotate(24deg)' }}
            />
          </div>
        </div>
      ))}
    </div>
  );
}
