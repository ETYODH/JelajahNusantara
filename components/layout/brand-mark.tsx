type BrandMarkProps = {
  className?: string;
};

/**
 * The JelajahNusantara mark: a compass rose over a stylised archipelago,
 * framed by a woven border. Pure SVG so it stays crisp at any size.
 */
export default function BrandMark({ className = "h-11 w-11" }: BrandMarkProps) {
  return (
    <svg
      viewBox="0 0 48 48"
      role="img"
      aria-label="Logo JelajahNusantara"
      className={className}
    >
      <rect width="48" height="48" rx="15" fill="#123a2e" />
      <path
        d="M9 17.5c4.2-2.6 8.4-2.6 12.6 0s8.4 2.6 12.6 0"
        fill="none"
        stroke="#e2aa5f"
        strokeOpacity="0.45"
        strokeWidth="1.4"
        strokeLinecap="round"
      />
      <path
        d="M9 38.5c4.2-2.6 8.4-2.6 12.6 0s8.4 2.6 12.6 0"
        fill="none"
        stroke="#e2aa5f"
        strokeOpacity="0.45"
        strokeWidth="1.4"
        strokeLinecap="round"
      />
      <path
        d="M24 11.5 27.1 21l9.4 3.1-9.4 3.1L24 36.5 20.9 27.2 11.5 24l9.4-3L24 11.5Z"
        fill="#f7f2e7"
      />
      <path
        d="M24 16.4 25.8 22l5.6 2.1-5.6 2.1L24 31.8 22.2 26.2 16.6 24l5.6-2L24 16.4Z"
        fill="#c0553a"
      />
      <circle cx="24" cy="24" r="2" fill="#e2aa5f" />
    </svg>
  );
}
