"use client";

import React from "react";
import Link from "next/link";
import { MyTeamWidget } from "@/services/dashboard-service";

export interface MyTeamCardProps {
  team?: MyTeamWidget | null;
}

export const MyTeamCard: React.FC<MyTeamCardProps> = ({ team }) => {
  if (!team || !team.teamName) {
    return (
      <div className="rounded-xl border border-slate-200/80 dark:border-slate-800 bg-white dark:bg-[#131b2e] p-5 flex flex-col justify-center items-center text-center min-h-[150px]">
        <p className="text-xs text-slate-500 dark:text-slate-400 font-medium">
          You have not been assigned to a team in this event yet.
        </p>
      </div>
    );
  }

  const members = team.members || [];
  const overflowCount = Math.max(0, (team.memberCount || members.length) - 4);

  const getInitials = (name?: string) => {
    if (!name) return "U";
    return name
      .split(" ")
      .filter(Boolean)
      .map((n) => n[0])
      .join("")
      .slice(0, 2)
      .toUpperCase();
  };

  return (
    <div className="rounded-xl border border-slate-200/80 dark:border-slate-800 bg-white dark:bg-[#131b2e] p-5 flex flex-col justify-between min-h-[150px]">
      <div className="flex items-start justify-between gap-2">
        <div>
          <span className="text-[11px] font-medium text-slate-400 uppercase tracking-wider">
            My Team
          </span>
          <h3 className="text-sm font-semibold text-slate-900 dark:text-white mt-0.5">
            {team.teamName}
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            {team.memberCount || members.length}{" "}
            {(team.memberCount || members.length) === 1 ? "member" : "members"}
          </p>
        </div>

        {team.teamId && (
          <Link
            href={`/teams/${team.teamId}`}
            className="text-xs font-medium text-emerald-700 dark:text-emerald-400 hover:underline shrink-0"
          >
            View Team
          </Link>
        )}
      </div>

      <div className="flex items-center -space-x-2 mt-4">
        {members.slice(0, 4).map((member, idx) => {
          const memberName =
            member.name ||
            `${member.firstName || ""} ${member.lastName || ""}`.trim() ||
            "Member";
          return (
            <div
              key={member.userId || idx}
              className="relative inline-flex items-center justify-center w-8 h-8 rounded-full ring-2 ring-white dark:ring-[#131b2e] overflow-hidden bg-emerald-100 dark:bg-emerald-950 text-emerald-800 dark:text-emerald-200 text-[11px] font-semibold shrink-0"
              title={memberName}
            >
              {member.profilePhotoUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={member.profilePhotoUrl}
                  alt={memberName}
                  className="w-full h-full object-cover"
                />
              ) : (
                <span>{getInitials(memberName)}</span>
              )}
            </div>
          );
        })}

        {overflowCount > 0 && (
          <div className="relative inline-flex items-center justify-center w-8 h-8 rounded-full ring-2 ring-white dark:ring-[#131b2e] bg-slate-100 dark:bg-slate-800 text-[11px] font-semibold text-slate-600 dark:text-slate-300">
            +{overflowCount}
          </div>
        )}
      </div>
    </div>
  );
};
