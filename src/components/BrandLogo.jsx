export default function BrandLogo({ size = 26 }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 32 32"
      fill="none"
      className="brand-logo"
      aria-hidden="true"
    >
      <circle cx="16" cy="16" r="5.6" fill="currentColor" />
      <g strokeLinecap="round" strokeWidth="2.2">
        <line x1="16" y1="6.8" x2="16" y2="3.4" stroke="#2e4036" />
        <line x1="22.5" y1="9.5" x2="24.8" y2="7.2" stroke="#516859" />
        <line x1="25.2" y1="16" x2="28.6" y2="16" stroke="#3d5245" />
        <line x1="22.5" y1="22.5" x2="24.8" y2="24.8" stroke="#6b8373" />
        <line x1="16" y1="25.2" x2="16" y2="28.6" stroke="#57735f" />
        <line x1="9.5" y1="22.5" x2="7.2" y2="24.8" stroke="#6b8373" />
        <line x1="6.8" y1="16" x2="3.4" y2="16" stroke="#3d5245" />
        <line x1="9.5" y1="9.5" x2="7.2" y2="7.2" stroke="#516859" />
      </g>
    </svg>
  );
}
