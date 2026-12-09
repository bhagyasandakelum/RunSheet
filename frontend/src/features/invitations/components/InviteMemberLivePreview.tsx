"use client";

import React from "react";
import { Badge } from "@/components/ui/badge";
import { RunSheetLogo } from "@/components/common/logo";

export interface InviteMemberLivePreviewProps {
  eventName?: string;
  inviteeEmail?: string;
  message?: string;
}

export const InviteMemberLivePreview: React.FC<InviteMemberLivePreviewProps> = ({
  eventName = "Select an event",
  inviteeEmail,
  message,
}) => {
  const currentDate = new Date().toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });

  const expiryDate = new Date(Date.now() + 3 * 24 * 60 * 60 * 1000).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2">
        <span className="w-2 h-2 rounded-full bg-emerald-500" />
        <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
          Invitation Preview
        </h4>
      </div>

      <div className="rounded-xl bg-white dark:bg-[#131B2E] border border-slate-200/80 dark:border-slate-800/80 overflow-hidden">
        <div className="h-24 w-full bg-slate-900 dark:bg-slate-950 p-4 flex flex-col justify-between border-b border-slate-800">
          <div className="flex items-center justify-between">
            <RunSheetLogo size="xs" textClassName="text-white text-xs font-bold" />
            <Badge variant="warning" size="sm">
              Pending
            </Badge>
          </div>

          <h3 className="text-sm font-semibold text-white truncate">
            {eventName}
          </h3>
        </div>

        <div className="p-4 space-y-3.5">
          <div className="space-y-1">
            <span className="text-[11px] font-medium text-slate-400 uppercase tracking-wider block">
              Recipient
            </span>
            <p className="text-xs font-semibold text-slate-900 dark:text-white truncate">
              {inviteeEmail || "Enter recipient email"}
            </p>
          </div>

          <div className="grid grid-cols-2 gap-2 text-xs pt-2 border-t border-slate-100 dark:border-slate-800">
            <div>
              <span className="text-[11px] text-slate-400 font-medium block">Sent Date</span>
              <span className="font-semibold text-slate-700 dark:text-slate-300">{currentDate}</span>
            </div>
            <div>
              <span className="text-[11px] text-slate-400 font-medium block">Valid Until</span>
              <span className="font-semibold text-amber-600 dark:text-amber-400">{expiryDate}</span>
            </div>
          </div>

          {message && (
            <div className="p-3 rounded-lg bg-slate-50 dark:bg-slate-900/60 border border-slate-200/60 dark:border-slate-800 text-xs text-slate-600 dark:text-slate-300">
              &ldquo;{message}&rdquo;
            </div>
          )}
        </div>
      </div>

      <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-900/50 border border-slate-200/80 dark:border-slate-800 space-y-2 text-xs text-slate-700 dark:text-slate-300">
        <div className="flex items-center gap-1.5 font-semibold text-[11px] uppercase tracking-wider text-slate-600 dark:text-slate-300">
          <svg className="w-3.5 h-3.5 text-slate-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
          <span>Invitation Notes</span>
        </div>
        <ul className="space-y-1 text-[11px] text-slate-600 dark:text-slate-400 list-disc list-inside">
          <li>One active invitation per user per event.</li>
          <li>Accepted invitations add the user as an event member.</li>
          <li>Expired invitations can be re-sent anytime.</li>
        </ul>
      </div>
    </div>
  );
};
