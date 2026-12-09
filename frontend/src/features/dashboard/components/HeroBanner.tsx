"use client";

import React from "react";

export interface HeroBannerProps {
  userName?: string;
  teamName?: string;
  eventName?: string;
  customDate?: string;
}

export const HeroBanner: React.FC<HeroBannerProps> = ({
  userName,
  teamName = "Your Team",
  eventName = "Your Event",
}) => {
  return (
    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-4 border-b border-slate-200/80 dark:border-slate-800">
      <div className="space-y-1">
        <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
          {userName ? `${userName}'s Workspace` : "My Workspace"}
        </h1>
        <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
          <span>Team:</span>
          <span className="font-semibold text-slate-800 dark:text-slate-200">{teamName}</span>
          <span>·</span>
          <span>Event:</span>
          <span className="font-semibold text-slate-800 dark:text-slate-200">{eventName}</span>
        </div>
      </div>
    </div>
  );
};
