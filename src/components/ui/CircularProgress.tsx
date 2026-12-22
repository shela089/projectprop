"use client";

import { cn } from "@/lib/utils";

interface CircularProgressProps {
  value: number; // 0 - 100
  size?: number;
  strokeWidth?: number;
  color?: "green" | "terracotta" | "ochre" | "espresso";
  icon?: React.ReactNode;
  sublabel?: string;
  className?: string;
}

const COLOR_MAP = {
  green: "#2d703e",
  terracotta: "#b83928",
  ochre: "#b0741f",
  espresso: "#3d3127",
};

export function CircularProgress({
  value,
  size = 98,
  strokeWidth = 6,
  color = "green",
  icon,
  sublabel,
  className,
}: CircularProgressProps) {
  const clamped = Math.max(0, Math.min(100, Math.round(value)));
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (clamped / 100) * circumference;

  return (
    <div
      className={cn("relative inline-flex items-center justify-center shrink-0", className)}
      style={{ width: size, height: size }}
    >
      <svg width={size} height={size} className="-rotate-90">
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="#e5dfd5"
          strokeWidth={strokeWidth}
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={COLOR_MAP[color]}
          strokeWidth={strokeWidth}
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          strokeLinecap="round"
          className="transition-all duration-500 ease-out"
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center leading-none">
        {icon && <div className="mb-1 opacity-85">{icon}</div>}
        <span className="text-[19px] font-bold tracking-tight text-[#302720]">
          {clamped}%
        </span>
        {sublabel && (
          <span className="mt-0.5 text-[10px] font-medium text-[#7f7264]">
            {sublabel}
          </span>
        )}
      </div>
    </div>
  );
}
