"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  LayoutDashboard,
  CalendarClock,
  Layers3,
  FolderKanban,
  Search,
  Bell,
  MessageSquareText,
  RotateCcw,
  Menu,
  X,
  Check,
  Sparkles,
} from "lucide-react";
import { useAppStore } from "@/lib/store";
import { cn, daysUntil, formatTanggalID } from "@/lib/utils";
import { ToastStack } from "@/components/ui/Toast";

const NAV_ITEMS = [
  { href: "/", label: "Dasbor", icon: LayoutDashboard },
  { href: "/grants", label: "Hibah", icon: CalendarClock },
  { href: "/templates", label: "Template", icon: Layers3 },
  { href: "/projects", label: "Proyek", icon: FolderKanban },
];

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const {
    grants,
    searchQuery,
    setSearchQuery,
    autosaveStatus,
    lastSavedAt,
    resetSeedData,
  } = useAppStore();

  const [mobileOpen, setMobileOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);

  const urgentGrants = grants.filter(
    (g) => g.status !== "Ditutup" && daysUntil(g.deadline) <= 14
  );

  const isNavActive = (href: string) => {
    if (href === "/") return pathname === "/";
    return pathname.startsWith(href);
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (pathname === "/" && searchQuery.trim()) {
      router.push("/grants");
    }
  };

  return (
    <div className="min-h-screen bg-[#dfd9cd] p-0 sm:p-3 lg:p-5">
      {/* Main rounded editorial frame inspired by reference */}
      <div className="mx-auto flex min-h-[calc(100vh-2.5rem)] max-w-[1440px] overflow-hidden bg-[#eae7df] shadow-[0_20px_60px_rgba(48,39,32,0.12)] sm:rounded-[30px] sm:border sm:border-[#d7d0c2]">
        {/* Desktop Sidebar */}
        <aside className="sidebar-texture hidden w-[132px] shrink-0 flex-col items-center py-7 text-white md:flex lg:w-[148px]">
          {/* Profile */}
          <Link href="/" className="group flex flex-col items-center text-center">
            <div className="relative h-14 w-14 overflow-hidden rounded-full border-2 border-[#f7f5f0]/85 shadow-sm transition group-hover:scale-105">
              <img
                src="/images/avatar-ratna.jpg"
                alt="Dr. Ratna Wijaya"
                className="h-full w-full object-cover"
              />
            </div>
            <span className="mt-2.5 text-[12px] font-semibold tracking-tight text-[#fcfbf8]">
              Dr. Ratna W.
            </span>
            <span className="text-[10px] font-medium text-[#f2ece2]/80">
              GrantForge
            </span>
          </Link>

          {/* Nav items with reference curved cutout notch */}
          <nav className="mt-8 flex w-full flex-col gap-3 pl-3">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const active = isNavActive(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={cn(
                    "group flex w-full flex-col items-center justify-center py-3 pr-2 transition-all",
                    active
                      ? "sidebar-active-notch font-bold text-[#302720]"
                      : "rounded-l-[24px] text-[#f7f3eb]/85 hover:bg-white/10 hover:text-white"
                  )}
                >
                  <Icon
                    className={cn(
                      "h-5 w-5 transition-transform group-hover:scale-105",
                      active ? "text-[#302720]" : "text-[#f7f3eb]/90"
                    )}
                    strokeWidth={active ? 2.2 : 1.75}
                  />
                  <span className="mt-1.5 text-[11px] tracking-tight">
                    {item.label}
                  </span>
                </Link>
              );
            })}
          </nav>

          {/* Bottom utilities */}
          <div className="mt-auto flex w-full flex-col items-center gap-3 px-2 pt-6">
            <button
              type="button"
              onClick={resetSeedData}
              title="Pulihkan data contoh awal"
              className="flex flex-col items-center gap-1 rounded-2xl px-3 py-2 text-[#f7f3eb]/80 transition hover:bg-white/10 hover:text-white"
            >
              <RotateCcw className="h-4 w-4" />
              <span className="text-[10px] font-medium">Reset Demo</span>
            </button>
          </div>
        </aside>

        {/* Mobile Drawer Overlay */}
        {mobileOpen && (
          <div className="fixed inset-0 z-40 flex md:hidden">
            <div
              className="fixed inset-0 bg-[#302720]/35 backdrop-blur-[2px]"
              onClick={() => setMobileOpen(false)}
            />
            <aside className="sidebar-texture relative z-50 flex w-64 flex-col p-6 text-white shadow-xl">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <img
                    src="/images/avatar-ratna.jpg"
                    alt="Dr. Ratna Wijaya"
                    className="h-11 w-11 rounded-full border-2 border-[#f7f5f0] object-cover"
                  />
                  <div>
                    <p className="text-sm font-bold leading-tight">Dr. Ratna W.</p>
                    <p className="text-[11px] text-[#f2ece2]/80">HibahStudio</p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setMobileOpen(false)}
                  className="rounded-xl p-1.5 hover:bg-white/15"
                  aria-label="Tutup menu"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
              <nav className="mt-8 flex flex-col gap-1.5">
                {NAV_ITEMS.map((item) => {
                  const Icon = item.icon;
                  const active = isNavActive(item.href);
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      onClick={() => setMobileOpen(false)}
                      className={cn(
                        "flex items-center gap-3 rounded-2xl px-4 py-3 text-sm font-semibold transition",
                        active
                          ? "bg-[#eae7df] text-[#302720]"
                          : "text-[#f7f3eb] hover:bg-white/12"
                      )}
                    >
                      <Icon className="h-4.5 w-4.5" />
                      {item.label}
                    </Link>
                  );
                })}
              </nav>
            </aside>
          </div>
        )}

        {/* Main Content Area */}
        <div className="paper-canvas flex min-w-0 flex-1 flex-col">
          {/* Top Bar */}
          <header className="flex flex-wrap items-center justify-between gap-3 px-5 pb-3 pt-5 sm:px-8 lg:px-10">
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setMobileOpen(true)}
                className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-[#d4ccbe] bg-[#f7f5f0] text-[#302720] md:hidden"
                aria-label="Buka navigasi"
              >
                <Menu className="h-5 w-5" />
              </button>
              <div>
                <p className="text-[14px] font-bold tracking-tight text-[#302720] sm:text-[15px]">
                  GrantForge <span className="font-normal text-[#7f7264]">· HibahStudio</span>
                </p>
                <div className="flex items-center gap-1.5 text-[11px] text-[#7f7264]">
                  {autosaveStatus === "saving" ? (
                    <>
                      <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-[#b0741f]" />
                      <span>Menyimpan otomatis...</span>
                    </>
                  ) : (
                    <>
                      <Check className="h-3 w-3 text-[#2d703e]" />
                      <span>Tersimpan lokal · {lastSavedAt}</span>
                    </>
                  )}
                </div>
              </div>
            </div>

            <div className="flex items-center gap-2.5 sm:gap-3.5">
              {/* Search pill */}
              <form
                onSubmit={handleSearchSubmit}
                className="relative hidden w-56 sm:block lg:w-72"
              >
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Cari hibah, template, proyek..."
                  className="h-10 w-full rounded-full border border-[#cfc6b7] bg-[#f3f0e8] pl-4 pr-10 text-[12.5px] text-[#302720] placeholder:text-[#8f8273] focus:border-[#7a6a58] focus:bg-[#fcfbf8] focus:outline-none"
                />
                <Search className="pointer-events-none absolute right-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#7f7264]" />
              </form>

              <Link
                href="/projects/proj-iklim-padi"
                title="Buka Generator Proposal AI"
                className="inline-flex h-9 w-9 items-center justify-center rounded-full text-[#4a3e33] transition hover:bg-[#e1dbd0]"
              >
                <MessageSquareText className="h-[19px] w-[19px]" strokeWidth={1.9} />
              </Link>

              {/* Notification popover */}
              <div className="relative">
                <button
                  type="button"
                  onClick={() => setNotifOpen((v) => !v)}
                  className="relative inline-flex h-9 w-9 items-center justify-center rounded-full text-[#4a3e33] transition hover:bg-[#e1dbd0]"
                  aria-label="Notifikasi tenggat"
                >
                  <Bell className="h-[19px] w-[19px]" strokeWidth={1.9} />
                  {urgentGrants.length > 0 && (
                    <span className="absolute right-1.5 top-1.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-[#b83928] px-1 text-[9px] font-bold text-white">
                      {urgentGrants.length}
                    </span>
                  )}
                </button>
                {notifOpen && (
                  <div className="absolute right-0 top-11 z-30 w-80 rounded-2xl border border-[#d6cec0] bg-[#fcfbf8] p-4 shadow-xl">
                    <div className="mb-2.5 flex items-center justify-between">
                      <span className="text-[13px] font-bold text-[#302720]">
                        Radar Tenggat Mendesak
                      </span>
                      <button
                        type="button"
                        onClick={() => setNotifOpen(false)}
                        className="text-[11px] font-medium text-[#7f7264] hover:text-[#302720]"
                      >
                        Tutup
                      </button>
                    </div>
                    <div className="space-y-2">
                      {urgentGrants.length === 0 ? (
                        <p className="text-[12px] text-[#7f7264]">
                          Tidak ada hibah yang tutup dalam 14 hari ke depan.
                        </p>
                      ) : (
                        urgentGrants.map((g) => (
                          <Link
                            key={g.id}
                            href="/grants"
                            onClick={() => setNotifOpen(false)}
                            className="block rounded-xl border border-[#e7e0d4] bg-[#f7f5f0] p-2.5 transition hover:border-[#b83928]/40"
                          >
                            <p className="line-clamp-1 text-[12px] font-semibold text-[#302720]">
                              {g.title}
                            </p>
                            <div className="mt-1 flex items-center justify-between text-[11px]">
                              <span className="text-[#7f7264]">
                                {formatTanggalID(g.deadline, true)}
                              </span>
                              <span className="font-semibold text-[#b83928]">
                                {daysUntil(g.deadline)} hari lagi
                              </span>
                            </div>
                          </Link>
                        ))
                      )}
                    </div>
                    <Link
                      href="/grants"
                      onClick={() => setNotifOpen(false)}
                      className="mt-3 flex items-center justify-center gap-1.5 rounded-xl bg-[#3d3127] py-2 text-[12px] font-semibold text-white transition hover:bg-[#302720]"
                    >
                      <Sparkles className="h-3.5 w-3.5" />
                      Lihat Semua Hibah
                    </Link>
                  </div>
                )}
              </div>
            </div>
          </header>

          <main className="flex-1 px-5 pb-10 pt-2 sm:px-8 lg:px-10">
            {children}
          </main>
        </div>
      </div>

      <ToastStack />
    </div>
  );
}
