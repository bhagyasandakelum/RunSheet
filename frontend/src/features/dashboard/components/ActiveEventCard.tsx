"use client";

import React from "react";
import Link from "next/link";
import { ActiveEventWidget } from "@/services/dashboard-service";

export interface ActiveEventCardProps {
  event?: ActiveEventWidget | null;
}

export const ActiveEventCard: React.FC<ActiveEventCardProps> = ({ event }) => {
  if (!event || !event.eventName) {
    return (
      <div className="rounded-xl border border-slate-200/80 dark:border-slate-800 bg-white dark:bg-[#131b2e] p-5 flex flex-col justify-center items-center text-center min-h-[150px]">
        <p className="text-xs text-slate-500 dark:text-slate-400 font-medium">
          No active event details available.
        </p>
      </div>
    );
  }

  const formatEventDates = (startStr?: string, endStr?: string) => {
    if (!startStr || !endStr) return "Dates to be announced";
    try {
      const start = new Date(startStr);
      const end = new Date(endStr);
      const startMonth = start.toLocaleDateString("en-US", { month: "short" });
      const startDay = start.getDate();
      const endMonth = end.toLocaleDateString("en-US", { month: "short" });
      const endDay = end.getDate();

      if (startMonth === endMonth) {
        return `${startMonth} ${startDay} - ${endDay}`;
      }
      return `${startMonth} ${startDay} - ${endMonth} ${endDay}`;
    } catch {
      return "Dates to be announced";
    }
  };

  return (
    <div className="rounded-xl border border-slate-200/80 dark:border-slate-800 bg-white dark:bg-[#131b2e] p-5 flex flex-col justify-between min-h-[150px]">
      <div>
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <span className="text-[11px] font-medium text-slate-400 uppercase tracking-wider">
              Active Event
            </span>
            <h3 className="text-sm font-semibold text-slate-900 dark:text-white mt-0.5 truncate">
              {event.eventName}
            </h3>
          </div>

          {event.isLive ? (
            <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-md text-[11px] font-semibold bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300 border border-emerald-500/20 shrink-0">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
              Live
            </span>
          ) : (
            <span className="inline-flex items-center px-2 py-0.5 rounded-md text-[11px] font-medium text-slate-600 dark:text-slate-300 bg-slate-100 dark:bg-slate-800 shrink-0">
              {event.status}
            </span>
          )}
        </div>

        <div className="space-y-1 mt-3">
          <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
            <svg className="w-3.5 h-3.5 text-slate-400 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
            </svg>
            <span className="truncate">{event.venue}</span>
          </div>

          <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
            <svg className="w-3.5 h-3.5 text-slate-400 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            <span>{formatEventDates(event.startDate, event.endDate)}</span>
          </div>
        </div>
      </div>

      <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800 flex justify-end">
        <Link
          href={`/events/${event.eventId || ""}`}
          className="text-xs font-medium text-emerald-700 hover:underline dark:text-emerald-400"
        >
          View Event Details
        </Link>
      </div>
    </div>
  );
};
