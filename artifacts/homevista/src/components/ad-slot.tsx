interface AdSlotProps {
  size: "leaderboard" | "banner" | "rectangle" | "mobile-banner";
  className?: string;
}

const SIZE_CONFIG = {
  leaderboard: {
    label: "728 × 90",
    w: "w-full max-w-[728px]",
    h: "h-[90px]",
    desc: "Leaderboard",
  },
  banner: {
    label: "468 × 60",
    w: "w-full max-w-[468px]",
    h: "h-[60px]",
    desc: "Banner",
  },
  rectangle: {
    label: "300 × 250",
    w: "w-full max-w-[300px]",
    h: "h-[250px]",
    desc: "Medium Rectangle",
  },
  "mobile-banner": {
    label: "320 × 50",
    w: "w-full max-w-[320px]",
    h: "h-[50px]",
    desc: "Mobile Banner",
  },
};

export function AdSlot({ size, className = "" }: AdSlotProps) {
  const cfg = SIZE_CONFIG[size];
  return (
    <div className={`flex justify-center ${className}`}>
      <div
        className={`${cfg.w} ${cfg.h} flex flex-col items-center justify-center rounded-xl border-2 border-dashed select-none`}
        style={{ borderColor: "rgba(0,0,0,0.10)", backgroundColor: "rgba(0,0,0,0.02)" }}
        aria-label="Advertisement"
      >
        <p className="text-[10px] font-semibold uppercase tracking-widest" style={{ color: "rgba(0,0,0,0.25)" }}>
          Advertisement
        </p>
        <p className="text-[9px] mt-0.5" style={{ color: "rgba(0,0,0,0.18)" }}>
          Google Ads · {cfg.desc} · {cfg.label}
        </p>
      </div>
    </div>
  );
}
