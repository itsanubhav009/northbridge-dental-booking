/**
 * Illustrated area map. Stylised on purpose: it shows the neighbourhood, not a
 * street address, because the clinic is sample content.
 */
export function AreaMap({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 640 420" role="img" aria-labelledby="map-title map-desc" className={className}>
      <title id="map-title">Map of the Headingley area of Leeds</title>
      <desc id="map-desc">Illustrated map showing the clinic near Headingley station, the A660 Otley Road and Woodhouse Moor.</desc>
      <rect width="640" height="420" fill="#eef7f4" />
      {/* building blocks */}
      <g fill="#e2efeb">
        <rect x="160" y="196" width="120" height="50" rx="6" />
        <rect x="160" y="290" width="90" height="40" rx="6" />
        <rect x="370" y="200" width="80" height="40" rx="6" />
        <rect x="490" y="60" width="110" height="90" rx="6" />
        <rect x="320" y="20" width="120" height="60" rx="6" />
        <rect x="20" y="190" width="100" height="56" rx="6" />
        <rect x="560" y="200" width="70" height="40" rx="6" />
      </g>
      {/* parks */}
      <path d="M392 250c40-18 92-12 132 10 30 17 44 46 36 76-46 22-120 26-170 8-34-12-40-72 2-94z" fill="#cfe8dd" />
      <path d="M36 52c50-20 120-18 150 8 18 16 8 48-22 58-44 16-110 14-136-6-20-16-14-48 8-60z" fill="#d7ede4" />
      <text x="420" y="300" fontSize="13" fontWeight="600" fill="#2f6f5f" fontFamily="inherit">Woodhouse Moor</text>
      {/* river */}
      <path d="M0 360c80-20 150 10 230-6s150-60 250-40 120 40 160 30" fill="none" stroke="#bfe0f0" strokeWidth="18" strokeLinecap="round" />
      {/* minor roads */}
      <g stroke="#ffffff" strokeWidth="10" strokeLinecap="round" fill="none">
        <path d="M60 180h520" />
        <path d="M140 20v380" />
        <path d="M300 0l40 420" />
        <path d="M470 30l-30 360" />
        <path d="M0 260c120-10 220 10 360-20" />
      </g>
      {/* main road A660 */}
      <path d="M40 10c120 90 200 150 290 200s170 120 280 200" fill="none" stroke="#ffd9cc" strokeWidth="16" strokeLinecap="round" />
      <rect x="98" y="52" width="56" height="22" rx="6" fill="#ff7a59" transform="rotate(37 126 63)" />
      <text x="109" y="68" fontSize="12" fontWeight="700" fill="#0b2427" transform="rotate(37 126 63)" fontFamily="inherit">A660</text>
      {/* railway */}
      <path d="M0 110c140 30 300 10 640 70" fill="none" stroke="#0f5257" strokeWidth="4" strokeDasharray="14 8" opacity=".55" />
      <circle cx="210" cy="124" r="9" fill="#fff" stroke="#0f5257" strokeWidth="4" />
      <text x="168" y="104" fontSize="13" fontWeight="600" fill="#0f5257" fontFamily="inherit">Headingley station</text>
      {/* walking route */}
      <path d="M214 132c30 40 60 56 96 70" fill="none" stroke="#0f5257" strokeWidth="3" strokeDasharray="2 7" strokeLinecap="round" />
      {/* pin */}
      <g transform="translate(316 208)">
        <circle r="34" fill="#0f5257" opacity=".12" />
        <path d="M0-30c-13 0-22 9.5-22 21.5C-22 6 0 26 0 26S22 6 22-8.5C22-20.5 13-30 0-30z" fill="#0f5257" />
        <circle cy="-9" r="8" fill="#e8f5f1" />
      </g>
      <g transform="translate(350 172)">
        <rect width="150" height="44" rx="12" fill="#ffffff" stroke="#dbe8e5" />
        <text x="14" y="19" fontSize="13" fontWeight="700" fill="#0b2427" fontFamily="inherit">Northbridge Dental</text>
        <text x="14" y="35" fontSize="12" fill="#4c6568" fontFamily="inherit">6 min walk from station</text>
      </g>
    </svg>
  )
}
