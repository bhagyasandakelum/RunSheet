"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useAuth } from "@/hooks/use-auth";
import { useEvent } from "@/providers/event-provider";
import { RunSheetLogo } from "@/components/common/logo";
import { cn } from "@/lib/utils/cn";

export interface NavItem {
  label: string;
  href: string;
  icon: React.ReactNode;
}

export interface SidebarProps {
  isOpen?: boolean;
  onClose?: () => void;
  userProfile?: {
    name?: string;
    team?: string;
    avatarUrl?: string | null;
  };
}

const PRIMARY_NAV: NavItem[] = [
  {
    label: "Dashboard",
    href: "/dashboard",
    icon: (
      <svg className="w-[18px] h-[18px]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.9} d="M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zM14 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z" />
      </svg>
    ),
  },
  {
    label: "My Events",
    href: "/events",
    icon: (
      <svg className="w-[18px] h-[18px]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.9} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
      </svg>
    ),
  },
  {
    label: "Team Members",
    href: "/members",
    icon: (
      <svg className="w-[18px] h-[18px]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.9} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" />
      </svg>
    ),
  },
  {
    label: "Invitations",
    href: "/invitations",
    icon: (
      <svg className="w-[18px] h-[18px]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.9} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
      </svg>
    ),
  },
  {
    label: "Teams",
    href: "/teams",
    icon: (
      <svg className="w-[18px] h-[18px]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.9} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
      </svg>
    ),
  },
  {
    label: "Tasks",
    href: "/tasks",
    icon: (
      <svg className="w-[18px] h-[18px]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.9} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4" />
      </svg>
    ),
  },
  {
    label: "Notifications",
    href: "/notifications",
    icon: (
      <svg className="w-[18px] h-[18px]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.9} d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
      </svg>
    ),
  },
];

const SECONDARY_NAV: NavItem[] = [
  {
    label: "Profile",
    href: "/profile",
    icon: (
      <svg className="w-[18px] h-[18px]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.9} d="M5.121 17.804A13.937 13.937 0 0112 16c2.5 0 4.847.655 6.879 1.804M15 10a3 3 0 11-6 0 3 3 0 016 0zm6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
      </svg>
    ),
  },
  {
    label: "Settings",
    href: "/settings",
    icon: (
      <svg className="w-[18px] h-[18px]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.9} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.9} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
      </svg>
    ),
  },
];

export const Sidebar: React.FC<SidebarProps> = ({ isOpen, onClose, userProfile }) => {
  const pathname = usePathname();
  const { user, logout } = useAuth();
  const { userTeamName } = useEvent();
  const router = useRouter();
  const [isDesktopExpanded, setIsDesktopExpanded] = useState(false);

  const displayName =
    userProfile?.name || (user ? `${user.firstName} ${user.lastName}` : "User");
  const displayTeam = userProfile?.team || userTeamName || "Event Member";
  const avatarSrc = userProfile?.avatarUrl || user?.profilePhotoUrl || null;
  const initials = displayName
    .split(" ")
    .filter(Boolean)
    .map((n) => n[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose?.();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, onClose]);

  const handleLogout = () => {
    logout();
    onClose?.();
    router.push("/login");
  };

  const isRouteActive = (href: string) =>
    pathname === href || (href !== "/dashboard" && pathname.startsWith(`${href}/`));

  const renderNavLink = (item: NavItem, showLabels: boolean, isMobile = false) => {
    const isActive = isRouteActive(item.href);

    return (
      <Link
        key={item.href}
        href={item.href}
        onClick={isMobile ? onClose : undefined}
        title={!showLabels ? item.label : undefined}
        aria-label={item.label}
        aria-current={isActive ? "page" : undefined}
        className={cn(
          "group/nav relative flex items-center h-10 rounded-xl text-[13px] font-medium transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#44D944]/70 overflow-hidden",
          isActive
            ? "bg-[#44D944] text-slate-950 font-semibold"
            : "text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800/70 hover:text-slate-900 dark:hover:text-slate-100"
        )}
      >
        {/* Fixed-width icon slot so icons never shift horizontally on expand/collapse */}
        <span className="w-11 h-10 flex items-center justify-center shrink-0">
          {item.icon}
        </span>

        <span
          className={cn(
            "whitespace-nowrap pr-3 transition-[opacity,transform] duration-150 ease-out motion-reduce:transition-none",
            showLabels
              ? "opacity-100 translate-x-0"
              : "opacity-0 -translate-x-1 pointer-events-none"
          )}
        >
          {item.label}
        </span>
      </Link>
    );
  };

  return (
    <>
      {/* Desktop Reserved Rail Slot (prevents main content from shifting when sidebar expands) */}
      <div className="hidden md:block w-[80px] shrink-0" aria-hidden="true" />

      {/* Desktop Floating Collapsible Rounded-Rectangle Sidebar */}
      <aside
        aria-label="Primary Navigation"
        onMouseEnter={() => setIsDesktopExpanded(true)}
        onMouseLeave={() => setIsDesktopExpanded(false)}
        onFocus={() => setIsDesktopExpanded(true)}
        onBlur={(e) => {
          if (!e.currentTarget.contains(e.relatedTarget as Node | null)) {
            setIsDesktopExpanded(false);
          }
        }}
        className={cn(
          "hidden md:flex fixed top-3 bottom-3 left-3 z-40 flex-col rounded-2xl bg-white/95 dark:bg-[#111622]/95 border border-slate-200/80 dark:border-slate-800/90 backdrop-blur-sm select-none overflow-hidden transition-[width,box-shadow] duration-200 ease-out motion-reduce:transition-none",
          isDesktopExpanded
            ? "w-[232px] shadow-xl shadow-slate-900/10 dark:shadow-black/40"
            : "w-[64px] shadow-xs"
        )}
      >
        {/* Brand Header */}
        <div className="h-16 px-2.5 flex items-center shrink-0 border-b border-slate-100 dark:border-slate-800/70">
          <Link
            href="/dashboard"
            aria-label="RunSheet Dashboard"
            className="flex items-center h-10 w-full rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#44D944]/70 overflow-hidden"
          >
            <span className="w-11 h-10 flex items-center justify-center shrink-0">
              <RunSheetLogo size="sm" iconOnly />
            </span>
            <span
              className={cn(
                "text-base font-extrabold tracking-tight text-slate-900 dark:text-slate-100 whitespace-nowrap transition-[opacity,transform] duration-150 ease-out motion-reduce:transition-none",
                isDesktopExpanded
                  ? "opacity-100 translate-x-0"
                  : "opacity-0 -translate-x-1 pointer-events-none"
              )}
            >
              RunSheet
            </span>
          </Link>
        </div>

        {/* Navigation Links */}
        <nav className="flex-1 px-2.5 py-3 space-y-1 overflow-y-auto overflow-x-hidden">
          {PRIMARY_NAV.map((item) => renderNavLink(item, isDesktopExpanded))}

          <div className="py-2">
            <div className="h-px bg-slate-200/70 dark:bg-slate-800/80 mx-1.5" />
          </div>

          {SECONDARY_NAV.map((item) => renderNavLink(item, isDesktopExpanded))}
        </nav>

        {/* User Profile & Logout Footer */}
        <div className="px-2.5 py-3 border-t border-slate-100 dark:border-slate-800/80 space-y-1.5 shrink-0">
          <Link
            href="/profile"
            title={!isDesktopExpanded ? `${displayName} — ${displayTeam}` : undefined}
            className="flex items-center h-11 rounded-xl hover:bg-slate-100/80 dark:hover:bg-slate-800/60 transition-colors overflow-hidden focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#44D944]/70"
          >
            <span className="w-11 h-11 flex items-center justify-center shrink-0">
              {avatarSrc ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={avatarSrc}
                  alt={displayName}
                  className="w-8 h-8 rounded-full object-cover ring-1 ring-slate-200 dark:ring-slate-700"
                />
              ) : (
                <span className="w-8 h-8 rounded-full bg-emerald-100 dark:bg-emerald-950/70 border border-emerald-500/30 flex items-center justify-center text-[11px] font-bold text-emerald-800 dark:text-emerald-300">
                  {initials || "U"}
                </span>
              )}
            </span>

            <div
              className={cn(
                "min-w-0 pr-3 transition-[opacity,transform] duration-150 ease-out motion-reduce:transition-none",
                isDesktopExpanded
                  ? "opacity-100 translate-x-0"
                  : "opacity-0 -translate-x-1 pointer-events-none"
              )}
            >
              <p className="text-xs font-semibold text-slate-900 dark:text-white truncate leading-tight">
                {displayName}
              </p>
              <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate leading-tight mt-0.5">
                {displayTeam}
              </p>
            </div>
          </Link>

          <button
            type="button"
            onClick={handleLogout}
            title={!isDesktopExpanded ? "Logout" : undefined}
            aria-label="Logout"
            className="w-full flex items-center h-10 rounded-xl text-[13px] font-medium text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/30 transition-colors cursor-pointer overflow-hidden focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500/50"
          >
            <span className="w-11 h-10 flex items-center justify-center shrink-0">
              <svg className="w-[18px] h-[18px]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.9} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
              </svg>
            </span>
            <span
              className={cn(
                "whitespace-nowrap pr-3 transition-[opacity,transform] duration-150 ease-out motion-reduce:transition-none",
                isDesktopExpanded
                  ? "opacity-100 translate-x-0"
                  : "opacity-0 -translate-x-1 pointer-events-none"
              )}
            >
              Logout
            </span>
          </button>
        </div>
      </aside>

      {/* Mobile & Tablet Drawer Navigation */}
      {isOpen && (
        <div
          className="fixed inset-0 z-40 bg-slate-950/50 backdrop-blur-[2px] md:hidden"
          onClick={onClose}
          aria-hidden="true"
        />
      )}

      <aside
        aria-label="Mobile Navigation"
        aria-hidden={!isOpen}
        className={cn(
          "fixed top-2 bottom-2 left-2 z-50 w-64 rounded-2xl bg-white dark:bg-[#111622] border border-slate-200/80 dark:border-slate-800 shadow-xl flex flex-col transition-transform duration-200 ease-out motion-reduce:transition-none md:hidden select-none",
          isOpen ? "translate-x-0" : "-translate-x-[calc(100%+1rem)] pointer-events-none"
        )}
      >
        <div className="h-16 px-4 flex items-center justify-between border-b border-slate-100 dark:border-slate-800/80 shrink-0">
          <Link href="/dashboard" onClick={onClose} className="flex items-center">
            <RunSheetLogo size="sm" />
          </Link>

          <button
            type="button"
            onClick={onClose}
            className="text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 p-2 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
            aria-label="Close navigation menu"
          >
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        <nav className="flex-1 p-2.5 space-y-1 overflow-y-auto">
          {PRIMARY_NAV.map((item) => renderNavLink(item, true, true))}

          <div className="py-2">
            <div className="h-px bg-slate-200/70 dark:bg-slate-800/80 mx-1.5" />
          </div>

          {SECONDARY_NAV.map((item) => renderNavLink(item, true, true))}
        </nav>

        <div className="p-3 border-t border-slate-100 dark:border-slate-800/80 space-y-2 shrink-0">
          <Link
            href="/profile"
            onClick={onClose}
            className="flex items-center gap-3 p-1.5 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800/60 transition-colors"
          >
            {avatarSrc ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={avatarSrc}
                alt={displayName}
                className="w-9 h-9 rounded-full object-cover ring-1 ring-slate-200 dark:ring-slate-700 shrink-0"
              />
            ) : (
              <div className="w-9 h-9 rounded-full bg-emerald-100 dark:bg-emerald-950/70 border border-emerald-500/30 flex items-center justify-center text-xs font-bold text-emerald-800 dark:text-emerald-300 shrink-0">
                {initials || "U"}
              </div>
            )}
            <div className="flex-1 min-w-0">
              <p className="text-xs font-semibold text-slate-900 dark:text-white truncate">
                {displayName}
              </p>
              <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                {displayTeam}
              </p>
            </div>
          </Link>

          <button
            type="button"
            onClick={handleLogout}
            className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-medium text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/30 transition-colors cursor-pointer"
          >
            <svg className="w-4 h-4 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.9} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
            </svg>
            <span>Logout</span>
          </button>
        </div>
      </aside>
    </>
  );
};
