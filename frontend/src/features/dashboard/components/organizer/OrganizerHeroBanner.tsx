"use client";

import React from "react";
import Link from "next/link";

export interface OrganizerHeroBannerProps {
  userName?: string;
  eventId?: string;
  eventName?: string;
  venue?: string;
  daysRemaining?: number;
  status?: string;
}

export const OrganizerHeroBanner: React.FC<OrganizerHeroBannerProps> = ({
  eventId,
  eventName = "Event Overview",
  venue = "Venue not specified",
  daysRemaining = 0,
  status = "Active Event",
}) => {
  return (
    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-200/80 dark:border-slate-800">
      <div className="space-y-1 min-w-0">
        <div className="flex flex-wrap items-center gap-2.5">
          <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-slate-900 dark:text-white truncate">
            {eventName}
          </h1>
          <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-md bg-emerald-500/10 border border-emerald-500/20 text-emerald-700 dark:text-emerald-400 text-[11px] font-semibold shrink-0">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
            <span>{status}</span>
          </span>
        </div>
        <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
          <span>{venue}</span>
          <span>·</span>
          <span>
            {daysRemaining > 0
              ? `${daysRemaining} ${daysRemaining === 1 ? "day" : "days"} remaining`
              : "Starts today or underway"}
          </span>
        </div>
      </div>

      <div className="flex items-center gap-2 shrink-0">
        {eventId && (
          <Link
            href={`/events/${eventId}`}
            className="px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#131B2E] text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
          >
            Event Details
          </Link>
        )}
        <Link
          href="/tasks/create"
          className="px-3.5 py-1.5 rounded-lg bg-[#44D944] hover:bg-[#38C238] text-slate-950 text-xs font-semibold transition-colors"
        >
          + Create Task
        </Link>
      </div>
    </div>
  );
};
