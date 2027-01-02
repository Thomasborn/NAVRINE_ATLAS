const TAGS = [
  'Frutiger Aero', 'Vectorheart', 'Metalheart', '1-Bit Dither', 'Naive Design',
  'Biopunk', 'PSX Low-Poly', 'Risograph Cartography', 'Liquid Glass UI',
  'Indonesian Vernacular', 'Blob Tracking', 'Indie Sleaze', 'Local Heritage Future',
  'Neo-Y2K', 'Chrome Future', 'Gen-X Soft Club', 'Editorial Brutalism',
];

export default function TagMarquee() {
  const row = [...TAGS, ...TAGS];
  return (
    <div className="tag-marquee" aria-hidden="true">
      <div className="tag-marquee-track">
        {row.map((t, i) => (
          <span key={i} className="tag-marquee-item">
            {t}
            <span className="tag-marquee-dot" />
          </span>
        ))}
      </div>
    </div>
  );
}
