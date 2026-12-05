export function ChibchaSunLogo({ className = '' }) {
  return (
    <svg
      className={className}
      viewBox="0 0 48 48"
      fill="none"
      stroke="#A8B89A"
      strokeWidth="2.4"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <circle cx="24" cy="12" r="5" />
      <path d="M17 8l3 2M31 8l-3 2M24 3v3" />
      <path d="M24 17v11M16 22h16" />
      <path d="M6 36c4 4 8 4 12 0s8-4 12 0 8 4 12 0" />
      <path d="M14 31c0-3 4-3 4 0s-4 3-4 0" stroke="#E7A9B8" />
      <path d="M30 31c0-3 4-3 4 0s-4 3-4 0" stroke="#E7A9B8" />
    </svg>
  );
}

export function LandingLogo() {
  return (
    <svg
      viewBox="0 0 48 48"
      fill="none"
      stroke="#A8B89A"
      strokeWidth="2.4"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <circle cx="24" cy="12" r="5" />
      <path d="M17 8l3 2M31 8l-3 2M24 3v3" />
      <path d="M24 17v11M16 22h16" />
      <path d="M6 36c4 4 8 4 12 0s8-4 12 0 8 4 12 0" />
    </svg>
  );
}

export function SpiralWatermark() {
  return (
    <svg
      className="wm"
      viewBox="0 0 100 100"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      aria-hidden="true"
    >
      <path d="M50 50m0-3a3 3 0 1 1-3 3 7 7 0 1 1 7 7 12 12 0 1 1-12-12 18 18 0 1 1 18 18 24 24 0 1 1-24-24 30 30 0 1 1 30 30" />
    </svg>
  );
}

export function CheckSvg({ className = '', style }) {
  return (
    <svg className={className} style={style} viewBox="0 0 24 24">
      <path d="M5 12l5 5 9-10" />
    </svg>
  );
}

export function CloseSvg({ className = '' }) {
  return (
    <svg className={className} viewBox="0 0 24 24">
      <path d="M6 6l12 12M18 6L6 18" />
    </svg>
  );
}

export function HomeIcon() {
  return (
    <svg viewBox="0 0 24 24">
      <path d="M3 11l9-8 9 8" />
      <path d="M5 10v10h14V10" />
    </svg>
  );
}

export function ProfileIcon() {
  return (
    <svg viewBox="0 0 24 24">
      <circle cx="12" cy="8" r="4" />
      <path d="M4 21c0-4 4-7 8-7s8 3 8 7" />
    </svg>
  );
}

export function GlobeIcon() {
  return (
    <svg viewBox="0 0 24 24">
      <circle cx="12" cy="12" r="9" />
      <path d="M3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18" />
    </svg>
  );
}

export function StarIcon() {
  return (
    <svg viewBox="0 0 24 24">
      <path d="M12 3l2.8 5.8 6.2.9-4.5 4.4 1 6.2L12 17.3 6.5 20.3l1-6.2L3 9.7l6.2-.9z" />
    </svg>
  );
}

export function UsersIcon() {
  return (
    <svg viewBox="0 0 24 24">
      <circle cx="9" cy="8" r="3.5" />
      <path d="M2 20c0-3.5 3-6 7-6s7 2.5 7 6" />
      <circle cx="17" cy="9" r="2.5" />
      <path d="M17 14c3 0 5 2 5 5" />
    </svg>
  );
}

export function UserPlusIcon() {
  return (
    <svg viewBox="0 0 24 24">
      <circle cx="10" cy="8" r="4" />
      <path d="M3 21c0-4 3-7 7-7M18 14v6M15 17h6" />
    </svg>
  );
}

export function SearchUsersIcon() {
  return (
    <svg viewBox="0 0 24 24">
      <circle cx="11" cy="11" r="7" />
      <path d="M20 20l-4-4" />
    </svg>
  );
}

export function TicketIcon() {
  return (
    <svg viewBox="0 0 24 24">
      <path d="M3 8a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v2a2 2 0 0 0 0 4v2a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-2a2 2 0 0 0 0-4z" />
      <path d="M14 6v12" strokeDasharray="2 3" />
    </svg>
  );
}

export function HamburgerIcon() {
  return (
    <svg
      width="18"
      height="18"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
    >
      <path d="M4 6h16M4 12h16M4 18h16" />
    </svg>
  );
}
