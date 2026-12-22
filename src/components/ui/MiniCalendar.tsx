"use client";

import { useMemo } from "react";
import { cn } from "@/lib/utils";

interface MiniCalendarProps {
  year: number;
  month: number; // 0-indexed (11 = December)
  selectedDay?: number;
  highlightDays?: Record<number, "urgent" | "open" | "milestone">;
  onSelectDay?: (day: number) => void;
  title?: string;
}

const BULAN = [
  "Januari",
  "Februari",
  "Maret",
  "April",
  "Mei",
  "Juni",
  "Juli",
  "Agustus",
  "September",
  "Oktober",
  "November",
  "Desember",
];

export function MiniCalendar({
  year,
  month,
  selectedDay = 22,
  highlightDays = {},
  onSelectDay,
  title,
}: MiniCalendarProps) {
  const { days, firstOffset } = useMemo(() => {
    const first = new Date(year, month, 1).getDay();
    const total = new Date(year, month + 1, 0).getDate();
    return {
      days: Array.from({ length: total }, (_, i) => i + 1),
      firstOffset: first,
    };
  }, [year, month]);

  return (
    <div className="editorial-card p-5">
      <div className="mb-3.5 flex items-center justify-between">
        <h3 className="text-[16px] font-bold tracking-tight text-[#302720]">
          {title ?? `${BULAN[month]}, ${year}`}
        </h3>
      </div>

      <div className="grid grid-cols-7 gap-1.5">
        {Array.from({ length: firstOffset }).map((_, idx) => (
          <div key={`empty-${idx}`} className="h-7 w-full" />
        ))}
        {days.map((day) => {
          const isSelected = day === selectedDay;
          const marker = highlightDays[day];
          return (
            <button
              key={day}
              type="button"
              onClick={() => onSelectDay?.(day)}
              title={
                marker === "urgent"
                  ? `Tanggal ${day}: Tenggat Segera`
                  : marker === "open"
                  ? `Tanggal ${day}: Tenggat Hibah`
                  : `Tanggal ${day}`
              }
              className={cn(
                "relative flex h-7 w-full items-center justify-center rounded-[7px] text-[10.5px] font-semibold transition-all",
                isSelected
                  ? "border-[1.8px] border-[#302720] bg-[#fcfbf8] text-[#302720] shadow-xs"
                  : marker === "urgent"
                  ? "bg-[#f4dfdc] text-[#9e2f20] hover:bg-[#edd1cd]"
                  : marker === "open"
                  ? "bg-[#e3ede5] text-[#276135] hover:bg-[#d6e6da]"
                  : "bg-[#eae5dc] text-[#998d80] hover:bg-[#e1dbd0]"
              )}
            >
              {day}
              {marker === "urgent" && !isSelected && (
                <span className="absolute -right-0.5 -top-0.5 h-2 w-2 rounded-full bg-[#b83928]" />
              )}
            </button>
          );
        })}
      </div>

      <div className="mt-3.5 flex items-center gap-3 text-[10px] font-medium text-[#7f7264]">
        <span className="inline-flex items-center gap-1">
          <span className="h-2 w-2 rounded-[2px] border border-[#302720] bg-[#fcfbf8]" />
          Hari ini
        </span>
        <span className="inline-flex items-center gap-1">
          <span className="h-2 w-2 rounded-[2px] bg-[#b83928]" />
          Tenggat
        </span>
        <span className="inline-flex items-center gap-1">
          <span className="h-2 w-2 rounded-[2px] bg-[#2d703e]" />
          Jadwal
        </span>
      </div>
    </div>
  );
}
