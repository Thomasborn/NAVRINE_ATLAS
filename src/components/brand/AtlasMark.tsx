/** Atlas mark: a globe whose meridians and latitude line draw the letter A. Same drawing as src/app/icon.svg. */
export default function AtlasMark({ size = 24, className }: { size?: number; className?: string }) {
  return (
    <svg className={className} width={size} height={size} viewBox="0 0 64 64" aria-hidden="true">
      <circle cx="32" cy="32" r="31" fill="var(--green)" />
      <g fill="none" stroke="#070707" strokeWidth="6.5" strokeLinecap="round" strokeLinejoin="round">
        <path d="M32 11C23 21 17.5 34 17 49M32 11C41 21 46.5 34 47 49" />
        <path d="M20 36Q32 42.5 44 36" />
      </g>
    </svg>
  );
}
