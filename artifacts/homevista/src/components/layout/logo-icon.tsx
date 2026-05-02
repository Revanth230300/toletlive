interface LogoIconProps {
  className?: string;
  color?: string;
}

export function LogoIcon({ className = "h-5 w-5", color = "white" }: LogoIconProps) {
  return (
    <svg
      viewBox="0 0 20 20"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
    >
      {/* House silhouette — inset from edges for breathing room */}
      <path
        d="M10 3.5L3.5 9H5V17H15V9H16.5L10 3.5Z"
        fill={color}
      />
      {/* Keyhole circle */}
      <circle cx="10" cy="11.8" r="1.7" fill="#006241" />
      {/* Keyhole stem */}
      <path
        d="M8.8 13.2L8.5 16H11.5L11.2 13.2Z"
        fill="#006241"
      />
    </svg>
  );
}
