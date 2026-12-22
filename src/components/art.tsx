export function Lotus({ className = '' }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 40" className={className} aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.6">
      <path d="M32 4c7 7 9 18 0 30-9-12-7-23 0-30Z" />
      <path d="M32 34C20 33 11 24 12 12c10 1 18 9 20 22Zm0 0c12-1 21-10 20-22-10 1-18 9-20 22Z" />
      <path d="M32 34C18 39 8 34 3 26c9-4 19-2 29 8Zm0 0c14 5 24 0 29-8-9-4-19-2-29 8Z" />
    </svg>
  );
}

export function OpenBook({ className = '' }: { className?: string }) {
  return (
    <svg viewBox="0 0 360 240" className={`book ${className}`} role="img" aria-label="Minh họa cuốn sách cổ đang mở, điểm cành hoa đào">
      <path d="M20 58 180 78 340 58v150l-160 20-160-20Z" fill="#38271F" />
      <path d="M180 66C140 40 80 38 34 48v148c48-10 108-6 146 20Z" fill="#fbf5e9" stroke="#C49A55" strokeWidth="2" />
      <path className="leaf" d="M180 66c40-26 100-28 146-18v148c-48-10-108-6-146 20Z" fill="#f7eedd" stroke="#C49A55" strokeWidth="2" />
      <g stroke="#38271F" strokeWidth="2" opacity=".45" fill="none">
        {[0, 1, 2, 3, 4].map((i) => <path key={i} d={`M${66 + i * 22} ${74 + i * 3}v${96 - (i % 2) * 22}`} strokeDasharray="7 6" />)}
      </g>
      <path d="M330 30c-30 10-55 30-70 62m38-38c-12-2-20-10-24-18" stroke="#38271F" strokeWidth="3" fill="none" />
      {[[262, 90], [288, 60], [320, 34], [272, 34], [300, 80]].map(([x, y]) => (
        <g key={`${x}-${y}`} transform={`translate(${x} ${y})`}>
          {[0, 72, 144, 216, 288].map((r) => <ellipse key={r} cy="-7" rx="5" ry="7" fill="#c96a72" transform={`rotate(${r})`} />)}
          <circle r="3" fill="#C49A55" />
        </g>
      ))}
    </svg>
  );
}
