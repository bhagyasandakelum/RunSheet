"use client";

import React from "react";
import Link from "next/link";

export interface TeamPerformanceItem {
  teamId?: string;
  teamName: string;
  leaderName: string;
  memberCount: number;
  completedTasks: number;
  totalTasks: number;
  completionPercentage?: number;
  status?: "Completed" | "On Track" | "At Risk";
}

export interface TeamPerformanceTableProps {
  teams?: TeamPerformanceItem[];
}

export const TeamPerformanceTable: React.FC<TeamPerformanceTableProps> = ({
  teams = [],
}) => {
  const getInitials = (name: string) => {
    return name
      .split(" ")
      .filter(Boolean)
      .map((part) => part[0])
      .join("")
      .slice(0, 2)
      .toUpperCase();
  };

  const getStatusBadge = (status?: string, percentage = 0) => {
    const finalStatus =
      status ||
      (percentage >= 100 ? "Completed" : percentage >= 70 ? "On Track" : "At Risk");

    if (finalStatus === "Completed") {
      return (
        <span className="inline-flex items-center px-2 py-0.5 rounded-md text-[11px] font-semibold bg-emerald-50 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-300 border border-emerald-500/20">
          Completed
        </span>
      );
    }

    if (finalStatus === "On Track") {
      return (
        <span className="inline-flex items-center px-2 py-0.5 rounded-md text-[11px] font-semibold bg-sky-50 dark:bg-sky-950/50 text-sky-700 dark:text-sky-300 border border-sky-500/20">
          On Track
        </span>
      );
    }

    return (
      <span className="inline-flex items-center px-2 py-0.5 rounded-md text-[11px] font-semibold bg-rose-50 dark:bg-rose-950/50 text-rose-700 dark:text-rose-300 border border-rose-500/20">
        At Risk
      </span>
    );
  };

  const getProgressBarColor = (percentage: number) => {
    if (percentage >= 100) return "bg-[#44D944]";
    if (percentage >= 70) return "bg-sky-500";
    return "bg-rose-500";
  };

  return (
    <div className="p-5 rounded-xl bg-white dark:bg-[#131B2E] border border-slate-200/80 dark:border-slate-800/80">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-sm font-semibold text-slate-900 dark:text-white">
          Teams &amp; Progress
        </h2>
        <Link
          href="/teams"
          className="text-xs font-medium text-emerald-700 dark:text-emerald-400 hover:underline"
        >
          View All Teams
        </Link>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-slate-100 dark:border-slate-800 text-[11px] font-semibold uppercase tracking-wider text-slate-400 dark:text-slate-500">
              <th className="pb-2.5 pr-4">Team</th>
              <th className="pb-2.5 px-3">Leader</th>
              <th className="pb-2.5 px-3">Members</th>
              <th className="pb-2.5 px-3">Tasks</th>
              <th className="pb-2.5 px-3 w-44">Progress</th>
              <th className="pb-2.5 pl-3 text-right">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80 text-xs text-slate-700 dark:text-slate-200">
            {teams.length === 0 ? (
              <tr>
                <td colSpan={6} className="py-10 text-center text-xs text-slate-500 dark:text-slate-400">
                  No teams created for this event yet.{" "}
                  <Link href="/teams/create" className="text-emerald-600 dark:text-emerald-400 font-semibold hover:underline">
                    Create a team
                  </Link>{" "}
                  to organize members and tasks.
                </td>
              </tr>
            ) : (
              teams.map((item) => {
                const percentage =
                  item.completionPercentage ??
                  (item.totalTasks > 0
                    ? Math.round((item.completedTasks / item.totalTasks) * 100)
                    : 0);

                return (
                  <tr
                    key={item.teamId || item.teamName}
                    className="hover:bg-slate-50/70 dark:hover:bg-slate-800/30 transition-colors"
                  >
                    <td className="py-3 pr-4">
                      <div className="flex items-center gap-2.5">
                        <div className="w-7 h-7 rounded-lg bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 flex items-center justify-center font-semibold text-[11px] text-slate-700 dark:text-slate-200 shrink-0">
                          {getInitials(item.teamName)}
                        </div>
                        {item.teamId ? (
                          <Link
                            href={`/teams/${item.teamId}`}
                            className="font-semibold text-slate-900 dark:text-white hover:text-emerald-600 dark:hover:text-emerald-400 transition-colors"
                          >
                            {item.teamName}
                          </Link>
                        ) : (
                          <span className="font-semibold text-slate-900 dark:text-white">
                            {item.teamName}
                          </span>
                        )}
                      </div>
                    </td>

                    <td className="py-3 px-3 text-slate-600 dark:text-slate-300 whitespace-nowrap">
                      {item.leaderName || "Unassigned"}
                    </td>

                    <td className="py-3 px-3 text-slate-600 dark:text-slate-300 whitespace-nowrap">
                      {item.memberCount}
                    </td>

                    <td className="py-3 px-3 text-slate-600 dark:text-slate-300 whitespace-nowrap">
                      {item.completedTasks} / {item.totalTasks}
                    </td>

                    <td className="py-3 px-3">
                      <div className="flex items-center gap-2.5">
                        <div className="flex-1 h-1.5 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                          <div
                            style={{ width: `${Math.min(percentage, 100)}%` }}
                            className={`h-full rounded-full transition-all duration-300 ${getProgressBarColor(
                              percentage
                            )}`}
                          />
                        </div>
                        <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400 w-8 text-right">
                          {percentage}%
                        </span>
                      </div>
                    </td>

                    <td className="py-3 pl-3 text-right whitespace-nowrap">
                      {getStatusBadge(item.status, percentage)}
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};
