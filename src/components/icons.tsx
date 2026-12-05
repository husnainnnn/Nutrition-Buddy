// Small inline SVG icons (stroke style). No emoji icons anywhere in the app.

type IconProps = { className?: string };

function base(className: string | undefined, children: React.ReactNode, viewBox = "0 0 24 24") {
  return (
    <svg
      className={className ?? "h-5 w-5"}
      viewBox={viewBox}
      fill="none"
      stroke="currentColor"
      strokeWidth={1.8}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {children}
    </svg>
  );
}

export function LeafIcon({ className }: IconProps) {
  return base(
    className,
    <>
      <path d="M11 20A7 7 0 0 1 4 13c0-4 3-8 9-9 5-1 7-1 7-1s0 2-1 7c-1 6-5 9-8 10Z" />
      <path d="M4 21c4-6 8-9 12-11" />
    </>
  );
}

export function BowlIcon({ className }: IconProps) {
  return base(
    className,
    <>
      <path d="M4 12h16a8 8 0 0 1-16 0Z" />
      <path d="M9 8c0-2 2-2 2-4M14 8c0-2 2-2 2-4" />
      <path d="M9 20h6" />
    </>
  );
}

export function ChartIcon({ className }: IconProps) {
  return base(
    className,
    <>
      <path d="M4 20V10M10 20V4M16 20v-7M22 20H2" />
    </>
  );
}

export function LogIcon({ className }: IconProps) {
  return base(
    className,
    <>
      <path d="M5 4h14v16H5z" />
      <path d="M9 9h6M9 13h6M9 17h4" />
    </>
  );
}

export function SettingsIcon({ className }: IconProps) {
  return base(
    className,
    <>
      <circle cx="12" cy="12" r="3" />
      <path d="M19.4 15a1.7 1.7 0 0 0 .34 1.87l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.7 1.7 0 0 0-1.87-.34 1.7 1.7 0 0 0-1 1.55V21a2 2 0 1 1-4 0v-.09a1.7 1.7 0 0 0-1.11-1.55 1.7 1.7 0 0 0-1.87.34l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06A1.7 1.7 0 0 0 4.6 15a1.7 1.7 0 0 0-1.55-1H3a2 2 0 1 1 0-4h.09A1.7 1.7 0 0 0 4.6 8.44a1.7 1.7 0 0 0-.34-1.87l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06A1.7 1.7 0 0 0 9 4.6a1.7 1.7 0 0 0 1-1.55V3a2 2 0 1 1 4 0v.09a1.7 1.7 0 0 0 1 1.55 1.7 1.7 0 0 0 1.87-.34l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.7 1.7 0 0 0-.34 1.87c.26.6.86 1 1.55 1H21a2 2 0 1 1 0 4h-.09a1.7 1.7 0 0 0-1.51 1Z" />
    </>
  );
}

export function HomeIcon({ className }: IconProps) {
  return base(
    className,
    <>
      <path d="M3 10.5 12 3l9 7.5" />
      <path d="M5 9.5V21h14V9.5" />
    </>
  );
}

export function CameraIcon({ className }: IconProps) {
  return base(
    className,
    <>
      <path d="M4 8h3l2-3h6l2 3h3v11H4Z" />
      <circle cx="12" cy="13" r="3.5" />
    </>
  );
}

export function DropletIcon({ className, filled }: IconProps & { filled?: boolean }) {
  return (
    <svg
      className={className ?? "h-5 w-5"}
      viewBox="0 0 24 24"
      fill={filled ? "currentColor" : "none"}
      stroke="currentColor"
      strokeWidth={1.8}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M12 3s6 6.5 6 11a6 6 0 0 1-12 0c0-4.5 6-11 6-11Z" />
    </svg>
  );
}

export function StarIcon({ className, filled }: IconProps & { filled?: boolean }) {
  return (
    <svg
      className={className ?? "h-5 w-5"}
      viewBox="0 0 24 24"
      fill={filled ? "currentColor" : "none"}
      stroke="currentColor"
      strokeWidth={1.8}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M12 3.5l2.6 5.3 5.9.9-4.3 4.1 1 5.8-5.2-2.7-5.2 2.7 1-5.8L3.5 9.7l5.9-.9L12 3.5Z" />
    </svg>
  );
}

export function ScaleIcon({ className }: IconProps) {
  return base(
    className,
    <>
      <path d="M12 3v18M8 21h8" />
      <path d="M5 7h14" />
      <path d="M7 7l-2.5 6a2.9 2.9 0 0 0 5 0L7 7ZM17 7l-2.5 6a2.9 2.9 0 0 0 5 0L17 7Z" />
    </>
  );
}

export function HeartIcon({ className }: IconProps) {
  return base(
    className,
    <>
      <path d="M12 20.5S3.5 15.5 3.5 9.6A4.6 4.6 0 0 1 12 6.4a4.6 4.6 0 0 1 8.5 3.2c0 5.9-8.5 10.9-8.5 10.9Z" />
    </>
  );
}

export function BellIcon({ className }: IconProps) {
  return base(
    className,
    <>
      <path d="M18 9a6 6 0 1 0-12 0c0 6-2.5 7-2.5 7h17S18 15 18 9" />
      <path d="M10 20a2.2 2.2 0 0 0 4 0" />
    </>
  );
}
