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
      {/* House silhouette */}
      <path
        d="M10 2L2 8.5H3.8V18H16.2V8.5H18L10 2Z"
        fill={color}
      />
      {/* Keyhole circle — reveals green bg */}
      <circle cx="10" cy="11.6" r="2" fill="#006241" />
      {/* Keyhole stem */}
      <path
        d="M8.6 13.2L8.2 16.6H11.8L11.4 13.2Z"
        fill="#006241"
      />
    </svg>
  );
}
