"use client";

import React, { useState, useEffect, useRef, useMemo } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEvent } from "@/providers/event-provider";
import { useTheme } from "@/providers/theme-provider";
import { notificationService } from "@/services/notification-service";
import { RunSheetLogo } from "@/components/common/logo";
import { UserMenu } from "./user-menu";

export interface HeaderProps {
  onMenuToggle?: () => void;
  title?: string;
  onSearch?: (query: string) => void;
  selectedEventName?: string;
  eventsList?: { eventId: string; eventName: string }[];
  onSelectEvent?: (eventId: string) => void;
}

const WORKSPACE_ROUTES = [
  { label: "Dashboard", href: "/dashboard", section: "Workspace" },
  { label: "My Events", href: "/events", section: "Workspace" },
  { label: "Create Event", href: "/events/create", section: "Action" },
  { label: "Team Members", href: "/members", section: "Workspace" },
  { label: "Invitations", href: "/invitations", section: "Workspace" },
  { label: "Teams", href: "/teams", section: "Workspace" },
  { label: "Tasks", href: "/tasks", section: "Workspace" },
  { label: "Notifications", href: "/notifications", section: "Workspace" },
  { label: "Profile", href: "/profile", section: "Account" },
  { label: "Settings", href: "/settings", section: "Account" },
];

const getBreadcrumb = (pathname: string) => {
  if (pathname.startsWith("/events/create")) return { parent: "Events", current: "Create Event" };
  if (pathname.match(/^\/events\/[^/]+\/edit/)) return { parent: "Events", current: "Edit Event" };
  if (pathname.match(/^\/events\/[^/]+/)) return { parent: "Events", current: "Event Overview" };
  if (pathname.startsWith("/events")) return { parent: "RunSheet", current: "Events" };

  if (pathname.startsWith("/teams/create")) return { parent: "Teams", current: "Create Team" };
  if (pathname.match(/^\/teams\/[^/]+\/edit/)) return { parent: "Teams", current: "Edit Team" };
  if (pathname.match(/^\/teams\/[^/]+/)) return { parent: "Teams", current: "Team Details" };
  if (pathname.startsWith("/teams")) return { parent: "RunSheet", current: "Teams" };

  if (pathname.startsWith("/tasks/create")) return { parent: "Tasks", current: "Create Task" };
  if (pathname.match(/^\/tasks\/[^/]+\/edit/)) return { parent: "Tasks", current: "Edit Task" };
  if (pathname.match(/^\/tasks\/[^/]+/)) return { parent: "Tasks", current: "Task Details" };
  if (pathname.startsWith("/tasks")) return { parent: "RunSheet", current: "Tasks" };

  if (pathname.startsWith("/members")) return { parent: "RunSheet", current: "Team Members" };
  if (pathname.startsWith("/invitations")) return { parent: "RunSheet", current: "Invitations" };
  if (pathname.startsWith("/notifications")) return { parent: "RunSheet", current: "Notifications" };
  if (pathname.startsWith("/profile")) return { parent: "RunSheet", current: "Profile" };
  if (pathname.startsWith("/settings")) return { parent: "RunSheet", current: "Settings" };

  return { parent: "RunSheet", current: "Dashboard" };
};

export const Header: React.FC<HeaderProps> = ({
  onMenuToggle,
  onSearch,
  selectedEventName: propEventName,
  eventsList: propEventsList,
  onSelectEvent: propSelectEvent,
}) => {
  const pathname = usePathname();
  const router = useRouter();
  const breadcrumb = getBreadcrumb(pathname);
  const { events, selectedEvent, setSelectedEventId } = useEvent();
  const { resolvedTheme, toggleTheme } = useTheme();

  const [searchQuery, setSearchQuery] = useState("");
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [isEventDropdownOpen, setIsEventDropdownOpen] = useState(false);
  const [unreadCount, setUnreadCount] = useState<number>(0);

  const searchInputRef = useRef<HTMLInputElement>(null);
  const searchContainerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let isMounted = true;
    const fetchUnread = async () => {
      try {
        const stats = await notificationService.getNotificationStatistics();
        if (isMounted) {
          setUnreadCount(stats?.unread ?? 0);
        }
      } catch {
        // Silently ignore network error
      }
    };

    fetchUnread();
    return () => {
      isMounted = false;
    };
  }, [pathname]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        searchInputRef.current?.focus();
        setIsSearchOpen(true);
      } else if (e.key === "Escape") {
        setIsSearchOpen(false);
        setIsEventDropdownOpen(false);
        searchInputRef.current?.blur();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (
        searchContainerRef.current &&
        !searchContainerRef.current.contains(e.target as Node)
      ) {
        setIsSearchOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const activeEventName =
    propEventName ||
    selectedEvent?.eventName ||
    (events.length > 0 ? events[0].eventName : "No Events");

  const effectiveEventsList = useMemo(
    () =>
      propEventsList ||
      events.map((e) => ({ eventId: e.eventId, eventName: e.eventName })),
    [propEventsList, events]
  );

  const quickJumpResults = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const matchedEvents = effectiveEventsList
      .filter((e) => !q || e.eventName.toLowerCase().includes(q))
      .slice(0, 4)
      .map((e) => ({
        label: e.eventName,
        href: `/events/${e.eventId}`,
        meta: "Event",
        eventId: e.eventId,
      }));

    const matchedRoutes = WORKSPACE_ROUTES.filter(
      (r) =>
        !q ||
        r.label.toLowerCase().includes(q) ||
        r.section.toLowerCase().includes(q)
    )
      .slice(0, 5)
      .map((r) => ({
        label: r.label,
        href: r.href,
        meta: r.section,
        eventId: undefined as string | undefined,
      }));

    return [...matchedEvents, ...matchedRoutes];
  }, [effectiveEventsList, searchQuery]);

  const handleSelect = (eventId: string) => {
    if (propSelectEvent) {
      propSelectEvent(eventId);
    } else {
      setSelectedEventId(eventId);
    }
  };

  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSearchQuery(e.target.value);
    setIsSearchOpen(true);
    onSearch?.(e.target.value);
  };

  const handleQuickJump = (item: { href: string; eventId?: string }) => {
    if (item.eventId) {
      handleSelect(item.eventId);
    }
    setIsSearchOpen(false);
    setSearchQuery("");
    router.push(item.href);
  };

  return (
    <header className="h-16 bg-white/95 dark:bg-[#111622]/95 backdrop-blur-sm border-b border-slate-200/80 dark:border-slate-800/80 sticky top-0 z-30 px-4 md:px-6 lg:px-8 flex items-center justify-between gap-4 select-none">
      <div className="flex items-center gap-3 min-w-0">
        {onMenuToggle && (
          <div className="flex items-center gap-2 md:hidden">
            <button
              type="button"
              onClick={onMenuToggle}
              className="p-2 rounded-lg border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
              aria-label="Toggle navigation menu"
            >
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
              </svg>
            </button>
            <Link href="/dashboard" className="flex items-center" aria-label="RunSheet Home">
              <RunSheetLogo size="xs" iconOnly />
            </Link>
          </div>
        )}

        <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-xs min-w-0">
          <span className="text-slate-400 font-medium hidden sm:inline">{breadcrumb.parent}</span>
          <span className="text-slate-300 dark:text-slate-600 font-medium hidden sm:inline">/</span>
          <span className="text-slate-900 dark:text-white font-semibold truncate">{breadcrumb.current}</span>
        </nav>

        <div className="relative ml-1 hidden sm:block">
          <button
            type="button"
            onClick={() => setIsEventDropdownOpen((prev) => !prev)}
            aria-expanded={isEventDropdownOpen}
            aria-haspopup="listbox"
            className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-slate-50 dark:bg-slate-900/90 border border-slate-200/80 dark:border-slate-800 text-xs font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#44D944]/60"
          >
            <svg className="w-3.5 h-3.5 text-slate-400 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
            </svg>
            <span className="truncate max-w-[150px]">{activeEventName}</span>
            <svg className="w-3.5 h-3.5 text-slate-400 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 9l4-4 4 4m0 6l-4 4-4-4" />
            </svg>
          </button>

          {isEventDropdownOpen && (
            <>
              <div
                className="fixed inset-0 z-40"
                onClick={() => setIsEventDropdownOpen(false)}
              />
              <div className="absolute left-0 mt-1.5 w-64 rounded-xl bg-white dark:bg-[#131B2E] border border-slate-200 dark:border-slate-800 shadow-lg p-1.5 z-50">
                <div className="flex items-center justify-between px-2.5 py-1.5 text-[11px] font-semibold text-slate-400 uppercase tracking-wider">
                  <span>Active Event</span>
                  <Link
                    href="/events/create"
                    onClick={() => setIsEventDropdownOpen(false)}
                    className="text-emerald-600 dark:text-emerald-400 hover:underline capitalize font-semibold"
                  >
                    + New Event
                  </Link>
                </div>
                <div className="space-y-0.5 max-h-56 overflow-y-auto" role="listbox">
                  {effectiveEventsList.length === 0 ? (
                    <div className="p-3 text-center text-xs text-slate-400 font-medium">
                      No events available.
                    </div>
                  ) : (
                    effectiveEventsList.map((evt) => (
                      <button
                        key={evt.eventId}
                        type="button"
                        role="option"
                        aria-selected={evt.eventName === activeEventName}
                        onClick={() => {
                          handleSelect(evt.eventId);
                          setIsEventDropdownOpen(false);
                        }}
                        className={`w-full flex items-center justify-between px-2.5 py-1.5 rounded-lg text-xs font-medium text-left transition-colors cursor-pointer ${
                          evt.eventName === activeEventName
                            ? "bg-[#44D944] text-slate-950 font-semibold"
                            : "text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
                        }`}
                      >
                        <span className="truncate">{evt.eventName}</span>
                        {evt.eventName === activeEventName && (
                          <svg className="w-3.5 h-3.5 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 13l4 4L19 7" />
                          </svg>
                        )}
                      </button>
                    ))
                  )}
                </div>
              </div>
            </>
          )}
        </div>
      </div>

      {/* Quick Jump Search */}
      <div className="flex-1 max-w-sm hidden md:block" ref={searchContainerRef}>
        <div className="relative">
          <svg
            className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
          </svg>
          <input
            ref={searchInputRef}
            type="text"
            value={searchQuery}
            onFocus={() => setIsSearchOpen(true)}
            onChange={handleSearchChange}
            onKeyDown={(e) => {
              if (e.key === "Enter" && quickJumpResults.length > 0) {
                e.preventDefault();
                handleQuickJump(quickJumpResults[0]);
              }
            }}
            placeholder="Jump to page or event..."
            aria-label="Jump to page or event"
            className="w-full pl-9 pr-12 py-1.5 rounded-lg bg-slate-100/80 dark:bg-slate-800/80 border border-slate-200/80 dark:border-slate-700/60 text-xs text-slate-800 dark:text-slate-200 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#44D944]/40 focus:border-[#44D944] transition-colors"
          />
          <span className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[10px] font-mono px-1.5 py-0.5 rounded bg-slate-200/80 dark:bg-slate-700/80 text-slate-500 dark:text-slate-400 pointer-events-none">
            ⌘K
          </span>

          {isSearchOpen && (
            <div className="absolute left-0 right-0 mt-1.5 rounded-xl bg-white dark:bg-[#131B2E] border border-slate-200 dark:border-slate-800 shadow-lg p-1.5 z-50 max-h-72 overflow-y-auto">
              {quickJumpResults.length === 0 ? (
                <div className="px-3 py-4 text-center text-xs text-slate-400">
                  No matching pages or events.
                </div>
              ) : (
                quickJumpResults.map((item) => (
                  <button
                    key={`${item.meta}-${item.href}`}
                    type="button"
                    onClick={() => handleQuickJump(item)}
                    className="w-full flex items-center justify-between px-3 py-2 rounded-lg text-xs text-left text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
                  >
                    <span className="font-medium truncate">{item.label}</span>
                    <span className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider shrink-0 ml-2">
                      {item.meta}
                    </span>
                  </button>
                ))
              )}
            </div>
          )}
        </div>
      </div>

      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={toggleTheme}
          className="p-2 rounded-lg text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800/80 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#44D944]/60"
          title={`Switch to ${resolvedTheme === "dark" ? "light" : "dark"} mode`}
          aria-label="Toggle theme"
        >
          {resolvedTheme === "dark" ? (
            <svg className="w-[18px] h-[18px]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707M16 12a4 4 0 11-8 0 4 4 0 018 0z" />
            </svg>
          ) : (
            <svg className="w-[18px] h-[18px]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.03 9.03 0 008.354-5.646z" />
            </svg>
          )}
        </button>

        <Link
          href="/notifications"
          aria-label={unreadCount > 0 ? `${unreadCount} unread notifications` : "Notifications"}
          className="relative p-2 rounded-lg text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800/80 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#44D944]/60"
          title={unreadCount > 0 ? `${unreadCount} unread notification${unreadCount > 1 ? "s" : ""}` : "Notifications"}
        >
          <svg className="w-[18px] h-[18px]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
          </svg>
          {unreadCount > 0 && (
            <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-[#44D944] ring-2 ring-white dark:ring-[#111622]" />
          )}
        </Link>

        <UserMenu />
      </div>
    </header>
  );
};
