interface RadialLogoProps {
  className?: string;
}

const LOGO_RAYS = Array.from({ length: 24 }, (_, index) => {
  const angle = -Math.PI / 2 + (index * Math.PI * 2) / 24;
  const cos = Math.cos(angle);
  const sin = Math.sin(angle);
  return {
    x1: Number((26 + 10.4 * cos).toFixed(2)),
    y1: Number((26 + 10.4 * sin).toFixed(2)),
    x2: Number((26 + 22.6 * cos).toFixed(2)),
    y2: Number((26 + 22.6 * sin).toFixed(2)),
  };
});

export function RadialLogo({ className = "h-8 w-8" }: RadialLogoProps) {
  return (
    <svg className={className} viewBox="0 0 52 52" fill="none" aria-hidden="true">
      <g className="rays" stroke="#f4f4f4" strokeWidth="1.4" strokeLinecap="round">
        {LOGO_RAYS.map((ray, index) => (
          <line key={index} x1={ray.x1} y1={ray.y1} x2={ray.x2} y2={ray.y2} />
        ))}
      </g>
      <circle cx="26" cy="26" r="7.4" fill="#fbfbfb" />
    </svg>
  );
}
