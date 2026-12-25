interface MountainMarkProps {
  className?: string;
}

export function MountainMark({ className }: MountainMarkProps) {
  return (
    <svg
      viewBox="0 0 48 22"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.4}
      strokeLinejoin="round"
      strokeLinecap="round"
      aria-hidden="true"
      className={className}
    >
      <path d="M1 21 L15 4 L24 14 L31 7 L47 21" />
      <path d="M10 21 L15 15 L19 21" />
      <path d="M27 21 L31 16 L36 21" />
    </svg>
  );
}
