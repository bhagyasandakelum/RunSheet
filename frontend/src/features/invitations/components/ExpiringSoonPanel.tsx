"use client";

import React from "react";
import { Invitation } from "@/types/common/entities";
import { Button } from "@/components/ui/button";

export interface ExpiringSoonPanelProps {
  invitations?: Invitation[];
  onResend?: (email: string) => void;
}

export const ExpiringSoonPanel: React.FC<ExpiringSoonPanelProps> = ({
  invitations = [],
  onResend,
}) => {
  const pendingSoon = invitations.filter((inv) => {
    if (inv.status !== "Pending") return false;
    const expires = new Date(inv.expiresAt).getTime();
    const now = Date.now();
    const diffHours = (expires - now) / (1000 * 60 * 60);
    return diffHours > 0 && diffHours <= 72;
  });

  const getRemainingTimeText = (expiresAt: string) => {
    const diffMs = new Date(expiresAt).getTime() - Date.now();
    if (diffMs <= 0) return "Expired";
    const hours = Math.floor(diffMs / (1000 * 60 * 60));
    if (hours < 24) return `Expires in ${hours}h`;
    const days = Math.floor(hours / 24);
    return `Expires in ${days}d`;
  };

  return (
    <div className="p-5 rounded-xl bg-white dark:bg-[#131B2E] border border-slate-200/80 dark:border-slate-800/80 space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-amber-500" />
          <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-900 dark:text-white flex items-center gap-1.5">
            <span>Expiring Soon</span>
            <span className="px-1.5 py-0.5 rounded-md bg-amber-100 dark:bg-amber-950 text-[10px] font-bold text-amber-700 dark:text-amber-300">
              {pendingSoon.length}
            </span>
          </h3>
        </div>
        <span className="text-[11px] font-medium text-slate-400">Next 72h</span>
      </div>

      <div className="space-y-2.5">
        {pendingSoon.length === 0 ? (
          <p className="text-xs text-slate-500 dark:text-slate-400 py-3 text-center">
            No invitations expiring in the next 72 hours.
          </p>
        ) : (
          pendingSoon.slice(0, 3).map((item) => {
            const name = item.user ? `${item.user.firstName} ${item.user.lastName}` : item.userId;
            const email = item.user?.email;
            const initials = item.user
              ? `${item.user.firstName[0]}${item.user.lastName[0]}`.toUpperCase()
              : "IN";

            return (
              <div
                key={item.invitationId}
                className="p-3 rounded-lg bg-slate-50 dark:bg-slate-900/60 border border-slate-200/60 dark:border-slate-800/80 flex items-center justify-between gap-3"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-8 h-8 rounded-full bg-amber-100 dark:bg-amber-950/70 border border-amber-500/30 flex items-center justify-center text-[10px] font-bold text-amber-800 dark:text-amber-300 shrink-0">
                    {initials}
                  </div>
                  <div className="min-w-0">
                    <p className="text-xs font-semibold text-slate-900 dark:text-white truncate">
                      {name}
                    </p>
                    <p className="text-[11px] text-amber-600 dark:text-amber-400 font-medium truncate">
                      {getRemainingTimeText(item.expiresAt)}
                    </p>
                  </div>
                </div>

                {email && (
                  <Button
                    variant="outline"
                    size="sm"
                    className="text-[11px] h-7 px-2.5 shrink-0 border-amber-300 dark:border-amber-700/60 hover:bg-amber-50 dark:hover:bg-amber-950/40 text-amber-700 dark:text-amber-300"
                    onClick={() => onResend?.(email)}
                  >
                    Resend
                  </Button>
                )}
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};
